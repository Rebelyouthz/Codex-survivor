// Standard Gamepad API indices. The Ally exposes an Xbox layout in Gamepad mode.
let selected = -1
export function activeGamepad() {
  const pads = navigator.getGamepads?.()
  if (!pads) return
  let first: Gamepad | undefined
  for (const pad of pads) {
    if (!pad?.connected) continue
    first ??= pad
    if (pad.index === selected) return pad
  }
  return first
}

type Point = { x: number; y: number }
const right = { x: 1, y: 0 },
  left = { x: -1, y: 0 },
  up = { x: 0, y: -1 },
  down = { x: 0, y: 1 }
function direction(pad: Gamepad) {
  const x = pad.axes[0] ?? 0,
    y = pad.axes[1] ?? 0
  if (pad.buttons[12]?.pressed) return up
  if (pad.buttons[13]?.pressed) return down
  if (pad.buttons[14]?.pressed) return left
  if (pad.buttons[15]?.pressed) return right
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.55) return
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? right : left) : y > 0 ? down : up
}

// Prefer controls in the same row/column even when adjacent cards have different widths.
export function distance(a: DOMRect, b: DOMRect, d: Point) {
  const dx = b.left - a.left + (b.width - a.width) / 2,
    dy = b.top - a.top + (b.height - a.height) / 2
  const forward = dx * d.x + dy * d.y
  if (forward < 4) return Infinity
  const sideways = Math.abs(dx * d.y - dy * d.x)
  const gap = sideways - (d.x ? (a.height + b.height) / 2 : (a.width + b.width) / 2)
  return forward + sideways * 0.55 + Math.max(0, gap) * 3.5
}

const focusables = 'button,input:not([type=hidden]),select,[role=button],summary'
function usable(el: HTMLElement) {
  return (
    el.isConnected &&
    !el.matches(':disabled,[aria-disabled=true]') &&
    !el.closest('[hidden],[inert]') &&
    !!el.getClientRects().length &&
    getComputedStyle(el).visibility !== 'hidden'
  )
}
function adjust(el: HTMLElement, step: number) {
  if (el instanceof HTMLInputElement && el.type === 'range') {
    if (step > 0) el.stepUp()
    else el.stepDown()
    el.dispatchEvent(new Event('input', { bubbles: true }))
  } else if (el instanceof HTMLSelectElement) {
    const count = el.options.length
    for (let i = 1; i <= count; i++) {
      const index = (el.selectedIndex + i * step + count) % count
      if (!el.options[index].disabled) {
        el.selectedIndex = index
        break
      }
    }
  } else return false
  el.dispatchEvent(new Event('change', { bubbles: true }))
  return true
}

function layer() {
  const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]')
  return (
    dialogs[dialogs.length - 1] ??
    document.querySelector<HTMLElement>('.studio-ident') ??
    document.querySelector<HTMLElement>('#modal:not([hidden])') ??
    document.querySelector<HTMLElement>('#camp:not([hidden]):not([inert]), #main-menu:not([hidden]):not([inert])')
  )
}

export class PadMenus {
  private previous = 0
  private panel: HTMLElement | null = null
  private cursor?: HTMLElement
  private held?: Point
  private next = 0
  private neutral = false
  private lastScroll = 0
  private lastInput = -1
  private readonly shortcut: (index: number) => void
  active = false

  constructor(shortcut: (index: number) => void) {
    this.shortcut = shortcut
    const release = () => this.switchTo(false)
    window.addEventListener('pointerdown', release, true)
    window.addEventListener('keydown', release, true)
    window.addEventListener('blur', () => {
      this.previous = -1
      this.neutral = true
    })
  }
  private switchTo(on: boolean) {
    if (this.active === on) return
    this.active = on
    document.documentElement.classList.toggle('using-pad', on)
    if (!on) this.mark()
  }
  private mark(item?: HTMLElement) {
    this.cursor?.classList.remove('pad-focus')
    this.cursor = item
    if (!item) return
    item.classList.add('pad-focus')
    item.focus({ preventScroll: true })
    if (item.hasAttribute('data-node')) {
      if (item.getAttribute('aria-pressed') !== 'true') item.click()
    } else item.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }
  private focusFirst(root: HTMLElement) {
    const current = document.activeElement
    const preferred = root.querySelector<HTMLElement>(
      '[data-action=start],[data-view=pause] [data-action=close],[data-card],.hideout-tab[aria-pressed=true],[data-node][aria-pressed=true],[data-action=story-next]',
    )
    if (
      current instanceof HTMLElement &&
      current.matches('[data-camp-action],.tablets [data-card],.card-voice-controls button') &&
      root.contains(current) &&
      usable(current)
    )
      this.mark(current)
    else if (preferred && usable(preferred)) this.mark(preferred)
    else if (current instanceof HTMLElement && root.contains(current) && current.matches(focusables) && usable(current))
      this.mark(current)
    else this.mark(Array.from(root.querySelectorAll<HTMLElement>(focusables)).find(usable))
  }
  private back(root: HTMLElement) {
    const yard = root.querySelector<HTMLButtonElement>('.practice-yard nav button:last-child')
    if (yard) return yard.click()
    if (root instanceof HTMLDialogElement) {
      if (root.matches('.system-alert')) return
      if (root.matches('.level-up,.loot-reveal')) {
        root.querySelector('button')?.click()
        return
      }
      if (root.dispatchEvent(new Event('cancel', { cancelable: true })) && root.open) root.close()
      return
    }
    const back = root.querySelector<HTMLButtonElement>(
      '[data-cancel-hand],[data-action=back],[data-action=walk],[data-action=close],[data-view=reset-profile] [data-action=settings],.studio-ident button',
    )
    back?.click()
  }
  private move(root: HTMLElement, d: Point | undefined, cycle: number) {
    const here = this.cursor
    if (!here) return
    if (!cycle && d?.x && adjust(here, d.x)) return
    const list = Array.from(root.querySelectorAll<HTMLElement>(focusables)).filter(usable)
    if (!list.length) return
    if (cycle) {
      this.mark(list[(list.indexOf(here) + cycle + list.length) % list.length])
      return
    }
    if (!d) return
    if (here.hasAttribute('data-branch') && d.y > 0) {
      here.click()
      this.mark(root.querySelector<HTMLElement>('[data-node][aria-pressed=true]') ?? here)
      return
    }
    const node = here.hasAttribute('data-node')
    const bounds = here.getBoundingClientRect()
    let score = Infinity,
      best: HTMLElement | undefined
    for (const option of list) {
      if (option === here || node !== option.hasAttribute('data-node')) continue
      const value = distance(bounds, option.getBoundingClientRect(), d)
      if (value < score) {
        score = value
        best = option
      }
    }
    if (best) this.mark(best)
    else if (node && d.y)
      this.mark(
        root.querySelector<HTMLElement>(
          d.y < 0 ? '[data-branch][aria-pressed=true]' : '[data-learn]:enabled,.lesson-open',
        ) ?? here,
      )
  }

  update(now: number) {
    if (document.hidden) return
    const pads = navigator.getGamepads?.()
    if (!pads) return
    let pad: Gamepad | undefined
    for (const candidate of pads) {
      if (!candidate?.connected) continue
      if (!pad || candidate.index === selected) pad = candidate
      if (candidate.buttons.some((b) => b.pressed) || candidate.axes.some((axis) => Math.abs(axis) > 0.42)) {
        pad = candidate
        break
      }
    }
    if (!pad) {
      if (selected !== -1) {
        selected = -1
        this.previous = 0
        if (this.active && !this.panel) this.shortcut(9)
        this.switchTo(false)
      }
      return
    }
    if (pad.index !== selected) {
      this.previous = 0
      selected = pad.index
    }
    let bits = 0
    for (let i = 0; i < Math.min(pad.buttons.length, 16); i++) if (pad.buttons[i].pressed) bits |= 1 << i
    const edge = bits & ~this.previous
    this.previous = bits
    const axis = pad.axes.some((v) => Math.abs(v) > 0.42)
    if (edge || (axis && this.lastInput !== selected)) this.switchTo(true)
    this.lastInput = axis ? selected : -1
    if (!this.active) return
    const root = layer()
    const d = direction(pad)
    if (root !== this.panel) {
      this.panel = root
      this.mark()
      this.held = undefined
      this.neutral = !!d
    }
    // While inside the gate A is a strike, never a click on the exit.
    if (root?.id === 'sun-gate') {
      this.mark()
      if (edge & 2) root.querySelector<HTMLElement>('.sunexit')?.click()
      else if (edge & 1) root.querySelector<HTMLElement>('.sunpanel:not([hidden]) button:not([hidden])')?.click()
      return
    }
    if (!root) {
      for (const index of [9, 8, 12, 13, 14, 15])
        if (edge & (1 << index)) {
          this.shortcut(index)
          break
        }
      return
    }
    if (
      !this.cursor ||
      !this.cursor.isConnected ||
      !root.contains(this.cursor) ||
      this.cursor.matches(':disabled') ||
      (this.cursor !== document.activeElement && this.cursor.closest('.card-voice-controls')) ||
      this.cursor.closest('[inert]') ||
      this.cursor.closest('[hidden]')
    )
      this.focusFirst(root)
    if (edge & 2 || (edge & 512 && root.querySelector('[data-view=pause]'))) {
      this.back(root)
      return
    }
    if (edge & 1) {
      const item = this.cursor
      if (item && usable(item)) {
        if (item instanceof HTMLSelectElement) adjust(item, 1)
        else item.click()
      }
      return
    }
    if (root.matches('.star-map')) {
      if (edge & 4) {
        root.querySelector<HTMLElement>('.lesson-open')?.click()
        return
      }
      if (edge & 8) {
        root.querySelector<HTMLElement>('[data-learn]:enabled')?.click()
        return
      }
    }
    const cycle = edge & 16 ? -1 : edge & 32 ? 1 : 0
    if (cycle) {
      this.move(root, undefined, cycle)
      return
    }
    if (!d) {
      this.neutral = false
      this.held = undefined
    } else if (!this.neutral && (d !== this.held || now >= this.next)) {
      this.next = now + (this.held === d ? 145 : 360)
      this.held = d
      this.move(root, d, 0)
    }
    const y = pad.axes[3] ?? 0
    if (Math.abs(y) > 0.35 && now - this.lastScroll > 16) {
      this.lastScroll = now
      let area = this.cursor?.parentElement
      while (area && area !== root && area.scrollHeight <= area.clientHeight + 1) area = area.parentElement
      if (!area || area.scrollHeight <= area.clientHeight + 1)
        area = Array.from(root.querySelectorAll<HTMLElement>('*')).find(
          (x) => x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY),
        )
      area?.scrollBy(0, y * 17)
    }
  }
}
