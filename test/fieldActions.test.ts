import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { actionCards, type FieldAction, cooldown } from '../src/fieldActions.ts'
import { Progression, VAULT_CARDS } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const press = { ...idle, relic: true }
function equip(s: CombatSim, id: FieldAction) {
  s.status = 'cards'
  s.cardChoices = [{ ...actionCards.find((c) => c.id === id)!, level: 0, nextLevel: 1 }]
  assert.ok(s.chooseCard(id))
  assert.equal(s.action, id)
}
const opts = { expedition: true, seed: 4, profileLevel: 3 }
for (const id of ['flareguard', 'tuningfork', 'backtrace'] as const) {
  test(id + ' is dealt through a saved draw with all passive slots full', () => {
    const game = new Progression({ coins: 60, buildings: { questboard: 3 } })
    const ix = VAULT_CARDS.indexOf(id)
    assert.ok(ix >= 0 && game.drawCard(0.99, (ix + 0.5) / VAULT_CARDS.length))
    const discoveries = new Progression(game.state).state.vault
    assert.equal(discoveries[0].id, id)
    const sim = new CombatSim({ ...opts, discoveries })
    sim.passiveSlots = 0
    assert.ok(sim['deck']().passive.some((c) => c.id === id))
    for (let i = 0; i < 350 && !sim.cardChoices.some((c) => c.id === id); i++) sim['drawCards']()
    const card = sim.cardChoices.find((c) => c.id === id)!
    assert.ok(card)
    assert.ok(sim.tabletFacts(card).length >= 3)
    sim.status = 'cards'
    assert.ok(sim.chooseCard(id))
    assert.equal(sim.action, id)
    assert.equal(sim.passives, 0)
    assert.equal(sim.relicCharge, 1)
    assert.ok(cooldown(id, 8) < cooldown(id, 1))
  })
}
test('Backlight takes effect before impact and keeps the speed, skipping boss, allied, outgoing and distant shots', () => {
  const s = new CombatSim(opts)
  equip(s, 'flareguard')
  const shot = (x: number, dir: number, boss = false, friendly = false) =>
    s['spawnProjectile'](x, 0, 0.7, dir, 0, 8, 7, friendly, friendly ? 'pistol' : 'enemy', 'physical', 0.1, 2, 1, boss)!
  const group = [shot(0.4, -1), shot(3, -1, true), shot(3, -1, false, true), shot(3, 1), shot(7, -1)]
  s.step(press)
  assert.deepEqual(
    group.map((p) => p.vx),
    [8, -8, -8, 8, -8],
  )
  assert.equal(s.relicCharge, 0)
})
test('Empty flash retains charge and requires a new press', () => {
  const s = new CombatSim(opts)
  equip(s, 'flareguard')
  s.step(press)
  assert.equal(s.relicCharge, 1)
  const p = s['spawnProjectile'](3, 0, 0.7, -1, 0, 8, 7, false, 'enemy', 'physical', 0.1, 2, 1, false)!
  s.step(press)
  assert.ok(p.vx < 0)
  s.step(idle)
  s.step(press)
  assert.ok(p.vx > 0)
})
test('Swapping an action preserves the spent fraction and prevents double relic recovery', () => {
  const s = new CombatSim({ ...opts, relic: { feat: 'firewheel', might: 1, area: 1, haste: 1, ready: true } })
  s.relicCharge = 0.3
  equip(s, 'backtrace')
  assert.equal(s.relicCharge, 0.3)
  assert.match(s.actionSwap('flareguard'), /Retrace/)
  equip(s, 'flareguard')
  assert.equal(s.relicCharge, 0.3)
  s.step(idle)
  assert.ok(Math.abs(s.relicCharge - 0.3 - 1 / 600) < 1e-8)
})
test('Retrace needs a clear path to the recorded position and clears history after transport', () => {
  let blocked = true
  const s = new CombatSim({ ...opts, blastBlocked: () => blocked })
  equip(s, 'backtrace')
  for (let i = 0; i < 48; i++) {
    s.player.x = i * 0.05
    assert.equal(s.returnPoint, undefined)
    s['stepAction'](idle)
  }
  assert.equal(s.returnPoint?.x, 0)
  s['stepAction'](press)
  assert.equal(s.relicCharge, 1)
  assert.equal(s.player.x, 47 * 0.05)
  blocked = false
  s['stepAction'](idle)
  s.player.invulnerable = 0
  s['stepAction'](press)
  assert.equal(s.player.x, 0.1)
  assert.equal(s.returnPoint, undefined)
  assert.equal(s.relicCharge, 0)
  assert.ok(s.player.invulnerable >= 0.2)
})
test('Tuning Fork breaks a real node once with one resource spill, never in camp', () => {
  for (const camp of [true, false]) {
    const f = new FieldWork(camp)
    const n = f.nodes.find((n) => n.kind === 'stone')!
    const drops: string[] = []
    f.spill = (k) => drops.push(k)
    assert.ok(n)
    const s = new CombatSim({ ...opts, breakDeposit: (x, y, r) => f.resonate(x, y, r) })
    equip(s, 'tuningfork')
    s.player.x = n.x
    s.player.y = n.y
    s['stepAction'](press)
    assert.equal(s.relicCharge, camp ? 1 : 0)
    assert.equal(f.resonate(n.x, n.y, 0.1), undefined)
    assert.deepEqual(drops, camp ? [] : ['stone'])
    assert.equal(n.cooldown > 0, !camp)
  }
})
test('A tuning pulse without stone falls back to a foe in reach, then hits nearby foes only', () => {
  const s = new CombatSim(opts)
  equip(s, 'tuningfork')
  s['stepAction'](press)
  assert.equal(s.relicCharge, 1)
  s['stepAction'](idle)
  const foes = [2, 3, 7].map((x) => {
    s['spawnEnemy']('grunt', 2)
    return Object.assign(s['activeEnemies'].at(-1)!, { x, y: 0, health: 9000, maxHealth: 9000, attackTimer: 999 })
  })
  s['stepAction'](press)
  assert.equal(s.relicCharge, 0)
  assert.deepEqual(
    foes.map((e) => e.health < 9000),
    [true, true, false],
  )
})
test('A chest will never force a swap, even when only an unequipped action remains in the deck', () => {
  const s = new CombatSim(opts)
  equip(s, 'backtrace')
  const pool = s['deck']()
  s['deck'] = () => ({
    ...pool,
    passive: actionCards.filter((c) => c.id === 'flareguard'),
    powers: [],
    manuals: [],
    own: [],
  })
  s['openChest']({ x: 0, y: 0, phase: s.phase, grade: 1, source: 'champion', droppedAt: 0, worked: 0, openedAt: -1 })
  assert.equal(s.action, 'backtrace')
  assert.equal(s['cardLevel']('flareguard'), 0)
})
