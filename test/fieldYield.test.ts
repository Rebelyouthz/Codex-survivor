import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CHEST_COINS } from '../src/champions.ts'
import { CombatSim } from '../src/combat.ts'
import { cacheStock, chestCoins, FieldYield } from '../src/fieldYield.ts'
import { bankedOnLoss, pieces } from '../src/goods.ts'

const grunt = { kind: 'grunt' } as const
const miss = () => assert.fail('an empty pocket must not consume a material roll')

test('a dry opening offers a pair, charges it once and weights a swarm below a single foe', () => {
  for (const [swarm, first, total] of [[false, 8, 34], [true, 28, 10]] as const) {
    const field = new FieldYield()
    let offered = 0
    for (let k = 1; k <= 200; k++) {
      const drop = field.pocket({ ...grunt, swarm }, .9, miss, true)
      if (k < first) assert.equal(drop, undefined)
      if (k === first) {
        assert.deepEqual(drop, { kind: 'scrap', amount: 2, extra: true })
        assert.equal(bankedOnLoss(drop.kind, drop.amount), 1)
      }
      offered += drop?.amount ?? 0
    }
    assert.equal(offered, total)
  }
})

test('only loose scrap is smoothed, never trades, elite purses or non-campaign rolls', () => {
  const field = new FieldYield()
  const scrap = () => .8
  assert.equal(field.pocket(grunt, 0, scrap, true)?.amount, 2)
  assert.equal(field.pocket(grunt, 0, scrap, true)?.amount, 1)
  assert.equal(field.pocket(grunt, 0, scrap, false)?.amount, 2)
  assert.equal(field.pocket({ ...grunt, hunter: true }, 0, scrap, true)?.amount, 2)
  assert.equal(field.pocket({ ...grunt, kind: 'boss' }, 0, scrap, true)?.amount, 2)
  assert.deepEqual(field.pocket({ kind: 'seer' }, 0, () => .1, true), { kind: 'essence', amount: 1 })
  assert.deepEqual(field.pocket({ kind: 'brute', breed: 'bockfot' }, 0, () => .1, true),
    { kind: 'goldOre', amount: 3 })
  for (let i = 0; i < 100; ++i) {
    assert.equal(field.pocket(grunt, .95, miss, false), undefined)
    assert.equal(field.pocket({ ...grunt, practiceDummy: true }, .95, miss, true), undefined)
  }
  assert.equal(field.pocket(grunt, .95, miss, true), undefined)
})

test('field caches break scrap ties by need without extra pickups or changes to rare rolls', () => {
  const stock = { wood: 8, stone: 3, ore: 3, scrap: 0, essence: 0, goldOre: 0 }
  assert.deepEqual(cacheStock(.61, 0, stock, true), { kind: 'stone', amount: 4 })
  assert.deepEqual(cacheStock(.79, 0, stock, true), { kind: 'ore', amount: 4 })
  assert.deepEqual(cacheStock(.61, 0, stock, false), { kind: 'scrap', amount: 3 })
  assert.deepEqual(cacheStock(.83, 0, stock, true), { kind: 'essence', amount: 3 })
  for (let grade = 0; grade < CHEST_COINS.length; ++grade) {
    for (let n = 0; n < 100; ++n) {
      const roll = n / 100
      const next = cacheStock(roll, grade, stock, true)
      const prev = cacheStock(roll, grade, stock, false)
      assert.notEqual(next.kind, 'scrap')
      assert.equal(pieces(next.amount), pieces(prev.amount))
      if (prev.kind === 'essence') assert.deepEqual(next, prev)
      const originalCoins = Math.round(CHEST_COINS[grade] * (.85 + .3 * roll))
      assert.equal(chestCoins(grade, roll, false), originalCoins)
      if (grade >= 2) assert.equal(chestCoins(grade, roll, true), originalCoins)
      else assert.ok(Math.abs(chestCoins(grade, roll, true) - CHEST_COINS[grade]) <= 1)
    }
  }
})

test('a catch-up pickup stays on the ground, outside the attack and rune random streams', () => {
  const run = (neutral: boolean) => {
    const sim = new CombatSim({ seed: 1933, expedition: true, route: true, profileLevel: 1 })
    sim['random'] = () => .8
    if (neutral) sim['fieldYield'].pocket = () => undefined
    for (let k = 0; k < 8; k++) {
      assert.ok(sim['spawnEnemy']('grunt', 6))
      const foe = sim['activeEnemies'].at(-1)!
      sim['hit'](foe, 1e6, 'pistol', 'physical', 1, 0, 'core', 'pistol')
    }
    return sim
  }
  const base = run(true), field = run(false)
  const scrap = field.pickups.filter(p => p.active && p.kind === 'scrap')
  assert.equal(scrap.length, 1)
  assert.equal(scrap[0].value, 2)
  assert.ok(!scrap[0].claimed)
  assert.equal(field.securedLoot.scrap, 0)
  assert.equal(field['scatterState'], base['scatterState'])
  assert.equal(field['pockets'](), base['pockets']())
  assert.equal(field['fortune'](), base['fortune']())
})

test('merging at the 110th object keeps the next rune and dodge independent of extra scrap on the ground', () => {
  for (const [dx,dy,height] of [[0,0,0.2],[1,1,1.4]]) {
    const run = (withScrap: boolean) => {
      const sim = new CombatSim({ seed:102, route:true, expedition:true, profileLevel:2 })
      // In flight there is nothing to merge with until the first rune lands.
      for (let k=0;k<109;k++) sim['spawnPickup'](4,4,'xp',1)
      if (withScrap) {
        const saved = sim['scatterState']
        sim['spawnPickup'](6,5,'scrap',2)
        sim['scatterState'] = saved
      }
      const first = sim['activePickups'][0]
      first.landed = true
      const next = sim['spawnPickup'](4,4,'xp',8,dx,dy,.31,2,height)
      assert.equal(!!next,!withScrap)
      assert.equal(first.value,withScrap ? 9 : 1)
      assert.equal(sim['activePickups'].length,110)
      return [sim['scatterState'],sim['scatter'](),sim['scatter']()]
    }
    assert.deepEqual(run(true),run(false))
  }
})
