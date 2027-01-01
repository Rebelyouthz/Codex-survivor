import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, type Building } from '../src/progression.ts'
import { campEmblems } from '../src/campEmblems.ts'
import { lootIcon } from '../src/rewards.ts'
import { stationKicker, stationLogo } from '../src/stationArt.ts'
import { BRANCHES } from '../src/talents.ts'
import { engraving, studyMedal } from '../src/weaveStones.ts'

function portable(fragment: string, budget: number) {
  assert.doesNotMatch(fragment, /\sid=|href=|url\(|<image|<filter|<mask|<script|<style|<animate|undefined|NaN/i)
  const shapes = Array.from(fragment.matchAll(/<(?:circle|path)\b/g))
  assert.ok(shapes.length > 0 && shapes.length <= budget, `shape count ${shapes.length} / ${budget}`)
}

test('guide, directory and workroom use one identifiable illustration per building', () => {
  const keys = Object.keys(BUILDINGS) as Building[]
  const seen = new Set<string>()
  for (const id of keys) {
    const glyph = campEmblems[id]
    assert.ok(glyph)
    assert.ok(stationKicker(id).trim())
    const seal = stationLogo(id)
    assert.ok(seal.includes(glyph), id)
    assert.ok(lootIcon(id).includes(glyph), id)
    assert.equal(stationLogo(id), seal)
    assert.equal(seal.split(glyph).length, 2, id)
    portable(lootIcon(id), 16)
    portable(seal, 21)
    seen.add(glyph)
  }
  assert.equal(seen.size, keys.length)
})

test('the card stack, case and loose salvage stay distinct from their stations and supplies', () => {
  const goods = ['cards', 'reliquary', 'relic-case', 'egg', 'heart', 'parts']
  const keys = goods.concat(['wood', 'ore', 'scrap', 'coins', 'xp'], Object.keys(BUILDINGS))
  assert.equal(new Set(keys.map(lootIcon)).size, keys.length)
  for (const id of goods) {
    assert.notEqual(lootIcon(id), lootIcon('unknown'))
    portable(lootIcon(id), 16)
  }
})

test('each skill retains its own enamel on the board and its receipt within the mobile shape budget', () => {
  for (const branch of BRANCHES) {
    for (const id of branch.ids) {
      const node = engraving(id)
      const medal = studyMedal(id)
      portable(node, 4)
      portable(medal, 8)
      const impression = node.slice(node.indexOf('>') + 1, -6)
      assert.ok(impression.includes('var(--hue)'), id)
      assert.ok(medal.includes(impression.replace('var(--hue)', branch.color)), id)
    }
  }
})
