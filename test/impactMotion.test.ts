import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Responses } from '../src/anatomy.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { FliesView } from '../src/fliesView.ts'
import { DevilBats } from '../src/devilBat.ts'
import { WeaverPose } from '../src/weaver.ts'
import type { FallenActor } from '../src/foes.ts'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingRig } from '../src/ringRig.ts'
import { CombatSim, WEAPON_SPECS, type Enemy, type CombatEvent, type PowerEffectId, type WeaponId } from '../src/combat.ts'
import { forms } from '../src/forms.ts'
import { impactWeight, responseIndex } from '../src/impactMotion.ts'
import { recordings, reactionClip } from '../src/meshImpacts.ts'
import { deliveryOf, selectMeshyAction } from '../src/meshyAction.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { layer, MotionLibrary, Pose } from '../src/motion.ts'

await MeshoptDecoder.ready
const packed = (name:string) => Uint8Array.from(readFileSync('public/media/meshy/'+name+'.bin')).buffer
const bank = new MeshyMotionBank('bones',new MotionLibrary(packed('reactions')),packed('bones'))
test('partial hit captures preserve the recorded arc through a wrist or head half-turn',()=>{
  const take = new Pose(), neutral = new Pose(), a = new Pose(), b = new Pose()
  for (const clip of bank.takes) {
    if (clip.action !== 'hit') continue
    for (const mirror of [false,true]) for (const hz of [30,60,120]) {
      const first = bank.sample(clip,0,new Pose(),mirror)
      a.copy(neutral)
      for (let frame=1;frame<hz*.46;frame++) {
        const u = frame/(hz*.46)
        const weight = .54*Math.min(1,u/.08,(1-u)/.55)
        layer(b.copy(neutral),bank.sample(clip,u*clip.seconds,take,mirror),first,weight)
        for(let j=0;j<96;j+=4) {
          const dot = a.q[j]*b.q[j]+a.q[j+1]*b.q[j+1]+a.q[j+2]*b.q[j+2]+a.q[j+3]*b.q[j+3]
          if (!(Math.abs(dot)>Math.cos(6*Math.PI/hz))) assert.fail(clip.clip+' '+hz+' Hz, joint '+j/4+' frame '+frame)
        }
        a.copy(b)
      }
    }
  }
})

const variants = [0,1,2,3,4]
const hit: CombatEvent = {
  weapon:'rifle', source:'rifle', element:'physical', zone:'core', targetId:8, targetGeneration:2,
  type:'hit', power:20, dx:-1, dy:0, x:1, y:0, z:1,
}
const loads: Partial<CombatEvent>[] = [
  {round:'standard'}, {round:'armor'}, {round:'hollow'}, {round:'dumdum'}, {round:'fire',element:'fire'},
  {round:'ice',element:'ice'}, {round:'poison',element:'poison'}, {round:'electric',element:'electric'},
  {perforated:true}, {priorPasses:2}, {zone:'head'}, {zone:'leg'}, {zone:'arm'},
  {strikeCount:5}, {weapon:'shotgun',source:'shotgun',pelletTravel:8},
  {source:'round-arc',element:'electric'}, {source:'explosion'}, {source:'shatter'},
  {weapon:'katana',source:'katana',bladeCut:'stab'}, {weapon:'katana',source:'launch'},
]

test('all weapon and power ranks cycle five actual contact and fall clips in each catalogue', () => {
  const cases = [...loads]
  for (const id of [...Object.keys(forms),'shock']) {
    const weapon = id in WEAPON_SPECS ? id as WeaponId : undefined
    cases.push({weapon:weapon ?? 'pistol', source:id, powerId:weapon ? undefined : id as PowerEffectId})
  }
  for (const info of cases) for (let rank=1; rank<=8; rank++) for (const action of ['hit','death'] as const) {
    const e = {...hit,...info,rank}
    const cycle = new Responses()
    const field = new Set<string>(), temple = new Set<string>()
    let previous: string | undefined
    for (let i=0; i<5; i++) {
      cycle.stamp(e,action==='death')
      const take = selectMeshyAction(bank.takes,{action,body:'bones',event:e,previous})!
      assert.ok(take.seconds>0)
      previous = take.clip
      field.add(previous)
      const other = reactionClip('temple',action,e,deliveryOf(e))
      assert.ok(other && recordings.temple[action].some(k=>k===other))
      temple.add(other)
    }
    assert.equal(field.size,5,action+' '+e.source)
    assert.equal(temple.size,5,action+' '+e.source)
  }
})

test('the recordings differ in pose at 60 Hz and every recorded rotation remains normalized', () => {
  const pose = new Pose()
  for (const action of ['hit','death'] as const) {
    const unique = new Set<string>()
    for (const take of bank.takes.filter(t=>t.action===action)) {
      let key = ''
      for (let i=0; i<=20; i++) {
        const {q} = bank.sample(take,i/60,pose)
        for(let j=0;j<96;j+=4) {
          const length = Math.hypot(q[j],q[j+1],q[j+2],q[j+3])
          if (!(Math.abs(length-1)<.00001)) assert.fail(take.clip+' joint '+j/4)
        }
        if (i===6 || i===12) key+=q.slice(4,64).map(n=>Math.round(n*100)).join(',')
      }
      unique.add(key)
    }
    assert.equal(unique.size,recordings.field[action].length)
  }
})

test('one shot has a stable fallback, a grouped discharge carries more weight and a prior exit sheds it',()=>{
  const e = {...hit,woundId:51}
  assert.equal(responseIndex(e),responseIndex({...e,type:'kill'}))
  assert.deepEqual(variants.map(responseVariant=>responseIndex({...e,responseVariant})),variants)
  assert.ok(impactWeight({...e,strikeCount:4}) > impactWeight(e))
  assert.ok(impactWeight({...e,rank:8}) > impactWeight(e))
  assert.ok(impactWeight({...e,priorPasses:2}) < impactWeight(e))
  assert.ok(impactWeight({...e,strikeCount:80,rank:80,tissue:1.5}) < 1.5)
  assert.ok(impactWeight({...e,blastRadiusFraction:.9}) < impactWeight({...e,blastRadiusFraction:.1}))
})

function poseKey(values: number[]) {
  assert.ok(values.every(Number.isFinite))
  return values.map(x=>Math.round(x*1000)).join(',')
}

test('the actual bat and both insect shells bank differently on each contact and retain distinct fall vectors', t=>{
  const sim = new CombatSim({seed:113})
  const bats = new DevilBats(), flies = new FliesView()
  t.after(()=>{bats.dispose(); flies.dispose()})
  sim['spawnEnemy']('wing',2,0,'mothman')
  const wing = sim.enemies.find(e=>e.active)!
  for (const id of ['gorefly','spitter','mothman'] as const) {
    const onWing = id==='mothman'
    const enemy = onWing ? wing : sim['hatch'](id,2,1)!
    const alive = new Set(), dead = new Set()
    for (const responseVariant of variants) {
      const dt = 1/60
      const event = {...hit,bug:enemy.bug,targetId:enemy.id,targetGeneration:enemy.generation,responseVariant}
      if (onWing) {
        bats.clear()
        bats.begin()
        bats.live(enemy,0,dt,true,0)
        bats.hit(event)
        for(let i=0;i<5;i++){bats.begin(); bats.live(enemy,0,dt,true,0)}
        const b = bats['bats'][enemy.id]
        alive.add(poseKey([b.roll,b.pitch,b.skew]))
        bats.fell({...event,type:'kill'},2,0)
        const f = bats['falls'].find(d=>d.life)!
        dead.add(poseKey([...f.velocity.toArray(),f.spinY,f.tumble]))
      } else {
        flies.clear()
        flies['time'] = 1
        flies.hit(event)
        for(let i=0;i<5;i++){flies.begin(dt); flies.live(enemy,sim,dt,false)}
        alive.add(poseKey(flies['lean'][enemy.id].toArray()))
        flies.fell({...event,type:'kill'})
        const piece = flies['pieces'].find(p=>p.life>p.age)!
        // The upward and lateral scatter are random. The forward
        // component and wing state belong only to the transfer.
        dead.add(poseKey([piece.speed.x,piece.parts,piece.wings]))
      }
    }
    assert.equal(alive.size,5,id)
    assert.equal(dead.size,5,id)
  }
})

test('both arachnid rigs transfer five loads through the chest before folding without changing the support gait',()=>{
  for (const heavy of [false,true]) {
    const alive = new Set(), dead = new Set()
    for (const responseVariant of variants) {
      const pose = new WeaverPose(1,heavy)
      const enemy = { kind:heavy ? 'brute' : 'ram', radius:.72, x:1, y:0, z:0, generation:2 } as Enemy
      pose.live(enemy,.1,1/60)
      pose.hit({...hit,responseVariant})
      for(let i=0;i<6;i++) pose.live(enemy,.1,1/60)
      alive.add(poseKey(pose.joints[0].elements))
      pose.fall({age:.17,life:2,x:1,y:0,z:0,pose:'fall',size:1,seed:1} as FallenActor)
      dead.add(poseKey(pose.joints[0].elements))
    }
    assert.equal(alive.size,5)
    assert.equal(dead.size,5)
  }
})

test('Ringbreaker absorbs five distinct blows and varies the release without moving the paired contact',()=>{
  const rig = new RingRig(Uint8Array.from(readFileSync('public/media/ringbreaker.rig')).buffer)
  const living = new Set(), endings = new Set(), collar = new Set()
  for (const responseVariant of variants) {
    const d = new RingDuel()
    d.foe = {id:8,generation:2} as Enemy
    d.mode = 'hunt'
    d.noteContact({...hit,responseVariant})
    d.clock = 7
    rig.pose(d)
    const arms = ()=>poseKey(rig.bones.slice(8,18).flatMap(b=>b.quaternion.toArray()))
    living.add(arms())
    d.mode='finish'
    d.phase=1
    d.moving=true
    d.age=55
    rig.pose(d)
    endings.add(arms())
    collar.add(poseKey(rig.bones[4].matrixWorld.elements))
  }
  assert.equal(living.size,5)
  assert.equal(endings.size,5)
  assert.equal(collar.size,1)
})

test('the impulse follows the actual wound or its surviving socket, with element-specific transfer',()=>{
  const contact = new ContactMotion()
  const e = {...hit,zone:'arm' as const,eccentricity:1,scatter:.91}
  contact.read({...e,section:'hand'},1,0,3)
  assert.equal(contact.node,9)
  assert.equal(contact.attachedNode(0x1ff),8)
  contact.read({...e,section:'shoulder'},1,0,3)
  assert.equal(contact.node,7)
  contact.read({...e,zone:'head',section:'neck'},1,0,3)
  assert.equal(contact.node,2)
  const poses = new Set()
  for (const attributes of [{element:'fire'}, {element:'ice'}, {element:'electric',round:'electric'},
    {powerId:'lightning',element:'electric'}, {affinity:'water'}, {affinity:'siphon'}] as const) {
    contact.read({...e,...attributes},-.68,.71,3)
    const p = new Pose()
    contact.pose(p,.27,.87,new Float32Array(6).fill(1),false)
    poses.add(poseKey([...p.q.slice(4,64)]))
  }
  assert.equal(poses.size,6)
})

test('mixed zones in a single sweep use different recordings and retain only four prior takes',()=>{
  for (const action of ['hit','death'] as const) for(const collection of ['temple','field'] as const) {
    const recent: string[]=[]
    const clips = (['arm','leg','core','arm','head'] as const).map((zone,i)=>
      reactionClip(collection,action,{...hit,zone,responseVariant:i},'bullet',undefined,recent))
    assert.equal(new Set(clips).size,5)
    assert.equal(recent.length,4)
  }
})
