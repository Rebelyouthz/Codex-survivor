import { stars } from './stars.ts'
import { visibleContract } from './medallions.ts'
import { induction } from './homecoming.ts'
import { useTable, workRoom } from './workHall.ts'
import type { HouseTarget } from './directory.ts'
import { canFurnish } from './homestead.ts'
import { unspentTraining } from './discipline.ts'
import { masteryView, type WorkBook } from './disciplineView.ts'
import { isArchery, arrowName } from './fieldWeapons.ts'
import { partModel, MAKERS } from './makers.ts'
import { ITEM_GUIDE } from './itemGuide.ts'
import { paintPortrait } from './cardPortrait.ts'
import { partTrialView } from './partTrialView.ts'
import { trial } from './stationTrials.ts'
import { stations, isStation, stationQuote, gain } from './stationRanks.ts'
import { disciplines, example } from './stationDisplay.ts'
import { BAG_ORDERS, itemSet, orderBag, type BagOrder } from './bagOrder.ts'
import { recipe, patterns } from './patterns.ts'
import { cuts, dies, fan, type Die } from './choke.ts'
import { isAction } from './fieldActions.ts'
import { homesteadView, type HomePanel } from './homesteadView.ts'
import { spellSchool } from './spellSchool.ts'
import { ETCH } from './etching.ts'
import { unisons, ceiling } from './mastery.ts'
import { fusionNames, pairOutcome } from './pathAtlas.ts'
import { renderHatchery } from './hatchery.ts'
import { GOODS, priceTag, storeStrip, type Good, type Price } from './purse.ts'
import { upgradeCost } from './threat.ts'
import { fitAction, fitCost, fitPrice, openBoard } from './partsBoard.ts'
import {
  MAPS,
  returnHint,
  returnRules,
  consignment,
  caravanParts,
  nextPart,
  shipment,
  phases,
  lessons,
  materials,
  specialPrice,
  ammoPaths,
  itinerary,
  pattern,
  tuneGate,
} from './workshop.ts'
import { runSpeed } from './handling.ts'
import { gripBlade, looseWrap, needsGuide, steps } from './coach.ts'
import { buildAdvice } from './field.ts'
import {
  firmware,
  cyberStats,
  seals,
  sealPowered,
  sealFor,
  linked,
  links,
  maxRank,
  readout,
  serial,
  signal,
  surgery,
  type CircuitRanks,
} from './clinic.ts'
import { fittedGems, gemLabel } from './paths.ts'
import { sealPreview } from './heroKit.ts'
import { utcDay } from './coffer.ts'
import { mountHome } from './mount.ts'
import { gem, isWearSlot, outfit, outfitStats, stitches, type Outfit } from './outfit.ts'
import { ATTRIBUTE_LABELS, renderAttributes, type Raised } from './attributes.ts'
import { renderChests, type ChestDesk } from './chests.ts'
import { renderDeck, type DeckDesk } from './deck.ts'
import { piecesOf, SET_IDS, SETS, statIcon, statName, statShort, STATS, written, type WearKind } from './sets.ts'
import { renderBench, setBook, type BenchView, type Made } from './bench.ts'
import { compareGear, guardPreview } from './gearComparison.ts'
import { GEAR, specialistFit, weapons, weaponBonuses } from './equipment.ts'
import { BONDS, deckCard, FIELD_CARDS, STARTER_CARDS, WEAPON_SPECS, intrinsicFor } from './combat.ts'
import { letters, nextLetter } from './letters.ts'
import { openTree } from './constellation.ts'
import { firstGuide } from './voiceLines.ts'
import { isEarnedArm } from './fieldArms.ts'
import { isTrialPower } from './trialArms.ts'
import { CIRCUITS, tuneCosts, type Skill } from './talents.ts'
import { lootIcon } from './rewards.ts'
import { contractMark, contractSuffix } from './honours.ts'
import {
  carried,
  STANDS,
  inspectStand,
  BODY_SLOTS,
  type Stand,
  contracts,
  HERO,
  ATTRIBUTE_CAPS,
  ATTRIBUTE_GAINS,
  BUILDINGS,
  IMPLANTS,
  ITEMS,
  RARITIES,
  SHOP_OFFERS,
  SKILLS,
  lensStudy,
  TRAINABLE,
  STARTER_IDS,
  type VaultEntry,
  VAULT_COST,
  cardCost,
  modCost,
} from './progression.ts'
import { CHALLENGES } from './progression.ts'
import type { Progression, ProgressionState } from './progression.ts'
import { bladeSpeed, cadenceTicks, type AmmoId } from './combat.ts'

const TAB_LABELS = {
  build: 'Camp plan',
  arsenal: 'Equip',
  outfits: 'Outfits',
  guns: 'Weapons',
  mods: 'Mods',
  improve: 'Workbench',
  mastery: 'Mastery',
  station: 'Training',
  market: 'Materials',
  supply: 'Gear',
  surgery: 'Clinic supplies',
  skills: 'Skills',
  forge: 'Recipes',
  character: 'Attributes',
  homestead: 'Home',
  pets: 'Companions',
  coffer: 'Chests',
  vault: 'Cards',
  etch: 'Star lens',
  spells: 'Spell school',
  journal: 'Quests',
  circuits: 'Power Mods',
}

type Tab = keyof typeof TAB_LABELS
export const HOUSE_TABS: Record<Building, Tab[]> = {
  hearth: ['journal', 'build', 'coffer'],
  questboard: ['vault', 'circuits'],
  observatory: ['etch', 'spells'],
  home: ['character', 'skills', 'station', 'homestead'],
  hatchery: ['pets', 'station'],
  forge: ['forge', 'improve', 'station', 'mastery'],
  shop: ['market', 'supply', 'surgery'],
  stash: ['arsenal', 'outfits', 'guns', 'mods'],
  ripperdoc: ['character', 'station'],
}
const training: Partial<Record<Building, string>> = {
  home: 'Sword school', hatchery: 'Whistle post', forge: 'Water hammer', ripperdoc: 'Recovery lab',
}
export function serviceName(site: Building, tab: Tab) {
  if (tab === 'station') return training[site] ?? TAB_LABELS.station
  if (tab === 'character' && site === 'ripperdoc') return 'Implants'
  return TAB_LABELS[tab]
}
type Building = keyof typeof BUILDINGS
type ItemKind = keyof typeof ITEMS
type Resource = keyof Progression['state']['resources']

const RESOURCES: Record<Resource, string> = {
  goldOre: 'Gold Ore',
  wood: 'Wood',
  stone: 'Stone',
  ore: 'Ore',
  scrap: 'Scrap',
  essence: 'Essence',
}

const BUILDING_DESCRIPTION: Record<Building, string> = {
  hearth: 'Clear the glade and build a campfire.',
  home: 'Build Liv a cabin with a roof over her bed.',
  forge: 'Craft weapons, parts and runes.',
  shop: 'Trade supplies with returning expeditions.',
  questboard: 'Decode a signal, draw cards or fit circuits to powers brought home from expeditions.',
  stash: 'Store materials and equipment for the next attempt.',
  observatory: 'Study cards at the star lens or bind a spell that casts as you reload.',
  hatchery: 'Hatch eggs and raise your companions.',
  ripperdoc: 'Outfit Liv with technology for harder expeditions.',
}

const EQUIPMENT_LABELS = {
  melee: 'Melee',
  ranged: 'Ranged',
  armor: 'Armor',
  amulet: 'Amulet',
  trousers: 'Legs',
  rings: 'Rings',
  boots: 'Boots',
  earrings: 'Ears',
} as const
const CATEGORIES = { weapons: 'Weapons', armor: 'Gear', parts: 'Parts', rune: 'Runes', ammo: 'Ammo', mint: 'Coins' }
type Category = keyof typeof CATEGORIES
type EquipmentSlot = keyof typeof EQUIPMENT_LABELS
const TAB_ART: Record<Tab, string> = {
  build: 'home',
  arsenal: 'bag',
  outfits: 'armor',
  guns: 'pistol',
  mods: 'optic',
  improve: 'edge',
  mastery: 'school-point',
  station: 'tempo',
  market: 'weave',
  supply: 'armor',
  surgery: 'core',
  skills: 'skill',
  forge: 'forge',
  character: 'attribute',
  homestead: 'home',
  pets: 'mossling',
  coffer: 'chest',
  vault: 'cards',
  etch: 'observatory',
  spells: 'shock',
  journal: 'questboard',
  circuits: 'meteor',
}
const RARITY_LABELS = {
  Common: 'Common',
  Uncommon: 'Uncommon',
  Rare: 'Rare',
  Epic: 'Epic',
  Legendary: 'Legendary',
  Relic: 'Relic',
  Mythical: 'Mythical',
}
function categoryOf(kind: ItemKind): Category {
  const slot = ITEMS[kind].slot
  if (slot === 'melee' || slot === 'ranged') return 'weapons'
  if (isWearSlot(slot)) return 'armor'
  if (slot === 'rune') return slot
  return 'parts'
}

function equipmentSlot(slot: string): slot is EquipmentSlot {
  return Object.hasOwn(EQUIPMENT_LABELS, slot)
}

const AMMO_SETTINGS = 'noll.loadout.ammo'
// Keep a swipeable strip between pages even when every inventory cell handles drag gestures.
const INVENTORY_PAGE_SIZE = 24

export const AMMUNITION = {
  standard: { label: 'Standard', description: "Repeated physical shots into one spot add 3% per hit (max +12%). Excludes shotguns and bosses." },
  hollow: { label: 'Hollow Point', description: '+22% damage to light targets. Grouped physical shots gain 4% per hit (max +16%, except shotguns and bosses).' },
  dumdum: { label: 'Dumdum', description: '+13% damage and more stagger on light targets. Larger exit wounds. −15% damage against armor.' },
  armor: { label: 'Armor-Piercing', description: 'Pierces targets and bypasses heavy armor.' },
  ice: { label: 'Ice', description: 'Slows targets on hit.' },
  fire: { label: 'Fire', description: 'Ignites targets on hit.' },
  poison: { label: 'Poison', description: 'Deals damage over time.' },
  electric: { label: 'Electric', description: 'Jumps to 1 foe within 4.2 m. −10% per jump. Electric Rounds grants up to 4 jumps.' },
} satisfies Partial<Record<AmmoId, { label: string; description: string }>>
type SelectableAmmo = keyof typeof AMMUNITION

function isAmmo(value: unknown): value is SelectableAmmo {
  return typeof value === 'string' && Object.hasOwn(AMMUNITION, value)
}

function readAmmo(): Record<string, SelectableAmmo> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(AMMO_SETTINGS) ?? '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    return Object.fromEntries(
      Object.entries(saved).filter((entry): entry is [string, SelectableAmmo] => isAmmo(entry[1])),
    )
  } catch {
    return {}
  }
}

type Attribute = keyof typeof ATTRIBUTE_LABELS

type InventoryItem = Progression['state']['inventory']['items'][number]

function keys<T extends object>(record: T): Array<keyof T> {
  return Object.keys(record) as Array<keyof T>
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', value = '') {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (value) node.textContent = value
  return node
}

function costText(cost: Partial<Record<Resource, number>>): string {
  return keys(RESOURCES)
    .filter((resource) => (cost[resource] ?? 0) > 0)
    .map((resource) => `${cost[resource]} ${RESOURCES[resource].toLocaleLowerCase('en-US')}`)
    .join(' · ')
}

function lensArt(id: string) {
  const icon = element('span', 'lens-art')
  icon.setAttribute('aria-hidden', 'true')
  paintPortrait(icon, id)
  return icon
}

function art(key: string, style = 'hideout-art') {
  const icon = element('span', style)
  icon.innerHTML = lootIcon(key)
  icon.setAttribute('aria-hidden', 'true')
  return icon
}

function section(title: string, description = '', icon = '') {
  const view = element('section', 'hideout-section')
  const heading = element('h3', '', title)
  if (icon) heading.prepend(art(icon, 'hideout-emblem'))
  view.append(heading)
  if (description) view.append(element('p', 'hideout-muted', description))
  return view
}

function row(title: string, description: string, icon: string | HTMLElement, state = 'ready') {
  const view = element('article', 'hideout-item')
  view.dataset.state = state
  const text = element('div', 'hideout-text')
  text.append(element('strong', '', title))
  if (description) text.append(element('span', 'hideout-detail', description))
  const actions = element('div', 'hideout-actions')
  view.append(typeof icon === 'string' ? art(icon) : icon, text, actions)
  return { view, text, actions }
}

function choice(key: string, label: string, selected: boolean | undefined, activate: () => void) {
  const button = element('button', selected === undefined ? 'hideout-action hideout-secondary' : 'hideout-tab', label)
  button.type = 'button'
  button.dataset.campAction = key
  if (selected !== undefined) button.setAttribute('aria-pressed', String(selected))
  button.addEventListener('click', activate)
  return button
}

/** What sits on a weapon, in one word: the same again means nothing new was fitted. */
const fitting = (item: InventoryItem) =>
  item.id +
  ':' +
  Object.keys(item.patterns ?? {}).join() +
  ':' +
  (item.choke ?? '') +
  ':' +
  Object.values(item.mods).join() +
  ':' +
  (item.runeId ?? '')

type StatRow = { label: string; value: string; from: string; delta: string; change: number }

export function rankItems(items: readonly InventoryItem[]) {
  return [...items].sort(
    (a, b) =>
      RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) ||
      b.tier - a.tier ||
      b.level - a.level ||
      a.kind.localeCompare(b.kind),
  )
}
/**
 * The weapon's numbers with its fitted parts and rune, each beside what the
 * parts changed compared with the bare weapon. A tighter spread is a gain.
 */
export function weaponStats(
  items: readonly InventoryItem[],
  item: InventoryItem,
  baseline: InventoryItem = { ...item, mods: {}, runeId: undefined },
): StatRow[] {
  const spec = WEAPON_SPECS[weapons[item.kind]]
  const now = weaponBonuses(items, item)
  const bare = weaponBonuses(items, baseline)
  const previous = WEAPON_SPECS[weapons[baseline.kind]]
  const number = (value: number, digits = 1) => value.toLocaleString('en-US', { maximumFractionDigits: digits })
  const row = (label: string, value: number, base: number, show: (v: number) => string, percent = false): StatRow => {
    const change = Math.abs(value - base) < 1e-6 ? 0 : value - base
    // Subtract the numbers actually printed on the bench. A small change
    // hidden by their rounding still deserves its own, finer readout.
    const relative = percent && !!base
    const rounded = (n: number) => Math.round((n + Number.EPSILON) * 10)
    const shown = (rounded(value) - rounded(base)) / 10
    const amount = Math.abs(relative ? (value / base - 1) * 100 : shown || change)
    const digits = amount < .01 ? 3 : amount < .1 ? 2 : 1
    const delta = change ? (change > 0 ? '+' : '−') +
      (amount < .0005 ? '<0.001' : number(amount, digits)) + (relative ? '%' : '') : ''
    return { label, value: show(value), from: show(base), delta, change: label === 'Spread' && change ? -change : change }
  }
  const current = fan(spec.pellets, item.choke)
  const prior = fan(previous.pellets, baseline.choke)
  const pellets = current.count > 1 ? current.count + ' × ' : ''
  const rows = [
    item.kind === 'shotgun'
      ? row(
          'Full shell',
          spec.damage * now.damage * current.hit * current.count,
          previous.damage * bare.damage * prior.hit * prior.count,
          (v) => number(v),
        )
      : row('Damage', spec.damage * now.damage, previous.damage * bare.damage, (v) => pellets + number(v)),
    row(
      item.kind === 'katana' ? 'Swings' : 'Fire rate',
      60 / cadenceTicks(spec.cadence, item.kind === 'katana' ? bladeSpeed(now.speed) : now.speed),
      60 / cadenceTicks(previous.cadence, baseline.kind === 'katana' ? bladeSpeed(bare.speed) : bare.speed),
      (v) => number(v) + ' /s',
      true,
    ),
  ]
  if (spec.magazine) {
    rows.push(row('Capacity', spec.magazine + now.magazine, previous.magazine + bare.magazine, (v) => number(v, 0)))
    rows.push(
      row(
        'Spread',
        spec.spread * now.precision * current.width * 360 / Math.PI,
        previous.spread * bare.precision * prior.width * 360 / Math.PI,
        (v) => number(v, 2) + '°',
        true,
      ),
    )
  } else {
    const guard = item.mods.guard ? GEAR.guard : 0
    rows.push(row('Armor', guard, baseline.mods.guard ? GEAR.guard : 0, (v) => (v ? '+' + v + ' HP' : '–')))
  }
  return rows
}

export class HideoutPanel {
  openBoard?: DeckDesk['openBoard']
  private implant: keyof typeof IMPLANTS = 'infrared-optics'
  survey?: () => HTMLElement | undefined
  trackBuilding?: (site: Building) => void
  recipeTracker?: { current: () => ItemKind | undefined; toggle: (id: ItemKind) => void }
  /** Opens the machine with three wheels. */
  cutting?: () => void
  reliquary?: () => void
  wheelSound?: ChestDesk['wheelSound']
  fitBody?: (canvas: HTMLCanvasElement, worn: Outfit, ranks?: CircuitRanks, held?: InventoryItem) => void
  /** `trial` is the socket of a part that is only being tried. */
  inspect?: (canvas: HTMLCanvasElement, item: InventoryItem, rune?: string, trial?: string, focus?: string, install?: string) => void
  letter?: (index: number) => void
  describe?: (text?: string, guide?: boolean) => void
  /** Where the camp sends Liv once a house has shown what it does. */
  next?: () => { chapter: string; title: string }
  private coached = false
  private readonly seen = new Set<string>()
  private shown = ''
  resetLoadout() {
    this.lensSelection = undefined
    this.lensCategory = 'All'
    this.bagOrder = 'Rarity'
    this.ammoByItem = {}
    this.selectedItem = ''
    this.inventoryPage = 0
    try {
      localStorage.removeItem(AMMO_SETTINGS)
    } catch {
      /* Storage is optional for ammo preferences. */
    }
  }
  private root: HTMLElement
  private progression: Progression
  private onChange?: (before?: ProgressionState) => void
  private readonly cabin: HomePanel = {}
  private readonly workBook: WorkBook = {}
  private station: Building = 'hearth'
  private activeTab: Tab = 'build'
  get selectedTab() { return this.activeTab }
  private message = ''
  private selectedItem = ''
  /** The one on the stage of the hatchery. */
  private companion = ''
  private bagOrder: BagOrder = 'Rarity'
  private inventoryPage = 0
  private revealSelected = false
  private category: Category = 'weapons'
  private ammoByItem = readAmmo()

  constructor(root: HTMLElement, progression: Progression, onChange?: (before?: ProgressionState) => void) {
    this.root = root
    this.progression = progression
    this.onChange = onChange
    root.classList.add('hideout-panel')
    root.addEventListener(
      'click',
      (event) => {
        const key = (event.target as Element).closest<HTMLElement>('[data-camp-action]')?.dataset.campAction
        if (key) this.seen.add(key)
      },
      true,
    )
    root.addEventListener('click', () => this.coach())
  }

  visit(station: Building, target?: HouseTarget, passenger?: number) {
    if (!this.progression.buildInfo(station).completed) return
    const comparison = station === 'stash' && target?.tab === 'arsenal'
      ? this.progression.state.inventory.items.find(item => item.id === target.item)
      : undefined
    // A badge promises one action. Defer the ordinary doorway tutorial so
    // it cannot point away from that action, but keep the lesson for later.
    const guide = needsGuide(this.progression.state, station)
    this.coached = !target && guide
    const first = this.progression.visitStation(station)
    if (guide) this.progression.remember('guide-' + station)
    this.seen.clear()
    this.shown = ''
    if (station === 'forge') {
      this.workBook.weapon = undefined
      this.workBook.mark = undefined
    }
    this.station = station
    this.focusSlot = this.socket = this.modTarget = ''
    this.original = false
    this.selectedItem = ''
    this.inventoryPage = 0
    this.original = false
    this.category = station === 'forge' && !this.progression.state.workshop.calibrated ? 'parts' : 'weapons'
    if (comparison && equipmentSlot(ITEMS[comparison.kind].slot)) {
      this.activeTab = 'arsenal'
      this.focusSlot = ITEMS[comparison.kind].slot
      this.selectedItem = comparison.id
      this.revealSelected = true
      this.select('arsenal')
      return
    }
    if (station === 'forge' && target?.tab === 'improve') return this.openBench(target.item)
    if (station === 'forge' && target?.tab === 'mastery') return this.select('mastery')
    if (station === 'home' && target?.tab === 'homestead') {
      this.cabin.selected = target.room
      this.cabin.archive = false
      return this.select('homestead')
    }
    if (station === 'hearth') {
      this.chestFirst = target?.tab === 'coffer' ? target.first : undefined
      if (this.chestFirst) return this.select('coffer')
    }
    if (station === 'hatchery' && target?.tab === 'pets') this.companion = target.item
    if (station === 'ripperdoc' && target?.tab === 'character') this.implant = target.implant
    const lesson = station === 'stash' && looseWrap(this.progression.state)
    if (lesson) {
      this.activeTab = 'mods'
      this.socket = 'wrap'
      this.selectedItem = lesson.id
      this.revealSelected = true
      this.modTarget = gripBlade(this.progression.state.inventory)!.id
    }
    if (!lesson && station === 'stash' && target?.tab === 'mods' && this.tabs().includes('mods')) {
      const part = this.progression.state.inventory.items.find(i => i.id === target.item)
      if (part) {
        this.activeTab = 'mods'
        this.socket = ITEMS[part.kind].slot
        this.modTarget = target.base
        this.selectedItem = part.id
        this.revealSelected = true
        return this.select('mods')
      }
    }
    this.select(
      station === 'home' ? (passenger === undefined ? 'character' : 'homestead') : lesson ? 'mods' : this.tabs()[0],
      first && !target && !this.coached ? BUILDING_DESCRIPTION[station] : '', passenger,
    )
    if (station === 'home' && target?.tab === 'skills') this.openSkills()
  }

  private tabs() {
    const tabs = HOUSE_TABS[this.station]
    if (this.station === 'stash' && !this.progression.buildInfo('forge').completed) return tabs.filter(t => t !== 'mods')
    if (this.station === 'shop' && !this.progression.buildInfo('ripperdoc').completed) return tabs.filter(t => t !== 'surgery')
    return tabs
  }

  /** Keep selection and scroll state, never an old copy of the player's items. */
  checkpoint() {
    const { station, activeTab, focusSlot, selectedItem, inventoryPage, modTarget, socket, shelf,
      bagOrder, category, coached, original, shown } = this
    const seen = [...this.seen]
    const scroll = this.root.scrollTop
    const selected = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.campAction : undefined
    const panels = [...this.root.querySelectorAll<HTMLElement>('.gear-controls, .gear-bag, .hideout-page, .gear-report')]
    const offsets = panels.map((panel) => [panel.scrollTop, panel.scrollLeft])
    return () => {
      Object.assign(this, { station, activeTab, focusSlot, selectedItem, inventoryPage, modTarget, socket, shelf,
        bagOrder, category, coached, original, shown, message: '' })
      this.seen.clear()
      for (const key of seen) this.seen.add(key)
      if (selectedItem && !this.progression.state.inventory.items.some(item => item.id === selectedItem))
        this.selectedItem = ''
      this.render()
      this.root.scrollTop = scroll
      this.root.querySelectorAll<HTMLElement>('.gear-controls, .gear-bag, .hideout-page, .gear-report').forEach((panel, i) => {
        if (offsets[i]) [panel.scrollTop, panel.scrollLeft] = offsets[i]
      })
      const target = Array.from(this.root.querySelectorAll<HTMLElement>('[data-camp-action]')).find(el =>
        el.dataset.campAction === selected)
      ;(target ?? this.root.querySelector<HTMLElement>('.hideout-tab[aria-pressed=true]'))?.focus({ preventScroll: true })
      return station
    }
  }

  openBench(id: string) {
    this.selectedItem = id
    this.inventoryPage = 0
    this.shelf = 'all'
    this.made = undefined
    this.activeTab = 'improve'
    this.select('improve')
  }

  select(tab: Tab, message = '', passenger?: number) {
    if (!this.tabs().includes(tab) || !this.progression.buildInfo(this.station).completed) return
    if (tab === 'homestead') {
      this.cabin.relief = undefined
      this.cabin.swatch = this.cabin.dish = undefined
      this.cabin.radio = undefined
      this.cabin.keepsake = this.cabin.meeting = passenger
      this.cabin.shelfTop = this.cabin.scroll = 0
    }
    if (this.activeTab !== tab) {
      if (tab === 'mods' && (this.activeTab === 'guns' || this.activeTab === 'arsenal')) {
        const { items, equipped } = this.progression.state.inventory
        const picked = items.find(item => item.id === this.selectedItem)
        if (picked && equipmentSlot(ITEMS[picked.kind].slot)) this.modTarget = picked.id
        else if (this.activeTab === 'guns') this.modTarget = equipped.ranged ?? equipped.melee ?? ''
      }
      this.focusSlot = this.socket = this.selectedItem = ''
      this.inventoryPage = 0
      this.original = false
    }
    this.standPrompt = undefined
    this.activeTab = tab
    this.root.scrollTop = 0
    this.message = message
    this.render()
  }

  loadedAmmo() {
    const inv = this.progression.state.inventory
    const used = carried(inv)
    return Object.fromEntries(
      inv.items
        .filter((i) => used.has(i.id) && ITEMS[i.kind].slot === 'ranged')
        .map((i) => [weapons[i.kind], this.activeAmmo(i.id)]),
    )
  }

  activeAmmo(id = this.progression.state.inventory.equipped.ranged): SelectableAmmo {
    const selected = id ? this.ammoByItem[id] : undefined
    return isAmmo(selected) && (selected === 'standard' || this.progression.state.workshop.ammo.includes(selected))
      ? selected
      : 'standard'
  }

  private selectAmmo(id: string, ammo: SelectableAmmo) {
    if (ammo !== 'standard' && !this.progression.state.workshop.ammo.includes(ammo)) return
    this.ammoByItem[id] = ammo
    try {
      localStorage.setItem(AMMO_SETTINGS, JSON.stringify(this.ammoByItem))
    } catch {
      // The selected ammo remains available for the current browser session.
    }
    const kind = this.progression.state.inventory.items.find(item => item.id === id)?.kind ?? ''
    this.message = `${isArchery(kind) ? arrowName(kind,ammo) : AMMUNITION[ammo].label} loaded for the next expedition.`
    this.onChange?.()
    this.render()
  }

  render() {
    if (!this.tabs().includes(this.activeTab) || !this.progression.buildInfo(this.station).completed) return
    const active =
      document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)
        ? document.activeElement.dataset.campAction
        : undefined
    const navigation = element('nav', 'hideout-nav')
    navigation.setAttribute('aria-label', 'The Hideout')
    const tabs = this.tabs()
    if (tabs.length > 1) {
      for (const tab of tabs) {
        const button = choice('tab-' + tab, serviceName(this.station, tab), this.activeTab === tab, () => {
          if (tab === this.activeTab && useTable(button)) return
          if (tab === 'skills') this.openSkills()
          else {
            this.select(tab)
            if (tab === 'mods') this.describe?.(firstGuide.fit, true)
            else if (tab === 'arsenal') this.describe?.(firstGuide.gear, true)
            else if (tab === 'guns' || tab === 'outfits' || tab === 'spells' || tab === 'etch' ||
                     tab === 'mastery' || tab === 'circuits') this.describe?.(firstGuide[tab], true)
          }
        })
        button.prepend(art(TAB_ART[tab], 'hideout-emblem'))
        if (tab !== this.activeTab && ((tab === 'mastery' && unspentTraining(this.progression.state.disciplines)) ||
          (tab === 'homestead' && canFurnish(this.progression)))) {
          button.classList.add('notebook-ready')
          button.setAttribute('aria-label', serviceName(this.station, tab) + ' · Upgrade ready')
        }
        navigation.append(button)
      }
    }

    const status = element('p', 'hideout-status', this.message)
    status.setAttribute('role', 'status')
    const views = {
      build: () => this.renderBuild(),
      arsenal: () => this.gearRoom(),
      outfits: () => this.outfits(),
      guns: () => this.gearRoom(),
      mods: () => this.gearRoom(),
      improve: () => this.renderInventory(),
      mastery: () => masteryView(this.progression, this.workBook, this.action.bind(this), () => this.render()),
      station: () => this.renderStation(),
      market: () => this.market(),
      surgery: () => this.counter(),
      supply: () => this.counter(),
      skills: () => this.talentBanner(),
      forge: () => this.renderForge(),
      character: () => this.renderCharacter(),
      homestead: () => homesteadView(this.progression, this.cabin, this.action.bind(this), () => this.render()),
      pets: () => this.renderPets(),
      coffer: () => this.renderCoffer(),
      vault: () => this.renderDeck(),
      etch: () => this.lens(),
      spells: () => spellSchool(this.progression, this.action.bind(this)),
      journal: () => this.renderJournal(),
      circuits: () => this.renderCircuits(),
    }
    const toolbar = element('div', 'hideout-toolbar')
    if (tabs.length > 1) toolbar.append(navigation)
    toolbar.append(status)
    const fitting = this.station === 'stash'
    this.root.classList.toggle('has-fitting', fitting)
    this.root.closest('#camp')?.classList.toggle('gear-open', fitting)
    const page = views[this.activeTab]()
    if (this.openBoard && (this.station === 'questboard' || this.station === 'shop')) {
      const shop = this.station === 'shop'
      const ledger = this.progression.state.ledger
      const title = shop ? 'Black Market · ' + stars(this.progression.state).balance + ' Star Gems' :
        'Challenge Board · ' + ledger.claimed.length + ' / ' + CHALLENGES.length + ' medals'
      page.prepend(choice('open-challenges', title + ' →', undefined, () => this.openBoard?.(shop)))
    }
    if (this.station === 'questboard' && this.activeTab === 'vault' && this.progression.buildInfo('hearth').completed)
      page.append(choice('open-hearth-chests', 'Hearth · Chests →', undefined, () => this.go?.('hearth', 'coffer')))
    workRoom(this.root, toolbar, page, this.station, tabs, this.activeTab, this.progression.state.pets)
    const goods = fitting || (this.station === 'ripperdoc' && this.activeTab !== 'station') ? [] : this.goods()
    this.root.replaceChildren(toolbar, ...(goods.length ? [storeStrip(this.progression.state, goods)] : []), page)
    // What stays in sight further down stops right under it.
    this.tabsHigh?.disconnect()
    this.tabsHigh?.observe(toolbar)
    this.coach()
    if (active) {
      const previous = Array.from(this.root.querySelectorAll<HTMLElement>('[data-camp-action]')).find(
        (node) => node.dataset.campAction === active,
      )
      if (previous && !previous.hasAttribute('disabled')) previous.focus({ preventScroll: true })
    }
  }

  /** The guide of a first visit: a card with the one thing to do now, and a glow on the button that does it. */
  private coach() {
    const camp = this.root.closest<HTMLElement>('#camp')
    for (const old of camp?.querySelectorAll('.coach-here') ?? []) old.classList.remove('coach-here')
    this.root.querySelector('.coach')?.remove()
    // Both notebooks explain themselves. Leave the first-visit prompt
    // ready on the workbench, but never pin it over a permanent choice.
    const duty = this.progression.nextDuty
    if (camp && duty && duty === this.station && duty !== 'hearth' && duty !== 'home') {
      const [line, label] = induction[duty]
      const card = element('section', 'coach induction')
      const text = element('div')
      const bladeReady = duty === 'stash' && this.progression.state.inventory.items.some(i => i.kind === 'katana' && i.level >= 2)
      text.append(element('small', '', 'FIRST USE · ' + BUILDINGS[duty].label),
        element('h3', '', bladeReady ? 'Inspect your sharpened katana before leaving.' : line))
      const doIt = this.action('commission-' + duty, bladeReady ? 'Inspect' : label,
        () => {
          const done = this.progression.commission(duty)
          if (done) this.coached = false
          return done
        }, false, 'Ready · ' + BUILDINGS[duty].label)
      card.append(art(duty, 'coach-medal'), text, doIt)
      this.root.querySelector('.hideout-toolbar')?.append(card)
      return
    }
    if (!this.coached || !camp || this.activeTab === 'mastery' || this.activeTab === 'homestead') return
    // The part on the bench already has the direct preview or repair action.
    // A competing Go button would send Liv outside before the fitting.
    if (this.activeTab === 'forge' && (this.progression.gripRepair || looseWrap(this.progression.state))) return
    const plan = steps(this.progression.state, this.station, this.seen)
    const index = plan.findIndex((step) => !step.done)
    const step = plan[index]
    const goal = step ? undefined : this.next?.()
    if (!step) this.progression.remember('guided-' + this.station)
    const card = element('section', 'coach' + (step ? '' : ' done'))
    card.setAttribute('aria-labelledby', 'coach-step')
    const text = element('div')
    const title = element('h3', '', step?.text ?? goal?.title ?? 'All set')
    title.id = 'coach-step'
    text.append(
      element(
        'small',
        '',
        step ? 'FIRST VISIT · ' + (index + 1) + ' OF ' + plan.length : 'NEXT' + (goal ? ' · ' + goal.chapter : ''),
      ),
      title,
    )
    const close = choice(step ? 'coach-skip' : 'coach-leave', step ? 'Skip' : 'Go', undefined, () => {
      this.coached = false
      this.progression.remember('guided-' + this.station)
      if (step) this.coach()
      else camp.querySelector<HTMLButtonElement>('[data-action="walk"]')?.click()
    })
    close.setAttribute('aria-label', step ? 'Skip the guide' : 'Leave the house')
    const count = element('span', 'coach-count')
    count.setAttribute('aria-hidden', 'true')
    for (const { done } of plan) count.append(element('i', done ? 'done' : ''))
    card.append(art(this.station, 'coach-medal'), text, count, close)
    this.root.querySelector('.hideout-toolbar')?.append(card)
    if (!step) return
    const buttons = [...this.root.querySelectorAll<HTMLButtonElement>('button[data-camp-action]')].filter(
      (b) => !b.disabled && b.getClientRects().length > 0,
    )
    let cues = step.buttons
    if (this.activeTab === 'mods' && step.buttons.includes('socket-wrap')) {
      const blade = gripBlade(this.progression.state.inventory)
      if (blade && this.modTarget !== blade.id) {
        title.textContent = 'Choose Katana to fit its Grip Wrap.'
        cues = ['pick-' + blade.id, 'mod-target']
      } else if (this.socket !== 'wrap') {
        title.textContent = 'Tap Wrap to see the grips that fit.'
        cues = ['socket-wrap']
      }
    }
    for (const key of cues) {
      const target = buttons.find((b) => b.dataset.campAction!.startsWith(key))
      if (!target) continue
      target.classList.add('coach-here')
      const now = this.station + index + target.dataset.campAction
      if (this.shown !== now) {
        this.shown = now
        const box = target.getBoundingClientRect(),
          frame = this.root.getBoundingClientRect()
        // Centre a short quest row in the space actually left by the pinned
        // instructions. Fall back to the control when the whole row cannot fit.
        const pinned = this.station === 'hearth' && !card.parentElement?.contains(target)
        const top = pinned ? card.getBoundingClientRect().bottom + 6 : frame.top + 90
        const bottom = frame.bottom - (pinned ? 6 : 12)
        const row = pinned ? target.closest('.hideout-item')?.getBoundingClientRect() : undefined
        const focus = row && row.height <= bottom - top + 8 ? row : box
        if (focus.top < top || focus.bottom > bottom)
          this.root.scrollBy({
            top: focus.top + focus.height / 2 - (pinned ? (top + bottom) / 2 : frame.top + frame.height * 0.6),
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
      }
      break
    }
  }

  private renderDeck() {
    return renderDeck({
      openBoard: this.openBoard,
      game: this.progression,
      icon: art,
      action: (...given) => this.action(...given),
      priced: (button, price) => this.priced(button, price),
      picked: this.deck,
      look: () => this.render(),
    })
  }

  private lensCategory = 'All'
  private lensSelection?: string

  private fusionPlan() {
    const current = this.progression.state.workshop.fusion
    const box = element('div', 'lens-plan')
    const label = element('label', '', 'Expedition focus')
    const select = element('select')
    select.setAttribute('aria-label', 'Preview a fusion')
    for (const [key, , name] of unisons) {
      const option = element('option', '', name + (key === current ? ' · Tracked' : ''))
      option.value = key
      select.append(option)
    }
    select.value = this.lensSelection ?? current ?? 'lightning'
    label.append(select)
    const preview = element('div', 'lens-recipe')
    preview.setAttribute('aria-live', 'polite')
    const draw = () => {
      const [a, b, name, effect] = unisons.find(([key]) => key === select.value)!
      const tracked = current === a
      const goal = element('div', 'lens-goal')
      for (const id of [a, b]) {
        const part = element('span')
        part.append(
          lensArt(id),
          element('strong', '', fusionNames[id]),
          element('small', '', 'Rank ' + ceiling(id)),
        )
        goal.append(part)
      }
      const action = this.action(
        'lens-plan',
        tracked ? 'Stop tracking' : 'Track ' + name,
        () => {
          this.lensSelection = a
          return this.progression.setFusion(tracked ? undefined : a)
        },
        false,
        tracked ? 'No fusion set for departure.' : name + ' set for departure.',
      )
      action.setAttribute('aria-pressed', String(tracked))
      if (tracked) action.classList.add('hideout-secondary')
      preview.replaceChildren(goal, element('small', 'lens-outcome', pairOutcome(a)), element('p', '', effect), action)
    }
    select.onchange = () => {
      this.lensSelection = select.value
      draw()
    }
    draw()
    box.append(
      label,
      preview,
      element(
        'small',
        '',
        (current ? 'Tracked · ' + unisons.find(([id]) => id === current)![2] + '. ' : '') +
          'From level 3, hands favour the lower rank when available. Unlocks and open slots still apply. Changes in the field last one run.',
      ),
    )
    return box
  }

  /** The star lens: raise the cards she has and give each an etching. */
  private lens() {
    const state = this.progression.state
    const owned = TRAINABLE.filter(
      (id) => STARTER_IDS.some((starter) => starter === id) || state.vault.some((c) => c.id === id),
    )
    const vault = section(
      'Star lens · ' + owned.length + ' / ' + TRAINABLE.length,
      'Study to LV 3. Weapons you bring and cards you take can start as high as R5. Skipped ranks save picks but add no grade rolls, paths or etching effects. One etching per card.',
      'observatory',
    )
    vault.classList.add('card-vault')
    const cover = element('div', 'lens-window')
    cover.append(element('span', '', 'SERA’S WORKBENCH'))
    vault.prepend(cover)
    vault.append(this.fusionPlan())
    if (!state.vault.length)
      vault.append(
        element(
          'p',
          'hideout-note',
          STARTER_IDS.length + ' starter cards are ready. Win more at the Mission House and from chests.',
        ),
      )
    const shelf = element('div', 'vault-shelf')
    const filters = element('div', 'deck-categories')
    const filter = (category: string) => {
      this.lensCategory = category
      for (const child of filters.children) child.setAttribute('aria-pressed', String(child.textContent === category))
      for (const item of shelf.querySelectorAll<HTMLElement>('.vault-card'))
        item.hidden = category !== 'All' && item.dataset.family !== category
    }
    for (const category of ['All', 'Manual', 'Automatic', 'Passive', 'Environment', 'Active']) {
      const tab = element('button', '', category)
      tab.type = 'button'
      tab.onclick = () => filter(category)
      filters.append(tab)
    }
    for (const id of owned) {
      const starter = STARTER_CARDS.find((c) => c.id === id)
      const won: VaultEntry | undefined =
        state.vault.find((entry) => entry.id === id) ?? (starter ? { id, rarity: 'Uncommon' } : undefined)
      if (!won) continue
      const spec = starter ?? deckCard(id)!
      const card = element('div', 'vault-card')
      card.dataset.rarity = won.rarity.toLowerCase()
      card.append(lensArt(id))
      const text = element('div')
      const family = isAction(id) ? 'Active' : FIELD_CARDS.some((c) => c.id === id)
        ? 'Environment'
        : spec.kind === 'manual'
          ? 'Manual'
          : spec.kind === 'power'
            ? 'Automatic'
            : 'Passive'
      card.dataset.family = family
      text.append(
        element(
          'small',
          'vault-grade',
          family +
            ' · ' +
            RARITY_LABELS[won.rarity] +
            ' · LV ' +
            (won.level ?? 1) +
            (won.mod ? ' · ' + won.mod.toUpperCase() : ''),
        ),
      )
      const title = element('b', '', spec.title)
      const pips = element('span', 'lens-pips')
      for (let i = 1; i <= 3; i++) pips.append(element('i', i <= (won.level ?? 1) ? 'on' : ''))
      title.append(pips)
      text.append(title, element('small', '', spec.description))
      const level = won.level ?? 1
      const { grade, current, raised, outerRing, copies, canRaise } = lensStudy(state, won)
      const projection = element('div', 'lens-projection')
      const row = element('div', 'lens-values')
      row.append(
        element('strong', '', 'Opens at R' + current),
        element(
          'span',
          '',
          level === 3 ? 'Fully studied' : raised === current ? 'Rank cap reached' : 'Raise → ' + raised,
        ),
      )
      const steps = element('div', 'lens-steps')
      steps.setAttribute('aria-hidden', 'true')
      for (let n = 1; n <= ceiling(id); n++)
        steps.append(element('i', n <= current ? 'owned' : n <= raised ? 'gain' : ''))
      projection.append(row, steps)
      const note = grade !== won.rarity ? RARITY_LABELS[grade] + ' research applies. ' : ''
      const effect =
        won.mod === 'prime'
          ? 'Prime · +' + ETCH.prime + ' charge per pick.'
          : won.mod === 'mend'
            ? 'Mend · up to ' + ETCH.mend + ' HP per pick.'
            : ''
      const ring = outerRing ? 'LV 3 adds the outer brass ring to the Star lens.' : ''
      const spare = copies ? 'At LV 3, each extra copy yields 8 essence.' : ''
      if (note || effect || ring || spare)
        projection.append(element('small', '', [note.trim(), ring, spare, effect].filter(Boolean).join(' ')))
      card.append(projection)
      const actions = element('div', 'lens-actions')
      for (const mode of ['level', 'prime', 'mend'] as const) {
        const cost = mode === 'level' ? cardCost(level) : modCost
        const done = mode === 'level' ? !canRaise : won.mod === mode
        const name =
          mode === 'level'
            ? done
              ? level === 3 ? 'Highest level' : 'Rank capped'
              : raised === current ? 'Study LV 3' : 'Raise'
            : (done ? '✓ ' : '') + (mode === 'prime' ? 'Prime' : 'Mend')
        const button = this.action(
          'etch-' + id + '-' + mode,
          name,
          () => this.progression.etchCard(id, mode),
          done || state.coins < cost.coins || state.resources.essence < cost.essence,
          mode === 'level' ? 'Study saved.' : 'Etching saved.',
        )
        if (mode !== 'level') {
          button.append(
            element('small', '', mode === 'prime' ? '+3 special charge per pick' : 'Heal up to 12 HP per pick'),
          )
          button.classList.add(done ? 'etched' : 'hideout-secondary')
        }
        actions.append(done ? button : this.priced(button, cost))
      }
      card.insertBefore(text, projection)
      card.append(actions)
      shelf.append(card)
    }
    for (const tab of [...filters.children])
      if (tab.textContent !== 'All' && !shelf.querySelector('[data-family="' + tab.textContent + '"]')) tab.remove()
    filter([...filters.children].some((child) => child.textContent === this.lensCategory) ? this.lensCategory : 'All')
    vault.append(filters, shelf)
    const list = element('div', 'lens-bonds')
    list.append(
      element('h3', '', 'Instant bonds'),
      element(
        'p',
        'hideout-muted',
        'Pick both cards on the same expedition to trigger a fusion. Keep both original effects.',
      ),
    )
    for (const bond of BONDS) {
      const pair = element('div', 'lens-pair')
      const names = [bond.a, bond.b].map((id) => deckCard(id)!.title)
      pair.append(art(bond.a, 'hideout-emblem'), art(bond.b, 'hideout-emblem'))
      const desc = element('div')
      desc.append(element('b', '', bond.name), element('small', '', names.join(' + ') + ' · ' + bond.effect))
      pair.append(desc)
      list.append(pair)
    }
    vault.append(list)
    return vault
  }

  private action(key: string, label: string, fn: () => unknown, disabled = false, success = '') {
    const button = element('button', 'hideout-action', label)
    button.type = 'button'
    button.dataset.campAction = key
    button.disabled = disabled
    button.addEventListener('click', () => {
      try {
        const before = this.progression.state
        const result = fn()
        const ok =
          result !== false &&
          result !== null &&
          !(typeof result === 'object' && result !== null && 'ok' in result && result.ok === false)
        this.message = ok ? success : 'The action cannot be carried out yet.'
        if (ok) this.onChange?.(before)
      } catch (error) {
        this.message = error instanceof Error ? error.message : 'The action could not be carried out.'
      }
      this.render()
    })
    return button
  }

  private canPay(cost: Partial<Record<Resource, number>>) {
    return keys(RESOURCES).every((resource) => this.progression.state.resources[resource] >= (cost[resource] ?? 0))
  }

  /** What this page deals in. The rest of the store would only be noise here. */
  private goods(): Good[] {
    const all: Good[] = ['coins', ...keys(RESOURCES)]
    const used = (prices: Iterable<Price>, ...also: Good[]) => {
      const seen = new Set<Good>(also)
      for (const price of prices) for (const id of keys(price)) if (price[id]) seen.add(id)
      return GOODS.filter((id) => seen.has(id))
    }
    switch (this.activeTab) {
      case 'forge': {
        if (this.category === 'mint') return ['coins', 'goldOre']
        if (this.category === 'ammo') return ['ore', 'scrap', 'parts']
        const state = this.progression.state
        return used(
          keys(ITEMS)
            .filter((id) => categoryOf(id) === this.category)
            .map((id) => ({ ...ITEMS[id].cost, [pattern(state, id).material ?? 'parts']: 1 })),
          'parts',
        )
      }
      case 'mastery':
      case 'homestead':
      case 'coffer':
        return []
      case 'improve':
        return ['ore', 'scrap', 'essence', 'parts', 'couplings']
      case 'market':
        return used(
          Object.values(SHOP_OFFERS).flatMap(({ cost, gain }) => [cost, gain]),
          'coins',
          'weave',
          'alloy',
        )
      case 'station':
        return ['parts', 'scrap']
      case 'supply':
        return ['coins']
      case 'surgery':
        return ['coins', 'wire', 'core']
      case 'pets':
        return ['essence']
      case 'vault':
      case 'etch':
      case 'spells':
        return ['coins', 'essence']
      case 'circuits':
        return used(tuneCosts, 'parts')
      case 'character':
      case 'skills':
      case 'journal':
        return []
      default:
        return all
    }
  }

  /** The price goes into the button that takes it. */
  private priced(button: HTMLButtonElement, price: Price) {
    button.classList.add('has-price')
    button.append(priceTag(this.progression.state, price))
    return button
  }

  private amounts(price: Price, reward = false) {
    return priceTag(this.progression.state, price, reward)
  }

  private renderBuild() {
    const view = element('div')
    const map = this.survey?.()
    if (map) {
      const area = section(
        'Woodland survey',
        'A few things turn up round the camp after every expedition. The rest you bring home: break trees, stone and ore out there, and search the fallen.',
      )
      area.append(map)
      view.append(area)
    }
    const builds = section(
      'Building unlocks',
      this.progression.state.workshop.homecoming
        ? 'Finish the marked site and use it before you leave. The crew covers missing building materials once local supplies run out.'
        : 'Finish each pair, use both buildings, then deploy. ' + returnRules,
    )
    const list = element('div', 'hideout-list')
    for (const id of itinerary) {
      const { info, lock, state } = buildAdvice(this.progression, id)
      if (!info.completed && id !== this.progression.nextDuty) continue
      const description = info.completed ? 'Operational' : lock || info.next!
      const item = row(info.label, description, id, info.completed ? 'done' : lock ? 'locked' : 'ready')
      if (state === 'next' || state === 'gather') {
        item.text.append(this.amounts(info.cost))
        if (this.trackBuilding) {
          const label = state === 'next' ? 'Track plot' : 'Find materials'
          const track = choice('track-' + id, label, undefined, () => this.trackBuilding?.(id))
          track.setAttribute('aria-label', label + ' for ' + info.label)
          item.actions.append(track)
        }
      }
      const phases = element('div', 'hideout-construction')
      phases.setAttribute('aria-label', `${info.phase} of ${BUILDINGS[id].phases.length} stages`)
      for (let index = 0; index < BUILDINGS[id].phases.length; index += 1) {
        const piece = element('span')
        piece.dataset.built = String(index < info.phase)
        phases.append(piece)
      }
      item.text.append(phases)
      list.append(item.view)
    }
    builds.append(list)
    view.prepend(builds)
    return view
  }

  /** The three seals share a socket. Browsing them does not rebuild Liv,
   * touch the save or spend a core. Only the confirmation changes the kit. */
  private ancientSocket() {
    const { clinic } = this.progression.state
    const active = sealFor(clinic.ranks, clinic.seal)
    const panel = element('section', 'ancient-socket')
    const row = element('div', 'ancient-dials')
    const quote = element('div', 'ancient-quote')
    quote.setAttribute('aria-live', 'polite')
    panel.append(
      element('b', '', 'Ancient seal · ' + (active?.name ?? 'Empty')),
      element('p', '', 'One seal at a time. Tap to compare. Switching is free.'),
      row, quote,
    )
    for (const seal of seals) {
      const current = seal === active
      const button = choice('seal-' + seal.id, '', current, () => {
        for (const mark of row.querySelectorAll('button')) mark.setAttribute('aria-pressed', String(mark === button))
        const next = current ? undefined : seal.id
        const rows = sealPreview(this.progression, next)
        quote.replaceChildren()
        for (const r of rows) {
          const line = element('div')
          line.append(
            element('span', '', r.label),
            element('span', '', r.text(r.from) + ' → '),
            element('strong', r.to > r.from ? 'gain' : 'loss', r.text(r.to)),
          )
          quote.append(line)
        }
        if (!current && seal.luck && !rows.some(r => r.icon === 'luck'))
          quote.append(element('p', '', 'Luck is already at its limit.'))
        quote.append(this.action('attune-' + seal.id, (current ? 'Remove ' : 'Fit ') + seal.name,
          () => this.progression.setSeal(next), false, current ? 'Seal removed.' : seal.name + ' online.'))
      })
      const icon = seal.id === 'basalt' ? 'heart' : seal.id === 'dawn' ? 'tempo' : 'luck'
      button.append(art(icon, 'clinic-stone'), element('b', '', seal.name))
      if (current) button.dataset.fitted = 'true'
      row.append(button)
    }
    return panel
  }

  private renderClinic() {
    if (!this.progression.buildInfo('ripperdoc').completed)
      return section('Clinic offline', 'Complete the Implant Clinic to connect.')
    const { clinic, inventory } = this.progression.state
    const id = this.implant,
      spec = IMPLANTS[id]
    const rank = clinic.ranks[id] ?? 0
    const next = Math.min(maxRank, rank + 1)
    const page = element('section', 'clinic')
    const body = element('div', 'clinic-scan')
    const stage = element('div', 'clinic-body')
    const canvas = element('canvas')
    canvas.setAttribute('aria-label', 'Drag to rotate Liv with the selected implant fitted')
    const controls = element('div', 'clinic-zoom')
    for (const dir of [-1, 1]) {
      const button = element('button', '', dir < 0 ? '−' : '+')
      button.type = 'button'
      button.setAttribute('aria-label', dir < 0 ? 'Zoom out' : 'Zoom in')
      button.dataset.magnify = String(dir < 0 ? 0.8 : 1.25)
      controls.append(button)
    }
    stage.append(canvas, element('small', '', rank === maxRank ? 'ONLINE' : 'PREVIEW'), controls)
    body.append(stage)
    this.fitBody?.(canvas, outfit(inventory), { ...clinic.ranks, [id]: next })
    for (const key of ['neural-link', 'infrared-optics', 'titan-frame', 'hydraulic-legs'] as const) {
      const current = clinic.ranks[key] ?? 0
      const socket = choice('socket-' + key, '', key === id, () => {
        this.implant = key
        this.message = ''
        this.render()
      })
      socket.className = 'clinic-socket'
      socket.style.setProperty('--tone', signal(current || 1))
      socket.append(
        art(key, 'clinic-glyph'),
        element('strong', '', IMPLANTS[key].label),
        element('small', '', serial(current)),
      )
      body.append(socket)
    }
    const panel = element('div', 'clinic-read')
    const title = element('div', 'clinic-header')
    title.append(element('strong', '', spec.label), element('span', '', serial(rank)))
    title.style.setProperty('--tone', signal(rank))
    const strip = element('div', 'clinic-strip')
    for (let i = 1; i <= maxRank; i++) {
      const segment = element('i', i <= rank ? 'on' : i === next ? 'target' : '')
      segment.style.setProperty('--tone', signal(i))
      strip.append(segment)
    }
    const names = {
      'hydraulic-legs': 'Dune Walker · legs',
      'infrared-optics': 'Solar Lens · eyes',
      'titan-frame': 'Keeper’s Plate · ribs',
      'neural-link': 'Star Thread · cortex',
    }
    panel.append(element('small', 'clinic-etch', names[id]), title, strip)
    if (rank) panel.append(element('span', 'clinic-current', 'Base · ' + readout(id, rank)))
    if (rank < maxRank) {
      const after = element('b', 'clinic-projected', serial(next) + '  →  ' + readout(id, next))
      after.style.setProperty('--tone', signal(next))
      panel.append(after)
      const action = element('div', 'clinic-action')
      if (rank) {
        const { wire, cores, promote } = surgery(rank)
        const parts = element('div', 'clinic-stock')
        for (const [key, name, held, need] of [
          ['wire', 'Wire', clinic.wire, wire],
          ['core', 'Cores', clinic.cores, cores],
        ] as const) {
          const part = element('span', held < need ? 'short' : '', name + ' ' + held + (need ? ' / ' + need : ''))
          part.prepend(art(key, 'hideout-emblem'))
          parts.append(part)
        }
        action.append(
          parts,
          this.action(
            'refine-' + id,
            promote ? 'Ascend' : 'Upgrade',
            () => this.progression.refineImplant(id),
            clinic.wire < wire || clinic.cores < cores,
          ),
        )
      } else {
        action.append(
          this.amounts(spec.cost),
          element('small', clinic.wire < 3 ? 'loss' : 'gain', 'Wire ' + clinic.wire + '/3 · Shop or chests'),
          this.action(
            'implant-' + id,
            'Install',
            () => this.progression.installImplant(id),
            clinic.wire < 3 || !this.canPay(spec.cost),
          ),
        )
      }
      panel.append(action)
    } else panel.append(element('b', 'clinic-projected', 'Fully calibrated'))
    const w = this.progression.state.workshop
    const actual = cyberStats(clinic.ranks, w.activePrograms)
    const summary = element('div', 'clinic-live')
    const values = [
      ['Health', actual.health, ''], ['Power', actual.power, '%'], ['Rate', actual.rate, '%'],
      ['Speed', Number(actual.speed.toFixed(2)), ''], ['Dash', actual.dash, '%'],
    ] as const
    summary.append(element('small', '', 'Installed implants + firmware'))
    for (const [label, amount, unit] of values) {
      const value = element('span', '', label)
      value.append(element('b', amount < 0 ? 'loss' : '', (amount > 0 ? '+' : '') + amount + unit))
      summary.append(value)
    }
    panel.append(summary)
    if (sealPowered(clinic.ranks)) panel.append(this.ancientSocket())
    const known = w.programs.includes(id)
    const active = w.activePrograms.includes(id)
    const mode = element('div', 'clinic-pair' + (active ? ' live' : ''))
    mode.append(
      element('b', '', firmware[id].name + (active ? ' · Active' : '')),
      element('span', '', firmware[id].detail),
    )
    if (rank >= 5) {
      mode.append(
        this.action(
          'program-' + id,
          known ? (active ? 'Restore standard' : 'Enable') : 'Install',
          () => this.progression.switchProgram(id),
          !known && (clinic.cores < 1 || clinic.wire < 2),
        ),
      )
      if (!known) this.priced(mode.lastElementChild as HTMLButtonElement, { wire: 2, core: 1 })
    } else mode.append(element('small', '', 'Alternate program · requires Uncommon I'))
    panel.append(mode)
    const pair = links.find((pair) => pair.parts.some((part) => part === id))!
    const link = element('div', 'clinic-pair' + (linked(clinic.ranks, pair) ? ' live' : ''))
    link.append(element('b', '', pair.name + ' · ' + (linked(clinic.ranks, pair) ? 'Online' : 'Both Rare required')))
    const sockets = element('div')
    for (const part of pair.parts) {
      const ready = (clinic.ranks[part] ?? 0) >= 9
      const text = element('span', ready ? 'ready' : '', (ready ? '✓ ' : '') + IMPLANTS[part].label)
      text.prepend(art(part, 'hideout-emblem'))
      sockets.append(text)
    }
    link.append(sockets, element('span', '', pair.effect))
    panel.append(
      link,
      element(
        'p',
        'clinic-hint',
        (sealPowered(clinic.ranks) ? '' : 'Raise one implant to Rare I to power the ancient socket. ') +
        'Every chest supplies Synapse Wire. Epic or better also holds a Warden Core. Defeat a map boss for both.',
      ),
    )
    page.append(body, panel)
    return page
  }

  private fitted?: { before: InventoryItem; after: string; key: string }
  private raised?: Raised
  private readonly tabsHigh =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(([bar]) =>
          this.root.style.setProperty('--tabs', Math.floor(bar!.target.clientHeight) + 'px'),
        )
  private attribute?: Attribute
  private renderCharacter() {
    if (this.station === 'ripperdoc') return this.renderClinic()
    const view = element('div')
    const hero = this.progression.state.hero
    const stats = section(`Liv · level ${hero.level}`, `${RARITY_LABELS[hero.rarity]} resonance`)
    stats.classList.add('hideout-hero')
    stats.prepend(element('div', 'talker liv'))
    stats.append(
      renderAttributes({
        game: this.progression,
        icon: (key, style) => art(key, style),
        action: (...given) => this.action(...given),
        raised: this.raised,
        picked: this.attribute,
        look: (id) => {
          this.attribute = id
          this.render()
        },
        did: (raised) => {
          this.raised = raised
          this.attribute = raised.id
          this.struck?.('raised')
        },
      }),
    )
    this.raised = undefined
    view.append(stats)
    const rarity = RARITIES.indexOf(hero.rarity) + 1
    if (rarity < RARITIES.length) {
      const essence = rarity * 4
      const requiredLevel = (rarity + 1) * 2
      const rank = section(
        'Memory Resonance',
        `Next: ${RARITY_LABELS[RARITIES[rarity]]}, from level ${requiredLevel}`,
        'essence',
      )
      rank.append(
        this.priced(
          this.action(
            'ascend-hero',
            'Strengthen resonance',
            () => this.progression.ascendHero(),
            hero.level < requiredLevel || !this.canPay({ essence }),
            'Memory resonance increased.',
          ),
          { essence },
        ),
      )
      view.append(rank)
    }
    return view
  }

  openSkills(focus?: Skill) {
    if (!this.progression.buildInfo('home').completed) return
    openTree(
      this.progression,
      (before) => {
        this.render()
        this.onChange?.(before)
      },
      this.describe,
      focus,
    )
    if (!focus) this.describe?.(firstGuide.skills, true)
  }
  private talentBanner(tree = true) {
    const game = this.progression
    const { echoes, hero } = game.state
    const wrap = element('section', 'talent-banner')
    if (!tree) {
      // The Memory Weave now hangs in the cabin; the fire still takes death echoes.
      const note = element('div', 'talent-elsewhere')
      note.innerHTML =
        lootIcon('skill') +
        '<span><small>MEMORY WEAVE · ' +
        hero.skillPoints +
        ' SP</small><strong>Build the Cabin to learn skills</strong></span>'
      wrap.append(note)
    }
    if (tree) {
      const open = choice('talents', '', undefined, () => this.openSkills())
      open.innerHTML =
        lootIcon('skill') +
        '<span><small>MEMORY WEAVE · ' +
        hero.skills.length +
        ' / ' +
        Object.keys(SKILLS).length +
        '</small><strong>Open Skill Tree</strong></span><b>' +
        hero.skillPoints +
        ' SP</b>'
      wrap.append(open)
    }
    const training = element('div', 'training')
    const line = element('div')
    line.innerHTML =
      lootIcon('echoes') +
      '<b>' +
      echoes +
      (echoes === 1 ? ' death echo' : ' death echoes') +
      '</b> · Trade an echo at the hearth'
    training.append(line)
    if (this.station === 'hearth')
      training.append(
        this.action(
          'train-skill',
          '+1 skill point',
          () => game.train('skill'),
          !echoes || hero.skills.length >= Object.keys(SKILLS).length,
        ),
        this.action('train-attribute', '+2 attribute points', () => game.train('attribute'), !echoes),
      )
    wrap.append(training)
    return wrap
  }

  private renderCircuits() {
    const view = section(
      'Power Mods',
      'Both upgrades can be equipped together. They persist between runs and apply when the power activates.',
      'nova',
    )
    const state = this.progression.state
    for (const id of keys(CIRCUITS)) {
      if ((isEarnedArm(id) || isTrialPower(id) || ['orbit', 'pyre', 'lodestar', 'sunbee', 'sandclock'].includes(id)) && !state.vault.some((c) => c.id === id))
        continue
      const [name, ...mods] = CIRCUITS[id]
      const mask = state.tuning[id] ?? 0
      const panel = element('article', 'circuit-card')
      const head = element('div')
      head.innerHTML = lootIcon(id) + '<strong>' + name + '</strong><b>' + ((mask & 1) + (mask >> 1)) + ' / 2</b>'
      panel.append(head)
      if (
        (id === 'nova' || id === 'rift') &&
        !state.research.some((x) => x.id === id) &&
        !state.vault.some((x) => x.id === id)
      )
        panel.append(element('p', 'hideout-muted', 'Decode this card under Cards first.'))
      for (const i of [0, 1] as const) {
        const row = element('div')
        const done = !!(mask & (1 << i))
        const desc = element('span', '', mods[i])
        const lock = tuneGate(state, id, i)
        if (!done)
          desc.append(
            ...(lock ? [element('small', 'hideout-note', lock)] : []),
            this.amounts({ ...tuneCosts[i], parts: i + 1 }),
          )
        row.append(
          desc,
          this.action(
            'tune-' + id + '-' + i,
            done ? 'Fitted' : 'Fit',
            () => this.progression.tune(id, i),
            done || !!lock || !this.canPay(tuneCosts[i]),
            'Permanent power mod fitted.',
          ),
        )
        panel.append(row)
      }
      view.append(panel)
    }
    return view
  }
  private chestFirst?: ChestDesk['first']
  private readonly picked: ChestDesk['picked'] = {}
  private readonly deck: DeckDesk['picked'] = {}
  private renderCoffer() {
    return renderChests({
      first: this.chestFirst,
      game: this.progression,
      icon: art,
      action: (...given) => this.action(...given),
      priced: (button, price) => this.priced(button, price),
      picked: this.picked,
      look: () => this.render(),
      machine: this.reliquary,
      wheelSound: this.wheelSound,
      collected: () => this.onChange?.(),
    })
  }

  private renderJournal() {
    const stats = this.progression.state.stats
    const view = section('Quests', 'Loot and profile points carry over to your next expedition.')
    if (this.station === 'hearth' && this.progression.buildInfo('home').completed) view.prepend(this.talentBanner())
    const currentPair = phases[this.progression.state.workshop.chapter]
    if (currentPair) {
      const game = this.progression
      const next = game.nextDuty
      const task =
        game.state.workshop.homecoming && next && game.buildInfo(next).completed && next !== 'hearth' && next !== 'home'
          ? induction[next][0]
          : next === 'forge' && (game.gripRepair || looseWrap(game.state))
          ? game.gripRepair ? 'Forge → Fit Grip Wrap · Free repair' : 'Gear → Mods → Katana → Wrap → Fit'
          : next
            ? game.buildInfo(next).completed
              ? lessons[next]
              : game.buildInfo(next).next
            : returnHint(game.state.workshop)
      const guide = row(
        next ? 'Rebuild · ' + BUILDINGS[next].label : 'Return to the field',
        task ?? 'Visit the site',
        next ?? 'xp',
        'ready',
      )
      view.prepend(guide.view)
    }
    const boost = this.progression.bonuses()
    view.append(
      row(
        'Next expedition',
        'The Hideout grants +' +
          boost.health +
          ' HP, +' +
          Math.round(boost.damage * 100) +
          ' % damage and +' +
          boost.speed.toLocaleString('en-US') +
          ' speed.',
        'bag',
      ).view,
    )
    const state = this.progression.state
    if (this.station === 'hearth' && utcDay() > state.coffer.day) {
      const gift = row('Today’s chest is waiting', 'A chest and a key, free every day.', 'chest')
      gift.actions.append(choice('visit-coffer', 'Chests', undefined, () => this.select('coffer')))
      view.append(gift.view)
    }
    const current = nextLetter(state)
    if (current !== -1 && this.progression.buildInfo(letters[current].building).completed) {
      const letter = letters[current]
      const story = row(
        letter.title,
        'Letter ' + (current + 1) + ' / 3 · Choose a response to gain a permanent bonus',
        'fragments',
        'ready',
      )
      story.actions.append(choice('letter', 'Open', undefined, () => this.letter?.(current)))
      view.append(story.view)
    }
    const order: (keyof typeof contracts)[] = [
      'hearth',
      'home',
      'forge',
      'apprentice',
      'tuning',
      'questboard',
      'archive',
      'passage',
      'rescue',
      'merchant',
    ]
    const groups = ['Ready to claim', 'Main Quests', 'Side Quests', 'Completed quests']
    const list = [...order, ...keys(contracts).filter((id) => !order.includes(id))].filter(id => visibleContract(this.progression, id))
    const sectionOf = (id: keyof typeof contracts) =>
      state.claimed.includes(id) ? 3 : this.progression.questReady(id) ? 0 : order.includes(id) ? 1 : 2
    for (const [index, name] of groups.entries()) {
      const tasks = list.filter((key) => sectionOf(key) === index)
      if (!tasks.length) continue
      const group = element('details', 'quest-group')
      group.open = index <= 1
      group.append(element('summary', 'branch-title', name + ' · ' + tasks.length))
      if (index === 0) view.prepend(group)
      else view.append(group)
      for (const key of tasks) {
        const mission = contracts[key]
        const done = this.progression.state.claimed.includes(key)
        const ready = this.progression.questReady(key)
        const medal = element('span', 'hideout-art')
        medal.innerHTML = contractMark(key)
        const item = row(
          mission.title,
          mission.goal + contractSuffix(state, key),
          medal,
          done ? 'done' : ready ? 'ready' : 'locked',
        )
        if (!done) {
          item.text.append(this.amounts({ ...mission.reward, coins: mission.coins }, true))
          const round = keys(ammoPaths).find((k) => ammoPaths[k][1] === key)
          if (round) item.text.append(element('small', 'hideout-note', ammoPaths[round][0] + ' recipe'))
          if (key !== 'home' && key !== 'hearth')
            item.text.append(element('small', 'hideout-note', '+1 precision part'))
        }
        if (done) item.actions.append(element('span', 'hideout-ready', 'Claimed'))
        else if (ready)
          item.actions.append(
            this.action(
              'quest-' + key,
              'Claim reward',
              () => this.progression.claimQuest(key),
              false,
              'Reward claimed.',
            ),
          )
        group.append(item.view)
      }
    }
    const board = this.progression.buildInfo('questboard').completed
    if (this.progression.state.signals > 0) {
      const tape = section(
        'Voice Memory · Sera',
        '“I put two cups by the fire every night. One always went cold. Last night it was empty when I woke up.”',
      )
      tape.classList.add('memory')
      view.append(tape)
    }
    if (board) view.append(row('A Signal Beneath Salisbury',
      'Select the next expedition when you have prepared the equipment.', 'questboard', 'ready').view)
    view.append(
      row('Longest chain', String(state.bestChain), 'crescendo').view,
      row('Timebreak', String(state.perfectDodges), 'slip').view,
      row('Deaths', String(stats.deaths), 'heart').view,
      row('Extractions', String(stats.extractions), 'bag').view,
      row('Map victories', String(stats.victories), 'xp').view,
    )
    if (stats.victories) view.append(
      row(
        'Endless',
        this.progression.state.milestones.length
          ? `Banked minutes ${this.progression.state.milestones.join(', ')}`
          : 'No milestones banked',
        'rift',
      ).view,
    )
    return view
  }

  private counter() {
    const game = this.progression
    const { workshop: w, clinic } = game.state
    if (this.activeTab === 'surgery') {
      const store = section(
        'Clinic supplies',
        'Restocks after each expedition. Install at the Ripperdoc with three Wire and the listed materials.',
        'core',
      )
      for (const id of keys(shipment)) {
        const spec = shipment[id],
          sold = w.sold.includes(id)
        const entry = row(
          spec.units + ' × ' + spec.label,
          (id === 'wire' ? 'Install or refine · ' + clinic.wire : 'Ascend Epic and above · ' + clinic.cores) + ' held',
          id,
        )
        entry.actions.append(this.offer('order-' + id, sold, () => game.orderStock(id), spec.price))
        store.append(entry.view)
      }
      return store
    }
    const store = section(
      'Caravan stock',
      'Choose one piece per expedition. Equip or fit it in Gear & Inventory.',
      'bag',
    )
    for (const { id, rarity, price } of consignment(w)) {
      const sold = w.sold.includes('gear')
      const reserved = w.reservedPart === id && !sold
      const entry = row(ITEMS[id].label, (reserved ? 'Reserved · ' : '') + rarity + ' · ' + ITEM_GUIDE[id], id)
      if (reserved) entry.view.classList.add('caravan-held')
      entry.view.dataset.rarity = rarity.toLowerCase()
      entry.actions.append(this.offer('order-' + id, sold, () => game.orderStock(id), price))
      store.append(entry.view)
    }
    const quote = nextPart(w)
    const reservation = section(
      'Next caravan',
      'Reserve a weapon part for one visit. Pay on pickup. Buying either item uses the visit.',
      'shop',
    )
    reservation.classList.add('caravan')
    const manifest = row(ITEMS[quote.id].label, ITEM_GUIDE[quote.id], quote.id)
    manifest.view.dataset.rarity = quote.rarity.toLowerCase()
    const price = element('strong', 'caravan-quote', quote.price + ' coins')
    manifest.actions.append(price)
    manifest.text.prepend(
      element('small', 'caravan-tag', (w.partOrder ? 'Reserved' : 'Rotation') + ' · ' + quote.rarity),
    )
    manifest.view.setAttribute('aria-live', 'polite')
    const rack = element('div', 'caravan-rack')
    rack.setAttribute('role', 'group')
    rack.setAttribute('aria-label', 'Reserve one part for the next caravan')
    let group = ''
    for (const id of caravanParts) {
      const rail = ITEMS[id].slot
      const heading = rail === 'sight' ? 'Sights' : rail === 'magazine' ? 'Magazines' : rail === 'barrel' ? 'Barrels' : 'Other parts'
      if (heading !== group) {
        group = heading
        rack.append(element('h4', 'caravan-group', heading))
      }
      const selected = w.partOrder === id
      const button = this.action(
        'reserve-' + id,
        ITEMS[id].label,
        () => game.reservePart(id),
        false,
        selected ? 'Reservation cancelled.' : ITEMS[id].label + ' reserved. Pay on pickup.',
      )
      button.setAttribute('aria-pressed', String(selected))
      button.prepend(art(id))
      button.title = ITEM_GUIDE[id]
      const model = partModel(id)
      if (model) button.append(element('small', '', MAKERS[model.maker].role))
      rack.append(button)
    }
    reservation.append(
      manifest.view,
      rack,
      element(
        'p',
        'hideout-muted',
        returnRules + ' Tap the selected part again to cancel.',
      ),
    )
    store.append(reservation)
    return store
  }
  /** Something for coins, or the empty place it left. */
  private offer(key: string, sold: boolean, fn: () => unknown, coins: number, success = '') {
    const button = this.action(key, sold ? 'Sold' : 'Buy', fn, sold || this.progression.state.coins < coins, success)
    return sold ? button : this.priced(button, { coins })
  }
  private market() {
    const shop = this.progression.buildInfo('shop').completed
    const market = section(
      'Barter',
      shop ? 'Change the scrap to building materials.' : 'Build the trading post to start trading.',
      'shop',
    )
    if (!shop) return market
    const stock = this.progression.state
    market.append(
      element(
        'p',
        'hideout-note',
        stock.workshop.purchased
          ? 'Rare stock sold · returns after your next expedition'
          : 'One rare material shipment per expedition. Choose one.',
      ),
    )
    for (const id of keys(materials)) {
      const order = row(
        materials[id],
        id === 'weave' ? 'Clothing and jewellery' : 'Weapon modifications',
        id,
        stock.workshop.purchased ? 'locked' : 'ready',
      )
      order.actions.append(
        this.offer(
          'buy-' + id,
          stock.workshop.purchased,
          () => this.progression.buyMaterial(id),
          specialPrice,
          'Delivered to the Forge.',
        ),
      )
      market.append(order.view)
    }
    for (const id of keys(SHOP_OFFERS)) {
      const offer = SHOP_OFFERS[id]
      const ready = this.canPay(offer.cost)
      const entry = row(offer.label, costText(offer.gain), id, ready ? 'ready' : 'locked')
      entry.actions.append(
        this.priced(
          this.action(`trade-${id}`, 'Trade', () => this.progression.trade(id), !ready, 'Materials moved to storage.'),
          offer.cost,
        ),
      )
      market.append(entry.view)
    }
    return market
  }

  private showCategory(id: Category) {
    this.category = id
    this.select('forge')
  }

  private renderStation() {
    const site = this.station
    if (!isStation(site)) return element('div')
    const state = this.progression.state
    const saved = state.workshop.stations[site]
    const rank = saved?.rank ?? 0
    const options = stations[site]
    const view = section(
      options.name,
      options.modes.length > 1
        ? 'One active discipline. Both share the building’s rank. Switch freely between runs.'
        : 'Permanent training for every expedition. Each rank adds 4% up to 12%.',
      site,
    )
    view.classList.add('discipline')
    const header = element('div', 'rank-rail')
    header.append(element('b', '', 'RANK ' + rank + ' / 3'))
    for (let i = 1; i <= 3; i++) header.append(element('span', i <= rank ? 'lit' : '', '+' + 4 * i + '%'))
    view.append(header)
    for (const mode of options.modes) {
      const quote = stationQuote(state, site, mode)!
      const [name, icon, copy] = disciplines[mode]
      const active = saved?.mode === mode
      const max = quote.next > 3
      const target = max ? rank : quote.next
      const from = max || !active ? 0 : rank
      const [title, before] = example(mode, from)
      const [, after] = example(mode, target)
      const card = element('article', 'discipline-card')
      if (active) card.classList.add('active')
      const head = element('div', 'discipline-head')
      const heading = element('div')
      heading.append(
        element(
          'small',
          '',
          active
            ? 'ACTIVE · ' + Math.round(gain(rank) * 100) + '%'
            : quote.switchOnly
              ? 'ALTERNATIVE'
              : 'AVAILABLE AT RANK 1',
        ),
        element('strong', '', name),
      )
      head.append(art(icon), heading)
      card.append(head, element('p', '', copy))
      const read = element('div', 'discipline-example')
      read.append(
        element('span', '', title),
        element(
          'small',
          '',
          max ? 'Base → equipped' : quote.switchOnly ? 'Base → switched' : rank ? 'Current → next' : 'Base → next',
        ),
        element('strong', '', before + ' → ' + after),
      )
      card.append(read, trial(mode, from, target))
      if (!max) {
        const label = quote.switchOnly ? 'Switch for free' : 'Train to rank ' + target
        const button = this.action(
          'train-' + mode,
          label,
          () => this.progression.tuneStation(site, mode, rank, saved?.mode),
          !quote.ready,
          name + ' · Rank ' + target + ' active',
        )
        if (!quote.switchOnly) this.priced(button, { parts: quote.parts, scrap: quote.scrap })
        card.append(button)
        if (quote.visits > state.workshop.sorties)
          card.append(
            element('span', 'hideout-note', 'Expeditions completed · ' + state.workshop.sorties + ' / ' + quote.visits),
          )
        else if (!quote.ready)
          card.append(
            element('span', 'hideout-note', 'Salvage wreckage for scrap. Bring precision parts home from expeditions.'),
          )
      } else card.append(element('b', 'discipline-max', '◆  Fully trained'))
      view.append(card)
    }
    view.append(
      element(
        'p',
        'hideout-muted',
        'Examples use base equipment without cards or gear bonuses. ' + returnRules,
      ),
    )
    if (site === 'forge') view.append(partTrialView(state))
    return view
  }

  private renderForge() {
    if (!this.progression.buildInfo('forge').completed) {
      return section('Forge', 'Finish building the forge to craft and upgrade equipment.', 'forge')
    }
    const view = element('div')
    const filters = element('div', 'hideout-filters')
    filters.setAttribute('role', 'group')
    filters.setAttribute('aria-label', 'Recipes')
    for (const id of keys(CATEGORIES)) {
      filters.append(choice('filter-' + id, CATEGORIES[id], this.category === id, () => this.showCategory(id)))
    }
    const bench = element('section', 'hideout-section hideout-bench')
    bench.append(filters)
    if (this.cutting) {
      const cut = row(
        'Stone cutting',
        this.progression.state.paths.fragments + ' fragments · Earn stones on side trails after each map victory.',
        'stone',
        'ready',
      )
      cut.actions.append(choice('stone-cutting', 'Sockets', undefined, this.cutting))
      bench.append(cut.view)
    }
    const w = this.progression.state.workshop
    const repair = this.progression.gripRepair
    if (repair) {
      const step = row(
        'First fitting · Free repair',
        `Fit your Common Grip Wrap · Lv ${repair.wrap.level} to the equipped katana. This one-time repair is free.`,
        'wrap',
        'ready',
      )
      step.actions.append(
        this.action('repair-grip', 'Fit Grip Wrap', () => this.progression.repairGrip(), false, 'Grip Wrap fitted.'),
      )
      bench.append(step.view)
    } else if (!w.calibrated) {
      const wrap = looseWrap(this.progression.state)
      const step = row(
        wrap ? '02 · Fit the Grip Wrap' : '01 · Craft a Grip Wrap',
        wrap
          ? 'Compare with Original in Gear → Mods. Tap Fit Grip Wrap to keep it on the katana.'
          : w.couplings
            ? '1 precision part, 1 wood and 2 scrap. Keep 1 fitting kit for Gear → Mods.'
            : '1 precision part, 1 wood and 2 scrap. With your katana equipped, the first repair is free.',
        'wrap',
        'ready',
      )
      if (wrap && this.go && this.progression.buildInfo('stash').completed)
        step.actions.append(choice('preview-grip', 'Preview in Gear →', undefined, () => this.go?.('stash', 'mods')))
      else if (!wrap && this.category !== 'parts')
        step.actions.append(choice('guide-wrap', 'Parts', undefined, () => this.showCategory('parts')))
      bench.append(step.view)
    }
    view.append(bench)
    const stock = this.progression.state
    if (this.category === 'ammo') {
      for (const id of keys(ammoPaths)) {
        const [name, quest, goal] = ammoPaths[id]
        const done = stock.workshop.ammo.includes(id)
        const ready = stock.claimed.includes(quest)
        const tile = row(name, AMMUNITION[id].description, 'ammo-' + id, done ? 'done' : ready ? 'ready' : 'locked')
        tile.text.append(element('small', 'hideout-note', done ? 'Gear → Weapons' : !ready ? goal : 'Yours for good'))
        if (!done) tile.text.append(this.amounts({ ore: 1, scrap: 2, parts: 1 }))
        if (!done)
          tile.actions.append(
            this.action(
              'round-' + id,
              'Craft',
              () => this.progression.craftAmmo(id),
              !ready || !stock.workshop.parts || !this.canPay({ ore: 1, scrap: 2 }),
              name + ' unlocked.',
            ),
          )
        bench.append(tile.view)
      }
      return view
    }
    if (this.category === 'mint') {
      const owned = this.progression.state.resources.goldOre
      const mint = row('Mint 18 coins', 'The gold vein is northeast of the ring.', 'coins', owned ? 'ready' : 'locked')
      mint.text.append(this.amounts({ goldOre: 1 }))
      mint.actions.append(this.action('mint', 'Mint', () => this.progression.mint(), !owned, 'Minted 18 coins.'))
      bench.append(mint.view)
      return view
    }

    const { inventory, blueprints } = this.progression.state
    const hint = {
      weapons: 'A forged weapon also joins the draw as a card.',
      armor: 'Wear 2, 4 or 6 pieces of one family for its powers. Find a piece in the field to learn its pattern.',
      parts:
        'Use fitting kits to install weapon parts in Gear & Inventory → Mods. You can remove parts for free.',
      rune: 'Set runes under Gear & Inventory → Mods. Each item takes one.',
    }
    if (this.category !== 'parts' || w.calibrated)
      bench.append(element('p', 'hideout-muted', hint[this.category]))
    // Clothing hangs by family, the ones she can sew first. A buried family is one line until a piece is found.
    const rail = keys(ITEMS).filter((id) => categoryOf(id) === this.category)
    if (this.category === 'armor') {
      const hung = (id: ItemKind) => SET_IDS.indexOf(stitches[id as WearKind])
      rail.sort((a, b) => hung(a) - hung(b))
    } else if (this.category === 'parts') {
      const group = (id: ItemKind) => ['sight', 'magazine', 'barrel'].indexOf(ITEMS[id].slot)
      rail.sort((a, b) => Number(b === 'wrap') - Number(a === 'wrap') || group(a) - group(b)
        || (partModel(a)?.marks ?? 0) - (partModel(b)?.marks ?? 0))
    }
    const worn = outfitStats(outfit(inventory)).sets
    const buried = new Set(
      SET_IDS.filter((set) => SETS[set].stage && !piecesOf(set).some((id) => pattern(stock, id).known)),
    )
    let hanging = ''
    for (const id of rail) {
      const set = this.category === 'armor' ? stitches[id as WearKind] : undefined
      if (set && set !== hanging) {
        hanging = set
        const { tint, bent, stage } = SETS[set]
        const head = element('header', 'set-rail')
        head.style.setProperty('--tint', tint)
        head.append(
          element('h4', '', set),
          element('span', '', bent),
          element('b', '', buried.has(set) ? '' : worn[set] + ' / 6 worn'),
        )
        if (buried.has(set))
          head.append(
            element('small', '', 'Buried under ' + MAPS[stage! - 1] + '. Find one piece to learn its pattern.'),
          )
        bench.append(head)
      }
      if (set && buried.has(set)) continue
      const recipe = ITEMS[id]
      if (this.category === 'parts' && ['sight', 'magazine', 'barrel'].includes(recipe.slot) && hanging !== recipe.slot) {
        hanging = recipe.slot
        const heading = element('header', 'set-rail')
        heading.style.setProperty('--tint', '#ecbc71')
        const railName = recipe.slot === 'sight' ? 'Sights' : recipe.slot === 'magazine' ? 'Magazines' : 'Barrels'
        heading.append(element('h4', '', railName), element('span', '', 'Choose one per socket'))
        bench.append(heading)
      }
      const plan = pattern(stock, id)
      const ready = plan.ready && this.canPay(recipe.cost)
      const equipped = inventory.items.find((item) => item.kind === id && carried(inventory).has(item.id))
      const owned = inventory.items.filter((item) => item.kind === id)
      const entry = row(recipe.label, ITEM_GUIDE[id], id, equipped ? 'done' : ready ? 'ready' : 'locked')
      if (recipe.slot === 'ranged') {
        const unlocked = blueprints.includes(id)
        entry.text.append(
          element('span', unlocked ? 'hideout-ready' : 'hideout-note', unlocked ? 'Card unlocked' : 'New weapon card'),
        )
      } else if (this.category === 'parts') {
        const compatible = keys(ITEMS).filter((kind) => ITEMS[kind].mods?.some((slot) => slot === recipe.slot))
        const choices = compatible.map((kind) => ITEMS[kind].label)
        const summary = element('details', 'hideout-compatible')
        summary.append(
          element('summary', '', 'Compatible ' + choices.length + ' weapons'),
          element('p', 'hideout-muted', choices.join(' · ')),
        )
        entry.text.append(summary)
      }
      if (plan.hint) entry.text.append(element('small', 'hideout-note', plan.hint))
      entry.text.append(
        this.amounts({ ...recipe.cost, parts: plan.cost, ...(plan.material ? { [plan.material]: 1 } : {}) }),
      )
      if (equipped) entry.actions.append(element('span', 'hideout-ready', 'Equipped'))
      else if (owned.length) {
        entry.actions.append(element('span', 'hideout-ready', owned.length + ' in your pack'))
      }
      const craft = this.action(
        'forge-' + id,
        owned.length ? 'Forge again' : 'Forge',
        () => {
          const made = this.progression.forge(id)
          if (made && this.recipeTracker?.current() === id) this.recipeTracker.toggle(id)
          return made
        },
        !ready,
        recipe.label + ' is in your backpack.',
      )
      if (owned.length) craft.classList.add('hideout-secondary')
      craft.setAttribute('aria-label', 'Forge ' + recipe.label + (owned.length ? ' again' : ''))
      entry.actions.append(craft)
      const tracker = this.recipeTracker
      if (tracker && plan.known) {
        const selected = tracker.current() === id
        const follow = choice('recipe-' + id, selected ? 'Unpin' : 'Track on map', undefined, () => {
          tracker.toggle(id)
          this.message = selected
            ? 'Recipe unpinned.'
            : recipe.label + ' · Map shows the nearest missing supply and your stock.'
          this.render()
        })
        follow.setAttribute('aria-pressed', String(selected))
        follow.setAttribute('aria-label', (selected ? 'Unpin ' : 'Track on map · ') + recipe.label)
        entry.actions.append(follow)
      }
      bench.append(entry.view)
    }
    return view
  }

  private equipButton(item: InventoryItem) {
    const name = ITEMS[item.kind].label
    const button = this.action(
      'equip-' + item.id,
      'Equip',
      () => {
        if (!this.progression.equip(item.id)) return false
        this.selectedItem = item.id
        this.revealSelected = true
        return true
      },
      false,
      name + ' will go with you on the next expedition.',
    )
    button.setAttribute('aria-label', 'Equip ' + name + ' · Level ' + item.level)
    return button
  }

  private inspectItem(id: string, toggle = true) {
    const items = rankItems(this.progression.state.inventory.items)
    const index = items.findIndex((item) => item.id === id)
    if (index < 0) return
    this.selectedItem = toggle && this.selectedItem === id ? '' : id
    this.inventoryPage = Math.floor(index / INVENTORY_PAGE_SIZE)
    this.message = ''
    this.render()
    if (this.selectedItem) {
      this.root.querySelector('.hideout-selected')?.scrollIntoView({ block: 'start' })
    }
  }

  private focusSlot = ''
  private modTarget = ''
  private socket = ''
  private original = false
  fittingSound?: (key: string, animated: boolean) => void
  /** The bench was used: a level, a tier or a meld. */
  struck?: (how: Made['how']) => void
  /** Walks to another house and opens one of its pages. */
  go?: (site: Building, tab: Tab, id?: string) => void

  private browse(slot = '', id = '') {
    this.selectedItem = id
    this.focusSlot = slot
    this.inventoryPage = 0
    this.original = false
    this.message = ''
    this.render()
  }
  private targetFor(item: InventoryItem) {
    if (!this.tabs().includes('mods')) return
    this.activeTab = 'mods'
    this.modTarget = item.id
    this.socket = isWearSlot(ITEMS[item.kind].slot) ? 'rune' : ''
    this.browse()
  }

  private stand: Stand = 1
  private standPrompt?: 'replace' | 'clear'

  /** A slot selection gets a close-up. Trying on clothing keeps the equipped
   * weapon and its own fittings in hand, without changing the combat loadout. */
  private mannequin(canvas: HTMLCanvasElement, worn: Outfit, selected?: InventoryItem) {
    const { items, equipped } = this.progression.state.inventory
    const held = selected ?? items.find(i => i.id === equipped.melee) ?? items.find(i => i.id === equipped.ranged)
    if (!selected) canvas.dataset.framing = 'body'
    if (held) {
      canvas.dataset.weapon = weapons[held.kind]
      canvas.setAttribute('aria-label', 'Liv · ' + ITEMS[held.kind].label + ' · drag to rotate')
    }
    this.fitBody?.(canvas, worn, undefined, held)
  }

  private outfits() {
    const game = this.progression
    const { inventory } = game.state
    const n = this.stand
    const record = inspectStand(inventory, n)
    const current = outfit(inventory)
    const preview = this.standPrompt === 'replace' ? undefined : record
    const worn = preview?.worn ?? current
    const before = outfitStats(current),
      after = outfitStats(worn)
    const page = element('section', 'armor-rack')
    const rail = element('nav', 'rack-rail')
    rail.setAttribute('aria-label', 'Saved outfits')
    for (const i of STANDS) {
      const row = inspectStand(inventory, i)
      const score = row ? Object.keys(row.plan).length : 0
      const ready = row && row.missing > 0 && row.replacements === row.missing
      const status = !row
        ? 'Empty'
        : row.missing
          ? ready
            ? '+ Repair'
            : '! ' + row.missing + ' missing'
          : row.equipped
            ? 'Wearing'
            : score + ' of 6'
      const button = choice('stand-' + i, 'Stand ' + ['I', 'II', 'III'][i - 1], i === n, () => {
        this.stand = i
        this.select('outfits')
      })
      button.append(element('small', ready ? 'gain' : row?.missing ? 'loss' : '', status))
      rail.append(button)
    }
    const figure = element('div', 'fit-stage')
    const canvas = element('canvas')
    canvas.setAttribute('aria-label', 'Liv · drag to rotate outfit')
    figure.append(
      canvas,
      element('small', '', preview?.missing ? 'INCOMPLETE' : preview && !preview.equipped ? 'PREVIEW' : 'EQUIPPED'),
    )
    const stage = element('div', 'gear-stage body-only')
    stage.append(figure)
    const info = element('div', 'rack-info')
    const slots = element('div', 'rack-slots')
    for (const slot of BODY_SLOTS) {
      const item = worn[slot]
      const kind = item?.kind ?? preview?.plan[slot]?.kind
      const cell = element('div', 'rack-piece')
      if (kind) cell.append(art(kind, 'rack-icon'))
      const line = element('div')
      line.append(element('small', '', EQUIPMENT_LABELS[slot]), element('b', '', kind ? ITEMS[kind].label : 'Empty'))
      if (item) {
        const label = element('span', '', item.rarity + ' · Lv ' + item.level + (item.protected ? ' · Locked' : ''))
        label.style.color = '#' + gem(item).toString(16).padStart(6, '0')
        line.append(label)
        const rune = inventory.items.find((i) => i.id === item.runeId)
        if (rune) line.append(element('span', '', ITEMS[rune.kind].label))
        for (const gem of fittedGems(item)) line.append(element('span', '', gemLabel(gem, false)))
      } else if (kind) {
        const find = choice('repair-' + slot, 'Find part', undefined, () => this.partsBoard({lost: kind, stand:n}))
        find.setAttribute('aria-label', 'Find ' + ITEMS[kind].label)
        const available = inventory.items.some((i) => i.kind === kind)
        line.append(element('span', available ? 'gain' : 'loss', available ? 'Spare ready' : 'Missing'), find)
      }
      cell.append(line)
      slots.append(cell)
    }
    info.append(slots)
    if (!preview?.missing) {
      const stats = element('div', 'rack-stats')
      for (const key of STATS) {
        const from = written(key, before[key]),
          to = written(key, after[key])
        if (!before[key] && !after[key]) continue
        const cell = element('div')
        cell.append(art(statIcon[key], 'rack-stat-icon'), element('span', '', statName[key]))
        if (from !== to) cell.append(element('s', '', from), element('i', 'rack-direction', before[key] < after[key] ? '▲' : '▼'))
        cell.append(element('b', from === to ? '' : before[key] < after[key] ? 'gain' : 'loss', to))
        stats.append(cell)
      }
      if (stats.childElementCount) info.append(element('h4', '', 'Gear & set bonuses'), stats)
      for (const family of SET_IDS) {
        const count = after.sets[family]
        if (!count) continue
        const { notes, tint } = SETS[family]
        const title = element('h4', '', family + ' · ' + count + '/6')
        title.style.color = tint
        info.append(title)
        notes.forEach((effect, i) => {
          const need = (i + 1) * 2
          if (need <= count + 2)
            info.append(
              element('p', count >= need ? 'gain' : '', (count >= need ? '✓ ' : 'Next · ') + need + ' · ' + effect),
            )
        })
      }
    }
    const foot = element('footer', 'rack-foot')
    const commands = element('div')
    const hasGear = !!Object.keys(current).length
    const doIt = (action: 'wear' | 'replace' | 'clear' | 'save', label: string, message: string, disabled = false) =>
      this.action(
        'stand-' + action,
        label,
        () => {
          this.standPrompt = undefined
          return game.updateStand(n, action)
        },
        disabled,
        message,
      )
    const prompt = this.standPrompt
    const ask = (next?: 'replace' | 'clear') => {
      this.standPrompt = next
      this.message = ''
      this.render()
    }
    const unfilled = BODY_SLOTS.filter((slot) => current[slot] && !worn[slot]).map((slot) => EQUIPMENT_LABELS[slot])
    let help = 'Weapons stay equipped. Lock valued pieces in Equip to keep them safe.'
    if (record && prompt) {
      help =
        prompt === 'clear'
          ? 'Clear the saved outfit? All items stay in your bag.'
          : 'Replace this outfit with the pieces Liv is wearing now?'
      commands.append(
        choice('stand-cancel', 'Cancel', undefined, () => ask()),
        prompt === 'clear'
          ? doIt('clear', 'Clear outfit', 'Stand cleared.')
          : doIt('replace', 'Replace outfit', 'Outfit updated.'),
      )
    } else if (!record) {
      help = hasGear
        ? 'Save what Liv is wearing. Weapons stay separate.'
        : 'Put on a piece of gear under Equip to start an outfit.'
      commands.append(
        choice('stand-equip', 'Equip', undefined, () => this.select('arsenal')),
        doIt('save', 'Save outfit', 'Outfit saved.', !hasGear),
      )
    } else {
      if (record.missing)
        help = record.replacements === record.missing
          ? 'All replacements ready. Choose Find part, then Use on stand for each slot.'
          : 'Find part shows where to get missing pieces. Your equipped gear stays on.'
      else if (unfilled.length) help = 'Returns to bag · ' + unfilled.join(' · ') + '. Weapons stay equipped.'
      commands.append(choice('stand-remove', 'Clear', undefined, () => ask('clear')))
      if (hasGear && !record.equipped)
        commands.append(choice('stand-update', 'Update', undefined, () => ask('replace')))
      commands.append(
        doIt(
          'wear',
          record.equipped ? 'Wearing' : 'Wear outfit',
          'Outfit equipped.',
          !!record.missing || record.equipped,
        ),
      )
    }
    const note = element('p', '', this.message || help)
    note.setAttribute('role', 'status')
    foot.append(note, commands)
    page.append(rail, stage, info, foot)
    this.mannequin(canvas, worn)
    return page
  }

  private partsBoard(target: Parameters<typeof openBoard>[1]) {
    const before = this.progression.state
    openBoard({
      game: this.progression,
      guide: ITEM_GUIDE,
      stats: weaponStats,
      track: this.recipeTracker,
      open: (station, kind, button) => {
        if (!this.go) return
        this.go(station, station === 'shop' ? 'supply' : 'forge')
        if (station === 'forge') this.showCategory(categoryOf(kind))
        const action = this.root.querySelector<HTMLElement>('[data-camp-action="' + button + '"]')
        const row = action?.closest<HTMLElement>('.hideout-item') ?? action
        if (!row) return
        row.classList.add('board-target')
        row.tabIndex = -1
        row.focus({ preventScroll: true })
        row.scrollIntoView({ block: 'center' })
      },
      choose: (item, host) => {
        if ('lost' in target) {
          const saved = inspectStand(before.inventory, this.stand)
          const entry = saved && Object.values(saved.plan).find(piece => piece.kind === target.lost)
          if (!entry || this.progression.state !== before) return
          try {
            const ok = this.progression.repairStand(this.stand, entry.id, item.id)
            if (ok) this.onChange?.(before)
            this.message = ok ? 'Stand repaired. Equipped gear unchanged.' : 'Reopen this stand to check the missing piece.'
          } catch {
            this.message = 'Could not save this repair. The stand has not changed.'
          }
          this.render()
          return
        }
        this.modTarget = host?.id ?? target.base.id
        this.socket = ITEMS[item.kind].slot
        this.browse('', item.id)
      },
    },target)
  }

  private gearRoom() {
    const game = this.progression
    const { inventory, workshop } = game.state
    const { items, equipped } = inventory
    const sorted = rankItems(items)
    const active = carried(inventory),
      mounted = this.mountedIds()
    const find = (id?: string) => items.find((i) => i.id === id)
    const selected = find(this.selectedItem)
    const modding = this.activeTab === 'mods'
    const guns = this.activeTab === 'guns'
    const page = element('section', 'loadout-room')
    const stage = element('div', 'gear-stage')
    const controls = element('div', 'gear-controls')
    const report = element('div', 'gear-report')
    const line = element('div', 'gear-line')
    const totals = element('div', 'gear-values')
    const actions = element('div', 'gear-ops')
    const hint = (s: string) => line.append(element('small', '', s))
    const describe = (item: InventoryItem) => {
      line.append(element('strong', '', ITEMS[item.kind].label))
      hint(
        item.rarity +
          ' · Lv ' +
          item.level +
          (item.id === inventory.holsters?.harness
            ? ' · Reserve'
            : item.id === inventory.holsters?.mirror
              ? ' · Mirror'
              : active.has(item.id)
                ? ' · Equipped'
                : mounted.has(item.id)
                  ? ' · Fitted'
                  : ''),
      )
    }
    const compare = (item: InventoryItem) => {
      const preview = compareGear(game, item.id)
      if (!preview) return
      const { old, rows, notes } = preview
      const changes = element('section', 'gear-changes')
      changes.setAttribute('aria-label', 'Next expedition · gear comparison')
      changes.setAttribute('aria-live', 'polite')
      changes.append(element('p', 'gear-replaces', old
        ? 'Replaces ' + old.rarity + ' ' + ITEMS[old.kind].label + ' · Lv ' + old.level
        : 'Empty slot'))
      if (rows.length) {
        const table = element('table')
        table.setAttribute('aria-label', 'Changes for the next expedition')
        const head = table.createTHead().insertRow()
        for (const label of ['Starting stat', 'Now', 'Preview', 'Change']) {
          const th = element('th', '', label)
          th.scope = 'col'
          head.append(th)
        }
        const body = table.createTBody()
        for (const row of rows) {
          const value = body.insertRow()
          value.className = row.better ? 'gain' : 'loss'
          const label = element('th', '', row.label)
          label.scope = 'row'
          value.append(label, element('td', '', row.from), element('td', '', row.to), element('td', '', row.delta))
        }
        changes.append(table)
      } else changes.append(element('p', '', 'Starting stats unchanged.'))
      for (const note of notes) changes.append(element('p', '', note))
      totals.replaceChildren(changes)
      actions.prepend(this.equipButton(item))
    }
    /** With something to compare it to, a value stands as it was, an arrow and as it will be. */
    const addValue = (stat: StatRow, now = false) => {
      const cell = element('div')
      cell.append(element('small', '', stat.label))
      const sum = element('span')
      if (stat.change) {
        const better = stat.change > 0
        cell.className = (better ? 'gain' : 'loss') + (now ? ' now' : '')
        sum.append(
          element('s', '', stat.from.replace(' /s', '')),
          element('i', 'bench-arrow' + (better ? '' : ' down')),
        )
      }
      sum.append(element('b', '', stat.value))
      cell.append(sum)
      if (stat.change) cell.append(element('em', '', stat.delta))
      totals.append(cell)
    }
    const picker = (title: string, collection: InventoryItem[], id: string, onPick: (id: string) => void) => {
      const pick = this.pick(
        title,
        collection.map((item) => ({
          id: item.id,
          icon: item.kind,
          label: ITEMS[item.kind].label,
          detail: item.rarity + ' · Lv ' + item.level,
        })),
      )
      pick.value = id
      pick.refresh()
      pick.onchange = () => onPick(pick.value)
      return pick
    }
    const armory = sorted.filter((i) => ['melee', 'ranged'].includes(ITEMS[i.kind].slot))
    let pool = sorted
    let filter = 'Inventory'
    const model = (weapon: InventoryItem, baseline: InventoryItem, status: string, trial?: string) => {
      const canvas = element('canvas')
      const done = this.fitted?.after === fitting(weapon) ? this.fitted : undefined
      const label = modding ? status + ' · ' + ITEMS[weapon.kind].label : status
      canvas.setAttribute('aria-label', '3D ' + ITEMS[weapon.kind].label + ' · ' + status + ' · drag to rotate')
      const box = element('div', 'gear-model')
      box.dataset.item = weapon.id
      box.dataset.mode = status
      box.append(element('small', 'fit-mode', label))
      box.append(canvas)
      for (const [text, scale] of [
        ['−', '.82'],
        ['+', '1.22'],
      ]) {
        const button = element('button', '', text)
        button.setAttribute('aria-label', scale === '.82' ? 'Zoom out' : 'Zoom in')
        button.dataset.magnify = scale
        box.append(button)
      }
      stage.append(box)
      this.inspect?.(canvas, weapon, find(weapon.runeId)?.kind, trial,
        modding && !done && !trial ? this.socket : undefined, done?.key)
      // Just fitted: what it gave comes up beside the weapon the moment the part sits.
      this.fitted = undefined
      const stats = weaponStats(items, weapon, done?.before ?? baseline)
      for (const stat of stats) {
        if (trial === 'guard' && stat.label === 'Armor') continue
        addValue(stat, !!done)
      }
      if (!done) return
      box.style.setProperty('--home', mountHome(done.key) + 's')
      totals.style.setProperty('--home', mountHome(done.key) + 's')
      const gains = element('ul', 'mount-gains')
      gains.setAttribute('role', 'status')
      for (const stat of stats.filter((s) => s.change)) {
        const line = element('li', stat.change > 0 ? 'gain' : 'loss')
        line.style.setProperty('--n', String(gains.childElementCount))
        line.append(
          element('i', 'bench-arrow' + (stat.change > 0 ? '' : ' down')),
          element('b', '', stat.delta),
          element('span', '', stat.label),
        )
        gains.append(line)
      }
      if (gains.childElementCount) canvas.after(gains)
    }
    const body = (preview?: InventoryItem, held?: InventoryItem) => {
      const figure = element('div', 'fit-stage')
      const canvas = element('canvas')
      canvas.setAttribute('aria-label', 'Liv · drag to rotate')
      const trying = preview || (held && !active.has(held.id))
      figure.append(canvas, element('small', '', trying ? 'PREVIEW' : 'EQUIPPED'))
      stage.append(figure)
      const actual = outfitStats(outfit(inventory))
      const worn = outfit(inventory, preview)
      const after = outfitStats(worn)
      // Only what this outfit really gives, or would change: icon, number and a green or red arrow.
      for (const stat of STATS) {
        const now = written(stat, actual[stat]),
          then = written(stat, after[stat])
        if (!actual[stat] && !after[stat]) continue
        const gap = now === then ? 0 : after[stat] - actual[stat]
        const cell = element('div', 'gear-stat')
        cell.title = then + ' ' + statName[stat]
        cell.append(art(statIcon[stat], 'gear-stat-icon'), element('b', '', then))
        if (gap)
          cell.append(element('em', gap > 0 ? 'gain' : 'loss', (gap > 0 ? '▲' : '▼') + written(stat, Math.abs(gap))))
        cell.append(element('small', '', statShort[stat]))
        totals.append(cell)
      }
      const info = choice('set-info', 'Sets', undefined, () => {
        const dlg = document.createElement('dialog')
        dlg.className = 'set-book hideout-panel'
        dlg.setAttribute('aria-label', 'Gear families')
        dlg.append(
          element('h3', '', SET_IDS.length + ' gear families'),
          setBook(game.state, (key, style) => art(key, style), worn),
        )
        const done = choice('done', 'Done', undefined, () => dlg.close())
        done.className = 'hideout-action'
        dlg.append(done)
        // Open at the top of the page, not at its last button.
        dlg.tabIndex = -1
        dlg.autofocus = true
        dlg.onclose = () => dlg.remove()
        document.body.append(dlg)
        dlg.showModal()
      })
      const tools = element('div', 'spin-tools')
      const walk = choice('fit-motion', 'Walk', false, () => {
        const active = canvas.dataset.walk !== 'yes'
        canvas.dataset.walk = active ? 'yes' : 'no'
        walk.textContent = active ? 'Rest' : 'Walk'
        walk.setAttribute('aria-pressed', String(active))
      })
      const zoom = (label: string, factor: string) => {
        const b = element('button', '', label)
        b.setAttribute('aria-label', label === '−' ? 'Zoom out' : 'Zoom in')
        b.dataset.magnify = factor
        return b
      }
      tools.append(zoom('−', '.8'), walk, info, zoom('+', '1.25'))
      figure.append(tools)
      this.mannequin(canvas, worn, held)
    }

    if (modding) {
      report.classList.add('mod-details')
      const targets = sorted.filter((i) => equipmentSlot(ITEMS[i.kind].slot))
      const base = targets.find((i) => i.id === this.modTarget) ?? find(equipped.melee) ?? targets[0]
      if (!base) return section('No equipment', 'Make your first weapon at the Forge.', 'forge')
      this.modTarget = base.id
      const wearable = isWearSlot(ITEMS[base.kind].slot)
      const slots = [...(ITEMS[base.kind].mods ?? []), 'rune'] as const
      const idAt = (slot: (typeof slots)[number]) => (slot === 'rune' ? base.runeId : base.mods[slot])
      const current = slots.find((k) => k === this.socket)
      const old = current ? find(idAt(current)) : undefined
      const candidate = selected && current && ITEMS[selected.kind].slot === current ? selected : undefined
      const preview = candidate && candidate !== old && !this.original ? candidate : undefined
      const next = { ...base, mods: { ...base.mods } }
      if (preview && current) {
        if (current === 'rune') next.runeId = preview.id
        else {
          next.mods[current] = preview.id
          const info = recipe(next.kind, current)
          if (info && next.patterns) {
            next.patterns = { ...next.patterns }
            delete next.patterns[info.slot]
          }
          if (current === 'muzzle') delete next.choke
        }
      }
      const bar = element('div', 'socket-bar')
      const choose = picker('Choose equipment', targets, base.id, (id) => this.targetFor(find(id)!))
      choose.dataset.campAction = 'mod-target'
      bar.append(choose)
      for (const key of slots) {
        const trial = key === current && preview
        const part = trial || find(idAt(key))
        const b = choice('socket-' + key, '', current === key, () => {
          this.socket = current === key ? '' : key
          this.browse()
        })
        b.dataset.item = base.id
        b.dataset.socket = key
        if (trial) b.dataset.preview = 'true'
        b.title = key + ' · ' + (part ? ITEMS[part.kind].label + (trial ? ' · Preview' : ' · Fitted') : 'Empty')
        b.setAttribute('aria-label', b.title)
        b.append(
          art(part?.kind ?? (key === 'sight' ? 'optic' : key === 'rune' ? 'ember-rune' : key), 'hideout-emblem'),
          element('small', '', key === 'magazine' ? 'Mag' : key),
        )
        if (part) b.dataset.rarity = part.rarity.toLowerCase()
        bar.append(b)
      }
      const board = choice('parts-board', '', undefined, () => this.partsBoard({ base, socket: current, selected: preview?.id }))
      board.className='open-board'
      board.setAttribute('aria-label','Parts board · '+ITEMS[base.kind].label)
      board.append(art('forge','hideout-emblem'),element('small','','Board'))
      bar.append(board)
      controls.append(bar)
      const compatible = sorted.filter(
        (item) =>
          slots.some((slot) => slot === ITEMS[item.kind].slot) &&
          (!mounted.has(item.id) || slots.some((slot) => idAt(slot) === item.id)),
      )
      pool = compatible.filter((i) => !current || ITEMS[i.kind].slot === current)
      filter = current ?? 'Compatible'
      if (wearable) {
        stage.classList.add('body-only')
        body(next)
      } else
        model(
          next,
          base,
          preview ? 'Preview' : candidate && candidate !== old ? 'Original' : 'Fitted',
          preview && current,
        )
      const specialist = specialistFit(items, next, game.state.hero.skills)
      const chosen = candidate ?? old
      if (chosen) {
        describe(chosen)
        const arm = wearable ? undefined : weapons[base.kind]
        const fixed = arm && intrinsicFor(arm)
        const need = fitCost(chosen),
          held = game.state.workshop.couplings
        if (preview && current === 'guard') {
          report.classList.add('guard-trial')
          totals.append(element('strong', 'guard-change', guardPreview(game, base, next)))
        }
        if (!game.buildInfo('forge').completed) hint('Build the Forge to fit parts.')
        else if (chosen.id === game.gripRepair?.wrap.id)
          hint('Return to the Forge for a one-time free fitting on your equipped katana.')
        else if (chosen !== old && held < need)
          hint('Find fitting kits in caches or defeat Wardens.')
        else if (current === 'rune' && fixed)
          hint('Fixed ' + fixed + ' · the rune adds fitting damage only.')
        else if (current === 'rune' && arm && arm !== 'katana')
          hint('Use standard ammo for the rune’s element. Fitting damage always applies.')
        else if (current === 'sight' && arm && !WEAPON_SPECS[arm].spread)
          hint('Already precise · spread stays at zero. Other fitting bonuses apply.')
        else if (chosen === old && current === 'muzzle' && base.kind === 'shotgun')
          hint(cuts[base.choke ?? 'echo'].note)
        else if (preview && (current === 'sight' || current === 'magazine' || current === 'barrel')) {
          if (!old) hint('Tap ' + fitAction(chosen.kind) + ' to install.')
        } else if (current !== 'guard' || !preview) hint(ITEM_GUIDE[chosen.kind])
        const slot = current!
        const apply = (part?: string) => {
          const firstWrap = !!part && slot === 'wrap' && looseWrap(game.state)?.id === part
          const ok = slot === 'rune' ? game.socketRune(base.id, part) : game.attachMod(base.id, slot, part)
          if (ok) {
            // Keep the result on screen. Leaving and returning through the
            // main door still offers any uncompleted inventory lessons.
            if (firstWrap && game.state.workshop.calibrated) this.coached = false
            const now = game.state.inventory.items.find((item) => item.id === base.id)
            this.fitted = part && now ? { before: base, after: fitting(now), key: slot } : undefined
            this.fittingSound?.(slot, !!part && !wearable)
            this.selectedItem = part ?? ''
            this.original = false
          }
          return ok
        }
        if (old && chosen !== old) hint((preview ? 'Replaces ' : 'Showing ') + ITEMS[old.kind].label + ' · ' + old.rarity + ' · Lv ' + old.level
          + (base.patterns?.[current as keyof typeof base.patterns] ? ' · Resets tuning' : ''))
        if (chosen === old) {
          if (current === 'muzzle' && base.kind === 'shotgun') {
            const die = this.pick(
              'Shotgun · Muzzle pattern',
              dies.map((id, index) => {
                const pattern = fan(WEAPON_SPECS.shotgun.pellets, id)
                const stats = weaponBonuses(items, { ...base, choke: id })
                const locked = game.state.paths.dies < index
                const spread = WEAPON_SPECS.shotgun.spread * pattern.width * stats.precision
                return {
                  id,
                  icon: 'shotgun',
                  label: cuts[id].name,
                  locked,
                  pattern: { count: pattern.count, spread },
                  detail:
                    cuts[id].note +
                    ' · ' +
                    pattern.count +
                    ' × ' +
                    (WEAPON_SPECS.shotgun.damage * stats.damage * pattern.hit).toFixed(1) +
                    ' dmg · ' +
                    (60 / cadenceTicks(WEAPON_SPECS.shotgun.cadence, stats.speed)).toFixed(2) +
                    '/s · ' +
                    ((spread * 360) / Math.PI).toFixed(1) +
                    '°' +
                    (locked ? ' · Finish ' + index + (index === 1 ? ' side trail' : ' side trails') : ''),
                }
              }),
            )
            die.value = base.choke ?? 'echo'
            die.refresh()
            die.replaceChildren(
              element('span', '', base.choke === 'crown' ? 'Crown' : base.choke === 'needle' ? 'Needle' : 'Tune'),
            )
            die.onchange = () => {
              if (game.setChoke(base.id, die.value as Die)) {
                const now = game.state.inventory.items.find((i) => i.id === base.id)!
                this.fitted = { before: base, after: fitting(now), key: 'muzzle' }
                this.fittingSound?.('muzzle', true)
              }
              this.render()
            }
            actions.append(die)
          }
          const info = current && recipe(base.kind, current)
          if (info) {
            const enabled = base.patterns?.[info.slot]
            const locked = game.state.paths.dies < info.required
            const alternative = { ...base, patterns: { ...base.patterns, [info.slot]: enabled ? undefined : true } }
            const stat = weaponBonuses(items, alternative)
            const spec = WEAPON_SPECS[weapons[base.kind]]
            const detail =
              info.slot === 'magazine'
                ? ' · ' + (spec.magazine + stat.magazine) + ' rounds'
                : info.slot === 'barrel'
                  ? ' · ' + (60 / cadenceTicks(spec.cadence, stat.speed)).toFixed(2) + '/s'
                  : ''
            hint(
              info.name +
                (enabled ? ' · Active' : '') +
                ' · ' +
                info.note +
                (locked
                  ? ' Complete ' + info.required + ' trails (' + game.state.paths.dies + '/' + info.required + ').'
                  : ''),
            )
            actions.append(
              this.action(
                'tune-' + info.slot,
                (enabled ? 'Restore original' : info.name) + detail,
                () => {
                  if (!game.tunePart(base.id, info.slot)) return false
                  const now = game.state.inventory.items.find((i) => i.id === base.id)!
                  this.fitted = { before: base, after: fitting(now), key: info.slot }
                  this.fittingSound?.(info.slot, true)
                  return true
                },
                locked,
              ),
            )
          }
          actions.append(this.action('detach', 'Remove', () => apply()))
        } else {
          const fit = this.action(
            'bind',
            fitAction(chosen.kind),
            () => apply(chosen.id),
            this.original || !game.buildInfo('forge').completed || held < need,
          )
          fit.append(element('small', 'fit-price', fitPrice(need, held)))
          actions.append(
            choice('original', this.original ? 'Preview' : 'Original', undefined, () => {
              this.original = !this.original
              this.render()
            }),
            fit,
          )
        }
      } else {
        line.append(element('strong', '', ITEMS[base.kind].label))
        hint(
          !game.buildInfo('forge').completed
            ? 'Build the Forge to fit parts.'
            : pool.length
              ? 'Tap a part to try it, or drag it to its socket.'
              : 'Open Board to find compatible parts and track missing supplies.',
        )
      }
      if (specialist?.active) hint((preview ? 'Preview · ' : '') + specialist.maker + ' specialist · Central criticals hit the head.')
      else if (specialist && preview && specialistFit(items, base, game.state.hero.skills)?.active)
        hint('Preview · Breaks the set and disables Specialist.')
      else if (specialist && !chosen) hint('Specialist · Open Board for the matching set and skills.')
    } else if (guns) {
      pool = armory
      filter = 'Weapons'
      const gun =
        selected && pool.includes(selected) ? selected : (find(equipped.ranged) ?? find(equipped.melee) ?? pool[0])
      if (!gun) return section('Weapons', 'Recover the katana or craft a weapon at the Forge.', 'katana')
      const slot = ITEMS[gun.kind].slot as EquipmentSlot
      const current = find(equipped[slot])
      model(gun, current ?? gun, current === gun ? 'Equipped' : 'Preview')
      describe(gun)
      if (current && current !== gun) compare(gun)
      else {
        hint(ITEM_GUIDE[gun.kind])
        if (!current) actions.append(this.equipButton(gun))
        else if (slot === 'ranged') actions.append(this.action('stow-ranged', 'Stow', () => game.stowRanged()))
      }
      if (this.tabs().includes('mods')) actions.append(choice('modify', 'Mods', undefined, () => this.targetFor(gun)))
      controls.append(this.ammunition(gun))
      for (const key of ['harness', 'mirror'] as const) {
        const harness = key === 'harness'
        if (harness ? !game.state.hero.skills.includes('harness') : game.state.paths.mirror !== 3) continue
        const title = harness ? 'Reserve' : 'Mirror'
        const other = harness ? find(inventory.holsters?.mirror)?.kind : game.state.reserveWeapon
        const available = (kind: ItemKind) =>
          ITEMS[kind].slot === 'ranged' && kind !== find(equipped.ranged)?.kind && kind !== other
        const options = harness ? game.state.blueprints.filter(available) : []
        const selectedId = inventory.holsters?.[key]
        const reserve = this.pick(title + ' holster', [
          { id: '', label: title + ' · Empty', detail: 'Keep a free slot for a weapon card.' },
          ...armory
            .filter((i) => available(i.kind))
            .map((i) => {
              const parts = Object.values(i.mods)
                .map(find)
                .concat(find(i.runeId))
                .flatMap((p) => (p ? [ITEMS[p.kind].label] : []))
              const ammo = this.activeAmmo(i.id)
              const intrinsic = intrinsicFor(weapons[i.kind])
              return {
                id: 'gun:' + i.id,
                icon: i.kind,
                label: title + ' · ' + ITEMS[i.kind].label,
                detail: [
                  i.rarity + ' · Lv ' + i.level + ' · #' + (items.indexOf(i) + 1),
                  ...parts,
                  i.choke ? cuts[i.choke].name : '',
                  ...patterns.filter((p) => i.patterns?.[p.slot]).map((p) => p.name),
                  i.socket != null ? gemLabel(i.socket, true, i.kind === 'katana') : '',
                  i.second != null ? gemLabel(i.second, true, i.kind === 'katana') : '',
                  intrinsic ? 'Fixed ' + intrinsic : isArchery(i.kind) ? arrowName(i.kind,ammo) : AMMUNITION[ammo].label,
                ]
                  .filter(Boolean)
                  .join(' · '),
              }
            }),
          ...options.map((k) => ({
            id: k,
            icon: k,
            label: title + ' · ' + ITEMS[k].label,
            detail: 'Blueprint · No upgrades or parts',
          })),
        ])
        reserve.value = selectedId ? 'gun:' + selectedId : harness ? (game.state.reserveWeapon ?? '') : ''
        reserve.refresh()
        const kind = find(selectedId)?.kind ?? (harness ? game.state.reserveWeapon : undefined)
        const short: Partial<Record<ItemKind, string>> = {
          smg: 'SMG',
          rifle: 'Rifle',
          machinegun: 'MG',
          launcher: 'Rocket',
          sun: 'Solar',
          storm: 'Storm',
          prism: 'Prism',
        }
        const caption = reserve.lastElementChild!
        caption.replaceChildren(
          element('small', '', title),
          element('strong', '', kind ? (short[kind] ?? ITEMS[kind].label) : 'Empty'),
        )
        reserve.classList.add('holster-picker')
        reserve.onchange = () => {
          if (reserve.value.startsWith('gun:')) game.holster(key, reserve.value.slice(4))
          else if (harness) game.reserve(options.find((k) => k === reserve.value))
          else game.holster(key)
          this.render()
        }
        controls.append(reserve)
      }
    } else {
      stage.classList.add('gear-body')
      for (const slot of keys(EQUIPMENT_LABELS)) {
        const old = find(equipped[slot])
        const b = choice('slot-' + slot, '', this.focusSlot === slot, () =>
          this.focusSlot === slot ? this.browse() : this.browse(slot, old?.id),
        )
        b.dataset.equip = slot
        b.className = 'gear-holder'
        const trial = selected && ITEMS[selected.kind].slot === slot && !active.has(selected.id) ? selected : undefined
        const shown = trial ?? old
        if (trial) b.dataset.preview = 'true'
        if (shown) b.dataset.rarity = shown.rarity.toLowerCase()
        b.append(
          art(shown?.kind ?? (slot === 'melee' ? 'katana' : slot === 'ranged' ? 'pistol' : slot), 'hideout-emblem'),
          element('small', '', EQUIPMENT_LABELS[slot]),
        )
        b.title =
          EQUIPMENT_LABELS[slot] +
          ' · ' +
          (shown ? ITEMS[shown.kind].label + (trial ? ' · Preview' : ' · Equipped') : 'Empty')
        b.setAttribute('aria-label', b.title)
        stage.append(b)
      }
      body(
        selected && isWearSlot(ITEMS[selected.kind].slot) && !active.has(selected.id) ? selected : undefined,
        selected && weapons[selected.kind] ? selected : undefined,
      )
      if (this.focusSlot) {
        filter = EQUIPMENT_LABELS[this.focusSlot as EquipmentSlot]
        pool = sorted.filter((i) => ITEMS[i.kind].slot === this.focusSlot)
      }
      if (selected) {
        describe(selected)
        const slot = ITEMS[selected.kind].slot
        if (equipmentSlot(slot)) {
          const old = find(equipped[slot])
          if (old !== selected && (old || isWearSlot(slot))) compare(selected)
          else if (!old) {
            hint('Empty slot')
            actions.append(this.equipButton(selected))
          } else if (isWearSlot(slot))
            actions.append(this.action('unequip', 'Remove', () => game.unequipBody(selected.id)))
          else if (slot === 'ranged') actions.append(this.action('stow-ranged', 'Stow', () => game.stowRanged()))
          if (!isWearSlot(slot) && (!old || old === selected)) {
            totals.replaceChildren()
            for (const stat of weaponStats(items, selected, old ?? selected)) addValue(stat)
          }
          if (this.tabs().includes('mods')) actions.append(choice('modify', 'Mods', undefined, () => this.targetFor(selected)))
        } else {
          const compatible = sorted.filter((base) =>
            slot === 'rune' ? equipmentSlot(ITEMS[base.kind].slot) : ITEMS[base.kind].mods?.includes(slot),
          )
          const parent = compatible.find((i) => i.runeId === selected.id || Object.values(i.mods).includes(selected.id))
          const target = parent ?? compatible.find((i) => active.has(i.id)) ?? compatible[0]
          hint(parent ? 'On ' + ITEMS[parent.kind].label : ITEM_GUIDE[selected.kind])
          if (target && this.tabs().includes('mods'))
            actions.append(
              choice('try-mod', 'Try on', undefined, () => {
                this.activeTab = 'mods'
                this.modTarget = target.id
                this.socket = slot
                this.browse('', selected.id)
              }),
            )
        }
      } else {
        line.append(element('strong', '', this.focusSlot ? filter : 'Gear & Inventory'))
        hint(
          !pool.length
            ? 'No items here yet. Tap the slot again for all items.'
            : looseWrap(game.state)
              ? 'Open Mods → Katana → Wrap. Preview the grip and tap Fit.'
              : 'Tap a slot to filter. Drag an item onto its slot or tap to compare.',
        )
      }
    }
    const display = orderBag(pool, this.bagOrder, items, active, mounted)
    const pages = Math.max(1, Math.ceil(display.length / 10))
    if (this.revealSelected && selected) this.inventoryPage = Math.max(0, Math.floor(display.indexOf(selected) / 10))
    this.revealSelected = false
    this.inventoryPage = Math.min(this.inventoryPage, pages - 1)
    const bag = element('div', 'gear-bag')
    const rail = element('div', 'gear-rail')
    const reset = choice(
      'all-slots',
      filter + ' · ' + pool.length + (this.focusSlot || this.socket ? ' ×' : ''),
      undefined,
      () => {
        this.socket = ''
        this.browse()
      },
    )
    const orders: Record<BagOrder, [string, string]> = {
      Rarity: ['ember-rune', 'Highest rarity first'],
      Level: ['forge', 'Highest level first'],
      Newest: ['gift', 'Last acquired first'],
      'In use': ['katana', 'Equipped, then fitted'],
      Set: ['armor', 'Group gear by family'],
      Locked: ['stash', 'Protected items first'],
    }
    const sort = this.pick('Sort inventory', BAG_ORDERS.map(id => ({
      id, label: id, icon: orders[id][0], detail: orders[id][1],
    })))
    sort.dataset.campAction = 'bag-sort'
    sort.className = 'bag-sort'
    sort.value = this.bagOrder
    sort.refresh()
    sort.onchange = () => {
      const order = BAG_ORDERS.find(id => id === sort.value)
      if (!order || order === this.bagOrder) return
      this.bagOrder = order
      this.revealSelected = true
      this.inventoryPage = 0
      this.render()
    }
    sort.title = 'Sort inventory · ' + orders[this.bagOrder][1]
    reset.title = reset.textContent ?? ''
    rail.append(reset, sort)
    if (pages > 1) {
      for (const [label, d] of [
        ['‹', -1],
        ['›', 1],
      ] as const) {
        const b = choice('bag-' + d, label, undefined, () => {
          this.inventoryPage += d
          this.render()
        })
        b.setAttribute('aria-label', d < 0 ? 'Previous items' : 'Next items')
        b.disabled = this.inventoryPage + d < 0 || this.inventoryPage + d >= pages
        if (d > 0) rail.append(element('span', '', this.inventoryPage + 1 + ' / ' + pages))
        rail.append(b)
      }
    }
    const grid = element('div', 'gear-cells')
    for (let i = 0; i < 10; i++) {
      const item = display[10 * this.inventoryPage + i]
      if (!item) {
        grid.append(element('div', 'empty-bay'))
        continue
      }
      const b = choice('item-' + item.id, '', selected === item, () => {
        if (modding) {
          this.socket = ITEMS[item.kind].slot
          this.inventoryPage = 0
        }
        // A slot already selects its equipped weapon. Tapping the corresponding
        // bag tile keeps it in Liv's hands until the player clears the filter.
        const inspectWeapon = !modding && !guns && !!weapons[item.kind]
        this.selectedItem = selected === item && !inspectWeapon ? '' : item.id
        this.original = false
        this.message = ''
        this.render()
      })
      b.dataset.item = item.id
      b.dataset.rarity = item.rarity.toLowerCase()
      b.title = ITEMS[item.kind].label + ' · ' + item.rarity + ' · Lv ' + item.level
      const set = itemSet(item)
      if (set) b.title += ' · ' + set
      if (item.protected) b.title += ' · Locked'
      if (active.has(item.id)) b.title += ' · Equipped'
      else if (mounted.has(item.id)) b.title += ' · Fitted'
      b.setAttribute('aria-label', b.title)
      b.append(art(item.kind, 'hideout-emblem'), element('b', '', 'L' + item.level))
      if (item.protected) b.append(element('span', 'bag-lock'))
      if (this.bagOrder === 'Set' && set) {
        const tag = element('span', 'bag-set', set)
        tag.style.color = SETS[set].tint
        b.append(tag)
      }
      if (active.has(item.id) || mounted.has(item.id)) b.append(element('i', '', '✓'))
      this.drag(b, item)
      grid.append(b)
    }
    if (selected && game.buildInfo('forge').completed)
      actions.append(choice('bench-selected', modding ? 'Bench' : 'Workbench →', undefined, () => this.go?.('forge', 'improve', selected.id)))
    report.append(line, actions, totals)
    bag.append(rail, grid)
    page.append(stage, controls, report, bag)
    return page
  }
  private ammunition(gun: InventoryItem) {
    if (ITEMS[gun.kind].slot !== 'ranged') return element('span', '', 'Melee · two-handed')
    if (!carried(this.progression.state.inventory).has(gun.id)) return element('span', '', 'Equip to select ammunition')
    const fixed = intrinsicFor(weapons[gun.kind])
    if (fixed) return element('span', '', 'Fixed ' + fixed)
    const selected = this.activeAmmo(gun.id)
    const select = this.pick(
      gun.kind === 'longbow' ? 'Arrowheads' : gun.kind === 'crossbow' ? 'Bolt heads' : 'Ammunition',
      keys(AMMUNITION)
        .filter((id) => id === 'standard' || this.progression.state.workshop.ammo.includes(id))
        .map((id) => ({ id, label: isArchery(gun.kind) ? arrowName(gun.kind,id) : AMMUNITION[id].label, icon: 'ammo-' + id, detail: AMMUNITION[id].description })),
    )
    select.id = 'hideout-ammo-select'
    select.value = selected
    select.refresh()
    select.onchange = () => {
      if (isAmmo(select.value)) this.selectAmmo(gun.id, select.value)
    }
    return select
  }

  /** Which shelf of the bench is open, and what was last done there. */
  private shelf: BenchView = 'all'
  private made?: Made
  private renderInventory() {
    if (!this.progression.buildInfo('forge').completed)
      return section(
        'Workbench',
        'Build the Forge. Then gear can be raised here, and three alike melded into one.',
        'forge',
      )
    const again = (change: () => void) => {
      change()
      this.message = ''
      this.render()
    }
    const page = renderBench({
      game: this.progression,
      selected: this.selectedItem,
      view: this.shelf,
      page: this.inventoryPage,
      made: this.made,
      look: (id) => again(() => (this.selectedItem = id)),
      show: (view) =>
        again(() => {
          this.shelf = view
          this.inventoryPage = 0
        }),
      turn: (to) => again(() => (this.inventoryPage = to)),
      did: (made) => {
        this.made = made
        this.selectedItem = made.id
        this.struck?.(made.how)
      },
      action: (...given) => this.action(...given),
      icon: (key, style) => art(key, style),
      fit: (item) => {
        if (this.station !== 'stash') this.go?.('stash', 'mods')
        if (this.station === 'stash') this.targetFor(item)
      },
      stats: (item, before) => {
        const { items } = this.progression.state.inventory
        const now = weaponStats(items, before, before)
        return weaponStats(items, item, before).map((row, i) => ({
          label: row.label,
          from: now[i]!.value,
          to: row.value,
          change: row.change,
        }))
      },
    })
    this.made = undefined
    return page
  }

  private drag(button: HTMLButtonElement, item: InventoryItem) {
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      const { clientX, clientY, pointerId } = event
      const gesture = new AbortController()
      const options = { signal: gesture.signal }
      let ghost: HTMLElement | undefined
      const cleanup = () => {
        gesture.abort()
        ghost?.remove()
      }
      button.setPointerCapture?.(pointerId)
      button.addEventListener(
        'pointermove',
        (ev) => {
          if (ev.pointerId !== pointerId || Math.hypot(ev.clientX - clientX, ev.clientY - clientY) < 8) return
          if (!ghost) {
            ghost = element('div', 'drag-icon')
            ghost.innerHTML = lootIcon(item.kind)
            document.body.append(ghost)
          }
          ghost.style.transform = 'translate(' + ev.clientX + 'px,' + ev.clientY + 'px) translate(-50%,-50%)'
          const bounds = this.root.getBoundingClientRect()
          if (ev.clientY < bounds.top + 54) this.root.scrollTop -= 14
          if (ev.clientY > bounds.bottom - 54) this.root.scrollTop += 14
        },
        options,
      )
      button.addEventListener(
        'pointerup',
        (ev) => {
          if (ev.pointerId !== pointerId) return
          cleanup()
          if (!ghost) return
          const destination = document
            .elementFromPoint(ev.clientX, ev.clientY)
            ?.closest<HTMLElement>('[data-equip],[data-item]')
          if (!destination || !this.root.contains(destination) || destination.closest('.gear-cells')) return
          const slot = ITEMS[item.kind].slot
          const base =
            destination.dataset.item ??
            this.progression.state.inventory.equipped[destination.dataset.equip as keyof typeof EQUIPMENT_LABELS]
          const before = this.progression.state
          const ok =
            slot === destination.dataset.equip
              ? this.progression.equip(item.id)
              : this.station === 'stash' &&
                (!destination.dataset.socket || destination.dataset.socket === slot) &&
                base &&
                (slot === 'rune'
                  ? this.progression.socketRune(base, item.id)
                  : !equipmentSlot(slot) && this.progression.attachMod(base, slot, item.id))
          if (ok) {
            this.selectedItem = item.id
            if (!equipmentSlot(slot) && base) {
              const old = before.inventory.items.find(i => i.id === base)
              const now = this.progression.state.inventory.items.find(i => i.id === base)
              const animate = !!old && !!now && !isWearSlot(ITEMS[old.kind].slot)
              if (animate) this.fitted = { before: old, after: fitting(now), key: slot }
              this.fittingSound?.(slot, animate)
              this.activeTab = 'mods'
              this.original = false
              this.modTarget = base
              this.socket = slot
            }
            this.onChange?.(before)
          }
          this.message = ok ? 'The equipment is updated.' : 'The object does not fit here.'
          this.render()
        },
        options,
      )
      button.addEventListener('lostpointercapture', cleanup, options)
      button.addEventListener('pointercancel', cleanup, options)
    })
  }

  private mountedIds() {
    const ids = new Set<string>()
    for (const item of this.progression.state.inventory.items) {
      if (item.runeId) ids.add(item.runeId)
      for (const modId of Object.values(item.mods)) ids.add(modId)
    }
    return ids
  }

  private pick(
    label: string,
    choices: {
      id: string
      label: string
      icon?: string
      detail?: string
      locked?: boolean
      pattern?: { count: number; spread: number }
    }[],
  ) {
    const trigger = element('button', 'hideout-select gear-picker')
    trigger.type = 'button'
    trigger.value = choices[0]?.id ?? ''
    trigger.setAttribute('aria-haspopup', 'dialog')
    const icon = (id: string) => this.progression.state.inventory.items.find((i) => i.id === id)?.kind ?? 'gift'
    function refresh() {
      const active = choices.find((c) => c.id === trigger.value)
      trigger.replaceChildren(
        art(active?.icon ?? icon(trigger.value), 'hideout-emblem'),
        element('span', '', active?.label ?? label),
      )
      trigger.setAttribute('aria-label', label + ' · ' + (active?.label ?? ''))
    }
    refresh()
    trigger.onclick = () => {
      const dialog = element('dialog', 'gear-dialog')
      dialog.setAttribute('aria-label', label)
      const close = element('button', '', 'Close')
      close.onclick = () => dialog.close()
      dialog.append(element('h3', '', label))
      for (const option of choices) {
        const button = choice('pick-' + option.id, option.label, trigger.value === option.id, () => {
          trigger.value = option.id
          refresh()
          dialog.close()
          trigger.dispatchEvent(new Event('change'))
        })
        if (option.pattern) {
          dialog.classList.add('die-selection')
          const { count, spread } = option.pattern
          const diagram = element('span', 'die-pattern')
          diagram.setAttribute('aria-hidden', 'true')
          for (let n = 0; n < count; n++) {
            const spoke = element('i')
            spoke.style.transform = 'rotate(' + (n / (count - 1) - 0.5) * 2 * spread + 'rad)'
            diagram.append(spoke)
          }
          button.prepend(diagram)
          button.disabled = !!option.locked
        } else button.prepend(art(option.icon ?? icon(option.id), 'hideout-emblem'))
        if (option.detail) button.append(element('small', '', option.detail))
        dialog.append(button)
      }
      dialog.append(close)
      dialog.onclose = () => dialog.remove()
      document.body.append(dialog)
      dialog.showModal()
    }
    return Object.assign(trigger, { refresh })
  }

  private renderPets() {
    return renderHatchery({
      game: this.progression,
      focus: this.companion,
      look: (id) => {
        this.companion = id
        this.render()
      },
      action: (...given) => this.action(...given),
      priced: (button, price) => this.priced(button, price),
      pick: (label, choices) => this.pick(label, choices),
      icon: (key, style) => art(key, style),
    })
  }
}
