// Asks Cloudflare Turnstile whether a submission came from a real visitor.

import { isIP } from 'node:net'
import { TURNSTILE_ACTION } from '../shared/contactRules.js'

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const TIMEOUT_MS = 5_000
const MAX_TOKEN_LENGTH = 2048

// Cloudflare's public test keys. One of them accepts every visitor, so they
// must never be used on the live site.
const TEST_SECRET = /^[123]x0+AA$/

// These mean our settings or Cloudflare have a problem, not the visitor.
const SERVICE_ERRORS = [
  'missing-input-secret',
  'invalid-input-secret',
  'bad-request',
  'internal-error',
]

export function isTestSecret(secret) {
  return TEST_SECRET.test(secret)
}

/**
 * Returns 'passed', 'failed' or 'unavailable'. Only 'passed' lets a message
 * through, so nothing is sent if Cloudflare can't be reached.
 */
export async function verifyVisitor({ token, secret, visitor, hostname }, sendRequest) {
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_LENGTH) {
    return 'failed'
  }

  try {
    const response = await sendRequest(VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        response: token,
        ...(isIP(visitor) && { remoteip: visitor }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const result = await response.json()

    if (result.success !== true) {
      const problem = SERVICE_ERRORS.find((code) => result['error-codes']?.includes(code))
      if (!problem) return 'failed'
      console.error(`Contact form: Turnstile problem (${problem}).`)
      return 'unavailable'
    }

    // Test keys don't return the real action or hostname.
    if (isTestSecret(secret)) return 'passed'

    // Stops tokens made for another form or website from being used here.
    const isForThisForm =
      result.action === TURNSTILE_ACTION && result.hostname === hostname
    return isForThisForm ? 'passed' : 'failed'
  } catch (error) {
    console.error(`Contact form: couldn't check Turnstile (${error.name}).`)
    return 'unavailable'
  }
}
