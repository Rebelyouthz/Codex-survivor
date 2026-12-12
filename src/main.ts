import { FieldWork, deposits, costText, isResource, type FieldNode } from './field'
import { FieldView } from './fieldView'
import { glyph } from './icons'
import * as THREE from 'three'
import { Actors } from './actors'
import { CombatSim, SPECIALS, type SurvivorPowerId, type WeaponId } from './combat'
import { GameInput } from './input'
import { AMMUNITION, HideoutPanel } from './hideout'
import { Progression, RARITIES, BUILDINGS, type Building, type Item, type Resource } from './progression'
import { World } from './world'
import { GameSound } from './sound'
import { connectProfile, formatTime, missions, readPreferences, reachedMilestones, writePreferences } from './session'
import './style.css'
import './hideout.css'
import './expedition.css'

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id)
  if (!found) throw new Error('Missing element: ' + id)
  return found as T
}

const settings = readPreferences()
const game = element('game')
const menu = element('main-menu')
const hud = element('hud')
const camp = element('camp')
const modal = element('modal')
const modalContent = element('modal-content')
const notice = element('notification')
const panel = element('hideout-panel')
const compactGraphics = matchMedia('(any-pointer: coarse)').matches
const audio = new GameSound()
audio.enabled = settings.sound

let renderer: THREE.WebGLRenderer
try {
  renderer = new THREE.WebGLRenderer({ antialias: !compactGraphics, powerPreference: 'high-performance' })
} catch {
  const error = document.createElement('p')
  error.className = 'modal-content'
  error.textContent =
    'Nollpunkten behöver WebGL 2. Aktivera grafikacceleration eller öppna spelet i en webbläsare med WebGL 2.'
  game.append(error)
  menu.hidden = true
  throw new Error('WebGL 2 unavailable')
}

const renderScale = Math.min(window.devicePixelRatio || 1, compactGraphics ? 1.2 : 1.5)
renderer.setPixelRatio(renderScale)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
renderer.domElement.setAttribute('aria-label', 'Nollpunktens spelvärld')
game.append(renderer.domElement)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 160)
const world = new World(scene)
const actors = new Actors(scene)
const fieldView = new FieldView(scene, element('field-labels'))
const localCamp = new FieldWork(true)
let field = localCamp
let workTarget: FieldNode | undefined
let working = false
let panelOpen = false
let needRelease = false
let lastStock = ''
let storyNext: (() => void) | undefined
const homePosition = { x: -3.1, y: 1.9 }
const bladePoint = { x: 0, y: 8 }
const floorBlade = new THREE.Group()
for (const [w, h, color, y] of [
  [0.095, 1.35, 0xdbfffe, 0.76],
  [0.41, 0.08, 0xffbf4f, 1.46],
  [0.13, 0.48, 0x67452d, 1.74],
]) {
  const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), new THREE.MeshBasicMaterial({ color }))
  piece.position.y = y
  floorBlade.add(piece)
}
floorBlade.position.set(bladePoint.x, 0, bladePoint.y)
floorBlade.rotation.z = -0.49
floorBlade.visible = false
scene.add(floorBlade)
actors.effects.blood = settings.blood
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const raycaster = new THREE.Raycaster()
const aimTarget = new THREE.Vector3()
const ndc = new THREE.Vector2()
const focus = new THREE.Vector3()
const view = new THREE.Vector3()
const capsulePosition = { x: 0, y: 17.4 }
const introPosition = { ...capsulePosition }
let introBeat: 'blade' | 'stone' | 'capsule' = 'blade'
const introRune = new THREE.Mesh(
  new THREE.TorusGeometry(0.73, 0.035, 8, 48),
  new THREE.MeshBasicMaterial({ color: 0xadffe0 }),
)
introRune.rotation.x = -Math.PI / 2
introRune.position.set(0, 0.08, 0)
introRune.visible = false
scene.add(introRune)

const storage = await connectProfile()
const progression = new Progression(storage.snapshot, storage.save)
const hideout = new HideoutPanel(panel, progression, refreshCamp)

type Screen = 'menu' | 'camp' | 'intro' | 'run'
let screen: Screen = 'menu'
let sim: CombatSim | undefined
let modalKind = ''
let selectedStage = 1
let renderedPhase = 0
let trial = false
let hudSignature = ''
let statusSignature = ''
let frameAverage = 16.7
let scaleCheckedAt = 0
let seed = 0
let runId = ''
let accumulator = 0
let shake = 0
let noticeTime = 0
let inputTime = 0
let previous = performance.now()
let modalFocus: HTMLElement | null = null

const controller = new GameInput(renderer.domElement, (x, y) => {
  const rect = renderer.domElement.getBoundingClientRect()
  ndc.set(((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2)
  raycaster.setFromCamera(ndc, camera)
  if (!raycaster.ray.intersectPlane(aimPlane, aimTarget)) return { x: 0, y: -1 }
  const position = screen === 'intro' ? introPosition : screen === 'camp' ? homePosition : sim?.player
  return { x: aimTarget.x - (position?.x ?? 0), y: aimTarget.z - (position?.y ?? 0) }
})
controller.configure({ aimDeadzone: settings.aimDeadzone, swipes: true, buttonSpecial: !settings.swipes })

function showScreen(next: Screen): void {
  screen = next
  menu.hidden = next !== 'menu'
  hud.hidden = next === 'menu'
  hud.dataset.screen = next
  panelOpen = false
  camp.hidden = true
  needRelease = true
  working = false
  workTarget = undefined
  fieldView.bind(undefined)
  floorBlade.visible = false
  for (const id of ['work', 'level-flash', 'boss-hud', 'training-progress', 'power-hud', 'objective-progress'])
    element(id).hidden = true
  element('charge-hud').hidden = next !== 'run'
  element('leave-camp').hidden = next !== 'camp'
  element('field-stock').hidden = next !== 'camp' && next !== 'run'
  introRune.visible = next === 'intro'
  notice.hidden = true
  controller.setEnabled(next !== 'menu')
  accumulator = 0
}

function showModal(kind: string, content: string, wide = false): void {
  if (modal.hidden) modalFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  modalKind = kind
  controller.setEnabled(false)
  modalContent.classList.toggle('story-box', kind === 'story' || kind === 'home')
  modalContent.classList.toggle('wide', wide)
  modalContent.classList.toggle('reward-modal', kind === 'cards')
  modalContent.innerHTML = content
  modal.hidden = false
  modalContent.querySelector<HTMLElement>('button, input')?.focus()
}

function closeModal(): void {
  modal.hidden = true
  modalKind = ''
  controller.setEnabled(screen !== 'menu' && !panelOpen)
  if (modalFocus?.isConnected && !modalFocus.closest('[hidden]')) modalFocus.focus()
  modalFocus = null
}

function updateMission(): void {
  const mission = missions[selectedStage - 1]
  element('region-title').textContent = mission.title
  element('region-location').textContent = mission.location
  element('region-coordinate').textContent = mission.coordinate
  const allowed = selectedStage <= progression.state.unlockedStage
  const start = menu.querySelector<HTMLButtonElement>('[data-action="start"]')!
  start.disabled = !allowed
  element('start-label').textContent = allowed ? 'Starta expedition' : 'Expedition låst'
  element('region-duration').textContent = allowed ? '15 MIN' : 'KLARA FÖRRA KARTAN'
  menu.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((button) => {
    const active = Number(button.dataset.stage) === selectedStage
    button.classList.toggle('chosen', active)
    button.setAttribute('aria-pressed', String(active))
  })
}

function refreshCamp(): void {
  const state = progression.state
  world.setBuildings(state.buildings)
  const endless = element<HTMLButtonElement>('endless')
  endless.disabled = state.stats.victories === 0
  endless.title = endless.disabled ? 'Klara Salisbury för att låsa upp' : 'Spela utan slut'
}

function story(speaker: 'Liv' | 'Sera', title: string, text: string, action: string, next: () => void, kind = 'story') {
  storyNext = next
  showModal(
    kind,
    '<div class="talker ' +
      speaker.toLowerCase() +
      '"></div><article><span class="kicker">' +
      title +
      '</span><h2 id="modal-heading">' +
      speaker +
      '</h2><p>' +
      text +
      '</p><button class="primary" data-action="story-next">' +
      action +
      ' <span><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16 16 4M5 4h11v11"/></svg></span></button></article>',
  )
}
function enterCamp(): void {
  closeModal()
  showScreen('camp')
  audio.start()
  sim = undefined
  actors.clear()
  world.setBiome('hideout', 11)
  world.setCapsule(-1.9, 5.25, true)
  homePosition.x = -3.1
  homePosition.y = 1.9
  field = localCamp
  fieldView.bind(field)
  refreshCamp()
  focus.set(homePosition.x, 0, homePosition.y)
  actors.idle(homePosition.x, homePosition.y, 0)
  element('hud-chapter').textContent = 'FRISTADEN'
  element('hud-place').textContent = 'Kalkbrottet'
  element('clock').textContent = 'LV ' + progression.state.hero.level
  element('phase').textContent = 'LIV · ' + progression.state.hero.xp + ' XP'
  if (!settings.firstHome) {
    settings.firstHome = true
    writePreferences(settings)
    story(
      'Sera',
      'KALKBROTTET · TIDSANKARE 02',
      'Din kapsel landade här för elva år sedan. Jag har väntat sedan dess. Röj platsen framför dig. Bryt kalkstenen, fäll en tall och tänd elden. Då kan de andra hitta oss.',
      'Kliv ut i gläntan',
      closeModal,
      'home',
    )
  }
}
function visit(station: Building) {
  controller.setEnabled(false)
  panelOpen = true
  camp.hidden = false
  element('station').textContent = BUILDINGS[station].label
  hideout.visit(station)
}
function resumeCamp() {
  camp.hidden = true
  panelOpen = false
  needRelease = true
  controller.setEnabled(true)
}
function enterMenu(): void {
  closeModal()
  sim = undefined
  actors.clear()
  showScreen('menu')
  updateMission()
}

function enterIntro(): void {
  audio.start()
  closeModal()
  showScreen('intro')
  actors.clear()
  world.setBiome('salisbury', 31)
  world.setCapsule(capsulePosition.x, capsulePosition.y, true)
  Object.assign(introPosition, capsulePosition)
  introBeat = 'blade'
  introRune.position.set(bladePoint.x, 0.08, bladePoint.y)
  floorBlade.visible = true
  setProgress('health', 100, 100)
  setProgress('guard', 70, 70)
  setProgress('xp', 0, 100)
  element('boss-hud').hidden = true
  element('training-progress').hidden = true
  element('power-hud').hidden = true
  element('loadout').replaceChildren()
  focus.set(0, 0, capsulePosition.y - 1)
  element('hud-chapter').textContent = 'PROLOG'
  element('hud-place').textContent = 'Salisbury Plain'
  element('clock').textContent = '—'
  element('phase').textContent = 'KAPSELN'
  element('objective-kind').textContent = 'HUVUDUPPDRAG'
  element('objective').textContent = 'Följ det gröna ljuset till stenen.'
  element('objective-guide').textContent = compactGraphics
    ? 'Vänster spak uppåt. Håll Använd vid cirkeln.'
    : 'Rör dig norrut och håll E vid cirkeln.'
  element<HTMLProgressElement>('objective-progress').hidden = true
  element('weapon-label').textContent = 'OBEVÄPNAD'
  element('ammo').textContent = '—'
  element('weapon-detail').textContent = ''
  story(
    'Liv',
    'PROLOG · 51°10′44″ N',
    'På insidan av glaset har någon ristat mitt namn. Under det står samma datum sjutton gånger. Jag hör en röst i radion. Hon ber mig följa ljuset norrut.',
    'Öppna kapseln',
    closeModal,
  )
}

const weapons: Record<string, WeaponId> = {
  prism: 'prism',
  frost: 'frost',
  katana: 'katana',
  pistol: 'pistol',
  shotgun: 'shotgun',
  machinegun: 'machineGun',
  launcher: 'rocket',
}

const weaponNames: Record<WeaponId, string> = {
  prism: 'Prismalans',
  frost: 'Rimfrost',
  katana: 'Katana',
  pistol: 'Pistol',
  shotgun: 'Hagelgevär',
  machineGun: 'Kulspruta',
  rocket: 'Raketkastare',
}

const powerNames: Record<SurvivorPowerId, string> = {
  rift: 'Gravitationsbrunn',
  nova: 'Polstjärna',
  aura: 'Aura',
  meteor: 'Meteor',
  waterfall: 'Vattenfall',
  lightning: 'Blixt',
}

const rarityColors: Record<string, string> = {
  Common: '#b0b5bf',
  Uncommon: '#57dc82',
  Rare: '#66a7ff',
  Epic: '#bc83ff',
  Legendary: '#ffac50',
  Mythical: '#ff687d',
}

const displayNumber = new Intl.NumberFormat('sv-SE')
const trialDuration = 120
let loadoutAmmoLabel = ''

function startRun(endless = false, short = false): void {
  progression.findBlade()
  const profile = progression.state
  if (selectedStage > profile.unlockedStage || (endless && profile.stats.victories === 0)) return
  closeModal()
  audio.start()
  showScreen('run')
  trial = short
  hudSignature = ''
  statusSignature = ''
  seed = Math.floor(Math.random() * 0x7fff_ffff)
  runId = crypto.randomUUID?.() ?? Date.now() + '-' + seed
  const ranged = profile.inventory.items.find((item) => item.id === profile.inventory.equipped.ranged)
  const melee = profile.inventory.items.find((item) => item.id === profile.inventory.equipped.melee)
  const rune = profile.inventory.items.find((item) => item.id === ranged?.runeId)
  const bladeRune = profile.inventory.items.find((item) => item.id === melee?.runeId)

  const armor = profile.inventory.items.find((item) => item.id === profile.inventory.equipped.armor)
  const armorRune = profile.inventory.items.find((item) => item.id === armor?.runeId)
  const attrs = profile.hero.attributes
  const implants = profile.hero.implants
  const optics = Number(implants.includes('infrared-optics'))
  const hydraulics = Number(implants.includes('hydraulic-legs'))
  const frame = Number(implants.includes('titan-frame'))
  const neural = Number(implants.includes('neural-link'))
  const firearm = weapons[ranged?.kind ?? 'pistol'] ?? 'pistol'
  const chosenAmmo = hideout.activeAmmo()
  const ammo =
    chosenAmmo !== 'standard'
      ? chosenAmmo
      : rune?.kind === 'ember-rune'
        ? 'fire'
        : rune?.kind === 'frost-rune'
          ? 'ice'
          : 'standard'
  loadoutAmmoLabel = AMMUNITION[ammo]?.label ?? 'Standard'
  const quality = (item?: Item) => (item ? (item.level - 1) * 0.055 + RARITIES.indexOf(item.rarity) * 0.08 : 0)
  const fitted = (item?: Item) =>
    profile.inventory.items
      .filter((part) => part.id === item?.runeId || Object.values(item?.mods ?? {}).includes(part.id))
      .reduce((bonus, part) => bonus + quality(part) * 0.5, 0)
  const bonuses = (item?: Item) => ({
    damage: 1 + quality(item) + fitted(item) + Number(!!(item?.mods.edge || item?.mods.barrel)) * 0.12,
    speed: item?.mods.wrap || item?.mods.muzzle ? 1.12 : 1,
    magazine: item?.mods.magazine ? 4 : 0,
    precision: item?.mods.sight ? 0.68 : 1,
  })
  field = new FieldWork(false)
  fieldView.bind(field)
  sim = new CombatSim({
    expedition: true,
    discoveries: profile.research,
    skills: profile.hero.skills,
    favorite: ranged ? firearm : undefined,
    bonuses: { katana: bonuses(melee), [firearm]: bonuses(ranged) },
    stage: selectedStage,
    seed,
    endless,
    duration: trial ? trialDuration : undefined,
    trainingOpening: trial,
    traceScenery: (x0, y0, x1, y1, power) => {
      const hit = field.contact(x0, y0, x1, y1)
      const reach = hit?.fraction ?? 1
      const obstruction = world.impact(x0, y0, x0 + (x1 - x0) * reach, y0 + (y1 - y0) * reach, power)
      if (obstruction !== undefined) return reach * obstruction
      if (!hit) return
      const n = hit.node
      if (n.pulse <= 0.1) {
        n.pulse = 0.23
        n.yaw = Math.atan2(x1 - x0, y1 - y0)
        world.workImpact(n.x, n.y, n.kind === 'wood')
      }
      return reach
    },
    bladeElement: bladeRune?.kind === 'ember-rune' ? 'fire' : bladeRune?.kind === 'frost-rune' ? 'ice' : undefined,
    maxHealth:
      100 +
      Number(!!armorRune) * 8 +
      Math.round(quality(armor) * 38) +
      Number(!!melee?.mods.guard) * 10 +
      attrs.vitality * 6 +
      frame * 20 +
      (armor ? 12 + armor.level * 2 : 0),
    moveSpeed: 6 + attrs.agility * 0.11 + hydraulics * 0.45,
    damageMultiplier:
      1 +
      attrs.strength * 0.045 +
      attrs.precision * 0.015 +
      optics * 0.07 +
      RARITIES.indexOf(profile.hero.rarity) * 0.035,
    pet: profile.pets.some((pet) => pet.assignment === 'expedition'),
    ammo,
    dashMultiplier:
      1 + Number(!!melee?.mods.sheath) * 0.16 + Number(profile.hero.skills.includes('dash')) * 0.22 + hydraulics * 0.2,
    attackSpeed: 1 + neural * 0.12 + Number(Boolean(ranged?.mods.magazine)) * 0.06,
  })
  actors.clear()
  world.removeCapsule()
  renderedPhase = 0
  changePhase()
  focus.set(sim.player.x, 0, sim.player.y)
  updateHud()
  toast(
    endless
      ? 'Endless · överlev så länge du kan'
      : compactGraphics
        ? 'Styr med vänster. Dra höger spak för att hugga.'
        : 'Sikta med musen och håll vänster musknapp.',
  )
}

function changePhase(): void {
  if (!sim || renderedPhase === sim.phase) return
  renderedPhase = sim.phase
  const mission = missions[sim.stage - 1]
  const biome = mission.biomes[renderedPhase - 1]
  if (biome) world.setBiome(biome, seed)
  element('hud-chapter').textContent = sim.endless
    ? 'ENDLESS'
    : trial
      ? 'SNABBSTRID · SALISBURY'
      : mission.title.toUpperCase()
  element('hud-place').textContent = mission.places[renderedPhase - 1]
  if (!trial && !sim.endless && renderedPhase > 1) {
    const transmissions = [
      [
        'Det finns avtryck efter händer i kalken. Alla är mina. En av dem är så liten att den bara kan tillhöra ett barn.',
        'Meridian har märkt varje platta med ett årtal. På den sista står det år jag föddes. Vem har minnena kommit ifrån?',
      ],
      [
        'Sanden är glas. Under den ser jag ett rum fullt av kapslar. I varje kapsel sover någon jag känner.',
        'Pyramiden är en sändare. Signalen går rakt genom jorden. Sera svarar från andra sidan innan jag hunnit ropa.',
      ],
      [
        'Jag hittade bandet från polarexpeditionen. I bakgrunden sjunger du samma sång som när jag var liten.',
        'Under isen finns en himmel till. Meridian vill återställa världen till dagen före min födelse. Då försvinner jag.',
      ],
    ]
    story(
      sim.stage === 3 ? 'Sera' : 'Liv',
      mission.places[renderedPhase - 1].toUpperCase(),
      transmissions[sim.stage - 1][renderedPhase - 2],
      'Fortsätt',
      closeModal,
    )
  }
}

function toast(message: string): void {
  notice.textContent = message
  notice.hidden = false
  noticeTime = performance.now() + 3000
}

function updateHud(): void {
  if (!sim) return
  const player = sim.player
  const time = formatTime(sim.elapsed)
  element('clock').textContent = time
  element('phase').textContent = sim.endless ? 'ÖVERLEVNAD' : 'SEKTOR ' + sim.phase + ' / 3'
  element('score').textContent = displayNumber.format(sim.score)
  element('combo').textContent = '×' + sim.multiplier + ' · KEDJA ' + sim.combo
  element('health-number').textContent = Math.ceil(player.health) + ' / ' + player.maxHealth
  setProgress('health', player.health, player.maxHealth)
  setProgress('guard', player.guard, player.maxGuard)
  setProgress('xp', sim.xp, sim.xpRequired)
  const trainingProgress = element('training-progress')
  trainingProgress.hidden = !trial || sim.level !== 1
  if (!trainingProgress.hidden)
    trainingProgress.textContent = 'Första kraften · ' + sim.xp + '/' + sim.xpRequired + ' XP'
  element('level').textContent = 'NIVÅ ' + sim.level
  element('dash-state').textContent = player.dashCooldown > 0 ? 'DASH LADDAR' : 'DASH REDO'
  element('weapon-label').textContent = weaponNames[sim.currentWeapon].toUpperCase()
  element('ammo').textContent = sim.currentWeapon === 'katana' ? '∞' : player.magazine + ' / ' + player.reserve
  element('weapon-detail').textContent =
    player.reloadTimer > 0 ? 'LADDAR OM' : sim.currentWeapon === 'katana' ? 'NÄRSTRID' : loadoutAmmoLabel.toUpperCase()
  const objective = sim.objectives.find((task) => !task.complete)
  element('objective-kind').textContent = objective?.kind === 'ore' ? 'SIDOUPPDRAG · BRYT MALM' : 'HUVUDUPPDRAG'
  const boss = sim.enemies.find((enemy) => enemy.active && enemy.kind === 'boss')
  element('boss-hud').hidden = !boss
  if (boss) {
    element('boss-name').textContent = ['Ringväktaren', 'Prisman', 'Kuratorn'][sim.stage - 1]
    setProgress('boss-health', boss.health, boss.maxHealth)
  }
  element('objective').textContent = boss
    ? 'Besegra ' + element('boss-name').textContent
    : (objective?.label ?? 'Överlev nästa våg.')
  if (boss) element('objective-guide').textContent = 'Tidsfönstret stängs vid ' + formatTime(sim.duration) + '.'
  else if (objective) {
    const dx = objective.x - player.x
    const dy = objective.y - player.y
    const distance = Math.hypot(dx, dy)
    const direction = ['Norr', 'Nordost', 'Öster', 'Sydost', 'Söder', 'Sydväst', 'Väster', 'Nordväst'][
      Math.round((Math.atan2(dx, -dy) * 4) / Math.PI + 8) % 8
    ]
    element('objective-guide').textContent =
      distance < 1.75 ? hold + ' för att aktivera.' : direction + ' · ' + Math.ceil(distance) + ' m'
  } else element('objective-guide').textContent = 'Håll dig i rörelse.'
  if (trial && sim.level === 1 && !boss) {
    element('objective-kind').textContent = 'FÖRSTA UPPGRADERINGEN'
    element('objective').textContent = 'Samla blå gnistor'
    element('objective-guide').textContent = compactGraphics
      ? 'Hugg med höger spak och plocka upp blå gnistor.'
      : 'Hugg med musknappen och ta de blå gnistorna.'
  }
  const bar = element<HTMLProgressElement>('objective-progress')
  bar.hidden = !objective || objective.progress <= 0
  if (objective) setProgress('objective-progress', objective.progress, objective.target)
  const weaponsKey = sim.loadout.join(',') + ':' + sim.currentWeapon
  if (hudSignature !== weaponsKey) {
    hudSignature = weaponsKey
    const loadout = element('loadout')
    loadout.replaceChildren(
      ...sim.loadout.map((id) => {
        const slot = document.createElement('span')
        slot.className = 'weapon-slot' + (id === sim?.currentWeapon ? ' active' : '')
        slot.innerHTML = glyph(id)
        slot.title = weaponNames[id]
        slot.setAttribute('aria-label', weaponNames[id])
        return slot
      }),
    )
  }
  const powers = Object.entries(sim.powerLevels).filter((entry): entry is [SurvivorPowerId, number] => entry[1] > 0)
  const powerKey = powers.map(([id, rank]) => id + rank).join(',')
  if (statusSignature !== powerKey || (powers.length && element('power-hud').hidden)) {
    statusSignature = powerKey
    const powerHud = element('power-hud')
    powerHud.hidden = powers.length === 0
    powerHud.replaceChildren(
      ...powers.map(([id, rank]) => {
        const slot = document.createElement('span')
        slot.className = 'power-slot'
        slot.dataset.power = id
        slot.title = powerNames[id] + ' ' + rank
        slot.setAttribute('aria-label', slot.title)
        if (id === 'rift' || id === 'nova') slot.innerHTML = glyph(id)
        const number = document.createElement('small')
        number.className = 'power-rank'
        number.textContent = String(rank)
        slot.append(number)
        return slot
      }),
    )
  }
}

function setProgress(id: string, value: number, max: number): void {
  const progress = element<HTMLProgressElement>(id)
  progress.max = Math.max(1, max)
  progress.value = Math.max(0, value)
}

function finishRun(outcome: 'death' | 'victory' | 'extract'): void {
  if (!sim) return
  const { score, level, stage, endless, securedLoot, elapsed, endReason } = sim
  const oldLevel = progression.state.hero.level
  const runStats = sim.kills + ' besegrade · ' + sim.wingKills + ' flygare'
  const finalOutcome = (endless || trial) && outcome === 'victory' ? 'extract' : outcome
  const secured = {
    scrap: Math.floor(securedLoot.scrap / 2),
    ore: Math.floor(securedLoot.ore / 2),
    essence: securedLoot.essence,
  }
  try {
    progression.finishRun({
      id: runId,
      relay: sim.objectives[2].complete,
      vein: sim.objectives[1].complete,
      wings: sim.wingKills,
      stage,
      outcome: finalOutcome,
      xp: Math.max(10, Math.floor(score / 110) + level * 5),
      loot: { scrap: securedLoot.scrap - secured.scrap, ore: securedLoot.ore - secured.ore },
      secured,
    })
  } catch {
    showModal(
      'save-error',
      '<h2 id="modal-heading">Rapporten behöver sparas</h2><p>Webbläsaren kunde inte skriva till spellagringen.</p><div class="modal-actions"><button class="primary" data-action="retry-save">Försök igen</button></div>',
    )
    return
  }
  const campTitle =
    endReason === 'timeout'
      ? 'Tidsfönstret stängdes'
      : finalOutcome === 'death'
        ? 'Ankaret drar dig hem'
        : finalOutcome === 'victory'
          ? 'Expeditionen är säkrad'
          : 'Tillbaka till gläntan'
  const reportTitle = trial && outcome === 'victory' ? 'Snabbstriden är vunnen' : campTitle
  enterCamp()
  const gained = progression.state.hero.level - oldLevel
  const reward = gained
    ? 'Profilnivå ' +
      progression.state.hero.level +
      ' · +' +
      gained +
      ' attributpoäng och +' +
      gained +
      ' färdighetspoäng.'
    : 'Profilnivå ' + progression.state.hero.level + ' · ' + progression.state.hero.xp + ' XP'
  if (modalKind === 'home') {
    modalContent.querySelector('p')!.textContent += ' ' + reward
    return
  }
  showModal(
    'result',
    '<span class="kicker">EXPEDITIONSRAPPORT · ' +
      formatTime(elapsed) +
      '</span><h2 id="modal-heading">' +
      reportTitle +
      '</h2><p>' +
      score.toLocaleString('sv-SE') +
      ' poäng · runnivå ' +
      level +
      '</p><p>' +
      runStats +
      '</p><p>' +
      reward +
      '</p><p>' +
      (finalOutcome === 'death' ? 'Säkrad last och erfarenhet följde med.' : 'Lasten är överförd till Hideout.') +
      '</p><div class="modal-actions"><button class="primary" data-action="close">Till Hideout</button></div>',
  )
}

function showCards(): void {
  if (!sim) return
  showModal(
    'cards',
    '<span class="kicker">RUNNIVÅ ' +
      sim.level +
      '</span><h2 id="modal-heading">Välj uppgradering</h2><div class="cards"></div>',
    true,
  )
  audio.reward()
  const grid = modalContent.querySelector('.cards')!
  for (const card of sim.cardChoices) {
    const button = document.createElement('button')
    button.className = 'upgrade-card reward-card'
    button.dataset.card = card.id
    button.style.setProperty('--rarity', rarityColors[card.rarity] ?? rarityColors.Common)
    const icon = document.createElement('span')
    icon.className = 'card-icon'
    icon.setAttribute('aria-hidden', 'true')
    icon.dataset.power = card.id
    if (!['aura', 'meteor', 'lightning', 'waterfall', 'electric-shot', 'shock'].includes(card.id))
      icon.innerHTML = glyph(card.id)
    const rank = document.createElement('small')
    rank.className = 'card-rank'
    const kind =
      card.kind === 'power'
        ? 'Automatisk'
        : card.kind === 'manual'
          ? 'Manuellt vapen'
          : card.kind === 'weapon'
            ? 'Vapenmod'
            : 'Passiv'
    rank.textContent = card.rarity + ' · ' + kind
    const name = document.createElement('strong')
    name.textContent = card.title
    const description = document.createElement('span')
    description.textContent = card.description
    if (card.id === 'lightning' || card.id === 'waterfall') {
      const partner = card.id === 'lightning' ? 'waterfall' : 'lightning'
      if (sim.powerLevels[partner]) description.textContent += ' Synergi när båda når rang 3.'
    }
    const growth = document.createElement('span')
    growth.className = 'card-growth'
    growth.textContent = card.level ? 'Rang ' + card.level + ' → ' + card.nextLevel : 'Lås upp · Rang ' + card.nextLevel
    button.append(icon, rank, name, description, growth)
    grid.append(button)
  }
  grid.querySelector('button')?.focus()
}

function showPause(background = false): void {
  const exitAction =
    screen === 'run'
      ? '<button class="secondary" data-action="extract">Extrahera</button>'
      : '<button class="secondary" data-action="menu">Huvudmeny</button>'
  showModal(
    'pause',
    `
    <span class="kicker">EXPEDITION PAUSAD</span>
    <h2 id="modal-heading">Paus</h2>
    ${background ? '<p>Expeditionen pausades när spelet hamnade i bakgrunden.</p>' : ''}
    <div class="modal-actions">
      <button class="secondary" data-action="controls">Styrning</button>
      <button class="secondary" data-action="settings">Inställningar</button>
      ${exitAction}
      <button class="primary" data-action="close">Fortsätt</button>
    </div>
  `,
  )
}

function showControls(): void {
  showModal(
    'controls',
    '<span class="kicker">KONTROLLER</span><h2 id="modal-heading">Styrning</h2><dl><dt><kbd>WASD</kbd></dt><dd>Rörelse</dd><dt><kbd>MUS</kbd></dt><dd>Sikta och attackera</dd><dt><kbd>SPACE</kbd></dt><dd>Dash</dd><dt><kbd>Q</kbd></dt><dd>Blockera. Tajma trycket för att parera.</dd><dt><kbd>F</kbd></dt><dd>Special eller finisher</dd><dt><kbd>1</kbd> <kbd>R</kbd></dt><dd>Byt vapen / ladda om</dd><dt><kbd>E</kbd></dt><dd>Håll vid mål för att interagera</dd></dl><p>På pekskärm rör du dig med vänster spak. Håll höger spak utåt för att sikta och skjuta. Svep snabbt med vänster spak för dash. Håll skölden och rikta med höger spak. Tryck på vapensymbolen vid 4, 8 eller 12 besegrade fiender för en special. Pilarna byter vapen. Håll handen vid en fyndighet eller tomt för att arbeta. Krafter du väljer under rundan utlöses automatiskt.</p><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>',
  )
}

function showSettings(): void {
  showModal(
    'settings',
    `
    <span class="kicker">PERSONLIGA VAL</span>
    <h2 id="modal-heading">Inställningar</h2>
    <label class="settings-row">Ljud <input id="sound-setting" type="checkbox"></label>
    <label class="settings-row">Kameraimpuls <input id="shake-setting" type="checkbox"></label>
    <label class="settings-row">Blodeffekter <input id="blood-setting" type="range" min="0" max="1" step=".1"></label>
    <div class="settings-row">
      <label for="aim-setting">Dödzon för höger spak</label>
      <output id="aim-value" for="aim-setting"></output>
      <input id="aim-setting" type="range" min=".10" max=".45" step=".01" aria-describedby="aim-help">
    </div>
    <p id="aim-help" class="settings-help">Dödzonen avgör hur långt du för spaken innan siktet reagerar.</p>
    <label class="settings-row">Svep även till höger för special <input id="swipe-setting" type="checkbox"></label>
    <div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>
  `,
  )
  const sound = element<HTMLInputElement>('sound-setting')
  const blood = element<HTMLInputElement>('blood-setting')
  const shakeToggle = element<HTMLInputElement>('shake-setting')
  const aim = element<HTMLInputElement>('aim-setting')
  const aimValue = element<HTMLOutputElement>('aim-value')
  const swipe = element<HTMLInputElement>('swipe-setting')
  aim.value = String(settings.aimDeadzone)
  aimValue.value = Math.round(settings.aimDeadzone * 100) + ' %'
  swipe.checked = settings.swipes
  aim.oninput = () => {
    settings.aimDeadzone = Number(aim.value)
    aimValue.value = Math.round(settings.aimDeadzone * 100) + ' %'
    controller.configure({ aimDeadzone: settings.aimDeadzone })
    writePreferences(settings)
  }
  swipe.onchange = () => {
    settings.swipes = swipe.checked
    controller.configure({ swipes: true, buttonSpecial: !settings.swipes })
    writePreferences(settings)
  }
  sound.checked = settings.sound
  blood.value = String(settings.blood)
  shakeToggle.checked = settings.shake
  sound.onchange = () => {
    audio.enabled = settings.sound = sound.checked
    if (settings.sound) audio.start()
    writePreferences(settings)
  }
  blood.oninput = () => {
    actors.effects.blood = settings.blood = Number(blood.value)
    writePreferences(settings)
  }
  shakeToggle.onchange = () => {
    settings.shake = shakeToggle.checked
    writePreferences(settings)
  }
}

function titleRunSelector(): void {
  const list = missions
    .map((mission, index) => {
      const locked = index + 1 > progression.state.unlockedStage
      return (
        '<button class="upgrade-card" data-deploy-stage="' +
        (index + 1) +
        '" ' +
        (locked ? 'disabled' : '') +
        '><small>' +
        (locked ? 'LÅST' : '15 MIN') +
        '</small><strong>' +
        mission.title +
        '</strong><span>' +
        mission.location +
        '</span></button>'
      )
    })
    .join('')
  showModal(
    'deploy',
    '<span class="kicker">UPPDRAG</span><h2 id="modal-heading">Välj expedition</h2><div class="cards">' +
      list +
      '</div><div class="modal-actions"><button class="secondary" data-action="close">Tillbaka</button></div>',
    true,
  )
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null
  if (!target || target.disabled) return
  if (target.dataset.stage) {
    selectedStage = Number(target.dataset.stage)
    updateMission()
    return
  }
  if (target.dataset.deployStage) {
    selectedStage = Number(target.dataset.deployStage)
    startRun()
    return
  }
  if (target.dataset.card && sim?.chooseCard(target.dataset.card)) {
    const power = powerNames[target.dataset.card as SurvivorPowerId]
    closeModal()
    if (sim.loadout.includes(target.dataset.card as WeaponId))
      toast(weaponNames[sim.currentWeapon] + ' · ' + SPECIALS[sim.currentWeapon].join(' / '))
    if (power)
      toast(sim.synergy ? 'Synergi · Vatten leder ström. Tätare blixtar!' : power + ' · utlöses automatiskt i strid')
    updateHud()
    return
  }
  switch (target.dataset.action) {
    case 'story-next': {
      const next = storyNext
      storyNext = undefined
      next?.()
      break
    }
    case 'walk':
      resumeCamp()
      break
    case 'prologue':
      selectedStage = 1
      enterIntro()
      break
    case 'start':
      if (!settings.firstSignal && selectedStage === 1) enterIntro()
      else startRun()
      break
    case 'trial':
      selectedStage = 1
      startRun(false, true)
      break
    case 'hideout':
      enterCamp()
      break
    case 'menu':
      enterMenu()
      break
    case 'pause':
      showPause()
      break
    case 'close':
      if (modalKind === 'pause') audio.start()
      closeModal()
      break
    case 'controls':
      showControls()
      break
    case 'settings':
      showSettings()
      break
    case 'back':
      if (screen !== 'menu') showPause()
      else closeModal()
      break
    case 'deploy':
      if (panelOpen) resumeCamp()
      titleRunSelector()
      break
    case 'endless':
      startRun(true)
      break
    case 'extract':
      finishRun('extract')
      break
    case 'retry-save':
      finishRun(sim?.status === 'dead' ? 'death' : sim?.status === 'victory' ? 'victory' : 'extract')
      break
  }
})

document.addEventListener('keydown', (event) => {
  if (event.code === 'Escape') {
    if (modalKind === 'cards' || modalKind === 'story' || modalKind === 'home') return
    if (panelOpen) {
      resumeCamp()
      return
    }
    if (modalKind) closeModal()
    else if (screen === 'intro' || screen === 'run') showPause()
    else if (screen === 'camp') enterMenu()
  }
  if (event.code === 'Tab' && !modal.hidden) {
    const items = Array.from(modalContent.querySelectorAll<HTMLElement>('button:not(:disabled), input'))
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (items.length && (event.shiftKey ? index <= 0 : index === items.length - 1)) {
      event.preventDefault()
      items[event.shiftKey ? items.length - 1 : 0].focus()
    }
  }
})

function resize(): void {
  const width = Math.max(1, game.clientWidth)
  const height = Math.max(1, game.clientHeight)
  renderer.setSize(width, height)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

document.addEventListener('visibilitychange', () => {
  accumulator = 0
  if (document.hidden && !modalKind && !panelOpen && screen !== 'menu') showPause(true)
})

window.addEventListener('resize', resize)
resize()
updateMission()
menu.inert = false
menu.removeAttribute('aria-busy')

type Location = { x: number; y: number }

function direction(p: Location, t: Location) {
  const x = t.x - p.x,
    y = t.y - p.y
  return (
    ['Norr', 'Nordost', 'Öster', 'Sydost', 'Söder', 'Sydväst', 'Väster', 'Nordväst'][
      Math.round((Math.atan2(x, -y) * 4) / Math.PI + 8) % 8
    ] +
    ' ' +
    Math.ceil(Math.hypot(x, y)) +
    ' m'
  )
}

function changeText(id: string, text: string) {
  const node = element(id)
  if (node.textContent !== text) node.textContent = text
}

const hold = compactGraphics ? 'Håll handen' : 'Håll E'
function updateField(p: Location, dt: number, interact: boolean) {
  field.update(dt)
  const aim = sim?.objectives.find((o) => !o.complete && Math.hypot(o.x - p.x, o.y - p.y) < 1.75)
  const n = aim ? undefined : field.nearest(p)
  workTarget = n
  working = false
  if (!interact) needRelease = false
  const site = n && !isResource(n) ? (n.kind as Building) : undefined
  const built = site && progression.buildInfo(site).completed
  const ready = !!aim || !!built || (!!n && field.canWork(n, progression))
  if (interact && !needRelease && n && ready) {
    if (site && built) {
      visit(site)
      return true
    }
    const before = Math.floor(n.progress)
    try {
      working = field.work(n, p, dt, progression)
    } catch {
      needRelease = true
      toast('Lagringen är full. Frigör utrymme för att spara.')
      return true
    }
    if (working && Math.floor(n.progress) > before) {
      const tree = n.kind === 'wood'
      audio.impact(tree ? 'wood' : site ? 'build' : 'stone')
      world.workImpact(n.x, n.y, tree)
      if (settings.shake) shake = 0.068
      if (n.cooldown > 0) {
        if (site) {
          refreshCamp()
          toast(
            BUILDINGS[site].label +
              ' · ' +
              (progression.buildInfo(site).completed ? 'Färdig' : progression.buildInfo(site).next),
          )
          if (progression.buildInfo(site).completed) audio.reward()
        } else if (isResource(n)) {
          const d = deposits[n.kind]
          toast('+' + d.amount + ' ' + d.name + ' · sparat i lägret')
        }
        needRelease = true
      }
    }
  }
  if (aim && interact && aim.kind === 'ore' && !needRelease) {
    const hit = aim.progress % 24 === 23
    if (hit) {
      world.workImpact(aim.x, aim.y, false)
      audio.impact('stone')
    }
  }
  const actionLabel = sim ? SPECIALS[sim.currentWeapon][Math.max(0, sim.specialTier - 1)] : ''
  controller.updateHud(
    ready,
    sim?.currentWeapon ?? 'none',
    sim?.specialTier ?? 0,
    (sim?.loadout.length ?? 0) > 1,
    sim ? 1 - sim.player.dashCooldown / 0.92 : 1,
    sim?.readiness ?? 1,
    actionLabel,
  )
  if (sim) {
    changeText('special-label', actionLabel + '  ' + Math.floor(sim.charge) + '/12')
    element('charge-bar').style.setProperty('--charge', Math.floor((sim.charge / 12) * 100) + '%')
    element('charge-hud').dataset.tier = String(sim.specialTier)
  }
  const bag = progression.state.resources
  const key = Object.values(bag).join(':')
  if (lastStock !== key) {
    lastStock = key
    element('field-stock').innerHTML = (Object.keys(deposits) as Resource[])
      .map((k) => '<span title="' + deposits[k].name + '">' + glyph(k) + ' ' + bag[k] + '</span>')
      .join('')
  }
  element('work').hidden = !n && !aim
  element('work').classList.toggle('blocked', !ready)
  const bar = element<HTMLProgressElement>('work-progress')
  bar.hidden = true
  if (n) {
    if (isResource(n)) {
      const d = deposits[n.kind]
      changeText('work-title', d.label + ' · +' + d.amount + ' ' + d.name)
      changeText(
        'work-info',
        hold + ' · ' + (n.kind === 'wood' ? 'Yxa' : 'Hacka') + ' · ' + Math.floor(n.progress) + '/' + n.hits,
      )
    } else if (site) {
      const info = progression.buildInfo(site)
      changeText('work-title', info.label + ' · ' + (info.next ?? 'Öppet'))
      changeText('work-info', (ready ? hold + '  ' : '') + costText(n, progression))
    }
    if (!built && n.progress > 0) {
      bar.hidden = false
      setProgress('work-progress', n.progress, n.hits)
    }
  } else if (aim) {
    changeText('work-title', aim.label)
    changeText('work-info', hold + (aim.kind === 'ore' ? ' · Hacka' : ' · Aktivera'))
    bar.hidden = false
    setProgress('work-progress', aim.progress, aim.target)
  }
  if (field.camp) {
    const hearth = progression.buildInfo('hearth')
    const missing =
      hearth.phase === 1 && bag.stone < 3 ? 'stone' : hearth.phase === 2 && bag.wood < 3 ? 'wood' : undefined
    const goal = missing
      ? field.nodes.find((e) => e.kind === missing && !e.cooldown)
      : field.nodes.find((e) => e.kind === 'hearth')
    changeText('objective-kind', hearth.completed ? 'FRISTADEN · BYGGMÅL' : 'UPPDRAG 01 · TÄND ELDEN')
    changeText(
      'objective',
      missing === 'stone' ? 'Bryt kalksten' : missing === 'wood' ? 'Fäll en tall' : (hearth.next ?? 'Gå till en tomt'),
    )
    changeText(
      'objective-guide',
      hearth.completed
        ? 'Vid elden finns uppdrag och färdigheter.'
        : (goal ? direction(p, goal) + ' · ' : '') + hold + ' vid målet.',
    )
  }
  return !!n
}

function toolPose(p: Location) {
  if (working && workTarget) {
    const n = workTarget
    actors.work(
      n.kind === 'wood' ? 'axe' : isResource(n) ? 'pick' : 'hammer',
      Math.atan2(n.x - p.x, n.y - p.y),
      n.progress,
    )
  } else if (sim) {
    const vein = sim.objectives[1]
    if (!vein.complete && vein.progress > 0 && Math.hypot(p.x - vein.x, p.y - vein.y) < 1.75 && miningVein)
      actors.work('pick', Math.atan2(vein.x - p.x, vein.y - p.y), vein.progress / 24)
  }
}

function exploreIntro(delta: number, now: number) {
  const cmd = controller.sample()
  const p = introPosition
  p.x = THREE.MathUtils.clamp(p.x + cmd.moveX * delta * 4.8, -11, 11)
  p.y = THREE.MathUtils.clamp(p.y + cmd.moveY * delta * 4.8, -11, 20)
  const target = introBeat === 'blade' ? bladePoint : introBeat === 'stone' ? { x: 0, y: 0 } : capsulePosition
  const close = Math.hypot(p.x - target.x, p.y - target.y) < 1.85
  introRune.position.set(target.x, 0.1, target.y)
  introRune.scale.setScalar(1 + Math.sin(now / 310) * 0.11)
  changeText(
    'objective',
    introBeat === 'blade'
      ? 'Hitta katanan på stigen'
      : introBeat === 'stone'
        ? 'Rör vid runstenen'
        : 'Återvänd till kapseln',
  )
  changeText('objective-guide', close ? hold + ' vid ljuset.' : direction(p, target) + ' · Följ det gröna ljuset')
  changeText('phase', introBeat === 'blade' ? 'KAPSELN' : introBeat === 'stone' ? 'RINGEN' : 'SIGNALEN')
  changeText('weapon-label', introBeat === 'blade' ? 'OBEVÄPNAD' : 'KATANA')
  controller.updateHud(close, 'none', 0, false, 1, 1, '')
  if (!modalKind && close && cmd.interact) {
    audio.reward()
    if (introBeat === 'blade') {
      floorBlade.visible = false
      progression.findBlade()
      introBeat = 'stone'
      story(
        'Sera',
        'RADIO · 02',
        'Du slipade den åt mig när jag fyllde sexton. Du minns väl hur man håller den? Gå vidare norrut. Stenen där inne reagerar bara på din hand.',
        'Ta katanan',
        closeModal,
      )
    } else if (introBeat === 'stone') {
      introBeat = 'capsule'
      if (settings.shake) shake = 0.7
      audio.impact('fall')
      story(
        'Liv',
        'RUNSTENEN · 03',
        'En skiva av metall snurrar under min hand. Stenen sjunker. Under marken ropar någon ”!!#^!#”. Sedan hör jag det på svenska. ”Mamma, stäng dörren.”',
        'Spring tillbaka',
        closeModal,
      )
    } else {
      story(
        'Sera',
        'TIDSANKARET · 04',
        'Jag var sexton när du gick in i ringen. Nu är jag äldre än du. Meridian skickade dig efter plattan. Varje gång de spolar tillbaka dig står min klocka kvar.',
        'Återställ minnet',
        () => {
          story(
            'Liv',
            'EXPEDITION 01 · SALISBURY',
            'Modulen bränner till i nacken. Jag minns kartan. En linje från Salisbury till Göbekli Tepe och vidare under isen. Jag minns också mitt löfte till Sera. Den här gången ska jag komma hem.',
            'Dra katanan',
            () => {
              settings.firstSignal = true
              writePreferences(settings)
              startRun()
            },
          )
        },
      )
    }
  }
  actors.explore(p.x, p.y, now / 1000, cmd.moveX, cmd.moveY, introBeat !== 'blade')
  view.set(p.x, 0, p.y + (introBeat === 'capsule' ? 1 : -1.4))
}

function walkCamp(delta: number, now: number) {
  const cmd = controller.sample(),
    p = homePosition
  if (!modalKind && !panelOpen) {
    p.x = THREE.MathUtils.clamp(p.x + cmd.moveX * delta * 5.1, -19, 14)
    p.y = THREE.MathUtils.clamp(p.y + cmd.moveY * delta * 5.1, -11, 12)
    for (const n of field.nodes) {
      if (isResource(n) || n.kind === 'hearth' || !progression.state.buildings[n.kind as Building]) continue
      const w = n.kind === 'forge' ? 2.65 : 2
      if (Math.abs(p.x - n.x) < w && p.y < n.y - 0.17 && p.y > n.y - 3.85) {
        const edge = Math.min(w - Math.abs(p.x - n.x), n.y - 0.17 - p.y, p.y - n.y + 3.85)
        if (edge === w - Math.abs(p.x - n.x)) p.x = n.x + (p.x < n.x ? -w : w)
        else p.y = p.y > n.y - 2 ? n.y - 0.17 : n.y - 3.85
      }
    }
    updateField(p, delta, cmd.interact)
    world.contact(p.x, p.y, Math.hypot(cmd.moveX, cmd.moveY))
  }
  actors.explore(p.x, p.y, now / 1000, cmd.moveX, cmd.moveY, false)
  toolPose(p)
  view.set(p.x, 0, p.y - 0.8)
}
let miningVein = false

function frame(now: number): void {
  requestAnimationFrame(frame)
  const frameTime = now - previous
  const delta = Math.min(0.085, frameTime / 1000)
  previous = now
  if (document.hidden || screen === 'menu') return
  if (compactGraphics && !modalKind && frameTime < 100) {
    frameAverage += (frameTime - frameAverage) * 0.045
    if (now - scaleCheckedAt > 2500) {
      scaleCheckedAt = now
      const scale = renderer.getPixelRatio()
      if (frameAverage > 24 && scale > 0.84) renderer.setPixelRatio(Math.max(0.82, scale - 0.12))
      else if (frameAverage < 17 && scale < renderScale) renderer.setPixelRatio(Math.min(renderScale, scale + 0.06))
    }
  }
  if (noticeTime < now) notice.hidden = true
  if (screen === 'intro') {
    exploreIntro(delta, now)
  } else if (screen === 'run' && sim) {
    const active = sim
    if (!modalKind) {
      accumulator += delta
      const step = 1 / 60
      while (accumulator >= step && (active.status === 'active' || active.status === 'surge')) {
        const input = controller.sample()
        if (active.status === 'active') {
          const near = updateField(active.player, step, input.interact)
          if (near || needRelease) input.interact = false
          miningVein = input.interact
          if (input.interact || working) {
            input.attack = false
            input.special = false
          }
        } else {
          working = false
          miningVein = false
        }
        const before = active.elapsed
        active.step(input)
        world.contact(active.player.x, active.player.y, Math.hypot(input.moveX, input.moveY))
        actors.consume(active)
        accumulator -= step
        audio.play(active.events)
        for (const event of active.events) {
          if (event.type === 'warning' && active.elapsed < 33) toast('Röd ring · lämna området eller dasha')
          if (event.type === 'charge') {
            const text = element('level-flash')
            text.textContent = 'LEVEL UP  ·  ' + event.power
            text.hidden = false
          }
          if (event.type === 'special' && event.message) toast(event.message)
          if (
            event.type === 'surge' ||
            (event.type === 'power' && event.powerId === 'meteor' && event.powerPhase === 'impact')
          ) {
            if (settings.shake) shake = 0.48
            world.workImpact(event.x, event.y, false, true)
          }
          if (settings.shake && ['explosion', 'hurt', 'parry'].includes(event.type))
            shake = Math.max(shake, event.type === 'explosion' ? 0.31 : 0.15)
          if (event.message && ['objective', 'checkpoint', 'phase'].includes(event.type)) toast(event.message)
        }
        if (active.endless) {
          for (const minute of reachedMilestones(before, active.elapsed)) {
            if (progression.awardMilestone(minute)) toast('Permanent milstolpe · ' + minute + ' min')
          }
        }
      }
      changePhase()
      if (active.status === 'cards') {
        accumulator = 0
        element('level-flash').hidden = true
        showCards()
      } else if (active.status === 'dead' || active.status === 'victory') {
        finishRun(active.status === 'dead' ? 'death' : 'victory')
      }
    }
    if (sim) {
      if (now - inputTime > 85) {
        updateHud()
        inputTime = now
      }
      actors.sync(sim, modalKind ? 0 : delta)
      toolPose(sim.player)
      view.set(sim.player.x + sim.player.aimX * 0.55, 0, sim.player.y + sim.player.aimY * 0.55)
    }
  } else {
    walkCamp(delta, now)
  }
  if (!modalKind && !panelOpen) audio.music(screen === 'run')
  world.update(now / 1000)
  focus.lerp(view, 1 - Math.exp(-delta * 9))
  shake *= Math.pow(0.06, delta)
  const zoom = screen === 'run' ? (camera.aspect < 0.8 ? 18.8 : 13.9) : camera.aspect < 0.8 ? 13.5 : 10.4
  camera.position.set(focus.x + Math.sin(now / 20) * shake, zoom, focus.z + zoom * 0.53)
  camera.lookAt(focus.x, 0, focus.z)
  camera.updateMatrixWorld()
  if (screen === 'camp' || sim)
    fieldView.render(sim?.player ?? homePosition, camera, now / 1000, progression, (n) => {
      audio.impact('fall')
      const x = n.x + Math.sin(n.yaw) * 3,
        y = n.y + Math.cos(n.yaw) * 3
      world.workImpact(x, y, true, true)
      if (settings.shake) shake = 0.21
    })
  renderer.render(scene, camera)
}

requestAnimationFrame(frame)
