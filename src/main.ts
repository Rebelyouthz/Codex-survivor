import * as THREE from 'three'
import { Actors } from './actors'
import { CombatSim, type SurvivorPowerId, type WeaponId } from './combat'
import { GameInput } from './input'
import { AMMUNITION, HideoutPanel } from './hideout'
import { Progression } from './progression'
import { World } from './world'
import { GameSound } from './sound'
import { connectProfile, formatTime, missions, readPreferences, reachedMilestones, writePreferences } from './session'
import './style.css'
import './hideout.css'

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
  error.textContent = 'Nollpunkten behöver WebGL 2. Aktivera grafikacceleration eller öppna spelet i en webbläsare med WebGL 2.'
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
actors.effects.blood = settings.blood
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const raycaster = new THREE.Raycaster()
const aimTarget = new THREE.Vector3()
const ndc = new THREE.Vector2()
const focus = new THREE.Vector3()
const view = new THREE.Vector3()
const capsulePosition = { x: 0, y: 7.6 }
const introPosition = { ...capsulePosition }
let introBeat: 'stone' | 'capsule' = 'stone'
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
  ndc.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2)
  raycaster.setFromCamera(ndc, camera)
  if (!raycaster.ray.intersectPlane(aimPlane, aimTarget)) return { x: 0, y: -1 }
  const position = screen === 'intro' ? introPosition : sim?.player
  return { x: aimTarget.x - (position?.x ?? 0), y: aimTarget.z - (position?.y ?? 0) }
})

function showScreen(next: Screen): void {
  screen = next
  menu.hidden = next !== 'menu'
  hud.hidden = next !== 'run' && next !== 'intro'
  camp.hidden = next !== 'camp'
  introRune.visible = next === 'intro'
  notice.hidden = true
  controller.setEnabled(next === 'run' || next === 'intro')
  accumulator = 0
}

function showModal(kind: string, content: string, wide = false): void {
  if (modal.hidden) modalFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  modalKind = kind
  controller.setEnabled(false)
  modalContent.classList.toggle('wide', wide)
  modalContent.classList.toggle('reward-modal', kind === 'cards')
  modalContent.innerHTML = content
  modal.hidden = false
  modalContent.querySelector<HTMLElement>('button, input')?.focus()
}

function closeModal(): void {
  modal.hidden = true
  modalKind = ''
  controller.setEnabled(screen === 'run' || screen === 'intro')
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
  element('region-duration').textContent = allowed ? '30 MIN' : 'KLARA FÖRRA KARTAN'
  menu.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach(button => {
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

function enterCamp(): void {
  closeModal()
  showScreen('camp')
  sim = undefined
  actors.clear()
  world.setBiome('hideout', 11)
  world.setCapsule(-1.9, 3.9, true)
  refreshCamp()
  hideout.render()
  focus.set(-3.1, 0, 0)
  actors.idle(-1.5, 1.9, 0)
  if (!settings.firstHome) {
    settings.firstHome = true
    writePreferences(settings)
    showModal('home', '<span class="kicker">ELVA METER FRÅN VATTENFALLET</span><h2 id="modal-heading">En plats att vakna på</h2><p>Kapseln öppnas i en glänta. Stigen till Stonehenge är borta. En eld skulle synas hit genom regnet. Ett tak skulle göra det möjligt att sova.</p><div class="modal-actions"><button class="primary" data-action="close">Röj gläntan</button></div>')
  }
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
  world.setBiome('salisbury', 31)
  world.setCapsule(capsulePosition.x, capsulePosition.y, true)
  Object.assign(introPosition, capsulePosition)
  introBeat = 'stone'
  introRune.position.set(0, 0.08, 0)
  setProgress('health', 100, 100)
  setProgress('guard', 70, 70)
  setProgress('xp', 0, 100)
  element('boss-hud').hidden = true
  element('power-hud').hidden = true
  element('loadout').replaceChildren()
  focus.set(0, 0, 5)
  element('hud-chapter').textContent = 'PROLOG'
  element('hud-place').textContent = 'Salisbury Plain'
  element('clock').textContent = '—'
  element('phase').textContent = 'KAPSELN'
  element('objective-kind').textContent = 'HUVUDUPPDRAG'
  element('objective').textContent = 'Följ det gröna ljuset till stenen.'
  element('objective-guide').textContent = compactGraphics ? 'Vänster spak uppåt. Håll Använd vid cirkeln.' : 'Rör dig norrut och håll E vid cirkeln.'
  element<HTMLProgressElement>('objective-progress').hidden = true
  element('weapon-label').textContent = 'OBEVÄPNAD'
  element('ammo').textContent = '—'
  element('weapon-detail').textContent = ''
  toast('Kapseln har öppnats')
}

const weapons: Record<string, WeaponId> = {
  katana: 'katana', pistol: 'pistol', shotgun: 'shotgun', machinegun: 'machineGun', launcher: 'rocket',
}

const weaponNames: Record<WeaponId, string> = {
  katana: 'Katana', pistol: 'Pistol', shotgun: 'Hagelgevär', machineGun: 'Kulspruta', rocket: 'Raketkastare',
}

const powerNames: Record<SurvivorPowerId, string> = {
  aura: 'Aura', meteor: 'Meteor', waterfall: 'Vattenfall', lightning: 'Blixt',
}

const powerSymbols: Record<string, string> = {
  aura: '◎', meteor: '☄', waterfall: '≋', lightning: 'ϟ', 'electric-shot': 'ϟ', shock: '↯',
  edge: '⟡', vital: '+', stock: '▰', stride: '»', cadence: '▤',
}

const rarityColors: Record<string, string> = {
  Common: '#b0b5bf', Uncommon: '#57dc82', Rare: '#66a7ff', Epic: '#bc83ff',
  Legendary: '#ffac50', Mythical: '#ff687d',
}

const weaponSymbols: Record<WeaponId, string> = {
  pistol: 'P', shotgun: 'H', machineGun: 'K', rocket: 'R', katana: '刃',
}

const displayNumber = new Intl.NumberFormat('sv-SE')
const trialDuration = 240
let loadoutAmmoLabel = ''

function startRun(endless = false, short = false): void {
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
  const ranged = profile.inventory.items.find(item => item.id === profile.inventory.equipped.ranged)
  const melee = profile.inventory.items.find(item => item.id === profile.inventory.equipped.melee)
  const rune = profile.inventory.items.find(item => item.id === ranged?.runeId || item.id === melee?.runeId)
  const armor = profile.inventory.items.find(item => item.id === profile.inventory.equipped.armor)
  const attrs = profile.hero.attributes
  const implants = profile.hero.implants
  const optics = Number(implants.includes('infrared-optics'))
  const hydraulics = Number(implants.includes('hydraulic-legs'))
  const frame = Number(implants.includes('titan-frame'))
  const neural = Number(implants.includes('neural-link'))
  const firearm = weapons[ranged?.kind ?? 'pistol'] ?? 'pistol'
  const chosenAmmo = hideout.activeAmmo()
  const ammo = chosenAmmo !== 'standard' ? chosenAmmo : rune?.kind === 'ember-rune' ? 'fire' : rune?.kind === 'frost-rune' ? 'ice' : 'standard'
  loadoutAmmoLabel = AMMUNITION[ammo]?.label ?? 'Standard'
  sim = new CombatSim({
    stage: selectedStage,
    seed,
    endless,
    duration: trial ? trialDuration : undefined,
    traceScenery: (x0, y0, x1, y1, power) => world.impact(x0, y0, x1, y1, power),
    maxHealth: 100 + attrs.vitality * 6 + frame * 20 + (armor ? 12 + armor.level * 2 : 0),
    moveSpeed: 6 + attrs.agility * 0.11 + hydraulics * 0.45,
    damageMultiplier: 1 + attrs.strength * 0.045 + attrs.precision * 0.015 + optics * 0.07 + ((ranged?.level ?? 1) + (melee?.level ?? 1) - 2) * 0.035,
    primary: firearm,
    secondary: 'katana',
    loadout: [firearm, 'shotgun', 'pistol', 'katana'],
    pet: profile.pets.some(pet => pet.assignment === 'expedition'),
    ammo,
    dashMultiplier: 1 + Number(profile.hero.skills.includes('dash')) * 0.22 + hydraulics * 0.2,
    attackSpeed: 1 + neural * 0.12 + Number(Boolean(ranged?.mods.magazine)) * 0.06,
  })
  if (trial) sim.xpRequired = 12
  actors.clear()
  world.removeCapsule()
  renderedPhase = 0
  changePhase()
  focus.set(sim.player.x, 0, sim.player.y)
  updateHud()
  toast(endless ? 'Endless · överlev så länge du kan' : compactGraphics ? 'Vänster spak rör dig. Höger spak siktar och skjuter.' : 'Sikta med musen och håll vänster musknapp.')
}

function changePhase(): void {
  if (!sim || renderedPhase === sim.phase) return
  renderedPhase = sim.phase
  const mission = missions[sim.stage - 1]
  const biome = mission.biomes[renderedPhase - 1]
  if (biome) world.setBiome(biome, seed)
  element('hud-chapter').textContent = sim.endless ? 'ENDLESS' : trial ? 'SNABBSTRID · SALISBURY' : mission.title.toUpperCase()
  element('hud-place').textContent = mission.places[renderedPhase - 1]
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
  element('level').textContent = 'NIVÅ ' + sim.level
  element('dash-state').textContent = player.dashCooldown > 0 ? 'DASH LADDAR' : 'DASH REDO'
  element('weapon-label').textContent = weaponNames[sim.currentWeapon].toUpperCase()
  element('ammo').textContent = sim.currentWeapon === 'katana' ? '∞' : player.magazine + ' / ' + player.reserve
  element('weapon-detail').textContent = player.reloadTimer > 0 ? 'LADDAR OM' : sim.currentWeapon === 'katana' ? 'NÄRSTRID' : loadoutAmmoLabel.toUpperCase()
  const objective = sim.objectives.find(task => !task.complete)
  element('objective-kind').textContent = objective?.kind === 'ore' ? 'FYNDIGHET' : 'HUVUDUPPDRAG'
  const boss = sim.enemies.find(enemy => enemy.active && enemy.kind === 'boss')
  element('boss-hud').hidden = !boss
  if (boss) {
    element('boss-name').textContent = ['Ringväktaren', 'Prisman', 'Kuratorn'][sim.stage - 1]
    setProgress('boss-health', boss.health, boss.maxHealth)
  }
  element('objective').textContent = boss ? 'Besegra ' + element('boss-name').textContent : objective?.label ?? 'Överlev nästa våg.'
  if (boss) element('objective-guide').textContent = 'Tidsfönstret stängs vid ' + formatTime(sim.duration) + '.'
  else if (objective) {
    const dx = objective.x - player.x
    const dy = objective.y - player.y
    const distance = Math.hypot(dx, dy)
    const direction = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][Math.round(Math.atan2(dx, -dy) * 4 / Math.PI + 8) % 8]
    element('objective-guide').textContent = distance < 1.75 ? 'Håll E / Använd för att aktivera.' : direction + '  ' + Math.ceil(distance) + ' m till markeringen'
  } else element('objective-guide').textContent = 'Håll dig i rörelse.'
  const bar = element<HTMLProgressElement>('objective-progress')
  bar.hidden = !objective || objective.progress <= 0
  if (objective) setProgress('objective-progress', objective.progress, objective.target)
  const weaponsKey = sim.loadout.join(',') + ':' + sim.currentWeapon
  if (hudSignature !== weaponsKey) {
    hudSignature = weaponsKey
    const loadout = element('loadout')
    loadout.replaceChildren(...sim.loadout.map(id => {
      const slot = document.createElement('span')
      slot.className = 'weapon-slot' + (id === sim?.currentWeapon ? ' active' : '')
      slot.textContent = weaponSymbols[id]
      slot.title = weaponNames[id]
      slot.setAttribute('aria-label', weaponNames[id])
      return slot
    }))
  }
  const powers = Object.entries(sim.powerLevels).filter((entry): entry is [SurvivorPowerId, number] => entry[1] > 0)
  const powerKey = powers.map(([id, rank]) => id + rank).join(',')
  if (statusSignature !== powerKey || element('power-hud').hidden) {
    statusSignature = powerKey
    const powerHud = element('power-hud')
    powerHud.hidden = powers.length === 0
    powerHud.replaceChildren(...powers.map(([id, rank]) => {
      const slot = document.createElement('span')
      slot.className = 'power-slot'
      slot.dataset.power = id
      slot.title = powerNames[id] + ' ' + rank
      slot.setAttribute('aria-label', slot.title)
      slot.textContent = powerSymbols[id]
      const number = document.createElement('small')
      number.className = 'power-rank'
      number.textContent = String(rank)
      slot.append(number)
      return slot
    }))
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
  const finalOutcome = (endless || trial) && outcome === 'victory' ? 'extract' : outcome
  const secured = {
    scrap: Math.floor(securedLoot.scrap / 2),
    ore: Math.floor(securedLoot.ore / 2),
    essence: securedLoot.essence,
  }
  try {
    progression.finishRun({
      id: runId,
      stage,
      outcome: finalOutcome,
      xp: Math.max(6, Math.floor(score / 55) + level * 4),
      loot: { scrap: securedLoot.scrap - secured.scrap, ore: securedLoot.ore - secured.ore },
      secured,
    })
  } catch {
    showModal('save-error', '<h2 id="modal-heading">Rapporten behöver sparas</h2><p>Webbläsaren kunde inte skriva till spellagringen.</p><div class="modal-actions"><button class="primary" data-action="retry-save">Försök igen</button></div>')
    return
  }
  const campTitle = endReason === 'timeout' ? 'Tidsfönstret stängdes' : finalOutcome === 'death' ? 'Ankaret drar dig hem' : finalOutcome === 'victory' ? 'Expeditionen är säkrad' : 'Tillbaka till gläntan'
  const reportTitle = trial && outcome === 'victory' ? 'Snabbstriden är vunnen' : campTitle
  enterCamp()
  if (modalKind === 'home') return
  showModal('result', '<span class="kicker">EXPEDITIONSRAPPORT · ' + formatTime(elapsed) + '</span><h2 id="modal-heading">' + reportTitle + '</h2><p>' + score.toLocaleString('sv-SE') + ' poäng · runnivå ' + level + '. ' + (finalOutcome === 'death' ? 'Säkrad last och erfarenhet följde med.' : 'Lasten är överförd till Hideout.') + '</p><div class="modal-actions"><button class="primary" data-action="close">Till Hideout</button></div>')
}

function showCards(): void {
  if (!sim) return
  showModal('cards', '<span class="kicker">RUNNIVÅ ' + sim.level + '</span><h2 id="modal-heading">Välj uppgradering</h2><div class="cards"></div>', true)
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
    icon.textContent = powerSymbols[card.id] ?? '◇'
    const rank = document.createElement('small')
    rank.className = 'card-rank'
    const kind = card.kind === 'power' ? 'Automatisk' : card.kind === 'weapon' ? 'Vapen' : 'Passiv'
    rank.textContent = card.rarity + ' · ' + kind
    const name = document.createElement('strong')
    name.textContent = card.title
    const description = document.createElement('span')
    description.textContent = card.description
    const growth = document.createElement('span')
    growth.className = 'card-growth'
    growth.textContent = card.level ? 'Rang ' + card.level + ' → ' + card.nextLevel : 'Lås upp · Rang ' + card.nextLevel
    button.append(icon, rank, name, description, growth)
    grid.append(button)
  }
  grid.querySelector('button')?.focus()
}

function showPause(): void {
  const mayExtract = screen === 'run'
  showModal('pause', '<span class="kicker">EXPEDITION PAUSAD</span><h2 id="modal-heading">Paus</h2><div class="modal-actions"><button class="secondary" data-action="controls">Styrning</button><button class="secondary" data-action="settings">Inställningar</button>' + (mayExtract ? '<button class="secondary" data-action="extract">Extrahera</button>' : '<button class="secondary" data-action="menu">Huvudmeny</button>') + '<button class="primary" data-action="close">Fortsätt</button></div>')
}

function showControls(): void {
  showModal('controls', '<span class="kicker">KONTROLLER</span><h2 id="modal-heading">Styrning</h2><dl><dt><kbd>WASD</kbd></dt><dd>Rörelse</dd><dt><kbd>MUS</kbd></dt><dd>Sikta och attackera</dd><dt><kbd>SPACE</kbd></dt><dd>Dash</dd><dt><kbd>Q</kbd></dt><dd>Blockera. Tajma trycket för att parera.</dd><dt><kbd>F</kbd></dt><dd>Special eller finisher</dd><dt><kbd>1</kbd> <kbd>R</kbd></dt><dd>Byt vapen / ladda om</dd><dt><kbd>E</kbd></dt><dd>Håll vid mål för att interagera</dd></dl><p>På pekskärm rör du dig med vänster spak. Håll höger spak utåt för att sikta och skjuta. Ett snabbt svep med vänster spak gör en dash, och ett med höger spak använder specialdraget. Krafter du väljer under rundan utlöses automatiskt.</p><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>')
}

function showSettings(): void {
  showModal('settings', '<span class="kicker">PERSONLIGA VAL</span><h2 id="modal-heading">Inställningar</h2><label class="settings-row">Ljud <input id="sound-setting" type="checkbox"></label><label class="settings-row">Kameraimpuls <input id="shake-setting" type="checkbox"></label><label class="settings-row">Blodeffekter <input id="blood-setting" type="range" min="0" max="1" step=".1"></label><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>')
  const sound = element<HTMLInputElement>('sound-setting')
  const blood = element<HTMLInputElement>('blood-setting')
  const shakeToggle = element<HTMLInputElement>('shake-setting')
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
  const list = missions.map((mission, index) => {
    const locked = index + 1 > progression.state.unlockedStage
    return '<button class="upgrade-card" data-deploy-stage="' + (index + 1) + '" ' + (locked ? 'disabled' : '') + '><small>' + (locked ? 'LÅST' : '30 MIN') + '</small><strong>' + mission.title + '</strong><span>' + mission.location + '</span></button>'
  }).join('')
  showModal('deploy', '<span class="kicker">UPPDRAG</span><h2 id="modal-heading">Välj expedition</h2><div class="cards">' + list + '</div><div class="modal-actions"><button class="secondary" data-action="close">Tillbaka</button></div>', true)
}

document.addEventListener('click', event => {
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
    closeModal()
    updateHud()
    return
  }
  switch (target.dataset.action) {
    case 'start':
      if (!settings.firstSignal && selectedStage === 1) enterIntro()
      else startRun()
      break
    case 'trial':
      selectedStage = 1
      startRun(false, true)
      break
    case 'hideout': enterCamp(); break
    case 'menu': enterMenu(); break
    case 'pause': showPause(); break
    case 'close': closeModal(); break
    case 'controls': showControls(); break
    case 'settings': showSettings(); break
    case 'back': if (screen === 'run' || screen === 'intro') showPause(); else closeModal(); break
    case 'deploy': titleRunSelector(); break
    case 'endless': startRun(true); break
    case 'extract': finishRun('extract'); break
    case 'retry-save': finishRun(sim?.status === 'dead' ? 'death' : sim?.status === 'victory' ? 'victory' : 'extract'); break
    case 'signal':
      settings.firstSignal = true
      writePreferences(settings)
      startRun()
      break
  }
})

document.addEventListener('keydown', event => {
  if (event.code === 'Escape') {
    if (modalKind === 'cards' || modalKind === 'signal') return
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

window.addEventListener('resize', resize)
resize()
updateMission()
menu.inert = false
menu.removeAttribute('aria-busy')

function frame(now: number): void {
  requestAnimationFrame(frame)
  const frameTime = now - previous
  const delta = Math.min(0.085, frameTime / 1000)
  previous = now
  if (screen === 'menu') return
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
    if (!modalKind) {
      const command = controller.sample()
      introPosition.x = THREE.MathUtils.clamp(introPosition.x + command.moveX * delta * 4.5, -12, 12)
      introPosition.y = THREE.MathUtils.clamp(introPosition.y + command.moveY * delta * 4.5, -12, 12)
      const target = introBeat === 'stone' ? { x: 0, y: 0 } : capsulePosition
      const close = Math.hypot(introPosition.x - target.x, introPosition.y - target.y) <= 1.6
      if (close && command.interact) {
        if (introBeat === 'stone') {
          introBeat = 'capsule'
          introRune.position.set(capsulePosition.x, 0.08, capsulePosition.y - 0.5)
          if (settings.shake) shake = 0.65
          element('phase').textContent = 'SIGNALEN'
          element('objective').textContent = 'Tillbaka till kapseln.'
          element('objective-guide').textContent = compactGraphics ? 'Gå söderut. Håll Använd vid kapseln.' : 'Följ ljuset söderut. Håll E vid kapseln.'
          toast('Plattan sjunker. Bakom dig skriker någon: !!#^!#')
        } else {
          showModal('signal', '<span class="kicker">STONEHENGE · SIGNAL 01</span><h2 id="modal-heading">Sera</h2><p>En främling kastar en katana till dig. När du vänder dig står den första väktaren redan på stigen.</p><p>Sera trycker in en modul i din nacke. Minnet återvänder. Meridian skickade dig hit för att hitta plattan innan porten stängs.</p><div class="modal-actions"><button class="primary" data-action="signal">Dra katanan <span>↗</span></button></div>')
        }
      }
    }
    introRune.scale.setScalar(1 + Math.sin(now / 310) * 0.1)
    actors.idle(introPosition.x, introPosition.y, now / 1000)
    view.set(introPosition.x, 0, introPosition.y - 1.2)
  } else if (screen === 'run' && sim) {
    const active = sim
    if (!modalKind) {
      accumulator += delta
      const step = 1 / 60
      while (accumulator >= step && active.status === 'active') {
        const input = controller.sample()
        const before = active.elapsed
        active.step(input)
        world.contact(active.player.x, active.player.y, Math.hypot(input.moveX, input.moveY))
        actors.consume(active)
        accumulator -= step
        audio.play(active.events)
        for (const event of active.events) {
          if (settings.shake && ['explosion', 'hurt', 'parry'].includes(event.type)) shake = Math.max(shake, event.type === 'explosion' ? 0.31 : 0.15)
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
      actors.sync(sim, delta)
      view.set(sim.player.x + sim.player.aimX * 0.55, 0, sim.player.y + sim.player.aimY * 0.55)
    }
  } else {
    view.set(-3.1, 0, 0)
    actors.idle(-1.5, 1.9, now / 1000)
  }
  world.update(now / 1000)
  focus.lerp(view, 1 - Math.exp(-delta * 9))
  shake *= Math.pow(0.06, delta)
  const zoom = camera.aspect < 0.8 ? 24 : 18.5
  camera.position.set(focus.x + Math.sin(now / 20) * shake, zoom, focus.z + zoom * 0.46)
  camera.lookAt(focus.x, 0, focus.z)
  renderer.render(scene, camera)
}

requestAnimationFrame(frame)
