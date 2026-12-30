import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../src/cardAccess.ts'
import { WEAPON_SPECS } from '../src/combat.ts'
import {
  changeSchool, thresholds, schoolPoints, schoolStamp, schoolIds, schools, recordPractice, availablePoints,
  restoreDisciplines, type Disciplines, type Mark, type StudyOrder,
} from '../src/discipline.ts'
import { heroKit } from '../src/heroKit.ts'
import { fusionNames } from '../src/pathAtlas.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'

const receipt = (id: string, marks: number): RunResult => ({
  id, outcome: 'death', xp: 0, practice: { pistol: marks }, stage: 1,
  activity: { seconds: 40, contact: true },
  run: { mode: 'map1', time: 40, kills: 0, score: 0, depth: 1, level: 1 },
})
const village = { buildings: { hearth: 3, forge: 4, observatory: 4 } }
const order = (book: Disciplines, change: StudyOrder['change']): StudyOrder =>
  ({ weapon: 'pistol', expected: schoolStamp(book, 'pistol'), change })
const routes: Mark[][] = [
  ['grip', 'craft', 'sight', 'link', 'evolve', 'fuse'],
  ['sight', 'strike', 'grip', 'link', 'evolve', 'fuse'],
]

test('every weapon family has two attainable trees, a unique automatic partner and a real second effect', () => {
  assert.deepEqual(new Set(schoolIds), new Set(Object.keys(WEAPON_SPECS)))
  assert.equal(new Set(schoolIds.map(id => schools[id].partner)).size, schoolIds.length)
  assert.equal(new Set(schoolIds.map(id => schools[id].name)).size, schoolIds.length)
  for (const id of schoolIds) {
    const plan = schools[id]
    assert.equal(catalogue.get(id)?.kind, 'manual', id)
    assert.equal(catalogue.get(plan.partner)?.kind, 'power', id)
    assert.ok(fusionNames[plan.partner] && fusionNames[id])
    assert.notEqual(plan.effect, plan.union)
    assert.equal(new Set([plan.grip, plan.craft, plan.sight, plan.strike]).size, 4)
    for (const route of routes) {
      const row = { practice: 460, learned: [] as Mark[] }, book = { weapons: { [id]: row } }
      for (const change of route) assert.ok(changeSchool(book, { weapon: id, change, expected: schoolStamp(book, id) }), id)
      assert.equal(availablePoints(row), 0)
      assert.deepEqual(restoreDisciplines(book), book)
    }
  }
})

test('practice is banked on defeat even without a kill, never twice and never from an idle or mixed receipt', () => {
  const camp = new Progression()
  const before = camp.state
  assert.ok(camp.finishRun(receipt('a', 6)))
  assert.equal(camp.finishRun(receipt('a', 80)), false)
  const now = camp.state
  assert.equal(availablePoints(now.disciplines.weapons.pistol), 1)
  const reward = rewardsSince(before, now).find(row => row.key === 'school-point')!
  assert.ok(reward.detail?.includes('Warden Pistol 6/28'))
  assert.equal(reward.amount, 1)
  assert.equal(camp.trainWeapon(order(now.disciplines,'sight')), false)
  assert.ok(camp.finishRun({ ...receipt('b', 60), activity: { seconds: 0, contact: false } }))
  assert.ok(camp.finishRun({ outcome: 'death', xp: 0, practice: { pistol: 80 } }))
  assert.equal(camp.finishRun({ ...receipt('c', 72), stage: 2 }), false)
  assert.equal(new Progression(camp.state).state.disciplines.weapons.pistol?.practice, 6)
})

test('the Forge spends only a matching receipt, saves a focus and allows only safe free refunds', () => {
  const camp = new Progression(village)
  for (let i = 0; i < 6; i++) assert.ok(camp.finishRun(receipt('trip' + i, 80)))
  const book = () => camp.state.disciplines
  assert.equal(book().weapons.pistol?.practice, 460)
  const change = (mark: StudyOrder['change']) => camp.trainWeapon(order(book(), mark))
  assert.equal(change('fuse'), false)
  const first = order(book(), 'grip')
  for (const mark of routes[0]) assert.ok(change(mark), mark)
  assert.ok(change('focus'))
  assert.equal(camp.trainWeapon(first), false)
  assert.equal(change('craft'), false)
  assert.equal(change('link'), false)
  assert.equal(change('strike'), false)
  const saved = new Progression(JSON.parse(JSON.stringify(camp.state)))
  assert.equal(heroKit(saved).disciplines.focus, 'pistol')
  assert.ok(camp.setFusion('lightning'))
  assert.equal(book().focus, undefined)
  assert.ok(change('focus'))
  assert.equal(camp.state.workshop.fusion, undefined)
  assert.ok(change('fuse'))
  assert.ok(change('link'))
  assert.equal(book().focus, undefined)
  assert.ok(change('strike'))
  assert.ok(change('craft'))
  assert.equal(availablePoints(book().weapons.pistol), 2)
  assert.ok(change('link') && change('fuse'))
  assert.equal(availablePoints(book().weapons.pistol), 0)
})

test('old saves keep all their other data, impossible paths and orphan pins never grant an effect', () => {
  const empty = { weapons: {} }
  assert.deepEqual(new Progression(village).state.disciplines, empty)
  for (const invalid of [['grip','grip'], ['craft'], ['sight','fuse'], ['grip','sight'], ['no']]) {
    const book = restoreDisciplines({ weapons: { pistol: { practice: 6, learned: invalid } }, focus: 'pistol' })
    assert.deepEqual(book, { weapons: { pistol: { practice: 6, learned: [] } } })
  }
  assert.deepEqual(restoreDisciplines({ weapons: { rocket: { practice: -1 }, constructor: {}, pistol: { practice: NaN } } }), empty)
  const book: Disciplines = { weapons: {} }
  recordPractice(book, { pistol: Infinity, katana: -1, rifle: 1.5 }, 200)
  recordPractice(book, { katana: 30 }, NaN)
  assert.deepEqual(book, empty)
  recordPractice(book, { pistol: 80, katana: 80 }, 0)
  assert.equal(book.weapons.pistol?.practice, 2)
  for (const [i,n] of thresholds.entries()) {
    assert.equal(schoolPoints(n - 1), i)
    assert.equal(schoolPoints(n), i + 1)
  }
})
