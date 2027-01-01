import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { CombatSim, type CombatEvent, type Enemy } from '../src/combat.ts'
import { contactFrames, RingDuel, riseDuration } from '../src/ringbreaker.ts'
import { RingBody } from '../src/ringBody.ts'
import { RingRig } from '../src/ringRig.ts'

const raw = Uint8Array.from(readFileSync('public/media/ringbreaker.rig')).buffer
const hit: CombatEvent = {
  weapon:'pistol',source:'pistol',zone:'core',power:24,type:'hit',element:'physical',
  dx:0,dy:-1,x:0,y:0,z:1,targetId:8,targetGeneration:2,responseVariant:0,eccentricity:1,
}
function duel() {
  const d = new RingDuel()
  d.mode = 'hunt'
  d.foe = {x:0,y:0,z:0,flash:0,id:8,generation:2} as Enemy
  return d
}
function loaded() {
  const body = new RingBody(), rig = new RingRig(raw)
  body['attach'](rig)
  return {
    pose(d: RingDuel) { body.pose(d,{} as CombatSim) },
    position(i: number) { return new Vector3().setFromMatrixPosition(rig.bones[i].matrixWorld) },
    matrix(i: number) { return rig.bones[i].matrixWorld.clone() },
    arms() {
      const points: number[] = []
      for (const i of [10,11,12,15,16,17]) {
        const p = this.position(i)
        assert.ok(Number.isFinite(p.x+p.y+p.z))
        points.push(...p.toArray().map(n=>Math.round(n*1000)))
      }
      return points.join(',')
    },
  }
}

test('the struck knee bends around the planted ankle and a later wound reaches the opposite arm',()=>{
  const rig = loaded(), control = duel(), first = duel(), volley = duel()
  for (const d of [first,volley])
    d.noteContact({...hit,weapon:'katana',source:'katana',zone:'leg',section:'knee',bladeStep:6})
  let knee = 0, hand = 0
  for (let frame=0;frame<=46;frame++) {
    control.clock = first.clock = volley.clock = frame
    if (frame === 3) volley.noteContact({...hit,zone:'arm',section:'hand',eccentricity:-.5})
    rig.pose(control)
    const foot = rig.matrix(20), leg = rig.position(19), far = rig.matrix(24)
    rig.pose(first)
    const baseline = rig.position(17)
    knee = Math.max(knee,leg.distanceTo(rig.position(19)))
    rig.pose(volley)
    hand = Math.max(hand,baseline.distanceTo(rig.position(17)))
    for (const [i,anchor] of [[20,foot],[24,far]] as const) {
      const posed = rig.matrix(i)
      assert.ok(posed.elements.every((n,j)=>Math.abs(n-anchor.elements[j])<1e-6),'boot moved at '+frame)
    }
    if (frame === 46) assert.ok(baseline.distanceTo(rig.position(17))<1e-6)
  }
  assert.equal(volley.recoil.at,0)
  assert.equal(volley.trailing.at,3)
  assert.ok(knee>.01,'the knee never shifted')
  assert.ok(hand>.015,'the second shot disappeared')
})

test('hit, open guard and visor release have distinct paths on the loaded rig while anchors stay fixed',()=>{
  const rig = loaded()
  const shots: Partial<CombatEvent>[] = [
    {}, {round:'armor'}, {round:'hollow'}, {round:'dumdum'}, {primed:true}, {rank:8}, {priorPasses:2},
    {round:'fire',element:'fire'}, {round:'ice',element:'ice'}, {element:'poison'},
    {round:'electric',element:'electric'}, {powerId:'lightning',element:'electric'},
    {weapon:'shotgun',source:'shotgun',pelletTravel:1}, {weapon:'shotgun',source:'shotgun',pelletTravel:9},
    {weapon:'thornjack',source:'thornjack',openedPayload:true},
    {weapon:'thornjack',source:'thornjack',openedPayload:false},
    {zone:'arm',section:'hand'},{zone:'arm',section:'elbow'},
    {powerId:'meteor'},{weapon:'katana',source:'launch',zone:'leg',section:'knee',bladeCut:'rising'},
  ]
  for (const mode of ['hunt','rest','fault','finish'] as const) {
    const paths = new Set<string>()
    const shoulder = new Set<string>(), collars = new Set<string>()
    for (const shot of [undefined,...shots]) {
      const d = duel()
      d.mode = mode
      d.lastAttack = 'hurl'
      if (mode === 'finish') {
        d.moving = true
        d.phase = 3
      }
      if (mode === 'fault') {
        d.fault.release = 38
        d.fault.counter = 47
      }
      if (shot) d.noteContact({...hit,...shot})
      let path = '', collar = ''
      for (const frame of [0,4,8,13,22,32,55]) {
        d.clock = frame
        d.age = (mode === 'finish' ? contactFrames[3] : mode === 'fault' ? 54 : 18) + frame
        rig.pose(d)
        const a = rig.arms()
        rig.pose(d)
        assert.equal(rig.arms(),a,'paused frame drifted')
        path += a
        if (mode === 'finish') {
          collar += rig.matrix(5).elements.join(',')
          for (const i of [11,12,16,17]) assert.ok(rig.position(i).y>0,'wrist below ground')
        }
        if (frame === 55) shoulder.add(a)
      }
      paths.add(path)
      if (mode === 'finish') collars.add(collar)
    }
    assert.equal(paths.size,shots.length+1,mode)
    if (mode === 'finish') assert.equal(collars.size,1,'visor moved off the paired contact')
    assert.equal(shoulder.size,1,mode+' failed to settle')
  }
})

test('contact cannot disturb a committed stone, fist or fault release',()=>{
  const rig = loaded()
  for (const mode of ['lift','hurl','smash','rest','fault'] as const) {
    const control = duel(), struck = duel()
    for (const d of [control,struck]) {
      d.mode = mode
      d.fault.release = 36
      d.age = mode === 'fault' ? 36 : mode === 'rest' ? 0 : mode === 'lift' ? 27 :
        mode === 'smash' ? d.windup : Math.round(d.windup*d.stoneRelease)
    }
    struck.noteContact({...hit,powerId:'meteor',rank:8,primed:true})
    struck.clock = control.clock = 7
    rig.pose(control)
    const aim = rig.arms()
    rig.pose(struck)
    assert.equal(rig.arms(),aim,mode)
  }
})

test('the simulation contact that opens the five percent prompt retains its actual limb after the event is recycled',()=>{
  const sim = new CombatSim({seed:145,stage:1,route:true,ringbreaker:true,expedition:true,profileLevel:4})
  sim.objectives[0].complete = true
  const stairs = sim.objectives[3]
  sim.kills = sim.passageGoal(stairs)
  sim.player.x = stairs.x
  sim.player.y = stairs.y
  for (let i=0;i<riseDuration;i++) sim.step({moveX:0,moveY:0,aimX:0,aimY:-1,attack:false})
  const d = sim.guardian!, e = d.foe!
  e.health = .05*e.maxHealth+.01
  sim['hit'](e,60,'rifle','physical',1,0,'arm','rifle',{point:.93,side:-.56,rank:7,primed:true})
  const strike = sim.events.find(evt=>evt.type==='hit' && evt.targetId===e.id)!
  assert.ok(d.finishing && e.active && e.health>0)
  assert.equal(strike.section,'hand')
  d.noteContact(strike)
  strike.section = 'jaw'
  assert.equal(d.recoil.section,'hand')
  assert.equal(d.recoil.side,-1)
  assert.ok(d.recoil.primed)
  assert.equal(d.phase,0)
  assert.equal(d.moving,false)
})

test('a repeating primed burst cannot snap the recovering arm upright or reverse the elbow',()=>{
  const rig = loaded()
  for (let responseVariant=0;responseVariant<5;responseVariant++) {
    const d = duel()
    d.mode = 'rest'
    d.lastAttack = 'smash'
    const prior = new Vector3()
    for (let tick=0;tick<56;tick++) {
      d.age = 18+tick
      d.clock = tick
      if (!(tick%8)) d.noteContact({...hit,zone:'arm',section:'elbow',responseVariant,
        strikeCount:6,tissue:.3,trauma:.13,rank:8,primed:true})
      rig.pose(d)
      const wrist = rig.position(11), elbow = rig.position(10)
      if (tick) assert.ok(wrist.distanceTo(prior)<.42,'jump at '+responseVariant+'/'+tick)
      prior.copy(wrist)
      const upper = elbow.clone().sub(rig.position(9)).normalize()
      const fore = wrist.sub(elbow).normalize()
      assert.ok(upper.dot(fore)>-.85,'elbow folded too far')
    }
  }
})
