import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { groundDressing } from '../src/dressing.ts'
import type { Site } from '../src/landmarks.ts'

function stream(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const flat = () => 0
const position = new THREE.Vector3()
const matrix = new THREE.Matrix4()

function placements(mesh: THREE.InstancedMesh) {
  const points: THREE.Vector3[] = []
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, matrix)
    points.push(position.setFromMatrixPosition(matrix).clone())
  }
  return points
}

const sites: Site[] = ['antarctica', 'shaft', 'gobekli', 'desert', 'pyramid', 'hollow', 'quarry', 'vault']

test('every site without a meadow gets coloured, populated ground detail', () => {
  for (const site of sites) {
    const dressing = groundDressing(site, stream(7), flat)
    assert.ok(dressing, site)
    for (const mesh of dressing.meshes) {
      assert.ok(mesh.count > 50, site + ' ' + mesh.name + ' has ' + mesh.count)
      assert.ok(mesh.instanceColor, site + ' ' + mesh.name + ' needs per-instance colour for the ground window')
    }
  }
  assert.equal(groundDressing('salisbury', stream(7), flat), undefined)
})

test('ground detail keeps the spawn ring and the station runway clear and stays low', () => {
  for (const site of sites) {
    for (const mesh of groundDressing(site, stream(11), flat)!.meshes) {
      for (const p of placements(mesh)) {
        assert.ok(Math.hypot(p.x, p.z) >= 3.2, site + ' ' + mesh.name + ' inside the spawn ring')
        assert.ok(p.y < 0.9, site + ' ' + mesh.name + ' rises to ' + p.y)
        if (site === 'antarctica') assert.ok(!(p.x > -2.6 && p.x < 4.6 && p.z > -31.5 && p.z < 26), 'on the runway')
      }
    }
  }
})

test('the same seed always dresses a site the same way', () => {
  const a = groundDressing('gobekli', stream(3), flat)!.meshes.map((m) => [
    m.count,
    ...m.instanceMatrix.array.slice(0, 32),
  ])
  const b = groundDressing('gobekli', stream(3), flat)!.meshes.map((m) => [
    m.count,
    ...m.instanceMatrix.array.slice(0, 32),
  ])
  assert.deepEqual(a, b)
})
