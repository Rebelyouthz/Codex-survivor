import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { fusionRoutes } from '../src/pathAtlas.ts'
import { unisons } from '../src/mastery.ts'

const options = { expedition: true, endless: true, profileLevel: 4, trackedPair: 'lightning' }
test('inspecting all recipes preserves card rolls and highlights the actual hand', () => {
  const run = new CombatSim(options),
    control = new CombatSim(options)
  for (const sim of [run, control]) {
    sim.level = 5
    sim['activePowerLevels'].lightning = sim.cardLevels.lightning = 7
    sim['activePowerLevels'].waterfall = sim.cardLevels.waterfall = 8
  }
  assert.equal(fusionRoutes(run).length, unisons.length)
  assert.equal(fusionRoutes(run)[0].state, 'In deck')
  for (const sim of [run, control]) sim['drawCards']()
  assert.deepEqual(run.cardChoices, control.cardChoices)
  const [route] = fusionRoutes(run)
  assert.equal(route.title, 'Tempest')
  assert.equal(route.state, 'Ready to fuse')
  assert.equal(route.left.next, 8)
  assert.equal(route.left.reason, '')
  assert.equal(route.right.reason, '')
  run['activePowerLevels'].lightning = run.cardLevels.lightning = 8
  assert.equal(fusionRoutes(run)[0].state, 'Active')
})
test('the last free slot cannot hold two missing powers and a carried power can still grow', () => {
  const run = new CombatSim(options)
  run['activePowerLevels'].aura = run.cardLevels.aura = 1
  assert.ok(fusionRoutes(run)[0].short)
  run['activePowerLevels'].waterfall = run.cardLevels.waterfall = 1
  const [route] = fusionRoutes(run)
  assert.equal(route.short, false)
  assert.equal(route.left.reason, 'Automatic row full')
  assert.equal(route.right.reason, '')
  run['banished'].add('lightning')
  assert.equal(fusionRoutes(run)[0].left.reason, 'Banished this run')
})
test('requirements combine saved deeds with the current expedition, using best for run levels', () => {
  const run = new CombatSim({ ...options, deeds: { bullets: 74, level: 10 } })
  run.tally.bullets = 15
  run.tally.level = 7
  const pool = run.fusionPool()
  assert.match(pool.ingredient('nailer').reason, /89\/150/)
  assert.match(pool.ingredient('momentum').reason, /10\/15/)
  assert.match(pool.ingredient('katana').reason, /Moon Edge/)
  assert.match(pool.ingredient('rift').reason, /Discovery/)
  assert.equal(pool.ingredient('pistol').row, 'Manual')
})
