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
    gauge.begin(t, t, () => scene(t / 1000, phase))
    gauge.to('fight', t + 1)
    gauge.to('drawing', t + 1 + work)
    gauge.end(true)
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
  gauge.begin(3120, 3120, () => scene(3, 1))
  gauge.end(true)
  assert.equal(gauge.hitches.length, 1)
  assert.equal(gauge.hitches[0]!.note, 'creature werewolf')
  gauge.begin(9000, 9000, () => scene(9, 1))
  gauge.end(true)
  assert.equal(gauge.hitches.length, 1, 'a hidden page is a pause')
})

test('a long gap belongs to the picture that made it, not to the one that came after', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 1, 16, 3, 1)
  // The world takes ninety milliseconds in this picture, so the next one is late.
  gauge.begin(2000, 2000, () => scene(2, 1))
  gauge.to('world', 2090)
  gauge.end(true)
  // The late one itself is quick, and busy with something else.
  gauge.begin(2100, 2100, () => scene(2, 1))
  gauge.to('bodies', 2102)
  gauge.end(true)
  gauge.begin(2116, 2116, () => scene(2, 1))
  assert.equal(gauge.hitches.length, 1)
  assert.equal(gauge.hitches[0]!.part, 'world')
  assert.equal(gauge.hitches[0]!.ms, 100)
})

test('work between two pictures and the shadows have shares of their own', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 1, 16, 3, 1)
  gauge.begin(2000, 2000, () => scene(2, 1))
  gauge.shadows(2)
  gauge.to('drawing', 2005)
  gauge.end(true)
  gauge.beside(70)
  gauge.begin(2090, 2090, () => scene(2, 1))
  assert.equal(gauge.hitches.at(-1)!.part, 'loading')
  play(gauge, 2106, 10, 16, 3, 1)
  const [row] = gauge.stretches
  assert.ok(row!.parts[PARTS.indexOf('shadows')]! >= 0)
  assert.ok(
    row!.parts.every((ms) => ms >= 0),
    'nothing is taken out twice',
  )
})

test('the way between two sectors is measured apart from the fight', () => {
  const gauge = new Gauge()
  play(gauge, 1000, 12, 16, 3, 1)
  const fights = gauge.stretches.length,
    stops = gauge.hitches.length
  gauge.trips.start(12, 2, true)
  let t = 13_000
  const picture = (ms: number, work?: () => void) => {
    gauge.begin(t, t, () => scene(12, 2))
    work?.()
    gauge.end(false)
    t += ms
  }
  picture(16)
  picture(16, () => gauge.trips.build(5))
  picture(64, () => gauge.trips.build(41))
  gauge.trips.shaders(320)
  picture(20, () => gauge.trips.send(9))
  picture(16, () => gauge.trips.first(7))
  picture(16)
  gauge.trips.end(0.4)
  const [trip] = gauge.trips.list
  assert.deepEqual(
    { ...trip, fps: 0 },
    {
      t: 12,
      phase: 2,
      stairs: true,
      build: 46,
      buildWorst: 41,
      shaders: 320,
      send: 9,
      first: 7,
      held: 0.4,
      fps: 0,
      worst: 64,
      during: 'building',
    },
  )
  assert.equal(gauge.stretches.length, fights)
  assert.equal(gauge.hitches.length, stops, 'the stairs are no hitch of the fight')
  gauge.arrive({ t: 30, name: 'mantid', fetch: 210, rig: 14, maps: 55, shaders: 80, worst: 4.4 })
  const report = {
    at: '',
    stage: 1,
    endless: false,
    stretches: gauge.stretches,
    hitches: gauge.hitches,
    trips: gauge.trips.list,
    arrivals: gauge.arrivals,
  }
  assert.match(reportText(report), /to s2 by stairs: .* max 64 \(building\) .* build 46 \(41 at once\)/)
  assert.match(reportText(report), /Bodies: 0:30 mantid fetch 210 rig 14/)
  assert.match(reportMarkup(report), /Between sectors/)
})

test('behind menus nothing is written down', () => {
  const gauge = new Gauge()
  for (let t = 1000; t < 40_000; t += 16) {
    gauge.begin(t, t, () => scene(1, 1))
    gauge.end(false)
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

test('the shadow kernel retains all five filtered taps, rotation and the separate cube path', async () => {
  const { rotateShadowKernel } = await import('../src/shading.ts')
  const { ShaderChunk } = await import('three')
  const code = ShaderChunk.shadowmap_pars_fragment
  assert.equal(code.match(/disk \* vec2\(/g)?.length, 5)
  assert.match(code, /vogelDiskSample\( 4, 5, phi \).x/)
  assert.equal(rotateShadowKernel({ shadowmap_pars_fragment: code }), false)
  assert.equal(rotateShadowKernel({ shadowmap_pars_fragment: 'unknown' }), false)
  const points = Array.from(code.matchAll(/disk \* vec2\( ([.\d-]+), ([.\d-]+) \)/g))
  for (const phi of [0, 0.001, 1, 2.7, Math.PI, 5.99]) {
    for (const [i, [, x, y]] of points.entries()) {
      const angle = i * 2.399963229728653 + phi,
        r = Math.sqrt((i + 0.5) / 5)
      assert.ok(Math.abs(+x * Math.cos(phi) - +y * Math.sin(phi) - r * Math.cos(angle)) < 1e-10)
      assert.ok(Math.abs(+x * Math.sin(phi) + +y * Math.cos(phi) - r * Math.sin(angle)) < 1e-10)
    }
  }
})

test('short Giza phases keep separate frame budgets, including the last partial second', () => {
  const gauge = new Gauge()
  play(gauge, 100, 2, 1000 / 60, 4, 6)
  gauge.checkpoint(scene(2, 6))
  gauge.checkpoint(scene(2, 6))
  play(gauge, 10100, 0.44, 25, 5, 7)
  gauge.checkpoint(scene(2.44, 7))
  assert.equal(gauge.stretches.length, 2)
  assert.equal(gauge.stretches[0].overBudget, 0)
  assert.equal(gauge.stretches[1].overBudget, gauge.stretches[1].frames)
  const report = { at: '', stage: 5, endless: false, hitches: [], stretches: gauge.stretches }
  assert.match(reportMarkup(report), /Weigh<\/th><td>60<\/td><td>0%/)
  assert.match(reportMarkup(report), /Write<\/th><td>40<\/td><td>100%/)
  assert.match(reportText(report), /Write lv4 40fps p95 25/)
})
