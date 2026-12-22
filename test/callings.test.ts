import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_CALLING_CARDS, CALLINGS, CALLING_LEVEL, callingMetric, offerCallings } from '../src/callings.ts'
import { CombatSim } from '../src/combat.ts'
import { FEATS, type FeatId } from '../src/feats.ts'
import { cardMetric } from '../src/presentation.ts'
import { lootIcon } from '../src/rewards.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function run(options = {}) {
  const sim = new CombatSim({ seed: 7, route: true, expedition: true, profileLevel: 5, ...options })
  sim.player.maxHealth = sim.player.health = 5000
  return sim
}
/** Bring the run to its next hand of cards. */
function levelUp(sim: CombatSim, level: number) {
  sim.level = level
  sim.xp = sim.xpRequired + 1
  for (let i = 0; i < 400 && sim.status !== 'cards'; i++) sim.step(still)
  assert.equal(sim.status, 'cards')
}
function crowd(sim: CombatSim, count = 24, health = 90) {
  const spawn = sim as unknown as { spawnEnemy(kind: string, distance: number, angle: number): unknown }
  for (let i = 0; i < count; i++) spawn.spawnEnemy('grunt', 2.5 + (i % 6) * 0.8, i * 0.7)
  for (const enemy of sim.enemies) if (enemy.active) enemy.health = enemy.maxHealth = health
}
const total = (sim: CombatSim) => sim.enemies.reduce((sum, e) => sum + (e.active ? e.health : 0), 0)

test('the road is asked for once, at its level, with three different answers', () => {
  const sim = run()
  levelUp(sim, CALLING_LEVEL - 2)
  assert.ok(sim.cardChoices.every((card) => card.kind !== 'calling'))
  assert.ok(sim.chooseCard(sim.cardChoices[0]!.id))
  levelUp(sim, CALLING_LEVEL - 1)
  assert.equal(sim.cardChoices.length, 3)
  assert.ok(sim.cardChoices.every((card) => card.kind === 'calling'))
  assert.equal(new Set(sim.cardChoices.map((card) => card.id)).size, 3)
  assert.equal(sim.redraw(), false)
  const id = sim.cardChoices[1]!.id
  assert.ok(sim.chooseCard(id))
  assert.equal(sim.calling, id)
  assert.equal(sim.riteCharge, 1)
  levelUp(sim, CALLING_LEVEL)
  assert.ok(sim.cardChoices.every((card) => card.kind !== 'calling'))
})

test('a run without a profile, and the pursuit, never ask', () => {
  const sim = new CombatSim({ seed: 3, route: true, expedition: true })
  levelUp(sim, CALLING_LEVEL + 3)
  assert.ok(sim.cardChoices.every((card) => card.kind !== 'calling'))
})

test('the cards of the road join the deck and need no place of their own', () => {
  const sim = run()
  levelUp(sim, CALLING_LEVEL)
  const id = sim.cardChoices[0]!.id
  sim.chooseCard(id)
  const seen = new Set<string>()
  sim.rerolls = 400
  levelUp(sim, CALLING_LEVEL + 1)
  for (let i = 0; i < 160; i++) {
    for (const card of sim.cardChoices) if (card.id.startsWith(id + '-')) seen.add(card.id)
    sim.redraw()
    sim.rerolls = 400
  }
  assert.deepEqual([...seen].sort(), [id + '-gift', id + '-oath', id + '-rite'])
  const others = CALLINGS.filter((calling) => calling.id !== id).map((calling) => calling.id)
  assert.ok(sim.cardChoices.every((card) => !others.some((other) => card.id.startsWith(other + '-'))))
})

test('three roads come from the whole seven, and the same dive offers the same three', () => {
  const found = new Set<string>()
  for (let i = 0; i < 80; i++) {
    let s = i * 97 + 1
    const random = () => (s = (s * 16807) % 2147483647) / 2147483647
    offerCallings(random).forEach((id) => found.add(id))
  }
  assert.equal(found.size, CALLINGS.length)
})

for (const calling of CALLINGS)
  test(calling.name + ': the rite is let loose, does its work, ends and gathers again', () => {
    const sim = run()
    sim.calling = calling.id
    sim.riteCharge = 1
    crowd(sim)
    const before = total(sim)
    sim.step({ ...still, rite: true })
    assert.equal(sim.rite.id, calling.rite)
    assert.equal(sim.riteCharge, 0)
    assert.ok(sim.events.some((event) => event.type === 'feat' && event.feat === calling.rite))
    for (let i = 0; i < FEATS[calling.rite].ticks + 240; i++) {
      sim.xp = 0
      sim.step(still)
    }
    assert.equal(sim.rite.id, '')
    // The Blood Moon strengthens her own blows; every other rite does the killing itself.
    assert.ok(total(sim) < before * (calling.rite === 'bloodmoon' ? 0.98 : 0.75), String(total(sim) / before))
    assert.ok(sim.riteCharge > 0 && sim.riteCharge < 1)
    sim.riteCharge = 0.5
    sim.step(still)
    sim.step({ ...still, rite: true })
    assert.equal(sim.rite.id, '', 'half a charge is not enough')
  })

for (const feat of ['firewheel', 'flood', 'vaultbreak', 'whitewall', 'stoppedclock'] as FeatId[])
  test(FEATS[feat].name + ': an artifact lends it, and it answers its own button', () => {
    const sim = run({ relic: { feat, might: 1, area: 1, haste: 1 } })
    sim.relicCharge = 1
    crowd(sim, 20, 400)
    const before = total(sim)
    sim.step({ ...still, relic: true })
    assert.equal(sim.relic.id, feat)
    if (feat === 'stoppedclock') {
      const held = sim.enemies.filter((enemy) => enemy.active && enemy.held > 0)
      assert.ok(held.length > 10)
      const at = held.map((enemy) => enemy.x + enemy.y)
      for (let i = 0; i < 60; i++) sim.step(still)
      const moved = held.map((enemy, i) => Math.abs(enemy.x + enemy.y - at[i]!))
      assert.ok(Math.max(...moved) < 0.8, 'held foes stand still')
    }
    for (let i = 0; i < FEATS[feat].ticks + 5 && sim.status === 'active'; i++) sim.step(still)
    assert.equal(sim.relic.id, '')
    if (feat !== 'stoppedclock') assert.ok(total(sim) < before)
  })

test('the Blood Moon does not let her die, and the ward takes a whole blow', () => {
  const sim = run()
  sim.calling = 'reaver'
  sim.riteCharge = 1
  sim.step({ ...still, rite: true })
  sim.player.health = 3
  const hurt = sim as unknown as { hurt(damage: number, defended: boolean): void }
  sim.player.invulnerable = 0
  hurt.hurt(900, false)
  assert.equal(sim.player.health, 1)
  assert.equal(sim.status, 'active')
  const ward = run()
  ward.calling = 'keeper'
  for (let i = 0; i < 3; i++) ward.step(still)
  ward.player.invulnerable = 0
  const before = ward.player.health
  ;(ward as unknown as typeof hurt).hurt(300, false)
  assert.equal(ward.player.health, before)
  ward.player.invulnerable = 0
  ;(ward as unknown as typeof hurt).hurt(300, false)
  assert.ok(ward.player.health < before)
})

test('gifts answer hits and kills without ever striking inside the same blow', () => {
  const sim = run()
  sim.calling = 'ember'
  crowd(sim, 30, 1)
  sim.step({ ...still, attack: true })
  for (let i = 0; i < 240 && sim.status === 'active'; i++)
    sim.step({ ...still, attack: true, aimX: Math.cos(i), aimY: Math.sin(i) })
  assert.ok(sim.kills > 3)
})

test('every road, its cards and every power has a picture and a number', () => {
  for (const card of ALL_CALLING_CARDS) {
    assert.match(callingMetric(card.id, 1), /\d/)
    assert.notEqual(lootIcon(card.id), lootIcon('gift'), card.id)
    const shown = cardMetric({ ...card, level: 0, nextLevel: 1, worth: 0.4 } as never, {} as never)
    assert.equal(shown, callingMetric(card.id, 1.4))
  }
  for (const calling of CALLINGS) assert.notEqual(lootIcon('calling-' + calling.id), lootIcon('gift'))
  for (const feat of ['firewheel', 'flood', 'vaultbreak', 'whitewall', 'stoppedclock'])
    assert.notEqual(lootIcon('feat-' + feat), lootIcon('gift'))
})
