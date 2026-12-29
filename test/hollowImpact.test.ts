import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { bodyReaction } from '../src/bodyLanguage.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { CORE_JOINTS, MotionLibrary, Pose, Skeleton } from '../src/motion.ts'
import type { CombatEvent } from '../src/combat.ts'

await MeshoptDecoder.ready
const file = (path: string) => readFileSync(new URL('../public/media/' + path, import.meta.url))
const packed = (name: string) => Uint8Array.from(file('meshy/' + name + '.bin')).buffer
const bank = new MeshyMotionBank('hollow', new MotionLibrary(packed('reactions')), packed('hollow'))
const body = file('hollow.glb')
const { parents } = JSON.parse(body.subarray(20, 20 + body.readUInt32LE(12)).toString()).scenes[0].extras
const rig = new Skeleton(bank.joints, parents, bank.joints)
const limbs = new Float32Array(6).fill(1)
const hit: CombatEvent = {
  weapon: 'shotgun', type: 'hit', element: 'physical', zone: 'core', power: 12, pelletTravel: 1,
  x: 0, y: 0, z: 0, dx: 0, dy: 1, eccentricity: .45, responseVariant: 0,
}

function react(p: Pose, e: CombatEvent, t: number, fall = false, mirror = false, to = limbs) {
  const c = new ContactMotion()
  c.read(e, e.dx, e.dy, 0)
  bodyReaction(p, 'hollow', fall, t, mirror ? -1 : 1, .8, c, rig, to)
  return p
}

function positions(p: Pose) {
  const points = new Float32Array(3 * rig.count)
  rig.solve(p, new Float32Array(4 * rig.count), points)
  return points
}

test('the Possessed takes weight in the shot direction, retaining the planted Meshy step', () => {
  for (const mirror of [false,true]) {
    let checked = 0
    for (let frame=0; frame<30; frame++) {
      const pose = bank.sample(bank.walk, frame*bank.walk.seconds/30, new Pose(), mirror)
      const before = positions(pose)
      const ankle = before[55] < before[67] ? 18 : 22
      if (Math.abs(before[55]-before[67]) < .043) continue
      const moved = react(new Pose().copy(pose), hit, .55)
      const after = positions(moved)
      assert.ok(moved.z > pose.z)
      for (const axis of [0,2]) {
        const k = ankle * 3 + axis
        assert.ok(Math.abs(after[k]-before[k]) < 1e-6)
      }
      assert.deepEqual(moved.q.subarray(4*ankle,4*ankle+4), pose.q.subarray(4*ankle,4*ankle+4))
      checked++
    }
    assert.ok(checked > 2)
  }
})

test('the hip check drops off with shot distance and through shots, and releases on recovery', () => {
  const p = (changes: Partial<CombatEvent>) => react(new Pose(), {...hit,...changes}, .57)
  const near = p({})
  assert.ok(near.z > .02)
  assert.ok(near.z > 1.8 * p({pelletTravel: 10}).z)
  assert.ok(near.z > p({perforated: true}).z)
  assert.ok(near.z > p({weapon:'pistol'}).z)
  assert.ok(p({dy:-1}).z < 0)
  assert.ok(p({dy:0,dx:-1}).x < 0)
  assert.deepEqual(react(new Pose(),hit,1),new Pose())
})

test('on a fatal impact the struck knee yields regardless of clip mirroring and never pivots on a missing foot', () => {
  const left = react(new Pose(), hit, 1, true, true)
  const right = react(new Pose(), hit, 1, true, false)
  assert.deepEqual(left,right)
  const q = left.q
  assert.ok(Math.abs(q[4*20+2]) > Math.abs(q[4*16+2]))
  for (let j=0; j<CORE_JOINTS; j++) assert.ok(Math.abs(Math.hypot(...q.subarray(4*j,4*j+4))-1)<1e-5)
  const cut = react(new Pose(), hit, 1, true, false, new Float32Array([1,1,1,1,.3,1]))
  assert.equal(cut.z,0)
  assert.deepEqual(cut.q.subarray(64),new Pose().q.subarray(64))
})
