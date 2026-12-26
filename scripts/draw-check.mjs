// Controlled draw-only checks. No win claims or player profiles.
import assert from 'node:assert/strict'
import {CombatSim} from '../src/combat.ts'
import {Progression} from '../src/progression.ts'
import {heroKit} from '../src/heroKit.ts'
import {CALLINGS,callingCards} from '../src/callings.ts'
for(const wide of [false,true]){
 const fixture=new Progression()
 fixture.findBlade()
 const kit=heroKit(fixture)
 let n=0,mirrors=0,forced=0,missing=0,banned=0,gaps=0
 const found=new Set()
 for(const {id} of CALLINGS)for(let seed=1;seed<=30;seed++){
  const s=new CombatSim({...kit,skills:wide?['quickening','wide-draw']:[],countercall:true,route:true,stage:1,seed})
  s.calling=id
  const allowed=callingCards(id).map(v=>v.id)
  if(seed<=10)s.banished.add(allowed[seed%3])
  for(let level=16;level<=30;level++){
    s.level=level;s.status='cards';s.drawCards()
    const ids=s.cardChoices.map(o=>o.id)
    assert.equal(new Set(ids).size,ids.length)
    assert.equal(ids.length,wide?4:3)
    const matching=ids.filter(k=>allowed.includes(k))
    for(const k of matching){
      found.add(k)
      if(s.banished.has(k))banned++
    }
    if((level-16)%3===0){forced++;if(!matching.length)missing++}
    if(level%5===0){
      const ok=s.flipFourth()
      if(!ok){gaps++;continue}
      const next=s.cardChoices.map(o=>o.id)
      assert.equal(new Set(next).size,ids.length)
      assert.notEqual(ids.at(-1),next.at(-1))
      assert.deepEqual(ids.slice(0,-1),next.slice(0,-1))
      assert(s.flipFourth())
      assert.deepEqual(s.cardChoices.map(o=>o.id),ids)
      mirrors++
    }
    n++
  }
 }
 console.log(JSON.stringify({wide,n,mirrors,forced,missing,banned,gaps,types:found.size}))
 assert.equal(n,3150)
 assert.equal(forced,1050)
 assert.equal(found.size,21)
 assert.equal(missing+banned+gaps,0)
}
