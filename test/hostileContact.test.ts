import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const run = () => new CombatSim({ seed: 414, stage: 1, profileLevel: 1, route: true })
const radius = .15

function shot(sim: CombatSim, x: number, y = 0, speed = 8.2) {
  const p = sim.player
  return sim['spawnProjectile'](p.x + x, p.y + y, .72, 1, 0, speed, 11, false, 'enemy', 'physical', radius, 3.8, 1)!
}

test('a protected contact cannot damage Liv from behind when immunity ends on the next tick', () => {
  const sim = run()
  const p = sim.player
  const health = p.health
  p.invulnerable = 1.5 / 60
  const incoming = shot(sim, -.01)
  sim.step(idle)
  assert.ok(p.invulnerable > 0)
  sim.step(idle)
  assert.equal(p.invulnerable, 0)
  assert.equal(p.health, health)
  assert.equal(incoming.active, false)
  assert.equal(sim.perfectDodges, 0)

  // A genuinely new hit after protection expires must still hurt.
  shot(sim, -.55)
  sim.step(idle)
  assert.ok(p.health < health)
})

test('one perfect dodge clears both crossing rounds, preserves a near miss and pays once', () => {
  const sim = run()
  const p = sim.player
  const health = p.health
  p.invulnerable = .18
  sim['dodgeWindow'] = 7
  // These sweep across the entire player in one tick. The parallel lane
  // passes just outside the expanded hit circle.
  const a = shot(sim, -1, 0, 120)
  const miss = shot(sim, -1, p.radius + radius + .001, 120)
  const b = shot(sim, -1, .1, 120)
  sim['updateProjectiles']()
  assert.equal(sim.perfectDodges, 1)
  assert.equal(p.health, health)
  assert.equal(a.active || b.active, false)
  assert.ok(miss.active && miss.x > p.x)
  assert.equal(sim.projectileCount, 1)
  assert.equal(sim.nextProjectile(0), miss.id)
  assert.equal(sim.nextProjectile(miss.id + 1), -1)
})

test('two overlapping unguarded hits grant protection on the first and consume both shots', () => {
  const sim = run()
  const control = run()
  shot(control, -.55)
  control['updateProjectiles']()
  shot(sim, -.55)
  shot(sim, -.55)
  sim['updateProjectiles']()
  assert.ok(sim.player.invulnerable > 0)
  assert.equal(sim.player.health, control.player.health)
  assert.equal(sim.projectileCount, 0)
})

test('a protected hit leaves the parry available for a later frontal shot', () => {
  const sim = run()
  const p = sim.player
  const health = p.health
  Object.assign(p, { aimX: -1, aimY: 0, blocking: true, invulnerable: .01 })
  sim['parryTimer'] = .1
  const blocked = shot(sim, -.55)
  sim['updateProjectiles']()
  assert.equal(blocked.active, false)
  assert.equal(sim['parryTimer'], .1)
  p.invulnerable = 0
  const returned = shot(sim, -.55)
  sim['updateProjectiles']()
  assert.equal(p.health, health)
  assert.ok(returned.active && returned.friendly && returned.vx < 0)
  assert.equal(returned.element, 'electric')
  assert.equal(sim['parryTimer'], 0)
})
