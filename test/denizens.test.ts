import { plumeContact } from '../src/woundTrack.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { bindDenizen, poseDenizen } from '../src/denizenRig.ts'
import { denizens, type Denizen } from '../src/burrow.ts'
import { CombatSim } from '../src/combat.ts'

function game(stage=1) {
  return new CombatSim({ seed: 94, stage, route: true, profileLevel: 3, expedition: true })
}
const forms = ['snake','scarab','worm'] as const
function attack(type: Denizen, jump=false, dodge=false) {
  const sim=game()
  const b=sim.burrow
  sim['spawnEnemy']('grunt', 6)
  const foe=sim['activeEnemies'][0]
  b.wake(foe,type,1)
  Object.assign(foe,{x:0,y:0,attackTimer:0})
  const p=sim.player
  Object.assign(p,{x:0,y:denizens[type].reach-.25})
  const impacts=[]
  for(let i=0;i<94;i++){
    if(i===2 && dodge) p.x=5
    if(jump)p.z=1.1
    if(b.step(foe,p,1,39))impacts.push(i)
  }
  return {impacts,y:foe.y}
}
test('Distinct committed windups, dodge or vault out, at most one hit per attack',()=>{
  const distinct=new Set()
  for (const id of forms) {
    const {impacts,y}=attack(id)
    assert.equal(impacts.length,1,id)
    assert.ok(impacts[0]>=denizens[id].wind*60)
    // The beetle charges and the new jaw physically crosses the tell.
    assert.equal(y>1, id!=='snake')
    distinct.add(impacts[0])
    assert.deepEqual(attack(id,true).impacts,[])
    assert.deepEqual(attack(id,false,true).impacts,[])
  }
  assert.equal(distinct.size,3)
})

test('Unseen worms cannot bite. Surfacing, freezing, killing and reusing a pool slot all clear the previous attack',()=>{
  const sim=game(), b=sim.burrow
  assert.ok(!b.eligible(1,92*60))
  sim.tick=93*60
  sim['spawnTimer']=2
  const p=sim.player
  assert.ok(!b.dive(p,sim.tick,36,()=>false))
  assert.ok(b.dive(p,sim.tick,36))
  for(let i=0;i<60;i++) {
    sim['updatePacing']()
    sim['updateEnemies']()
    assert.equal(b.foe,undefined)
    assert.equal(sim['activeEnemies'].length,0)
    sim.tick++
  }
  sim['updatePacing']()
  const e=sim['activeEnemies'][0]
  assert.equal(e.denizen,'worm')
  assert.equal(b.waiting,false)
  assert.equal(e.x,b.x)
  assert.equal(e.y,b.y)
  e.held=.4
  b.strike=.6
  sim['updateEnemies']()
  assert.equal(b.strike,0)
  sim['hit'](e,999,'shotgun','physical',1,0,'core','shotgun')
  assert.equal(b.foe,undefined)
  assert.ok(sim.events.some(event=>event.type==='kill'&&event.denizen==='worm'))
  assert.ok(!b.eligible(1,sim.tick+45*60))
  sim['spawnEnemy']('grunt',4)
  assert.equal(sim['activeEnemies'][0],e)
  assert.equal(e.denizen,undefined)
})
test('All three shipped geometries have normalized skin weights, finite joint poses and a single surface',()=>{
  for(const id of forms) {
    const bytes=readFileSync(new URL('../public/media/wild-'+id+'.glb',import.meta.url))
    const n=bytes.readUInt32LE(12), file=JSON.parse(bytes.subarray(20,20+n).toString())
    assert.equal(file.meshes.length,1)
    assert.equal(file.meshes[0].primitives.length,1)
    const a=file.accessors[file.meshes[0].primitives[0].attributes.POSITION]
    const view=file.bufferViews[a.bufferView]
    const offset=28+n+(view.byteOffset??0)+(a.byteOffset??0)
    const pos=new Float32Array(bytes.buffer,bytes.byteOffset+offset,3*a.count)
    const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3))
    const body=bindDenizen(id,geo,new T.MeshStandardMaterial())
    const skin=geo.getAttribute('skinWeight').array
    const ix=geo.getAttribute('skinIndex').array
    for(let k=0;k<skin.length;k+=4){
      assert.ok(Math.abs(skin[k]+skin[k+1]+skin[k+2]+skin[k+3]-1)<.00001)
      assert.ok(Math.max(ix[k],ix[k+1],ix[k+2],ix[k+3])<body.skeleton.bones.length)
    }
    for (const t of [0,.5,1]){
      poseDenizen(body,id,2,3,t,1-t,.16,t)
      body.updateMatrixWorld(true)
      body.skeleton.update()
      assert.ok(body.skeleton.boneMatrices!.every(Number.isFinite))
    }
  }
})


test('an exit plume stops at cover, misses the shooter side and only transfers to the nearest body', () => {
  const sim=game()
  for(const [x,y] of [[.22,0],[1.6,0],[-.3,0],[.9,1.3],[1.3,.1]]){
    sim['spawnEnemy']('grunt',4)
    Object.assign(sim['activeEnemies'].at(-1)!,{x,y,guise:'acolyte'})
  }
  const foes=sim['activeEnemies']
  assert.equal(plumeContact(foes,foes[0].id,0,0,.95,1,0,2),foes[4])
  assert.equal(plumeContact(foes,foes[0].id,0,0,.95,1,0,1.1),undefined)
  assert.equal(plumeContact(foes,foes[0].id,0,0,3,1,0,2),undefined)
})
