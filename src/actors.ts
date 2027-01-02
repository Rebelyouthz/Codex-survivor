import { contactShadow } from './contactShadow.ts'
import { tepeHeight } from './tepePlan.ts'
import { mawMotion } from './mawHero.ts'
import { DenizenRig } from './denizenRig.ts'
import { denizens } from './burrow.ts'
import { approachHeight, basalt, fallingStone, impactBasin, thermalState } from './impactStone.ts'
import { crownLoss, intensity, momentum, plumeContact, widening } from './woundTrack.ts'
import { isFieldArm } from './fieldArms.ts'
import { heronBody, heronWing, saltCrown, throwingKnife, thrownAxe, ramHead, fuseGrenade, hailStone } from './fieldArmModels.ts'
import { lashAngle } from './fieldStrikes.ts'
import { isTrialPower } from './trialArms.ts'
import { isBullet } from './penetration.ts'
import { bridgeHeight } from './campBrook.ts'
import { discharge, electricRound, roundStatus } from './electric.ts'
import { legSpeed } from './weaverDamage.ts'
import { Weavers, isWeaver, weaverEvent } from './weaver.ts'
import { roundBatches, roundShape, tracerGeometry } from './fieldBallistics.ts'
import { ShotResponse, strokePower, stepBrass } from './weaponResponse.ts'
import { gunProfiles, recoilRate, type Gun } from './gunProfiles.ts'
export { gunProfiles } from './gunProfiles.ts'
import { InstancePool, upload, uploadBatch } from './instanceUpload.ts'
import { LiveSlots } from './liveSlots.ts'
import { rites, wardenRite, type WardenFinale } from './wardenFinale.ts'
import { Flare, type Glint } from './flare.ts'
import { SchoolStrokes } from './schoolStrokes.ts'
import { SteelView } from './steelView.ts'
import { RiteView } from './riteView.ts'
import { FEATS, type FeatId } from './feats.ts'
import { EMBER, RIME, SpoilsView } from './spoilsView.ts'
import { Gore } from './gore.ts'
import { cavityScale, directWeapon, fluidTrace } from './impactMotion.ts'
import { ShotLight, lightBloom } from './shotLight.ts'
import { flightHull, flightMetal, HOSTILE_CAPACITY, HostileFlight } from './hostileFlight.ts'
import { claw } from './hunt.ts'
import { holdsCut } from './sentryCuts.ts'
import { redKnot, KNOT_TIP, curve } from './redKnot.ts'
import { finishMotion, wardenMotion } from './ringHero.ts'
import type { RingDuel } from './ringbreaker.ts'
import type { RingBody } from './ringBody.ts'
import { Stride } from './stride.ts'
import { Tumble } from './tumble.ts'
import { dive } from './shrike.ts'
import { SkinwalkerView } from './skinwalker.ts'
import { Creatures } from './creatures.ts'
import { Omens } from './omens.ts'
import type { HostView } from './hostView.ts'
import { STAGES } from './threat.ts'
import { ArsenalView } from './arsenalView.ts'
import { TerrainPowerView } from './terrainPowerView.ts'
import { FLIGHT as FLYING, SLIME } from './flies.ts'
import { PETS } from './pets.ts'
import { PET_ACT, type Companion } from './companion.ts'
import { PetsView } from './petsView.ts'
import { FliesView, ICHOR as FLY_ICHOR } from './fliesView.ts'
import { Blaze } from './blaze.ts'
import { fieldSpec, RAIDERS, THORN_HEIGHT } from './raiders.ts'
import { BREEDS, FLIGHT, SPECIES, due, type Breed } from './bestiary.ts'
import { fallStyle, reaction } from './reaction.ts'
import { addSockets, fit, type HeldWeapon } from './inspect.ts'
import type { Item } from './progression.ts'
import { FRONT_SPEED, ballisticBurst } from './pressure.ts'
import * as THREE from 'three'
import { LivRig, craneAngle, pumpStroke, shellFeed, chamberStroke, leftCycle, pairedSlide } from './livRig.ts'
import {
  Foes,
  ReactionMesh,
  ENEMY_KINDS,
  enemyScale,
  foeSize,
  groundContact,
  innerLight,
  type FallenActor,
  type Severed,
} from './foes.ts'
import { swordSide } from './swordChain.ts'
import { swordBeat, swordPlane } from './swordMotion.ts'
import { BladeTrail, crescentGeometry, stainGeometry, sunDiscGeometry } from './impact.ts'
import { convergenceRadius, maceCore, maceRadius, wardenReach } from './wardens.ts'
import { RuneView, RUNE_COLORS } from './runes.ts'
import { buildGun, WeaponGroup } from './gunModels.ts'
import { volleyOffset, type CombatSim, type CombatEvent, type Enemy, type EnemyKind, type WeaponId } from './combat.ts'
import { CHEST_TICKS } from './champions.ts'
import { CACHE_TICKS } from './spoils.ts'

const TAU = Math.PI * 2
const ENEMY_CAPACITY = 256
const SHOT_CAPACITY = 2200
const FX_CAPACITY = 1100
const DROP_GRAVITY = 15.6
const DROP_FLOOR = .035
const FALLEN_CAPACITY = 32
const RAM_REACH = 7.36
const elementTint = {
  physical: new THREE.Color('#ffe3a2'),
  fire: new THREE.Color('#ff7a47'),
  ice: new THREE.Color('#79efff'),
  poison: new THREE.Color('#a5ef59'),
  electric: new THREE.Color('#a2a4ff'),
  enemy: new THREE.Color('#ff8a28'),
}
const ROUND_ARC = new THREE.Color('#67ffeb')
const HOSTILE_ARC = new THREE.Color('#80d9ff')
const COPPER = new THREE.Color('#bf5c24')
const GOLD = new THREE.Color('#ffd274')
const STRAW = new THREE.Color('#ffd98a')
const EMBERS = new THREE.Color('#7a1c08')
const HOT_CORE = new THREE.Color('#ffeac0')
const GIB = new THREE.Color('#5c1512')
const BONE = new THREE.Color('#a29e82')
const FLESH = new THREE.Color('#881020')
const ICHOR = new THREE.Color('#c4ec3e')
const CHARRED = new THREE.Color('#120b09')
const RIMED = new THREE.Color('#7fb4cc')
const INSIDES = { blood: FLESH, ichor: ICHOR, bone: BONE }
/** Blood as it leaves a body and as it lies on the ground: far darker than the bright droplets. */
const SHEETS = { blood: new THREE.Color('#870c1a'), ichor: new THREE.Color('#7f9f1d'), bone: undefined }

/** Cold steel, a little blue. Never white: a cut is read by its shape and its blood. */
const SUN = new THREE.Color('#ff8725')
const WATER = new THREE.Color('#7bccff')
const STEEL = new THREE.Color('#5f8ea6')
const VENOM = new THREE.Color('#6fae1c')
const FROSTBITE = new THREE.Color('#5fbfe6')
const THORN_EDGE = new THREE.Color('#ff5945')
const GARNET = new THREE.Color('#f83267')
const MORNING_TIDE = new THREE.Color('#3cf2e0')
const WRAITH_GLOW = new THREE.Color('#b273ff')

/**
 * What leaves each barrel. Every weapon has its own silhouette, size, colour and
 * burn time, so the gun in her hands reads without looking at the panel.
 */
const MUZZLES: Record<Gun | Relic, { width: number; length: number; life: number; heat: number; hue: THREE.Color }> = {
  pistol: { width: 0.61, length: 0.78, life: 0.046, heat: 0.75, hue: new THREE.Color('#ff9a3c') },
  smg: { width: 0.56, length: 0.7, life: 0.055, heat: 0.6, hue: new THREE.Color('#ffc46a') },
  shotgun: { width: 1.22, length: 1.48, life: 0.057, heat: 0.7, hue: new THREE.Color('#ff6a1f') },
  machineGun: { width: 1.25, length: 1.35, life: 0.07, heat: 0.7, hue: new THREE.Color('#ff8a24') },
  rifle: { width: 0.95, length: 1.95, life: 0.08, heat: 0.8, hue: new THREE.Color('#ffb869') },
  rocket: { width: 1.7, length: 2, life: 0.2, heat: 0.7, hue: new THREE.Color('#ff5a18') },
  prism: { width: 1.15, length: 1.9, life: 0.16, heat: 0.8, hue: new THREE.Color('#48e0c0') },
  frost: { width: 1.25, length: 1.3, life: 0.17, heat: 0.45, hue: new THREE.Color('#58c4f0') },
  viper: { width: 0.72, length: 1.05, life: 0.13, heat: 0.4, hue: new THREE.Color('#8fe02c') },
  sunspike: { width: 1.36, length: 1.6, life: 0.17, heat: 0.68, hue: SUN },
  cinderlock:{width:.98,length:1.16,life:.107,heat:.84,hue:SUN},
  keelbolt:{width:1.26,length:1.61,life:.12,heat:.68,hue:GOLD},
  hornetgun:{width:.68,length:.91,life:.066,heat:.28,hue:VENOM},
  saltshot:{width:1.82,length:1.49,life:.097,heat:.73,hue:STRAW},
  glacerifle:{width:1.07,length:1.82,life:.141,heat:.38,hue:FROSTBITE},
  sawthorn:{width:1.21,length:1.04,life:.084,heat:.62,hue:THORN_EDGE},
  veindrinker:{width:.78,length:1.43,life:.107,heat:.67,hue:GARNET},
  tidecoil:{width:1.38,length:1.47,life:.133,heat:.12,hue:MORNING_TIDE},
  wraithbell:{width:1.2,length:1.04,life:.176,heat:.21,hue:WRAITH_GLOW},
  cindermaw:{width:1.91,length:1.85,life:.113,heat:.92,hue:SUN},
  longbow: {width:.18,length:.32,life:.055,heat:.05,hue:GOLD},
  crossbow: {width:.23,length:.47,life:.063,heat:.1,hue:STEEL},
  revolver: {width:1.04,length:1.24,life:.098,heat:.83,hue:new THREE.Color('#ff9c4a')},
  blunderbuss: {width:2.27,length:1.69,life:.17,heat:.64,hue:new THREE.Color('#ff7a31')},
  chakram: {width:.84,length:.38,life:.095,heat:.16,hue:WATER},
  railgun: {width:1.14,length:2.52,life:.132,heat:.86,hue:FROSTBITE},
  flaregun: {width:1.62,length:1.07,life:.162,heat:.84,hue:SUN},
  needler: {width:.38,length:.86,life:.064,heat:.1,hue:VENOM},
  arcfork: {width:1.42,length:.82,life:.084,heat:.17,hue:WATER},
  sunjaw: {width:2.23,length:1.83,life:.128,heat:.91,hue:SUN},
  thornjack: {width:.96,length:1.97,life:.103,heat:.48,hue:THORN_EDGE},
  slugger: {width:1.5,length:1.71,life:.125,heat:.21,hue:FROSTBITE},
  repeater: {width:.74,length:1.34,life:.075,heat:.65,hue:GOLD},
  foldbow: { width: 0.6, length: 0.77, life: 0.085, heat: 0.22, hue: WATER },
  glassgun: { width: 1.04, length: 2.3, life: 0.11, heat: 0.66, hue: FROSTBITE },
  harpoon: { width: 1.05, length: 1.75, life: 0.15, heat: 0.7, hue: new THREE.Color('#ff9550') },
  shard: { width: 1.2, length: 1.15, life: 0.13, heat: 0.5, hue: new THREE.Color('#7fc8ff') },
  sun: { width: 1.6, length: 1.6, life: 0.2, heat: 0.7, hue: new THREE.Color('#ff8725') },
  storm: { width: 1.5, length: 1.7, life: 0.14, heat: 0.75, hue: new THREE.Color('#9d72ff') },
  flame: { width: 0.9, length: 1.1, life: 0.1, heat: 0.8, hue: new THREE.Color('#ff6a18') },
  nailer: { width: 0.62, length: 0.8, life: 0.06, heat: 0.45, hue: new THREE.Color('#d9b98c') },
  mortar: { width: 1.7, length: 1.5, life: 0.2, heat: 0.5, hue: new THREE.Color('#8fc437') },
  lantern: { width: 1.2, length: 1.2, life: 0.24, heat: 0.4, hue: new THREE.Color('#58c8ea') },
  censer: { width: 1.2, length: 1.2, life: 0.18, heat: 0.7, hue: new THREE.Color('#ff7a26') },
}
/** Weapons of the shelf borrow the shape that fits them; the others have one of their own. */
const PUFF_SHAPES: Partial<Record<Gun, Glint>> = {
  sunspike: 'sun',
  cinderlock:'ember', keelbolt:'rifle', hornetgun:'viper', saltshot:'shotgun', glacerifle:'shard',
  sawthorn:'crack', veindrinker:'pistol', tidecoil:'prism', wraithbell:'storm', cindermaw:'shotgun',
  longbow:'crack', crossbow:'viper', revolver:'pistol', blunderbuss:'shotgun',
  chakram:'sun', railgun:'prism', repeater:'rifle',
  arcfork:'storm', sunjaw:'shotgun', thornjack:'viper',
  flaregun:'ember', needler:'viper', slugger:'shard',
  foldbow: 'viper',
  glassgun: 'prism',
  flame: 'rocket',
  nailer: 'pistol',
  mortar: 'viper',
  lantern: 'storm',
  censer: 'ember',
}

/** The accent a weapon leaves on top of the blood, or on bare stone and armour. */
const STRIKES: Record<WeaponId, { glint: Glint; size: number; life: number; hue: THREE.Color; flesh: number }> = {
  pistol: { glint: 'star', size: 0.62, life: 0.1, hue: new THREE.Color('#ffae55'), flesh: 0 },
  smg: { glint: 'star', size: 0.4, life: 0.07, hue: new THREE.Color('#ffc980'), flesh: 0 },
  shotgun: { glint: 'ember', size: 0.9, life: 0.16, hue: new THREE.Color('#ff7a2c'), flesh: 0.4 },
  machineGun: { glint: 'star', size: 0.74, life: 0.08, hue: new THREE.Color('#ff9a3a'), flesh: 0.35 },
  rifle: { glint: 'crack', size: 0.55, life: 0.12, hue: new THREE.Color('#ffd9a0'), flesh: 0.5 },
  rocket: { glint: 'crack', size: 2.6, life: 0.24, hue: new THREE.Color('#ff6a22'), flesh: 1 },
  prism: { glint: 'prism', size: 1.1, life: 0.15, hue: new THREE.Color('#48e0c0'), flesh: 0.8 },
  frost: { glint: 'shard', size: 0.85, life: 0.2, hue: new THREE.Color('#6cc8ee'), flesh: 0.8 },
  viper: { glint: 'viper', size: 0.7, life: 0.2, hue: new THREE.Color('#8fe02c'), flesh: 0.8 },
  sunspike: { glint: 'sun', size: 1.27, life: 0.2, hue: SUN, flesh: 0.72 },
  cinderlock:{glint:'ember',size:.78,life:.135,hue:SUN,flesh:.37},
  keelbolt:{glint:'crack',size:1.16,life:.146,hue:GOLD,flesh:.59},
  hornetgun:{glint:'viper',size:.51,life:.105,hue:VENOM,flesh:.38},
  saltshot:{glint:'star',size:.88,life:.113,hue:STRAW,flesh:.47},
  glacerifle:{glint:'shard',size:.8,life:.17,hue:FROSTBITE,flesh:.61},
  sawthorn:{glint:'crack',size:1.08,life:.118,hue:THORN_EDGE,flesh:.77},
  veindrinker:{glint:'viper',size:.69,life:.154,hue:GARNET,flesh:.58},
  tidecoil:{glint:'shard',size:.83,life:.143,hue:MORNING_TIDE,flesh:.29},
  wraithbell:{glint:'storm',size:1.04,life:.212,hue:WRAITH_GLOW,flesh:.24},
  cindermaw:{glint:'ember',size:.72,life:.11,hue:SUN,flesh:.46},
  longbow: {glint:'star',size:.43,life:.1,hue:GOLD,flesh:.14},
  crossbow: {glint:'crack',size:.69,life:.14,hue:STEEL,flesh:.36},
  revolver: {glint:'ember',size:.76,life:.12,hue:SUN,flesh:.25},
  blunderbuss: {glint:'crack',size:1.08,life:.15,hue:SUN,flesh:.54},
  chakram: {glint:'sun',size:.98,life:.14,hue:WATER,flesh:.48},
  railgun: {glint:'prism',size:1.27,life:.17,hue:FROSTBITE,flesh:.81},
  flaregun: {glint:'ember',size:1.33,life:.23,hue:SUN,flesh:.38},
  needler: {glint:'viper',size:.42,life:.095,hue:VENOM,flesh:.24},
  arcfork: {glint:'storm',size:.88,life:.115,hue:WATER,flesh:.35},
  sunjaw: {glint:'ember',size:1.21,life:.143,hue:SUN,flesh:.86},
  thornjack: {glint:'viper',size:1.17,life:.164,hue:THORN_EDGE,flesh:.92},
  slugger: {glint:'shard',size:1.12,life:.17,hue:FROSTBITE,flesh:.63},
  repeater: {glint:'star',size:.52,life:.08,hue:GOLD,flesh:.29},
  foldbow: { glint: 'crack', size: 0.59, life: 0.12, hue: WATER, flesh: 0.4 },
  glassgun: { glint: 'prism', size: 1.07, life: 0.16, hue: FROSTBITE, flesh: 0.61 },
  harpoon: { glint: 'crack', size: 1.05, life: 0.18, hue: new THREE.Color('#ffab66'), flesh: 0.7 },
  shard: { glint: 'shard', size: 0.72, life: 0.16, hue: new THREE.Color('#8fd0ff'), flesh: 0.8 },
  sun: { glint: 'sun', size: 1.15, life: 0.18, hue: new THREE.Color('#ff8a2a'), flesh: 0.8 },
  storm: { glint: 'storm', size: 1.2, life: 0.14, hue: new THREE.Color('#a57dff'), flesh: 0.9 },
  katana: { glint: 'star', size: 0.7, life: 0.09, hue: new THREE.Color('#9cc4d6'), flesh: 0 },
  flame: { glint: 'ember', size: 0.8, life: 0.2, hue: new THREE.Color('#ff7a22'), flesh: 0.7 },
  nailer: { glint: 'star', size: 0.44, life: 0.08, hue: new THREE.Color('#ffd9a0'), flesh: 0 },
  mortar: { glint: 'viper', size: 1, life: 0.22, hue: new THREE.Color('#9fd838'), flesh: 0.8 },
  lantern: { glint: 'prism', size: 1, life: 0.22, hue: new THREE.Color('#5fd0f2'), flesh: 0.9 },
  censer: { glint: 'crack', size: 1.15, life: 0.17, hue: new THREE.Color('#ff8a34'), flesh: 0.8 },
}

/**
 * How each weapon opens a body. `exit` is the length of the sheet that leaves on the
 * far side, `width` how broad it is, `entry` what spits back at the shooter.
 */
const WOUNDS: Record<WeaponId, { entry: number; exit: number; width: number }> = {
  sunspike: { entry: 0.65, exit: 2.7, width: 0.8 },
  longbow: {entry:.33, exit:1.27, width:.32},
  crossbow: {entry:.47, exit:2.31, width:.52},
  revolver: {entry:.42, exit:1.65, width:.5},
  cinderlock:{entry:.65,exit:1.28,width:1.12},
  keelbolt:{entry:1.1,exit:2.07,width:1.83},
  hornetgun:{entry:.37,exit:.69,width:.62},
  saltshot:{entry:.74,exit:1.65,width:1.26},
  glacerifle:{entry:.53,exit:1.05,width:.89},
  sawthorn:{entry:.77,exit:1.35,width:1.4},
  veindrinker:{entry:.38,exit:1.57,width:.69},
  tidecoil:{entry:.38,exit:.87,width:1.21},
  wraithbell:{entry:.34,exit:.96,width:1.49},
  cindermaw:{entry:.63,exit:1.5,width:1.07},
  blunderbuss: {entry:.71, exit:1.83, width:1.37},
  chakram: {entry:.55, exit:1.49, width:1.11},
  railgun: {entry:.53, exit:2.72, width:.7},
  flaregun: {entry:.49, exit:1.13, width:.81},
  needler: {entry:.19, exit:.8, width:.21},
  arcfork: {entry:.35, exit:.57, width:.63},
  sunjaw: {entry:.8, exit:1.91, width:1.38},
  thornjack: {entry:.68, exit:2.63, width:.71},
  slugger: {entry:.64, exit:2.12, width:1.02},
  repeater: {entry:.37, exit:1.47, width:.39},
  foldbow: { entry: 0.39, exit: 1.2, width: 0.35 },
  glassgun: { entry: 0.48, exit: 1.8, width: 0.57 },
  harpoon: { entry: 0.5, exit: 2.3, width: 0.62 },
  viper: { entry: 0.24, exit: 0.7, width: 0.3 },
  shard: { entry: 0.34, exit: 0.95, width: 0.56 },
  pistol: { entry: 0.36, exit: 1.05, width: 0.46 },
  smg: { entry: 0.26, exit: 0.78, width: 0.36 },
  shotgun: { entry: 0.62, exit: 1.9, width: 1.25 },
  machineGun: { entry: 0.42, exit: 1.4, width: 0.72 },
  rifle: { entry: 0.38, exit: 2.1, width: 0.48 },
  rocket: { entry: 0.8, exit: 2.2, width: 1.7 },
  frost: { entry: 0.3, exit: 0.8, width: 0.66 },
  prism: { entry: 0.3, exit: 1.7, width: 0.42 },
  sun: { entry: 0.5, exit: 1.6, width: 0.95 },
  storm: { entry: 0.3, exit: 0.7, width: 0.6 },
  katana: { entry: 0.5, exit: 1.75, width: 0.9 },
  flame: { entry: 0, exit: 0.4, width: 0.3 },
  nailer: { entry: 0.3, exit: 1.2, width: 0.34 },
  mortar: { entry: 0.6, exit: 1.6, width: 1.3 },
  lantern: { entry: 0.24, exit: 0.9, width: 0.5 },
  censer: { entry: 0.7, exit: 2.1, width: 1.3 },
}
const WHITE = new THREE.Color('#ecfff3')
const RED = new THREE.Color('#e95c50')
const DARK_MOON = new THREE.Color('#170e30')
const MOON_RIM = new THREE.Color('#bf8fff')
const SPRING_LEAF = new THREE.Color('#bfff91')
const DANGER = new THREE.Color('#e98753')
const FEAT_TONES = Object.fromEntries(
  Object.entries(FEATS).map(([id, feat]) => [id, new THREE.Color(feat.tint)]),
) as Record<FeatId, THREE.Color>
const MOONLIT = FEAT_TONES.arrowfall
const PET_GLOW = Object.fromEntries(Object.entries(PETS).map(([id, pet]) => [id, new THREE.Color(pet.tint)])) as Record<
  keyof typeof PETS,
  THREE.Color
>
const PET_TONES: Partial<Record<string, THREE.Color>> = { fire: PET_GLOW.grim, ice: PET_GLOW.knucker, electric: PET_GLOW.sparkwing }
const CHOIR = FEAT_TONES.choir
const BLUE = new THREE.Color('#9cdeff')
const OXBLOOD = new THREE.Color('#e2485a')
const MOUND = new THREE.Color('#7fb0ff')
const BRASS = new THREE.Color('#b38543')
const POWDER = new THREE.Color('#322f2c')
const SMOKE = new THREE.Color('#79858a')
const STONE = new THREE.Color('#9d9e89')
const SCORCH = new THREE.Color('#332628')
const AURA = new THREE.Color('#81f7c7')
const LIGHTNING = new THREE.Color('#9fa9ff')
const METEOR = new THREE.Color('#ff9c5e')
const STORM = new THREE.Color('#b588ff')
const AIM = new THREE.Color('#a0f4dd')

type Relic = 'sun' | 'storm'

// Silhouette, trail, radiance and movement are distinct even without elemental ammunition.
const flight = {
  sunspike: { core: 1.06, tail: 1.5, width: 0.07, hue: SUN, impulse: 1.64 },
  longbow: {core:.47, tail:.88, width:.017, hue:GOLD, impulse:.63},
  crossbow: {core:.52, tail:.63, width:.023, hue:STEEL, impulse:1.38},
  revolver: {core:.31, tail:1.08, width:.034, hue:SUN, impulse:1.22},
  cinderlock:{core:.26,tail:.79,width:.043,hue:EMBERS,impulse:1.11},
  keelbolt:{core:.72,tail:1.44,width:.072,hue:GOLD,impulse:1.75},
  hornetgun:{core:.21,tail:.54,width:.024,hue:VENOM,impulse:.61},
  saltshot:{core:.14,tail:.49,width:.033,hue:STRAW,impulse:1.61},
  glacerifle:{core:.53,tail:1.22,width:.036,hue:FROSTBITE,impulse:.98},
  sawthorn:{core:.36,tail:.76,width:.047,hue:THORN_EDGE,impulse:1.23},
  veindrinker:{core:.31,tail:.88,width:.035,hue:GARNET,impulse:1.08},
  tidecoil:{core:.51,tail:1.19,width:.051,hue:MORNING_TIDE,impulse:.88},
  wraithbell:{core:.39,tail:.95,width:.083,hue:WRAITH_GLOW,impulse:1.38},
  cindermaw:{core:.16,tail:.65,width:.031,hue:SUN,impulse:1.64},
  blunderbuss: {core:.135, tail:.64, width:.025, hue:EMBERS, impulse:1.67},
  chakram: {core:.34, tail:.54, width:.037, hue:WATER, impulse:1.14},
  railgun: {core:.81, tail:2.28, width:.042, hue:FROSTBITE, impulse:1.81},
  flaregun: {core:.32, tail:1.61, width:.074, hue:SUN, impulse:1.15},
  needler: {core:.46, tail:.81, width:.019, hue:VENOM, impulse:.49},
  arcfork: {core:.26, tail:1.17, width:.045, hue:WATER, impulse:1.03},
  sunjaw: {core:.17, tail:.81, width:.034, hue:SUN, impulse:1.57},
  thornjack: {core:.86, tail:1.03, width:.064, hue:THORN_EDGE, impulse:1.44},
  slugger: {core:.34, tail:1.16, width:.079, hue:FROSTBITE, impulse:1.69},
  repeater: {core:.26, tail:1.21, width:.026, hue:GOLD, impulse:.88},
  foldbow: { core: 0.51, tail: 0.76, width: 0.025, hue: WATER, impulse: 0.51 },
  glassgun: { core: 0.62, tail: 1.96, width: 0.043, hue: FROSTBITE, impulse: 1.18 },
  harpoon: { core: 0.81, tail: 1.15, width: 0.061, hue: METEOR, impulse: 1.49 },
  viper: { core: 0.32, tail: 0.58, width: 0.033, hue: new THREE.Color('#aaff32'), impulse: 0.58 },
  shard: { core: 0.26, tail: 0.7, width: 0.059, hue: WATER, impulse: 0.82 },
  pistol: { core: 0.23, tail: 0.5, width: 0.035, hue: GOLD, impulse: 1 },
  smg: { core: 0.14, tail: 0.34, width: 0.026, hue: new THREE.Color('#a9ffe6'), impulse: 0.72 },
  shotgun: { core: 0.115, tail: 0.24, width: 0.043, hue: METEOR, impulse: 1.55 },
  machineGun: { core: 0.36, tail: 0.92, width: 0.062, hue: new THREE.Color('#ffa13d'), impulse: 1.27 },
  rifle: { core: 0.27, tail: 1.25, width: 0.031, hue: new THREE.Color('#e6f5ff'), impulse: 1.13 },
  rocket: { core: 0.51, tail: 0.94, width: 0.09, hue: SUN, impulse: 1.66 },
  frost: { core: 0.41, tail: 0.75, width: 0.045, hue: WATER, impulse: 0.67 },
  prism: { core: 0.35, tail: 1.55, width: 0.069, hue: AURA, impulse: 1.32 },
  flame: { core: 0.3, tail: 0.5, width: 0.05, hue: new THREE.Color('#ff7420'), impulse: 0.55 },
  nailer: { core: 0.3, tail: 0.72, width: 0.02, hue: new THREE.Color('#d8c8a4'), impulse: 0.9 },
  mortar: { core: 0.4, tail: 0.8, width: 0.08, hue: new THREE.Color('#8fd23a'), impulse: 1.5 },
  lantern: { core: 0.4, tail: 1.1, width: 0.07, hue: new THREE.Color('#52cbf2'), impulse: 0.9 },
  censer: { core: 0.4, tail: 0.8, width: 0.08, hue: new THREE.Color('#ff8a34'), impulse: 1.6 },
} satisfies Record<Gun, { core: number; tail: number; width: number; hue: THREE.Color; impulse: number }>
/** The slug itself. Each barrel throws its own metal, so no two guns share a white dash. */
const CORES: Record<Gun, THREE.Color> = {
  pistol: new THREE.Color('#ffc266'),
  smg: new THREE.Color('#d6fff0'),
  shotgun: new THREE.Color('#ff8a3a'),
  machineGun: new THREE.Color('#ffd08a'),
  rifle: new THREE.Color('#f4fbff'),
  rocket: new THREE.Color('#c25a22'),
  sunspike: SUN,
  cinderlock:SUN, keelbolt:STEEL, hornetgun:VENOM, saltshot:STRAW, glacerifle:WATER,
  sawthorn:THORN_EDGE, veindrinker:GARNET, tidecoil:MORNING_TIDE, wraithbell:WRAITH_GLOW, cindermaw:HOT_CORE,
  longbow:GOLD, crossbow:STEEL, revolver:SUN, blunderbuss:EMBERS, chakram:WATER, railgun:FROSTBITE, repeater:GOLD,
  arcfork:WATER, sunjaw:EMBERS, thornjack:THORN_EDGE,
  flaregun:SUN, needler:VENOM, slugger:FROSTBITE,
  foldbow: WATER,
  glassgun: FROSTBITE,
  harpoon: new THREE.Color('#8298a6'),
  viper: new THREE.Color('#e4ff9a'),
  shard: new THREE.Color('#8fd4f5'),
  frost: new THREE.Color('#a8e2f8'),
  prism: new THREE.Color('#9af0de'),
  flame: new THREE.Color('#ffb04a'),
  nailer: new THREE.Color('#c9ccd0'),
  mortar: new THREE.Color('#bfe86a'),
  lantern: new THREE.Color('#b6ecff'),
  censer: new THREE.Color('#ffb56a'),
}
/** What does not leave a round hole. */
const UNBORED: ReadonlySet<string> = new Set(['katana', 'chakram', 'enemy', 'flame', 'mortar', 'lantern', 'censer'])
const FLAME = new THREE.Color('#ff5a12')
const PLAGUE = new THREE.Color('#7fc22a')
const SPIRIT = new THREE.Color('#4cc2ee')
const BOG = new THREE.Color('#1c2a0a')
const EARTH = new THREE.Color('#17120d')
const TIDE = new THREE.Color('#3f9fd8')
const FEATHER = new THREE.Color('#1b1e2a')
const MARROW = new THREE.Color('#d8cda8')
const SANDS = new THREE.Color('#a874e8')
/** Seconds for one roll: the dash itself and the beat in which she finds her feet. */
const VAPOR = new THREE.Color('#8fb4c4')
function signature(id: WeaponId | 'enemy') {
  return id === 'katana' || id === 'enemy' || id === 'sun' || id === 'storm' ? undefined : flight[id]
}

/** Elements a weapon always carries. They already sit in its own colour. */
const INNATE: Partial<Record<Gun, string>> = {
  cinderlock: 'fire',
  hornetgun: 'poison',
  glacerifle: 'ice',
  cindermaw: 'fire',
  arcfork: 'electric',
  sunjaw: 'fire',
  sunspike: 'fire',
  glassgun: 'electric',
  viper: 'poison',
  shard: 'ice',
  frost: 'ice',
  prism: 'electric',
  flame: 'fire',
  mortar: 'poison',
  censer: 'fire',
}

const relicProfiles = {
  sun: { handX: 0.24, handY: 1.08, handZ: 0.36, recoil: 0.12, settle: 7.3, reach: 0.37, color: SUN },
  storm: { handX: 0.19, handY: 1.16, handZ: 0.31, recoil: 0.25, settle: 8.6, reach: 0.97, color: STORM },
}

function flightTint(gun: WeaponId | 'enemy', element: CombatEvent['element']) {
  return element === 'electric' && gun !== 'prism' && gun !== 'glassgun' && gun !== 'storm'
    ? ROUND_ARC
    : elementTint[element]
}

const calmLevel = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)')
const coarsePointer = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

function standard(color: number, metalness = 0.1, roughness = 0.75) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness })
}

function optics(color: number) {
  return new THREE.MeshBasicMaterial({ color })
}

const box = new THREE.BoxGeometry(1, 1, 1)
const bevel = new THREE.DodecahedronGeometry(0.7, 0)
const hard = new THREE.IcosahedronGeometry(0.7, 0)
const oct = new THREE.OctahedronGeometry(0.7)

// Rounded leading bead with a thinner rear edge. The directional sheen
// lives on a single shared geometry. No light, texture or object per drop.
function bead() {
  const shape = new THREE.SphereGeometry(.54,6,4)
  const p = shape.getAttribute('position')
  const rgb = new Float32Array(p.count * 3)
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const size = .83 + z*.41
    p.setXYZ(i,x*size,y*size,z*(z < 0 ? 1.53 : 1))
    const gloss = Math.max(0, .8*y + .42*z - .32*x)
    const shine = .61 + .55*y + .34*z + 6*gloss**4
    rgb[i*3]=shine
    rgb[i*3+1]=shine*(1+4*gloss)
    rgb[i*3+2]=shine*(1+2*gloss)
  }
  shape.setAttribute('color',new THREE.BufferAttribute(rgb,3))
  return shape
}
const dropMesh = bead()
const dropSurface = new THREE.MeshBasicMaterial({vertexColors:true})
const tube = new THREE.CylinderGeometry(0.42, 0.55, 1, 7)

/**
 * Spent cases differ by weapon: short brass for the pistol, nickel for the
 * SMG, long bottlenecked brass for the rifle, lacquered steel with belt links
 * for the machine gun, a red hull on a brass head for the shotgun, and glowing
 * spent cells for the crystal and frost guns. Each shape lies along x, one unit long.
 */
export type CaseKind = 'pistol' | 'smg' | 'rifle' | 'machineGun' | 'link' | 'shotgun' | 'prism' | 'frost'
function caseShape(profile: [number, number][], split = -1, head = 0xd2a24c, body = 0xffffff) {
  const geometry = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    9,
  )
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const a = new THREE.Color(head),
    b = new THREE.Color(body)
  for (let i = 0; i < position.count; i++) {
    const c = position.getY(i) <= split ? a : b
    colors.set([c.r, c.g, c.b], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.translate(0, -0.5, 0)
  geometry.rotateZ(-Math.PI / 2)
  return geometry
}
const straightCase: [number, number][] = [
  [0, 0],
  [0.5, 0],
  [0.53, 0.05],
  [0.45, 0.1],
  [0.5, 0.15],
  [0.48, 1],
  [0.4, 1],
  [0.4, 0.9],
]
const neckedCase: [number, number][] = [
  [0, 0],
  [0.5, 0],
  [0.53, 0.04],
  [0.45, 0.08],
  [0.5, 0.12],
  [0.47, 0.7],
  [0.3, 0.8],
  [0.27, 1],
  [0.2, 1],
  [0.2, 0.92],
]
const hullCase: [number, number][] = [
  [0, 0],
  [0.56, 0],
  [0.56, 0.06],
  [0.5, 0.08],
  [0.5, 0.24],
  [0.48, 0.25],
  [0.48, 0.93],
  [0.36, 1],
  [0.1, 1],
]
export const CASES: Record<CaseKind, { geometry: THREE.BufferGeometry; length: number; width: number; glow?: boolean }> = {
  pistol: { geometry: caseShape(straightCase), length: 0.1, width: 0.056 },
  smg: { geometry: caseShape(straightCase), length: 0.105, width: 0.054 },
  rifle: { geometry: caseShape(neckedCase), length: 0.17, width: 0.058 },
  machineGun: { geometry: caseShape(neckedCase), length: 0.22, width: 0.082 },
  link: {
    geometry: new THREE.TorusGeometry(0.5, 0.12, 4, 10, Math.PI * 1.25).rotateY(Math.PI / 2),
    length: 0.07,
    width: 0.09,
  },
  shotgun: { geometry: caseShape(hullCase, 0.245, 0xd2a24c, 0xb8372b), length: 0.2, width: 0.1 },
  prism: { geometry: new THREE.OctahedronGeometry(0.5, 0).scale(1.6, 0.8, 0.8), length: 0.09, width: 0.06, glow: true },
  frost: { geometry: new THREE.OctahedronGeometry(0.5, 0).scale(1.2, 0.9, 0.9), length: 0.1, width: 0.08, glow: true },
}
export const CASE_COLORS: Record<CaseKind, THREE.Color> = {
  pistol: new THREE.Color('#c9973f'),
  smg: new THREE.Color('#c3c8cc'),
  rifle: new THREE.Color('#d6a54e'),
  machineGun: new THREE.Color('#6f6d58'),
  link: new THREE.Color('#3e4043'),
  shotgun: new THREE.Color('#ffffff'),
  prism: new THREE.Color('#d3a8ff'),
  frost: new THREE.Color('#bdf6ff'),
}
const CASE_OF: Partial<Record<Gun, CaseKind>> = {
  cinderlock:'pistol', keelbolt:'machineGun', hornetgun:'smg', saltshot:'shotgun', glacerifle:'frost',
  sawthorn:'rifle', tidecoil:'frost', wraithbell:'prism', cindermaw:'shotgun',
  blunderbuss:'shotgun', railgun:'prism', repeater:'rifle',
  arcfork:'prism', sunjaw:'shotgun', thornjack:'rifle',
  flaregun:'shotgun', needler:'smg', slugger:'frost',
  pistol: 'pistol',
  smg: 'smg',
  rifle: 'rifle',
  machineGun: 'machineGun',
  shotgun: 'shotgun',
  prism: 'prism',
  harpoon: 'rifle',
  viper: 'prism',
  shard: 'frost',
  frost: 'frost',
  mortar: 'shotgun',
}
const whiteBasic = optics(0xffffff)
const phantom = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  // Additive light is order independent. Without this, Three.js draws every
  // transparent double-sided batch twice and recompiles its program choice
  // between the back and front pass.
  forceSinglePass: true,
})

const radiance = phantom.clone()
radiance.vertexColors = true
radiance.opacity = 0.39
const glowGeometry = lightBloom(false)
// All smoke shares one 64px alpha field and one indexed quad per puff.
// Rotate the field in screen space, so neither the game nor the close-up
// camera can reveal a polygon silhouette when smoke expands or rises.
function mistMap() {
  const size=64, rgba=new Uint8Array(size*size*4)
  for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
    const u=(i+.5)/32-1, v=(j+.5)/32-1
    const a=u+.076*Math.sin(7*v+1.6*Math.sin(8*u))
    const b=v+.104*Math.cos(8*u-1.5*Math.sin(6*v))
    const rim=Math.max(0,1-1.23*(u*u+v*v))
    const opacity=rim*Math.max(0,1-a*a-b*b)*(.78+.18*Math.cos(8*a+4*b)+.04*Math.sin(31*b))
    const at=(j*size+i)*4
    rgba[at]=rgba[at+1]=rgba[at+2]=255
    rgba[at+3]=Math.min(255,Math.round(255*opacity))
  }
  const map=new THREE.DataTexture(rgba,size,size)
  map.magFilter=map.minFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}
const mist = new THREE.MeshBasicMaterial({
  map:mistMap(), transparent:true, opacity:.48, depthWrite:false,
})
mist.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
    mvPosition.xy += mat2(instanceMatrix[0].xz,instanceMatrix[2].xz)*position.xy;
    gl_Position = projectionMatrix * mvPosition;
  `)
}

function part(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number],
  size: [number, number, number],
  angle = 0,
) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...pos)
  mesh.scale.set(...size)
  mesh.rotation.z = angle
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function ringGeometry(inner: number, outer: number, arc = TAU, start = 0) {
  return new THREE.RingGeometry(inner, outer, 48, 1, start, arc).rotateX(-Math.PI / 2)
}

const NEUTRAL = new THREE.Color(1, 1, 1)

function batch(geometry: THREE.BufferGeometry, material: THREE.Material, size: number, tint = true) {
  const mesh = new InstancePool(geometry, material, size)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  // Fixed-colour field arms use the same vertex-tinted layout as the spoils.
  if (!tint) return mesh
  // Several batches share one material. Give each one per-instance colour from
  // the start so the material always resolves to the same shader variant,
  // instead of alternating as batches gain colour during play.
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(size * 3).fill(1), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  return mesh
}

export function buildRelics(weapon: THREE.Group) {
  const sun = new WeaponGroup()
  const storm = new WeaponGroup()
  sun.name = 'sun'
  storm.name = 'storm'
  sun.visible = storm.visible = false
  weapon.add(sun, storm)
  const bronze = standard(0xe4a451, 0.55, 0.43)
  const obsidian = standard(0x392753, 0.38, 0.35)
  const iris = optics(0xad6dff)
  const light = optics(0xefe1ff)
  const disc = part(
    sun,
    sunDiscGeometry(),
    new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      vertexColors: true,
    }),
    [0, 0.11, relicProfiles.sun.reach],
    [0.41, 0.41, 0.41],
  )
  part(sun, tube, bronze, [0, 0, 0.12], [0.11, 0.47, 0.11]).rotation.x = Math.PI / 2
  part(sun, bevel, obsidian, [0, 0, 0.36], [0.24, 0.12, 0.24])
  part(sun, tube, optics(0xff9b25), [0, 0.08, 0.36], [0.13, 0.06, 0.13])

  // The head is a split crescent framing a suspended crystal. Keep its face
  // parallel to the arena so the silhouette reads from the overhead camera.
  part(storm, tube, obsidian, [0, 0, 0.18], [0.105, 1.1, 0.105]).rotation.x = Math.PI / 2
  part(storm, oct, iris, [0, 0, -0.39], [0.115, 0.115, 0.25])
  for (const z of [-0.27, 0.31, 0.64]) {
    part(storm, tube, bronze, [0, 0, z], [0.16, 0.075, 0.16]).rotation.x = Math.PI / 2
  }
  const crescent = ringGeometry(0.25, 0.327, Math.PI * 1.36, -0.18 * Math.PI)
  iris.side = THREE.DoubleSide
  part(storm, crescent, iris, [0, 0.015, relicProfiles.storm.reach], [1, 1, 1])
  const crystal = new THREE.Group()
  crystal.position.z = relicProfiles.storm.reach
  storm.add(crystal)
  part(crystal, oct, iris, [0, 0, 0], [0.22, 0.22, 0.39])
  part(crystal, oct, light, [0, 0.085, 0], [0.12, 0.17, 0.28])
  for (const s of [-1, 1]) {
    part(storm, oct, bronze, [s * 0.24, 0, 1.1], [0.13, 0.14, 0.34]).rotation.y = -s * 0.38
    part(crystal, oct, light, [s * 0.205, 0, 0], [0.055, 0.055, 0.13])
  }
  const disposeRelics = () => {
    disc.geometry.dispose()
    crescent.dispose()
    for (const material of [disc.material, bronze, obsidian, iris, light]) material.dispose()
  }
  return { sun, storm, disc, crystal, disposeRelics }
}

function buildHero() {
  const rig = new LivRig()
  const look = standard(0x38483e, 0.21, 0.72)
  const glow = optics(0x89ffe6)
  const weapon = new WeaponGroup()
  weapon.name = 'Liv · equipment'
  rig.right.add(weapon)
  const sword = new WeaponGroup()
  sword.name = 'katana'
  sword.rotation.x = Math.PI / 2
  sword.add(redKnot())
  weapon.add(sword)

  const guns = new Map<Gun, { model: THREE.Group; action: THREE.Object3D; magazine: THREE.Object3D }>()
  // Only the two off-hand copies need a source at boot. Prepare other
  // firearms under the travel cover or before the card leaves the screen.
  function gunFor(key: Gun) {
    const cached = guns.get(key)
    if (cached) return cached
    const { length, width } = gunProfiles[key]
    const gun = buildGun(key, length, width)
    gun.model.visible = false
    weapon.add(gun.model)
    guns.set(key, gun)
    addSockets(gun.model, key, length, gun.magazine)
    return gun
  }

  const relics = buildRelics(weapon)
  addSockets(sword, 'katana', 1)
  addSockets(relics.sun, 'sun', 0.42)
  addSockets(relics.storm, 'storm', 0.97)
  const secondary = gunFor('pistol').model.clone()
  secondary.visible = false
  rig.left.add(secondary)
  const leftPistol = {
    model: secondary,
    action: secondary.getObjectByName('action')!,
    magazine: secondary.getObjectByName('magazine')!,
  }
  const model = gunFor('smg').model.clone()
  model.visible = false
  rig.left.add(model)
  const leftSMG = { model, action: model.getObjectByName('action')!, magazine: model.getObjectByName('magazine')! }
  return { rig, weapon, sword, guns, gunFor, secondary, leftPistol, leftSMG, ...relics }
}

/** A part taken off a foe, flying on its own until it settles and fades. */
type Piece = {
  life: number
  kind: number
  part: Severed
  shrike?: boolean
  side: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  rx: number
  ry: number
  rz: number
  spinX: number
  spinY: number
  spinZ: number
  size: number
  flesh: boolean
  landed: boolean
}

type Fx = {
  active: boolean
  type:
    | 'spark'
    | 'contact'
    | 'ember'
    | 'splinter'
    | 'current'
    | 'headshot'
    | 'perforation'
    | 'stain'
    | 'ring'
    | 'debris'
    | 'case'
    | 'flare'
    | 'smoke'
    | 'slash'
    | 'aura'
    | 'front'
    | 'meteor'
    | 'basin'
    | 'waterfall'
    | 'lightning'
    | 'arc'
    | 'afterglow'
    | 'ice-gate'
    | 'drain'
    | 'wing-cut'
    | 'water-jet'
    | 'water-crest'
    | 'silk-link'
    | 'saw-rim'
    | 'zenith'
    | 'moonfall'
  x: number
  y: number
  z: number
  dx: number
  dy: number
  dz: number
  life: number
  duration: number
  scale: number
  rotation: number
  color: THREE.Color
  blood: boolean
  /** Which spent case or cell a 'case' effect is. */
  kind: CaseKind
  /** A wound without a flash of its own. */
  soft: boolean
}

type ImpactMark = {
  enemy: number
  generation: number
  local: THREE.Vector3
  angle: number
  slope: number
  cut: boolean
  scale: number
  life: number
  blood: boolean
  /** A blade wound on a big foe: it gapes wider as the foe weakens, and stone ones glow inside. */
  deep: boolean
}

export class Actors {
  onStep?: (x: number, z: number, angle: number, side: number) => void
  readonly effects = { blood: 1, density: coarsePointer ? 0.63 : 1 }

  private readonly root = new THREE.Group()
  private readonly strokes = new SchoolStrokes()
  private image?: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  private readonly hero = buildHero()
  readonly pets = new PetsView()
  private readonly heroShadow = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24).rotateX(-Math.PI / 2), contactShadow())
  private readonly reticle = new THREE.Group()
  private readonly aimTip = new THREE.Mesh(ringGeometry(0.1, 0.13), optics(0xa0f4dd))
  private readonly guard = new THREE.Mesh(ringGeometry(0.9, 1.06, 2.61, -Math.PI / 2 - 1.305), phantom.clone())
  readonly hunter = new SkinwalkerView()
  readonly creatures = new Creatures()
  private readonly omens = new Omens()
  private host?: HostView

  // Only Blåkulla needs the Host's bell, door and floor batches.
  async prepareHost() {
    if (this.host) return
    const { HostView } = await import('./hostView.ts')
    if (!this.host) {
      this.host = new HostView()
      this.root.add(this.host.root)
    }
  }
  private readonly blaze = new Blaze()
  private spill = 0
  readonly bestiary = new DenizenRig()
  private brood?: Weavers
  private disposed = false

  /** The capsule, sentry pursuit and camp use neither spider rig. Real fights
   * prepare both behind the travel cover, before shaders or enemy spawns. */
  get weaversReady() { return !!this.brood }

  async prepareWeavers() {
    if (!this.brood && !this.disposed) {
      // A stalled chunk must reach the chapter retry screen. A missing
      // optional surface already has a fallback in the rig itself.
      let timer: ReturnType<typeof setTimeout> | undefined
      const stopped = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Weaver rigs unavailable')), 30000)
      })
      const forms = await Promise.race([import('./weaverModels.ts'), stopped]).finally(() => clearTimeout(timer))
      if (!this.brood && !this.disposed) {
        const brood = this.brood = new Weavers(ENEMY_CAPACITY + FALLEN_CAPACITY, forms)
        this.root.add(brood.pieces.root, brood.batch.mesh, brood.heavies.mesh)
      }
    }
    await this.brood?.ready
  }

  /** unpackScene visits visible meshes only. Offer each empty rig to its
   * one-pixel upload pass so no buffers or maps wait for the first charge. */
  private previewing = false
  stageWeaversForUpload(on: boolean) {
    if (!this.brood) return
    const { batch, heavies } = this.brood
    if (on) {
      if (batch.mesh.count || heavies.mesh.count) return
      this.previewing = true
      batch.mesh.count = heavies.mesh.count = 1
      batch.finish()
      heavies.finish()
    } else if (this.previewing) {
      batch.begin()
      heavies.begin()
      this.previewing = false
    }
  }

  private get weavers() {
    if (!this.brood) throw new Error('Prepare the Weaver rigs before a combat encounter')
    return this.brood
  }

  // Only the recorded lesson dummies use the old articulated shapes. Keep
  // their geometry, instance buffers and draw-list entries out of live runs.
  private dummies?: Foes
  private get foes() {
    if (!this.dummies) {
      this.dummies = new Foes(ENEMY_CAPACITY, FALLEN_CAPACITY)
      this.batches.push(...this.dummies.batches)
      this.root.add(...this.dummies.batches)
    }
    return this.dummies
  }
  private readonly trail = new BladeTrail()
  private readonly travel = new ShotLight()
  private readonly light = new THREE.PointLight(0xff9933, 0, 6)
  private readonly tools = new THREE.Group()
  private readonly pick = new THREE.Group()
  private readonly axe = new THREE.Group()
  private readonly hammer = new THREE.Group()
  private flourish = 0
  private plunge = 0
  private stabbing = 0
  private readonly shadows = batch(
    new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2),
    contactShadow(),
    ENEMY_CAPACITY + FALLEN_CAPACITY + 24,
  )
  private readonly shots = batch(new THREE.SphereGeometry(1, 7, 4), whiteBasic, SHOT_CAPACITY)
  private readonly rounds = roundBatches(batch)
  private readonly bolts = batch(tracerGeometry(), radiance, SHOT_CAPACITY)
  private readonly sunDiscs = batch(this.hero.disc.geometry, (this.hero.disc.material as THREE.Material).clone(), 128)
  private readonly loot = batch(oct, whiteBasic, 256)
  private readonly runes = new RuneView(contactShadow())
  private readonly tumble = new THREE.Euler()
  private readonly sparks = batch(hard, whiteBasic, FX_CAPACITY)
  private readonly splatter = batch(dropMesh, dropSurface, FX_CAPACITY)
  private readonly bolides = batch(fallingStone(), basalt(false), 16)
  private readonly basins = batch(impactBasin(), basalt(true), 12)
  private readonly debris = batch(bevel, standard(0x9b7b76), FX_CAPACITY)
  private readonly stains = batch(stainGeometry(), whiteBasic, FX_CAPACITY)
  private readonly rings = batch(ringGeometry(0.86, 1), phantom, FX_CAPACITY)
  private readonly caseMetal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.78, roughness: 0.3 })
  private readonly caseHull = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.38, roughness: 0.42 })
  private readonly caseGlow = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
  private readonly caseMeshes = Object.fromEntries(
    (Object.keys(CASES) as CaseKind[]).map((kind) => {
      const spec = CASES[kind]
      const material = spec.glow ? this.caseGlow : kind === 'shotgun' ? this.caseHull : this.caseMetal
      const mesh = batch(spec.geometry, material, kind === 'link' || kind === 'machineGun' ? 90 : 60)
      mesh.name = 'Spent ' + kind
      mesh.castShadow = !spec.glow
      return [kind, mesh]
    }),
  ) as Record<CaseKind, THREE.InstancedMesh>
  private readonly flares = batch(glowGeometry, radiance, 160)
  private readonly hostileRounds = batch(flightHull(), flightMetal(), HOSTILE_CAPACITY)
  private readonly hostileFlight = new HostileFlight(this.draw.bind(this), this.hostileRounds, this.flares)
  private readonly smoke = batch(new THREE.PlaneGeometry(2.24,2.24), mist, 160)
  private readonly slashes = batch(
    crescentGeometry(),
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      forceSinglePass: true,
    }),
    80,
  )
  private readonly auras = batch(ringGeometry(0.965, 1), phantom, 48)
  private readonly streams = batch(box, phantom, 640)
  private readonly impacts = batch(oct, whiteBasic, 360)
  private readonly contactPoint = new THREE.Vector3()
  private readonly muzzle = new THREE.Vector3()
  private readonly leftMuzzle = new THREE.Vector3()
  private readonly port = new THREE.Vector3()
  private readonly launch = new THREE.Vector3()
  private readonly leftLaunch = new THREE.Vector3()
  private readonly extensions: Partial<Record<WeaponId, number>> = {}
  private shotTick = -1
  private shotTime = -1
  private shotWeapon?: WeaponId
  private pendingShot?: CombatEvent
  private queued = false
  private spentShell = false
  private spentRevolver = 0
  private readonly caseEuler = new THREE.Euler()
  private readonly objectives = batch(ringGeometry(0.87, 1.0), whiteBasic, 50)
  private readonly objectiveTicks = batch(ringGeometry(0.98, 1.035, TAU / 32), whiteBasic, 120)
  private readonly objectiveCores = batch(oct, whiteBasic, 50)
  private readonly batches: THREE.InstancedMesh[] = [
    this.shadows,
    this.shots,
    this.hostileRounds,
    this.bolts,
    ...Object.values(this.rounds),
    this.sunDiscs,
    this.loot,
    this.sparks,
    this.splatter,
    this.debris,
    this.bolides,
    this.basins,
    this.stains,
    this.rings,
    ...Object.values(this.caseMeshes),
    this.flares,
    this.smoke,
    this.slashes,
    this.auras,
    this.streams,
    this.impacts,
    this.objectives,
    this.objectiveTicks,
    this.objectiveCores,
  ]
  private readonly fx: Fx[] = Array.from({ length: FX_CAPACITY }, () => ({
    active: false,
    type: 'spark',
    x: 0,
    y: 0,
    z: 0,
    dx: 0,
    dy: 0,
    dz: 0,
    life: 0,
    duration: 1,
    scale: 1,
    rotation: 0,
    kind: 'pistol',
    color: new THREE.Color(),
    blood: false,
    soft: false,
  }))
  /** The ground in view. Loot outside it stays where it is, but is not drawn. */
  window?: { left: number; right: number; near: number; far: number }
  private readonly steel = new SteelView()
  private readonly rites = new RiteView()
  /** The moment and the bearing at which a held foe stopped. */
  private readonly heldAt = new Float32Array(256).fill(-1)
  private readonly heldFacing = new Float32Array(256)
  readonly spoils = new SpoilsView()
  /** While something is shown from close by she stands beside it and looks at it. */
  readonly stand = { armed: false, stride: 0, time: 0, x: 0, y: 0, yaw: 0, weight: 0 }
  private readonly shelf = new ArsenalView(this.spoils.solid)
  private readonly terrainView = new TerrainPowerView(this.spoils.solid, this.shelf)
  private readonly armModels = {
    bird: batch(heronBody(), this.spoils.solid, 4, false),
    wings: batch(heronWing(), this.spoils.solid, 8, false),
    salt: batch(saltCrown(), this.spoils.solid, 18, false),
    knife: batch(throwingKnife(), this.spoils.solid, 12, false),
    axe: batch(thrownAxe(), this.spoils.solid, 4, false),
    ram: batch(ramHead(), this.spoils.solid, 4, false),
    grenade: batch(fuseGrenade(), this.spoils.solid, 4, false),
    stone: batch(hailStone(), this.spoils.solid, 12, false),
  }
  readonly flies = new FliesView()
  private readonly flare = new Flare(coarsePointer ? 72 : 112)
  /** How much blood is still on the edge; it colours the next strokes. */
  private bloodied = 0
  /** How bright the scene is, set with the daylight: blood on the ground follows it. */
  daylight = 1
  stainCover?: (x: number, z: number, height: number, dx: number, dz: number, reach: number, tint: THREE.Color) => number | undefined
  private surfaceBudget = 0
  private readonly gore = new Gore(coarsePointer ? 200 : 320)
  /** Where each sliding foe last left blood, and how long its wound keeps smearing. */
  private readonly smears: { generation: number; x: number; y: number; time: number }[] = []
  private readonly pieces: Piece[] = Array.from({ length: 40 }, () => ({
    life: 0,
    kind: 0,
    part: 'head' as Severed,
    side: 1,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    spinX: 0,
    spinY: 0,
    spinZ: 0,
    size: 1,
    flesh: true,
    landed: false,
  }))
  private nextPiece = 0
  private readonly pieceMatrix = new THREE.Matrix4()
  private readonly pieceRotation = new THREE.Quaternion()
  private readonly pieceEuler = new THREE.Euler()
  private readonly inner = new THREE.Color()
  private readonly marks: ImpactMark[] = Array.from({ length: 170 }, () => ({
    enemy: 0,
    generation: 0,
    angle: 0,
    local: new THREE.Vector3(),
    cut: false,
    scale: 0,
    life: 0,
    blood: false,
    slope: 0,
    deep: false,
  }))
  private readonly fallen: FallenActor[] = Array.from({ length: FALLEN_CAPACITY }, (_, slot) => ({
    slot,
    kind: 0,
    age: 0,
    life: 0,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    heading: 0,
    size: 1,
    blood: false,
    missing: null,
    scarX: 0,
    scarY: 0,
    scars: 0,
    pose: 'fall',
  }))
  private nextFallen = 0
  private readonly lineDirection = new THREE.Vector3()
  private nextMark = 0
  dress(worn: import('./outfit.ts').Outfit, ranks: import('./clinic.ts').CircuitRanks,
    hero: import('./campaign.ts').CampaignHero = 'liv') {
    this.hero.rig.fieldLook(hero)
    this.hero.rig.dress(worn, ranks)
  }
  // null shows the outfit with empty hands. undefined restores ordinary play.
  private heldPreview?: HeldWeapon | null
  previewWeapon(held?: HeldWeapon | null) {
    this.heldPreview?.model.removeFromParent()
    this.heldPreview = held
    if (held) this.hero.rig.right.add(held.model)
  }
  modelFor(id: WeaponId) {
    return id === 'katana'
      ? this.hero.sword
      : id === 'storm'
        ? this.hero.storm
        : id === 'sun'
          ? this.hero.sun
          : this.hero.gunFor(id).model
  }
  private readonly fittedModels = new Set<WeaponId>()
  /** Remove the last expedition's fittings without building the whole armoury. */
  clearFittings() {
    for (const id of this.fittedModels) this.equipModel(id)
  }
  prepareLoadout(weapons: readonly WeaponId[]) {
    for (const id of weapons) this.modelFor(id)
  }
  equipModel(id: WeaponId, item?: Item, rune?: string, items?: readonly Item[]) {
    fit(this.modelFor(id), item, rune, items)
    if (item || rune) this.fittedModels.add(id)
    else this.fittedModels.delete(id)
    this.extensions[id] = item?.mods.muzzle ? 0.216 : 0
    if (id === 'smg') fit(this.hero.leftSMG.model, item, rune, items)
    if (id === 'pistol') fit(this.hero.secondary, item, rune, items)
  }
  private tickBudget = 0
  private strikes = 0
  private readonly linkedRounds = new Set<number>()
  private readonly matrix = new THREE.Matrix4()
  private readonly modelPosition = new THREE.Vector3()
  private readonly modelScale = new THREE.Vector3()
  private readonly modelRotation = new THREE.Quaternion()
  private readonly leanRotation = new THREE.Quaternion()
  private readonly right = new THREE.Vector3(1, 0, 0)
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly forward = new THREE.Vector3(0, 0, 1)
  private readonly color = new THREE.Color()
  private readonly visibleFx = new LiveSlots(FX_CAPACITY)
  private nextFx = 0
  private seen: CombatSim | undefined
  private seenFinale = -1
  private seenTick = -1
  private rising = false
  private brake = 0
  private readonly drift = new THREE.Vector2()
  private readonly footfall = new THREE.Vector3()
  private bladeStep = 0
  private bladeAt = -100
  private autoCutHeading?: number
  private loadedStep = 0
  private loadedAt = -100
  private loadingSince = -100
  private bladePeriod = 0.3
  private strike = 0
  private recoil = 0
  private readonly kick = new ShotResponse()
  private hitTilt = 0
  private readonly dashOrigin = new THREE.Vector2()
  private dash = 0
  /** Seconds into the roll of a dash, and its direction. Negative when none is under way. */
  private readonly stride = new Stride()
  private readonly dodge = new Tumble()
  /** Her hands on a lid: how far it has come, how much of her is in it and where it stands. */
  private pry = 0
  private grip = 0
  private readonly lidAt = { x: 0, y: 0, reach: 1 }
  private yaw = 0
  private gait = 0
  private move = 0
  private velocityX = 0
  private velocityY = 0
  /** Where she truly stands while the picture shows her between two steps. */
  real?: { x: number; y: number }
  private previousTick?: number
  private trailTick = -1
  private lastMotion?: number
  private previousX = 0
  private previousY = 0
  private facingRight = false
  private bloodSpots = 0
  private lastWeapon: WeaponId = 'katana'

  constructor(scene: THREE.Scene) {
    this.batches.push(...Object.values(this.armModels))
    this.root.add(this.creatures.root, this.bestiary.root, this.omens.mesh, this.hunter.root, this.hunter.fragments, this.hero.rig.root, this.pets.root, this.heroShadow, this.reticle, this.guard, ...this.batches, ...this.runes.meshes)
    this.rites.landed = this.arrowLands
    this.root.add(this.light, this.travel.lamp, this.trail.mesh, this.gore.mesh, this.flare.mesh, this.steel.root, this.rites.root, this.spoils.root, this.shelf.root, this.flies.root, this.blaze.mesh)
    this.root.add(this.terrainView.root, this.strokes.mesh)
    this.hero.rig.right.add(this.tools)
    this.tools.name = 'Liv · tools'
    this.axe.name = 'axe'
    this.pick.name = 'pick'
    this.hammer.name = 'hammer'
    this.slashes.name = 'Slash'
    this.splatter.name = 'Splatter'
    this.stains.name = 'Ground marks'
    this.impacts.name = 'Contact marks'
    this.streams.name = 'Light streaks'
    this.flares.name = 'Impact light'
    this.sunDiscs.name = 'Sun discs'
    this.reticle.name = 'Aim'
    this.objectives.name = 'Objective ring'
    this.objectiveTicks.name = 'Objective progress'
    this.tools.add(this.axe, this.pick, this.hammer)
    this.tools.visible = false
    const handle = standard(0x955734)
    const metal = standard(0xbac8c7, 0.58, 0.4)
    for (const tool of [this.axe, this.pick, this.hammer]) {
      tool.rotation.x = Math.PI / 2
      part(tool, tube, handle, [0, 0.41, 0], [0.095, 1.28, 0.095])
      part(tool, box, metal, [0, 1, 0], [0.23, 0.23, 0.28])
    }
    part(this.hammer, box, metal, [0, 1, 0], [0.28, 0.31, 0.55])
    this.hammer.scale.setScalar(0.73)
    part(this.axe, bevel, metal, [0, 0.99, 0.25], [0.16, 0.41, 0.38])
    part(this.axe, box, optics(0xe4f6e8), [0, 0.98, 0.44], [0.08, 0.41, 0.046])
    for (const sign of [-1, 1])
      part(this.pick, oct, metal, [0, 0.9, sign * 0.29], [0.105, 0.14, 0.44]).rotation.x = sign * 0.33
    this.reticle.add(this.aimTip)
    for (let i = 0; i < 4; i++) {
      const dash = new THREE.Mesh(ringGeometry(0.15, 0.17, Math.PI * 0.14, (i * Math.PI) / 2), this.aimTip.material)
      this.reticle.add(dash)
    }
    this.guard.position.y = 0.09
    this.guard.visible = false
    this.sparks.renderOrder = 2
    this.rings.renderOrder = 1
    this.flares.renderOrder = 2
    this.streams.renderOrder = 2
    this.stains.renderOrder = 1
    this.shots.renderOrder = 3
    this.hostileRounds.renderOrder = 3
    this.bolts.renderOrder = 3
    this.bolts.name = 'Tracer wakes'
    this.heroShadow.position.y = 0.018
    scene.add(this.root)
    // The bestiary bleeds, burns and drops through the same pools as everyone else.
    this.creatures.effects = {
      jet: (x, height, z, dx, dz, lift, pressure, inside) => {
        const color = SHEETS[inside]
        if (color) this.splitJet(x,z,height,dx,dz,lift,pressure,color)
      },
      spray: (x, y, z, vx, vy, vz, size, inside) => {
        if (this.spill-- <= 0) return
        if (inside === 'bone') this.poolFx('debris', x, z, y, vx, vz, vy, 1.1 + Math.random() * 0.9, size * 1.15, BONE)
        else this.poolFx('spark', x, z, y, vx, vz, vy, 1.6, size * 1.1 * Math.sqrt(this.effects.blood), INSIDES[inside], true)
      },
      stain: (x, z, size, inside) => {
        const tone = SHEETS[inside]
        if (!tone) return
        // A body coming to rest leaves a pool; a drip only leaves a splat.
        const a = Math.random() * TAU
        const wide = size * (size > 0.3 ? 2.1 : 2.6) * Math.sqrt(this.effects.blood)
        this.gore.lay(size > 0.3 ? 'pool' : 'splat', x, z, Math.cos(a), Math.sin(a), wide, wide * 1.12, size > 0.3 ? 13 : 8, tone)
      },
      drag: (x, z, dx, dz, width, length, inside) => {
        const tone = SHEETS[inside]
        if (tone) this.gore.lay('skid', x, z, dx, dz, width, length, 10, tone)
      },
      smoke: (x, y, z, size) => {
        if (this.spill-- > 0) this.poolFx('smoke', x, z, y, 0.1, 0, 0.9, 0.8, size, SMOKE)
      },
      spark: (x, y, z, vx, vy, vz, kind) => {
        if (this.spill-- > 0)
          this.poolFx('spark', x, z, y, vx, vz, vy, 0.24 + Math.random() * 0.22, 0.05, kind === 'arc' ? LIGHTNING : kind === 'ice' ? WHITE : METEOR)
      },
      thud: (x, z, force) => {
        for (let i = 0; i < 3 && this.spill-- > 0; i++) {
          const a = Math.random() * TAU
          this.poolFx('smoke', x, z, 0.12, Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.35, 0.5, 0.24 + 0.2 * force, STONE)
        }
      },
      slash: (x, z, dx, dz, height, breed) => {
        const angle = Math.atan2(dx, dz)
        const [strike] = SPECIES[breed].strikes
        if (strike.clip === 'shoot') {
          this.flare.muzzle('viper', x + dx * 0.95, z + dz * 0.95, height * 0.77, dx, dz, 0.5, 0.75, 0.07, GOLD, 0.6)
          this.poolFx('smoke', x + dx * 1.05, z + dz * 1.05, height * 0.77, dx * 0.7, dz * 0.7, 0.5, 0.42, 0.2, SMOKE)
        } else if (strike.clip === 'cast') this.poolFx('flare', x + dx * 0.6, z + dz * 0.6, height * 0.72, 0, 0, 0.2, 0.2, 1, METEOR)
        else {
          const over = strike.clip === 'chop' ? -1.5 : 2.2
          for (let i = 0; i < 2; i++)
            this.flare.arc('blade', x, z, height * (0.5 + i * 0.07), angle, 1.15 - i * 0.12, 0.2, over, 0.24 + i * 0.12, 0.15, i ? RED : STEEL, 0.42)
        }
      },
    }
  }

  /** A paused camp lends its rigs and GPU buffers to the practice floor. */
  borrowStage(stage: THREE.Scene) {
    const home = this.root.parent!
    this.clear()
    stage.add(this.root)
    return () => {
      this.clear()
      home.add(this.root)
    }
  }

  clear() {
    this.rites.clear()
    this.heldAt.fill(-1)
    this.brake = 0
    this.drift.set(0, 0)
    this.rising = false
    this.seen = undefined
    this.seenTick = -1
    this.loadedStep = 0
    this.bladeAt = -100
    this.autoCutHeading = undefined
    this.bladeStep = this.strike = 0
    this.flourish = this.plunge = this.stabbing = 0
    this.travel.clear()
    this.light.intensity = 0
    this.tools.visible = false
    this.recoil = 0
    this.queued = this.spentShell = false
    this.spentRevolver = 0
    this.shotTick = this.shotTime = -1
    this.shotWeapon = undefined
    this.hitTilt = 0
    this.dash = 0
    this.dodge.stop()
    this.bloodSpots = 0
    this.hunter.clear()
    this.creatures.clear()
    this.flies.clear()
    this.bestiary.clear()
    this.nextDenizenCheck = 0
    this.omens.clear()
    this.host?.clear()
    this.brood?.clear()
    this.dummies?.clear()
    this.trail.clear()
    this.gait = this.yaw = this.velocityX = this.velocityY = this.move = 0
    this.lastMotion = undefined
    this.previousTick = undefined
    this.trailTick = -1
    this.facingRight = false
    for (const mesh of this.batches) {
      mesh.count = 0
      mesh.visible = false
    }
    for (const mesh of this.runes.meshes) mesh.count = 0
    this.strokes.clear()
    this.visibleFx.clear()
    for (const effect of this.fx) effect.active = false
    for (const mark of this.marks) mark.life = 0
    for (const smear of this.smears) if (smear) smear.time = 0
    this.gore.clear()
    this.flare.clear()
    this.blaze.clear()
    this.bloodied = 0
    for (const piece of this.pieces) piece.life = 0
    for (const fallen of this.fallen) fallen.life = 0
    if (this.image) this.image.visible = false
    this.hero.rig.root.visible = false
    this.pets.clear()
    this.pets.root.visible = this.rites.root.visible = this.steel.root.visible = true
    this.heroShadow.visible = false
    this.guard.visible = false
    this.reticle.visible = false
  }

  dispose() {
    this.disposed = true
    this.clear()
    this.root.removeFromParent()
    for (const mesh of this.batches) mesh.dispose()
    for (const mesh of Object.values(this.armModels)) mesh.geometry.dispose()
    for (const surface of [this.bolides, this.basins, this.hostileRounds]) {
      surface.geometry.dispose()
      const material = surface.material
      if (!Array.isArray(material)) material.dispose()
    }
    for (const mesh of Object.values(this.rounds)) mesh.geometry.dispose()
    const metal = this.rounds.jacket.material
    if (!Array.isArray(metal)) metal.dispose()
    this.bolts.geometry.dispose()
    this.runes.dispose()
    this.hunter.dispose()
    this.creatures.dispose()
    this.gore.dispose()
    this.strokes.dispose()
    this.flare.dispose()
    this.steel.dispose()
    this.rites.dispose()
    this.spoils.dispose()
    this.shelf.dispose()
    this.terrainView.dispose()
    this.flies.dispose()
    this.bestiary.dispose()
    this.pets.dispose()
    this.blaze.dispose()
    this.omens.dispose()
    this.host?.dispose()
    this.brood?.pieces.dispose()
    this.brood?.batch.dispose()
    this.brood?.heavies.dispose()
    this.dummies?.dispose()
    this.image?.skeleton.dispose()
    this.image?.material.dispose()
    this.hero.disposeRelics()
    this.hero.rig.dispose()
    this.trail.dispose()
  }

  private draw(
    mesh: THREE.InstancedMesh,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    angle: number,
    color?: THREE.Color,
    tilt = 0,
    roll = 0,
  ) {
    if (mesh.count === mesh.instanceMatrix.count) return
    if (!tilt && !roll) {
      // Shadows, rings and most particles turn only around Y. Write the reduced
      // Three.js quaternion compose directly to the column-major instance slot.
      const half = angle * 0.5
      const q = Math.sin(half)
      const sin = Math.cos(half) * (q + q)
      const cos = 1 - q * (q + q)
      const m = mesh.instanceMatrix.array
      const i = mesh.count * 16
      m[i] = cos * sx
      m[i + 1] = 0
      m[i + 2] = -sin * sx
      m[i + 3] = 0
      m[i + 4] = 0
      m[i + 5] = sy
      m[i + 6] = 0
      m[i + 7] = 0
      m[i + 8] = sin * sz
      m[i + 9] = 0
      m[i + 10] = cos * sz
      m[i + 11] = 0
      m[i + 12] = x
      m[i + 13] = z
      m[i + 14] = y
      m[i + 15] = 1
    } else {
      this.modelPosition.set(x, z, y)
      this.modelScale.set(sx, sy, sz)
      this.modelRotation.setFromAxisAngle(this.up, angle)
      if (tilt) this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.right, tilt))
      if (roll) this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.forward, roll))
      this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
      mesh.setMatrixAt(mesh.count, this.matrix)
    }
    if (mesh.instanceColor) mesh.setColorAt(mesh.count, color ?? NEUTRAL)
    mesh.count++
  }

  private drawCase(
    mesh: THREE.InstancedMesh,
    effect: Fx,
    length: number,
    width: number,
    tumble: number,
    roll: number,
    color: THREE.Color,
  ) {
    if (mesh.count === mesh.instanceMatrix.count) return
    this.modelPosition.set(effect.x, effect.z, effect.y)
    this.modelScale.set(length, width, width)
    this.caseEuler.set(roll, effect.rotation, tumble, 'YZX')
    this.modelRotation.setFromEuler(this.caseEuler)
    this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
    mesh.setMatrixAt(mesh.count, this.matrix)
    mesh.setColorAt(mesh.count, color)
    mesh.count++
  }

  private drawLine(
    x: number,
    y: number,
    z: number,
    toX: number,
    toY: number,
    toZ: number,
    width: number,
    tint: THREE.Color,
  ) {
    if (this.streams.count === this.streams.instanceMatrix.count) return
    this.lineDirection.set(toX - x, toZ - z, toY - y)
    const length = this.lineDirection.length()
    if (length < 0.003) return
    this.modelPosition.set((x + toX) * 0.5, (z + toZ) * 0.5, (y + toY) * 0.5)
    this.modelScale.set(width, length, width)
    this.modelRotation.setFromUnitVectors(this.up, this.lineDirection.multiplyScalar(1 / length))
    this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
    this.streams.setMatrixAt(this.streams.count, this.matrix)
    this.streams.setColorAt(this.streams.count, tint)
    this.streams.count++
  }

  private poolFx(
    type: Fx['type'],
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    duration: number,
    size: number,
    color: THREE.Color,
    blood = false,
    rotation = Math.random() * TAU,
  ) {
    this.visibleFx.add(this.nextFx)
    const effect = this.fx[this.nextFx]
    this.nextFx = (this.nextFx + 1) % this.fx.length
    effect.active = true
    effect.type = type
    effect.x = x
    effect.y = y
    effect.z = z
    effect.dx = dx
    effect.dy = dy
    effect.dz = dz
    effect.scale = size
    effect.life = duration
    effect.duration = duration
    effect.color.copy(color)
    effect.rotation = rotation
    effect.blood = blood
    effect.kind = 'pistol'
    effect.soft = false
    return effect
  }

  /** Mirror the exact warning footprint. Fragments share the normal effects budget. */
  private captainImpact(event: CombatEvent) {
    const { x, y, dx, dy, power, strikeReach: length = 0 } = event
    const count = Math.min(this.tickBudget, Math.round((length ? 17 : 10) * this.effects.density))
    this.tickBudget -= count
    if (length) {
      for (let i = 0; i < count; i++) {
        const d = length * (i + .5) / count, side = i % 2 ? -1 : 1
        this.poolFx('splinter', x + d * dx, y + d * dy, .12, dy * side * power * 3, -dx * side * power * 3,
          1.8 + (i % 3) * .85, .4, .11, i % 2 ? WHITE : FROSTBITE)
      }
    } else {
      this.poolFx('front', x, y, .12, 0, 0, 0, .28, power, METEOR)
      this.poolFx('flare', x, y, .36, 0, 0, 0, .18, power * .72, GOLD)
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count
        this.poolFx('ember', x, y, .14, Math.cos(a) * power * 6, Math.sin(a) * power * 6,
          3 + (i % 4) * .9, .45, .087, GOLD)
      }
    }
  }

  /** A hot, fast leading edge, then a slower crown of falling cinders.
   * Replaces the generic surge. Keep the same point light and particle pool. */
  private levelBurst({ x, y, power }: CombatEvent) {
    if (calmLevel && calmLevel.matches) {
      this.poolFx('ring', x, y, .12, 0, 0, 0, .38, power, GOLD)
      return
    }
    this.light.position.set(x, 2, y)
    this.light.color.copy(GOLD)
    this.light.intensity = 74
    this.poolFx('front', x, y, .19, 0, 0, 0, .31, power, WHITE)
    this.poolFx('ring', x, y, .12, 0, 0, 0, .62, power, GOLD)
    this.poolFx('flare', x, y, .78, 0, 0, 0, .18, 1.82, GOLD)
    const count = Math.min(this.tickBudget, Math.round(48 * this.effects.density))
    this.tickBudget -= count
    const heading = this.nextFx * .003
    for (let i = 0; i < count; i++) {
      // Interleave three different trajectories around the entire circle
      // even when a busy mobile frame only has a few sparks left.
      const a = i * 2.399963 + heading
      const dx = Math.cos(a), dy = Math.sin(a)
      const reach = (i * 13 % 19) / 19
      if (i % 3 === 0) {
        const speed = 10 + 7 * reach
        this.poolFx('spark', x, y, .28, dx * speed, dy * speed, 1 + reach, .3, .11, WHITE)
      } else if (i % 3 === 1) {
        const speed = 2.4 + 3.5 * reach
        this.poolFx('spark', x, y, .54, dx * speed, dy * speed, 3.4 + 3 * reach, .47 + .14 * reach, .086, GOLD)
      } else {
        this.poolFx('ember', x + dx * .8, y + dy * .8, .36, dx * 14, dy * 14,
          2.6 + 4 * reach, .48, .065, METEOR)
      }
    }
  }

  private burst(
    event: CombatEvent,
    count: number,
    color: THREE.Color,
    force: number,
    blood = false,
    spread = TAU,
    x = event.x,
    y = event.y,
    z = event.z,
  ) {
    const amount = Math.min(this.tickBudget, Math.max(1, Math.round(count * this.effects.density)))
    this.tickBudget -= amount
    const forward = Math.atan2(event.dy, event.dx)
    const powder = !blood && event.type === 'attack' && event.weapon !== 'enemy' &&
      event.weapon !== 'katana' && event.element === 'physical'
    for (let index = 0; index < amount; index++) {
      const angle = forward + (Math.random() - 0.5) * spread
      const speed = force * (0.27 + Math.random() * 0.73)
      if (powder) {
        this.poolFx('ember', x, y, z, Math.cos(angle) * speed, Math.sin(angle) * speed,
          .46 + Math.random() * 1.77, .12 + Math.random() * .16, .028 + Math.random() * .021,
          color, false, Math.PI * .5 - angle)
        continue
      }
      this.poolFx(
        'spark',
        x,
        y,
        Math.max(z, 0.18),
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        speed * (blood ? 0.08 + Math.random() * 0.46 : 0.33 + Math.random() * 0.78),
        blood ? 1.6 : 0.17 + Math.random() * 0.19,
        blood ? (0.063 + Math.random() * 0.095) * Math.sqrt(this.effects.blood) : 0.042 + Math.random() * 0.067,
        color,
        blood,
      )
    }
  }

  /** A rite or a relic power: its first moment, and what follows on each of its beats. */
  private feat(event: CombatEvent, sim: CombatSim) {
    const id = event.feat!
    const { x, y, power: radius, z: beat } = event
    const tone = FEAT_TONES[id]
    if (beat === 9) {
      // The calling is taken: its circle is written once, without the power.
      this.rites.begin(id, x, y, 1.9)
      this.poolFx('ring', x, y, 0.2, 0, 0, 0, 0.8, radius, tone)
      this.poolFx('aura', x, y, 0.16, 0, 0, 0, 0.9, radius, tone)
      this.burst(event, 18, tone, 6, false, TAU, x, y, 0.5)
      return this.shine(x, y, tone, 40)
    }
    if (beat === 0) {
      this.rites.begin(id, x, y)
      this.poolFx('ring', x, y, 0.2, 0, 0, 0, 0.5, Math.min(7, radius), tone)
      this.burst(event, 22, tone, 7.5, false, TAU, x, y, 0.6)
      this.shine(x, y, tone, 70)
    }
    switch (id) {
      case 'arrowfall':
        if (beat === 1) this.rites.drop(x, y)
        break
      case 'fallingsky':
        if (beat === 1) {
          this.descend(x,y,radius,.4)
        } else if (beat >= 2) {
          const big = beat === 2
          this.poolFx('ring', x, y, 0.23, 0, 0, 0, big ? 0.46 : 0.34, radius, METEOR)
          this.poolFx('flare', x, y, 0.5, 0, 0, 0, 0.22, radius * 0.5, GOLD)
          this.poolFx('basin', x,y,.048,big ? 1 : .65,0,0,big ? 7 : 4,radius*.57,METEOR)
          this.chips(x, y, big ? 9 : 5, radius, big ? 5 : 3.4, METEOR)
          this.poolFx('smoke', x, y, 0.5, 0, 0, 1.1, 0.7, radius * 0.4, SMOKE)
          this.shine(x, y, METEOR, big ? 50 : 26)
        }
        break
      case 'bloodmoon':
        if (beat === 1) this.poolFx('ring', x, y, 0.16, 0, 0, 0, 0.6, radius, tone)
        break
      case 'standingstones':
        if (beat === 0)
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU
            this.chips(x + Math.cos(a) * radius, y + Math.sin(a) * radius, 4, 0.9, 5, STONE)
            this.poolFx('smoke', x + Math.cos(a) * radius, y + Math.sin(a) * radius, 0.25, Math.cos(a), Math.sin(a), 0.7, 0.7, 0.55, STONE)
          }
        else {
          this.poolFx('ring', x, y, 0.2, 0, 0, 0, 0.7, radius + 3.4, tone)
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU
            this.poolFx('smoke', x + Math.cos(a) * (radius + 1.6), y + Math.sin(a) * (radius + 1.6), 0.25, Math.cos(a) * 2, Math.sin(a) * 2, 0.6, 0.9, 0.8, STONE)
          }
          this.shine(x, y, tone, 44)
        }
        break
      case 'longnight':
        if (beat === 1) {
          this.poolFx('ring', x, y, 0.3, 0, 0, 0, 0.5, radius * 0.7, tone)
          let shown = 0
          for (const enemy of sim.enemies) {
            if (!enemy.active || shown++ > 26) continue
            this.chips(enemy.x, enemy.y, 4, enemy.radius * 2, 4.6, FROSTBITE, 0.8)
          }
          this.shine(x, y, tone, 80)
        }
        break
      case 'firewheel': {
        // The wheel turns: tongues of fire stand along its rim.
        const spokes = 14
        for (let i = 0; i < spokes; i++) {
          const a = (i / spokes) * TAU + beat * 0.4
          this.poolFx('spark', x + Math.cos(a) * radius * 0.5, y + Math.sin(a) * radius * 0.5, 0.3, Math.cos(a + 0.9) * 7, Math.sin(a + 0.9) * 7, 2.6, 0.36, 0.12, i % 2 ? METEOR : GOLD)
        }
        this.poolFx('ring', x, y, 0.18, 0, 0, 0, 0.36, radius, METEOR)
        this.poolFx('aura', x, y, 0.12, 0, 0, 0, 0.44, radius * 0.9, RED)
        this.shine(x, y, METEOR, 52)
        break
      }
      case 'flood':
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU
          this.poolFx('spark', x + Math.cos(a), y + Math.sin(a), 0.4, Math.cos(a) * 8.6, Math.sin(a) * 8.6, 3.4, 0.6, 0.11, i % 3 ? WATER : WHITE)
        }
        break
      case 'vaultbreak':
        if (beat === 1) {
          this.poolFx('lightning', x, y, 0.12, 0, 0, 0, 0.2, 0.8, LIGHTNING)
          this.shine(x, y, LIGHTNING, 40)
        }
        break
      case 'whitewall':
        this.poolFx('ring', x, y, 0.18, 0, 0, 0, 0.42, radius, tone)
        this.chips(x, y, 12, radius * 0.6, 4, STONE)
        break
      case 'stoppedclock':
        if (beat === 1) this.poolFx('ring', x, y, 0.16, 0, 0, 0, 0.5, radius, GOLD)
        break
      case 'cloudburst':
        if (beat === 1) {
          this.poolFx('ring', x, y, 0.14, 0, 0, 0, 0.34, radius, tone)
          this.poolFx('aura', x, y, 0.1, 0, 0, 0, 0.4, radius * 0.7, LIGHTNING)
          this.chips(x, y, 4, 0.8, 4.4, STONE)
          this.shine(x, y, LIGHTNING, 44)
        }
        break
      case 'howl':
        // The sound itself runs out over the ground, low fire in its wake.
        this.howled(x, y, radius, beat)
        break
      case 'deepwater':
        if (beat === 1) {
          // The ground darkens and trembles before it gives.
          this.poolFx('aura', x, y, 0.08, 0, 0, 0, 0.46, radius * 0.85, tone)
          this.poolFx('ring', x, y, 0.1, 0, 0, 0, 0.44, radius, tone)
          this.chips(x, y, 5, radius * 0.6, 1.9, STONE)
        } else if (beat === 2) {
          for (let i = 0; i < 26; i++) {
            const a = Math.random() * TAU,
              out = 0.5 + Math.random() * 2.6
            this.poolFx('spark', x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.4, 0.3, Math.cos(a) * out, Math.sin(a) * out, 6 + Math.random() * 6.5, 0.7 + Math.random() * 0.35, 0.08 + Math.random() * 0.12, i % 3 ? WATER : WHITE)
          }
          for (let i = 0; i < 5; i++) this.poolFx('smoke', x, y, 0.4 + i * 0.5, 0, 0, 2.2, 0.62, 0.9 - i * 0.09, FROSTBITE)
          this.poolFx('ring', x, y, 0.16, 0, 0, 0, 0.55, radius * 1.25, tone)
          this.poolFx('flare', x, y, 1.1, 0, 0, 0, 0.18, 1.6, WHITE)
          this.chips(x, y, 10, 1, 5.6, FROSTBITE)
          this.shine(x, y, tone, 46)
        }
        break
    }
  }
  private howled(x: number, y: number, radius: number, beat: number) {
    const tone = FEAT_TONES.howl
    for (let ring = 0; ring < 3; ring++) this.poolFx('ring', x, y, 0.2 + ring * 0.12, 0, 0, 0, 0.6 + ring * 0.16, radius * (0.62 + ring * 0.2), ring ? tone : GOLD)
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + beat * 0.3
      this.poolFx('spark', x + Math.cos(a), y + Math.sin(a), 0.25, Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0.55, 0.1 + 0.05 * (i % 3), i % 2 ? tone : GOLD)
      if (i % 3 === 0) this.poolFx('smoke', x + Math.cos(a) * 2, y + Math.sin(a) * 2, 0.2, Math.cos(a) * 5, Math.sin(a) * 5, 0.5, 0.7, 0.7, SMOKE)
    }
    this.shine(x, y, tone, 74)
  }

  /** What a companion does shows where its jaws, wings and breath are. */
  private petActs(event: CombatEvent) {
    const { x, y, z, dx, dy } = event
    const tone = PET_TONES[event.element] ?? WHITE
    switch (event.source) {
      case 'leap':
        this.poolFx('smoke', x, y, 0.1, -dx * 1.6, -dy * 1.6, 0.5, 0.36, 0.3, STONE)
        this.chips(x, y, 2, 0.3, 2, STONE, 0.05)
        break
      case 'bite':
        this.poolFx('flare', x + dx * 0.6, y + dy * 0.6, 0.62, 0, 0, 0, 0.13, 0.52, tone)
        this.burst(event, 8, tone, 5, false, 1.7, x + dx * 0.55, y + dy * 0.55, 0.6)
        if (event.element === 'fire') this.poolFx('smoke', x + dx * 0.6, y + dy * 0.6, 0.6, dx, dy, 1, 0.42, 0.34, METEOR)
        break
      case 'arc': {
        const far = Math.hypot(dx, dy) || 1
        this.poolFx('arc', x + dx, y + dy, 0.8, dx / far, dy / far, 0, 0.24, far, STORM)
        this.poolFx('flare', x, y, z, 0, 0, 0, 0.16, 0.7, LIGHTNING)
        this.burst(event, 7, LIGHTNING, 4)
        this.shine(x, y, LIGHTNING, 16)
        break
      }
      case 'stoop':
        this.poolFx('ring', x, y, z, 0, 0, 0, 0.2, 0.7, MOONLIT)
        break
      case 'guard':
        this.poolFx('ring', x, y, 0.4, 0, 0, 0, 0.42, 2.1, GOLD)
        this.poolFx('flare', x, y, 0.7, 0, 0, 0, 0.2, 1.5, GOLD)
        this.burst(event, 18, GOLD, 7)
        this.shine(x, y, GOLD, 40)
        break
      case 'call':
        this.poolFx('ring', x, y, 0.2, 0, 0, 0, 0.6, 2.6, tone)
        this.burst(event, 12, tone, 4)
        break
      case 'blink':
        this.poolFx('ring', x, y, 0.12, 0, 0, 0, 0.36, 1.1, tone)
        this.burst(event, 6, tone, 2.4)
        break
    }
  }
  /** What the buried clothes do when all six pieces are worn. */
  private garbActs(event: CombatEvent) {
    const { x, y, power } = event
    switch (event.source) {
      case 'reflection':
      case 'tide':
        if (event.source === 'reflection') {
          this.image = this.hero.rig.captureMirror(this.image)
          if (!this.image.parent) this.root.add(this.image)
        }
        this.poolFx('ring', x, y, 0.11, 0, 0, 0, power, 2.4, WATER)
        this.poolFx('ring', x, y, 0.13, 0, 0, 0, power * 0.78, 1.8, MOONLIT)
        break
      case 'daybreak':
      case 'ward':
        this.poolFx('ring', x, y, 0.22, 0, 0, 0, 0.4, power, GOLD)
        this.poolFx('flare', x, y, 1.2, 0, 0, 0, 0.18, 0.77, GOLD)
        this.burst(event, 12, GOLD, 3)
        break
      case 'horn':
        // One long note: rings that run out low, and the dust of many hooves going past on both sides.
        for (let i = 0; i < 3; i++) this.poolFx('ring', x, y, 0.16 + i * 0.1, 0, 0, 0, 0.5 + i * 0.16, 3.4 + i * 2.1, i ? OXBLOOD : MARROW)
        this.poolFx('flare', x, y, 1.3, 0, 0, 0, 0.22, 1.5, MARROW)
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU,
            s = 6 + Math.random() * 4
          this.poolFx(i % 2 ? 'smoke' : 'spark', x + Math.cos(a), y + Math.sin(a), 0.2, Math.cos(a) * s, Math.sin(a) * s, 0.8, 0.55, i % 2 ? 0.55 : 0.09, i % 2 ? STONE : OXBLOOD)
        }
        this.shine(x, y, OXBLOOD, 48)
        break
      case 'refusal':
        // The mound opens under her: a column of cold light, a wall of frost and stones thrown up.
        for (let i = 0; i < 6; i++) this.poolFx('smoke', x, y, 0.3 + i * 0.6, 0, 0, 2.4, 0.8, 1 - i * 0.09, FROSTBITE)
        this.poolFx('flare', x, y, 1.2, 0, 0, 0, 0.3, 2.4, WHITE)
        for (let i = 0; i < 4; i++) this.poolFx('ring', x, y, 0.12 + i * 0.08, 0, 0, 0, 0.42 + i * 0.14, power * (0.45 + i * 0.2), i % 2 ? WHITE : MOUND)
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * TAU,
            s = 4 + Math.random() * 9
          this.poolFx('spark', x, y, 0.5, Math.cos(a) * s, Math.sin(a) * s, 2 + Math.random() * 5, 0.75, 0.07 + Math.random() * 0.1, i % 3 ? MOUND : WHITE)
        }
        this.chips(x, y, 16, 1.6, 6, STONE)
        this.shine(x, y, MOUND, 96)
        break
      case 'husk': {
        const tone = event.element === 'ice' ? FROSTBITE : event.element === 'poison' ? VENOM : METEOR
        this.poolFx('ring', x, y, 0.16, 0, 0, 0, 0.3, power, tone)
        this.poolFx('flare', x, y, 0.7, 0, 0, 0, 0.14, 0.9, tone)
        // Burning straws flung out in a wheel.
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + x,
            s = 4 + Math.random() * 3
          this.poolFx('spark', x, y, 0.6, Math.cos(a) * s, Math.sin(a) * s, 1.6 + Math.random() * 1.6, 0.42, 0.08, i % 3 ? tone : STRAW)
        }
        this.poolFx('smoke', x, y, 0.5, 0, 0, 1.1, 0.4, 0.6, tone)
        break
      }
    }
  }
  /** Its shadow, the breath of the dragon and the wake of the raven, frame by frame. */
  private tend(pet: Companion, dt: number) {
    const { size } = this.pets.shown
    if (!size) return
    const flier = pet.species === 'corbie' || pet.species === 'sparkwing'
    const wide = (flier ? 0.34 : 0.3) * size * (1 - Math.min(0.5, pet.z * 0.22))
    this.draw(this.shadows, pet.x, pet.y, 0.016, wide, 1, wide * (flier ? 0.8 : 1.9), pet.heading)
    const hx = Math.sin(pet.heading),
      hy = Math.cos(pet.heading)
    this.petDrift += dt
    if (this.petDrift < 0.03) return
    this.petDrift = 0
    if (pet.act === PET_ACT.breathe && pet.t > 0.16 && pet.t < 0.68) {
      const mx = pet.x + hx * 0.75 * size,
        my = pet.y + hy * 0.75 * size
      for (let i = 0; i < 3; i++) {
        const a = pet.heading + (Math.random() - 0.5) * 0.95,
          s = 5 + Math.random() * 3.6
        this.poolFx(i ? 'smoke' : 'spark', mx, my, 0.5 * size, Math.sin(a) * s, Math.cos(a) * s, (Math.random() - 0.4) * 1.1, 0.4 + Math.random() * 0.14, i ? 0.3 + Math.random() * 0.24 : 0.06, i === 1 ? FROSTBITE : WHITE)
      }
    } else if (pet.act === PET_ACT.stoop) this.poolFx('spark', pet.x - hx * 0.2, pet.y - hy * 0.2, pet.z + 0.25, -hx * 1.2, -hy * 1.2, 0.2, 0.26, 0.05, MOONLIT)
    else if (pet.act === PET_ACT.charge) {
      const a = Math.random() * TAU
      this.poolFx('spark', pet.x + Math.cos(a) * 0.4, pet.y + Math.sin(a) * 0.4, pet.z + 0.3, -Math.cos(a) * 2.4, -Math.sin(a) * 2.4, 0, 0.17, 0.05, LIGHTNING)
    } else if (pet.build.grade >= 3 && Math.random() < 0.16) this.poolFx('spark', pet.x + (Math.random() - 0.5) * 0.5, pet.y + (Math.random() - 0.5) * 0.5, pet.z + 0.3, 0, 0, 0.7, 0.6, 0.035, PET_GLOW[pet.species])
  }
  private petDrift = 0
  private readonly arrowLands = (x: number, y: number) => {
    this.poolFx('ring', x, y, 0.13, 0, 0, 0, 0.28, 0.95, MOONLIT)
    this.poolFx('flare', x, y, 0.3, 0, 0, 0, 0.12, 0.5, MOONLIT)
    this.chips(x, y, 2, 0.4, 3, STONE)
  }
  /** Pieces thrown up and out from a point. */
  private chips(x: number, y: number, count: number, spread: number, force: number, tone: THREE.Color, z = 0.3) {
    const amount = Math.max(2, Math.round(count * this.effects.density))
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * TAU
      const out = force * (0.35 + Math.random() * 0.65)
      this.poolFx('debris', x + Math.cos(a) * spread * 0.2, y + Math.sin(a) * spread * 0.2, z, Math.cos(a) * out, Math.sin(a) * out, 2 + Math.random() * 3.4, 0.8, 0.07 + Math.random() * 0.13, tone)
    }
  }
  private shine(x: number, y: number, tone: THREE.Color, strength: number) {
    this.light.position.set(x, 1.7, y)
    this.light.color.copy(tone)
    this.light.intensity = Math.max(this.light.intensity, strength)
  }

  // The simulation reuses events on the next tick. Snapshot the firing impulse
  // until the rig has placed both hands for this frame, including on hit-stop.
  private catchBreath(sim: CombatSim) {
    this.jet.open = sim.breath.open
    this.jet.reach = sim.breath.reach
  }

  private queueShot(event: CombatEvent, sim: CombatSim) {
    const id = event.weapon
    if (id !== 'katana' && id !== 'enemy' && id !== 'storm' && id !== 'sun') {
      const interval = this.shotWeapon === id ? sim.elapsed - this.shotTime : 1
      this.kick.start(interval, recoilRate(gunProfiles[id].settle, sim.training.steady), !!event.primed, event.leftYaw !== undefined)
    }
    this.pendingShot = this.pendingShot ? Object.assign(this.pendingShot, event) : { ...event }
    this.pendingShot.leftYaw = event.leftYaw
    this.pendingShot.primed = event.primed
    this.queued = true
    this.shotTick = sim.tick
    this.shotTime = sim.elapsed
    this.shotWeapon = event.weapon === 'enemy' ? undefined : event.weapon
    this.spentShell = event.weapon === 'shotgun'
    if (event.weapon === 'revolver' && event.type === 'attack') this.spentRevolver = Math.min(6, this.spentRevolver + 1)
  }

  private emptyCylinder(drum: THREE.Object3D, spent: number) {
    // Drop only fired cases, along the real tilted chamber axes. Consuming
    // this count also prevents duplicate brass after a pause or weapon swap.
    drum.updateWorldMatrix(true, false)
    for (let i = 0; i < Math.min(this.spentRevolver, spent); i++) {
      const a = i * Math.PI / 3, x = Math.sin(a), y = Math.cos(a)
      const p = this.port.set(0.053 * x, 0.076 + 0.053 * y, -0.02).applyMatrix4(drum.matrixWorld)
      const v = this.lineDirection.set(x * 0.28, y * 0.28, -1).transformDirection(drum.matrixWorld)
      v.multiplyScalar(1.05 + 0.09 * i)
      this.poolFx('case', p.x, p.z, p.y, v.x + this.velocityX * 2.3, v.z + this.velocityY * 2.3,
        v.y, 2.4, 1, CASE_COLORS.pistol).kind = 'pistol'
    }
    this.spentRevolver = 0
  }

  private eject(gun: Gun, left: boolean) {
    const kind = CASE_OF[gun]
    if (!kind) return
    const casing = CASE_COLORS[kind]
    const model = left
      ? gun === 'smg'
        ? this.hero.leftSMG.model
        : this.hero.secondary
      : this.hero.gunFor(gun).model
    const side = left ? -1 : 1
    model.localToWorld(this.port.set(0.083 * side, 0.13, 0.13))
    const dx = Math.sin(this.yaw),
      dy = Math.cos(this.yaw)
    const lateral = side * (1.86 + Math.random() * 1.24)
    const back = .31 + Math.random() * .57
    this.poolFx(
      'case',
      this.port.x,
      this.port.z,
      this.port.y,
      dy * lateral - dx * back + this.velocityX * 2.3,
      -dx * lateral - dy * back + this.velocityY * 2.3,
      (kind === 'shotgun' ? .92 : 1.28) + Math.random() * .89,
      kind === 'prism' || kind === 'frost' ? 0.9 : 2.4,
      1,
      casing,
    ).kind = kind
    // Belt-fed: every round also drops its link, flung a little wider.
    if (gun === 'machineGun')
      this.poolFx(
        'case',
        this.port.x,
        this.port.z,
        this.port.y - 0.04,
        dy * lateral * 0.7 + this.velocityX * 2.3,
        -dx * lateral * 0.7 + this.velocityY * 2.3,
        0.9 + Math.random() * 0.6,
        2.4,
        1,
        CASE_COLORS.link,
      ).kind = 'link'
  }

  private fire(event: CombatEvent, gun: Gun | Relic, left = false) {
    // Capture a world-space origin. A spent flash must never jump to a
    // different barrel as the player turns, holsters or switches weapons.
    const tip = left ? this.leftLaunch.copy(this.leftMuzzle) : this.launch.copy(this.muzzle)
    if (this.dodge.p >= 0) {
      const { x: hx, z: hy } = this.heroShadow.position
      tip.set(hx + event.dx * 0.6, 0.95, hy + event.dy * 0.6)
    }
    const { x, z: y, y: height } = tip
    const heading = Math.atan2(event.dx, event.dy) + (left ? (event.leftYaw ?? 0) : 0)
    if (event.primed) {
      this.poolFx('ring', x, y, height, 0, 0, 0, 0.16, 0.64, GOLD)
      this.burst(event, 7, GOLD, 5.4, false, 1.05, x, y, height)
    }
    if (gun === 'sun' || gun === 'storm') {
      const { color } = relicProfiles[gun]
      if (this.light.intensity < 16) {
        this.light.position.copy(tip)
        this.light.color.copy(color)
        this.light.intensity = 14
      }
      const puff = MUZZLES[gun]
      if (gun === 'sun') {
        this.flare.spot('sun', x, y, height, puff.width, puff.life, puff.hue, puff.heat)
        this.flare.arc('blade', event.x, event.y, height, heading, 1.2, 0.5, this.facingRight ? 2.4 : -2.4, 0.2, 0.2, SUN, 0.5)
      } else this.flare.muzzle('storm', x, y, height, event.dx, event.dy, puff.width, puff.length, puff.life, puff.hue, puff.heat)
      this.burst(event, 6, color, 3.2, false, 2.2, x, y, height)
      return
    }
    if (gun === 'longbow' || gun === 'crossbow' || gun === 'chakram') {
      // The limbs recoil without a burst of smoke or a shell casing.
      const color = event.element === 'physical' ? flight[gun].hue : flightTint(gun, event.element)
      this.flare.spot('star', x, y, height, gun === 'crossbow' ? .26 : .19, .075, color, .38)
      return
    }
    if (gun === 'flame') this.exhale(event, x, y, height)
    const profile = gunProfiles[gun]
    const tint = event.element === 'physical' ? flight[gun].hue : flightTint(gun, event.element)
    // Leave a large detonation in place. Otherwise backlight the muzzle and Liv's hands.
    const flash = profile.muzzle * (event.primed ? 36 : 27)
    if (left && this.light.intensity === flash) this.light.position.lerp(tip, 0.5)
    if (!left && this.light.intensity < 19) {
      this.light.position.set(x - event.dx * 0.14, height + 0.12, y - event.dy * 0.14)
      this.light.color.copy(tint)
      this.light.intensity = flash
    }
    const puff = MUZZLES[gun]
    const hue = event.element === 'physical' || event.element === INNATE[gun] ? puff.hue : tint
    const surge = (event.primed ? 1.35 : 1) * (0.92 + Math.random() * 0.16)
    const ax = Math.sin(heading),
      ay = Math.cos(heading)
    this.flare.muzzle((PUFF_SHAPES[gun] ?? gun) as Glint, x, y, height, ax, ay, puff.width * surge, puff.length * surge, puff.life, hue, puff.heat)
    const spread = gun === 'shotgun' ? 1.45 : gun === 'rifle' ? 0.24 : gun === 'machineGun' ? 0.8 : 0.52
    switch (gun) {
      case 'shotgun':
        // Burning wadding tumbles out behind the pellets.
        this.flare.muzzle('ember', x, y, height, ax, ay, 1.15, 2.1, .158, puff.hue, .59)
        this.burst(event, 8, tint, 4, false, spread, x, y, height)
        break
      case 'rocket':
        // The back-blast leaves behind her, in the opposite direction.
        this.flare.muzzle('rocket', x - ax * 1.2, y - ay * 1.2, height, -ax, -ay, 1.1, 1.3, 0.16, puff.hue, 0.6)
        this.poolFx('smoke', x - ax * 1.23, y - ay * 1.23, height, -ax * 2.5, -ay * 2.5, 0.85, 0.55, 0.72, STONE)
        break
      case 'prism':
        this.flare.spot('crack', x, y, height, 0.62, 0.2, puff.hue, 0.5)
        break
      case 'frost':
      case 'shard':
        this.burst(event, 4, WATER, 3.4, false, 1.1, x, y, height)
        break
      case 'viper':
      case 'flame':
      case 'censer':
        break
      case 'mortar':
        // A dull thump, a cough of green smoke and a lick of flame out of the pan.
        this.flare.spot('crack', x, y, height, 0.85, 0.16, puff.hue, 0.4)
        for (let i = 0; i < 4; i++) {
          const a = heading + (Math.random() - 0.5) * 0.8,
            v = 2.4 + Math.random() * 2.6
          this.blaze.puff(x, y, height, Math.sin(a) * v, Math.cos(a) * v, 1.6 + Math.random() * 2, 4.5, 0.3, 0.95, 0.42 + Math.random() * 0.2, PLAGUE, 1)
        }
        break
      case 'lantern':
        this.flare.spot('prism', x, y, height, 0.8, 0.22, puff.hue, 0.5)
        this.burst(event, 5, puff.hue, 2.6, false, 1.8, x, y, height)
        break
      case 'nailer':
        this.poolFx('smoke', x, y, height, ax * 1.4, ay * 1.4, 0.4, 0.26, 0.13, STONE)
        break
      case 'harpoon':
        this.flare.spot('crack', x, y, height, 0.9, 0.17, puff.hue, 0.5)
        this.burst(event, 3, tint, 6, false, 0.3, x, y, height)
        break
      default:
        this.burst(event, gun === 'rifle' ? 4 : 2, tint, gun === 'rifle' ? 7 : 4, false, spread, x, y, height)
    }
    if (gun !== 'shotgun') this.eject(gun, left)
    if (gun === 'flame' || gun === 'censer' || gun === 'lantern' || gun === 'nailer') return
    if ((gun !== 'machineGun' && gun !== 'smg') || this.seenTick % 3 === 0) {
      // Propellant clears the barrel and curls up after losing forward speed.
      const cloud = gun === 'rocket' ? .81 : gun === 'shotgun' || gun === 'sunjaw' || gun === 'blunderbuss' ||
        gun === 'saltshot' || gun === 'cindermaw' ? .62 : .32
      this.blaze.puff(x, y, height, ax * 2.4, ay * 2.4, .11, 9.5, .08, cloud, .42, POWDER, .52)
    }
    if (gun === 'rocket') {
      this.poolFx(
        'smoke',
        event.x - event.dx * 0.45,
        event.y - event.dy * 0.45,
        height,
        -event.dx * 4.1,
        -event.dy * 4.1,
        0.85,
        0.75,
        0.53,
        SMOKE,
      )
    }
  }

  /** One breath: a jet written in one go that leaves the wolf's mouth over the next few frames. */
  private exhale(event: CombatEvent, x: number, y: number, height: number) {
    const { open, reach } = this.jet
    const heading = Math.atan2(event.dx, event.dy)
    const special = event.type === 'special'
    const n = special ? Math.min(54, 10 + Math.round(open * 15)) : 6
    for (let i = 0; i < n; i++) {
      // More in the middle than along the edge, unless it goes all the way round.
      const u = Math.random() * 2 - 1
      const a = heading + open * (special ? u : u * Math.abs(u) ** 0.4) * 0.92
      const far = 0.72 + 0.34 * Math.random()
      const life = (special ? 0.62 : 0.44) + Math.random() * 0.14
      const speed = (reach * far * 2.3) / (1 - Math.exp(-2.3 * life))
      this.blaze.puff(
        x,
        y,
        height,
        Math.sin(a) * speed,
        Math.cos(a) * speed,
        -0.7 + Math.random() * 1.6,
        2.3,
        0.2,
        0.55 + reach * 0.19 * (0.75 + 0.55 * Math.random()),
        life,
        FLAME,
        i % 3 ? 0.35 : 0.9,
        special ? (i / n) * 0.09 : i * 0.014,
      )
    }
    this.flare.muzzle('ember', x, y, height, event.dx, event.dy, reach * Math.min(1, open) * 1.1, reach * 0.8, 0.3, FLAME, 0.6)
    if (this.seenTick % 5 === 0 || special) {
      const r = reach * (0.45 + 0.45 * Math.random())
      this.gore.lay('splat', event.x + event.dx * r, event.y + event.dy * r, event.dx, event.dy, 1.5, 1.9, 9, CHARRED)
    }
  }
  /** Small flames wander over the signs that wait on the ground. */
  private kindle(sim: CombatSim) {
    this.signTick = sim.tick
    const { hexes } = sim.arsenal
    for (let i = 0; i < hexes.length; i++) {
      const hex = hexes[i]!
      if (sim.tick >= hex.until - 20 || (sim.tick + i * 5) % 17) continue
      const a = Math.random() * TAU
      this.blaze.puff(hex.x + Math.cos(a) * 0.82, hex.y + Math.sin(a) * 0.82, 0.16, 0, 0, 0.9, 1.4, 0.2, 0.34, 0.5, FLAME, 0.5)
    }
  }
  private signTick = -1
  /** Shape of the last breath, taken from the fight. */
  private readonly jet = { open: 0.36, reach: 4.7 }

  /** The censer goes round: a tail of fire along the path of the globe. */
  private lash(event: CombatEvent, sim: CombatSim) {
    const heading = Math.atan2(event.dx, event.dy)
    const step = event.bladeStep ?? 1
    this.sway.step = step
    this.sway.at = sim.elapsed
    this.sway.heading = heading
    if (step === 3) return
    const { radius } = sim.censer
    const side = step === 1 ? 1 : -1
    for (let i = 0; i < 26; i++) {
      const p = (i + Math.random()) / 26
      const a = heading + side * (1.75 - 3.5 * p)
      const r = radius * (0.72 + 0.26 * Math.sin(p * Math.PI)) * (0.93 + Math.random() * 0.1)
      // The sweep eases out, so the later puffs lie closer together in time.
      const late = 0.2 * (1 - Math.sqrt(1 - p))
      this.blaze.puff(
        event.x + Math.sin(a) * r,
        event.y + Math.cos(a) * r,
        0.85,
        -Math.cos(a) * side * 6.5,
        Math.sin(a) * side * 6.5,
        0.3 + Math.random() * 1.2,
        5,
        0.42,
        0.6 + Math.random() * 0.5,
        0.3 + Math.random() * 0.18,
        FLAME,
        0.7,
        late,
      )
    }
    this.flare.arc('saw', event.x, event.y, 0.86, heading, radius, 0.95, 3.5 * side, 0.12, 0.24, MUZZLES.censer.hue, 0.8)
  }
  private readonly sway = { step: 0, at: -9, heading: 0 }

  private descend(x:number,y:number,radius:number,seconds:number) {
    const size = THREE.MathUtils.clamp(radius*.185,.28,1.07)
    const bearing = -.78 + .22*Math.sin(1.25*x+.66*y)
    const dx = 4.25*Math.cos(bearing), dy = 4.25*Math.sin(bearing)
    this.poolFx('meteor',x,y,size,dx,dy,0,seconds,radius,METEOR)
    // The smoke is shed at earlier positions along the same accelerating arc.
    // Blaze uses one existing GPU particle buffer for every cast in the volley.
    const n = this.effects.density < .8 ? 7 : 12
    // A small fragment travels the same distance as a full-size rock. Keep
    // the jet continuous at both budgets by stretching along the flight axis.
    const width = Math.max(size * 1.27, 9.5 / n)
    const jet = n < 10 ? .98 : .81
    for (let i=0; i<n; i++) {
      const t = i/n, left = 1-t
      this.blaze.puff(x+dx*left, y+dy*left, size*.44+approachHeight(left),
        dx*jet, dy*jet, jet*(8.8-3.2*left), 8.6,
        width, Math.max(width*1.1, size*1.94), .26+.085*left, i%3 ? METEOR : GOLD, .45, t*seconds)
    }
  }

  /** A shell or the globe meets the ground. */
  private crater(event: CombatEvent) {
    const bog = event.weapon === 'mortar'
    const tone = event.source === 'rockfall' ? STONE : bog ? PLAGUE : FLAME
    const { x, y } = event
    const radius = event.power
    for (let i = 0; i < 15; i++) {
      const a = (i * TAU) / 15 + Math.random() * 0.3,
        v = radius * (2.6 + Math.random() * 1.8)
      this.blaze.puff(x, y, 0.35, Math.cos(a) * v, Math.sin(a) * v, 0.6 + Math.random() * 1.4, 3.6, 0.45, radius * (0.42 + 0.2 * Math.random()), 0.42 + Math.random() * 0.24, tone, 0.9)
      if (i % 3 === 0)
        this.blaze.puff(x, y, 0.5, Math.cos(a) * 1.1, Math.sin(a) * 1.1, 4.4 + Math.random() * 2, 2.4, 0.5, radius * 0.62, 0.5 + Math.random() * 0.2, tone, 1)
      this.poolFx('debris', x, y, 0.3, Math.cos(a) * v * 0.9, Math.sin(a) * v * 0.9, 2.4 + Math.random() * 3.6, 0.9 + Math.random() * 0.5, 0.05 + Math.random() * 0.09, i % 3 ? STONE : tone)
    }
    this.flare.spot('crack', x, y, 0.12, radius * 2.5, 0.28, tone, 0.7, true)
    this.poolFx('front', x, y, 0.12, 0, 0, 0, radius / FRONT_SPEED, radius, tone)
    this.light.position.set(x, 1.4, y)
    this.light.color.copy(tone)
    this.light.intensity = Math.max(this.light.intensity, bog ? 38 : 52)
    const a = Math.random() * TAU
    if (bog) this.gore.lay('splat',x,y,Math.cos(a),Math.sin(a),radius*1.7,radius*1.7,14,BOG)
    else this.poolFx('basin',x,y,.047,.57,0,0,6,radius*.57,CHARRED,false,a)
  }

  /** The fifth nail: all of them out at once. */
  private ripped(event: CombatEvent) {
    this.flare.spot('star', event.x, event.y, event.z, 1.9, 0.16, MUZZLES.nailer.hue, 0.8)
    this.poolFx('ring', event.x, event.y, 0.5, 0, 0, 0, 0.26, event.power, STEEL)
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12 + Math.random() * 0.3,
        v = event.power * (4.4 + Math.random() * 2)
      this.poolFx('spark', event.x, event.y, event.z, Math.cos(a) * v, Math.sin(a) * v, Math.random() * 1.6, 0.3, 0.07, i % 3 ? STEEL : GOLD)
    }
  }

  private defeat(event: CombatEvent, sim: CombatSim, blood: boolean) {
    if (!event.enemyKind) return
    const body = this.fallen[this.nextFallen]
    this.nextFallen = (this.nextFallen + 1) % this.fallen.length
    const hash = Math.imul(sim.tick + 131 * (event.targetId ?? 0) + 733 * (event.targetGeneration ?? 0), 0x9e3779b1)
    const seed = (hash ^ (hash >>> 16)) >>> 0
    const style = reaction(event)
    const mass = event.enemyKind === 'boss' ? 0.39 : event.enemyKind === 'brute' || event.enemyKind === 'ram' ? 0.65 : 1
    const distance = Math.hypot(event.x - sim.player.x, event.y - sim.player.y)
    const close =
      event.weapon === 'shotgun' && !event.powerId && event.source !== 'level' && event.source !== 'counter'
        ? THREE.MathUtils.clamp(1.28 - distance * 0.084, 0.48, 1.17)
        : 1
    body.pose = fallStyle(electricRound(event) ? { ...event, element: 'physical' } : event, blood, seed)
    const collapse = body.pose === 'kneel' || body.pose === 'wither' || body.pose === 'crush'
    // Bodies that keep their feet for a beat only stagger; one that is thrown really flies.
    const travel = collapse
      ? 0.94
      : body.pose === 'freeze'
        ? 1.15
        : body.pose === 'topple' || body.pose === 'flail'
          ? Math.sign(style.velocity) * 1.05
          : body.pose === 'riddle' || body.pose === 'corkscrew'
            ? THREE.MathUtils.clamp(style.velocity * close * 0.5, -1.9, 1.9)
            : body.pose === 'flip'
              ? Math.sign(style.velocity) * Math.max(4.2, Math.abs(style.velocity) * close)
              : style.velocity * close
    body.lift = (!event.lingering && event.source === 'launch' ? 5.2 : style.lift) * Math.sqrt(mass) * close
    const lever = event.eccentricity ?? 0
    const torque = Math.abs(lever) > 0.04 ? lever * 1.8 : (seed % 2 ? 1 : -1) * (0.84 + 0.09 * (seed % 5))
    body.turn = style.turn * mass * torque * (collapse ? 0.23 : 1)
    body.friction = style.friction
    const target = event.targetId === undefined ? undefined : sim.enemies[event.targetId]
    body.kind = ENEMY_KINDS.indexOf(event.enemyKind)
    body.age = 0
    body.life = 8.5
    body.zone = event.zone
    body.x = body.scarX = event.x
    body.y = body.scarY = event.y
    body.z = Math.max(0, event.z - 0.7)
    // A glancing impact rotates more than it launches.
    const glancing = Math.min(1, Math.abs(event.eccentricity ?? 0))
    const momentum = travel * mass * (isBullet(event.weapon) && !event.powerId ? 1 - .24 * glancing : 1)
    body.vx = event.dx * momentum
    body.vy = event.dy * momentum
    body.heading = Math.atan2(event.dx, event.dy) + (momentum < 0 ? Math.PI : 0)
    body.facing = Math.atan2(sim.player.x - body.x, sim.player.y - body.y)
    body.seed = seed
    body.size = event.defeatedRadius
      ? enemyScale(event.enemyKind, event.defeatedRadius)
      : target && target.generation === event.targetGeneration
        ? foeSize(target)
        : 0.7
    body.blood = blood
    // Blasts and heavy rounds take parts off every kind, flesh or stone: a close
    // shotgun blast takes a limb or the head, a rifle or machine-gun headshot the head.
    const kind = event.enemyKind
    const ram = kind === 'ram'
    const direct = !event.powerId && event.source !== 'level' && event.source !== 'counter'
    const blast = direct && event.weapon === 'shotgun' && distance < 5 && event.zone !== 'core'
    const popped =
      direct && event.zone === 'head' && (event.weapon === 'rifle' || event.weapon === 'machineGun' || event.weapon === 'harpoon')
    body.missing = !ram && (blast || popped) && event.zone !== 'core' ? event.zone : null
    if (body.pose === 'split') body.missing = 'lower'
    if (body.pose === 'sever' && (event.zone === 'arm' || event.zone === 'leg')) body.missing = event.zone
    if (event.diveX !== undefined && event.diveY !== undefined) {
      body.vx += event.diveX * 5
      body.vy += event.diveY * 5
    }
    if (body.pose === 'spiral') {
      body.turn = torque * 5.2
      body.lift = 0.44
    }
    body.scars = 0
    body.weaver = weaverEvent(event)
    if (body.weaver) {
      this.weavers.capture(body, event)
      if (this.effects.blood > 0) this.spray(event, body, blood)
      return
    }
    this.foes.capture(body, event)
    if (this.effects.blood <= 0) return
    // Parts the blow took off fly on their own.
    const size = body.size
    const across = Math.atan2(event.dx, event.dy) + Math.PI / 2
    const sideX = Math.sin(across),
      sideY = Math.cos(across)
    const lead = (seed % 2 ? 1 : -1) as number
    if (body.pose === 'behead') {
      this.sever(body.kind, 'head', lead, event.x, event.y, size * 1.42, event.dx * 1.6 + sideX * lead * 0.9, event.dy * 1.6 + sideY * lead * 0.9, 4.6, size, blood)
      if (body.zone !== 'head')
        this.sever(
          body.kind,
          'arm',
          lead,
          event.x + sideX * lead * size * 0.4,
          event.y + sideY * lead * size * 0.4,
          size * 1.2,
          sideX * lead * 2.4 + event.dx,
          sideY * lead * 2.4 + event.dy,
          3.1,
          size,
          blood,
        )
    } else if (body.missing === 'arm' || body.missing === 'leg') {
      const height = body.missing === 'arm' ? size * 1.2 : size * 0.45
      this.sever(body.kind, body.missing, lead, event.x, event.y, height, event.dx * 3.4, event.dy * 3.4, 2.6, size, blood)
    }
    this.spray(event, body, blood)
  }

  /** A shot tears a wing off a flyer: the wing spins away and the flyer spirals down. */
  private tearWing(event: CombatEvent, sim: CombatSim) {
    const enemy = event.targetId === undefined ? undefined : sim.enemies[event.targetId]
    if (!enemy || !event.enemyKind) return
    const fx = sim.player.x - enemy.x,
      fy = sim.player.y - enemy.y
    const length = Math.hypot(fx, fy) || 1
    // The flyer's own +X on the ground, given that it faces the hero.
    const rightX = fy / length,
      rightY = -fx / length
    const side = event.power
    const size = foeSize(enemy)
    const x = enemy.x + rightX * side * size * 0.55
    const y = enemy.y + rightY * side * size * 0.55
    const z = enemy.z + size * 0.95
    if (this.effects.blood > 0 && enemy.practiceDummy)
      this.sever(
        ENEMY_KINDS.indexOf(event.enemyKind),
        'wing',
        side,
        x,
        y,
        z,
        rightX * side * 2.6 + event.dx * 1.8,
        rightY * side * 2.6 + event.dy * 1.8,
        2.2,
        size,
        false,
        enemy.shrike,
      )
    const glow = enemy.shrike ? GOLD : innerLight(event.enemyKind, this.inner)
    this.burst(event, 12, glow, 5.2, false, TAU, x, y, z)
    this.burst(event, 8, STONE, 4, false, TAU, x, y, z)
    this.poolFx('flare', x, y, z, 0, 0, 0.1, 0.18, 0.8, glow)
    this.poolFx('ring', x, y, z, 0, 0, 0, 0.3, 0.9, glow)
  }

  /** Throw a severed part. */
  private sever(
    kind: number,
    part: Severed,
    side: number,
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    flesh: boolean,
    shrike = false,
  ) {
    const piece = this.pieces[this.nextPiece]
    this.nextPiece = (this.nextPiece + 1) % this.pieces.length
    piece.life = 3.4
    piece.kind = kind
    piece.shrike = shrike
    piece.part = part
    piece.side = side
    piece.x = x
    piece.y = y
    piece.z = z
    piece.vx = vx
    piece.vy = vy
    piece.vz = vz
    piece.rx = Math.random() * TAU
    piece.ry = Math.random() * TAU
    piece.rz = 0
    const spin = part === 'wing' ? 6 : 9
    piece.spinX = (Math.random() - 0.5) * spin * 2
    piece.spinY = (part === 'wing' ? 16 : 6) * (Math.random() < 0.5 ? -1 : 1)
    piece.spinZ = (Math.random() - 0.5) * spin * 2
    piece.size = size
    piece.flesh = flesh
    piece.landed = false
  }

  /**
   * The spray of a cut, laid along the line of the blade: a ring at the waist,
   * a sheet down the middle, a fountain from the neck. Flesh bleeds; stone
   * kinds shed chips and sparks of their inner light.
   */
  private spray(event: CombatEvent, body: FallenActor, flesh: boolean) {
    const pose = body.pose
    if (pose !== 'split' && pose !== 'cleave' && pose !== 'behead' && pose !== 'hinge') return
    const kind = event.enemyKind
    if (!kind) return
    const size = body.size
    const glow = flesh ? FLESH : innerLight(kind, this.inner)
    const amount = Math.min(this.tickBudget, Math.round((flesh ? 18 : 14) * this.effects.density))
    this.tickBudget -= amount
    const facing = Math.atan2(event.dx, event.dy)
    for (let i = 0; i < amount; i++) {
      const t = i / Math.max(1, amount - 1)
      let x = body.x,
        y = body.y,
        z: number,
        vx: number,
        vy: number,
        vz: number
      if (pose === 'cleave') {
        // A sheet down the middle, thrown to both sides.
        const side = i % 2 ? 1 : -1
        z = size * (0.3 + 1.2 * t)
        vx = Math.cos(facing) * side * (2.2 + Math.random() * 2.4)
        vy = -Math.sin(facing) * side * (2.2 + Math.random() * 2.4)
        vz = 0.6 + Math.random() * 2
      } else if (pose === 'behead') {
        z = size * 1.38
        const a = Math.random() * TAU
        vx = Math.cos(a) * 1.1 + event.dx * 1.6
        vy = Math.sin(a) * 1.1 + event.dy * 1.6
        vz = 3 + Math.random() * 3.2
      } else {
        // A ring at the waist.
        const a = (i / amount) * TAU + Math.random() * 0.4
        z = size * 0.82
        vx = Math.cos(a) * (2 + Math.random() * 2.6)
        vy = Math.sin(a) * (2 + Math.random() * 2.6)
        vz = 0.4 + Math.random() * 1.6
        x += Math.cos(a) * size * 0.2
        y += Math.sin(a) * size * 0.2
      }
      if (flesh)
        this.poolFx('spark', x, y, z, vx, vy, vz, 1.6, (0.07 + Math.random() * 0.09) * Math.sqrt(this.effects.blood), glow, true)
      else
        this.poolFx(i % 3 ? 'debris' : 'spark', x, y, z, vx, vy, vz + 1, i % 3 ? 0.6 : 0.42, i % 3 ? 0.07 : 0.05, i % 3 ? STONE : glow)
    }
    if (!flesh) {
      this.poolFx('flare', body.x, body.y, size * 0.9, 0, 0, 0.2, 0.22, 0.9 * size, glow)
      if (this.light.intensity < 12) {
        this.light.position.set(body.x, 1.1, body.y)
        this.light.color.copy(glow)
        this.light.intensity = 12
      }
    }
  }

  /** The scarab does not bleed. It sheds its shell, and in the end it breaks like a jar of coins. */
  private gild(event: CombatEvent, killed: boolean) {
    for (let i = killed ? 22 : 5; i > 0; i--) {
      const a = Math.random() * TAU,
        s = (killed ? 2 : 1) + Math.random() * (killed ? 4.4 : 2)
      this.poolFx('debris', event.x, event.y, event.z, Math.cos(a) * s + event.dx * 1.6, Math.sin(a) * s + event.dy * 1.6, 1.6 + Math.random() * 3.4, 0.8 + Math.random() * 0.7, 0.05 + Math.random() * (killed ? 0.11 : 0.05), i % 3 ? GOLD : SUN)
    }
    this.burst(event, killed ? 34 : 6, GOLD, killed ? 7 : 4)
    if (!killed) return
    this.poolFx('ring', event.x, event.y, 0.12, 0, 0, 0, 0.5, 3.4, GOLD)
    this.poolFx('flare', event.x, event.y, event.z, 0, 0, 0, 0.24, 1.5, SUN)
    this.light.position.set(event.x, 1.8, event.y)
    this.light.color.copy(GOLD)
    this.light.intensity = 46
  }

  /** A bloom goes up: a wall of heat, its own shards, and scorched ground. */
  private burstBloom(event: CombatEvent) {
    const tone = event.element === 'ice' ? RIME : EMBER
    for (let i = 0; i < 26; i++) {
      const a = (i * TAU) / 26 + Math.random() * 0.2,
        s = 3 + Math.random() * 6
      this.poolFx('debris', event.x, event.y, 0.5, Math.cos(a) * s, Math.sin(a) * s, 2 + Math.random() * 4.5, 0.9 + Math.random() * 0.6, 0.07 + Math.random() * 0.12, i % 3 ? tone : STONE)
      if (i % 2) this.poolFx('smoke', event.x + Math.cos(a) * 0.8, event.y + Math.sin(a) * 0.8, 0.4, Math.cos(a) * 1.9, Math.sin(a) * 1.9, 1.3, 0.75 + Math.random() * 0.4, 0.8 + Math.random() * 0.6, event.element === 'ice' ? WATER : SMOKE)
    }
    this.burst(event, 38, tone, 10)
    this.poolFx('ring', event.x, event.y, 0.13, 0, 0, 0, 0.4, event.power * 1.12, tone)
    this.poolFx('aura', event.x, event.y, 0.12, 0, 0, 0, 0.3, event.power * 0.9, tone)
    this.poolFx('flare', event.x, event.y, 0.8, 0, 0, 0, 0.2, 2.6, tone)
    this.light.position.set(event.x, 1.6, event.y)
    this.light.color.copy(tone)
    this.light.intensity = 78
    const a = Math.random() * TAU
    this.gore.lay('splat', event.x, event.y, Math.cos(a), Math.sin(a), 4.2, 4.2, 22, event.element === 'ice' ? RIMED : CHARRED)
  }

  /** The roads of a sweep, and where the slime comes down. */
  private sweep(sim: CombatSim) {
    if (!this.flies.asked && sim.elapsed > 4)
      void this.flies.prepare().then(() => this.spoils.mountWings(this.flies.membrane))
    const { flies } = sim
    for (const lane of flies.lanes)
      this.omens.add('line', lane.x, lane.y, lane.dx, lane.dy, lane.length, lane.width, 1 - lane.left / lane.shown, DANGER, .92, true)
    for (const glob of flies.globs)
      if (glob.active) this.omens.add('disc', glob.toX, glob.toY, 1, 0, 0, SLIME.radius, glob.age / SLIME.flight, DANGER, 1, true)
  }

  /** What the flies do that is not a blow: the call of a sweep, a spit, a splash, a snap of jaws. */
  private buzz(event: CombatEvent) {
    const { x, y, dx, dy } = event
    if (event.source === 'spit') {
      this.gore.fan(x, y, event.z, dx, dy, 0.5, 0.5, 0.8, 0.22, FLY_ICHOR)
      this.poolFx('flare', x, y, event.z, 0, 0, 0, 0.14, 0.5, PLAGUE)
    } else if (event.source === 'splat') {
      this.poolFx('ring', x, y, 0.12, 0, 0, 0, 0.28, 1.25, PLAGUE)
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + Math.random()
        const ax = Math.cos(a), ay = Math.sin(a)
        this.gore.fan(x + ax * 0.2, y + ay * 0.2, 0.15, ax, ay, 0.9, 0.42, 0.9 + Math.random() * 0.5, 0.34, FLY_ICHOR)
      }
      this.burst(event, 12, PLAGUE, 4.4)
      this.blaze.puff(x, y, 0.3, 0, 0, 0.8, 2.2, 0.4, 0.9, 0.5, PLAGUE, 1)
    } else if (event.source === 'snap') {
      this.flare.arc('blade', x, y, 0.35, Math.atan2(dx, dy), 1.1, 0.3, 2.4, 0.2, 0.16, RED, 0.5)
    } else if (event.source === 'broken') {
      this.poolFx('ring', x, y, 0.12, 0, 0, 0, 0.5, 3, GOLD)
      this.poolFx('ring', x, y, 0.12, 0, 0, 0, 0.7, 4.4, PLAGUE)
      this.poolFx('flare', x, y, 0.8, 0, 0, 0, 0.26, 1.7, GOLD)
    }
  }

  private lick(event: CombatEvent) {
    const creature = !!this.creatures.bodyIn(event)
    if ((this.licks = (this.licks + 1) % 3) === 0 && !event.bug) {
      const rigged = creature ? this.creatures.hit(event) : event.hunter && this.hunter.hit(event, this.effects.blood)
      if (!rigged) {
        if (weaverEvent(event)) this.weavers.hit(event)
        else if (event.practiceDummy) this.foes.hit(event)
      }
    }
    const fire = event.source === 'flame'
    if (this.licks === 1)
      this.blaze.puff(event.x, event.y, fire ? event.z : 0.3, event.dx * 1.2, event.dy * 1.2, 1.5, 2.5, 0.22, fire ? 0.75 : 0.42, 0.34, fire ? FLAME : PLAGUE, 0.8)
  }
  private licks = 0

  // Preserve the entry direction. Heated fragments slow down in the air,
  // ice fractures into spinning facets and current bridges the entry wound.
  private chargedHit(event: CombatEvent, strength: number, current: boolean) {
    const { x, y, z, dx, dy } = event
    const size = THREE.MathUtils.clamp(strength, .49, 1.36) * (event.primed ? 1.12 : 1)
    if (current) {
      if (this.tickBudget <= 0) return
      this.tickBudget--
      this.poolFx('current', x, y, z, dx, dy, 0, discharge(event), size, ROUND_ARC)
      return
    }
    const hot = event.element === 'fire'
    const budget = Math.min(this.tickBudget, Math.ceil((hot ? 5 : 6) * this.effects.density * size))
    if (budget <= 0) return
    this.tickBudget -= budget
    if (hot) {
      this.blaze.puff(x, y, z, dx * 2.4, dy * 2.4, 1.2, 8, size * .25, size * .62, .32, FLAME, .49)
      this.flare.muzzle('ember', x, y, z, dx, dy, .35 * size, .87 * size, .17, SUN, .44)
    } else {
      this.flare.muzzle('shard', x, y, z, dx, dy, size * .5, size * .66, .14, WATER, .52)
    }
    const angle = Math.atan2(dx, dy)
    for (let i = 0; i < budget; i++) {
      const turn = angle + (i % 2 ? -1 : 1) * (.28 + i * .29 + Math.random() * .37)
      const speed = (.65 + Math.random() * .5) * (hot ? 7 : 4.7) * size
      this.poolFx(hot ? 'ember' : 'splinter', x, y, z, Math.sin(turn) * speed, Math.cos(turn) * speed,
        (Math.random() * 5 - .72) * size, .24 + Math.random() * .19, size * (.034 + Math.random() * .039),
        hot ? HOT_CORE : i % 2 ? WHITE : WATER, false, turn)
    }
  }

  private impact(event: CombatEvent, sim: CombatSim) {
    const killed = event.type === 'kill'
    if (!killed && event.spiderLeg !== undefined) {
      // Keep simulation coordinates unchanged for audio and replays.
      const p = this.weavers.legContact(event)
      if (p) event = { ...event, x: p.x, y: p.z, z: p.y, zone: 'leg' }
    }
    if (!killed && sim.guardian?.foe && sim.guardian.foe.id === event.targetId) sim.guardian.noteContact(event)
    if (!killed && event.bug) this.flies.hit(event)
    if (!killed && event.bug && event.lostWing) this.flies.fell(event)
    const arc = event.source === 'round-arc'
    // Overlapping pellets conduct independently but share one visible link per target per tick.
    if (arc && !killed && event.roundSpan !== undefined && event.targetId !== undefined &&
      this.linkedRounds.size < Math.max(4, Math.round(10 * this.effects.density)) && !this.linkedRounds.has(event.targetId)) {
      this.linkedRounds.add(event.targetId)
      this.poolFx('arc', event.x, event.y, event.z, event.dx, event.dy, event.roundRise ?? 0, .145, event.roundSpan, ROUND_ARC).soft = true
      this.flare.spot('star', event.x, event.y, event.z, .26, .085, ROUND_ARC, .42)
    }
    if (event.gilded) return this.gild(event, killed)
    if (!killed && event.denizen) event = this.bestiary.hit(event, false, this.effects.blood)
    // Fire and foul water work many times a second: a lick of flame, a flinch, nothing more.
    if (!killed && (event.source === 'flame' || event.source === 'pool')) return this.lick(event)
    if (event.primed && !killed) this.burst(event, event.weapon === 'shotgun' ? 2 : 7, GOLD, 4)
    const body = this.creatures.bodyIn(event)
    const creature = !!body
    const living = body
      ? SPECIES[body].inside !== 'bone'
      : !!event.denizen || !!event.bug || !!event.hunter || weaverEvent(event) || event.enemyKind === 'grunt' || event.enemyKind === 'shooter'
    const direct = !!directWeapon(event)
    const solar = direct && event.weapon === 'sun'
    const storm = direct && event.weapon === 'storm'
    const current = electricRound(event)
    const chain = arc || event.powerId === 'lightning' || event.powerId === 'shock'
    const elemental = current || (direct && !solar && event.weapon !== 'katana' && (event.element === 'ice' || event.element === 'fire'))
    const ballistic = !solar && !storm && direct && !UNBORED.has(event.weapon)
    const profile = direct ? signature(event.weapon) : undefined
    const heavy =
      (!event.lingering && (event.powerId === 'meteor' || event.powerId === 'twinfall')) ||
      (direct &&
        (event.weapon === 'rocket' || event.weapon === 'shotgun' || event.weapon === 'censer' || (event.weapon === 'mortar' && event.source !== 'pool')))
    const cut = solar || (event.weapon === 'katana' && direct)
    const tint = solar
      ? SUN
      : storm
        ? STORM
        : event.element === 'physical'
          ? cut
            ? AURA
            : (profile?.hue ?? GOLD)
          : current ? ROUND_ARC : elementTint[event.element]
    if (killed) {
      if (event.denizen) event = this.bestiary.hit(event, true, this.effects.blood)
      else if (event.bug) this.flies.fell(event)
      else if (creature) this.creatures.fell(event, Math.hypot(event.x - sim.player.x, event.y - sim.player.y), sim.finale, !!(calmLevel && calmLevel.matches))
      else if (event.hunter) this.hunter.down(event, this.effects.blood)
      else if (weaverEvent(event) || event.practiceDummy) this.defeat(event, sim, living)
      // Collapse from the feet, but emit at the actual blade / refracted ray contact.
      const finale = sim.finale
      const finishing = finale && event.source === finale.rite.source
      if (finishing) event = { ...event, ...finale.contact }
      // WardenView already owns the expanding wave for this impact.
      if (event.element === 'ice' || event.source === 'shatter') {
        if (!finishing) this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.47, 1.66, WATER)
        this.burst(event, 11, WHITE, 4.4)
      } else if (event.element === 'poison' || event.element === 'fire') {
        this.poolFx('smoke', event.x, event.y, finishing ? event.z : 0.44, event.dx * 0.3, event.dy * 0.3, 1.6, 0.64, 0.65, tint)
      }
      if (heavy || storm || solar || event.element === 'ice') {
        const brightness = heavy ? 10 : 6
        if (this.light.intensity < brightness) {
          this.light.position.set(event.x, 1.22, event.y)
          this.light.color.copy(tint)
          this.light.intensity = brightness
        }
      }
      if (!finishing && !event.lingering && (heavy || solar || event.element === 'poison'))
        this.poolFx('ring', event.x, event.y, 0.16, 0, 0, 0, 0.32, heavy ? 1.56 : 1.09, tint)
    } else {
      // The simulation emits a hit followed by a kill on the same tick. Draw the contact only once.
      const spray = direct && (event.weapon === 'shotgun' || event.weapon === 'sunjaw' || event.weapon === 'blunderbuss' || event.weapon === 'saltshot' ||
        event.weapon === 'cindermaw')
      const strength =
        (spray ? 0.51 : 1) *
        (event.zone === 'head' ? 1.1 : 0.88) *
        (profile?.impulse ?? (heavy ? 1.32 : 1))
      const angle = Math.atan2(event.dx, event.dy)
      if (!elemental && direct && event.weapon !== 'enemy') {
        const strike = STRIKES[event.weapon]
        const size = strike.size * (living ? .72 * strike.flesh : 1) * (event.zone === 'head' ? 1.15 : 1)
        // A volley lands as one blow: the first pellets carry the accent.
        if (size > 0 && ((!spray && event.weapon !== 'censer') || this.strikes < 4)) {
          this.strikes++
          if (strike.glint === 'ember' || strike.glint === 'viper' || strike.glint === 'prism' || strike.glint === 'shard')
            this.flare.muzzle(strike.glint, event.x, event.y, event.z, event.dx, event.dy, size, size * 1.25, strike.life, strike.hue, 0.6)
          else this.flare.spot(strike.glint, event.x, event.y, event.z, size, strike.life, strike.hue, 0.6)
        }
      }
      if (elemental) {
        if (!spray || this.strikes++ < 4) this.chargedHit(event, strength, current)
      } else if (!chain) this.poolFx(
        'contact',
        event.x,
        event.y,
        event.z,
        event.dx,
        event.dy,
        cut ? 1 : 0,
        0.158,
        strength,
        tint,
        false,
        angle,
      ).soft = this.effects.blood > 0 && (living || event.element === 'physical')
      if (ballistic && event.zone === 'head') {
        this.poolFx('headshot', event.x, event.y, event.z + 0.17, 0, 0, 0, 0.24, 0.44, GOLD)
      }
      if (event.exitX !== undefined && event.exitY !== undefined && event.exitZ !== undefined) {
        this.poolFx(
          'perforation',
          event.x,
          event.y,
          event.z,
          event.exitX - event.x,
          event.exitY - event.y,
          event.exitZ - event.z,
          0.12,
          profile?.width ?? 0.04,
          tint,
        )
      }
      const rigged = !!event.denizen || !!event.bug || (creature ? this.creatures.hit(event) : event.hunter && this.hunter.hit(event, this.effects.blood))
      if (!rigged) {
        if (weaverEvent(event)) this.weavers.hit(event)
        else if (event.practiceDummy) this.foes.hit(event)
      }
      const enemy = event.targetId === undefined ? undefined : sim.enemies[event.targetId]
      if (!rigged && event.spiderLeg === undefined && enemy?.active && enemy.generation === event.targetGeneration &&
          (enemy.practiceDummy || isWeaver(enemy)) && (ballistic || cut)) {
        const mark = this.marks[this.nextMark]
        this.nextMark = (this.nextMark + 1) % this.marks.length
        mark.enemy = enemy.id
        mark.generation = enemy.generation
        const facing = Math.atan2(sim.player.x - enemy.x, sim.player.y - enemy.y)
        const surface = Math.atan2(event.x - enemy.x, event.y - enemy.y)
        mark.angle = surface - facing
        mark.slope = 0
        // Keep a local point, not the current screen location. The limb can move for several seconds.
        const side = Math.sin(mark.angle)
        const sign = Math.abs(side) > 0.12 ? Math.sign(side) : this.facingRight ? 1 : -1
        const normal = Math.cos(mark.angle)
        // Vary marks in body space without consuming the combat RNG or spawning decal objects.
        const variation = ((sim.tick * 31 + this.nextMark * 17) % 29) / 28 - 0.5
        switch (event.zone) {
          case 'head':
            mark.local.set(side * 0.28, 1.65, normal * 0.29)
            break
          case 'leg':
            mark.local.set(sign * 0.2, 0.42, normal * 0.17)
            break
          case 'arm':
            mark.local.set(sign * 0.46, 1.2, normal * 0.14)
            break
          default:
            const spread = event.weapon === 'smg' ? 0.26 : event.weapon === 'shotgun' ? 0.32 : 0.09
            mark.local.set(side * 0.34 + (ballistic ? spread * variation : 0), 1.18 + (ballistic ? 0.16 * variation : 0), normal * 0.29)
        }
        if (cut) {
          const slant = (event.eccentricity || sign * 0.48) * (event.source === 'launch' ? -1 : 1)
          mark.slope = slant + variation * 0.46
          mark.local.y += 0.18 * variation
          if (event.zone === 'core') mark.local.x += variation * 0.22
        }
        mark.cut = cut
        mark.deep =
          cut &&
          (enemy.health <= enemy.maxHealth * 0.54 ||
            enemy.kind === 'brute' ||
            enemy.kind === 'boss' ||
            enemy.kind === 'ram')
        const hole = event.weapon === 'harpoon' ? 0.21 : event.weapon === 'viper' ? 0.082 : event.weapon === 'machineGun' ? 0.19 : event.weapon === 'rifle' ? 0.155 : event.weapon === 'nailer' ? 0.07 :
          event.weapon === 'smg' ? 0.094 : event.weapon === 'shotgun' ? 0.122 : 0.133
        mark.scale = (ballistic ? hole * widening(event) : mark.deep ? 0.26 : 0.175) * Math.min(1.25, foeSize(enemy))
        mark.life = ballistic ? 4.8 : mark.deep ? 9 : 2.4
        // Entry and exit are different points on the same moving body.
        if (ballistic && event.exitX !== undefined && event.exitY !== undefined) {
          const exit = this.marks[this.nextMark]
          this.nextMark = (this.nextMark + 1) % this.marks.length
          exit.enemy = enemy.id
          exit.generation = enemy.generation
          exit.angle = Math.atan2(event.exitX - enemy.x, event.exitY - enemy.y) - facing
          exit.local.copy(mark.local)
          exit.local.z = Math.cos(exit.angle) * (event.zone === 'arm' || event.zone === 'leg' ? 0.16 : 0.29)
          if (event.zone === 'core' || event.zone === 'head') exit.local.x = Math.sin(exit.angle) * 0.28
          exit.scale = mark.scale * widening(event, true) / widening(event)
          exit.slope = 0
          exit.cut = false
          exit.deep = false
          exit.blood = living
          exit.life = mark.life
        }
        mark.blood = living
      }
    }

    // A conducted arc or delayed collapse owns a reaction, never another impact.
    if (arc || event.lingering) return
    const fluid = event.bug ? FLY_ICHOR : event.denizen === 'scarab' ? SHEETS.ichor : FLESH
    if (this.effects.blood > 0) {
      const tone = event.bug || event.denizen === 'scarab' ? fluid : this.sap(event.enemyKind, body, event.hunter)
      if (tone) {
        // Only a recorded round or exit gives us a wound channel. Bare
        // contacts carry the impulse direction, even with a gun equipped.
        const round = !killed && living && direct && !event.edge && event.element === 'physical' &&
          (event.round !== undefined || event.exitX !== undefined) && isBullet(event.weapon)
        const drops = round ? (body && SPECIES[body].inside === 'ichor' ? SHEETS.ichor : fluid) : undefined
        this.bleed(event, sim, tone, killed, drops, creature)
        if (!killed && direct && (event.weapon === 'shotgun' || event.weapon === 'harpoon' || event.weapon === 'katana' || event.weapon === 'censer'))
          this.smear(event, event.weapon === 'katana' ? 0.3 : 0.7)
        if (round) return
      }
    }
    if (event.element !== 'physical') {
      // A chain already owns the channel from its source to this target.
      // Neither its contact nor the kill notification should cast it again.
      if (!chain && !elemental) this.burst(event, killed ? 7 : 4, tint, heavy ? 6 : 3.6, false, 2.5)
    } else if (living) {
      // A lethal contact also emits a kill. Keep sparks off the entry
      // and leave the shared budget for the wound and exit on soft tissue.
      if (!killed && !this.effects.blood) this.burst(event, ballistic ? 2 : 3, tint, 3.1, false, 2.7)
    } else {
      this.burst(event, killed ? 8 : 5, STONE, 5, false, 2.35)
      if (!killed) {
        this.poolFx('smoke', event.x, event.y, event.z, 0, 0, 0.27, 0.29, 0.2, SMOKE)
      }
    }

    if (!killed && event.exitX !== undefined && event.exitY !== undefined && event.exitZ !== undefined) {
      if (living && this.effects.blood > 0) {
        this.burst(event, (creature ? 3 : 9) * this.effects.blood, body && SPECIES[body].inside === 'ichor' ? SHEETS.ichor : fluid, 6.5, true, 0.9, event.exitX, event.exitY, event.exitZ)
      } else if (!living) {
        this.burst(event, 3, STONE, 3, false, 1.15, event.exitX, event.exitY, event.exitZ)
      }
    }

    if (creature && killed && living && this.effects.blood > 0 && Math.hypot(event.x - sim.player.x, event.y - sim.player.y) < 1.9)
      this.bloodSpots = Math.min(3, this.bloodSpots + 1)
    if (!living || creature || this.effects.blood <= 0) return
    const droplets = (killed ? (heavy ? 26 : 17) : heavy ? 7 : 5) * this.effects.blood
    // A round's kill notification is centred on the falling body. Its
    // residual splash should settle there, never fire a fresh forward jet.
    const residue = killed && direct && event.round && event.element === 'physical' && event.weapon !== 'enemy' &&
      isBullet(event.weapon) ? (.64 + WOUNDS[event.weapon].entry * 1.21) * momentum(event) : 0
    this.burst(
      event,
      droplets,
      fluid,
      residue || (profile?.impulse ?? (heavy ? 1.57 : 1)) * 4.7,
      true,
      residue || event.powerId === 'meteor'
        ? TAU
        : heavy
          ? 2.3
          : ballistic
            ? event.weapon === 'rifle' || event.weapon === 'harpoon'
              ? 0.42
              : event.weapon === 'machineGun'
                ? 1.12
                : 0.89
            : 1.65,
    )
    if (killed && (event.zone === 'head' || heavy || cut)) {
      const count = Math.ceil(this.effects.blood * (heavy ? 7 : 4))
      for (let i = 0; i < count; i++) {
        const side = Math.random() * 4 - 2
        this.poolFx(
          'debris',
          event.x,
          event.y,
          event.z,
          event.dx * 4 + event.dy * side,
          event.dy * 4 - event.dx * side,
          Math.random() * 4,
          3.8,
          0.05 + Math.random() * 0.075,
          fluid !== FLESH ? fluid : i % 2 ? FLESH : GIB,
          true,
        )
      }
    }
    if (!killed) return
    if (heavy || cut) {
      const tint = fluid !== FLESH ? fluid : event.zone === 'head' ? BONE : GIB
      this.poolFx('debris', event.x, event.y, event.z, event.dx * 4.5, event.dy * 4.5, 3.2, 5, 0.13, tint, true)
    }
    if (Math.hypot(event.x - sim.player.x, event.y - sim.player.y) < 1.9) {
      this.bloodSpots = Math.min(3, this.bloodSpots + 1)
    }
  }

  /**
   * What a wound does. A round that stops inside spits back at the shooter; one that
   * goes through throws a sheet out of the far side and paints the ground behind.
   * A blade carries the blood along its stroke.
   */
  private splitJet(x: number, z: number, height: number, dx: number, dz: number, lift: number, pressure: number, color: THREE.Color) {
    if (this.gore.budget < 2 || this.effects.blood <= 0) return
    const l = Math.hypot(dx,dz)
    if (l < .05) { dx = 1; dz = 0 }
    else { dx /= l; dz /= l }
    const scale = Math.sqrt(this.effects.blood) * pressure
    for (const sign of [-1, 1]) {
      const side = sign * (.14 + .25 * pressure)
      this.gore.fan(x, z, Math.max(.07,height), dx - dz*side, dz + dx*side,
        .42 + lift * .78 + sign * .14, .29 * scale, (1.35 + sign * .24) * scale, .18 + .1 * scale, color)
    }
  }

  /** Keep loose beads in the same cone as the jet, even when only two
   * survive the mobile budget. The narrowest rounds shed smaller beads.
   * Bound the fastest drop by the flight time of the highest one. */
  private beads(
    x: number, y: number, z: number, dx: number, dy: number, rise: number, width: number,
    reach: number, count: number, fluid: THREE.Color, wall?: number,
  ) {
    if (this.tickBudget <= 0 || reach <= .015 || (wall !== undefined && wall < .08)) return
    const amount = Math.min(this.tickBudget, Math.max(1, Math.round(count * this.effects.blood * this.effects.density)))
    this.tickBudget -= amount
    const spread = Math.min(.95, .19 + .51 * width)
    z = Math.max(.05, z)
    let radius = Math.min(.158, .068 + .071 * width) * Math.sqrt(this.effects.blood)
    const lift = Math.min(3.9, Math.max(.45, .89 + .71 * reach + .86 * rise))
    let speed = Math.min(8.6, .68 + 2.67 * reach)
    if (wall !== undefined) {
      // Leave room for the expanding stain. Keep speed below the threshold
      // for a secondary bounce. No extra ray per bead.
      const air = (lift + Math.sqrt(lift * lift + 2 * DROP_GRAVITY * Math.max(0, z - DROP_FLOOR))) / DROP_GRAVITY
      speed = Math.min(speed, .55 * wall / air, 3.45)
      radius = Math.min(radius, wall * .1)
    }
    const inverse = 1 / (Math.sqrt(dx * dx + dy * dy) || 1)
    for (let i = 0; i < amount; i++) {
      const lean = (2 * (i + Math.random()) / amount - 1) * spread
      const pace = .39 + .61 * Math.random()
      const push = speed * pace * inverse / Math.sqrt(1 + lean * lean)
      // Fine, bright spray leads. Heavier, darker beads land nearer the body.
      const size = radius * (.58 + .53 * Math.random()) * (1.22 - .57 * pace)
      const bead = this.poolFx('spark', x, y, z, (dx - dy * lean) * push, (dy + dx * lean) * push,
        lift * (.19 + .81 * Math.random()), 1.6, size, fluid, true)
      bead.color.multiplyScalar(.41 + .61 * pace)
    }
  }

  private bleed(event: CombatEvent, sim: CombatSim, tone: THREE.Color, killed: boolean, drops?: THREE.Color, creature = false) {
    const trace = fluidTrace(event)
    const severity = intensity(event)
    const strength = Math.sqrt(this.effects.blood) * severity * momentum(event) * cavityScale(event)
    const weapon = directWeapon(event)
    const direct = !!weapon
    const wound = weapon ? WOUNDS[weapon] : undefined
    let { dx, dy } = event
    if (!dx && !dy) {
      const a = Math.random() * TAU
      dx = Math.cos(a)
      dy = Math.sin(a)
    }
    const crown = killed && direct ? crownLoss(event) : 0
    const physical = event.element === 'physical'
    const fractured = physical && (crown || (event.grouping ?? 0) >= 3 || (event.round === 'dumdum' && event.exitX !== undefined))
    const pellet = direct && (event.weapon === 'shotgun' || event.weapon === 'sunjaw' || event.weapon === 'blunderbuss' || event.weapon === 'saltshot' ||
      event.weapon === 'cindermaw')
    const close = pellet && (event.pelletTravel ?? Infinity) < (event.weapon === 'shotgun' ? 3.6 : 2.8)
    const shorn = killed && (event.powerId === 'meteor' || event.powerId === 'twinfall' || event.edge === 'sweep' || event.edge === 'saw' ||
      (direct && (event.weapon === 'rocket' || close || (event.weapon === 'katana' && event.bladeCut !== 'stab'))))
    const shot = direct && isBullet(event.weapon)
    const scatter = shot ? (event.scatter ?? 0) : 0
    // Rigged denizens and finisher contacts have already been projected
    // onto posed skin. Only generic contacts need a zone height correction.
    const posed = !!event.denizen || !!(event.section && (event.breed || event.guise)) || (!!sim.finale && event.source === sim.finale.rite.source)
    const offset = posed ? 0 : .085 * scatter
    const height = crown && !posed ? 1.46 + Math.max(0,event.z - .7) : (event.exitZ ?? event.z) + offset
    const bx = event.exitX ?? event.x + dx * (crown ? event.defeatedRadius ?? .3 : 0)
    const by = event.exitY ?? event.y + dy * (crown ? event.defeatedRadius ?? .3 : 0)

    // One trajectory owns the exit jet, its cover test and the stain below it.
    // Use the same signed scatter as the marks on the rig. The round's actual
    // path and the positions used by the simulation are never changed.
    let jetX = dx, jetY = dy, jetSpan = 0, jetWidth = 0, wall: number | undefined
    if (shot && wound && event.exitX !== undefined && event.exitY !== undefined && event.exitZ !== undefined) {
      const vx = bx - event.x, vy = by - event.y
      const chord = Math.hypot(vx, vy)
      if (chord > .02) {
        const drift = (event.eccentricity ?? 0) * .19 + scatter * (pellet ? .14 : .045)
        const norm = 1 / (chord * Math.sqrt(1 + drift * drift))
        jetX = (vx - vy * drift) * norm
        jetY = (vy + vx * drift) * norm
        const mass = Math.min(1, chord * 1.35) * Math.min(1.3, .72 + event.power * .008)
        const opening = strength * Math.sqrt(widening(event, true))
        jetSpan = wound.exit * opening * mass * (event.responseVariant === undefined ? 1 : .65 + .35*trace.speed)
        // At extreme ranks the fan still widens and grows, but its cover
        // query stays local (under 6.5 m even with maximum blood settings).
        if (jetSpan > 3.2) jetSpan = 3.2 + (jetSpan - 3.2) / (1 + jetSpan - 3.2)
        jetWidth = wound.width * opening * (event.responseVariant === undefined ? 1 : .81 + .19*trace.spread)
      }
    }
    if (fractured || shorn || event.exitX !== undefined) {
      if (this.surfaceBudget > 0 && this.stainCover) {
        this.surfaceBudget--
        const reach = jetSpan ? .35 + 1.45 * jetSpan : (shorn ? 3.2 : 1.8) * strength
        wall = this.stainCover(bx, by, height, jetX, jetY, reach, tone)
        if (physical && !killed && jetSpan) {
          const other = plumeContact(sim.enemies, event.targetId, bx, by, height, jetX, jetY, wall ?? reach)
          if (other) this.creatures.spatter(other, jetX, jetY, height - other.z,
            (bx - other.x)*jetY - (by - other.y)*jetX)
        }
      }
      if ((fractured || shorn) && this.tickBudget > 0 && event.element !== 'ice') {
        const count = Math.min(this.tickBudget, Math.ceil((crown ? 4 : shorn ? 3 : 1) * strength * this.effects.density))
        this.tickBudget -= count
        for (let i=0; i<count; i++) {
          const side = (Math.random() - .5) * (shorn ? 4 : 1.8)
          const v = (1.3 + Math.random() * 2.4) * strength
          this.poolFx('debris', bx, by, height, dx*v - dy*side, dy*v + dx*side, .6 + Math.random()*2.2,
            1.8 + Math.random(), (.028 + .043*Math.random()) * strength, i%2 ? tone : GIB, true).soft = true
        }
      }
    }
    // A kill event is centred at the feet. Its companion hit already emitted the
    // entry and exit, so only the additional damage at the far side belongs here.
    if (killed && event.round) {
      if (crown) this.splitJet(bx,by,height,dx,dy,.21,.56 + crown,tone)
      this.gore.lay('splat',bx,by,dx,dy,.67*strength,.87*strength*trace.run,10,tone,.25)
      return
    }
    if (event.edge && event.edge !== 'hook') {
      // Steel on its way round: the blood leaves with the edge, low and long.
      const reap = event.edge === 'sweep' || event.edge === 'saw'
      const low = event.edge === 'ring' || event.edge === 'saw'
      const length = (reap ? 2.1 : 1.05) * strength * (killed ? 1.3 : 0.9) * trace.run
      const width = (reap ? 1.05 : 0.6) * strength * (.72 + .28 * trace.spread)
      this.gore.fan(event.x + dx * 0.15, event.y + dy * 0.15, event.z, dx, dy,
        low ? .08 : (reap ? .18 : .3) * trace.lift, width, length, reap ? 0.36 : 0.26, tone)
      if (reap || killed || Math.random() < 0.3)
        this.gore.lay('fan', event.x + dx * 0.5, event.y + dy * 0.5, dx, dy, width * 1.3, length * 1.25, 10, tone, 0.12)
      if (!killed && !low) this.flare.spot('star', event.x, event.y, event.z, reap ? 0.67 : 0.44, 0.07, STEEL, 0.48)
      return
    }
    if (event.powerId === 'meteor' || event.powerId === 'twinfall' || weapon === 'rocket' || weapon === 'mortar') {
      const jets = killed ? 4 : 2
      const phase = Math.atan2(dy, dx) + Math.random() * 0.46
      for (let i=0; i<jets; i++) {
        const a = phase + i * TAU / jets
        this.gore.fan(event.x, event.y, Math.max(.18, event.z*.38), Math.cos(a), Math.sin(a),
          0.16 + Math.random()*.32, (0.6+Math.random()*.4)*strength, (killed?1.9:.96)*strength, .28, tone)
      }
      if(killed)this.gore.lay('splat',event.x,event.y,dx,dy,2.4*strength,2.9*strength,13,tone,.09)
      return
    }
    if (jetSpan) {
      // The leading edge can travel 1.34 sheet lengths. A blocked jet runs
      // down under the obstacle instead of painting a second trail behind it.
      const rise = (event.zone === 'leg' ? -.23 : event.zone === 'head' ? .31 : .12) + .18 * scatter
      const life = .18 + Math.min(.09, .035 * jetSpan)
      const reach = wall === undefined ? jetSpan * 1.22 : Math.min(jetSpan * 1.22, wall * .74)
      if (reach > .015) this.gore.fan(bx, by, height, jetX, jetY, rise,
        jetWidth * (pellet ? .9 : .61), reach, life, tone, .032)
      if (drops) this.beads(bx, by, height, jetX, jetY, rise, jetWidth, reach, creature ? 3 : 9, drops, wall)
      if (physical) {
        const delay = .1 + .03 * reach
        if (wall === undefined)
          this.gore.lay('fan', bx + jetX * .35, by + jetY * .35, jetX, jetY, jetWidth * 1.35, jetSpan * 1.3, 11, tone, delay)
        else if (wall > .04) {
          const run = Math.min(.53 * jetSpan, wall * .82)
          const foot = wall - .56 * run
          this.gore.lay('splat', bx + jetX * foot, by + jetY * foot, jetX, jetY, jetWidth * .92, run, 11, tone, delay + .12)
        }
      }
    }
    if (event.element==='electric' || event.element==='ice' || event.source==='shatter' || weapon==='flame' || event.source==='pool') {
      if(killed)this.gore.lay('pool',event.x,event.y,dx,dy,.7*strength,.97*strength,10,tone,.38)
      return
    }
    if (!wound) {
      // Match the same impulse as the body without increasing the sheet
      // budget. Rifts pull inward, geysers rise, waves skim the terrain.
      if (this.gore.budget <= 0 || (!killed && Math.random() > .34)) return
      const profile = reaction(event)
      if (profile.velocity < 0) { dx = -dx; dy = -dy }
      const reach = (killed ? 1.25 : .6) * strength * (.45 + .083 * Math.abs(profile.velocity)) * trace.speed
      const width = strength * (.36 + .16 * profile.turn) * trace.spread
      this.gore.fan(event.x, event.y, event.z, dx, dy, (.1 + .21 * profile.lift) * trace.lift,
        width, reach, .19 + .27 * profile.recovery, tone)
      if (killed) this.gore.lay(profile.velocity < 0 ? 'fan' : 'splat',
        event.x + dx * reach * .29, event.y + dy * reach * .29, dx, dy,
        width * 1.7, reach * 1.3 * trace.run, 11, tone, .12)
      return
    }
    const scale = strength * (event.zone === 'head' ? 1.12 : event.zone === 'arm' || event.zone === 'leg' ? 0.8 : 1)
    if (event.weapon === 'katana') {
      this.bloodied = Math.min(1, this.bloodied + 0.4)
      const cut = event.bladeCut
      const stab = cut === 'stab'
      const rising = event.source === 'launch' || cut === 'rising'
      const basic = !cut && event.source === 'katana'
      const low = basic && event.bladeStep === 6
      const down = event.source === 'air' || cut === 'plunge' || (basic && event.bladeStep === 7)
      // The point spits back, a spin carries fluid tangentially and a
      // crosscut takes it up over the return shoulder.
      const side = !cut && event.bladeStep ? swordSide(event.bladeStep) :
        event.eccentricity && Math.abs(event.eccentricity) > .05
          ? Math.sign(event.eccentricity) : this.facingRight ? 1 : -1
      const pull = stab ? 0 : rising ? .35 : down ? .48 : low ? 1.55 : cut === 'spin' ? 2.45 : cut === 'draw' ? 1.72 : 1.15
      const l = stab ? -1 : Math.sqrt(1 + pull * pull)
      const sx = (dx - side * pull * dy) / l, sy = (dy + side * pull * dx) / l
      const climb = rising ? 1.5 : down ? -.72 : low ? .05 : stab ? .1 : cut === 'crosscut' ? .72 : cut === 'spin' ? .03 : .24
      const length = (stab ? wound.entry : wound.exit) * scale * (cut === 'spin' ? 1.16 : down ? .62 : .9)
      const width = wound.width * scale * (stab ? .27 : low || cut === 'draw' ? .64 : 1)
      if (!killed) {
        this.gore.fan(event.x, event.y, event.z, sx, sy, climb, width, length, stab ? .16 : .27, tone)
        this.gore.lay('fan', event.x + sx * .3, event.y + sy * .3, sx, sy, width * 1.25, length * 1.15, 10, tone, down ? .06 : .13)
        return
      }
      // The hit already drew the cut. Only release the wound on the kill
      // beat, at its own height rather than the centre of the dying body.
      const z = posed ? event.z : Math.max(.08, event.z + (event.zone === 'head' ? .8 : event.zone === 'leg' ? -.35 : .2))
      if (event.zone === 'head' && !down && !stab) {
        // Spend both leading branches first, so a busy frame never drops
        // one entire side in favour of a second pulse on the other.
        for (let pulse = 0; pulse < 2; pulse++) for (let sign = -1; sign <= 1; sign += 2) {
          const u = sx * .81 - sy * sign * .586, v = sy * .81 + sx * sign * .586
          const reach = length * (sign === side ? .94 : .71)
          this.gore.fan(event.x, event.y, z, u, v, pulse ? .84 : 1.24,
            width * (pulse ? .3 : .42), reach * (pulse ? .68 : 1), pulse ? .28 : .34, tone, pulse ? .246 : .032)
          if (pulse) this.gore.lay('splat', event.x + u * reach * .72, event.y + v * reach * .72,
            u, v, .36 * scale, .6 * scale, 9, tone, .39)
        }
      } else {
        const delay = cut === 'draw' ? .19 : cut === 'crosscut' ? .11 : .04
        this.gore.fan(event.x, event.y, z, sx, sy, stab ? -.68 : climb, width * .66, length * .76, .32, tone, delay)
      }
      return
    }
    // A close, expanding cluster can kick material to either side. Keep
    // both branches at the actual impact, never at the death event’s feet.
    if (close && (event.grouping ?? 0) === 3 && Math.abs(event.eccentricity ?? 0) < .66) {
      this.splitJet(bx, by, height, dx, dy, .34, .83 * strength, tone)
    }
    // A tight follow-up reopens the existing mouth. Stray pellets kick
    // smaller, angled spits instead of painting the same footprint every time.
    const mouth = shot && physical ? Math.sqrt(widening(event) / severity) : 1
    const deflect = shot ? .23 * (event.eccentricity ?? 0) + scatter * (pellet ? .31 : .08) : 0
    const ex = -dx - dy * deflect, ey = -dy + dx * deflect
    const entry = wound.entry * scale * mouth
    const rise = .42 + .17 * scatter
    const widthIn = wound.width * .62 * scale * mouth
    this.gore.fan(event.x, event.y, event.z + offset, ex, ey, rise,
      widthIn, entry, .16 + Math.min(.1, .1 * entry), tone)
    // The full creature rig already emits its entry from the animated skin.
    if (drops && !creature) this.beads(event.x, event.y, event.z + offset, ex, ey, rise, widthIn, entry,
      event.weapon === 'shotgun' ? 7 : 5, drops)
    const through = event.exitX !== undefined && event.exitY !== undefined
    if (through && shot) return // The single chord above owns the exit.
    if (!through && (!killed || event.weapon === 'pistol' || event.weapon === 'smg' || event.weapon === 'nailer')) {
      if (Math.random() < .4)
        this.gore.lay('splat', event.x + ex * entry * .74, event.y + ey * entry * .74, ex, ey,
          .5 * scale * mouth, .62 * scale * mouth, 7, tone, .2)
      return
    }
    // Exit: the larger wound, on the side the round left by.
    const x = event.exitX ?? event.x + dx * 0.5,
      y = event.exitY ?? event.y + dy * 0.5
    const length = wound.exit * scale * (killed ? 1.12 : 0.92)
    const width = wound.width * scale * Math.sqrt(widening(event, true))
    this.gore.fan(x, y, event.exitZ ?? event.z, dx, dy, 0.1, width, length, 0.26 + length * 0.05, tone)
    this.gore.lay('fan', x + dx * 0.35, y + dy * 0.35, dx, dy, width * 1.35, length * 1.3, 11, tone, 0.1 + length * 0.03)
  }

  /**
   * The arc of the katana. Each step of the chain has its own plane, reach and
   * weight; blood already on the edge is thrown off by the next stroke.
   */
  private stroke(event: CombatEvent, heading: number) {
    const { x, y } = event
    const way = this.facingRight ? 1 : -1
    const life = THREE.MathUtils.clamp(this.bladePeriod * 0.72, 0.13, 0.22)
    const tint = this.rising ? GOLD : event.element === 'physical' ? STEEL : elementTint[event.element]
    const arc = (z: number, radius: number, thick: number, sweep: number, lean: number, color: THREE.Color, heat: number, last = life) =>
      this.flare.arc('blade', x, y, z, heading, radius, thick, sweep * way, lean, last, color, heat)
    if (event.message === 'execution') arc(0.94, 2.7, 1.5, -4.6, 0.3, GOLD, 0.8, 0.28)
    if (this.stabbing) {
      this.flare.muzzle('harpoon', x + event.dx * 0.5, y + event.dy * 0.5, 1.12, event.dx, event.dy, 0.72, 3.1, 0.16, tint, 0.8)
      return
    }
    let shedHeight = .78, shedLean = .2, shedSweep = 2.5
    if (this.flourish) {
      arc(0.94, 2.72, 1.3, 6.1, 0.1, tint, 0.8, 0.28)
      arc(0.7, 2.2, 0.8, 5.4, -0.2, this.bloodied > 0.2 ? FLESH : GOLD, 0.5, 0.32)
    } else if (event.message === 'crosscut') {
      arc(0.9, 2.3, 1, 2.6, 0.9, tint, 0.8)
      arc(0.9, 2.3, 1, -2.6, -0.9, tint, 0.8, life * 1.25)
    } else if (this.rising) {
      arc(.98, 2.36, 1.25, -2.44, -.87 * way, tint, .9, life * 1.2)
      arc(.91, 2, .6, -2.22, -.8 * way, STEEL, .4, life * 1.4)
      shedHeight = .91
      shedLean = -.8 * way
      shedSweep = -2.22
    } else {
      const step = this.bladeStep
      // The strip grows from its first vertex. The glove travels from
      // +yaw to -yaw on the forehand and from -yaw to +yaw on the return.
      const plane = swordPlane(this.plunge ? 4 : step === 5 ? 1 : step)
      const low = step === 6 && !this.plunge
      shedSweep = -2 * plane.yaw
      shedHeight = 1.09 + 2 * plane.bias - (low ? .1 : 0)
      shedLean = -plane.incline * .88 * way
      arc(shedHeight, step === 2 ? 2.24 : 2.14, low ? .83 : 1.05,
        shedSweep, shedLean, tint, step === 7 ? .84 : .75)
    }
    if (this.bloodied > 0.15 && this.effects.blood > 0) {
      // What is left on the steel flies off along the stroke.
      arc(shedHeight, 1.95, .5, shedSweep, shedLean, FLESH, .1, life * 1.35)
    }
  }

  /** Keep a wound smearing for a moment; `slides` draws the streak while the foe skids. */
  private smear(event: CombatEvent, seconds: number) {
    const id = event.targetId
    if (id === undefined) return
    const smear = (this.smears[id] ??= { generation: -1, x: 0, y: 0, time: 0 })
    if (smear.generation !== event.targetGeneration || smear.time <= 0) {
      smear.x = event.x + event.dx * 0.4
      smear.y = event.y + event.dy * 0.4
    }
    smear.generation = event.targetGeneration ?? -1
    smear.time = seconds
  }

  /** The colour a foe bleeds, or nothing for bare bone. */
  private sap(kind: EnemyKind | undefined, breed: Breed | undefined, hunter?: boolean) {
    if (breed) return SHEETS[SPECIES[breed].inside]
    if (hunter || kind === 'brute' || kind === 'ram' || kind === 'grunt' || kind === 'shooter' || !kind) return SHEETS.blood
    // The carved kinds are not dry: the light inside them runs out, dark and hot.
    return innerLight(kind, this.sapTint).multiplyScalar(0.62)
  }
  private readonly sapTint = new THREE.Color()

  /** An open wound drips for as long as it drains. */
  private drip(enemy: Enemy, sim: CombatSim) {
    if (sim.tick === this.dripTick || (sim.tick + enemy.id * 5) % 13 || this.effects.blood <= 0) return
    const tone = this.sap(enemy.kind, this.creatures.bodyOf(enemy), enemy.hunter)
    if (!tone) return
    const a = enemy.id * 2.4 + sim.tick * 0.7
    const x = enemy.x + Math.cos(a) * enemy.radius * 0.6,
      y = enemy.y + Math.sin(a) * enemy.radius * 0.6
    const size = (0.26 + Math.min(0.3, (enemy.wound ?? 0) / Math.max(1, enemy.maxHealth))) * Math.sqrt(this.effects.blood)
    this.gore.lay('splat', x, y, Math.cos(a), Math.sin(a), size, size * 1.2, 6, tone, 0.16)
    this.poolFx('spark', x, y, enemy.z + 0.85 * foeSize(enemy), Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.6, 0.5, 0.05, tone, true)
  }
  /** The tick already drawn, so a fast screen does not drip twice for it. */
  private dripTick = -1

  private slides(enemy: Enemy, dt: number) {
    const smear = this.smears[enemy.id]
    if (!smear || smear.time <= 0 || smear.generation !== enemy.generation) return
    smear.time -= dt
    const dx = enemy.x - smear.x,
      dy = enemy.y - smear.y
    const span = Math.hypot(dx, dy)
    const pushed = Math.hypot(enemy.knockX, enemy.knockY)
    if (pushed < 1.4) {
      smear.time = 0
      return
    }
    if (span < 0.3 || enemy.z > 0.25) return
    const tone = this.sap(enemy.kind, this.creatures.bodyOf(enemy), enemy.hunter)
    if (tone) this.gore.lay('skid', (enemy.x + smear.x) / 2, (enemy.y + smear.y) / 2, dx, dy, 0.52 * Math.min(1.5, foeSize(enemy)) * Math.sqrt(this.effects.blood), span * 1.34, 9, tone)
    smear.x = enemy.x
    smear.y = enemy.y
  }

  private power(event: CombatEvent) {
    if (event.imprint && event.weapon !== 'enemy') {
      this.strokes.strike(event, event.imprint, event.weapon)
      return
    }
    const radius = Math.max(0.8, event.power)
    const cast = event.powerPhase === 'cast'
    if (event.powerId && isFieldArm(event.powerId)) {
      const {x,y,z,dx,dy,powerId:id} = event
      if (cast) {
        if (id === 'knifeflight' || id === 'ghostbow')
          this.flare.muzzle('star',x,y,z,dx,dy,.59,.78,.11,id==='ghostbow' ? AURA : RIMED,.42)
        return
      }
      if (id==='stonehail' || id==='fusepot') {
        const heat = id==='fusepot'
        const shade = heat ? SUN : STONE
        this.poolFx('front',x,y,.11,0,0,0,.27,radius,shade)
        this.poolFx('smoke',x,y,.33,0,0,1.2,.43,.54*radius,SMOKE)
        if (heat) this.poolFx('flare',x,y,.48,0,0,.13,.22,radius,HOT_CORE)
        const count = this.effects.density < .8 ? 5 : 8
        for (let i=0;i<count;i++) {
          const a=i*TAU/count, speed=(i%2 ? 2 : 3.5)*radius
          this.poolFx(heat ? 'spark' : 'debris',x,y,.32,Math.cos(a)*speed,Math.sin(a)*speed,
            1.8+i%4,.28,.075+.022*(i%3),i%2 ? shade : STRAW)
        }
      } else if (id==='skyaxe') {
        const span=event.halfWidth ?? 2.8
        const back=span<0 ? -span : .95
        for (let i=0;i<=9;i++) {
          const d=-back+i*(Math.abs(span)+back)/9, side=i%2 ? 1 : -1
          this.poolFx('debris',x+dx*d,y+dy*d,.19,dy*side,-dx*side,2+i%3,.38,.127,STONE)
          if (side===1) this.poolFx('flare',x+dx*d,y+dy*d,.17,0,0,.15,.19,.63,GOLD)
        }
      } else {
        this.poolFx('flare',x,y,.92,0,0,.09,.11,.31,id==='waspnest' ? VENOM : id==='ghostbow' ? AURA : WHITE)
      }
      return
    }
    if (event.powerId && isTrialPower(event.powerId)) {
      // One cast cue per footprint. All particles use existing fixed pools.
      const id = event.powerId
      const {x,y,dx,dy} = event
      const steps = this.effects.density < .8 ? 6 : 10
      const width = event.halfWidth ?? .5
      if (id === 'razorwing') {
        this.poolFx('wing-cut',x,y,cast ? 1.05 : .86,dx,dy,width,.235,radius,THORN_EDGE)
      } else if (id === 'soulfang' || id === 'redtithe') {
        const altar = id === 'redtithe'
        if (altar && cast) {
          this.poolFx('ring',x,y,.11,0,0,0,.49,radius,OXBLOOD)
          this.poolFx('flare',x,y,.54,0,0,1.7,.35,.72,GARNET)
        } else {
          // Sign stores the exact length and direction back to the caster.
          this.poolFx('drain',x,y,.87,-dx*event.power,-dy*event.power,0,.36,.25,altar ? OXBLOOD : GARNET)
          if (!altar) for (let k=-1; k<=1; k+=2) {
            this.poolFx('spark',x-.21*dy*k,y+.21*dx*k,1.64,.52*dy*k,-.52*dx*k,-4.8,.24,.13,HOT_CORE)
          }
        }
      } else if (id === 'voidloom') {
        this.poolFx('silk-link',x,y,.95,dx,dy,0,.42,event.power,WRAITH_GLOW)
      } else if (id === 'tidefork' || id === 'floodgate') {
        const jet = id === 'tidefork'
        this.poolFx(jet ? 'water-jet' : 'water-crest',x,y,jet ? .86 : .42,
          dx,dy,width,jet ? .25 : .38,radius,jet ? MORNING_TIDE : WATER)
      } else if (id === 'cindercoil') {
        // Distribute along arc length. Equal angular steps bunched the eye
        // and left the outer half looking like disconnected fireballs.
        const count = steps + 8
        for (let i=0; i<=count; i++) {
          const t = Math.sqrt(i/count), u = radius*t*Math.cos(TAU*t), v = radius*t*Math.sin(TAU*t)
          const sx = x+dx*u-dy*v, sy = y+dy*u+dx*v
          const size = width*(.61 + t*.47) + .18
          this.blaze.puff(sx,sy,.26,(dx*v+dy*u)*.31,(dy*v-dx*u)*.31,
            .9+t*1.3,1.8,size,size*1.24,.38+t*.12,i%3 ? FLAME : SUN,.81,t*.091)
        }
        this.poolFx('flare',x+dx*radius,y+dy*radius,.6,0,0,.56,.19,.59,HOT_CORE)
      } else if (id === 'bloodmill') {
        this.poolFx('saw-rim',x,y,.38,dx,dy,width,.42,radius,OXBLOOD)
      } else if (id === 'nightveil') {
        this.poolFx('ring',x,y,.12,0,0,0,.51,radius*.5,WRAITH_GLOW)
        this.poolFx('aura',x,y,.16,0,0,0,.33,radius,WRAITH_GLOW)
        for (let i=0; i<steps; i++) {
          const u = radius*Math.cos(TAU*i/steps), v = radius*Math.sin(TAU*i/steps)
          this.poolFx('spark',x+u,y+v,.2,-u*2.7-v,v*-2.7+u,2.1+i%3,.36,.095,i%3 ? WRAITH_GLOW : WHITE)
        }
      } else if (id === 'blightpool') {
        this.poolFx('aura',x,y,.1,0,0,0,.57,radius,VENOM)
        const angle = Math.random()*TAU, u = Math.cos(angle), v = Math.sin(angle)
        this.poolFx('smoke',x+.19*u,y+.19*v,.21,.56*u,.56*v,.89,.52,radius*.68,PLAGUE)
        this.poolFx('spark',x,y,.13,-2.8*u,-2.8*v,2.4,.39,.13,ICHOR)
      } else if (id === 'voltlance' || id === 'thunderhead') {
        const lance = id === 'voltlance'
        const ex = x + (lance ? dx*radius : 0), ey = y + (lance ? dy*radius : 0)
        this.poolFx('arc',ex,ey,.93,dx,dy,0,.19,radius,lance ? ROUND_ARC : STORM)
        if (lance) {
          this.flare.muzzle('prism',x,y,.93,dx,dy,width*2.7,1.3,.16,ROUND_ARC,.7)
          for (const side of [-1,1]) {
            this.poolFx('arc',ex-dy*width*side,ey+dx*width*side,.93,dx,dy,0,.11,radius,LIGHTNING)
          }
        } else {
          this.poolFx('ring',x,y,.13,0,0,0,.28,.84,STORM)
          this.poolFx('flare',x,y,.9,0,0,.5,.21,1.14,LIGHTNING)
        }
      } else if (id === 'thornshot') {
        const centre = Math.atan2(dy,dx)
        for (let i=0;i<=steps;i++) {
          const a = centre + width*(2*i/steps-1)
          this.poolFx('spark',x,y,.93,Math.cos(a)*radius*5,Math.sin(a)*radius*5,.3,.2,.11,i%2 ? ICHOR : PLAGUE)
        }
      } else if (id === 'glacialrift') {
        for (let i=0;i<=steps;i++) {
          const offset = radius*(2*i/steps-1)
          const bx = x-dy*offset, by = y+dx*offset
          this.poolFx('debris',bx,by,.15,dx*.32,dy*.32,3.8+.7*Math.sin(3*i),.6,.27*width,i%2 ? FROSTBITE : WATER)
          this.poolFx('afterglow',bx,by,.2,0,0,.5,.37,width*1.1,BLUE)
        }
      } else if (id === 'gravechoir') {
        this.poolFx('ring',x,y,.11,0,0,1.8,.51,.83,CHOIR)
        this.poolFx('flare',x,y,.76,0,0,1.2,.24,.63,OXBLOOD)
      } else if (id === 'hailwheel' || id === 'briarwell') {
        const inward = id === 'briarwell'
        const tint = inward ? ICHOR : FROSTBITE
        this.poolFx('ring',x,y,.14,0,0,0,.36,radius,tint)
        for (let i=0;i<steps;i++) {
          const u = Math.cos(TAU*i/steps)*radius, v = Math.sin(TAU*i/steps)*radius
          if (inward) this.poolFx('afterglow',x+u,y+v,.2,-u*3,-v*3,1,.32,.27,VENOM)
          else this.poolFx('debris',x,y,.43,3*u,3*v,1.91,.36,.15,i%2 ? WATER : BLUE)
        }
      } else {
        const pillar = id === 'firefault', twin = id === 'twinfall'
        this.poolFx('ring',x,y,.13,0,0,0,.32,radius,twin ? HOT_CORE : METEOR)
        if (twin) this.chips(x,y,6,radius*.7,3.7,STONE)
        if (!pillar && !twin) this.flare.muzzle('ember',x,y,.71,dx,dy,radius,1.23,.23,SUN,.74)
        for (let i=0;i<(pillar ? 4 : steps);i++) {
          const a = 2.4*i, d = radius * (pillar ? .46 : .83)
          const u = Math.cos(a)*d, v = Math.sin(a)*d
          this.blaze.puff(x+.42*u,y+.42*v,.17,u,v,pillar ? 5.2 : 2.46,.83,.4,.55,.72,i%2 ? FLAME : SUN,.84)
        }
      }
      return
    }
    // The active skill uses the resolved origin, bearing and targets from the
    // press. The renderer never seeks a second target or allocates a new mesh.
    if (event.source === 'emberfan') {
      const centre = Math.atan2(event.dy, event.dx), half = event.halfWidth ?? .7
      const jets = this.effects.density < .8 ? 7 : 11
      for (let i = 0; i < jets; i++) {
        const a = centre + half * (2 * i / (jets - 1) - 1)
        const dx = Math.cos(a), dy = Math.sin(a)
        const reach = radius * (.86 + .14 * Math.sin(i * 3.8))
        this.blaze.puff(event.x + dx * .43, event.y + dy * .43, .73,
          dx * reach * 3, dy * reach * 3, .56, 1.4, .33, .71, .72, i % 2 ? FLAME : SUN, .9)
        this.poolFx('spark', event.x, event.y, .88, dx * radius * 4, dy * radius * 4, 1.3, .25, .085, HOT_CORE)
        this.poolFx('afterglow', event.x + dx * reach, event.y + dy * reach, .17,
          0, 0, 0, .35, .59, FLAME, false, Math.PI / 2 - a)
      }
      this.shine(event.x + 1.6 * event.dx, event.y + 1.6 * event.dy, SUN, 35)
      return
    }
    if (event.source === 'rimegate') {
      const shards = this.effects.density < .8 ? 10 : 16
      for (let i = 0; i < shards; i++) {
        const a = i * TAU / shards, dx = Math.cos(a), dy = Math.sin(a)
        this.poolFx('ice-gate', event.x + radius * dx, event.y + radius * dy, .04,
          dx, dy, 0, .55 + .09 * (i % 3), i % 2 ? .72 : 1.15, WATER, false, a)
      }
      this.poolFx('ring', event.x, event.y, .11, 0, 0, 0, .42, radius, RIME)
      return
    }
    if (event.source === 'boltstep') {
      const { x, y, dx, dy } = event
      for (const side of [-1, 1]) {
        const offset = (event.halfWidth ?? .7) * side
        this.poolFx('arc', x - dy * offset, y + dx * offset, .38, dx, dy, 0, .25, radius, LIGHTNING)
      }
      for (let i = 0; i <= 8; i++) {
        const length = i * radius / 8
        this.poolFx('afterglow', x - dx * length, y - dy * length, .66,
          0, 0, 0, .34 - i * .02, .45, i % 2 ? LIGHTNING : WHITE)
      }
      this.poolFx('flare', x, y, .63, 0, 0, 0, .28, 1.2, LIGHTNING)
      return
    }
    if (event.source === 'witchfire') {
      for (const { x, y } of event.drains ?? []) {
        this.poolFx('drain', x, y, .74, event.x - x, event.y - y, 0, .48, .24, OXBLOOD)
      }
      this.poolFx('ring', event.x, event.y, .14, 0, 0, 0, .54, 1.1, OXBLOOD)
      return
    }
    if (event.source === 'starfall') {
      this.poolFx('zenith', event.x, event.y, .08, 0, 0, 0, .39, radius, GOLD)
      this.poolFx('ring', event.x, event.y, .12, 0, 0, 0, .4, radius, HOT_CORE)
      this.burst(event, 11, GOLD, 5.2)
      this.shine(event.x, event.y, GOLD, 44)
      return
    }
    if (event.source === 'earthdrum') {
      const { x, y } = event
      this.poolFx('ring', x, y, .13, 0, 0, 0, .28, radius, RED)
      this.poolFx('ring', x, y, .21, 0, 0, 0, .38, radius * .85, GOLD)
      this.chips(x, y, 7, .36, 3.4, STONE)
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7, r = radius * .7
        this.poolFx('smoke', x + r*Math.cos(a), y + r*Math.sin(a), .04,
          Math.cos(a)*2, Math.sin(a)*2, .92, .36, .34, STONE)
      }
      this.shine(x, y, RED, 23)
      return
    }
    if (event.source === 'nightglass') {
      const { x, y } = event
      if (cast) {
        this.poolFx('moonfall', x, y, .08, 0, 0, 0, event.dy, radius, MOON_RIM, false, event.dx * 2.4)
      } else {
        this.poolFx('ring', x, y, .11, 0, 0, 0, .24, radius, MOON_RIM)
        this.burst(event, 5, MOON_RIM, 3.8)
        this.shine(x, y, MOON_RIM, 16)
      }
      return
    }
    if (event.source === 'greenward') {
      const { x, y } = event
      this.poolFx('ring', x, y, .49, 0, 0, 0, .33, radius, SPRING_LEAF)
      if (!cast) this.burst(event, radius > 1 ? 9 : 4, AURA, 2.4)
      return
    }
    if (event.source === 'windboot') {
      const angle = Math.atan2(event.dy, event.dx)
      for (const side of [-.9, .9]) {
        const a = angle + side
        this.poolFx('afterglow', event.x, event.y, .16, -Math.cos(a)*2, -Math.sin(a)*2,
          .5, .28, .42, BLUE, false, -a)
      }
      return
    }
    if (event.source === 'luckycoin' || event.source === 'ironheart') {
      const coin = event.source === 'luckycoin'
      this.poolFx('ring',event.x,event.y,.74,0,0,0,.26,.56,coin ? GOLD : RED)
      if (coin) this.burst(event, 4, GOLD, 2.3)
      return
    }
    if (event.source === 'flareguard') {
      this.poolFx('ring', event.x, event.y, 0.65, 0, 0, 0, 0.24, radius, HOT_CORE)
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20,
          v = radius * (i % 2 ? 3 : 4)
        this.poolFx(
          'afterglow',
          event.x,
          event.y,
          0.68,
          Math.cos(a) * v,
          Math.sin(a) * v,
          0.08,
          0.23,
          0.26,
          i % 2 ? GOLD : WHITE,
        )
      }
      return
    }
    if (event.source === 'backtrace') {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12
        this.poolFx(
          'afterglow',
          event.x + event.dx * t,
          event.y + event.dy * t,
          0.42 + 0.48 * Math.sin(Math.PI * t),
          0,
          0,
          0.6,
          0.18 + t * 0.16,
          0.41,
          i % 3 ? WATER : WHITE,
        )
      }
      this.poolFx('ring', event.x + event.dx, event.y + event.dy, 0.11, 0, 0, 0, 0.38, 0.96, WATER)
      return
    }
    if (event.source === 'tuningfork') {
      this.chips(event.x, event.y, 9, 0.72, 3.8, STONE)
      for (let i = 0; i < 3; i++)
        this.poolFx(
          'ring',
          event.x,
          event.y,
          0.09 + 0.13 * i,
          0,
          0,
          0.1,
          0.3 + i * 0.12,
          radius * (1 - 0.12 * i),
          i === 1 ? WHITE : LIGHTNING,
        )
      return
    }
    if (event.source === 'runeshell') {
      // Draw the six tips inward as a single guard crystal closes.
      for (let i=0; i<6; i++) {
        const a = i * TAU / 6, x = Math.cos(a)*radius, y = Math.sin(a)*radius
        this.poolFx('afterglow', event.x+x, event.y+y, .35, -x*3, -y*3, 1.6, .32, .24, i%2 ? WHITE : WATER)
      }
      this.poolFx('ring',event.x,event.y,.72,0,0,.2,.39,radius,WATER)
      return
    }
    if (event.source === 'galeheart') {
      this.poolFx('ring',event.x,event.y,.13,0,0,.22,.33,radius,SUN)
      for (let i=0; i<12; i++) {
        const a = i*TAU/12, v = radius*(i%2 ? 3.4 : 2.3)
        this.poolFx('afterglow',event.x,event.y,.3,Math.cos(a)*v,Math.sin(a)*v,.8,.31,.3,i%2 ? GOLD : HOT_CORE)
      }
      return
    }
    if (event.source === 'wildspark') {
      for (let i=0; i<7; i++) {
        const a = TAU*i/7
        this.poolFx('afterglow',event.x,event.y,.31,Math.cos(a)*1.5,Math.sin(a)*1.5,3+i%3,.34,.23,i%2 ? HOT_CORE : GOLD)
      }
      return
    }
    if (event.source === 'crossbrand' || event.source === 'edgewatch') {
      const brand = event.source === 'crossbrand'
      for (let i=0; i<4; i++) {
        const x = (i&1 ? 1 : -1)*.52, y = (i&2 ? 1 : -1)*(brand ? .52 : .18)
        this.poolFx('afterglow',event.x+x,event.y+y,.93,-x*5,-y*5,0,.22,.24,brand ? SANDS : GOLD)
      }
      this.poolFx('ring',event.x,event.y,.82,0,0,0,.23,.55,brand ? LIGHTNING : HOT_CORE)
      return
    }
    if (event.source === 'hourglass') {
      // Black sand runs out from under her feet and hangs in the air.
      for (let i = 0; i < 3; i++) this.poolFx('ring', event.x, event.y, 0.12 + 0.1 * i, 0, 0, 0, 0.55 + 0.16 * i, radius * (1 - 0.2 * i), SANDS)
      for (let i = 0; i < 26; i++) {
        const a = (i * TAU) / 26,
          v = radius * (1.1 + Math.random() * 0.9)
        this.poolFx('debris', event.x, event.y, 0.4, Math.cos(a) * v, Math.sin(a) * v, 0.8 + Math.random(), 1.1, 0.05 + Math.random() * 0.05, i % 3 ? FEATHER : SANDS)
      }
      return
    }
    switch (event.powerId) {
      case 'lodestar':
        if (!cast) {
          const eclipse = event.source === 'eclipse'
          this.poolFx('ring', event.x, event.y, 0.16, 0, 0, 0, 0.32, radius, eclipse ? HOT_CORE : GOLD)
          this.chips(event.x, event.y, 10, radius * 0.64, 3.7, STONE)
          if (eclipse) {
            this.poolFx('ring', event.x, event.y, 0.24, 0, 0, 0, 0.48, radius, SUN)
            for (let i = 0; i < 16; i++) {
              const angle = (TAU * i) / 16
              this.poolFx(
                'afterglow',
                event.x,
                event.y,
                0.3,
                7 * Math.cos(angle),
                7 * Math.sin(angle),
                0.44,
                0.34,
                0.3,
                GOLD,
              )
            }
          }
        }
        break
      case 'sunbee':
        if (!cast) this.poolFx('ring', event.x, event.y, 1, 0, 0, 0, 0.19, 0.5, GOLD)
        break
      case 'sandclock':
        if (cast) this.poolFx('ring', event.x, event.y, 0.08, 0, 0, 0, 0.28, 1.2, WATER)
        break
      case 'sunwheel':
      case 'bonefan':
      case 'frostchain':
      case 'scarab':
      case 'prismray': {
        const tint = event.powerId === 'sunwheel' ? GOLD : event.powerId === 'bonefan' ? STRAW :
          event.powerId === 'frostchain' ? FROSTBITE : event.powerId === 'scarab' ? VENOM : STORM
        if (cast) {
          this.flare.muzzle(event.powerId === 'prismray' ? 'prism' : 'star',
            event.x,event.y,event.z,event.dx,event.dy,.79,.96,.16,tint,.58)
        } else if (event.powerId === 'sunwheel') {
          this.flare.arc('blade',event.x,event.y,.9,Math.atan2(event.dx,event.dy),.58,.11,1.9,.13,.14,tint,.62)
        } else {
          this.poolFx('flare',event.x,event.y,.85,0,0,.1,.14,.56,tint)
        }
        break
      }
      case 'ravens':
        // Feathers, and under the beak a short spit of blood from the hit itself.
        for (let i = 0; i < (cast ? 7 : 4); i++) {
          const a = Math.random() * TAU,
            v = 0.8 + Math.random() * 1.6
          this.poolFx('debris', event.x, event.y, cast ? 1.9 : 1.1, Math.cos(a) * v + event.dx * 1.5, Math.sin(a) * v + event.dy * 1.5, 0.8 + Math.random(), 1, 0.07 + Math.random() * 0.05, FEATHER)
        }
        if (!cast) this.flare.muzzle('ember', event.x, event.y, 1.05, event.dx, event.dy, 0.7, 0.9, 0.14, RED, 0.3)
        break
      case 'hands':
        for (let i = 0; i < (cast ? 12 : 9); i++) {
          const a = i * 2.4,
            r = radius * Math.sqrt((i + 0.5) / 12)
          const x = event.x + Math.cos(a) * r,
            y = event.y + Math.sin(a) * r
          this.poolFx('debris', x, y, 0.1, Math.cos(a) * 0.8, Math.sin(a) * 0.8, 2 + Math.random() * 2.6, 0.8, 0.06 + Math.random() * 0.09, STONE)
          if (cast && i % 2) this.poolFx('smoke', x, y, 0.12, 0, 0, 0.7, 0.5, 0.42, STONE)
        }
        if (cast) this.gore.lay('splat', event.x, event.y, 1, 0, radius * 1.9, radius * 1.9, 9, EARTH)
        break
      case 'totem':
        if (cast) {
          const last = event.power > 2
          this.poolFx('ring', event.x, event.y, 0.12, 0, 0, 0, 0.4, radius, PLAGUE)
          for (let i = 0; i < (last ? 14 : 6); i++) {
            const a = (i * TAU) / (last ? 14 : 6),
              v = last ? radius * 3 : 1.6
            if (last) this.blaze.puff(event.x, event.y, 0.7, Math.cos(a) * v, Math.sin(a) * v, 1, 3.4, 0.4, radius * 0.5, 0.5, PLAGUE, 1)
            this.poolFx('debris', event.x, event.y, 0.2, Math.cos(a) * v * 1.2, Math.sin(a) * v * 1.2, 2.4, 0.8, 0.1, last ? MARROW : STONE)
          }
          break
        }
        // A gob of plague straight across, and what it leaves on the far end.
        this.flare.muzzle('viper', event.x + event.dx * 0.25, event.y + event.dy * 0.25, 1.5, event.dx, event.dy, 0.8, 1.2, 0.16, PLAGUE, 0.5)
        this.flare.muzzle('harpoon', event.x, event.y, 1.35, event.dx, event.dy, 0.34, event.power * 1.12, 0.13, PLAGUE, 0.4)
        this.blaze.puff(event.x + event.dx * event.power, event.y + event.dy * event.power, 1, event.dx * 1.5, event.dy * 1.5, 1, 3, 0.3, 0.9, 0.4, PLAGUE, 1)
        break
      case 'hexes':
        for (let i = 0; i < 11; i++) {
          const a = (i * TAU) / 11 + Math.random() * 0.3,
            v = radius * (1.6 + Math.random())
          this.blaze.puff(event.x, event.y, 0.25, Math.cos(a) * v, Math.sin(a) * v, 2 + Math.random() * 3, 3, 0.35, radius * 0.55, 0.4 + Math.random() * 0.2, FLAME, 0.8)
          this.poolFx('spark', event.x, event.y, 0.3, Math.cos(a) * v * 1.6, Math.sin(a) * v * 1.6, 3.4, 0.4, 0.07, METEOR)
        }
        this.poolFx('ring', event.x, event.y, 0.12, 0, 0, 0, 0.3, radius, METEOR)
        this.gore.lay('splat', event.x, event.y, 1, 0, radius * 1.4, radius * 1.4, 9, CHARRED)
        break
      case 'bell': {
        if (this.light.intensity < 26) {
          this.light.position.set(event.x, 2.4, event.y)
          this.light.color.copy(TIDE)
          this.light.intensity = event.dx ? 44 : 26
        }
        const n = event.dx ? 26 : 16
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n
          this.poolFx('spark', event.x, event.y, 0.25, Math.cos(a) * 13, Math.sin(a) * 13, 1, radius / 13, 0.06, i % 2 ? TIDE : WATER)
        }
        break
      }
      case 'blades':
        this.poolFx('ring', event.x, event.y, 0.14, 0, 0, 0, 0.34, radius, STEEL)
        break
      case 'scythe':
        // The air it moves lifts dust off the ground along the sweep.
        for (let i = 0; i < 7; i++) {
          const a = Math.atan2(event.dy, event.dx) + (i - 3) * 0.5
          const r = radius * (0.72 + Math.random() * 0.2)
          this.poolFx('smoke', event.x + Math.cos(a) * r, event.y + Math.sin(a) * r, 0.14, -Math.sin(a) * 1.4, Math.cos(a) * 1.4, 0.5, 0.55, 0.3, STONE)
        }
        break
      case 'pyre':
      case 'orbit':
      case 'quake': {
        const color = event.powerId === 'pyre' ? METEOR : event.powerId === 'orbit' ? WATER : GOLD
        this.poolFx('ring', event.x, event.y, 0.14, 0, 0, 0, 0.39, radius, color)
        this.poolFx('aura', event.x, event.y, 0.17, 0, 0, 0, 0.29, radius * 0.75, color)
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698
          const up = event.powerId === 'pyre' ? 5 : 2
          this.poolFx('debris', event.x, event.y, 0.2, Math.cos(a) * radius * 2, Math.sin(a) * radius * 2, up, 0.35, 0.1, color)
        }
        break
      }
      case 'nova':
      case 'rift': {
        const color = event.powerId === 'nova' ? WATER : LIGHTNING
        this.poolFx('ring', event.x, event.y, 0.16, 0, 0, 0, 0.58, radius, color)
        for (let i = 0; i < 16; i++) {
          const a = (i / 8) * Math.PI
          this.poolFx(
            'debris',
            event.x + Math.cos(a) * radius,
            event.y + Math.sin(a) * radius,
            0.25,
            -Math.cos(a) * 4,
            -Math.sin(a) * 4,
            3,
            0.78,
            0.22,
            color,
          )
        }
        break
      }
      case 'aura':
        this.poolFx('aura', event.x, event.y, 0.16, 0, 0, 0, 0.68, radius, AURA)
        this.burst(event, 10, AURA, radius)
        break
      case 'meteor': {
        if (cast) {
          this.descend(event.x, event.y, radius, (event.descentTicks ?? 19)/60)
          break
        }
        const {x,y} = event
        this.poolFx('front', x,y,.14,0,0,0,radius/FRONT_SPEED,radius,METEOR)
        this.poolFx('basin', x,y,.053,1.35,0,0,8.5,radius*.66,METEOR)
        this.flare.spot('crack', x,y,.12,radius*1.52,.29,GOLD,.86,true)
        this.shine(x,y,METEOR,Math.min(76,35+radius*8))
        this.poolFx('flare', x,y,.52,0,0,0,.17,radius*.42,GOLD)
        // Dust travels with the outgoing front. Heavy fragments clear the lip
        // before falling back. All three stones of a split cast share the pools.
        const count = this.effects.density < .8 ? 8 : 13
        const base = Math.random()*TAU
        for (let i=0; i<count; i++) {
          const a = base + (i+.34*Math.random())*TAU/count
          const dx=Math.cos(a), dy=Math.sin(a), r=radius*(.21+.18*Math.random())
          const speed=radius*(.78+Math.random()*.91)
          this.poolFx('debris', x+dx*r,y+dy*r,.31,dx*speed,dy*speed,2.1+Math.random()*4.1,
            .94+Math.random()*.78,.065+Math.random()*.17,i%4 ? STONE : METEOR)
          this.blaze.puff(x+dx*r,y+dy*r,.21,dx*speed*1.9,dy*speed*1.9,.45+Math.random()*1.41,
            4.1,.24,radius*.46,.46+Math.random()*.35,i%3 ? STONE : METEOR,.86,.032*i/count)
        }
        this.burst(event, 14, METEOR, 7.6)
        break
      }
      case 'waterfall':
        this.poolFx(
          'waterfall',
          event.x,
          event.y,
          0.21,
          event.dx,
          event.dy,
          event.halfWidth ?? 1.21,
          0.47,
          radius,
          WATER,
        )
        this.poolFx('ring', event.x, event.y, 0.18, 0, 0, 0, 0.56, radius, WATER)
        this.burst(event, 16, WATER, 5.7, false, 1.9)
        break
      case 'shock':
      case 'lightning':
        // The chain carries a unit vector and the actual jump distance.
        if (event.dx || event.dy) {
          this.poolFx('arc', event.x, event.y, event.z, event.dx, event.dy, 0, 0.23, radius, STORM)
        } else {
          this.poolFx('lightning', event.x, event.y, 0.12, event.dx, event.dy, 0, 0.27, radius, LIGHTNING)
        }
        // radius is a jump length, never an area of effect around each foe.
        this.flare.spot('star', event.x, event.y, event.z, .47, .12, LIGHTNING, .66)
        if (!(event.dx || event.dy) && this.light.intensity < 14) this.shine(event.x, event.y, LIGHTNING, 14)
        break
    }
  }

  consume(sim: CombatSim) {
    // Combat ticks pause during a finishing move. Its impact is a separate event frame.
    const clock = sim.finale?.clock ?? (sim.burrow.grip.active ? sim.burrow.grip.clock : -1)
    if (this.seen === sim && this.seenTick === sim.tick && this.seenFinale === clock) return
    this.seenFinale = clock
    this.seen = sim
    this.seenTick = sim.tick
    this.tickBudget = Math.round(69 * this.effects.density)
    this.strikes = 0
    if (this.linkedRounds.size) this.linkedRounds.clear()
    this.surfaceBudget = coarsePointer ? 1 : 2
    this.gore.budget = this.effects.blood > 0 ? Math.round(12 * this.effects.density) : 0
    for (const event of sim.events) {
      if (event.bug && event.type !== 'hit' && event.type !== 'kill') {
        this.buzz(event)
        continue
      }
      switch (event.type) {
        case 'rune':
          if (event.source !== 'stone') break
          for (let i = 0; i < 3; i++) this.poolFx('ring', event.x, event.y, 0.14 + i * 0.5, 0, 0, 0, 0.26 + i * 0.06, 1.7 - i * 0.4, LIGHTNING)
          this.poolFx('flare', event.x, event.y, 2.3, 0, 0, 0, 0.16, 1.1, LIGHTNING)
          this.light.position.set(event.x, 2.4, event.y)
          this.light.color.copy(LIGHTNING)
          this.light.intensity = 52
          break
        case 'evade':
          this.poolFx('ring', event.x, event.y, 0.14, 0, 0, 0, 0.38, 2.1, WATER)
          for (let i = 0; i < 12; i++) {
            const angle = (i * TAU) / 12
            const x = Math.sin(angle),
              y = Math.cos(angle)
            this.poolFx(
              'spark',
              event.x + x * 1.37,
              event.y + y * 1.37,
              0.32,
              -x * 4.8,
              -y * 4.8,
              2,
              0.26,
              i % 3 ? 0.046 : 0.08,
              i % 3 ? WATER : GOLD,
            )
          }
          break
        case 'sidestep': {
          // Liv is already elsewhere; what the blow meets is a trace of her.
          this.dash = Math.max(this.dash, 0.8)
          this.dashOrigin.set(event.x, event.y)
          this.poolFx('ring', event.x, event.y, 0.13, 0, 0, 0, 0.26, 1.15, AURA)
          for (let i = 0; i < 7; i++) {
            const t = i / 6
            this.poolFx('spark', event.x + event.dx * t * 0.8, event.y + event.dy * t * 0.8, 0.35 + 0.22 * i, event.dx * 2.6, event.dy * 2.6, 0.4, 0.24, 0.05, i % 2 ? AURA : WHITE)
          }
          break
        }
        case 'host':
          this.hosted(event)
          break
        case 'embers':
          for (let i = 0; i < 7; i++) {
            const t = (i + 0.5) * 0.2
            const x = event.x + event.dx * t,
              y = event.y + event.dy * t
            this.poolFx('aura', x, y, 0.075, 0, 0, 0, 1, 0.26, i % 2 ? METEOR : RED)
            this.blaze.puff(
              x,
              y,
              0.12,
              event.dx * 0.12,
              event.dy * 0.12,
              0.42 + Math.random() * 0.54,
              1,
              0.77,
              0.24,
              0.14,
              FLAME,
              0.7,
            )
          }
          break
        case 'rupture':
          if (event.source === 'orsa' || event.source === 'veyr') {
            this.captainImpact(event)
            break
          }
          this.poolFx('ring', event.x, event.y, 0.35, 0, 0, 0, 0.4, event.power, RED)
          this.poolFx('flare', event.x, event.y, 0.47, 0, 0, 0.1, 0.24, 1.22, METEOR)
          this.burst(event, 27, RED, 6.2)
          break
        case 'charge': {
          if (calmLevel && calmLevel.matches) break
          // The runes converge on Liv just before the impact at tick 13.
          const count = Math.min(this.tickBudget, Math.round(16 * this.effects.density))
          this.tickBudget -= count
          this.poolFx('flare', event.x, event.y, .9, 0, 0, 0, .24, .69, WATER)
          for (let i = 0; i < count; i++) {
            const a = i * TAU / count
            const d = i % 2 ? 2.45 : 1.72
            const x = Math.cos(a) * d, y = Math.sin(a) * d
            this.poolFx('spark', event.x + x, event.y + y, .14, -x * 4.65, -y * 4.65,
              i % 2 ? 4.6 : 6.4, .235, .11, i % 2 ? WATER : GOLD)
          }
          break
        }
        case 'magnet':
          this.poolFx('ring', event.x, event.y, .16, 0, 0, 0, .32, event.power, WATER).soft = true
          break
        case 'surge':
          if (event.source === 'level') {
            this.levelBurst(event)
            break
          }
          this.light.position.set(event.x, 2, event.y)
          this.light.color.copy(GOLD)
          this.light.intensity = 74
          this.poolFx('ring', event.x, event.y, 0.32, 0, 0, 0, 0.64, event.power, GOLD)
          this.poolFx('ring', event.x, event.y, 0.24, 0, 0, 0, 0.45, event.power, WHITE)
          this.poolFx('aura', event.x, event.y, 0.12, 0, 0, 0, 0.54, event.power * 0.88, METEOR)
          this.burst(event, 55, GOLD, 9)
          break
        case 'attack': {
          if (event.weapon === 'enemy') {
            if (event.message === 'Rake' || event.message === 'Backhand') {
              const reverse = event.message === 'Backhand'
              const angle = Math.atan2(event.dx, event.dy)
              for (let i = 0; i < 3; i++)
                this.flare.arc('blade', event.x, event.y, (reverse ? .49 : .72) + i * .16, angle,
                  2.14 - i * .17, .24, reverse ? 2.1 : -2.3, (reverse ? -1 : 1) * (.2 + i * .12), .17, RED, .5)
            } else if (event.message === 'Mace') {
              // The warning ends here. Fragments originate at the hammer point,
              // not at the King's feet or on a second radial overlay.
              this.burst(event, 9, GOLD, 5.2, false, 1.8)
              this.poolFx('smoke', event.x, event.y, 0.13, 0, 0, 0.68, 0.54, 0.84, STONE)
            } else if (event.message === 'Maul') {
              for (const sign of [-1,1]) {
                const x = event.x + event.dx * 1.65 + event.dy * sign * .33
                const y = event.y + event.dy * 1.65 - event.dx * sign * .33
                this.poolFx('smoke',x,y,.17,event.dx + sign*event.dy,event.dy - sign*event.dx,.83,.36,.48,STONE)
                for (let n = 0; n < 4; n++)
                  this.poolFx('debris',x,y,.14,event.dx+event.dy*sign*n,event.dy-event.dx*sign*n,1+Math.random()*1.7,.58,.057,STONE)
              }
            }
            if (event.breed) this.blow(event)
            break
          }
          if (event.message === 'maw-shot') {
            // Resolve the muzzle against Liv's hand, including on slow frames
            // when the entire draw can fit between two rendered pictures.
            this.mawPose(sim,0)
            this.fire(event,'pistol')
            break
          }
          if (sim.finale && event.message === 'execution') {
            // The authored motion owns the blade trail and the prism owns the ray.
            // Avoid replaying an ordinary ground slash behind the airborne hero.
            const hue = event.element === 'physical' ? GOLD : elementTint[event.element]
            this.flare.spot('crack', event.x, event.y, event.z, 1.25, 0.12, hue, 0.95)
            this.light.position.set(event.x, event.z, event.y)
            this.light.color.copy(hue)
            this.light.intensity = 36
            break
          }
          if (event.weapon === 'katana' && event.message === 'mirror') {
            // The afterimage belongs behind Liv. It must not reset her
            // hands, stance, recovery clock or the trail on the live blade.
            this.flare.arc('blade', event.x, event.y, .94, Math.atan2(event.dx, event.dy),
              2.1, .7, this.facingRight ? 1.57 : -1.57, -.17, .17, STEEL, .53)
            break
          }
          this.rising = event.message === 'rising'
          this.stabbing = event.message === 'stab' || event.message === 'execution' ? 1 : 0
          this.flourish = event.message === 'spin' ? 1 : 0
          this.plunge = event.message === 'plunge' ? 1 : 0
          if (event.weapon === 'flame') this.catchBreath(sim)
          if (event.weapon === 'censer') this.lash(event, sim)
          else if (event.weapon !== 'katana') this.queueShot(event, sim)
          if (event.weapon === 'katana' || event.weapon === 'censer') {
            // The contact frame is also the pose held during hit-stop. The clock
            // follows the simulation, including attack speed, timebreak and pauses.
            this.bladeAt = sim.tick
            this.bladePeriod = event.bladePeriod ?? 0.32
            this.bladeStep = event.bladeStep ?? 0
            this.facingRight =
              event.message === 'crosscut'
                ? event.dx >= 0
                : this.bladeStep
                  ? this.bladeStep % 2 === 1
                  : !this.facingRight
            // A gesture replaces the cut but keeps the chain's handedness.
            // In particular, a rising gesture on six must not crouch to sweep.
            if (event.weapon === 'katana' && this.bladeStep) {
              if (this.rising) this.bladeStep = 3
              else if (this.plunge) this.bladeStep = 4
              else if (this.flourish) this.bladeStep = 2
              else if (event.message === 'crosscut') this.bladeStep = 1
            }
            this.trail.clear(event.element === 'physical' ? STEEL : elementTint[event.element])
            if (event.weapon === 'katana') {
              const heading = Math.atan2(event.dx, event.dy)
              this.autoCutHeading = sim.oneHand && this.bladeStep ? heading : undefined
              this.stroke(event, heading)
            }
          }
          break
        }
        case 'loaded':
          if (event.primed) {
            this.poolFx('ring', event.x, event.y, 0.12, 0, 0, 0, 0.28, 1.24, GOLD)
            this.burst(event, 10, GOLD, 2.4)
          }
          break
        case 'sever':
          if (event.spiderLeg !== undefined) {
            const p = this.weavers.sever(event)
            if (p && this.effects.blood > 0) this.burst(event, 9 * this.effects.blood, FLESH, 4.7, true, 1.6, p.x, p.z, p.y)
          } else if (!event.breed) this.tearWing(event, sim)
          break
        case 'hit':
        case 'kill':
          this.impact(event, sim)
          break
        case 'power':
          this.power(event)
          break
        case 'feat':
          this.feat(event, sim)
          break
        case 'pet':
          this.petActs(event)
          break
        case 'garb':
          this.garbActs(event)
          break
        case 'nails':
          this.ripped(event)
          break
        case 'splinter':
          this.poolFx('spark', event.x, event.y, 0.9, event.dx * 5, event.dy * 5, 0.6, 0.2, 0.06, MARROW)
          break
        case 'unsealed':
          this.poolFx('ring', event.x, event.y, 0.12, 0, 0, 0, 0.9, 4.4, GOLD)
          this.poolFx('aura', event.x, event.y, 0.12, 0, 0, 0, 1.1, 1.8, SANDS)
          this.burst(event, 30, GOLD, 6)
          break
        case 'spirit': {
          const tone = event.z > 0.5 && event.power > 0.5 ? CHOIR : MOONLIT
          this.poolFx('flare', event.x, event.y, event.z, 0, 0, 0, 0.14, 0.42, tone)
          this.burst(event, 4, tone, 4.2, false, 1.6)
          break
        }
        case 'parry':
        case 'special':
        case 'explosion':
        case 'objective': {
          // Whatever lies dead nearby is thrown as well.
          if (event.type === 'explosion') this.creatures.blast(event.x, event.y, Math.min(5, Math.max(1.4, event.power)), 5.2)
          if (event.source === 'bloom') {
            this.burstBloom(event)
            break
          }
          if (event.type === 'explosion' && (event.source === 'rockfall' || event.weapon === 'mortar' || event.weapon === 'censer')) {
            this.crater(event)
            break
          }
          if (event.source === 'chest') {
            // It lands four tenths of a second after this; the dust and the light wait for it.
            const tone = RUNE_COLORS[Math.min(5, event.power)]!
            this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.7, 3.4, tone)
            this.poolFx('aura', event.x, event.y, 0.11, 0, 0, 0, 0.9, 1.5, tone)
            this.burst(event, 14, tone, 5)
            break
          }
          if (event.source?.startsWith('trial')) {
            const won = event.source === 'trial-won'
            const tone = event.source === 'trial-lost' ? RED : won ? GOLD : WATER
            this.burst(event, won ? 30 : 14, tone, 7)
            this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.6, won ? 6 : 3.6, tone)
            this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.9, won ? 9 : 5, tone)
            break
          }
          if (event.source === 'cache' || event.source === 'shrine') {
            const tone = RUNE_COLORS[Math.min(5, event.power)]!
            this.burst(event, 26, tone, 6)
            this.burst(event, 14, GOLD, 4)
            this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.5, 2.6, tone)
            this.poolFx('flare', event.x, event.y, 0.7, 0, 0, 0, 0.22, 1.2, tone)
            break
          }
          if (event.type === 'special' && event.weapon !== 'enemy') {
            if (event.weapon === 'katana') {
              this.rising = false
              this.stabbing = this.bladeStep = 0
              this.bladeAt = sim.tick
              this.bladePeriod = 0.32
              this.facingRight = !this.facingRight
              this.trail.clear(GOLD)
              const heading = Math.atan2(event.dx, event.dy)
              for (let i = 0; i < event.power; i++) {
                const way = (this.facingRight ? 1 : -1) * (i % 2 ? -1 : 1)
                this.flare.arc('blade', event.x, event.y, 0.55 + 0.26 * i, heading, 3.9 - i * 0.3, 1.7, way * 4.1, (i - 1) * 0.5, 0.3 + i * 0.05, GOLD, 0.8)
                this.flare.arc('blade', event.x, event.y, 0.5 + 0.26 * i, heading, 3.1 - i * 0.3, 1, way * 3.6, (i - 1) * 0.5, 0.36 + i * 0.05, this.bloodied > 0.2 ? FLESH : STEEL, 0.4)
              }
            } else if (event.weapon === 'censer') {
              this.lash({ ...event, bladeStep: 3 }, sim)
              this.bladeAt = sim.tick
              this.bladePeriod = 0.4
              this.bladeStep = 3
            } else {
              if (event.weapon === 'flame') this.catchBreath(sim)
              this.queueShot(event, sim)
            }
          }
          const tint = event.type === 'explosion' ? RED : event.type === 'parry' ? BLUE : GOLD
          this.burst(event, event.type === 'explosion' ? 23 : 12, tint, 7)
          if (ballisticBurst(event)) {
            this.poolFx('front', event.x, event.y, 0.11, 0, 0, 0, event.power / FRONT_SPEED, event.power, FLAME)
            this.poolFx('basin',event.x,event.y,.046,.68,0,0,5.4,event.power*.55,CHARRED)
          } else this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.42, event.type === 'explosion' ? 4.6 : 2.8, tint)
          break
        }
        case 'dash': {
          this.dash = 1
          this.dashOrigin.set(event.x, event.y)
          if (this.move > 0.42 && !(this.dodge.p >= 0 && this.dodge.p < 0.8)) this.dodge.start(event.dx, event.dy, this.yaw)
          else this.dodge.stop()
          // The ground gives where she pushes off, and throws its dust behind her.
          for (let i = 0; i < 7; i++) {
            const a = Math.random() * 1.5 - 0.75,
              s = 1.4 + Math.random() * 2
            const bx = -event.dx * Math.cos(a) + event.dy * Math.sin(a),
              by = -event.dy * Math.cos(a) - event.dx * Math.sin(a)
            this.poolFx('smoke', event.x, event.y, 0.08, bx * s, by * s, 0.5 + Math.random() * 0.6, 0.36 + Math.random() * 0.2, 0.22 + Math.random() * 0.16, STONE)
            if (i % 2) this.poolFx('debris', event.x, event.y, 0.06, bx * s * 1.4, by * s * 1.4, 1.6 + Math.random() * 1.6, 0.5, 0.03 + Math.random() * 0.03, STONE)
          }
          break
        }
        case 'hurt':
          const side = event.dx * Math.cos(this.yaw) - event.dy * Math.sin(this.yaw)
          this.hitTilt = Math.sign(side) || (sim.tick % 2 ? 1 : -1)
          this.burst(event, 9, RED, 4)
          break
      }
    }
  }

  private placeHero(x: number, y: number, z: number, weapon?: WeaponId) {
    const { rig } = this.hero
    rig.root.visible = this.heroShadow.visible = true
    rig.root.position.set(x, z, y)
    rig.root.rotation.set(0, this.yaw, 0)
    this.hero.weapon.quaternion.identity()
    this.heroShadow.position.set(x, 0.018, y)
    this.hero.leftSMG.model.visible = false
    this.hero.secondary.visible = false
    this.hero.weapon.visible = !!weapon
    if (weapon) this.setWeapon(weapon)
    this.tools.visible = false
  }

  /** She goes down on one knee, gets her fingers under the lid and heaves. */
  private pryOpen(dt: number, sim: CombatSim) {
    const lid = sim.atHand
    if (lid?.taken && lid.openedAt < 0 && sim.status === 'active') {
      const war = 'source' in lid
      this.pry = Math.min(1, lid.worked / (war ? CHEST_TICKS : CACHE_TICKS))
      this.grip = Math.min(1, this.grip + dt * 9)
      this.lidAt.x = lid.x
      this.lidAt.y = lid.y
      this.lidAt.reach = war ? 1.02 : 0.82
    } else {
      this.grip = Math.max(0, this.grip - dt * 5)
      if (this.grip) this.pry = 1
    }
    const { grip, lidAt } = this
    if (!grip) return
    const { root } = this.hero.rig
    const dx = root.position.x - lidAt.x,
      dz = root.position.z - lidAt.y
    const d = Math.hypot(dx, dz)
    if (d > 3) return void (this.grip = 0)
    // Close enough to reach it, and square to it.
    if (d > 0.05) {
      root.position.x += ((dx / d) * lidAt.reach - dx) * grip
      root.position.z += ((dz / d) * lidAt.reach - dz) * grip
      const off = Math.atan2(-dx, -dz) - root.rotation.y
      root.rotation.y += Math.atan2(Math.sin(off), Math.cos(off)) * grip
    }
    if (grip > 0.35) this.hero.weapon.visible = false
  }
  /** At a run a dash is a roll: ahead, over a shoulder to the side, or backwards. From standing it is a low, fast step. */
  private roll(dt: number, player: CombatSim['player']) {
    const tumble = this.dodge
    if (tumble.p < 0) return
    const before = tumble.p
    // Steel and lead do not wait: a blow in the middle of it brings her to her feet at once.
    const busy = before > 0.4 && (this.strike > 0.2 || this.queued)
    const done = tumble.play(busy ? dt * 1.9 : dt, this.hero.rig.root)
    // Dust where the shoulder meets the ground, and where her feet do.
    const down = before < 0.5 && tumble.p >= 0.5
    if (done || down)
      for (let i = -1; i <= 1; i += 2) {
        const a = (Math.random() - 0.5) * 2.4 + Math.atan2(this.velocityX, this.velocityY) + Math.PI
        const s = down ? 1.6 : 1.2
        this.poolFx('smoke', player.x + Math.cos(a) * 0.16 * i, player.y - Math.sin(a) * 0.16 * i, 0.06, Math.sin(a) * s, Math.cos(a) * s, 0.5, down ? 0.44 : 0.34, down ? 0.32 : 0.22, STONE)
      }
  }

  private walk(dt: number, heading: number, autoBlade = false) {
    const delta = heading - this.yaw
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
    const change = turn * (1 - Math.exp(-dt * (this.recoil > 0.55 || this.strike > 0.38 ? 42 : 24)))
    // A target can appear directly behind Liv. Pivot into contact faster
    // than she turns back into guard, without a single-frame about-face.
    const limit = dt * (this.autoCutHeading === undefined ? 30 : 48)
    this.yaw += autoBlade ? THREE.MathUtils.clamp(change, -limit, limit) : change
    const speed = Math.hypot(this.velocityX, this.velocityY)
    const amount = Math.min(1, speed)
    // Follow the velocity, not stick deflection. The difference between the
    // delayed centre of mass and current motion drives banking and braking.
    const vx = (this.velocityX * amount) / (speed || 1)
    const vy = (this.velocityY * amount) / (speed || 1)
    const dx = vx - this.drift.x
    const dy = vy - this.drift.y
    const weight = 1 - Math.exp(-dt * 10)
    this.drift.x += dx * weight
    this.drift.y += dy * weight
    this.brake = Math.max(this.brake * Math.exp(-dt * 9), this.move - amount)
    this.move += (amount - this.move) * (1 - Math.exp(-dt * 19))
    const sin = Math.sin(this.yaw),
      cos = Math.cos(this.yaw)
    const bearing = Math.hypot(this.drift.x, this.drift.y)
    const strafe = (cos * this.drift.x - sin * this.drift.y) / Math.max(0.055, bearing)
    const forward = (sin * this.drift.x + cos * this.drift.y) / Math.max(0.055, bearing)
    // The strides are recorded ones. Their pace keeps the standing foot still on the ground.
    const ground = speed * 5.6
    const { cadence, half } = this.stride.pace(ground, forward)
    const step = Math.floor((this.gait + half) / Math.PI)
    this.gait += dt * cadence * (1 - this.dash)
    const phase = Math.floor((this.gait + half) / Math.PI)
    return {
      move: this.move,
      contact: phase !== step && speed > 0.16 ? (phase % 2 ? 1 : -1) : 0,
      brake: this.brake,
      gait: this.gait,
      speed: ground,
      bank: THREE.MathUtils.clamp(cos * dx - sin * dy, -1, 1),
      drive: THREE.MathUtils.clamp(sin * dx + cos * dy, -1, 1),
      strafe,
      forward,
      turn: THREE.MathUtils.clamp(turn, -1, 1),
    }
  }

  private plant(side: number) {
    const foot = this.hero.rig.footPosition(side, this.footfall)
    this.onStep?.(foot.x, foot.z, Math.atan2(this.velocityX, this.velocityY), side)
    return foot
  }

  idle(x: number, y: number, seconds: number) {
    this.yaw = Math.PI * 0.15
    this.lastMotion = undefined
    this.move = 0
    this.explore(x, y, seconds, 0, 0, false)
  }

  explore(x: number, y: number, seconds: number, dx: number, dy: number, armed: boolean) {
    const dt = this.lastMotion === undefined ? 1 / 60 : THREE.MathUtils.clamp(seconds - this.lastMotion, 0, 0.085)
    this.lastMotion = seconds
    this.reticle.visible = this.guard.visible = false
    this.pets.update(undefined, dt, true)
    this.velocityX = dx
    this.velocityY = dy
    const stride = this.walk(dt, Math.hypot(dx, dy) > 0.02 ? Math.atan2(dx, dy) : this.yaw)
    const weapon = armed ? 'katana' : undefined
    this.placeHero(x, y, 0, weapon)
    this.hero.rig.pose({ time: seconds, weapon, ...stride })
    if (stride.contact) this.plant(stride.contact)
  }

  work(tool: 'axe' | 'pick' | 'hammer', yaw: number, progress: number) {
    if (this.heldPreview !== undefined) return
    this.hero.rig.root.rotation.y = this.yaw = yaw
    this.hero.weapon.visible = false
    this.tools.visible = true
    this.axe.visible = tool === 'axe'
    this.pick.visible = tool === 'pick'
    this.hammer.visible = tool === 'hammer'
    this.hero.rig.pose({
      time: this.lastMotion ?? 0,
      tool: progress % 1,
      stains: this.effects.blood > 0 ? this.bloodSpots : 0,
    })
    this.trail.clear()
  }

  private setWeapon(weapon: WeaponId) {
    if (weapon === this.lastWeapon) return
    this.lastWeapon = weapon
    this.hero.sword.visible = weapon === 'katana'
    this.hero.sun.visible = weapon === 'sun'
    this.hero.storm.visible = weapon === 'storm'
    if (weapon !== 'katana' && weapon !== 'storm' && weapon !== 'sun') this.hero.gunFor(weapon)
    for (const [id, gun] of this.hero.guns) gun.model.visible = id === weapon
  }

  /** Keep suspended missiles and bystanders out of the tracking shot, without despawning them. */
  private hiddenForRing: THREE.Object3D[] = []
  ringShot(on: boolean) {
    if (on) {
      for (const part of this.root.children) {
        if (!part.visible || part === this.hero.rig.root || part === this.heroShadow || part === this.trail.mesh || part instanceof THREE.Light) continue
        this.hiddenForRing.push(part)
        part.visible = false
      }
    } else {
      for (const part of this.hiddenForRing) part.visible = true
      this.hiddenForRing.length = 0
    }
  }

  private ringClock = -1
  finishPose(d: RingDuel, body: RingBody) {
    const { rig, leftPistol, secondary } = this.hero
    const dt = this.ringClock < 0 ? 1 : (d.clock - this.ringClock) / 60
    this.ringClock = d.clock
    this.placeHero(d.start.x, d.start.y, 0, 'katana')
    const { hero, pistol, kickAt, trail } = finishMotion(d, body, rig, d.performanceClock / 60, 0.088 * secondary.scale.y)
    // The pistol comes from her left hip. Keep the katana visible through the entire draw.
    secondary.visible = pistol
    leftPistol.action.position.z = -0.056 * kickAt
    leftPistol.magazine.position.set(0, 0, 0)
    leftPistol.magazine.rotation.set(0, 0, 0)
    this.heroShadow.visible = hero.y < 0.45
    this.heroShadow.position.set(hero.x, 0.02, hero.z)
    this.reticle.visible = this.guard.visible = false
    this.trail.update(rig.right, dt, trail)
    return {
      hero: hero.clone(),
      muzzle: secondary.localToWorld(new THREE.Vector3(0, 0.088, gunProfiles.pistol.length + (this.extensions.pistol || 0))),
      blade: rig.right.localToWorld(new THREE.Vector3(curve(1) + 0.022, 0, KNOT_TIP)),
    }
  }
  mount?: { seatRider(s: CombatSim, rig: LivRig, heading: number): void }
  get shotOrigin(): Readonly<THREE.Vector3> {
    return this.muzzle
  }

  private jaw = new THREE.Vector3()
  private mawPose(sim: CombatSim, dt: number) {
    const p = sim.player, grip = sim.burrow.grip
    this.yaw = grip.yaw
    this.placeHero(p.x, p.y, p.z, 'pistol')
    const gun = this.hero.guns.get('pistol')!
    const rig = this.hero.rig
    const pose = mawMotion(rig, grip.phase, grip.age, grip.head, sim.elapsed + grip.clock / 60,
      .088 * gun.model.scale.y, grip.missedAim)
    this.jaw.copy(pose.jaw)
    this.hero.weapon.visible = pose.draw
    gun.action.position.z = -.055 * pose.kick
    gun.magazine.position.set(0,0,0)
    gun.magazine.rotation.set(0,0,0)
    gun.model.localToWorld(this.muzzle.set(0,.088,gunProfiles.pistol.length + (this.extensions.pistol || 0)))
    this.reticle.visible = this.guard.visible = false
    this.trail.update(rig.right, dt, false)
  }

  private wardenPose(f: WardenFinale, dt: number) {
    const p = f.pose()
    this.yaw = p.yaw
    const weapon = p.finish ? 'pistol' : 'katana'
    this.placeHero(p.x, p.y, p.height, weapon)
    const gun = this.hero.guns.get('pistol')!
    const trail = wardenMotion(f, p, this.hero.rig, (this.lastMotion ?? 0) + f.beat.time / 60, 0.088 * gun.model.scale.y)
    if (p.finish) {
      gun.action.position.z = -p.recoil * 0.055
      gun.magazine.position.set(0, 0, 0)
      gun.magazine.rotation.set(0, 0, 0)
      gun.model.localToWorld(this.muzzle.set(0, 0.088, gunProfiles.pistol.length + (this.extensions.pistol || 0)))
    }
    this.heroShadow.visible = p.height < 0.56
    this.reticle.visible = this.guard.visible = false
    this.trail.update(this.hero.rig.right, dt, trail)
  }
  private emberTick = -1
  fallTime = 0
  private animateHero(sim: CombatSim, dt: number) {
    if(sim.status!=='dead')this.fallTime=0
    const player = sim.player
    // Estimate velocity only on simulation ticks. A 120 Hz display sees the same fixed tick twice.
    const real = this.real ?? player
    if (this.previousTick !== sim.tick) {
      if (this.previousTick !== undefined && sim.tick > this.previousTick) {
        const sampleSeconds = (sim.tick - this.previousTick) / 60
        this.velocityX = (real.x - this.previousX) / (5.6 * sampleSeconds)
        this.velocityY = (real.y - this.previousY) / (5.6 * sampleSeconds)
      } else {
        this.yaw = Math.atan2(player.aimX, player.aimY)
        this.velocityX = this.velocityY = 0
      }
      this.previousTick = sim.tick
      this.previousX = real.x
      this.previousY = real.y
    }
    this.lastMotion = sim.elapsed
    const weapon = player.weapon
    const sword = weapon === 'katana'
    // The censer is swung like a blade: same feet, same hips, a chain instead of an edge.
    const flail = weapon === 'censer'
    const relic = weapon === 'sun' || weapon === 'storm'
    const profile = sword ? undefined : relic ? relicProfiles[weapon] : gunProfiles[weapon]
    const clock = sim.tick - sim.behind
    const period = 60 * this.bladePeriod
    const beat = sword && this.bladeStep
      ? swordBeat(clock - this.bladeAt, period, this.bladeStep)
      : THREE.MathUtils.clamp((clock - this.bladeAt) / period, 0, 1)
    if (!sword && !flail) {
      this.bladeStep = 0
      this.bladeAt = -100
    }
    this.strike = (sword || flail) && !this.stabbing ? (1 - beat) * 0.7 : 0
    this.stabbing = sword && this.stabbing ? (1 - beat) * 0.58 : 0
    if (weapon !== this.shotWeapon) {
      this.queued = this.spentShell = false
      this.shotWeapon = undefined
    }
    const age = this.shotWeapon ? Math.max(0, sim.elapsed - this.shotTime) : 10
    const settle = recoilRate(profile?.settle ?? 9, sim.training.steady)
    this.recoil = Math.exp(-age * settle) * (this.pendingShot?.primed ? 1.18 : 1)
    const leftYaw = this.pendingShot?.leftYaw
    this.kick.sample(!sword && !relic ? age : 10)
    const leftKick = this.kick.left
    const pump = weapon === 'shotgun' ? pumpStroke(age) : 0
    this.hitTilt *= Math.exp((-dt * 9) / (1 - sim.training.footing))
    this.dash = Math.max(0, this.dash - dt * 5)
    const firing = this.queued && this.pendingShot
    // Auto aim may lose a defeated target on the next tick. Finish the
    // physical stroke towards the contact while the sim seeks a new target.
    // walk() still damps both turns, including a full reversal.
    const autoBlade = sim.oneHand && sword && !player.blocking && !this.dash && this.dodge.p < 0
    if (!autoBlade || !this.bladeStep || beat >= .37) this.autoCutHeading = undefined
    const heading = firing ? Math.atan2(firing.dx, firing.dy) : this.autoCutHeading ?? Math.atan2(player.aimX, player.aimY)
    const stride = this.walk(dt, heading, autoBlade)
    this.flourish = Math.max(0, this.flourish - dt * 3.8)
    this.plunge = Math.max(0, this.plunge - dt * 4.5)
    const resting = sim.inCamp && this.stand.weight === 0
    this.placeHero(player.x, player.y, player.z, resting ? undefined : weapon)
    if (this.stand.weight > 0) {
      const { root } = this.hero.rig, { stand } = this
      const dx = stand.x - player.x, dy = stand.y - player.y
      // A few steps are walked. From further off she is simply there once the camera has left where she was.
      const share = dx * dx + dy * dy > 9 ? Number(stand.weight > 0.5) : stand.weight
      root.position.x += dx * share
      root.position.z += dy * share
      const off = stand.yaw - this.yaw
      root.rotation.y += Math.atan2(Math.sin(off), Math.cos(off)) * share
      if (stand.weight > 0.4 && !stand.armed) this.hero.weapon.visible = false
      this.heroShadow.position.set(root.position.x, 0.018, root.position.z)
    }
    if (sim.perimeter || sim.inEnclosures) {
      const pivot = this.hero.rig.root.position
      const lift = sim.perimeter ? bridgeHeight(pivot.x, pivot.z) : tepeHeight(pivot.x, pivot.z)
      pivot.y += lift
      this.heroShadow.position.y += lift
    }
    // No target or drawn weapon around the fire. Use the same unarmed walk
    // as the introduction. Station previews and the gathering tool take over.
    if (resting && this.heldPreview === undefined) {
      this.reticle.visible = this.aimTip.visible = this.guard.visible = false
      this.hero.rig.pose({ time: sim.elapsed, ...stride })
      this.trail.update(this.hero.rig.right, dt, false)
      return
    }
    if (this.heldPreview !== undefined) {
      this.hero.weapon.visible = false
      this.reticle.visible = false
      this.aimTip.visible = false
      this.hero.rig.pose({
        time: sim.elapsed + this.stand.time,
        move: this.stand.stride,
        gait: this.stand.time * 8.6,
        weapon: this.heldPreview?.id,
        display: !!this.heldPreview,
      })
      return
    }
    if (sword && this.flourish) this.hero.rig.root.rotation.y -= 2 * Math.PI * this.flourish ** 1.35
    if (sword && this.plunge) this.hero.rig.root.position.y += 0.55 * this.plunge ** 2
    // Feed the loaded blade into the next contact over the end of the current
    // beat. Only the pose anticipates it. Damage, trails and hit-stop still
    // follow the actual attack event, even when the combo is interrupted.
    const chamber = sword && this.bladeStep && beat < 1 ? sim.nextBladeStep : 0
    // Release the loaded pose over six simulation ticks if the player lets
    // go. An actual new cut, weapon swap or dodge takes priority immediately.
    if (!sword || this.loadedAt <= this.bladeAt || this.dash || this.dodge.p >= 0) this.loadedStep = 0
    if (chamber && beat > .25 && !this.dash && this.dodge.p < 0) {
      if (this.loadedStep !== chamber || clock - this.loadedAt >= 6) this.loadingSince = clock
      this.loadedStep = chamber
      this.loadedAt = clock
    }
    const blend = this.loadedStep ? 1 - THREE.MathUtils.smoothstep(clock - this.loadedAt, 0, 6) : 0
    const loaded = blend > 0 ? this.loadedStep : 0
    const loadingBeat = loaded ? swordBeat(this.loadedAt - this.bladeAt, period, this.bladeStep) : 0
    // On a late re-press, give her up to 200ms to lift the pommel out of
    // follow-through. Retain the old arc until the grip is loaded or the
    // edge is already close to neutral in the last few ticks of recovery.
    const coil = loaded ? THREE.MathUtils.smoothstep(this.loadedAt - this.loadingSince, 0, 12) : 0
    const release = Math.max(0, (loadingBeat - .66) / .34)
    const incoming = release > 0 && (coil === 1 || release > .58)
    const poseStep = incoming ? loaded : flail && this.bladeStep === 3 ? 4 : this.bladeStep
    // Use the very same strike and thrust phases as the simulation's contact frame.
    const poseStrike = incoming ? (loaded === 5 ? 0 : 0.7) : this.strike
    const poseThrust = incoming ? (loaded === 5 ? 0.58 : 0) : this.stabbing

    // Lean over the planted boots. Real displacement from stepIn stays in
    // the simulation. The visual weight shift follows the rig's local axis.
    let cutReach = 0
    if ((sword || flail) && this.strike > 0) {
      const commit = Math.sin(Math.PI * THREE.MathUtils.smoothstep(beat, 0, 0.7)) * 0.17
      if (sword && !this.flourish && !this.plunge && !this.dash && this.dodge.p < 0) {
        cutReach = commit
        this.hero.rig.root.translateZ(cutReach)
      } else {
        this.hero.rig.root.position.x += player.aimX * commit
        this.hero.rig.root.position.z += player.aimY * commit
      }
    }
    this.pryOpen(dt, sim)
    this.roll(dt, player)
    const { tuck, dive } = this.dodge
    if (this.dash > 0) {
      const vx = player.x - this.dashOrigin.x,
        vy = player.y - this.dashOrigin.y
      const length = Math.max(0.15, Math.hypot(vx, vy))
      const trail = 1 - this.dash * this.dash
      // Thin threads of torn air, no brighter than the ground they cross.
      this.color.copy(VAPOR).multiplyScalar(this.dash * 0.62)
      for (const side of [-0.2, 0.06, 0.24]) {
        const x = player.x + (vy * side) / length,
          y = player.y - (vx * side) / length
        this.drawLine(
          this.dashOrigin.x + vx * trail + (vy * side) / length,
          this.dashOrigin.y + vy * trail - (vx * side) / length,
          0.11,
          x,
          y,
          0.36 + side,
          0.012 + this.dash * 0.014,
          this.color,
        )
      }
    }

    const reload = sim.reloadProgress
    const shells = weapon === 'shotgun' ? Math.min(player.maxMagazine - player.magazine, player.reserve) : 0
    const feed = shellFeed(reload, shells)
    const stringDepth = weapon === 'longbow' ? sim.spearCharge : THREE.MathUtils.smoothstep(age, .03, .45)
    const stringScale = .08 + .92 * stringDepth
    this.hero.rig.pose({
      // The fight stands still while something is shown, but she breathes.
      time: sim.elapsed + this.stand.time,
      seated: this.mount ? sim.flightLift : 0,
      ...stride,
      ...(this.stand.stride > 0.01 && { move: this.stand.stride, gait: this.stand.time * 8.6, forward: 1, strafe: 0 }),
      collapse: this.fallTime,
      weapon: flail ? 'katana' : weapon,
      nock: .105 + .42 * stringScale,
      releaseAge: age,
      profile,
      reload,
      recoil: relic ? this.recoil : this.kick.wrist,
      pump,
      feed,
      aimTurn: Math.atan2(Math.sin(heading - this.yaw), Math.cos(heading - this.yaw)),
      shoulder: relic ? age * 26 * Math.exp(-age * 11) : this.kick.shoulder,
      dash: this.dodge.p >= 0 ? 0 : this.dash,
      tuck,
      dive,
      pry: this.pry,
      grip: this.grip,
      rising: incoming ? loaded === 3 : this.rising,
      bladeStep: poseStep,
      chamber: loaded,
      preparation: blend * Math.min(coil, THREE.MathUtils.smoothstep(loadingBeat, .27, .66)) * (1 - release ** 1.65),
      cutBlend: incoming ? blend * coil : 1,
      strike: poseStrike,
      facingRight: incoming ? loaded % 2 === 1 : this.facingRight,
      stab: poseThrust,
      cutReach: sword ? cutReach : undefined,
      hit: this.hitTilt,
      block: player.blocking,
      dual: sim.dualPistols || sim.dualSMG,
      leftRecoil: leftKick,
      leftYaw: THREE.MathUtils.lerp(leftYaw ?? -0.055, -0.055, THREE.MathUtils.smoothstep(age, 0.085, 0.27)),
      stains: this.effects.blood > 0 ? this.bloodSpots : 0,
    })
    if (sim.dragon && this.mount && sim.flightAge>=0) this.mount.seatRider(sim,this.hero.rig,this.yaw)
    else if (stride.contact && this.dash < 0.2 && player.z < 0.12) {
      const { x, z: y } = this.plant(stride.contact)
      this.poolFx('smoke', x, y, 0.046, -this.velocityX * 0.38, -this.velocityY * 0.38, 0.44, 0.28, 0.14, STONE)
      if (sim.timeScale < 1) this.poolFx('ring', x, y, 0.06, 0, 0, 0, 0.28, 0.39, WATER)
    }
    this.hero.leftSMG.model.visible = sim.dualSMG && !player.blocking
    this.hero.secondary.visible = sim.dualPistols && !player.blocking
    this.trail.update(this.hero.rig.right, dt, sword && this.strike > 0.29 && this.strike < 0.9)
    if (weapon === 'sun') {
      const disc = this.hero.disc
      const ready = 1 - THREE.MathUtils.smoothstep(this.recoil, 0.06, 0.57)
      disc.scale.setScalar(0.41 * ready)
      disc.rotation.y = sim.elapsed * 3.9 - 2.5 * this.recoil
      disc.rotation.z = 0.13 + this.recoil * 0.66
      disc.position.y = 0.165 + 0.026 * Math.sin(sim.elapsed * 4.2)
      disc.getWorldPosition(this.muzzle)
    } else if (weapon === 'storm') {
      const crystal = this.hero.crystal
      crystal.rotation.z = sim.elapsed * 2.2 - this.recoil * 3.5
      crystal.position.y = 0.028 * Math.sin(sim.elapsed * 4.8)
      crystal.scale.setScalar(1 + 0.48 * this.recoil - 0.5 * Math.sin(reload * Math.PI))
      crystal.getWorldPosition(this.muzzle)
    } else if (!sword) {
      const gun = this.hero.gunFor(weapon)
      const length = gunProfiles[weapon].length + (this.extensions[weapon] || 0)
      const action = weapon === 'shotgun' ? pump * 0.19 : this.kick.slide * (weapon === 'pistol' ? 0.055 : 0.035)
      const chamber = weapon === 'shotgun' || weapon === 'rocket' ? 0 : chamberStroke(reload)
      gun.action.position.z = -action - chamber * (weapon === 'pistol' ? 0.075 : 0.11)
      if (!this.hero.rig.placeMagazine(gun.magazine)) {
        const detach =
          THREE.MathUtils.smoothstep(reload, 0.11, 0.34) * (1 - THREE.MathUtils.smoothstep(reload, 0.54, 0.76))
        gun.magazine.position.x = -detach * (weapon === 'shotgun' ? 0 : weapon === 'machineGun' ? 0.16 : 0.075)
        gun.magazine.position.y = weapon === 'shotgun' ? -feed * 0.056 : -detach * (weapon === 'machineGun' ? 0.28 : 0.19)
        gun.magazine.position.z = -detach * (weapon === 'rocket' ? 0.35 : weapon === 'shotgun' ? 0 : 0.09)
        gun.magazine.rotation.set(
          weapon === 'shotgun' ? feed * 0.11 : detach * -0.32, 0, weapon === 'shotgun' ? 0 : detach * 0.25,
        )
      }
      if (weapon === 'sunspike') {
        gun.action.position.z -= 0.36 * sim.spearCharge
        gun.action.rotation.z = sim.spearCharge * 1.57
        gun.action.position.x = 0.088 * Math.sin(gun.action.rotation.z)
        gun.action.position.y = 0.088 * (1 - Math.cos(gun.action.rotation.z))
      } else if (weapon === 'longbow' || weapon === 'crossbow') {
        const bow = weapon === 'longbow'
        // The string moves about fixed limb tips. Keep the shaft rigid and
        // translate its nock with the centre of the string.
        gun.action.scale.z = stringScale
        gun.action.position.z = (bow ? -.105 : .47) * (1 - gun.action.scale.z)
        gun.magazine.position.z = (bow ? .42 : .5) * (1 - gun.action.scale.z)
        gun.magazine.visible = age > (bow ? .255 : .095) && player.magazine > 0 && !reload
      } else if (weapon === 'revolver') {
        const spent = player.maxMagazine - player.magazine
        const hinge = craneAngle(reload), x = Math.sin(hinge), y = Math.cos(hinge) - 1
        gun.magazine.rotation.set(0, 0, hinge)
        gun.magazine.position.set(-0.06 * x, 0.06 * y, 0)
        const spin = hinge + (spent - Math.exp(-age * 19)) * Math.PI / 3
        gun.action.rotation.z = spin
        gun.action.position.set(0.076 * Math.sin(spin) - 0.136 * x, 0.076 * (1 - Math.cos(spin)) + 0.136 * y, 0)
        if (this.spentRevolver && reload >= 0.27) this.emptyCylinder(gun.action, spent)
      } else if (weapon === 'chakram') {
        gun.action.rotation.y = sim.elapsed * 3 + age * 1.8
        gun.action.position.z = .32*(1-Math.cos(gun.action.rotation.y))
        gun.action.position.x = -.32*Math.sin(gun.action.rotation.y)
      } else if (weapon === 'foldbow') {
        // Scale about the two cam axles at z=.31 so only the nock travels.
        gun.action.scale.z = 0.25 + 0.75 * Math.min(1, age * 3.2)
        gun.action.position.z = 0.31 * (1 - gun.action.scale.z)
      } else if (weapon === 'glassgun') {
        gun.action.position.y = 0.088
        gun.action.rotation.z = sim.glassHeat * 0.01256 + reload * Math.PI * 2
        gun.action.scale.x = gun.action.scale.y = 1 + 0.002 * sim.glassHeat + 0.32 * Math.sin(reload * Math.PI)
      }
      // Refresh only the grip and its ancestors. The censer chain sits below the barrel axis.
      gun.model.localToWorld(this.muzzle.set(0, flail ? 0.038 : 0.088, length))
      if (this.hero.secondary.visible || this.hero.leftSMG.model.visible) {
        const second = sim.dualSMG ? this.hero.leftSMG : this.hero.leftPistol
        pairedSlide(second.action, second.magazine, weapon, leftCycle(reload), leftYaw === undefined ? 0 : this.kick.slide)
        second.model.localToWorld(this.leftMuzzle.set(0, 0.088, length))
      }
      if (flail) {
        const { sway } = this
        this.shelf.chain(this.muzzle, player.x, player.y, sway.heading, sway.step, Math.max(0, sim.elapsed - sway.at), sim.censer.radius, dt, player.magazine / Math.max(1, player.maxMagazine))
        // The coals never quite go out.
        if (dt > 0 && this.seenTick % 4 === 0 && this.emberTick !== this.seenTick) {
          this.emberTick = this.seenTick
          const { head } = this.shelf
          this.blaze.puff(head.x, head.z, head.y + 0.1, 0, 0, 0.9, 1.5, 0.16, 0.34, 0.4, FLAME, 0.5)
        }
      }
      if (this.spentShell && age >= 0.15) {
        this.eject('shotgun', false)
        this.spentShell = false
      }
    }
    if (firing && !sword) {
      this.fire(firing, weapon)
      if (firing.leftYaw !== undefined && (this.hero.secondary.visible || this.hero.leftSMG.model.visible))
        this.fire(firing, weapon, true)
      this.queued = false
    }
    this.aimTip.visible = !sword
    this.aimTip.material.color.copy(
      sim.primed || sim.reloadPhase === 'gold' || sim.reloadPhase === 'lock'
        ? GOLD
        : player.reloadTimer > 0
          ? BLUE
          : relic
            ? relicProfiles[weapon].color
            : AIM,
    )
    this.aimTip.scale.setScalar(player.reloadTimer > 0 ? 0.24 + 0.76 * reload : 1)
    this.reticle.visible = this.stand.weight < 0.2
    const reach = sword ? 1.48 : relic ? 2.8 : 2.4
    if (autoBlade)
      this.reticle.position.set(player.x + Math.sin(this.yaw) * reach, 0.085, player.y + Math.cos(this.yaw) * reach)
    else this.reticle.position.set(player.x + player.aimX * reach, 0.085, player.y + player.aimY * reach)
    this.reticle.rotation.y = this.yaw + (relic ? sim.elapsed * (weapon === 'sun' ? 2.8 : -1.3) : 0)
    const bloom = sword ? 0.36 * this.strike : this.recoil * (profile?.recoil ?? 0) * 2.45
    this.reticle.scale.setScalar(relic ? 1.35 + this.recoil * 0.67 : 1 + bloom)
    // The guard aims itself, so no arc on the ground gives away where it faces.
    this.guard.visible = false
    this.guard.rotation.y = this.yaw
    this.guard.position.set(player.x, 0.093, player.y)
  }

  private readonly hunterTrace = (x: number, y: number, z: number, kind: 'trail' | 'pulse' | 'smoke', pressure = 1) => {
    if (kind === 'smoke') this.poolFx('smoke', x, y, z, 0.12, 0, 0.87, 0.66, 0.31, SMOKE)
    else if (kind === 'trail') this.gore.land(x, y, 0, 0, 0.23 * this.effects.blood, FLESH)
    else {
      this.splitJet(x,y,z,Math.sin(x+y),Math.cos(x+y),.68,pressure,FLESH)
      for (let n = 0; n < 5 * pressure; n++) {
        const t = Math.random() * TAU
        this.poolFx('spark', x, y, z, Math.cos(t)*pressure, Math.sin(t)*pressure,
          (2 + Math.random() * 2.8)*pressure, 1.5, .076 * Math.sqrt(this.effects.blood), FLESH, true)
      }
    }
  }

  /** What the host does to the air and the floor, on top of the fire itself. */
  private hosted(event: CombatEvent) {
    this.host?.feel(event)
    const { x, y, source, power } = event
    const heavy = source === 'land' || source === 'knock' || source === 'tap' || source === 'stuck' || source === 'doom'
    if (heavy) {
      const many = source === 'doom' ? 26 : source === 'land' ? 12 : 9
      for (let i = 0; i < many; i++) {
        const a = Math.random() * TAU, v = 2.5 + Math.random() * 4.5
        this.poolFx('spark', x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5, 0.25, Math.cos(a) * v, Math.sin(a) * v, 3 + Math.random() * 4, 0.6, 0.11, i % 3 ? WATER : WHITE)
        if (i % 3 === 0) this.poolFx('smoke', x + Math.cos(a) * 0.7, y + Math.sin(a) * 0.7, 0.2, Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.7, 0.62, 0.5 + 0.12 * power, STONE)
      }
      this.poolFx('flare', x, y, 0.4, 0, 0, 0.1, 0.2, source === 'doom' ? 2.6 : 1.3, WATER)
    } else if (source === 'leap' || source === 'charge')
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * TAU
        this.poolFx('smoke', x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5, 0.15, Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.8, 0.5, 0.6, STONE)
      }
    else if (source === 'shut') this.poolFx('ring', x, y, 0.3, 0, 0, 0, 0.4, power, GOLD)
  }

  /** Load everyone this map will send, one at a time and in the order they come, while the fight is still small. */
  private nextDenizenCheck = 0
  private scout(sim: CombatSim) {
    if (sim.route && sim.elapsed > (sim.stage === 1 ? 64 : 16) && sim.tick >= this.nextDenizenCheck) {
      this.nextDenizenCheck = sim.tick + 60
      void this.bestiary.prepare(sim.burrow.species(sim.stage), this.creatures.crew)
    }
    const stage = sim.realm
    if (sim.route && sim.phase >= 2 && sim.tick % 60 === 0) this.creatures.prepare(wardenRite(stage, sim.afterIndex).body)
    if (sim.endless && sim.elapsed >= 30 && sim.tick % 60 === 0)
      this.creatures.prepare(rites[Math.min(STAGES, sim.depth + 1) - 1].body)
    const voyage = !!sim.keeper
    const all = this.creatures.rehearse(stage, voyage)
    if (all || sim.tick > 15 * 60) this.hunter.prepare()
    // Where memory is short the last of them wait until they are nearly due.
    if (sim.tick % 60 === 0)
      for (const breed of BREEDS)
        if (sim.elapsed > due(breed, stage, voyage) - 24 - SPECIES[breed].height * 2) this.creatures.prepare(breed)
    // The next depth brings new faces. They are ready before the stairs are.
    if (all && sim.endless && sim.elapsed > 30) this.creatures.rehearse(Math.min(STAGES, sim.depth + 1))
  }

  /** Draw one creature with its shadow and warning. False while its body is still loading. */
  private beast(enemy: Enemy, breed: Breed, heading: number, dt: number, cull: boolean, sim: CombatSim) {
    const species = fieldSpec(breed, enemy.raider)
    let visible = true
    if (cull) {
      this.bounds.center.set(enemy.x, enemy.z + species.height * 0.5, enemy.y)
      visible = this.view.intersectsSphere(this.bounds)
    }
    if (enemy.telegraph > 0 && enemy.strike !== undefined && !enemy.captainCast) {
      const s = species.strikes[enemy.strike] ?? species.strikes[0]
      const progress = 1 - enemy.telegraph / s.windup
      if (enemy.raider === 'thornbinder' && enemy.needles) {
        for (const lane of enemy.needles) {
          this.omens.add('line', lane.x, lane.y, lane.dx, lane.dy, s.reach, s.width, progress, ICHOR, 1, true)
          const yaw = Math.atan2(lane.dx, lane.dy)
          const r = .1 + .15 * progress
          this.draw(this.hostileRounds, lane.x, lane.y, THORN_HEIGHT + .08, .09, .09, r, yaw, ICHOR)
          this.draw(this.flares, lane.x, lane.y, THORN_HEIGHT + .08, r, r, r * 1.4, yaw, VENOM)
        }
      } else {
        const tint = enemy.raider === 'fencer' ? GOLD : s.shape !== 'volley' ? DANGER : breed === 'draconian' ? EMBER : STORM
        this.omens.add(
          s.shape, enemy.x, enemy.y, enemy.strikeX ?? 0, enemy.strikeY ?? 1,
          s.shape === 'leap' ? (enemy.strikeReach ?? s.reach) * Math.min(1, enemy.telegraph / FLIGHT) : s.reach,
          s.width, progress, tint, 1, true,
        )
      }
    }
    const finale = sim.finale ?? (enemy.warden && sim.queuedKeeper)
    if (!this.creatures.live(enemy, heading, dt, visible, finale)) return false
    if (!visible) return true
    const r = enemy.radius
    this.draw(this.shadows, enemy.x, enemy.y, 0.016, r * (1.5 - Math.min(0.6, enemy.z * 0.5)), 1, r * 1.35, heading)
    if (!sim.finale && enemy.statusTime > 0 && enemy.statusElement === 'electric')
      this.arcs(enemy, species.height * (enemy.bulk ?? 1) * 0.67, sim.tick)
    return true
  }

  /** The moment a creature's blow arrives: torn air, cracked ground or a cast flash. */
  private blow(event: CombatEvent) {
    const angle = Math.atan2(event.dx, event.dy)
    const reach = event.strikeReach ?? 2
    const height = SPECIES[event.breed!].height
    if (event.source === 'fencer') {
      const dash = event.strike === 'leap'
      const span = dash ? .87 : RAIDERS.fencer.strikes[1].width * 2
      this.flare.arc('blade', event.x, event.y, height * .44, angle, dash ? .84 : reach,
        .15, span, dash ? -.16 : .55, .19, GOLD, .89)
      return
    }
    if (event.source === 'thornbinder') return // Only the two live darts travel down the lanes.
    switch (event.strike) {
      case 'arc':
        if (event.breed === 'lizard') {
          this.flare.arc('blade', event.x, event.y, height*.53, angle, reach, .13, SPECIES.lizard.strikes[1].width*2, -.22, .14, AURA, .74)
          break
        }
        if (event.breed === 'draconian') {
          const span = SPECIES.draconian.strikes[1].width*2
          for (let i=0; i<3; i++)
            this.flare.arc('blade',event.x,event.y,height*.39+.13*i,angle,reach-.09*i,.16,span,.17,.22-i*.02,i === 1 ? GOLD : EMBER,.65)
          break
        }
        if (event.breed === 'frostseer') {
          // The warning has finished. Trace the same sector in ice,
          // then let a few wisps fall away without a second damage pulse.
          const half = SPECIES.frostseer.strikes[1].width
          this.flare.arc('blade', event.x, event.y, height*.52, angle, reach, .19, half*2, -.09, .18, FROSTBITE, .85)
          this.flare.arc('blade', event.x, event.y, height*.5, angle, reach*.83, .11, half*2, -.09, .25, WHITE, .48)
          const count = Math.round(7*this.effects.density)
          for (let i=0; i<count; i++) {
            const a = angle + half*(2*(i+.5)/count-1)
            const x = Math.sin(a), y = Math.cos(a)
            this.poolFx('smoke',event.x+x*reach*.84,event.y+y*reach*.84,height*.48,
              x*.46,y*.46,-.62,.39,.33,FROSTBITE)
          }
          break
        }
        for (let i = 0; i < 3; i++)
          this.flare.arc('blade', event.x, event.y, height * (0.4 + i * 0.07), angle, reach * (0.98 - i * 0.08), 0.32, i % 2 ? 2.4 : -2.4, 0.2 + i * 0.1, 0.2, RED, 0.5)
        break
      case 'line':
        this.flare.muzzle('harpoon', event.x, event.y, height * 0.42, event.dx, event.dy, reach * 0.42, reach * 1.05, 0.16, ICHOR, 0.4)
        break
      case 'volley':
        if (event.breed === 'draconian') {
          // A short descending plume bridges the snout and five actual
          // fire projectiles. Their own trails carry the rest of the fan.
          const x = event.x + event.dx*.85, y = event.y + event.dy*.85, z = height*.71
          this.poolFx('flare',x,y,z,0,0,.2,.26,1.14,EMBER,false,angle)
          const step = SPECIES.draconian.strikes[0].width
          for (let lane=-2; lane<=2; lane++) {
            const a = angle+lane*step, dx = Math.sin(a), dy = Math.cos(a)
            const speed = 5.2-.4*Math.abs(lane)
            this.poolFx('smoke',x,y,z,dx*speed,dy*speed,-3.9,.32,.54,lane ? EMBER : GOLD)
            if (Math.abs(lane) < 2 || this.effects.density >= .8)
              this.poolFx('spark',x,y,z,dx*speed,dy*speed,-2.8+Math.random(),.34,.09,STRAW)
          }
          break
        }
        this.poolFx('flare', event.x + event.dx * 0.6, event.y + event.dy * 0.6, height * 0.6, 0, 0, 0.2, 0.24, 1.3, STORM)
        break
      default: {
        // A slam or a landing kicks up the ground where it falls.
        const ahead = event.strike === 'disc' ? reach : 0
        const x = event.x + event.dx * ahead, y = event.y + event.dy * ahead
        const width = event.strike === 'disc' ? event.power : 0.9
        this.poolFx('ring', x, y, 0.1, 0, 0, 0, 0.34, width * 1.15, event.strike === 'disc' ? RED : STONE)
        const n = Math.round((event.strike === 'disc' ? 14 : 6) * this.effects.density)
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + Math.random() * 0.5, v = 1.6 + Math.random() * 2.6
          this.poolFx(i % 3 ? 'debris' : 'smoke', x + Math.cos(a) * width * 0.5, y + Math.sin(a) * width * 0.5, 0.12,
            Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 2 + Math.random() * 3 : 0.5, i % 3 ? 0.7 : 0.6, i % 3 ? 0.07 + Math.random() * 0.07 : 0.5, STONE)
        }
      }
    }
  }

  private readonly view = new THREE.Frustum()
  private readonly viewMatrix = new THREE.Matrix4()
  private readonly bounds = new THREE.Sphere(new THREE.Vector3(), 3.2)

  private castFlashShadow(x: number, y: number, radius: number) {
    const a = this.light, b = this.travel.lamp
    const ax = x - a.position.x, ay = y - a.position.z, bx = x - b.position.x, by = y - b.position.z
    const da = ax * ax + ay * ay, db = bx * bx + by * by
    const fa = a.intensity * Math.max(0, 1 - da / 15) / (1 + da)
    const fb = b.intensity * Math.max(0, 1 - db / 11) / (1 + db)
    const amount = Math.min(1, (Math.max(fa, fb) - 0.36) * 0.19)
    if (amount <= 0) return false
    const dx = fa >= fb ? ax : bx, dy = fa >= fb ? ay : by
    const d = Math.sqrt(fa >= fb ? da : db)
    const length = Math.min(d, 1, amount) * radius * 1.7
    if (length < 0.06) return false
    this.draw(this.shadows, x + dx * length / d, y + dy * length / d, 0.015,
      radius * 0.76, 1, length + 0.18, Math.atan2(dx, dy))
    return true
  }

  /** Read the simulation's anchors directly. All pieces share existing batches. */
  private drawSky(sim: CombatSim) {
    const { fall: f, cloud: c, bee: b } = sim.sky
    const clock = sim.elapsed
    if (f.age >= 0) {
      const t = f.age / 24
      const angle = t * Math.PI
      const offset = f.pendulum ? Math.sin((t - 1) * Math.PI) * (t < 1 ? 1.9 : 1.3) : 0
      const x = f.x + f.dx * offset,
        y = f.y + f.dy * offset
      const z = 0.55 + (t < 1 ? 5.3 * (1 - t * t) : offset * 1.6)
      const tint = f.eclipse ? SUN : GOLD
      this.draw(this.auras, f.x, f.y, 0.09, f.r, 1, f.r, 0, tint)
      if (f.eclipse) this.draw(this.rings, f.x, f.y, 0.11, f.core, 1, f.core, 0, HOT_CORE)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + angle
        const dx = Math.cos(a),
          dy = Math.sin(a)
        this.drawLine(
          f.x + dx * f.r,
          f.y + dy * f.r,
          0.12,
          f.x + dx * f.r * 0.87,
          f.y + dy * f.r * 0.87,
          0.12,
          0.04,
          tint,
        )
      }
      this.draw(this.shadows, x, y, 0.024, 1.2, 1, 1.2, 0)
      if (f.eclipse) {
        // Counter-rotating corona and an occluding black sun.
        this.draw(this.sunDiscs, x, y, z, 1.18, 1, 1.18, angle * 2, WHITE, 0.19)
        this.draw(this.sunDiscs, x, y, z, 1.05, 1, 1.05, -angle, GOLD, -0.19)
        this.draw(this.shots, x, y, z + 0.05, 0.61, 0.56, 0.61, angle, HOT_CORE)
        this.draw(this.shots, x + 0.02, y, z + 0.16, 0.56, 0.52, 0.56, -angle, CHARRED)
        this.draw(this.flares, x, y, z, 2.9, 1.2, 2.9, 0, SUN)
        this.draw(this.auras, x, y, z, 0.92, 1, 0.92, angle, GOLD, 0.65)
      } else {
        // Dark, faceted bronze with a brass foot and a bright ring around the eye.
        this.draw(this.debris, x, y, z, 0.94, 1.09, 0.94, angle, COPPER)
        this.draw(this.shots, x, y, z - 0.34, 0.7, 0.16, 0.7, angle, GOLD)
        this.draw(this.shots, x, y, z - 0.29, 0.68, 0.15, 0.68, angle, COPPER)
        this.draw(this.shots, x, y, z + 0.53, 0.46, 0.17, 0.46, angle, GOLD)
        this.draw(this.shots, x, y, z + 0.59, 0.36, 0.18, 0.36, angle, CHARRED)
        this.draw(this.sparks, x, y, z + 0.76, 0.18, 0.34, 0.18, angle, HOT_CORE)
      }
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + angle
        const u = Math.sin(a), v = Math.cos(a)
        if (!f.eclipse) this.draw(this.sparks, x + .52*u, y + .52*v, z + .08, .1, .78, .12, a, GOLD, -.27)
        const r = f.eclipse ? .96 : .71
        this.drawLine(x+r*u, y+r*v, z, x+r*u, y+r*v, z+.6+t*(i%3)*.65, .025, tint)
      }
      if (f.pendulum) this.drawLine(x, y, z + 0.35, f.x, f.y, 6.3, 0.045, GOLD)
    }
    if (c.age >= 0) {
      const returning = c.age > 36 + c.pause,
        poised = c.age >= 36 && !returning
      this.draw(this.auras, c.x, c.y, 0.07, 0.39, 1, 0.39, clock, WATER)
      for (let i = 0; i < c.count; i++) {
        const g = c.grains[i],
          tint = returning ? GOLD : poised ? WHITE : WATER
        const z = 0.56 + 0.12 * Math.sin(clock * 10 + i)
        const tail = poised ? 0 : returning ? -0.46 : 0.43
        if (tail) this.drawLine(g.x, g.y, z, g.x - g.dx * tail, g.y - g.dy * tail, z, 0.026, tint)
        this.draw(this.sparks, g.x, g.y, z, c.width, 0.18, 0.32, Math.atan2(g.dx, g.dy), tint, 0, clock * 10)
        this.draw(this.flares, g.x, g.y, z, 0.48, 0.42, 0.48, 0, tint)
        if (tail) {
          this.draw(this.sparks, g.x-g.dx*tail, g.y-g.dy*tail, z, .06, .06, .09, clock, HOT_CORE)
          this.draw(this.sparks, g.x-g.dx*tail*1.5, g.y-g.dy*tail*1.5, z, .04, .04, .05, clock, GOLD)
        }
      }
    }
    if (b.age >= 0) {
      const z = 1.04 + Math.sin((b.age * Math.PI) / 18) * 0.85
      const heading = Math.atan2(b.x - b.from.x, b.y - b.from.y)
      for (let i = 0; i < (b.twin ? 2 : 1); i++) {
        const drift = b.twin ? (i ? 1 : -1) * 0.42 * Math.sin((Math.PI * b.age) / 18) : 0
        const x = b.x + drift * Math.cos(heading),
          y = b.y - drift * Math.sin(heading)
        this.draw(this.debris, x, y, z, 0.245, 0.26, 0.56, heading, GOLD)
        this.draw(this.sparks, x, y, z, 0.27, 0.29, 0.14, heading, CHARRED)
        const u = Math.sin(heading), v = Math.cos(heading)
        this.draw(this.shots, x+.23*u, y+.23*v, z, .13, .12, .15, heading, CHARRED)
        this.draw(this.shots, x-.18*u, y-.18*v, z, .16, .15, .16, heading, GOLD)
        this.draw(this.flares, x, y, z, 0.73, 0.48, 0.71, heading, GOLD)
        for (let k=1; k<=4; k++)
          this.draw(this.sparks, x-k*.19*u, y-k*.19*v, z-.04*k, .075/k, .065/k, .16/k, heading, HOT_CORE)
        for (let side = -1; side <= 1; side += 2)
          this.draw(
            this.sparks,
            x + side * 0.28 * Math.cos(heading),
            y - side * 0.28 * Math.sin(heading),
            z + 0.12,
            0.45,
            0.07,
            0.22,
            heading,
            WHITE,
            0,
            side * (0.4 + 0.68 * Math.sin(clock * 63)),
          )
      }
    }
    const e = sim.sky.marked()
    if (e && !sim.sky.merged) {
      const z = e.z + 1.1,
        r = 0.28 + 0.035 * Math.sin(clock * 8)
      this.draw(this.auras, e.x, e.y, z, r, 1, r, clock, GOLD, 0.88)
      this.draw(this.sparks, e.x, e.y, z, 0.13, 0.24, 0.13, clock * 3, HOT_CORE)
    }
  }

  sync(sim: CombatSim, dt: number, camera?: THREE.Camera) {
    // Use the last rendered camera with a generous margin for camera motion.
    // Always simulate every foe and keep distant attack warnings visible.
    const cull = camera && sim.enemyCount > 16
    if (cull) this.view.setFromProjectionMatrix(this.viewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    this.consume(sim)
    this.light.intensity *= Math.exp(-dt * 12)
    for (let i = 0; i < this.batches.length; i++) this.batches[i].count = 0
    for (let i = 0; i < this.runes.meshes.length; i++) this.runes.meshes[i].count = 0
    this.shelf.begin()
    // RingView solves the actor against the animated boss. A second locomotion pose here
    // would reset the cloth clock and overwrite the sword trail between each contact.
    if (sim.burrow.grip.active) this.mawPose(sim, dt)
    else if (sim.finale) this.wardenPose(sim.finale, dt)
    else if (!sim.guardian?.finishing) {
      if (this.ringClock >= 0) {
        this.ringClock = -1
        this.previousTick = undefined
      }
      this.animateHero(sim, dt)
    }
    if (sim.route || sim.endless) this.scout(sim)
    else if (!sim.perimeter && !sim.pursuit && !sim.passage && (sim.tick <= 1 || sim.tick % 60 === 0))
      this.creatures.prepare(wardenRite(sim.realm, sim.afterIndex).body)
    this.spill = Math.round(120 * this.effects.density)
    this.creatures.gore = this.effects.blood
    this.creatures.begin(dt, sim.player.x, sim.player.y, sim.finale?.foe)
    this.brood?.batch.begin()
    this.brood?.heavies.begin()
    this.omens.begin(dt, sim.player.x, sim.player.y)
    this.spoils.begin(sim.elapsed)
    // The tableau has its own clock. A coin, arrow or spell suspended on
    // the field tick would sit between the lens and Liv for both prompts.
    // Keep ownership, timers and the physical player position untouched.
    const closeup = !!sim.finale || !!sim.guardian?.finishing
    if (closeup) this.terrainView.root.visible = false
    else {
      this.shelf.field(sim)
      this.terrainView.field(sim.terrainPowers.active, sim.tick)
    }
    this.flies.begin(dt)
    this.bestiary.begin(dt)
    if (!closeup && (sim.route || sim.endless)) this.sweep(sim)
    if (dt > 0 && this.signTick !== sim.tick) this.kindle(sim)
    if (!closeup && sim.traps.length) this.spoils.field(sim, this.omens)
    this.hunter.begin(dt, sim.enemyCount, this.effects.blood, this.hunterTrace)
    const sample = dt > 0 && this.trailTick !== sim.tick
    if (sample) this.trailTick = sim.tick

    // Keep infrequent weapon and warning branches out of the per-enemy loop.
    const mound = sim.burrow
    if (!closeup && mound.waiting) {
      this.omens.add('disc', mound.x, mound.y, 0, 1, 0, .68, 1 - (mound.due - sim.tick) / 60, DANGER, .85, true)
      if (sample && sim.tick % 6 === 0)
        this.poolFx('smoke', mound.x, mound.y, .06, .16, 0, .68, .47, .38, GOLD)
    }
    this.drawEnemies(sim, dt, !!cull, sample)
    if (this.host) {
      this.host.root.visible = !sim.finale
      if (this.host.root.visible) this.host.draw(sim, dt, this.omens)
    }
    this.creatures.finish(dt, cull ? this.view : undefined)
    this.flies.finish(dt, sim)
    if (!closeup && sim.rift) {
      const { x, y, ticks, radius } = sim.rift
      this.omens.add('disc', x, y, 0, 1, 0, radius, 1 - ticks / 52, DANGER, 1, true)
    }
    this.omens.finish()

    this.travel.begin(sim.player.x, sim.player.y, dt)
    if (!closeup) this.drawPowers(sim, sample)
    if (!closeup && sim.projectileCount) this.drawProjectiles(sim, sample)
    // Live shots get first claim on the existing wood and feather batches.
    if (!closeup) for (let slot = 0; slot < sim.shafts.pins.length; slot++) {
      const a = sim.shafts.pins[slot]
      if (a.until <= sim.tick || a.target && (!a.target.active || a.target.generation !== a.generation)) continue
      const life = Math.min(1, (a.until - sim.tick) / 18)
      const age = Math.max(0, sim.tick - sim.behind - a.born)
      const radius = (a.weapon === 'longbow' ? .054 : .065) * life
      const length = (a.weapon === 'longbow' ? .89 : .65) * life
      const flex = age < 18 ? .14 * Math.sin(age * 1.44) * (1-age/18) ** 2 : 0
      this.draw(this.rounds[roundShape(a.weapon, a.ammo)!], a.x, a.y, a.z + (a.target?.z ?? 0),
        radius, radius, length, a.angle, NEUTRAL, flex - .052)
    }

    // Project a short, soft secondary shadow away from the stronger nearby light.
    // These are extra instances in the floor contact pass, never six shadow faces per lamp.
    if (this.light.intensity > 2 || this.travel.lamp.intensity > 2) {
      this.castFlashShadow(sim.player.x, sim.player.y, 0.56)
      let budget = 12
      for (let slot = 0; slot < sim.enemies.length; slot++) {
        const foe = sim.enemies[slot]
        if (foe.z > 0.45 || !foe.active) continue
        if (this.castFlashShadow(foe.x, foe.y, foeSize(foe) * 0.58) && --budget === 0) break
      }
    }

    if (!closeup) {
      this.drawPickups(sim, dt, sample)
      this.drawObjectives(sim)
    }
    this.runes.finish()

    if (this.image?.visible) {
      const left = sim.lureUntil - sim.tick
      this.image.visible = !closeup && left > 0
      this.image.material.opacity = Math.max(0, Math.min(0.48, left / 45))
    }
    this.pets.root.visible = this.steel.root.visible = this.rites.root.visible = !closeup
    if (!closeup) this.pets.update(sim, dt)
    if (!closeup && sim.pet) {
      this.tend(sim.pet, dt)
      const cue = sim.petSignal
      if (cue.until > sim.tick && !sim.inCamp) {
        const tone = cue.kind === 'danger' ? RED : cue.kind === 'scent' ? STRAW : FROSTBITE
        const radius = 0.52 + 0.09 * Math.sin(sim.tick * 0.16)
        this.draw(this.rings, cue.x, cue.y, 0.11, radius, 1, radius, 0, tone)
        const dx = cue.x - sim.player.x,
          dy = cue.y - sim.player.y,
          d = Math.hypot(dx, dy)
        if (d > 1.8)
          for (let i = 0; i < 3; i++) {
            const t = (0.9 + i * 0.32) / d,
              size = 0.07 + i * 0.04
            this.draw(this.rings, sim.player.x + dx * t, sim.player.y + dy * t, 0.12, size, 1, size, 0, tone)
          }
      }
    }

    this.stepFallen(dt, sim.enemyCount)
    this.brood?.pieces.step(dt)
    this.brood?.batch.finish()
    this.brood?.heavies.finish()
    this.stepPieces(dt)
    this.stepMarks(sim, dt)
    this.stepFx(dt)
    // Blood turned off in the settings takes what already lies there with it.
    if (this.effects.blood <= 0 && this.gore.count) this.gore.clear()
    if (!closeup) {
      this.steel.update(sim, dt)
      this.rites.update(sim, dt)
    }
    this.spoils.finish()
    this.shelf.finish()
    this.dripTick = sim.tick
    this.gore.step(dt, this.daylight)
    this.strokes.step(dt, this.effects.density)
    this.flare.step(dt)
    this.blaze.step(dt)
    this.bloodied = Math.max(0, this.bloodied - dt * 0.55)
    for (let slot = 0; slot < this.batches.length; slot++) {
      const mesh = this.batches[slot]
      // An empty InstancedMesh still enters Three's sort and material setup
      // before the renderer notices its zero draw count. Cull it up front.
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      if (mesh instanceof ReactionMesh) {
        upload(mesh.instanceMatrix, 0, mesh.count)
        mesh.flushColors()
      } else uploadBatch(mesh)
    }
  }

  private drawEnemies(sim: CombatSim, dt: number, cull: boolean, sample: boolean) {
    for (let slot = 0; slot < sim.enemies.length; slot++) {
      const enemy = sim.enemies[slot]
      if (sim.finale && enemy !== sim.finale.foe) continue
      if (!enemy.active || enemy === sim.guardian?.foe) continue
      const ram = enemy.kind === 'ram'
      const aerial = enemy.shrike && !enemy.crippled
      const charging = (ram || aerial) && (enemy.chargeTime ?? 0) > 0
      const size = foeSize(enemy)
      const held = enemy.held > 0
      if (!held) this.heldAt[enemy.id] = -1
      let heading =
        (enemy.breed && enemy.strike !== undefined) || holdsCut(enemy)
          ? Math.atan2(enemy.strikeX ?? 0, enemy.strikeY ?? 1)
          : enemy.volley || (enemy.telegraph > 0 && sim.lockedVolley(enemy)) || ((ram || aerial) && (charging || enemy.followThrough || enemy.telegraph > 0) && (enemy.chargeX || enemy.chargeY))
          ? Math.atan2(enemy.chargeX ?? 0, enemy.chargeY ?? 0)
          : enemy.gesture || (sim.host.here && enemy.guise === 'bockfot')
          ? Math.atan2(sim.host.dx, sim.host.dy)
          : Math.atan2(sim.player.x - enemy.x, sim.player.y - enemy.y)
      if (held) {
        // Frozen in the middle of a step: the pose stays, and so does the way it was facing.
        if (this.heldAt[enemy.id]! < 0) {
          this.heldAt[enemy.id] = sim.elapsed
          this.heldFacing[enemy.id] = heading
        }
        heading = this.heldFacing[enemy.id]!
      }
      if (enemy.warden?.shoulder !== undefined) heading = enemy.warden.shoulder
      if (sim.finale) heading = sim.finale.pose().orbit
      const beat = held ? 0 : sim.finale ? dt * 0.24 : dt
      if (this.smears[enemy.id]?.time) this.slides(enemy, dt)
      if (enemy.gilded) {
        this.spoils.scarab(enemy, sim.elapsed)
        this.draw(this.shadows, enemy.x, enemy.y, 0.016, 0.52, 1, 0.6, heading)
        // Gold dust falls from it wherever it goes.
        if (sample && sim.tick % 3 === 0)
          this.poolFx('spark', enemy.x + (Math.random() - 0.5) * 0.6, enemy.y + (Math.random() - 0.5) * 0.6, enemy.z + 0.3, 0, 0, -0.5, 0.55, 0.035 + Math.random() * 0.04, GOLD)
        continue
      }
      if (enemy.wound) this.drip(enemy, sim)
      if (enemy.denizen) {
        const hunt = sim.burrow, kit = denizens[enemy.denizen]
        this.bestiary.live(enemy, hunt, hunt.grip.active ? this.jaw : undefined)
        if (hunt.grip.active) continue
        this.draw(this.shadows, enemy.x, enemy.y, .016, kit.radius * 1.35, 1, kit.radius * 1.45, hunt.bearing)
        if (enemy.telegraph > 0) {
          const t = 1 - enemy.telegraph / kit.wind, x = Math.sin(hunt.bearing), y = Math.cos(hunt.bearing)
          if (enemy.denizen === 'worm')
            this.omens.add('line', enemy.x, enemy.y, x, y, hunt.travel + .52, .72, t, DANGER, .76, true)
          else {
            const adder = enemy.denizen === 'snake'
            this.omens.add(adder ? 'arc' : 'line', enemy.x, enemy.y, x, y, kit.reach, adder ? .61 : .84, t, DANGER, .82, true)
          }
        }
        if (enemy.statusTime > 0 && enemy.statusElement === 'electric') this.arcs(enemy, 1, sim.tick)
        continue
      }
      if (enemy.bug) {
        let visible = true
        if (cull) {
          this.bounds.center.set(enemy.x, enemy.z + 0.5, enemy.y)
          visible = this.view.intersectsSphere(this.bounds)
        }
        this.flies.live(enemy, sim, dt, visible)
        // A bite at the edge can still reach into the frame.
        if (sim.flies.state[enemy.id] === FLYING.bite) {
          const a = sim.flies.course[enemy.id]!
          this.omens.add('arc', enemy.x, enemy.y, Math.cos(a), Math.sin(a), 1.85, .62, 1 - enemy.telegraph / .5, DANGER, .9, true)
        }
        if (!visible) continue
        const wide = enemy.radius * (1.25 - Math.min(0.4, enemy.z * 0.25))
        this.draw(this.shadows, enemy.x, enemy.y, 0.016, wide, 1, wide * 1.35, Math.PI / 2 - sim.flies.course[enemy.id]!)
        if (enemy.statusTime > 0 && enemy.statusElement === 'electric') this.arcs(enemy, 0.8, sim.tick)
        continue
      }
      const body = enemy.breed ?? enemy.guise
      const risen = !!body && this.beast(enemy, body, heading, beat, cull, sim)
      // A plain foe still shows the short warning of its kind.
      if (risen && (enemy.breed || enemy.telegraph <= 0)) continue
      if (!risen && cull && !charging && !enemy.telegraph && !enemy.hunter && size < 2) {
        this.bounds.center.set(enemy.x, enemy.z + 1, enemy.y)
        if (!this.view.intersectsSphere(this.bounds)) continue
      }
      if (!risen) {
        const weaver = isWeaver(enemy)
        if (weaver) this.weavers.live(enemy, heading, beat)
        else if (enemy.hunter) this.hunter.draw(enemy, heading, beat, this.effects.blood)
        else if (enemy.practiceDummy)
          this.foes.live(enemy, heading, held ? this.heldAt[enemy.id]! : sim.elapsed, beat)
        else continue
        if (enemy.statusTime > 0 && enemy.statusElement === 'electric') this.arcs(enemy, size, sim.tick)
        this.draw(this.shadows, enemy.x, enemy.y, 0.016, size * 0.64, 1, size * (ram || weaver ? 0.91 : 0.57), heading)
      }
      if (aerial && charging && sample && sim.tick % 2 === 0) {
        this.poolFx('spark', enemy.x, enemy.y, enemy.z + 0.47, -Math.sin(heading) * 3, -Math.cos(heading) * 3, 0.6, 0.22, 0.06, GOLD)
      } else if (charging && sample && sim.tick % 3 === 0) {
        this.poolFx('smoke', enemy.x, enemy.y, 0.17, -Math.sin(heading), -Math.cos(heading), 0.7, 0.37, 0.68, STONE)
      }
      // beast() already submitted its warning, even if its model is still loading.
      if (enemy.telegraph > 0 && !(body && enemy.strike !== undefined)) this.drawWarning(sim, enemy, heading)
    }
  }

  private drawWarning(sim: CombatSim, enemy: Enemy, heading: number) {
    const seer = enemy.kind === 'seer'
    const x = Math.sin(heading), y = Math.cos(heading)
    const duration = enemy.warningDuration || (seer ? .72 : .46)
    const progress = 1 - enemy.telegraph / duration
    // Exactly one footprint per action. A swipe is never also a charge.
    if (enemy.shrike && !enemy.crippled) {
      this.omens.add('line', enemy.x, enemy.y, x, y, dive.reach, enemy.radius + .14,
        1 - enemy.telegraph / dive.warning, GOLD, 1, true)
      return
    }
    if (enemy.swiping) {
      this.omens.add('arc', enemy.x, enemy.y, x, y, claw.reach, claw.halfAngle, progress, DANGER, 1, true)
      return
    }
    if (enemy.kind === 'ram') {
      this.omens.add('line', enemy.x, enemy.y, x, y, RAM_REACH * legSpeed(enemy.missingLegs),
        enemy.radius + .18, progress, DANGER, 1, true)
      return
    }
    if (sim.route && sim.lockedVolley(enemy)) {
      // A committed centre line and two short edges show the fan without
      // drawing seven full-length beams through neighbouring attackers.
      const centre = Math.atan2(enemy.chargeY!, enemy.chargeX!)
      this.aimLineFrom(enemy.x, enemy.y, centre, enemy.radius, seer ? 6.4 : 4.2, progress, seer ? STORM : METEOR)
      if (seer) {
        this.aimLineFrom(enemy.x, enemy.y, centre + volleyOffset(0, 7), enemy.radius, 2.4, progress, STORM)
        this.aimLineFrom(enemy.x, enemy.y, centre + volleyOffset(6, 7), enemy.radius, 2.4, progress, STORM)
      }
      return
    }
    if (sim.glassVolley(enemy.kind)) {
      const count = seer ? 7 : sim.stage
      const center = Math.atan2(enemy.chargeY!, enemy.chargeX!)
      for (let i = 0; i < count; i++) {
        const angle = center + volleyOffset(i, count)
        this.aimLineFrom(enemy.x, enemy.y, angle, enemy.radius, 11, progress, seer ? STORM : METEOR)
      }
      return
    }
    if (enemy.kind === 'boss' && sim.route && enemy.volley) {
      const plan = enemy.volley
      if (plan.slam && enemy.warden) {
        this.omens.add('disc', enemy.warden.impactX, enemy.warden.impactY, x, y, 0,
          maceRadius, 1 - enemy.telegraph / plan.windup, STORM, 1, true, plan.macePeak ? maceCore : 0)
        return
      }
      const flank = plan.flank ?? 0
      const source = enemy.warden?.channel ?? enemy
      const originX = source.x - (enemy.chargeY ?? 0) * flank
      const originY = source.y + (enemy.chargeX ?? 0) * flank
      const extent = plan.inward ? convergenceRadius : wardenReach
      const angle = Math.atan2(enemy.chargeY ?? 0, enemy.chargeX ?? 0)
      const tint = plan.element === 'electric' ? STORM : plan.element === 'fire' ? METEOR : WATER
      for (const offset of plan.offsets)
        this.aimLineFrom(originX, originY, angle + offset, plan.inward ? extent : enemy.radius, plan.inward ? enemy.radius : extent,
          1 - enemy.telegraph / plan.windup, tint)
      return
    }
    if (seer || enemy.kind === 'shooter' || enemy.kind === 'boss' || (enemy.kind === 'wing' && !enemy.crippled)) {
      // Unlocked shots can still track Liv. Show aim, not a committed damage lane.
      const range = seer ? 6.4 : enemy.kind === 'shooter' ? 3.2 : enemy.kind === 'boss' ? 5.2 : 1.5
      this.omens.add('ray', enemy.x + x * enemy.radius, enemy.y + y * enemy.radius,
        x, y, range, .06, progress, seer ? STORM : DANGER, 1, true)
      return
    }
    if (enemy.cutAngle) {
      // The centre of Liv's stance must clear the fan. Use the locked
      // weapon vector even when the actor is culled or still turning.
      this.omens.add('arc', enemy.x, enemy.y, enemy.strikeX!, enemy.strikeY!,
        enemy.radius + sim.player.radius + .5, enemy.cutAngle, progress, DANGER, .92, true)
      return
    }
    // A regular swing checks distance in every direction. Draw the edge
    // Liv's body must clear, without a second pulsing ring or facing beam.
    const reach = enemy.radius + (enemy.kind === 'brute' ? .55 : .32) + .18
    this.omens.add('disc', enemy.x, enemy.y, x, y, 0, reach, progress, DANGER, .92, true)
  }

  private aimLineFrom(originX: number, originY: number, angle: number, from: number, to: number, progress: number, tint: THREE.Color) {
    const x = Math.cos(angle), y = Math.sin(angle), sign = to < from ? -1 : 1
    this.omens.add('ray', originX + x * from, originY + y * from, x * sign, y * sign,
      Math.abs(to - from), .06, progress, tint, 1, true)
  }

  /** Follow the same endpoints used by the hit test. All five weapons
   * borrow existing instance batches and leave no geometry behind. */
  private drawAutoRelics(sim: CombatSim) {
    for (const f of sim.autoRelics.active) {
      const { spec:s, x,y,dx,dy,age } = f
      const a = Math.atan2(dx,dy)
      switch (s.id) {
        case 'sunwheel': {
          const spin = age*.41, z = .91+.09*Math.sin(spin*.37)
          this.draw(this.sunDiscs,x,y,z,s.r,1,s.r,spin,f.returning ? GOLD : COPPER,.14)
          this.draw(this.rings,x,y,z+.04,s.r*.69,1,s.r*.69,-spin,GOLD)
          this.draw(this.shots,x,y,z+.05,.14,.09,.14,spin,HOT_CORE)
          this.draw(this.flares,x,y,z,s.r*1.76,.56,s.r*1.76,spin,s.pair ? SUN : GOLD)
          break
        }
        case 'bonefan': {
          const z = .92-.16*(f.distance/s.reach)**2
          this.draw(this.sparks,x,y,z,s.r,s.r,.48,a,STRAW,0,age*.5)
          this.drawLine(x-dx*.09,y-dy*.09,z,x-dx*.61,y-dy*.61,z,.029,s.pair ? RIME : COPPER)
          this.draw(this.sparks,x+dx*.17,y+dy*.17,z,.06,.06,.22,a,WHITE)
          break
        }
        case 'frostchain': {
          const px = sim.player.x, py = sim.player.y
          const links = Math.min(12,Math.floor(f.distance/.39))
          this.drawLine(px,py,1,x,y,.83,.03,FROSTBITE)
          for (let i=1; i<=links; i++) {
            const u = i/(links+1)
            this.draw(this.rings,px+(x-px)*u,py+(y-py)*u,1-.17*u,.085,1,.14,a,i%2 ? WHITE : RIME,0,i%2 ? .35 : 1.24)
          }
          this.draw(this.sparks,x,y,.83,s.r,.16,.51,a,FROSTBITE)
          this.draw(this.sparks,x-dx*.14,y-dy*.14,.83,s.r,.1,.25,a+1.06,WHITE)
          this.draw(this.flares,x,y,.83,.52,.46,.64,a,s.pair ? AURA : RIME)
          break
        }
        case 'scarab': {
          const wave = age*.38+f.key, z = 1+.17*Math.sin(wave)
          const beat = Math.sin(age*.87+f.key)
          this.draw(this.shots,x,y,z,.17,.13,.24,a,GOLD,0,.16*Math.sin(wave))
          this.draw(this.debris,x+dx*.09,y+dy*.09,z+.04,.12,.1,.13,a,VENOM)
          for (let side=-1; side<=1; side+=2) {
            const spread = side*(.14+.04*beat)
            this.draw(this.sparks,x+dy*spread,y-dx*spread,z+.04+.09*beat,.15,.035,.23,a-side*.61,s.pair ? AURA : STRAW,0,-side*beat)
          }
          this.drawLine(x-dx*.14,y-dy*.14,z,x-dx*.53,y-dy*.53,z-.05,.032,VENOM)
          break
        }
        case 'prismray': {
          if (!age) break
          const width = s.r*Math.min(1,(11-age)*.18)
          this.drawLine(f.startX,f.startY,1,x,y,1,width*.39,WHITE)
          for (let side=-1; side<=1; side+=2) {
            const u = side*width*.85
            this.drawLine(f.startX+dy*u,f.startY-dx*u,1,x+dy*u,y-dx*u,1,width*.27,side < 0 && s.pair ? SUN : STORM)
          }
          this.draw(this.sparks,f.startX,f.startY,1,width,.46,width,age*.27,STORM)
          this.draw(this.flares,x,y,1,width*2.7,.54,width*2.7,a,STORM)
          break
        }
      }
    }
  }

  /** The simulation owns every centre, launch offset and contact radius. Build
   * silhouettes in the same queues as live shots; no scene nodes per cast. */
  private drawFieldArms(sim: CombatSim) {
    for (const f of sim.fieldStrikes.active) {
      const { p, x, y, z, ox, oy, age, dx, dy } = f
      if (age < 0 && p.id !== 'waspnest' && !(p.id === 'ghostbow' && age > -p.duration)) continue
      const a = Math.atan2(dx,dy)
      const u = Math.min(1,age/p.duration)
      switch (p.id) {
        case 'stormheron': {
          const t = age/p.duration
          const turn = Math.max(0, Math.min(1, (t-.81)/.38))
          const yaw = a + Math.PI * turn*turn*(3-2*turn)
          const flap = Math.sin(t*7.7) * .46 + .15
          const bank = Math.sin(turn*Math.PI) * .68
          const tilt = Math.max(-.55,Math.min(.55,(t<=1 ? 1-2*t : 3-2*t)*.46))
          const size = .63 + p.r*.54
          this.draw(this.armModels.bird,x,y,z,size,size,size,yaw,undefined,tilt,bank)
          // Flip the opposite wing by turning it over, keeping instance
          // scales positive so Three's shared face culling stays correct.
          this.draw(this.armModels.wings,x,y,z,size,size,size,yaw,undefined,tilt,bank+flap)
          this.draw(this.armModels.wings,x,y,z,size,size,size,yaw,undefined,tilt,bank+Math.PI-flap)
          this.drawLine(x,y,z,x-Math.sin(yaw)*size,y-Math.cos(yaw)*size,z+.23,.034,WATER)
          break
        }
        case 'saltspire': {
          if (age < p.duration) {
            this.draw(this.auras,x,y,.058,p.r*u,1,p.r*u,0,RIMED)
          } else {
            this.draw(this.armModels.salt,x,y,0,p.r,z,p.r,a+.77*f.index)
          }
          break
        }
        case 'knifeflight': {
          const roll = age*.41+f.index
          this.draw(this.armModels.knife,x,y,z,1,1,1,a,undefined,0,roll)
          this.drawLine(x-dx*.44,y-dy*.44,z,x-dx*.96,y-dy*.96,z+.04,.023,RIMED)
          break
        }
        case 'stormlash': {
          const sweep = lashAngle(f,age)
          const right = Math.cos(sweep), front = Math.sin(sweep)
          let ax=ox,ay=oy,az=1.1
          // The ripple travels towards the tip. Both ends are pinned.
          for (let k=1; k<=13; k++) {
            const v=k/13, envelope=Math.sin(v*Math.PI)
            const ripple=.175*envelope*Math.sin(v*11-age*.84)
            const bx=ox+right*p.reach*v-front*ripple,by=oy+front*p.reach*v+right*ripple
            const bz=.98+.19*envelope*Math.cos(v*10-age*.75)
            this.drawLine(ax,ay,az,bx,by,bz,.086-.054*v,k%3 ? STORM : WHITE)
            ax=bx; ay=by; az=bz
          }
          this.draw(this.sparks,ax,ay,az,.088,.082,.24,Math.atan2(front,-right),WHITE)
          this.draw(this.flares,ax,ay,az,.51,.51,.51,0,STORM)
          break
        }
        case 'fusepot': {
          if (age>=p.duration) break
          const spin = age*.36, lead = .23*Math.sin(spin)
          const sx=x+dx*lead,sy=y+dy*lead,sz=z+.24*Math.cos(spin)
          this.draw(this.armModels.grenade,x,y,z,1,1,1,a,undefined,spin)
          this.drawLine(x,y,z,sx,sy,sz,.05,STRAW)
          this.draw(this.shots,sx,sy,sz,.049,.049,.049,0,HOT_CORE)
          this.draw(this.flares,sx,sy,sz,.16+.2*u,.25,.23,0,SUN)
          this.draw(this.auras,f.tx,f.ty,.065,p.r,1,p.r,0,COPPER)
          break
        }
        case 'skyaxe': {
          const spin = (1-u)*TAU*1.5
          this.draw(this.armModels.axe,x,y,z+.45,1,1,1,a,undefined,-spin,.16*Math.sin(spin))
          const back = p.form ? p.span : .95
          this.drawLine(f.tx-dx*back,f.ty-dy*back,.07,f.tx+dx*p.span,f.ty+dy*p.span,.07,.044,GOLD)
          break
        }
        case 'ghostbow': {
          // A single draw between shots. The bow is a spectral emplacement,
          // so its limbs stay at the launch point even as Liv moves on.
          if (age <= 0 || (f.index === p.count - 1 && age < 5)) {
            const pull = age < 0 ? 1 + age / p.duration : Math.max(0, 1 - age * .72)
            const centreX = ox + dx * .46, centreY = oy + dy * .46
            const nock = .45 * pull
            for (let side = -1; side <= 1; side += 2) {
              let bx = centreX + dx * .29, by = centreY + dy * .29
              for (let k = 1; k <= 4; k++) {
                const v = k / 4
                const limb = .29 * Math.cos(v * 1.91) - .095 * pull * v
                const tx = centreX + dx * limb + dy * .71 * side * v
                const ty = centreY + dy * limb - dx * .71 * side * v
                this.drawLine(bx,by,1.42,tx,ty,1.42,.09 - .04 * v,k === 4 ? WHITE : AURA)
                bx = tx
                by = ty
              }
              this.drawLine(centreX - dx * nock,centreY - dy * nock,1.42,bx,by,1.42,.025,WHITE)
            }
          }
          if (age <= 0) break
          this.drawLine(x-dx*.77,y-dy*.77,z,x,y,z,.046,AURA)
          this.draw(this.sparks,x,y,z,.128,.052,.23,a,WHITE)
          this.draw(this.sparks,x-.74*dx,y-.74*dy,z,.11,.025,.18,a,AURA)
          this.draw(this.flares,x,y,z,.33,.23,.47,a,AURA)
          break
        }
        case 'ramshead': {
          const h = .83+.11*Math.sin(u*Math.PI)
          const w = p.r
          this.draw(this.armModels.ram,x,y,h,w,w,w,a,undefined,-.27+.58*u)
          for (let side=-1;side<=1;side+=2) {
            const bx=x+dy*w*.55*side, by=y-dx*w*.55*side
            const trail = Math.min(1.7,p.reach*u*u)
            this.drawLine(bx,by,h,bx-dx*trail,by-dy*trail,h,.05,GOLD)
          }
          break
        }
        case 'glassharp': {
          const r=p.reach*u
          if (!r) break
          const c=f.index ? FROSTBITE : WRAITH_GLOW
          this.draw(this.auras,ox,oy,.13+.12*f.index,r,1,r,0,c)
          for (let k=0;k<8;k++) {
            const angle=k*TAU/8+.17*f.index, bx=ox+r*Math.cos(angle),by=oy+r*Math.sin(angle)
            const lift=.12+.09*Math.sin(age*.75+k*1.26)
            this.draw(this.sparks,bx,by,.26+lift,.073,lift+.07,.093,-angle,k%2 ? WHITE : c,.18)
            if (k%2 === 0) this.draw(this.flares,bx,by,.26+lift,.33,.32,.32,-angle,c)
          }
          break
        }
        case 'stonehail': {
          const scale=.34*p.r
          this.draw(this.armModels.stone,x,y,z,scale,scale,scale,age*.1+f.index,undefined,age*.14)
          this.draw(this.auras,x,y,.068,p.r,1,p.r,0,STRAW)
          this.drawLine(x,y,z,x,y,z+.9*u,.075,GOLD)
          break
        }
        case 'dustdevil': {
          const t = age/(p.duration*p.count)
          const envelope = Math.min(1,(1-t)*8)
          const gust = age*.28
          let lastX = x, lastY = y, lastH = .05
          for (let k=0;k<=24;k++) {
            const v=k/24, angle=gust+v*TAU*1.9, w=(.12+.79*v*v)*p.r*envelope
            const sx=x+Math.sin(angle)*w,sy=y+Math.cos(angle)*w
            const h=.14+v*2.15
            // Dust breaks into narrow streaks as it climbs. Reuse the
            // existing alpha sprites, including the reduced mobile budget.
            if (k % 6 < 4) this.drawLine(lastX,lastY,lastH,sx,sy,h,.028+.018*v,k % 8 ? BONE : STRAW)
            if (k % (this.effects.density < .8 ? 4 : 3) === 0) {
              const dust = (.29+.34*v) * envelope
              this.draw(this.smoke,sx,sy,h,dust,1,dust*.72,angle,BONE)
            }
            if (k % 4 === 1) this.draw(this.debris,sx,sy,h,.109,.09,.13,angle,STONE,gust)
            if (k % 3 === 0) this.draw(this.sparks,sx,sy,h+.22,.043,.04,.19,angle+Math.PI*.5,STRAW,-.15)
            lastX = sx
            lastY = sy
            lastH = h
          }
          this.draw(this.auras,x,y,.09,p.r*envelope,1,p.r*envelope,0,STONE)
          break
        }
        case 'waspnest': {
          if (age<=0) {
            if (!f.index) {
              const lift = .46 * (1-(age/p.duration)**2)
              this.draw(this.shots,x,y,.21+lift,.37,.53,.37,a,COPPER)
              for (let k=0;k<4;k++) this.draw(this.rings,x,y,.01+lift+k*.18,.38-k*.02,1,.38-k*.02,a,GOLD)
              this.draw(this.flares,x,y,.72+lift,.48,.38,.48,a,VENOM)
            }
            break
          }
          const beat = Math.sin(age*1.7), d=.16*dy, v=.16*dx
          this.draw(this.shots,x,y,z,.129,.124,.23,a,GOLD)
          this.draw(this.shots,x-dx*.08,y-dy*.08,z,.135,.13,.057,a,FEATHER)
          this.draw(this.sparks,x+d,y-v,z+.09,.225,.042,.092,a-.34,WHITE,0,.94*beat)
          this.draw(this.sparks,x-d,y+v,z+.09,.225,.042,.092,a+.34,WHITE,0,-.94*beat)
          this.drawLine(x,y,z,x-dx*.42,y-dy*.42,z-.02,.029,VENOM)
          break
        }
      }
    }
  }

  private drawPowers(sim: CombatSim, sample: boolean) {
    // One leaf falls away for each sixth lost. These use the existing
    // gem and streak batches, so an idle shield costs no extra draw call.
    const shield = sim.leafCoverage
    if (shield > 0) {
      const p = sim.player, count = Math.ceil(6 * shield)
      for (let i = 0; i < count; i++) {
        const a = sim.elapsed * 2.4 + i * TAU / 6, dx = Math.cos(a), dy = Math.sin(a)
        const x = p.x + dx*.79, y = p.y + dy*.79, z = p.z + .7 + .25*Math.sin(a*2)
        this.draw(this.sparks, x, y, z, .1, .2, .05, -a, AURA, .52, .48)
        this.drawLine(x, y, z-.12, x+dy*.06, y-dx*.06, z+.12, .021, SPRING_LEAF)
      }
    }
    if (sim.fieldStrikes.active.length) this.drawFieldArms(sim)
    if (sim.autoRelics.active.length) this.drawAutoRelics(sim)
    const trace = sim.returnPoint
    if (trace) {
      this.draw(this.auras, trace.x, trace.y, 0.1, 0.46, 1, 0.46, 0, WATER)
      this.draw(this.sparks, trace.x, trace.y, 0.28, 0.09, 0.21, 0.09, sim.elapsed * 4, WHITE)
    }
    if (sim.powerLevels.sunbee || sim.powerLevels.sandclock || sim.powerLevels.lodestar)
      this.drawSky(sim)
    for (const orb of sim.fusionOrbs) {
      if (orb.remaining <= 0) continue
      const hue = orb.element === 'fire' ? SUN : orb.element === 'ice' ? RIMED : HOSTILE_ARC
      const phase = sim.elapsed * 18
      for (const sign of [-1, 1]) {
        const side = sign * Math.cos(phase) * 0.18
        const z = 0.76 + sign * Math.sin(phase) * 0.18
        const x = orb.x - orb.dy * side,
          y = orb.y + orb.dx * side
        const tint = sign < 0 ? WHITE : hue
        this.draw(this.flares, x, y, z, 0.52, 0.36, 0.52, phase, tint)
        if (sample) this.poolFx('afterglow', x, y, z, 0, 0, 0, 0.24, 0.28, tint, false, phase)
      }
    }
    const sight = sim.bankSight
    if (sight.active) {
      this.drawLine(sim.player.x, sim.player.y, 0.1, sight.x, sight.y, 0.1, 0.016, WATER)
      this.drawLine(sight.x, sight.y, 0.1, sight.x + 2.6 * sight.dx, sight.y + 2.6 * sight.dy, 0.1, 0.023, FROSTBITE)
      this.draw(this.sparks, sight.x, sight.y, 0.12, 0.17, 0.16, 0.17, sim.elapsed * 4, WHITE)
    }
    const weave = sim.weaver
    for (let i = 0; i < weave.count; i++) {
      const a = weave.pins[i]
      this.drawLine(a.x, a.y, 0.04, a.x, a.y, 0.76, 0.038, GOLD)
      this.draw(this.sparks, a.x, a.y, 0.76, 0.12, 0.12, 0.12, sim.elapsed * 5, WATER)
      if (i) this.drawLine(weave.pins[0].x, weave.pins[0].y, 0.4, a.x, a.y, 0.4, 0.013, GOLD)
    }
    for (const w of weave.wires) {
      if (!w.size) continue
      const hue = w.ends - sim.tick < 24 ? SUN : w.size === 3 ? GOLD : WATER
      for (let i = 0; i < w.size; i++) {
        const a = w.edge[i],
          b = w.edge[(i + 1) % w.size]
        this.drawLine(a.x, a.y, 0.04, a.x, a.y, 0.56, 0.052, hue)
        if (w.size === 2 && i === 1) break
        const t = (sim.elapsed * 1.8 + i * 0.333) % 1
        this.drawLine(a.x, a.y, 0.4, b.x, b.y, 0.4, 0.026, hue)
        this.draw(this.sparks, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0.4, 0.085, 0.085, 0.085, t, WHITE)
      }
    }
  }

  private wake(x: number, y: number, z: number, dx: number, dy: number, color: THREE.Color, yaw: number) {
    if (this.tickBudget <= 0 || color === ROUND_ARC) return
    this.tickBudget--
    if (color === elementTint.fire || color === elementTint.ice) {
      const hot = color === elementTint.fire
      const drift = (Math.random() - .5) * 2.4
      this.poolFx(hot ? 'ember' : 'splinter', x, y, z, -dx - dy * drift, -dy + dx * drift,
        hot ? .91 : -.22, hot ? .18 : .15, hot ? .043 : .028, hot ? SUN : WATER, false, yaw + Math.PI)
    } else this.poolFx('spark', x, y, z, -dx, -dy, .43, .16, .052, color)
  }

  private drawProjectiles(sim: CombatSim, sample: boolean) {
    for (let slot = sim.nextProjectile(0); slot >= 0; slot = sim.nextProjectile(slot + 1)) {
      const projectile = sim.projectiles[slot]
      const angle = Math.atan2(projectile.vx, projectile.vy)
      if (!projectile.friendly) {
        const age = Math.max(0, sim.tick - sim.behind - projectile.bornTick) / 60
        const hue = this.hostileFlight.show(projectile, angle, age, sim.projectileCount, this.debris)
        this.travel.track(projectile, hue, projectile.x, projectile.y, projectile.z + .08)
        continue
      }
      if (projectile.weapon === 'sun') {
        const { x, y, z, returning } = projectile
        const spin = sim.elapsed * 16 + projectile.id
        const size = Math.max(0.39, projectile.radius)
        const hue = returning ? GOLD : SUN
        this.travel.track(projectile, hue, x, y, z)
        this.draw(this.sunDiscs, x, y, z, size, size, size, spin, returning ? WHITE : GOLD, 0.17)
        this.draw(this.flares, x, y, z, size * 1.8, size * 0.68, size * 1.8, spin, hue)
        // Stamp the real path so the tail turns at each ricochet.
        if (sample) this.poolFx('afterglow', x, y, z, 0, 0, 0, 0.16, size, hue, false, spin)
        continue
      }
      if (projectile.weapon === 'storm') {
        const { x, y, z } = projectile
        const dx = Math.sin(angle),
          dy = Math.cos(angle)
        const hue = STORM
        this.travel.track(projectile, hue, x, y, z)
        const size = Math.max(0.14, projectile.radius)
        this.draw(this.shots, x, y, z, size, size, size * 1.6, angle, WHITE)
        this.draw(this.flares, x, y, z, size * 4, size * 4, size * 5, angle, hue)
        const seed = sim.tick * 0.53 + projectile.id
        const distance = Math.hypot(x - this.muzzle.x, y - this.muzzle.z)
        if (sim.player.weapon === 'storm' && distance < 1.65 && this.recoil > 0.35) {
          // Attach the first few frames of the bolt to the moving crystal.
          const length = Math.max(0.001, distance)
          this.drawArc(
            x,
            y,
            z,
            (x - this.muzzle.x) / length,
            (y - this.muzzle.z) / length,
            length,
            seed,
            1,
            hue,
            this.muzzle.y - z,
          )
        } else {
          this.drawArc(x, y, z, dx, dy, 1.65, seed, 1, hue)
        }
        continue
      }
      const { vx, vy, element, weapon } = projectile
      let x = projectile.x,
        y = projectile.y,
        z = projectile.z + 0.115
      if (weapon === 'mortar') {
        const { hue } = flight.mortar
        this.travel.track(projectile, hue, x, y, z)
        this.shelf.shot(projectile, x, y, z, sim.elapsed)
        // Where it comes down, and how soon.
        const left = projectile.life / (projectile.flight || 1)
        this.shelf.ring(x + vx * projectile.life, y + vy * projectile.life, 0.35 + 1.5 * left, PLAGUE, 0.9 * (1 - left))
        if (sample) this.blaze.puff(x, y, z, 0, 0, 0.3, 1.5, 0.2, 0.46, 0.4, PLAGUE, 1)
        continue
      }
      if (weapon === 'lantern') {
        this.travel.track(projectile, flight.lantern.hue, x, y, z)
        this.shelf.shot(projectile, x, y, z, sim.elapsed)
        this.draw(this.flares, x, y, z, 0.8, 0.8, 0.95, angle, flight.lantern.hue)
        if (sample && (sim.tick + projectile.id) % 2 === 0)
          this.blaze.puff(x - vx * 0.03, y - vy * 0.03, z, vx * 0.5, vy * 0.5, 0.4, 5, 0.42, 0.3, 0.46, SPIRIT, 0.1)
        continue
      }
      const profile = signature(weapon)
      if (!profile) continue
      const color = element === 'physical' ? profile.hue : flightTint(weapon, element)
      const r = Math.max(0.056, projectile.radius)
      const length = Math.hypot(vx, vy) || 1
      const dx = vx / length,
        dy = vy / length
      const tracer = weapon === 'machineGun' && projectile.id % 3 === 0
      const reach = profile.tail * (tracer ? 1.88 : 1)
      let tail = reach
      let tx = x - dx * tail,
        ty = y - dy * tail,
        tz = z
      // The collision sweep begins close to the body for point-blank hits.
      // Clip the first few visible samples to the muzzle, then converge on
      // the simulated path. Never pull old tracers around with the wrist.
      if (projectile.bornTick === this.shotTick && weapon === this.shotWeapon) {
        const origin = projectile.offHand ? this.leftLaunch : this.launch
        const forward = (x - origin.x) * dx + (y - origin.z) * dy
        if (forward <= 0) continue
        if (forward < 1.55 + tail) {
          const front = THREE.MathUtils.smoothstep(forward, 0, 1.55)
          const rear = THREE.MathUtils.smoothstep(forward - tail, 0, 1.55)
          tail = Math.min(tail, forward)
          tx = THREE.MathUtils.lerp(origin.x + dx * (forward - tail), tx, rear)
          ty = THREE.MathUtils.lerp(origin.z + dy * (forward - tail), ty, rear)
          tz = THREE.MathUtils.lerp(origin.y, z, rear)
          x = THREE.MathUtils.lerp(origin.x + dx * forward, x, front)
          y = THREE.MathUtils.lerp(origin.z + dy * forward, y, front)
          z = THREE.MathUtils.lerp(origin.y, z, front)
        }
      }
      this.travel.track(projectile, color, x, y, z)
      const age = Math.max(0, sim.tick - sim.behind - projectile.bornTick) / 60
      // The tip and the rear follow different paths for the first metre.
      // Orient the entire model (including the feathers) on that chord.
      const ax = x - tx, ay = y - ty, az = z - tz
      const flat = Math.sqrt(ax * ax + ay * ay)
      const span = Math.sqrt(flat * flat + az * az)
      const yaw = Math.atan2(ax, ay)
      const pitch = az ? -Math.atan2(az, flat) : 0
      const shape = roundShape(weapon, sim.ammoFor(weapon))
      const elemental = element !== 'physical'
      const bright = projectile.primed ? GOLD : color
      if (shape) {
        const mesh = this.rounds[shape]
        const shaft = weapon === 'thornjack' || weapon === 'longbow' || weapon === 'crossbow' || weapon === 'foldbow' ||
          weapon === 'viper' || weapon === 'sunspike' || weapon === 'harpoon'
        const rocket = weapon === 'rocket', disc = weapon === 'chakram', rail = weapon === 'railgun'
        const crystal = shape === 'ice' || shape === 'prism'
        const tint = elemental || projectile.primed ? this.color.copy(NEUTRAL).lerp(bright, .55) : NEUTRAL
        if (mesh.count === mesh.instanceMatrix.count) {
          // A saturated split-shot volley still has a visible contact point.
          this.draw(this.shots, x, y, z, r, r, r, angle, bright)
        } else if (disc) {
          const spin = 21 * sim.elapsed + projectile.id
          this.draw(mesh, x, y, z, r, r, r, spin, tint, .12, .09)
        } else {
          // The spear’s barbs spring out at the same flight distance the
          // collision handler uses. Its existing instanced mesh carries it.
          const radius = shape === 'thornjack' && projectile.boreOrigin !== undefined && projectile.reachGate !== undefined
            ? r*(.4 + .44*Math.min(1,Math.max(0, .5 + (x*dx+y*dy - projectile.boreOrigin - projectile.reachGate)*2)))
            : shape === 'cutter' ? r * 1.32 : shape === 'spectreOrb' ? r
            : shape === 'pressureJet' ? r * .93 : shape === 'fang' ? r * .69 : shape === 'coal' ? r * .59 : shaft
            ? weapon === 'longbow' ? .054 : weapon === 'crossbow' ? .065 : weapon === 'foldbow' ? .05 : r * .78
            : r * (crystal ? 1.14 : rocket ? .63 : rail ? .56 : weapon === 'smg' ? .35 : weapon === 'pistol' ? .39 : .48)
          const extent = shaft || rocket ? span : Math.min(span, profile.core * (shape === 'ap' ? 1.17 : crystal ? 1.26 : .88))
          const roll = shape === 'cutter' ? .27 * Math.sin(age * 18 + projectile.id)
            : shaft ? .21 * Math.sin(age * 8 + projectile.id) : age * (rocket ? 3.2 : 18) + projectile.id
          this.draw(mesh, x, y, z, radius, radius, extent, yaw, tint, pitch, roll)
        }
        // Keep the volley readable without six overlapping wakes or flares.
        if ((shape === 'coal' || shape === 'sunjaw') && projectile.id % 3) continue
        // Keep clear wood and feather silhouettes on ordinary shafts. The
        // small glint follows the arrowhead on enchanted and charged shots.
        if (shaft) {
          if (elemental || projectile.primed || weapon === 'foldbow') {
            const size = projectile.lockedUntil !== undefined ? .38 : r * 2.85
            this.draw(this.flares, x, y, z, size, size, size * 1.56, yaw, bright, pitch)
          }
          if (sample && elemental && (sim.tick + projectile.id) % 4 === 0)
            this.wake(x, y, z, dx, dy, color, yaw)
          continue
        }
        if (rocket) {
          const exhaust = .56 + .09 * Math.sin(sim.tick * 1.71 + projectile.id)
          this.draw(this.flares, tx, ty, tz, .39, .39, exhaust * 1.55, yaw, bright, pitch)
          this.draw(this.bolts, tx, ty, tz, .155, .155, Math.min(exhaust, span), yaw, HOT_CORE, pitch)
          if (sample) {
            this.poolFx('smoke', tx, ty, tz, -dx, -dy, .55, .42, .26, SMOKE)
            const drift = Math.sin(sim.tick * 2.4) * 1.4
            this.poolFx('spark', tx, ty, tz, -dx * 3 - dy * drift, -dy * 3 + dx * drift, drift, .2, .073, color)
          }
          continue
        }
        if (rail) {
          // Two brief rails stay parallel to the dart and vanish at its wake.
          for (let side = -1; side <= 1; side += 2) {
            const h = side * Math.min(.079, .16 * span)
            this.draw(this.bolts, x - dy*h, y + dx*h, z, .045, .045, span*.84, yaw, color, pitch)
          }
        }
        const shine = shape === 'spectreOrb' ? r * 1.74 : shape === 'pressureJet' ? .186 :
          rail ? .32 : disc ? r * 1.45 : tracer ? .23 : elemental ? .184 : .127
        this.draw(this.flares, x, y, z, shine, shine, disc ? shine : shine * 1.87, yaw, bright, pitch)
      } else if (weapon === 'shotgun' || weapon === 'blunderbuss' || weapon === 'saltshot') {
        // Only a few hot pellets leave luminous wakes. Each remaining pellet
        // still reads as lead well after the glow of the propellant fades.
        const heat = Math.exp(-age * 7)
        this.color.copy(EMBERS).lerp(elemental ? color : CORES.shotgun, heat)
        const lump = r * (.43 + .045 * ((projectile.id * 7) % 5))
        this.draw(this.shots, x, y, z, lump, lump, lump * 1.11, yaw, this.color, pitch)
        if (projectile.id % 3 !== 0) continue
        if (heat > .12) {
          const lit = 1.1 + 1.7 * heat
          this.draw(this.flares, x, y, z, r * lit, r * lit, profile.core * lit, yaw, bright, pitch)
        }
      } else if (weapon === 'nailer') {
        this.shelf.shot(projectile, x, y, z, sim.elapsed)
        if (elemental) this.draw(this.flares, x, y, z, r * 2, r * 2, .5, yaw, bright, pitch)
      } else {
        this.draw(this.sparks, x, y, z, r * 1.54, r * 1.38, profile.core, yaw, CORES[weapon as Gun], pitch, age * 10)
        this.draw(this.flares, x, y, z, r * 2.4, r * 2.4, profile.core * 2.1, yaw, bright, pitch)
      }
      const width = profile.width * (projectile.primed ? 3.4 : tracer ? 2.5 : 1.83)
      // Let the current skim the metallic jacket. Keep the high-frequency
      // detail on single rounds, never on every pellet of a spread.
      if (color === ROUND_ARC && shape && span > .32 && this.effects.density >= .8 && this.streams.count < 100) {
        const seed = projectile.id * 11 + Math.floor(age * 21)
        const reach = Math.min(.51, .81 * span)
        const offset = Math.sin(seed * 3.1) > 0 ? .045 : -.045
        this.drawArc(x - dy * offset, y + dx * offset, z, ax / span, ay / span, reach, seed, .82, color, -az / span * reach, true)
      }
      this.draw(this.bolts, x, y, z, width, width, span, yaw, weapon === 'railgun' ? WHITE : bright, pitch)
      if (shape === 'prism') {
        // The beam splits gently into short violet and cyan caustics.
        const clock = age * 10 + projectile.id
        const reach = Math.min(.13, span * .17)
        const drift = Math.cos(clock) * reach, lift = Math.sin(clock) * reach
        const back = .14 * span
        for (let side = -1; side <= 1; side += 2)
          this.draw(this.bolts, x - dx*back - dy*side*drift, y - dy*back + dx*side*drift,
            z + side*lift, .05, .05, span*.86, yaw, side === 1 ? STORM : WATER, pitch)
      }
      if (sample && element !== 'physical' && (sim.tick + projectile.id) % 3 === 0) {
        this.wake(tx, ty, tz, dx, dy, color, yaw)
      }
    }
  }

  private drawPickups(sim: CombatSim, dt: number, sample: boolean) {
    const view = this.window && this.window.right > this.window.left ? this.window : undefined
    for (let slot = 0; slot < sim.pickups.length; slot++) {
      const item = sim.pickups[slot]
      if (!item.active) continue
      if (view && (item.x < view.left || item.x > view.right || item.y < view.near || item.y > view.far)) continue
      if (item.kind === 'xp') {
        this.runes.draw(item, sim.elapsed, dt)
        // Rare and better runes shed a little light dust while they fly.
        if (!item.landed && item.rarity >= 2 && sample && (sim.tick + item.id) % 2 === 0)
          this.poolFx(
            'spark',
            item.x,
            item.y,
            item.z + 0.12,
            (Math.random() - 0.5) * 0.6,
            (Math.random() - 0.5) * 0.6,
            0.5,
            0.32,
            0.035 + 0.01 * item.rarity,
            RUNE_COLORS[item.rarity]!,
          )
        continue
      }
      if (this.spoils.drop(item, sim.elapsed)) {
        this.runes.shadow(item.x, item.y, item.z, 0.24)
        continue
      }
      const tint = item.kind === 'health' ? RED : GOLD
      const size = 0.25
      const rest = item.landed ? 0.25 + Math.sin(sim.elapsed * 4 + item.id) * 0.065 : 0
      this.runes.shadow(item.x, item.y, item.z, 0.2)
      if (this.loot.count === this.loot.instanceMatrix.count) continue
      this.modelPosition.set(item.x, item.z + rest + 0.12, item.y)
      this.modelScale.set(size, size * 1.4, size)
      this.tumble.set(item.rx, item.ry + (item.landed ? sim.elapsed * 1.5 : 0), item.rz)
      this.modelRotation.setFromEuler(this.tumble)
      this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
      this.loot.setMatrixAt(this.loot.count, this.matrix)
      this.loot.setColorAt(this.loot.count, tint)
      this.loot.count++
    }
  }

  private drawObjectives(sim: CombatSim) {
    const active = sim.route ? sim.activeObjective : undefined
    for (const goal of sim.objectives) {
      if (sim.route && (goal !== active || Math.hypot(goal.x - sim.player.x, goal.y - sim.player.y) > 4)) continue
      if (!sim.route && goal.kind === 'ore' && !goal.complete) {
        this.draw(this.debris, goal.x, goal.y, 0.49, 0.95, 0.98, 0.85, 0.77, STONE)
        for (let i = 0; i < 5; i++) {
          this.draw(
            this.objectiveCores,
            goal.x + Math.sin(i * 1.25) * 0.37,
            goal.y + Math.cos(i * 1.25) * 0.37,
            0.78,
            0.13,
            0.31,
            0.16,
            i,
            GOLD,
          )
        }
      }
      const tint = goal.complete ? BLUE : GOLD
      const radius = sim.sounding?.steppingOut ? 2.6 : sim.route || goal.kind === 'rune' ? 1.75 : goal.kind === 'ore' ? 0.93 : 1.4
      this.color.copy(tint).multiplyScalar(goal.complete ? 0.72 : 0.36)
      this.draw(this.objectives, goal.x, goal.y, 0.06, radius, 1, radius, sim.elapsed * 0.2, this.color)
      if (!sim.route) {
        this.draw(
          this.objectiveCores,
          goal.x,
          goal.y,
          0.57 + Math.sin(sim.elapsed * 2.5) * 0.15,
          0.24,
          0.68,
          0.24,
          sim.elapsed,
          tint,
        )
      }
      const progress = goal.complete ? 24 : Math.ceil(Math.min(1, goal.progress / goal.target) * 24)
      for (let index = 0; index < progress; index++) {
        this.draw(this.objectiveTicks, goal.x, goal.y, 0.067, radius, 1, radius, (-index * TAU) / 24, tint)
      }
    }
  }

  private stepFallen(dt: number, living: number) {
    // At most eight long-lived bodies. Crowds reclaim the existing pool
    // progressively. Age never jumps when the budget contracts.
    let load = living
    for (const body of this.fallen) if (body.life > 0) load += 2
    const limit = load <= 16 ? 8.5 : load <= 24 ? 5 : load <= 42 ? 2.9 : 1.85
    for (const body of this.fallen) {
      if (body.life <= 0) continue
      body.life = Math.min(body.life, Math.max(0.42, limit - body.age)) - dt
      if (body.life <= 0) continue
      const age = (body.age += dt)
      if (age > 2.1 && age - dt > 2.1) {
        // Settled. No more drag, contact, spray or trail work.
        if (body.weaver) this.weavers.fallen(body)
        else this.foes.settled(body, this.effects.blood > 0)
        const size = body.size * Math.min(1, body.life * 2.6)
        this.draw(this.shadows, body.x, body.y, 0.015, size * 0.49, 1, size * 0.69, body.heading)
        continue
      }
      const landed = groundContact(body)
      const airTime = Math.min(dt, Math.max(0, landed - age + dt))
      // Split the interval at ground contact, so one large frame and several
      // smaller frames integrate the same deceleration and distance.
      const airDrag = body.pose === 'spin' ? 1.72 : body.pose === 'slam' || body.pose === 'sweep' ? 1.42 : 2.86
      const air = Math.exp(-airDrag * airTime)
      const drag = body.friction ?? 5.7
      const friction = Math.exp(-drag * (dt - airTime))
      const stride = (1 - air) / airDrag + (air * (1 - friction)) / drag
      body.x += body.vx * stride
      body.y += body.vy * stride
      body.vx *= air * friction
      body.vy *= air * friction
      if (age - dt < landed && age >= landed) {
        body.scarX = body.x
        body.scarY = body.y
      }
      if (body.weaver) this.weavers.fallen(body)
      else this.foes.fallen(body, age, this.effects.blood > 0)
      const size = body.size * Math.max(0, Math.min(1, body.life * 2.6))
      if (body.pose === 'behead' && age < 0.9 && dt > 0 && this.effects.blood > 0 && this.tickBudget > 0) {
        // The neck pumps a few times as the body goes down.
        this.tickBudget--
        const neck = size * THREE.MathUtils.lerp(1.38, 0.62, THREE.MathUtils.smoothstep(age, 0.3, 0.8))
        const a = Math.random() * TAU
        if (body.blood)
          this.poolFx('spark', body.x, body.y, neck, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 3 + Math.random() * 2.5, 1.5, 0.07 * Math.sqrt(this.effects.blood), FLESH, true)
        else
          this.poolFx('spark', body.x, body.y, neck, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 2.4, 0.4, 0.05, innerLight(ENEMY_KINDS[body.kind]!, this.inner))
      }
      if (body.pose === 'riddle' && age < 0.42 && this.tickBudget > 0 && Math.floor(age * 15) > Math.floor((age - dt) * 15)) {
        // One more round goes through with every jerk.
        this.tickBudget--
        const spread = (Math.random() - 0.5) * 2.4
        const tone = body.blood ? FLESH : innerLight(ENEMY_KINDS[body.kind]!, this.inner)
        const heading = body.heading
        const amount = this.effects.blood > 0 ? 4 : 2
        for (let i = 0; i < amount; i++)
          this.poolFx(
            'spark',
            body.x,
            body.y,
            size * (0.7 + Math.random() * 0.7),
            Math.sin(heading) * (2.4 + i) + Math.cos(heading) * spread,
            Math.cos(heading) * (2.4 + i) - Math.sin(heading) * spread,
            1 + Math.random() * 2,
            0.7,
            0.05 + 0.03 * Math.random(),
            tone,
            body.blood && this.effects.blood > 0,
          )
      }
      if (body.pose === 'flail' && age < 1.5 && this.tickBudget > 0 && Math.floor(age * 22) > Math.floor((age - dt) * 22)) {
        this.tickBudget--
        const a = Math.random() * TAU
        const high = size * (1.2 - Math.min(0.9, Math.max(0, age - 0.75) * 1.6)) * (0.35 + Math.random() * 0.8)
        this.poolFx('spark', body.x + Math.cos(a) * size * 0.24, body.y + Math.sin(a) * size * 0.24, high, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 1.9, 0.42, 0.11 * size, METEOR)
        if (Math.floor(age * 22) % 3 === 0)
          this.poolFx('smoke', body.x, body.y, high + 0.3, 0.1, 0.05, 1.5, 0.7, 0.36 * size, SMOKE)
      }
      if (body.pose === 'shock' && age < 1.5 && Math.floor(age * 7) > Math.floor((age - dt) * 7)) {
        this.poolFx('smoke', body.x, body.y, 0.28 + size * Math.max(0, 0.6 - age), 0.19, 0.06, 0.95, 0.53, 0.39 * size, SMOKE)
      }
      if (age >= landed && age - dt < landed) {
        const frozen = body.pose === 'freeze',
          hot = body.pose === 'burn' || body.pose === 'flail'
        const tint = frozen ? WATER : hot ? METEOR : STONE
        this.poolFx('smoke', body.x, body.y, 0.14, 0, 0, 0.73, 0.37, 0.45 * size, tint)
        if (frozen || hot || body.pose === 'shock') {
          for (let i = 0; i < 7; i++) {
            const a = (i * TAU) / 7 + body.heading
            this.poolFx(
              frozen ? 'debris' : 'spark',
              body.x,
              body.y,
              0.28,
              Math.sin(a) * 2.8,
              Math.cos(a) * 2.8,
              1 + i * 0.36,
              0.49,
              frozen ? 0.15 : 0.06,
              body.pose === 'shock' ? LIGHTNING : tint,
            )
          }
        }
        if (this.effects.blood > 0 && !frozen) {
          const tone = body.blood ? SHEETS.blood : this.sap(ENEMY_KINDS[body.kind], undefined)!
          const wide = 1.15 * size * Math.sqrt(this.effects.blood)
          this.gore.lay('splat', body.x, body.y, Math.sin(body.heading), Math.cos(body.heading), wide, wide * 1.2, 9, tone)
        }
      }
      this.draw(this.shadows, body.x, body.y, 0.015, size * 0.49, 1, size * 0.69, body.heading)
      if (age < landed || this.effects.blood <= 0 || body.pose === 'freeze' || body.scars >= 7) continue
      const alongX = body.x - body.scarX,
        alongY = body.y - body.scarY
      const span = Math.hypot(alongX, alongY)
      const stopping = Math.hypot(body.vx, body.vy) < 0.25
      if (span < (stopping ? 0.12 : 0.52)) {
        if (stopping && body.scars < 7) {
          // It has come to rest: the blood catches up and gathers under it.
          body.scars = 7
          const tone = body.blood ? SHEETS.blood : this.sap(ENEMY_KINDS[body.kind], undefined)!
          const wide = 1.5 * size * Math.sqrt(this.effects.blood)
          this.gore.lay('pool', body.x, body.y, Math.sin(body.heading), Math.cos(body.heading), wide, wide * 1.15, 12, tone, 0.1)
        }
        continue
      }
      // One long streak per stretch, narrower as the body runs dry.
      const tone = body.blood ? SHEETS.blood : this.sap(ENEMY_KINDS[body.kind], undefined)!
      this.gore.lay(
        'skid',
        body.scarX + alongX / 2,
        body.scarY + alongY / 2,
        alongX,
        alongY,
        (0.72 - body.scars * 0.055) * size * Math.sqrt(this.effects.blood),
        span * 1.3,
        10,
        tone,
      )
      body.scarX = body.x
      body.scarY = body.y
      body.scars++
    }
  }

  /** Severed parts: a ballistic arc, a tumbling spin, a short bounce and a slide, then they fade. */
  private stepPieces(dt: number) {
    for (let slot = 0; slot < this.pieces.length; slot++) {
      const piece = this.pieces[slot]
      if (piece.life <= 0) continue
      piece.life -= dt
      if (piece.life <= 0) continue
      if (!piece.landed) {
        piece.vz -= 15 * dt
        piece.x += piece.vx * dt
        piece.y += piece.vy * dt
        piece.z += piece.vz * dt
        piece.rx += piece.spinX * dt
        piece.ry += piece.spinY * dt
        piece.rz += piece.spinZ * dt
        // A trail of drops, or of chips and light for the stone kinds.
        if (dt > 0 && Math.random() < dt * 26 && this.tickBudget > 0) {
          this.tickBudget--
          if (piece.flesh)
            this.poolFx('spark', piece.x, piece.y, piece.z, 0, 0, -0.4, 1.4, 0.06 * Math.sqrt(this.effects.blood), FLESH, true)
          else
            this.poolFx('spark', piece.x, piece.y, piece.z, 0, 0, 0.3, 0.3, 0.04, innerLight(ENEMY_KINDS[piece.kind]!, this.inner))
        }
        const floor = 0.08 * piece.size
        if (piece.z <= floor && piece.vz < 0) {
          piece.z = floor
          if (piece.vz < -1.4) {
            piece.vz = -piece.vz * 0.3
            piece.vx *= 0.5
            piece.vy *= 0.5
            piece.spinX *= 0.45
            piece.spinY *= 0.45
            piece.spinZ *= 0.45
            if (piece.flesh) {
              const wide = 0.78 * piece.size * Math.sqrt(this.effects.blood)
              this.gore.lay('splat', piece.x, piece.y, piece.vx, piece.vy, wide, wide * 1.3, 8, SHEETS.blood)
            }
            else this.poolFx('smoke', piece.x, piece.y, 0.12, 0, 0, 0.5, 0.35, 0.3 * piece.size, STONE)
          } else {
            piece.landed = true
            piece.vz = 0
          }
        }
      } else {
        // Slide to a stop and roll onto a side.
        const friction = Math.exp(-7 * dt)
        piece.x += piece.vx * dt
        piece.y += piece.vy * dt
        piece.vx *= friction
        piece.vy *= friction
        piece.rx += (Math.round(piece.rx / (Math.PI / 2)) * (Math.PI / 2) - piece.rx) * Math.min(1, dt * 9)
        piece.rz += (Math.round(piece.rz / (Math.PI / 2)) * (Math.PI / 2) - piece.rz) * Math.min(1, dt * 9)
      }
      const size = piece.size * Math.min(1, piece.life * 2.4)
      this.pieceEuler.set(piece.rx, piece.ry, piece.rz)
      this.pieceRotation.setFromEuler(this.pieceEuler)
      this.modelPosition.set(piece.x, piece.z, piece.y)
      this.pieceMatrix.compose(this.modelPosition, this.pieceRotation, this.modelScale.setScalar(size))
      this.foes.severed(piece.kind, piece.part, piece.side, this.pieceMatrix, -0.18, piece.shrike)
      this.draw(this.shadows, piece.x, piece.y, 0.015, size * 0.22, 1, size * 0.22, 0)
    }
  }

  private stepMarks(sim: CombatSim, dt: number) {
    for (let slot = 0; slot < this.marks.length; slot++) {
      const mark = this.marks[slot]
      if (mark.life <= 0) continue
      mark.life -= dt
      const target = sim.enemies[mark.enemy]
      if (!target?.active || target.generation !== mark.generation) {
        mark.life = 0
        continue
      }
      if (mark.life <= 0) continue
      const p = (isWeaver(target) ? this.weavers : this.foes).contact(target, this.contactPoint.copy(mark.local))
      const angle = Math.atan2(sim.player.x - target.x, sim.player.y - target.y) + mark.angle
      // Deep cuts on big foes gape wider as the foe weakens.
      const gape = mark.deep ? 1 + 0.9 * (1 - target.health / Math.max(1, target.maxHealth)) : 1
      const scale = mark.scale * Math.min(1, mark.life * 2) * gape
      const width = mark.cut ? scale * (mark.deep ? 2.3 : 1.72) : scale
      const height = mark.cut ? scale * (mark.deep ? 0.62 : 0.48) : scale
      const rim = mark.blood && this.effects.blood > 0 ? FLESH : BRASS
      this.draw(this.impacts, p.x, p.z, p.y, width, height, scale * 0.57, angle, rim, 0, mark.slope)
      this.draw(
        this.impacts,
        p.x,
        p.z,
        p.y + scale * 0.19,
        width * 0.77,
        height * 0.87,
        scale * 0.68,
        angle,
        SCORCH,
        0,
        mark.slope,
      )
      if (mark.deep && this.effects.blood > 0) {
        // The inside shows: raw red for flesh, the molten core for stone.
        if (mark.blood) this.color.copy(FLESH).multiplyScalar(0.8)
        else innerLight(target.kind, this.color).multiplyScalar(1.6 + 0.4 * Math.sin(sim.elapsed * 7 + mark.angle))
        this.draw(
          this.impacts,
          p.x,
          p.z,
          p.y + scale * 0.27,
          width * 0.62,
          height * 0.42,
          scale * 0.3,
          angle,
          this.color,
          0,
          mark.slope,
        )
      }
    }
  }

  private arcs(enemy: Enemy, size: number, tick: number) {
    if (roundStatus(enemy)) return
    // A flickering arc follows each electrified foe, even after the initial flash has faded.
    const pulse = Math.floor(tick / 3) + enemy.id * 11
    if (pulse % 5 > 2) return
    // A skinned actor never writes the practice rig's joint matrices. Its
    // discharge follows the same world centre as its body and shadow.
    const p = isWeaver(enemy) || enemy.practiceDummy
      ? (enemy.practiceDummy ? this.foes : this.weavers).contact(enemy, this.contactPoint.set(0, 1.14, 0))
      : this.contactPoint.set(enemy.x, enemy.z + size * .8, enemy.y)
    let x = p.x,
      y = p.z,
      z = p.y + size * 0.69
    this.color.copy(LIGHTNING).multiplyScalar(1.5 * Math.min(1, enemy.statusTime * 4))
    const segments = this.effects.density < 0.8 ? 5 : 8
    for (let i = 1; i <= segments; i++) {
      const t = i / segments
      const a = pulse * 1.9 + (i % 2 ? 0.7 : -0.5) + t * 2.1
      const radius = Math.sin(Math.PI * t) * (i % 2 ? 0.52 : 0.36) * size
      const nextX = p.x + Math.cos(a) * radius
      const nextY = p.z + Math.sin(a) * radius
      const nextZ = p.y + size * (0.69 - 1.46 * t)
      this.drawLine(x, y, z, nextX, nextY, nextZ, 0.02 * size, this.color)
      x = nextX
      y = nextY
      z = nextZ
    }
  }

  private drawArc(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    distance: number,
    seed: number,
    strength: number,
    tint: THREE.Color,
    rise = 0,
    local = false,
  ) {
    const fine = this.effects.density >= .8
    const vertical = !dx && !dy
    const span = vertical ? rise : distance
    const count = local ? (fine ? 5 : 3) : THREE.MathUtils.clamp(Math.ceil(span * 3.7), 7, fine ? 16 : 10)
    const swing = local ? .082 : Math.min(.38, span * .11)
    const width = (local ? .019 : .038) * (.48 + strength * .61)
    const branch = fine && !local ? Math.floor(count * .63) : -1
    let ax = x, ay = y, az = z
    for (let i = 1; i <= count; i++) {
      const t = i / count
      const bend = 4 * t * (1 - t) * swing
      const jitter = Math.sin(seed + i * i * 1.37) * bend
      const offset = Math.sin(seed * 3.1 + i * 2.17) * bend
      const bx = x - dx * distance * t + (vertical || local ? jitter : dy * jitter)
      const by = y - dy * distance * t + (vertical || local ? offset : -dx * jitter)
      const bz = z + rise * t + (vertical ? 0 : offset)
      this.color.copy(tint).lerp(WHITE, .19).multiplyScalar(2.4 * strength)
      this.drawLine(ax, ay, az, bx, by, bz, width, this.color)
      if (fine && !local) {
        const vx = bx - ax, vy = by - ay, vz = bz - az
        const reach = Math.hypot(vx, vy)
        this.color.copy(tint).multiplyScalar(.69 * strength)
        this.draw(this.bolts, bx, by, bz, width * 3.6, width * 3.6, Math.hypot(reach, vz),
          Math.atan2(vx, vy), this.color, -Math.atan2(vz, reach))
      }
      if (i === branch) {
        const vx = Math.cos(seed) * swing, vy = Math.sin(seed) * swing
        this.color.copy(tint).multiplyScalar(1.7 * strength)
        this.drawLine(bx, by, bz, bx + vx, by + vy, bz + swing * .65, .56 * width, this.color)
        this.drawLine(bx + vx, by + vy, bz + swing * .65,
          bx + vx * 1.21 - vy, by + vy * 1.21 + vx, bz + swing * 1.64, .29 * width, this.color)
      }
      ax = bx
      ay = by
      az = bz
    }
  }

  /** The bead points along its velocity. Its local +X lies on the ground
   * and +Y completes the basis. No per-drop yaw, pitch or quaternion. */
  private drawDrop(effect: Fx, size: number) {
    const mesh = this.splatter
    if (mesh.count === mesh.instanceMatrix.count) return
    const { dx, dy, dz } = effect
    const flat = Math.sqrt(dx * dx + dy * dy)
    const speed = Math.sqrt(flat * flat + dz * dz)
    const x = flat ? dx / flat : 0
    const z = flat ? dy / flat : 1
    const rise = speed ? dz / speed : 0
    const forward = speed ? flat / speed : 1
    const height = size * .82
    const length = size * (1 + Math.min(2.7, flat * .28 + Math.abs(dz) * .17))
    this.matrix.set(
      z * size, -x * rise * height, x * forward * length, effect.x,
      0, forward * height, rise * length, effect.z,
      -x * size, -z * rise * height, z * forward * length, effect.y,
      0, 0, 0, 1,
    )
    mesh.setMatrixAt(mesh.count, this.matrix)
    mesh.setColorAt(mesh.count, effect.color)
    mesh.count++
  }

  private stepFx(dt: number) {
    const live = this.visibleFx
    for (let slot = live.next(0); slot >= 0; slot = live.next(slot + 1)) {
      const effect = this.fx[slot]
      effect.life -= dt
      if (effect.life <= 0) {
        live.remove(slot)
        effect.active = false
        continue
      }
      const lifetime = effect.life / effect.duration
      if (effect.blood && this.effects.blood <= 0) {
        live.remove(slot)
        effect.active = false
        continue
      }
      switch (effect.type) {
        case 'perforation': {
          const { x, y, z, dx, dy, dz } = effect
          const head = 1.15 + (1 - lifetime) * 0.52
          const tail = head * (1 - lifetime)
          this.color.copy(effect.color).multiplyScalar(lifetime * 2.8)
          this.drawLine(
            x + dx * tail,
            y + dy * tail,
            z + dz * tail,
            x + dx * head,
            y + dy * head,
            z + dz * head,
            effect.scale * 2.5 * lifetime,
            this.color,
          )
          break
        }
        case 'headshot': {
          // Four short, converging ticks at the actual skull contact. They
          // share the existing streak batch and vanish during the fall.
          const { x, y, z, scale } = effect
          const radius = scale * (0.53 + lifetime * lifetime)
          this.color
            .copy(effect.color)
            .multiplyScalar(lifetime * 2.1)
          for (let i = 0; i < 4; i++) {
            const dx = i & 1 ? 1 : -1,
              dy = i & 2 ? 1 : -1
            const tip = radius * 0.48
            this.drawLine(
              x + dx * radius,
              y + dy * radius,
              z,
              x + dx * tip,
              y + dy * tip,
              z,
              0.062 * lifetime,
              this.color,
            )
          }
          break
        }
        case 'ember':
        case 'splinter': {
          const {x, y, z, dx, dy, dz, rotation} = effect
          const hot = effect.type === 'ember'
          const age = effect.duration - effect.life
          const drag = hot ? 6.2 : .92
          const energy = Math.exp(-age * drag)
          const travel = (1 - energy) / drag
          const height = z + dz * travel - 4.9 * age * age
          if (height < .025) {
            live.remove(slot)
            effect.active = false
            break
          }
          const radius = effect.scale * Math.min(1, lifetime * 3)
          const px = x + dx * travel, py = y + dy * travel
          if (hot) {
            this.color.copy(EMBERS).lerp(FLAME, lifetime).lerp(effect.color, lifetime ** 4)
            const speed = Math.hypot(dx, dy) * energy
            const pitch = -Math.atan2(dz * energy - 9.8 * age, speed)
            this.draw(this.sparks, px, py, height, radius * .57, radius * .43, radius * 1.13, rotation, this.color, pitch)
            this.draw(this.bolts, px, py, height, radius, radius, .055 + .035 * speed, rotation, this.color, pitch)
          } else {
            const spin = age * (14 + 5 * Math.sin(rotation * 7))
            this.draw(this.rounds.ice, px, py, height, radius * .69, radius * .47, radius * 4.2, rotation, effect.color, spin, spin * .63)
          }
          break
        }
        case 'current': {
          const {x, y, z, dx, dy, scale, rotation, color} = effect
          const flash = strokePower(lifetime)
          const radius = scale * (.35 + .11 * (1 - lifetime))
          // Limit the spark to the plane across the entry. No bolts from
          // the sky or floor circles for an electric cartridge.
          for (let side = -1; side <= 1; side += 2) {
            const a = rotation + side * 1.3
            const extent = (.7 + .25 * Math.cos(a)) * radius * side
            this.drawArc(x, y, z, -dy * extent, dx * extent, 1, a, flash, color, radius * Math.sin(a), true)
          }
          this.color.copy(color).multiplyScalar(flash * 1.5)
          this.draw(this.flares, x, y, z, radius, radius * .84, radius * 1.23, rotation, this.color)
          break
        }
        case 'contact': {
          const { x, y, z, rotation, scale } = effect
          const cut = effect.dz > 0
          const radius = scale * (.94 - lifetime * .63)
          const light = scale * lifetime
          // A plain wound is told by its blood; only two thin sparks of metal remain.
          const { soft } = effect
          this.color.copy(effect.color).multiplyScalar((soft ? .86 : 2.1) * lifetime)
          if (!soft) {
            this.draw(this.flares, x, y, z, light * 0.86, light * 0.95, light, rotation, this.color)
            // An edge across the stroke, in the colour of the charge, then short rays that separate and fade.
            this.draw(
              this.sparks,
              x,
              y,
              z,
              light * 0.11,
              light * 0.14,
              light * (cut ? 1.53 : 0.78),
              rotation + (cut ? 1.27 : 0),
              this.color,
              0.26,
            )
          }
          const rays = soft ? 2 : cut ? 4 : 5
          for (let i = 0; i < rays; i++) {
            const a = rotation + (i * TAU) / rays + .31 + .24 * Math.sin(i * 7.1 + x)
            const reach = radius * (.86 + .21 * Math.sin(y + i * 5.2))
            const dx = Math.sin(a) * reach,
              dy = Math.cos(a) * reach
            const dz = radius * (i % 2 ? 0.47 : 0.22)
            const inset = 1 - lifetime * 0.96
            this.drawLine(
              x + dx * inset,
              y + dy * inset,
              z + dz * inset,
              x + dx,
              y + dy,
              z + dz,
              (soft ? .017 : .032) * light,
              this.color,
            )
          }
          break
        }
        case 'debris': {
          if (effect.z > 0.11 || effect.dz > 0) {
            effect.x += effect.dx * dt
            effect.y += effect.dy * dt
            effect.z = Math.max(0.11, effect.z + effect.dz * dt)
            effect.dz -= 9 * dt
            effect.rotation += dt * 13
            if (effect.blood && effect.soft && effect.z <= .11 && effect.dz <= 0) {
              this.gore.land(effect.x, effect.y, effect.dx, effect.dy, effect.scale * 1.5, effect.color)
              effect.z = .042
            }
          }
          const size = effect.scale * Math.min(1, lifetime * 6)
          this.draw(
            this.debris,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * (effect.soft ? .34 : .78),
            size * (effect.soft ? 1.95 : 1.18),
            effect.rotation,
            effect.color,
          )
          break
        }
        case 'spark': {
          const g = effect.blood ? DROP_GRAVITY : 9
          effect.x += effect.dx * dt
          effect.y += effect.dy * dt
          effect.z += (effect.dz - 0.5 * g * dt) * dt
          effect.dz -= g * dt
          if (effect.z <= DROP_FLOOR && effect.dz < 0) {
            if (effect.blood) {
              // Rewind the parabola to contact, rather than stamping the end
              // of a frame. Keep the impact point even if poolFx wraps.
              const { dx, dy, color } = effect
              const below = DROP_FLOOR - effect.z
              const normal = Math.sqrt(Math.max(0, effect.dz * effect.dz - 2 * g * below))
              const back = Math.min(dt, 2 * below / (normal - effect.dz))
              const x = effect.x - dx * back, y = effect.y - dy * back
              const horizontal = Math.sqrt(dx * dx + dy * dy)
              const size = effect.scale * (1 + Math.min(0.83, horizontal * .11))
              this.gore.land(x, y, dx, dy, size, color, dt - back)
              live.remove(slot)
              effect.active = false
              if (horizontal > 3.5 && this.tickBudget >= 2) {
                this.tickBudget -= 2
                for (let side = -1; side <= 1; side += 2) {
                  const speed = 0.16 + Math.random() * 0.15
                  this.poolFx(
                    'spark',
                    x, y, .06,
                    dx * speed + dy * .12 * side,
                    dy * speed - dx * .12 * side,
                    .6 + Math.random(), .45, size * .5, color, true,
                  )
                }
              }
            } else {
              live.remove(slot)
              effect.active = false
            }
            break
          }
          const size = effect.scale * (0.32 + lifetime * 0.68)
          if (effect.blood) {
            this.drawDrop(effect, size)
            break
          }
          const horizontal = Math.hypot(effect.dx, effect.dy)
          const direction = Math.atan2(effect.dx, effect.dy)
          const trail = Math.min(0.078 * lifetime, effect.duration - effect.life)
          this.color.copy(effect.color).multiplyScalar(2.4 * lifetime)
          this.drawLine(
            effect.x,
            effect.y,
            effect.z,
            effect.x - effect.dx * trail,
            effect.y - effect.dy * trail,
            effect.z - effect.dz * trail,
            size * 0.62,
            this.color,
          )
          this.draw(
            this.sparks,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.82,
            size * 1.52,
            direction,
            effect.color,
            -Math.atan2(effect.dz, horizontal),
          )
          break
        }
        case 'stain': {
          // A fast droplet skids along its incoming direction before it spreads.
          const age = effect.duration - effect.life
          const glide = 0.019 * Math.exp(-age * 23)
          const smear = 1 + Math.min(1.8, Math.hypot(effect.dx, effect.dy) * 0.115)
          const spread = 1 - 0.46 * Math.exp(-19 * age)
          const size = effect.scale * spread * Math.min(1, lifetime * 3)
          this.color.copy(effect.color).multiplyScalar((0.16 + lifetime * 0.36) * (effect.blood ? this.daylight : 1))
          this.draw(
            this.stains,
            effect.x + effect.dx * (0.019 - glide),
            effect.y + effect.dy * (0.019 - glide),
            effect.z,
            size * 0.77,
            1,
            size * 1.24 * smear,
            effect.rotation,
            this.color,
          )
          break
        }
        case 'front': {
          const size = effect.scale * (1 - lifetime)
          this.color.copy(effect.color).multiplyScalar(Math.sqrt(lifetime))
          this.draw(this.rings, effect.x, effect.y, effect.z, size, 1, size, effect.rotation, this.color)
          break
        }
        case 'ring': {
          const size = effect.scale * (1 - lifetime * 0.76)
          this.color.copy(effect.color).multiplyScalar(lifetime)
          this.draw(this.rings, effect.x, effect.y, effect.z, size, 1, size, effect.rotation, this.color)
          break
        }
        case 'case': {
          const airborne = stepBrass(effect, dt, effect.kind === 'shotgun')
          const spec = CASES[effect.kind]
          const grow = Math.min(1, lifetime * 6)
          // Tumbling end over end in the air, then lying on its side once it settles.
          const tumble = airborne ? effect.rotation * 1.7 : Math.sin(effect.rotation) * 0.06
          const roll = airborne ? effect.rotation * 0.9 : effect.rotation * 0.13
          if (spec.glow) {
            this.color.copy(effect.color).multiplyScalar(0.4 + lifetime * 1.2)
            this.drawCase(this.caseMeshes[effect.kind], effect, spec.length * grow, spec.width * grow, tumble, roll, this.color)
          } else this.drawCase(this.caseMeshes[effect.kind], effect, spec.length * grow, spec.width * grow, tumble, roll, effect.color)
          break
        }
        case 'flare': {
          const size = effect.scale * Math.min(1, lifetime * 1.8)
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.65)
          this.draw(
            this.flares,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.74,
            size * (1.45 + effect.dz),
            effect.rotation,
            this.color,
          )
          break
        }
        case 'smoke': {
          effect.x += effect.dx * dt
          effect.y += effect.dy * dt
          effect.z += effect.dz * dt
          const size = effect.scale * (1.32 - lifetime * 0.58) * Math.min(1, lifetime * 2.5)
          this.color.copy(effect.color).multiplyScalar(0.49 + lifetime * 0.17)
          this.draw(
            this.smoke,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.82,
            size,
            effect.rotation + lifetime,
            this.color,
          )
          break
        }
        case 'slash': {
          const angle = effect.rotation + (lifetime - 0.61) * effect.dz * 0.9
          const size = effect.scale * (1.1 - 0.27 * lifetime)
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.58)
          const rising = Math.abs(effect.dz) > 1
          const incline = rising ? -0.52 : effect.z > 1.1 ? 0.43 : -0.084 * effect.dz
          const height = rising ? 0.33 + 1.12 * (1 - lifetime) : effect.z
          this.draw(this.slashes, effect.x, effect.y, height, size, 1, size, angle, this.color, incline)
          if (rising && lifetime > 0.34)
            this.draw(
              this.slashes,
              effect.x,
              effect.y,
              height - 0.16,
              size * 0.93,
              1,
              size * 0.93,
              angle - 0.12 * effect.dz,
              GOLD,
              incline,
            )
          break
        }
        case 'aura': {
          const outer = effect.scale * (1 - 0.14 * lifetime)
          const inner = effect.scale * (0.43 + 0.52 * (1 - lifetime))
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.65)
          this.draw(this.auras, effect.x, effect.y, effect.z, outer, 1, outer, 0, this.color)
          this.draw(this.auras, effect.x, effect.y, effect.z, inner, 1, inner, 0, this.color)
          break
        }
        case 'basin': {
          const age = effect.duration - effect.life
          const size = effect.scale * (.63+.37*Math.min(1,age/.092))
          const shade = thermalState(this.color,age,effect.life,effect.dx,this.daylight)
          this.draw(this.basins,effect.x,effect.y,effect.z,size,Math.min(size,1.55),size,effect.rotation,shade)
          break
        }
        case 'meteor': {
          const size = effect.z
          const height = size*.44+approachHeight(lifetime)
          const x = effect.x+effect.dx*lifetime, y = effect.y+effect.dy*lifetime
          this.draw(this.bolides,x,y,height,size,size*.94,size*1.06,effect.rotation+3*lifetime,
            this.color.setRGB(1.48,1,1.08),2.1*lifetime)
          this.draw(this.flares,x,y,height,1.16*size,1.32*size,1.16*size,0,METEOR)
          if (this.light.intensity < 18) {
            this.light.position.set(x, height+.48, y)
            this.light.color.copy(METEOR)
            this.light.intensity = 9+8*(1-lifetime)
          }
          break
        }
        case 'waterfall': {
          const wave = 1 - lifetime * lifetime
          const width = effect.dz
          const front = effect.scale * wave
          const columns = this.effects.density < 0.8 ? 6 : 11
          const x = effect.x + effect.dx * front,
            y = effect.y + effect.dy * front
          this.color.copy(WATER).multiplyScalar(Math.min(1.7, lifetime * 4))
          this.drawLine(
            x - effect.dy * width,
            y + effect.dx * width,
            0.25,
            x + effect.dy * width,
            y - effect.dx * width,
            0.25,
            0.19,
            this.color,
          )
          for (let column = 0; column < columns; column++) {
            const along = (column / (columns - 1) - 0.5) * 2
            const crest = (1 - along * along) * 0.68 + 0.21 * Math.sin(column * 2.5 + wave * 4.7)
            const a = x + effect.dy * width * along,
              b = y - effect.dx * width * along
            const peak = (0.62 + crest) * Math.sin(Math.PI * (0.2 + 0.8 * wave)) + 0.13
            const tail = Math.min(front, 1.8 + crest)
            const tx = a - effect.dx * tail,
              ty = b - effect.dy * tail
            this.drawLine(tx, ty, 0.18, a, b, peak, ((0.1 + 0.2 * lifetime) * width) / 1.6, this.color)
            this.drawLine(a, b, peak, a + effect.dx * 0.26, b + effect.dy * 0.26, peak * 0.88, 0.09 * lifetime, WHITE)
            this.drawLine(tx, ty, 0.095, a, b, 0.095, 0.07 * lifetime, this.color)
          }
          break
        }
        case 'arc': {
          const { x, y, z, dx, dy, scale, rotation, color } = effect
          this.drawArc(x, y, z, dx, dy, scale, rotation, strokePower(lifetime), color, effect.dz, effect.soft)
          break
        }
        case 'ice-gate': {
          const { x, y, scale, dx, dy, rotation } = effect
          const height = scale * Math.min(1, (1 - lifetime) * 5, lifetime * 3)
          this.draw(this.splatter, x, y, height * .37, .18, height * .68, .14, Math.atan2(dx, dy), WATER, .29)
          this.drawLine(x, y, .07, x + dx * .26, y + dy * .26, height, .042 * lifetime, WHITE)
          this.draw(this.flares, x, y, .14, .48 * lifetime, .2, .5 * lifetime, rotation, RIME)
          break
        }
        case 'wing-cut': {
          const {x,y,z,dx,dy,dz,scale,color} = effect
          const t = 1-lifetime, h = scale*(Math.min(1,t*2)*2-1), tail = scale*(Math.max(0,t*1.8-.8)*2-1)
          const edge = (h+tail)*.5, width = dz*(.25+.75*lifetime)
          const bx = x+dx*h, by = y+dy*h, ax = x+dx*tail, ay = y+dy*tail
          const mx = x+dx*edge-dy*dz, my = y+dy*edge+dx*dz
          this.drawLine(ax,ay,z-.15,mx,my,z,.37*width,OXBLOOD)
          this.drawLine(mx,my,z,bx,by,z+.15,.57*width,color)
          const yaw = Math.atan2(dx,dy)
          this.draw(this.sparks,bx,by,z+.15,width*.65,width*.39,width*2.7,yaw,HOT_CORE)
          this.draw(this.sparks,bx-dx*width,by-dy*width,z+.15,width*1.8,width*.3,width*.44,yaw+.4,color)
          break
        }
        case 'water-jet': {
          const {x,y,z,dx,dy,dz,scale,color,rotation} = effect
          const t = 1-lifetime, crest = scale*Math.min(1,t*1.77), tail = scale*Math.max(0,1-1.55*lifetime)
          const width = dz*lifetime, yaw = Math.atan2(dx,dy)
          let sx = x+tail*dx, sy = y+tail*dy, sz = z-.24
          for (let j=1; j<=4; j++) {
            const u = j/4, k = tail+(crest-tail)*u
            const eddy = width*.71*Math.sin(5.6*u+rotation-10*t)
            const ex = x+dx*k-dy*eddy, ey = y+dy*k+dx*eddy, height = z+eddy-.32*u*u
            this.drawLine(sx,sy,sz,ex,ey,height,width*(.22+.58*u),j===4 ? WHITE : j===3 ? color : WATER)
            if (j>2) this.draw(this.sparks,ex+dy*eddy*2,ey-dx*eddy*2,height+.12,width*.39,
              width*.28,width*1.59,yaw,WHITE)
            sx=ex; sy=ey; sz=height
          }
          this.draw(this.flares,sx,sy,sz,width*3.5,width,width*3.5,0,BLUE)
          break
        }
        case 'water-crest': {
          const {x,y,z,dx,dy,dz,scale,color} = effect
          const front = scale*(1-lifetime*lifetime)
          const bx = x+front*dx, by = y+front*dy
          const segments = this.effects.density < .8 ? 4 : 7
          let sx = bx+dy*dz, sy = by-dx*dz, sz = z
          for (let j=1; j<=segments; j++) {
            const u = j/segments, k = dz*(2*u-1), crest = Math.sin(Math.PI*u)
            const curl = .62*crest*lifetime, height = z+curl+.22*Math.sin(16*u+9*lifetime)
            const ex = bx+dx*curl-dy*k, ey = by+dy*curl+dx*k
            this.drawLine(sx,sy,sz,ex,ey,height,(.16+.2*crest)*lifetime,j%2 ? color : MORNING_TIDE)
            const lift = .28 + .58*crest
            this.draw(this.sparks,ex,ey,height+lift*.36,.085,.29*lift,.103,u,WHITE)
            this.draw(this.sparks,ex-dx*curl,ey-dy*curl,height+lift,.082,.14,.12,u,WATER)
            sx = ex; sy = ey; sz = height
          }
          break
        }
        case 'silk-link': {
          const {x,y,z,dx,dy,scale,color} = effect
          const t = 1-lifetime, bend = .54*Math.sin(t*5)*lifetime
          const k = 1-Math.min(1,t*1.4)
          const mx = x-k*scale*dx-bend*dy, my = y-k*scale*dy+bend*dx
          this.drawLine(x-scale*dx,y-scale*dy,z,mx,my,z+bend,.076*lifetime,color)
          this.drawLine(mx,my,z+bend,x,y,z,.057*lifetime,color)
          this.draw(this.flares,mx,my,z+bend,.98*lifetime,1.3*lifetime,.98*lifetime,0,color)
          this.draw(this.sparks,mx,my,z+bend,.134*lifetime,.26*lifetime,.17*lifetime,t*6,WHITE)
          break
        }
        case 'saw-rim': {
          const {x,y,z,dz,scale,rotation,color} = effect
          const n = this.effects.density < .8 ? 7 : 11
          const lift = Math.sin(Math.PI*lifetime)
          this.color.copy(color).multiplyScalar(lifetime)
          this.draw(this.rings,x,y,z,scale,1,scale,rotation,this.color)
          for (let j=0; j<n; j++) {
            const a = rotation+TAU*j/n-4.1*lifetime
            this.draw(this.rounds.ice,x+Math.sin(a)*scale,y+Math.cos(a)*scale,z*lift,
              .27*lift,.46*lift,dz*1.28,a+.77,j%3 ? RIMED : color,.26)
          }
          break
        }
        case 'drain': {
          const { x, y, z, dx, dy, rotation, color } = effect
          const t = 1 - lifetime, bend = .55 * Math.sin(t * Math.PI)
          const bx = x + dx * t + bend * Math.sin(rotation)
          const by = y + dy * t + bend * Math.cos(rotation)
          const bz = z + 1.5 * bend
          this.drawLine(bx, by, bz, bx - dx * .17, by - dy * .17, bz - .1 * Math.cos(t * Math.PI), .044, color)
          this.draw(this.flares, bx, by, bz, .45, .35, .45, rotation, color)
          this.draw(this.sparks, bx, by, bz, .066, .066, .066, rotation, HOT_CORE)
          break
        }
        case 'moonfall': {
          // The shaft lands at the fixed point chosen on cast, even when
          // its target has since dodged or another spear reached it first.
          const {x, y, scale, rotation, color} = effect
          const t = Math.max(0, 1 - effect.life / .25)
          const r = scale * (.94 + .06 * lifetime)
          if (t <= 0) break
          const z = .08 + 4.3 * (1 - t*t), span = .5 * (1 - t)
          const dx = Math.cos(rotation), dy = Math.sin(rotation)
          this.draw(this.auras, x, y, .08, r, 1, r, rotation, color)
          if (t < .67) {
            const size = .32 * (1 - .85*t)
            this.draw(this.shots, x+dx*.5, y+dy*.5, 4.5, size, size, size, rotation, color)
            this.draw(this.shots, x+dx*.5+.09, y+dy*.5+.03, 4.55, size, size, size, rotation, DARK_MOON)
          }
          this.drawLine(x+dx*span, y+dy*span, z, x+dx*.5, y+dy*.5, 4.6, .042, color)
          this.draw(this.sparks,x+dx*span,y+dy*span,z+.23,.065,.37,.065,-rotation,WHITE)
          this.draw(this.flares,x+dx*span,y+dy*span,z+.16,.52,.7,.52,0,color)
          break
        }
        case 'zenith': {
          const { x, y, z, color } = effect
          this.drawLine(x, y, z, x, y, 8, .15 * lifetime, WHITE)
          for (let i = 0; i < 6; i++) {
            const a = i * TAU / 6 + lifetime * 1.6
            const dx = Math.cos(a) * effect.scale, dy = Math.sin(a) * effect.scale
            this.drawLine(x, y, z, x + dx, y + dy, .29, .071 * lifetime, color)
            this.drawLine(x, y, z, x + dx * .23, y + dy * .23, 8, .036 * lifetime, color)
          }
          this.draw(this.flares, x, y, .66, 1.8 * lifetime, 2 * lifetime, 1.8 * lifetime, 0, color)
          break
        }
        case 'afterglow': {
          const { x, y, z, scale, rotation } = effect
          const size = scale * lifetime
          this.color.copy(effect.color).multiplyScalar(2.6 * lifetime)
          this.draw(this.slashes, x, y, z, size, 1, size, rotation, this.color)
          this.draw(this.flares, x, y, z, size, size * 0.55, size, rotation, this.color)
          break
        }
        case 'lightning': {
          const {x, y, z, scale, rotation, color} = effect
          this.drawArc(x, y, z, 0, 0, 0, rotation, strokePower(lifetime), color, Math.min(7.5, 2.7 + scale))
          break
        }
      }
    }
  }
}
