import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { Box3, Quaternion, Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { gunProfiles } from '../src/gunProfiles.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'

test('the palm carries the actual box to the belt and back while aiming across a stride', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const rig = actors['hero'].rig
  rig.root.position.set(-2, .4, 3.2)
  rig.root.rotation.y = 1.4
  const point = new Vector3()
  for (const weapon of [
    'pistol', 'rifle', 'smg', 'machineGun', 'keelbolt', 'glacerifle',
    'hornetgun', 'saltshot', 'harpoon', 'viper', 'shard',
    'sawthorn', 'veindrinker', 'tidecoil', 'wraithbell', 'cindermaw',
  ] as const) {
    const model = actors.modelFor(weapon)
    const magazine = model.getObjectByName('magazine')!
    const distance = new Box3(), last = new Vector3()
    let down = false
    for (let frame = 0; frame <= 120; frame++) {
      const time = frame / 120
      rig.pose({
        time, weapon, profile: gunProfiles[weapon], reload: time, move: 1,
        forward: 0, strafe: -1, gait: time * 20, aimTurn: .8 * Math.sin(time * 5),
      })
      const placed = rig.placeMagazine(magazine)
      if (!frame) continue
      assert.ok(placed, weapon)
      const palm = rig.left.getWorldPosition(point)
      if (frame > 1) assert.ok(palm.distanceTo(last) < .07, weapon + ' palm jumped at ' + frame)
      last.copy(palm)
      if (time >= .16 && time <= .685) {
        magazine.updateWorldMatrix(true, true)
        distance.setFromObject(magazine, true)
        assert.ok(distance.distanceToPoint(palm) < .055, weapon + ' box left the palm')
        if (time === .425) {
          const belt = rig.root.getObjectByName('pelvis')!.localToWorld(new Vector3(-.225, -.02, .113))
          down = distance.distanceToPoint(belt) < .055
        }
      }
      if (time > .695) {
        assert.equal(magazine.position.length(), 0)
        assert.equal(magazine.quaternion.w, 1)
      }
    }
    assert.ok(down, weapon + ' never visited the waist')
  }
})

test('the pistol magazine stays in the supporting glove through a timed reload and immediately reseats on swap', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary: 'pistol', secondary: 'katana', loadout: ['pistol', 'katana'] })
  sim['spawnTimer'] = Infinity
  const rig = actors['hero'].rig
  const mag = actors.modelFor('pistol').getObjectByName('magazine')!
  const step = (input = {}) => {
    sim.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false, ...input })
    actors.sync(sim, 1 / 60)
  }
  for (let j = 0; j < 20; j++) step({ attack: !j })
  step({ reload: true })
  let samples = 0
  for (let j = 0; j < 120 && sim.player.reloadTimer; j++) {
    step({ reload: sim.reloadPhase === 'gold' })
    if (sim.reloadProgress < .16 || sim.reloadProgress > .685) continue
    const palm = rig.left.getWorldPosition(new Vector3())
    const carried = () => mag.localToWorld(new Vector3(-.07, -.15, -.016))
    assert.ok(palm.distanceTo(carried()) < 1e-6)
    actors.sync(sim, 0)
    assert.ok(palm.distanceTo(carried()) < 1e-6)
    samples++
  }
  assert.ok(samples > 5)
  assert.equal(sim.perfectReloads, 1)
  assert.equal(mag.position.length(), 0)
  for (let j = 0; j < 20; j++) step({ attack: !j })
  step({ reload: true })
  for (let j = 0; j < 120 && sim.reloadProgress < .4; j++) step()
  assert.ok(mag.position.length() > .2)
  step({ swap: true })
  step()
  step({ swap: true })
  assert.equal(sim.currentWeapon, 'pistol')
  assert.equal(mag.position.length(), 0)
  assert.ok(mag.quaternion.angleTo(new Quaternion()) < 1e-6)
})

test('the first blade contact keeps its reach without snapping the chest into the follow-through', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary: 'katana', skills: ['fourth', 'fifth'] })
  sim['spawnTimer'] = Infinity
  const rig = actors['hero'].rig
  const chest = rig.root.getObjectByName('chest')!
  const step = (attack: boolean) => {
    sim.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack })
    actors.sync(sim, 1 / 60)
    return rig.right.localToWorld(new Vector3(curve(1) + .022, 0, KNOT_TIP))
  }
  let tip = step(false)
  const last = chest.quaternion.clone()
  for (let i = 0; i < 91; i++) {
    const point = step(true)
    if (!i) {
      assert.ok(sim.events.some(e => e.type === 'attack'))
      assert.ok(chest.quaternion.angleTo(last) < .18)
      assert.ok(point.z - sim.player.y > 1.5)
    }
    assert.ok(point.distanceTo(tip) < .56)
    assert.ok(chest.quaternion.angleTo(last) < .3)
    last.copy(chest.quaternion)
    tip = point
  }
})
