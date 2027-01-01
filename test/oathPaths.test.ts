import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CardChoice } from '../src/combat.ts'
import { CALLINGS, callingCards, type CallingId } from '../src/callings.ts'
import type { PathId } from '../src/refinement.ts'

function choose(run: CombatSim, id: CallingId, branch: PathId) {
  run.status = 'cards'
  run.cardChoices = [{ id, kind: 'calling', title: id, description: id, level: 0, nextLevel: 1, rarity: 'Mythical' }]
  assert.equal(run.optionsFor(run.cardChoices[0]).length, 5)
  assert.ok(run.chooseCard(id, branch))
  assert.equal(run.pathRank(id, branch), 1)
  assert.equal(run.calling, id)
  assert.equal(run.riteCharge, 1)
}
function pick(run: CombatSim, card: number, branch: PathId) {
  run.status = 'cards'
  const def = callingCards(run.calling!)[card]
  const level = run.cardLevels[def.id] ?? 1
  const offer = { ...def, level, nextLevel: level + 1 }
  run.cardChoices = [offer]
  assert.ok(run.chooseCard(def.id, branch))
}
test('seven roads each offer five opening blessings and three separately capped paths', () => {
  for (const { id } of CALLINGS) {
    const s = new CombatSim({ seed: 321 })
    choose(s, id, 'p3')
    assert.equal(s['giftStrength'](), 1.08)
    for (const [i, def] of callingCards(id).entries()) {
      const card: CardChoice = { ...def, level: 1, nextLevel: 2 }
      const all = s.optionsFor(card, true)
      assert.equal(new Set(all.map((p) => p.title)).size, 5)
      assert.equal(s.optionsFor({ ...card, level: 0, nextLevel: 1 }).length, 0)
      pick(s, i, 'p1')
      pick(s, i, 'p1')
      assert.equal(s.pathRank(def.id, 'p1'), 2)
      assert.equal(s.optionsFor(card, true).length, 4)
    }
  }
})
test('opening arrows, gift bursts and huntress rite all use independent bonuses', () => {
  const s = new CombatSim({ seed: 9 })
  choose(s, 'huntress', 'p1')
  assert.equal(s.spirits.filter((a) => a.active).length, 4)
  pick(s, 0, 'p1')
  s['giftDue'](2, 0)
  pick(s, 1, 'p3')
  s['updateCalling']({ attack: false, aimX: 1, aimY: 0, moveX: 0, moveY: 0, rite: true })
  assert.equal(s.spirits.filter((a) => a.active).length, 8)
  assert.equal(s.spirits[7].damage, s.spirits[6].damage / 2)
  assert.equal(s.rite.area, s.area * 1.05)
})
test('keeper ward, singer choir, and the Reaver oath grant their specific benefits', () => {
  const s = new CombatSim()
  choose(s, 'keeper', 'p1')
  pick(s, 0, 'p1')
  s.player.invulnerable = 0
  s['hurt'](12, false)
  assert.equal(s.storedHealth, 14)
  assert.equal(s['giftReady'] - s.tick, 510)
  const singer = new CombatSim()
  choose(singer, 'singer', 'p2')
  pick(singer, 1, 'p3')
  for (let i = 0; i < 104; i++)
    singer['updateCalling']({ attack: false, aimX: 1, aimY: 0, moveX: 0, moveY: 0, rite: i === 0 })
  assert.equal(singer.spirits.filter((a) => a.active).length, 28)
  const r = new CombatSim()
  choose(r, 'reaver', 'p2')
  const base = r.player.maxHealth
  pick(r, 2, 'p1')
  assert.equal(r.player.maxHealth, base + 17)
})

test('oath paths modify their own promise rather than pickups or a different rite', () => {
  const withPath = (name: CallingId, branch: PathId) => {
    const run = new CombatSim({ seed: 56 })
    choose(run, name, 'p3')
    pick(run, 2, branch)
    return run
  }
  const quick = withPath('singer', 'p3')
  const late = withPath('singer', 'p4')
  assert.equal(quick.attractRadius, late.attractRadius)
  assert.ok(quick['powerRecovery']('meteor', 3) < late['powerRecovery']('meteor', 3))
  assert.ok(quick['powerRecovery']('meteor', 3.4) > late['powerRecovery']('meteor', 3.4))
  assert.equal(quick['riteRate']('singer'), late['riteRate']('singer'))
  const volley = withPath('herald', 'p2'), cut = withPath('herald', 'p3')
  assert.ok(volley['manualSpeed']('pistol') > cut['manualSpeed']('pistol'))
  assert.ok(volley['manualSpeed']('katana') < cut['manualSpeed']('katana'))
  assert.equal(volley['callingElementBonus']('electric'), cut['callingElementBonus']('electric'))
  const winter = withPath('winter', 'p2')
  const healthy = winter.dodgeChance
  winter.player.health = 1
  assert.ok(Math.abs(winter.dodgeChance - healthy - 0.02) < 1e-8)
  const shelter = withPath('winter', 'p5')
  shelter.player.guard = 1
  shelter['sidestep'](1, 0)
  assert.equal(shelter.player.guard, 5)
  assert.equal(shelter.storedHealth, 0)
})
