import { MAX_RANK } from './refinement.ts'

// Distinct from the early Vault bonds. Both ingredients stay usable and
// their ranks alone determine activation, including when acquired in reverse.
export const unisons = [
  [
    'lodestar',
    'sunbee',
    'Solar Eclipse',
    'Replaces both attacks. A guided weight hits for 68 + 32 at the centre or 35% in the outer ring. One automatic slot opens.',
  ],
  [
    'lightning',
    'waterfall',
    'Tempest',
    'Each wave calls a bolt on the nearest foe for 35% lightning damage. Tempest adds a storm orb with 47 + 37 base damage.',
  ],
  [
    'meteor',
    'rift',
    'Singularity',
    'Gravity Wells ignite the enemies they gather. Singularity adds a burning core with 103 + 40 base damage.',
  ],
  [
    'aura',
    'nova',
    'Icebound',
    'Every third Rune Guard pulse also chills the ring. Icebound adds a frost orb with 34 + 40 base damage.',
  ],
  ['pistol', 'rifle', 'Crossfire', 'Pistol and rifle rounds gain one extra piercing hit.'],
  ['shotgun', 'rocket', 'Breach', 'Shells gain a pellet. Rocket blast radius grows by 0.4 m.'],
  ['smg', 'machineGun', 'Overclock', 'Both weapons gain 12% faster reloads and 15% projectile speed.'],
  ['prism', 'frost', 'Polar Light', 'Both beams and shards gain 25% collision width.'],
  ['sun', 'storm', 'Solstice', 'Solar Disc can hit once more. Stormspire jumps one more time.'],
  ['katana', 'edge', 'Crescent', 'Ordinary katana sweeps gain 0.25 m reach and a wider arc.'],
  ['harpoon', 'quake', 'Deep Fault', 'Each bolt gains one more piercing hit. Quakes gain 20% damage.'],
  ['viper', 'pyre', 'Black Oil', 'Each dart pierces once more. Flame bursts spread 0.35 m farther.'],
  ['shard', 'orbit', 'Cold Moon', 'Shards grow 30% wider. Satellites cycle 15% faster.'],
  ['blades', 'linger', 'Red Harvest', 'Blade cuts bleed for another 35% of their damage.'],
  ['scythe', 'span', 'Full Moon', 'The scythe sweeps a full circle.'],
  ['flame', 'hexes', 'Hellmouth', 'Dragon’s Breath reaches 1 m farther. Signs burst 0.4 m wider.'],
  ['nailer', 'splinters', 'Boneyard', 'Nails burst 0.5 m wider. Splinters deal 40% more damage.'],
  ['mortar', 'totem', 'Plague Season', 'Poison pools and Bone Totems deal 25% more damage.'],
  ['lantern', 'ravens', 'Wild Hunt', 'One more spirit in every flight and one more raven in the flock.'],
  ['censer', 'bell', 'High Mass', 'Slams and tolls deal 20% more damage.'],
  ['hands', 'hourglass', 'Held Breath', 'The hands hold on for another 0.5 s. So does the black sand.'],
  ['tooth', 'momentum', 'Highwayman', 'Golden Tooth bites twice as fast. Full stride comes twice as soon.'],
  ['dodge', 'stride', 'Phantom', 'A dodge resets Dash and bursts outward.'],
  ['opener', 'reserve-core', 'Cold Start', 'First volleys gain 20% damage and powers recover 5% faster.'],
  ['sunwheel', 'sundial', 'High Noon', 'Sunwheel returns for 15 percentage points more damage. Meridian Ray gains 15% damage.'],
  ['bonefan', 'avalanche', 'White Fang', 'Each spike pierces one more foe. Glacier Run gains 15% damage.'],
  ['frostchain', 'bramble', 'Winter Briar', 'Hooks chill for 0.45 s longer. Thornwake chills and gains 15% damage.'],
  ['scarab', 'mire', 'Plague Brood', 'One more beetle hunts. Fen Breath gains 15% damage.'],
  ['prismray', 'geyser', 'Steam Prism', 'Prism Ray widens by 0.36 m. Boiling Vent gains 15% damage.'],
] as const
export type FusionId = (typeof unisons)[number][0]
export function isFusionId(key: unknown): key is FusionId {
  return unisons.some(([id]) => id === key)
}
const pairs = new Map<string, (typeof unisons)[number]>()
for (const pair of unisons) {
  pairs.set(pair[0], pair)
  pairs.set(pair[1], pair)
}
export const ceiling = (_id: string) => MAX_RANK
export function fused(levels: Readonly<Record<string, number>>, id: string) {
  const pair = pairs.get(id)
  return !!pair && (levels[pair[0]] ?? 0) >= ceiling(pair[0]) && (levels[pair[1]] ?? 0) >= ceiling(pair[1])
}
export function completion(levels: Readonly<Record<string, number>>, id: string, next: number) {
  const pair = pairs.get(id)
  if (!pair || next < ceiling(id)) return
  const other = id === pair[0] ? pair[1] : pair[0]
  if ((levels[other] ?? 0) >= ceiling(other)) return pair
}

// A mastered auto pair occupies one place, even if it replaces the separate attacks.
export const twinPowers = unisons.filter(([a]) =>
  ['lodestar', 'lightning', 'meteor', 'aura', 'sunwheel', 'bonefan', 'frostchain', 'scarab', 'prismray'].includes(a))
export function combinedAuto(levels: Readonly<Record<string, number>>, id: string) {
  return twinPowers.find(([a, b]) => (a === id || b === id) && fused(levels, a))
}
