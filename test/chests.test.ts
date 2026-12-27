import assert from 'node:assert/strict'
import test from 'node:test'
import { artifactChanges, temperPreview, chestHolds, onTable, sealedShelf, untilMidnight } from '../src/chests.ts'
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

test('swapping in place preserves the lead and includes lost pairs and awakened sets in the preview', () => {
  const p = new Progression({hero:{level:14}, coffer:{
    ranks: Array.from({length:18},(_,i) => [0,1,2,3,10].includes(i) ? 1 : 0), equipped:[0,1,2,3],
  }})
  const box = p.state.coffer
  const old = JSON.stringify(box)
  const changes = artifactChanges(box,14,10,2)!
  const stat = (name:string) => changes.find(d => d.label===name)?.value
  assert.equal(stat('Max HP'), '−28')
  assert.equal(stat('Damage'), '+6%')
  assert.equal(stat('Attack rate'), '+8%')
  assert.equal(stat('Tide pair'), 'Lost')
  assert.equal(stat('Wildfire'), 'Active')
  assert.equal(JSON.stringify(p.state.coffer), old)
  assert.equal(p.equipArtifact(10,2), true)
  assert.equal(p.bonuses().power,'ember')
  assert.deepEqual(p.state.coffer.equipped,[0,1,10,3])
  assert.deepEqual(p.state.coffer.ranks, box.ranks)
  assert.deepEqual(new Progression(p.state).state.coffer, p.state.coffer)
})

test('an artifact preview and a committed exchange both reject locked, duplicate and stale slots', () => {
  const p = new Progression({hero:{level:4},coffer:{ranks:[1,2,4,0,1],equipped:[0,1]}})
  const old = JSON.stringify(p.state)
  for(const [next,oldId] of [[3,0],[1,1],[0,1],[2,4],[4,-1],[2,1.3],[-1,0],[Infinity,0]]) {
    assert.equal(artifactChanges(p.state.coffer,4,next,oldId),undefined)
    assert.equal(p.equipArtifact(next,oldId),false)
  }
  assert.equal(p.equipArtifact(2),false)
  assert.equal(JSON.stringify(p.state),old)
  assert.ok(artifactChanges(p.state.coffer,4,2,0)?.some(d=>d.label==='First slot'))
  assert.ok(p.equipArtifact(2,0))
  assert.equal(p.equipArtifact(4,0),false)
  assert.deepEqual(p.state.coffer.equipped,[2,1])
})

test('a malformed save cannot equip future sockets, and keeps every earned rank', () => {
  const coffer = {ranks:[2,4,1,3],equipped:[2,1,0,3]}
  for (const [level,count] of [[1,0],[4,2],[8,3],[14,4]]) {
    const p = new Progression({hero:{level},coffer})
    assert.deepEqual(p.state.coffer.equipped,coffer.equipped.slice(0,count))
    assert.deepEqual(p.state.coffer.ranks.slice(0,4),coffer.ranks)
    if (!count) {
      assert.equal(p.equipArtifact(1),false)
      assert.equal(artifactChanges(p.state.coffer,level,0),undefined)
      assert.equal(p.bonuses().damage,0)
    }
  }
})

test('tempering reports real slot-one growth through a rounded stat plateau and the Legendary threshold', () => {
  const p = new Progression({hero:{level:14}, coffer:{
    ranks: Array.from({length:18},(_,i) => i===10 ? 13 : 1), equipped:[0,1,2,3],
  }})
  const box = p.state.coffer
  const before = JSON.stringify(box)
  const gain = temperPreview(box,10,14)!
  assert.match(gain,/In slot 1 · \d+ → \d+% power/)
  assert.doesNotMatch(gain,/attack rate|damage|charged/)
  assert.equal(temperPreview(box,10,14,2), gain)
  assert.notEqual(temperPreview(box,10,14,1), gain, 'outgoing family member removes the triple multiplier')
  assert.equal(temperPreview(box,10,1),undefined)
  assert.equal(JSON.stringify(box),before)
  assert.match(temperPreview({...box, ranks:[16]},0,14)!,/Start charged/)
  assert.equal(temperPreview({...box, ranks:[24]},0,14),undefined)
})
