import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'

const solid = new T.Color(0x870c1a)
const shot: CombatEvent = {
  weapon: 'rifle',
  source: 'rifle',
  type: 'hit',
  enemyKind: 'grunt',
  element: 'physical',
  zone: 'core',
  round: 'armor',
  power: 25,
  x: 0.65,
  y: 1,
  z: 0.94,
  dx: 1,
  dy: 0,
}

test('round spray leaves the entry backwards and follows the actual exit chord up to cover', (t) => {
  const view = new Actors(new T.Scene())
  const sim = new CombatSim({ seed: 321 })
  t.after(() => view.dispose())
  view.effects.density = 0.63
  const gap = 0.32
  let tests = 0,
    ax = 0,
    ay = 0
  view.stainCover = (_x, _z, _h, dx, dy) => {
    tests++
    ax = dx
    ay = dy
    return gap
  }
  const fire = (e: CombatEvent, budget = 44) => {
    view.clear()
    view['gore'].budget = 15
    view['tickBudget'] = budget
    view['surfaceBudget'] = 1
    view['impact'](e, sim)
    return view['fx'].filter((f) => f.active && f.type === 'spark' && f.blood)
  }
  const contact = fire({ ...shot, round: undefined, source: undefined })
  assert.ok(contact.length > 0 && contact.every((d) => d.dx > 0))
  const drops = fire(shot)
  assert.equal(drops.length, 3)
  assert.ok(drops.every((d) => d.x === shot.x && d.dx < 0))
  assert.equal(tests, 0)
  const through = { ...shot, exitX: 1.28, exitY: 1.38, exitZ: 0.99, perforated: true }
  const impact = fire(through)
  const exits = impact.filter((d) => d.x === through.exitX)
  assert.equal(exits.length, 6)
  assert.equal(impact.length, 9)
  assert.equal(tests, 1)
  assert.ok(ay > 0.4)
  for (const d of exits) {
    const along = ax * d.dx + ay * d.dy
    assert.ok(along > 0)
    const time = (d.dz + Math.sqrt(d.dz * d.dz + 2 * 15.6 * (d.z - 0.035))) / 15.6
    assert.ok(time * along < gap)
  }
  assert.equal(fire(through, 2).length, 2)
  assert.equal(view['tickBudget'], 0)
  view.effects.blood = 0
  assert.equal(fire(through).length, 0)
  assert.equal(tests, 2)
})

test('drops hit the same mark at the same time through a frame hitch, 30, 60 and 120 Hz', (t) => {
  const view = new Actors(new T.Scene())
  t.after(() => view.dispose())
  const g = view['gore']
  const place = g.mesh.geometry.attributes.place
  const expected = (1.4 + Math.sqrt(1.4 ** 2 + 2 * 15.6 * (1.43 - 0.035))) / 15.6
  for (const step of [0.68, 1 / 30, 1 / 60, 1 / 120]) {
    view.clear()
    view['tickBudget'] = 0
    const d = view['poolFx']('spark', 1.33, 0.16, 1.43, 6.1, -0.07, 1.4, 1.6, 0.09, solid, true)
    for (let i = 0; i < 100 && d.active; i++) {
      view['stepFx'](step)
      g.step(step)
    }
    assert.equal(d.active, false)
    assert.equal(g.count, 1)
    const index = g.mesh.geometry.instanceCount - 1
    assert.ok(Math.abs(place.getX(index) - (1.33 + 6.1 * expected)) < 1e-6)
    assert.ok(Math.abs(place.getZ(index) - (0.16 - 0.07 * expected)) < 1e-6)
    assert.ok(Math.abs(place.getW(index) - expected) < 1e-6)
  }
})

test('velocity basis matches a Three.js yaw and pitch even on vertical drips or reused slots', (t) => {
  const view = new Actors(new T.Scene())
  t.after(() => view.dispose())
  const mesh = view['splatter']
  const reference = new T.Matrix4(),
    actual = new T.Matrix4()
  for (const [dx, dy, dz] of [
    [1, -2, 3],
    [-0.2, 0.3, -1],
    [0, 0, 1],
    [0, 0, -1],
    [0, 0, 0],
    [0.7, -8, 0],
  ]) {
    mesh.count = 0
    const d = view['poolFx']('spark', 1, 2, 3, dx, dy, dz, 1.6, 0.12, solid, true)
    view['drawDrop'](d, d.scale)
    mesh.getMatrixAt(0, actual)
    const flat = Math.hypot(dx, dy)
    const stretch = 1 + Math.min(2.7, flat * 0.28 + Math.abs(dz) * 0.17)
    reference.compose(
      new T.Vector3(1, 3, 2),
      new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(dz, flat), Math.atan2(dx, dy), 0, 'YXZ')),
      new T.Vector3(0.12, 0.12 * 0.82, 0.12 * stretch),
    )
    assert.ok(actual.elements.every((v, i) => Math.abs(v - reference.elements[i]) < 1e-6))
  }
})

test('weapon width and travel drive the impulse, a paired kill only sheds a local splash', (t) => {
  const view = new Actors(new T.Scene())
  const sim = new CombatSim({ seed: 321 })
  t.after(() => view.dispose())
  let seed = 0
  t.mock.method(Math, 'random', () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296))
  const burst = (e: CombatEvent) => {
    view.clear()
    seed = 1263
    view['tickBudget'] = 69
    view['gore'].budget = 15
    view['impact'](e, sim)
    const beads = view['fx'].filter((f) => f.active && f.type === 'spark' && f.blood)
    assert.ok(beads.length)
    const b = beads[0]
    return {
      speed: Math.hypot(b.dx, b.dy),
      size: b.scale,
      front: beads.some((b) => b.dx > 0),
      rear: beads.some((b) => b.dx < 0),
    }
  }
  const pellet: CombatEvent = { ...shot, weapon: 'shotgun', source: 'shotgun', round: 'standard' }
  const close = burst({ ...pellet, pelletTravel: 1 })
  const far = burst({ ...pellet, pelletTravel: 9, priorPasses: 2 })
  assert.ok(close.speed > far.speed && close.size > far.size)
  assert.ok(close.size > burst({ ...shot, weapon: 'smg', source: 'smg' }).size)
  const kill = burst({ ...shot, type: 'kill', perforated: true })
  assert.ok(kill.front && kill.rear && kill.speed < 1.6)
})
