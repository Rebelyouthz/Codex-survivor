import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, Progression, type Building } from '../src/progression.ts'

function complete(game: Progression, building: Building) {
  while (!game.buildInfo(building).completed) {
    assert.equal(game.build(building), true)
  }
}

function supply(game: Progression) {
  for (const resource of ['wood', 'stone', 'ore', 'scrap', 'essence'] as const) {
    assert.equal(game.gather(resource, 500), true)
  }
}

test('hideout starts empty and a dependent building requires a commissioned prerequisite', () => {
  const game = new Progression()
  assert.equal(game.state.buildings.hearth, 0)
  assert.equal(game.state.resources.wood, 0)
  supply(game)
  assert.equal(game.build('forge'), false)
  assert.equal(game.build('hearth'), true)
  assert.equal(game.build('forge'), false)
  complete(game, 'hearth')
  assert.equal(game.state.buildings.hearth, BUILDINGS.hearth.phases.length)
  assert.equal(game.build('forge'), false)
  assert.equal(game.build('home'), true)
})

test('construction refuses a phase if resources are missing', () => {
  const game = new Progression()
  assert.equal(game.build('hearth'), true)
  const before = game.state
  assert.equal(game.build('hearth'), false)
  assert.equal(game.state, before)
})

test('a failed save leaves the previous snapshot and inventory intact', () => {
  const game = new Progression(undefined, () => {
    throw new Error('Storage unavailable')
  })
  assert.throws(() => game.gather('wood', 5), /Storage unavailable/)
  assert.equal(game.state.resources.wood, 0)
})

test('normalization preserves valid values and rejects malformed persisted data', () => {
  const game = new Progression({
    resources: { wood: 12, stone: -15, ore: 'bad' },
    buildings: { hearth: 900 },
    milestones: [1, 1, 3, 10],
    hero: { attributes: { strength: 2, precision: null } },
  })
  assert.equal(game.state.resources.wood, 12)
  assert.equal(game.state.resources.stone, 0)
  assert.equal(game.state.resources.ore, 0)
  assert.equal(game.state.buildings.hearth, BUILDINGS.hearth.phases.length)
  assert.equal(game.state.hero.attributes.strength, 2)
  assert.equal(game.state.hero.attributes.precision, 0)
  assert.deepEqual(game.state.milestones, [1, 10])
})

test('death preserves XP and secured loot while a run ID is credited once', () => {
  const game = new Progression({ buildings: { home: 4 } })
  const run = { id: 'run-1', outcome: 'death' as const, xp: 200, loot: { ore: 8 }, secured: { ore: 2 } }
  assert.equal(game.finishRun(run), true)
  assert.equal(game.state.stats.deaths, 1)
  assert.equal(game.state.resources.ore, 2)
  assert.equal(game.state.hero.level, 2)
  assert.equal(game.spendAttribute('strength'), true)
  assert.equal(game.state.hero.attributes.strength, 1)
  assert.equal(game.learnSkill('dash'), true)
  assert.equal(game.learnSkill('dash'), false)
  assert.equal(game.finishRun(run), false)
  assert.equal(game.state.stats.deaths, 1)
})

test('endless milestones pay once, including minute 11 and onward', () => {
  const game = new Progression()
  assert.equal(game.awardMilestone(3), false)
  assert.equal(game.awardMilestone(1), true)
  const reloaded = new Progression(game.state)
  assert.equal(reloaded.awardMilestone(1), false)
  assert.equal(reloaded.awardMilestone(11), true)
  assert.deepEqual(reloaded.state.milestones, [1, 11])
})

test('forge keeps weapon, rune level, rarity and tier as distinct equipment properties', () => {
  const game = new Progression({ workshop: { chapter: 5, parts: 100, weave: 25, alloy: 25, sorties: 10 } })
  supply(game)
  assert.equal(game.forge('katana'), false)
  complete(game, 'hearth')
  complete(game, 'forge')
  assert.equal(game.forge('katana'), true)
  assert.equal(game.forge('katana'), true)
  assert.ok(game.forge('katana'))
  const [base, duplicate, third] = game.state.inventory.items.filter((item) => item.kind === 'katana')
  assert.equal(game.upgradeItem(base.id), true)
  assert.equal(game.mergeItems(base.id, duplicate.id, third.id), true)
  assert.equal(game.equip(base.id), true)
  assert.equal(game.forge('ember-rune'), true)
  const rune = game.state.inventory.items.find((item) => item.kind === 'ember-rune')!
  assert.equal(game.socketRune(base.id, rune.id), true)
  assert.equal(game.salvageItem(rune.id), false)
  const item = game.state.inventory.items.find((item) => item.id === base.id)!
  assert.equal(item.level, 2)
  assert.equal(item.rarity, 'Uncommon')
  assert.equal(item.tier, 1)
  assert.equal(item.runeId, rune.id)
  assert.equal(game.state.inventory.equipped.melee, base.id)
})

test('pet progression persists and forbids simultaneous expedition and patrol', () => {
  const game = new Progression({ workshop: { chapter: 5, parts: 100, weave: 25, alloy: 25, sorties: 10 } })
  supply(game)
  complete(game, 'hearth')
  complete(game, 'hatchery')
  assert.equal(game.findEgg('mossling'), true)
  const id = game.state.pets[0].id
  assert.equal(game.petCare(id), true)
  assert.equal(game.state.pets[0].stage, 'juvenile')
  assert.equal(game.petCare(id), true)
  assert.equal(game.assignPet(id, 'expedition'), true)
  assert.equal(game.findEgg('mossling'), true)
  const second = game.state.pets[1].id
  assert.equal(game.petCare(second), true)
  assert.equal(game.petCare(second), true)
  assert.equal(game.assignPet(second, 'expedition'), false)
  assert.equal(game.assignPet(second, 'patrol'), true)
  assert.equal(game.breedPets(id, second), false)
  assert.equal(game.finishRun({ outcome: 'death', xp: 0 }), true)
  // The one that came along keeps its place until it is told to stay.
  assert.equal(game.state.pets[0].assignment, 'expedition')
  assert.equal(game.assignPet(id, 'home'), true)
  assert.equal(game.assignPet(second, 'home'), true)
  assert.equal(game.breedPets(id, second), true)
  assert.equal(new Progression(game.state).state.pets[2].stage, 'egg')
})

test('trading stock requires the completed shop and debits scrap once', () => {
  const game = new Progression({ workshop: { chapter: 5, parts: 100, weave: 25, alloy: 25, sorties: 10 } })
  supply(game)
  assert.equal(game.trade('wood-bundle'), false)
  complete(game, 'hearth')
  complete(game, 'stash')
  complete(game, 'shop')
  const before = game.state.resources
  assert.equal(game.trade('wood-bundle'), true)
  assert.equal(game.state.resources.wood, before.wood + 5)
  assert.equal(game.state.resources.scrap, before.scrap - 3)
})

test('installed implants persist and cannot be purchased twice', () => {
  const game = new Progression({ workshop: { chapter: 5, parts: 100, weave: 25, alloy: 25, sorties: 10 } })
  supply(game)
  assert.equal(game.installImplant('hydraulic-legs'), false)
  complete(game, 'hearth')
  complete(game, 'forge')
  complete(game, 'questboard')
  complete(game, 'ripperdoc')
  assert.equal(game.installImplant('hydraulic-legs'), false)
  const supplied = new Progression({ ...game.state, clinic: { wire: 3 } })
  assert.equal(supplied.installImplant('hydraulic-legs'), true)
  assert.equal(supplied.state.clinic.wire, 0)
  const reloaded = new Progression(supplied.state)
  assert.deepEqual(reloaded.state.hero.implants, ['hydraulic-legs'])
  assert.equal(reloaded.installImplant('hydraulic-legs'), false)
})

test('a save that had won the third map before the fourth was found may go there at once', () => {
  const won = structuredClone(new Progression().state) as unknown as Record<string, unknown>
  won.unlockedStage = 3
  won.threat = [1, 1, 0]
  assert.equal(new Progression(won as never).state.unlockedStage, 3, 'the third is open but not won')
  won.threat = [1, 1, 1]
  assert.equal(new Progression(won as never).state.unlockedStage, 4)
  won.threat = [1, 1, 0]
  ;(won.records as Record<string, unknown>).map3 = { time: 512, kills: 900, score: 12000, depth: 0, level: 17 }
  delete (won.records as Record<string, unknown>).map4
  const saved = new Progression(won as never).state
  assert.equal(saved.unlockedStage, 4)
  assert.equal(saved.records.map4.time, 0)
})

test('victories unlock the next expedition once and reject progression through a locked stage', () => {
  const game = new Progression()
  assert.equal(game.state.unlockedStage, 1)
  assert.equal(game.finishRun({ stage: 2, outcome: 'victory', xp: 0 }), false)
  assert.equal(game.finishRun({ stage: 1, outcome: 'death', xp: 0 }), true)
  assert.equal(game.state.unlockedStage, 1)
  assert.equal(game.finishRun({ stage: 1, outcome: 'victory', xp: 0 }), true)
  assert.equal(game.state.unlockedStage, 2)
  assert.equal(game.finishRun({ stage: 2, outcome: 'victory', xp: 0 }), true)
  assert.equal(game.finishRun({ stage: 3, outcome: 'victory', xp: 0 }), true)
  assert.equal(new Progression(game.state).state.unlockedStage, 4)
  assert.equal(game.finishRun({ stage: 4, outcome: 'victory', xp: 0 }), true)
  assert.equal(game.state.unlockedStage, 4)
})

test('personal cabin requires the hearth and is directly buildable', () => {
  const game = new Progression()
  supply(game)
  assert.equal(game.build('home'), false)
  complete(game, 'hearth')
  complete(game, 'home')
  assert.equal(game.buildInfo('home').completed, true)
})

test('the mission board opens card research only once and saves discovered powers', () => {
  const camp = new Progression({ resources: { essence: 9 }, buildings: { hearth: 3, questboard: 2 } })
  assert.equal(camp.research(0.999), false)
  const built = new Progression({ resources: { essence: 9 }, buildings: { hearth: 3, questboard: 3 } })
  assert.equal(built.research(0.999), true)
  assert.equal(built.state.research[0].rarity, 'Mythical')
  assert.equal(built.state.resources.essence, 6)
  assert.equal(new Progression(built.state).state.research.length, 1)
  assert.ok(built.research(0.1))
  assert.equal(built.research(0.2), false)
  assert.equal(built.state.resources.essence, 3)
})

test('contract rewards cannot be collected before the work, or twice after saving', () => {
  const camp = new Progression()
  assert.equal(camp.claimQuest('hearth'), false)
  const built = new Progression({ buildings: { hearth: 3 } })
  assert.equal(built.claimQuest('hearth'), true)
  assert.ok(built.state.resources.scrap > 0)
  assert.equal(new Progression(built.state).claimQuest('hearth'), false)
})

test('a crafted prism can be equipped and restored with its muzzle, a katana rejects that part', () => {
  const game = new Progression({
    workshop: { parts: 10, weave: 25, alloy: 25, sorties: 10 },
    resources: { ore: 40, scrap: 40, essence: 40 },
    buildings: { forge: 4, hearth: 3 },
  })
  assert.ok(game.findBlade())
  assert.ok(game.forge('prism'))
  assert.ok(game.forge('muzzle'))
  const [blade, prism, mod] = game.state.inventory.items
  assert.ok(game.equip(prism.id))
  assert.equal(game.attachMod(blade.id, 'muzzle', mod.id), false)
  assert.ok(game.attachMod(prism.id, 'muzzle', mod.id))
  assert.equal(new Progression(game.state).state.inventory.items[1].mods.muzzle, mod.id)
})

test('reset gives the opening profile and writes the reset through to storage', () => {
  let saved: unknown
  const p = new Progression(undefined, (value) => {
    saved = value
  })
  p.finishRun({ outcome: 'death', xp: 100 })
  assert.equal(p.state.stats.deaths, 1)
  assert.equal(p.reset(), true)
  assert.deepEqual(p.state, new Progression().state)
  assert.deepEqual(new Progression(saved).state, p.state)
})

test('campaign samples can replay field egg traits without changing normal progression', () => {
  const receipt = {
    id: 'egg-sample',
    outcome: 'victory' as const,
    xp: 0,
    spoils: { coins: 0, couplings: 0, finds: [], eggs: [{ species: 'mossling' as const, grade: 1 }] },
  }
  function collect(roll: number) {
    const p = new Progression()
    assert.ok(p.finishRun(receipt, () => roll))
    assert.ok(!p.finishRun(receipt, () => assert.fail('duplicate egg rolled')))
    return new Progression(p.state).state.pets[0].traits
  }
  assert.deepEqual(collect(0.13), collect(0.13))
  assert.notDeepEqual(collect(0.13), collect(0.91))
})
