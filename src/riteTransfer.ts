import type { WardenFinale } from './wardenFinale.ts'
import type { CombatEvent } from './combat.ts'
import type { CreatureEffects } from './creatures.ts'

/** One local impulse at contact. Preserve the simulation's feet and kill
 * attribution. Its nominal facing doesn't include the ray's vertical travel. */
export function riteTransfer(f: WardenFinale, event: CombatEvent, breed: string, quiet: boolean) {
  if (!f.struck || event.source !== f.rite.source || f.rite.body !== breed ||
    event.targetId !== f.foe.id || event.targetGeneration !== f.foe.generation) return
  const p = f.contact
  const ray = f.finisher.weapon === 'pistol'
  const from = ray ? f.prism : f.pose()
  const distance = Math.hypot(p.x-from.x, p.y-from.y) || 1
  const dx = (p.x-from.x)/distance, dy = (p.y-from.y)/distance
  const across = !ray && f.stage === 1
  const split = !ray && f.stage === 3
  const gain = quiet ? .68 : 1
  // Crown carries the head across, the prism kicks it back, the ice
  // strike drives the torso into the ground, the low thrust lifts it.
  const slope = ray ? Math.max(-1, Math.min(1,(p.z-f.prism.z)/distance)) : 0
  return {
    entry: { ...event, ...p, dx, dy, perforated: ray },
    ray, across, split, slope, gain, quiet, side: f.rite.side,
    turn: gain*f.rite.side*(across ? 1.12 : split ? .18 : ray ? 0 : -.24),
    lift: gain*(across ? .15 : split ? -1.32 : ray ? slope*.66 : .84),
    drive: gain*(across ? .81 : split ? .66 : ray ? 1.28 : 1.02),
  }
}

type Strike = NonNullable<ReturnType<typeof riteTransfer>>
type Point = { x: number; y: number; z: number }

/** Reuse the regular pool, but replace its random spread with the actual
 * transfer. Both anchors are world-space samples from the struck skin. */
export function throwRite(fx: CreatureEffects, strike: Strike, entry: Point, outlet: Point | undefined,
  gore: number, inside: Parameters<CreatureEffects['spray']>[7]) {
  const { ray, across, split, gain, slope, side, quiet } = strike
  const { dx, dy } = strike.entry
  const count = Math.round(Math.min(19,15*gore)*(quiet ? .5 : 1))
  for (let i=0; i<count; i++) {
    const fan = 2*((i*.618033989+.26)%1)-1
    const pulse = .5+.5*Math.cos(i*16.74)
    const back = ray && (!outlet || i%5 === 4)
    const point = !back && outlet ? outlet : entry
    const v = gain*(.64+.36*pulse)
    const forward = v*(ray ? back ? -1.57 : 6 : across ? .6+fan : split ? 2*fan : -1.45)
    const cross = v*(ray ? .72*fan : across ? side*(3.92+fan) :
      split ? (i%2 ? 1 : -1)*(2.56+fan) : 1.4*fan)
    const rise = ray ? forward*slope+.4*fan : v*(across ? 1.2+fan : split ? -3.2+fan : 3.56+fan)
    fx.spray(point.x,point.y,point.z,dx*forward-dy*cross,rise,dy*forward+dx*cross,
      (.055+.057*pulse)*(ray ? .71 : 1)*gain,inside)
  }
}
