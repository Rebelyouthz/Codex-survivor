import assert from 'node:assert/strict'
import test from 'node:test'
import { compare, Gauge, PARTS, reportMarkup, reportText, type Scene } from '../src/gauge.ts'
import { lightenShading } from '../src/shading.ts'

const scene = (t: number, phase: number): Scene => ({
  t,
  phase,
  level: 4,
  foes: 12,
  shots: 3,
  drops: 40,
  calls: 80,
  sharp: 1.2,
})
/** Play `seconds` at a steady pace, with `work` milliseconds of drawing in each frame. */
function play(gauge: Gauge, from: number, seconds: number, ms: number, work: number, phase: number) {
  for (let t = from; t < from + seconds * 1000; t += ms) {
    gauge.begin(t)
    gauge.to('fight', t + 1)
    gauge.to('drawing', t + 1 + work)
    gauge.end(t, true, () => scene(t / 1000, phase))
  }
}

test('a run becomes stretches with a pace and a share for every part', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 21, 1000 / 60, 4, 1)
  play(gauge, 22_000, 21, 1000 / 40, 9, 2)
  const [above, below] = compare(gauge.stretches)
  assert.ok(Math.abs(above!.fps - 60) < 2, String(above!.fps))
  assert.ok(below!.fps < 45 && below!.fps > 38, String(below!.fps))
  assert.equal(above!.parts.length, PARTS.length)
  assert.ok(below!.parts[4]! > above!.parts[4]!)
  assert.ok(above!.rest > 10, 'the rest of the frame belongs to the browser')
})

test('a hitch is remembered with what came just before it, a pause is not', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 2, 16, 3, 1)
  gauge.note('creature werewolf', 3100)
  gauge.begin(3120)
  gauge.to('drawing', 3190)
  gauge.end(3120, true, () => scene(3, 1))
  assert.equal(gauge.hitches.length, 1)
  assert.equal(gauge.hitches[0]!.note, 'creature werewolf')
  gauge.begin(9000)
  gauge.end(9000, true, () => scene(9, 1))
  assert.equal(gauge.hitches.length, 1, 'a hidden page is a pause')
})

test('behind menus nothing is written down', () => {
  const gauge = new Gauge()
  for (let t = 1000; t < 40_000; t += 16) {
    gauge.begin(t)
    gauge.end(t, false, () => scene(1, 1))
  }
  assert.equal(gauge.stretches.length, 0)
  assert.ok(gauge.live.fps > 50)
})

test('an hour long dive keeps its beginning and stays small', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 3000, 50, 5, 1)
  assert.ok(gauge.stretches.length <= 90)
  assert.ok(gauge.stretches[0]!.t < 60)
})

test('the notes are numbers and cannot carry markup', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 21, 20, 4, 1)
  gauge.hitches.push({ t: 5, ms: 90, part: 'world', note: '<img src=x onerror=alert(1)>' })
  const report = { at: '', stage: 1, endless: false, stretches: gauge.stretches, hitches: gauge.hitches }
  assert.ok(!reportMarkup(report).includes('<img'))
  assert.match(reportText(report), /p95/)
})

test('the lighter shading still finds its place in this version of Three', () => {
  const chunk = { lights_physical_pars_fragment: 'nothing to see' }
  assert.equal(lightenShading(chunk), false, 'an unknown wording is left alone')
  // Importing the module has patched the real one already.
  return import('three').then(({ ShaderChunk }) => {
    assert.match(ShaderChunk.lights_physical_pars_fragment, /ifndef MATTE/)
    assert.match(ShaderChunk.lights_physical_pars_fragment, /defined\( USE_ENVMAP \)/)
  })
})
