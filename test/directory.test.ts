import assert from 'node:assert/strict'
import test from 'node:test'
import { directory, errands } from '../src/directory.ts'
import { Progression } from '../src/progression.ts'
import { itinerary } from '../src/workshop.ts'

const camp = (patch: (state: any) => void) => {
  const state = structuredClone(new Progression().state)
  patch(state)
  return new Progression(state)
}
const complete = (state: any) => itinerary.forEach((id) => (state.buildings[id] = 9))
const at = (game: Progression, site: string) => directory(game).find((entry) => entry.site === site)!

test('the camp page lists every house in building order with one to build next', () => {
  const list = directory(new Progression())
  assert.deepEqual(
    list.map((entry) => entry.site),
    itinerary,
  )
  assert.equal(list[0]!.state, 'next')
  assert.ok(list.slice(1).every((entry) => entry.state === 'locked' && entry.line))
})

test('each house says what waits there, and stays quiet when nothing does', () => {
  const quiet = camp((s) => {
    complete(s)
    s.coffer.day = 1e6
    s.coins = 0
    s.hero.skillPoints = s.hero.attributePoints = 0
    s.claimed = ['hearth', 'home', 'forge', 'questboard']
  })
  assert.equal(at(quiet, 'home').waiting, undefined)
  assert.equal(at(quiet, 'questboard').waiting, undefined)
  const busy = camp((s) => {
    complete(s)
    s.hero.xp = 2000
    s.hero.skillPoints = 1
    s.coins = 500
  })
  assert.match(at(busy, 'home').waiting!, /1 point to spend/)
  assert.equal(at(busy, 'questboard').waiting, 'Card draw ready')
  assert.match(at(busy, 'hearth').waiting!, /to claim|Daily chest/)
  assert.ok(errands(busy) >= 3)
})

test('reading the camp page never changes the save', () => {
  const game = camp(complete)
  const before = JSON.stringify(game.state)
  directory(game)
  assert.equal(JSON.stringify(game.state), before)
})

test('the Hearth distinguishes an unclaimed delivery from an unused wheel spin after reloading', () => {
  const game = camp((s) => {
    complete(s)
    s.claimed = ['hearth', 'home', 'forge', 'questboard']
    s.coffer.visits = 6
  })
  assert.match(at(game, 'hearth').waiting!, /Day 7 \+ spin/)
  assert.ok(game.claimSupply())
  const saved = new Progression(game.state)
  assert.match(at(saved, 'hearth').waiting!, /Free spin/)
  assert.ok(saved.spinDaily(undefined, 0))
  assert.doesNotMatch(at(saved, 'hearth').waiting ?? '', /spin|Daily chest/)
})
