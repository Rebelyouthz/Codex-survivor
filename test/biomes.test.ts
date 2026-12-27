import { tepeDeposits } from '../src/tepePlan.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World, TRAIL } from '../src/world.ts'
import { missions } from '../src/session.ts'
import { CAMPAIGN_RADIUS, CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'

test('every sector has its own scenery, level traversal and shadows at the edge', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  const sites = new Set<string>()
  for (const [index, { biomes }] of missions.entries()) {
    const sim = new CombatSim({ route: true, stage: index + 1 })
    for (const [phase, biome] of biomes.entries()) {
      world.setBiome(biome, 17, phase + 1)
      world.update(24, { x: 34, y: -16 })
      const ground = scene.getObjectByName('terrain')
      assert.ok(ground instanceof THREE.Mesh)
      const vertices = ground.geometry.getAttribute('position')
      ground.geometry.computeBoundingBox()
      const bounds = ground.geometry.boundingBox
      assert.ok(
        bounds.min.x < -CAMPAIGN_RADIUS &&
          bounds.max.x > CAMPAIGN_RADIUS &&
          bounds.min.z < -CAMPAIGN_RADIUS &&
          bounds.max.z > CAMPAIGN_RADIUS,
      )
      for (let i = 0; i < vertices.count; i++) {
        if (Math.hypot(vertices.getX(i), vertices.getZ(i)) <= CAMPAIGN_RADIUS)
          assert.ok(Math.abs(vertices.getY(i)) < 0.04, biome)
      }
      const sun = scene.getObjectsByProperty('isDirectionalLight', true).find((obj) => obj.castShadow)
      assert.ok(sun instanceof THREE.DirectionalLight)
      assert.ok(sun.target.position.distanceTo(new THREE.Vector3(34, 0, -16)) < 10)
      const site = scene.getObjectByName('landmarks')
      assert.ok(site && site.children.length > 0)
      sites.add(site.userData.site)
      const goals = sim.objectives.filter((goal) =>
        goal.kind === 'passage'
          ? goal.id === 'door' + phase || goal.id === 'door' + (phase + 1)
          : goal.kind === ['rune', 'ore', 'relay'][phase],
      )
      const { nodes } = new FieldWork(false, phase + 1)
      if (biome==='gobekli') tepeDeposits(nodes)
      const clearings = [...goals, ...nodes].map(({ x, y, kind }) => ({
        center: new THREE.Vector3(x, 1, y),
        radius: kind === 'passage' ? 3 : 0.9,
      }))
      let draws = 0
      const matrix = new THREE.Matrix4()
      site.updateWorldMatrix(true, true)
      site.traverse((object) => {
        if (object instanceof THREE.Mesh) draws++
        if (!(object instanceof THREE.InstancedMesh)) return
        object.geometry.computeBoundingBox()
        for (let i = 0; i < object.count; i++) {
          object.getMatrixAt(i, matrix)
          const box = object.geometry.boundingBox!.clone().applyMatrix4(matrix.premultiply(object.matrixWorld))
          if (box.max.y < 0.7 || box.min.y > 2.9) continue
          for (const { center, radius } of clearings)
            assert.ok(box.distanceToPoint(center) >= radius, biome + ' at ' + center.toArray())
        }
      })
      assert.ok(draws <= 16, 'batch the details for mobile')
    }
  }
  assert.equal(sites.size, 12)
  world.dispose()
})

test('the active route beacon animates, moves without rebuilding and clears on sector change', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  for (const kind of ['rune', 'ore', 'relay', 'passage']) {
    world.setRouteTarget(23, -18, kind)
    const beacon = scene.getObjectByName('beacon-' + kind)
    assert.ok(beacon?.visible)
    assert.deepEqual(beacon.position.toArray(), [23, 0, -18])
    const pulse = beacon.getObjectByName('signal')!
    world.update(1)
    pulse.updateMatrix()
    const before = pulse.matrix.clone()
    world.update(2)
    pulse.updateMatrix()
    assert.ok(!pulse.matrix.equals(before))
    world.setRouteTarget(-15, 19, kind)
    assert.equal(scene.getObjectByName('beacon-' + kind), beacon)
    assert.deepEqual(beacon.position.toArray(), [-15, 0, 19])
    world.setRouteTarget(0, 0, 'off')
    assert.ok(!beacon.visible)
  }
  world.setBiome('hideout')
  assert.equal(scene.getObjectByName('beacon-passage'), undefined)
  assert.equal(scene.getObjectByName('landmarks'), undefined)
  world.setBiome('salisbury')
  world.setTrail('capsule')
  world.update(3, TRAIL.capsule)
  assert.ok(scene.getObjectByName('salisbury-trail')?.visible)
  world.dispose()
  assert.equal(scene.children.length, 0)
})
