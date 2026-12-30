import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'
import { changeSchool, requires, schoolMarks, schoolStamp, type Disciplines, type Mark } from '../src/discipline.ts'
import { masteryNeed, returnFirst } from '../src/disciplineView.ts'

function receipt(ready: boolean, katana: number, pistol: number) {
  const camp = new Progression(ready ? { buildings: { hearth: 3, forge: 4 } } : {})
  const before = camp.state
  assert.ok(camp.finishRun({
    id: 'trip', stage: 1, outcome: 'death', xp: 0, practice: { katana, pistol },
    activity: { seconds: 40, contact: true },
    run: { mode: 'map1', time: 40, kills: 0, score: 0, depth: 1, level: 1 },
  }))
  return rewardsSince(before, camp.state).find(row => row.key === 'school-point')
}

test('return receipt separates practice from points and never points a new profile at an open Forge', () => {
  assert.equal(receipt(false, 0, 0), undefined)
  const training = receipt(false, 5, 0)!
  assert.equal(training.label, 'Practice marks')
  assert.equal(training.amount, 5)
  assert.equal(training.detail, 'Build Forge → Mastery · Red Knot 5/6')
  const split = receipt(false, 5, 6)!
  assert.equal(split.amount, 1)
  assert.equal(split.detail, 'Build Forge → Mastery · Warden Pistol 6/28 (+1 point) · Red Knot 5/6')
  const two = receipt(true, 6, 72)!
  assert.equal(two.amount, 4)
  assert.equal(two.detail, 'Forge → Mastery · Red Knot 6/28 (+1 point) · Warden Pistol 72/152 (+3 points)')
})

test('cross-branch labels name the actual choice and only unmet prerequisites', () => {
  assert.equal(masteryNeed('pistol', 'link', []), 'Quick hands or Opening cut')
  assert.equal(masteryNeed('pistol', 'evolve', []), 'Full bore or Eye line')
  for (const learned of [['grip', 'craft'], ['sight', 'strike']] as Mark[][]) {
    assert.equal(masteryNeed('pistol', 'link', learned), '')
    assert.equal(masteryNeed('pistol', 'evolve', learned), '')
  }
  assert.equal(masteryNeed('pistol', 'fuse', ['sight', 'link', 'strike', 'evolve']), 'Quick hands')
  assert.equal(masteryNeed('pistol', 'fuse', ['grip', 'craft', 'sight']), 'Evolution + Synergy')
})

test('every valid six-point build, including mixed techniques, is guided to a point it can actually return', () => {
  for (let mask = 0; mask < 1 << schoolMarks.length; mask++) {
    const learned = schoolMarks.filter((_, n) => mask & (1 << n))
    if (learned.length > 6 || !learned.every(m => requires(m, learned))) continue
    for (const mark of schoolMarks) {
      assert.equal(!masteryNeed('pistol', mark, learned), requires(mark, learned))
      if (!learned.includes(mark)) continue
      const row = { practice: 460, learned: [...learned] }
      const book: Disciplines = { weapons: { pistol: row } }
      while (row.learned.includes(mark)) {
        const first = returnFirst(mark, row.learned) ?? mark
        assert.ok(row.learned.includes(first))
        assert.ok(changeSchool(book, { weapon: 'pistol', change: first, expected: schoolStamp(book, 'pistol') }))
      }
    }
  }
})
