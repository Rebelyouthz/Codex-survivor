import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { Burrow, type Denizen } from '../src/burrow.ts'
import type { CombatEvent, Enemy } from '../src/combat.ts'
import { bindDenizen, DenizenRig } from '../src/denizenRig.ts'

const forms = ['worm','scarab','snake'] as const
function scene(id: Denizen) {
  const bytes = readFileSync(new URL('../public/media/wild-'+id+'.glb',import.meta.url))
  const n = bytes.readUInt32LE(12), file = JSON.parse(bytes.subarray(20,20+n).toString())
  const a = file.accessors[file.meshes[0].primitives[0].attributes.POSITION]
  const offset = 28+n+(file.bufferViews[a.bufferView].byteOffset??0)+(a.byteOffset??0)
  const pos = new Float32Array(bytes.buffer,bytes.byteOffset+offset,3*a.count)
  const geo = new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3))
  const body = bindDenizen(id,geo,new T.MeshStandardMaterial())
  const rig = new DenizenRig()
  rig['body'] = body
  rig['loading'] = id
  rig.root.add(body)
  const hunt = new Burrow()
  hunt.age = 2
  const enemy = { id:3, generation:2, denizen:id, x:1, y:4, z:0, telegraph:0, flash:0 } as Enemy
  rig.live(enemy,hunt)
  const hit:CombatEvent = {
    type:'hit',denizen:id,targetId:3,targetGeneration:2,power:25,
    x:1,y:4,z:1,dx:1,dy:0,zone:'head',weapon:'pistol',element:'physical',
  }
  return { rig, body, hit, hunt, enemy }
}

test('A held worm falls from Liv’s last sampled pose. A first-tick kill never inherits that transform',()=>{
  const {rig,body,hit} = scene('worm')
  const pos = new T.Vector3(-3,1.15,10)
  const rot = new T.Quaternion().setFromEuler(new T.Euler(.41,-.86,.125))
  body.position.copy(pos)
  body.quaternion.copy(rot)
  body.scale.setScalar(1.6)
  body.skeleton.bones[3].rotation.x = .27
  const neck = body.skeleton.bones[3].quaternion.clone()
  rig.hit({...hit,type:'kill',source:'counter'},true)
  rig.begin(0)
  assert.ok(body.position.distanceTo(pos)<1e-6)
  assert.ok(body.quaternion.angleTo(rot)<1e-6)
  assert.equal(body.scale.x,1.6)
  assert.ok(body.skeleton.bones[3].quaternion.angleTo(neck)<1e-6)
  rig.begin(.18)
  assert.ok(body.position.y>.8)
  rig.begin(.88)
  assert.ok(body.position.x > pos.x && body.position.x < pos.x+.38)
  rig.begin(1.6)
  assert.equal(body.visible,false)
  rig.hit({...hit,type:'kill',targetGeneration:3},true)
  rig.begin(0)
  assert.equal(body.position.x,hit.x)
  assert.equal(body.position.z,hit.y)
})

test('All three bodies keep entry and exit marks on their skin, widen clustered marks and wash on reuse',()=>{
  for(const id of forms) {
    const {rig,body,hit,hunt,enemy} = scene(id)
    const color = body.geometry.getAttribute('color')
    const ink = () => {
      let n=0
      for (const v of color.array) n+=255-v
      return n
    }
    rig.hit({...hit,woundId:1,grouping:1},false,1)
    const entry = ink()
    assert.ok(entry>0)
    rig.hit({...hit,woundId:1,grouping:2,perforated:true},false,1)
    const through = ink()
    assert.ok(through>entry)
    rig.hit({...hit,woundId:1,grouping:4,perforated:true},false,1)
    const repeated = ink()
    assert.ok(repeated>through)
    rig.begin(.07)
    rig.live(enemy,hunt)
    assert.equal(ink(),repeated)
    enemy.generation++
    rig.live(enemy,hunt)
    assert.equal(ink(),0)
    assert.equal(rig.root.children.length,1)
  }
})

test('Fire, voltage and blade hits change the recovery. Cold locks every joint',()=>{
  for (const id of forms) {
    const samples = new Set<string>()
    for(const element of ['fire','electric','ice','poison','physical'] as const) {
      const {rig,body,hit} = scene(id)
      const neck=body.skeleton.bones.at(-1)!
      const start=neck.quaternion.clone()
      rig.hit({...hit,type:'kill',weapon:'katana',element},true)
      rig.begin(.39)
      samples.add(neck.quaternion.toArray().map(n=>n.toFixed(5)).join(' '))
      if(element==='ice') assert.ok(neck.quaternion.angleTo(start)<1e-6)
      const qa=neck.quaternion.clone()
      rig.begin(.1)
      if(element!=='ice') assert.ok(neck.quaternion.angleTo(qa)>.001,id)
    }
    assert.equal(samples.size,5,id)
  }
})

test('Pellet travel and prior penetrations damp the throw. Frame subdivision leaves the landing unchanged',()=>{
  function arc(frames:number, distance:number, passes:number) {
    const {rig,body,hit}=scene('scarab')
    rig.hit({...hit,type:'kill',weapon:'shotgun',pelletTravel:distance,priorPasses:passes},true)
    for (let i=0;i<frames;i++) rig.begin(.85/frames)
    return body
  }
  const close=arc(51,.8,0), far=arc(51,11,0), spent=arc(51,11,2), hitch=arc(1,.8,0)
  assert.ok(close.position.x>far.position.x && far.position.x>spent.position.x)
  assert.ok(close.position.distanceTo(hitch.position)<1e-6)
  assert.ok(close.quaternion.angleTo(hitch.quaternion)<1e-6)
  assert.ok(new T.Vector3(0,1,0).applyQuaternion(close.quaternion).y<-.95)
})

test('Both left and right falls come to rest at the ground before burial, including the cobra hood',()=>{
  const p = new T.Vector3()
  for (const id of forms) for (const dx of [-1,1]) {
    const {rig,body,hit} = scene(id)
    rig.hit({...hit,dx,type:'kill'},true)
    rig.begin(1.25)
    body.updateMatrixWorld(true)
    const pos = body.geometry.getAttribute('position')
    let low=Infinity, under=0, head=Infinity
    for (let i=0;i<pos.count;i++) {
      p.fromBufferAttribute(pos,i)
      body.applyBoneTransform(i,p).applyMatrix4(body.matrixWorld)
      low=Math.min(low,p.y)
      if (p.y<-.05) under++
      if (pos.getY(i)>.3) head=Math.min(head,p.y)
    }
    assert.ok(Math.abs(low)<.065 && under<.03*pos.count,id)
    if(id==='snake')assert.ok(head<.1)
  }
})

test('Non-lethal impacts spring back to the same gait after a direction-sensitive flinch',()=>{
  for (const id of forms) {
    const {rig,body,hit,hunt,enemy}=scene(id)
    const bone=body.skeleton.bones.at(-1)!
    const idle=bone.quaternion.clone()
    const sample=(dx:number)=>{
      rig.hit({...hit,dx,weapon:'rifle',woundId:1},false)
      rig.begin(.058)
      rig.live(enemy,hunt)
      const strike=bone.quaternion.clone()
      rig.begin(.46)
      rig.live(enemy,hunt)
      assert.ok(idle.angleTo(bone.quaternion)<1e-6,id)
      return strike
    }
    const a=sample(1)
    assert.ok(a.angleTo(idle)>.01,id)
    assert.ok(a.angleTo(sample(-1))>.02,id)
  }
})

test('Entry, exit and lethal jaw contacts use the posed surface without moving the simulation event',()=>{
  const {rig,body,hit}=scene('worm')
  const e={...hit,perforated:true,woundId:3}
  const entry=rig.hit(e,false,1)
  assert.ok(entry.exitX !== undefined && entry.exitX > entry.x)
  assert.deepEqual(e,{...hit,perforated:true,woundId:3})
  const paired=rig.hit({...e,type:'kill'},true,1)
  assert.equal(paired.x,entry.x)
  assert.equal(paired.exitX,undefined)
  const next=scene('worm')
  next.body.position.set(-7,1.43,6)
  next.body.rotation.set(.03,1.6,.03)
  const shot=next.rig.hit({...hit,type:'kill',source:'counter'},true,1)
  assert.ok(shot.z>1.55 && shot.x < -5.85 && shot.y > 5.2)
  assert.equal(shot.exitX,undefined)
  assert.equal(body.visible,true)
})

test('all burrowers carry five distinct responses through their live joints and fatal trajectory',()=>{
  for(const id of forms) {
    const alive = new Set(), fallen = new Set()
    for(let responseVariant=0;responseVariant<5;responseVariant++) {
      const {rig,body,hit,hunt,enemy} = scene(id)
      const blow = {...hit,responseVariant}
      rig.hit(blow,false,0)
      for(let i=0;i<6;i++){rig.begin(1/60); rig.live(enemy,hunt)}
      const joints = ()=>body.skeleton.bones.flatMap(b=>b.quaternion.toArray())
      const live = joints()
      assert.ok(live.every(Number.isFinite))
      alive.add(live.map(n=>n.toFixed(3)).join(','))
      rig.hit({...blow,type:'kill'},true,0)
      for(let i=0;i<13;i++) rig.begin(1/60)
      const down = [...body.position.toArray(),...joints()]
      assert.ok(down.every(Number.isFinite))
      fallen.add(down.map(n=>n.toFixed(3)).join(','))
      rig.dispose()
    }
    assert.equal(alive.size,5,id)
    assert.equal(fallen.size,5,id)
  }
})

test('a late poison collapse retains the real mark without repainting a shot in the centre', () => {
  for (const id of forms) {
    const {rig, body, hit}=scene(id)
    const mark={...hit, element:'poison' as const, weapon:'viper' as const, source:'viper'}
    rig.hit(mark,false,1)
    rig.begin(.13)
    const ink=body.geometry.getAttribute('color')
    const before=ink.array.slice()
    rig.hit({...mark,type:'kill',lingering:true,zone:'core',dx:0},true,1)
    assert.ok(ink.array.every((n,i)=>n===before[i]),id)
    rig.dispose()
  }
})

test('the actual chains catch an open barb and release electric ammunition earlier than lightning',()=>{
  for(const type of forms) {
    const sample=(patch:Partial<CombatEvent>)=>{
      const {rig,body,hit,enemy,hunt}=scene(type)
      const shot={...hit,responseVariant:1,...patch}
      const joint=body.skeleton.bones.at(-1)!
      rig.hit(shot,false)
      rig.begin(.088)
      rig.live(enemy,hunt)
      const live=joint.quaternion.clone()
      rig.hit({...shot,type:'kill'},true)
      rig.begin(.28)
      return {live,dead:joint.quaternion.clone(),light:body.material.emissiveIntensity}
    }
    const spear:Partial<CombatEvent>={weapon:'thornjack',source:'thornjack'}
    const pin=sample(spear),catching=sample({...spear,openedPayload:true})
    assert.ok(pin.live.angleTo(catching.live)>.001,type)
    assert.ok(pin.dead.angleTo(catching.dead)>.001,type)
    const arc=sample({element:'electric',powerId:'lightning'})
    const round=sample({element:'electric',source:'pistol',round:'electric'})
    assert.ok(round.light<.01 && arc.light>.1)
    assert.ok(round.dead.angleTo(arc.dead)>.001)
  }
})
