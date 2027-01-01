import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextLesson, readinessLines, type LessonCard } from '../src/fieldNotes.ts'
import { fieldLines } from '../src/fieldLines.ts'
import { Progression } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'

const controls: LessonCard[] = [
  ['focus', 'One hand mode', fieldLines.oneHand],
  ['dash', 'Dash', fieldLines.dash],
  ['katana', 'Special attacks', fieldLines.special],
]
test('the first recall teaches both unlocked controls and reserves Special for its own step', () => {
  for (const [pad, touch, dash, charge] of [
    [false, false, /Space/, /Press F/],
    [false, true, /Swipe/, /Tap/],
    [true, true, /L1/, /R1/],
  ] as const) {
    const queue = [...controls]
    const first = nextLesson(queue, pad, touch)!
    assert.equal(first.title, 'Dash')
    assert.match(first.text, dash)
    assert.equal(first.line, fieldLines.dash)
    assert.deepEqual(first.points, [['focus', fieldLines.oneHand]])
    const second = nextLesson(queue, pad, touch)!
    assert.equal(second.text, fieldLines.special)
    assert.match(second.points[0][1], charge)
    assert.equal(nextLesson(queue, pad, touch), undefined)
  }
})
test('using a controller never advertises a special attack on an unrelated unlock', () => {
  const gates: LessonCard[] = [controls[0], ['voyage-0', 'Keepsakes', 'Your compass is packed.']]
  assert.equal(nextLesson(gates, true, true)?.text, fieldLines.oneHand)
  const gift = nextLesson(gates, true, false)!
  assert.deepEqual(gift.points, [])
  assert.equal(gift.title, 'Keepsakes')
  assert.equal(gift.text, 'Your compass is packed.')
})
test('the first instructions follow what can actually be built or used at camp', () => {
  const blank = new Progression()
  assert.ok(readinessLines(blank).every(line => line.includes('Hearth')))
  const ready = new Progression({ ...blank.state, buildings: { hearth: 3 } })
  assert.match(readinessLines(ready)[0], /Build Cabin/)
  assert.match(readinessLines(ready)[1], /Build Cabin first/)
  const cabin = new Progression({ ...ready.state, buildings: { hearth: 3, home: 4 } })
  assert.match(readinessLines(cabin)[1], /A fire at the water/)
  const legacy = new Progression({ ...ready.state, buildings: { hearth: 3, forge: 4 } })
  assert.match(readinessLines(legacy)[1], /Grip Wrap/)
  const built = new Progression({ ...blank.state, buildings: { hearth: 3, home: 4, forge: 4 } })
  assert.match(readinessLines(built)[0], /skill/)
  assert.match(readinessLines(built)[1], /Grip Wrap/)
  const after = { ...blank.state, homestead: { ...blank.state.homestead, nights: 1 } }
  assert.equal(rewardsSince(blank.state, after).find(g => g.key === 'home-evening')?.detail, 'Saved for the Cabin')
})
