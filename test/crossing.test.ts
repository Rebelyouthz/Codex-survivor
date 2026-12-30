import assert from 'node:assert/strict'
import test from 'node:test'
import { Arrival, Crossing, LATE, OPENS, RESERVE, VEIL } from '../src/crossing.ts'

const STAIRS = 4.8,
  dt = 1 / 60
/** Walk on until she is let in or `limit` seconds have gone. The place is drawn after `ready` seconds. */
function walk(way: Crossing, ready: number, limit = 30, skipAt = Infinity) {
  let t = 0,
    waited = 0
  while (way.left && t < limit) {
    if (t >= skipAt) way.skip()
    way.step(dt, t >= ready)
    t += dt
    if (way.holding) waited += dt
  }
  return { t, waited }
}

test('a sector that is ready in time costs no more than its picture', () => {
  for (const stairs of [0, STAIRS]) {
    const way = new Crossing()
    way.begin(stairs)
    const { t, waited } = walk(way, 1)
    assert.ok(Math.abs(t - (stairs || VEIL)) < 0.05, String(t))
    assert.equal(waited, 0)
  }
})

test('she never comes in before the first picture is drawn, whatever cover is up', () => {
  for (const stairs of [0, STAIRS]) {
    const way = new Crossing()
    way.begin(stairs)
    const { t } = walk(way, 7)
    assert.ok(t >= 7, String(t))
    assert.ok(t < 7 + OPENS + 0.1)
  }
})

test('skip goes over the picture and not over the wait', () => {
  const eager = new Crossing()
  eager.begin(STAIRS)
  const early = walk(eager, 3, 30, 0.5)
  assert.ok(early.t >= 3, 'the sector was not there yet')
  assert.ok(early.t < 3 + OPENS + 0.1, 'and she goes in as soon as it is')
  const late = new Crossing()
  late.begin(STAIRS)
  const quick = walk(late, 1, 30, 1.5)
  assert.ok(quick.t < 1.5 + OPENS + 0.1, 'with nothing to wait for, skip opens at once')
})

test('skip answers once, and only on the stairs', () => {
  const way = new Crossing()
  assert.equal(way.skip(), false)
  way.begin(0)
  assert.equal(way.skip(), false)
  way.begin(STAIRS)
  assert.equal(way.skip(), true)
  assert.equal(way.skip(), false)
  assert.ok(way.hidden, 'the old sector is out of sight behind the plain cover')
})

test('the old place is left only when nobody can see it', () => {
  const way = new Crossing()
  way.begin(0)
  way.step(0.2, false)
  assert.equal(way.hidden, false)
  way.step(0.3, false)
  assert.equal(way.hidden, true)
  way.begin(STAIRS)
  assert.equal(way.hidden, false)
  way.step(0.04, false)
  assert.equal(way.hidden, true)
})

test('a place that never comes is announced, and then given up on', () => {
  const way = new Crossing()
  way.begin(STAIRS)
  let t = 0,
    told = 0
  while (!way.overdue && t < 60) {
    way.step(dt, false)
    t += dt
    if (way.late && !told) told = t
  }
  assert.ok(told > STAIRS && told < STAIRS + LATE + 0.1, String(told))
  assert.ok(t > STAIRS + RESERVE - 0.3 && t < STAIRS + RESERVE + 0.3, String(t))
  // Whoever is in charge now draws what there is, and the cover opens on it.
  walk(way, 0)
  assert.equal(way.left, 0)
})

test('a late first picture and a replacement arrival each own their entire reveal', () => {
  const events: boolean[] = []
  const arrival = new Arrival(on => events.push(on))
  arrival.hold()
  arrival.step(30000)
  assert.ok(arrival.covered)
  arrival.reveal(30000, false)
  arrival.step(30419)
  assert.ok(arrival.covered)
  arrival.hold()
  arrival.step(30420)
  assert.ok(arrival.covered)
  arrival.reveal(30500, false)
  arrival.step(30919)
  assert.ok(arrival.covered)
  arrival.step(30920)
  assert.equal(arrival.covered, false)
  arrival.step(40000)
  assert.deepEqual(events, [true, true, false])
  arrival.hold()
  arrival.reveal(50000, true)
  assert.equal(arrival.covered, false)
  arrival.hold()
  arrival.end()
  arrival.reveal(60000, false)
  assert.equal(arrival.covered, false)
})
