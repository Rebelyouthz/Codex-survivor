import { SunBlade } from '../src/sunBlade.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SunRack, finishFraction, finishInput, sunHealth, sunWaves, sunHall } from '../src/sunCombat.ts'
import { SunWalk, survey } from '../src/meridian.ts'
import type { CombatOptions } from '../src/combat.ts'
import { FIELD_WEAPONS, fieldSpecs } from '../src/fieldWeapons.ts'

// The starting cases on the Giza sheet. SunKit square-roots the build multiplier.
const starters = [
  ...FIELD_WEAPONS,
  'sun', 'storm', 'prism', 'frost', 'katana', 'smg', 'rifle', 'pistol', 'shotgun', 'machineGun', 'rocket',
] as const
const total = (rack: SunRack) => rack.slots.reduce((sum, s) => sum + s.ammo + s.reserve, 0)

function align(walk: SunWalk, index: number) {
  const [x, z] = survey[walk.place][index]
  return walk.step(0.6, x, z, false)
}

// A supply test, without enemy movement or incoming damage. No pet, splash,
// or penetration. Miss the first of every five shots, including at the door.
function route(gear: CombatOptions, cache: boolean) {
  const rack = new SunRack(gear)
  const blade = gear.starter === 'katana'
  let attempts = 0, spent = 0
  const sword = new SunBlade(gear)
  function fight(room: number) {
    sword.reset()
    for (const role of room === 1 ? sunHall(cache ? 2 : 1) : sunWaves[room]) {
      let hp: number = sunHealth[role]
      const threshold = role === 'king' ? hp * finishFraction : 0
      while (hp > threshold) {
        rack.step(1 / 60)
        if (rack.reload) rack.step(rack.reload)
        if (blade) {
          assert.ok(rack.useBlade(true, false))
          if (sword.advance(1 / 60, true)) hp -= rack.active.damage(false, sword.step, 2)
          continue
        }
        assert.equal(rack.useBlade(false, true), false, 'ran dry before ' + role)
        const gun = rack.active
        const before = gun.ammo
        const shot = rack.fire()
        assert.ok(shot)
        spent += before - gun.ammo
        if (attempts++ % 5) hp -= gun.damage(true, false, 7, gun.precision) * (shot.right + shot.left)
      }
      if (role === 'king') assert.equal(finishInput(0.5, true, blade, !blade), blade ? 'blade' : 'shot')
    }
  }
  const initial = total(rack)
  const plateau = new SunWalk(0)
  for (const i of [0, 1]) assert.equal(align(plateau, i), 'align')
  assert.equal(align(plateau, cache ? 3 : 2), cache ? 'open' : 'canal')
  const rounds = cache ? rack.openCache() : 0
  assert.ok(plateau.open)
  fight(0)
  fight(1)
  assert.ok(new SunWalk(1).open) // Rescue remains optional.
  const shaft = new SunWalk(2)
  for (const i of [0, 1]) assert.equal(align(shaft, i), 'align')
  assert.ok(shaft.open)
  const onHand = total(rack)
  const added = rack.supplyChamber()
  assert.equal(total(rack), onHand + added)
  attempts = 0
  fight(2)
  assert.equal(rack.supplyChamber(), 0)
  assert.equal(total(rack), initial + rounds + added - spent)
  if (blade) assert.equal(spent + added, 0)
  return { added, rounds }
}

for (const factor of [0.92, 1.22, 1.52]) {
  for (const starter of starters) {
    test('Giza supply at 7 m · ' + starter + ' × ' + factor, () => {
      const gear = { starter, damageMultiplier: factor ** 2 }
      const canal = route(gear, false)
      const fire = route(gear, true)
      assert.equal(fire.added, Math.max(0, canal.added - fire.rounds))
    })
  }
  for (const reverse of [false, true])
    test('Giza two guns · ' + factor + (reverse ? ' reversed' : ''), () => {
      const result = route({
        starter: 'rocket', skills: ['harness'], reserveWeapon: 'smg',
        prestige: 2, reverse, damageMultiplier: factor ** 2,
      }, false)
      assert.equal(result.added, 0)
    })
}

test('A mixed belt gets one allowance with credit for the other gun, even during reload', () => {
  const rack = new SunRack({
    starter: 'rifle', skills: ['harness'], reserveWeapon: 'rocket', damageMultiplier: 1.22 ** 2,
  })
  const [rifle, rocket] = rack.slots
  rifle.ammo = rocket.ammo = 0
  rifle.reserve = 10
  rocket.reserve = 4
  rack.step(1 / 60)
  assert.ok(rack.reload)
  assert.equal(rack.useBlade(false, true), false)
  assert.equal(rack.useBlade(true, false), true)
  // 58 rifle rounds or 12 rockets cover the King. Four rockets credit 19 whole rifle rounds.
  assert.equal(rack.supplyChamber(), 58 - 10 - 19)
  assert.equal(rocket.reserve, 4)
  assert.equal(rifle.ammo, 0)
  rack.step(rack.reload)
  assert.equal(total(rack), 43)
  assert.equal(rack.supplyChamber(), 0)
})

test('Empty fire input swings the blade only after all guns and reserves run dry', () => {
  const rack = new SunRack({ starter: 'rocket', skills: ['harness'], reserveWeapon: 'pistol' })
  assert.equal(rack.openCache(), 2)
  assert.equal(rack.openCache(), 0)
  assert.equal(rack.supplyChamber(), 0)
  for (const gun of rack.slots) gun.ammo = gun.reserve = 0
  rack.slots[1].ammo = 1
  assert.equal(rack.useBlade(false, true), false)
  rack.step(1 / 60)
  assert.ok(rack.fire())
  assert.equal(rack.useBlade(false, false), false)
  assert.ok(rack.useBlade(false, true))
  assert.ok(rack.active.damage(false, false, 2) > 0)
  assert.equal(rack.supplyChamber(), 0)
  assert.equal(total(rack), 0)
})

test('Matched sidearms debit two SMG rounds but only one pistol round per volley', () => {
  for (const [rack, budget, cost] of [
    [new SunRack({ starter: 'smg', prestige: 1 }), 124, 2],
    [new SunRack({ starter: 'pistol', skills: ['dual-wield'] }), 30, 1],
  ] as const) {
    rack.active.ammo = rack.active.reserve = 0
    assert.equal(rack.supplyChamber(), budget)
    rack.step(1 / 60)
    rack.step(rack.reload)
    assert.ok(rack.fire()?.left)
    assert.equal(total(rack), budget - cost)
  }
})

test('Giza field volleys show all projectiles for one debit and preserve native line penetration', () => {
  for (const starter of FIELD_WEAPONS) {
    const rack = new SunRack({ starter })
    const { ammo, traces, carry } = rack.active
    assert.equal(traces, fieldSpecs[starter].pellets)
    assert.ok(rack.fire())
    assert.equal(rack.active.ammo, ammo - 1)
    if (starter === 'chakram') assert.deepEqual(carry, [1, 1])
    else if (starter === 'thornjack') assert.deepEqual(carry, [.75])
    else if (starter === 'crossbow') assert.deepEqual(carry, [.75, .75 * .85])
    else if (starter === 'railgun') assert.deepEqual(carry, [.75, .75 * .85, .75 * .85 * .925])
    else assert.deepEqual(carry, [])
  }
  const rack = new SunRack({ starter: 'railgun', ammo: 'armor', patterns: { railgun: { barrel: true } } })
  assert.equal(rack.active.carry.length, 4)
  assert.equal(rack.active.secondary(7, 1, 1), 0, 'spent rails cannot pierce again as a side effect')
})
