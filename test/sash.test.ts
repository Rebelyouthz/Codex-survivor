import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as THREE from 'three'
import { LivRig } from '../src/livRig.ts'
import { Sash } from '../src/sash.ts'
import { ROLL, Tumble } from '../src/tumble.ts'

const hang = new THREE.Vector3()

test('the shirt round her waist streams at a run, swings on when she stops and then hangs', () => {
  for (const fps of [30, 60, 120]) {
    const rig = new LivRig()
    let z = 0,
      t = 0
    const go = (seconds: number, speed: number) => {
      for (let i = 0; i < Math.round(seconds * fps); i++) {
        t += 1 / fps
        z += speed / fps
        rig.root.position.z = z
        rig.pose({ time: t, move: Math.min(1, speed / 5.2), speed, gait: t * 10 })
      }
      return rig.sash.hang(hang)
    }
    assert.ok(go(1, 0).y < -0.4, `hangs at rest ${hang.y}`)
    assert.ok(go(1.2, 5.2).z < -0.24, `streams behind her ${hang.z}`)
    const streaming = hang.z
    assert.ok(go(0.25, 0).z > streaming + 0.08, `comes on when she stops ${hang.z}`)
    assert.ok(go(2, 0).y < -0.4 && Math.abs(hang.x) < 0.16, `and falls ${hang.toArray()}`)
    rig.dispose()
  }
})

test('the cloth stays whole through rolls every way, hitches, stairs and a run backwards', () => {
  const rig = new LivRig()
  const roll = new Tumble()
  const points = () => rig.sash.mesh.geometry.attributes.position.array as Float32Array
  let x = 0,
    z = 0,
    t = 0
  for (let n = 0; n < 900; n++) {
    const dt = n % 97 === 0 ? 0.2 : n % 301 === 0 ? 0.6 : 1 / 60
    const way = Math.floor(n / 90) * 1.1
    const dx = Math.sin(way),
      dz = Math.cos(way)
    const speed = n % 90 < 10 ? 17 : 5.2
    if (n % 90 === 0) roll.start(dx, dz, 0)
    t += dt
    x += dx * speed * dt
    z += dz * speed * dt
    if (n === 450) x += 60 // she takes the stairs
    rig.root.position.set(x, 0, z)
    rig.root.rotation.set(0, 0, 0)
    roll.play(dt, rig.root)
    rig.pose({ time: t, move: 1, speed: 5.2, gait: t * 10, forward: dz, strafe: dx, tuck: roll.tuck, dive: roll.dive })
    const p = points()
    for (let i = 0; i < p.length; i += 3) {
      const d = Math.hypot(p[i] - rig.root.position.x, p[i + 1] - rig.root.position.y, p[i + 2] - rig.root.position.z)
      assert.ok(d < 2.4, `picture ${n}: a thread ${d} m from her`)
      assert.ok(p[i + 1] > -0.4)
    }
  }
  rig.dispose()
})

test('a roll begins and ends on her feet and never leaves the ground behind', () => {
  for (const [dx, dz] of [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
    [0.7071, -0.7071],
  ]) {
    const root = new THREE.Object3D()
    const roll = new Tumble()
    roll.start(dx, dz, 0)
    const last = new THREE.Vector3()
    const top = new THREE.Vector3(0, 1, 0)
    let turned = 0,
      up = false
    const was = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i < 200 && !up; i++) {
      root.position.set(0, 0, 0)
      root.quaternion.identity()
      up = roll.play(1 / 240, root)
      if (up) break
      assert.ok(root.position.distanceTo(last) < 0.16, `${dx} ${dz} step ${i}: ${root.position.distanceTo(last)}`)
      last.copy(root.position)
      const now = top.set(0, 1, 0).applyQuaternion(root.quaternion)
      turned += now.angleTo(was)
      was.copy(now)
    }
    assert.ok(up && last.length() < 0.08, `ends where she stands: ${last.toArray()}`)
    assert.ok(was.y > 0.99 && turned > 5.6, `goes all the way round: ${turned}`)
  }
  assert.ok(ROLL > 0.45 && ROLL < 0.8)
})

test('cloth clears both ends of a moving limb, including a collapsed capsule, without moving the seam', () => {
  const root = new THREE.Matrix4().makeTranslation(15, 0, -18)
  const hips = new THREE.Object3D()
  hips.position.y = 1
  const point = new THREE.Vector3()
  for (const width of [0, -0.07, 0.07]) {
    const cloth = new Sash()
    const from = new THREE.Vector3(-width, 0.6, -0.18)
    const to = new THREE.Vector3(width, 0.6, -0.18)
    const limb = { from, to, radius: 0.1 }
    const position = cloth.mesh.geometry.getAttribute('position')
    cloth.update(root, hips, [], 0, 0)
    const seam = new THREE.Vector3().fromBufferAttribute(position, 8)
    for (let frame = 1; frame <= 60; frame++) {
      from.y = to.y = 0.6 + 0.05 * Math.sin(frame / 10)
      cloth.update(root, hips, [limb], 1 / 60, frame / 60)
      assert.ok(point.fromBufferAttribute(position, 8).equals(seam))
      // Even rows and columns are solved threads. Odd vertices smooth the surface.
      for (let y = 2; y <= 12; y += 2)
        for (let x = 0; x <= 16; x += 2) {
          point.fromBufferAttribute(position, 17 * y + x)
          const dx = Math.max(0, Math.abs(point.x - 15) - Math.abs(width))
          assert.ok(Math.hypot(dx, point.y - from.y, point.z + 18.18) >= limb.radius - 0.00001)
        }
    }
    cloth.dispose()
  }
})
