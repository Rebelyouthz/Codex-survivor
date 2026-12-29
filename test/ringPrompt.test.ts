import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { bleed } from '../src/relicArts.ts'
import { riseDuration } from '../src/ringbreaker.ts'

const idle = { moveX:0, moveY:0, aimX:0, aimY:-1, attack:false }
function prompt(retry: boolean) {
  const sim = new CombatSim({seed:145, stage:1, route:true, ringbreaker:true, expedition:true, profileLevel:4})
  sim.objectives[0].complete = true
  const stairs = sim.objectives[3]
  sim.kills = sim.passageGoal(stairs)
  sim.player.x = stairs.x
  sim.player.y = stairs.y
  for (let i=0; i<riseDuration; i++) sim.step(idle)
  const duel = sim.guardian!, foe = duel.foe!
  // Give the level pulse exactly one percentage point of damage.
  foe.maxHealth = (22 + 2*sim.level)*100
  foe.health = .06*foe.maxHealth
  foe.x = sim.player.x + 2
  foe.y = sim.player.y
  foe.statusTime = 2
  foe.statusElement = 'poison'
  bleed(foe,60,'sawthorn')
  sim.status = 'surge'
  sim.xp = sim.xpRequired
  for (let i=0; i<54; i++) sim.step({...idle,finishTap:true})
  assert.equal(foe.health,.05*foe.maxHealth)
  assert.ok(!duel.finishing && sim.chooseCard(sim.cardChoices[0].id))
  assert.ok(duel.finishing)
  if (retry) for (let i=0; i<200 && !duel.retrying; i++) sim.step(idle)
  assert.equal(duel.retrying,retry)
  for (let i=0; i<40 && duel.age<21; i++) sim.step(idle)
  assert.equal(duel.age,21)
  assert.ok(!duel.waiting && !duel.moving)
  assert.equal(foe.statusTime,2)
  assert.equal(foe.bleeding?.remaining,90)
  return {sim,duel}
}

for (const retry of [false,true]) {
  const label = retry ? 'retry' : 'first prompt'
  test(label + ' rejects a press one frame before reveal until released and pressed again',()=>{
    const {sim,duel} = prompt(retry)
    sim.step({...idle,finish:true})
    assert.ok(duel.waiting && !duel.moving)
    for (let i=0; i<10; i++) sim.step({...idle,finish:true})
    assert.ok(duel.waiting && !duel.moving)
    sim.step(idle)
    sim.step({...idle,finish:true})
    assert.ok(duel.moving && !duel.retrying)
  })

  test(label + ' accepts a fresh press on its first visible frame',()=>{
    const {sim,duel} = prompt(retry)
    sim.step({...idle,finishTap:true})
    assert.ok(duel.waiting && !duel.moving)
    sim.step({...idle,finish:true})
    assert.ok(duel.moving && !duel.retrying)
  })
}

test('a fresh tap still works while another control remains held',()=>{
  const {sim,duel} = prompt(false)
  sim.step({...idle,finish:true,finishTap:true})
  assert.ok(duel.waiting && !duel.moving)
  sim.step({...idle,finish:true,finishTap:true})
  assert.ok(duel.moving)
})
