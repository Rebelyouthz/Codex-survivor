import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PERCH, PLOTS } from '../src/campLayout.ts'
import { PetsView, type HomePet } from '../src/petsView.ts'
import { PetPose, readSkin } from '../src/petBody.ts'

const raven: HomePet = { id: 'a', species: 'corbie', level: 7, young: false, grade: 2, egg: false }
const moth: HomePet = { ...raven, id: 'b', species: 'sparkwing', young: true, level: 1 }

function nursery() {
  const view = new PetsView()
  view['dress'] = (body, species) => {
    if (body.species === species) return
    const f = readFileSync(new URL('../public/media/pet-' + species + '.bin', import.meta.url))
    const { body: skin, rest, egg } = readSkin(f.buffer.slice(f.byteOffset, f.byteOffset + f.length) as ArrayBuffer)
    body.pose = new PetPose(species, rest)
    body.species = species
    body.mesh.geometry = skin
    egg.dispose()
  }
  return view
}

test('both winged residents touch the saddle on the rotated plot and return smoothly on a whistle', () => {
  const plot = PLOTS.hatchery,
    c = Math.cos(plot.angle),
    s = Math.sin(plot.angle)
  for (const entry of [raven, moth])
    for (const fps of [30, 60, 120]) {
      const v = nursery()
      v.settle([entry], 3)
      const one = v['home'][0],
        pos = one.mesh.position
      for (let i = 0; i < fps * 5; i++) {
        const before = pos.clone()
        v.update(undefined, 1 / fps, true)
        if (i > fps * 2) assert.ok(pos.distanceTo(before) < 5.4 / fps)
      }
      assert.equal(v['visitor'], one)
      assert.equal(one.mood.fold, 1)
      assert.ok(Math.abs(pos.x - (plot.x + PERCH.x * c - PERCH.z * s)) < 1e-7)
      assert.ok(Math.abs(pos.z - (plot.z + PERCH.x * s + PERCH.z * c)) < 1e-7)
      // Project the four weights per vertex through the same bone rows as the skin shader.
      const { position, aJoint, aWeight } = one.mesh.geometry.attributes,
        bones = one.uniforms.bones.value
      let low = Infinity
      for (let i = 0; i < position.count; i++) {
        let y = 0
        for (let j = 0; j < 4; j++) {
          const k = aJoint.array[4 * i + j] * 12 + 4
          y +=
            (aWeight.array[4 * i + j] / 255) *
            (bones[k] * position.getX(i) +
              bones[k + 1] * position.getY(i) +
              bones[k + 2] * position.getZ(i) +
              bones[k + 3])
        }
        low = Math.min(low, pos.y + one.size * y)
      }
      assert.ok(Math.abs(low - PERCH.top) < 0.004, entry.species + ' ' + low)
      v.whistle(false)
      for (let i = 0; i < fps * 2; i++) {
        const before = pos.clone()
        v.update(undefined, 1 / fps, true)
        assert.ok(pos.distanceTo(before) < 5.4 / fps)
      }
      assert.equal(v['visitor'], undefined)
      assert.ok(one.recall > 0 && pos.y < 0.6)
      v.dispose()
    }
})

test('construction and camp orders gate visits, a recall during ascent completes and a removed guest releases the post', () => {
  for (const [pet, stage] of [
    [raven, 2],
    [{ ...raven, campMode: 'stay' }, 3],
    [{ ...moth, campMode: 'follow' }, 3],
    [{ ...raven, species: 'grim' }, 3],
  ] as const) {
    const v = nursery()
    v.settle([pet], stage)
    for (let i = 0; i < 300; i++) {
      v.update(undefined, 1 / 30, true)
      assert.equal(v['visitor'], undefined)
    }
    v.dispose()
  }
  const v = nursery()
  v.settle([raven, moth], 3)
  for (let i = 0; i < 95; i++) v.update(undefined, 1 / 30, true)
  assert.equal(v['visitor']?.pet?.id, raven.id)
  v.whistle(true)
  let landed = false
  for (let i = 0; i < 96; i++) {
    v.update(undefined, 1 / 30, true)
    if (v['home'][0].mesh.position.y === PERCH.top) landed = true
  }
  assert.ok(landed)
  assert.equal(v['visitor'], undefined)
  v.settle([], 0)
  v.settle([raven], 3)
  for (let i = 0; i < 150; i++) v.update(undefined, 1 / 30, true)
  assert.ok(v['visitor'])
  v.settle([], 3)
  assert.equal(v['visitor'], undefined)
  v.dispose()
})
