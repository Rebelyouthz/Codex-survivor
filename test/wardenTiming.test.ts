import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { maceRadius, wardenBoltRadius, wardenReach } from '../src/wardens.ts'
import { pilotStep } from '../scripts/pilot.ts'

const still = { moveX: 0, moveY: 0, aimX: -1, aimY: 0, attack: false }

function cast(stage: number, index: number, late = false) {
  const s = new CombatSim({ seed: 401, route: true, stage, expedition: true, maxHealth: 9999, autoPowers: { aura: 0, meteor: 0 } })
  s['spawnTimer'] = 120
  s['nextRift'] = 1e6
  s['spawnEnemy']('boss', 4)
  const e = s.enemies.find(o => o.active)!
  Object.assign(e, { attackTimer: 0, x: -4, y: 0, volleyIndex: index, secondPhase: late })
  if (late) e.health = e.maxHealth * .4
  s.step(still)
  assert.ok(e.volley)
  const release = () => {
    for (let t = 0; t < 100 && e.telegraph > 0; t++) s.step(still)
    assert.equal(e.telegraph, 0)
  }
  return { s, e, w: e.warden!, release }
}

test('dropping through the last threshold cannot strengthen a swing already announced', () => {
  function damage(cross: boolean) {
    const { s, e, release } = cast(1, 2, true)
    assert.equal(e.volley!.macePeak, 1.6)
    if (cross) e.health = e.maxHealth * .18
    const before = s.player.health
    release()
    return before - s.player.health
  }
  const normal = damage(false)
  assert.ok(normal > 0)
  assert.equal(damage(true), normal)
})

test('the sidestep pilot waits for the mark then walks clear of a real swing', () => {
  const { s, e, w } = cast(1, 2)
  s.bossSpawned = true
  const hp = s.player.health, start = { x: w.impactX, y: w.impactY }
  const play = pilotStep(s, 401, 'sidestep')
  const normal = cast(1, 2).s
  normal.bossSpawned = true
  const expert = pilotStep(normal, 401, 'expert')
  for (let i = 0; i < 100 && e.telegraph > 0; i++) {
    const reading = e.volley!.windup - e.telegraph < .22
    play(i)
    if (reading) {
      expert(i)
      assert.deepEqual(s.player, normal.player)
    }
    assert.equal(s.player.dashCooldown, 0)
  }
  assert.equal(e.telegraph, 0)
  assert.ok(s.events.some(ev => ev.message === 'Mace'))
  assert.ok(Math.hypot(s.player.x - start.x, s.player.y - start.y) > maceRadius)
  assert.equal(s.player.health, hp)
})

test('a change of phase never takes away time for a riposte already earned', () => {
  function frames(index: number, cross: number, late: boolean) {
    const { s, e, w, release } = cast(1, index, late)
    const threshold = e.maxHealth * (late ? .22 : .4)
    if (cross === -1) e.health = threshold
    release()
    const window = []
    for (let t = 0; t < 120 && !e.volley; t++) {
      if (t === cross) e.health = threshold
      if (w.opportunity(e)) window.push(t)
      s.step(still)
    }
    assert.ok(e.volley)
    return window
  }
  for (const index of [1, 3]) for (const late of [false, true]) {
    const baseline = frames(index, Infinity, late)
    assert.ok(baseline.length >= 24)
    for (const when of [-1, 0, 15, 32]) assert.deepEqual(frames(index, when, late), baseline)
  }
})

test('no counter prompt while fleeing into a live pulse, split fan, prism or ice spoke', () => {
  for (const [stage, angle] of [[1, .3], [1, .9], [2, 0], [3, .45]]) {
    const { s, e, w, release } = cast(stage, 1, angle === .9)
    release()
    const walk = { ...still, moveX: Math.cos(angle), moveY: Math.sin(angle) }
    const hp = s.player.health
    for (let t = 0; !e.volley && t < 120 && hp === s.player.health; t++) {
      assert.equal(w.opportunity(e), false, 'premature counter at ' + t + ' on map ' + stage)
      assert.doesNotMatch(w.hint(e), /Strike now/)
      s.step(walk)
    }
    assert.ok(s.player.health < hp, 'the marked bolt must actually arrive')
  }
})

test('the first electric pulse ends on its painted line, including a partial final tick', () => {
  for (const delta of [-.005, .005, 1.5]) {
    const { s, e, release } = cast(1, 0)
    const end = e.x + wardenReach
    s.player.x = end + wardenBoltRadius + s.player.radius + delta
    const hp = s.player.health
    release()
    const bolt = s.projectiles.find(p => p.active && p.bossVolley && Math.abs(p.vy) < .001 && p.vx > 0)!
    assert.ok(bolt)
    e.attackTimer = 10
    for (let i = 0; i < 160 && bolt.active; i++) s.step(still)
    assert.equal(bolt.active, false)
    assert.equal(s.player.health < hp, delta < 0)
    if (delta > 0) assert.ok(Math.abs(bolt.x - end) < .00001)
  }
})
