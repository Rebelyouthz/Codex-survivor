import type { CardDefinition, AmmoId } from './combat.ts'

// First copies of the three Constellation weapons come from the Star Gem shop.
// Their blueprints unlock the normal Forge and expedition card paths.
export const CONSTELLATION_WEAPONS = ['arcfork', 'sunjaw', 'thornjack'] as const
export type ConstellationWeapon = typeof CONSTELLATION_WEAPONS[number]
export const isConstellationWeapon = (id: string): id is ConstellationWeapon =>
  CONSTELLATION_WEAPONS.some(key => key === id)
export const FIELD_WEAPONS = ['longbow', 'crossbow', 'revolver', 'blunderbuss', 'chakram', 'railgun', 'repeater', 'flaregun', 'needler', 'slugger', ...CONSTELLATION_WEAPONS] as const
export type FieldWeapon = typeof FIELD_WEAPONS[number]
export const isFieldWeapon = (id: string): id is FieldWeapon => Object.hasOwn(fieldNames, id)
export const isArchery = (id: string) => id === 'longbow' || id === 'crossbow'
export const fieldNames = {
  longbow: 'Yew Longbow', crossbow: 'Siege Crossbow', revolver: 'Vesper Revolver',
  blunderbuss: 'Brass Blunderbuss', chakram: 'Chakram', railgun: 'Aurora Railgun', repeater: 'Rook Repeater',
  flaregun: 'Ember Signal', needler: 'Adder Needle', slugger: 'Rime Mortise',
  arcfork: 'Storm Tines', sunjaw: 'Sunjaw', thornjack: 'Thorn Jack',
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
  card('flaregun', 'Uncommon', 'Flare pistol. The first body struck ignites enemies within 1.65 m for 40% impact damage.'),
  card('needler', 'Rare', 'Venom rifle. Darts deal 25% more direct damage to poisoned targets.'),
  card('slugger', 'Epic', 'Frost cannon. A slug hits chilled targets 20% harder and pushes them back.'),
  card('arcfork', 'Legendary', 'A forked coil pistol. Each charge arcs once. The last cell arcs to two more foes. Each jump retains 90% damage.'),
  card('sunjaw', 'Legendary', 'A furnace scattergun. Fire five embers per shell. Pellet damage increases by 35% within 2.4 m of the muzzle.'),
  card('thornjack', 'Legendary', 'A barbed spear rifle. Pierce one extra body. The barb opens after 5 m of flight for 40% more direct damage.'),
  card('repeater', 'Rare', 'Twin barrels fire a tight pair for one round.'),
]

export const fieldSpecs = {
  longbow: {damage:16, cadence:.56, magazine:8, reserve:96, reload:1.04, velocity:29, pellets:3, spread:.15},
  crossbow: {damage:57, cadence:.72, magazine:4, reserve:56, reload:1.22, velocity:43, pellets:1, spread:.006},
  revolver: {damage:27, cadence:.31, magazine:6, reserve:90, reload:1.21, velocity:36, pellets:1, spread:.021},
  blunderbuss: {damage:8.5, cadence:.84, magazine:3, reserve:48, reload:1.56, velocity:25, pellets:10, spread:.44},
  chakram: {damage:30, cadence:.51, magazine:7, reserve:77, reload:1.1, velocity:19, pellets:1, spread:.016},
  railgun: {damage:61, cadence:.91, magazine:4, reserve:52, reload:1.41, velocity:68, pellets:1, spread:.004},
  flaregun: {damage:40, cadence:.65, magazine:5, reserve:65, reload:1.12, velocity:22, pellets:1, spread:.024},
  needler: {damage:10, cadence:.15, magazine:21, reserve:210, reload:1.2, velocity:47, pellets:1, spread:.028},
  slugger: {damage:45, cadence:.68, magazine:6, reserve:54, reload:1.3, velocity:33, pellets:1, spread:.014},
  arcfork: {damage:20, cadence:.29, magazine:8, reserve:104, reload:1.04, velocity:37, pellets:1, spread:.019},
  sunjaw: {damage:11, cadence:.58, magazine:4, reserve:52, reload:1.32, velocity:27, pellets:5, spread:.31},
  thornjack: {damage:49, cadence:.67, magazine:5, reserve:60, reload:1.27, velocity:45, pellets:1, spread:.005},
  repeater: {damage:14, cadence:.34, magazine:12, reserve:132, reload:1.32, velocity:41, pellets:2, spread:.036},
}

export const fieldSpecials: Record<FieldWeapon,[string,string,string]> = {
  longbow:['Flight','Arrowstorm','Black Sky'], crossbow:['Forked Bolt','Arbalest','Siege Line'],
  revolver:['Quick Draw','Deadeye','Fan the Hammer'], blunderbuss:['Brass Choir','Scatterwall','Thunderclap'],
  chakram:['Three Moons','Solar Path','Ring of Blades'], railgun:['Arc Rail','Pole Star','Aurora'],
  flaregun:['Red Flag','Signal Fire','Distress Call'], needler:['First Fang','Snakebite','Venom Rain'],
  slugger:['Cold Front','Shelf Break','Glacier Calving'],
  arcfork:['Forked Sky','Ion Crown','Heavensplitter'],
  sunjaw:['Furnace','Pride of Brass','Roaring Noon'],
  thornjack:['Blackthorn','Iron Hedge','Forest of Spines'],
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
    case 'flaregun': return {count:form ? 2 : 1, hit:form ? .65 : 1, spread:form ? 8 : 1}
    case 'needler': return {count:form ? 2 : 1, hit:form ? .63 : 1, spread:form ? 1.7 : 1}
    case 'slugger': return {count, hit:1, spread:1}
    case 'arcfork': return {count, hit:form && last ? 1.65 : 1, spread:1}
    case 'sunjaw': return {count:form ? 7 : count, hit:form ? .88 : 1, spread:1-.35 * signature}
    case 'thornjack': return {count, hit:1, spread:1}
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
    case 'flaregun': return {count: 1 + 2*tier, step:.315, hit:1.02}
    case 'needler': return {count: 5 + 4*tier, step:.055, hit:1.21}
    case 'slugger': return {count: 1 + 2*tier, step:.147, hit:1.15}
    case 'arcfork': return {count: 1 + 2*tier, step:.28, hit:.95}
    case 'sunjaw': return {count: 6 + 4*tier, step:.076, hit:1.24}
    case 'thornjack': return {count: 1 + 2*tier, step:.118, hit:1.08}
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
