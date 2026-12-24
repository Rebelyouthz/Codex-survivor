import assert from 'node:assert/strict'
import test from 'node:test'
import { Color } from 'three'
import { Gore } from '../src/gore.ts'
import { hunterImpulse, hunterFall } from '../src/hunt.ts'
import { breakMask } from '../src/hunterDamage.ts'
import type { CombatEvent } from '../src/combat.ts'
import { approach, type Report } from '../src/gauge.ts'
import { AudioAssets } from '../src/audioAssets.ts'
import { fittingClip, pressure, mapThemes } from '../src/scoreDirector.ts'
import { audioClips } from '../src/audioIndex.ts'

test('fresh deposits deepen a pool, the drop ring cannot evict it, and resets leave no ghost sheets', () => {
  const g = new Gore(3),
    red = new Color('#870c1a')
  const attrs = g.mesh.geometry.attributes
  g.budget = 3
  const pool = () => g.lay('pool', 1, 1, 1, 0, 1, 2, 20, red)
  pool()
  pool()
  const load = attrs.throwBy!
  assert.ok(load.getZ(1) > load.getZ(0))
  for (let i = 0; i < 100; i++) g.land(1, 1, 3, 1, 0.04, red)
  g.step(1)
  assert.equal(g.count, 20)
  assert.equal(g.mesh.geometry.instanceCount, 21)
  assert.equal(attrs.sheet!.getZ(1), 20)
  assert.equal(load.getZ(3), 1)
  g.step(13)
  pool()
  assert.equal(load.getZ(2), load.getZ(0))
  g.clear()
  g.land(1, 1, 0, 0, 0.04, red)
  g.step(0.1)
  assert.equal(g.count, 1)
  assert.equal(attrs.sheet!.getZ(1), 0)
  assert.ok(load.getZ(3) < 0.03)
  g.step(12)
  assert.equal(g.mesh.visible, false)
  g.dispose()
})

test('Skinwalker recoil varies with weapon, indirect hits do not borrow its dismemberment', () => {
  const shot = (weapon: CombatEvent['weapon']) => ({ weapon, element: 'physical', zone: 'head' }) as CombatEvent
  const blast = shot('mortar')
  assert.equal(hunterFall(blast), 'blast')
  assert.ok(breakMask(blast, 1))
  assert.equal(breakMask({ ...blast, source: 'pool' }, 1), 0)
  assert.equal(breakMask({ ...blast, element: 'ice' }, 1), 0)
  assert.ok(hunterImpulse(shot('shotgun'))[0] > hunterImpulse(shot('smg'))[0])
  assert.ok(hunterImpulse(shot('harpoon'))[3] < 0)
  assert.deepEqual(
    hunterImpulse({ ...blast, powerId: 'meteor' }),
    hunterImpulse({ ...shot('katana'), powerId: 'meteor' }),
  )
})
test('the first stair report excludes fights downstairs and handles older recordings', () => {
  const r = {
    trips: [{ stairs: true, t: 125, phase: 2 }],
    stretches: [10, 60, 70, 120, 130].map((t) => ({
      t,
      phase: t > 125 ? 2 : 1,
      parts: [t > 125 ? 99 : t > 65 ? 3 : 1],
      rest: 1,
      foes: 3,
      drops: 4,
      calls: 26,
      fps: t > 65 ? 35 : 60,
      slow: 26,
    })),
  } as Report
  assert.match(approach(r), /60 → 35 fps/)
  assert.match(approach(r), /fight 1 → 3 ms/)
  assert.equal(approach({ ...r, trips: undefined }), '')
})
test('each map has its own theme and pressure stays bounded at full load', () => {
  assert.equal(new Set(mapThemes).size, 4)
  assert.ok(pressure(0, 0, 0) < pressure(12, 4, 0))
  assert.equal(pressure(150, 300, 500), 1)
  assert.ok(mapThemes.every((theme) => audioClips.includes(theme)))
  const fittings = ['muzzle', 'sight', 'magazine', 'wrap'].map(fittingClip)
  assert.equal(new Set(fittings).size, 4)
  assert.ok(fittings.every((id) => audioClips.includes(id)))
})
test('the score resumes at its previous position after a descent and leaves birds unfiltered', async () => {
  const starts: number[] = [],
    destinations: unknown[] = []
  const gain = { setTargetAtTime() {}, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} }
  const node = () => ({
    gain,
    connect(other: unknown) {
      destinations.push(other)
      return other
    },
  })
  const filter = { ...node(), Q: { value: 0 }, frequency: { value: 0, setTargetAtTime() {} } }
  const context = {
    currentTime: 0,
    createGain: node,
    createBiquadFilter: () => filter,
    createBufferSource: () => ({
      ...node(),
      start(_: number, offset: number) {
        starts.push(offset)
      },
      stop() {},
    }),
  }
  const assets = new AudioAssets(context as unknown as AudioContext, {} as AudioNode)
  Object.assign(assets, { load: async () => ({ duration: 60 }) })
  const music = async (track: string, time: number) => {
    context.currentTime = time
    assets.loops(track, 'fern-birds')
    await Promise.resolve()
  }
  await music(mapThemes[0], 0)
  assert.ok(destinations.includes(filter))
  assert.notEqual(destinations.at(-1), filter)
  await music('deep-shaft', 71)
  await music(mapThemes[0], 80)
  await music(mapThemes[0], 81)
  assert.deepEqual(starts, [0, 0, 0, 11])
})
