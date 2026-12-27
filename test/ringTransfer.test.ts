import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import type { CombatSim, Enemy } from '../src/combat.ts'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingBody } from '../src/ringBody.ts'
import { RingCamera } from '../src/ringCamera.ts'
import { finishMotion } from '../src/ringHero.ts'
import { LivRig } from '../src/livRig.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'

function duel() {
  const d = new RingDuel()
  d.mode = 'finish'
  d.foe = { x: 0, y: 0 } as Enemy
  d.start.y = 4.5
  d.moving = true
  return d
}

test('Liv transfers weight over several frames when launching and landing', (t) => {
  const d = duel(), b = new RingBody(), rig = new LivRig()
  t.after(() => rig.dispose())
  for (const [phase, first, last] of [[0, 10, 21], [1, 63, 76]]) {
    d.phase = phase
    let previous: Vector3 | undefined, velocity: Vector3 | undefined
    for (d.age = first; d.age <= last; d.age++) {
      d.clock++
      b.pose(d, {} as CombatSim)
      const { hero } = finishMotion(d, b, rig, d.clock / 60)
      if (previous) {
        const step = hero.clone().sub(previous)
        if (velocity) assert.ok(step.distanceTo(velocity) < 0.07, 'one-frame change in velocity at ' + d.age)
        velocity = step
      }
      previous = hero.clone()
    }
  }
})

test('the tip enters once and stays aligned with the moving neck until withdrawn', (t) => {
  const d = duel(), b = new RingBody(), rig = new LivRig()
  t.after(() => rig.dispose())
  d.phase = 2
  for (const angle of [0, 1.24, -2.35]) {
    d.face = angle
    let previous = -Infinity
    for (d.age = 26; d.age <= 50; d.age++) {
      d.clock++
      b.pose(d, {} as CombatSim)
      finishMotion(d, b, rig, d.clock / 60)
      const tip = rig.right.localToWorld(new Vector3(curve(1) + 0.022, 0, KNOT_TIP))
      const axis = tip.clone().sub(rig.right.getWorldPosition(new Vector3())).normalize()
      const delta = tip.sub(b.neck)
      const depth = delta.dot(axis)
      assert.ok(delta.cross(axis).length() < 0.001)
      if (d.age === 30) assert.ok(Math.abs(depth) < 0.001)
      if (d.age === 46) assert.ok(depth > 0.23)
      assert.ok(d.age <= 46 ? depth > previous : depth < previous, 'reversed thrust at ' + d.age)
      previous = depth
    }
  }
})

test('contact initiates the reaction and camera recoil is independent of prompt wait', () => {
  const d = duel(), b = new RingBody(), lens = new RingCamera()
  const scene = new Scene(), camera = new PerspectiveCamera(54, 390 / 844)
  const liv = { hero: new Vector3(), muzzle: new Vector3(), blade: new Vector3() }
  for (const [phase, contact] of [[2, 30], [3, 23]]) {
    d.phase = phase
    d.age = contact - 5
    b.pose(d, {} as CombatSim)
    const head = b.visor.clone()
    d.age = contact
    b.pose(d, {} as CombatSim)
    assert.ok(head.distanceTo(b.visor) < 1e-6)
    d.age += 2
    b.pose(d, {} as CombatSim)
    assert.ok(head.distanceTo(b.visor) > 0.001)
    lens.frame(scene, camera, d, b, liv, false, true)
    const eye = camera.position.clone()
    d.clock += 27
    lens.frame(scene, camera, d, b, liv, false, true)
    assert.ok(eye.equals(camera.position))
    lens.frame(scene, camera, d, b, liv, false, false)
    assert.ok(!eye.equals(camera.position))
  }
  lens.clear()
})

test('one continuous press cannot solve successive Ringbreaker prompts', () => {
  const d = duel()
  d.moving = false
  for (let i = 0; i < 28; i++) d.execute(false)
  const step = d.phase
  for (let i = 0; i < 320; i++) d.execute(true)
  assert.equal(d.phase, step + 1)
  assert.ok(d.misses > 0)
  d.execute(false)
  d.execute(true)
  assert.ok(d.moving)
})
