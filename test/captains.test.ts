import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CAPTAIN, captainCast, captainHit, isCaptain, pickCaptain, type Captain } from '../src/captains.ts'
import { CombatSim } from '../src/combat.ts'
import { SPECIES } from '../src/bestiary.ts'

function field(seed: number, elapsed = 125, ready = true) {
  const sim = new CombatSim({ seed, profileLevel: 5, route: true, stage: 1, expedition: true,
    creatureReady: breed => ready || breed === 'hollow' || breed === 'goblin' })
  sim.tick = elapsed * 60
  sim['nextChampion'] = Infinity
  Object.assign(sim.player, { x: 0, y: 0, health: 500, maxHealth: 500, invulnerable: 0 })
  return sim
}

test('captains replace a late scheduled champion, never an altar, an unloaded rig or the opening wave', () => {
  for (const [sim, scheduled] of [
    [field(1, CAPTAIN.first - 1), true],
    [field(1, 150, false), true],
    [field(1), false],
  ] as const) {
    assert.ok(sim['callChampion'](scheduled))
    assert.ok(!isCaptain(sim.champions[0]?.temper))
  }
  const sim = field(1)
  assert.ok(sim['callChampion'](true))
  assert.equal(sim.champions[0]?.temper, 'orsa')
  assert.equal(sim.champions[0]?.breed, 'acolyte')
  assert.equal(sim['nextCaptain'], 125 + CAPTAIN.gap)
  assert.equal(sim.enemyCount, 5)
  assert.equal(pickCaptain(.01, 'orsa'), 'veyr')
  assert.equal(pickCaptain(.01, 'veyr'), 'orsa')
  assert.equal(pickCaptain(.82), undefined)
})

function windup(id: Captain) {
  const sim = field(id === 'orsa' ? 1 : 4)
  sim['callChampion'](true)
  const foe = sim.champions[0]!
  assert.equal(foe.temper, id)
  Object.assign(foe, { x: -6, y: 0 })
  sim.tick = foe.temperAt!
  sim.events.length = 0
  sim['updateChampions']()
  assert.ok(foe.captainCast)
  assert.equal(sim.events[0]?.type, 'warning')
  assert.equal(sim.events[0]?.source, id)
  assert.ok(foe.telegraph >= .8)
  const advance = (n: number) => {
    for (let i = 0; i < n; i++) {
      sim.tick++
      sim['updateChampions']()
      if (foe.active) sim['stalk'](foe, SPECIES[foe.breed!])
    }
  }
  return { sim, foe, advance, plan: foe.captainCast }
}

for (const id of ['orsa', 'veyr'] as const) {
  test(id + ' locks both hits before attacking and a diagonal sidestep avoids both', () => {
    const { sim, foe, advance, plan } = windup(id)
    Object.assign(sim.player, { x: 1.7, y: 1.7 })
    advance(plan.marks.at(-1)!.at)
    assert.equal(sim.player.health, 500)
    assert.equal(foe.captainCast, undefined)
    assert.equal(foe.strike, undefined)
    assert.equal(sim.projectileCount, 0)
    const impacts = sim.events.filter(e => e.type === 'rupture')
    assert.deepEqual(impacts.map(e => [e.x, e.y, e.strikeReach, e.power]),
      plan.marks.map(m => [m.x, m.y, m.reach, m.radius]))
  })

  test(id + ' hits on contact, leaves a second window, and can be interrupted before it', () => {
    const { sim, foe, advance, plan } = windup(id)
    advance(plan.marks[0]!.at - 1)
    assert.equal(sim.player.health, 500)
    advance(1)
    assert.ok(sim.player.health < 500)
    assert.equal(foe.strikeTime, SPECIES[foe.breed!].strikes[0]!.windup)
    foe.held = 1
    advance(1)
    assert.equal(foe.captainCast, undefined)
    assert.equal(foe.strike, undefined)
    assert.equal(foe.telegraph, 0)
  })

  test(id + ' drops one rare-or-better field chest and a reused slot cannot finish its cast', () => {
    const { sim, foe } = windup(id)
    sim['kill'](foe, 'pistol', 'physical', 1, 0, 'core')
    assert.equal(sim.championsSlain, 1)
    assert.equal(sim.chests.length, 1)
    assert.ok(sim.chests[0]!.burst && sim.chests[0]!.grade >= 2)
    assert.ok(sim['spawnEnemy']('grunt', 4))
    assert.equal(sim['activeEnemies'].at(-1), foe)
    assert.equal(foe.captainCast, undefined)
    for (let i = 0; i < 120; i++) {
      sim.tick++
      sim['updateChampions']()
    }
    assert.equal(sim.events.filter(e => e.source === id && e.type === 'rupture').length, 0)
  })
}

test('fire leaves the centre safe on the second beat, ice only strikes the marked finite lanes', () => {
  const origin = { x: -6, y: 0 }, centre = { x: 0, y: 0 }
  const flame = captainCast('orsa', origin, centre)
  assert.deepEqual(flame.marks.map(m => captainHit(m, centre)), [true, false, false])
  assert.ok(captainHit(flame.marks[1]!, { x: 0, y: -2.55 }))
  const ice = captainCast('veyr', origin, centre)
  assert.deepEqual(ice.marks.map(m => captainHit(m, centre)), [true, true])
  assert.ok(!captainHit(ice.marks[0]!, { x: 2.81, y: 0 }))
  assert.ok(!captainHit(ice.marks[0]!, { x: -1, y: .56 }))
  assert.ok(!captainHit(ice.marks[1]!, { x: 0, y: 3.81 }))
})

test('only the rank shockwave gets the level burst and it clears pending captain marks on impact', () => {
  const { sim, foe } = windup('orsa')
  const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
  foe.x = -4
  sim.status = 'surge'
  for (let i = 0; i < 12; i++) sim.step(still)
  assert.ok(foe.captainCast)
  sim.step(still)
  assert.equal(foe.captainCast, undefined)
  assert.equal(foe.strike, undefined)
  const hit = sim.events.filter(e => e.type === 'surge' && e.source === 'level')
  assert.equal(hit.length, 1)
  assert.equal(sim['shockwave'](1, 0)?.source, undefined)
})
