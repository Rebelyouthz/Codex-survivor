import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Quaternion, Vector3 } from 'three'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingBody, StoneFlight } from '../src/ringBody.ts'
import { RingRig } from '../src/ringRig.ts'

const bytes = Uint8Array.from(readFileSync(new URL('../public/media/ringbreaker.rig', import.meta.url))).buffer
const sim = {} as CombatSim

function actor() {
  const b = new RingBody()
  const rig = new RingRig(bytes)
  b['attach'](rig)
  return { b, rig }
}

test('the mobile and full Ringbreaker have matching Meshy joint weights and distinct motion takes', () => {
  const { rig } = actor()
  for (const suffix of ['', '.small']) {
    const model = readFileSync(new URL('../public/media/ringbreaker' + suffix + '.glb', import.meta.url))
    const json = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)).toString())
    const position = json.meshes[0].primitives[0].attributes.POSITION
    assert.equal(json.accessors[position].count, rig.weights.count)
  }
  assert.equal(rig.bones.length, 28)
  for (let i = 0; i < rig.weights.count; i++) {
    let w = 0
    for (let j = 0; j < 4; j++) {
      assert.ok(rig.joints.getComponent(i, j) < rig.bones.length)
      w += rig.weights.getComponent(i, j)
    }
    assert.ok(Math.abs(1 - w) < 1e-5)
  }
  assert.notDeepEqual(rig.clips.sweep.angles, rig.clips.pound.angles)
  assert.notDeepEqual(rig.clips.throw.angles, rig.clips.hammer.angles)
  assert.notDeepEqual(rig.clips.walk.angles, rig.clips.run.angles)
})

test('the stone follows both palms, clears the helm and releases on the upswing even across skipped frames', () => {
  const { b, rig } = actor()
  const up = new Vector3(0, 1, 0)
  for (const health of [1800, 450]) for (const range of [3, 7]) {
    const d = new RingDuel()
    const hero = { x: 0, y: range, z: 0 }
    d.wake({ health, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy, { x: 0, y: -1.6 }, hero, 30)
    const step = () => {
      d.check(hero)
      d.advance(hero, () => {})
    }
    for (let i = 0; i < 500 && d.mode !== 'smash' && d.mode !== 'hurl'; i++) step()
    assert.equal(d.mode, range === 7 ? 'hurl' : 'smash')
    const fast = new StoneFlight()
    const slow = Array.from({ length: 5 }, () => new StoneFlight())
    const centre = new Vector3(), sample = new Vector3(), angle = new Quaternion()
    while (d.mode === 'smash' || d.mode === 'hurl') {
      b.pose(d, sim)
      const prev = centre.y
      const f = fast.place(d, b.hand, centre, b.shaft, angle)
      if (!f) {
        const axis = up.clone().applyQuaternion(angle)
        const distance = (point: Vector3) => {
          const t = Math.max(-1.53, Math.min(1.53, point.clone().sub(centre).dot(axis)))
          return centre.clone().addScaledVector(axis, t).distanceTo(point)
        }
        assert.ok(distance(rig.marker(5, 0, 3.8, 0, sample)) > 0.85)
        assert.ok(distance(rig.marker(5, 0, 4.52, 0, sample)) > 0.55)
        assert.ok(distance(rig.marker(16, -2.175, 3.19, 0.11, sample)) < 0.45)
        if (range === 3) assert.ok(distance(rig.marker(11, 2.175, 3.19, 0.11, sample)) < 0.45)
      }
      if (range === 7 && Math.abs(d.age - d.windup * d.stoneRelease) < 1) assert.ok(centre.y > prev)
      slow[d.age % 2].place(d, b.hand, sample)
      assert.ok(sample.distanceTo(centre) < 0.03)
      slow[2 + d.age % 3].place(d, b.hand, sample)
      assert.ok(sample.distanceTo(centre) < 0.07)
      step()
    }
  }
})

test('the passage waits for the real body and wakes the boss once on recovery', () => {
  const run = new CombatSim({ route: true, ringbreaker: true, profileLevel: 4, expedition: true })
  const door = run.objectives[3]
  run.objectives[0].complete = true
  run.kills = run.passageGoal(door)
  run.player.x = door.x
  run.player.y = door.y + 3
  run.ringBodyReady = false
  const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
  for (let i = 0; i < 60; i++) run.step(idle)
  assert.equal(run.guardian!.mode, 'sleep')
  assert.equal(run.guardian!.foe, undefined)
  assert.equal(door.complete, false)
  run.ringBodyReady = true
  run.step(idle)
  const foe = run.guardian!.foe
  assert.ok(foe)
  assert.equal(run.guardian!.mode, 'rise')
  run.step(idle)
  assert.equal(run.guardian!.foe, foe)
})

test('weapon impulses vary both the pursuit and the release while leaving the collar and visible strikes anchored', () => {
  const rig = new RingRig(bytes)
  const hit = { type:'hit', weapon:'pistol', element:'physical', zone:'head', power:20, dx:1, dy:0,
    x:0, y:0, z:1, targetId:8, targetGeneration:2, responseVariant:0 } as const
  const living = new Set(), arms = new Set(), collars = new Set(), stone = new Set(), feet = new Set()
  const key = (i: number, end: number) => rig.bones.slice(i,end).flatMap(b => b.matrixWorld.elements)
    .map(x=>Math.round(x*1e5)).join(',')
  const shots = [
    {weapon:'shotgun',pelletTravel:1}, {weapon:'shotgun',pelletTravel:7},
    {weapon:'longbow'}, {weapon:'katana',bladeCut:'rising'}, {powerId:'meteor'},
    {powerId:'lightning', element:'electric'}, {round:'electric', element:'electric'}, {round:'armor'}
  ] as const
  for (const add of shots) {
    const d = new RingDuel()
    d.foe = {id:8,generation:2} as Enemy
    d.mode = 'hunt'
    d.noteContact({...hit, ...add})
    const at = {...d.recoil}
    d.clock = 7
    d.noteContact({...hit,lingering:true})
    assert.deepEqual(d.recoil,at)
    rig.pose(d)
    const pose = key(1,18)
    living.add(pose)
    feet.add(key(18,28))
    rig.pose(d)
    assert.equal(key(1,18),pose, 'a paused picture is stable')
    d.mode = 'hurl'
    d.age = 36
    rig.pose(d)
    stone.add(key(0,18))
    d.mode = 'finish'
    d.moving = true
    d.phase = 1
    d.age = 55
    rig.pose(d)
    collars.add(key(0,8))
    arms.add(key(8,18))
  }
  assert.equal(living.size, shots.length)
  assert.ok(arms.size >= 5)
  assert.equal(collars.size,1)
  assert.equal(stone.size,1)
  assert.equal(feet.size,1)
})
