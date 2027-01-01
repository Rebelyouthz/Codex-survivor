import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { ALTAR, TRIAL_IDS, altarTrial, trialBearing, trialGuide, trialFloor } from '../src/champions.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { FieldWork } from '../src/field.ts'
import { furnish } from '../src/spoils.ts'
import { SpoilsView } from '../src/spoilsView.ts'
import { Omens } from '../src/omens.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function start(id: 'watch' | 'backdraft' | 'twin') {
  const s = new CombatSim({ route: true, expedition: true, profileLevel: 1, seed: 15 })
  s.step(still)
  for (const e of [...s['activeEnemies']]) s['releaseEnemy'](e)
  const altar = s.altars.find(a => a.phase === 1)!
  altar.trial = id
  if (id === 'twin') altar.beacon = { x: altar.x + 5.2, y: altar.y }
  Object.assign(s.player, { x: altar.x, y: altar.y })
  for (let i = 0; i < ALTAR.accept; i++) {
    s['spawnTimer'] = 1e6
    s.step(still)
  }
  assert.equal(s.trial?.id, id)
  assert.equal(s['activeEnemies'].length, 0)
  return { s, altar, trial: s.trial! }
}
function kill(s: CombatSim, x: number, y: number) {
  assert.ok(s['spawnEnemy']('grunt', 6))
  const e = Object.assign(s['activeEnemies'].at(-1)!, { x, y, z: 0, health: 10 })
  s['hit'](e, 500, 'katana', 'physical', 1, 0, 'core', 'katana')
}
function hold(s: CombatSim, ticks: number) {
  for (let i = 0; i < ticks; i++) s['updateTrials']()
}

test('one distinct new challenge on every route, without moving Deadfall or disturbing the cache', () => {
  const seen = new Set<string>()
  for (let seed = 0; seed < 1000; seed++) {
    const ids = [1,2,3].map(phase => altarTrial(seed, phase))
    assert.equal(new Set(ids).size, 3)
    const rites = ids.filter(id => TRIAL_IDS.indexOf(id) >= 8)
    assert.equal(rites.length, 1)
    seen.add(rites[0])
    ids.forEach((id, i) => assert.equal(id === 'snare', (seed + i * 5) % 8 === 7))
  }
  assert.equal(seen.size, 3)
  for (let stage = 1; stage <= 4; stage++) {
    for (let phase = 1; phase <= 3; phase++) {
      const seed = Array.from({length: 100}, (_,i) => i).find(n => altarTrial(n, phase) === 'twin')!
      assert.ok(seed !== undefined)
      const open = furnish(seed,stage,phase,32,[])
      const blocked = furnish(seed,stage,phase,32,[],(_x,_y,r) => r !== ALTAR.flame + .25)
      assert.ok(open.altar.beacon)
      const b = open.altar.beacon
      assert.ok(Math.hypot(b.x-open.altar.x, b.y-open.altar.y) > 2 * ALTAR.flame)
      assert.equal(blocked.altar.trial, 'watch')
      assert.deepEqual(open.traps, blocked.traps)
      assert.deepEqual(open.cache, blocked.cache)
    }
  }
})

test('Last Watch counts fallen foes, not the hero, and redraw cannot repay a spent altar', () => {
  const {s, altar, trial} = start('watch')
  kill(s, altar.x + ALTAR.circle + .1, altar.y)
  assert.equal(trial.progress, 0)
  s.player.x += 5
  assert.equal(trialBearing(trial, s.player), altar)
  for (let i = 0; i < 10; i++) kill(s, altar.x, altar.y)
  assert.equal(trial.progress, 8)
  hold(s,1)
  const cache = s.caches.find(c => c.phase === 1)!
  s['openCache'](cache)
  const drops = s['activePickups'].length
  s.furnish(1)
  const same = s.caches.find(c => c.phase === 1)!
  assert.equal(same, cache)
  s['openCache'](same)
  assert.equal(s['activePickups'].length, drops)
  assert.equal(s.altars.find(a => a.phase === 1), altar)
  assert.equal(altar.state, 'won')
  s['beginTrial'](altar)
  assert.equal(s.trial, undefined)
  assert.equal(s.trialsWon, 1)
  assert.equal(s.chests.filter(c => c.source === 'trial').length, 1)
  assert.ok(s.chests.some(c => c.source === 'trial' && c.grade >= 3))
  assert.ok(s.objectives.every(o => !o.complete))
})

test('Backdraft counts pairs only from the correct ring, including overkill and the neutral strip', () => {
  const {s, altar, trial} = start('backdraft')
  function volley(radius: number) {
    s.player.x = altar.x + radius
    for (let i=0; i<3; i++) kill(s, altar.x, altar.y)
  }
  volley(5)
  assert.equal(trial.progress, 0)
  volley(0)
  assert.equal(trial.progress, 2)
  assert.match(trialGuide(trial)!, /gold band/)
  assert.equal(trialBearing(trial,s.player), undefined)
  const view = new SpoilsView(), omens = new Omens()
  view.begin(s.elapsed)
  view.field(s,omens)
  view.finish()
  assert.ok(view['mark'].mesh.count >= 9) // 1 on the stone + 2 kills + 6 studs
  assert.ok(omens.count >= 2)
  view.dispose()
  omens.dispose()
  volley(3)
  volley(7)
  assert.equal(trial.progress, 2)
  volley(5)
  assert.equal(trial.progress, 4)
  assert.match(trialGuide(trial)!, /teal ring/)
  volley(1)
  volley(6)
  hold(s,1)
  assert.equal(s.trialsWon, 1)
  assert.equal(s.chests.length, 1)
})

test('Twin Flames banks its first fire, moves the map pin and lets only the current flame fade', () => {
  const {s, altar, trial} = start('twin')
  const pin = () => fieldPins(s,new FieldWork(false)).find(p => p.type === 'altar' && p.number)
  assert.equal(pin()?.number,1)
  hold(s,359)
  assert.equal(pin()?.anchor, altar)
  hold(s,1)
  assert.equal(pin()?.anchor, altar.beacon)
  assert.equal(pin()?.number,2)
  assert.equal(trialBearing(trial,s.player),altar.beacon)
  hold(s,60)
  assert.equal(trial.progress,6)
  const view = new SpoilsView(), omens = new Omens()
  view.begin(s.elapsed)
  view.field(s,omens)
  view.finish()
  assert.ok(view['altar'].mesh.count >= 2)
  assert.ok(omens.count > 0)
  view.dispose()
  omens.dispose()
  Object.assign(s.player,altar.beacon)
  hold(s,60)
  s.player.x = altar.x
  hold(s,60)
  assert.equal(trial.progress,6.5)
  Object.assign(s.player,altar.beacon)
  hold(s,329)
  assert.ok(s.trial)
  hold(s,1)
  assert.equal(s.trialsWon,1)
  assert.equal(s.chests.length,1)
  assert.equal(trialFloor(trial.left,trial.id),2)
  assert.equal(s.chests[0].x,altar.x)
})

test('failed trials rest through a redraw and a duel cancels active trials without rewards', () => {
  const {s, altar, trial} = start('twin')
  trial.left = 1
  hold(s,1)
  assert.equal(altar.readyAt,s.tick + ALTAR.again)
  s.furnish(1)
  assert.equal(s.altars.find(a => a.phase === 1),altar)
  assert.ok(!fieldPins(s,new FieldWork(false)).some(p => p.anchor === altar))
  s['beginTrial'](altar)
  assert.equal(s.trial,undefined)
  s.tick = altar.readyAt
  s['beginTrial'](altar)
  assert.ok(s.trial)
  assert.ok(s['beginDuel']('boss',6))
  assert.equal(s.trial,undefined)
  assert.equal(s.trialsWon,0)
  assert.equal(s.chests.length,0)
})
