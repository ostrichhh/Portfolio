import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAttemptLimiter, getVisitorKey } from './rateLimit.js'

test('groups IPv6 addresses by network and leaves others alone', () => {
  const cases = {
    '203.0.113.7': '203.0.113.7',
    '::ffff:203.0.113.7': '203.0.113.7',
    '2001:db8:1:2:3:4:5:6': '2001:db8:1:2::/64',
    '2001:0DB8:0001:0002::9': '2001:db8:1:2::/64',
    '2001:db8::1': '2001:db8:0:0::/64',
    '::1': '0:0:0:0::/64',
    'fe80::1%eth0': 'fe80:0:0:0::/64',
    unknown: 'unknown',
  }
  for (const [address, key] of Object.entries(cases)) {
    assert.equal(getVisitorKey(address), key, address)
  }
})

test('a huge botnet cannot fill up the server’s memory', () => {
  const checkAttempts = createAttemptLimiter(() => 0)
  const before = process.memoryUsage().heapUsed
  for (let i = 0; i < 300_000; i += 1) checkAttempts(`bot-${i}`)
  const usedMegabytes = (process.memoryUsage().heapUsed - before) / 1024 / 1024
  assert.ok(usedMegabytes < 60, `used ${usedMegabytes.toFixed(1)} MB`)

  // Recent visitors are still remembered after all of that.
  for (let i = 0; i < 9; i += 1) checkAttempts('bot-299999')
  assert.ok(checkAttempts('bot-299999') > 0)
})
