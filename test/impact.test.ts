import { KNOT_TIP } from '../src/redKnot.ts'
import { CameraRecoil } from '../src/reaction.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { BladeTrail, crescentGeometry } from '../src/impact.ts'

const frame = 1 / 60
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function batch(scene: THREE.Scene, name: string) {
  const mesh = scene.getObjectByName(name)
  assert.ok(mesh instanceof THREE.InstancedMesh, name)
  return mesh
}

function position(mesh: THREE.InstancedMesh) {
  const matrix = new THREE.Matrix4()
  mesh.getMatrixAt(0, matrix)
  return new THREE.Vector3().setFromMatrixPosition(matrix)
}

test('slash opens forward and its fading trail keeps past hand poses in world space', () => {
  const crescent = crescentGeometry()
  crescent.computeBoundingBox()
  assert.ok(crescent.boundingBox!.min.z > 0)
  crescent.dispose()
  const trail = new BladeTrail()
  const hero = new THREE.Group()
  const hand = new THREE.Group()
  hero.add(hand)
  hero.rotation.y = Math.PI / 2
  hand.position.y = 1.2
  trail.update(hand, frame, true)
  hero.position.x = 2
  trail.update(hand, frame, true)
  const points = trail.mesh.geometry.getAttribute('position')
  assert.equal(trail.mesh.visible, true)
  assert.ok(Math.abs(points.getX(1) - 2 - KNOT_TIP) < 0.001)
  assert.ok(Math.abs(points.getX(3) - KNOT_TIP) < 0.001)
  trail.update(hand, 0, false)
  assert.equal(trail.mesh.visible, true)
  trail.update(hand, 0.2, false)
  assert.equal(trail.mesh.visible, false)
  trail.dispose()
})

test('inventory and tools follow the hand through exploration, work and combat', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const equipment = scene.getObjectByName('Liv · equipment')!
  const tools = scene.getObjectByName('Liv · tools')!
  assert.ok(equipment.parent && equipment.parent === tools.parent)
  actors.explore(2, 1, 0, 0, -1, false)
  assert.equal(equipment.visible, false)
  actors.explore(2, 1, 0.1, 0, -1, true)
  assert.equal(equipment.visible, true)
  assert.equal(equipment.getObjectByName('katana')!.visible, true)
  for (const name of ['hammer', 'axe', 'pick'] as const) {
    actors.work(name, 0, 0.3)
    assert.equal(equipment.visible, false)
    assert.equal(tools.visible, true)
    assert.deepEqual(
      tools.children.filter((child) => child.visible).map((child) => child.name),
      [name],
    )
  }
  for (const weapon of ['smg', 'rifle', 'katana'] as const) {
    actors.clear()
    const sim = new CombatSim({ primary: weapon })
    sim.step({ ...idle, attack: true })
    actors.sync(sim, frame)
    assert.equal(tools.visible, false)
    assert.equal(equipment.visible, true)
    assert.deepEqual(
      equipment.children.filter((child) => child.visible).map((child) => child.name),
      [weapon],
    )
    if (weapon === 'katana') {
      assert.ok(actors['flare'].burning().some((f) => f.kind === 'blade' && f.sweep !== 0))
      for (let i = 0; i < 4; i++) {
        sim.step(idle)
        actors.sync(sim, frame)
      }
      assert.equal(scene.getObjectByName('Liv · blade trail')!.visible, true)
    } else assert.ok(actors['flare'].burning().some((f) => f.kind === weapon))
  }
  actors.dispose()
  assert.equal(scene.children.length, 0)
})

function setupHit() {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim({ autoPowers: { aura: 0 } })
  sim.step(idle)
  const enemy = sim.enemies.find((e) => e.active)!
  // Exercise the articulated lesson target and its local contact matrices.
  Object.assign(enemy, { x: 2, y: 0, kind: 'grunt', z: 0, guise: undefined, practiceDummy: true })
  const hit: CombatEvent = {
    type: 'hit',
    practiceDummy: true,
    enemyKind: 'grunt',
    weapon: 'pistol',
    element: 'physical',
    zone: 'core',
    power: 11,
    targetId: enemy.id,
    targetGeneration: enemy.generation,
    x: 1.7,
    y: 0,
    z: 0.9,
    dx: 1,
    dy: 0,
  }
  sim.events.length = 0
  sim.events.push(hit)
  return { scene, sim, actors, enemy, hit }
}

test('a contact mark follows its animated target, freezes on pause and clears on slot reuse', () => {
  const { scene, sim, actors, enemy } = setupHit()
  actors.consume(sim)
  actors.sync(sim, frame)
  const marks = batch(scene, 'Contact marks')
  const count = marks.count
  assert.ok(count > 0)
  const initial = position(marks)
  actors.sync(sim, 0)
  assert.equal(marks.count, count)
  assert.ok(position(marks).distanceTo(initial) < 0.001)
  enemy.x += 2
  actors.sync(sim, frame)
  assert.ok(position(marks).x - initial.x > 1.5)
  enemy.generation++
  actors.sync(sim, frame)
  assert.equal(marks.count, 0)
  actors.dispose()
})

test('directional droplets settle and respect blood visibility without hiding hit feedback', () => {
  for (const blood of [0, 1]) {
    const { scene, sim, actors } = setupHit()
    actors.effects.blood = blood
    actors.sync(sim, frame)
    const drops = batch(scene, 'Splatter')
    const ground = actors['gore']
    // Blood is the answer to a hit. With blood off, light has to say it instead.
    if (!blood) assert.ok(batch(scene, 'Impact light').count > 0)
    assert.ok(batch(scene, 'Light streaks').count > 0)
    assert.equal(drops.count > 0, !!blood)
    if (blood) {
      const firstX = position(drops).x
      actors.sync(sim, frame)
      assert.ok(position(drops).x > firstX)
    }
    for (let i = 0; i < 60; i++) actors.sync(sim, frame)
    assert.equal(drops.count, 0)
    assert.equal(ground.count > 0, !!blood)
    actors.effects.blood = 0
    actors.sync(sim, 0)
    assert.equal(ground.count, 0)
    actors.dispose()
  }
})

test('electric kills retain bounded geometry, stop replaying and clear on a new run', () => {
  const { scene, sim, actors, enemy, hit } = setupHit()
  hit.element = 'electric'
  sim.events.push({ ...hit, type: 'kill', x: enemy.x, y: enemy.y, z: 0.7 })
  enemy.active = false
  actors.sync(sim, frame)
  assert.ok(batch(scene, 'Light streaks').count > 0)
  assert.ok(actors['gore'].count > 0)
  for (let i = 0; i < 94; i++) actors.sync(sim, 1 / 30)
  assert.equal(batch(scene, 'Impact light').count, 0)
  scene.traverse((node) => {
    if (!(node instanceof THREE.InstancedMesh)) return
    assert.ok(node.count <= node.instanceMatrix.count)
    assert.ok(node.instanceMatrix.array.subarray(0, node.count * 16).every(Number.isFinite))
  })
  actors.clear()
  scene.traverse((node) => {
    if (node instanceof THREE.InstancedMesh) assert.equal(node.count, 0)
  })
  actors.dispose()
})

test('a penetrating shot leaves both points attached, then releases both on pool reuse', () => {
  const { scene, sim, actors, enemy, hit } = setupHit()
  Object.assign(hit, { weapon: 'rifle', exitX: 2.3, exitY: 0, exitZ: 0.9 })
  actors.sync(sim, frame)
  const marks = batch(scene, 'Contact marks')
  assert.equal(marks.count, 4)
  const far = new THREE.Matrix4()
  marks.getMatrixAt(2, far)
  assert.ok(far.elements[12] > position(marks).x)
  enemy.generation++
  actors.sync(sim, frame)
  assert.equal(marks.count, 0)
  actors.dispose()
})

test('a close shotgun blast slides farther than a distant blast, without frame-dependent drag', () => {
  function travel(distance: number, fps: number) {
    const { sim, actors, enemy, hit } = setupHit()
    hit.weapon = 'shotgun'
    enemy.active = false
    sim.events.push({ ...hit, type: 'kill', x: distance, z: 0.7 })
    for (let i = 0; i < fps; i++) actors.sync(sim, 1 / fps)
    const body = actors['fallen'][0]
    assert.equal(body.pose, 'slam')
    assert.ok(body.scars > 0 && body.scars <= 13)
    actors.dispose()
    return body.x - distance
  }
  assert.ok(travel(2, 60) > travel(9, 60) * 1.8)
  assert.ok(Math.abs(travel(2, 30) - travel(2, 120)) < 1e-5)
})

test('powers and level pulses keep their own impulse regardless of the weapon in hand', async () => {
  const { reaction, fallStyle } = await import('../src/reaction.ts')
  const { hit, actors } = setupHit()
  for (const weapon of ['shotgun', 'katana', 'prism'] as const) {
    const pulse = { ...hit, weapon, source: 'level' }
    assert.equal(fallStyle(pulse, true, 0), 'slam')
    assert.equal(reaction(pulse).velocity, 9.1)
    assert.equal(fallStyle({ ...hit, weapon, powerId: 'meteor' }, true, 0), 'crush')
    assert.equal(fallStyle({ ...hit, weapon, powerId: 'meteor', zone: 'leg' }, true, 0), 'spin')
    assert.ok(reaction({ ...hit, weapon, powerId: 'rift' }).velocity < 0)
  }
  assert.equal(fallStyle({ ...hit, weapon: 'smg' }, true, 0), 'kneel')
  assert.equal(fallStyle({ ...hit, weapon: 'rifle', zone: 'head' }, true, 0), 'snap')
  assert.equal(fallStyle({ ...hit, weapon: 'rifle', zone: 'leg' }, true, 0), 'sweep')
  assert.equal(fallStyle({ ...hit, weapon: 'katana' }, true, 0), 'split')
  assert.equal(fallStyle({ ...hit, weapon: 'katana', element: 'electric' }, true, 0), 'shock')
  actors.dispose()
})

test('dual flashes clear the fitted barrels, eject separately and stay in the world on swap', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim({ primary: 'pistol', skills: ['dual-wield'] })
  actors.equipModel('pistol', {
    id: 'gun',
    kind: 'pistol',
    level: 1,
    tier: 1,
    rarity: 'Common',
    mods: { muzzle: 'tube' },
  })
  sim.step({ ...idle, attack: true, moveY: 1 })
  actors.sync(sim, frame)
  // Pistols spit short brass; each gun has its own spent case.
  const cases = batch(scene, 'Spent pistol')
  assert.equal(cases.count, 2)
  assert.equal(batch(scene, 'Spent shotgun').count, 0)
  const flashes = () => actors['flare'].burning().filter((f) => f.kind === 'pistol')
  // One flash per barrel, in the shape that belongs to the pistol.
  assert.equal(flashes().length, 2)
  const origins = [actors.modelFor('pistol'), actors['hero'].secondary].map((m) =>
    m.localToWorld(new THREE.Vector3(0, 0.088, 0.305 + 0.216)),
  )
  const anchored = () =>
    flashes().every((f) => origins.some((v) => v.distanceTo(new THREE.Vector3(f.x, f.z, f.y)) < 0.001))
  assert.ok(origins[0].distanceTo(origins[1]) > 0.27)
  assert.ok(anchored())
  assert.notEqual(flashes()[0].y + flashes()[0].x, flashes()[1].y + flashes()[1].x)
  assert.equal(sim.projectiles.filter((p) => p.active && p.offHand).length, 1)
  sim.step({ ...idle, swap: true, aimX: -1 })
  actors.sync(sim, frame)
  assert.equal(actors['hero'].secondary.visible, false)
  assert.equal(sim.currentWeapon, 'katana')
  // Changing hands never drags a flash along.
  assert.equal(flashes().length, 2)
  assert.ok(anchored())
  actors.dispose()
})

test('pump extraction is tied to simulation time and cannot repeat on pause', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim({ primary: 'shotgun' })
  sim.step({ ...idle, attack: true })
  actors.sync(sim, frame)
  const cases = batch(scene, 'Spent shotgun')
  assert.equal(cases.count, 0)
  for (let n = 0; n < 8; n++) {
    sim.step(idle)
    actors.sync(sim, frame)
  }
  assert.equal(cases.count, 0)
  for (let n = 0; n < 2; n++) {
    sim.step(idle)
    actors.sync(sim, frame)
  }
  assert.equal(cases.count, 1)
  const slide = actors.modelFor('shotgun').getObjectByName('action')!
  assert.ok(slide.position.z < -0.17)
  actors.sync(sim, 0)
  assert.equal(cases.count, 1)
  for (let n = 0; n < 13; n++) sim.step(idle)
  actors.sync(sim, frame)
  assert.equal(cases.count, 1)
  assert.ok(Math.abs(slide.position.z) < 0.001)
  actors.dispose()
})

test('dash streaks survive the render batch reset', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim()
  sim.step({ ...idle, dash: true, moveX: 1 })
  actors.sync(sim, frame)
  assert.ok(batch(scene, 'Light streaks').count >= 3)
  actors.dispose()
})

test('headshot and penetrating contact accents expire independently of ground marks', () => {
  const { sim, actors, hit } = setupHit()
  Object.assign(hit, { weapon: 'rifle', zone: 'head', exitX: 2.3, exitY: 0, exitZ: 1.5 })
  actors.sync(sim, frame)
  const has = (type: string) => actors['fx'].some((e) => e.active && e.type === type)
  assert.ok(has('perforation') && has('headshot'))
  actors.sync(sim, 0.14)
  assert.ok(!has('perforation') && has('headshot'))
  actors.sync(sim, 0.12)
  assert.ok(!has('headshot'))
  actors.dispose()
})

test('weapon camera impulse is directional, bounded and consistent at different render rates', () => {
  const kick = (weapon: 'shotgun' | 'smg', fps: number) => {
    const spring = new CameraRecoil()
    const sim = new CombatSim({ primary: weapon })
    sim.step({ ...idle, attack: true })
    spring.push(sim.events.find((e) => e.type === 'attack')!)
    for (let n = 0; n < fps / 30; n++) spring.advance(1 / fps)
    assert.equal(spring.y, 0)
    assert.ok(spring.x < 0 && spring.x >= -0.14)
    const result = Math.abs(spring.x)
    spring.advance(0.5)
    assert.ok(Math.abs(spring.x) < 0.0001)
    return result
  }
  assert.ok(Math.abs(kick('shotgun', 30) - kick('shotgun', 120)) < 1e-6)
  assert.ok(kick('shotgun', 60) > 5 * kick('smg', 60))
})

test('every gun drops its own spent case: belt links with machine-gun steel, glowing cells from the crystal gun', () => {
  for (const [primary, kinds] of [
    ['machineGun', ['Spent machineGun', 'Spent link']],
    ['rifle', ['Spent rifle']],
    ['smg', ['Spent smg']],
    ['prism', ['Spent prism']],
  ] as const) {
    const scene = new THREE.Scene()
    const actors = new Actors(scene)
    const sim = new CombatSim({ primary })
    sim.step({ ...idle, attack: true })
    actors.sync(sim, frame)
    for (const name of kinds) assert.equal(batch(scene, name).count, 1, primary + ' ' + name)
    assert.equal(batch(scene, 'Spent pistol').count, 0)
    actors.dispose()
  }
})

test('quiet scenes retain and reuse settled poses, a surge fades them without replaying the landing', () => {
  const { scene, sim, actors, hit, enemy } = setupHit()
  actors.sync(sim, frame)
  sim['releaseEnemy'](enemy)
  sim.tick++
  sim.events.length = 0
  sim.events.push({ ...hit, type: 'kill', weapon: 'katana', source: 'katana' })
  actors.sync(sim, frame)
  const body = actors['fallen'][0]
  assert.ok(body.life > 8)
  for (let i = 0; i < 36; i++) actors.sync(sim, 0.1)
  const saved = actors['foes']['resting'][0]
  assert.ok(saved.count > 5)
  const mesh = saved.meshes[0]
  const before = position(mesh)
  actors.sync(sim, 0)
  assert.ok(position(mesh).distanceTo(before) < 1e-6)
  assert.ok(scene.children.length > 0)
  const age = body.age
  for (let i = 0; i < 45; i++) sim['spawnEnemy']('grunt', 7)
  actors.sync(sim, frame)
  assert.ok(body.life > 0.35 && body.life < 0.43)
  assert.ok(Math.abs(body.age - age - frame) < 1e-7)
  for (let i = 0; i < 32; i++) actors.sync(sim, frame)
  assert.ok(body.life <= 0)
  actors.dispose()
})

test('living blade cuts follow the target with different slopes, and do not bleed through slot reuse', () => {
  const { sim, actors, hit, enemy } = setupHit()
  for (const side of [-1, 1]) {
    hit.weapon = 'katana'
    hit.source = 'katana'
    hit.eccentricity = side * 0.68
    sim.tick++
    actors.sync(sim, frame)
  }
  const marks = actors['marks']
  assert.ok(marks[0].slope < 0 && marks[1].slope > 0)
  sim.events.length = 0
  enemy.generation++
  actors.sync(sim, frame)
  assert.ok(marks.every((m) => m.life <= 0))
  actors.dispose()
})
