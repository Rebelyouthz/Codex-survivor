import { Companion } from '../src/companion.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, VAULT, petSlot } from '../src/combat.ts'
import { cardMetric } from '../src/presentation.ts'
import { lootIcon } from '../src/rewards.ts'
const all = VAULT.filter((c) => petSlot(c.id))
const discoveries = all.map(({ id, rarity }) => ({ id, rarity }))
function make() {
  const sim = new CombatSim({
    seed: 13,
    expedition: true,
    discoveries,
    pet: { level: 5, species: 'grim', traits: [], grade: 0 },
  })
  Object.assign(sim.player, { aimX: 1, aimY: 0 })
  return sim
}
function enemy(s: CombatSim, x: number, y: number, kind: 'wing' | 'grunt' | 'brute' = 'grunt') {
  s['spawnEnemy'](kind, 3, 0)
  const target = s['activeEnemies'].at(-1)!
  Object.assign(target, {
    kind,
    x: s.player.x + x,
    y: s.player.y + y,
    attackTimer: 0,
    telegraph: 0,
    health: 500,
    maxHealth: 500,
  })
  return target
}
const deck = (s: CombatSim) => s['deck']().eligible.filter((c) => petSlot(c.id))
test('commands and reactions need a pet and occupy one dedicated slot each even with no room for hero cards', () => {
  assert.equal(all.length, 6)
  assert.equal(deck(new CombatSim({ seed: 13, discoveries })).length, 0)
  const s = make()
  s.passiveSlots = 0
  assert.equal(deck(s).length, 6)
  for (const def of all) {
    assert.match(cardMetric({ ...def, level: 0, nextLevel: 1 }, {}), /[0-9]/)
    assert.ok(!lootIcon(def.id).includes('undefined'))
  }
  s.cardLevels['watch-eye'] = 2
  assert.equal(deck(s).length, 4)
  s.cardLevels['fell-joint'] = 3
  assert.deepEqual(
    deck(s)
      .map((c) => c.id)
      .sort(),
    ['fell-joint', 'watch-eye'],
  )
  assert.equal(s.passives, 0)
})
test('on call, Fetch claims only one landed item, ahead of Liv, without duplicating loot', () => {
  const s = make()
  s.cardLevels['fetch-find'] = 1
  for (const [x, kind] of [
    [2, 'xp'],
    [-3, 'find'],
    [4, 'ore'],
    [5, 'find'],
    [2.5, 'find'],
  ] as const) {
    s['spawnPickup'](s.player.x + x, s.player.y, kind, 1)
    Object.assign(s['activePickups'].at(-1)!, { landed: x !== 2.5, claimed: false })
  }
  s.callCharge = 1
  s['updatePet'](s.pet!, { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false, call: true })
  assert.deepEqual(
    s['activePickups'].map((p) => p.claimed),
    [false, false, false, true, false],
  )
  assert.equal(s.callCharge, 0)
  assert.ok(s.call.id)
})
test('a joint strike leaves the rear and second targets alone and the lane only parts lesser foes', () => {
  const s = make(),
    rear = enemy(s, -2, 0),
    first = enemy(s, 2, 0),
    second = enemy(s, 3, 0),
    heavy = enemy(s, 2, 1, 'brute')
  s.cardLevels['fell-joint'] = 1
  s['commandPet'](s.pet!)
  assert.ok(first.health < 500 && first.chill === 2)
  assert.equal(second.health + rear.health, 1000)
  delete s.cardLevels['fell-joint']
  s.cardLevels['lead-home'] = 1
  s['commandPet'](s.pet!)
  assert.ok(second.knockY > 0 && !rear.knockY && !heavy.knockY)
})
test('markers choose the closest loose material or a winding attack behind Liv', () => {
  const s = make()
  s.cardLevels['trail-nose'] = 2
  for (const [x, kind] of [
    [2, 'coin'],
    [5, 'ore'],
    [3, 'wood'],
  ] as const) {
    s['spawnPickup'](s.player.x + x, s.player.y, kind, 1)
    Object.assign(s['activePickups'].at(-1)!, { claimed: false, landed: true })
  }
  s['petSense']()
  assert.equal(s.petSignal.kind, 'scent')
  assert.equal(s.petSignal.x, s.player.x + 3)
  delete s.cardLevels['trail-nose']
  s.cardLevels['watch-eye'] = 2
  enemy(s, 1, 0).telegraph = 0.8
  const rear = enemy(s, -4, 0)
  rear.telegraph = 0.6
  s['petSense']()
  assert.equal(s.petSignal.kind, 'danger')
  assert.equal(s.petSignal.x, rear.x)
})
test('Wing Guard disrupts only the first of two simultaneous dives', () => {
  const s = make(),
    first = enemy(s, 3, 0, 'wing'),
    second = enemy(s, 4, 0, 'wing')
  s.cardLevels['wing-guard'] = 1
  s['flyShrike'](first)
  s['flyShrike'](second)
  assert.ok(first.held > 0 && !first.telegraph)
  assert.ok(second.telegraph > 0)
  assert.equal(s.petSignal.kind, 'intercept')
})
test('a champion is identified by its actual temper both for Hunt and for lane immunity', () => {
  const s = make(),
    near = enemy(s, 1, 0),
    champ = enemy(s, 3, 0)
  Object.assign(champ, { temper: 'iron' })
  const pet = new Companion({ level: 10, grade: 0, traits: [], species: 'grim', school: 'hunting' })
  assert.equal(pet['find'](s['pack'], 6)?.id, champ.id)
  assert.ok(pet['force'](champ) > pet['force'](near) * 1.35)
  s.cardLevels['lead-home'] = 1
  s['commandPet'](s.pet!)
  assert.equal(champ.knockY, 0)
})
