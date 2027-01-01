import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizePreferences } from '../src/session.ts'
import { Phone16, phone16Screen, usePhone16 } from '../src/phone16.ts'

function run(p: Phone16, hz: number, seconds: number) {
  let changes = 0
  for (let i = 0; i < Math.round(hz * seconds); i++) if (p.sample(1000 / hz)) changes++
  return changes
}

test('a compatible iPhone screen opts into the 60 Hz preset in either orientation, respecting manual preferences', () => {
  const agent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'
  assert.ok(phone16Screen(agent, 393, 852, 3, true))
  assert.ok(phone16Screen(agent, 852, 393, 3, true))
  assert.ok(!phone16Screen(agent, 390, 844, 3, true))
  assert.ok(!phone16Screen(agent, 393, 852, 2, true))
  assert.ok(!phone16Screen('Android', 393, 852, 3, true))
  assert.ok(!phone16Screen(agent, 393, 852, 3, false))
  assert.ok(usePhone16('auto', true))
  assert.ok(!usePhone16('auto', false))
  assert.ok(usePhone16('iphone16', false))
  assert.equal(normalizePreferences({ graphics: 'iphone16' }).graphics, 'iphone16')
  assert.equal(normalizePreferences({ graphics: 'older' }).graphics, 'auto')
  for (const q of ['low','medium','high'] as const) assert.ok(!usePhone16(q, true))
})

test('drops under 55, stays at 55, ignores a short burst and returns to full clarity in single steps', () => {
  const p = new Phone16()
  assert.equal(p.tier.scale, 1.8)
  assert.equal(run(p, 55, 10), 0)
  assert.equal(run(p, 54, 1), 0)
  assert.equal(run(p, 60, 2), 0)
  assert.equal(run(p, 54, 2), 1)
  assert.equal(p.tier.scale, 1.65)
  assert.equal(run(p, 58, 12), 0)
  assert.equal(run(p, 60, 6), 0)
  assert.equal(run(p, 60, 4), 1)
  assert.equal(p.tier.scale, 1.8)
  assert.equal(run(p, 60, 20), 1)
  assert.equal(p.tier.scale, 2)
  assert.equal(p.ratio(393, 852, 3), 2)
  assert.equal(p.ratio(852, 393, 3), 2)
  assert.equal(p.ratio(393, 852, 1), 1)
  assert.ok(p.ratio(2000, 1000, 3) ** 2 * 2000000 <= 1340000)
})

test('loading spikes and menu time cannot trigger a downgrade or an early upgrade', () => {
  const p = new Phone16()
  for (let i = 0; i < 5; i++) {
    run(p, 60, .4)
    for (const bad of [0, NaN, -1, Infinity, 700]) assert.equal(p.sample(bad), false)
    run(p, 60, .5)
  }
  assert.equal(p.tier.scale, 1.8)
  for (let i = 0; i < 10; i++) {
    p.suspend()
    assert.equal(p.sample(30000), false)
    assert.equal(run(p, 48, 1), 0)
  }
  assert.equal(p.tier.scale, 1.8)
})

test('dropped refreshes at 60 Hz count even when most pictures are individually on time', () => {
  const p = new Phone16()
  for (let i = 0; i < 102; i++) p.sample((i % 7 ? 1 : 2) * 1000 / 60)
  assert.equal(p.tier.scale, 1.65)
  assert.equal(run(p, 36, 1), 1)
  assert.equal(p.tier.alternateShadows, true)
  run(p, 25, 30)
  assert.equal(p.tier.scale, .9)
  assert.ok(p.tier.effects >= .7)
  assert.ok(p.tier.detail >= 6)
  assert.equal(run(p, 12, 30), 0)
  run(p, 60, 75)
  assert.equal(p.tier.scale, 2)
})

test('a locked 30 Hz cadence tests relief first, then holds instead of running the buffer down to minimum', () => {
  const p = new Phone16()
  assert.equal(run(p, 30, 25), 2)
  assert.equal(p.tier.scale, 1.5)
  assert.equal(run(p, 22, 1.4), 2)
  assert.equal(p.tier.scale, 1.18)
  assert.equal(run(p, 60, 10), 1)
})

test('a failed attempt to increase quality gives the device more time before the next attempt', () => {
  const p = new Phone16()
  assert.equal(run(p, 60, 9), 1)
  assert.equal(run(p, 49, 2.4), 1)
  assert.equal(p.tier.scale, 1.8)
  assert.equal(run(p, 60, 12), 0)
  assert.equal(run(p, 60, 7), 1)
})

test('recurring 60 Hz hitches survive window boundaries, one stutter and 55 Hz stay sharp', () => {
  // One picture stretches over six refreshes. The old trimmed average
  // discarded every hitch and tried to sharpen the scene at 54 FPS.
  for (const dropped of [2, 3, 4, 5]) {
    for (const interval of [9, 11]) {
      const p = new Phone16()
      const period = interval * dropped
      for (let i = 0; i < 540; i++) p.sample((i % period === 9 ? dropped + 1 : 1) * 1000 / 60)
      if (interval === 9) assert.ok(p.tier.scale < 1.8, '54 Hz needs relief')
      else assert.equal(p.tier.scale, 1.8, '55 Hz needs no change')
    }
  }
  const p = new Phone16()
  run(p, 60, .4)
  assert.equal(p.sample(100), false)
  assert.equal(run(p, 60, 2), 0)
  assert.equal(p.tier.scale, 1.8)
})

test('long rendering hitches lower detail at 54 fps and hold detail at 55 fps', () => {
  // At 60 Hz a frame spanning six refreshes can clock just over 100 ms.
  // Vary the position of the hitch relative to the 800 ms sample window.
  const tick = 1000 / 60
  for (const dropped of [5, 6, 8, 12]) {
    for (const gap of [9, 11]) {
      const period = gap * dropped
      const hitch = (dropped + 1) * tick + (gap === 9 && dropped === 5 ? .001 : 0)
      for (let phase = 0; phase < period; phase++) {
        const p = new Phone16()
        for (let i = 0; i < 960; i++) {
          if (p.sample(i % period === phase ? hitch : tick)) break
        }
        assert.equal(p.tier.scale, gap === 9 ? 1.65 : 1.8,
          `${dropped} missed refreshes every ${period} frames, starting at frame ${phase}`)
      }
    }
  }
})

test('interrupted windows cannot earn a sharper frame, uninterrupted ones allow recovery', () => {
  const p = new Phone16()
  for (let i = 0; i < 12; i++) {
    run(p, 60, .85)
    p.sample(700)
  }
  assert.equal(p.tier.scale, 1.8)
  p.suspend()
  p.sample(30_000)
  run(p, 60, .4)
  p.sample(200)
  assert.equal(run(p, 60, 2), 0)
  assert.equal(p.tier.scale, 1.8)
  assert.equal(run(p, 60, 8), 1)
  assert.equal(p.tier.scale, 2)
})
