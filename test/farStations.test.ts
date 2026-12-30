import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ARECIBO, PHAROS, doorsAt, giftAt, shipLamps, stations, stationPrefix, stationStamp } from '../src/farStations.ts'
import { afterArt, stationGifts } from '../src/afterArt.ts'
import { approach, mapStamp } from '../src/logStamps.ts'
import { lootIcon } from '../src/rewards.ts'
import { atlasIcon } from '../src/showpiece.ts'
import { rewardsSince } from '../src/story.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { pageRecord, rescued, crossingThreat, stationAccess, voyageIndex, restoreLog } from '../src/voyage.ts'

function logFor(count:number) {
  const pages = Array.from({length: count}, (_,i) => ({
    trips: 1, kills: 750 + i, score: 60_000, depth: 3, time: 600, level: 20, threat: 2, signals: 3,
  }))
  return { pages, carrying: 1, watch: 1 }
}
function home(count:number) {
  const p = new Progression({ memories:['a4-won'], unlockedStage:4, hero:{ level:22 },
    campaign:{ cleared:{ liv:4 }, log:logFor(count) } })
  assert.ok(p.chooseVoyage(count > 4 ? 'eclipse' : 'soundings', 'liv'))
  return p
}
function trip(index:number, id:string, win = true, threat = 0):RunResult {
  return {
    id:'station-' + id, stage:4, outcome:win ? 'victory' : 'death', xp:36, threat,
    run:{ mode:'map4', time:348, kills:823, level:21, score:62347, depth:3 },
    activity:{ seconds:326, contact:true }, fieldGoal:true, relay:win, vein:true,
    passage:{ index, signals:win ? 3 : 2, rescued:win },
  }
}
test('fifth routes never open from the other book, a partial page, an old map victory or a forged local stage', () => {
  for (const id of stations) {
    const p = home(doorsAt(id) - 1)
    assert.equal(stationAccess(p.state.campaign, id), false)
    assert.equal(p.finishRun(trip(id, 'closed')), false)
    const valid = home(doorsAt(id))
    const { campaign } = valid.state
    assert.ok(stationAccess(campaign, id))
    assert.equal(voyageIndex(campaign, 4, id), id)
    for (const stage of [1,2,3,5]) {
      assert.equal(voyageIndex(campaign, stage, id), undefined)
      assert.equal(valid.finishRun({ ...trip(id, 'wrong'), stage }), false)
    }
    for (const key of [id === PHAROS ? ARECIBO : PHAROS, 8, 9, -1, 16.5, 18])
      assert.equal(valid.finishRun(trip(key, 'wrong')), false)
    const win = trip(id, 'incomplete')
    win.passage!.signals = 2
    assert.equal(valid.finishRun(win), false)
    assert.equal(valid.finishRun(trip(id, 'threat', true, 1)), false)
    assert.equal(valid.state.campaign.log!.stations, undefined)
  }
})
test('station defeats, first wins, replays and local threat do not overwrite the fourth crossing, keepsake or roster', () => {
  for (const id of stations) {
    const p = home(doorsAt(id))
    const original = p.state
    assert.ok(p.finishRun(trip(id, 'lost', false)))
    assert.equal(pageRecord(p.state.campaign, 4, id)!.signals, 2)
    assert.equal(crossingThreat(p.state.campaign, 4, 9, id), 0)
    assert.equal(p.state.memories.includes(stationPrefix(id) + 'won'), false)
    const second = new Progression(JSON.parse(JSON.stringify(p.state)))
    const before = second.state
    assert.ok(second.finishRun(trip(id, 'first')))
    assert.equal(second.finishRun(trip(id, 'first')), false)
    const after = second.state
    assert.equal(after.workshop.parts - before.workshop.parts, 7, "6 standard field parts, 1 for the first visit")
    assert.equal(after.coffer.tokens - before.coffer.tokens, id === PHAROS ? 2 : 3)
    assert.equal(crossingThreat(after.campaign,4,0,id), 1)
    assert.equal(crossingThreat(after.campaign,4,0), 2)
    assert.equal(after.memories.filter(key => key === stationPrefix(id) + 'won').length, 1)
    assert.ok(second.finishRun(trip(id, 'again', true, 1)))
    const restored = new Progression(JSON.parse(JSON.stringify(second.state))).state
    assert.equal(restored.workshop.parts, after.workshop.parts + 6)
    assert.equal(restored.coffer.tokens, after.coffer.tokens + 1)
    assert.equal(pageRecord(restored.campaign,4,id)!.trips,3)
    assert.equal(crossingThreat(restored.campaign,4,0,id),2)
    assert.equal(rescued(restored.campaign), doorsAt(id))
    assert.equal(restored.campaign.log!.carrying, original.campaign.log!.carrying)
    assert.ok(restored.campaign.log!.watch! < doorsAt(id))
    assert.deepEqual(restored.campaign.log!.pages, original.campaign.log!.pages)
    assert.deepEqual(restored.records, original.records)
    assert.deepEqual(restored.threat, original.threat)
  }
})
test('partial, malformed and stale optional routes are sanitised independently of the eight main chapters', () => {
  const win = logFor(1).pages[0]
  const records = { 16:win, 17:{ ...win, level:0 }, 18:win }
  const low = restoreLog({ ...logFor(3), stations:records })
  assert.equal(low?.stations, undefined)
  const half = restoreLog({ ...logFor(4), stations:records })!
  assert.equal(half.stations?.[ARECIBO], undefined)
  assert.deepEqual(half.stations?.[PHAROS], win)
  const full = restoreLog({ ...logFor(8), stations:records })!
  assert.deepEqual(Object.keys(full.stations!), ['16','17'])
  assert.equal(full.stations![ARECIBO]!.time, 0)
  assert.equal(full.stations![ARECIBO]!.threat, 0)
  assert.equal(full.pages.length, 8)
})

test('each invitation, victory stamp and one-time furnishing survives as distinct artwork on the return screen', () => {
  const designs = new Set<string>()
  for (const id of stations) {
    const key = 'station-' + id
    const game = home(doorsAt(id))
    for (const step of ['lost', 'first', 'replay']) {
      const before = game.state
      assert.ok(game.finishRun(trip(id, step, step !== 'lost')))
      const gifts = rewardsSince(before, game.state).filter(item => item.key.startsWith('station-'))
      assert.deepEqual(gifts.map(item => [item.key, item.label, item.amount, item.rarity]), step === 'first'
        ? [[key, giftAt(id), 1, id === PHAROS ? 'Legendary' : 'Mythical']] : [])
    }
    const invitation = lootIcon('approach-' + id)
    const stamp = mapStamp(stationStamp(id))
    const gift = lootIcon(key)
    assert.equal(invitation, approach(stationStamp(id)))
    assert.ok(gift.includes(stationGifts[id === PHAROS ? 'station-16' : 'station-17']))
    assert.match(stamp, /M18 44L24 42 30 47/)
    for (const svg of [invitation, gift]) {
      assert.doesNotMatch(svg, /M18 44L24 42 30 47/)
      assert.notEqual(svg, lootIcon('gift'))
    }
    for (const svg of [invitation, stamp, gift]) {
      assert.match(atlasIcon(svg), /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg".+viewBox="0 0 64 64"/)
      assert.doesNotMatch(svg, /\sid=|href=|url\(|<image|<filter|<text|NaN|undefined|currentColor/)
      assert.ok(svg.length < 3072)
      designs.add(svg.slice(svg.indexOf('>')).replace(/#[0-9a-f]{6}/gi, ''))
    }
  }
  assert.equal(designs.size, 6)
  assert.notEqual(stationGifts['station-16'], afterArt['voyage-1'])
  assert.equal(shipLamps.length, 9)
  for (const [x, y] of shipLamps)
    assert.ok(stationGifts['station-17'].includes('translate(' + x + ' ' + y + ')'))
})
