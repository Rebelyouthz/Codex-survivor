import assert from 'node:assert/strict'
import test from 'node:test'
import { directory } from '../src/directory.ts'
import { campGoal, costText, FieldWork } from '../src/field.ts'
import { BUILDINGS, Progression, type Building } from '../src/progression.ts'
import { itinerary } from '../src/workshop.ts'

const origin = { x: 0, y: 0 }
const entry = (game: Progression, site: Building) => directory(game).find((row) => row.site === site)!

test('choosing Cabin overrides the unclaimed Hearth reward through gathering and construction', () => {
  const game = new Progression({ buildings: { hearth: 3 } })
  const field = new FieldWork(true, 0, game.state.depleted)
  const target = () => campGoal(game, field, origin, 'home')
  const recommendation = () => campGoal(game, field, origin)
  assert.equal(recommendation().node?.kind, 'hearth')
  assert.equal(entry(game, 'home').state, 'gather')
  assert.match(entry(game, 'home').line, /Find materials.*0\/5 stone/)
  assert.doesNotMatch(entry(game, 'home').line, /Build now/)
  assert.match(target().chapter, /TRACKED.*CABIN/)
  const stone = target().node!
  assert.equal(stone.kind, 'stone')
  for (let i = 0; i < 20 && !stone.cooldown; i++) field.work(stone, stone, 0.09, game)
  assert.equal(entry(game, 'home').state, 'next')
  assert.match(entry(game, 'home').line, /Build now.*5\/5 stone/)
  const plot = target().node!
  assert.equal(plot.kind, 'home')
  assert.equal(costText(plot, game), '5/5 stone')
  assert.ok(field.canWork(plot, game))
  assert.equal(recommendation().claim, true)
  for (let i = 0; i < 20 && !plot.cooldown; i++) field.work(plot, plot, 0.09, game)
  assert.match(entry(game, 'home').line, /0\/8 wood/)
  assert.equal(target().node?.kind, 'wood')
  assert.equal(recommendation().claim, true)
})

test('a two-material phase uses live deposits first, then states the exact expedition shortfall', () => {
  const game = new Progression({ buildings: { hearth: 3, home: 2 }, resources: { wood: 6, scrap: 1 } })
  const field = new FieldWork(true)
  const target = () => campGoal(game, field, origin, 'home')
  assert.match(entry(game, 'home').line, /6\/8 wood.*1\/2 scrap/)
  const nearest = target().node!
  assert.equal(nearest.kind, 'wood')
  nearest.cooldown = Infinity
  assert.notEqual(target().node, nearest)
  for (const n of field.nodes) if (n.kind === 'wood') n.cooldown = Infinity
  assert.equal(target().node?.kind, 'scrap')
  assert.ok(game.gather('scrap', 1))
  assert.equal(target().chapter, 'NEXT EXPEDITION')
  assert.equal(target().node, undefined)
  assert.match(target().title, /bring home 2 more wood/)
  assert.ok(game.gather('wood', 2))
  assert.equal(target().node?.kind, 'home')
})

test('legacy camps can track every permitted plot and see the actual prerequisite at a blocked one', () => {
  const game = new Progression({
    buildings: { hearth: 3, forge: 1, shop: 1 },
    resources: { stone: 5, wood: 6 },
  })
  const field = new FieldWork(true)
  for (const site of ['home', 'forge'] as const) {
    assert.equal(entry(game, site).state, 'next')
    assert.equal(campGoal(game, field, origin, site).node?.kind, site)
    assert.ok(new Progression(game.state).build(site))
  }
  for (const site of ['stash', 'shop'] as const) {
    const row = entry(game, site)
    assert.equal(row.state, 'locked')
    assert.equal(row.line, site === 'stash' ? 'Build Cabin first' : 'Requires Gear & Inventory')
    const goal = campGoal(game, field, origin, site)
    assert.equal(goal.title, BUILDINGS.home.phases[0].label)
    assert.equal(goal.node?.kind, 'home')
    assert.equal(goal.project, 'home')
    assert.equal(goal.chapter, 'TRACKED · ' + BUILDINGS[site].label.toUpperCase())
    assert.ok(!game.build(site))
  }
})

test('the default arrow finds a permitted later phase before recommending deployment', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 4, forge: 1 },
    workshop: { chapter: 0, visited: ['hearth', 'home'] },
    claimed: ['hearth', 'home'],
    resources: { wood: 6 },
  })
  assert.equal(entry(game, 'stash').state, 'locked')
  assert.equal(campGoal(game, new FieldWork(true), origin).node?.kind, 'forge')
})

test('all phases agree with actual construction, including free phases and completion', () => {
  const field = new FieldWork(true)
  const complete = Object.fromEntries(itinerary.map((id) => [id, BUILDINGS[id].phases.length]))
  for (const site of itinerary) {
    const plot = field.nodes.find((node) => node.kind === site)!
    for (const [phase, { cost, label }] of BUILDINGS[site].phases.entries()) {
      const buildings = { ...complete, [site]: phase }
      const game = new Progression({ buildings, resources: cost, workshop: { chapter: 5 } })
      assert.equal(entry(game, site).state, 'next')
      assert.equal(campGoal(game, field, origin, site).node, plot)
      assert.equal(campGoal(game, field, origin, site).title, label)
      assert.ok(field.canWork(plot, game))
      assert.ok(game.build(site))
      if (game.buildInfo(site).completed) {
        assert.equal(entry(game, site).state, 'open')
        assert.deepEqual(campGoal(game, field, origin, site), campGoal(game, field, origin))
      }
      for (const [kind, quantity] of Object.entries(cost)) {
        const resources = { ...cost, [kind]: quantity - 1 }
        const short = new Progression({ buildings, resources, workshop: { chapter: 5 } })
        assert.equal(entry(short, site).state, 'gather')
        assert.equal(campGoal(short, field, origin, site).node?.kind, kind)
        assert.ok(!field.canWork(plot, short))
        assert.ok(!short.build(site))
      }
    }
  }
})

test('a project pins the exact find while walking, releases it on depletion and points back to the ring', () => {
  const stock = new Progression({ buildings: { hearth: 3, home: 2 }, resources: { scrap: 2 } })
  const field = new FieldWork(true)
  const first = campGoal(stock, field, origin, 'home')
  assert.equal(first.project, 'home')
  const other = field.nodes.find(n => n.kind === 'wood' && n !== first.node && !n.cooldown)!
  assert.equal(campGoal(stock, field, other, 'home').node, other)
  const pin = first.node!
  assert.equal(campGoal(stock, field, other, 'home', pin).node, pin)
  pin.cooldown = Infinity
  assert.equal(campGoal(stock, field, other, 'home', pin).node, other)
  stock.gather('wood', 8)
  const ring = campGoal(stock, field, other, 'home', other)
  assert.equal(ring.node?.kind, 'home')
  assert.equal(ring.project, 'home')
})
