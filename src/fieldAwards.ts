import type { CombatSim } from './combat.ts'
import type { Camera } from 'three'
import { Vector3 } from 'three'

type Message = { key: string; title: string; detail: string; art: string; caption: string }
type Entry = Message & { age: number; shown: number }

// All lifetimes use active play time. An interrupted plate goes straight to
// the log, so a moving threat can't make it flash in and out of existence.
export class AwardQueue {
  readonly log: Entry[] = []
  private pending: Entry[] = []
  get busy() { return this.pending.length > 0 }
  add(message: Message) {
    if (this.log.some(item => item.key === message.key)) return
    const entry = { ...message, age: 0, shown: 0 }
    this.log.unshift(entry)
    if (this.log.length > 24) this.log.pop()
    if (this.pending.length < 5) this.pending.push(entry)
  }
  clear() {
    this.log.length = this.pending.length = 0
  }
  step(dt: number, safe: boolean) {
    for (const item of this.pending) item.age += dt
    while (this.busy) {
      const first = this.pending[0]
      if (first.shown >= 2 || (!first.shown && first.age >= 10) || (first.shown && !safe)) {
        this.pending.shift()
        continue
      }
      if (!safe) return
      first.shown += dt
      return first
    }
  }
}

type Box = Pick<DOMRect, 'top' | 'left' | 'right' | 'bottom'>
export function overlaps(a: Box, b: Box, margin = 8) {
  return a.left < b.right + margin && a.right + margin > b.left &&
    a.top < b.bottom + margin && a.bottom + margin > b.top
}

export function awardSlot(width: number, height: number, left: number, top: number, blocked: Box[]) {
  // Left rail only. On short screens preserve the centre and the controls.
  const right = left + 174
  if (right + 8 > width) return
  const limit = height * (width > height ? .46 : .37)
  while (top + 46 <= limit) {
    const rect = { left, right, top, bottom: top + 46 }
    const hit = blocked.find(r => overlaps(rect, r))
    if (!hit) return rect
    top = Math.ceil(hit.bottom + 8)
  }
}

export function fieldAwards(hud: HTMLElement) {
  const queue = new AwardQueue()
  const plate = document.createElement('div')
  plate.id = 'field-award'
  plate.setAttribute('role','status')
  plate.hidden = true
  hud.append(plate)
  const point = new Vector3()
  let rect: Box | undefined, width = 0, height = 0
  let dirty = true, last: Entry | undefined
  const obstacles = [...hud.querySelectorAll<HTMLElement>(
    '.hud-top, #quest-panel, #build-tray, .hud-score, #carry, #finds, #echo-track, .hud-bottom, #field-stock, #charge-hud',
  )]
  const urgent = [...hud.querySelectorAll<HTMLElement>(
    '#tempo-cue, #notification, #level-flash, #work, #boss-hud, #pursuit, #training-progress',
  )]
  const guide = hud.querySelector<HTMLElement>('#guide-arrow')!
  const resize = new ResizeObserver(() => { dirty = true })
  for (const node of [hud, ...obstacles]) resize.observe(node)
  function measure() {
    const bounds = hud.getBoundingClientRect()
    width = bounds.width
    height = bounds.height
    const boxes = obstacles.map(o => o.getBoundingClientRect()).filter(r => r.width && r.height)
    rect = awardSlot(width, height, Math.max(12, Math.ceil(boxes[0]?.left ?? 0)), Math.ceil(boxes[0]?.bottom ?? 0) + 8, boxes)
    dirty = false
  }
  function free(sim: CombatSim, camera: Camera) {
    if (sim.status !== 'active' || sim.finale || sim.guardian?.cinematic || sim.guardian?.finishing ||
        sim.burrow.grip.active || urgent.some(o => !o.hidden)) return false
    if (dirty) measure()
    if (!rect || (!guide.hidden && overlaps(rect, guide.getBoundingClientRect()))) return false
    function near(x: number, z: number, y: number, margin: number) {
      point.set(x,z,y).project(camera)
      if (point.z > 1 || point.z < -1) return false
      const px = (point.x + 1) * width * .5, py = (1 - point.y) * height * .5
      return px + margin >= rect!.left && px - margin <= rect!.right &&
        py + margin >= rect!.top && py - margin <= rect!.bottom
    }
    const p = sim.player
    for (let i=0; i<=14; i++)
      if (near(p.x + p.aimX*i, 1, p.y + p.aimY*i, i ? 36 : 74)) return false
    for (const blast of sim.blasts)
      if (blast.at && near(blast.x, 0, blast.y, 36 + blast.radius*52)) return false
    for (const trap of sim.traps)
      if (trap.litAt && near(trap.x, 0, trap.y, 125)) return false
    for (const e of sim.enemies)
      if (e.active && near(e.x, e.z + 1, e.y, 56 + e.radius*45)) return false
    for (let i=sim.nextProjectile(0); i>=0; i=sim.nextProjectile(i+1)) {
      const shot = sim.projectiles[i]
      if (!shot.friendly && near(shot.x, shot.z, shot.y, 32 + shot.radius*45)) return false
    }
    return true
  }
  function hide() { plate.hidden = true; last = undefined }
  return {
    queue, hide,
    clear() { hide(); queue.clear(); dirty = true },
    tick(sim: CombatSim, camera: Camera, dt: number) {
      if (!queue.busy && !last) return
      const item = queue.step(dt, free(sim,camera))
      if (!rect || !item) return hide()
      if (last === item && plate.style.top === rect.top+'px' && plate.style.left === rect.left+'px') return
      plate.style.left = rect.left+'px'
      plate.style.top = rect.top+'px'
      if (last !== item) {
        plate.innerHTML = '<i aria-hidden="true">'+item.art+'</i><div><b></b><small></small></div>'
        plate.querySelector('b')!.textContent = item.title
        plate.querySelector('small')!.textContent = item.caption
        last = item
      }
      plate.hidden = false
    },
    history(body: Element) {
      if (!queue.log.length) return
      const section = document.createElement('details')
      section.className = 'award-history'
      section.innerHTML = '<summary>Field log · '+queue.log.length+'</summary>'
      // A toast can be suppressed by danger. Reuse its exact image when
      // the player opens the log, without building any hidden SVG trees.
      section.ontoggle = () => {
        if (!section.open) return
        section.ontoggle = null
        for (const item of queue.log) {
          const row = document.createElement('article')
          row.innerHTML = '<i aria-hidden="true">' + item.art + '</i><div><b></b><p></p></div>'
          row.querySelector('b')!.textContent = item.title
          row.querySelector('p')!.textContent = item.detail
          section.append(row)
        }
      }
      body.prepend(section)
    },
  }
}
