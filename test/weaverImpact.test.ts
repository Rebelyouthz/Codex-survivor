import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { CombatEvent, Enemy } from '../src/combat.ts'
import type { FallenActor } from '../src/foes.ts'
import { WeaverGait } from '../src/weaverGait.ts'
import { WeaverPose } from '../src/weaver.ts'

const enemy = (heavy: boolean) => ({
  kind: heavy ? 'brute' : 'ram', radius: .72, x: 0, y: 1, z: 0, generation: 1, telegraph: 0, chargeTime: 0, flash:0,
} as Enemy)
const hit = (add: Partial<CombatEvent>) => ({
  type:'hit', weapon:'pistol', dx:0, dy:1, element:'physical', zone:'core',
  eccentricity:.61, targetGeneration:1, rank:1, responseVariant:0, ...add,
} as CombatEvent)

function sample(heavy: boolean, add: Partial<CombatEvent>, dead: boolean) {
  const pose = new WeaverPose(3, heavy), unit = enemy(heavy)
  pose.live(unit, 0, 0)
  const contact = hit(add)
  const body = { age:0, size:1, life:2, x:0, y:1, z:0, pose:'fall' } as FallenActor
  if (dead) pose.pressure(contact)
  else pose.hit(contact)
  const result: number[] = []
  for (let frame=1; frame<=32; frame++) {
    body.age = frame / 60
    if (dead) pose.fall(body)
    else pose.live(unit, 0, 1/60)
    if (frame % 4) continue
    for (const index of [0,1,2,4,10,17,18,24]) {
      for (const x of pose.joints[index].elements) {
        assert.ok(Number.isFinite(x))
        result.push(Math.round(10000 * x))
      }
    }
  }
  return result.join(',')
}

test('light and armoured weavers carry projectile, power and contact through the full rig on hits and falls', () => {
  for (const heavy of [false,true]) for (const dead of [false,true]) {
    const read = (e: Partial<CombatEvent>) => sample(heavy,e,dead)
    const cases: Partial<CombatEvent>[] = [
      {weapon:'pistol'}, {weapon:'pistol',round:'hollow'}, {weapon:'rifle',round:'armor'},
      {weapon:'longbow'}, {weapon:'shotgun',pelletTravel:1}, {weapon:'katana',bladeCut:'rising'},
      {weapon:'katana',bladeCut:'spin'}, {powerId:'aura',edge:'ring'}, {powerId:'lightning',element:'electric'},
      {weapon:'pistol',round:'electric',element:'electric'}, {powerId:'meteor',element:'fire'},
      {powerId:'meteor',element:'fire',blastRadiusFraction:.89}, {powerId:'rift'},
    ]
    assert.equal(new Set(cases.map(read)).size, cases.length)
    assert.equal(read({powerId:'meteor',weapon:'shotgun'}),read({powerId:'meteor',weapon:'pistol'}))
    assert.notEqual(read({weapon:'shotgun',pelletTravel:8}), read({weapon:'shotgun',pelletTravel:1}))
    assert.notEqual(read({spiderLeg:0}),read({spiderLeg:4}))
    for (const e of cases) for (const rank of [1,8]) {
      const poses = [0,1,2,3,4].map(responseVariant => read({...e,rank,responseVariant}))
      assert.equal(new Set(poses).size,5)
      assert.notEqual(poses[0],read({...e,rank,priorPasses:3}))
    }
  }
})

test('the leg solver follows side load down to the toe through a frozen frame and a recycled hit event', () => {
  for (const heavy of [false,true]) {
    const pose = new WeaverPose(3, heavy), ref = new WeaverPose(3, heavy), unit = enemy(heavy)
    const e = hit({ weapon:'katana', bladeCut:'spin', rank:8, zone:'head', responseVariant:3 })
    pose.hit(e)
    ref.hit({...e})
    Object.assign(e,hit({ weapon:'shotgun', eccentricity:-.5 }))
    for (let frame=0; frame<40; frame++) {
      if (frame === 3) pose.hit(hit({lingering:true,element:'poison'}))
      const dt = frame === 5 ? 0 : 1/60
      for (const p of [pose,ref]) p.live(unit, .43, dt)
      assert.deepEqual(pose.joints,ref.joints)
      for (let i=0; i<8; i++) {
        const {hip,knee,foot} = WeaverGait.rest.legs[i]
        const thigh = pose.joints[10+2*i], shin = pose.joints[11+2*i]
        assert.ok(hip.clone().applyMatrix4(thigh).distanceTo(hip.clone().applyMatrix4(pose.joints[0])) < 1e-8)
        assert.ok(knee.clone().applyMatrix4(thigh).distanceTo(knee.clone().applyMatrix4(shin)) < 1e-8)
        if (pose.gait.legs[i].planted) assert.ok(Math.abs(foot.clone().applyMatrix4(shin).y) < 1e-8)
      }
    }
    pose.hit(e)
    pose.live(unit, .43, .04)
    pose.reset()
    pose.live(unit, .43, .01)
    const fresh = new WeaverPose(3, heavy)
    fresh.live(unit, .43, .01)
    assert.deepEqual(pose.joints, fresh.joints)
  }
})
