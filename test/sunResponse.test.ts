import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Raycaster, Scene, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { CombatEvent } from '../src/combat.ts'
import { bodyFor, guardians, roles, SunBody, type Part, type SunEnemy } from '../src/sunBody.ts'
import { sunKit, sunPayload } from '../src/sunCombat.ts'
import { contact } from '../src/sunMotion.ts'
import { SunReactions } from '../src/sunReactions.ts'
import { SunResponse } from '../src/sunResponse.ts'

const raw = new Uint8Array(readFileSync('public/media/sun-reactions.bin')).buffer
const hit: CombatEvent = {
  weapon:'pistol', type:'hit', element:'physical', source:'pistol', zone:'core',
  power:24, trauma:.22, dx:0, dy:-1, x:0, y:0, z:1, responseVariant:0,
}
async function load(t: TestContext, unit: SunEnemy) {
  const globals = globalThis as Record<string,unknown>
  for (const [k,v] of Object.entries({self:globalThis,createImageBitmap:async()=>({})})) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
  const id = bodyFor(unit)
  const data = readFileSync('public/media/sun-'+id+'.small.glb')
  const asset = await new GLTFLoader().parseAsync(new Uint8Array(data).buffer,'')
  return Object.assign(asset,{reactions:new SunReactions(id,asset.scene,raw)})
}

test('muzzle gates open on the same side of each threshold as the temple loadout',()=>{
  for (const starter of ['sunjaw','thornjack'] as const) {
    const kit = sunKit({starter})
    const boundary = starter === 'sunjaw' ? 2.82 : 5.42
    const a = boundary-.001, b = boundary+.001
    assert.notEqual(sunPayload(starter,a),sunPayload(starter,b))
    assert.equal(sunPayload(starter,a),kit.damage(true,0,a,.01)>kit.damage(true,0,b,.01))
  }
})

test('fixed imported poses still separate projectile, limb, rank, load and charge on hit and collapse',async t=>{
  const asset = await load(t,'warden')
  const body = new SunBody(asset,'warden')
  t.after(()=>body.dispose())
  const get = (name:string)=>body.mesh.skeleton.bones.find(b=>b.name.endsWith(name))!
  const joints = ['LeftHand','RightHand','LeftLeg','RightLeg','Head'].map(get)
  for (const dying of [false,true]) {
    const move = dying ? 'Fall' : 'Hit'
    body.play(move,dying ? 1.7 : .46,0,hit)
    body.update(.075)
    const sample = (change: Partial<CombatEvent>, part: Part = 'body')=>{
      const response = new SunResponse('warden',get)
      response.begin({...hit,...change},part,Math.PI,dying)
      const points: number[] = []
      for (const dt of [.048,.044,.055]) {
        response.pose(dt,move,.08,1)
        for (const joint of joints) points.push(...joint.getWorldPosition(new Vector3()).toArray())
        response.reset()
      }
      return points.map(v=>Math.round(v*1000)).join(',')
    }
    const shots: Partial<CombatEvent>[] = [
      {},{round:'dumdum'},{round:'hollow'},{round:'armor'},{priorPasses:2},
      {primed:true},{rank:8},{power:51,trauma:.55},
      {round:'electric',element:'electric'},{source:'round-arc',element:'electric'},
      {element:'fire'},{element:'ice'},{element:'poison'},
      {weapon:'shotgun',source:'shotgun',pelletTravel:1},
      {weapon:'shotgun',source:'shotgun',pelletTravel:9},
      {weapon:'thornjack',source:'thornjack',openedPayload:true},
      {weapon:'thornjack',source:'thornjack',openedPayload:false},
      {weapon:'katana',source:'katana',bladeStep:5},{weapon:'katana',source:'launch',bladeStep:3},
      {source:'pet'},
    ]
    assert.equal(new Set(shots.map(e=>sample(e))).size,shots.length,move)
    const parts: Part[] = ['left','right','legL','legR','head','body']
    assert.equal(new Set(parts.map(part=>sample({},part))).size,parts.length)
    assert.equal(new Set([0,1,2,3,4].map(responseVariant=>sample({responseVariant}))).size,5)
  }
})

test('all eleven enemies preserve weapon contact, pause without drift and hand off to a settled fall',async t=>{
  for (const unit of [...roles,...guardians,'jackal','oracle'] as const) {
    const asset = await load(t,unit)
    const a = new SunBody(asset,unit), b = new SunBody(asset,unit)
    try {
      const at = contact(unit,'Strike')
      for (const body of [a,b]) {
        body.play('Strike',1,0)
        body.update(at-.06)
      }
      a.react(.7,Math.PI,false,hit,'head')
      for (const body of [a,b]) body.update(.06)
      const wrist = (body:SunBody)=>body.grip.getWorldPosition(new Vector3())
      assert.ok(wrist(a).distanceTo(wrist(b))<1e-5,unit+' strike displaced')
      const head = (body:SunBody)=>body.mesh.skeleton.bones.find(b=>b.name.endsWith('Head'))!.quaternion
      assert.ok(head(a).angleTo(head(b))>.02,unit+' head stayed rigid')
      const q = head(a).clone()
      for (let i=0;i<5;i++) a.update(0)
      assert.ok(q.normalize().angleTo(head(a).clone().normalize())<.00001,unit+' pause drift')
      for (const body of [a,b]) {
        body.react(.85,Math.PI,true,hit,'left')
        body.play('Fall',2,0,hit)
      }
      for (let i=0;i<6;i++) a.update(1/60)
      b.update(.1)
      assert.ok(wrist(a).distanceTo(wrist(b))<1e-5,unit+' frame-dependent hit')
      assert.equal(a.blade.parent,a.grip)
      a.update(1.9)
      b.update(1.9)
      assert.ok(wrist(a).distanceTo(wrist(b))<1e-5,unit+' frame-dependent rest')
    } finally { a.dispose(); b.dispose() }
  }
})

test('the king keeps his hammer outside crown and mantle through all 17 retargeted reactions',async t=>{
  const asset = await load(t,'king')
  const shaft = new Raycaster(undefined,undefined,.01,2)
  const select = t.mock.method(asset.reactions,'select')
  for (const take of asset.reactions['takes']) {
    select.mock.mockImplementation(()=>take.animation)
    const body = new SunBody(asset,'king')
    try {
      new Scene().add(body.root)
      const skull = body.mesh.skeleton.bones.find(b=>b.name.endsWith('Head'))!
      const dying = take.action === 'death'
      const e: CombatEvent = {...hit,weapon:'katana',source:'katana',zone:'head',bladeStep:4,power:60}
      body.react(.8,Math.PI,dying,e,'head')
      body.play(dying ? 'Fall' : 'Hit',dying ? 3.22 : .81,dying ? .12 : .045,e)
      const prior = new Vector3()
      for (let i=0;i<50;i++) {
        body.update(1/60)
        if (body.blade.parent !== body.grip) break
        body.root.updateMatrixWorld(true)
        shaft.ray.origin.setFromMatrixPosition(body.blade.matrixWorld)
        shaft.ray.direction.set(0,1,0).transformDirection(body.blade.matrixWorld)
        assert.equal(shaft.intersectObject(body.mantle!,false).length,0,take.clip)
        assert.ok(shaft.ray.distanceToPoint(skull.getWorldPosition(new Vector3()))>.23,take.clip)
        if (i) assert.ok(shaft.ray.origin.distanceTo(prior)<.42,take.clip+' grip jumped')
        prior.copy(shaft.ray.origin)
      }
    } finally { body.dispose() }
  }
})

test('a barrage reinforces one response without rewinding, cycling five actual captures before reuse',async t=>{
  const asset = await load(t,'cult')
  const body = new SunBody(asset,'cult')
  t.after(()=>body.dispose())
  const clips = new Set<string>()
  for (let i=0;i<5;i++) {
    body.play('Hit',.5,0,hit)
    clips.add(body['current']!.getClip().name)
  }
  assert.equal(clips.size,5)
  body.update(.06)
  const joint = body.mesh.skeleton.bones.find(b=>b.name.endsWith('Spine2'))!
  const origin = joint.quaternion.clone().normalize()
  const pulse = new SunResponse('cult',name=>body.mesh.skeleton.bones.find(b=>b.name.endsWith(name))!)
  const impulse = () => {
    pulse.pose(.012,'Hit',.12,1)
    const rotation = origin.angleTo(joint.quaternion.clone().normalize())
    pulse.reset()
    return rotation
  }
  pulse.begin(hit,'body',Math.PI,false)
  const first = impulse()
  for (let i=1;i<4;i++) {
    pulse.begin(hit,'body',Math.PI,false)
    impulse()
  }
  pulse.begin(hit,'body',Math.PI,false)
  assert.ok(impulse()>first*2)
  pulse.begin({...hit,round:'armor'},'body',Math.PI,false)
  assert.equal(pulse['age'],0,'a new cartridge must reach the skeleton immediately')
  pulse.begin(hit,'body',Math.PI,true)
  assert.equal(pulse['dying'],true)
})
