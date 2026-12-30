import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, EXTRAS, VAULT, type CardChoice, type Enemy } from '../src/combat.ts'
import { Sky, skyDamage, type SkyId } from '../src/eclipse.ts'
import { Progression, VAULT_CARDS } from '../src/progression.ts'
import { trayEntries } from '../src/tray.ts'
import { lootIcon } from '../src/rewards.ts'
import { Actors } from '../src/actors.ts'
import { Scene } from 'three'

function foe(s: CombatSim, x: number, y: number, kind: 'grunt' | 'brute' = 'grunt') {
  s['spawnEnemy'](kind, 6)
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e, { x, y, z: 0, attackTimer: 999, health: 9000, maxHealth: 9000 })
  return e
}
function tick(s: CombatSim, n = 1) {
  for (let i = 0; i < n; i++) {
    s.tick++
    s['updatePowers']()
  }
}
const point = { x: 0, y: 0 }
function setup() {
  const hits: { id: SkyId; e: Enemy; d: number; push: number }[] = []
  const sky = new Sky(
    (id, e, d, x, y, push) => hits.push({ id, e, d, push }),
    () => {},
  )
  const s = new CombatSim({ seed: 4 })
  const step = (n: number) => {
    for (let i = 0; i < n; i++) sky.step(s['activeEnemies'])
  }
  return { sky, hits, s, step }
}

for (const id of ['lodestar', 'sandclock', 'sunbee'] as const) {
  test(id + ' enters through a saved draw and offers six distinct attack paths', () => {
    const game = new Progression({ coins: 60, buildings: { questboard: 3 } })
    const ix = VAULT_CARDS.indexOf(id)
    assert.ok(ix >= 0 && game.drawCard(0.99, (ix + 0.5) / VAULT_CARDS.length))
    const discoveries = new Progression(game.state).state.vault
    assert.equal(discoveries[0].id, id)
    assert.equal(VAULT.filter((x) => x.id === id).length, 1)
    const sim = new CombatSim({ profileLevel: 3, expedition: true, discoveries, seed: 53 })
    assert.equal(
      new CombatSim({ profileLevel: 3, expedition: true })['deck']().powers.some((d) => d.id === id),
      false,
    )
    for (let i = 0; i < 350 && !sim.cardChoices.some((c) => c.id === id); i++) sim['drawCards']()
    const card = sim.cardChoices.find((c) => c.id === id)!
    assert.ok(card)
    assert.ok(sim.tabletFacts(card).length >= 3)
    sim.status = 'cards'
    assert.ok(sim.chooseCard(id))
    assert.ok(sim.powerLevels[id] > 0)
    const routes = sim.optionsFor({ ...card, level: 4, nextLevel: 5 }, true)
    for (const path of ['signature', 'echo', 'technique', 'cycle', 'focus', 'hunt'])
      assert.ok(
        routes.some((r) => r.id === path),
        path,
      )
  })
}
test('Lodestar locks the densest group, pendulum returns once without a second push', () => {
  const { sky, s, hits, step } = setup()
  foe(s, 1, 1)
  const a = foe(s, 6, 0)
  foe(s, 7, 0)
  foe(s, 7, 0.6)
  assert.equal(sky.target(point, s['activeEnemies'], 12, 1.5, false), a)
  sky.castFall(point, a, 100, 1.5, true, 6, 0.9, true)
  step(23)
  assert.equal(hits.length, 0)
  step(1)
  assert.deepEqual(
    hits.map((h) => h.d),
    [75, 75, 75],
  )
  assert.equal(a.chill, 0.6)
  step(24)
  assert.deepEqual(
    hits.map((h) => h.push),
    [6, 6, 6, 0, 0, 0],
  )
  assert.equal(hits.at(-1)?.d, 40)
  step(60)
  assert.equal(hits.length, 6)
})
test('grains hang for exactly eighteen steps, return to origin and cap overlapping hits', () => {
  const { sky, s, hits, step } = setup()
  const a = foe(s, 0, 0),
    b = foe(s, 3, 0)
  const p = { ...point }
  sky.castSand(p, b, 20, 12, 6, true, 0.1)
  p.x = 15
  step(36)
  assert.equal(sky.cloud.grains[0].x, 6)
  step(18)
  assert.equal(sky.cloud.grains[0].x, 6)
  assert.equal(hits.filter((h) => h.e === a).length, 2)
  assert.equal(hits.filter((h) => h.e === b).length, 1)
  step(36)
  assert.equal(sky.cloud.grains[0].x, 0)
  assert.equal(sky.cloud.age, -1)
  assert.equal(hits.filter((h) => h.e === a).length, 4)
  assert.equal(hits.filter((h) => h.e === b).length, 2)
})
test('both bees follow one moving plate and neither the mark nor the pursuit survives enemy reuse', () => {
  const { sky, s, hits, step } = setup()
  foe(s, 1, 1)
  const a = foe(s, 6, 0, 'brute')
  assert.equal(sky.target(point, s['activeEnemies'], 10, 0, true), a)
  sky.castBee(point, a, 32, true, 120, false)
  a.y = 2
  step(18)
  assert.equal(hits.length, 1)
  assert.equal(sky.bee.y, 2)
  assert.equal(sky.armorBonus(a), 0.15)
  a.generation++
  assert.equal(sky.armorBonus(a), 0)
  sky.castBee(point, a, 32, false, 120, true)
  step(16)
  a.generation++
  step(2)
  assert.equal(hits.length, 1)
  assert.equal(sky.marked(), undefined)
})
test('Solar Eclipse tracks the joint, hits the centre OR the ring, and clears unfinished attacks', () => {
  const { sky, s, hits, step } = setup()
  const a = foe(s, 3, 0),
    edge = foe(s, 5.8, 0)
  foe(s, 8, 0)
  sky.castBee(point, a, 32, true, 120, true)
  sky.castFall(point, a, 68, 2, true, 4, 0.9, false)
  step(9)
  sky.merge()
  const raw = skyDamage('lodestar', 5) + skyDamage('sunbee', 5)
  sky.castFall(point, a, raw, 2, true, 4, 0.9, false)
  a.x = 4
  step(23)
  assert.equal(hits.length, 0)
  step(50)
  assert.deepEqual(
    hits.map((h) => [h.e.id, h.d]),
    [
      [edge.id, 35],
      [a.id, 100],
    ],
  )
  sky.clear()
  assert.equal(sky.merged, false)
})
test('Eclipse applies each ingredient bonus once, suppresses both base casts and shares the cooldown', () => {
  const s = new CombatSim({ autoPowers: { lodestar: 8, sunbee: 8 }, seed: 2, expedition: true, primary: 'katana' })
  s['pathRanks'].sunbee = { focus: 2, cycle: 1 }
  const e = foe(s, 3, 0)
  const expected = (68 * s['powerBoost']('lodestar') + 32 * s['powerBoost']('sunbee')) * s['damageScale']
  tick(s, 48)
  assert.ok(Math.abs(9000 - e.health - expected) < 0.01, JSON.stringify([e.health, expected]))
  assert.equal(s.events.filter((ev) => ev.type === 'power' && ev.powerId === 'sunbee').length, 0)
  assert.equal(s.events.filter((ev) => ev.type === 'power' && ev.source === 'eclipse').length, 2)
  assert.equal(s['nextPowerTick'].sunbee, s['nextPowerTick'].lodestar)
  assert.equal(s['powerWait'].lodestar, 130)
})
for (const id of ['sunbee', 'lodestar'] as const)
  test('finishing ' + id + ' opens an automatic slot immediately in either order', () => {
    const s = new CombatSim({ autoPowers: { lodestar: 8, sunbee: 8, [id]: 7 }, expedition: true, seed: 3 })
    s.automaticSlots = 2
    assert.equal(s.automaticCount, 2)
    assert.ok(!s['deck']().powers.some((c) => c.id === 'meteor'))
    const card: CardChoice = { ...EXTRAS.find((c) => c.id === id)!, level: 7, nextLevel: 8 }
    assert.match(s.tabletFacts(card).flat().join(' '), /Solar Eclipse/)
    s.status = 'cards'
    s.cardChoices = [card]
    assert.ok(s.chooseCard(id, 'focus'))
    assert.ok(s.sky.merged)
    assert.equal(s.automaticCount, 1)
    assert.ok(s['deck']().powers.some((c) => c.id === 'meteor'))
    const autos = trayEntries(s, false).filter((c) => c.kind === 'auto')
    assert.equal(autos.length, 1)
    assert.equal(autos[0].icon, 'eclipse')
    assert.notEqual(lootIcon(autos[0].icon), lootIcon('unknown'))
  })
test('flight and fall reuse the same render batches and clear on traversal', async () => {
  const s = new CombatSim({ autoPowers: { lodestar: 4, sandclock: 4, sunbee: 4 }, expedition: true, seed: 9 })
  const scene = new Scene(),
    actors = new Actors(scene)
  await actors.prepareWeavers()
  for (const id of ['lodestar', 'sandclock', 'sunbee']) s['allocations'][id] = { force: 0, tempo: 0, form: true }
  foe(s, 3, 0, 'brute')
  try {
    const count = scene.children.length
    for (let n = 0; n < 100; n++) {
      tick(s)
      actors.sync(s, 1 / 60)
      assert.equal(scene.children.length, count)
      if (n === 25) {
        assert.ok(s.sky.fall.age >= 0)
        assert.ok(s.sky.bee.age >= 0)
        assert.ok(s.sky.cloud.age >= 0)
      }
    }
    s['clearForms']()
    assert.equal(s.sky.fall.age + s.sky.bee.age + s.sky.cloud.age, -3)
    assert.equal(s.sky.marked(), undefined)
  } finally {
    actors.dispose()
  }
})
test('the fusion atlas names every partner, including the forbidden shelf', async () => {
  const { unisons } = await import('../src/mastery.ts')
  const { linkHint } = await import('../src/pathAtlas.ts')
  const s = new CombatSim()
  for (const [a, b] of unisons)
    for (const id of [a, b]) {
      const hint = linkHint(s, {
        id,
        title: id,
        rarity: 'Rare',
        kind: 'power',
        level: 2,
        nextLevel: 3,
        description: '',
      })
      assert.doesNotMatch(hint, /undefined|NaN/, id)
    }
})
test('both starter powers stay visible on the tray with Solar Eclipse', () => {
  const s = new CombatSim({ expedition: true, autoPowers: { scythe: 2, blades: 3, lodestar: 8, sunbee: 8 } })
  assert.deepEqual(
    trayEntries(s, false)
      .filter((c) => c.kind === 'auto')
      .map((c) => c.id)
      .sort(),
    ['blades', 'lodestar', 'scythe'],
  )
})
test('a single marked brute takes the bee and weight hunter bonuses on their respective contributions only', () => {
  const s = new CombatSim({ expedition: true, autoPowers: { sunbee: 8, lodestar: 8 } })
  const foe1 = foe(s, 3, 0, 'brute')
  s['pathRanks'].sunbee = { hunt: 1 }
  s['pathRanks'].lodestar = { hunt: 2 }
  const damage = (68 * 1.36 * s['powerBoost']('lodestar') + 32 * 1.18 * s['powerBoost']('sunbee')) * s['damageScale']
  tick(s, 48)
  assert.ok(Math.abs(9000 - foe1.health - damage) < 0.001)
})

test('Packed targeting matches the full density search, including inactive bodies, boundaries and ties', () => {
  const { sky, s } = setup()
  const crowd = s.enemies
  for (const e of crowd) {
    e.active = e.id % 7 !== 0
    e.x = ((e.id * 79) % 39) - 19
    e.y = ((e.id * 17) % 29) - 14
    e.kind = e.id % 5 === 0 ? 'brute' : 'grunt'
  }
  for (const n of [256, 3, 64, 128, 1, 0]) {
    const list = crowd.slice(0, n).reverse()
    const active = list.filter((e) => e.active)
    for (const radius of [0, 1, 2.4, 4]) {
      for (const armor of [true, false]) {
        const scored = active
          .filter((e) => e.x ** 2 + e.y ** 2 <= 144)
          .map((e) => {
            const density = radius ? active.filter((o) => (o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= radius ** 2).length : 0
            return { e, score: density + (armor && e.kind === 'brute' ? 2 : 0), d: e.x ** 2 + e.y ** 2 }
          })
          .sort((a, b) => b.score - a.score || a.d - b.d || a.e.id - b.e.id)
        assert.equal(sky.target(point, list, 12, radius, armor), scored[0]?.e)
      }
    }
  }
  const [a, b, outsider] = crowd
  Object.assign(a, { x: -12, y: 0, active: true })
  Object.assign(b, { x: 12, y: 0, active: true })
  Object.assign(outsider, { x: 13, y: 0, active: true })
  assert.equal(sky.target(point, [b, a], 12, 1, false), a)
  assert.equal(sky.target(point, [b, a, outsider], 12, 1, false), b)
})
