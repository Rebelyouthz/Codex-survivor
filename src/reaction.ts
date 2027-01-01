import type { CombatEvent, WeaponId } from './combat.ts'
import { plainCutStep } from './impactMotion.ts'

// All parameters are shared by the live flinch and the captured death pose.
// Velocity and lift are world units per second, rotation is in radians.
function response(force: number, recovery: number, velocity: number, lift: number, turn: number, friction: number) {
  return { force, recovery, velocity, lift, turn, friction }
}
const manual = {
  cinderlock: response(1.05,.26,3.55,.93,.52,5.7),
  keelbolt: response(1.64,.42,8.21,1.31,.24,3.8),
  hornetgun: response(.55,.12,1.57,.41,.38,6.6),
  saltshot: response(1.68,.46,9.82,2.1,.69,3.1),
  glacerifle: response(.92,.24,4.2,.5,.21,4.3),
  sawthorn: response(1.16,.31,3.54,.72,1.52,4.75),
  veindrinker: response(.96,.24,3.18,.49,.46,5.51),
  tidecoil: response(.85,.21,4.85,.85,.39,3.57),
  wraithbell: response(1.17,.39,2.38,.26,1.02,6.32),
  cindermaw: response(1.57,.43,8.48,1.71,.76,3.44),
  longbow: response(.79,.18,2.1,.36,.19,4.2),
  crossbow: response(1.47,.38,6.6,.81,.21,4.9),
  revolver: response(1.12,.29,3.8,.89,.41,5.6),
  blunderbuss: response(1.62,.44,9.3,1.9,.76,3.4),
  chakram: response(1.24,.27,5.3,.73,.86,4.7),
  railgun: response(1.71,.32,9.7,1.15,.22,4.4),
  flaregun: response(1.03,.22,4.9,.55,.42,4.7),
  needler: response(.49,.12,1.64,.21,.18,7.3),
  arcfork: response(.79,.186,2.38,.34,.65,6.65),
  sunjaw: response(1.51,.415,8.48,1.67,.88,3.54),
  thornjack: response(1.44,.36,7.88,.75,.22,4.27),
  slugger: response(1.65,.35,9.12,1.37,.48,3.8),
  repeater: response(.84,.16,3.5,.57,.27,6.4),
  sunspike: response(1.65, 0.34, 8.2, 1.65, 0.29, 5.1),
  foldbow: response(0.72, 0.15, 4.6, 0.47, 0.12, 3.8),
  glassgun: response(1.16, 0.25, 5.1, 0.68, 0.39, 5.2),
  harpoon: response(1.4, 0.31, 7.8, 1.3, 0.25, 4.8),
  viper: response(0.58, 0.14, 1.95, 0.32, 0.4, 6),
  shard: response(0.86, 0.31, 3.8, 0.4, 0.18, 2.7),
  pistol: response(0.94, 0.25, 2.9, 0.66, 0.31, 6),
  smg: response(0.61, 0.15, 2.1, 0.38, 0.21, 7),
  rifle: response(1.09, 0.21, 4.7, 1.21, 0.23, 5),
  shotgun: response(1.55, 0.4, 10.1, 2.45, 0.63, 3.2),
  machineGun: response(1.23, 0.29, 6.4, 1.79, 0.91, 4.8),
  rocket: response(1.72, 0.44, 11.6, 5.38, 4.35, 4.5),
  katana: response(1.42, 0.36, 5.2, 1.3, 1.36, 4.9),
  storm: response(1.17, 0.34, 2.24, 0.32, 0.47, 5),
  sun: response(1.12, 0.29, 4.1, 1.7, 2.94, 5.5),
  prism: response(1.33, 0.34, 7.9, 1.34, 0.17, 4),
  frost: response(0.72, 0.39, 2.26, 0, 0.09, 2.4),
  flame: response(0.34, 0.2, 1.3, 0.2, 0.3, 5),
  nailer: response(0.62, 0.21, 3.6, 0.1, 0.5, 6),
  mortar: response(1.3, 0.42, 6.2, 3.1, 2.3, 4),
  lantern: response(0.86, 0.34, 3.2, 1.1, 1.2, 3.4),
  censer: response(1.56, 0.36, 8.4, 2.1, 2.6, 4.4),
  enemy: response(0.9, 0.29, 2.2, 0.78, 0.45, 6),
} satisfies Record<WeaponId | 'enemy', ReturnType<typeof response>>
const powers = {
  knifeflight: response(.78,.16,2.4,.34,.65,5.3),
  stormlash: response(1.09,.24,3.8,.72,1.63,4.7),
  fusepot: response(1.56,.36,7.64,3.86,3.31,4),
  skyaxe: response(1.47,.31,4.58,.69,2.09,4.7),
  stormheron: response(1.09,.27,4.76,.86,.63,4.93),
  saltspire: response(1.37,.32,2.1,2.61,.16,5.43),
  ghostbow: response(.94,.21,4.24,.47,.18,4.1),
  ramshead: response(1.75,.41,10.7,2.66,1.38,3.2),
  glassharp: response(.87,.29,2.2,.22,.71,5.1),
  stonehail: response(1.53,.39,3.2,.09,1.1,5.8),
  dustdevil: response(.95,.28,-1.7,2.1,4.3,4.6),
  waspnest: response(.61,.14,1.19,.25,.58,6.6),
  sunwheel: response(1.11,.26,4.2,.46,2.52,4.1),
  bonefan: response(.79,.19,3.8,.51,.29,5.3),
  frostchain: response(.91,.42,-3.6,.24,.63,4.3),
  scarab: response(.52,.22,1.3,.16,.37,5.9),
  emberkite: response(1.23,.29,5.41,2.42,1.29,4.6),
  hailwheel: response(1.39,.38,7.53,1.07,.59,3.8),
  thornshot: response(.81,.26,3.32,.83,.47,5.2),
  voltlance: response(1.28,.34,4.77,.6,.35,5.5),
  gravechoir: response(.91,.42,1.26,.17,.48,5.1),
  firefault: response(1.41,.4,6.2,3.5,2.64,4.2),
  glacialrift: response(1.14,.28,4.06,.53,.27,3.9),
  briarwell: response(.64,.36,1.34,.26,.45,6.2),
  thunderhead: response(1.32,.31,4.98,1.05,.43,4.7),
  twinfall: response(1.83,.48,9.7,3.94,3.05,3.7),
  razorwing: response(1.13,.26,4.2,1.08,2.38,4.6),
  soulfang: response(.79,.34,-1.7,.32,.61,6.1),
  tidefork: response(.89,.24,4.4,.51,.16,4.5),
  voidloom: response(.7,.44,-2.14,.47,1.32,5.7),
  cindercoil: response(1.12,.36,3.49,1.53,2.05,4.9),
  bloodmill: response(1.48,.33,5.16,1.85,3.7,4.1),
  redtithe: response(.83,.37,-1.54,.88,.72,5.2),
  floodgate: response(1.52,.46,8.2,2.15,.42,3.6),
  nightveil: response(1.17,.45,3.25,.84,1.54,4.8),
  blightpool: response(.56,.38,.84,.23,.49,6.7),
  prismray: response(1.24,.35,5.4,.74,.28,5.1),
  bramble: response(.86,.43,1.1,.37,.45,5.8),
  geyser: response(1.44,.38,1.3,4.9,1.17,4.6),
  sundial: response(.92,.24,2.6,.58,1.48,5.6),
  mire: response(.43,.34,.61,.11,.32,6.1),
  avalanche: response(1.74,.47,7.8,2.16,2.39,3.2),
  lodestar: response(1.86, 0.53, 8.6, 1.26, 2.64, 4.7),
  sandclock: response(0.52, 0.18, 3.2, 0.42, 0.54, 4.4),
  sunbee: response(0.83, 0.29, 2.47, 0.4, 0.23, 6.1),
  ravens: response(0.72, 0.25, 3.1, 0.3, 1.2, 5.6),
  hands: response(1.05, 0.42, 1.4, 0.2, 0.3, 3),
  totem: response(0.6, 0.24, 2.2, 0.2, 0.5, 5),
  hexes: response(1.28, 0.33, 6.4, 3, 1.9, 4.4),
  bell: response(1.34, 0.44, 8.2, 0.9, 1.1, 3.4),
  quake: response(1.59, 0.48, 5.2, 4.65, 1.34, 3.8),
  pyre: response(0.82, 0.36, 2.8, 1.04, 0.95, 4.9),
  orbit: response(0.79, 0.33, 2.7, 0.12, 0.74, 3.3),
  blades: response(0.9, 0.24, 3.4, 0.7, 1.7, 5.4),
  scythe: response(1.5, 0.42, 6.6, 1.5, 2.1, 4.2),
  meteor: response(1.65, 0.46, 8.3, 3.65, 2.8, 4),
  waterfall: response(1.09, 0.37, 7.7, 0.3, 0.57, 2.25),
  rift: response(1.06, 0.39, -5.3, 2.2, 3.9, 4.8),
  aura: response(0.62, 0.23, 2.4, 0.32, 0.61, 5),
  nova: response(1.2, 0.36, 7.6, 1.72, 0.67, 3.1),
  lightning: response(1.32, 0.45, 1.2, 0.81, 0.65, 6.4),
  shock: response(1.15, 0.29, 4.2, 0.44, 0.82, 5.7),
}
const bite = response(1.02, 0.28, 4.4, 0.9, 0.5, 5)
const pulse = response(1.38, 0.38, 9.1, 3.1, 0.83, 4)
const fallingStone = response(1.48, 0.48, 2.9, 0.08, 0.32, 6)
const reflected = response(.71, .26, 2.92, .37, .82, 5.2)
const conductive = response(.41, .18, .4, .11, .26, 6.4)
const embers = response(.21, .22, .43, .18, .12, 6)
const collapse = response(0, .35, 0, 0, 0, 6)
// A backhand checks the shoulder. A cut through the legs takes the feet
// sideways. A committed chop folds the spine down, without launching a body.
const cuts: Partial<Record<number, typeof manual.katana>> = {
  2: response(1.19, .29, 3.8, .68, 1.53, 5.3),
  4: response(1.48, .39, 3.45, .35, .91, 5.5),
  6: response(1.25, .39, 3.64, .21, 2.03, 4.2),
  7: response(1.64, .44, 3.25, .12, 1.04, 5.9),
}
export function reaction(e: CombatEvent) {
  if (e.lingering) return collapse
  if (e.source === 'rockfall') return fallingStone
  if (e.source === 'timber' || e.source === 'bloom') return pulse
  if (e.powerId) return powers[e.powerId]
  if (e.source === 'level' || e.source === 'counter' || e.source === 'garb') return pulse
  if (e.source === 'round-arc' || e.source === 'twin') return conductive
  if (e.source === 'mirror') return reflected
  if (e.source === 'pool' || e.source === 'embers') return embers
  if (e.source === 'nails') return manual.nailer
  if (e.source === 'pet') return e.element === 'electric' ? manual.storm : e.element === 'ice' ? manual.shard : bite
  if (e.bladeStep) return cuts[plainCutStep(e)] ?? manual[e.weapon]
  return manual[e.weapon]
}
export function bladeContact(e: CombatEvent) {
  if (e.lingering || e.powerId) return false
  // The censer hits with its own weight and holds the frame like a blade does.
  if (e.weapon === 'censer') return e.source === 'censer' || e.source === 'launch'
  return e.weapon === 'katana' && (e.source === 'katana' || e.source === 'launch' || e.source === 'air')
}

// A slash can emit many hits and kills in the same tick. Prefer its finishing beat,
// without multiplying camera travel or hit-stop by the number of bodies hit.
export function impactBeat(events: readonly CombatEvent[]) {
  let best: CombatEvent | undefined
  let priority = 0
  for (const e of events) {
    if (e.lingering) continue
    if (e.type === 'attack' && e.message === 'execution') return undefined
    const rank =
      e.type === 'parry'
        ? 6
        : e.type === 'kill'
          ? bladeContact(e)
            ? 5
            : 3
          : e.type === 'hit'
            ? bladeContact(e)
              ? 4
              : e.primed || e.zone === 'head'
                ? 2
                : 0
            : 0
    if (rank > priority) {
      priority = rank
      best = e
    }
  }
  return best
}
/**
 * Hit-stop for steel, in seconds. Attacker and target hold the contact frame
 * together: two to three frames for a quick cut, up to six for a blow that
 * launches or drops several foes at once. The pause grows with the weight of the
 * stroke, never with how often she swings.
 */
export function bladeStop(e: CombatEvent, events: readonly CombatEvent[]) {
  const base = e.source === 'launch' ? 0.07 : e.source === 'air' ? 0.078 : e.type === 'kill' ? 0.06 : 0.044
  const step = plainCutStep(e)
  const accent = step === 7 ? .023 : step === 4 ? .012 : step === 2 ? -.009 : step === 6 ? -.004 : 0
  let fallen = 0
  for (const other of events) if (other.type === 'kill' && bladeContact(other)) fallen++
  return Math.min(0.1, base + accent + 0.008 * Math.max(0, Math.min(4, fallen) - 1))
}
export type Fall =
  | 'kneel'
  | 'fall'
  | 'shock'
  | 'crush'
  | 'spin'
  | 'split'
  | 'wither'
  | 'burn'
  | 'freeze'
  | 'sweep'
  | 'slam'
  | 'snap'
  | 'cleave'
  | 'behead'
  | 'hinge'
  | 'stumble'
  | 'spiral'
  | 'ragged'
  | 'sever'
  | 'topple'
  | 'riddle'
  | 'corkscrew'
  | 'flip'
  | 'flail'

export const CLEAVES = ['split', 'cleave', 'behead'] as const

// One fifth of normal cuts separate the trunk or head. Use a cosmetic
// roll, independent of drops, attack cadence and reused pool indices.
function bladeFall(e: CombatEvent, seed: number): Fall {
  const roll = seed % 20
  const hard = e.source === 'air' || e.source === 'launch'
  const part = roll < (hard ? 7 : 4)
  const kind = e.enemyKind
  const step = plainCutStep(e)
  if (step === 6 && e.zone === 'leg') {
    if (kind === 'wing') return roll < 12 ? 'spiral' : 'flail'
    if (kind === 'boss' || kind === 'brute') return roll < 12 ? 'kneel' : 'hinge'
    if (kind === 'ram') return roll < 14 ? 'sweep' : 'topple'
    return part ? 'sever' : roll < 11 ? 'sweep' : roll < 16 ? 'stumble' : 'kneel'
  }
  if (step === 7 && (e.zone === 'core' || e.zone === 'head')) {
    if (kind === 'wing') return roll < 8 ? 'cleave' : 'slam'
    if (kind === 'boss' || kind === 'brute') return roll < 11 ? 'hinge' : 'slam'
    return roll < 9 ? 'cleave' : roll < 14 ? 'slam' : e.zone === 'head' ? 'snap' : 'kneel'
  }
  if (!hard && e.zone === 'core' && e.bladeCut === 'stab') {
    if (kind === 'wing') return roll < 12 ? 'spiral' : 'slam'
    if (kind === 'ram' || kind === 'brute' || kind === 'boss') return roll < 10 ? 'hinge' : 'stumble'
    return roll < 8 ? 'kneel' : roll < 15 ? 'snap' : 'fall'
  }
  if (!hard && (kind === 'grunt' || kind === 'shooter')) {
    if (e.zone === 'arm' && e.bladeCut && part) return 'sever'
    if (e.zone === 'core') {
      if (e.bladeCut === 'crosscut') return roll < 11 ? 'cleave' : 'ragged'
      if (e.bladeCut === 'spin') return roll < 7 ? 'split' : 'spin'
      if (e.bladeCut === 'draw') return roll < 9 ? 'split' : 'kneel'
    }
  }
  if (kind === 'wing') return part ? 'cleave' : roll < 13 ? 'spiral' : roll < 17 ? 'slam' : 'spin'
  if (kind === 'seer') return part ? 'cleave' : roll < 11 ? 'spin' : roll < 16 ? 'snap' : 'slam'
  if (kind === 'ram') return part ? 'cleave' : roll < 10 ? 'sweep' : roll < 15 ? 'slam' : 'fall'
  if (kind === 'brute' || kind === 'boss') {
    if (roll < (hard ? 4 : 2)) return 'cleave'
    if (roll < 7) return 'hinge'
    if (roll < 12) return 'ragged'
    return kind === 'boss' ? (roll < 16 ? 'kneel' : 'slam') : roll < 17 ? 'stumble' : 'sweep'
  }
  if (part) {
    if (e.zone === 'head') return 'behead'
    if (e.zone === 'arm' && roll % 2) return 'behead'
    return roll % 2 ? 'cleave' : 'split'
  }
  if (roll < 7 && (e.zone === 'arm' || e.zone === 'leg')) return 'sever'
  if (roll < 11) return 'ragged'
  if (e.zone === 'head') return roll < 16 ? 'snap' : 'kneel'
  if (e.zone === 'leg') return roll < 16 ? 'sweep' : 'stumble'
  if (kind === 'shooter') return roll < 14 ? 'spin' : roll < 17 ? 'snap' : 'kneel'
  return roll < 15 ? 'stumble' : roll < 18 ? 'fall' : 'kneel'
}

export function fallStyle(e: CombatEvent, _organic: boolean, seed: number): Fall {
  // The first option of each list is the signature of the weapon.
  const pick = (...options: Fall[]) => options[seed % options.length]
  if (e.source === 'bleed') return pick('kneel', 'fall', 'kneel', 'stumble')
  if (e.lingering) return e.element === 'fire' ? 'burn' : 'wither'
  if (e.powerId === 'emberkite') return pick('flail','burn','spiral')
  if (e.powerId === 'hailwheel') return pick('freeze','sweep','spin')
  if (e.powerId === 'thornshot') return pick('wither','riddle','stumble')
  if (e.powerId === 'voltlance') return pick('shock','snap','slam')
  if (e.powerId === 'gravechoir') return pick('kneel','hinge','fall')
  if (e.powerId === 'firefault') return pick('flip','burn','flail')
  if (e.powerId === 'glacialrift') return pick('freeze','hinge','topple')
  if (e.powerId === 'briarwell') return pick('sweep','kneel','wither')
  if (e.powerId === 'thunderhead') return pick('shock','stumble','shock')
  if (e.powerId === 'twinfall') return pick('crush','slam','burn')
  if (e.powerId === 'razorwing') return pick('cleave','spin','ragged')
  if (e.powerId === 'soulfang') return pick('kneel','hinge','stumble')
  if (e.powerId === 'tidefork') return pick('sweep','topple','stumble')
  if (e.powerId === 'voidloom') return pick('spiral','kneel','hinge')
  if (e.powerId === 'cindercoil') return pick('burn','spin','flail')
  if (e.powerId === 'bloodmill') return pick('sever','spin','split')
  if (e.powerId === 'redtithe') return pick('wither','kneel','fall')
  if (e.powerId === 'floodgate') return pick('slam','flip','topple')
  if (e.powerId === 'nightveil') return pick('crush','kneel','spiral')
  if (e.powerId === 'blightpool') return pick('wither','stumble','ragged')
  if (!e.powerId && e.source === e.weapon) {
    if (e.weapon === 'arcfork') return pick('shock','kneel','hinge','stumble','snap')
    if (e.weapon === 'sunjaw') return (e.openedPayload ?? ((e.pelletTravel ?? 0) <= 2.4))
      ? pick('slam','flip','topple','burn','sweep') : pick('stumble','burn','hinge','snap','spin')
    if (e.weapon === 'thornjack' && e.element === 'physical') return pick('snap','hinge','spin','topple','kneel')
    if (e.weapon === 'glacerifle') return pick('freeze','slam','freeze','snap')
    if (e.weapon === 'sawthorn') return pick('spin','sever','sweep')
    if (e.weapon === 'veindrinker') return pick('kneel','wither','snap')
    if (e.weapon === 'tidecoil') return pick('sweep','topple','stumble')
    if (e.weapon === 'wraithbell') return pick('hinge','kneel','wither')
    if (e.weapon === 'cindermaw') return (e.pelletTravel ?? 0) > 4
      ? pick('flail','stumble','burn') : pick('slam','flip','burn')
    if (e.weapon === 'hornetgun') return pick('riddle','wither','stumble')
    if (e.weapon === 'cinderlock') return pick('burn','spin','flail')
    if (e.element === 'physical' && e.weapon === 'saltshot') return (e.pelletTravel ?? 0) > 4
      ? pick('stumble','kneel','spin') : pick('slam','flip','sweep')
    if (e.element === 'physical' && e.weapon === 'keelbolt') return pick('slam','hinge','spin')
  }
  if (e.powerId === 'knifeflight') return pick('riddle','hinge','kneel')
  if (e.powerId === 'stormlash') return pick('shock','sweep','spin')
  if (e.powerId === 'fusepot') return pick('flip','burn','slam')
  if (e.powerId === 'skyaxe') return pick('cleave','split','sever')
  if (e.powerId === 'stormheron') return pick('shock','spin','snap')
  if (e.powerId === 'saltspire') return pick('flip','kneel','hinge')
  if (e.powerId === 'ghostbow') return pick('snap','riddle','stumble')
  if (e.powerId === 'ramshead') return pick('slam','flip','topple')
  if (e.powerId === 'glassharp') return pick('freeze','stumble','snap')
  if (e.powerId === 'stonehail') return pick('crush','kneel','hinge')
  if (e.powerId === 'dustdevil') return pick('spiral','corkscrew','flail')
  if (e.powerId === 'waspnest') return pick('wither','fall','stumble')
  if (e.powerId === 'sunwheel') return pick('split','spin','sever')
  if (e.powerId === 'bonefan') return pick('riddle','topple','stumble')
  if (e.powerId === 'frostchain') return pick('freeze','sweep','freeze')
  if (e.powerId === 'scarab') return pick('wither','kneel','stumble')
  if (e.powerId === 'prismray') return pick('shock','slam','shock')
  if (e.powerId === 'bramble') return pick('kneel','sweep','topple')
  if (e.powerId === 'geyser') return pick('flip','burn','corkscrew')
  if (e.powerId === 'sundial') return pick('burn','spin','flail')
  if (e.powerId === 'mire') return pick('wither','kneel','wither')
  if (e.powerId === 'avalanche') return pick('crush','freeze','slam')
  if (e.powerId === 'meteor') return e.zone === 'core' ? pick('crush', 'flip', 'crush') : pick('spin', 'flip')
  if (e.source === 'level' || e.source === 'counter') return pick('slam', 'flip', 'slam')
  if (e.source === 'shatter' || e.source === 'timber' || e.source === 'rockfall') return 'crush'
  if (e.powerId === 'quake') return pick('flip', 'crush', 'flip', 'slam')
  if (e.source === 'teeth') return pick('kneel', 'wither', 'crush')
  if (e.source === 'bloom') return e.element === 'ice' ? pick('freeze', 'flip') : pick('flip', 'burn', 'flail', 'flip')
  if (e.powerId === 'scythe') return pick('split', 'sweep', 'split', 'behead')
  if (e.powerId === 'ravens') return pick('stumble', 'sever', 'spiral', 'kneel')
  if (e.powerId === 'hands') return pick('crush', 'kneel', 'crush', 'wither')
  if (e.powerId === 'hexes') return pick('flip', 'burn', 'flip', 'corkscrew')
  if (e.powerId === 'bell') return pick('slam', 'topple', 'sweep', 'slam')
  if (e.source === 'nails') return pick('sever', 'corkscrew', 'riddle')
  if (!e.powerId && e.weapon === 'nailer' && e.element === 'physical')
    return pick('riddle', 'topple', 'kneel', 'riddle')
  if (!e.powerId && e.weapon === 'mortar' && e.source !== 'pool') return pick('flip', 'spin', 'flip', 'wither')
  if (!e.powerId && e.weapon === 'lantern' && e.element !== 'fire') return pick('kneel', 'wither', 'spiral', 'topple')
  if (!e.powerId && e.weapon === 'censer')
    return e.source === 'launch' ? pick('crush', 'flip') : pick('slam', 'corkscrew', 'spin', 'burn')
  if (e.powerId === 'blades') return pick('cleave', 'corkscrew', 'sever', 'spin')
  if (e.powerId === 'orbit') return pick('freeze', 'corkscrew', 'freeze', 'spin')
  if (!e.powerId && e.weapon === 'harpoon' && e.element === 'physical')
    return e.zone === 'leg' ? pick('flip', 'sweep') : pick('slam', 'topple', 'corkscrew', 'slam', 'flip')
  if (!e.powerId && e.weapon === 'viper' && e.element === 'poison') return pick('wither', 'topple', 'wither', 'kneel')
  if (!e.powerId && e.weapon === 'shard' && e.element === 'ice') return pick('freeze', 'riddle', 'freeze', 'topple')
  if (e.powerId === 'waterfall') return pick('sweep', 'corkscrew', 'sweep')
  if (e.powerId === 'rift') return pick('spin', 'corkscrew')
  if (!e.powerId && e.weapon === 'rocket') return pick('spin', 'flip', 'spin', 'flip', 'slam')
  if (e.weapon === 'prism' && !e.powerId) return pick('slam', 'topple', 'slam', 'corkscrew')
  if (e.weapon === 'katana' && !e.powerId && e.element === 'physical' && e.source !== 'pet') return bladeFall(e, seed)
  if (e.element === 'electric') return 'shock'
  if (e.element === 'ice') return pick('freeze', 'freeze', 'topple')
  if (e.element === 'fire') return pick('burn', 'flail')
  if (e.element === 'poison') return 'wither'
  if (e.powerId) return pick('fall', 'flip', 'topple')
  if (e.weapon === 'shotgun') {
    if (e.zone === 'leg') return pick('sweep', 'flip')
    return e.zone === 'arm' ? pick('slam', 'corkscrew') : pick('slam', 'flip', 'slam')
  }
  if (e.zone === 'leg') return e.source === 'launch' ? 'spin' : pick('sweep', 'stumble', 'sweep')
  if (e.weapon === 'sun') return pick('spin', 'corkscrew')
  if (e.zone === 'head') return pick('snap', 'topple', 'snap', 'kneel')
  if (e.weapon === 'smg') return pick('kneel', 'riddle', 'riddle', 'corkscrew')
  if (e.weapon === 'machineGun') return pick('fall', 'riddle', 'riddle', 'slam')
  if (e.weapon === 'pistol' && seed % 3 === 1) return 'kneel'
  return e.zone === 'arm' ? pick('fall', 'corkscrew') : pick('fall', 'stumble', 'topple', 'snap')
}

// Peak displacement in world units. A critically damped spring lets closely
// spaced rounds accumulate gently without wobbling past the aim point.
const cameraTravel = {
  cinderlock:.063, keelbolt:.112, hornetgun:.025, saltshot:.154, glacerifle:.071,
  sawthorn:.084, veindrinker:.076, tidecoil:.049, wraithbell:.093, cindermaw:.147,
  longbow:.027, crossbow:.082, revolver:.057, blunderbuss:.148, chakram:.038, railgun:.105, repeater:.036,
  arcfork:.039, sunjaw:.118, thornjack:.149,
  flaregun:.067, needler:.019, slugger:.135,
  pistol: 0.045,
  smg: 0.019,
  machineGun: 0.033,
  rifle: 0.063,
  shotgun: 0.13,
  rocket: 0.166,
  sun: 0.027,
  sunspike: 0.11,
  foldbow: 0.038,
  glassgun: 0.062,
  harpoon: 0.09,
  viper: 0.032,
  flame: 0.012,
  nailer: 0.036,
  mortar: 0.1,
  lantern: 0.03,
  censer: 0.05,
  shard: 0.06,
  storm: 0.051,
  prism: 0.08,
  frost: 0.056,
  katana: 0,
  enemy: 0,
} satisfies Record<WeaponId | 'enemy', number>
const frequency = 32
export class CameraRecoil {
  x = 0
  y = 0
  private vx = 0
  private vy = 0

  reset() {
    this.x = this.y = this.vx = this.vy = 0
  }

  // One impulse on confirmed blade contact, independent of how many targets the arc overlaps.
  blade(event: CombatEvent) {
    const strength =
      event.source === 'launch' ? 0.15 : event.source === 'air' ? 0.17 : event.type === 'kill' ? 0.13 : 0.085
    const side = event.eccentricity || (event.zone === 'arm' ? -0.48 : 0.32)
    this.impulse(event.dx - side * event.dy, event.dy + side * event.dx, strength)
  }

  push(event: CombatEvent) {
    const { type, dx, dy, weapon, power } = event
    if (type !== 'attack' && type !== 'special' && type !== 'hurt') return
    const peak =
      type === 'hurt' ? 0.14 : -cameraTravel[weapon] * (type === 'special' ? 1 + power * 0.12 : event.primed ? 1.3 : 1)
    this.impulse(dx, dy, peak)
  }

  private impulse(dx: number, dy: number, peak: number) {
    this.vx += dx * peak * frequency * Math.E
    this.vy += dy * peak * frequency * Math.E
    const cap = Math.max(1, Math.hypot(this.vx, this.vy) / 17)
    this.vx /= cap
    this.vy /= cap
  }

  advance(seconds: number) {
    const decay = Math.exp(-frequency * seconds)
    const ax = (this.vx + frequency * this.x) * seconds
    const ay = (this.vy + frequency * this.y) * seconds
    this.x = (this.x + ax) * decay
    this.y = (this.y + ay) * decay
    this.vx = (this.vx - frequency * ax) * decay
    this.vy = (this.vy - frequency * ay) * decay
  }
}
