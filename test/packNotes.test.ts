import { planLines } from '../src/travelSlip.ts'
import { unisons } from '../src/mastery.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { tableStamp } from '../src/breakfast.ts'
import { crewLessons, taught } from '../src/crewLessons.ts'
import { schoolIds, schoolStamp } from '../src/discipline.ts'
import { heroKit } from '../src/heroKit.ts'
import { rooms, homeBonus } from '../src/homestead.ts'
import { weapons } from '../src/manualLoadout.ts'
import { currentPack, packLimit, packStamp, pegCount, type PackOrder, type Peg } from '../src/packNotes.ts'
import { BUILDINGS, CHALLENGES, Progression } from '../src/progression.ts'
import { carried } from '../src/voyage.ts'

const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b]) => [id, b.phases.length]))
const ranks = { oven:4, garden:4, loft:4, beacon:4 }
const campaign = {
  voyage: 'eclipse', log: {
    pages: crewLessons.map(() => ({ trips:1, time:309, signals:3, kills:230, level:16 })),
    lessons: Object.fromEntries(crewLessons.map((l,i) => [i,{marks:l[3]}])), carrying: 0,
  },
}
const inventory = (id = 'pistol') => ({
  items: [{ id:'m', kind:id, level:1, tier:1, mods:{} }], equipped: { ranged:'m' },
})
const stock = {
  buildings, campaign, version: 2, veteranControls: false, inventory:inventory(),
  memories:['a4-won'], workshop:{sorties:25}, homestead:{ active:'loft', ranks, nights:20, table:{marks:[2,17,0,9,24,0]} },
  hero:{ skills:['harness','keen'] }, blueprints:Object.keys(weapons),
  vault:schoolIds.map(id => ({ id, rarity:'Common' })),
  ledger:{claimed:CHALLENGES.filter(goal => goal.prize.kind === 'arm').map(goal => goal.id)},
  disciplines:{weapons:Object.fromEntries(schoolIds.map(id => [id, { practice:72, learned:['grip','link'] }]))},
}
const use = (p:Progression, action:PackOrder['action'], peg:Peg = 0, expected=packStamp(p.state)) =>
  p.packNote({ action, peg, expected })
const reload = (p:Progression) => new Progression(JSON.parse(JSON.stringify(p.state)))

test('the first, second and fourth different rooms add a peg, never unfinished rooms', () => {
  for (let n = 0; n <= 4; ++n) {
    const ranks = Object.fromEntries(rooms.map((room,i) => [room,Number(i<n)]))
    const p = new Progression({...stock,homestead:{nights:4,ranks,active:'oven'}})
    const capacity = [0,1,2,2,3][n]
    assert.equal(pegCount(p.state.homestead), capacity)
    assert.equal(use(p,'save',capacity as Peg), false)
    assert.equal(use(p,'save'), n > 0)
    if (n) assert.equal(use(p,'save',1), false)
  }
  const p = new Progression()
  assert.equal(use(p,'save'),false)
  assert.equal(p.state.homestead.pegs, undefined)
})

test('one trip can recall a plate, a trained gift, opener and school without spending a single provision', () => {
  let p = new Progression(stock)
  assert.ok(p.serve({choice:0,expected:tableStamp(p.state.homestead)}))
  assert.ok(p.chooseLesson(0,true,0))
  assert.ok(p.chooseOpener('pistol'))
  assert.ok(p.trainWeapon({weapon:'pistol',change:'focus',expected:schoolStamp(p.state.disciplines,'pistol')}))
  const a = currentPack(p.state)
  const bonus = homeBonus(p.state)
  assert.deepEqual(a,{home:0,souvenir:0,lesson:true,opener:'pistol',school:'pistol'})
  assert.ok(use(p,'save'))
  assert.ok(p.furnish({kind:'use',room:'garden',rank:4,active:'loft',breakfast:0}))
  assert.ok(p.chooseLesson(0,false,0))
  assert.ok(p.keepSouvenir(0,0))
  assert.ok(p.chooseOpener(null,'pistol'))
  assert.ok(p.setFusion('lightning'))
  const b = currentPack(p.state)
  assert.deepEqual(b,{home:'garden',pair:'lightning'})
  assert.ok(use(p,'save',1))
  p = reload(p)
  assert.deepEqual(currentPack(p.state),b)
  const before = p.state
  assert.ok(use(p,'use'))
  assert.deepEqual(currentPack(p.state),a)
  assert.deepEqual(homeBonus(p.state),bonus)
  assert.ok(taught(p.state.campaign,0))
  assert.equal(carried(p.state.campaign),0)
  assert.deepEqual(p.state.homestead.ranks,before.homestead.ranks)
  assert.deepEqual(p.state.inventory,before.inventory)
  assert.deepEqual(p.state.resources,before.resources)
  assert.deepEqual(p.state.workshop.packed,before.workshop.packed)
  assert.deepEqual(p.state.disciplines.weapons,before.disciplines.weapons)
  assert.deepEqual(p.state.homestead.table?.marks,before.homestead.table?.marks)
  p = reload(p)
  assert.ok(use(p,'use',1))
  assert.deepEqual(currentPack(p.state),b)
  assert.equal(homeBonus(p.state).health,0)
  assert.equal(p.state.homestead.table?.choice,undefined)
  assert.equal(carried(p.state.campaign),undefined)
  assert.deepEqual(reload(p).state.homestead.pegs,{0:a,1:b})
})

test('all 39 saved school openers return to a live level-two hand after one Apply', () => {
  for (const id of schoolIds) {
    let p = new Progression(stock)
    assert.ok(p.chooseOpener(id),id)
    assert.ok(p.trainWeapon({weapon:id, change:'focus', expected:schoolStamp(p.state.disciplines,id)}))
    assert.ok(use(p,'save'), id)
    assert.ok(p.setFusion('lightning'))
    assert.ok(p.chooseOpener(null,id))
    p = reload(p)
    assert.ok(use(p,'use'),id)
    const sim = new CombatSim({...heroKit(p), seed:101, expedition:true, route:true, stage:1})
    sim.level = 2
    sim['drawCards']()
    assert.ok(sim.cardChoices.some(card => card.id === id), id)
    assert.equal(p.state.disciplines.focus,id)
    assert.equal(p.state.workshop.fusion,undefined)
  }
})

test('a refund or a full holster pauses the saved plan and never applies half of it', () => {
  let p = new Progression(stock)
  const pin = (change: 'link'|'focus') =>
    p.trainWeapon({weapon:'pistol',change,expected:schoolStamp(p.state.disciplines,'pistol')})
  assert.ok(p.chooseOpener('pistol') && pin('focus') && use(p,'save'))
  assert.ok(pin('link'))
  assert.ok(p.keepSouvenir(6,0))
  assert.ok(p.setFusion('lodestar'))
  p = reload(p)
  const note = p.state.homestead.pegs![0]!
  assert.match(packLimit(p.state,note),/Synergy/)
  const before = p.state
  assert.ok(!use(p,'use'))
  assert.equal(p.state,before)
  assert.ok(pin('link'))
  p = new Progression({...p.state,inventory:inventory('smg')})
  assert.match(packLimit(p.state,note),/Equip/)
  assert.ok(!use(p,'use'))
  assert.equal(carried(p.state.campaign),6)
  assert.equal(p.state.workshop.fusion,'lodestar')
  assert.ok(use(p,'clear'))
  assert.equal(reload(p).state.homestead.pegs,undefined)
})

test('old, malformed and unearned notes never inject an opener, lesson, project or pin', () => {
  const values = [null, [], {home:'__proto__'}, {home:'constructor'}, {home:6}, {home:'0'},
    {home:1, lesson:true}, {home:'garden',opener:'constructor'}, {home:'oven',souvenir:8},
    {home:'beacon', pair:'lodestar',school:'pistol'}, {home:0, souvenir:0, lesson:1},
    {home:0, school:'constructor'}, {home:0, pair:'sunbee'}]
  for (const note of values) {
    const p = new Progression({...stock,homestead:{...stock.homestead,pegs:{0:note,3:{home:0}}}})
    assert.equal(p.state.homestead.pegs,undefined,JSON.stringify(note))
    assert.deepEqual(currentPack(p.state),{home:'loft',souvenir:0})
  }
  const p = new Progression({buildings:{hearth:3,home:4},workshop:{sorties:10},homestead:{
    active:'loft',nights:4,ranks:{loft:1,beacon:1,garden:1,oven:1},
    pegs:{0:{home:'loft',souvenir:0},1:{home:'loft',school:'pistol'},2:{home:2,pair:'lightning'}},
  }})
  assert.equal(p.state.homestead.pegs,undefined)
  assert.ok(!use(p,'use'))
})

test('stale buttons and rejected writes preserve the previous choices, and reset clears every peg', () => {
  let writes = 0, reject = false
  const p = new Progression(stock, () => {
    if (reject) throw new Error('test write refused')
    ++writes
  })
  const stale = packStamp(p.state)
  assert.ok(use(p,'save'))
  assert.ok(p.chooseOpener('harpoon'))
  const before = p.state
  for (const action of ['use','clear','save'] as const) assert.equal(use(p,action,0,stale),false)
  reject = true
  for (const action of ['use','clear','save'] as const) assert.throws(()=>use(p,action),/refused/)
  assert.equal(writes,2)
  assert.equal(p.state,before)
  assert.equal(p.state.disciplines.opener,'harpoon')
  reject = false
  assert.ok(use(p,'save',1))
  assert.ok(use(p,'use',0))
  assert.equal(p.state.disciplines.opener,undefined)
  assert.ok(p.reset())
  assert.equal(p.state.homestead.pegs,undefined)
  assert.equal(currentPack(p.state),undefined)
})

test('the travel slip names each of the 39 disciplines and each classic pairing', () => {
  const { state } = new Progression(stock)
  const check = (line: string[] | undefined) => {
    assert.equal(line?.length, 2)
    for (const text of line!) {
      assert.ok(text && !/undefined|null/.test(text), String(text))
    }
  }
  for (const school of schoolIds) {
    const lines = planLines(state, { home: 'garden', opener: school, school })
    check(lines[2])
    check(lines[3])
  }
  for (const [pair] of unisons) check(planLines(state, {home:'oven', pair})[3])
})

test('an earned Blade pairing without Moon Edge cannot bypass the card unlock', () => {
  const p = new Progression({...stock,hero:{skills:[]}})
  assert.ok(p.trainWeapon({weapon:'katana', change:'focus', expected:schoolStamp(p.state.disciplines,'katana')}))
  assert.match(packLimit(p.state,currentPack(p.state)!), /Moon Edge/)
  assert.equal(use(p,'save'), false)
  assert.equal(p.chooseOpener('katana'),false)
})
