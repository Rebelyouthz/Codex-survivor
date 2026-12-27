import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { SUN_EYE, sunContact } from '../src/sunCombat.ts'
import { court, guardContact, type GuardAttack } from '../src/sunGuard.ts'
import { SunMark, SunWarnings } from '../src/sunWarnings.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-5, a + ' ≠ ' + b)

test('Giza marks keep the projected edge and the clear eye on the actual hit test through rotation', () => {
  const view = new SunWarnings(), zone = new SunMark()
  const { axes, origin } = view.mesh.geometry.attributes
  zone.position.set(1.7, .044, -3.2)
  for (const guard of Object.values(court)) {
    const attacks: GuardAttack[] = [guard.strike, guard.sweep]
    for (const attack of attacks) {
      zone.arm(guard.tint, attack.eye ? SUN_EYE : 0)
      zone.scale.set(attack.width, attack.depth, 1)
      zone.rotation.y = Math.PI / 3 + attack.angle
      view.present([{ zone }], [])
      near(origin.getX(0), zone.position.x)
      near(origin.getY(0), zone.position.y)
      near(origin.getZ(0), zone.position.z)
      const yaw = origin.getW(0), c = Math.cos(yaw), s = Math.sin(yaw)
      const width = axes.getX(0), depth = axes.getY(0), eye = axes.getZ(0), padding = axes.getW(0)
      const across = width + padding, along = depth + padding
      function hits(x: number, y: number) {
        const dx = c * x - s * y, dz = -s * x - c * y
        const world = zone.localToWorld(new Vector3(x / width, y / depth, 0))
        near(world.x, zone.position.x + dx)
        near(world.z, zone.position.z + dz)
        return guardContact(dx, dz, zone.rotation.y, attack, SUN_EYE)
      }
      for (let i = 0; i < 24; i++) {
        const x = Math.cos(i * Math.PI / 12), y = Math.sin(i * Math.PI / 12)
        assert.ok(hits(.999 * across * x, .999 * along * y))
        assert.ok(!hits(1.001 * across * x, 1.001 * along * y))
        if (attack.eye) {
          assert.ok(!hits((eye - .001) * width * x, (eye - .001) * depth * y))
          assert.ok(hits((eye + .001) * width * x, (eye + .001) * depth * y))
        } else assert.equal(eye, 0)
      }
    }
  }
})

test('king, four rocks and three additional marks share one buffer, earliest impact rendered last', () => {
  const view = new SunWarnings()
  const geometry = view.mesh.geometry
  const { axes, signal, origin } = geometry.attributes
  const foes = Array.from({ length: 4 }, (_, i) => {
    const zone = new SunMark()
    zone.position.x = i + 1
    zone.arm(0xff9638)
    zone.scale.setScalar(3.48)
    zone.advance(.5, 1 + .2 * i)
    return { zone }
  })
  const falls = Array.from({ length: 4 }, (_, i) => {
    const mark = new SunMark()
    mark.position.x = i + 5
    mark.scale.setScalar(1.4)
    mark.arm(0xffad5c, 0, 0)
    mark.advance(.2, 1.46)
    return { mark }
  })
  view.present(foes, falls)
  assert.equal(geometry.instanceCount, 8)
  assert.equal(geometry.index!.count, 6)
  assert.equal(origin.getX(7), 1)
  near(signal.getW(7), .5)
  near(axes.getX(0) + axes.getW(0), 1.4)
  const edge = axes.getX(7) + axes.getW(7)
  assert.ok(sunContact(edge - .001, 3.48, false))
  assert.ok(!sunContact(edge + .001, 3.48, false))

  falls[0].mark.advance(1.002, 1.46)
  foes[0].zone.visible = false
  view.present(foes, falls)
  assert.equal(geometry.instanceCount, 7)
  assert.equal(origin.getX(6), 5)
  assert.equal(signal.getW(6), 1)
  view.present([], [])
  assert.equal(geometry.instanceCount, 0)
  assert.equal(view.mesh.visible, false)
  assert.equal(signal, geometry.attributes.signal)
})

test('the first light points at the caster even when the Ibis cuts diagonally across the predicted position', () => {
  const view = new SunWarnings(), zone = new SunMark()
  const caster = new Vector3(-3.9, 0, 2.2)
  const { strike, tint } = court.ibis
  zone.arm(tint)
  zone.position.set(.32, .044, -.46)
  zone.rotation.y = Math.PI / 3 + strike.angle
  zone.scale.set(strike.width, strike.depth, 1)
  zone.aimFrom(caster)
  zone.advance(.3, strike.seconds * strike.at)
  view.present([{ zone }], [])
  const { source } = view.mesh.geometry.attributes
  const heading = zone.localToWorld(new Vector3(
    source.getX(0) * (1 + zone.padding / strike.width),
    source.getY(0) * (1 + zone.padding / strike.depth), 0,
  )).sub(zone.position).normalize()
  near(heading.dot(caster.sub(zone.position).setY(0).normalize()), 1)
  zone.arm(tint)
  assert.equal(zone.phase, 0)
  assert.equal(zone.remaining, 0)
  near(zone.source.y, 1)
})
