import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { stationStats, type StationRanks } from '../src/stationRanks.ts'
import { example } from '../src/stationDisplay.ts'
const start = {
  buildings: { forge: 5, home: 5, ripperdoc: 5, hatchery: 5 },
  resources: { scrap: 64 },
  workshop: { parts: 30, sorties: 8 },
}
const frame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
test('ranks have one cost per station, stale actions cannot buy twice, switches persist and spend nothing', () => {
  const g = new Progression(start)
  assert.ok(!new Progression().tuneStation('forge', 'breaker', 0))
  assert.ok(!g.tuneStation('forge', 'cooling', 0))
  assert.ok(g.tuneStation('forge', 'breaker', 0))
  assert.ok(!g.tuneStation('forge', 'breaker', 0))
  assert.ok(g.tuneStation('forge', 'breaker', 1, 'breaker'))
  assert.ok(g.tuneStation('forge', 'steady', 2, 'breaker'))
  assert.ok(!g.tuneStation('forge', 'breaker', 2, 'breaker'))
  assert.ok(g.tuneStation('forge', 'steady', 2, 'steady'))
  assert.ok(!g.tuneStation('forge', 'steady', 3, 'steady'))
  assert.ok(g.tuneStation('forge', 'breaker', 3, 'steady'))
  const saved = new Progression(g.state)
  assert.equal(saved.state.workshop.parts, 24)
  assert.equal(saved.state.resources.scrap, 52)
  const sim = new CombatSim(heroKit(saved))
  assert.equal(sim.training.breaker, 0.12)
  assert.equal(sim.training.steady, 0)
})
test('completed buildings, qualifying returns, payment, failed writes and malformed ranks', () => {
  const s = {
    ...start,
    workshop: {
      sorties: 2,
      parts: 3,
      stations: { home: { mode: 'return', rank: 4 }, forge: { mode: 'bond', rank: 1 } },
    },
  }
  const g = new Progression(s)
  assert.deepEqual(g.state.workshop.stations, { home: { rank: 1, mode: 'return' } })
  assert.equal(g.tuneStation('home', 'return', 1, 'return'), false)
  assert.equal(new Progression({ ...s, resources: { scrap: 1 } }).tuneStation('forge', 'steady', 0), false)
  assert.equal(new Progression({ ...s, buildings: {} }).tuneStation('forge', 'steady', 0), false)
  const full = new Progression(s, () => {
    throw new Error('full')
  })
  const prior = full.state
  assert.throws(() => full.tuneStation('forge', 'steady', 0))
  assert.equal(prior, full.state)
  assert.equal(stationStats({ home: { rank: 4, mode: 'return' } }).return, 0)
})
test('plate breaker changes armoured contacts alone and the example matches the damage', () => {
  const hit = (stone: boolean, rank: number) => {
    const s = new CombatSim({ stations: { forge: { rank, mode: 'breaker' } } })
    s['spawnEnemy']('grunt', 2, 0)
    const target = s.enemies.find((e) => e.active)!
    target.health = target.maxHealth = 1000
    if (stone) target.temper = 'stone'
    s['hit'](target, 100, 'pistol', 'physical', 1, 0, 'core', 'pistol')
    return 1000 - target.health
  }
  close(hit(false, 3), hit(false, 0))
  close(hit(true, 3), 56)
  assert.equal(parseFloat(example('breaker', 3)[1]!), 56)
})
test('recoil training tightens real shots while keeping damage and guard rules', () => {
  const fire = (rank: number) => {
    const s = new CombatSim({ primary: 'pistol', seed: 991, stations: { forge: { rank, mode: 'steady' } } })
    s.player.aimX = 1
    s.player.aimY = 0
    s['attack']()
    const p = s.projectiles.find((p) => p.active)!
    return [Math.atan2(p.vy, p.vx), s.steadyTicks, p.damage] as const
  }
  const a = fire(0),
    b = fire(3)
  assert.notEqual(a[0], 0)
  close(b[0], a[0] * 0.88)
  assert.equal(b[1], 21)
  assert.equal(a[2], b[2])
})
test('sword cadence carries partial ticks and preserves the three-strike cycle', () => {
  const s = new CombatSim({ primary: 'katana', stations: { home: { rank: 3, mode: 'return' } } })
  s['spawnTimer'] = Infinity
  const seen: number[] = []
  for (let i = 0; i < 450; i++) {
    s.step({ ...frame, attack: true })
    for (const e of s.events)
      if (e.type === 'attack') {
        assert.equal(e.bladeStep, 1 + (seen.length % 3))
        seen.push(s.tick)
      }
  }
  // Three complete phrases plus one forehand. Quick return takes
  // 12% off the 50 tick mean and still carries the fractional recovery.
  assert.equal(seen[9]! - seen[0]!, 396)
  assert.equal(seen[10]! - seen[0]!, 441)
})
test('the recovery lab and whistle post affect actual timers and isolate the two clinic modes', () => {
  const make = (stations: StationRanks) =>
    new CombatSim({ primary: 'glassgun', stations, pet: { species: 'sparkwing', grade: 0, level: 1, traits: [] } })
  const a = make({}),
    b = make({ ripperdoc: { mode: 'cooling', rank: 3 }, hatchery: { mode: 'bond', rank: 2 } }),
    c = make({ ripperdoc: { mode: 'footing', rank: 3 } })
  for (const s of [a, b, c]) {
    s.glassHeat = 100
    s.player.guard = 0
    s.step(frame)
  }
  close(a.player.reloadTimer * 0.88, b.player.reloadTimer)
  close(a.player.reloadTimer, c.player.reloadTimer)
  close(a.player.guard, b.player.guard)
  close(c.player.guard, 1.12 * a.player.guard)
  close(c.standing.guardRecovery, 1.12 * 23)
  close((a.callCharge - 0.35) * 1.08, b.callCharge - 0.35)
})
