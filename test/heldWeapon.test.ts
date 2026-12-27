import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { heldWeapon } from '../src/inspect.ts'
import { KNOT_GRIP } from '../src/redKnot.ts'
import type { Item } from '../src/progression.ts'

test('inspection holds the selected weapon with its own fittings and restores camp tools on exit', (t) => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({ primary: 'pistol' })
  const before = sim.player.weapon
  const { rig, weapon } = actors['hero']
  const blade: Item = { id: 'blade', kind: 'katana', level: 2, tier: 1, rarity: 'Rare', mods: { wrap: 'silk' } }
  const rifle: Item = { ...blade, id: 'long', kind: 'rifle', mods: { muzzle: 'spare' } }
  const source = actors.modelFor('katana')
  const melee = heldWeapon('katana', source, blade, 'frost-rune')
  const sword = melee.model
  assert.ok(sword.getObjectByName('fitting-ice')?.visible)
  assert.ok(sword.getObjectByName('fitting-wrap')?.visible)
  assert.equal(source.getObjectByName('fitting-wrap')?.visible, false)
  actors.work('hammer', 0, .35)
  actors.previewWeapon(melee)
  actors.sync(sim, 0)
  actors.work('hammer', 0, .35)
  assert.equal(sword.parent, rig.right)
  assert.equal(actors['tools'].visible, false)
  assert.equal(weapon.visible, false)
  const tip = new Vector3(0, 0, 1).applyQuaternion(rig.right.quaternion)
  assert.ok(tip.y > .7 && tip.x > .43)
  const pommel = new Vector3(0, 0, -KNOT_GRIP).applyQuaternion(rig.right.quaternion).add(rig.right.position)
  assert.ok(pommel.distanceTo(rig.left.position) < 1e-5)

  const ranged = heldWeapon('rifle', actors.modelFor('rifle'), rifle)
  const bare = heldWeapon('rifle', actors.modelFor('rifle'), { ...rifle, mods: {} })
  assert.ok(ranged.span > bare.span && ranged.side < bare.side)
  const gun = ranged.model
  actors.previewWeapon(ranged)
  actors.sync(sim, 0)
  assert.equal(sword.parent, null)
  assert.equal(gun.parent, rig.right)
  assert.ok(gun.getObjectByName('fitting-muzzle')?.visible)
  assert.ok(new Vector3(0, 0, 1).applyQuaternion(rig.right.quaternion).x < -.75)
  assert.equal(sim.player.weapon, before)
  actors.previewWeapon(null)
  actors.sync(sim, 0)
  assert.equal(gun.parent, null)
  assert.equal(weapon.visible, false)
  actors.previewWeapon()
  actors.sync(sim, 0)
  assert.ok(weapon.visible && actors.modelFor(before).visible)
  actors.work('hammer', 0, .35)
  assert.ok(actors['tools'].visible && actors['hammer'].visible)
})
