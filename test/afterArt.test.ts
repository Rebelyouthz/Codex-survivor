import assert from 'node:assert/strict'
import test from 'node:test'
import { afterArt } from '../src/afterArt.ts'
import { afterVista } from '../src/afterVistas.ts'

const stops = ['Callanish', 'Derinkuyu', 'Surtsey', 'Gotland', 'Venice', 'Petra', 'Svalbard', 'Doggerland']
const noImports = /<\/?(?:image|script|foreignObject|style|filter|use|animate|text)\b|(?:href|style)=|NaN|undefined|Infinity|currentColor/i

test('each voyage memento has a distinct atlas-safe drawing even without colour', () => {
  assert.deepEqual(Object.keys(afterArt), stops.map((_, i) => 'voyage-' + i))
  const shapes = new Set<string>()
  for (const [key, svg] of Object.entries(afterArt)) {
    assert.match(svg, /<path /, key)
    assert.doesNotMatch(svg, noImports, key)
    assert.doesNotMatch(svg, /<svg|\sid=|url\(/, key)
    assert.ok(svg.length < 3072, key)
    shapes.add(svg.replace(/#[0-9a-f]{6}/gi, ''))
  }
  assert.equal(shapes.size, stops.length)
})

test('title thumbnails and story plates coexist without sharing a sky gradient or loading media', () => {
  const ids = new Set<string>()
  for (const [i, place] of stops.entries()) {
    const draw = () => {
      const svg = afterVista(i)
      assert.match(svg, /^<svg [^>]+viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice"/)
      assert.ok(svg.includes('aria-label="' + place + '"'))
      assert.ok(svg.endsWith('</svg>'))
      assert.doesNotMatch(svg, noImports, place)
      assert.ok(svg.length < 16 * 1024 && (svg.match(/<[a-z]/g)?.length ?? 0) < 180, place)
      const id = svg.match(/<linearGradient id="([^"]+)"/)?.[1]
      assert.ok(id && !ids.has(id))
      ids.add(id)
      assert.deepEqual(svg.match(/url\([^)]+\)/g), ['url(#' + id + ')'])
      return svg.replaceAll(id, 'sky')
    }
    assert.equal(draw(), draw())
  }
})

test('a stale route index never reveals an unrelated plate', () => {
  for (const i of [-1, 8, 2.5, NaN, Infinity]) assert.equal(afterVista(i), '')
})
