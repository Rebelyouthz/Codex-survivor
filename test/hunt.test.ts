import { test, type TestContext } from 'node:test'
import { SkinnedMesh, Vector3 } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function hunt() {
  const s = new CombatSim({
    route: true,
    expedition: true,
    profileLevel: 4,
    skills: ['execution', 'block'],
    autoPowers: { aura: 0, meteor: 0 },
    maxHealth: 500,
  })
  s.tick = 2100
  s['spawnTimer'] = 500
  s['spawnEnemy']('ram', 4)
  const e = s.enemies.find((e) => e.active)!
  return { s, e }
}
test('only one Skinwalker hunts at a time and a reused enemy slot loses its identity', () => {
  const { s, e } = hunt()
  assert.ok(e.hunter)
  s['spawnEnemy']('ram', 4)
  assert.equal(s.enemies.filter((e) => e.active && e.hunter).length, 1)
  e.x = 1.5
  e.y = 0
  e.health = 5
  s.step({ ...aim, special: true })
  assert.ok(s.events.some((e) => e.type === 'kill' && e.hunter))
  assert.ok(s.pickups.some((p) => p.active && p.kind === 'xp' && p.rarity === 4))
  s['spawnEnemy']('grunt', 2)
  assert.equal(e.hunter, false)
})
test('missing a hunter rush generates one committed return telegraph, not an infinite charge', () => {
  const { s, e } = hunt()
  Object.assign(e, { x: 4, y: 3, chargeX: -1, chargeY: 0, chargeTime: 0.46, returnPounce: true })
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.ok(e.telegraph > 0 && !e.returnPounce)
  const heading = e.chargeX
  s.player.y = -4
  for (let i = 0; i < 30; i++) s.step(aim)
  assert.equal(e.chargeX, heading)
  assert.ok(e.chargeTime)
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.equal(e.telegraph, 0)
})

test('the close swipe stays committed, can miss, and has a parry window', () => {
  for (const mode of ['stand', 'sidestep', 'parry']) {
    const { s, e } = hunt()
    Object.assign(e, { x: 1.75, y: 0, attackTimer: 0 })
    s.step(aim)
    assert.ok(e.swiping && !e.returnPounce)
    if (mode === 'sidestep') s.player.x = 3.45
    const start = s.player.health
    for (let i = 0; i < 36 && e.swiping; i++) s.step({ ...aim, block: mode === 'parry' && e.telegraph <= 0.06 })
    assert.ok(!e.swiping && e.followThrough && !e.chargeTime)
    assert.equal(s.player.health < start, mode === 'stand')
    if (mode === 'parry') assert.ok(e.knockX > 0)
  }
})

test('limb trauma stops a return pounce and clears on slot reuse', () => {
  for (const zone of ['leg', 'arm'] as const) {
    const { s, e } = hunt()
    e.returnPounce = true
    s['hit'](e, e.health * 0.51, 'katana', 'physical', 1, 0, zone, 'katana')
    assert.ok(e.health > 0 && !e.returnPounce)
    assert.equal(!!e.torn, zone === 'arm')
    assert.equal(e.limping, zone === 'leg')
    s['hit'](e, 999, 'katana', 'physical', 1, 0, 'core', 'katana')
    s['spawnEnemy']('grunt', 2)
    assert.ok(e.active && !e.limping && !e.torn && !e.swiping)
  }
})

import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { SkinwalkerView } from '../src/skinwalker.ts'
async function source(t: TestContext, small = false) {
  const globals = globalThis as Record<string, unknown>
  for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => {
      delete globals[k]
    })
  }
  const data = readFileSync('public/media/skinwalker' + (small ? '.small' : '') + '.glb')
  assert.ok(data.byteLength < (small ? 1_100_000 : 1_350_000))
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(new Uint8Array(data).buffer, '')
}
async function rig(t: TestContext, small = false) {
  const { scene, animations } = await source(t,small)
  const view = new SkinwalkerView()
  t.after(() => view.dispose())
  view.bind(scene,animations)
  return { view, scene, animations }
}

test('the shipped hunter rig sheds two distinct pieces, resets and respects blood settings', async (t) => {
  const { view } = await rig(t)
  const damage = view['damage']!
  const g = damage['mesh'].geometry
  const count = g.index!.count
  for (const blood of [1, 0]) {
    const { s, e } = hunt()
    view.draw(e, 0, 0.016, blood)
    s['hit'](e, e.health * 0.51, 'shotgun', 'physical', 1, 0, 'arm', 'shotgun')
    assert.ok(
      view.hit(
        s.events.find((v) => v.type === 'hit')!,
        blood,
      ),
    )
    view.draw(e, 0, 0.016, blood)
    const remaining = g.drawRange.count
    assert.equal(remaining < count, !!blood)
    s['hit'](e, 999, 'katana', 'physical', 1, 0, 'head', 'katana')
    assert.ok(
      view.down(
        s.events.find((v) => v.type === 'kill')!,
        blood,
      ),
    )
    view.begin(0.2, 0, blood, () => {})
    assert.equal(g.drawRange.count < remaining, !!blood)
    assert.equal(damage['next'], 2 * blood)
    view.clear()
    assert.equal(g.drawRange.count, count)
    assert.equal(damage['next'], 0)
  }
})

test('the first map cycles through three distinct close attacks and keeps the unique hunter rig', () => {
  const { s, e } = hunt()
  assert.equal(e.guise, undefined)
  const moves = []
  for (let i = 0; i < 4; i++) {
    Object.assign(e, { x: 1.75, y: 0, attackTimer: 0, followThrough: 0 })
    s.step(aim)
    assert.ok(e.swiping)
    for (let n = 0; n < 60 && e.swiping; n++) s.step(aim)
    moves.push(e.rakeStyle)
  }
  assert.deepEqual(moves, [0, 1, 2, 0])
})

test('all three claw strokes travel continuously through contact at 60 Hz', async (t) => {
  const { view, scene } = await rig(t)
  const arms = ['frontUprR', 'frontUprL', 'spine_03', 'chest'].map((name) => scene.getObjectByName(name)!)
  const left = scene.getObjectByName('frontFootL')!,
    right = scene.getObjectByName('frontFootR')!
  for (const style of [0, 1, 2]) {
    const { e } = hunt()
    let max = 0
    const l = new Vector3(),
      r = new Vector3()
    const wind = [0.54, 0.46, 0.83][style]
    for (let n = -60; n <= 40; n++) {
      const prev = arms.map((a) => a.quaternion.clone())
      const u = n / 60
      Object.assign(e, {
        rakeStyle: style,
        swiping: u < 0 && u >= -wind,
        telegraph: u >= -wind && u < 0 ? -u : 0,
        followThrough: u < 0 ? 0 : Math.max(0, 0.42 - u),
      })
      view.draw(e, 0, 1 / 60, 0)
      left.getWorldPosition(l)
      right.getWorldPosition(r)
      if (n === -9 && style === 2) assert.ok(l.y > 1.3 && r.y > 1.65, 'both paws rise before the slam')
      if (n === 0) {
        const {snarl,pounce,lunge} = view['motion']!['actions']
        assert.equal([snarl,pounce,lunge][style]!.weight,1)
        const lead = Math.max(l.z,r.z)-e.y
        assert.ok(lead > 1.65 && lead <= 2.24, 'a real paw reaches the warning sector on contact')
        if (style === 0) assert.ok(l.y>1.2 && r.y>1.2, 'rake lands high')
        if (style === 1) assert.ok(l.z-r.z>.65 && r.y<.5, 'one paw leads the pounce')
        if (style === 2) assert.ok(l.y<.75 && r.y<1.1, 'the airborne slam drives both paws down')
      }
      if (n > -60) arms.forEach((a, i) => (max = Math.max(max, a.quaternion.angleTo(prev[i]))))
    }
    assert.ok(max < 0.36, 'style ' + style + ' peak radians per frame ' + max)
    view.clear()
  }
})

test('the phone rig plants and lifts all four paws from a slow stalk through a run', async (t) => {
  const { view, scene } = await rig(t, true)
  for (const speed of [0.8, 2.4, 4.2]) {
    const { e } = hunt()
    const paws = ['frontFootL', 'frontFootR', 'rearFootL', 'rearFootR'].map((name) => ({
      joint: scene.getObjectByName(name)!,
      previous: new Vector3(),
      point: new Vector3(),
      floor: Infinity,
      planted: 0,
      peak: 0,
    }))
    for (let frame = 0; frame < 360; frame++) {
      e.x += speed / 60
      assert.ok(view.draw(e, Math.PI / 2, 1 / 60, 0))
      if (frame < 60) continue
      for (const p of paws) {
        p.joint.getWorldPosition(p.point)
        // The export has separate toe joints. The ankle rocks above the pad when it rolls
        // off the ground. Measure support along the direction of travel at ground contact.
        if (Math.abs(p.point.x-p.previous.x) < speed/60*.25 && p.point.y<.24) p.planted++
        p.floor = Math.min(p.floor,p.point.y)
        p.peak = Math.max(p.peak,p.point.y)
        p.previous.copy(p.point)
      }
    }
    for (const p of paws) {
      assert.ok(p.planted > 20, p.joint.name + ' skates at ' + speed + ' m/s')
      assert.ok(p.floor > .04 && p.peak-p.floor > .11, p.joint.name + ' drags at ' + speed + ' m/s')
    }
    view.clear()
  }
})


test('both phone and desktop carry the same 69 original joints, weights and independent Meshy takes', async t => {
  const versions = await Promise.all([source(t,false),source(t,true)])
  const full = versions[0].scene.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  for (const {scene,animations} of versions) {
    const mesh = scene.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
    assert.equal(mesh.skeleton.bones.length,69)
    assert.equal(mesh.skeleton.boneInverses.length,69)
    assert.equal(mesh.geometry.attributes.position.count,8036)
    for (const key of ['skinWeight','skinIndex','position','uv'])
      assert.deepEqual(mesh.geometry.attributes[key].array,full.geometry.attributes[key].array)
    const sources = scene.userData.sources
    assert.deepEqual(animations.map(a=>a.name),
      ['walk','run','idle','snarl','pounce','lunge','flinch','back','death','fall','shot'])
    assert.equal(new Set(animations.map(a=>sources[a.name].sha256)).size,11)
    assert.equal(sources.shot.clip,'leopard_dead1')
    for (const clip of animations) {
      assert.equal(clip.tracks.filter(track=>track.name.endsWith('.quaternion')).length,36)
      assert.equal(clip.duration>.1,clip.name!=='shot')
      assert.equal(clip.tracks.find(track=>track.name==='root.position')!.times.length,scene.userData.floor[clip.name].length)
    }
  }
})

test('the hunter waits out a dropped download, retries the original body and never changes an existing foe', async t => {
  const model = await source(t)
  const globals = globalThis as Record<string,unknown>
  globals.window = {}
  t.after(()=>{ delete globals.window })
  const view = new SkinwalkerView()
  t.after(()=>view.dispose())
  view.slim = true
  const attempts:string[] = []
  let connected = false
  t.mock.method(console,'warn',()=>{})
  t.mock.method(GLTFLoader.prototype,'loadAsync',async (url:string)=>{
    attempts.push(url)
    if (!connected || url.includes('small')) throw Error('offline')
    return model
  })
  const sim = new CombatSim({route:true,expedition:true,profileLevel:4,hunterReady:()=>view.ready})
  sim.tick = 2100
  await view.prepare()
  assert.equal(view.ready,false)
  assert.equal(view.root.children.length,0)
  assert.equal(attempts.length,2)
  await view.prepare()
  assert.equal(attempts.length,2,'no per-frame retry storm')
  sim['spawnEnemy']('ram',5)
  const earlier = sim.enemies.find(e=>e.active)!
  assert.equal(earlier.hunter,false)
  assert.equal(sim['nextHunt'],2100)
  connected = true
  view['retryAt'] = 0
  await view.prepare()
  assert.equal(view.ready,true)
  assert.equal(attempts.length,4)
  assert.equal(view.root.children.length,1)
  sim['spawnEnemy']('ram',4)
  assert.equal(earlier.hunter,false)
  assert.equal(sim.enemies.filter(e=>e.active&&e.hunter).length,1)
})

test('weapon and zone choose hits and terminal takes, with attached wound origins and clean reuse', async t => {
  const {view} = await rig(t,true)
  const motion = view['motion']!
  for (const [weapon,zone,hit,fall] of [
    ['rifle','head','flinch','death'], ['shotgun','leg','back','fall'], ['katana','arm','flinch','fall'],
  ] as const) {
    const {s,e} = hunt()
    view.draw(e,0,.016,1)
    s['hit'](e,1,weapon,'physical',1,0,zone,weapon)
    view.hit(s.events.find(v=>v.type==='hit')!,1)
    view.draw(e,0,.06,1)
    assert.ok(motion['actions'][hit].weight>0)
    s['hit'](e,999,weapon,'physical',1,0,zone,weapon)
    view.down(s.events.find(v=>v.type==='kill')!,1)
    let pulses=0
    const trace = (x:number,z:number,y:number,kind:string) => {
      assert.ok(Number.isFinite(x+y+z))
      if (kind==='pulse') pulses++
    }
    view.begin(.28,0,1,trace)
    assert.equal(motion['actions'][fall].weight,1)
    if (weapon!=='rifle') assert.ok(pulses>0)
    view.begin(1.7,0,1,trace)
    assert.equal(motion['actions'].shot.weight,weapon==='rifle' ? 1 : 0)
    view.clear()
    assert.equal(view.root.visible,false)
  }
})

test('the airborne sample settles continuously into the committed return warning', async t => {
  const {view,scene} = await rig(t,true)
  const {e} = hunt()
  const limbs = ['frontUprL','frontUprR','rearFootR','rearFootL'].map(key=>scene.getObjectByName(key)!)
  for (const duration of [.78,.48]) {
    for(let i=0; i<Math.ceil((duration+.46)*60); i++) {
      const t = i/60, before = limbs.map(limb=>limb.quaternion.clone())
      Object.assign(e,{swiping:false,warningDuration:duration,telegraph:Math.max(0,duration-t),
        chargeTime:t>=duration ? duration+.46-t : 0})
      view.draw(e,0,1/60,0)
      if (i || duration<.78) limbs.forEach((limb,k)=>assert.ok(limb.quaternion.angleTo(before[k]!)<.36))
    }
  }
})

test('the quadruped mixes only its own Meshy takes across five recoveries and collapses', async t=>{
  const {view,scene} = await rig(t,true)
  const {s,e} = hunt()
  s['hit'](e,1,'pistol','physical',1,0,'core','pistol')
  const shot=s.events.find(v=>v.type==='hit')!
  const sampled=()=>{
    const q=['frontUprL','frontUprR','rearFootR','neck1'].flatMap(id=>scene.getObjectByName(id)!.quaternion.toArray())
    assert.ok(q.every(Number.isFinite))
    return q.map(n=>n.toFixed(3)).join(',')
  }
  const live=new Set(), fallen=new Set()
  for(let responseVariant=0;responseVariant<5;responseVariant++) {
    view.clear()
    view.draw(e,0,1/60,0)
    view.hit({...shot,responseVariant},0)
    for(let i=0;i<4;i++) view.draw(e,0,1/60,0)
    live.add(sampled())
    view.down({...shot,type:'kill',responseVariant},0)
    for(let i=0;i<36;i++) view.begin(1/60,0,0,()=>{})
    fallen.add(sampled())
  }
  assert.equal(live.size,5)
  assert.equal(fallen.size,5)
})
