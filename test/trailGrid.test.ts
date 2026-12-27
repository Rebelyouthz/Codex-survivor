import test from 'node:test'
import assert from 'node:assert/strict'
import { Passage, paths, trailLevels } from '../src/paths.ts'
import { prepareRoom, trailGrid } from '../scripts/trail-grid.ts'

test('legacy tiers and named threat levels share the same five real trail budgets', () => {
  const grid = trailGrid('--threat=all')
  assert.deepEqual(grid.map((p) => p.trailThreat), Array.from({ length: 13 }, (_, i) => i))
  const live = trailGrid('--threat=live')
  assert.deepEqual(live, grid.filter((p) => !p.interpolated))
  assert.equal(live.length, trailLevels.length)
  for (const [tier, p] of live.entries()) {
    assert.equal(p.trailTier, tier)
    assert.deepEqual(trailGrid(String(tier)), [p])
    assert.deepEqual(trailGrid('--threat=' + tier * 3), [p])
  }
  for (const selector of ['5', '--threat=-1', '--threat=13', '--threat=', '--threat=1.5'])
    assert.throws(() => trailGrid(selector))
})

test('intermediate points have distinct budgets in every room, never a playable tier', () => {
  for (const [i, trail] of paths.entries()) {
    const previous = [0, 0, 0]
    for (const point of trailGrid('--threat=all')) {
      const path = new Passage(i + 1, false, point.trailTier ?? 0)
      for (let room = 0; room < trail.rooms.length; room++) {
        const original = path.units
        prepareRoom(path, point)
        if (point.trailThreat % 3) assert.equal(point.trailTier, null)
        else assert.equal(path.units, original)
        const hp = path.units.reduce((total, unit) => total + unit.hp, 0)
        assert.equal(hp, Math.round(trail.hp[room] * 0.89 * 1.04 ** point.trailThreat))
        assert.ok(hp > previous[room])
        previous[room] = hp
        path.crossed = true
        assert.equal(path.advance(), room < 2)
      }
    }
  }
})
