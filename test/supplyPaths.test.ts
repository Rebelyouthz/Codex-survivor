import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, OVERDRIVE, WEAPON_SPECS, type CardDefinition } from '../src/combat.ts'
import { SLOT_CARDS } from '../src/deal.ts'
import { oneShot } from '../src/tablet.ts'

const medic = { id: 'supply-health', kind: 'stat', title: 'Field medic', rarity: 'Epic', description: '' } as const
const ammo = { ...medic, id: 'supply-rounds' }
function deal(run: CombatSim, def: CardDefinition) {
  const c = run['offer'](def)
  run.status = 'cards'
  run.cardChoices = [c]
  return c
}

test('every one-shot offers five bonuses and can only be confirmed once, even across repeated supplies', () => {
  for (const def of [...SLOT_CARDS, medic, ammo, OVERDRIVE]) {
    const s = new CombatSim({ seed: 33, primary: 'pistol' })
    const card = deal(s, def)
    assert.ok(oneShot(card))
    const pool = s.optionsFor(card)
    assert.equal(pool.length, 5)
    assert.equal(new Set(pool.map((o) => o.title)).size, 5)
    assert.ok(pool.every((o) => o.cap === 1 && o.picked === 0))
    assert.ok(!s.chooseCard(card.id, 'rapid'))
    assert.deepEqual(s.optionsFor(card), pool)
    assert.ok(s.chooseCard(card.id, 'p1'))
    assert.ok(!s.chooseCard(card.id, 'p1'))
    assert.equal(s.pathRank(card.id, 'p1'), 0)
    if (def.kind !== 'slot') assert.deepEqual(s.optionsFor(deal(s, def)), pool)
  }
})
test('on-pick effects work alongside their original benefits, and old non-interactive rewards keep their values', () => {
  const s = new CombatSim({ primary: 'pistol', autoPowers: { lightning: 1 } })
  const slots = s.automaticSlots
  s['nextPowerTick'].lightning = 115
  deal(s, SLOT_CARDS[1])
  assert.ok(s.chooseCard('slot-automatic', 'p1'))
  assert.equal(s.automaticSlots, slots + 1)
  assert.equal(s['nextPowerTick'].lightning, 55)
  assert.equal(s.storedHealth, 3)
  s.player.health -= 47
  deal(s, medic)
  assert.ok(s.chooseCard(medic.id, 'p1'))
  assert.equal(s.player.health, s.player.maxHealth)
  assert.equal(s.storedHealth, 7)
  const base = WEAPON_SPECS.pistol.reserve
  deal(s, ammo)
  assert.ok(s.chooseCard(ammo.id, 'p1'))
  assert.equal(s.player.reserve, base + Math.ceil(base * 0.06))
  const damage = s.standing.damage
  const health = s.player.maxHealth
  deal(s, OVERDRIVE)
  assert.ok(s.chooseCard('overdrive', 'p2'))
  assert.ok(Math.abs(s.standing.damage / damage - 1.1) < 1e-8)
  assert.equal(s.player.maxHealth, health + 10)
  deal(s, OVERDRIVE)
  assert.ok(s.chooseCard('overdrive'))
  assert.ok(Math.abs(s.standing.damage / damage - 1.18) < 1e-8)
})
