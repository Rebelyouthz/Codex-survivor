import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { RingDuel, beats } from '../src/ringbreaker.ts'
import { RingBody } from '../src/ringBody.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'

function shotError(target: Vector3, muzzle: Readonly<Vector3>, axis: Vector3) {
  const offset = target.clone().sub(muzzle)
  assert.ok(offset.dot(axis) > 0, 'target must be ahead of the barrel')
  return offset.cross(axis).length()
}

test('Liv carries one pose through the prompts and hits each moving anchor on its cue', t => {
  const a = new Actors(new Scene())
  t.after(() => a.dispose())
  const rig = a['hero'].rig
  const sim = new CombatSim({ seed: 401, expedition: true, route: true })
  sim['spawnEnemy']('boss', 4)
  const foe = sim.enemies.find(e => e.active)!
  const blow = { weapon: 'katana', element: 'physical', dx: 0, dy: 1, zone: 'head', lethal: true } as const
  for (const stage of [1, 2, 3, 4]) {
    const f = new WardenFinale(stage, foe, { x: foe.x, y: foe.y + 8 }, blow)
    let previous: Vector3 | undefined
    let peak = 0, error = Infinity
    const feet = ['leftFoot', 'rightFoot'].map(name => rig.root.getObjectByName(name)!)
    let lastBoots: Vector3[] = []
    do {
      a['wardenPose'](f, 1 / 60)
      const boots = feet.map(foot => foot.getWorldPosition(new Vector3()))
      boots.forEach((boot, i) => {
        const last = lastBoots[i]
        if (last && last.y <= 0.099001 && boot.y <= 0.099001)
          assert.ok(last.distanceTo(boot) < 0.005, `planted boot moved at ${stage} / ${f.phase} / ${f.age}`)
      })
      lastBoots = boots
      const tip = stage === 2 ? a.shotOrigin.clone() : rig.right.localToWorld(new Vector3(curve(1) + 0.022, 0, KNOT_TIP))
      if (previous) peak = Math.max(peak, previous.distanceTo(tip))
      previous = tip
      if (f.sinceHit === 0) {
        const c = stage === 2 ? f.prism : f.contact
        const target = new Vector3(c.x, c.z, c.y)
        error = stage === 2 ? shotError(target, tip, rig.right.getWorldDirection(new Vector3())) : tip.distanceTo(target)
      }
    } while (f.tick(f.waiting && f.age === 34) !== 'done')
    t.diagnostic(`${f.rite.body} peak ${peak.toFixed(4)} m/tick, contact error ${error.toFixed(4)} m`)
    assert.ok(peak < 0.36)
    assert.ok(error < 0.05)
  }

  const d = new RingDuel()
  const b = new RingBody()
  d.mode = 'finish'
  d.foe = foe
  d.start = { x: foe.x, y: foe.y + 4.5 }
  d.moving = true
  let previous: Vector3 | undefined
  for (const [phase, beat] of beats.entries()) {
    d.phase = phase
    let peak = 0, error = Infinity
    for (d.age = 0; d.age <= beat.duration; d.age++) {
      d.clock++
      b.pose(d, sim)
      const { blade, muzzle } = a.finishPose(d, b)
      if (previous) peak = Math.max(peak, previous.distanceTo(blade))
      previous = blade
      if (phase === 0 && d.age === 63)
        error = rig.left.getWorldPosition(new Vector3()).distanceTo(b.neck.clone().lerp(b.shoulder, 0.52).lerp(b.back, 0.4).add(new Vector3(0, 0.24, 0)))
      if (phase === 1 && d.age === 22) error = blade.distanceTo(b.shoulder)
      if (phase === 2 && d.age === 30) error = blade.distanceTo(b.neck)
      if (phase === 3 && d.age === 23) error = shotError(b.visor, muzzle, rig.left.getWorldDirection(new Vector3()))
    }
    t.diagnostic(`${beat.title} peak ${peak.toFixed(4)} m/tick, contact error ${error.toFixed(4)} m`)
    assert.ok(peak < 0.5)
    assert.ok(error < 0.05)
  }
})
