import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { characterPose, strikeClock, strikePose } from '../src/characterMotion.ts'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { Creatures } from '../src/creatures.ts'
import type { Enemy } from '../src/combat.ts'
import { blend, CORE_JOINTS, MotionLibrary, Pose, Skeleton } from '../src/motion.ts'

const raw = readFileSync(new URL('../public/media/bestiary.bin', import.meta.url))
const library = new MotionLibrary(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
const cast: Breed[] = ['bones','skeleton','rake','visitor','troll','goblin','hollow','hexer','draugr','quiet','king','jotun','reptile','bockfot','rimejaw','ashguard','vampire','goatman','devil','frostseer']

test('each retargeted gait keeps its feet apart without shortening the captured stride', () => {
  for (const id of cast) {
    const species = SPECIES[id]
    const file = readFileSync(new URL('../public/media/'+id+'.glb', import.meta.url))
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

// Exercise the actual sentry path with the same clips and bind space as the renderer.
await MeshoptDecoder.ready
function packed(name: string) {
  return new Uint8Array(readFileSync(new URL('../public/media/meshy/'+name+'.bin', import.meta.url))).buffer
}
const shared = new MotionLibrary(packed('reactions'))
function sentryRig(breed: Breed) {
  const species = SPECIES[breed]
  const motion = new MeshyMotionBank(breed,shared,packed(breed))
  return { breed, species, armed: !!species.armed, motion } as Parameters<Creatures['duel']>[1]
}

test('the Host plays the imported descent and rises over the same vulnerability beat', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  const rig = sentryRig('bockfot')
  const enemy = { id:1, generation:2, x:0, y:0, guise:'bockfot', gesture:'dieKnees' } as Enemy
  mover.reset(enemy,'bockfot')
  const hips = [1,1.21,1.42,1.42,1.21,1].map(beat => {
    enemy.beat = beat
    view['follow'](mover,rig,enemy,1/60)
    const take = mover.strikeTake!
    assert.equal(take.clip,'kneel')
    return rig.motion.sample(take,mover.strikeAt,new Pose()).y
  })
  assert.ok(hips[0] > hips[1] && hips[1] > hips[2] && hips[0] - hips[2] > .15)
  assert.deepEqual(hips.slice(0,3),hips.slice(3).reverse())
})

test('plain sentries alternate their attacks without changing the combat clock', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  for (const id of ['visitor','goblin','hollow','draugr','quiet','hexer','acolyte','reptile','skeleton'] as const) {
    const rig = sentryRig(id)
    const enemy = {
      id:1, generation:2, x:0, y:0, radius:.45, guise:id,
      kind:rig.species.kind, telegraph:.4, warningDuration:.4,
    } as Enemy
    const motions = [false,true].map(second => {
      mover.reset(enemy,id)
      mover.nextAlternate = second
      view['duel'](mover,rig,enemy,1/60)
      const take = mover.strikeTake!
      if (!second) assert.equal(take.clip,'signature',id)
      return rig.motion.sample(take,take.contact,new Pose(),mover.strikeMirror).q
    })
    assert.notDeepEqual(motions[0],motions[1],id)
  }
})

test('opening, heavy and seer attacks lift once and land on the simulation tick', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  for (const [breed, duration] of [
    ['hollow',.48], ['acolyte',.27], ['reptile',.27], ['skeleton',.48],
    ['werewolf',.48], ['hexer',.46], ['hexer',.72],
  ] as const) {
    const species = SPECIES[breed]
    const rig = sentryRig(breed)
    const enemy = {
      id:1, generation:2, x:0, y:0, radius:.45, guise:breed,
      kind:duration === .72 ? 'seer' : species.kind, warningDuration:duration,
    } as Enemy
    for (const fps of [30,60,120]) for (const alternate of [true,false]) {
      mover.reset(enemy,breed)
      mover.nextAlternate = alternate
      const step = 1/fps
      let previous = 0
      let last: Pose | undefined
      for (let frame=-Math.ceil(.4*fps); frame<duration*fps; frame++) {
        enemy.attackTimer = Math.max(0,-frame*step)
        enemy.telegraph = frame < 0 ? 0 : duration-frame*step
        view['duel'](mover,rig,enemy,step)
        const now = mover.strikeAt
        assert.ok(now >= previous && now <= (mover.strikeTake?.contact ?? 0),
          breed+' frame '+frame+' at '+fps+' fps')
        assert.equal(mover.nextAlternate,alternate)
        previous = now
        if (fps === 60 && (breed === 'acolyte' || breed === 'reptile' || breed === 'skeleton')) {
          const pose = rig.motion.sample(rig.motion.idle,1+frame*step,new Pose())
          if (mover.strikeTake) {
            const take = rig.motion.sample(mover.strikeTake,now,new Pose(),mover.strikeMirror)
            blend(pose,take,mover.strikeWeight,1,16,mover.strikeHistory)
          }
          if (last) for (let i=4; i<64; i+=4) {
            const a = last.q, b = pose.q
            const dot = a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3]
            assert.ok(Math.abs(dot)>Math.cos(Math.PI/8),breed+' wrist flip at '+frame)
          }
          last = pose
        }
      }
      enemy.attackTimer = .78
      enemy.telegraph = 0
      view['duel'](mover,rig,enemy,step)
      assert.equal(mover.strikeAt,mover.strikeTake!.contact)
      assert.equal(mover.nextAlternate,!alternate)
      const contact = mover.strikeAt
      view['duel'](mover,rig,enemy,step)
      assert.ok(mover.strikeAt > contact)
    }
    if (breed === 'skeleton') {
      mover.reset(enemy,breed)
      mover.lostArm = 1
      mover.nextAlternate = true
      enemy.telegraph = duration
      view['duel'](mover,rig,enemy,1/60)
      assert.equal(mover.alternate,false)
      assert.equal(mover.strikeMirror,true)
    }
  }
})

test('the legionary reaches past the elbow on the damage frame with two distinct sword lines', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  const file = readFileSync(new URL('../public/media/skeleton.glb', import.meta.url))
  const {parents} = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString()).scenes[0].extras
  const body = sentryRig('skeleton')
  const {joints} = body.motion
  const rig = new Skeleton(joints, parents, joints)
  const turns = new Float32Array(joints.length * 4)
  const points = new Float32Array(joints.length * 3)
  function land(second: boolean) {
    const enemy = {
      id:1, generation:2, x:0, y:0, radius:.45, guise:'skeleton', kind:'brute',
      telegraph:.48, warningDuration:.48,
    } as Enemy
    mover.reset(enemy,'skeleton')
    mover.nextAlternate = second
    view['duel'](mover,body,enemy,1/60)
    const take = mover.strikeTake!
    const pose = body.motion.sample(take,take.contact,new Pose(),mover.strikeMirror)
    rig.solve(pose, turns, points)
    // +X faces the player. Both strokes must drive the sword hand out
    // of guard, not just move the empty hand or tilt the torso.
    assert.ok(points[42] - points[36] > .2, 'shoulder to wrist')
    assert.ok(points[42] > points[39] + .065, 'elbow to wrist')
    return points[43]
  }
  assert.ok(Math.abs(land(false) - land(true)) > .035)
})
