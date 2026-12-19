import type { SurvivorPowerId } from './combat.ts'
type Path = { name: string; color: string; ids: Skill[] }
// Fixed IDs preserve already purchased nodes, even if an old profile took a different route here.
export const SKILLS = {
  keen: { label: 'Moon Edge', cost: 1, requires: [], desc: 'Your katana deals 14% more damage.' },
  reachblade: {
    label: 'Long Arc',
    cost: 2,
    requires: ['keen'],
    desc: 'Katana sweeps reach 0.48 m farther, including specials.',
  },
  finisher: {
    label: 'Aerial Finisher',
    cost: 2,
    requires: ['keen'],
    desc: 'Launch and finish a target at the second katana special tier.',
  },
  crescendo: {
    label: 'Third Strike',
    cost: 3,
    requires: ['reachblade', 'finisher'],
    desc: 'Every third regular katana strike releases a frost wave around you.',
  },
  dash: { label: 'Chain Dash', cost: 1, requires: [], desc: 'Increase base dash range by 22%.' },
  afterimage: {
    label: 'Afterimage',
    cost: 2,
    requires: ['dash'],
    desc: 'Reduce dash cooldown by 0.14 seconds.',
  },
  slip: {
    label: 'Through the Veil',
    cost: 2,
    requires: ['dash'],
    desc: "You're invulnerable for 0.31 seconds during and after a dash. The base window is 0.18 seconds.",
  },
  wake: {
    label: 'Shock Front',
    cost: 3,
    requires: ['afterimage', 'slip'],
    desc: 'Each dash knocks enemies and projectiles away within 2.8 m of where it began.',
  },
  // Raising a guard is learned, not given. The block finds the closest threat by itself.
  block: {
    label: 'Raise Guard',
    cost: 1,
    requires: [],
    desc: 'Learn to block. Hold Block and Liv turns her guard toward the nearest attack by herself. Blocked hits deal 78% less damage.',
  },
  counter: {
    label: 'Riposte',
    cost: 1,
    requires: ['block'],
    desc: 'After a perfect parry, your next attack deals 2.45× damage instead of 1.65×.',
  },
  brace: {
    label: 'Iron Will',
    cost: 2,
    requires: ['counter'],
    desc: 'When you lower the shield it recovers 35 guard per second instead of 23.',
  },
  mirror: {
    label: 'Mirror Counter',
    cost: 2,
    requires: ['counter'],
    desc: 'Parry within 0.18 seconds of raising your shield. A perfect parry adds 2 special charge.',
  },
  shelter: {
    label: 'Last Breath',
    cost: 3,
    requires: ['brace', 'mirror'],
    desc: 'Survive one fatal hit per expedition with 25% health and two seconds of protection.',
  },
  gather: {
    label: 'Magnetism',
    cost: 1,
    requires: [],
    desc: 'Loot pickup radius grows by 1.25 m, including experience and healing.',
  },
  siphon: { label: 'Lifeline', cost: 2, requires: ['counter'], desc: 'Every sixth enemy defeated restores 3 HP.' },
  remedy: {
    label: 'Field Medicine',
    cost: 2,
    requires: ['gather'],
    desc: 'Each healing pickup restores another 8 HP.',
  },
  harvest: {
    label: 'Harvest Time',
    cost: 3,
    requires: ['siphon', 'remedy'],
    desc: 'Each experience rune grants 1 extra XP.',
  },
  quick: {
    label: 'Quick Hands',
    cost: 1,
    requires: [],
    desc: 'Reloads take 15% less time. Stacks with Battle Rhythm.',
  },
  harness: {
    label: 'Reserve Holster',
    cost: 2,
    requires: ['quick'],
    desc: 'Bring a second ranged weapon from your blueprints. Choose it under Equipment.',
  },
  surge: {
    label: 'Overcharge',
    cost: 2,
    requires: ['quick'],
    desc: 'Every defeated enemy adds 0.35 extra special charge.',
  },
  'dual-wield': {
    label: 'Dual Pistols',
    cost: 3,
    requires: ['harness', 'surge'],
    desc: 'Each pistol shot releases a second projectile dealing 75% damage at no extra ammo cost.',
  },
  pulse: {
    label: 'Pulse Engine',
    cost: 1,
    requires: [],
    desc: 'Your six automatic powers recover 10% faster.',
  },
  aurora: {
    label: 'Aurora',
    cost: 2,
    requires: ['pulse'],
    desc: 'Start with Aura at rank 1. The next Aura card raises its rank.',
  },
  fuse: {
    label: 'Stardust',
    cost: 2,
    requires: ['pulse'],
    desc: 'Automatic powers deal 15% more damage.',
  },
  ignition: {
    label: 'Starfall',
    cost: 3,
    requires: ['aurora', 'fuse'],
    desc: 'Start with Meteor Shower at rank 1. Mission house upgrades apply immediately.',
  },
  // Synergy: each node unlocks a synergy card that joins the level-up draw once both its halves are in play.
  'storm-tide': {
    label: 'Storm Tide',
    cost: 1,
    requires: [],
    desc: 'Unlocks the Storm Tide card: with Chain Lightning and Waterfall, their synergy starts at once.',
  },
  firestorm: {
    label: 'Firestorm',
    cost: 2,
    requires: ['storm-tide'],
    desc: 'Unlocks the Firestorm card: with Rune Guard and Meteor Shower, pulses set foes ablaze.',
  },
  shatterpoint: {
    label: 'Shatterpoint',
    cost: 2,
    requires: ['storm-tide'],
    desc: 'Unlocks the Shatterpoint card: with ice and lightning, frozen foes take 70% more electric damage.',
  },
  convergence: {
    label: 'Convergence',
    cost: 3,
    requires: ['firestorm', 'shatterpoint'],
    desc: 'Unlocks the Convergence card: with three automatic powers, each power hits 5% harder per power.',
  },
  // Evolution: shapes the level-up draw itself and what an evolved card becomes.
  quickening: {
    label: 'Quickening',
    cost: 1,
    requires: [],
    desc: 'A card one rank from its evolution is always among your level-up choices.',
  },
  'second-look': {
    label: 'Second Look',
    cost: 2,
    requires: ['quickening'],
    desc: 'Once per expedition, redraw the level-up cards.',
  },
  'wide-draw': {
    label: 'Wide Draw',
    cost: 2,
    requires: ['quickening'],
    desc: 'Level-ups offer four cards instead of three.',
  },
  apex: {
    label: 'Apex',
    cost: 3,
    requires: ['second-look', 'wide-draw'],
    desc: 'Evolved automatic powers deal 25% more damage and recover 10% faster.',
  },
} as const
export type Skill = keyof typeof SKILLS
export const BRANCHES: Path[] = [
  { name: 'Melee', color: '#ff9973', ids: ['keen', 'reachblade', 'finisher', 'crescendo'] },
  { name: 'Movement', color: '#67e8ce', ids: ['dash', 'afterimage', 'slip', 'wake'] },
  { name: 'Defence', color: '#85c9ff', ids: ['block', 'counter', 'brace', 'mirror', 'shelter'] },
  { name: 'Survival', color: '#c0e987', ids: ['gather', 'siphon', 'remedy', 'harvest'] },
  { name: 'Ranged', color: '#ffd382', ids: ['quick', 'harness', 'surge', 'dual-wield'] },
  { name: 'Automation', color: '#d7a2ff', ids: ['pulse', 'aurora', 'fuse', 'ignition'] },
  { name: 'Synergy', color: '#7fe3ff', ids: ['storm-tide', 'firestorm', 'shatterpoint', 'convergence'] },
  { name: 'Evolution', color: '#ffb35c', ids: ['quickening', 'second-look', 'wide-draw', 'apex'] },
]
export const CIRCUITS = {
  meteor: ['Meteor Shower', 'Impact Zone · +0.9 m radius', 'Twin Strike · a second meteor after 0.35 s'],
  aura: ['Aura', 'Wide Circle · +1 m radius', 'Resonator · +6 damage per pulse'],
  waterfall: ['Waterfall', 'Tidal Wave · +45% width', 'Flash Flood · +3 m length and homing'],
  lightning: ['Chain Lightning', 'Fork · +2 jumps', 'Conductor · +1.8 m between targets'],
  rift: ['Gravity Well', 'Horizon · +1.5 m radius', 'Singularity · +50% pull strength'],
  nova: ['North Star', 'Ice Field · +1.5 m radius', 'Cold Snap · +12 damage per wave'],
} satisfies Record<SurvivorPowerId, string[]>
export type Tuning = Partial<Record<SurvivorPowerId, number>>
export const tuneCosts = [
  { essence: 2, scrap: 3 },
  { essence: 4, ore: 3 },
] as const
