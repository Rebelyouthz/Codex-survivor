import type { CombatSim } from './combat.ts'
import { reached } from './arsenal.ts'
import { rescued } from './voyage.ts'
import { emptyHunt, type Hunt } from './huntLedger.ts'
import type { ProgressionState as Profile, Building, Rarity } from './progression.ts'
import type { WearKind } from './sets.ts'
import type { ModelId } from './makers.ts'
import type { TrialArm } from './trialArms.ts'

export const shelves = ['Hunts', 'Weapons', 'Journeys', 'Camp', 'Relics'] as const
export const sheets = ['hunt', 'arms', 'journey', 'camp', 'relics'] as const
export type Ledger = {
  hunt: Hunt
  claimed: string[]
  featured: string
  tracked: string
  market: number
  orders: string[]
  /** Number of approved expeditions at the last purchase. */
  shipment: number
  trades: number
  extracts: number
}
export type Prize =
  | { kind: 'coins' | 'parts' | 'tokens' | 'essence' | 'weave' | 'alloy' | 'couplings'; amount: number }
  | { kind: 'item'; id: WearKind | ModelId; rarity: Rarity }
  | { kind: 'arm'; id: TrialArm }
// Passing a live run is a read-only preview. Eligibility and delivery always read saved totals.
type Measure = (s: Profile, run?: CombatSim) => number
type Buildings = Record<Building, {phases: readonly unknown[]}>
export type Goal = {
  id: string; title: string; task: string; target: number; read: Measure; prize: Prize
  sheet: number; tile: number
}
const coins = (amount: number): Prize => ({ kind: 'coins', amount })
const parts = (amount: number): Prize => ({ kind: 'parts', amount })
const tokens = (amount: number): Prize => ({ kind: 'tokens', amount })
const essence = (amount: number): Prize => ({ kind: 'essence', amount })
const alloy = (amount: number): Prize => ({ kind: 'alloy', amount })
const weave = (amount: number): Prize => ({ kind: 'weave', amount })
const couplings = (amount: number): Prize => ({ kind: 'couplings', amount })
const item = (id: WearKind | ModelId, rarity: Rarity): Prize => ({ kind: 'item', id, rarity })
const arm = (id: TrialArm): Prize => ({ kind: 'arm', id })
const hunt = (id: keyof Hunt): Measure => (s, run) =>
  s.ledger.hunt[id] + (run?.route ? Math.min(run.kills, run.hunt[id]) : 0)
const deed = (id: keyof Profile['deeds']): Measure => (s, run) =>
  reached(id, s.deeds[id], Math.floor(run?.tally[id] ?? 0))
// The Lost Hours is one Hard story, shared across the party. Only its
// consecutive rescues count. Neither replays nor Eclipse add extra chapters.
const highestHard: Measure = s => Math.max(Math.min(4, rescued(s.campaign)), ...Object.values(s.campaign.hardCleared))
const reloads: Measure = (s, run) => s.perfectReloads + (run?.route || run?.endless ? run.perfectReloads : 0)
const dodges: Measure = (s, run) => s.perfectDodges + (run?.perfectDodges ?? 0)
const chain: Measure = (s, run) => Math.max(s.bestChain, run?.bestChain ?? 0)
const bestKills: Measure = (s, run) => Math.max(
  run?.kills ?? 0, ...Object.values(s.records).map(r => r.kills), ...(s.campaign.log?.pages ?? []).map(r => r.kills),
)
const routes: Measure = s => s.paths.clears.filter(Boolean).length
const knownMagic: Measure = s => Object.values(s.workshop.grimoire.ranks).filter(Boolean).length

/** Save IDs are names, independent of atlas coordinates, order and wording. */
export function catalogue(buildings: Buildings): Goal[] {
  const built = (id: Building): Measure => s => Number(s.buildings[id] >= buildings[id].phases.length)
  const list: Goal[] = []
  function add(id: string, title: string, task: string, target: number, read: Measure, prize: Prize) {
    list.push({ id, title, task, target, read, prize, sheet: Math.floor(list.length / 25), tile: list.length % 25 })
  }
  // Hunts count confirmed kills on the four story maps, including failed attempts.
  add('bone-road','Five Hundred Bones','Defeat 500 skeletons, including bone warriors',500,hunt('skeletons'),item('night-mantle','Legendary'))
  add('canopy','Empty Skies','Bring down 50 flying enemies',50,deed('flyers'),coins(9))
  add('wolf','Silver Thread','Hunt 12 werewolves',12,hunt('wolves'),weave(2))
  add('silk','Cut the Web','Defeat 25 Barrow Weavers',25,hunt('spiders'),item('night-stride','Rare'))
  add('mantid','Folded Blades','Silence 6 Mantid Choir hunters',6,hunt('mantids'),alloy(2))
  add('ossuary','Uncrowned','Defeat an Ossuary King',1,hunt('kings'),tokens(1))
  add('goat','Horns at Dusk','Defeat 8 goatmen or the Host',8,hunt('goats'),parts(3))
  add('witch','Break the Hex','Defeat 18 hexers',18,hunt('witches'),essence(4))
  add('dog','Cold Trail','Hunt 6 Dogmen',6,hunt('hounds'),coins(10))
  add('mountain','Below the Ridge','Fell 5 trolls or Jötnar',5,hunt('giants'),item('mork-breaker','Epic'))
  add('dawn','First Light','Defeat 8 vampires',8,hunt('vampires'),essence(5))
  add('choir','Broken Vow','Defeat 60 acolytes or cantors',60,hunt('cult'),weave(3))
  add('frost','Last Whiteout','Defeat 12 Rimejaws or Whiteout Oracles',12,hunt('frost'),item('night-boots','Epic'))
  add('scale','Shed Skin','Hunt 30 reptilian scouts or lizards',30,hunt('scales'),parts(4))
  add('dragon','Sand Dragon','Hunt 4 Draconians',4,hunt('drakes'),item('night-shards','Epic'))
  add('ash','Coal and Brimstone','Defeat 10 devils or Cinder Maws',10,hunt('demons'),couplings(2))
  add('dead','The Walking Dead','Defeat 100 undead',100,deed('dead'),coins(14))
  add('visitor','No Signal','Defeat 30 Greys or Visitors',30,hunt('visitors'),item('lind-prism','Rare'))
  add('sable','Night Wing','Hunt 18 Sable Devils',18,hunt('bats'),weave(2))
  add('worm','Underfoot','Defeat 10 burrowing worms',10,hunt('worms'),alloy(3))
  add('crown','Crown Taker','Defeat 15 champions',15,deed('champions'),item('night-bands','Epic'))
  add('mass','Heavy Footfalls','Defeat 120 brutes or charging enemies',120,hunt('heavy'),couplings(2))
  add('lord','Keeper of the Ring','Defeat 3 Wardens',3,deed('wardens'),tokens(2))
  add('sentinel','Dust to Dust','Defeat 50 Draugr or Ash Guards',50,hunt('grave'),item('night-drop','Epic'))
  add('eclipse','Long Night','Defeat 10,000 enemies on story maps',10000,hunt('kills'),tokens(6))

  add('cinder','Hot Brass','Score 60 pistol kills',60,hunt('sidearm'),arm('cinderlock'))
  add('keel','Clear a Lane','Defeat 25 brutes or chargers',25,hunt('heavy'),arm('keelbolt'))
  add('hornet','Double Sting','Land 8 perfect reloads',8,reloads,arm('hornetgun'))
  add('salt','Close Quarters','Defeat 4 champions',4,deed('champions'),arm('saltshot'))
  add('glacier','White Needle','Score 100 ice kills',100,hunt('ice'),arm('glacerifle'))
  add('kite','First Ember','Score 20 fire kills',20,deed('burned'),arm('emberkite'))
  add('wheel','Cold Front','Perform 15 perfect dodges',15,dodges,arm('hailwheel'))
  add('thorn','Bitter Seed','Defeat 50 shooters or seers',50,hunt('shot'),arm('thornshot'))
  add('lance','Grounded','Score 50 electric kills',50,hunt('electric'),arm('voltlance'))
  add('knell','Last Bell','Defeat 180 undead',180,deed('dead'),arm('gravechoir'))
  add('fault','Fault Line','Score 150 fire kills',150,deed('burned'),arm('firefault'))
  add('rift','Across the Ice','Finish the third chapter with Liv',3,s=>s.campaign.cleared.liv,arm('glacialrift'))
  add('briar','Wild Root','Clear 2 trial stones',2,deed('trials'),arm('briarwell'))
  add('thunder','Storm Line','Reach a chain of 200',200,chain,arm('thunderhead'))
  add('twin','Two Falling Stars','Defeat 5 Wardens',5,deed('wardens'),arm('twinfall'))
  add('slug','Long Barrel','Defeat 350 enemies with ranged weapons',350,deed('bullets'),item('mork-eclipse','Rare'))
  add('cuts','Honed Edge','Defeat 150 enemies with the katana',150,deed('cuts'),alloy(2))
  add('arrows','One Breath','Score 150 kills in one run',150,bestKills,parts(3))
  add('slip','Blue Guard','Perform 40 perfect dodges',40,dodges,couplings(1))
  add('reload','Clockwork','Land 35 perfect reloads',35,reloads,item('svale-twin','Epic'))
  add('duel','Lead Rain','Score 1,000 ranged weapon kills',1000,deed('bullets'),alloy(4))
  add('eye','Red Eye','Finish 50 enemies with a weapon hit to the head',50,hunt('head'),item('svale-whistle','Rare'))
  add('green','Slow Burn','Score 75 poison kills',75,hunt('poison'),essence(6))
  add('arc','Living Wire','Score 300 electric kills',300,hunt('electric'),tokens(2))
  add('coil','Steel Serpent','Defeat 800 enemies with the katana',800,hunt('bladed'),item('lind-vault','Epic'))

  add('chest','Spoils','Open a war chest',1,deed('chests'),coins(5))
  add('time','Another Sunrise','Survive 5 minutes across runs',300,deed('seconds'),essence(2))
  add('gem','Raw Power','Reach level 8 in a run',8,deed('level'),parts(2))
  add('north','True North','Complete 3 supply expeditions',3,s=>s.workshop.sorties,weave(1))
  add('link','Unbroken','Reach a chain of 25',25,chain,coins(7))
  add('circle','Pass the Stones','Clear Stonehenge with Liv',1,s=>s.campaign.cleared.liv,tokens(1))
  add('pyramid','Temple of Sand','Clear the second chapter with Liv',2,s=>s.campaign.cleared.liv,couplings(1))
  add('south','Polar Crown','Win 3 chapters in a Hard story',3,highestHard,alloy(6))
  add('isle','Beyond the Shore','Win 8 campaign battles',8,s=>s.stats.victories,tokens(3))
  add('door','Red Threshold','Win the first chapter on Hard',1,highestHard,tokens(2))
  add('torch','Light Below','Clear a side route',1,routes,parts(3))
  add('map','Uncharted','Clear side routes on 3 different maps',3,routes,weave(3))
  add('key','Under Lock','Complete both Giza seals',2,s=>Number(s.completedRuns.includes('giza-seal-1'))+Number(s.completedRuns.includes('giza-seal-2')),couplings(2))
  add('jewel','Deep Blue','Clear tier 3 of a side route',3,s=>Math.max(...s.paths.clears),tokens(3))
  add('gate','All Roads','Clear a side route on every map',4,routes,essence(10))
  add('wreath','Against the Odds','Return alive with 3 story supply shipments',3,s=>s.ledger.extracts,coins(16))
  add('hour','Borrowed Time','Survive 1 hour across runs',3600,deed('seconds'),weave(4))
  add('bolt','Power Surge','Score 500 power kills',500,deed('powers'),parts(4))
  add('eagle','High Country','Reach level 14 in a run',14,deed('level'),tokens(2))
  add('loop','Second Wind','Return from defeat 5 times',5,s=>s.stats.deaths,coins(8))
  add('liv','The Red Thread','Complete Liv’s story',4,s=>s.campaign.cleared.liv,tokens(4))
  add('sera','The Empty Chair','Complete Sera’s story',4,s=>s.campaign.cleared.sera,item('night-mantle','Relic'))
  add('inez','The Last Receipt','Complete Inez’s story',4,s=>s.campaign.cleared.inez,item('night-bands','Relic'))
  add('hard','Black Crown','Complete any story on Hard',4,highestHard,item('night-drop','Mythical'))
  add('phoenix','All Three Fires','Complete Liv’s, Sera’s and Inez’s original stories on Hard',12,s=>Object.values(s.campaign.hardCleared).reduce((a,b)=>a+b,0),tokens(12))

  add('hearth','A Place to Return','Light the Hearth',1,built('hearth'),coins(3))
  add('cabin','Under One Roof','Finish the Cabin',1,built('home'),weave(1))
  add('stash','Safe Keeping','Build Gear & Inventory',1,built('stash'),parts(1))
  add('forge','First Sparks','Finish the Forge',1,built('forge'),alloy(1))
  add('scribe','Signed and Sealed','Finish the Mission House',1,built('questboard'),essence(2))
  add('trade','Open for Trade','Finish the Trading Post',1,built('shop'),coins(6))
  add('hatch','Warm Straw','Build the Hatchery',1,built('hatchery'),weave(2))
  add('clinic','Steady Hands','Build the Implant Clinic',1,built('ripperdoc'),alloy(2))
  add('lens','Night Watch','Align the Observatory lens',1,built('observatory'),essence(4))
  add('home','Nine Lights','Finish all 9 buildings',9,s=>(Object.keys(buildings) as Building[]).filter(id=>s.buildings[id]===buildings[id].phases.length).length,tokens(3))
  add('timber','Fall Line','Land 12 timber hits on expeditions',12,(s,run)=>s.timberHits+(run?.timberHits??0),parts(2))
  add('ore','Prospector','Reach 3 field veins',3,s=>s.veins,alloy(1))
  add('coins','Travel Fund','Gather 200 coins on runs',200,deed('coins'),coins(12))
  add('moss','Spore Cloud','Score 20 poison kills',20,hunt('poison'),essence(3))
  add('bottle','Collector','Open 10 camp boxes',10,s=>s.workshop.boxes,parts(4))
  add('plate','The Apprentice','Craft 3 different patterns',3,s=>s.workshop.crafted.length,weave(2))
  add('jewelbox','Fine Work','Craft 10 different patterns',10,s=>s.workshop.crafted.length,alloy(4))
  add('stock','In Good Hands','Calibrate a weapon at the Forge',1,s=>Number(s.workshop.calibrated),parts(2))
  add('gloves','Steady Grip','Claim 5 camp contracts',5,s=>s.claimed.length,coins(12))
  add('steel','Full Workshop','Craft 20 different patterns',20,s=>s.workshop.crafted.length,couplings(3))
  add('book','First Words','Learn 2 different spells',2,knownMagic,essence(5))
  add('paw','Full House','Raise a roster of 3 pets',3,s=>s.pets.length + Object.keys(s.guests).length,weave(3))
  add('tree','New Growth','Reach profile level 10',10,s=>s.hero.level,tokens(2))
  add('mask','Behind the Counter','Open the Black Market',1,s=>s.ledger.market,coins(4))
  add('compass','A Name in Every Port','Trade on the Black Market 8 times',8,s=>s.ledger.trades,item('night-shards','Legendary'))
  // The fifth plate is appended intact so older medals retain their coordinates.
  add('red-saw','Sawtooth','Defeat 90 enemies with the katana',90,deed('cuts'),arm('sawthorn'))
  add('blood-price','Blood Price','Defeat 12 vampires',12,hunt('vampires'),arm('veindrinker'))
  add('sluice','Water Hammer','Land 18 perfect reloads',18,reloads,arm('tidecoil'))
  add('dirge','Funeral Bell','Fell 125 cultists or cantors',125,hunt('cult'),arm('wraithbell'))
  add('coal','Furnace Mouth','Fell 20 devils or Cinder Maws',20,hunt('demons'),arm('cindermaw'))

  add('red-flight','Shear Line','Bring down 125 flyers',125,deed('flyers'),arm('razorwing'))
  add('ivory','Pale Ivory','Defeat 16 champions',16,deed('champions'),arm('soulfang'))
  add('three-tines','Three Tines','Defeat 40 foes with electricity',40,hunt('electric'),arm('tidefork'))
  add('spool','Dark Weaver','Hunt 45 Barrow Weavers',45,hunt('spiders'),arm('voidloom'))
  add('fire-coil','Fire Serpent','Burn 90 foes to death',90,deed('burned'),arm('cindercoil'))

  add('red-wheel','Grist','Fell 75 brutes or chargers',75,hunt('heavy'),arm('bloodmill'))
  add('tribute','Scarlet Offering','Defeat 4 Wardens',4,deed('wardens'),arm('redtithe'))
  add('deluge','The Flood','Fell 45 foes using terrain',45,deed('field'),arm('floodgate'))
  add('black-sun','Veil of Night','Defeat 650 enemies with automatic powers',650,deed('powers'),arm('nightveil'))
  add('bloom','Foul Water','Defeat 70 enemies with poison',70,hunt('poison'),arm('blightpool'))

  add('nacre-shellback','Shellback','Defeat 25 champions',25,deed('champions'),item('nacre-plate','Epic'))
  add('nacre-skin','Deep Scales','Hunt 65 reptilian scouts or lizards',65,hunt('scales'),item('nacre-scale','Rare'))
  add('nacre-path','Soundings','Survive 30 minutes across runs',1800,deed('seconds'),item('nacre-boots','Rare'))
  add('nacre-echo','Low Tide','Open 14 war chests',14,deed('chests'),item('nacre-shell','Epic'))
  add('nacre-eye','Eye of the Storm','Score 160 electric kills',160,hunt('electric'),item('nacre-pearl','Epic'))
  add('nacre-song','Siren Song','Defeat 9 Wardens',9,deed('wardens'),item('nacre-tears','Legendary'))
  add('green-glass','Sea Glass','Score 75 headshot kills with manual weapons',75,hunt('head'),item('lind-swell','Rare'))
  add('reef','Coral Feed','Score 550 ranged kills',550,deed('bullets'),item('mork-reef','Epic'))
  add('resound','Echo Chamber','Land 55 perfect reloads',55,reloads,item('svale-echo','Epic'))
  add('relic-key','Treasury Key','Clear 9 trial stones',9,deed('trials'),tokens(4))
  return list
}

export const ranks = [
  { title: 'After hours', cost: 18, medals: 6, victories: 0 },
  { title: 'Hidden stock', cost: 42, medals: 20, victories: 1 },
  { title: 'The vault', cost: 80, medals: 45, victories: 4 },
] as const
type Offer = { id: string; price: number; prize: Prize }
export function marketOffers(s: Profile): Offer[] {
  const cycle = s.workshop.sorties
  const offers: Offer[] = []
  const shelf = (level: number, id: string, price: number, goods: Prize[]) => {
    if (s.ledger.market >= level) offers.push({ id, price, prize: goods[cycle % goods.length] })
  }
  shelf(1,'kit',9,[parts(3),alloy(2),weave(2)])
  shelf(1,'rail',22,[item('svale-twin','Rare'),item('mork-eclipse','Rare'),item('lind-prism','Rare')])
  shelf(2,'fitting',30,[couplings(2),item('svale-whistle','Epic'),item('lind-vault','Epic'),item('mork-breaker','Epic')])
  shelf(3,'relic',65,[item('night-mantle','Legendary'),item('night-boots','Legendary'),item('night-bands','Legendary'),
    item('night-shards','Legendary'),item('night-stride','Legendary'),item('night-drop','Legendary')])
  return offers
}
export const sold = (s: Profile, id: string) => s.ledger.shipment === s.workshop.sorties && s.ledger.orders.includes(id)
export function readLedger(raw: unknown, goals: readonly Goal[]): Ledger {
  const saved = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<Ledger>
  const num = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? Math.min(n, 1_000_000_000) : 0
  const hunt = emptyHunt()
  for (const id of Object.keys(hunt) as (keyof Hunt)[]) hunt[id] = num(saved.hunt?.[id])
  const entries = new Set(Array.isArray(saved.claimed) ? saved.claimed : [])
  const claimed = goals.filter(g => entries.has(g.id)).map(g => g.id)
  return {
    hunt, claimed, market: Math.min(num(saved.market), ranks.length),
    featured: claimed.includes(saved.featured ?? '') ? saved.featured! : '',
    tracked: goals.some(g => g.id === saved.tracked) && !claimed.includes(saved.tracked ?? '') ? saved.tracked! : '',
    orders: ['kit','rail','fitting','relic'].filter(id=>Array.isArray(saved.orders) && saved.orders.includes(id)),
    shipment: num(saved.shipment), trades: num(saved.trades), extracts: num(saved.extracts),
  }
}
