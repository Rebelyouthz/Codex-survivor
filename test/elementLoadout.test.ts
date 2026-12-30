import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { weapons } from '../src/equipment.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression, type ItemKind } from '../src/progression.ts'
import { cardMetric } from '../src/presentation.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
type Part = 'wrap' | 'muzzle' | 'ember-rune' | 'frost-rune'

// Fit through the same sockets as the Forge and load the saved item again.
function equip(kind: ItemKind, parts: Part[] = [], extra?: CombatOptions) {
  const camp = new Progression({
    buildings: { forge: 4 }, workshop: { couplings: 40, sorties: 12 },
    hero: { level: 24, skills: ['keen', 'harness', 'shatterpoint'] }, blueprints: ['pistol', kind],
    inventory: { equipped: { ranged: 'g' }, items: [{ id: 'g', kind },
      ...parts.map((kind, i) => ({ id: 'm' + i, kind }))] },
  })
  for (const [i, part] of parts.entries()) {
    const id = 'm' + i
    assert.ok(part === 'wrap' || part === 'muzzle' ? camp.attachMod('g', part, id) : camp.socketRune('g', id))
  }
  const kit = heroKit(new Progression(JSON.parse(JSON.stringify(camp.state))))
  const s = new CombatSim({ ...kit, stage: 4, route: true, seed: 103, ...extra })
  s.step({ ...idle, swap: true })
  assert.equal(s.currentWeapon, weapons[kind])
  return s
}

const electric = (s: CombatSim) => s['deck']().passive.find(c => c.id === 'electric-shot')
function fire(s: CombatSim) {
  s.step({ ...idle, attack: true })
  const shot = s.projectiles.find(a => a.active && a.weapon === s.currentWeapon)
  assert.ok(shot)
  return shot
}

test('a rune, intrinsic heat or nonconducting ammunition cannot spend a draw on inert rounds', () => {
  for (const s of [equip('pistol', ['ember-rune']), equip('sun'), equip('frost'),
    equip('pistol', [], { weaponAmmo: { pistol: 'ice' } })]) {
    const element = s.attackElement
    assert.equal(fire(s).element, element)
    assert.equal(electric(s), undefined, s.currentWeapon)
    assert.match(s.fusionPool().ingredient('electric-shot').reason, /physical|electric/i)
  }
})

test('fixed fire stays fire with a frost rune, including the Shatterpoint check', () => {
  const s = equip('sun', ['frost-rune'])
  s.cardLevels.lightning = s['activePowerLevels'].lightning = 1
  assert.equal(fire(s).element, 'fire')
  assert.equal(s['synergyReady']('shatterpoint'), false)
  s.cardLevels.waterfall = s['activePowerLevels'].waterfall = 1
  assert.equal(s['synergyReady']('shatterpoint'), true)
})

test('ice and lightning across separate weapons count even when the sword is sheathed', () => {
  const s = equip('prism', [], { bladeElement: 'ice' })
  assert.equal(fire(s).element, 'electric')
  assert.equal(s['synergyReady']('shatterpoint'), true)
  const p = equip('pistol', ['frost-rune'], { weaponAmmo: { pistol: 'electric' } })
  assert.equal(fire(p).element, 'electric')
  assert.equal(p['synergyReady']('shatterpoint'), false)
  p.cardLevels['cold-front'] = 1
  assert.equal(p['synergyReady']('shatterpoint'), true)
})

test('round metrics promise jumps only on live arc carriers, while boosts still reach beams and rockets', () => {
  for (const kind of ['pistol', 'prism', 'storm', 'launcher'] as const) {
    const s = equip(kind)
    const raw = fire(equip(kind))
    const card = s['offer'](electric(s)!)
    const metric = cardMetric(card, {}, s)
    s['take'](card)
    const shot = fire(s)
    assert.equal(shot.element, 'electric')
    assert.ok(shot.damage > raw.damage, kind)
    assert.equal(shot.jumps, kind === 'pistol' ? 1 : 0)
    assert.equal(/jump/.test(metric), shot.jumps > 0, kind)
  }
})

test('reload perks wait for a magazine, and a cone or timed shell cannot use bullet penetration', () => {
  const discoveries = ['suture', 'cold-front'].map(id => ({ id, rarity: 'Rare' }))
  const s = new CombatSim({ profileLevel: 1, unlockedManuals: [], route: true, expedition: true, discoveries })
  const armed = equip('pistol', [], { discoveries })
  for (const { id } of discoveries) {
    assert.equal(armed.fusionPool().ingredient(id).reason, '')
    assert.match(s.fusionPool().ingredient(id).reason, /magazine/)
  }
  for (const gun of ['flame', 'censer', 'mortar'] as const) {
    const run = new CombatSim({ profileLevel: 20, starter: gun, unlockedManuals: [gun], route: true, expedition: true })
    assert.ok(run.loadout.includes(gun))
    assert.ok(run.fusionPool().ingredient('pierce').reason, gun)
  }
})

test('Stormspire keeps both +18% fittings after reload and both accelerate actual volleys', () => {
  function salvo(parts: Part[]) {
    const s = equip('storm', parts)
    const ticks: number[] = []
    for (let i = 0; i < 61; i++) {
      s.step({ ...idle, attack: true })
      if (s.events.some(e => e.type === 'attack')) ticks.push(i)
    }
    return { ticks, speed: s['bonuses'].storm!.speed }
  }
  const wrap = salvo(['wrap'])
  assert.deepEqual(salvo(['muzzle']), wrap)
  assert.equal(wrap.speed, 1.18)
  const both = salvo(['muzzle', 'wrap'])
  assert.ok(Math.abs(both.speed - 1.36) < 1e-8)
  assert.ok(both.ticks[3] < wrap.ticks[3])
})
