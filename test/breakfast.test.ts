import assert from 'node:assert/strict'
import test from 'node:test'
import {
  canServe, dishes, madePlate, offered, plateCount, setTable, tableStamp,
} from '../src/breakfast.ts'
import { cabinInterior } from '../src/cabinInterior.ts'
import { heroKit } from '../src/heroKit.ts'
import { activeHome, homeBonus, rooms, type Homestead } from '../src/homestead.ts'
import { BUILDINGS, Progression, type RunResult } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { atlasIcon } from '../src/showpiece.ts'
import { rewardsSince } from '../src/story.ts'
import { tableSetting } from '../src/tableArt.ts'

const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b]) => [id, b.phases.length]))
const ranks = {oven:4, garden:4, loft:4, beacon:4}
const ready = {buildings, memories:['guided-home','a4-won'], workshop:{sorties:20},
  homestead:{nights:20, active:'loft', ranks}}
const table = (p:Progression) => p.state.homestead.table
const choose = (p:Progression, choice?:number, expected=tableStamp(p.state.homestead)) => p.serve({choice,expected})
const reload = (p:Progression) => new Progression(JSON.parse(JSON.stringify(p.state)))
const receipt = (id:string, breakfast?:number, n=16): RunResult => ({
  id, breakfast, outcome:'death', xp:0, bestChain:n,
  activity:{seconds:81,contact:true},
  run:{mode:'map1', kills:61, time:81, depth:1, score:200, level:4},
  tally:{flyers:n, champions:n, chests:n, powers:n},
})

test('the first kitchen and a second room reveal exactly their recipes in every configuration', () => {
  const edges = new Set(dishes.map(d=>[...d.rooms].sort().join(',')))
  assert.equal(edges.size,6)
  for (let k=0;k<625;k++) {
    const home:Homestead = {active:null, ranks:{...ranks}, nights:20}
    for (const [j,key] of rooms.entries()) home.ranks[key] = Math.floor(k/(5**j))%5
    const built = rooms.filter(key=>home.ranks[key])
    home.active = built[0] ?? null
    const open = offered(home)
    assert.equal(open.length, home.ranks.oven ? built.length*(built.length-1)/2 : 0)
    for (const i of dishes.keys()) {
      const expected = tableStamp(home)
      assert.equal(setTable(home,{choice:i,expected}),open.includes(i))
      if (open.includes(i)) assert.ok(dishes[i].rooms.every(r=>built.includes(r)))
    }
  }
  for(const bad of [NaN,Infinity,-1,6,'0',null,1.9,{},'__proto__']) {
    assert.equal(canServe(new Progression(ready).state.homestead,bad),false)
  }
  const unbuilt = new Progression({...ready,buildings:{home:3}})
  assert.equal(choose(unbuilt,2),false)
})

test('six pairs replace the packing slot, scale in the live kit and return to the original room for free', () => {
  const p = new Progression(ready)
  assert.deepEqual(p.state.homestead.ranks,ranks)
  const base = heroKit(new Progression({...ready,homestead:{nights:20}}))
  const stock = p.state.resources
  for (const i of dishes.keys()) {
    assert.ok(choose(p,i))
    assert.equal(choose(p,i),false)
    const body = reload(p)
    const h = body.state.homestead
    assert.ok(activeHome(h).includes(dishes[i].name))
    const kit = heroKit(body)
    const stats = [kit.maxHealth-base.maxHealth,kit.moveSpeed-base.moveSpeed,
      kit.attackSpeed-base.attackSpeed,kit.damageMultiplier-base.damageMultiplier]
    assert.deepEqual(stats.map(n=>Math.round(n*100)),rooms.map((r,j)=>
      dishes[i].rooms.some(key=>key === r) ? [400,8,2,2][j] : 0))
  }
  assert.ok(choose(p))
  assert.equal(table(p)?.choice,undefined)
  assert.equal(choose(p),false)
  assert.deepEqual(homeBonus(p.state),{health:0,speed:0,rate:.04,damage:0})
  assert.deepEqual(p.state.resources,stock)
  const small = new Progression({...ready,homestead:{nights:2,active:'oven',ranks:{oven:1,loft:1}}})
  assert.ok(choose(small,1))
  assert.deepEqual(homeBonus(small.state),{health:1,speed:0,rate:.005,damage:0})
  assert.match(activeHome(small.state.homestead),/\+0.5% attack speed/)
})

test('an old order or a rejected save cannot take over a table or lose the return', () => {
  let blocked = true
  const p = new Progression(ready,()=>{ if (blocked) throw Error('storage busy') })
  const before = p.state
  const stale = tableStamp(p.state.homestead)
  assert.throws(()=>choose(p,0),/storage busy/)
  assert.equal(p.state,before)
  blocked = false
  assert.ok(choose(p,0))
  assert.equal(choose(p,2,stale),false)
  const order = {kind:'use',room:'oven',active:'loft',rank:4} as const
  assert.equal(p.furnish(order),false)
  const served = p.state
  blocked = true
  assert.throws(()=>p.finishRun(receipt('retry',0)),/storage busy/)
  assert.equal(p.state,served)
  blocked = false
  assert.ok(p.finishRun(receipt('retry',0)))
  assert.equal(plateCount(p.state.homestead),1)
  assert.ok(p.furnish({...order,breakfast:0}))
  assert.equal(table(p)?.choice,undefined)
  assert.equal(plateCount(reload(p).state.homestead),1)
})

test('one campaign result advances only the packed breakfast, even once every room is complete', () => {
  let p = new Progression(ready)
  assert.ok(choose(p,0))
  for (const mode of ['quick','endless'] as const) {
    const trip = receipt(mode,0)
    trip.run!.mode = mode
    p.finishRun(trip)
  }
  p.finishRun(receipt('wrong',1))
  p.finishRun(receipt('no-breakfast'))
  p.finishRun({...receipt('idle',0),activity:undefined})
  assert.deepEqual(table(p)?.marks,[0,0,0,0,0,0])
  assert.ok(p.finishRun(receipt('first',0,2)))
  p = reload(p)
  assert.equal(p.finishRun(receipt('first',0,2)),false)
  assert.deepEqual(table(p)?.marks,[2,0,0,0,0,0])
  assert.ok(choose(p,1))
  for (const n of [10,14,9]) assert.ok(p.finishRun(receipt('best-'+n,1,n)))
  assert.equal(table(p)?.marks[1],14)
  assert.ok(choose(p,4))
  for (const id of ['one','two']) assert.ok(p.finishRun(receipt(id,4,12)))
  assert.deepEqual(table(p)?.marks,[2,14,0,0,24,0])
  assert.ok(choose(p,5))
  assert.ok(p.finishRun(receipt('lost',5)))
  assert.ok(p.finishRun({...receipt('early',5),outcome:'extract'}))
  assert.equal(table(p)?.marks[5],0)
})

test('each plate has a single receipt, a matching chest portrait and its own place on the kitchen beam', () => {
  let p = new Progression(ready)
  const scenes = new Set<string>(), medals = new Set<string>()
  for (const i of dishes.keys()) {
    assert.ok(choose(p,i))
    const before = p.state
    assert.ok(p.finishRun({...receipt('paint-'+i,i,32),outcome:i===5?'victory':'death'}))
    p = reload(p)
    assert.equal(plateCount(p.state.homestead),i+1)
    assert.ok(madePlate(p.state.homestead,i))
    const reward = rewardsSince(before,p.state).filter(r=>r.key.startsWith('plate-'))
    assert.deepEqual(reward.map(r=>[r.key,r.amount,r.rarity,r.label]),
      [['plate-'+i,1,'Epic',dishes[i].design+' plate']])
    const paid = p.state
    assert.ok(p.finishRun(receipt('again-'+i,i,32)))
    assert.equal(rewardsSince(paid,p.state).some(r=>r.key.startsWith('plate-')),false)
    const art = cabinInterior(p.state.homestead,'oven')
    assert.deepEqual([...art.matchAll(/data-plate="(\d)"/g)].map(m=>Number(m[1])),dishes.slice(0,i+1).map((_,j)=>j))
    const icon = atlasIcon(lootIcon(reward[0].key))
    for (const name of ['xmlns','width','height'])
      assert.equal(icon.split('>')[0].split(name+'=').length,2)
    medals.add(icon)
    for (const earned of [true,false]) {
      const scene = tableSetting(i,earned)
      assert.doesNotMatch(scene,/<image|<script|NaN|undefined/)
      scenes.add(scene)
    }
  }
  assert.equal(scenes.size,12)
  assert.equal(medals.size,6)
  assert.equal(plateCount(reload(p).state.homestead),6)
})

test('bad save data cannot grant plates for absent rooms or carry a third benefit', () => {
  const p = new Progression({...ready,homestead:{nights:5,active:'oven',ranks:{oven:1,garden:1,loft:1},
    table:{choice:5,marks:[4,21,3,7.5,30,1]}}})
  assert.deepEqual(table(p),{marks:[4,0,0,0,0,0]})
  assert.deepEqual(homeBonus(p.state),{health:2,speed:0,rate:0,damage:0})
  assert.equal(plateCount(p.state.homestead),1)
  assert.ok(choose(p,3))
  const trip = receipt('low',3,89)
  trip.run!.kills=2
  assert.ok(p.finishRun(trip))
  assert.equal(table(p)?.marks[3],0, 'short contact below the workshop threshold')
  assert.ok(p.finishRun({...trip, id:'qualified', fieldGoal:true}))
  assert.equal(table(p)?.marks[3],2)
})
