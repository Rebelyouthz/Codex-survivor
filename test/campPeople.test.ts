import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { FieldWork, campGoal } from '../src/field.ts'
import { BUILDINGS, Progression } from '../src/progression.ts'
import { SKILL_SPOT, TRADE_POST } from '../src/campLayout.ts'
import { ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE, campPeople, conversationSpot, eliasScene } from '../src/campPeople.ts'
import { eliasObjective, SurveyBook } from '../src/expeditionMap.ts'

function camp(buildings = {}) {
  const sim = new CombatSim({ perimeter: true, expedition: true, seed: 678 })
  const field = new FieldWork(true)
  const book = new SurveyBook()
  const stock = new Progression({ buildings })
  const read = () => book.read(sim, field, stock, undefined, eliasObjective(stock, sim))
  return { stock, field, sim, book, read }
}

test('the first camp has a guide by the fire and keeps the rescues and study off the survey', () => {
  const { stock, read } = camp()
  assert.deepEqual(campPeople(stock.state).map(a => a.name), ['Sera', 'Wanderer'])
  assert.equal(conversationSpot(SERA_FIRE, stock.state), SERA_FIRE)
  assert.equal(conversationSpot(ELIAS_FIRE, stock.state), undefined)
  assert.equal(conversationSpot(SERA_DESK, stock.state), undefined)
  assert.equal(read().pins.some(a => a.anchor === ELIAS_FIRE || a.anchor === SKILL_SPOT), false)
  const done = camp({ home: BUILDINGS.home.phases.length })
  assert.equal(conversationSpot(SERA_FIRE, done.stock.state), undefined)
  assert.equal(conversationSpot(SERA_DESK, done.stock.state), SERA_DESK)
  assert.equal(conversationSpot(SKILL_SPOT, done.stock.state), undefined)
  assert.equal(done.read().pins.filter(a => a.anchor === SKILL_SPOT).length, 1)
})

test('Elias gets one reachable pin through both signals, yields to a chosen build and stays for repeat visits', () => {
  const { stock, read, sim, field, book } = camp()
  stock.remember('elias-free')
  stock.remember('a2-shard')
  assert.equal(conversationSpot(ELIAS_FIRE, stock.state), ELIAS_FIRE)
  assert.equal(eliasScene(stock.state.memories), 'elias-home')
  assert.ok(campGoal(stock, field, sim.player).elias)
  assert.equal(campGoal(stock, field, sim.player, 'hearth').elias, undefined)
  const pins = () => read().pins.filter(a => a.anchor === ELIAS_FIRE)
  assert.equal(pins().length, 1)
  book.follow(pins()[0])
  stock.remember('elias-home')
  assert.equal(eliasScene(stock.state.memories), 'elias-repair')
  assert.equal(read().pin?.type, 'rescue')
  stock.remember('elias-repair')
  assert.equal(eliasScene(stock.state.memories), undefined)
  assert.equal(pins().length, 1)
  assert.equal(read().pin?.type, 'resident')
  assert.equal(campGoal(stock, field, sim.player).elias, undefined)
})

test('Inez only moves after meeting her and finishing the post, leaving the caravan usable', () => {
  const { stock, read } = camp({ shop: BUILDINGS.shop.phases.length })
  assert.equal(conversationSpot(INEZ_STALL, stock.state), undefined)
  stock.remember('trader')
  stock.remember('elias-free')
  assert.equal(conversationSpot(TRADE_POST, stock.state), TRADE_POST)
  assert.equal(conversationSpot(INEZ_STALL, stock.state), INEZ_STALL)
  const people = campPeople(stock.state)
  assert.equal(people.length, 3)
  for (const { spot, name } of people) {
    assert.equal(conversationSpot(spot, stock.state), spot)
    const pins = read().pins.filter(a => a.anchor === spot)
    assert.equal(pins.length, 1)
    assert.ok(pins[0].label.includes(name))
  }
})
