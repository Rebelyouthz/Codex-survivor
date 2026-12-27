import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { SurveyBook, fieldPins } from '../src/expeditionMap.ts'
import { recipeRoute } from '../src/recipeRoute.ts'
import { Progression } from '../src/progression.ts'
import { bankedOnLoss } from '../src/goods.ts'

function profile(ore = 0, scrap = 0) {
  return new Progression({ resources: { ore, scrap }, buildings: { forge: 4 }, workshop: { parts: 10, sorties: 12 } })
}
const run = () => new CombatSim({ expedition: true, route: true, stage: 1, profileLevel: 6, seed: 123 })
const woods = () => new CombatSim({ perimeter: true, expedition: true, seed: 23 })

test('recipe checks current stores, pack and the same odd loss split as settlement', () => {
  const s = run(),
    g = profile(1, 0),
    f = new FieldWork(false, 1)
  const before = JSON.stringify(g.state)
  s.securedLoot.ore = 1
  s.securedLoot.scrap = 3
  const r = recipeRoute('pistol', g.state, s, f)!
  assert.ok(r.ready && r.risky)
  assert.equal(r.node, undefined)
  assert.deepEqual(
    r.rows.filter((a) => a.pack).map((a) => a.risk),
    [1, 2],
  )
  assert.equal(bankedOnLoss('essence', 7), 7)
  assert.equal(bankedOnLoss('goldOre', 1), 1)
  assert.equal(bankedOnLoss('stone', 7), 3)
  s.securedLoot.ore = 2
  s.securedLoot.scrap = 4
  assert.equal(recipeRoute('pistol', g.state, s, f)?.risky, false)
  assert.equal(JSON.stringify(g.state), before)
})
test('real forge requirements include plate materials and precision parts', () => {
  const s = woods(),
    g = profile(20, 20),
    f = new FieldWork(true)
  const noAlloy = recipeRoute('magazine', g.state, s, f)!
  assert.equal(noAlloy.ready, false)
  assert.equal(noAlloy.node, undefined)
  assert.ok(noAlloy.rows.some((r) => r.label === 'Star alloy' && r.need === 1))
  assert.equal(g.forge('magazine'), false)
  assert.equal(recipeRoute('pistol', g.state, s, f)?.node?.kind, 'forge')
  assert.equal(g.forge('pistol'), true)
  assert.equal(recipeRoute('sun', new Progression().state, s, f), undefined)
})
test('depletion and collected supplies move the forge waypoint without minting loot', () => {
  const s = woods(),
    g = profile(),
    f = new FieldWork(true),
    book = new SurveyBook()
  book.track('pistol')
  const read = () => book.read(s, f, g)
  const first = read().recipe!.node!
  assert.ok(first && ['scrap', 'ore'].includes(first.kind))
  first.cooldown = Infinity
  assert.notEqual(read().recipe?.node, first)
  for (const n of f.nodes) if (n.kind === 'ore') n.cooldown = Infinity
  assert.equal(read().recipe?.node?.kind, 'scrap')
  s.securedLoot.scrap = 20
  assert.equal(read().recipe?.node?.kind, 'scrap')
  assert.equal(g.state.resources.scrap, 0)
  const done = book.read(s, f, profile(2, 2))
  assert.equal(
    done.pin?.anchor,
    f.nodes.find((n) => n.kind === 'forge'),
  )
  assert.equal(book.focus?.type, 'home')
  book.track('pistol')
  assert.equal(book.focus, undefined)
  assert.equal(read().recipe, undefined)
})
test('a pinned chest survives its layer being hidden but expires on pickup or a change of floor', () => {
  const s = run(),
    f = new FieldWork(false, 1),
    g = profile(),
    book = new SurveyBook()
  s.dropChest(1, 3, 'champion', 1)
  const read = () => book.read(s, f, g)
  const chest = read().pins.find((a) => a.type === 'chest')!
  assert.ok(chest)
  book.follow(chest)
  book.hidden.add('chest')
  book.zoom = true
  assert.equal(read().pin?.anchor, chest.anchor)
  assert.ok(read().pins.some((a) => a.type === 'chest'))
  s.chests[0].openedAt = 1
  assert.equal(read().pin, undefined)
  s.chests[0].openedAt = -1
  assert.equal(
    read().pins.some((a) => a.type === 'chest'),
    false,
  )
  book.hidden.clear()
  book.follow(chest)
  assert.ok(read().pin)
  s.phase = 2
  assert.equal(read().pin, undefined)
  s.phase = 1
  assert.equal(read().pin, undefined)
  assert.equal(book.zoom, true)
})
test('an active Warden takes priority over tracking, then releases the waypoint', () => {
  const s = run(),
    f = new FieldWork(false, 1),
    g = profile(),
    book = new SurveyBook()
  book.track('pistol')
  assert.ok(book.read(s, f, g).pin)
  s['spawnEnemy']('boss', 6)
  const during = book.read(s, f, g)
  assert.ok(during.urgent && during.pin)
  assert.equal(Object.is(book.focus, undefined), true)
  s['releaseEnemy'](s['activeEnemies'].find((e) => e.kind === 'boss')!)
  book.read(s, f, g)
  assert.equal(book.focus?.type, 'ingredient')
})
test('passages keep their own exits and never borrow a resource from the parent field', () => {
  const s = new CombatSim({ expedition: true, passage: 'trail', stage: 1 }),
    f = new FieldWork(false, 1),
    book = new SurveyBook()
  book.track('pistol')
  const g = profile(),
    read = () => book.read(s, f, g)
  assert.equal(read().recipe?.node, undefined)
  assert.equal(read().pins.find((a) => a.type === 'passage')?.label, 'Sealed arch')
  s.passage!.clear = true
  assert.equal(read().pins.find((a) => a.type === 'passage')?.label, 'Open passage')
})
test('the first stair marker uses the actual seal requirement and guard', () => {
  const s = new CombatSim({ route: true, stage: 1, expedition: true, ringbreaker: true }),
    f = new FieldWork(false, 1)
  s.objectives[0].complete = true
  const door = s.activeObjective!
  assert.equal(door.id, 'door1')
  const stair = () => fieldPins(s, f).find((a) => a.type === 'passage')?.label
  assert.match(stair()!, new RegExp(s.passageGoal(door) + ' kills'))
  s.kills = s.passageGoal(door)
  assert.doesNotMatch(stair()!, /kills/)
  if (s.guardian) assert.match(stair()!, /Ringbreaker/)
})

test('survey cover counts each collider once and drops destroyed scenery on the next visit', async () => {
  const { World } = await import('../src/world.ts')
  const { Scene } = await import('three')
  const world = new World(new Scene())
  try {
    world.setBiome('salisbury', 94, 1)
    const before = world.surveyCover(39)
    assert.ok(before.length > 0)
    assert.equal(new Set(before.map((p) => p.x + ':' + p.z)).size, before.length)
    const rock = before.find((p) => p.kind === 'rock')!
    for (let i = 0; i < 5; i++) world.impact(rock.x - 0.01, rock.z, rock.x + 0.01, rock.z, 4)
    assert.ok(!world.surveyCover(39).some((p) => p.x === rock.x && p.z === rock.z))
    assert.ok(world.surveyCover(6).every((p) => Math.hypot(p.x, p.z) <= 6))
  } finally {
    world.dispose()
  }
})

test('the waterwheel diamond follows the actual replacement and expires on harvest', () => {
  const sim = woods(),
    book = new SurveyBook()
  const game = new Progression({ buildings: { hearth: 3 }, workshop: { sorties: 12 } })
  assert.ok(game.orderMill('ore'))
  assert.ok(
    game.finishRun({
      outcome: 'death',
      xp: 0,
      run: { mode: 'map1', time: 55, kills: 24, level: 2, depth: 1, score: 400 },
      fieldGoal: true,
    }),
  )
  const saved = new Progression(game.state)
  const { workshop, depleted } = saved.state
  const f = new FieldWork(true, 0, depleted)
  const field = new FieldWork(false)
  const read = () => book.read(sim, f, saved)
  const pin = read().pins.find((a) => a.type === 'harvest')!
  assert.equal(pin.label, 'Waterwheel · 4 ore')
  assert.equal(field.millDelivery(workshop), undefined)
  const site = f.millDelivery(workshop)!
  assert.equal(pin.anchor, site)
  book.follow(pin)
  assert.equal(read().pin?.anchor, site)
  site.cooldown = Infinity
  assert.equal(read().pin, undefined)
  assert.equal(book.tracking, false)
  assert.equal(
    read().pins.some((a) => a.type === 'harvest'),
    false,
  )
})

test('the detour appears only after discovering it and follows the saved puzzle state', () => {
  const s = run(), g = profile(), f = new FieldWork(false,1), book = new SurveyBook()
  const pin = () => book.read(s,f,g).pins.find(p => p.anchor === s.vaultSite)
  assert.equal(pin(),undefined)
  assert.ok(g.archiveStep(1))
  assert.equal(pin()?.label,'Detour · Solve inscription')
  assert.ok(g.archiveStep(2))
  assert.equal(pin()?.label,'Detour · Open vault')
  s.phase=2
  assert.equal(pin(),undefined)
})
