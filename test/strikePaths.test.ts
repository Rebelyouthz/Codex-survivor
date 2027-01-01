import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BALLISTICS, CARDS, CombatSim, EXTRAS } from '../src/combat.ts'
import { strikePaths } from '../src/strikePaths.ts'
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
function build(id: string, path?: 'p1' | 'p2' | 'p3' | 'p4' | 'p5') {
  const run = new CombatSim({ primary: 'pistol', seed: 54 })
  const def = [...CARDS, ...EXTRAS, ...BALLISTICS].find((c) => c.id === id)!
  run.cardLevels[id] = 1
  run.status = 'cards'
  run.cardChoices = [{ ...def, level: 1, nextLevel: 2 }]
  assert.ok(run.chooseCard(id, path), id)
  run.step(aim)
  return { run, shots: run.projectiles.filter((p) => p.active && p.friendly).sort((a, b) => b.damage - a.damage) }
}
test('strike choices are scoped to their card and stack with its base rank', () => {
  for (const id of strikePaths.keys()) {
    const { run } = build(id, 'p5')
    assert.equal(run.pathRank(id, 'p5'), 1, id)
    assert.equal(run.cardLevels[id], 2)
  }
})
test('opening power, special charge and piercing affect the first real volley', () => {
  const first = build('opener')
  assert.ok(Math.abs(build('opener', 'p1').shots[0].damage / first.shots[0].damage - 1.23 / 1.18) < 1e-6)
  assert.equal(build('opener', 'p4').run.charge - first.run.charge, 0.5)
  assert.equal(build('pierce', 'p1').shots[0].hitsRemaining - build('pierce').shots[0].hitsRemaining, 1)
})
test('Split modifies side rounds without changing the middle round', () => {
  const base = build('split').shots
  const wider = build('split', 'p5').shots
  assert.equal(wider.length, 3)
  assert.equal(wider[0].radius, base[0].radius)
  for (const i of [1, 2]) assert.equal(wider[i].radius, base[i].radius + 0.025)
})

test('Perfect start modifies the opening volley only after a perfect reload', () => {
  const plain = build('opener').run
  const path = build('opener', 'p5').run
  assert.equal(path['openingVolley'](true), plain['openingVolley'](true))
  assert.equal(path.storedHealth, 0)
  path['primed'] = plain['primed'] = true
  assert.ok(Math.abs(path['openingVolley'](true) - plain['openingVolley'](true) - .12) < 1e-8)
})
