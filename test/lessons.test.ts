import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { examples, lessons } from '../src/lessons.ts'
import { SKILLS } from '../src/talents.ts'
import { CombatSim } from '../src/combat.ts'
// @ts-expect-error The same unbundled JS module runs in the recorder and under Node.
import { setup } from '../scripts/lesson-scenes.mjs'

test('each movement has a unique, seekable 60 fps clip with its own cover and a valid key frame', () => {
  const media = 'public/media/'
  const unique = new Set<string>()
  assert.deepEqual(
    readdirSync(media)
      .filter((f) => f.endsWith('.mp4'))
      .sort(),
    Object.keys(lessons)
      .map((k) => k + '.mp4')
      .sort(),
  )
  for (const [name, [tick, input, outcome]] of Object.entries(lessons)) {
    assert.ok(Object.hasOwn(SKILLS, name) && input && outcome, name)
    const file = readFileSync(media + name + '.mp4')
    const stamp = createHash('sha256').update(file).digest('hex')
    assert.ok(!unique.has(stamp), name)
    unique.add(stamp)
    assert.equal(readFileSync(media + name + '.webp').toString('ascii', 8, 12), 'WEBP')
    assert.ok(file.indexOf('moov') > 0 && file.indexOf('moov') < file.indexOf('mdat'), name)
    const mediaHeader = file.indexOf('mdhd'),
      timeTable = file.indexOf('stts')
    assert.equal(file[mediaHeader + 4], 0)
    assert.equal(file.readUInt32BE(timeTable + 8), 1, name)
    assert.equal(file.readUInt32BE(mediaHeader + 16) / file.readUInt32BE(timeTable + 16), 60, name)
    const frames = file.readUInt32BE(timeTable + 12)
    assert.ok(tick + 4 < frames, name)
    assert.equal(setup(CombatSim, name).len, frames, name)
  }
})

test('demolition, rescue and wing loss are actual combat events in their demonstrations', () => {
  for (const name of [
    'forester',
    'splinter',
    'salvage',
    'quarry',
    'shelter',
    'backlash',
    'gather',
    'lodestone',
  ] as const) {
    const scene = setup(CombatSim, name)
    const s: CombatSim = scene.s
    const events: string[] = []
    for (let i = 0; i < scene.len; i++) {
      const before = s.player.guard
      scene.step(i)
      for (const event of s.events) {
        events.push(i + event.type)
        if (event.lostWing && event.type === 'hit') events.push(i + 'wing')
      }
      if (s.player.guard - before > 4) events.push(i + 'reclaim')
    }
    const checks = {
      forester: ['111hit'],
      splinter: ['22explosion', '22hit'],
      salvage: ['22reclaim'],
      quarry: ['22explosion', '22hit', '22hit'],
      shelter: ['53hurt', '53surge'],
      backlash: ['21wing', '139kill'],
      gather: ['33pickup'],
      lodestone: ['50pickup'],
    }
    for (const trigger of checks[name]) {
      const index = events.indexOf(trigger)
      assert.ok(index >= 0, name + ' ' + trigger)
      events.splice(index, 1)
    }
  }
})

test('all nodes have exactly one explanation format', () => {
  assert.deepEqual([...Object.keys(lessons), ...Object.keys(examples)].sort(), Object.keys(SKILLS).sort())
})
