// The studio ident and the playable title screen load before the 3D chapters.
import './style.css'
import './hideout.css'
import './stations.css'
import './spellSchool.css'
import './homestead.css'
import './discipline.css'
import './expedition.css'
import './rewards.css'
import './journey.css'
import './atlas.css'
import './viewport.css'
import './buttons.css'
import './zero.css'
import './survey.css'
import './workshop.css'
import './gear.css'
import './partsBoard.css'
import './menus.css'
import './tray.css'
import './recall.css'
import './practiceYard.css'
import './regalia.css'
import './ceremony.css'
import './levelUp.css'
import './profile.css'
import './desk.css'
import './coach.css'
import './vitals.css'
import './finds.css'
import './pack.css'
import './provisions.css'
import './threat.css'
import './hand.css'
import './crossroads.css'
import './feats.css'
import './sticks.css'
import './ascend.css'
import './slot.css'
import './haul.css'
import './deeds.css'
import './pets.css'
import './pen.css'
import './bench.css'
import './attributes.css'
import './chests.css'
import './purse.css'
import './directory.css'
import './pad.css'
import { bindOpening } from './opening.ts'
import { identFailed, playIdent, menuReady } from './ident.ts'

declare const __ONE_FILE__: boolean

const menu = document.querySelector<HTMLElement>('#main-menu')!
const ident = playIdent(document.querySelector<HTMLElement>('.studio-ident')!, menu)

async function start() {
  // The standalone bundle evaluates main inline. Development also exposes the scene for local QA.
  if (__ONE_FILE__ || import.meta.env.DEV) {
    await ident
    if (!__ONE_FILE__) bindOpening(menu, (await import('./title.ts')).audio)
    await import('./main.ts')
    return
  }
  const { audio, title, session, paintMission, showBuild, padMenus, pickChapter, pickOptional } = await import('./title.ts')
  const { progression, storage } = await session()
  const { newerBuild, moveTo } = await import('./update.ts')
  bindOpening(menu, audio)
  let entering = false
  const refresh = async () => {
    const build = await newerBuild()
    if (build && !entering && !document.querySelector('.meridian-film[open]')) moveTo(build)
  }
  const onVisible = () => { if (!document.hidden) void refresh() }
  document.addEventListener('visibilitychange', onVisible)
  void refresh()
  showBuild(menu)
  paintMission(menu, progression, title.stage)
  function poll(now: number) {
    if (entering) return
    padMenus.update(now)
    requestAnimationFrame(poll)
  }
  requestAnimationFrame(poll)

  async function choose(event: MouseEvent) {
    const button = event.target instanceof Element ? event.target.closest('button') : null
    if (!button || button.disabled || entering || menu.inert) return
    event.stopPropagation()
    audio.start()
    audio.music('red-thread')
    if (button.dataset.stage || button.dataset.stationMap) {
      if (button.dataset.stage) pickChapter(Number(button.dataset.stage))
      else if (!pickOptional(progression, Number(button.dataset.stationMap))) return
      paintMission(menu, progression, title.stage)
      audio.ui('tap')
      return
    }
    entering = menu.inert = true
    document.removeEventListener('visibilitychange', onVisible)
    const cover = document.getElementById('crossing')!
    cover.className = 'opening'
    cover.innerHTML = '<div role="status"><small>MERIDIAN</small><h2></h2><p>Preparing…</p></div>'
    cover.querySelector('h2')!.textContent = button.dataset.action === 'start'
      ? document.getElementById('region-title')!.textContent : button.innerText
    cover.hidden = false
    try {
      await import('./main.ts')
      if (storage.behind()) return location.reload()
      menu.removeEventListener('click', choose)
      cover.hidden = true
      menu.inert = false
      if (!button.disabled && !button.hidden) button.click()
    } catch (error) {
      console.error(error)
      if (document.querySelector('.no-picture')) {
        cover.hidden = true
        return
      }
      cover.style.pointerEvents = 'auto'
      cover.innerHTML = '<div role="alert"><h2>Connection interrupted</h2><button class="primary">Try again</button></div>'
      cover.querySelector('button')!.onclick = () => location.reload()
    }
  }
  menu.addEventListener('click', choose)
  await ident
  menuReady()
}
void start().catch((error) => {
  console.error(error)
  if (!document.querySelector('.no-picture')) identFailed()
})
