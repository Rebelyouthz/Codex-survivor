import assert from 'node:assert/strict'
import test from 'node:test'
import { afterStories } from '../src/afterStory.ts'
import { crewNames, crewPortrait } from '../src/crewPortraits.ts'

test('the numbered cabin portraits follow the actual manifest across both books', () => {
  const book = afterStories()
  assert.equal(crewNames.length, 8)
  const faces = new Set<string>()
  const marks = new Set<string>()
  for (const [index, name] of crewNames.entries()) {
    const scene = book[(index < 4 ? 'soundings' : 'eclipse') + '-a' + (index % 4 + 1) + '-won']
    assert.equal(scene.vista, index)
    assert.equal(scene.title, 'RESCUE ' + (index + 1) + ' / ' + name)
    const svg = crewPortrait(index)
    assert.ok(svg.includes('aria-label="' + name + '"'))
    const face = svg.match(/<g clip-path="[^"]+">(.+)<\/g>/)?.[1]
    const numeral = svg.match(/fill-rule="evenodd" d="([^"]+)"/)?.[1]
    assert.ok(face && numeral, name)
    faces.add(face.replace(/#[0-9a-f]{6}|zpr-crew-\d+/gi, ''))
    marks.add(numeral)
  }
  assert.equal(faces.size, crewNames.length)
  assert.equal(marks.size, crewNames.length)
})

test('the roll and the selected portrait can render twice without leaking clips, styles or dependencies', () => {
  const ids = new Set<string>()
  for (const index of crewNames.keys()) {
    const draw = () => {
      const svg = crewPortrait(index)
      assert.match(svg, /^<svg [^>]+viewBox="0 0 200 200" role="img"/)
      assert.ok(svg.endsWith('</svg>'))
      assert.doesNotMatch(svg, /<\/?(?:image|script|foreignObject|style|filter|use|animate|text)\b|(?:href|style)=|NaN|undefined|Infinity|currentColor/i)
      assert.ok(svg.length < 12 * 1024 && (svg.match(/<[a-z]/g)?.length ?? 0) <= 120)
      const names = Array.from(svg.matchAll(/\sid="([^"]+)"/g), match => match[1])
      const refs = Array.from(svg.matchAll(/url\(#([^)]+)\)/g), match => match[1])
      assert.equal(names.length, 2)
      assert.deepEqual(names.sort(), refs.sort())
      for (const id of names) {
        assert.ok(!ids.has(id))
        ids.add(id)
      }
      return svg.replaceAll(/zpr-crew-\d+/g, 'crew')
    }
    assert.equal(draw(), draw())
  }
})

test('an absent log entry never falls through to a future crew member', () => {
  for (const index of [-1, 8, 2.5, NaN, Infinity]) assert.equal(crewPortrait(index), '')
})
