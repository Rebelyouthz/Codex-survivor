import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calls, instincts, lesson, bearing, directions } from '../src/penDrill.ts'
import { fetchDrop, sniff, rearThreat, laneForce, jointTarget, wingRecovery } from '../src/packTactics.ts'
import { MAX_RANK } from '../src/refinement.ts'
import { VAULT, petSlot } from '../src/combat.ts'

test('the pen covers every companion card and every base rank across three formations', () => {
  const cards = [...calls, ...instincts]
  assert.deepEqual(
    [...cards].sort(),
    VAULT.filter((c) => petSlot(c.id))
      .map((c) => c.id)
      .sort(),
  )
  for (const id of cards)
    for (let rank = 1; rank <= MAX_RANK; rank++)
      for (let r = 0; r < directions.length; r++) {
        const d = lesson(id, rank, r)
        const key = [id, rank, r].join('/')
        // The dial spans 320 units. Targets occupy 15% each and the companion occupies 17%.
        for (const [i, a] of d.markers.entries()) {
          const distance = Math.hypot(a.x, a.y) * d.scale
          assert.ok(distance > 51.2 && distance < 136, key)
          for (const b of d.markers.slice(i + 1))
            assert.ok(Math.hypot(a.x - b.x, a.y - b.y) * d.scale > 48, key)
        }
        if (d.isCall) {
          assert.equal(d.resolve(d.angle - 90).ok, false, key)
          const result = d.resolve(d.angle)
          assert.ok(result.ok, key)
          assert.deepEqual(
            result.hits.filter((i) => i >= 0),
            d.goal,
            key,
          )
          if (id === 'lead-home') assert.deepEqual(result.forces, [-14, 14, 0], key)
        } else {
          assert.equal(d.signal, id === 'wing-guard' ? 0 : 2, key)
          for (let i = 0; i < d.markers.length; i++)
            assert.equal(d.resolve(d.angle, i).ok, i === (id === 'wing-guard' ? 1 : 2), key)
        }
      }
})
test('Fetch respects landing, ownership, cone and gear priority; scent only tracks materials', () => {
  const p = bearing(0)
  const xp = { kind: 'xp', x: 0, y: -1, landed: true, claimed: false } as const
  const gear = { ...xp, kind: 'find', y: -7.4 } as const
  const ore = { ...xp, kind: 'ore', y: -3 } as const
  const items = [
    xp,
    ore,
    { ...gear, landed: false },
    { ...gear, claimed: true },
    { ...gear, y: 1 },
    { ...gear, y: -7.41 },
  ]
  assert.equal(fetchDrop(p, items, 1), ore)
  assert.equal(fetchDrop(p, [...items, gear], 1), gear)
  assert.equal(sniff(p, [...items, gear], 1), ore)
})
test('lane immunity applies inside the marked lane, and Fell stops at the nearest leg', () => {
  const p = bearing(0)
  const e = { kind: 'grunt', x: 1, y: -2, active: true, radius: 0.4 } as const
  assert.equal(laneForce(p, e, 3.6), 14)
  for (const modifier of [
    { temper: 'stone' },
    { hunter: true },
    { kind: 'boss' },
    { kind: 'brute' },
    { x: 1.51 },
    { y: -3.61 },
  ] as const)
    assert.equal(laneForce(p, { ...e, ...modifier }, 3.6), 0)
  assert.equal(jointTarget(p, [{ ...e, y: -5 }, { ...e, y: -1, x: 1.1 }, e]), e)
})
test('Watch Eye ignores front and idle threats; Wing Guard recharges at the actual tick', () => {
  const rear = { active: true, x: 0, y: 4, telegraph: 0, chargeTime: 1 }
  assert.equal(rearThreat(bearing(0), [{ ...rear, y: -1 }, { ...rear, chargeTime: 0, y: 1 }, rear], 1), rear)
  assert.equal(wingRecovery(25, 1), 730)
  assert.equal(wingRecovery(25, 5), 430)
})
