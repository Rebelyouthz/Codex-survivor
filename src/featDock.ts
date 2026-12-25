import { fieldActions } from './fieldActions.ts'
import { callingOf } from './callings.ts'
import type { CombatSim } from './combat.ts'
import { PETS } from './pets.ts'
import { FEATS, type FeatId, type FeatRun } from './feats.ts'
import { lootIcon } from './rewards.ts'

/**
 * The badges of what Liv can let loose: the rite of her calling, the power of her relic and her companion's call.
 * On a touch screen they are buttons by the right thumb, elsewhere plates with their key.
 * The ring is written only when it has moved a whole notch, so a badge costs nothing at rest.
 */
type Slot = 'rite' | 'relic' | 'call'
const keys = { rite: ['C', 'R3'], relic: ['V', 'L3'], call: ['X', '◂▸'] } as const
const badges = { ...FEATS, ...fieldActions }
const NOTCHES = 36

class Badge {
  private readonly hosts: HTMLElement[]
  private readonly count: HTMLElement[] = []
  private feat = ''
  private turn = -1
  private state = ''
  private left = ''
  constructor(slot: Slot, button: HTMLElement, dock: HTMLElement) {
    const plate = document.createElement('div')
    plate.className = 'feat-plate'
    plate.setAttribute('role', 'img')
    plate.innerHTML = `<kbd data-pad="${keys[slot][1]}">${keys[slot][0]}</kbd>`
    plate.hidden = true
    dock.append(plate)
    this.hosts = [button, plate]
    for (const host of this.hosts) {
      host.classList.add('feat-badge')
      host.insertAdjacentHTML('afterbegin', '<i class="feat-dial"></i><span class="feat-face"></span><b></b>')
      this.count.push(host.querySelector('b')!)
    }
  }
  whistle(icon: string, progress: number) {
    const id = 'whistle-' + icon
    if (this.feat !== id) {
      this.feat = id
      this.state = ''
      this.turn = -1
      this.left = ''
      for (const host of this.hosts) {
        host.hidden = false
        host.style.setProperty('--tint', '#a2edc9')
        host.querySelector('.feat-face')!.innerHTML = lootIcon(icon)
        host.querySelector('b')!.textContent = ''
        host.setAttribute('aria-label', 'Whistle · hold to gather all')
        host.dataset.ready = 'yes'
        const key = host.querySelector('kbd')
        if (key) key.dataset.pad = 'L3'
      }
    }
    const turn = Math.round((progress > 0 ? progress : 1) * NOTCHES)
    if (turn !== this.turn) {
      this.turn = turn
      for (const host of this.hosts) host.style.setProperty('--fill', (360 * turn) / NOTCHES + 'deg')
    }
  }
  show(icon: string, feat: keyof typeof badges | undefined, charge: number, run: FeatRun, able: boolean) {
    if (this.feat !== (feat ?? '')) {
      if (this.feat.startsWith('whistle-')) {
        const key = this.hosts[1].querySelector('kbd')
        if (key) key.dataset.pad = '◂▸'
      }
      this.state = ''
      this.turn = -1
      this.feat = feat ?? ''
      for (const host of this.hosts) {
        host.hidden = !feat
        if (!feat) continue
        host.style.setProperty('--tint', badges[feat].tint)
        host.querySelector('.feat-face')!.innerHTML = lootIcon(icon)
      }
    }
    if (!feat) return
    const live = !!run.id
    const share = live ? 1 - run.t / badges[feat].ticks : charge
    const turn = Math.floor(share * NOTCHES + 1e-6)
    if (turn !== this.turn) {
      this.turn = turn
      for (const host of this.hosts) host.style.setProperty('--fill', (turn * 360) / NOTCHES + 'deg')
    }
    const state = live ? 'live' : charge >= 1 && able ? 'yes' : 'no'
    if (state !== this.state) {
      this.state = state
      const label = badges[feat].name + (state === 'yes' ? ', ready' : state === 'live' ? ', let loose' : ', gathering')
      for (const host of this.hosts) {
        host.dataset.ready = state
        host.setAttribute('aria-label', label)
      }
    }
    const left = live ? String(Math.ceil((badges[feat].ticks - run.t) / 60)) : ''
    if (left !== this.left) {
      this.left = left
      for (const count of this.count) count.textContent = left
    }
  }
}

/** Powers that last long enough to colour the edges of the picture. */
const veiled: readonly string[] = ['bloodmoon', 'longnight', 'stoppedclock']

export class FeatDock {
  private readonly veil = document.getElementById('feat-veil')!
  private veilOf = ''
  private readonly rite: Badge
  private readonly relic: Badge
  private readonly call: Badge
  constructor(dock: HTMLElement, button: (slot: Slot) => HTMLElement) {
    this.rite = new Badge('rite', button('rite'), dock)
    this.relic = new Badge('relic', button('relic'), dock)
    this.call = new Badge('call', button('call'), dock)
  }
  update(sim: CombatSim | null | undefined, caller?: string, progress = 0) {
    const veil = sim ? (veiled.find((id) => id === sim.rite.id || id === sim.relic.id) ?? '') : ''
    if (veil !== this.veilOf) {
      this.veilOf = veil
      if (veil) this.veil.style.setProperty('--tint', FEATS[veil as FeatId].tint)
      this.veil.classList.toggle('is-on', !!veil)
    }
    const calling = callingOf(sim?.calling)
    const able = !!sim && !sim.inCamp && sim.status === 'active'
    this.rite.show((calling?.id ?? '') + '-rite', calling?.rite, sim?.riteCharge ?? 0, sim?.rite ?? idle, able)
    const relic = sim?.action ?? sim?.relicPower?.feat
    this.relic.show(sim?.action ?? 'feat-' + relic, relic, sim?.relicCharge ?? 0, sim?.relic ?? idle, able)
    const pet = sim?.pet?.species
    if (caller) this.call.whistle(caller, progress)
    else this.call.show(pet ?? '', pet && PETS[pet].call, sim?.callCharge ?? 0, sim?.call ?? idle, able)
  }
}
const idle = { id: '', t: 0 } as FeatRun
