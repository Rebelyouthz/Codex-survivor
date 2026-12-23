import assert from 'node:assert/strict'
import test from 'node:test'
import { Between, Pace } from '../src/between.ts'
import { CombatSim, type InputFrame } from '../src/combat.ts'
import { Sharpness } from '../src/graphics.ts'

const run = (x = 1, y = 0): InputFrame => ({ moveX: x, moveY: y, aimX: x, aimY: y, attack: false })
const near = (a: number, b: number, message?: string) =>
  assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} is not ${b}`)

test('a runner is shown between two steps and gets her own place back', () => {
  const sim = new CombatSim({ seed: 4 })
  const between = new Between(sim)
  for (let i = 0; i < 40; i++) sim.step(run())
  const before = sim.player.x
  between.remember()
  sim.step(run())
  const after = sim.player.x
  assert.ok(after - before > 0.05)
  between.show(0.25)
  near(sim.player.x, before + (after - before) * 0.25)
  near(between.hero.x, after)
  // A second picture of the same step goes on from where the fight is, not from where the last one showed it.
  between.show(0.75)
  near(sim.player.x, before + (after - before) * 0.75)
  between.restore()
  assert.equal(sim.player.x, after)
  assert.equal(sim.behind, 0)
})

test('being looked at does not change a fight', () => {
  const seen = new CombatSim({ seed: 11, route: true })
  const alone = new CombatSim({ seed: 11, route: true })
  const between = new Between(seen)
  for (let i = 0; i < 900; i++) {
    const cmd = { ...run(Math.cos(i / 90), Math.sin(i / 70)), attack: i % 50 < 25 }
    between.remember()
    seen.step(cmd)
    between.show((i * 0.37) % 1)
    between.show((i * 0.61) % 1)
    between.restore()
    alone.step(cmd)
  }
  const state = (sim: CombatSim) =>
    JSON.stringify([sim.player, sim.enemies.filter((e) => e.active), sim.projectiles.filter((p) => p.active), sim.tick])
  assert.equal(state(seen), state(alone))
})

test('nobody slides across the map when a place in the pool changes hands', () => {
  const sim = new CombatSim({ seed: 4 })
  const between = new Between(sim)
  const foe = sim.enemies[0]!
  Object.assign(foe, { active: true, x: 10, y: 10 })
  between.remember()
  sim.step(run())
  Object.assign(foe, { active: true, generation: foe.generation + 1, x: 11, y: 10 })
  between.show(0.5)
  assert.equal(foe.x, 11)
  between.restore()
  between.remember()
  sim.step(run())
  sim.player.x += 40
  const { x } = sim.player
  between.show(0.5)
  assert.equal(sim.player.x, x, 'a leap is not a walk')
})

test('a fight somebody else moved on is shown as it stands', () => {
  const sim = new CombatSim({ seed: 4 })
  const between = new Between(sim)
  between.remember()
  for (let i = 0; i < 5; i++) sim.step(run())
  const { x } = sim.player
  between.show(0.5)
  assert.equal(sim.player.x, x)
})

test('the clock of a picture is even where the browser is not, and loses no time', () => {
  for (const beat of [1000 / 60, 1000 / 120, 1000 / 90]) {
    const pace = new Pace()
    let at = 0,
      told = 0,
      given = 0,
      worst = 0
    for (let i = 1; i <= 900; i++) {
      // Rounded to whole milliseconds, as some browsers hand it out.
      const now = Math.round(i * beat)
      const step = pace.step(now - at) * 1000
      at = now
      given += step
      told = now
      if (i > 60) worst = Math.max(worst, Math.abs(step - beat))
    }
    assert.ok(worst < 0.25, 'steps differ by ' + worst.toFixed(3) + ' ms at ' + beat.toFixed(1))
    assert.ok(Math.abs(given - told) < 12, 'lost ' + (given - told).toFixed(2) + ' ms')
  }
})

test('a late picture counts for all the time it took, and a hidden tab for next to none', () => {
  const pace = new Pace()
  for (let i = 0; i < 40; i++) pace.step(16.667)
  assert.ok(Math.abs(pace.step(33.4) * 1000 - 33.4) < 0.3)
  assert.ok(Math.abs(pace.step(24) * 1000 - 24) < 0.01)
  assert.ok(pace.step(9000) <= 0.0851)
})

test('sharpness falls when a phone is late and rises only after a long good stretch, behind a cover', () => {
  const s = new Sharpness([1.8, 1.5, 1.2, 1], 1.5)
  assert.equal(s.scale, 1.5)
  const feed = (ms: number, seconds: number) => {
    let to: number | undefined
    for (let t = 0; t < seconds * 1000; t += ms) to = s.frame(ms) ?? to
    return to
  }
  assert.equal(feed(16.7, 10), undefined)
  assert.equal(s.rest(), undefined, 'ten seconds are no proof')
  feed(16.7, 30)
  assert.equal(s.rest(), 1.8)
  assert.equal(feed(30, 9), 1.5)
  assert.equal(s.closed, 1.8)
  feed(16.7, 60)
  assert.equal(s.rest(), undefined, 'what was too much stays closed')
  assert.equal(new Sharpness([1.8, 1.5, 1.2, 1], 1.8, 1.8).scale, 1.5)
  assert.equal(new Sharpness([1, 1, 1, 1], 1.5).scale, 1)
})
