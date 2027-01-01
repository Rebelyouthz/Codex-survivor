import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, BUILDINGS, ITEMS, type Building, type ItemKind, type RunSummary } from '../src/progression.ts'
import { pattern, phases, ammoPaths } from '../src/workshop.ts'
const stock = { wood: 300, stone: 300, ore: 300, scrap: 300, essence: 300 }
const run: RunSummary = { time: 24, kills: 3, score: 105, depth: 1, level: 2, mode: 'map1' }
function complete(game: Progression, b: Building) {
  for (const phase of BUILDINGS[b].phases)
    assert.ok(game.build(b), b + ' · ' + phase.label + ' · ' + game.buildInfo(b).lock)
}
test('a campaign honours each lesson, not just a visit or a short withdrawal, across saves', () => {
  let game = new Progression({ resources: stock })
  assert.ok(game.findBlade())
  let trips = 0
  for (const [chapter, pair] of phases.entries()) {
    for (const b of pair) {
      if (b !== 'home') {
        const result = { id: 'trip-' + trips++, outcome: 'death' as const, xp: 7, run,
          activity: { seconds: 24, contact: true }, fieldGoal: true }
        assert.ok(game.finishRun(result))
        assert.ok(!game.finishRun(result))
        game = new Progression(game.state)
      }
      assert.equal(game.nextDuty, b)
      assert.equal(game.state.workshop.chapter, chapter)
      assert.ok(!game.visitStation(b))
      complete(game, b)
      assert.ok(game.visitStation(b))
      assert.equal(game.nextDuty, b)
      const next = phases[chapter + 1]?.[0]
      if (next) assert.ok(!game.build(next))
      if (b === 'hearth') assert.ok(game.claimQuest('hearth'))
      else if (b === 'home') assert.ok(game.learnSkill('keen'))
      else if (b === 'forge') {
        assert.ok(game.forge('wrap'))
        assert.equal(game.state.workshop.chapter, 1)
        assert.ok(game.attachMod(game.state.inventory.equipped.melee!, 'wrap', game.state.inventory.items.at(-1)!.id))
      } else if (b === 'questboard') assert.ok(game.research(0))
      else assert.ok(game.commission(b))
      for (const short of [{ ...run, mode: 'quick' as const }, { ...run, time: 2 }]) {
        game.finishRun({ outcome: 'extract', xp: 0, run: short })
        assert.equal(game.nextDuty, b === 'hearth' ? 'home' : undefined)
      }
    }
    assert.equal(game.state.workshop.chapter, chapter + 1)
  }
})
test('raw materials alone cannot buy skills, make ammo or max the forge', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 3, forge: 4 },
    hero: { skillPoints: 9, attributePoints: 9 },
    resources: stock,
  })
  assert.ok(!game.learnSkill('keen'))
  assert.ok(!game.spendAttribute('strength'))
  assert.ok(!game.craftAmmo('hollow'))
  assert.ok(game.claimQuest('hearth'))
  for (const kind of Object.keys(ITEMS) as ItemKind[]) assert.ok(!game.forge(kind))
  assert.ok(!game.craftAmmo('hollow'))
  assert.ok(game.finishRun({ outcome: 'extract', xp: 0, run }))
  assert.ok(!pattern(game.state, 'sun').known)
  assert.ok(!game.forge('sun'))
  assert.ok(game.craftAmmo('hollow'))
  assert.ok(!game.craftAmmo('hollow'))
  assert.ok(!game.craftAmmo('fire'))
  assert.ok(game.forge('smg'))
  assert.equal(game.state.workshop.parts, 0)
  const snapshot = game.state
  assert.ok(!game.upgradeItem(snapshot.inventory.items.at(-1)!.id))
  assert.equal(snapshot, game.state)
  assert.equal(new Set(Object.values(ammoPaths).map((a) => a[1])).size, 7)
  assert.deepEqual(new Progression(game.state).state.workshop.ammo, ['hollow'])
})
test('power mods require field experience with that power and the first circuit', () => {
  const game = new Progression({ buildings: { questboard: 3 }, resources: stock, workshop: { parts: 9 } })
  const play = () => game.finishRun({ outcome: 'death', xp: 0, run, powerPicks: ['aura'] })
  assert.ok(!game.tune('aura', 0))
  play()
  assert.ok(!game.tune('meteor', 0))
  assert.ok(!game.tune('aura', 1))
  assert.ok(game.tune('aura', 0))
  play()
  assert.ok(!game.tune('aura', 1))
  play()
  assert.ok(game.tune('aura', 1))
})
test('legacy saves keep completed out-of-order houses, arsenal and unlocked upgrades', () => {
  const game = new Progression({
    buildings: { forge: 4, questboard: 3, hearth: 3 },
    blueprints: ['sun'],
    tuning: { meteor: 3 },
    hero: { skills: ['keen'] },
  })
  assert.equal(game.state.workshop.chapter, 0)
  assert.ok(game.buildInfo('forge').completed)
  assert.deepEqual(game.state.hero.skills, ['keen'])
  assert.ok(pattern(game.state, 'sun').known)
  assert.equal(new Progression(game.state).state.tuning.meteor, 3)
})
test('a shop shipment and depleted woodland cannot be reset by reloading or extracting instantly', () => {
  const fresh = new Progression({
    coins: 90,
    resources: stock,
    buildings: { shop: 3, forge: 4 },
    workshop: { parts: 30, sorties: 12 },
  })
  assert.ok(!fresh.forge('armor'))
  assert.ok(!fresh.forge('magazine'))
  assert.ok(fresh.buyMaterial('weave'))
  assert.ok(fresh.forge('armor'))
  assert.equal(fresh.state.coins, 66)
  assert.ok(!fresh.buyMaterial('alloy'))
  const saved = new Progression(fresh.state)
  assert.ok(!saved.buyMaterial('alloy'))
  saved.finishRun({ outcome: 'extract', xp: 0, run: { ...run, time: 0 } })
  assert.ok(!saved.buyMaterial('alloy'))
  saved.finishRun({ outcome: 'death', xp: 0, run })
  assert.ok(saved.buyMaterial('alloy'))
  assert.ok(saved.forge('magazine'))
  assert.ok(!saved.forge('magazine'))
})
test('shop shipments are paid once and sold stock survives a reload until a real expedition', () => {
  const game = new Progression({ coins: 110, buildings: { shop: 3 }, workshop: { sorties: 0 } })
  assert.ok(!new Progression({ coins: 110 }).orderStock('wire'))
  assert.ok(!game.orderStock('sun'))
  assert.ok(game.orderStock('wire'))
  assert.ok(game.orderStock('core'))
  assert.ok(game.orderStock('wrap'))
  assert.equal(game.state.inventory.items.at(-1)?.rarity, 'Uncommon')
  const copy = new Progression(game.state)
  assert.equal(copy.state.clinic.wire, 3)
  assert.equal(copy.state.clinic.cores, 1)
  assert.equal(copy.state.coins, 12)
  assert.deepEqual(copy.state.workshop.sold, ['wire', 'core', 'gear'])
  assert.ok(!copy.orderStock('boots'))
  copy.finishRun({ outcome: 'extract', xp: 0, run: { ...run, time: 0 } })
  assert.equal(copy.state.workshop.sold.length, 3)
  copy.finishRun({ outcome: 'death', xp: 0, run })
  assert.equal(copy.state.workshop.sold.length, 0)
  assert.ok(!copy.orderStock('wire'))
})
test('two donors must be distinct, unmounted, identical and free of socketed parts', () => {
  const p = new Progression({
    buildings: { forge: 4 },
    workshop: { parts: 10, alloy: 10, sorties: 8 },
    resources: stock,
  })
  for (const kind of ['pistol', 'pistol', 'pistol', 'magazine', 'wrap'] as const) assert.ok(p.forge(kind))
  const [base, a, b, mag, wrap] = p.state.inventory.items
  assert.ok(p.equip(base.id))
  assert.ok(p.attachMod(a.id, 'magazine', mag.id))
  assert.ok(!p.mergeItems(base.id, a.id, b.id))
  assert.ok(p.attachMod(a.id, 'magazine'))
  assert.ok(p.attachMod(base.id, 'magazine', mag.id))
  assert.ok(!p.mergeItems(base.id, a.id, a.id))
  assert.ok(!p.mergeItems(base.id, a.id, wrap.id))
  assert.ok(!p.mergeItems(a.id, base.id, b.id))
  assert.ok(p.upgradeItem(b.id))
  assert.ok(p.mergeItems(base.id, a.id, b.id))
  assert.equal(p.state.inventory.items.length, 3)
  assert.equal(p.state.inventory.items[0].level, 2)
  assert.equal(p.state.inventory.items[0].mods.magazine, mag.id)
  assert.equal(p.state.inventory.items[0].rarity, 'Uncommon')
})
