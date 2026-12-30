import { onWatch } from './voyage.ts'
import type { Campaign } from './campaign.ts'
import { crewNames } from './crewLessons.ts'
import { SKILL_SPOT, SKILL_TREE, TRADE_POST } from './campLayout.ts'
import { BUILDINGS } from './progression.ts'

// World metres. The actors, survey pins and conversation prompts share these anchors.
export const SERA_FIRE = { x: -2.04, y: 0.03 }
export const ELIAS_FIRE = { x: 2.04, y: 0.03 }
export const CREW_SPOT = { x: 4.06, y: -1.4 }
export const SERA_DESK = { x: SKILL_TREE.x + 1.27, y: SKILL_TREE.z + 1.04 }
export const INEZ_STALL = { x: -4.16, y: -0.75 }
type Place = { x: number; y: number }
type ResidentProfile = { campaign?: Campaign; memories: readonly string[], buildings: { home: number; shop?: number } }

export function inezSpot(profile: ResidentProfile) {
  return profile.memories.includes('trader') && (profile.buildings.shop ?? 0) >= BUILDINGS.shop.phases.length
    ? INEZ_STALL : TRADE_POST
}
export function seraSpot(profile: ResidentProfile) {
  return profile.buildings.home >= BUILDINGS.home.phases.length ? SERA_DESK : SERA_FIRE
}
/** People can move mid-visit. Use anchor identity, not coordinates or a
 * displayed name (Inez is still the Wanderer on first meeting). */
export function residentAnchor(anchor: Place, profile: ResidentProfile) {
  if (anchor === SERA_FIRE || anchor === SERA_DESK) return seraSpot(profile)
  if (anchor === TRADE_POST || anchor === INEZ_STALL) return inezSpot(profile)
  return anchor
}
export function eliasScene(memories: readonly string[]) {
  if (!memories.includes('elias-free')) return
  if (!memories.includes('elias-home')) return 'elias-home'
  if (memories.includes('a2-shard') && !memories.includes('elias-repair')) return 'elias-repair'
}
export function campPeople(profile: ResidentProfile) {
  const study = seraSpot(profile) === SERA_DESK
  const post = inezSpot(profile) === INEZ_STALL
  const people = [
    { name: 'Sera', spot: seraSpot(profile), place: study ? 'Study' : 'Fire pit' },
    { name: profile.memories.includes('trader') ? 'Inez' : 'Wanderer', spot: inezSpot(profile),
      place: post ? 'Trading Post' : 'West trail' },
  ]
  if (profile.memories.includes('elias-free'))
    people.push({ name: 'Elias', spot: ELIAS_FIRE, place: eliasScene(profile.memories) ? 'Signal ready' : 'Hearth' })
  const passenger = onWatch(profile.campaign)
  if (passenger !== undefined)
    people.push({ name: crewNames[passenger], spot: CREW_SPOT, place: 'Jetty' })
  return people
}
export function atDesk(p: Place) {
  return Math.hypot(p.x - SERA_DESK.x, p.y - SERA_DESK.y) < 0.76 &&
    Math.hypot(p.x - SKILL_SPOT.x, p.y - SKILL_SPOT.y) > SKILL_SPOT.reach
}
export function conversationSpot(p: Place, profile: ResidentProfile) {
  if (Math.abs(p.x - TRADE_POST.x) < 2.4 && Math.hypot(p.x - TRADE_POST.x, p.y - TRADE_POST.y) < 2.4)
    return TRADE_POST
  if (Math.abs(p.x) > 5.2 || p.y > 1.16 || p.y < -6.85) return
  if ((p.x - ELIAS_FIRE.x)**2 + (p.y - ELIAS_FIRE.y)**2 < 1.12**2 && profile.memories.includes('elias-free'))
    return ELIAS_FIRE
  if ((p.x - CREW_SPOT.x)**2 + (p.y - CREW_SPOT.y)**2 < 1.12**2 && onWatch(profile.campaign) !== undefined)
    return CREW_SPOT
  if ((p.x - INEZ_STALL.x)**2 + (p.y - INEZ_STALL.y)**2 < 1.02**2 && inezSpot(profile) === INEZ_STALL)
    return INEZ_STALL
  if (seraSpot(profile) === SERA_FIRE)
    return (p.x - SERA_FIRE.x)**2 + (p.y - SERA_FIRE.y)**2 < 1.12**2 ? SERA_FIRE : undefined
  if (atDesk(p)) return SERA_DESK
}
