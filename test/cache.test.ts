import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, ITEMS } from '../src/progression.ts'
import { COUPLING_COST } from '../src/spoils.ts'
function home() {
  return new Progression({
    unlockedStage: 4,
    paths: { archive: 3, mirror: 3, station: 3, kitchen: 3 },
    inventory: { items: [{ id: 'p', kind: 'pistol' }], equipped: { ranged: 'p' } },
  })
}
test('each cleared campaign vault seals a fitting reward without minting another victory or raising threat', () => {
  for (let stage = 1; stage <= 4; stage++) {
    const g = home()
    const before = g.state
    assert.ok(g.sealCache(stage, 'visit'))
    assert.equal(g.sealCache(stage, 'visit'), false)
    const saved = new Progression(g.state)
    const prize = saved.state.paths.caches[0]
    assert.equal(prize.weapon, 'pistol')
    assert.ok(ITEMS.pistol.mods?.some((slot) => slot === ITEMS[prize.part].slot))
    assert.equal(Math.floor(prize.stone / 3), stage - 1)
    assert.ok(saved.takeCache('visit', 'part'))
    assert.equal(saved.takeCache('visit', 'stone'), false)
    assert.equal(new Progression(saved.state).sealCache(stage, 'visit'), false)
    assert.deepEqual(saved.state.stats, before.stats)
    assert.deepEqual(saved.state.threat, before.threat)
    assert.equal(saved.state.workshop.couplings, COUPLING_COST[saved.state.inventory.items[1].rarity])
  }
})
test('unopened caches survive a second trip, reject unknown runs and pay exactly once after a failed save', () => {
  const g = home()
  assert.equal(new Progression().sealCache(1, 'early'), false)
  assert.ok(g.sealCache(1, 'one'))
  assert.ok(g.sealCache(1, 'two'))
  const [a, b] = g.state.paths.caches
  assert.notEqual(a.stone, b.stone)
  let full = true
  const saved = new Progression(g.state, () => {
    if (full) throw Error('full')
  })
  assert.equal(saved.takeCache('missing', 'stone'), false)
  assert.throws(() => saved.takeCache('two', 'stone'))
  assert.deepEqual(saved.state.paths.caches, g.state.paths.caches)
  full = false
  assert.ok(saved.takeCache('two', 'stone'))
  assert.equal(saved.state.paths.stones[b.stone], 1)
  assert.equal(saved.state.paths.caches.length, 1)
  assert.ok(saved.finishRun({ stage: 1, id: 'two', xp: 0, outcome: 'death' }))
  assert.equal(saved.sealCache(1, 'two'), false)
})
