import { test } from 'node:test'
import assert from 'node:assert/strict'
import { remainsFar } from '../src/remains.ts'

test('impacts, airborne pieces, the immediate foreground and the high setting keep detail', () => {
  for (const loose of [false, true]) {
    assert.equal(remainsFar(36, 7, 2, loose, true, .3, false), false)
    assert.equal(remainsFar(36, 7, 2, loose, false, 1, false), false)
    assert.equal(remainsFar(4, 7, 1.4, loose, true, 1, false), false)
    assert.equal(remainsFar(36, 22, 1.4, loose, true, 1, false), false)
  }
  assert.equal(remainsFar(36, 7, 3.3, false, true, 1, false), false)
})

test('only small settled pieces step down early, with a stable transition band', () => {
  assert.equal(remainsFar(16, 7, 1.94, true, true, 1, false), true)
  assert.equal(remainsFar(16, 7, 1.94, false, true, 1, false), false)
  assert.equal(remainsFar(36, 7, 1.94, false, true, 1, false), true)
  assert.equal(remainsFar(2.6**2, 7, 1.94, true, true, 1, true), true)
  assert.equal(remainsFar(2.6**2, 7, 1.94, true, true, 1, false), false)
})
