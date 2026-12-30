import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { guiseOf } from '../src/bestiary.ts'
import { describeAttack } from '../src/lessonAttack.ts'
import { WeaverPose, isWeaver } from '../src/weaver.ts'
import { restoreStudies } from '../src/attackStudies.ts'

test('all four chapters keep their heavy cast alongside the Gravebinder', () => {
  for (let map = 1; map <= 4; map++) {
    const pool = Array.from({ length: 240 }, (_, id) => guiseOf('brute', false, map, id * 131 + 7))
    const count = pool.filter(b => b === undefined).length
    assert.ok(count >= 60 && count <= 100, String(count))
    assert.ok(pool.includes('skeleton'))
    assert.equal(pool.includes('werewolf'), map !== 2)
  }
  const studies = restoreStudies([
    { move: { type: 'melee', kind: 'brute' }, falls: 3 },
    { move: { type: 'melee', kind: 'brute', guise: 'skeleton' }, falls: 3 },
    { move: { type: 'charge', hunter: false }, falls: 3 },
  ])
  assert.equal(studies.length, 3)
  assert.equal(describeAttack(studies[0].move).name, 'Gravebinder · Hammerfall')
  assert.equal(describeAttack(studies[2].move).name, 'Barrow Weaver · Rush')
})

test('both claws rise above the mask, land at contact and pause mid-strike at different frame rates', () => {
  const enemy = new CombatSim().enemies[0]
  Object.assign(enemy, { active: true, x: 0, y: 0, z: 0, kind: 'brute', radius: 0.72, generation: 1 })
  assert.ok(isWeaver(enemy))
  const warning = describeAttack({ type: 'melee', kind: 'brute' }).warning
  for (const hz of [30, 60, 120]) {
    const pose = new WeaverPose(0, true)
    const hands = () => [-1, 1].map(side =>
      new Vector3(0.89 * side, 1.005, 0.168).applyMatrix4(pose.joints[side === -1 ? 6 : 9]))
    for (let i = 0; i <= Math.ceil(warning * hz); i++) {
      enemy.telegraph = Math.max(0, warning - i / hz)
      pose.live(enemy, 0, 1 / hz)
      if (i === Math.round(0.34 * hz)) {
        const high = hands()
        assert.ok(high.every(p => p.y > 2.45))
        pose.live(enemy, 0, 0)
        assert.deepEqual(hands(), high)
      }
    }
    assert.ok(hands().every(p => p.z > 0.8 && p.y < 1.35))
  }
})

test('a Weaver can reuse the fallen Gravebinder slot without changing the corpse or its mesh', async (t) => {
  const actors = new Actors(new Scene())
  await actors.prepareWeavers()
  t.after(() => actors.dispose())
  const sim = new CombatSim()
  const e = sim.enemies[0]
  Object.assign(e, { kind: 'brute', radius: 0.72, active: true, x: 1, y: 2, generation: 42 })
  actors.sync(sim, 1 / 60)
  const brood = actors['weavers']
  const before = brood['liveSlots'][0]!
  assert.ok(before.heavy)
  assert.notEqual(brood.batch.mesh.geometry, brood.heavies.mesh.geometry)
  sim.events.push({
    type: 'kill', enemyKind: 'brute', weapon: 'shotgun', element: 'physical', zone: 'core', power: 55,
    targetId: 0, targetGeneration: 42, defeatedRadius: 0.72, x: 1, y: 2, z: 0.79, dx: 1, dy: 0,
  })
  Object.assign(e, { kind: 'ram', radius: 0.63, x: -7, generation: 43 })
  sim.tick++
  actors.sync(sim, 1 / 60)
  assert.equal(brood.heavies.mesh.count, 1)
  assert.equal(brood.batch.mesh.count, 1)
  assert.equal(brood['bodies'][0], before)
  assert.equal(brood['liveSlots'][0]!.heavy, false)
  actors.clear()
  assert.equal(brood.heavies.mesh.count, 0)
  assert.equal(brood.batch.mesh.count, 0)
})
