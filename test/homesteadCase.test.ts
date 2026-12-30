import assert from 'node:assert/strict'
import test from 'node:test'
import { Progression, type RunResult } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { carried, keepsakes, rescued } from '../src/voyage.ts'

function profile(count = 0, wearing?: number) {
  const pages = Array.from({ length: count }, () =>
    ({ time: 460, level: 11, kills: 223, signals: 3, trips: 1, depth: 3 }))
  return {
    memories: ['a4-won'], unlockedStage: 4, workshop: { sorties: 20 },
    buildings: { home: 4, hearth: 3, forge: 4, shop: 4, questboard: 3, hatchery: 6 },
    homestead: { nights: 20, active: 'oven', ranks: { oven: 4, garden: 4, loft: 4, beacon: 4 } },
    campaign: { voyage: 'soundings', log: { pages, carrying: wearing } },
  }
}

function voyage(id: string, saved: boolean): RunResult {
  return {
    id, stage: 1, outcome: saved ? 'victory' : 'death', xp: 80,
    activity: { seconds: 460, contact: true }, vein: true, relay: true, fieldGoal: true,
    passage: { index: 0, signals: 3, rescued: saved },
    run: { mode: 'map1', time: 460, kills: 223, score: 2550, depth: 3, level: 11 },
  }
}

test('the first rescue packs the compass. Signals alone and a replay cannot override the case', () => {
  const p = new Progression(profile())
  assert.equal(p.finishRun(voyage('failed', false)), true)
  assert.equal(rescued(p.state.campaign), 0)
  assert.equal(p.keepSouvenir(0), false)
  assert.equal(p.finishRun(voyage('rescued', true)), true)
  assert.equal(carried(p.state.campaign), 0)
  assert.equal(p.keepSouvenir(1, 0), false)
  assert.equal(p.keepSouvenir(0, 0), true)
  assert.equal(carried(p.state.campaign), undefined)
  assert.equal(p.finishRun(voyage('replay', true)), true)
  assert.equal(carried(p.state.campaign), undefined)
  const copy = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.equal(carried(copy.state.campaign), undefined)
  assert.equal(rescued(copy.state.campaign), 1)
  assert.equal(copy.keepSouvenir(0), true)
  assert.equal(carried(copy.state.campaign), 0)
})

test('all eight keepsakes travel separately from the active room and survive a save round trip', () => {
  let p = new Progression(profile(8))
  const { homestead, resources } = p.state
  assert.deepEqual(homestead.ranks, { oven: 4, garden: 4, loft: 4, beacon: 4 })
  assert.equal(rescued(p.state.campaign), 8)
  const art = new Set<string>()
  for (const [i] of keepsakes.entries()) {
    const icon = lootIcon('voyage-' + i)
    assert.notEqual(icon, lootIcon('gift'))
    art.add(icon)
    const previous = i ? i - 1 : undefined
    assert.ok(p.keepSouvenir(i, previous))
    assert.equal(p.keepSouvenir(i, previous), false)
    p = new Progression(JSON.parse(JSON.stringify(p.state)))
    assert.equal(carried(p.state.campaign), i)
    assert.deepEqual(p.state.homestead, homestead)
    assert.deepEqual(p.state.resources, resources)
  }
  assert.equal(art.size, 8)
  assert.ok(p.furnish({ kind: 'use', room: 'loft', rank: 4, active: 'oven' }))
  assert.equal(carried(p.state.campaign), 7)
  assert.ok(p.keepSouvenir(7, 7))
  assert.equal(p.state.homestead.active, 'loft')
})

test('a stale action, invalid entry, unfinished cabin or failed save cannot change a keepsake', () => {
  const p = new Progression(profile(5, 2), () => { throw new Error('Rejected save') })
  const before = p.state
  assert.equal(carried(before.campaign), 2)
  for (const index of [-1, 1.5, 5, 8, Infinity, NaN]) assert.equal(p.keepSouvenir(index, 2), false)
  assert.equal(p.keepSouvenir(1, 4), false)
  assert.equal(p.keepSouvenir(2), false)
  assert.throws(() => p.keepSouvenir(4, 2), /Rejected save/)
  assert.equal(p.state, before)
  assert.equal(carried(p.state.campaign), 2)
  const unfinished = new Progression({ ...profile(3, 0), buildings: { home: 3 } })
  assert.equal(unfinished.keepSouvenir(2, 0), false)
})
