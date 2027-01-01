import { SPECIES } from './bestiary.ts'
import type { Enemy, HitZone } from './combat.ts'
import { isWeaver } from './weaverDamage.ts'

export type Edge = 'ring' | 'knife' | 'saw' | 'hook' | 'sweep' | 'cross'

// These same knee centres are swept by friendly projectiles in combat.ts.
export const kneeWidth = [.59, .85, .84, .59]
export const kneeDepth = [.83, .326, -.322, -.83]

/** A spell can borrow the pulse's artwork without borrowing its cutting plane. */
export function deliveryEdge(source: string, power?: string): Edge | undefined {
  if (!power) return source === 'sawthorn' ? 'hook' : undefined
  if (source !== power) return
  switch (power) {
    case 'aura': return 'ring'
    case 'knifeflight': return 'knife'
    case 'stormlash': return 'cross'
    case 'skyaxe': return 'sweep'
    case 'bloodmill': return 'saw'
    case 'blades': return 'knife'
    case 'scythe': return 'sweep'
    case 'razorwing': return 'cross'
  }
}

export function lowReach(e: Enemy) {
  // A bat can be animated above the ground even when the simulation's root
  // is resting at zero. A broken wing is only reachable after it falls.
  return !e.gilded && e.z <= .28 && (e.kind !== 'wing' || !!e.crippled || !!e.bug)
}

type Site = {
  zone: HitZone
  point: number
  side: number
  height: number
  leg?: number
  x?: number
  y?: number
}
const clamp = (x: number) => Math.min(.999, Math.max(0, x))

/** dx/dy describe edge travel (not the direction of the player). Approach
 * selects the nearer side of a locked charge. On a head-on tie the body's
 * stance is stable for its lifetime, independent of cosmetic response RNG. */
export function edgeSite(e: Enemy, edge: Edge, dx: number, dy: number,
  toX: number, toY: number, plane?: number): Site {
  const locked = (e.telegraph > 0 || e.chargeTime) && (e.chargeX || e.chargeY)
  const x = locked ? e.chargeX ?? 0 : toX, y = locked ? e.chargeY ?? 0 : toY
  const length = Math.sqrt(x*x+y*y) || 1
  const fx = x / length, fy = y / length
  const across = fy*dx - fx*dy, front = -fx*dx - fy*dy
  let side = Math.abs(across) < .001 ? ((e.id + e.generation) & 1 ? -1 : 1) : Math.sign(across)
  const low = edge === 'ring' || edge === 'saw'
  const height = low ? (edge === 'ring' ? .34 : .24) : (plane ?? .92)

  if (low && !e.denizen && isWeaver(e)) {
    const raised = e.telegraph > 0 && e.telegraph < (e.kind === 'ram' ? .53 : .39)
    let best = Infinity, leg = -1, u = 0, v = 0
    const scale = 1.91 * e.radius
    for (let i=0; i<8; i++) {
      const row = i & 3
      if (((e.missingLegs ?? 0) & (1 << i)) || (raised && !row)) continue
      const wide = kneeWidth[row] * (i < 4 ? -1 : 1), depth = kneeDepth[row]
      const a = scale * (fy*wide + fx*depth), b = scale * (fy*depth - fx*wide)
      const score = edge === 'ring' ? (a-toX)**2 + (b-toY)**2 : a*dx+b*dy
      if (score < best) { best = score; leg = i; u = a; v = b }
    }
    if (leg < 0) return { zone:'core', side, point:.08, height }
    return { zone:'leg', side:leg < 4 ? -1 : 1, point:.55, height, leg, x:e.x+u, y:e.y+v }
  }
  // Body segments, never phantom shins. A grounded, crawling flier can
  // present its head to the incoming edge, but only from the front.
  if (e.denizen === 'worm' || e.denizen === 'snake' || e.kind === 'wing' || e.bug || e.gilded) {
    const prone = e.z <= .28 && (e.crippled || e.bug || e.denizen === 'snake')
    const zone = prone && front > .8 ? 'head' : !low && Math.abs(across) > .75 &&
      !e.denizen && !e.crippled ? 'arm' : 'core'
    return { zone, point:.32 + .3*Math.abs(across), side, height:Math.max(height,e.z+.12) }
  }
  const shape = e.breed ?? e.guise
  const size = e.hunter ? 1.25 : e.denizen === 'scarab' ? .82 :
    shape ? SPECIES[shape].height * (e.bulk ?? 1) : 1.95
  const local = (height - e.z) / size
  if (low || local < .45) {
    const point = clamp((.47-local) / .44)
    const shortened = (e.legCut ?? 1) < point*.77 ? e.legSide : 0
    if (side === e.lostLeg || side === shortened) side = -side
    if (side === e.lostLeg || side === shortened) return { zone:'core', point:.08, side, height }
    const offset = side * e.radius * .43
    return { zone:'leg', point, side:side*.58, height,
      x:e.x-dx*e.radius*.65-fy*offset, y:e.y-dy*e.radius*.65+fx*offset }
  }
  if (local >= .79) return { zone:'head', point:clamp((local-.79)/.2), side, height }
  if (Math.abs(across) > .56 && e.lostArm !== side && local >= .5 && local < .76)
    return { zone:'arm', point:clamp((.76-local)/.28), side, height }
  return { zone:'core', point:clamp((local-.42)/.36), side, height }
}
