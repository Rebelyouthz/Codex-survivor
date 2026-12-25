import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, InstancedMesh } from 'three'
import { Keeper } from '../src/keeper.ts'
import { KeeperArt } from '../src/keeperArt.ts'
const boss = new Vector3()
test('the bronze front locks its bearing and can only hit once, including at a lower frame rate', () => {
  for (const fps of [30, 60, 120]) {
    for (const place of ['center', 'cover', 'outside']) {
      const k = new Keeper(),
        hero = { x: 0, z: 9 }
      let damage = 0
      for (let i = 0; i < fps * 3.6; i++) {
        if (i === 1) {
          if (place === 'cover') Object.assign(hero, k.pins[0])
          if (place === 'outside') hero.x = -2
        }
        const amount = k.step(1 / fps, 1, hero, boss, false)
        if (i < fps * 1.95) assert.equal(amount, 0)
        damage += amount
      }
      assert.equal(damage, place === 'center' ? 16 : 0)
      assert.ok(k.recovery > 0)
    }
  }
})
test('write freezes a three leg route and gives a full second of warning before playback', () => {
  const k = new Keeper()
  const hero = { x: 0, z: 5 }
  for (let i = 0; i < 90; i++) {
    hero.x = i / 30
    k.step(1 / 60, 0.9, hero, boss, false)
  }
  k.step(0.01, 0.7, hero, boss, false)
  const frozen = structuredClone(k.path)
  assert.ok(frozen[0].x < frozen[1].x && frozen[1].x < frozen[2].x && frozen[2].x < frozen[3].x)
  hero.x = -4
  for (let i = 0; i < 59; i++) assert.equal(k.step(1 / 60, 0.6, hero, boss, false), 0)
  assert.deepEqual(k.mirror, frozen[0])
  for (let i = 0; i < 45; i++) k.step(1 / 60, 0.6, hero, boss, false)
  assert.deepEqual(k.path, frozen)
  assert.ok(k.mirror.x > frozen[1].x && k.mirror.x < frozen[2].x)
})
test('luring an echo over a pen interrupts it and rewards a damage window', () => {
  const k = new Keeper(),
    hero = { x: 1.34, z: 1.22 }
  for (let i = 0; i < 50; i++) k.step(1 / 60, 1, hero, boss, false)
  hero.x = 0
  hero.z = 4
  let sum = 0
  for (let i = 0; i < 90; i++) sum += k.step(1 / 60, 0.47, hero, boss, false)
  assert.equal(sum, -1)
  assert.equal(k.active, false)
  assert.match(k.hint, /Seal broken/)
})
test('erase leaves a route on both sides from every starting column and can be interrupted at either pin', () => {
  for (let x = -7.6; x <= 7.62; x += 0.4)
    for (const z of [-8.5, 0, 8.5]) {
      const hero = { x, z },
        k = new Keeper()
      k.step(0.01, 0.35, hero, boss, false)
      assert.ok(7.62 - Math.abs(k.origin.x) - 1.76 > 3.8)
      for (const pin of k.pins.slice(0, 2)) assert.ok(Math.abs(pin.z) < 8.5)
    }
  for (const pin of [0, 1, -1]) {
    const k = new Keeper(),
      hero = { x: 0, z: 3 }
    k.step(0.01, 0.3, hero, boss, false)
    if (pin >= 0) Object.assign(hero, k.pins[pin])
    let sum = 0
    for (let i = 0; i < 145; i++) sum += k.step(1 / 60, 0.3, hero, boss, i === 40)
    assert.equal(sum, pin >= 0 ? -1 : 20)
  }
})
test('all attacks share two bounded instance buffers including at peak heat and on abrupt phase changes', () => {
  const k = new Keeper(),
    art = new KeeperArt()
  const hero = { x: 0, z: 8 }
  assert.equal(art.root.children.length, 2)
  for (const ratio of [1, 0.62, 0.27]) {
    for (let i = 0; i < 131; i++) {
      k.step(1 / 60, ratio, hero, boss, false)
      art.update(k, boss, 0, i / 60)
      for (const mesh of art.root.children) {
        assert.ok(mesh instanceof InstancedMesh)
        assert.ok(mesh.count <= mesh.instanceMatrix.count)
        assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
    }
  }
  art.dispose()
})
