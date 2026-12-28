import test from 'node:test'
import assert from 'node:assert/strict'
import { MODEL, modelIds, traits } from '../src/makers.ts'
import { ITEMS, Progression, type ItemKind } from '../src/progression.ts'
import { FIELD_PARTS, fieldPart } from '../src/spoils.ts'
import { pattern, nextPart } from '../src/workshop.ts'
import { sources, trialFit, sockets } from '../src/partsBoard.ts'
import { weaponBonuses, GEAR } from '../src/equipment.ts'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'

function profile(sorties: number) {
  return new Progression({
    buildings: { forge: 4, stash: 3, shop: 3 },
    workshop: { parts: 99, alloy: 99, couplings: 99, sorties },
    resources: { scrap: 99, essence: 99, ore: 99 },
    inventory: {
      items: [{ id: 'p', kind: 'pistol' }],
      equipped: { ranged: 'p' },
    },
  })
}
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, a + ' expected ' + b)

test('three foundries supply distinct models through Forge, caravan, field and existing sockets', () => {
  const effects = new Set<string>()
  for (const id of modelIds) {
    const m = MODEL[id]
    assert.equal(ITEMS[id].slot, m.slot)
    assert.ok(FIELD_PARTS.includes(id))
    const game = profile(m.marks)
    assert.equal(pattern(profile(m.marks - 1).state, id).known, false)
    assert.equal(pattern(game.state, id).material, 'alloy')
    assert.ok(game.forge(id))
    assert.equal(game.state.workshop.alloy, 98)
    assert.ok(game.reservePart(id))
    assert.equal(nextPart(new Progression(game.state).state.workshop).id, id)
    const { items } = game.state.inventory
    const base = items[0], mod = items.at(-1)!
    const rail = sockets(base).find(s => s.slot === m.slot)!
    assert.equal(rail.options.length, 6)
    for (const other of modelIds.filter(k => MODEL[k].slot === m.slot)) assert.ok(rail.options.includes(other))
    assert.ok(rail.options.includes(id))
    assert.ok(traits(id, GEAR.edge).includes('%'))
    const trial = trialFit(items, base, id, mod)!
    const preview = weaponBonuses(trial.pool, trial.next)
    assert.ok(game.attachMod(base.id, m.slot, mod.id))
    const loaded = new Progression(game.state)
    const kit = heroKit(loaded)
    assert.deepEqual(kit.bonuses.pistol, preview)
    near(preview.precision, 1 + m.spread / 100)
    near(preview.speed, 1 + m.rate / 100)
    near(preview.damage, (GEAR.base + GEAR.piece + (m.slot === 'barrel' ? GEAR.edge : 0)) * (1 + m.hit / 100))
    const sim = new CombatSim({ ...kit, expedition: false, primary: 'pistol', seed: 321 })
    assert.equal(sim.player.maxMagazine, WEAPON_SPECS.pistol.magazine + m.capacity)
    effects.add(JSON.stringify(preview))
  }
  assert.equal(effects.size, 15)
})

test('one seeded roll still allocates exactly one eighth of field drops per rail', () => {
  const counts = new Map<string, number>(), models = new Set<ItemKind>()
  for (let n = 0; n < 3200; n++) {
    const id = fieldPart(n / 3200)
    models.add(id)
    const slot = ITEMS[id].slot
    counts.set(slot, (counts.get(slot) ?? 0) + 1)
  }
  assert.deepEqual(models, new Set(FIELD_PARTS))
  assert.deepEqual([...counts.values()], Array(8).fill(400))
})

test('merchant preview preserves unrelated parts and tuning, handles old save ids and actual Index Feed capacity', () => {
  const game = new Progression({
    buildings: { forge: 4 },
    workshop: { couplings: 10 },
    paths: { dies: 7 },
    inventory: { items: [
      { id: 'p', kind: 'pistol', mods: { sight: 'preview', magazine: 'm' }, patterns: { sight: true, magazine: true } },
      { id: 'preview', kind: 'optic' }, { id: 'm', kind: 'mork-drum' },
    ], equipped: { ranged: 'p' } },
  })
  const before = structuredClone(game.state)
  const { items } = game.state.inventory
  const p = items[0]
  assert.equal(weaponBonuses(items, p).magazine, 11 - Math.round((12 + 11) * .1))
  const preview = trialFit(items, p, 'svale-spring')!
  assert.ok(preview.reset)
  assert.deepEqual(preview.next.patterns, { sight: true })
  const stats = weaponBonuses(preview.pool, preview.next)
  assert.equal(stats.magazine, 2)
  near(stats.precision, GEAR.sight)
  near(stats.damage, GEAR.base + 2 * GEAR.piece)
  assert.deepEqual(before, game.state)
})

test('copies rank by availability then rarity and level, and different brands cannot meld', () => {
  const game = profile(9)
  const base = game.state.inventory.items[0].id
  for (const id of ['mork-drum', 'mork-drum', 'lind-stack', 'mork-drum'] as const) assert.ok(game.forge(id))
  const [a, b, other, c] = game.state.inventory.items.slice(-4)
  assert.ok(game.attachMod(base, 'magazine', a.id))
  assert.ok(game.upgradeItem(c.id))
  assert.deepEqual(sources(game.state, 'mork-drum').copies.map(o => o.item.id), [c.id, b.id, a.id])
  assert.equal(game.mergeItems(a.id, b.id, other.id), false)
  const start = heroKit(game).bonuses.pistol!
  assert.ok(game.mergeItems(a.id, b.id, c.id))
  const after = heroKit(new Progression(game.state)).bonuses.pistol!
  assert.ok(after.damage > start.damage)
  assert.equal(after.speed, start.speed)
  assert.equal(after.magazine, start.magazine)
})

test('all fifteen attachments use the matching 3D assembly in combat and inspection without changing the source model', async () => {
  const { buildGun } = await import('../src/gunModels.ts')
  const { addSockets, displayModel, fit } = await import('../src/inspect.ts')
  const { gunProfiles } = await import('../src/gunProfiles.ts')
  for (const id of ['pistol', 'rifle'] as const) {
    const { length, width } = gunProfiles[id]
    const gun = buildGun(id, length, width)
    addSockets(gun.model, id, length, gun.magazine)
    const game = profile(9)
    const base = game.state.inventory.items[0]
    for (const key of modelIds) {
      const rail = MODEL[key].slot
      const { next, pool } = trialFit([base], base, key)!
      const preview = displayModel(gun.model, next, undefined, pool)
      const socket = 'fitting-' + rail
      const assembly = preview.getObjectByName(socket)!.children[0]
      assert.equal(assembly.name, 'part-' + key)
      if (id === 'rifle') assert.equal(preview.getObjectByName('factory-scope')!.visible, rail !== 'sight')
      assert.ok(assembly.children.length <= 4)
      assert.notEqual(gun.model.getObjectByName(socket)!.children[0].name, assembly.name)
      fit(gun.model, next, undefined, pool)
      assert.equal(gun.model.getObjectByName(socket)!.children[0].name, assembly.name)
      fit(gun.model, { ...base, mods: { [rail]: 'old' } })
      assert.equal(gun.model.getObjectByName(socket)!.children[0].name, 'part-' + rail)
    }
  }
})
