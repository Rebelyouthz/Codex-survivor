import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions, type EnemyKind } from '../src/combat.ts'
import { WaveDirector } from '../src/waveDirector.ts'

const body = (kind: EnemyKind = 'grunt', telegraph = 0) => ({ kind, telegraph })
function field(options: CombatOptions = {}) {
  const sim = new CombatSim({ seed: 51, route: true, stage: 1, profileLevel: 8, expedition: true, ...options })
  sim.tick = 100 * 60
  return sim
}

test('no fast cadence during onboarding, the first unranked 90 seconds, side passages or Endless', () => {
  for (const mode of [{ trainingOpening: true }, { passage: 'trail' }, { endless: true }, { perimeter: true } ] as const)
    assert.equal(field(mode)['fieldWaves'], undefined)
  const sim = field()
  sim.tick = 90 * 60 - 1
  assert.equal(sim['fieldWaves'], undefined)
  sim.tick++
  assert.ok(sim['fieldWaves'])
})

test('living role limits separate runners, charges and shooters, with room for one more in later sectors', () => {
  const waves = new WaveDirector()
  const crowd = [body('ram'), body('ram'), body('wing'), body('wing'), body('seer'), body('shooter'), body('seer')]
  assert.ok(waves.read(crowd, 1, 0))
  for (const kind of ['ram', 'wing', 'seer', 'shooter'] as const) assert.equal(waves.available(kind), 0)
  assert.ok(waves.read(crowd, 2, 0))
  for (const kind of ['ram', 'wing', 'seer', 'shooter'] as const) assert.equal(waves.available(kind), 1)
  assert.ok(waves.read(crowd, 3, 0))
  assert.equal(waves.available('ram'), 2)
  waves.advance()
  assert.equal(waves.interval, 1)
  assert.equal(waves.pairable, false)
})

test('a rush ends in a rest even if every approach is cleared instantly', () => {
  for (const threat of [0, 5, 6, 9, 10, 12]) {
    const waves = new WaveDirector()
    for (let turn = 0; turn < 10; turn++) {
      assert.ok(waves.read([], 2, threat))
      waves.advance()
      const beat = turn % 5
      assert.equal(waves.reinforce, (threat >= 6 && beat === 0) || (threat >= 10 && beat === 2))
      assert.equal(waves.pairable, beat !== 4)
      assert.ok(beat === 4 ? waves.interval > 1 : waves.interval < 1)
    }
  }
})

test('warnings and crowding stop new rolls, then resume only once there is room', () => {
  const waves = new WaveDirector()
  for (const [count, alert] of [[16, 0], [5, .15]]) {
    const crowd = Array.from({ length: count }, () => body('ram', alert))
    assert.equal(waves.read(crowd, 1, 0), false)
    crowd.pop()
    assert.equal(waves.read(crowd, 1, 0), false)
    assert.equal(waves.read([body()], 1, 0), true)
  }
  const sim = field({ stage: 3 })
  for (let i = 0; i < 16; i++) assert.ok(sim['spawnEnemy']('grunt', 7))
  const state = sim['randomState']
  sim['updatePacing']()
  assert.equal(sim['randomState'], state)
  assert.equal(sim.enemyCount, 16)
  assert.equal(sim['spawnTimer'], .35)
})

test('a committed fly sweep reserves both passes and delays recruitment without dropping the warning', () => {
  const sim = field({ stage: 3 })
  sim.flies.gather(sim['hive'], 2)
  assert.equal(sim.flies.lanes.length, 2)
  const before = sim['randomState']
  sim['updatePacing']()
  assert.equal(sim['randomState'], before)
  assert.equal(sim.flies.lanes.length, 2)
  assert.equal(sim.enemyCount, 0)
  assert.ok(sim['spawnTimer'] > 0)
})

test('escorts change shoulders and sector patterns, respect cover and keep the escape side clear', () => {
  const waves = new WaveDirector(), hero = { x: 0, y: 0 }, lead = { x: 5, y: 0 }
  let prior = 0
  for (const phase of [1, 2, 3]) {
    waves.read([], phase, 12)
    const escort = []
    for (let i = 0; i < 4; i++) {
      escort.push(waves.escort('grunt'))
      const angle = waves.bearing(lead, hero, 7, 18)!
      assert.ok(Math.abs(angle) < Math.PI / 2)
      if (!i) {
        assert.ok(angle > prior)
        prior = angle
      } else assert.equal(Math.sign(angle), i % 2 ? -1 : 1)
      assert.equal(waves.bearing(lead, hero, 7, 18, () => false), undefined)
      assert.equal(waves.bearing(lead, hero, 7, 18, (_, y) => y < 0), -Math.abs(angle))
    }
    assert.equal(escort[1], phase === 1 ? 'shooter' : 'ram')
    assert.equal(escort[3], phase === 3 ? 'seer' : 'shooter')
  }
})

test('ordinary escorts keep their full body, range and HP. Ranked readiness never removes the minimum delay', () => {
  const sim = field({ threat: 12 })
  assert.ok(sim['spawnEnemy']('grunt', 7))
  assert.ok(sim['spawnEnemy']('grunt', 7, undefined, undefined, undefined, Math.PI / 2))
  const [plain, escort] = sim['activeEnemies']
  assert.equal(escort.swarm, false)
  assert.equal(escort.health, plain.health)
  assert.ok(escort.attackTimer >= .25 && escort.attackTimer <= .61)
  assert.ok(Math.abs(escort.x - sim.player.x) < 1e-8)
  assert.ok(Math.abs(escort.y - sim.player.y - 7) < 1e-8)
})
