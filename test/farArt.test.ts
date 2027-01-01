import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterVista } from '../src/afterVistas.ts'
import { farStamp, logStamp } from '../src/logStamps.ts'
import { atlasIcon } from '../src/showpiece.ts'

test('the two stations and three dragon routes have their own skies in thumbnails and stories without aliasing old routes', () => {
  const ids = new Set<string>()
  for (const [index, place] of [[16, 'Pharos'], [17, 'Arecibo'], [18, 'Socotra'], [19, 'Danakil'], [20, 'Tianmen']] as const) {
    const draw = () => {
      const svg = afterVista(index)
      assert.ok(svg.includes('aria-label="' + place + '"'))
      assert.match(svg, /viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice"/)
      assert.doesNotMatch(svg, /<(?:image|script|foreignObject|filter|use|text)\b|href=|NaN|undefined|Infinity/i)
      assert.ok(svg.length < 16 * 1024 && (svg.match(/<[a-z]/g)?.length ?? 0) < 180)
      const id = svg.match(/<linearGradient id="([^"]+)"/)?.[1]
      assert.ok(id && !ids.has(id))
      ids.add(id)
      assert.deepEqual(svg.match(/url\([^)]+\)/g), ['url(#' + id + ')'])
      return svg.replaceAll(id, 'sky')
    }
    assert.equal(draw(), draw())
  }
  for (const id of [8, 12, 13, 14, 15, 16.5, 21, Infinity, NaN]) assert.equal(afterVista(id), '')
})

test('Giza, Pharos and Arecibo fit the same atlas cell as a log stamp, with distinct reliefs and no shared IDs', () => {
  const silhouette = (svg: string) => svg.replace(/#[a-f0-9]{6}/gi, '')
  const shapes = new Set(Array.from({ length: 12 }, (_, i) => silhouette(logStamp(i))))
  const frame = atlasIcon(logStamp(0)).split('>')[0]
  for (const id of [12, 13, 14, 15, 16, 17]) {
    const svg = farStamp(id)
    assert.equal(logStamp(id), '')
    assert.match(svg, /^<svg aria-hidden="true".*viewBox="0 0 64 64".*<\/svg>$/)
    const loot = farStamp(id, true)
    assert.match(loot, /^<svg class="loot-icon"/)
    assert.equal(loot.replace(' class="loot-icon"', ''), svg)
    assert.equal(atlasIcon(loot).replace(' class="loot-icon"', '').split('>')[0], frame)
    assert.doesNotMatch(svg, /\sid=|href=|url\(|<image|<filter|<text|NaN|undefined|currentColor/)
    assert.equal(shapes.has(silhouette(svg)), false)
    shapes.add(silhouette(svg))
  }
  for (const id of [-1, 0, 11, 12.5, 18, 19, 20, Infinity, NaN]) assert.equal(farStamp(id), '')
})
