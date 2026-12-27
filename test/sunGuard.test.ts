import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Object3D, Vector3 } from 'three'
import { bodyFor, rigFor, type SunEnemy } from '../src/sunBody.ts'
import { sunHall, sunHealth, sunWaves, SUN_EYE } from '../src/sunCombat.ts'
import { court, guardFor, guardContact, type CourtGuard } from '../src/sunGuard.ts'
import { contact } from '../src/sunMotion.ts'

test('the two Giza paths differ by two casters without changing the hall budget or chamber', () => {
  const west = sunHall(1), east = sunHall(2)
  assert.ok(west.includes('ibis') && !west.includes('scribe'))
  assert.ok(east.includes('scribe') && !east.includes('ibis'))
  for (const hall of [west, east]) {
    assert.equal(hall.length, 4)
    assert.equal(new Set(hall).size, 4)
    assert.deepEqual(hall.map(rigFor), ['priest', 'cult', 'priest', 'cult'])
    assert.equal(hall.reduce((total, unit) => total + sunHealth[unit], 0), 360)
    assert.ok(hall.includes('sobek'))
  }
  assert.ok(sunWaves[0].includes('warden'))
  assert.deepEqual(sunWaves[2], ['king', 'jackal', 'cult'])
  assert.deepEqual(sunWaves[3], ['jackal', 'oracle'])
  const campaign: readonly SunEnemy[] = [...west, ...east, ...sunWaves[0]]
  for (const unit of Object.keys(court) as CourtGuard[]) {
    assert.ok(campaign.includes(unit))
    assert.equal(bodyFor(unit), unit)
  }
})

test('all eight attacks stay inside the committed warning and expose their contact on the rig clock', () => {
  const ring = new Object3D()
  for (const unit of Object.keys(court) as CourtGuard[]) {
    const guard = guardFor(unit)!
    for (const move of ['Strike','Sweep'] as const) {
      const attack = move === 'Strike' ? guard.strike : guard.sweep
      assert.equal(contact(unit, move), attack.at)
      assert.ok(attack.seconds * attack.at >= .53)
      for (const heading of [0, -.82, Math.PI / 2, 2.4]) {
        ring.rotation.set(-Math.PI / 2, heading, 0, 'YXZ')
        ring.scale.set(attack.width, attack.depth, 1)
        const inside = (x: number, y: number) => {
          const point = ring.localToWorld(new Vector3(x, y, 0))
          return guardContact(point.x, point.z, heading, attack, SUN_EYE)
        }
        for (let i = 0; i < 16; i++) {
          const x = Math.cos(i * Math.PI / 8), y = Math.sin(i * Math.PI / 8)
          assert.ok(inside(.998 * x, .998 * y))
          assert.ok(!inside(1.3 * x, 1.3 * y))
          assert.equal(inside(.45 * x, .45 * y), !attack.eye)
          assert.ok(inside(.47 * x, .47 * y))
        }
      }
    }
  }
})
