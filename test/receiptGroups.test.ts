import assert from 'node:assert/strict'
import test from 'node:test'
import { Progression } from '../src/progression.ts'
import { playReceipt, receiptBeat, receiptSections, rewardCount, rewardFace } from '../src/rewards.ts'
import { rewardsSince } from '../src/story.ts'

test('large returns keep every physical item, but show one quantity per exact find in order', () => {
  const p = new Progression()
  const before = p.state
  const optic = { kind: 'optic', rarity: 'Rare' } as const
  assert.ok(p.finishRun({ id:'pack', outcome:'extract', xp:0, spoils:{
    coins: 13241, couplings:0,
    finds: [optic, { ...optic, rarity:'Legendary' }, ...Array.from({ length:191 }, () => optic)],
    eggs: Array.from({ length:8 }, () => ({ species:'sparkwing' as const, grade:5 })),
  } }, () => 0))
  const saved = JSON.stringify(p.state)
  const rows = rewardsSince(before, p.state)
  assert.equal(JSON.stringify(p.state), saved)
  const restored = new Progression(JSON.parse(saved)).state
  assert.equal(restored.inventory.items.length - before.inventory.items.length, 193)
  assert.equal(restored.pets.length - before.pets.length, 8)
  const goods = rows.filter(r => ['coins','optic','egg-sparkwing'].includes(r.key))
  assert.deepEqual(goods.map(row => [row.key, row.amount]), [
    ['coins',13241], ['optic',192], ['optic',1], ['egg-sparkwing',8],
  ])
  assert.equal(rewardCount(goods), 202)
  const faces = goods.map(rewardFace)
  assert.equal(faces[0].amount, '+13,241')
  assert.equal(faces[1].amount, '+192')
  assert.equal(faces[1].stamp, 'Rare · Lv 1')
  assert.equal(faces[2].stamp, 'Legendary · Lv 1')
  assert.match(faces[3].stamp, /^Mythical · Fierce · Swift$/)
  assert.equal(faces[3].amount, '+8')
})

test('tier, rank, sockets, attachments and hatchery traits distinguish visually similar drops', () => {
  const p = new Progression()
  const state = structuredClone(p.state)
  const pistol = { kind:'pistol', rarity:'Rare', tier:1, level:1, mods:{} } as const
  state.inventory.items.push(
    { ...pistol, id:'one' }, { ...pistol, id:'two', tier:2 }, { ...pistol, id:'three', level:2 },
    { ...pistol, id:'four', socket:0 }, { ...pistol, id:'five', socket:null },
    { ...pistol, id:'six', mods:{ sight:'optic' } }, { ...pistol, id:'optic', kind:'optic', level:3 },
    { ...pistol, id:'seven' },
  )
  const egg = { species:'grim', stage:'egg', assignment:'home', rarity:'Rare', level:1, xp:0 } as const
  state.pets.push(
    { ...egg, id:'a', traits:['swift'] }, { ...egg, id:'b', traits:['keen'] },
    { ...egg, id:'c', traits:['swift'] }, { ...egg, id:'d', rarity:'Epic', traits:['swift'] },
  )
  const rows = rewardsSince(p.state, state)
  const gear = rows.filter(row => row.key === 'pistol')
  assert.deepEqual(gear.map(row => row.amount), [2,1,1,1,1,1])
  assert.equal(gear[5].detail, 'Rare Reflex Sight Lv 3')
  assert.equal(new Set(gear.map(row => rewardFace(row).stamp + row.detail)).size, 6)
  const eggs = rows.filter(row => row.key === 'egg-grim')
  assert.deepEqual(eggs.map(row => rewardFace(row).stamp), ['Rare · Swift','Rare · Keen','Epic · Swift'])
  assert.deepEqual(eggs.map(row => row.amount), [2,1,1])
})

test('a sole mastery gain says +3 once, splits retain their individual points', () => {
  const p = new Progression()
  const state = structuredClone(p.state)
  state.disciplines.weapons.pistol = { practice:72, learned:[] }
  const row = rewardsSince(p.state, state).find(r => r.key === 'school-point')!
  assert.equal(rewardFace(row).amount, '+3')
  assert.match(row.detail!, /Warden Pistol 72\/152$/)
})

test('each distinct award has its own impact with a bounded speed and no timer backlog', t => {
  t.mock.timers.enable({ apis:['setTimeout'] })
  for (const n of [1,2,3,6,9,10,21,34,200]) {
    const seen: number[] = []
    const effects: string[] = []
    const skip = playReceipt(n, (step, start, end) => {
      effects.push(step)
      if (step !== 'finish') assert.equal(end, start + 1)
      if (step === 'store') for (let i = start; i < end; i++) seen.push(i)
    })
    assert.equal(receiptBeat(1),880)
    assert.ok(receiptBeat(n) <= 880 && receiptBeat(n) >= 293)
    t.mock.timers.tick(5000)
    // An unusually slow frame may only advance one phase.
    assert.deepEqual(effects,['drop','slam'])
    for (let i=0;i<4*n;i++) t.mock.timers.tick(880)
    assert.equal(effects.at(-1), 'finish')
    assert.deepEqual(seen, Array.from({ length:n }, (_, i) => i))
    assert.equal(effects.length, n * 4 + 1)
    skip()
  }
  let calls = 0, finished = 0
  const skip = playReceipt(200, step => step === 'finish' ? finished++ : calls++)
  t.mock.timers.tick(2410)
  const before = calls
  skip()
  skip()
  t.mock.timers.runAll()
  assert.equal(calls, before)
  assert.equal(finished, 1)
})

test('long hauls split real copies by destination, with their actual rolled stats and traits', () => {
  const p = new Progression({ buildings:{hearth:3, stash:3, hatchery:3} })
  const before = p.state
  const after = structuredClone(before)
  const base = { rarity:'Epic', tier:1, level:1, mods:{} } as const
  after.inventory.items.push(
    { ...base, id:'sleeves-1', kind:'night-mantle' },
    { ...base, id:'sleeves-2', kind:'night-mantle' },
    { ...base, id:'sleeves-3', kind:'night-mantle', level:6 },
    { ...base, id:'spare', kind:'mork-iris' },
    { ...base, id:'cold', kind:'frost-rune' },
  )
  after.pets.push({ id:'n', species:'sparkwing', stage:'egg', assignment:'home', rarity:'Rare', level:1, xp:0, traits:['keen'] })
  const haul = rewardsSince(before, after)
  const gear = haul.filter(r => r.section === 'Gear')
  assert.equal(gear.length, 2)
  assert.match(gear[0].guide!, /Nightglass/)
  assert.notEqual(gear[0].guide, gear[1].guide)
  assert.match(haul.find(r => r.key === 'mork-iris')!.guide!, /Sight .*9% hit power/)
  assert.match(haul.find(r => r.section === 'Pets')!.guide!, /Arc .*Hatch for 1 essence/)
  assert.deepEqual(receiptSections(haul), [])
  const gains = Array.from({ length: 5 }, (_, i) => ({ key:'coins', label:'Gold', amount:1000 + i }))
  const rows = [...gains,...haul]
  assert.deepEqual(receiptSections(rows), [['All',11],['Gains',5],['Gear',3],['Mods',2],['Pets',1]])
  assert.deepEqual(receiptSections([...gains,...gains]), [])
})
