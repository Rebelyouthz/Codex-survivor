import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { characterPose, strikeClock, strikePose } from '../src/characterMotion.ts'
import { blend, CORE_JOINTS, MotionLibrary, Pose, Skeleton } from '../src/motion.ts'

const raw = readFileSync(new URL('../public/media/bestiary.bin', import.meta.url))
const library = new MotionLibrary(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
const cast: Breed[] = ['bones','skeleton','rake','visitor','troll','goblin','hollow','hexer','draugr','quiet','king','jotun','reptile','bockfot','rimejaw','ashguard','vampire','goatman','devil','frostseer']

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

test('retargeted attacks keep their contact frame and fade out without a wrist flip', () => {
  for (const id of cast) {
    for (const {clip, windup, recovery} of SPECIES[id].strikes) for (const mirror of [false,true]) {
      const {contact} = library.clips[clip]
      assert.equal(strikeClock(clip,windup,windup,contact), contact)
      const history = new Float32Array(CORE_JOINTS*4)
      let last: Pose | undefined, weight = 0
      for (let frame=0; frame<(windup+recovery)*60; frame++) {
        const t = frame/60, fade = Math.min(1,(windup+recovery-t)/.24)
        const sample = strikeClock(clip,t,windup,contact)
        weight += (fade*fade*(3-2*fade)-weight)*(1-Math.exp(-16/60))
        const action = library.sample(clip,sample,new Pose(),mirror)
        const pose = library.sample('stand',t,new Pose(),mirror)
        blend(pose,action,weight,1,16,history)
        strikePose(pose,id,clip,sample,contact,mirror,weight)
        if (last) for (let i=4; i<64; i+=4) {
          const a = last.q, b = pose.q
          const d = Math.abs(a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3])
          assert.ok(d>Math.cos(Math.PI/8), id+'/'+clip+' bone '+i/4+' frame '+frame)
        }
        last = pose
      }
    }
  }
})

test('plain sentries alternate their attacks without changing the combat clock', () => {
  for (const id of ['visitor','goblin','hollow','draugr','quiet','hexer'] as const) {
    const species = SPECIES[id]
    const motions = [false,true].map(second => {
      const clip = second && species.counter ? species.counter : species.strikes[0].clip
      const { contact } = library.clips[clip]
      const pose = library.sample(clip,contact,new Pose())
      strikePose(pose,id,clip,contact,contact,false,1,second)
      return pose.q
    })
    assert.notDeepEqual(motions[0],motions[1],id)
  }
})
