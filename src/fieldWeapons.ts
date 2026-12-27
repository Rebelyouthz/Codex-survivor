import type { CardDefinition, AmmoId } from './combat.ts'

// Crafting a physical weapon adds its blueprint to the expedition pool.
// No Vault roll, save migration or free starting slot is required.
export const FIELD_WEAPONS = ['longbow', 'crossbow', 'revolver', 'blunderbuss', 'chakram', 'railgun', 'repeater'] as const
export type FieldWeapon = typeof FIELD_WEAPONS[number]
export const isFieldWeapon = (id: string): id is FieldWeapon => Object.hasOwn(fieldNames, id)
export const isArchery = (id: string) => id === 'longbow' || id === 'crossbow'
export const fieldNames = {
  longbow: 'Yew Longbow', crossbow: 'Siege Crossbow', revolver: 'Vesper Revolver',
  blunderbuss: 'Brass Blunderbuss', chakram: 'Chakram', railgun: 'Aurora Railgun', repeater: 'Rook Repeater',
} satisfies Record<FieldWeapon,string>

function card(id: FieldWeapon, rarity: CardDefinition['rarity'], description: string) {
  return {id, title: fieldNames[id], rarity, description, kind:'manual' as const}
}
export const fieldWeaponCards = [
  card('longbow', 'Uncommon', 'Draw and loose three arrows per nock. The centre flies true. Change arrowheads at the weapon bench.'),
  card('crossbow', 'Rare', 'Launch a bodkin through two extra bodies. Choose a bolt head at the weapon bench.'),
  card('revolver', 'Uncommon', 'Six shots. The final chamber strikes 35% harder.'),
  card('blunderbuss', 'Rare', 'A bell of brass throws ten pellets in a short, wide cone.'),
  card('chakram', 'Rare', 'A wide spinning edge cuts through two extra targets.'),
  card('railgun', 'Epic', 'A charged dart reaches through three extra bodies at high speed.'),
  card('repeater', 'Rare', 'Twin barrels fire a tight pair for one round.'),
]

export const fieldSpecs = {
  longbow: {damage:16, cadence:.56, magazine:8, reserve:96, reload:1.04, velocity:29, pellets:3, spread:.15},
  crossbow: {damage:57, cadence:.72, magazine:4, reserve:56, reload:1.22, velocity:43, pellets:1, spread:.006},
  revolver: {damage:27, cadence:.31, magazine:6, reserve:90, reload:1.21, velocity:36, pellets:1, spread:.021},
  blunderbuss: {damage:8.5, cadence:.84, magazine:3, reserve:48, reload:1.56, velocity:25, pellets:10, spread:.44},
  chakram: {damage:30, cadence:.51, magazine:7, reserve:77, reload:1.1, velocity:19, pellets:1, spread:.016},
  railgun: {damage:61, cadence:.91, magazine:4, reserve:52, reload:1.41, velocity:68, pellets:1, spread:.004},
  repeater: {damage:14, cadence:.34, magazine:12, reserve:132, reload:1.32, velocity:41, pellets:2, spread:.036},
}

export const fieldSpecials: Record<FieldWeapon,[string,string,string]> = {
  longbow:['Flight','Arrowstorm','Black Sky'], crossbow:['Forked Bolt','Arbalest','Siege Line'],
  revolver:['Quick Draw','Deadeye','Fan the Hammer'], blunderbuss:['Brass Choir','Scatterwall','Thunderclap'],
  chakram:['Three Moons','Solar Path','Ring of Blades'], railgun:['Arc Rail','Pole Star','Aurora'],
  repeater:['Pair of Rooks','Flying Column','Murder of Rooks'],
}

// The readout and the simulation both call these helpers. Volley upgrades
// trade some single-arrow impact for splash coverage and extra status hits.
export function fieldVolley(id: FieldWeapon, signature: number, form: boolean, last: boolean) {
  const count = fieldSpecs[id].pellets
  switch (id) {
    case 'longbow': return {count:count+2*signature, hit:signature ? .8 : 1, spread:form ? .55 : 1}
    case 'crossbow': return {count:form ? 2 : 1, hit:form ? .64 : 1, spread:form ? 9 : 1}
    case 'revolver': return {count, hit:last ? 1.35+.45*signature : 1, spread:form ? .25 : 1}
    case 'blunderbuss': return {count:count+3*signature, hit:signature ? .92 : 1, spread:form ? .58 : 1}
    case 'chakram': return {count:form ? 2 : 1, hit:form ? .65 : 1, spread:form ? 14 : 1}
    case 'railgun': return {count, hit:form ? 1.16 : 1, spread:1}
    case 'repeater': return {count:form ? 3 : 2, hit:form ? .78 : 1, spread:signature ? .5 : 1}
  }
}
export function fieldSpecial(id: FieldWeapon, tier: number) {
  switch (id) {
    case 'longbow': return {count: 3 + 4*tier, step:.105, hit:1.08}
    case 'crossbow': return {count: 1 + 2*tier, step:.165, hit:.95}
    case 'revolver': return {count: 2*tier, step:.087, hit:1.35}
    case 'blunderbuss': return {count: 9 + 6*tier, step:.057, hit:1.36}
    case 'chakram': return {count: 1 + 2*tier, step:.45, hit:1.14}
    case 'railgun': return {count: 1 + 2*tier, step:.21, hit:1.02}
    case 'repeater': return {count: 2 + 3*tier, step:.069, hit:1.31}
  }
}

const arrows = {
  standard:'Field', hollow:'Broadhead', armor:'Bodkin', dumdum:'Barbed',
  fire:'Fire', ice:'Frost', electric:'Storm', poison:'Venom', physical:'Field',
}
export function arrowName(id: string, ammo: AmmoId) {
  return arrows[ammo] + (id === 'crossbow' ? ' bolt' : ' arrow')
}
