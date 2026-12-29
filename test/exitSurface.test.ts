import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SPECIES } from '../src/bestiary.ts'
import type { CombatEvent } from '../src/combat.ts'
import { Creatures } from '../src/creatures.ts'

const shot: CombatEvent = {
  type: 'hit', weapon: 'rifle', source: 'rifle', element: 'physical', round: 'armor',
  power: 18, zone: 'head', section: 'face', limbPoint: .5, woundId: 7, grouping: 1,
  x: .22, y: .02, z: 1.85, dx: -1, dy: 0, perforated: true, exitX: 0, exitY: .02, exitZ: 1.85,
}

function face(...extra: number[]) {
  const skin = Float32Array.from([
    .11, .90, .01, 1, 0, 0, 1, 5, .5,
    .105, .91, .01, .8, 0, .6, 1, 5, .5, // downstream but still facing the shooter
    ...extra,
  ])
  return { skin, species: SPECIES.dogman } as Parameters<Creatures['locate']>[0]
}

test('a sparse head uses the shot endpoint for spray without painting a second entry', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0], rig = face()
  Object.assign(m, { size: 2, yaw: 0, x: 0, y: 0 })
  const at = view['wound'](m, rig, shot, 0)
  assert.equal(at, 0)
  const exit = view['wound'](m, rig, shot, 0, at)
  assert.equal(exit, -1)
  assert.equal(m.nextWound, 1)
  const sprays: number[][] = []
  view.effects = {
    spray(x, y, z, vx) { sprays.push([x, y, z, vx]) },
    stain() {}, drag() {}, smoke() {}, spark() {}, thud() {}, slash() {},
  }
  view['splash'](rig, at, m, shot, 1, exit)
  assert.deepEqual(sprays[0].slice(0, 3), [shot.exitX, shot.exitZ, shot.exitY])
  assert.ok(sprays[0][3] < 0 && sprays[3][3] > 0 && sprays[3][0] > shot.x)
  sprays.length = 0
  view['splash'](rig, at, m, { ...shot, exitY: undefined, exitZ: undefined }, 1, exit)
  assert.ok(sprays.length && sprays.every(s => s[3] > 0))
})

test('a shallow outward normal still provides a reusable exit on a small head', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0], rig = face(.07, .91, .01, -.01, 0, .99995, 1, 5, .5)
  Object.assign(m, { size: 1, yaw: 0 })
  for (const grouping of [1, 2]) {
    const event = { ...shot, z: .95, grouping }
    const entry = view['wound'](m, rig, event, 0)
    assert.equal(entry, 0)
    assert.equal(view['wound'](m, rig, event, 0, entry), 18)
    assert.equal(m.nextWound, 2)
    assert.deepEqual([...m.channels.slice(0, 2)], [7, -7])
  }
})
