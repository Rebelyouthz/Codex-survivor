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
