import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { afterTargets } from '../src/afterRoutes.ts'
import { afterworld } from '../src/afterworld.ts'
import { CAMPAIGN_RADIUS } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { vessels } from '../src/urns.ts'
import { GroundWindow } from '../src/terrain.ts'
import { World } from '../src/world.ts'

function view(x: number, z: number, portrait: boolean) {
  const height = portrait ? 16.9 : 12.45
  const camera = new T.PerspectiveCamera(54, portrait ? 390 / 844 : 844 / 390, 0.1, 160)
  camera.position.set(x, height, z + height * 0.56)
  camera.lookAt(x, 0, z)
  camera.updateMatrixWorld()
  return camera
}

function count(group: T.Group) {
  let triangles = 0
  let calls = 0
  group.traverse(o => {
    if (!(o instanceof T.InstancedMesh) || !o.count) return
    const g = o.geometry
    triangles += (o.count * (g.index?.count ?? g.attributes.position.count)) / 3
    calls++
  })
  return { triangles, calls }
}

test('each of the 24 sites has its own moving centrepiece, clear approaches and camera-trimmed scenery', () => {
  const movements = new Set<string>()
  const tiled = new T.PlaneGeometry(150, 150, 180, 180).rotateX(-Math.PI / 2)
  const seat = new T.Matrix4(),
    at = new T.Vector3(),
    box = new T.Box3()
  for (let index = 0; index < 8; index++)
    for (let phase = 1; phase <= 3; phase++) {
      const key = 'route ' + index + ', sector ' + phase
      const { group, animate } = afterworld(index, phase, CAMPAIGN_RADIUS, 120)
      const goals = afterTargets(index),
        target = goals[phase - 1]
      const path = [phase === 1 ? { x: 0, y: 0 } : goals[phase + 1], target]
      if (phase < 3) path.push(goals[phase + 2])
      const plans = group.userData.afterworldSites((child: T.Object3D) => child) as {
        landmark: boolean
        x: number
        z: number
        outline: number[]
        crest: number[]
      }[]
      assert.equal(plans.filter(site => site.landmark).length, 1, key)
      const open = group.userData.afterworldOpen
      const urns = vessels(120, (index % 4) + 1, true).filter(u => u.phase === phase)
      const deposits = [...new FieldWork(false, phase).nodes, ...urns]
      const stock = () => deposits.map(n => [n.kind, 'hits' in n ? n.hits : n.brokenAt])
      const before = stock()
      afterworld.deposits(goals, phase, deposits, open)
      assert.deepEqual(stock(), before, key)
      for (const n of deposits) {
        assert.ok(open(n.x, n.y, 1.3), key)
        assert.ok(Math.hypot(n.x - target.x, n.y - target.y) >= 6, key)
        assert.ok(deposits.every(d => d === n || Math.hypot(n.x - d.x, n.y - d.y) >= 4), key)
      }
      const placed = structuredClone(deposits)
      afterworld.deposits(goals, phase, deposits, open)
      assert.deepEqual(deposits, placed, key)
      for (const site of plans) {
        assert.equal(open(site.x, site.z, 0.1), false, key)
        assert.ok([...site.outline, ...site.crest].every(Number.isFinite), key)
      }
      assert.ok(
        plans.some(p => p.outline.length > 0),
        key,
      )
      assert.ok(open(0, 0, 6), key)
      for (const p of goals) assert.ok(open(p.x, p.y, 4), key)
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j]
        // Overlapping 1.4 m discs at <= 25 cm intervals guarantee a
        // continuous 2.5 m strip, including the turns at the markers.
        const steps = Math.ceil(4 * Math.hypot(a.x - b.x, a.y - b.y))
        for (let k = 0; k <= steps; k++) {
          const f = k / steps
          const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f
          assert.ok(open(x, y, 1.4), key)
          assert.ok(deposits.every(n => (x - n.x) ** 2 + (y - n.y) ** 2 >= 2.8 ** 2), key)
        }
      }

      const rotor = group.children.find(child => child instanceof T.Group)?.children[0]
      assert.ok(rotor?.name, key)
      movements.add(rotor.name)
      group.updateMatrixWorld(true)
      const first = rotor.matrixWorld.clone()
      animate(2.17)
      group.updateMatrixWorld(true)
      assert.ok(!rotor.matrixWorld.equals(first), key)
      group.traverse(o => {
        if (o instanceof T.PointLight) assert.equal(o.layers.mask, 0, key)
        if (!(o instanceof T.InstancedMesh)) return
        const geometry = o.geometry
        geometry.computeBoundingBox()
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, seat)
          seat.premultiply(o.matrixWorld)
          assert.ok(Number.isFinite(seat.elements[12]) && seat.determinant() > 0, key)
          box.copy(geometry.boundingBox!).applyMatrix4(seat)
          if (box.max.y < 0.4) continue
          // Check the actual moving models in addition to the survey.
          const position = geometry.getAttribute('position')
          for (let j = 0; j < position.count; j++) {
            at.fromBufferAttribute(position, j).applyMatrix4(seat)
            if (at.y < 0.4) continue
            if (Math.abs(at.x) < 1.24 || Math.abs(at.z) < 1.24 || at.x ** 2 + at.z ** 2 < 36)
              assert.fail(key + ' central lane blocked by ' + o.name)
            if ((at.x - target.x) ** 2 + (at.z - target.y) ** 2 < 16) assert.fail(key + ' target obscured by ' + o.name)
          }
        }
      })
      const full = count(group)
      assert.ok(full.calls <= 24, key)
      const window = new GroundWindow(tiled)
      window.registerLandmarks(group)
      window.fit(view(target.x, target.y, true))
      const portrait = count(group)
      assert.ok(portrait.triangles < full.triangles && portrait.triangles < 44000, key)
      window.fit(view(0, 0, false))
      // Panning must not remove reservations on the far side of the arena.
      assert.equal(open(target.x, target.y - 7, 0.2), false, key)
    }
  assert.equal(movements.size, 24)
  tiled.dispose()
})

test('the voyage survives a repeated site, interrupted build and return to the original campaign', () => {
  const scene = new T.Scene(),
    world = new World(scene)
  const seed = 41
  function enter(index: number, phase: number) {
    world.setBiome('salisbury', seed, phase, CAMPAIGN_RADIUS, false, { index, build: afterworld })
    return scene.getObjectByName('landmarks')!
  }
  try {
    const moor = enter(0, 1)
    assert.ok(moor.getObjectByName('Storm pennant'))
    world.fitView(view(0, 0, true))
    const cover = world.surveyCover(39)
    assert.ok(cover.some(a => a.kind === 'site' && a.landmark))
    assert.ok(cover.some(a => a.kind === 'site' && Math.hypot(a.x, a.z) > 24 && a.outline.length > 0))
    world.fitView(view(25, 12, false))
    assert.deepEqual(world.surveyCover(39), cover)
    assert.ok(world.surveyCover(5).every(a => Math.hypot(a.x, a.z) <= 5))
    assert.equal(enter(0, 1), moor)
    assert.ok(enter(0, 2).getObjectByName('Peat windlass'))
    const village = enter(7, 2)
    assert.ok(village.getObjectByName('Hearth'))
    world.approach('salisbury', seed, 1, CAMPAIGN_RADIUS, false, { index: 0, build: afterworld })
    for (let i = 0; i < 9; i++) assert.equal(world.rise(0), false)
    const rebuilt = enter(7, 2)
    assert.ok(rebuilt.getObjectByName('Hearth'))
    assert.notEqual(rebuilt, village)
    world.setBiome('salisbury', seed, 2, CAMPAIGN_RADIUS)
    const original = scene.getObjectByName('landmarks')!
    assert.equal(original.userData.site, 'salisbury')
    assert.equal(original.userData.afterworldOpen, undefined)
    assert.equal(
      world.surveyCover(39).some(a => a.kind === 'site'),
      false,
    )
  } finally {
    world.dispose()
  }
})

test('boarding Nine has a clear deck, a readable registration in both orientations and a working SOS mast', () => {
  const scene = new T.Scene(),
    world = new World(scene)
  try {
    world.setBiome('abbey', 79, 3, CAMPAIGN_RADIUS, false, { index: 7, build: afterworld })
    const relay = afterTargets(7)[2]
    const x = relay.x,
      z = relay.y - 2.5
    assert.ok(world.open(x, z, 1.5))
    assert.ok(!world.open(x, z - 4.5, 0.2))
    const registration = scene.getObjectByName('Nine') as T.InstancedMesh
    const signal = scene.getObjectByName('SOS')!
    const point = new T.Vector3(),
      seat = new T.Matrix4()
    for (const portrait of [true, false]) {
      const camera = view(x, z, portrait)
      world.fitView(camera)
      scene.updateMatrixWorld(true)
      let visible = 0
      for (let i = 0; i < registration.count; i++) {
        registration.getMatrixAt(i, seat)
        point.setFromMatrixPosition(seat.premultiply(registration.matrixWorld)).project(camera)
        if (Math.abs(point.x) < 0.9 && Math.abs(point.y) < 0.93 && Math.abs(point.z) < 1) visible++
      }
      assert.ok(visible > 0)
    }
    let flashes = ''
    for (let i = 0; i < 34; i++) {
      world.update((i + 0.1) / 4.4, { x, y: z })
      flashes += signal.visible ? '1' : '0'
    }
    assert.equal(flashes.split(/0+/).filter(Boolean).join(' '), '1 1 1 111 111 111 1 1 1')
  } finally {
    world.dispose()
  }
})
