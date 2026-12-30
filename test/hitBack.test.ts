import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim, type CombatOptions } from '../src/combat.ts'

function crossing(extra: CombatOptions = {}) {
  const sim = new CombatSim({
    stage: 1, route: true, ringbreaker: true, expedition: true, seed: 104,
    profileLevel: 2, preparationBlocked: true, ...extra,
  })
  sim.tick = 10000
  sim.player.invulnerable = 0
  return sim
}

test('Hit back is available before the relay but never grants the prepared ward or follows Liv out of Stonehenge', () => {
  const first = crossing()
  assert.ok(first.hitBack)
  assert.ok(first.preparationBlocked)
  assert.equal(first.hearthWard, undefined)
  const ready = crossing({ preparationBlocked: false })
  assert.ok(ready.hearthWard)
  assert.equal(ready.hitBack, ready.hearthWard)
  const outside: CombatOptions[] = [
    { preparationBlocked: undefined }, { trainingOpening: true }, { profileLevel: undefined },
    { stage: 2 }, { ringbreaker: false }, { route: false }, { threat: 1 }, { passage: 'trail' },
    { perimeter: true }, { endless: true }, { campaign: campaignFrom(null, 1) },
    { campaign: campaignFrom({ hero: 'sera', hard: true }, 4) },
    { campaign: campaignFrom({ voyage: 'soundings' }, 4) },
  ]
  for (const opts of outside) assert.equal(crossing(opts).hitBack, undefined, JSON.stringify(opts))
})

test('one manual hit repays only the actual wound, never a blocked hit, follow-up pellet or automatic attack', () => {
  const s = crossing({ preparationBlocked: false }), p = s.player, reply = s.hitBack!
  const old = p.health = p.maxHealth / 2
  s.storedHealth = 100
  s['hurt'](20, false)
  assert.equal(p.health, old)
  assert.equal(reply.prompt(s.tick + 9), false)
  p.invulnerable = 0
  s['hurt'](20, false)
  const full = old - p.health
  assert.ok(full > 0)
  assert.ok(reply.prompt(s.tick + 8))
  s.tick += 40
  p.invulnerable = 0
  s['hurt'](20, false)
  const wounded = p.health
  assert.ok(s['spawnEnemy']('grunt', 6))
  const e = s['activeEnemies'].at(-1)!
  e.health = e.maxHealth = 2000
  const fire = () => s['hit'](e, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  fire()
  assert.equal(p.health, wounded, 'same-tick collisions cannot answer a wound')
  s.tick += 8
  s['hit'](e, 10, 'pistol', 'physical', 1, 0, 'core', 'aura', { powerId: 'aura' })
  e.practiceDummy = true
  fire()
  e.practiceDummy = false
  assert.equal(p.health, wounded)
  assert.ok(reply.prompt(s.tick))
  fire()
  assert.ok(Math.abs(p.health - (wounded + full / 4 * .2)) < 1e-8, 'only the newer, ward-reduced wound counts')
  const recovered = p.health
  fire()
  assert.equal(p.health, recovered)
  assert.equal(reply.prompt(s.tick), false)
})

test('half HP and the last of 90 ticks count. Late replies, overflow and resurrection do not', () => {
  const s = crossing(), p = s.player, reply = s.hitBack!
  const half = p.maxHealth / 2
  p.health = half + .01
  reply.record(p, half + 20, 1)
  reply.answer(p, 20)
  assert.equal(p.health, half + .01)
  p.health = half
  reply.record(p, half + 20, 40)
  reply.answer(p, 131)
  assert.equal(p.health, half)
  reply.record(p, half + 20, 150)
  assert.equal(reply.prompt(157), false)
  reply.answer(p, 240)
  assert.equal(p.health, half + 4)
  assert.equal(reply.recovery(240), 4)
  p.health = half
  reply.record(p, half + 20, 250)
  p.health = p.maxHealth - 1
  reply.answer(p, 265)
  assert.equal(p.health, p.maxHealth)
  assert.equal(reply.recovery(265), 1)
  p.health = 0
  reply.record(p, 10, 300)
  reply.answer(p, 310)
  assert.equal(p.health, 0)
  p.health = 10
  reply.answer(p, 320)
  assert.equal(p.health, 10)
})

test('hand-fired shells and foldbow wire qualify for the same recovery as direct hits', () => {
  for (const [weapon, source] of [['rocket','explosion'],['mortar','explosion'],['foldbow','wire']] as const) {
    const s = crossing(), p = s.player
    assert.ok(s['spawnEnemy']('grunt', 6))
    const e = s['activeEnemies'].at(-1)!
    e.health = e.maxHealth = 200
    p.health = 20
    s.hitBack!.record(p, 40, s.tick)
    s.tick += 20
    s['hit'](e, 5, weapon, 'physical', 1, 0, 'core', source, { powerId: 'meteor' })
    assert.equal(p.health, 20, weapon)
    s['hit'](e, 5, weapon, 'physical', 1, 0, 'core', source)
    assert.equal(p.health, 24, weapon)
  }
})
