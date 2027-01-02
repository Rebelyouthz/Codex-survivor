import { isStation as isFarStation, stationFor, type Station as FarStation } from './farStations.ts'
import { bookTitle, carried, crossingThreat, keepsakes, onWatch, page as blankPage, pageRecord, rescued, stationAccess, souvenirEffect, souvenirName, voyageIndex } from './voyage.ts'
import { recording, newTape, tapeLabel } from './voyageReply.ts'
import { toggleReceiver } from './shipSignal.ts'
import { crossingAt, voyageSites } from './voyageSites.ts'
import { travelSlip } from './travelSlip.ts'
import { readyGoals, trackedProgress, displayedMedal, medallion } from './medallions.ts'
import { tepeDeposits, tepeApproach } from './tepePlan.ts'
import { fieldArmNames } from './fieldArms.ts'
import { trialGuns, trialEngines } from './trialArms.ts'
import { arrowName, isArchery, fieldNames } from './fieldWeapons.ts'
import { mountedWeapon } from './discipline.ts'
import { DUEL_STOCK, HAND_HEAL, LANDMARK_HEAL, REPLY_SECONDS, REPLY_SHARE, WARD_HITS, WARD_REDUCTION, WARD_SECONDS } from './hearthWard.ts'
import { GoldBat } from './goldBat.ts'
import { WeaveTree, atWeave } from './weaveTree.ts'
import { CampResidents } from './campResidents.ts'
import { seraLesson, fieldAdvice } from './seraLesson.ts'
import type { RingImpact } from './ringbreaker.ts'
import { crewNames } from './crewLessons.ts'
import { campPeople, CREW_SPOT, conversationSpot, eliasScene, inezSpot, ELIAS_FIRE, SERA_FIRE, SERA_DESK, INEZ_STALL } from './campPeople.ts'
import { SKILL_SPOT } from './campLayout.ts'
import { CampBearing } from './campBearing.ts'
import { DEPARTURE, atDeparture, CampWayfinding, type CampDestination } from './campWayfinding.ts'
import './campWayfinding.css'
import './workHall.css'
import { prepared } from './progression.ts'
import { nextLesson, readinessLines, type LessonCard } from './fieldNotes.ts'
import { returnHint, lessons } from './workshop.ts'
import { induction } from './homecoming.ts'
import { epilogueEntry, openEpilogue } from './epilogue.ts'
import { newSketch, yardPages } from './attackStudies.ts'
import { yardBook } from './yardBook.ts'
import { campSigns } from './campSigns.ts'
import { PracticeYard } from './practiceYard.ts'
import { basicGuard, describeAttack, type LessonAttack } from './lessonAttack.ts'
import { records as surveyRecords, recordNames, letters as fieldLetters } from './meridian.ts'
import { HouseLock, matched, signatures, vaultEffects, vaultNames } from './vaults.ts'
import { lockPanel } from './vaultView.ts'
import { paths, gems, gate, seals, aligned, reflected, trailLevels } from './paths.ts'
import {
  PathView,
  cacheChoice,
  pathLinks,
  trailChoice,
  inscription,
  stoneChoice,
  lapidary,
  glassPuzzle,
} from './pathView.ts'
import { refineCard } from './formPanel.ts'
import type { Allocation } from './forms.ts'
import { keeperFrame, keeperLead, keeperRoom, watchFrame, watchLead, watchRise, WardenView } from './wardenView.ts'
import type { RingView } from './ringView.ts'
import { frameMaw } from './mawCamera.ts'
import { flashLevel } from './levelFlash.ts'
import { FinishCue } from './finishCue.ts'
import { HOST_STAGE } from './bestiary.ts'
import './expeditionMap.css'
import './tablet.css'
import { handTools, handError } from './handTools.ts'
import { inspectTablet, handCard, prizeTablet, spinHand, rarityColors } from './tablet.ts'
import { mediaFile } from './media.ts'
import { SurveyBook, drawSurvey, mapView, eliasObjective } from './expeditionMap.ts'
import { bindJournalGoals, journalText, pages, type JournalPage } from './fieldJournal.ts'
import { mapThemes, pressure } from './scoreDirector.ts'
import { campSections, errands, campNotice, type HouseTarget } from './directory.ts'
import { THREAT_MAX, threatName, threatTerms } from './threat.ts'
import { Finds } from './finds.ts'
import { Pack } from './pack.ts'
import { GOODS, bankedOnLoss } from './goods.ts'
import { affordable, isProvision, PACKED_AT_ONCE, PROVISION_IDS, PROVISIONS, type ProvisionId } from './provisions.ts'
import { previewOpening } from './manualLoadout.ts'
import { isManual } from './discipline.ts'
import type { MasteryStudio } from './masteryStudio.ts'
import { openAtlas, schoolNotice, fusionNames } from './pathAtlas.ts'
import { completion } from './mastery.ts'
import { type PathOption } from './refinement.ts'
import { lockStart } from './chamber.ts'
import { type CardChoice } from './combat.ts'
import { wardenHints } from './wardens.ts'
import { Descent, descentDuration } from './descent.ts'
import { Arrival, Crossing, RESERVE } from './crossing.ts'
import {
  Backdrop,
  buildShaders,
  compileShadows,
  drawPixel,
  Idle,
  keepPrograms,
  primePrograms,
  rememberUnpacking,
  Sharpness,
  unpackScene,
  watchShadows,
} from './graphics.ts'
import { highScale, Phone16, phone16Screen, usePhone16 } from './phone16.ts'
import { Between, Pace } from './between.ts'
import { Gauge, readReport, reportMarkup, reportText, saveReport, type Scene as GaugeScene } from './gauge.ts'
import { grades, artifactGate } from './coffer.ts'
import { fieldLines } from './fieldLines.ts'
import { endIdent, menuReady } from './ident.ts'
import { outfit, outfitStats } from './outfit.ts'
import { GEAR, weapons, weaponBonuses } from './equipment.ts'
import { portraitMarkup } from './cardPortrait.ts'
import { Narrator } from './narrator.ts'
import { CAPSULE, RELIQUARY_SPOT, SPAWN, keepOut } from './campLayout.ts'
import { liveSlotMarkup, slotMarkup, tendSlot } from './slotView.ts'
import { openHaul } from './haul.ts'
import { isCaptain } from './captains.ts'
import { isRaider, RAIDERS } from './raiders.ts'
import { ALTAR, CHEST_TICKS, temperOfFoe, TRIALS, trialBearing, trialGuide } from './champions.ts'
import { giftWorth } from './giftWorth.ts'
import { CACHE_TICKS } from './spoils.ts'
import { SHRINE_REACH, SHRINE_TICKS } from './shrines.ts'
import { stationKicker, stationLogo } from './stationArt.ts'
import { moveTo, newerBuild } from './update.ts'
import { lightGuns } from './gunModels.ts'
import {
  lensVoices,
  firstGuide,
  narration,
  crewGuide,
  merchantGreeting,
  seraLetterPreface,
  seraLetterAlternate,
  inezLetterPreface,
} from './voiceLines.ts'
import { letters } from './letters.ts'
import { sealCard, gatherFlight } from './presentation.ts'
import { GRADES } from './deal.ts'
import { heldWeapon, Inspection } from './inspect.ts'
import { campGoal, houseLine, FieldWork, deposits, costText, isResource, type FieldNode } from './field'
import { FieldView } from './fieldView'
import * as THREE from 'three'
import { SPECIES, BINDER_NAME, WEAVER_NAME } from './bestiary.ts'
import { bladeContact, bladeStop, CameraRecoil, impactBeat, reaction } from './reaction.ts'
import { routeBeacon } from './landmarks.ts'
import { sight } from './visibility.ts'
import { chestShot, MOST, Showpiece } from './showpiece.ts'
import { SpoilsView } from './spoilsView.ts'
import { showLive } from './liveShow.ts'
import { MACHINE } from './machineView.ts'
import { RELIQUARY } from './campLayout.ts'
import { Actors } from './actors'
import { CombatSim, deckCard, SPECIALS, VAULT, WEAPON_SPECS, type SurvivorPowerId, type WeaponId } from './combat'
import { GameInput } from './input'
import { newDial } from './stickView'
import { AMMUNITION, HideoutPanel } from './hideout'
import {
  caravan,
  SKILLS,
  type ProgressionState,
  petBuild,
  ITEMS,
  BUILDINGS,
  type Building,
  type Resource,
  improvedRecords,
  type RecordMode,
  type RunRecord,
  type RunSummary,
  ATTRIBUTE_GAINS,
  HERO,
  lensStudy,
  contracts,
  type VaultCard,
} from './progression'
import { TRAIL, TRADE_POST, World } from './world'
import { audio, settings, session, paintMission, title, pickChapter, pickOptional, padMenus, bindGame, showBuild, campaignSwitch, paintArrivals } from './title.ts'
import { crossingReturn, missionRecord } from './missionRecord.ts'
import { campaignScene, chapterLimit, heroNames } from './campaign.ts'
import { bondActions, bondMessages, isAerie, nestLevel, nestWatches, readyToFly, SOCOTRA } from './aerie.ts'
import { canPatrol, floodOpen } from './nestFlood.ts'
import { hasPost, newLetter, packedLetter } from './aeriePost.ts'
import './aerie.css'
import {
  type SaveTrouble,
  formatTime,
  missions,
  reachedMilestones,
  runXp,
  writePreferences,
} from './session'
import { crossroads, walkCrossroads } from './crossroads.ts'
import { CampCall } from './petTrails.ts'
import { FeatDock } from './featDock.ts'
import { FEATS } from './feats.ts'
import { callingOf } from './callings.ts'
import { BuildTray, trayEntries } from './tray.ts'
import { compassLogo, regalMarkup, type RegalCard } from './regalia.ts'
import { celebrateLevel } from './levelUp.ts'
import { heroKit, sidearm } from './heroKit.ts'
import { openProfile, paintBanner } from './profile.ts'
import { closestDeed } from './arsenal.ts'
import { fieldAwards } from './fieldAwards.ts'
import { reloadMagic } from './reloadMagic.ts'
import { playRecall, recallLine, recallMarkup, type RecallReport } from './recall.ts'
import { supplyMap } from './survey'
import type { Draw, Scene } from './ceremony.ts'
import { burst, revealRewards, rewardCount, rewardTint, shareOut, lootIcon, type Reward } from './rewards'
import { scenes, buildingRewards, chapterKey, canReturn, endingOptions, introSteps, rewardsSince, victoryScene } from './story'
import { stabilizeShadowCasters } from './shadowDepth.ts'
import { turf } from './turf.ts'

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id)
  if (!found) throw new Error('Missing element: ' + id)
  return found as T
}

const game = element('game')
const menu = element('main-menu')
const hud = element('hud')
const awards = fieldAwards(hud)
let metGoal = ''
const campBearing = new CampBearing()
const tray = new BuildTray(element('build-tray'), window.matchMedia('(any-pointer: coarse)').matches)
const camp = element('camp')
const modal = element('modal')
const modalContent = element('modal-content')
const notice = element('notification')
element('pack-button').innerHTML = lootIcon('bag')
const panel = element('hideout-panel')
/** Asked every frame, so there is one list and not a new one each time. */
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)')
const compactGraphics = matchMedia('(any-pointer: coarse)').matches
const matches16 = phone16Screen(navigator.userAgent, window.screen.width, window.screen.height,
  window.devicePixelRatio, compactGraphics)
let phone: Phone16 | undefined
const narrator = new Narrator(audio, element('app'))
narrator.enabled = settings.narrator
narrator.follow(() => (modal.hidden ? null : modalContent.querySelector<HTMLElement>('#modal-heading')))

let renderer: THREE.WebGLRenderer
try {
  renderer = new THREE.WebGLRenderer({ antialias: !compactGraphics, powerPreference: 'high-performance' })
} catch {
  const error = document.createElement('div')
  error.className = 'no-picture'
  error.innerHTML = regalMarkup(
    {
      tone: 'teal',
      art: 'salisbury',
      badge: 'picture-lost',
      kicker: 'No signal',
      title: 'This browser cannot draw the world',
      text: 'Zero Point: Recalled needs WebGL 2, and this browser does not offer it.',
      points: [
        ['return', 'Turn on graphics acceleration in the browser settings, then reload'],
        ['twin', 'Or open the game in an up-to-date Chrome, Edge, Firefox or Safari'],
      ],
    },
    'no-picture-title',
  )
  game.append(error)
  menu.hidden = true
  endIdent()
  throw new Error('WebGL 2 unavailable')
}

/**
 * How many points the picture has for each point of the page. A phone has three of its own, and a figure drawn with
 * barely more than one is a smudge that crawls as it moves. Phones begin in the middle and find their own step.
 */
const SHARP = [1.8, 1.5, 1.2, 1]
const DAY = 86_400_000
function keptSharpness(): { at: number; closed?: number; day?: number } {
  try {
    const kept = JSON.parse(localStorage.getItem('noll.sharp') ?? '{}') as {
      at?: number
      closed?: number
      day?: number
    }
    const fresh = Date.now() / DAY - (kept.day ?? 0) < 7
    return { at: Number(kept.at) || 1.5, closed: fresh ? kept.closed : undefined }
  } catch {
    return { at: 1.5 }
  }
}
const sharpnessFor = () => {
  const dpr = window.devicePixelRatio || 1
  const kept = keptSharpness()
  return new Sharpness(
    SHARP.map((s) => Math.min(dpr, s)),
    kept.at,
    kept.closed,
  )
}
function resharpen(scale: number) {
  renderer.setPixelRatio(scale)
  try {
    localStorage.setItem('noll.sharp', JSON.stringify({ at: scale, closed: sharpness.closed, day: Date.now() / DAY }))
  } catch {
    // Found again next time.
  }
}
const sharpness = sharpnessFor()
const renderScale = () => (compactGraphics ? sharpness.scale : Math.min(window.devicePixelRatio || 1, 1.5))
renderer.setPixelRatio(renderScale())
rememberUnpacking(renderer.getContext() as WebGL2RenderingContext)
// Asking whether a shader compiled forces it to finish on the spot. Only a developer needs the answer.
renderer.debug.checkShaderErrors = import.meta.env.DEV
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
renderer.domElement.setAttribute('aria-label', 'Zero Point: Recalled game world')
game.append(renderer.domElement)
// Gun metals reflect a soft studio room, in the hand and in the inspector.
lightGuns(renderer, compactGraphics && settings.graphics !== 'high')

const scene = new THREE.Scene()
const pathView = new PathView()
scene.add(pathView)
const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 160)
const world = new World(scene)
const actors = new Actors(scene)
actors.stainCover = world.stainCover.bind(world)
let goldBat: GoldBat | undefined
const finishCue = new FinishCue()
let ringView: RingView | undefined
const wardenView = new WardenView(scene)
/** What opens or turns before her eyes, out in the world. */
const showpiece = new Showpiece()
scene.add(showpiece.root)
let cameraHeight = 0
let nextMix = 0,
  combatMix = 0.15
actors.onStep = (x, z, heading, side) => audio.step(world.plant(x, z, heading), side)
/** Keeps notes on how each run was drawn, for the settings screen. */
const gauge = new Gauge()
const gaugeLine = element('gauge-line')
/** Asked once in ten seconds, so counting is cheaper than keeping count. */
const awake = (pool: readonly { active: boolean }[] = []) => pool.reduce((n, one) => n + Number(one.active), 0)
/** Drawings the last shadows took. */
let casts = 0
watchShadows(renderer, (ms, calls) => {
  casts = calls
  gauge.shadows(ms)
})
const gaugeScene = (): GaugeScene => ({
  t: sim?.elapsed ?? 0,
  phase: sim?.phase ?? 1,
  level: sim?.level ?? 1,
  foes: awake(sim?.enemies),
  shots: sim?.projectileCount ?? 0,
  drops: awake(sim?.pickups),
  calls: renderer.info.render.calls,
  casts,
  sharp: Math.round(renderer.getPixelRatio() * 100) / 100,
})
// Creatures arrive with their shaders built and textures uploaded, so nothing stalls mid-fight.
// Each of these is one short piece of work. The creatures see to it that no two share a picture.
actors.creatures.crew = {
  picture: (texture) => renderer.initTexture(texture),
  shaders: (part) => void renderer.compile(part, camera, scene),
  shadows: (body) => {
    if (renderer.shadowMap.enabled) compileShadows(renderer, body, camera, scene)
  },
  settled: () => primePrograms(renderer),
}
actors.creatures.onWork = actors.hunter.onWork = (ms) => gauge.beside(ms)
actors.creatures.onLanding = (landing) => {
  gauge.note('creature ' + landing.name)
  const { name, ...times } = landing
  for (const key of Object.keys(times) as (keyof typeof times)[]) times[key] = Math.round(times[key] * 10) / 10
  gauge.arrive({ t: Math.round(sim?.elapsed ?? 0), name, ...times })
}
/**
 * How far a new place has come, unseen: its parts are going up, its shaders are being built, they are ready, and
 * everything has been sent to the graphics chip. Then comes its first picture.
 */
let settling: 'no' | 'raising' | 'building' | 'ready' | 'sent' = 'no'
/** Which move this is. What an earlier one had asked for no longer counts. */
let moves = 0
let sending: ReturnType<typeof unpackScene> | undefined
function leavePlace() {
  keepPrograms(renderer)
  sending?.return()
  sending = undefined
  idle.wake()
}
/** Move to another place: keep every shader so far, and build what is new without holding up the frame. */
function travelTo(...place: Parameters<World['setBiome']>) {
  leavePlace()
  world.setBiome(...place)
  warmScene()
}
let markers = false
/** Seconds without a picture while the shaders of a new place are built. */
let blind = 0
// Bring in the chapter-specific actors under the existing travel cover.
async function prepareChapter(run: CombatSim, move: number) {
  if (run.guardian) run.ringBodyReady = !!ringView?.ready
  if (run.guardian && !ringView) {
    const { RingView } = await import('./ringView.ts')
    if (move !== moves || run !== sim) return
    ringView ??= new RingView(scene, false, finishCue)
    ringView.prepare(run)
  }
  if (run.keeper) {
    if (run.phase > 1) actors.creatures.prepare(run.keeper.body)
  } else if (run.route && run.stage === HOST_STAGE) await actors.prepareHost()
}

function warmScene() {
  settling = 'building'
  // Nothing moves behind the cover, so bodies may come in as fast as they can.
  actors.creatures.pause = 0
  blind = 0
  const move = ++moves,
    from = performance.now()
  // The marker of a goal is made when the goal appears. Its shaders come from a spare one.
  const spare = markers ? undefined : routeBeacon('passage').group
  markers = true
  // The next task, so building the place and building its shaders never share a frame.
  setTimeout(async () => {
    if (move !== moves) return
    let cast: Promise<void> | undefined
    try {
      if (screen === 'run' && sim) {
        // Stream the first foes alongside the chapter rigs. Both spider
        // materials must be in the scene when the shader walk starts.
        const chapter = prepareChapter(sim, move)
        actors.prepareLoadout(sim.loadout)
        cast = actors.creatures.muster(sim.realm ?? selectedStage, undefined, !!sim.keeper)
        await Promise.all([chapter, actors.prepareWeavers()])
      }
    } catch (error) {
      if (move !== moves) return
      console.error(error)
      const cover = element('crossing')
      cover.hidden = false
      cover.className = 'opening'
      cover.innerHTML = '<div role="alert"><h2>Chapter unavailable</h2><button class="primary">Reload</button></div>'
      const retry = cover.querySelector('button')!
      retry.style.pointerEvents = 'auto'
      retry.onclick = () => location.reload()
      return
    }
    if (move !== moves) return
    if (spare) void buildShaders(renderer, spare, camera, scene).catch(() => undefined)
    // A fight never opens before the faces of this map are there.
    void Promise.all([
      buildShaders(renderer, scene, camera, scene).catch(() => undefined),
      cast,
    ]).then(() => {
      spare?.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
      if (move !== moves || settling !== 'building') return
      settling = 'ready'
      gauge.trips.shaders(performance.now() - from)
    })
  }, 0)
}
/** Send the new place to the graphics chip for about `budget` milliseconds. True when all of it is there. */
function sendPlace(budget: number) {
  const from = performance.now()
  sending ??= unpackScene(renderer, scene, camera)
  let done = false
  actors.stageWeaversForUpload(true)
  try {
    do done = !!sending.next().done
    while (!done && performance.now() - from < budget)
  } finally {
    actors.stageWeaversForUpload(false)
  }
  if (done) sending = undefined
  gauge.trips.send(performance.now() - from)
  return done
}
/** The name of a place on a shut cover, for as long as the first picture of it is in the making. */
function coverPlace(kicker: string, place: string) {
  narrator.hide()
  const cover = element('crossing')
  cover.innerHTML = `<div><small>${kicker}</small><h2>${place}</h2><p class="crossing-wait" hidden></p></div>`
  cover.className = 'opening'
  cover.hidden = false
  arrival.hold()
}
function uncoverPlace() {
  if (!arrival.covered) return
  element('crossing').classList.add('open')
  arrival.reveal(performance.now(), calmMotion.matches)
}
actors.hunter.warm = (body) => {
  const maps = new Set<THREE.Texture>()
  body.traverse((o) => {
    const skin = o instanceof THREE.Mesh && o.material
    if (!(skin instanceof THREE.MeshStandardMaterial)) return
    for (const map of [skin.map, skin.normalMap, skin.roughnessMap, skin.metalnessMap, skin.emissiveMap])
      if (map) maps.add(map)
  })
  void (async () => {
    for (const map of maps) {
      await new Promise((next) => setTimeout(next, 20))
      renderer.initTexture(map)
    }
    await buildShaders(renderer, body, camera, scene)
  })().catch(() => undefined)
}
const backdrop = new Backdrop()
function applyGraphics() {
  backdrop.refresh()
  const quality = settings.graphics
  if (usePhone16(quality, matches16)) phone ??= new Phone16()
  else phone = undefined
  world.waterDetail = phone ? phone.tier.effects > .85 : quality !== 'low' && quality !== 'medium'
  renderer.shadowMap.enabled = quality !== 'low'
  renderer.shadowMap.autoUpdate = true
  renderer.shadowMap.needsUpdate = true
  // Half-size skins on phones: a creature is about 130 pixels tall there, and eleven full sets take 140 MB.
  actors.creatures.slim = actors.hunter.slim = compactGraphics && quality !== 'high'
  actors.creatures.detail = phone?.tier.detail ??
    (quality === 'low' ? 5 : quality === 'medium' ? 9 : quality === 'high' ? 22 : compactGraphics ? 7 : 15)
  actors.effects.density = phone?.tier.effects ??
    (quality === 'low' ? 0.5 : quality === 'medium' ? 0.72 : compactGraphics && quality !== 'high' ? 0.83 : 1)
  resize()
}
const fieldView = new FieldView(scene, element('field-labels'))
const weave = new WeaveTree(scene)
const residents = new CampResidents(scene)
let trackingTree = false
let overview = 0
let openingCamp = false
const wayfinding = new CampWayfinding(scene, element('field-labels'))
let localCamp = new FieldWork(true)
let field = localCamp
let workTarget: FieldNode | undefined
let working = false
/** True this frame while Use is held on something that can be worked. Read by the hold meter. */
let useHeld = false
let panelOpen = false
let needRelease = false
let lastStock = ''
let storyNext: (() => void) | undefined
let claiming = false
let completedSite: (() => void) | undefined
function admire(site: Building, done: () => void) {
  claiming = true
  needRelease = true
  controller.setEnabled(false)
  completedSite = () => {
    completedSite = undefined
    const banner = document.createElement('button')
    banner.className = 'site-ready'
    banner.innerHTML =
      lootIcon(site) + '<span><small>BUILDING COMPLETE</small>' + BUILDINGS[site].label + '</span><b>Done</b>'
    banner.onclick = () => {
      banner.remove()
      claiming = false
      done()
    }
    document.body.append(banner)
    banner.focus({ preventScroll: true })
    audio.reward()
  }
}
let introStep = 0
let pursuit: CombatSim | undefined
let activation = 0
let introUse = 0
let introSpeed = 0
let impactFreeze = 0
let impactDelay = 0
let kick = 0
const recoilCamera = new CameraRecoil()
function combatCue(title: string, sub: string) {
  const cue = element('tempo-cue')
  cue.querySelector('b')!.textContent = title
  cue.querySelector('small')!.textContent = sub
  cue.hidden = false
  for (const a of cue.getAnimations()) a.cancel()
  const reduced = calmMotion.matches
  const animation = cue.animate(
    [
      { opacity: 0, translate: reduced ? 'none' : '0 9px' },
      { opacity: 1, translate: 'none', offset: 0.11 },
      { opacity: 1, offset: 0.71 },
      { opacity: 0, translate: reduced ? 'none' : '0 -12px' },
    ],
    { duration: 900 },
  )
  animation.onfinish = () => {
    cue.hidden = true
  }
}
const FOE_NAMES: Partial<Record<import('./combat.ts').EnemyKind, string>> = {
  grunt: 'Raider',
  shooter: 'Gunner',
  brute: BINDER_NAME,
  seer: 'Seer',
  ram: WEAVER_NAME,
}
function championName(foe: import('./combat.ts').Enemy) {
  const breed = foe.breed ?? foe.guise
  const name = foe.hunter ? 'Skinwalker' : breed ? SPECIES[breed].name : (FOE_NAMES[foe.kind] ?? 'Raider')
  const temper = temperOfFoe(foe.temper)
  return !temper ? name : isCaptain(temper.id) ? temper.name : temper.name + ' ' + name
}
let lastBark = -20000
function feedback(event: import('./combat.ts').CombatEvent) {
  const { type, dx, dy } = event
  if (type === 'warning' && event.message === 'Skinwalker') combatCue('Skinwalker', 'Dodge twice or parry the rush')
  if (type === 'warning' && isRaider(event.source)) {
    const { name, hint } = RAIDERS[event.source]
    combatCue(name, hint)
    return
  }
  if (event.source === 'champion' && type === 'warning') {
    const temper = temperOfFoe(sim?.champions.at(-1)?.temper)
    if (temper) combatCue(championName(sim!.champions.at(-1)!), temper.hint)
    return
  }
  if (event.bug && type === 'warning') {
    if (event.source === 'sweep') combatCue('Gorefly sweep', 'Leave the red road · Kill them all for a reward')
    else combatCue('Sweep broken', 'Not one got away')
    return
  }
  if (event.source === 'trial' && sim?.trial) combatCue(TRIALS[sim.trial.id].name, TRIALS[sim.trial.id].line)
  if (event.source === 'trial-won') combatCue('Trial won', 'A chest falls from the sky')
  if (event.source === 'trial-lost') combatCue('Trial lost', 'The stone will ask again')
  if (type === 'warning' && event.breed) combatCue(SPECIES[event.breed].name, SPECIES[event.breed].hint)
  if (type === 'warning' && event.message === 'Shrike')
    combatCue('Shrike', 'Sidestep the gold lane · Parry to ground it')
  const execution = type === 'attack' && event.message === 'execution'
  if (execution || (performance.now() - lastBark > 16000 && element('caption').hidden)) {
    const bark = execution
      ? fieldLines.finish
      : type === 'hurt' && sim && sim.player.health < sim.player.maxHealth * 0.35
        ? fieldLines.hurt
        : type === 'kill' && sim && sim.kills % 15 === 0
          ? fieldLines.kill
          : type === 'dash'
            ? fieldLines.go
            : undefined
    if (bark) {
      lastBark = performance.now()
      narrator.say(bark, heroNames[sim?.fieldHero ?? 'liv'])
    }
  }
  if (execution) combatCue('Mercy cut', 'Execution')
  if (type === 'hit' && event.opening) combatCue('Riposte', event.opening)
  else if (type === 'hit' && event.message?.toLowerCase().includes('critical'))
    combatCue(event.message, (event.zone === 'head' && event.section !== 'horn' && event.source === event.weapon && event.weapon !== 'katana' ? 'Headshot · ' : '') + Math.round(event.power) + ' damage')
  if (type === 'attack' && event.message === 'spin') combatCue('Red orbit', '360° cut')
  if (type === 'evade' || type === 'parry')
    combatCue(
      type === 'evade' ? 'Timebreak' : 'Parry',
      type === 'evade'
        ? (event.power ? '+' + Number(event.power.toFixed(2)) + ' charge' : 'Fully charged') + ' · Counter now'
        : 'Counter now',
    )
  if (type === 'sidestep') combatCue('Dodged', 'Ghost Step')
  if (type === 'loaded' && !calmMotion.matches) {
    element('ammo').animate(
      [
        { color: '#87faff', textShadow: '0 0 12px #42d4ff' },
        { color: '#fff', textShadow: '0 0 0 transparent' },
      ],
      { duration: 340 },
    )
  }
  if (type === 'hurt' || type === 'evade') {
    const edge = element('impact-edge')
    edge.style.background =
      type === 'hurt'
        ? 'radial-gradient(ellipse at ' + (50 + 40 * dx) + '% ' + (50 + 40 * dy) + '%, transparent 48%, #cb2b35ab 100%)'
        : 'radial-gradient(ellipse, transparent 47%, #54ebe678 96%)'
    edge.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: type === 'evade' ? 535 : 330 })
  }
  if (settings.shake) recoilCamera.push(event)
}
/** True while a system message is up. `playUnsaved`: the player chose to go on without saving. */
let halted = false
let playUnsaved = false
let goalPoint: Location | undefined
let rewardAfter: (() => void) | undefined
const projected = new THREE.Vector3()
actors.effects.blood = settings.blood
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const raycaster = new THREE.Raycaster()
const aimTarget = new THREE.Vector3()
const ndc = new THREE.Vector2()
const focus = new THREE.Vector3()
const view = new THREE.Vector3()
const introPosition: Location = { ...TRAIL.capsule }
const displayNumber = new Intl.NumberFormat('en-US')
const {storage, progression} = await session()
/** Show only the saved card. Nothing on the presentation reel rerolls its grade. */
function vaultDraw(before: ProgressionState, state: ProgressionState, id: VaultCard, fromChest = false): Draw {
  const spec = VAULT.find(c => c.id === id)!
  const entry = state.vault.find(c => c.id === id)!
  const old = before.vault.find(c => c.id === id)
  const { current, grade } = lensStudy(state, entry)
  const level = entry.level ?? 1
  const research = grade !== entry.rarity ? ' ' + grade + ' research raises the starting rank.' : ''
  return {
    tablet: prizeTablet(spec, entry.rarity, current, state.tuning),
    fromChest,
    card: { title: spec.title, rarity: entry.rarity, text: spec.description + research },
    was: old?.rarity,
    instead: old?.rarity !== 'Mythical' ? undefined
      : level > (old.level ?? 1) ? 'Mythical copy · Card level ' + level + ' of 3'
        : 'Already at maximum level · Converted to 8 essence',
  }
}
const hideout = new HideoutPanel(panel, progression, (before?: ProgressionState) => {
  refreshCamp()
  if (before) {
    const state = progression.state
    const worn = state.coffer.equipped
    if (worn.length !== before.coffer.equipped.length || worn.some((id,i) => before.coffer.equipped[i] !== id))
      audio.fitPart(worn.length < before.coffer.equipped.length ? 'sheath' : 'artifact')
    const learned = state.hero.skills.length > before.hero.skills.length
    const modded =
      state.tuning !== before.tuning &&
      Object.keys(state.tuning).some((k) => state.tuning[k as SurvivorPowerId] !== before.tuning[k as SurvivorPowerId])
    const chest = state.coffer.chests.findIndex((count, i) => count < before.coffer.chests[i])
    const decoded = state.research.length > before.research.length
    const drops = rewardsSince(before, state)
    const implanted = state.hero.implants.length > before.hero.implants.length
    const upgraded = state.hero.implants.some((id) => state.clinic.ranks[id] !== before.clinic.ranks[id])
    const geared = JSON.stringify(state.inventory.items) !== JSON.stringify(before.inventory.items)
    const ranks = (items: typeof state.inventory.items) => items.map((item) => item.id + item.rarity).join()
    const melded = state.inventory.items.length < before.inventory.items.length
    const made = geared && !melded && state.inventory.items.length === before.inventory.items.length + 1
      ? state.inventory.items.find(item => !before.inventory.items.some(old => old.id === item.id))
      : undefined
    // The bench shows a level or a tier itself, on the piece. Only a new rarity is worth stopping for.
    if (geared && ranks(state.inventory.items) === ranks(before.inventory.items)) return
    const contract = state.claimed.find((id) => !before.claimed.includes(id))
    const { drawn } = progression
    progression.drawn = undefined
    if (drawn && state.coffer.keys < before.coffer.keys) {
      // The physical chest and its receipt still play first. Hide the identity
      // until the sealed card turns. There is only one grant, in openChest.
      const showCard = () => rewardScreen('Chest card', [], undefined,
        { kind: 'draw', site: 'hearth', draw: vaultDraw(before, state, drawn, true) })
      const goods = drops.map(item => item.key === drawn
        ? { key: 'cards', label: 'Sealed card', amount: 1 } : item)
      return rewardScreen('Chest opened', goods, showCard,
        { kind: 'chest', grade: grades[chest], voice: (what, grade) => audio.haul(what, grade) })
    }
    const [title, scene]: [string, Scene] = contract
      ? [contracts[contract].title, { kind: 'contract' }]
      : drawn
        ? ['New card', { kind: 'draw', draw: vaultDraw(before, state, drawn) }]
        : state.coffer.keys < before.coffer.keys
          ? ['Chest opened', { kind: 'chest', grade: grades[chest], voice: (what, grade) => audio.haul(what, grade) }]
          : state.coffer.visits > before.coffer.visits
            ? ['Daily delivery', { kind: 'delivery' }]
            : learned
              ? ['Skill unlocked', { kind: 'skill' }]
              : modded
                ? ['Power upgraded', { kind: 'power' }]
                : decoded
                  ? ['Signal decoded', { kind: 'signal', grade: state.research.at(-1)?.rarity }]
                  : implanted || upgraded
                    ? [implanted ? 'Implant installed' : 'Implant upgraded', { kind: 'clinic' }]
                    : chest >= 0
                      ? ['Chests fused', { kind: 'forge' }]
                      : geared
                        ? melded
                          ? ['Three become one', { kind: 'forge', grade: drops.at(-1)?.rarity }]
                          : [made ? ITEMS[made.kind].label + (state.workshop.parts < before.workshop.parts ? ' forged' : ' acquired') :
                            'Gear upgraded', { kind: 'forge' }]
                        : ['Added to your pack', { kind: 'pack' }]
    rewardScreen(title, drops, undefined, scene)
  }
})

type Screen = 'menu' | 'camp' | 'intro' | 'run'
let screen: Screen = 'menu'
let sim: CombatSim | undefined
let modalKind = ''
let studio: MasteryStudio | undefined
function leaveStudio() {
  if (!studio) return
  const old = studio
  studio = undefined
  camp.hidden = !panelOpen
  old.dispose()
  renderer.shadowMap.needsUpdate = true
  backdrop.refresh()
}
let yard: PracticeYard | undefined
let practiceMove: LessonAttack | undefined

let pendingYard: LessonAttack | undefined
function leaveYard() {
  leaveStudio()
  pendingYard = undefined
  if (!yard) return
  yard.dispose()
  yard = undefined
  renderer.shadowMap.needsUpdate = true
  backdrop.refresh()
}
let selectedStage = title.stage
let renderedPhase = 0
let descent: Descent | undefined
const way = new Crossing()
const stoneStep = (side: number) => audio.step('stone', side)
function leaveShaft() {
  document.body.classList.remove('in-shaft')
  element('crossing').classList.remove('shaft')
}

let hiddenUntilReady = false
let guided = true
let trackedSupply: FieldNode | undefined
let trackedBuilding: Building | undefined
let lastRingHit: RingImpact | undefined
let trackEcho = false
let rescuePod: Location | undefined
let hatchTime = 0
let trackRescue = false
const surveyBook = new SurveyBook()
let chartTick = -10
const miniSurvey = document.createElement('button')
miniSurvey.id = 'mini-survey'
miniSurvey.dataset.action = 'survey'
miniSurvey.setAttribute('aria-label', 'Open sector map')
miniSurvey.innerHTML = '<canvas width="188" height="188"></canvas>' +
  '<small class="shrine-needle" aria-hidden="true" hidden><i></i><em id="shrine-range"></em></small>'
const shrineNeedle = miniSurvey.querySelector<HTMLElement>('.shrine-needle')!
const miniCanvas = miniSurvey.querySelector('canvas')!
hud.querySelector('.hud-score')!.append(miniSurvey)

let trial = false
let hudSignature = ''
let seed = 0
let runId = ''
let packedBreakfast: number | undefined
// The personal best this run is chasing, frozen at the start so the HUD can
// celebrate the moment it is passed.
let chase: RunRecord | undefined
let chased = { time: false, score: false }
let accumulator = 0
/** Places between two steps of the fight, and the clock of the screen. */
let between: Between | undefined
let chaseBetween: Between | undefined
const pace = new Pace()
/** Where the camera was asked to look at the last picture. */
const viewed = new THREE.Vector3()
let shake = 0
/** How far the picture has stepped back for the host of the fourth map. */
let hallView = 0
let noticeTime = 0
let inputTime = 0
let trayTime = 0
let previous = performance.now()
let modalFocus: HTMLElement | null = null

// Mouse aim needs the canvas bounds on every sample. Reading them live forces
// a synchronous layout after each HUD change, so measure only on resize.
let canvasRect = renderer.domElement.getBoundingClientRect()
const measureCanvas = () => {
  canvasRect = renderer.domElement.getBoundingClientRect()
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measureCanvas).observe(renderer.domElement)
addEventListener('resize', measureCanvas)
addEventListener('scroll', measureCanvas, { passive: true })
const controller = new GameInput(renderer.domElement, (x, y) => {
  const rect = canvasRect.width ? canvasRect : renderer.domElement.getBoundingClientRect()
  ndc.set(((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2)
  raycaster.setFromCamera(ndc, camera)
  if (!raycaster.ray.intersectPlane(aimPlane, aimTarget)) return { x: 0, y: -1 }
  const position = screen === 'intro' ? introPosition : sim?.player
  return { x: aimTarget.x - (position?.x ?? 0), y: aimTarget.z - (position?.y ?? 0) }
})
const arrival = new Arrival(covered => {
  // Story, rewards and the loading error's Retry remain above the surface.
  hud.inert = camp.inert = covered
  controller.setCovered(covered)
  if (!covered) element('crossing').hidden = true
})
const campCall = new CampCall()
const featDock = new FeatDock(element('feat-dock'), (slot) => controller.button(slot))
const reloadButton = element<HTMLButtonElement>('reload-weapon')
const paintReloadMagic = reloadMagic(reloadButton)
reloadButton.addEventListener('pointerdown', (event) => {
  // Secondary touches may never produce a click while another thumb is moving.
  if (event.button !== 0 || reloadButton.disabled) return
  event.preventDefault()
  controller.requestReload()
})
reloadButton.addEventListener('click', (event) => {
  if (event.detail === 0) controller.requestReload()
})
controller.configure({ aimDeadzone: settings.aimDeadzone, swipes: true, buttonSpecial: !settings.swipes })

function showScreen(next: Screen): void {
  surface = undefined
  archivePrompt = false
  houseLock = new HouseLock()
  turns = [0, 0, 0]
  slabOffset = misses = 0
  showHint = false
  pathView.visible = false
  haul = {}
  rescuePod = undefined
  trackRescue = false
  chartTick = -10
  hatchTime = 0
  trackEcho = false
  element('echo-track').hidden = true
  way.end()
  arrival.end()
  leaveShaft()
  hiddenUntilReady = false
  element('crossing').className = ''
  element('crossing').hidden = true
  element('compass-toggle').hidden = true
  screen = next
  pursuit = undefined
  activation = 0
  menu.hidden = next !== 'menu'
  hud.hidden = next === 'menu'
  hud.classList.remove('wounded', 'max-chain', 'ready-counter', 'fallen')
  element('score').dataset.factor = '1'
  hud.dataset.screen = next
  element('quest-panel').removeAttribute('data-project')
  campBearing.clear()
  paintReloadMagic(undefined, 0)
  panelOpen = false
  camp.hidden = true
  needRelease = true
  working = false
  workTarget = undefined
  fieldView.bind(undefined)
  goalPoint = undefined
  surveyBook.focus = undefined
  world.setTrail('off')
  element('guide-arrow').hidden = true
  element('pursuit').hidden = true
  element('journey-help').hidden = next !== 'camp'
  impactFreeze = impactDelay = kick = 0
  recoilCamera.reset()
  element('tempo-cue').hidden = true
  awards.clear()
  metGoal = ''
  for (const id of ['work', 'level-flash', 'boss-hud', 'training-progress', 'build-tray', 'objective-progress'])
    element(id).hidden = true
  element('charge-hud').hidden = next !== 'run'
  element('leave-camp').hidden = next !== 'camp'
  element('field-stock').hidden = next !== 'camp'

  notice.hidden = true
  controller.setEnabled(next !== 'menu')
  accumulator = 0
}

/** Pages that share the gilded desk: frame, seal and painting. */
const desks = ['settings', 'gauge', 'controls', 'pause', 'archive', 'deploy', 'cards', 'directory', 'reliquary']

function showModal(kind: string, content: string, wide = false): void {
  leaveWatch()
  leaveYard()
  audio.stopVoice()
  if (modal.hidden) modalFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  modalKind = kind
  modalContent.dataset.view = kind
  modalContent.scrollTop = 0
  controller.setEnabled(false)
  modalContent.classList.toggle('story-box', kind === 'story')
  modalContent.classList.toggle('trader-box', kind === 'trader')
  modalContent.classList.toggle('wide', wide)
  modalContent.classList.toggle('reward-modal', kind === 'cards')
  modalContent.classList.remove('crossroads')
  const desk = desks.includes(kind)
  modalContent.classList.toggle('desk', desk)
  modalContent.innerHTML =
    (desk
      ? `<span class="desk-seal medal" aria-hidden="true"><span class="medal-heart">${kind === 'cards' ? `<b class="run-level">${sim?.level ?? ''}</b>` : compassLogo}</span></span>`
      : '') + content
  modal.hidden = false
  modal.scrollTop = 0
  const first = kind === 'pause' ? '[data-action="close"]' : 'button:enabled, input:enabled'
  modalContent.querySelector<HTMLElement>(first)?.focus({ preventScroll: true })
}

/** A message from the browser's side of things. It rests on top of every other screen and holds the game still. */
function systemDialog(kind: string, card: RegalCard, actions: [string, () => void][]) {
  if (document.querySelector(`dialog[data-alert="${kind}"]`)) return
  const dlg = document.createElement('dialog')
  dlg.className = 'system-alert'
  dlg.dataset.alert = kind
  dlg.innerHTML = regalMarkup(card, 'alert-' + kind)
  dlg.setAttribute('aria-labelledby', 'alert-' + kind)
  const row = dlg.querySelector('.regal-actions')!
  for (const [label, act] of actions) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = row.childElementCount ? 'secondary' : 'primary'
    button.textContent = label
    button.onclick = () => {
      dlg.close()
      act()
    }
    row.append(button)
  }
  halted = true
  controller.setEnabled(false)
  dlg.onkeydown = (event) => event.stopPropagation()
  dlg.oncancel = (event) => event.preventDefault()
  dlg.onclose = () => {
    dlg.remove()
    halted = !!document.querySelector('dialog.system-alert')
    if (!halted && !modalKind && screen !== 'menu' && !panelOpen && !claiming) controller.setEnabled(true)
  }
  document.body.append(dlg)
  dlg.showModal()
}
const saveHelp: RegalCard['points'] = [
  ['drive', 'Free up some storage on this device'],
  ['veil', 'Leave private browsing, if you are using it'],
]
function storageTrouble(kind: SaveTrouble) {
  if (kind === 'stale') {
    // Nothing is in progress in the menu, so just pick up the newer profile.
    if (screen === 'menu' && modalKind !== 'reset-profile') location.reload()
    else
      systemDialog(
        'stale',
        {
          badge: 'twin',
          kicker: 'Two timelines',
          title: 'Your expedition has moved on in another tab',
          text: 'You played on in another tab or window. Its progress is newer, so this one has stopped saving to protect it.',
          points: [['drive', 'Everything from the other tab is saved']],
        },
        [['Load the latest progress', () => location.reload()]],
      )
    return
  }
  if (playUnsaved) return
  systemDialog(
    'unsaved',
    {
      tone: 'ember',
      art: 'archive',
      badge: 'drive-lost',
      kicker: 'Save interrupted',
      title: 'Your progress is not being saved',
      text: 'The browser refused to write to this device. What you earn from here on exists only in this window.',
      points: saveHelp,
      note: 'If you play on, keep this window open. Closing it loses everything since the last save.',
    },
    [
      ['Try saving again', () => storage.retry()],
      ['Play on without saving', () => (playUnsaved = true)],
    ],
  )
}

function closeModal(): void {
  leaveWatch()
  leaveYard()
  audio.stopVoice()
  backdrop.close()
  modal.hidden = true
  if (modalKind === 'reliquary' || modalKind === 'cutting') {
    modal.querySelector('.ascent')?.remove()
    refreshCamp()
    hideout.render()
  }
  modalKind = ''
  controller.setEnabled(screen !== 'menu' && !panelOpen && !claiming)
  if (modalFocus?.isConnected && !modalFocus.closest('[hidden]')) modalFocus.focus()
  modalFocus = null
}

function updateMission() {
  element('echo-track').querySelector('i')!.innerHTML = lootIcon('fragments')
  paintMission(menu, progression, selectedStage, stage => { selectedStage = stage })
}

function refreshBuildings(): void {
  const state = progression.state
  campBearing.layout(state.buildings, state.hero.level >= artifactGate)
  world.setBuildings(state.buildings, progression.hasFinding('nadir'), state.workshop.stations, campSigns(progression), state.epilogue, state.unsentLetters.length, state.homestead, carried(state.campaign), rescued(state.campaign), mountedWeapon(state.disciplines), state.campaign.log?.stations)
}

function refreshCamp(): void {
  const state = progression.state
  if (world.machine) world.machine.visible = state.hero.level >= artifactGate && progression.buildInfo('hearth').completed
  if (field.camp && field.revealPlots(progression) && sim?.perimeter) fieldView.bind(field)
  const exit = element('leave-camp')
  const duty = progression.nextDuty
  if (exit.firstChild) exit.firstChild.textContent = duty ? 'Guide ' : 'Expedition '
  exit.setAttribute('aria-label', duty ? dutyLine(duty) : 'Choose expedition')
  const waiting = errands(progression)
  const badge = element('camp-errands')
  badge.hidden = !waiting
  badge.textContent = String(waiting)
  element('journey-help').setAttribute(
    'aria-label',
    waiting ? 'Camp, ' + waiting + ' houses with something waiting' : 'Camp',
  )
  paintBanner(element('hero-banner'), state)
  actors.dress(outfit(state.inventory), state.clinic.ranks)
  refreshBuildings()
  actors.pets.settle(
    state.pets.map((pet) => ({
      id: pet.id,
      species: pet.species,
      assigned: pet.assignment === 'expedition',
      campMode: pet.campMode,
      grade: petBuild(pet).grade,
      level: pet.level,
      young: pet.stage === 'juvenile',
      egg: pet.stage === 'egg',
    })),
    progression.buildInfo('hatchery').phase,
  )
  const endless = element<HTMLButtonElement>('endless')
  endless.disabled = state.stats.victories === 0 || !!duty
  endless.hidden = endless.disabled
  const deploy = camp.querySelector<HTMLButtonElement>('.camp-footer [data-action="deploy"]')
  if (deploy?.firstChild) {
    deploy.firstChild.textContent = duty ? 'Guide ' : 'Deploy '
    deploy.setAttribute('aria-label', duty ? dutyLine(duty) : 'Choose expedition')
  }
  endless.title = endless.disabled ? 'Clear Salisbury to unlock' : 'Play Endless'
  // Show the dive to beat right on the button.
  const best = state.records.endless
  endless.replaceChildren('Endless')
  if (!endless.disabled && best.time) {
    const line = document.createElement('small')
    line.textContent = 'Depth ' + best.depth + ' · ' + formatTime(best.time) + ' · ' + displayNumber.format(best.score)
    endless.append(line)
  }
}

function rewardScreen(title: string, items: Reward[], done?: () => void, scene?: Scene) {
  if (!items.length && !scene?.draw) {
    done?.()
    return
  }
  claiming = true
  needRelease = true
  audio.stopVoice()
  controller.setEnabled(false)
  if (scene?.kind === 'chest' && screen === 'camp' && showpiece.ready && items.length)
    return campChest(title, items, scene, () => {
      claiming = false
      controller.setEnabled(!modalKind && !panelOpen)
      done?.()
    })
  if (title === 'Rewards secured' && items.length >= 5) narrator.once(crewGuide.haul, 'Narrator', false)
  revealRewards(
    title,
    items,
    (step) => {
      if (scene?.draw) {
        if (step === 'drop') return audio.tablet('turn')
        if (step === 'fly') return audio.tablet('choose')
        if (step === 'slam') {
          const index = GRADES.findIndex(g => g === scene.draw!.card.rarity)
          return audio.tablet('land', index < 0 ? 4 : index)
        }
      }
      audio.rewardCue(step)
    },
    () => {
      claiming = false
      controller.setEnabled(!modalKind && screen !== 'menu' && !panelOpen)
      done?.()
    },
    scene,
  )
}

/** A chest she has the key for comes down beside the fire and opens there. */
function campChest(title: string, goods: Reward[], scene: Scene, done: () => void) {
  const still = calmMotion.matches
  const { items, rest } = shareOut(goods, MOST)
  const tints = GRADES.map((grade) => rarityColors[grade]!)
  const gradeOf = (rarity?: string) =>
    rarity === 'Relic' ? 4 : Math.max(0, GRADES.indexOf(rarity as (typeof GRADES)[number]))
  const grade = gradeOf(scene.grade)
  const spot = { x: 0, y: 3.1 }
  const { size } = SpoilsView.stance(spot)
  const yaw = 0.24
  const at = { x: spot.x, y: 0.56 * size, z: spot.y }
  document.body.classList.add('showing')
  actors.spoils.shown = { look: showpiece.chest, guest: { ...spot, yaw, size } }
  actors.stand.x = spot.x + 1.5
  actors.stand.y = spot.y - 0.5
  actors.stand.yaw = Math.atan2(-1.5, 0.5)
  showLive({
    sealed: true,
    kicker: title,
    title: scene.grade + ' chest',
    tint: tints[grade]!,
    tints,
    items: items.map((item) => ({
      icon: item.key,
      grade: gradeOf(item.rarity),
      tint: rewardTint(item),
      title: item.label,
      rarity: item.rarity ?? '',
      text: item.detail?.split(/(?<=[.!?]) /)[0] ?? (item.amount > 1 ? '+' + item.amount.toLocaleString('en-US') : ''),
    })),
    foot: rest.length
      ? `<ul class="live-goods">${rest.map(({ key, label, amount }) => `<li title="${label}">${lootIcon(key)}<b>+${amount.toLocaleString('en-US')}</b><span class="sr-only">${label}</span></li>`).join('')}</ul>`
      : '',
    actions: [['Continue', done]],
    live: {
      begin: (on) =>
        showpiece.begin({
          ...on,
          at,
          yaw,
          size,
          shot: chestShot(at, size, 0),
          falls: true,
          kind: 'chest',
          grade,
          tints,
          still,
          picture: lootIcon,
          cue: (what, weight) => audio.haul(what, weight),
          jolt: (force) => {
            if (settings.shake) shake = Math.max(shake, force)
          },
        }),
      skip: () => showpiece.skip(),
      leave: (then) =>
        showpiece.leave({ x: actors.stand.x, y: actors.stand.y }, () => {
          document.body.classList.remove('showing')
          actors.spoils.shown = undefined
          then()
        }),
    },
  })
}

/** Three sheets of four paintings each. */
const SHEETS = ['early', 'later', 'fourth']
// A log page and its five thumbnails reuse one decoded landscape. A
// missing illustration must never hold up a scene or the return to camp.
const chartPlates: string[] = []
function paintLog() {
  const targets = modalContent.querySelectorAll<HTMLElement>('[data-log-plate]')
  if (!targets.length) return
  void import('./afterVistas.ts').then(({afterVista}) => {
    for (const target of targets) {
      if (!target.isConnected || !target.dataset.logPlate) continue
      const index = Number(target.dataset.logPlate)
      const image = chartPlates[index] ??= 'url("data:image/svg+xml,' + encodeURIComponent(afterVista(index)) + '")'
      if (target instanceof HTMLButtonElement) target.style.setProperty('--scene', image)
      else target.style.backgroundImage = image
    }
  }).catch(() => undefined)
}
function panelArt(picture: number, vista?: number) {
  if (vista !== undefined) return '<div class="scene-art" aria-hidden="true" data-log-plate="' + vista + '"></div>'
  return (
    '<div aria-hidden="true" class="scene-art ' + SHEETS[picture >> 2] + '" style="--row:' + (picture % 4) + '"></div>'
  )
}
function playScene(key: string, done: () => void = closeModal, replay = false, extra = false) {
  const source = scenes[key]
  const scene = source && key.endsWith('-won') ? recording(source, progression.state.campaign, extra) : source
  if (!scene) {
    done()
    return
  }
  let current = 0
  function speak() {
    const [speaker, text] = scene.lines[current]
    const last = current === scene.lines.length - 1
    storyNext = () => {
      if (!last) {
        current++
        speak()
        return
      }
      if (!replay) progression.remember(key)
      needRelease = true
      done()
    }
    showModal(
      'story',
      panelArt(scene.picture, scene.vista) +
        '<article><div class="scene-name"><div class="talker ' +
        speaker.toLowerCase() +
        (key.endsWith('-boss') ? ' danger' : key.endsWith('-entry') ? ' resolve' : '') +
        '"></div><div><span class="kicker">' +
        scene.title +
        '</span><h2 id="modal-heading">' +
        speaker +
        '</h2></div></div><p>' +
        text +
        '</p><div class="scene-foot"><small>' +
        scene.lines.map((_, i) => (i === current ? '◆' : '◇')).join(' ') +
        '</small><button class="primary" data-action="story-next">' +
        (last ? (replay ? 'Back' : scene.action) : 'Continue') +
        ' <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 14 13 3M4 3h9v9"/></svg></button></div></article>',
    )
    if (scene.vista !== undefined) paintLog()
    audio.voice(speaker, text)
    const next = scene.lines[current + 1]
    if (next) audio.warmVoice(...next)
  }
  speak()
}
/** "PROLOGUE · 05 / The One Who Waited" becomes a small line and a name. */
function sceneName(key: string) {
  const [chapter, ...name] = scenes[key].title.split(' / ')
  const take = key.endsWith('-won') && tapeLabel(scenes[key], progression.state.campaign)
  if (take) name.push(take)
  return name.length ? `<small>${chapter}</small><b>${name.join(' / ')}</b>` : `<b>${chapter}</b>`
}
type Shelf = 'original' | 'soundings' | 'eclipse' | 'aerie'
let lastShelf: Shelf = 'original'
function memoryBook(shelf?: Shelf) {
  const entries = progression.state.memories.filter((key) => Object.hasOwn(scenes, key))
  const shelfFor = (key: string) => key.startsWith('aerie-') ? 'aerie' : key.startsWith('eclipse-') ? 'eclipse' : key.startsWith('soundings-') ? 'soundings' : 'original'
  const chosen = shelf ?? shelfFor(entries[entries.length-1] ?? '')
  lastShelf = chosen
  const keys = entries.filter(key => shelfFor(key) === chosen)
  const clues = entries.filter((k) => k.endsWith('-shard')).length
  const shelves = (['original','aerie','soundings','eclipse'] as const).filter(book => entries.some(key => shelfFor(key) === book))
  const tabs = shelves.length > 1 ? '<nav class="archive-shelves" aria-label="Story collections">' +
    shelves.map(book => '<button data-shelf="' + book + '" aria-pressed="' + (book === chosen) + '">' +
      (book === 'original' ? 'Meridian' : bookTitle[book]) + '</button>').join('') + '</nav>' : ''
  const note = chosen === 'original' ? clues + ' of 4 notes · Break the purple Echo Shard in sector two of each map.'
    : chosen === 'aerie' ? keys.length + ' / 15 memories · A Borrowed Sky'
    : keys.length + ' / ' + (rescued(progression.state.campaign) >= (chosen === 'soundings' ? 4 : 8) ? 25 : 20) +
      ' recordings · Five memories per crossing.'
  showModal(
    'archive',
    '<span class="kicker">MERIDIAN / ANCHOR ARCHIVE</span><h2 id="modal-heading">Memory Archive</h2>' + tabs +
    '<p>' + note + '</p><div class="memory-list">' +
      keys.map(key => {
        const { picture, vista } = scenes[key]
        const art = vista === undefined
          ? SHEETS[picture >> 2] + '" style="--row:' + picture % 4
          : 'route" data-log-plate="' + vista
        return '<button data-memory="' + key + '"><i class="memory-shot ' + art + '" aria-hidden="true"></i><span>' +
            sceneName(key) +
            '</span><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="#ffd28c" stroke-width="2" aria-hidden="true"><path d="M5 15 15 5M4 3h9v9"/></svg></button>'
      }).join('') +
      '</div><div class="modal-actions"><button class="primary" data-action="close">Back</button></div>',
  )
  if (chosen !== 'original') paintLog()
}
function trader() {
  if (!progression.buildInfo('shop').completed) {
    if (modalKind) closeModal()
    toast('Inez · I’m still waiting for the caravan.')
    return
  }
  const gold = progression.state.coins
  const offers = (Object.keys(caravan) as (keyof typeof caravan)[])
    .map((id) => {
      const offer = caravan[id]
      const [k, v] = Object.entries(offer.gain)[0]
      return (
        '<button class="caravan-offer" data-buy="' +
        id +
        '" ' +
        (gold < offer.cost ? 'disabled' : '') +
        '>' +
        lootIcon(k) +
        '<span>' +
        offer.label +
        ' <strong>× ' +
        v +
        '</strong></span><b>' +
        offer.cost +
        ' ' +
        lootIcon('coins') +
        '</b></button>'
      )
    })
    .join('')
  showModal(
    'trader',
    panelArt(3) +
      '<article><div class="scene-foot"><div><span class="kicker">THE WANDERER · ' +
      (inezSpot(progression.state) === INEZ_STALL ? 'TRADING POST' : 'WEST TRAIL') + '</span><h2 id="modal-heading">Inez</h2></div><b class="purse">' +
      lootIcon('coins') +
      gold +
      '</b></div><p>' +
      merchantGreeting +
      '</p><div class="caravan-list">' +
      offers +
      '</div><button class="secondary" data-action="close">Leave the stall</button></article>',
  )
  narrator.once(merchantGreeting, 'Inez', false)
}
/** Down to the machine in the camp. Its wheels turn in the world, and the page holds the words and the buttons. */
function liveReliquary(machine: NonNullable<typeof world.machine>) {
  const { angle } = RELIQUARY
  const still = calmMotion.matches
  const tints = grades.map((grade) => rarityColors[grade]!)
  // A step out of the front of the machine, a step to its right.
  const spot = (out: number, right: number, y: number) => ({
    x: RELIQUARY.x - Math.sin(angle) * out + Math.cos(angle) * right,
    y,
    z: RELIQUARY.z + Math.cos(angle) * out + Math.sin(angle) * right,
  })
  const page = (width: number, height: number) => ({
    scale: Math.min(width / 1.5, height / (height > width ? 2.2 : 2.36)),
    x: 0.5,
    y: height > width ? 0.38 : 0.46,
  })
  const dialog = document.createElement('dialog')
  dialog.className = 'live-slot'
  dialog.setAttribute('aria-labelledby', 'slot-heading')
  dialog.innerHTML = liveSlotMarkup()
  const place = () => {
    const { innerWidth: width, innerHeight: height } = window
    const { scale, y } = page(width, height)
    dialog.style.setProperty('--wheel', Math.round(scale * MACHINE.wheel) + 'px')
    dialog.style.setProperty('--under', Math.round(y * height + scale * 0.4) + 'px')
    dialog.style.setProperty('--lever', Math.round(width / 2 + scale * 0.87) + 'px')
  }
  place()
  window.addEventListener('resize', place)
  claiming = true
  needRelease = true
  audio.stopVoice()
  controller.setEnabled(false)
  document.body.classList.add('showing')
  document.body.append(dialog)
  dialog.showModal()
  const beside = spot(0.5, 1.5, 0)
  actors.stand.x = beside.x
  actors.stand.y = beside.z
  actors.stand.yaw = Math.atan2(RELIQUARY.x - beside.x, RELIQUARY.z - beside.z)
  machine.busy = true
  const window3 = spot(MACHINE.front, 0, MACHINE.window)
  showpiece.hold({ at: window3, from: -angle, pitch: 0.13, lens: 30, frame: page, clear: [1.05, 1.15] }, still)
  const leave = () => {
    if (!dialog.open) return
    window.removeEventListener('resize', place)
    dialog.close()
    dialog.remove()
    machine.busy = false
    machine.glow()
    showpiece.release()
    document.body.classList.remove('showing')
    claiming = false
    controller.setEnabled(!modalKind && screen !== 'menu' && !panelOpen)
    refreshCamp()
    hideout.render()
  }
  dialog.querySelector<HTMLElement>('.slot-back')!.onclick = leave
  dialog.oncancel = (event) => {
    event.preventDefault()
    leave()
  }
  dialog.onkeydown = (event) => {
    event.stopPropagation()
    if (event.repeat) event.preventDefault()
  }
  tendSlot(dialog, {
    game: progression,
    host: dialog,
    tints,
    cue: (what, grade) => audio.machine(what, grade),
    sparks: burst,
    still,
    machine,
    arrive({ id, grade, rarity, tint, kicker, title, text, actions }) {
      dialog.classList.add('away')
      showLive({
        kicker,
        title: '',
        tint,
        tints,
        items: [{ icon: 'artifact-' + id, grade, title, rarity, text }],
        actions: actions.map(([label, act]) => [
          label,
          () => {
            dialog.classList.remove('away')
            act()
          },
        ]),
        live: {
          begin: (on) =>
            showpiece.begin({
              ...on,
              at: spot(0.46, 0, MACHINE.tray),
              yaw: -angle,
              size: 0.45,
              kind: 'tray',
              grade: Math.min(5, grade),
              tints,
              still,
              picture: lootIcon,
              cue: (what, weight) => audio.haul(what, weight),
              jolt: (force) => {
                if (settings.shake) shake = Math.max(shake, force)
              },
            }),
          skip: () => showpiece.skip(),
          leave: (done) => showpiece.leave({ x: beside.x, y: beside.z }, done),
        },
      })
    },
  })
}

/** The machine with three wheels. A turn that was paid for waits here until it is settled. */
function reliquary() {
  if (progression.state.hero.level < artifactGate || !progression.buildInfo('hearth').completed) return
  const { machine } = world
  if (screen === 'camp' && machine?.ready && showpiece.ready) return liveReliquary(machine)
  showModal('reliquary', slotMarkup(), true)
  tendSlot(modalContent, {
    game: progression,
    host: modal,
    tints: grades.map((grade) => rarityColors[grade]!),
    cue: (what, grade) => audio.machine(what, grade),
    sparks: burst,
    still: calmMotion.matches,
  })
}
hideout.openBoard = showChallenges
hideout.reliquary = reliquary
hideout.wheelSound = (step, grade) => step === 'lever' ? audio.machine('lever', grade) : audio.reel(step, grade)
hideout.cutting = () => {
  gemFamily = -1
  gemSlot = 'socket'
  workpiece = progression.state.inventory.items.findIndex(
    (item) => item.id === progression.state.inventory.equipped.melee,
  )
  showModal('cutting', lapidary(progression, workpiece, gemSlot), true)
}
hideout.recipeTracker = {
  current: () => surveyBook.recipe,
  toggle: (id) => {
    surveyBook.track(id)
    trackedSupply = undefined
    trackingTree = false
    trackedBuilding = undefined
    chartTick = -10
    guided = true
  },
}
hideout.survey = () => {
  if (!sim?.perimeter) return
  return supplyMap(
    field,
    sim.player,
    (site) => {
      if (!sim?.perimeter || site.cooldown) return
      surveyBook.clear()
      trackedSupply = site
      trackingTree = false
      trackedBuilding = undefined
      guided = true
      audio.signal(2)
      resumeCamp()
      guideHome(sim.player)
    },
    progression,
  )
}
hideout.describe = (text, guide) => (text ? narrator.once(text, 'Narrator', !!guide) : audio.stopVoice())
hideout.next = () => campGoal(progression, field, sim?.player ?? { x: 0, y: 0 }, trackedBuilding, campErrand?.node)
hideout.trackBuilding = (site) => {
  resumeCamp()
  showTheWay(site)
}
hideout.letter = (index) => {
  const l = letters[index]
  const intro =
    index === 2 ? (progression.state.memories.includes('letter-0-0') ? seraLetterPreface : seraLetterAlternate) : ''
  const question = index === 1 && progression.state.memories.includes('letter-0-1') ? inezLetterPreface : ''
  showModal(
    'story',
    panelArt(l.picture) +
      '<article><div class="scene-name"><div class="talker ' +
      l.speaker.toLowerCase() +
      '"></div><div><span class="kicker">LETTER 0' +
      (index + 1) +
      ' · ' +
      l.speaker +
      '</span><h2 id="modal-heading">' +
      l.title +
      '</h2></div></div><p>' +
      intro +
      question +
      l.text +
      '</p><div class="letter-choice"><small>Choose a response · your choice is permanent</small>' +
      l.options
        .map((o, j) => '<button data-answer="' + j + '">' + o.title + ' <b>' + o.bonus + '</b></button>')
        .join('') +
      '<button data-later>Read later</button></div></article>',
  )
  audio.voice(l.speaker, intro + question + l.text)
  modalContent.querySelector<HTMLElement>('[data-later]')!.onclick = closeModal
  for (const button of modalContent.querySelectorAll<HTMLButtonElement>('[data-answer]')) {
    button.onclick = () => {
      const choice = Number(button.dataset.answer)
      if (!progression.readLetter(index, choice)) return
      const option = l.options[choice]
      hideout.render()
      showModal(
        'story',
        panelArt(l.picture) +
          '<article><div class="scene-name"><div class="talker liv"></div><h2 id="modal-heading">Liv</h2></div><p>' +
          option.reply +
          '</p><button class="primary" data-accept>Remember</button></article>',
      )
      audio.voice('Liv', option.reply)
      modalContent.querySelector<HTMLElement>('[data-accept]')!.onclick = () => {
        closeModal()
        rewardScreen(l.title, [
          {
            key: option.key,
            label: option.bonus,
            amount: 1,
            rarity: 'Legendary',
            detail: 'Permanent from the next expedition',
          },
        ])
      }
    }
  }
}
function showEnding(done: () => void) {
  rewardAfter = done
  const choices = endingOptions(progression.state.memories)
  showModal(
    'ending',
    '<span class="kicker">THE LAST SECOND</span><h2 id="modal-heading">Liv\'s choice</h2>' +
      panelArt(7) +
      '<p>What do you want Sera to remember?</p><div class="modal-actions">' +
      choices
        .map((choice) => '<button class="primary" data-ending="' + choice.id + '">' + choice.label + '</button>')
        .join('') +
      '</div>',
  )
}
function enterCamp() {
  startRun(false, false, true)
}

/** Liv's own page: every stat from her first night to now, and what each level opened. */
function showProfile() {
  claiming = true
  needRelease = true
  controller.setEnabled(false)
  audio.rewardCue('drop')
  const gun = weaponNames[sidearm(progression)]
  if (screen === 'camp' && progression.buildInfo('home').completed)
    narrator.once(firstGuide.profile)
  openProfile(progression, gun, {
    done: () => {
      claiming = false
      controller.setEnabled(!modalKind && screen !== 'menu' && !panelOpen)
    },
    upgrade: screen === 'camp' ? ({ id, implant }) => {
      if (id === 'attributes') visit('home')
      else if (id === 'skills') visit('home', { tab: 'skills' })
      else if (id === 'equipment') visit('stash')
      else visit('ripperdoc', implant ? { tab: 'character', implant } : undefined)
    } : undefined,
    // Points are spent at home, so the page can take her straight there once it stands.
    spend: screen === 'camp' && progression.buildInfo('home').completed ? () => {
      visit('home')
      if (progression.state.hero.skillPoints) hideout.openSkills()
    } : undefined,
  })
}

/** The arrow on the ground leads to the next thing to do. */
function showTheWay(site?: Building) {
  surveyBook.clear()
  guided = true
  trackedSupply = undefined
  trackingTree = false
  trackedBuilding = site
  needRelease = true
  if (sim) guideHome(sim.player)
}

/** Every house on one page, in building order: what it is for, what waits there, and a press to step inside. */
let relayShown = false


const hitBackHint = 'At half HP or less, hit back with a manual weapon within ' + REPLY_SECONDS +
  's to regain ' + REPLY_SHARE * 100 + '% of the last wound.'
const wardSummary = WARD_REDUCTION * 100 + '% less incoming damage. +' + HAND_HEAL +
  ' HP per pick, +' + LANDMARK_HEAL + ' at stairs and bosses. Duels top one reserve up to ' + DUEL_STOCK * 100 + '%.'
const wardHint = 'Up to ' + WARD_HITS + ' follow-up hits within ' + WARD_SECONDS +
  's of the last hit deal 75% less damage (50% in duels).'

function dutyLine(id: Building) {
  const info = progression.buildInfo(id)
  return info.label + ' · ' + (info.completed ? (id === 'home' || id === 'hearth' ? lessons[id] : induction[id][1]) : info.next)
}

// Every departure shares this check, including direct play, the jetty,
// a gamepad shortcut and a route whose assets have just finished loading.
function guideBeforeDeparture() {
  const site = progression.nextDuty
  if (!site) return false
  if (screen !== 'camp' || !sim) enterCamp()
  else {
    if (panelOpen) resumeCamp()
    if (modalKind) closeModal()
    showTheWay()
  }
  toast(dutyLine(site))
  return true
}

function readinessPanel(deploy = false) {
  const state = progression.state
  if (progression.nextDuty) return '<section class="next-step"><div><small>BEFORE DEPARTURE</small>' +
    '<span>Finish the marked building and use it. If the woods run dry, the crew covers the missing material on site.</span></div></section>'
  const opening = deploy && !state.campaign.cleared.liv && threatOf(1) === 0
  if (prepared(state)) {
    if (!opening) return ''
    return '<section class="next-step"><div><small>HEARTH WARD · UNTIL YOU CLEAR STONEHENGE</small>' +
      '<span>' + wardSummary + ' ' + wardHint + ' ' + hitBackHint + '</span></div></section>'
  }
  // The first two lessons otherwise both say "Build Hearth first".
  const lines = !deploy && !state.buildings.home && !state.buildings.forge &&
    !state.preparation.hero && !state.preparation.weapon && !progression.buildInfo('hearth').completed
    ? ['Learn a skill at the Cabin and improve a weapon at the Forge.']
    : readinessLines(progression)
  return '<section class="next-step"><div><small>SALISBURY · BEFORE THE STAIRS</small>' +
    lines.map((line) => '<span>' + line + '</span>').join('<br>') +
    (opening ? '<br><span>' + hitBackHint + '</span>' : '') + '</div></section>'
}

function showReturnRelay() {
  const [hero, weapon] = readinessLines(progression)
  showModal('return-relay', regalMarkup({
    tone: 'teal', art: 'salisbury', badge: 'drive', kicker: 'Salisbury · Return relay',
    title: 'The guardian waits',
    text: 'Take your haul home safely, or keep gathering here. Come back to the relay when you’re ready to leave.',
    points: [['drive', hero], ['katana', weapon]],
    actions: '<button class="secondary" data-action="close">Keep gathering</button>' +
      '<button class="primary" data-action="relay-return">Return with all loot</button>',
  }, 'modal-heading'))
}

function findResident(name: string) {
  const campSim = sim
  if (!campSim?.perimeter) return
  const spot = campPeople(progression.state).find(a => a.name === name)?.spot
  if (!spot) return
  const read = () => surveyBook.read(campSim, field, progression, undefined, eliasObjective(progression, campSim))
  const pin = read().pins.find(a => a.anchor === spot)
  if (!pin) return
  surveyBook.followResident(pin)
  read()
  chartTick = -10
  needRelease = true
  updateHud()
  audio.fieldCue('field-pin')
}

// A visit is a detour, never a new construction order.
function endVisit() {
  if (!surveyBook.endVisit()) return false
  chartTick = -10
  updateHud()
  return true
}

function planLabel(goal: ReturnType<typeof campGoal>) {
  return goal.project ? BUILDINGS[goal.project].label + ' · ' + goal.title : goal.title
}

function campContacts() {
  const people = campPeople(progression.state)
  return '<div class="camp-contacts" aria-label="Find people">' + people.map(person => {
    const active = surveyBook.visiting && surveyBook.focus?.anchor === person.spot
    const guest = person.spot === CREW_SPOT ? onWatch(progression.state.campaign) : undefined
    const portrait = guest !== undefined
      ? '<span class="contact-seal" data-passenger="' + guest + '">' + lootIcon('voyage-' + guest) + '</span>'
      : person.name === 'Wanderer'
      ? '<span class="contact-seal">' + stationLogo('shop') + '</span>'
      : '<span class="talker ' + person.name.toLowerCase() + '"></span>'
    return `<button data-person="${person.name}" aria-pressed="${active}"
      aria-label="${active ? 'End visit with' : 'Find'} ${person.name} · ${person.place}">
      <span class="scene-name" aria-hidden="true">${portrait}</span>
      <span><strong>${person.name}</strong><small>${active ? 'End visit' : person.place}</small></span></button>`
  }).join('') + '</div>'
}

function boardButton() {
  if (!progression.buildInfo('questboard').completed) return ''
  const count = readyGoals(progression.state).length
  const badge = displayedMedal(progression.state)
  return `<button class="camp-board" data-action="challenges">${badge ? medallion(badge) : ''}Challenges${count ? ' <b>+' + count + '</b>' : ''}</button>`
}
async function showChallenges(market = false, initialGoal?: string, afterBoard?: () => void) {
  if (!progression.buildInfo('questboard').completed || (market && !progression.buildInfo('shop').completed)) return
  if (claiming || !sim?.inCamp) return
  claiming = true
  const release = () => {
    claiming = false
    needRelease = true
    if (sim?.inCamp) {
      refreshCamp()
      if (panelOpen) hideout.render()
      if (modalKind === 'directory') {
        const old = modalContent.querySelector<HTMLElement>('.camp-board')
        if (old) old.outerHTML = boardButton()
        modalContent.querySelector<HTMLElement>('.camp-board')?.focus({ preventScroll: true })
      }
    }
    controller.setEnabled(!modalKind && screen !== 'menu' && !panelOpen)
    afterBoard?.()
  }
  try {
    controller.setEnabled(false)
    const { openBoard } = await import('./challengeView.ts')
    if (!sim?.inCamp) { release(); return }
    openBoard(progression, market, () => audio.reward(), release, initialGoal, storage.flush)
  } catch {
    document.querySelector('dialog.quest-wall')?.remove()
    release()
    toast('Could not open Challenges. Check your connection and try again.')
  }
}

let kindle: import('./aerieView.ts').AerieView | undefined
let loadingNest: Promise<void> | undefined
function prepareNest() {
  audio.warmSky()
  return loadingNest ??= import('./aerieView.ts').then(({ AerieView }) => {
    kindle = new AerieView(scene)
    actors.mount = kindle
  }).catch(() => { loadingNest = undefined })
}

function pendingWatch(c: typeof progression.state.campaign) {
  const wins = c.log?.firewatch ?? 0
  if (wins < nestWatches(c)) return wins === 2 ? 'The Ninth Light' : 'Night ' + (wins + 1)
}

function nestButton() {
  const c = progression.state.campaign
  if (c.cleared.liv !== 4) return ''
  const count = nestLevel(c), care = c.log?.care ?? 0
  const next = floodOpen(c) ? (canPatrol(c) ? 'Brook patrol' : 'High Water') : hasPost(c) ? (newLetter(c) ? 'Sera’s reply' : 'Sera’s letters') : pendingWatch(c)
  const label = count === 0 ? 'A Borrowed Sky' :
    'Nest · ' + (care < count ? bondActions[care] : next ?? care + '/3')
  return '<button class="sky-link" data-action="' + (count ? 'sky-nest' : 'sky-route') + '">' +
    lootIcon('sky-' + (count || 1)) + '<span><small>ACT II</small>' + label + '</span><b>›</b></button>'
}

let watch: import('./nestWatchView.ts').NestWatchView | undefined
function leaveWatch() {
  if (!watch) return
  watch.dispose()
  watch = undefined
}
async function openWatch(button: HTMLElement) {
  if (modalKind !== 'sky-nest' || !sim?.inCamp || !nestWatches(progression.state.campaign)) return
  button.textContent = 'Lighting the watchfires…'
  try {
    const [{ NestWatchView }] = await Promise.all([import('./nestWatchView.ts'), prepareNest()])
    if (!button.isConnected || modalKind !== 'sky-nest' || !sim?.inCamp) return
    if (!kindle) throw new Error('Missing dragon')
    showModal('sky-watch', '')
    watch = new NestWatchView(modalContent, kindle, progression, audio, () => {
      refreshCamp()
      showNest()
    })
  } catch {
    if (modalContent.dataset.view === 'sky-watch' || button.isConnected && modalKind === 'sky-nest')
      showModal('sky-retry', '<h2 id="modal-heading">Watch unavailable</h2><p>Your nest is safe.</p>' +
        '<button data-action="sky-nest">Back to Kindle</button>')
  }
}

function showNest() {
  const c = progression.state.campaign, count = nestLevel(c), care = c.log?.care ?? 0
  if (!sim?.inCamp || !count) return
  const waiting = count > care
  const canRide = readyToFly(c)
  const next = ['Socotra','Danakil','Tianmen'][count]
  const line = waiting || canRide ? bondMessages[care] : 'Next stop · ' + next +
    (count === 1 ? '. Follow the warmth under the salt to hatch the egg.' : '. Reach Heaven’s Gate to earn the sky saddle.')
  const action = waiting ? '<button class="primary" data-action="sky-care" data-bond="' + care + '">' + bondActions[care] + '</button>'
    : canRide ? '<button class="primary" data-action="sky-ride" aria-pressed="' + !!c.log?.mounted + '">' +
        (c.log?.mounted ? 'Dismount · Stay home' : 'Saddle up · Fly on Dash') + '</button>'
    : '<button class="primary" data-action="sky-route">Choose expedition</button>'
  const name = care < 2 ? 'The time egg' : 'Kindle'
  const nights = nestWatches(c)
  const defend = nights ? '<button data-action="sky-watch">Defend camp · ' +
    (hasPost(c) ? 'Replay The Ninth Light' : pendingWatch(c) ?? 'Replay') + '</button>' : ''
  const post = hasPost(c) ? '<button data-action="sky-post">' + (newLetter(c) ? 'Open Sera’s reply' : 'Sera’s letters') + '</button>' : ''
  const flood = floodOpen(c) ? '<button data-action="sky-water">' +
    (canPatrol(c) ? 'Brook patrol · ' + (c.log?.water?.patrol ? 'On' : 'Off') + ' · Fox Trail' :
      'High Water · ' + (c.log?.water?.routes.length ?? 0) + '/3 crossings') + '</button>' : ''
  const badge = care < 2 ? lootIcon('sky-' + count) :
    '<span class="nest-portrait">' + portraitMarkup('kindle') + '</span>'
  showModal('sky-nest','<div class="nest-head">' + badge +
    '<div><small>A BORROWED SKY · BOND ' + care + ' / 3</small><h2 id="modal-heading">' + name + '</h2></div></div>' +
    '<p>' + line + '</p><div class="nest-actions">' + action + '<button data-action="close">Back</button>' + flood + post + defend + '</div>')
  if (care < 1) narrator.once(firstGuide.egg)
  else if (care >= 3) narrator.once(firstGuide.flight)
  if (!kindle) void prepareNest().then(() => {
    if (!kindle && modalKind === 'sky-nest') showModal('sky-retry',
      '<h2 id="modal-heading">Nest offline</h2><p>Your progress is safe.</p><button data-action="sky-nest">Retry</button><button data-action="close">Close</button>')
  })
}
function campDirectory() {
  if (!sim?.inCamp) return
  const goal = campGoal(progression, field, sim.player, trackedBuilding, campErrand?.node)
  const { now } = campSections(progression, trackedBuilding)
  const rows = (items: typeof now) => '<ol class="houses">' + items.map(house =>
    `<li><button class="house" data-house="${house.site}" data-state="${house.state}">
      <span class="house-seal">${stationLogo(house.site)}</span>
      <span class="house-copy"><strong>${house.label}</strong><small>${house.line}</small></span>
      ${house.state === 'locked' ? '<em>Guide</em>' : house.waiting ? '<em>' + house.waiting + '</em>' : ''}
    </button></li>`).join('') + '</ol>'
  const abroad = goal.chapter === 'NEXT EXPEDITION'
  showModal(
    'directory',
    '<span class="kicker">THE HIDEOUT</span><h2 id="modal-heading"><span class="camp-directory-title">Camp</span>' + boardButton() + '</h2><section class="next-step"><div><small>' +
      (trackedBuilding ? 'WORKING TOWARDS · ' + BUILDINGS[trackedBuilding].label : 'NEXT') + '</small><strong>' +
      planLabel(goal) +
      '</strong></div><button class="primary" data-action="' +
      (abroad ? 'deploy' : 'lead') +
      '">' +
      (abroad ? 'Deploy' : 'Show me') +
      '</button></section>' + nestButton() + campContacts() + '<div class="camp-list">' + readinessPanel() + rows(now.filter(site => site.state === 'open' || site.site === progression.nextDuty)) +
      '</div><div class="modal-actions">' +
      (progression.buildInfo('home').completed ? '<button class="secondary" data-action="weave-route">Skill Tree</button>' : '') +
      '<button class="secondary" data-action="memories" aria-label="Memory Archive">Archive</button>' +
      '<button class="secondary" data-action="close">Back</button></div>',
    true,
  )
  const guest = modalContent.querySelector<HTMLElement>('.camp-contacts [data-passenger]')
  if (guest) void import('./crewPortraits.ts').then(({ crewPortrait }) => {
    if (guest.isConnected) guest.innerHTML = crewPortrait(Number(guest.dataset.passenger))
  }, () => { /* Keep their keepsake as the offline badge. */ })
}

function visit(station: Building, target?: HouseTarget, passenger?: number) {
  if (!progression.buildInfo(station).completed) return
  controller.setEnabled(false)
  panelOpen = true
  camp.hidden = false
  returnStation = undefined
  stationHeader(station)
  hideout.visit(station, target, passenger)
  const greeting = !target && passenger === undefined && narrator.once(crewGuide[station], 'Narrator', false)
  if (!greeting) {
    if (station === 'ripperdoc') narrator.once(firstGuide.core)
    else if (station === 'stash') narrator.once(hideout.selectedTab === 'mods' ? firstGuide.fit : firstGuide.gear)
  }
}

let returnStation: ReturnType<typeof hideout.checkpoint> | undefined
function stationHeader(station: Building) {
  const close = camp.querySelector<HTMLButtonElement>('[data-action="walk"]')!
  close.textContent = returnStation ? '←' : '×'
  close.setAttribute('aria-label', returnStation ? 'Back to previous house' : 'Return to the Hideout')
  element('station').textContent = BUILDINGS[station].label
  // Step inside: the house's own seal, its name and its interior behind the menu.
  element('station-kicker').textContent = stationKicker(station)
  element('station-logo').innerHTML = stationLogo(station)
  camp.dataset.station = station
}

function leaveStation() {
  const back = returnStation
  returnStation = undefined
  if (!back) return resumeCamp()
  const restored = back()
  stationHeader(restored)
}
// Development builds expose a few hooks for layout and playtest scripts.
if (import.meta.env.DEV)
  Object.assign(window, {
    __visit: visit,
    __sim: () => sim,
    __progression: progression,
    __refresh: () => refreshCamp(),
    __world: world,
    __turf: turf,
    __actors: actors,
    __camera: camera,
    __renderer: renderer,
    __showpiece: showpiece,
    __gauge: gauge,
    __way: way,
    __settling: () => settling,
    __launch: (endless = false, stage = 1) => {
      selectedStage = pickChapter(stage)
      startRun(endless)
    },
  })
function resumeCamp() {
  leaveStudio()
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
  audio.music('red-thread')
  updateMission()
  void checkForUpdate()
}

// A newer deploy may be live while this tab still runs a cached copy. Check from
// the menu, where nothing is lost by reloading, and at most once a minute.
let updateChecked = -Infinity
async function checkForUpdate() {
  if (screen !== 'menu' || performance.now() - updateChecked < 60_000) return
  updateChecked = performance.now()
  const build = await newerBuild()
  if (build && screen === 'menu' && modal.hidden && !claiming && !document.getElementById('sun-gate')) moveTo(build)
}

function narrateIntroGoal() {
  const objective = introSteps[introStep]
  if (objective) narrator.once(objective.goal + '.')
}

function enterIntro(): void {
  audio.start()
  closeModal()
  document.body.classList.remove('one-hand', 'special-locked')
  showScreen('intro')
  sim = undefined
  actors.clear()
  // The pursuit only needs the two local sentries. Warm them on the walk to the seal.
  actors.creatures.prepare('hollow')
  actors.creatures.prepare('acolyte')
  travelTo('salisbury', 31)
  coverPlace('PROLOGUE', 'Salisbury Plain')
  world.setCapsule(TRAIL.capsule.x, TRAIL.capsule.y, false)
  Object.assign(introPosition, { x: -1.3, y: 44 })
  introStep = 0
  introUse = introSpeed = 0
  setProgress('health', 100, 100)
  setProgress('guard', 70, 70)
  setProgress('xp', 0, 100)
  element('boss-hud').hidden = true
  element('training-progress').hidden = true
  element('build-tray').hidden = true
  element('loadout').replaceChildren()
  focus.set(introPosition.x, 0, TRAIL.capsule.y - 1)
  view.copy(focus)
  element('hud-chapter').textContent = 'PROLOGUE'
  element('hud-place').textContent = 'Salisbury Plain'
  element('clock').textContent = '1 / ' + introSteps.length
  element('phase').textContent = 'THE CAPSULE'
  element('objective-kind').textContent = 'MAIN QUEST'
  element('objective').textContent = 'Follow the green light to the stone.'
  element('objective-guide').textContent = padMenus.active
    ? 'Left stick to move. Hold A at the circle.'
    : compactGraphics
      ? 'Push the left stick up. Hold Interact at the circle.'
      : 'Move north and hold E at the circle.'
  element<HTMLProgressElement>('objective-progress').hidden = true
  element('weapon-label').textContent = 'UNARMED'
  element('ammo').textContent = '—'
  element('weapon-detail').textContent = ''
  playScene('wake', () => {
    world.setTrail('antenna')
    closeModal()
  })
}

const inspection = new Inspection()
const wardrobe = new Inspection()
// The bench and mannequin share the game's renderer, without moving the camp camera.
inspection.knock = (key, [, force, sound]) => audio.fitKnock(key, sound, force)
hideout.fittingSound = (key, animated) => audio.fitPart(key, animated)
hideout.struck = (how) => audio.strike(how)
hideout.go = (site, tab, id) => {
  if (!progression.buildInfo(site).completed) return
  const back = hideout.checkpoint()
  visit(site)
  returnStation = back
  stationHeader(site)
  if (tab === 'improve' && id) hideout.openBench(id)
  else hideout.select(tab)
}
hideout.fitBody = (canvas, worn, ranks = progression.state.clinic.ranks, item) => {
  const id = item && weapons[item.kind]
  const rune = item?.runeId && progression.state.inventory.items.find((i) => i.id === item.runeId)?.kind
  const held = item && id ? heldWeapon(id, actors.modelFor(id), item, rune, progression.state.inventory.items) : undefined
  inspection.clear()
  wardrobe.setBody(canvas, worn, ranks, held, progression.state.campaign.hero)
}
hideout.inspect = (canvas, item, rune, trial, focus, install) => {
  wardrobe.clear()
  inspection.set(canvas, actors.modelFor(weapons[item.kind]), item, rune, trial, progression.state.inventory.items, focus, install)
}
const weaponNames: Record<WeaponId, string> = {
  flame: 'Dragon’s Breath',
  nailer: 'Coffin Nailer',
  mortar: 'Bog Mortar',
  lantern: 'Soul Lantern',
  censer: 'Censer Flail',
  sun: 'Solar Disc',
  sunspike: 'Sun Spear',
  ...fieldNames,
  ...trialGuns,
  foldbow: 'Foldbow',
  glassgun: 'Glass Rifle',
  harpoon: 'Coil Harpoon',
  viper: 'Viper',
  shard: 'Shardcaster',
  storm: 'Stormspire',
  prism: 'Prism Lance',
  frost: 'Rime',
  katana: 'Katana',
  smg: 'Submachine Gun',
  rifle: 'Assault Rifle',
  pistol: 'Pistol',
  shotgun: 'Shotgun',
  machineGun: 'Machine Gun',
  rocket: 'Rocket Launcher',
}

const powerNames: Record<SurvivorPowerId, string> = {
  ...fieldArmNames,
  ...trialEngines,
  sunwheel: 'Sunwheel', bonefan: 'Bone Fan', frostchain: 'Frost Chain', scarab: 'Scarab Swarm', prismray: 'Prism Ray',
  bramble: 'Thornwake', geyser: 'Boiling Vent', sundial: 'Meridian Ray', mire: 'Fen Breath', avalanche: 'Glacier Run',
  ravens: 'Raven Flock',
  hands: 'Grave Hands',
  totem: 'Bone Totem',
  hexes: 'Hex Trail',
  bell: 'Drowned Bell',
  rift: 'Gravity Well',
  nova: 'North Star',
  aura: 'Aura',
  meteor: 'Meteor',
  waterfall: 'Waterfall',
  quake: 'Fault Hammer',
  pyre: 'Cinder Trail',
  orbit: 'Twin Moons',
  blades: 'Spinning Blades',
  lodestar: 'Lodestar',
  sandclock: 'Sand Clock',
  sunbee: 'Sun Bee',
  scythe: 'Reaper’s Scythe',
  lightning: 'Lightning',
}

const trialDuration = 120

function recordMode(active: CombatSim): RecordMode | undefined {
  if (active.perimeter || active.pursuit) return
  if (active.endless) return 'endless'
  if (trial) return 'quick'
  return active.route ? (('map' + active.stage) as RecordMode) : undefined
}

let surface: { run: CombatSim; field: FieldWork } | undefined
let houseLock = new HouseLock()
let turns = [0, 0, 0]
let slabOffset = 0,
  misses = 0,
  showHint = false,
  workpiece = 0
let gemFamily = -1
let gemSlot: 'socket' | 'second' = 'socket'
let archivePrompt = false
function puzzle() {
  if (!sim?.atArchive) return
  if (sim.stage >= 3) {
    showModal('rubbing', lockPanel(sim.stage, progression.vaultProgress(sim.stage) >= 2, turns, houseLock, misses))
    return
  }
  if (sim.stage === 2) {
    if (progression.vaultProgress(2) < 2) showModal('rubbing', glassPuzzle(turns, misses, showHint))
    else
      showModal(
        'rubbing',
        '<span class="kicker">GLASS RIDGE</span><h2 id="modal-heading">Mirror Aisle</h2><p>Clear three waves. At each pause, stand on the marked mirror when the beam reaches it. Both mirrors must reflect the light.</p><p>Keep your health and ammunition. The main gate stays sealed.</p><div class="modal-actions"><button data-path="enter" class="primary">Lower lift</button><button data-action="close">Leave</button></div>',
      )
    return
  }
  if (progression.vaultProgress(1) >= 2) {
    showModal(
      'rubbing',
      `<span class="kicker">BENEATH SALISBURY</span><h2 id="modal-heading">Chalk Archive</h2>
   <p>Save at least two of three wax seals. Draw charges away from the rings. Between waves, stand on a broken seal to mend it.</p>
   <p>Health and ammunition carry over both ways. The main passage stays sealed.</p>
   <div class="modal-actions"><button data-path="enter" class="primary">Descend</button><button data-action="close">Leave</button></div>`,
    )
  } else showModal('rubbing', inscription(slabOffset, misses, showHint))
}
function newField(run: CombatSim) {
  const fresh = new FieldWork(false)
  if (run.passage) fresh.nodes.length = 0
  return fresh
}
function switchSide(run: CombatSim, terrain: FieldWork) {
  sim = run
  field = terrain
  fieldView.bind(field)
  actors.clear()
  between = undefined
  accumulator = 0
  workTarget = undefined
  working = miningVein = false
  needRelease = true
  hudSignature = ''
  chartTick = -10
  if (run.passage) {
    renderedPhase = 0
    changePhase()
  } else {
    renderedPhase = run.phase
    const mission = missions[run.stage - 1]
    travelTo(mission.biomes[run.phase - 1], seed, run.phase, run.arenaRadius)
    element('hud-chapter').textContent = mission.title.toUpperCase()
    element('hud-place').textContent = mission.places[run.phase - 1]
  }
  focus.set(run.player.x, 0, run.player.y)
  view.copy(focus)
  updateHud()
}
function restoreSurface(run: CombatSim) {
  if (!surface || !surface.run.leaveArchive(run)) return
  const previous = surface
  surface = undefined
  switchSide(previous.run, previous.field)
}
function pathHome(heading: string, detail: string) {
  if (!sim?.passage) return
  const trail = paths[sim.stage - 1]
  const saved = progression.state.paths.rooms
  showModal(
    'trail-return',
    `<span class="kicker">${trail.title}</span><h2 id="modal-heading">${heading}</h2><p>${detail}</p>
 <p>${saved === 3 ? 3 + progression.state.paths.tier : saved} / ${3 + progression.state.paths.tier} fragments secured on this trail · ${progression.state.paths.fragments} in the Forge</p><div class="modal-actions"><button class="primary" data-action="hideout">Return to camp</button></div>`,
  )
}
function showStoneChoice() {
  if (progression.state.paths.pending) showModal('stone-choice', stoneChoice(progression), true)
}
function pathTick(run: CombatSim) {
  const path = run.passage
  if (!path || modalKind || run.status !== 'active') return
  try {
    if (path.archive) {
      if (!path.crossed && !path.failed) return
      const first = progression.vaultProgress(run.stage) === 2
      if (!path.failed && first && !progression.archiveStep(3, run.stage)) throw Error()
      if (!path.failed && !first && !progression.sealCache(run.stage, runId)) throw Error()
      restoreSurface(run)
      if (path.failed) toast('Two seals broken · The Archive shuts until your next expedition.')
      else if (!first) {
        audio.reward()
        showModal('vault-cache', cacheChoice(progression, runId))
      } else {
        audio.reward()
        showModal(
          'fracture',
          `<span class="kicker">${first ? 'VAULT CARD · PERMANENT PASSIVE' : 'VAULT CLEARED'}</span><h2 id="modal-heading">${signatures[run.stage - 1]}</h2><p>${vaultEffects[run.stage - 1]}</p><p>Active now. No slot required.</p><button class="primary" data-action="close">Return to the surface</button>`,
        )
      }
      return
    }
    if (path.clear && progression.state.paths.rooms === path.room) {
      if (!progression.bankRoom(runId, path.room)) throw Error()
      audio.reward()
      toast(
        (path.exit && path.tier ? 1 + path.tier + ' fragments secured · ' : 'Fragment secured · ') +
          (path.exit
            ? 'Choose your stone beyond the gate'
            : '+18% HP and ammo beyond gate · ' + paths[run.stage - 1].danger[path.room + 1]),
      )
    }
    if (!path.crossed) return
    if (path.exit) showStoneChoice()
    else if (run.advanceRoom()) {
      audio.impact('fall')
      switchSide(run, newField(run))
    }
  } catch {
    showModal(
      'path-warning',
      '<h2 id="modal-heading">Could not save</h2><p>Check browser storage. The reward stays here.</p><button data-action="close">Try again</button>',
    )
  }
}
function surveyDesk() {
  const notes = surveyRecords
    .map((id, i) => {
      const ready = progression.hasFinding(id),
        done = progression.delivered(id)
      const blocked = id === 'relay' && !progression.state.memories.includes('elias-free')
      return (
        '<section class="path-choices"><div>' +
        recordNames[i] +
        '</div><p>' +
        (ready && (!blocked || done)
          ? fieldLetters[i]
          : [
              'Take the west canal after aligning the mirrors.',
              'Follow all three paper birds on the terrace.',
              ready
                ? 'Rescue Elias on the second expedition to hear the recording.'
                : 'Find the central receiver in the shaft.',
            ][i]) +
        '</p>' +
        (done
          ? '<small>Delivered</small>'
          : ready && !blocked
            ? '<button data-path="deliver" data-note="' +
              id +
              '">Deliver · +1 ' +
              ['fitting kit', 'fragment', 'essence'][i] +
              '</button>'
            : '') +
        '</section>'
      )
    })
    .join('')
  showModal(
    'survey',
    '<span class="kicker">GIZA · FIELD NOTES</span><h2 id="modal-heading">' +
      (progression.hasFinding('nadir') ? 'Nadir’s desk' : 'The missing surveyor') +
      '</h2><p>' +
      (progression.hasFinding('nadir')
        ? '“I made the map small enough to slip through the net. You brought the rest of me home.”'
        : 'Look for a net beneath the rain. You can return for Nadir on another expedition.') +
      '</p>' +
      notes +
      '<div class="modal-actions"><button class="secondary" data-path="trail-back">Missions</button></div>',
  )
}
function pathControls(target: HTMLButtonElement) {
  const d = target.dataset
  if (d.path === 'epilogue') return openEpilogue(progression, modalKind, d, showModal, () => {
    refreshCamp()
    audio.reward()
  })
  if (d.path === 'survey' && modalKind === 'deploy') surveyDesk()
  else if (d.path === 'deliver' && modalKind === 'survey') {
    const id = surveyRecords.find((id) => id === d.note)
    if (id && progression.deliverFinding(id)) {
      audio.reward()
      surveyDesk()
    }
  } else if (d.path === 'vault-cache' && modalKind === 'deploy' && progression.state.paths.caches.length) {
    showModal('saved-cache', cacheChoice(progression))
  } else if ((modalKind === 'vault-cache' || modalKind === 'saved-cache') && d.path?.startsWith('cache-')) {
    const next =
      modalKind === 'vault-cache'
        ? progression.state.paths.caches.find((c) => c.run === runId)
        : progression.state.paths.caches[0]
    const saved = modalKind === 'saved-cache'
    if (d.path !== 'cache-later') {
      if (!next || !progression.takeCache(next.run, d.path === 'cache-part' ? 'part' : 'stone')) return
      audio.reward()
      toast(progression.buildInfo('forge').completed ? 'Vault find secured · Visit the Forge' : 'Vault find secured')
    }
    if (saved) titleRunSelector()
    else closeModal()
  } else if (d.path === 'trail-back' && (modalKind === 'trail-level' || modalKind === 'survey' || modalKind === 'epilogue')) titleRunSelector()
  else if (d.trail !== undefined && (modalKind === 'deploy' || modalKind === 'trail-level')) {
    const stage = Number(d.trail)
    if (!progression.pathOpen(stage) || progression.state.paths.pending) return
    if (modalKind === 'deploy' && progression.state.paths.clears[stage - 1]) {
      showModal('trail-level', trailChoice(progression, stage))
      return
    }
    selectedStage = pickChapter(stage)
    startRun(false, false, false, true, Number(d.tier ?? 0))
  } else if (d.path === 'claim' && modalKind === 'deploy') showStoneChoice()
  else if (modalKind === 'stone-choice' && (d.path === 'facets' || d.path === 'originals'))
    showModal('stone-choice', stoneChoice(progression, d.path === 'facets'), true)
  else if (d.stone !== undefined && modalKind === 'stone-choice') {
    const sealed = progression.state.paths.sunSeal === 'bound'
    if (!progression.takeStone(progression.state.paths.run, Number(d.stone))) return
    audio.reward()
    if (sim?.passage)
      pathHome(
        sealed ? 'Legendary stone secured' : 'Stone secured',
        gems[Number(d.stone)] + (progression.buildInfo('forge').completed ? ' · Visit Stone cutting in the Forge to fit your stone.' : ' · Gem secured.'),
      )
    else titleRunSelector()
  } else if (modalKind === 'cutting') {
    const item = progression.state.inventory.items[workpiece]
    const previous = modalContent.scrollTop,
      shelf = modalContent.querySelector('.cut-shelf')?.scrollTop ?? 0
    if (d.path === 'family') gemFamily = Number(d.family)
    else if (d.path === 'second' || d.path === 'socket') {
      gemSlot = d.path
      gemFamily = -1
    } else if (d.workpiece !== undefined) {
      workpiece = Number(d.workpiece)
      gemFamily = -1
      gemSlot = 'socket'
    } else if (
      d.fit !== undefined &&
      item &&
      progression.fitStone(item.id, d.fit === '' ? undefined : Number(d.fit), gemSlot)
    )
      audio.reward()
    else if (d.cut !== undefined && progression.cutStone(Number(d.cut))) audio.reward()
    showModal('cutting', lapidary(progression, workpiece, gemSlot, gemFamily), true)
    const list = modalContent.querySelector('.cut-shelf')
    if (list) list.scrollTop = shelf
    const focus =
      d.workpiece !== undefined
        ? '.cut-shelf'
        : d.path === 'family' || d.cut !== undefined
          ? '.cut-filter'
          : '.cut-focus'
    const anchor =
      modalContent.querySelector<HTMLElement>(focus + ' [aria-pressed=true]') ??
      modalContent.querySelector<HTMLElement>('.cut-focus [aria-pressed=true]')
    anchor?.focus({ preventScroll: true })
    modalContent.scrollTop = previous
    if (anchor) anchor.scrollIntoView({ block: 'nearest' })
  } else if (modalKind === 'rubbing' && sim?.atArchive) {
    if (d.dial !== undefined && sim.stage >= 2) {
      const n = Number(d.dial)
      if (sim.stage === 4) {
        if (houseLock.tap(n) && progression.archiveStep(2, 4)) audio.reward()
      } else turns[n] = (turns[n] + 1) % (sim.stage === 3 ? 6 : 4)
    }
    if (d.slab !== undefined) slabOffset = Math.min(5, Math.max(0, slabOffset + Number(d.slab)))
    if (d.path === 'hint') showHint = true
    if (d.path === 'seal') {
      if (sim.stage === 3 ? !matched(turns) : sim.stage === 2 ? !reflected(turns) : !aligned(slabOffset)) misses++
      else if (progression.archiveStep(2, sim.stage)) audio.reward()
    }
    if (d.path === 'enter') {
      const inside = sim.enterArchive(progression.vaultProgress(sim.stage) >= 2)
      if (!inside) return
      surface = { run: sim, field }
      closeModal()
      switchSide(inside, newField(inside))
      return
    }
    puzzle()
  }
}

let voyageBuilder: typeof import('./afterworld.ts').afterworld | undefined
const missionFor = (run: CombatSim) => run.afterIndex === undefined ? missions[run.stage - 1] : crossingAt(run.afterIndex)
function settingFor(run: CombatSim) {
  if (run.afterIndex === undefined) return
  if (!voyageBuilder) throw Error('Missing voyage scenery')
  return { index: run.afterIndex, build: voyageBuilder }
}

// The scenery pack should never burden a new game. No provisions, run
// receipt or save changes until the pack is ready and the trip is current.
async function prepareVoyage(stage: number, station?: FarStation) {
  const { voyage, hero } = progression.state.campaign
  if (!voyage) return
  const screenAtStart = screen
  showModal('voyage-prepare', '<span class="kicker">' + bookTitle[voyage] +
    '</span><h2 id="modal-heading">Charting the route…</h2><p role="status">Preparing ' +
    (station ? crossingAt(station) : voyageSites(progression.state.campaign)![stage - 1]).location + '</p><div class="modal-actions"><button data-action="close">Cancel</button></div>')
  const heading = modalContent.querySelector('#modal-heading')
  const current = () => heading?.isConnected && modalKind === 'voyage-prepare' && screenAtStart === screen &&
    stage === selectedStage && title.station === station && progression.state.campaign.voyage === voyage && progression.state.campaign.hero === hero
  try {
    voyageBuilder = (await import('./afterworld.ts')).afterworld
  } catch {
    if (current()) {
      showModal('voyage-prepare', '<h2 id="modal-heading">Could not load this route</h2><p>Check your connection. Your pack is still full.</p><div class="modal-actions"><button data-action="close">Back</button><button class="primary" data-action="start">Try again</button></div>')
    }
    return
  }
  if (current()) startRun()
}

function startRun(endless = false, short = false, perimeter = false, trail = false, trailTier = 0): void {
  if (!perimeter && guideBeforeDeparture()) return
  const route = !trail && !perimeter && !short && !endless
  if (route && (!Number.isInteger(selectedStage) || selectedStage < 1 || selectedStage > chapterLimit(progression.state.campaign))) return
  const station = route ? title.station : undefined
  if (station !== undefined && (selectedStage !== 4 || !stationAccess(progression.state.campaign, station))) return
  if (route && progression.state.campaign.voyage && !voyageBuilder) {
    audio.start()
    void prepareVoyage(selectedStage, station)
    return
  }
  if (trail && (!progression.pathOpen(selectedStage) || progression.state.paths.pending)) return
  const attempt = crypto.randomUUID?.() ?? Date.now() + '-' + Math.random()
  if (trail && !progression.beginPath(selectedStage, attempt, trailTier)) return
  if (perimeter && !canReturn(progression.state)) {
    enterIntro()
    return
  }
  progression.findBlade()
  const profile = progression.state
  if (!perimeter && (selectedStage > profile.unlockedStage || (endless && profile.stats.victories === 0))) return
  closeModal()
  audio.start()
  showScreen(perimeter ? 'camp' : 'run')
  trial = short
  pendingScenes.length = 0
  if (route) pendingScenes.push(campaignScene(profile.campaign, chapterKey(station ? 5 : selectedStage, 'entry')))
  hudSignature = ''
  tray.reset()
  finds.clear()
  gauge.reset()
  gaugeLine.hidden = !settings.gauge
  gaugeLine.textContent = ''
  seed = Math.floor(Math.random() * 0x7fff_ffff)
  relayShown = false
  runId = attempt
  const ranged = profile.inventory.items.find((item) => item.id === profile.inventory.equipped.ranged)
  const melee = profile.inventory.items.find((item) => item.id === profile.inventory.equipped.melee)
  const rune = profile.inventory.items.find((item) => item.id === ranged?.runeId)
  const bladeRune = profile.inventory.items.find((item) => item.id === melee?.runeId)

  const worn = outfit(profile.inventory)
  actors.dress(worn, profile.clinic.ranks, route ? profile.campaign.hero : 'liv')
  const firearm = weapons[ranged?.kind ?? 'pistol'] ?? 'pistol'
  actors.clearFittings()
  actors.equipModel('katana', melee, bladeRune?.kind)
  actors.equipModel(firearm, ranged, rune?.kind, profile.inventory.items)
  for (const id of Object.values(profile.inventory.holsters ?? {})) {
    const item = profile.inventory.items.find((i) => i.id === id)
    if (item)
      actors.equipModel(weapons[item.kind], item, profile.inventory.items.find((i) => i.id === item.runeId)?.kind, profile.inventory.items)
  }
  let taken: ProvisionId[] = []
  if (!trail && !perimeter && !trial)
    try {
      taken = progression.shoulder()
    } catch {
      // A full disk costs her the provisions, never the expedition.
    }
  // A field node belongs to this visit, a building belongs to the project.
  // Re-resolve the next job against the new stock when Liv gets home.
  trackedSupply = undefined
  trackingTree = false
  if (!perimeter) lastRingHit = undefined
  campErrand = undefined
  if (perimeter) {
    localCamp = new FieldWork(true, 0, profile.depleted)
    localCamp.revealPlots(progression)
  }
  field = perimeter ? localCamp : new FieldWork(false, route ? 1 : 0)
  if (trail) field.nodes.length = 0
  field.spill = perimeter ? undefined : spillGoods
  fieldView.bind(field)
  pack.clear()
  for (const id of taken) finds.show('packed-' + id, id, 'uncommon', PROVISIONS[id].gain, PROVISIONS[id].title)
  packedBreakfast = route ? profile.homestead.table?.choice : undefined
  sim = new CombatSim({
    ...heroKit(progression, 'standard', taken),
    campaign: profile.campaign,
    weaponAmmo: hideout.loadedAmmo(),
    passage: trail ? 'trail' : undefined,
    trailTier,
    perimeter,
    oneHand: settings.oneHand && profile.stats.deaths > 0,
    route,
    wardenFinales: route && !trial,
    preparationBlocked: !profile.campaign.voyage && !prepared(profile),
    ringbreaker: route && !trial && selectedStage === 1,
    stage: perimeter || short ? 1 : selectedStage,
    station,
    threat: route ? threatOf(selectedStage, station) : 0,
    seed,
    endless,
    duration: trial ? trialDuration : undefined,
    trainingOpening: trial,
    denizenReady: id => actors.bestiary.ready(id),
    hunterReady: () => actors.hunter.ready,
    flightReady: kind => kind === 'sweep' ? actors.flies.available : actors.spoils.scarabReady,
    creatureReady: (breed, exact) => exact ? actors.creatures.ready(breed) : actors.creatures.welcome(breed),
    breakDeposit: (x, y, r) => {
      const node = field.resonate(x, y, r)
      if (node) feltBlow(node, 'broken')
      return node
    },
    blastBlocked: (x, y, u, v) => world.impact(x, y, u, v, 0) !== undefined || !!field.contact(x, y, u, v),
    traceScenery: (x0, y0, x1, y1, power, normal) => {
      const hit = field.contact(x0, y0, x1, y1)
      const reach = hit?.fraction ?? 1
      const obstruction = world.impact(x0, y0, x0 + (x1 - x0) * reach, y0 + (y1 - y0) * reach, power, normal)
      if (obstruction !== undefined) return reach * obstruction
      if (!hit) return
      const n = hit.node
      if (normal) {
        normal.x = x0 + (x1 - x0) * reach - n.x
        normal.y = y0 + (y1 - y0) * reach - n.y
      }
      if (!power) return reach
      const how = field.strike(n, x1 - x0, y1 - y0, power)
      if (how) feltBlow(n, how)
      return reach
    },
    sweepScenery: (x, y, reach, aimX, aimY, minDot, power) =>
      field.sweep(x, y, reach, aimX, aimY, minDot, power, feltBlow),
  })
  document.body.classList.toggle('one-hand', sim.oneHand)
  document.body.classList.toggle('special-locked', !sim.canSpecial)
  // Freeze the personal best this run chases, so the HUD can celebrate passing it.
  const mode = recordMode(sim)
  chase = mode
    ? { ...(sim.sounding ? pageRecord(profile.campaign, sim.stage, station) ?? blankPage() : profile.records[mode]) }
    : undefined
  chased = { time: false, score: false }
  element('score').classList.remove('record')
  element('phase').classList.remove('record')

  actors.clear()
  if (perimeter) {
    travelTo('hideout', 11)
    if (nestLevel(profile.campaign)) void prepareNest()
    coverPlace('HOME', 'The hideout')
    world.setCapsule(CAPSULE.x, CAPSULE.z, true)
    sim.player.x = SPAWN.x
    sim.player.y = SPAWN.y
    openingCamp = !calmMotion.matches
    overview = Number(openingCamp)
    if (openingCamp) cameraHeight = 16.8
    focus.set(openingCamp ? 0 : sim.player.x, 0, openingCamp ? 0 : sim.player.y)
    view.copy(focus)
    refreshCamp()
    updateHud()
    updateField(sim.player, 0, false)
    if (progression.nextDuty) narrator.once(crewGuide.return)
    return
  }
  world.removeCapsule()
  renderedPhase = 0
  changePhase()
  // The stairs of the first map are a scene of their own. Have it ready long before the first descent.
  if (isAerie(sim.afterIndex) || sim.dragon) void prepareNest()
  if (sim.route && !sim.sounding && sim.stage === 1 && !descent && !calmMotion.matches) {
    descent = new Descent()
    void buildShaders(renderer, descent.scene, descent.camera, descent.scene).catch(() => undefined)
  }
  focus.set(sim.player.x, 0, sim.player.y)
  updateHud()
  if (!endless && compactGraphics && !sim.oneHand) narrator.once(narration.aim, 'Narrator', false)
  toast(
    trail
      ? 'Clear every wave, then walk through the arch.'
      : endless
        ? 'Endless · survive as long as you can'
        : sim.oneHand
          ? 'One hand · Move to aim and attack automatically.'
          : padMenus.active || compactGraphics
            ? 'Move with the left stick. Push the right stick outward to strike.'
            : 'Aim with the mouse and hold the left mouse button.',
  )
}

/** What each thing in the field is for, said once, the first time Liv walks up to it. */
const FIELD_NOTES: Record<string, string> = {
  bloom: 'Ember Bloom · Strike it and step back. It bursts and takes everything near it.',
  rime: 'Rime Bloom · Strike it and step back. It bursts and freezes everything near it.',
  stone: 'Storm Stone · Strike it when enemies are close. The lightning leaps between them.',
  rockfall: 'Chalk fall · Lure foes into the gold ring. Shoot or strike the support to drop the rocks.',
  teeth: 'Warden Teeth · Knock enemies onto the spikes.',
  cache: 'Sealed cache · Open it by hand or strike it. It holds fitting kits for weapon mods.',
  chest: 'War chest · Go up to it and open it by hand. It strengthens the cards you carry.',
  altar: 'Trial stone · Stand on it to take the trial. Win it and a chest falls.',
}
function meetField(active: CombatSim) {
  if (!active.traps.length || !notice.hidden || active.elapsed < 6) return
  const { x, y } = active.player
  const near = (o: { x: number; y: number; phase: number }) =>
    o.phase === active.phase && (o.x - x) ** 2 + (o.y - y) ** 2 < 30
  const cache = active.caches.find((c) => c.openedAt < 0 && near(c))
  const chest = active.chests.some((c) => !c.burst && c.openedAt < 0 && near(c))
  const altar = active.altars.some((a) => a.state === 'waiting' && near(a))
  const trap = cache ? undefined : active.traps.find((t) => (!t.rockfall || !t.readyAt) && near(t))
  const key = chest
    ? 'chest'
    : altar
      ? 'altar'
      : cache
        ? 'cache'
        : trap?.kind === 'bloom' && active.stage === 3
          ? 'rime'
          : trap?.rockfall ? 'rockfall' : trap?.kind
  if (!key || progression.state.memories.includes('met-' + key)) return
  progression.remember('met-' + key)
  toast(FIELD_NOTES[key]!, 5200)
}

/** Caches and traps keep clear of the stones, trees and ore that stand in this sector. */
function furnishSector(active: CombatSim) {
  rescuePod = undefined
  if (active.inEnclosures) tepeDeposits(field.nodes)
  if (active.sounding && voyageBuilder) {
    const sites = [...field.nodes, ...active.urns.filter(u => u.phase === active.phase)]
    voyageBuilder.deposits(active.sounding.route, active.phase, sites, (x, y, r) => world.open(x, y, r))
  }
  trackRescue = false
  if (!active.sounding && active.stage === 2 && active.phase === 1 && active.route && !progression.state.memories.includes('elias-free')) {
    for (let i = 0; i < 36; i++) {
      const angle = i * 2.4
      const x = Math.cos(angle) * (9 + (i % 7)),
        y = Math.sin(angle) * (9 + (i % 7))
      if (
        !world.open(x, y, 2.4) ||
        field.nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 3.3) ||
        active.objectives.some((n) => Math.hypot(n.x - x, n.y - y) < 4)
      )
        continue
      rescuePod = { x, y }
      world.setCapsule(x, y, false)
      break
    }
  }
  active.furnish(
    active.phase,
    (x, y, room) =>
      (!rescuePod || Math.hypot(x - rescuePod.x, y - rescuePod.y) > room + 2.5) &&
      world.open(x, y, room) &&
      field.nodes.every((n) => (n.x - x) ** 2 + (n.y - y) ** 2 > (room + 0.9) ** 2),
  )
}

function changePhase(): void {
  if (!sim || renderedPhase === sim.phase) return
  chartTick = -10
  surveyBook.focus = undefined
  if (renderedPhase > 0) gauge.checkpoint({ ...gaugeScene(), phase: renderedPhase })
  renderedPhase = sim.phase
  const mission = missionFor(sim)
  const biome = mission.biomes[renderedPhase - 1]
  if (sim.passage) {
    const place = sim.passage.archive ? 'Hidden vault' : paths[sim.stage - 1].title
    travelTo(
      sim.passage.ice
        ? 'antarctica'
        : sim.passage.house
          ? 'abbey'
          : sim.passage.glass
            ? 'desert'
            : sim.passage.archive
              ? 'vault'
              : biome,
      seed ^ 0xad02,
      renderedPhase,
      sim.arenaRadius,
      true,
    )
    coverPlace(place.toUpperCase(), sim.passage.name)
    element('hud-chapter').textContent = place.toUpperCase()
    element('hud-place').textContent = sim.passage.name
    return
  }
  if (sim.route && renderedPhase > 1) {
    // Drop the previous card caption before showing the next place name.
    narrator.hide()
    way.begin(!sim.sounding && sim.stage === 1 && !calmMotion.matches ? descentDuration : 0)
    element('crossing').className = way.stairs ? 'shaft' : ''
    if (way.stairs) {
      descent ??= new Descent()
      document.body.classList.add('in-shaft')
    }
    gauge.trips.start(sim.elapsed, renderedPhase, way.stairs)
    hiddenUntilReady = true
    accumulator = 0
    needRelease = true
    controller.setEnabled(false)
    const cover = element('crossing')
    element('echo-track').hidden = true
    cover.innerHTML =
      '<div><small>PASSAGE 0' +
      (renderedPhase - 1) +
      '  /  02</small><h2>' +
      mission.places[renderedPhase - 1] +
      '</h2><p>+' + sim.arrivalHeal + ' HP up to max · +1 essence · ammo</p><p class="crossing-wait" hidden></p></div>'
    if (way.stairs) {
      const skip = document.createElement('button')
      skip.type = 'button'
      skip.textContent = 'Skip  ›'
      // Over the picture, not over the wait: the plain cover takes its place and opens when the sector is there.
      skip.onclick = () => {
        if (!way.skip()) return
        skip.remove()
        leaveShaft()
        cover.classList.add('skipped')
      }
      cover.append(skip)
    }
    cover.hidden = false
    audio.reward()
    audio.impact('fall')
  } else if (biome) {
    travelTo(biome, seed, renderedPhase, sim.arenaRadius, false, settingFor(sim))
    coverPlace(sim.endless ? 'ENDLESS' : 'SECTOR 01', mission.places[renderedPhase - 1]!)
    furnishSector(sim)
  }
  element('hud-chapter').textContent = sim.endless
    ? 'ENDLESS'
    : trial
      ? 'QUICK RUN · SALISBURY'
      : mission.title.toUpperCase()
  element('hud-place').textContent = mission.places[renderedPhase - 1]
  if (!trial && !sim.endless && renderedPhase > 1)
    pendingScenes.push(campaignScene(progression.state.campaign, chapterKey(isFarStation(sim.afterIndex) ? 5 : sim.stage, renderedPhase === 2 ? 'veil' : 'vault')))
}

function advancePassage(active: CombatSim, dt: number) {
  way.step(dt, !hiddenUntilReady && settling === 'no')
  const cover = element('crossing')
  cover.classList.toggle('holding', way.holding)
  tellWait(way.late)
  // On the stairs the old sector is out of sight from the first step: build the next one while the gate
  // is still shut. Without stairs, wait until the cover has closed.
  if (hiddenUntilReady && way.hidden) {
    if (settling !== 'raising') {
      // Kept at every stairway too: a phone short of memory may close the page before the run is over.
      saveReport(gauge, active.stage, active.endless)
      leavePlace()
      fieldView.bind(undefined)
      actors.clear()
      moves++
      settling = 'raising'
      world.approach(missionFor(active).biomes[renderedPhase - 1], seed, renderedPhase, active.arenaRadius, false, settingFor(active))
    }
    // A few milliseconds in every picture. Behind the shut cover there is nothing else to draw.
    const from = performance.now()
    let up = false
    try {
      up = world.rise(way.overdue ? Infinity : way.stairs ? 5 : 11)
    } catch (error) {
      // The ground is laid first. A sector that lacks its last stones can still be fought in.
      console.error('The new sector is not complete', error)
      up = true
    }
    gauge.trips.build(performance.now() - from)
    if (up) enterSector(active)
  }
  // A shader or a body that never comes must not keep her on the stairs for ever.
  else if (way.overdue && settling === 'building') settling = 'ready'
  if (!way.left) {
    gauge.trips.end(way.held)
    cover.hidden = true
    leaveShaft()
    controller.setEnabled(!modalKind && !claiming)
    campaignBeats(active)
  }
}
/** The new sector stands. Fill it, and have its shaders built while the cover is still shut. */
function enterSector(active: CombatSim) {
  hiddenUntilReady = false
  field = new FieldWork(false, renderedPhase)
  field.spill = spillGoods
  fieldView.bind(field)
  furnishSector(active)
  workTarget = undefined
  working = miningVein = false
  element('work').hidden = true
  notice.hidden = true
  updateHud()
  warmScene()
}
/** Said only when a wait has become long enough to wonder about. */
function tellWait(on: boolean) {
  const line = element('crossing').querySelector<HTMLElement>('.crossing-wait')
  if (!line || line.hidden === !on) return
  line.textContent = on ? 'Still loading…' : ''
  line.hidden = !on
}
const pendingScenes: string[] = []
function campaignBeats(active: CombatSim) {
  if (
    active.passage ||
    way.left ||
    trial ||
    active.endless ||
    active.perimeter ||
    modalKind ||
    claiming ||
    active.status !== 'active'
  )
    return
  if (active.enemies.some((e) => e.active && e.kind === 'boss')) {
    const key = campaignScene(progression.state.campaign, chapterKey(isFarStation(active.afterIndex) ? 5 : active.stage, 'boss'))
    if (!progression.state.memories.includes(key) && !pendingScenes.includes(key)) pendingScenes.push(key)
  }
  while (pendingScenes.length) {
    const key = pendingScenes.shift()!
    if (!progression.state.memories.includes(key)) {
      playScene(key)
      return
    }
  }
}

function toast(message: string, stay = 3000): void {
  notice.textContent = message
  notice.hidden = false
  noticeTime = performance.now() + stay
}

function updateHud(): void {
  if (!sim) return
  const player = sim.player
  const time = formatTime(sim.elapsed)
  changeText('clock', time)
  const score = element('score')
  if (sim.endless) {
    // Endless is a chase: show the depth and the time to beat, then celebrate passing it.
    const best = chase?.time ?? 0
    const deeper = best > 0 && sim.elapsed > best
    changeText(
      'phase',
      'DEPTH ' + sim.depth + ' · ' + (deeper ? 'NEW RECORD' : best ? 'BEST ' + formatTime(best) : 'FIRST DIVE'),
    )
    element('phase').classList.toggle('record', deeper)
    if (deeper && !chased.time) {
      chased.time = true
      combatCue('New record', 'Deeper than ever before')
      audio.reward()
    }
    const topScore = chase?.score ?? 0
    if (topScore > 0 && sim.score > topScore && !chased.score) {
      chased.score = true
      score.classList.add('record')
      combatCue('Highscore', 'Past ' + displayNumber.format(topScore))
      audio.reward()
    }
  } else
    changeText(
      'phase',
      'SECTOR ' + sim.phase + ' / 3' + (sim.threat ? ' · ' + threatName(sim.threat).toUpperCase() : ''),
    )
  changeText('score', displayNumber.format(sim.score))
  if (sim.multiplier > Number(score.dataset.factor ?? 1) && !calmMotion.matches) {
    score.animate(
      [
        { scale: '1', color: '#ffe5a7' },
        { scale: '1.21', color: '#fff', offset: 0.27 },
        { scale: '1', color: '#ffcb72' },
      ],
      { duration: 285 },
    )
  }
  if (score.dataset.factor !== String(sim.multiplier)) score.dataset.factor = String(sim.multiplier)
  place(element('chain-clock'), 'scaleX(' + sim.chainRemaining.toFixed(3) + ')')
  hud.classList.toggle('max-chain', sim.multiplier === 12)
  hud.classList.toggle('ready-counter', sim.riposteReady)
  changeText('combo', '×' + sim.multiplier + ' · CHAIN ' + sim.combo)
  changeText('health-number', Math.ceil(player.health) + ' / ' + player.maxHealth)
  setProgress('health', player.health, player.maxHealth)
  paintLife(player.health / Math.max(1, player.maxHealth))
  paintWard(sim)
  hud.classList.toggle('wounded', player.health <= player.maxHealth * 0.28)
  const vault = sim.passage?.archive
  changeText('xp-numbers', vault ? '+' + Math.floor(sim.xp) + ' XP ON CLEAR' : Math.floor(sim.xp) + ' / ' + sim.xpRequired + ' XP')
  setProgress('guard', player.guard, player.maxGuard)
  setProgress('xp', vault ? sim.vaultBar : sim.xp, sim.xpRequired)
  const trainingProgress = element('training-progress')
  hide(trainingProgress, !trial || sim.level !== 1)
  if (!trainingProgress.hidden) trainingProgress.textContent = 'First power · ' + sim.xp + '/' + sim.xpRequired + ' XP'
  changeText('level', String(sim.level))
  changeText(
    'dash-state',
    !sim.canDash
      ? 'DASH · LV 2'
      : sim.riposteReady
        ? 'COUNTER'
        : player.dashCooldown > 0
          ? 'DASH RECHARGING'
          : sim.wingReady ? 'DASH · FLY' : 'DASH READY',
  )
  const ammoPanel = reloadButton.parentElement!
  const state = player.reloadTimer > 0 ? 'loading' : sim.canReload ? 'ready' : 'idle'
  if (ammoPanel.dataset.reload !== state) ammoPanel.dataset.reload = state
  paintReloadMagic(sim.reloadSpell, sim.spellTicksLeft)
  const affinity = sim.attackElement
  if (ammoPanel.dataset.element !== affinity) ammoPanel.dataset.element = affinity
  const lowAmmo = sim.canReload && player.magazine <= Math.ceil(player.maxMagazine / 4)
  ammoPanel.toggleAttribute('data-low', lowAmmo)
  // The sword reuses the magazine's footprint and fill, so the current
  // cut and recovery never obscure the target or create another HUD row.
  const blade = sim.currentWeapon === 'katana'
  if (ammoPanel.hasAttribute('data-blade') !== blade) ammoPanel.toggleAttribute('data-blade', blade)
  const fill = blade ? sim.readiness : player.reloadTimer > 0 ? sim.reloadProgress : player.magazine / (player.maxMagazine || 1)
  const filled = fill.toFixed(3)
  if (ammoPanel.dataset.filled !== filled) {
    ammoPanel.dataset.filled = filled
    ammoPanel.style.setProperty('--mag-fill', filled)
  }
  changeText('weapon-label', sim.dualSMG ? 'DUAL SMG' : weaponNames[sim.currentWeapon].toUpperCase())
  changeText(
    'ammo',
    blade
      ? sim.bladeIndex ? sim.bladeIndex + ' / ' + sim.swordLength : '∞'
      : sim.currentWeapon === 'glassgun'
        ? sim.glassHeat + '° · ' + player.magazine + '/' + player.reserve
        : sim.spearCharge
          ? 'Draw ' + Math.round(sim.spearCharge * 100) + '%'
          : player.magazine + ' / ' + player.reserve,
  )
  const loadoutAmmoLabel = isArchery(sim.currentWeapon) ? arrowName(sim.currentWeapon,sim.ammo) : AMMUNITION[sim.ammo === 'physical' ? 'standard' : sim.ammo]?.label ?? 'Standard'
  changeText(
    'weapon-detail',
    sim.primed
      ? 'PRIMED'
      : player.reloadTimer > 0
        ? (sim.currentWeapon === 'shotgun'
            ? 'SHELL '
            : sim.reloadProgress < 0.4
              ? 'DRAW '
              : sim.reloadProgress < 0.75
                ? 'SEAT '
                : 'LOCK ') +
          Math.floor(sim.reloadProgress * 100) +
          '%'
        : blade
          ? sim.bladeLabel
          : lowAmmo
            ? 'RELOAD'
            : affinity !== 'physical' && (sim.ammo === 'standard' || sim.ammo === 'physical' || sim.intrinsicElement)
              ? AMMUNITION[affinity].label.toUpperCase()
              : loadoutAmmoLabel.toUpperCase(),
  )
  const objective = sim.activeObjective
  if (sim.route && !hiddenUntilReady)
    world.setRouteTarget(
      objective?.x ?? 0,
      objective?.y ?? 0,
      sim.guardian?.foe ? 'off' : sim.onBoard ? 'nine' : (objective?.kind ?? 'off'),
      objective ? objective.progress / objective.target : 0,
      sim.sounding?.steppingOut,
      sim.sounding?.lightAt(sim.tick),
      sim.sounding?.course,
    )
  let kind =
    objective?.kind === 'ore'
      ? 'MAIN QUEST · MINE ORE'
      : objective?.kind === 'passage'
        ? 'PASSAGE · NEXT SECTOR'
        : 'MAIN QUEST'
  const boss = sim.duelOpponent ?? sim.enemies.find((enemy) => enemy.active && enemy.kind === 'boss')
  // The bar belongs to the Warden. Until he stands there, the champion closest to Liv may use it.
  let champion: import('./combat.ts').Enemy | undefined
  if (!boss)
    for (const foe of sim.champions) {
      const far = Math.hypot(foe.x - player.x, foe.y - player.y)
      if (far < 15 && (!champion || foe.health / foe.maxHealth < champion.health / champion.maxHealth)) champion = foe
    }
  hide(element('boss-hud'), !boss && !champion)
  element('boss-hud').toggleAttribute('data-duel', !!boss && sim.route)
  element('boss-hud').toggleAttribute('data-watch', !!boss && !!sim.sounding)
  const opening = !!boss && sim.route && !sim.finale && (boss === sim.guardian?.foe
    ? sim.guardian.guardBroken
    : boss.warden?.opportunity(boss) ?? sim.host.opportunity)
  element('boss-hud').toggleAttribute('data-opening', opening)
  if (champion) {
    changeText('boss-name', championName(champion))
    const plate = element('boss-hud')
    if (plate.dataset.temper !== champion.temper) {
      plate.dataset.temper = champion.temper
      plate.style.setProperty('--temper', temperOfFoe(champion.temper)!.tint)
      element('boss-health').classList.remove('warding')
    }
    setProgress('boss-health', champion.health, champion.maxHealth)
  } else if (boss && element('boss-hud').dataset.temper) delete element('boss-hud').dataset.temper
  if (boss) {
    changeText(
      'boss-name',
      boss === sim.guardian?.foe
        ? 'Ringbreaker'
        : sim.wardenName,
    )
    element('boss-health').classList.toggle('warding', boss.wardLoad > 0.045 && boss.wardUntil > sim.tick)
    setProgress('boss-health', boss.health, boss.maxHealth)
  }
  // The three lines are settled first and written once: a line rewritten each frame costs a layout each frame.
  let goal = boss ? 'Defeat ' + element('boss-name').textContent : (objective?.label ?? 'Survive the next wave.')
  // Keep the live dodge cue on line two. The name is already on the bar.
  if (boss && sim.route && boss.health <= boss.maxHealth * 0.25)
    goal = 'Finisher at 5% · ' + Math.ceil(100 * boss.health / boss.maxHealth) + '% left'
  let guide = 'Stay in motion.'
  if (boss)
    guide = sim.route
      ? boss.warden
        ? boss.warden.hint(boss)
        : sim.host.here && sim.host.act === 'gate' ? 'Stand in gold · Trap his horns'
        : sim.host.opportunity ? 'Strike now · Speed up special'
        : (sim.keeper?.hints ?? wardenHints[sim.stage - 1])[sim.host.here ? sim.host.part : Number(boss.health <= boss.maxHealth * 0.5)]!
      : 'The time window closes at ' + formatTime(sim.duration) + '.'
  else if (objective) {
    const dx = objective.x - player.x
    const dy = objective.y - player.y
    const distance = Math.hypot(dx, dy)
    const choice = sim.sounding?.choiceTitle
    if (sim.sounding) goal = sim.sounding.title(objective)
    guide =
      choice || distance <= 1.75 || sim.sounding?.steppingOut
        ? sim.sounding?.instruction(objective, sim.tick) ?? 'Stay inside the ring'
        : compassNames[Math.round((Math.atan2(dx, -dy) * 4) / Math.PI + 8) % 8] + ' · ' + Math.ceil(distance) + ' m'
  }
  if (sim.guardian?.foe) {
    const d = sim.guardian
    kind = (d.enraged ? 'ENRAGED' : 'GUARDIAN') + ' · ' + (6 - d.fallen.length) + ' / 6 STONES'
    if (d.recalling) kind = d.guardBroken ? 'GUARD BROKEN · +40% POWER' : 'RETURN WAVE · INWARD'
    guide = d.hint(player, sim.canDash)
  } else if (objective?.id === 'door1' && sim.guardian && !sim.sealRemaining(objective)) {
    if (sim.preparationBlocked) {
      kind = 'RETURN RELAY'
      goal = sim.atReturnRelay ? 'Step out and back to recall' : 'Reach the relay · keep your loot'
    } else if (sim.guardian.mode !== 'dead') goal = 'Approach the sealed stairs'
    else guide = 'Follow the arrow · stand on the stairs'
  }
  if (sim.sounding && objective && !boss)
    kind = sim.onBoard ? 'RESCUE NINE' : 'SIGNALS · ' + sim.sounding.signals + ' / 3'
  if (sim.gatesCleared && !boss) {
    kind = "WARDEN'S SEAL"
    goal = 'Defeat ' + Math.min(sim.kills, sim.bossGoal) + ' / ' + sim.bossGoal
    guide = 'Boss appears at the target or 12:00'
  }
  if (trial && sim.level === 1 && !boss) {
    kind = 'FIRST UPGRADE'
    goal = 'Collect glowing runes'
    guide = sim.oneHand
      ? 'Move close to attack automatically. Pick up the runes.'
      : padMenus.active || compactGraphics
        ? 'Hold the right stick to chain cuts. Pick up the runes.'
        : 'Hold click to chain cuts. Pick up the runes.'
  }
  const bar = element<HTMLProgressElement>('objective-progress')
  const shrine = sim.activeShrine
  const gap = shrine ? Math.hypot(shrine.x - player.x, shrine.y - player.y) : Infinity
  const nearShrine = shrine && !sim.sounding?.choiceTitle && gap <= SHRINE_REACH + 0.9 && !trackEcho && !trackRescue &&
    (!surveyBook.focus || surveyBook.focus.anchor === shrine)
  const seal = boss ? 0 : sim.sealRemaining(objective)
  const fires = seal > 0 ? sim.fireWatch : undefined
  // Decided once: hiding and showing it again in the same breath restyles the whole panel.
  hide(bar, !nearShrine && !(objective && (seal > 0 || objective.progress > 0)))
  if (!nearShrine && objective && seal <= 0) setProgress('objective-progress', objective.progress, objective.target)
  if (!nearShrine && fires) {
    const post = fires.current
    const order = fires.index + 1 + '/' + fires.sites.length
    kind = 'SHORTCUT · ' + fires.kills + '/' + fires.total + ' · SEAL ' + formatTime(seal)
    if (fires.heat) {
      const action = !fires.inRing(player) ? 'Return to ring' : fires.breached ? 'Clear centre' : 'Fire ' + order
      goal = 'Ring kills · ' + post.kills + '/' + post.needed
      guide = action + ' · Heat ' + Math.ceil(100 * fires.heat / fires.fuel) + '%'
      setProgress('objective-progress', fires.heat, fires.fuel)
    } else {
      goal = (fires.extinguished ? 'Relight fire ' : 'Light fire ') + order
      const metres = Math.ceil(Math.hypot(post.x - player.x, post.y - player.y))
      guide = fires.breached ? 'Clear the centre' : fires.lighting ? 'Hold the centre' : 'Stand in gold · ' + metres + ' m'
      setProgress('objective-progress', fires.lighting, fires.ignition)
    }
  } else if (!nearShrine && objective && seal > 0) {
    // The passage opens once enough wardens fall, or on its own when the sector clock runs out.
    const needed = sim.passageGoal(objective)
    const relay = objective.id === 'door1' && sim.preparationBlocked
    kind = relay ? 'RETURN RELAY' : 'SEALED PASSAGE'
    goal = 'Defeat ' + Math.min(sim.kills, needed) + ' / ' + needed
    guide = (relay ? 'Or survive ' : 'The seal also breaks in ') + formatTime(seal)
    setProgress('objective-progress', sim.kills, needed)
  }
  // A trial takes over the plaque while it runs; the road can wait.
  const { trial: test } = sim
  const plaque = hud.querySelector<HTMLElement>('.hud-objective')!
  if (plaque.classList.contains('trial') !== !!test) plaque.classList.toggle('trial', !!test)
  if (test) {
    const rule = TRIALS[test.id]
    kind = 'TRIAL · ' + Math.ceil(test.left / 60) + ' S'
    goal = rule.name
    guide = test.id === 'marked' ? 'Bring it down' : Math.floor(test.progress) + ' / ' + test.goal + ' ' + rule.unit
    if (test.id === 'ferry')
      guide = test.progress + ' / ' + test.goal + ' · ' + (test.carrying ? 'Return to the stone' : 'Collect a light')
    if (test.id === 'snare') guide = test.progress + ' / ' + test.goal + ' · Lure foes into traps'
    guide = trialGuide(test) ?? guide
    hide(bar, false)
    // Unscathed counts up on its own, so its bar and its clock tell the same thing.
    setProgress('objective-progress', test.progress, test.goal)
    if (objective && sim.sounding?.choiceTitle) {
      goal = sim.sounding.choiceTitle
      guide = sim.sounding.instruction(objective, sim.tick)
    }
  }
  if (sim.perimeter) {
    hud.dataset.screen = sim.inCamp ? 'camp' : 'field'
    hide(element('leave-camp'), !sim.inCamp)
    hide(element('journey-help'), !sim.inCamp)
    hide(element('charge-hud'), sim.inCamp)
    changeText('clock', sim.inCamp ? 'Chalk Quarry' : time)
    changeText('phase', sim.inCamp ? 'CAMP · ' + world.campPhase : 'SUPPLY RUN')
    changeText('hud-chapter', sim.inCamp ? 'THE HIDEOUT' : 'FOREST TRAIL')
    changeText('hud-place', sim.inCamp ? 'Chalk Quarry' : "Quarry Woods")
    guideHome(player)
  } else
    goalPoint = sim.sounding?.choiceTitle ? objective : test
      ? test.id === 'marked'
        ? sim.champions.at(-1)
        : test.id === 'lights' || (test.id === 'ferry' && !test.carrying)
          ? nearestLight(test, player)
          : test.id === 'circle' || test.id === 'ferry'
            ? test.altar
            : test.id === 'snare' ? nearestTrap(sim) : trialBearing(test, player)
      : (boss ?? fires?.current ?? objective)
  const side = element('echo-track')
  const echo =
    sim.route && !sim.sounding &&
    sim.phase === 2 &&
    !hiddenUntilReady &&
    !progression.state.memories.includes(chapterKey(sim.stage, 'shard'))
      ? field.nodes.find((n) => n.kind === 'essence' && n.cooldown <= 0)
      : undefined
  hide(side, !echo)
  if (echo) {
    side.setAttribute('aria-pressed', String(trackEcho))
    changeText('echo-label', trackEcho ? 'Track main quest' : 'Side quest · Trace the note')
    if (trackEcho && !test && !fires?.heat && !fires?.lighting) {
      goalPoint = echo
      kind = 'SIDE QUEST · SONG ' + sim.stage + ' / 4'
      goal = 'Break the purple Echo Shard'
      guide = Math.hypot(echo.x - player.x, echo.y - player.y) < 2 ? holdHint() + ' to mine' : direction(player, echo)
    }
  } else trackEcho = false
  const rescue = eliasObjective(progression, sim, rescuePod)
  if (trackRescue && !rescue) trackRescue = false
  if (rescue && trackRescue && !test && !sim.perimeter) {
    goalPoint = rescue
    kind = 'RESCUE · ELIAS'
    goal = 'Reach the sealed capsule'
    guide = direction(player, rescue)
  }
  if (sim.passage) {
    const a = sim.passage
    const left = a.units.length - a.sent + sim.enemyCount
    changeText(
      'phase',
      a.archive ? 'HIDDEN VAULT' : 'ROOM ' + (a.room + 1) + ' / 3' + (a.tier ? ' · THREAT ' + trailLevels[a.tier] : ''),
    )
    kind = a.clear ? 'PASSAGE OPEN' : 'WAVE ' + Math.max(1, a.wave) + ' / ' + a.waves
    goal = a.clear
      ? a.exit
        ? 'Walk through the arch'
        : 'Next · ' + paths[sim.stage - 1].rooms[a.room + 1]
      : a.archive
        ? (sim.chalkWard ? 'Seal ward · ' : 'Wax seals · ') + a.intact + ' / 3'
        : a.name + ' · ' + left + ' left'
    guide = a.clear
      ? !a.armed
        ? 'Step away, then cross'
        : direction(player, gate)
      : a.archive
        ? a.intact < 3
          ? 'Stand on red between waves to mend'
          : sim.chalkWard ? 'Guard the seals to soften hits' : 'Lure charges away from the seals'
        : paths[sim.stage - 1].danger[a.room] + ' · ' + a.room + ' fragments secured'
    if (a.glass && !a.clear) {
      goal = 'Mirrors · ' + a.reflected + ' / 2'
      guide = a.lighting
        ? 'Hold ' + (a.mirror === 0 ? 'west' : 'east') + ' · ' + ((180 - a.beam) / 60).toFixed(1) + ' s'
        : 'Defeat the sentries'
    }
    if (a.ice && !a.clear) {
      goal = 'Refuges · ' + a.shelters + ' / 3'
      guide = a.gust
        ? 'Reach ' + ['west', 'north', 'east'][a.target] + ' · ' + ((270 - a.storm) / 60).toFixed(1) + ' s'
        : 'Fight the sentries'
    }
    if (a.house && !a.clear) {
      goal = 'The Empty Kitchen · ' + left + ' left'
      guide = sim.witness ? 'Strike the long shadow' : 'Watch the doorway'
    }
    goalPoint = a.clear ? gate : a.gust ? seals[a.target] : (sim.witness ?? sim.enemies.find((e) => e.active))
    hide(bar, false)
    setProgress('objective-progress', a.units.length - left, a.units.length)
  }
  if (sim.atArchive && !archivePrompt) {
    kind = sim.stage >= 3 ? vaultNames[sim.stage - 1] : sim.stage === 2 ? 'ANIMALS IN THE GLASS' : 'A HAND IN THE CHALK'
    goal = sim.stage >= 3 ? 'Examine the inscription' : sim.stage === 2 ? 'Examine the discs' : 'Examine the split slab'
    guide = 'Stop beside the stone'
  }
  // Refresh map data at the same cadence as the minimap, never per rendered frame.
  if ((screen === 'run' || surveyBook.tracking) && (sim.tick < chartTick || sim.tick - chartTick >= 8)) {
    chartTick = sim.tick
    const chart = surveyBook.read(sim, field, progression, echo, rescue)
    if (screen === 'run') {
      drawSurvey(miniCanvas, sim, chart.pins, surveyBook.focus ?? goalPoint)
      const arrow = element('guide-arrow')
      const tint = surveyBook.focus?.tint ?? ''
      if (arrow.style.getPropertyValue('--waypoint') !== tint) arrow.style.setProperty('--waypoint', tint)
      // The quest keeps the world arrow. A bearing on the map rim only
      // appears for a nearby site or one pinned by the player.
      const tracked = surveyBook.focus?.anchor
      const mark = shrine && !chart.urgent && !trackEcho && !trackRescue &&
        (tracked ? tracked === shrine : gap <= 18) && chart.pins.find(a => a.anchor === shrine)
      hide(shrineNeedle, !mark)
      if (mark) {
        shrineNeedle.style.color = mark.tint!
        shrineNeedle.style.setProperty('--bearing', Math.atan2(mark.y - player.y, mark.x - player.x) + 'rad')
        changeText('shrine-range', Math.ceil(gap) + ' m')
      }
    }
  }
  if (surveyBook.focus) {
    const pin = surveyBook.focus
    const hint = sim.perimeter ? campHint(player, pin.anchor) : direction(player, pin)
    if (sim.perimeter) {
      element('quest-panel').removeAttribute('data-project')
      changeText('objective-kind', surveyBook.visiting ? 'CAMP · TALK' : surveyBook.recipe ? 'FORGE · TRACKED' : 'MAP · TRACKED')
      changeText('objective', pin.label)
      changeText('objective-guide', hint)
    } else {
      kind = surveyBook.recipe ? 'FORGE · TRACKED' : 'MAP · TRACKED'
      goal = pin.label
      guide = hint
    }
  }
  if (nearShrine) {
    const rarity = GRADES[shrine.grade]!
    kind = 'SHRINE · THIS RUN'
    goal = shrine.benefit
    guide = rarity + ' · ' + (gap <= SHRINE_REACH ? 'Stay on the shrine' : 'Step onto the shrine')
    if (plaque.style.getPropertyValue('--accent') !== rarityColors[rarity])
      plaque.style.setProperty('--accent', rarityColors[rarity]!)
    setProgress('objective-progress', shrine.worked, SHRINE_TICKS)
  } else if (plaque.style.getPropertyValue('--accent')) plaque.style.removeProperty('--accent')
  // Outside the expedition the guide home has already written its own.
  if (!sim.perimeter) {
    changeText('objective-kind', kind)
    changeText('objective', goal)
    changeText('objective-guide', guide)
  }
  const weaponsKey = sim.loadout.join(',') + ':' + sim.currentWeapon
  if (hudSignature !== weaponsKey) {
    hudSignature = weaponsKey
    const loadout = element('loadout')
    loadout.replaceChildren(
      ...sim.loadout.map((id) => {
        const slot = document.createElement('span')
        slot.className = 'weapon-slot' + (id === sim?.currentWeapon ? ' active' : '')
        slot.innerHTML = lootIcon(id)
        slot.title = weaponNames[id]
        slot.setAttribute('aria-label', weaponNames[id])
        return slot
      }),
    )
  }
  if (screen === 'run') tray.update(sim)
}

const finds = new Finds(element('finds'))
const pack = new Pack(element('carry'))
const compassNames = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest']
const lifeFill = element('life-fill')
const lifeGhost = element('life-ghost')
const lifeHeart = element('life-heart')
const lifeRail = element('life-rail')
const healthNumber = element('health-number')
function paintWard(run: CombatSim) {
  const charges = run.hearthWard?.charges(run.tick) ?? 0
  if (charges) {
    if (lifeRail.dataset.ward !== String(charges)) lifeRail.dataset.ward = String(charges)
  } else if (lifeRail.dataset.ward) delete lifeRail.dataset.ward
  const gain = run.hitBack?.recovery(run.tick) ?? 0
  const stamp = run.hitBack?.prompt(run.tick) ? 'Hit back' : gain ? '+' + gain + ' HP' : ''
  if (stamp) {
    if (healthNumber.dataset.mend !== stamp) healthNumber.dataset.mend = stamp
  } else if (healthNumber.dataset.mend) delete healthNumber.dataset.mend
}
let lifeShown = 1
/** The bar and the heart in its medal empty together; what was just lost stays lit a moment longer. */
function paintLife(share: number): void {
  const now = Math.min(1, Math.max(0, share))
  if (Math.abs(now - lifeShown) < 0.0005) return
  const hurt = lifeShown - now
  lifeShown = now
  lifeFill.style.setProperty('--share', now.toFixed(4))
  lifeGhost.style.setProperty('--share', now.toFixed(4))
  lifeHeart.style.clipPath = 'inset(' + ((1 - now) * 88 + (now < 1 ? 6 : 0)).toFixed(1) + '% 0 0 0)'
  if (hurt > 0.02 && !calmMotion.matches)
    lifeFill.parentElement!.animate(
      [
        { transform: 'none' },
        { transform: 'translate(-4px, 2px)' },
        { transform: 'translate(3px, -1px)' },
        { transform: 'none' },
      ],
      { duration: 190 },
    )
}
/** Hide or show, but touch the page only when that is news. */
function hide(node: HTMLElement, hidden: boolean): void {
  if (node.hidden !== hidden) node.hidden = hidden
}

function setProgress(id: string, value: number, max: number): void {
  const progress = element<HTMLProgressElement>(id)
  const top = Math.max(1, max)
  if (progress.max !== top) progress.max = top
  const now = Math.min(top, Math.max(0, value))
  if (progress.value !== now) progress.value = now
}

async function finishRun(outcome: 'death' | 'victory' | 'extract'): Promise<void> {
  if (!sim) return
  if (sim.passage?.archive) {
    if (outcome === 'extract') sim.passage.wax.fill(false)
    restoreSurface(sim)
    if (sim.passage) return
  } else if (sim.passage) {
    pathHome(
      outcome === 'death' ? 'Trail lost' : 'Trail left',
      'Completed rooms keep their fragments. The next trail begins at the first gate.',
    )
    return
  }
  sim.collectParcels()
  const station = isFarStation(sim.afterIndex) ? sim.afterIndex : undefined
  const { score, level, stage, endless, securedLoot, elapsed, endReason } = sim
  if (!sim.perimeter) {
    gauge.checkpoint(gaugeScene())
    saveReport(gauge, stage, endless)
  }
  const finalHp = Math.max(0, sim.player.health),
    maxHp = sim.player.maxHealth
  const previousState = progression.state
  const won = [...sim.unsealed]
  const newBest = sim.bestChain > previousState.bestChain && sim.bestChain >= 5
  const mode = recordMode(sim)
  const summary: RunSummary | undefined = mode && {
    mode,
    time: Math.floor(elapsed),
    score,
    kills: sim.kills,
    level,
    depth: sim.depth,
  }
  const previousBest = sim.sounding ? pageRecord(previousState.campaign, stage, station) ?? blankPage() : summary && previousState.records[summary.mode]
  const broken = summary && previousBest ? improvedRecords(previousBest, summary, outcome === 'victory') : []
  const kills = sim.kills
  const chain = sim.bestChain
  const perimeter = sim.perimeter
  const foe = sim.fallenTo
  const ringHit = foe === 'Ringbreaker' ? sim.guardian?.lastImpact : undefined
  const move = outcome === 'death' ? sim.defeatMove : undefined
  const impact = move ? sim.defeatGuard : undefined
  if (move) practiceMove = move
  const place = perimeter
    ? 'Chalk Quarry'
    : endless
      ? 'Depth ' + sim.depth
      : missionFor(sim).places[Math.min(2, sim.phase - 1)]
  const build = trayEntries(sim, true).filter((entry) => entry.rank > 0 || sim!.loadout.includes(entry.id as WeaponId))
  const firstReturn = !canReturn(previousState)
  const journey = !trial && !endless && !perimeter && sim.route
  const safeReturn = journey && outcome === 'extract' && sim.atReturnRelay
  const activity = journey ? sim.activity : undefined
  const finalOutcome = (endless || trial) && outcome === 'victory' ? 'extract' : outcome
  // Half of the load is hers whatever happens. The other half only comes home if she does.
  const secured: Partial<Record<Resource, number>> = {},
    atRisk: Partial<Record<Resource, number>> = {}
  for (const good of GOODS) {
    const safe = bankedOnLoss(good, securedLoot[good])
    secured[good] = safe
    atRisk[good] = securedLoot[good] - safe
  }
  try {
    const granted = progression.finishRun({
      id: runId, activity, safeReturn, passage: journey ? sim.sounding?.receipt : undefined,
      letter: journey ? sim.letter : undefined,
      souvenir: journey ? sim.souvenir : undefined,
      breakfast: journey ? packedBreakfast : undefined,
      defeatMove: journey ? move : undefined,
      powerPicks: (Object.keys(sim.powerLevels) as SurvivorPowerId[]).filter((k) => sim!.powerLevels[k] > 0),
      fieldGoal: sim.objectives.some((goal) => goal.complete),
      relay: !!sim.objectives[2]?.complete,
      vein: !!sim.objectives[1]?.complete,
      perfectReloads: sim.perfectReloads,
      timberHits: sim.timberHits,
      wings: sim.wingKills,
      perfectDodges: sim.perfectDodges,
      bestChain: sim.bestChain,
      stage,
      threat: sim.threat,
      outcome: finalOutcome,
      xp: runXp(activity ? { kills, level, phase: sim.phase, elapsed: activity.seconds,
        stage, route: true, status: sim.status, threat: sim.threat } : sim),
      run: summary,
      loot: atRisk,
      spoils: sim.spoils,
      secured,
      tally: sim.tally,
      hunt: journey ? sim.hunt : undefined,
      practice: journey ? sim.study?.practice : undefined,
      seals: journey ? sim.study?.seals : undefined,
      unsealed: sim.unsealed,
    })
    if (!granted) throw new Error('Rejected expedition receipt')
  } catch {
    showModal(
      'save-error',
      regalMarkup(
        {
          tone: 'ember',
          art: 'archive',
          badge: 'drive-lost',
          kicker: 'Save interrupted',
          title: 'Your rewards are not saved yet',
          text: 'The browser could not write to this device. Your run is safe in this window until it works.',
          points: saveHelp,
          actions: '<button class="primary" data-action="retry-save">Try saving again</button>',
        },
        'modal-heading',
      ),
    )
    return
  }
  // One receipt per expedition. A retry writes the same snapshot with the
  // same run ID, never a second grant. Wait for the browser to commit first.
  claiming = true
  const saving = window.setTimeout(() => toast('Saving expedition…'), 240)
  const recorded = await storage.flush()
  window.clearTimeout(saving)
  claiming = false
  if (storage.behind()) return
  // The level itself is celebrated on its own screen; the points it gave are still handed over here.
  const medals = progression.buildInfo('questboard').completed ? readyGoals(progression.state).filter(g => g.read(previousState) < g.target) : []
  const loot = rewardsSince(previousState, progression.state).filter((item) => !/^Profile level /.test(item.label))
  if (sim.letter && previousState.campaign.log?.letters?.[sim.letter.site] === 'packed' &&
      progression.state.campaign.log?.letters?.[sim.letter.site] === 'sealed')
    loot.push({ key:'sky-' + stage, amount:1, label:'Sera’s reply', detail:'Open it in Camp → Nest.' })
  for (const key of Object.keys(haul) as Resource[]) loot.push({ key, amount: haul[key]!, label: deposits[key].name })
  // Keep the new decisions together before ordinary stacks on short displays.
  loot.sort((a, b) => Number(!!b.detail) - Number(!!a.detail))
  const securedRewards = rewardCount(loot)
  const title = perimeter
    ? 'Supply Run'
    : endless
      ? 'Dive ended · Depth ' + sim.depth
      : endReason === 'timeout'
        ? 'The time window closed'
        : finalOutcome === 'death'
          ? 'Recalled'
          : finalOutcome === 'victory'
            ? 'Warden defeated'
            : 'Expedition secured'
  enterCamp()
  lastRingHit = ringHit
  const showLoot = () => {
    const before = previousState.hero,
      after = progression.state.hero
    const gates: LessonCard[] = []
    if (previousState.campaign.cleared.liv < 4 && progression.state.campaign.cleared.liv === 4)
      gates.push(['archive', 'Two new stories · Hard', 'Choose Sera or Inez at Expedition or on the title screen. Each has a new story and a signature move. Hard opens a separate four-chapter route for all three.'])
    if (previousState.stats.deaths === 0 && finalOutcome === 'death')
      gates.push(['focus', 'One hand mode', fieldLines.oneHand])
    if (!previousState.veteranControls) {
      if (before.level < 2 && after.level >= 2 && !before.skills.includes('dash'))
        gates.push(['dash', 'Dash', fieldLines.dash])
      if (before.level < 3 && after.level >= 3 && !before.skills.includes('finisher'))
        gates.push(['katana', 'Special attacks', fieldLines.special])
    }
    if (before.level < artifactGate && after.level >= artifactGate && progression.buildInfo('hearth').completed)
      gates.push([
        'relic-case',
        'Artifacts unlocked',
        'Open the sealed chest at the Hearth. Bind two artifacts with matching inscriptions to activate a set bonus.',
      ])
    for (const id of won) {
      const card = deckCard(id)!
      gates.push([id, card.title, card.description + ' From now on it can turn up when you level up.'])
    }
    const openThreat = availableThreat(stage, station)
    const risen = openThreat > crossingThreat(previousState.campaign, stage, previousState.threat[stage - 1], station)
    if (risen) threatPick[dialOf(stage, station)] = undefined
    const saved = rescued(progression.state.campaign)
    if (previousState.campaign.cleared.liv < 4 && progression.state.campaign.cleared.liv === 4)
      gates.push(['voyage-0', 'The Lost Hours · Hard', 'A rescue boat is calling from a missing minute. In Expedition, choose The Lost Hours. All three travellers share the ship’s log.'])
    if (rescued(previousState.campaign) < saved) {
      if (saved === 1) gates.push(['voyage-0', 'Keepsakes', 'Your compass is packed. Bring one keepsake on a campaign. Change it in the Cabin under Home.'])
      if (saved === 4) gates.push(['approach-16', '05 · Pharos', 'An optional chart is waiting at the end of The Lost Hours. Help Eilidh relight the harbour.'])
      if (saved === 8) gates.push(['approach-17', '05 · Arecibo', 'An extra second remains on the clock at the end of Nine Lives. Track it to the old observatory.'])
      if (saved === 4) gates.push(['voyage-4', 'Nine Lives · Eclipse', 'The rescue signal has crossed the flood line. Choose Nine Lives in Expedition for the last four crossings.'])
      if (saved === 8) gates.push([
        'voyage-7', 'Everyone accounted for',
        'Nine is home. Take Tove’s lifebuoy from Cabin → Home → Keepsake case. Win two campaign or voyage maps with it to answer one last signal.',
      ])
    }
    if (risen && previousState.threat.every((level) => !level))
      gates.push([
        'threat',
        'Threat opened',
        'You can fight this map again at a higher threat. Foes grow tougher and hit harder, and the pay grows with them. Pick the level under the map before you deploy.',
      ])
    const showGate = () => {
      const gate = nextLesson(gates, padMenus.active, compactGraphics)
      if (!gate) {
        closeModal()
        takeLoot()
        return
      }
      showModal(
        'unlock',
        regalMarkup(
          {
            tone: 'teal',
            ...gate,
            actions: '<button class="primary" data-action="story-next">Continue</button>',
          },
          'modal-heading',
        ),
      )
      storyNext = showGate
      audio.reward()
      narrator.once(gate.line, 'Narrator', false)
    }
    const near = closestDeed(previousState.deeds, progression.state.deeds, (id) =>
      progression.state.vault.some((c) => c.id === id),
    )
    const sketch = newSketch(previousState.studies, progression.state.studies)
    const win = journey && finalOutcome === 'victory'
    const homecoming = win ? crossingReturn(previousState.campaign, progression.state.campaign, stage, station) : undefined
    const report: RecallReport = {
      outcome: finalOutcome,
      title,
      place,
      destination: win ? missionRecord(progression.state, stage, station).stamp : undefined,
      line:
        (homecoming ?? recallLine(finalOutcome, foe, formatTime(elapsed), before.xp + kills, ringHit)) +
        (move ? ' ' + describeAttack(move).tell : ''),
      impact,
      drill: ringHit ? 'sera' : move ? 'attack' : 'guard',
      before: { xp: before.xp, level: before.level },
      after: { xp: after.xp, level: after.level },
      health: finalHp,
      maxHealth: maxHp,
      stats: [
        {
          label: finalOutcome === 'death' ? 'Survived' : 'Time',
          value: Math.floor(elapsed),
          text: formatTime,
          best: broken.includes('time'),
        },
        { label: 'Defeated', value: kills, best: broken.includes('kills') },
        { label: 'Score', value: score, best: broken.includes('score') },
        { label: 'Best chain', value: chain, best: newBest },
      ],
      cards: build,
      deed: near && {
        icon: 'lock',
        title: 'Undiscovered',
        text: near.deed.text,
        from: near.from,
        to: near.to,
        goal: near.deed.goal,
      },
      notes: [
        ...(medals.length ? ['Challenges · ' + (medals.length === 1 ? medals[0].title : medals.length + ' new medals') + ' · Claim in Camp'] : []),
        ...(safeReturn && !previousState.blueprints.includes('pistol') ? ['Safe return · Pistol + 1 skill point'] : []),
        ...(progression.nextDuty ? [dutyLine(progression.nextDuty)] : []),
        ...(!progression.nextDuty && journey && !previousState.campaign.voyage && !prepared(progression.state) ? [readinessLines(progression)[progression.state.preparation.hero ? 1 : 0]] : []),
        ...(!progression.nextDuty && journey && progression.state.workshop.sorties === previousState.workshop.sorties
          ? [returnHint(progression.state.workshop)] : []),
        ...(!recorded && storage.status !== 'saved' ? ['Save pending · Keep this window open'] : []),
        ...(sketch ? ['Training yard · ' + describeAttack(sketch).name + ' sketch saved'] : []),
        ...(progression.state.workshop.sorties > previousState.workshop.sorties && progression.state.workshop.reservedPart
          ? ['Trading Post · ' + ITEMS[progression.state.workshop.reservedPart].label + ' ready']
          : []),
        ...(after.level > before.level
          ? [
              '+' +
                (after.level - before.level) +
                ' skill and attribute point' +
                (after.level - before.level > 1 ? 's' : ''),
            ]
          : []),
        ...(risen ? [threatName(openThreat) + ' open'] : []),
        ...(securedRewards ? [displayNumber.format(securedRewards) + ' reward' + (securedRewards > 1 ? 's' : '') + ' secured'] : []),
        ...(gates.length ? [gates.length + ' new unlock' + (gates.length > 1 ? 's' : '')] : []),
      ],
      action:
        after.level > before.level
          ? 'Continue'
          : gates.length
            ? 'View unlocks'
            : loot.length
              ? 'Collect rewards'
              : 'Continue',
    }
    showModal('recall', recallMarkup(report))
    if (report.destination !== undefined) {
      paintArrivals(modalContent)
      if (report.destination >= 4) paintLog()
    }
    playRecall(modalContent, report, (step) => audio.rewardCue(step))
    storyNext = () => {
      if (after.level <= before.level) return showGate()
      // The new level gets a scene of its own before the things it opened.
      closeModal()
      claiming = true
      controller.setEnabled(false)
      celebrateLevel(
        before.level,
        after.level,
        (step) => audio.rewardCue(step),
        () => {
          claiming = false
          showGate()
        },
        progression.state,
      )
    }
  }
  const takeLoot = () => {
    rewardScreen('Rewards secured', loot, () => {
      if (firstReturn && finalOutcome === 'death' && !progression.buildInfo('hearth').completed) {
        settings.firstHome = true
        writePreferences(settings)
        playScene('refuge')
      } else if (finalOutcome === 'death' && scenes['return-' + progression.state.stats.deaths]) {
        playScene('return-' + progression.state.stats.deaths)
      } else {
        closeModal()
        toast(
          'Profile level ' +
            progression.state.hero.level +
            ' · ' +
            displayNumber.format(score) +
            ' points · ' +
            (finalOutcome === 'death' ? 'Secured loot recovered' : 'Your loot made it home'),
        )
      }
    })
  }
  const victory = journey && finalOutcome === 'victory'
  const extra = victory && !station && newTape(previousState.campaign, progression.state.campaign, stage)
  const resolution = victory && (extra || victoryScene(previousState.campaign, stage, station))
  if (resolution)
    playScene(resolution, () => {
      if (stage === 3 && !previousState.campaign.voyage && previousState.campaign.hero === 'liv') showEnding(showLoot)
      else showLoot()
    }, false, !!extra)
  else if (finalOutcome === 'death' && !progression.state.memories.includes('anchor')) playScene('anchor', showLoot)
  else showLoot()
}

let choosing = false
let settleHand = () => {}
/** Once a run: who Liv is to become. */
function showCrossroads(run: CombatSim) {
  showModal('cards', crossroads(run.cardChoices.map((choice) => choice.id)), true)
  modalContent.classList.add('crossroads')
  audio.feat('call')
  let blessing: PathOption | undefined
  walkCrossroads(
    modalContent,
    (what, i) => (what === 'land' ? audio.reel('stop', 2 + i) : what === 'look' ? audio.ui('card') : audio.reward()),
    (id) => {
      if (sim !== run || !run.chooseCard(id, blessing?.id)) return
      const calling = callingOf(id)!
      closeModal()
      combatCue(calling.name, calling.riteName + ' is ready · ' + riteKey())
      updateHud()
    },
    calmMotion.matches,
    async (id) => {
      const card = run.cardChoices.find((c) => c.id === id)
      if (!card || sim !== run || modalKind !== 'cards') return false
      blessing = await refineCard(run, card, undefined, () => audio.rewardCue('slam'))
      return !!blessing && sim === run && modalKind === 'cards'
    },
  )
}
const riteKey = () =>
  padMenus.active
    ? 'press the right stick'
    : document.body.classList.contains('touch-play')
      ? 'tap its badge'
      : 'press C'

/** The run waits while a chest opens. What was in it is already hers. */
function showHaul(run: CombatSim) {
  if (claiming || !run.haul) return
  claiming = true
  needRelease = true
  audio.stopVoice()
  controller.setEnabled(false)
  const { haul } = run
  const still = calmMotion.matches
  const tints = grades.map((grade) => rarityColors[grade]!)
  openHaul({
    haul,
    icon: lootIcon,
    worth: (gift) => giftWorth(gift, run, progression.state.tuning),
    live: showpiece.ready
      ? {
          begin(on) {
            const { chest } = haul
            const { yaw, size } = SpoilsView.stance(chest)
            const from = yaw * 0.72
            const at = { x: chest.x, y: 0.56 * size, z: chest.y }
            document.body.classList.add('showing')
            actors.spoils.shown = { chest, look: showpiece.chest }
            // Beside it, on the side she already is, and turned towards it.
            const side =
              (run.player.x - chest.x) * Math.cos(from) - (run.player.y - chest.y) * Math.sin(from) < 0 ? -1 : 1
            const reach = 1.4 + size * 0.1
            const turn = from + side * 1.95
            actors.stand.x = chest.x + Math.sin(turn) * reach
            actors.stand.y = chest.y + Math.cos(turn) * reach
            actors.stand.yaw = turn + Math.PI
            showpiece.begin({
              ...on,
              at,
              yaw,
              size,
              shot: chestShot(at, size, from),
              kind: 'chest',
              grade: Math.min(5, haul.grade),
              tints,
              still,
              picture: lootIcon,
              cue: (what, grade) => audio.haul(what, grade),
              jolt: (force) => {
                if (settings.shake) shake = Math.max(shake, force)
              },
            })
          },
          skip: () => showpiece.skip(),
          leave(done) {
            showpiece.leave(run.player, () => {
              document.body.classList.remove('showing')
              actors.spoils.shown = undefined
              done()
            })
          },
        }
      : undefined,
    tints,
    cue: (what, grade) => audio.haul(what, grade),
    sparks: burst,
    still,
    done() {
      claiming = false
      run.closeHaul()
      controller.setEnabled(!modalKind && screen !== 'menu' && !panelOpen)
    },
  })
}
function nearestTrap(run: CombatSim) {
  let nearest: (typeof run.traps)[number] | undefined
  let best = Infinity
  for (const trap of run.traps) {
    if (trap.phase !== run.phase || trap.readyAt > run.tick || trap.litAt) continue
    const d = (trap.x - run.player.x) ** 2 + (trap.y - run.player.y) ** 2
    if (d < best) {
      nearest = trap
      best = d
    }
  }
  return nearest
}
const nearestLight = (trial: import('./champions.ts').Trial, p: { x: number; y: number }) => {
  let best: { x: number; y: number } | undefined
  let far = Infinity
  for (const light of trial.lights) {
    const d = (light.x - p.x) ** 2 + (light.y - p.y) ** 2
    if (!light.taken && d < far) {
      far = d
      best = light
    }
  }
  return best
}
function showCards(redrawn = false): void {
  if (!sim) return
  const run = sim
  if (run.cardChoices[0]?.kind === 'calling') return showCrossroads(run)
  const capacity = run.solarEclipse || run.study?.caps.length ? ' · Auto ' + run.automaticCount + '/' + run.automaticSlots : ''
  showModal(
    'cards',
    `<header class="hand-title"><h2 id="modal-heading" aria-live="polite">Level up</h2>
      <span>Lv ${run.level}${capacity}</span></header><div class="cards tablets"></div>`,
    true,
  )
  if (!redrawn) audio.reward()
  const grid = modalContent.querySelector<HTMLElement>('.cards')!
  grid.dataset.count = String(run.cardChoices.length)
  grid.append(...run.cardChoices.map((card) => handCard(card, run, progression.state.tuning)))
  narrator.once(narration.cards, 'Narrator', false)
  handTools(grid, run, () => showCards(true), () => settleHand(), () => choosing || sim !== run || modalKind !== 'cards')
  grid.querySelector('button')?.focus({ preventScroll: true })
  settleHand = spinHand([...grid.children] as HTMLElement[],audio,calmMotion.matches)
}

/** A tap on a card while the toolbar asks for something else. Returns true when the tap was used up. */
function useHandMode(target: HTMLButtonElement) {
  const handMode = target.parentElement?.dataset.mode
  if (!sim || !handMode) return false
  const run = sim
  const card = run.cardChoices.find((choice) => choice.id === target.dataset.card)
  if (!card) return true
  if (handMode === 'listen') {
    const fusion = completion(run.cardLevels, card.id, card.nextLevel)
    const advance = schoolNotice(run, card)
    narrator.say((fusion ? card.title + '. ' + fusion[3] : card.description) +
      (advance ? '. ' + advance.kind + '. ' + advance.text : ''), 'Narrator', false)
    return true
  }
  const index = run.cardChoices.indexOf(card)
  if (!run.banish(card.id)) {
    handError(card.level ? 'A card you carry stays in the deck' : 'This one cannot be sent away')
    return true
  }
  const fresh = handCard(run.cardChoices[index]!, run, progression.state.tuning)
  target.replaceWith(fresh)
  audio.ui('card')
  modalContent.querySelector<HTMLButtonElement>('[data-cancel-hand]')?.click()
  fresh.focus({ preventScroll: true })
  settleHand = spinHand([fresh],audio,calmMotion.matches)
  return true
}

function showStudies(page: JournalPage) {
  const state = progression.state
  showModal(
    'logbook',
    `<div class="log-head"><h2 id="modal-heading">Training yard</h2><button class="primary" data-log="${page}">Back</button></div>
    <div class="log-body">${yardBook(state.studies, practiceMove, state.hero.skills.includes('mirror'))}</div>
    <div class="log-actions"><button class="secondary" data-action="practice" data-basic="true">Guard practice</button></div>`,
    true,
  )
  modalContent.querySelector<HTMLElement>('.study')?.focus({ preventScroll: true })
}

function showJournal(page: JournalPage = 'Map', clue?: string) {
  if (!sim || screen === 'intro') return
  const active = sim
  const rescue = eliasObjective(progression, active, rescuePod)
  const echo =
    active.route && !active.sounding && active.phase === 2 && !progression.state.memories.includes(chapterKey(active.stage, 'shard'))
      ? field.nodes.find((n) => n.kind === 'essence' && !n.cooldown)
      : undefined
  const tabs = pages.map((tab) => `<button data-log="${tab}" aria-pressed="${page === tab}">${tab}</button>`).join('')
  const track =
    rescue && !active.perimeter
      ? '<button data-action="rescue-track">' + (trackRescue ? 'Track main quest' : 'Track rescue') + '</button>'
      : echo
        ? '<button data-action="echo-map">' + (trackEcho ? 'Track main quest' : 'Track shard') + '</button>'
        : ''
  showModal(
    'logbook',
    `<div class="log-head"><h2 id="modal-heading">${page}</h2><button class="primary" data-action="close">Resume</button></div>
    <div class="log-tabs">${tabs}</div><div class="log-body">${journalText(page, progression, active)}</div>
    <div class="log-actions">${screen === 'run' && !active.pursuit ? '<button data-action="card-archive">Cards</button><button data-action="fusions">Fusions</button>' : ''}${active.perimeter ? '<button data-action="practice" data-book="' + page + '">Training yard</button>' : ''}${page === 'Map' || page === 'Quests' ? track : ''}<button data-action="report">Loadout &amp; options</button></div>`,
    true,
  )
  const body = modalContent.querySelector('.log-body')!
  if (page === 'Challenges') {
    awards.history(body)
    bindJournalGoals(body, progression, active, clue)
  }
  if (page === 'Map') {
    if (active.needleActive || (active.canFindArchive && progression.vaultProgress(active.stage))) {
      const chalk = document.createElement('p')
      chalk.textContent =
        (active.stage >= 3
          ? vaultNames[active.stage - 1] + ' · '
          : active.stage === 2
            ? 'Glass discs · '
            : 'Chalk print · ') + direction(active.player, active.vaultSite)
      body.append(chalk)
    }
    body.append(
      mapView(
        active,
        surveyBook,
        () => surveyBook.read(active, field, progression, echo, rescue),
        goalPoint,
        keepCampJob => {
          trackEcho = trackRescue = false
          if (active.perimeter && !keepCampJob) {
            trackedSupply = undefined
            trackingTree = false
            trackedBuilding = undefined
            guided = true
          }
          chartTick = -10
          audio.fieldCue('field-pin')
        },
        world.surveyCover(active.arenaRadius),
        active.perimeter ? campBearing : undefined,
      ),
    )
    const objective = document.createElement('p')
    objective.textContent = element('objective').textContent
    body.prepend(objective)
  }
  modalContent.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true })
}
function showPause(background = false, reportOnly = false): void {
  if (!background && !reportOnly && sim && screen !== 'intro') return showJournal()
  const exitAction =
    screen === 'run'
      ? canReturn(progression.state)
        ? '<button class="secondary" data-action="extract">' + (sim?.onBoard ? 'Extract without boarding Nine' : 'Extract') + '</button>'
        : '<button class="secondary" data-action="menu">Abandon run</button>'
      : '<button class="secondary" data-action="menu">Main Menu</button>'
  showModal(
    'pause',
    `
    <span class="kicker">EXPEDITION PAUSED</span>
    <h2 id="modal-heading">Paused</h2>
    ${sim && screen !== 'intro' ? '<button class="secondary" data-action="survey">Map &amp; journal</button>' : ''}
    <div class="field-report"></div>
    ${background ? '<p>The expedition paused when the game went into the background.</p>' : ''}
    <div class="modal-actions">
      <button class="secondary" data-action="controls">Controls</button>
      <button class="secondary" data-action="settings">Settings</button>
      <button class="secondary" data-action="memories">Memory Archive</button>
      ${exitAction}
      <button class="primary" data-action="close">Continue</button>
    </div>
  `,
  )
  const report = modalContent.querySelector<HTMLElement>('.field-report')!
  const objective = document.createElement('section')
  objective.className = 'report-goal'
  for (const id of ['objective-kind', 'objective', 'objective-guide']) {
    const node = document.createElement(id === 'objective' ? 'b' : 'small')
    node.textContent = element(id).textContent
    objective.append(node)
  }
  report.append(objective)
  if (sim) {
    const section = (title: string, tags: { icon?: string; text: string; active?: boolean }[]) => {
      if (!tags.length) return
      const row = document.createElement('section')
      const heading = document.createElement('small')
      heading.textContent = title
      row.append(heading)
      for (const { icon, text, active } of tags) {
        const tag = document.createElement('span')
        if (icon) tag.innerHTML = icon
        tag.append(text)
        if (active) tag.className = 'equipped'
        row.append(tag)
      }
      report.append(row)
    }
    if (sim.hearthWard) section('Hearth Ward · First Stonehenge clear', [
      { text: wardSummary }, { text: wardHint }, { text: hitBackHint },
      { text: 'Diamonds remaining · ' + sim.hearthWard.charges(sim.tick), active: !!sim.hearthWard.charges(sim.tick) },
    ])
    else if (sim.hitBack) section('Hit back · Stonehenge', [{ text: hitBackHint }])
    const carried = screen === 'run' ? trayEntries(sim, compactGraphics) : []
    for (const [kind, title] of [
      ['manual', 'Manual · you strike'],
      ['auto', 'Automatic · strike on their own clock'],
      ['passive', 'Passive · always on'],
    ] as const)
      section(
        title,
        carried
          .filter((entry) => entry.kind === kind)
          .map((entry) => ({
            icon: lootIcon(entry.icon),
            text: entry.title + (entry.rank ? ' ' + entry.rank : ''),
            active: entry.id === sim!.currentWeapon,
          })),
      )
    section(
      'Supplies',
      [...element('field-stock').children]
        .filter((child) => !child.classList.contains('stock-bag'))
        .map((child) => ({
          icon: child.querySelector('svg')?.outerHTML,
          text: child.textContent!.trim() + ' ' + (child.getAttribute('title') ?? ''),
        })),
    )
  }
}

function showControls(): void {
  const assisted = sim?.oneHand ?? (settings.oneHand && progression.state.stats.deaths > 0)
  const padGestures = [
    ['agility', 'Move & dash', 'Move with the left stick. Tap L1 / LB to dash after unlocking it.', 'LS · LB'],
    ['pistol', 'Aim & attack', 'Aim and attack with the right stick. L2 / LT also fires.', 'RS · LT'],
    ['guard', 'Block & parry', 'Learn Raise Guard. Hold R2 / RT to guard. Time the press to parry.', 'RT'],
    ['surge', 'Special', 'Spend a charged tier with R1 / RB.', 'RB'],
    [
      'reaver-rite',
      'Rite & relic',
      'At level 15 a calling gives you a rite. Click the right stick or press ↑ to let it loose. The left stick or ↓ frees the power of your artifact.',
      'R3 · L3',
    ],
    [
      'pet',
      'Companion',
      'It follows, bites and lends you its gift. Press ← or → to call on it when its badge is full.',
      '← · →',
    ],
    [
      'dual-wield',
      'Switch & reload',
      'Y switches weapons. X reloads. Centre the right stick in the gold band.',
      'Y · X',
    ],
    [
      'gather',
      'Interact',
      'Hold A at a site. In camp press ↓ to deploy, ↑ for stats, ← for memories and → for guidance.',
      'A',
    ],
    [
      'focus',
      'Menus',
      'D-pad or left stick moves. A selects, B returns. LB / RB cycle. Right stick scrolls. Menu pauses.',
      '☰',
    ],
    [
      'edge',
      'Memory Weave',
      'Navigate nodes with the D-pad. X plays a demonstration. Y learns the selected skill.',
      'X · Y',
    ],
  ]
  const gestures = padMenus.active
    ? padGestures
    : [
        [
          'agility',
          'Move & dash',
          'Put your thumb down anywhere in the lower left corner and the stick comes to it. Swipe past the rim to dash or roll that way, or tap the dash badge.',
          'WASD · Space',
        ],
        assisted
          ? ['katana', 'Auto attack', 'Close the distance to aim and chain strikes automatically.', 'Move']
          : ['pistol', 'Aim & attack', 'Hold the right stick toward a target to chain attacks.', 'Mouse · Hold click'],
        [
          'guard',
          'Block & parry',
          'Learn Raise Guard in the Defence branch first. Hold Block and the guard turns to the attack by itself. Raise it just before impact to parry.',
          'Q',
        ],
        assisted
          ? ['surge', 'Special', 'Tap the glowing core when it is charged.', 'F']
          : [
              'surge',
              'Special',
              'Tap the glowing core, or swipe the right stick past its rim with Special Swipe enabled.',
              'F',
            ],
        [
          'reaver-rite',
          'Rite & relic',
          'At level 15 a calling gives you a rite, and an artifact lends its own power. Kills fill their badges. Tap a glowing badge to let it loose.',
          'C · V',
        ],
        [
          'pet',
          'Companion',
          'Choose one in the hatchery. It follows, bites and lends you its gift. When its badge glows, call on it.',
          'X',
        ],
        [
          'dual-wield',
          'Switch weapons',
          'Tap the arrows to switch. Tap the reload badge or the right stick to reload, or let an empty magazine reload itself. Hold the aim stick during reload. Lift your thumb in the gold band for a faster finish and +35% on the next shot. Early or late adds 0.15s.',
          '1 · R to reload',
        ],
        [
          'gather',
          'Interact',
          'Hold near resources or buildings. Objective rings charge by standing inside.',
          'Hold E',
        ],
      ]
  showModal(
    'controls',
    `
    <span class="kicker">FIELD MANUAL</span>
    <h2 id="modal-heading">Controls</h2>
    <div class="gesture-list">${gestures
      .map(
        ([icon, action, touch, key]) =>
          `<section>${lootIcon(icon)}<div><b>${action}</b><kbd>${key}</kbd><p>${touch}</p></div></section>`,
      )
      .join('')}</div>
    <div class="modal-actions"><p>Dash as a hit lands to trigger Timebreak. Your next attack counters.</p><button class="primary" data-action="back">Back</button></div>
  `,
    true,
  )
  narrator.once(narration.controls)
}

let resetArmedAt = 0
function profileSummary() {
  const built = Object.keys(progression.state.buildings) as Building[]
  const count = built.filter(id => progression.buildInfo(id).completed).length
  const destination = missions[progression.state.unlockedStage - 1].location.split(' · ')[0]
  return `Level ${progression.state.hero.level} · ${count} of ${built.length} places built · ${destination}`
}
function showSettings(): void {
  const available = progression.state.stats.deaths > 0
  const toggle = (id: string, label: string, help = '') =>
    `<label class="settings-row">${label}<input id="${id}" type="checkbox" role="switch" switch${help ? ` aria-describedby="${id}-help"` : ''}></label>` +
    (help ? `<p id="${id}-help" class="settings-help">${help}</p>` : '')
  const slider = (id: string, label: string, min: number, max: number, step: number, help = '') =>
    `<div class="settings-row"><label for="${id}">${label}</label><output id="${id}-value" for="${id}"></output>` +
    `<input id="${id}" type="range" min="${min}" max="${max}" step="${step}"${help ? ` aria-describedby="${id}-help"` : ''}></div>` +
    (help ? `<p id="${id}-help" class="settings-help">${help}</p>` : '')
  const group = (title: string, ...rows: string[]) =>
    `<fieldset class="settings-group"><legend>${title}</legend>${rows.join('')}</fieldset>`
  showModal(
    'settings',
    `
    <span class="kicker">PREFERENCES</span>
    <h2 id="modal-heading">Settings</h2>
    <div class="settings-desk">
      ${group(
        'Picture',
        `<label class="settings-row" for="graphics-setting">Graphics
          <select id="graphics-setting" aria-describedby="graphics-help">
            <option value="auto">Auto</option>
            <option value="iphone16">iPhone 16</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label><p class="settings-help" id="graphics-help" aria-live="polite"></p>`,
        toggle('shake-setting', 'Camera shake'),
        slider('blood-setting', 'Blood effects', 0, 1, 0.1),
        toggle('gauge-setting', 'Show frame rate'),
        readReport() ? '<button class="secondary gauge-open" data-action="gauge">How the last run ran</button>' : '',
      )}
      ${group(
        'Sound',
        toggle('sound-setting', 'Sound'),
        slider('music-setting', 'Music', 0, 1, 0.05),
        slider('effects-setting', 'Effects', 0, 1, 0.05),
        slider('voices-setting', 'Voices', 0, 1, 0.05),
        toggle('narrator-setting', 'Narrator'),
      )}
      ${group(
        'Controls',
        toggle(
          'one-hand',
          'One hand · auto aim &amp; attack',
          available
            ? 'Aim and attack automatically from your next expedition. Enemy health stays the same.'
            : 'Unlocks after your first death. Aim and attack automatically.',
        ),
        toggle('swipe-setting', 'Long right-stick swipe for special'),
        slider(
          'aim-setting',
          'Right-stick deadzone',
          0.1,
          0.45,
          0.01,
          'The deadzone controls how far the stick moves before aim responds.',
        ),
      )}
    </div>
    <section class="save-data" aria-labelledby="save-title">
      <strong id="save-title">Save data</strong><small>On this device</small>
      <p>${profileSummary()}</p>
      <button class="secondary reset-progress" data-action="reset-profile" aria-describedby="save-title">Reset progress</button>
    </section>
    <div class="settings-actions">
    <button class="primary" data-action="back">Back</button></div>
  `,
  )
  const bindToggle = (id: string, checked: boolean, change: (on: boolean) => void) => {
    const input = element<HTMLInputElement>(id)
    input.checked = checked
    input.onchange = () => {
      change(input.checked)
      writePreferences(settings)
    }
    return input
  }
  const bindSlider = (id: string, value: number, change: (value: number) => void) => {
    const input = element<HTMLInputElement>(id)
    const output = element<HTMLOutputElement>(id + '-value')
    const show = () => {
      const share = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min))
      input.style.setProperty('--fill', share * 100 + '%')
      output.value = Math.round(input.valueAsNumber * 100) + ' %'
      input.setAttribute('aria-valuetext', output.value)
    }
    input.value = String(value)
    show()
    input.oninput = () => {
      show()
      change(input.valueAsNumber)
      writePreferences(settings)
    }
    return input
  }
  bindToggle('sound-setting', settings.sound, (on) => {
    audio.enabled = settings.sound = on
    if (on) audio.start()
  })
  for (const bus of ['music', 'effects', 'voices'] as const) {
    const input = bindSlider(bus + '-setting', settings[bus], (value) => {
      settings[bus] = value
      audio.balance(settings)
    })
    // A tap on release lets the player hear the new effects level.
    if (bus === 'effects') input.onchange = () => audio.ui('tap')
  }
  bindToggle('narrator-setting', settings.narrator, (on) => {
    narrator.enabled = settings.narrator = on
    if (!on) audio.stopVoice()
  })
  bindToggle('one-hand', available && settings.oneHand, (on) => (settings.oneHand = available && on)).disabled =
    !available
  bindToggle('swipe-setting', settings.swipes, (on) => {
    settings.swipes = on
    controller.configure({ swipes: true, buttonSpecial: !settings.swipes })
  })
  bindToggle('shake-setting', settings.shake, (on) => {
    settings.shake = on
    if (!on) {
      shake = kick = 0
      recoilCamera.reset()
    }
  })
  bindSlider('blood-setting', settings.blood, (value) => {
    actors.effects.blood = settings.blood = value
    if (!value) world.clearStains()
  })
  bindSlider('aim-setting', settings.aimDeadzone, (value) => {
    settings.aimDeadzone = value
    controller.configure({ aimDeadzone: value })
  })
  bindToggle('gauge-setting', settings.gauge, (on) => {
    settings.gauge = on
    if (!on) gauge.gpu.reset(renderer.getContext() as WebGL2RenderingContext)
    gaugeLine.hidden = !on
  })
  const graphics = element<HTMLSelectElement>('graphics-setting')
  const explainGraphics = () => {
    const help = element('graphics-help')
    const preset = settings.graphics === 'auto' ? 'Auto · iPhone 16' : 'iPhone 16'
    help.textContent = phone ? preset + ' · ' + renderer.getPixelRatio().toFixed(2) + '× now · 60 fps target. Below 55, detail eases back then recovers.'
      : settings.graphics === 'auto' ? (compactGraphics ? 'Adapts resolution to your display and frame rate.' : 'Matches your display up to 1.5× resolution.')
      : settings.graphics === 'low' ? 'Lower resolution and fewer effects. Dynamic shadows off.'
      : settings.graphics === 'medium' ? 'Standard resolution with shadows and lighter effects.'
      : 'Fixed ' + renderer.getPixelRatio().toFixed(2) + '× · Full effects and shadows. Reload for full-size creature skins. Uses more power.'
  }
  graphics.value = settings.graphics
  explainGraphics()
  graphics.onchange = () => {
    settings.graphics = graphics.value as typeof settings.graphics
    applyGraphics()
    explainGraphics()
    writePreferences(settings)
  }
  narrator.once(narration.settings)
}

/** The notes from the last run: where it was smooth, where it was not, and what took the time. */
function showGauge(): void {
  const report = readReport()
  if (!report) return showSettings()
  showModal(
    'gauge',
    `<span class="kicker">MAP ${Math.round(report.stage)}${report.endless ? ' · ENDLESS' : ''}</span>
    <h2 id="modal-heading">How the last run ran</h2>
    ${reportMarkup(report)}
    <div class="settings-actions"><button class="secondary" data-action="gauge-copy">Copy the numbers</button>
    <button class="primary" data-action="settings">Back</button></div>`,
  )
}

// Endless sits beside the campaign maps, with the dive to beat on the card.
function endlessCard(): string {
  const best = progression.state.records.endless
  const open = progression.state.stats.victories > 0
  return (
    '<button class="upgrade-card endless-card" data-place="endless" data-action="endless" ' +
    (open ? '' : 'disabled') +
    '><small>' +
    (!open
      ? 'CLEAR SALISBURY'
      : best.time
        ? 'RECORD · DEPTH ' + best.depth + ' · ' + formatTime(best.time)
        : 'NO RECORD YET') +
    '</small><strong>Endless</strong><span>' +
    (best.score ? displayNumber.format(best.score) + ' points to beat' : 'How deep can you go?') +
    '</span></button>'
  )
}

/** The threat each map is fought at next: the highest one open, until the player picks another. */
const threatPick: (number | undefined)[] = []
const dialOf = (stage: number, station?: FarStation) => {
  const index = voyageIndex(progression.state.campaign, stage, station)
  return index === undefined ? stage - 1 : missions.length + index
}
const availableThreat = (stage: number, station?: FarStation) =>
  crossingThreat(progression.state.campaign, stage, progression.state.threat[stage - 1] ?? 0, station)
const threatOf = (stage: number, station?: FarStation) => {
  const open = availableThreat(stage, station)
  return Math.min(threatPick[dialOf(stage, station)] ?? open, open)
}

function threatRow(stage: number, station?: FarStation): string {
  const open = availableThreat(stage, station)
  if (!open) return ''
  const level = threatOf(stage, station)
  const step = (by: number, label: string, sign: string) =>
    '<button class="threat-step" data-threat="' +
    by +
    '" data-threat-stage="' +
    stage + (station ? '" data-threat-station="' + station : '') +
    '" aria-label="' +
    label +
    ' threat, ' +
    (station ? crossingAt(station) : (voyageSites(progression.state.campaign) ?? missions)[stage - 1]).title +
    '"' +
    (level + by < 0 || level + by > open ? ' disabled' : '') +
    '>' +
    sign +
    '</button>'
  return (
    '<div class="threat-row" style="--heat:' +
    (level / THREAT_MAX).toFixed(3) +
    '">' +
    step(-1, 'Lower', '−') +
    '<p aria-live="polite"><strong>' +
    threatName(level) +
    '</strong><span class="threat-terms">' +
    threatTerms(level)
      .map(([label, percent]) => '<span data-term="' + label + '"><b>+' + percent + '%</b> ' + label + '</span>')
      .join('') +
    '</span></p>' +
    step(1, 'Raise', '+') +
    '</div>'
  )
}

function stepThreat(button: HTMLButtonElement): void {
  const stage = Number(button.dataset.threatStage)
  const by = Number(button.dataset.threat)
  const id = Number(button.dataset.threatStation)
  const station = stationAccess(progression.state.campaign, id) ? id : undefined
  if (button.dataset.threatStation && !station) return
  threatPick[dialOf(stage, station)] = Math.max(0, threatOf(stage, station) + by)
  const row = button.closest('.threat-row')!
  const fresh = document.createElement('div')
  fresh.innerHTML = threatRow(stage, station)
  const next = fresh.firstElementChild!
  // Only the words and the bounds change, so the thumb and the focus stay on the same button.
  row.setAttribute('style', next.getAttribute('style')!)
  row.querySelector('p')!.innerHTML = next.querySelector('p')!.innerHTML
  const old = row.querySelectorAll('button')
  next.querySelectorAll('button').forEach((b, i) => (old[i].disabled = b.disabled))
  if (button.disabled) row.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
}

/** The bag by the door: two things for the road, paid with what she carried home. */
function provisionRow(): string {
  const { state } = progression
  const opener = state.disciplines.opener
  let opening = ''
  if (opener) {
    const { reason, conflict } = previewOpening(state, opener)
    const note = reason || (conflict ? 'Last slot also needed by ' + fusionNames[conflict] + '.' : '')
    opening = '<div class="ms-home-bonus' + (note ? ' warn' : '') + '">' +
      (reason ? 'Opener paused' : 'Level 2') + ' · ' + fusionNames[opener] + (note ? ' · ' + note : '') + '</div>'
  }
  if (!progression.buildInfo('home').completed) return opening
  const packed = affordable(state.workshop.packed, state.resources)
  const plan = travelSlip(state)
  const souvenir = carried(state.campaign)
  return (
    '<section class="provisions" aria-label="Pack for the trip"><header><b>Pack for the trip</b><small><span id="pack-count">' +
    packed.length +
    '</span> of ' +
    PACKED_AT_ONCE +
    '<i> · lasts one expedition</i></small></header><div class="provision-row">' +
    PROVISION_IDS.map((id) => {
      const { title, gain, cost } = PROVISIONS[id]
      return (
        '<button type="button" data-provision="' +
        id +
        '" aria-pressed="false">' +
        lootIcon(id) +
        '<span><strong>' +
        title +
        '</strong><em>' +
        gain +
        '</em></span><span class="provision-cost">' +
        (Object.entries(cost) as [Resource, number][])
          .map(([good, need]) => '<i data-need="' + good + ':' + need + '">' + lootIcon(good) + need + '</i>')
          .join('') +
        '</span></button>'
      )
    }).join('') +
    '</div>' + (plan ? '<div class="tr-note">' + plan + '</div>' :
      (souvenir === undefined ? '' : '<div class="ms-home-bonus">' + souvenirName(state.campaign, souvenir) +
        ' · ' + souvenirEffect(state.campaign, souvenir) + '</div>') + opening) + '</section>'
  )
}
/** Only the marks change, so the thumb and the focus stay where they are. */
function showProvisions(): void {
  const { state } = progression
  const packed = affordable(state.workshop.packed, state.resources)
  const count = document.getElementById('pack-count')
  if (!count) return
  count.textContent = String(packed.length)
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-provision]')) {
    const id = button.dataset.provision as ProvisionId
    const inside = packed.includes(id)
    button.setAttribute('aria-pressed', String(inside))
    button.disabled = !inside && !affordable([id], state.resources).length
    for (const need of button.querySelectorAll<HTMLElement>('[data-need]')) {
      const [good, amount] = need.dataset.need!.split(':')
      need.classList.toggle('short', state.resources[good as Resource] < Number(amount))
    }
  }
}

function titleRunSelector(): void {
  if (guideBeforeDeparture()) return
  const campaign = progression.state.campaign
  const extra = stationFor(campaign.voyage)
  const extension = stationAccess(campaign, extra) ? extra : undefined
  const book = voyageSites(campaign)
  const list =
    (book && extension ? [...book, crossingAt(extension)] : book ?? missions)
      .map((mission, index) => {
        const station = index === 4 ? extension : undefined
        const stage = station ? 4 : index + 1
        const locked = stage > chapterLimit(campaign)
        const { stamp, status } = missionRecord(progression.state, stage, station)
        const letter = campaign.voyage === 'aerie' && packedLetter(campaign) === SOCOTRA + index
        return (
          '<div class="mission"><button class="upgrade-card" data-place="' +
          (index + 1) +
          (station ? '" data-deploy-station="' + station : '" data-deploy-stage="' + stage) +
          '" ' +
          (campaign.voyage ? 'data-log-plate="' + (locked ? '' : voyageIndex(campaign, stage, station)) + '" ' : '') +
          (locked ? 'disabled' : '') +
          '><small' + (stamp === undefined ? '' : ' data-arrival="' + stamp + '"') + '>' + (letter ? 'SERA’S LETTER · ' : '') + status +
          '</small><strong>' + (station ? '05 · ' : '') +
          (locked && campaign.voyage ? 'Crossing ' + (index + 1) : mission.title) +
          '</strong><span>' +
          (locked && campaign.voyage ? 'Finish crossing ' + index : mission.location) +
          '</span></button>' +
          (locked ? '' : threatRow(stage, station)) +
          '</div>'
        )
      })
      .join('') +
    (!campaign.voyage && progression.gizaUnlocked?'<div class="mission"><button class="upgrade-card" data-action="pyramid"><small'+(progression.atlasOpen?' data-arrival="12"':'')+'>05 · GIZA</small><strong>The Sun Gate</strong><span>Follow the last transmission into the buried vault.</span></button></div>':'') +
    '<div class="mission">' +
    endlessCard() +
    '</div>'
  showModal(
    'deploy',
    '<span class="kicker">MISSIONS</span><h2 id="modal-heading">Choose expedition</h2><div data-campaign></div>' + readinessPanel(true) + '<div class="cards">' +
      list +
      '</div>' +
      pathLinks(progression) + (campaign.voyage ? '' : epilogueEntry(progression)) +
      (!campaign.voyage && progression.gizaUnlocked
        ? '<section class="path-choices"><button data-path="survey">Giza · Survey records · ' +
          surveyRecords.filter((id) => progression.hasFinding(id)).length +
          '/3</button></section>'
        : '') +
      provisionRow() +
      '<div class="modal-actions"><button class="secondary" data-action="close">Back</button></div>',
    true,
  )
  if (campaign.voyage) paintLog()
  paintArrivals(modalContent)
  showProvisions()
  campaignSwitch(modalContent.querySelector<HTMLElement>('[data-campaign]')!, progression, stage => {
    selectedStage = pickChapter(stage)
    titleRunSelector()
  })
  if (!progression.state.workshop.homecoming || !narrator.once(crewGuide.next, 'Narrator', false)) narrator.once(narration.deploy)
}

// Buttons press in on contact: the face sinks onto its edge and clicks on the way down.
let pressedButton: Element | null = null
let pressedAt = -Infinity
function releaseButton() {
  document.querySelector('.is-pressed')?.classList.remove('is-pressed')
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!(e.target instanceof Element) || (e.pointerType === 'mouse' && e.button !== 0)) return
    const b = e.target.closest('button:not(:disabled)')
    if (!b || b.closest('.touch-actions,.loot-reveal,#sun-gate,.meridian-film')) return
    releaseButton()
    b.classList.add('is-pressed')
    pressedButton = b
    pressedAt = performance.now()
    audio.start()
    if (!b.hasAttribute('data-receiver')) audio.press()
    if (e.pointerType === 'touch') navigator.vibrate?.(6)
  },
  { capture: true, passive: true },
)
for (const type of ['pointerup', 'pointercancel', 'dragstart', 'blur'])
  addEventListener(type, releaseButton, { capture: true, passive: true })
document.addEventListener(
  'click',
  (e) => {
    if (!(e.target instanceof Element)) return
    const b = e.target.closest('button:not(:disabled)')
    if (!b || b.closest('.touch-actions,.loot-reveal,#sun-gate,.meridian-film')) return
    audio.start()
    if (b instanceof HTMLButtonElement && b.dataset.receiver) {
      pressedButton = null
      toggleReceiver(b, (key, duration) => audio.shipKey(key, duration))
      return
    }
    if (screen === 'menu' && !menu.inert) audio.music('red-thread')
    const pressed = pressedButton === b && performance.now() - pressedAt < 1500
    pressedButton = null
    const action = b.hasAttribute('data-node') || b.hasAttribute('data-visit')
      ? 'node'
      : b.hasAttribute('data-learn')
        ? 'learn'
        : b.hasAttribute('data-card')
          ? 'card'
          : b.matches('[data-camp-action^=attach-],[data-camp-action^=tune-]')
            ? 'fit'
            : 'tap'
    // A pointer press already clicked on the way down; keyboard presses click here.
    if (action === 'tap' && pressed) audio.release()
    else audio.ui(action)
  },
  true,
)
document.addEventListener('click', async (event) => {
  const target = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null
  if (!target || target.disabled || claiming || (way.left && !modalKind)) return
  if (arrival.covered && !modal.contains(target) && !target.closest('dialog[open]')) return
  const arm = target.dataset.drill
  if (arm && isManual(arm)) {
    const owner = moves
    // Importing can outlive a visit. Never borrow the renderer while the
    // first picture still needs it or after the player left this panel.
    const available = () => owner === moves && screen === 'camp' && settling === 'no' && !arrival.covered &&
      panelOpen && !camp.hidden && panel.contains(target) && !studio && !modalKind && !claiming &&
      !halted && !contextLost && !document.hidden && !document.querySelector('dialog[open]')
    if (!available()) return
    target.disabled = true
    try {
      const { MasteryStudio } = await import('./masteryStudio.ts')
      if (!available()) return
      const { hero, disciplines } = progression.state
      studio = new MasteryStudio(target, arm, disciplines, target.dataset.pair === 'true',
        hero.level >= 3 || hero.skills.includes('finisher'), actors, audio, leaveStudio,
        { ...heroKit(progression), weaponAmmo: hideout.loadedAmmo() })
      camp.hidden = true
    } catch (error) {
      console.warn('Weapon practice unavailable', error)
      toast('Could not open the range. Try again.')
    } finally { target.disabled = false }
    return
  }
  if (
    target.matches(
      '[data-path],[data-dial],[data-slab],[data-workpiece],[data-stone],[data-fit],[data-cut],[data-trail]',
    )
  ) {
    try {
      pathControls(target)
    } catch {
      toast('Could not save. Check device storage.')
    }
    return
  }
  if (target.dataset.log && modalKind === 'logbook') {
    showJournal(target.dataset.log as JournalPage, target.dataset.findGoal)
    return
  }
  if (modalKind === 'archive' && target.dataset.shelf) {
    memoryBook(target.dataset.shelf as Shelf)
    return
  }
  if (target.dataset.memory && progression.state.memories.includes(target.dataset.memory)) {
    const key = target.dataset.memory
    const inJournal = modalKind === 'logbook'
    playScene(key, () => {
      if (inJournal) showJournal('Storyline')
      else memoryBook(lastShelf)
      modalContent.querySelector<HTMLButtonElement>(`[data-memory="${key}"]`)?.focus()
    }, true)
    return
  }
  if (
    target.dataset.ending &&
    modalKind === 'ending' &&
    endingOptions(progression.state.memories).some((e) => e.id === target.dataset.ending)
  ) {
    const after = rewardAfter
    rewardAfter = undefined
    playScene(target.dataset.ending, after)
    return
  }
  if (target.dataset.buy && modalKind === 'trader') {
    const old = progression.state
    if (progression.purchase(target.dataset.buy as keyof typeof caravan)) {
      trader()
      rewardScreen('Buy from Inez', rewardsSince(old, progression.state), undefined, { kind: 'market' })
    }
    return
  }
  if (target.dataset.stationMap) {
    if (screen === 'menu' && pickOptional(progression, Number(target.dataset.stationMap))) {
      selectedStage = title.stage
      updateMission()
    }
    return
  }
  if (target.dataset.stage) {
    selectedStage = pickChapter(Number(target.dataset.stage))
    updateMission()
    return
  }
  if (target.dataset.person && modalKind === 'directory' && sim?.perimeter) {
    closeModal()
    if (surveyBook.visiting && target.getAttribute('aria-pressed') === 'true') endVisit()
    else findResident(target.dataset.person)
    return
  }
  if (target.dataset.house) {
    const house = target.dataset.house as Building
    closeModal()
    if (progression.buildInfo(house).completed) visit(house, campNotice(progression, house)?.target)
    else showTheWay(house)
    return
  }
  if (target.dataset.threat) {
    stepThreat(target as HTMLButtonElement)
    return
  }
  if (target.hasAttribute('data-note-open') && modalKind === 'deploy') {
    const host = target.closest<HTMLElement>('.tr-note')
    if (!host) return
    target.disabled = true
    try {
      const { reviewPack } = await import('./travelPegs.ts')
      if (modalKind === 'deploy' && !modal.hidden && target.isConnected)
        reviewPack(host, progression, () => audio.reward(), storage.flush)
    } catch (error) {
      console.warn('Travel plans unavailable', error)
      if (target.isConnected) target.querySelector('strong')!.textContent = 'Retry ›'
    } finally {
      target.disabled = false
    }
    return
  }
  if (target.dataset.provision && isProvision(target.dataset.provision)) {
    if (progression.pack(target.dataset.provision)) audio.reward()
    showProvisions()
    return
  }
  if (target.dataset.deployStation) {
    if (modalKind === 'deploy' && pickOptional(progression, Number(target.dataset.deployStation))) {
      selectedStage = title.stage
      startRun()
    }
    return
  }
  if (target.dataset.deployStage) {
    selectedStage = pickChapter(Number(target.dataset.deployStage))
    startRun()
    return
  }
  if (target.dataset.card && sim && modalKind === 'cards' && !choosing) {
    // A tap while the wheels still turn only stops them, so nobody takes a card unseen.
    if (target.parentElement?.querySelector('.spinning')) {
      settleHand()
      return
    }
    if (useHandMode(target)) return
    choosing = true
    const spokenCard = sim.cardChoices.find((card) => card.id === target.dataset.card)
    const active = sim
    const tools = modalContent.querySelector<HTMLElement>('.card-voice-controls')!
    tools.inert = true
    let choice: PathOption | undefined
    let draft: Allocation | undefined
    try {
      if (!spokenCard) return
      audio.tablet('turn')
      if (active.optionsFor(spokenCard).length > 1) narrator.once(crewGuide.path, 'Narrator', false)
      const pick = await inspectTablet(spokenCard, active, progression.state.tuning, target)
      if (!pick || active !== sim || modalKind !== 'cards') return
      choice = pick.choice
      draft = pick.draft
      if (choice) audio.rewardCue('slam')
      audio.tablet('choose')
      audio.tablet('dust')
      // Build the selected manual before the simulation resumes.
      if (Object.hasOwn(WEAPON_SPECS, spokenCard.id)) actors.modelFor(spokenCard.id as WeaponId)
      await sealCard(target)
    } finally {
      tools.inert = false
      if (!target.disabled && target.isConnected) target.focus({ preventScroll: true })
      choosing = false
    }
    if (active !== sim || modalKind !== 'cards') return
    if (!active.chooseCard(target.dataset.card, choice?.id, draft)) {
      // The cards have burnt away already, so a refused pick needs a fresh table.
      if (active.status === 'cards') showCards(true)
      return
    }
    audio.reward()
    const power = powerNames[target.dataset.card as SurvivorPowerId]
    const note = (title: string, caption: string, detail: string) => awards.queue.add({
      key: 'pick/' + sim!.level + '/' + target.dataset.card + '/' + spokenCard?.nextLevel,
      title, caption, detail, art: lootIcon(target.dataset.card!),
    })
    const paired = spokenCard && completion(sim.cardLevels, spokenCard.id, spokenCard.nextLevel)
    const advance = spokenCard && schoolNotice(sim, spokenCard)
    closeModal()
    if (advance) {
      const title = paired ? paired[2] + ' + ' + advance.title : advance.title
      narrator.once(title + '. ' + (paired ? paired[3] + '. ' : '') + advance.text + (choice ? '. ' + choice.text : ''))
      note(title, advance.kind, advance.text)
      updateHud()
      return
    }
    if (paired) {
      narrator.once(paired[2] + '. ' + paired[3] + (choice ? ' ' + choice.text : ''))
      note(paired[2], 'Fusion', paired[3])
      updateHud()
      return
    }
    if (spokenCard) {
      narrator.once(
        choice
          ? choice.id === 'focus' || choice.id === 'rapid'
            ? fieldLines[choice.id]
            : choice.title + '. ' + choice.text
          : (lensVoices[spokenCard.fusion ?? spokenCard.id] ?? spokenCard.description),
      )
    }
    if (choice) note(spokenCard!.title, choice.title, choice.title + ' · ' + choice.text)
    else if (spokenCard?.fusion) note(spokenCard.fusion, 'Fusion', spokenCard.description)
    else if (sim.loadout.includes(target.dataset.card as WeaponId)) {
      const weapon = target.dataset.card as WeaponId
      note(weaponNames[weapon], 'Manual weapon', SPECIALS[weapon].join(' / '))
    } else if (power) {
      note(power, sim.synergy ? 'Synergy' : 'Automatic', sim.synergy
        ? 'Water conducts lightning. More frequent strikes!' : 'Activates automatically in combat')
    }
    updateHud()
    return
  }
  switch (target.dataset.action) {
    case 'pyramid':
      if (!progression.gizaUnlocked) break
      if (modalKind === 'deploy') enterMenu()
      audio.start()
      void import('./sunGate.ts').then(({ openSunGate }) => {
        if (screen === 'menu' && progression.gizaUnlocked)
          return openSunGate(
            audio,
            settings.blood,
            (room) => progression.claimGiza(room),
            { ...heroKit(progression), weaponAmmo: hideout.loadedAmmo() },
            progression,
            settings.gauge,
            !!phone,
          )
      })
      break
    case 'practice':
      if (!yard && (modalKind === 'logbook' || modalKind === 'recall') && sim?.perimeter) {
        const { saved, extra } = yardPages(progression.state.studies, practiceMove)
        const { book, sketch } = target.dataset
        if (book && saved.length) return showStudies(book as JournalPage)
        if (sketch !== undefined) pendingYard = sketch === 'latest' ? extra : saved[Number(sketch)]
        else pendingYard = target.dataset.basic === 'true' ? basicGuard : (practiceMove ?? basicGuard)
        if ((arrival.covered || settling !== 'no') && (book || modalKind === 'recall')) target.textContent = 'Preparing…'
      }
      break
    case 'recall-sera':
    case 'story-next': {
      // Navigation only. Keep the receipt, level-ups, unlocks and rewards
      // on precisely the same path as Continue.
      if (target.dataset.action === 'recall-sera' && modalKind === 'recall' && lastRingHit)
        findResident('Sera')
      const next = storyNext
      storyNext = undefined
      next?.()
      break
    }
    case 'echo':
      if (sim?.route && sim.phase === 2) {
        surveyBook.clear()
        trackEcho = !trackEcho
        updateHud()
        audio.signal(2)
      }
      break
    case 'signal-replay': {
      const known = progression.state.memories
      const line = known.includes('elias-repair') ? 'elias-repair' : 'elias-home'
      if (known.includes(line)) playScene(line, talkToElias, true)
      break
    }
    case 'study-plan':
      closeModal()
      showTheWay(trackedBuilding)
      break
    case 'study-skills':
      closeModal()
      visit('home')
      trackingTree = false
      hideout.openSkills(seraLesson(progression.state, lastRingHit))
      break
    case 'weave-route': {
      closeModal()
      const unlocked = progression.buildInfo('home').completed
      showTheWay(unlocked ? undefined : 'home')
      trackingTree = unlocked
      if (sim) guideHome(sim.player)
      break
    }
    case 'guide':
      if (endVisit()) break
      if (trackingTree) {
        trackingTree = false
        guided = false
      } else if (surveyBook.tracking) surveyBook.clear()
      else if (trackedSupply) trackedSupply = undefined
      else if (trackedBuilding) {
        trackedBuilding = undefined
        guided = false
      } else guided = !guided
      if (sim) guideHome(sim.player)
      break
    case 'profile':
      showProfile()
      break
    case 'lead':
      closeModal()
      showTheWay(trackedBuilding)
      break
    case 'challenges':
      void showChallenges()
      break
    case 'sky-route': {
      const c = progression.state.campaign
      if (!sim?.inCamp || c.cleared.liv !== 4) break
      const letter = packedLetter(c)
      if (target.dataset.letter && (!letter || Number(target.dataset.letter) !== letter || !c.log?.mounted)) break
      if (c.voyage !== 'aerie' && !progression.chooseVoyage('aerie', c.hero)) break
      selectedStage = pickChapter(letter && target.dataset.letter ? letter - SOCOTRA + 1 : chapterLimit(progression.state.campaign))
      titleRunSelector()
      break
    }
    case 'sky-nest':
      showNest()
      break
    case 'sky-water': {
      if (!sim?.inCamp || modalKind !== 'sky-nest' || !floodOpen(progression.state.campaign)) break
      try {
        const { highWater } = await import('./nestFloodView.ts')
        if (target.isConnected && modalKind === 'sky-nest' && floodOpen(progression.state.campaign)) {
          showModal('sky-water','')
          highWater(modalContent, progression, audio)
        }
      } catch {
        if (modalContent.dataset.view === 'sky-water') showNest()
        toast('Could not reach the brook. Try again.')
      }
      break
    }
    case 'sky-post': {
      if (!sim?.inCamp || modalKind !== 'sky-nest' || !hasPost(progression.state.campaign)) break
      try {
        const { openLetters } = await import('./aerieLetters.ts')
        if (target.isConnected && modalKind === 'sky-nest')
          openLetters(modalContent, progression, audio)
      } catch { toast('Could not open Sera’s letters. Try again.') }
      break
    }
    case 'sky-watch':
      void openWatch(target)
      break
    case 'sky-care': {
      if (!sim?.inCamp || modalKind !== 'sky-nest' || !kindle) break
      const step = Number(target.dataset.bond)
      if (!progression.tendNest(step)) break
      audio.sky(step === 0 ? 'nest' : step === 1 ? 'hatch' : 'saddle')
      kindle.answer(step + 1)
      showNest()
      break
    }
    case 'sky-ride':
      if (sim?.inCamp && modalKind === 'sky-nest' && progression.rideDragon(!progression.state.campaign.log?.mounted)) {
        audio.sky(progression.state.campaign.log?.mounted ? 'saddle' : 'answer')
        showNest()
      }
      break
    case 'directory':
      campDirectory()
      break
    case 'memories':
      memoryBook()
      break
    case 'walk':
      leaveStation()
      break
    case 'prologue':
      selectedStage = pickChapter(1)
      enterIntro()
      break
    case 'start':
      if (guideBeforeDeparture()) break
      if (!progression.state.campaign.cleared.liv && !progression.state.memories.includes('flash') && selectedStage === 1) enterIntro()
      else startRun()
      break
    case 'trial':
      if (!canReturn(progression.state)) break
      startRun(false, true)
      break
    case 'hideout':
      enterCamp()
      break
    case 'menu':
      enterMenu()
      break
    case 'survey':
      if (!panelOpen && (!modalKind || modalKind === 'pause')) showJournal()
      break
    case 'card-archive': {
      if (!sim || modalKind !== 'logbook') break
      const expedition = sim
      try {
        const {openCardArchive} = await import('./cardArchive.ts')
        if (sim === expedition && modalKind === 'logbook' && !document.querySelector('dialog[open]'))
          openCardArchive(progression, undefined, expedition)
      } catch {
        if (target.isConnected) target.textContent = 'Cards · retry'
      }
      break
    }
    case 'fusions':
      if (sim && modalKind === 'logbook') openAtlas(sim)
      break
    case 'report':
      showPause(false, true)
      break
    case 'echo-map':
    case 'rescue-track':
      surveyBook.clear()
      if (target.dataset.action === 'echo-map') trackEcho = !trackEcho
      else trackRescue = !trackRescue
      closeModal()
      audio.fieldCue('field-pin')
      chartTick = -10
      updateHud()
      break
    case 'pause':
      showPause()
      break
    case 'close':
      if (modalKind === 'pause' || modalKind === 'logbook') audio.start()
      closeModal()
      break
    case 'controls':
      showControls()
      break
    case 'gauge':
      showGauge()
      break
    case 'gauge-copy': {
      const report = readReport()
      if (!report) break
      const button = modalContent.querySelector<HTMLElement>('[data-action="gauge-copy"]')
      navigator.clipboard
        ?.writeText(reportText(report))
        .then(() => button && (button.textContent = 'Copied'))
        .catch(() => button && (button.textContent = 'The browser said no'))
      break
    }
    case 'settings': {
      const returning = modalKind === 'reset-profile'
      showSettings()
      if (returning) modalContent.querySelector<HTMLElement>('[data-action=reset-profile]')?.focus()
      break
    }
    case 'reset-profile':
      if (modalKind !== 'settings' || storage.behind()) break
      resetArmedAt = performance.now() + 450
      showModal(
        'reset-profile',
        regalMarkup(
          {
            tone: 'ember',
            art: 'archive',
            badge: 'erase',
            kicker: 'Save data · This device',
            title: 'Erase all progress?',
            text: 'This permanently erases your current run, story, camp, gear, companions, unlocks and records in this browser.',
            points: [
              ['drive', profileSummary()],
              ['harness', 'Sound, picture and controls stay. One-hand mode returns when unlocked.'],
            ],
            actions:
              '<button class="secondary" data-action="settings">Keep my progress</button><button class="primary reset-progress" data-action="confirm-reset">Erase all progress</button>',
          },
          'modal-heading',
        ),
      )
      break
    case 'confirm-reset':
      if (modalKind !== 'reset-profile' || performance.now() < resetArmedAt) break
      claiming = true
      target.disabled = true
      target.textContent = 'Resetting…'
      try {
        await storage.writeReset()
        hideout.resetLoadout()
        settings.firstHome = settings.firstSignal = false
        writePreferences(settings)
        narrator.reset()
        try {
          localStorage.removeItem('zpr.gauge')
        } catch { /* Profile storage can still work through IndexedDB. */ }
        // Recreate every transient view from the verified empty revision. Calling
        // progression.reset() here would write a second time and race other tabs.
        location.reload()
      } catch {
        claiming = false
        if (storage.behind()) {
          storageTrouble('stale')
          break
        }
        showModal(
          'settings',
          '<h2 id="modal-heading">Could not reset progress</h2><p>Your profile could not be saved. Check that browser storage is available and try again.</p><button class="primary" data-action="settings">Back to settings</button>',
        )
      }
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
    case 'relay-return':
      if (modalKind === 'return-relay' && sim?.atReturnRelay) finishRun('extract')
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
  if (document.querySelector('dialog[open]')) return
  if ((arrival.covered && !modalKind) || (event.code === 'Escape' && event.repeat)) return
  if (yard) return yard.key(event)
  if (claiming || modalKind === 'ending' || (way.left && !modalKind)) return
  if (modalKind === 'cards') {
    if (event.code === 'Escape') modalContent.querySelector<HTMLButtonElement>('[data-cancel-hand]')?.click()
    if (event.repeat && (event.code === 'Enter' || event.code === 'Space')) event.preventDefault()
    if (event.code !== 'Tab') return
  }
  if (event.code === 'KeyM' && !event.repeat && !panelOpen && !halted) {
    if (modalKind === 'logbook') closeModal()
    else if (!modalKind && (screen === 'camp' || screen === 'run')) showJournal()
  }
  if (modalKind === 'reset-profile') {
    if (event.repeat && (event.code === 'Enter' || event.code === 'Space')) event.preventDefault()
    if (event.code === 'Escape') {
      event.preventDefault()
      modalContent.querySelector<HTMLButtonElement>('[data-action=settings]')?.click()
      return
    }
  }
  if (event.code === 'Escape') {
    if (
      ['recall', 'unlock', 'stone-choice', 'saved-cache', 'trail-return'].includes(modalKind) ||
      modalKind === 'cards' ||
      modalKind === 'story' ||
      modalKind === 'home'
    )
      return
    if (panelOpen && modalKind) return
    if (panelOpen) {
      leaveStation()
      return
    }
    if (modalKind) closeModal()
    else if (screen === 'intro' || screen === 'run') showPause()
    else if (screen === 'camp') enterMenu()
  }
  if (event.code === 'Tab' && !modal.hidden) {
    const items = Array.from(modalContent.querySelectorAll<HTMLElement>('button:not(:disabled), input, select'))
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (items.length && (event.shiftKey ? index <= 0 : index === items.length - 1)) {
      event.preventDefault()
      items[event.shiftKey ? items.length - 1 : 0].focus()
    }
  }
})

let resizeFrame = 0
let canvasWidth = 0
let canvasHeight = 0
function resize(): void {
  resizeFrame = 0
  const { clientWidth: width, clientHeight: height } = game
  // The display area and the drawing buffer have different pixel densities.
  // Never reuse a pre-rotation canvas while the toolbar is resizing the page.
  if (!width || !height) return
  backdrop.refresh()
  const canvas = renderer.domElement
  const quality = settings.graphics
  const fixed = quality === 'low' ? 0.76 : quality === 'medium' ? 1 : quality === 'high' ? highScale(width, height) : renderScale()
  const dpr = window.devicePixelRatio || 1
  const ratio = phone?.ratio(width, height, dpr) ?? Math.min(dpr, fixed)
  if (
    renderer.getPixelRatio() === ratio &&
    width === canvasWidth &&
    height === canvasHeight &&
    canvas.width === Math.floor(width * ratio) &&
    canvas.height === Math.floor(height * ratio)
  )
    return
  phone?.suspend()
  canvasWidth = width
  canvasHeight = height
  renderer.setDrawingBufferSize(width, height, ratio)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}
function scheduleResize(): void {
  if (!resizeFrame) resizeFrame = requestAnimationFrame(resize)
}
let contextLost = false
let recovery = 0
renderer.domElement.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  contextLost = true
  gauge.gpu.reset()
  accumulator = 0
  // Let go of every held stick and button; the run waits for the player afterwards.
  controller.setEnabled(false)
  game.dataset.graphicsPaused = 'true'
  recovery = window.setTimeout(
    () =>
      systemDialog(
        'graphics',
        {
          tone: 'teal',
          art: 'salisbury',
          badge: 'picture-lost',
          kicker: 'Signal lost',
          title: 'The picture went dark',
          text: 'The browser took the graphics away and has not given them back. A reload brings the world back.',
          points: [
            ['drive', 'Your camp, gear and levels are saved'],
            ...(screen === 'run' ? [['return', 'This run starts over'] as [string, string]] : []),
          ],
        },
        [['Reload the game', () => location.reload()]],
      ),
    6000,
  )
})
renderer.domElement.addEventListener('webglcontextrestored', () => {
  contextLost = false
  turf.resend()
  clearTimeout(recovery)
  document.querySelector<HTMLDialogElement>('dialog[data-alert="graphics"]')?.close()
  delete game.dataset.graphicsPaused
  if (!claiming && !modalKind && !panelOpen && screen !== 'menu') showPause()
  canvasWidth = canvasHeight = 0
  resize()
})

document.addEventListener('visibilitychange', () => {
  accumulator = 0
  if (document.hidden) audio.suspend()
  else {
    audio.resume()
    restoreView()
    if (storage.behind()) storageTrouble('stale')
  }
  if (document.hidden && !claiming && !modalKind && !panelOpen && screen !== 'menu') showPause(true)
  if (!document.hidden) void checkForUpdate()
})

function restoreView() {
  canvasWidth = canvasHeight = 0
  scheduleResize()
}
window.addEventListener('pageshow', restoreView)
window.addEventListener('orientationchange', restoreView)
window.addEventListener('resize', scheduleResize)
window.visualViewport?.addEventListener('resize', scheduleResize)

// Mobile browsers can still zoom the page (a double tap, or focus on a field). The
// HUD must fill the screen, so once nothing is being edited, snap back to 1x.
const viewportMeta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
let unzooming = false
function unzoom() {
  const view = window.visualViewport
  if (!view || !viewportMeta || unzooming || (view.scale <= 1.01 && view.offsetLeft < 1 && view.offsetTop < 1)) return
  const active = document.activeElement
  if (
    active instanceof HTMLInputElement ||
    active instanceof HTMLSelectElement ||
    active instanceof HTMLTextAreaElement
  )
    return
  unzooming = true
  const content = viewportMeta.content
  viewportMeta.content = content.replace('initial-scale=1.0', 'initial-scale=1.0, minimum-scale=1.0')
  window.scrollTo(0, 0)
  requestAnimationFrame(() => {
    viewportMeta.content = content
    unzooming = false
  })
}
window.visualViewport?.addEventListener('resize', unzoom)
window.visualViewport?.addEventListener('scroll', unzoom)
document.addEventListener('focusout', () => setTimeout(unzoom, 250))
new ResizeObserver(scheduleResize).observe(game)
applyGraphics()
updateMission()
showBuild(menu)
menuReady()
void checkForUpdate()

type Location = { x: number; y: number }

function direction(p: Location, t: Location) {
  const x = t.x - p.x,
    y = t.y - p.y
  return (
    ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'][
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

function holdHint() {
  return padMenus.active ? 'Hold A' : compactGraphics ? 'Hold Interact' : 'Hold E'
}
const pressHint = () => (padMenus.active ? 'Press A' : compactGraphics ? 'Tap the hand' : 'Press E')
function landTimber(x: number, y: number, dx: number, dy: number, length: number) {
  const hits = sim?.timberImpact(x, y, dx, dy, length)
  if (hits) toast('Timber! · ' + hits + (hits === 1 ? ' hit' : ' hits'))
  audio.impact('fall')
  world.workImpact(x + dx * length, y + dy * length, true, true)
  if (settings.shake) shake = hits ? 0.29 : 0.21
}
/** Whatever breaks on a map lands on the ground, and Liv picks it up as she goes. */
function spillGoods(kind: Resource, amount: number, x: number, y: number, dx: number, dy: number) {
  sim?.spill(kind, amount, x, y, dx, dy)
  if (kind === 'essence' && sim?.route && sim.phase === 2) shardFound = true
}
let shardFound = false
function feltBlow(n: FieldNode, how: 'shaken' | 'broken') {
  const tree = n.kind === 'wood'
  world.workImpact(n.x, n.y, tree)
  if (how === 'shaken') return
  if (!tree) world.workImpact(n.x, n.y, false, true)
  audio.impact(tree ? 'wood' : 'stone')
}
/** The first shard of the middle sector holds a memory. It is told when the step is over. */
function tellShard() {
  shardFound = false
  if (!sim?.route || sim.sounding || progression.state.memories.includes(chapterKey(sim.stage, 'shard'))) return
  const { stage } = sim
  trackEcho = false
  audio.reward()
  playScene(chapterKey(stage, 'shard'), () => {
    closeModal()
    rewardScreen('A note for the Anchor', [
      { key: 'fragments', label: 'Memory ' + stage + ' of 4', amount: 1, rarity: 'Legendary' },
    ])
  })
}
/** Neither the prompt nor the touch control reveals what is inside. */
const lidTag = document.createElement('div')
lidTag.id = 'lid-tag'
lidTag.hidden = true
lidTag.innerHTML = '<b></b><small></small>'
element('hud').append(lidTag)
const lidPoint = new THREE.Vector3()
let named: CombatSim['atHand']
function nameLid(lid: CombatSim['atHand']) {
  // Once her hands are on it there is nothing left to say.
  hide(lidTag, !lid || !!lid.taken)
  if (!lid || lid.taken) return
  if (named !== lid) {
    named = lid
    lidTag.children[0]!.textContent = 'source' in lid ? 'Sealed chest' : 'Sealed cache'
    lidTag.style.setProperty('--lid', rarityColors.Common)
  }
  const hint = pressHint() + ' to open'
  if (lidTag.children[1]!.textContent !== hint) lidTag.children[1]!.textContent = hint
}
/** Once a picture, after the camera has moved. */
function placeLid() {
  if (lidTag.hidden || !named) return
  lidPoint.set(named.x, 'source' in named ? 1.75 : 1.25, named.y).project(camera)
  const x = Math.round(((lidPoint.x + 1) / 2) * innerWidth),
    y = Math.round(((1 - lidPoint.y) / 2) * innerHeight)
  lidTag.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`
}
function updateRescue(active: CombatSim, p: Location, dt: number) {
  // At home the same signal belongs to a person. Never open a story over
  // a held construction input or interrupt a trip across the clearing.
  if (active.perimeter) return false
  const spot = eliasObjective(progression, active, rescuePod)
  if (!spot || !dt) return false
  const dist = Math.hypot(spot.x - p.x, spot.y - p.y)
  const known = progression.state.memories
  if (dist < 5 && !known.includes('elias-call')) {
    trackRescue = true
    playScene('elias-call')
    return true
  }
  if (dist >= 2.4) {
    if (hatchTime > 0) world.hatch(0)
    hatchTime = 0
    return false
  }
  if (!hatchTime) audio.fieldCue('pod-seal')
  hatchTime += dt
  world.hatch(Math.min(1, hatchTime / 1.5))
  if (hatchTime < 1.5) {
    element('work').hidden = false
    changeText('work-title', 'Elias · Opening hatch')
    changeText('work-info', 'Stay close')
    changeText('work-next', '')
    setProgress('work-progress', hatchTime, 1.5)
    return true
  }
  hatchTime = 0
  trackRescue = false
  element('work').hidden = true
  playScene('elias-free', () => {
    closeModal()
    audio.reward()
    toast('Elias rescued · Meet him at the hearth')
  })
  return true
}
function talkToElias() {
  const memories = progression.state.memories
  const scene = eliasScene(memories)
  if (scene) {
    playScene(scene, () => {
      closeModal()
      if (scene === 'elias-repair') {
        audio.reward()
        toast('Elias · +5 max HP on future expeditions')
      } else if (eliasScene(progression.state.memories) === 'elias-repair') talkToElias()
      else toast('Find the Echo Shard in the Glass Desert')
    })
    return
  }
  const repaired = memories.includes('elias-repair')
  const note = repaired
    ? 'I ran the signal through the lining again. Feel the pulse at your wrist? Your suit is ready. You’ll have five extra health when you leave.'
    : 'I hear it best when the fire dies down. Next time you reach the Glass Desert, follow the purple echo in the second sector. Break the shard and bring its signal back to me.'
  showModal('story', panelArt(scenes['elias-home'].picture) +
    `<article><div class="scene-name"><div class="talker elias"></div><div><span class="kicker">HEARTH · FIELD ENGINEER</span>
      <h2 id="modal-heading">Elias</h2></div></div><p>${note}</p><div class="modal-actions">
      <button class="primary" data-action="signal-replay">Replay signal</button>
      <button class="secondary" data-action="close">Leave</button></div></article>`)
}

function talkToSera(p: Location) {
  const errand = campGoal(progression, field, p, trackedBuilding, campErrand?.node)
  const { hero, buildings } = progression.state
  const study = buildings.home === BUILDINGS.home.phases.length
  const points = hero.skillPoints
  const mark = errand.node || errand.trader || errand.elias || errand.chapter === 'NEXT EXPEDITION'
  const lesson = seraLesson(progression.state, lastRingHit)
  const note = lastRingHit
    ? fieldAdvice(lastRingHit, lesson)
    : !study
    ? buildings.hearth < BUILDINGS.hearth.phases.length
      ? 'I saved the dry wood under my coat. Let’s get a fire going. I’ll mark exactly what we need next.'
      : 'Your cup is by the fire. Once the Cabin is up, come across the bridge. We can work on your skills there.'
    : points
      ? `I kept the lamp lit. Bring your cup over here. You have ${points} skill point${points === 1 ? '' : 's'} to spend.`
      : 'Two cups, same as always. I marked the next job in your notebook while you were out.'
  showModal('story', panelArt(scenes[study ? 'home' : 'hearth'].picture) +
    `<article><div class="scene-name"><div class="talker sera"></div><div><span class="kicker">${study ? 'THE STUDY' : 'FIRE PIT'} · CAMP PLAN</span>
      <h2 id="modal-heading">Sera</h2></div></div><p>${note}</p>
      ${lesson ? `<section class="sera-skill"><span>${lootIcon(lesson)}</span><div><strong>${SKILLS[lesson].label} · ${SKILLS[lesson].cost} SP</strong>
        <small>${SKILLS[lesson].desc}</small></div></section>` : ''}
      <p><strong>${planLabel(errand)}</strong></p><div class="modal-actions">
      ${study ? '<button class="primary" data-action="study-skills">' + (lesson ? 'View skill' : 'Skill Tree') + '</button>' : ''}
      ${mark ? '<button class="' + (study ? 'secondary' : 'primary') + '" data-action="study-plan">Show me</button>' : ''}
      <button class="secondary" data-action="close">Later</button></div></article>`)
}

function updateField(p: Location, dt: number, interact: boolean) {
  field.update(dt)
  if (shardFound && sim?.status === 'active' && !panelOpen) tellShard()
  if (!modalKind && sim && updateRescue(sim, p, dt)) return true
  // The door is still the next quest during the duel, but it cannot be
  // used yet. Never prompt Liv to stand still under an incoming strike.
  const duelling = !sim?.onBoard && !!(sim?.guardian?.foe || sim?.bossSpawned)
  const aim = duelling ? undefined : sim?.objectives.find(
    (o) => !o.complete && (!sim?.route || o === sim.activeObjective) && Math.hypot(o.x - p.x, o.y - p.y) < 1.75,
  )
  const tree = field.camp && sim?.inCamp && atWeave(p) && progression.buildInfo('home').completed
  const person = field.camp ? conversationSpot(p, progression.state) : undefined
  const sera = person === SERA_FIRE || person === SERA_DESK
  const elias = person === ELIAS_FIRE
  const guest = person === CREW_SPOT ? onWatch(progression.state.campaign) : undefined
  const departing = field.camp && sim?.inCamp && atDeparture(p)
  const isTrader = person === TRADE_POST || person === INEZ_STALL
  const machine = field.camp && progression.state.hero.level >= artifactGate && progression.buildInfo('hearth').completed && !isTrader && Math.hypot(p.x - RELIQUARY_SPOT.x, p.y - RELIQUARY_SPOT.y) < 1.35
  const lid = !field.camp && !aim && sim?.status === 'active' ? sim.atHand : undefined
  const n = tree || person || departing || aim || machine || lid || sim?.onBoard ? undefined : field.nearest(p)
  // One hold belongs to one site. Crossing into a different work ring
  // must not spend that house's materials or enter it by accident.
  if (interact && working && workTarget && !isResource(workTarget) && workTarget !== n) needRelease = true
  workTarget = n
  working = false
  if (!interact) needRelease = false
  useHeld = interact && !needRelease
  const site = n && !isResource(n) ? (n.kind as Building) : undefined
  const built = site && progression.buildInfo(site).completed
  if (person && interact && !needRelease) {
    needRelease = true
    if (surveyBook.focus?.anchor === person && !endVisit()) surveyBook.clear()
    if (guest !== undefined) {
      if (progression.buildInfo('home').completed) visit('home', undefined, guest)
      else {
        showTheWay('home')
        toast(crewNames[guest] + ' · Finish the Cabin to study together')
      }
    } else if (elias) talkToElias()
    else if (sera) talkToSera(p)
    else if (progression.state.memories.includes('trader')) trader()
    else playScene('trader', trader)
    return true
  }
  if (tree && interact && !needRelease) {
    needRelease = true
    if (progression.buildInfo('home').completed) {
      visit('home')
      trackingTree = false
      hideout.openSkills()
    } else {
      showTheWay('home')
      toast('Finish the Cabin to open the study')
    }
    return true
  }
  if (departing && interact && !needRelease) {
    needRelease = true
    titleRunSelector()
    return true
  }
  if (machine && interact && !needRelease) {
    needRelease = true
    reliquary()
    return true
  }
  let ready = !!tree || !!person || !!departing || machine || !!built || !!lid || (!!n && field.canWork(n, progression))
  if (interact && !needRelease && n && ready) {
    if (site && built) {
      visit(site)
      return true
    }
    const before = Math.floor(n.progress)
    const phase = site && progression.state.buildings[site]
    try {
      working = field.work(n, p, dt, progression)
      if (!working && site) needRelease = true
    } catch {
      needRelease = true
      toast('The storage is full. Free up space to save.')
      return true
    }
    const advanced = site && progression.state.buildings[site] !== phase
    if (working && site && !advanced) world.prepareBuilding(site)
    if (working && (advanced || Math.floor(n.progress) > before)) {
      const tree = n.kind === 'wood'
      audio.impact(tree ? 'wood' : site ? 'build' : 'stone', advanced ? progression.state.buildings[site!] / BUILDINGS[site!].phases.length : 0)
      world.workImpact(n.x, n.y, tree)
      if (settings.shake) shake = 0.068
      if (site && advanced) {
        const info = progression.buildInfo(site)
        if (info.completed) {
          refreshCamp()
          admire(site, () => {
            // The door opens by itself the first time, so nobody stands before a new house wondering.
            const built = () =>
              rewardScreen(
                BUILDINGS[site].label + ' built',
                buildingRewards(site),
                () => {
                  if (sim?.inCamp && !panelOpen) visit(site)
                },
                { kind: 'built', site },
              )
            if (!progression.state.memories.includes(site))
              playScene(site, () => {
                closeModal()
                built()
              })
            else built()
          })
        } else {
          // A paid phase is durable. Let the next one start on the very next
          // tick, unless stock or a prerequisite has run out.
          if (site === 'hatchery') refreshCamp()
          else refreshBuildings()
          ready = field.canWork(n, progression)
          if (!ready) needRelease = true
        }
      } else if (n.cooldown > 0 && isResource(n)) {
        if (field.camp) fieldAward(n.kind, deposits[n.kind].amount)
        needRelease = true
      }
    }
  }
  if (!sim?.sounding && aim?.kind === 'ore') {
    const hit = aim.progress % 24 === 23
    if (hit) {
      world.workImpact(aim.x, aim.y, false)
      audio.impact('stone')
    }
  }
  const execute = sim?.canExecute
  document.body.classList.toggle('special-locked', !!sim && !sim.canSpecial && !execute)
  const actionLabel = execute ? 'Mercy cut' : sim ? SPECIALS[sim.currentWeapon][Math.max(0, sim.specialTier - 1)] : ''
  featDock.update(
    screen === 'run' ? sim : undefined,
    screen === 'camp' && sim?.inCamp ? actors.pets.caller : undefined,
    campCall.held / 0.58,
  )
  const fighting = !!sim && !sim.inCamp
  controller.updateHud({
    near: ready,
    lid: lid && !lid.taken ? rarityColors.Common : undefined,
    weapon: fighting ? sim!.currentWeapon : 'none',
    tier: execute ? 3 : (sim?.specialTier ?? 0),
    swap: (sim?.loadout.length ?? 0) > 1,
    special: actionLabel,
    guard: sim?.canBlock ?? false,
    dash: sim?.canDash ?? false,
    dashReady: (sim?.dashReady ?? 0) >= 1,
    flight: sim?.dragon ? sim.flightAge >= 0 ? 'AIR' : sim.wingReady ? 'FLY' : sim.wingSeconds + 's' : undefined,
    reload: fighting && sim!.currentWeapon !== 'katana',
    reloadReady: fighting && (sim!.canReload || sim!.canTimeReload),
  })
  if (sim) {
    changeText(
      'special-label',
      execute
        ? 'FINISH · Special / F'
        : sim.canSpecial
          ? actionLabel + '  ' + Math.floor(sim.charge) + '/12'
          : 'SPECIAL · PROFILE LV 3',
    )
    const charge = Math.floor((sim.charge / 12) * 100) + '%'
    const chargeBar = element('charge-bar')
    if (chargeBar.dataset.charge !== charge) {
      chargeBar.dataset.charge = charge
      chargeBar.style.setProperty('--charge', charge)
    }
    const tier = String(execute ? 3 : sim.specialTier)
    if (element('charge-hud').dataset.tier !== tier) element('charge-hud').dataset.tier = tier
  }
  const bag = progression.state.resources
  const key = Object.values(bag).join(':') + ':' + progression.state.coins
  if (lastStock !== key) {
    lastStock = key
    element('field-stock').innerHTML =
      '<span class="stock-bag">' +
      lootIcon('bag') +
      '</span>' +
      (Object.keys(deposits) as Resource[])
        .filter((k) => k !== 'goldOre' || bag.goldOre > 0)
        .map(
          (k) =>
            '<span data-stock="' + k + '" title="' + deposits[k].name + '">' + lootIcon(k) + ' ' + bag[k] + '</span>',
        )
        .join('') +
      '<span class="wallet" title="Gold Coins">' +
      lootIcon('coins') +
      ' ' +
      progression.state.coins +
      '</span>'
  }
  // A trial stone says what it asks before she has stood there long enough to accept.
  const run = screen === 'run' && !sim?.trial && !sim?.sounding?.choiceTitle && !duelling ? sim : undefined
  const altar = run?.altars.find(
    (a) =>
      a.phase === run.phase && a.state === 'waiting' && run.tick >= a.readyAt && Math.hypot(a.x - p.x, a.y - p.y) < 2.6,
  )
  // Mobile notifications can replace the objective title. Keep both
  // directions on the existing work card while crossing between seals.
  // This is a label, never an extension of the interaction radius.
  const label = !duelling && sim?.sounding?.choiceTitle ? sim.activeObjective : aim
  hide(element('work'), (duelling && !working) || (!tree && !person && !departing && !n && !label && !machine && !altar))
  nameLid(altar ? undefined : lid)
  element('work').classList.toggle('blocked', !ready && !label && !altar)
  const bar = element<HTMLProgressElement>('work-progress')
  hide(bar, true)
  let next = ''
  if (altar) {
    const rule = TRIALS[altar.trial]
    changeText('work-title', 'Trial · ' + rule.name)
    changeText('work-info', rule.line)
    hide(bar, false)
    setProgress('work-progress', altar.worked, ALTAR.accept)
  } else if (tree) {
    const complete = progression.state.buildings.home === BUILDINGS.home.phases.length
    changeText('work-title', complete ? 'Sera’s study · Skill Tree' : 'Study · Skill Tree')
    changeText('work-info', pressHint() + (complete ? ' · Skills' : ' · Track Cabin construction'))
    if (complete) next = 'To the right · Talk to Sera'
  } else if (sera) {
    changeText('work-title', person === SERA_FIRE ? 'Sera · Fire pit' : 'Sera · Study')
    changeText('work-info', pressHint() + ' · Talk and plan')
  } else if (guest !== undefined) {
    changeText('work-title', crewNames[guest] + ' · Jetty')
    changeText('work-info', pressHint() + (progression.buildInfo('home').completed
      ? ' · ' + keepsakes[guest][0] + ' lesson' : ' · Track Cabin construction'))
  } else if (elias) {
    const signal = eliasScene(progression.state.memories)
    changeText('work-title', 'Elias · Field engineer')
    changeText('work-info', pressHint() + (signal === 'elias-repair' ? ' · Reinforce suit' : signal ? ' · Hear signal' : ' · Talk'))
  } else if (departing) {
    changeText('work-title', 'Expedition')
    changeText('work-info', holdHint() + ' · Choose destination')
  } else if (isTrader) {
    changeText('work-title', person === INEZ_STALL ? 'Inez · Trading Post' :
      inezSpot(progression.state) === INEZ_STALL ? 'Inez’s caravan' : 'Inez · Traveling Trader')
    changeText('work-info', pressHint() + ' · Trade')
  } else if (machine) {
    const { tokens } = progression.state.coffer
    changeText('work-title', 'Artifact Machine')
    changeText(
      'work-info',
      holdHint() + (tokens ? ' · ' + tokens + (tokens === 1 ? ' token' : ' tokens') : ' · Artifacts'),
    )
  } else if (n) {
    if (isResource(n)) {
      const d = deposits[n.kind]
      changeText('work-title', (n.fallAge === undefined ? d.label : 'Fallen pine') + ' · +' + d.amount + ' ' + d.name)
      changeText(
        'work-info',
        holdHint() + ' · ' + (n.kind === 'wood' ? 'Axe' : 'Mine') + ' · ' + Math.floor(n.progress) + '/' + n.hits,
      )
    } else if (site) {
      const info = progression.buildInfo(site)
      if (info.completed) {
        campErrand ??= campGoal(progression, field, p, trackedBuilding)
        const pin = surveyBook.focus?.anchor ?? goalPoint
        changeText('work-title', guided && pin && pin !== n ? 'Nearby · ' + info.label : houseLine(campErrand, n))
        changeText('work-info', guided && pin && pin !== n ? pressHint() + ' · Open' : holdHint() + ' · ' + info.label)
        // On a phone this box covers the objective, so it carries the next errand as well.
        if (guided && pin && pin !== n) next = 'Next · ' + (surveyBook.focus?.label ?? (trackingTree ? 'Skill Tree' : campErrand.title))
      } else {
        const cost = costText(n, progression)
        changeText('work-title', info.label + ' · ' + info.next)
        changeText('work-info', ready ? holdHint() + (cost ? ' · ' + cost : '') : cost)
      }
    }
    // The local work bar and the ring above Liv measure the whole house.
    // Deposits still count each blow on this resource only.
    const laid = site ? progression.state.buildings[site] : 0
    if (!built && (laid || n.progress > 0)) {
      bar.hidden = false
      const phases = site ? BUILDINGS[site].phases.length : 1
      setProgress('work-progress', laid * n.hits + n.progress, phases * n.hits)
    }
  } else if (label) {
    const aim = label
    const relay = aim.id === 'door1' && sim?.preparationBlocked
    const waiting = aim.id === 'door1' && sim?.guardian && !sim.ringBodyReady
    changeText('work-title', relay ? 'Return relay' : sim?.sounding?.title(aim) ?? aim.label)
    changeText('work-info', relay && sim?.sealRemaining(aim) ? 'Defeat ' + (sim.passageGoal(aim) - sim.kills) + ' more to recall'
      : relay ? 'Step out 5 m and back to recall' : sim?.sealRemaining(aim) ? 'Sealed · defeat more enemies'
      : waiting ? 'Loading Ringbreaker…' : sim?.sounding?.instruction(aim, sim.tick) ?? 'Stay in the ring · hands free')
    bar.hidden = false
    if (relay && sim) {
      const goal = sim.passageGoal(aim)
      setProgress('work-progress', sim.sealRemaining(aim) ? Math.min(sim.kills, goal) : goal, goal)
    } else setProgress('work-progress', aim.progress, aim.target)
  }
  // Keep the action of an unrelated doorstep separate from the pinned build.
  element('work').classList.toggle('at-project', !!n && campErrand?.node === n && !!campErrand.project)
  if (trackedBuilding && campErrand && site !== (campErrand.project ?? trackedBuilding) && !surveyBook.focus)
    next = 'Next · ' + planLabel(campErrand)
  changeText('work-next', next)
  return !!tree || !!person || !!departing || !!n || machine || !!aim
}

function fieldAward(k: Resource, amount: number) {
  gatherFlight(hud, k, deposits[k].name, amount)
  audio.reward()
  if (sim?.perimeter) haul[k] = (haul[k] ?? 0) + amount
}
let haul: Partial<Record<Resource, number>> = {}
let campErrand: ReturnType<typeof campGoal> | undefined
let costStamp = ''
function showProject(project: Building, node: FieldNode, p: Location, near: boolean) {
  const spec = BUILDINGS[project]
  const phase = progression.state.buildings[project]
  const step = spec.phases[phase]
  const gather = isResource(node)
  const label = gather ? 'Get ' + deposits[node.kind].name : 'Build ring'
  const parent = trackedBuilding && trackedBuilding !== project ? BUILDINGS[trackedBuilding].label : ''
  element('quest-panel').toggleAttribute('data-prerequisite', !!parent)
  changeText('objective-kind', parent ? 'For ' + parent : trackedBuilding ? 'TRACKED BUILD' : 'CAMP BUILD')
  changeText('objective', spec.label + ' · ' + label)
  changeText('build-range', near ? 'Here' : Math.max(1, campBearing.range(p, node)) + ' m')
  const hint = near ? holdHint() + ' · ' : (phase + 1) + '/' + spec.phases.length + ' · '
  changeText('objective-guide', hint + (near && gather ? (node.fallAge === undefined ? deposits[node.kind].label : 'Split logs') : step.label))
  // Only rebuild the SVGs when this recipe or its ingredients change.
  const stock = progression.state.resources
  const info = progression.buildInfo(project)
  const keys = Object.keys(step.cost) as Resource[]
  const stamp = project + phase + ':' + keys.map(k => stock[k] + '/' + info.aid[k]).join(':')
  if (stamp === costStamp) return
  costStamp = stamp
  element('build-cost').innerHTML = keys.map(k => {
    const need = step.cost[k]!
    if (info.aid[k]) return '<span class="ready">' + lootIcon(k) + stock[k] + '+' + info.aid[k] + ' crew</span>'
    return '<span class="' + (stock[k] < need ? 'short' : 'ready') + '" aria-label="' + deposits[k].name +
      ' ' + stock[k] + ' of ' + need + '">' + lootIcon(k) + stock[k] + '/' + need + '</span>'
  }).join(' + ') + (keys.length ? ' → ' : '') + '<span>' + lootIcon(project) + 'Build</span>'
}

function guideHome(p: Location) {
  const previous = campErrand
  campErrand = undefined
  const panel = element('quest-panel')
  if (surveyBook.focus || trackingTree || !guided) panel.removeAttribute('data-project')
  const toggle = element('compass-toggle')
  if (trackedSupply?.cooldown) trackedSupply = undefined
  if (trackedBuilding && progression.buildInfo(trackedBuilding).completed) trackedBuilding = undefined
  const tracking = trackingTree || trackedBuilding || trackedSupply || surveyBook.tracking
  hide(toggle, !tracking && !sim?.inCamp)
  changeText('compass-toggle', surveyBook.visiting ? 'End visit' : tracking ? 'Stop tracking' : guided ? 'Hide arrow' : 'Show arrow')
  if (surveyBook.focus) {
    if (surveyBook.visiting) campErrand = previous
    element('leave-camp').classList.remove('quest-deploy')
    return
  }
  if (trackingTree) {
    goalPoint = SKILL_SPOT
    element('leave-camp').classList.remove('quest-deploy')
    changeText('objective-kind', 'MEMORY WEAVE')
    changeText('objective', 'Skill Tree · Study across the bridge')
    changeText('objective-guide', atWeave(p) ? pressHint() + ' · Skills' : campHint(p, SKILL_SPOT))
    return
  }
  if (!guided) {
    goalPoint = undefined
    element('leave-camp').classList.remove('quest-deploy')
    changeText('objective-kind', 'FREE EXPLORATION')
    changeText('objective', sim?.inCamp ? 'Choose your expedition' : 'Gather supplies in the woods')
    changeText(
      'objective-guide',
      sim?.inCamp ? 'Hold Interact near a building.' : direction(p, { x: 0, y: 0 }) + ' to the hearth',
    )
    return
  }
  const goal: ReturnType<typeof campGoal> =
    trackedSupply && isResource(trackedSupply)
      ? { chapter: 'SUPPLY RUN · TRACKED', title: 'Gather ' + deposits[trackedSupply.kind].name, node: trackedSupply }
      : campGoal(progression, field, p, trackedBuilding, previous?.node)
  campErrand = goal
  element('leave-camp').classList.toggle('quest-deploy', goal.chapter === 'NEXT EXPEDITION')
  goalPoint = goal.chapter === 'NEXT EXPEDITION' ? DEPARTURE : goal.trader ? TRADE_POST : goal.elias ? ELIAS_FIRE : goal.node
  const near = goalPoint && atCampGoal(p, goalPoint)
  panel.toggleAttribute('data-project', !!goal.project && !!goal.node)
  if (goal.project && goal.node) {
    showProject(goal.project, goal.node, p, !!near)
    return
  }
  // On phones the chapter is hidden. Keep the chosen house in the visible action.
  changeText('objective-kind', trackedBuilding ? 'TRACKED BUILD' : goal.chapter)
  changeText('objective', goal.title)
  changeText(
    'objective-guide',
    goal.node?.cooldown && goal.node.cooldown > 1
      ? 'Back in ' + Math.ceil(goal.node.cooldown) + ' s'
      : near
        ? goal.elias ? pressHint() + ' · Talk' : holdHint() + (goal.claim ? ' · Quests' : ' at the goal')
        : goalPoint
          ? campHint(p, goalPoint)
          : '',
  )
}
// The position of a survey pin is copied every map refresh. Its anchor
// survives the refresh and is the same object as the interaction target.
function atCampGoal(p: Location, target: Location) {
  if (target === DEPARTURE) return atDeparture(p)
  if (target === SKILL_SPOT) return atWeave(p)
  const d = Math.hypot(target.x - p.x, target.y - p.y)
  if (target === TRADE_POST || target === INEZ_STALL || target === CREW_SPOT || target === ELIAS_FIRE || target === SERA_FIRE || target === SERA_DESK)
    return conversationSpot(p, progression.state) === target
  if (target === RELIQUARY_SPOT) return d < 1.35
  if ('kind' in target) return d < 2.05 && field.nearest(p) === target &&
    !atWeave(p) && !conversationSpot(p, progression.state) && !atDeparture(p) &&
    !(progression.state.hero.level >= artifactGate && Math.hypot(RELIQUARY_SPOT.x - p.x, RELIQUARY_SPOT.y - p.y) < 1.35)
  return d < 1.6
}
function campHint(p: Location, target: Location) {
  if (atCampGoal(p, target)) return pressHint() + ' · Here'
  const first = campBearing.route(p, target)[0]
  const next = compassNames[Math.round((Math.atan2(first.x - p.x, p.y - first.y) * 4) / Math.PI + 8) % 8]
  return next + ' · ' + Math.max(1, campBearing.range(p, target)) + ' m'
}
function pointToGoal(p: Location, seconds: number) {
  placeLid()
  const marker = element('guide-arrow')
  const inVillage = screen === 'camp' && sim?.perimeter
  const t = (inVillage ? surveyBook.focus?.anchor : screen === 'run' ? surveyBook.focus : undefined) ?? goalPoint
  const distance = t ? Math.hypot(t.x - p.x, t.y - p.y) : 0
  const reached = t && inVillage ? atCampGoal(p, t)
    : distance < 1.65 || ((sim?.sounding?.steppingOut || sim?.sounding?.choiceTitle) && t === sim.activeObjective)
      || (!!sim?.sounding && !!t && 'kind' in t && t.kind === 'boss' && distance < 4.2)
  const hidden =
    !t || !!sim?.guardian?.cinematic || (t === sim?.guardian?.foe && distance < 10) || reached || !!modalKind || claiming || panelOpen
  if (marker.hidden !== hidden) marker.hidden = hidden
  // Passing a different doorstep must not hide the destination or distance on phones.
  element('quest-panel').toggleAttribute('data-guiding', !!inVillage && !!t && !reached)
  if (!inVillage || !t) campBearing.clear()
  if (hidden || !t) return
  const next = sim?.inEnclosures ? tepeApproach(p, t) : t
  const angle = inVillage ? campBearing.steer(p, t, seconds, calmMotion.matches)
    : Math.atan2(next.x - p.x, (p.y - next.y) * 0.87)
  projected.set(p.x, 0.82, p.y).project(camera)
  const radius = Math.min(84, canvasHeight * 0.128, canvasWidth * 0.2)
  const x = ((1 + projected.x) * canvasWidth) / 2 + Math.sin(angle) * radius
  const y = ((1 - projected.y) * canvasHeight) / 2 - Math.cos(angle) * radius
  // Moved by the compositor alone: a new `left` in every frame lays the page out in every frame.
  place(marker, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${angle.toFixed(3)}rad)`)
}
const placed = new WeakMap<HTMLElement, string>()
/** Write a transform only when it is a new one. */
function place(node: HTMLElement, transform: string) {
  if (placed.get(node) === transform) return
  placed.set(node, transform)
  node.style.transform = transform
}
const dashDial = newDial(),
  loadDial = newDial()
/** The rings around the sticks: the wait for the next dash on the left, the magazine and its reload on the right. */
function tellSticks(dt: number) {
  const fight = sim ?? pursuit
  dashDial.share = fight?.canDash === false ? 0 : (fight?.dashReady ?? 1)
  dashDial.left = fight?.player.dashCooldown ?? 0
  dashDial.state = fight?.canDash === false ? 'off' : 'on'
  const d = loadDial
  d.left = d.to = 0
  d.share = 1
  d.state = 'on'
  if (sim && !sim.inCamp && sim.currentWeapon !== 'katana') {
    const { reloadTimer, magazine, maxMagazine } = sim.player
    const phase = sim.reloadPhase
    d.marks = maxMagazine > 1 && maxMagazine <= 40 ? maxMagazine : 24
    if (reloadTimer > 0 && phase !== 'primed' && phase !== 'idle') {
      d.share = sim.reloadProgress
      d.left = reloadTimer
      d.state = phase
      d.from = lockStart
      d.to = sim.lockLimit
    } else {
      d.share = magazine / (maxMagazine || 1)
      if (d.share <= 0.25) d.state = 'low'
    }
  } else d.marks = 24
  controller.present(dt, dashDial, loadDial)
}
// A small bar above Liv. Holding Use fills it as the work progresses; holding Block shows the guard left.
function holdMeter(p: Location) {
  const meter = element('hold-meter')
  const player = (sim ?? pursuit)?.player
  // Sample on every rendered frame. The slower objective HUD can miss short
  // reload windows, particularly with both Quick Hands and Tempo equipped.
  if (sim) {
    const phase = sim.reloadPhase
    const panel = reloadButton.parentElement!
    if (panel.dataset.chamber !== phase) {
      panel.dataset.chamber = phase
      reloadButton.setAttribute('aria-label', sim.canTimeReload ? 'Time reload in the gold band' : 'Reload weapon')
    }
    const blocked = !sim.canReload && !sim.canTimeReload
    if (reloadButton.disabled !== blocked) reloadButton.disabled = blocked
  }
  let fill = -1,
    kind = 'use'
  if (player?.blocking) {
    fill = player.guard / Math.max(1, player.maxGuard)
    kind = 'guard'
  } else if (useHeld && !element('work').hidden) {
    const bar = element<HTMLProgressElement>('work-progress')
    if (!bar.hidden && bar.max > 0 && bar.value > 0) fill = bar.value / bar.max
  } else if (sim && sim.player.reloadTimer > 0) {
    fill = sim.reloadProgress
    kind = 'chamber'
    const phase = sim.reloadPhase
    if (meter.dataset.phase !== phase || meter.dataset.kind !== kind) {
      meter.dataset.phase = phase
      meter.style.setProperty('--early', lockStart * 100 + '%')
      meter.style.setProperty('--late', sim.lockLimit * 100 + '%')
      meter.querySelector('b')!.textContent =
        phase === 'gold'
          ? compactGraphics && !sim.oneHand
            ? 'RELEASE!'
            : 'TAP / R'
          : phase === 'lock'
            ? 'PERFECT'
            : phase === 'miss'
              ? '+0.15 s'
              : phase === 'late'
                ? 'LATE'
                : compactGraphics && !sim.oneHand
                  ? 'LIFT IN GOLD'
                  : 'TAP IN GOLD'
    }
  }
  useHeld = false
  const on = fill >= 0 && !modalKind && !panelOpen
  meter.classList.toggle('is-on', on)
  if (!on) return
  if (meter.dataset.kind !== kind) {
    meter.dataset.kind = kind
    if (kind !== 'chamber') meter.querySelector('b')!.textContent = kind === 'guard' ? 'GUARD' : ''
  }
  meter.toggleAttribute('data-low', kind === 'guard' && fill < 0.3)
  const share = Math.min(1, fill).toFixed(3)
  if (meter.dataset.fill !== share) {
    meter.dataset.fill = share
    meter.style.setProperty('--fill', share)
  }
  projected.set(p.x, 2.25, p.y).project(camera)
  const spot =
    (((1 + projected.x) * canvasWidth) / 2).toFixed(1) +
    'px ' +
    (((1 - projected.y) * canvasHeight) / 2).toFixed(1) +
    'px'
  // `translate` leaves `transform` free for the pop when it appears.
  if (meter.style.translate !== spot) meter.style.translate = spot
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
    if (!sim.sounding && vein && !vein.complete && vein.progress > 0 && Math.hypot(p.x - vein.x, p.y - vein.y) < 1.75 && miningVein)
      actors.work('pick', Math.atan2(vein.x - p.x, vein.y - p.y), vein.progress / 24)
  }
}

let narratedIntroGoal = -1
function exploreIntro(delta: number, now: number) {
  if (modalKind) narratedIntroGoal = -1
  else if (introStep !== narratedIntroGoal) {
    narratedIntroGoal = introStep
    narrateIntroGoal()
  }
  const cmd = controller.sample(),
    p = introPosition,
    step = introSteps[introStep]
  const target = TRAIL[step.target],
    chase = step.target === 'capsule'
  if (activation > 0) {
    if (modalKind) return
    activation = Math.max(0, activation - delta)
    actors.explore(p.x, p.y, now / 1000, 0, 0, true)
    element('work').hidden = true
    goalPoint = undefined
    view.set(p.x, 0, p.y)
    if (activation === 0)
      playScene('stone', () => {
        introStep++
        pursuit = new CombatSim({
          pursuit: true, seed: 91, moveSpeed: 7.2,
          creatureReady: (breed, exact) => exact ? actors.creatures.ready(breed) : actors.creatures.welcome(breed),
        })
        pursuit.player.x = p.x
        pursuit.player.y = p.y
        accumulator = 0
        closeModal()
      })
    return
  }
  if (chase && pursuit) {
    if (!modalKind && !claiming) {
      accumulator += delta
      const hero = pursuit.player
      if (!cmd.attack && !cmd.block && Math.hypot(cmd.moveX, cmd.moveY) > 0.1) {
        cmd.aimX = cmd.moveX
        cmd.aimY = cmd.moveY
      }
      if (chaseBetween?.of !== pursuit) chaseBetween = new Between(pursuit)
      chaseBetween.restore()
      while (accumulator >= 1 / 60) {
        chaseBetween.remember()
        pursuit.step(cmd)
        hero.x = THREE.MathUtils.clamp(hero.x, -11, 11)
        hero.y = THREE.MathUtils.clamp(hero.y, -7, 47)
        actors.consume(pursuit)
        audio.play(pursuit.events)
        for (const event of pursuit.events) turf.feel(event)
        if (settings.shake && pursuit.events.some((e) => e.type === 'kill' || e.type === 'hurt')) shake = 0.16
        accumulator -= 1 / 60
      }
      chaseBetween.show(accumulator * 60)
      actors.real = chaseBetween.hero
      p.x = hero.x
      p.y = hero.y
      world.contact(p.x, p.y, Math.hypot(cmd.moveX, cmd.moveY))
    }
    actors.sync(pursuit, modalKind ? 0 : delta)
    chaseBetween?.restore()
  } else if (!modalKind && !claiming) {
    const moving = Math.hypot(cmd.moveX, cmd.moveY) > 0.01
    introSpeed = THREE.MathUtils.damp(introSpeed, moving ? HERO.speed : 0, 12, delta)
    p.x = THREE.MathUtils.clamp(p.x + cmd.moveX * delta * introSpeed, -11, 11)
    p.y = THREE.MathUtils.clamp(p.y + cmd.moveY * delta * introSpeed, -7, 47)
    world.contact(p.x, p.y, moving ? 1 : 0)
  }
  goalPoint = target
  const near = Math.hypot(target.x - p.x, target.y - p.y) < 2
  changeText('objective-kind', 'PROLOGUE · 0' + (introStep + 1) + ' / 04')
  changeText('objective', step.goal)
  // Until Liv has taken her first steps, say which control walks.
  const waiting = introStep === 0 && Math.hypot(p.x + 1.3, p.y - TRAIL.capsule.y) < 0.8
  changeText(
    'objective-guide',
    near
      ? holdHint() + ' · ' + step.use
      : waiting
        ? padMenus.active || compactGraphics
          ? 'Push the left stick to walk'
          : 'Walk with W A S D'
        : direction(p, target) + '  · Follow the arrow',
  )
  changeText('clock', (introStep + 1) + ' / ' + introSteps.length)
  changeText('phase', step.zone)
  changeText('weapon-label', introStep >= 2 ? 'KATANA' : 'UNARMED')
  if (introStep >= 2) {
    changeText('ammo', chase && pursuit?.bladeIndex ? pursuit.bladeIndex + ' / ' + pursuit.swordLength : '∞')
    changeText('weapon-detail', chase && pursuit ? pursuit.bladeLabel : '3 CUTS')
  }
  controller.updateHud({
    near,
    weapon: chase ? 'katana' : 'none',
    tier: pursuit?.specialTier ?? 0,
    swap: false,
    special: '',
    guard: pursuit?.canBlock ?? false,
    dash: pursuit?.canDash ?? false,
    dashReady: (pursuit?.dashReady ?? 0) >= 1,
    reload: false,
    reloadReady: false,
  })
  element('work').hidden = !near
  if (near) {
    changeText('work-title', step.use)
    changeText('work-info', holdHint())
    element('work-progress').hidden = false
    setProgress('work-progress', introUse, 0.42)
  }
  if (!cmd.interact) needRelease = false
  introUse = !modalKind && near && cmd.interact && !needRelease ? introUse + delta : 0
  useHeld = cmd.interact && !needRelease
  element('pursuit').hidden = !chase || !!modalKind
  if (introUse >= 0.42) {
    introUse = 0
    needRelease = true
    audio.reward()
    if (step.target === 'blade') {
      const first = progression.findBlade()
      const inspect = () =>
        playScene('blade', () => {
          introStep++
          world.setTrail(introSteps[introStep].target)
          closeModal()
        })
      if (first) {
        const spec = WEAPON_SPECS.katana
        rewardScreen(
          'Katana recovered',
          [
            {
              key: 'katana',
              label: 'Red Knot · Katana',
              rarity: 'Common',
              amount: 1,
              detail:
                'Level 1 · ' +
                Math.round(spec.damage * GEAR.base) +
                ' damage · ' +
                spec.cadence.toFixed(2) +
                ' s average per swing · 2.08 m reach · 3-hit chain',
            },
          ],
          inspect,
        )
      } else inspect()
      return
    }
    if (step.target === 'stone') {
      if (settings.shake) shake = 0.68
      audio.impact('fall')
      world.setTrail('capsule')
      activation = 1.48
      controller.setEnabled(false)
      return
    }
    if (chase) {
      playScene('capsule', () =>
        playScene('flash', () => {
          settings.firstSignal = true
          writePreferences(settings)
          progression.remember(chapterKey(1, 'entry'))
          startRun()
        }),
      )
    } else {
      playScene('radio', () => {
        introStep++
        world.setTrail(introSteps[introStep].target)
        closeModal()
      })
    }
  }
  if (!pursuit)
    actors.explore(p.x, p.y, now / 1000, (cmd.moveX * introSpeed) / 5.6, (cmd.moveY * introSpeed) / 5.6, introStep >= 2)
  view.set(p.x, 0, p.y + (chase ? 1.15 : step.target === 'stone' ? -0.96 : -1.15))
}

function avoidBuildings(p: Location) {
  keepOut(p, (name) => progression.state.buildings[name] || 0, progression.state.hero.level >= artifactGate)
}

let miningVein = false
let shadowSweep = 0
const idle = new Idle()
/** On a phone the camp's panel is the whole page, and nothing of the world is left to see. */
let panelFull = false
new ResizeObserver(([entry]) => {
  const { inlineSize = 0, blockSize = 0 } = entry?.borderBoxSize[0] ?? {}
  panelFull = inlineSize >= innerWidth - 1 && blockSize >= innerHeight - 1
}).observe(camp)
function canRestWorld() {
  return modalKind !== 'sky-nest' && !completedSite && settling === 'no' && !way.left && !showpiece.active
}

function keepBackground(now: number) {
  if (!canRestWorld()) return false
  if (panelOpen) return backdrop.reuse(now, panelFull ? 'full' : 'none')
  return backdrop.reuse(now, claiming ? 'full' : modalKind && !modal.hidden ? 'dialog' : 'none')
}

bindGame(storageTrouble, (index) => {
  if (halted || claiming || modalKind || panelOpen || way.left || arrival.covered || screen === 'menu') return
  if (index === 9) {
    showPause()
    return
  }
  if (index === 8 || index === 12) {
    if (screen !== 'intro') showProfile()
    return
  }
  if (screen === 'camp') {
    if (index === 13 && sim?.inCamp) element('leave-camp').click()
    if (index === 14) element('journey-help').click()
    if (index === 15) element('compass-toggle').click()
  } else if (index === 15 && !element('echo-track').hidden) element('echo-track').click()
})
/**
 * The camera eases after her as if it had been moving all the time since the last picture. Stepping it once a
 * picture lets it fall a little further behind whenever a picture is late, and that shows as a jolt.
 */
function follow(delta: number, rate: number) {
  const ease = rate * delta
  if (ease <= 0) return
  // Somebody was put somewhere else: there is no way there to follow.
  if (viewed.distanceToSquared(view) > 4) viewed.copy(view)
  const left = Math.exp(-ease)
  const lag = (1 - left) / ease
  focus.x = view.x + (focus.x - viewed.x) * left - (view.x - viewed.x) * lag
  focus.y = view.y + (focus.y - viewed.y) * left - (view.y - viewed.y) * lag
  focus.z = view.z + (focus.z - viewed.z) * left - (view.z - viewed.z) * lag
  viewed.copy(view)
}
function frame(now: number): void {
  requestAnimationFrame(frame)
  padMenus.update(now)
  arrival.step(now)
  const frameTime = now - previous
  const delta = pace.step(frameTime)
  // The fight is always itself between two pictures, whatever way the last one ended.
  between?.restore()
  previous = now
  if (
    contextLost ||
    halted ||
    document.hidden ||
    screen === 'menu' ||
    (panelOpen && document.querySelector('.star-map[open]'))
  ) {
    phone?.suspend()
    gauge.rest()
    return
  }
  if (watch) {
    phone?.suspend()
    gauge.rest()
    watch.draw(renderer, delta, calmMotion.matches)
    return
  }
  if (studio) {
    if (studio.atRest) phone?.suspend()
    else if (phone?.sample(frameTime)) applyGraphics()
    renderer.shadowMap.autoUpdate = true
    studio.draw(renderer, camera.aspect, delta)
    gauge.rest()
    return
  }
  if (pendingYard && settling === 'no' && !arrival.covered && modalKind && sim?.perimeter) {
    yard = new PracticeYard(
      modalContent, actors, pendingYard, (attempt) => audio.play(attempt.events), leaveYard,
      progression.state.hero.skills.includes('mirror'),
    )
    pendingYard = undefined
    const source = modalContent.querySelector<HTMLElement>('[data-action=practice]')
    if (source && source.textContent === 'Preparing…') {
      source.textContent =
        modalKind === 'logbook'
          ? 'Training yard'
          : source.dataset.basic === 'true'
            ? 'Guard practice'
            : 'Practice this attack'
    }
  }
  if (yard) {
    if (phone?.sample(frameTime)) applyGraphics()
    renderer.shadowMap.autoUpdate = true
    yard.draw(renderer, camera.aspect, delta)
    gauge.rest()
    return
  }
  const activeWorld = !modalKind && !claiming && !way.left && !panelOpen && settling === 'no' && !arrival.covered
  if (phone) {
    if (!activeWorld) phone.suspend()
    else if (phone.sample(frameTime)) applyGraphics()
  } else if (settings.graphics === 'auto' && compactGraphics && activeWorld) {
    const scale = sharpness.frame(frameTime)
    if (scale) resharpen(scale)
  }
  gauge.begin(now, performance.now(), gaugeScene)
  let reuse: boolean | undefined
  const fighting = screen === 'run' && activeWorld
  if (noticeTime < now && !notice.hidden) notice.hidden = true
  finds.update(now)
  if (sim && !sim.perimeter) pack.show(sim.securedLoot)
  if (sim && screen === 'run' && !modalKind && sim.tick % 24 === 0) meetField(sim)
  if (screen === 'intro') {
    if (!claiming) exploreIntro(delta, now)
  } else if (sim) {
    const active = sim
    impactDelay -= delta
    impactFreeze = Math.max(0, impactFreeze - delta)
    if (way.left && !modalKind) advancePassage(active, delta)
    // Nothing moves before its place can be seen.
    else if (!modalKind && !panelOpen && !claiming && (settling !== 'no' || arrival.covered)) campaignBeats(active)
    else if (!modalKind && !panelOpen && !claiming && !impactFreeze) {
      // Real-time 60 Hz simulation. Only a deliberate Timebreak slows the clock.
      accumulator += delta * (active.guardian?.cinematic || active.finale || active.burrow.grip.active ? 1 : active.timeScale)
      const step = 1 / 60
      while (
        !impactFreeze &&
        !claiming &&
        !modalKind &&
        !panelOpen &&
        accumulator >= step &&
        (active.status === 'active' || active.status === 'surge')
      ) {
        const input: import('./combat').InputFrame = controller.sample()
        const grip = active.burrow.grip
        if (grip.active && active.status === 'active') {
          const tap = finishCue.takePress()
          input.finish = tap || input.rite || input.special
          between = undefined
          active.step(input)
          accumulator -= step
          if (grip.phase === 'cling' && grip.age === 1) audio.impact('fall')
          if (grip.phase === 'tear' && grip.age === 21) audio.sunCue('dash')
          actors.consume(active)
          audio.play(active.events)
          for (const event of active.events) {
            feedback(event)
            turf.feel(event)
            finds.take(event)
            if (event.type === 'kill') impactFreeze = .055
          }
          continue
        }
        if (active.finale && active.status === 'active') {
          const f = active.finale
          const phase = f.phase
          input.finishTap = finishCue.takePress(input.rite || input.special)
          between = undefined
          active.step(input)
          accumulator -= step
          if (f.phase !== phase && !f.waiting) audio.sunCue(f.phase === 1 ? 'dash' : f.stage === 2 ? 'electric' : 'katana')
          actors.consume(active)
          audio.play(active.events)
          for (const event of active.events) {
            feedback(event)
            turf.feel(event)
            if (event.type === 'kill') {
              impactFreeze = 0.095
              audio.impact('stone')
            }
          }
          continue
        }
        if (active.guardian?.cinematic && active.status === 'active') {
          const closing = active.guardian.finishing
          input.finishTap = finishCue.takePress(input.rite || input.special)
          active.step(input)
          accumulator -= step
          if (closing && !active.guardian.finishing) {
            inputTime = -Infinity
            toast('Ringbreaker defeated · Collect your hoard, then follow the arrow')
          }
          continue
        }
        if (active.status === 'active') {
          if (!active.atArchive) archivePrompt = false
          if (active.atArchive && !archivePrompt && (input.interact || Math.hypot(input.moveX, input.moveY) < 0.12)) {
            try {
              if (!progression.vaultProgress(active.stage)) progression.archiveStep(1, active.stage)
              archivePrompt = true
              puzzle()
              accumulator = 0
              break
            } catch {
              archivePrompt = true
              toast('Could not record the print. Check device storage.')
            }
          }
          const near = updateField(active.player, step, !!input.interact)
          if (panelOpen || modalKind || claiming) {
            accumulator = 0
            break
          }
          if (near || needRelease) input.interact = false
          miningVein = !!input.interact && !active.atHand
          input.working = working || miningVein
          if (miningVein || working || active.atHand?.taken) {
            input.attack = false
            input.special = false
          }
        } else {
          working = false
          miningVein = false
        }
        const before = active.elapsed
        const wasHome = active.inCamp
        if (wasHome && actors.pets.caller) {
          const command = campCall.sample(
            controller.campCallHeld || !!(input.call && !document.documentElement.classList.contains('using-pad')),
            step,
          )
          if (command) {
            actors.pets.whistle(command === 'all')
            audio.whistle(command === 'all')
            toast(command === 'all' ? 'Gather at the nearest clearing' : 'Companion called · Hold to gather all')
          }
          input.call = false
        } else campCall.held = 0
        if (between?.of !== active) between = new Between(active)
        between.remember()
        active.step(input)
        if (active.status === 'active') {
          field.advanceTimber(step, landTimber)
          world.advanceTimber(step, landTimber)
        }
        if (active.perimeter) {
          avoidBuildings(active.player)
          if (wasHome !== active.inCamp) {
            inputTime = -Infinity
            if (active.inCamp) audio.signal(2)
            if (active.inCamp && active.timberHits) {
              try {
                if (progression.bankTimber(active.timberHits)) active.timberHits = 0
              } catch {
                // Keep the unbanked hits on the run so finishRun can retry them.
                toast('Could not save your contract. Check device storage.')
              }
            }
            // FieldWork saved each deposit at its last stroke. The small
            // stock flight is its receipt. No second award on returning.
            if (active.inCamp) haul = {}
          }
        }
        world.contact(active.player.x, active.player.y, Math.hypot(input.moveX, input.moveY))
        actors.consume(active)
        accumulator -= step
        audio.play(active.events)
        const beat = impactDelay <= 0 ? impactBeat(active.events) : undefined
        for (const event of active.events) {
          feedback(event)
          turf.feel(event)
          if (event.type === 'attack' && event.message === 'execution') {
            impactFreeze = 0.102
            impactDelay = 0.2
            if (settings.shake) {
              kick = 0.24
              shake = 0.18
            }
          }
          if (event === beat) {
            const force = reaction(event).force
            const blade = bladeContact(event)
            impactFreeze = event.type === 'parry' ? 0.062 : blade ? bladeStop(event, active.events) : 0.024 * force
            impactDelay = 0.135
            if (settings.shake) {
              if (blade) recoilCamera.blade(event)
              kick = (event.type === 'hit' ? 0.075 : 0.19) * force
              shake = Math.max(shake, (event.type === 'kill' ? 0.105 : 0.052) * force)
            }
          }
          finds.take(event)
          if (event.gilded && event.type === 'warning')
            combatCue(event.message!, event.power ? 'Bring it down before it leaves' : 'It will be back')
          if (event.type === 'unsealed') {
            const id = event.message!
            try {
              if (progression.unseal(id)) void storage.flush().then(ok => {
                if (!ok || sim !== active || screen !== 'run' || storage.behind()) return
                const title = deckCard(id)?.title ?? id
                awards.queue.add({ key: 'seal/' + id, title, art: lootIcon(id),
                  caption: 'Card unlocked', detail: 'Seal broken · added to your draw pool' })
              })
            } catch {
              // The card is kept by the run and saved again when the run is settled.
            }
          }
          if (event.type === 'action-miss' && event.message) combatCue(event.message, 'Charge kept')
          if (event.type === 'depth') {
            combatCue('Depth ' + event.power, '×' + (1 + 0.25 * ((event.power ?? 1) - 1)) + ' score · A Warden rises')
            audio.signal(2)
            if (settings.shake) shake = Math.max(shake, 0.24)
          }
          if (event.type === 'warning' && event.source === 'rift' && active.rift && active.elapsed < 33) {
            if (notice.hidden) narrator.once(narration.redRing, 'Narrator', false)
            toast('Red circle · leave the area or dash', active.rift.ticks * 1000 / 60)
          }
          if (event.type === 'charge') flashLevel(element('level-flash'), event.power, calmMotion.matches)
          if (event.type === 'special' && event.message) toast(event.message)
          if (event.type === 'feat') {
            if (settings.shake) shake = Math.max(shake, event.z ? 0.12 : 0.42)
            if (!event.z && event.feat) {
              impactFreeze = Math.max(impactFreeze, 0.07)
              combatCue(FEATS[event.feat].name, '')
            }
          }
          if (
            event.type === 'surge' ||
            (event.type === 'power' && event.powerId === 'meteor' && event.powerPhase === 'impact')
          ) {
            if (settings.shake) shake = 0.48
            world.workImpact(event.x, event.y, false, true)
          }
          if (event.type === 'host' && settings.shake) {
            const jolt = {
              doom: 0.85,
              land: 0.3,
              knock: 0.27,
              tap: 0.4,
              erupt: 0.2,
              charge: 0.16,
              stuck: 0.34,
              rise: 0.4,
            }[event.source ?? '']
            if (jolt) shake = Math.max(shake, jolt)
          }
          if (settings.shake && ['explosion', 'hurt', 'parry'].includes(event.type))
            shake = Math.max(shake, event.type === 'explosion' ? 0.31 : 0.15)
          if (
            (event.type === 'surge' && (event.message === 'Last Breath' || event.message === 'Second Wind')) ||
            (event.type === 'garb' && event.source === 'refusal')
          ) {
            const rescue = event.type === 'garb' ? 'Barrow' : event.message
            const seconds = Math.round(active.player.invulnerable * 10) / 10
            toast(`${rescue} spent · Protected for ${seconds} s`, seconds * 1000)
          } else if (event.message && ['objective', 'checkpoint', 'phase', 'surge'].includes(event.type)) toast(event.message)
        }
        if (active.endless) {
          for (const minute of reachedMilestones(before, active.elapsed)) {
            const old = progression.state
            if (progression.awardMilestone(minute))
              rewardScreen('Milestone · ' + minute + ' min', rewardsSince(old, progression.state), undefined, {
                kind: 'milestone',
              })
          }
        }
      }
      if (active.guardian?.cues.length)
        for (const cue of active.guardian.cues.splice(0)) {
          audio.fieldCue(cue)
          if ((cue === 'megalith-crash' || cue === 'pistol') && settings.shake && !calmMotion.matches) shake = 0.17
        }
      if (active.passage) pathTick(active)
      if (!active.perimeter) changePhase()
      campaignBeats(active)
      if (!active.atReturnRelay) relayShown = false
      else if (!relayShown && !modalKind && sim === active) {
        accumulator = 0
        relayShown = true
        showReturnRelay()
      }
      if (active.status === 'chest') {
        accumulator = 0
        showHaul(active)
      } else if (active.status === 'cards') {
        accumulator = 0
        element('level-flash').hidden = true
        showCards()
      } else if (active.status === 'dead' || active.status === 'victory') {
        if (active.status === 'dead') {
          controller.setEnabled(false)
          accumulator = 0
          hud.classList.add('fallen')
          actors.fallTime += delta
          if (actors.fallTime >= 1.38) finishRun('death')
        } else finishRun('victory')
      }
    }
    gauge.to('fight', performance.now())
    if (sim) {
      // From here on everything stands where it is at this very moment, not where the last step left it.
      if (between?.of === sim) between.show(Math.min(1, accumulator * 60))
      actors.real = between?.of === sim ? between.hero : undefined
      if (now - inputTime > 85) {
        updateHud()
        const state = progression.state
        if (fighting && state.ledger.tracked && state.ledger.tracked !== metGoal && progression.buildInfo('questboard').completed) {
          const pin = trackedProgress(state, sim)
          if (pin && pin.value >= pin.goal.target && pin.goal.read(state) < pin.goal.target) {
            metGoal = pin.goal.id
            awards.queue.add({ key: 'goal/' + metGoal, title: pin.goal.title, art: medallion(pin.goal),
              caption: 'Report at camp', detail: 'Target met · collect at the board after this expedition' })
          }
        }
        inputTime = now
      }
      // The dials turn at half the pace on phones. A new picture of the whole tray is sent to the screen each time.
      trayTime += delta
      if (screen === 'run' && (!compactGraphics || shadowSweep % 2)) {
        tray.draw(sim, trayTime)
        trayTime = 0
      }
      gauge.to('panels', performance.now())
      actors.daylight = world.brightness
      actors.window = world.window
      // In a paused fight the actors get dt=0. Only pose them on the frames we
      // actually draw. Scenic transitions and camp previews still decide later.
      if (
        screen === 'run' &&
        modalKind &&
        !panelOpen &&
        !claiming &&
        !sim.finale &&
        !sim.guardian?.cinematic &&
        !ringView?.staged &&
        canRestWorld()
      )
        reuse = keepBackground(now)
      if (!reuse) {
        actors.sync(
          sim,
          way.left || modalKind || panelOpen || claiming || impactFreeze
            ? 0
            : delta * (sim.finale?.beat.rate ?? (sim.burrow.grip.active ? 1 : sim.guardian?.finishing ? 0.1 : sim.timeScale)),
          camera,
        )
      }
      if (!way.left && !modalKind && !panelOpen && !claiming) turf.bodies(sim)
      if (sim.status !== 'dead' && !sim.burrow.grip.active) toolPose(sim.player)
      view.set(sim.player.x + sim.player.aimX * 0.55, 0, sim.player.y + sim.player.aimY * 0.55)
    }
    gauge.to('bodies', performance.now())
  }
  pathView.sync(screen === 'run' ? sim : undefined, delta)
  audio.hum(
    screen === 'run' && !way.left && !modalKind && !panelOpen && !claiming ? actors.flies.hum : 0,
    actors.flies.side,
  )
  const hero = sim?.player ?? introPosition
  const currentBiome =
    screen === 'intro'
      ? 'salisbury'
      : screen === 'camp'
        ? 'hideout'
        : (sim ? missionFor(sim) : missions[selectedStage - 1]).biomes[Math.min(2, (sim?.phase ?? 1) - 1)]
  if (sim && now >= nextMix) {
    nextMix = now + 250
    combatMix = pressure(awake(sim.enemies), sim.projectileCount, sim.combo)
  }
  const mapTrack =
    sim?.route && !sim.sounding && sim.phase === 1 && sim.stage === 1
      ? 'chalk-hunt'
      : sim?.route && !sim.sounding && sim.stage === 2 && sim.phase === 2
        ? 'glass-engine'
        : (mapThemes[(sim?.stage ?? selectedStage) - 1] ?? mapThemes[0])
  const ambient =
    currentBiome === 'desert'
      ? 'gobekli'
      : currentBiome === 'vault' || currentBiome === 'quarry' || currentBiome === 'abbey'
        ? 'cave'
        : currentBiome === 'witchwood'
          ? 'salisbury'
          : currentBiome === 'blakulla'
            ? 'hollow'
            : currentBiome
  const atFire = screen === 'camp' && (!sim || sim.inCamp)
  const day = atFire && world.campPhase !== 'NIGHT'
  const track =
    screen === 'intro'
      ? 'prologue'
      : way.left && way.stairs
        ? 'deep-shaft'
        : atFire
          ? day
            ? 'camp-cinders'
            : 'still-water'
          : sim?.guardian?.foe
            ? 'ringbreaker'
            : sim?.host.here || (!element('boss-hud').hidden && !element('boss-hud').dataset.temper)
              ? 'kiln'
              : sim?.endless
                ? 'iron-depths'
                : mapTrack
  audio.music(
    track,
    day ? 'fern-birds' : 'amb-' + ambient,
    track === mapTrack || track === 'iron-depths' ? combatMix : 1,
  )
  world.update(now / 1000, hero)
  const pond = screen === 'camp' ? world.pond : undefined
  audio.waterside(pond?.volume ?? 0, !!pond?.splash, !!pond?.croak)
  if (completedSite && !world.building) completedSite()
  // In the hall of the host the picture steps back and leans towards him: his floor is part of the fight.
  const hosted = screen === 'run' && !!sim?.host.here
  const opponent = screen === 'run' && !way.left && sim && !sim.finale && !sim.onBoard && !sim.guardian?.cinematic
    ? sim.duelOpponent : undefined
  hallView = THREE.MathUtils.damp(hallView, hosted ? 1 : 0, 1.8, delta)
  if (sim?.guardian?.foe && !sim.guardian.cinematic) {
    // Let the giant occupy the upper third, clear of the tray, with Liv at the centre of play.
    const foe = sim.guardian.foe
    view.x += THREE.MathUtils.clamp((foe.x - hero.x) * .28, -2.05, 2.05)
    view.z += THREE.MathUtils.clamp((foe.y - hero.y) * .32, -2.75, 1.1)
  }
  if (hosted) {
    const goat = opponent
    if (goat) {
      view.x += THREE.MathUtils.clamp((goat.x - hero.x) * 0.24, -2.4, 2.4) * hallView
      view.z += THREE.MathUtils.clamp((goat.y - hero.y) * 0.24, -2.2, 1.6) * hallView
    }
  }
  const short = camera.aspect > 1 && canvasHeight <= 610
  const crossing = screen === 'run' && !calmMotion.matches && (short || camera.aspect < .85) && sim?.sounding &&
    sim.bossSpawned ? opponent : undefined
  if (crossing && short) view.z = hero.y + watchLead(view.z - hero.y, crossing.y - hero.y)
  else if (crossing) view.x = hero.x + keeperLead(view.x - hero.x, crossing.x - hero.x, camera.aspect)
  if (screen === 'camp' && overview > 0) {
    if (Math.hypot(hero.x - SPAWN.x, hero.y - SPAWN.y) > 0.06 || panelOpen || trackingTree) openingCamp = false
    overview = calmMotion.matches ? 0 : openingCamp ? 1 : Math.max(0, overview - delta * 1.25)
    view.multiplyScalar(1 - THREE.MathUtils.smoothstep(overview, 0, 1))
  } else if (screen !== 'camp') overview = 0
  follow(delta, 10 - 6 * hallView)
  shake *= Math.pow(0.0016, delta)
  kick *= Math.exp(-delta * 11)
  const portrait = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.49, 1.03)
  const clearing = screen === 'intro' && introStep === 2 ? THREE.MathUtils.smoothstep(21 - hero.y, 0, 10) : 0
  const far = screen === 'run' || (sim?.perimeter && !sim.inCamp)
  const baseZoom = (far ? 12.45 + portrait * 4.45 : 9.1 + portrait * 3.3) + clearing * 3.0 + hallView * 1.7 - kick
  const room = crossing ? short ? watchRise : keeperRoom(camera.aspect) : 0
  const zoom = THREE.MathUtils.lerp(baseZoom + room, 16.8, THREE.MathUtils.smoothstep(overview, 0, 1))
  const focusTime = sim?.timeScale === 0.46 && settings.shake && !calmMotion.matches
  recoilCamera.advance(delta)
  const easedZoom = THREE.MathUtils.damp(cameraHeight || zoom, zoom - (focusTime ? 0.84 : 0), 10, delta)
  cameraHeight = easedZoom
  // Eye distance at floor level is height × hypot(1, .56).
  const shotZ = crossing && short ? hero.y + watchFrame(focus.z - hero.y) : focus.z
  const shotX = crossing && !short
    ? hero.x + keeperFrame(focus.x - hero.x, 1.146 * easedZoom / camera.projectionMatrix.elements[0])
    : focus.x
  camera.position.set(
    shotX + Math.sin(now / 16) * shake,
    easedZoom,
    shotZ + easedZoom * (0.56 + 0.12 * clearing) + Math.cos(now / 14) * shake,
  )
  camera.position.x += recoilCamera.x
  camera.position.z += recoilCamera.y
  camera.lookAt(shotX + recoilCamera.x, 0, shotZ + recoilCamera.y)
  const flight = screen === 'run' && !way.left ? sim?.goldFlight : undefined
  // Only the rare visit needs this atlas. Stream it before the fly-by
  // without holding up a frame or changing the seeded reward timing.
  if (flight && sim && (sim.route || sim.endless) && sim.tick >= flight.at - 15 * 60 && sim.tick < flight.at + 480) {
    if (!goldBat) {
      goldBat = new GoldBat()
      scene.add(goldBat.mesh)
    }
    if (!goldBat.surface.ready) void goldBat.surface.prepare(actors.creatures.crew)
  }
  if (flight?.active && sim && !sim.finale && goldBat?.surface.ready) {
    goldBat.update(flight.x, flight.y, flight.z, flight.heading, sim.tick / 60, flight.speed, true)
  } else if (goldBat) goldBat.mesh.visible = false
  if (!ringView) finishCue.sync(screen === 'run' && !way.left ? sim : undefined, fighting, padMenus.active)
  else ringView.sync(
    screen === 'run' && !way.left ? sim : undefined,
    actors,
    camera,
    delta,
    calmMotion.matches,
    settings.blood,
    fighting,
    padMenus.active,
    settings.shake,
  )
  wardenView.sync(screen === 'run' && !way.left ? sim : undefined, camera, calmMotion.matches, settings.shake, actors.shotOrigin)
  frameMaw(camera, screen === 'run' && !way.left ? sim : undefined, calmMotion.matches)
  sight.opponent(opponent)
  if (kindle) {
    const active = !way.left && !panelOpen && (screen === 'camp' || screen === 'run') ? sim : undefined
    const c = progression.state.campaign
    kindle.update(active, camera, delta, modalKind === 'sky-nest',
      active?.inCamp ? nestLevel(c) : 0, c.log?.care ?? 0, calmMotion.matches, audio, c.log?.letters,
      !!c.log?.water?.patrol && !modalKind)
  }
  camera.updateMatrixWorld()
  if (awards.queue.busy) {
    if (sim && fighting && !modalKind) awards.tick(sim, camera, delta)
    else awards.hide()
  }
  world.fitView(camera)
  sight.eye.copy(camera.position)
  if (showpiece.active) {
    const { clientWidth, clientHeight } = renderer.domElement
    actors.stand.time += delta
    showpiece.frame(camera, clientWidth, clientHeight, delta)
  }
  actors.stand.weight = showpiece.weight
  world.stagelight = showpiece.weight
  fieldView.quiet = !!sim?.burrow.grip.active || !!sim?.finale || !!ringView?.inShot || screen === 'camp' && showpiece.weight > 0.2
  gauge.to('world', performance.now())
  pointToGoal(hero, delta)
  holdMeter(hero)
  tellSticks(delta)
  if (sim) fieldView.render(hero, camera, now / 1000, progression, workTarget, sim, world.window)
  const profile = progression.state
  residents.update(screen === 'camp', now / 1000, hero, profile, calmMotion.matches, settling === 'no' && !panelOpen && !modalKind && !claiming)
  weave.update(screen === 'camp', now / 1000, profile.buildings.home === BUILDINGS.home.phases.length,
    profile.hero.skills, calmMotion.matches, profile.buildings.home)
  const signGoal = screen === 'camp' && sim?.inCamp && !panelOpen && !modalKind &&
    !claiming && !fieldView.quiet && !surveyBook.focus ? goalPoint : undefined
  const node = campErrand?.node
  const destination: CampDestination | undefined = !signGoal ? undefined :
    signGoal === SKILL_SPOT ? 'skills' : signGoal === DEPARTURE ? 'deploy' : signGoal === TRADE_POST ? 'trader' :
    node && signGoal === node && !isResource(node) ? node.kind as Building : undefined
  wayfinding.update(screen === 'camp', camera, canvasWidth, canvasHeight, hero, signGoal, destination,
    destination && node && !isResource(node) && profile.buildings[node.kind as Building] !== BUILDINGS[node.kind as Building].phases.length ? 'Build' :
      campErrand?.claim ? 'Claim' : undefined)
  gauge.to('panels', performance.now())
  if (panelOpen) {
    wardrobe.render(renderer, now)
    inspection.render(renderer, now)
  }
  // Three floors the buffer size but rounds viewport coordinates.
  // Derive the world viewport from the actual canvas, even at fractional
  // resolution after a rotation, forge preview or adaptive quality change.
  if (settling === 'ready' && !phone && settings.graphics === 'auto' && compactGraphics) {
    // The first picture of a new place takes its time anyway.
    const better = sharpness.rest()
    if (better) resharpen(better)
  }
  const scale = renderer.getPixelRatio()
  renderer.setViewport(0, 0, renderer.domElement.width / scale, renderer.domElement.height / scale)
  // New casters appear as weapons, foes and buildings spawn; a twice-a-second
  // sweep keeps every one on a fixed shadow program.
  if (++shadowSweep % 30 === 1) {
    // The camp has time to spare. What it unpacks here never has to be unpacked in a fight.
    if (screen === 'camp' && !modalKind && !panelOpen && !claiming && settling === 'no' && shadowSweep > 240)
      if (actors.creatures.rehearse(selectedStage, voyageIndex(progression.state.campaign, selectedStage) !== undefined))
        actors.hunter.prepare()
    if (settling === 'no') idle.schedule(scene, world.window, renderer.shadowMap.enabled)
    else if (renderer.shadowMap.enabled) stabilizeShadowCasters(scene)
    keepPrograms(renderer)
  }
  // A shadow drawn every other picture trails her feet in one and catches up in the next: a shake of its own.
  // Only a phone that is falling behind saves half of them.
  if (settling === 'no') idle.skip(scene, world.window)
  renderer.shadowMap.autoUpdate = phone
    ? !phone.tier.alternateShadows || !!ringView?.staged
    : !compactGraphics || settings.graphics !== 'auto' || sharpness.easy
  renderer.shadowMap.needsUpdate ||= settling !== 'no' || shadowSweep % 2 === 0
  if (ringView?.staged) {
    world.ringShot(true)
    actors.ringShot(true)
    try {
      render(now, delta, fighting, reuse)
    } finally {
      actors.ringShot(false)
      world.ringShot(false)
    }
  } else render(now, delta, fighting, reuse)
  between?.restore()
  gauge.to('drawing', performance.now())
  if (gauge.end(fighting) && settings.gauge && fighting)
    gaugeLine.textContent =
      Math.round(gauge.live.fps) + ' fps · ' + gauge.live.ms.toFixed(1) + ' ms' +
      (phone ? ' · ' + renderer.getPixelRatio().toFixed(2) + '×' : ' · game ' + gauge.live.work.toFixed(1))
}

function render(now: number, delta: number, fighting: boolean, reuse?: boolean) {
  if (reuse ?? keepBackground(now)) return
  const cover = !element('crossing').hidden
  if (way.stairs && descent && way.left) {
    // The new sector is sent and drawn once, in one pixel, behind the stairs. Its first real frame has nothing left to do.
    if (settling === 'ready') {
      if (sendPlace(4)) settling = 'sent'
    } else if (settling === 'sent') firstPicture(true)
    descent.draw(renderer, camera.aspect, way.at, stoneStep, now / 1000)
    return
  }
  if (settling === 'raising') return
  // The shader grace period may elapse, but never start a fight without
  // its bodies (the chapter load has its own retry screen).
  if (screen === 'run' && settling === 'building' && !actors.weaversReady) return
  // Drawing now would force every new shader to finish on the spot. The last picture, or the cover, stays instead.
  if (settling === 'building' && (blind += delta) < (cover ? RESERVE : 0.8)) return
  // Behind a cover there is time to send the place piece by piece.
  if (settling === 'ready' && cover) {
    if (sendPlace(11)) settling = 'sent'
    return
  }
  if (settling !== 'no') firstPicture(false)
  else if (fighting && settings.gauge) gauge.gpu.draw(renderer, scene, camera, now)
  else renderer.render(scene, camera)
}
/** The picture that a wait was for. Whoever waits may come in after it. */
function firstPicture(unseen: boolean) {
  const from = performance.now()
  settling = 'no'
  actors.creatures.pause = 14
  renderer.shadowMap.needsUpdate = true
  if (unseen) drawPixel(renderer, scene, camera)
  else renderer.render(scene, camera)
  gauge.trips.first(performance.now() - from)
  uncoverPlace()
}

requestAnimationFrame(frame)
