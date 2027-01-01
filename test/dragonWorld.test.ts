import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { afterTargets, sectorRoad } from '../src/afterRoutes.ts'
import { afterworld } from '../src/afterworld.ts'
import { GroundWindow } from '../src/terrain.ts'
import type { SurveyCover } from '../src/world.ts'
import { FieldWork } from '../src/field.ts'
import { vessels } from '../src/urns.ts'

const anchors = [
  ['Dragon’s blood', 'Shu’ab skiff', 'Heart in resin'],
  ['Salt hoist', 'Vent bubbles', 'Amber pulse'],
  ['Plank road silk', 'Updraft', 'Silk lock'],
]

for (const index of [18, 19, 20]) for (const phase of [1, 2, 3]) {
  const name = anchors[index - 18][phase - 1]
  test(name + ' moves in both mobile views without blocking the road, caches or mining', () => {
    const goals = afterTargets(index), road = sectorRoad(goals, phase), target = road[1]
    const ground = new T.PlaneGeometry(150, 150, 180, 180).rotateX(-Math.PI / 2)
    const rgb = new Float32Array(ground.getAttribute('position').count * 3).fill(.23)
    ground.setAttribute('color', new T.BufferAttribute(rgb, 3))
    const view = new GroundWindow(ground)
    const { group, animate } = afterworld(index, phase, 39, 120, ground)
    const part = group.getObjectByName(name)
    assert.ok(part)
    assert.ok(rgb.every(Number.isFinite))
    group.updateMatrixWorld(true)
    const before = part.matrixWorld.clone()
    animate(2.7)
    group.updateMatrixWorld(true)
    assert.ok(!part.matrixWorld.equals(before))
    const center = new T.Box3().setFromObject(part).getCenter(new T.Vector3())
    const open = group.userData.afterworldOpen
    for (const p of goals) assert.ok(open(p.x, p.y, 4.2))
    for (let j = 1; j < road.length; j++) {
      const a = road[j - 1], b = road[j]
      for (let t = 0; t <= 1; t += 1 / 256)
        assert.ok(open(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.4))
    }
    for (const seed of [17, 120, 713]) {
      const stock = [...new FieldWork(false, phase).nodes, ...vessels(seed, 4, true).filter(n => n.phase === phase)]
      afterworld.deposits(goals, phase, stock, open)
      for (const a of stock) {
        assert.ok(open(a.x, a.y, 1.3))
        assert.ok(stock.every(b => b === a || Math.hypot(a.x - b.x, a.y - b.y) >= 4))
        assert.ok(Math.hypot(a.x - target.x, a.y - target.y) >= 6)
      }
    }
    view.registerLandmarks(group)
    const plan: SurveyCover[] = group.userData.afterworldSites((child: T.Object3D) => view.landmarkSource(child))
    const seats = plan.filter(p => p.kind === 'site' && p.landmark)
    assert.equal(seats.length, 1)
    // Contact darkening survives on phones with live shadows disabled.
    const { width, height, widthSegments, heightSegments } = ground.parameters
    const ix = Math.round((seats[0].x / width + .5) * widthSegments)
    const iz = Math.round((seats[0].z / height + .5) * heightSegments)
    const col = ground.getAttribute('color'), at = iz * (widthSegments + 1) + ix
    assert.ok((col.getX(at) + col.getY(at) + col.getZ(at)) / 3 < .19)
    for (const portrait of [true, false]) {
      const eye = new T.PerspectiveCamera(54, portrait ? 390 / 844 : 844 / 390, .1, 160)
      const h = portrait ? 16.9 : 12.45
      eye.position.set(target.x, h, target.y + 1.6 + .56 * h)
      eye.lookAt(target.x, 0, target.y + 1.6)
      eye.updateMatrixWorld()
      view.fit(eye)
      const point = center.clone().project(eye)
      assert.ok(Math.abs(point.x) < .94 && Math.abs(point.y) < .96, String(point.toArray()))
      let draws = 0, triangles = 0
      group.traverse(o => {
        if (!(o instanceof T.InstancedMesh) || !o.count) return
        draws++
        triangles += (o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count)) / 3
      })
      assert.ok(draws <= 18 && triangles < 30000, draws + ' draws, ' + triangles + ' triangles')
    }
    group.traverse(o => {
      if (!(o instanceof T.InstancedMesh)) return
      o.geometry.dispose()
      if (Array.isArray(o.material)) for (const m of o.material) m.dispose()
      else o.material.dispose()
      o.dispose()
    })
    ground.dispose()
  })
}
