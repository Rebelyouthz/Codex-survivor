import { deposits } from './field.ts'
import { GOODS, type Good } from './goods.ts'
import { lootIcon } from './rewards.ts'

/** The load on Liv's back during a run: one mark for each kind she carries, and nothing for the rest. */
export class Pack {
  private readonly marks = new Map<Good, { view: HTMLElement; count: HTMLElement; shown: number }>()
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)')
  constructor(private readonly root: HTMLElement) {
    for (const good of GOODS) {
      const view = document.createElement('span')
      view.hidden = true
      view.title = deposits[good].name
      view.innerHTML = lootIcon(good) + '<b></b>'
      root.append(view)
      this.marks.set(good, { view, count: view.querySelector('b')!, shown: 0 })
    }
  }
  clear() {
    for (const mark of this.marks.values()) {
      mark.shown = 0
      mark.view.hidden = true
    }
  }
  /** Called every frame. The page is only written when a number has changed. */
  show(load: Readonly<Record<Good, number>>) {
    for (const good of GOODS) {
      const mark = this.marks.get(good)!
      if (mark.shown === load[good]) continue
      const more = load[good] > mark.shown
      mark.shown = load[good]
      mark.count.textContent = String(load[good])
      mark.view.hidden = !load[good]
      if (more && !this.calm.matches)
        mark.view.animate([{ transform: 'scale(1.32)' }, { transform: 'scale(1)' }], {
          duration: 260,
          easing: 'cubic-bezier(.2,1.4,.4,1)',
        })
    }
  }
}
