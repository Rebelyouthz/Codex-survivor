import assert from 'node:assert/strict'
import test from 'node:test'
import { crewArt } from '../src/crewArt.ts'
import { crewLessons } from '../src/crewLessons.ts'
import { lootIcon } from '../src/rewards.ts'

test('each learned technique has its own die, separate from the object, the lock and the fallback', () => {
  const shape = (svg: string) => svg.replace(/#[0-9a-f]{6}/gi, '')
  const existing = ['gift', 'lock', ...crewLessons.map((_, i) => 'voyage-' + i)]
  const shapes = new Set(existing.map(key => shape(lootIcon(key))))
  assert.equal(Object.keys(crewArt).length, crewLessons.length)
  for (const [key, relief] of Object.entries(crewArt)) {
    const svg = lootIcon(key)
    assert.ok(svg.includes(relief), key)
    assert.match(svg, /viewBox="0 0 64 64"/)
    assert.doesNotMatch(svg, /href=|\sid=|url\(|currentColor|<image\b|<text\b|undefined|NaN/i)
    assert.ok(!shapes.has(shape(svg)), key)
    shapes.add(shape(svg))
  }
})
