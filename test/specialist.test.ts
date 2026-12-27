import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { compareGear } from '../src/gearComparison.ts'
import { heroKit } from '../src/heroKit.ts'
import { specialistFit } from '../src/equipment.ts'
import { trialFit } from '../src/partsBoard.ts'
import { Progression, type Skill } from '../src/progression.ts'

const training: Skill[] = ['sling', 'piercer', 'fragment', 'headhunter', 'critical', 'supercrit', 'redline', 'megacrit']
const profile = (skills = training) => new Progression({
  hero: { skills },
  buildings: { forge: 4 },
  workshop: { couplings: 10 },
  inventory: { items: [
    { id: 'gun', kind: 'pistol', mods: { sight: 'lens', magazine: 'mag', barrel: 'tube', muzzle: 'cap' } },
    { id: 'lens', kind: 'lind-scope' },
    { id: 'mag', kind: 'lind-stack' },
    { id: 'tube', kind: 'lind-flute' },
    { id: 'cap', kind: 'muzzle' },
    { id: 'spare', kind: 'svale-dot' },
    { id: 'bare', kind: 'pistol', rarity: 'Rare' },
  ], equipped: { ranged: 'gun' } },
})

test('specialist follows a complete manufacturer set and its skills through fitting, previews and saved games', () => {
  const game = profile()
  const items = game.state.inventory.items
  const gun = items[0]
  assert.equal(specialistFit(items, gun, training)?.maker, 'Lind')
  assert.equal(heroKit(game).bonuses.pistol?.specialist, true)
  const swap = compareGear(game, 'bare')!
  assert.match(swap.notes.join(' '), /Lose Specialist/)
  const trial = trialFit(items, gun, 'svale-dot', items[5])!
  assert.equal(specialistFit(trial.pool, trial.next, training)?.active, false)
  assert.equal(heroKit(game).bonuses.pistol?.specialist, true)
  assert.ok(game.attachMod('gun', 'sight', 'spare'))
  assert.ok(!heroKit(new Progression(game.state)).bonuses.pistol?.specialist)
  assert.ok(game.attachMod('gun', 'sight', 'lens'))
  assert.equal(heroKit(new Progression(game.state)).bonuses.pistol?.specialist, true)
  assert.ok(game.attachMod('gun', 'muzzle'))
  assert.ok(!heroKit(game).bonuses.pistol?.specialist)
  for (const skill of ['critical', 'headhunter'])
    assert.ok(!heroKit(profile(training.filter(s => s !== skill))).bonuses.pistol?.specialist)
})

test('the set respects each gun’s actual rails and rejects invalid parts and non-bullet weapons', () => {
  const items = profile().state.inventory.items
  const gun = items[0]
  const mods = { sight: 'lens', barrel: 'tube', muzzle: 'cap' }
  assert.ok(specialistFit(items, { ...gun, kind: 'revolver', mods }, training)?.active)
  assert.ok(!specialistFit(items, { ...gun, mods }, training)?.active)
  assert.ok(!specialistFit(items, { ...gun, mods: { ...gun.mods, magazine: 'lens' } }, training)?.active)
  assert.equal(specialistFit(items, { ...gun, kind: 'launcher', mods }, training), undefined)
})

test('central specialist shots use the existing critical clock, multipliers and Redline cadence', () => {
  function strike(prior: number, criticals: number, combo: number, offset = 0, gun: 'pistol' | 'rifle' = 'pistol') {
    const sim = new CombatSim({ seed: 46, primary: 'rifle', skills: training, bonuses: heroKit(profile()).bonuses })
    sim['spawnEnemy']('grunt', 6, 0)
    const target = sim['activeEnemies'].at(-1)!
    Object.assign(target, { x: 1.6, y: offset * target.radius, health: 900, maxHealth: 900 })
    sim['cleanHits'] = prior
    sim['criticals'] = criticals
    sim.combo = combo
    sim['fireFriendly'](0, 100, gun, 'physical')
    for (let i = 0; i < 8; i++) sim['updateProjectiles']()
    const hit = sim.events.find(e => e.type === 'hit')!
    return [hit.zone, hit.message, Math.round(hit.power)]
  }
  assert.deepEqual(strike(6, 0, 11), ['core', undefined, 100])
  assert.deepEqual(strike(7, 0, 11), ['head', 'Critical', 183])
  assert.deepEqual(strike(7, 1, 0), ['head', 'Super critical', 244])
  assert.deepEqual(strike(5, 3, 12), ['head', 'Mega critical', 366])
  assert.deepEqual(strike(7, 0, 0, 0.95), ['arm', 'Critical', 150])
  assert.deepEqual(strike(7, 0, 0, 0, 'rifle'), ['core', 'Critical', 150])
})
