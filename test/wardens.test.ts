import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { lockedVolley } from '../src/wardens.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function duel(stage: number) {
  const sim = new CombatSim({
    route: true,
    expedition: true,
    stage,
    maxHealth: 9999,
    autoPowers: { aura: 0, meteor: 0 },
  })
  sim['spawnTimer'] = 120
  sim['spawnEnemy']('boss', 6)
  const foe = sim.enemies.find((e) => e.active)!
  Object.assign(foe, { attackTimer: 0, x: -6, y: 0 })
  return { sim, foe }
}

test('Prism telegraphs hold through the phase break and the next volley begins a three-beat answer', () => {
  const { sim, foe } = duel(2)
  sim.step(idle)
  assert.equal(foe.volley, lockedVolley(2, false, 0))
  foe.health = foe.maxHealth * 0.4
  sim.player.y = 4
  while (foe.telegraph) sim.step(idle)
  const shots = sim.projectiles.filter((s) => s.active && !s.friendly)
  assert.equal(shots.length, 5)
  assert.ok(shots.every((s) => s.element === 'fire' && s.vx > 0))
  assert.ok(shots.reduce((sum, s) => sum + s.vy, 0) < 0)
  for (let i = 0; i < 3; i++) {
    foe.attackTimer = 0
    sim.step(idle)
    assert.equal(foe.volley, lockedVolley(2, true, i))
    while (foe.telegraph) sim.step(idle)
  }
})
test('the Curator telegraphs incoming ice at the same angles as the actual shots', () => {
  const { sim, foe } = duel(3)
  foe.health = foe.maxHealth * 0.3
  sim.step(idle)
  assert.equal(foe.volley, lockedVolley(3, true, 0))
  while (foe.telegraph) sim.step(idle)
  foe.attackTimer = 0
  sim.step(idle)
  const plan = foe.volley!
  assert.ok(plan.inward)
  sim.player.y = 5
  while (foe.telegraph) sim.step(idle)
  const wave = sim.projectiles.filter((p) => p.active && !p.friendly && p.bornTick === sim.tick)
  assert.equal(wave.length, 12)
  for (const p of wave) {
    assert.equal(p.element, 'ice')
    assert.ok((p.x - foe.x) * p.vx + (p.y - foe.y) * p.vy < 0)
    assert.ok(
      plan.offsets.some(
        (a) =>
          Math.abs(p.vx + Math.cos(a) * plan.speed) < 0.00001 && Math.abs(p.vy + Math.sin(a) * plan.speed) < 0.00001,
      ),
    )
  }
})

test('the Ring Warden leads a sustained orbit and all bolts stay on the original floor markings', () => {
  for (const sign of [-1, 1]) {
    const { sim, foe } = duel(1)
    foe.attackTimer = 0.5
    for (let i = 0; !foe.volley && i < 40; i++) sim.step({ ...idle, moveY: sign })
    const plan = foe.volley!
    assert.ok(plan.windup >= 0.6)
    const angle = Math.atan2(foe.chargeY!, foe.chargeX!)
    const bearing = Math.atan2(sim.player.y - foe.y, sim.player.x - foe.x)
    assert.ok(sign * (angle - bearing) > 0.1)
    foe.health = foe.maxHealth * 0.4
    while (foe.telegraph) sim.step({ ...idle, moveY: -sign })
    const wave = sim.projectiles.filter(p => p.active && p.bossVolley)
    assert.equal(wave.length, plan.offsets.length)
    for (const p of wave) {
      assert.ok(plan.offsets.some(a => Math.hypot(
        p.vx - Math.cos(angle + a) * plan.speed,
        p.vy - Math.sin(angle + a) * plan.speed,
      ) < 0.00001))
    }
    foe.attackTimer = 0
    sim.step(idle)
    assert.equal(foe.volley, lockedVolley(1, true, 0))
  }
})

test('a flank behind the Prism beats its whole sweep and the Curator returns through the same wheel', () => {
  for (const stage of [2, 3]) {
    const { sim, foe } = duel(stage)
    foe.health = foe.maxHealth * 0.4
    sim.step(idle)
    const centre = [foe.x, foe.y]
    const axis = Math.atan2(foe.chargeY!, foe.chargeX!)
    const first = foe.volley!
    sim.player.x = foe.x - 6
    for (let i = 0; i < 140 && foe.volley === first; i++) sim.step(idle)
    for (let i = 0; i < 100 && !foe.volley; i++) sim.step(idle)
    assert.deepEqual([foe.x, foe.y], centre)
    assert.equal(Math.atan2(foe.chargeY!, foe.chargeX!), axis)
    const next = foe.volley!
    if (stage === 2) assert.ok(next.offsets.every(a => Math.cos(axis + a) > 0))
    else {
      assert.ok(next.inward)
      assert.ok(Math.abs(next.offsets[0] - first.offsets[1] / 2) < 1e-8)
    }
  }
})
