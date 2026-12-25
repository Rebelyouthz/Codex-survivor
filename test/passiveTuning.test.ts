import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, CombatSim } from '../src/combat.ts'

const passives = ['edge', 'tempo', 'stride', 'vital', 'field', 'stock'] as const
const paths = ['p1', 'p2', 'p3', 'p4', 'p5'] as const
type Passive = (typeof passives)[number]
type Path = (typeof paths)[number]
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function offer(run: CombatSim, id: Passive) {
  const definition = CARDS.find((card) => card.id === id)!
  const level = run.cardLevels[id] ?? 0
  const card = { ...definition, level, nextLevel: level + 1 }
  run.status = 'cards'
  run.cardChoices = [card]
  return card
}

function repeat(id: Passive, path?: Path) {
  const run = new CombatSim({ seed: 54, primary: 'pistol' })
  offer(run, id)
  assert.ok(run.chooseCard(id))
  offer(run, id)
  assert.ok(run.chooseCard(id, path))
  return run
}

function near(value: number, expected: number) {
  assert.ok(Math.abs(value - expected) < 1e-8, value + ' vs ' + expected)
}

test('each core passive opens five distinct paths only on repeat, capped separately per card', () => {
  for (const id of passives) {
    const run = new CombatSim({ primary: 'pistol', seed: 54 })
    assert.deepEqual(run.optionsFor(offer(run, id), true), [])
    assert.ok(!run.chooseCard(id, 'p1'))
    assert.ok(run.chooseCard(id))
    const card = offer(run, id)
    const all = run.optionsFor(card, true)
    assert.deepEqual(all.map((p) => p.id).sort(), paths, id)
    assert.equal(new Set(all.map((p) => p.title)).size, 5, id)
    assert.ok(all.every((p) => p.cap === 2 && p.picked === 0 && p.text))
    const suggested = run.optionsFor(card)
    assert.deepEqual(run.optionsFor(card), suggested)
    assert.equal(new Set(suggested.map((p) => p.id)).size, suggested.length)
    assert.ok(suggested.length && suggested.every((p) => all.some((option) => option.id === p.id)))
    assert.ok(!run.chooseCard(id, 'focus'))
    assert.ok(run.chooseCard(id, 'p1'))
    offer(run, id)
    assert.ok(run.chooseCard(id, 'p1'))
    const next = offer(run, id)
    assert.ok(!run.optionsFor(next, true).some((p) => p.id === 'p1'))
    assert.ok(!run.chooseCard(id, 'p1'))
    assert.equal(run.status, 'cards')
    assert.equal(run.cardLevels[id], 3)
    assert.equal(run.pathRank(id, 'p1'), 2)
    assert.ok(run.chooseCard(id, 'p2'))
    assert.equal(run.pathRank(id, 'p2'), 1)
    assert.equal(run.pathRank(id === 'field' ? 'edge' : 'field', 'p1'), 0)
  }
})

test('Resonance Field and Vital Core apply their selected bonus on top of the same rank', () => {
  near(repeat('field', 'p1').attractRadius - repeat('field').attractRadius, 0.18)
  assert.equal(repeat('vital', 'p1').player.maxHealth - repeat('vital').player.maxHealth, 8)
})

function shot(run: CombatSim, special = false) {
  run.step({ ...idle, attack: !special, special })
  const bullet = run.projectiles.find((p) => p.active && p.friendly && p.weapon === 'pistol')
  assert.ok(bullet)
  return bullet
}

test('Keen Edge separates piercing from damage and Field Supplies boosts only the special volley', () => {
  const normal = shot(repeat('edge'))
  const harder = shot(repeat('edge', 'p1'))
  const deeper = shot(repeat('edge', 'p3'))
  near(harder.damage / normal.damage, 1.4 / 1.36)
  assert.equal(harder.hitsRemaining, normal.hitsRemaining)
  assert.equal(deeper.hitsRemaining, normal.hitsRemaining + 1)
  near(deeper.damage, normal.damage)
  near(shot(repeat('stock', 'p3'), true).damage / shot(repeat('stock'), true).damage, 1.21 / 1.16)
  near(shot(repeat('stock', 'p3')).damage, shot(repeat('stock')).damage)
})

test('Battle Rhythm shortens a real reload and Phase Step extends dash protection', () => {
  const reload = (run: CombatSim) => {
    shot(run)
    run.step({ ...idle, reload: true })
    assert.ok(run.player.reloadTimer > 0)
    return run.player.reloadTimer
  }
  const dash = (run: CombatSim) => {
    run.step({ ...idle, dash: true })
    assert.ok(run.player.dashCooldown > 0)
    return run.player.invulnerable
  }
  near(reload(repeat('tempo', 'p2')), reload(repeat('tempo')) * 0.97)
  near(dash(repeat('stride', 'p4')) - dash(repeat('stride')), 0.03)
})

test('Tithe counts only collected XP runes, Finders checks the half-life boundary and Red sap affects pickups', () => {
  function collect(run: CombatSim, kind: 'xp' | 'health', value: number) {
    run['spawnPickup'](run.player.x, run.player.y, kind, value)
    run['activePickups'][0]!.landed = true
    run['updatePickups']()
  }
  const tithe = repeat('field', 'p4')
  for (let i = 0; i < 9; i++) collect(tithe, 'xp', 1)
  collect(tithe, 'health', 1)
  assert.equal(tithe.xp, 9)
  collect(tithe, 'xp', 2)
  assert.equal(tithe.xp, 12)
  const finders = repeat('field', 'p5')
  finders.player.health = finders.player.maxHealth / 2
  const base = finders.attractRadius
  finders.player.health--
  near(finders.attractRadius, base + 0.4)
  const sap = repeat('vital', 'p3')
  sap.player.health -= 20
  collect(sap, 'health', 10)
  near(sap.player.health, sap.player.maxHealth - 9)
})

test('stance and timing bonuses reach the real dash and reload, with the same window the meter displays', () => {
  const dash = (run: CombatSim) => {
    const x = run.player.x
    run.step({ ...idle, dash: true })
    const cd = run.player.dashCooldown
    for (let i = 0; i < 10; i++) run.step(idle)
    return { travel: run.player.x - x, cd }
  }
  const base = dash(repeat('stride'))
  near(dash(repeat('stride', 'p2')).travel - base.travel, 0.2)
  near(dash(repeat('stride', 'p3')).cd, base.cd * 0.96)
  const reload = (run: CombatSim) => {
    shot(run)
    run.step({ ...idle, reload: true })
    return run.player.reloadTimer * run.lockLimit
  }
  near(reload(repeat('tempo', 'p4')) - reload(repeat('tempo')), 0.03)
})

test('Blade radius and arc paths can reach new targets without adding damage at the centre', () => {
  function swing(path: Path | undefined, distance: number, dot: number) {
    const run = repeat('edge', path)
    assert.ok(run['spawnEnemy']('grunt', 1, 0))
    const foe = run.enemies.find((e) => e.active)!
    foe.x = run.player.x + distance * dot
    foe.y = run.player.y + distance * Math.sqrt(1 - dot * dot)
    const before = foe.health
    run['swing'](10, false, false, 1, 0)
    return before - foe.health
  }
  near(swing('p2', 1, 1), swing(undefined, 1, 1))
  assert.ok(swing('p2', 1, 0.14) > swing(undefined, 1, 0.14))
  const probe = repeat('edge')
  probe['spawnEnemy']('grunt', 1, 0)
  const radius = probe.enemies.find((e) => e.active)!.radius
  assert.ok(swing('p5', 2.13 + radius, 1) > swing(undefined, 2.13 + radius, 1))
})
