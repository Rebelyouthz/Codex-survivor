// Both sides of the loading screen use the same validated profile, sound context and gamepad.
import { Progression, type RecordMode } from './progression.ts'
import { connectProfile, type SaveTrouble, readPreferences, formatTime, missions } from './session.ts'
import { canReturn } from './return.ts'
import { GameSound } from './sound.ts'
import { PadMenus } from './pad.ts'
import { buildLabel } from './update.ts'

export const title = { stage: 1 }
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
  return { storage, progression: new Progression(storage.snapshot, storage.save) }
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

export function paintMission(menu: HTMLElement, progression: Progression, selectedStage: number) {
  const element = (id: string) => document.getElementById(id)!
  menu.querySelector<HTMLButtonElement>('[data-action="pyramid"]')!.hidden=!progression.gizaUnlocked
  const mission = missions[selectedStage - 1]
  menu.dataset.stage = String(selectedStage)
  menu.querySelector<HTMLElement>('.region')!.dataset.place = String(selectedStage)
  element('region-title').textContent = mission.title
  element('region-location').textContent = mission.location
  element('region-coordinate').textContent = mission.coordinate
  const allowed = selectedStage <= progression.state.unlockedStage
  const start = menu.querySelector<HTMLButtonElement>('[data-action="start"]')!
  start.disabled = !allowed
  const unlocked = canReturn(progression.state)
  for (const name of ['hideout', 'trial'])
    menu.querySelector<HTMLButtonElement>('[data-action="' + name + '"]')!.hidden = !unlocked
  menu.querySelector<HTMLButtonElement>('[data-action="prologue"]')!.hidden =
    !progression.state.memories.includes('flash')
  element('menu-chapter').textContent = unlocked
    ? 'EXPEDITION 0' + selectedStage + ' · PROFILE ' + progression.state.hero.level
    : 'PROLOGUE · SALISBURY'
  menu.querySelector('.hero-copy > p')!.textContent = unlocked
    ? [
        "Follow Sera's signal beneath the stone circle. Two passages lead to the relay and the first Warden.",
        'Trace the stolen voice through the Glass Desert. Who has been listening all these years?',
        'Cross the ice to reach the archive. Which timeline will you leave for Sera?',
        'Three knocks was always Sera. Last night there were four. Follow the last one to the island where the witches met.',
      ][selectedStage - 1]
    : "You promised you'd be gone for nine minutes. Your daughter has waited a lifetime. Follow the signal to Stonehenge."
  const showIntro = selectedStage === 1 && !progression.state.memories.includes('flash')
  element('start-label').textContent = allowed
    ? showIntro
      ? 'Wake in the capsule'
      : 'Start expedition'
    : 'Expedition locked'
  const fastest = progression.state.records[('map' + selectedStage) as RecordMode].time
  element('region-duration').textContent = !allowed
    ? 'CLEAR THE PREVIOUS MAP'
    : fastest
      ? 'BEST ' + formatTime(fastest)
      : '8 MIN'
  menu.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((button) => {
    const active = Number(button.dataset.stage) === selectedStage
    button.classList.toggle('chosen', active)
    button.classList.toggle('sealed', Number(button.dataset.stage) > progression.state.unlockedStage)
    button.setAttribute('aria-pressed', String(active))
  })
}
