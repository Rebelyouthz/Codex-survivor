import type { CombatEvent, PowerEffectId } from './combat.ts'
import { directWeapon } from './impactMotion.ts'
import { channelRadius } from './woundTrack.ts'

// Signed bind-space footprint. Negative = swept edge, small positive = puncture
// or burn, larger positive = a crushed area. Keep distinct from recoil force:
// a narrow bolt can hit hard and a wide blade can graze.
export const powerFootprint = {
  stormheron: -.017, saltspire: .049,
  knifeflight: -.032, stormlash: -.026, fusepot: .061, skyaxe: -.089, ghostbow: .022,
  ramshead: .063, glassharp: .028, stonehail: .066, dustdevil: .034, waspnest: .012,
  blades: -.067, scythe: -.082, aura: -.053, razorwing: -.064, bloodmill: -.079,
  meteor: .068, twinfall: .074, avalanche: .065, lodestar: .063, quake: .058,
  bonefan: .023, sunwheel: .041, frostchain: .027, scarab: .018, prismray: .026,
  bramble: .032, geyser: .047, sundial: .025, mire: .019, ravens: .024,
  hands: .039, totem: .029, hexes: .042, bell: .052, waterfall: .051,
  lightning: .026, shock: .021, rift: .048, nova: .044, pyre: .029, orbit: .038,
  sunbee: .016, sandclock: .024, emberkite: .037, hailwheel: .046, thornshot: .019,
  voltlance: .023, gravechoir: .03, firefault: .05, glacialrift: .043, briarwell: .021,
  thunderhead: .03, soulfang: .023, tidefork: .032, voidloom: .036, cindercoil: .035,
  redtithe: .027, floodgate: .055, nightveil: .034, blightpool: .02,
} satisfies Record<PowerEffectId, number>

export function footprint(e: CombatEvent) {
  if (e.lingering) return 0
  if (e.powerId) {
    // A spell may borrow a power graphic. Only a sweep resolved by combat cuts.
    const radius = powerFootprint[e.powerId]
    return radius < 0 && !e.edge ? .028 : radius
  }
  if (e.edge === 'hook') return -.067
  const weapon = directWeapon(e)
  if (weapon) return channelRadius[weapon]
  switch (e.source) {
    case 'round-arc': case 'twin': return .014
    case 'timber': case 'rockfall': return .065
    case 'counter': case 'level': return .041
    case 'nails': return channelRadius.nailer
    case 'pet': return .028
    default: return .022
  }
}
