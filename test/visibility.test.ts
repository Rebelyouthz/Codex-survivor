import assert from 'node:assert/strict'
import test from 'node:test'
import { Sight } from '../src/visibility.ts'

const scene = () => {
  const sight = new Sight()
  sight.hero.set(0, 0)
  sight.eye.set(0, 12.45, 7)
  return sight
}

test('the boss opens a sightline only during the duel and never takes it from a cinematic', () => {
  const sight = scene(), target = sight.duel.value
  const enemy = { x: 8, y: -3, radius: 1.28 }
  sight.opponent(enemy)
  assert.deepEqual(target.toArray(), [8, 1.6 * enemy.radius, -3, -1.55 * enemy.radius])
  sight.opponent()
  assert.equal(target.w, 0)
  target.set(1, 2, 3, .7)
  sight.opponent(enemy)
  sight.opponent()
  assert.deepEqual(target.toArray(), [1, 2, 3, .7])
})

test('a crown hides Liv only from the side of the camera', () => {
  const sight = scene()
  assert.ok(sight.crown(0, 2.9, 1.2, 0.9))
  // She stands before it, beside it, or it is lower than her chest.
  assert.ok(!sight.crown(0, 2.9, -1.2, 0.9))
  assert.ok(!sight.crown(2.4, 2.9, 1.2, 0.9))
  assert.ok(!sight.crown(0, 0.6, 0.4, 0.9))
})

test('one tree stays whole, a second one opens the crowns softly', () => {
  const sight = scene()
  for (let i = 0; i < 60; i++) {
    sight.tree()
    sight.settle(1 / 60)
  }
  assert.equal(sight.grove.value, 0)
  sight.tree()
  sight.tree()
  sight.settle(1 / 60)
  assert.ok(sight.grove.value > 0 && sight.grove.value < 0.3)
  for (let i = 0; i < 60; i++) {
    sight.tree()
    sight.tree()
    sight.settle(1 / 60)
  }
  assert.ok(sight.grove.value > 0.98)
  for (let i = 0; i < 60; i++) sight.settle(1 / 60)
  assert.ok(sight.grove.value < 0.02)
})
