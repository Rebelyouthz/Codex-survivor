import type { CombatEvent } from './combat.ts'
import { directWeapon, responseIndex } from './impactMotion.ts'
import { impulsePath } from './impulsePath.ts'

export type Collection = 'field' | 'temple'
export type Reaction = 'hit' | 'death'
const templeHit = ['hurt','stagger','gut','shock','head','gun','neck','bow'] as const
const templeDeath = ['fallBack','spine','electric','blast','fallFront','bleed','collapse','thump','headfall'] as const
const fieldHit = [...templeHit,'face','back','thrown'] as const
const fieldDeath = [...templeDeath,'slow','throat','trip'] as const
export const recordings = {
  field: {hit:fieldHit, death:fieldDeath},
  temple: {hit:templeHit, death:templeDeath},
}
type Hit = (typeof fieldHit)[number]
type Death = (typeof fieldDeath)[number]
type Five<T> = [T,T,T,T,T]

// Each row selects five different performances, not five time scales.
// Temple rigs share the shorter 17-take Mixamo pack. Resolve the appropriate
// substitutions once at module load, never on a frame or for each enemy.
function temple<T extends string>(names: Five<T>, available: readonly string[], fallback: readonly string[]) {
  const used = new Set<string>()
  for (const name of names) if (available.includes(name)) used.add(name)
  for (const name of fallback) if (used.size < 5) used.add(name)
  return [...used]
}
function row(hit: Five<Hit>, death: Five<Death>) {
  return {
    field: {hit,death},
    temple: {
      hit:temple(hit,templeHit,['hurt','stagger','gut','neck','gun']),
      death:temple(death,templeDeath,['collapse','thump','fallBack','fallFront','spine']),
    },
  }
}
const bullet = row(['gun','hurt','back','stagger','gut'], ['fallBack','slow','fallFront','spine','collapse'])
const cluster = row(['back','stagger','gun','gut','hurt'], ['spine','fallFront','collapse','thump','fallBack'])
const exit = row(['back','neck','gun','hurt','stagger'], ['spine','fallFront','thump','fallBack','collapse'])
const hollow = row(['gun','hurt','gut','neck','stagger'], ['bleed','collapse','thump','fallFront','spine'])
const burst = row(['thrown','gut','stagger','back','hurt'], ['thump','blast','spine','fallBack','collapse'])
const head = row(['head','face','neck','stagger','hurt'], ['headfall','fallBack','spine','collapse','thump'])
const horn = row(['stagger','head','back','hurt','thrown'], ['spine','thump','trip','fallBack','headfall'])
const neck = row(['neck','hurt','face','head','stagger'], ['throat','collapse','bleed','fallFront','spine'])
const headStrike = (e: Partial<CombatEvent>) => e.section === 'horn' ? horn : e.section === 'neck' ? neck : head
const leg = row(['gut','stagger','hurt','back','gun'], ['trip','collapse','fallFront','thump','spine'])
const arm = row(['hurt','gun','bow','stagger','back'], ['fallFront','fallBack','thump','spine','collapse'])
const scatter = row(['thrown','gut','stagger','back','hurt'], ['blast','thump','fallBack','spine','collapse'])
const distant = row(['hurt','gun','stagger','neck','bow'], ['fallBack','fallFront','collapse','thump','spine'])
const shaft = row(['bow','gut','stagger','hurt','neck'], ['fallFront','bleed','collapse','thump','spine'])
const cut = row(['neck','stagger','hurt','gut','face'], ['throat','bleed','thump','collapse','fallFront'])
const rising = row(['face','head','thrown','stagger','neck'], ['trip','thump','headfall','fallBack','spine'])
const stab = row(['gut','bow','neck','hurt','stagger'], ['bleed','fallFront','collapse','thump','spine'])
const blast = row(['thrown','head','stagger','back','hurt'], ['blast','trip','fallBack','spine','thump'])
const arc = row(['shock','stagger','neck','back','hurt'], ['electric','collapse','thump','spine','headfall'])
const charged = row(['gun','back','shock','stagger','hurt'], ['collapse','spine','fallBack','thump','electric'])
const cold = row(['hurt','shock','stagger','neck','gut'], ['headfall','collapse','spine','thump','fallFront'])
const heat = row(['stagger','neck','hurt','gut','face'], ['slow','throat','collapse','fallFront','thump'])
const burnout = row(['stagger','hurt','gut','shock','neck'], ['slow','collapse','fallFront','thump','fallBack'])
const wave = row(['back','stagger','bow','hurt','gut'], ['fallBack','thump','trip','fallFront','collapse'])
const venom = row(['gut','neck','hurt','stagger','shock'], ['bleed','slow','fallFront','collapse','thump'])
const bleed = row(['neck','gut','stagger','face','hurt'], ['bleed','throat','thump','collapse','fallFront'])
const drain = row(['neck','gut','shock','hurt','stagger'], ['collapse','bleed','slow','fallFront','headfall'])
const curse = row(['shock','head','gut','stagger','neck'], ['spine','collapse','headfall','thump','fallFront'])
const heavy = row(['stagger','thrown','back','gut','hurt'], ['thump','trip','fallBack','blast','spine'])
const plain = row(['hurt','stagger','gut','neck','head'], ['collapse','headfall','fallFront','thump','spine'])

// Select from the verified take library once per contact. A long barb checks
// the body on exit. A cold scatter at range only singes the struck side.
const openedBarb = row(['bow','back','neck','thrown','gut'], ['spine','bleed','trip','fallBack','collapse'])
const furnace = row(['thrown','back','face','gut','stagger'], ['blast','thump','spine','slow','fallBack'])
const embers = row(['hurt','stagger','neck','bow','face'], ['slow','trip','collapse','fallFront','bleed'])
const fork = row(['gun','shock','neck','back','bow'], ['electric','spine','collapse','fallFront','thump'])
const heron = row(['stagger','head','bow','neck','shock'], ['trip','headfall','electric','collapse','fallFront'])
const salt = row(['gut','thrown','stagger','bow','back'], ['trip','blast','spine','fallBack','thump'])

function impacts(e: Partial<CombatEvent>, family: string | undefined, collection: Collection) {
  if (e.lingering) return e.source === 'bleed' ? bleed : e.element === 'fire' ? burnout : venom
  const power = e.powerId
  // The secondary elemental reflex is layered on the contacted joint by ContactMotion.
  if (e.edge) return e.zone === 'leg' ? leg : e.zone === 'head' ? headStrike(e) : e.zone === 'arm' ? arm : cut
  if (e.source === 'round-arc' || power === 'lightning' || power === 'shock') return arc
  if (power === 'stormheron') return heron
  if (power === 'saltspire') return salt
  if (e.zone === 'core') {
    const weapon = directWeapon(e)
    if (weapon === 'arcfork') return fork
    if (weapon === 'sunjaw' && e.element === 'fire') return e.openedPayload ? furnace : embers
    if (weapon === 'thornjack' && e.openedPayload && e.element === 'physical') return openedBarb
  }
  if (e.affinity === 'water') return wave
  if (e.affinity === 'bleed') return bleed
  if (e.affinity === 'siphon') return drain
  if (e.affinity === 'hex') return curse
  if (power === 'meteor' || power === 'twinfall') return impulsePath(e) === 'push' ? wave : blast
  if (e.source === 'explosion') return blast
  if (e.source === 'shatter' || e.element === 'ice') return cold
  if (e.round === 'electric' && family) return collection === 'temple' ? arc : charged
  if (e.element === 'electric') return family === 'bullet' ? charged : arc
  if (e.element === 'fire' || family === 'flame') return heat
  if (e.element === 'poison') return venom
  if (family === 'explosion') return blast
  if (e.zone === 'head') return headStrike(e)
  if (e.zone === 'leg' || e.bladeCut === 'plunge') return leg
  if (family === 'blade' || power === 'scythe' || power === 'blades') {
    if (e.bladeCut === 'stab') return stab
    if (e.bladeCut === 'rising' || e.source === 'launch') return rising
    return cut
  }
  if (family === 'bullet' || family === 'shaft' || family === 'scatter') {
    if (e.round === 'dumdum') return burst
    if (e.round === 'hollow') return hollow
    if (e.round === 'armor' || e.perforated || e.exitX !== undefined || e.priorPasses) return exit
    if (family === 'scatter') return (e.pelletTravel ?? 0) < (e.weapon === 'shotgun' ? 4.75 : 3.75) ? scatter : distant
    if (family === 'shaft') return shaft
    if (e.zone === 'arm') return arm
    return (e.strikeCount ?? 1) > 1 || (e.grouping ?? 1) > 1 ? cluster : bullet
  }
  if (e.zone === 'arm') return arm
  // A physical power may have no manual weapon family. Match its first
  // unguarded beat to the motion rather than the weapon being held.
  if (power || !family) switch (impulsePath(e)) {
    case 'overhead': return heavy
    case 'upthrow': return rising
    case 'push': return wave
    case 'draw': return drain
    case 'sweep': case 'hook': return cut
    case 'snare': return leg
    case 'point': return shaft
    case 'shrivel': return venom
    case 'surge': return curse
  }
  if (family === 'beam') return curse
  if (family === 'blunt' || (e.trauma ?? 0) >= .32) return heavy
  return plain
}

export function reactionClip(collection: Collection, action: Reaction, e: Partial<CombatEvent>, family?: string, previous?: string, recent?: string[]) {
  const clips = impacts(e,family,collection)[collection][action]
  const n = responseIndex(e)
  if (!recent) return clips[n] === previous ? clips[(n+1)%5] : clips[n]
  // Different zones have different preferred takes. A sweep can therefore
  // otherwise pick the same performance twice even with different indices.
  // Reserve at most four, so there is always a free take in the next row.
  let choice = clips[n]!
  for (let i=0; i<5; i++) {
    const next = clips[(n+i)%5]!
    if (recent.includes(next)) continue
    choice = next
    if (choice !== previous) break
  }
  if (recent.length === 4) recent.shift()
  recent.push(choice)
  return choice
}
