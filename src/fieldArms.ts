import type { CardDefinition, ElementId } from './combat.ts'

export const fieldArmNames = {
  knifeflight: 'Throwing Knives',
  stormlash: 'Storm Whip',
  fusepot: 'Fuse Grenades',
  skyaxe: 'Sky Axe',
  ghostbow: 'Ghost Bow',
  ramshead: 'Brass Ram',
  glassharp: 'Glass Harp',
  stonehail: 'Stone Hail',
  dustdevil: 'Dust Devil',
  waspnest: 'Wasp Nest',
  stormheron: 'Storm Heron',
  saltspire: 'Salt Spires',
} as const
export type FieldArm = keyof typeof fieldArmNames
export const isFieldArm = (id: string): id is FieldArm => Object.hasOwn(fieldArmNames, id)
export const isFieldTerrain = (id: string) => id === 'stonehail' || id === 'dustdevil' || id === 'waspnest' || id === 'saltspire'

function arm<I extends FieldArm>(id: I, rarity: CardDefinition['rarity'], description: string) {
  return { id, title: fieldArmNames[id], kind: 'power' as const, rarity, description }
}

export const openArms = [
  arm(
    'knifeflight',
    'Uncommon',
    'Throw knives at separate foes. A third blade joins at rank 4. Each body takes one cut per volley.',
  ),
  arm(
    'stonehail',
    'Uncommon',
    'Three stones fall across the nearest pack. Each foe takes one crushing hit per shower.',
  ),
]
export const earnedArms = [
  arm('stormheron', 'Rare', 'Send a heron diving through the strongest foe. It sweeps back along the same lane for 45% electric damage.'),
  arm('saltspire', 'Epic', 'Salt spikes rise in a crescent around the nearest foe. They pierce each body once and root light foes briefly.'),
  arm('stormlash', 'Rare', 'Crack an electric whip across a wide arc. Its outer third hits 45% harder.'),
  arm(
    'fusepot',
    'Uncommon',
    'Lob a grenade toward the nearest foe. It bounces once and explodes, throwing light foes back.',
  ),
  arm(
    'skyaxe',
    'Rare',
    'Toss an axe over the strongest foe. Its landing tears a straight cleft through the ground.',
  ),
  arm(
    'ghostbow',
    'Rare',
    'A spectral bow looses a staggered volley at the strongest foe. Each arrow can pierce two bodies.',
  ),
  arm(
    'ramshead',
    'Rare',
    'A brass ram charges a lane through the nearest foe. Speed builds along the lane for up to 50% more damage.',
  ),
  arm('glassharp', 'Epic', 'Two notes ripple out from Liv. The second wave deals 55% damage and chills foes.'),
  arm(
    'dustdevil',
    'Rare',
    'A moving vortex sweeps toward the nearest foe. It draws light bodies into up to three cuts.',
  ),
  arm(
    'waspnest',
    'Uncommon',
    'A hive erupts at the nearest foe. Wasps seek separate victims and sting them with poison.',
  ),
]
export type EarnedArm = (typeof earnedArms)[number]['id']
export const isEarnedArm = (id: string): id is EarnedArm => earnedArms.some((c) => c.id === id)
export const fieldArms = [...openArms, ...earnedArms]

export function armTicks(init: (id: FieldArm) => number) {
  return Object.fromEntries(fieldArms.map(({ id }) => [id, init(id)])) as Record<FieldArm, number>
}
export const armElements = {
  knifeflight: 'physical',
  stormlash: 'electric',
  fusepot: 'fire',
  skyaxe: 'physical',
  ghostbow: 'physical',
  ramshead: 'physical',
  glassharp: 'ice',
  stonehail: 'physical',
  dustdevil: 'physical',
  waspnest: 'poison',
  stormheron: 'electric',
  saltspire: 'physical',
} as const satisfies Record<FieldArm, ElementId>
