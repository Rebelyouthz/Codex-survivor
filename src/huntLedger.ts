import type { Enemy } from './combat.ts'
import { isWeaver } from './weaverDamage.ts'
import type { Breed } from './bestiary.ts'

// Only the current expedition mutates these counters. Banking them shares the
// run receipt with XP, so an interrupted return can never pay a second time.
export function emptyHunt() {
  return {
    kills: 0, skeletons: 0, wolves: 0, spiders: 0, mantids: 0, kings: 0, goats: 0, witches: 0,
    hounds: 0, giants: 0, vampires: 0, cult: 0, frost: 0, scales: 0, drakes: 0, demons: 0,
    grave: 0, visitors: 0, bats: 0, worms: 0, head: 0, ice: 0, poison: 0, electric: 0,
    bladed: 0, heavy: 0, sidearm: 0, shot: 0,
    // These start at zero on older profiles. 'head' remains the manual medal ledger.
    headHits: 0, headKills: 0,
  }
}
export type Hunt = ReturnType<typeof emptyHunt>
const hunts: Partial<Record<Breed, keyof Hunt>> = {
  skeleton: 'skeletons', bones: 'skeletons', werewolf: 'wolves', mantid: 'mantids',
  king: 'kings', goatman: 'goats', bockfot: 'goats', hexer: 'witches', dogman: 'hounds',
  jotun: 'giants', troll: 'giants', vampire: 'vampires', acolyte: 'cult', cantor: 'cult',
  rimejaw: 'frost', frostseer: 'frost', reptile: 'scales', lizard: 'scales',
  draconian: 'drakes', devil: 'demons', ashmaw: 'demons', draugr: 'grave', ashguard: 'grave',
  grey: 'visitors', visitor: 'visitors', mothman: 'bats',
}
// Called once after resolving the actual contact and protected health floor.
// A critical roll, cosmetic head reaction or subsequent damage tick is not a contact.
export function countHeadHit(h: Hunt, zone: string, paid: number) {
  if (zone !== 'head' || !(paid > 0) || !Number.isFinite(paid)) return false
  h.headHits++
  return true
}

export function creditedToWeapon(weapon: string, power?: string, source = weapon) {
  return !power && weapon !== 'enemy' && (source === weapon || source === 'air' || source === 'launch' || source === 'execution')
}

export function countHunt(h: Hunt, foe: Pick<Enemy, 'kind'|'breed'|'guise'|'bug'|'hunter'|'practiceDummy'|'gilded'|'denizen'|'shrike'>,
  zone: string, element: string, weapon: string, power?: string, source = weapon, directHead = false) {
  if (foe.practiceDummy) return
  h.kills++
  if (directHead && zone === 'head') h.headKills++
  // Story hordes use a guise for the visible species, special spawns use
  // a breed. Insect, burrow and treasure bodies supersede both.
  const body = !foe.denizen && !foe.bug && !foe.gilded && !foe.shrike && !foe.hunter
    ? foe.breed ?? foe.guise : undefined
  const key = body && hunts[body]
  if (key) h[key]++
  if (foe.denizen === 'worm') h.worms++
  if (!foe.denizen && isWeaver(foe)) h.spiders++
  if (foe.kind === 'brute' || foe.kind === 'ram') h.heavy++
  if (foe.kind === 'shooter' || foe.kind === 'seer') h.shot++
  if (element === 'ice' || element === 'poison' || element === 'electric') h[element]++
  // Generic effects carry the active gun for rendering. They are not gun kills.
  if (creditedToWeapon(weapon, power, source)) {
    if (weapon === 'katana') h.bladed++
    if (weapon === 'pistol') h.sidearm++
    if (zone === 'head') h.head++
  }
  return body
}
