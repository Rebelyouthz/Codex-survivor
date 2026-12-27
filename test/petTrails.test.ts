import test from 'node:test'
import assert from 'node:assert/strict'
import { pasture, trails, meadow, bridgeHeight } from '../src/petTrails.ts'
import { BRIDGES, MILL } from '../src/campLayout.ts'
test('a home pet can reach both banks over the skill tree bridge without crossing a house or the fire', () => {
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

import { CampCall, approach } from '../src/petTrails.ts'
import { Progression } from '../src/progression.ts'
test('tap calls one and hold calls the group just once per press', () => {
  for (const fps of [30, 60, 120]) {
    const call = new CampCall()
    for (let n = 0; n < fps / 3; n++) assert.equal(call.sample(true, 1 / fps), undefined)
    assert.equal(call.sample(false, 1 / fps), 'one')
    const events = Array.from({ length: fps * 2 }, () => call.sample(true, 1 / fps)).filter(Boolean)
    assert.deepEqual(events, ['all'])
    assert.equal(call.sample(false, 1 / fps), undefined)
  }
})
test('follow paths converge across every pair of clearings', () => {
  for (let from = 0; from < pasture.length; from++)
    for (let to = 0; to < pasture.length; to++) {
      let pos = from
      for (let n = 0; pos !== to && n < pasture.length; n++) {
        const next = approach(pos, ...pasture[to], () => false)[0]
        assert.ok(trails[pos].includes(next))
        pos = next
      }
      assert.equal(pos, to)
    }
})
test('camp orders persist separately from battle duty and grant no income', () => {
  const game = new Progression({
    pets: [
      { id: 'p', species: 'grim', stage: 'adult', assignment: 'expedition' },
      { id: 'e', species: 'corbie', stage: 'egg' },
    ],
  })
  const { resources } = game.state
  assert.ok(!game.directPet('e', 'follow'))
  assert.ok(game.directPet('p', 'stay'))
  const saved = new Progression(game.state)
  assert.equal(saved.state.pets[0].campMode, 'stay')
  assert.ok(saved.directPet('p', 'follow'))
  assert.equal(saved.state.pets[0].assignment, 'expedition')
  assert.ok(saved.directPet('p', 'roam'))
  assert.equal(saved.state.pets[0].campMode, undefined)
  assert.deepEqual(saved.state.resources, resources)
})
test('residents keep their footing when reassigned and walk to a call across the stream', () => {
  const view = new PetsView()
  view['dress'] = (body, species) => {
    body.species = species
  }
  const pet = { egg: false, species: 'grim' as const, grade: 1, level: 3, young: false, campMode: 'stay' as const }
  const pack = Array.from({ length: 6 }, (_, i) => ({ ...pet, id: String(i), assigned: i === 5 }))
  view.settle(pack, 2)
  const leader = view['home'].find((o) => o.pet?.assigned)!
  const before = [leader.x, leader.y]
  for (let i = 0; i < 120; i++) view.update(undefined, 1 / 30, true)
  view.settle([...pack].reverse(), 2)
  assert.deepEqual([leader.x, leader.y], before)
  view['targetY'] = -5.8
  view.whistle(false)
  for (let i = 0; i < 600; i++) {
    const { x, y } = leader
    view.update(undefined, 1 / 30, true)
    assert.ok(Math.hypot(x - leader.x, y - leader.y) < 0.085)
    assert.ok(meadow(leader.x, leader.y))
  }
  assert.ok(leader.y < -4.5, JSON.stringify([leader.x, leader.y]))
  view.dispose()
})
