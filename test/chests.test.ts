import assert from 'node:assert/strict'
import test from 'node:test'
import { chestHolds, onTable, sealedShelf, untilMidnight } from '../src/chests.ts'
import { rewardsSince } from '../src/story.ts'
import { grades } from '../src/coffer.ts'
import { deckOrder } from '../src/deck.ts'
import { Progression, VAULT_CARDS } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'

test('the sealed shelf protects higher grades and the receipt gives no clue', () => {
  const box = [1, 0, 3, 0, 0, 4]
  assert.deepEqual(sealedShelf(box), { count: 8, best: 5, lowest: 0, canFuse: false })
  assert.equal(sealedShelf([0, 0, 3, 0, 0, 4]).canFuse, true)
  assert.equal(sealedShelf([0, 0, 0, 0, 0, 4]).canFuse, false)
  const before = new Progression().state
  for (const [grade] of grades.entries()) {
    const after = new Progression({ coffer: { chests: grades.map((_, i) => Number(i === grade)) } }).state
    const reward = rewardsSince(before, after).find((item) => item.key.startsWith('chest-'))!
    assert.equal(reward.key, 'chest-common')
    assert.equal(reward.label, 'Sealed chest')
    assert.equal(reward.rarity, undefined)
  }
})

test('higher seals grant more kinds and quantities of stock, charged exactly once', () => {
  let total = 0, types = 0
  for (const [grade] of grades.entries()) {
    const chests = grades.map((_, i) => +(i === grade))
    const p = new Progression({ buildings: { hearth: 3 }, hero: { level: 9 }, coffer: { keys: 1, chests } })
    const before = p.state
    assert.ok(p.openChest(grade, 0.5, 0.5))
    const after = p.state
    const got: Record<string, number> = {
      coins: after.coins - before.coins,
      parts: after.workshop.parts - before.workshop.parts,
      wood: after.resources.wood - before.resources.wood,
      goldOre: after.resources.goldOre - before.resources.goldOre,
      couplings: after.workshop.couplings - before.workshop.couplings,
      wire: after.clinic.wire - before.clinic.wire,
      core: after.clinic.cores - before.clinic.cores,
      scrap: after.resources.scrap - before.resources.scrap,
      essence: after.resources.essence - before.resources.essence,
      ore: after.resources.ore - before.resources.ore,
      cards: after.vault.length - before.vault.length,
      'artifact-0': after.coffer.ranks.filter(Boolean).length,
    }
    assert.equal(after.coffer.keys, 0)
    assert.equal(p.openChest(grade, 0.5), false)
    const kinds = Object.values(got).filter(Boolean).length
    const n = Object.values(got).reduce((a, b) => a + b, 0)
    assert.ok(kinds > types && n > total)
    types = kinds
    total = n
    const said = Object.fromEntries(chestHolds(grade, true).map(([icon, count]) => [icon, count]))
    for (const key of Object.keys(got)) assert.equal(said[key] ?? 0, got[key], grades[grade] + ' ' + key)
  }
  assert.ok(!chestHolds(2, false).some(([icon]) => icon === 'artifact-0'), 'no artifact before level 4')
})

test('the finest chest lies on the table until she picks another', () => {
  assert.equal(onTable([2, 0, 1, 0, 0, 0]), 2)
  assert.equal(onTable([2, 0, 1, 0, 0, 0], 0), 0)
  assert.equal(onTable([0, 0, 0, 0, 0, 0]), 0)
  assert.equal(untilMidnight(86400000 - 60000), '1 min')
  assert.equal(untilMidnight(86400000 * 3), '24 h 0 min')
})

test('the deck shows the finest cards first and keeps every card on the page', () => {
  const [a, b, c] = VAULT_CARDS
  const order = deckOrder([
    { id: c!, rarity: 'Rare' },
    { id: b!, rarity: 'Mythical' },
    { id: a!, rarity: 'Rare', level: 3 },
  ])
  assert.deepEqual(order.slice(0, 3), [b, a, c])
  assert.equal(new Set(order).size, VAULT_CARDS.length)
})

test('every grade of chest, the cards and the machine have a picture of their own', () => {
  const pictures = [...grades.map((g) => 'chest-' + g.toLowerCase()), 'cards', 'reliquary', 'token', 'ward-key'].map(
    lootIcon,
  )
  assert.equal(new Set(pictures).size, pictures.length)
  assert.ok(!pictures.includes(lootIcon('unknown')))
  for (const svg of pictures) assert.doesNotMatch(svg, /undefined|NaN/)
})
