import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { lessons, perfectCast, spellCooldown, spellIds, spellTargets, type SpellId } from '../src/spells.ts'

const buildings = { hearth: 3, forge: 4, questboard: 3, observatory: 4 }
const prepared = { buildings, coins: 500, resources: { essence: 50 } }

test('a spell needs a built observatory and a paid lesson, even in a restored save', () => {
  const damaged = { workshop: { grimoire: { ranks: { fire: 88, ice: -2, electric: 0.9 }, bound: 'fire' } } }
  assert.deepEqual(new Progression({ buildings, ...damaged }).state.workshop.grimoire, { ranks: {} })
  const locked = new Progression({ ...prepared, buildings: {}, workshop: { grimoire: { ranks: { ice: 1 }, bound: 'ice' } } })
  assert.equal(locked.studySpell('ice', 0), false)
  assert.equal(heroKit(locked).spell, undefined)
  const poor = new Progression({ ...prepared, resources: { essence: 1 } })
  assert.equal(poor.studySpell('electric', 0), false)
  assert.equal(poor.state.coins, 500)
  assert.equal(poor.bindSpell('fire'), false)
  assert.equal(poor.studySpell('__proto__' as SpellId, 0), false)
})

test('learn and bind once, upgrade the selected skill only, switch for free, then unbind and reset', () => {
  const game = new Progression(prepared)
  assert.ok(game.studySpell('ice', 0))
  assert.equal(game.studySpell('ice', 0), false)
  assert.ok(game.studySpell('fire', 0))
  assert.ok(game.studySpell('ice', 1))
  assert.ok(game.studySpell('ice', 2))
  assert.equal(game.studySpell('ice', 3), false)
  const saved = new Progression(JSON.parse(JSON.stringify(game.state)))
  assert.deepEqual(heroKit(saved).spell, { id: 'fire', rank: 1 })
  assert.ok(saved.bindSpell('ice'))
  assert.deepEqual(heroKit(saved).spell, { id: 'ice', rank: 3 })
  assert.ok(saved.bindSpell())
  assert.equal(heroKit(saved).spell, undefined)
  assert.equal(saved.state.coins, 380)
  assert.equal(saved.state.resources.essence, 35)
  assert.ok(saved.bindSpell('ice'))
  saved.reset()
  assert.deepEqual(saved.state.workshop.grimoire, { ranks: {} })
})

test('single burn, nearest thorns and forked lightning have distinct ranges and respect cover', () => {
  const start = { x: 0, y: 0 }
  const foes = [1, 2, 4, 5, 6, 8, 10].map((x, id) => ({ x, id, y: 0, active: true, health: x * 10 }))
  const cast = (id: SpellId, rank: number) => spellTargets(id, rank, start, foes).map(h => h.enemy.x)
  assert.deepEqual(cast('fire', 1), [8])
  assert.deepEqual(cast('ice', 1), [1, 2])
  assert.deepEqual(cast('ice', 3), [1, 2, 4])
  assert.deepEqual(cast('electric', 3), [1, 2, 4, 5, 6])
  foes[0].active = false
  const hits = spellTargets('electric', 3, start, foes, (x, _, tx) => x < 5 && tx >= 5)
  assert.deepEqual(hits.map(h => h.enemy.x), [2, 4])
  assert.equal(hits[1].damage, lessons.electric.damage[2] * 0.89)
  assert.deepEqual(spellTargets('fire', 3, start, foes, () => true), [])
})

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function shooting(id: SpellId) {
  const s = new CombatSim({ primary: 'pistol', spell: { id, rank: 1 }, seed: 70 })
  s['spawnTimer'] = 999
  s.step({ ...idle, attack: true })
  s.step({ ...idle, reload: true })
  assert.ok(s.player.reloadTimer > 0)
  return s
}
const load = (s: CombatSim, perfect = false) => {
  for (let i = 0; i < 120 && s.player.reloadTimer; i++)
    s.step({ ...idle, reload: perfect && s.reloadPhase === 'gold' })
  assert.equal(s.player.reloadTimer, 0)
}
function place(s: CombatSim) {
  s['spawnEnemy']('brute', 2)
  const target = s.enemies.find(e => e.active && e.kind === 'brute')!
  Object.assign(target, { x: s.player.x, y: s.player.y + 3.5, health: 600, maxHealth: 600 })
  return target
}
test('real reloads cast once, apply the selected element and reward the gold band', () => {
  for (const id of spellIds) {
    const run = (perfect: boolean) => {
      const s = shooting(id)
      const target = place(s)
      load(s, perfect)
      assert.equal(target.statusElement, id)
      assert.equal(s.spellReady, false)
      assert.ok(s.events.some(e => e.type === 'power' && e.element === id))
      const harm = s.events.find(e => e.type === 'hit' && e.source === 'spell')!.power
      assert.ok(harm > 0)
      const readyAt = s.tick + 60 * spellCooldown
      s.step({ ...idle, attack: true })
      s.step({ ...idle, reload: true })
      assert.ok(s.player.reloadTimer > 0)
      load(s, perfect)
      assert.ok(!s.events.some(e => e.type === 'power'))
      s.tick = readyAt - 1
      assert.equal(s.spellReady, false)
      s.tick++
      assert.equal(s.spellReady, true)
      return harm
    }
    assert.ok(Math.abs(run(true) / run(false) - perfectCast) < 0.0001)
  }
})
test('swapping out mid-reload or finding no targets does not waste a cast', () => {
  const s = shooting('fire')
  load(s)
  assert.equal(s.spellReady, true)
  const other = shooting('electric')
  place(other)
  other.step({ ...idle, swap: true })
  assert.equal(other.spellReady, true)
  assert.equal(other.reloadSpell, undefined)
  assert.equal(other.player.reloadTimer, 0)
})
test('bound magic stays separate from every ammo type on reload and ignores gilded loot creatures', () => {
  for (const ammo of ['standard', 'dumdum', 'hollow', 'armor', 'electric', 'poison', 'fire', 'ice'] as const) {
    const s = new CombatSim({ primary: 'pistol', spell: { id: 'ice', rank: 2 }, seed: 70, weaponAmmo: { pistol: ammo } })
    s['spawnTimer'] = Infinity
    s.step({ ...idle, attack: true })
    s.step({ ...idle, reload: true })
    const before = s.player.reserve
    const target = place(s)
    load(s)
    assert.equal(s.player.reserve, before - 1)
    assert.equal(s.ammo, ammo)
    assert.equal(target.statusElement, 'ice')
    assert.ok(s.events.some(e => e.type === 'hit' && e.source === 'spell' && !e.round))
  }
  const bat = { x: 1, y: 1, active: true, health: 100, gilded: 200 }
  assert.deepEqual(spellTargets('fire', 3, { x: 0, y: 0 }, [bat]), [])
})
