import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { TargetRack } from '../src/targetRack.ts'
import { CombatSim } from '../src/combat.ts'
import { MasteryDrill, drillPlan, endTick, type Specimen, type Trigger } from '../src/masteryDrill.ts'
import { schoolIds, schools, type Disciplines, type Mark } from '../src/discipline.ts'
import type { WeaponId } from '../src/combat.ts'

const full: Mark[] = ['grip', 'craft', 'sight', 'link', 'evolve', 'fuse']
const book = (id: WeaponId, learned = full): Disciplines => ({
  weapons: { [id]: { learned, practice: 460 } },
  opener: id, mounted: id, focus: id,
})
function play(id: WeaponId, school: Disciplines, mode: Specimen = 'pair', trigger: Trigger = 'burst', far = false) {
  const d = new MasteryDrill(id, school, far, mode, trigger)
  for (let frame = 0; frame < endTick && !d.done; frame++) {
    d.advance(1 / 60, false, sample => {
      assert.ok(!sample.sim.events.some(e => e.type === 'hit' || e.type === 'kill'))
      for (const post of d.posts) {
        const foe = sample.sim.enemies[post.id]
        assert.equal(foe.x, post.x)
        assert.equal(foe.y, post.y)
        assert.ok(!foe.breed && !foe.guise)
      }
    })
  }
  assert.equal(d.sim.currentWeapon, id)
  assert.equal(d.sim.kills, 0)
  assert.equal(d.sim.xp, 0)
  assert.equal(d.sim.status, 'active')
  assert.equal(d.done, true)
  assert.equal(d.sim.tick, endTick)
  assert.equal(d.advance(.2, false), 0)
  return d
}

test('every one of the manual schools can make both real impacts in the near rack, without an auto cast', () => {
  for (const id of schoolIds) {
    const s = book(id), before = JSON.stringify(s)
    const pair = play(id, s)
    assert.equal(pair.rank, 8)
    assert.ok(pair.evolution > 0 && pair.fusion === pair.evolution + 12, id)
    assert.ok(pair.total > 0 && pair.hits > 0 && pair.volleys > 0, id)
    assert.equal(pair.sim.powerLevels[schools[id].partner], 0)
    assert.equal(pair.sim.cardLevels[schools[id].partner], 8)
    const single = play(id, s, 'techniques')
    assert.ok(single.evolution > 0 && single.fusion < 0, id)
    const base = play(id, s, 'stock')
    assert.equal(base.rank, single.rank)
    assert.equal(base.evolution, -1)
    assert.equal(base.fusion, -1)
    assert.equal(before, JSON.stringify(s), id)
  }
})

test('tier II specials use the real weapon pattern on all 39 posts, including the Foldbow centre gap', () => {
  for (const id of schoolIds) {
    const run = play(id, book(id), 'pair', 'special')
    assert.equal(run.volleys, 1, id)
    assert.ok(run.hits > 0 && run.total > 0 && run.total < 20000, id)
  }
})

test('untrained, early and refunded builds cannot preview locked links or a dormant second effect', () => {
  const plain = { weapons: {} }
  assert.deepEqual(drillPlan('pistol', plain, true).modes, ['stock'])
  const base = play('pistol', plain)
  assert.equal(base.mode, 'stock')
  assert.equal(base.rank, 1)
  const linked = play('pistol', book('pistol', ['grip','link']))
  assert.equal(linked.mode, 'pair')
  assert.equal(linked.rank, 1)
  assert.equal(linked.evolution, -1)
  assert.equal(linked.fusion, -1)
  assert.ok(linked.total > base.total)
  const branch = play('pistol', book('pistol', ['grip','craft','evolve']), 'techniques')
  assert.ok(branch.rank === 3 && branch.evolution > 0 && branch.fusion < 0)
  const drill = play('flame', book('flame'), 'pair', 'burst', true)
  assert.equal(drill.total, 0)
  assert.equal(drill.hits, 0)
  assert.equal(drill.evolution, -1)
})

test('slow playback and dropped frames affect wall time alone across every school', () => {
  for (const id of schoolIds) {
    const golden = play(id, book(id))
    for (const fps of [30, 55, 60, 120]) {
      const d = new MasteryDrill(id, book(id), false, 'pair', 'burst')
      assert.equal(d.advance(-1, false), 0)
      assert.equal(d.advance(NaN, false), 0)
      for (let i=0; i<fps*7; i++) d.advance(1/fps, true)
      assert.equal(d.sim.tick, golden.sim.tick)
      assert.equal(d.total, golden.total, id)
      assert.equal(d.hits, golden.hits, id)
      assert.deepEqual(d.posts, golden.posts)
      assert.equal(d.fusion, golden.fusion, id)
    }
  }
})

test('the Forge never fills its smaller pools or imposes those limits on an expedition', () => {
  const wild = new CombatSim({ expedition: true })
  assert.equal(wild.enemies.length, 256)
  assert.equal(wild.projectiles.length, 2048)
  for (const id of schoolIds) for (const far of [false,true]) {
    const d = new MasteryDrill(id, book(id), far, 'pair', 'special')
    assert.ok(d.sim.projectiles.length <= 128)
    while (!d.done) d.advance(.1, false, t => {
      assert.ok(t.sim.projectileCount < t.sim.projectiles.length / 2, id)
    })
  }
})

test('three hinged posts keep planted shoes, respond to a hit on the correct tick and release both batches', () => {
  const scene = new T.Scene()
  const rack = new TargetRack(scene)
  const d = new MasteryDrill('pistol', book('pistol'), false, 'stock', 'burst')
  rack.reset(d)
  const [shoes, bodies] = scene.children as T.InstancedMesh<T.BufferGeometry,T.MeshStandardMaterial>[]
  assert.equal(scene.children.length, 2)
  assert.equal(bodies.count, 3)
  const planted = shoes.instanceMatrix.array.slice()
  const upright = bodies.instanceMatrix.array.slice()
  for (let step=0; step<60 && !d.hits; step++) {
    d.advance(1/60,false, t => rack.advance(t))
    rack.pose(d)
    if (!d.hits) assert.deepEqual(bodies.instanceMatrix.array, upright)
  }
  assert.equal(d.hits, 1)
  assert.notDeepEqual(bodies.instanceMatrix.array.slice(0,16), upright.slice(0,16))
  assert.deepEqual(bodies.instanceMatrix.array.slice(16), upright.slice(16))
  assert.deepEqual(shoes.instanceMatrix.array, planted)
  rack.reset(d)
  assert.deepEqual(bodies.instanceMatrix.array, upright)
  let released = 0
  const onDispose = () => { released++ }
  for (const item of [shoes, bodies]) {
    item.addEventListener('dispose', onDispose)
    item.geometry.addEventListener('dispose', onDispose)
  }
  bodies.material.addEventListener('dispose', onDispose)
  rack.dispose()
  assert.equal(released, 5)
  assert.equal(scene.children.length, 0)
})
