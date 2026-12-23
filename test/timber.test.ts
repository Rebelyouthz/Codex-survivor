import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { FieldWork, campGoal, type FieldNode } from '../src/field.ts'
import { Progression } from '../src/progression.ts'
import { LANDING, timberAngle } from '../src/timber.ts'
import { World } from '../src/world.ts'
import { CombatSim } from '../src/combat.ts'
import { survey } from '../src/survey.ts'

function harvest(field: FieldWork, site: FieldNode, stock: Progression) {
  for (let i = 0; i < 180; i++) field.work(site, site, 1 / 60, stock)
}

test('the last shot sets the fall direction, and a felled pine still requires two axe strokes', () => {
  const stock = new Progression()
  const field = new FieldWork(false)
  const pine = field.nodes[0]
  for (let i = 0; i < 4; i++) field.strike(pine, -1, 0, 1)
  assert.equal(pine.fallAge, undefined)
  field.strike(pine, 1, 0, 1)
  assert.equal(field.contact(pine.x - 1, pine.y, pine.x + 1, pine.y), undefined)
  assert.equal(field.canWork(pine, stock), false)
  const hits: number[][] = []
  const advance = (dt: number) => field.advanceTimber(dt, (...hit) => hits.push(hit))
  advance(LANDING - 0.01)
  assert.equal(hits.length, 0)
  advance(0.02)
  advance(15)
  assert.equal(hits.length, 1)
  assert.equal(hits[0][2], 1)
  assert.equal(stock.state.resources.wood, 0)
  assert.equal(pine.hits, 2)
  assert.equal(field.canWork(pine, stock), true)
  harvest(field, pine, stock)
  advance(1)
  assert.equal(hits.length, 1)
  assert.equal(stock.state.resources.wood, 6)
  field.update(75)
  assert.equal(pine.hits, 4)
  assert.equal(pine.fallAge, undefined)
  assert.equal(pine.integrity, undefined)
  harvest(field, pine, stock)
  advance(1)
  assert.equal(hits.length, 2)
  assert.equal(stock.state.resources.wood, 12)
})

test('the forest pivots around the trunk, lands just once on simulation time and leaves a harmless stump', () => {
  const world = new World(new THREE.Scene())
  world.setBiome('hideout', 11)
  const shoot = () => world.impact(5.5, 16.9, 6.9, 16.9, 1)
  for (let i = 0; i < 5; i++) assert.ok(shoot()! > 0)
  assert.equal(shoot(), undefined)
  const hits: number[][] = []
  const advance = (dt: number) => world.advanceTimber(dt, (...hit) => hits.push(hit))
  world.update(70)
  advance(0.6)
  world.update(71)
  assert.equal(hits.length, 0)
  const trunk = new THREE.Matrix4()
  world['trunkMesh']!.getMatrixAt(0, trunk)
  assert.ok(trunk.elements[12] > 6.2)
  assert.ok(timberAngle(0.6) < timberAngle(LANDING))
  advance(0.4)
  advance(3)
  world.update(80)
  world.contact(6.2, 16.9, 1)
  advance(1)
  assert.equal(hits.length, 1)
  assert.deepEqual(hits[0].slice(0, 4), [6.2, 16.9, 1, 0])
  assert.equal(world['shakenTrees'].size, 0)
  world['trunkMesh']!.getMatrixAt(0, trunk)
  assert.ok(trunk.elements.every(Number.isFinite))
  assert.ok(trunk.elements[5] < 0.4)
  assert.equal(shoot(), undefined)
  world.dispose()
})

test('the crown can strike a group but misses high fliers, the far flank and enemies behind the stump', () => {
  const sim = new CombatSim()
  for (let i = 0; i < 5; i++) sim['spawnEnemy']('brute', 4)
  const targets = sim.enemies.filter((e) => e.active)
  const coords = [
    [1, 0, 0],
    [4, 0, 0],
    [4, 0, 2],
    [3, 3, 0],
    [-2, 0, 0],
  ]
  targets.forEach((e, i) => Object.assign(e, { x: coords[i][0], y: coords[i][1], z: coords[i][2] }))
  const hp = targets.map((e) => e.health)
  assert.equal(sim.timberImpact(0, 0, 1, 0, 4), 2)
  assert.equal(sim.timberHits, 2)
  assert.ok(targets[0].knockX > 0)
  assert.ok(hp[0] - targets[0].health < hp[1] - targets[1].health)
  assert.deepEqual(
    targets.slice(2).map((e) => e.health),
    hp.slice(2),
  )
})

test('the journal credits perimeter and expedition hits once and protects the payout on reload', () => {
  const stock = new Progression()
  assert.ok(stock.bankTimber(2))
  assert.equal(stock.questReady('timber'), false)
  const report = { id: 'round1', outcome: 'death' as const, xp: 0, timberHits: 1 }
  assert.ok(stock.finishRun(report))
  assert.equal(stock.finishRun(report), false)
  assert.equal(stock.state.timberHits, 3)
  const reloaded = new Progression(stock.state)
  assert.ok(reloaded.claimQuest('timber'))
  assert.equal(reloaded.state.resources.wood, 8)
  assert.equal(reloaded.claimQuest('timber'), false)
})

test('the survey locates the nearest remaining site. Only a real expedition restores the perimeter', () => {
  const field = new FieldWork(true)
  const stock = new Progression()
  const origin = { x: 0, y: 0 }
  const scan = () => survey(field, origin)
  const woods = scan()[0]
  assert.equal(woods.ready.length, 6)
  const tree = woods.ready[0]
  harvest(field, tree, stock)
  field.update(1000)
  assert.equal(scan()[0].ready.length, 5)
  assert.notEqual(scan()[0].ready[0], tree)
  const saved = new Progression(stock.state)
  const camp = () => new FieldWork(true, 0, saved.state.depleted)
  assert.equal(survey(camp(), origin)[0].ready.length, 5)
  assert.equal(saved.gather('wood', 6, saved.state.depleted[0]), false)
  assert.equal(saved.state.resources.wood, 6)
  const result = { xp: 0, outcome: 'death' as const }
  saved.finishRun(result)
  const record = { kills: 0, depth: 0, score: 0, level: 1, time: 40 }
  saved.finishRun({ ...result, run: { ...record, mode: 'quick' } })
  saved.finishRun({ ...result, run: { ...record, mode: 'map1', time: 0 } })
  assert.equal(saved.state.depleted.length, 1)
  saved.finishRun({ ...result, run: { ...record, mode: 'map1' } })
  // The woods hold other things than before, and fewer.
  assert.equal(survey(camp(), origin)[0].ready.length, 4)
  assert.equal(saved.state.resources.wood, 6)
})

test('a failed storage write does not consume the deposit and empty sites never send Liv to an infinite wait', () => {
  const field = new FieldWork(true)
  let failed = true
  const stock = new Progression({ buildings: { hearth: 1 } }, () => {
    if (failed) throw Error('full')
  })
  const stone = field.nodes[0]
  assert.throws(() => harvest(field, stone, stock))
  assert.equal(stock.state.depleted.length, 0)
  assert.equal(stone.cooldown, 0)
  failed = false
  harvest(field, stone, stock)
  assert.equal(stock.state.resources.stone, 5)
  for (const n of field.nodes) if (n.kind === 'stone') n.cooldown = Infinity
  const goal = campGoal(new Progression({ buildings: { hearth: 1 } }), field, stone)
  assert.equal(goal.node, undefined)
  assert.match(goal.title, /Deploy/)
})
