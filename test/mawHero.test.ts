import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { LivRig } from '../src/livRig.ts'
import { mawMotion } from '../src/mawHero.ts'
import { gunProfiles } from '../src/gunProfiles.ts'

test('the bite stays planted on the turning cheek or breastplate until Liv pries it away', () => {
  const rig = new LivRig()
  rig.root.position.set(13, .2, -8)
  rig.root.rotation.y = 2.4
  for (const head of [false, true]) {
    const target = rig.root.getObjectByName(head ? 'head' : 'chest')!
    const offset = head ? new Vector3(-.049, -.048, .11) : new Vector3(-.057, .294, .171)
    for (let i = 0; i <= 85; i++) {
      const { jaw, draw } = mawMotion(rig, i < 76 ? 'cling' : 'tear', i < 76 ? i : i - 76, head, i / 60)
      assert.ok(jaw.distanceTo(target.localToWorld(offset.clone())) < 1e-6)
      assert.ok(!draw)
    }
    const last = mawMotion(rig, 'tear', 48, head, 2).jaw.clone()
    assert.ok(last.distanceTo(target.localToWorld(offset.clone())) > .45)
    assert.ok(last.distanceTo(rig.left.getWorldPosition(new Vector3())) < .17)
    assert.ok(last.distanceTo(mawMotion(rig, 'aim', 0, head, 2).jaw) < 1e-6)
  }
  rig.dispose()
})

test('the offset barrel sights the mouth through the shot frame, clears the glove and recoils afterwards', () => {
  const rig = new LivRig()
  const bore = .088 * .73, muzzle = gunProfiles.pistol.length
  rig.root.position.set(-5, 0, 17)
  for (const yaw of [0, -2.7, 1.4]) {
    rig.root.rotation.y = yaw
    for (const age of [-25, -1, 0, 1, 2, 3]) {
      const { jaw, kick, draw } = mawMotion(rig, age < 0 ? 'aim' : 'shot', Math.abs(age), true, 2 + age / 60, bore)
      assert.ok(draw && !kick)
      const from = rig.right.localToWorld(new Vector3(0, bore, muzzle))
      const to = rig.right.localToWorld(new Vector3(0, bore, muzzle + 1))
      const fire = new Ray(from, to.sub(from).normalize())
      assert.ok(fire.distanceToPoint(jaw) < .001)
      assert.ok(fire.distanceToPoint(rig.left.getWorldPosition(new Vector3())) > .15)
    }
    const hand = rig.right.position.clone(), elbow = rig.root.getObjectByName('rightForearm')!
    const before = elbow.position.clone()
    assert.equal(mawMotion(rig, 'shot', 5, true, 2 + 5 / 60).kick, 1)
    assert.ok(rig.right.position.distanceTo(hand) > .05)
    assert.ok(elbow.position.distanceTo(before) > .02)
    assert.equal(mawMotion(rig, 'shot', 10, true, 2 + 10 / 60).kick, 0)
  }
  rig.dispose()
})

test('success and both timeout poses maintain grounded weight transfers and return to the ready stance', () => {
  const rig = new LivRig()
  const left = rig.root.getObjectByName('leftFoot')!, right = rig.root.getObjectByName('rightFoot')!
  const startLeft = left.position.clone(), startRight = right.position.clone()
  for (const phase of ['cling', 'aim', 'shot'] as const) {
    const before = phase === 'shot' ? 'aim' : phase
    const prior = mawMotion(rig, before, 35, false, 4).jaw.clone()
    for (let age = 0; age <= (phase === 'shot' ? 38 : 36); age++) {
      const { jaw, draw } = mawMotion(rig, phase === 'shot' ? 'shot' : 'escape', age, false, 4 + age / 60, undefined, before === 'aim')
      assert.equal(draw, before === 'aim')
      assert.ok(jaw.distanceTo(prior) < .1)
      prior.copy(jaw)
      assert.ok(Math.min(left.position.y, right.position.y) <= .1)
    }
    assert.ok(startLeft.distanceTo(left.position) < .002)
    assert.ok(startRight.distanceTo(right.position) < .002)
  }
  rig.dispose()
})
