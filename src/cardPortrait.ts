import { isTrialTerrain } from './trialArms.ts'
import { isField, petSlot, type CardDefinition } from './combat.ts'
import { isAction } from './fieldActions.ts'
import type { FusionId } from './mastery.ts'
import { lootIcon } from './rewards.ts'

/** What the player sees in the hand. Ground effects can still consume an automatic slot. */
const terrain = new Set(['meteor', 'waterfall', 'rift', 'pyre', 'lodestar', 'hands', 'totem', 'hexes', 'bramble', 'geyser', 'sundial', 'mire', 'avalanche', 'stonehail', 'dustdevil', 'waspnest', 'saltspire'])
export type CardType = 'manual' | 'auto' | 'environment' | 'passive'

export function cardType({ id, kind }: Pick<CardDefinition, 'id' | 'kind'>): CardType {
  if (kind === 'manual' || isAction(id) || petSlot(id) === 'Pet command' || id === 'slot-manual') return 'manual'
  if (isField(id) || terrain.has(id) || isTrialTerrain(id)) return 'environment'
  if (kind === 'power' || id === 'slot-automatic') return 'auto'
  return 'passive'
}

// Each line is a physical row of painted cells, left-to-right. The same
// illustration follows a card into the vault, recipe book and detail view.
const sheets = [
  [
    'katana pistol smg',
    'shotgun machineGun rifle',
    'rocket sunspike foldbow',
  ], [
    'glassgun harpoon viper',
    'shard prism frost',
    'sun storm nailer',
  ], [
    'flame mortar lantern censer',
    'blades scythe quake opener',
    'aura meteor waterfall lightning',
    'shock electric-shot edge tempo',
  ], [
    'stride vital field stock',
    'pierce split dodge span',
    'linger lodestar sandclock sunbee',
    'pyre orbit rift nova',
  ], [
    'vamp focus thorns storm-tide',
    'firestorm shatterpoint convergence flareguard',
    'backtrace tuningfork fetch-find fell-joint',
    'lead-home watch-eye trail-nose wing-guard',
  ], [
    'executioner frenzy scavenger second-wind',
    'still-hand two-breaths last-rivet suture',
    'reserve-core horizon conductor windfall',
    'glass-path cinder-step cold-front lode',
  ], [
    'undertow fault ravens hands',
    'totem hexes bell cornered',
    'splinters hourglass tooth momentum',
    'slot-manual slot-automatic slot-passive fusion-lodestar',
  ], [
    'huntress herald reaver keeper',
    'winter ember singer huntress-gift',
    'huntress-rite huntress-oath herald-gift herald-rite',
    'herald-oath reaver-gift reaver-rite reaver-oath',
  ], [
    'keeper-gift keeper-rite keeper-oath winter-gift',
    'winter-rite winter-oath ember-gift ember-rite',
    'ember-oath singer-gift singer-rite singer-oath',
    'supply-rounds supply-health overdrive',
  ], [
    'fusion-lightning fusion-meteor fusion-aura fusion-pistol',
    'fusion-shotgun fusion-smg fusion-prism fusion-sun',
    'fusion-katana fusion-harpoon fusion-viper fusion-shard',
  ], [
    'fusion-blades fusion-scythe fusion-flame fusion-nailer',
    'fusion-mortar fusion-lantern fusion-censer fusion-hands',
    'fusion-tooth fusion-dodge fusion-opener',
  ], [
    'sunwheel bonefan frostchain scarab',
    'prismray bramble geyser sundial',
    'mire avalanche fusion-sunwheel fusion-bonefan',
    'fusion-frostchain fusion-scarab fusion-prismray grimoire',
  ], [
    'longbow crossbow revolver',
    'blunderbuss chakram railgun',
    'repeater emberfan rimegate',
    'boltstep witchfire starfall',
    'runeshell galeheart wildspark',
    'crossbrand edgewatch arrowhead',
  ], [
    'magnet-pill blade-rush',
    'rapid-fire heartseed',
  ], [
    'cinderlock keelbolt hornetgun',
    'saltshot glacerifle emberkite',
    'hailwheel thornshot voltlance',
    'gravechoir firefault glacialrift',
    'briarwell thunderhead twinfall',
  ], [
    'sawthorn veindrinker tidecoil wraithbell cindermaw',
    'razorwing soulfang tidefork voidloom cindercoil',
    'bloodmill redtithe floodgate nightveil blightpool',
    'scarlet-thread hollow-heart rimeheart drowned-pearl witch-oath',
  ], [
    'flaregun needler slugger knifeflight stormlash',
    'fusepot skyaxe ghostbow ramshead glassharp',
    'stonehail dustdevil waspnest earthdrum greenward',
    'nightglass luckycoin windboot ironheart kindle',
  ], [
    'arcfork sunjaw thornjack',
    'stormheron saltspire hawkeye',
  ],
]

// Leave a few texels inside the painting on all four sides. Percentages for
// background-position are relative to the difference between tile and sheet.
const inset = 0.035
const size = (n: number) => (100 * n / (1 - 2 * inset)).toFixed(3) + '%'
const offset = (i: number, n: number) => (100 * (i + inset) / (n - 1 + 2 * inset)).toFixed(3) + '%'
const art = new Map<string, string>()
sheets.forEach((rows, sheet) => {
  const columns = rows[0].split(' ').length
  rows.forEach((row, y) => row.split(' ').forEach((id, x) => {
    const cell = offset(x, columns) + ' ' + offset(y, rows.length)
    const scale = size(columns) + ' ' + size(rows.length)
    art.set(id, `<span aria-hidden="true" class="card-portrait scene-${sheet + 1}" style="--cell:${cell};--scale:${scale}"></span>`)
  }))
})

export function portraitMarkup(id: string, fusion?: FusionId) {
  return art.get(fusion ? 'fusion-' + fusion : id) ?? lootIcon(id)
}

export function paintPortrait(icon: HTMLElement, id: string, fusion?: FusionId) {
  icon.innerHTML = portraitMarkup(id, fusion)
}
