import test from 'node:test'
import assert from 'node:assert/strict'
import { CHALLENGES, Progression, type RunResult } from '../src/progression.ts'
import { CombatSim } from '../src/combat.ts'
import { readyGoals, trackedProgress } from '../src/medallions.ts'
import { journalText } from '../src/fieldJournal.ts'
import { chapterCount } from '../src/campaign.ts'
import { rescued } from '../src/voyage.ts'
import { victoryScene } from '../src/story.ts'

function returnTrip(index: number, id = 'nine-' + index, victory = true, kills = 184): RunResult {
  const stage = index % 4 + 1
  return {
    id, stage, outcome: victory ? 'victory' : 'death', xp: 75,
    activity: { seconds: 331, contact: true }, fieldGoal: true, vein: true, relay: true,
    passage: { index, signals: 3, rescued: victory },
    run: { mode: ('map' + stage) as 'map1', time: 339, level: 13, score: 5902, kills, depth: 0 },
  }
}

const home = { memories: ['a4-won'] }
const value = (p: Progression, id: string) => CHALLENGES.find(g => g.id === id)!.read(p.state)

test('a Hard crossing earns its story medals once without changing the three original routes', () => {
  const p = new Progression(home)
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  const hard = p.state.campaign.hardCleared
  const records = p.state.records
  const thresholds = ['door', 'south', 'hard']
  const due = () => thresholds.filter(id => readyGoals(p.state).some(g => g.id === id))
  assert.ok(p.finishRun(returnTrip(0, 'lost', false)))
  assert.deepEqual(due(), [])
  assert.ok(p.finishRun(returnTrip(0)))
  assert.deepEqual(due(), ['door'])
  assert.ok(p.claimChallenge('door'))
  assert.ok(p.finishRun(returnTrip(0, 'repeat')))
  assert.ok(p.chooseVoyage('soundings', 'sera'))
  assert.ok(p.finishRun(returnTrip(1)))
  assert.deepEqual(due(), [])
  assert.ok(p.finishRun(returnTrip(2)))
  assert.deepEqual(due(), ['south'])
  assert.ok(p.finishRun(returnTrip(3)))
  assert.deepEqual(due(), ['south', 'hard'])
  assert.ok(p.chooseVoyage('eclipse', 'inez'))
  assert.ok(p.finishRun(returnTrip(4)))
  assert.equal(value(p, 'hard'), 4)
  assert.equal(value(p, 'phoenix'), 0)
  assert.deepEqual(p.state.campaign.hardCleared, hard)
  assert.deepEqual(p.state.records, records)
  assert.ok(p.chooseCampaign('sera', true))
  const again = new Progression(p.state)
  assert.equal(chapterCount(again.state.campaign), 0)
  assert.ok(again.claimChallenge('hard'))
  assert.equal(new Progression(again.state).claimChallenge('hard'), false)
  assert.equal(again.state.inventory.items.filter(i => i.kind === 'night-drop' && i.rarity === 'Mythical').length, 1)
})

test('One Breath keeps a tracked single-run best after a voyage loss, reload and switch back to Liv', () => {
  const p = new Progression(home)
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  assert.ok(p.trackChallenge('arrows'))
  for (const id of ['one', 'two']) assert.ok(p.finishRun(returnTrip(0, id, false, 91)))
  assert.equal(p.claimChallenge('arrows'), false)
  const sim = new CombatSim({ route: true, campaign: p.state.campaign })
  sim.kills = 150
  assert.equal(trackedProgress(p.state, sim)?.value, 150)
  assert.ok(p.finishRun(returnTrip(0, 'three', false, sim.kills)))
  assert.equal(p.state.records.map1.kills, 0)
  assert.ok(p.chooseCampaign('liv', false))
  const again = new Progression(p.state)
  assert.equal(trackedProgress(again.state)?.value, 150)
  assert.ok(again.claimChallenge('arrows'))
  assert.equal(again.claimChallenge('arrows'), false)
  assert.equal(again.claimChallenge('door'), false)
})

test('first homecoming is archived with the successful receipt even if its dialogue is interrupted', () => {
  let snapshot: unknown, blocked = false
  const p = new Progression(home, draft => {
    if (blocked) throw Error('full')
    snapshot = JSON.parse(JSON.stringify(draft))
  })
  assert.ok(p.chooseVoyage('soundings', 'sera'))
  const key = 'soundings-a1-won'
  const original = p.state
  blocked = true
  assert.throws(() => p.finishRun(returnTrip(0)), /full/)
  assert.equal(p.state, original)
  assert.equal(value(p, 'door'), 0)
  assert.ok(!new Progression(snapshot).state.memories.includes(key))
  blocked = false
  assert.ok(p.finishRun(returnTrip(0)))
  const saved = new Progression(snapshot)
  assert.equal(saved.state.memories.includes(key), true)
  assert.match(journalText('Storyline', saved), /data-memory="soundings-a1-won"/)
  assert.ok(saved.finishRun(returnTrip(0, 'again')))
  assert.equal(saved.state.memories.filter(k => k === key).length, 1)
  assert.equal(saved.state.memories.includes('soundings-a2-won'), false)
})

test('an earlier interrupted final recording can be recovered, but no unfinished page can grant it', () => {
  const p = new Progression(home)
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  for (let i = 0; i < 8; ++i) {
    if (i === 4) assert.ok(p.chooseVoyage('eclipse', 'inez'))
    assert.ok(p.finishRun(returnTrip(i)))
  }
  assert.ok(p.chooseCampaign('liv', false))
  const old = { ...p.state, memories: ['a4-won', 'eclipse-a4-boss'] }
  const recovered = new Progression(old)
  assert.ok(recovered.state.memories.includes('eclipse-a4-won'))
  assert.deepEqual(recovered.state.coffer, p.state.coffer)
  assert.deepEqual(recovered.state.stats, p.state.stats)
  const broken = structuredClone(old)
  broken.campaign.log!.pages[1].time = 0
  const incomplete = new Progression(broken)
  assert.equal(rescued(incomplete.state.campaign), 1)
  assert.equal(value(incomplete, 'south'), 1)
  assert.ok(!incomplete.state.memories.includes('eclipse-a4-won'))
  assert.ok(!incomplete.state.memories.includes('soundings-a2-won'))
  const early = new Progression({ campaign: old.campaign })
  assert.equal(value(early, 'door'), 0)
  assert.equal(value(early, 'arrows'), 0)
  assert.ok(!early.state.memories.includes('soundings-a1-won'))
})

test('each passenger comes home in person once while the original stories and rescue recordings stay replayable', () => {
  const p = new Progression(home)
  for (let i = 0; i < 8; ++i) {
    if (i === 0 || i === 4) assert.ok(p.chooseVoyage(i ? 'eclipse' : 'soundings', 'sera'))
    const stage = i % 4 + 1
    const key = (i < 4 ? 'soundings' : 'eclipse') + '-a' + stage + '-won'
    assert.ok(p.finishRun(returnTrip(i, 'loss-' + i, false)))
    assert.equal(victoryScene(p.state.campaign, stage), key)
    assert.ok(p.finishRun(returnTrip(i)))
    assert.equal(victoryScene(p.state.campaign, stage), undefined)
    assert.ok(p.finishRun(returnTrip(i, 'repeat-' + i)))
    assert.equal(p.state.memories.filter(k => k === key).length, 1)
  }
  const saved = new Progression(p.state)
  assert.ok(saved.chooseVoyage('eclipse', 'inez'))
  assert.equal(victoryScene(saved.state.campaign, 4), undefined)
  assert.match(journalText('Storyline', saved), /data-memory="eclipse-a4-won"/)
  assert.ok(saved.chooseCampaign('liv', false))
  assert.equal(victoryScene(saved.state.campaign, 3), 'a3-won')
  assert.ok(saved.chooseCampaign('inez', true))
  assert.equal(victoryScene(saved.state.campaign, 1), 'inez-a1-won')
})
