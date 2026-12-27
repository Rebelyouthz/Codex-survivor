import test from 'node:test'
import assert from 'node:assert/strict'
import { survey, SunWalk, records } from '../src/meridian.ts'
import { makeSurveyDesk } from '../src/chartDesk.ts'
import { Progression } from '../src/progression.ts'
import { Mesh, PerspectiveCamera, Vector3, TorusGeometry } from 'three'
import { mirrorLens, SurveyView } from '../src/surveyView.ts'
function reach(run: SunWalk, index: number, hz = 60) {
  const [x, z] = survey[run.place][index]
  for (let i = 0; i < hz * 0.6; i++) {
    const hit = run.step(1 / hz, x, z, false)
    if (hit && hit !== 'hurt') return hit
  }
}
for (const hz of [30, 60, 120])
  test('Alignment, routes and shaft at ' + hz + ' fps', () => {
    for (const choice of [2, 3]) {
      const w = new SunWalk(0)
      w.step(0.5, -4.3, 2, false)
      w.step(0.2, 0, 0, false)
      w.step(0.2, -4.3, 2, false)
      assert.equal(w.marks, 0)
      assert.equal(reach(w, choice, hz), undefined)
      for (const i of [1, 0]) assert.equal(reach(w, i, hz), 'align')
      assert.equal(reach(w, choice, hz), choice === 2 ? 'canal' : 'open')
      assert.equal(reach(w, 5 - choice, hz), undefined)
      assert.equal(w.route, choice - 1)
      assert.ok(w.open)
    }
    const s = new SunWalk(2)
    assert.equal(s.step(0.01, 2, 0, false), 'hurt')
    assert.equal(s.step(0.01, 2, 0, false), undefined)
    assert.equal(reach(s, 2, hz), undefined)
    for (const i of [0, 1]) assert.equal(reach(s, i, hz), 'align')
    assert.ok(s.open)
    assert.equal(reach(s, 2, hz), 'relay')
  })
test('Terrace is optional, both escorts require a cut and finish together', () => {
  for (const rune of [6, 7]) {
    const w = new SunWalk(1)
    assert.equal(w.open, true)
    assert.equal(w.step(0.1, 0, -4.7, true), undefined)
    for (const i of [2, 1, 0, 3, 4]) assert.equal(reach(w, i), i === 0 ? 'ledger' : 'align')
    assert.equal(reach(w, 5), undefined)
    assert.equal(w.step(0.1, 0, -4.7, true), 'free')
    assert.equal(reach(w, rune), rune === 6 ? 'lead' : 'follow')
    assert.equal(w.open, false)
    let saves = 0
    for (let i = 0; i < 180; i++) if (w.step(1 / 60, 0, -8, false) === 'nadir') saves++
    assert.equal(saves, 1)
    assert.ok(w.saved && w.open)
  }
  const home = new SunWalk(1, true)
  assert.ok(home.open)
  assert.equal(reach(home, 0), undefined)
})
test('Rescue and deliveries survive reload independently of two unique seals', () => {
  assert.equal(new Progression({}).saveFinding('canal'), false)
  let g = new Progression({ unlockedStage: 4, threat: [1, 1, 1, 1] })
  assert.ok(g.saveFinding('canal'))
  assert.equal(g.saveFinding('ledger'), false)
  assert.ok(g.claimGiza(1))
  assert.equal(g.saveFinding('nadir'), false)
  assert.ok(g.saveFinding('ledger'))
  assert.ok(g.saveFinding('nadir'))
  g = new Progression(g.state)
  assert.ok(g.hasFinding('nadir'))
  assert.ok(g.saveFinding('relay'))
  assert.equal(g.deliverFinding('relay'), false)
  assert.ok(g.claimGiza(2))
  g = new Progression({ ...g.state, memories: ['elias-free'] })
  const old = g.state
  for (const id of records) assert.ok(g.deliverFinding(id))
  g = new Progression(g.state)
  assert.equal(g.state.resources.essence, old.resources.essence + 1)
  assert.equal(g.state.paths.fragments, old.paths.fragments + 1)
  assert.equal(g.state.workshop.couplings, old.workshop.couplings + 1)
  for (const id of records) assert.equal(g.deliverFinding(id), false)
  assert.equal(g.claimGiza(1), false)
  assert.equal(g.claimGiza(2), false)
})
test('Camp desk stays within four static batches', () => {
  const desk = makeSurveyDesk()
  assert.equal(desk.children.length, 4)
  for (const m of desk.children) {
    assert.ok(m instanceof Mesh)
    m.geometry.computeBoundingSphere()
    assert.ok(m.geometry.boundingSphere.radius < 1.3)
  }
})

test('both bronze mirror rims are visible before moving and the normal lens returns on approach', () => {
  const view = new SurveyView()
  view.update(new SunWalk(0))
  view.updateMatrixWorld()
  const rims: Mesh[] = []
  view.traverseVisible(node => {
    if (node instanceof Mesh && node.geometry instanceof TorusGeometry && node.geometry.parameters.radius === .61)
      rims.push(node)
  })
  assert.equal(rims.length, 2)
  for (const aspect of [393 / 852, 360 / 800, 390 / 664, 3 / 4, 1, 4 / 3, 852 / 393]) {
    const camera = new PerspectiveCamera(45, aspect, .1, 95)
    const scale = Math.max(.92, Math.min(1.64, .72 / aspect))
    camera.zoom = mirrorLens(aspect, scale, 0)
    if (aspect >= 1.8) assert.equal(camera.zoom, 1)
    assert.ok(camera.zoom <= mirrorLens(aspect, scale, 2))
    assert.equal(mirrorLens(aspect, scale, 4), 1)
    camera.updateProjectionMatrix()
    for (const z of [1, 5.6 * .79 - 1.65]) {
      camera.position.set(0, 10 * scale, z + 8.9 * scale)
      camera.lookAt(0, 0, z)
      camera.updateMatrixWorld()
      for (const mesh of rims) {
        const points = mesh.geometry.attributes.position
        const point = new Vector3()
        for (let i = 0; i < points.count; i++) {
          point.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld).project(camera)
          assert.ok(Math.abs(point.x) <= .95 && Math.abs(point.y) < .64, 'Rim clipped at ' + aspect)
        }
      }
    }
  }
})
