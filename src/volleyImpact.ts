import { directWeapon } from './impactMotion.ts'
import type { CombatEvent } from './combat.ts'

// A tight cluster knocks the whole animal off its paws. A stray pellet
// takes the local head/shoulder/leg response even on a killing shot.
// Sunjaw's opening distance is selected by the equipped weapon upgrades.
export function tightVolley(e: Partial<CombatEvent>) {
  const weapon = directWeapon(e)
  if (weapon !== 'shotgun' && weapon !== 'blunderbuss' && weapon !== 'sunjaw' &&
      weapon !== 'saltshot' && weapon !== 'cindermaw') return false
  if (weapon === 'sunjaw' && e.openedPayload !== undefined) return e.openedPayload
  return (e.pelletTravel ?? 0) <= (weapon === 'sunjaw' ? 2.4 : 4.5) || (e.grouping ?? 0) >= 3
}
