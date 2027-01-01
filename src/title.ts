import { stationFor, type Station } from './farStations.ts'
// Both sides of the loading screen use the same validated profile, sound context and gamepad.
import { Progression } from './progression.ts'
import { connectProfile, type SaveTrouble, readPreferences, missions } from './session.ts'
import { canReturn } from './return.ts'
import { GameSound } from './sound.ts'
import { PadMenus } from './pad.ts'
import { buildLabel } from './update.ts'
import { campaignLabel, chapterLimit, heroNames } from './campaign.ts'
import { pageRecord, stationAccess, voyageIndex } from './voyage.ts'
import { crossingAt, crossingLead, voyageSites } from './voyageSites.ts'
import { missionRecord } from './missionRecord.ts'
import './chronicle.css'
import './voyageTitle.css'

export const title: { stage:number; station?:Station } = { stage:1 }
export function pickOptional(progression: Progression, id: number) {
  if (!stationAccess(progression.state.campaign, id)) return false
  pickChapter(4, id)
  return true
}
export function pickChapter(stage: number, station?: Station) {
  title.stage = stage
  title.station = station
  return stage
}
export const settings = readPreferences()
export const audio = new GameSound()
audio.enabled = settings.sound
audio.balance(settings)
let shortcut: ((index: number) => void) | undefined
export const padMenus = new PadMenus((index) => shortcut?.(index))
let onTrouble = (kind: SaveTrouble) => {
  if (kind === 'stale') location.reload()
}
export function bindGame(trouble: typeof onTrouble, press: (index: number) => void) {
  onTrouble = trouble
  shortcut = press
}
async function openProfile() {
  const storage = await connectProfile((kind) => onTrouble(kind))
  const progression = new Progression(storage.snapshot, storage.save)
  const c = progression.state.campaign
  if (c.hard || c.hero !== 'liv') title.stage = chapterLimit(c)
  return { storage, progression }
}
let opened: ReturnType<typeof openProfile> | undefined
export function session() {
  return opened ??= openProfile()
}
export function showBuild(menu: HTMLElement) {
  if (document.getElementById('build-label')) return
  const tag = document.createElement('small')
  tag.id = 'build-label'
  tag.textContent = buildLabel()
  menu.append(tag)
}

// A single drawing is used by both the picker and the selected expedition.
// Ship's log art is optional and never delays a launch. A slow import must
// not paint the last selection over a newly chosen chapter.
function showPlate(host: HTMLElement, index?: number) {
  const page = index === undefined ? '' : String(index)
  if (host.dataset.plate === page) return
  host.dataset.plate = page
  host.hidden = index === undefined
  host.replaceChildren()
  if (index === undefined) return
  void import('./afterVistas.ts').then(({ afterVista }) => {
    if (host.isConnected && host.dataset.plate === page) host.innerHTML = afterVista(index)
  }).catch(() => {
    if (host.dataset.plate !== page) return
    delete host.dataset.plate
    host.hidden = true
  })
}

// The old diamond doubles as the place for a completed destination. Read
// the current slot after import so a late arrival cannot paint a past route.
export function paintArrivals(host: HTMLElement) {
  const slots = [...host.querySelectorAll<HTMLElement>('[data-arrival]')].filter(slot => !slot.firstElementChild)
  if (!slots.length) return
  void import('./logStamps.ts').then(({ mapStamp }) => {
    for (const slot of slots) {
      if (slot.isConnected && slot.dataset.arrival && !slot.firstElementChild)
        slot.insertAdjacentHTML('afterbegin', mapStamp(Number(slot.dataset.arrival)))
    }
  }).catch(() => undefined)
}

export function campaignSwitch(host: HTMLElement, progression: Progression, changed: (stage: number) => void) {
  const c = progression.state.campaign
  host.querySelector('.chronicle-switch')?.remove()
  if (c.cleared.liv !== 4) return
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'chronicle-switch'
  b.setAttribute('aria-haspopup', 'dialog')
  const newAct = c.voyage !== 'aerie' && !c.log?.aerie?.[0]?.trips
  b.setAttribute('aria-label', 'Change story and difficulty. ' + campaignLabel(c) +
    (newAct ? '. Act II unlocked, A Borrowed Sky' : ''))
  b.innerHTML = '<i aria-hidden="true" class="chronicle-face ' + c.hero + '"></i><span>' +
    campaignLabel(c) + (newAct ? '<small>Act II unlocked</small>' : '') + '</span>'
  b.onclick = async event => {
    event.stopPropagation()
    b.disabled = true
    try {
      const { openCampaign } = await import('./campaignPicker.ts')
      b.disabled = false
      if (b.isConnected && !b.closest('[hidden],[inert]')) openCampaign(progression, () => {
        pickChapter(chapterLimit(progression.state.campaign))
        changed(title.stage)
      }, showPlate)
    } catch {
      b.disabled = false
      b.textContent = 'Retry stories'
    }
  }
  host.prepend(b)
}

export function paintMission(menu: HTMLElement, progression: Progression, selectedStage: number, picked?: (stage: number) => void) {
  const element = (id: string) => document.getElementById(id)!
  const campaign = progression.state.campaign
  const limit = chapterLimit(campaign)
  const alternate = campaign.hard || campaign.hero !== 'liv'
  campaignSwitch(menu.querySelector<HTMLElement>('.header-actions')!, progression, stage => {
    picked?.(stage)
    paintMission(menu, progression, stage, picked)
    menu.querySelector<HTMLButtonElement>('.chronicle-switch')?.focus()
  })
  const sites = voyageSites(campaign)
  // The main game can hand back a stage number from a different route.
  if (!Number.isInteger(selectedStage) || selectedStage < 1 || selectedStage > 4 || (sites && selectedStage > limit)) {
    selectedStage = pickChapter(limit)
    picked?.(selectedStage)
  }
  const pyramid = menu.querySelector<HTMLButtonElement>('[data-action="pyramid"]')!
  pyramid.hidden = !!sites || !progression.gizaUnlocked
  const giza = pyramid.querySelector('i')!
  if (!pyramid.hidden && progression.atlasOpen) giza.dataset.arrival = '12'
  else {
    delete giza.dataset.arrival
    giza.replaceChildren()
  }
  const offer = stationFor(campaign.voyage)
  const station = selectedStage === 4 && stationAccess(campaign, title.station) ? title.station : undefined
  title.station = station
  let side = menu.querySelector<HTMLButtonElement>('[data-station-map]')
  if (stationAccess(campaign, offer)) {
    if (!side) {
      side = document.createElement('button')
      side.type = 'button'
      side.className = 'sector'
      side.innerHTML = '<span>05</span><strong></strong><i></i>'
      pyramid.after(side)
    }
    const { stamp, status } = missionRecord(progression.state, 4, offer)
    side.dataset.stationMap = String(offer)
    side.querySelector('strong')!.textContent = crossingAt(offer).location.split(' · ')[0]
    side.setAttribute('aria-description', 'Optional crossing · ' + status)
    side.setAttribute('aria-pressed', String(!!station))
    side.classList.toggle('chosen', !!station)
    const slot = side.querySelector('i')!
    if (slot.dataset.arrival !== stamp?.toString()) slot.replaceChildren()
    if (stamp === undefined) delete slot.dataset.arrival
    else slot.dataset.arrival = String(stamp)
  } else side?.remove()
  const site = station ? crossingAt(station) : sites?.[selectedStage - 1]
  const mission = site ?? missions[selectedStage - 1]
  menu.dataset.stage = String(selectedStage)
  const region = menu.querySelector<HTMLElement>('.region')!
  let plate = region.querySelector<HTMLElement>('.voyage-plate')
  if (site) {
    menu.dataset.voyage = campaign.voyage
    delete region.dataset.place
    if (!plate) {
      plate = document.createElement('div')
      plate.className = 'voyage-plate'
      region.prepend(plate)
    }
    showPlate(plate, voyageIndex(campaign, selectedStage, station))
  } else {
    delete menu.dataset.voyage
    region.dataset.place = String(selectedStage)
    plate?.remove()
  }
  element('region-title').textContent = mission.title
  element('region-location').textContent = mission.location
  element('region-coordinate').textContent = mission.coordinate
  const allowed = selectedStage <= limit
  const start = menu.querySelector<HTMLButtonElement>('[data-action="start"]')!
  start.disabled = !allowed
  const unlocked = canReturn(progression.state)
  for (const name of ['hideout', 'trial'])
    menu.querySelector<HTMLButtonElement>('[data-action="' + name + '"]')!.hidden = !unlocked
  menu.querySelector<HTMLButtonElement>('[data-action="prologue"]')!.hidden =
    alternate || !progression.state.memories.includes('flash')
  const trial = menu.querySelector<HTMLButtonElement>('[data-action="trial"]')!
  const trialName = site ? ' Quick · Salisbury · 2m' : ' Quick Run · 2 min'
  if (trial.lastChild?.nodeType === Node.TEXT_NODE) trial.lastChild.textContent = trialName
  trial.setAttribute('aria-label', site ? 'Quick Run · Salisbury · 2 min' : 'Quick Run · 2 min')
  element('menu-chapter').textContent = station
    ? heroNames[campaign.hero].toUpperCase() + ' · 05 · OPTIONAL'
    : site
    ? heroNames[campaign.hero].toUpperCase() + ' · CROSSING 0' + selectedStage + ' / 0' + sites!.length
    : alternate
    ? campaignLabel(campaign).toUpperCase() + ' · EXPEDITION 0' + selectedStage
    : unlocked
    ? 'EXPEDITION 0' + selectedStage + ' · PROFILE ' + progression.state.hero.level
    : 'PROLOGUE · SALISBURY'
  menu.querySelector('.hero-copy > p')!.textContent = site ? crossingLead(campaign, voyageIndex(campaign, selectedStage, station)!) : campaign.hero === 'sera'
    ? [
        'Sera finds a trail of chalk in the kitchen. Follow it back to the stones and find out who moved the empty chair.',
        'A brass fox, a child’s game. Read the shadows of the pillars at Göbekli Tepe.',
        'Follow a child’s trail under the ice. Who keeps a kitchen light burning all night?',
        'A chair at the long table is laid for two. Bring the girl in the yellow coat home.',
      ][selectedStage - 1]
    : campaign.hero === 'inez'
    ? [
        'A bill arrives bearing the signature of a dead woman. Follow Inez into the chalk to find the buyer.',
        'Who paid for nine minutes of silence? Find the die that struck the glass coin.',
        'Trace the last shipment to the polar station. Someone has left a line open.',
        'A bargain older than Meridian waits in the drowned church. Bring a dry match.',
      ][selectedStage - 1]
    : unlocked
    ? [
        "Follow Sera's signal beneath the stone circle. Two passages lead to the relay and the first Warden.",
        'Trace the stolen voice through the Glass Desert. Who has been listening all these years?',
        'Cross the ice to reach the archive. Which timeline will you leave for Sera?',
        'Three knocks was always Sera. Last night there were four. Follow the last one to the island where the witches met.',
      ][selectedStage - 1]
    : "You promised you'd be gone for nine minutes. Your daughter has waited a lifetime. Follow the signal to Stonehenge."
  const showIntro = campaign.cleared.liv === 0 && selectedStage === 1 && !progression.state.memories.includes('flash')
  element('start-label').textContent = allowed
    ? showIntro
      ? 'Wake in the capsule'
      : site && pageRecord(campaign, selectedStage, station)?.time ? 'Replay crossing' : 'Start expedition'
    : 'Expedition locked'
  const { status } = missionRecord(progression.state, selectedStage, station)
  element('region-duration').textContent = !allowed ? 'CLEAR THE PREVIOUS MAP'
    : status === 'COMPLETE' ? 'CHAPTER COMPLETE' : status
  menu.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((button) => {
    const stage = Number(button.dataset.stage)
    const active = !station && stage === selectedStage
    const label = button.querySelector('strong')!
    button.dataset.original ??= label.textContent!
    button.hidden = !!sites && stage > sites.length
    button.disabled = !!sites && stage > limit
    label.textContent = !sites ? button.dataset.original : button.disabled ? 'Locked' : sites[stage - 1].location.split(' · ')[0]
    button.classList.toggle('chosen', active)
    button.classList.toggle('sealed', stage > limit)
    button.setAttribute('aria-pressed', String(active))
    const { stamp, status } = missionRecord(progression.state, stage)
    const slot = button.querySelector('i')!
    if (slot.dataset.arrival !== stamp?.toString()) slot.replaceChildren()
    if (stamp === undefined) {
      delete slot.dataset.arrival
      button.removeAttribute('aria-description')
    } else {
      slot.dataset.arrival = String(stamp)
      button.setAttribute('aria-description', status === 'COMPLETE' ? 'Completed' : 'Completed · ' + status)
    }
  })
  paintArrivals(menu)
}
