import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'

// Use the same undefended hit to compare the live damage path across modes.
function hit(seconds: number, options: CombatOptions = {}) {
  const s = new CombatSim({ route: true, stage: 1, expedition: true, ...options })
  s.tick = Math.round(seconds * 60)
  const before = s.player.health
  s['hurt'](16, false)
  return before - s.player.health
}

test('Stonehenge crossfire gains weight gradually and rejoins the existing curve at 90 seconds', () => {
  const ratio = (t: number) => hit(t, { profileLevel: 1 }) / hit(t)
  assert.ok(Math.abs(ratio(10) - 0.35) < 1e-8)
  assert.ok(ratio(50) < ratio(70) && ratio(70) < ratio(89))
  assert.ok(Math.abs(ratio(90 - 1 / 60) - 1) < 1e-5)
  for (const t of [90, 150, 300]) assert.equal(ratio(t), 1)
})

test('tutorial, other routes and standalone encounters keep their incoming damage', () => {
  for (const settings of [{ trainingOpening: true }, { stage: 2 }, { stage: 3 }, { route: false }]) {
    const control = hit(16, settings)
    assert.ok(control > 0)
    assert.equal(hit(16, { ...settings, profileLevel: 2 }), control)
  }
})
