import * as T from 'three'
import { BUILDINGS, type Building } from './progression.ts'
import { lootIcon } from './rewards.ts'
import { DEPARTURE, departureDial } from './campDeparture.ts'
export { DEPARTURE, atDeparture } from './campDeparture.ts'

type Place = { x: number; y: number }
const landmarks = {
  deploy: ['Expedition', 'Choose route', DEPARTURE.reach],
  skills: ['Skills', 'Learn', 1.1],
  reliquary: ['Reliquary', 'Inspect', 1.35],
  trader: ['Inez', 'Trade', 2.4],
} as const
export type CampDestination = Building | keyof typeof landmarks
const actions: Record<Building, string> = {
  hearth: 'Quests', home: 'Train', forge: 'Craft', questboard: 'Decode', stash: 'Equip',
  shop: 'Trade', hatchery: 'Tend', ripperdoc: 'Install', observatory: 'Research',
}

const compass = `<svg viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="13" fill="#133638" stroke="#efbc71" stroke-width="2"/>
  <path d="M16 4l2 10 10 2-10 2-2 10-2-10L4 16l10-2Z" fill="#ffe5a0"/>
  <path d="M5 27l8-14 6 6Z" fill="#82e8d7"/><path d="M27 5l-8 14-6-6Z" fill="#ff6d40"/>
  <circle cx="16" cy="16" r="2" fill="#fff3cd"/>
</svg>`
const tree = `<svg viewBox="0 0 32 32" aria-hidden="true">
  <path d="M5 10 16 2l11 8v9l-11 5-11-5Z" fill="#348c70"/>
  <path d="M16 29V8m0 14L7 12m9 10 9-10" stroke="#ffda91" stroke-width="3" fill="none"/>
  <path d="M16 2l4 5-4 5-4-5Zm-9 6 4 4-4 4-4-4Zm18 0 4 4-4 4-4-4Z" fill="#bfffe7"/>
</svg>`

/**
 * Project in display pixels, including during the high opening shot. When the
 * destination slips offscreen, stop at the edge of the playable area. Leave the
 * arrow, Liv's head and hold meter in a clear corridor through the middle.
 */
export function signPosition(
  camera: T.Camera, width: number, height: number, hero: Place, goal: Place, out: T.Vector3,
) {
  const short = height < 540
  const side = short ? 158 : 86
  const top = short ? 144 : width < 600 ? 166 : 194
  const bottom = height - (short ? 112 : Math.min(height * 0.3, 195))
  if (bottom < top || width < side * 2) return false
  // Anchor just above the far rim so the compass needle and doorstep stay visible.
  out.set(goal.x, 0.07, goal.y - 0.95).project(camera)
  if (out.z > 1 || out.z < -1) return false
  let x = T.MathUtils.clamp((1 + out.x) * width / 2, side, width - side)
  let y = T.MathUtils.clamp((1 - out.y) * height / 2 - 30, top, bottom)
  out.set(hero.x, 0.82, hero.y).project(camera)
  const cx = (1 + out.x) * width / 2
  const cy = (1 - out.y) * height / 2
  const radius = Math.min(84, height * 0.128, width * 0.2)
  const angle = Math.atan2(goal.x - hero.x, (hero.y - goal.y) * 0.87)
  const arrowX = cx + Math.sin(angle) * radius
  const arrowY = cy - Math.cos(angle) * radius
  out.set(hero.x, 2.25, hero.y).project(camera)
  const head = (1 - out.y) * height / 2 - 36
  const overlaps =
    (Math.abs(x - cx) < 116 && y > head && y < cy + 64) ||
    (Math.abs(x - arrowX) < 101 && Math.abs(y - arrowY) < 48)
  if (overlaps) {
    const above = Math.min(head, arrowY - 49)
    const below = Math.max(cy + 65, arrowY + 49)
    const left = Math.min(cx - 118, arrowX - 102)
    const right = Math.max(cx + 118, arrowX + 102)
    // A 568 × 320 screen leaves only 141 px beside the arrow. Above the
    // thumb controls a full-width plate still fits inside that margin.
    const inset = short && y <= height - 165 ? 136 : side
    if (goal.x < hero.x && left >= inset) x = left
    else if (goal.x >= hero.x && right <= width - inset) x = right
    else if (above >= top && (goal.y <= hero.y || below > bottom)) y = above
    else if (below <= bottom && goal.y > hero.y) y = below
    else if (head >= top && arrowX - 102 >= side) { x = arrowX - 102; y = head }
    else if (head >= top && arrowX + 102 <= width - side) { x = arrowX + 102; y = head }
    else return false
  }
  out.set(Math.round(x), Math.round(y), 0)
  return true
}

export class CampWayfinding {
  private dial = departureDial()
  private layer: HTMLElement
  private sign = document.createElement('div')
  private icon = document.createElement('span')
  private title = document.createElement('b')
  private action = document.createElement('small')
  private point = new T.Vector3()
  private kind?: CampDestination
  private lastX = NaN
  private lastY = NaN

  constructor(scene: T.Scene, layer: HTMLElement) {
    this.dial.visible = false
    scene.add(this.dial)
    this.layer = layer
    this.sign.className = 'camp-wayfinding'
    this.sign.hidden = true
    this.sign.append(this.icon, this.title, this.action)
    // FieldView replaces its own children on each bind.
    layer.after(this.sign)
  }

  update(
    active: boolean, camera: T.Camera, width: number, height: number, hero: Place,
    goal?: Place, kind?: CampDestination, verb?: string,
  ) {
    this.dial.visible = active
    const site = kind && Object.hasOwn(landmarks, kind) ? landmarks[kind as keyof typeof landmarks] : undefined
    const visible = active && goal && kind && (site || Object.hasOwn(BUILDINGS, kind)) &&
      Math.hypot(goal.x - hero.x, goal.y - hero.y) >= (site?.[2] ?? 2.05) &&
      signPosition(camera, width, height, hero, goal, this.point) &&
      // The pinned recipe already names this building. Only put a second
      // name at the actual doorstep if it clears the top HUD and work hint.
      (verb !== 'Build' || this.point.y > 222 || this.point.x > (width < 600 ? width : 422))
    if (this.sign.hidden === !!visible) {
      this.sign.hidden = !visible
      this.layer.toggleAttribute('data-wayfinding', !!visible)
    }
    if (!visible || !kind) return
    if (this.kind !== kind) {
      this.kind = kind
      this.icon.innerHTML = kind === 'deploy' ? compass : kind === 'skills' ? tree :
        lootIcon(kind === 'trader' ? 'shop' : kind === 'reliquary' ? 'essence' : kind)
      this.title.textContent = site?.[0] ?? BUILDINGS[kind as Building].label
    }
    const action = verb || site?.[1] || actions[kind as Building]
    if (this.action.textContent !== action) this.action.textContent = action
    const { x, y } = this.point
    if (x !== this.lastX || y !== this.lastY) {
      this.sign.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      this.lastX = x
      this.lastY = y
    }
  }
}
