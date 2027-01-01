import { SPECIES, BINDER_NAME, WEAVER_NAME, type Breed } from './bestiary.ts'
import type { ElementId, Enemy, Projectile } from './combat.ts'
import { claw } from './hunt.ts'
import { dive } from './shrike.ts'
import { guards } from './sentryCuts.ts'

export type LessonAttack =
  | { type: 'projectile'; speed: number; element: ElementId; radius: number; z: number; damage: number }
  | { type: 'strike'; breed: Breed; strike: number }
  | { type: 'swipe'; style: number }
  | { type: 'dive' }
  | { type: 'charge'; hunter: boolean; guise?: Breed }
  | { type: 'melee'; kind: 'grunt' | 'brute'; guise?: Breed; opening?: boolean; swarm?: boolean }

export function swipeWarning(style: number) {
  return style === 2 ? 0.83 : style === 1 ? 0.46 : claw.windup
}
export function meleeWarning(heavy: boolean) {
  return heavy ? 0.48 : 0.27
}
export const rushWarning = (hunter: boolean) => (hunter ? 0.78 : 0.65)

// Keep only the move, never a reference into the live enemy or projectile pools.
export function lastAttack(origin: Enemy | Projectile, opening: boolean): LessonAttack | undefined {
  if ('friendly' in origin) {
    const speed = Math.hypot(origin.vx, origin.vy)
    if (speed > 0)
      return {
        type: 'projectile',
        speed,
        element: origin.element,
        radius: origin.radius,
        z: origin.z,
        damage: origin.damage,
      }
    return
  }
  if (origin.breed && origin.strike !== undefined) return { type: 'strike', breed: origin.breed, strike: origin.strike }
  if (origin.shrike && !origin.crippled) return { type: 'dive' }
  if (origin.hunter && origin.followThrough) return { type: 'swipe', style: origin.rakeStyle ?? 0 }
  if (origin.kind === 'ram') return { type: 'charge', hunter: !!origin.hunter, guise: origin.guise }
  if (origin.kind === 'grunt' || origin.kind === 'brute')
    return {
      type: 'melee',
      kind: origin.kind,
      guise: origin.guise,
      opening: opening && origin.kind === 'grunt',
      swarm: origin.swarm,
    }
}
export const basicGuard: LessonAttack = { type: 'melee', kind: 'brute', guise: 'troll' }
export function describeAttack(move: LessonAttack) {
  switch (move.type) {
    case 'strike': {
      const foe = SPECIES[move.breed],
        s = foe.strikes[move.strike]!
      if (move.breed === 'lizard') {
        const dash = s.shape === 'leap'
        return {
          name: foe.name + (dash ? ' · Low dash' : ' · Hook cut'),
          tell: dash ? 'Guard as the knife reaches you, before the scout lands.' : 'Watch the raised elbow. Guard as the blade drops.',
          warning: s.windup,
        }
      }
      if (move.breed === 'draconian' && s.shape === 'arc') return {
        name: foe.name + ' · Claw sweep',
        tell: 'Wait for the shoulder to turn. Guard as the claws sweep in.',
        warning: s.windup,
      }
      const tells = {
        arc: 'Watch the swing enter the fan.',
        disc: 'Watch the landing circle fill.',
        line: 'Watch the point drive down the line.',
        leap: 'Catch the body in flight, before it lands.',
        volley: 'Watch the nearest shot.',
      }
      return { name: foe.name + ' · ' + s.shape, tell: tells[s.shape], warning: s.windup }
    }
    case 'dive':
      return { name: 'Shrike · Dive', tell: 'Watch the wings fold. Catch the low pass.', warning: dive.warning }
    case 'charge':
      return {
        name: (move.hunter ? 'Skinwalker' : move.guise ? SPECIES[move.guise].name : WEAVER_NAME) + ' · Rush',
        tell: move.hunter || move.guise
          ? 'Let it cross the painted lane. Guard at contact.'
          : 'Watch the front legs. Guard as the Weaver reaches you.',
        warning: rushWarning(move.hunter),
      }
    case 'swipe':
      return {
        name: 'Skinwalker · ' + ['Rake', 'Backhand', 'Maul'][move.style],
        tell: [
          'Wait for the front claw to drop.',
          'Watch the short return swing.',
          'Wait through the long overhead lift.',
        ][move.style]!,
        warning: swipeWarning(move.style),
      }
    case 'projectile':
      return { name: move.element + ' shot', tell: 'Guard just before contact to send the shot back.', warning: 0 }
    case 'melee':
      if (move.kind === 'brute' && !move.guise) return {
        name: BINDER_NAME + ' · Hammerfall',
        tell: 'Watch both hands rise. Guard as the ivory mask dips.',
        warning: meleeWarning(true),
      }
      return {
        name:
          (move.guise ? SPECIES[move.guise].name : move.kind) +
          (move.kind === 'brute' ? ' · Heavy blow' : ' · Quick cut'),
        tell: move.kind === 'grunt' && !move.opening && move.guise && guards[move.guise]
          ? 'Guard as the blade drops. In the field, dodge behind the fan.'
          : 'Watch the wind-up. Guard as the weapon comes down.',
        warning: meleeWarning(move.kind === 'brute' || !!move.opening),
      }
  }
}
