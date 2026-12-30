import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { afterWardens } from '../src/afterWardens.ts'
import { keeperFrame, keeperLead, keeperRoom, watchLead, watchFrame, watchRise } from '../src/wardenView.ts'

test('the portrait lens frames both bodies at the full side-on spawn and leaves room for a hazard through a dash', () => {
  const aspect = 390 / 844
  const camera = new T.PerspectiveCamera(54, aspect, .1, 160)
  const h = 16.9 + keeperRoom(aspect)
  const width = 1.146 * h / camera.projectionMatrix.elements[0]
  const point = new T.Vector3()
  for (let n = 0; n < 72; n++) {
    const x = Math.sin(n * Math.PI / 36), z = Math.cos(n * Math.PI / 36)
    const pan = keeperFrame(keeperLead(.55 * x, 6.2 * x, aspect), width)
    camera.position.set(pan, h, h * .56 + z * .55)
    camera.lookAt(pan, 0, z * .55)
    camera.updateMatrixWorld()
    for (const boss of afterWardens) {
      for (const y of [0, boss.height * .48, boss.height * .89]) {
        point.set(6.2 * x, y, 6.2 * z).project(camera)
        assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y)) < .99, boss.name)
      }
    }
  }
  for (const ratio of [aspect, 320 / 740]) {
    camera.aspect = ratio
    camera.updateProjectionMatrix()
    for (const height of [16.9, h]) {
      const room = 1.146 * height / camera.projectionMatrix.elements[0]
      for (const side of [-1, 1]) {
        const pan = keeperFrame(side * 4.5, room)
        assert.ok(Math.abs(pan) + 2.75 <= room)
      }
    }
  }
  assert.equal(keeperRoom(844 / 390), 0)
  assert.equal(keeperLead(.55, 6.2, 844 / 390), .55)
})

test('landscape crossing casts stay in sight above the bottom tray and below the build row', () => {
  const h = 12.45 + watchRise
  const camera = new T.PerspectiveCamera(54, 844 / 390, .1, 160)
  const point = new T.Vector3()
  function frame(z: number) {
    camera.position.set(0, h, h * .56 + z)
    camera.lookAt(0, 0, z)
    camera.updateMatrixWorld()
  }
  function line(z: number, y: number) {
    return 195 * (1 - point.set(0, y, z).project(camera).y)
  }
  for (const sign of [-1, 1]) {
    const z = sign * 6.2
    frame(watchFrame(watchLead(.55 * sign, z)))
    for (const boss of afterWardens) {
      assert.ok(line(z, boss.height * .82) > 42, boss.name)
      assert.ok(line(z, boss.height * .2) < 319, boss.name)
    }
    // A dodge or a switch through the caster must not hide a hazard
    // opening immediately behind the player.
    frame(watchFrame(sign * 4.5))
    assert.ok(line(2.75, 0) < 319)
    assert.ok(line(-2.75, 0) > 42)
  }
})
