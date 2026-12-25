import assert from 'node:assert/strict'
import test from 'node:test'
import { PLOTS, doorstep, keepOut, SPAWN, RELIQUARY_SPOT } from '../src/campLayout.ts'
import { sites } from '../src/field.ts'
import { GEAR, weaponBonuses } from '../src/equipment.ts'
import { Progression, LEVELS_PER_TIER } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'

test('the houses ring the fire with their doors turned to it, and no two overlap', () => {
  const names = Object.keys(PLOTS) as (keyof typeof PLOTS)[]
  for (const name of names) {
    const [x, z] = doorstep(name)
    const plot = PLOTS[name]
    // The doorstep lies between the house and the fire.
    assert.ok(Math.hypot(x, z) < Math.hypot(plot.x, plot.z), name)
    assert.deepEqual(sites[name], [x, z])
    for (const other of names) {
      if (other === name) continue
      const o = PLOTS[other]
      const reach = Math.hypot(plot.width, plot.depth) / 2 + Math.hypot(o.width, o.depth) / 2
      assert.ok(Math.hypot(plot.x - o.x, plot.z - o.z) > reach * 0.85, name + ' and ' + other)
    }
  }
  assert.deepEqual(sites.hearth, doorstep('hearth'))
})

test('Liv is pushed out of built houses and the fire, but every doorstep stays free', () => {
  const all = () => 3
  for (const name of Object.keys(PLOTS) as (keyof typeof PLOTS)[]) {
    const plot = PLOTS[name]
    const p = { x: plot.x, y: plot.z }
    keepOut(p, all)
    assert.ok(Math.hypot(p.x - plot.x, p.y - plot.z) > Math.min(plot.width, plot.depth) / 2, name)
    const [x, y] = doorstep(name)
    const step = { x, y }
    keepOut(step, all)
    assert.deepEqual(step, { x, y }, name + ' doorstep')
    // Unbuilt plots do not block.
    const free = { x: plot.x, y: plot.z }
    keepOut(free, () => 0)
    assert.deepEqual(free, { x: plot.x, y: plot.z })
  }
  const fire = { x: 0.2, y: 0.1 }
  keepOut(fire, all)
  assert.ok(Math.hypot(fire.x, fire.y) >= 1.249)
})

test('bare gear starts modest and every upgrade, rarity and part counts for more', () => {
  assert.equal(weaponBonuses([]).damage, GEAR.base)
  assert.ok(GEAR.base < 1)
  const item = { id: 'g', kind: 'pistol' as const, level: 1, tier: 1, rarity: 'Common' as const, mods: {} }
  const levelled = { ...item, level: 4 }
  assert.ok(Math.abs(weaponBonuses([levelled], levelled).damage - (GEAR.base + 3 * GEAR.level)) < 1e-9)
  const part = { id: 'b', kind: 'barrel' as const, level: 1, tier: 1, rarity: 'Rare' as const, mods: {} }
  const modded = { ...item, mods: { barrel: 'b' } }
  const gain = weaponBonuses([modded, part], modded).damage - weaponBonuses([item], item).damage
  assert.ok(gain >= GEAR.edge + GEAR.piece, 'a fitted barrel adds at least ' + (GEAR.edge + GEAR.piece))
  assert.equal(LEVELS_PER_TIER, 4)
  // Each tier now holds four forge levels before it can ascend.
  const p = new Progression({
    workshop: { parts: 100, sorties: 12 },
    buildings: { forge: 4 },
    resources: { scrap: 999 },
    inventory: { items: [item], equipped: { ranged: 'g' } },
  } as never)
  let ups = 0
  while (p.upgradeItem('g')) ups++
  assert.equal(ups, LEVELS_PER_TIER - 1)
  assert.equal(p.state.inventory.items.find((i) => i.id === 'g')?.level, LEVELS_PER_TIER)
})

test('the reward screen reports level-ups, implants, fitted parts and unlocked cards', () => {
  const before = new Progression({ blueprints: ['pistol'] }).state
  const item = { id: 'g', kind: 'pistol' as const, level: 1, tier: 1, rarity: 'Common' as const, mods: {} }
  const part = { id: 'b', kind: 'barrel' as const, level: 1, tier: 1, rarity: 'Rare' as const, mods: {} }
  const start = { ...before, inventory: { ...before.inventory, items: [item, part] } }
  const after = structuredClone(start)
  after.hero.level = start.hero.level + 1
  after.hero.implants = ['hydraulic-legs']
  after.inventory.items[0]!.mods = { barrel: 'b' }
  after.blueprints = [...start.blueprints, 'smg']
  const labels = rewardsSince(start, after).map((r) => r.label)
  assert.ok(labels.includes('Profile level ' + after.hero.level), labels.join())
  assert.ok(labels.includes('Hydraulic Legs'))
  assert.ok(labels.some((l) => l.endsWith(' fitted')))
  assert.ok(labels.some((l) => l.endsWith('card unlocked')))
  assert.deepEqual(rewardsSince(start, structuredClone(start)), [])
})

test('every house and the Reliquary can be reached from the capsule before and after construction', () => {
  for (const stage of [0, 1, 4]) {
    const seen = new Set<number>()
    const fringe = [[Math.round(SPAWN.x * 4), Math.round(SPAWN.y * 4)]]
    const key = (x: number, y: number) => x + 120 * y
    while (fringe.length) {
      const [x, y] = fringe.pop()!
      if (Math.hypot(x, y) > 46 || seen.has(key(x, y))) continue
      const probe = { x: x / 4, y: y / 4 }
      keepOut(probe, () => stage)
      if (probe.x !== x / 4 || probe.y !== y / 4) continue
      seen.add(key(x, y))
      fringe.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
    const doors = [
      ...Object.keys(PLOTS).map((name) => doorstep(name as keyof typeof PLOTS)),
      doorstep('hearth'),
      [RELIQUARY_SPOT.x, RELIQUARY_SPOT.y],
    ]
    for (const [x, y] of doors) assert.ok(seen.has(key(Math.round(x * 4), Math.round(y * 4))), [stage, x, y].join(','))
  }
})
