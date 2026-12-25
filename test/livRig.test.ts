import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { LivRig } from '../src/livRig.ts'
import { Stride } from '../src/stride.ts'

function joint(rig: LivRig, name: string) {
  const part = rig.root.getObjectByName(name)
  assert.ok(part, name)
  return part
}

test('Liv is one skinned body and the shirt round her waist, with prop sockets in caller-owned space', () => {
  const rig = new LivRig()
  const meshes: THREE.Mesh[] = []
  rig.root.traverse((node) => {
    if (node instanceof THREE.Mesh) meshes.push(node)
  })
  assert.deepEqual(meshes.slice(1), [rig.sash.mesh])
  const [body] = meshes
  assert.ok(body instanceof THREE.SkinnedMesh)
  assert.ok(body.geometry.index!.count / 3 < 24000)
  rig.root.position.set(1, 2, 3)
  rig.root.rotation.y = 2
  rig.pose({ time: 0.4 })
  assert.deepEqual(rig.root.position.toArray(), [1, 2, 3])
  assert.equal(rig.root.rotation.y, 2)
  assert.equal(rig.right.parent, rig.root)
  assert.equal(rig.left.parent, rig.root)
  rig.root.updateMatrixWorld(true)
  body.computeBoundingBox()
  const bounds = body.boundingBox!
  assert.ok(Math.abs(bounds.min.y) < 0.02)
  assert.ok(bounds.max.y > 1.77 && bounds.max.y < 2.08)
  rig.dispose()
})

test('arms counter the stride, feet lift in turn and the shoulders turn with the arms', () => {
  const rig = new LivRig()
  const right = joint(rig, 'rightFoot')
  const left = joint(rig, 'leftFoot')
  for (const sign of [-1, 1]) {
    const run = { time: 1, move: 1, gait: (sign * Math.PI) / 2 }
    rig.pose(run)
    assert.ok(sign * (right.position.z - left.position.z) > 0.5)
    assert.ok(sign * (rig.right.position.z - rig.left.position.z) < -0.3)
    // The right shoulder goes back while the right foot goes ahead.
    assert.ok(sign * joint(rig, 'chest').rotation.y > 0.05)
    rig.pose({ ...run, gait: run.gait - Math.PI / 2 })
    assert.ok(sign * (right.position.y - left.position.y) > 0.1)
  }
  rig.dispose()
})

test('side steps preserve aim while a reload, recoil and guard move the hands', () => {
  const rig = new LivRig()
  const ready = { time: 1, weapon: 'machineGun' as const, move: 1, strafe: 1, forward: 0 }
  rig.pose({ ...ready, gait: Math.PI / 2 })
  const footX = joint(rig, 'rightFoot').position.x
  rig.pose({ ...ready, gait: -Math.PI / 2 })
  assert.ok(footX - joint(rig, 'rightFoot').position.x > 0.3)
  assert.ok(Math.abs(rig.right.rotation.y) < 0.05)
  const start = rig.right.position.clone()
  const support = rig.left.position.clone()
  assert.ok(support.z > start.z + 0.1)
  rig.pose({ ...ready, gait: -Math.PI / 2, recoil: 1 })
  assert.ok(start.z - rig.right.position.z > 0.04)
  rig.pose({ ...ready, gait: -Math.PI / 2, reload: 0.5 })
  assert.ok(support.distanceTo(rig.left.position) > 0.25)
  rig.pose({ ...ready, block: true })
  assert.ok(rig.left.position.y > support.y)
  rig.dispose()
})

test('a swing sweeps across the body and settles, tools track both grips', () => {
  const rig = new LivRig()
  const sword = { time: 1, weapon: 'katana' as const, facingRight: true }
  rig.pose(sword)
  const idle = rig.right.quaternion.clone()
  const direction = new THREE.Vector3()
  rig.pose({ ...sword, strike: 0.84 })
  assert.ok(rig.right.getWorldDirection(direction).x > 0.8)
  rig.pose({ ...sword, strike: 0.44 })
  assert.ok(rig.right.getWorldDirection(direction).x < -0.8)
  rig.pose({ ...sword, strike: 0.001 })
  assert.ok(idle.angleTo(rig.right.quaternion) < 0.01)
  rig.pose({ time: 1, tool: 0.3 })
  const high = rig.right.position.y
  rig.pose({ time: 1, tool: 0.78 })
  assert.ok(high - rig.right.position.y > 0.4)
  assert.ok(rig.right.position.distanceTo(rig.left.position) < 0.3)
  rig.dispose()
})

test('breath and secondary motion continue at rest, dashing lowers the body', () => {
  const rig = new LivRig()
  const chest = joint(rig, 'chest')
  const scarf = joint(rig, 'scarfTip')
  const hair = joint(rig, 'ponytailTip')
  rig.pose({ time: 0 })
  const start = [chest, scarf, hair].map((node) => node.position.clone())
  rig.pose({ time: 1.2 })
  for (const [index, node] of [chest, scarf, hair].entries()) assert.ok(node.position.distanceTo(start[index]) > 0.001)
  rig.pose({ time: 1.2, dash: 1 })
  assert.ok(chest.position.y < start[0].y - 0.1)
  rig.dispose()
})

test('repeating a fixed tick on high-refresh displays preserves the cloth pose', () => {
  const rig = new LivRig()
  const run = { time: 1 / 60, turn: 1, move: 1, gait: 1 }
  rig.pose(run)
  const tip = joint(rig, 'scarfTip')
  const sampled = tip.position.clone()
  rig.pose(run)
  assert.ok(tip.position.distanceTo(sampled) < 1e-8)
  rig.dispose()
})

test('work and combat stay in reach through the full action', () => {
  const rig = new LivRig()
  const arms = [joint(rig, 'leftArm'), joint(rig, 'rightArm')]
  for (let frame = 0; frame < 60; frame++) {
    const t = frame / 59
    const gait = t * Math.PI * 2
    for (const pose of [
      { tool: t },
      { weapon: 'katana' as const, stab: t, move: 1, forward: -1, gait },
      { weapon: 'machineGun' as const, move: 1, strafe: -1, forward: 0, gait },
    ]) {
      rig.pose({ time: t, ...pose })
      for (const arm of arms) assert.ok(arm.scale.y <= 1.07, arm.name + ' ' + arm.scale.y)
    }
  }
  rig.dispose()
})

test('the supporting foot stays where it was set down, at every speed and in every direction', () => {
  const rig = new LivRig()
  const contact = new THREE.Vector3()
  const stride = new Stride()
  for (const speed of [1.4, 3, 5.2, 7])
    for (const [forward, strafe] of [
      [1, 0],
      [0.7071, 0.7071],
      [0, -1],
      [-1, 0],
    ]) {
      const { cadence, half } = stride.pace(speed, forward)
      const low = new THREE.Vector3(Infinity, 0, Infinity),
        high = new THREE.Vector3(-Infinity, 0, -Infinity)
      for (let k = 0; k <= 12; k++) {
        const gait = Math.PI + half * 0.6 * (k / 6 - 1)
        const t = gait / cadence
        rig.root.position.set(strafe * speed * t, 0, forward * speed * t)
        rig.pose({ time: t, move: 1, speed, forward, strafe, gait })
        rig.footPosition(1, contact)
        low.min(contact)
        high.max(contact)
      }
      // A backwards run at full speed is quicker than legs can carry anyone. She skids a little.
      const slack = forward < 0 && speed > 5 ? 0.2 : 0.075
      assert.ok(
        Math.hypot(high.x - low.x, high.z - low.z) < slack,
        `${speed} ${forward} ${high.x - low.x} ${high.z - low.z}`,
      )
    }
  rig.dispose()
})

test('strides are as long and as quick as a person takes them', () => {
  const stride = new Stride()
  // Runners at five metres a second take about three steps a second, not five.
  const steps = (speed: number) => stride.pace(speed, 1).cadence / Math.PI
  assert.ok(steps(5.2) > 2.8 && steps(5.2) < 3.7, String(steps(5.2)))
  assert.ok(steps(1.4) > 1.4 && steps(1.4) < 2.4, String(steps(1.4)))
  let last = 0
  for (let v = 0.2; v < 9; v += 0.2) {
    assert.ok(steps(v) >= last - 0.12, `${v}: ${steps(v)} after ${last}`)
    last = steps(v)
  }
})

test('a rapid aim correction leads the feet without redirecting the stride', () => {
  const rig = new LivRig()
  const pose = { time: 1, weapon: 'rifle' as const, move: 1, gait: 1.4 }
  rig.pose(pose)
  const foot = joint(rig, 'rightFoot').position.clone()
  rig.pose({ ...pose, aimTurn: 0.68 })
  assert.ok(Math.abs(rig.right.rotation.y - 0.68) < 0.01)
  assert.ok(joint(rig, 'rightFoot').position.distanceTo(foot) < 0.001)
  rig.dispose()
})

test('scarf and ponytail remain finite through a dash, turn, frame hitch and resume', () => {
  const rig = new LivRig()
  let time = 0
  for (let i = 0; i < 100; i++) {
    time += i % 17 === 0 ? 0.23 : i % 23 === 0 ? 0.75 : 1 / 60
    rig.pose({ time, turn: Math.sin(i * 0.27) * 2, move: 1, dash: i % 5 === 0 ? 1 : 0, gait: i * 0.6 })
    for (const name of ['scarfTip', 'ponytailTip', 'ribbonTip']) {
      const offset = joint(rig, name).position.distanceTo(joint(rig, 'chest').position)
      assert.ok(Number.isFinite(offset) && offset < 1.6, name + ' ' + offset)
    }
  }
  rig.dispose()
})

test('the rear glove stays on the Red Knot pommel through running cuts, preparation and thrusts', () => {
  const rig = new LivRig()
  const offset = new THREE.Vector3()
  for (let step = 1; step <= 5; step++)
    for (let i = 0; i <= 30; i++) {
      const t = i / 30
      rig.pose({
        time: t,
        weapon: 'katana',
        move: 1,
        forward: -1,
        gait: t * 6.28,
        bladeStep: step,
        facingRight: step % 2 === 1,
        strike: step === 5 ? 0 : 0.7 * (1 - t),
        stab: step === 5 ? 0.58 * (1 - t) : 0,
        rising: step === 3,
        chamber: (step % 5) + 1,
        preparation: t * t,
      })
      offset.set(0, 0, -0.166).applyQuaternion(rig.right.quaternion).add(rig.right.position)
      assert.ok(offset.distanceTo(rig.left.position) < 1e-6)
    }
  rig.dispose()
})
test('Shoreline reuses one frozen pose without tracking the moving hero', () => {
  const rig = new LivRig()
  rig.root.position.x = 2
  const before = rig.captureMirror()
  const pos = before.skeleton.bones[0].matrixWorld.clone()
  rig.root.position.x = 5
  rig.root.updateMatrixWorld(true)
  assert.ok(pos.equals(before.skeleton.bones[0].matrixWorld))
  assert.equal(rig.captureMirror(before), before)
  assert.ok(Math.abs(before.skeleton.bones[0].matrixWorld.elements[12] - pos.elements[12] - 3) < 1e-5)
  before.skeleton.dispose()
  before.material.dispose()
  rig.dispose()
})
