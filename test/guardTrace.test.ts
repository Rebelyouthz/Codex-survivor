import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { attackSide, guardSummary } from '../src/guardTrace.ts'
const shot = { type: 'projectile', speed: 7, z: 0.4, element: 'fire', damage: 15, radius: 0.1 } as const
const frame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
test('contact is relative to aim, independent of projectile speed', () => {
  assert.equal(attackSide(-1, 0, 1, 0), 'Front')
  assert.equal(attackSide(0, -3, 0, 1), 'Front')
  assert.equal(attackSide(1, 0, 1, 0), 'Behind')
  assert.equal(attackSide(0, 4, 1, 0), 'Left flank')
  assert.equal(attackSide(-2, 0, 0, -1), 'Right flank')
  assert.equal(attackSide(0, 0, 1, 0), 'Impact')
})
test('fatal hit records actual health and post-block damage even when the hit breaks guard', () => {
  for (const block of [false, true]) {
    const sim = CombatSim.guardLesson(shot, true)
    sim.player.health = 0.5
    sim.player.guard = 1
    while (sim.status === 'active' && sim.tick < 120) sim.step({ ...frame, block })
    const hit = sim.defeatGuard!
    assert.equal(sim.status, 'dead')
    assert.equal(hit.state, block ? 'blocked' : 'down')
    assert.equal(hit.side, 'Front')
    assert.equal(hit.health, 0.5)
    assert.equal(hit.damage, sim.events.find((e) => e.type === 'hurt')!.power)
    assert.equal(hit.heldTicks, block ? sim.tick - 1 : undefined)
    assert.equal(hit.window, 0.18)
    if (block) assert.equal(sim.player.guard, 0)
    assert.match(guardSummary(hit).guard, block ? /Blocked 78% · Held \d+\sms/ : /Guard down/)
  }
})
test('last breath and spent parries produce no false death or second parry window', () => {
  for (const revive of [true, false]) {
    const sim = CombatSim.guardLesson(shot)
    sim.player.health = 0.5
    if (revive) (sim['skills'] as string[]).push('shelter')
    else {
      sim.step({ ...frame, block: true })
      sim['parry'](5)
    }
    while (sim.tick < 100 && sim.status === 'active' && !sim.events.some((e) => e.type === 'hurt'))
      sim.step({ ...frame, block: !revive })
    if (revive) {
      assert.ok(sim.player.health > 1)
      assert.equal(sim.defeatGuard, undefined)
    } else assert.match(guardSummary(sim.defeatGuard!).guard, /Parry used/)
  }
})
