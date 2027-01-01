import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, CHALLENGES, Progression, type RunResult } from '../src/progression.ts'
import { folios, stars, starReceipt } from '../src/stars.ts'
import { journalText } from '../src/fieldJournal.ts'
import { emptyHunt } from '../src/huntLedger.ts'
import { rewardsSince } from '../src/story.ts'
import { openingRank, discoveryRank } from '../src/etching.ts'

const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b])=>[id,b.phases.length]))
const trial = (id:string):RunResult => ({id,stage:1,xp:22,outcome:'victory',activity:{seconds:240,contact:true},
  run:{mode:'map1',time:240,depth:3,kills:112,level:10,score:400},hunt:{...emptyHunt(),skeletons:10,spiders:1}})
const rich = {unlockedStage:4,threat:[1,1,1,1],buildings,ledger:{claimed:CHALLENGES.map(g=>g.id)}}

test('ledger honours old records and pays once per family, medal, pair and victory',()=>{
  const p=new Progression({ledger:{hunt:{wolves:20},claimed:['eye','green-glass','eye','nope']}})
  assert.equal(stars(p.state).balance,6)
  const before=p.state
  assert.ok(p.finishRun(trial('a')))
  assert.equal(stars(p.state).balance,26)
  assert.equal(rewardsSince(before,p.state).find(r=>r.key==='star-gem')?.amount,20)
  assert.ok(!p.finishRun(trial('a')))
  const next=new Progression(p.state)
  assert.equal(starReceipt(p.state,next.state),undefined)
  assert.ok(next.finishRun(trial('b')))
  assert.equal(stars(next.state).balance,29)
  assert.equal(stars(new Progression(next.state).state).balance,29)
  assert.equal(stars(next.state).codex,3)
  assert.match(journalText('Codex',next),/Weavers/)
  assert.equal((journalText('Codex',next).match(/class="beast-ink"/g)??[]).length,4)
  assert.equal(new Set(folios.map(f=>f[0])).size,19)
})

test('the first purchase needs both wardens, finished houses and earned currency',()=>{
  for(const s of [{...rich,threat:[1,0,0,0]}, {...rich,buildings:{...buildings,shop:1}},
      {...rich,buildings:{...buildings,questboard:1}}, {unlockedStage:3,buildings,threat:[1,1,0,0]}]){
    const p=new Progression(s)
    const before=p.state
    assert.ok(!p.buyStar('cold-front'))
    assert.equal(p.state,before)
  }
  const p=new Progression({unlockedStage:3,buildings,threat:[1,1,0,0],
    ledger:{hunt:Object.fromEntries(folios.slice(0,7).map(([k])=>[k,1])),claimed:CHALLENGES.slice(0,10).map(g=>g.id)}})
  assert.equal(stars(p.state).balance,56)
  assert.ok(p.buyStar('cold-front'))
  assert.equal(stars(p.state).balance,0)
  assert.ok(!p.buyStar('pyre'))
})

test('a purchased card keeps etching and level and never creates two copies or double charges',()=>{
  const p=new Progression({...rich,vault:[{id:'cold-front',rarity:'Epic',level:3,mod:'mend'}]})
  const start=stars(p.state).balance
  assert.ok(!p.buyStar('toString'))
  assert.ok(p.buyStar('cold-front'))
  const next=new Progression(p.state)
  assert.ok(!next.buyStar('cold-front'))
  assert.equal(stars(next.state).balance,start-56)
  const entries=next.state.vault.filter(c=>c.id==='cold-front')
  assert.deepEqual(entries,[{id:'cold-front',rarity:'Mythical',level:3,mod:'mend'}])
  assert.equal(openingRank(entries[0].id,discoveryRank(entries[0].rarity),entries[0].level!,[]),5)
  assert.ok(!new Progression({...rich,vault:[{id:'pyre',rarity:'Mythical',level:2}]}).buyStar('pyre'))
})

test('ascending requires the same item and expected grade, and preserves its build',()=>{
  const p=new Progression(rich)
  const start=stars(p.state).balance
  assert.ok(p.buyStar('night-bands'))
  const item=p.state.inventory.items.find(i=>i.kind==='night-bands')!
  assert.ok(item.protected)
  assert.ok(!p.raiseStar('wrong','Legendary'))
  assert.ok(!p.raiseStar(item.id,'Relic'))
  assert.ok(p.raiseStar(item.id,'Legendary'))
  const next=new Progression(p.state)
  assert.ok(!next.raiseStar(item.id,'Legendary'))
  assert.ok(next.raiseStar(item.id,'Relic'))
  assert.deepEqual(next.state.inventory.items.find(i=>i.id===item.id),{...item,rarity:'Mythical'})
  assert.equal(stars(next.state).balance,start-58-18-26)
  assert.ok(!next.buyStar('night-bands'))
  assert.ok(next.reset())
  assert.equal(stars(next.state).balance,0)
  assert.deepEqual(next.state.constellation.orders,[])
})
test('save rejection leaves both sides of a gem transaction untouched',()=>{
  const p=new Progression(rich,()=>{throw Error('storage')})
  const before=p.state
  assert.throws(()=>p.buyStar('pyre'),/storage/)
  assert.equal(p.state,before)
})
