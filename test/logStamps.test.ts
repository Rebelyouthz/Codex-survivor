import assert from 'node:assert/strict'
import { test } from 'node:test'
import { recallMarkup, type RecallReport } from '../src/recall.ts'
import { keepsakes } from '../src/voyage.ts'
import { crewNames } from '../src/crewLessons.ts'
import { crossingReturn, missionRecord } from '../src/missionRecord.ts'
import { logStamp } from '../src/logStamps.ts'
import { Progression } from '../src/progression.ts'
import { formatTime } from '../src/session.ts'

test('the twelve completed destinations have distinct silhouettes and can share one screen', () => {
  const shapes = new Set<string>()
  for (let id = 0; id < 12; id++) {
    const svg = logStamp(id)
    assert.match(svg, /^<svg aria-hidden="true".*viewBox="0 0 64 64".*<\/svg>$/)
    assert.doesNotMatch(svg, /href|\bid=|url\(|<image|<filter|<text|NaN|undefined/)
    shapes.add(svg.replace(/#[a-f0-9]{6}/gi, ''))
  }
  assert.equal(shapes.size, 12)
  for (const id of [-1, 0.5, 12, NaN]) assert.equal(logStamp(id), '')
})

test('old map times cannot stamp a fresh profile, a new hero or an unplayed Hard route', () => {
  const p = new Progression()
  assert.deepEqual(missionRecord(p.state, 1), { status: '8 MIN' })
  for (const stage of [0, NaN, 1.5, 2, 5]) assert.deepEqual(missionRecord(p.state, stage), { status: 'LOCKED' })
  for (let stage = 1; stage <= 4; stage++) {
    assert.ok(p.finishRun({ stage, outcome: 'victory', xp: 0,
      run: { mode: ('map' + stage) as 'map1', time: 200 + stage, level: 8, kills: 14, score: 200, depth: 3 } }))
    assert.deepEqual(missionRecord(p.state, stage), { stamp: stage - 1, status: 'BEST ' + formatTime(200 + stage) })
  }
  for (const hero of ['sera', 'inez', 'liv'] as const) {
    assert.ok(p.chooseCampaign(hero, hero === 'liv'))
    assert.deepEqual(missionRecord(p.state, 1), { status: 'NEXT CHAPTER' })
    assert.deepEqual(missionRecord(p.state, 2), { status: 'LOCKED' })
    assert.ok(p.finishRun({ stage: 1, outcome: 'victory', xp: 0 }))
    assert.deepEqual(missionRecord(p.state, 1), { status: 'COMPLETE', stamp: 0 })
  }
})

test('a passage earns its own stamp and time across heroes, without leaking into the next book', () => {
  let p = new Progression({ memories: ['a4-won'], unlockedStage: 4 })
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  for (let index = 0; index < 8; index++) {
    if (index === 4) assert.ok(p.chooseVoyage('eclipse', 'inez'))
    const stage = index % 4 + 1
    const here = () => missionRecord(p.state, stage)
    const time = 300 + 9 * index
    const run = { mode: ('map' + stage) as 'map1', time, score: 500, level: 9, kills: 31, depth: 3 }
    const activity = { seconds: 195, contact: true }
    assert.ok(p.finishRun({ id: 'attempt' + index, stage, run, xp: 0, activity, outcome: 'death',
      passage: { index, rescued: false, signals: 2 } }))
    assert.deepEqual(here(), { status: 'NEXT CROSSING' })
    const before = p.state.campaign
    assert.equal(crossingReturn(before, before, stage), undefined)
    assert.ok(p.finishRun({ id: 'clear' + index, stage, run, xp: 0, activity, outcome: 'victory', fieldGoal: true, relay: true, vein: true,
      passage: { index, rescued: true, signals: 3 } }))
    p = new Progression(p.state)
    assert.deepEqual(here(), { stamp: 4 + index, status: 'BEST ' + formatTime(time) })
    const line = crossingReturn(before, p.state.campaign, stage)
    assert.ok(line?.includes(keepsakes[index][0]))
    assert.ok(line?.includes(crewNames[index]))
    const repeat = crossingReturn(p.state.campaign, p.state.campaign, stage)
    assert.ok(repeat?.includes(formatTime(time)))
    assert.ok(!repeat?.includes(keepsakes[index][0]))
  }
  assert.ok(p.chooseVoyage('soundings', 'sera'))
  assert.deepEqual(missionRecord(p.state, 1), { stamp: 4, status: 'BEST 05:00' })
  const broken = structuredClone(p.state)
  broken.campaign.log!.pages[1].signals = 2
  p = new Progression(broken)
  assert.deepEqual(missionRecord(p.state, 2), { status: 'NEXT CROSSING' })
  assert.deepEqual(missionRecord(p.state, 3), { status: 'LOCKED' })
})

test('victory shares the right earned stamp and picture with the selectors, without losing the XP ring', () => {
  function report(destination?: number, outcome: RecallReport['outcome'] = 'victory') {
    return recallMarkup({
      outcome, destination, title: 'Warden defeated', place: 'Test', line: '',
      before: { xp: 0, level: 1 }, after: { xp: 55, level: 2 },
      health: 50, maxHealth: 85, stats: [], cards: [], notes: [], action: 'Continue',
    })
  }
  for (let i = 0; i < 12; i++) {
    const html = report(i)
    assert.ok(html.includes('data-arrival="' + i + '"'))
    assert.ok(html.includes(i < 4 ? 'data-place="' + (i + 1) + '"' : 'data-log-plate="' + (i - 4) + '"'))
    assert.match(html, /class="crest-ring"/)
    assert.doesNotMatch(html, /meridian\.png/)
  }
  for (const html of [report(), report(8, 'death'), report(0, 'extract'), report(-1), report(2.5), report(12)]) {
    assert.doesNotMatch(html, /data-arrival=|data-place=|data-log-plate=/)
    assert.match(html, /meridian\.png/)
  }
})

test('large returns keep every digit without measuring changing counters during the tally', () => {
  const report: RecallReport = {
    outcome: 'victory', title: 'Warden defeated', place: 'Test', line: '',
    before: { xp: 0, level: 1 }, after: { xp: 55, level: 2 },
    health: 50, maxHealth: 85, cards: [], notes: [], action: 'Continue',
    stats: [{ label: 'Time', value: 389, text: formatTime }, { label: 'Defeated', value: 1410 },
      { label: 'Score', value: 12500359 }, { label: 'Chain', value: 89 }],
  }
  const html = recallMarkup(report)
  assert.match(html, /data-wide-score/)
  assert.match(html, /--i:2;--figures:10/)
  report.stats[2].value = 65432
  assert.doesNotMatch(recallMarkup(report), /data-wide-score/)
})
