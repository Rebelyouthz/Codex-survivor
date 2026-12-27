import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { SEALED_PASSIVES, type SealedPassive } from '../src/arsenal.ts'
import type { PathId } from '../src/refinement.ts'

function close(value: number, expected: number) {
  assert.ok(Math.abs(value - expected) < 1e-8, `${value} should equal ${expected}`)
}

function build(id: SealedPassive, ...keys: PathId[]) {
  const sim = new CombatSim()
  const card = SEALED_PASSIVES.find((c) => c.id === id)!
  sim['take']({ ...card, level: 0, nextLevel: 1 })
  keys.forEach((key, i) => sim['take']({ ...card, level: i + 1, nextLevel: i + 2 }, key))
  return sim
}

function foe(sim: CombatSim, x: number) {
  sim['spawnEnemy']('grunt', x, 0)
  return Object.assign(sim['activeEnemies'].at(-1)!, { x, y: 0, health: 100, maxHealth: 100 })
}

function hurt(sim: CombatSim) {
  const hp = sim.player.health
  sim['hurt'](20, false)
  return hp - sim.player.health
}

test('sealed passives offer five repeat paths and retire a twice-picked path', () => {
  for (const card of SEALED_PASSIVES) {
    const sim = build(card.id)
    const options = sim.optionsFor({ ...card, level: 1, nextLevel: 2 })
    assert.deepEqual(
      options.map((o) => o.id),
      ['p1', 'p2', 'p3', 'p4', 'p5'],
    )
    const capped = build(card.id, 'p1', 'p1')
    assert.ok(!capped.optionsFor({ ...card, level: 3, nextLevel: 4 }).some((o) => o.id === 'p1'))
  }
})

test('Cornered Beast extends reach and count, strengthens each foe bonus and guards Liv', () => {
  const sim = build('cornered', 'p1', 'p2', 'p3', 'p4', 'p5')
  for (let i = 0; i < 12; i++) foe(sim, 3.8)
  sim['sense']()
  close(sim.instinct, 1 + 10 * (4.2 * 0.012 + 0.003))
  close(hurt(sim), hurt(new CombatSim()) * 0.96)
  sim.player.health = 30
  close(sim.instinct, 1 + 10 * (4.2 * 0.012 + 0.003 + 0.005))
})

test('Hourglass catches a distant foe, extends and deepens the slow, exposes them and refunds time once', () => {
  const sim = build('hourglass', 'p1', 'p2', 'p3', 'p4', 'p5')
  const dash = { moveX: 1, moveY: 0, aimX: 1, aimY: 0, attack: false }
  sim['startDash'](dash)
  const wait = sim.player.dashCooldown
  const target = foe(sim, 6.2)
  foe(sim, 1)
  sim['startDash'](dash)
  close(sim.player.dashCooldown, wait - 0.06)
  assert.equal(target.slowed, 135)
  assert.ok(sim.events.some(e => e.type === 'power' && e.source === 'hourglass'))
  close(sim['drag'](target), 0.29)
  sim['hit'](target, 10, 'katana', 'physical', 1, 0, 'core', 'katana')
  close(target.health, 89.5)
})

test('Long Road builds at a slower pace, coasts longer and rewards full stride', () => {
  const sim = build('momentum', 'p1', 'p2', 'p3', 'p4', 'p5')
  sim['moveVX'] = sim.standing.speed * 0.55
  sim['sense']()
  close(sim.stride, 1.2 / 96)
  sim.stride = 1
  close(sim.instinct, 1 + 4.2 * 0.045 + 0.025)
  close(hurt(sim), hurt(new CombatSim()) * 0.96)
  sim['moveVX'] = 0
  sim['sense']()
  close(sim.stride, 1 - (2.2 * 0.75) / 60)
})

test('Golden Tooth draws and heals on coin pickups, reduces steps and adds to the cap', () => {
  const sim = build('tooth', 'p1', 'p2', 'p3', 'p4', 'p5')
  sim.player.health -= 5
  const x = sim.attractRadius + 0.8
  sim['spawnPickup'](x, 0, 'coin', 21)
  const coin = sim['activePickups'][0]
  coin.landed = true
  sim['updatePickups']()
  assert.ok(coin.x < x)
  coin.x = 0
  sim['updatePickups']()
  close(sim.player.health, sim.player.maxHealth - 4)
  close(sim.instinct, 1.01)
  sim.spoils.coins = 5000
  close(sim.instinct, 1 + 0.04 * 5.2 + 0.02)
})

test('Bone Splinters launch farther, fly faster and hit a Brute at the wider radius', () => {
  const sim = build('splinters', 'p1', 'p2', 'p3', 'p4', 'p5')
  const fallen = foe(sim, 1)
  const target = foe(sim, 7)
  target.kind = 'brute'
  sim['hit'](fallen, 150, 'katana', 'physical', 1, 0, 'core', 'katana')
  const bone = sim.arsenal.splinters.find((s) => s.until > 0)!
  close(bone.damage, 9 + 5 * 5.2)
  assert.equal(bone.until, 25)
  target.x = 1 + (17 / 60) * 1.25
  target.y = 0.7
  sim.arsenal['scatter'](sim['ground'])
  close(bone.x, target.x)
  close(target.health, 100 - bone.damage * 1.3)
})
