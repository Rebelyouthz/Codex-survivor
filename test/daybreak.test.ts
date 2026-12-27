import test from 'node:test'
import assert from 'node:assert/strict'
import { ARMS, CombatSim, CARDS, MANUALS, VAULT, SYNERGIES, type SurvivorPowerId } from '../src/combat.ts'
import { powerWeight, passiveWeight, MAX_RANK, manualGrowth } from '../src/refinement.ts'
import { Progression, BUILDINGS, STARTER_IDS, VAULT_CARDS, type Resource } from '../src/progression.ts'
import { FieldWork, isResource, deposits } from '../src/field.ts'
import { phases } from '../src/workshop.ts'
import { campHour, DAY_SECONDS, daylight, dayName } from '../src/daylight.ts'
import { fused } from '../src/mastery.ts'
import { cardMetric } from '../src/presentation.ts'

test('the camp clock crosses midnight, dawn and sunset without a lighting jump', () => {
  assert.equal(campHour(0), campHour(DAY_SECONDS))
  assert.deepEqual(
    [0, 40, 100, 160].map((t) => dayName(campHour(t))),
    ['DAY', 'DUSK', 'NIGHT', 'DAWN'],
  )
  for (let i = 0; i < DAY_SECONDS * 10; i++) {
    const t = i / 10
    assert.ok(Math.abs(daylight(campHour(t)) - daylight(campHour(t + 0.1))) < 0.006)
  }
})
test('every construction chapter fits a single cleared perimeter with supplies to spare', () => {
  const total = new Map<Resource, number>()
  const field = new FieldWork(true)
  for (const node of field.nodes)
    if (isResource(node)) total.set(node.kind, (total.get(node.kind) ?? 0) + deposits[node.kind].amount)
  assert.equal(field.nodes.filter(isResource).length, 22)
  assert.equal(total.get('goldOre'), 1)
  for (const pair of phases) {
    const stock = new Map(total)
    for (const id of pair)
      for (const step of BUILDINGS[id].phases) {
        for (const [k, n] of Object.entries(step.cost)) {
          const key = k as Resource
          stock.set(key, stock.get(key)! - n)
          assert.ok(stock.get(key)! > 0, id + ' ' + key)
        }
      }
  }
})
test('starters enter the pool as soon as usable and six require discovery', () => {
  const locked = ['viper', 'shard', 'pyre', 'orbit', 'reserve-core', 'horizon']
  const sim = new CombatSim({ expedition: true, profileLevel: 1, unlockedManuals: [] })
  assert.deepEqual(sim.loadout, ['katana'])
  sim.level = 2
  sim['drawCards']()
  assert.equal(sim.cardChoices[0].id, 'pistol')
  assert.ok(!sim['deck']().passive.some(c => c.id === 'opener'))
  sim.level = 4
  const seen = new Set<string>()
  for (let i = 0; i < 400; i++) {
    sim['drawCards']()
    sim.cardChoices.forEach((c) => seen.add(c.id))
  }
  assert.ok(!seen.has('opener'))
  sim.level = 2
  sim['drawCards']()
  sim.status = 'cards'
  assert.ok(sim.chooseCard('pistol'))
  sim.level = 4
  for (let i = 0; i < 400 && !seen.has('opener'); i++) {
    sim['drawCards']()
    sim.cardChoices.forEach(c => seen.add(c.id))
  }
  for (const id of STARTER_IDS) assert.ok(seen.has(id), id)
  for (const id of locked) {
    assert.ok(VAULT.some((c) => c.id === id) && !seen.has(id))
    const p = new Progression({ coins: 60, buildings: { questboard: 3 } })
    const idx = VAULT_CARDS.findIndex((k) => k === id)
    assert.ok(p.drawCard(0.99, (idx + 0.5) / VAULT_CARDS.length))
    assert.equal(p.state.vault[0].id, id)
    const run = new CombatSim({ expedition: true, profileLevel: 2, unlockedManuals: [], discoveries: p.state.vault })
    run.level = 3
    for (let i = 0; i < 250 && !run.cardChoices.some((c) => c.id === id); i++) run['drawCards']()
    assert.ok(
      run.cardChoices.some((c) => c.id === id && c.nextLevel === 4),
      id,
    )
  }
})
test('training and etching a starter persists without adding locked cards or charging on failed purchases', () => {
  const broke = new Progression({ buildings: { observatory: 4 } })
  assert.equal(broke.etchCard('opener', 'prime'), false)
  assert.deepEqual(broke.state.vault, [])
  const each = STARTER_IDS.length
  const stock = new Progression({ buildings: { observatory: 4 }, coins: 40 * each, resources: { essence: 5 * each } })
  for (const key of STARTER_IDS) {
    assert.ok(stock.etchCard(key, 'level'))
    assert.ok(stock.etchCard(key, 'mend'))
  }
  assert.equal(stock.state.coins, 0)
  const next = new Progression(stock.state)
  assert.equal(next.state.vault.length, each)
  for (const entry of next.state.vault) {
    assert.equal(entry.level, 2)
    assert.equal(entry.mod, 'mend')
  }
})
test('a pinned recipe follows the lower rank, fuses at eight and resets without bypassing locked slots', () => {
  const s = new CombatSim({ expedition: true, profileLevel: 2, unlockedManuals: [] })
  s.trackedPair = 'lightning'
  for (let i = 0; i < 16; i++) {
    s.level = i + 3
    s.status = 'cards'
    s['drawCards']()
    const c = s.cardChoices[1]
    assert.equal(c.id, i % 2 ? 'waterfall' : 'lightning')
    assert.equal(c.nextLevel, 1 + Math.floor(i / 2))
    assert.equal(c.title.startsWith('Evolution'), i >= 14)
    assert.ok(s.chooseCard(c.id))
    assert.equal(fused(s.cardLevels, 'lightning'), i === 15)
  }
  assert.equal(s.trackedPair, undefined)
  // Two mastered automatic powers share a place. A new power can fill it,
  // but pinning a manual weapon cannot bypass a locked loadout.
  assert.equal(s['deck']().powerCount, 1)
  assert.ok(s['deck']().eligible.some(c=>c.kind==='power'))
  s.trackedPair = 'viper'
  for (let i = 0; i < 20; i++) {
    s['drawCards']()
    assert.ok(s.cardChoices.every((c) => c.id !== 'lightning' && c.id !== 'waterfall' && c.id !== 'viper'))
    assert.equal(new Set(s.cardChoices.map((c) => c.id)).size, 3)
  }
})
test('the new casts create bounded groups and have an actual rank-eight payoff', () => {
  for (const id of ['quake', 'pyre', 'orbit'] as SurvivorPowerId[]) {
    const counts: number[] = []
    for (const rank of [1, 8]) {
      const s = new CombatSim({ autoPowers: { aura: 0, [id]: rank } })
      s['spawnEnemy']('grunt', 2)
      s.tick = 90
      s['updatePowers']()
      const hits = s.events.filter((e) => e.type === 'power' && e.powerId === id)
      assert.equal(hits.length, id === 'pyre' ? 3 : 2)
      counts.push(s['nextPowerTick'][id])
      assert.ok(hits.every((h) => Number.isFinite(h.x + h.y + h.power)))
    }
    assert.ok(counts[1] < counts[0])
  }
})
test('each new firearm and its passive changes real projectile behaviour', () => {
  for (const id of ['harpoon', 'viper', 'shard'] as const) {
    const s = new CombatSim({ primary: id })
    const round = () => s['fireFriendly'](0, 20, id, s.attackElement)!
    const bullet = round()
    assert.equal(bullet.element, id === 'shard' ? 'ice' : id === 'viper' ? 'poison' : 'physical')
    if (id === 'harpoon') assert.ok(bullet.hitsRemaining >= 3)
    s.cardLevels.opener = 8
    s.cardLevels.horizon = 8
    s.player.magazine = s.player.maxMagazine - 1
    const boosted = round()
    assert.ok(boosted.damage > bullet.damage && boosted.vx > bullet.vx)
    s.player.magazine--
    assert.equal(round().damage, bullet.damage)
  }
})
test('rank gains do not overshoot the original auto and passive ceilings or exhaust a full Endless deck', () => {
  assert.equal(MAX_RANK, 8)
  for (const curve of [powerWeight, passiveWeight]) {
    for (let rank = 1; rank <= 8; rank++) assert.ok(curve(rank) > curve(rank - 1))
    assert.equal(curve(8), 5)
  }
  assert.ok(manualGrowth('harpoon', 8) < 0.85)
  const s = new CombatSim({ endless: true, expedition: true, profileLevel: 1 })
  for (const c of [...CARDS, ...MANUALS, ...SYNERGIES, ...VAULT]) {
    s.cardLevels[c.id] = 8
    const metric = cardMetric({ ...c, level: 7, nextLevel: 8 }, {})
    assert.doesNotMatch(metric, /undefined|NaN/)
  }
  for (const c of ARMS) {
    s.cardLevels[c.id] = 8
    assert.match(cardMetric({ ...c, level: 7, nextLevel: 8 }, {}), /\d/)
  }
  for (const id of ['vamp', 'focus', 'thorns', 'pierce', 'split', 'dodge', 'span', 'linger']) s.cardLevels[id] = 8
  s['drawCards']()
  assert.deepEqual(s.cardChoices.map(c => c.id), ['overdrive'])
  s.player.health -= 30
  s.loadout.push('pistol')
  s['reserves'].pistol = 0
  s['drawCards']()
  assert.equal(new Set(s.cardChoices.map((c) => c.id)).size, 3)
  assert.ok(s.cardChoices.every((c) => c.id === 'overdrive' || c.id.startsWith('supply-')))
})
