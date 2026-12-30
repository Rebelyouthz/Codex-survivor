import { rewardTint } from '../src/rewards.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaignFrom, chapterCount, chapterLimit, campaignScene } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { chapterKey, scenes, rewardsSince } from '../src/story.ts'
import { keepsakes, page, bookOpen, rescued, carried, voyageIndex, crossingThreat } from '../src/voyage.ts'
import { crossingLead, sites } from '../src/voyageSites.ts'
import { afterWardens } from '../src/afterWardens.ts'
import { afterTargets } from '../src/afterRoutes.ts'

function receipt(index: number, key = 'finish', outcome: RunResult['outcome'] = 'victory'): RunResult {
  const stage = index % 4 + 1
  const won = outcome === 'victory'
  return {
    id: key + '-' + index, stage, outcome, threat: 0, xp: 65,
    run: { mode: ('map' + stage) as 'map1', time: 433 + index, score: 39487, kills: 924, level: 21, depth: 3 },
    activity: { seconds: 382, contact: true }, fieldGoal: true, relay: won, vein: true,
    passage: { index, signals: won ? 3 : 2, rescued: won },
  }
}

function home(n = 0) {
  const p = new Progression({ memories: ['a4-won'], unlockedStage: 4, hero: { level: 20 }, buildings: { home: 4 } })
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  for (let n0 = 0; n0 < n; n0++) {
    if (n0 === 4) assert.ok(p.chooseVoyage('eclipse', 'inez'))
    assert.ok(p.finishRun(receipt(n0)))
  }
  return p
}

test('Liv must finish first. Lost Hours and Nine Lives have consecutive gates, independent of hard replays', () => {
  const raw = { voyage: 'eclipse', hard: true, cleared: { liv: 4 }, log: home(8).state.campaign.log }
  const noFinale = new Progression({ unlockedStage: 4, campaign: raw })
  assert.equal(noFinale.state.campaign.log, undefined)
  assert.equal(noFinale.chooseVoyage('soundings', 'liv'), false)
  assert.equal(noFinale.chooseVoyage('eclipse', 'liv'), false)
  const p = home()
  const original = p.state
  for (let i = 0; i < 8; i++) {
    const stage = i % 4 + 1, book = i < 4 ? 'soundings' : 'eclipse'
    const hero = (['liv', 'sera', 'inez'] as const)[i % 3]
    if (i) assert.ok(p.chooseVoyage(book, hero))
    const { campaign } = p.state
    assert.equal(bookOpen(campaign, 'eclipse'), i >= 4)
    if (i < 4) assert.equal(p.chooseVoyage('eclipse', hero), false)
    assert.equal(chapterLimit(campaign), stage)
    assert.equal(voyageIndex(campaign, stage), i)
    assert.equal(chapterCount(campaign), stage - 1)
    assert.equal(p.finishRun(receipt(i === 7 ? 3 : i + 1)), false)
    const before = p.state
    assert.ok(p.finishRun(receipt(i)))
    const after = p.state
    assert.equal(rescued(after.campaign), i + 1)
    assert.equal(chapterCount(after.campaign), stage)
    assert.equal(after.coffer.tokens - before.coffer.tokens, i < 4 ? 2 : 3)
    assert.equal(carried(after.campaign), 0)
    assert.equal(crossingThreat(after.campaign, stage, 8), 1)
    const prizes = rewardsSince(before, after).filter(r => r.key.startsWith('voyage-'))
    assert.equal(prizes.length, 1)
    assert.equal(prizes[0].label, keepsakes[i][0])
    assert.equal(prizes[0].key, 'voyage-' + i)
    assert.equal(prizes[0].rarity, i < 4 ? 'Legendary' : 'Mythical')
    assert.equal(rewardTint(prizes[0]), i < 4 ? '#ffbc58' : '#ff849c')
    assert.equal(p.finishRun(receipt(i)), false)
    const saved = new Progression(JSON.parse(JSON.stringify(after)))
    assert.deepEqual(saved.state.campaign, after.campaign)
    assert.deepEqual(after.records, original.records)
    assert.deepEqual(after.threat, original.threat)
    assert.deepEqual(after.campaign.hardCleared, original.campaign.hardCleared)
  }
  assert.ok(p.chooseCampaign('sera', true))
  assert.equal(chapterLimit(p.state.campaign), 1)
  assert.equal(p.state.campaign.voyage, undefined)
  assert.equal(p.finishRun(receipt(0, 'swapped')), false)
  assert.ok(p.chooseVoyage('eclipse', 'sera'))
  assert.equal(chapterLimit(p.state.campaign), 4)
  assert.equal(rescued(p.state.campaign), 8)
  p.reset()
  assert.equal(p.state.campaign.log, undefined)
  assert.equal(p.chooseVoyage('soundings','liv'), false)
})

test('incomplete voyages keep their best signal and attempts but never unlock by record, score or an extract', () => {
  const p = home()
  assert.ok(p.finishRun(receipt(0,'first','death')))
  assert.ok(p.finishRun(receipt(0,'back','extract')))
  const row = p.state.campaign.log!.pages[0]
  assert.equal(row.trips, 2)
  assert.equal(row.time, 0)
  assert.equal(row.signals, 2)
  assert.equal(row.kills, 924)
  assert.equal(row.threat, 0)
  assert.equal(chapterLimit(new Progression(p.state).state.campaign), 1)
  const fails: Partial<RunResult>[] = [
    { id: '' }, { activity: undefined }, { stage: 2 }, { run: undefined }, { passage: undefined },
    { relay: false }, { vein: false }, { fieldGoal: false }, { threat: 1 }, { threat: -1 }, { threat: NaN },
    { passage: { index: 0, signals: 2, rescued: true } }, { passage: { index: 0, signals: 3, rescued: false } },
    { passage: { index: 4, signals: 3, rescued: true } }, { passage: { index: 0, signals: 3.1, rescued: true } },
    ...[ {time: 0}, {time: NaN}, {kills: 0}, {level: 0}, {mode: 'quick' as const} ]
      .map(value => ({run: {...receipt(0).run!, ...value}})),
  ]
  const prior = p.state
  for (const changes of fails) assert.equal(p.finishRun({...receipt(0), ...changes}), false)
  assert.equal(p.state, prior)
  assert.ok(p.finishRun(receipt(0)))
  const once = p.state
  assert.ok(p.finishRun(receipt(0,'again')))
  assert.ok(p.finishRun(receipt(0,'loss','death')))
  assert.equal(p.state.coffer.tokens, once.coffer.tokens + 1)
  assert.equal(p.state.campaign.log!.pages[0].threat, 1)
  assert.equal(p.state.campaign.log!.pages[0].time, once.campaign.log!.pages[0].time)
  assert.ok(p.finishRun({...receipt(0,'raised'), threat: 1}))
  assert.equal(p.state.campaign.log!.pages[0].threat, 2)
  assert.deepEqual(rewardsSince(once, p.state).filter(r => r.key.startsWith('voyage-')), [])
  assert.equal(rescued(p.state.campaign), 1)
  const quick = { time: 44, level: 3, score: 300, kills: 12, mode: 'quick' as const, depth: 1 }
  assert.ok(p.finishRun({ id:'practice', outcome:'extract', xp: 30, run: quick }))
  assert.ok(p.finishRun({ id:'wood', outcome:'extract', xp:0 }))
  assert.equal(p.state.records.quick.score, 300)
  assert.equal(p.state.campaign.log!.pages[0].trips, 6)
})

test('damaged ship logs stop at the first missing proof, prune unavailable keepsakes and preserve recoverable records', () => {
  const good = { ...page(), signals: 3, kills: 23, time: 710, level: 4, trips: 1, threat: 4 }
  for (const corrupt of [{...good, trips: 0}, null, 2, {...good, time: Infinity}, {...good, signals: 4}, {...good, kills: -1}, {...good, level: 0}]) {
    const c = campaignFrom({ voyage: 'eclipse', log: { pages: [good,good,corrupt,good,good], carrying: 3 } }, 4)
    assert.equal(c.voyage, undefined)
    assert.equal(rescued(c), 2)
    assert.equal(carried(c), undefined)
    assert.ok(c.log!.pages.length <= 3)
    assert.equal(c.log!.pages[0].threat, 4)
  }
  const c = campaignFrom({ voyage: 'eclipse', log: { pages: Array(12).fill(good), carrying: -1 } }, 4)
  assert.equal(rescued(c), 8)
  assert.equal(c.log!.pages.length, 8)
  assert.equal(c.hard, true)
  assert.equal(carried(c), undefined)
})

test('forty archive entries reference the right island, instruction, Keeper recording and return', () => {
  const p = home()
  const titles = new Set()
  for (let i = 0; i < 8; i++) {
    if (i === 4) assert.ok(p.chooseVoyage('eclipse','sera'))
    for (const beat of ['entry','veil','vault','boss','won'] as const) {
      const key = campaignScene(p.state.campaign, chapterKey(i % 4 + 1, beat))
      const scene = scenes[key]
      assert.equal(scene.vista, i)
      assert.ok(scene.lines.length >= 2 && scene.action)
      assert.ok(scene.lines.every(([,text]) => text.length < 230))
      if (beat === 'boss') assert.ok(scene.lines[0][1].includes(afterWardens[i].intro))
      else if (beat !== 'won') assert.equal(scene.action, sites[i].signals[['entry','veil','vault'].indexOf(beat)][0])
      assert.ok(p.remember(key))
      assert.equal(p.remember(key), false)
      titles.add(scene.title)
    }
    assert.ok(p.finishRun(receipt(i)))
  }
  assert.equal(titles.size, 40)
  assert.equal(new Progression(p.state).state.memories.length, p.state.memories.length)
})

test('all twenty-four signals take their own path. Vents need a retreat, silence needs stillness and pulses have gaps', () => {
  const p = home()
  let catalog = new Set<string>()
  for (let i = 0; i < 8; i++) {
    if (i === 4) p.chooseVoyage('eclipse', 'sera')
    const s = new CombatSim({ stage:i%4+1, campaign:p.state.campaign, route:true, expedition:true, ringbreaker:true })
    assert.equal(s.afterIndex, i)
    assert.equal(s.hard,true)
    assert.equal(s.eclipse,i>=4)
    assert.equal(s.guardian,undefined)
    assert.equal(s.canFindArchive,false)
    assert.equal(s.inEnclosures,false)
    const work = s.sounding!, route = afterTargets(i)
    for (let phase = 0; phase < 3; phase++) {
      const goal = s.objectives[phase]
      assert.equal(goal.label, sites[i].signals[phase][0])
      assert.equal(goal.x,route[phase].x)
      assert.equal(goal.y,route[phase].y)
      const kind = sites[i].signals[phase][1]
      catalog.add(kind)
      const start = {...goal}
      let changes = 0, stopped = 0, retreats = 0, ticks = 0
      for (; ticks < 850 && goal.progress < goal.target; ticks++) {
        const before = goal.progress, x = goal.x, y = goal.y
        const player = {x, y: goal.y}
        if (work.steppingOut) {
          if (retreats++ === 0) {
            assert.match(work.instruction(goal, ticks), /Back away/)
            assert.equal(work.tick(goal, {x:x+2.35,y:goal.y},ticks,3), false)
            assert.equal(goal.progress,before)
            continue
          }
          player.x += 3
        }
        if (kind === 'listen' && ticks < 11) player.y += ticks / 16
        work.tick(goal, player, ticks, 3)
        if (goal.progress === before) stopped++
        if (goal.x !== x || goal.y !== y) changes++
        assert.ok(Math.hypot(goal.x - start.x, goal.y - start.y) < 3)
        assert.ok(work.instruction(goal,ticks).length)
      }
      assert.equal(goal.progress,goal.target,kind)
      assert.equal(work.signals,phase+1)
      if (kind === 'vent') assert.equal(retreats,2)
      if (kind === 'listen') assert.ok(stopped>=10)
      if (kind === 'pulse') assert.ok(stopped>=60)
      if (kind === 'drift') assert.ok(changes>150)
      if (['sweep','draw','align'].includes(kind)) assert.ok(changes>=2)
    }
    assert.ok(p.finishRun(receipt(i)))
  }
  assert.equal(catalog.size, 11)
  assert.equal(new Set(sites.map(s => s.signals[2][1])).size, 8)
})

test('a saved loss keeps the rescue lead, while a completed book points to the next journey or the jetty', () => {
  const p = home(3)
  assert.ok(p.finishRun(receipt(3,'try','death')))
  assert.equal(crossingLead(p.state.campaign, 3), sites[3].lead)
  assert.match(crossingLead(p.state.campaign, 2), /Replay/)
  assert.ok(p.finishRun(receipt(3)))
  assert.match(crossingLead(p.state.campaign, 3), /Nine Lives/)
  const all = new Progression(JSON.parse(JSON.stringify(home(8).state)))
  assert.match(crossingLead(all.state.campaign, 7), /jetty/)
  assert.doesNotMatch(crossingLead(all.state.campaign, 3), /next signal/)
})
