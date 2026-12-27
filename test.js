import test from 'node:test'
import assert from 'node:assert/strict'
import { analyze } from './engine.js'
import { examples } from './examples.js'

for (const [language, label, text] of examples) {
  test(language + ' ' + label, () => {
    const r = analyze(text)
    assert.equal(r.language, language)
    assert.ok(r.matched && r.steps.length >= 2)
    assert.doesNotMatch(r.title + r.reason + r.steps, /\$\d/)
  })
}
test('real runtime exception', () => {
  let error
  try {
    const account = null
    account.balance
  } catch (e) {
    error = e
  }
  const r = analyze(error.stack)
  assert.match(r.title, /balance.*null/)
  assert.match(r.location, /test.js:\d+:\d+/)
})
test('prefer application frames', () => {
  const r = analyze(
    "TypeError: Cannot read properties of undefined (reading 'map')\n at fn (node_modules/a.js:4:4)\n at ui (src/list.jsx:6:1)",
  )
  assert.equal(r.location, 'src/list.jsx:6:1')
  assert.match(r.code, /Array.isArray/)
})
test('last Python frame in a chained exception', () => {
  const r = analyze(
    'Traceback (most recent call last):\nFile "app.py", line 2\nKeyError: name\nTraceback (most recent call last):\nFile "user.py", line 7\nIndexError: list index out of range',
  )
  assert.equal(r.location, 'user.py:7')
  assert.match(r.title, /index/)
})
test('nested cause takes priority', () => {
  assert.match(
    analyze('java.lang.NullPointerException\nCaused by: java.lang.ClassNotFoundException').title,
    /class/,
  )
  assert.match(analyze('TypeError: Failed to fetch\ncause: ECONNREFUSED').title, /refused/)
})
test('compiler location', () => assert.equal(analyze(examples[2][2]).location, 'src/cart.ts:12:7'))
test('terminal color', () =>
  assert.match(analyze("\x1b[31mNameError: name 'a' is not defined\x1b[0m").title, /“a”/))
test('manual filter', () => assert.equal(analyze('KeyError: 3', 'Git').matched, false))
test('unknown error with source', () => {
  const r = analyze('SampleError: unrecognized message\n at app.js:8:6')
  assert.equal(r.matched, false)
  assert.equal(r.location, 'app.js:8:6')
})
test('reject blank or oversized input', () => {
  assert.throws(() => analyze('\n\t'))
  assert.throws(() => analyze('a'.repeat(100001)))
})
test('port contention', () =>
  assert.match(
    analyze('Error: listen EADDRINUSE: address already in use 127.0.0.1:4173').title,
    /port/,
  ))
