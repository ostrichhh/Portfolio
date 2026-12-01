// Handles contact form messages. This code only runs on the server, so the keys
// and your email address never reach the browser.

import { createHash } from 'node:crypto'
import { TOKEN_FIELD, TRAP_FIELD, checkContact } from '../shared/contactRules.js'
import {
  createAttemptLimiter,
  createMemoryLimiter,
  createSharedLimiter,
  getVisitorKey,
} from './rateLimit.js'
import { readSettings } from './settings.js'
import { verifyVisitor } from './turnstile.js'

const RESEND_URL = 'https://api.resend.com/emails'
const MAX_BODY_BYTES = 32 * 1024
const SEND_TIMEOUT_MS = 10_000

function respond(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

function respondWithWait(seconds) {
  return respond(429, { error: 'rate_limited' }, { 'Retry-After': String(seconds) })
}

/**
 * Returns this site's hostname if the request came from this site, or null if
 * it didn't. This stops other websites from submitting the form in a visitor's
 * browser.
 */
function getOwnHostname(request) {
  const fetchSite = request.headers.get('sec-fetch-site')
  if (fetchSite && fetchSite !== 'same-origin') return null

  const host = request.headers.get('host') ?? new URL(request.url).host
  try {
    const origin = new URL(request.headers.get('origin'))
    return origin.host === host ? origin.hostname : null
  } catch {
    return null // The Origin header is missing or invalid.
  }
}

/** Reads the body, or returns null as soon as it goes over the size limit. */
async function readBody(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return null
  if (!request.body) return ''

  const chunks = []
  let size = 0
  for await (const chunk of request.body) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function parseObject(text) {
  try {
    const value = JSON.parse(text)
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null
  } catch {
    return null
  }
}

function sendEmail({ name, email, message }, { apiKey, to, from }, sendRequest) {
  // Plain text only, so nothing a visitor types can run or display as HTML.
  const body = JSON.stringify({
    from,
    to: [to],
    reply_to: email,
    subject: `Portfolio message from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email} (not verified)`,
      '',
      message,
      '',
      '---',
      "Sent from your portfolio's contact form. Be careful with links and attachments.",
    ].join('\n'),
  })

  return sendRequest(RESEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      // Stops a retry from sending the same message twice.
      'Idempotency-Key': createHash('sha256').update(body).digest('hex'),
    },
    body,
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  })
}

/**
 * `requireBotCheck` should only be false on your own computer. `sendRequest`
 * and `now` can be replaced in tests.
 */
export function createContactHandler(
  env,
  { requireBotCheck = true, sendRequest = fetch, now = Date.now } = {},
) {
  const settings = readSettings(env, { requireBotCheck })
  const { turnstileSecret, redisUrl, redisToken, apiKey } = settings

  const checkAttempts = createAttemptLimiter(now)
  const checkMemoryLimits = createMemoryLimiter(now)
  const checkSharedLimits = settings.hasSharedLimits
    ? createSharedLimiter({ url: redisUrl, token: redisToken, hashKey: apiKey }, sendRequest)
    : null

  /** Uses the shared limits, or this server's own limits if they aren't available. */
  async function checkLimits(visitor) {
    if (checkSharedLimits) {
      try {
        return await checkSharedLimits(visitor)
      } catch (error) {
        console.error(`Contact form: shared limits aren't available (${error.name}).`)
      }
    }
    return checkMemoryLimits(visitor)
  }

  // The checks run from cheapest to most expensive. The message limits come
  // after the bot check, so bots can't use them up and block real visitors.
  return async function handleContact(request, address = 'unknown') {
    if (request.method !== 'POST') {
      return respond(405, { error: 'method_not_allowed' }, { Allow: 'POST' })
    }

    const hostname = getOwnHostname(request)
    if (!hostname) return respond(403, { error: 'forbidden' })

    const contentType = request.headers.get('content-type') ?? ''
    if (contentType.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return respond(415, { error: 'unsupported_type' })
    }
    if (settings.problems.length > 0) {
      console.error(`Contact form: check these settings: ${settings.problems.join(', ')}.`)
      return respond(503, { error: 'not_configured' })
    }

    const text = await readBody(request)
    if (text === null) return respond(413, { error: 'too_large' })

    const input = parseObject(text)
    // A real error, not a fake success, in case autofill ever fills in the trap.
    if (!input || input[TRAP_FIELD]) return respond(400, { error: 'rejected' })

    const { values, errors, isValid } = checkContact(input)
    if (!isValid) return respond(422, { error: 'invalid', fields: errors })

    const visitor = getVisitorKey(address)
    const attemptWait = checkAttempts(visitor)
    if (attemptWait > 0) return respondWithWait(attemptWait)

    if (turnstileSecret) {
      const result = await verifyVisitor(
        { token: input[TOKEN_FIELD], secret: turnstileSecret, visitor: address, hostname },
        sendRequest,
      )
      if (result === 'failed') return respond(403, { error: 'bot_check_failed' })
      if (result !== 'passed') return respond(503, { error: 'bot_check_unavailable' })
    }

    const messageWait = await checkLimits(visitor)
    if (messageWait > 0) return respondWithWait(messageWait)

    // Logs leave out messages, addresses and full errors. Full errors can
    // include the recipient's address or a key.
    try {
      const response = await sendEmail(values, settings, sendRequest)
      if (response.ok) return respond(200, { ok: true })
      console.error(`Contact form: Resend returned status ${response.status}.`)
    } catch (error) {
      console.error(`Contact form: couldn't reach Resend (${error.name}).`)
    }
    return respond(502, { error: 'send_failed' })
  }
}
