import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'

const frame = 1 / 60

function batch(scene: THREE.Scene, name: string) {
  const mesh = scene.getObjectByName(name)
  assert.ok(mesh instanceof THREE.InstancedMesh, name)
  return mesh
}

function transform(mesh: THREE.InstancedMesh, index = 0) {
  assert.ok(mesh.count > index, mesh.name)
  const matrix = new THREE.Matrix4()
  mesh.getMatrixAt(index, matrix)
  return matrix
}

test('relics animate in the hand, colour the aim and leave different trails', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const equipment = scene.getObjectByName('Liv · equipment')!
  const aim = scene.getObjectByName('Aim')!
  for (const weapon of ['sun', 'storm'] as const) {
    actors.clear()
    const sim = new CombatSim({ primary: weapon })
    const input = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
    sim.step(input)
    actors.sync(sim, frame)
    const held = equipment.children.filter((child) => child.visible)
    assert.deepEqual(
      held.map((child) => child.name),
      [weapon],
    )
    const hand = equipment.parent!
    const ready = hand.quaternion.clone()
    const tip = aim.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
    assert.equal(tip.material.color.r > tip.material.color.b, weapon === 'sun')
    sim.step({ ...input, attack: true })
    actors.sync(sim, frame)
    assert.ok(hand.quaternion.angleTo(ready) > 0.05)
    assert.ok(batch(scene, 'Impact light').count > 0)
    if (weapon === 'sun') {
      const discs = batch(scene, 'Sun discs')
      const first = transform(discs)
      sim.step(input)
      actors.sync(sim, frame)
      const second = transform(discs)
      assert.ok(second.elements[12] > first.elements[12])
      assert.notEqual(first.elements[0], second.elements[0])
      actors.sync(sim, 0)
      assert.deepEqual(transform(discs), second)
    } else {
      assert.equal(batch(scene, 'Sun discs').count, 0)
      assert.ok(batch(scene, 'Light streaks').count >= 4)
    }
  }
  actors.dispose()
})

test('lightning draws a horizontal link across the jump, then fades on simulation time', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim()
  sim.events.push({
    type: 'power',
    powerId: 'lightning',
    weapon: 'storm',
    element: 'electric',
    zone: 'core',
    x: 7,
    y: 1,
    z: 1,
    dx: 1,
    dy: 0,
    power: 5,
  })
  actors.sync(sim, frame)
  const links = batch(scene, 'Light streaks')
  const origins = Array.from({ length: links.count }, (_, i) => transform(links, i).elements[12])
  assert.ok(origins.some((x) => x < 3))
  assert.ok(origins.some((x) => x > 6))
  const first = transform(links)
  actors.sync(sim, 0)
  assert.deepEqual(transform(links), first)
  for (let i = 0; i < 36; i++) actors.sync(sim, frame)
  assert.equal(links.count, 0)
  actors.dispose()
})

test('a ram crouches along its locked lane and the seer levitates without planted feet', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim()
  const [ram, seer] = sim.enemies
  Object.assign(ram, { active: true, x: 0, y: 5, radius: 0.62, kind: 'ram' })
  Object.assign(seer, { active: true, x: 2, y: 4, radius: 0.48, z: 0.6, kind: 'seer' })
  actors.sync(sim, frame)
  const head = batch(scene, 'foe-ram-head')
  const crown = batch(scene, 'foe-seer-orbit')
  const rest = transform(head)
  const low = transform(crown)
  assert.equal(batch(scene, 'foe-ram-hoof').count, 4)
  assert.equal(batch(scene, 'foe-foot').count, 0)
  Object.assign(ram, { telegraph: 0.65, chargeX: 1, chargeY: 0 })
  actors.sync(sim, frame)
  ram.telegraph = 0.19
  seer.telegraph = 0.72
  seer.z += 0.2
  sim.tick += 27
  actors.sync(sim, frame)
  const crouch = transform(head)
  assert.ok(crouch.elements[13] < rest.elements[13] - 0.1)
  assert.ok(crouch.elements[12] > ram.x + 0.4)
  assert.ok(transform(crown).elements[13] > low.elements[13])
  actors.sync(sim, 0)
  assert.deepEqual(transform(head), crouch)
  actors.clear()
  assert.equal(head.count + crown.count, 0)
  actors.dispose()
})

test('a full crowd preserves each articulated part and all transforms stay finite', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  actors.effects.density = 0.63
  const sim = new CombatSim()
  for (const enemy of sim.enemies) {
    Object.assign(enemy, {
      active: true,
      x: enemy.id % 16,
      y: Math.floor(enemy.id / 16),
      kind: 'ram',
      radius: 0.63,
      chargeX: 1,
      chargeY: 0,
      chargeTime: 0.46,
    })
  }
  actors.sync(sim, frame)
  assert.equal(batch(scene, 'foe-ram-hoof').count, 4 * sim.enemies.length)
  assert.equal(batch(scene, 'foe-thigh').count, 4 * sim.enemies.length)
  for (const enemy of sim.enemies) {
    if (enemy.id % 2) {
      enemy.kind = 'seer'
      enemy.z = 0.6
      enemy.telegraph = 0.72
      enemy.generation++
    } else enemy.x += 0.2
  }
  sim.tick++
  actors.sync(sim, frame)
  assert.equal(batch(scene, 'foe-ram-hoof').count, 2 * sim.enemies.length)
  assert.equal(batch(scene, 'foe-seer-orbit').count, sim.enemies.length / 2)
  scene.traverse((node) => {
    if (!(node instanceof THREE.InstancedMesh)) return
    assert.ok(node.count <= node.instanceMatrix.count)
    assert.ok(node.instanceMatrix.array.subarray(0, node.count * 16).every(Number.isFinite))
  })
  actors.dispose()
})

test('campaign only shows progress at the current beacon, including a passage', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  const sim = new CombatSim({ route: true, expedition: true })
  const passage = sim.objectives.find((goal) => goal.kind === 'passage')!
  sim.player.x = passage.x
  sim.player.y = passage.y
  actors.sync(sim, frame)
  const ring = batch(scene, 'Objective ring')
  assert.equal(ring.count, 0)
  sim.activeObjective!.complete = true
  passage.progress = passage.target / 2
  actors.sync(sim, frame)
  assert.equal(ring.count, 1)
  assert.equal(batch(scene, 'Objective progress').count, 12)
  actors.dispose()
})
