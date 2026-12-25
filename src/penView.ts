import { lootIcon } from './rewards.ts'
import { VAULT } from './combat.ts'
import { cardMetric } from './presentation.ts'
import { calls, instincts, lesson, bearing, type Card } from './penDrill.ts'
import { fetchCos, laneHalf, fellMargin } from './packTactics.ts'
import { MAX_RANK } from './refinement.ts'

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const part = document.createElement(tag)
  part.className = cls
  part.textContent = text
  return part
}
function button(cls: string, label: string, act: () => void) {
  const b = el('button', cls, label)
  b.type = 'button'
  b.onclick = act
  return b
}
function art(key: string) {
  const icon = el('span', 'pen-icon')
  icon.innerHTML = lootIcon(key)
  icon.setAttribute('aria-hidden', 'true')
  return icon
}
const post =
  '<svg viewBox="0 0 56 56" aria-hidden="true"><path stroke="#562918" stroke-width="8" d="M28 22V54M5 25H51"/><path stroke="#d4a36a" stroke-width="4" d="M28 18V53M5 24H51"/><path fill="#d79e51" stroke="#351f18" stroke-width="2" d="M19 21L18 8L24 4L35 6L38 15L34 21L42 25L37 42L18 42L14 26Z"/><path fill="#96613b" d="M29 5L36 8L37 15L34 21L29 21L33 13Z"/><path fill="none" stroke="#623318" stroke-width="2" d="M19 13H37M16 28L37 34M19 39L39 26M20 20L35 21"/><circle cx="28" cy="31" r="10" fill="#9b3925" stroke="#ffda91" stroke-width="2"/><circle cx="28" cy="31" r="4" fill="#ffe0a6"/></svg>'
const wing =
  '<svg viewBox="0 0 56 56" aria-hidden="true"><path stroke="#111719" stroke-width="2" fill="#c0d2df" d="M26 43L20 33L9 30L15 27L4 22L10 21L1 7L17 14L27 25L39 14L55 7L46 21L52 22L41 27L47 30L36 33L30 43Z"/><path fill="#526688" d="M6 12L22 22L27 35L16 26L21 27ZM50 12L35 22L29 35L40 26L35 27Z"/><path fill="#252127" d="M28 16L35 25L30 37L35 49L28 45L21 49L26 37L21 25Z"/><path fill="#ffb157" d="M23 25L28 27L33 25L28 33Z"/></svg>'
const dial = Array.from(
  { length: 48 },
  (_, i) => '<path d="M0 -155v' + (i % 4 ? 4 : 9) + '" transform="rotate(' + i * 7.5 + ')" />',
).join('')
const def = (id: Card) => VAULT.find((c) => c.id === id)!

export function openPen(name: string, face: HTMLElement) {
  const dialog = el('dialog', 'flight-pen')
  dialog.setAttribute('aria-label', 'Companion practice')
  const header = el('header')
  const title = el('div')
  title.append(el('small', '', 'HATCHERY  /  PRACTICE'), el('h2', '', name))
  const close = button('pen-close', '×', () => dialog.close())
  close.setAttribute('aria-label', 'Close practice')
  header.append(title, close)
  const layout = el('div', 'pen-layout'),
    controls = el('div', 'pen-deck'),
    field = el('div', 'pen-field')
  const board = el('div', 'pen-arena')
  const compass = el('div', 'pen-dial')
  compass.innerHTML =
    '<svg viewBox="-160 -160 320 320" aria-hidden="true"><g fill="none" stroke="#c6a567" stroke-width=".8"><circle r="157"/><circle r="144" opacity=".6"/>' +
    dial +
    '</g><g stroke="#91bfc1" fill="none" stroke-dasharray="2 6" opacity=".38"><circle r="98"/><circle r="49"/><path d="M0 -140V140M-140 0H140"/></g></svg>'
  const sector = el('div', 'pen-sector')
  const avatar = el('div', 'pen-avatar')
  avatar.append(face)
  const stat = el('div', 'pen-stat'),
    tip = el('p', 'pen-tip')
  tip.setAttribute('role', 'status')
  const actions = el('div', 'pen-actions')
  const choices = new Map<Card, HTMLButtonElement>()
  let active: Card = 'fetch-find',
    rank = 1,
    round = 0,
    aim = -90,
    done = false
  let drill = lesson(active, rank, round)
  const tokens: HTMLButtonElement[] = []
  const score = new Set<Card>()
  const progress = el('small', 'pen-progress')
  const level = el('select')
  level.setAttribute('aria-label', 'Practice rank')
  for (let i = 1; i <= MAX_RANK; i++) level.add(new Option('Rank ' + i, String(i)))
  level.onchange = () => {
    rank = Number(level.value)
    reset()
  }
  const strip = el('div', 'pen-strip')
  strip.append(progress, level)
  controls.append(strip)
  for (const [label, cards] of [
    ['Command · Aim & call', calls],
    ['Reaction · Automatic', instincts],
  ] as const) {
    const row = el('div', 'pen-row')
    for (const id of cards) {
      const b = button('', '', () => {
        active = id
        round = 0
        reset()
      })
      b.append(art(id), el('span', '', def(id).title))
      choices.set(id, b)
      row.append(b)
    }
    controls.append(el('h3', '', label), row)
  }
  controls.append(
    el('p', 'pen-cost', 'Tap to aim, then call. Reactions trigger on their own. Practice is free and gives no loot.'),
  )
  field.append(stat, board, tip, actions)
  layout.append(controls, field)
  dialog.append(header, layout)
  dialog.onclose = () => dialog.remove()
  function updateAim(next: number) {
    aim = next
    sector.style.transform = 'rotate(' + aim + 'deg)'
    if (!done) tip.textContent = drill.help
    tip.classList.remove('miss')
    for (const t of tokens) t.classList.remove('miss')
  }
  function apply(index = -1) {
    if (done) return
    const result = drill.resolve(aim, index)
    done = result.ok
    tip.textContent = result.text
    tip.className = 'pen-tip ' + (done ? 'success' : 'miss')
    for (const [i, t] of tokens.entries()) {
      t.classList.toggle('miss', !done && result.hits.includes(i))
      if (!done || !result.hits.includes(i)) continue
      t.classList.add('hit')
      const a = bearing(aim)
      const force = result.forces[i] || 0
      if (force) {
        t.style.left = parseFloat(t.style.left) - a.aimY * force * 0.9 + '%'
        t.style.top = parseFloat(t.style.top) + a.aimX * force * 0.9 + '%'
      } else if (active === 'fetch-find' || active === 'trail-nose') {
        t.style.left = t.style.top = '50%'
        t.classList.add('collected')
      }
    }
    if (!done) return
    score.add(active)
    mark()
    const next = button('pen-primary', 'Next formation', () => {
      round++
      reset()
    })
    actions.replaceChildren(next)
    next.focus({ preventScroll: true })
  }
  function mark() {
    progress.textContent = score.size + ' / 6 practised'
    for (const [id, b] of choices) {
      b.setAttribute('aria-pressed', String(id === active))
      b.classList.toggle('passed', score.has(id))
    }
  }
  function reset() {
    drill = lesson(active, rank, round)
    done = false
    mark()
    const c = def(active)
    stat.replaceChildren(
      el('strong', '', c.title),
      el('span', '', cardMetric({ ...c, level: rank - 1, nextLevel: rank }, {})),
    )
    tip.className = 'pen-tip'
    const { scale } = drill
    const length = drill.radius * scale
    const spread = length * Math.sqrt(1 - fetchCos ** 2)
    const depth = length * fetchCos
    const half = scale * (active === 'lead-home' ? laneHalf : fellMargin + 0.4)
    const shape =
      active === 'fetch-find'
        ? 'M0 0L' + -spread + ' ' + -depth + 'A' + length + ' ' + length + ' 0 0 1 ' + spread + ' ' + -depth + 'Z'
        : active === 'watch-eye'
          ? 'M-140 0A140 140 0 0 0 140 0Z'
          : active === 'trail-nose'
            ? 'M0 -140A140 140 0 1 1 0 140A140 140 0 1 1 0 -140'
            : active === 'wing-guard'
              ? ''
              : 'M' + -half + ' 0v' + -length + 'h' + 2 * half + 'v' + length + 'Z'
    sector.innerHTML =
      '<svg viewBox="-160 -160 320 320" aria-hidden="true"><path d="' +
      shape +
      '" fill="#43efd32b" stroke="#7eeed3" stroke-width="1.2"/>' +
      (drill.isCall || active === 'watch-eye'
        ? '<path d="M0 0V-133" stroke="#ffedbf" stroke-dasharray="4 4"/><path d="M-6 -126L0 -141L6 -126L0 -129Z" fill="#ffedbf"/>'
        : '') +
      '</svg>'
    board.replaceChildren(compass, sector, avatar)
    tokens.length = 0
    drill.markers.forEach((m, i) => {
      const b = button('pen-token', '', () => {
        if (done) return
        if (drill.isCall) updateAim((Math.atan2(m.x, -m.y) * 180) / Math.PI)
        else apply(i)
      })
      const icon =
        m.kind === 'grunt'
          ? post
          : m.kind === 'wing'
            ? wing
            : lootIcon(m.kind === 'find' ? 'armor' : m.kind === 'brute' ? 'block' : m.kind)
      b.innerHTML = icon
      b.title = m.label
      b.setAttribute(
        'aria-label',
        m.label + (i === drill.signal ? ' · ' + (active === 'wing-guard' ? 'Blocked' : 'Marked') : ''),
      )
      b.style.left = 50 + (m.x * scale) / 3.2 + '%'
      b.style.top = 50 + (m.y * scale) / 3.2 + '%'
      if (i === drill.signal) {
        b.classList.add('signal', active)
        b.append(el('b', '', active === 'wing-guard' ? '×' : active === 'watch-eye' ? '!' : '◆'))
      }
      tokens.push(b)
      board.append(b)
    })
    updateAim(drill.isCall ? drill.angle - 90 : drill.angle)
    if (drill.isCall) {
      const left = button('', '↶', () => updateAim(aim - 15)),
        right = button('', '↷', () => updateAim(aim + 15))
      left.setAttribute('aria-label', 'Turn left')
      right.setAttribute('aria-label', 'Turn right')
      actions.replaceChildren(
        left,
        button('pen-primary', 'Call · ' + c.title, () => apply()),
        right,
      )
    } else
      actions.replaceChildren(
        button('', 'Rotate formation', () => {
          round++
          reset()
        }),
      )
  }
  board.onclick = (e) => {
    if (done || !drill.isCall || (e.target as Element).closest('button')) return
    const r = board.getBoundingClientRect()
    updateAim((Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) / Math.PI)
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.target === level || done || !drill.isCall) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      updateAim(aim + (e.key === 'ArrowLeft' ? -15 : 15))
    }
  }
  reset()
  document.body.append(dialog)
  dialog.showModal()
}
