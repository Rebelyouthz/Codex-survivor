import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { strikePose } from '../src/characterMotion.ts'
import { MotionLibrary, Pose } from '../src/motion.ts'

const raw = readFileSync(new URL('../public/media/bestiary.bin', import.meta.url))
const library = new MotionLibrary(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
const rest = new Pose()

test('every regional attack has a distinct upper-body windup, even without the underlying capture', () => {
  for (const mirror of [false, true]) {
    const seen = new Map<string,string>()
    for (const id of BREEDS) for (const {clip} of SPECIES[id].strikes) {
      const pose = new Pose()
      const {contact} = library.clips[clip]
      strikePose(pose,id,clip,contact*.64,contact,mirror,1)
      // Quantise before comparing so a tiny floating point change cannot
      // disguise an identical silhouette.
      const key = Array.from(pose.q.slice(4,64), n => Math.round(n*25)).join(',')
      assert.notDeepEqual(pose.q,rest.q,id)
      assert.ok(!seen.has(key),id + '/' + clip + ' repeats ' + seen.get(key))
      seen.set(key,id+'/'+clip)
    }
  }
})

test('strike accents rotate continuously, preserve joint length and hand back the pose cleanly', () => {
  for (const id of BREEDS) for (const {clip} of SPECIES[id].strikes) {
    const {contact} = library.clips[clip]
    const before = new Pose()
    for (let frame=0; frame<=Math.ceil((contact+.44)*60); frame++) {
      const pose = new Pose()
      strikePose(pose,id,clip,frame/60,contact,false,1)
      if (!frame) assert.deepEqual(pose.q,rest.q)
      for (let i=0; i<96; i+=4) {
        const q = pose.q, b = before.q
        const norm = q[i]**2 + q[i+1]**2 + q[i+2]**2 + q[i+3]**2
        const dot = q[i]*b[i] + q[i+1]*b[i+1] + q[i+2]*b[i+2] + q[i+3]*b[i+3]
        assert.ok(Math.abs(norm-1) < 1e-5,id)
        assert.ok(dot > Math.cos(.17/2),id + '/' + clip + ' jumped at ' + frame)
      }
      before.copy(pose)
    }
    assert.deepEqual(before.q,rest.q,id)
    assert.equal(before.x,0)
    const capture = library.sample(clip,contact,new Pose())
    const original = new Pose()
    original.copy(capture)
    strikePose(capture,id,clip,contact,contact,true,0)
    assert.deepEqual(capture,original)
  }
})
