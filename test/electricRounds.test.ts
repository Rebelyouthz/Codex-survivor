import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { discharge, roundJumps } from '../src/electric.ts'
import { sunDeath, sunKit } from '../src/sunCombat.ts'

function arena(rank: number, options?: CombatOptions) {
  const sim = new CombatSim({ primary: 'pistol', seed: 912, ...options })
  sim.cardLevels['electric-shot'] = rank
  return sim
}

function place(sim: CombatSim, x: number, y: number, health = 900) {
  sim['spawnEnemy']('grunt', 6, 0)
  const foe = sim['activeEnemies'].at(-1)!
  Object.assign(foe, { x, y, health, maxHealth: health })
  return foe
}

function shoot(sim: CombatSim) {
  const shot = sim['fireFriendly'](0, 100, 'pistol', sim.attackElement)!
  for (let i = 0; i < 60 && shot.active; i++) sim['updateProjectiles']()
  return sim.events.filter(e => e.type === 'hit')
}

test('electric ammo starts at one neighbour; rank, not card quality, extends a single path to four', () => {
  const jumps = [1,1,1,2,2,3,3,4,4]
  for (const [rank, count] of jumps.entries()) {
    const sim = arena(rank, rank ? {} : { ammo: 'electric' })
    sim.quality['electric-shot'] = 1.4
    for (let i = 0; i < 6; i++) place(sim, 1.6, i * 3)
    const hits = shoot(sim)
    assert.equal(roundJumps(rank), count)
    assert.equal(hits.length, 1 + count)
    assert.equal(hits[0].source, 'pistol')
    for (const [i, hit] of hits.entries()) {
      assert.ok(Math.abs(hit.power - hits[0].power * .9 ** i) < 1e-8, 'compounds once per jump')
      if (!i) continue
      assert.equal(hit.source, 'round-arc')
      assert.equal(hit.roundSpan, 3)
      assert.equal(hit.powerId, undefined)
      assert.equal(hit.round, undefined)
      assert.equal(discharge(hit), 0)
    }
  }
})

test('links turn corners, skip blocked targets and stop at gaps instead of jumping to a distant enemy', () => {
  const sim = arena(8, { blastBlocked: (_x, _y, endX) => endX < 1 })
  place(sim, 1.6, 0)
  place(sim, .4, 1.25)
  const a = place(sim, 1.6, 3)
  const b = place(sim, 5.7, 3)
  place(sim, 5.7, 7.21)
  const hits = shoot(sim)
  assert.deepEqual(hits.slice(1).map(e => e.targetId), [a.id, b.id])
})

test('piercing continues beyond a linked body without double hits, status chaining or duplicate kill rewards', () => {
  const sim = arena(7, { skills: ['critical'] })
  for (let i = 0; i < 7; i++) place(sim, 1.6 + i * 1.35, 0, 1)
  const hits = shoot(sim)
  const kills = sim.events.filter(e => e.type === 'kill')
  assert.equal(hits.filter(e => e.source === 'round-arc').length, 4)
  assert.equal(hits.filter(e => e.source === 'pistol').length, 2)
  assert.equal(kills.length, 6)
  assert.equal(new Set(kills.map(e => e.targetId)).size, 6)
  assert.equal(sim['cleanHits'], 2)
})

test('a live pierced foe cannot take an electric arc and the same bullet', () => {
  const sim = arena(7)
  for (let i = 0; i < 7; i++) place(sim, 1.6 + i * 1.35, 0)
  const hits = shoot(sim)
  assert.equal(hits.length, 6)
  assert.equal(new Set(hits.map(e => e.targetId)).size, 6)
})

test('native bolts, rockets and an explicit alternative payload do not borrow cartridge jumps', () => {
  const sim = arena(8, { ammo: 'fire' })
  for (const weapon of ['storm', 'prism', 'rocket'] as const)
    assert.equal(sim['fireFriendly'](0, 100, weapon, 'electric')!.jumps, 0)
  assert.equal(sim['fireFriendly'](0, 100, 'crossbow', 'electric')!.jumps, 4)
  assert.equal(sim['fireFriendly'](0, 100, 'pistol', sim.attackElement)!.jumps, 0)
})

test('Sun Gate uses one 90% link in place of radial splash, preserving native Storm and explosive hits', () => {
  const pistol = sunKit({ starter: 'pistol', ammo: 'electric' })
  assert.equal(pistol.jump, .9)
  assert.equal(pistol.secondary(3, 0, 1), 0)
  for (const starter of ['storm', 'rocket'] as const) {
    const gun = sunKit({ starter, ammo: 'electric' })
    assert.equal(gun.jump, 0)
    assert.ok(gun.secondary(3, 0, 1) > 0)
  }
  const plan = sunDeath('shotgun', 'electric', 0, 0, 0, false, 1, 21, true)
  assert.ok(plan.shock)
  assert.equal(plan.cuts.length, 0)
})

test('spent or discarded projectiles cannot transfer charge or the visited list to a later shot', () => {
  const sim = arena(7)
  const charged = sim['fireFriendly'](0, 100, 'pistol', 'electric')!
  assert.equal(charged.jumps, 4)
  sim['releaseProjectile'](0, charged, true)
  const standard = sim['fireFriendly'](0, 100, 'pistol', 'physical')!
  assert.equal(charged, standard)
  assert.equal(standard.jumps, 0)
  assert.equal(standard.visited, undefined)
  place(sim, 1.6, 0)
  place(sim, 1.6, 1)
  for (let i = 0; i < 60 && standard.active; i++) sim['updateProjectiles']()
  assert.equal(sim.events.filter(e => e.type === 'hit').length, 1)
})

test('critical energy follows the jump once, while armour applies only to its wearer', () => {
  const sim = arena(3, { skills: ['critical'] })
  sim['cleanHits'] = 7
  place(sim, 1.6, 0)
  const middle = place(sim, 1.6, 2)
  middle.kind = 'brute'
  place(sim, 1.6, 4)
  const hits = shoot(sim)
  assert.equal(hits.length, 3)
  assert.equal(sim['criticals'], 1)
  assert.equal(sim['cleanHits'], 0)
  assert.ok(hits[1].power < hits[0].power * .9)
  assert.ok(Math.abs(hits[2].power - hits[0].power * .81) < 1e-8)
})
