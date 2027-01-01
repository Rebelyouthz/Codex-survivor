import { MAX_PASSES, remainingEnergy } from './penetration.ts'
import type { AmmoId, CombatEvent, Enemy, HitZone, WeaponId } from './combat.ts'

// Four live channels per body, just like the four material slots. A nearby
// strike must also enter the same surface. A shot from behind is a fresh hit.
export class WoundTrack {
  private zone = new Int8Array(4)
  private x = new Float32Array(4)
  private y = new Float32Array(4)
  private side = new Float32Array(4)
  private depth = new Uint8Array(4)
  private next = 0
  private sequence = 0
  scatter = 0
  anchor = 0
  channel = 0
  private heights = new Float32Array(4)

  clear() {
    this.depth.fill(0)
    this.next = this.sequence = this.scatter = this.anchor = this.channel = 0
  }

  strike(zone: HitZone, x: number, y: number, side: number, seed?: number, point?: number) {
    // Stratify the contact on the target without consuming gameplay RNG.
    let bits = Math.imul((seed ?? 0) ^ (++this.sequence * 0x9e3779b9), 0x45d9f3b)
    bits = Math.imul(bits ^ (bits >>> 16), 0x45d9f3b)
    this.scatter = point !== undefined ? point * 2 - 1 : seed === undefined ? 0 : (bits >>> 0) / 2147483648 - 1
    const key = zone === 'core' ? 1 : zone === 'head' ? 2 : zone === 'arm' ? 3 : 4
    let best = -1, error = 0.145
    for (let i = 0; i < 4; i++) {
      if (!this.depth[i] || this.zone[i] !== key || (key >= 3 && (this.side[i] < 0) !== (side < 0))) continue
      const d = (this.x[i] - x) ** 2 + (this.y[i] - y) ** 2 + 2 * (this.side[i] - side) ** 2 + .55 * (this.heights[i] - this.scatter) ** 2
      if (d < error) { error = d; best = i }
    }
    if (best >= 0) {
      // The four slots wrap, but their serial numbers never repeat within
      // a life. Recover the most recent serial assigned to this slot.
      this.channel = this.next - ((this.next - 1 - best) & 3)
      this.anchor = this.heights[best]
      return this.depth[best] = Math.min(5, this.depth[best] + 1)
    }
    const i = this.next++ % 4
    this.channel = this.next
    this.heights[i] = this.scatter
    this.anchor = this.heights[i]
    this.zone[i] = key
    this.x[i] = x
    this.y[i] = y
    this.side[i] = side
    return this.depth[i] = 1
  }
}

// A fifth hit never scales damage further. Only physical direct shots count.
// The shortest and widest rounds upset near entry, armour rounds stay narrow.
export function followUp(round: AmmoId, hits: number) {
  return 1 + (round === 'hollow' ? .04 : round === 'armor' ? .015 : .03) * Math.max(0, Math.min(4, hits - 1))
}

export const channelRadius: Record<WeaponId, number> = {
  cinderlock:.028, keelbolt:.044, hornetgun:.014, saltshot:.026, glacerifle:.023,
  sawthorn:.048, veindrinker:.024, tidecoil:.015, wraithbell:.033, cindermaw:.027,
  longbow:.017, crossbow:.032, revolver:.025, blunderbuss:.022, chakram:-.048, railgun:.038, repeater:.021,
  arcfork:.022, sunjaw:.033, thornjack:.052,
  flaregun:.034, needler:.011, slugger:.057,
  pistol: .019, smg: .014, nailer: .012, viper: .016, shard: .018, rifle: .029,
  machineGun: .026, shotgun: .023, harpoon: .037, foldbow: .021, glassgun: .027,
  flame: .031, censer: .058, storm: .022, frost: .032, mortar: .054, prism: .025,
  rocket: .063, lantern: .033, sun: -.059, sunspike: .035, katana: -.078,
}

// Smooth transition from a tight charge to individual impacts. The bore
// distance is recorded at contact, independent of where Liv is now.
function pelletFalloff(weapon: CombatEvent['weapon'], distance: number) {
  const t = Math.min(1, Math.max(0, (distance - 1) / (weapon === 'shotgun' ? 7.5 : 5.5)))
  return t*t*(3-2*t)
}

function pelletLoad(weapon: CombatEvent['weapon']) {
  return weapon === 'shotgun' || weapon === 'sunjaw' || weapon === 'blunderbuss' ||
    weapon === 'saltshot' || weapon === 'cindermaw'
}

// Cosmetic momentum only. The first three penetrations retain 75%, 85%
// and 92.5% energy respectively; the visible impulse follows speed.
export function momentum(e: CombatEvent, distance = e.pelletTravel) {
  if (e.lingering || e.powerId || (e.source && e.source !== e.weapon)) return 1
  const passes = Math.min(MAX_PASSES, Math.max(0, e.priorPasses ?? 0))
  const speed = residualSpeed[passes]
  if (distance === undefined || !pelletLoad(e.weapon)) return speed
  return speed * (1.13 - .61 * pelletFalloff(e.weapon, distance))
}
const residualSpeed = [1]
for (let i = 1; i <= MAX_PASSES; i++) residualSpeed[i] = residualSpeed[i - 1] * Math.sqrt(remainingEnergy(i))

export function transfer(e: CombatEvent, distance = e.pelletTravel) {
  const deposit = e.perforated || e.exitX !== undefined ? .76 : e.round === 'armor' ? .86
    : e.round === 'hollow' ? 1.1 : e.round === 'dumdum' ? 1.19 : 1
  return deposit * momentum(e, distance)
}

export function intensity(e: CombatEvent) {
  return Math.min(1.48, .93 + .03 * Math.min(8, e.rank ?? 1) + .27 * Math.min(1, e.trauma ?? .15))
}

// Per-contact surface width. Keep force, damage and the four-channel
// replacement policy independent of what we paint on a moving body.
export function widening(e: CombatEvent, exit = false) {
  const size = intensity(e)
  if (e.lingering || e.powerId || (e.source && e.source !== e.weapon)) return size
  const repeats = Math.max(0, (e.grouping ?? 1) - 1)
  const jacket = e.round === 'armor' ? .79 : e.round === 'hollow' ? 1.42 : e.round === 'dumdum' ? 1.17 : 1
  const spread = exit ? e.round === 'dumdum' ? 2.45 : e.round === 'armor' ? 1.09 : 1.36 : 1
  // Isolated pellets leave separate pinpricks at range. Several hits
  // in the same channel still widen it independently of distance.
  let bore = e.pelletTravel !== undefined && pelletLoad(e.weapon)
    ? 1.07 - .39 * pelletFalloff(e.weapon, e.pelletTravel) : 1
  // Trust the projectile's own arming gate, including weapon upgrades.
  // Thorn Jack's barbs unfold behind the entry rather than at its mouth.
  if (e.openedPayload) {
    if (e.weapon === 'thornjack') bore *= exit ? 1.39 : 1.10
    else if (e.weapon === 'sunjaw') bore *= 1.18
  }
  return Math.min(3.8, (1 + repeats * .24) * jacket * spread * size * bore)
}

// In the main rig a head is parameterised neck (0) to crown (1). Leave
// the neck and most of the face in place for small-calibre follow-ups.
export function crownLoss(e: CombatEvent) {
  if (e.zone !== 'head' || e.powerId || e.element !== 'physical' ||
    (e.weapon !== 'pistol' && e.weapon !== 'smg') || e.enemyKind === 'boss') return 0
  const load = e.trauma ?? 0
  if (e.round === 'dumdum' && load >= .2 && e.enemyKind !== 'brute') return Math.min(.49, .31 + .21 * load)
  if ((e.grouping ?? 1) < 3 || load < .085) return 0
  return Math.min(.25, .085 + .026 * (e.grouping ?? 1) + .05 * load)
}

export function pressureAt(t: number) {
  // Fast loss of pressure followed by seepage. Never accelerate at the tail.
  const remaining = Math.min(1, Math.max(0, t))
  return remaining * (.19 + 1.05 * remaining)
}

// Share of arm still attached. A tight cluster, not a random crit, can
// progress through fingers, palm, wrist and forearm. No extra damage roll.
export function armRemaining(weapon: CombatEvent['weapon'], hits: number, share: number) {
  const scatter = weapon === 'shotgun' || weapon === 'saltshot'
  if (!scatter && weapon !== 'machineGun' && weapon !== 'rifle' && weapon !== 'keelbolt') return 1
  const impulse = scatter ? 1.4 : weapon === 'rifle' ? 1.18 : weapon === 'keelbolt' ? 1.32 : 1
  const load = Math.min(.38,share) * hits * impulse
  if (hits >= 4 && load >= .40) return .24
  if (hits >= 3 && load >= .24) return .41
  if (hits >= 2 && load >= .14) return .54
  if (load >= .09 && (hits >= 2 || !scatter)) return .68
  return 1
}

/** First body in the widening exit plume. No damage or status transfer. */
export function plumeContact(foes: readonly Enemy[], source: number | undefined, x: number, y: number,
  height: number, dx: number, dy: number, reach: number) {
  let nearest: Enemy | undefined
  for (const foe of foes) {
    if (!foe.active || foe.id === source || foe.gilded || !(foe.guise || foe.breed)) continue
    const u = foe.x - x, v = foe.y - y
    const along = dx*u + dy*v
    if (along < .04 || along >= reach || Math.abs(dy*u - dx*v) > foe.radius + .08 * along) continue
    if (height < foe.z - .05 || height > foe.z + 1.92 + foe.radius) continue
    nearest = foe
    reach = along
  }
  return nearest
}
