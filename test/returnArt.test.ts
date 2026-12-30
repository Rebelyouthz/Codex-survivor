import assert from 'node:assert/strict'
import test from 'node:test'
import { MAKERS, MODEL, modelIds } from '../src/makers.ts'
import { lootIcon, rewardFace, rewardTint } from '../src/rewards.ts'
import { stockArt, kitArt, returnArt } from '../src/rewardPieces.ts'
import { MOST, seatsFor } from '../src/showpiece.ts'

test('the same standalone art reaches the return panel, item alias and 3D atlas', () => {
  const keys = { ...stockArt, ...kitArt, ...returnArt }
  const shapes = new Set<string>()
  for (const [id, drawing] of Object.entries(keys)) {
    const svg = lootIcon(id)
    assert.ok(svg.includes(drawing), id)
    assert.doesNotMatch(svg, /currentColor|\sid=|href=|url\(|undefined|NaN|<image\b/i, id)
    assert.match(svg, /viewBox="0 0 64 64"/, id)
    const shape = svg.replace(/#[0-9a-f]{6}/gi, '')
    assert.ok(!shapes.has(shape), id + ' is only a recolour')
    shapes.add(shape)
  }
  assert.equal(lootIcon('experience'), lootIcon('xp'))
  assert.equal(lootIcon('wood-bundle'), lootIcon('wood'))
  assert.equal(lootIcon('coin'), lootIcon('coins'))
  assert.equal(lootIcon('chest'), lootIcon('chest-common'))
  assert.notEqual(lootIcon('school-point'), lootIcon('skill'))
  assert.notEqual(lootIcon('home-evening'), lootIcon('home'))
  assert.notEqual(lootIcon('school-point'), lootIcon('home-evening'))
})

test('every weapon fitting keeps its maker enamel and its own silhouette on reward plaques', () => {
  const shape = new Set<string>()
  for (const id of modelIds) {
    const art = lootIcon(id)
    assert.ok(art.includes('#' + MAKERS[MODEL[id].maker].tint), id)
    shape.add(art.replace(/#[0-9a-f]{6}/gi, ''))
  }
  assert.equal(shape.size, modelIds.length)
})

test('the gear level lives on the stamp and never becomes the quantity', () => {
  const gun = { key: 'pistol', label: 'Pistol · Level 3', amount: 1, rarity: 'rare' }
  assert.deepEqual(rewardFace(gun), { label: 'Pistol', amount: '+1', stamp: 'Rare · Lv 3' })
  assert.equal(rewardFace({ ...gun, label: 'Model 12 · Level 10' }).label, 'Model 12')
  assert.equal(rewardFace({ ...gun, label: 'Profile level 3' }).label, 'Profile level 3')
  assert.equal(rewardFace({ ...gun, label: 'Level 4 · Strike' }).label, 'Level 4 · Strike')
  assert.equal(rewardFace({ ...gun, rarity: 'unknown' }).stamp, 'Lv 3')
  assert.equal(rewardFace({ ...gun, detail: 'Now fitted' }).amount, '')
  assert.equal(rewardFace({ ...gun, detail: 'At the forge', amount: 2 }).amount, '+2')
  assert.equal(rewardFace({ key: 'coins', label: 'Gold', amount: 15438 }).amount, '+15,438')
})

test('only a known grade colours the find. A sealed chest stays neutral', () => {
  const find = { key: 'xp', label: 'Profile XP', amount: 1 }
  assert.equal(rewardTint({ ...find, rarity: 'COMMON' }), '#ccdbdf')
  assert.equal(rewardTint({ ...find, rarity: 'Mythical' }), '#ff849c')
  assert.equal(rewardTint({ ...find, rarity: 'constructor' }), rewardTint(find))
  assert.equal(rewardFace({ ...find, key: 'chest-common', label: 'Sealed chest' }).stamp, '')
  assert.equal(rewardFace({ ...find, rarity: '__proto__' }).stamp, '')
})

test('seats leave the safe areas, final actions and next row of plaques clear in either orientation', () => {
  for (const [width, height, top, bottom, side] of [
    [320, 568, 63, 107, 10],
    [390, 844, 111, 130, 10],
    [568, 320, 59, 91, 10],
    [844, 390, 58, 110, 47],
    [768, 1024, 97, 108, 16],
    [1024, 768, 82, 102, 14],
  ]) {
    for (let count = 1; count <= MOST; count++) {
      const seats = seatsFor(count, width, height, { top, bottom, side })
      assert.equal(seats.length, count)
      for (const [i, seat] of seats.entries()) {
        const { x, y, size, room, caption } = seat
        const title = Math.round(y + size * .56)
        const context = width + '×' + height + ', ' + count + ' items, seat ' + i
        assert.ok(size >= 19 && room >= 63 && caption >= 25, context)
        assert.ok(x - room / 2 >= side && x + room / 2 <= width - side, context)
        assert.ok(y - size / 2 >= top && title + caption <= height - bottom, context)
        for (const next of seats.slice(i + 1)) {
          if (y === next.y) assert.ok(x + room / 2 < next.x - next.room / 2, context)
          else assert.ok(title + caption < next.y - next.size / 2, context)
        }
      }
    }
  }
})

test('war chest plaques remain legible on a short phone, even when seven gifts land', () => {
  assert.ok(seatsFor(7, 320, 568).every(({ size, caption }) => size >= 36 && caption >= 75))
  assert.deepEqual(seatsFor(0, 320, 568), [])
})
