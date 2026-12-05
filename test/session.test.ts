import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatTime, reachedMilestones, nextMission } from '../src/session.ts'

test('Endless milestones include the crossing tick and exclude repeat awards', () => {
  assert.deepEqual(reachedMilestones(59.99, 60), [1])
  assert.deepEqual(reachedMilestones(60, 120), [2])
  assert.deepEqual(reachedMilestones(539, 780), [10, 11, 12, 13])
})

test('expedition clock never displays the next second early', () => {
  assert.equal(formatTime(59.9), '00:59')
  assert.equal(formatTime(1800), '30:00')
})

test('unlocking the final map stays within the campaign', () => {
  assert.equal(nextMission(1, 1), 2)
  assert.equal(nextMission(2, 1), 2)
  assert.equal(nextMission(3, 3), 3)
})
