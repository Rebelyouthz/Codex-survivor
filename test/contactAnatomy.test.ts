import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { ContactMotion, contract } from '../src/contactMotion.ts'
import { DevilBats } from '../src/devilBat.ts'
import { CORE_JOINTS, MotionLibrary, Pose, Skeleton } from '../src/motion.ts'

const body = new Float32Array(6).fill(1)
const hit: CombatEvent = {
  weapon: 'pistol', source: 'pistol', type: 'hit', element: 'physical', zone: 'arm',
  x:0, y:0, z:1, dx:-1, dy:0, power:13, eccentricity: .32,
}
const shots: CombatEvent[] = [
  hit, {...hit,weapon:'longbow',source:'longbow'}, {...hit,weapon:'shotgun',source:'shotgun'},
  {...hit,element:'ice'}, {...hit,element:'fire'}, {...hit,element:'electric'},
  {...hit,element:'electric',source:'lightning',powerId:'lightning'}, {...hit,weapon:'katana',source:'katana'},
]
const media = (name: string) => readFileSync(new URL('../public/media/' + name, import.meta.url))

test('weapon and element responses keep the real skeleton link lengths on every shared rig', () => {
  const file = media('bestiary.bin')
  const library = new MotionLibrary(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer)
  const contact = new ContactMotion(), p = new Pose()
  for (const id of BREEDS) {
    if (id === 'mothman') continue
    const glb = media(id + '.glb')
    const data = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString())
    const { joints, parents } = data.scenes[0].extras
    const rig = new Skeleton(joints, parents, library.rest)
    const turns = new Float32Array(joints.length * 4)
    const points = new Float32Array(joints.length * 3)
    for (const dying of [false, true]) {
      const poses = new Set<string>()
      for (const e of shots) {
        contact.read(e, -.8, .6, 8)
        for (const u of [.1, .32, .8]) {
          library.sample(dying ? 'dieFall' : 'stand', u, p)
          contact.pose(p, u, 1, body, dying)
          if (contact.reflex === 'arc') contract(p, u, .92, body)
          rig.solve(p, turns, points)
          for (let j = 1; j < CORE_JOINTS; j++) {
            const a = 3 * j, b = 3 * parents[j]
            const measure = (v: Float32Array) => Math.hypot(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2])
            assert.ok(Math.abs(measure(points) - measure(rig.rest)) < .00005, id + ' joint ' + j)
          }
          if (u === .32) poses.add(Array.from(points, v => v.toFixed(3)).join(','))
        }
      }
      assert.equal(poses.size, shots.length, id)
    }
  }
})

test('the charged round flexes only the hit arm, with no phantom wrist and no lingering offset', () => {
  const contact = new ContactMotion()
  const sample = (event: CombatEvent, extent: Float32Array, u: number) => {
    const p = new Pose()
    contact.read(event, -1, 0, 3)
    contact.pose(p, u, .9, extent, false)
    return p.q
  }
  for (const arm of [-1, 1]) {
    const base = {...hit,eccentricity:arm}
    const arc = {...shots[5],eccentricity:arm}
    const a = sample(base, body, .21)
    const b = sample(arc, body, .21)
    const elbow = arm > 0 ? 13 : 8
    for (let j = 0; j < CORE_JOINTS; j++) {
      const same = a.subarray(j*4,j*4+4).every((v,k) => b[j*4+k] === v)
      assert.equal(same, j < elbow || j > elbow + 2)
    }
    const partial = body.slice()
    partial[arm > 0 ? 3 : 2] = .15
    const c = sample(arc, partial, .21)
    assert.deepEqual(c.subarray(elbow*4,elbow*4+4), c.subarray((elbow-1)*4,elbow*4))
    assert.deepEqual(sample(arc, body, 1), new Pose().q)
    assert.deepEqual(sample(arc, body, 0), new Pose().q)
  }
})

test('contact data is sampled once, accounting for height, side, piercing and external damage', () => {
  const contact = new ContactMotion()
  const e = {...hit, scatter:-.87}
  contact.read(e, 0, 7, .1)
  e.eccentricity = -1
  assert.equal(contact.node, 9)
  assert.equal(contact.across, 1)
  contact.read({...e,scatter:.68,exitX:0}, 0, -4, .1)
  assert.equal(contact.node, 4)
  assert.ok(contact.transfer < 1)
  contact.read({...e,source:'pet',element:'electric'}, 1, 0, .1)
  assert.equal(contact.load, 'other')
  assert.notEqual(contact.reflex, 'current')
})

test('the same bat stalls, trails or locks its wings by contact and pellets do not restart the beat', t => {
  const sim = new CombatSim({ seed: 414 })
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e = sim.enemies.find(enemy => enemy.active)!
  const bats = new DevilBats()
  t.after(() => bats.dispose())
  const live = new Set<string>(), dead = new Set<string>()
  for (const shot of shots) {
    const event = {...shot,targetId:e.id,targetGeneration:e.generation}
    const dt = 1/60
    bats.clear()
    bats.live(e,0,dt,true,0)
    bats.hit(event)
    for (let i=0;i<4;i++) {
      bats.begin()
      bats.live(e,0,dt,true,0)
    }
    const b = bats['bats'][e.id]
    const before = b.hitTime
    bats.hit(event)
    assert.equal(b.hitTime, before)
    live.add([b.arm,b.wrist,b.fold,b.roll,b.pitch].map(v=>v.toFixed(4)).join(','))
    bats.fell({...event,type:'kill'},2,0)
    for(let i=0;i<8;i++){
      bats.begin()
      bats.finish(dt,undefined,0)
    }
    const fall = bats['falls'].find(f=>f.life)!
    dead.add([fall.arm,fall.wrist,fall.fold,fall.roll,fall.pitch].map(v=>v.toFixed(4)).join(','))
  }
  assert.equal(live.size, shots.length)
  assert.equal(dead.size, shots.length)
})

test('a severed arm transfers the impulse to its own shoulder or ribs, and a leg to the pelvis', () => {
  const reaction = new ContactMotion()
  const core = (1 << 10) - 1
  for (const eccentricity of [-.4, .4]) {
    const shoulder = eccentricity < 0 ? 4 : 7
    reaction.read({ ...hit, scatter: -.9, eccentricity }, 1, 0, 0)
    assert.equal(reaction.attachedNode(core), shoulder + 2)
    assert.equal(reaction.attachedNode(core & ~(6 << shoulder)), shoulder)
    assert.equal(reaction.attachedNode(core & ~(7 << shoulder)), 1)
    reaction.read({ ...hit, zone: 'leg', eccentricity }, 1, 0, 0)
    assert.equal(reaction.attachedNode(core), 0)
  }
})

test('katana directions survive event reuse and a fatal stab loses the far leg later', () => {
  const contact = new ContactMotion()
  const blade: CombatEvent = {...hit,weapon:'katana',source:'katana',zone:'core'}
  for (const dying of [false,true]) {
    const poses = new Set<string>()
    for (const cut of ['','stab','plunge','rising','spin','crosscut','draw'] as const) {
      blade.bladeCut = cut
      contact.read(blade,-1,0,1)
      blade.bladeCut = undefined
      const p = new Pose()
      contact.pose(p,.35,1,body,dying)
      poses.add(Array.from(p.q, n=>n.toFixed(3)).join(','))
      if (cut === 'stab') {
        const farLeg = p.q.slice(16*4,18*4)
        const rest = new Pose().q.slice(16*4,18*4)
        assert.equal(farLeg.every((q,i) => q === rest[i]), !dying)
      }
    }
    assert.equal(poses.size,7)
  }
  contact.read({...blade,source:'launch'},-1,0,1)
  assert.equal(contact.cut,'rising')
  contact.read(hit,-1,0,1)
  assert.equal(contact.cut,undefined)
  assert.equal(contact.pace,1)
})

test('a stream of pellets cannot keep the first reaction alive or turn a later salvo into another pellet', t => {
  const sim = new CombatSim({ seed: 414 })
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e = sim.enemies.find(enemy => enemy.active)!
  const bats = new DevilBats()
  t.after(() => bats.dispose())
  const event = {...hit, targetId:e.id, targetGeneration:e.generation}
  for (const hz of [30,60,120]) {
    const dt = 1/hz
    bats.clear()
    bats.live(e,0,dt,true,0)
    bats.hit(event)
    const b = bats['bats'][e.id]
    const first = b.hitTime
    assert.ok(first > .10)
    for (let frame=1; frame<=hz/10; frame++) {
      bats.begin()
      bats.live(e,0,dt,frame%2===0,0)
      for(let j=0;j<4;j++) bats.hit(event)
      if (frame === hz/10) assert.ok(b.hitTime > first*.8, 'a new shot opens after 100ms')
      else assert.ok(Math.abs(b.hitTime-(first-frame*dt))<1e-8, 'pellet extends recovery')
    }
  }
})
