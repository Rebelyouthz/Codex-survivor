import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Host, EXPOSED, harms, type Goat, type Hall } from '../src/host.ts'

const dt = 1 / 60
const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function room(angle = 0, x = 0) {
  const host = new Host(5)
  const goat: Goat = { x: x + 6 * Math.cos(angle), y: 6 * Math.sin(angle), z: 0, health: 900, maxHealth: 900 }
  const blows: string[] = [], cues: string[] = []
  const place: Hall = {
    player: { x, y: 0, invulnerable: 0 }, radius: 30,
    strike: (_, _dx, _dy, kind) => blows.push(kind),
    cue: kind => cues.push(kind),
  }
  host.arrive(goat, place)
  const tick = () => host.step(goat, place)
  const until = (condition: () => boolean) => {
    for (let i = 0; i < 3000 && !condition(); i++) tick()
    assert.ok(condition(), 'timed out in ' + host.act)
  }
  return { host, goat, place, p: place.player, cues, blows, tick, until }
}

test('the first horn run stays straight, the next pins two rows and one real doorway to the floor', () => {
  for (const [angle, x] of [[0, 0], [1.73, 0], [Math.PI, 25], [-2.5, 23]]) {
    const { host, goat, p, tick, until, blows, cues } = room(angle, x)
    until(() => host.act === 'kneel')
    assert.equal(cues.filter(c => c === 'charge').length, 3)
    assert.equal(host.haven(p.x, p.y), undefined)
    until(() => host.act === 'gate')
    const door = host.haven(p.x, p.y)!
    assert.ok(door)
    assert.ok(Math.hypot(door.x, door.y) + door.r <= 30)
    assert.equal(host.doors.filter(d => !d.shut).length, 1)
    const lane = host.hazards.find(h => h.active && h.kind === 'lane')!
    const bars = host.hazards.filter(h => h.active && h.kind === 'row')
    assert.equal(bars.length, 2)
    const hit = bars[0]!.warn
    const toDoor = Math.hypot(p.x - door.x, p.y - door.y)
    assert.ok(toDoor / 5 + 0.25 < lane.warn, 'a quarter second to react before walking to the centre')
    assert.ok(host.burns(p.x, p.y, hit - host.time))
    assert.ok(!host.burns(door.x, door.y, hit - host.time))
    for (let k = 0; k < 32; k++) {
      const px = door.x + door.r * Math.cos(k), py = door.y + door.r * Math.sin(k)
      for (const h of [lane, ...bars])
        for (let i = 0; i <= 20; i++)
          assert.equal(harms(h, host.doors, px, py, h.warn + i * h.life / 20), false)
    }
    const dx = (door.x - p.x) / toDoor, dy = (door.y - p.y) / toDoor
    const home = [door.x, door.y, lane.dx, lane.dy]
    blows.length = cues.length = 0
    let slammed = false, lowered = false
    for (let t = 0; host.act === 'gate' && t < 180; t++) {
      if (t >= 15 && Math.hypot(door.x - p.x, door.y - p.y) > 0.1) {
        p.x += dx * dt * 5
        p.y += dy * dt * 5
      }
      tick()
      assert.deepEqual([door.x, door.y, lane.dx, lane.dy], home)
      if (goat.gesture === 'pounce') lowered = true
      if (!slammed && cues.includes('knock')) {
        assert.equal(goat.gesture, 'chop')
        assert.ok(Math.abs(goat.beat! - 1) < 0.02)
        assert.ok(bars.every(h => h.age >= hit))
        assert.ok(Math.hypot(goat.x - x, goat.y) < 1e-6)
        assert.ok(host.dx * dx + host.dy * dy < -0.99, 'the staff turns towards the closed side')
        slammed = true
      }
    }
    assert.ok(lowered && slammed)
    assert.deepEqual(blows, [])
    assert.deepEqual(cues, ['charge', 'knock', 'stuck'])
    assert.equal(host.act, 'kneel')
    assert.ok(door.shut && !host.hazards.some(h => h.active))
    assert.equal(host.brace(goat, 10), 10 * EXPOSED)
    assert.equal(host.answer(), true)
    assert.equal(host.answer(), false)
  }
})

test('an ordinary sidestep on the shut side evades the horns but meets the wall and a warned return', () => {
  const { host, p, until, blows, tick } = room()
  until(() => host.act === 'gate')
  const d = host.haven(p.x, p.y)!
  const dx = p.x - d.x, dy = p.y - d.y
  blows.length = 0
  for (let i = 0; i < 40; i++) {
    p.x += dx / 40
    p.y += dy / 40
    tick()
  }
  until(() => host.act !== 'gate')
  assert.ok(blows.includes('row') && !blows.includes('lane'))
  assert.ok(d.shut && !host.opportunity)
  assert.equal(host.act, 'charge')
  tick()
  assert.ok(host.hazards.some(h => h.active && h.kind === 'lane' && h.warn - h.age > 0.5))
})

test('he cuts off the observed strafe, but never draws a safe door beyond the wall', () => {
  for (const drift of [-1, 1]) {
    const { host, p, tick, until } = room()
    until(() => host.act === 'kneel')
    until(() => host.act === 'charge')
    until(() => host.act === 'charge' && host.time >= 0.9)
    for (let t = 0; t < 60 && host.act === 'charge'; t++) {
      p.y += drift * 4 * dt
      tick()
    }
    const door = host.haven(p.x, p.y)!
    assert.ok(door)
    assert.ok((door.y - p.y) * drift < 0)
  }
  const { host, p, until } = room(Math.PI, 29)
  until(() => host.act === 'kneel')
  until(() => host.act === 'charge')
  until(() => host.act === 'charge' && host.count === 1 && host.time > 0)
  assert.equal(host.haven(p.x, p.y), undefined)
  assert.ok(host.doors.every(door => door.shut))
  assert.ok(host.hazards.some(h => h.active && h.kind === 'lane'), 'ordinary warning at the rim')
})

test('a health threshold during a gate closes the sill before the next four knocks, with no free counter', () => {
  const { host, goat, p, until, cues } = room()
  until(() => host.act === 'gate')
  const d = host.haven(p.x, p.y)!
  p.x = d.x
  p.y = d.y
  goat.health -= host.brace(goat, 9000)
  assert.equal(goat.health, 600)
  cues.length = 0
  until(() => host.act !== 'gate')
  assert.ok(d.shut && !host.answer())
  until(() => host.act === 'fourth')
  assert.equal(host.part, 1)
  assert.equal(host.doors.filter(door => !door.shut).length, 3)
  assert.equal(cues.filter(c => c === 'charge').length, 1)
})

test('a final-phase gate rewards a manual counter once, then the 5% performance still owns the kill', () => {
  const s = new CombatSim({ seed: 401, stage: 4, route: true, expedition: true, profileLevel: 9, wardenFinales: true })
  s['spawnEnemy']('boss', 6)
  const boss = s.enemies.find(e => e.active)!
  s['receive'](boss)
  s.bossSpawned = true
  const p = s.player, host = s.host
  p.invulnerable = 100
  let gate = false
  for (let i = 0; i < 3600; i++) {
    host.step(boss, s['hall'])
    if (host.act === 'kneel' && host.part < 2) boss.health -= host.brace(boss, boss.maxHealth * 9)
    if (host.act === 'gate' && !gate) {
      assert.equal(host.part, 2)
      const door = host.haven(p.x, p.y)!
      p.x = door.x
      p.y = door.y
      gate = true
    }
    if (gate && host.opportunity) break
  }
  assert.ok(gate && host.opportunity)
  p.specialCooldown = 8
  boss.health = boss.maxHealth * 0.06
  s['hit'](boss, 0.01, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.equal(p.specialCooldown, 6)
  assert.equal(Boolean(s.finale), false)
  boss.health = boss.maxHealth * 0.05
  s['hit'](boss, 1, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.equal(p.specialCooldown, 6)
  const finale = s.finale
  assert.ok(finale)
  for (let i = 0; i < 600 && s.status === 'active'; i++)
    s.step({ ...still, finish: finale.waiting && finale.age === 34 })
  assert.equal(s.status, 'victory')
  assert.equal(s.kills, 1)
  assert.ok(!host.here && !host.hazards.some(h => h.active))
})
