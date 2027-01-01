import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Progression } from '../src/progression.ts'
import { boarding, canPatrol, crossed, drift, launch, floodOpen, moves } from '../src/nestFlood.ts'
import { overBrook, nestX, nestZ } from '../src/aeriePatrol.ts'
import { MILL, PLOTS } from '../src/campLayout.ts'

const win={ trips:2, time:350, kills:40, signals:3, level:4 }
const routes=['DRcDfDDD','aDDRddDhDD','bbDLdDDgDULdDD']
function watch(water?:unknown, letters:unknown={18:'read',19:'read',20:'read'}) {
  return new Progression({memories:['a4-won'],campaign:{voyage:'aerie',
    log:{pages:[],aerie:[win,win,win],care:3,firewatch:3,mounted:true,letters,water}}})
}
test('High Water waits for the last seal, verifies each rescue and retains only faster crossings',()=>{
  const locked=watch({routes,patrol:true},{18:'read',19:'read',20:'sealed'})
  assert.equal(floodOpen(locked.state.campaign),false)
  assert.equal(locked.state.campaign.log?.water,undefined)
  assert.equal(locked.ferryHome(0,routes[0]),false)
  assert.equal(locked.openLetter(20),true)
  const p=new Progression(locked.state)
  assert.ok(boarding(p.state.campaign,0))
  assert.equal(p.ferryHome(1,routes[1]),false)
  assert.ok(p.ferryHome(0,'ab'+routes[0]))
  assert.ok(p.ferryHome(0,routes[0]))
  assert.equal(p.ferryHome(0,'ab'+routes[0]),false)
  assert.ok(p.ferryHome(1,routes[1]))
  assert.equal(p.brookPatrol(true),false)
  assert.ok(p.ferryHome(2,routes[2]))
  assert.equal(p.ferryHome(2,routes[2]),false)
  assert.ok(canPatrol(p.state.campaign))
  assert.equal(p.state.campaign.log?.water?.patrol,undefined)
  assert.ok(p.brookPatrol(true))
  const reload=new Progression(p.state)
  assert.deepEqual(reload.state.campaign.log?.water,{routes,patrol:true})
  assert.ok(reload.brookPatrol(false))
  assert.equal(reload.state.campaign.log?.mounted,true)
})
test('Timber carries its rider, linked ropes countershift and invalid routes lose later rewards',()=>{
  const first=drift(0,launch(0),'D')!
  assert.equal(drift(0,first,'L'),undefined)
  assert.equal(drift(0,first,'a')?.x,0)
  assert.equal(first.x,1)
  const mill=launch(2)
  assert.deepEqual(drift(2,mill,'d')?.tide,[0,1,1,1])
  assert.equal(drift(2,mill,'f'),undefined)
  assert.deepEqual(mill.tide,[0,0,2,1])
  for (const bad of [null,'','D','z',routes[1]+'U','ab'.repeat(65)+routes[1]]) {
    assert.equal(crossed(1,bad),false)
    const p=watch({routes:[routes[0],bad,routes[2]],patrol:true})
    assert.deepEqual(p.state.campaign.log?.water,{routes:[routes[0]]})
  }
})
test('A rejected landing can be retried and a nested write cannot unlock the next shore',()=>{
  let reject=true
  const p=new Progression(watch().state,()=>{
    assert.equal(p.ferryHome(1,routes[1]),false)
    if (reject) throw Error('full')
  })
  assert.throws(()=>p.ferryHome(0,routes[0]),/full/)
  assert.equal(p.state.campaign.log?.water,undefined)
  reject=false
  assert.ok(p.ferryHome(0,routes[0]))
})
test('Kindle returns to the nest, turns before the wheel and clears each rotated building',()=>{
  const point=new Vector3()
  for(let n=0;n<=200;n++) {
    overBrook(point,n/200)
    if (!n || n===200) assert.ok(Math.hypot(point.x-nestX,point.z-nestZ)<1e-6)
    assert.ok(point.x<MILL.x-1.35)
    for(const [name,p] of Object.entries(PLOTS)){
      const dx=point.x-p.x,dz=point.z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle)
      assert.ok(Math.abs(dx*c-dz*s)>p.width/2 || Math.abs(dx*s+dz*c)>p.depth/2,name)
    }
  }
})

test('Advertised par is achievable and optimal for every rescue',()=>{
  for (const [index,answer] of routes.entries()) {
    const queue=[{s:launch(index),cost:0}]
    const visited=new Set<string>()
    let fewest=Infinity
    for (const {s,cost} of queue) {
      if (s.y===4) { fewest=cost; break }
      for(const cmd of moves){
        const t=drift(index,s,cmd)
        if (!t) continue
        const key=[t.x,t.y,t.safe,...t.tide].join('.')
        if (visited.has(key)) continue
        visited.add(key)
        queue.push({s:t,cost:cost+1})
      }
    }
    assert.equal(fewest,answer.length)
  }
})
