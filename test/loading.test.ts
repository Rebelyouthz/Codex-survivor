import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import test from 'node:test'
import * as THREE from 'three'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { CombatSim } from '../src/combat.ts'
import { unpack } from '../src/creatures.ts'
import { unpackScene } from '../src/graphics.ts'
import { bodyFile } from '../src/media.ts'
import { Slices } from '../src/slices.ts'
import { World } from '../src/world.ts'

/** Everything a place is made of, as one string: corners, colours and where each copy stands. */
function print(scene: THREE.Scene) {
  const rows: string[] = []
  const sum = (list: ArrayLike<number>) => {
    let h = 7
    for (let i = 0; i < list.length; i++) h = (Math.imul(h, 31) + Math.round(list[i]! * 1000)) | 0
    return h
  }
  scene.traverse((o) => {
    const { geometry, instanceMatrix, instanceColor, count } = o as THREE.InstancedMesh
    if (!geometry) return
    const parts = Object.keys(geometry.attributes)
      .sort()
      .map((key) => key + sum(geometry.attributes[key]!.array))
    rows.push(
      [
        o.name,
        count ?? 1,
        ...parts,
        instanceMatrix && sum(instanceMatrix.array),
        instanceColor && sum(instanceColor.array),
      ].join(),
    )
  })
  return rows
}

test('a sector built a little at a time is the same as one built in one go', () => {
  const places = [
    ['quarry', 2],
    ['vault', 3],
    ['desert', 3],
    ['witchwood', 1],
    ['blakulla', 3],
    ['salisbury', 1],
  ] as const
  const one = new THREE.Scene(),
    two = new THREE.Scene()
  const whole = new World(one),
    slow = new World(two)
  for (const [biome, phase] of places) {
    whole.setBiome(biome, 90 + phase, phase)
    slow.approach(biome, 90 + phase, phase)
    let steps = 0
    while (slow.raising) {
      slow.rise(0)
      steps++
    }
    assert.ok(steps > 12, biome + ' in ' + steps + ' steps')
    assert.deepEqual(print(two), print(one), biome)
    assert.deepEqual([...slow['scenery'].keys()], [...whole['scenery'].keys()], biome)
  }
  whole.dispose()
  slow.dispose()
})

test('a place left half built is taken down, and can be built again', () => {
  const scene = new THREE.Scene(),
    world = new World(scene),
    other = new THREE.Scene(),
    fresh = new World(other)
  world.approach('quarry', 5, 2)
  for (let i = 0; i < 9; i++) world.rise(0)
  assert.ok(world.raising)
  world.update(1)
  world.setBiome('hollow', 6, 3)
  world.setBiome('quarry', 5, 2)
  fresh.setBiome('hollow', 6, 3)
  fresh.setBiome('quarry', 5, 2)
  assert.deepEqual(print(scene), print(other))
  world.dispose()
  fresh.dispose()
})

test('the first picture is sent in parts, and nothing stays hidden after it', () => {
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera()
  const things = Array.from({ length: 40 }, (_, i) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial())
    mesh.layers.mask = i % 3 ? 1 : 3
    mesh.frustumCulled = i % 2 === 0
    mesh.visible = i !== 7
    scene.add(mesh)
    return mesh
  })
  const drawn: number[] = [],
    maps: boolean[] = []
  const shadowMap = { autoUpdate: true, needsUpdate: false }
  const renderer = {
    shadowMap,
    setScissorTest() {},
    setScissor() {},
    render() {
      drawn.push(things.filter((mesh) => mesh.visible && mesh.layers.mask).length)
      maps.push(shadowMap.needsUpdate)
    },
  } as unknown as THREE.WebGLRenderer
  const looks = () => things.map((mesh) => [mesh.layers.mask, mesh.frustumCulled])
  const before = looks()
  const half = unpackScene(renderer, scene, camera)
  half.next()
  // Another place is wanted: the work is dropped, and everything is as it was.
  half.return()
  assert.deepEqual(looks(), before)
  for (const _ of unpackScene(renderer, scene, camera));
  assert.deepEqual(looks(), before)
  assert.equal(
    drawn.reduce((a, b) => a + b),
    39,
    'each once, the hidden one never',
  )
  assert.ok(Math.max(...drawn) <= 14)
  assert.deepEqual(maps, [true, true, false], 'shadows once for each start')
  assert.deepEqual(shadowMap, { autoUpdate: true, needsUpdate: false })
  assert.equal([...unpackScene(renderer, scene, camera)].length, 0, 'what has been sent is not sent again')
})

test('long work is laid down every few milliseconds, and waiting does not count as work', async (t) => {
  // A clock of its own: a busy machine must not decide what this says.
  let now = 100
  t.mock.method(performance, 'now', () => now)
  const told: number[] = []
  const work = new Slices(
    () => {
      now += 50 // Whatever happens while the work is laid down.
      return 0
    },
    (ms) => told.push(ms),
  )
  assert.equal(work.breath(), undefined, 'nothing has been done yet')
  now += 2
  assert.equal(work.breath(), undefined, 'not enough to stop for')
  now += 2
  await work.breath()
  now += 1
  await work.breath(true)
  now += 7
  await work.breath()
  now += 1.5
  assert.equal(work.stop(), 1.5)
  assert.deepEqual(told, [4, 1, 7, 1.5])
  assert.equal(work.total, 13.5)
  assert.equal(work.worst, 7)
})

test('a body is unpacked to where its corners stand, whichever way the file keeps them', () => {
  const corners = 60,
    stride = 8,
    packed = new Int16Array(corners * stride),
    small = new Int8Array(corners * 4)
  for (let i = 0; i < packed.length; i++) packed[i] = Math.round(Math.sin(i * 1.7) * 32767)
  for (let i = 0; i < small.length; i++) small[i] = Math.round(Math.sin(i * 0.9) * 127)
  const layouts = [
    new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(packed, stride), 3, 2, true),
    new THREE.BufferAttribute(small, 4, true),
    new THREE.BufferAttribute(
      Float32Array.from({ length: corners * 3 }, (_, i) => Math.cos(i)),
      3,
    ),
  ]
  for (const layout of layouts) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', layout)
    const other = new THREE.BufferAttribute(new Float32Array(corners * 4), 4)
    for (const key of ['normal', 'uv', 'skinIndex', 'skinWeight', '_part']) geometry.setAttribute(key, other)
    const mesh = new THREE.Mesh(geometry)
    mesh.position.set(0.3, -1.2, 4)
    mesh.rotation.set(0.4, 2.1, -0.7)
    mesh.scale.setScalar(1.7)
    mesh.updateMatrixWorld()
    const out = unpack(mesh).getAttribute('position'),
      v = new THREE.Vector3()
    for (let i = 0; i < corners; i++) {
      v.fromBufferAttribute(layout, i).applyMatrix4(mesh.matrixWorld)
      assert.ok(v.distanceTo(new THREE.Vector3().fromBufferAttribute(out, i)) < 1e-5)
    }
  }
})

test('every body has a lighter copy for phones, and the one-file edition uses the full one', () => {
  const names = new Set([
    'skinwalker',
    ...Object.keys(SPECIES),
  ])
  for (const name of names) {
    const full = new URL('../public/media/' + name + '.glb', import.meta.url),
      small = new URL('../public/media/' + name + '.small.glb', import.meta.url)
    assert.ok(existsSync(small), name)
    assert.ok(statSync(small).size < statSync(full).size, name)
    // The same corners and bones, so everything measured on the one is true of the other.
    const shape = (file: URL) => {
      const bytes = readFileSync(file)
      const { meshes, skins, nodes, accessors } = JSON.parse(
        bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString(),
      ) as Record<string, { count?: number; name?: string; joints?: number[] }[]>
      return JSON.stringify([meshes, skins, nodes, accessors!.map((a) => a.count)])
    }
    assert.equal(shape(small), shape(full), name)
  }
  const page = globalThis as { window?: unknown }
  page.window = {}
  assert.deepEqual(bodyFile('ram', true), { url: './media/ram.small.glb', small: true })
  assert.deepEqual(bodyFile('ram', false), { url: './media/ram.glb', small: false })
  page.window = { zeroMedia: { 'ram.glb': 'data:x' } }
  assert.deepEqual(bodyFile('ram', true), { url: 'data:x', small: false })
  delete page.window
})

test('a shot meets the torso or the projected limbs in its way', () => {
  let met = 0, extensions = 0
  for (let i = 0; i < 400; i++) {
    const sim = new CombatSim({ seed: 3 })
    sim['spawnTimer'] = 1e9
    sim['spawnEnemy']('grunt', 6, i)
    const foe = sim.enemies.find((enemy) => enemy.active)!
    const angle = i * 2.4,
      speed = 20 + (i % 7) * 9,
      radius = 0.08 + (i % 3) * 0.1
    const step = speed / 60,
      ux = Math.cos(angle),
      uy = Math.sin(angle)
    // Aimed past the foe by anything from a direct hit to a clear miss, and ending just short of or inside it.
    const past = ((i % 21) - 10) * 0.12,
      along = (0.2 + (i % 9) * 0.2) * step + ((i % 4) - 1) * 0.2
    const x = foe.x - ux * along - uy * past,
      y = foe.y - uy * along + ux * past
    const before = foe.health
    sim['spawnProjectile'](x, y, 0.6, ux, uy, speed, 5, true, 'pistol', 'physical', radius, 1, 1)
    const room = foe.radius + radius
    const t = Math.max(0, Math.min(step, (foe.x - x) * ux + (foe.y - y) * uy))
    const near = Math.hypot(x + ux * t - foe.x, y + uy * t - foe.y)
    if (Math.abs(near - room) < 1e-6) continue
    // Independent nearest-point test in local space, including shots whose
    // infinite line reaches the torso but whose current step falls short.
    assert.equal(foe.guise, 'goblin')
    const bearing = Math.atan2(sim.player.y - foe.y, sim.player.x - foe.x)
    const fx=Math.cos(bearing), fy=Math.sin(bearing)
    let limb = false
    if (Math.abs(past)>room) for (const [wide,depth,size] of [[.98,.1,.18],[1.12,.37,.16],[.72,.87,.16]]) {
      for (const side of [-1,1]) {
        const ox=foe.x-x+(depth*fx-wide*side*fy)*foe.radius
        const oy=foe.y-y+(depth*fy+wide*side*fx)*foe.radius
        const u=Math.max(0,Math.min(step,ox*ux+oy*uy))
        if (Math.hypot(ox-u*ux,oy-u*uy)<=radius+size*foe.radius) limb=true
      }
    }
    sim['updateProjectiles']()
    assert.equal(foe.health < before, near < room || limb, `shot ${i}: ${near} against ${room}`)
    if (near < room) met++
    if (limb) extensions++
  }
  assert.ok(extensions>0)
  assert.ok(met > 80 && met < 380, String(met))
})
