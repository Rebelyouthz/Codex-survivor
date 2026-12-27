import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GRADES } from '../src/deal.ts'
import { gradeSteps, stopTimes } from '../src/reels.ts'
import { highScale } from '../src/phone16.ts'

test('reveal climbs only to the actual roll, even on a single rerolled card', () => {
  for (const [rank, grade] of GRADES.entries()) {
    for (const hand of [[grade], [grade, ...GRADES.slice(1, 4)]]) {
      const stop = stopTimes(hand)[0]
      const steps = gradeSteps(grade, stop)
      assert.deepEqual(steps.map(s => s.value), GRADES.slice(0, rank + 1))
      assert.equal(steps[0].at, 0)
      for (let i = 1; i < steps.length; i++) assert.ok(steps[i].at > steps[i - 1].at)
      assert.ok(steps.at(-1)!.at <= stop - 230)
    }
  }
})

test('fixed High reaches the adaptive ceiling upright and sideways without raising desktop cost', () => {
  assert.equal(highScale(393, 852), 2)
  assert.equal(highScale(852, 393), 2)
  assert.equal(highScale(1920, 1080), 1.8)
})
