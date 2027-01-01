import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type WeaponId } from '../src/combat.ts'
import { schoolIds } from '../src/discipline.ts'
import { heroKit } from '../src/heroKit.ts'
import { knowsManual, previewOpening, weapons } from '../src/manualLoadout.ts'
import { CHALLENGES, Progression } from '../src/progression.ts'

const buildings = { home: 4, hearth: 3, forge: 4 }
const inventory = (id = 'pistol') => ({
  items: [{ id: 'm', kind: id, level: 1, tier: 1, mods: {} }], equipped: { ranged: 'm' },
})
const stock = {
  buildings, version: 2, veteranControls: false, inventory: inventory(),
  hero: { skills: ['harness', 'keen'] }, blueprints: Object.keys(weapons),
  vault: schoolIds.map(id => ({ id, rarity: 'Common' })),
  ledger: { claimed: CHALLENGES.filter(goal => goal.prize.kind === 'arm').map(goal => goal.id) },
}
function hand(p: Progression, seed = 99, ban?: string) {
  const sim = new CombatSim({ ...heroKit(p), seed, expedition: true, stage: 1, route: true })
  sim.level = 2
  if (ban) sim['banished'].add(ban)
  sim['drawCards']()
  return sim
}
const ids = (s: CombatSim) => s.cardChoices.map(card => card.id)

test('each of the 42 unlocked schools can open on a real restored deck, without equipping or adding a choice', () => {
  const p = new Progression(stock)
  const normal = hand(p)
  for (const id of schoolIds) {
    assert.equal(knowsManual(p.state, id), true, id)
    assert.equal(previewOpening(p.state, id).reason, '', id)
    assert.ok(p.chooseOpener(id, p.state.disciplines.opener), id)
    const restored = new Progression(p.state)
    assert.equal(restored.state.disciplines.opener, id)
    for (const seed of [99, 107, 181]) {
      const offer = hand(restored, seed)
      assert.ok(ids(offer).includes(id), id)
      assert.equal(new Set(ids(offer)).size, normal.cardChoices.length, id)
      assert.deepEqual(offer.loadout, normal.loadout, id)
    }
  }
})

test('the Forge never treats practice as an unlock or makes a banned card reappear', () => {
  const p = new Progression({ buildings, disciplines: { opener: 'viper', weapons: { viper: { practice: 6 } } } })
  assert.equal(p.state.disciplines.opener, undefined)
  assert.equal(p.chooseOpener('cindermaw'), false)
  assert.equal(p.chooseOpener('viper'), false)
  assert.equal(p.chooseOpener('constructor' as WeaponId), false)
  assert.equal(p.chooseOpener('katana'), false)
  assert.match(previewOpening(p.state, 'katana').reason, /Moon Edge/)
  assert.equal(new Progression().chooseOpener('harpoon'), false)
  const arms = new Progression(stock)
  assert.ok(arms.chooseOpener('viper'))
  assert.ok(!ids(hand(arms, 7, 'viper')).includes('viper'))
})

test('the preview follows equipped holsters, the sidearm rule and open places, including legacy saves', () => {
  const solo = new Progression({ ...stock, inventory: undefined })
  assert.match(previewOpening(solo.state, 'katana').reason, /second/)
  const rifle = new Progression({ ...stock, inventory: inventory('rifle') })
  assert.match(previewOpening(rifle.state, 'pistol').reason, /pistol/)
  assert.ok(!ids(hand(rifle)).includes('pistol'))
  const book = { focus: 'viper', weapons: { viper: { practice: 28, learned: ['grip', 'link'] } } }
  const p = new Progression({ ...stock, disciplines: book })
  assert.equal(previewOpening(p.state, 'glassgun').conflict, 'viper')
  assert.equal(previewOpening(p.state, 'viper').conflict, undefined)
  assert.equal(previewOpening(p.state, 'pistol').conflict, undefined)
  assert.ok(p.chooseOpener('glassgun'))
  const full = new Progression({ ...p.state, hero: { skills: ['keen'] } })
  assert.equal(full.state.disciplines.opener, 'glassgun')
  assert.match(previewOpening(full.state, 'glassgun').reason, /manual slot/)
  assert.equal(ids(hand(full)).includes('glassgun'), false)
  const legacy = new Progression({ ...full.state, veteranControls: true })
  assert.equal(previewOpening(legacy.state, 'glassgun').reason, '')
  assert.ok(ids(hand(legacy)).includes('glassgun'))
  assert.ok(full.chooseOpener(null, 'glassgun'))
  assert.equal(full.state.disciplines.opener, undefined)
})

test('a stale action and a denied save both preserve the existing opener', () => {
  const p = new Progression(stock)
  assert.ok(p.chooseOpener('harpoon'))
  const before = p.state
  assert.ok(!p.chooseOpener(null, 'viper'))
  assert.ok(!p.chooseOpener('pistol'))
  assert.equal(p.state, before)
  const denied = new Progression(before, () => { throw new Error('quota') })
  assert.throws(() => denied.chooseOpener('pistol', 'harpoon'), /quota/)
  assert.equal(denied.state.disciplines.opener, 'harpoon')
})
