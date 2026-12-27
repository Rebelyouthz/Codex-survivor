import assert from 'node:assert/strict'
import test from 'node:test'
import { PLOTS, doorstep, keepOut, SPAWN, RELIQUARY_SPOT, SKILL_SPOT, WEST_GATE, TRADE_POST, campApproach, CAMP_PATHS } from '../src/campLayout.ts'
import { pathDistance } from '../src/routeView.ts'
import { bridgeHeight } from '../src/campBrook.ts'
import { sites } from '../src/field.ts'
import { GEAR, weaponBonuses } from '../src/equipment.ts'
import { Progression, LEVELS_PER_TIER } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'

test('rotated foundations stay separate and every interaction sits in front of its own building', () => {
  const names = Object.keys(PLOTS) as (keyof typeof PLOTS)[]
  for (const name of names) {
    const [x, z] = doorstep(name)
    const plot = PLOTS[name]
    const c = Math.cos(plot.angle), s = Math.sin(plot.angle)
    assert.ok(Math.abs((x - plot.x) * c + (z - plot.z) * s) < 1e-8, name)
    assert.ok(Math.abs((z - plot.z) * c - (x - plot.x) * s - plot.depth / 2 - 0.95) < 1e-8, name)
    assert.deepEqual(sites[name], [x, z])
    for (const other of names) {
      if (other === name) continue
      const o = PLOTS[other]
      // Two oriented boxes are disjoint if their projections separate on any face normal.
      const separate = [plot.angle, o.angle].some(angle => [angle, angle + Math.PI / 2].some(axis => {
        const extent = (p: typeof plot) =>
          (Math.abs(Math.cos(axis - p.angle)) * p.width + Math.abs(Math.sin(axis - p.angle)) * p.depth) / 2
        const space = (plot.x - o.x) * Math.cos(axis) + (plot.z - o.z) * Math.sin(axis)
        return Math.abs(space) > extent(plot) + extent(o)
      }))
      assert.ok(separate, name + ' and ' + other)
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

test('all twelve sites are reachable from spawn on a 10 cm grid in every construction phase', () => {
  for (const stage of [0, 1, 2, 3, 4]) {
    const seen = new Set<number>()
    const fringe = [[Math.round(SPAWN.x * 10), Math.round(SPAWN.y * 10)]]
    const key = (x: number, y: number) => x + 240 * y
    while (fringe.length) {
      const [x, y] = fringe.pop()!
      if (Math.hypot(x, y) > 115 || seen.has(key(x, y))) continue
      const probe = { x: x / 10, y: y / 10 }
      keepOut(probe, () => stage)
      if (probe.x !== x / 10 || probe.y !== y / 10) continue
      seen.add(key(x, y))
      fringe.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
    const doors = [
      ...Object.keys(PLOTS).map((name) => doorstep(name as keyof typeof PLOTS)),
      doorstep('hearth'),
      [RELIQUARY_SPOT.x, RELIQUARY_SPOT.y],
      [SKILL_SPOT.x, SKILL_SPOT.y],
      [WEST_GATE.x, WEST_GATE.y],
    ]
    for (const [x, y] of doors) assert.ok(seen.has(key(Math.round(x * 10), Math.round(y * 10))), [stage, x, y].join(','))
  }
})

test('the 13 surveyed paths stay on worn ground and clear the water and buildings at every stage', () => {
  assert.equal(CAMP_PATHS.length, 13)
  for (const [index, path] of CAMP_PATHS.entries()) {
    let length = 0
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1], [c, d] = path[i]
      length += Math.hypot(c - a, d - b)
      let height = bridgeHeight(a, b)
      for (let n = 0; n <= 200; n++) {
        const x = a + (c - a) * n / 200, y = b + (d - b) * n / 200
        assert.ok(pathDistance(x, y, true) < 1e-8)
        const next = bridgeHeight(x, y)
        assert.ok(Math.abs(next - height) < 0.02)
        height = next
        for (let stage = 0; stage <= 4; stage++) {
          const p = { x, y }
          keepOut(p, () => stage)
          assert.ok(Math.hypot(p.x - x, p.y - y) < 1e-8, [index, stage, x, y].join(','))
        }
      }
    }
    if (index === 0) assert.ok(Math.abs(length - 8.637) < 0.001)
  }
})

test('following the map turns connects all village doors, the bridge and the merchant road', () => {
  const points = [SPAWN, TRADE_POST, SKILL_SPOT, RELIQUARY_SPOT, ...Object.values(sites).map(([x, y]) => ({ x, y }))]
  for (const start of points) for (const goal of points) {
    const p = { ...start }
    for (let i = 0; i < 900 && Math.hypot(p.x - goal.x, p.y - goal.y) > 0.06; i++) {
      const turn = campApproach(p, goal)
      const dir = Math.atan2(turn.y - p.y, turn.x - p.x)
      p.x += Math.cos(dir) * 0.05
      p.y += Math.sin(dir) * 0.05
      keepOut(p, () => 4)
    }
    assert.ok(Math.hypot(p.x - goal.x, p.y - goal.y) <= 0.06, JSON.stringify({ start, goal, p }))
  }
})

import { CampBearing } from '../src/campBearing.ts'

test('a walking player following the damped arrow reaches every door with full house collisions', () => {
  const points = [SPAWN, TRADE_POST, SKILL_SPOT, RELIQUARY_SPOT, ...Object.values(sites).map(([x, y]) => ({ x, y }))]
  for (const start of points) for (const goal of points) {
    const bearing = new CampBearing()
    const p = { ...start }
    for (let i = 0; i < 850 && Math.hypot(p.x - goal.x, p.y - goal.y) > 0.75; i++) {
      const angle = bearing.steer(p, goal, 1 / 60)
      p.x += Math.sin(angle) * 0.07
      p.y -= Math.cos(angle) * 0.07
      keepOut(p, () => 4)
    }
    assert.ok(Math.hypot(p.x - goal.x, p.y - goal.y) <= 0.75, JSON.stringify({ start, goal, p }))
  }
})

test('tiny position changes around a metre boundary do not flash between readings', () => {
  const bearing = new CampBearing()
  const home = { x: 0, y: 0 }
  const p = { x: 5.49, y: 0 }
  bearing.steer(p, home, 1 / 60)
  assert.equal(bearing.range(p, home), 5)
  p.x = 5.51
  assert.equal(bearing.range(p, home), 5)
  p.x = 5.7
  assert.equal(bearing.range(p, home), 6)
})
