import type { CombatEvent, HitZone, PowerEffectId, WeaponId } from './combat.ts'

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
type BleedWeapon = WeaponId | 'enemy'
class BleedRate {
  weapon?: BleedWeapon
  power?: PowerEffectId
  private due = new Float64Array(90)
  private cursor = 0
  private rate = 0
  remaining = 0
  // For automatic powers the gun in hand is only a rendering proxy.
  matches(weapon?: BleedWeapon, power?: PowerEffectId) {
    return this.power === power && (power !== undefined || this.weapon === weapon)
  }
  protected snapshot() {
    const copy = new BleedRate()
    copy.due.set(this.due)
    copy.cursor = this.cursor
    copy.rate = this.rate
    copy.remaining = this.remaining
    copy.weapon = this.weapon
    copy.power = this.power
    return copy
  }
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

// Keep the original aggregate ring as the sole damage authority, down to its
// rounding order. Only overlapping owners need additional expiry rings.
export class Bleeding extends BleedRate {
  private owners?: BleedRate[]
  override add(amount: number, weapon?: BleedWeapon, power?: PowerEffectId) {
    if (!(amount > 0)) return
    if (!this.remaining) {
      this.weapon = weapon
      this.power = power
    } else if (!this.owners && !this.matches(weapon, power)) {
      this.owners = [this.snapshot()]
    }
    if (this.owners) {
      let i = 0
      while (i < this.owners.length && !this.owners[i].matches(weapon, power)) i++
      if (i === this.owners.length) {
        const owner = new BleedRate()
        owner.weapon = weapon
        owner.power = power
        this.owners.push(owner)
      }
      this.owners[i].add(amount)
    }
    super.add(amount)
  }

  override drain() {
    const owners = this.owners
    if (owners) {
      // Largest contribution on this tick wins. Ties stay with the earlier
      // active owner. Compact in place after paying each final tick.
      let highest = -1, kept = 0
      for (let i = 0; i < owners.length; i++) {
        const owner = owners[i]
        const loss = owner.drain()
        if (loss > highest) {
          this.weapon = owner.weapon
          this.power = owner.power
          highest = loss
        }
        if (owner.remaining) owners[kept++] = owner
      }
      owners.length = kept
      if (!kept) this.owners = undefined
    }
    return super.drain()
  }
}
