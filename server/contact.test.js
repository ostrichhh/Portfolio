// Run with `npm test`. These tests never send a real email.

import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { LIMITS, MAX_LINKS, TOKEN_FIELD, TRAP_FIELD } from '../shared/contactRules.js'
import { createContactHandler } from './contact.js'

const ENV = {
  RESEND_API_KEY: 're_test_secret',
  CONTACT_TO_EMAIL: 'owner@example.com',
  TURNSTILE_SECRET_KEY: '0x4-turnstile-secret',
}
const SHARED = {
  UPSTASH_REDIS_REST_URL: 'https://redis.test',
  UPSTASH_REDIS_REST_TOKEN: 'redis-secret',
}
const GOOD_TOKEN = 'good-token'
const VALID = {
  name: 'Ana Cruz',
  email: 'ana@example.com',
  message: 'Hello from the tests.',
  [TOKEN_FIELD]: GOOD_TOKEN,
}
const MINUTE = 60_000

let logged
beforeEach(() => {
  logged = []
  mock.method(console, 'error', (...args) => logged.push(args.join(' ')))
})
afterEach(() => mock.restoreAll())

/** Replaces Turnstile, Upstash and Resend, and records each request to them. */
function setUp({
  env = ENV,
  reply = () => Response.json({ id: '1' }),
  turnstile = (token) =>
    token === GOOD_TOKEN
      ? { success: true, action: 'contact', hostname: 'portfolio.test' }
      : { success: false, 'error-codes': ['invalid-input-response'] },
  redis = () => Response.json({ result: 0 }),
  ...options
} = {}) {
  const sent = []
  const checks = []
  const shared = []
  const clock = { time: 1_000_000 }

  const handle = createContactHandler(env, {
    ...options,
    now: () => clock.time,
    sendRequest: async (url, request) => {
      const json = JSON.parse(request.body)
      if (url.includes('siteverify')) {
        checks.push(json)
        return Response.json(turnstile(json.response))
      }
      if (url === SHARED.UPSTASH_REDIS_REST_URL) {
        shared.push({ ...request, json })
        return redis()
      }
      sent.push({ url, ...request, json })
      return reply()
    },
  })
  return { handle, sent, checks, shared, clock }
}

function post(body, headers = {}, options = {}) {
  const all = {
    host: 'portfolio.test',
    origin: 'https://portfolio.test',
    'content-type': 'application/json',
    ...headers,
  }
  return new Request('https://portfolio.test/api/contact', {
    method: 'POST',
    headers: Object.fromEntries(Object.entries(all).filter(([, value]) => value !== null)),
    body: typeof body === 'string' || body instanceof ReadableStream ? body : JSON.stringify(body),
    ...options,
  })
}

test('sends a plain-text email that replies to the visitor', async () => {
  const { handle, sent } = setUp()
  const response = await handle(post(VALID))

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(sent[0].url, 'https://api.resend.com/emails')
  assert.equal(sent[0].headers.Authorization, 'Bearer re_test_secret')
  assert.deepEqual(sent[0].json, {
    from: 'Portfolio <onboarding@resend.dev>',
    to: ['owner@example.com'],
    reply_to: 'ana@example.com',
    subject: 'Portfolio message from Ana Cruz',
    text: [
      'Name: Ana Cruz',
      'Email: ana@example.com (not verified)',
      '',
      'Hello from the tests.',
      '',
      '---',
      "Sent from your portfolio's contact form. Be careful with links and attachments.",
    ].join('\n'),
  })
})

test('visitors cannot change the recipient, the sender, or add HTML', async () => {
  const { handle, sent } = setUp()
  await handle(
    post({
      ...VALID,
      to: 'victim@example.com',
      from: 'fake@example.com',
      bcc: 'victim@example.com',
      html: '<b>hi</b>',
      message: '<script>alert(1)</script>',
    }),
  )
  const { to, from, html, bcc, text } = sent[0].json
  assert.deepEqual(to, ['owner@example.com'])
  assert.equal(from, 'Portfolio <onboarding@resend.dev>')
  assert.equal(html, undefined)
  assert.equal(bcc, undefined)
  assert.ok(text.includes('\n<script>alert(1)</script>\n'))
})

test('removes line breaks and hidden characters from the name', async () => {
  const { handle, sent } = setUp()
  await handle(post({ ...VALID, name: 'Ana\r\nBcc: victim@example.com‮\u0000' }))
  assert.equal(sent[0].json.subject, 'Portfolio message from Ana Bcc: victim@example.com')
})

test('keeps line breaks and emoji in the message', async () => {
  const { handle, sent } = setUp()
  await handle(post({ ...VALID, message: 'Kumusta po!\r\nSecond line 👩‍💻' }))
  assert.ok(sent[0].json.text.includes('\nKumusta po!\nSecond line 👩‍💻\n'))
})

test('rejects unsafe or invalid email addresses', async () => {
  const { handle, sent } = setUp()
  const addresses = [
    'nope',
    'a@b',
    'a@example.com,b@example.com',
    'Name <a@example.com>',
    'a@example.com\r\nBcc: b@example.com',
    'a@example.com\u0000',
    `${'a'.repeat(LIMITS.email)}@example.com`,
    ['a@example.com'],
    { toString: 'a@example.com' },
  ]
  for (const email of addresses) {
    const response = await handle(post({ ...VALID, email }))
    assert.equal(response.status, 422, JSON.stringify(email))
    assert.deepEqual(Object.keys((await response.json()).fields), ['email'])
  }
  assert.equal(sent.length, 0)
})

test('rejects missing, short and long values', async () => {
  const { handle, sent } = setUp()
  const empty = await handle(post({}))
  assert.deepEqual(Object.keys((await empty.json()).fields), ['name', 'email', 'message'])

  for (const change of [
    { name: 'a'.repeat(LIMITS.name + 1) },
    { message: 'short' },
    { message: 'a'.repeat(LIMITS.message + 1) },
  ]) {
    const response = await handle(post({ ...VALID, ...change }))
    assert.equal(response.status, 422)
  }
  assert.equal(sent.length, 0)
})

test('accepts the longest message, even in multi-byte characters', async () => {
  const { handle } = setUp()
  const response = await handle(post({ ...VALID, message: '漢'.repeat(LIMITS.message) }))
  assert.equal(response.status, 200)
})

test('rejects requests from other sites', async () => {
  const { handle, sent } = setUp()
  for (const headers of [
    { origin: 'https://evil.test' },
    { origin: 'https://portfolio.test.evil.test' },
    { origin: 'null' },
    { origin: null },
    { 'sec-fetch-site': 'cross-site' },
    { 'sec-fetch-site': 'same-site' },
  ]) {
    assert.equal((await handle(post(VALID, headers))).status, 403, JSON.stringify(headers))
  }
  assert.equal(sent.length, 0)
})

test('rejects other methods, content types and malformed JSON', async () => {
  const { handle, sent } = setUp()
  const get = await handle(new Request('https://portfolio.test/api/contact'))
  assert.equal(get.status, 405)
  assert.equal(get.headers.get('allow'), 'POST')

  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'application/jsonx']) {
    assert.equal((await handle(post(VALID, { 'content-type': type }))).status, 415, type)
  }
  for (const body of ['{', '[]', 'null', '"text"', '']) {
    assert.equal((await handle(post(body))).status, 400, body)
  }
  assert.equal(sent.length, 0)
})

test('rejects large bodies, even without a content-length header', async () => {
  const { handle, sent } = setUp()
  assert.equal((await handle(post('{}', { 'content-length': '999999' }))).status, 413)

  let chunksRead = 0
  const endless = new ReadableStream({
    pull(controller) {
      chunksRead += 1
      controller.enqueue(new Uint8Array(8 * 1024))
    },
  })
  const response = await handle(post(endless, {}, { duplex: 'half' }))
  assert.equal(response.status, 413)
  assert.ok(chunksRead < 10, `stopped reading after ${chunksRead} chunks`)
  assert.equal(sent.length, 0)
})

test('rejects bots that fill in the hidden field', async () => {
  const { handle, sent } = setUp()
  assert.equal((await handle(post({ ...VALID, [TRAP_FIELD]: 'spam' }))).status, 400)
  assert.equal((await handle(post({ ...VALID, [TRAP_FIELD]: '' }))).status, 200)
  assert.equal(sent.length, 1)
})

test('limits each visitor, then allows them again', async () => {
  const { handle, sent, clock } = setUp()
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await handle(post(VALID), 'visitor-a')).status, 200)
  }
  clock.time += MINUTE
  const blocked = await handle(post(VALID), 'visitor-a')
  assert.equal(blocked.status, 429)
  assert.equal(blocked.headers.get('retry-after'), String(9 * 60))
  assert.equal((await handle(post(VALID), 'visitor-b')).status, 200)

  clock.time += 9 * MINUTE
  assert.equal((await handle(post(VALID), 'visitor-a')).status, 200)
  assert.equal(sent.length, 5)
})

test('limits the hourly and daily totals', async () => {
  const { handle, sent, clock } = setUp()
  let visitor = 0
  const send = () => handle(post(VALID), `203.0.113.${(visitor += 1)}`)

  for (let hour = 0; hour < 3; hour += 1) {
    for (let i = 0; i < 20; i += 1) assert.equal((await send()).status, 200)
    if (hour < 2) {
      const blocked = await send()
      assert.equal(blocked.status, 429)
      assert.equal(blocked.headers.get('retry-after'), String(60 * 60))
      clock.time += 60 * MINUTE
    }
  }

  // The daily limit still applies after the hourly one clears.
  clock.time += 60 * MINUTE
  assert.equal((await send()).status, 429)
  clock.time += 21 * 60 * MINUTE
  assert.equal((await send()).status, 200)
  assert.equal(sent.length, 61)
})

test('a botnet that fails the bot check cannot block real visitors', async () => {
  const { handle, sent } = setUp()
  const statuses = new Set()
  for (let i = 0; i < 500; i += 1) {
    const bot = `198.51.${Math.floor(i / 250)}.${i % 250}`
    const token = i % 2 ? 'fake-token' : undefined
    statuses.add((await handle(post({ ...VALID, [TOKEN_FIELD]: token }), bot)).status)
  }
  assert.deepEqual([...statuses], [403])
  assert.equal(sent.length, 0)
  assert.equal((await handle(post(VALID), '203.0.113.7')).status, 200)
})

test('each address can only trigger a few bot checks', async () => {
  const { handle, checks, clock } = setUp()
  const attempt = (address) => handle(post({ ...VALID, [TOKEN_FIELD]: 'fake' }), address)
  for (let i = 0; i < 10; i += 1) assert.equal((await attempt('192.0.2.1')).status, 403)
  for (let i = 0; i < 50; i += 1) assert.equal((await attempt('192.0.2.1')).status, 429)
  assert.equal(checks.length, 10)

  assert.equal((await attempt('192.0.2.2')).status, 403)
  clock.time += 10 * MINUTE
  assert.equal((await attempt('192.0.2.1')).status, 403)
})

test('switching IPv6 addresses on one network does not avoid the limits', async () => {
  const { handle } = setUp()
  const statuses = []
  for (let i = 1; i <= 4; i += 1) {
    statuses.push((await handle(post(VALID), `2001:db8:1:2::${i}`)).status)
  }
  assert.deepEqual(statuses, [200, 200, 200, 429])
  assert.equal((await handle(post(VALID), '2001:db8:1:3::1')).status, 200)
})

test('only accepts bot checks made for this form and site', async () => {
  const good = { success: true, action: 'contact', hostname: 'portfolio.test' }
  for (const result of [
    { ...good, hostname: 'evil.test' },
    { ...good, hostname: 'sub.portfolio.test' },
    { ...good, hostname: undefined },
    { ...good, action: 'login' },
    { ...good, action: undefined },
    { ...good, success: 'true' },
    { success: false, 'error-codes': ['timeout-or-duplicate'] },
    { success: false },
    {},
  ]) {
    const { handle, sent } = setUp({ turnstile: () => result })
    const response = await handle(post(VALID))
    assert.equal(response.status, 403, JSON.stringify(result))
    assert.deepEqual(await response.json(), { error: 'bot_check_failed' })
    assert.equal(sent.length, 0)
  }
})

test('invalid bot check results never reach Cloudflare', async () => {
  const { handle, checks } = setUp()
  const tokens = [undefined, '', null, 5, true, [GOOD_TOKEN], { a: 1 }, 'a'.repeat(2049)]
  for (const [i, token] of tokens.entries()) {
    const response = await handle(post({ ...VALID, [TOKEN_FIELD]: token }), `192.0.2.${i}`)
    assert.equal(response.status, 403, String(token))
  }
  assert.equal(checks.length, 0)
})

test('sends nothing when the bot check is not available', async () => {
  const problems = [
    () => {
      throw new TypeError('0x4-turnstile-secret')
    },
    () => ({ success: false, 'error-codes': ['internal-error'] }),
    () => ({ success: false, 'error-codes': ['invalid-input-secret'] }),
  ]
  for (const turnstile of problems) {
    const { handle, sent } = setUp({ turnstile })
    const response = await handle(post(VALID))
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), { error: 'bot_check_unavailable' })
    assert.equal(sent.length, 0)
  }
  assert.ok(!logged.join('\n').includes('0x4-turnstile-secret'))
})

test('the live site needs real Turnstile keys', async () => {
  for (const secret of [undefined, '', '  ', '1x0000000000000000000000000000000AA']) {
    const env = { ...ENV, TURNSTILE_SECRET_KEY: secret }
    const { handle, sent, checks } = setUp({ env })
    assert.equal((await handle(post(VALID))).status, 503, String(secret))
    assert.equal(sent.length + checks.length, 0)
  }
})

test('on your computer, Turnstile is optional but still checked if it is set up', async () => {
  const off = setUp({ env: { ...ENV, TURNSTILE_SECRET_KEY: '' }, requireBotCheck: false })
  assert.equal((await off.handle(post({ ...VALID, [TOKEN_FIELD]: '' }))).status, 200)

  const on = setUp({ requireBotCheck: false })
  assert.equal((await on.handle(post({ ...VALID, [TOKEN_FIELD]: 'fake' }))).status, 403)

  // Cloudflare's test keys don't return this site's action or hostname.
  const testKeys = setUp({
    env: { ...ENV, TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' },
    requireBotCheck: false,
    turnstile: () => ({ success: true, hostname: 'example.com' }),
  })
  assert.equal((await testKeys.handle(post(VALID))).status, 200)
})

test('shared limits block messages, and never receive the IP address', async () => {
  const blocked = setUp({ env: { ...ENV, ...SHARED }, redis: () => Response.json({ result: 90 }) })
  const response = await blocked.handle(post(VALID), '203.0.113.7')
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('retry-after'), '90')
  assert.equal(blocked.sent.length, 0)

  const [request] = blocked.shared
  assert.equal(request.headers.Authorization, 'Bearer redis-secret')
  assert.equal(request.json[0], 'EVAL')
  assert.equal(request.json[2], 3)
  assert.match(request.json[3], /^contact:visitor:[0-9a-f]{64}$/)
  assert.deepEqual(request.json.slice(4), ['contact:hour', 'contact:day', 3, 600, 20, 3600, 60, 86400])
  assert.ok(!request.body.includes('203.0.113.7'))
})

test('shared limits only count messages that pass the bot check', async () => {
  const { handle, shared } = setUp({ env: { ...ENV, ...SHARED } })
  await handle(post({ ...VALID, [TOKEN_FIELD]: 'fake' }))
  assert.equal(shared.length, 0)
  await handle(post(VALID))
  assert.equal(shared.length, 1)
})

test('this server’s own limits take over if the shared ones fail', async () => {
  const failures = [
    () => {
      throw new TypeError('redis-secret')
    },
    () => Response.json({ error: 'ERR quota' }, { status: 400 }),
    () => Response.json({ result: null }),
    () => new Response('not json'),
  ]
  for (const redis of failures) {
    const { handle } = setUp({ env: { ...ENV, ...SHARED }, redis })
    const statuses = []
    for (let i = 0; i < 4; i += 1) statuses.push((await handle(post(VALID))).status)
    assert.deepEqual(statuses, [200, 200, 200, 429])
  }
  assert.ok(!logged.join('\n').includes('redis-secret'))
})

test('rejects spam with too many links, or any link in the name', async () => {
  const { handle, sent } = setUp()
  const links = (count) =>
    Array.from({ length: count }, (_, i) => `https://www.site${i}.example`).join(' ')

  const many = await handle(post({ ...VALID, message: links(MAX_LINKS + 1) }))
  assert.deepEqual(Object.keys((await many.json()).fields), ['message'])
  for (const name of ['Win at https://spam.example', 'WWW.spam.example']) {
    const response = await handle(post({ ...VALID, name }))
    assert.deepEqual(Object.keys((await response.json()).fields), ['name'])
  }
  assert.equal(sent.length, 0)
  assert.equal((await handle(post({ ...VALID, message: links(MAX_LINKS) }))).status, 200)
})

test('a retry uses the same key, and a new message uses a new one', async () => {
  const { handle, sent } = setUp()
  await handle(post(VALID))
  await handle(post(VALID))
  await handle(post({ ...VALID, message: 'A different message.' }))
  const keys = sent.map(({ headers }) => headers['Idempotency-Key'])
  assert.equal(keys[0], keys[1])
  assert.notEqual(keys[0], keys[2])
})

test('never claims success or leaks details when sending fails', async () => {
  const failures = [
    () => Response.json({ message: 'Only owner@example.com is allowed' }, { status: 403 }),
    () => {
      throw new TypeError('Bearer re_test_secret is an invalid header value')
    },
  ]
  for (const reply of failures) {
    const { handle } = setUp({ reply })
    const response = await handle(post(VALID))
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { error: 'send_failed' })
  }
  assert.equal(logged.length, 2)
  for (const secret of ['re_test_secret', 'owner@example.com', VALID.email, VALID.message]) {
    assert.ok(!logged.join('\n').includes(secret), `logs include ${secret}`)
  }
})

test('says so when it has not been set up', async () => {
  for (const env of [
    {},
    { ...ENV, RESEND_API_KEY: '' },
    { ...ENV, RESEND_API_KEY: 'not-a-key' },
    { ...ENV, CONTACT_TO_EMAIL: '' },
    { ...ENV, CONTACT_TO_EMAIL: 'a@example.com,b@example.com' },
  ]) {
    const { handle, sent } = setUp({ env })
    const response = await handle(post(VALID))
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), { error: 'not_configured' })
    assert.equal(sent.length, 0)
  }
})
