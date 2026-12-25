import test from 'node:test'
import assert from 'node:assert/strict'
import { PondLife } from '../src/pondLife.ts'

test('one splash at re-entry at different frame rates, no daytime frog', () => {
  for (const fps of [20, 30, 60, 120]) {
    const pond = new PondLife(27)
    let splashes = 0
    for (let frame = 1; frame <= fps * 9; frame++) {
      pond.update(1 / fps, 1, 0, -26)
      if (pond.splash) {
        splashes++
        assert.ok(Math.abs(frame / fps - 2.49) < 0.07)
      }
      assert.equal(pond.croak, false)
    }
    assert.equal(splashes, 1)
    assert.equal(pond.volume, 1)
  }
})

test('falls fade out towards camp, frogs call intermittently near water at night', () => {
  const pond = new PondLife(27)
  for (let i = 0; i < 900; i++) {
    pond.update(0.05, 0, 0, 0)
    assert.equal(pond.croak || pond.splash, false)
    assert.equal(pond.volume, 0)
  }
  pond.update(0.05, 0, 0, -17)
  assert.ok(pond.volume > 0 && pond.volume < 1)
  let calls = 0
  for (let i = 0; i < 900; i++) {
    pond.update(0.05, 0, 0, -26)
    if (pond.croak) calls++
  }
  assert.ok(calls >= 2 && calls <= 5)
})
