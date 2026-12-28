import type { CardDefinition, ElementId } from './combat.ts'

// These are expedition cards. They become eligible when the matching deed
// grants a permanent vault entry, never by rolling or purchasing a pack.
export const trialGuns = {
  cinderlock: 'Cinderlock', keelbolt: 'Keel Driver', hornetgun: 'Hornet Pair',
  saltshot: 'Saltbreaker', glacerifle: 'Glacier Rifle',
}
export const trialEngines = {
  emberkite: 'Ember Kite', hailwheel: 'Hail Wheel', thornshot: 'Thorn Volley',
  voltlance: 'Volt Lance', gravechoir: 'Grave Choir',
  firefault: 'Fire Fault', glacialrift: 'Ice Rift', briarwell: 'Briar Well',
  thunderhead: 'Thunderhead', twinfall: 'Twinfall',
}
export type TrialManual = keyof typeof trialGuns
export type TrialPower = keyof typeof trialEngines
export type TrialArm = TrialManual | TrialPower
export const isTrialManual = (id: string): id is TrialManual => Object.hasOwn(trialGuns, id)
export const isTrialPower = (id: string): id is TrialPower => Object.hasOwn(trialEngines, id)
export function isTrialTerrain(id: string) {
  return id === 'firefault' || id === 'glacialrift' || id === 'briarwell' || id === 'thunderhead' || id === 'twinfall'
}

function manual(id: TrialManual, rarity: CardDefinition['rarity'], description: string) {
  return { id, title: trialGuns[id], kind: 'manual' as const, rarity, description }
}
function power(id: TrialPower, rarity: CardDefinition['rarity'], description: string) {
  return { id, title: trialEngines[id], kind: 'power' as const, rarity, description }
}
export const trialManuals = [
  manual('cinderlock', 'Rare', 'An incendiary sidearm. The last round bursts into three sparks at 60% damage each.'),
  manual('keelbolt', 'Rare', 'Heavy ballast gun. Broad steel bolts punch through two extra bodies.'),
  manual('hornetgun', 'Uncommon', 'A swift pair of venom darts. One round feeds both barrels.'),
  manual('saltshot', 'Rare', 'Seven high-impact salt pellets in a short cone. Reload after two shots.'),
  manual('glacerifle', 'Epic', 'Fires a fork of three frost needles. Each passes through one extra foe.'),
]
export const trialPowers = [
  power('emberkite', 'Uncommon', 'Fire dives on the farthest foe. The outer half of the blast hits 30% harder.'),
  power('hailwheel', 'Rare', 'Ice bursts around Liv. The inner circle repels lighter foes.'),
  power('thornshot', 'Uncommon', 'A cone of venom faces the closest foe. Deals 30% more below half health.'),
  power('voltlance', 'Rare', 'A lightning lance targets the strongest foe and sears everything in its path.'),
  power('gravechoir', 'Epic', 'A knell strikes the weakest foes. Doubles damage below 30% health.'),
  power('firefault', 'Rare', 'A fissure tears through the nearest enemy, throwing up three pillars of fire.'),
  power('glacialrift', 'Rare', 'A wall of ice cuts across the nearest pack, chilling everything it touches.'),
  power('briarwell', 'Uncommon', 'Roots drag a crowd toward the nearest foe and poison it. Heavy enemies resist.'),
  power('thunderhead', 'Epic', 'A storm strikes the strongest foe and forks to the nearest unstruck target.'),
  power('twinfall', 'Epic', 'Twin stars fall on the farthest and nearest foes. Overlapping blasts deal one hit.'),
]
export const TRIAL_ARMS = [...trialManuals, ...trialPowers]
export const trialArm = (id: string) => TRIAL_ARMS.find(c => c.id === id)

export const trialElements = {
  cinderlock: 'fire', keelbolt: undefined, hornetgun: 'poison', saltshot: undefined, glacerifle: 'ice',
  emberkite: 'fire', hailwheel: 'ice', thornshot: 'poison', voltlance: 'electric', gravechoir: 'physical',
  firefault: 'fire', glacialrift: 'ice', briarwell: 'poison', thunderhead: 'electric', twinfall: 'fire',
} as const satisfies Record<TrialArm, ElementId | undefined>

export const trialSpecs = {
  cinderlock: {damage:22, cadence:.285, magazine:5, reserve:85, reload:1.04, velocity:35, pellets:1, spread:.032},
  keelbolt: {damage:47, cadence:.72, magazine:5, reserve:55, reload:1.38, velocity:33, pellets:1, spread:.01},
  hornetgun: {damage:7.5, cadence:.18, magazine:16, reserve:160, reload:1.32, velocity:38, pellets:2, spread:.067},
  saltshot: {damage:11, cadence:.61, magazine:2, reserve:44, reload:1.18, velocity:27, pellets:7, spread:.36},
  glacerifle: {damage:13, cadence:.56, magazine:6, reserve:78, reload:1.19, velocity:45, pellets:3, spread:.14},
}
export const trialSpecials: Record<TrialManual,[string,string,string]> = {
  cinderlock:['Hot Flint','Spark Wheel','Gunpowder Sun'], keelbolt:['Ballast','Hull Breach','Broadside'],
  hornetgun:['Sting','Murmur','Dead Hive'], saltshot:['Brine','Whitecaps','Tidal Bore'],
  glacerifle:['Blue Ice','Rime Crown','Polar Night'],
}
export const saltFlight = (tech: number) => .24 + .12 * tech

export function trialVolley(id: TrialManual, sig: number, form: boolean, last: boolean) {
  switch (id) {
    case 'cinderlock': return {count:last ? 3 + 2 * sig : form ? 3 : 1, hit:last ? .60 : form ? .42 : 1, spread:last || form ? 5 : 1}
    case 'keelbolt': return {count:form ? 2 : 1, hit:form ? .64 : 1, spread:form ? 10 : 1}
    case 'hornetgun': return {count:2 + sig, hit:sig ? .8 : 1, spread:form ? .33 : 1}
    case 'saltshot': return {count:7 + 2 * sig, hit:form ? 1.1 : 1, spread:form ? .5 : 1}
    case 'glacerifle': return {count:3 + 2 * sig, hit:sig ? .75 : 1, spread:form ? .42 : 1}
  }
}
export function trialSpecial(id: TrialManual, tier: number) {
  switch (id) {
    case 'cinderlock': return {count:3 + 2 * tier, step:.127, hit:1.17}
    case 'keelbolt': return {count:1 + 2 * tier, step:.195, hit:1.2}
    case 'hornetgun': return {count:4 + 4 * tier, step:.06, hit:1.17}
    case 'saltshot': return {count:7 + 5 * tier, step:.061, hit:1.32}
    case 'glacerifle': return {count:3 + 4 * tier, step:.117, hit:1.26}
  }
}

export function trialTicks(get: (id: TrialPower) => number) {
  return Object.fromEntries(trialPowers.map(({id}) => [id, get(id)])) as Record<TrialPower, number>
}
