import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atlasSize, travelPages } from '../src/albumEntries.ts'
import { logStamp } from '../src/logStamps.ts'
import { missionRecord } from '../src/missionRecord.ts'
import { Progression } from '../src/progression.ts'
import { missions } from '../src/session.ts'
import { sites } from '../src/voyageSites.ts'

const cabin = {
  buildings: { home: 4, hearth: 3, forge: 4, questboard: 3 },
  workshop: { sorties: 4 },
  homestead: { nights: 4, active: 'oven', ranks: { oven: 1 } },
}
const page = (i: number) => ({ trips: 1, time: 231 + i, kills: i + 19, level: 8, signals: 3 })
const sailor = (n: number) => ({
  ...cabin,
  unlockedStage: 4,
  memories: ['a4-won'],
  campaign: { hero: 'inez', voyage: n < 4 ? 'soundings' : 'eclipse', log: { pages: Array.from({ length: n }, (_, i) => page(i)) } },
})

test('the first stamp needs an earned destination and a furnished Cabin', () => {
  for (const raw of [cabin, { ...sailor(5), buildings: {} }, { ...sailor(7), homestead: {} }])
    assert.deepEqual(travelPages(new Progression(raw).state), [])
  const p = new Progression(cabin)
  const run = { mode: 'map1' as const, kills: 18, time: 39, score: 2, level: 5, depth: 1 }
  assert.ok(p.finishRun({ outcome: 'death', xp: 0, stage: 1, run }))
  assert.deepEqual(travelPages(p.state), [])
  assert.ok(p.finishRun({ outcome: 'victory', xp: 0, stage: 1, run: { ...run, kills: 9, time: 456 } }))
  const [stonehenge, ...rest] = travelPages(p.state)
  assert.equal(stonehenge.stamp, missionRecord(p.state, 1).stamp)
  assert.equal(stonehenge.place, 'Stonehenge')
  assert.equal(stonehenge.fastest, 456)
  assert.equal(stonehenge.most, 18)
  assert.equal(rest.length, 0)
})

test('the twelve main-route stamps travel with the house when changing heroes or books', () => {
  assert.equal(atlasSize, 15)
  const destinations = [...missions, ...sites]
  for (let n = 0; n <= 8; n++) {
    const p = new Progression(sailor(n))
    const before = p.state
    const saved = structuredClone(before)
    const pages = travelPages(before)
    assert.deepEqual(before, saved)
    assert.equal(pages.length, 4 + n)
    assert.equal(new Set(pages.map(e => e.note)).size, pages.length)
    for (const [i, e] of pages.entries()) {
      assert.equal(e.stamp, i)
      assert.ok(logStamp(e.stamp))
      assert.equal(e.place + ' · ' + e.region, destinations[i].location)
      assert.equal(e.latitude, destinations[i].coordinate)
      assert.ok(e.note)
      // Migrated saves can have four original wins but no reliable records.
      assert.equal(e.fastest, i < 4 ? undefined : page(i - 4).time)
      assert.equal(e.most, i < 4 ? undefined : page(i - 4).kills)
    }
    assert.ok(p.chooseCampaign('liv', false))
    assert.deepEqual(travelPages(p.state), pages)
    assert.ok(p.chooseCampaign('sera', true))
    assert.deepEqual(travelPages(p.state), pages)
  }
})

test('incomplete crossings keep the destination and later pages out of the book', () => {
  for (const [i, field] of ['signals', 'time', 'level', 'kills'].entries()) {
    const raw = sailor(8)
    Object.assign(raw.campaign.log.pages[i * 2], { [field]: 0 })
    assert.deepEqual(travelPages(new Progression(raw).state),
      travelPages(new Progression(sailor(i * 2)).state))
  }
})

test('the three detours file after their books without changing the saved stamp numbers', () => {
  const full = sailor(8)
  const log = { ...full.campaign.log, stations: { 16: page(16), 17: page(17) } }
  const p = new Progression({
    ...full, campaign: { ...full.campaign, log }, completedRuns: ['giza-seal-1','giza-seal-2'],
  })
  const cards = travelPages(p.state)
  assert.deepEqual(cards.map(entry => entry.stamp), [0,1,2,3,12,4,5,6,7,13,8,9,10,11,14])
  assert.equal(cards.length, atlasSize)
  assert.equal(cards[4].place,'Giza')
  assert.equal(cards[4].fastest, undefined)
  assert.equal(cards[9].place,'Pharos')
  assert.equal(cards[9].fastest,page(16).time)
  assert.equal(cards[14].place,'Arecibo')
  assert.equal(cards[14].most,page(17).kills)
  assert.equal(new Set(cards.map(entry=>entry.note)).size, atlasSize)
  for (const card of cards) assert.ok(card.place && card.latitude && card.region && card.note)
  assert.ok(p.chooseCampaign('liv',false))
  assert.deepEqual(travelPages(new Progression(JSON.parse(JSON.stringify(p.state))).state),cards)
})

test('an unfinished visit does not issue a stamp for the archive or another book', () => {
  const full = sailor(8)
  const log = { ...full.campaign.log, stations: { 16: { ...page(16), time:0 }, 17:page(17) } }
  const p = new Progression({
    ...full, campaign: { ...full.campaign, log }, completedRuns: ['giza-seal-1'],
  })
  assert.deepEqual(travelPages(p.state).map(entry => entry.stamp), [0,1,2,3,4,5,6,7,8,9,10,11,14])
})
