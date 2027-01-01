import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { WeaponGroup, buildGun } from '../src/gunModels.ts'
import { Actors, gunProfiles } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'

test('holstered guns skip child transforms and follow the changed grip on the first frame back', () => {
  const root = new THREE.Group(),
    gun = buildGun('smg', 0.6, 0.1).model.clone()
  assert.ok(gun instanceof WeaponGroup)
  root.add(gun)
  const slide = gun.getObjectByName('action')!
  root.updateMatrixWorld(true)
  let calls = 0
  const refresh = slide.updateMatrix.bind(slide)
  slide.updateMatrix = () => {
    calls++
    refresh()
  }
  gun.visible = false
  for (let i = 0; i < 60; i++) {
    root.position.x = i
    gun.position.y = i / 2
    slide.position.z = -i / 100
    root.updateMatrixWorld(true)
  }
  assert.equal(calls, 0)
  const explicit = slide.getWorldPosition(new THREE.Vector3())
  assert.equal(explicit.x, 59)
  root.position.x = 63
  gun.visible = true
  root.updateMatrixWorld()
  assert.equal(calls, 2)
  assert.deepEqual(slide.matrixWorld, root.matrixWorld.clone().multiply(gun.matrix).multiply(slide.matrix))
})

test('the full equipment rack keeps geometry but only updates active branches', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  try {
    actors.prepareLoadout(Object.keys(gunProfiles) as (keyof typeof gunProfiles)[])
    const sim = new CombatSim({ primary: 'pistol' })
    actors.sync(sim, 1 / 60)
    const rack = scene.getObjectByName('Liv · equipment')!
    let touched = 0,
      total = 0
    rack.traverse((child) => {
      total++
      const original = child.updateMatrix.bind(child)
      child.updateMatrix = () => {
        touched++
        original()
      }
    })
    scene.updateMatrixWorld(true)
    assert.ok(total > 500)
    assert.ok(touched > 0 && touched < total / 4)
  } finally {
    actors.dispose()
  }
})

test('indexed weapon parts preserve triangle counts, winding data and independent moving pieces', () => {
  // The complete rack before indexing. A missing part must not count as a speedup.
  const expected = {
    flame: 10520,
    nailer: 11812,
    mortar: 7704,
    lantern: 5732,
    censer: 5352,
    sunspike: 7560,
    foldbow: 9704,
    glassgun: 10544,
    harpoon: 7736,
    viper: 7008,
    shard: 7392,
    prism: 7948,
    frost: 7948,
    pistol: 9284,
    shotgun: 19328,
    smg: 16420,
    rifle: 24268,
    machineGun: 14236,
    rocket: 7272,
  }
  for (const id of Object.keys(expected) as (keyof typeof expected)[]) {
    const { length, width } = gunProfiles[id]
    const { model } = buildGun(id, length, width)
    let triangles = 0,
      bytes = 0
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const geometry: THREE.BufferGeometry = o.geometry
      const indices = geometry.index!
      const { position, normal } = geometry.attributes
      assert.equal(position.count, normal.count)
      assert.ok(indices.array.every((n) => n < position.count))
      assert.ok(normal.array.every(Number.isFinite))
      assert.ok(position.array.every(Number.isFinite))
      triangles += indices.count / 3
      bytes += indices.array.byteLength + position.array.byteLength + normal.array.byteLength
      geometry.dispose()
    })
    assert.equal(triangles, expected[id], id)
    assert.ok(bytes < triangles * 72 * 0.45, id)
  }
})

test('a fresh field rack preloads the carried guns and never builds another during a covered swap', t => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  t.after(() => actors.dispose())
  const guns = actors['hero'].guns
  assert.deepEqual([...guns.keys()].sort(), ['pistol', 'smg'])
  actors.clearFittings()
  const sim = new CombatSim({ primary:'arcfork', loadout:['arcfork','rifle','pistol'] })
  actors.prepareLoadout(sim.loadout)
  const before = new Map(guns)
  assert.ok(before.has('arcfork') && before.has('rifle') && !before.has('shotgun'))
  for (const weapon of ['arcfork','rifle','pistol','arcfork'] as const) {
    const run = new CombatSim({ primary:weapon })
    run.step({ moveX:0, moveY:0, aimX:1, aimY:0, attack:true })
    actors.sync(run, 1/60)
    scene.updateMatrixWorld(true)
    assert.equal(guns.size,before.size)
    assert.equal(guns.get(weapon), before.get(weapon))
    assert.deepEqual([...guns].filter(([,g]) => g.model.visible).map(([id]) => id),[weapon])
    assert.ok(actors.shotOrigin.lengthSq() > .001)
  }
  // An acquired manual can be viewed while time is stopped. Keep the
  // equipped gun in the hand until the actual swap is accepted.
  const earned = actors.modelFor('shotgun')
  assert.equal(earned.visible, false)
  assert.equal(actors.modelFor('arcfork').visible,true)
  actors.sync(new CombatSim({ primary:'shotgun' }),0)
  assert.ok(earned.visible)
  assert.equal(actors.modelFor('shotgun'), earned)
})

test('resetting the trip clears every fitted arm and left copy, without loading a missing gun', t => {
  const actors = new Actors(new THREE.Scene())
  t.after(() => actors.dispose())
  const hero = actors['hero']
  for (const id of ['pistol','smg','rifle'] as const) {
    actors.equipModel(id,{id,kind:id,level:1,tier:1,rarity:'Common',mods:{muzzle:'tube'}}, 'ice')
  }
  const models = [hero.secondary,hero.leftSMG.model,...[...hero.guns.values()].map(g=>g.model)]
  assert.equal(models.length,5)
  for(const model of models) assert.ok(model.getObjectByName('fitting-muzzle')!.visible)
  actors.clearFittings()
  actors.clearFittings()
  assert.equal(hero.guns.size,3)
  for (const model of models) assert.equal(model.getObjectByName('fitting-muzzle')!.visible,false)
  for (const id of ['pistol','smg','rifle'] as const) assert.equal(actors['extensions'][id],0)
})
