import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CombatSim } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression } from '../src/progression.ts'
import { sunKit } from '../src/sunCombat.ts'
import { addSockets, fit } from '../src/inspect.ts'
import { dies, fan } from '../src/choke.ts'

function profile() {
  return new Progression({
    buildings: { forge: 9 },
    unlockedStage: 2,
    inventory: {
      items: [
        { kind: 'shotgun', id: 's', mods: { muzzle: 'm' } },
        { kind: 'muzzle', id: 'm' },
        { kind: 'pistol', id: 'p' },
      ],
      equipped: { ranged: 's' },
    },
  })
}
function complete(g: Progression, id: string) {
  assert.ok(g.beginPath(1, id))
  for (let i = 0; i < 3; i++) assert.ok(g.bankRoom(id, i))
  assert.ok(g.takeStone(id, 1))
}
test('shotgun dies require full trails and a fitted muzzle, stay on the selected copy and reset on removal', () => {
  const g = profile()
  assert.equal(g.setChoke('s', 'crown'), false)
  complete(g, 'a')
  assert.ok(g.setChoke('s', 'crown'))
  assert.equal(g.setChoke('s', 'needle'), false)
  complete(g, 'b')
  assert.equal(g.setChoke('p', 'crown'), false)
  assert.ok(g.setChoke('s', 'needle'))
  const restored = new Progression(g.state)
  assert.equal(heroKit(restored).shotChoke, 'needle')
  assert.ok(restored.attachMod('s', 'muzzle'))
  assert.equal(heroKit(restored).shotChoke, undefined)
  assert.equal(restored.setChoke('s', 'needle'), false)
})
test('actual shot patterns match the preview, preserve one shell cost and respect damage budgets in both arenas', () => {
  const g = profile()
  complete(g, 'a')
  complete(g, 'b')
  const values = dies.map((d) => {
    g.setChoke('s', d)
    const kit = heroKit(g)
    const sim = new CombatSim(kit)
    sim['equip']('shotgun')
    sim.player.aimX = 1
    sim.player.aimY = 0
    sim['attack']()
    const shots = sim['activeProjectiles']
    const sun = sunKit(kit)
    assert.equal(sim.player.magazine, 4)
    assert.equal(shots.length, sun.pellets)
    assert.equal(shots.length, fan(7, d).count)
    return {
      total: shots.reduce((a, s) => a + s.damage, 0),
      sun: sun.damage(true, false, 1),
      rate: kit.bonuses.shotgun!.speed,
      width: sun.width,
    }
  })
  for (const key of ['total', 'sun'] as const) {
    assert.ok(Math.abs(values[0][key] - values[1][key]) < 1e-5)
    assert.ok(Math.abs(values[0][key] * 0.94 - values[2][key]) < 1e-5)
  }
  assert.deepEqual(
    values.map((v) => v.width),
    [1, 1.12, 0.68],
  )
  assert.deepEqual(
    values.map((v) => v.rate),
    [1.18, 1, 1],
  )
})
test('the three 3D fittings occupy one socket and only the active muzzle draws', () => {
  const model = new THREE.Group()
  addSockets(model, 'shotgun', 0.65)
  const gun = profile().state.inventory.items[0]
  for (const choke of dies) {
    fit(model, { ...gun, choke })
    const node = model.getObjectByName('fitting-muzzle')!
    assert.ok(node.visible)
    const parts = node.children.filter((c) => c.visible)
    assert.deepEqual(
      parts.map((c) => c.name),
      ['part-' + (choke === 'echo' ? 'muzzle' : choke)],
    )
    const box = new THREE.Box3().setFromObject(parts[0])
    assert.ok(box.max.z > 0.84 && box.max.z < 0.88)
  }
})
