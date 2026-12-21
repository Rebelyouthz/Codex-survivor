import type { CardChoice, SurvivorPowerId, WeaponId } from './combat.ts'

export const MAX_RANK = 7
export type PathId =
  'focus' | 'rapid' | 'reserve' | 'fork' | 'signature' | 'surge' | 'ward' | 'hunt' | 'technique' | 'echo' | 'cycle'
type Route = { title: string; icon: string; text: string; color: string }
export type PathOption = Route & { id: PathId; picked: number; cap: number }
const gold = '#ffc777',
  sea = '#72e7cf',
  blue = '#84bfff',
  flare = '#ff966f',
  violet = '#ce9eff'
const perk = (title: string, icon: string, text: string, color: string): Route => ({ title, icon, text, color })
const paths = {
  focus: perk('Focused strike', 'keen', '+12% damage', gold),
  rapid: perk('Rapid strike', 'quick', '+8% attack rate', sea),
  reserve: perk('Sleight of hand', 'magazine', '12% shorter reload time', blue),
  surge: perk('Live wire', 'focus', 'Gain 3 special charge now', violet),
  ward: perk('Field dressing', 'heart', 'Heal 18 HP now', sea),
  hunt: perk('Giant killer', 'execution', '+18% damage against Brutes and Wardens', flare),
}
// Each signature is a one-time change to the selected weapon only.
const signatures: Record<WeaponId | SurvivorPowerId, Route> = {
  katana: perk('Silk arc', 'katana', 'Extend all katana cuts by 0.3 m', sea),
  pistol: perk('Duelist', 'pistol', 'Perfect reload shots deal another 25% of base damage', gold),
  smg: perk('Stock brace', 'smg', '35% tighter burst spread', sea),
  shotgun: perk('Choke', 'shotgun', 'Concentrate the pellet cone by 28%', gold),
  machineGun: perk('Belt drive', 'machineGun', '+1 target pierced per bullet', blue),
  rifle: perk('Dead centre', 'rifle', 'Headshots deal another 25% of base damage', gold),
  rocket: perk('Blast collar', 'rocket', '+0.45 m blast radius', flare),
  prism: perk('Refraction', 'prism', 'Cut through two more targets per beam', blue),
  frost: perk('Cold bore', 'frost', '+1 target pierced per shard', blue),
  sun: perk('Solar orbit', 'sun', 'Seek the next target up to 2 m farther away', gold),
  storm: perk('Arc relay', 'storm', 'Each chain can jump to one more target', violet),
  meteor: perk('Impact basin', 'meteor', '+0.45 m impact radius', flare),
  nova: perk('Glacier ring', 'nova', '+0.65 m frost radius', blue),
  rift: perk('Event horizon', 'rift', 'Pull enemies in 30% harder', violet),
  aura: perk('Outer halo', 'aura', '+0.4 m aura radius', sea),
  waterfall: perk('Floodplain', 'waterfall', 'Widen the wave by 22%', blue),
  lightning: perk('Conductor', 'lightning', '+1 bounce to a fresh enemy', violet),
}

const techniques: Record<WeaponId | SurvivorPowerId, Route> = {
  lightning: perk('Forked sky', 'forked-sky', '+1 bolt at 45% power. Prefers an untouched target.', gold),
  meteor: perk('Ember bed', 'meteor', 'Keep the impact burning for another 0.6 s.', flare),
  waterfall: perk('Undertow', 'waterfall', 'Draw enemies toward the centre of the wave.', sea),
  rift: perk('Crushing core', 'rift', '+25% damage inside the central 2 m.', violet),
  nova: perk('Deep winter', 'nova', 'Chill lasts another 0.5 s.', blue),
  aura: perk('Repulsor', 'aura', 'Push enemies out of the inner half of the ring.', sea),
  katana: perk('Half moon', 'katana', 'Widen the arc of normal cuts on both sides.', gold),
  pistol: perk('First blood', 'pistol', 'The first round of a full magazine pierces two extra targets.', flare),
  smg: perk('Slipstream', 'smg', 'Travel 25% faster and farther per burst.', sea),
  shotgun: perk('Breaching load', 'shotgun', 'Pellets shove their targets back.', gold),
  rifle: perk('Tracer core', 'rifle', 'Each round keeps flying through one extra target.', blue),
  machineGun: perk('Heavy links', 'machineGun', 'Increase bullet width by 40%.', gold),
  rocket: perk('Flashpoint', 'rocket', 'Standard rockets ignite targets for 1.2 s.', flare),
  prism: perk('Light sheet', 'prism', 'Widen the lance by 45%.', sea),
  frost: perk('Permafrost', 'frost', 'Shards chill for another 0.5 s.', blue),
  sun: perk('Long orbit', 'sun', 'Add one ricochet before the disc expires.', gold),
  storm: perk('High voltage', 'storm', 'Arcs can bridge another 1.3 m between targets.', violet),
}
const echoes: Record<SurvivorPowerId, Route> = {
  lightning: perk('Arc bridge', 'storm', '+0.9 m reach per jump.', blue),
  meteor: perk('Aftershock', 'meteor', 'A smaller second blast deals 22% damage at the impact point.', gold),
  waterfall: perk('High tide', 'waterfall', 'Extend the wave by 1.6 m.', blue),
  nova: perk('Ice teeth', 'frost', '+22% damage along the outer third of the ring.', violet),
  aura: perk('Resonance', 'aura', 'Every third pulse reaches 1.1 m farther.', violet),
  rift: perk('Accretion', 'rift', 'Expand the pull radius by 0.8 m.', blue),
}
export function sideLimit(id: string) {
  return id === 'shotgun' ? 3 : id === 'rocket' || id === 'sun' || id === 'storm' || id === 'prism' ? 1 : 2
}
export function sidePercent(id: string) {
  return id === 'rocket' ? 22 : id === 'sun' || id === 'storm' || id === 'prism' ? 26 : id === 'shotgun' ? 75 : 32
}
// Roll from the offer itself, never from combat RNG. Closing a preview or
// opening it in a different order does not change enemy spawns or the choices.
export function pathsFor(
  card: CardChoice,
  seed: number,
  ranks: Partial<Record<PathId, number>>,
  canCharge: boolean,
  hurt: boolean,
) {
  const choices: PathOption[] = []
  if (!card.level || !(card.kind === 'manual' || card.kind === 'power')) return choices
  function add(id: PathId, route: Route, cap: number) {
    const picked = ranks[id] ?? 0
    if (picked < cap) choices.push({ ...route, id, cap, picked })
  }
  add('focus', paths.focus, 3)
  if (card.kind === 'power') add('cycle', perk('Short circuit', 'quick', '−8% base cooldown for this power', sea), 2)
  else add('rapid', paths.rapid, 3)
  add('hunt', paths.hunt, 2)
  const signature = signatures[card.id as keyof typeof signatures]
  if (signature) add('signature', signature, card.id === 'lightning' ? 2 : 1)
  const technique = techniques[card.id as keyof typeof techniques]
  if (technique && (card.id !== 'lightning' || card.nextLevel >= 3)) add('technique', technique, 1)
  if (card.kind === 'power' && echoes[card.id as SurvivorPowerId]) add('echo', echoes[card.id as SurvivorPowerId], 1)
  if (card.kind === 'manual' && card.id !== 'katana') {
    add('reserve', paths.reserve, 2)
    const pellet = card.id === 'shotgun'
    add(
      'fork',
      perk(
        pellet ? 'Packed shell' : 'Forked shot',
        'split',
        '+1 ' + (pellet ? 'pellet' : 'side shot') + ' at ' + sidePercent(card.id) + '% damage · no ammo cost',
        flare,
      ),
      1,
    )
  }
  if (canCharge) add('surge', paths.surge, 1)
  if (hurt) add('ward', paths.ward, 1)
  let state = seed ^ Math.imul(card.nextLevel, 0x9e3779b1)
  for (const c of card.id) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  const roll = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
  // Guarantee one distinctive option when possible.
  const unique = choices.filter(
    (x) => x.id === 'fork' || x.id === 'signature' || x.id === 'technique' || x.id === 'echo',
  )
  const milestone =
    card.id === 'lightning'
      ? card.nextLevel === 2
        ? 'signature'
        : card.nextLevel >= 3 && !ranks.technique
          ? 'technique'
          : undefined
      : undefined
  const first =
    unique.find((x) => x.id === milestone) ??
    (unique.length ? unique[roll(unique.length)] : choices[roll(choices.length)])
  const hand = [first]
  choices.splice(choices.indexOf(first), 1)
  // Keep the remaining offers variable. A guaranteed milestone is a choice, not a free cast.
  if (card.kind === 'power' && card.nextLevel === 4) {
    const index = choices.findIndex((x) => x.id === 'cycle')
    if (index >= 0) hand.push(choices.splice(index, 1)[0])
  }
  while (hand.length < 3 && choices.length) hand.push(choices.splice(roll(choices.length), 1)[0])
  return hand
}

export function manualGrowth(id: string, rank: number) {
  const step = id === 'katana' ? 0.1 : 0.18
  return step * Math.max(0, Math.min(rank, 5) - 1) + 0.04 * Math.max(0, rank - 5)
}
