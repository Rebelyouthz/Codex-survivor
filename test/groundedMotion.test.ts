import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { characterPose, strikeClock, strikePose } from '../src/characterMotion.ts'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { Creatures } from '../src/creatures.ts'
import { CombatSim, type Enemy, type CombatEvent } from '../src/combat.ts'
import { intensity } from '../src/woundTrack.ts'
import { HEADER } from '../src/creatureShader.ts'
import { blend, carryHit, CORE_JOINTS, MotionLibrary, Pose, Skeleton, swing } from '../src/motion.ts'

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

test('returning from recoil never delays the weapon stroke, even across a pause',()=>{
  const base = new Pose(), frozen = new Pose()
  const history = new Float32Array(HEADER*4)
  swing(frozen,12,15,0,1,0,1.3)
  carryHit(frozen,base,history,Infinity)
  // The target can begin its own authored swing while another shot lands.
  swing(base,12,15,0,0,1,1.9)
  const pose = new Pose().copy(base)
  const expected = new Pose().copy(base)
  swing(expected,12,15,0,1,0,1.3)
  assert.ok(carryHit(pose,base,history,0))
  const closeTo = (p: Pose) => assert.ok(pose.q.every((v,i)=>Math.abs(v-p.q[i])<.00001))
  closeTo(expected)
  for (let i=0;i<8;i++) carryHit(pose.copy(base),base,history,1/120)
  closeTo(base)
})

test('a fresh round interrupts the glacerifle link without snapping a half-turned wrist back to guard', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const {sim,targets:[post]} = CombatSim.masteryLane('glacerifle', {weapons:{
    glacerifle:{practice:460,learned:['grip','craft','sight','link','evolve','fuse']},
  }},8,true,2.7)
  const shots: CombatEvent[][] = []
  for (let i=0;i<60;i++) {
    sim.step({aimX:1,aimY:0,moveX:0,moveY:0,attack:true})
    shots.push(sim.events.filter(e=>e.type==='hit' && e.targetId===post.id).map(e=>({...e})))
  }
  assert.ok(shots.flat().some(e=>e.source==='school'))
  const mover = view['movers'][0], rig = sentryRig('rake')
  const glb = readFileSync(new URL('../public/media/rake.glb', import.meta.url))
  const {parents} = JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).scenes[0].extras
  const actual = new Skeleton(rig.motion.joints,parents,rig.motion.joints)
  const q = new Pose(), last = new Pose(), solve = actual.solve.bind(actual)
  actual.solve = (...args) => { q.copy(args[0]); solve(...args) }
  Object.assign(rig,{skeleton:actual,count:actual.count})
  const e = {id:0,generation:1,x:2,y:0,z:0,breed:'rake',knockX:0,knockY:0,statusTime:0} as Enemy
  for (const hz of [30,60,120]) {
    mover.reset(e,'rake')
    // Unused CPU header only. Never spend the first bone texel.
    mover.palette[HEADER*4] = 123
    for (let i=0;i<hz;i++) {
      view['recentHits'].length = 0
      for (let j=Math.ceil(i*60/hz);j<Math.ceil((i+1)*60/hz);j++) for (const hit of shots[j]) {
        view['flinch'](mover,hit,view['force'](hit)*intensity(hit),false,mover.clock*7.3,rig.species.height,rig.motion)
      }
      view['advance'](mover,rig,e,Math.PI/2,1/hz)
      view['compose'](mover,rig,e)
      if (i) for (let o=0;o<96;o+=4) {
        const a = q.q, b = last.q
        const dot = Math.abs(a[o]*b[o]+a[o+1]*b[o+1]+a[o+2]*b[o+2]+a[o+3]*b[o+3])
        if (!(dot>Math.cos(22/hz))) assert.fail(hz+' Hz, frame '+i+' joint '+o/4+' dot '+dot)
      }
      last.copy(q)
    }
    assert.ok(mover.hitCount>=3)
    assert.equal(mover.palette[HEADER*4],123)
  }
})

test('standing toe to toe spends a new Meshy take on every blow without rewinding the recoveries', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  for (const breed of ['goblin','visitor','acolyte','hollow','reptile','draugr','skeleton','werewolf'] as const) {
    const rig = sentryRig(breed)
    for (const fps of [30,60,120]) {
      const kind = rig.species.kind
      const warningDuration = kind === 'grunt' ? .27 : .48
      const enemy = {id:1,generation:2,x:0,y:0,radius:.4,guise:breed,kind,warningDuration} as Enemy
      mover.reset(enemy,breed)
      mover.nextAlternate = false
      const step = 1/fps
      let take: string | undefined
      for (let hit=0;hit<4;hit++) {
        for (let i=0;i<warningDuration*fps;i++) {
          enemy.telegraph = warningDuration - i*step
          enemy.attackTimer = 0
          view['duel'](mover,rig,enemy,step)
        }
        enemy.telegraph = 0
        enemy.attackTimer = .78
        view['duel'](mover,rig,enemy,step)
        assert.equal(mover.strikeCount,hit+1,breed)
        assert.notEqual(mover.strikeTake!.clip,take,breed)
        if (rig.armed) assert.equal(mover.strikeMirror,false)
        assert.equal(mover.strikeAt,mover.strikeTake!.contact)
        take = mover.strikeTake!.clip
        const seen = mover.strikeCount
        for (let i=1;i<.78*fps;i++) {
          const at = mover.strikeAt
          enemy.attackTimer = .78-i*step
          view['duel'](mover,rig,enemy,step)
          if (seen === mover.strikeCount) {
            assert.ok(mover.strikeAt >= at && mover.strikeAt <= at+1.17*step,breed)
          }
        }
      }
    }
  }
})

test('armed walkers keep a low free hand without changing the weapon, stride or run', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0], take = new Pose()
  for (const id of ['skeleton','acolyte','goblin','goatman'] as const) {
    const {motion} = sentryRig(id)
    const file = readFileSync(new URL('../public/media/'+id+'.glb',import.meta.url))
    const {parents} = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString()).scenes[0].extras
    const rig = new Skeleton(motion.joints,parents,motion.joints)
    const turns = new Float32Array(rig.count*4)
    const points = new Float32Array(rig.count*3)
    mover.reset({id:1,generation:2,x:0,y:0} as Enemy,id)
    mover.walk = 1
    for (let frame=0;frame<60;frame++) {
      mover.phase = frame/60
      mover.run = 0
      const pose = view['gait'](mover,motion)
      rig.solve(pose,turns,points)
      assert.ok(points[28]-points[22]<-.14,id+' wrist above low guard')
      assert.ok(Math.min(points[27]-points[21],points[42]-points[36])<.08,id+' two-handed reach')
      motion.sample(motion.walk,mover.phase*motion.walk.seconds,take)
      assert.deepEqual(pose.q.subarray(44),take.q.subarray(44))
      mover.run = 1
      motion.sample(motion.run,mover.phase*motion.run.seconds,take)
      assert.deepEqual(view['gait'](mover,motion),take)
    }
  }
})
