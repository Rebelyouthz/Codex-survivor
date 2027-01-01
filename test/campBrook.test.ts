import test from 'node:test'
import assert from 'node:assert/strict'
import { BROOK, BRIDGES, FALL, MILL, bankZ, brookApproach, bridgeHeight, deckLength, deckWidth, keepOnBank } from '../src/campBrook.ts'
import { PLOTS, doorstep, keepOut, SPAWN, SKILL_TREE, campFootprint, clearedPlots } from '../src/campLayout.ts'
import { brookSurface, fallSurface, imprintStones, lakeSurface, swell } from '../src/brookView.ts'
import { PondLife } from '../src/pondLife.ts'
import { CampView } from '../src/routeView.ts'
import { InstancedMesh } from 'three'

test('the lip drops into the widened pool, and surface vertices agree with both banks', () => {
  const fall = fallSurface(), brook = brookSurface()
  fall.computeBoundingBox()
  assert.ok(Math.abs(fall.boundingBox!.max.y - FALL.height) < 1e-5)
  assert.ok(fall.boundingBox!.min.y < BROOK.level)
  const { position } = fall.attributes
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > BROOK.level) continue
    const x = position.getX(i), z = position.getZ(i)
    assert.ok(z > bankZ(x, -1) && z < bankZ(x, 1))
  }
  const { position: bank, uv, bed } = brook.attributes
  for (let i = 0; i < bank.count; i++) {
    const x = bank.getX(i), v = uv.getY(i)
    const z = bankZ(x, -1) * v + bankZ(x, 1) * (1 - v)
    assert.ok(Math.abs(bank.getZ(i) - z) < 0.001)
    if (v === 1 || v === 0 || uv.getX(i) === 0 || uv.getX(i) === 1) assert.equal(bed.getX(i), 0)
  }
  assert.ok(bankZ(FALL.x, 1) - bankZ(FALL.x, -1) > 3)
})

test('gentle waves have at least four samples per wavelength and stop at both shores', () => {
  const maxDisplacement = swell.amplitudes.reduce((total, a) => total + a, 0)
  assert.ok(0.073 + maxDisplacement < 0.088, 'trout rings stay above the crest')
  assert.ok(BROOK.level - maxDisplacement > 0, 'the channel stays above the ground')
  const minLength = Math.min(...swell.wavelengths)
  assert.ok(swell.steepness * 2 * Math.PI * maxDisplacement / minLength < 1)
  for (const geo of [lakeSurface(27), brookSurface()]) {
    const { position, bed } = geo.attributes
    const stride = geo.parameters.widthSegments + 1
    let deep = 0
    assert.equal(bed.array.byteLength, position.count * 2)
    for (let i = 0; i < position.count; i++) {
      const row = i % stride
      if (!row || row === stride - 1 || i < stride || i >= position.count - stride) assert.equal(bed.getX(i), 0)
      if (bed.getX(i) === 1) deep++
      for (const j of [row ? i - 1 : i, i >= stride ? i - stride : i]) {
        if (!bed.getX(i) && !bed.getX(j)) continue // both ends pinned at the curved tip
        const step = Math.hypot(position.getX(i) - position.getX(j), position.getZ(i) - position.getZ(j))
        assert.ok(step < minLength / 4)
      }
    }
    assert.ok(deep > position.count * 0.12)
    geo.dispose()
  }
})

test('the stone mask reaches the actual sill but leaves the open channel clear', () => {
  const view = new CampView(() => 0.5)
  const brook = brookSurface()
  const { position, bed } = brook.attributes
  const channel = Math.floor(bed.count / 2)
  assert.equal(bed.getY(channel), 0)
  imprintStones(brook, view.getObjectByName('mill-banks')!)
  let shelf = 0, fringe = 0
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    if (bed.getY(i) > 0.65 && Math.abs(x - FALL.x) < 1 && Math.abs(z - FALL.z) < 0.58) shelf++
    if (bed.getY(i) > 0.1 && x > 3 && bed.getX(i) > 0) fringe++
  }
  assert.ok(shelf > 0 && fringe > 0)
  assert.equal(bed.getY(channel), 0)
  brook.dispose()
})

test('crossings stay open in both directions while water and rails keep their footing boundary', () => {
  assert.deepEqual([BRIDGES[0], MILL.z, deckWidth(BRIDGES[0]), deckLength(BRIDGES[0])], [2.02, -3.38, 2.2, 2.8])
  for (const x of BRIDGES) {
    for (const direction of [-1, 1]) {
      for (let i = -150; i <= 150; i++) {
        const p = { x, y: MILL.z + direction * i / 100 }
        const q = { ...p }
        keepOnBank(p)
        assert.deepEqual(p, q)
      }
      const rail = { x: x + direction * deckWidth(x) / 2, y: MILL.z }
      keepOnBank(rail)
      assert.ok(Math.abs(rail.x - x) < deckWidth(x) / 2)
      assert.ok(bridgeHeight(rail.x, rail.y) > BROOK.level)
    }
  }
  const pool = { x: FALL.x, y: FALL.z }
  keepOnBank(pool)
  assert.ok(pool.y < bankZ(pool.x, -1))
})

test('the mill is part of the storehouse from its first stage and the bridge uses instanced draws', () => {
  const view = new CampView(() => 0.5)
  const wheel = view.getObjectByName('mill-wheel')!
  const supports = view.getObjectByName('mill-drive')!
  const banks = view.getObjectByName('mill-banks')!
  assert.ok(banks.children.length <= 5 && banks.children.every(m => m instanceof InstancedMesh))
  view.setBuildings({ forge: 4 })
  view.animate(1)
  assert.ok(!supports.visible && !wheel.visible && wheel.rotation.z === 0)
  view.setBuildings({ stash: 1 })
  view.animate(2)
  assert.ok(supports.visible && wheel.visible && wheel.rotation.z !== 0)
})

test('the cascade is audible locally without triggering the distant trout', () => {
  const pond = new PondLife(27)
  for (let i = 0; i < 300; i++) {
    pond.update(1 / 30, 1, FALL.x, FALL.z)
    assert.ok(pond.volume > 0 && pond.volume < 1)
    assert.equal(pond.splash, false)
  }
  pond.update(1 / 30, 1, 0, 0)
  assert.equal(pond.volume, 0)
})

test('the only deck leads to the tree, with the smithy and working mill facing the clearing', () => {
  assert.deepEqual([...BRIDGES], [SKILL_TREE.x])
  for (const x of [-1.32, 4.55]) {
    const p = { x, y: MILL.z }
    keepOnBank(p)
    assert.equal(bridgeHeight(x, MILL.z), 0)
    assert.ok(Math.abs(p.y - MILL.z) > 0.7)
  }
  for (const name of ['forge', 'stash'] as const) {
    const plot = PLOTS[name]
    assert.ok(plot.z < MILL.z && Math.cos(plot.angle) > 0.98)
    assert.ok(doorstep(name)[1] > plot.z && doorstep(name)[1] < MILL.z)
  }
  assert.ok(PLOTS.home.z > SPAWN.y)
  assert.ok(Math.abs(MILL.x - PLOTS.stash.x) < PLOTS.stash.width / 2)
  const shaft = { x: MILL.x, y: -5.17 }
  keepOut(shaft, name => name === 'stash' ? 0 : 4)
  assert.equal(shaft.x, MILL.x)
  assert.ok(campFootprint(shaft.x, shaft.y) & clearedPlots({ stash: 1 }))
  keepOut(shaft, () => 1)
  assert.ok(Math.abs(shaft.x - MILL.x) > 0.7)
})

test('the guide takes Liv over the single deck in both directions and leaves same-bank trips alone', () => {
  const pos = (name: 'forge' | 'stash' | 'home') => {
    const [x, y] = doorstep(name)
    return { x, y }
  }
  const forge = pos('forge'), stash = pos('stash')
  assert.equal(brookApproach(forge, stash), stash)
  assert.equal(brookApproach({ x: -1, y: -2.02 }, SPAWN), SPAWN)
  for (const [start, goal] of [[SPAWN, forge], [SPAWN, stash], [forge, SPAWN], [stash, SPAWN]]) {
    const p = { ...start }
    let crossed = false
    for (let i = 0; i < 500 && Math.hypot(p.x - goal.x, p.y - goal.y) > 0.06; i++) {
      const t = brookApproach(p, goal)
      const dir = Math.atan2(t.y - p.y, t.x - p.x)
      p.x += Math.cos(dir) * 0.05
      p.y += Math.sin(dir) * 0.05
      keepOut(p, () => 4)
      if (bridgeHeight(p.x, p.y)) crossed = true
    }
    assert.ok(crossed && Math.hypot(p.x - goal.x, p.y - goal.y) <= 0.06, JSON.stringify({ start, goal, p }))
  }
})
