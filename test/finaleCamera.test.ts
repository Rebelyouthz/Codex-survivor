import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import type { CombatSim, Enemy } from '../src/combat.ts'
import { RingDuel, beats } from '../src/ringbreaker.ts'
import { RingBody } from '../src/ringBody.ts'
import { RingCamera } from '../src/ringCamera.ts'
import { finishMotion, wardenMotion } from '../src/ringHero.ts'
import { LivRig } from '../src/livRig.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'
import { gunProfiles } from '../src/gunProfiles.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { WardenView } from '../src/wardenView.ts'

const formats = [
  [1280, 720],
  [390, 844],
  [320, 568],
  [844, 390],
]
function viewport(camera: T.PerspectiveCamera, width: number, height: number) {
  Object.defineProperty(globalThis, 'window', { value: { innerHeight: height }, configurable: true })
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}
const foe = { x: 7, y: -11 } as Enemy
const up = new T.Vector3(0, 1, 0)
const offset = new T.Vector3(foe.x, 0, foe.y)
const sample = new T.Vector3()
const muzzle = () => new T.Vector3(0, 0.088, gunProfiles.pistol.length)
const tip = () => new T.Vector3(curve(1) + 0.022, 0, KNOT_TIP)

function verify(camera: T.PerspectiveCamera, points: T.Vector3[], angle: number, label: string) {
  camera.updateMatrixWorld()
  for (const [i, point] of points.entries()) {
    sample.copy(point).applyAxisAngle(up, angle).add(offset).project(camera)
    if (!(Math.abs(sample.x) <= 0.76 && Math.abs(sample.y) <= 0.76 && Math.abs(sample.z) < 1))
      assert.fail(`${label} format ${camera.aspect} point ${i} at ${sample.toArray()}`)
  }
}

test('warden two-shots hold the whole motion at 4, 8 and 12 metres across sixteen headings', () => {
  const rig = new LivRig()
  const view = new WardenView(new T.Scene())
  const camera = new T.PerspectiveCamera(54)
  for (const stage of [1, 2, 3, 4])
    for (const distance of [4, 8, 12]) {
      const blow = { weapon: 'pistol', element: 'physical', dx: 0, dy: 1, zone: 'head', lethal: true } as const
      const base = new WardenFinale(stage, foe, { x: foe.x, y: foe.y + distance }, blow)
      const frames = []
      const h = base.rite.height
      const wait = distance === 4 ? 1 : distance === 8 ? 34 : 151
      do {
        const p = base.pose()
        rig.root.position.set(p.x - foe.x, p.height, p.y - foe.y)
        rig.root.rotation.set(0, p.yaw, 0)
        wardenMotion(base, p, rig, base.clock / 60)
        const weapon = rig.right.localToWorld(p.finish ? muzzle() : tip())
        const points = [
          weapon,
          rig.left.getWorldPosition(new T.Vector3()),
          rig.right.getWorldPosition(new T.Vector3()),
          new T.Vector3(),
          new T.Vector3(0, h, 0),
          new T.Vector3(0, h * 0.87, 0),
          new T.Vector3(0, base.contact.z, 0),
        ]
        for (const lift of [0, 1, 1.8]) points.push(new T.Vector3(p.x - foe.x, p.height + lift, p.y - foe.y))
        if (stage === 2 && base.phase >= 2)
          points.push(new T.Vector3(base.prism.x - foe.x, base.prism.z, base.prism.y - foe.y))
        frames.push({ phase: base.phase, age: base.age, clock: base.clock, points })
      } while (base.tick(base.waiting && base.age === wait) !== 'done')
      for (const [width, height] of formats)
        for (let i = 0; i < 16; i++)
          for (const quiet of [true, false]) {
            const angle = (i * Math.PI) / 8
            const f = new WardenFinale(
              stage,
              foe,
              { x: foe.x + distance * Math.sin(angle), y: foe.y + distance * Math.cos(angle) },
              blow,
            )
            const sim = { finale: f, elapsed: 0, stage } as CombatSim
            viewport(camera, width, height)
            let cut = -1
            const still = new T.Matrix4()
            for (const frame of frames) {
              f.age = frame.age
              f.phase = frame.phase
              f.clock = frame.clock
              // Waiting frames repeat the same pose. Exercise both ends of each hold.
              if (f.waiting && f.age !== 0 && f.age !== wait) continue
              camera.position.set(0, 14, 8)
              camera.lookAt(0, 0, 0)
              view.sync(sim, camera, quiet, true, offset)
              verify(camera, frame.points, angle, `warden ${stage} ${distance}m phase ${f.phase} tick ${f.age}`)
              if (quiet) {
                if (cut === Number(f.phase >= 2)) assert.ok(camera.matrixWorld.equals(still))
                cut = Number(f.phase >= 2)
                still.copy(camera.matrixWorld)
              }
            }
          }
    }
})

test('Ringbreaker keeps the animated visor, boot, hand, shoulder, blade, barrel and Liv in frame', () => {
  const lens = new RingCamera(),
    camera = new T.PerspectiveCamera(54),
    scene = new T.Scene()
  const b = new RingBody(),
    rig = new LivRig()
  for (const distance of [2.45, 4.5]) {
    const base = new RingDuel()
    base.mode = 'finish'
    base.foe = { x: 0, y: 0 } as Enemy
    base.start.y = distance
    base.moving = true
    const frames = []
    for (const [phase, beat] of beats.entries()) {
      base.phase = phase
      for (base.age = 0; base.age < beat.duration; base.age++) {
        base.clock++
        b.pose(base, {} as CombatSim)
        const { hero } = finishMotion(base, b, rig, base.clock / 60)
        const blade = rig.right.localToWorld(tip()),
          barrel = rig.left.localToWorld(muzzle())
        const points = [b.visor, b.neck, b.shoulder, b.foot, b.back, b.hand, blade, barrel, hero].map((v) => v.clone())
        points.push(hero.clone().addScaledVector(up, 1), hero.clone().addScaledVector(up, 1.8))
        frames.push({
          phase,
          age: base.age,
          clock: base.clock,
          points,
          liv: { hero: hero.clone(), muzzle: barrel, blade },
        })
      }
    }
    for (const [width, height] of formats)
      for (let i = 0; i < 16; i++)
        for (const quiet of [true, false]) {
          const d = new RingDuel()
          d.face = (i * Math.PI) / 8
          d.mode = 'finish'
          d.foe = foe
          d.moving = true
          viewport(camera, width, height)
          const still = new T.Matrix4()
          for (const frame of frames) {
            d.clock = frame.clock
            d.phase = frame.phase
            d.age = frame.age
            lens.frame(scene, camera, d, b, frame.liv, quiet, true)
            verify(camera, frame.points, d.face, `Ringbreaker ${distance}m phase ${d.phase} tick ${d.age}`)
            if (quiet && frame.age) assert.ok(camera.matrixWorld.equals(still))
            still.copy(camera.matrixWorld)
          }
        }
  }
})

test('the two optical segments meet at the moving prism for the full flash', () => {
  const view = new WardenView(new T.Scene())
  const camera = new T.PerspectiveCamera(54)
  const f = new WardenFinale(
    2,
    foe,
    { x: 6, y: -3 },
    { weapon: 'pistol', element: 'physical', dx: 0, dy: 1, zone: 'head', lethal: true },
  )
  const sim = { finale: f, elapsed: 0, stage: 2 } as CombatSim
  f.phase = 3
  const origin = new T.Vector3(4.5, 1.53, -9)
  const contact = new T.Vector3(f.contact.x, f.contact.z, f.contact.y)
  for (f.age = f.rite.hit; f.sinceHit < 12; f.age++) {
    view.sync(sim, camera, true, true, origin)
    const glass = view['parts'][2].getWorldPosition(new T.Vector3())
    const incoming = view['beam'],
      outgoing = view['refraction']
    assert.ok(incoming.visible && outgoing.visible)
    const end = (object: T.Mesh, sign: number) => object.localToWorld(new T.Vector3(0, 0, sign * 0.5))
    assert.ok(end(incoming, -1).distanceTo(origin) < 1e-6)
    assert.ok(end(incoming, 1).distanceTo(glass) < 1e-6)
    assert.ok(end(outgoing, -1).distanceTo(glass) < 1e-6)
    assert.ok(end(outgoing, 1).distanceTo(contact) < 1e-6)
  }
})

after(() => {
  Reflect.deleteProperty(globalThis, 'window')
})

test('no floating attachments in combat, no chain on the king, two shared batches in the other rituals', () => {
  const view = new WardenView(new T.Scene())
  const camera = new T.PerspectiveCamera(54)
  let released = 0
  for (const stage of [1, 2, 3, 4, 1]) {
    const f = new WardenFinale(stage, foe, { x: 7, y: -7 },
      { weapon: 'pistol', element: 'physical', dx: 0, dy: 1, zone: 'head', lethal: true })
    const sim = { stage, elapsed: 2, route: true, bossSpawned: true, enemies: [{ ...foe, kind:'boss', active:true }] } as CombatSim
    const render = () => view.sync(sim, camera, true, false, offset)
    render()
    assert.equal(view.root.visible, false)
    sim.finale = f
    f.clock = 30
    f.phase = 3
    for (f.age = 0; f.age <= f.rite.hit + 83; f.age++) {
      render()
      assert.equal(view['batches'].length, stage === 1 ? 0 : 2)
      for (const mesh of view['batches']) {
        assert.equal(mesh.count, view['parts'].length)
        assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
      if (f.sinceHit > 82) assert.equal(view['frame'].visible, false)
    }
    for (const mesh of view['batches']) mesh.addEventListener('dispose', () => released++)
  }
  assert.equal(released, 6)
})
