import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import type { Disciplines } from '../src/discipline.ts'

const cards = ['viper', 'mire', 'shard', 'frostchain', 'sunspike', 'firefault']
const skills: CombatOptions['skills'] = ['keen', 'harness']
const viper: Disciplines = { weapons: { viper: { practice: 28, learned: ['grip', 'link'] } }, focus: 'viper' }
const stock = cards.map(id => ({ id, rarity: 'Common' }))
const input = { interact: true, moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function trial(seed: number, patch: CombatOptions = {}, banned?: string) {
  const s = new CombatSim({ seed, expedition: true, route: true, stage: 1, profileLevel: 9,
    skills, starter: 'pistol', unlockedManuals: ['pistol'], discoveries: stock, ...patch })
  if (banned) s['banished'].add(banned)
  return openTrial(s, 5)
}

function openTrial(s: CombatSim, quality: 4 | 5, original = true) {
  // Keep the original pool for these exact multi-roll replays. The
  // expanded opening deck is exercised separately below.
  if (original) for (const id of ['knifeflight', 'stonehail', 'earthdrum', 'windboot']) s['banished'].add(id)
  s.dropChest(s.player.x, s.player.y, 'trial', quality)
  for (let i = 0; i < 137 && s.status === 'active'; i++) s.step(input)
  assert.equal(s.status, 'chest')
  const { gifts, coins, grade } = s.haul!
  const hand = gifts.filter(gift => gift.card)
  const ids = hand.map(gift => gift.id)
  assert.equal(grade, quality)
  assert.equal(hand.length, quality === 5 ? 5 : 3)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(s.loadout.length <= s.manualSlots && s.automaticCount <= s.automaticSlots)
  return { s, ids, coins, grades: hand.map(gift => gift.grade) }
}

test('a trial chest keeps its roll and grade without taking the final holster away from a tracked manual', () => {
  const old = trial(3)
  assert.equal(old.ids.at(-1), 'sunspike')
  const planned = trial(3, { disciplines: viper })
  assert.deepEqual(planned.ids, [...old.ids.slice(0, -1), 'viper'])
  assert.deepEqual(planned.s.loadout, ['katana', 'pistol', 'viper'])
  assert.equal(planned.s.currentWeapon, old.s.currentWeapon)
  assert.equal(planned.coins, old.coins)
  assert.deepEqual(planned.grades, old.grades)
  assert.equal(planned.s.trackedSchool, 'viper', 'one half of a pair is still missing')
  assert.deepEqual(trial(3, { disciplines: viper, mirrorStitch: true }).ids, old.ids,
    'an extra holster leaves the original offer intact')
})

test('practice comes first before level two, even with no marks, and never takes a locked or banished card', () => {
  const old = trial(3)
  assert.equal(trial(3, { favorite: 'shard' }).ids.at(-1), 'shard')
  assert.equal(trial(3, { favorite: 'shard', disciplines: viper }).ids.at(-1), 'shard')
  assert.equal(trial(3, { favorite: 'cindermaw', disciplines: viper }).ids.at(-1), 'viper')
  assert.deepEqual(trial(3, { favorite: 'cindermaw' }).ids, old.ids)
  const without = trial(3, {}, 'viper')
  const blocked = trial(3, { favorite: 'viper', disciplines: viper }, 'viper')
  assert.deepEqual(blocked.ids, without.ids)
  assert.ok(!blocked.s.loadout.includes('viper'))
  assert.deepEqual(trial(3, { trackedPair: 'pistol' }).ids, old.ids)
})

test('only the final automatic place can change, and a partner already in the chest never takes two rolls', () => {
  const old = trial(13)
  assert.equal(old.s.automaticCount, 2)
  assert.equal(old.ids.at(-1), 'lightning')
  const paired = trial(13, { disciplines: viper })
  assert.deepEqual(paired.ids, [...old.ids.slice(0, -1), 'mire'])
  assert.deepEqual(paired.grades, old.grades)
  assert.equal(paired.s.automaticCount, 2)
  assert.deepEqual(trial(13, { disciplines: viper, skills: [...skills, 'relay'] }).ids, old.ids)
  assert.deepEqual(trial(13, { disciplines: viper }, 'mire').ids, trial(13, {}, 'mire').ids)
  const first = trial(9, { disciplines: viper })
  assert.ok(first.ids.includes('mire'))
  assert.deepEqual(first.ids, trial(9).ids)
})

test('two empty places only need protection when the lesson and focus are distinct and available', () => {
  const planned = { disciplines: viper, mirrorStitch: true }
  const old = trial(3, planned)
  assert.equal(old.ids.at(-1), 'sunspike')
  const paired = trial(3, { ...planned, favorite: 'shard' })
  assert.deepEqual(paired.ids, [...old.ids.slice(0, -1), 'shard'])
  assert.deepEqual(trial(3, { ...planned, favorite: 'viper' }).ids, old.ids)
  assert.deepEqual(trial(3, { ...planned, favorite: 'cindermaw' }).ids, old.ids)
  assert.deepEqual(trial(3, { ...planned, favorite: 'shard' }, 'viper').ids, trial(3, planned, 'viper').ids)
})

test('two early chests keep normal held upgrades and fill the last place with the unheld choice in either order', () => {
  const shard: Disciplines = { weapons: { shard: { practice: 28, learned: ['grip', 'link'] } }, focus: 'shard' }
  function two(patch: CombatOptions) {
    const s = new CombatSim({ seed: 61, expedition: true, route: true, stage: 1, profileLevel: 9, mirrorStitch: true,
      skills, starter: 'pistol', unlockedManuals: ['pistol'], discoveries: stock, ...patch })
    assert.deepEqual(openTrial(s, 4).ids, ['katana', 'pistol', 'shard'])
    assert.ok(s.closeHaul())
    const { ids } = openTrial(s, 5)
    assert.equal(s.level, 1)
    assert.equal(s.cardLevels.shard, 2)
    assert.equal(s.loadout.length, 4)
    return ids
  }
  const old = two({})
  assert.deepEqual(old, ['katana', 'shard', 'pistol', 'harpoon', 'mire'])
  assert.deepEqual(two({ favorite: 'shard' }), old)
  assert.deepEqual(two({ disciplines: shard }), old)
  const expected = old.map(id => id === 'harpoon' ? 'viper' : id)
  assert.deepEqual(two({ favorite: 'shard', disciplines: viper }), expected)
  assert.deepEqual(two({ favorite: 'viper', disciplines: shard }), expected)
})

test('expanded chest rolls obey both slot limits without buying extra cards or losing quality', () => {
  const seen = new Set<string>()
  for (let seed = 1; seed <= 48; seed++) {
    function chest(plan?: Disciplines) {
      return openTrial(new CombatSim({ seed, expedition: true, route: true, stage: 1, profileLevel: 9,
        skills, starter: 'pistol', unlockedManuals: ['pistol'], discoveries: stock, disciplines: plan }), 5, false)
    }
    const usual = chest()
    const planned = chest(viper)
    assert.equal(planned.coins, usual.coins)
    assert.deepEqual(planned.grades, usual.grades)
    for (const id of planned.ids) seen.add(id)
    assert.ok(!planned.ids.some(id => ['fusepot','stormlash','greenward','ghostbow','nightglass'].includes(id)))
  }
  for (const id of ['knifeflight','stonehail','windboot']) assert.ok(seen.has(id), id)
})
