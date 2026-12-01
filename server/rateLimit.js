// Limits how many messages can be sent, and how often visitors can try.

import { createHmac } from 'node:crypto'
import { isIPv6 } from 'node:net'

const MINUTE = 60
const HOUR = 60 * MINUTE

// Only messages that pass the bot check count. The daily limit stays below
// Resend's free limit of 100 emails a day.
export const MESSAGE_LIMITS = [
  { name: 'visitor', perVisitor: true, max: 3, seconds: 10 * MINUTE },
  { name: 'hour', max: 20, seconds: HOUR },
  { name: 'day', max: 60, seconds: 24 * HOUR },
]

// Attempts are counted before the bot check, whether or not they pass it.
export const ATTEMPT_LIMIT = { max: 10, seconds: 10 * MINUTE }
const MAX_TRACKED_VISITORS = 5_000

const SHARED_TIMEOUT_MS = 2_000

/**
 * Groups IPv6 addresses by network (/64), because one person or server often
 * controls a whole network's worth of addresses.
 */
export function getVisitorKey(address) {
  const plain = address.replace(/^::ffff:(?=\d+\.)/i, '').split('%')[0]
  if (!isIPv6(plain)) return plain

  const [start, end] = plain.split('::')
  const groups = start ? start.split(':') : []
  if (end !== undefined) {
    const last = end ? end.split(':') : []
    groups.push(...Array(8 - groups.length - last.length).fill('0'), ...last)
  }
  const network = groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16))
  return `${network.join(':')}::/64`
}

/**
 * Limits attempts per visitor, so bots can't use this server to flood other
 * services. Returns the seconds to wait, or 0 if the attempt is allowed.
 */
export function createAttemptLimiter(now) {
  const visitors = new Map()

  return (visitor) => {
    const time = now()
    let entry = visitors.get(visitor)

    if (!entry || entry.resetAt <= time) {
      visitors.delete(visitor)
      // Keeps memory use steady by forgetting the oldest visitor first.
      if (visitors.size >= MAX_TRACKED_VISITORS) {
        visitors.delete(visitors.keys().next().value)
      }
      entry = { count: 0, resetAt: time + ATTEMPT_LIMIT.seconds * 1000 }
      visitors.set(visitor, entry)
    }

    entry.count += 1
    return entry.count > ATTEMPT_LIMIT.max ? Math.ceil((entry.resetAt - time) / 1000) : 0
  }
}

/**
 * Applies MESSAGE_LIMITS using this server's memory. The daily limit also caps
 * the size of the list. Returns the seconds to wait, or 0 if allowed.
 */
export function createMemoryLimiter(now) {
  const longest = Math.max(...MESSAGE_LIMITS.map(({ seconds }) => seconds)) * 1000
  let accepted = []

  return (visitor) => {
    const time = now()
    accepted = accepted.filter((entry) => time - entry.time < longest)

    for (const { perVisitor, max, seconds } of MESSAGE_LIMITS) {
      const windowMs = seconds * 1000
      const recent = accepted.filter(
        (entry) =>
          time - entry.time < windowMs && (!perVisitor || entry.visitor === visitor),
      )
      if (recent.length >= max) {
        const allowedAt = recent[recent.length - max].time + windowMs
        return Math.ceil((allowedAt - time) / 1000)
      }
    }

    accepted.push({ visitor, time })
    return 0
  }
}

// Checks every limit before counting the message, so blocked messages don't
// use up the limits. Redis runs the whole script as one step, so messages that
// arrive at the same moment can't slip past a limit.
export const LIMIT_SCRIPT = `
for i, key in ipairs(KEYS) do
  if tonumber(redis.call('GET', key) or '0') >= tonumber(ARGV[i * 2 - 1]) then
    return math.max(redis.call('TTL', key), 1)
  end
end
for i, key in ipairs(KEYS) do
  if redis.call('INCR', key) == 1 then
    redis.call('EXPIRE', key, ARGV[i * 2])
  end
end
return 0
`

/**
 * Applies MESSAGE_LIMITS using Upstash Redis, so every copy of the server shares
 * the same counts. Visitors are stored as keyed hashes, not IP addresses, and
 * the counts expire by themselves. Throws an error if Upstash can't be used.
 */
export function createSharedLimiter({ url, token, hashKey }, sendRequest) {
  return async (visitor) => {
    const visitorHash = createHmac('sha256', hashKey).update(visitor).digest('hex')
    const keys = MESSAGE_LIMITS.map(({ name, perVisitor }) =>
      perVisitor ? `contact:${name}:${visitorHash}` : `contact:${name}`,
    )
    const limits = MESSAGE_LIMITS.flatMap(({ max, seconds }) => [max, seconds])

    const response = await sendRequest(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', LIMIT_SCRIPT, keys.length, ...keys, ...limits]),
      signal: AbortSignal.timeout(SHARED_TIMEOUT_MS),
    })
    const { result } = await response.json()
    if (!response.ok || !Number.isInteger(result)) throw new Error('Unexpected reply')
    return result
  }
}
