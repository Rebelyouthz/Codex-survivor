import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World } from '../src/world.ts'
import { Actors } from '../src/actors.ts'
import { CombatSim, type WeaponId } from '../src/combat.ts'

test('finished building planks share draw calls after the build animation, even on a return to camp', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  for (let i = 0; i < 2; i++) {
    world.setBiome('hideout', 10 + i)
    world.setBuildings({ hearth: 0, home: i ? 4 : 0 })
    world.setBuildings({ hearth: 3, home: 4 })
    world.update(10 + i)
    const home = scene.getObjectByName('home')!
    assert.ok(home && home.children.length > 0)
    assert.ok(home.children.length <= 10)
  }
  world.dispose()
})

test('all seven hero models and flight effects render without changing the combat pool', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  for (const id of ['katana', 'pistol', 'rocket', 'prism', 'machineGun', 'frost', 'shotgun'] as WeaponId[]) {
    const sim = new CombatSim({ primary: id })
    const pool = sim.projectiles
    sim.step({ attack: true, aimX: 1, aimY: 0, moveX: 0, moveY: 0 })
    actors.sync(sim, 1 / 60)
    assert.equal(sim.projectiles, pool)
    assert.ok(scene.children.length > 0)
    actors.clear()
  }
  actors.dispose()
})

test('finishing each house keeps a fixed number of camera-visible light slots', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  world.setBiome('hideout', 17)
  const visible = () => {
    const camera = new THREE.PerspectiveCamera()
    const lights: THREE.PointLight[] = []
    scene.traverseVisible((o) => {
      if (o instanceof THREE.PointLight && o.layers.test(camera.layers)) lights.push(o)
    })
    return lights
  }
  const lamps = visible()
  const progress: Record<string, number> = {}
  for (const [i, site] of [
    'hearth',
    'home',
    'forge',
    'shop',
    'questboard',
    'stash',
    'ripperdoc',
    'hatchery',
    'observatory',
  ].entries()) {
    progress[site] = 4
    world.setBuildings(progress)
    world.update(10 + i * 4, { x: 0, y: 0 })
    assert.deepEqual(
      visible().map((l) => l.uuid),
      lamps.map((l) => l.uuid),
    )
    assert.ok(visible().some((l) => l.intensity > 0))
  }
  world.dispose()
})

test('training refits change only their own house and share existing draw batches and light slots', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  const buildings = { home: 4, forge: 4, hatchery: 3, ripperdoc: 3 }
  const metrics = (name: string) => {
    const group = scene.getObjectByName(name)!
    const meshes = group.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh)
    return {
      calls: meshes.length,
      vertices: meshes.reduce((n, o) => n + o.geometry.attributes.position.count, 0),
      lights: group.children.filter((o) => o instanceof THREE.Light).length,
    }
  }
  try {
    world.setBiome('hideout', 17)
    world.setBuildings(buildings)
    const names = Object.keys(buildings)
    const baseline = names.map(metrics)
    let last = baseline
    for (const rank of [1, 2, 3]) {
      const training = {
        home: { rank, mode: 'return' },
        hatchery: { rank, mode: 'bond' },
        forge: { rank, mode: 'breaker' },
        ripperdoc: { rank, mode: 'cooling' },
      } as const
      world.setBuildings(buildings, false, training)
      const now = names.map(metrics)
      for (const [i, name] of names.entries()) {
        assert.equal(now[i].calls, baseline[i].calls, name)
        assert.equal(now[i].lights, baseline[i].lights, name)
        assert.ok(now[i].vertices > last[i].vertices, name)
      }
      last = now
      const old = names.map((name) => scene.getObjectByName(name))
      world.setBuildings(buildings, false, { ...training })
      for (const [i, name] of names.entries()) assert.ok(scene.getObjectByName(name) === old[i])
      world.setBuildings(buildings, false, {
        ...training,
        forge: { rank, mode: 'steady' },
        ripperdoc: { rank, mode: 'footing' },
      })
      for (const [i, name] of names.entries()) {
        const same = name === 'home' || name === 'hatchery'
        assert.equal(scene.getObjectByName(name) === old[i], same)
        assert.equal(metrics(name).calls, baseline[i].calls)
        assert.equal(metrics(name).vertices === now[i].vertices, same)
      }
    }
    world.setBuildings(buildings)
    assert.deepEqual(names.map(metrics), baseline)
  } finally {
    world.dispose()
  }
})

test('the only waterfall overlooks the brook, with no defensive rings around the village', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 17)
    const falls: string[] = []
    scene.traverse(o => {
      if (o instanceof THREE.Mesh && o.material.uniforms?.fall?.value === 1) falls.push(o.name)
    })
    assert.deepEqual(falls, ['cascade'])
    assert.ok(scene.getObjectByName('lake') && scene.getObjectByName('brook'))
    assert.equal(scene.getObjectByName('camp-boundary'), undefined)
    assert.equal(scene.getObjectByName('clear-ground'), undefined)
  } finally {
    world.dispose()
  }
})

test('a prepared roof waits for payment, lands in its permanent batches and is seated before the next phase', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 17)
    world.setBuildings({ home: 2 })
    const walls = scene.getObjectByName('home')!
    const count = (group: THREE.Object3D) => group.children.reduce((sum, o) =>
      o instanceof THREE.Mesh && o.visible ? sum + Math.min(o.geometry.attributes.position.count, o.geometry.drawRange.count) : sum, 0)
    const previous = count(walls)
    for (let frame = 0; frame < 75; ++frame) {
      world.prepareBuilding('home')
      world.update(frame / 60)
    }
    world.update(9) // Held, interrupted, then resumed before the last stroke.
    assert.equal(scene.getObjectByName('home'), walls)
    assert.equal(count(walls), previous)
    assert.equal(world.building, false)
    world.setBuildings({ home: 3 })
    const house = scene.getObjectByName('home')!
    const parts = [...house.children]
    assert.ok(parts.length <= 6)
    assert.equal(count(house), previous)
    const meshes = parts.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh)
    const rest = meshes.map((o) => o.geometry.attributes.position.array.slice())
    world.update(9.52)
    const middle = count(house)
    assert.ok(middle > previous)
    assert.ok(meshes.some((mesh, i) => mesh.geometry.attributes.position.array.some((p, j) => p !== rest[i][j])))
    world.update(10.21)
    assert.equal(world.building, false)
    assert.ok(count(house) > middle)
    assert.deepEqual(house.children, parts)
    for (const [i, mesh] of meshes.entries()) assert.deepEqual(mesh.geometry.attributes.position.array, rest[i])
  } finally {
    world.dispose()
  }
})
