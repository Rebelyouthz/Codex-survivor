import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type SurvivorPowerId } from '../src/combat.ts'
import { MAX_RANK } from '../src/refinement.ts'
import { LANDING_RING, SPECIES, type Breed } from '../src/bestiary.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

/** Run one strike along +x from the origin. The player baits it, then stands still at a spot once the aim has locked. */
function damageAt(breed: Breed, index: number, bait: number, spot: (reach: number) => { x: number; y: number }) {
  const s = new CombatSim({ route: true, expedition: true, profileLevel: 4, maxHealth: 900, seed: 12 })
  s['spawnEnemy'](SPECIES[breed].kind, 3, 0, breed)
  const e = s.enemies.find((x) => x.active)!
  const plan = SPECIES[breed].strikes[index]
  Object.assign(e, { x: 0, y: 0, strike: index, strikeTime: 0, strikeReach: undefined, grazed: false })
  const from = s.player.health
  for (let i = 0; i < 60 * 5; i++) {
    const locked = (e.strikeTime ?? 9) > plan.windup - 0.46
    Object.assign(s.player, locked ? spot(e.strikeReach ?? plan.reach) : { x: bait, y: 0 }, { invulnerable: 0 })
    if (e.strike !== undefined) s['strikeStep'](e, SPECIES[breed], plan, 1, 0, bait)
    s['updateProjectiles']()
  }
  return from - s.player.health
}

test('the Tall Grey volley ends where its painted lanes do', () => {
  const grey = SPECIES.grey.strikes.findIndex((s) => s.shape === 'volley')
  const { reach, width } = SPECIES.grey.strikes[grey]
  for (const lane of [0, 1, 2]) {
    const on = (d: number) => () => ({ x: Math.cos(lane * width) * d, y: Math.sin(lane * width) * d })
    assert.ok(damageAt('grey', grey, 5, on(reach - 0.4)) > 0, 'inside, lane ' + lane)
    assert.equal(damageAt('grey', grey, 5, on(reach + 0.8)), 0, 'outside, lane ' + lane)
  }
})

for (const breed of ['dogman', 'mothman', 'werewolf'] as const)
  test(SPECIES[breed].name + ' only hurts on the painted leap lane and landing ring', () => {
    const leap = SPECIES[breed].strikes.findIndex((s) => s.shape === 'leap')
    const { width } = SPECIES[breed].strikes[leap]
    const body = new CombatSim({}).player.radius
    const beside = (gap: number) => (reach: number) => ({ x: reach / 2, y: gap })
    const landing = (gap: number) => (reach: number) => ({ x: reach, y: gap })
    assert.ok(damageAt(breed, leap, 4, beside(width + body - 0.06)) > 0)
    assert.equal(damageAt(breed, leap, 4, beside(width + body + 0.06)), 0)
    assert.ok(damageAt(breed, leap, 4, landing(width * LANDING_RING + body - 0.08)) > 0)
    assert.equal(damageAt(breed, leap, 4, landing(width * LANDING_RING + body + 0.08)), 0)
  })

test('Icebound adds cold to the pulse without taking its fire', () => {
  const run = new CombatSim({ seed: 63, autoPowers: { aura: 3 } as Partial<Record<SurvivorPowerId, number>> })
  run['cardLevels'].firestorm = 1
  run['spawnEnemy']('grunt', 2)
  const e = run['activeEnemies'].at(-1)!
  Object.assign(e, { x: 1.4, y: 0, health: 9999, maxHealth: 9999 })
  const health = (icebound: boolean) => {
    Object.assign(run['cardLevels'], { aura: MAX_RANK, nova: icebound ? MAX_RANK : 0 })
    Object.assign(e, { health: 9999, statusTime: 0, statusElement: 'physical', chill: 0 })
    run['haloPulse'] = 2
    run['nextPowerTick'].aura = 0
    run.tick = 120
    run['updatePowers']()
    return e.health
  }
  const plain = health(false)
  assert.equal(e.chill, 0)
  assert.equal(e.statusElement, 'fire')
  assert.equal(health(true), plain)
  assert.equal(e.statusElement, 'fire')
  assert.ok(e.chill > 1)
  for (let i = 0; i < 120; i++) run.step(idle)
  assert.equal(e.chill, 0)
})
