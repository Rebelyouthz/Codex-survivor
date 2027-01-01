import { fieldOptions } from './fieldPaths.ts'
import type { CardChoice, SurvivorPowerId, WeaponId } from './combat.ts'

export const MAX_RANK = 8
// Preserve the entry and end points of the original power curves.
export function powerWeight(rank: number) {
  return rank <= 3 ? Math.max(0, rank) : 3 + ((Math.min(MAX_RANK, rank) - 3) * 2) / (MAX_RANK - 3)
}
export function passiveWeight(rank: number) {
  return rank <= 3 ? rank : 3 + 0.4 * (rank - 3)
}
export type PathId =
  | 'p1' | 'p2' | 'p3' | 'p4' | 'p5'
  | 'focus'
  | 'rapid'
  | 'reserve'
  | 'fork'
  | 'signature'
  | 'hunt'
  | 'technique'
  | 'echo'
  | 'cycle'
  | 'bleed'
  | 'through'
  | 'slide'
  | 'lunge'
type Route = { title: string; icon: string; text: string; color: string }
export type PathOption = Route & { id: PathId; picked: number; cap: number }
const gold = '#ffc777',
  sea = '#72e7cf',
  blue = '#84bfff',
  flare = '#ff966f',
  violet = '#ce9eff',
  blood = '#ff6b62'
const perk = (title: string, icon: string, text: string, color: string): Route => ({ title, icon, text, color })
const paths = {
  focus: perk('Focused strike', 'keen', '+12% damage', gold),
  rapid: perk('Rapid strike', 'quick', '+8% attack rate', sea),
  reserve: perk('Sleight of hand', 'magazine', '12% shorter reload time', blue),
  hunt: perk('Giant killer', 'execution', '+18% damage against Brutes and Wardens', flare),
  bleed: perk('Open wound', 'linger', 'Hits bleed for another 30% of their damage', blood),
  through: perk('In and out', 'pierce', '+1 target pierced. Each body passed adds 15% damage', gold),
  slide: perk('Point blank', 'shotgun', 'Close shells hit 20% harder and send foes sliding', flare),
  lunge: perk('Long stride', 'dash', 'Step 0.85 m further into a cut and throw foes 45% harder', sea),
}
// Each signature is a one-time change to the selected weapon only.
const signatures: Record<WeaponId | SurvivorPowerId, Route> = {
  knifeflight: perk('Boot sheath', 'knifeflight', 'Throw one more knife at a separate foe.', gold),
  stormlash: perk('Roundhouse', 'stormlash', 'Add 40° to the sweep.', blue),
  fusepot: perk('Blast cap', 'fusepot', 'Increase the blast radius by 0.58 m before area bonuses.', flare),
  skyaxe: perk('Broad cleft', 'skyaxe', 'Add 0.64 m to the width of the ground cut before area bonuses.', gold),
  stormheron: perk('Wing span','stormheron','Add 0.3 m on each side of the flight path.',blue),
  saltspire: perk('Outer horns','saltspire','Raise two more spires at the ends of the arc.',sea),
  ghostbow: perk('Full quiver', 'ghostbow', 'Add one spectral arrow to the burst.', sea),
  ramshead: perk('Ox horns', 'ramshead', 'Widen the entire lane by 0.66 m before area bonuses.', gold),
  glassharp: perk('Third string', 'glassharp', 'Add a third wave at 55% damage.', violet),
  stonehail: perk('Wide front', 'stonehail', 'Add one falling stone at each end of the line.', gold),
  dustdevil: perk('Dust wall', 'dustdevil', 'Add 0.55 m to the vortex radius before area bonuses.', gold),
  waspnest: perk('Royal brood', 'waspnest', 'Send one more wasp to a different target.', sea),
  cinderlock: perk('Flint burst', 'cinderlock', 'Two more sparks in the final chamber.', flare),
  keelbolt: perk('Flanges', 'keelbolt', 'Increase bolt radius by 6.5 cm.', gold),
  hornetgun: perk('Third sting', 'hornetgun', 'Fire three darts at 80% each.', sea),
  saltshot: perk('Rock salt', 'saltshot', 'Add two salt pellets per shell.', gold),
  glacerifle: perk('Five points', 'glacerifle', 'Fire five frost needles at 75% each.', blue),
  sawthorn: perk('Forked briar', 'sawthorn', 'Fire two cutters at 62% each. Both cause bleeding.', blood),
  veindrinker: perk('Third fang', 'veindrinker', 'The last chamber fires three fangs at 72% each.', blood),
  tidecoil: perk('High surf', 'tidecoil', 'Fire five jets at 74% each. Each can soak a target.', sea),
  wraithbell: perk('Ghost passage', 'wraithbell', 'Orbs pierce one extra target, up to four passes.', violet),
  cindermaw: perk('Hot gravel', 'cindermaw', 'Fire nine coals at 79% each. One shell per volley.', flare),
  emberkite: perk('Hot air', 'emberkite', '+0.55 m blast radius.', flare),
  hailwheel: perk('Ice shelf', 'hailwheel', '+0.7 m wheel radius.', blue),
  thornshot: perk('Fanning briars', 'thornshot', 'Widen the thorn cone by 35°.', sea),
  voltlance: perk('Forked light', 'voltlance', '+0.44 m lance width.', violet),
  gravechoir: perk('Third voice', 'gravechoir', 'One more target per knell.', gold),
  firefault: perk('Lava shelf', 'firefault', '+0.38 m pillar radius.', flare),
  glacialrift: perk('Long rift', 'glacialrift', 'Extend the ice wall 1 m at both ends.', blue),
  briarwell: perk('Root web', 'briarwell', '+0.65 m root radius.', sea),
  thunderhead: perk('Live wire', 'thunderhead', 'Strike one extra enemy.', violet),
  twinfall: perk('Stardust', 'twinfall', '+0.55 m to both impact radii.', flare),
  razorwing: perk('Long edge', 'razorwing', 'Extend both ends of each cut by 0.62 m.', blood),
  soulfang: perk('Twin bite', 'soulfang', 'Bite one more foe per cast.', blood),
  tidefork: perk('Estuary', 'tidefork', 'Add two side jets for five lanes in all.', sea),
  voidloom: perk('Last knot', 'voidloom', 'Link one more foe.', violet),
  cindercoil: perk('Long tail', 'cindercoil', '+0.72 m to the outer radius.', flare),
  bloodmill: perk('Hook teeth', 'bloodmill', 'Extend the cutting rim 0.32 m on both sides.', blood),
  redtithe: perk('Offering', 'redtithe', 'Drain one more foe inside the circle.', blood),
  floodgate: perk('Spillway', 'floodgate', 'Widen the wave by 0.75 m on each side.', blue),
  nightveil: perk('Long night', 'nightveil', 'Extend the eclipse radius by 0.8 m.', violet),
  blightpool: perk('Deep seep', 'blightpool', 'Each pool gains 0.3 m of radius.', sea),
  sunwheel: perk('Broad rim', 'sunwheel', '+0.14 m cutting radius.', gold),
  bonefan: perk('Pale comb', 'bonefan', '+2 spikes per fan.', gold),
  frostchain: perk('Twin hooks', 'frostchain', '+1 hooked foe per cast.', blue),
  scarab: perk('Brood', 'scarab', '+1 hunting beetle.', sea),
  prismray: perk('Cut glass', 'prismray', '+0.3 m beam width.', violet),
  longbow: perk('Five feathers','longbow','Three arrows become five at 80% each. The same draw costs one nock.',sea),
  crossbow: perk('Siege heads','crossbow','Pierce a third extra target, up to four passes.',gold),
  revolver: perk('Last word','revolver','The final chamber deals +80% damage instead of +35%.',flare),
  blunderbuss: perk('Grape shot','blunderbuss','Pack thirteen pellets instead of ten, at 92% damage each.',gold),
  chakram: perk('Crescent rim','chakram','Widen the cutting radius by 7 cm.',sea),
  railgun: perk('Fourth rail','railgun','Pierce a fourth extra target.',blue),
  flaregun: perk('Beacon','flaregun','Increase the first impact flare from 1.65 m to 2.2 m.',flare),
  needler: perk('Second fang','needler','Poisoned targets take +45% instead of +25% direct damage.',sea),
  arcfork: perk('Copper crown','arcfork','Add one jump to each cell, up to four.',blue),
  sunjaw: perk('Gold choke','sunjaw','Tighten the main ember spread by 35%.',gold),
  thornjack: perk('Draw weight','thornjack','Pierce one more body, up to four extra.',blood),
  slugger: perk('Cold iron','slugger','Chilled targets take +45% instead of +20% direct damage.',blue),
  repeater: perk('Regulated barrels','repeater','Halve the spread of each pair.',gold),
  flame: perk('Wide throat', 'flame', 'Open the cone by 7° on both sides.', flare),
  nailer: perk('Four is enough', 'nailer', 'The fourth nail drives them all out, not the fifth.', gold),
  mortar: perk('Fat shell', 'mortar', '+0.5 m radius for the burst and the pool.', sea),
  lantern: perk('Third spirit', 'lantern', 'Let out one more spirit each time.', blue),
  censer: perk('Longer chain', 'censer', '+0.4 m sweep and +0.3 m slam radius.', gold),
  ravens: perk('One more raven', 'ravens', 'Another raven joins the flock.', violet),
  hands: perk('Mass grave', 'hands', '+0.45 m radius.', sea),
  totem: perk('Two mouths', 'totem', 'Strike two foes at a time.', sea),
  hexes: perk('Full circle', 'hexes', 'Two more signs can lie on the ground.', flare),
  bell: perk('Deep water', 'bell', '+0.9 m reach for every toll.', blue),
  bramble: perk('Long runners', 'bramble', 'Grow the hedge 1 m farther on each side.', sea),
  geyser: perk('Steam dome', 'geyser', '+0.65 m eruption radius.', flare),
  sundial: perk('Long day', 'sundial', 'Sweep an extra 50°.', gold),
  mire: perk('Floodplain', 'mire', '+0.55 m bog radius.', sea),
  avalanche: perk('Overhang', 'avalanche', 'One extra boulder at the end of each lane.', blue),
  sunspike: perk('Retrieval', 'sunspike', 'Recall after 0.15 s instead of 0.3 s.', gold),
  foldbow: perk('Long spool', 'foldbow', 'The wire stays taut for 1.2 s longer.', blue),
  glassgun: perk('Silver backing', 'glassgun', 'Raise reflected damage from 50% to 70%.', gold),
  harpoon: perk('Barbed tip', 'harpoon', 'Pierce two additional targets.', gold),
  viper: perk('Glass fangs', 'viper', 'Widen each dart by 55%.', sea),
  shard: perk('Ice needle', 'shard', 'Add one shard to every fan.', blue),
  quake: perk('Seismic lens', 'quake', 'Widen both impacts by 0.6 m.', gold),
  pyre: perk('Long fuse', 'pyre', 'Extend the line of fire by one burst.', flare),
  orbit: perk('Mirror', 'orbit', 'Add a third satellite.', violet),
  blades: perk('One more edge', 'blades', 'Add a spinning blade.', blue),
  lodestar: perk('Broad foot', 'lodestar', '+0.38 m impact radius.', gold),
  sandclock: perk('More sand', 'sandclock', 'Send out two extra grains.', sea),
  sunbee: perk('Scout', 'sunbee', '+2 m search range, also in Solar Eclipse.', gold),
  scythe: perk('Long shaft', 'scythe', 'Reach 0.55 m farther.', gold),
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
  knifeflight: perk('Needle point', 'knifeflight', 'Each knife can pierce one more body.', gold),
  stormlash: perk('Spare link', 'stormlash', 'Extend the lash by 1 m before area bonuses.', blue),
  fusepot: perk('Short fuse', 'fusepot', 'Burst after 0.33 s instead of 0.53 s.', flare),
  skyaxe: perk('Long scar', 'skyaxe', 'Extend the forward cut by 1.6 m.', gold),
  stormheron: perk('High glide','stormheron','Extend the search and dive path by 2 m.',blue),
  saltspire: perk('Crystal bed','saltspire','Add 0.35 m to each eruption radius.',sea),
  ghostbow: perk('Hollow shaft', 'ghostbow', 'Each arrow can pierce one extra body.', sea),
  ramshead: perk('Long charge', 'ramshead', 'Extend the charge by 2 m.', gold),
  glassharp: perk('Resonance', 'glassharp', 'Extend wave reach by 1 m before area bonuses.', violet),
  stonehail: perk('Heavy stones', 'stonehail', 'Add 0.4 m to each impact radius before area bonuses.', gold),
  dustdevil: perk('Long drift', 'dustdevil', 'Travel for one extra pulse.', gold),
  waspnest: perk('Scent', 'waspnest', 'Increase the hive hunt radius by 1.6 m before area bonuses.', sea),
  cinderlock: perk('Coal dust', 'cinderlock', '+5.5 cm spark radius.', flare),
  keelbolt: perk('Main spring', 'keelbolt', 'Bolts fly 40% faster.', gold),
  hornetgun: perk('Clear tube', 'hornetgun', 'Darts fly 25% faster.', sea),
  saltshot: perk('Dry salt', 'saltshot', 'Pellets fly for 0.12 s longer.', gold),
  glacerifle: perk('Hard freeze', 'glacerifle', 'Needles pierce one extra target, up to four passes.', blue),
  sawthorn: perk('Long barbs', 'sawthorn', 'Increase the cutting radius by 6 cm.', blood),
  veindrinker: perk('Blood rush', 'veindrinker', 'Fangs fly 40% faster.', blood),
  tidecoil: perk('Pressure tank', 'tidecoil', 'Jets travel 30% faster.', sea),
  wraithbell: perk('Resonance', 'wraithbell', 'Increase the spectral orb radius by 8 cm.', violet),
  cindermaw: perk('Long fuse', 'cindermaw', 'Coals fly 0.1 s longer, adding 2.8 m at base speed.', flare),
  emberkite: perk('High flight', 'emberkite', 'Aim 3 m farther.', flare),
  hailwheel: perk('Black ice', 'hailwheel', 'Chill lasts another 0.65 s.', blue),
  thornshot: perk('Long stems', 'thornshot', 'Extend the cone by 1.5 m.', sea),
  voltlance: perk('Long spark', 'voltlance', 'The lance reaches 3 m farther.', violet),
  gravechoir: perk('Cathedral', 'gravechoir', 'Reach 2.5 m farther.', gold),
  firefault: perk('Long break', 'firefault', 'Add a pillar at either end.', flare),
  glacialrift: perk('Pressure ridge', 'glacialrift', '+0.7 m wall thickness.', blue),
  briarwell: perk('Deep hook', 'briarwell', 'Pull light enemies 75% harder.', sea),
  thunderhead: perk('Ion bridge', 'thunderhead', '+1.4 m range between strikes.', violet),
  twinfall: perk('Far orbit', 'twinfall', 'Target foes 3 m farther away.', flare),
  razorwing: perk('Keen eye', 'razorwing', 'Pick a target up to 2 m farther away.', gold),
  soulfang: perk('Scent trail', 'soulfang', 'Bite foes 1.6 m farther away.', blood),
  tidefork: perk('Water lance', 'tidefork', 'Extend all jets by 2 m.', blue),
  voidloom: perk('Silver line', 'voidloom', 'Each link can jump 1.4 m farther.', violet),
  cindercoil: perk('Fire scales', 'cindercoil', 'Widen the burning trail by 0.26 m per side.', flare),
  bloodmill: perk('Track prey', 'bloodmill', 'Pick a target up to 2 m farther away.', blood),
  redtithe: perk('Wide chalice', 'redtithe', 'Drain victims 1 m farther from the altar.', gold),
  floodgate: perk('Runoff', 'floodgate', 'The flood travels an extra 1.8 m.', blue),
  nightveil: perk('Dark horizon', 'nightveil', 'Pick a target up to 2.5 m farther away.', violet),
  blightpool: perk('Spores', 'blightpool', 'Grow two more satellite pools.', sea),
  sunwheel: perk('Long cast', 'horizon', 'Fly 1.5 m farther before returning.', gold),
  bonefan: perk('Hollow marrow', 'pierce', 'Each spike pierces one more foe.', flare),
  frostchain: perk('Long links', 'horizon', '+1.5 m hook range.', blue),
  scarab: perk('Scent', 'horizon', 'Find prey up to 2 m farther out.', sea),
  prismray: perk('Far focus', 'horizon', 'Pierce 2 m farther.', violet),
  longbow: perk('Hardened oak','longbow','Each arrow pierces one extra foe.',gold),
  crossbow: perk('Winged quarrel','crossbow','Widen the bolt radius by 4 cm.',blue),
  revolver: perk('Hot load','revolver','Rounds travel 30% faster and farther.',flare),
  blunderbuss: perk('Dry powder','blunderbuss','Pellets fly for 0.1 s longer.',blue),
  chakram: perk('Keen rim','chakram','Cut through one more foe.',gold),
  railgun: perk('Coil jacket','railgun','Increase the dart radius by 5 cm.',violet),
  flaregun: perk('Hot core','flaregun','Raise the flare splash from 40% to 55% of impact damage.',flare),
  needler: perk('Glass reed','needler','Darts travel 35% faster and farther.',sea),
  arcfork: perk('Wide tines','arcfork','Increase bolt radius from 8 to 13 cm.',blue),
  sunjaw: perk('Long flame','sunjaw','Extend the 35% close-range bonus from 2.4 to 3.6 m.',flare),
  thornjack: perk('Hair trigger','thornjack','Open the barb after 3.5 m instead of 5 m.',blood),
  slugger: perk('Broad sabot','slugger','Increase slug radius from 12 to 18 cm.',blue),
  repeater: perk('Long case','repeater','Fire 30% faster projectiles with 30% more range.',sea),
  flame: perk('Long breath', 'pyre', 'The fire reaches 1.4 m farther.', gold),
  nailer: perk('Iron rain', 'span', 'The burst reaches 0.6 m farther.', flare),
  mortar: perk('Slow poison', 'viper', 'The pool lasts another 1.4 s.', sea),
  lantern: perk('Old grudge', 'focus', 'Spirits turn 60% faster towards their prey.', violet),
  censer: perk('Vespers', 'quake', 'Every second swing is a slam, not every third.', flare),
  ravens: perk('Long hunt', 'horizon', 'Each raven dives at two more foes before it returns.', blue),
  hands: perk('Cold grip', 'frost', 'Hold foes for another 0.5 s.', blue),
  totem: perk('Quick spit', 'quick', 'The totem strikes 25% sooner.', gold),
  hexes: perk('Broad strokes', 'span', '+0.4 m burst radius.', violet),
  bell: perk('Great bell', 'bell', 'Every second toll is a great one, not every third.', gold),
  bramble: perk('Hooked thorns', 'hands', 'Hold trapped foes for another 0.5 s.', sea),
  geyser: perk('Scald', 'flame', '+40% damage inside half the vent radius.', flare),
  sundial: perk('Low sun', 'sundial', 'Reach 2 m farther.', gold),
  mire: perk('Deep mud', 'mire', 'Each pulse slows for an extra 0.6 s.', sea),
  avalanche: perk('First fall', 'avalanche', 'The first boulder in each lane hits 35% harder.', blue),
  sunspike: perk('Broadhead', 'sunspike', 'Raise returning damage from 60% to 80%.', gold),
  foldbow: perk('Saw wire', 'foldbow', 'Increase cutting damage from 80% to 105%.', gold),
  glassgun: perk('Split lens', 'glassgun', 'Trade 2 m of range for a second reflection.', blue),
  harpoon: perk('Deep drill', 'harpoon', 'Add 35% bolt width.', blue),
  viper: perk('Needle jet', 'viper', 'Darts travel 25% faster and farther.', gold),
  shard: perk('Tight fan', 'shard', 'Reduce fan spread by 32%.', sea),
  quake: perk('Bedrock', 'quake', 'Increase the second impact by 35%.', gold),
  pyre: perk('Wildfire', 'pyre', 'Increase fire radius by 0.45 m.', flare),
  orbit: perk('Perigee', 'orbit', 'Pull the satellites one metre closer.', blue),
  blades: perk('Wide orbit', 'span', 'Send the blades out another 0.6 m.', sea),
  lodestar: perk('Hammerfall', 'lodestar', 'Increase the outward push by 50%.', gold),
  sandclock: perk('Long arc', 'sandclock', 'Send grains 1.25 m farther.', sea),
  sunbee: perk('Amber seal', 'sunbee', 'The mark lasts 0.7 s longer. In Eclipse the core grows by 0.2 m.', gold),
  scythe: perk('Second harvest', 'scythe', 'The scythe swings back at 60% strength.', flare),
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
  knifeflight: perk('Open cut', 'knifeflight', 'Deal 35% more to foes below half health.', gold),
  stormlash: perk('Nerve lock', 'stormlash', 'Hold light foes for 0.42 s on contact.', blue),
  fusepot: perk('Hot core', 'fusepot', 'The inner half of each blast hits 40% harder.', flare),
  skyaxe: perk('Deep bite', 'skyaxe', 'The landing point itself hits 40% harder.', gold),
  stormheron: perk('Forked bill','stormheron','Deal 35% more to Brutes and bosses on both passes.',blue),
  saltspire: perk('Brine lens','saltspire','Deal 40% more inside the inner half of each spire.',sea),
  ghostbow: perk('Parting shot', 'ghostbow', 'The last arrow deals 40% more damage.', sea),
  ramshead: perk('Battering ram', 'ramshead', 'Deal 35% more to Brutes and bosses.', gold),
  glassharp: perk('High note', 'glassharp', 'The outer third of each wave hits 40% harder.', violet),
  stonehail: perk('Quarry', 'stonehail', 'Deal 35% more to Brutes and bosses.', gold),
  dustdevil: perk('Last gust', 'dustdevil', 'The final pulse hits 55% harder.', gold),
  waspnest: perk('Swollen sting', 'waspnest', 'Deal 45% more to poisoned targets.', sea),
  emberkite: perk('Tailwind', 'emberkite', 'Recover 0.42 s sooner before speed bonuses.', flare),
  hailwheel: perk('Cold centre', 'hailwheel', '+35% damage in the inner half.', blue),
  thornshot: perk('Fresh shoots', 'thornshot', 'Recover 0.25 s sooner before speed bonuses.', sea),
  voltlance: perk('Point charge', 'voltlance', '+35% damage against the chosen foe.', violet),
  gravechoir: perk('Soloist', 'gravechoir', 'The first target takes 35% more damage.', gold),
  firefault: perk('Deep heat', 'firefault', 'The central pillar hits 40% harder.', flare),
  glacialrift: perk('Ice age', 'glacialrift', 'Extend chill by 0.9 s.', blue),
  briarwell: perk('Snag', 'briarwell', 'Slow all foes caught in the roots for 1 s.', sea),
  thunderhead: perk('Supercell', 'thunderhead', 'Lose only 4% damage per jump instead of 10%.', violet),
  twinfall: perk('Star cores', 'twinfall', 'Inner halves deal 30% extra damage.', flare),
  razorwing: perk('Scissors', 'razorwing', '+35% damage where the first two cuts cross.', blood),
  soulfang: perk('Fast pulse', 'soulfang', 'Cut base recovery by 0.3 s.', blood),
  tidefork: perk('Jet force', 'tidefork', 'Push light foes 3 m/s harder.', sea),
  voidloom: perk('Death knot', 'voidloom', 'The last foe in the weave takes 45% more damage.', violet),
  cindercoil: perk('Flare tip', 'cindercoil', '+35% damage in the outer half.', flare),
  bloodmill: perk('Blood frenzy', 'bloodmill', '+35% damage to foes below half health.', blood),
  redtithe: perk('First blood', 'redtithe', 'The first victim takes 40% more damage.', blood),
  floodgate: perk('Undertow', 'floodgate', 'Push light foes 3 m/s harder.', sea),
  nightveil: perk('Short day', 'nightveil', 'Cut base recovery by 0.4 s.', violet),
  blightpool: perk('Sticky sap', 'blightpool', 'Slow poisoned foes for 0.9 s.', sea),
  sunwheel: perk('Afterglow', 'sunwheel', '+20 percentage points of damage on return.', flare),
  bonefan: perk('Long quills', 'bonefan', '+2 m spike range.', gold),
  frostchain: perk('Deep cold', 'frostchain', 'Chill lasts another 0.7 s.', blue),
  scarab: perk('Blood scent', 'scarab', '+25% bite damage below half health.', blood),
  prismray: perk('Hot spot', 'prismray', '+25% damage against the chosen target.', violet),
  ravens: perk('Talons', 'linger', 'Dives bleed for another 45% of their damage.', blood),
  hands: perk('Drag under', 'rift', 'The hands pull foes in towards the middle.', violet),
  totem: perk('Last breath', 'nova', 'It bursts over 2.6 m when its time is up.', flare),
  hexes: perk('Chain of signs', 'storm', 'One burst sets off the signs near it, 30% harder.', gold),
  bell: perk('Ringing ears', 'focus', 'Foes it struck take 12% more damage for 3 s.', violet),
  bramble: perk('Evergreen', 'bramble', 'Keep the hedge standing for an extra second.', sea),
  geyser: perk('Flash boil', 'geyser', 'Erupt in 0.17 s instead of 0.33 s.', flare),
  sundial: perk('Horizon', 'sundial', '+35% damage on the outer half of the beam.', gold),
  mire: perk('Undercurrent', 'mire', 'Add one final poison pulse.', sea),
  avalanche: perk('Snowplough', 'avalanche', 'Drive lighter foes back along the avalanche.', blue),
  quake: perk('Fault line', 'quake', 'Bring the second quake 1.2 m closer.', violet),
  pyre: perk('Firestarter', 'pyre', 'First burst deals 50% more damage.', gold),
  orbit: perk('Halo', 'orbit', 'Increase satellite radius by 0.55 m.', blue),
  blades: perk('Serrated', 'linger', 'Blade cuts bleed for another 40% of their damage.', blood),
  lodestar: perk('Cold brass', 'lodestar', 'Chill struck foes for 0.6 s.', blue),
  sandclock: perk('Crystal sand', 'sandclock', 'Grains gain 0.09 m hit radius.', sea),
  sunbee: perk('Stinger', 'sunbee', 'Add 5 percentage points to the mark. In Eclipse the core grows by 0.15 m.', gold),
  scythe: perk('Marked for harvest', 'executioner', 'Fell lesser foes below 22% health.', violet),
  lightning: perk('Arc bridge', 'storm', '+0.9 m reach per jump.', blue),
  meteor: perk('Aftershock', 'meteor', 'A smaller second blast deals 22% damage at the impact point.', gold),
  waterfall: perk('High tide', 'waterfall', 'Extend the wave by 1.6 m.', blue),
  nova: perk('Ice teeth', 'frost', '+22% damage along the outer third of the ring.', violet),
  aura: perk('Resonance', 'aura', 'Every third pulse reaches 1.1 m farther.', violet),
  rift: perk('Accretion', 'rift', 'Expand the pull radius by 0.8 m.', blue),
}
export function sideLimit(id: string) {
  // Fire and chain have no second barrel. An extra projectile makes their sweep wider.
  if (id === 'flame' || id === 'censer') return 0
  return id === 'shotgun'
    ? 3
    : id === 'mortar' ||
        id === 'lantern' ||
        id === 'sunspike' ||
        id === 'glassgun' ||
        id === 'foldbow' ||
        id === 'harpoon' ||
        id === 'shard' ||
        id === 'rocket' ||
        id === 'sun' ||
        id === 'storm' ||
        id === 'prism'
      ? 1
      : 2
}
export function sidePercent(id: string) {
  return id === 'rocket'
    ? 22
    : id === 'mortar' || id === 'lantern'
      ? 40
      : id === 'sun' || id === 'storm' || id === 'prism'
        ? 26
        : id === 'shotgun'
          ? 75
          : 32
}
const distinctive = new Set<PathId>(['fork', 'signature', 'technique', 'echo', 'bleed', 'through', 'slide', 'lunge'])
// Roll from the offer itself, never from combat RNG. Closing a preview or
// opening it in a different order does not change enemy spawns or the choices.
export function pathsFor(
  card: CardChoice,
  seed: number,
  ranks: Partial<Record<PathId, number>>,
  all = false,
) {
  // The card owns its paths. Health, special charge and other cards in
  // the hand must never add choices to this card or its reserve list.
  if (card.kind !== 'manual' && card.kind !== 'power') return fieldOptions(card, ranks) ?? []
  const choices: PathOption[] = []
  if (!card.level || !Object.hasOwn(signatures, card.id) ||
      Object.hasOwn(echoes, card.id) !== (card.kind === 'power')) return choices
  function add(id: PathId, route: Route, cap: number) {
    const picked = ranks[id] ?? 0
    if (picked < cap) choices.push({ ...route, id, cap, picked })
  }
  add('focus', paths.focus, 3)
  if (card.kind === 'manual') add('rapid', paths.rapid, 3)
  else if (card.id !== 'blades' || card.nextLevel < MAX_RANK)
    add('cycle', perk('Short circuit', 'quick', '−8% base cooldown for this power', sea), 2)
  add('hunt', paths.hunt, 2)
  const signature = signatures[card.id as keyof typeof signatures]
  if (signature) add('signature', signature, card.id === 'lightning' ? 4 : 1)
  const technique = techniques[card.id as keyof typeof techniques]
  if (technique && (card.id !== 'lightning' || card.nextLevel >= 3)) add('technique', technique, 1)
  if (card.kind === 'power' && echoes[card.id as SurvivorPowerId]) add('echo', echoes[card.id as SurvivorPowerId], 1)
  if (card.kind === 'manual') add('bleed', paths.bleed, 2)
  if (card.id === 'katana') add('lunge', paths.lunge, 2)
  if (card.id === 'shotgun') add('slide', paths.slide, 2)
  if (card.kind === 'manual' && card.id !== 'katana') {
    if (!['rocket', 'sun', 'storm', 'flame', 'mortar', 'censer'].includes(card.id)) add('through', paths.through, 2)
    add('reserve', paths.reserve, 2)
    const pellet = card.id === 'shotgun'
    if (sideLimit(card.id))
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
  if (all || !choices.length) return choices
  let state = seed ^ Math.imul(card.nextLevel, 0x9e3779b1)
  for (const c of card.id) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  const roll = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
  // Guarantee one distinctive option when possible.
  const unique = choices.filter((x) => distinctive.has(x.id))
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

/** `quality` is what the grades of the picks have added, counted in ranks. */
export function manualGrowth(id: string, rank: number, quality = 0) {
  const step = id === 'katana' ? 0.07 : 0.115
  return step * Math.max(0, Math.max(0, Math.min(rank, MAX_RANK) - 1) + quality)
}
