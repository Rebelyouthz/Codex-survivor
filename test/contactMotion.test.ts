import { Pose } from '../src/motion.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frozenTilt} from '../src/characterMotion.ts'
import type {CombatEvent} from '../src/combat.ts'
import {Creatures} from '../src/creatures.ts'

const impact: CombatEvent = {
  weapon: 'shotgun', type: 'hit', element: 'physical', zone: 'head', power: 12,
  x:0, y:0, z:0, dx:1, dy:0,
}

test('repeated pellets add directional force without restarting the head reaction on a large rig', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.breed = 'jotun'
  view['flinch'](m, impact, .8, false, 1, 3.4)
  m.hitAt = .06
  const p = m.spring[5]
  for(let i=0;i<12;i++)
    view['flinch'](m, {...impact, zone:'leg'}, .8, false, 1, 3.4)
  assert.equal(m.hitClip,'hitHead')
  assert.equal(m.hitAt,.06)
  assert.ok(m.spring[5]<p && m.spring[5]>=-14)
  assert.equal(m.sink,13)
  view['flinch'](m, {...impact, zone:'core', weapon:'rocket'}, 1.21, false, 1, 3.4)
  assert.equal(m.hitClip,'stagger')
  assert.equal(m.hitAt,0)
})

test('lighter arrows, slugs and heavier bolts use different forces, with side reactions on glancing hits', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.breed = 'vampire'
  const f = (weapon: CombatEvent['weapon']) => view['force']({...impact,weapon})
  assert.ok(f('longbow') < f('revolver') && f('revolver') < f('crossbow'))
  assert.ok(f('railgun') > f('crossbow'))
  for (const dy of [1,-1]) {
    m.hitAt = .22
    view['flinch'](m, {...impact, dx:0, dy, zone:'core'}, .48, false, 1, 1.97)
    assert.equal(m.hitClip,'hitSide')
    assert.equal(m.hitMirror,dy<0)
  }
})

test('a frozen fall reaches the ground at the same age at 30, 60 and 120 fps', () => {
  const times:number[] = []
  for (const frames of [30,60,120]) {
    let at = 0
    for (let i=1;i<frames*2;i++) {
      const now = frozenTilt(i/frames)
      assert.ok(now>=at && now<=1.5)
      if (now>1.36 && at<=1.36) times.push(i/frames)
      at = now
    }
    assert.equal(at,1.5)
  }
  assert.equal(times.length,3)
  assert.ok(Math.max(...times)-Math.min(...times)<1/30)
})

test('a later pellet keeps its own flank and turn without restarting the loaded take', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.breed = 'rake'
  view['flinch'](m,{...impact,responseVariant:3,eccentricity:.6},.55,false,1,1.8)
  const trace = m.contactMotion.trace
  m.hitAt = .06
  let roll = m.spring[3]
  for (const [eccentricity,responseVariant] of [[-.6,3],[.6,1]]) {
    view['flinch'](m,{...impact,zone:'arm',eccentricity,responseVariant},.45,false,1,1.8)
    assert.ok(m.spring[3]<roll)
    roll = m.spring[3]
  }
  assert.equal(m.hitAt,.06)
  assert.equal(m.contactMotion.trace,trace)
  assert.equal(m.contactMotion.zone,'head')
})

test('overlapping arm and leg contacts release on the same clock through pause, at 30, 60 and 120 Hz', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  const at: number[][] = []
  for (const hz of [30,60,120]) {
    m.reset({id:0,generation:hz,x:1,y:0} as Parameters<typeof m.reset>[0],'rake')
    m.yaw = 0
    view['flinch'](m,impact,.55,false,1,1.8)
    m.hitAt = .06
    view['flinch'](m,{...impact,zone:'arm',section:'elbow',eccentricity:-.5},.47,false,1,1.8)
    const kick = () => view['flinch'](m,{...impact,zone:'leg',section:'knee',eccentricity:.6},.52,false,1,1.8)
    for (let i=0;i<20;i++) kick()
    for (let i=0;i<hz/10;i++) m.followUps.step(1/hz)
    const pose = new Pose()
    m.contactMotion.pose(pose,.34,1,m.to,false,undefined,m.followUps)
    const unstruck = new Pose()
    m.contactMotion.pose(unstruck,.34,1,m.to,false)
    const changed = (j: number) => !pose.q.subarray(4*j,4*j+4).every((v,k)=>v===unstruck.q[4*j+k])
    assert.deepEqual([8,13,16,20,22].map(changed),[true,false,false,true,false])
    const values = Array.from(pose.q,x=>Math.round(x*1e4))
    m.followUps.step(0)
    const held = new Pose()
    m.contactMotion.pose(held,.34,1,m.to,false,undefined,m.followUps)
    assert.deepEqual(held.q,pose.q)
    at.push(values)
    m.followUps.step(.5)
    assert.equal(m.followUps.active,false)
    kick()
    assert.ok(m.followUps.active)
    m.reset({id:0,generation:hz+1,x:1,y:0} as Parameters<typeof m.reset>[0],'rake')
    assert.equal(m.followUps.active,false)
  }
  assert.deepEqual(at[0],at[1])
  assert.deepEqual(at[1],at[2])
})
