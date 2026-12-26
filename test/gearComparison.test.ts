import { test } from 'node:test'
import assert from 'node:assert/strict'
import { directory } from '../src/directory.ts'
import { compareGear, comparisonTarget, guardPreview } from '../src/gearComparison.ts'
import { heroKit, standing } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { fitCost } from '../src/partsBoard.ts'
import { Progression } from '../src/progression.ts'

const buildings = { hearth: 5, home: 5, forge: 5, stash: 5 }
const gear = (extra = false) => new Progression({
  buildings,
  inventory: {
    items: [
      { kind: 'armor', id: 'vest', rarity: 'Rare', level: 2, runeId: extra ? 'fire' : undefined },
      { kind: 'mantle', id: 'kite', rarity: 'Legendary' },
      { kind: 'sabatons', id: 'boots' },
      { kind: 'ember-rune', id: 'fire' },
    ],
    equipped: { armor: 'vest', boots: extra ? 'boots' : undefined },
  },
})
const advice = (game: Progression) => directory(game).find(row => row.site === 'stash')?.waiting

test('camp leads to a specific trade-off and preview leaves the profile untouched', () => {
  const game = new Progression(gear().state, () => assert.fail('preview saved'))
  const before = game.state
  assert.equal(advice(game), 'Compare gear')
  const id = comparisonTarget(game.state)!.id
  assert.equal(id, 'kite')
  const result = compareGear(game, id)!
  assert.equal(result.old!.id, 'vest')
  assert.deepEqual(result.rows, [
    { label: 'Max HP', from: '153', to: '136', delta: '−17', better: false },
    { label: 'Speed', from: '5.20', to: '5.44', delta: '+0.24 m/s', better: true },
  ])
  assert.deepEqual(result.notes, ['No set bonus or rune changes.'])
  assert.equal(compareGear(game, 'vest'), undefined)
  assert.equal(compareGear(game, 'fire'), undefined)
  assert.equal(compareGear(game, 'missing'), undefined)
  assert.equal(game.state, before)
})

test('losing Bastion and the rune costs 43 HP and leaves the rune on the vest', () => {
  const game = gear(true)
  const result = compareGear(game, 'kite')!
  assert.deepEqual(result.rows[0], { label: 'Max HP', from: '179', to: '136', delta: '−43', better: false })
  assert.match(result.notes.join(' '), /Lose Bastion ×2.*Ember Rune stays on Protective Vest/)
  assert.equal(game.state.inventory.equipped.armor, 'vest')
  assert.ok(game.equip('kite'))
  assert.equal(standing(game).health, 136)
  assert.equal(advice(game), undefined)
  assert.equal(game.state.inventory.items.find(i => i.id === 'vest')!.runeId, 'fire')
  assert.equal(game.state.inventory.items.find(i => i.id === 'kite')!.runeId, undefined)
  const back = compareGear(game, 'vest')!
  assert.match(back.notes.join(' '), /Gain Bastion ×2.*Ember Rune fitted to Protective Vest/)
  assert.equal(back.rows[0].delta, '+43')
})

test('current provisions, gems and the speed curve match a paid expedition without spending at preview', () => {
  const state = structuredClone(gear().state)
  state.inventory.items.find(i => i.id === 'vest')!.socket = 0
  state.hero.attributes.agility = 10
  Object.assign(state.resources, { wood: 18, essence: 6, scrap: 30 })
  const game = new Progression(state)
  assert.ok(game.pack('broth') && game.pack('grease'))
  const snapshot = game.state
  const result = compareGear(game, 'kite')!
  assert.equal(game.state, snapshot)
  assert.match(result.notes.join(' '), /Sunstone.*Marrow broth.*Boot grease/)
  assert.equal(result.rows[0].delta, '−23')
  assert.notEqual(result.rows[1].delta, '+0.24 m/s')
  assert.ok(game.equip('kite'))
  const run = new CombatSim({ ...heroKit(game, 'standard', game.shoulder()), seed: 1 })
  assert.equal(result.rows[0].to, String(run.player.maxHealth))
  assert.equal(result.rows[1].to, run.standing.speed.toFixed(2))
})

test('guard cost follows the incoming part and health follows the occupied socket', () => {
  const game = new Progression({
    buildings, workshop: { couplings: 3 },
    inventory: {
      items: [
        { kind: 'katana', id: 'katana' },
        { kind: 'guard', id: 'plain' },
        { kind: 'guard', id: 'rare', rarity: 'Rare' },
        { kind: 'katana', id: 'bare', rarity: 'Epic' },
      ],
      equipped: { melee: 'katana' },
    },
  })
  for (const [id, cost, expected] of [['plain', 1, 'Max HP 113 → 129 (+16)'], ['rare', 2, 'Max HP 129 → 129 (0)']] as const) {
    const before = game.state
    const base = before.inventory.items.find(i => i.id === 'katana')!
    assert.equal(fitCost(before.inventory.items.find(i => i.id === id)!), cost)
    assert.equal(guardPreview(game, base, { ...base, mods: { guard: id } }), expected)
    assert.equal(game.state, before)
    assert.ok(game.attachMod(base.id, 'guard', id))
    assert.equal(game.state.workshop.couplings, before.workshop.couplings - cost)
    assert.equal(standing(game).health, 129)
  }
  const swap = compareGear(game, 'bare')!
  assert.equal(swap.rows[0].delta, '−16')
  assert.equal(swap.rows.find(row => row.label === 'Blade strike')!.from, standing(game).hit('katana').toFixed(1))
})

test('conditional set effects appear even when there is no flat stat for them', () => {
  const game = new Progression({
    buildings,
    inventory: {
      items: ['armor', 'greaves', 'sabatons', 'seal', 'bands', 'studs', 'mantle'].map(kind => ({ id: kind, kind })),
      equipped: { armor: 'armor', trousers: 'greaves', boots: 'sabatons', amulet: 'seal', rings: 'bands', earrings: 'studs' },
    },
  })
  const result = compareGear(game, 'mantle')!
  assert.match(result.notes.join(' '), /Lose Bastion ×6.*Parry/)
  assert.doesNotMatch(result.notes.join(' '), /Bastion ×[24]/)
})

test('an unaffordable provision stays out of both columns', () => {
  const state = structuredClone(gear().state)
  state.workshop.packed = ['broth']
  state.resources.essence = 0
  const result = compareGear(new Progression(state), 'kite')!
  assert.equal(result.rows[0].from, '153')
  assert.equal(result.rows[0].to, '136')
  assert.doesNotMatch(result.notes.join(' '), /Packed/)
})
