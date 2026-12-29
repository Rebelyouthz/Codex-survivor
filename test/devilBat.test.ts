import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent, type Enemy } from '../src/combat.ts'
import { Creatures } from '../src/creatures.ts'
import { DevilBats } from '../src/devilBat.ts'
import { SPECIES } from '../src/bestiary.ts'

function bat(native = false) {
  const sim = new CombatSim({ seed: 414 })
  sim['spawnEnemy']('wing', 2, 0, native ? 'mothman' : undefined)
  return sim.enemies.find((e) => e.active)!
}

function blow(e: Enemy, weapon: CombatEvent['weapon'] = 'pistol'): CombatEvent {
  return {
    type: 'hit',
    targetId: e.id,
    targetGeneration: e.generation,
    weapon,
    zone: 'arm',
    guise: e.guise,
    breed: e.breed,
    element: 'physical',
    x: e.x,
    y: e.y,
    z: e.z + 0.8,
    dx: 1,
    dy: 0,
    power: 12,
    eccentricity: 1,
    source: weapon,
  }
}

const step = 1 / 60

test('native and plain bats share the flight pool but are withheld until their real GLB is ready', () => {
  const view = new Creatures()
  const wing = bat()
  assert.equal(wing.guise, 'mothman')
  assert.equal(SPECIES.mothman.name, 'Sable Devil')
  assert.equal(view.ready('mothman'), false)
  assert.equal(view.welcome('mothman'), false)
  for (const e of [wing, bat(true)]) {
    view.begin(step, 0, 0)
    assert.equal(view.bodyOf(e), 'mothman')
    assert.ok(view.live(e, 0, step))
    assert.ok(view.hit(blow(e)))
    assert.ok(view.fell({ ...blow(e), type: 'kill' }, 2))
    view.finish(step)
    assert.equal(view.remains, 2)
    view.clear()
    assert.equal(view.remains, 0)
  }
  view.dispose()
})

test('one batch carries the whole visible flock and the wings fold into a committed dive', () => {
  const bats = new DevilBats()
  const e = bat()
  bats.begin()
  for (let id = 0; id < 256; id++) bats.live({ ...e, id }, 0.2, step, true, 1)
  bats.finish(step, undefined, 1)
  assert.equal(bats.mesh.count, 256)
  const pose = bats.mesh.geometry.getAttribute('hinges')
  assert.notEqual(pose.getX(0), pose.getX(1))
  const frame = () => {
    bats.begin()
    bats.live(e, 0, step, true, 1)
    bats.finish(step, undefined, 1)
  }
  e.shrike = true
  e.telegraph = 0.06
  for (let i = 0; i < 18; i++) frame()
  const raised = pose.getX(0),
    fold = pose.getZ(0)
  assert.ok(raised > 0.7 && pose.getW(0) > 0.6)
  e.telegraph = 0
  e.chargeTime = 0.3
  for (let i = 0; i < 12; i++) frame()
  assert.ok(pose.getX(0) < raised * 0.33 && pose.getZ(0) > fold + 0.6)
  bats.begin()
  bats.live(e, 0, step, false, 1)
  bats.finish(step, undefined, 1)
  assert.equal(bats.mesh.visible, false)
  bats.dispose()
})

test('wing damage detaches once, keeps the survivor grounded and expires without stale pool state', () => {
  const bats = new DevilBats()
  const e = bat()
  const draw = () => {
    bats.begin()
    bats.live(e, 0, step, true, 1)
    bats.finish(step, undefined, 1)
  }
  draw()
  e.crippled = 1
  e.z = 0
  draw()
  draw()
  const state = bats.mesh.geometry.getAttribute('temper')
  assert.equal(bats.mesh.count, 2)
  assert.equal(state.getW(0), 1)
  assert.equal(state.getW(1), 2)
  assert.ok(bats.mesh.instanceMatrix.array[13] < 0.65)
  const stale = blow(e)
  e.crippled = 0
  e.generation++
  draw()
  bats.hit(stale)
  draw()
  assert.equal(state.getW(0), 0)
  assert.equal(state.getY(0), 0)
  for (let i = 0; i < 190; i++) draw()
  assert.equal(bats.remains, 0)
  bats.dispose()
})

test('weapon impulses change the flight of a kill, and blood off keeps the wings attached', () => {
  const bats = new DevilBats()
  const e = bat()
  function travel(weapon: CombatEvent['weapon']) {
    bats.clear()
    bats.live(e, 0, step, true, 0)
    bats.fell({ ...blow(e, weapon), type: 'kill' }, 2, 0)
    for (let i = 0; i < 9; i++) {
      bats.begin()
      bats.finish(step, undefined, 0)
    }
    assert.equal(bats.mesh.count, 1)
    return bats.mesh.instanceMatrix.array[12] - e.x
  }
  assert.ok(travel('rocket') > travel('pistol'))
  bats.dispose()
})

test('the Sable Devil beats faster in a hover and opens its wings for a glide at speed', () => {
  const bats = new DevilBats()
  const e = bat()
  function travel(speed: number) {
    bats.clear()
    const phase = bats.mesh.geometry.getAttribute('motion')
    const joints = bats.mesh.geometry.getAttribute('hinges')
    let energy = 0
    for (let frame = 0; frame < 180; frame++) {
      e.x = frame * step * speed
      bats.begin()
      bats.live(e, 0, step, true, 1)
      if (frame > 60) energy += (joints.getX(0) - 0.21) ** 2
    }
    return { phase: phase.getX(0), energy }
  }
  const hover = travel(0)
  const glide = travel(6)
  assert.ok(hover.phase > glide.phase)
  assert.ok(hover.energy > glide.energy)
  bats.dispose()
})

test('missing wing assets never produce invisible attackers or stop the expedition', () => {
  for (const ready of [true, false]) {
    const sim = new CombatSim({
      seed: 122, route: true, expedition: true, profileLevel: 4, maxHealth: 99999,
      creatureReady: (breed) => ready || breed !== 'mothman',
    })
    let wings = false
    for (let i = 0; i < 1800; i++) {
      if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
      sim.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false })
      wings ||= sim.enemies.some(e => e.active && e.guise === 'mothman')
    }
    assert.equal(wings, ready)
    assert.ok(sim.enemies.some(e => e.active))
    assert.equal(sim.status, 'active')
  }
})
