import { weapons, weaponBonuses } from './equipment.ts'
import { WEAPON_SPECS } from './combat.ts'
import { letters, nextLetter } from './letters.ts'
import { openTree } from './constellation.ts'
import { CIRCUITS, tuneCosts } from './talents.ts'
import { lootIcon } from './rewards.ts'
import { contracts, BUILDINGS, IMPLANTS, ITEMS, RARITIES, SHOP_OFFERS, SKILLS } from './progression.ts'
import type { Progression, ProgressionState } from './progression.ts'
import type { AmmoId } from './combat.ts'

const TAB_LABELS = {
  build: 'Byggplan',
  arsenal: 'Utrustning',
  forge: 'Recept',
  character: 'Liv',
  pets: 'Följeslagare',
  journal: 'Journal',
  circuits: 'Kraftmoddar',
}

type Tab = keyof typeof TAB_LABELS
type Building = keyof typeof BUILDINGS
type ItemKind = keyof typeof ITEMS
type Resource = keyof Progression['state']['resources']

const RESOURCES: Record<Resource, string> = {
  goldOre: 'Guldmalm',
  wood: 'Trä',
  stone: 'Sten',
  ore: 'Malm',
  scrap: 'Skrot',
  essence: 'Essens',
}

const BUILDING_DESCRIPTION: Record<Building, string> = {
  hearth: 'Röj gläntan och bygg en lägereld.',
  home: 'Bygg Livs stuga med ett tak över bädden.',
  forge: 'Tillverka vapen, delar och runor.',
  shop: 'Byt förnödenheter med återvändande expeditioner.',
  questboard: 'Samla fältrapporter och förbered nästa uppdrag.',
  stash: 'Förvara material och utrustning inför nästa försök.',
  hatchery: 'Kläck ägg och låt dina följeslagare växa.',
  ripperdoc: 'Förbered Liv för svårare expeditioner med teknologi.',
}

const ATTRIBUTE_LABELS = {
  strength: 'Styrka',
  agility: 'Smidighet',
  vitality: 'Uthållighet',
  precision: 'Precision',
  reach: 'Räckvidd',
  resonance: 'Resonans',
}
const EQUIPMENT_LABELS = { melee: 'Närstrid', ranged: 'Distans', armor: 'Skydd' } as const
const CATEGORIES = { weapons: 'Vapen', armor: 'Skydd', parts: 'Delar', rune: 'Runor', mint: 'Mynt' }
type Category = keyof typeof CATEGORIES
type EquipmentSlot = keyof typeof EQUIPMENT_LABELS
const TAB_ART: Record<Tab, string> = {
  build: 'home',
  arsenal: 'bag',
  forge: 'forge',
  character: 'attribute',
  pets: 'mossling',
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
  questboard: 'questboard',
  home: 'home',
}
const RARITY_LABELS = {
  Common: 'Vanlig',
  Uncommon: 'Ovanlig',
  Rare: 'Sällsynt',
  Epic: 'Episk',
  Legendary: 'Legendarisk',
  Relic: 'Relik',
  Mythical: 'Mytisk',
}
const ITEM_GUIDE: Record<ItemKind, string> = {
  katana: 'Närstrid · snabba svep',
  pistol: 'Snabba enkelskott',
  smg: 'Täta skurar · elektrisk special',
  shotgun: 'Bred salva på nära håll',
  machinegun: 'Hög eldtakt · eldspiral',
  rifle: 'Hög skada på avstånd',
  launcher: 'Sprängskada över en yta',
  prism: 'Genomborrande ljusstråle',
  frost: 'Tre splittrande isfragment',
  sun: 'En skiva som återvänder',
  storm: 'Blixtar mellan flera mål',
  armor: '+14 liv på nivå 1',
  'ember-rune': 'Eld på vapen · +8 liv i västen',
  'frost-rune': 'Is på vapen · +8 liv i västen',
  optic: 'Mindre spridning',
  magazine: '+4 i magasinet',
  barrel: '+12 % skada',
  muzzle: '+12 % hastighet',
  edge: '+12 % skada',
  guard: '+10 liv',
  sheath: '+16 % längre dash',
  wrap: '+12 % hastighet',
}

function categoryOf(kind: ItemKind): Category {
  const slot = ITEMS[kind].slot
  if (slot === 'melee' || slot === 'ranged') return 'weapons'
  if (slot === 'armor' || slot === 'rune') return slot
  return 'parts'
}

function equipmentSlot(slot: string): slot is EquipmentSlot {
  return Object.hasOwn(EQUIPMENT_LABELS, slot)
}

const AMMO_SETTINGS = 'noll.loadout.ammo'
// Keep a swipeable strip between pages even when every inventory cell handles drag gestures.
const INVENTORY_PAGE_SIZE = 24

export const AMMUNITION = {
  standard: { label: 'Standard', description: 'Vanliga projektiler med vapnets grundegenskaper.' },
  hollow: { label: 'Hålspets', description: 'Högre skada mot lätt skyddade mål.' },
  dumdum: { label: 'Dumdum', description: 'Mer balansskada mot oskyddade mål och sämre verkan mot rustning.' },
  armor: { label: 'Pansarbrytande', description: 'Tränger igenom mål och kringgår tung rustning.' },
  ice: { label: 'Is', description: 'Saktar ner träffade mål.' },
  fire: { label: 'Eld', description: 'Antänder träffade mål.' },
  poison: { label: 'Gift', description: 'Orsakar skada över tid.' },
  electric: { label: 'Elektrisk', description: 'Laddar träffen med elektricitet.' },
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
    .map((resource) => `${cost[resource]} ${RESOURCES[resource].toLocaleLowerCase('sv-SE')}`)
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

export class HideoutPanel {
  inspect?: (canvas: HTMLCanvasElement, item: InventoryItem, rune?: string) => void
  letter?: (index: number) => void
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
  }

  visit(station: Building) {
    this.station = station
    this.selectedItem = ''
    this.inventoryPage = 0
    this.category = 'weapons'
    this.select(this.tabs()[0])
  }

  private tabs(): Tab[] {
    const tabs: Record<Building, Tab[]> = {
      hearth: ['journal', 'character', 'build', 'arsenal'],
      questboard: ['journal', 'circuits', 'build'],
      home: ['character', 'arsenal'],
      hatchery: ['pets'],
      forge: ['forge', 'arsenal'],
      shop: ['arsenal'],
      stash: ['arsenal'],
      ripperdoc: ['character'],
    }
    return tabs[this.station]
  }

  select(tab: Tab) {
    this.activeTab = tab
    this.root.scrollTop = 0
    this.message = ''
    this.render()
  }

  activeAmmo(): SelectableAmmo {
    const id = this.progression.state.inventory.equipped.ranged
    const selected = id ? this.ammoByItem[id] : undefined
    return isAmmo(selected) ? selected : 'standard'
  }

  private selectAmmo(id: string, ammo: SelectableAmmo) {
    this.ammoByItem[id] = ammo
    try {
      localStorage.setItem(AMMO_SETTINGS, JSON.stringify(this.ammoByItem))
    } catch {
      // The selected ammo remains available for the current browser session.
    }
    this.message = `${AMMUNITION[ammo].label} laddad för nästa expedition.`
    this.onChange?.()
    this.render()
  }

  render() {
    const active =
      document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)
        ? document.activeElement.dataset.campAction
        : undefined
    const navigation = element('nav', 'hideout-nav')
    navigation.setAttribute('aria-label', 'Fristaden')
    const tabs = this.tabs()
    if (tabs.length > 1) {
      for (const tab of tabs) {
        const button = choice('tab-' + tab, TAB_LABELS[tab], this.activeTab === tab, () => this.select(tab))
        button.prepend(art(TAB_ART[tab], 'hideout-emblem'))
        navigation.append(button)
      }
    }

    const status = element('p', 'hideout-status', this.message)
    status.setAttribute('role', 'status')
    const views = {
      build: () => this.renderBuild(),
      arsenal: () => this.renderArsenal(),
      forge: () => this.renderForge(),
      character: () => this.renderCharacter(),
      pets: () => this.renderPets(),
      journal: () => this.renderJournal(),
      circuits: () => this.renderCircuits(),
    }
    const toolbar = element('div', 'hideout-toolbar')
    toolbar.append(navigation, status)
    this.root.replaceChildren(toolbar, this.renderResources(), views[this.activeTab]())
    if (active) {
      const previous = Array.from(this.root.querySelectorAll<HTMLElement>('[data-camp-action]')).find(
        (node) => node.dataset.campAction === active,
      )
      if (previous && !previous.hasAttribute('disabled')) previous.focus({ preventScroll: true })
    }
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
        this.message = ok ? success : 'Handlingen kan inte genomföras ännu.'
        if (ok) this.onChange?.(before)
      } catch (error) {
        this.message = error instanceof Error ? error.message : 'Handlingen kunde inte genomföras.'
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
    display.setAttribute('aria-label', 'Material i förrådet')
    const { resources, coins } = this.progression.state
    for (const id of ['coins', ...keys(RESOURCES)] as const) {
      const cell = element('div', 'hideout-resource')
      const amount = id === 'coins' ? coins : resources[id]
      const label = id === 'coins' ? 'Mynt' : RESOURCES[id]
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
      const label = id === 'coins' ? 'mynt' : RESOURCES[id].toLowerCase()
      const amount = element('span', short ? 'missing' : '', (reward ? '+' : '') + count + ' ' + label)
      amount.prepend(art(id, 'hideout-emblem'))
      if (short) amount.append(element('small', '', 'saknar ' + (count - available)))
      amounts.append(amount)
    }
    return amounts
  }

  private renderBuild() {
    const view = element('div')
    const builds = section('Byggprojekt', 'Gå till den gyllene markeringen på tomten och håll in handen för att bygga.')
    const list = element('div', 'hideout-list')
    for (const id of keys(BUILDINGS)) {
      const info = this.progression.buildInfo(id)
      const blocked = info.blockedBy.length > 0
      const ready = !blocked && this.canPay(info.cost)
      const description = info.completed
        ? 'I drift'
        : blocked
          ? `${BUILDING_DESCRIPTION[id]} Först ${info.blockedBy.map((requirement) => BUILDINGS[requirement].label.toLocaleLowerCase('sv-SE')).join(', ')}.`
          : (info.next ?? 'Bygg')
      const item = row(info.label, description, id, info.completed ? 'done' : ready ? 'ready' : 'locked')
      if (!blocked && !info.completed) item.text.append(this.amounts(info.cost))
      const phases = element('div', 'hideout-construction')
      phases.setAttribute('aria-label', `${info.phase} av ${BUILDINGS[id].phases.length} delsteg`)
      for (let index = 0; index < BUILDINGS[id].phases.length; index += 1) {
        const piece = element('span')
        piece.dataset.built = String(index < info.phase)
        phases.append(piece)
      }
      item.text.append(phases)
      list.append(item.view)
    }
    builds.append(list)
    view.append(builds)
    return view
  }

  private renderCharacter() {
    const view = element('div')
    const hero = this.progression.state.hero
    const stats = section(
      `Liv · nivå ${hero.level}`,
      `${RARITY_LABELS[hero.rarity]} · ${hero.xp} XP · ${hero.attributePoints} attributpoäng`,
      'xp',
    )
    stats.classList.add('hideout-hero')
    stats.prepend(element('div', 'talker liv'))
    const attributes = element('div', 'hideout-attributes')
    const effects = {
      strength: '+4,5 % skada',
      agility: '+0,11 fart',
      vitality: '+6 liv',
      precision: '+1,5 % skada',
      reach: '+0,25 m fyndradie',
      resonance: '+0,04 laddning per fiende',
    }
    for (const id of keys(ATTRIBUTE_LABELS)) {
      const cap = id === 'reach' ? 16 : id === 'resonance' ? 25 : Infinity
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
          `${ATTRIBUTE_LABELS[attribute]} ökade.`,
        ),
      )
      item.actions.firstElementChild?.setAttribute(
        'aria-label',
        `Höj ${ATTRIBUTE_LABELS[attribute].toLocaleLowerCase('sv-SE')}`,
      )
      attributes.append(item.view)
    }
    stats.append(attributes)
    view.append(this.talentBanner(), stats)
    const rarity = RARITIES.indexOf(hero.rarity) + 1
    if (rarity < RARITIES.length) {
      const essence = rarity * 4
      const requiredLevel = (rarity + 1) * 2
      const rank = section(
        'Minnesresonans',
        `Nästa steg ${RARITY_LABELS[RARITIES[rarity]]} · Nivå ${requiredLevel} · ${essence} essens`,
        'essence',
      )
      rank.append(
        this.action(
          'ascend-hero',
          'Stärk resonansen',
          () => this.progression.ascendHero(),
          hero.level < requiredLevel || !this.canPay({ essence }),
          'Minnesresonansen har stärkts.',
        ),
      )
      view.append(rank)
    }
    const clinic = this.progression.buildInfo('ripperdoc').completed
    const implants = section(
      'Implantat',
      clinic ? 'Installera teknik för nästa expedition.' : 'Bygg implantatkliniken för att installera teknik.',
    )
    if (clinic) {
      for (const id of keys(IMPLANTS)) {
        const implant = IMPLANTS[id]
        const installed = hero.implants.includes(id)
        const item = row(
          implant.label,
          implant.description,
          id,
          installed ? 'done' : this.canPay(implant.cost) ? 'ready' : 'locked',
        )
        if (installed) item.actions.append(element('span', 'hideout-ready', 'Installerat'))
        else item.text.append(this.amounts(implant.cost))
        if (!installed)
          item.actions.append(
            this.action(
              `implant-${id}`,
              'Installera',
              () => this.progression.installImplant(id),
              !this.canPay(implant.cost),
              `${implant.label} installerad.`,
            ),
          )
        implants.append(item.view)
      }
    }
    if (this.station === 'ripperdoc') view.replaceChildren(implants)
    return view
  }

  private talentBanner() {
    const game = this.progression
    const { echoes, hero } = game.state
    const wrap = element('section', 'talent-banner')
    const open = choice('talents', '', undefined, () =>
      openTree(game, (old) => {
        this.render()
        this.onChange?.(old)
      }),
    )
    open.innerHTML =
      lootIcon('skill') +
      '<span><small>FÄRDIGHETSTRÄD · ' +
      hero.skills.length +
      ' / 24</small><strong>Minnesväven</strong></span><b>' +
      hero.skillPoints +
      ' FP ›</b>'
    wrap.append(open)
    const training = element('div', 'training')
    const line = element('div')
    line.innerHTML =
      lootIcon('echoes') +
      '<b>' +
      echoes +
      (echoes === 1 ? ' dödseko' : ' dödsekon') +
      '</b> · Växla ett eko vid härden'
    training.append(line)
    if (this.station === 'hearth')
      training.append(
        this.action(
          'train-skill',
          '+1 färdighetspoäng',
          () => game.train('skill'),
          !echoes || hero.skills.length >= Object.keys(SKILLS).length,
        ),
        this.action('train-attribute', '+2 attributpoäng', () => game.train('attribute'), !echoes),
      )
    wrap.append(training)
    return wrap
  }

  private renderCircuits() {
    const view = section(
      'Kraftmoddar',
      'Båda förbättringarna kan monteras samtidigt. De följer med mellan försök och används när kraften aktiveras.',
      'nova',
    )
    const state = this.progression.state
    for (const id of keys(CIRCUITS)) {
      const [name, ...mods] = CIRCUITS[id]
      const mask = state.tuning[id] ?? 0
      const panel = element('article', 'circuit-card')
      const head = element('div')
      head.innerHTML = lootIcon(id) + '<strong>' + name + '</strong><b>' + ((mask & 1) + (mask >> 1)) + ' / 2</b>'
      panel.append(head)
      if ((id === 'nova' || id === 'rift') && !state.research.some((x) => x.id === id))
        panel.append(
          element('p', 'hideout-muted', 'Avkoda kortet i journalens signalarkiv för att få det under en expedition.'),
        )
      for (const i of [0, 1] as const) {
        const row = element('div')
        const done = !!(mask & (1 << i))
        const desc = element('span', '', mods[i])
        if (!done) desc.append(this.amounts(tuneCosts[i]))
        row.append(
          desc,
          this.action(
            'tune-' + id + '-' + i,
            done ? '✓ Aktiv' : 'Montera',
            () => this.progression.tune(id, i),
            done || !this.canPay(tuneCosts[i]),
            'Permanent kraftmodd monterad.',
          ),
        )
        panel.append(row)
      }
      view.append(panel)
    }
    return view
  }
  private renderJournal() {
    const stats = this.progression.state.stats
    const view = section('Uppdrag', 'Fynd och profilpoäng följer med till nästa expedition.')
    if (this.station === 'hearth') view.prepend(this.talentBanner())
    const boost = this.progression.bonuses()
    view.append(
      row(
        'Inför nästa resa',
        'Fristaden ger +' +
          boost.health +
          ' liv, +' +
          Math.round(boost.damage * 100) +
          ' % skada och +' +
          boost.speed.toLocaleString('sv-SE') +
          ' fart.',
        'bag',
      ).view,
    )
    const state = this.progression.state
    const current = nextLetter(state)
    if (current !== -1) {
      const letter = letters[current]
      const ready = this.progression.buildInfo(letter.building).completed
      const story = row(
        letter.title,
        'Brev ' + (current + 1) + ' / 3 · ' + (ready ? 'Välj ett svar och få en permanent bonus' : letter.gate),
        'fragments',
        ready ? 'ready' : 'locked',
      )
      if (ready) story.actions.append(choice('letter', 'Öppna', undefined, () => this.letter?.(current)))
      view.append(story.view)
    }
    const order: (keyof typeof contracts)[] = [
      'hearth',
      'merchant',
      'forge',
      'apprentice',
      'tuning',
      'questboard',
      'archive',
      'passage',
      'rescue',
      'home',
    ]
    const groups = ['Redo att hämta', 'Huvuduppdrag', 'Sidouppdrag', 'Avslutade uppdrag']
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
                  : key === 'hunt'
                    ? ' · ' + Math.min(5, this.progression.state.wings) + '/5'
                    : ''
        const item = row(
          mission.title,
          mission.goal + suffix,
          MISSION_ART[key],
          done ? 'done' : ready ? 'ready' : 'locked',
        )
        if (!done) item.text.append(this.amounts({ ...mission.reward, coins: mission.coins }, true))
        if (done) item.actions.append(element('span', 'hideout-ready', 'Hämtad'))
        else if (ready)
          item.actions.append(
            this.action(
              'quest-' + key,
              'Hämta belöning',
              () => this.progression.claimQuest(key),
              false,
              'Belöning hämtad.',
            ),
          )
        group.append(item.view)
      }
    }
    if (this.station === 'questboard') {
      const archive = section(
        'Signalarkiv',
        'Avkoda en ny kraft för 3 essens. Sällsynta kort börjar på högre nivå. Varje kraft kan upptäckas en gång.',
        'fragments',
      )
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
      archive.append(outcomes)
      for (const card of this.progression.state.research) {
        const reward = element(
          'div',
          'archive-reveal',
          (card.id === 'rift' ? 'Gravitationsbrunn' : 'Polstjärna') + ' · ' + RARITY_LABELS[card.rarity],
        )
        reward.prepend(art(card.id, 'hideout-emblem'))
        reward.dataset.rarity = card.rarity.toLowerCase()
        archive.append(reward)
      }
      if (this.progression.state.research.length < 2)
        archive.append(
          this.action(
            'discover',
            'Avkoda · 3 essens',
            () => this.progression.research(Math.random()),
            !this.canPay({ essence: 3 }),
            'Kraftkortet finns nu i expeditionens kortlek.',
          ),
        )
      view.prepend(archive)
    }

    const board = this.progression.buildInfo('questboard').completed
    if (this.progression.state.signals > 0) {
      const tape = section(
        'Röstminne · Sera',
        '”Jag ställde två koppar vid elden varje kväll. Den ena blev alltid kall. I natt var den tom när jag vaknade.”',
      )
      tape.classList.add('memory')
      view.append(tape)
    }
    view.append(
      row(
        'En signal under Salisbury',
        board ? 'Välj nästa expedition när du har förberett utrustningen.' : 'Färdigställ uppdragstavlan vid lägret.',
        'questboard',
        board ? 'ready' : 'locked',
      ).view,
      row('Längsta kedja', String(state.bestChain), 'crescendo').view,
      row('Tidsbrott', String(state.perfectDodges), 'slip').view,
      row('Dödsfall', String(stats.deaths), 'heart').view,
      row('Extraktioner', String(stats.extractions), 'bag').view,
      row('Kartsegrar', String(stats.victories), 'xp').view,
      row(
        'Endless',
        this.progression.state.milestones.length
          ? `Säkrade minuter ${this.progression.state.milestones.join(', ')}`
          : 'Inga milstolpar säkrade',
        'rift',
      ).view,
    )
    return view
  }

  private renderArsenal() {
    if (this.station === 'shop') {
      const shop = this.progression.buildInfo('shop').completed
      const market = section(
        'Byteshandel',
        shop ? 'Byt skrot mot byggmaterial.' : 'Bygg handelsboden för att börja handla.',
        'shop',
      )
      if (!shop) return market
      for (const id of keys(SHOP_OFFERS)) {
        const offer = SHOP_OFFERS[id]
        const ready = this.canPay(offer.cost)
        const entry = row(offer.label, costText(offer.gain), id, ready ? 'ready' : 'locked')
        entry.text.append(this.amounts(offer.cost))
        entry.actions.append(
          this.action(`trade-${id}`, 'Byt', () => this.progression.trade(id), !ready, 'Material lagt i förrådet.'),
        )
        market.append(entry.view)
      }
      return market
    }
    const view = element('div')
    const forge = this.station === 'forge' && this.progression.buildInfo('forge').completed
    view.append(this.renderEquipment())
    const state = this.progression.state
    if (state.hero.skills.includes('harness')) {
      const extra = section(
        'Reservhölster',
        'Välj en extra ritning att ta med ut. Reserven använder grundvärden.',
        'harness',
      )
      const primary = state.inventory.items.find((i) => i.id === state.inventory.equipped.ranged)?.kind ?? 'pistol'
      const options = state.blueprints.filter((k) => k !== primary)
      for (const k of options) {
        const chosen = k === state.reserveWeapon
        const button = choice('reserve-' + k, ITEMS[k].label + (chosen ? ' ✓' : ''), chosen, () => {
          this.progression.reserve(chosen ? undefined : k)
          this.render()
        })
        button.prepend(art(k, 'hideout-emblem'))
        extra.append(button)
      }
      if (!options.length) extra.append(element('p', 'hideout-muted', 'Smid ett till distansvapen i smedjan.'))
      view.append(extra)
    }
    view.append(this.renderInventory(forge))
    return view
  }

  private showCategory(id: Category) {
    this.category = id
    this.select('forge')
  }

  private renderForge() {
    if (!this.progression.buildInfo('forge').completed) {
      return section('Smedja', 'Färdigställ smedjan innan du kan tillverka och bearbeta utrustning.', 'forge')
    }
    const view = element('div')
    const filters = element('div', 'hideout-filters')
    filters.setAttribute('role', 'group')
    filters.setAttribute('aria-label', 'Recept')
    for (const id of keys(CATEGORIES)) {
      filters.append(choice('filter-' + id, CATEGORIES[id], this.category === id, () => this.showCategory(id)))
    }
    const bench = element('section', 'hideout-section hideout-bench')
    bench.append(filters)
    view.append(this.renderEquipment(), bench)
    if (this.category === 'mint') {
      const owned = this.progression.state.resources.goldOre
      const mint = row(
        'Prägla 18 mynt',
        'Guldådern finns i nordost utanför ringen.',
        'coins',
        owned ? 'ready' : 'locked',
      )
      mint.text.append(this.amounts({ goldOre: 1 }))
      mint.actions.append(this.action('mint', 'Prägla', () => this.progression.mint(), !owned, '18 mynt präglade.'))
      bench.append(mint.view)
      return view
    }

    const { inventory, blueprints } = this.progression.state
    const hint = {
      weapons:
        'När du smider ett distansvapen låser du upp dess kort för alltid. Välj Utrusta för att börja med vapnet.',
      armor: 'En väst ger extra liv. Sätt i en runa för ytterligare 8 liv.',
      parts: 'Välj ett vapen under Utrustning för att montera delar. Du kan ta loss och återanvända dem.',
      rune: 'Välj ett vapen eller en väst under Utrustning. Varje föremål har en plats för en runa.',
    }
    bench.append(element('p', 'hideout-muted', hint[this.category]))
    for (const id of keys(ITEMS)) {
      if (categoryOf(id) !== this.category) continue
      const recipe = ITEMS[id]
      const ready = this.canPay(recipe.cost)
      const equipped = inventory.items.find(
        (item) => item.kind === id && Object.values(inventory.equipped).includes(item.id),
      )
      const owned = inventory.items.filter((item) => item.kind === id)
      const entry = row(recipe.label, ITEM_GUIDE[id], id, equipped ? 'done' : ready ? 'ready' : 'locked')
      if (recipe.slot === 'ranged') {
        const unlocked = blueprints.includes(id)
        entry.text.append(
          element('span', unlocked ? 'hideout-ready' : 'hideout-note', unlocked ? 'Kort upplåst' : 'Nytt vapenkort'),
        )
      } else if (this.category === 'parts') {
        const compatible = keys(ITEMS).filter((kind) => ITEMS[kind].mods?.some((slot) => slot === recipe.slot))
        const choices = compatible.map((kind) => ITEMS[kind].label)
        const summary = element('details', 'hideout-compatible')
        summary.append(
          element('summary', '', 'Passar ' + choices.length + ' vapen'),
          element('p', 'hideout-muted', choices.join(' · ')),
        )
        entry.text.append(summary)
      }
      entry.text.append(this.amounts(recipe.cost))
      if (equipped) entry.actions.append(element('span', 'hideout-ready', 'Utrustad'))
      else if (owned.length && equipmentSlot(recipe.slot)) {
        const preferred = owned.find((item) => item.id === this.selectedItem) ?? owned[0]
        entry.actions.append(this.equipButton(preferred))
      } else if (owned.length) {
        entry.actions.append(element('span', 'hideout-ready', owned.length + ' i väskan'))
      }
      const craft = this.action(
        'forge-' + id,
        owned.length ? 'Smid igen' : 'Smid',
        () => {
          if (!this.progression.forge(id)) return false
          const items = this.progression.state.inventory.items
          this.selectedItem = items.at(-1)!.id
          this.inventoryPage = Math.floor((items.length - 1) / INVENTORY_PAGE_SIZE)
          return true
        },
        !ready,
        recipe.label + ' ligger i ryggsäcken.',
      )
      if (owned.length) craft.classList.add('hideout-secondary')
      craft.setAttribute('aria-label', 'Smid ' + recipe.label + (owned.length ? ' igen' : ''))
      entry.actions.append(craft)
      bench.append(entry.view)
    }
    return view
  }

  private equipButton(item: InventoryItem) {
    const name = ITEMS[item.kind].label
    const button = this.action(
      'equip-' + item.id,
      'Utrusta',
      () => {
        if (!this.progression.equip(item.id)) return false
        this.selectedItem = item.id
        return true
      },
      false,
      name + ' följer med på nästa expedition.',
    )
    button.setAttribute('aria-label', 'Utrusta ' + name + ' · nivå ' + item.level)
    return button
  }

  private inspectItem(id: string, toggle = true) {
    const items = this.progression.state.inventory.items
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

  private renderEquipment() {
    const { inventory, stats, blueprints } = this.progression.state
    const view = section('Nästa expedition')
    const slots = element('div', 'hideout-equipment')
    for (const slot of keys(EQUIPMENT_LABELS)) {
      const item = inventory.items.find((candidate) => candidate.id === inventory.equipped[slot])
      const fallback =
        slot === 'melee'
          ? 'Katana'
          : slot === 'ranged' && blueprints.includes('pistol')
            ? ITEMS.pistol.label
            : 'Tom plats'
      const empty = !item && fallback === 'Tom plats'
      const icon = item?.kind ?? (slot === 'melee' ? 'katana' : slot === 'ranged' ? 'pistol' : 'armor')
      const name = item ? ITEMS[item.kind].label : fallback
      const selected = this.activeTab === 'arsenal' && !!item && this.selectedItem === item.id
      const button = choice('slot-' + slot, name, selected, () => {
        const target = item ?? inventory.items.find((candidate) => ITEMS[candidate.kind].slot === slot)
        if (!target && this.station === 'forge') {
          this.showCategory(slot === 'armor' ? 'armor' : 'weapons')
          this.root.querySelector('.hideout-filters')?.scrollIntoView({ block: 'start' })
          return
        }
        this.activeTab = 'arsenal'
        if (!target) {
          this.message = 'Smid ny utrustning i smedjan.'
          this.render()
          return
        }
        this.inspectItem(target.id, selected)
      })
      button.className = 'hideout-slot'
      button.dataset.equip = slot
      if (item) button.dataset.rarity = item.rarity.toLowerCase()
      else if (empty) button.classList.add('hideout-slot-empty')
      button.setAttribute('aria-label', EQUIPMENT_LABELS[slot] + ' · ' + name + ' · Välj utrustning')
      button.replaceChildren(
        element('small', '', EQUIPMENT_LABELS[slot]),
        art(icon),
        element('strong', '', name),
        element('span', '', item ? 'Nivå ' + item.level : empty ? 'Välj' : 'Grundvapen'),
      )
      slots.append(button)
    }
    view.append(slots)
    if (!inventory.equipped.ranged && !stats.deaths && !blueprints.includes('pistol')) {
      view.append(
        element('p', 'hideout-muted', 'Pistolen erbjuds i första kortvalet och blir din när du dör första gången.'),
      )
    }
    if (this.activeTab === 'forge') return view
    view.append(
      element(
        'p',
        'hideout-muted',
        'Du börjar med katanan och ditt valda distansvapen. Tryck på en plats för att byta eller dra dit ett föremål ur ryggsäcken.',
      ),
    )
    const rangedId = inventory.equipped.ranged
    if (rangedId) {
      const selected = this.activeAmmo()
      const ammo = element('div', 'hideout-ammo')
      const select = this.pick(
        'Ammunition till distansvapnet',
        keys(AMMUNITION).map((id) => ({
          id,
          label: AMMUNITION[id].label,
        })),
      )
      select.id = 'hideout-ammo-select'
      select.dataset.campAction = 'ammo'
      select.value = selected
      select.addEventListener('change', () => {
        if (isAmmo(select.value)) this.selectAmmo(rangedId, select.value)
      })
      const label = element('label', '', 'Ammunition')
      label.htmlFor = select.id
      const ranged = inventory.items.find((item) => item.id === rangedId)
      const rune = inventory.items.find((item) => item.id === ranged?.runeId)
      const inherent: Partial<Record<ItemKind, string>> = { sun: 'eld', frost: 'is', storm: 'el', prism: 'el' }
      const fixed = ranged && inherent[ranged.kind]
      const detail = fixed
        ? ITEMS[ranged.kind].label + ' behåller sitt element (' + fixed + ').'
        : selected === 'standard' && rune
          ? ITEMS[rune.kind].label + ' styr standardammunitionens element.'
          : AMMUNITION[selected].description
      const description = element('p', 'hideout-muted', detail)
      description.id = 'hideout-ammo-description'
      select.setAttribute('aria-describedby', description.id)
      label.prepend(art('ammo-' + selected, 'hideout-emblem'))
      ammo.append(label, select, description)
      view.append(ammo)
    }
    return view
  }

  private renderInventory(forge: boolean) {
    const inventory = this.progression.state.inventory
    const count = inventory.items.length
    const pageCount = Math.max(1, Math.ceil(count / INVENTORY_PAGE_SIZE))
    this.inventoryPage = Math.min(this.inventoryPage, pageCount - 1)
    const first = this.inventoryPage * INVENTORY_PAGE_SIZE
    const items = inventory.items.slice(first, first + INVENTORY_PAGE_SIZE)
    const equipped = new Set(Object.values(inventory.equipped))
    const view = section(
      'Ryggsäck · ' + count,
      forge
        ? 'Välj ett föremål för att förbättra det eller montera delar.'
        : 'Besök smedjan för att förbättra utrustningen.',
      'bag',
    )
    const grid = element('div', 'hideout-pack')
    grid.setAttribute('aria-label', 'Föremål i ryggsäcken')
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
      this.drag(button, item)
      button.dataset.campAction = `item-${item.id}`
      button.dataset.rarity = item.rarity.toLowerCase()
      button.dataset.equipped = String(equipped.has(item.id))
      button.dataset.mounted = String(mounted.has(item.id))
      button.setAttribute('aria-pressed', String(this.selectedItem === item.id))
      const label = `${ITEMS[item.kind].label}, ${RARITY_LABELS[item.rarity]}, nivå ${item.level}${equipped.has(item.id) ? ', utrustad' : ''}`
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
        this.action('inventory-prev', 'Föregående', () => navigate(-1), this.inventoryPage === 0),
        element('span', 'hideout-muted', `${this.inventoryPage + 1} / ${pageCount}`),
        this.action('inventory-next', 'Nästa', () => navigate(1), this.inventoryPage >= pageCount - 1),
      )
      view.append(pages)
    }
    const selected = items.find((item) => item.id === this.selectedItem)
    if (selected) {
      const active = equipped.has(selected.id)
      const state = active ? ' · Utrustad' : mounted.has(selected.id) ? ' · Monterad' : ''
      const description = `${RARITY_LABELS[selected.rarity]} · Grad ${selected.tier} · Nivå ${selected.level}${state}`
      const details = row(ITEMS[selected.kind].label, description, selected.kind, active ? 'done' : 'ready')
      details.view.classList.add('hideout-selected')
      details.view.dataset.rarity = selected.rarity.toLowerCase()
      details.text.append(element('span', 'hideout-detail', ITEM_GUIDE[selected.kind]))
      const slot = ITEMS[selected.kind].slot
      if (equipmentSlot(slot)) {
        if (!active) details.actions.append(this.equipButton(selected))
        const alternatives = inventory.items.filter(
          (candidate) => ITEMS[candidate.kind].slot === slot && candidate.id !== selected.id,
        )
        if (active && alternatives.length) {
          const picker = this.pick(
            'Byt ' + EQUIPMENT_LABELS[slot].toLowerCase(),
            alternatives.map((candidate) => ({
              id: candidate.id,
              label:
                ITEMS[candidate.kind].label + ' · ' + RARITY_LABELS[candidate.rarity] + ' · Nivå ' + candidate.level,
            })),
          )
          const change = element('div', 'hideout-actions')
          change.append(
            picker,
            this.action(
              'change-' + slot,
              'Byt',
              () => {
                if (!this.progression.equip(picker.value)) return false
                this.selectedItem = picker.value
                this.inventoryPage = Math.floor(
                  inventory.items.findIndex((candidate) => candidate.id === picker.value) / INVENTORY_PAGE_SIZE,
                )
                return true
              },
              false,
              'Startutrustningen är uppdaterad.',
            ),
          )
          details.view.append(change)
        }
      }
      view.append(details.view)
      if (slot === 'ranged' || slot === 'melee') {
        const deck = element('section', 'inspect-deck')
        const amount = Object.keys(selected.mods).length + Number(!!selected.runeId)
        deck.innerHTML =
          '<header><b>3D / ' +
          ITEMS[selected.kind].label +
          '</b><span>' +
          amount +
          ' av ' +
          ((ITEMS[selected.kind].mods?.length ?? 0) + 1) +
          ' platser</span></header><canvas aria-label="Rotera föremålet med fingret"></canvas><div><button data-magnify=".8" aria-label="Zooma ut">−</button><small>Dra för att rotera</small><button data-magnify="1.25" aria-label="Zooma in">+</button></div>'
        const stat = weaponBonuses(items, selected)
        const spec = WEAPON_SPECS[weapons[selected.kind]]
        const values = [
          [
            'Skada',
            (spec.pellets > 1 ? spec.pellets + ' × ' : '') +
              (spec.damage * stat.damage).toLocaleString('sv-SE', { maximumFractionDigits: 1 }),
            stat.damage > 1,
          ],
          [
            'Intervall',
            (spec.cadence / stat.speed).toLocaleString('sv-SE', { maximumFractionDigits: 3 }) + ' s',
            stat.speed > 1,
          ],
          ...(spec.magazine
            ? [['Kapacitet', spec.magazine + stat.magazine, stat.magazine > 0]]
            : [['Skydd', selected.mods.guard ? '+10 liv' : '–', !!selected.mods.guard]]),
        ]
        const strip = element('section', 'inspect-stats')
        strip.innerHTML = values
          .map(([k, v, up]) => '<span>' + k + '<b class="' + (up ? 'improved' : '') + '">' + v + '</b></span>')
          .join('')
        deck.append(strip, element('p', 'inspect-foot', 'Vapnets värden med delar, före hjältebonusar och kort.'))
        view.append(deck)
        this.inspect?.(deck.querySelector('canvas')!, selected, items.find((i) => i.id === selected.runeId)?.kind)
      }
      if (forge) view.append(this.renderItemActions(selected, active))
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
          if (!destination || !this.root.contains(destination)) return
          const slot = ITEMS[item.kind].slot
          const base =
            destination.dataset.item ??
            this.progression.state.inventory.equipped[destination.dataset.equip as keyof typeof EQUIPMENT_LABELS]
          const before = this.progression.state
          const ok =
            slot === destination.dataset.equip
              ? this.progression.equip(item.id)
              : this.station === 'forge' &&
                base &&
                (slot === 'rune'
                  ? this.progression.socketRune(base, item.id)
                  : slot !== 'melee' &&
                    slot !== 'ranged' &&
                    slot !== 'armor' &&
                    this.progression.attachMod(base, slot, item.id))
          if (ok) this.onChange?.(before)
          this.message = ok ? 'Utrustningen är uppdaterad.' : 'Föremålet passar inte här.'
          this.render()
        },
        options,
      )
      button.addEventListener('lostpointercapture', cleanup, options)
      button.addEventListener('pointercancel', cleanup, options)
    })
  }

  private renderFittings(item: InventoryItem, mounted: Set<string>) {
    const inventory = this.progression.state.inventory.items
    const fittings = section('Delar och runor')
    const slots = [...(ITEMS[item.kind].mods ?? []), 'rune'] as const
    for (const slot of slots) {
      const rune = slot === 'rune'
      const id = rune ? item.runeId : item.mods[slot]
      const attached = inventory.find((candidate) => candidate.id === id)
      const compatible = inventory.filter(
        (candidate) => ITEMS[candidate.kind].slot === slot && !mounted.has(candidate.id),
      )
      const kind = attached?.kind ?? compatible[0]?.kind ?? keys(ITEMS).find((key) => ITEMS[key].slot === slot)!
      const emptyRune = rune && !attached && !compatible.length
      const title = emptyRune ? 'Runplats' : ITEMS[kind].label
      const detail = emptyRune ? 'Välj eld eller is' : ITEM_GUIDE[kind]
      const entry = row(title, detail, kind, attached ? 'done' : compatible.length ? 'ready' : 'locked')
      const mount = (partId?: string) =>
        rune ? this.progression.socketRune(item.id, partId) : this.progression.attachMod(item.id, slot, partId)
      if (attached) {
        entry.text.append(element('span', 'hideout-ready', 'Monterad · nivå ' + attached.level))
        entry.actions.append(
          this.action(
            rune ? 'unsocket-' + item.id : 'detach-' + item.id + '-' + slot,
            'Ta loss',
            () => mount(),
            false,
            'Föremålet ligger nu löst i ryggsäcken.',
          ),
        )
      }
      if (compatible.length) {
        const picker = this.pick(
          rune ? 'Välj runa' : 'Välj kompatibel del',
          compatible.map((part) => ({
            id: part.id,
            label: ITEMS[part.kind].label + ' · ' + RARITY_LABELS[part.rarity] + ' · Nivå ' + part.level,
          })),
        )
        const controls = element('div', 'hideout-actions')
        const insert = this.action(
          rune ? 'socket-' + item.id : 'attach-' + item.id + '-' + slot,
          attached ? 'Byt' : rune ? 'Sätt i runa' : 'Montera',
          () => mount(picker.value),
          false,
          rune ? 'Runan är infattad.' : 'Delen monterades.',
        )
        if (compatible.length === 1 && !attached) entry.actions.append(insert)
        else {
          controls.append(picker, insert)
          entry.view.append(controls)
        }
      } else if (!attached) {
        if (rune) {
          const recipes = choice('show-runes', 'Till runor', undefined, () => this.showCategory('rune'))
          entry.actions.append(recipes)
        } else {
          const cost = ITEMS[kind].cost
          entry.text.append(this.amounts(cost))
          entry.actions.append(
            this.action(
              'craft-' + item.id + '-' + slot,
              'Smid',
              () => this.progression.forge(kind),
              !this.canPay(cost),
              title + ' kan nu monteras.',
            ),
          )
        }
      }
      fittings.append(entry.view)
    }
    return fittings
  }

  private renderItemActions(item: InventoryItem, equipped: boolean) {
    const options = element('div', 'hideout-item-options')
    const actions = element('div', 'hideout-actions')
    const details = ITEMS[item.kind]
    const equippable = equipmentSlot(details.slot)
    actions.append(
      this.action(
        `upgrade-${item.id}`,
        `Uppgradera · ${item.level + 1} skrot`,
        () => this.progression.upgradeItem(item.id),
        item.level >= item.tier * 3 || !this.canPay({ scrap: item.level + 1 }),
        'Föremålet fick en ny nivå.',
      ),
      this.action(
        `ascend-${item.id}`,
        `Höj grad · ${costText({ ore: item.tier * 3, essence: item.tier * 2 })}`,
        () => this.progression.ascendItem(item.id),
        item.level < item.tier * 3 || item.tier >= 5 || !this.canPay({ ore: item.tier * 3, essence: item.tier * 2 }),
        'Föremålet har nått nästa grad.',
      ),
    )
    options.append(actions)
    if (item.tier < 5 && item.level < item.tier * 3)
      options.append(element('p', 'hideout-muted', 'Nå nivå ' + item.tier * 3 + ' för att höja graden.'))
    const inventory = this.progression.state.inventory.items
    const mounted = this.mountedIds()
    const donors = inventory.filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.kind === item.kind &&
        candidate.tier === item.tier &&
        candidate.rarity === item.rarity &&
        !mounted.has(candidate.id) &&
        !Object.values(this.progression.state.inventory.equipped).includes(candidate.id),
    )
    const nextRarity = RARITIES[RARITIES.indexOf(item.rarity) + 1]
    if (donors.length && nextRarity) {
      const picker = this.pick(
        'Välj förbrukad kopia',
        donors.map((donor, index) => ({ id: donor.id, label: `${details.label} ${index + 1} · Nivå ${donor.level}` })),
      )
      const controls = element('div', 'hideout-actions')
      controls.append(
        picker,
        this.action(
          `merge-${item.id}`,
          `Slå ihop · ${RARITY_LABELS[nextRarity]}`,
          () => this.progression.mergeItems(item.id, picker.value),
          false,
          'Kopiorna förenades.',
        ),
      )
      options.append(controls)
    }
    if (equippable) options.append(this.renderFittings(item, mounted))
    else {
      const parent = inventory.find((base) => base.runeId === item.id || Object.values(base.mods).includes(item.id))
      const compatible = inventory.filter((base) => {
        const spec = ITEMS[base.kind]
        return details.slot === 'rune' ? equipmentSlot(spec.slot) : spec.mods?.some((slot) => slot === details.slot)
      })
      const target = parent ? [parent] : compatible
      const help = parent
        ? 'Monterad på ' + ITEMS[parent.kind].label
        : target.length
          ? 'Välj utrustning för att montera ' + details.label.toLowerCase() + '.'
          : 'Smid ett kompatibelt vapen först.'
      options.append(element('p', 'hideout-muted', help))
      if (target.length) {
        const controls = element('div', 'hideout-actions')
        const picker = this.pick(
          'Välj utrustning',
          target.map((base) => ({ id: base.id, label: ITEMS[base.kind].label + ' · Nivå ' + base.level })),
        )
        const open = choice('open-base-' + item.id, 'Visa utrustning', undefined, () => this.inspectItem(picker.value))
        controls.append(picker, open)
        options.append(controls)
      }
    }
    if (!equipped && !mounted.has(item.id)) {
      const confirmation = element('details', 'hideout-salvage')
      confirmation.append(
        element('summary', '', 'Bryt ned föremålet'),
        element('p', 'hideout-muted', `${details.label} förbrukas och blir material.`),
      )
      confirmation.append(
        this.action(
          `salvage-${item.id}`,
          'Bekräfta nedbrytning',
          () => this.progression.salvageItem(item.id),
          false,
          'Material lagt i förrådet.',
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

  private pick(label: string, choices: { id: string; label: string }[]) {
    const select = element('select', 'hideout-select')
    select.setAttribute('aria-label', label)
    for (const choice of choices) {
      const option = element('option', '', choice.label)
      option.value = choice.id
      select.append(option)
    }
    return select
  }

  private renderPets() {
    const pets = this.progression.state.pets
    const hatchery = this.progression.buildInfo('hatchery').completed
    const view = section(
      'Djurhuset',
      hatchery ? 'Sköt om djuren och välj vem som följer med ut.' : 'Bygg ett djurhus för att ta hand om dina fynd.',
    )
    if (!pets.length) view.append(element('p', 'hideout-empty', 'Inga ägg ännu. Skaffa essens under en expedition.'))
    for (const pet of pets) view.append(this.renderPet(pet, hatchery))
    if (hatchery) {
      const supplies = element('div', 'hideout-actions')
      const empty = this.progression.state.resources.essence < 1
      supplies.append(
        this.action(
          'egg-mossling',
          'Kalkrävsägg · 1 essens',
          () => this.progression.findEgg('mossling'),
          empty,
          'Kalkrävsägget ligger i djurhuset.',
        ),
        this.action(
          'egg-sparkwing',
          'Gnisterägg · 1 essens',
          () => this.progression.findEgg('sparkwing'),
          empty,
          'Gnisterägget ligger i djurhuset.',
        ),
      )
      supplies.classList.add('hideout-eggs')
      for (const button of supplies.querySelectorAll('button')) button.prepend(art(button.dataset.campAction!))
      view.append(supplies)
    }
    return view
  }

  private renderPet(pet: Pet, hatchery: boolean) {
    const species = pet.species === 'mossling' ? 'Kalkräv' : 'Gnistervinge'
    const stages: Record<string, string> = { egg: 'Ägg', juvenile: 'Unge', adult: 'Vuxen' }
    const assignments: Record<string, string> = { home: 'Vila', patrol: 'Patrull', expedition: 'Expedition' }
    const entry = row(
      species,
      [stages[pet.stage], assignments[pet.assignment]].filter(Boolean).join(' · '),
      pet.stage === 'egg' ? 'egg-' + pet.species : pet.species,
      pet.assignment === 'expedition' ? 'done' : 'ready',
    )
    if (hatchery) {
      const essence = this.progression.state.resources.essence
      if (pet.stage !== 'adult') {
        const careLabel = pet.stage === 'egg' ? 'Kläck · 1 essens' : 'Mata · 1 essens'
        entry.actions.append(
          this.action(
            `care-${pet.id}`,
            careLabel,
            () => this.progression.petCare(pet.id),
            essence < 1,
            `${species} växte.`,
          ),
        )
      }
      if (pet.stage === 'adult') {
        const assignmentsList = [
          { id: 'home', label: 'Vila' },
          { id: 'patrol', label: 'Patrull' },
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
              `${species} tilldelad ${assignment.label.toLocaleLowerCase('sv-SE')}.`,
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
            'Välj förälder',
            candidates.map((candidate, index) => ({ id: candidate.id, label: `${species} ${index + 1}` })),
          )
          entry.actions.append(
            picker,
            this.action(
              `breed-${pet.id}`,
              'Avla · 3 essens',
              () => this.progression.breedPets(pet.id, picker.value),
              essence < 3,
              'Ett nytt ägg har lagts till.',
            ),
          )
        }
      }
    }
    return entry.view
  }
}
