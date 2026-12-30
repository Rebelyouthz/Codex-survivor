import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { Progression } from '../src/progression.ts'
import { sites } from '../src/voyageSites.ts'
import { sectorRoad } from '../src/afterRoutes.ts'
import { chartSign, voyageAction } from '../src/afterworldChart.ts'
import { eliasObjective, fieldPins, sectorName, SurveyBook } from '../src/expeditionMap.ts'
import { journalText } from '../src/fieldJournal.ts'

function crossing(index: number, completed = index) {
  const pages = Array.from({ length: completed }, () => ({ signals: 3, trips: 1, kills: 310, level: 20, time: 572 }))
  const p = new Progression({ memories: ['a4-won'], campaign: { log: { pages, carrying: 0 } } })
  assert.ok(p.chooseVoyage(index < 4 ? 'soundings' : 'eclipse', 'sera'))
  const sim = new CombatSim({
    route: true,
    expedition: true,
    profileLevel: 8,
    stage: (index % 4) + 1,
    campaign: p.state.campaign,
    seed: 145,
  })
  assert.equal(sim.afterIndex, index)
  return { p, sim, f: new FieldWork(false, 1) }
}

function enter(sim: CombatSim, phase: number) {
  for (let i = 0; i < phase - 1; i++) {
    sim.objectives[i].complete = true
    sim.objectives[i + 3].complete = true
  }
  sim.phase = phase
  sim.sounding!.signals = phase - 1
}

test('charts, gate bearings and ship’s log agree in all 24 sectors without old campaign markers', () => {
  const labels = new Set<string>()
  for (const [index, site] of sites.entries()) {
    const { p, sim, f } = crossing(index)
    const pod = { x: 7, y: 1 }
    const route = sim.sounding!.route
    let arrival = { x: 0, y: 0 }
    for (const phase of [1, 2, 3]) {
      enter(sim, phase)
      const action = voyageAction(sim)!
      assert.equal(eliasObjective(p, sim, pod), undefined)
      const pins = fieldPins(sim, f, pod, pod)
      assert.equal(
        pins.some(a => a.type === 'echo' || a.type === 'rescue'),
        false,
      )
      const pin = pins.find(a => a.type === 'objective')!
      assert.equal(pin.anchor, sim.activeObjective)
      assert.equal(action.point, pin.anchor)
      assert.ok(pin.label.includes(action.title) && pin.label.includes(action.hint))
      assert.equal(sectorName(sim), site.places[phase - 1])
      const [from, seat, door] = sectorRoad(route, phase)
      assert.deepEqual(from, arrival)
      assert.deepEqual(seat, { x: pin.x, y: pin.y })
      const sign = chartSign(index, phase)
      const log = journalText('Quests', p, sim)
      assert.ok(log.includes(sign) && log.includes(sim.wardenName) && log.includes(action.hint))
      assert.doesNotMatch(log, /Elias|Echo Shard|Stonehenge|Ringbreaker|A second heartbeat/)
      labels.add(sign)
      if (phase < 3) {
        sim.objectives[phase - 1].complete = true
        const passage = fieldPins(sim, f).find(a => a.type === 'passage')!
        assert.deepEqual(door, { x: passage.x, y: passage.y })
        assert.match(voyageAction(sim)!.hint, /kills or \d+ s/)
        arrival = door
      } else assert.equal(door, undefined)
    }
  }
  assert.equal(labels.size, 24)
})

test('the receiver follows a moving signal, then switches to the open crossing', () => {
  const { p, sim, f } = crossing(0)
  const book = new SurveyBook()
  const objective = sim.activeObjective!
  const start = { x: objective.x, y: objective.y }
  for (let t = 0; t < 63; t++) sim.sounding!.tick(objective, start, t, 0)
  const moved = book.read(sim, f, p).pins.find(a => a.type === 'objective')!
  assert.equal(moved.anchor, objective)
  assert.notEqual(moved.x, start.x)
  assert.match(moved.label, /mark 2 of 3/)
  assert.match(journalText('Storyline', p, sim), /mark 2 of 3/)
  assert.deepEqual(sim.sounding!.route[0], start)
  objective.complete = true
  sim.kills = sim.passageGoal(sim.activeObjective!)
  assert.equal(voyageAction(sim)!.hint, 'Hold the crossing')
  assert.equal(book.read(sim, f, p).pins.find(a => a.type === 'passage')!.anchor, sim.activeObjective)
})

test('the vent explicitly asks the player to leave its ring', () => {
  const { p, sim } = crossing(1)
  enter(sim, 2)
  const valve = sim.activeObjective!
  for (let i = 0; i < 80; i++) sim.sounding!.tick(valve, valve, i, 0)
  assert.equal(voyageAction(sim)!.hint, 'Back away 3 m')
  assert.match(journalText('Quests', p, sim), /Back away 3 m/)
  sim.sounding!.tick(valve, { x: valve.x + 3, y: valve.y }, 81, 0)
  assert.equal(voyageAction(sim)!.hint, 'Return to seal it')
})

test('a pinned chest cannot conceal the Keeper or the last boarding step', () => {
  const { p, sim, f } = crossing(7)
  const book = new SurveyBook()
  enter(sim, 3)
  sim.dropChest(3, 5, 'champion', 1)
  const read = () => book.read(sim, f, p)
  book.follow(read().pins.find(a => a.type === 'chest')!)
  assert.equal(read().urgent, false)
  assert.equal(book.focus?.type, 'chest')
  sim.objectives[2].complete = true
  sim.sounding!.signals = 3
  assert.match(voyageAction(sim)!.hint, /kills or/)
  const e = sim.enemies[0]
  Object.assign(e, { kind: 'boss', active: true, health: 99, maxHealth: 110 })
  assert.equal(read().pins.find(a => a.type === 'boss')!.label, sim.wardenName)
  assert.equal(book.focus, undefined)
  assert.equal(voyageAction(sim)!.point, e)
  e.active = false
  sim.objectives[2] = sim.sounding!.beginBoarding()
  const chart = read()
  const board = chart.pins.find(a => a.type === 'objective')!
  assert.deepEqual(chart.pins, [board])
  assert.equal(chart.urgent, true)
  assert.equal(book.focus, undefined)
  assert.match(board.label, /Board Rescue Nine.*white step/)
  assert.equal(board.anchor, sim.activeObjective)
  assert.match(journalText('Quests', p, sim), /white step.*Keeper defeated/)
})

test('a replay keeps its local orders while the next unlocked destination remains visible', () => {
  const { p, sim } = crossing(0, 2)
  const log = journalText('Storyline', p, sim)
  assert.match(log, /Line up the stones.*Callanish.*Replay.*Brass compass.*Surtsey.*Next voyage/)
  assert.doesNotMatch(log, /Visby|Eclipse|Doggerland/)
  const camp = journalText('Quests', p, new CombatSim({ perimeter: true }))
  assert.match(camp, /Surtsey.*Free the towline/)
  assert.doesNotMatch(camp, /Visby|Eclipse|Doggerland/)
  assert.match(journalText('Storyline', crossing(7, 8).p), /The crew is home/)
})

test('Svalbard holds a lost cable, crosses both brakes and waits for a quiet radio lock at centre', () => {
  const { sim } = crossing(6)
  const shift = sim.sounding!
  const car = sim.activeObjective!
  const anchor = {x:car.x,y:car.y}
  let left = Infinity, right = -Infinity
  for (let t=0; t<80; t++) shift.tick(car, anchor, t, 0)
  const pause = car.progress
  assert.ok(pause < car.target*.3)
  for (let t=80; t<120; t++) shift.tick(car, anchor, t, 0)
  assert.equal(car.progress, pause)
  for (let t=120; t<480; t++) {
    left = Math.min(left,car.x-anchor.x)
    right = Math.max(right,car.x-anchor.x)
    shift.tick(car,car,t,0)
    assert.equal(car.y,anchor.y)
  }
  assert.ok(left < -2.44 && right > 2.44)
  assert.equal(shift.signals, 1)
  enter(sim,3)
  const dial = sim.activeObjective!
  const north = {x:dial.x,y:dial.y}
  for (let t=480; dial.progress < dial.target * 2/3 && t<790; t++) shift.tick(dial,dial,t,0)
  assert.ok(Math.abs(dial.x - north.x) < 1e-5)
  assert.match(voyageAction(sim)!.hint, /still.*north/)
  const waiting = dial.progress
  for (let t=790; t<830; t++) shift.tick(dial,{x:north.x+.05*(t%3+1),y:north.y},t,0)
  assert.equal(dial.progress,waiting)
  for (let t=830; t<960; t++) shift.tick(dial,north,t,0)
  assert.equal(shift.signals, 3)
})

test('three knocks then two replies, no duplicates on a repeated tick or an interrupted answer', () => {
  const { sim } = crossing(7)
  enter(sim,3)
  const o = sim.activeObjective!
  const beats = () => sim.events.filter(e=>e.type === 'telegraph').map(e=>e.power)
  function play(distance:number, count:number) {
    for(let i=0; i<count; i++) {
      sim.tick++
      sim.player.x=o.x+distance
      sim.player.y=o.y
      sim.interact()
      assert.equal(sim.interact(),false)
    }
  }
  play(0,200)
  assert.deepEqual(beats(),[1,2,3])
  assert.equal(o.progress,.6*o.target)
  assert.ok(sim.sounding!.steppingOut)
  assert.match(voyageAction(sim)!.hint,/Back away/)
  play(2.59,50)
  assert.equal(o.progress,.6*o.target)
  play(3,19)
  assert.deepEqual(beats(),[1,2,3,4])
  assert.match(voyageAction(sim)!.hint,/Stay out/)
  const before = o.progress
  play(0,65)
  assert.equal(o.progress,before)
  play(3,80)
  assert.deepEqual(beats(),[1,2,3,4,5])
  assert.equal(o.complete,true)
  assert.equal(sim.sounding!.steppingOut,false)
  assert.equal(sim.sounding!.signals,3)
  assert.equal(sim.sounding!.rescued,false)
})

test('pinned supplies wait for the full valve or reply, including the walk back, then resume', () => {
  for (const index of [1, 2, 6, 7]) {
    const { p, sim, f } = crossing(index)
    enter(sim, index === 7 ? 3 : 2)
    const book = new SurveyBook()
    const read = () => book.read(sim, f, p)
    const cache = read().pins.find(a => a.type === 'chest')!
    book.follow(cache)
    assert.equal(read().urgent, false)
    const goal = sim.activeObjective!
    const work = sim.sounding!
    const stand = (offset: number, ticks: number) => {
      sim.player.x = goal.x + offset
      sim.player.y = goal.y
      for (let t = 0; t < ticks && !goal.complete; t++) {
        sim.tick++
        sim.interact()
      }
    }
    stand(0, 100)
    assert.ok(work.steppingOut)
    assert.ok(read().urgent)
    assert.equal(book.focus, undefined)
    stand(3, 5)
    assert.ok(read().urgent)
    assert.match(voyageAction(sim)!.hint, index === 7 ? /Stay out/ : /Return/)
    stand(index === 7 ? 3 : 0, 110)
    assert.ok(goal.complete)
    assert.equal(read().urgent, false)
    assert.equal(read().pin?.anchor, cache.anchor)
  }
})

test('the next moving mark keeps the compass, a deliberate detour still works', () => {
  const { p, sim, f } = crossing(0)
  const book = new SurveyBook()
  const read = () => book.read(sim, f, p)
  book.follow(read().pins.find(a => a.type === 'chest')!)
  const goal = sim.activeObjective!
  for (let i = 0; i < 100; i++) {
    sim.player.x = goal.x
    sim.player.y = goal.y
    sim.tick++
    sim.interact()
    if (Math.hypot(goal.x - sim.player.x, goal.y - sim.player.y) > 4) break
  }
  assert.ok(Math.hypot(goal.x - sim.player.x, goal.y - sim.player.y) > 4)
  assert.ok(read().urgent)
  sim.player.x = goal.x + 8
  assert.equal(read().urgent, false)
  assert.equal(book.focus?.type, 'chest')
})
