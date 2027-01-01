import assert from 'node:assert/strict'
import test from 'node:test'
import { ITEMS } from '../src/progression.ts'
import { lootIcon, playReveals, revealRewards } from '../src/rewards.ts'

test('loot art is reusable inline, with distinct illustrations and safe fallback', () => {
  const keys = [
    'wood',
    'stone',
    'ore',
    'scrap',
    'essence',
    'goldOre',
    'coins',
    'xp',
    'fragments',
    'attribute',
    'skill',
    'heart',
    'bag',
    'mossling',
    'sparkwing',
    'egg',
    'rift',
    'nova',
  ]
  const icons = keys.map(lootIcon)
  assert.equal(new Set(icons).size, keys.length)
  const fallback = lootIcon('unknown')
  for (const art of [...icons, ...Object.keys(ITEMS).map(lootIcon)]) {
    assert.match(art, /^<svg .*aria-hidden="true".*<path/s)
    assert.doesNotMatch(art, /\sid=|href=|url\(/)
    assert.notEqual(art, fallback)
  }
  for (const key of ['__proto__', 'constructor', '<img onerror=alert()>']) assert.equal(lootIcon(key), fallback)
})

test('each reward arrives, flies and lands in the bag in order, even for long hauls', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const count of [1, 3, 10, 21]) {
    const cues: string[] = []
    const skip = playReveals(count, (phase, i) => cues.push(phase + i))
    for(let i=0;i<count*4;i++)t.mock.timers.runAll()
    skip()
    const expected = Array.from({ length: count }, (_, i) => ['drop', 'slam', 'fly', 'store'].map((step) => step + i))
    assert.deepEqual(cues, [...expected.flat(), 'finish' + count])
  }
})

test('skipping mid-flight goes directly to the summary and cancels all remaining effects', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const cues: string[] = []
  const skip = playReveals(3, (phase) => cues.push(phase))
  t.mock.timers.tick(176)
  t.mock.timers.tick(324)
  assert.deepEqual(cues, ['drop', 'slam', 'fly'])
  skip()
  skip()
  t.mock.timers.runAll()
  assert.deepEqual(cues, ['drop', 'slam', 'fly', 'finish'])
})

test('an empty award cannot leave the caller paused', () => {
  let resumed = 0
  revealRewards('Tomt', [], false, () => resumed++)
  assert.equal(resumed, 1)
})
