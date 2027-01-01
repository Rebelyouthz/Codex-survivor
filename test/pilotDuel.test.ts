import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import { pilotStep, type Pilot } from '../scripts/pilot.ts'

function stair(pilot: Pilot) {
  const s = new CombatSim({
    seed: 401, stage: 1, profileLevel: 4, route: true, ringbreaker: true,
    expedition: true, starter: 'pistol', unlockedManuals: ['pistol'],
  })
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  s.player.x = door.x
  s.player.y = door.y + 6
  return { s, d: s.guardian!, step: pilotStep(s, 401, pilot, { starter: 'pistol' }) }
}

test('duelist matches expert before the first warning and needs time to notice it', () => {
  const normal = stair('expert'), aware = stair('duelist')
  const { s, d } = aware
  let i = 0
  for (; i < 500; i++) {
    if ((d.mode === 'hurl' || d.mode === 'smash') && d.age / 60 >= 0.22) break
    normal.step(i)
    aware.step(i)
    assert.deepEqual(s.player, normal.s.player)
    assert.equal(d.foe?.health, normal.d.foe?.health)
    assert.equal(d.mode, normal.d.mode)
  }
  assert.ok(i < 500)
  const health = s.player.health
  for (; i < 620 && d.mode !== 'rest'; i++) {
    normal.step(i)
    aware.step(i)
  }
  assert.equal(d.mode, 'rest')
  assert.ok(Math.hypot(s.player.x - d.aim.x, s.player.y - d.aim.y) > d.radius)
  assert.equal(s.player.health, health)
  assert.ok(normal.s.player.health < health)
})

test('duelist spends a real dash to cross an announced shockwave, then returns to the stair', () => {
  const { s, d, step } = stair('duelist')
  const p = s.player
  let crossed = false
  for (let i = 0; i < 60 * 100 && s.phase === 1; i++) {
    const warning = d.mode === 'rest' && d.aftershock && !p.dashCooldown
    const gap = Math.hypot(p.x - d.aim.x, p.y - d.aim.y)
    step(i)
    if (warning && p.dashCooldown > 0) {
      assert.ok(gap > (d.wave || d.radius))
      assert.ok(Math.hypot(p.x - d.aim.x, p.y - d.aim.y) < gap)
      crossed = true
    }
  }
  assert.ok(crossed)
  assert.equal(d.mode, 'dead')
  assert.equal(s.chests.filter(c => c.source === 'ringbreaker').length, 1)
  assert.equal(s.phase, 2)
})
