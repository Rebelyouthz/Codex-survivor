import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS, type CardChoice, type WeaponId, type SurvivorPowerId } from '../src/combat.ts'
import { forms, sharedLimit, validAllocation } from '../src/forms.ts'

const chosen = { form: true, force: 0, tempo: 0 }
const shot = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: true }
function card(id: string, rank = 4): CardChoice {
  return {
    id,
    title: id,
    rarity: 'Rare',
    description: '',
    nextLevel: rank,
    level: rank - 1,
    kind: id in WEAPON_SPECS ? 'manual' : 'power',
  }
}
function target(s: CombatSim, x: number, y: number) {
  s['spawnEnemy']('grunt', 4)
  const foe = s['activeEnemies'].at(-1)!
  Object.assign(foe, { x, y, health: 5000, maxHealth: 5000, attackTimer: 999 })
  return foe
}
function power(id: SurvivorPowerId) {
  const sim = new CombatSim({ seed: 17, expedition: true, autoPowers: { [id]: 4 } })
  sim['allocations'][id] = { ...chosen }
  sim['nextPowerTick'][id] = 0
  return sim
}
function weapon(primary: WeaponId) {
  const sim = new CombatSim({ primary, seed: 4 })
  sim['allocations'][primary] = { ...chosen }
  return sim
}
test('all attack forms are reachable through valid repeat choices, isolated and reversible', () => {
  const expected = [...Object.keys(WEAPON_SPECS), ...Object.keys(new CombatSim().powerLevels)]
  assert.deepEqual(Object.keys(forms).sort(), expected.sort())
  assert.equal(new Set(Object.values(forms).map((f) => f.title)).size, expected.length)
  for (const id of Object.keys(forms)) {
    const sim = new CombatSim({ seed: 5 })
    sim.status = 'cards'
    sim.cardChoices = [card(id, 2)]
    const paths = sim.optionsFor(sim.cardChoices[0]!, true)
    assert.ok(paths.length >= 5, id)
    assert.ok(!sim.chooseCard(id, 'focus', chosen))
    assert.ok(sim.chooseCard(id, 'focus', { form: false, force: 1, tempo: 0 }))
    for (const n of [3, 4, 5]) {
      const offer = card(id, n)
      sim.status = 'cards'
      sim.cardChoices = [offer]
      const extra = sim.optionsFor(offer, true).find((p) => !sim.optionsFor(offer).some((o) => o.id === p.id))
      const path = extra ?? sim.optionsFor(offer)[0]!
      assert.ok(sim.chooseCard(id, path.id, n === 4 ? chosen : { form: false, force: 0, tempo: Math.floor(n / 2) }), id)
      assert.equal(sim.hasForm(id), n === 4)
    }
    const draft = sim.allocation(id)
    draft.form = true
    assert.ok(!sim.hasForm(id))
  }
  for (const tempo of [-1, 0.5, NaN, Infinity, 3]) assert.ok(!validAllocation({ ...chosen, tempo }, 8))
})
test('overlap budget is per cast, per body and generation', () => {
  const charge = sharedLimit(105)
  const e = { id: 1, generation: 1 }
  assert.deepEqual([charge(e, 62), charge(e, 62), charge(e, 62)], [62, 43, 0])
  e.generation++
  assert.equal(charge(e, 62), 62)
})
test('three meteor warnings match three delayed impacts, with a single centre damage budget', () => {
  const s = power('meteor')
  const e = target(s, 4, 0)
  const casts: number[][] = [],
    impacts: number[][] = []
  const hp = e.health
  for (let tick = 0; tick <= 32; tick++) {
    s.tick = tick
    s.events.length = 0
    s['updatePowers']()
    for (const ev of s.events)
      if (ev.type === 'power' && ev.powerId === 'meteor') {
        const cast = ev.powerPhase === 'cast'
        ;(cast ? casts : impacts).push([tick - (cast ? 0 : 19), ev.x, ev.y, ev.power])
      }
  }
  assert.deepEqual(
    casts.map((c) => c[0]),
    [0, 6, 12],
  )
  assert.deepEqual(casts, impacts)
  assert.ok(hp - e.health > 0 && hp - e.health <= 1.05 * (53 + 34) * s['damageScale'] + 0.01)
})
test('sweep hits front and rear once, with a deliberate side gap', () => {
  const s = power('scythe')
  const front = target(s, 1, 0),
    rear = target(s, -2, 0),
    side = target(s, 0, 2)
  for (let i = 0; i < 24; i++) {
    s.tick = i
    s['updatePowers']()
  }
  assert.ok(front.health < 5000)
  assert.equal(front.health, rear.health)
  assert.equal(side.health, 5000)
})
test('the sixth burst costs one round and the next burst goes wide', () => {
  const s = weapon('smg')
  const start = s.player.magazine
  for (let i = 1; i <= 12; i++) {
    s['attackTimer'] = 0
    const n = s['activeProjectiles'].length
    s['attack']()
    assert.equal(s['activeProjectiles'].length - n, i % 6 ? 1 : 3)
    assert.equal(s.player.magazine, start - i)
  }
})
test('wedge trades three pellets for a single piercing slug', () => {
  const s = weapon('shotgun')
  s['attack']()
  const shots = s['activeProjectiles']
  assert.equal(shots.length, WEAPON_SPECS.shotgun.pellets - 2)
  assert.equal(shots[0]!.damage, 3 * shots[1]!.damage)
  assert.equal(shots[0]!.hitsRemaining, 1 + shots[1]!.hitsRemaining)
})
test('a full SMG magazine retains a fractional speed upgrade', () => {
  const s = weapon('smg')
  s['pathRanks'].smg = { rapid: 1 }
  const when: number[] = []
  for (let i = 0; i < 150; i++) {
    const n = s.player.magazine
    s.step(shot)
    if (s.player.magazine < n) when.push(i)
  }
  assert.equal(when.length, 24)
  assert.equal(when.at(-1), Math.ceil((23 * 6) / 1.08))
})
test('forms remain finite across live contact, cooldowns and projectile reuse', () => {
  for (const key of Object.keys(forms)) {
    const manual = key in WEAPON_SPECS
    const s = manual ? weapon(key as WeaponId) : power(key as SurvivorPowerId)
    for (let i = 0; i < 9; i++) target(s, 1.8 + i * 0.55, ((i % 3) - 1) * 0.52)
    for (let frame = 0; frame < 355; frame++) {
      s.step({ ...shot, attack: manual, moveY: Math.sin(frame * 0.02), aimY: Math.cos(frame * 0.07) * 0.3 })
      if (s.status !== 'active') break
    }
    for (const e of s['activeEnemies']) assert.ok(Number.isFinite(e.health + e.x + e.y), key)
    for (const p of s['activeProjectiles']) assert.ok(Number.isFinite(p.x + p.y + p.damage + p.life), key)
    assert.equal(s['activeProjectiles'].length + s['projectileFree'].length, s.projectiles.length, key)
  }
})

test('conductor can extend the chain by exactly four distinct targets', () => {
  const s = power('lightning')
  for (let rank = 2; rank <= 6; rank++) {
    s.cardChoices = [card('lightning', rank)]
    s.status = 'cards'
    assert.equal(s.chooseCard('lightning', 'signature'), rank <= 5)
  }
  assert.equal(s.pathRank('lightning', 'signature'), 4)
  s.status = 'active'
  for (let i = 1; i <= 12; i++) target(s, i, 0)
  s['updatePowers']()
  assert.equal(s['activeEnemies'].filter((e) => e.health < 5000).length, 9)
})
test('a passage cancels pending stones and their warnings', () => {
  const s = power('meteor')
  target(s, 3, 0)
  s['updatePowers']()
  s['clearForms']()
  s.events.length = 0
  for (let i = 1; i < 45; i++) {
    s.tick = i
    s['updatePowers']()
  }
  assert.ok(!s.events.some((ev) => ev.powerId === 'meteor'))
})
test('a burst produces exactly four explosions and never an extra centre charge', () => {
  const s = weapon('rocket')
  s['attack']()
  const main = s['activeProjectiles'][0]!
  s['explode'](main, 2, 0)
  const bursts = s.events.filter((e) => e.type === 'explosion')
  assert.equal(bursts.length, 4)
  for (const ev of bursts) assert.ok(Math.hypot(ev.x - 2, ev.y) > 0.1)
})
test('the shield gap stops one ordinary projectile and leaves a boss volley intact', () => {
  const s = power('aura')
  s['haloPulse'] = 2
  s.player.aimX = 1
  s.player.aimY = 0
  for (const boss of [false, false, true])
    s['spawnProjectile'](1, 0, 1, -1, 0, 1, 1, false, 'enemy', 'physical', 0.18, 2, 1, boss)
  s['updatePowers']()
  assert.equal(s['activeProjectiles'].length, 2)
  assert.ok(s['activeProjectiles'].some((p) => p.bossVolley))
})
