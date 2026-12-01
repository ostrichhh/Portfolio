import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPublicSettings, readSettings } from './settings.js'

const SITE_KEY = '0x4AAAAAAAxxxxxxxxxxxxxx'
const SECRET_KEY = '0x4AAAAAAAxxxxxxxxxxxxxxxxxxxxxxxxx'

test('allows normal settings', () => {
  checkPublicSettings({})
  checkPublicSettings({ VITE_TURNSTILE_SITE_KEY: '' })
  checkPublicSettings({
    RESEND_API_KEY: 're_1',
    TURNSTILE_SECRET_KEY: SECRET_KEY,
    VITE_TURNSTILE_SITE_KEY: SITE_KEY,
  })
})

test('stops secrets from being made public, without showing their values', () => {
  const mistakes = [
    { VITE_RESEND_API_KEY: 'hidden-value' },
    { VITE_TURNSTILE_SECRET_KEY: 'hidden-value' },
    { VITE_UPSTASH_REDIS_REST_TOKEN: 'hidden-value' },
    { VITE_CONTACT_TO_EMAIL: 'hidden-value' },
    { VITE_TURNSTILE_SITE_KEY: SECRET_KEY },
    { VITE_TURNSTILE_SITE_KEY: SITE_KEY, TURNSTILE_SECRET_KEY: SITE_KEY },
  ]
  for (const env of mistakes) {
    assert.throws(
      () => checkPublicSettings(env),
      ({ message }) =>
        message.includes('VITE_') &&
        Object.values(env).every((value) => !message.includes(value)),
      Object.keys(env).join(),
    )
  }
})

test('supports both sets of Upstash names, and only uses https', () => {
  const read = (env) => readSettings(env, { requireBotCheck: true }).hasSharedLimits
  assert.equal(read({ UPSTASH_REDIS_REST_URL: 'https://a', UPSTASH_REDIS_REST_TOKEN: 'b' }), true)
  assert.equal(read({ KV_REST_API_URL: 'https://a', KV_REST_API_TOKEN: 'b' }), true)
  assert.equal(read({ KV_REST_API_URL: 'http://a', KV_REST_API_TOKEN: 'b' }), false)
  assert.equal(read({ KV_REST_API_URL: 'https://a' }), false)
  assert.equal(read({}), false)
})
