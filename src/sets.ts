/**
 * Nine families of clothing. Two come from Liv's own forge and two from the board. The other five were
 * worn by those who lie under the maps, and are mostly found where they fell.
 * Everything about a piece stands here: what it is called, what it costs and what it gives.
 */
export const SET_IDS = ['Kestrel', 'Bastion', 'Wicker', 'Herla', 'Barrow', 'Sunwatch', 'Shoreline', 'Nightglass', 'Nacre'] as const
export type SetId = (typeof SET_IDS)[number]
export type GearSlot = 'armor' | 'trousers' | 'boots' | 'amulet' | 'rings' | 'earrings'
/** What each gain is called after its number. */
export const statName = {
  health: 'HP',
  guard: 'guard',
  speed: 'speed',
  rate: 'rate',
  damage: 'power',
  reach: 'pickup reach',
  affliction: 'damage over time',
  area: 'area',
  evasion: 'dodge',
  haste: 'faster powers',
  luck: 'luck',
} as const
export type GearStat = keyof typeof statName
/** The same names where there is hardly any room. */
export const statShort: Record<GearStat, string> = {
  ...statName,
  reach: 'pickup',
  affliction: 'over time',
  haste: 'haste',
}
export const STATS = Object.keys(statName) as GearStat[]
/** Metres per second of a bare Liv, so that speed can be told in percent of her own. */
const STRIDE = 5.2
/** A gain in words a player can weigh: whole points, percent, or metres. */
export function written(key: GearStat, value: number) {
  if (key === 'health' || key === 'guard') return String(Math.round(value))
  if (key === 'reach') return value.toFixed(2) + ' m'
  if (key === 'luck') return String(+value.toFixed(2))
  return +(key === 'speed' ? (value / STRIDE) * 100 : value).toFixed(1) + '%'
}
/** The icon that stands for a gain. */
export const statIcon: Record<GearStat, string> = {
  health: 'heart',
  guard: 'guard',
  speed: 'agility',
  rate: 'tempo',
  damage: 'strength',
  reach: 'reach',
  affliction: 'linger',
  area: 'span',
  evasion: 'dodge',
  haste: 'haste',
  luck: 'luck',
}

export type GearSet = {
  id: SetId
  /** Whose it was. */
  lore: string
  /** What it is good at, in a few words. */
  bent: string
  tint: string
  /** What 2, 4 and 6 pieces give. */
  notes: readonly [string, string, string]
  six?: Partial<Record<GearStat, number>>
  two: Partial<Record<GearStat, number>>
  four: Partial<Record<GearStat, number>>
  /** The map whose caches and chests hold it. */
  stage?: 1 | 2 | 3 | 4
}
export const SETS: Record<SetId, GearSet> = {
  Kestrel: {
    id: 'Kestrel',
    lore: 'Liv’s own cut, light as a kite.',
    bent: 'Speed and attack rate',
    tint: '#7affde',
    notes: ['+0.50 m pickup reach', '+3.5% speed', 'Perfect dash refunds half its cooldown'],
    two: { reach: 0.5 },
    four: { speed: 0.18 },
  },
  Bastion: {
    id: 'Bastion',
    lore: 'Plate from the relay guards.',
    bent: 'Health and guard',
    tint: '#f5ab51',
    notes: ['+14 HP', '+15 guard', 'Parry releases a force wave'],
    two: { health: 14 },
    four: { guard: 15 },
  },
  Wicker: {
    id: 'Wicker',
    lore: 'Woven for the one who was to burn at harvest.',
    bent: 'Burning, luck and slipping away',
    tint: '#ffb347',
    notes: ['+12% damage over time', '+5 luck', 'Foes that die burning, frozen or poisoned burst and pass it on'],
    two: { affliction: 12 },
    four: { luck: 5 },
    stage: 1,
  },
  Herla: {
    id: 'Herla',
    lore: 'King Herla rode into the hill and has hunted ever since.',
    bent: 'Raw power and attack rate',
    tint: '#ff6b6b',
    notes: ['+6% power', '+6% rate', 'Every 24th kill sounds the horn: 6 s of speed, rate and power'],
    two: { damage: 6 },
    four: { rate: 6 },
    stage: 2,
  },
  Sunwatch: {
    id: 'Sunwatch',
    lore: 'The watch kept the last light in the dents in their shields.',
    bent: 'Break plates and hold the line',
    tint: '#ffc15a',
    notes: [
      '+12% damage to brutes and bosses',
      'Crack half health on a heavy target for 30% protection for 2 s',
      'Perfect parry flashes in a 3 m radius · 16 power',
    ],
    two: {},
    four: {},
    stage: 4,
  },
  Nacre: {
    id: 'Nacre', lore: 'Sera found these plates inside the shell of a drowned relay. They hum when a storm comes in.',
    bent: 'Guard and damage over time', tint: '#60e6d9',
    notes: ['+8 guard', '+10% damage over time', '+6% faster powers and +6% area'],
    two: {guard:8}, four: {affliction:10}, six: {haste:6,area:6},
  },
  Nightglass: {
    id: 'Nightglass',
    lore: 'Sera recut the black windows of the relay into mirrors. In each one a spark waits for its other half.',
    bent: 'Range and rapid powers',
    tint: '#c2aaff',
    notes: ['+0.35 m pickup reach', '+6% faster powers', '+9% area and +4% rate'],
    two: { reach: 0.35 }, four: { haste: 6 }, six: { area: 9, rate: 4 },
  },
  Shoreline: {
    id: 'Shoreline',
    lore: 'In the drowned church the tide still remembers her footsteps.',
    bent: 'Slip past a crowd',
    tint: '#76e6fb',
    notes: [
      '+12% strafe speed at right angles',
      'Waterfall or a dash in the Drowned Church distracts nearby foot soldiers for 0.6 s',
      'Perfect dodge leaves a mirror lure for 1.25 s',
    ],
    two: {},
    four: {},
    stage: 4,
  },
  Barrow: {
    id: 'Barrow',
    lore: 'Laid in the mound with a king who would not stay there.',
    bent: 'Area, powers and refusing to die',
    tint: '#8fb8ff',
    notes: ['+8% area', '+9% faster powers', 'Once a run death is refused: rise with half your life in a ring of ice'],
    two: { area: 8 },
    four: { haste: 9 },
    stage: 3,
  },
}

/** `plain` counts level and quality on their own; `scaled` grows with half the quality. */
type Cut = {
  set: SetId
  slot: GearSlot
  label: string
  cost: Partial<Record<'wood' | 'stone' | 'ore' | 'scrap' | 'essence', number>>
  plain?: { health: readonly [base: number, level: number, quality: number] }
  scaled?: Partial<Record<GearStat, number>>
}
const cut = (
  set: SetId,
  slot: GearSlot,
  label: string,
  cost: Cut['cost'],
  scaled?: Cut['scaled'],
  health?: readonly [number, number, number],
): Cut => ({ set, slot, label, cost, scaled, plain: health && { health } })

export const WEAR = {
  armor: cut('Bastion', 'armor', 'Protective Vest', { ore: 2, scrap: 3 }, undefined, [14, 4, 55]),
  mantle: cut('Kestrel', 'armor', 'Kite Jacket', { wood: 3, scrap: 4, essence: 1 }, { speed: 0.12 }, [9, 2, 24]),
  trousers: cut('Kestrel', 'trousers', 'Scout Chaps', { wood: 2, scrap: 3 }, { rate: 3.5 }),
  greaves: cut('Bastion', 'trousers', 'Iron Chausses', { ore: 3, scrap: 2 }, { health: 16 }),
  boots: cut('Kestrel', 'boots', 'Trail Boots', { wood: 2, scrap: 2 }, { speed: 0.22 }),
  sabatons: cut('Bastion', 'boots', 'Slate Treads', { stone: 3, ore: 2 }, { guard: 12 }),
  amulet: cut('Kestrel', 'amulet', 'Dawn Prism', { essence: 3, ore: 2 }, { reach: 0.55 }),
  seal: cut('Bastion', 'amulet', 'Gate Seal', { essence: 2, stone: 4 }, { health: 13 }),
  rings: cut('Kestrel', 'rings', 'Twin Winds', { essence: 2, ore: 3 }, { rate: 4 }),
  bands: cut('Bastion', 'rings', 'Iron Vows', { stone: 2, ore: 4 }, { damage: 6 }),
  earrings: cut('Kestrel', 'earrings', 'Sky Chimes', { scrap: 3, essence: 3 }, { damage: 4 }),
  studs: cut('Bastion', 'earrings', 'Watchfires', { ore: 2, essence: 3 }, { guard: 10 }),

  'wicker-coat': cut(
    'Wicker',
    'armor',
    'Wicker Cuirass',
    { wood: 6, scrap: 2, essence: 2 },
    { affliction: 6 },
    [10, 3, 30],
  ),
  'wicker-chaps': cut('Wicker', 'trousers', 'Straw Chaps', { wood: 5, scrap: 2 }, { affliction: 4, evasion: 1 }),
  'wicker-boots': cut('Wicker', 'boots', 'Harvest Boots', { wood: 4, scrap: 3 }, { speed: 0.14, luck: 0.8 }),
  'wicker-doll': cut('Wicker', 'amulet', 'Corn Dolly', { wood: 3, essence: 4 }, { luck: 1.6, affliction: 3 }),
  'wicker-ivy': cut('Wicker', 'rings', 'Ivy Rings', { wood: 3, essence: 3 }, { affliction: 9 }),
  'wicker-bells': cut('Wicker', 'earrings', 'Rowan Bells', { wood: 2, essence: 4 }, { evasion: 1.2, luck: 0.8 }),

  'herla-coat': cut('Herla', 'armor', 'Rider’s Coat', { scrap: 6, ore: 3, essence: 2 }, { damage: 3 }, [8, 2, 22]),
  'herla-breeches': cut('Herla', 'trousers', 'Rider’s Breeches', { scrap: 5, ore: 3 }, { rate: 2.2, speed: 0.06 }),
  'herla-spurs': cut('Herla', 'boots', 'Night Spurs', { ore: 5, scrap: 2 }, { speed: 0.13, damage: 1.8 }),
  'herla-horn': cut('Herla', 'amulet', 'Hunting Horn', { ore: 3, essence: 4 }, { damage: 4.5 }),
  'herla-bridle': cut('Herla', 'rings', 'Bridle Rings', { ore: 4, essence: 3 }, { rate: 2.6, damage: 1.6 }),
  'herla-teeth': cut('Herla', 'earrings', 'Hound’s Teeth', { scrap: 4, essence: 3 }, { rate: 2.8 }),

  'barrow-mail': cut('Barrow', 'armor', 'Barrow Mail', { ore: 5, stone: 4, essence: 2 }, { area: 1.6 }, [12, 3, 42]),
  'barrow-skirt': cut('Barrow', 'trousers', 'Grave Tassets', { ore: 3, stone: 4 }, { health: 9, haste: 1.2 }),
  'barrow-treads': cut('Barrow', 'boots', 'Cairn Treads', { stone: 7, ore: 2 }, { guard: 7, area: 1.8 }),
  'barrow-torc': cut('Barrow', 'amulet', 'King’s Torc', { ore: 4, essence: 4 }, { haste: 3 }),
  'barrow-oaths': cut('Barrow', 'rings', 'Oath Rings', { ore: 4, essence: 3 }, { area: 3.2 }),
  'watch-cuirass': cut(
    'Sunwatch',
    'armor',
    'Meridian Cuirass',
    { ore: 6, essence: 2, scrap: 3 },
    { damage: 1.6 },
    [11, 3, 37],
  ),
  'watch-plates': cut('Sunwatch', 'trousers', 'Dusk Faulds', { ore: 4, scrap: 3 }, { guard: 6, health: 6 }),
  'watch-greaves': cut('Sunwatch', 'boots', 'Sunstriders', { ore: 5, stone: 3 }, { guard: 5, speed: 0.09 }),
  'watch-dial': cut('Sunwatch', 'amulet', 'Noon Dial', { ore: 3, essence: 4 }, { damage: 2.8, area: 1.2 }),
  'watch-rings': cut('Sunwatch', 'rings', 'Oath of Ash', { ore: 4, essence: 3 }, { damage: 2, rate: 1.7 }),
  'watch-rays': cut('Sunwatch', 'earrings', 'Last Rays', { scrap: 4, essence: 3 }, { guard: 5, haste: 1.6 }),
  'nacre-plate': cut('Nacre', 'armor', 'Breaker Plate', { ore: 6, essence: 3 }, {guard: 2}, [9, 2, 26]),
  'nacre-scale': cut('Nacre', 'trousers', 'Abyss Scales', { wood: 4, essence: 4 }, {evasion: 1, affliction: 5}),
  'nacre-boots': cut('Nacre', 'boots', 'Sounding Boots', { scrap: 5, wood: 3 }, {speed: .12, guard: 2}),
  'nacre-shell': cut('Nacre', 'amulet', 'Echo Shell', { ore: 3, essence: 5 }, {area: 3, haste: 2}),
  'nacre-pearl': cut('Nacre', 'rings', 'Storm Pearl', { ore: 4, scrap: 3 }, {affliction: 5, damage: 1.5}),
  'nacre-tears': cut('Nacre', 'earrings', 'Siren Tears', { scrap: 4, essence: 5 }, {luck: .9, reach: .16}),
  'night-mantle': cut('Nightglass', 'armor', 'Lacquered Mantle', { ore: 5, essence: 3 }, { haste: 2 }, [7, 2, 22]),
  'night-stride': cut('Nightglass', 'trousers', 'Glassweave', { wood: 3, essence: 4 }, { evasion: 1, area: 4 }),
  'night-boots': cut('Nightglass', 'boots', 'Whisper Soles', { scrap: 4, wood: 3 }, { speed: 0.11, reach: 0.12 }),
  'night-drop': cut('Nightglass', 'amulet', 'Twilight Drop', { ore: 3, essence: 4 }, { guard: 1, haste: 2 }),
  'night-bands': cut('Nightglass', 'rings', 'Black Halo', { ore: 4, scrap: 2 }, { area: 4, rate: 2 }),
  'night-shards': cut('Nightglass', 'earrings', 'Echo Shards', { scrap: 3, essence: 4 }, { affliction: 5, luck: 0.6 }),
  'shore-coat': cut('Shoreline', 'armor', 'Tide Coat', { wood: 4, scrap: 5, essence: 2 }, { speed: 0.1 }, [8, 2, 24]),
  'shore-silk': cut('Shoreline', 'trousers', 'Seasilk Breeches', { wood: 4, scrap: 3 }, { speed: 0.07, evasion: 1.5 }),
  'shore-boots': cut('Shoreline', 'boots', 'Reefwalkers', { scrap: 5, wood: 3 }, { speed: 0.17, rate: 1.4 }),
  'shore-pearl': cut('Shoreline', 'amulet', 'Salt Pearl', { ore: 3, essence: 4 }, { reach: 0.29, haste: 1.4 }),
  'shore-loops': cut('Shoreline', 'rings', 'Undertow Loops', { ore: 4, essence: 3 }, { rate: 2.2, area: 1.5 }),
  'shore-drops': cut('Shoreline', 'earrings', 'Rain Pendants', { scrap: 4, essence: 3 }, { evasion: 1.6, luck: 2 }),
  'barrow-coins': cut('Barrow', 'earrings', 'Eye Coins', { stone: 3, essence: 4 }, { health: 6, haste: 1.5 }),
} as const satisfies Record<string, Cut>
export type WearKind = keyof typeof WEAR
export const WEAR_KINDS = Object.keys(WEAR) as WearKind[]
export const isWear = (kind: string): kind is WearKind => Object.hasOwn(WEAR, kind)
export const cutOf = (kind: WearKind): Cut => WEAR[kind]
export const piecesOf = (set: SetId) => WEAR_KINDS.filter((kind) => WEAR[kind].set === set)

/** The six pieces that fall on a map, and past the last map whatever the deep holds. */
export function fieldWear(stage: number, depth: number, roll: number, pick: number): WearKind {
  const wild = SET_IDS[2 + Math.min(4, Math.floor(roll * 5))]!
  const home =
    stage === 4 ? (roll < 0.5 ? 'Sunwatch' : 'Shoreline') : (SET_IDS.find((id) => SETS[id].stage === stage) ?? wild)
  // Mostly the map's own, now and then a stranger's; deep in Endless anything at all.
  const pool = piecesOf(depth > 3 || (stage !== 4 && roll > 0.86) ? wild : home)
  return pool[Math.min(pool.length - 1, Math.floor(pick * pool.length))]!
}
/** How often a chest, by its grade, holds something to wear, and how good that is. */
export const CHEST_WEAR = [0.3, 0.42, 0.55, 0.72, 0.9, 1] as const

export const HORN = { kills: 24, seconds: 6, speed: 1.14, rate: 1.22, damage: 1.15 } as const
export const HUSK = { reach: 2.7, most: 3, damage: 9, seconds: 2.6 } as const
export const REFUSAL = { life: 0.5, reach: 7.5, damage: 34, chill: 3.2 } as const
