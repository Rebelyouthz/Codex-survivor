import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene, Vector3 } from 'three'
import { CombatSim } from '../src/combat.ts'
import { Actors } from '../src/actors.ts'
import { WeaverPose } from '../src/weaver.ts'
import { WeaverGait } from '../src/weaverGait.ts'
import { legLoss, legSpeed, legStrike } from '../src/weaverDamage.ts'

function brood(heavy: boolean) {
  const sim = new CombatSim({ seed: 16 })
  sim.player.x = 0
  sim.player.y = 5
  sim['spawnEnemy'](heavy ? 'brute' : 'ram', 4, -Math.PI / 2)
  const e = sim.enemies.find((t) => t.active)!
  Object.assign(e, { guise: undefined, x: 0, y: 0, health: 500, maxHealth: 500, chargeX: 0, chargeY: 1 })
  return { sim, e }
}

for (const heavy of [false, true]) {
  const name = heavy ? 'Gravebinder' : 'Weaver'
  test(name + ' raises both front legs, keeps bone lengths and folds on contact', () => {
    const { e } = brood(heavy)
    for (const hz of [30, 60, 120]) {
      const pose = new WeaverPose(2, heavy)
      const wind = heavy ? 0.48 : 0.65
      const high = [0, 0]
      for (let f = 0; f <= hz; f++) {
        e.telegraph = Math.max(0, wind - f / hz)
        e.chargeTime = !heavy && !e.telegraph ? 0.34 : 0
        pose.live(e, 0, 1 / hz)
        for (const i of [0, 4]) {
          const leg = WeaverGait.rest.legs[i]
          const upper = pose.joints[10 + 2 * i],
            lower = pose.joints[11 + 2 * i]
          const knee = leg.knee.clone().applyMatrix4(upper)
          const foot = leg.foot.clone().applyMatrix4(lower)
          assert.ok(knee.distanceTo(leg.knee.clone().applyMatrix4(lower)) < 1e-5)
          assert.ok(Math.abs(knee.distanceTo(foot) - leg.lower * e.radius * 1.91) < 1e-5)
          high[i / 4] = Math.max(high[i / 4], foot.y)
          if (f === hz) assert.ok(foot.y < 1)
        }
      }
      assert.ok(
        high.every((y) => y > 1.85),
        JSON.stringify(high),
      )
    }
  })

  test(name + ' can lose a raised hook to a shot and a walking leg to steel, even on a killing blow', async (t) => {
    const { sim, e } = brood(heavy)
    const actors = new Actors(new Scene())
    await actors.prepareWeavers()
    t.after(() => actors.dispose())
    e.telegraph = 0.15
    actors.sync(sim, 1 / 60)
    const spiders = actors['weavers']
    const hit = () => {
      sim.tick++
      actors.sync(sim, 1 / 60)
      sim.events.length = 0
    }
    sim['hit'](e, 15, 'rifle', 'physical', 0, -1, 'core', 'rifle', { x: -0.1, y: 0.6 })
    assert.equal(e.missingLegs, 1)
    assert.equal(sim.events.find((x) => x.type === 'sever')?.spiderLeg, 0)
    hit()
    const first = spiders.pieces.root.children[0] as Mesh
    assert.ok(first.visible && first.geometry.drawRange.count > 90)
    const old = first.position.clone()
    const pose = spiders['liveSlots'][e.id]!
    assert.ok(new Vector3().setFromMatrixScale(pose.joints[10]).x < 0.1)
    assert.ok(new Vector3().setFromMatrixScale(pose.joints[18]).x > 1)
    hit()
    assert.ok(first.position.distanceTo(old) > 0)
    e.telegraph = 0
    sim['hit'](e, 7, 'katana', 'physical', 0, -1, 'arm', 'katana', undefined, -0.65)
    assert.equal(legLoss(e.missingLegs ?? 0), 2)
    hit()
    sim['hit'](e, 9999, 'shotgun', 'physical', 0, -1, 'leg', 'shotgun', { x: 0.12, y: 0.52 })
    const lost = sim.events.find((x) => x.type === 'kill')?.missingLegs ?? 0
    assert.equal(legLoss(lost), 3)
    const leg = sim.events.find(x => x.type === 'kill')?.spiderLeg
    assert.ok(leg !== undefined && (lost & (1 << leg)), 'the fall starts at the last broken socket')
    hit()
    assert.equal(spiders['bodies'][0]!.missing, lost)
    sim['spawnEnemy']('ram', 4)
    assert.equal(e.missingLegs, 0)
    for (let i = 0; i < 230; i++) hit()
    assert.ok(spiders.pieces.root.children.every((mesh) => !mesh.visible))
  })
}

test('leg masks exclude other breeds and indirect damage, never repeat a part and slow a rush', () => {
  const { sim, e } = brood(false)
  e.guise = 'dogman'
  sim['hit'](e, 12, 'pistol', 'physical', 0, -1, 'leg', 'pistol')
  e.guise = undefined
  sim['hit'](e, 10, 'katana', 'physical', 0, -1, 'leg', 'embers')
  sim['hit'](e, 5, 'pistol', 'physical', 0, -1, 'core', 'pistol')
  assert.equal(e.missingLegs, 0)
  for (const lever of [-0.7, 0.7])
    for (let i = 0; i < 4; i++) {
      const leg = legStrike(e, 0, 1, 0, -1, 'leg', lever, true, 12)
      assert.ok(leg >= 0 && !((e.missingLegs ?? 0) & (1 << leg)))
      e.missingLegs = (e.missingLegs ?? 0) | (1 << leg)
    }
  assert.equal(e.missingLegs, 255)
  assert.equal(legStrike(e, 0, 1, 0, -1, 'leg', 0.7, true, 12), -1)
  assert.ok(legSpeed(1) < legSpeed() && legSpeed(255) < legSpeed(1) && legSpeed(255) > 0)
  e.chargeTime = 0.4
  sim['updateEnemies']()
  assert.ok(e.y > 0 && e.y < 0.1)
})

test('a grazing rifle bullet can hit a knee outside the torso and a second passes through its gap', () => {
  for (const heavy of [false, true]) {
    const { sim, e } = brood(heavy)
    const scale = e.radius * 1.91
    const fire = () => {
      sim['spawnProjectile'](0.85 * scale, 0.55 * scale, 0.8, 0, -1, 21, 12, true, 'rifle', 'physical', 0.04, 1, 1)
      sim['updateProjectiles']()
    }
    fire()
    assert.equal(e.missingLegs, 1 << 5)
    assert.equal(sim.events.find(x => x.type === 'sever')?.spiderLeg, 5)
    const health = e.health
    fire()
    assert.equal(e.health, health)
  }
})
