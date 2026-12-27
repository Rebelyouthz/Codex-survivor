import type { Ground } from './arsenal.ts'
import type { CardDefinition, Enemy } from './combat.ts'
import { bodyKey } from './forms.ts'

export type TerrainId = 'bramble' | 'geyser' | 'sundial' | 'mire' | 'avalanche'
export const TERRAIN_CARDS: (CardDefinition & { id: TerrainId })[] = [
  {
    id: 'bramble', title: 'Thornwake', rarity: 'Uncommon', kind: 'power',
    description: 'Thorns rise across the nearest foe’s path and trap enemies crossing the hedge.',
  },
  {
    id: 'geyser', title: 'Boiling Vent', rarity: 'Rare', kind: 'power',
    description: 'Steam builds under a foe, then erupts and throws lighter enemies into the air.',
  },
  {
    id: 'sundial', title: 'Meridian Ray', rarity: 'Epic', kind: 'power',
    description: 'A shaft of sunlight sweeps an arc from where Liv stood, burning everything it crosses.',
  },
  {
    id: 'mire', title: 'Fen Breath', rarity: 'Uncommon', kind: 'power',
    description: 'A bog opens beneath a foe. Each surge of poison slows enemies caught inside.',
  },
  {
    id: 'avalanche', title: 'Glacier Run', rarity: 'Rare', kind: 'power',
    description: 'A cascade of ice boulders crashes down a lane. Each enemy takes one icy hit.',
  },
]
export function isTerrainPower(id: string): id is TerrainId {
  return id === 'bramble' || id === 'geyser' || id === 'sundial' || id === 'mire' || id === 'avalanche'
}

export const CRASH_GAP = 8
export const PULSE_GAP = 26
export const SWEEP_TICKS = 42
export const RETURN_VENT = 32
export const CRASH_STRIDE = 2.45
export const CRASH_FIRST = 1.5

const sunReach = (n: number, area: number, technique: number) => (6.6 + 0.44 * n + 2 * technique) * area
const iceRadius = (n: number, area: number, wide: boolean) => (1.54 + 0.1 * n + (wide ? 0.38 : 0)) * area
const iceCount = (n: number, signature: number) => 3 + Number(n >= 3) + Number(n >= 5) + signature

/** One source of truth for the tablet, strike tests and visual footprint. n is powerWeight(rank). */
export function terrainProfile(id: TerrainId, n: number, area: number, wide: boolean, strong: boolean,
  signature: number, technique: number, echo: number, form: boolean, paired: boolean) {
  const scale = (strong ? 1.16 : 1) * (paired ? 1.15 : 1)
  const base = { id, form, paired, technique, echo, count: 1, duration: 1, hold: 0, arc: 0, width: 0 }
  switch (id) {
    case 'bramble':
      return {
        ...base, element: 'physical' as const, damage: (17 + 5.2 * n) * scale, wait: Math.round(242 - 13 * n),
        radius: (2.65 + 0.21 * n + signature + (wide ? 0.65 : 0)) * area, width: 0.52 * area,
        delay: 9, duration: 78 + 60 * echo, hold: Math.round(39 + 6 * n + 30 * technique),
      }
    case 'geyser':
      return {
        ...base, element: 'fire' as const, damage: (37 + 8.5 * n) * scale, wait: Math.round(263 - 15 * n),
        radius: (1.84 + 0.18 * n + 0.65 * signature + (wide ? 0.45 : 0)) * area,
        delay: 20 - 10 * echo, count: form ? 2 : 1, duration: form ? RETURN_VENT + 1 : 1,
      }
    case 'sundial':
      return {
        ...base, element: 'fire' as const, damage: (16 + 4.5 * n) * scale, wait: Math.round(246 - 13 * n),
        radius: sunReach(n, area, technique), width: (0.32 + (wide ? 0.24 : 0)) * area,
        delay: 5, arc: 92 + Math.round(10 * n) + 50 * signature, duration: SWEEP_TICKS * (form ? 2 : 1),
      }
    case 'mire': {
      const count = 3 + Number(n >= 4) + echo
      return {
        ...base, element: 'poison' as const, damage: (5.6 + 1.36 * n) * scale, wait: Math.round(290 - 13 * n),
        radius: (1.85 + 0.18 * n + 0.55 * signature + (wide ? 0.4 : 0)) * area,
        delay: 4, hold: 36 + 36 * technique, count, duration: (count - 1) * PULSE_GAP + 1,
      }
    }
    case 'avalanche': {
      const count = iceCount(n, signature)
      return {
        ...base, element: 'ice' as const, damage: (29 + 7 * n) * scale, wait: Math.round(245 - 13 * n),
        radius: iceRadius(n, area, wide),
        delay: 10, count, duration: (count - 1) * CRASH_GAP + 1,
      }
    }
  }
}

export type TerrainCast = {
  p: ReturnType<typeof terrainProfile>
  x: number
  y: number
  aim: number
  /** Age zero is the first damaging frame. */
  at: number
  hit: Set<number>
}

export function rayAngle(cast: TerrainCast, age: number) {
  const offset = age < SWEEP_TICKS ? age : SWEEP_TICKS * 2 - 1 - age
  return cast.aim + (offset / (SWEEP_TICKS - 1) - 0.5) * cast.p.arc * Math.PI / 180
}

export function rockAngle(cast: TerrainCast, lane: number) {
  return cast.aim + lane * 0.46
}

/** Casts contain only world-space data, never a reference to a recycled enemy or player.
 * A fast build can start a second field while the first one is still fading out. */
export class TerrainPowers {
  readonly active: TerrainCast[] = []
  private readonly spare: TerrainCast[] = []

  clear() {
    while (this.active.length) this.recycle(this.active.length - 1)
  }

  private recycle(index: number) {
    const cast = this.active[index]
    this.active[index] = this.active[this.active.length - 1]
    this.active.pop()
    cast.hit.clear()
    this.spare.push(cast)
  }

  cast(id: TerrainId, level: number, g: Ground) {
    if (!g.foes.length) return
    // Range checks may run every tick while waiting for the first enemy. Only build a profile on a cast.
    const range = id === 'sundial' ? sunReach(level, g.area, g.path(id, 'technique'))
      : id === 'avalanche' ? CRASH_FIRST + CRASH_STRIDE * (iceCount(level, g.path(id, 'signature')) - 1) +
        iceRadius(level, g.area, g.tuned(id, 0)) : 10
    let nearest: Enemy | undefined, best = range * range
    for (const foe of g.foes) {
      if (!foe.active || (id === 'bramble' && foe.z > 0.9)) continue
      const d = (foe.x - g.player.x) ** 2 + (foe.y - g.player.y) ** 2
      if (d <= best) { nearest = foe; best = d }
    }
    if (!nearest) return
    const p = terrainProfile(id, level, g.area, g.tuned(id, 0), g.tuned(id, 1),
      g.path(id, 'signature'), g.path(id, 'technique'), g.path(id, 'echo'), !!g.form?.(id), g.fused(id))
    const from = id === 'avalanche' || id === 'sundial' ? g.player : nearest
    const aim = Math.atan2(nearest.y - g.player.y, nearest.x - g.player.x)
    const cast = this.spare.pop() ?? { x: 0, y: 0, aim: 0, at: 0, p, hit: new Set<number>() }
    cast.x = from.x
    cast.y = from.y
    cast.p = p
    cast.at = g.tick + p.delay
    cast.aim = aim
    this.active.push(cast)
    g.sign(id, cast.x, cast.y, p.radius, Math.cos(aim), Math.sin(aim), p.element, true)
    return p.wait
  }

  step(g: Ground) {
    for (let i = this.active.length - 1; i >= 0 && g.live; i--) {
      const c = this.active[i], age = g.tick - c.at, p = c.p
      if (age >= p.duration + 18) this.recycle(i)
      if (age < 0 || age >= p.duration) continue
      if (!age) g.sign(p.id, c.x, c.y, p.radius, Math.cos(c.aim), Math.sin(c.aim), p.element, false)
      switch (p.id) {
        case 'bramble':
          // Two ticks cover less than a single thorn, even on a sprint.
          if (age % 2 === 0) this.line(c, g, c.aim, false)
          break
        case 'sundial':
          if (age === SWEEP_TICKS) c.hit.clear()
          this.line(c, g, rayAngle(c, age), age >= SWEEP_TICKS)
          break
        case 'avalanche':
          if (age % CRASH_GAP) break
          for (let lane = p.form ? -1 : 0; lane <= (p.form ? 1 : 0) && g.live; lane++) {
            const a = rockAngle(c, lane), d = CRASH_FIRST + CRASH_STRIDE * (age / CRASH_GAP)
            this.disc(c, g, c.x + d * Math.cos(a), c.y + d * Math.sin(a), age)
          }
          break
        case 'geyser':
          if (age % RETURN_VENT === 0) this.disc(c, g, c.x, c.y, age)
          break
        case 'mire':
          if (age % PULSE_GAP === 0) this.disc(c, g, c.x, c.y, age)
          break
      }
    }
  }

  private line(c: TerrainCast, g: Ground, heading: number, back: boolean) {
    const p = c.p, ux = Math.cos(heading), uy = Math.sin(heading)
    const thorns = p.id === 'bramble'
    for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
      const e = g.foes[i]
      if (!e?.active || (thorns && e.z > 0.9)) continue
      const dx = e.x - c.x, dy = e.y - c.y
      const forward = dx * ux + dy * uy, side = Math.abs(dx * uy - dy * ux)
      const width = p.width + e.radius, reach = p.radius + e.radius
      if (thorns) {
        if (!(Math.abs(forward) <= width && side <= reach) &&
          !(p.form && Math.abs(forward) <= reach && side <= width)) continue
      } else if (side > width || forward < -e.radius || forward > reach) continue
      const key = bodyKey(e)
      if (c.hit.has(key)) continue
      c.hit.add(key)
      let damage = p.damage
      if (thorns) {
        if (e.kind !== 'boss' && e.breed !== 'king') e.held = Math.max(e.held, p.hold / 60)
        if (p.paired) e.chill = Math.max(e.chill, 1.5)
      } else {
        if (p.echo && forward > p.radius * 0.5) damage *= 1.35
        if (p.form) damage *= back ? 0.5 : 0.7
      }
      g.strike(e, damage, p.id, p.element, ux, uy)
    }
  }

  private disc(c: TerrainCast, g: Ground, x: number, y: number, age: number) {
    const p = c.p
    for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
      const e = g.foes[i]
      if (!e?.active) continue
      const dx = e.x - x, dy = e.y - y, d2 = dx * dx + dy * dy
      if (d2 > (p.radius + e.radius) ** 2) continue
      const d = Math.sqrt(d2)
      const ux = d ? dx / d : Math.cos(c.aim), uy = d ? dy / d : Math.sin(c.aim)
      const movable = e.kind !== 'boss' && e.breed !== 'king'
      let damage = p.damage
      if (p.id === 'avalanche') {
        const key = bodyKey(e)
        if (c.hit.has(key)) continue
        c.hit.add(key)
        if (p.technique && !age) damage *= 1.35
        if (p.echo && movable) {
          e.knockX += 6 * Math.cos(c.aim)
          e.knockY += 6 * Math.sin(c.aim)
        }
      } else if (p.id === 'mire') {
        e.slowed = Math.max(e.slowed ?? 0, g.tick + p.hold)
        if (p.form && movable && d > 0.25) {
          e.knockX -= ux * 3.5
          e.knockY -= uy * 3.5
        }
      } else {
        if (p.technique && d < p.radius * 0.5) damage *= 1.4
        if (age) damage *= 0.45
        if (movable && e.z < 0.6) e.liftSpeed = Math.max(e.liftSpeed, e.kind === 'brute' ? 2 : 5.4)
      }
      g.strike(e, damage, p.id, p.element, ux, uy)
    }
  }
}
