import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CombatSim } from '../src/combat.ts'
import { BODY_SLOTS, ITEMS, Progression, type ItemKind } from '../src/progression.ts'
import { outfit, outfitStats, stitches, type Outfit } from '../src/outfit.ts'
import { LivRig } from '../src/livRig.ts'
import { quality } from '../src/equipment.ts'
import { piecesOf } from '../src/sets.ts'

const light: ItemKind[] = ['mantle', 'trousers', 'boots', 'amulet', 'rings', 'earrings']
const heavy: ItemKind[] = ['armor', 'greaves', 'sabatons', 'seal', 'bands', 'studs']
function forge(kinds: ItemKind[]) {
  const p = new Progression({
    workshop: { parts: 100, weave: 25, alloy: 25, sorties: 12 },
    buildings: { forge: 4 },
    resources: { ore: 500, wood: 500, stone: 500, essence: 500, scrap: 500 },
  })
  for (const kind of kinds) {
    assert.ok(p.forge(kind))
    assert.ok(p.equip(p.state.inventory.items.at(-1)!.id))
  }
  return p
}
test('every body slot has one piece of each family, with distinct progression and changing clothes is reversible', () => {
  assert.ok(!new Progression().forge('earrings'))
  const p = forge(light)
  for (const slot of BODY_SLOTS)
    assert.equal(Object.keys(stitches).filter((k) => ITEMS[k as ItemKind].slot === slot).length, 5)
  const before = outfit(p.state.inventory)
  assert.equal(outfitStats(before).kestrel, 6)
  p.forge('sabatons')
  const newBoots = p.state.inventory.items.at(-1)!
  const preview = outfit(p.state.inventory, newBoots)
  assert.ok(outfitStats(preview).speed < outfitStats(before).speed)
  assert.ok(outfitStats(preview).guard > outfitStats(before).guard)
  assert.deepEqual(outfit(p.state.inventory), before)
  assert.ok(p.equip(newBoots.id))
  assert.deepEqual(outfit(new Progression(p.state).state.inventory), preview)
  assert.ok(p.unequipBody(newBoots.id))
  assert.ok(!p.unequipBody(newBoots.id))
  assert.ok(p.equip(before.boots!.id))
  assert.deepEqual(outfit(p.state.inventory), before)
})
test('old chest armour retains HP, upgrade and rune values when the new slots are empty', () => {
  const p = forge(['armor'])
  const id = p.state.inventory.equipped.armor!
  p.upgradeItem(id)
  p.forge('ember-rune')
  p.socketRune(id, p.state.inventory.items.at(-1)!.id)
  const saved = JSON.parse(JSON.stringify(p.state))
  saved.inventory.equipped.rings = id
  const worn = outfit(new Progression(saved).state.inventory)
  assert.equal(worn.rings, undefined)
  assert.equal(outfitStats(worn).health, 14 + 4 * 2 + Math.round(quality(worn.armor) * 55) + 12)
})
test('jewelry can level, merge and take a rune without losing or duplicating the rune', () => {
  const p = forge(['rings'])
  const id = p.state.inventory.equipped.rings!
  const initial = outfitStats(outfit(p.state.inventory)).rate
  assert.ok(p.forge('frost-rune'))
  assert.ok(p.socketRune(id, p.state.inventory.items.at(-1)!.id))
  assert.ok(p.forge('rings'))
  assert.ok(p.forge('rings'))
  assert.ok(p.mergeItems(id, p.state.inventory.items.at(-1)!.id, p.state.inventory.items.at(-2)!.id))
  for (let i = 0; i < 3; i++) assert.ok(p.upgradeItem(id))
  assert.ok(p.ascendItem(id))
  const worn = outfit(new Progression(p.state).state.inventory)
  assert.equal(worn.rings?.rarity, 'Uncommon')
  assert.equal(worn.rings?.tier, 2)
  assert.equal(outfitStats(worn).health, 3)
  assert.ok(outfitStats(worn).rate > initial)
})
test('six-piece effects require a perfect dodge or parry and end on breaking the set', () => {
  for (const complete of [true, false]) {
    const agile = outfitStats(outfit(forge(light.slice(0, complete ? 6 : 5)).state.inventory))
    const a = new CombatSim({ outfit: agile })
    a.player.dashCooldown = 0.8
    a['dodgeWindow'] = 3
    a['evade']()
    assert.equal(a.player.dashCooldown, complete ? 0.4 : 0.8)
    const strong = outfitStats(outfit(forge(heavy.slice(0, complete ? 6 : 5)).state.inventory))
    const b = new CombatSim({ outfit: strong })
    assert.equal(b.player.maxHealth, 100 + strong.health)
    assert.equal(b.player.maxGuard, 70 + strong.guard)
    b['parry'](5)
    assert.equal(
      b.events.some((e) => e.type === 'surge'),
      complete,
    )
  }
})
test('one skin follows every stance, shares the original skeleton and releases replaced geometry', () => {
  const rig = new LivRig()
  for (const kinds of [light, heavy, ...(['Wicker', 'Herla', 'Barrow'] as const).map(piecesOf)]) {
    // The buried families are found, not forged.
    const worn = Object.fromEntries(
      kinds.map((kind) => [ITEMS[kind].slot, { id: kind, kind, rarity: 'Rare', level: 3, tier: 1, mods: {} }]),
    ) as Outfit
    assert.equal(Object.keys(worn).length, BODY_SLOTS.length)
    rig.dress(worn)
    const cloth = rig.root.getObjectByName('Liv · fitted gear') as THREE.SkinnedMesh
    assert.ok(cloth?.isSkinnedMesh)
    assert.equal(cloth.skeleton, rig['body'].skeleton)
    rig.dress({ ...worn })
    assert.equal(cloth, rig.root.getObjectByName('Liv · fitted gear'))
    const pos = new THREE.Vector3()
    for (let n = 0; n < 36; n++) {
      rig.pose({
        time: n / 30,
        gait: n * 0.35,
        move: 1,
        forward: Math.cos(n * 0.22),
        strafe: Math.sin(n * 0.22),
        strike: n / 36,
      })
      rig.root.updateMatrixWorld(true)
      for (let i = 0; i < cloth.geometry.attributes.position.count; i += 21) {
        cloth.getVertexPosition(i, pos)
        assert.ok(pos.length() < 3 && pos.y > -0.36)
      }
    }
    let retired = 0
    cloth.geometry.addEventListener('dispose', () => retired++)
    rig.dress({})
    assert.equal(retired, 1)
  }
  rig.dispose()
})
