import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BREEDS, SPECIES, FLIGHT, type Breed } from '../src/bestiary.ts'
import { CombatSim } from '../src/combat.ts'
import { DevilBats } from '../src/devilBat.ts'
import { characterPose, strideArms, strikeClock, strikePose } from '../src/characterMotion.ts'
import { blend, CORE_JOINTS, MotionLibrary, Pose, Skeleton, swing } from '../src/motion.ts'

const raw = readFileSync(new URL('../public/media/bestiary.bin', import.meta.url))
const library = new MotionLibrary(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
const cast: Breed[] = ['dogman','werewolf','wendigo','grey','mantid','veil']
function rigOf(id: Breed) {
  const glb = readFileSync(new URL('../public/media/'+id+'.glb', import.meta.url))
  const {joints,parents} = JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).scenes[0].extras
  return new Skeleton(joints,parents,library.rest,id === 'mantid' ? .45 : 0)
}
test('hunter strides keep clear ankles and preserve the planted toe and stride length', () => {
  for (const id of cast) {
    const species = SPECIES[id]
    const rig = rigOf(id)
    const p = new Pose(), q = new Float32Array(rig.count*4), v = new Float32Array(rig.count*3)
    for (const clip of [species.walk,species.run]) {
      if (!clip) continue
      for (const mirror of [false,true]) for (let frame=0;frame<60;frame++) {
        const u = frame/60
        library.sample(clip,u*library.clips[clip].seconds,p,mirror)
        rig.solve(p,q,v)
        const left = v[54], right = v[66], soles = p.q.slice(72,80)
        strideArms(p,id,rig,1,clip===species.run ? 1 : 0,1)
        characterPose(p,id,u,1,0,0,1,rig)
        rig.solve(p,q,v)
        assert.ok(v[68]-v[56]>.065,id+'/'+clip+' crossed ankles at '+frame)
        assert.ok(Math.abs(left-v[54])<1e-5 && Math.abs(right-v[66])<1e-5,id+'/'+clip)
        assert.deepEqual(p.q.slice(72,80),soles)
      }
    }
  }
})

test('resting hands hang under the shoulders and moving arms counter the actual foot cycle', () => {
  // The pistol marksman aims two-handed, Rimejaw walks on its forefeet, the bat flies.
  for (const id of BREEDS) {
    if (id === 'quiet' || id === 'rimejaw' || id === 'mothman') continue
    const hunter = cast.includes(id)
    const species = SPECIES[id]
    const rig = rigOf(id)
    const p = new Pose(), q = new Float32Array(rig.count*4), v = new Float32Array(rig.count*3)
    for (const clip of ['stand',species.walk,species.run] as const) {
      if (!clip) continue
      const moving = clip !== 'stand'
      let product = 0, arms = 0, legs = 0
      for (const mirror of [false,true]) for (let frame=0;frame<60;frame++) {
        const u = frame/60
        library.sample(clip,u*library.clips[clip].seconds,p,mirror)
        swing(p,1,15,0,0,1,-species.hunch*.5)
        swing(p,3,15,0,0,1,-species.hunch*.5)
        strideArms(p,id,rig,moving ? 1 : 0,clip === species.run ? 1 : 0,1)
        characterPose(p,id,u,moving ? 1 : 0,0,0,1,rig)
        rig.solve(p,q,v)
        for (const shoulder of [21,36]) {
          const drop = v[shoulder+1]-v[shoulder+7]
          assert.ok(drop > (moving ? .1 : hunter ? .2 : .18), id+'/'+clip+' raised wrist')
          assert.ok(Math.abs(v[shoulder+8]-v[shoulder+2]) < .16, id+'/'+clip+' wide arms')
        }
        if (id === 'dogman' || id === 'werewolf') assert.ok(v[16] > .63,id+'/'+clip+' low muzzle')
        const step = v[66]-v[54], reach = v[42]-v[27]
        product += step*reach
        arms += reach*reach
        legs += step*step
      }
      if (moving) {
        assert.ok(arms/120 > (hunter ? .003 : .0005),id+'/'+clip+' static wrists')
        assert.ok(product / Math.sqrt(arms*legs) < (hunter ? -.8 : -.55),id+'/'+clip+' out of phase')
      }
    }
  }
})

test('capture hits the combat tick, including the first leap collision, on both leads', () => {
  for (const id of cast) {
    const species = SPECIES[id]
    const rig = rigOf(id)
    const q = new Float32Array(rig.count*4), v = new Float32Array(rig.count*3)
    for (const [index,attack] of species.strikes.entries()) {
      const {clip,windup,recovery} = attack
      const {contact} = library.clips[clip]
      const sim = new CombatSim({seed:82})
      sim['spawnEnemy'](species.kind,sim.player.x+1,sim.player.y,id)
      const e = sim.enemies.find(a=>a.active)!
      e.strike = index
      e.strikeTime = 0
      let emitted = 0, grazed = 0
      for (let f=1;f<(windup+recovery)*60;f++) {
        sim['strikeStep'](e,species,attack,-1,0,1)
        if (!grazed && e.grazed) grazed = f
        if (!emitted && sim.events.some(a=>a.type==='attack' && a.breed===id)) emitted = f
      }
      assert.ok(emitted >= windup*60-1e-6 && emitted <= windup*60+1.0001,id+'/'+clip)
      if (attack.shape === 'leap') assert.ok(grazed && grazed/60 >= windup-FLIGHT && grazed < emitted)
      for (const mirror of [false,true]) {
        const history = new Float32Array(CORE_JOINTS*4)
        let weight = 0, last: Pose | undefined
        for (let f=0;f<(windup+recovery)*60;f++) {
          const t = f/60, fade = Math.min(1,(windup+recovery-t)/.24)
          weight += (fade*fade*(3-2*fade)-weight)*(1-Math.exp(-16/60))
          const at = strikeClock(clip,t,windup,contact)
          const capture = library.sample(clip,at,new Pose(),mirror)
          if (clip === 'pounce') capture.x *= .12
          const p = library.sample('stand',t,new Pose(),mirror)
          strideArms(p,id,rig,0,0,1)
          blend(p,capture,weight,0,CORE_JOINTS,history)
          strikePose(p,id,clip,at,contact,mirror,weight)
          characterPose(p,id,0,0,weight,0,1,rig)
          if (last) for (let j=4;j<64;j+=4) {
            const a = last.q, b = p.q
            const dot = Math.abs(a[j]*b[j]+a[j+1]*b[j+1]+a[j+2]*b[j+2]+a[j+3]*b[j+3])
            assert.ok(dot > Math.cos(Math.PI/8), id+'/'+clip+' jump at '+f+' joint '+j/4)
          }
          last = p
          if (f !== emitted && (!grazed || f !== grazed)) continue
          rig.solve(p,q,v)
          if (f === emitted) assert.ok(Math.abs(at-contact) < .017)
          const lead = mirror ? 27 : 42
          if (clip === 'claw') {
            assert.ok(v[lead] > .21 && Math.abs(v[lead+2]) < .24,id+' off target')
            assert.ok(Math.abs(v[2]) < .08,id+' outside sector')
          } else if (clip === 'pounce') {
            assert.ok(Math.max(v[27],v[42]) > .29,id+' late pounce')
          } else if (id === 'mantid') {
            assert.ok(v[44]>v[29] && Math.min(v[27],v[42])>.22,'hooks crossed')
          } else if (id === 'grey') {
            assert.ok(Math.min(v[27],v[42]) > .17,'palms not extended')
          } else if (clip === 'slam') {
            assert.ok(Math.max(v[28],v[43])<.37,'high ground slam')
          }
        }
      }
    }
  }
})

test('Sable Devil brakes at landing and closes its jaws at bite contact, at 30, 60 and 120 fps', t => {
  const sim = new CombatSim({seed:230})
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e = sim.enemies.find(a=>a.active)!
  const view = new DevilBats()
  t.after(()=>view.dispose())
  for(const hz of [30,60,120]) for(const [index,s] of SPECIES.mothman.strikes.entries()) {
    view.clear()
    e.strike = index
    let raised = 0, middle = 0, bite = 0, jaw = 0, brake = 0
    for (let i=0;i<(s.windup+s.recovery)*hz;i++) {
      const time = i/hz
      e.strikeTime = time
      e.telegraph = Math.max(0,s.windup-time)
      view.begin()
      view.live(e,0,1/hz,true,1)
      const b = view['bats'][e.id]
      if (i===Math.round((s.windup-FLIGHT-.04)*hz)) raised = b.arm
      if (i===Math.round((s.windup-.19)*hz)) {middle = b.fold; jaw = b.jaw}
      if (i===Math.round(s.windup*hz)) bite = b.jaw
      if (i===Math.round((s.windup+.08)*hz)) brake = b.fold
    }
    if (s.shape==='leap') assert.ok(raised>.66 && middle>.7 && brake<middle-.18)
    else assert.ok(jaw>.3 && bite<jaw-.14)
  }
})
