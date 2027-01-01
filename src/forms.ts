import type { SurvivorPowerId, WeaponId } from './combat.ts'

export type Pattern = { title: string; effect: string }
export type Allocation = { form: boolean; force: number; tempo: number }
export const points = (rank: number) => Math.min(4, Math.floor(rank / 2))
export const spent = (a: Allocation) => Number(a.form) * 2 + a.force + a.tempo
/** The default draft belongs to this offered rank. The live allocation is untouched. */
export function tuneRank(a: Allocation, rank: number) {
  a.force += points(rank) - spent(a)
  return a
}
export const validAllocation = (a: Allocation, rank: number) =>
  typeof a.form === 'boolean' &&
  [a.force, a.tempo].every((n) => Number.isInteger(n) && n >= 0) &&
  spent(a) <= points(rank)
const pattern = (title: string, effect: string): Pattern => ({ title, effect })
export const forms: Record<WeaponId | SurvivorPowerId, Pattern> = {
  knifeflight: pattern('First blood', 'Each knife hits its first target 25% harder.'),
  stormlash: pattern('Backhand', 'Whip back along the same arc for 45% damage.'),
  fusepot: pattern('Second fuse', 'Detonate again 0.18 s later for 40% damage.'),
  skyaxe: pattern('Backsplit', 'Extend the cleft backward to match its forward reach.'),
  stormheron: pattern('Backdraft', 'The return flight deals 80% of the outward hit instead of 45%.'),
  saltspire: pattern('Brine collar', 'Spikes hold light enemies for 0.95 seconds instead of 0.45 seconds.'),
  ghostbow: pattern('Through the veil', 'After the first body, each arrow deals 50% more damage.'),
  ramshead: pattern('Concussion', 'Pin light foes for 0.65 s after impact.'),
  glassharp: pattern('Winter chord', 'All notes chill for 1.45 s, including the first.'),
  stonehail: pattern('Keystone', 'The first stone lands in the centre and crushes for 30% more.'),
  dustdevil: pattern('Vacuum', 'Raise the inward speed of light foes from 4.5 to 8 m/s.'),
  waspnest: pattern('Queen', 'The first wasp strikes the hive target for 60% more damage.'),
  cinderlock: pattern('Flying sparks', 'Even the ordinary rounds now split into three sparks at 42% each.'),
  keelbolt: pattern('Twin keels', 'Fire a pair of steel bolts at 64% damage apiece. Both pierce.'),
  hornetgun: pattern('Queen’s eye', 'Group the dart barrels 67% closer to the aim line.'),
  saltshot: pattern('Cold brine', 'Halve the salt cone and add 10% pellet damage.'),
  glacerifle: pattern('Ice flutes', 'Reduce frost needle spread by 58%.'),
  sawthorn: pattern('Rip saw', 'Cutters pass through one additional enemy, up to four passes.'),
  veindrinker: pattern('Red chalice', 'Main fangs deal 12% more damage, including the last chamber.'),
  tidecoil: pattern('Needle jet', 'Narrow the jets by 73% and pierce one extra target, up to four passes.'),
  wraithbell: pattern('Death knell', 'Main orbs hit 18% harder. All orbs fly 20% faster.'),
  cindermaw: pattern('Kiln throat', 'Focus the burning coals into a 39% tighter cone.'),
  emberkite: pattern('Solar knot', 'The inner half also gets the 30% damage bonus.'),
  hailwheel: pattern('Winter lock', 'Repel light foes across the entire wheel and hold them for 0.45 s.'),
  thornshot: pattern('Twin hedges', 'Grow an opposite cone behind Liv. Overlapping thorns strike once.'),
  voltlance: pattern('Back current', 'The lance also fires straight back through Liv.'),
  gravechoir: pattern('Last rites', 'The double damage threshold rises from 30% to 50% health.'),
  firefault: pattern('Updraft', 'The fire pillars launch lighter foes into the air.'),
  glacialrift: pattern('Ice crossing', 'Raise a second wall across the first. Each foe takes one hit.'),
  briarwell: pattern('Knotweed', 'Hold lighter foes for 0.65 s as the roots pull.'),
  thunderhead: pattern('Storm eye', 'The first lightning strike hits 40% harder.'),
  twinfall: pattern('Conjunction', 'Add 45% damage where both blasts overlap, even on a lone target.'),
  razorwing: pattern('Third blade', 'Cut across both wings with a third blade. Overlapping cuts deal 100%, 45%, then 35%.'),
  soulfang: pattern('Lone prey', 'If only one foe is within reach, the bite deals 55% more damage.'),
  tidefork: pattern('Deep channel', 'The centre jet deals 40% more damage.'),
  voidloom: pattern('Silk bonds', 'Hold each linked light foe for 0.45 s.'),
  cindercoil: pattern('Twin serpents', 'A second spiral coils out from the opposite side. It hits for 50% damage on overlap.'),
  bloodmill: pattern('Iron hub', 'The hollow centre now hits for 60% damage. The teeth still deal full damage.'),
  redtithe: pattern('Blood price', 'Slow every drained foe for 1.25 s.'),
  floodgate: pattern('Breaking crest', 'The final third of the flood deals 35% more damage.'),
  nightveil: pattern('Totality', 'The inner half of the eclipse deals 50% more damage.'),
  blightpool: pattern('Concentrate', 'Where two or more pools overlap, the one poison hit deals 35% more damage.'),
  longbow: pattern('Close flight', 'Draw the outer arrows 45% closer to the centre line.'),
  crossbow: pattern('Twin stirrup', 'Split each primary bolt into a pair at 64% damage apiece. Both pierce.'),
  revolver: pattern('Match cylinder', 'Reduce cylinder spread by 75%, including the last chamber.'),
  blunderbuss: pattern('Trumpet choke', 'Reduce pellet spread by 42%.'),
  chakram: pattern('Vesica', 'Two cutting discs fly apart at 65% damage each.'),
  railgun: pattern('Superconductor', 'Add 16% impact damage to primary rail shots.'),
  flaregun: pattern('Twin signals', 'Fire a pair of flares in a wide V at 65% damage each.'),
  needler: pattern('Split fang', 'Two parallel darts at 63% each. The first poisons for the next.'),
  arcfork: pattern('Surge cell', 'The last main charge in each magazine deals 65% more damage.'),
  sunjaw: pattern('Lion’s mane', 'Fire seven primary embers instead of five. Each ember hits for 88%.'),
  thornjack: pattern('Twin barbs', 'The open barb deals 70% more damage instead of 40%.'),
  slugger: pattern('Icebreaker', 'The frozen slug passes through one additional body.'),
  repeater: pattern('Three of a kind', 'Send a third round down the centre. All three hit for 78% each.'),
  sunspike: pattern('Sun Skewer', 'Link two pierced targets. Recall draws them together. Heavy foes stagger in place.'),
  foldbow: pattern(
    'The Loom',
    'Three primary arrows close a triangle. Its edges contract, cutting each foe once for 120% of normal wire damage.',
  ),
  glassgun: pattern(
    'Kaleidoscope',
    'At 60 heat a bank shot splits into three 40% return rays. Adds 10 heat on a split. No further bounce.',
  ),
  pistol: pattern(
    'Dead Reckoning',
    'A headshot primes your next main round to ricochet for 45% to a new foe within 4 m.',
  ),
  smg: pattern('Zigzag', 'Every sixth trigger sends two free 35% rounds. Alternates tight and wide pairs.'),
  shotgun: pattern('Wedge', 'Three pellets form a slug. It punches through at 50% damage between two fans.'),
  machineGun: pattern(
    'Saw Chain',
    'Every fourth shot from the eighth splits on contact into two 25% fragments. A 0.4 s gap resets the chain.',
  ),
  rifle: pattern(
    'Crossmark',
    'Land four main rounds on one target. The fourth pierces an extra body at full strength.',
  ),
  nailer: pattern(
    'Suture',
    'Nail two foes within 3 m. Pulling the nails cuts a third foe between them for half the extraction damage.',
  ),
  harpoon: pattern(
    'Windlass',
    'Hit scenery to anchor for 2 s. Fire again to reel nearby light foes up to 1.4 m towards it.',
  ),
  viper: pattern('Brood', 'Kill a poisoned foe to send two 30% poison darts to fresh targets within 3 m.'),
  shard: pattern('Glass Scissors', 'Shards cross 3 m ahead. The middle 0.5 m deals 15% extra damage.'),
  frost: pattern(
    'Ice Pike',
    'Three needles in a chilled foe fire a physical splinter behind it for 60%. Once per chill.',
  ),
  prism: pattern(
    'Light Fork',
    'After one hit the beam divides its remaining pierce between two rays 12° apart. 55% each, capped at 100% per foe.',
  ),
  rocket: pattern(
    'Airburst',
    'Four charges burst across a line at 38% power and 60% radius. Shared limit of 105% per foe.',
  ),
  mortar: pattern(
    'Barrage',
    'Bounce 2.4 m past impact. Deal 70% then 45% after 0.3 s. Overlapping pools share one poison tick.',
  ),
  flame: pattern(
    'Forked Tongue',
    'Fire splits around the first body into two wider flanks at 65% each. Overlaps cap at 100%.',
  ),
  sun: pattern('Solar Loop', 'On return, the disc sweeps a half orbit around you. New victims take 40% once.'),
  storm: pattern('Conduit', 'Connect consecutive strikes within 2 s. Up to two foes in the line take 30% each.'),
  lantern: pattern(
    'Vigil',
    'One spirit guards your back for 2 s. It interrupts a nearby attacker or rejoins the hunt.',
  ),
  katana: pattern(
    'Mirror Cut',
    'Turn sharply between quick cuts to strike new targets behind you in a 90° arc for 40% after 0.12 s. Dash to cancel.',
  ),
  censer: pattern('Smoke Ring', 'Slams send a half circle beyond the crater. Pull in light foes at the edge for 45%.'),
  meteor: pattern(
    'Trinity',
    'Three impacts in a triangle, 0.1 s apart. Each deals 62% at 69% radius. Shared limit of 105% per foe.',
  ),
  lodestar: pattern(
    'Pendulum',
    'The weight swings through the mark twice, at 75% then 40% damage. Only the first impact pushes.',
  ),
  sunbee: pattern(
    'Waggle Dance',
    'Two bees flank one joint. One sting and one shared mark exposing 15% more damage instead of 10%.',
  ),
  sandclock: pattern(
    'Hourglass',
    'All grains hang at full reach for 0.30 s, then reverse together. Each grain hits once per direction.',
  ),
  scythe: pattern(
    'Twin Reaping',
    'Sweep 150° ahead and behind at once. 90% damage per edge. Full Moon covers both halves.',
  ),
  lightning: pattern(
    'Storm Gate',
    'Link the first and last targets for 0.6 s. Up to two new foes take 35% each, capped at 25% of chain damage.',
  ),
  quake: pattern('Fault Fork', 'Second impact splits into two flanking faults at 60% each. Overlaps cap at 100%.'),
  aura: pattern(
    'Shield Gap',
    'Every third pulse trades a 90° rear gap for a forward arc that stops one ordinary shot.',
  ),
  waterfall: pattern(
    'Breakwater',
    'Split around the first heavy foe. Two 60% waves reunite 3 m later. Shared limit of 110%.',
  ),
  blades: pattern('Shears', 'Alternate blades run backwards in an orbit 0.45 m farther out.'),
  pyre: pattern(
    'Cinder Trail',
    'Every other burst follows your recent footsteps. Stand still to keep the straight line.',
  ),
  orbit: pattern('Tide', 'Changing direction contracts the orbit to 70%, then sweeps it out to 130%.'),
  rift: pattern('Twin Wells', 'Two wells at 70% radius pull once, then merge after 0.65 s. Each foe takes one hit.'),
  nova: pattern(
    'Ice Front',
    'Freeze on the way out for 70%. The returning wave cuts the same targets for 45% physical damage.',
  ),
  ravens: pattern(
    'Relay',
    'The first pair hunts a shooter together. The second bird curves behind for 20% extra damage.',
  ),
  sunwheel: pattern('Backspin', 'The returning disc deals 30% more damage. Move across a pack to redirect its path.'),
  bonefan: pattern('Quill drill', 'Narrow the fan from 62° to 32°. A spike deals 25% more after its first hit.'),
  frostchain: pattern('Rime cuffs', 'Pin each hooked light foe for 0.4 s. Brutes and bosses resist the pin.'),
  scarab: pattern('Carrion feast', 'Bites deal 40% more to targets already suffering from poison.'),
  prismray: pattern('Crown lens', 'A thicker crystal focuses 30% more damage into Brutes and Wardens.'),
  hands: pattern(
    'Grave Chain',
    'After a grasp wears off, one new walking foe within 3 m of its edge is rooted for half the duration.',
  ),
  totem: pattern(
    'Bone Bridge',
    'Two posts alternate shots at the original rate. Enemies crossing between them slow by 15%.',
  ),
  hexes: pattern(
    'Triad',
    'Three armed signs enclose a trap. The first intruder collapses all three for up to two blasts per foe.',
  ),
  bell: pattern('Undertow', 'Great tolls strike for 70% on the way out, then 45% on the way back.'),
  bramble: pattern('Cross hedge', 'Raise a second hedge at right angles. Each enemy is caught only once.'),
  geyser: pattern('Aftershock', 'The same vent erupts again after 0.53 s for 45% damage.'),
  sundial: pattern('Dusk and dawn', 'Sunlight deals 70% damage on the first sweep, then 50% sweeping back.'),
  mire: pattern('Sinkhole', 'Each pulse pulls lighter enemies toward the centre of the bog.'),
  avalanche: pattern('Split ridge', 'Two more lanes fan out from Liv. Overlapping rocks still hit each foe once.'),
}
export const formFor = (id: string) => (Object.hasOwn(forms, id) ? forms[id as keyof typeof forms] : undefined)

// A recycled enemy slot represents a new target even within a delayed volley.
export type Body = { id: number; generation: number }
export const bodyKey = (foe: Body) => foe.generation * 65536 + foe.id
export function sharedLimit(limit: number) {
  const damage = new Map<number, number>()
  return (foe: Body, raw: number) => {
    const key = bodyKey(foe),
      before = damage.get(key) ?? 0
    const accepted = Math.min(raw, Math.max(0, limit - before))
    damage.set(key, before + accepted)
    return accepted
  }
}
export function lineDistance(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const u = bx - ax,
    v = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * u + (y - ay) * v) / (u * u + v * v || 1)))
  return Math.hypot(x - ax - t * u, y - ay - t * v)
}
