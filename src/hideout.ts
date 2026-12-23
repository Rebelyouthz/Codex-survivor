import { upgradeCost } from './threat.ts'
import { COUPLING_COST } from './spoils.ts'
import {
  consignment,
  shipment,
  phases,
  lesson,
  lessons,
  materials,
  specialPrice,
  ammoPaths,
  itinerary,
  pattern,
  tuneGate,
} from './workshop.ts'
import { runSpeed } from './handling.ts'
import { needsGuide, steps } from './coach.ts'
import {
  firmware,
  cyberStats,
  linked,
  links,
  maxRank,
  readout,
  serial,
  signal,
  surgery,
  type CircuitRanks,
} from './clinic.ts'
import {
  artifactGate,
  artifactPlaces,
  artifacts,
  attuned,
  familyOf,
  placesAt,
  attunement,
  describeArtifact,
  grades,
  gradeOf,
  inscriptions,
  supplyRoute,
  utcDay,
} from './coffer.ts'
import { FEATS } from './feats.ts'
import { relicPower, relicPowers, temperOf } from './reliquary.ts'
import { bonuses, gearGuide, isWearSlot, outfit, outfitStats, setNotes, stitches, type Outfit } from './outfit.ts'
import { GEAR, weapons, weaponBonuses } from './equipment.ts'
import { BONDS, deckCard, FIELD_CARDS, STARTER_CARDS, WEAPON_SPECS } from './combat.ts'
import { sealedShelf } from './deeds.ts'
import { letters, nextLetter } from './letters.ts'
import { openTree } from './constellation.ts'
import { CIRCUITS, tuneCosts } from './talents.ts'
import { lootIcon } from './rewards.ts'
import {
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
  VAULT_CARDS,
  TRAINABLE,
  STARTER_IDS,
  type VaultEntry,
  VAULT_COST,
  cardCost,
  modCost,
} from './progression.ts'
import type { Progression, ProgressionState } from './progression.ts'
import type { AmmoId } from './combat.ts'

const TAB_LABELS = {
  build: 'Unlocks',
  arsenal: 'Equip',
  guns: 'Weapons',
  mods: 'Mods',
  improve: 'Upgrade & Merge',
  market: 'Materials',
  supply: 'Gear',
  surgery: 'Ripperdoc',
  skills: 'Skill Tree',
  forge: 'Recipes',
  character: 'Attributes',
  pets: 'Companions',
  coffer: 'Coffer',
  vault: 'Card Vault',
  etch: 'Star lens',
  journal: 'Quests',
  circuits: 'Power Mods',
}

type Tab = keyof typeof TAB_LABELS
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
  observatory: 'Etch permanent card levels and mods under the star lens.',
  hatchery: 'Hatch eggs and raise your companions.',
  ripperdoc: 'Outfit Liv with technology for harder expeditions.',
}

const ATTRIBUTE_LABELS = {
  strength: 'Strength',
  agility: 'Agility',
  acceleration: 'First step',
  braking: 'Braking',
  steering: 'Turn response',
  strafe: 'Strafe',
  retreat: 'Backpedal',
  vitality: 'Endurance',
  precision: 'Precision',
  reach: 'Range',
  resonance: 'Resonance',
  haste: 'Haste',
  grit: 'Grit',
  luck: 'Fortune',
  evasion: 'Evasion',
  area: 'Area',
  affliction: 'Affliction',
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
  guns: 'pistol',
  mods: 'optic',
  improve: 'edge',
  market: 'weave',
  supply: 'armor',
  surgery: 'core',
  skills: 'skill',
  forge: 'forge',
  character: 'attribute',
  pets: 'mossling',
  coffer: 'ward-key',
  vault: 'gift',
  etch: 'observatory',
  journal: 'questboard',
  circuits: 'meteor',
}
const MISSION_ART: Record<keyof typeof contracts, string> = {
  timebreak: 'slip',
  streak: 'crescendo',
  mastery: 'skill',
  echoes: 'fragments',
  passage: 'nova',
  apprentice: 'sun',
  tuning: 'optic',
  archive: 'fragments',
  hearth: 'hearth',
  rescue: 'rift',
  cache: 'stone',
  hunt: 'sparkwing',
  merchant: 'shop',
  forge: 'forge',
  survey: 'goldOre',
  timber: 'wood',
  deadeye: 'pistol',
  questboard: 'questboard',
  home: 'home',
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
const ITEM_GUIDE: Record<ItemKind, string> = {
  katana: 'Melee · quick sweeps',
  pistol: 'Fast single shots',
  smg: 'Rapid bursts · electric special',
  shotgun: 'Wide spread at close range',
  machinegun: 'High rate of fire · spiral of flame',
  rifle: 'High damage at range',
  launcher: 'Area damage',
  prism: 'piercing light ray',
  frost: 'Three splitting ice shards',
  sun: 'A returning disc',
  storm: 'Lightning arcs between targets',
  ...(Object.fromEntries(keys(stitches).map((kind) => [kind, gearGuide(kind)])) as Record<
    keyof typeof stitches,
    string
  >),
  'ember-rune': 'Fire on weapons · +12 HP on chest gear or +3 HP on accessories and clothing',
  'frost-rune': 'Ice on weapons · +12 HP on chest gear or +3 HP on accessories and clothing',
  optic: 'Tighter spread',
  magazine: '+' + GEAR.magazine + ' rounds per magazine',
  barrel: '+' + Math.round(GEAR.edge * 100) + '% damage',
  muzzle: '+' + Math.round((GEAR.speed - 1) * 100) + '% speed',
  edge: '+' + Math.round(GEAR.edge * 100) + '% damage',
  guard: '+' + GEAR.guard + ' HP',
  sheath: '+16% longer dash',
  wrap: '+' + Math.round((GEAR.speed - 1) * 100) + '% speed',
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
  standard: { label: 'Standard', description: "Standard rounds with the weapon's base properties." },
  hollow: { label: 'Hollow Point', description: 'Higher damage to easily protected targets.' },
  dumdum: { label: 'Dumdum', description: 'More stagger against unarmored targets, less effective against armor.' },
  armor: { label: 'Armor-Piercing', description: 'Pierces targets and bypasses heavy armor.' },
  ice: { label: 'Ice', description: 'Slows targets on hit.' },
  fire: { label: 'Fire', description: 'Ignites targets on hit.' },
  poison: { label: 'Poison', description: 'Deals damage over time.' },
  electric: { label: 'Electric', description: 'Charges hits with electricity.' },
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
type Pet = Progression['state']['pets'][number]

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

function row(title: string, description: string, icon: string, state = 'ready') {
  const view = element('article', 'hideout-item')
  view.dataset.state = state
  const text = element('div', 'hideout-text')
  text.append(element('strong', '', title))
  if (description) text.append(element('span', 'hideout-detail', description))
  const actions = element('div', 'hideout-actions')
  view.append(art(icon), text, actions)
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

type StatRow = { label: string; value: string; delta: string; change: number }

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
 * parts changed compared with the bare weapon: more is a gain, less a loss.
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
    const amount = percent ? Math.round((value / base - 1) * 100) : change
    const delta = (change > 0 ? '+' : '−') + (percent ? Math.abs(amount) + '%' : number(Math.abs(change)))
    return { label, value: show(value), delta, change }
  }
  const pellets = spec.pellets > 1 ? spec.pellets + ' × ' : ''
  const rows = [
    row('Damage', spec.damage * now.damage, previous.damage * bare.damage, (v) => pellets + number(v)),
    row(
      item.kind === 'katana' ? 'Swings' : 'Fire rate',
      now.speed / spec.cadence,
      bare.speed / previous.cadence,
      (v) => number(v) + ' /s',
      true,
    ),
  ]
  if (spec.magazine) {
    rows.push(row('Capacity', spec.magazine + now.magazine, previous.magazine + bare.magazine, (v) => number(v, 0)))
    rows.push(row('Accuracy', 100 / now.precision, 100 / bare.precision, (v) => number(v, 0) + '%', true))
  } else {
    const guard = item.mods.guard ? GEAR.guard : 0
    rows.push(row('Armor', guard, baseline.mods.guard ? GEAR.guard : 0, (v) => (v ? '+' + v + ' HP' : '–')))
  }
  return rows
}

export class HideoutPanel {
  private implant: keyof typeof IMPLANTS = 'infrared-optics'
  survey?: () => HTMLElement | undefined
  /** Opens the machine with three wheels. */
  reliquary?: () => void
  fitBody?: (canvas: HTMLCanvasElement, worn: Outfit, ranks?: CircuitRanks) => void
  inspect?: (canvas: HTMLCanvasElement, item: InventoryItem, rune?: string) => void
  letter?: (index: number) => void
  describe?: (text?: string) => void
  /** Where the camp sends Liv once a house has shown what it does. */
  next?: () => { chapter: string; title: string }
  private coached = false
  private readonly seen = new Set<string>()
  private shown = ''
  resetLoadout() {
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
  private station: Building = 'hearth'
  private activeTab: Tab = 'build'
  private message = ''
  private selectedItem = ''
  private inventoryPage = 0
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

  visit(station: Building) {
    if (!this.progression.buildInfo(station).completed) return
    this.coached = needsGuide(this.progression.state, station)
    const first = this.progression.visitStation(station)
    if (this.coached) this.progression.remember('guide-' + station)
    this.seen.clear()
    this.shown = ''
    this.station = station
    this.focusSlot = this.socket = this.modTarget = ''
    this.original = false
    this.selectedItem = ''
    this.inventoryPage = 0
    this.original = false
    this.category = station === 'forge' && !this.progression.state.workshop.calibrated ? 'parts' : 'weapons'
    const lesson =
      station === 'stash' &&
      this.progression.buildInfo('forge').completed &&
      !this.progression.state.workshop.calibrated &&
      this.progression.state.inventory.items.some((i) => i.kind === 'wrap')
    if (lesson) {
      this.activeTab = 'mods'
      this.socket = 'wrap'
      this.modTarget = this.progression.state.inventory.items.find((i) => i.kind === 'katana')?.id ?? ''
    }
    this.select(
      station === 'home' ? 'character' : lesson ? 'mods' : this.tabs()[0],
      first && !this.coached ? BUILDING_DESCRIPTION[station] : '',
    )
  }

  /**
   * Each house keeps its own work: the fire holds the camp plan and the journal,
   * Liv trains in the cabin. The forge makes gear and the armory fits it.
   * The fire mirrors the Weave once Liv's cabin stands.
   */
  private tabs(): Tab[] {
    const tabs: Record<Building, Tab[]> = {
      hearth: ['journal', 'build', 'coffer'],
      questboard: ['vault', 'circuits', 'coffer'],
      observatory: ['etch'],
      home: ['skills', 'character'],
      hatchery: ['pets'],
      forge: ['forge', 'improve'],
      shop: ['market', 'supply', 'surgery'],
      stash: ['arsenal', 'guns', 'mods'],
      ripperdoc: ['character'],
    }
    return tabs[this.station]
  }

  select(tab: Tab, message = '') {
    if (!this.tabs().includes(tab) || !this.progression.buildInfo(this.station).completed) return
    if (this.activeTab !== tab) {
      this.focusSlot = this.socket = this.selectedItem = ''
      this.inventoryPage = 0
      this.original = false
    }
    this.activeTab = tab
    this.root.scrollTop = 0
    this.message = message
    this.render()
  }

  activeAmmo(): SelectableAmmo {
    const id = this.progression.state.inventory.equipped.ranged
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
    this.message = `${AMMUNITION[ammo].label} loaded for the next expedition.`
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
        const button = choice(
          'tab-' + tab,
          tab === 'coffer' && this.station === 'hearth' ? 'Rewards' : TAB_LABELS[tab],
          this.activeTab === tab,
          () => (tab === 'skills' ? this.openSkills() : this.select(tab)),
        )
        button.prepend(art(TAB_ART[tab], 'hideout-emblem'))
        navigation.append(button)
      }
    }

    const status = element('p', 'hideout-status', this.message)
    status.setAttribute('role', 'status')
    const views = {
      build: () => this.renderBuild(),
      arsenal: () => this.gearRoom(),
      guns: () => this.gearRoom(),
      mods: () => this.gearRoom(),
      improve: () => this.renderInventory(),
      market: () => this.market(),
      surgery: () => this.counter(),
      supply: () => this.counter(),
      skills: () => this.talentBanner(),
      forge: () => this.renderForge(),
      character: () => this.renderCharacter(),
      pets: () => this.renderPets(),
      coffer: () => this.renderCoffer(),
      vault: () => this.vault(),
      etch: () => this.vault(true),
      journal: () => this.renderJournal(),
      circuits: () => this.renderCircuits(),
    }
    const toolbar = element('div', 'hideout-toolbar')
    toolbar.append(navigation, status)
    const fitting = this.station === 'stash'
    this.root.classList.toggle('has-fitting', fitting)
    this.root.closest('#camp')?.classList.toggle('gear-open', fitting)
    const page = views[this.activeTab]()
    if (fitting || this.station === 'ripperdoc') this.root.replaceChildren(toolbar, page)
    else this.root.replaceChildren(toolbar, this.renderResources(), page)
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
    if (!this.coached || !camp) return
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
    for (const key of step.buttons) {
      const target = buttons.find((b) => b.dataset.campAction!.startsWith(key))
      if (!target) continue
      target.classList.add('coach-here')
      const now = this.station + index + target.dataset.campAction
      if (this.shown !== now) {
        this.shown = now
        const box = target.getBoundingClientRect(),
          frame = this.root.getBoundingClientRect()
        // Only the page inside the house moves. scrollIntoView would push the whole screen as well.
        if (box.top < frame.top + 90 || box.bottom > frame.bottom - 12)
          this.root.scrollBy({
            top: box.top + box.height / 2 - (frame.top + frame.height * 0.6),
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
      }
      break
    }
  }

  /** The Card Vault: spend coins to win new level-up cards for every expedition. */
  private vault(lens = false) {
    const state = this.progression.state
    const vault = section(
      lens
        ? 'Star lens · ' +
            (STARTER_IDS.length + state.vault.filter((c) => VAULT_CARDS.some((k) => k === c.id)).length) +
            ' / ' +
            TRAINABLE.length
        : 'Card Vault',
      lens
        ? 'Each permanent level adds one rank to your first pick, up to rank 5. Fit one etching per card. Prime adds 3 special charge on each pick. Mend heals 12 HP. Replacing an etching costs the same.'
        : 'Unlock a permanent card for ' +
            VAULT_COST +
            ' coins. Pick it during an expedition to use it. Duplicates raise rarity, then training, then grant 8 essence. Modify cards in the Observatory.',
      lens ? 'observatory' : 'gift',
    )
    vault.classList.add('card-vault')
    const outcomes = element('div', 'odds')
    for (const [id, chance] of [
      ['Common', 40],
      ['Uncommon', 28],
      ['Rare', 18],
      ['Epic', 9],
      ['Legendary', 4],
      ['Mythical', 1],
    ] as const) {
      const chanceTag = element('span', '', RARITY_LABELS[id] + ' ' + chance + ' %')
      chanceTag.dataset.rarity = id.toLowerCase()
      outcomes.append(chanceTag)
    }
    if (lens) {
      const cover = element('div', 'lens-window')
      cover.append(
        element(
          'span',
          '',
          'SERA’S WORKBENCH   /   ' + state.coins + ' coins  ·  ' + state.resources.essence + ' essence',
        ),
      )
      vault.prepend(cover)
      if (!state.vault.length)
        vault.append(
          element(
            'p',
            'hideout-note',
            'Three starter cards are ready. Expand your deck at the Mission House or open a Hearth chest.',
          ),
        )
    } else vault.append(outcomes)
    const shelf = element('div', 'vault-shelf')
    const filters = element('div', 'deck-categories')
    for (const category of ['All', 'Manual', 'Automatic', 'Passive', 'Environment']) {
      const tab = element('button', '', category)
      tab.type = 'button'
      tab.setAttribute('aria-pressed', String(category === 'All'))
      tab.onclick = () => {
        for (const child of filters.children) child.setAttribute('aria-pressed', String(child === tab))
        for (const item of shelf.querySelectorAll<HTMLElement>('.vault-card'))
          item.hidden = category !== 'All' && item.dataset.family !== category
      }
      filters.append(tab)
    }
    for (const id of lens ? TRAINABLE : VAULT_CARDS) {
      const starter = STARTER_CARDS.find((c) => c.id === id)
      const won: VaultEntry | undefined =
        state.vault.find((entry) => entry.id === id) ?? (starter ? { id, rarity: 'Uncommon' } : undefined)
      if (lens && !won) continue
      const spec = starter ?? deckCard(id)!
      const card = element('div', 'vault-card' + (won ? '' : ' sealed'))
      card.dataset.rarity = (won?.rarity ?? 'Common').toLowerCase()
      card.append(art(id, 'hideout-emblem'))
      const text = element('div')
      const family = FIELD_CARDS.some((c) => c.id === id)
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
            (won
              ? RARITY_LABELS[won.rarity] + ' · LV ' + (won.level ?? 1) + (won.mod ? ' · ' + won.mod.toUpperCase() : '')
              : 'Sealed'),
        ),
      )
      text.append(element('b', '', spec.title), element('small', '', spec.description))
      if (won && lens) {
        const actions = element('div', 'lens-actions')
        for (const mode of ['level', 'prime', 'mend'] as const) {
          const level = won.level ?? 1
          const cost = mode === 'level' ? cardCost(level) : modCost
          const done = mode === 'level' ? level >= 3 : won.mod === mode
          const name =
            mode === 'level' ? (done ? 'Max level' : 'Lv ' + (level + 1)) : mode === 'prime' ? 'Prime' : 'Mend'
          const button = this.action(
            'etch-' + id + '-' + mode,
            name + (done ? (mode === 'level' ? '' : ' ✓') : ' · ' + cost.coins + 'c / ' + cost.essence + 'e'),
            () => this.progression.etchCard(id, mode),
            done || state.coins < cost.coins || state.resources.essence < cost.essence,
            'Etching saved.',
          )
          button.title = done ? name : cost.coins + ' coins and ' + cost.essence + ' essence'
          actions.append(button)
        }
        card.append(actions)
      }
      card.querySelector('.lens-actions') ? card.insertBefore(text, card.lastChild) : card.append(text)
      shelf.append(card)
    }
    if (!lens)
      vault.append(
        this.action(
          'vault-draw',
          'Draw a card · ' + VAULT_COST + ' coins',
          () => this.progression.drawCard(Math.random(), Math.random()),
          state.coins < VAULT_COST,
          'A card joined the expedition deck.',
        ),
      )
    if (this.station === 'questboard') {
      const archive = section(
        'Signal Archive',
        'Decode Gravity Well, then North Star. Same rarity odds as above. Each signal can be decoded once.',
        'fragments',
      )

      for (const card of this.progression.state.research) {
        const reward = element(
          'div',
          'archive-reveal',
          (card.id === 'rift' ? 'Gravity Well' : 'North Star') + ' · ' + RARITY_LABELS[card.rarity],
        )
        reward.prepend(art(card.id, 'hideout-emblem'))
        reward.dataset.rarity = card.rarity.toLowerCase()
        archive.append(reward)
      }
      if (this.progression.state.research.length < 2)
        archive.append(
          this.action(
            'discover',
            'Decode · 3 essence',
            () => this.progression.research(Math.random()),
            !this.canPay({ essence: 3 }),
            'Power card added to the expedition deck.',
          ),
        )
      vault.append(archive)
    }

    for (const tab of [...filters.children])
      if (tab.textContent !== 'All' && !shelf.querySelector('[data-family="' + tab.textContent + '"]')) tab.remove()
    const tally = state.vault.filter((c) => VAULT_CARDS.some((k) => k === c.id)).length
    if (!lens) vault.append(element('h3', 'deck-title', 'Expedition deck · ' + tally + ' / ' + VAULT_CARDS.length))
    vault.append(filters, shelf)
    if (!lens) vault.append(sealedShelf(state))
    if (lens) {
      const list = element('div', 'lens-bonds')
      list.append(
        element('h3', '', 'Fusion charts'),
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
    }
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

  private renderResources() {
    const display = element('div', 'hideout-inventory')
    display.setAttribute('aria-label', 'Stored materials')
    const { resources, coins } = this.progression.state
    for (const id of ['coins', ...keys(RESOURCES)] as const) {
      const cell = element('div', 'hideout-resource')
      const amount = id === 'coins' ? coins : resources[id]
      const label = id === 'coins' ? 'Coins' : RESOURCES[id]
      cell.innerHTML = lootIcon(id)
      cell.title = label + ' · ' + amount
      cell.append(element('span', '', label), element('b', '', String(amount)))
      display.append(cell)
    }
    return display
  }

  private amounts(stock: Partial<Record<Resource | 'coins', number>>, reward = false) {
    const amounts = element('div', 'hideout-cost')
    for (const id of keys(stock)) {
      const count = stock[id]
      if (!count) continue
      const available = id === 'coins' ? this.progression.state.coins : this.progression.state.resources[id]
      const short = !reward && available < count
      const label = id === 'coins' ? 'coins' : RESOURCES[id].toLowerCase()
      const amount = element('span', short ? 'missing' : '', (reward ? '+' : '') + count + ' ' + label)
      amount.prepend(art(id, 'hideout-emblem'))
      if (short) amount.append(element('small', '', 'short by ' + (count - available)))
      amounts.append(amount)
    }
    return amounts
  }

  private renderBuild() {
    const view = element('div')
    const map = this.survey?.()
    if (map) {
      const area = section(
        'Woodland survey',
        'Pick a material to track its nearest site. Finish a campaign or Endless run to replenish the woods.',
      )
      area.append(map)
      view.append(area)
    }
    const builds = section(
      'Building unlocks',
      'Finish each pair, use both buildings, then deploy. Survive 20 seconds, defeat eight foes or win the map.',
    )
    const list = element('div', 'hideout-list')
    for (const id of itinerary) {
      const info = this.progression.buildInfo(id)
      const blocked = !!info.lock || info.blockedBy.length > 0
      const ready = !blocked && this.canPay(info.cost)
      const description = info.completed
        ? 'Operational'
        : blocked
          ? info.lock ||
            `${BUILDING_DESCRIPTION[id]} First ${info.blockedBy.map((requirement) => BUILDINGS[requirement].label.toLocaleLowerCase('en-US')).join(', ')}.`
          : (info.next ?? 'Build')
      const item = row(info.label, description, id, info.completed ? 'done' : ready ? 'ready' : 'locked')
      if (!blocked && !info.completed) item.text.append(this.amounts(info.cost))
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
    panel.append(title, strip)
    if (rank) panel.append(element('span', 'clinic-current', readout(id, rank)))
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
          known ? (active ? 'Restore standard' : 'Enable') : 'Install · 2 Wire + 1 Core',
          () => this.progression.switchProgram(id),
          !known && (clinic.cores < 1 || clinic.wire < 2),
        ),
      )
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
        'Every chest supplies Synapse Wire. Epic or better also holds a Warden Core. Defeat a map boss for both.',
      ),
    )
    page.append(body, panel)
    return page
  }

  private renderCharacter() {
    if (this.station === 'ripperdoc') return this.renderClinic()
    const view = element('div')
    const hero = this.progression.state.hero
    const stats = section(
      `Liv · level ${hero.level}`,
      `${RARITY_LABELS[hero.rarity]} · ${hero.xp} XP · ${hero.attributePoints} attribute points`,
      'xp',
    )
    stats.classList.add('hideout-hero')
    stats.prepend(element('div', 'talker liv'))
    const { inventory, clinic } = this.progression.state
    const rating =
      HERO.speed +
      this.progression.bonuses().speed +
      hero.attributes.agility * ATTRIBUTE_GAINS.agility +
      outfitStats(outfit(inventory)).speed +
      cyberStats(clinic.ranks, this.progression.state.workshop.activePrograms).speed
    const pace = runSpeed(rating).toFixed(2)
    stats.append(
      element(
        'p',
        'hideout-muted run-rating',
        'Run speed · ' + pace + ' m/s with current gear. Gains taper above 5.8 m/s.',
      ),
    )
    const attributes = element('div', 'hideout-attributes')
    const effects = {
      strength: '+' + ATTRIBUTE_GAINS.strength * 100 + '% damage',
      agility: pace + ' → ' + runSpeed(rating + ATTRIBUTE_GAINS.agility).toFixed(2) + ' m/s',
      acceleration: 'Faster takeoff · +2.6 points',
      braking: 'Stop and reverse · +2.9 points',
      steering: 'Turn while moving · +2.7 points',
      strafe: 'Side speed · +2.6% of run speed',
      retreat: 'Reverse · +3.9% of run speed',
      vitality: '+' + ATTRIBUTE_GAINS.vitality + ' HP',
      precision: '+' + ATTRIBUTE_GAINS.precision * 100 + '% damage',
      reach: '+0.25 m pickup radius',
      resonance: '+0.04 charge per enemy',
      haste: 'Powers recover 1.5% faster',
      grit: '1.2% less damage taken',
      luck: '+0.4% rarer rune drops',
      evasion: '+0.8% chance to dodge',
      area: '+1% area of effect',
      affliction: '+3% damage over time',
    }
    for (const id of keys(ATTRIBUTE_LABELS)) {
      const cap = ATTRIBUTE_CAPS[id] ?? Infinity
      const maxed = hero.attributes[id] >= cap
      const attribute: Attribute = id
      const item = row(ATTRIBUTE_LABELS[attribute], String(hero.attributes[attribute]), id)
      item.text.append(element('small', 'attr-step', maxed ? 'MAX' : effects[id]))
      item.actions.append(
        this.action(
          `attribute-${attribute}`,
          '+',
          () => this.progression.spendAttribute(attribute),
          maxed || hero.attributePoints < 1,
          `${ATTRIBUTE_LABELS[attribute]} increased.`,
        ),
      )
      item.actions.firstElementChild?.setAttribute(
        'aria-label',
        `Increase ${ATTRIBUTE_LABELS[attribute].toLocaleLowerCase('en-US')}`,
      )
      attributes.append(item.view)
    }
    stats.append(attributes)
    view.append(stats)
    const rarity = RARITIES.indexOf(hero.rarity) + 1
    if (rarity < RARITIES.length) {
      const essence = rarity * 4
      const requiredLevel = (rarity + 1) * 2
      const rank = section(
        'Memory Resonance',
        `Next steps ${RARITY_LABELS[RARITIES[rarity]]} · Level ${requiredLevel} · ${essence} essence`,
        'essence',
      )
      rank.append(
        this.action(
          'ascend-hero',
          'Strengthen resonance',
          () => this.progression.ascendHero(),
          hero.level < requiredLevel || !this.canPay({ essence }),
          'Memory resonance increased.',
        ),
      )
      view.append(rank)
    }
    return view
  }

  private openSkills() {
    if (!this.progression.buildInfo('home').completed) return
    openTree(
      this.progression,
      (before) => {
        this.render()
        this.onChange?.(before)
      },
      this.describe,
    )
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
      if ((id === 'orbit' || id === 'pyre') && !state.vault.some((c) => c.id === id)) continue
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
        panel.append(
          element('p', 'hideout-muted', 'Decode the card in the Signal Archive to draw it on an expedition.'),
        )
      for (const i of [0, 1] as const) {
        const row = element('div')
        const done = !!(mask & (1 << i))
        const desc = element('span', '', mods[i])
        const lock = tuneGate(state, id, i)
        if (!done)
          desc.append(
            element('small', 'hideout-note', lock || 'Parts · ' + (i + 1) + ' / ' + state.workshop.parts + ' held'),
            this.amounts(tuneCosts[i]),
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
  private renderCoffer() {
    const game = this.progression
    const { coffer: box, hero, resources } = game.state
    const canClaim = utcDay() > box.day
    const day = box.visits % 7
    const gradeColors = ['#cfdddf', '#89df91', '#66baff', '#cf97f5', '#ffb04e', '#ff5469']
    const view = section(
      'Anchor deliveries',
      'One delivery per UTC day. Missed days never reset your route.',
      'ward-key',
    )
    const track = element('div', 'delivery-track')
    supplyRoute.forEach((g, i) => {
      const tile = element('div', i === day ? 'current' : i < day ? 'claimed' : '')
      tile.style.setProperty('--seal', gradeColors[g])
      tile.title = grades[g] + ' chest'
      tile.append(art('chest'), element('span', '', i < day ? '✓' : String(i + 1)))
      track.append(tile)
    })
    view.append(
      track,
      this.action(
        'daily-delivery',
        canClaim
          ? 'Claim day ' + (day + 1) + ' · ' + grades[supplyRoute[day]] + ' chest + key'
          : 'Collected · next at 00:00 UTC',
        () => game.claimSupply(),
        !canClaim,
        'Delivery secured.',
      ),
    )
    view.append(
      element('h3', '', 'Sealed chests · ' + box.keys + ' keys'),
      element(
        'p',
        'hideout-muted',
        hero.level >= artifactGate
          ? 'Every chest holds a card of its grade, coins, salvage and an artifact. Fuse three equal chests to improve the grade. Epic and higher favour missing cards.'
          : 'Open for a permanent level-up card, coins and salvage. At profile level 4 you also get an artifact. Epic and higher guarantee a missing card while any remain.',
      ),
    )
    if (!box.chests.some(Boolean))
      view.append(
        element('p', 'hideout-muted', 'Defeat a map boss or reach a new Endless milestone for another chest.'),
      )
    box.chests.forEach((n, i) => {
      if (!n) return
      const chest = row(
        grades[i] + ' × ' + n,
        3 +
          i * 3 +
          ' coins · ' +
          (i + 1) +
          ' scrap' +
          (i >= 2 ? ' · ' + Math.floor(i / 2) + ' essence' : '') +
          (i > 2 ? ' · 2 ore' : ''),
        'chest',
      )
      chest.view.style.setProperty('--item-tint', gradeColors[i])
      chest.actions.append(
        this.action(
          'open-chest-' + i,
          'Open · 1 key',
          () => game.openChest(i, Math.random(), Math.random()),
          box.keys < 1,
          'Seal broken.',
        ),
      )
      if (i < 5 && n >= 3)
        chest.actions.append(this.action('merge-chest-' + i, 'Fuse → ' + grades[i + 1], () => game.mergeChests(i)))
      view.append(chest.view)
    })
    if (hero.level < artifactGate) return view
    const wheel = row(
      'The Reliquary · ' + box.tokens + (box.tokens === 1 ? ' token' : ' tokens'),
      box.spin
        ? 'A turn is waiting. Choose what to keep.'
        : 'Three wheels, one artifact for every token. Clear maps and reach Endless milestones to earn more.',
      'reliquary',
      box.tokens || box.spin ? 'ready' : 'done',
    )
    wheel.actions.append(
      choice('open-reliquary', box.spin ? 'Choose' : 'Turn the wheels', undefined, () => this.reliquary?.()),
    )
    view.append(wheel.view)
    const { counts, pair, power } = attunement(box)
    const places = placesAt(hero.level)
    const full = attuned.find((a) => a.id === power)
    const details = section(
      'Artifacts · ' + box.equipped.length + '/' + places,
      full
        ? full.name + ' · ' + full.effect
        : pair < 0
          ? 'Two of the same inscription give a bonus. Three wake a power that changes how you fight.'
          : counts.flatMap((n, i) => (n > 1 ? [artifacts[i * 2][1] + ' set · ' + inscriptions[i]] : [])).join(' · '),
      'artifact-0',
    )
    const slots = element('div', 'inscription-pair')
    for (let i = 0; i < artifactPlaces.length; i++) {
      const id = box.equipped[i]
      const tile = element('div', id === undefined ? 'sealed' : 'bound')
      if (i >= places) tile.classList.add('barred')
      if (!i && id !== undefined) tile.classList.add('leads')
      if (id !== undefined) tile.append(art('artifact-' + id))
      tile.append(
        element(
          'span',
          '',
          i >= places ? 'Level ' + artifactPlaces[i] : id === undefined ? 'Empty socket' : artifacts[id][0],
        ),
      )
      slots.append(tile)
    }
    details.append(slots)
    const lead = relicPower(box)
    if (lead) {
      const id = box.equipped[0]!
      const card = element('div', 'relic-lead')
      card.style.setProperty('--tint', FEATS[lead.feat].tint)
      const words = element('div')
      const facts = [
        Math.round(lead.might * 100) + '% power',
        Math.round(lead.area * 100) + '% reach',
        'ready in ' + Math.round(FEATS[lead.feat].recharge / lead.haste) + ' s, sooner with kills',
      ]
      if (lead.ready) facts.push('charged from the start')
      words.append(
        element('small', '', artifacts[id][0] + ' leads · ' + temperOf(id).name),
        element('strong', '', FEATS[lead.feat].name),
        element('p', '', relicPowers[familyOf(id)].text),
        element('span', '', facts.join(' · ')),
      )
      card.append(art('feat-' + lead.feat), words)
      details.append(card)
    }
    // One heading for each family she owns something of, with what two and three of it give.
    const owned = box.ranks.map((_, id) => id).filter((id) => box.ranks[id])
    owned.sort((a, b) => familyOf(a) - familyOf(b) || a - b)
    let heading = -1
    owned.forEach((id) => {
      const rank = box.ranks[id]
      const family = familyOf(id)
      if (family !== heading) {
        heading = family
        const head = element('div', 'inscription-family')
        head.append(element('strong', '', artifacts[id][1] + ' · ' + counts[family] + ' bound'))
        const steps = element('ol', 'inscription-steps')
        for (const [need, text] of [
          [2, inscriptions[family]],
          [3, attuned[family].name + ' · ' + attuned[family].effect],
        ] as const) {
          const step = element('li', counts[family] >= need ? 'lit' : '')
          step.append(element('b', '', String(need)), element('span', '', text))
          steps.append(step)
        }
        head.append(steps)
        details.append(head)
      }
      const name = artifacts[id][0],
        bound = box.equipped.includes(id)
      const tier = gradeOf(rank)
      const item = row(
        name + ' · ' + grades[tier] + ' · Lv ' + rank,
        describeArtifact(id, rank) + ' · ' + temperOf(id).name + ' ' + FEATS[relicPowers[family].feat].name,
        'artifact-' + id,
        bound ? 'done' : 'ready',
      )
      item.view.style.setProperty('--item-tint', gradeColors[tier])
      item.actions.append(
        this.action(
          'bind-' + id,
          bound ? 'Remove' : 'Bind',
          () => game.equipArtifact(id),
          !bound && box.equipped.length >= places,
          'Loadout saved.',
        ),
      )
      if (bound && box.equipped[0] !== id)
        item.actions.append(
          this.action(
            'lead-' + id,
            'Lead',
            () => game.leadArtifact(id),
            false,
            FEATS[relicPowers[family].feat].name + ' is ready for the next run.',
          ),
        )
      const cost = Math.ceil(rank / 4)
      if (rank < 24) {
        const forge = game.buildInfo('forge').completed
        item.actions.append(
          this.action(
            'temper-' + id,
            forge ? (rank % 4 === 0 ? 'Ascend' : 'Temper') + ' · ' + cost + ' essence + 2 scrap' : 'Build the Forge',
            () => game.temperArtifact(id),
            !forge || resources.essence < cost || resources.scrap < 2,
          ),
        )
      }
      details.append(item.view)
    })
    view.append(details)
    return view
  }

  private renderJournal() {
    const stats = this.progression.state.stats
    const view = section('Quests', 'Loot and profile points carry over to your next expedition.')
    if (this.station === 'hearth') view.prepend(this.talentBanner(this.progression.buildInfo('home').completed))
    const currentPair = phases[this.progression.state.workshop.chapter]
    if (currentPair) {
      const game = this.progression
      const next = currentPair.find((id) => !game.buildInfo(id).completed || !lesson(game.state, id))
      const task =
        next === 'forge' && !game.state.workshop.calibrated && game.state.inventory.items.some((i) => i.kind === 'wrap')
          ? 'Gear → Mods → Katana → Wrap → Fit'
          : next
            ? game.buildInfo(next).completed
              ? lessons[next]
              : game.buildInfo(next).next
            : 'Deploy · survive 20s, defeat 8 foes or win'
      const guide = row(
        next ? 'Rebuild · ' + BUILDINGS[next].label : 'Return to the field',
        task ?? 'Visit the site',
        next ?? 'xp',
        'ready',
      )
      if (!next) {
        const upcoming = phases[game.state.workshop.chapter + 1]
        if (upcoming)
          guide.text.append(
            element('small', 'hideout-note', 'Opens ' + upcoming.map((id) => BUILDINGS[id].label).join(' + ')),
          )
      }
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
      const gift = row('A delivery is waiting', 'Open the Coffer to collect a chest and Ward Key.', 'ward-key')
      gift.actions.append(choice('visit-coffer', 'Coffer', undefined, () => this.select('coffer')))
      view.append(gift.view)
    }
    const current = nextLetter(state)
    if (current !== -1) {
      const letter = letters[current]
      const ready = this.progression.buildInfo(letter.building).completed
      const story = row(
        letter.title,
        'Letter ' + (current + 1) + ' / 3 · ' + (ready ? 'Choose a response to gain a permanent bonus' : letter.gate),
        'fragments',
        ready ? 'ready' : 'locked',
      )
      if (ready) story.actions.append(choice('letter', 'Open', undefined, () => this.letter?.(current)))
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
    const list = [...order, ...keys(contracts).filter((id) => !order.includes(id))]
    const sectionOf = (id: keyof typeof contracts) =>
      state.claimed.includes(id) ? 3 : this.progression.questReady(id) ? 0 : order.includes(id) ? 1 : 2
    for (const [index, name] of groups.entries()) {
      const tasks = list.filter((key) => sectionOf(key) === index)
      if (!tasks.length) continue
      const group = element('details', 'quest-group')
      group.open = index <= 1
      group.append(element('summary', 'branch-title', name + ' · ' + tasks.length))
      view.append(group)
      for (const key of tasks) {
        const mission = contracts[key]
        const done = this.progression.state.claimed.includes(key)
        const ready = this.progression.questReady(key)
        const suffix =
          key === 'timebreak'
            ? ' · ' + Math.min(3, state.perfectDodges) + '/3'
            : key === 'streak'
              ? ' · ' + Math.min(55, state.bestChain) + '/55'
              : key === 'mastery'
                ? ' · ' + Math.min(4, state.hero.skills.length) + '/4'
                : key === 'echoes'
                  ? ' · ' + [1, 2, 3].filter((s) => state.memories.includes('a' + s + '-shard')).length + '/3'
                  : key === 'deadeye'
                    ? ' · ' + Math.min(5, state.perfectReloads) + '/5'
                    : key === 'timber'
                      ? ' · ' + Math.min(3, state.timberHits) + '/3'
                      : key === 'hunt'
                        ? ' · ' + Math.min(5, this.progression.state.wings) + '/5'
                        : ''
        const item = row(
          mission.title,
          mission.goal + suffix,
          MISSION_ART[key],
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
    view.append(
      row(
        'A Signal Beneath Salisbury',
        board
          ? 'Select the next expedition when you have prepared the equipment.'
          : 'Complete the mission board at the camp.',
        'questboard',
        board ? 'ready' : 'locked',
      ).view,
      row('Longest chain', String(state.bestChain), 'crescendo').view,
      row('Timebreak', String(state.perfectDodges), 'slip').view,
      row('Deaths', String(stats.deaths), 'heart').view,
      row('Extractions', String(stats.extractions), 'bag').view,
      row('Map victories', String(stats.victories), 'xp').view,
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
    const { workshop: w, coins, clinic } = game.state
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
        entry.actions.append(
          this.action(
            'order-' + id,
            sold ? 'Sold' : spec.price + ' coins',
            () => game.orderStock(id),
            sold || coins < spec.price,
          ),
        )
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
      const entry = row(ITEMS[id].label, rarity + ' · ' + ITEM_GUIDE[id], id)
      entry.view.dataset.rarity = rarity.toLowerCase()
      entry.actions.append(
        this.action('order-' + id, sold ? 'Sold' : price + ' coins', () => game.orderStock(id), sold || coins < price),
      )
      store.append(entry.view)
    }
    return store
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
        this.action(
          'buy-' + id,
          'Buy · ' + specialPrice + ' coins',
          () => this.progression.buyMaterial(id),
          stock.workshop.purchased || stock.coins < specialPrice,
          'Delivered to the Forge.',
        ),
      )
      market.append(order.view)
    }
    for (const id of keys(SHOP_OFFERS)) {
      const offer = SHOP_OFFERS[id]
      const ready = this.canPay(offer.cost)
      const entry = row(offer.label, costText(offer.gain), id, ready ? 'ready' : 'locked')
      entry.text.append(this.amounts(offer.cost))
      entry.actions.append(
        this.action(`trade-${id}`, 'Trade', () => this.progression.trade(id), !ready, 'Materials moved to storage.'),
      )
      market.append(entry.view)
    }
    return market
  }

  private showCategory(id: Category) {
    this.category = id
    this.select('forge')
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
    const w = this.progression.state.workshop
    if (!w.calibrated) {
      const wrap = this.progression.state.inventory.items.some((i) => i.kind === 'wrap')
      const step = row(
        wrap ? '02 · Return to Gear & Inventory' : '01 · Craft a Grip Wrap',
        wrap
          ? 'Open Mods. Select Katana, tap the Wrap socket, then the grip below. Compare with Original and tap Fit.'
          : 'Use one precision part, one wood and two scrap under Parts. You can also find a grip in a chest.',
        'wrap',
        'ready',
      )
      if (!wrap && this.category !== 'parts')
        step.actions.append(choice('guide-wrap', 'Parts', undefined, () => this.showCategory('parts')))
      bench.append(step.view)
    }
    view.append(bench)
    const stock = this.progression.state
    bench.append(
      element(
        'p',
        'hideout-note',
        'Precision parts · ' +
          stock.workshop.parts +
          ' held. Find parts and rare materials in chests or on expeditions. Buy silk or alloy at the Trading Post.',
      ),
    )
    const supplies = element('div', 'craft-stock')
    const joints = element('span', '', 'Warden couplings · ' + stock.workshop.couplings)
    joints.prepend(art('couplings', 'hideout-emblem'))
    supplies.append(joints)
    for (const id of keys(materials)) {
      const amount = element('span', '', materials[id] + ' · ' + stock.workshop[id])
      amount.prepend(art(id, 'hideout-emblem'))
      supplies.append(amount)
    }
    bench.append(supplies)
    if (this.category === 'ammo') {
      for (const id of keys(ammoPaths)) {
        const [name, quest, goal] = ammoPaths[id]
        const done = stock.workshop.ammo.includes(id)
        const ready = stock.claimed.includes(quest)
        const tile = row(name, AMMUNITION[id].description, 'ammo-' + id, done ? 'done' : ready ? 'ready' : 'locked')
        tile.text.append(
          element(
            'small',
            'hideout-note',
            done ? 'Gear → Weapons' : !ready ? goal : 'Permanent · 1 part, 1 ore, 2 scrap',
          ),
        )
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
      weapons: 'Crafting a ranged weapon permanently unlocks its card. Equip it to start your expedition with it.',
      armor:
        'Kestrel favours speed. Bastion favours defence. Match 2, 4 or 6 pieces. Chest runes grant 12 HP, other worn runes grant 3 HP.',
      parts:
        'In Gear & Inventory open Mods, select a weapon and tap its socket. Preview a part, then tap Fit. Fitting takes Warden couplings from the field. A part can be removed and used again.',
      rune: 'In Gear & Inventory open Mods and choose a weapon or wearable. Each item takes one rune.',
    }
    bench.append(element('p', 'hideout-muted', hint[this.category]))
    for (const id of keys(ITEMS).sort((a, b) => Number(b === 'wrap') - Number(a === 'wrap'))) {
      if (categoryOf(id) !== this.category) continue
      const recipe = ITEMS[id]
      const plan = pattern(stock, id)
      const ready = plan.ready && this.canPay(recipe.cost)
      const equipped = inventory.items.find(
        (item) => item.kind === id && Object.values(inventory.equipped).includes(item.id),
      )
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
      entry.text.append(element('small', 'hideout-note', plan.hint || plan.requirement), this.amounts(recipe.cost))
      if (equipped) entry.actions.append(element('span', 'hideout-ready', 'Equipped'))
      else if (owned.length) {
        entry.actions.append(element('span', 'hideout-ready', owned.length + ' in your pack'))
      }
      const craft = this.action(
        'forge-' + id,
        owned.length ? 'Forge again' : 'Forge',
        () => {
          return this.progression.forge(id)
        },
        !ready,
        recipe.label + ' is in your backpack.',
      )
      if (owned.length) craft.classList.add('hideout-secondary')
      craft.setAttribute('aria-label', 'Forge ' + recipe.label + (owned.length ? ' again' : ''))
      entry.actions.append(craft)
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
  fittingSound?: (key: string) => void

  private browse(slot = '', id = '') {
    this.selectedItem = id
    this.focusSlot = slot
    this.inventoryPage = 0
    this.original = false
    this.message = ''
    this.render()
  }
  private targetFor(item: InventoryItem) {
    this.activeTab = 'mods'
    this.modTarget = item.id
    this.socket = isWearSlot(ITEMS[item.kind].slot) ? 'rune' : ''
    this.browse()
  }

  private gearRoom() {
    const game = this.progression
    const { inventory, workshop } = game.state
    const { items, equipped } = inventory
    const sorted = rankItems(items)
    const active = new Set(Object.values(equipped)),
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
          (active.has(item.id) ? ' · Equipped' : mounted.has(item.id) ? ' · Fitted' : ''),
      )
    }
    const addValue = (label: string, value: string, delta = '') => {
      const cell = element('div')
      cell.append(element('small', '', label), element('b', '', value))
      if (delta) cell.append(element('em', delta.startsWith('+') ? 'gain' : 'loss', delta))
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
    const model = (weapon: InventoryItem, baseline: InventoryItem, status: string) => {
      const canvas = element('canvas')
      canvas.setAttribute('aria-label', '3D ' + ITEMS[weapon.kind].label + ' · drag to rotate')
      const box = element('div', 'gear-model')
      box.dataset.item = weapon.id
      box.dataset.mode = status
      box.append(element('small', 'fit-mode', status))
      box.append(canvas)
      for (const [text, scale] of [
        ['−', '.82'],
        ['+', '1.22'],
      ]) {
        const button = element('button', '', text)
        button.dataset.magnify = scale
        box.append(button)
      }
      stage.append(box)
      this.inspect?.(canvas, weapon, find(weapon.runeId)?.kind)
      for (const stat of weaponStats(items, weapon, baseline))
        addValue(stat.label, stat.value, stat.change ? stat.delta : '')
    }
    const body = (preview?: InventoryItem) => {
      const figure = element('div', 'fit-stage')
      const canvas = element('canvas')
      canvas.setAttribute('aria-label', 'Liv · drag to rotate')
      figure.append(canvas, element('small', '', preview ? 'PREVIEW' : 'EQUIPPED'))
      stage.append(figure)
      const actual = outfitStats(outfit(inventory))
      const worn = outfit(inventory, preview)
      const after = outfitStats(worn)
      for (const stat of keys(bonuses)) {
        const delta = Number((after[stat] - actual[stat]).toFixed(2))
        addValue(bonuses[stat], String(+after[stat].toFixed(2)), delta ? (delta > 0 ? '+' : '') + delta : '')
      }
      const info = choice('set-info', 'Sets', undefined, () => {
        const dlg = document.createElement('dialog')
        dlg.className = 'set-book'
        for (const [set, num] of [
          ['Kestrel', after.kestrel],
          ['Bastion', after.bastion],
        ] as const) {
          dlg.append(element('h3', '', set + ' · ' + num + '/6'))
          setNotes[set].forEach((note, i) =>
            dlg.append(element('p', num >= (i + 1) * 2 ? 'gain' : '', 2 * (i + 1) + ' · ' + note)),
          )
        }
        dlg.append(choice('done', 'Done', undefined, () => dlg.close()))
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
        b.dataset.magnify = factor
        return b
      }
      tools.append(zoom('−', '.8'), walk, info, zoom('+', '1.25'))
      figure.append(tools)
      this.fitBody?.(canvas, worn)
    }

    if (modding) {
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
        else next.mods[current] = preview.id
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
      } else model(next, base, preview ? 'Preview' : candidate && candidate !== old ? 'Original' : 'Fitted')
      const fitting = candidate ?? old
      if (fitting) {
        describe(fitting)
        const need = COUPLING_COST[fitting.rarity],
          held = game.state.workshop.couplings
        hint(
          !game.buildInfo('forge').completed
            ? 'Build the Forge to fit parts.'
            : fitting !== old && held < need
              ? 'Needs ' +
                need +
                ' Warden coupling' +
                (need > 1 ? 's' : '') +
                ' · ' +
                held +
                ' held. Open caches and bring down Wardens.'
              : ITEM_GUIDE[fitting.kind],
        )
        const slot = current!
        const apply = (part?: string) => {
          const ok = slot === 'rune' ? game.socketRune(base.id, part) : game.attachMod(base.id, slot, part)
          if (ok) {
            this.fittingSound?.(slot)
            this.selectedItem = part ?? ''
            this.original = false
          }
          return ok
        }
        if (old && fitting !== old) hint('Replaces ' + old.rarity + ' · Lv ' + old.level)
        if (fitting === old) actions.append(this.action('detach', 'Remove', () => apply()))
        else
          actions.append(
            choice('original', this.original ? 'Preview' : 'Original', undefined, () => {
              this.original = !this.original
              this.render()
            }),
            this.action(
              'bind',
              (old ? 'Replace' : 'Fit') + ' · ' + need + (need > 1 ? ' couplings' : ' coupling'),
              () => apply(fitting.id),
              !game.buildInfo('forge').completed || held < need,
            ),
          )
      } else {
        line.append(element('strong', '', ITEMS[base.kind].label))
        hint(
          !game.buildInfo('forge').completed
            ? 'Build the Forge to fit parts.'
            : pool.length
              ? 'Tap a part to try it, or drag it to its socket.'
              : 'Find parts in caches, chests, at the Shop or in Forge → Parts.',
        )
      }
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
      hint(current && current !== gun ? 'vs ' + ITEMS[current.kind].label : ITEM_GUIDE[gun.kind])
      if (current !== gun) actions.append(this.equipButton(gun))
      else if (slot === 'ranged') actions.append(this.action('stow-ranged', 'Stow', () => game.stowRanged()))
      actions.append(choice('modify', 'Mods', undefined, () => this.targetFor(gun)))
      controls.append(this.ammunition(gun))
      if (game.state.hero.skills.includes('harness')) {
        const options = game.state.blueprints.filter((k) => k !== find(equipped.ranged)?.kind)
        const reserve = this.pick('Reserve weapon', [
          { id: '', label: 'Reserve · None' },
          ...options.map((k) => ({ id: k, icon: k, label: 'Reserve · ' + ITEMS[k].label })),
        ])
        reserve.value = game.state.reserveWeapon ?? ''
        reserve.refresh()
        reserve.onchange = () => {
          game.reserve(options.find((k) => k === reserve.value))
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
      body(selected && isWearSlot(ITEMS[selected.kind].slot) && !active.has(selected.id) ? selected : undefined)
      if (this.focusSlot) {
        filter = EQUIPMENT_LABELS[this.focusSlot as EquipmentSlot]
        pool = sorted.filter((i) => ITEMS[i.kind].slot === this.focusSlot)
      }
      if (selected) {
        describe(selected)
        const slot = ITEMS[selected.kind].slot
        if (equipmentSlot(slot)) {
          const old = find(equipped[slot])
          if (old !== selected) {
            hint(old ? 'vs ' + ITEMS[old.kind].label + ' · Lv ' + old.level : 'Empty slot')
            actions.append(this.equipButton(selected))
          } else if (isWearSlot(slot))
            actions.append(this.action('unequip', 'Remove', () => game.unequipBody(selected.id)))
          else if (slot === 'ranged') actions.append(this.action('stow-ranged', 'Stow', () => game.stowRanged()))
          if (!isWearSlot(slot)) {
            totals.replaceChildren()
            for (const stat of weaponStats(items, selected, old ?? selected))
              addValue(stat.label, stat.value, stat.change ? stat.delta : '')
          }
          actions.append(choice('modify', 'Mods', undefined, () => this.targetFor(selected)))
        } else {
          const compatible = sorted.filter((base) =>
            slot === 'rune' ? equipmentSlot(ITEMS[base.kind].slot) : ITEMS[base.kind].mods?.includes(slot),
          )
          const parent = compatible.find((i) => i.runeId === selected.id || Object.values(i.mods).includes(selected.id))
          const target = parent ?? compatible.find((i) => active.has(i.id)) ?? compatible[0]
          hint(parent ? 'On ' + ITEMS[parent.kind].label : ITEM_GUIDE[selected.kind])
          if (target)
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
            : workshop.crafted.includes('wrap') && !workshop.calibrated
              ? 'Open Mods → Katana → Wrap. Preview the grip and tap Fit.'
              : 'Tap a slot to filter. Drag an item onto its slot or tap to compare.',
        )
      }
    }
    const pages = Math.max(1, Math.ceil(pool.length / 10))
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
    rail.append(reset)
    if (pages > 1) {
      for (const [label, d] of [
        ['‹', -1],
        ['›', 1],
      ] as const) {
        const b = choice('bag-' + d, label, undefined, () => {
          this.inventoryPage += d
          this.render()
        })
        b.disabled = this.inventoryPage + d < 0 || this.inventoryPage + d >= pages
        if (d > 0) rail.append(element('span', '', this.inventoryPage + 1 + ' / ' + pages))
        rail.append(b)
      }
    } else rail.append(element('small', '', 'RARITY ↓'))
    const grid = element('div', 'gear-cells')
    for (let i = 0; i < 10; i++) {
      const item = pool[10 * this.inventoryPage + i]
      if (!item) {
        grid.append(element('div', 'empty-bay'))
        continue
      }
      const b = choice('item-' + item.id, '', selected === item, () => {
        if (modding) {
          this.socket = ITEMS[item.kind].slot
          this.inventoryPage = 0
        }
        this.selectedItem = selected === item ? '' : item.id
        this.original = false
        this.message = ''
        this.render()
      })
      b.dataset.item = item.id
      b.dataset.rarity = item.rarity.toLowerCase()
      b.title = ITEMS[item.kind].label + ' · ' + item.rarity + ' · Lv ' + item.level
      b.setAttribute('aria-label', b.title)
      b.append(art(item.kind, 'hideout-emblem'), element('b', '', 'L' + item.level))
      if (active.has(item.id) || mounted.has(item.id)) b.append(element('i', '', '✓'))
      this.drag(b, item)
      grid.append(b)
    }
    report.append(line, actions, totals)
    bag.append(rail, grid)
    page.append(stage, controls, report, bag)
    return page
  }
  private ammunition(gun: InventoryItem) {
    if (ITEMS[gun.kind].slot !== 'ranged') return element('span', '', 'Melee · two-handed')
    if (gun.id !== this.progression.state.inventory.equipped.ranged)
      return element('span', '', 'Equip to select ammunition')
    const fixed: Partial<Record<ItemKind, string>> = { sun: 'Fire', prism: 'Electric', storm: 'Electric', frost: 'Ice' }
    if (fixed[gun.kind]) return element('span', '', 'Intrinsic · ' + fixed[gun.kind])
    const selected = this.activeAmmo()
    const select = this.pick(
      'Ammunition',
      keys(AMMUNITION)
        .filter((id) => id === 'standard' || this.progression.state.workshop.ammo.includes(id))
        .map((id) => ({ id, label: AMMUNITION[id].label, icon: 'ammo-' + id, detail: AMMUNITION[id].description })),
    )
    select.id = 'hideout-ammo-select'
    select.value = selected
    select.refresh()
    select.onchange = () => {
      if (isAmmo(select.value)) this.selectAmmo(gun.id, select.value)
    }
    return select
  }

  private renderInventory() {
    const inventory = this.progression.state.inventory
    const count = inventory.items.length
    const pageCount = Math.max(1, Math.ceil(count / INVENTORY_PAGE_SIZE))
    this.inventoryPage = Math.min(this.inventoryPage, pageCount - 1)
    const first = this.inventoryPage * INVENTORY_PAGE_SIZE
    const items = rankItems(inventory.items).slice(first, first + INVENTORY_PAGE_SIZE)
    const equipped = new Set(Object.values(inventory.equipped))
    const view = section(
      'Backpack · ' + count,
      'Select a base to upgrade, merge three matching items or salvage a spare. Equipped and fitted items are protected.',
      'bag',
    )
    const grid = element('div', 'hideout-pack')
    grid.setAttribute('aria-label', 'Objects in the backpack')
    const mounted = this.mountedIds()
    for (let index = 0; index < Math.max(items.length, 6); index += 1) {
      const item = items[index]
      if (!item) {
        const empty = element('span', 'hideout-pack-empty')
        empty.setAttribute('aria-hidden', 'true')
        grid.append(empty)
        continue
      }
      const button = element('button', 'hideout-pack-cell')
      button.type = 'button'
      button.innerHTML = lootIcon(item.kind)
      button.dataset.item = item.id
      button.dataset.campAction = `item-${item.id}`
      button.dataset.rarity = item.rarity.toLowerCase()
      button.dataset.equipped = String(equipped.has(item.id))
      button.dataset.mounted = String(mounted.has(item.id))
      button.setAttribute('aria-pressed', String(this.selectedItem === item.id))
      const label = `${ITEMS[item.kind].label}, ${RARITY_LABELS[item.rarity]}, level ${item.level}${equipped.has(item.id) ? ', equipped' : ''}`
      button.title = label
      button.setAttribute('aria-label', label)
      button.addEventListener('click', () => this.inspectItem(item.id))
      grid.append(button)
    }
    view.append(grid)
    if (pageCount > 1) {
      const pages = element('div', 'hideout-actions')
      const navigate = (direction: number) => {
        this.inventoryPage += direction
        this.selectedItem = ''
      }
      pages.append(
        this.action('inventory-prev', 'Previous', () => navigate(-1), this.inventoryPage === 0),
        element('span', 'hideout-muted', `${this.inventoryPage + 1} / ${pageCount}`),
        this.action('inventory-next', 'Next', () => navigate(1), this.inventoryPage >= pageCount - 1),
      )
      view.append(pages)
    }
    const selected = items.find((item) => item.id === this.selectedItem)
    if (selected) {
      const active = equipped.has(selected.id)
      const state = active ? ' · Equipped' : mounted.has(selected.id) ? ' · Fitted' : ''
      const description = `${RARITY_LABELS[selected.rarity]} · Tier ${selected.tier} · Level ${selected.level}${state}`
      const details = row(ITEMS[selected.kind].label, description, selected.kind, active ? 'done' : 'ready')
      details.view.classList.add('hideout-selected')
      details.view.dataset.rarity = selected.rarity.toLowerCase()
      details.text.append(element('span', 'hideout-detail', ITEM_GUIDE[selected.kind]))
      view.append(details.view, this.renderItemActions(selected, active))
    }
    return view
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
            if (!equipmentSlot(slot)) this.fittingSound?.(slot)
            this.selectedItem = item.id
            if (!equipmentSlot(slot) && base) {
              this.activeTab = 'mods'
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

  private renderItemActions(item: InventoryItem, equipped: boolean) {
    const options = element('div', 'hideout-item-options')
    const actions = element('div', 'hideout-actions')
    const details = ITEMS[item.kind]
    const fitted = keys(ITEMS).some((kind) => ITEMS[kind].mods?.some((slot) => slot === details.slot))
    const cost = upgradeCost(item.level)
    actions.append(
      this.action(
        `upgrade-${item.id}`,
        `Upgrade · ${item.level + 1} scrap · ${cost} ${fitted ? 'coupling' : 'part'}${cost > 1 ? 's' : ''}`,
        () => this.progression.upgradeItem(item.id),
        item.level >= item.tier * GEAR.levelsPerTier ||
          this.progression.state.workshop[fitted ? 'couplings' : 'parts'] < cost ||
          !this.canPay({ scrap: item.level + 1 }),
        'The object was given a new level.',
      ),
      this.action(
        `ascend-${item.id}`,
        `Ascend · ${costText({ ore: item.tier * 3, essence: item.tier * 2 })} · ${item.tier} part(s)`,
        () => this.progression.ascendItem(item.id),
        item.level < item.tier * GEAR.levelsPerTier ||
          item.tier >= 5 ||
          this.progression.state.workshop.parts < item.tier ||
          !this.canPay({ ore: item.tier * 3, essence: item.tier * 2 }),
        'Item advanced to the next tier.',
      ),
    )
    options.append(actions)
    if (item.tier < 5 && item.level < item.tier * GEAR.levelsPerTier)
      options.append(element('p', 'hideout-muted', 'Reach level ' + item.tier * GEAR.levelsPerTier + ' to ascend.'))
    const inventory = this.progression.state.inventory.items
    const mounted = this.mountedIds()
    const donors = inventory.filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.kind === item.kind &&
        candidate.tier === item.tier &&
        candidate.rarity === item.rarity &&
        !candidate.runeId &&
        !Object.keys(candidate.mods).length &&
        !mounted.has(candidate.id) &&
        !Object.values(this.progression.state.inventory.equipped).includes(candidate.id),
    )
    const nextRarity = RARITIES[RARITIES.indexOf(item.rarity) + 1]
    if (nextRarity) {
      donors.sort((a, b) => a.level - b.level)
      const [a, b] = donors
      const group = element('details', 'hideout-salvage')
      group.append(element('summary', '', 'Merge · ' + Math.min(3, donors.length + 1) + '/3 · ' + nextRarity))
      group.append(
        element(
          'p',
          'hideout-muted',
          a && b
            ? 'Consume two free ' +
                details.label +
                ' copies (Lv ' +
                a.level +
                ' and ' +
                b.level +
                '). Keep the highest level and all parts on the base.'
            : 'Need two spare copies of the same kind, rarity and tier. Remove parts and runes from spares first.',
        ),
      )
      if (a && b)
        group.append(
          this.action('merge-' + item.id, 'Confirm merge → ' + nextRarity, () =>
            this.progression.mergeItems(item.id, a.id, b.id),
          ),
        )
      options.append(group)
    }
    if (!equipped && !mounted.has(item.id)) {
      const confirmation = element('details', 'hideout-salvage')
      confirmation.append(
        element('summary', '', 'Salvage item'),
        element('p', 'hideout-muted', `${details.label} will be consumed and converted into materials.`),
      )
      confirmation.append(
        this.action(
          `salvage-${item.id}`,
          'Confirm salvage',
          () => this.progression.salvageItem(item.id),
          false,
          'Materials moved to storage.',
        ),
      )
      options.append(confirmation)
    }
    return options
  }

  private mountedIds() {
    const ids = new Set<string>()
    for (const item of this.progression.state.inventory.items) {
      if (item.runeId) ids.add(item.runeId)
      for (const modId of Object.values(item.mods)) ids.add(modId)
    }
    return ids
  }

  private pick(label: string, choices: { id: string; label: string; icon?: string; detail?: string }[]) {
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
        button.prepend(art(option.icon ?? icon(option.id), 'hideout-emblem'))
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
    const pets = this.progression.state.pets
    const hatchery = this.progression.buildInfo('hatchery').completed
    const view = section(
      'Hatchery',
      hatchery ? 'Care for your companions and choose who comes with you.' : 'Build a hatchery to care for your eggs.',
    )
    if (!pets.length)
      view.append(
        element(
          'p',
          'hideout-empty',
          this.progression.state.resources.essence
            ? 'No eggs yet. Choose one to begin.'
            : 'No eggs yet. Find essence on an expedition.',
        ),
      )
    for (const pet of pets) view.append(this.renderPet(pet, hatchery))
    if (hatchery) {
      const supplies = element('div', 'hideout-actions')
      const empty = this.progression.state.resources.essence < 1
      supplies.append(
        this.action(
          'egg-mossling',
          'Chalkfox Egg · 1 essence',
          () => this.progression.findEgg('mossling'),
          empty,
          'The Chalkfox egg is in the hatchery.',
        ),
        this.action(
          'egg-sparkwing',
          'Spark Egg · 1 essence',
          () => this.progression.findEgg('sparkwing'),
          empty,
          'The Spark egg is in the hatchery.',
        ),
      )
      supplies.classList.add('hideout-eggs')
      for (const button of supplies.querySelectorAll('button')) button.prepend(art(button.dataset.campAction!))
      view.append(supplies)
    }
    return view
  }

  private renderPet(pet: Pet, hatchery: boolean) {
    const species = pet.species === 'mossling' ? 'Chalkfox' : 'Sparkwings'
    const stages: Record<string, string> = { egg: 'Eggs', juvenile: 'Young', adult: 'Adult' }
    const assignments: Record<string, string> = { home: 'Rest', patrol: 'Patrol', expedition: 'Expedition' }
    const entry = row(
      species,
      [stages[pet.stage], assignments[pet.assignment]].filter(Boolean).join(' · '),
      pet.stage === 'egg' ? 'egg-' + pet.species : pet.species,
      pet.assignment === 'expedition' ? 'done' : 'ready',
    )
    if (hatchery) {
      const essence = this.progression.state.resources.essence
      if (pet.stage !== 'adult') {
        const careLabel = pet.stage === 'egg' ? 'Hatch · 1 essence' : 'Feed · 1 essence'
        entry.actions.append(
          this.action(
            `care-${pet.id}`,
            careLabel,
            () => this.progression.petCare(pet.id),
            essence < 1,
            `${species} grew.`,
          ),
        )
      }
      if (pet.stage === 'adult') {
        const assignmentsList = [
          { id: 'home', label: 'Rest' },
          { id: 'patrol', label: 'Patrol' },
          { id: 'expedition', label: 'Expedition' },
        ] as const
        const activePet = this.progression.state.pets.some(
          (other) => other.id !== pet.id && other.assignment === 'expedition',
        )
        for (const assignment of assignmentsList) {
          const disabled = pet.assignment === assignment.id || (assignment.id === 'expedition' && activePet)
          entry.actions.append(
            this.action(
              `pet-${pet.id}-${assignment.id}`,
              assignment.label,
              () => this.progression.assignPet(pet.id, assignment.id),
              disabled,
              `${species} assigned to ${assignment.label.toLocaleLowerCase('en-US')}.`,
            ),
          )
        }
        const candidates = this.progression.state.pets.filter(
          (other) =>
            other.stage === 'adult' &&
            other.species === pet.species &&
            other.id !== pet.id &&
            other.assignment === 'home',
        )
        if (candidates.length && pet.assignment === 'home') {
          const picker = this.pick(
            'Choose a parent',
            candidates.map((candidate, index) => ({ id: candidate.id, label: `${species} ${index + 1}` })),
          )
          entry.actions.append(
            picker,
            this.action(
              `breed-${pet.id}`,
              'Breed · 3 essence',
              () => this.progression.breedPets(pet.id, picker.value),
              essence < 3,
              'A new egg was added.',
            ),
          )
        }
      }
    }
    return entry.view
  }
}
