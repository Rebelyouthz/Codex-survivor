import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { crewLessons, lessonKnown, taught } from '../src/crewLessons.ts'
import { carried, keepsakes, souvenirEffect } from '../src/voyage.ts'
import { rewardsSince } from '../src/story.ts'
import { cabinPatterns } from '../src/cabinPatterns.ts'
import { journalText } from '../src/fieldJournal.ts'

const receipt = (i: number, id = 'homecoming'): RunResult => ({
  id, souvenir: i, stage: 1, outcome: 'death', xp: 20,
  activity: { seconds: 145, contact: true }, fieldGoal: true, vein: true, relay: true,
  perfectDodges: 3, perfectReloads: 3, hunt: { headHits: 12 }, practice: { katana: 20, pistol: 12 },
  run: { mode: 'map1', kills: 150, time: 160, score: 951, level: 10, depth: 3 },
})
function home(i: number, learned = false) {
  const pages = Array.from({ length: 8 }, () => ({ time: 400, signals: 3, trips: 1, kills: 665, level: 17 }))
  const lessons = learned ? { [i]: { marks: Number(crewLessons[i][3]), taught: true as const } } : {}
  return { memories: ['a4-won'], unlockedStage: 4, buildings: { home: 4 }, campaign: { log: { pages, lessons, carrying: i } } }
}

test('every keepsake teaches a unique second use in the field and the player chooses which to pack', () => {
  for (let i = 0; i < 8; ++i) {
    let p = new Progression(home(i))
    const item = receipt(i)
    const first = p.state
    assert.equal(p.chooseLesson(i, true, i), false)
    assert.ok(p.finishRun(item))
    assert.ok(!p.finishRun(item))
    if (i === 7) {
      assert.equal(p.state.campaign.log!.lessons, undefined)
      assert.ok(p.finishRun({ ...item, id: 'win-1', outcome: 'victory' }))
    }
    assert.equal(lessonKnown(p.state.campaign, i), false)
    const before = p.state
    const training = rewardsSince(first, before)
    assert.ok(training.some(r => r.key === 'voyage-' + i && r.rarity === 'Rare'))
    assert.ok(!training.some(r => r.key.startsWith('crew-') || r.detail?.includes(cabinPatterns[i].name)))
    assert.equal(p.chooseCabinPattern(i), false)
    assert.ok(p.finishRun({ ...item, id: 'again', outcome: i === 7 ? 'victory' : 'death' }))
    const prizes = rewardsSince(before, p.state)
    const prize = prizes.find(r => r.key === 'crew-' + i)
    assert.equal(prize?.label, crewLessons[i][0])
    assert.equal(prize?.amount, 1)
    assert.ok(prize?.detail?.includes(crewLessons[i][1]))
    assert.ok(prize?.detail?.includes(cabinPatterns[i].name))
    assert.ok(!prizes.some(r => r.key === 'voyage-' + i))
    assert.ok(p.chooseCabinPattern(i))
    assert.equal(p.state.campaign.log?.carrying, i)
    assert.equal(lessonKnown(p.state.campaign, i), true)
    assert.equal(souvenirEffect(p.state.campaign, i), keepsakes[i][1])
    assert.equal(p.chooseLesson(i, true, (i + 1) % 8), false)
    assert.ok(p.chooseLesson(i, true, i))
    p = new Progression(JSON.parse(JSON.stringify(p.state)))
    assert.equal(carried(p.state.campaign), i)
    assert.equal(p.chooseLesson(i, true, i), false)
    assert.equal(souvenirEffect(p.state.campaign, i), crewLessons[i][1])
    assert.ok(p.keepSouvenir(i, i))
    assert.equal(carried(p.state.campaign), undefined)
    assert.ok(p.chooseLesson(i, false))
    assert.equal(souvenirEffect(p.state.campaign, i), keepsakes[i][1])
    assert.ok(lessonKnown(p.state.campaign, i))
  }
})

test('the case refuses stale, broken, idle and training-room credit, and a failed write cannot switch the slot', () => {
  const raw = home(5, true)
  raw.campaign.log.pages.length = 5
  const p = new Progression(raw)
  assert.equal(p.state.campaign.log?.lessons, undefined)
  assert.equal(p.chooseLesson(5, true), false)
  const newer = home(2, true)
  newer.campaign.log.lessons[2].marks = 900
  const clean = new Progression(newer)
  assert.ok(!taught(clean.state.campaign, 2))
  const item = receipt(2)
  assert.ok(clean.finishRun({ ...item, souvenir: 1 }))
  assert.ok(clean.finishRun({ ...item, id: 'quick', activity: undefined, run: { ...item.run!, mode: 'quick' } }))
  assert.ok(clean.finishRun({ ...item, id: 'no encounters', activity: { seconds: 40, contact: false },
    outcome: 'extract', run: { ...item.run!, kills: 0 } }))
  assert.equal(clean.state.campaign.log?.lessons, undefined)
  const fail = new Progression(home(4, true), () => { throw new Error('Rejected save') })
  const before = fail.state
  assert.throws(() => fail.chooseLesson(4, false, 4), /Rejected save/)
  assert.equal(fail.state, before)
})

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function sim(i: number, lesson = true) {
  const campaign = new Progression(home(i, lesson)).state.campaign
  return new CombatSim({ route: true, expedition: true, campaign, profileLevel: 20, primary: 'pistol', seed: 42 })
}
test('in actual campaigns a lesson replaces rather than stacks with the packed effect', () => {
  for (let i = 0; i < 8; ++i) {
    const s = sim(i)
    assert.equal(s.souvenir, i)
    assert.equal(s.crewLesson, i)
    assert.equal(s.keepsake, undefined)
    assert.equal(sim(i, false).keepsake, i)
    const campaign = new Progression(home(i, true)).state.campaign
    for (const options of [{ route: true, endless: true }, { route: true, trainingOpening: true }, { route: false }]) {
      const room = new CombatSim({ campaign, ...options })
      assert.equal(room.crewLesson, undefined)
      assert.equal(room.souvenir, undefined)
    }
  }
  assert.equal(sim(2).banishes, 4)
  assert.equal(sim(2, false).banishes, 2)
  assert.equal(sim(2).rerolls + 1, sim(2, false).rerolls)
  assert.equal(sim(1).arrivalHeal, 16)
  assert.equal(sim(1, false).arrivalHeal, 24)
})
test('Eilidh fills the special on crossing and Renzo only refunds a successful dodge', () => {
  const s = sim(0)
  s.objectives[0].complete = true
  const door = s.activeObjective!
  assert.equal(door.kind, 'passage')
  Object.assign(s.player, { x: door.x, y: door.y })
  s.kills = s.passageGoal(door)
  s.tick = 20
  door.progress = door.target - 1
  assert.ok(s.interact())
  assert.equal(s.charge, 12)
  for (const collide of [true, false]) {
    const run = sim(4)
    if (collide) run['spawnProjectile'](run.player.x + .45, run.player.y, .73, -1, 0, 9, 13, false, 'enemy', 'electric', .15, 3, 1)
    run.step({ ...idle, dash: true, dashX: 1, dashY: 0 })
    assert.equal(run.perfectDodges, Number(collide))
    assert.equal(run.player.dashCooldown === 0, collide)
  }
})
test('Cem draws only XP from seven metres on level up, Bo heals once and never over maximum', () => {
  const s = sim(1)
  s['spawnPickup'](s.player.x + 5, s.player.y, 'xp', 1)
  s['spawnPickup'](s.player.x + 5, s.player.y, 'coin', 1)
  s['spawnPickup'](s.player.x + 8, s.player.y, 'xp', 1)
  for (const p of s['activePickups']) p.landed = true
  assert.deepEqual(s['activePickups'].map(p => p.claimed), [false, false, false])
  s.xp = s.xpRequired
  s['openCards']()
  s['updatePickups']()
  assert.deepEqual(s['activePickups'].map(p => p.claimed), [true, false, false])
  assert.equal(s['lightPulse'], false)
  const b = sim(6)
  b.player.health = b.player.maxHealth - 5
  for (const gap of [2,0]) {
    b.xp = b.xpRequired
    b['openCards']()
    assert.equal(b.player.maxHealth - b.player.health, gap)
  }
})

function hit(s: CombatSim, kind: 'grunt' | 'boss', head = false, auto = false) {
  assert.ok(s['spawnEnemy'](kind, 2))
  const e = s['activeEnemies'].at(-1)!
  e.health = e.maxHealth = 1e5
  s['hit'](e, 10, 'pistol', 'physical', 1, 0, head ? 'head' : 'core', auto ? 'lightning' : 'pistol',
    auto ? { powerId: 'lightning' } : undefined)
  return [1e5 - e.health, e.slowed ?? 0]
}
test('Alva slows a surviving head target, never a body hit or a boss. Tove rewards only direct boss hits', () => {
  const s = sim(3)
  assert.equal(hit(s, 'grunt', true)[1], 75)
  assert.equal(hit(s, 'grunt')[1], 0)
  assert.equal(hit(s, 'boss', true)[1], 0)
  for (const kind of ['grunt', 'boss'] as const) {
    for (const auto of [true,false]) {
      const damage = hit(sim(7), kind, false, auto)[0]
      const base = hit(sim(7, false), kind, false, auto)[0]
      assert.ok(base > 0)
      assert.ok(Math.abs(damage / base - (kind === 'boss' && !auto ? 1.08 : 1)) < .0001)
    }
  }
})
test('Nura trades the heal for a four-second boost starting at the perfect reload, without changing weapon spread', () => {
  const s = sim(5)
  s.loadout.push('pistol')
  s['equip']('pistol')
  s.step({ ...idle, attack: true })
  s.step({ ...idle, reload: true })
  for (let i = 0; i < 120 && s.reloadPhase !== 'gold'; ++i) s.step(idle)
  assert.equal(s.reloadPhase, 'gold')
  s.player.health -= 10
  const hp = s.player.health
  s.step({ ...idle, reload: true })
  for (let i = 0; i < 90 && s.player.reloadTimer; ++i) s.step(idle)
  assert.equal(s.perfectReloads, 1)
  assert.equal(s.player.health, hp)
  assert.equal(s['steadyUntil'], 0)
  s.tick = s['nuraUntil'] - 1
  const boosted = hit(s, 'grunt')[0]
  s.tick++
  const normal = hit(s, 'grunt')[0]
  assert.ok(Math.abs(boosted / normal - 1.12) < .0001)
})

test('the voyage journal distinguishes the packed lesson from its original keepsake effect', () => {
  for (const [i, [name, effect]] of keepsakes.entries()) {
    const p = new Progression(home(i, true))
    assert.ok(p.chooseVoyage('eclipse', 'liv'))
    const run = new CombatSim({ route: true, expedition: true, campaign: p.state.campaign, stage: 1, seed: 145 })
    const lesson = crewLessons[i]
    const packed = () => journalText('Storyline', p, run)
    for (const text of [packed(), journalText('Storyline', p)]) {
      assert.ok(text.includes(name) && text.includes(lesson[0]) && text.includes(lesson[1]))
      assert.ok(!text.includes(effect))
    }
    assert.ok(p.chooseLesson(i, false, i))
    assert.ok(journalText('Storyline', p).includes(effect))
    assert.ok(packed().includes(lesson[1]) && !packed().includes(effect))
  }
})
