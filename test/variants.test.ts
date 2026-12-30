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

test('a late mesh never builds a dummy and its electric arc follows the actual actor', (t) => {
  const scene = new THREE.Scene(), actors = new Actors(scene), sim = new CombatSim()
  t.after(() => actors.dispose())
  sim['spawnEnemy']('grunt', 4)
  const enemy = sim['activeEnemies'][0]!
  Object.assign(enemy, { x: 8, y: -7, z: 1, statusTime: 1, statusElement: 'electric' })
  actors.sync(sim, frame)
  assert.equal(scene.getObjectByName('foe-grunt-chest'), undefined)
  const arcs = batch(scene, 'Light streaks')
  arcs.count = 0
  actors['arcs'](enemy, 1, 0)
  assert.ok(arcs.count > 0)
  for (let i = 0; i < arcs.count; i++) {
    const [x, z, y] = transform(arcs, i).elements.slice(12)
    assert.ok(Math.hypot(x - enemy.x, y - enemy.y) < .6)
    assert.ok(z >= enemy.z && z < enemy.z + 1.5)
  }
  sim['kill'](enemy, 'pistol', 'physical', 1, 0, 'core')
  sim.tick++
  actors.sync(sim, frame)
  assert.equal(actors['dummies'], undefined)
})

test('a Barrow Weaver crouches along its locked lane and the seer dummy levitates without planted feet', async () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  await actors.prepareWeavers()
  const sim = new CombatSim()
  const [ram, seer] = sim.enemies
  Object.assign(ram, { active: true, x: 0, y: 5, radius: 0.62, kind: 'ram' })
  Object.assign(seer, { active: true, x: 2, y: 4, radius: 0.48, z: 0.6, kind: 'seer', practiceDummy: true })
  actors.sync(sim, frame)
  const brood = batch(scene, 'Weavers')
  const head = () => actors['weavers'].contact(ram, new THREE.Vector3(0, 1.54, 0.1))
  const crown = batch(scene, 'foe-seer-orbit')
  const rest = head()
  const low = transform(crown)
  assert.equal(brood.count, 1)
  assert.equal(batch(scene, 'foe-ram-hoof').count, 0)
  assert.equal(batch(scene, 'foe-ram-head').count, 0)
  assert.equal(batch(scene, 'foe-foot').count, 0)
  Object.assign(ram, { telegraph: 0.65, chargeX: 1, chargeY: 0 })
  actors.sync(sim, frame)
  seer.telegraph = 0.72
  seer.z += 0.2
  for (let i = 0; i < 30; i++) {
    ram.telegraph -= frame
    sim.tick++
    actors.sync(sim, frame)
  }
  const crouch = head()
  assert.ok(crouch.y < rest.y - 0.1)
  assert.ok(crouch.x > ram.x + 0.1)
  assert.ok(transform(crown).elements[13] > low.elements[13])
  actors.sync(sim, 0)
  assert.deepEqual(head(), crouch)
  actors.clear()
  assert.equal(brood.count + crown.count, 0)
  actors.dispose()
})

test('a full crowd preserves each articulated part and all transforms stay finite', async () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  await actors.prepareWeavers()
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
  const brood = batch(scene, 'Weavers')
  assert.equal(brood.count, sim.enemies.length)
  const data = actors['weavers'].batch['pixels']
  assert.ok(data.every(Number.isFinite))
  const weights = brood.geometry.getAttribute('skinWeight')
  const bones = brood.geometry.getAttribute('skinIndex')
  const used = new Set<number>()
  for (let i = 0; i < weights.count; i++) {
    let sum = 0
    for (let j = 0; j < 4; j++) {
      const w = weights.getComponent(i, j)
      sum += w
      if (w) used.add(bones.getComponent(i, j))
    }
    assert.ok(Math.abs(sum - 1) < 1e-6)
  }
  assert.deepEqual(
    [...used].sort((a, b) => a - b),
    Array.from({ length: 26 }, (_, i) => i),
  )
  for (const enemy of sim.enemies) {
    if (enemy.id % 2) {
      enemy.kind = 'seer'
      enemy.practiceDummy = true
      enemy.z = 0.6
      enemy.telegraph = 0.72
      enemy.generation++
    } else enemy.x += 0.2
  }
  sim.tick++
  actors.sync(sim, frame)
  assert.equal(brood.count, sim.enemies.length / 2)
  assert.ok(data.every(Number.isFinite))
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

test('the Weaver keeps her own body when a kill and a respawn share a slot', async (t) => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  await actors.prepareWeavers()
  t.after(() => actors.dispose())
  const sim = new CombatSim()
  const e = sim.enemies[0]
  Object.assign(e, { kind: 'ram', radius: 0.63, active: true, x: 1, y: 2, generation: 42 })
  actors.sync(sim, frame)
  const before = actors['weavers']['liveSlots'][0]!
  sim.events.push({
    type: 'kill',
    enemyKind: 'ram',
    weapon: 'pistol',
    element: 'electric',
    zone: 'core',
    power: 55,
    targetId: 0,
    targetGeneration: 42,
    defeatedRadius: 0.63,
    x: 1,
    y: 2,
    z: 0.79,
    dx: 1,
    dy: 0,
  })
  Object.assign(e, { x: -7, generation: 43 })
  sim.tick++
  actors.sync(sim, frame)
  assert.equal(actors['fallen'][0].pose, 'shock')
  assert.equal(batch(scene, 'Weavers').count, 2)
  assert.equal(scene.getObjectByName('foe-ram-head'), undefined)
  assert.equal(actors['weavers']['bodies'][0], before)
  assert.notEqual(actors['weavers']['liveSlots'][0], before)
  const head = before.joints[2].clone()
  for (let i = 0; i < 48; i++) {
    sim.events.length = 0
    sim.tick++
    actors.sync(sim, frame)
    assert.ok(before.joints.every((joint) => joint.elements.every(Number.isFinite)))
  }
  assert.ok(!head.equals(before.joints[2]))
  assert.ok(before.joints[0].elements[12] > -1)
  assert.ok(actors['weavers']['liveSlots'][0]!.joints[0].elements[12] < -5)
  actors.clear()
  assert.equal(batch(scene, 'Weavers').count, 0)
})
