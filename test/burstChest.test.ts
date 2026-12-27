import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const still = { moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }
function run(seed = 7) {
  const sim = new CombatSim({ seed, expedition: true, profileLevel: 5, route: true, stage: 1 })
  sim['spawnTimer'] = sim['nextBeast'] = sim['nextScarab'] = 1e9
  return sim
}

test('actual elite, king and hunter kills break the seal without taking input or pausing combat', () => {
  for (const source of ['champion', 'king', 'hunter'] as const) {
    const s = run()
    s['spawnEnemy']('grunt', 4)
    const foe = s['activeEnemies'][0]!
    Object.assign(foe, { x: 8, y: 1 })
    if (source === 'champion') s['crown'](foe, 'stone')
    else if (source === 'king') foe.breed = 'king'
    else foe.hunter = true
    s['kill'](foe, 'katana', 'physical', 0, 1, 'core')
    const chest = s.chests[0]!
    assert.equal(chest.source, source)
    for (let i = 0; i < 39; i++) s.step(still)
    assert.equal(chest.openedAt, -1)
    s.step(still)
    assert.equal(chest.openedAt, s.tick)
    assert.equal(s.status, 'active')
    assert.equal(s.haul, undefined)
    assert.equal(s.atHand, undefined)
    const drops = s.pickups.filter(p => p.active && p.parcel === 'gold')
    assert.equal(drops.length, 3 + chest.grade)
    assert.ok(drops.every(p => p.z > 0 && p.claimed))
    assert.equal(s.spoils.coins, 0)
    const gold = drops.reduce((sum, p) => sum + p.value, 0)
    for (let i = 0; i < 150; i++) s.step(still)
    assert.equal(s.spoils.coins, gold)
    assert.equal(s.chestsOpened, 1)
    assert.equal(s.status, 'active')
  }
})

test('the split purse preserves the exact sealed roll even on departure or with an exhausted drop pool', () => {
  for (const full of [false, true]) {
    const direct = run(), live = run()
    direct.dropChest(2, 0, 'king', 5)
    live.dropChest(2, 0, 'king', 5, 'burst')
    if (full) live['pickupFree'].length = 0
    direct['openChest'](direct.chests[0]!)
    live['openChest'](live.chests[0]!)
    assert.equal(live['scatterState'], direct['scatterState'])
    assert.equal(live.status, 'active')
    assert.equal(direct.status, 'chest')
    if (!full) assert.ok(live.pickups.some(p => p.active && p.parcel && p.kind === 'find'))
    live.collectParcels()
    live.collectParcels()
    assert.deepEqual(live.spoils, direct.spoils)
    assert.deepEqual(live.cardLevels, direct.cardLevels)
    assert.equal(live.pickups.some(p => p.active && p.parcel), false)
  }
})

test('warden, trial and Ringbreaker chests never break their own seals', () => {
  for (const source of ['warden', 'trial', 'ringbreaker'] as const) {
    const s = run()
    s.dropChest(0, 0, source, 3, 'burst')
    for (let i = 0; i < 90; i++) s.step(still)
    assert.equal(s.chestsOpened, 0)
    assert.equal(s.atHand, s.chests[0])
    for (let i = 0; i < 28; i++) s.step({ ...still, interact: true })
    assert.equal(s.status, 'chest')
    assert.equal(s.haul!.source, source)
  }
})
