import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, IMPLANTS } from '../src/progression.ts'
import { cyberStats, serial } from '../src/clinic.ts'
import { rewardsSince } from '../src/story.ts'
import { CombatSim } from '../src/combat.ts'
import { LivRig } from '../src/livRig.ts'

const buildings = { hearth: 3, ripperdoc: 3 }
const implants = Object.keys(IMPLANTS)
test('legacy implants retain their exact passive bonuses and reload as Epic I', () => {
  const p = new Progression({ hero: { implants } })
  const { ranks } = new Progression(p.state).state.clinic
  assert.equal(serial(ranks['titan-frame']!), 'Epic · Lv 1')
  assert.deepEqual(cyberStats(ranks), {
    health: 28,
    speed: 0.55,
    dash: 20,
    power: 10,
    rate: 15,
    relay: true,
    rebound: true,
  })
  assert.equal(new CombatSim({ implants: ranks }).player.maxHealth, 128)
})
test('clinic parts arrive before construction, with no second payout for repeat claims', () => {
  const p = new Progression({ buildings: { hearth: 3 }, coffer: { keys: 1, chests: [1] } })
  assert.equal(p.openChest(0, 0.5), true)
  assert.equal(p.state.clinic.wire, 2)
  assert.equal(p.openChest(0, 0.5), false)
  const before = p.state
  const result = { id: 'w1', stage: 1, outcome: 'victory' as const, xp: 0 }
  assert.equal(p.finishRun(result), true)
  assert.equal(p.finishRun(result), false)
  assert.equal(p.state.clinic.wire, 4)
  assert.equal(p.state.clinic.cores, 1)
  assert.deepEqual(
    rewardsSince(before, p.state)
      .filter((x) => ['wire', 'core'].includes(x.key))
      .map((x) => x.amount),
    [2, 1],
  )
  assert.equal(p.openChest(3, 0.5), true)
  assert.equal(p.state.clinic.cores, 2)
  assert.equal(p.state.clinic.wire, 9)
  assert.equal(p.refineImplant('neural-link'), false)
})
test('missing cores leave wire intact, ranks stop at Mythical IV and reset removes fitted circuits', () => {
  const p = new Progression({ buildings, resources: { scrap: 10, essence: 8 }, clinic: { wire: 103 } })
  const id = 'neural-link'
  assert.equal(p.installImplant(id), true)
  assert.equal(p.state.clinic.ranks[id], 1)
  for (let i = 1; i < 12; i++) assert.ok(p.refineImplant(id))
  const before = p.state
  assert.equal(p.refineImplant(id), false)
  assert.equal(p.state, before)
  const q = new Progression({ ...before, clinic: { ...before.clinic, cores: 3 } })
  for (let i = 12; i < 24; i++) assert.ok(q.refineImplant(id))
  assert.equal(q.refineImplant(id), false)
  assert.equal(serial(q.state.clinic.ranks[id]!), 'Mythical · Lv 4')
  assert.equal(q.state.clinic.cores, 0)
  q.reset()
  assert.deepEqual(q.state.clinic, { wire: 0, cores: 0, ranks: {} })
})
test('upgrading into a linked pair awards the link once and changes actual dodge and parry responses', () => {
  const p = new Progression({
    buildings,
    hero: { implants },
    clinic: { wire: 20, ranks: { 'neural-link': 9, 'titan-frame': 9, 'hydraulic-legs': 8, 'infrared-optics': 8 } },
  })
  for (const id of ['hydraulic-legs', 'infrared-optics'] as const) {
    const prev = p.state
    assert.ok(p.refineImplant(id))
    assert.equal(rewardsSince(prev, p.state).filter((x) => x.label.endsWith('linked')).length, 1)
    const now = p.state
    assert.ok(p.refineImplant(id))
    assert.equal(rewardsSince(now, p.state).length, 1)
  }
  const s = new CombatSim({ implants: p.state.clinic.ranks })
  s['dodgeWindow'] = 1
  s['evade']()
  assert.equal(s.charge, 3)
  s.player.guard = 0
  s['parry'](10)
  assert.equal(s.player.guard, 18)
  assert.equal(s['counterTimer'], 1.15)
})
test('a clinic preview can combine four implants in one reusable overlay without clothing', () => {
  const rig = new LivRig()
  const ranks = new Progression({ hero: { implants } }).state.clinic.ranks
  rig.dress({}, ranks)
  const fitted = rig.root.getObjectByName('Liv · fitted gear')
  assert.ok(fitted)
  rig.dress({}, { ...ranks })
  assert.equal(rig.root.getObjectByName('Liv · fitted gear'), fitted)
  rig.dress({})
  assert.equal(rig.root.getObjectByName('Liv · fitted gear'), undefined)
  rig.dispose()
})
test('clinic programs are a paid, reversible tradeoff after Uncommon, not a free implant', () => {
  const id = 'neural-link'
  const p = new Progression({ buildings, clinic: { wire: 9, cores: 1 }, resources: { scrap: 10, essence: 8 } })
  assert.ok(!p.switchProgram(id))
  assert.ok(p.installImplant(id))
  assert.ok(!p.switchProgram(id))
  for (let i = 1; i < 5; i++) assert.ok(p.refineImplant(id))
  assert.equal(p.state.clinic.wire, 1)
  assert.ok(!p.switchProgram(id))
  const q = new Progression({ ...p.state, clinic: { ...p.state.clinic, wire: 2 } })
  const before = q.state
  assert.ok(q.switchProgram(id))
  assert.ok(rewardsSince(before, q.state).some((r) => r.label.includes('Redline')))
  const saved = new Progression(q.state)
  const sim = new CombatSim({ implants: saved.state.clinic.ranks, programs: saved.state.workshop.activePrograms })
  assert.equal(sim.player.maxHealth, 90)
  assert.equal(saved.state.clinic.wire, 0)
  assert.equal(saved.state.clinic.cores, 0)
  assert.ok(saved.switchProgram(id))
  assert.deepEqual(saved.state.workshop.activePrograms, [])
  assert.ok(saved.switchProgram(id))
})
