import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, OVERDRIVE, WEAPON_SPECS, type CardDefinition } from '../src/combat.ts'
import { SLOT_CARDS, worth, GRADES } from '../src/deal.ts'
import { catalogue } from '../src/cardAccess.ts'
import { trainedGrade } from '../src/fieldPaths.ts'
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
  assert.equal(s.storedHealth, 0)
  s.player.health -= 47
  deal(s, medic)
  assert.ok(s.chooseCard(medic.id, 'p1'))
  assert.equal(s.player.health, s.player.maxHealth)
  assert.equal(s.storedHealth, 4)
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

test('slot training affects only the matching row and rank band without a second roll', () => {
  for (const [slot, id] of [[0, 'rifle'], [1, 'lightning'], [2, 'edge']] as const) {
    for (const [path, rank] of [['p2', 0], ['p3', 2], ['p4', 4], ['p5', 6]] as const) {
      const build = { seed: 39, profileLevel: 4, expedition: true }
      const s = new CombatSim(build), control = new CombatSim(build)
      const c = deal(s, SLOT_CARDS[slot])
      assert.ok(s.chooseCard(c.id, path))
      assert.equal(s.storedHealth, 0)
      assert.equal(s.charge, 0)
      const draw = (key: string, level: number, gains: boolean) => {
        s.cardLevels[key] = control.cardLevels[key] = level
        const title = [c.id, path, key, level].join(' ')
        const def = catalogue.get(key)!
        let upgraded = false
        for (let i = 0; i < 12; i++) {
          const a = control['offer'](def), b = s['offer'](def)
          const index = GRADES.indexOf(a.rarity)
          assert.equal(b.rarity, gains && index < 3 ? GRADES[index + 1] : a.rarity, title)
          if (a.rarity !== b.rarity) upgraded = true
          assert.equal(b.worth, worth(b), title)
          assert.equal(s['deal'](), control['deal'](), title)
        }
        assert.equal(upgraded, gains, title)
      }
      draw(id, rank, true)
      draw(id, rank === 4 ? 1 : 4, false)
      draw(id, 7, false)
      for (const other of ['rifle', 'lightning', 'edge', 'emberfan', 'fault', 'fetch-find', 'convergence'])
        if (other !== id) draw(other, rank, false)
    }
  }
  assert.equal(trainedGrade('Common', 1, 2, ['common']), 'Uncommon')
  assert.equal(trainedGrade('Rare', 1, 2, ['common']), 'Rare')
  assert.equal(trainedGrade('Rare', 1, 2, ['early', 'early']), 'Epic')
  assert.equal(trainedGrade('Legendary', 5, 6, ['late']), 'Legendary')
})

test('Munitions paths give only supplies, even at full charge, and spare magazines respect capacity', () => {
  const withPath = (key: 'p2' | 'p3' | 'p4' | 'p5', charge = 0) => {
    const run = new CombatSim({ primary: 'pistol' })
    run.charge = charge
    run['reserves'].pistol = 0
    run['magazines'].pistol = 1
    const card = deal(run, ammo)
    assert.ok(run.chooseCard(card.id, key))
    assert.equal(run.storedHealth, 0)
    return run
  }
  const base = WEAPON_SPECS.pistol
  assert.equal(withPath('p2').player.reserve, Math.ceil(base.reserve * 0.75))
  assert.equal(withPath('p3').charge, 4)
  assert.equal(withPath('p3', 12)['reserveCapacity']('pistol'), base.reserve + Math.ceil(base.reserve * .04))
  const speed = withPath('p4')
  assert.equal(speed.player.magazine, 1 + Math.ceil(base.magazine / 2))
  deal(speed, ammo)
  assert.ok(speed.chooseCard(ammo.id, 'p4'))
  assert.equal(speed.player.magazine, base.magazine)
  assert.equal(withPath('p5')['salvageBoost'], .03)
})
