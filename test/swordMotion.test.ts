import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { KNOT_GRIP, KNOT_TIP, curve } from '../src/redKnot.ts'

const press = { moveX:0, moveY:0, aimX:0, aimY:1, attack:true }

test('full chain carries both hands from ankle height to high guard and through the shoulder', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const rig = actors['hero'].rig
  const tip = () => rig.right.localToWorld(new Vector3(curve(1) + .022, 0, KNOT_TIP))
  for (const attackSpeed of [1, 10000]) {
    actors.clear()
    const sim = new CombatSim({ primary:'katana', attackSpeed, skills:['fourth','fifth','crosscut','spin'] })
    sim['spawnTimer'] = Infinity
    let last: Vector3 | undefined
    let step = 0, age = 0, high = 0, count = 0
    const contacts: number[] = []
    const feet: Vector3[] = []
    for (let frame = 0; frame < 440 && count < 8; frame++) {
      sim.step(press)
      actors.sync(sim, 1 / 60)
      const point = tip()
      const attack = sim.events.find(e => e.type === 'attack' && e.bladeStep)
      if (attack) {
        step = attack.bladeStep!
        age = 0
        count++
        contacts.push(step)
        if (step === 6 || step === 7) {
          const arc = actors['flare'].burning().find(f => f.kind === 'blade')!
          // A rightward low sweep, then a shoulder-height descending cut.
          assert.equal(Math.sign(arc.sweep), step === 6 ? 1 : -1)
          assert.ok(Math.abs(arc.z - point.y) < .3)
        }
      }
      if (step === 6) {
        if (age <= 6) assert.ok(point.y > .28 && point.y < .61)
        high = Math.max(high, point.y)
      }
      if (step === 7 && age === 0) assert.ok(point.y > 1.36 && point.y < 1.64)
      if (step === 7 && age === 8) assert.ok(point.y < .47)
      if (last) assert.ok(last.distanceTo(point) < .48, 'blade snap on step ' + step + ' at tick ' + age)
      assert.ok(point.y > .12)
      const pommel = new Vector3(0,0,-KNOT_GRIP).applyQuaternion(rig.right.quaternion).add(rig.right.position)
      assert.ok(pommel.distanceTo(rig.left.position) < 1e-6)
      for (const side of rig['sides']) {
        const toe = side.foot.localToWorld(new Vector3(0,-.099,.184))
        const planted = feet[side.s === 1 ? 1 : 0] ??= toe
        assert.ok(planted.distanceTo(toe) < 1e-6)
        assert.ok(side.upper.scale.y < 1.06 && side.shin.scale.y < 1.005)
      }
      last = point
      age++
    }
    assert.ok(high > 2.26)
    assert.deepEqual(contacts,[1,2,3,4,5,6,7,1])
  }
})

test('a late re-press finishes the outgoing forehand without snapping to a loaded return', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary:'katana', attackSpeed:10000 })
  const right = actors['hero'].rig.right
  let last: Vector3 | undefined
  let contact = 0
  for (let frame = 0; frame <= 29; frame++) {
    sim.step({ ...press, attack:frame === 0 || frame >= 20 })
    actors.sync(sim, 1 / 60)
    contact += Number(sim.events.some(e => e.type === 'attack' && e.bladeStep))
    const tip = right.localToWorld(new Vector3(curve(1) + .022, 0, KNOT_TIP))
    if (last) assert.ok(last.distanceTo(tip) < .48, 'snap on frame ' + frame)
    last = tip
  }
  assert.equal(contact, 2)
})

test('a gesture in the low sweep slot retains the return hand and replaces the cut plane', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary:'katana' })
  sim.step(press)
  const event = sim.events.find(e => e.bladeStep)!
  event.bladeStep = 6
  event.message = 'plunge'
  actors.sync(sim, 1 / 60)
  const point = actors['hero'].rig.right.localToWorld(new Vector3(curve(1) + .022, 0, KNOT_TIP))
  assert.ok(point.y > 1.5)
  assert.equal(actors['facingRight'], false)
  assert.equal(event.bladeStep, 6)
})

test('one-handed cuts follow through on a defeated dummy, then turn back to travel', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  for (const direction of [1, -1]) {
    actors.clear()
    const sim = new CombatSim({ primary:'katana', oneHand:true, seed:42 })
    sim['spawnTimer'] = Infinity
    const idle = { ...press, attack:false }
    sim.step(idle)
    actors.sync(sim, 1 / 60)
    let yaw = actors['yaw']
    sim['spawnEnemy']('brute', 1)
    Object.assign(sim.enemies.find(e => e.active)!, { x:0, y:direction * 1.6, held:20, health:1, practiceDummy:true })
    for (let frame = 0; frame < 20; frame++) {
      sim.step({ ...idle, aimY:-direction })
      if (!frame) assert.ok(sim.events.some(e => e.type === 'kill' && e.dy === direction))
      else assert.equal(sim.player.aimY, -direction, 'the simulation can retarget immediately')
      actors.sync(sim, 1 / 60)
      assert.ok(Math.abs(actors['yaw'] - yaw) < .82, 'instant turn on frame ' + frame)
      yaw = actors['yaw']
      if (frame === 4 || frame === 8) {
        const tip = actors['hero'].rig.right.localToWorld(new Vector3(curve(1) + .022, 0, KNOT_TIP))
        assert.ok(tip.z * direction > .7 && actors['reticle'].position.z * direction > 1.3)
      }
    }
    assert.ok(Math.cos(yaw) * direction < -.98)
  }
})

test('manual cuts still let the player turn away during the stroke', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary:'katana' })
  sim.step(press)
  actors.sync(sim, 1 / 60)
  for (let frame = 0; frame < 5; frame++) {
    sim.step({ ...press, attack:false, aimY:-1 })
    actors.sync(sim, 1 / 60)
  }
  assert.ok(Math.cos(actors['yaw']) < -.98)
  assert.ok(actors['reticle'].position.z < -1)
})

test('the delayed mirror draws behind Liv without stealing her pose or restarting recovery', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary:'katana' })
  sim.step(press)
  actors.sync(sim, 1 / 60)
  const mirror = { ...sim.events.find(e => e.bladeStep)!, message:'mirror', bladeStep:undefined, dy:-1 }
  const contact = actors['bladeAt']
  for (let i = 0; i < 7; i++) {
    sim.step(press)
    if (i === 6) sim.events.push(mirror)
    actors.sync(sim, 1 / 60)
  }
  assert.equal(actors['bladeAt'], contact)
  assert.equal(actors['bladeStep'], 1)
  assert.ok(actors['flare'].burning().some(f => f.kind === 'blade' && f.sweep > 0))
})
