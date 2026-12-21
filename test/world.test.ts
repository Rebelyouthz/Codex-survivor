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
