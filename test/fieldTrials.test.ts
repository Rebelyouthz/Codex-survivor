import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { ALTAR, TRIALS, layLights } from '../src/champions.ts'
import { SHATTER } from '../src/urns.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { FieldWork } from '../src/field.ts'
import { stream } from '../src/spoils.ts'
import { SpoilsView } from '../src/spoilsView.ts'
import { Omens } from '../src/omens.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function wait(s: CombatSim, ticks = 1) {
  for (let i = 0; i < ticks; i++) {
    s['spawnTimer'] = 1e6
    s.step(still)
  }
}
function room(options: CombatOptions = {}) {
  const s = new CombatSim({ route: true, expedition: true, profileLevel: 1, seed: 15, ...options })
  wait(s)
  for (const e of [...s['activeEnemies']]) s['releaseEnemy'](e)
  return s
}
function start(s: CombatSim, id: 'ferry' | 'snare') {
  const altar = s.altars.find(a => a.phase === 1)!
  altar.trial = id
  s.player.x = altar.x
  s.player.y = altar.y
  wait(s, ALTAR.accept)
  assert.equal(s.trial?.id, id)
  return altar
}
function foe(s: CombatSim, x: number, y: number) {
  assert.ok(s['spawnEnemy']('grunt', 6))
  return Object.assign(s['activeEnemies'].at(-1)!, { x, y, z: 0, health: 10, speed: 0, attackTimer: 90 })
}

test('the casing hits once on the marked frame and cannot cut through cover or high fliers', () => {
  const s = room({ blastBlocked: (_x, _y, u) => u < 0 })
  const urn = Object.assign(s.urns[0], { x: 0, y: 0, kind: 'wind' as const })
  s.player.y = 4
  const inside = foe(s, 1, 0), covered = foe(s, -1, 0), high = foe(s, 0, 1)
  s['breakUrn'](urn)
  const health = s.player.health
  wait(s, SHATTER.ticks - 1)
  assert.ok(inside.active)
  high.z = 2
  wait(s)
  assert.ok(!inside.active && high.active && covered.active)
  assert.ok(s.events.some(e => e.type === 'kill' && e.source === 'urn'))
  assert.equal(s.player.health, health)
  assert.equal(s.trapKills, 1)
  s['breakUrn'](urn)
  wait(s, SHATTER.ticks + 1)
  assert.equal(s.trapKills, 1)
  assert.equal(s.blessingEnds.wind, urn.brokenAt + 22 * 60)
})

test('Deadfall needs real environmental kills and pays one normal trial chest', () => {
  const s = room()
  const altar = start(s, 'snare')
  assert.ok(fieldPins(s, new FieldWork(false)).some(p => p.label === 'Storm Stone'))
  const ordinary = foe(s, 1, 1)
  s['hit'](ordinary, 500, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.equal(s.trial?.progress, 0)
  foe(s, 1, 1)
  s.timberImpact(0, 1, 1, 0, 3)
  assert.equal(s.trial?.progress, 1)
  const urn = Object.assign(s.urns[0], { x: 0, y: 0, kind: 'wind' as const })
  foe(s, 1, 0)
  s['breakUrn'](urn)
  wait(s, SHATTER.ticks + 4)
  assert.equal(altar.state, 'won')
  assert.equal(s.trialsWon, 1)
  assert.equal(s.chests.filter(c => c.source === 'trial').length, 1)
  assert.equal(s.chestsOpened, 0)
  assert.ok(s.objectives.every(o => !o.complete))
})

test('the Ferryman accepts one light per trip, with the destination visible in the field and map', () => {
  const s = room({ stage: 4 })
  const altar = start(s, 'ferry')
  const view = new SpoilsView(), omens = new Omens()
  const lights = s.trial!.lights
  assert.equal(lights.length, TRIALS.ferry.goal)
  const touch = (at: { x: number; y: number }) => {
    s.player.x = at.x
    s.player.y = at.y
    wait(s)
  }
  for (const [i, light] of lights.entries()) {
    touch(light)
    assert.equal(s.trial?.progress, i)
    assert.ok(s.trial?.carrying)
    if (!i) {
      touch(lights[1])
      assert.ok(!lights[1].taken)
      assert.ok(fieldPins(s, new FieldWork(false)).some(p => p.anchor === altar && p.label === 'Return the light'))
      view.begin(s.elapsed)
      view.field(s, omens)
      view.finish()
      assert.ok(omens.count > 0)
      assert.ok(view['mark'].mesh.count >= 4)
    }
    touch(altar)
  }
  assert.equal(altar.state, 'won')
  assert.equal(s.chests.length, 1)
  view.dispose()
  omens.dispose()
})

test('moving an obstructed light preserves the next loot roll and keeps the route playable', () => {
  for (let seed = 0; seed < 80; seed++) {
    const a = stream(seed), b = stream(seed)
    layLights(10, 4, 28, a, 3)
    const lights = layLights(10, 4, 28, b, 3, x => x >= 10)
    assert.equal(lights.length, 3)
    assert.ok(lights.every(l => l.x >= 10 && Math.hypot(l.x - 10, l.y - 4) >= 2.99))
    assert.equal(a(), b())
  }
})

test('leaving a sector drops the light without a second chance at its loot', () => {
  const s = room()
  start(s, 'ferry')
  s.trial!.carrying = true
  s.phase++
  wait(s)
  assert.equal(s.trial, undefined)
  assert.equal(s.chests.length, 0)
})

test('Deadfall credits a bloom whose burn finishes a foe after impact', () => {
  const s = room()
  start(s, 'snare')
  const e = foe(s, 1, 0)
  e.health = e.maxHealth = 200
  s['trapHit'](e, 'bloom', 1, 0, 1, 'fire')
  assert.ok(e.active && e.statusTime > 0)
  e.health = 0.01
  wait(s)
  assert.equal(s.trapKills, 1)
  assert.equal(s.trial?.progress, 1)
  assert.ok(s.events.some(event => event.type === 'kill' && event.source === 'bloom'))
})
