import { test } from 'node:test'
import assert from 'node:assert/strict'
import { broodOdds, petNeed, TRAIT_IDS } from '../src/pets.ts'
import { Progression, petCareResult, petMergeResult, petTrio, sealPetXp } from '../src/progression.ts'
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b)
const make = (id: string, traits: string[], xp = 0) => ({
  id,
  traits,
  xp,
  species: 'grim',
  stage: 'adult',
  assignment: 'home',
  rarity: 'Rare',
  level: 5,
})
const game = (...pets: unknown[]) =>
  new Progression({
    pets,
    buildings: { hearth: 9, hatchery: 9 },
    resources: { essence: 12 },
    broodPins: 2,
    unlockedStage: 4,
    threat: [1, 1, 1, 1],
  })
test('matching parents cannot give a duplicate trait', () => {
  const { slots, chance } = broodOdds(['guardian'], ['guardian'])
  close(slots[1], 0.78)
  close(slots[2], 0.22)
  for (const [id, p] of chance) close(p, id === 'guardian' ? 1 : 0.22 / (TRAIT_IDS.length - 1))
})
test('overlapping parents give conditional odds including the possibility of three traits', () => {
  const { slots, chance } = broodOdds(['swift', 'fierce'], ['swift'])
  close(slots[1], 0.39)
  close(slots[2], 0.5)
  close(slots[3], 0.11)
  close(
    chance.reduce((s, [, p]) => s + p, 0),
    slots[1] + 2 * slots[2] + 3 * slots[3],
  )
  close(new Map(chance).get('swift')!, 1)
})
test('a pinned trait leaves the other parent a different choice', () => {
  const { slots, chance } = broodOdds(['swift', 'fierce'], ['swift', 'guardian'], 'swift')
  close(slots[2], 0.78)
  close(slots[3], 0.22)
  for (const [id, p] of chance) close(p, id === 'swift' || id === 'guardian' ? 1 : 0.22 / (TRAIT_IDS.length - 2))
})
test('empty traits still roll one trait', () => {
  const { slots, chance } = broodOdds([], [])
  close(slots[1], 1)
  for (const [, p] of chance) close(p, 1 / TRAIT_IDS.length)
})
test('merge preview matches the saved pet including tied experience, traits and protected donors', () => {
  const g = game(
    make('a', ['guardian'], 7),
    { ...make('b', ['swift']), favourite: true },
    make('c', ['fierce'], 64),
    make('d', ['loyal'], 12),
  )
  const trio = petTrio(g.state.pets, 'a')!
  const preview = petMergeResult(trio)
  assert.equal(preview.xp, 64)
  assert.equal(preview.rarity, 'Epic')
  assert.deepEqual(preview.traits, ['guardian', 'fierce', 'loyal'])
  assert.equal(g.state.pets[0].xp, 7)
  assert.ok(g.mergePets('a'))
  assert.deepEqual(
    g.state.pets.map((p) => p.id),
    ['a', 'b'],
  )
  assert.deepEqual(g.state.pets[0], preview)
})
test('only the traveller earns first clear growth, also after loading', () => {
  const g = game(make('a', ['guardian']), { ...make('b', ['swift']), assignment: 'expedition' })
  assert.ok(g.claimGiza(1))
  const other = new Progression(g.state)
  assert.equal(other.claimGiza(1), false)
  assert.equal(other.state.pets[1].xp, 60)
  assert.ok(other.claimGiza(2))
  assert.equal(other.state.pets[1].level, 6)
  assert.equal(other.state.pets[1].xp, 180 - petNeed(5))
  assert.equal(other.state.pets[0].xp, 0)
})
test('the seal displays exactly the XP that fits before the cap', () => {
  const g = game({ ...make('a', ['guardian'], petNeed(9) - 11), level: 9, rarity: 'Common', assignment: 'expedition' })
  assert.equal(sealPetXp(1, g.state.pets[0]), 11)
  assert.ok(g.claimGiza(1))
  assert.equal(g.state.pets[0].level, 10)
  assert.equal(sealPetXp(2, g.state.pets[0]), 0)
})

test('hatching, adulthood and a rank-up match the paid preview without charging for the preview', () => {
  for (const [stage, level, xp] of [
    ['egg', 1, 0],
    ['juvenile', 2, 5],
    ['adult', 6, petNeed(6) - 10],
  ] as const) {
    const g = game({ ...make('a', ['guardian'], xp), level, stage })
    const essence = g.state.resources.essence
    const outcome = petCareResult(g.state.pets[0])!
    assert.equal(g.state.pets[0].stage, stage)
    assert.equal(g.state.resources.essence, essence)
    assert.equal(outcome.xp, stage === 'adult' ? 60 : 0)
    assert.ok(g.petCare('a'))
    assert.deepEqual(g.state.pets[0], outcome.next)
    assert.equal(g.state.resources.essence, essence - 1)
    if (stage === 'adult') assert.equal(outcome.next.xp, 50)
  }
})
test('a final feed lists only usable XP and the full animal cannot consume more', () => {
  const g = game({ ...make('a', ['fierce'], petNeed(9) - 5), level: 9, rarity: 'Common' })
  const outcome = petCareResult(g.state.pets[0])!
  assert.equal(outcome.xp, 5)
  assert.equal(outcome.next.level, 10)
  assert.ok(g.petCare('a'))
  assert.equal(petCareResult(g.state.pets[0]), undefined)
  assert.equal(g.petCare('a'), false)
  assert.equal(g.state.resources.essence, 11)
})
