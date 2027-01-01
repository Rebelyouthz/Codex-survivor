import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, type Building, type RunResult } from '../src/progression.ts'
import { sites } from '../src/homecoming.ts'
import { FieldWork, campGoal, isResource, buildAdvice } from '../src/field.ts'
import { campSections } from '../src/directory.ts'

function report(id: string, outcome: RunResult['outcome'] = 'death'): RunResult {
  return { id, outcome, xp: 12, stage: 1, activity: { seconds: 46, contact: true },
    run: { time: 52, kills: 12, score: 100, depth: 1, level: 2, mode: 'map1' } }
}

function home(game: Progression, expected: Building[]) {
  const field = new FieldWork(true, 0, game.state.depleted)
  const p = { x: 0, y: 0 }
  let steps = 0
  for (const id of expected) {
    const { now, future } = campSections(game)
    assert.equal(future.length, 0)
    assert.ok(now.every(h => h.state === 'open' || h.site === id))
    assert.equal(game.nextDuty, id)
    while (!game.buildInfo(id).completed) {
      assert.ok(++steps < 95)
      const task = campGoal(game, field, p)
      const n = task.node!
      assert.equal(task.project, id, task.title)
      assert.ok(n && field.canWork(n, game), task.title)
      if (isResource(n)) {
        const before = game.state.depleted.length
        for (let work = 0; work < 70 && game.state.depleted.length === before; work++) {
          field.update(.35)
          field.work(n, n, .35, game)
        }
        assert.equal(game.state.depleted.length, before + 1)
      } else {
        assert.equal(buildAdvice(game, id).state, 'next')
        assert.equal(game.build(id), true)
      }
      assert.equal(new Progression(game.state).nextDuty, id, 'reload ' + id)
    }
    assert.equal(campGoal(game, field, p).node?.kind, id)
    assert.equal(game.commission(id), false)
    assert.equal(game.visitStation(id), true)
    assert.equal(game.nextDuty, id, 'looking is not using ' + id)
    if (id === 'hearth') assert.ok(game.claimQuest('hearth'))
    else if (id === 'home') assert.ok(game.learnSkill('keen'))
    else assert.ok(game.commission(id, .12))
    assert.equal(game.commission(id), false)
    assert.notEqual(game.nextDuty, id)
    assert.equal(new Progression(game.state).nextDuty, game.nextDuty)
  }
  assert.equal(game.nextDuty, undefined)
  assert.equal(campGoal(game, field, p).chapter, 'NEXT EXPEDITION')
}

test('build, learn, leave, repeat · nine usable houses across eight returns with no drops', () => {
  const game = new Progression()
  game.findBlade()
  assert.equal(game.nextDuty, undefined)
  for (let trip = 1; trip <= 8; trip++) {
    const r = report('trip' + trip)
    assert.ok(game.finishRun(r))
    const batch = trip === 1 ? sites.slice(0, 2) : [sites[trip]]
    home(game, batch)
    assert.equal(game.finishRun(r), false)
    assert.equal(game.nextDuty, undefined)
    if (trip < 8) assert.equal(game.build(sites[trip + 1]), false)
  }
  assert.equal(game.state.workshop.chapter, 5)
  assert.equal(game.state.workshop.calibrated, true)
  assert.equal(game.state.pets[0]?.stage, 'juvenile')
  assert.equal(game.state.research.length, 1)
  assert.equal(game.state.clinic.wire, 3)
})

test('an early victory funds four sequential sites, no earlier unlock, including after reload', () => {
  let game = new Progression()
  game.findBlade()
  assert.ok(game.finishRun(report('early', 'victory')))
  game = new Progression(game.state)
  assert.equal(game.state.workshop.homecoming?.through, 4)
  assert.equal(game.build('forge'), false)
  assert.ok(game.build('hearth'))
  assert.ok(!game.build('home'))
  home(game, sites.slice(0, 4))
  assert.equal(game.build('questboard'), false)
})

test('the last available deposit must be gathered before the crew covers a building-only shortage', () => {
  const game = new Progression()
  game.finishRun(report('low'))
  game.build('hearth')
  assert.equal(game.build('hearth'), false)
  const field = new FieldWork(true, 0, game.state.depleted)
  const spent = field.nodes.filter(isResource).map(n => [n.kind,n.x,n.y].join(':'))
  const poor = new Progression({ ...game.state, depleted: spent, resources: { stone: 1 } })
  assert.equal(poor.buildInfo('hearth').aid.stone, 2)
  assert.ok(poor.build('hearth'))
  assert.equal(poor.state.resources.stone, 0)
  assert.ok(poor.build('hearth'))
  assert.equal(poor.state.resources.wood, 0)
  assert.equal(poor.nextDuty, 'hearth')
  assert.equal(poor.build('home'), false)
})

test('short contact does not farm the next room, an empty extract cannot start the rebuilding arc', () => {
  const game = new Progression()
  game.findBlade()
  const idle = report('idle', 'extract')
  idle.activity = { seconds: 0, contact: false }
  idle.run!.kills = 0
  assert.ok(game.finishRun(idle))
  assert.equal(game.nextDuty, undefined)
  const camp = new FieldWork(true)
  camp.revealPlots(game)
  const goal = campGoal(game, camp, { x: 0, y: 0 })
  assert.equal(goal.chapter, 'NEXT EXPEDITION')
  assert.equal(goal.node, undefined)
  assert.equal(goal.project, undefined)
  game.finishRun(report('first'))
  home(game, sites.slice(0, 2))
  const short = report('short')
  short.run!.kills = 0
  short.activity!.seconds = 3
  game.finishRun(short)
  assert.equal(game.nextDuty, undefined)
  assert.ok(game.finishRun(report('next')))
  assert.equal(game.nextDuty, 'stash')
})

test('only the current foundation and finished buildings have markers, even after reopening an old partial camp', () => {
  const camp = new FieldWork(true)
  const game = new Progression({ workshop: { sorties: 1 }, buildings: { hearth: 1 }, completedRuns: ['prior'] })
  const markers = () => camp.nodes.filter(n => !isResource(n)).map(n => n.kind)
  const tree = camp.nodes.find(n => n.kind === 'wood')!
  assert.ok(camp.revealPlots(game))
  assert.deepEqual(markers(), ['hearth'])
  game.gather('wood', 4)
  game.gather('stone', 4)
  assert.ok(game.build('hearth') && game.build('hearth'))
  assert.ok(!camp.revealPlots(game))
  assert.ok(game.claimQuest('hearth'))
  assert.ok(camp.revealPlots(game))
  assert.deepEqual(markers().sort(), ['hearth', 'home'])
  assert.equal(camp.nodes.find(n => n.kind === 'wood'), tree)
})

test('rejected saving does not consume a first use or release the gate', () => {
  const old = new Progression()
  old.findBlade()
  old.finishRun(report('first'))
  home(old, sites.slice(0, 2))
  old.finishRun(report('second'))
  old.gather('stone', 3)
  old.gather('wood', 8)
  for (let i=0; i<3; i++) old.build('stash')
  old.visitStation('stash')
  const game = new Progression(old.state, () => { throw Error('write refused') })
  assert.throws(() => game.commission('stash'), /write refused/)
  assert.equal(game.nextDuty, 'stash')
  assert.equal(game.state.inventory.items.find(i => i.kind === 'katana')!.level, 1)
})
