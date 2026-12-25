import test from 'node:test'
import assert from 'node:assert/strict'
import { GuardPractice } from '../src/guardPractice.ts'
import { CombatSim } from '../src/combat.ts'
import { BREEDS, SPECIES } from '../src/bestiary.ts'
import { type LessonAttack } from '../src/lessonAttack.ts'
const all: LessonAttack[] = [
  { type: 'melee', kind: 'grunt', guise: 'acolyte' },
  { type: 'melee', kind: 'grunt', opening: true, swarm: true },
  { type: 'melee', kind: 'brute', guise: 'troll' },
  { type: 'charge', hunter: false },
  { type: 'charge', hunter: true },
  { type: 'dive' },
  { type: 'swipe', style: 0 },
  { type: 'swipe', style: 1 },
  { type: 'swipe', style: 2 },
  { type: 'projectile', speed: 7, z: 0.4, element: 'fire', damage: 15, radius: 0.1 },
]
for (const breed of BREEDS)
  SPECIES[breed].strikes.forEach((s, strike) => {
    if (s.shape !== 'volley') all.push({ type: 'strike', breed, strike })
  })
const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const play = (g: GuardPractice, tick: number) => {
  g.start()
  for (let n = 0; n < 600 && g.state !== 'done'; n++) {
    if (g.sim.tick + 1 === tick) g.guard()
    g.advance(1 / 60, () => {})
  }
  assert.equal(g.state, 'done')
  return g.result
}
test('real lethal attacks select their exact practice move and its hit tick is parryable', () => {
  for (const move of all) {
    const sim = CombatSim.guardLesson(move)
    sim.player.health = 1
    for (let i = 0; i < 180 && sim.status === 'active'; i++) sim.step(still)
    const captured = sim.defeatMove!
    assert.equal(sim.status, 'dead', JSON.stringify(move))
    assert.equal(captured.type, move.type)
    if (move.type === 'strike' || move.type === 'swipe') assert.deepEqual(captured, move)
    const g = new GuardPractice(move)
    assert.equal(g.contact, sim.tick)
    assert.equal(play(g, g.opening), 'parry', JSON.stringify(move))
    assert.equal(play(g, g.contact), 'parry', JSON.stringify(move))
    assert.equal(g.successes, 2)
    assert.equal(sim.player.health, 0)
  }
})
test('speed changes the wall clock only, one guard per try and no cross-run state', () => {
  const g = new GuardPractice({ type: 'dive' })
  g.half = true
  assert.equal(play(g, g.opening - 1), 'hurt')
  assert.match(g.timing, /Early/)
  const previous = g.sim
  assert.equal(play(g, g.contact + 4), 'hurt')
  assert.match(g.timing, /Late/)
  assert.notEqual(g.sim, previous)
  assert.equal(play(g, -1), 'hurt')
  assert.match(g.timing, /No guard/)
  assert.equal(play(g, g.contact), 'parry')
  assert.equal(g.attempts, 4)
  assert.equal(g.successes, 1)
})

test('Mirror Counter uses all eleven parry ticks, including repeats at half speed', () => {
  for (const move of all) {
    const g = new GuardPractice(move, true)
    assert.equal(g.guardTicks, 11)
    assert.equal(g.opening, new GuardPractice(move).opening - 4)
    if (g.opening > 1) assert.equal(play(g, g.opening - 1), 'hurt', JSON.stringify(move))
    g.half = true
    if (g.opening > 0) assert.equal(play(g, g.opening), 'parry', JSON.stringify(move))
    assert.equal(play(g, g.contact), 'parry')
  }
})
