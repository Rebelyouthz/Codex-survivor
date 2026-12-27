import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import * as THREE from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'

test('Vesper ejects only spent rounds at the open cylinder, once even through pause and reload cancellation', t => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary: 'revolver', secondary: 'pistol', loadout: ['revolver', 'pistol'] })
  const drum = actors.modelFor('revolver').getObjectByName('action')!
  const crane = actors.modelFor('revolver').getObjectByName('magazine')!
  const cases = scene.getObjectByName('Spent pistol') as THREE.InstancedMesh
  const step = (input = {}) => {
    sim.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false, ...input })
    actors.sync(sim, 1 / 60)
    const hub = crane.localToWorld(new THREE.Vector3(0, 0.076, 0))
    const axis = drum.localToWorld(new THREE.Vector3(0, 0.076, 0))
    assert.ok(hub.distanceTo(axis) < 1e-6, 'drum remains seated on its moving axle')
  }
  for (let i = 0; i < 22; i++) step({ attack: i === 0 || i === 20 })
  assert.equal(sim.player.magazine, 4)
  assert.equal(cases.count, 0)
  step({ reload: true })
  for (let i = 0; i < 30 && !cases.count; i++) step()
  assert.ok(crane.rotation.z > 1.3)
  assert.equal(cases.count, 2)
  actors.sync(sim, 0)
  assert.equal(cases.count, 2)
  step({ swap: true })
  assert.equal(sim.currentWeapon, 'pistol')
  step()
  step({ swap: true })
  assert.equal(sim.currentWeapon, 'revolver')
  step({ reload: true })
  for (let i = 0; i < 90 && sim.player.reloadTimer > 0; i++) step({ reload: sim.reloadPhase === 'gold' })
  assert.equal(sim.player.magazine, 6)
  assert.equal(sim.perfectReloads, 1)
  assert.equal(cases.count, 2)
  assert.equal(crane.rotation.z, 0)
  assert.ok(drum.position.length() < 1e-4)
})
