import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { SunFinishCamera } from '../src/sunCamera.ts'

const sizes = [[393, 852], [852, 393], [320, 568], [568, 320], [1280, 720]]
const point = new Vector3()
function frame(camera: PerspectiveCamera, shot: SunFinishCamera) {
  camera.position.copy(shot.eye)
  camera.lookAt(shot.target)
  camera.updateMatrixWorld()
}

test('the Namekeeper and Liv stay clear of both rows of controls, also when rotating during the choice', () => {
  for (const gap of [0.8, 3.45, 6, 12]) for (let i = 0; i < 8; i++) {
    const dir = new Vector3(Math.sin(i * Math.PI / 4), 0, Math.cos(i * Math.PI / 4))
    const king = dir.clone().multiplyScalar(-gap / 2)
    const hero = dir.clone().multiplyScalar(gap / 2)
    const shot = new SunFinishCamera()
    for (const [w, h] of sizes) {
      const cam = new PerspectiveCamera(45, w/h, 0.1, 95)
      shot.frame(cam, h, king, hero, dir, 0, false, false)
      frame(cam, shot)
      for (const [actor, height] of [[king, 3.83], [hero, 1.94]] as const) {
        for (const y of [0, height]) {
          point.copy(actor).setY(y).project(cam)
          assert.ok(Math.abs(point.x) < 0.9 && Math.abs(point.z) < 1)
          const b = (1 - point.y) * h / 2
          assert.ok(b >= 65 && b <= h - 85, [w, h, gap, i, b].join(' / '))
        }
      }
      const cached = shot.eye.clone()
      shot.frame(cam, h, king, hero, dir, 0, false, false)
      assert.deepEqual(shot.eye, cached)
    }
  }
})

test('the shot follows the sword jump or ranged approach through contact without losing either face', () => {
  for (const melee of [true, false]) for (const [w,h] of sizes) {
    const shot = new SunFinishCamera()
    const cam = new PerspectiveCamera(45,w/h,0.1,95)
    const king = new Vector3(1,0,-5.7), dir = new Vector3(0,0,1)
    const hero = new Vector3()
    for (let i = 0; i <= 63; i++) {
      const t = i / 60
      hero.copy(king).addScaledVector(dir, 6 + (melee ? -4.85 : -2.9) * Math.min(1, t/.74))
      hero.y = melee ? 1.92 * Math.sin(Math.PI * Math.max(0, (t-.35)/.97)) : 0
      shot.frame(cam,h,king,hero,dir,t,melee,false)
      frame(cam,shot)
      for (const [actor, lift] of [[hero,1.94],[king,3.8]] as const) {
        point.copy(actor)
        point.y += lift
        point.project(cam)
        assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y)) < .93)
      }
    }
  }
})
