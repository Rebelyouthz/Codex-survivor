import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, MANUALS, type CardChoice, type SurvivorPowerId } from '../src/combat.ts'
import { ceiling, completion, fused, unisons } from '../src/mastery.ts'
import { pathsFor, type PathId } from '../src/refinement.ts'

function offer(id: string, n: number): CardChoice {
  return { kind: 'power', rarity: 'Rare', title: id, id, description: '', level: n - 1, nextLevel: n }
}
function power(id: SurvivorPowerId, rank = 3, traits: Partial<Record<PathId, number>> = {}) {
  const run = new CombatSim({ seed: 63, autoPowers: { aura: 0, [id]: rank } })
  run['pathRanks'][id] = traits
  run.tick = 120
  for (let i = 0; i < 16; i++) {
    run['spawnEnemy']('grunt', 2)
    Object.assign(run['activeEnemies'].at(-1)!, { x: i + 1, y: 0, health: 9999, maxHealth: 9999 })
  }
  run['updatePowers']()
  return run
}
test('lightning has reliable milestones without granting all three routes at once', () => {
  for (let seed = 0; seed < 25; seed++) {
    const run = new CombatSim({ seed, profileLevel: 4, expedition: true })
    for (const [rank, path] of [
      [2, 'signature'],
      [3, 'technique'],
      [4, 'cycle'],
    ] as const) {
      const c = offer('lightning', rank)
      run.cardChoices = [c]
      run.status = 'cards'
      const offers = run.optionsFor(c)
      assert.equal(offers.length, 3)
      assert.ok(offers.some((p) => p.id === path))
      assert.ok(run.chooseCard(c.id, path))
      assert.equal(run.pathRank(c.id, path), 1)
    }
    assert.ok(!run.optionsFor(offer('lightning', 5)).some((p) => p.id === 'technique'))
    assert.equal(new CombatSim({ seed }).pathRank('lightning', 'technique'), 0)
  }
})
test('Conductor hits one more target and Forked Sky strikes a fresh target once at 45%', () => {
  const sim = power('lightning', 3, { technique: 1, signature: 1 })
  const hits = sim.events.filter((e) => e.type === 'hit' && e.powerId === 'lightning')
  assert.equal(hits.length, 7)
  assert.equal(new Set(hits.map((h) => h.targetId)).size, 7)
  assert.ok(Math.abs(hits.at(-1)!.power / hits[0].power - 0.45) < 0.01)
  assert.equal(sim.events.filter((e) => e.type === 'power' && !e.dx && !e.dy).length, 1)
  const quick = power('lightning', 3, { cycle: 2 })
  assert.equal(quick['nextPowerTick'].lightning - 120, Math.round((207 - 42) * 0.84))
})
test('manual weapons and automatic powers can roll a specific technique, and each hand is distinct', () => {
  for (const card of [
    ...MANUALS.map((m) => ({ ...m, level: 2, nextLevel: 3 })),
    { ...offer('katana', 3), kind: 'manual' as const },
    ...['lightning', 'meteor', 'aura', 'waterfall', 'rift', 'nova', 'quake', 'pyre', 'orbit', 'blades', 'scythe', 'sunbee', 'sandclock', 'lodestar'].map(
      (id) => offer(id, 3),
    ),
  ]) {
    const options = new Set<string>()
    for (let seed = 0; seed < 100; seed++) {
      const hand = pathsFor(card, seed, {}, true, true)
      assert.equal(new Set(hand.map((p) => p.id)).size, 3)
      for (const p of hand) options.add(p.id)
    }
    assert.ok(options.has('technique'), card.id)
    if (card.kind === 'power' || card.id === 'katana') assert.ok(!options.has('fork'))
  }
})
test('twenty-four fusions require both caps, work in either order and reset between runs', () => {
  assert.equal(unisons.length, 24)
  for (const [a, b] of unisons) {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const levels = { [x]: ceiling(x), [y]: ceiling(y) - 1 }
      assert.ok(!fused(levels, x))
      assert.equal(completion(levels, y, ceiling(y))?.[0], a)
      levels[y]++
      assert.ok(fused(levels, x) && fused(levels, y) && !fused({}, x))
    }
  }
})
test('Tempest adds a single bolt to Waterfall. Firearms retain individual fusion limits', () => {
  const s = power('waterfall')
  s.cardLevels.waterfall = s.cardLevels.lightning = 8
  s['activePowerLevels'].lightning = 8
  s.events.length = 0
  s['nextPowerTick'].lightning = 9999
  s.tick = 400
  s['updatePowers']()
  assert.equal(s.events.filter((e) => e.powerId === 'lightning' && e.type === 'hit').length, 1)
  const gun = new CombatSim({ primary: 'pistol' })
  gun.cardLevels.rifle = gun.cardLevels.pistol = 8
  gun['pathRanks'].pistol = { technique: 1 }
  const bullet = () => gun['fireFriendly'](0, 20, 'pistol', 'physical')!
  gun.player.magazine = gun.player.maxMagazine - 1
  assert.equal(bullet().hitsRemaining, 4)
  gun.player.magazine--
  assert.equal(bullet().hitsRemaining, 2)
})
test('Aftershock fires only once and fire duration comes from the chosen power', () => {
  const run = power('meteor', 3, { technique: 1, echo: 1 })
  run.tick += 19
  run['updatePowers']()
  assert.equal(run['aftershockAt'], 169)
  assert.ok(Math.abs(run['activeEnemies'][0].statusTime - 1.8) < 1e-6)
  run.tick += 30
  run['updatePowers']()
  assert.equal(run['aftershockAt'], 0)
})
