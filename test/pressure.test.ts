import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World } from '../src/world.ts'
import { Turf } from '../src/turf.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'

test('pressure queries leave scenery intact and stop the far hit without shielding the near face', () => {
  const world = new World(new THREE.Scene())
  const stone = { x: 1, z: 0, radius: 0.4, height: 1, health: 1, kind: 'rock' as const, ground: 0, lastEffect: 0 }
  world['addScenery'](stone)
  const blastBlocked = (x: number, y: number, u: number, v: number) => world.impact(x, y, u, v, 0) !== undefined
  assert.ok(!blastBlocked(0.6, 0, -1, 0))
  assert.ok(blastBlocked(0.6, 0, 2, 0))
  for (const attack of ['rocket', 'meteor', 'censer', 'mortar']) {
    const sim = new CombatSim({ blastBlocked })
    for (const x of [1.8, -1.8]) {
      sim['spawnEnemy']('grunt', 4)
      Object.assign(sim['activeEnemies'].at(-1)!, { x, y: 0, z: 0, health: 5000, maxHealth: 5000 })
    }
    const [hidden, visible] = sim['activeEnemies']
    const shell = Object.assign(sim.projectiles[0], { x: 0, y: 0, damage: 100, element: 'fire' as const })
    if (attack === 'rocket') sim['rocketBurst'](shell, 0, 0, 'fire', 3, 100)
    else if (attack === 'meteor') sim['areaPower']('meteor', 0, 0, 3, 100, 'fire')
    else if (attack === 'censer') sim['slam'](100, 1, 0, 3, 0)
    else sim['crack'](shell)
    assert.equal(hidden.health, 5000, attack)
    assert.equal(hidden.knockX, 0)
    assert.ok(visible.health < 5000, attack)
  }
  assert.equal(stone.health, 1)
  stone.health = 0
  assert.ok(!blastBlocked(0, 0, 2, 0))
  world.dispose()
})
const impact = {
  type: 'power',
  powerId: 'meteor',
  element: 'fire',
  powerPhase: 'impact',
  x: 0,
  y: 0,
  power: 4.05,
} as CombatEvent
test('grass front travels at 18 m/s and applies each impulse once even over uneven frames', () => {
  for (const fps of [30, 60, 120]) {
    const turf = new Turf()
    const seen = new Set<number>()
    let edge = 0
    turf.onShock = (_x, _y, _r, _p, inner = 0, outer = 0) => {
      assert.equal(inner, edge)
      edge = outer
    }
    const kick = turf['kick'].bind(turf)
    turf['kick'] = (i, x, y) => {
      assert.ok(!seen.has(i))
      seen.add(i)
      kick(i, x, y)
    }
    turf.feel({ ...impact, powerPhase: 'cast' })
    turf.update(1 / fps)
    assert.equal(edge, 0)
    turf.feel(impact)
    for (let tick = 1; tick <= fps / 3; tick++) {
      turf.update(1 / fps)
      assert.ok(Math.abs(edge - Math.min(4.05, (18 * tick) / fps)) < 1e-6)
      if (tick === Math.ceil(fps * 0.1)) assert.equal(turf.read(3, 0).x, 0)
    }
    assert.ok(turf.read(3, 0).x > 0)
    assert.equal(turf.read(4.5, 0).x, 0)
    assert.ok(seen.size > 460)
  }
})
test('overlapping impacts retain the closest ten without reserving any during a reset', () => {
  const turf = new Turf()
  for (let x = 14; x >= 1; x--) turf.feel({ ...impact, x })
  assert.deepEqual(
    turf['fronts'].map((w) => w.x).sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  )
  turf.reset()
  turf.update(0.1)
  assert.ok(!turf['fronts'].some((w) => w.r))
})
