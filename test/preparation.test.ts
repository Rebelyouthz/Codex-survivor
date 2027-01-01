import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, Progression, prepared, type RunResult } from '../src/progression.ts'
import { campSpent, campFinds, CAMP_GROUND } from '../src/campFinds.ts'
import { campGoal, deposits, FieldWork } from '../src/field.ts'
import { runXp } from '../src/session.ts'
import { price, canRaise } from '../src/bench.ts'
import { standing } from '../src/heroKit.ts'
import { weaponBonuses } from '../src/equipment.ts'

const fresh = { hero: false, weapon: false }
const ready = { hero: true, weapon: true }
const reload = (game: Progression) => new Progression(JSON.parse(JSON.stringify(game.state)))
const shop = () => new Progression({
  preparation: fresh,
  buildings: { hearth: 3, home: 4, forge: 4 },
  resources: { wood: 10, scrap: 20, ore: 30 },
  hero: { skillPoints: 1, attributePoints: 1 },
  workshop: { parts: 10, couplings: 2, alloy: 1 },
})

test('the first save, actions in camp, unspent points and repeated deaths do not open the stairs', () => {
  const game = new Progression()
  assert.ok(game.findBlade())
  assert.ok(game.remember('a1-entry'))
  assert.deepEqual(reload(game).state.preparation, fresh)
  for (let i = 0; i < 6; i++) game.finishRun({ id: String(i), outcome: 'death', xp: 160 })
  assert.ok(game.state.hero.skillPoints)
  assert.deepEqual(reload(game).state.preparation, fresh)
  assert.equal(game.learnSkill('keen'), false)
  assert.equal(game.spendAttribute('strength'), false)
  assert.deepEqual(game.state.preparation, fresh)
})

test('a spent attribute and a level-two carried weapon count independently and survive salvage', () => {
  const game = shop()
  assert.ok(game.spendAttribute('strength'))
  assert.ok(game.forge('pistol'))
  const gun = game.state.inventory.items[0].id
  assert.ok(game.upgradeItem(gun))
  assert.deepEqual(reload(game).state.preparation, { hero: true, weapon: false })
  assert.ok(game.equip(gun))
  assert.ok(prepared(game.state))
  assert.ok(game.stowRanged())
  assert.ok(game.salvageItem(gun))
  assert.deepEqual(reload(game).state.preparation, ready)
  assert.ok(game.reset())
  assert.deepEqual(reload(game).state.preparation, fresh)
})

test('a calibration survives detachment, and a learned skill completes the alternate path', () => {
  const game = shop()
  assert.ok(game.findBlade())
  assert.ok(game.forge('wrap'))
  const [blade, wrap] = game.state.inventory.items
  assert.ok(game.upgradeItem(wrap.id))
  assert.deepEqual(game.state.preparation, fresh)
  assert.ok(game.attachMod(blade.id, 'wrap', wrap.id))
  assert.ok(game.attachMod(blade.id, 'wrap'))
  assert.deepEqual(reload(game).state.preparation, { hero: false, weapon: true })
  assert.ok(game.learnSkill('keen'))
  assert.ok(prepared(reload(game).state))
})

test('older saves keep ambiguous encounters and proven later progress without receiving items', () => {
  for (const data of [
    { version: 1, hero: { xp: 20 } }, { version: 2, stats: { extractions: 1 } },
    { records: { map1: { kills: 180 } } }, { memories: ['a1-veil'] }, { claimed: ['passage'] },
    { unlockedStage: 2 }, { threat: [1] }, { records: { map1: { time: 359 } } },
  ]) {
    const game = new Progression(data)
    assert.deepEqual(reload(game).state.preparation, ready)
    assert.equal(game.state.inventory.items.length, 0)
  }
  assert.deepEqual(new Progression({ preparation: { hero: 1, weapon: 'true' } }).state.preparation, fresh)
  assert.deepEqual(new Progression({ preparation: fresh, hero: { skills: ['keen'] }, workshop: { calibrated: true } }).state.preparation, ready)
})

function trip(id: string, seconds = 0, kills = 0, contact = false): RunResult {
  return {
    id, stage: 1, outcome: 'extract', activity: { seconds, contact },
    run: { mode: 'map1', kills, time: Math.floor(seconds), level: 1, score: 0, depth: 1 },
    xp: runXp({ kills, elapsed: seconds, level: 1, stage: 1, phase: 1, route: true, status: 'active' }),
  }
}
function harvest(game: Progression, n: number) {
  for (const key of campFinds(n)) {
    const kind = key.split(':')[0] as keyof typeof deposits
    assert.ok(game.gather(kind, deposits[kind].amount, key))
    assert.equal(reload(game).gather(kind, 1, key), false)
  }
}

const safe = (id: string, seconds = 230, kills = 0) => ({
  ...trip(id, seconds, kills), safeReturn: true, fieldGoal: true, secured: { ore: 2 }, loot: { ore: 3 },
})

test('a first relay return keeps the full pack and provides a death-free path through both upgrades', () => {
  const game = new Progression()
  assert.ok(game.findBlade())
  assert.ok(game.finishRun(safe('first')))
  assert.equal(game.state.resources.ore, 5)
  assert.equal(game.state.hero.skillPoints, 1)
  assert.equal(game.state.echoes, 0)
  assert.equal(game.state.signals, 0)
  assert.deepEqual(game.state.stats, { deaths: 0, victories: 0, extractions: 1 })
  assert.deepEqual(game.state.depleted, campSpent(1))
  assert.deepEqual(game.state.completedRuns, ['first'])
  assert.deepEqual(reload(game).state.preparation, fresh)
  harvest(game, 1)
  for (const b of ['hearth', 'home'] as const) {
    for (const _ of BUILDINGS[b].phases) assert.ok(game.build(b))
    assert.ok(game.claimQuest(b))
  }
  assert.ok(game.learnSkill('keen'))
  const points = game.state.hero.skillPoints
  assert.ok(game.finishRun(safe('second', 50, 180)))
  assert.equal(game.state.workshop.chapter, 1)
  assert.equal(game.state.hero.skillPoints, points)
  assert.deepEqual(game.state.depleted, campSpent(2))
  assert.equal(game.state.inventory.items.filter((i) => i.kind === 'pistol').length, 1)
  const pistol = game.state.inventory.equipped.ranged!
  harvest(game, 2)
  assert.ok(game.purchase('timber'))
  assert.ok(game.purchase('chalk'))
  for (const _ of BUILDINGS.stash.phases) assert.ok(game.build('stash'))
  assert.ok(game.visitStation('stash'))
  assert.equal(game.upgradeItem(pistol), false, 'the forge is not built')
  assert.ok(game.commission('stash'))
  assert.equal(game.nextDuty, undefined)
  assert.equal(game.build('forge'), false, 'a new foundation waits for another trip')
  assert.ok(prepared(reload(game).state))
  assert.equal(game.finishRun(safe('late')), false)
})

test('return needs a real gate and one durable run receipt, including after a failed write', () => {
  let failed = true
  const game = new Progression(undefined, () => {
    if (failed) throw Error('disk full')
  })
  const before = game.state
  for (const invalid of [
    safe('early', 229, 179), safe(''), { ...safe('no goal'), fieldGoal: false },
    { ...safe('lost'), outcome: 'death' as const }, { ...safe('quick'), run: { ...safe('').run!, mode: 'quick' as const } },
  ]) assert.equal(game.finishRun(invalid), false)
  assert.throws(() => game.finishRun(safe('saved')), /disk full/)
  assert.equal(game.state, before)
  failed = false
  assert.ok(game.finishRun(safe('saved')))
  const restored = reload(game)
  assert.equal(restored.finishRun(safe('saved')), false)
  assert.equal(restored.state.hero.skillPoints, 1)
  assert.equal(restored.state.workshop.sorties, 1)
  assert.deepEqual(restored.state.completedRuns, ['saved'])
})

test('14 empty withdrawals earn no profile XP, supplies or workshop resets', () => {
  const game = new Progression()
  for (let i = 0; i < 14; i++) assert.ok(game.finishRun(trip('exit-' + i)))
  const s = reload(game).state
  assert.equal(s.hero.xp + s.coins + s.echoes + s.workshop.parts + s.workshop.sorties, 0)
  assert.equal(s.depleted.length, CAMP_GROUND.length)
  assert.equal(s.inventory.items.length, 0)
  assert.deepEqual(s.preparation, fresh)
})

test('first real defeat opens seven sites, then a short unpaid run still keeps its field rewards', () => {
  const game = new Progression()
  assert.ok(game.finishRun({ ...trip('lost', 1, 0, true), outcome: 'death' }))
  assert.deepEqual(game.state.depleted, campSpent(1))
  assert.equal(game.state.echoes, 1)
  assert.equal(game.state.workshop.sorties, 1)
  assert.equal(game.state.workshop.parts, 2)
  const old = game.state
  assert.ok(game.finishRun({
    ...trip('short', 19, 8), outcome: 'death', secured: { wood: 2 }, loot: { wood: 3 },
    spoils: { coins: 7, couplings: 2, finds: [] },
  }))
  assert.equal(game.state.resources.wood, 2)
  assert.equal(game.state.coins, old.coins + 7)
  assert.equal(game.state.workshop.couplings, 2)
  assert.equal(game.state.workshop.sorties, 1)
  assert.equal(game.state.echoes, 1)
  assert.ok(game.state.hero.xp > old.hero.xp)
  assert.ok(game.finishRun(safe('safe')))
  assert.equal(game.state.hero.skillPoints, 0)
  assert.equal(game.state.echoes, 1)
})

test('short losses accumulate across reloads, payouts reset only once per unique run', () => {
  let game = new Progression()
  assert.ok(game.finishRun({ ...trip('start', 1, 0, true), outcome: 'death' }))
  for (let i = 0; i < 8; i++) {
    const loss = { ...trip('short-' + i, 6, 2), outcome: 'death' as const }
    assert.ok(game.finishRun(loss))
    game = reload(game)
    assert.equal(game.finishRun(loss), false)
    assert.equal(game.state.workshop.sorties, i === 7 ? 2 : 1)
  }
  assert.equal(game.state.echoes, 2)
  assert.ok(game.finishRun(trip('slow', 89, 0, true)))
  assert.equal(game.state.workshop.sorties, 2)
  assert.ok(game.finishRun(trip('last', 1)))
  assert.equal(game.state.workshop.sorties, 3)
  assert.ok(game.finishRun(trip('walk', 120)))
  assert.equal(game.state.workshop.sorties, 3)
  assert.ok(game.finishRun({ ...trip('long', 500, 300), fieldGoal: true }))
  assert.equal(game.state.workshop.sorties, 4)
  assert.ok(game.finishRun({ ...trip('goal'), fieldGoal: true }))
  assert.equal(game.state.workshop.sorties, 5)
  assert.ok(game.finishRun({ ...trip('won'), outcome: 'victory' }))
  assert.equal(game.state.workshop.sorties, 6)
  assert.equal(game.state.echoes, 2)
})

test('the 45-second threshold requires twelve kills and payment survives an interrupted save', () => {
  const opening = new Progression()
  assert.ok(opening.finishRun(trip('eleven', 45, 11)))
  assert.equal(opening.state.workshop.sorties, 0)
  let interrupted = true
  const p = new Progression(opening.state, () => {
    if (interrupted) throw Error('unavailable')
  })
  const before = p.state
  const last = trip('twelve', 1, 1)
  assert.throws(() => p.finishRun(last), /unavailable/)
  assert.equal(p.state, before)
  interrupted = false
  assert.ok(p.finishRun(last))
  assert.equal(p.state.workshop.sorties, 1)
  assert.equal(reload(p).finishRun(last), false)
  assert.deepEqual(reload(p).state.workshop.effort, { ticks: 0, kills: 0, contact: false })
  assert.ok(p.finishRun(trip('one-short', 44, 12)))
  assert.equal(p.state.workshop.sorties, 1)
  assert.ok(p.finishRun(trip('last-second', 1)))
  assert.equal(p.state.workshop.sorties, 2)
})

test('practice and Endless never consume banked campaign effort', () => {
  const p = new Progression()
  assert.ok(p.finishRun(trip('partial', 30, 11)))
  const effort = p.state.workshop.effort
  for (const mode of ['quick', 'endless'] as const) {
    const run = { ...trip('other', 90, 12).run!, mode }
    assert.ok(p.finishRun({ id: mode, run, outcome: 'extract', xp: 20 }))
    assert.deepEqual(reload(p).state.workshop.effort, effort)
  }
  assert.equal(p.state.workshop.sorties, 1)
  assert.ok(p.finishRun(trip('campaign', 15, 1)))
  assert.equal(p.state.workshop.sorties, 2)
})

test('the Forge reserves one coupling and shows only the upgrade balance until calibration', () => {
  const game = shop()
  assert.ok(game.findBlade())
  assert.ok(game.forge('wrap'))
  const [blade, wrap] = game.state.inventory.items
  const cost = () => price(game.state, game.state.inventory.items[1]).find((p) => p.icon === 'couplings')!
  assert.equal(cost().have, 1)
  assert.ok(game.upgradeItem(wrap.id))
  assert.equal(cost().have, 0)
  assert.equal(canRaise(game.state, game.state.inventory.items[1]), false)
  const saved = game.state
  assert.equal(game.upgradeItem(wrap.id), false)
  assert.equal(game.state, saved)
  assert.equal(game.repairGrip(), false)
  assert.ok(game.attachMod(blade.id, 'wrap', wrap.id))
  assert.equal(game.state.workshop.couplings, 0)
  assert.ok(game.finishRun({ outcome: 'extract', xp: 0, spoils: { coins: 0, finds: [], couplings: 1 } }))
  assert.equal(cost().have, 1)
  assert.ok(game.upgradeItem(wrap.id))
})

test('a stranded Forge can bind an existing grip once, even after reloading and removing it', () => {
  const game = new Progression({
    version: 2,
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    claimed: ['hearth', 'home', 'forge'],
    workshop: { chapter: 1, visited: ['stash'], couplings: 0 },
    inventory: {
      items: [{ id: 'k', kind: 'katana' }, { id: 'w', kind: 'wrap', level: 3 }],
      equipped: { melee: 'k' },
    },
  })
  const before = game.state
  const goal = campGoal(game, new FieldWork(true), { x: 0, y: 0 })
  assert.equal(goal.node?.kind, 'forge')
  assert.match(goal.title, /free/)
  assert.ok(game.repairGrip())
  assert.equal(game.state.inventory.items[0].mods.wrap, 'w')
  assert.equal(game.state.inventory.items.length, before.inventory.items.length)
  assert.deepEqual(game.state.resources, before.resources)
  assert.equal(game.state.workshop.couplings, 0)
  assert.equal(game.salvageItem('w'), false)
  assert.equal(game.repairGrip(), false)
  assert.ok(game.attachMod('k', 'wrap'))
  assert.equal(reload(game).repairGrip(), false)
  assert.equal(game.attachMod('k', 'wrap', 'w'), false)
})

test('the first two camp budgets buy both level-two weapons and both fittings without field drops', () => {
  const game = new Progression()
  assert.ok(game.findBlade())
  for (const n of [1, 2]) {
    const run = trip('budget-' + n, 20, 0, true)
    // The second trip needs a real objective under the new return rules.
    assert.ok(game.finishRun({ ...run, outcome: n === 1 ? 'death' : 'extract', fieldGoal: n === 2 }))
    harvest(game, n)
    if (n === 2) {
      assert.ok(game.remember('trader'))
      assert.ok(game.purchase('timber'))
      assert.ok(game.purchase('chalk'))
    }
    if (n === 1) {
      for (const _ of BUILDINGS.hearth.phases) assert.ok(game.build('hearth'))
      assert.ok(game.claimQuest('hearth'))
      for (const _ of BUILDINGS.home.phases) assert.ok(game.build('home'))
    } else {
      for (const _ of BUILDINGS.stash.phases) assert.ok(game.build('stash'))
      assert.ok(game.visitStation('stash') && game.commission('stash'))
      assert.ok(game.finishRun({ ...trip('lost', 20, 0, true), outcome: 'death' }))
      assert.equal(game.state.workshop.sorties, 2, 'no third materials payout')
      for (const _ of BUILDINGS.forge.phases) assert.ok(game.build('forge'))
      assert.ok(game.visitStation('forge'))
    }
    if (n === 1) {
      assert.ok(game.claimQuest('home'))
      assert.ok(game.learnSkill('keen'))
      assert.equal(game.state.coins, 33)
      assert.equal(game.state.workshop.parts, 2)
      const first = standing(game)
      assert.equal(first.health, 87)
      assert.equal(first.hit('katana').toFixed(2), '12.27')
    } else assert.ok(game.claimQuest('forge') && game.claimQuest('merchant'))
  }
  const { melee, ranged } = game.state.inventory.equipped
  const before = game.state
  for (const slot of ['wrap', 'guard'] as const) {
    assert.ok(game.forge(slot))
    assert.ok(game.attachMod(melee!, slot, game.state.inventory.items.at(-1)!.id))
  }
  assert.equal(game.nextDuty, undefined)
  assert.equal(game.state.inventory.items.find(i => i.id === melee)!.level, 2)
  assert.ok(game.upgradeItem(ranged!))
  for (const key of ['wood', 'ore', 'scrap'] as const)
    assert.equal(before.resources[key] - game.state.resources[key], key === 'scrap' ? 5 : 1)
  assert.equal(before.workshop.parts - game.state.workshop.parts, 3)
  assert.equal(before.workshop.alloy - game.state.workshop.alloy, 1)
  assert.equal(before.workshop.couplings - game.state.workshop.couplings, 2)
  assert.ok(game.claimQuest('tuning'))
  assert.equal(game.state.coins, 53)
  assert.equal(game.state.workshop.parts, 6)
  const second = standing(game)
  assert.equal(second.health, 106)
  assert.equal(second.hit('katana').toFixed(2), '17.03')
  assert.equal(second.hit('pistol').toFixed(2), '18.98')
  const { items } = game.state.inventory
  assert.equal(weaponBonuses(items, items.find((item) => item.id === melee)).speed, 1.18)
  assert.ok(prepared(reload(game).state))
})
