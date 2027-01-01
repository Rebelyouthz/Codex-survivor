import { modelIds, traits, type ModelId } from './makers.ts'
import { gearGuide, wornGuide } from './outfit.ts'
import { isWear, WEAR_KINDS, type WearKind } from './sets.ts'
import { GEAR } from './equipment.ts'
import type { Item, ItemKind } from './progression.ts'

// Share equipment names and effects between the workbench and the homecoming.
export const ITEM_GUIDE: Record<ItemKind, string> = {
  longbow:'Three arrows per draw · choose arrowheads',
  crossbow:'Pierces two extra targets · choose bolt heads',
  revolver:'Six chambers · last round +35% damage',
  blunderbuss:'Ten pellets · close quarters',
  chakram:'Wide spinning blade · cuts three bodies',
  railgun:'High velocity · pierces three extra targets',
  flaregun:'Fire · first hit burns nearby enemies',
  needler:'Venom · bonus against poisoned targets',
  arcfork:'Electric · extra jumps on the final cell',
  sunjaw:'Fire · close-range ember volley',
  thornjack:'Spear · opens after 5 m',
  slugger:'Frost · bonus against chilled targets',
  repeater:'Tight pair · one round per volley',
  katana: 'Melee · quick sweeps',
  pistol: 'Fast single shots',
  smg: 'Rapid bursts · electric special',
  shotgun: 'Wide spread at close range',
  machinegun: 'High rate of fire · spiral of flame',
  rifle: 'High damage at range',
  launcher: 'Area damage',
  prism: 'piercing light ray',
  frost: 'Three splitting ice shards',
  sun: 'A returning disc',
  storm: 'Lightning arcs between targets',
  ...(Object.fromEntries(WEAR_KINDS.map((kind) => [kind, gearGuide(kind)])) as Record<
    WearKind,
    string
  >),
  'ember-rune': 'Fire on blades or standard rounds without a fixed element · +12 HP on chest gear or +3 HP on accessories and clothing',
  'frost-rune': 'Ice on blades or standard rounds without a fixed element · +12 HP on chest gear or +3 HP on accessories and clothing',
  ...Object.fromEntries(modelIds.map(id => [id, traits(id, GEAR.edge)])) as Record<ModelId, string>,
  optic: '−' + Math.round((1 - GEAR.sight) * 100) + '% spread where present',
  magazine: '+' + GEAR.magazine + ' rounds per magazine · +' + Math.round((GEAR.feed - 1) * 100) + '% fire rate',
  barrel: '+' + Math.round(GEAR.edge * 100) + '% damage',
  muzzle: '+' + Math.round((GEAR.speed - 1) * 100) + '% fire rate',
  edge: '+' + Math.round(GEAR.edge * 100) + '% damage',
  guard: 'Adds health in an empty guard socket. Replacing a plate keeps the same HP.',
  sheath: '+16% longer dash',
  wrap: '+' + Math.round((GEAR.speed - 1) * 100) + '% speed',
}

export function findGuide(item: Item) {
  return isWear(item.kind) ? wornGuide(item) : ITEM_GUIDE[item.kind]
}
