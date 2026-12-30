import test from 'node:test'
import assert from 'node:assert/strict'
import { BREEDS, due, guiseOf, guises, SPECIES } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { rankAngle, rankBearing, rankTrail, voyageBody, voyageWatch } from '../src/voyageRanks.ts'
import { sites } from '../src/voyageSites.ts'

function crossing(index: number, ready?: (breed: string, exact?: boolean) => boolean) {
  const pages = Array.from({ length: index }, () => ({ signals: 3, kills: 123, level: 11, time: 339, trips: 1 }))
  const campaign = campaignFrom({ voyage: index < 4 ? 'soundings' : 'eclipse', log: { pages } }, 4)
  const sim = new CombatSim({ campaign, stage: index % 4 + 1, route: true, profileLevel: 12, seed: 136,
    expedition: true, creatureReady: ready })
  assert.equal(sim.afterIndex, index)
  return sim
}

test('each crossing changes ranks at both gates and recruits only its own ready opening bodies', () => {
  const routes = new Set<string>()
  for (const index of sites.keys()) {
    const stage = index % 4 + 1
    const watches = [1, 2, 3].map(phase => voyageWatch(index, phase))
    assert.equal(new Set(watches.map(w => w.rank)).size, 3)
    const shape = JSON.stringify(watches.map(w => w.rank))
    assert.ok(!routes.has(shape))
    routes.add(shape)
    for (const w of watches) {
      for (const kind of ['grunt', 'shooter'] as const) {
        const choices = guises(kind, false, stage)
        for (let turn = 0; turn < 96; turn++) {
          const body = voyageBody(w, kind, turn)
          if (body === undefined) continue
          assert.ok(choices.includes(body))
          assert.equal(due(body, stage), 0)
          assert.equal(SPECIES[body].kind, kind)
          assert.ok(SPECIES[body].armed)
        }
      }
      assert.equal(voyageBody(w, 'boss', 137), undefined)
    }
  }
})

test('the entire rank fits inside the rim without overlapping or arriving within immediate striking range', () => {
  const rim = 39 - 1.2
  for (const index of sites.keys()) for (const phase of [1, 2, 3]) {
    const { rank } = voyageWatch(index, phase)
    for (const n of [2, 3, 4, 5, 6]) {
      // The largest of the small packs is the Dogman, only Hollows reach five and six.
      const radius = n <= 4 ? SPECIES.dogman.radius : SPECIES.bones.radius
      let last = -Infinity
      for (let i = 0; i < n; i++) {
        const turn = rankAngle(rank, i, n)
        const delay = rankTrail(rank, i, n)
        assert.ok(delay >= 0 && delay < 2)
        assert.ok(Math.abs(turn) <= .56)
        if (i) assert.ok(7.4 * Math.sin((turn - last) * .5) >= radius)
        last = turn
        for (const x of [0, rim - 11, rim - 9, rim + .8]) for (const a of [-1, 0, 1, 2, Math.PI]) {
          const bearing = rankBearing(a, x, 0, rim) + turn
          for (const range of [6.7 + delay, 7.4 + delay + .8])
            assert.ok(Math.hypot(x + Math.cos(bearing) * range, Math.sin(bearing) * range) <= rim)
        }
      }
    }
  }
})

test('a shuttered entrance admits three runners. A late ordinary body falls back within its own roster', () => {
  const s = crossing(1, b => b === 'visitor' || b === 'acolyte')
  s.tick = 1
  s['nextPack'] = 1
  s['updatePacing']()
  const wave = s.enemies.filter(e => e.active)
  assert.equal(wave.length, 3)
  assert.ok(wave.every(e => e.guise === 'visitor' && e.swarm))
  const distances = wave.map(e => Math.hypot(e.x - s.player.x, e.y - s.player.y))
  assert.ok(Math.min(...distances) > 6.69)
  const [a, b] = wave
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 3)
  assert.ok(s['spawnEnemy']('grunt', 7))
  const regular = s.enemies.find(e => e.active && !e.swarm)!
  assert.equal(regular.guise, 'acolyte')
  assert.ok(regular.maxHealth > wave[0].maxHealth)
})

test('a change of uniform never starts a fresh download or mutates a body that is already in play', () => {
  const preferred = guiseOf('grunt', false, 1, 7)!
  const watch = voyageWatch(0, 1)
  const calls: string[] = []
  let ready = false
  const s = crossing(0, (body, exact) => {
    if (!exact) calls.push(body)
    return ready || body === preferred
  })
  for (let tick = 1; tick < 100; tick++) {
    if (voyageBody(watch, 'grunt', 7 ^ tick) !== preferred) {
      s.tick = tick
      break
    }
  }
  assert.notEqual(voyageBody(watch, 'grunt', 7 ^ s.tick), preferred)
  assert.ok(s['spawnEnemy']('grunt', 7))
  const first = s['activeEnemies'][0]
  assert.deepEqual(calls, [preferred])
  assert.equal(first.guise, preferred)
  ready = true
  assert.ok(s['spawnEnemy']('grunt', 7))
  assert.equal(first.guise, preferred)
  assert.equal(s['activeEnemies'][1].guise, voyageBody(watch, 'grunt', (131 + 7) ^ s.tick))
})

test('the same group keeps its own rank, health and next arrival time on both tides', () => {
  const run = (index: number) => {
    const s = crossing(index)
    s.phase = 2
    s.tick = 190 * 60
    s['met'] = ~(1 << BREEDS.indexOf('bones'))
    s['nextKing'] = Infinity
    assert.ok(s['unleash']())
    const crew = s.enemies.filter(e => e.active)
    assert.equal(crew.length, 5)
    assert.ok(crew.every(e => e.breed === 'bones' && !e.swarm && !e.guise))
    const health = crew.map(e => e.health)
    const positions = crew.map(e => [e.x, e.y])
    return { health, positions, next: s['nextBeast'], seed: s['wildState'] }
  }
  const a = run(0), b = run(4)
  assert.deepEqual(a.health, b.health)
  assert.notDeepEqual(a.positions, b.positions)
  assert.equal(a.next, b.next)
  assert.equal(a.seed, b.seed)
})
