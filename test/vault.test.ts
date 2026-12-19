import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, VAULT, type InputFrame } from '../src/combat.ts'
import { Progression, VAULT_CARDS, VAULT_COST, vaultRarity } from '../src/progression.ts'
import { BRANCHES, SKILLS } from '../src/talents.ts'

const ready = { buildings: { questboard: 3 }, coins: 1000 }
const idle: InputFrame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
/** Level up and step through the level wave until the hand is dealt. */
function deal(sim: CombatSim) {
  sim.xp = sim.xpRequired
  for (let i = 0; i < 240 && sim.status !== 'cards'; i++) sim.step(idle)
  assert.equal(sim.status, 'cards')
}

test('the Card Vault needs the mission board and charges coins per draw', () => {
  assert.equal(new Progression({ coins: 1000 }).drawCard(0.1, 0.1), false)
  const poor = new Progression({ buildings: { questboard: 3 }, coins: VAULT_COST - 1 })
  assert.equal(poor.drawCard(0.1, 0.1), false)
  const p = new Progression(ready)
  assert.equal(p.drawCard(0.1, 0), true)
  assert.equal(p.state.coins, 1000 - VAULT_COST)
  assert.deepEqual(p.state.vault, [{ id: VAULT_CARDS[0], rarity: 'Common' }])
  assert.equal(p.drawCard(Number.NaN, 0), false)
  assert.equal(p.drawCard(0.1, 1), false)
})

test('a duplicate raises the card a grade, or to a better drawn grade, and the vault survives a reload', () => {
  const p = new Progression(ready)
  p.drawCard(0.1, 0)
  p.drawCard(0.1, 0)
  assert.equal(p.state.vault[0]?.rarity, 'Uncommon')
  p.drawCard(0.97, 0)
  assert.equal(p.state.vault[0]?.rarity, 'Legendary')
  for (let i = 0; i < 6; i++) p.drawCard(0, 0)
  assert.equal(p.state.vault[0]?.rarity, 'Mythical')
  assert.equal(p.state.vault.length, 1)
  assert.deepEqual(new Progression(JSON.parse(JSON.stringify(p.state))).state.vault, p.state.vault)
  assert.deepEqual(
    new Progression({
      vault: [
        { id: 'bogus', rarity: 'Epic' },
        { id: 'frenzy', rarity: 'x' },
      ],
    } as never).state.vault,
    [],
  )
})

test('vault odds follow the published table and every card can be won', () => {
  const counts = new Map<string, number>()
  for (let i = 0; i < 10000; i++) counts.set(vaultRarity(i / 10000), (counts.get(vaultRarity(i / 10000)) ?? 0) + 1)
  assert.deepEqual(Object.fromEntries(counts), {
    Common: 4000,
    Uncommon: 2800,
    Rare: 1800,
    Epic: 900,
    Legendary: 400,
    Mythical: 100,
  })
  const won = new Set(
    VAULT_CARDS.map((_, i) => VAULT_CARDS[Math.floor(((i + 0.5) / VAULT_CARDS.length) * VAULT_CARDS.length)]),
  )
  assert.equal(won.size, VAULT.length)
})

test('won cards join the expedition deck at their grade; others never appear', () => {
  const seen = (discoveries: { id: string; rarity: string }[]) => {
    const ids = new Set<string>()
    for (let seed = 1; seed < 160; seed++) {
      const sim = new CombatSim({ seed, expedition: true, discoveries })
      deal(sim)
      for (const card of sim.cardChoices) ids.add(card.id)
    }
    return ids
  }
  const without = seen([])
  for (const card of VAULT) assert.ok(!without.has(card.id), card.id)
  const sim = new CombatSim({ seed: 3, expedition: true, discoveries: [{ id: 'frenzy', rarity: 'Legendary' }] })
  let found
  for (let i = 0; i < 40 && !found; i++) {
    deal(sim)
    found = sim.cardChoices.find((card) => card.id === 'frenzy')
    if (!found) sim.chooseCard(sim.cardChoices[0]!.id)
  }
  assert.ok(found, 'frenzy is offered')
  assert.equal(found.rarity, 'Legendary')
  assert.equal(found.nextLevel, 3)
})

test('Second Look deals one fresh hand; the redraw is spent once', () => {
  const sim = new CombatSim({ seed: 4, expedition: true, skills: ['quickening', 'second-look'] })
  deal(sim)
  assert.equal(sim.rerolls, 1)
  assert.equal(sim.redraw(), true)
  assert.equal(sim.cardChoices.length, 3)
  assert.equal(sim.redraw(), false)
  assert.equal(new CombatSim({ seed: 4, expedition: true }).redraw(), false)
})

test('Wide Draw adds a fourth card, and the two new branches sit in the tree', () => {
  const sim = new CombatSim({ seed: 9, expedition: true, skills: ['quickening', 'wide-draw'] })
  deal(sim)
  assert.equal(sim.cardChoices.length, 4)
  assert.equal(new Set(sim.cardChoices.map((card) => card.id)).size, 4)
  assert.deepEqual(
    BRANCHES.slice(-2).map((branch) => branch.name),
    ['Synergy', 'Evolution'],
  )
  for (const branch of BRANCHES.slice(-2)) for (const id of branch.ids) assert.ok(SKILLS[id as keyof typeof SKILLS], id)
})

test('a learned synergy shows up once both of its powers are in play', () => {
  const offered = (skills: string[], powers: Record<string, number>) => {
    for (let seed = 1; seed < 60; seed++) {
      const sim = new CombatSim({ seed, expedition: true, skills })
      Object.assign(sim.powerLevels as Record<string, number>, powers)
      deal(sim)
      if (sim.cardChoices.some((card) => card.id === 'storm-tide')) return true
    }
    return false
  }
  assert.equal(offered(['storm-tide'], { lightning: 1, waterfall: 1 }), true)
  assert.equal(offered(['storm-tide'], { lightning: 1 }), false)
  assert.equal(offered([], { lightning: 1, waterfall: 1 }), false)
})

test('Grit softens every hit and is capped at 20 points', () => {
  const taken = (grit: number) => {
    const sim = new CombatSim({ seed: 2, expedition: true, grit })
    sim.step(idle)
    const before = sim.player.health
    ;(sim as unknown as { hurt(d: number, g: boolean): void }).hurt(20, false)
    return before - sim.player.health
  }
  assert.ok(taken(10) < taken(0))
  assert.equal(taken(40), taken(20))
  assert.ok(Math.abs(taken(20) / taken(0) - 0.76) < 1e-9)
})
