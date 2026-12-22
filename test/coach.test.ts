import assert from 'node:assert/strict'
import test from 'node:test'
import { needsGuide, purpose, steps } from '../src/coach.ts'
import { campGoal, FieldWork, houseLine } from '../src/field.ts'
import { BUILDINGS, Progression, type Building } from '../src/progression.ts'

const stock = { wood: 300, stone: 300, ore: 300, scrap: 300, essence: 300 }
function complete(game: Progression, site: Building) {
  for (const _ of BUILDINGS[site].phases) assert.ok(game.build(site))
}
const current = (game: Progression, site: Building, seen: string[]) =>
  steps(game.state, site, new Set(seen)).find((step) => !step.done)

test('every house has one line for its circle and a guide that can be finished', () => {
  const game = new Progression({ resources: { wood: 0 } })
  for (const site of Object.keys(BUILDINGS) as Building[]) {
    assert.ok(purpose[site].length > 9 && purpose[site].length < 42, site)
    const everything = new Set<string>()
    for (const step of steps(game.state, site, everything)) for (const b of step.buttons) everything.add(b)
    for (const step of steps(game.state, site, everything))
      assert.ok(step.done || /quest|skill|wrap|precision|essence/i.test(step.text + step.buttons), site + step.text)
  }
})

test('the hearth guides from the first quest to the building plan, once', () => {
  const game = new Progression({ resources: stock })
  complete(game, 'hearth')
  assert.ok(needsGuide(game.state, 'hearth'))
  game.visitStation('hearth')
  assert.equal(current(game, 'hearth', [])!.buttons[0], 'quest-hearth')
  assert.ok(game.claimQuest('hearth'))
  // Left halfway: the guide waits for the next visit.
  game.remember('guide-hearth')
  assert.ok(needsGuide(game.state, 'hearth'))
  assert.equal(current(game, 'hearth', ['quest-hearth'])!.buttons[0], 'tab-build')
  assert.equal(current(game, 'hearth', ['quest-hearth', 'tab-build']), undefined)
  game.remember('guided-hearth')
  assert.ok(!needsGuide(game.state, 'hearth'))
})

test('the circle of a finished house names the errand that waits inside', () => {
  const game = new Progression({ resources: stock })
  const field = new FieldWork(true)
  const at = (kind: Building) => field.nodes.find((n) => n.kind === kind)!
  complete(game, 'hearth')
  assert.match(houseLine(campGoal(game, field, { x: 0, y: 0 }), at('hearth')), /Claim your reward/)
  assert.ok(game.claimQuest('hearth'))
  // The next errand is another house, so the fire says what it is for.
  assert.equal(houseLine(campGoal(game, field, { x: 0, y: 0 }), at('hearth')), purpose.hearth)
})

test('the armory teaches again when the first forged part waits for its weapon', () => {
  const game = new Progression({ resources: stock })
  for (const site of ['hearth', 'home'] as const) complete(game, site)
  assert.ok(game.claimQuest('hearth') && game.learnSkill('keen'))
  game.finishRun({ outcome: 'death', xp: 0, run: { time: 24, kills: 9, score: 9, depth: 1, level: 1, mode: 'map1' } })
  for (const site of ['stash', 'forge'] as const) complete(game, site)
  game.visitStation('stash')
  game.remember('guided-stash')
  assert.ok(!needsGuide(game.state, 'stash'))
  assert.ok(game.findBlade() && game.forge('wrap'))
  assert.ok(needsGuide(game.state, 'stash'))
  const wrap = game.state.inventory.items.find((i) => i.kind === 'wrap')!
  assert.deepEqual(current(game, 'stash', [])!.buttons.slice(0, 2), ['bind', 'item-' + wrap.id])
  assert.ok(game.attachMod(game.state.inventory.equipped.melee!, 'wrap', wrap.id))
  assert.ok(!needsGuide(game.state, 'stash'))
  assert.equal(current(game, 'stash', []), undefined)
})
