import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'
import { schoolIds } from '../src/discipline.ts'
import { weapons } from '../src/equipment.ts'
import { heroKit } from '../src/heroKit.ts'
import { weaponStats } from '../src/hideout.ts'
import { Progression } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const firing = { ...idle, attack: true }
type Gun = 'smg' | 'machinegun' | 'pistol'
type Part = 'svale-dot' | 'mork-drum' | 'magazine'

function fitted(kind: Gun, part: Part) {
  const camp = new Progression({
    buildings: { forge: 4 }, workshop: { couplings: 40, sorties: 12 },
    hero: { level: 24, skills: ['keen', 'harness', 'dash', 'rush'] }, blueprints: ['pistol', kind],
    inventory: { equipped: { ranged: 'g' }, items: [{ id: 'g', kind }, { id: 'f', kind: part }] },
  })
  assert.ok(camp.attachMod('g', part === 'svale-dot' ? 'sight' : 'magazine', 'f'))
  const saved = new Progression(JSON.parse(JSON.stringify(camp.state)))
  const items = saved.state.inventory.items
  const rows = weaponStats(items, items.find(i => i.id === 'g')!)
  const s = new CombatSim({ ...heroKit(saved), stage: 4, expedition: true, route: true, seed: 103 })
  s['spawnTimer'] = s['nextRift'] = Infinity
  s.urns.length = 0
  s.step({ ...idle, swap: true })
  assert.equal(s.currentWeapon, weapons[kind])
  return { s, bench: rows.find(r => r.label === 'Fire rate')!.value }
}

test('bare weapons match the stated interval over a shot or one complete sword chain', () => {
  for (const id of schoolIds) {
    const s = new CombatSim({ primary: id, seed: 103, profileLevel: 1 })
    s['spawnTimer'] = s['nextRift'] = Infinity
    s.urns.length = 0
    const ticks = Math.ceil(60 * WEAPON_SPECS[id].cadence - 1e-8)
    assert.equal(s['tabletWeapon'](id).rate, 60 / ticks, id)
    const shots: number[] = []
    const intervals = id === 'katana' ? 3 : 1
    for (let frame = 0; frame <= Math.max(99, intervals * ticks) && shots.length <= intervals; frame++) {
      s.step(firing)
      if (s.events.some(e => e.type === 'attack' && e.weapon === id)) shots.push(frame)
    }
    assert.equal(shots[intervals] - shots[0], ticks * intervals, id)
  }
})

for (const [kind, part, base, factor, capacity] of [
  ['smg', 'svale-dot', 6, 1.05, 24], ['smg', 'magazine', 6, 1.06, 30],
  ['pistol', 'svale-dot', 12, 1.05, 12], ['machinegun', 'mork-drum', 5, 0.92, 47],
] as const) test(kind + ' with ' + part + ' keeps the advertised rate through the full magazine', () => {
  const { s, bench } = fitted(kind, part)
  const ticks: number[] = []
  let reload = -1
  for (let frame = 0; frame < 500 && ticks.length < capacity + 2; frame++) {
    s.step(firing)
    if (s.events.some(e => e.type === 'attack')) ticks.push(frame)
    if (s.player.reloadTimer && reload < 0) reload = frame
  }
  assert.equal(s.player.maxMagazine, capacity)
  assert.equal(ticks.length, capacity + 2)
  const expected = (count: number) => count ? Math.ceil(count * base / factor - 1e-8) : 0
  for (let i = 0; i < capacity; i++) assert.equal(ticks[i], expected(i))
  assert.equal(reload, expected(capacity))
  const id = s.currentWeapon
  assert.equal(ticks[capacity] - reload, Math.ceil(WEAPON_SPECS[id].reload * 60 - 1e-8))
  assert.equal(ticks[capacity + 1] - ticks[capacity], expected(capacity + 1) - expected(capacity))
  const rate = 60 * factor / base
  assert.ok(Math.abs(s['tabletWeapon'](id).rate - rate) < 1e-8)
  assert.equal(bench, rate.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' /s')
})

test('card time, quick swaps and idle ticks cannot bank a burst or lend a fraction to the blade', () => {
  for (const mode of ['held', 'swapped', 'paused', 'idle']) {
    const { s } = fitted('pistol', 'svale-dot')
    const ticks: number[] = []
    for (let i = 0; i < 80; i++) {
      if (mode === 'paused' && i === 4) {
        const before = s['weaponTick']
        s.status = 'cards'
        for (let j = 0; j < 120; j++) s.step(firing)
        assert.equal(s['weaponTick'], before)
        s.status = 'active'
      }
      const swap = mode === 'swapped' && (i === 1 || i === 3)
      s.step({ ...idle, attack: mode !== 'idle' || i === 0 || i >= 30, swap })
      for (const e of s.events) if (e.type === 'attack') {
        assert.equal(e.weapon, 'pistol')
        ticks.push(i)
      }
    }
    assert.equal(s['cadenceDebt'].katana, undefined)
    assert.deepEqual(ticks, mode === 'idle' ? [0, 30, 41, 53, 64, 76] : [0, 12, 23, 35, 46, 58, 69])
  }
})

test('dash still shortens the current recovery, Rush never accelerates following rounds', () => {
  const { s } = fitted('pistol', 'svale-dot')
  const ticks: number[] = []
  for (let i = 0; i < 80; i++) {
    s.step({ ...firing, dash: i === 2, dashX: 1, moveX: i === 2 ? 1 : 0 })
    if (i === 2) {
      assert.ok(s.player.invulnerable > 0 && s['tailwind'] > s.tick)
      assert.equal(s['attackTimer'], 0.075)
    }
    if (s.events.some(e => e.type === 'attack')) ticks.push(i)
  }
  assert.deepEqual(ticks, [0, 7, 18, 30, 41, 53, 64, 75])
})

test('the first Grip Wrap reports the same increase as the two visible katana totals', () => {
  const camp = new Progression({
    inventory: { equipped: { melee: 'blade' }, items: [
      { id: 'blade', kind: 'katana', level: 1, tier: 1, rarity: 'Rare', mods: { wrap: 'silk' } },
      { id: 'silk', kind: 'wrap', level: 1, tier: 0, rarity: 'Common' },
    ] },
  })
  const { items } = camp.state.inventory
  const blade = items.find(i=>i.id==='blade')!
  const damage = weaponStats(items, blade)[0]
  assert.ok(damage.change > 0)
  assert.equal(damage.delta, '+' + +(Number(damage.value) - Number(damage.from)).toFixed(1))
  assert.equal(weaponStats(items, blade, blade)[0].delta, '')
})
