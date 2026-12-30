import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gizaVista } from '../src/sunPostcard.ts'

test('Giza fits the travel album and a second copy cannot borrow the first sky', () => {
  const ids = new Set<string>()
  const draw = () => {
    const svg = gizaVista()
    assert.match(svg, /^<svg [^>]+viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice"/)
    assert.match(svg, /role="img" aria-label="Giza"/)
    assert.doesNotMatch(svg, /<(?:image|script|foreignObject|style|filter|use|text)\b|href=|NaN|undefined|Infinity|currentColor/i)
    assert.ok(svg.length < 16 * 1024 && (svg.match(/<[a-z]/g)?.length ?? 0) < 180)
    const sky = svg.match(/<linearGradient id="([^"]+)"/)?.[1]
    assert.ok(sky && !ids.has(sky))
    ids.add(sky)
    assert.deepEqual(svg.match(/url\([^)]+\)/g), ['url(#' + sky + ')'])
    return svg.replaceAll(sky, 'sky')
  }
  assert.equal(draw(), draw())
})
