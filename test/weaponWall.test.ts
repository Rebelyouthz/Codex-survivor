import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type Disciplines, type Mark, type Finish, type Training,
  mountedWeapon, recordPractice, restoreDisciplines, schoolStamp } from '../src/discipline.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'
import { lootIcon } from '../src/rewards.ts'

const receipt = (id: string, seal: Finish): RunResult => ({
  id, outcome: 'death', xp: 0, practice: { pistol: 1 }, seals: { pistol: seal }, stage: 1,
  activity: { seconds: 42, contact: true },
  run: { mode: 'map1', time: 42, kills: 0, score: 0, depth: 1, level: 8 },
})
const learned: Mark[] = ['grip','craft','sight','link','evolve','fuse']
const veteran = (seal?: Finish): Training => ({ practice: 460, learned: [...learned], ...(seal ? { seal } : {}) })
const buildings = { home: 4, forge: 4, hearth: 3, observatory: 4 }
const medals = (before: Progression['state'], after: Progression['state']) =>
  rewardsSince(before, after).filter(row => /^(silver|gilt)-/.test(row.key))

test('an evolution on a loss, then a completed fusion at the practice cap, issue one relief each', () => {
  const camp = new Progression({ buildings, disciplines: { weapons: { pistol: veteran() } } })
  let before = camp.state
  assert.ok(camp.finishRun(receipt('a', 1)))
  assert.deepEqual(mountedWeapon(camp.state.disciplines), { weapon: 'pistol', gilded: false })
  const silver = medals(before, camp.state)
  assert.equal(silver.length, 1)
  assert.equal(silver[0].key, 'silver-pistol')
  assert.match(silver[0].detail!, /Cabin wall/)
  assert.match(lootIcon(silver[0].key), /class="loot-icon"/)
  assert.notEqual(lootIcon(silver[0].key), lootIcon('gift'))
  assert.equal(camp.finishRun(receipt('a', 2)), false)
  assert.equal(camp.state.disciplines.weapons.pistol?.seal, 1)
  before = camp.state
  assert.ok(camp.finishRun(receipt('b', 2)))
  const gold = medals(before, camp.state)
  assert.deepEqual(mountedWeapon(camp.state.disciplines), { weapon: 'pistol', gilded: true })
  assert.equal(gold[0].key, 'gilt-pistol')
  assert.notEqual(lootIcon(gold[0].key), lootIcon(silver[0].key))
  before = camp.state
  assert.ok(camp.finishRun(receipt('c', 1)))
  assert.equal(medals(before, camp.state).length, 0)
  assert.ok(camp.trainWeapon({ weapon: 'pistol', change: 'fuse', expected: schoolStamp(camp.state.disciplines, 'pistol') }))
  const loaded = new Progression(JSON.parse(JSON.stringify(camp.state)))
  assert.deepEqual(mountedWeapon(loaded.state.disciplines), { weapon: 'pistol', gilded: true })
  assert.equal(loaded.state.disciplines.weapons.pistol?.learned.includes('fuse'), false)
})

test('no wall without a cabin, no locked relief or stale action and no automatic replacement of a chosen or empty display', () => {
  const disciplines = { mounted: 'pistol', weapons: { pistol: veteran(1), katana: veteran(2), smg: veteran() } }
  assert.equal(new Progression({ disciplines }).hangWeapon({ expected: 'pistol', weapon: 'katana' }), false)
  const camp = new Progression({ buildings, disciplines })
  assert.equal(camp.hangWeapon({ expected: 'pistol', weapon: 'smg' }), false)
  assert.equal(camp.hangWeapon({ expected: 'pistol', weapon: 'pistol' }), false)
  assert.ok(camp.hangWeapon({ expected: 'pistol', weapon: 'katana' }))
  assert.equal(camp.hangWeapon({ expected: 'pistol', weapon: null }), false)
  assert.ok(camp.finishRun(receipt('another',2)))
  assert.equal(camp.state.disciplines.mounted, 'katana')
  assert.ok(camp.hangWeapon({ expected: 'katana', weapon: null }))
  const reloaded = new Progression(camp.state)
  assert.ok(reloaded.finishRun({ ...receipt('smg',1), seals: { smg: 1 }, practice: { smg: 5 } }))
  assert.equal(reloaded.state.disciplines.weapons.smg?.seal, 1)
  assert.equal(mountedWeapon(reloaded.state.disciplines), undefined)
  assert.ok(reloaded.hangWeapon({ weapon: 'smg' }))
  assert.equal(mountedWeapon(reloaded.state.disciplines)?.weapon, 'smg')
})

test('bad tiers, mismatched deliveries and unlearned techniques cannot grant an engraving', () => {
  const book: Disciplines = { weapons: { pistol: veteran(), katana: { practice: 96, learned: ['grip','craft','evolve'] } } }
  recordPractice(book, { katana: 8 }, 4, { pistol: 2, katana: 2 })
  recordPractice(book, { pistol: 1, smg: 5 }, 6, { pistol: 9 as Finish, smg: 1 })
  assert.equal(book.weapons.pistol?.seal, undefined)
  assert.equal(book.weapons.katana?.seal, undefined)
  assert.equal(book.weapons.smg?.seal, undefined)
  assert.equal(book.mounted, undefined)
  const broken = restoreDisciplines({ weapons: {
    pistol: { practice: 70, learned: [], seal: 1 }, katana: { practice: 459, learned: [], seal: 2 },
    smg: { ...veteran(), seal: '2' }, intruder: { ...veteran(), seal: 2 },
  }, mounted: 'intruder' })
  assert.equal(broken.mounted, undefined)
  assert.equal(Object.values(broken.weapons).some(item => !!item.seal), false)
  assert.equal(lootIcon('silver-__proto__'), lootIcon('gift'))
})

test('rejected storage never advances the display, reward, run receipt or practice', () => {
  const camp = new Progression({ buildings, disciplines: { weapons: { pistol: veteran() } } },
    () => { throw new Error('quota') })
  const before = camp.state
  assert.throws(() => camp.finishRun(receipt('t', 2)), /quota/)
  assert.equal(camp.state, before)
})

test('the earliest valid seal hangs when one return brings several awards', () => {
  const weapons = { pistol: veteran(), katana: veteran(), smg: veteran() }
  const camp = new Progression({ buildings, disciplines: { weapons } })
  const before = camp.state
  // No contact for the SMG. The pistol evolved first, followed by the
  // blade, then the pistol improved to gold during the same expedition.
  const seals = { smg: 1, pistol: 1, katana: 1 } as const
  assert.ok(camp.finishRun({ ...receipt('double', 2),
    practice: { katana: 34, pistol: 80 }, seals: { ...seals, pistol: 2 } }))
  assert.deepEqual(mountedWeapon(camp.state.disciplines), { weapon: 'pistol', gilded: true })
  assert.equal(camp.state.disciplines.weapons.smg?.seal, undefined)
  assert.equal(camp.state.disciplines.weapons.katana?.seal, 1)
  const awards = medals(before, camp.state)
  assert.deepEqual(awards.filter(row => row.detail?.includes('On the Cabin wall')).map(row => row.key), ['gilt-pistol'])
  assert.equal(new Progression(camp.state).state.disciplines.mounted, 'pistol')
})
