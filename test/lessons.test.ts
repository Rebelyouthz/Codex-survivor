import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { examples, lessons, prestigeLessons } from '../src/lessons.ts'
import { SKILLS } from '../src/talents.ts'
import { value } from '../src/cardMetrics.ts'
import { standing } from '../src/heroKit.ts'
import { lessonClips } from '../src/lessonClips.ts'
import { lessonStats } from '../src/lessonStats.ts'
import { Progression } from '../src/progression.ts'
import { CombatSim } from '../src/combat.ts'
// @ts-expect-error The same unbundled JS module runs in the recorder and under Node.
import { setup } from '../scripts/lesson-scenes.mjs'

test('each movement has a unique, seekable 60 fps clip with its own cover and a valid key frame', () => {
  const media = 'public/media/'
  const all = { ...lessons, ...prestigeLessons }
  const unique = new Set<string>()
  assert.deepEqual(
    readdirSync(media)
      .filter((f) => f.endsWith('.mp4'))
      .sort(),
    Object.keys(all)
      .map((k) => k + '.mp4')
      .sort(),
  )
  for (const [name, [tick, input, outcome]] of Object.entries(all)) {
    assert.ok((Object.hasOwn(SKILLS, name) || Object.hasOwn(prestigeLessons, name)) && input && outcome, name)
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

test('each Prestige clip shows its named skill at the cue in the recorded simulation', () => {
  for (const [name, [frame]] of Object.entries(prestigeLessons)) {
    const shot = setup(CombatSim, name)
    const sim: CombatSim = shot.s
    for (let t = 0; t < shot.len; t++) {
      shot.step(t)
      if (t !== frame) continue
      if (name === 'twin-grip') {
        assert.equal(sim.player.magazine, 12)
        assert.equal(sim['volleys'], 6)
        assert.deepEqual(shot.hits, [frame, frame])
        assert.ok(sim.events.some((e) => e.type === 'power'))
      } else if (name === 'rolling-belt') {
        assert.equal(sim['magazines'].pistol, 0)
        assert.equal(sim.currentWeapon, 'smg')
      } else if (name === 'crossfire') {
        assert.deepEqual(shot.hits, [frame, frame])
        assert.equal(new Set(sim.events.filter((e) => e.type === 'hit').map((e) => e.targetId)).size, 2)
      } else {
        assert.equal(sim.perfectReloads, 1)
        assert.ok(sim['steadyUntil'] > sim.tick)
        assert.equal(sim.currentWeapon, 'pistol')
      }
    }
    if (name === 'rolling-belt') {
      assert.equal(shot.cycles, 1)
      assert.equal(sim['magazines'].smg, 24)
      assert.equal(sim['magazines'].pistol, 11)
    }
  }
})

test('all 72 previews use their intended format and the active expedition stats', () => {
  assert.deepEqual([lessons, examples, prestigeLessons].map((set) => Object.keys(set).length), [45, 23, 4])
  const p = new Progression({
    hero: { attributes: { strength: 8, reach: 4, resonance: 5, vitality: 3 }, skillPoints: 5 },
    buildings: { home: 4 },
  })
  const before = structuredClone(p.state)
  const compare = lessonStats(p)
  const stats = standing(p)
  const cut = compare('keen')
  assert.equal(compare('surge'), 'Charge per kill · 1.2 → 1.55')
  assert.equal(compare('lodestone'), 'Pickup radius · 2.83 → 3.73 m')
  assert.equal(compare('shelter'), 'Revive · ' + Math.ceil(stats.health / 4) + ' of ' + stats.health + ' HP')
  assert.equal(compare('duplex'), 'Auto slots · 3 → 4')
  assert.equal(compare('array'), '2 s base timer · 1.88 → 1.84 s')
  assert.deepEqual(p.state, before)
  assert.ok(p.learnSkill('keen'))
  assert.equal(cut, 'First cut · ' + value(stats.hit('katana')) + ' → ' + value(standing(p).hit('katana')) + ' damage')
  assert.equal(lessonStats(p)('keen'), cut)
})

test('20 rapid reel switches promote only the next fetch, abort stale ones and release both on close', async (t) => {
  const calls: AbortSignal[] = []
  const urls: string[] = []
  t.mock.method(globalThis, 'fetch', (src: string, { signal }: RequestInit) => {
    calls.push(signal!)
    urls.push(src)
    return new Promise<Response>((_, reject) => signal!.addEventListener('abort', () => reject(new Error('abort'))))
  })
  const cache = lessonClips((key) => key)
  const pending = []
  for (let i = 0; i <= 20; i++) {
    pending.push(cache.select(String(i), String(i + 1)))
    assert.equal(calls.filter((s) => !s.aborted).length, 2)
  }
  assert.equal(new Set(urls).size, 22)
  assert.equal(urls.length, 22)
  cache.retain()
  assert.ok(calls.every((s) => s.aborted))
  assert.ok((await Promise.all(pending)).every((result) => result === undefined))
})
