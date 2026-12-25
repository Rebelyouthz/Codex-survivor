import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CombatSim } from '../src/combat.ts'
import { LivRig, leftCycle, pairedSlide } from '../src/livRig.ts'

test('each volley reports the left projectile direction, even across the angle seam, and forgets it on the last round', () => {
  const s = new CombatSim({ primary: 'smg', prestige: 3, splitAim: true })
  s.player.aimX = -1
  s.player.aimY = 0.01
  s['spawnEnemy']('grunt', 2)
  Object.assign(s['activeEnemies'][0], { x: s.player.x - 4, y: s.player.y - 2 })
  s['magazines'].smg = 3
  s['syncWeapon']()
  s['attack']()
  const e = s.events.find((e) => e.type === 'attack')!
  const bullet = s['activeProjectiles'].find((b) => b.offHand)!
  const yaw = Math.atan2(e.dx, e.dy) + e.leftYaw!
  assert.ok(Math.abs(e.leftYaw!) > 0.4 && Math.abs(e.leftYaw!) < 0.6)
  assert.ok(Math.abs(Math.sin(yaw) - bullet.vx / Math.hypot(bullet.vx, bullet.vy)) < 1e-6)
  s['attackTimer'] = 0
  s.step({ aimX: 1, aimY: 0, attack: true, moveX: 0, moveY: 0 })
  const shot = s.events.find((e) => e.type === 'attack')!
  assert.equal(shot.leftYaw, undefined)
  assert.equal(s.player.magazine, 0)
})
test('paired grips track independent yaw, return to rest and cycle both magazines before the next shot', () => {
  const rig = new LivRig()
  const action = new T.Group(),
    mag = new T.Group()
  for (const yaw of [-0.6, 0.6]) {
    rig.pose({ time: 1, weapon: 'smg', dual: true, leftYaw: yaw, recoil: 1, leftRecoil: 0 })
    assert.ok(Math.abs(rig.left.rotation.y - yaw) < 0.01)
    assert.ok(Math.abs(rig.left.rotation.x) < 0.03)
    assert.ok(rig.right.rotation.x < -0.1)
  }
  let seats = 0
  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const p = leftCycle(t)
    rig.pose({ time: 2 + t, weapon: 'smg', dual: true, reload: t })
    pairedSlide(action, mag, 'smg', p, 0)
    assert.ok(rig.left.position.distanceTo(rig.right.position) > 0.23)
    if (mag.position.y < -0.18) seats++
  }
  assert.ok(seats > 6)
  assert.equal(action.position.length(), 0)
  assert.equal(mag.position.length(), 0)
  rig.dispose()
})
