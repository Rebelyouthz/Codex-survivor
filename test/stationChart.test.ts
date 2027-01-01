import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterTargets } from '../src/afterRoutes.ts'
import { chartRoad, chartSign, signDrawing } from '../src/afterworldChart.ts'
import type { CombatSim } from '../src/combat.ts'

test('the optional stops do not alias crew berths, neighbouring phases or old map marks', () => {
  const chapters = [0, 1, 2, 3, 4, 5, 6, 7, 16, 17, 18, 19, 20]
  const labels = new Set<string>(), lines = new Set<string>()
  for (const index of chapters) for (const phase of [1, 2, 3]) {
    const title = chartSign(index, phase), drawing = signDrawing(index, phase)
    assert.ok(title && drawing.startsWith('M'))
    labels.add(title)
    lines.add(drawing)
  }
  assert.equal(labels.size, 39)
  assert.equal(lines.size, 39)
  for (const [index, phase] of [[8,1],[15,3],[16,0],[16,4],[17,0],[17,1.5],[21,1]]) {
    assert.equal(chartSign(index, phase), '')
    assert.equal(signDrawing(index, phase), '')
  }
})

test('chart and HUD reuse the same paths and agree with the legend on the five outlying routes', () => {
  class Line {
    readonly d: string
    constructor(d: string) { this.d = d }
  }
  const original = globalThis.Path2D
  globalThis.Path2D = Line as unknown as typeof Path2D
  try {
    const washes = new Set<string>()
    for (const index of [16, 17, 18, 19, 20]) for (const phase of [1, 2, 3]) {
      const sim = { phase, sounding: { index, route: afterTargets(index) }, objectives: [{}, {}, {}] } as unknown as CombatSim
      function draw(small: boolean) {
        const strokes: Line[] = []
        const ctx = {
          strokeStyle: '',
          save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, closePath() {},
          moveTo() {}, lineTo() {}, quadraticCurveTo() {}, fill() {},
          stroke(line?: Line) {
            assert.match(ctx.strokeStyle, /^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i)
            if (ctx.strokeStyle.length === 9 && ctx.strokeStyle.endsWith('29')) washes.add(ctx.strokeStyle)
            if (line) strokes.push(line)
          },
        }
        chartRoad(ctx as unknown as CanvasRenderingContext2D, sim, small, 0, 0, small ? 2 : 7, [])
        assert.equal(strokes.map(line => line.d).join(''), signDrawing(index, phase))
        return strokes
      }
      const chart = draw(false), hud = draw(true)
      chart.forEach((line, i) => assert.equal(line, hud[i]))
    }
    assert.equal(washes.size, 15)
  } finally {
    if (original) globalThis.Path2D = original
    else Reflect.deleteProperty(globalThis, 'Path2D')
  }
})
