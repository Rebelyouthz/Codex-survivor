import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, type CombatEvent, type WeaponId } from '../src/combat.ts'
import { type Disciplines, type Echo, schoolIds, schools } from '../src/discipline.ts'
import { MasteryDrill } from '../src/masteryDrill.ts'
import { SchoolStrokes } from '../src/schoolStrokes.ts'

const study = (id: WeaponId): Disciplines => ({
  weapons: { [id]: { practice: 460, learned: ['grip', 'craft', 'sight', 'link', 'evolve', 'fuse'] } },
})

test('the 42 schools emboss only their own two damage windows with the firing weapon and bearing', () => {
  const view = new SchoolStrokes()
  const geo = view.mesh.geometry
  const buffer = geo.getAttribute('position')
  const seen = new Set<Echo>()
  for (const id of schoolIds) {
    const drill = new MasteryDrill(id, study(id), false, 'pair', 'burst')
    const hits = new Map<number, Echo>()
    let angle = 0
    while (!drill.done) {
      drill.advance(1 / 60, false, ({ sim }) => {
        for (const event of sim.events) {
          if (!event.imprint) continue
          assert.equal(event.type, 'power')
          assert.equal(event.weapon, id)
          assert.ok(Number.isFinite(event.bearing))
          if (hits.size === 0) angle = event.bearing!
          assert.equal(event.bearing, angle)
          hits.set(sim.tick, event.imprint)
          seen.add(event.imprint)
          view.strike(event, event.imprint, id)
        }
      })
      view.step(1 / 60, 1)
      if (drill.sim.tick === drill.fusion || drill.sim.tick === drill.evolution) {
        assert.equal(view.mesh.visible, true, id)
        assert.ok(geo.drawRange.count > 0 && geo.drawRange.count < buffer.count)
        assert.equal(geo.drawRange.count % 3, 0)
        assert.ok(buffer.array.slice(0, geo.drawRange.count * 3).every(Number.isFinite))
      }
    }
    assert.deepEqual(
      [...hits],
      [
        [drill.evolution, schools[id].effect],
        [drill.fusion, schools[id].union],
      ],
      id
    )
    assert.equal(drill.fusion - drill.evolution, 12)
    assert.equal(view.mesh.visible, false)
    assert.equal(geo.drawRange.count, 0)
  }
  assert.equal(seen.size, 8)
  view.dispose()
})

test('stock traffic cannot inherit a mastery pulse, even in a reused pool slot', () => {
  const s = new CombatSim({ seed: 82 })
  const pulse = s['emitPower']('shock', 0, 1, 1, 2, 1, 0, 'electric')!
  pulse.imprint = 'shock'
  pulse.bearing = Math.PI
  pulse.roundSpan = 0.29
  s.events.length = 0
  const spark = s['emitPower']('shock', -1, 2, 1, 1, 0, 1, 'electric')!
  assert.equal(spark, pulse)
  assert.equal(spark.imprint, undefined)
  assert.equal(spark.bearing, undefined)
  assert.equal(spark.roundSpan, undefined)
})

const sample = (kind: Echo): CombatEvent => ({
  type: 'power',
  x: -8,
  y: 4,
  z: 0.16,
  dx: 1,
  dy: 0,
  element: 'physical',
  zone: 'core',
  power: 2.6,
  imprint: kind,
  weapon: 'pistol',
  bearing: Math.PI / 4,
})

test('forked arcs stop on the source even if the distance is shorter than the ordinary card glow', () => {
  const view = new SchoolStrokes()
  const p = { ...sample('shock'), power: 0.8, roundSpan: 0.27 }
  view.strike(p, 'shock', 'pistol')
  const x = p.x
  p.x = 100
  view.step(0.04, 1)
  const position = view.mesh.geometry.getAttribute('position')
  const xs: number[] = []
  for (let n = 0; n < view.mesh.geometry.drawRange.count; n++) xs.push(position.getX(n))
  assert.ok(Math.max(...xs) <= x + 0.53)
  assert.ok(Math.min(...xs) >= x - 0.53)
  assert.ok(xs.some((n) => Math.abs(n - (x - 0.27)) < 0.0001))
  view.dispose()
})

test('low density retains every impact and an idle or paused frame performs no buffer upload', () => {
  const view = new SchoolStrokes()
  const g = view.mesh.geometry
  const pos = g.attributes.position
  const color = g.attributes.color
  const attr = view['point']
  const before = attr.version
  view.step(1 / 60, 1)
  assert.equal(attr.version, before)
  for (const id of schoolIds) {
    const kind = schools[id].union
    view.strike(sample(kind), kind, id)
    view.step(0, 0.63)
    const n = g.drawRange.count,
      paused = attr.version
    assert.ok(n > 0)
    assert.ok(n < pos.count)
    assert.deepEqual(attr.updateRanges, [{ start: 0, count: n * 3 }])
    view.step(0, 0.63)
    assert.equal(attr.version, paused)
    view.clear()
    assert.equal(view.mesh.visible, false)
  }
  // One oversized catch-up should never leave a torn triangle or write the next batch.
  for (let i = 0; i < 36; i++) view.strike(sample('heat'), 'heat', 'mortar')
  view.step(0.13, 1)
  assert.ok(g.drawRange.count <= pos.count)
  assert.equal(g.drawRange.count % 3, 0)
  assert.equal(g.attributes.position, pos)
  assert.equal(g.attributes.color, color)
  assert.ok(pos.array.every(Number.isFinite))
  view.step(0.8, 1)
  assert.equal(view.mesh.visible, false)
  assert.equal(g.drawRange.count, 0)
  let disposed = 0
  g.addEventListener('dispose', () => disposed++)
  view.mesh.material.addEventListener('dispose', () => disposed++)
  view.dispose()
  assert.equal(disposed, 2)
})
