import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { characterPose, strikePose } from '../src/characterMotion.ts'
import { MotionLibrary, Pose, Skeleton } from '../src/motion.ts'

const raw = readFileSync(new URL('../public/media/bestiary.bin', import.meta.url))
const library = new MotionLibrary(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
const cast: Breed[] = ['king','jotun','reptile','bockfot','rimejaw','ashguard','vampire','goatman','devil','frostseer']

test('each retargeted gait keeps its feet apart without shortening the captured stride', () => {
  for (const id of cast) {
    const species = SPECIES[id]
    const file = readFileSync(new URL('../public/media/'+(species.body ?? id)+'.glb', import.meta.url))
    const {joints,parents} = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString()).scenes[0].extras
    const rig = new Skeleton(joints, parents, library.rest)
    const turns = new Float32Array(joints.length*4)
    const points = new Float32Array(joints.length*3)
    const pose = new Pose()
    for (const clip of [species.idle ?? 'howl', species.walk, species.run]) {
      if (!clip) continue
      const moving = clip === species.walk || clip === species.run
      for (const mirror of [false,true]) for (let frame=0; frame<60; frame++) {
        const t = frame/60
        library.sample(clip,clip==='howl' ? .05 : t*library.clips[clip].seconds,pose,mirror)
        rig.solve(pose,turns,points)
        const left = points[54], right = points[66]
        const soles = pose.q.slice(72,80)
        characterPose(pose,id,t,moving ? 1 : 0,0,0,1,rig)
        rig.solve(pose,turns,points)
        assert.ok(points[68]-points[56]>.065,id+'/'+clip+' crossed ankles at '+frame)
        assert.deepEqual(pose.q.slice(72,80),soles)
        if (moving) {
          assert.ok(Math.abs(points[54]-left)<1e-5,id+'/'+clip)
          assert.ok(Math.abs(points[66]-right)<1e-5,id+'/'+clip)
        }
      }
    }
  }
})

test('the Host conducts three distinct rituals while preserving his scripted kneel', () => {
  const gestures = new Set<string>()
  for (const clip of ['cast','pounce','howl','dieKnees'] as const) {
    const pose = new Pose()
    const {contact} = library.clips[clip]
    strikePose(pose,'bockfot',clip,contact*.6,contact,false,1)
    if (clip === 'dieKnees') assert.deepEqual(pose,new Pose())
    else assert.notDeepEqual(pose,new Pose())
    gestures.add(JSON.stringify(pose.q))
  }
  assert.equal(gestures.size,4)
})
