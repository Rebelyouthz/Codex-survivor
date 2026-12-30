import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CombatSim } from '../src/combat.ts'
import { campaignFrom } from '../src/campaign.ts'
import { ARECIBO, PHAROS, stations, doorsAt, type Station } from '../src/farStations.ts'
import { instrument } from '../src/afterSignals.ts'
import { voyageAction } from '../src/afterworldChart.ts'
import { afterTargets } from '../src/afterRoutes.ts'
import { crossingAt } from '../src/voyageSites.ts'

function atLastSignal(station: Station, fast = false) {
  const pages = Array.from({ length: doorsAt(station) }, () =>
    ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
  const campaign = campaignFrom({
    voyage: station === PHAROS ? 'soundings' : 'eclipse',
    log: { pages, carrying: fast ? 0 : 1 },
  }, 4)
  const sim = new CombatSim({ seed: 145, stage: 4, profileLevel: 8, campaign, station, expedition: true, route: true })
  for (const i of [0,1,3,4]) sim.objectives[i].complete = true
  const shift = sim.sounding!
  shift.signals = 2
  sim.phase = 3
  const o = sim.activeObjective!
  const start = { x: o.x, y: o.y }
  const cue = () => sim.events.filter(e => e.type === 'telegraph' && e.message === shift.kind).map(e => e.power)
  function touch(dx = 0, dy = 0) {
    sim.tick++
    sim.player.x = o.x + dx
    sim.player.y = o.y + dy
    sim.interact()
    const amount = o.progress
    sim.interact()
    assert.equal(o.progress, amount)
  }
  return { sim, touch, start, o, shift, cue }
}

test('the mirror follows its own light, not a second render clock or repeated interaction', () => {
  for (const fast of [false, true]) {
    const { sim, touch, start, o, shift, cue } = atLastSignal(PHAROS, fast)
    const b = instrument(PHAROS, 3, 'relay')
    const beam = b.group.children.find(c => c instanceof T.PointLight) as T.PointLight
    const lens = b.group.getObjectByName('instrument-base')!.children[2].children[1]
    assert.equal(o.target, 192)
    assert.match(voyageAction(sim)!.hint, /Raise the mirror/)
    touch(1.751)
    assert.equal(o.progress, 0)
    touch(1.75)
    assert.equal(o.progress, fast ? 1.2 : 1)
    const first = sim.tick
    const passes = new Set<number>()
    let closed = 0
    for (let i=0; i<400 && !o.complete; i++) {
      const t = o.progress / o.target
      const k = Math.floor(t * 4)
      const open = shift.lightAt(sim.tick)
      assert.equal(open, k === 0 || (sim.tick - first) % 96 < 64)
      const hint = voyageAction(sim)!.hint
      assert.match(hint, !open ? /returning/ : [/mirror/, /amber/, /blue/, /green/][k])
      assert.ok(Math.abs(o.x - start.x - [0,-2.25,0,2.25][k]) < 1e-6)
      assert.ok(Math.abs(o.y - start.y - (k === 2 ? 2.25 : 0)) < 1e-6)
      b.place(o.x,o.y,t,shift.steppingOut,open)
      b.animate(700 + i/30)
      assert.equal(lens.visible, open)
      assert.equal(beam.intensity > 3, open)
      assert.equal(beam.color.getHex(), [0xffedd2,0xffbb39,0x55cdff,0x66ff9d][k])
      const before: number = o.progress, willOpen = shift.lightAt(sim.tick+1)
      if (!willOpen) closed++
      passes.add(k)
      touch()
      if (!willOpen) assert.equal(o.progress, before)
      else assert.ok(o.progress > before)
    }
    assert.equal(passes.size, 4)
    assert.ok(closed >= 32)
    assert.equal(shift.signals, 3)
    assert.deepEqual(cue(), [1,2,3,4])
  }
})

test('the three bearings are 120 degrees apart and their last fix returns home in silence', () => {
  for (const fast of [false, true]) {
    const { sim, touch, start, o, shift, cue } = atLastSignal(ARECIBO, fast)
    assert.match(voyageAction(sim)!.hint, /Wake the receivers/)
    assert.equal(o.target, 270)
    for (let k=0; k<=4; k++) {
      const theta = (2-k)*2*Math.PI/3
      const distance = k && k < 4 ? 2.45 : 0
      assert.ok(Math.abs(o.x - start.x - distance*Math.sin(theta)) < 1e-6)
      assert.ok(Math.abs(o.y - start.y - distance*Math.cos(theta)) < 1e-6)
      if (k) {
        const before = o.progress
        for (let i=0; i<16; i++) touch(i % 2 ? .1 : -.1)
        assert.equal(o.progress, before)
        assert.match(voyageAction(sim)!.hint, k === 4 ? /still at centre/ : /Stand still/)
        assert.deepEqual(cue(), [1,2,3,4].slice(0,k))
      }
      for (let i=0; i<80 && o.progress < o.target*(k+1)/5; i++) touch()
    }
    assert.equal(o.complete,true)
    assert.equal(shift.signals, 3)
    assert.deepEqual(cue(), [1,2,3,4,5])
  }
})

test('both stations aim the physical instrument at the contact point, within the original draw budget', () => {
  for (const index of stations) for (let phase=1; phase<=3; phase++) {
    const b = instrument(index,phase,['rune','ore','relay'][phase-1])
    const anchor = afterTargets(index)[phase-1]
    assert.equal(b.group.name,'beacon-' + crossingAt(index).signals[phase-1][1])
    let calls=0, triangles=0, lights=0
    b.group.traverse(o => {
      if (o instanceof T.PointLight) lights++
      if (o instanceof T.Mesh) {
        calls++
        triangles += o.geometry.index.count / 3
        assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      }
    })
    assert.equal(lights,1)
    assert.ok(calls <= 6 && triangles < 3200)
    const mount = b.group.getObjectByName('instrument-base')!
    const pivot = mount.children[2]
    for (let t=0; t<60; t++) {
      const x = anchor.x + 2.45*Math.sin(t), z = anchor.y + 2.45*Math.cos(t)
      b.place(x,z,t/60,false)
      b.animate(t/60)
      const pos = mount.getWorldPosition(new T.Vector3())
      assert.ok(Math.hypot(pos.x-anchor.x,pos.z-anchor.y) < 1e-6)
      if (phase !== 3) continue
      const base = pivot.getWorldPosition(new T.Vector3())
      const dir = pivot.getWorldDirection(new T.Vector3())
      const look = new T.Vector2(dir.x,dir.z).normalize()
      assert.ok(look.dot(new T.Vector2(x-base.x,z-base.z).normalize()) > .999999)
    }
  }
})
