import assert from 'node:assert/strict'
import test from 'node:test'
import {
  closestDeed,
  DEEDS,
  emptyTally,
  isSealed,
  reached,
  SEALED,
  SEALED_IDS,
  SEALED_MANUALS,
  SEALED_PASSIVES,
  SEALED_POWERS,
  WILD_POWERS,
} from '../src/arsenal.ts'
import { CombatSim, deckCard, FIELD_CARDS, GROUND_SLOTS, WEAPON_SPECS, type SurvivorPowerId } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { glyph } from '../src/icons.ts'
import { normalizeSave, Progression, TRAINABLE, VAULT_CARDS } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { SLOT_CAPS } from '../src/deal.ts'
import { trayEntries } from '../src/tray.ts'

type Id = (typeof SEALED_MANUALS)[number]['id']
const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
/** An open field with Liv in the middle and nobody but the foes a test asks for. */
function field(options: ConstructorParameters<typeof CombatSim>[0] = {}) {
  const sim = new CombatSim({ seed: 5, ...options })
  sim['spawnTimer'] = 1e9
  for (const foe of [...sim['activeEnemies']]) sim['releaseEnemy'](foe)
  return sim
}
function foe(sim: CombatSim, x: number, y: number, health = 400) {
  const known = new Set(sim['activeEnemies'])
  assert.ok(sim['spawnEnemy']('grunt', 6))
  const one = sim['activeEnemies'].find((e) => !known.has(e))!
  one.x = sim.player.x + x
  one.y = sim.player.y + y
  one.health = one.maxHealth = health
  return one
}
function run(sim: CombatSim, ticks: number, input: Partial<typeof still> = {}, each?: () => void) {
  for (let i = 0; i < ticks && sim.status === 'active'; i++) {
    sim['spawnTimer'] = 1e9
    sim.xp = 0
    sim.player.health = sim.player.maxHealth
    sim.step({ ...still, ...input })
    each?.()
  }
}
function arm(sim: CombatSim, id: SurvivorPowerId, level = 3) {
  sim['activePowerLevels'][id] = level
  sim.cardLevels[id] = level
  sim['nextPowerTick'][id] = sim.tick + 1
}

test('every sealed card has a deed, reward art and a training route', () => {
  for (const shelf of [SEALED_MANUALS, SEALED_POWERS, SEALED_PASSIVES]) assert.equal(shelf.length, 5)
  assert.equal(new Set(SEALED_IDS).size, SEALED.length, 'each sealed card has a unique ID')
  assert.equal(DEEDS.length, SEALED.length, 'every seal has exactly one deed')
  assert.deepEqual(DEEDS.map((d) => d.card).sort(), [...SEALED_IDS].sort())
  for (const card of SEALED) {
    assert.equal(deckCard(card.id), card)
    assert.ok(!(VAULT_CARDS as readonly string[]).includes(card.id), card.id + ' cannot be bought')
    assert.ok(TRAINABLE.includes(card.id), card.id + ' can be trained once it is won')
    assert.notEqual(lootIcon(card.id), lootIcon('unknown'), card.id)
    assert.notEqual(glyph(card.id), glyph('unknown'), card.id)
  }
  assert.equal(SLOT_CAPS.manual, 3)
  assert.equal(SLOT_CAPS.automatic, 4)
  assert.equal(SLOT_CAPS.passive, 4)
})

test('each new weapon wounds a foe in front of Liv, and spends what it fires', () => {
  for (const { id } of SEALED_MANUALS) {
    const sim = field({ primary: id as Id })
    const target = foe(sim, 2.6, 0, 9000)
    const loaded = sim.player.magazine
    run(sim, 120, { attack: true }, () => {
      target.x = sim.player.x + 2.6
      target.y = sim.player.y
    })
    assert.ok(target.health < 9000, id)
    assert.ok(sim.player.magazine < loaded, id + ' spends its load')
    assert.ok(WEAPON_SPECS[id], id)
  }
})

test('Dragon’s Breath burns the whole cone and nobody behind her', () => {
  const sim = field({ primary: 'flame' })
  const ahead = [foe(sim, 2, 0), foe(sim, 3, 0.4), foe(sim, 3.6, -0.6)]
  const behind = foe(sim, -2.4, 0)
  run(sim, 3, { attack: true })
  for (const one of ahead) assert.ok(one.health < 400)
  assert.equal(behind.health, 400)
})

test('the fifth nail drives them all out', () => {
  const sim = field({ primary: 'nailer' })
  const target = foe(sim, 3, 0, 9000)
  let most = 0
  let burst = 0
  run(sim, 200, { attack: true }, () => {
    target.x = sim.player.x + 3
    target.y = sim.player.y
    most = Math.max(most, target.nails ?? 0)
    burst += sim.events.filter((e) => e.type === 'nails').length
  })
  assert.equal(most, 4)
  assert.ok(burst >= 1)
})

test('the mortar shell flies over heads and leaves a pool that keeps hurting', () => {
  const sim = field({ primary: 'mortar' })
  const target = foe(sim, 6, 0, 9000)
  let top = 0
  run(sim, 8, { attack: true })
  run(sim, 80, {}, () => {
    for (const shell of sim.projectiles) if (shell.active) top = Math.max(top, shell.z)
    target.x = sim.player.x + 6
    target.y = sim.player.y
  })
  assert.ok(top > 2.5)
  assert.ok(sim.arsenal.pools.some((p) => sim.tick < p.until))
  const before = target.health
  run(sim, 60, {}, () => {
    target.x = sim.arsenal.pools[0]!.x
    target.y = sim.arsenal.pools[0]!.y
  })
  assert.ok(target.health < before)
})

test('every new power strikes by itself, and clears with the ground it stood on', () => {
  for (const { id } of SEALED_POWERS) {
    const sim = field()
    const foes = Array.from({ length: 6 }, (_, i) => foe(sim, 2.5 + i * 0.5, (i % 3) - 1, 4000))
    arm(sim, id)
    let hits = 0
    // The signs are laid where she walks; the foes follow her over them.
    run(sim, 420, { moveX: id === 'hexes' ? 0.5 : 0 }, () => {
      hits += sim.events.filter((e) => e.powerId === id && (e.type === 'hit' || e.type === 'kill')).length
    })
    assert.ok(hits > 0, id)
    assert.ok(
      foes.some((f) => f.health < 4000),
      id,
    )
    sim.arsenal.clear()
    for (const set of [sim.arsenal.hexes, sim.arsenal.totems, sim.arsenal.grasps, sim.arsenal.pools])
      assert.ok(set.every((one) => sim.tick >= one.until))
  }
})

test('the shelf draws nothing from the streams of chance: the same run with and without its flock', () => {
  const roll = (armed: boolean) => {
    const sim = field({ seed: 91 })
    if (armed) arm(sim, 'ravens')
    run(sim, 200)
    return sim['random']()
  }
  assert.equal(roll(false), roll(true))
})

test('the always-on cards: a crowd, coins and a long run make her hit harder; a dash stops time for others', () => {
  const base = (sim: CombatSim) => sim.instinct
  const plain = base(field())
  const rich = field()
  rich.cardLevels.tooth = 4
  rich.spoils.coins = 1000
  assert.ok(base(rich) > plain * 1.1)
  const run4 = field({ profileLevel: 9 })
  run4.cardLevels.momentum = 4
  run(run4, 150, { moveX: 1 })
  assert.ok(base(run4) > plain * 1.1)
  const ring = field({ profileLevel: 9 })
  ring.cardLevels.cornered = 4
  for (let i = 0; i < 8; i++) foe(ring, Math.cos(i) * 2, Math.sin(i) * 2)
  run(ring, 7)
  assert.ok(base(ring) > plain * 1.1)
  // It reaches the blow itself, not only the number.
  const blow = (coins: number) => {
    const sim = field({ primary: 'pistol', profileLevel: 9 })
    sim.cardLevels.tooth = 4
    sim.spoils.coins = coins
    const target = foe(sim, 2.4, 0, 9000)
    run(sim, 30, { attack: true }, () => {
      target.x = sim.player.x + 2.4
      target.y = sim.player.y
    })
    return 9000 - target.health
  }
  assert.ok(blow(1000) > blow(0) * 1.1)
  const bones = field()
  bones.cardLevels.splinters = 2
  const [first, second] = [foe(bones, 2, 0, 5), foe(bones, 3.4, 0, 400)]
  bones['hit'](first!, 100, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  run(bones, 30)
  assert.ok(second!.health < 400)
})

test('a deed done in the middle of a run opens its card there and then, once', () => {
  const nailer = DEEDS.find((d) => d.card === 'nailer')!
  const sim = field({ expedition: true, profileLevel: 9, deeds: { bullets: nailer.goal - 1 }, starter: 'pistol' })
  const opened: string[] = []
  sim['count']('bullets')
  opened.push(...sim.events.filter((e) => e.type === 'unsealed').map((e) => e.message!))
  sim['count']('bullets')
  assert.deepEqual(opened, ['nailer'])
  assert.deepEqual(sim.unsealed, ['nailer'])
  sim['drawCards']()
  assert.ok(
    sim.cardChoices.some((c) => c.id === 'nailer'),
    'it lies on the table at the next level',
  )
})

test('counts add up over runs; a chain and a level keep the best one', () => {
  assert.equal(reached('bullets', 20, 30), 50)
  assert.equal(reached('chain', 60, 30), 60)
  const progression = new Progression(null)
  const tally = { ...emptyTally(), bullets: 90, chain: 40, coins: 12.7 }
  progression.finishRun({ outcome: 'death', xp: 0, tally, unsealed: ['ravens', 'nonsense', 'ravens'] })
  progression.finishRun({ outcome: 'death', xp: 0, tally: { bullets: 20, chain: 25 } })
  assert.equal(progression.state.deeds.bullets, 110)
  assert.equal(progression.state.deeds.chain, 40)
  assert.equal(progression.state.deeds.coins, 12)
  assert.deepEqual(
    progression.state.vault.map((c) => c.id),
    ['ravens'],
  )
  assert.equal(progression.unseal('ravens'), false)
  assert.equal(progression.unseal('sun'), false, 'a card from the vault is not won by a deed')
  assert.ok(progression.unseal('bell'))
  // It survives the trip to the disk, and Liv brings it along.
  const again = new Progression(JSON.parse(JSON.stringify(progression.state)))
  assert.deepEqual(again.state.deeds, progression.state.deeds)
  const kit = heroKit(again)
  assert.ok(kit.discoveries.some((c) => c.id === 'bell'))
  assert.equal(kit.deeds.bullets, 110)
})

test('a profile from before the shelf keeps its best chain and its won maps', () => {
  const save = normalizeSave({ bestChain: 72, stats: { victories: 2 }, deeds: { bullets: -4, chain: 'x', coins: 9 } })
  assert.equal(save.deeds.chain, 72)
  assert.equal(save.deeds.wardens, 2)
  assert.equal(save.deeds.bullets, 0)
  assert.equal(save.deeds.coins, 9)
})

test('the report names the seal that came closest in this run, never one that did not move', () => {
  const none = closestDeed({}, {}, () => false)
  assert.equal(none, undefined)
  const near = closestDeed({ bullets: 10, slips: 20 }, { bullets: 60, slips: 20, flyers: 60 }, () => false)
  assert.equal(near?.deed.card, 'ravens')
  assert.deepEqual([near?.from, near?.to], [0, 60])
  assert.equal(closestDeed({}, { flyers: 60 }, (id) => id === 'ravens')?.deed.card, 'stormheron')
  assert.equal(
    closestDeed({}, { flyers: 60 }, (id) => id === 'ravens' || id === 'stormheron'),
    undefined,
  )
})

test('two places on the ground beside four powers and four passives, and the tray sorts the new cards', () => {
  assert.equal(GROUND_SLOTS, 2)
  assert.ok(FIELD_CARDS.every((c) => !isSealed(c.id)))
  const sim = field({ expedition: true, starter: 'pistol' })
  sim.cardLevels.bell = sim.cardLevels.tooth = 2
  const entries = trayEntries(sim, false)
  assert.equal(entries.find((e) => e.id === 'bell')?.kind, 'auto')
  assert.equal(entries.find((e) => e.id === 'tooth')?.kind, 'passive')
})

test('all relic and terrain rewards enter the draw only after their deed and survive a reload', () => {
  for (const { id } of WILD_POWERS) {
    const { count, goal } = DEEDS.find(d => d.card === id)!
    const sim = field({ expedition: true, profileLevel: 9, starter: 'pistol' })
    const inPool = (s: CombatSim) => s['deck']().eligible.filter(c => c.id === id).length
    sim['count'](count, goal - 1)
    assert.equal(inPool(sim), 0, id)
    sim['count'](count, goal)
    assert.equal(inPool(sim), 1, id)
    sim['count'](count, goal)
    assert.deepEqual(sim.unsealed.filter(card => card === id), [id])
    const profile = new Progression(null)
    profile.finishRun({ outcome:'death', xp:0, tally:sim.tally, unsealed:sim.unsealed })
    const loaded = new Progression(JSON.parse(JSON.stringify(profile.state)))
    const again = field({ ...heroKit(loaded), profileLevel:9, expedition:true })
    assert.equal(inPool(again), 1, id)
  }
})
test('one jump past two chest milestones keeps both cards, in their unlock order', () => {
  const sim = field({ expedition:true, profileLevel:9 })
  sim['count']('chests', 9)
  assert.deepEqual(sim.unsealed.filter(c => c === 'runeshell' || c === 'scarab'), ['runeshell', 'scarab'])
})
