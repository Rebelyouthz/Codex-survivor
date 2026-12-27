import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import {
  EXPOSED,
  FOURTH_AT,
  harms,
  Host,
  swingBeat,
  THRESHOLDS,
  turned,
  WARDED,
  type Act,
  type Hall,
} from '../src/host.ts'

const STEP = 1 / 60
/** A hall with nobody in it but the host and someone who stands or walks where the test says. */
function hall(seed = 4) {
  const host = new Host(seed),
    goat = { x: 6, y: 0, z: 0, health: 900, maxHealth: 900 },
    blows: { damage: number; what: string; act: Act }[] = [],
    cues: string[] = []
  const place: Hall & { guestsCame: number; swept: number } = {
    player: { x: 0, y: 0, invulnerable: 0 },
    radius: 30,
    guestsCame: 0,
    swept: 0,
    strike: (damage, _dx, _dy, what) => {
      blows.push({ damage, what, act: host.act })
      place.player.invulnerable = 0.44
    },
    cue: (what) => cues.push(what),
    guests: (n) => (place.guestsCame += n),
    sweep: () => place.swept++,
  }
  host.arrive(goat, place)
  const tick = () => {
    place.player.invulnerable = Math.max(0, place.player.invulnerable - STEP)
    host.step(goat, place)
  }
  return { host, goat, place, blows, cues, tick }
}

/** Leave whatever is painted on the floor, no faster than Liv walks. With `dash`, roll through what cannot be left. */
function walker(h: ReturnType<typeof hall>, dash = false, pace = 5) {
  const p = h.place.player
  let ready = 0
  return () => {
    if (ready > 0) ready -= STEP
    const haven = h.host.haven(p.x, p.y)
    if (haven) {
      const dx = haven.x - p.x,
        dy = haven.y - p.y,
        d = Math.hypot(dx, dy)
      if (d < 0.5) return
      p.x += (dx / d) * pace * STEP
      p.y += (dy / d) * pace * STEP
      return
    }
    let best = 0,
      bx = 0,
      by = 0
    const home = Math.atan2(-p.y, -p.x)
    for (let k = -1; k < 32; k++) {
      const a = home + (k * Math.PI) / 16,
        x = k < 0 ? 0 : Math.cos(a),
        y = k < 0 ? 0 : Math.sin(a)
      let safe = 0
      while (safe < 2 && !h.host.burns(p.x + x * pace * safe, p.y + y * pace * safe, safe)) safe += 0.05
      if (Math.hypot(p.x + x * 2, p.y + y * 2) > 28) safe -= 0.6
      if (safe > best) {
        best = safe
        bx = x
        by = y
      }
    }
    p.x += bx * pace * STEP
    p.y += by * pace * STEP
    if (dash && best < 0.12 && ready <= 0) {
      p.invulnerable = Math.max(p.invulnerable, 0.18)
      ready = 1.2
    }
  }
}

test('someone who reads the floor and rolls when they must is almost never touched', () => {
  let taken = 0,
    acts = 0
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const h = hall(seed),
      walk = walker(h, true)
    let act: Act = 'arrive'
    for (let i = 0; i < 60 * 80; i++) {
      // He is worn down slowly, so that every part of the evening is played.
      h.goat.health -= h.host.brace(h.goat, 0.2)
      walk()
      h.tick()
      if (h.host.act !== act) {
        act = h.host.act
        if (act !== 'walk' && act !== 'kneel' && act !== 'leap') acts++
      }
    }
    assert.equal(h.host.part, 2, 'the evening came to its last part')
    taken += h.blows.length
    if (process.env.HOST) for (const b of h.blows) console.log(seed, b.what, b.act)
  }
  assert.ok(acts > 60, `${acts} acts`)
  assert.ok(taken <= acts * 0.12, `${taken} blows in ${acts} acts`)
})

test('someone who stands still is burnt by every kind of fire', () => {
  const h = hall(9)
  for (let i = 0; i < 60 * 110; i++) {
    h.goat.health -= h.host.brace(h.goat, 0.2)
    h.tick()
  }
  for (const what of ['wave', 'row', 'bell', 'lane', 'beam', 'doom'])
    assert.ok(
      h.blows.some((b) => b.what === what),
      what,
    )
})

test('a third of his life is always followed by four knocks, however hard he is hit', () => {
  const h = hall(3)
  for (let i = 0; i < 60 * 2.5; i++) h.tick()
  const taken = h.host.brace(h.goat, 5000)
  h.goat.health -= taken
  assert.ok(Math.abs(h.goat.health - 900 * THRESHOLDS[0]) < 1e-6, 'no blow carries him past the line')
  assert.ok(h.host.brace(h.goat, 100) <= 100 * WARDED + 1e-6, 'and then almost nothing gets through')
  let steps = 0
  while (h.host.act !== 'fourth' && steps++ < 600) h.tick()
  assert.equal(h.host.part, 1)
  assert.equal(h.host.doors.filter((d) => !d.shut).length, 3)
  assert.ok(h.cues.includes('part'))
  let taps = 0
  for (let i = 0; i < FOURTH_AT * 60 - 6; i++) h.tick()
  taps = h.cues.filter((c) => c === 'tap').length
  assert.equal(taps, 3)
  assert.equal(h.host.doors.filter((d) => !d.shut).length, 2, 'one door has closed')
  for (let i = 0; i < 70; i++) h.tick()
  assert.ok(h.cues.includes('doom'))
  assert.equal(h.place.swept, 1)
  assert.equal(h.place.guestsCame, 3)
  while (h.host.act !== 'kneel') h.tick()
  assert.ok(Math.abs(h.host.brace(h.goat, 10) - 10 * EXPOSED) < 1e-6, 'on his knees he takes more')
})

test('a door is always open somewhere and can be reached on foot', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const h = hall(seed),
      p = h.place.player
    p.x = 24 * Math.cos(seed)
    p.y = 24 * Math.sin(seed)
    h.goat.x = p.x * 0.7
    h.goat.y = p.y * 0.7
    h.goat.health = h.goat.maxHealth
    for (let i = 0; i < 140; i++) h.tick()
    for (const line of [0, 1]) {
      h.goat.health -= h.host.brace(h.goat, 5000)
      let i = 0
      while (h.host.act !== 'fourth' && i++ < 2000) h.tick()
      const walk = walker(h)
      h.blows.length = 0
      while (h.host.act === 'fourth') {
        walk()
        h.tick()
      }
      assert.ok(!h.blows.some((b) => b.what === 'doom'), `seed ${seed}, part ${line + 1}`)
    }
  }
})

test('the shapes are exact: an opening saves, the ring beside it does not, and a wheel comes back', () => {
  const h = hall(1).host.hazards[0]!
  Object.assign(h, {
    kind: 'wave',
    x: 0,
    y: 0,
    warn: 1,
    life: 3,
    from: 1,
    reach: 26,
    width: 0.4,
    speed: 8,
    gap: 0.5,
    gaps: 3,
    open: 0.36,
  })
  const age = 2,
    r = 9
  assert.equal(harms(h, [], r * Math.cos(0.5), r * Math.sin(0.5), age), false)
  assert.equal(harms(h, [], r * Math.cos(1.2), r * Math.sin(1.2), age), true)
  assert.equal(harms(h, [], r * Math.cos(1.2), r * Math.sin(1.2), 0.9), false, 'not before it is lit')
  assert.equal(harms(h, [], 5, 0, age), false, 'and not inside the ring')
  assert.ok(Math.abs(turned(0.8, 7, 7)) < 1e-9)
  assert.ok(turned(0.8, 7, 3.5) > 1.5)
})

test('the staff is down on the tick the floor answers', () => {
  for (const [first, apart, count] of [
    [0.95, 1.2, 3],
    [1, 1.02, 4],
  ] as const) {
    let last = 0
    for (let i = 0; i < count; i++)
      assert.ok(Math.abs(swingBeat(first + i * apart - 1e-6, first, apart, count) - 1) < 1e-3)
    for (let t = 0; t < first + apart * count; t += STEP) {
      const beat = swingBeat(t, first, apart, count)
      assert.ok(Math.abs(beat - last) < 0.2, `no jump at ${t.toFixed(2)}`)
      last = beat
    }
  }
})

test('the last map ends with him, and two runs of one seed are the same evening', () => {
  const play = () => {
    const sim = new CombatSim({ seed: 11, stage: 4, route: true })
    const any = sim as unknown as { gatesCleared: boolean; kills: number; bossGoal: number }
    Object.defineProperty(any, 'gatesCleared', { value: true, configurable: true })
    any.kills = any.bossGoal
    let trace = ''
    for (let i = 0; i < 60 * 30; i++) {
      sim.xp = 0
      sim.player.health = sim.player.maxHealth
      sim.step({ x: 0, y: 0, moveX: Math.sin(i / 40), moveY: Math.cos(i / 40), aimX: 1, aimY: 0 } as never)
      if (sim.status === 'chest') sim.closeHaul()
      for (const e of sim.events) if (e.type === 'host') trace += (e.source ?? '') + i + ' '
    }
    return { sim, trace }
  }
  const { sim, trace } = play()
  assert.ok(sim.host.here)
  const goat = sim.enemies.find((e) => e.active && e.kind === 'boss')!
  assert.equal(goat.guise, 'bockfot')
  assert.ok(trace.split(' ').length > 12)
  assert.equal(play().trace, trace)
  assert.equal(sim.rift, null, 'his floor is his own')
})

test('the last bell leads a steady retreat but cannot follow a reversal after the warning', () => {
  const h = hall()
  const p = h.place.player
  h.host['start']('bells', h.place)
  for (let i = 0; i < 180 && h.host.count < 6; i++) {
    p.y += 4 * STEP
    h.tick()
  }
  const last = h.host.hazards.find(one => one.active && one.kind === 'bell' && one.width === 3.3)!
  assert.ok(last.y - p.y > 1.8)
  const mark = [last.x, last.y]
  for (let i = 0; i < 83; i++) {
    p.y -= 4 * STEP
    h.tick()
    assert.deepEqual([last.x, last.y], mark)
  }
  assert.ok(!harms(last, h.host.doors, p.x, p.y, last.warn))
})
