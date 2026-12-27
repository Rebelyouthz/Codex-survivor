import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Vector3 } from 'three'
import { bodyFor, guardians, SunBody, type Part } from '../src/sunBody.ts'
import { sunDeath, sunKit } from '../src/sunCombat.ts'
import type { AmmoId, WeaponId } from '../src/combat.ts'

test('the chamber keeps the actual magazine type alongside the visible element', () => {
  const kit = sunKit({ starter: 'pistol', weaponAmmo: { pistol: 'dumdum' }, ammo: 'ice' })
  assert.equal(kit.round, 'dumdum')
  assert.equal(kit.element, 'physical')
  assert.equal(sunKit({ starter: 'rifle' }).round, 'standard')
})

test('all chamber roles react through the imported bones and settle into the authored landing', async t => {
  const globals = globalThis as Record<string, unknown>
  for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
  for (const unit of [...guardians, 'cult', 'jackal', 'priest', 'oracle', 'king'] as const) {
    const file = readFileSync('public/media/sun-' + bodyFor(unit) + '.glb')
    const asset = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '')
    const actor = new SunBody(asset, unit)
    try {
      const wrists = ['LeftHand', 'RightHand'].map(name => actor.mesh.skeleton.bones.find(b => b.name.endsWith(name))!)
      const sample = (weapon: WeaponId, round: AmmoId, part: Part, steps = 1) => {
        const d = sunDeath(weapon, round === 'electric' ? 'electric' : 'physical', 1, Math.PI, 0, unit === 'king', 4, 4)
        const seconds = actor.collapse.begin(d, part, weapon, round, Math.PI, 4)
        actor.play('Fall', seconds, 0)
        for (let i = 0; i < steps; i++) actor.update(0.09 * seconds / steps)
        const hands = wrists.map(b => b.getWorldPosition(new Vector3()))
        for (let i = 0; i < 4; i++) actor.update(0)
        for (let i = 0; i < wrists.length; i++)
          assert.ok(hands[i].distanceTo(wrists[i].getWorldPosition(new Vector3())) < 1e-5, unit + ' pause drift')
        return { hands, seconds, weapon, round, part }
      }
      const shot = sample('pistol', 'standard', 'body')
      for (const next of [
        sample('shotgun', 'standard', 'body'), sample('pistol', 'dumdum', 'body'),
        sample('pistol', 'armor', 'body'), sample('pistol', 'electric', 'body'),
        sample('katana', 'standard', 'legL'), sample('katana', 'standard', 'right'),
      ]) {
        const difference = next.hands.reduce((n, p, i) => n + p.distanceTo(shot.hands[i]), 0)
        assert.ok(difference > 0.02, [unit, next.weapon, next.round, next.part, difference].join(' '))
        if (unit === 'king') assert.equal(next.seconds, 3.22)
        else assert.ok(next.seconds < 3.1)
      }
      if (unit === 'cult' || unit === 'king') {
        const repeated = sample('pistol', 'standard', 'body', 9)
        assert.ok(shot.hands[0].distanceTo(repeated.hands[0]) < 1e-5)
        const reference = new SunBody(asset, unit)
        reference.play('Fall', shot.seconds, 0)
        reference.update(shot.seconds * 0.4)
        actor.update(shot.seconds * 0.31)
        assert.ok(actor.grip.getWorldPosition(new Vector3()).distanceTo(reference.grip.getWorldPosition(new Vector3())) < 1e-5)
        reference.dispose()
      }
    } finally {
      actor.dispose()
    }
  }
})
