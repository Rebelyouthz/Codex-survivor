import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('the opening streams from its first byte range and has a 576-frame picture and a stereo soundtrack', () => {
  const film = readFileSync('public/meridian-dawn.mp4')
  const header = film.indexOf('moov')
  const data = film.indexOf('mdat')
  assert.ok(header > 0 && data > header && data < 64 * 1024, 'metadata must fit in the initial range')
  const meta = film.subarray(header, data)
  const avc = meta.indexOf('avc1')
  const audio = meta.indexOf('mp4a')
  assert.ok(avc > 0 && audio > 0)
  assert.equal(meta.readUInt16BE(avc + 28), 1536)
  assert.equal(meta.readUInt16BE(avc + 30), 960)
  assert.equal(meta.readUInt16BE(audio + 20), 2)
  const samples = meta.indexOf('stsz', avc)
  assert.ok(samples > avc && samples < audio)
  assert.equal(meta.readUInt32BE(samples + 12), 576)
})
