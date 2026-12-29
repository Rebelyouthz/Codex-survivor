import type { Strike } from './bestiary.ts'
import type { CombatEvent, WeaponId } from './combat.ts'
import { reactionClip, type Collection } from './meshImpacts.ts'
import { canJump } from './electric.ts'

export type MeshyAction = 'idle' | 'walk' | 'run' | 'crawl' | 'attack' | 'hit' | 'death'
export interface MeshyTake {
  body: string
  action: MeshyAction
  /** Opaque ID in the caller's verified Meshy library. */
  clip: string
  /** All tags must match. No tags means a general take for this body and action. */
  tags?: readonly string[]
  /** Complete, verified reaction pack. Generic take lists use tags only. */
  captures?: Collection
}
export interface MeshyTrack extends MeshyTake {
  seconds: number
  /** Seconds into a strike when damage resolves. */
  contact: number
  /** Ground covered per gait cycle in body heights. */
  stride: number
}
export interface MeshyMotion {
  body: string
  action: MeshyAction
  move?: string
  strike?: Pick<Strike, 'clip'> & Partial<Pick<Strike, 'shape'>>
  event?: Partial<CombatEvent>
  seed?: number
  previous?: string
  recent?: string[]
}

// Physical means of delivery, independent of ammunition and of the element.
const delivery = {
  pistol: 'bullet', rifle: 'bullet', smg: 'bullet', machineGun: 'bullet', revolver: 'bullet',
  repeater: 'bullet', nailer: 'bullet', railgun: 'bullet', keelbolt: 'bullet', cinderlock: 'bullet',
  hornetgun: 'bullet', glacerifle: 'bullet', viper: 'bullet',
  sawthorn: 'blade', veindrinker: 'bullet', tidecoil: 'blunt', wraithbell: 'magic', cindermaw: 'scatter',
  shotgun: 'scatter', blunderbuss: 'scatter', saltshot: 'scatter', shard: 'scatter', frost: 'scatter',
  longbow: 'shaft', crossbow: 'shaft', foldbow: 'shaft', harpoon: 'shaft', sunspike: 'shaft',
  katana: 'blade', chakram: 'blade', sun: 'blade', censer: 'blunt',
  rocket: 'explosion', mortar: 'explosion', prism: 'beam', glassgun: 'beam', flame: 'flame',
  storm: 'magic', lantern: 'magic',
} satisfies Record<WeaponId, string>

function directWeapon(e: Partial<CombatEvent>) {
  if (e.lingering) return
  // Contact effects inherit the equipped weapon for rendering. A pet bite,
  // falling meteor or chained discharge must not play that weapon's take.
  const source = e.source
  const ordnance = source === 'explosion' && (e.weapon === 'rocket' || e.weapon === 'mortar')
  const direct = !e.powerId && (ordnance || !source || source === e.weapon ||
    source === 'launch' || source === 'air' || source === 'execution')
  return direct && e.weapon !== 'enemy' ? e.weapon : undefined
}

export function deliveryOf(e: Partial<CombatEvent>) {
  const weapon = directWeapon(e)
  return weapon && delivery[weapon]
}

// Tags describe what happened. They never name or construct replacement animations.
// Namespaced tags disambiguate e.g. ammo:electric and element:electric.
function facts(m: MeshyMotion) {
  const values = new Map<string, number>()
  const put = (value: string, priority: number) => values.set(value, Math.max(priority, values.get(value) ?? 0))
  function name(key: string, value: string | undefined, priority: number) {
    if (!value) return
    const id = value.toLowerCase()
    put(id, priority)
    put(key + ':' + id, priority)
  }
  // A named flinch or collapse is a useful hint only. The actual damage
  // source and wound have priority over a generic stumble on the same body.
  name('move', m.move, m.action === 'hit' || m.action === 'death' ? 18 : 90)
  if (m.action === 'attack') {
    const clip = m.strike?.clip, shape = m.strike?.shape ?? m.event?.strike
    name('clip', clip, 70)
    name('shape', shape, 22)
    const style = (clip ?? m.move)?.toLowerCase()
    if (style === 'dieknees') {
      put('kneel', 60)
      return values
    }
    if (style === 'cast' || style === 'magic' || style === 'howl') put('magic', 50)
    if (style === 'shoot' || style === 'ranged' || style === 'cast' || shape === 'volley') put('ranged', 35)
    else if (!values.has('magic') && (style || shape)) put('melee', 10)
    if (style === 'pounce' || shape === 'leap') {
      put('leap', 45)
      put('charge', 35)
    }
    if (style === 'stab' || (shape === 'line' && !values.has('ranged'))) put('thrust', 45)
    else if (style === 'sword' || style === 'cut' || style === 'swing' || style === 'chop' || style === 'scythe')
      put('slash', 40)
    if (style === 'slam' || style === 'chop' || style === 'swing' || shape === 'disc')
      put('heavy', shape === 'disc' || style === 'chop' ? 50 : 30)
    else if (style === 'slash' || style === 'cut' || style === 'claw') put('light', 25)
    return values
  }
  const e = m.event
  if (!e || (m.action !== 'hit' && m.action !== 'death')) return values
  if (e.lingering) {
    name('element', e.element, 45)
    return values
  }
  const source = e.source
  const ordnance = source === 'explosion' && (e.weapon === 'rocket' || e.weapon === 'mortar')
  const weapon = directWeapon(e)
  const family = weapon && delivery[weapon]
  name('zone', e.zone, 38)
  name('element', e.element, e.element === 'physical' ? 4 : 45)
  name('weapon', weapon, 64)
  name('power', e.powerId, 86)
  if (source && source !== e.weapon) name('source', source, 60)
  if (e.powerId || source === 'spell') put('magic', 24)
  if (e.powerId === 'blades' || e.powerId === 'scythe') put('blade', 40)
  if (e.powerId === 'meteor' || e.powerId === 'twinfall' || source === 'explosion') put('explosion', 50)
  if (source === 'shatter') put('shatter', 95)
  if (source === 'round-arc' || (weapon && !ordnance && (e.round === 'electric' ||
      (e.element === 'electric' && (weapon === 'rocket' || canJump(weapon)))))) put('electric-round', 80)
  if (family) put(family, 32)
  if (weapon === 'katana') {
    name('cut', e.bladeCut || (source === 'launch' ? 'rising' : undefined), 74)
    if (e.bladeCut === 'stab') put('thrust', 48)
    else put('slash', 46)
  }
  if (family === 'bullet' || family === 'scatter' || family === 'shaft') {
    put('ranged', 10)
    name('ammo', e.round, e.round === 'standard' ? 8 : 74)
    if (e.perforated || e.exitX !== undefined) put('exit', 36)
    if (values.has('exit') || (e.priorPasses ?? 0) > 0) put('piercing', 35)
    if ((e.grouping ?? 0) > 1 || (e.volleySize ?? 0) > 1) put('burst', 28)
    if (family === 'scatter' && e.pelletTravel !== undefined)
      put(e.pelletTravel < (weapon === 'shotgun' ? 4.75 : 3.75) ? 'near' : 'far', 38)
  }
  if (e.rank && (e.powerId || weapon)) put('rank:' + e.rank, 14)
  if (e.primed) put('primed', 22)
  if (e.message?.toLowerCase().includes('critical')) put('critical', 30)
  if (e.eccentricity) put(e.eccentricity < 0 ? 'left' : 'right', 10)
  // Use relative trauma rather than raw event.power, which stores the foe's
  // base health on death. Keep the impact class across the hit/kill pair.
  if (e.trauma !== undefined) put(e.trauma >= .32 ? 'heavy' : 'light', 20)
  else if (values.has('explosion') || values.has('near') || weapon === 'railgun' || weapon === 'censer') put('heavy', 20)
  else if (values.has('far') || weapon === 'pistol' || weapon === 'smg') put('light', 20)
  return values
}

// Stable cosmetic tie-break independent of streaming order and combat RNG.
function variation(clip: string, seed: number) {
  let n = seed
  for (let i = 0; i < clip.length; i++) n = Math.imul(n ^ clip.charCodeAt(i), 0x9e3779b1)
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b)
  return (n ^ (n >>> 13)) >>> 0
}

/** Resolve once on action entry. The caller supplies only imported, available
 * takes for rigged bodies. Return the original record or no match. */
export function selectMeshyAction<T extends MeshyTake>(takes: readonly T[], m: MeshyMotion): T | undefined {
  if (!m.body || !takes.length) return
  const e = m.event
  const seed = m.seed ?? 0
  const roll = (seed | 0) ^ ((seed % 1) * 0x100000000) ^ Math.imul(e?.targetId ?? 0, 257) ^
    Math.imul(e?.targetGeneration ?? 0, 8191) ^ (e?.woundId ?? 0)
  let available: ReturnType<typeof facts> | undefined
  let requested: string | undefined
  let best: T | undefined
  let high = -Infinity, tie = 0
  candidates: for (const take of takes) {
    if (take.body !== m.body || take.action !== m.action || !take.clip.trim()) continue
    if (take.captures && e && (m.action === 'hit' || m.action === 'death')) {
      // These catalogues already resolve the event to five actual takes.
      // No allocation, tag scoring or random draw in the hot path.
      requested ??= reactionClip(take.captures, m.action, e, deliveryOf(e), m.previous, m.recent)
      if (take.clip === requested) return take
      continue
    }
    let score = 0
    if (take.tags?.length) {
      available ??= facts(m)
      for (const tag of take.tags) {
        const points = available.get(tag.toLowerCase())
        if (!points) continue candidates
        score += points
      }
    }
    if (score < high) continue
    const pick = take.clip === m.previous ? -1 : variation(take.clip, roll)
    if (score === high && pick <= tie) continue
    high = score
    tie = pick
    best = take
  }
  return best
}
