import { GRADES } from './deal.ts'
import type { Seat, SeatBounds, ShowItem } from './showpiece.ts'

/**
 * The words for something that is shown in the world. The picture is the game itself, so all this holds is a
 * name at the top, a few lines under every plaque and the way on.
 */
export type LiveItem = ShowItem & {
  title: string
  rarity: string
  text: string
  /** What it does, with the numbers that rose marked up. */
  gain?: string
  /** Whether it is hers for good or for this run only. */
  stay?: 'keep' | 'run'
}
export type LiveSteps = {
  items: readonly ShowItem[]
  climb?: (grade: number) => void
  opened: () => void
  lit: (item: number) => void
  down: (item: number) => void
  rest: () => void
  bounds?: () => SeatBounds
  seats: (seats: readonly Seat[]) => void
}
/** What the world does for it. */
export type LiveStage = {
  begin: (on: LiveSteps) => void
  /** The lid off, or everything in its place. */
  skip: () => void
  /** All of it flies to her. */
  leave: (done: () => void) => void
}
export type LiveWords = {
  sealed?: boolean
  kicker: string
  title: string
  tint: string
  tints: readonly string[]
  items: readonly LiveItem[]
  /** Ready markup beside the button. */
  foot?: string
  /** The first is the one to press. With only one, a tap anywhere takes it. */
  actions: readonly [label: string, act: () => void][]
  live: LiveStage
}

// Six identical settings, including on a Common chest. Only a reached grade may light its stone.
export function chestTrack(host: HTMLElement, tints: readonly string[]) {
  const track = document.createElement('div')
  track.className = 'chest-track'
  track.setAttribute('role', 'status')
  const name = document.createElement('b')
  const rail = document.createElement('span')
  rail.setAttribute('aria-hidden', 'true')
  const stones = GRADES.map(() => document.createElement('i'))
  rail.append(...stones)
  track.append(name, rail)
  host.append(track)
  const climb = (grade: number) => {
    track.style.setProperty('--step', tints[grade])
    name.textContent = GRADES[grade]
    for (const [i, stone] of stones.entries()) {
      if (i <= grade) stone.style.color = tints[i]
      stone.classList.toggle('reached', i <= grade)
      stone.classList.toggle('current', i === grade)
    }
  }
  climb(0)
  return { climb, remove: () => track.remove() }
}

export function showLive({ sealed, kicker, title, tint, tints, items, foot = '', actions, live }: LiveWords) {
  const dialog = document.createElement('dialog')
  dialog.className = 'live-show'
  dialog.dataset.count = String(items.length)
  dialog.style.setProperty('--tint', sealed ? tints[0] : tint)
  dialog.setAttribute('aria-label', sealed ? 'Sealed chest' : title || items[0]!.title)
  dialog.innerHTML = '<header><small></small><h2></h2></header><ul></ul><footer></footer>'
  const head = dialog.firstElementChild!
  head.children[0]!.textContent = kicker
  head.children[1]!.textContent = sealed ? '' : title
  const track = sealed ? chestTrack(dialog, tints) : undefined
  if (sealed) dialog.children[1]!.setAttribute('aria-hidden', 'true')
  const lines = items.map((item) => {
    const line = document.createElement('li')
    line.style.setProperty('--tint', item.tint ?? tints[item.grade]!)
    line.innerHTML = '<b></b><div></div>'
    line.children[0]!.textContent = item.title
    const add = (tag: string, text: string, into: Element = line) => {
      const node = document.createElement(tag)
      node.textContent = text
      into.append(node)
      return node
    }
    const marks = line.children[1]!
    if (item.rarity) add('em', item.rarity, marks)
    if (item.stay) {
      const stay = add('i', item.stay === 'keep' ? 'Keep' : 'This run', marks)
      stay.className = 'stay'
      stay.dataset.stay = item.stay
    }
    if (item.gain) add('q', '').innerHTML = item.gain
    if (item.text) {
      const note = add('small', item.text)
      if (!item.stay && /^\+[\d,]+$/.test(item.text)) note.className = 'live-amount'
    }
    return line
  })
  dialog.children[1]!.append(...lines)
  const footer = dialog.querySelector('footer')!
  footer.innerHTML = foot
  let resting = false
  const finish = (act: () => void) => {
    if (!resting || dialog.classList.contains('gone')) return
    dialog.classList.add('gone')
    live.leave(() => {
      dialog.close()
      dialog.remove()
      act()
    })
  }
  const buttons = actions.map(([label, act], i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = i ? 'secondary' : 'primary'
    button.textContent = label
    button.onclick = (event) => {
      event.stopPropagation()
      if (resting) finish(act)
      else live.skip()
    }
    return button
  })
  footer.append(...buttons)
  const advance = () => {
    if (!resting) live.skip()
    else if (actions.length === 1) finish(actions[0]![1])
  }
  dialog.onclick = advance
  dialog.oncancel = (event) => {
    event.preventDefault()
    if (!resting) return live.skip()
    // Escape is always the quiet way out: the last one.
    finish(actions.at(-1)![1])
  }
  dialog.onkeydown = (event) => {
    event.stopPropagation()
    if (event.repeat) event.preventDefault()
  }
  document.body.append(dialog)
  dialog.showModal()
  live.begin({
    items,
    climb: track?.climb,
    opened() {
      track?.remove()
      dialog.style.setProperty('--tint', tint)
      dialog.setAttribute('aria-label', title || items[0]!.title)
      head.children[1]!.textContent = title
      dialog.children[1]!.removeAttribute('aria-hidden')
      dialog.classList.add('opened')
    },
    lit: (i) => lines[i]!.classList.add('lit'),
    down: (i) => lines[i]!.classList.add('down'),
    rest() {
      resting = true
      dialog.classList.add('opened', 'landed')
      buttons[0]!.focus({ preventScroll: true })
    },
    bounds() {
      // The footer can wrap to two rows and the phone may have a notch.
      // Its final dimensions are already reserved while the lid is closed.
      return {
        top: Math.ceil(head.getBoundingClientRect().bottom) + 7,
        bottom: Math.ceil(dialog.getBoundingClientRect().bottom - footer.getBoundingClientRect().top) + 8,
        side: parseFloat(getComputedStyle(dialog).paddingLeft) || 10,
      }
    },
    seats(seats) {
      for (const [i, { x, y, size, room, caption }] of seats.entries()) {
        const { style } = lines[i]!
        style.width = room + 'px'
        style.maxHeight = caption + 'px'
        style.left = Math.round(x - room / 2) + 'px'
        style.top = Math.round(y + size * 0.56) + 'px'
      }
    },
  })
}
