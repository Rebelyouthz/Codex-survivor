import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { FieldWork, isResource } from '../src/field.ts'
import * as route from '../src/field.ts'

test('a recovered save retains the camp and starts a valid purse and codex', () => {
  const p = new Progression({ buildings: { hearth: 3 }, coins: -1, memories: ['home', 'home', false] })
  assert.equal(p.state.coins, 0)
  assert.equal(p.state.resources.goldOre, 0)
  assert.deepEqual(p.state.memories, ['home'])
  assert.equal(p.buildInfo('hearth').completed, true)
  assert.equal(p.remember('radio'), true)
  assert.equal(p.remember('radio'), false)
  assert.deepEqual(new Progression(p.state).state.memories, ['home', 'radio'])
})
test('outer circuit contains harvests and just one rare vein, never inside the barrier', () => {
  const field = new FieldWork(true),
    p = new Progression()
  const nodes = field.nodes.filter(isResource)
  assert.ok(nodes.length > 15)
  assert.ok(nodes.every((n) => Math.hypot(n.x, n.y) > 12 && Math.hypot(n.x, n.y) < 27))
  const gold = nodes.filter((n) => n.kind === 'goldOre')
  assert.equal(gold.length, 1)
  for (let i = 0; i < 190; i++) field.work(gold[0], gold[0], 1 / 60, p)
  assert.equal(p.state.resources.goldOre, 1)
  assert.equal(p.mint(), false)
  const forge = new Progression({ ...p.state, buildings: { forge: 4, hearth: 3 } })
  assert.equal(forge.mint(), true)
  assert.equal(forge.state.resources.goldOre, 0)
  assert.equal(forge.state.coins, 18)
  assert.equal(forge.mint(), false)
  assert.equal(forge.purchase('timber'), true)
  assert.equal(forge.state.resources.wood, 10)
  assert.equal(forge.state.coins, 12)
  assert.equal(forge.purchase('timber'), true)
  assert.equal(forge.purchase('timber'), true)
  assert.equal(forge.purchase('timber'), false)
})
test('quest and boss pay once. Camp buffs apply to ensuing expeditions', () => {
  const p = new Progression({ buildings: { hearth: 3 } })
  assert.equal(p.claimQuest('hearth'), true)
  assert.ok(p.state.coins > 0)
  const c = p.state.coins
  assert.equal(p.claimQuest('hearth'), false)
  p.finishRun({ id: 'alpha', outcome: 'victory', xp: 10, stage: 1 })
  assert.ok(p.state.coins > c)
  const all = p.state.coins
  assert.equal(p.finishRun({ id: 'alpha', outcome: 'victory', xp: 10, stage: 1 }), false)
  assert.equal(p.state.coins, all)
  assert.ok(p.bonuses().health > 0)
})
test('wayfinding walks each phase and sends the player to a live deposit, back to build, then back to claim', () => {
  const p = new Progression(),
    f = new FieldWork(true),
    pos = { x: -3.1, y: 1.9 }
  assert.equal(typeof route.campGoal, 'function')
  const goal = () => route.campGoal(p, f, pos)
  assert.equal(goal().node?.kind, 'hearth')
  p.build('hearth')
  const first = goal().node!
  assert.equal(first.kind, 'stone')
  first.cooldown = 10
  assert.notEqual(goal().node, first)
  p.gather('stone', 5)
  assert.equal(goal().node?.kind, 'hearth')
  p.build('hearth')
  assert.equal(goal().node?.kind, 'wood')
  p.gather('wood', 6)
  p.build('hearth')
  assert.equal(goal().node?.kind, 'hearth')
  p.claimQuest('hearth')
  assert.equal(goal().trader, true)
  p.remember('trader')
  assert.equal(goal().node?.kind, 'stone')
})
