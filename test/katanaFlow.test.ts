import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'

function practice(actors: Actors, attackSpeed = 1) {
  actors.clear()
  const sim = new CombatSim({ primary: 'katana', attackSpeed, skills: ['fourth', 'fifth'] })
  sim['spawnTimer'] = Infinity
  const rig = actors['hero'].rig
  const tip = () => rig.right.localToWorld(new Vector3(curve(1) + 0.022, 0, KNOT_TIP))
  const attacks: (number | undefined)[] = []
  function frame(attack: boolean) {
    sim.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack })
    for (const event of sim.events) if (event.type === 'attack') attacks.push(event.bladeStep)
    actors.sync(sim, 1 / 60)
    return tip()
  }
  return { sim, tip, attacks, frame, legs: rig['sides'] }
}

test('the whole chain feeds each contact, including the thrust back to cut one, without skating', (t) => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  for (const [speed, limit] of [[1, 0.4], [1.8, 0.65], [2.4, 0.79], [2.55, 0.79], [3, 0.8]]) {
    const { frame, attacks, legs } = practice(actors, speed)
    const sole = (i: number, z = 0.184) => legs[i].foot.localToWorld(new Vector3(0, -0.099, z))
    // 2.4× alternates 8 and 7 ticks. Measure the transition on the
    // contact itself and assert that no strike slipped between contacts.
    const expected = [1,2,3,4,5].map(i => Math.ceil(18 * i / speed - 1e-8))
    let last = frame(true)
    const toes = [sole(0), sole(1)]
    const heel = sole(0, -0.078).y
    let rise = 0
    for (let n = 1; n <= expected[4]; n++) {
      const current = frame(true)
      assert.equal(attacks.length, 1 + expected.filter(f => f <= n).length, 'frame '+n+' at '+speed)
      if (expected.includes(n)) {
        assert.ok(current.distanceTo(last) < limit, `tip jumped at frame ${n}, speed ${speed}`)
      }
      last = current
      for (let i = 0; i < 2; i++) {
        assert.ok(sole(i).distanceTo(toes[i]) < 1e-6)
        assert.ok(legs[i].shin.scale.y < 1.005)
      }
      rise = Math.max(rise, sole(0, -0.078).y - heel)
    }
    assert.ok(rise > 0.07 && rise < 0.1)
    assert.deepEqual(attacks, [1, 2, 3, 4, 5, 1])
  }
})

test('releasing aim unloads the prepared blade without another attack or drift during pause', (t) => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  for (const end of [10, 11, 12, 13, 14, 15, 16, 17, 35, 53, 71, 89]) {
    const { sim, frame, attacks, tip } = practice(actors)
    for (let i = 0; i < end; i++) frame(true)
    let last = frame(true)
    assert.ok(sim.nextBladeStep)
    for (let i = 0; i < 12; i++) {
      const current = frame(false)
      assert.equal(sim.nextBladeStep, 0)
      // In motion time the idle grip still breathes. A frozen clock must be exact.
      assert.ok(current.distanceTo(last) < (i < 9 ? 0.5 : 0.001))
      actors.sync(sim, 0)
      assert.ok(current.distanceTo(tip()) < 1e-6)
      last = current
    }
    assert.equal(attacks.length, 1 + Math.floor(end / 18))
  }
})
