import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function challenge(kind: 'steel' | 'toll', aura = false) {
  const run = new CombatSim({ route: true, profileLevel: 5, expedition: true, seed: 927,
    skills: ['keen'], autoPowers: aura ? { aura: 1 } : undefined,
    disciplines: { weapons: { katana: { practice: 72, learned: ['grip','craft','evolve'] } } } })
  const stone = run.altars.find(s => s.phase === 1)!
  stone.trial = kind
  run['beginTrial'](stone)
  run['spawnTimer'] = Infinity
  const post = (x: number) => {
    assert.ok(run['spawnEnemy']('grunt', x, 0))
    Object.assign(run['activeEnemies'].at(-1)!, { x, y: 0, health: 1, maxHealth: 1, stun: 60 })
  }
  return { run, post }
}

test('Steel Only follows the killing blow, Blood Toll still counts automatic kills', () => {
  for (const kind of ['steel','toll'] as const) {
    const { run, post } = challenge(kind, true)
    post(1.3)
    for (let i = 0; i < 80 && !run.kills; i++) run.step(idle)
    assert.equal(run.kills, 1)
    assert.equal(run.hunt.bladed, 0)
    assert.equal(run.trial?.progress, kind === 'steel' ? 0 : 1)
  }
})

test('one direct swing and its rear Evolution kill count as two defeats but just one blade kill', () => {
  const { run, post } = challenge('steel')
  run.cardLevels.katana = 3
  post(1.1)
  post(-1.1)
  run.step({ ...idle, attack: true })
  assert.equal(run.trial?.progress, 1)
  for (let i = 0; i < 6; i++) run.step(idle)
  assert.equal(run.kills, 2)
  assert.equal(run.study!.seals.katana, 1)
  assert.equal(run.hunt.bladed, 1)
  assert.equal(run.trial?.progress, 1)
})
