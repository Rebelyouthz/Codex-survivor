import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILDINGS, CHALLENGES, Progression } from '../src/progression.ts'
import { achievements, readyGoals, trackedProgress } from '../src/medallions.ts'
import { CombatSim } from '../src/combat.ts'
import { journalText } from '../src/fieldJournal.ts'

test('one valid challenge survives a reload, without reviving already claimed or unknown pins', () => {
  const p = new Progression({ ledger: { claimed:['red-flight'] } })
  assert.equal(p.state.ledger.tracked, '')
  assert.ok(p.trackChallenge('canopy'))
  assert.ok(p.trackChallenge('red-saw'))
  assert.equal(p.trackChallenge('red-flight'), false)
  assert.equal(p.trackChallenge('bogus'), false)
  const reload = new Progression(p.state)
  assert.equal(trackedProgress(reload.state)?.goal.id, 'red-saw')
  assert.ok(reload.trackChallenge(''))
  assert.equal(trackedProgress(reload.state), undefined)
  for (const tracked of ['red-flight', 'bogus', {}, 1, null]) {
    const loaded = new Progression({ ledger: { claimed:['red-flight'], tracked } })
    assert.equal(loaded.state.ledger.tracked, '')
  }
})

test('86 saved cuts + 4 in the field previews Sawtooth, but only one settled receipt delivers the card', () => {
  const p = new Progression({ deeds:{cuts:86}, ledger:{ tracked:'red-saw' } })
  const sim = new CombatSim({ route:true, stage:1 })
  sim.tally.cuts = 4
  assert.equal(trackedProgress(p.state, sim)?.value, 90)
  assert.equal(trackedProgress(p.state)?.value, 86)
  assert.equal(p.claimChallenge('red-saw'), false)
  assert.ok(p.finishRun({ id:'blade', stage:1, outcome:'death', xp:12, activity:{seconds:70,contact:true},
    run: {mode:'map1',time:70,score:400,kills:4,level:5,depth:0}, tally:sim.tally }))
  assert.ok(readyGoals(p.state).some(g => g.id === 'red-saw'))
  assert.ok(p.claimChallenge('red-saw'))
  assert.equal(trackedProgress(p.state), undefined)
  const reload = new Progression(p.state)
  assert.equal(reload.claimChallenge('red-saw'), false)
  assert.equal(reload.state.vault.filter(c => c.id === 'sawthorn').length, 1)
  assert.deepEqual(reload.state.ledger.claimed, ['red-saw'])
})

test('a live record uses the higher score, hunts cap at story kills and skip settled runs', () => {
  const p = new Progression({ deeds:{level:6}, ledger:{hunt:{skeletons:202},tracked:'gem'} })
  const sim = new CombatSim({ route:true, stage:1 })
  sim.tally.level = 3
  assert.equal(trackedProgress(p.state,sim)?.value,6)
  sim.tally.level = 17
  assert.equal(trackedProgress(p.state,sim)?.value,8)
  p.trackChallenge('bone-road')
  sim.kills = 3
  sim.hunt.skeletons = 9
  assert.equal(trackedProgress(p.state,sim)?.value,205)
  sim.status = 'dead'
  assert.equal(trackedProgress(p.state,sim)?.value,202)
  const side = new CombatSim({ route:true, stage:1, passage:'trail' })
  side.hunt.skeletons = side.kills = 7
  assert.equal(trackedProgress(p.state,side)?.value,202)
})

test('eight paired badges read only claimed receipts, never ready prizes or a separate balance', () => {
  const p = new Progression({ deeds:{flyers:125} })
  assert.equal(achievements(p.state).length,8)
  const pair = () => achievements(p.state).find(a => a.goals.some(g => g.id === 'canopy'))!
  assert.equal(pair().count,0)
  assert.ok(p.claimChallenge('canopy'))
  assert.equal(pair().count,1)
  assert.equal(pair().earned,false)
  assert.ok(p.claimChallenge('red-flight'))
  const saved = structuredClone(p.state)
  assert.equal(pair().earned,true)
  assert.equal(achievements(p.state).filter(a => a.earned).length,1)
  assert.equal(p.state.ledger.claimed.length,2)
  assert.deepEqual(p.state,saved)
})

test('a completed camp exposes 125 goals with 30 card prizes, timed trials and 39 automatic seals kept separate', () => {
  const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id, room]) => [id, room.phases.length]))
  const p = new Progression({ buildings })
  const page = journalText('Challenges', p)
  for (const goal of CHALLENGES) {
    // A completed construction goal can already be ready to claim.
    const action = goal.read(p.state) >= goal.target ? 'filed' : 'track'
    assert.ok(page.includes('data-'+action+'-goal="'+goal.id+'"'),goal.id)
  }
  assert.equal(page.match(/<em>Card · /g)?.length,30)
  assert.match(page,/Altar trials/)
  const badges = journalText('Achievements',p)
  assert.match(badges,/Paired medals · 0 \/ 8/)
  assert.match(badges,/Card unlocks · 0 \/ 39/)
  assert.doesNotMatch(badges,/data-track-goal/)
})

test('from 86 to a single Sawtooth receipt with actual support hits and last strokes', () => {
  const profile = new Progression({ deeds:{cuts:86} })
  assert.ok(profile.trackChallenge('red-saw'))
  const s = new CombatSim({ seed:17, route:true, stage:1, expedition:true, autoPowers:{aura:1} })
  Object.assign(s.player,{x:0,y:0,aimX:1,aimY:0})
  for (let i=0;i<5;i++) {
    assert.ok(s['spawnEnemy']('grunt',1.4,0,'bones'))
    const enemy = s['activeEnemies'].at(-1)!
    Object.assign(enemy,{ x:1.4, y:.12, health:i?14:1, maxHealth:60, attackTimer:99 })
    s.events.length = 0
    s.tick++
    s['nextPowerTick'].aura = 0
    s['updatePowers']()
    assert.equal(s.events.find(a=>a.type==='hit')?.zone,'leg')
    if (i) s['swing'](2,false,false,1,0,'crosscut',1)
    assert.equal(s.tally.cuts,i)
    assert.equal(s.tally.powers,1)
    assert.equal(trackedProgress(profile.state,s)?.value,86+i)
    assert.equal(profile.claimChallenge('red-saw'),false)
  }
  assert.ok(profile.finishRun({ id:'receipt', stage:1, outcome:'death', xp:12, activity:{seconds:70,contact:true},
    run:{mode:'map1',time:70,score:s.score,kills:s.kills,level:s.level,depth:0},tally:s.tally }))
  assert.ok(profile.claimChallenge('red-saw'))
  const restored = new Progression(profile.state)
  assert.equal(restored.claimChallenge('red-saw'),false)
  assert.equal(restored.state.vault.filter(c=>c.id==='sawthorn').length,1)
  assert.equal(restored.state.ledger.featured,'red-saw')
})

test('a missing claimed blueprint recovers exactly the base card while unearned ones stay locked',()=>{
  const p = new Progression({ ledger:{claimed:['red-saw']}, vault:[{id:'razorwing',rarity:'Epic'}] })
  assert.equal(p.claimChallenge('red-saw'),false)
  assert.deepEqual(p.state.vault.filter(c=>c.id==='sawthorn'),[{id:'sawthorn',rarity:'Rare'}])
  assert.equal(p.state.vault.some(c=>c.id==='razorwing'),false)
  assert.deepEqual(new Progression(p.state).state.vault,p.state.vault)
})
