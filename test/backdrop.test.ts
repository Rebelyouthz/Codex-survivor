import test from 'node:test'
import assert from 'node:assert/strict'
import { Backdrop } from '../src/graphics.ts'

test('dialog opening and resuming always have fresh pictures, repeated visits get the full transition', () => {
  const b = new Backdrop()
  assert.equal(b.reuse(0, 'dialog'), false)
  assert.equal(b.reuse(599, 'dialog'), false)
  const visible = Array.from({ length: 240 }, (_, i) => !b.reuse(600 + i * (1000 / 60), 'dialog'))
  assert.equal(visible.filter(Boolean).length, 30)
  assert.equal(visible[7], true)
  b.close()
  assert.equal(b.reuse(4620, 'none'), false)
  assert.equal(b.reuse(4630, 'dialog'), false)
  assert.equal(b.reuse(5229, 'dialog'), false)
  assert.equal(b.reuse(5230, 'dialog'), true)
})

test('a rotated display or a new drawing buffer refreshes through a full cover', () => {
  const b = new Backdrop()
  assert.equal(b.reuse(1, 'full'), true)
  b.refresh()
  assert.equal(b.reuse(2, 'full'), false)
  assert.equal(b.reuse(3, 'full'), true)
  for (let i = 0; i < 80; i++) assert.equal(b.reuse(i + 4, 'none'), false)
})
