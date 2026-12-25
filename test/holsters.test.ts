import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'
import { Progression, spares } from '../src/progression.ts'
import { weaponBonuses } from '../src/equipment.ts'
import { heroKit } from '../src/heroKit.ts'
import { SunRack } from '../src/sunCombat.ts'

function profile() {
  return {
    buildings: { forge: 9 },
    hero: { skills: ['harness'] },
    paths: { mirror: 3 },
    inventory: {
      items: [
        { id: 'p', kind: 'pistol', runeId: 'cold' },
        { id: 'r', kind: 'rifle', runeId: 'hot', mods: { magazine: 'mag' }, rarity: 'Epic', level: 3 },
        { id: 'plain', kind: 'rifle' },
        { id: 'hot', kind: 'ember-rune' },
        { id: 'cold', kind: 'frost-rune' },
        { id: 'mag', kind: 'magazine' },
        { id: 'one', kind: 'smg' },
        { id: 'two', kind: 'smg' },
        { id: 'three', kind: 'smg' },
      ],
      equipped: { ranged: 'p' },
    },
  }
}
function packed() {
  const g = new Progression(profile())
  assert.ok(g.holster('harness', 'r'))
  assert.ok(g.holster('mirror', 'one'))
  return new Progression(JSON.parse(JSON.stringify(g.state)))
}

test('two holsters keep the actual forged copies and separate ammunition and runes across a save', () => {
  const g = packed()
  const kit = heroKit(g)
  const sim = new CombatSim(kit)
  assert.deepEqual(sim.loadout, ['katana', 'pistol', 'rifle', 'smg'])
  const items = g.state.inventory.items
  assert.deepEqual(kit.bonuses.rifle, weaponBonuses(items, items[1]))
  assert.equal(kit.bonuses.rifle?.speed, 1.06)
  assert.equal(kit.bonuses.pistol?.speed, 1)
  assert.equal(sim.attackElement, 'physical')
  sim['equip']('pistol')
  assert.equal(sim.attackElement, 'ice')
  sim['equip']('rifle')
  assert.equal(sim.player.magazine, WEAPON_SPECS.rifle.magazine + 6)
  assert.equal(sim.attackElement, 'fire')
  sim['equip']('smg')
  assert.equal(sim.attackElement, 'physical')
  const options = { ...kit, weaponAmmo: { rifle: 'poison' as const } }
  const changed = new CombatSim(options)
  changed['equip']('rifle')
  assert.equal(changed.attackElement, 'poison')
  changed['equip']('pistol')
  assert.equal(changed.attackElement, 'ice')
  assert.deepEqual(
    new SunRack(options).slots.map((x) => x.element),
    ['ice', 'poison', 'physical'],
  )
})

test('old blueprint reserves stay bare until the player chooses a specific gun', () => {
  const g = new Progression({ ...profile(), reserveWeapon: 'rifle' })
  assert.equal(heroKit(g).reserveWeapon, 'rifle')
  assert.deepEqual(heroKit(g).bonuses.rifle, weaponBonuses([]))
  assert.ok(g.holster('harness', 'r'))
  assert.ok(g.reserve('rifle'))
  assert.equal(heroKit(g).bonuses.rifle?.magazine, 0)
  assert.equal(g.state.inventory.holsters?.harness, undefined)
})

test('holstered guns cannot be melted or sacrificed, swapping with the primary preserves both copies', () => {
  const g = packed()
  assert.equal(g.salvageItem('one'), false)
  assert.deepEqual(
    spares(
      g.state,
      g.state.inventory.items.find((i) => i.id === 'two')!,
    ).map((i) => i.id),
    ['three'],
  )
  assert.ok(g.equip('one'))
  assert.deepEqual(g.state.inventory.holsters, { mirror: 'p', harness: 'r' })
  assert.ok(g.equip('r'))
  assert.deepEqual(g.state.inventory.holsters, { mirror: 'p', harness: 'one' })
  assert.ok(g.holster('harness'))
  assert.ok(g.salvageItem('one'))
})

test('locked, invalid and duplicate holsters cannot add a weapon or override a primary', () => {
  const g = packed()
  for (const id of ['plain', 'p', 'hot', 'missing']) assert.equal(g.holster('mirror', id), false)
  assert.equal(g.reserve('smg'), false)
  assert.equal(g.reserve('pistol'), false)
  const locked = new Progression({ ...g.state, hero: { skills: [] }, paths: { mirror: 2 } })
  assert.equal(locked.holster('harness', 'r'), false)
  assert.equal(locked.holster('mirror', 'one'), false)
  assert.deepEqual(new CombatSim(heroKit(locked)).loadout, ['katana', 'pistol'])
  const bad = new Progression({
    ...g.state,
    inventory: { ...g.state.inventory, holsters: { harness: 'p', mirror: 'hot' } },
  })
  assert.deepEqual(
    new SunRack(heroKit(bad)).slots.map((s) => s.gun),
    ['pistol'],
  )
})

test('three guns in Giza empty in belt order before one shared reload', () => {
  for (const reverse of [false, true]) {
    const rack = new SunRack({ ...heroKit(packed()), prestige: 2, reverse })
    for (const gun of rack.slots) gun.ammo = 1
    const order = []
    for (let i = 0; i < 3; i++) {
      order.push(rack.active.gun)
      assert.ok(rack.fire())
      rack.step(1 / 60)
    }
    assert.deepEqual(order, reverse ? ['pistol', 'smg', 'rifle'] : ['pistol', 'rifle', 'smg'])
    assert.ok(rack.reload)
    assert.ok(rack.slots.every((s) => !s.ammo))
    rack.step(5)
    assert.ok(rack.slots.every((s) => s.ammo === s.max))
    assert.equal(rack.active.gun, reverse ? 'smg' : 'pistol')
  }
})
