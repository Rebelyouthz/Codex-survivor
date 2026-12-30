import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, type RunResult } from '../src/progression.ts'
import { campPeople, conversationSpot, CREW_SPOT, ELIAS_FIRE } from '../src/campPeople.ts'
import { onWatch, rescued, carried } from '../src/voyage.ts'
import { crewNames } from '../src/crewLessons.ts'

const saved = (count: number, watch?: number) => ({
  memories: ['a4-won','elias-free','trader'], buildings: { home: 4, hearth: 5, shop: 6 },
  unlockedStage: 4, workshop: { sorties: 8 },
  campaign: { log: { pages: Array.from({ length: count }, () =>
    ({time: 412, kills: 278, level: 13, signals: 3, trips: 1})), carrying: 0, watch } },
})
const expedition: RunResult = {
  stage: 1, outcome: 'death', xp: 130, fieldGoal: true, id: 'shore-1',
  activity: { seconds: 118, contact: true },
  run: { mode: 'map1', time: 136, level: 8, score: 1240, kills: 87, depth: 2 },
}
test('only rescued passengers can stand at the lantern, older logs default to the newest rescue', () => {
  for (let count = 0; count <= 8; ++count) {
    const p = new Progression(saved(count, count))
    const who = onWatch(p.state.campaign)
    assert.equal(who, count ? count - 1 : undefined)
    assert.equal(conversationSpot(CREW_SPOT, p.state), count ? CREW_SPOT : undefined)
    assert.equal(conversationSpot(ELIAS_FIRE, p.state), ELIAS_FIRE)
    const roster = campPeople(p.state).filter(person => person.spot === CREW_SPOT)
    assert.equal(roster.length, count ? 1 : 0)
    if (who !== undefined) assert.equal(roster[0].name, crewNames[who])
  }
  const orphan = new Progression({ ...saved(8, 6), memories: ['trader'] })
  assert.equal(onWatch(orphan.state.campaign), undefined)
})
test('real returns rotate the watch, independent of the packed keepsake, once per trip across reloads', () => {
  let p = new Progression(saved(4, 3))
  assert.ok(p.finishRun({ ...expedition, id:'spar', activity: undefined,
    run: { ...expedition.run!, mode: 'quick' } }))
  assert.ok(p.finishRun({ ...expedition, id:'turn', fieldGoal: false,
    run: { ...expedition.run!, kills: 0, time: 2 }, activity: { seconds: 2, contact: false } }))
  assert.equal(onWatch(p.state.campaign), 3)
  for (let trip = 0; trip < 6; trip++) {
    const result = { ...expedition, id: 'test-' + trip }
    assert.ok(p.finishRun(result))
    p = new Progression(JSON.parse(JSON.stringify(p.state)))
    assert.equal(p.finishRun(result), false)
    assert.equal(onWatch(p.state.campaign), trip % 4)
    assert.equal(carried(p.state.campaign), 0)
  }
})
test('a new rescue gets a first turn by the jetty even when a different person was due', () => {
  const p = new Progression(saved(3, 0))
  assert.ok(p.chooseVoyage('soundings', 'liv'))
  assert.ok(p.finishRun({ ...expedition, id: 'back', stage: 4, outcome: 'victory', relay: true, vein: true,
    passage: { index: 3, signals: 3, rescued: true }, run: { ...expedition.run!, mode: 'map4' } }))
  const q = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.equal(rescued(q.state.campaign), 4)
  assert.equal(onWatch(q.state.campaign), 3)
  assert.equal(carried(q.state.campaign), 0)
})
