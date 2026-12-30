import assert from 'node:assert/strict'
import test from 'node:test'
import { heroKit } from '../src/heroKit.ts'
import {
  eveningsLeft, homeBonus, homeCapacity, homePlans, homeQuote, restoreHomestead, rooms, validateHome, type HomeOrder, type Room,
} from '../src/homestead.ts'
import { BUILDINGS, Progression, type Building, type ProgressionState, type RunResult } from '../src/progression.ts'

const resources = { wood: 30, stone: 30, ore: 30, essence: 30, scrap: 30, goldOre: 1 }
const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id, b]) => [id, b.phases.length]))
const settled = { buildings, resources, workshop: { sorties: 20 }, homestead: { nights: 20 } }
const finished = (state: ProgressionState, id: Building) => state.buildings[id] === BUILDINGS[id].phases.length
const order = (game: Progression, room: Room, kind: HomeOrder['kind'] = 'build'): HomeOrder => {
  const { active, ranks } = game.state.homestead
  return { kind, room, rank: ranks[room], active }
}
const trip = (id: string, seconds: number, kills: number): RunResult => ({
  id, outcome: 'death', xp: 0,
  activity: { seconds, contact: !!kills },
  run: { mode: 'map1', time: seconds, kills, score: 0, depth: 1, level: 1 },
})

test('one evening per campaign receipt, including defeats before the Cabin opens', () => {
  const p = new Progression()
  assert.ok(p.finishRun(trip('idle', 0, 0)))
  assert.equal(p.state.homestead.nights, 0)
  assert.ok(p.finishRun(trip('first', 3, 1)))
  assert.equal(p.state.homestead.nights, 1)
  assert.equal(p.furnish(order(p, 'oven')), false)
  const copy = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.equal(copy.finishRun(trip('first', 45, 50)), false)
  assert.ok(copy.finishRun(trip('half', 24, 6)))
  assert.equal(copy.state.homestead.nights, 1)
  assert.ok(copy.finishRun({ ...trip('second', 21, 6), outcome: 'extract' }))
  assert.equal(copy.state.homestead.nights, 2)
  assert.ok(copy.finishRun({ ...trip('objective', 5, 0), fieldGoal: true }))
  assert.equal(copy.state.homestead.nights, 3)
  for (const mode of ['endless', 'quick'] as const) {
    const run = { mode, time: 231, kills: 89, score: 700, depth: 1, level: 5 }
    assert.ok(copy.finishRun({ id: mode, outcome: 'death', xp: 0, run }))
  }
  assert.equal(copy.state.homestead.nights, 3)
  assert.equal(copy.finishRun(trip('', 120, 35)), false)
  for (let i = 0; i < 20; i++) assert.ok(copy.finishRun(trip('map-' + i, 280, 150)))
  assert.equal(copy.state.homestead.nights, 20)
  assert.equal(eveningsLeft(copy.state.homestead), 20)
})

test('a rejected write cannot bank or spend an evening, materials or an expedition bonus', () => {
  let reject = true
  const p = new Progression({ buildings, resources: { wood: 2 } }, () => {
    if (reject) throw new Error('another tab owns the save')
  })
  const before = p.state
  assert.throws(() => p.finishRun(trip('one', 5, 1)), /another tab/)
  assert.equal(p.state, before)
  reject = false
  assert.ok(p.finishRun(trip('one', 5, 1)))
  const returned = p.state
  const first = order(p, 'oven')
  reject = true
  assert.throws(() => p.furnish(first), /another tab/)
  assert.equal(p.state, returned)
  reject = false
  assert.ok(p.furnish(first))
  assert.equal(p.state.resources.wood, 0)
  assert.equal(p.state.homestead.active, 'oven')
  assert.equal(eveningsLeft(p.state.homestead), 0)
  assert.equal(p.furnish(order(p, 'garden')), false)
  assert.equal(p.furnish(order(p, 'garden', 'use')), false)
})

test('quotes and purchases check the current station, linked room, materials and active bonus', () => {
  const camp = new Progression({ ...settled, buildings: { hearth: 3, home: 4 } })
  assert.ok(camp.furnish(order(camp, 'oven')))
  assert.equal(homeQuote(camp.state, 'oven', finished)?.gate, 'forge')
  assert.equal(camp.furnish(order(camp, 'oven')), false)
  const p = new Progression({ ...camp.state, buildings })
  const old = order(p, 'oven')
  assert.ok(p.furnish(old))
  assert.equal(p.furnish(old), false)
  assert.equal(homeQuote(p.state, 'oven', finished)?.gate, 'garden')
  assert.equal(p.furnish(order(p, 'oven')), false)
  assert.ok(p.furnish(order(p, 'garden')))
  assert.equal(p.state.homestead.active, 'oven')
  const stale = order(p, 'oven')
  assert.ok(p.furnish(order(p, 'garden', 'use')))
  assert.equal(p.furnish(stale), false)
  assert.ok(p.furnish(order(p, 'oven')))
  const missing = new Progression({ ...p.state, resources: { scrap: 1 } })
  const before = missing.state
  assert.equal(missing.furnish(order(missing, 'garden')), false)
  assert.equal(missing.furnish(order(missing, '__proto__' as Room)), false)
  assert.equal(missing.state, before)
})

test('all sixteen projects debit exact costs. Final pieces require the corresponding Liv chapter', () => {
  let p = new Progression(settled)
  let left = homeCapacity
  const build = (room: Room, rank: number) => {
    const bank = { ...p.state.resources }
    const quote = homeQuote(p.state, room, finished)
    assert.ok(quote?.ready, homePlans[room].name)
    assert.equal(quote.nights, rank === 4 ? 2 : 1)
    for (const [good, n] of quote.cost) bank[good] -= n
    assert.ok(p.furnish(order(p, room)))
    left -= quote.nights
    assert.equal(eveningsLeft(p.state.homestead), left)
    assert.equal(p.state.homestead.ranks[room], rank)
    assert.deepEqual(p.state.resources, bank)
    p = new Progression(JSON.parse(JSON.stringify(p.state)))
    assert.equal(eveningsLeft(p.state.homestead), left)
  }
  for (const rank of [1, 2, 3]) for (const id of rooms) build(id, rank)
  for (const room of rooms) {
    const stage = homePlans[room].chapter
    assert.equal(homeQuote(p.state, room, finished)?.gate, stage)
    assert.equal(p.furnish(order(p, room)), false)
    assert.ok(p.finishRun({ id: 'win-' + stage, stage, outcome: 'victory', xp: 0 }))
    build(room, 4)
    assert.equal(homeQuote(p.state, room, finished), undefined)
    assert.equal(p.furnish(order(p, room)), false)
  }
  assert.equal(left, 0)
  assert.equal(p.state.resources.goldOre, 0)
  assert.equal(p.state.homestead.active, 'oven')
  const without = heroKit(new Progression({ ...p.state, homestead: { nights: 20 } }))
  const stock = p.state.resources
  for (const id of rooms) {
    if (id !== p.state.homestead.active) assert.ok(p.furnish(order(p, id, 'use')))
    assert.equal(p.furnish(order(p, id, 'use')), false)
    const kit = heroKit(p)
    const delta = [kit.maxHealth - without.maxHealth, kit.moveSpeed - without.moveSpeed,
      kit.attackSpeed - without.attackSpeed, kit.damageMultiplier - without.damageMultiplier]
    assert.deepEqual(delta.map(n => Math.round(n * 100)), rooms.map((other, i) => other === id ? [800, 16, 4, 4][i] : 0))
    assert.deepEqual(p.state.resources, stock)
    assert.equal(eveningsLeft(p.state.homestead), 0)
  }
  assert.ok(p.reset())
  assert.deepEqual(p.state.homestead, new Progression().state.homestead)
})

test('legacy saves receive finite credit once. Invalid ranks cannot mint an active perk', () => {
  const old = new Progression({ buildings, resources, workshop: { sorties: 65 } })
  assert.equal(old.state.homestead.nights, 4)
  assert.ok(old.furnish(order(old, 'garden')))
  assert.equal(eveningsLeft(new Progression(old.state).state.homestead), 3)
  assert.equal(restoreHomestead(undefined, 2, false).nights, 2)
  const raw = { nights: 80, ranks: { oven: 7, garden: -4, loft: '3', beacon: 1.5 }, active: 'oven' }
  assert.deepEqual(restoreHomestead(raw, 4, true), restoreHomestead(undefined, 4, true))
  const overspent = { nights: 1, ranks: { garden: 2, oven: 1 }, active: 'garden' }
  assert.deepEqual(restoreHomestead(overspent, 9, true), restoreHomestead(undefined, 1, false))
  const noCabin = new Progression({ ...settled, buildings: { home: 3 }, homestead: old.state.homestead })
  assert.deepEqual(homeBonus(noCabin.state), { health: 0, speed: 0, rate: 0, damage: 0 })
  assert.equal(noCabin.state.homestead.nights, 4)
  assert.equal(noCabin.furnish(order(noCabin, 'oven')), false)
})

test('a damaged save can only keep the projects earned before a missing prerequisite', () => {
  const state = structuredClone(new Progression(settled).state)
  state.homestead = { nights: 20, active: 'oven', ranks: { oven: 4, garden: 4, loft: 4, beacon: 4 } }
  state.campaign.cleared.liv = 2
  state.buildings.forge = 0
  validateHome(state, finished)
  assert.deepEqual(state.homestead.ranks, { oven: 1, garden: 4, loft: 3, beacon: 3 })
  assert.equal(eveningsLeft(state.homestead), 8)
  assert.equal(homeBonus(state).health, 2)
})
