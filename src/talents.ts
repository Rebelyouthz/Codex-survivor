import type { SurvivorPowerId } from './combat.ts'
type Path = { name: string; color: string; ids: Skill[] }
// Fixed IDs preserve already purchased nodes, even if an old profile took a different route here.
export const SKILLS = {
  keen: { label: 'Månslipning', cost: 1, requires: [], desc: 'Katanans skada ökar med 14 %.' },
  reachblade: {
    label: 'Lång båge',
    cost: 2,
    requires: ['keen'],
    desc: 'Katanans svep når 0,48 m längre, även vid specialangrepp.',
  },
  finisher: {
    label: 'Luftavslut',
    cost: 2,
    requires: ['keen'],
    desc: 'Lyft och avsluta redan med katanans andra specialnivå.',
  },
  crescendo: {
    label: 'Tredje slaget',
    cost: 3,
    requires: ['reachblade', 'finisher'],
    desc: 'Vart tredje vanligt katanahugg utlöser en extra isvåg omkring dig.',
  },
  dash: { label: 'Kedjedash', cost: 1, requires: [], desc: 'Dashens räckvidd ökar med 22 % av grundvärdet.' },
  afterimage: {
    label: 'Efterbild',
    cost: 2,
    requires: ['dash'],
    desc: 'Återhämtningen efter en dash kortas med 0,14 sekunder.',
  },
  slip: {
    label: 'Genom slöjan',
    cost: 2,
    requires: ['dash'],
    desc: 'Du är osårbar i 0,31 s under och efter en dash. Grundtiden är 0,18 s.',
  },
  wake: {
    label: 'Tryckfront',
    cost: 3,
    requires: ['afterimage', 'slip'],
    desc: 'Varje dash spränger undan fiender och deras projektiler inom 2,8 m där du startar.',
  },
  counter: {
    label: 'Kontring',
    cost: 1,
    requires: [],
    desc: 'Efter en perfekt parering ger nästa attack 2,45× skada i stället för 1,65×.',
  },
  brace: {
    label: 'Järnvilja',
    cost: 2,
    requires: ['counter'],
    desc: 'När du släpper skölden återhämtar den 35 skydd per sekund i stället för 23.',
  },
  mirror: {
    label: 'Spegelsvar',
    cost: 2,
    requires: ['counter'],
    desc: 'Parera under 0,18 s vid blockstart. En perfekt parering laddar specialmätaren med 2.',
  },
  shelter: {
    label: 'Sista andetaget',
    cost: 3,
    requires: ['brace', 'mirror'],
    desc: 'Överlev en dödlig träff per expedition med 25 % liv och två sekunders skydd.',
  },
  gather: {
    label: 'Dragningskraft',
    cost: 1,
    requires: [],
    desc: 'Fyndradien växer med 1,25 m. Gäller även kristaller och läkande fynd.',
  },
  siphon: { label: 'Livstråd', cost: 2, requires: ['counter'], desc: 'Var sjätte besegrad fiende läker 3 liv.' },
  remedy: { label: 'Fältvård', cost: 2, requires: ['gather'], desc: 'Varje läkande fynd ger ytterligare 8 liv.' },
  harvest: {
    label: 'Skördetid',
    cost: 3,
    requires: ['siphon', 'remedy'],
    desc: 'Varje blå erfarenhetskristall ger 1 extra XP.',
  },
  quick: {
    label: 'Snabba händer',
    cost: 1,
    requires: [],
    desc: 'Omladdningar tar 15 % kortare tid. Kombineras med Stridstempo.',
  },
  harness: {
    label: 'Reservhölster',
    cost: 2,
    requires: ['quick'],
    desc: 'Ta med ett andra distansvapen från dina ritningar. Välj det i Utrustning.',
  },
  surge: {
    label: 'Överladdning',
    cost: 2,
    requires: ['quick'],
    desc: 'Varje besegrad fiende fyller specialmätaren med 0,35 extra.',
  },
  'dual-wield': {
    label: 'Dubbla pistoler',
    cost: 3,
    requires: ['harness', 'surge'],
    desc: 'Varje pistolattack skickar en andra projektil med 75 % skada utan extra förbrukning.',
  },
  pulse: {
    label: 'Pulsverk',
    cost: 1,
    requires: [],
    desc: 'Dina sex automatiska krafter återhämtar sig 10 % snabbare.',
  },
  aurora: {
    label: 'Norrsken',
    cost: 2,
    requires: ['pulse'],
    desc: 'Starta med Aura i rang 1. Nästa aurakort höjer rangen.',
  },
  fuse: {
    label: 'Stjärnstoft',
    cost: 2,
    requires: ['pulse'],
    desc: 'Träffar från automatiska krafter ger 15 % mer skada.',
  },
  ignition: {
    label: 'Stjärnfall',
    cost: 3,
    requires: ['aurora', 'fuse'],
    desc: 'Starta även med Meteorregn i rang 1. Ändringar från missionshuset gäller direkt.',
  },
} as const
export type Skill = keyof typeof SKILLS
export const BRANCHES: Path[] = [
  { name: 'Närstrid', color: '#ff9973', ids: ['keen', 'reachblade', 'finisher', 'crescendo'] },
  { name: 'Rörelse', color: '#67e8ce', ids: ['dash', 'afterimage', 'slip', 'wake'] },
  { name: 'Försvar', color: '#85c9ff', ids: ['counter', 'brace', 'mirror', 'shelter'] },
  { name: 'Överlevnad', color: '#c0e987', ids: ['gather', 'siphon', 'remedy', 'harvest'] },
  { name: 'Distans', color: '#ffd382', ids: ['quick', 'harness', 'surge', 'dual-wield'] },
  { name: 'Automatik', color: '#d7a2ff', ids: ['pulse', 'aurora', 'fuse', 'ignition'] },
]
export const CIRCUITS = {
  meteor: ['Meteorregn', 'Nedslagsfält · +0,9 m radie', 'Tvilling · en andra meteor efter 0,35 s'],
  aura: ['Aura', 'Vid cirkel · +1 m radie', 'Resonator · +6 skada per puls'],
  waterfall: ['Vattenfall', 'Flodvåg · +45 % bredd', 'Störtflod · +3 m längd och målsökning'],
  lightning: ['Kedjeblixt', 'Förgrening · +2 hopp', 'Ledare · +1,8 m mellan mål'],
  rift: ['Gravitationsbrunn', 'Horisont · +1,5 m radie', 'Singularitet · +50 % dragkraft'],
  nova: ['Polstjärna', 'Isfält · +1,5 m radie', 'Köldknäpp · +12 skada per våg'],
} satisfies Record<SurvivorPowerId, string[]>
export type Tuning = Partial<Record<SurvivorPowerId, number>>
export const tuneCosts = [
  { essence: 2, scrap: 3 },
  { essence: 4, ore: 3 },
] as const
