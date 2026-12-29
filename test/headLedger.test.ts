import test from 'node:test'
import assert from 'node:assert/strict'
import { countHeadHit, countHunt, emptyHunt, type Hunt } from '../src/huntLedger.ts'
import { CombatSim } from '../src/combat.ts'
import { CHALLENGES, Progression, type RunResult } from '../src/progression.ts'
import { journalText } from '../src/fieldJournal.ts'

const receipt = (id: string, kills: number, hunt: Partial<Hunt>): RunResult => ({
  id, stage:1, outcome:'death', xp:12, activity:{seconds:70,contact:true},
  run: {mode:'map1',time:70,score:400,kills,level:5,depth:0}, hunt,
})
const heads = (h: Hunt) => [h.headHits, h.headKills, h.head]
const medalProgress = (p: Progression) =>
  ['eye','green-glass'].map(id => CHALLENGES.find(g => g.id === id)!.read(p.state))

test('direct head damage is distinct from a critical, a later status kill or a training hit', () => {
  const h = emptyHunt()
  for (const n of [0, -1, NaN, Infinity]) assert.equal(countHeadHit(h,'head',n),false)
  assert.equal(countHeadHit(h,'horn',1),false)
  assert.equal(countHeadHit(h,'core',100),false)
  assert.ok(countHeadHit(h,'head',.1))
  countHunt(h,{kind:'grunt'},'core','fire','pistol',undefined,'burn')
  countHunt(h,{kind:'grunt',practiceDummy:true},'head','physical','katana',undefined,'katana',true)
  assert.equal(h.kills,1)
  assert.deepEqual(heads(h), [1,0,0])
})

test('old manual progress is never guessed as new hits. No kills required for a valid hit receipt', () => {
  const p = new Progression({ledger:{hunt:{head:49}}})
  assert.deepEqual(heads(p.state.ledger.hunt), [0,0,49])
  const first = receipt('head-strikes',0,{headHits:6,headKills:3,head:1})
  assert.ok(p.finishRun(first))
  assert.equal(p.finishRun(first),false)
  const restored = new Progression(p.state)
  assert.deepEqual(heads(restored.state.ledger.hunt), [6,0,49])
  assert.deepEqual(medalProgress(restored),[49,49])
  const side = receipt('practice',3,{headHits:7,headKills:3,head:3})
  side.run!.mode = 'quick'
  assert.ok(restored.finishRun({ ...side, activity:undefined }))
  assert.deepEqual(heads(restored.state.ledger.hunt), [6,0,49])
})

test('an automatic head kill never awards Red Eye or Sea Glass. Only a manual finish earns them', () => {
  for (const [goal, previous] of [['eye',49],['green-glass',74]] as const) {
    const p = new Progression({ledger:{hunt:{head:previous}}})
    const auto = emptyHunt(), manual = emptyHunt()
    countHeadHit(auto,'head',10)
    countHunt(auto,{kind:'grunt'},'head','electric','pistol','shock','shock',true)
    assert.ok(p.finishRun(receipt('auto',1,auto)))
    assert.equal(p.claimChallenge(goal),false)
    assert.deepEqual(heads(p.state.ledger.hunt),[1,1,previous])
    countHeadHit(manual,'head',5)
    countHunt(manual,{kind:'grunt'},'head','physical','katana',undefined,'air',true)
    assert.ok(p.finishRun(receipt('manual',1,manual)))
    assert.deepEqual(heads(p.state.ledger.hunt),[2,2,previous+1])
    assert.ok(p.claimChallenge(goal))
    assert.equal(new Progression(p.state).claimChallenge(goal),false)
  }
})

test('the journal separates a live map from settled totals and keeps old medal progress visible', () => {
  const p = new Progression({ledger:{hunt:{head:49}}})
  const sim = new CombatSim({route:true,stage:1})
  countHeadHit(sim.hunt,'head',1)
  const text = () => journalText('Achievements',p,sim)
  assert.match(text(),/Damaging hits<\/th><td>1<\/td><td>0/)
  assert.match(text(),/Manual kills<\/th><td>0<\/td><td>49/)
  assert.match(text(),/Red Eye \(50\).*Sea Glass \(75\)/)
  assert.deepEqual(heads(p.state.ledger.hunt),[0,0,49])
  sim.status = 'dead'
  assert.doesNotMatch(text(),/This run/)
  assert.doesNotMatch(journalText('Achievements',p,new CombatSim({route:true,passage:'trail'})),/This run/)
})

test('combat credits one strike per damaging head contact, even on crits, and only one kill', () => {
  const sim = new CombatSim({seed:17, route:true, stage:1, skills:['critical']})
  assert.ok(sim['spawnEnemy']('grunt',1.5,0,'bones'))
  const enemy = sim['activeEnemies'].at(-1)!
  Object.assign(enemy,{health:100,maxHealth:100})
  const hit = (zone: 'head'|'core', damage = 1) =>
    sim['hit'](enemy,damage,'pistol','physical',1,0,zone,'pistol',{born:sim.tick})
  hit('head')
  sim['cleanHits'] = 7
  hit('head')
  sim['cleanHits'] = 7
  hit('core')
  assert.equal(sim['criticals'],2)
  assert.deepEqual(heads(sim.hunt),[2,0,0])
  hit('head',2000)
  hit('head',2000)
  assert.deepEqual(heads(sim.hunt),[3,1,1])
  assert.equal(sim.hunt.kills,1)
})
