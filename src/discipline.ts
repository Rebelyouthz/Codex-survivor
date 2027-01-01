import type { WeaponId, SurvivorPowerId } from './combat.ts'
import { MAX_RANK } from './refinement.ts'

// Practice belongs to a weapon family, not to an item. A better drop or a
// dismantled gun must never wipe the techniques learned with the old one.
export const thresholds = [6, 28, 72, 152, 280, 460] as const
export const practiceLimit = 80
export const finalPractice = thresholds[thresholds.length - 1]
export const schoolMarks = ['grip', 'sight', 'craft', 'strike', 'evolve', 'link', 'fuse'] as const
export type Mark = typeof schoolMarks[number]
/** The echo has to deal damage. Learning a move or drawing two cards is not proof. */
export type Finish = 1 | 2
export type SealBook = Partial<Record<WeaponId, Finish>>
export type Training = { practice: number; learned: Mark[]; seal?: Finish }
export type WeaponDisplay = { weapon: WeaponId; gilded: boolean }
export type Disciplines = { weapons: Partial<Record<WeaponId, Training>>; focus?: WeaponId; mounted?: WeaponId; opener?: WeaponId }
export type Practice = Partial<Record<WeaponId, number>>
export type StudyOrder = { weapon: WeaponId; change: Mark | 'focus'; expected: string }

export const techniques = {
  tempo: ['Light touch', '+5% attack rate.'],
  reload: ['Quick hands', 'Reload time −8%.'],
  carry: ['Field pack', '+15% starting reserve ammo, rounded up.'],
  swift: ['Slipstream', '+12% projectile speed.'],
  special: ['Second wind', 'Special cooldown −10% when cast with this weapon.'],
  fresh: ['Opening cut', '+10% direct damage against foes at 75% HP or more.'],
  mercy: ['Last rites', '+14% direct damage against foes at 35% HP or less.'],
  close: ['In the pocket', '+10% direct damage within 4 m.'],
  far: ['Long watch', '+12% direct damage from 6 m away or more.'],
  heavy: ['Giant killer', '+10% direct damage to brutes, champions and bosses.'],
  head: ['Eye line', '+15% direct damage on head hits.'],
  steps: ['Footwork', '+7% direct damage while moving.'],
  brace: ['Sure footing', '+9% direct damage when standing still.'],
  guard: ['Take cover', 'Direct hits restore 2 guard. Once every 3 s.'],
  spark: ['Hot wire', 'Direct hits grant 0.6 special charge. Once every 3 s.'],
  dodge: ['Quick exit', 'Direct hits reduce Dash cooldown by 0.25 s. Once every 2 s.'],
  mend: ['Blood knot', 'Direct kills restore 1 HP. Once every 5 s.'],
  push: ['Hard stop', 'Push an ordinary foe back on contact. Once every 0.6 s.'],
  puncture: ['Needlepoint', 'One extra body per ordinary shot, up to the penetration cap.'],
  chamber: ['Full bore', '+16% damage on the first regular volley of each magazine.'],
  last: ['Parting shot', '+22% damage on the final regular volley of each magazine.'],
  power: ['Full draw', '+12% base damage on specials.'],
} as const
export type Technique = keyof typeof techniques

// The shape determines the ground footprint, target budget and response.
// All values are before armour, status modifiers and the boss damage limit.
export const echoes = {
  shock: { title: 'Arc', detail: '3 jumps within 4 m', delay: 3.5, force: 18 },
  frost: { radius: 2.5, visual: 'nova', element: 'ice', title: 'Frost', detail: '2.5 m ice burst', delay: 3.8, force: 17 },
  heat: { radius: 2, visual: 'pyre', element: 'fire', title: 'Cinder', detail: '2 m fire burst', delay: 3.4, force: 23 },
  crush: { radius: 2.7, visual: 'quake', element: 'physical', title: 'Tremor', detail: '2.7 m knockback', delay: 4, force: 22 },
  well: { radius: 2.8, visual: 'rift', element: 'physical', title: 'Tide', detail: '2.8 m inward pull', delay: 4, force: 15 },
  venom: { radius: 2.1, visual: 'blightpool', element: 'poison', title: 'Miasma', detail: '2.1 m poison burst', delay: 3.6, force: 18 },
  steel: { radius: 2.8, visual: 'aura', element: 'physical', title: 'Razor', detail: '2.8 m low cut', delay: 3.6, force: 24 },
  tide: { radius: 2.5, visual: 'waterfall', element: 'physical', title: 'Undertow', detail: '2.5 m soak for 3 s except bosses', delay: 3.5, force: 20 },
} as const
export type Echo = keyof typeof echoes
function line(
  name: string, partner: SurvivorPowerId, effect: Echo, union: Echo,
  grip: Technique, craft: Technique, sight: Technique, strike: Technique,
) {
  return { name, partner, effect, union, grip, craft, sight, strike }
}
// Pair every manual with an actual automatic card. The automatic still
// has to be discovered and drawn. A plan never injects a locked card.
export const schools = {
  katana:     line('Moonwake',       'aura',       'steel','frost', 'tempo','dodge','steps','mend'),
  pistol:     line('Blue Hour',      'lightning',  'shock','crush', 'reload','chamber','fresh','head'),
  smg:        line('Rainmaker',      'waterfall',  'tide','shock',  'carry','reload','steps','spark'),
  shotgun:    line('Fault Line',     'quake',      'crush','heat',  'reload','push','close','mend'),
  machineGun: line('Forge Bellows',  'pyre',       'heat','crush',  'carry','swift','brace','spark'),
  rifle:      line('Perihelion',     'orbit',      'steel','shock', 'swift','puncture','far','heavy'),
  rocket:     line('Crater Lake',    'meteor',     'heat','well',   'reload','special','fresh','heavy'),
  prism:      line('Afterimage',     'rift',       'well','shock',  'reload','guard','far','power'),
  frost:      line('White Silence',  'nova',       'frost','steel', 'tempo','carry','close','guard'),
  sun:        line('Corona',         'sunwheel',   'heat','steel',  'reload','spark','steps','mercy'),
  storm:      line('Cloudburst',     'thunderhead','shock','tide',  'swift','special','heavy','power'),
  longbow:    line('Black Feather',  'ravens',     'steel','venom', 'reload','swift','far','head'),
  crossbow:   line('Deep Winter',    'avalanche',  'frost','crush', 'tempo','guard','fresh','heavy'),
  revolver:   line('Sixth Bell',     'bell',       'crush','shock', 'reload','last','head','dodge'),
  blunderbuss:line('Foundry',        'firefault',  'crush','heat',  'carry','chamber','close','push'),
  chakram:    line('Twin Moons',     'blades',     'steel','well',  'tempo','mend','steps','swift'),
  railgun:    line('North Star',     'voltlance',  'shock','frost', 'reload','chamber','far','spark'),
  flaregun:   line('Sentry Fire',    'fusepot',    'heat','crush',  'reload','chamber','close','power'),
  needler:    line('Viper School',   'blightpool', 'venom','well',  'tempo','puncture','head','steps'),
  arcfork:    line('High Current',   'stormheron','shock','well', 'reload','last','spark','fresh'),
  sunjaw:     line('Molten Salt',    'saltspire', 'heat','crush', 'carry','reload','close','push'),
  thornjack:  line('Red String',     'ghostbow',  'steel','venom','swift','chamber','far','head'),
  slugger:    line('Shelf Break',    'glacialrift','frost','crush', 'swift','heavy','brace','push'),
  repeater:   line('Twin Sparks',    'twinfall',   'shock','heat',  'swift','last','brace','heavy'),
  harpoon:    line('Keelhaul',       'geyser',     'well','tide',   'reload','guard','heavy','swift'),
  viper:      line('Adder’s Nest',   'mire',       'venom','well',  'tempo','last','mercy','mend'),
  shard:      line('Snowblind',      'frostchain', 'frost','well',  'reload','dodge','close','power'),
  sunspike:   line('Daybreak',       'sundial',    'heat','shock',  'tempo','last','heavy','special'),
  foldbow:    line('Tripline',       'bramble',    'steel','frost', 'carry','guard','steps','dodge'),
  glassgun:   line('Mirror Hall',    'prismray',   'shock','steel', 'reload','special','brace','chamber'),
  nailer:     line('Grave Nails',    'bonefan',    'steel','crush', 'tempo','swift','fresh','mend'),
  flame:      line('Fireflies',      'sunbee',     'heat','venom',  'carry','spark','close','dodge'),
  mortar:     line('Marsh Light',    'totem',      'venom','heat',  'reload','carry','far','last'),
  lantern:    line('Night Ferry',    'hands',      'well','venom',  'tempo','guard','mercy','power'),
  censer:     line('Vespers',        'hexes',      'crush','venom', 'reload','special','steps','mend'),
  cinderlock: line('Matchstick',     'emberkite',  'heat','shock',  'tempo','last','fresh','head'),
  keelbolt:   line('Anchor Chain',   'lodestar',   'well','crush',  'reload','push','heavy','power'),
  hornetgun:  line('Queen’s Levy',   'scarab',     'venom','shock', 'carry','swift','steps','mercy'),
  saltshot:   line('Brine Wake',     'tidefork',   'tide','frost',  'reload','last','close','guard'),
  glacerifle: line('Ice Floe',       'hailwheel',  'frost','tide',  'tempo','swift','far','dodge'),
  sawthorn:   line('Briar Crown',    'razorwing',  'steel','venom', 'tempo','guard','fresh','mercy'),
  veindrinker:line('Red Communion',  'soulfang',   'venom','steel', 'reload','last','heavy','mend'),
  tidecoil:   line('Cold Current',   'floodgate',  'tide','shock',  'carry','spark','close','tempo'),
  wraithbell: line('Hollow Choir',   'voidloom',   'well','frost',  'swift','power','mercy','special'),
  cindermaw:  line('Kiln Door',      'cindercoil', 'heat','crush',  'reload','chamber','close','spark'),
} satisfies Record<WeaponId, ReturnType<typeof line>>

export const schoolIds = Object.keys(schools) as WeaponId[]
export function isManual(id: unknown): id is WeaponId {
  return typeof id === 'string' && Object.hasOwn(schools, id)
}
export function schoolPoints(practice: number) {
  let n = 0
  while (n < thresholds.length && practice >= thresholds[n]) n++
  return n
}
export function requires(mark: Mark, learned: readonly Mark[]) {
  switch (mark) {
    case 'craft': return learned.includes('grip')
    case 'strike': return learned.includes('sight')
    case 'evolve': return learned.includes('strike') || learned.includes('craft')
    case 'link': return learned.includes('sight') || learned.includes('grip')
    case 'fuse': return learned.includes('evolve') && learned.includes('link') &&
      learned.includes('sight') && learned.includes('grip')
    default: return true
  }
}
function validBuild(list: Mark[], points: number) {
  return list.length <= points && new Set(list).size === list.length &&
    list.every(mark => schoolMarks.includes(mark) && requires(mark, list))
}

export function restoreDisciplines(value: unknown): Disciplines {
  const book: Disciplines = { weapons: {} }
  if (!value || typeof value !== 'object') return book
  const saved = value as Disciplines
  for (const id of schoolIds) {
    const row = saved.weapons?.[id]
    if (!row || !Number.isSafeInteger(row.practice) || row.practice < 1) continue
    const practice = Math.min(row.practice, finalPractice)
    const learned = Array.isArray(row.learned) && validBuild(row.learned, schoolPoints(practice)) ? [...row.learned] : []
    const rowOut: Training = book.weapons[id] = { practice, learned }
    // Returning points may remove a technique. A historic achievement stays
    // valid only if this weapon has, at some point, had enough practice.
    if ((row.seal === 1 && practice >= thresholds[2]) || (row.seal === 2 && practice >= finalPractice))
      rowOut.seal = row.seal
  }
  if (isManual(saved.mounted) && book.weapons[saved.mounted]?.seal) book.mounted = saved.mounted
  if (isManual(saved.opener)) book.opener = saved.opener
  if (isManual(saved.focus) && book.weapons[saved.focus]?.learned.includes('link')) book.focus = saved.focus
  return book
}

export function recordPractice(book: Disciplines, gains: Practice, seconds: number, earned?: SealBook) {
  if (!Number.isFinite(seconds) || seconds < 0) return
  const cap = Math.min(practiceLimit, 2 + Math.floor(seconds * 2))
  let first = false
  for (const weapon of schoolIds) {
    const gain = gains[weapon]
    if (!gain || !Number.isSafeInteger(gain) || gain < 1) continue
    const row = book.weapons[weapon] ??= { practice: 0, learned: [] }
    row.practice = Math.min(finalPractice, row.practice + Math.min(gain, cap))
    // At full practice, a fusion can still earn gold. A saved build or
    // someone else's hit cannot unlock a weapon without its own practice.
    const seal = earned?.[weapon]
    if ((seal === 1 || seal === 2) && seal > (row.seal ?? 0) && row.learned.includes('evolve') &&
        (seal === 1 || row.learned.includes('fuse'))) {
      // Only the first ever award hangs itself. Keep an intentionally
      // empty wall empty, and never replace someone’s favourite weapon.
      if (!book.mounted && !schoolIds.some(id => book.weapons[id]?.seal)) first = true
      row.seal = seal
    }
  }
  // The study records seals in hit order. Only consider validated awards,
  // since one expedition can bring home several for the first time.
  if (first && earned) for (const weapon of Object.keys(earned)) {
    if (!isManual(weapon) || !book.weapons[weapon]?.seal) continue
    book.mounted = weapon
    break
  }
}

export type MountOrder = { expected?: WeaponId; weapon: WeaponId | null }
export function mountWeapon(book: Disciplines, order: MountOrder) {
  if (order.expected !== book.mounted) return false
  if (order.weapon === null) {
    if (!book.mounted) return false
    delete book.mounted
    return true
  }
  if (!isManual(order.weapon) || !book.weapons[order.weapon]?.seal || order.weapon === book.mounted) return false
  book.mounted = order.weapon
  return true
}
export function mountedWeapon(book: Disciplines): WeaponDisplay | undefined {
  const weapon = book.mounted
  const tier = weapon && book.weapons[weapon]?.seal
  if (weapon && tier) return { weapon, gilded: tier === 2 }
}

export function availablePoints(row?: Training) {
  return row ? schoolPoints(row.practice) - row.learned.length : 0
}
export function unspentTraining(book: Disciplines) {
  return schoolIds.reduce((total, id) => total + availablePoints(book.weapons[id]), 0)
}
export function schoolStamp(book: Disciplines, weapon: WeaponId) {
  const row = book.weapons[weapon]
  return [book.focus, row?.practice, ...(row?.learned ?? [])].join('/')
}
export function changeSchool(book: Disciplines, order: StudyOrder) {
  const { weapon, change } = order
  if (!isManual(weapon) || schoolStamp(book, weapon) !== order.expected) return false
  const row = book.weapons[weapon]
  if (!row) return false
  if (change === 'focus') {
    if (!row.learned.includes('link')) return false
    if (book.focus === weapon) delete book.focus
    else book.focus = weapon
    return true
  }
  const next = row.learned.includes(change) ? row.learned.filter(m => m !== change) : [...row.learned, change]
  if (!validBuild(next, schoolPoints(row.practice))) return false
  row.learned = next
  if (book.focus === weapon && !next.includes('link')) delete book.focus
  return true
}

export function fusionReady(id: WeaponId, levels: Readonly<Record<string, number>>) {
  return levels[id] >= MAX_RANK && levels[schools[id].partner] >= MAX_RANK
}
