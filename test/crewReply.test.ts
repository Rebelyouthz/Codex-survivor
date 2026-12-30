import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, type RunResult } from '../src/progression.ts'
import { canAnswer, captain, crewLessons, crewNames, lessonKnown, taught } from '../src/crewLessons.ts'
import { allHandsSafe } from '../src/crewReply.ts'
import { jettyGuide } from '../src/crewGuide.ts'
import { carried, onWatch, souvenirEffect, souvenirName } from '../src/voyage.ts'
import { rewardsSince } from '../src/story.ts'

function cabin(count: number, learned: number[] = []) {
  const pages = Array.from({ length: count }, () =>
    ({ time: 231, level: 13, kills: 223, signals: 3, trips: 1, depth: 0 }))
  const lessons = Object.fromEntries(learned.map(i => [i, { marks: crewLessons[i][3] }]))
  return {
    memories: ['a4-won'], buildings: { home: 4, hearth: 3 }, workshop: { sorties: 10 },
    campaign: { voyage: 'eclipse', log: { pages, lessons, carrying: 0 } },
  }
}

function sail(id: string, souvenir: number): RunResult {
  return {
    id, stage: 4, outcome: 'victory', xp: 80,
    activity: { seconds: 331, contact: true }, fieldGoal: true, relay: true, vein: true,
    passage: { index: 7, signals: 3, rescued: true }, souvenir,
    run: { mode: 'map4', time: 339, level: 13, score: 5902, kills: 184, depth: 0 },
  }
}

test('the guide follows Tove’s two later wins while the jetty moves on, including after reload', () => {
  const p = new Progression(cabin(7, [0]))
  assert.equal(jettyGuide(p.state.campaign), '')
  assert.ok(p.finishRun(sail('rescue', 0)))
  assert.equal(onWatch(p.state.campaign), captain)
  assert.match(jettyGuide(p.state.campaign), /Tove.*lifebuoy.*0\/2/)
  assert.ok(p.keepSouvenir(captain, 0))
  assert.ok(p.finishRun(sail('first', captain)))
  assert.equal(p.answerNine(0), false)
  assert.equal(p.answerNine(captain), false)
  assert.match(jettyGuide(p.state.campaign), /Eilidh.*1\/2/)
  const q = new Progression(p.state)
  const before = q.state
  assert.ok(q.finishRun(sail('second', captain)))
  assert.equal(onWatch(q.state.campaign), 1)
  assert.equal(carried(q.state.campaign), captain)
  assert.equal(lessonKnown(q.state.campaign, captain), true)
  assert.match(jettyGuide(q.state.campaign), /Cem.*Keepsake case.*Tove/)
  const notice = rewardsSince(before, q.state).find(r => r.key === 'crew-' + captain)
  assert.match(notice?.detail ?? '', /Keepsake case → Tove/)
  assert.ok(q.answerNine(0))
  assert.equal(q.answerNine(1, 0), false)
  assert.match(jettyGuide(q.state.campaign), /Eilidh’s reply/)
})

test('all eight personal replies can be reread and replaced independently of gear, charges, and the original endings', () => {
  let p = new Progression(cabin(8, crewNames.map((_, i) => i)))
  assert.ok(p.chooseLesson(3, true, 0))
  const before = p.state
  let previous: number | undefined
  const lines = new Set<string>()
  for (const i of crewNames.keys()) {
    assert.ok(p.answerNine(i, previous))
    assert.equal(p.answerNine(i, i), false)
    const again = new Progression(JSON.parse(JSON.stringify(p.state)))
    const story = allHandsSafe(again.state.campaign)!
    assert.equal(story.i, i)
    assert.ok(story.line.trim())
    assert.doesNotMatch(story.last, /crust|brass key/)
    lines.add(story.line)
    assert.equal(carried(again.state.campaign), 3)
    assert.ok(taught(again.state.campaign, 3))
    assert.equal(souvenirName(again.state.campaign, 3), crewLessons[3][0])
    assert.equal(souvenirEffect(again.state.campaign, 3), crewLessons[3][1])
    assert.deepEqual(rewardsSince(before, again.state), [])
    assert.deepEqual(again.state.campaign.log, { ...before.campaign.log, reply: i })
    assert.deepEqual(again.state.homestead, before.homestead)
    p = again
    previous = i
  }
  assert.equal(lines.size, 8)
  const c = p.state.campaign
  for (const sera of [0, 4]) for (const inez of [0, 4]) {
    const { last } = allHandsSafe({ ...c, cleared: { liv: 4, sera, inez } })!
    assert.equal(last.includes('crust'), sera === 4)
    assert.equal(last.includes('brass key'), inez === 4)
  }
  assert.ok(p.keepSouvenir(3, 3))
  assert.equal(allHandsSafe(p.state.campaign)?.i, 7)
  p.reset()
  assert.equal(allHandsSafe(p.state.campaign), undefined)
})

test('a short log, unlearned voice, unfinished Cabin, stale choice or failed write cannot cast a reply', () => {
  const raw = cabin(8, [0, captain])
  const p = new Progression(raw)
  for (const i of [-1, 1, 1.2, 8, NaN, Infinity]) assert.equal(p.answerNine(i), false)
  assert.ok(p.answerNine(0))
  assert.equal(p.answerNine(captain), false)
  assert.equal(canAnswer(p.state.campaign.log?.lessons, '0'), false)
  for (const [n, lessons] of [[7, [0, captain]], [8, [0]], [8, [captain]]] as const) {
    const damaged = cabin(n, [...lessons])
    Object.assign(damaged.campaign.log, { reply: 0 })
    assert.equal(new Progression(damaged).state.campaign.log?.reply, undefined)
  }
  const building = new Progression({ ...raw, buildings: { home: 2 } })
  assert.equal(building.answerNine(captain), false)
  const rejected = new Progression(p.state, () => { throw Error('full') })
  const before = rejected.state
  assert.throws(() => rejected.answerNine(captain, 0), /full/)
  assert.equal(rejected.state, before)
})
