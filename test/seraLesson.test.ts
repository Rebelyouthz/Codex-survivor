import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, Progression, SKILLS, type Skill } from '../src/progression.ts'
import type { RingImpact } from '../src/ringbreaker.ts'
import { seraLesson } from '../src/seraLesson.ts'

const cabin = BUILDINGS.home.phases.length
const profile = (skills: Skill[], skillPoints: number, home = cabin) =>
  new Progression({ buildings: { home }, hero: { skills, skillPoints, attributePoints: 5 } })

test('Sera waits for a real Ringbreaker impact, a finished Cabin and spendable skill points', () => {
  assert.equal(seraLesson(profile([], SKILLS.dash.cost).state, undefined), undefined)
  assert.equal(seraLesson(profile([], SKILLS.block.cost, cabin - 1).state, 'left fist'), undefined)
  assert.equal(seraLesson(profile([], 0).state, 'slam'), undefined)
})

test('her first lesson guards against a fist and gets Liv out of a marked landing', () => {
  const hits: Record<RingImpact, Skill> = {
    slam: 'dash', landing: 'dash', throw: 'dash', shockwave: 'dash', 'return wave': 'dash', 'left fist': 'block', 'right fist': 'block',
  }
  for (const [impact, skill] of Object.entries(hits)) {
    const game = profile(['keen'], SKILLS[skill].cost)
    const before = game.state
    const choice = seraLesson(before, impact as RingImpact)
    assert.equal(choice, skill)
    assert.equal(game.state, before)
    assert.ok(game.learnSkill(choice))
    assert.equal(game.state.hero.skillPoints, 0)
    assert.equal(seraLesson(game.state, impact as RingImpact), undefined)
  }
})

test('wave advice favours longer protection, then faster recovery, and never skips the parent skill', () => {
  const points = SKILLS.slip.cost + SKILLS.afterimage.cost
  const game = profile(['block'], points + SKILLS.dash.cost)
  for (const expected of ['dash', 'slip', 'afterimage'] as const) {
    const choice = seraLesson(game.state, 'shockwave')
    assert.equal(choice, expected)
    assert.ok(game.learnSkill(choice))
  }
  assert.equal(seraLesson(profile(['dash'], SKILLS.block.cost).state, 'shockwave'), 'block')
  assert.equal(seraLesson(profile(['dash', 'block'], SKILLS.slip.cost - 1).state, 'shockwave'), undefined)
})

test('a fist only suggests guard recovery if unlocked and never sends Liv into a parry lesson', () => {
  const game = profile(['block', 'dash', 'slip'], SKILLS.counter.cost + SKILLS.brace.cost)
  assert.equal(seraLesson(game.state, 'left fist'), undefined)
  assert.ok(game.learnSkill('counter'))
  assert.equal(seraLesson(game.state, 'right fist'), 'brace')
  assert.ok(game.learnSkill('brace'))
})
