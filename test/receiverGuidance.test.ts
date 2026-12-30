import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { instrument } from '../src/afterSignals.ts'
import { afterStories } from '../src/afterStory.ts'
import { voyageAction } from '../src/afterworldChart.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { ARECIBO, PHAROS, isStation } from '../src/farStations.ts'
import { voyagePrefix } from '../src/voyage.ts'

function at(index: number, phase: number, compass = false) {
  const pages = Array.from({ length: 8 }, () => ({ signals: 3, kills: 800, level: 19, time: 347, trips: 1 }))
  const campaign = campaignFrom({
    voyage: index < 4 || index === PHAROS ? 'soundings' : 'eclipse',
    log: { pages, carrying: compass ? 0 : undefined },
  }, 4)
  const sim = new CombatSim({
    campaign, stage: isStation(index) ? 4 : index % 4 + 1, station: isStation(index) ? index : undefined,
    seed: 401, expedition: true, route: true, profileLevel: 9, wardenFinales: true,
    autoPowers: { aura: 0, meteor: 0 }, maxHealth: 9999,
  })
  assert.equal(sim.afterIndex, index)
  for (let i=0; i<phase-1; i++) sim.objectives[i].complete = sim.objectives[i+3].complete = true
  sim.phase = phase
  const work = sim.sounding!
  work.signals = phase - 1
  const goal = sim.activeObjective!
  const hint = () => voyageAction(sim)!.hint
  const hold = () => { sim.tick++; sim.interact() }
  return { sim, work, goal, hint, hold }
}

test('each winch takes two real steps, even if Liv waits midway between the old marks', () => {
  for (const [index, phase] of [[0,2],[2,1],[4,3],[PHAROS,1]]) for (const side of [1,-1]) {
    const { sim, goal, hold, hint } = at(index,phase,side < 0)
    const start = goal.x
    sim.player.x = start + side * 1.35
    sim.player.y = goal.y
    assert.match(hint(), /handle/)
    for (let t=0; t<200; t++) hold()
    assert.ok(goal.progress >= goal.target / 3 && goal.progress < goal.target / 3 + 1.2)
    assert.ok(Math.abs(sim.player.x - goal.x) > 1.75)
    assert.match(hint(), side < 0 ? /Haul right/ : /Haul left/)
    const line = goal.x
    // Use the nearest edge of the haul circle to challenge the second stop.
    sim.player.x = line + 1.749 * side
    for (let t=0; t<200; t++) hold()
    assert.ok(goal.progress >= goal.target * 2/3 && goal.progress < goal.target * 2/3 + 1.2)
    assert.ok(Math.abs(line - goal.x) > 2 * 1.75)
    assert.match(hint(), side < 0 ? /left brake/ : /right brake/)
    sim.player.x = goal.x
    for (let t=0; t<65 && !goal.complete; t++) hold()
    assert.ok(goal.complete)
  }
})

test('Arecibo directs an idle player to each new receiver before asking for silence', () => {
  const { sim, goal, hold, hint } = at(ARECIBO,3)
  for (let k=0; k<=4; k++) {
    sim.player.x = goal.x
    sim.player.y = goal.y
    hold()
    if (k) assert.match(hint(), /Stand still/)
    hold()
    if (k) assert.match(hint(), k === 4 ? /Hold the centre/ : /Listening/)
    for (let t=0; t<60 && !goal.complete; t++) hold()
    assert.equal(goal.progress, (k+1) * 54)
    if (k<4) assert.equal(hint(), k === 3 ? 'Return to the centre' : 'Reach receiver ' + (k+1) + ' of 3')
  }
  assert.ok(goal.complete)
})

test('a pulse lights up only when it can charge, with or without the brass compass', () => {
  for (const [index, phase] of [[2,3],[5,1]]) for (const compass of [false,true]) {
    const { sim, goal, work, hint, hold } = at(index,phase,compass)
    const b = instrument(index,phase,goal.kind)
    const lever = b.group.getObjectByName('instrument-base')!.children[2]
    const beam = b.group.children.find(c => c instanceof T.PointLight) as T.PointLight
    sim.player.x = goal.x
    sim.player.y = goal.y
    for (let i=0; i<250 && !goal.complete; i++) {
      const open = work.lightAt(sim.tick + 1), prev = goal.progress
      hold()
      assert.equal(goal.progress > prev, open)
      if (goal.complete) break
      const lit = work.lightAt(sim.tick)
      assert.equal(hint().startsWith('Catch'), lit)
      b.place(goal.x,goal.y,goal.progress/goal.target,false,lit)
      b.animate(i / 60)
      assert.equal(lever.children[1].visible, lit)
      assert.equal(beam.intensity > 3, lit)
      const angle = lever.rotation.x
      b.animate(i / 60 + .2)
      assert.equal(lever.rotation.x, angle)
    }
    assert.ok(goal.complete)
    assert.equal(sim.tick, compass ? 190 : 196)
  }
})

test('Sera recommends the gap that actually protects Liv on the returning Svalbard signal', () => {
  function damage(reverse: boolean) {
    const { sim, goal, work } = at(6,3)
    goal.complete = true
    work.signals = 3
    const w = sim['beginDuel']('boss',6)!
    sim.bossSpawned = true
    Object.assign(w,{x:-6,y:0,attackTimer:0})
    const start = sim.player.health
    let flash = -1
    for (let i=0; i<180; i++) {
      const moveY = i > 0 && i < 41 ? 1 : reverse && flash >= 0 && i <= flash + 40 ? -1 : 0
      sim.step({ moveX:0, moveY, aimX:1, aimY:0, attack:false })
      if (flash < 0 && w.volley?.cue?.startsWith('Reply')) flash = i
    }
    assert.ok(flash > 0)
    return start - sim.player.health
  }
  assert.equal(damage(false),0)
  assert.ok(damage(true)>0)
  assert.match(afterStories()[voyagePrefix(6)+'boss'].lines[1][1], /hold it through the second flash/i)
})
