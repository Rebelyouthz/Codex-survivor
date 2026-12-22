import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { change, heroKit, heroSheet, standing } from '../src/heroKit.ts'
import { giftsBetween, levelGifts, nextUnlock, totalXp } from '../src/levelPath.ts'
import { levelScore } from '../src/levelUp.ts'
import { Progression } from '../src/progression.ts'
import { xpGauge } from '../src/recall.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const profile = (hero: object) => {
  const raw = structuredClone(new Progression().state) as any
  Object.assign(raw.hero, hero, { attributes: { ...raw.hero.attributes, ...(hero as any).attributes } })
  return new Progression(raw)
}
const row = (progression: Progression, label: string) =>
  heroSheet(progression, 'Pistol')
    .flatMap((group) => group.rows)
    .find((r) => r.label === label)!

test('a new profile stands exactly where it started', () => {
  for (const group of heroSheet(new Progression(), 'Pistol'))
    for (const r of group.rows) assert.equal(change(r), 0, r.label)
})

test('the page reads the numbers Liv really fights with', () => {
  const p = profile({
    level: 12,
    attributes: { vitality: 5, strength: 4, agility: 3, grit: 6, reach: 2, haste: 4 },
    skills: ['brace', 'dash'],
  })
  const sim = new CombatSim({ ...heroKit(p), seed: 7 })
  assert.equal(row(p, 'Health').to, sim.player.maxHealth)
  assert.equal(row(p, 'Guard').to, sim.player.maxGuard)
  assert.equal(row(p, 'Pickup reach').to, sim.attractRadius)
  // Run flat out until the pace settles and measure it.
  for (let i = 0; i < 90; i++) sim.step({ ...idle, moveX: 1 })
  const from = sim.player.x
  for (let i = 0; i < 60; i++) sim.step({ ...idle, moveX: 1 })
  assert.ok(Math.abs(sim.player.x - from - row(p, 'Run speed').to) < 0.12, `${sim.player.x - from}`)
})

test('damage taken on the page is the damage a hit does', () => {
  const taken = (p: Progression) => {
    const sim = new CombatSim({ ...heroKit(p), maxHealth: 9999, seed: 3 }) as any
    const before = sim.player.health
    sim.player.guard = 0
    sim.hurt(100, false)
    return before - sim.player.health
  }
  const tough = profile({ level: 12, attributes: { grit: 10 } })
  const share = taken(tough) / taken(new Progression())
  assert.ok(Math.abs(share - row(tough, 'Damage taken').to) < 0.02, String(share))
})

test('better is always marked as better, also where less is more', () => {
  const p = profile({
    level: 20,
    attributes: { grit: 5, haste: 5, vitality: 5, acceleration: 5, braking: 5, steering: 5 },
  })
  for (const label of [
    'Damage taken',
    'Power cooldown',
    'Health',
    'Time to full speed',
    'Time to stop',
    'Time to turn',
  ])
    assert.equal(change(row(p, label)), 1, label)
  assert.ok(row(p, 'Damage taken').to < row(p, 'Damage taken').from)
})

test('reading the stats leaves the profile and the next run alone', () => {
  const p = profile({ level: 9, attributes: { strength: 3 } })
  const before = JSON.stringify(p.state)
  assert.deepEqual(standing(p).damage, standing(p).damage)
  heroSheet(p, 'Pistol')
  assert.equal(JSON.stringify(p.state), before)
})

test('the level path asks for the same XP as the profile gauge', () => {
  for (let level = 1; level < 30; level++) {
    assert.equal(xpGauge(totalXp(level), level).gained, 0)
    assert.equal(xpGauge(totalXp(level), level).need, totalXp(level + 1) - totalXp(level))
  }
})

test('levels gained at once add their gifts together and keep every unlock', () => {
  const gifts = giftsBetween(1, 4)
  for (const label of ['Dash', 'Special attacks', 'Artifacts', '+3 Skill Points', '+3 Attribute Points'])
    assert.ok(
      gifts.some((g) => g.label === label),
      label,
    )
  assert.deepEqual(giftsBetween(5, 5), [])
  assert.deepEqual(levelGifts(1), [])
  assert.equal(nextUnlock(1)?.gift.label, 'Dash')
  assert.equal(nextUnlock(99), undefined)
})

test('the level count lands in order and never drags on', () => {
  for (const levels of [1, 2, 5, 23]) {
    const { strikes, end } = levelScore(levels)
    assert.equal(strikes.length, levels)
    assert.ok(strikes.every((at, i) => !i || at > strikes[i - 1]))
    assert.ok(end > strikes.at(-1)! && end < 7000, `${levels}: ${end}`)
  }
})
