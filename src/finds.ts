import { cutOf, isWear } from './sets.ts'
import { ITEMS } from './progression.ts'
import type { CombatEvent } from './combat.ts'
import { lootIcon } from './rewards.ts'
import { FIND_GRADES } from './spoils.ts'

/**
 * What Liv just put in her bag, in three plates that take turns. They are made once and
 * reused, and a second coupling in a row raises the count instead of taking a new plate.
 */
const PLATES = 3
const STAY = 3600

type Plate = {
  view: HTMLElement
  icon: HTMLElement
  kicker: HTMLElement
  title: HTMLElement
  key: string
  count: number
  until: number
}

export class Finds {
  private readonly plates: Plate[] = []
  constructor(private readonly root: HTMLElement) {}

  private make() {
    const view = document.createElement('div')
    view.className = 'find-plate'
    view.hidden = true
    view.innerHTML = '<i></i><span><small></small><b></b></span>'
    this.root.append(view)
    const plate = {
      view,
      icon: view.querySelector('i')!,
      kicker: view.querySelector('small')!,
      title: view.querySelector('b')!,
      key: '',
      count: 0,
      until: 0,
    }
    this.plates.push(plate)
    return plate
  }

  /** Returns true when the event was something worth showing. */
  take(event: CombatEvent, now = performance.now()) {
    if (event.type !== 'pickup' || (event.message !== 'coupling' && event.message !== 'find')) return false
    const kind = event.source as keyof typeof ITEMS | undefined
    const part = event.message === 'find' && kind && ITEMS[kind]
    const key = part ? kind + ':' + event.dx : 'couplings'
    this.show(
      key,
      part ? kind! : 'couplings',
      part ? FIND_GRADES[event.dx]! : 'Epic',
      part ? FIND_GRADES[event.dx] + ' · ' + (isWear(kind) ? cutOf(kind).set : 'part') : 'Fits and raises parts',
      part ? part.label : 'Warden coupling',
      now,
    )
    return true
  }

  show(key: string, icon: string, rarity: string, kicker: string, title: string, now = performance.now()) {
    let plate = this.plates.find((p) => p.key === key && p.until > now)
    if (plate) plate.count++
    else {
      plate =
        this.plates.find((p) => p.until <= now) ??
        (this.plates.length < PLATES ? this.make() : this.plates.reduce((a, b) => (a.until < b.until ? a : b)))
      plate.key = key
      plate.count = 1
      plate.icon.innerHTML = lootIcon(icon)
      plate.kicker.textContent = kicker
      plate.view.dataset.rarity = rarity.toLowerCase()
      this.root.prepend(plate.view)
    }
    plate.title.textContent = title + (plate.count > 1 ? ' ×' + plate.count : '')
    plate.until = now + STAY
    plate.view.hidden = false
    plate.view.classList.remove('arrive', 'leave')
    void plate.view.offsetWidth
    plate.view.classList.add('arrive')
  }

  update(now: number) {
    for (const plate of this.plates) {
      if (plate.view.hidden) continue
      const left = plate.until - now
      if (left <= 0) plate.view.hidden = true
      else if (left < 320) plate.view.classList.add('leave')
    }
  }

  clear() {
    for (const plate of this.plates) {
      plate.until = 0
      plate.view.hidden = true
    }
  }
}
