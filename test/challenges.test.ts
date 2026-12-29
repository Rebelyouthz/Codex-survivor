import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILDINGS, CHALLENGES, ITEMS, Progression, type RunResult } from '../src/progression.ts'
import { marketOffers, sold } from '../src/challenges.ts'
import { gearGuide } from '../src/outfit.ts'
import { countHunt, emptyHunt } from '../src/huntLedger.ts'
import { medallion, readyGoals } from '../src/medallions.ts'
import { pattern } from '../src/workshop.ts'
import { readFileSync } from 'node:fs'

const trip = (id: string, kills = 60): RunResult => ({
  id, stage:1, outcome:'death', xp:12, activity:{seconds:70,contact:true},
  run: {mode:'map1',time:70,score:400,kills,level:5,depth:0},
  hunt: {sidearm:kills, skeletons:kills, kills},
})
const village = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b])=>[id,b.phases.length]))
test('one hundred and twenty-five named goals, one tile each, no free prize on a clean profile',()=>{
  const game = new Progression()
  assert.equal(readyGoals(game.state).length,0)
  assert.equal(CHALLENGES.length,125)
  for(const key of ['title','id','task'] as const) assert.equal(new Set(CHALLENGES.map(g=>g[key])).size,125)
  assert.equal(new Set(CHALLENGES.map(medallion)).size,125)
  for(const name of ['hunt','arms','journey','camp','relics']) {
    const data = readFileSync(new URL('../public/art/challenges/'+name+'.webp',import.meta.url))
    assert.equal(data.toString('ascii',8,12),'WEBP')
    assert.ok(data.length>80_000)
  }
  for(const g of CHALLENGES){
    assert.ok(g.target>0 && g.sheet<=4 && g.tile<25)
    if(g.prize.kind==='item') assert.ok(ITEMS[g.prize.id])
    assert.equal(game.claimChallenge(g.id),false,g.id)
  }
})
test('real kill identity, proxy bodies and powers count only toward the appropriate hunts',()=>{
  const h=emptyHunt()
  countHunt(h,{kind:'brute',breed:'skeleton'},'head','ice','pistol')
  countHunt(h,{kind:'grunt',breed:'bones'},'core','electric','pistol','voltlance')
  countHunt(h,{kind:'wing',breed:'mothman',bug:'gorefly'},'head','fire','enemy')
  countHunt(h,{kind:'grunt',breed:'skeleton',denizen:'worm'},'core','physical','katana')
  countHunt(h,{kind:'ram',breed:'dogman'},'arm','physical','katana')
  countHunt(h,{kind:'ram'},'core','electric','katana')
  countHunt(h,{kind:'brute',guise:'skeleton'},'head','physical','pistol',undefined,'level')
  countHunt(h,{kind:'ram',hunter:true},'leg','physical','pistol',undefined,'garb')
  countHunt(h,{kind:'shooter',guise:'hexer'},'core','physical','pistol',undefined,'pet')
  assert.equal(h.witches,1)
  assert.deepEqual([h.kills,h.skeletons,h.worms,h.sidearm,h.bats,h.spiders,h.hounds,h.head,h.electric],[9,3,1,1,0,1,1,1,2])
})
test('a death can complete a hunt. Duplicate receipts and duplicate claims survive a reload',()=>{
  let saved: unknown
  const p=new Progression({ledger:{hunt:{skeletons:439}}},s=>{saved=s})
  assert.equal(pattern(p.state,'night-mantle').known,false)
  assert.ok(p.finishRun(trip('one')))
  assert.equal(p.claimChallenge('bone-road'),false)
  assert.equal(p.finishRun(trip('one')),false)
  assert.equal(p.state.ledger.hunt.skeletons,499)
  assert.ok(p.claimChallenge('cinder'))
  assert.ok(p.finishRun(trip('two',1)))
  assert.ok(p.claimChallenge('bone-road'))
  assert.ok(p.featureChallenge('bone-road'))
  const next=new Progression(saved)
  assert.equal(next.state.ledger.featured,'bone-road')
  assert.ok(pattern(next.state,'night-mantle').known)
  assert.equal(next.state.inventory.items.filter(i=>i.kind==='night-mantle'&&i.rarity==='Legendary').length,1)
  assert.equal(next.claimChallenge('bone-road'),false)
  assert.equal(next.claimChallenge('cinder'),false)
  assert.equal(next.state.vault.filter(c=>c.id==='cinderlock').length,1)
  assert.equal(next.featureChallenge('wolf'),false)
  assert.ok(next.reset())
  assert.deepEqual(next.state.ledger,new Progression().state.ledger)
  assert.equal(next.state.vault.find(c=>c.id==='cinderlock'),undefined)
})
test('counters require a campaign receipt and are bounded by kills. Invalid saved IDs never earn rank',()=>{
  const p=new Progression({ledger:{hunt:{skeletons:-1, wolves:Infinity},featured:'intruder',
    claimed:['intruder','__proto__','wolf','wolf'],orders:['toString', 'rail','rail']}})
  assert.deepEqual(p.state.ledger.hunt,emptyHunt())
  assert.deepEqual(p.state.ledger.claimed,['wolf'])
  assert.deepEqual(p.state.ledger.orders,['rail'])
  assert.equal(p.state.ledger.featured,'')
  const spoof=trip('trial')
  assert.ok(p.finishRun({...spoof, activity:undefined,run:{...spoof.run!,mode:'quick'}}))
  assert.equal(p.state.ledger.hunt.kills,0)
  assert.ok(p.finishRun({...trip('map',4),hunt:{sidearm:999,head:-9}}))
  assert.equal(p.state.ledger.hunt.sidearm,4)
  assert.equal(p.state.ledger.hunt.head,0)
})
test('a failed save pays neither the medal nor the prize, then permits a single retry',()=>{
  let blocked=true
  const p=new Progression({buildings:village},()=>{if(blocked) throw Error('full')})
  const was=p.state
  assert.throws(()=>p.claimChallenge('hearth'),/full/)
  assert.equal(was,p.state)
  blocked=false
  assert.ok(p.claimChallenge('hearth'))
  assert.equal(p.state.coins,was.coins+3)
  assert.ok(!p.claimChallenge('hearth'))
})
test('upgrading requires construction, actual claims, coins and then victories. No replay or reloading a stall',()=>{
  const p=new Progression({buildings:village,coins:100})
  assert.ok(!p.openMarket(1))
  for (const id of ['hearth','cabin','stash','forge','scribe','trade']) assert.ok(p.claimChallenge(id))
  assert.ok(!new Progression({...p.state,buildings:{}}).openMarket(1))
  assert.ok(!new Progression({...p.state,coins:17}).openMarket(1))
  assert.ok(!p.openMarket(2))
  const before=p.state.coins
  assert.ok(p.openMarket(1))
  assert.ok(!p.openMarket(1))
  assert.ok(!p.openMarket(2))
  assert.equal(marketOffers(p.state).length,2)
  assert.ok(!p.buyMarket('relic',0))
  assert.ok(p.buyMarket('rail',0))
  assert.equal(p.state.coins,before-18-22)
  const next=new Progression(p.state)
  assert.ok(sold(next.state,'rail'))
  assert.ok(!next.buyMarket('rail',0))
  assert.ok(next.finishRun(trip('refresh')))
  assert.equal(next.state.workshop.sorties,1)
  assert.ok(!next.buyMarket('rail',0))
  assert.ok(next.buyMarket('rail',1))
  assert.equal(next.state.ledger.trades,2)
  const senior=new Progression({...next.state, ledger:{...next.state.ledger,claimed:CHALLENGES.slice(0,45).map(g=>g.id)},
    coins:160,stats:{victories:4}})
  assert.ok(senior.openMarket(2))
  assert.ok(senior.openMarket(3))
  assert.equal(marketOffers(senior.state).length,4)
  assert.ok(!senior.buyMarket('relic',1))
  assert.equal(senior.state.coins,38)
  assert.ok(!senior.openMarket(4))
})

test('leaving immediately or cashing out a trial never earns a story supply medal',()=>{
  const game = new Progression()
  for (let n=0;n<3;n++) {
    const run = {time:0,kills:0,depth:0,score:0,level:1}
    assert.ok(game.finishRun({id:'idle'+n,stage:1,xp:0,outcome:'extract',run:{...run,mode:'map1'},activity:{contact:false,seconds:0}}))
    assert.ok(game.finishRun({id:'practice'+n,xp:0,outcome:'extract',run:{...run,mode:'quick',time:120}}))
  }
  assert.equal(game.state.ledger.extracts,0)
  assert.ok(!game.claimChallenge('wreath'))
  for (let i=0;i<3;i++) {
    const expedition = {...trip('earned'+i),outcome:'extract' as const,fieldGoal:true}
    assert.ok(game.finishRun(expedition))
    assert.ok(!game.finishRun(expedition))
  }
  const bank = new Progression(game.state)
  assert.equal(bank.state.ledger.extracts,3)
  assert.ok(bank.claimChallenge('wreath'))
  assert.ok(!bank.claimChallenge('wreath'))
})

test('the 500-skeleton mantle preview uses the awarded rarity at level one', () => {
  const grant = CHALLENGES.find(g => g.target === 500 && g.prize.kind === 'item' && g.prize.id === 'night-mantle')?.prize
  assert.ok(grant && grant.kind === 'item')
  assert.equal(gearGuide('night-mantle', grant.rarity), 'Nightglass · +20 HP · +4% faster powers')
  assert.equal(gearGuide('night-mantle'), 'Nightglass · +9 HP · +2% faster powers')
})
