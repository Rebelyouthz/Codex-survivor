import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { strikePose } from '../src/characterMotion.ts'
import { fitDetails } from '../src/creatureDetails.ts'
import { Pose } from '../src/motion.ts'

function geometry() {
  const mesh = new THREE.BufferGeometry()
  mesh.setAttribute('position', new THREE.Float32BufferAttribute([1, 2, 3], 3))
  mesh.setAttribute('normal', new THREE.Int8BufferAttribute([0, 0, 127], 3, true))
  mesh.setAttribute('uv', new THREE.Uint16BufferAttribute([0, 1], 2, true))
  mesh.setAttribute('aWeight', new THREE.Uint8BufferAttribute([255, 0, 0, 0], 4, true))
  mesh.setAttribute('aJoint', new THREE.Uint8BufferAttribute([1, 0, 0, 0], 4))
  mesh.setAttribute('aPart', new THREE.Uint16BufferAttribute([0, 0, 0, 0], 4))
  mesh.setIndex([0, 0, 0])
  return mesh
}

test('map-specific details follow a real joint and break away with a matching limb at both distances', () => {
  const natives = BREEDS.filter((id) => SPECIES[id].native && SPECIES[id].body)
  assert.deepEqual(natives.sort(), ['ashguard','devil','frostseer','goatman','rimejaw','vampire','veil'])
  for (const id of natives) {
    const file = readFileSync(new URL('../public/media/' + SPECIES[id].body + '.glb', import.meta.url))
    const { joints, fragments } = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()).scenes[0].extras
    let close = 0
    for (const far of [false, true]) {
      const g = geometry()
      fitDetails(id, g, fragments, far)
      const { position, aJoint, aWeight, aPart } = g.attributes
      assert.equal(position.getZ(0), 3)
      assert.ok(position.count > 70, id)
      assert.ok(position.array.every(Number.isFinite))
      if (far) assert.ok(position.count < close * .8, id)
      else close = position.count
      assert.ok(g.index!.array.every((i) => i < position.count))
      for (let i = 1; i < position.count; i++) {
        assert.ok(aJoint.getX(i) < joints.length && aJoint.getY(i) < joints.length, id)
        assert.equal(aWeight.getX(i) + aWeight.getY(i), 1)
        assert.equal(fragments[aPart.getY(i)].l, aPart.getX(i), id)
        assert.ok(aPart.getW(i) > 0)
      }
    }
  }
})

test('each map creature has its own windup and returns to the captured pose after the blow', () => {
  const poses = new Set<string>()
  for (const id of BREEDS.filter((key) => SPECIES[key].native)) {
    const first = SPECIES[id].strikes[0]
    const pose = new Pose()
    strikePose(pose,id,first.clip,.5,1,false,1)
    poses.add(JSON.stringify(pose.q))
    const recovered = new Pose()
    strikePose(recovered,id,first.clip,1.8,1,false,1)
    assert.deepEqual(recovered.q, new Pose().q)
  }
  assert.equal(poses.size, 9)
})
