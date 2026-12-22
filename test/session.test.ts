import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatTime, reachedMilestones, nextMission, normalizePreferences } from '../src/session.ts'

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

test('older saves keep their settings and gain the default touch preferences', () => {
  const saved = normalizePreferences({ sound: false, blood: 0.4, firstSignal: true })
  assert.equal(saved.sound, false)
  assert.equal(saved.blood, 0.4)
  assert.equal(saved.firstSignal, true)
  assert.equal(saved.aimDeadzone, 0.2)
  assert.equal(saved.swipes, true)
})

test('touch preferences accept bounded values and recover from corrupt saves', () => {
  assert.equal(normalizePreferences({ aimDeadzone: 0.95 }).aimDeadzone, 0.45)
  assert.equal(normalizePreferences({ aimDeadzone: -1 }).aimDeadzone, 0.1)
  assert.equal(normalizePreferences({ aimDeadzone: NaN }).aimDeadzone, 0.2)
  assert.equal(normalizePreferences({ swipes: false }).swipes, false)
  assert.equal(normalizePreferences(null).swipes, true)
})

test('one-handed play is opt-in and narrator can be muted independently', () => {
  assert.equal(normalizePreferences(null).oneHand, false)
  assert.equal(normalizePreferences({ oneHand: true, narrator: false }).oneHand, true)
  assert.equal(normalizePreferences({ oneHand: true, narrator: false }).narrator, false)
  assert.equal(normalizePreferences({ narrator: false }).sound, true)
})

test('sound levels default to full, survive a round trip and stay in range', () => {
  const fresh = normalizePreferences({ sound: true })
  assert.deepEqual([fresh.music, fresh.effects, fresh.voices], [1, 1, 1])
  const saved = normalizePreferences({ music: 0, effects: 0.35, voices: 7 })
  assert.deepEqual([saved.music, saved.effects, saved.voices], [0, 0.35, 1])
  assert.equal(normalizePreferences({ music: '0.5' }).music, 1)
})
