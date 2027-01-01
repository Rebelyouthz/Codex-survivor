import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingFault } from '../src/ringFault.ts'
import { blocksSurge, RingWarning } from '../src/ringWarning.ts'

function surge(late = false) {
  const d = new RingDuel()
  const e = { health: late ? 900 : 2200, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy
  const p = { x: 0, y: 8, z: 0, invulnerable: 0, dashCooldown: 0 }
  d.wake(e, { x: 0, y: -1.6 }, p, 30)
  const hits: number[] = []
  function step() {
    d.check(p)
    d.advance(p, amount => hits.push(amount))
  }
  function until(done: () => boolean) {
    for (let i = 0; i < 900 && !done(); i++) step()
    assert.ok(done(), d.mode + ' ' + d.age)
  }
  until(() => d.fallen.length === 2)
  p.x += 3.8
  p.y -= 1.8
  until(() => d.mode === 'fault')
  hits.length = 0
  return { d, p, f: d.fault, e, hits, step, until }
}

test('the first fault reuses the second fallen stone, after recovery, and never turns after a sidestep', () => {
  for (const late of [false, true]) {
    const { d, p, f, e, hits, step, until } = surge(late)
    assert.equal(d.age, 0)
    assert.equal(d.fallen.length, 2)
    assert.equal(f.x, d.fallen[1].x)
    assert.equal(f.y, d.fallen[1].y)
    assert.equal(f.release, late ? 35 : 44)
    assert.match(d.hint(p), /Sidestep/)
    const lock = { ...f }
    e.health = 510
    for (let i = 0; i < f.release; i++) {
      p.x += f.dy * 3.3 / 60
      p.y -= f.dx * 3.3 / 60
      step()
    }
    assert.deepEqual({ ...f }, lock)
    assert.match(d.hint(p), /Clear/)
    until(() => d.mode !== 'fault')
    assert.deepEqual(hits, [])
    assert.equal(d.mode, 'lift')
    assert.equal(d.fallen.length, 2)
  }
})

test('the single warning mesh covers exactly the live lane and returns to a circle before the next swing', () => {
  const { d, p, f, until, step } = surge()
  const warning = new RingWarning()
  const { mesh } = warning
  const circle = mesh.geometry
  warning.sync(d)
  assert.ok(mesh.visible)
  const edge = mesh.localToWorld(new Vector3(1, -1, 0))
  const end = { x: edge.x, y: edge.z }
  assert.ok(Math.abs(f.along(end) - (f.length + f.halfDepth)) < 1e-6)
  assert.ok(Math.abs(Math.abs((end.x - f.x) * f.dy - (end.y - f.y) * f.dx) - f.halfWidth) < 1e-6)
  until(() => f.touches(p, d.age + 1))
  warning.sync(d)
  const lane = mesh.material.uniforms.lane.value
  assert.ok(Math.abs(lane.z + f.length * .5 - f.front(d.age)) < 1e-6)
  step()
  assert.equal(d.lastImpact, 'shockwave')
  warning.sync(d)
  assert.ok(!mesh.visible)
  step()
  assert.equal(d.lastImpact, undefined)
  until(() => d.mode === 'hurl' || d.mode === 'smash')
  warning.sync(d)
  assert.equal(mesh.geometry, circle)
  assert.equal(lane.x, 0)
  assert.ok(mesh.visible)
  mesh.geometry.dispose()
  mesh.material.dispose()
})

test('one passing crest hits once, while a jump or fresh dash opens 72 ticks to counter', () => {
  for (const action of ['stand', 'jump', 'dash', 'shield', 'old dash']) {
    const { d, p, f, hits, step, until } = surge(true)
    if (action === 'old dash') p.dashCooldown = .8
    until(() => /Dash through/.test(d.hint({ ...p, dashCooldown: 0 })))
    assert.doesNotMatch(d.hint(p, false), /Dash/)
    until(() => f.touches(p, d.age + 1))
    if (action === 'jump') p.z = .42
    if (action === 'dash') p.dashCooldown = .8
    if (action !== 'stand') p.invulnerable = action === 'jump' ? 0 : .18
    step()
    const counter = action === 'jump' || action === 'dash'
    assert.equal(d.guardBroken, counter, action)
    if (counter) {
      assert.match(d.hint(p), /Guard broken/)
      for (let i = 0; i < 71; i++) step()
      assert.equal(d.breakAge, 71)
      step()
      assert.equal(d.breakAge, -1)
    } else until(() => d.mode !== 'fault')
    assert.deepEqual(hits, action === 'jump' ? [] : [13])
  }
})

test('a parry that crosses five percent interrupts the fault without consuming a fresh stone', () => {
  const { d, p, f, e, until } = surge()
  until(() => f.touches(p, d.age + 1))
  d.advance(p, () => {
    e.health = e.maxHealth * .05
    d.check(p)
  })
  assert.equal(d.mode, 'finish')
  assert.equal(d.fallen.length, 2)
  assert.equal(d.age, 0)
})

test('no distant, out-of-bounds or missing source can start a fault', () => {
  const f = new RingFault()
  const foe = { x: 0, y: 0 }
  const p = { x: 29, y: 0 }
  for (const sources of [[], [foe], [{ x: 28, y: 0 }]]) {
    assert.ok(!f.lock(sources, foe, p, 0, 0, true, 30))
  }
  assert.ok(f.lock([{ x: 26, y: 0 }], foe, p, 0, 0, true, 30))
  assert.equal(f.x + f.length + f.halfDepth, 30)
})

test('a standing stone can obscure the surge even when its footprint is clear', () => {
  const f = new RingFault()
  const origin = { x: 0, y: 0 }
  f.lock([origin], origin, { x: 6, y: 0 }, 0, 0, false, 30)
  const eye = new Vector3(3, 10, 10)
  const front = { x: 3, y: 3 }
  assert.ok(!f.inLane(front))
  assert.ok(blocksSurge(f, front, eye))
  assert.ok(!blocksSurge(f, { x: 3, y: -3 }, eye))
  assert.ok(!blocksSurge(f, { x: -3, y: 3 }, eye))
})

test('the starter dash can cross the crest on the real combat cue and break guard without taking damage', () => {
  const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
  const s = new CombatSim({ route: true, ringbreaker: true, expedition: true, profileLevel: 2 })
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  Object.assign(s.player, { x: door.x, y: door.y + 7, invulnerable: 0 })
  s.step(idle)
  const d = s.guardian!
  for (let i = 0; i < 900 && d.fallen.length < 2; i++) s.step(idle)
  s.player.x += 3.8
  s.player.y -= 1.8
  for (let i = 0; i < 180 && !d.hint(s.player, s.canDash).startsWith('Dash through'); i++) s.step(idle)
  assert.equal(d.mode, 'fault')
  assert.match(d.hint(s.player), /Dash through/)
  const before = s.player.health
  s.step({ ...idle, dash: true, dashX: -d.fault.dx, dashY: -d.fault.dy })
  for (let i = 0; i < 22 && !d.guardBroken; i++) s.step(idle)
  assert.equal(s.player.health, before)
  assert.ok(d.guardBroken)
})
