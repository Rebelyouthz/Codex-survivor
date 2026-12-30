import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import { giftWorth } from '../src/giftWorth.ts'
import { stayOf } from '../src/haul.ts'
import { heroKit } from '../src/heroKit.ts'
import { BUILDINGS, MOST_PETS, Progression, type RunResult } from '../src/progression.ts'
import type { Egg } from '../src/spoils.ts'
import { rewardsSince } from '../src/story.ts'

const pen = (n: number) => ({
  stats: { deaths: 4 }, buildings: { hatchery: BUILDINGS.hatchery.phases.length },
  pets: Array.from({ length: n }, (_, i) => ({ id: 'pet-' + i, species: 'grim' })),
})
const report = (eggs: Egg[], id: string, outcome: RunResult['outcome'] = 'death'): RunResult => ({
  outcome, id, xp: 0, spoils: { coins: 0, couplings: 0, finds: [], eggs },
})
function chests(camp: Progression, burst = false) {
  const s = new CombatSim({ ...heroKit(camp), stage: 1, route: true, seed: 101 })
  const previews: string[] = []
  for (let i = 0; i < 4; i++) {
    s.dropChest(2, 0, 'king', 5, burst && i === 3 ? 'burst' : 'sealed')
    const chest = s.chests.at(-1)!
    s['openChest'](chest)
    s['openChest'](chest)
    const gift = s.haul?.gifts.find(g => g.egg)
    if (gift) {
      assert.equal(stayOf(gift), 'keep')
      previews.push(giftWorth(gift, s, {}))
    }
    s.closeHaul()
  }
  return { s, previews }
}

test('two opened field eggs reserve one last place, with a single receipt even on death', () => {
  const camp = new Progression(pen(23))
  const before = camp.state
  const { s, previews } = chests(camp)
  assert.deepEqual(s.spoils.eggs, [{ species: 'knucker', grade: 4 }, { species: 'grim', grade: 5 }])
  const open = chests(new Progression(pen(0)))
  assert.deepEqual(s.spoils, open.s.spoils, 'the room check does not move the loot stream')
  assert.equal(previews[0], open.previews[0])
  assert.match(previews[1], /\+6\b.*essence/i)
  assert.equal(camp.state, before)
  const receipt: RunResult = { outcome: 'death', xp: 0, id: 'two-eggs', spoils: s.spoils }
  assert.ok(camp.finishRun(receipt))
  const reload = new Progression(JSON.parse(JSON.stringify(camp.state)))
  const after = reload.state
  assert.equal(after.pets.length, MOST_PETS)
  assert.equal(after.pets.at(-1)?.species, 'knucker')
  assert.equal(after.pets.at(-1)?.rarity, 'Legendary')
  const rows = rewardsSince(before, after)
  assert.deepEqual(rows.filter(r => r.key.startsWith('egg-')).map(r => r.key), ['egg-knucker'])
  assert.deepEqual(rows.filter(r => r.key === 'essence').map(r => r.amount), [6])
  assert.equal(reload.finishRun(receipt), false)
  assert.equal(reload.state, after)
})

test('an impact-opened chest signals an exchange and both grades pay exactly once', () => {
  const camp = new Progression(pen(MOST_PETS))
  const { s, previews } = chests(camp, true)
  assert.match(previews[0], /\+5\b.*essence/i)
  assert.match(s.events.find(e => e.source === 'cache')!.message!, /pen full.*\+6 essence/i)
  assert.ok(camp.finishRun({ outcome: 'extract', xp: 0, id: 'impact', spoils: s.spoils }))
  assert.equal(camp.state.resources.essence, 11)
})

test('all six field grades convert only after validation, including a grandfathered overfull pen', () => {
  for (const n of [24, 25]) {
    const camp = new Progression(pen(n))
    const eggs: Egg[] = [null as never, { species: 'fake' as never, grade: 5 },
      ...[-1, 0.5, 6, 40, 0, 1, 2, 3, 4, 5].map(grade => ({ species: 'grim' as const, grade }))]
    const before = camp.state
    assert.ok(camp.finishRun(report(eggs, 'all-six', 'victory'), () => { throw Error('no trait roll for surplus') }))
    const reload = new Progression(camp.state)
    assert.equal(reload.state.resources.essence - before.resources.essence, 21)
    assert.deepEqual(reload.state.pets, before.pets)
    assert.equal(reload.finishRun(report(eggs, 'all-six', 'victory')), false)
  }
})

test('the real pen at settlement decides and a failed save grants nothing until retry', () => {
  let deny = true
  const camp = new Progression(pen(24), () => { if (deny) throw Error('stale tab') })
  const before = camp.state
  const receipt = report([{ species: 'grim', grade: 2 }], 'retry')
  assert.throws(() => camp.finishRun(receipt), /stale tab/)
  assert.equal(camp.state, before)
  deny = false
  assert.ok(camp.finishRun(receipt))
  assert.equal(camp.state.resources.essence, 3)
  assert.equal(camp.findEgg('grim'), false)
  assert.equal(camp.state.resources.essence, 3)
  const other = new Progression({ ...pen(24), pets: pen(24).pets.map(p => ({ ...p, stage: 'juvenile' })) })
  const { s } = chests(other)
  assert.ok(other.mergePets('pet-0'))
  assert.ok(other.finishRun({ id: 'room-open', outcome: 'extract', xp: 0, spoils: s.spoils }))
  assert.equal(other.state.pets.length, 24)
  assert.equal(other.state.resources.essence, 0)
  assert.deepEqual(other.state.pets.slice(-2).map(p => p.rarity), ['Legendary', 'Mythical'])
})
