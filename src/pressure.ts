import type { CombatEvent } from './combat.ts'
// The pressure front is a visual echo. Combat resolves once, at contact.
export const FRONT_SPEED = 18
export function ballisticBurst(event: CombatEvent) {
  return (
    event.type === 'explosion' &&
    !event.source &&
    (event.weapon === 'rocket' || event.weapon === 'mortar' || event.weapon === 'censer')
  )
}
