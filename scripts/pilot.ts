import { tepeApproach } from '../src/tepePlan.ts'
// Scripted pilots for balance reports. They read the same state a player
// sees and press the same inputs; they never edit HP, kills or objectives.
//
// expert: perfect aim, straight lines, dashes through every rift, picks powers.
// casual: late and noisy aim, weaves while travelling, misses half the dashes,
//         rarely spends specials and picks cards at random.
// sidestep: expert who reads only the visible mace mark at the end of Stonehenge.
// duelist: sidestep plus a response to Ringbreaker's visible attack marks.
// All go to the active objective and hunt the nearest foe while a seal holds.

import type { CombatSim } from '../src/combat.ts'
import { STRENGTH } from '../src/deal.ts'
import { waveHalfWidth } from '../src/ringbreaker.ts'
import { maceRadius } from '../src/wardens.ts'

export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Pilot = 'expert' | 'casual' | 'duelist' | 'sidestep'

/** Give Liv 220 ms to see the landing mark. Strafe along the locked
 * shoulder furthest from the arena wall, then keep out until the hit.
 * No aim changes, free dash, access to the next attack or immunity. */
function readMace(s: CombatSim) {
  const e = s.enemies.find(enemy => enemy.active && enemy.warden)
  if (!e?.volley?.slam || !e.warden || e.volley.windup - e.telegraph < .22) return
  const { impactX, impactY } = e.warden
  const x = s.player.x - impactX, y = s.player.y - impactY
  if (Math.hypot(x, y) >= maceRadius + .32) return { x: 0, y: 0 }
  const sx = -e.chargeY!, sy = e.chargeX!
  const side = impactX * sx + impactY * sy > 0 ? -1 : 1
  return { x: sx * side, y: sy * side }
}

/** Leave the copper disc on foot. Keep Dash for the returning wave whenever
 * possible. Read the visible shrinking line, never the boss's next move. */
function readRing(s: CombatSim) {
  const d = s.guardian
  if (!d?.foe?.active) return
  const casting = d.mode === 'smash' || d.mode === 'hurl'
  const wave = d.mode === 'rest' && d.aftershock && (d.wave > 0 || d.age < 11)
  if (!casting && !wave) return
  if (casting && d.age / 60 < 0.22) return

  const p = s.player, dx = p.x - d.aim.x, dy = p.y - d.aim.y
  const gap = Math.hypot(dx, dy)
  const ready = s.canDash && p.dashCooldown <= 0
  const hold = { x: 0, y: 0, dash: false }
  if (wave) {
    const edge = gap - (d.wave || d.radius)
    if (edge < -waveHalfWidth) return // already in the safe centre
    // Let the shock front approach. A dash too early ends outside it.
    if (ready) {
      if (edge > 1.65 || d.age < 8) return hold
      return { x: -dx / gap, y: -dy / gap, dash: true }
    }
  } else if (gap > d.radius + 0.5) return hold

  // Head for the near edge. Directly under the mark, strafe across his aim.
  // Try both sides when the rim cuts off the shortest exit.
  let x = dx, y = dy
  if (gap < 0.1) {
    x = p.y - d.foe.y
    y = d.foe.x - p.x
    if (!x && !y) x = 1
  }
  const len = Math.hypot(x, y)
  x /= len
  y /= len
  const room = s.arenaRadius - p.radius
  const travel = Math.max(1, d.radius + 0.6 - gap)
  if (Math.hypot(p.x + x * travel, p.y + y * travel) > room) {
    const side = p.x * y > p.y * x ? 1 : -1
    const r = Math.hypot(p.x, p.y)
    x = (-side * p.y - 0.2 * p.x) / r
    y = (side * p.x - 0.2 * p.y) / r
  }
  return { x, y, dash: casting && ready && gap < d.radius && d.windup - d.age <= 8 }
}

/** How a good player reads a card: what the grade gives, and whether it adds to what is carried already. */
function value(card: CombatSim['cardChoices'][number]) {
  return (
    STRENGTH[card.rarity] +
    (card.kind === 'power' ? 0.8 : 0) +
    (card.kind === 'slot' ? 0.5 : 0) +
    (card.level ? 0.3 : 0)
  )
}

/** Something better to do than the main road, if it is near enough to notice. */
function detour(s: CombatSim, casual: boolean) {
  const { x, y } = s.player
  const far = (o: { x: number; y: number }) => Math.hypot(o.x - x, o.y - y)
  const chest = s.chests.find((c) => !c.burst && c.openedAt < 0 && far(c) < (casual ? 7 : 14))
  if (chest) return chest
  if (s.trial?.id === 'circle') return s.trial.altar
  if (s.trial?.id === 'lights') return s.trial.lights.filter((l) => !l.taken).sort((a, b) => far(a) - far(b))[0]
  if (s.trial || s.player.health < s.player.maxHealth * 0.55) return
  return s.altars.find(
    (a) => a.phase === s.phase && a.state === 'waiting' && s.tick >= a.readyAt && far(a) < (casual ? 5 : 12),
  )
}

const LOOK = 1.5,
  EVERY = 0.1
/**
 * How a player reads the host's floor: try the way they were going, then every other way, and take the first road
 * that does not burn. Nothing is known here that is not painted on the ground.
 */
function evade(s: CombatSim, mx: number, my: number, pace = 5) {
  const { host, player: p } = s
  const haven = host.haven(p.x, p.y)
  if (haven) {
    const dx = haven.x - p.x,
      dy = haven.y - p.y,
      d = Math.hypot(dx, dy)
    return d < haven.r * 0.35 ? { x: 0, y: 0, safe: LOOK } : { x: dx / d, y: dy / d, safe: LOOK }
  }
  let best = { x: mx, y: my, safe: -1 }
  const aim = Math.atan2(my, mx),
    still = !mx && !my
  for (let k = 0; k <= 24; k++) {
    // 0: as planned. Then to both sides, wider and wider. Last: stand still.
    const a = aim + ((k + 1) >> 1) * (k % 2 ? 1 : -1) * (Math.PI / 12)
    const rest = k === 24 || (k === 0 && still)
    const x = rest ? 0 : Math.cos(a),
      y = rest ? 0 : Math.sin(a)
    let safe = 0
    while (safe < LOOK && !host.burns(p.x + x * pace * safe, p.y + y * pace * safe, safe)) safe += EVERY
    const out = Math.hypot(p.x + x * pace, p.y + y * pace) > 36
    if (out) safe -= 0.5
    if (safe > best.safe + 0.001) best = { x, y, safe }
    if (k === 0 && safe >= LOOK) break
  }
  return best
}

/** Returns a function that plays one simulation tick for the given pilot. */
export function pilotStep(s: CombatSim, seed: number, pilot: Pilot, profile: { starter?: string } = {}) {
  const random = rng(seed * 7919 + s.stage)
  const casual = pilot === 'casual'
  let aimX = 0,
    aimY = 1,
    weave = 0
  return (i: number) => {
    if (s.status === 'cards') {
      const choice = casual
        ? s.cardChoices[Math.floor(random() * s.cardChoices.length)]
        : s.cardChoices.reduce((best, c) => (value(c) > value(best) ? c : best))
      const refine = choice.level && (choice.kind === 'manual' || choice.kind === 'power')
      const offered = s.optionsFor(choice)
      const wanted = s.level % 2 ? 'rapid' : 'focus'
      const path = casual ? offered[0] : (offered.find((item) => item.id === wanted) ?? offered[0])
      if (!s.chooseCard(choice.id, refine ? path?.id : undefined)) throw Error('Pilot could not take ' + choice.id)
    }
    if (s.status === 'chest') s.closeHaul()
    const p = s.player,
      o = s.activeObjective
    let nearest = Infinity,
      ex = 0,
      ey = 1,
      crowd = 0
    for (const e of s.enemies) {
      if (!e.active) continue
      const x = e.x - p.x,
        y = e.y - p.y,
        d = x * x + y * y
      if (d < 9) crowd++
      if (d < nearest) {
        nearest = d
        ex = x
        ey = y
      }
    }
    if (!casual || i % 12 === 0) {
      const a = Math.atan2(ey, ex) + (casual ? (random() - 0.5) * 0.55 : 0)
      aimX = Math.cos(a)
      aimY = Math.sin(a)
    }
    // A sealed passage, or the seal on the boss, means: go and fight.
    // A live Ringbreaker blocks the stairs. Fight him rather than planting both feet on the door.
    const duel = s.guardian?.foe?.active
    const hunt = duel || !o || s.sealRemaining(o) > 0
    let dx = o ? o.x - p.x : 9 * Math.sin(i / 90) - p.x,
      dy = o ? o.y - p.y : 9 * Math.cos(i / 90) - p.y
    if (hunt && nearest < Infinity) {
      const reach = Math.sqrt(nearest) || 0.001
      // Fight at the range the weapon in hand is built for.
      const keep = p.weapon === 'katana' ? 1.1 : p.weapon === 'shotgun' ? 2.2 : 4.5
      const toward = reach > keep ? 1 : reach < keep * 0.6 ? -1 : 0
      dx = (ex / reach) * toward * 3
      dy = (ey / reach) * toward * 3
    }
    // A chest on the ground, a trial in progress or a stone close by is worth a detour.
    const errand = duel || s.onBoard ? undefined : detour(s, casual)
    if (errand) {
      dx = errand.x - p.x
      dy = errand.y - p.y
    }
    if (!errand && o && s.sounding?.steppingOut) {
      // The HUD says "Back away 3 m". Take a step towards the centre
      // until it says "Return to seal it".
      dx = -p.x
      dy = -p.y
    }
    if (s.inEnclosures && (!hunt || errand)) {
      const guide = tepeApproach(p,{x:p.x+dx,y:p.y+dy})
      dx = guide.x - p.x
      dy = guide.y - p.y
    }
    const d = Math.hypot(dx, dy)
    let mx = d > 0.7 ? dx / d : 0,
      my = d > 0.7 ? dy / d : 0
    if (casual) {
      weave += 0.035
      const side = Math.sin(weave) * 0.85
      const turned = mx - my * side
      my = my + mx * side
      mx = turned
      // Hold ground and fight when surrounded.
      if (crowd >= 4 && d > 2) mx = my = 0
      const m = Math.hypot(mx, my) || 1
      mx /= m
      my /= m
    }
    // The expert reads the floor all the time, the casual player every other second or so.
    let leap = false
    if (pilot === 'duelist' && duel) {
      const way = readRing(s)
      if (way) {
        mx = dx = way.x
        my = dy = way.y
        leap = way.dash
      }
    }
    if ((pilot === 'sidestep' || pilot === 'duelist') && s.bossSpawned && s.stage === 1) {
      const way = readMace(s)
      if (way) {
        mx = dx = way.x
        my = dy = way.y
      }
    }
    if (s.host.here && (!casual || Math.sin(i / 47) > -0.35)) {
      const way = evade(s, mx, my)
      mx = way.x
      my = way.y
      leap = way.safe < 0.3 && (!casual || random() < 0.4)
      if (leap) {
        dx = mx
        dy = my
      }
    }
    s.step({
      moveX: mx,
      moveY: my,
      aimX,
      aimY,
      attack: true,
      finish: (s.burrow.grip.waiting && s.burrow.grip.remaining < (casual ? .43 : .8)) ||
        (s.guardian?.waiting && s.guardian.remaining < 0.8) || (s.finale?.waiting && s.finale.remaining < 0.8),
      interact: !!s.atHand || (!!o && Math.hypot(o.x - p.x, o.y - p.y) < 1.6),
      special: s.specialTier === 3 && (!casual || random() < 0.02),
      swap: i === 1 && !!profile.starter,
      // Great powers are let loose into a crowd; a casual hand forgets them for a while.
      rite: s.riteCharge >= 1 && nearest < 30 && (!casual || random() < 0.006),
      relic: s.relicCharge >= 1 && nearest < 30 && (!casual || random() < 0.006),
      call: !!s.pet && s.callCharge >= 1 && nearest < 30 && (!casual || random() < 0.006),
      dash: leap || (s.rift?.ticks === 6 && (!casual || random() < 0.5)),
      dashX: dx,
      dashY: dy,
    })
  }
}
