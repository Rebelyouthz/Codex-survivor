import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { strikePose } from '../src/characterMotion.ts'
import { Pose } from '../src/motion.ts'

test('the 31 walking species each load their own segmented rig at both texture sizes', () => {
  const rigs = BREEDS.filter(id => id !== 'mothman')
  assert.equal(rigs.length, 31)
  const shapes = new Set<string>()
  for (const id of rigs) {
    const read = (suffix: string) => {
      const file = readFileSync(new URL('../public/media/' + id + suffix, import.meta.url))
      const glb = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString())
      assert.equal(glb.asset.generator, 'Zero Point Recalled / rig-breed', id)
      return glb.scenes[0].extras
    }
    const full = read('.glb')
    assert.deepEqual(read('.small.glb'), full, id)
    const shape = JSON.stringify(full.joints)
    assert.ok(!shapes.has(shape), id + ' shared another species’ bind pose')
    shapes.add(shape)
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
  assert.equal(poses.size, 11)
})
