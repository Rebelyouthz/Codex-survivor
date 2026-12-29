import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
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
  const canvas = { getContext: () => null, parentElement: { querySelectorAll: () => [] } } as unknown as HTMLCanvasElement
  const knocks: string[] = []
  view.knock = (_, knock) => knocks.push(knock[2])
  const show = (mods: Item['mods'], trial?: string, patterns?: Item['patterns'], focus?: string, install?: string) =>
    view.set(canvas, model, { id: 'gun', kind: 'pistol', rarity: 'Common', level: 1, tier: 1, mods, patterns }, undefined, trial, undefined, focus, install)
  const step = (t: number, reduced = false) => view.animate(view['start'] + t * 1000, 1 / 60, reduced)
  const socket = (name: string) => view['pivot'].getObjectByName('fitting-' + name)!
  return { view, knocks, show, step, socket, canvas }
}

test('studio bench mounts from the actual floating part and ends on the real socket', () => {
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

test('a box magazine replaces the factory meshes while preserving the reload parent', () => {
  const { show, socket, step } = bench()
  show({})
  show({ magazine: 'new' }, 'magazine')
  step(.5)
  const part = socket('magazine')
  assert.equal(part.parent?.name, 'magazine')
  assert.ok(part.parent?.visible && part.visible)
  const stock = () => socket('magazine').parent!.children.filter(node => node.userData.factoryMagazine)
  assert.ok(stock().length > 0)
  assert.ok(stock().every(mesh => !mesh.visible))
  show({})
  assert.ok(stock().every(mesh => mesh.visible))
})

test('empty socket focuses silently and an initially previewed replacement can be cancelled', () => {
  const { show, step, view, socket, knocks } = bench()
  show({}, undefined, undefined, 'muzzle')
  for (let i = 0; i <= 30; i++) step(i / 60)
  assert.ok(view.near > 1.4)
  assert.equal(socket('muzzle').visible, false)
  view.clear()
  show({ sight: 'spare' }, 'sight')
  step(.5)
  show({ sight: 'original' }, undefined, undefined, 'sight')
  step(2)
  assert.deepEqual(knocks, [])
})

test('direct installation focuses once and holds the last turn without following the thread wobble', () => {
  const { show, step, view, knocks } = bench()
  show({ muzzle: 'silencer' }, undefined, undefined, undefined, 'muzzle')
  for (let i = 0; i <= 102; i++) {
    step(i / 60)
    if (i > 38 && i < 80) assert.ok(Math.abs(view['frameSize'].y) < 1e-6)
  }
  assert.ok(view.near > 1.9)
  assert.deepEqual(knocks, mountKnocks('muzzle').map(k => k[2]))
  show({ muzzle: 'silencer' })
  for (let i = 120; i < 220; i++) step(i / 60)
  assert.ok(view.near < 1.01)
  assert.equal(knocks.length, 5)
})

test('fitted silencer stays on its barrel while the assembly slides and locks', () => {
  const { show, step, socket } = bench()
  show({ muzzle: 'tip' })
  step(1)
  const mods = { muzzle: 'tip', barrel: 'sleeve' }
  show(mods, 'barrel')
  step(.5)
  show(mods)
  for (let i = 0; i <= 70; i++) {
    step(i / 60)
    assert.ok(socket('barrel').position.equals(socket('muzzle').position))
    assert.ok(socket('barrel').quaternion.equals(socket('muzzle').quaternion))
  }
})

test('switching directly from a replacement to another socket restores the old part silently', () => {
  const { show, step, socket, knocks } = bench()
  show({ sight: 'spare' }, 'sight')
  step(.4)
  show({ sight: 'equipped' }, undefined, undefined, 'magazine')
  step(.26)
  assert.equal(socket('sight').position.length(), 0)
  step(1.2)
  assert.deepEqual(knocks, [])
})

test('redrawing a floating part before Fit never starts at the seated position', () => {
  const { show, step, socket } = bench()
  const mods = { muzzle: 'spare' }
  show(mods, 'muzzle')
  step(.46)
  const held = socket('muzzle').position.clone()
  show(mods, 'muzzle')
  show(mods, undefined, undefined, undefined, 'muzzle')
  step(0)
  assert.ok(socket('muzzle').position.distanceTo(held) < 1e-6)
})

test('mobile stages show both the moving part and its destination above the caption', () => {
  for (const key of ['muzzle', 'barrel', 'magazine', 'sight']) {
    const { view, canvas, show, step, socket, knocks } = bench()
    show({ [key]: 'part' }, key)
    for (const [w, h] of [[288, 146], [365, 306]]) {
      Object.assign(canvas, { clientWidth: w, clientHeight: h })
      for (let i = 0; i < 80; i++) {
        step(i / 60)
        if (i < 25) continue
        view['pivot'].updateMatrixWorld(true)
        const box = new Box3().setFromObject(socket(key))
        const slot = view['sockets'].find(s => s.key === key)!
        box.union(slot.bounds.clone().applyMatrix4(slot.node.parent!.matrixWorld))
        const px = view.pixelsPerMetre(w, h)
        assert.ok(box.min.x * px >= -w / 2 && box.max.x * px <= w / 2, key)
        assert.ok(box.max.y * px <= h / 2 && box.min.y * px >= 34 - h / 2, key)
      }
    }
    step(2, true)
    assert.equal(socket(key).position.length(), 0)
    assert.deepEqual(knocks, [])
  }
})
