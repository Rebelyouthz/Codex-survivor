import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { CombatSim } from '../src/combat.ts'
import { journalText } from '../src/fieldJournal.ts'

test('victory evidence restores legacy destinations without replaying rewards', () => {
  const clean = new Progression().state
  for (const proof of [
    { threat: [0, 0, 0, 2] },
    { memories: ['a4-won'] },
    { records: { map4: { time: 509 } } },
    { completedRuns: ['giza-seal-1'] },
    { completedRuns: ['giza-seal-2'] },
  ]) {
    const p = new Progression(proof)
    assert.equal(p.state.unlockedStage, 4)
    assert.ok(p.gizaUnlocked)
    assert.deepEqual(p.state.coffer, clean.coffer)
    assert.deepEqual(p.state.resources, clean.resources)
    assert.deepEqual(new Progression(p.state).state, p.state)
    if (proof.completedRuns) assert.equal(p.claimGiza(proof.completedRuns[0].endsWith('1') ? 1 : 2), false)
  }
  for (const memories of [['a3-won'], ['a4-vault'], ['a4-boss']]) {
    const p = new Progression({ memories })
    assert.equal(p.gizaUnlocked, false)
    if (memories[0] === 'a3-won') assert.equal(p.state.unlockedStage, 4)
  }
  const bad = new Progression({ records: { map3: { time: 'no' }, map4: { time: -9 } }, threat: [0, 0, 'yes', 'yes'] })
  assert.equal(bad.state.unlockedStage, 1)
  assert.equal(bad.gizaUnlocked, false)
})

test('the main route is always visible, independent of Elias and the fourth song', () => {
  assert.doesNotMatch(journalText('Quests', new Progression()), /Elias|second heartbeat|Nadir/)
  const p = new Progression({ unlockedStage: 2 })
  const log = journalText('Quests', p)
  assert.match(log, /Prism Stone.*Main story.*second heartbeat.*Optional/)
  const songs = ['a1-shard', 'a2-shard', 'a3-shard']
  for (const memories of [songs, [...songs, 'a4-shard']]) {
    const profile = new Progression({ unlockedStage: 4, memories })
    assert.match(journalText('Storyline', profile), /four knocks.*Play the three notes.*3 \/ 3/)
  }
  const two = new Progression({ unlockedStage: 3, memories: ['a1-shard', 'a3-shard', 'a4-shard'] })
  assert.match(journalText('Quests', two), /missing songs.*Glass Desert.*2 \/ 3/)
})

test('a replay tracks its own objective separately from the next campaign chapter', () => {
  const p = new Progression({ unlockedStage: 3 })
  const sim = new CombatSim({ stage: 1, route: true })
  assert.match(journalText('Quests', p, sim), /Stonehenge.*Runestone.*Here.*Antarctica/)
  sim.objectives[0].complete = true
  assert.match(journalText('Storyline', p, sim), /Descend into the chalk tunnels/)
})

test('Nadir and both atlas choices remain visible after a reload', () => {
  for (const page of ['map', 'names']) {
    const p = new Progression({ completedRuns: ['giza-seal-1', 'giza-seal-2'] })
    assert.match(journalText('Quests', p), /Preview both pages.*Find the ledger/)
    assert.ok(p.saveFinding('ledger'))
    assert.ok(p.bindAtlas(page))
    assert.ok(p.saveFinding('nadir'))
    const log = journalText('Storyline', new Progression(p.state))
    assert.match(log, page === 'map' ? /letters/ : /brass/)
    assert.match(log, /Home at the chart table/)
  }
})
