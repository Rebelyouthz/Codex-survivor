import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campFinds, campSpent, CAMP_GROUND } from '../src/campFinds.ts'
import { CombatSim } from '../src/combat.ts'
import { campGoal, deposits, FieldWork, isResource } from '../src/field.ts'
import { GOODS, pieces, TOUGH, type Good } from '../src/goods.ts'
import { heroKit } from '../src/heroKit.ts'
import { BUILDINGS, Progression } from '../src/progression.ts'
import { PROVISION_IDS, PROVISIONS } from '../src/provisions.ts'
import { lootIcon } from '../src/rewards.ts'
import { LANDING } from '../src/timber.ts'
import { phases } from '../src/workshop.ts'

const still = { moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }
const night = (kills = 40) => ({
  outcome: 'death' as const,
  xp: 10,
  run: { time: 90, kills, score: 100, depth: 1, level: 5, mode: 'map1' as const },
})

test('on a map every deposit breaks under fire and throws its worth on the ground, once', () => {
  const field = new FieldWork(false, 1)
  const got: Partial<Record<Good, number>> = {}
  field.spill = (kind, amount) => (got[kind] = (got[kind] ?? 0) + amount)
  const due: Partial<Record<Good, number>> = {}
  for (const n of field.nodes) {
    assert.ok(isResource(n))
    due[n.kind] = (due[n.kind] ?? 0) + deposits[n.kind].amount
    let blows = 0
    while (field.strike(n, 1, 0, 1) !== 'broken') assert.ok(++blows < 20)
    assert.equal(blows + 1, TOUGH[n.kind])
    assert.equal(field.strike(n, 1, 0, 1), undefined)
  }
  // The pines pay when they land, not before.
  assert.equal(got.wood, undefined)
  let landed = 0
  for (let i = 0; i < 90; i++) field.advanceTimber(1 / 60, () => landed++)
  assert.ok(LANDING < 1.5 && landed > 0)
  assert.deepEqual(got, due)
  for (let i = 0; i < 300; i++) field.advanceTimber(1 / 60, () => landed++)
  assert.deepEqual(got, due)
})

test('a cut takes what stands before the blade and leaves what stands behind', () => {
  const field = new FieldWork(false, 1)
  const spilt: string[] = []
  field.spill = (kind) => spilt.push(kind)
  const stone = field.nodes.find((n) => n.kind === 'stone')!
  const swing = (aim: number) => {
    for (let i = 0; i < 8; i++) field.sweep(stone.x - 1.5, stone.y, 2, aim, 0, 0.3, 2, () => {})
  }
  swing(-1)
  assert.deepEqual(spilt, [])
  swing(1)
  assert.deepEqual(spilt, ['stone'])
})

test('the axe breaks things on a map too, and nothing is written to the save before the run is over', () => {
  const field = new FieldWork(false, 1)
  let writes = 0
  const stock = new Progression({}, () => writes++)
  const spilt: Good[] = []
  field.spill = (kind) => spilt.push(kind)
  for (const kind of ['stone', 'wood'] as const) {
    const n = field.nodes.find((node) => node.kind === kind)!
    for (let i = 0; i < 200; i++) {
      field.work(n, n, 1 / 60, stock)
      field.advanceTimber(1 / 60, () => {})
    }
  }
  assert.deepEqual(spilt, ['stone', 'wood', 'wood', 'wood'])
  assert.equal(writes, 0)
})

test('what is spilt is picked up whole, whatever the pieces', () => {
  for (const amount of [1, 2, 3, 5, 6, 9]) {
    const sim = new CombatSim({ seed: 3 })
    sim.spill('stone', amount, 0.2, 0.1)
    assert.equal(sim.pickups.filter((p) => p.active && p.kind === 'stone').length, pieces(amount))
    for (let i = 0; i < 180; i++) sim.step(still)
    assert.equal(sim.securedLoot.stone, amount)
  }
})

test('after the first night the camp holds enough for two houses, and later only a handful', () => {
  const worth = (sorties: number) => {
    const sum: Partial<Record<Good, number>> = {}
    for (const key of campFinds(sorties)) {
      const kind = key.split(':')[0] as Good
      sum[kind] = (sum[kind] ?? 0) + deposits[kind].amount
    }
    return sum
  }
  const cost: Partial<Record<Good, number>> = {}
  for (const id of phases[0]!)
    for (const step of BUILDINGS[id].phases)
      for (const [good, n] of Object.entries(step.cost) as [Good, number][]) cost[good] = (cost[good] ?? 0) + n
  for (const [good, need] of Object.entries(cost) as [Good, number][]) assert.ok(worth(1)[good]! >= need, good)
  for (let sorties = 2; sorties < 30; sorties++) {
    const finds = campFinds(sorties)
    assert.ok(finds.length <= 4 && new Set(finds).size === finds.length)
    assert.equal(finds.length + campSpent(sorties).length, CAMP_GROUND.length)
    assert.notDeepEqual(finds, campFinds(sorties + 1))
  }
})

test('a real expedition turns the camp over; the guide then sends her out for what is missing', () => {
  const game = new Progression()
  game.finishRun(night())
  assert.equal(game.state.workshop.sorties, 1)
  game.finishRun(night())
  const camp = new FieldWork(true, 0, game.state.depleted)
  assert.equal(camp.nodes.filter((n) => isResource(n) && !n.cooldown).length, campFinds(2).length)
  for (const n of camp.nodes) if (n.kind === 'stone') n.cooldown = Infinity
  const goal = campGoal(new Progression({ buildings: { hearth: 1 } }), camp, { x: 0, y: 0 })
  assert.equal(goal.chapter, 'NEXT EXPEDITION')
  assert.match(goal.title, /bring home 3 more stone/)
})

test('two provisions at most, paid for as she leaves, and only if she can', () => {
  const game = new Progression({
    buildings: { home: 4 },
    resources: { wood: 26, stone: 22, ore: 9, scrap: 70, essence: 12 },
  })
  assert.ok(!new Progression({ resources: { wood: 99, essence: 99 } }).pack('broth'))
  assert.ok(game.pack('broth'))
  assert.ok(game.pack('edge'))
  assert.ok(game.pack('grease'))
  assert.deepEqual(game.state.workshop.packed, ['edge', 'grease'])
  assert.ok(game.pack('edge'))
  assert.deepEqual(game.state.workshop.packed, ['grease'])
  assert.ok(!game.pack('clover'))
  assert.equal(game.state.resources.wood, 26)
  const copy = new Progression(structuredClone(game.state) as object)
  assert.deepEqual(copy.state.workshop.packed, ['grease'])
  assert.deepEqual(copy.shoulder(), ['grease'])
  assert.equal(copy.state.resources.wood, 18)
  assert.equal(copy.state.resources.scrap, 40)
  assert.deepEqual(copy.shoulder(), ['grease'])
  assert.deepEqual(copy.shoulder(), [])
  assert.equal(copy.state.resources.scrap, 10)
})

test('every provision does what it says, and has a picture', () => {
  const game = new Progression({ buildings: { home: 4 } })
  const bare = heroKit(game)
  assert.equal(new Set(PROVISION_IDS.map((id) => lootIcon(id))).size, PROVISION_IDS.length)
  for (const id of PROVISION_IDS) {
    const kit = heroKit(game, 'standard', [id])
    const p = PROVISIONS[id]
    assert.equal(kit.maxHealth - bare.maxHealth, p.health ?? 0)
    assert.equal(kit.luck - bare.luck, p.luck ?? 0)
    assert.ok(Math.abs(kit.moveSpeed - bare.moveSpeed - (p.speed ?? 0)) < 1e-9)
    assert.ok(Math.abs(kit.attackSpeed - bare.attackSpeed - (p.rate ?? 0)) < 1e-9)
    assert.ok(Math.abs(kit.bonuses.katana.damage / bare.bonuses.katana.damage - 1 - (p.blade ?? 0)) < 1e-9)
    assert.equal(new CombatSim(kit).rerolls - new CombatSim(bare).rerolls, p.rerolls ?? 0)
    assert.ok(Object.keys(p.cost).every((good) => GOODS.includes(good as Good)))
  }
})
