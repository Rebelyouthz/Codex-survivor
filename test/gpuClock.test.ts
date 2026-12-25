import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Gauge, compare, reportMarkup, reportText, type Report } from '../src/gauge.ts'
import { GpuClock } from '../src/gpuClock.ts'

function timer(supported = true) {
  const calls = { lookups: 0, available: false, invalid: false, reads: 0, created: 0, disposed: 0 }
  const gl = {
    getExtension() {
      calls.lookups++
      return supported ? { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 } : null
    },
    QUERY_RESULT_AVAILABLE: 3,
    QUERY_RESULT: 4,
    createQuery() {
      calls.created++
      return {}
    },
    deleteQuery() {
      calls.disposed++
    },
    isContextLost: () => false,
    beginQuery() {},
    endQuery() {},
    getParameter: () => calls.invalid,
    getQueryParameter(_: unknown, key: number) {
      if (key === 3) return calls.available
      calls.reads++
      assert.ok(calls.available)
      return 2_500_000
    },
  } as unknown as WebGL2RenderingContext
  return { gl, calls }
}
test('missing GPU timing extension costs one probe and never manufactures a result', () => {
  const clock = new GpuClock(),
    { gl, calls } = timer(false)
  for (let t = 0; t < 4000; t += 16) assert.equal(clock.begin(gl, t), false)
  assert.equal(calls.lookups, 1)
  assert.equal(clock.finish(), undefined)
})
test('polls without waiting, drops disjoint clocks and late results, then reuses one query', () => {
  const clock = new GpuClock(),
    { gl, calls } = timer()
  assert.ok(clock.begin(gl, 0))
  clock.end(gl)
  assert.equal(clock.begin(gl, 100), false)
  assert.equal(calls.reads, 0)
  calls.available = true
  calls.invalid = true
  assert.equal(clock.begin(gl, 200), false)
  assert.equal(clock.finish(), undefined)
  calls.invalid = false
  assert.ok(clock.begin(gl, 510))
  clock.end(gl)
  assert.equal(clock.finish(), undefined)
  assert.equal(clock.begin(gl, 620), false)
  assert.equal(calls.reads, 0)
  assert.ok(clock.begin(gl, 1040))
  clock.end(gl)
  assert.equal(clock.begin(gl, 1100), false)
  assert.deepEqual(clock.finish(), { samples: 1, mean: 2.5, peak: 2.5 })
  assert.equal(calls.created, 1)
  clock.reset(gl)
  assert.equal(calls.disposed, 1)
})
test('short sectors keep their GPU timings and report over-budget frames by count', () => {
  const rate = new Gauge(),
    { gl, calls } = timer()
  const scene = () => ({ t: 1, phase: 1, level: 2, foes: 5, shots: 1, drops: 1, calls: 9, sharp: 1 })
  for (const t of [5, 21, 37, 53, 69, 85, 101]) {
    rate.begin(t, t, scene)
    if (rate.gpu.begin(gl, t)) rate.gpu.end(gl)
    calls.available = true
    rate.end(true)
  }
  rate.checkpoint(scene())
  const s = rate.stretches[0]
  assert.equal(s.gpu?.mean, 2.5)
  const report: Report = {
    at: '',
    stage: 1,
    endless: false,
    hitches: [],
    stretches: [s, { ...s, frames: 2, overBudget: 2, fps: 25, gpu: { mean: 14.5, peak: 15, samples: 3 } }],
  }
  const [sector] = compare(report.stretches)
  assert.equal(sector.fps, 45.5)
  assert.equal(sector.over, 25)
  assert.match(reportMarkup(report), /11.5<\/td><td>15<\/td><td>4/)
  assert.match(reportText(report), /GPU 2.5ms/)
  report.stage = 5
  assert.match(reportMarkup(report), /Sampled GPU/)
  s.gpu = undefined
  report.stretches = [s]
  assert.doesNotMatch(reportMarkup(report), /Sampled GPU/)
})
