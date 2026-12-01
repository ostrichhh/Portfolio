// Reads the private settings, and stops secrets from being made public.

import { isEmail } from '../shared/contactRules.js'
import { isTestSecret } from './turnstile.js'

const DEFAULT_FROM = 'Portfolio <onboarding@resend.dev>'

// Turnstile site keys have 24 characters, and secret keys have 35.
const MAX_SITE_KEY_LENGTH = 30
const PRIVATE_NAME = /^VITE_.*(SECRET|TOKEN|PASSWORD|API_KEY|RESEND|REDIS|TO_EMAIL)/

const read = (env, ...names) => {
  for (const name of names) {
    const value = env[name]?.trim()
    if (value) return value
  }
  return ''
}

/**
 * `requireBotCheck` is true on the live site. The form then stays off unless
 * Turnstile is set up with real keys.
 */
export function readSettings(env, { requireBotCheck }) {
  const settings = {
    apiKey: read(env, 'RESEND_API_KEY'),
    to: read(env, 'CONTACT_TO_EMAIL'),
    from: read(env, 'CONTACT_FROM_EMAIL') || DEFAULT_FROM,
    turnstileSecret: read(env, 'TURNSTILE_SECRET_KEY'),
    // Vercel's Upstash integration may use either set of names.
    redisUrl: read(env, 'UPSTASH_REDIS_REST_URL', 'KV_REST_API_URL'),
    redisToken: read(env, 'UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_TOKEN'),
  }

  const problems = []
  if (!settings.apiKey.startsWith('re_')) problems.push('RESEND_API_KEY')
  if (!isEmail(settings.to)) problems.push('CONTACT_TO_EMAIL')
  if (
    requireBotCheck &&
    (!settings.turnstileSecret || isTestSecret(settings.turnstileSecret))
  ) {
    problems.push('TURNSTILE_SECRET_KEY')
  }

  return {
    ...settings,
    problems,
    hasSharedLimits: settings.redisUrl.startsWith('https://') && Boolean(settings.redisToken),
  }
}

/** Stops the site from running or building if a secret has a public name. */
export function checkPublicSettings(env) {
  const exposed = Object.keys(env).filter((name) => env[name] && PRIVATE_NAME.test(name))
  if (exposed.length > 0) {
    throw new Error(
      `${exposed.join(', ')}: names that start with VITE_ are public. Remove VITE_ from private settings.`,
    )
  }

  const siteKey = read(env, 'VITE_TURNSTILE_SITE_KEY')
  const isSecret = siteKey && siteKey === read(env, 'TURNSTILE_SECRET_KEY')
  if (isSecret || siteKey.length > MAX_SITE_KEY_LENGTH) {
    throw new Error(
      'VITE_TURNSTILE_SITE_KEY is public, but it looks like a secret key. Use the shorter site key instead.',
    )
  }
}
