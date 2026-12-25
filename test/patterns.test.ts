import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { SunRack } from '../src/sunCombat.ts'
function forge(dies = 7) {
  return new Progression({
    paths: { dies },
    buildings: { forge: 9 },
    inventory: {
      equipped: { ranged: 'gun', melee: 'blade' },
      items: [
        { id: 'gun', kind: 'pistol', mods: { magazine: 'm', barrel: 'b', sight: 's' } },
        { id: 'blade', kind: 'katana', mods: { guard: 'g', edge: 'e' } },
        { id: 'b', kind: 'barrel' },
        { id: 'm', kind: 'magazine' },
        { id: 's', kind: 'optic' },
        { id: 'g', kind: 'guard' },
        { id: 'e', kind: 'edge' },
      ],
    },
  })
}
function target(sim: CombatSim, x: number, y: number) {
  sim['spawnEnemy']('grunt', 4)
  return Object.assign(sim['activeEnemies'].at(-1)!, { x, y, health: 5000, maxHealth: 5000, z: 0, attackTimer: 999 })
}
test('trail recipes are gated, independent of other slots and stripped on part removal', () => {
  const g = forge()
  const stats = heroKit(g).bonuses.pistol
  for (const [i, slot] of (['barrel', 'magazine', 'guard', 'edge', 'sight'] as const).entries()) {
    const base = i === 2 || i === 3 ? 'blade' : 'gun'
    assert.ok(!forge(i + 2).tunePart(base, slot))
    assert.ok(forge(i + 3).tunePart(base, slot))
    assert.ok(g.tunePart(base, slot))
  }
  const restored = new Progression(g.state),
    kit = heroKit(restored)
  assert.ok(stats && kit.bonuses.pistol)
  assert.equal(kit.bonuses.pistol.speed, stats.speed * 0.92)
  assert.equal(kit.bonuses.pistol.magazine, stats.magazine - 2)
  assert.ok(kit.patterns.katana?.edge && kit.patterns.katana.guard)
  assert.ok(restored.attachMod('gun', 'barrel'))
  assert.ok(!heroKit(restored).patterns.pistol?.barrel)
  assert.ok(heroKit(restored).patterns.pistol?.magazine)
  assert.ok(!restored.tunePart('gun', 'barrel'))
})
test('rail exit hits one additional body at 55%, and does not trigger a late mirror bounce', () => {
  const s = new CombatSim({ primary: 'pistol', patterns: { pistol: { barrel: true } }, mirrorStitch: true })
  Object.assign(s.player, { x: 0, y: 0, aimX: 1, aimY: 0 })
  const a = target(s, 2, 0),
    b = target(s, 4, 0),
    c = target(s, 6, 0)
  s['spawnTimer'] = 60
  const bolt = s['fireFriendly'](0, 100, 'pistol', 'physical')!
  assert.equal(bolt.hitsRemaining, 2)
  assert.equal(bolt.guide, bolt.damage * 0.55)
  s['mirrorReady'] = 5
  for (let i = 0; i < 14; i++) s.step({ aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: false })
  assert.ok(a.health < b.health && b.health < 5000)
  assert.equal(c.health, 5000)
  assert.equal(s['mirrorReady'], 5)
})
test('index uses the two shots after a dry automatic switch only, including Giza', () => {
  const kit = { patterns: { smg: { magazine: true as const } } }
  const s = new CombatSim({ ...kit, skills: ['carousel'], primary: 'pistol', loadout: ['pistol', 'smg'] })
  s['equip']('smg')
  assert.equal(s['indexShots'], 0)
  s['equip']('pistol')
  s['magazines'].pistol = 0
  s['syncWeapon']()
  assert.ok(s['cycleGuns']())
  assert.equal(s['indexShots'], 2)
  s['attack']()
  assert.equal(s['indexShots'], 1)
  s['equip']('pistol')
  assert.equal(s['indexShots'], 0)
  const rack = new SunRack({ ...kit, starter: 'pistol', reserveWeapon: 'smg', skills: ['harness'] })
  rack.active.ammo = 0
  rack.step(0.01)
  for (const width of [0.65, 0.65, 1]) {
    rack.fire()
    assert.equal(rack.active.precision, width)
  }
})
test('only one ember line per swing, burns crossing foes, no carried effects across rooms', () => {
  const s = new CombatSim({ primary: 'katana', patterns: { katana: { guard: true, edge: true } } })
  Object.assign(s.player, { x: 0, y: 0, aimX: 1, aimY: 0 })
  const a = target(s, 1.3, 0),
    b = target(s, 1.4, 0)
  for (const e of [a, b]) Object.assign(e, { statusElement: 'fire', statusTime: 1 })
  s['parry'](10)
  assert.equal(s['breakerUntil'], s.tick + 72)
  s['swing'](20, false, false)
  assert.equal(s['breakerUntil'], -1)
  assert.equal(s['embers'].length, 1)
  assert.equal(a.statusTime + b.statusTime, 1.6)
  const c = target(s, 2.4, 0)
  s['heatEdge']()
  assert.ok(c.health < 5000)
  s['clearForms']()
  assert.equal(s['embers'].length, 0)
})
test('lens acquires only after steady aim and releases immediately behind cover', () => {
  let blocked = false
  const s = new CombatSim({ primary: 'pistol', patterns: { pistol: { sight: true } }, blastBlocked: () => blocked })
  Object.assign(s.player, { x: 0, y: 0, aimX: 1, aimY: 0 })
  target(s, 4, 0.2)
  for (let i = 0; i < 24; i++) s['guideSight']()
  assert.equal(s['sight'].key, -1)
  s['guideSight']()
  assert.ok(s['sight'].key >= 0)
  assert.ok(s.player.aimY > 0)
  blocked = true
  s['guideSight']()
  assert.equal(s['sight'].key, -1)
})
