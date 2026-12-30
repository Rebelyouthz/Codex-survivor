import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Actors } from '../src/actors.ts'
import { BREEDS, due, nextBreed, type Breed } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim, DEPTH_SECONDS } from '../src/combat.ts'
import { PHAROS, stations } from '../src/farStations.ts'

test('only the four voyages replacing the Host omit him from the first queue and scout fallback', async t => {
  const actors = new Actors(new T.Scene())
  t.after(() => actors.dispose())
  const view = actors.creatures
  const queue: Breed[] = []
  view.prepare = breed => {
    if (!view['loading'].has(breed)) queue.push(breed)
    view['loading'].add(breed)
  }
  await view.muster(4, 0)
  assert.ok(queue.includes('bockfot'))
  const first: Breed[] = queue.filter(b => b !== 'bockfot')
  // The Director cannot introduce the Host into the roster used for random champions.
  assert.equal(nextBreed(999, 4, 0, .5, b => b === 'bockfot'), undefined)
  for (const stage of [1, 2, 3, 4]) for (const breed of BREEDS) {
    if (stage !== 4 || breed !== 'bockfot') assert.equal(due(breed, stage, true), due(breed, stage))
  }
  for (const index of [3, 7, ...stations]) {
    const pages = Array.from({ length: 8 }, () => ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
    const campaign = campaignFrom({ voyage: index === 3 || index === PHAROS ? 'soundings' : 'eclipse', log: { pages } }, 4)
    const sim = new CombatSim({
      campaign, stage: 4, route: true, profileLevel: 9, expedition: true, station: stations.find(s => s === index),
      creatureReady: body => view['loading'].has(body),
    })
    assert.equal(sim.afterIndex, index)
    view['loading'].clear()
    queue.length = 0
    await view.muster(sim.realm, 0, !!sim.keeper)
    assert.deepEqual(queue, first)
    // With no room to rehearse, the periodic due-soon path still has to call the right Keeper.
    view.room = -1
    sim.phase = 2
    actors['scout'](sim)
    assert.ok(queue.includes(sim.keeper!.body))
    assert.ok(!queue.includes('bockfot'))
    assert.equal(sim['beginDuel']('boss', 11)?.guise, sim.keeper!.body)
  }
  // The same client returns from a crossing to the fourth ordinary chapter.
  view.room = Infinity
  for (let i = 0; i < BREEDS.length && !view.rehearse(4, true); i++) {}
  assert.ok(view.rehearse(4, true))
  assert.ok(!queue.includes('bockfot'))
  assert.equal(view.rehearse(4), false)
  assert.equal(queue.at(-1), 'bockfot')
  assert.ok(view.rehearse(4))
  for (const mode of [{ route: true }, { endless: true }]) {
    const sim = new CombatSim({ stage: 4, ...mode, creatureReady: body => view['loading'].has(body) })
    if (sim.endless) sim.tick = 3 * DEPTH_SECONDS * 60
    assert.equal(sim.realm, 4)
    assert.equal(sim['beginDuel']('boss', 11)?.guise, 'bockfot')
  }
})
