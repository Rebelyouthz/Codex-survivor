import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent, type Enemy } from '../src/combat.ts'
import { WeaverPose, Weavers } from '../src/weaver.ts'
import { WeaverGait } from '../src/weaverGait.ts'
import * as forms from '../src/weaverModels.ts'
import type { FallenActor } from '../src/foes.ts'

const strike = (add:Partial<CombatEvent>) => ({
  type:'hit', weapon:'rifle', element:'physical', power:18, zone:'core',
  dx:0, dy:1, eccentricity:1, targetGeneration:1, responseVariant:0, ...add,
} as CombatEvent)

test('a sever carries the delivery and response of the projectile that actually hit the leg',()=>{
  const sim=new CombatSim({seed:16})
  sim['spawnEnemy']('ram',4,-Math.PI/2)
  const e=sim.enemies.find(t=>t.active)!
  Object.assign(e,{guise:undefined,health:500,maxHealth:500})
  sim['hit'](e,15,'shotgun','physical',0,-1,'leg','shotgun',
    {rank:6,spiderLeg:3,pelletTravel:7,priorPasses:2})
  const hit=sim.events.find(v=>v.type==='hit')!
  const cut=sim.events.find(v=>v.type==='sever')!
  assert.equal(cut.spiderLeg,3)
  assert.equal(cut.rank,6)
  assert.equal(cut.pelletTravel,7)
  assert.equal(cut.priorPasses,2)
  assert.ok(cut.responseVariant!==undefined)
  assert.equal(cut.responseVariant,hit.responseVariant)
  assert.equal(cut.round,hit.round)
})

for (const heavy of [false,true]) {
  const name=heavy?'Gravebinder':'Weaver'
  const unit=()=>({generation:1,kind:heavy?'brute':'ram',x:0,y:0,z:0,radius:.72,flash:0} as Enemy)
  test(name+' retains a moving chest and signed torque through an opposite-side hit and a lethal hit-stop',()=>{
    const p=new WeaverPose(1,heavy), e=unit()
    p.live(e,0,0)
    p.hit(strike({weapon:'shotgun',pelletTravel:1}))
    p.live(e,0,.065)
    const snapshot=p.joints.map(m=>m.clone())
    p.hit(strike({weapon:'katana',bladeCut:'rising',eccentricity:-1}))
    p.live(e,0,0)
    assert.deepEqual(p.joints,snapshot)
    p.pressure(strike({weapon:'katana',bladeCut:'rising',eccentricity:-1}))
    const body={age:0,size:1.91*e.radius,x:0,y:0,z:0,life:2,pose:'fall'} as FallenActor
    p.fall(body)
    for (const [i,m] of p.joints.entries()) for(const [j,x] of m.elements.entries()) {
      assert.ok(Math.abs(x-snapshot[i].elements[j])<1e-8,'jump at joint '+i)
    }
  })
  test(name+' redistributes support between front and rear and keeps a distinct grounded end pose',()=>{
    const pitch=(missingLegs:number)=>{
      const p=new WeaverPose(1,heavy), e=unit()
      p.live(e,0,0)
      e.missingLegs=missingLegs
      for(let f=0;f<18;f++)p.live(e,0,1/60)
      return p.gait.pitch
    }
    assert.ok(pitch(0x11)>.1)
    assert.ok(pitch(0x88)<-.1)
    const rest=(delta:Partial<CombatEvent>)=>{
      const p=new WeaverPose(1,heavy), e=unit()
      p.live(e,0,0)
      p.pressure(strike(delta))
      p.fall({age:1.35,size:1,x:0,y:0,z:0,life:1,pose:'fall'} as FallenActor)
      const positions:number[]=[]
      for(let i=0;i<8;i++){
        const leg=WeaverGait.rest.legs[i], a=p.joints[i*2+10], b=p.joints[i*2+11]
        const knee=leg.knee.clone().applyMatrix4(a)
        const foot=leg.foot.clone().applyMatrix4(b)
        assert.ok(knee.distanceTo(leg.knee.clone().applyMatrix4(b))<1e-7)
        assert.ok(Math.abs(knee.distanceTo(foot)-leg.lower)<1e-7)
        assert.ok(foot.y>=-1e-8 && knee.y>=-1e-8)
        positions.push(Math.round(100*foot.x),Math.round(100*foot.z))
      }
      return positions.join(',')
    }
    const contacts:Partial<CombatEvent>[]=[{weapon:'longbow'},{weapon:'shotgun',pelletTravel:1},
      {weapon:'katana',bladeCut:'plunge'},{powerId:'lightning',element:'electric'},{powerId:'aura',edge:'ring'}]
    assert.equal(new Set(contacts.map(rest)).size,contacts.length)
    for (const e of contacts) assert.equal(new Set([0,1,2,3,4].map(responseVariant=>rest({...e,responseVariant}))).size,5)
  })
  test(name+' releases a limb along a weapon-specific arc independent of a borrowed manual',t=>{
    const v=new Weavers(1,forms)
    t.after(()=>{ v.pieces.dispose(); v.batch.dispose(); v.heavies.dispose() })
    const p=new WeaverPose(1,heavy)
    p.live(unit(),0,0)
    const trajectory=(delta:Partial<CombatEvent>)=>{
      v.pieces.clear()
      v.pieces.release((heavy?v.heavies:v.batch).mesh,p.joints,strike({spiderLeg:2,...delta}))
      const limb=v.pieces.root.children.find(m=>m.visible)!
      for (let frame=0;frame<6;frame++)v.pieces.step(1/60)
      return [...limb.position.toArray(),...limb.quaternion.toArray()].map(x=>Math.round(x*1000))
    }
    const ring={edge:'ring',powerId:'aura'} as const
    assert.deepEqual(trajectory({...ring,weapon:'katana'}),trajectory({...ring,weapon:'shotgun'}))
    assert.ok(trajectory({weapon:'katana',bladeCut:'rising'})[1]>trajectory({...ring})[1])
    assert.notDeepEqual(trajectory({weapon:'shotgun',pelletTravel:1}),trajectory({weapon:'shotgun',pelletTravel:8}))
    assert.notDeepEqual(trajectory({rank:8}),trajectory({rank:1}))
    assert.notDeepEqual(trajectory({priorPasses:2}),trajectory({priorPasses:0}))
    assert.notDeepEqual(trajectory({round:'hollow'}),trajectory({round:'armor'}))
  })
}
