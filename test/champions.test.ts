import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ALTAR,
  altarTrial,
  CHAMPION,
  CHEST_GIFTS,
  CHEST_TICKS,
  chestGrade,
  keeps,
  layLights,
  pickTemper,
  TEMPERS,
  TRIAL_IDS,
  trialFloor,
  TRIALS,
} from '../src/champions.ts'
import { CombatSim, type InputFrame } from '../src/combat.ts'
import { giftWorth } from '../src/giftWorth.ts'
import type { Tuning } from '../src/talents.ts'

const still: InputFrame = { moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }
const run = (seed = 5, more = {}) => {
  const sim = new CombatSim({
    seed,
    stage: 1,
    route: true,
    expedition: true,
    profileLevel: 6,
    maxHealth: 100000,
    ...more,
  })
  // Nothing but the thing under test: no level-ups in the middle of it.
  sim.player.maxHealth = sim.player.health = 1e6
  return sim
}
const idle = (sim: CombatSim, ticks: number, input: InputFrame = still) => {
  for (let i = 0; i < ticks; i++) {
    sim.xp = 0
    if (sim.status === 'chest') return i
    sim.step(input)
  }
  return ticks
}

test('chests keep their promises: floors hold, depth lifts, and every grade can fall', () => {
  const seen = new Set<number>()
  for (let i = 0; i < 1000; i++) seen.add(chestGrade(i / 1000, 0))
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5])
  for (let i = 0; i < 200; i++) assert.ok(chestGrade(i / 200, 0, 0, 2) >= 2)
  const mean = (depth: number) =>
    Array.from({ length: 500 }, (_, i) => chestGrade(i / 500, depth)).reduce((a, b) => a + b) / 500
  assert.ok(mean(5) > mean(0) + 0.6)
  assert.deepEqual([...CHEST_GIFTS], [1, 1, 1, 2, 3, 5])
})

test('a champion never brings the power of the one before it', () => {
  for (const { id } of TEMPERS) for (let i = 0; i < 40; i++) assert.notEqual(pickTemper(i / 40, id), id)
  assert.equal(new Set(Array.from({ length: 60 }, (_, i) => pickTemper(i / 60))).size, 6)
})

test('the first champion arrives on time, larger and tougher than its kind, and leaves a chest', () => {
  const sim = run()
  idle(sim, 60 * CHAMPION.first - 5)
  assert.equal(sim.champions.length, 0)
  idle(sim, 60)
  const [champion] = sim.champions
  assert.ok(champion?.temper)
  assert.ok(champion.bulk! > 1.3)
  const plain = Math.max(
    ...sim.enemies.filter((e) => e.active && !e.temper && !e.breed && e.kind === 'grunt').map((e) => e.maxHealth),
  )
  assert.ok(champion.maxHealth > plain * 3)
  const chests = sim.chests.length
  // @ts-expect-error reach into the fight to end it
  sim.kill(champion, 'katana', 'physical', 0, 1, 'core')
  assert.equal(sim.champions.length, 0)
  assert.equal(sim.chests.length, chests + 1)
  assert.equal(sim.championsSlain, 1)
})

test('a chest opens to her hand, strengthens what she carries and waits until it is seen', () => {
  const sim = run()
  idle(sim, 30)
  sim.dropChest(sim.player.x, sim.player.y, 'champion', 5)
  assert.equal(sim.chests[0]!.grade, 5)
  const levels = { ...sim.cardLevels }
  const life = sim.player.maxHealth
  idle(sim, 120)
  assert.equal(sim.status, 'active', 'it waits for her hand')
  assert.equal(sim.atHand, sim.chests[0])
  // One press is enough.
  idle(sim, 1, { ...still, interact: true })
  const waited = idle(sim, 200)
  assert.ok(waited >= CHEST_TICKS - 2 && waited < CHEST_TICKS + 2, 'after ' + waited)
  assert.equal(sim.status, 'chest')
  const haul = sim.haul!
  // Five for the fight. Eggs and clothing come on top and go home with her.
  const cards = haul.gifts.filter((gift) => !keeps(gift))
  assert.equal(cards.length, 5)
  assert.ok(haul.coins > 0)
  for (const gift of cards) assert.ok(gift.to === gift.from + 1 || gift.id === 'overdrive')
  assert.ok(JSON.stringify(sim.cardLevels) !== JSON.stringify(levels) || sim.player.maxHealth > life)
  const { tick } = sim
  sim.step(still)
  assert.equal(sim.tick, tick, 'the fight stands still')
  assert.ok(sim.closeHaul())
  assert.equal(sim.status, 'active')
  assert.equal(sim.closeHaul(), false)
  sim.step(still)
  assert.equal(sim.tick, tick + 1)
})

test('a chest from Rare up always holds something she keeps, and each find says what it does', () => {
  for (let grade = 2; grade < 6; grade++)
    for (let seed = 1; seed < 9; seed++) {
      const sim = run(seed)
      idle(sim, 5)
      const before = sim.spoils.finds.length + (sim.spoils.eggs?.length ?? 0)
      sim.dropChest(sim.player.x, sim.player.y, 'champion', grade)
      idle(sim, 90, { ...still, interact: true })
      const { gifts } = sim.haul!
      assert.ok(gifts.some(keeps), grade + ' ' + seed)
      assert.equal(sim.spoils.finds.length + (sim.spoils.eggs?.length ?? 0) - before, gifts.filter(keeps).length)
      for (const gift of gifts) assert.ok(giftWorth(gift, sim, {} as Tuning), gift.id)
      const better = gifts.find((gift) => gift.from && gift.card)
      if (better) assert.match(giftWorth(better, sim, {} as Tuning), /<s>[\d.,]+<\/s><b>[\d.,]+<\/b>|\w/)
    }
})

test('a chest she leaves behind follows her into the next sector', () => {
  const sim = run()
  idle(sim, 10)
  sim.dropChest(14, 9, 'champion')
  sim.phase = 2
  idle(sim, 2)
  assert.equal(sim.chests[0]!.phase, 2)
  assert.ok(Math.hypot(sim.chests[0]!.x - sim.player.x, sim.chests[0]!.y - sim.player.y) < 4)
})

test('every sector asks for a different trial, and standing on the stone begins it', () => {
  for (let seed = 0; seed < 60; seed++) assert.equal(new Set([1, 2, 3].map((p) => altarTrial(seed, p))).size, 3)
  const sim = run()
  const altar = sim.altars.find((a) => a.phase === 1)!
  assert.equal(sim.altars.length, 3)
  sim.player.x = altar.x
  sim.player.y = altar.y
  idle(sim, ALTAR.accept + 2)
  assert.equal(sim.trial?.altar, altar)
  assert.equal(altar.state, 'running')
})

const begin = (id: (typeof TRIAL_IDS)[number], seed = 9) => {
  const sim = run(seed)
  idle(sim, 5)
  const altar = sim.altars.find((a) => a.phase === 1)!
  altar.trial = id
  // @ts-expect-error say yes at once
  sim.beginTrial(altar)
  sim.player.x = altar.x
  sim.player.y = altar.y
  return { sim, altar }
}
test('holding the circle wins a chest, and leaving it loses the trial', () => {
  const held = begin('circle')
  idle(held.sim, 60 * TRIALS.circle.goal + 5)
  assert.equal(held.sim.trialsWon, 1)
  assert.equal(held.altar.state, 'won')
  assert.ok(held.sim.chests[0]!.grade >= 2)
  const left = begin('circle')
  left.sim.player.x += left.altar.x > 0 ? -9 : 9
  idle(left.sim, 60 * TRIALS.circle.seconds + 5)
  assert.equal(left.sim.trialsWon, 0)
  assert.equal(left.altar.state, 'waiting')
  assert.ok(left.altar.readyAt > left.sim.tick, 'the stone rests before it asks again')
})
test('one scratch ends Unscathed, and lights are touched by walking', () => {
  const { sim } = begin('unscathed')
  sim.player.invulnerable = 0
  // @ts-expect-error a blow that lands
  sim.hurt(5, false, 'shot')
  assert.equal(sim.trial, undefined)
  assert.equal(sim.trialsWon, 0)
  const lit = begin('lights').sim
  const { lights } = lit.trial!
  assert.equal(lights.length, 8)
  for (const light of lights) {
    lit.player.x = light.x
    lit.player.y = light.y
    idle(lit, 1)
  }
  assert.equal(lit.trialsWon, 1)
  assert.ok(lit.chests[0]!.grade >= trialFloor(1e6, 'lights'), 'quick work is worth more')
})
test('lights stay inside the arena', () => {
  let n = 3
  const random = () => (n = (n * 9301 + 49297) % 233280) / 233280
  for (let i = 0; i < 40; i++) for (const l of layLights(20, 14, 27, random)) assert.ok(Math.hypot(l.x, l.y) <= 25.6)
})
test('the same seed plays the same champions, trials and chests', () => {
  const trace = () => {
    const sim = run(31)
    const log: string[] = []
    for (let i = 0; i < 60 * 130; i++) {
      sim.xp = 0
      if (sim.status === 'chest') sim.closeHaul()
      sim.step({ ...still, attack: true, moveX: Math.sin(i / 50), moveY: Math.cos(i / 70) })
      if (i % 300 === 0) log.push([sim.kills, sim.champions.map((c) => c.temper).join(), sim.chests.length].join(':'))
    }
    return log.join(' ')
  }
  assert.equal(trace(), trace())
})
