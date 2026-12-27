import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { gunProfiles } from '../src/gunProfiles.ts'
import { buildGun } from '../src/gunModels.ts'
import { addSockets, Inspection } from '../src/inspect.ts'
import { BORE_HIGH, mountKnocks, mountTime } from '../src/mount.ts'
import type { Item } from '../src/progression.ts'

function bench() {
  const view = new Inspection()
  const { length, width } = gunProfiles.pistol
  const { model, magazine } = buildGun('pistol', length, width)
  addSockets(model, 'pistol', length, magazine)
  const canvas = { parentElement: { querySelectorAll: () => [] } } as unknown as HTMLCanvasElement
  const knocks: string[] = []
  view.knock = (_, knock) => knocks.push(knock[2])
  view.live = true
  const show = (mods: Item['mods'], trial?: string, patterns?: Item['patterns']) =>
    view.set(canvas, model, { id: 'gun', kind: 'pistol', rarity: 'Common', level: 1, tier: 1, mods, patterns }, undefined, trial)
  const step = (t: number, reduced = false) => view.animate(view['start'] + t * 1000, 1 / 60, reduced)
  const socket = (name: string) => view.stage.getObjectByName('fitting-' + name)!
  return { view, knocks, show, step, socket }
}

test('live bench mounts from the actual floating part and ends on the real socket', () => {
  for (const key of ['muzzle', 'barrel', 'magazine', 'sight']) {
    const { view, knocks, show, step, socket } = bench()
    show({})
    const mods = { [key]: 'new' }
    show(mods, key)
    for (let i = 0; i <= 30; i++) step(i / 60)
    const held = socket(key).position.clone()
    assert.ok(held.length() > 0.1)
    assert.ok(view.near > 1.25)
    show(mods)
    step(0)
    const part = socket(key)
    assert.ok(held.distanceTo(part.position) < 1e-6, key + ' jumped on confirmation')
    for (let i = 1; i < 60 * mountTime(key) + 2; i++) {
      step(i / 60)
      if (key === 'muzzle' || key === 'barrel') {
        const bore = new Vector3(0, BORE_HIGH, 0).applyEuler(part.rotation).add(part.position)
        assert.ok(Math.abs(bore.x) < 0.0001)
        const approaching = i / 60 < mountKnocks(key)[0][0]
        assert.ok(Math.abs(bore.y - BORE_HIGH) <= (approaching ? Math.abs(held.y) : 0) + 1e-6)
      }
    }
    assert.ok(part.position.length() < 1e-6)
    assert.equal(part.rotation.z, 0)
    assert.deepEqual(knocks, mountKnocks(key).map(k => k[2]))
    for (let i = 0; i < 90; i++) step(2 + i / 60)
    assert.ok(view.near < 1.01)
  }
})

test('Original restores the existing attachment without a phantom install or sound', () => {
  const { show, step, socket, knocks } = bench()
  show({ sight: 'old' })
  step(1)
  show({ sight: 'new' }, 'sight')
  step(0.5)
  show({ sight: 'old' })
  step(0)
  assert.equal(socket('sight').position.length(), 0)
  step(2)
  assert.deepEqual(knocks, [])
})

test('reduced motion seats immediately, without a zoom or a burst of simultaneous knocks', () => {
  const { show, step, socket, knocks, view } = bench()
  show({})
  show({ muzzle: 'new' }, 'muzzle')
  step(0.5)
  show({ muzzle: 'new' })
  step(0, true)
  step(0.1, true)
  assert.equal(socket('muzzle').position.length(), 0)
  assert.equal(view.near, 1)
  assert.equal(view['pivot'].position.length(), 0)
  assert.deepEqual(knocks, ['set'])
})

test('retuning a fitted sight adjusts the part in place once, even when the panel is redrawn', () => {
  const { show, step, socket, knocks } = bench()
  const mods = { sight: 'scope' }
  show(mods)
  step(1)
  show(mods, undefined, { sight: true })
  step(0)
  assert.equal(socket('sight').position.length(), 0)
  step(0.5)
  assert.ok(socket('sight').position.y > 0)
  show(mods, undefined, { sight: true })
  step(1.5)
  assert.deepEqual(knocks, mountKnocks('sight').map(k => k[2]))
})
