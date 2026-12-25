import test from 'node:test'
import assert from 'node:assert/strict'
import { CAMP_GROUND, MILL_CHOICES, campFinds, campSpent, millSite, millReplaces, groundKey } from '../src/campFinds.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { deposits, FieldWork } from '../src/field.ts'
const start = () => new Progression({ buildings: { hearth: 3 }, workshop: { sorties: 1 }, depleted: campSpent(1) })
const run = (id: string, time = 20): RunResult => ({
  id,
  xp: 0,
  outcome: 'death',
  run: { mode: 'map1', time, kills: 0, depth: 1, score: 0, level: 1 },
})
test('wheel leaves the first harvest intact and exchanges one unique site without touching the rotation', () => {
  for (const kind of MILL_CHOICES) {
    assert.deepEqual(campSpent(1, kind), campSpent(1))
    for (let i = 2; i <= 301; i++) {
      const before = campFinds(i)
      const taken = campSpent(i, kind)
      const after = CAMP_GROUND.map((place) => groundKey(...place)).filter((k) => !taken.includes(k))
      assert.equal(after.length, before.length)
      assert.deepEqual(
        after.filter((k) => !before.includes(k)),
        [millSite(i, kind)],
      )
      assert.deepEqual(
        before.filter((k) => !after.includes(k)).map((k) => k.split(':')[0]),
        [millReplaces(kind)],
      )
      assert.ok(millSite(i, kind)?.startsWith(kind + ':'))
    }
  }
})
test('ten short losses earn zero additional sites per minute, then a completed field goal spends the order once', () => {
  let game = start()
  assert.ok(game.orderMill('stone'))
  assert.ok(game.orderMill('stone'))
  assert.equal(game.state.workshop.millOrder, undefined)
  assert.ok(game.orderMill('scrap'))
  assert.ok(game.orderMill('ore'))
  game = new Progression(JSON.parse(JSON.stringify(game.state)))
  for (let i = 1; i <= 10; i++) {
    assert.ok(game.finishRun(run('short-' + i)))
    assert.deepEqual(game.state.depleted, campSpent(i + 1))
    assert.equal(game.state.workshop.millOrder, 'ore')
  }
  const result = { ...run('earned', 90), fieldGoal: true }
  assert.ok(game.finishRun(result))
  assert.equal(game.state.workshop.millOrder, undefined)
  assert.equal(game.state.workshop.millReady, 'ore')
  const key = millSite(12, 'ore')!
  assert.equal(game.state.depleted.includes(key), false)
  assert.ok(game.orderMill('wood'))
  assert.equal(game.state.depleted.includes(key), false)
  assert.equal(game.finishRun(result), false)
  game = new Progression(game.state)
  assert.equal(game.state.workshop.millReady, 'ore')
  const field = new FieldWork(true, 0, game.state.depleted)
  const node = field.nodes.find((n) => groundKey(n.kind, n.x, n.y) === key)!
  assert.equal(node.cooldown, 0)
  const old = game.state.resources.ore
  assert.ok(game.gather('ore', deposits.ore.amount, key))
  game = new Progression(game.state)
  assert.equal(game.gather('ore', deposits.ore.amount, key), false)
  assert.equal(game.state.resources.ore, old + 4)
  assert.ok(game.finishRun({ ...run('won', 5), outcome: 'victory' }))
  assert.deepEqual(game.state.depleted, campSpent(13, 'wood'))
  assert.ok(game.finishRun(run('plain')))
  assert.deepEqual(game.state.depleted, campSpent(14))
  assert.equal(game.state.workshop.millReady, undefined)
})
test('a practice run, short return, broken save or invalid order cannot spend a delivery', () => {
  assert.equal(new Progression().orderMill('wood'), false)
  const game = start()
  assert.ok(game.orderMill('scrap'))
  const quick = run('test')
  quick.run!.mode = 'quick'
  for (const r of [quick, run('brief', 19)]) assert.ok(game.finishRun({ ...r, fieldGoal: true }))
  assert.equal(game.state.workshop.millOrder, 'scrap')
  assert.equal(game.state.workshop.sorties, 1)
  const failed = new Progression(game.state, () => {
    throw new Error('disk full')
  })
  assert.throws(() => failed.finishRun({ ...run('lost'), fieldGoal: true }), /disk full/)
  assert.deepEqual(failed.state, game.state)
  const bad = new Progression({ workshop: { millOrder: 'goldOre', millReady: 'essence' } })
  assert.equal(bad.state.workshop.millOrder, undefined)
  assert.equal(bad.state.workshop.millReady, undefined)
})
