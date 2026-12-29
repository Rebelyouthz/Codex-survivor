import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { SPECIES } from '../src/bestiary.ts'

function encounter(blocked = false) {
  const sim = new CombatSim({ seed: 17, route: true, stage: 1, blastBlocked: () => blocked })
  sim['spawnEnemy']('grunt', 2, 0, 'goatman')
  const foe = sim['activeEnemies'].at(-1)!
  Object.assign(foe, { x: 2, y: 1, z: 2, liftSpeed: 3, health: 1000, maxHealth: 1000 })
  return { sim, foe }
}

test('Meteor records the crown under the stone at its airborne height before landing', () => {
  for (const lethal of [false, true]) {
    const { sim, foe } = encounter()
    sim['areaPower']('meteor', 1.85, 1.2, 3, lethal ? 2000 : 20, 'fire')
    const hit = sim.events.find(e => e.type === 'hit')!
    assert.deepEqual([hit.x, hit.y, hit.section], [1.85, 1.2, 'crown'])
    assert.equal(hit.z, 2 + SPECIES.goatman.height * (.79 + .2 * hit.limbPoint!))
    assert.deepEqual([foe.z, foe.liftSpeed], [0, 0])
    assert.deepEqual([sim.hunt.headHits, sim.hunt.headKills, sim.kills], [1, +lethal, +lethal])
    if (lethal) {
      const kill = sim.events.find(e => e.type === 'kill')!
      assert.equal(kill.blastRadiusFraction, hit.blastRadiusFraction)
      assert.equal(kill.section, hit.section)
    }
  }
})

test('the ring reaches a tangent body at its near surface, never past cover or outside', () => {
  for (const mode of ['tangent', 'outside', 'covered']) {
    const { sim, foe } = encounter(mode === 'covered')
    const distance = mode === 'covered' ? .1 : 3 + foe.radius + (mode === 'outside' ? .001 : 0)
    sim['areaPower']('meteor', foe.x - distance, foe.y, 3, 100, 'fire')
    const hit = sim.events.find(e => e.type === 'hit')
    if (mode === 'tangent') {
      assert.equal(hit?.zone, 'leg')
      assert.equal(hit?.x, foe.x - foe.radius)
      assert.ok(foe.health < 1000 && foe.statusTime > 0)
    } else {
      assert.equal(hit, undefined)
      assert.deepEqual([foe.health, foe.statusTime, foe.knockX, foe.knockY], [1000, 0, 0, 0])
    }
    assert.deepEqual([foe.z, foe.liftSpeed, sim.hunt.headHits], [2, 3, 0])
  }
})

test('ground pulses using Meteor artwork cannot claim a falling stone headshot', () => {
  for (const ground of ['fault', 'cinder-step'] as const) {
    const { sim, foe } = encounter()
    sim['areaPower']('meteor', foe.x, foe.y, 3, 2000, ground === 'fault' ? 'physical' : 'fire', undefined, ground)
    const hit = sim.events.find(e => e.type === 'hit')!
    assert.equal(hit.zone, 'core')
    assert.equal(hit.blastRadiusFraction, undefined)
    assert.deepEqual([sim.hunt.headHits, sim.hunt.headKills, sim.kills], [0, 0, 1])
  }
})

test('Trinity spends its shared 105% budget only on stones that clear cover', () => {
  for (const blocked of [false, true]) {
    const sim = new CombatSim({ seed: 17, autoPowers: { meteor: 4 }, blastBlocked: x => blocked && x > 4 })
    sim['allocations'].meteor = { form: true, force: 0, tempo: 0 }
    sim['nextPowerTick'].meteor = 0
    sim['spawnEnemy']('grunt', 4)
    const foe = sim['activeEnemies'].at(-1)!
    Object.assign(foe, { x: 4, y: 0, health: 5000, maxHealth: 5000 })
    const hits: number[] = []
    for (let tick = 0; tick <= 32; tick++) {
      sim.tick = tick
      sim.events.length = 0
      sim['updatePowers']()
      for (const e of sim.events) {
        if (e.type !== 'hit' || e.powerId !== 'meteor') continue
        assert.equal(e.zone, 'leg')
        hits.push(tick)
      }
    }
    assert.deepEqual(hits, blocked ? [25, 31] : [19, 25, 31])
    const stone = .62 * (1 - .12 * .56 * (2.45 + .32 * 3.4))
    const expected = 87 * (blocked ? 2 * stone : 1.05)
    assert.ok(Math.abs(5000 - foe.health - expected) < 1e-8)
    assert.equal(sim.hunt.headHits, 0)
  }
})
