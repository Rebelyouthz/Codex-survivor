import type { Ground } from './arsenal.ts'
import type { Enemy } from './combat.ts'
import { armElements, isFieldTerrain, type FieldArm } from './fieldArms.ts'
import { bodyKey, lineDistance } from './forms.ts'

// Target scans can repeat every tick while a card is ready. Don't allocate
// attack profiles, claim sets or projectiles until there is a valid target.
function castReach(id: FieldArm, n: number, size: number, tech: number) {
  switch (id) {
    case 'knifeflight':
      return 7 + 0.35 * n
    case 'stormlash':
      return (3.8 + 0.22 * n + tech) * size
    case 'fusepot':
      return 9.5
    case 'skyaxe':
      return 10.5
    case 'stormheron':
      return 7.5 + .4*n + 2*tech
    case 'saltspire':
      return 9
    case 'ghostbow':
      return 9 + 0.4 * n
    case 'ramshead':
      return 6 + 0.42 * n + 2 * tech
    case 'glassharp':
      return (3.8 + 0.28 * n + tech) * size
    case 'stonehail':
      return 9
    case 'dustdevil':
      return 7.5
    case 'waspnest':
      return 8
  }
}

// The card and the fixed-step simulation share the same radius, damage,
// timing and target limits. n is the effective rank from powerWeight.
export function fieldProfile(
  id: FieldArm,
  n: number,
  area: number,
  wide: boolean,
  strong: boolean,
  sig: number,
  tech: number,
  echo: number,
  form: boolean,
) {
  const size = area * (wide ? 1.2 : 1)
  const reach = castReach(id, n, size, tech)
  const weight = strong ? 1.16 : 1
  const p = (base: number, wait: number, radius: number, count = 1, duration = 1, span = 0) => ({
    id,
    element: armElements[id],
    damage: base * weight,
    wait: Math.round(wait),
    reach,
    r: radius * size,
    count,
    duration,
    span,
    echo,
    form,
  })
  switch (id) {
    case 'knifeflight':
      return p(12 + 3.4 * n, 120 - 7 * n, 0.124, 2 + Number(n > 3) + sig, 1, 1 + tech)
    case 'stormlash':
      return p(17 + 4 * n, 134 - 8 * n, 0, form ? 2 : 1, 12, 88 + 40 * sig)
    case 'fusepot':
      return p(28 + 6.6 * n, 189 - 11 * n, 1.78 + 0.18 * n + 0.58 * sig, form ? 2 : 1, 32 - 12 * tech)
    case 'skyaxe':
      return p(34 + 7.5 * n, 196 - 12 * n, 0.47 + 0.068 * n + 0.32 * sig, 1, 28, 2.45 + 0.32 * n + 1.6 * tech)
    case 'stormheron':
      return p(16 + 4.2*n, 166 - 9*n, .42 + .05*n + .3*sig, 2, 22)
    case 'saltspire':
      return p(26 + 5.4*n, 195 - 11*n, .87 + .09*n + .35*tech, 5 + sig*2, 16, 5)
    case 'ghostbow':
      return p(10 + 2.6 * n, 164 - 10 * n, 0.14, 2 + sig + Number(n >= 4), 7, 2 + tech)
    case 'ramshead':
      return p(19 + 4.4 * n, 170 - 9 * n, 0.55 + 0.065 * n + 0.33 * sig, 1, 25)
    case 'glassharp':
      return p(13 + 3.3 * n, 202 - 12 * n, 0, 2 + sig, 22)
    case 'stonehail':
      return p(23 + 5 * n, 186 - 10 * n, 1.12 + 0.13 * n + 0.4 * tech, 3 + sig * 2, 22, 6)
    case 'dustdevil':
      return p(10 + 2.9 * n, 205 - 12 * n, 1.64 + 0.16 * n + 0.55 * sig, 3 + tech, 14)
    case 'waspnest':
      return p(12 + 3.4 * n, 156 - 8 * n, 3.2 + 0.22 * n + 1.6 * tech, 3 + Number(n >= 3) + sig, 8)
  }
}

export type FieldProfile = ReturnType<typeof fieldProfile>
export class FieldStroke {
  p!: FieldProfile
  // Marks are per volley for knives and falling stones, per beat for notes
  // and arrows, and per sweep for the lash. Never keep a reused slot's ID.
  seen!: Set<number>
  age = 0
  index = 0
  hits = 0
  x = 0
  y = 0
  z = 0
  ox = 0
  oy = 0
  dx = 0
  dy = 0
  tx = 0
  ty = 0
  key = 0
  prey?: Enemy
}

const weighty = (e: Enemy) => e.kind === 'boss' || e.kind === 'brute' || e.breed === 'king'

function aim(g: Ground, x: number, y: number, reach: number, strong: boolean, used?: Set<number>) {
  let best = -Infinity,
    choice: Enemy | undefined
  for (const e of g.foes) {
    if (!e.active || used?.has(bodyKey(e))) continue
    const d = (e.x - x) ** 2 + (e.y - y) ** 2
    if (d > reach * reach) continue
    const score = strong ? e.health : -d
    if (score > best) {
      best = score
      choice = e
    }
  }
  return choice
}

function direct(f: FieldStroke, x: number, y: number) {
  const d = Math.hypot(x, y)
  f.dx = d ? x / d : 1
  f.dy = d ? y / d : 0
}

// Coordinates drawn by the presenter are the actual collision coordinates.
export const lashAngle = (f: FieldStroke, age: number) => {
  const back = age > f.p.duration
  const u = back ? 2 - age / f.p.duration : age / f.p.duration
  return Math.atan2(f.dy, f.dx) + ((u - 0.5) * f.p.span * Math.PI) / 180
}

export class FieldStrikes {
  readonly active: FieldStroke[] = []
  private readonly free: FieldStroke[] = []
  private readonly claimed = new Set<number>()

  clear() {
    while (this.active.length) this.recycle(this.active.length - 1)
  }

  private recycle(i: number) {
    const f = this.active[i]
    const tail = this.active.pop()!
    if (f !== tail) this.active[i] = tail
    f.prey = undefined
    this.free.push(f)
  }

  cast(id: FieldArm, n: number, g: Ground) {
    if (!g.live || !g.foes.length) return 0
    const { x, y } = g.player
    const wide = g.tuned(id, 0),
      tech = g.path(id, 'technique')
    const reach = castReach(id, n, g.area * (wide ? 1.2 : 1), tech)
    const primary = aim(g, x, y, reach, id === 'stormheron' || id === 'ghostbow' || id === 'skyaxe')
    if (!primary) return 0
    const p = fieldProfile(
      id,
      n,
      g.area,
      wide,
      g.tuned(id, 1),
      g.path(id, 'signature'),
      tech,
      g.path(id, 'echo'),
      !!g.form?.(id),
    )
    const hive = id === 'waspnest',
      stones = id === 'stonehail' || id === 'saltspire'
    const split = id === 'knifeflight' || hive
    const count = split || stones || id === 'ghostbow' || id === 'glassharp' ? p.count : 1
    const ox = hive ? primary.x : x,
      oy = hive ? primary.y : y
    const marks = split || stones ? new Set<number>() : undefined
    this.claimed.clear()
    const first = this.active.length
    for (let i = 0; i < count; i++) {
      const victim = i && split ? aim(g, ox, oy, hive ? p.r : p.reach, false, this.claimed) : primary
      if (!victim) break
      const f = this.free.pop() ?? new FieldStroke()
      f.p = p
      f.ox = f.x = ox
      f.oy = f.y = oy
      f.z = 1
      f.tx = victim.x
      f.ty = victim.y
      f.seen = marks ?? new Set<number>()
      f.key = bodyKey(victim)
      if (split) this.claimed.add(f.key)
      f.prey = hive ? victim : undefined
      f.index = i
      f.hits = 0
      direct(f, victim.x - ox, victim.y - oy)
      f.age = 0
      if (id === 'saltspire') {
        // A single cast owns all spires. Set the centre first and add
        // mirrored pairs toward the flanks, curling back towards Liv.
        const pair = Math.ceil(i / 2)
        const angle = (i % 2 ? 1 : -1) * pair * .44
        const flank = Math.sin(angle) * 3 * p.r
        const back = (1 - Math.cos(angle)) * 3 * p.r
        f.ox = f.x = f.tx + f.dy * flank - f.dx * back
        f.oy = f.y = f.ty - f.dx * flank - f.dy * back
        f.age = -pair * p.span
        f.z = 0
      } else if (stones) {
        const offset = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * p.r * 1.35
        f.ox = f.x = f.tx + f.dy * offset
        f.oy = f.y = f.ty - f.dx * offset
        f.age = -i * p.span
        f.z = 5
      } else if (id === 'ghostbow') f.age = -i * p.duration
      else if (id === 'glassharp') f.age = -i * 13
      else if (hive) {
        f.age = -p.duration - i * 2
        f.z = 0.5
      } else if (id === 'dustdevil') {
        f.x = f.ox = (x + primary.x) * 0.5
        f.y = f.oy = (y + primary.y) * 0.5
      } else if (id === 'skyaxe' || id === 'fusepot') {
        // Lead the distance a closing target can cover during the flight.
        const lead = Math.min(Math.hypot(f.tx - x, f.ty - y) * 0.34, 0.78)
        f.tx -= f.dx * lead
        f.ty -= f.dy * lead
      }
      this.active.push(f)
    }
    const a = this.active[first]
    g.sign(
      id,
      isFieldTerrain(id) ? a.x : x,
      isFieldTerrain(id) ? a.y : y,
      p.r || p.reach,
      a.dx,
      a.dy,
      p.element,
      true,
    )
    return p.wait
  }

  step(g: Ground) {
    for (let i = this.active.length - 1; i >= 0 && g.live; i--) {
      const f = this.active[i]
      if (!f) break // a kill can take Liv through a gate, clearing every stroke
      if (++f.age <= 0) continue
      if (this.advance(f, g) && this.active[i] === f) this.recycle(i)
    }
  }

  private advance(f: FieldStroke, g: Ground) {
    // The cord stays in the player's hand through the entire outward and
    // return sweep. Other flights retain their world-space launch position.
    if (f.p.id === 'stormlash') {
      f.ox = g.player.x
      f.oy = g.player.y
    }
    const { p, age, ox, oy, dx, dy } = f
    const u = Math.min(1, age / p.duration)
    switch (p.id) {
      case 'stormheron': {
        // Bank at full extension. The swept lane still hits a small target
        // between frames and cannot double hit during the turn.
        const back = age > p.duration
        const t = back ? 2 - age / p.duration : u
        const d = p.reach * Math.sin(Math.PI * .5 * t)
        const x = f.x, y = f.y
        f.x = ox + dx*d
        f.y = oy + dy*d
        f.z = .72 + .81*(2*t - 1)**2
        if (age === p.duration + 1) f.seen.clear()
        this.line(f, g, x, y, f.x, f.y, p.r, back ? (p.form ? .8 : .45) : 1, back ? -dx : dx, back ? -dy : dy)
        return age >= 2 * p.duration
      }
      case 'saltspire': {
        const rise = age - p.duration
        if (!rise) {
          this.burst(f, g, 1)
          if (g.live) g.sign(p.id, f.x, f.y, p.r, dx, dy, p.element, false)
        }
        // Keep the solid visible after contact. It can no longer do damage.
        if (rise >= 0) f.z = Math.min(1, (rise+1) / 3, (20-rise)/11)
        return rise >= 20
      }
      case 'knifeflight':
      case 'ghostbow': {
        const bow = p.id === 'ghostbow'
        const speed = bow ? 0.62 : 0.43
        if (bow && age === 1 && f.index) {
          const next = aim(g, ox, oy, p.reach, true)
          if (next) direct(f, next.x - ox, next.y - oy)
        }
        const d = Math.min(p.reach, age * speed)
        f.z = bow ? 1.42 - (0.5 * d) / p.reach : 1.13 - 0.42 * (d / p.reach) ** 2
        const ax = f.x,
          ay = f.y
        f.x = ox + f.dx * d
        f.y = oy + f.dy * d
        // Front-to-back entry, independent of pool order. A thin blade must
        // not hit the back row just because it has the highest slot number.
        while (g.live && f.hits < p.span) {
          let first: Enemy | undefined,
            nearest = Infinity
          for (const e of g.foes) {
            if (!e.active || f.seen.has(bodyKey(e))) continue
            const x = e.x - ax,
              y = e.y - ay,
              r = e.radius + p.r
            const across = x * f.dy - y * f.dx
            if (Math.abs(across) > r) continue
            const along = x * f.dx + y * f.dy
            if (along < -r || along > speed + r) continue
            const extent = Math.sqrt(r * r - across * across)
            const entrance = Math.max(0, along - extent)
            if (along + extent >= 0 && entrance <= d - (age - 1) * speed && entrance < nearest) {
              first = e
              nearest = entrance
            }
          }
          if (!first) break
          const bonus = bow
            ? (p.echo && f.index === p.count - 1 ? 1.4 : 1) * (p.form && f.hits ? 1.5 : 1)
            : (p.echo && first.health < first.maxHealth * 0.5 ? 1.35 : 1) * (p.form && !f.hits ? 1.25 : 1)
          g.sign(p.id, first.x, first.y, p.r, f.dx, f.dy, p.element, false)
          this.hit(f, g, first, bonus, f.dx, f.dy)
        }
        return f.hits >= p.span || d >= p.reach
      }
      case 'waspnest': {
        const e = f.prey
        if (!e?.active || bodyKey(e) !== f.key) return true
        const d = Math.hypot(e.x - f.x, e.y - f.y)
        direct(f, e.x - f.x, e.y - f.y)
        const step = Math.min(0.255, d)
        f.x += f.dx * step
        f.y += f.dy * step
        f.z = 0.86 + 0.16 * Math.sin(age * 0.41 + f.index)
        if (d > step + e.radius + 0.09) return age * 0.255 > p.r * 1.65
        const poisoned = e.statusElement === 'poison' && e.statusTime > 0
        g.sign(p.id, e.x, e.y, 0.16, f.dx, f.dy, p.element, false)
        this.hit(f, g, e, (poisoned && p.echo ? 1.45 : 1) * (p.form && !f.index ? 1.6 : 1), f.dx, f.dy)
        return true
      }
      case 'ramshead': {
        const ax = f.x,
          ay = f.y,
          d = p.reach * u * u
        f.x = ox + dx * d
        f.y = oy + dy * d
        this.line(f, g, ax, ay, f.x, f.y, p.r, 1 + 0.5 * u * u, dx, dy)
        return u === 1
      }
      case 'skyaxe':
      case 'fusepot':
      case 'stonehail': {
        const grenade = p.id === 'fusepot',
          axe = p.id === 'skyaxe'
        if (grenade || axe) {
          f.x = ox + (f.tx - ox) * u
          f.y = oy + (f.ty - oy) * u
          // The fuse loses energy on the first bounce. The axe tumbles
          // across one uninterrupted parabola and bites the ground blade first.
          const h = grenade && u > 0.7 ? (u - 0.7) / 0.3 : grenade ? u / 0.7 : u
          f.z = grenade && u > 0.7 ? 0.14 + 1.5 * h * (1 - h) : 0.14 + (1 - h) * 0.93 + (axe ? 11 : 6) * h * (1 - h)
        } else f.z = 0.23 + 4.77 * (1 - u * u)
        if (age < p.duration) return false
        if (axe) {
          const back = p.form ? p.span : 0.95
          this.line(f, g, f.x - dx * back, f.y - dy * back, f.x + dx * p.span, f.y + dy * p.span, p.r, 1, dx, dy)
        } else {
          if (age !== p.duration && age !== p.duration + 11) return false
          if (age > p.duration) f.seen.clear()
          this.burst(f, g, age > p.duration ? 0.4 : 1)
        }
        if (g.live)
          g.sign(p.id, f.x, f.y, p.r, dx, dy, p.element, false, axe ? (p.form ? -p.span : p.span) : undefined)
        return !grenade || !p.form || age > p.duration
      }
      case 'dustdevil': {
        const t = age / p.duration
        f.x = ox + (f.tx - ox) * t
        f.y = oy + (f.ty - oy) * t
        if (age % p.duration === 0) {
          f.seen.clear()
          this.burst(f, g, p.echo && age === p.count * p.duration ? 1.55 : 1)
        }
        return age >= p.duration * p.count
      }
      case 'glassharp': {
        const reach = p.reach * u,
          rear = (p.reach * (age - 1)) / p.duration
        for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
          const e = g.foes[i]
          if (!e?.active || f.seen.has(bodyKey(e))) continue
          const x = e.x - ox,
            y = e.y - oy,
            d = Math.hypot(x, y)
          if (d - e.radius > reach || d + e.radius < rear) continue
          const gain = (f.index ? 0.55 : 1) * (p.echo && d > p.reach * 0.67 ? 1.4 : 1)
          this.hit(f, g, e, gain, x / (d || 1), y / (d || 1))
        }
        return u === 1
      }
      case 'stormlash': {
        if (age === p.duration + 1) f.seen.clear()
        const a = lashAngle(f, age)
        const angle = (p.span * Math.PI) / 180 / p.duration
        // Sweep across this tick as well as along the cord, so the tip
        // cannot jump clear over a small target on a wide arc.
        const middle = (lashAngle(f, age - 1) + a) * 0.5
        const nx = Math.cos(middle),
          ny = Math.sin(middle)
        f.x = ox + Math.cos(a) * p.reach
        f.y = oy + Math.sin(a) * p.reach
        for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
          const e = g.foes[i]
          if (!e?.active || f.seen.has(bodyKey(e))) continue
          const x = e.x - ox,
            y = e.y - oy,
            d = Math.hypot(x, y)
          const r = e.radius + 0.09
          if (
            d > p.reach + r ||
            (d > r && (x * nx + y * ny < 0 || Math.abs(x * ny - y * nx) > r + d * Math.sin(angle * 0.5)))
          )
            continue
          const gain = (d >= (p.reach * 2) / 3 ? 1.45 : 1) * (age > p.duration ? 0.45 : 1)
          this.hit(f, g, e, gain, nx, ny)
        }
        return age >= p.count * p.duration
      }
    }
  }

  private line(
    f: FieldStroke,
    g: Ground,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    width: number,
    gain: number,
    dx: number,
    dy: number,
  ) {
    const p = f.p
    for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
      const e = g.foes[i]
      if (!e?.active || f.seen.has(bodyKey(e)) || lineDistance(e.x, e.y, ax, ay, bx, by) > width + e.radius)
        continue
      const bonus =
        p.id === 'skyaxe'
          ? p.echo && Math.hypot(e.x - f.x, e.y - f.y) <= width + e.radius
            ? 1.4
            : 1
          : p.echo && weighty(e)
            ? 1.35
            : 1
      this.hit(f, g, e, gain * bonus, dx, dy)
    }
  }

  private burst(f: FieldStroke, g: Ground, gain: number) {
    const p = f.p
    for (let i = g.foes.length - 1; i >= 0 && g.live; i--) {
      const e = g.foes[i]
      if (!e?.active || f.seen.has(bodyKey(e))) continue
      const x = e.x - f.x,
        y = e.y - f.y,
        d = Math.hypot(x, y)
      if (d > p.r + e.radius) continue
      const bonus =
        p.id === 'stonehail'
          ? (p.echo && weighty(e) ? 1.35 : 1) * (p.form && !f.index ? 1.3 : 1)
          : (p.id === 'fusepot' || p.id === 'saltspire') && p.echo && d < p.r * 0.5
            ? 1.4
            : 1
      this.hit(f, g, e, gain * bonus, d ? x / d : f.dx, d ? y / d : f.dy)
    }
  }

  private hit(f: FieldStroke, g: Ground, e: Enemy, gain: number, dx: number, dy: number) {
    const key = bodyKey(e),
      p = f.p
    f.seen.add(key)
    f.hits++
    g.strike(e, p.damage * gain, p.id, p.element, dx, dy)
    if (!g.live || !e.active || bodyKey(e) !== key) return
    if (p.id === 'glassharp' && (p.form || f.index)) e.chill = Math.max(e.chill, p.form ? 1.45 : 0.78)
    if (weighty(e)) return
    if (p.id === 'stormlash' && p.echo) e.held = Math.max(e.held, 0.42)
    if (p.id === 'saltspire') e.held = Math.max(e.held, p.form ? .95 : .45)
    if (p.id === 'ramshead' && p.form) e.held = Math.max(e.held, 0.65)
    const push = p.id === 'ramshead' ? 8 : p.id === 'fusepot' ? 5 : p.id === 'dustdevil' ? (p.form ? -8 : -4.5) : 0
    if (push) {
      e.knockX = dx * push
      e.knockY = dy * push
    }
  }
}
