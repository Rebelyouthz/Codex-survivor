import type { CombatEvent } from './combat.ts'
import { directWeapon, impactWeight, responseIndex } from './impactMotion.ts'
import { tightVolley } from './volleyImpact.ts'
import { impulsePath } from './impulsePath.ts'
import { reaction } from './reaction.ts'

// Signed local displacements. The first beat checks the struck link, the
// second loads its support. Keep the final contact through the paired rite.
export function ringContact() {
  return {
    at:-100, variant:0, power:0, charged:false, frozen:false, arc:false,
    zone:'core' as CombatEvent['zone'], section:undefined as CombatEvent['section'],
    source:undefined as CombatEvent['source'], round:undefined as CombatEvent['round'],
    element:'physical' as CombatEvent['element'], point:.5, side:1, high:false,
    tempo:1, bank:0, bow:0, reach:0, lag:0, check:0, curl:0, roll:0, give:0,
    primed:false, through:false, opened:false,
  }
}
export type RingContact = ReturnType<typeof ringContact>

export function sameContact(h: RingContact, e: CombatEvent, side: number) {
  return h.side === side && h.zone === e.zone && h.section === e.section &&
    h.source === (e.powerId ?? e.source ?? e.weapon) && h.element === e.element &&
    h.round === e.round && h.primed === !!e.primed && h.opened === !!e.openedPayload &&
    h.through === (!!e.perforated || e.exitX !== undefined || !!e.priorPasses)
}

export function readRingContact(h: RingContact, e: CombatEvent, clock: number, side: number, across: number, along: number, reinforce: boolean) {
  const weapon = directWeapon(e), path = impulsePath(e, weapon)
  const profile = weapon || e.powerId ? reaction(e) : undefined
  const volley = tightVolley(e)
  const scattered = e.pelletTravel !== undefined && !volley
  const through = !!e.perforated || e.exitX !== undefined || !!e.priorPasses
  const bullet = e.round === 'armor' ? .82 : e.round === 'dumdum' ? 1.21 : e.round === 'hollow' ? 1.12 : 1
  const load = (.63 + .37 * (profile?.force ?? 1)) * (scattered ? .52 : 1) * bullet *
    (through ? .83 : 1) * (e.primed ? 1.19 : 1)
  const raw = load * impactWeight(e) * (.21 + (e.zone === 'head' ? .08 : 0) +
    (e.affinity === 'water' ? .07 : 0) + Math.min(.17, (e.trauma ?? 0)*3))
  const extra = Math.max(0,raw-.4)
  const power = extra ? .4 + extra/(1+8*extra) : raw
  if (reinforce) {
    h.power = Math.max(h.power,power)
    return
  }
  h.side = side
  h.zone = e.zone
  h.section = e.section
  h.point = e.limbPoint ?? .5
  h.source = e.powerId ?? e.source ?? e.weapon
  h.round = e.round
  h.element = e.element
  h.primed = !!e.primed
  h.through = through
  h.opened = !!e.openedPayload
  h.high = e.zone === 'head'
  h.arc = e.powerId === 'lightning' || e.powerId === 'thunderhead' || e.source === 'round-arc' ||
    weapon === 'storm' || weapon === 'prism'
  const sword = weapon === 'katana'
  const overhead = path === 'overhead' || (sword && (e.bladeCut === 'plunge' || e.bladeStep === 7))
  const hooked = path === 'hook' || path === 'draw'
  const cut = !!e.edge || path === 'sweep' || sword
  const rising = path === 'upthrow' || (sword && e.bladeCut === 'rising')
  const shaft = weapon === 'longbow' || weapon === 'crossbow' || weapon === 'thornjack' ||
    weapon === 'harpoon' || weapon === 'foldbow' || weapon === 'sunspike' || weapon === 'needler'
  h.tempo = .72 + .83 * (profile?.recovery ?? .30)
  h.bank = cut ? .63 : overhead ? .055 : path === 'push' ? .17 : e.zone === 'arm' ? .44 : .22
  h.bow = overhead ? .59 : rising ? -.57 : hooked ? .32 : path === 'push' ? -.33 :
    h.high ? -.43 : e.zone === 'leg' ? .19 : -.16
  // A rear entry pitches the upper body forward. A sweep, a falling
  // stone or a pull carries its own direction independent of the shooter.
  if (!overhead && !hooked && !rising && !cut) h.bow *= -along
  h.reach = overhead ? 1 : hooked ? .79 : shaft ? .6 : cut ? .41 :
    path === 'push' || volley ? .68 : .07
  h.lag = shaft ? (through ? 1.2 : 5.3) : hooked ? 4.2 : cut ? 3.1 : overhead ? 0 : 1.7
  // Expanding loads close the ribs or kick the exit shoulder open. A bolt
  // tugs after the initial strike only when it lodges in the target.
  h.check = e.round === 'hollow' ? .54 : e.round === 'dumdum' ? -.43 :
    through || e.round === 'armor' ? -.19 : shaft ? (h.opened ? .59 : .32) : .08
  h.curl = e.element === 'ice' ? -.22 : e.element === 'fire' ? .67 : hooked || shaft ? .51 :
    volley ? -.46 : cut ? .37 : scattered ? .33 : .14
  h.roll = -.24 * across + side * (e.element === 'poison' ? .44 : cut ? -.34 : volley ? .25 : .1)
  h.give = e.affinity === 'hex' || e.affinity === 'siphon' ? .56 :
    e.element === 'poison' ? .43 : e.element === 'fire' ? -.19 : sword && e.bladeCut === 'stab' ? .52 : .08
  h.at = clock
  h.variant = responseIndex(e)
  h.power = power
  h.charged = e.element === 'electric'
  h.frozen = e.element === 'ice'
}
