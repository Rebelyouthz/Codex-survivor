import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SunNames } from '../src/sunNames.ts'

test('Giza stacks the Emerald Claw and Gate Warden at the 320 px causeway crossing', () => {
  const names = new SunNames()
  const claw = names.place(160, 191, 81, 320, 568)!
  const guard = names.place(230, 188, 76, 320, 568)!
  assert.equal(claw.y, 191)
  assert.equal(guard.x, 230)
  assert.ok(guard.bottom + 4 <= claw.top)
  const jackal = names.place(81, 204, 74, 320, 568)!
  assert.equal(jackal.y, 204)
  assert.ok(jackal.right + 6 <= claw.left)
  names.begin()
  const alone = names.place(230, 188, 76, 320, 568)!
  assert.equal(alone.y, 188)
  assert.equal(alone, claw)
})

test('four crowded markers stay inside both mobile orientations and never touch', () => {
  const names = new SunNames()
  for (const [width, height] of [[320,568], [568,320], [390,844], [844,390]]) {
    for (const x of [1, width / 2, width - 1]) {
      for (const y of [2, 43, height / 2, height - 2]) {
        names.begin()
        const boxes = [88, 52, 0, 81].map(span => names.place(x, y, span, width, height)!)
        for (const [i, box] of boxes.entries()) {
          assert.ok(box.left >= 5 && box.right <= width - 5)
          assert.ok(box.top >= 5 && box.bottom <= height - 4)
          for (const prior of boxes.slice(0, i)) {
            assert.ok(prior.bottom + 4 <= box.top || box.bottom + 4 <= prior.top)
          }
        }
        assert.equal(names.place(-1, y, 80, width, height), undefined)
        assert.equal(names.place(width + 1, y, 80, width, height), undefined)
      }
    }
  }
})
