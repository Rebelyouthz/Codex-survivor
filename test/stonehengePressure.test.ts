import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, volleyOffset } from '../src/combat.ts'

const run = () => new CombatSim({ route: true, stage: 1, profileLevel: 1, seed: 414 })

function add(sim: CombatSim, kind: 'seer' | 'shooter', side = 1) {
  assert.ok(sim['spawnEnemy'](kind, 6, 0))
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e, { x: sim.player.x + side * 6, y: sim.player.y, attackTimer: 0 })
  return e
}

function advance(sim: CombatSim, ticks: number) {
  for (let i = 0; i < ticks; i++) {
    sim.tick++
    sim['updateEnemies']()
  }
}

test('Stonehenge shooters commit before a sidestep and leave 200 ms between shots', () => {
  const sim = run()
  add(sim, 'shooter')
  add(sim, 'shooter')
  advance(sim, 1)
  assert.equal(sim['activeEnemies'].filter(e => e.telegraph > 0).length, 1)
  sim.player.y += 3
  advance(sim, 28)
  const shots = sim['activeProjectiles']
  assert.equal(shots.length, 1)
  assert.ok(shots[0].vx < 0 && Math.abs(shots[0].vy) < 1e-6)
  advance(sim, 11)
  assert.equal(shots.length, 1)
  advance(sim, 1)
  assert.ok(shots[1].vy > 0)
})

test('a frozen shooter thawing during a seer volley cannot stack two hits on the same tick', () => {
  const sim = run()
  const shooter = add(sim, 'shooter')
  const seer = add(sim, 'seer', -1)
  advance(sim, 1)
  // Place the frozen shot on the same release tick regardless of pool order.
  if (!shooter.telegraph) advance(sim, 28)
  assert.ok(shooter.telegraph && seer.telegraph)
  const seerX = seer.x, seerY = seer.y
  const centre = Math.atan2(seer.chargeY!, seer.chargeX!)
  sim.player.y += 3
  const due = Math.ceil(seer.telegraph * 60)
  const shotDue = Math.ceil(shooter.telegraph * 60)
  const lag = Math.abs(due - shotDue)
  const frozen = due > shotDue ? shooter : seer
  frozen.held = (lag - .5) / 60
  advance(sim, Math.max(due, shotDue))
  const shots = sim['activeProjectiles']
  const first = shots.length
  assert.ok(first === 1 || first === 7)
  advance(sim, 11)
  assert.equal(shots.length, first)
  advance(sim, 1)
  assert.equal(shots.length, 8)
  const fan = shots.filter(p => p.element === 'electric')
  assert.equal(fan.length, 7)
  for (const [i, p] of fan.entries()) {
    const a = centre + volleyOffset(i, 7)
    assert.ok(Math.abs(Math.atan2(p.vy,p.vx) - a) < 1e-6)
    assert.ok(Math.abs(p.x - seerX - seer.radius*Math.cos(a)) < 1e-6)
    assert.ok(Math.abs(p.y - seerY - seer.radius*Math.sin(a)) < 1e-6)
  }
})

test('story timing does not change veteran hard mode, other maps, endless or species-specific attacks', () => {
  const sim = run()
  const e = add(sim, 'shooter')
  assert.equal(sim.lockedVolley(e), true)
  for (const other of [
    new CombatSim({ profileLevel: 1, route: true, stage: 2 }),
    new CombatSim({ profileLevel: 1, endless: true }),
    new CombatSim({ profileLevel: 1, route: true, campaign: { hero: 'liv', hard: true, cleared: { liv: 4, inez: 0, sera: 0 }, hardCleared: { liv: 0, inez: 0, sera: 0 } } }),
  ]) assert.equal(other.lockedVolley(e), false)
  e.breed = 'hollow'
  assert.equal(sim.lockedVolley(e), false)
})

test('an outward pack keeps its own approach distances and distinct bearings at the campaign rim', () => {
  for (const theta of [0, Math.PI/2, -2.35, 3.13]) {
    const s = run()
    const rim = s.arenaRadius - 1.2
    s.player.x = rim * Math.cos(theta)
    s.player.y = rim * Math.sin(theta)
    for (const offset of [-.135, 0, .135, 1.54, -1.54, Math.PI]) {
      const distance = offset ? 7.3 : 6.7
      assert.ok(s['spawnEnemy']('grunt', distance, theta + offset))
      const e = s['activeEnemies'].at(-1)!
      assert.ok(Math.hypot(e.x,e.y) <= rim + 1e-7)
      assert.ok(Math.abs(Math.hypot(e.x-s.player.x,e.y-s.player.y)-distance) < 1e-7)
      assert.ok(e.swarm)
    }
    const [left,,right] = s['activeEnemies']
    assert.ok(Math.hypot(left.x-right.x,left.y-right.y) > 1.4)
  }
})
