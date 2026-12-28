import test from 'node:test'
import assert from 'node:assert/strict'
import { campGoal, FieldWork } from '../src/field.ts'
import { BUILDINGS, Progression } from '../src/progression.ts'
import { SPAWN } from '../src/campLayout.ts'
import { looseWrap, steps } from '../src/coach.ts'
import { COUPLING_COST } from '../src/spoils.ts'

test('tracking the Skill Tree on a new save builds the Hearth first and returns to the Cabin', () => {
  const game = new Progression()
  const field = new FieldWork(true, 0, game.state.depleted)
  const next = () => campGoal(game, field, SPAWN, 'home')
  for (const [phase, { label }] of BUILDINGS.hearth.phases.entries()) {
    const goal = next()
    assert.equal(goal.chapter, 'TRACKED · CABIN')
    assert.equal(goal.project, 'hearth')
    assert.equal(goal.node?.kind, 'hearth')
    assert.equal(goal.title, label)
    assert.equal(game.state.buildings.hearth, phase)
    assert.ok(game.build('hearth'))
    if (phase === 2) break
    const material = phase === 0 ? 'stone' : 'wood'
    assert.equal(next().node?.kind, material)
    assert.equal(next().project, 'hearth')
    assert.ok(game.gather(material, 3))
  }
  assert.equal(next().project, 'home')
  assert.equal(next().node?.kind, 'stone')
  assert.equal(game.questReady('hearth'), true)
  assert.equal(game.state.claimed.includes('hearth'), false)
  assert.ok(campGoal(game, field, SPAWN).claim)
})

test('a later project tracks both Cabin roof materials before sending Liv out for the shortfall', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 2 },
    resources: { wood: 6, scrap: 1 },
    memories: ['elias-free'],
  })
  const field = new FieldWork(true)
  const next = () => campGoal(game, field, SPAWN, 'forge')
  assert.equal(next().chapter, 'TRACKED · FORGE')
  assert.equal(next().project, 'home')
  assert.equal(next().node?.kind, 'wood')
  for (const n of field.nodes) if (n.kind === 'wood') n.cooldown = Infinity
  assert.equal(next().node?.kind, 'scrap')
  assert.ok(game.gather('scrap', 1))
  assert.equal(next().chapter, 'NEXT EXPEDITION')
  assert.match(next().title, /bring home 2 more wood/)
  assert.equal(next().node, undefined)
  assert.ok(game.gather('wood', 2))
  assert.equal(next().node?.kind, 'home')
  assert.equal(next().title, BUILDINGS.home.phases[2].label)
  assert.equal(campGoal(game, field, SPAWN).elias, true)
})

test('a chapter gate routes its actual claims and lesson, then requires a real expedition', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 4 },
    workshop: { chapter: 0 },
    hero: { skillPoints: 1 },
    resources: { stone: 8 },
  })
  const field = new FieldWork(true)
  const next = () => campGoal(game, field, SPAWN, 'forge')
  assert.ok(next().claim)
  assert.equal(next().node?.kind, 'hearth')
  assert.match(next().title, /A fire at the water/)
  assert.ok(game.claimQuest('hearth'))
  assert.equal(next().claim, undefined)
  assert.equal(game.state.claimed.includes('home'), false)
  assert.equal(next().node?.kind, 'home')
  assert.match(next().title, /skill/)
  assert.equal(game.state.hero.skillPoints, 1)
  assert.ok(game.learnSkill('keen'))
  assert.equal(next().chapter, 'NEXT EXPEDITION')
  assert.match(next().title, /^Deploy/)
  assert.ok(game.finishRun({
    id: 'guided-first-sortie', stage: 1, outcome: 'death', xp: 0, fieldGoal: true,
    run: { mode: 'map1', time: 110, kills: 120, score: 800, depth: 1, level: 4 },
  }))
  const after = campGoal(game, new FieldWork(true, 0, game.state.depleted), SPAWN, 'forge')
  assert.equal(after.chapter, 'TRACKED · FORGE')
  assert.equal(after.node?.kind, 'stash')
  assert.ok(game.build('stash'))
})

test('a late project reuses the real free repair and rechecks the chapter after the fitting', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    claimed: ['hearth', 'home'],
    workshop: { chapter: 1, visited: ['stash'], couplings: 0 },
    inventory: {
      items: [{ id: 'k', kind: 'katana' }, { id: 'w', kind: 'wrap' }],
      equipped: { melee: 'k' },
    },
  })
  const field = new FieldWork(true)
  const next = () => campGoal(game, field, SPAWN, 'observatory')
  assert.equal(next().node?.kind, 'forge')
  assert.match(next().title, /free/)
  assert.equal(game.state.workshop.calibrated, false)
  assert.ok(game.repairGrip())
  assert.equal(next().chapter, 'NEXT EXPEDITION')
  assert.match(next().title, /^Deploy/)
})

test('a required Grip Wrap uses a pending Forge part before suggesting another trip', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    workshop: { chapter: 1, visited: ['stash'], parts: 0 },
    resources: { wood: 8, scrap: 5 },
  })
  const field = new FieldWork(true)
  const next = () => campGoal(game, field, SPAWN, 'questboard')
  assert.equal(next().node?.kind, 'hearth')
  assert.match(next().title, /Borrow My Hammer/)
  assert.equal(game.state.workshop.parts, 0)
  assert.ok(game.claimQuest('forge'))
  assert.equal(next().node?.kind, 'forge')
  assert.ok(game.findBlade())
  assert.ok(game.forge('wrap'))
  assert.equal(next().node?.kind, 'stash')
})

test('a costly field grip cannot trap the first fitting on a disabled Fit button', () => {
  const game = new Progression({
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    claimed: ['hearth', 'home', 'forge'],
    workshop: { chapter: 1, visited: ['stash'], parts: 1, couplings: COUPLING_COST.Epic - 1 },
    inventory: {
      items: [{ id: 'k', kind: 'katana' }, { id: 'costly', kind: 'wrap', rarity: 'Epic' }],
      equipped: { melee: 'k' },
    },
    resources: { wood: 1, scrap: 2 },
  })
  const field = new FieldWork(true)
  const next = () => campGoal(game, field, SPAWN, 'questboard')
  assert.equal(game.attachMod('k', 'wrap', 'costly'), false)
  assert.equal(looseWrap(game.state), undefined)
  assert.equal(next().node?.kind, 'forge')
  assert.equal(steps(game.state, 'forge', new Set())[0].done, false)
  assert.ok(game.forge('wrap'))
  const choice = looseWrap(game.state)!
  assert.equal(choice.rarity, 'Common')
  assert.equal(next().node?.kind, 'stash')
  assert.ok(steps(game.state, 'stash', new Set())[0].buttons.includes('item-' + choice.id))
  assert.ok(game.attachMod('k', 'wrap', choice.id))
  assert.ok(game.state.workshop.calibrated)
  assert.ok(game.state.inventory.items.some(item => item.id === 'costly'))
  assert.equal(next().chapter, 'NEXT EXPEDITION')
})
