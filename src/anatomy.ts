import type { CombatEvent, HitZone } from './combat.ts'

// Proportions are local to the skinned limb, never a world-space height.
// The same contact survives crouches, rotation, a change of LOD and a fall.
export const sections = {
  head: ['neck', 'jaw', 'face', 'crown', 'horn'],
  arm: ['shoulder', 'upperArm', 'elbow', 'forearm', 'hand'],
  leg: ['hip', 'thigh', 'knee', 'shin', 'foot'],
  core: ['pelvis', 'abdomen', 'waist', 'ribs', 'chest'],
} as const
export type Section = typeof sections[HitZone][number]

export const horned = new Set(['goatman','devil','ashmaw','bockfot','wendigo','draconian','reptile','lamassu'])
export function sectionOf(zone: HitZone, amount: number, body?: string): Section {
  const part = sections[zone][Math.min(4, Math.max(0, Math.floor(amount * 5)))]
  return part === 'horn' && !horned.has(body ?? '') ? 'crown' : part
}

export type Affinity = 'bleed' | 'siphon' | 'water' | 'hex'
export function affinityOf(id: string): Affinity | undefined {
  switch (id) {
    case 'sawthorn': case 'razorwing': case 'bloodmill': case 'bleed': return 'bleed'
    case 'veindrinker': case 'soulfang': case 'redtithe': return 'siphon'
    case 'tidecoil': case 'tidefork': case 'floodgate': case 'waterfall': return 'water'
    case 'wraithbell': case 'voidloom': case 'nightveil': return 'hex'
  }
}

// Cosmetic sequence per delivery, independent of gameplay RNG, frame rate
// and target order in the render pass. Fatal and surviving blows have separate
// cycles, so a repeating five-shot kill never locks into the same death.
export class Responses {
  private cycles = new Map<string, number>()
  stamp(event: Pick<CombatEvent,'weapon'|'source'|'element'|'rank'|'round'|'powerId'|'responseVariant'|'affinity'>, fatal: boolean) {
    const source = event.powerId ?? event.source ?? event.weapon
    const key = source + '/' + (event.round ?? '') + '/' + event.element + '/' + (event.rank ?? 0) + (fatal ? '!' : '.')
    let value = this.cycles.get(key)
    if (value === undefined) {
      let hash = 17
      for (let i=0; i<key.length; i++) hash = (Math.imul(hash, 31) + key.charCodeAt(i)) >>> 0
      value = hash % 5
    }
    event.responseVariant = value
    this.cycles.set(key, (value + 3) % 5)
    event.affinity = affinityOf(source)
  }
}

// Four recent discharges cover interleaved fast volleys. Damage to a bone is
// independent of wound slots which can be evicted to paint a new entry/exit.
export class Tissue {
  private shots = new Int32Array(4)
  private types: string[] = []
  private counts = new Uint16Array(4)
  private cursor = 0
  private load = new Float32Array(6 * 5)
  reset() {
    this.counts.fill(0)
    this.cursor = 0
    this.load.fill(0)
  }
  record(event: CombatEvent, born: number | undefined, body: string | undefined, local: number) {
    const source = event.powerId ?? event.source ?? event.weapon
    let i = -1
    if (born !== undefined) for (let n = 0; n < 4; n++)
      if (this.counts[n] && this.shots[n] === born && this.types[n] === source) { i = n; break }
    if (i < 0 && born !== undefined) {
      i = this.cursor++ % 4
      this.types[i] = source
      this.shots[i] = born
      this.counts[i] = 0
    }
    event.strikeCount = i < 0 ? 1 : ++this.counts[i]
    const z = event.zone
    const right = (event.eccentricity ?? 0) >= 0 ? 1 : 0
    const limb = z === 'core' ? 0 : z === 'head' ? 1 : z === 'arm' ? 2 + right : 4 + right
    event.limbPoint = Math.min(.999, Math.max(0,local))
    event.section = sectionOf(z, event.limbPoint, body)
    const site = 5 * limb + Math.floor(5 * event.limbPoint)
    const force = (event.trauma ?? 0) * (event.perforated ? .76 : 1)
    event.tissue = this.load[site] = Math.min(1.5, this.load[site] + force)
  }
}

export function localPoint(e: CombatEvent) {
  // Avoid a common centre for a crowd, but keep the same contact when an
  // entry deepens. The ballistic sampler already supplied the spread.
  if (e.scatter !== undefined) return (e.scatter + 1) * .5
  const bias = ((e.targetId ?? 0) * 13 + (e.targetGeneration ?? 0) * 7) % 17
  return ((e.responseVariant ?? 2) + (.1 + bias / 21)) / 5
}

export function meteorContact(radial: number): HitZone {
  return radial < .14 ? 'head' : radial < .44 ? 'core' : radial < .66 ? 'arm' : 'leg'
}

// Stacked wounds add their own damage
// over exactly 90 ticks. A subsequent shot cannot extend the previous dose.
export class Bleeding {
  private due = new Float64Array(90)
  private cursor = 0
  private rate = 0
  remaining = 0
  add(amount: number) {
    if (!(amount > 0)) return
    this.due[this.cursor] += amount / 90
    this.rate += amount / 90
    this.remaining = 90
  }
  drain() {
    if (!this.remaining) return 0
    const loss = this.rate
    this.cursor = (this.cursor + 1) % 90
    this.rate = Math.max(0, this.rate - this.due[this.cursor])
    this.due[this.cursor] = 0
    if (!--this.remaining) this.rate = 0
    return loss
  }
}
