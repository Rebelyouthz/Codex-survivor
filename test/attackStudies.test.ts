import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attackKey, newSketch, noteDefeat, restoreStudies, yardPages, type AttackStudy } from '../src/attackStudies.ts'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { GuardPractice } from '../src/guardPractice.ts'
import { Progression } from '../src/progression.ts'
import { describeAttack, lastAttack, type LessonAttack } from '../src/lessonAttack.ts'
import { carries } from '../src/goods.ts'
import { recallLine } from '../src/recall.ts'
import { yardBook } from '../src/yardBook.ts'
import { journalText } from '../src/fieldJournal.ts'

const dive = { type: 'dive' } as const
const shot = { type: 'projectile', speed: 7, radius: 0.1, z: 0.4, damage: 15, element: 'fire' } as const
const loss = (id: string, defeatMove: LessonAttack = dive) => ({ id, xp: 0, outcome: 'death' as const, defeatMove })
test('three distinct losses to the same attack save a single sketch, surviving reload and reset', () => {
  let p = new Progression()
  assert.deepEqual(p.state.studies, [])
  p.finishRun(loss('one'))
  assert.equal(p.finishRun(loss('one')), false)
  p.finishRun(loss('two', shot))
  p.finishRun(loss('three'))
  assert.deepEqual(yardPages(p.state.studies, dive), { saved: [], extra: dive })
  p = new Progression(JSON.parse(JSON.stringify(p.state)))
  const before = p.state.studies
  assert.ok(p.finishRun(loss('four')))
  assert.deepEqual(newSketch(before, p.state.studies), dive)
  const saved = p.state.studies
  p.finishRun(loss('five'))
  assert.equal(newSketch(saved, p.state.studies), undefined)
  const restored = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.deepEqual(yardPages(restored.state.studies, dive), { saved: [dive], extra: undefined })
  assert.deepEqual(yardPages(restored.state.studies, shot), { saved: [dive], extra: shot })
  restored.reset()
  assert.deepEqual(restored.state.studies, [])
})
test('failed save, duplicate retry, quick play, endless, extracts and victories cannot farm sketches', () => {
  let broken = true
  const p = new Progression(undefined, () => {
    if (broken) throw Error('unavailable')
  })
  assert.throws(() => p.finishRun(loss('a')))
  assert.equal(p.state.studies.length, 0)
  broken = false
  for (const mode of ['quick', 'endless'] as const)
    p.finishRun({ ...loss(mode), run: { mode, score: 0, depth: 0, kills: 0, time: 0, level: 1 } })
  for (const outcome of ['extract', 'victory'] as const) p.finishRun({ ...loss(outcome), outcome })
  p.finishRun(loss('a'))
  p.finishRun(loss('a'))
  assert.deepEqual(p.state.studies, [{ move: dive, falls: 1 }])
})
test('swipes and weapon profiles keep their timing, independent of shot angle or scaled damage', () => {
  const list: AttackStudy[] = []
  for (let n = 0; n < 3; n++) noteDefeat(list, { ...shot, speed: 7 + 1e-14 * n, damage: 13 + n })
  for (const style of [0, 1, 2]) noteDefeat(list, { type: 'swipe', style })
  noteDefeat(list, { ...shot, speed: 9 })
  noteDefeat(list, { ...shot, element: 'ice' })
  noteDefeat(list, { ...shot, radius: 0.2 })
  assert.equal(list.length, 7)
  const { saved } = yardPages(list)
  assert.equal(saved.length, 1)
  assert.equal(attackKey(saved[0]), attackKey(shot))
  assert.equal((saved[0] as typeof shot).damage, 15)
})
test('unknown, unsafe and corrupted entries are dropped before they can select a rig or animation', () => {
  const bad = [
    null,
    {},
    { type: 'swipe', style: 3 },
    { type: 'strike', breed: 'constructor', strike: 0 },
    { type: 'strike', breed: 'dogman', strike: 999 },
    { ...shot, element: '<img>' },
    { ...shot, radius: -1 },
    { ...shot, damage: NaN },
    { ...shot, speed: Infinity },
    { type: 'charge', hunter: false, guise: 'missing' },
  ]
  assert.deepEqual(restoreStudies(bad.map((move) => ({ move, falls: 3 }))), [])
  assert.deepEqual(
    restoreStudies([
      { move: dive, falls: 6 },
      { move: dive, falls: 3 },
      { move: shot, falls: 1.2 },
    ]),
    [{ move: dive, falls: 3 }],
  )
})
test('every valid sketch opens a real rehearsal and the board only offers earned pages plus last attack', () => {
  const moves: LessonAttack[] = [
    dive,
    shot,
    { type: 'charge', hunter: true },
    { type: 'melee', kind: 'grunt', guise: 'acolyte' },
  ]
  for (const style of [0, 1, 2]) moves.push({ type: 'swipe', style })
  for (const breed of BREEDS)
    SPECIES[breed].strikes.forEach((s, strike) => {
      if (s.shape !== 'volley') moves.push({ type: 'strike', breed, strike })
    })
  const studies = restoreStudies(moves.map((move) => ({ move, falls: 3 })))
  assert.equal(studies.length, moves.length)
  const book = yardBook(studies, shot, true)
  assert.equal(book.match(/data-sketch=/g)?.length, moves.length)
  assert.ok(!book.includes('undefined') && !book.includes('NaN'))
  assert.match(book, /Mirror Counter · 180 ms/)
  for (const { move } of studies) {
    const g = new GuardPractice(move, true)
    assert.ok(g.contact > 0 && g.contact < 180)
    assert.equal(g.guardTicks, 11)
  }
})

test('spider tactics appear in the Codex and on earned sketches without granting any drills', () => {
  const profile = new Progression()
  const guide = journalText('Codex', profile).replaceAll('<br>', ' ')
  assert.match(guide, /Barrow Weaver · Rush.*raised hooks.*650 ms wind-up/s)
  assert.match(guide, /Gravebinder · Hammerfall.*9\.5%.*ivory mask.*480 ms wind-up/s)
  assert.doesNotMatch(yardBook(profile.state.studies, undefined, false), /data-sketch=/)

  const weaver = { type: 'charge', hunter: false } as const
  const binder = { type: 'melee', kind: 'brute' } as const
  const page = (move: LessonAttack, falls = 3) => yardBook([{ move, falls }], move, false)
  assert.doesNotMatch(page(weaver, 2), /In the field/)
  assert.match(page(weaver), /In the field · Shoot a raised hook/)
  assert.match(page(binder), /In the field · Cut a side leg/)
  const ink = (move: LessonAttack) => page(move).match(/<svg.*?<\/svg>/s)?.[0]
  const dogman = { ...weaver, guise: 'dogman' } as const
  const skeleton = { ...binder, guise: 'skeleton' } as const
  assert.equal(new Set([weaver, binder, dogman, skeleton].map(ink)).size, 4)
  for (const move of [dogman, skeleton, { ...weaver, hunter: true }]) assert.doesNotMatch(page(move), /In the field/)
})

test('Weaver, old Dogman sketches and Skinwalker remain distinct in drills, loot and recall', () => {
  const weaver = { type: 'charge', hunter: false } as const
  const dogman = { ...weaver, guise: 'dogman' } as const
  const hunter = { ...weaver, hunter: true } as const
  const studies = restoreStudies([weaver, dogman, hunter].map((move) => ({ move, falls: 3 })))
  assert.deepEqual(studies.map(({ move }) => attackKey(move)), ['charge/ram', 'charge/dogman', 'charge/hunter'])
  const drills = studies.map(({ move }) => new GuardPractice(move))
  assert.ok(drills.every(d => d.sim.powerLevels.aura === 0))
  assert.equal(drills[0].contact, drills[1].contact)
  assert.ok(drills[2].contact > drills[0].contact)
  const foes = drills.map((d) => d.sim.enemies.find((e) => e.active)!)
  assert.deepEqual(
    foes.map((e) => describeAttack(lastAttack(e, false)!).name),
    ['Barrow Weaver · Rush', 'Dogman · Rush', 'Skinwalker · Rush'],
  )
  assert.deepEqual(foes.map((e) => carries(e.breed ?? e.guise, e.kind, e.hunter)), ['wood', 'wood', 'stone'])
  assert.equal(carries('mantid', 'ram'), 'essence')
  assert.match(recallLine('death', 'ram', '02:00', 1), /Barrow Weaver/)
  assert.match(recallLine('death', 'hunter', '02:00', 1), /Skinwalker/)
})
