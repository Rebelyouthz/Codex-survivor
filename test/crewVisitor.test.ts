import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CREW_SPOT, CrewVisitor } from '../src/crewVisitor.ts'
import { crewNames } from '../src/crewLessons.ts'
import { CREW_SPOT as talk, ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE } from '../src/campPeople.ts'
import { DEPARTURE } from '../src/campDeparture.ts'
import { keepOut, SPAWN, RELIQUARY_SPOT, SKILL_SPOT } from '../src/campLayout.ts'
import { nearBrook } from '../src/campBrook.ts'
import { FieldWork } from '../src/field.ts'
import { pathDistance } from '../src/routeView.ts'

const near = { x: 3.62, y: -0.525 }
function guest(scene: T.Scene) {
  const skin = scene.children[0]
  assert.ok(skin instanceof T.SkinnedMesh)
  return skin as T.SkinnedMesh<T.BufferGeometry, T.Material>
}
test('the mill-bank conversation is accessible without borrowing another prompt or standing on the path', () => {
  assert.equal(CREW_SPOT, talk)
  const field = new FieldWork(true)
  for (const other of [ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE, SKILL_SPOT, RELIQUARY_SPOT, DEPARTURE]) {
    assert.ok(Math.hypot(CREW_SPOT.x - other.x, CREW_SPOT.y - other.y) > 2.24)
  }
  for (const node of field.nodes) assert.ok(Math.hypot(CREW_SPOT.x - node.x, CREW_SPOT.y - node.y) > 2.05 + 1.12, node.kind)
  const scene = new T.Scene(),
    cast = new CrewVisitor(scene)
  cast.update(0, 0, near, false)
  const { x, z } = guest(scene).position
  assert.ok(pathDistance(x, z, true) > 0.84)
  assert.ok(!nearBrook(x, z, 0.58))
  assert.ok(Math.hypot(x - talk.x, z - talk.y) < 0.34)
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24
    const front = { x: talk.x + Math.sin(a), y: talk.y + Math.cos(a) }
    const moved = { ...front }
    keepOut(moved, () => 4)
    // The lip can slide the player back only on the river side.
    if (!nearBrook(front.x, front.y, 0.2)) assert.deepEqual(moved, front)
    assert.ok(Math.hypot(moved.x - talk.x, moved.y - talk.y) < 1.12)
    assert.equal(field.nearest(moved), undefined)
  }
  cast.dispose()
})

test('one visible skin at a time, reusable when returning and disposed on passenger changes', () => {
  const scene = new T.Scene(),
    cast = new CrewVisitor(scene)
  for (const index of [undefined, NaN, -1, 96, 2.4]) cast.update(index, 0, SPAWN, false)
  assert.equal(scene.children.length, 0)
  let freed = 0
  for (const [index, name] of crewNames.entries()) {
    cast.update(index, 0, near, false)
    const body = guest(scene)
    assert.equal(body.name, name)
    assert.equal(scene.children.length, 1)
    assert.equal(freed, index * 3)
    const g = body.geometry
    assert.ok(!Array.isArray(body.material) && !body.material.transparent)
    assert.equal(g.groups.length, 0)
    assert.ok(g.index!.count / 3 < 5000)
    const buffers = [g.index!, ...Object.values(g.attributes)]
    assert.ok(buffers.reduce((bytes, v) => bytes + v.array.byteLength, 0) < 160 * 1024)
    for (const attr of buffers) assert.ok(attr.array.every(Number.isFinite))
    body.skeleton.computeBoneTexture()
    const free = () => freed++
    g.addEventListener('dispose', free)
    body.material.addEventListener('dispose', free)
    body.skeleton.boneTexture!.addEventListener('dispose', free)
    cast.update(undefined, 2, near, false)
    assert.equal(body.visible, false)
    cast.update(index, 3, SPAWN, false)
    assert.equal(guest(scene), body)
    assert.ok(body.visible)
  }
  cast.dispose()
  cast.dispose()
  assert.equal(freed, crewNames.length * 3)
  assert.equal(scene.children.length, 0)
})

test('eight personal gestures, fixed arm lengths and continuous motion while Liv approaches and walks past', () => {
  const scene = new T.Scene(),
    cast = new CrewVisitor(scene)
  const moves = new Set<string>()
  const v = new T.Vector3(),
    previous = Array.from({ length: 4 }, () => new T.Vector3())
  for (const [i, name] of crewNames.entries()) {
    cast.update(i, 0, SPAWN, false)
    const body = guest(scene)
    const limbs = ['right', 'left'].map(side =>
      ['shoulder', 'elbow', 'hand'].map(part => body.getObjectByName(side + ' ' + part)!),
    )
    const path: number[] = []
    for (let frame = 0; frame <= 380; frame++) {
      const hero = frame < 154 ? SPAWN : frame < 265 ? near : { x: 4.7, y: -0.85 }
      cast.update(i, frame / 60, hero, false)
      body.updateMatrixWorld(true)
      for (const [side, [shoulder, elbow, hand]] of limbs.entries()) {
        assert.ok(Math.abs(shoulder.position.distanceTo(elbow.position) - 0.293) < 0.00001)
        assert.ok(Math.abs(hand.position.distanceTo(elbow.position) - 0.252) < 0.00001)
        for (const [j, joint] of [elbow, hand].entries()) {
          joint.getWorldPosition(v)
          const last = previous[2 * side + j]
          if (frame) assert.ok(last.distanceTo(v) < 0.067, name + ' jumps on frame ' + frame)
          last.copy(v)
        }
        if (frame % 37 === 0) path.push(...hand.position.toArray().map(x => Math.round(x * 100)))
      }
    }
    moves.add(path.join('/'))
    const head = body.getObjectByName('head')!
    cast.update(i, 11, near, true)
    body.updateMatrixWorld(true)
    const fixed = body.skeleton.bones.map(b => b.matrixWorld.clone())
    cast.update(i, 15, near, true)
    body.updateMatrixWorld(true)
    assert.ok(body.skeleton.bones.every((b, j) => b.matrixWorld.equals(fixed[j])))
    const look = head.rotation.y
    cast.update(i, 17, { x: 4.7, y: -0.85 }, true)
    assert.ok(head.rotation.y - look > 0.45)
  }
  assert.equal(moves.size, crewNames.length)
  cast.dispose()
})

test('Cem keeps the lamp upright as he waves and is recognisably younger than the adults', () => {
  const scene = new T.Scene(),
    cast = new CrewVisitor(scene)
  for (const i of [0, 1, 7]) {
    cast.update(i, 0, near, false)
    const actor = guest(scene)
    actor.updateMatrixWorld(true)
    const head = actor.getObjectByName('head')!.getWorldPosition(new T.Vector3())
    assert.ok(i === 1 ? head.y > 1 && head.y < 1.17 : head.y > 1.47)
  }
  cast.update(1, 0, near, false)
  const body = guest(scene)
  const lamp = body.getObjectByName('right hand')!,
    wave = body.getObjectByName('left hand')!
  const start = wave.position.y
  cast.update(1, 0.9, near, false)
  assert.ok(wave.position.y > start + 0.31)
  assert.ok(Math.abs(lamp.rotation.x) < 0.06 && Math.abs(lamp.rotation.z) < 0.06)
  cast.dispose()
})

test('the moving tool stays on the nut, the film stays between both hands and the flask points into the cup', () => {
  const scene = new T.Scene(),
    cast = new CrewVisitor(scene)
  const a = new T.Vector3(),
    b = new T.Vector3()
  for (const index of [2, 4, 5]) {
    cast.update(index, 0, SPAWN, false)
    const actor = guest(scene)
    const r = actor.getObjectByName('right hand')!,
      l = actor.getObjectByName('left hand')!
    let pours = 0
    for (let frame = 0; frame < 357; frame++) {
      cast.update(index, frame / 60, SPAWN, false)
      if (index === 4) {
        a.set(0.256, 0.024, 0.076).applyQuaternion(r.quaternion).add(r.position)
        b.set(0, 0.023, 0.077).applyQuaternion(l.quaternion).add(l.position)
      } else if (index === 2 && frame < 84) {
        a.set(0, 0.132, 0.074).applyQuaternion(r.quaternion).add(r.position)
        b.set(0, 0.028, 0.241).applyQuaternion(l.quaternion).add(l.position)
      } else if (index === 5) {
        const stream = actor.getObjectByName('water')!
        if (stream.scale.x < 0.99999) continue
        pours++
        a.set(0, -0.1 * stream.scale.y, 0)
          .applyQuaternion(stream.quaternion)
          .add(stream.position)
        b.set(0, 0.061, 0.067).applyQuaternion(l.quaternion).add(l.position)
        assert.ok(stream.position.y > b.y)
      } else continue
      assert.ok(a.distanceTo(b) < 0.0001)
    }
    if (index === 5) assert.ok(pours > 10)
  }
  cast.dispose()
})
