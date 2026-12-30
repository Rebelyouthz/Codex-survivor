import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { afterTargets, sectorRoad } from '../src/afterRoutes.ts'
import { afterworld } from '../src/afterworld.ts'
import { GroundWindow } from '../src/terrain.ts'
import { FieldWork } from '../src/field.ts'
import { Sounding } from '../src/voyageWork.ts'
import { vessels } from '../src/urns.ts'

const anchors = [
  ['Sun galley', 'Armillary', 'Green flash'],
  ['Iguaca', 'Cable trolley', 'Gregorian focus'],
]
function camera(x: number, z: number, portrait: boolean) {
  const view = new T.PerspectiveCamera(54, portrait ? 390 / 844 : 844 / 390, 0.1, 160)
  const h = portrait ? 16.9 : 12.45
  view.position.set(x, h, z + 0.56 * h)
  view.lookAt(x, 0, z)
  view.updateMatrixWorld()
  return view
}

for (const index of [16, 17]) {
  test('station ' + index + ' has three clear paths and working machinery in the mobile lens', () => {
    for (let phase = 1; phase <= 3; phase++) {
      const label = anchors[index - 16][phase - 1]
      const goals = afterTargets(index),
        road = sectorRoad(goals, phase)
      const target = road[1]
      const ground = new T.PlaneGeometry(150, 150, 180, 180).rotateX(-Math.PI / 2)
      const pos = ground.getAttribute('position')
      ground.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.count * 3).fill(0.23), 3))
      // World's UV grid is shared with the next location.
      const shared = ground.getAttribute('uv'),
        grid = shared.array.slice()
      const view = new GroundWindow(ground)
      const { group, animate } = afterworld(index, phase, 39, 120, ground)
      assert.deepEqual(shared.array, grid, label)
      if (index === 17 && phase === 3) {
        assert.notEqual(ground.getAttribute('uv'), shared)
        const normal = ground.getAttribute('normal')
        for (let i = 0; i < pos.count; i++) {
          const r = Math.hypot(pos.getX(i), pos.getZ(i))
          if (r <= 39) assert.ok(Math.abs(pos.getY(i)) < 1e-6, 'reflector lip inside the arena')
          if (r > 19 && r <= 39) assert.ok(normal.getX(i) * pos.getX(i) + normal.getZ(i) * pos.getZ(i) < 0, label)
        }
      }
      const part = group.getObjectByName(label)
      assert.ok(part, label)
      group.updateMatrixWorld(true)
      const before = part.matrixWorld.clone()
      animate(2.7)
      group.updateMatrixWorld(true)
      assert.equal(part.matrixWorld.equals(before), false, label)
      const center = new T.Box3().setFromObject(part).getCenter(new T.Vector3())
      const open = group.userData.afterworldOpen
      for (const p of goals) assert.ok(open(p.x, p.y, 4.2), label)
      for (let j = 1; j < road.length; j++)
        for (let n = 0; n <= 256; n++) {
          const a = road[j - 1],
            b = road[j],
            u = n / 256
          assert.ok(open(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 1.4), label)
        }
      const cues = (['rune', 'ore', 'relay', 'passage', 'passage'] as const).map(kind => ({
        id: kind,
        kind,
        x: 0,
        y: 0,
        label: '',
        progress: 0,
        target: 0,
        complete: false,
      }))
      const signal = new Sounding(index, cues, false)
      const aim = cues[phase - 1]
      for (let tick = 0; tick < 600 && aim.progress < aim.target; tick++) {
        signal.tick(aim, { x: aim.x, y: aim.y }, tick, 0)
        assert.ok(open(aim.x, aim.y, 1.75), label)
      }
      assert.equal(aim.progress, aim.target, label)
      const stock = [...new FieldWork(false, phase).nodes, ...vessels(120, 4, true).filter(n => n.phase === phase)]
      afterworld.deposits(goals, phase, stock, open)
      for (const a of stock) {
        assert.ok(open(a.x, a.y, 1.3), label)
        assert.ok(
          stock.every(b => b === a || Math.hypot(a.x - b.x, a.y - b.y) >= 4),
          label,
        )
        assert.ok(Math.hypot(a.x - target.x, a.y - target.y) >= 6, label)
      }
      if (road.length === 3) {
        // The crossing remains aligned to the screen, even for an oblique
        // approach. Both lanterns must stand on the deck.
        const exit = road[2]
        const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.4)
        for (const sign of [-1, 1]) {
          const floor = index === 17 && phase === 2 ? 'metal' : 'block'
          let resting = 0
          // Sample around the rim, clear of the narrow expansion joints.
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4
            ray.ray.origin.set(exit.x + sign * 2.15 + 0.32 * Math.sin(a), 0.3, exit.y - 0.4 + 0.32 * Math.cos(a))
            if (ray.intersectObject(group).some(h => h.object.name === floor)) resting++
          }
          assert.ok(resting >= 6, label + ' landing ' + resting)
        }
      }
      view.registerLandmarks(group)
      const plan = group.userData.afterworldSites((child: T.Object3D) => view.landmarkSource(child))
      assert.equal(plan.filter((p: { landmark: boolean }) => p.landmark).length, 1, label)
      for (const portrait of [true, false]) {
        const eye = camera(target.x, target.y + 1.6, portrait)
        view.fit(eye)
        const point = center.clone().project(eye)
        assert.ok(Math.abs(point.x) < 0.94 && Math.abs(point.y) < 0.96, label + ' ' + point.toArray())
        let draws = 0,
          triangles = 0
        group.traverse(o => {
          if (!(o instanceof T.InstancedMesh) || !o.count) return
          draws++
          triangles += (o.count * (o.geometry.index?.count ?? o.geometry.attributes.position.count)) / 3
        })
        assert.ok(draws <= 18 && triangles < 30000, label + ' ' + draws + ' ' + triangles)
      }
      group.traverse(o => {
        if (o instanceof T.InstancedMesh) {
          o.geometry.dispose()
          if (Array.isArray(o.material)) for (const m of o.material) m.dispose()
          else o.material.dispose()
          o.dispose()
        }
      })
      ground.dispose()
    }
  })
}
