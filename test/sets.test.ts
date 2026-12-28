import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attributeSheet, standing } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { outfit, outfitStats, pieceStats, type Outfit } from '../src/outfit.ts'
import {
  ATTRIBUTES,
  BODY_SLOTS,
  gearTrio,
  ITEMS,
  Progression,
  RARITIES,
  type Item,
  type Rarity,
} from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { fieldWear, HORN, piecesOf, SET_IDS, SETS, STATS, WEAR_KINDS, written, type SetId } from '../src/sets.ts'
import { pattern } from '../src/workshop.ts'

const piece = (kind: Item['kind'], rarity: Rarity = 'Rare', level = 1, id: string = kind): Item => ({
  id,
  kind,
  rarity,
  level,
  tier: Math.ceil(level / 4),
  mods: {},
})
const dress = (set: SetId, count = 6) =>
  Object.fromEntries(
    piecesOf(set)
      .slice(0, count)
      .map((kind) => [ITEMS[kind].slot, piece(kind)]),
  ) as Outfit
const fighter = (set: SetId, count = 6) =>
  new CombatSim({ seed: 5, outfit: outfitStats(dress(set, count)), starter: 'pistol' })
/** A foe beside her, the newest one on the field. */
const foeOf = (sim: CombatSim, x: number, y: number) => {
  sim['spawnEnemy']('grunt', 6, 0)
  const foe = sim['activeEnemies'].at(-1)!
  foe.x = x
  foe.y = y
  return foe
}
const strikeDown = (sim: CombatSim, foe: ReturnType<typeof foeOf>, element: 'physical' | 'fire') => {
  foe.health = 1
  sim['hit'](foe, 99, 'pistol', element, 1, 0, 'core', 'attack')
}
const still = { moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }

test('eight families of six, one piece for every place on the body, each with its own picture', () => {
  for (const set of SET_IDS)
    assert.deepEqual(
      piecesOf(set)
        .map((kind) => ITEMS[kind].slot)
        .sort(),
      [...BODY_SLOTS].sort(),
    )
  assert.equal(new Set(WEAR_KINDS.map((kind) => lootIcon(kind))).size, 48)
  assert.equal(new Set(WEAR_KINDS.map((kind) => ITEMS[kind].label)).size, 48)
})

test('every level and every rarity makes every number of a piece bigger, enough to read', () => {
  for (const kind of WEAR_KINDS)
    for (const better of [piece(kind, 'Rare', 2), piece(kind, 'Epic', 1)]) {
      const now = pieceStats(piece(kind)),
        then = pieceStats(better)
      for (const stat of STATS)
        if (now[stat]) {
          assert.ok(then[stat] >= now[stat], kind + ' ' + stat)
          if (stat !== 'health' && stat !== 'guard')
            assert.notEqual(written(stat, then[stat]), written(stat, now[stat]), kind + ' ' + stat)
        }
    }
})

test('two, four and six pieces of a family add what its book says', () => {
  for (const set of SET_IDS)
    for (const [count, gain] of [
      [2, SETS[set].two],
      [4, SETS[set].four],
      [6, SETS[set].six ?? {}],
    ] as const) {
      const bare = outfitStats(dress(set, count - 1))
      const last = pieceStats(piece(piecesOf(set)[count - 1]!))
      const full = outfitStats(dress(set, count))
      for (const stat of STATS)
        assert.ok(
          Math.abs(full[stat] - bare[stat] - last[stat] - (gain[stat] ?? 0)) < 1e-9,
          set + ' ' + count + ' ' + stat,
        )
    }
})

test('Herla sounds the horn after its kills, and it wears off', () => {
  const sim = fighter('Herla')
  assert.equal(sim.garb, 'Herla')
  sim.step(still)
  const kill = () => strikeDown(sim, foeOf(sim, 5, 0), 'physical')
  for (let i = 1; i < HORN.kills; i++) kill()
  assert.equal(sim.hornUntil, 0)
  assert.equal(sim.readClock('garb', { phase: 'steady', left: 0, total: 1 }).left, HORN.kills - 1)
  kill()
  assert.ok(sim.hornUntil > sim.tick)
  assert.equal(sim.readClock('garb', { phase: 'steady', left: 0, total: 1 }).phase, 'active')
  assert.equal(fighter('Herla', 5).garb, undefined)
})

test('Barrow refuses one death and only one', () => {
  for (const count of [6, 5]) {
    const sim = fighter('Barrow', count)
    sim.step(still)
    const strike = () => {
      sim.player.invulnerable = 0
      sim['hurt'](1e6, false, 'grunt', 1, 0)
    }
    strike()
    assert.equal(sim.status, count === 6 ? 'active' : 'dead')
    if (count < 6) continue
    assert.equal(sim.player.health, Math.ceil(sim.player.maxHealth / 2))
    strike()
    assert.equal(sim.status, 'dead')
  }
})

test('Wicker passes the fire on when a burning foe dies', () => {
  for (const count of [6, 5]) {
    const sim = fighter('Wicker', count)
    sim.step(still)
    for (const foe of [...sim['activeEnemies']]) sim['releaseEnemy'](foe)
    const near = foeOf(sim, 8, 0)
    near.health = near.maxHealth = 500
    strikeDown(sim, foeOf(sim, 7, 0), 'fire')
    for (let i = 0; i < 20; i++) sim.step(still)
    assert.equal(near.health < 500, count === 6)
  }
})

test('the maps hold their own families, and any in the deep of Endless', () => {
  for (const stage of [1, 2, 3]) {
    const found = new Set<string>()
    for (let i = 0; i < 60; i++) found.add(ITEMS[fieldWear(stage, 1, (i % 8) / 10, i / 60)].label)
    assert.deepEqual(
      [...found].sort(),
      piecesOf(SET_IDS.find((id) => SETS[id].stage === stage)!)
        .map((k) => ITEMS[k].label)
        .sort(),
    )
  }
  const deep = new Set(Array.from({ length: 90 }, (_, i) => fieldWear(1, 9, (i % 9) / 9, i / 90)))
  assert.ok(deep.size > 12)
})

test('a buried pattern is learnt by carrying a piece home', () => {
  const game = new Progression({ buildings: { forge: 4 }, workshop: { sorties: 40, parts: 9 } })
  assert.ok(!pattern(game.state, 'herla-horn').known)
  assert.match(pattern(game.state, 'herla-horn').hint, /Find one first · the Glass Desert/)
  game.finishRun({
    outcome: 'extract',
    xp: 10,
    run: { time: 200, kills: 40, score: 100, depth: 1, level: 5, mode: 'map2' },
    spoils: { coins: 0, couplings: 0, finds: [{ kind: 'herla-horn', rarity: 'Epic' }], eggs: [] },
  })
  assert.equal(game.state.inventory.items.at(-1)?.kind, 'herla-horn')
  assert.equal(game.state.inventory.items.at(-1)?.rarity, 'Epic')
  assert.ok(pattern(game.state, 'herla-horn').known)
})

test('melding everything goes on until nothing is alike, and never eats what she wears', () => {
  const items = Array.from({ length: 9 }, (_, i) => piece('herla-coat', 'Common', 1 + (i % 4), 'c' + i))
  items.push(piece('wrap', 'Mythical', 1, 'm1'), piece('wrap', 'Mythical', 1, 'm2'), piece('wrap', 'Mythical', 1, 'm3'))
  const game = new Progression({ buildings: { forge: 4 }, inventory: { items, equipped: { armor: 'c5' } } })
  assert.ok(gearTrio(game.state, 'c5'))
  const made = game.mergeAll()
  assert.equal(made.length, 4)
  const coats = game.state.inventory.items.filter((i) => i.kind === 'herla-coat')
  assert.equal(coats.length, 1)
  assert.equal(coats[0]!.id, 'c5')
  assert.equal(coats[0]!.rarity, 'Rare')
  assert.equal(coats[0]!.level, 4)
  assert.equal(outfit(game.state.inventory).armor?.id, 'c5')
  assert.equal(game.state.inventory.items.length, 4)
  assert.deepEqual(game.mergeAll(), [])
})

test('what the attribute page promises is what the point gives', () => {
  const start = new Progression({ buildings: { home: 4 }, hero: { attributePoints: 99, level: 20 } })
  const sheet = attributeSheet(start)
  for (const id of ATTRIBUTES) {
    const game = new Progression(start.state)
    assert.ok(game.spendAttribute(id), id)
    const after = attributeSheet(game)[id]
    assert.ok(Math.abs(after.now - sheet[id].next) < 1e-9, id)
    assert.notEqual(sheet[id].text(sheet[id].now), sheet[id].text(sheet[id].next), id)
  }
  assert.ok(standing(start).damage > 0 && RARITIES.length === 7)
})

test('Blåkulla drops both complete sets, and a 4+2 outfit keeps both effects', () => {
  const found = new Set(Array.from({ length: 12 }, (_, i) => fieldWear(4, 1, i / 12, (i % 6) / 6)))
  assert.deepEqual(found, new Set([...piecesOf('Sunwatch'), ...piecesOf('Shoreline')]))
  const worn = dress('Sunwatch', 4),
    shore = dress('Shoreline')
  const mixed = outfitStats({ ...worn, rings: shore.rings, earrings: shore.earrings })
  const sim = new CombatSim({ seed: 5, outfit: mixed })
  assert.equal(sim['watch'], 4)
  assert.equal(sim['shore'], 2)
  assert.equal(sim.garb, undefined)
  const heavy = foeOf(sim, 3, 0)
  heavy.kind = 'brute'
  heavy.health = 51
  heavy.maxHealth = 100
  sim['hit'](heavy, 8, 'katana', 'physical', 1, 0, 'core', 'attack')
  assert.equal(sim.sunWard, sim.tick + 120)
  const until = sim.sunWard
  sim.tick++
  sim['hit'](heavy, 8, 'katana', 'physical', 1, 0, 'core', 'attack')
  assert.equal(sim.sunWard, until)
})
test('Daybreak stays local and Shoreline only lures on a perfect dodge at six', () => {
  for (const count of [5, 6]) {
    const sim = fighter('Sunwatch', count)
    const near = foeOf(sim, 2, 0),
      far = foeOf(sim, 4, 0)
    near.health = far.health = 500
    sim['parry'](5)
    assert.equal(near.health < 500, count === 6)
    assert.equal(far.health, 500)
    const other = fighter('Shoreline', count)
    other['dodgeWindow'] = 5
    other['evade']()
    assert.equal(other.lureUntil, count === 6 ? other.tick + 75 : 0)
  }
})
