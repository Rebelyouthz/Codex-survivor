import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import * as THREE from 'three'
import { Footfalls, surfaceFor, GroundWindow } from '../src/terrain.ts'
import { groundContact, type FallenActor } from '../src/foes.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const dash = { ...idle, dash: true, dashX: 1, dashY: 0 }
function incoming(sim: CombatSim, y = 0) {
  sim['spawnProjectile'](sim.player.x + 0.45, y, 0.73, -1, 0, 9, 13, false, 'enemy', 'electric', 0.15, 3, 1)
}
test('an actual collision rewards a dash only once, slows combat and arms a single counter', () => {
  const s = new CombatSim()
  incoming(s)
  incoming(s)
  s.step(dash)
  assert.equal(s.perfectDodges, 1)
  assert.equal(s.events.filter((e) => e.type === 'evade').length, 1)
  assert.equal(s.player.health, s.player.maxHealth)
  assert.equal(s.charge, 2)
  assert.equal(s.timeScale, 0.46)
  assert.ok(s.riposteReady)
  s.step({ ...idle, attack: true })
  assert.equal(s.events.find((e) => e.type === 'attack')?.power, 1.7)
  assert.ok(!s.riposteReady)
  for (let i = 0; i < 14; i++) s.step(idle)
  assert.equal(s.timeScale, 1)
})
test('misses, a late collision and an existing shield do not earn a perfect dodge', () => {
  const s = new CombatSim()
  incoming(s, 1.8)
  s.step(dash)
  for (let i = 0; i < 7; i++) s.step(idle)
  incoming(s)
  s.step(idle)
  assert.equal(s.perfectDodges, 0)
  const protectedHero = new CombatSim()
  protectedHero.player.invulnerable = 1
  incoming(protectedHero)
  protectedHero.step(dash)
  assert.equal(protectedHero.perfectDodges, 0)
})
test('the hit event preserves the direction of an incoming projectile', () => {
  const s = new CombatSim()
  incoming(s)
  s.step(idle)
  const hit = s.events.find((e) => e.type === 'hurt')
  assert.ok(hit)
  assert.equal(hit.dx, -1)
  assert.equal(hit.dy, 0)
})
test('best chain remains after the combo expires and the next one starts at one', () => {
  const s = new CombatSim()
  for (let n = 0; n < 55; n++) s['addScore'](10, 'hit')
  assert.equal(s.multiplier, 12)
  assert.equal(s.chainRemaining, 1)
  for (let n = 0; n < 198; n++) s['advanceTimers']()
  assert.equal(s.bestChain, 55)
  assert.equal(s.chainRemaining, 0)
  s['addScore'](10, 'hit')
  assert.equal(s.combo, 1)
})
test('saved best chains never add across attempts, dodges do, duplicate reports never pay', () => {
  const g = new Progression()
  const report = { outcome: 'death' as const, xp: 4, id: 'one', bestChain: 42, perfectDodges: 2 }
  g.finishRun(report)
  g.finishRun(report)
  assert.equal(g.state.perfectDodges, 2)
  g.finishRun({ ...report, id: 'two' })
  assert.equal(g.questReady('streak'), false)
  assert.ok(g.claimQuest('timebreak'))
  assert.ok(!g.claimQuest('timebreak'))
  g.finishRun({ ...report, id: 'three', bestChain: 55 })
  const saved = new Progression(g.state)
  assert.equal(saved.state.bestChain, 55)
  assert.ok(saved.claimQuest('streak'))
})
test('a contact print occupies one of 32 slots, reuses it and reports the biome', () => {
  const footprints = new Footfalls(surfaceFor('salisbury'), { value: 0 })
  for (let i = 0; i < 33; i++) footprints.put(i, 0.5, 1, i)
  assert.equal(footprints.mesh.geometry.getAttribute('stepData').getX(0), 32)
  assert.equal(footprints.surface, 'rain')
  assert.equal(surfaceFor('antarctica'), 'snow')
  assert.equal(surfaceFor('gobekli'), 'sand')
  assert.equal(surfaceFor('hideout'), 'grass')
  assert.equal(surfaceFor('vault'), 'stone')
})
test('floor contact accounts for height, kneeling and spinning', () => {
  const body = { pose: 'spin', z: 0 } as FallenActor
  assert.equal(groundContact(body), 0.61)
  assert.ok(groundContact({ ...body, z: 2 }) > 0.61)
  assert.ok(groundContact({ ...body, pose: 'kneel' }) > 0.8)
})

test('the mobile camera window keeps all ground under the screen and restores instance colours on return', () => {
  const field = new THREE.PlaneGeometry(150, 150, 180, 180).rotateX(-Math.PI / 2)
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 3)
  for (let i = 0; i < 3; i++) {
    mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i - 1) * 18, 0, 0))
    mesh.setColorAt(i, new THREE.Color(i * 0.3, 0.1, 0.2))
  }
  const area = new GroundWindow(field)
  area.register(mesh)
  const camera = new THREE.PerspectiveCamera(54, 393 / 852, 0.1, 160)
  for (const x of [0, 18, -18, 0]) {
    camera.position.set(x, 16, x * 0.1 + 9)
    camera.lookAt(x, 0, x * 0.1)
    camera.updateMatrixWorld()
    area.fit(camera)
    assert.equal(mesh.count, 1)
    assert.equal(mesh.instanceMatrix.array[12], x)
    assert.ok(Math.abs(mesh.instanceColor!.array[0] - (x / 18 + 1) * 0.3) < 1e-5)
    // Most of the field lies outside a phone's picture, to the sides as much as beyond it.
    assert.ok(field.drawRange.count < field.index!.count / 8)
    const drawn = new Set(field.index!.array.subarray(field.drawRange.start, field.drawRange.count))
    for (const v of [-1, 1]) {
      const ray = new THREE.Vector3(1, v, 0.5).unproject(camera).sub(camera.position)
      const z = camera.position.z - (ray.z * camera.position.y) / ray.y
      for (const u of [-1, 1]) {
        const side = new THREE.Vector3(u, v, 0.5).unproject(camera).sub(camera.position)
        const cx = camera.position.x - (side.x * camera.position.y) / side.y
        const corner = Math.floor(((z + 75) * 180) / 150) * 181 + Math.floor(((cx + 75) * 180) / 150)
        assert.ok(drawn.has(corner) && drawn.has(corner + 1) && drawn.has(corner + 181) && drawn.has(corner + 182))
      }
    }
  }
  camera.aspect = 852 / 393
  camera.updateProjectionMatrix()
  area.fit(camera)
  assert.equal(mesh.count, 3)
})
