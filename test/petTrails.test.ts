import test from 'node:test'
import assert from 'node:assert/strict'
import { pasture, trails, meadow, bridgeHeight } from '../src/petTrails.ts'
import { BRIDGES, MILL } from '../src/campLayout.ts'
test('a home pet can reach both banks through all three bridges without crossing a house or the fire', () => {
  const seen = new Set([0])
  for (const a of seen) {
    for (const b of trails[a]!) {
      seen.add(b)
      assert.ok(trails[b]!.includes(a))
      const [x, y] = pasture[a]!,
        [u, v] = pasture[b]!
      for (let i = 0; i <= 200; i++) assert.ok(meadow(x + ((u - x) * i) / 200, y + ((v - y) * i) / 200), a + ' -> ' + b)
    }
  }
  assert.equal(seen.size, pasture.length)
  for (const x of BRIDGES) {
    const start = pasture.findIndex(([u, v]) => u === x && v > MILL.z)
    assert.ok(trails[start]!.some((i) => pasture[i]![0] === x && pasture[i]![1] < MILL.z))
    assert.ok(bridgeHeight(x, MILL.z) > 0.08)
    assert.equal(bridgeHeight(x, MILL.z + 2), 0)
  }
})

import { PetsView } from '../src/petsView.ts'
test('all five residents leave their starting positions while eggs stay in the hatchery', () => {
  const view = new PetsView()
  view['dress'] = (body, species) => {
    body.species = species
  }
  const pet = { egg: false, species: 'corbie' as const, grade: 1, level: 3, young: false }
  view.settle(
    [...Array.from({ length: 5 }, (_, i) => ({ ...pet, id: String(i) })), { ...pet, egg: true, id: 'egg' }],
    2,
  )
  const residents = view['home']
  const starts = residents.map((p) => [p.x, p.y])
  const nest = view['nests'][0]!.mesh.position.clone()
  const travelled = starts.map(() => 0)
  for (let n = 0; n < 3600; n++) {
    view.update(undefined, 1 / 30, true)
    for (const [i, p] of residents.entries()) {
      assert.ok(meadow(p.x, p.y))
      travelled[i] = Math.max(travelled[i]!, Math.hypot(p.x - starts[i]![0]!, p.y - starts[i]![1]!))
    }
  }
  assert.ok(
    travelled.every((d) => d > 3),
    JSON.stringify(travelled),
  )
  assert.ok(nest.equals(view['nests'][0]!.mesh.position))
  view.dispose()
})
