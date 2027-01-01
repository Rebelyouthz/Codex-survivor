import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Turf, TURF } from '../src/turf.ts'

const settle = (turf: Turf, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) turf.update(1 / 60)
}

test('grass lies down under a foot, rises again, and keeps the path', () => {
  const turf = new Turf()
  turf.tread(3, 4, 1, 0, 0.4, 1)
  assert.ok(turf.read(3, 4).flat > 0.9)
  assert.equal(turf.read(6, 4).flat, 0)
  settle(turf, 5)
  const once = turf.read(3, 4)
  assert.ok(once.flat > 0.2 && once.flat < 0.6, 'half risen: ' + once.flat)
  for (let i = 0; i < 6; i++) {
    turf.tread(3, 4, 1, 0, 0.4, 1)
    settle(turf, 3)
  }
  const often = turf.read(3, 4)
  assert.ok(often.flat > once.flat + 0.15, 'a path wears deeper')
  assert.ok(often.flat < 0.85, 'but never quite flat')
  settle(turf, 1)
  assert.equal(turf.restless, 0, 'and then nothing is left to work out')
})

test('a stride parts nearby stems, then each side recoils and settles without repeated impulses', () => {
  const turf = new Turf()
  const stride = () => turf.tread(.16, 0, 1, 0, .46, 1, true)
  stride()
  turf.update(1 / 60)
  assert.ok(turf.read(.16, -.16).z < 0 && turf.read(.16, .16).z > 0)
  assert.equal(turf.read(.16, .96).flat, 0)
  settle(turf, .3)
  assert.ok(turf.read(.16, -.16).z > 0 && turf.read(.16, .16).z < 0)
  for (let i = 0; i < 180; ++i) {
    stride()
    turf.update(1 / 60)
  }
  assert.ok(Math.abs(turf.read(.16, .16).z) < .001)
  settle(turf, 4)
  assert.equal(turf.restless, 0)
  assert.ok(turf.read(.16, .16).flat < .4)
})

test('standing still does not wear the ground', () => {
  const turf = new Turf()
  for (let i = 0; i < 600; i++) {
    turf.tread(0, 0, 0, 0, 0.4, 1)
    turf.update(1 / 60)
  }
  assert.ok(turf.read(0, 0).worn < 0.5)
})

test('a blast throws the grass outward, it swings back past upright and comes to rest', () => {
  const turf = new Turf()
  turf.blast(0, 0, 5, 12)
  let out = 0,
    back = 0
  for (let i = 0; i < 180; i++) {
    turf.update(1 / 60)
    const { x } = turf.read(2, 0)
    out = Math.max(out, x)
    back = Math.min(back, x)
  }
  assert.ok(out > 0.2, 'thrown ' + out)
  assert.ok(back < -0.03, 'and back ' + back)
  settle(turf, 4)
  assert.equal(turf.restless, 0)
  assert.equal(turf.read(2, 0).harm, 0)
})

test('fire burns the middle and a blade cuts what it reaches, before it and not behind', () => {
  const turf = new Turf()
  turf.blast(0, 0, 5, 12, 1.6)
  assert.ok(turf.read(0, 0).harm > 0.9)
  assert.equal(turf.read(3, 0).harm, 0)
  const cut = turf.mow(20, 0, 1, 0, 0.3, 2.2, 1.2, 1)
  assert.ok(cut > 6)
  assert.ok(turf.read(21.2, 0).harm > 0.05 && turf.read(21.2, 0).harm <= 0.5)
  assert.equal(turf.read(18.8, 0).harm, 0)
  for (let i = 0; i < 20; i++) turf.mow(20, 0, 1, 0, 0.3, 2.2, 1.2, 1)
  assert.equal(turf.mow(20, 0, 1, 0, 0.3, 2.2, 1.2, 1), 0, 'what is short already gives no more straws')
})

test('a new place has never been walked, and the picture for the card says so', () => {
  const turf = new Turf()
  turf.tread(1, 1, 0, 1, 0.5, 1)
  turf.blast(0, 0, 4, 9, 1)
  turf.update(1 / 60)
  assert.ok(turf.bytes.some((b, i) => i % 4 === 2 && b > 0))
  turf.reset()
  assert.equal(turf.restless, 0)
  assert.ok(turf.bytes.every((b, i) => b === (i % 4 < 2 ? 128 : 0)))
})

test('a crowd and a hail of fire cost a small part of a picture', () => {
  const turf = new Turf()
  const from = process.cpuUsage()
  for (let i = 0; i < 300; i++) {
    for (let k = 0; k < 40; k++) turf.tread(Math.sin(k) * 15 + i * 0.03, Math.cos(k * 3) * 13, 1, 0, 0.5, 1)
    for (let k = 0; k < 120; k++) turf.pass(Math.sin(k * 7 + i) * 15, Math.cos(k * 5 + i) * 12, 0.6, 0.8, 2)
    if (i % 12 === 0) turf.blast(Math.sin(i) * 9, 2, 5, 12, 1)
    turf.update(1 / 60)
  }
  const spent = process.cpuUsage(from)
  const each = (spent.user + spent.system) / 1000 / 300
  assert.ok(each < 1.6, each.toFixed(2) + ' ms')
  assert.equal(turf.bytes.length, TURF.cells ** 2 * 4)
})

test('footsteps upload only changing rows, keeping skipped draws and a new context exact', () => {
  const turf = new Turf()
  const { map, bytes } = turf
  const side = TURF.cells * 4
  const gpu = new Uint8Array(bytes.length)
  function draw() {
    if (!map.updateRanges.length) gpu.set(bytes)
    else for (const {start, count} of map.updateRanges) {
      assert.equal(start % side, 0)
      assert.equal(count, side)
      gpu.set(bytes.subarray(start, start + count), start)
    }
    assert.deepEqual(gpu, bytes)
    map.clearUpdateRanges()
    map.onUpdate?.(map)
  }
  function foot(z: number) {
    turf.tread(3, z, 0, 1, .4, 1)
    turf.update(1 / 60)
  }
  foot(4)
  assert.equal(map.updateRanges.length, 0, 'send all of the first image')
  draw()
  foot(4)
  assert.ok(map.updateRanges.length > 0 && map.updateRanges.length <= 6)
  foot(4.32)
  draw()
  foot(4.64)
  turf.resend()
  gpu.fill(0)
  foot(4.96)
  assert.equal(map.updateRanges.length, 0, 'pending restore survives a sparse frame')
  draw()
  foot(5.28)
  foot(-19)
  assert.equal(map.updateRanges.length, 0, 'one whole upload for a wide spread')
  draw()
  turf.reset()
  for (let i=0; i<180; i++) foot(2)
  draw()
  const stable = map.version
  for (let i=0; i<60; i++) foot(2)
  assert.equal(map.version, stable, 'no change in encoded bytes for a stationary foot')
  assert.deepEqual(gpu, bytes)
})
