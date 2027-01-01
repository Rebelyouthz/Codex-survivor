import { trialPowers } from './trialArms.ts'
import { isAction } from './fieldActions.ts'
import { piecesOf, SETS } from './sets.ts'
import { ARMS, CARDS, EXTRAS, MANUALS, SYNERGIES, VAULT, type CardClock, type CombatSim } from './combat.ts'
import { SEALED } from './arsenal.ts'
import { ALL_CALLING_CARDS, callingOf } from './callings.ts'
import { attuned } from './coffer.ts'
import { ceiling, fused, combinedAuto } from './mastery.ts'
import { lootIcon } from './rewards.ts'
import { blessings, timed } from './urns.ts'

/**
 * The build on the HUD: every card Liv carries, sorted by how it works.
 * Manual tools answer a button, automatic powers strike on their own clock and
 * passives are always on. Icons are plain DOM and only change with the build.
 * Dials, digits and flashes share one canvas, so a frame costs no layout.
 */
export type TrayKind = 'manual' | 'auto' | 'passive'
export interface TrayEntry {
  id: string
  icon: string
  title: string
  kind: TrayKind
  rank: number
  tint: string
  key?: string
}

const catalog = new Map(
  [...ARMS, ...MANUALS, ...EXTRAS, ...SYNERGIES, ...VAULT, ...SEALED, ...trialPowers, ...CARDS, ...ALL_CALLING_CARDS].map((card) => [
    card.id,
    card,
  ]),
)
const FIRE = '#ff9a4a',
  ICE = '#7fe3ff',
  VOLT = '#b7a2ff',
  STONE = '#ffd27a',
  LIFE = '#ff8093',
  WIND = '#8df5cf'
const tints: Record<string, string> = {
  katana: '#ff8f86',
  aura: WIND,
  meteor: FIRE,
  waterfall: ICE,
  lightning: VOLT,
  quake: STONE,
  pyre: FIRE,
  orbit: ICE,
  blades: '#cfe0ee',
  lodestar: '#ffc574',
  sunbee: '#ffe259',
  sandclock: '#75ede7',
  scythe: '#ff8f86',
  ravens: '#b3c3e6',
  hands: '#b9c89a',
  totem: '#a6e05a',
  hexes: FIRE,
  bell: ICE,
  stormheron:VOLT, saltspire:'#b9e6ef', hawkeye:'#ffd477',
  knifeflight:'#cbe9ff', stormlash:VOLT, fusepot:FIRE, skyaxe:'#e5b16a', ghostbow:WIND,
  ramshead:'#f8cb60', glassharp:'#c4acff', stonehail:STONE, dustdevil:'#efbc82', waspnest:'#dfe769',
  sunwheel: '#ffd36e',
  bonefan: '#f0d7b3',
  frostchain: ICE,
  scarab: '#cde767',
  prismray: '#d697ff',
  cinderlock:FIRE, keelbolt:STONE, hornetgun:WIND, saltshot:'#ffd98a', glacerifle:ICE,
  sawthorn:'#ff7761', veindrinker:'#ff5987', tidecoil:'#48ebdd', wraithbell:'#ca97ff', cindermaw:'#ff954d',
  emberkite:FIRE, hailwheel:ICE, thornshot:'#bcde62', voltlance:VOLT, gravechoir:LIFE,
  firefault:FIRE, glacialrift:ICE, briarwell:'#92d251', thunderhead:VOLT, twinfall:STONE,
  razorwing:'#fa6a65', soulfang:'#eb8f9c', tidefork:'#60ebef', voidloom:'#ba8cec', cindercoil:FIRE,
  bloodmill:'#df5361', redtithe:'#ff8879', floodgate:'#66c9ef', nightveil:'#9e8dff', blightpool:'#b8e760',
  bramble: '#9ddb75',
  geyser: FIRE,
  sundial: '#ffe67d',
  mire: '#96dd55',
  avalanche: ICE,
  cornered: '#ff8f86',
  splinters: '#efe2bd',
  hourglass: '#c49bff',
  tooth: STONE,
  momentum: WIND,
  windboot: '#8cccf9',
  luckycoin: '#ffd469',
  ironheart: '#fa7467',
  runeshell: '#70ddff',
  galeheart: '#ffac62',
  wildspark: '#ffdd6b',
  crossbrand: '#d792ff',
  edgewatch: '#edb06f',
  dodge: WIND,
  linger: '#ff6b62',
  nova: ICE,
  rift: VOLT,
  shock: VOLT,
  'electric-shot': VOLT,
  'cinder-step': FIRE,
  'cold-front': ICE,
  lode: VOLT,
  fault: STONE,
  vital: LIFE,
  vamp: LIFE,
  suture: LIFE,
  'second-wind': LIFE,
  dash: WIND,
  stride: WIND,
  wind: WIND,
  ember: FIRE,
  'tempo-boon': VOLT,
}
const label: Record<TrayKind, string> = { manual: 'Manual', auto: 'Auto', passive: 'Passive' }

export function cardTitle(id: string) {
  return id === 'katana' ? 'Katana' : id === 'dash' ? 'Dash' : (catalog.get(id)?.title ?? id)
}

/** Everything the run has given Liv, in a stable order: weapons, powers, then passives by age. */
export function trayEntries(sim: CombatSim, touch: boolean): TrayEntry[] {
  const entries: TrayEntry[] = []
  const levels = sim.cardLevels
  const add = (id: string, kind: TrayKind, extra: Partial<TrayEntry> = {}) =>
    entries.push({
      id,
      icon: id,
      kind,
      title: cardTitle(id),
      rank: levels[id] ?? 0,
      tint: tints[id] ?? (kind === 'passive' ? '#bfe3cf' : STONE),
      ...extra,
    })
  for (const id of sim.loadout)
    add(id, 'manual', { key: touch || sim.loadout.length < 2 || id === sim.currentWeapon ? undefined : '1' })
  if (sim.canDash) add('dash', 'manual', { key: touch ? undefined : 'Space' })
  for (const id of Object.keys(levels))
    if (levels[id] > 0 && catalog.get(id)?.kind === 'power') {
      const pair = combinedAuto(levels, id)
      if (pair?.[1] === id) continue
      add(
        id,
        'auto',
        pair
          ? {
              icon: id === 'lodestar' ? 'eclipse' : id,
              title: pair[2] + ' · ' + cardTitle(pair[0]) + ' + ' + cardTitle(pair[1]),
            }
          : {},
      )
    }
  const calling = callingOf(sim.calling)
  if (calling)
    add('calling', 'passive', { icon: 'calling-' + calling.id, title: calling.name + ' · ' + calling.gift, tint: calling.tint })
  if (sim.attuned) {
    const family = attuned.findIndex((a) => a.id === sim.attuned)
    add('attuned', 'passive', {
      icon: 'attunement-' + family,
      title: attuned[family].name,
      tint: [FIRE, ICE, VOLT, STONE, '#df94ff'][family],
    })
  }
  if (sim.garb) {
    const set = SETS[sim.garb]
    add('garb', 'passive', { icon: piecesOf(set.id)[0], title: set.id + ' · ' + set.notes[2], tint: set.tint })
  }
  for (const boon of timed)
    if (sim.blessingEnds[boon] > sim.tick)
      add(boon === 'tempo' ? 'tempo-boon' : boon, 'passive', {
        icon: blessings[boon].icon,
        title: blessings[boon].title,
      })
  for (const id of Object.keys(levels)) {
    const kind = catalog.get(id)?.kind
    if (!isAction(id) && levels[id] > 0 && (kind === 'stat' || kind === 'weapon')) add(id, 'passive')
  }
  return entries
}

/** Prioritize the equipped weapon and dash, then automatic timers. Weapons in
 * the pack have no independent cooldown. The pause report lists every card. */
export function trayLayout(entries: readonly TrayEntry[], current: string, width: number, size: number, mini: number) {
  const weapons = entries.filter(e => e.kind === 'manual' && e.id !== current && e.id !== 'dash')
  const passives = entries.filter(e => e.kind === 'passive')
  const tools = entries.length - passives.length
  // Six pixels between tools, twelve between groups. Reserve the count only
  // when something actually needs to move into the report.
  const groups = entries.some(e => e.kind === 'auto') ? 6 : 0
  const room = width - groups + 6
  const gap = 6, floor = 24
  const passiveWidth = passives.length ? passives.length * (mini + 5) + 7 : 0
  const full = Math.floor((room - passiveWidth) / tools) - gap
  if (full >= floor) return { size: Math.min(size, full), hidden: new Set<string>() }
  const compact = room - 42
  const essential = tools - weapons.length
  // Do not reserve a +N badge if a slightly smaller row already shows every timer.
  const minimum = 19
  if (!passives.length && full >= minimum) return { size: Math.min(size, full), hidden: new Set<string>() }
  const autos = entries.filter(e => e.kind === 'auto')
  const core = essential - autos.length
  // In split-screen the clock and pause controls leave very little horizontal room.
  // Keep the active weapon and dash, moving excess timers to the same pause report.
  const capacity = Math.max(core, Math.floor(compact / (minimum + gap)))
  const count = Math.min(capacity, Math.max(essential, Math.min(tools, Math.floor(compact / (floor + gap)))))
  size = Math.max(16, Math.min(size, Math.floor(compact / Math.max(1, count)) - gap))
  const show = Math.max(0, Math.floor((compact - count * (size + gap) - 7) / (mini + 5)))
  const hidden = new Set([
    ...weapons.slice(Math.max(0, count - essential)), ...autos.slice(count - core), ...passives.slice(show),
  ].map(e => e.id))
  return { size, hidden }
}

const hundredths = Array.from({ length: 200 }, (_, i) => (i / 100).toFixed(2))
/** Whole seconds down to 2, then hundredths: 3 · 2 · 1.99 · 0.10 · 0.01 · 0. */
export function countdown(seconds: number): string {
  if (!(seconds > 0)) return '0'
  if (seconds >= 2) return String(Math.floor(seconds + 1e-9))
  return hundredths[Math.max(1, Math.min(199, Math.floor(seconds * 100 + 1e-6)))]
}

/** How each tool moves when it goes off. One short, transform-only gesture per kind of attack. */
const gestures: Record<string, Keyframe[]> = {
  slash: [
    { transform: 'rotate(0)' },
    { transform: 'rotate(-58deg) scale(1.1)', offset: 0.25 },
    { transform: 'rotate(62deg) scale(1.2)', offset: 0.55 },
    { transform: 'rotate(0)' },
  ],
  recoil: [
    { transform: 'none' },
    { transform: 'translateX(-14%) rotate(-13deg) scale(1.08)', offset: 0.22 },
    { transform: 'none' },
  ],
  burst: [{ transform: 'scale(1)' }, { transform: 'scale(1.42)', offset: 0.3 }, { transform: 'scale(1)' }],
  drop: [
    { transform: 'translate(34%, -62%) scale(.8)' },
    { transform: 'translateY(6%) scale(1.24, .82)', offset: 0.45 },
    { transform: 'none' },
  ],
  wave: [
    { transform: 'translateX(-46%) skewX(22deg)' },
    { transform: 'translateX(20%) skewX(-16deg) scale(1.16)', offset: 0.5 },
    { transform: 'none' },
  ],
  jolt: [
    { transform: 'none', opacity: 1 },
    { transform: 'translate(-9%, 7%) scale(1.25)', opacity: 0.45, offset: 0.16 },
    { transform: 'translate(10%, -8%) scale(1.2)', opacity: 1, offset: 0.34 },
    { transform: 'translate(-6%, -4%) scale(1.1)', opacity: 0.6, offset: 0.52 },
    { transform: 'none', opacity: 1 },
  ],
  slam: [
    { transform: 'rotate(-44deg) translateY(-24%) scale(1.15)' },
    { transform: 'rotate(18deg) translateY(12%) scale(1.22, .92)', offset: 0.42 },
    { transform: 'none' },
  ],
  flare: [
    { transform: 'scale(1, 1)' },
    { transform: 'translateY(-14%) scale(.9, 1.5)', offset: 0.36 },
    { transform: 'scale(1, 1)' },
  ],
  circle: [{ transform: 'rotate(0) scale(1.12)' }, { transform: 'rotate(360deg) scale(1)' }],
  implode: [
    { transform: 'scale(1.3) rotate(0)' },
    { transform: 'scale(.45) rotate(200deg)', offset: 0.5 },
    { transform: 'scale(1) rotate(360deg)' },
  ],
  nudge: [{ transform: 'scale(1)' }, { transform: 'scale(1.26)', offset: 0.35 }, { transform: 'scale(1)' }],
}
const moves: Record<string, keyof typeof gestures> = {
  katana: 'slash',
  dash: 'wave',
  aura: 'burst',
  nova: 'burst',
  meteor: 'drop',
  waterfall: 'wave',
  lightning: 'jolt',
  shock: 'jolt',
  quake: 'slam',
  fault: 'slam',
  pyre: 'flare',
  'cinder-step': 'flare',
  orbit: 'circle',
  blades: 'circle',
  lodestar: 'circle',
  sunbee: 'jolt',
  sandclock: 'circle',
  scythe: 'slash',
  ravens: 'slash',
  hands: 'slam',
  totem: 'drop',
  hexes: 'flare',
  bell: 'jolt',
  stormheron:'jolt', saltspire:'drop', hawkeye:'flare',
  knifeflight:'slash', stormlash:'jolt', fusepot:'burst', skyaxe:'slam', ghostbow:'wave',
  ramshead:'slam', glassharp:'circle', stonehail:'drop', dustdevil:'implode', waspnest:'burst',
  sunwheel: 'circle',
  bonefan: 'burst',
  frostchain: 'jolt',
  scarab: 'wave',
  prismray: 'flare',
  emberkite:'flare', hailwheel:'circle', thornshot:'burst', voltlance:'jolt', gravechoir:'wave',
  firefault:'slam', glacialrift:'wave', briarwell:'circle', thunderhead:'jolt', twinfall:'drop',
  razorwing:'slash', soulfang:'implode', tidefork:'wave', voidloom:'jolt', cindercoil:'flare',
  bloodmill:'circle', redtithe:'drop', floodgate:'wave', nightveil:'implode', blightpool:'burst',
  bramble: 'slam',
  geyser: 'burst',
  sundial: 'circle',
  mire: 'implode',
  avalanche: 'drop',
  hourglass: 'circle',
  windboot: 'wave',
  luckycoin: 'flare',
  ironheart: 'jolt',
  earthdrum: 'slam',
  greenward: 'circle',
  nightglass: 'drop',
  runeshell: 'implode',
  galeheart: 'wave',
  wildspark: 'jolt',
  crossbrand: 'burst',
  edgewatch: 'flare',
  rift: 'implode',
  lode: 'implode',
}

interface Slot extends TrayEntry {
  element: HTMLElement
  move?: Animation
  x: number
  y: number
  radius: number
  square: boolean
  before: number
  /** Seconds left of the ring that marks a strike, and of the "0" that marks a recovery. */
  flash: number
  zero: number
  still: boolean
  spent: boolean
  large?: Digits
  small?: Digits
}
interface Digits {
  canvas: HTMLCanvasElement
  advance: number
  wide: number
  tall: number
  scale: number
}

const TAU = Math.PI * 2
const TOP = -Math.PI / 2
const clock: CardClock = { phase: 'steady', left: 0, total: 1 }

export class BuildTray {
  private readonly more = document.createElement('span')
  private readonly canvas = document.createElement('canvas')
  private readonly pen = this.canvas.getContext('2d')!
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  private readonly root: HTMLElement
  private readonly touch: boolean
  private slots: Slot[] = []
  private readonly sheets = new Map<string, Digits>()
  private signature = ''
  private held = ''
  private clean = true
  private measured = false

  constructor(root: HTMLElement, touch: boolean) {
    this.root = root
    this.touch = touch
    this.more.className = 'tray-more'
    this.more.hidden = true
    this.canvas.className = 'tray-dials'
    this.canvas.setAttribute('aria-hidden', 'true')
    new ResizeObserver(() => (this.measured = false)).observe(root)
    void document.fonts?.ready.then(() => {
      this.sheets.clear()
      this.measured = false
    })
  }

  reset() {
    this.signature = ''
    this.held = ''
    this.slots = []
    this.root.replaceChildren()
    this.root.hidden = true
  }

  /** A belt switch changes the highlight and key hint, not the build. Keep
   * running animations, cooldowns and the overlay attached to the same nodes. */
  private switchWeapon(current: string) {
    if (this.held === current) return true
    const previous = this.slots.find(slot => slot.id === this.held)
    const next = this.slots.find(slot => slot.id === current)
    if (!previous || !next) return false
    this.held = current
    previous.element.classList.remove('active')
    next.element.classList.add('active')
    const key = next.element.querySelector('kbd')
    if (key) previous.element.append(key)
    previous.key = next.key
    next.key = undefined
    // Overflow reserves a place for the active weapon even at the end of the belt.
    if (!this.more.hidden) this.measured = false
    return true
  }

  /** Follow changes to the build. */
  update(sim: CombatSim) {
    let signature = String(sim.canDash) + ':' + (sim.calling ?? '') + ':' + (sim.attuned ?? '') + ':' + (sim.garb ?? '')
    for (const id of sim.loadout) signature += ',' + id
    for (const id in sim.cardLevels) signature += ',' + id + sim.cardLevels[id]
    for (const boon of timed) if (sim.blessingEnds[boon] > sim.tick) signature += '+' + boon
    if (signature === this.signature && this.switchWeapon(sim.currentWeapon)) {
      if (this.root.hidden) this.show()
      return
    }
    const known = new Map(this.slots.map((slot) => [slot.id, slot]))
    const fresh = !this.signature
    this.signature = signature
    this.held = sim.currentWeapon
    const entries = trayEntries(sim, this.touch)
    const groups = (Object.keys(label) as TrayKind[]).flatMap((kind) => {
      const own = entries.filter((entry) => entry.kind === kind)
      if (!own.length) return []
      const group = document.createElement('div')
      group.className = 'tray-group'
      group.dataset.kind = kind
      const name = document.createElement('small')
      name.className = 'tray-label'
      name.textContent = label[kind]
      const row = document.createElement('div')
      row.className = 'tray-row'
      row.append(...own.map((entry) => this.slotFor(entry, sim, known.get(entry.id), fresh)))
      group.append(name, row)
      return [group]
    })
    this.slots = entries.map((entry) => this.built.get(entry.id)!)
    this.built.clear()
    this.root.replaceChildren(...groups, this.more, this.canvas)
    this.show()
  }
  private readonly built = new Map<string, Slot>()

  private show() {
    this.root.hidden = false
    this.measured = false
  }

  private slotFor(entry: TrayEntry, sim: CombatSim, old: Slot | undefined, fresh: boolean) {
    const element = old?.element ?? document.createElement('span')
    const max = entry.rank >= ceiling(entry.id)
    element.className =
      'tray-slot' +
      (entry.id === sim.currentWeapon ? ' active' : '') +
      (old?.spent ? ' spent' : '') +
      (old && !old.still ? ' cooling' : '') +
      (max ? ' mastered' : '') +
      (fused(sim.cardLevels, entry.id) ? ' fused' : '')
    element.dataset.kind = entry.kind
    element.dataset.id = entry.id
    element.style.setProperty('--tint', entry.tint)
    element.title = entry.title + (entry.rank ? ' ' + entry.rank : '')
    element.setAttribute('role', 'img')
    element.setAttribute('aria-label', element.title + ', ' + label[entry.kind].toLowerCase())
    if (!old) element.innerHTML = '<i class="tray-icon">' + lootIcon(entry.icon) + '</i>'
    else if (old.icon !== entry.icon) element.querySelector('.tray-icon')!.innerHTML = lootIcon(entry.icon)
    element.querySelector('.tray-rank')?.remove()
    element.querySelector('.tray-key')?.remove()
    if (entry.rank) {
      const rank = document.createElement('small')
      rank.className = 'tray-rank'
      rank.textContent = String(entry.rank)
      element.append(rank)
    }
    if (entry.key) {
      const key = document.createElement('kbd')
      key.className = 'tray-key'
      key.textContent = entry.key
      element.append(key)
    }
    const slot: Slot = {
      x: 0,
      y: 0,
      radius: 0,
      square: entry.kind === 'manual',
      before: 0,
      flash: 0,
      zero: 0,
      still: true,
      spent: false,
      ...old,
      ...entry,
      element,
    }
    if (!old) {
      const icon = element.querySelector<HTMLElement>('.tray-icon')!
      slot.move = icon.animate(gestures[moves[entry.id] ?? (entry.kind === 'manual' ? 'recoil' : 'nudge')], {
        duration: entry.id === 'orbit' || entry.id === 'blades' ? 620 : entry.id === 'rift' ? 480 : 340,
        easing: 'cubic-bezier(.2,.7,.3,1)',
      })
      slot.move.cancel()
    }
    // A card just taken lands on its place, so the eye learns where it lives.
    if (!fresh && !this.calm.matches && (!old || old.rank !== entry.rank))
      element.animate(
        [
          { transform: 'scale(1.9)', filter: 'brightness(2.6)' },
          { transform: 'scale(.88)', filter: 'brightness(1.5)', offset: 0.55 },
          { transform: 'none', filter: 'none' },
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' },
      )
    this.built.set(entry.id, slot)
    return element
  }

  private measure(current: string) {
    const widthAvailable = this.root.clientWidth
    if (!widthAvailable) return
    const style = getComputedStyle(this.root)
    const { size, hidden } = trayLayout(
      this.slots, current, widthAvailable - 6,
      parseFloat(style.getPropertyValue('--slot')), parseFloat(style.getPropertyValue('--mini')),
    )
    this.root.style.setProperty('--fitted', size + 'px')
    this.root.toggleAttribute('data-tight', size < 30)
    for (const slot of this.slots) slot.element.hidden = hidden.has(slot.id)
    for (const group of this.root.querySelectorAll<HTMLElement>('.tray-group'))
      group.hidden = !group.querySelector('.tray-slot:not([hidden])')
    const extra = hidden.size
    this.more.hidden = extra === 0
    if (extra) {
      this.more.textContent = '+' + extra
      this.more.title = extra + ' more · Pause to see the full build'
    }
    const box = this.root.getBoundingClientRect()
    const scale = Math.min(2, window.devicePixelRatio || 1)
    const width = Math.ceil((box.width + 2 * BLEED) * scale),
      height = Math.ceil((box.height + 2 * BLEED) * scale)
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width
      this.canvas.height = height
      this.canvas.style.width = box.width + 2 * BLEED + 'px'
      this.canvas.style.height = box.height + 2 * BLEED + 'px'
    }
    this.pen.setTransform(scale, 0, 0, scale, BLEED * scale, BLEED * scale)
    const family = style.getPropertyValue('--mono') || 'monospace'
    for (const slot of this.slots) {
      if (slot.element.hidden) continue
      const place = slot.element.getBoundingClientRect()
      slot.radius = slot.element.offsetWidth / 2
      slot.large = this.sheetFor(Math.max(9, Math.round(slot.radius * 1.02)), family, scale)
      slot.small = this.sheetFor(Math.max(8, Math.round(slot.radius * 0.82)), family, scale)
      slot.x = place.left - box.left + place.width / 2
      slot.y = place.top - box.top + place.height / 2
    }
    this.width = box.width
    this.height = box.height
    this.measured = true
  }
  private width = 0
  private height = 0

  /** Turn the dials. Runs on every drawn frame; reads the exact simulation clocks. */
  draw(sim: CombatSim, delta: number) {
    if (this.root.hidden || !this.slots.length) return
    if (!this.measured) this.measure(sim.currentWeapon)
    if (!this.measured) return
    const pen = this.pen
    if (!this.clean) pen.clearRect(-BLEED, -BLEED, this.width + 2 * BLEED, this.height + 2 * BLEED)
    this.clean = true
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i]
      if (slot.element.hidden) continue
      sim.readClock(slot.id, clock)
      const waiting = clock.phase === 'wait'
      // Rapid fire would strobe: below half a second the ring turns, but the icon stays lit.
      const brisk = clock.total < 0.5
      if (waiting && clock.left > slot.before + 0.02) {
        if (!this.calm.matches && (!brisk || slot.flash <= 0)) {
          slot.move?.cancel()
          slot.move?.play()
        }
        if (!brisk || slot.flash <= 0) slot.flash = FLASH
      }
      if (!waiting && slot.before > 0 && clock.phase !== 'active' && !brisk) slot.zero = ZERO
      slot.before = waiting ? clock.left : 0
      const still = !(waiting && !brisk)
      if (still !== slot.still) {
        slot.still = still
        slot.element.classList.toggle('cooling', !still)
      }
      const spent = clock.phase === 'spent'
      if (spent !== slot.spent) {
        slot.spent = spent
        slot.element.classList.toggle('spent', spent)
      }
      if ((spent || clock.phase === 'steady' || clock.phase === 'ready') && slot.flash <= 0 && slot.zero <= 0) continue
      this.clean = false
      this.dial(slot, brisk)
      slot.flash = Math.max(0, slot.flash - delta)
      slot.zero = Math.max(0, slot.zero - delta)
    }
  }

  private outline(slot: Slot, radius: number) {
    const pen = this.pen
    pen.beginPath()
    if (slot.square) pen.roundRect(slot.x - radius, slot.y - radius, radius * 2, radius * 2, radius * 0.3)
    else pen.arc(slot.x, slot.y, radius, 0, TAU)
  }

  private dial(slot: Slot, brisk: boolean) {
    const pen = this.pen
    const { x, y, tint } = slot
    const radius = slot.radius - 1
    const share = Math.min(1, Math.max(0, clock.left / clock.total))
    if (clock.phase === 'wait') {
      const hand = TOP + (1 - share) * TAU
      if (!brisk) {
        pen.save()
        this.outline(slot, radius)
        pen.clip()
        pen.fillStyle = 'rgba(3, 10, 14, .14)'
        pen.fillRect(x - radius, y - radius, radius * 2, radius * 2)
        // The dark slice closes clockwise behind a bright hand.
        pen.beginPath()
        pen.moveTo(x, y)
        pen.arc(x, y, radius * 1.5, hand, TOP + TAU)
        pen.closePath()
        pen.fillStyle = 'rgba(2, 7, 11, .5)'
        pen.fill()
        const tipX = x + Math.cos(hand) * radius * 1.45,
          tipY = y + Math.sin(hand) * radius * 1.45
        pen.beginPath()
        pen.moveTo(x, y)
        pen.lineTo(tipX, tipY)
        pen.globalAlpha = 0.4
        pen.strokeStyle = tint
        pen.lineWidth = 5
        pen.stroke()
        pen.globalAlpha = 1
        pen.strokeStyle = '#fff'
        pen.lineWidth = 1.2
        pen.stroke()
        pen.restore()
      }
      pen.beginPath()
      pen.arc(x, y, slot.square ? radius * 0.84 : radius, TOP, hand)
      pen.strokeStyle = tint
      pen.lineWidth = slot.kind === 'passive' ? 1.6 : 2.4
      pen.stroke()
      if (!brisk) this.digits(slot, countdown(clock.left), clock.left < 1)
    } else if (clock.phase === 'active' || clock.phase === 'count') {
      pen.beginPath()
      pen.arc(x, y, radius, TOP, TOP + share * TAU)
      pen.strokeStyle = tint
      pen.lineWidth = 2.6
      pen.stroke()
      if (clock.phase === 'active') this.digits(slot, countdown(clock.left), false)
    }
    if (slot.zero > 0 && clock.phase !== 'wait') {
      const k = slot.zero / ZERO
      this.outline(slot, radius)
      pen.globalAlpha = k * 0.55
      pen.fillStyle = tint
      pen.fill()
      pen.globalAlpha = 1
      this.digits(slot, '0', false)
    }
    if (slot.flash > 0) {
      const k = 1 - slot.flash / FLASH
      this.outline(slot, radius + k * BLEED * 0.8)
      pen.globalAlpha = (1 - k) * 0.9
      pen.strokeStyle = tint
      pen.lineWidth = 3 * (1 - k) + 0.6
      pen.stroke()
      pen.globalAlpha = 1
    }
  }

  /** Every glyph the countdown needs, drawn once per size. Racing hundredths then only copy pixels. */
  private sheetFor(size: number, family: string, scale: number): Digits {
    const name = size + '@' + scale
    const known = this.sheets.get(name)
    if (known) return known
    const canvas = document.createElement('canvas')
    const pen = canvas.getContext('2d')!
    const font = '700 ' + size * scale + 'px ' + family
    pen.font = font
    const advance = pen.measureText('0').width / scale
    const wide = Math.ceil((advance + 6) * scale),
      tall = Math.ceil((size * 1.2 + 6) * scale)
    canvas.width = wide * GLYPHS.length
    canvas.height = tall * 3
    pen.font = font
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.lineJoin = 'round'
    pen.lineWidth = 3 * scale
    pen.strokeStyle = '#02080cee'
    // Three rows: the dark outline, white digits and the warm ones of the last second.
    for (let i = 0; i < GLYPHS.length; i++) {
      const x = (i + 0.5) * wide
      pen.strokeText(GLYPHS[i], x, 0.5 * tall)
      pen.fillStyle = '#fff'
      pen.fillText(GLYPHS[i], x, 1.5 * tall)
      pen.fillStyle = '#fff3c4'
      pen.fillText(GLYPHS[i], x, 2.5 * tall)
    }
    const sheet = { canvas, advance, wide, tall, scale }
    this.sheets.set(name, sheet)
    return sheet
  }

  private digits(slot: Slot, text: string, urgent: boolean) {
    const sheet = text.length > 2 ? slot.small : slot.large
    if (!sheet) return
    this.glyphs(sheet, text, slot, 0)
    this.glyphs(sheet, text, slot, urgent ? 2 : 1)
  }

  private glyphs(sheet: Digits, text: string, slot: Slot, row: number) {
    const { canvas, advance, wide, tall, scale } = sheet
    // Digits share one width, so nothing jumps while they race. The point needs only half of it.
    const units = text.length > 2 ? text.length - 0.5 : text.length
    let x = slot.x - (units * advance) / 2
    const y = slot.y + 1 - tall / scale / 2
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i)
      const point = code === 46
      const step = point ? advance / 2 : advance
      const left = x + step / 2 - wide / scale / 2
      const cell = (point ? 10 : code - 48) * wide
      this.pen.drawImage(canvas, cell, row * tall, wide, tall, left, y, wide / scale, tall / scale)
      x += step
    }
  }
}
const GLYPHS = '0123456789.'
const BLEED = 10
const FLASH = 0.32
const ZERO = 0.16
