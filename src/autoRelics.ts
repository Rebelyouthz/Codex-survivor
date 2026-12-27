import type { CardDefinition, ElementId, Enemy } from './combat.ts'
import type { Ground } from './arsenal.ts'
import { bodyKey, lineDistance } from './forms.ts'
import { powerWeight } from './refinement.ts'

export type AutoRelic = 'sunwheel' | 'bonefan' | 'frostchain' | 'scarab' | 'prismray'
export const isAutoRelic = (id: string): id is AutoRelic =>
  id === 'sunwheel' || id === 'bonefan' || id === 'frostchain' || id === 'scarab' || id === 'prismray'

export const AUTO_RELICS: (CardDefinition & { id: AutoRelic })[] = [
  { id: 'sunwheel', title: 'Sunwheel', kind: 'power', rarity: 'Rare',
    description: 'A bronze disc cuts through the nearest foe and returns to Liv. Move to steer the return cut.' },
  { id: 'bonefan', title: 'Bone Fan', kind: 'power', rarity: 'Uncommon',
    description: 'A fan of ivory spikes pierces the front line. Each foe can be struck once per fan.' },
  { id: 'frostchain', title: 'Frost Chain', kind: 'power', rarity: 'Rare',
    description: 'Ice hooks tether nearby foes, chilling them and pulling lighter bodies inward.' },
  { id: 'scarab', title: 'Scarab Swarm', kind: 'power', rarity: 'Uncommon',
    description: 'Golden beetles hunt separate targets, poisoning the most wounded first.' },
  { id: 'prismray', title: 'Prism Ray', kind: 'power', rarity: 'Epic',
    description: 'A violet beam aims at the foe with the most health and pierces everything in line.' },
]

/** One profile for the live volley, card preview and branch comparisons.
 * Radii are half-widths. Time is in fixed simulation ticks. */
export function relicStats(id: AutoRelic, rank: number, sig: number, tech: number, echo: number,
  wide: boolean, strong: boolean, form: boolean, pair: boolean, area: number) {
  const n = powerWeight(rank)
  const base = (damage: number, ticks: number, reach: number, radius: number, count: number, element: ElementId) =>
    ({ id, damage: damage * (strong ? 1.16 : 1), wait: Math.round(ticks), reach, r: radius*area, count, element,
      form, pair, tech, echo, pierce: 0, sweep: 0, back: 0, chill: 0 })
  switch (id) {
    case 'sunwheel':
      return { ...base(12+4*n,166-10*n,6+.5*n+1.5*tech,.46+.14*sig+.3*Number(wide),1,'physical'),
        back: .65+.2*echo+.15*Number(pair) }
    case 'bonefan':
      return { ...base(13+4*n,121-7*n,7+.36*n+2*echo,.115,3+2*(Number(rank>=5)+sig+Number(wide)),'physical'),
        pierce: 2+Number(rank>=6)+tech+Number(pair), sweep: form ? .28 : .54 }
    case 'frostchain':
      return { ...base(15+4.4*n,155-9*n,5.6+.32*n+1.5*tech,.15,1+Number(rank>=3)+sig+Number(wide),'ice'),
        chill: 1.45+.1*n+.7*echo+.45*Number(pair) }
    case 'scarab':
      return base(10+3.1*n,145-9*n,8+.35*n+2*tech,.13,2+Number(rank>=4)+sig+Number(wide)+Number(pair),'poison')
    case 'prismray':
      return base(22+6*n,168-11*n,9+.5*n+2*tech,.22+.04*n+.15*sig+.22*Number(wide)+.18*Number(pair),1,'electric')
  }
}

type Profile = ReturnType<typeof relicStats>
class Flight {
  spec!: Profile
  startX = 0
  startY = 0
  x = 0
  y = 0
  dx = 0
  dy = 0
  distance = 0
  age = 0
  returning = false
  target?: Enemy
  key = 0
  hits = 0
  victims!: Set<number>
}

// Flights are pooled. A volley shares a single hit ledger, so standing on
// the fan's origin cannot deliver nine hits and dead slots can be reused.
export class AutoRelics {
  readonly active: Flight[] = []
  private readonly free: Flight[] = []
  clear() {
    while (this.active.length) this.recycle(this.active.length-1)
  }

  private recycle(i: number) {
    const shot = this.active[i]
    const tail = this.active.pop()!
    if (shot !== tail) this.active[i] = tail
    shot.target = undefined
    this.free.push(shot)
  }

  private select(id: AutoRelic, g: Ground, reach: number, exclude?: Set<number>) {
    let pick: Enemy | undefined, best = Infinity
    for (const foe of g.foes) {
      if (!foe.active || exclude?.has(bodyKey(foe))) continue
      const d = (foe.x-g.player.x)**2 + (foe.y-g.player.y)**2
      if (d > reach*reach) continue
      const score = id === 'scarab' ? foe.health / foe.maxHealth : id === 'prismray' ? -foe.health : d
      if (score < best) { best = score; pick = foe }
    }
    return pick
  }

  cast(id: AutoRelic, rank: number, g: Ground) {
    if (!g.live || !g.foes.length) return
    const spec = relicStats(id,rank,g.path(id,'signature'),g.path(id,'technique'),g.path(id,'echo'),
      g.tuned(id,0),g.tuned(id,1),!!g.form?.(id),g.fused(id),g.area)
    const first = this.select(id,g,spec.reach)
    if (!first) return
    const { x, y } = g.player
    const aim = Math.atan2(first.y-y,first.x-x)
    const tracking = id === 'scarab' || id === 'frostchain'
    const victims = new Set<number>()
    const chosen = tracking ? new Set<number>() : undefined
    for (let i=0; i<spec.count; i++) {
      const target = !tracking || i === 0 ? first : this.select(id,g,spec.reach,chosen)
      if (!target) break
      chosen?.add(bodyKey(target))
      const a = tracking ? Math.atan2(target.y-y,target.x-x) : aim+spec.sweep*(2*i/Math.max(1,spec.count-1)-1)
      const shot = this.free.pop() ?? new Flight()
      shot.spec = spec
      shot.startX = shot.x = x
      shot.startY = shot.y = y
      shot.dx = Math.cos(a)
      shot.dy = Math.sin(a)
      shot.distance = shot.age = shot.hits = 0
      shot.returning = false
      shot.target = tracking ? target : undefined
      shot.key = bodyKey(target)
      shot.victims = victims
      this.active.push(shot)
    }
    g.sign(id,x,y,spec.r,Math.cos(aim),Math.sin(aim),spec.element,true)
    return spec.wait
  }

  step(g: Ground) {
    for (let i=this.active.length-1; i>=0 && g.live; i--) {
      const shot = this.active[i]
      const done = this.advance(shot,g)
      // A boss transition can clear the entire field during a hit.
      if (done && this.active[i] === shot) this.recycle(i)
    }
  }

  private advance(shot: Flight, g: Ground) {
    const { spec:s, target } = shot
    const id = s.id
    shot.age++
    if (id === 'prismray' && shot.age > 1) return shot.age > 10
    if (target && (!target.active || bodyKey(target) !== shot.key)) return true
    const speed = id === 'sunwheel' ? .31 : id === 'bonefan' ? .46 : id === 'scarab' ? .245 : .55
    const end = target ?? (shot.returning ? g.player : undefined)
    let step = id === 'prismray' ? s.reach : Math.min(speed,s.reach-shot.distance)
    let arrived = false
    if (end) {
      const dx = end.x-shot.x, dy = end.y-shot.y
      const distance = Math.hypot(dx,dy)
      arrived = distance <= speed
      if (distance > 0) { shot.dx = dx/distance; shot.dy = dy/distance }
      step = Math.min(distance,speed)
    }
    const ax = shot.x, ay = shot.y
    shot.x += shot.dx*step
    shot.y += shot.dy*step
    shot.distance += step
    if (target) {
      if (arrived || Math.hypot(shot.x-target.x,shot.y-target.y) <= s.r+target.radius) {
        this.contact(shot,target,g)
        return true
      }
      return shot.distance > s.reach*1.5
    }
    // A hit can remove the current foe by swapping in the last one. Reverse
    // iteration avoids skipping any body in a packed lane.
    for (let i=g.foes.length-1; i>=0 && g.live; i--) {
      const foe = g.foes[i]
      if (!foe?.active || shot.victims.has(bodyKey(foe))) continue
      const r = s.r+foe.radius
      if (Math.abs(foe.x-shot.x) > step+r || Math.abs(foe.y-shot.y) > step+r ||
        lineDistance(foe.x,foe.y,ax,ay,shot.x,shot.y) > r) continue
      this.contact(shot,foe,g)
      if (id === 'bonefan' && shot.hits >= s.pierce) return true
    }
    if (id === 'prismray') return false
    if (shot.returning) return arrived || shot.distance > s.reach*2
    if (shot.distance < s.reach-1e-6) return false
    if (id !== 'sunwheel') return true
    shot.returning = true
    shot.distance = 0
    shot.victims.clear()
    return false
  }

  private contact(shot: Flight, foe: Enemy, g: Ground) {
    const { spec:s, dx, dy } = shot
    const id = s.id
    shot.victims.add(bodyKey(foe))
    shot.hits++
    let damage = s.damage
    if (id === 'sunwheel' && shot.returning) damage *= s.back * (s.form ? 1.3 : 1)
    if (id === 'bonefan' && s.form && shot.hits > 1) damage *= 1.25
    if (id === 'scarab') {
      if (s.echo && foe.health < foe.maxHealth*.5) damage *= 1.25
      if (s.form && foe.statusElement === 'poison' && foe.statusTime > 0) damage *= 1.4
    }
    if (id === 'prismray') {
      if (s.echo && bodyKey(foe) === shot.key) damage *= 1.25
      if (s.form && (foe.kind === 'brute' || foe.kind === 'boss')) damage *= 1.3
    }
    g.sign(id,foe.x,foe.y,s.r,dx,dy,s.element,false)
    g.strike(foe,damage,id,s.element,dx,dy)
    if (g.live && id === 'frostchain' && foe.active && bodyKey(foe) === shot.key) {
      foe.chill = Math.max(foe.chill,s.chill)
      if (foe.kind !== 'boss' && foe.kind !== 'brute' && foe.breed !== 'king') {
        foe.knockX = -dx*4
        foe.knockY = -dy*4
        if (s.form) foe.held = Math.max(foe.held,.4)
      }
    }
  }
}
