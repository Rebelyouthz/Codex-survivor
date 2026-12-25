import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Foes } from '../src/foes.ts'
import { footfall } from '../src/manners.ts'
import { CombatSim } from '../src/combat.ts'
import { Actors, gunProfiles } from '../src/actors.ts'

test('all joint axes match the original YXZ transformation even under a scaled, moving parent', () => {
  const foes = new Foes(1, 1)
  try {
    const out = new THREE.Matrix4()
    for (let i = 0; i < 1024; i++) {
      const t = i * 0.017
      const parent = new THREE.Matrix4()
        .makeRotationFromEuler(new THREE.Euler(t, -3 * t, t / 2))
        .scale(new THREE.Vector3(1 + i / 1024, 0.8, 1.41))
        .setPosition(10 - t, 3 * t, -5)
      const pitch = i % 2 ? Math.sin(t) : 0,
        yaw = i % 3 ? 2 * t : 0,
        roll = i % 5 ? Math.cos(t) : 0
      const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'))
      local.setPosition(t, -0.3, t / 2)
      const expected = new THREE.Matrix4().multiplyMatrices(parent, local)
      const result = i % 7 === 0 ? parent : out
      foes['joint'](result, parent, t, -0.3, t / 2, pitch, yaw, roll)
      assert.deepEqual(result.elements, expected.elements)
    }
  } finally {
    foes.dispose()
  }
})

test('the censer follows the moving chain grip without waking stowed weapons', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  try {
    const sim = new CombatSim({ primary: 'censer', seed: 82 })
    assert.equal(sim.player.weapon, 'censer')
    const guns = actors['hero'].guns
    const stowed = guns.get('smg')!.action
    let touches = 0
    const refresh = stowed.updateMatrix.bind(stowed)
    stowed.updateMatrix = () => {
      touches++
      refresh()
    }
    for (let i = 0; i < 12; i++) {
      sim.step({ moveX: 1, moveY: 0, aimX: Math.sin(i), aimY: Math.cos(i), attack: true })
      actors.sync(sim, 1 / 60)
      scene.updateMatrixWorld()
      const anchor = new THREE.Vector3(0, 0.038, gunProfiles.censer.length)
      assert.ok(anchor.applyMatrix4(guns.get('censer')!.model.matrixWorld).distanceTo(actors.shotOrigin) < 1e-8)
    }
    assert.equal(touches, 0)
  } finally {
    actors.dispose()
  }
})

test('loaded knee hinges preserve scaled parent transforms, including in-place updates', () => {
  const foes = new Foes(1, 1)
  try {
    for (let i = 0; i < 128; i++) {
      const t = i * 0.057
      const parent = new THREE.Matrix4()
        .makeRotationFromEuler(new THREE.Euler(-t, 3 * t, t / 2))
        .scale(new THREE.Vector3(1.03, 0.8, 1.41))
        .setPosition(10 - t, 3 * t, -5)
      const pitch = 2 * Math.sin(t)
      const local = new THREE.Matrix4().makeRotationX(pitch).setPosition(0, -0.43, 0)
      const expected = new THREE.Matrix4().multiplyMatrices(parent, local)
      const result = i % 2 ? parent : new THREE.Matrix4()
      foes['joint'](result, parent, 0, -0.43, 0, pitch)
      assert.ok(result.equals(expected))
    }
  } finally {
    foes.dispose()
  }
})

test('scaled leg writes preserve the next joint, translations, buffer order and full precision', () => {
  const foes = new Foes(2, 1)
  try {
    const mesh = foes.batches.find(m => m.name === 'foe-thigh')!
    for (let i = 0; i < 128; i++) {
      const t = i * 0.057
      const parent = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-t, 3 * t, t / 2))
        .scale(new THREE.Vector3(1.03, 0.8, 1.41)).setPosition(10 - t, 3 * t, -5)
      const source = parent.clone()
      mesh.count = 0
      for (const [width, height] of [[1, 1], [1.3, 0.8], [1.24, 1], [1.46, 1.12]]) {
        const offset = mesh.count * 16
        const expected = source.clone().scale(new THREE.Vector3(width, height, width))
        foes['draw'](mesh, parent, width, height)
        assert.deepEqual(parent.elements, source.elements)
        assert.deepEqual(mesh.instanceMatrix.array.slice(offset, offset + 16), new Float32Array(expected.elements))
      }
    }
  } finally {
    foes.dispose()
  }
})

test('the two diagonal hoof phases stay independent when another creature steps', () => {
  const a = { reach: 0, rise: 0, roll: 0 }
  const b = { ...a }
  for (let i = 0; i < 180; i++) {
    const t = i / 90
    footfall(t, 0, a)
    footfall(t + 0.5, 0, b)
    footfall(t + 0.1, 1)
    assert.deepEqual(a, footfall(t, 0))
    assert.deepEqual(b, footfall(t + 0.5, 0))
  }
})

test('grounded strides preserve joint angles, toe roll and opposite hock bends under load', () => {
  const foes = new Foes(1, 1)
  try {
    const axes = foes['legs']
    const check = (c: number, s: number, angle: number) => {
      assert.ok(Math.abs(c - Math.cos(angle)) < 1e-10)
      assert.ok(Math.abs(s - Math.sin(angle)) < 1e-10)
    }
    for (const hoof of [-1, 0, 1]) {
      for (let i = 0; i < 2048; i++) {
        const reach = 0.63 * Math.sin(i * 0.009)
        const height = 0.15 + 0.93 * Math.cos(i * 0.017)
        const toe = 0.8 * Math.sin(i * 0.05)
        const buckle = hoof ? 0 : 0.25 * Math.sin(i)
        const span = Math.hypot(reach, height)
        const fold = (hoof || -1) * Math.acos(THREE.MathUtils.clamp(span / (hoof ? 0.72 : 0.92), hoof ? 0 : 0.02, 1))
        const hip = Math.atan2(-reach, height) + fold + buckle
        axes.plant(reach, height, buckle, toe, hoof)
        check(axes.hipC, axes.hipS, hip)
        check(axes.kneeC, axes.kneeS, -2 * fold)
        if (!hoof) check(axes.footC, axes.footS, toe - hip + 2 * fold)
      }
    }
    axes.plant(0, 0, 0, 0)
    assert.ok(Number.isFinite(axes.hipC + axes.kneeS + axes.footC))
    axes.flying(0.52, -0.91, 0.84)
    check(axes.hipC, axes.hipS, 0.52)
    check(axes.kneeC, axes.kneeS, -0.91)
    check(axes.footC, axes.footS, 0.84)
  } finally {
    foes.dispose()
  }
})

test('hit marks stay on each posed body across a crowd, electric flashes and detached parts', () => {
  const sim = new CombatSim({ seed: 82 })
  const crowd = new Foes(7, 1)
  const points = [
    [0, 1.7, 0.1], [0, 1, -0.1], [-0.5, 1.2, 0.1], [0.5, 1.2, 0.1], [-0.1, 0.4, 0.1], [0.1, 0.4, 0.1],
  ]
  const kinds = ['grunt', 'shooter', 'brute', 'boss', 'wing', 'ram', 'seer'] as const
  const enemies = sim.enemies.slice(0, kinds.length)
  const sample = (e: typeof enemies[number]) => points.map(([x, y, z]) => crowd.contact(e, new THREE.Vector3(x, y, z)))
  try {
    for (let frame = 0; frame < 20; frame++) {
      for (const mesh of crowd.batches) mesh.count = 0
      const contacts = enemies.map((e, i) => {
        Object.assign(e, {
          kind: kinds[i], active: true, x: i * 5 + frame / 20, y: 1, health: 75, maxHealth: 100,
          statusTime: frame % 2 ? 2.2 : 0, statusElement: 'electric',
        })
        crowd.live(e, frame * 0.04, frame / 60, 1 / 60)
        return sample(e)
      })
      crowd.severed(0, 'leg', 1, new THREE.Matrix4().makeTranslation(120, 0, 0), 0)
      for (const [i, e] of enemies.entries()) {
        assert.deepEqual(sample(e), contacts[i])
        for (const p of contacts[i]) assert.ok(Math.abs(p.x - e.x) < 3)
      }
    }
  } finally {
    crowd.dispose()
  }
})
