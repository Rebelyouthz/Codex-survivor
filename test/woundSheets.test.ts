import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color, Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { Gore, SHEET } from '../src/gore.ts'

const tone = new Color('#870c1a')
const shot: CombatEvent = {
  weapon: 'shotgun', source: 'shotgun', type: 'hit', element: 'physical', zone: 'core', round: 'standard',
  x: .5, y: 0, z: .9, dx: 1, dy: 0, power: 18, grouping: 1, pelletTravel: 2,
  exitX: 1.4, exitY: 0, exitZ: .9, perforated: true, enemyKind: 'grunt',
}

test('the exit stain obeys the actual cover ray, and close pellets reopen a wider mouth', t => {
  const view = new Actors(new Scene()), game = new CombatSim({ seed: 1 })
  t.after(() => view.dispose())
  const g = view['gore']
  const { sheet, place, throwBy } = g.mesh.geometry.attributes
  const fire = (e: CombatEvent) => {
    g.clear()
    g.budget = 8
    view['surfaceBudget'] = 1
    view['bleed'](e, game, tone, false)
    assert.equal(g.count, 3)
    assert.ok(throwBy.getX(0) > .9 && throwBy.getX(2) < -.8)
    return { exit: sheet.getY(0), mouth: sheet.getX(2), lean: throwBy.getY(2), height: place.getY(2) }
  }
  const direct = fire(shot)
  assert.equal(throwBy.getW(1), SHEET.fan)
  const repeated = fire({ ...shot, grouping: 4, round: 'dumdum' })
  const distant = fire({ ...shot, pelletTravel: 9, priorPasses: 3 })
  assert.ok(repeated.mouth > direct.mouth && direct.mouth > distant.mouth)
  assert.ok(repeated.exit > direct.exit && direct.exit > distant.exit)
  const high = fire({ ...shot, scatter: .7 }), low = fire({ ...shot, scatter: -.7 })
  assert.ok(high.height > low.height && high.lean * low.lean < 0)

  // DenizenRig already supplied the animated skin coordinates.
  const mapped = fire({ ...shot, scatter: .7, denizen: 'worm', z: .27, exitZ: .36 })
  assert.ok(Math.abs(mapped.height - .27) < 1e-6 && Math.abs(place.getY(0) - .36) < 1e-6)

  const gap = .42
  let axis = 0
  view.stainCover = (x, y, height, dx, dy) => {
    assert.equal(x, shot.exitX)
    assert.equal(y, shot.exitY)
    assert.ok(Math.abs(Math.hypot(dx, dy) - 1) < 1e-6)
    axis = dy
    return gap
  }
  const blocked = fire({ ...shot, eccentricity: .65 })
  assert.ok(Math.abs(throwBy.getY(0) - axis) < 1e-6)
  assert.ok(blocked.exit * 1.34 <= gap)
  assert.equal(throwBy.getW(1), SHEET.splat)
  const foot = Math.hypot(place.getX(1) - shot.exitX!, place.getZ(1) - shot.exitY!)
  assert.ok(foot + .545 * sheet.getY(1) <= gap)
  assert.ok(place.getW(1) > place.getW(0))

  let maxRay = 0
  view.stainCover = (_x, _z, _h, _u, _v, reach) => { maxRay = reach; return undefined }
  view.effects.blood = 3
  fire({ ...shot, weapon: 'railgun', source: 'railgun', rank: 8, trauma: 1, power: 200, grouping: 5, round: 'dumdum' })
  assert.ok(maxRay > 5 && maxRay < 6.5)
})

test('the slash follows the actual sword gesture and only the fatal head cut releases paired pulses', t => {
  const view = new Actors(new Scene()), game = new CombatSim({ seed: 2 })
  t.after(() => view.dispose())
  const g = view['gore']
  const { sheet, place, throwBy } = g.mesh.geometry.attributes
  const cut = (bladeCut: CombatEvent['bladeCut'], zone: CombatEvent['zone'] = 'core') => {
    const event: CombatEvent = {
      weapon: 'katana', source: 'katana', type: 'hit', element: 'physical', zone, bladeCut,
      x: .5, y: 0, z: zone === 'head' ? 1.5 : .9, dx: 1, dy: 0, power: 20, eccentricity: .5,
    }
    g.clear()
    g.budget = 8
    view['bleed'](event, game, tone, false)
    assert.equal(g.count, 2)
    view['bleed']({ ...event, type: 'kill', x: .8, z: .7 }, game, tone, true)
    assert.equal(g.count, zone === 'head' ? 8 : 3)
    return { forward: throwBy.getX(0), up: throwBy.getZ(0), length: sheet.getY(0), release: place.getW(2) }
  }
  const stab = cut('stab'), spin = cut('spin'), cross = cut('crosscut'), draw = cut('draw')
  assert.ok(stab.forward < 0 && spin.forward > 0 && spin.length > stab.length)
  assert.ok(cross.up > draw.up && draw.up > spin.up)
  assert.ok(spin.release < cross.release && cross.release < draw.release)
  assert.ok(cut('rising').up > 1 && cut('plunge').up < 0)
  cut('crosscut', 'head')
  assert.ok(place.getY(2) > 1.4)
  assert.ok(throwBy.getX(2) * throwBy.getX(3) + throwBy.getY(2) * throwBy.getY(3) < .5)
  assert.equal(place.getW(2), place.getW(3))
  assert.ok(place.getW(4) > place.getW(2) && sheet.getY(4) < sheet.getY(2))
})

test('a fast bead skips in its own direction, slow drips pool, and bursts respect the original ring', t => {
  const g = new Gore(3)
  t.after(() => g.dispose())
  g.budget = 2
  for (let i = 0; i < 80; i++) g.fan(0, 0, .8, 1, 0, .2, .4, 1, .2, tone)
  assert.equal(g.count, 2)
  assert.equal(g.budget, 0)
  g.land(1, 1, 0, 0, .11, tone)
  g.land(1, 1, 6, 8, .11, tone)
  g.step(.1)
  const { throwBy, sheet } = g.mesh.geometry.attributes
  assert.equal(throwBy.getW(3), SHEET.splat)
  assert.equal(throwBy.getW(4), SHEET.fan)
  assert.ok(Math.abs(throwBy.getY(4) - .8) < 1e-6)
  assert.ok(sheet.getY(4) > sheet.getY(3))
  assert.equal(g.count, 4)
  g.step(12)
  assert.equal(g.mesh.visible, false)
})
