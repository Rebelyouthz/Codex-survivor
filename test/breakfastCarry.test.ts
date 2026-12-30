import test from 'node:test'
import assert from 'node:assert/strict'
import {nextProject, homeQuote} from '../src/homestead.ts'
import { BUILDINGS, Progression, type RunResult } from '../src/progression.ts'
import { dishes, madePlate, tableStamp } from '../src/breakfast.ts'
import { rewardsSince } from '../src/story.ts'

const ready = {buildings:{hearth:3,home:4,forge:4,stash:3},workshop:{sorties:12,chapter:2},
  homestead:{nights:12, active:'oven', ranks:{oven:1,garden:1,loft:1,beacon:1}}}
const choose = (p:Progression,choice:number) => p.serve({choice,expected:tableStamp(p.state.homestead)})
const reload = (p:Progression) => new Progression(JSON.parse(JSON.stringify(p.state)))
const tally = (p:Progression) => p.state.homestead.table!
const trip = (id:string, breakfast:number, n:number, seconds:number):RunResult => ({
  id, breakfast, outcome:'death', xp:0, stage:1, bestChain:n,
  activity:{seconds,contact:true},
  run:{mode:'map1',kills:n,time:seconds,depth:1,score:n*10,level:4},
  tally:{chests:Math.min(1,n),champions:Math.min(1,n),powers:n,flyers:n},
})

test('a short twenty-kill chain survives a reload and the next smaller chain brings home just one plate', () => {
  let p = new Progression(ready)
  assert.ok(choose(p,1))
  const old = p.state
  const best = trip('twenty',1,20,24)
  assert.ok(p.finishRun(best))
  assert.equal(p.state.workshop.sorties,12)
  assert.equal(p.state.homestead.nights,12)
  assert.equal(madePlate(p.state.homestead,1),false)
  assert.equal(tally(p).saved?.[1],20)
  const tip = rewardsSince(old,p.state).find(r=>r.key==='meal-1')
  assert.match(tip?.detail ?? '',/20.*saved/i)
  assert.ok(!rewardsSince(old,p.state).some(r=>r.key==='plate-1'))
  p = reload(p)
  assert.equal(p.finishRun(best),false)
  assert.equal(tally(p).saved?.[1],20)
  const before = p.state
  assert.ok(p.finishRun(trip('seven',1,7,27)))
  assert.equal(p.state.homestead.nights,13)
  assert.equal(tally(p).marks[1],20)
  assert.equal(tally(p).saved,undefined)
  assert.equal(rewardsSince(before,p.state).filter(r=>r.key==='plate-1').length,1)
  assert.ok(madePlate(reload(p).state.homestead,1))
})

test('the record belongs to the dish, survives a menu change and never adds two short chains', () => {
  let p = new Progression(ready)
  assert.ok(choose(p,1))
  assert.ok(p.finishRun(trip('thirteen',1,13,16)))
  assert.ok(p.finishRun(trip('twelve',1,12,8)))
  assert.ok(choose(p,2))
  assert.ok(p.finishRun(trip('one champ',2,15,28)))
  p = reload(p)
  assert.equal(tally(p).marks[2],1)
  assert.equal(tally(p).saved?.[1],13)
  assert.equal(tally(p).marks[1],0)
  assert.ok(choose(p,1))
  assert.ok(p.finishRun({...trip('next',1,1,1),fieldGoal:true}))
  assert.equal(tally(p).marks[1],13)
  assert.equal(tally(p).saved,undefined)
})

test('additive achievements use the cumulative campaign meter and remain capped per recipe', () => {
  for (const i of [0,2,3,4]) {
    const p = new Progression(ready)
    assert.ok(choose(p,i))
    for (let j=0;j<3;j++) assert.ok(p.finishRun(trip('a'+j,i,10,12)))
    assert.equal(tally(p).saved?.[i],Math.min(dishes[i].total,i===0||i===2?3:30))
    assert.ok(p.finishRun(trip('paid',i,6,12)))
    assert.equal(tally(p).marks[i],dishes[i].total)
    assert.equal(tally(p).saved,undefined)
    assert.equal(p.state.workshop.sorties,13)
  }
})

test('quick modes, stale meals, invalid numbers and no activity cannot paint a plate', () => {
  const p = new Progression(ready)
  assert.ok(choose(p,5))
  assert.ok(p.finishRun(trip('coffee',5,10,4)))
  assert.equal(tally(p).saved,undefined)
  assert.ok(choose(p,1))
  for (const mode of ['quick','endless'] as const) {
    const r = trip(mode,1,20,2)
    r.run!.mode=mode
    p.finishRun(r)
  }
  p.finishRun(trip('other',4,15,2))
  p.finishRun({...trip('no-contact',1,20,0),activity:undefined})
  assert.equal(tally(p).saved,undefined)
  assert.deepEqual(tally(p).marks,[0,0,0,0,0,0])
  const s = new Progression({...ready,homestead:{...ready.homestead,
    table:{choice:1,marks:[1,3],saved:[1,21,2.4,-5,300,1]}}})
  assert.equal(tally(s).saved,undefined)
  assert.deepEqual(tally(s).marks,[1,3,0,0,0,0])
})

test('the cabin suggests a second room before an affordable oven upgrade to open breakfast', () => {
  const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b]) => [id, b.phases.length]))
  const p = new Progression({...ready, buildings, resources:{stone:30,wood:30,scrap:30,essence:30,ore:30},
    homestead:{nights:12, active:'oven', ranks:{oven:1}}})
  assert.equal(homeQuote(p.state, 'oven', (_, site) => p.buildInfo(site).completed)?.ready, true)
  assert.equal(nextProject(p),'garden')
})
