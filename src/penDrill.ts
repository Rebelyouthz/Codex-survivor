import { passiveWeight } from './refinement.ts'
import {
  rearThreat,
  sniff,
  jointTarget,
  fetchDrop,
  laneForce,
  leadRange,
  fetchRange,
  fellRange,
  wingDelay,
  wingRecovery,
  rearRange,
  scentRange,
  fellDamage,
  type Aim,
} from './packTactics.ts'

export const calls = ['fetch-find', 'fell-joint', 'lead-home'] as const
export const instincts = ['watch-eye', 'trail-nose', 'wing-guard'] as const
export type Call = (typeof calls)[number]
export type Instinct = (typeof instincts)[number]
export type Card = Call | Instinct

export const directions = [0, 120, -90]
const radians = Math.PI / 180
export function bearing(degrees: number): Aim {
  return { x: 0, y: 0, aimX: Math.sin(degrees * radians), aimY: -Math.cos(degrees * radians) }
}
export function reach(card: Card, rank: number) {
  const w = passiveWeight(rank)
  switch (card) {
    case 'fetch-find':
      return fetchRange(w)
    case 'fell-joint':
      return fellRange
    case 'lead-home':
      return leadRange(w)
    case 'watch-eye':
      return rearRange(w)
    case 'trail-nose':
      return scentRange(w)
    case 'wing-guard':
      return 0
  }
}

export function lesson(card: Card, rank: number, round: number) {
  const w = passiveWeight(rank)
  const angle = directions[round % directions.length]
  const radius = reach(card, rank)
  // Place the targets across the full dial as the viewing radius grows with rank.
  const extent = card === 'fetch-find' || card === 'trail-nose' || card === 'watch-eye' ? radius / reach(card, 1) : 1
  const pos = (side: number, forward: number) => {
    const { aimX, aimY } = bearing(angle)
    side *= extent
    forward *= extent
    return { x: aimX * forward - aimY * side, y: aimY * forward + aimX * side }
  }
  const drop = (label: string, kind: 'find' | 'ore' | 'xp' | 'wood', side: number, forward: number) => ({
    ...pos(side, forward),
    label,
    kind,
    landed: true,
    claimed: false,
  })
  const post = (label: string, side: number, forward: number, kind: 'grunt' | 'brute' | 'wing' = 'grunt') => ({
    ...pos(side, forward),
    label,
    kind,
    active: true,
    radius: 0.4,
    telegraph: 0.6,
    chargeTime: 0,
  })
  const focus = bearing(angle)
  const ward = wingDelay(w)
  const target = round % directions.length === 1 ? -1 : 1
  const drops =
    card === 'fetch-find'
      ? [drop('XP', 'xp', 0, 2.85), drop('Ore', 'ore', -2.6, -2), drop('Gear', 'find', target * 1.25, 5.55)]
      : [drop('XP', 'xp', 2.5, 1.8), drop('Wood', 'wood', -target * 3.1, -3.3), drop('Ore', 'ore', target * 1.7, -2.5)]
  const posts =
    card === 'lead-home'
      ? [post('Left post', -1.25, 2.4), post('Right post', 1.25, 2.4), post('Heavy post', 0, -2.9, 'brute')]
      : card === 'watch-eye'
        ? [post('Front', 0, 2.6), post('Left flank', -3, -3.1), post('Right flank', 2, -1.7)]
        : card === 'wing-guard'
          ? [post('First dive', -target * 2.7, 2.6, 'wing'), post('Second dive', target * 2.7, 2.6, 'wing')]
          : [post('Close post', 0, 3.8), post('Far post', 0, 7.3), post('Side post', -target * 3.5, -1.6)]
  const isCall = (calls as readonly string[]).includes(card)
  const markers = card === 'fetch-find' || card === 'trail-nose' ? drops : posts
  const signal =
    card === 'watch-eye'
      ? posts.indexOf(rearThreat(focus, posts, w)!)
      : card === 'trail-nose'
        ? drops.indexOf(sniff(focus, drops, w)!)
        : card === 'wing-guard'
          ? 0
          : -1
  // The first Shrike triggers the guard. The second follows 0.4 seconds later.
  const answer = card === 'wing-guard' ? [0, 24].findIndex((tick) => tick > 0 && tick < wingRecovery(0, w)) : signal
  const goal = card === 'fetch-find' ? [2] : card === 'fell-joint' ? [0] : card === 'lead-home' ? [0, 1] : [answer]
  const help = {
    'fetch-find': 'Bring back the gear. It beats closer XP in the cone.',
    'fell-joint': 'Strike the near post. The first leg on your line takes the hit.',
    'lead-home': 'Aim between the straw posts and call. Iron holds its ground.',
    'watch-eye': 'Tap the marked threat behind your aim. Red shows the nearest wind-up.',
    'trail-nose': 'Collect the marked supply. Gold tracks nearby material and ignores XP.',
    'wing-guard': 'Your companion stopped one dive. Tap the bird that can still hit you.',
  }[card]
  const result = {
    'fetch-find': 'Gear retrieved. Other drops stay where they landed.',
    'fell-joint': fellDamage(w) + ' base damage. The first target slows for 2 s.',
    'lead-home': 'Both posts moved. The heavy target resists the push.',
    'watch-eye': 'Rear threat spotted. Watch Eye warns you but cannot block the attack.',
    'trail-nose': 'Ore collected. The trail is a guide. You still pick it up.',
    'wing-guard': 'Second dive identified. Wing Guard recovers in ' + Number(ward.toFixed(2)) + ' s.',
  }[card]
  const resolve = (degrees: number, chosen = -1) => {
    const aim = bearing(degrees)
    const forces = posts.map((p) => (card === 'lead-home' ? laneForce(aim, p, radius) : 0))
    const hits =
      card === 'fetch-find'
        ? [drops.indexOf(fetchDrop(aim, drops, w)!)]
        : card === 'fell-joint'
          ? [posts.indexOf(jointTarget(aim, posts)!)]
          : card === 'lead-home'
            ? forces.map((n, i) => (n ? i : -1))
            : [chosen]
    const ok = goal.every((n) => hits.includes(n))
    const found = hits.find((n) => n >= 0)
    const miss = !isCall
      ? card === 'wing-guard'
        ? 'That dive is already blocked.'
        : 'Look for the pulsing ring.'
      : found === undefined
        ? 'No target in reach. Turn the marked area towards the goal.'
        : card === 'lead-home'
          ? 'One post moved. Aim between the two.'
          : 'You reached ' + markers[found].label.toLowerCase() + '. Adjust your aim.'
    return { ok, hits, forces, text: ok ? result : miss }
  }
  const scale = 140 / Math.max(5, card === 'lead-home' ? radius + 0.45 : radius)
  return { isCall, scale, markers, angle, signal, goal, help, radius, resolve }
}
