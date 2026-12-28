import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { RingDuel, waveHalfWidth } from '../src/ringbreaker.ts'
import { RingBody } from '../src/ringBody.ts'
import { RingWarning } from '../src/ringWarning.ts'

function arena(distance: number, heading: number, armed = false, nearWall = false) {
  const d = new RingDuel()
  const e = { health: 900, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy
  const x = nearWall ? 28 - e.radius : 0
  const hero = { x: x + distance * Math.sin(heading), y: distance * Math.cos(heading), z: 0 }
  const hits: number[][] = []
  d.wake(e, { x, y: -1.6 }, hero, 28)
  d.mode = 'hunt'
  d.check(hero)
  d.fallen.push(...d.stones.slice(0, armed ? 5 : 6))
  const step = () => d.advance(hero, (...hit) => hits.push(hit))
  const until = (ready: () => boolean) => {
    for (let t = 0; t < 300 && !ready(); t++) step()
    assert.ok(ready(), d.mode + ' ' + d.age)
  }
  until(() => d.mode === 'smash' || d.mode === 'hurl')
  return { d, e, hero, hits, step, until }
}

test('the first two bare strikes use opposite arms and touch the locked mark on the damage frame', () => {
  const b = new RingBody()
  for (const [range, heading, rim] of [[0.35, -1.57, true], [2, 0, false], [3.3, 0.75, false], [7, -2.4, false]] as const) {
    const { d, e, hits, step, until } = arena(range, heading, false, rim)
    for (const side of [1, -1]) {
      until(() => d.mode === 'smash')
      assert.equal(d.fist, side)
      const mark = { ...d.aim }
      const before = hits.length
      while (d.mode === 'smash') {
        assert.equal(hits.length, before)
        assert.deepEqual(d.aim, mark)
        step()
        assert.ok(Math.hypot(e.x, e.y) <= 28 - e.radius + 1e-6)
      }
      assert.equal(hits.length, before + 1)
      assert.equal(hits.at(-1)![0], 24)
      for (let linger = 0; linger <= 6; linger++) {
        e.flash = linger % 2 ? 0.12 : 0
        b.pose(d, {} as CombatSim)
        assert.ok(b.hand.distanceTo(new Vector3(mark.x, 0.175, mark.y)) < 0.01)
        for (const leg of b['limbs']) assert.ok(leg.knee.getWorldPosition(new Vector3()).y > 0.2)
        step()
      }
    }
  }
})

test('the sixth stone still uses its own follow-through and the blast pushes away from the impact', () => {
  const { d, hero, hits, until } = arena(1.95, 0, true)
  hero.x -= 0.8
  until(() => d.mode === 'rest')
  assert.equal(d.fallen.length, 6)
  assert.equal(d.fist, 0)
  assert.deepEqual(hits, [[24, -0.8, 0]])
  hero.z = 1
  until(() => d.mode === 'smash')
  assert.equal(d.fist, 1)
})

test('the single warning mesh follows both collision boundaries and vanishes on a finisher interrupt', () => {
  const cue = new RingWarning()
  for (const inset of [-0.01, 0.01]) {
    const { d, e, hero, hits, step, until } = arena(7, 0)
    cue.sync(d)
    assert.ok(cue.mesh.visible)
    hero.x += d.radius + 1
    until(() => d.mode === 'rest')
    cue.sync(d)
    assert.ok(cue.mesh.visible)
    until(() => d.age === 10)
    hero.x = d.aim.x + d.radius + waveHalfWidth - inset
    step()
    assert.deepEqual(hits.map(hit => hit[0]), inset > 0 ? [12] : [])
    for (let t = 11; t <= 54; t++) {
      cue.sync(d)
      const mark = cue.mesh.material.uniforms.mark.value
      assert.equal(mark.x, d.wave)
      assert.equal(mark.y, d.wave + waveHalfWidth)
      assert.ok(Math.abs((2 * mark.x - mark.y) - (d.wave - waveHalfWidth)) < 0.00001)
      assert.equal(cue.mesh.position.x, d.aim.x)
      assert.equal(cue.mesh.position.z, d.aim.y)
      if (t < 54) step()
    }
    e.health = 1
    d.check(hero)
    cue.sync(d)
    assert.ok(d.finishing && !cue.mesh.visible)
  }
})

test('a Keeper counter on a stone impact interrupts exactly once, keeping the other five stones intact', () => {
  const sim = new CombatSim({ route: true, ringbreaker: true, profileLevel: 4, expedition: true })
  const input = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
  const d = sim.guardian!
  const door = sim.objectives[3]
  sim.objectives[0].complete = true
  sim.kills = sim.passageGoal(door)
  sim.player.x = door.x
  sim.player.y = door.y + 3
  sim.calling = 'keeper'
  for (let t = 0; t < 500 && !(d.mode === 'smash' && d.age === d.windup - 1); t++) sim.step(input)
  assert.equal(d.mode, 'smash')
  d.foe!.health = d.foe!.maxHealth * 0.05 + 1
  sim.step(input)
  assert.ok(d.finishing)
  for (let t = 0; t < 30; t++) sim.step(input)
  assert.equal(d.cues.filter(cue => cue === 'timebreak').length, 1)
  assert.equal(d.fallen.length, 1)
  assert.equal(d.intact, d.stones[1])
  assert.ok(d.waiting)
})

test('crossing the crest during a dash keeps the extra half second to counter a missed vault', () => {
  for (const protectedDash of [true, false]) {
    const { d, e, hero, hits, until, step } = arena(7, 0)
    hero.x += 4
    until(() => d.mode === 'rest')
    assert.equal(hits.length, 0)
    const p = { ...hero, invulnerable: protectedDash ? 0.15 : 0 }
    until(() => d.age === 19)
    // Keep the hurt hook for perfect dodge credit, once per wave.
    for (let t = 0; t < 9; t++) d.advance(p, (...hit) => hits.push(hit))
    assert.deepEqual(hits.map(hit => hit[0]), [12])
    assert.equal(e.z, 0)
    while (d.mode === 'rest' && d.age < 65) step()
    assert.equal(d.mode, protectedDash ? 'rest' : 'hunt')
    if (protectedDash) {
      for (let t = 0; t < 29; t++) step()
      assert.equal(d.mode, 'rest')
      step()
      assert.equal(String(d.mode), 'hunt')
    }
  }
})

test('the duel calls the landing, then the oncoming wave, then a real opening after crossing it', () => {
  const { d, hero, until } = arena(7, 0)
  assert.match(d.hint(hero), /landing/)
  hero.x += d.radius + 2
  until(() => d.mode === 'rest')
  assert.match(d.hint(hero), /Shockwave coming/)
  until(() => d.age === 11)
  assert.match(d.hint(hero), /through the shockwave/)
  hero.z = 1
  until(() => d.age === 35)
  assert.match(d.hint(hero), /Strike now/)
  assert.match(d.hint(d.aim), /Strike now/)
})
