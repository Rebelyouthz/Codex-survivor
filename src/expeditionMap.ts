import { BROOK, BRIDGES, MILL, bankZ, deckWidth, deckLength } from './campBrook.ts'
import type { SurveyCover } from './world.ts'
import { artifactGate } from './coffer.ts'
import type { CampBearing } from './campBearing.ts'
import { CAMP_PATHS, PLOTS, SKILL_SPOT, RELIQUARY_SPOT } from './campLayout.ts'
import { campPeople, ELIAS_FIRE, eliasScene, residentAnchor } from './campPeople.ts'
import { recipeRoute } from './recipeRoute.ts'
import type { ItemKind } from './progression.ts'
import { gate, seals } from './paths.ts'
import type { CombatSim } from './combat.ts'
import { BUILDINGS, type Building, type Progression } from './progression.ts'
import { deposits, isResource, type FieldWork } from './field.ts'
import { missions } from './session.ts'
import { crossingAt } from './voyageSites.ts'
import { heroNames } from './campaign.ts'
import { chartRoad, chartSign, signDrawing, voyageAction } from './afterworldChart.ts'
import { TRIALS, outsideFlame, secondFlame, trialGuide, trialSite } from './champions.ts'
import { GRADES } from './deal.ts'
import { rarityColors } from './tablet.ts'

type Point = { x: number; y: number }
const ink = {
  objective: '#ffd068',
  passage: '#f5ae50',
  echo: '#c899ff',
  rescue: '#65e2ff',
  resident: '#ffcb82',
  chest: '#f0dcb0',
  altar: '#94ddc8',
  fire: '#ffb451',
  cold: '#86a3b0',
  secured: '#71e2b9',
  home: '#a1d9bf',
  boss: '#ff805b',
  ingredient: '#b3ec74',
  harvest: '#ffd584',
  letter: '#89ecff',
}
export type Pin = Point & { anchor: Point; type: keyof typeof ink; label: string; tint?: string; number?: number }
export function fieldPins(sim: CombatSim, field: FieldWork, echo?: Point, rescue?: Point, level = 1, study = true): Pin[] {
  const pins: Pin[] = []
  function add(p: Point, type: Pin['type'], label: string) {
    pins.push({ x: p.x, y: p.y, type, label, anchor: p })
  }
  // During boarding only movement and the landing step are live.
  if (sim.onBoard) {
    const o = sim.activeObjective
    if (o && sim.sounding) add(o, 'objective', o.label + ' · ' + sim.sounding.instruction(o, sim.tick))
    return pins
  }
  if (sim.needleActive) add(sim.vaultSite, 'echo', 'Nadir’s Needle · Hidden inscription')
  if (sim.passage) {
    add(gate, 'passage', sim.passage.clear ? 'Open passage' : 'Sealed arch')
    if (sim.witness) add(sim.witness, 'objective', 'True guest')
    if (sim.passage.archive && !sim.passage.house)
      seals.forEach((s, i) =>
        add(
          s,
          'altar',
          sim.passage!.ice
            ? sim.passage!.target === i
              ? 'Refuge'
              : 'Cold signal'
            : sim.passage!.glass
              ? ['West mirror', 'Source', 'East mirror'][i]
              : sim.passage!.wax[i]
                ? 'Wax seal'
                : 'Broken seal',
        ),
      )
  }
  const wind = sim.windLine
  if (wind && !wind.complete) {
    const n = wind.passed + 1
    const action = sim.flightAge >= 0 ? 'Fly' : sim.wingReady ? 'Dash' : sim.wingSeconds + 's'
    pins.push({ x:wind.x, y:wind.y, type:'letter', number:n, anchor:wind,
      tint:ink.letter, label:'Kindle · ' + action + ' · ' + n + '/3' })
  }
  const shrine = sim.activeShrine
  if (shrine) {
    const rarity = GRADES[shrine.grade]!
    pins.push({ x: shrine.x, y: shrine.y, anchor: shrine, type: 'altar',
      label: rarity + ' shrine · ' + shrine.benefit, tint: rarityColors[rarity] })
  }
  for (const c of sim.chests) if (!c.burst && c.phase === sim.phase && c.openedAt < 0) add(c, 'chest', 'Chest')
  for (const c of sim.caches) if (c.phase === sim.phase && c.openedAt < 0) add(c, 'chest', 'Cache')
  for (const a of sim.altars)
    if (a.phase === sim.phase && a.state === 'waiting' && a.readyAt <= sim.tick &&
        !sim.bossSpawned && !sim.guardian?.foe?.active && !sim.sounding?.choiceTitle)
      add(a, 'altar', 'Trial · ' + TRIALS[a.trial].name)
  const trial = sim.trial
  if (trial?.id === 'twin' || trial?.id === 'watch' || trial?.id === 'backdraft') {
    const site = trialSite(trial)
    const step = trial.id === 'twin' ? (secondFlame(trial) ? 2 : 1) : undefined
    pins.push({ x: site.x, y: site.y, type: 'altar', anchor: site, label: trialGuide(trial)!,
      number: step, tint: step || outsideFlame(trial) ? '#ffd36e' : '#80f7cc' })
  } else if (trial?.carrying) add(trial.altar, 'altar', 'Return the light')
  else if (trial?.id === 'ferry' || trial?.id === 'lights') {
    for (const light of trial.lights) if (!light.taken) add(light, 'altar', 'Light')
  } else if (trial?.id === 'snare') {
    for (const trap of sim.traps) {
      if (trap.phase !== sim.phase || trap.readyAt > sim.tick || trap.litAt) continue
      add(trap, 'altar', trap.kind === 'teeth' ? 'Warden Teeth' : trap.rockfall ? 'Chalk fall' : trap.kind === 'stone' ? 'Storm Stone' : 'Bloom')
    }
    for (const urn of sim.urns) if (urn.phase === sim.phase && urn.brokenAt < 0) add(urn, 'altar', 'Urn')
  }
  if (sim.perimeter) {
    if (study) add(SKILL_SPOT, 'home', 'Memory Weave')
    if (level >= artifactGate) add(RELIQUARY_SPOT, 'home', 'Reliquary')
    for (const n of field.nodes) if (!isResource(n)) add(n, 'home', BUILDINGS[n.kind as Building].label)
  }
  if (sim.guardian?.foe?.active && sim.guardian.mode !== 'dead') add(sim.guardian.foe, 'boss', 'Ringbreaker')
  const boss = sim.enemies.find((e) => e.active && e.kind === 'boss')
  if (boss && boss !== sim.guardian?.foe) add(boss, 'boss', sim.sounding ? sim.wardenName : 'Warden')
  else if (sim.activeObjective) {
    const o = sim.activeObjective
    const locked = sim.sealRemaining(o)
    const guard = o.id === 'door1' && sim.guardian && sim.guardian.mode !== 'dead'
    const status =
      locked > 0
        ? ' · ' + (sim.passageGoal(o) - sim.kills) + ' kills or ' + Math.ceil(locked) + ' s'
        : guard
          ? ' · Ringbreaker'
          : ''
    add(o, o.kind === 'passage' ? 'passage' : 'objective',
      (sim.sounding?.title(o) ?? o.label) + (status || (sim.sounding ? ' · ' + sim.sounding.instruction(o, sim.tick) : '')))
  }
  const fires = sim.fireWatch
  if (fires) {
    for (const [i, post] of fires.sites.entries()) {
      const type = i < fires.index ? 'secured' : i > fires.index ? 'cold' : 'fire'
      const status = type === 'secured' ? 'Secured' : type === 'cold' ? 'Next' : fires.heat ? 'Defend' : 'Light'
      pins.push({
        x: post.x, y: post.y, anchor: post, type, number: i + 1,
        label: 'Fire ' + (i + 1) + ' · ' + status + ' · ' + post.kills + '/' + post.needed,
      })
    }
  }
  if (!sim.sounding && echo) add(echo, 'echo', 'Echo Shard')
  if (!sim.sounding && rescue) add(rescue, 'rescue', sim.perimeter ? 'Elias · Hearth' : 'Sealed capsule')
  return pins
}
export function eliasObjective(p: Progression, sim: CombatSim, pod?: Point) {
  if (sim.sounding) return
  const seen = p.state.memories
  if (!seen.includes('elias-free')) return sim.route && sim.stage === 2 && sim.phase === 1 ? pod : undefined
  if (sim.perimeter && eliasScene(seen)) return ELIAS_FIRE
}
export function sectorName(sim: CombatSim) {
  if (sim.passage) return sim.passage.name
  if (sim.afterIndex !== undefined) return crossingAt(sim.afterIndex).places[sim.phase - 1]
  return sim.perimeter ? 'Hideout & woods' : sim.endless ? 'Endless' : missions[sim.stage - 1].places[sim.phase - 1]
}
const layers = { chest: 'Loot', altar: 'Sites', home: 'Buildings', echo: 'Echoes' }
type Layer = keyof typeof layers
// Elias keeps the rescue symbol for his first conversation at the fire.
// The sealed capsule on the expedition map remains an ordinary objective.
const resident = (pin: Pin) => pin.type === 'resident' || (pin.type === 'rescue' && pin.anchor === ELIAS_FIRE)
export class SurveyBook {
  zoom = false
  hidden = new Set<Layer>()
  recipe?: ItemKind
  private waypoint?: Point
  private visitor?: Point
  private ingredient?: Point
  get visiting() {
    return !!this.visitor
  }
  get tracking() {
    return !!(this.recipe || this.waypoint || this.visitor)
  }
  private sector?: WeakRef<CombatSim>
  private phase = -1
  private room = -1
  focus?: Pin
  clear() {
    this.visitor = undefined
    this.ingredient = undefined
    this.waypoint = undefined
    this.recipe = undefined
    this.focus = undefined
  }
  /** Both the directory and the map open a detour. Keep the original ingredient
   * while Liv walks past other deposits on the way to a conversation. */
  followResident(pin: Pin) {
    if (!resident(pin)) return false
    this.visitor = pin.anchor
    this.focus = undefined
    return true
  }
  endVisit() {
    if (!this.visitor) return false
    this.visitor = undefined
    this.focus = undefined
    return true
  }
  follow(pin: Pin) {
    if (this.visitor === pin.anchor) return this.endVisit()
    if (this.followResident(pin)) return true
    const same = !this.visitor && this.waypoint === pin.anchor
    this.clear()
    if (!same) this.waypoint = pin.anchor
    return false
  }
  track(id: ItemKind) {
    const same = this.recipe === id
    this.clear()
    if (!same) this.recipe = id
  }
  read(sim: CombatSim, field: FieldWork, profile: Progression, echo?: Point, rescue?: Point) {
    const room = sim.passage?.room ?? -1
    if (this.sector?.deref() !== sim || this.phase !== sim.phase || this.room !== room) {
      this.sector = new WeakRef(sim)
      this.phase = sim.phase
      this.room = room
      this.visitor = this.ingredient = undefined
      this.waypoint = undefined
    }
    const pins = fieldPins(sim, field, echo, rescue, profile.buildInfo('hearth').completed ? profile.state.hero.level : 0,
      profile.state.buildings.home >= BUILDINGS.home.phases.length)
    if (sim.perimeter) {
      if (this.visitor) this.visitor = residentAnchor(this.visitor, profile.state)
      for (const { spot, name, place } of campPeople(profile.state)) {
        if (spot === rescue) continue
        pins.push({ ...spot, anchor: spot, type: 'resident', label: name + ' · ' + place })
      }
    }
    if (sim.canFindArchive && !sim.needleActive) {
      const known = profile.vaultProgress(sim.stage)
      if (known) {
        const site = sim.vaultSite
        pins.push({ ...site, anchor: site, type: 'echo',
          label: known === 1 ? 'Detour · Solve inscription' : known === 2 ? 'Detour · Open vault' : 'Detour · Revisit vault' })
      }
    }
    const recipe = this.recipe && !sim.onBoard ? recipeRoute(this.recipe, profile.state, sim, field, this.ingredient) : undefined
    if (!recipe) this.recipe = undefined
    const node = recipe?.node
    this.ingredient = node
    if (node && isResource(node))
      pins.push({ x: node.x, y: node.y, type: 'ingredient', label: recipe!.target!, anchor: node })
    if (sim.perimeter) {
      const site = field.millDelivery(profile.state.workshop)
      if (site && site !== node) {
        const { name, amount } = deposits[site.kind]
        pins.push({ x: site.x, y: site.y, type: 'harvest', label: 'Waterwheel · ' + amount + ' ' + name, anchor: site })
      }
    }
    let pin = this.visitor && pins.find((a) => a.anchor === this.visitor)
    if (!pin) {
      this.visitor = undefined
      const tracked = this.waypoint ?? node
      pin = tracked && pins.find((a) => a.anchor === tracked)
      if (!pin) this.waypoint = undefined
    }
    // A sight can jump 4.9 m when Liv reaches its 1.75 m ring. Keep
    // both the next mark and the valve return visible until she leaves.
    const signal = sim.sounding?.active
    const urgent = !!(
      sim.finale ||
      sim.onBoard ||
      sim.sounding?.steppingOut ||
      (signal && !signal.complete && signal.progress > 0 &&
        (signal.x - sim.player.x) ** 2 + (signal.y - sim.player.y) ** 2 <= 7 ** 2) ||
      sim.fireWatch?.heat ||
      sim.fireWatch?.lighting ||
      sim.trial ||
      sim.passage ||
      (sim.guardian?.mode === 'dead' && sim.activeObjective?.id === 'door1') ||
      sim.guardian?.foe?.active ||
      pins.some((a) => a.type === 'boss')
    )
    this.focus = urgent ? undefined : pin
    const visible = pins.filter((p) => p === pin || !this.hidden.has(p.type as Layer))
    return {
      pins: visible,
      recipe,
      pin,
      urgent,
      layers: (Object.keys(layers) as Layer[]).filter((layer) => pins.some((p) => p.type === layer)),
    }
  }
}

// Cache the outline rather than sampling both banks on every map refresh.
const bank = Array.from({ length: 41 }, (_, i) => BROOK.west + (BROOK.east - BROOK.west) * i / 40)
const water = [
  ...bank.map(x => ({ x, y: bankZ(x, -1) })),
  ...bank.reverse().map(x => ({ x, y: bankZ(x, 1) })),
]
/** North is -y, matching the compass. Use the same metre scale for both axes. */
export function drawSurvey(
  canvas: HTMLCanvasElement,
  sim: CombatSim,
  pins: Pin[],
  target?: Point,
  zoom = false,
  cover: readonly SurveyCover[] = [],
  onPin?: (pin: Pin, x: number, y: number) => void,
  route?: readonly Point[],
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width,
    small = w < 300,
    radius = sim.arenaRadius
  const span = w * 0.44,
    scale = (span / radius) * (zoom ? 2 : 1),
    u = small ? 1 : 2.1
  const cx = w / 2 - (zoom ? sim.player.x * scale : 0),
    cy = w / 2 - (zoom ? sim.player.y * scale : 0)
  const x = (p: Point) => cx + p.x * scale,
    y = (p: Point) => cy + p.y * scale
  const factor = (p: Point) =>
    zoom ? Math.min(1, (span - u * 9) / (Math.hypot(p.x - sim.player.x, p.y - sim.player.y) * scale || 1)) : 1
  const disc = (a: number, b: number, r: number, color: string, outline = '') => {
    ctx.beginPath()
    ctx.arc(a, b, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    if (outline) {
      ctx.strokeStyle = outline
      ctx.lineWidth = u
      ctx.stroke()
    }
  }
  ctx.clearRect(0, 0, w, w)
  disc(w / 2, w / 2, w * 0.49, '#071617ed', '#caa576')
  disc(w / 2, w / 2, w * 0.44, '#12292b', '#547575')
  ctx.save()
  ctx.clip()
  if (zoom) disc(cx, cy, radius * scale, '#153536', '#b29160')
  ctx.beginPath()
  for (let n = 0; n < radius; n += 10) {
    for (const dir of [-1, 1]) {
      const d = dir * n * scale
      ctx.moveTo(cx + d, 0)
      ctx.lineTo(cx + d, w)
      ctx.moveTo(0, cy + d)
      ctx.lineTo(w, cy + d)
    }
  }
  ctx.lineWidth = u * 0.75
  ctx.strokeStyle = '#6e9a973c'
  ctx.stroke()
  if (!small) {
    for (const item of cover) {
      if (item.kind === 'site') continue
      const a = cx + item.x * scale,
        b = cy + item.z * scale
      const r = Math.max(u * 1.35, item.radius * scale)
      if (item.kind === 'tree') {
        disc(a, b, r * 1.55, '#60967752')
        disc(a, b, r * 0.64, '#94bf9766')
      } else {
        disc(a, b, r, item.kind === 'rock' ? '#9eacac5c' : '#88dce088', '#c9dded2e')
      }
    }
    if (sim.perimeter) {
      ctx.beginPath()
      for (const path of CAMP_PATHS) {
        ctx.moveTo(cx + path[0][0] * scale, cy + path[0][1] * scale)
        for (let i = 1; i < path.length; i++) ctx.lineTo(cx + path[i][0] * scale, cy + path[i][1] * scale)
      }
      ctx.strokeStyle = '#d4bb8499'
      ctx.lineWidth = Math.max(u, scale * 0.48)
      ctx.stroke()
      ctx.lineWidth = u
      ctx.beginPath()
      for (const v of water) ctx.lineTo(x(v), y(v))
      ctx.fillStyle = '#327a83'
      ctx.fill()
      const bridge = BRIDGES[0], bw = deckWidth(bridge), bl = deckLength(bridge)
      ctx.fillStyle = '#bd9054'
      ctx.strokeStyle = '#ffd9a1'
      ctx.beginPath()
      ctx.rect(cx + (bridge - bw / 2) * scale, cy + (MILL.z - bl / 2) * scale, bw * scale, bl * scale)
      ctx.fill()
      ctx.stroke()
      for (const plot of Object.values(PLOTS)) {
        ctx.save()
        ctx.translate(cx + plot.x * scale, cy + plot.z * scale)
        ctx.rotate(plot.angle)
        ctx.fillStyle = '#d5bc7944'
        ctx.strokeStyle = '#d5bc7999'
        ctx.beginPath()
        ctx.rect((-plot.width * scale) / 2, (-plot.depth * scale) / 2, plot.width * scale, plot.depth * scale)
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      }
    }
    for (const trap of sim.traps)
      if (!sim.onBoard && trap.phase === sim.phase) disc(x(trap), y(trap), scale * 1.1, '#d973431f', '#dc744780')
  }
  if (sim.sounding) {
    chartRoad(ctx, sim, small, cx, cy, scale, cover)
    if (sim.onBoard || (!target && !sim.trial)) target = sim.activeObjective
    const valve = sim.activeObjective
    if (sim.sounding.choiceTitle && valve === target) target = undefined
    else if (sim.sounding.steppingOut && valve && valve === target) {
      // The centre of the vent is where the player needs to leave.
      disc(x(valve), y(valve), scale * 2.6, '#e1935533', '#efbe79')
      target = undefined
    }
  }
  const p = sim.player
  if (target) {
    ctx.beginPath()
    ctx.moveTo(x(p), y(p))
    if (route) for (const step of route) ctx.lineTo(x(step), y(step))
    else ctx.lineTo(x(target), y(target))
    ctx.setLineDash([3 * u, 3 * u])
    ctx.strokeStyle = '#ffdfa9'
    ctx.lineWidth = 1.3 * u
    ctx.stroke()
    ctx.setLineDash([])
  }
  for (const e of sim.enemies)
    if (!sim.onBoard && e.active && e.kind !== 'boss') {
      disc(x(e), y(e), small ? 1.9 : 4, '#fa796b')
    }
  ctx.restore()
  if (!small) {
    ctx.save()
    ctx.translate(w / 2, w / 2)
    for (let i = 0; i < 64; i++) {
      ctx.rotate(Math.PI / 32)
      if ((i + 1) % 16 === 0) continue
      ctx.beginPath()
      ctx.moveTo(0, -w * 0.486)
      ctx.lineTo(0, -w * ((i + 1) % 4 === 0 ? 0.466 : 0.478))
      ctx.strokeStyle = (i + 1) % 4 === 0 ? '#d6b77d' : '#779086'
      ctx.lineWidth = u * 0.7
      ctx.stroke()
    }
    ctx.restore()
    ctx.font = 'bold 20px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#bcab8b'
    ctx.fillText('W', w * 0.036, w / 2)
    ctx.fillText('E', w * 0.964, w / 2)
    ctx.fillText('S', w / 2, w * 0.964)
  }
  const labels = {
    ingredient: '✦',
    harvest: '◆',
    letter: '◇',
    objective: '!',
    passage: '↓',
    echo: '◆',
    rescue: '+',
    resident: '',
    boss: '!',
    home: '⌂',
    chest: '▪',
    altar: '△',
    fire: '◆',
    cold: '◇',
    secured: '✓',
  }
  for (const pin of pins) {
    const f = factor(pin)
    if (f < 1 && pin !== target && pin.anchor !== target) continue
    const a = w / 2 + (x(pin) - w / 2) * f,
      b = w / 2 + (y(pin) - w / 2) * f,
      r = (pin.tint || pin.number ? 7 : pin.type === 'chest' || pin.type === 'home' || pin.type === 'altar' || pin.type === 'resident' ? 5 : 9) * u
    if (sim.sounding?.choice && pin.anchor === sim.activeObjective) {
      // Both bearings belong to one pin. A single plate is an optional
      // detour, so leave a dot on the ordinary path through the centre.
      const centre = sim.sounding.route[sim.phase-1], marks = sim.sounding.choice.marks
      // At the triggering position, clear the hero (6), the emblem
      // (3.5), both outlines (1) and a pixel of water between them.
      const gap = 11.5 * u
      onPin?.(pin, x(centre), y(centre))
      if (marks.length === 1) disc(x(centre), y(centre), 3.5*u, '#ffeec5', '#193035')
      for (const mark of marks) {
        const k = Math.max(scale,gap / Math.hypot(mark.x,mark.y))
        const mx = x(centre)+k*mark.x, my = y(centre)+k*mark.y
        onPin?.(pin, mx, my)
        disc(mx, my, 3.5*u, mark.cool ? '#87e7ff' : '#ffb060', '#132735')
      }
      continue
    }
    onPin?.(pin, a, b)
    disc(a, b, r, pin.tint ?? ink[pin.type], '#09191c')
    if (pin.type === 'resident') {
      disc(a, b - r * 0.3, r * 0.31, '#061d23')
      ctx.beginPath()
      ctx.arc(a, b + r * 0.65, r * 0.55, Math.PI, 2 * Math.PI)
      ctx.fill()
      continue
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + r * 1.6 + 'px sans-serif'
    ctx.fillStyle = '#061d23'
    ctx.fillText(pin.number ? String(pin.number) : pin.tint ? '✦' : labels[pin.type], a, b + 0.5 * u)
  }
  if (target) {
    const f = factor(target)
    disc(w / 2 + (x(target) - w / 2) * f, w / 2 + (y(target) - w / 2) * f, 12 * u, 'transparent', '#fff4ba')
  }
  disc(x(p), y(p), 6 * u, '#72ffdc', '#0b1c22')
  disc(x(p), y(p), 2.6 * u, '#fff')
  ctx.font = 'bold ' + (small ? 14 : 27) + 'px monospace'
  ctx.fillStyle = '#fae1ac'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('N', w / 2, w * 0.043)
}

export function mapView(
  sim: CombatSim,
  book: SurveyBook,
  read: () => ReturnType<SurveyBook['read']>,
  goal: Point | undefined,
  onTrack: (keepCampJob: boolean) => void,
  cover: readonly SurveyCover[] = [],
  guide?: CampBearing,
) {
  const node = document.createElement('section')
  const site = sim.afterIndex === undefined ? undefined : crossingAt(sim.afterIndex)
  const hero = site ? heroNames[sim.fieldHero] : 'Liv'
  node.className = site ? 'sector-map voyage-map' : 'sector-map'
  const d = (p: Point) => Math.ceil(Math.hypot(p.x - sim.player.x, p.y - sim.player.y))
  const bearing = (p: Point) =>
    ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
      Math.round((Math.atan2(p.x - sim.player.x, sim.player.y - p.y) * 4) / Math.PI + 8) % 8
    ]
  const create = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') => {
    const e = document.createElement(tag)
    e.className = cls
    e.textContent = text
    return e
  }
  function paint(focus = '') {
    const { pins, recipe, pin, urgent, layers: available } = read()
    const action = voyageAction(sim)
    const current = sim.onBoard ? action?.point : goal ?? (!sim.trial ? action?.point : undefined)
    const target = book.focus ?? current
    const anchor = book.focus?.anchor ?? current
    const route = guide && anchor ? guide.route(sim.player, anchor) : undefined
    const chart = create('div', 'survey-plot'),
      bearings = create('div', 'bearings')
    const canvas = create('canvas', '')
    canvas.width = canvas.height = 660
    canvas.setAttribute('aria-label', (site ? sectorName(sim) : 'Sector map') + ', north up')
    const controls = create('div', 'survey-controls')
    const buttons = new Map<string, HTMLButtonElement>()
    const control = (name: string, text: string, pressed: boolean, change: () => void) => {
      const b = create('button', 'map-tool', text)
      b.type = 'button'
      b.setAttribute('aria-pressed', String(pressed))
      b.onclick = () => {
        change()
        paint(name)
      }
      buttons.set(name, b)
      return b
    }
    controls.append(
      control('zoom', book.zoom ? '2× · ' + hero : '1× · Area', book.zoom, () => {
        book.zoom = !book.zoom
      }),
    )
    for (const name of available) {
      controls.append(
        control(name, layers[name], !book.hidden.has(name), () => {
          if (book.hidden.has(name)) book.hidden.delete(name)
          else book.hidden.add(name)
        }),
      )
    }
    const key = create('div', 'map-key')
    key.append('● ' + hero + '　', create('b', '', '● Hostile'), '　Grid 10 m')
    chart.append(canvas, key, controls)
    const floor = sim.passage
      ? sim.passage.archive
        ? 'Vault'
        : 'Room ' + (sim.passage.room + 1) + '/3'
      : sim.route
        ? 'Sector ' + sim.phase + '/3'
        : sim.endless
          ? 'Depth ' + sim.depth
          : 'Camp'
    if (site && action && sim.sounding) {
      const header = create('div', 'voyage-header')
      const place = create('div', 'voyage-place')
      place.append(create('span', '', site.location), create('span', '', site.coordinate))
      const report = create('div', 'voyage-order')
      const inReach = action.point && Math.hypot(action.point.x - sim.player.x, action.point.y - sim.player.y) <= 1.75
      const range = action.point && !inReach && !sim.sounding.choiceTitle && !sim.sounding.steppingOut
        ? d(action.point) + ' m ' + bearing(action.point)
        : Math.floor(100 * action.progress) + '%'
      report.append(create('b', '', action.title), create('span', '', range))
      header.append(place, report, create('div', 'voyage-hint', action.hint))
      bearings.append(header)
    } else bearings.append(create('div', 'survey-title', floor + '  /  ' + sectorName(sim)))
    if (sim.route) {
      const road = create('div', 'sector-route')
      const places = site?.places ?? missions[sim.stage - 1].places
      places.forEach((s, i) => {
        const answered = sim.sounding && i < sim.sounding.signals
        const title = answered ? '✓ ' + s : i + 1 + ' · ' + s
        const part = create('span', sim.phase === i + 1 ? 'here' : '', title)
        if (site && sim.phase === i + 1) part.setAttribute('aria-current', 'step')
        road.append(part)
      })
      bearings.append(road)
      if (site && sim.sounding) {
        const n = sim.phase - 1
        const next = sim.onBoard ? 'Return the crew to shore'
          : n === 2 ? (sim.bossSpawned || sim.gatesCleared ? '' : 'Keeper · ' + sim.wardenName)
          : (sim.objectives[n].complete ? 'Next signal · ' + site.signals[n + 1][0] : 'Next gate · ' + site.gates[n])
        const legend = create('div', 'voyage-legend')
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        svg.setAttribute('viewBox', '0 0 24 24')
        svg.setAttribute('aria-hidden', 'true')
        const silhouette = document.createElementNS(svg.namespaceURI, 'path')
        silhouette.setAttribute('d', signDrawing(sim.sounding.index, sim.phase))
        svg.append(silhouette)
        legend.append(svg, create('span', '', chartSign(sim.sounding.index, sim.phase)),
          create('span', '', 'Signals ' + sim.sounding.signals + '/3'))
        bearings.append(legend)
        if (next) bearings.append(create('div', 'voyage-next', next))
      }
      for (const shrine of sim.shrines) {
        if (sim.onBoard || shrine?.lit === undefined) continue
        const bonus = create('p', '', '✦ ' + shrine.benefit + ' · this run')
        bonus.style.color = rarityColors[GRADES[shrine.grade]!]!
        bearings.append(bonus)
      }
      const fires = sim.fireWatch
      if (fires) bearings.append(create('p', 'map-tracking',
        'Shortcut · ' + fires.kills + '/' + fires.total +
        ' kills. Light the fires in order. Keep enemies off the centre and kill them inside the ring while you stand in it. Relighting keeps your kills.'))
    }
    if (recipe) {
      const list = create('section', 'recipe-stock')
      list.append(create('strong', '', recipe.label), create('p', '', recipe.hint))
      for (const row of recipe.rows) {
        const enough = row.held + row.pack >= row.need
        const line = create('div', enough ? 'met' : 'short')
        line.append(
          create('span', '', row.label),
          create('b', '', row.held + (row.pack ? ' + ' + row.pack : '') + ' / ' + row.need),
        )
        list.append(line)
      }
      if (recipe.rows.some((row) => row.pack)) list.append(create('p', '', 'Camp + carried / required'))
      const risk = recipe.rows.filter((r) => r.risk).map((r) => r.risk + ' ' + r.label)
      if (risk.length) list.append(create('p', 'risk', 'At risk on death · ' + risk.join(', ')))
      bearings.append(list)
    }
    // The pinned row and the summary must both name the next turn around
    // the brook, even when the destination lies in another direction.
    const directions = target ?
      (guide && anchor ? guide.range(sim.player, anchor) : d(target)) + ' m ' + bearing(route?.[0] ?? target) : ''
    if (target && target !== action?.point) bearings.append(create('p', 'map-tracking', (book.focus?.label ?? 'Current objective') + ' · ' + directions))
    if (pin || recipe) {
      if (urgent && pin) bearings.append(create('p', '', 'Follow the main objective first.'))
      const label = book.visiting ? (recipe ? 'Resume recipe' : 'End visit') : recipe ? 'Stop tracking recipe' : 'Clear waypoint'
      bearings.append(
        control('clear', label, false, () => {
          const resumed = book.endVisit()
          if (!resumed) book.clear()
          onTrack(resumed)
        }),
      )
    }
    const choices = new Map<Pin, HTMLButtonElement>()
    const rows = pins.slice().sort((a, b) => d(a) - d(b))
    rows.forEach((a, i) => {
      if (a.anchor === action?.point) return // Promoted to the live order.
      const clickable = !sim.passage && ['home', 'altar', 'chest', 'echo', 'rescue', 'resident', 'harvest', 'letter'].includes(a.type)
      const row = clickable
        ? control('pin' + i, '', a === pin, () => onTrack(book.follow(a)))
        : create('div', '')
      row.className = 'pin-row'
      const dot = create('i', '')
      dot.style.background = a.tint ?? ink[a.type]
      const distance = a.anchor === anchor ? directions : d(a) + ' m ' + bearing(a)
      row.append(dot, create('span', '', (a === pin ? '✓ ' : '') + a.label), create('b', '', distance))
      if (row instanceof HTMLButtonElement) {
        row.title = a === pin
          ? (book.visiting ? 'End visit' : 'Stop tracking')
          : (resident(a) ? 'Visit ' : recipe ? 'Replace recipe with ' : 'Track ') + a.label
        choices.set(a, row)
      }
      bearings.append(row)
    })
    node.replaceChildren(chart, bearings)
    const marks: { pin: Pin; x: number; y: number }[] = []
    drawSurvey(canvas, sim, pins, target, book.zoom, cover, (pin, x, y) => marks.push({ pin, x, y }), route)
    if (choices.size)
      canvas.onclick = (event) => {
        // object-fit:contain leaves gutters in landscape. Use the actual square, at either zoom.
        const rect = canvas.getBoundingClientRect(),
          size = Math.min(rect.width, rect.height)
        if (!size) return
        const px = event.clientX - rect.left - rect.width / 2,
          py = event.clientY - rect.top - rect.height / 2
        let best = 16,
          hit: Pin | undefined
        for (const mark of marks) {
          const dx = px - (mark.x / canvas.width - 0.5) * size,
            dy = py - (mark.y / canvas.height - 0.5) * size
          const gap = Math.hypot(dx, dy)
          if (gap <= best) {
            best = gap
            hit = mark.pin
          }
        }
        if (hit) choices.get(hit)?.click()
      }
    if (focus) (buttons.get(focus) ?? buttons.get('zoom'))?.focus({ preventScroll: true })
  }
  paint()
  return node
}
