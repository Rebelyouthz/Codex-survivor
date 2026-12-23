import { runeRing } from './crossroads.ts'

/**
 * How anything precious arrives. Its colour shows first and its shape is only a shadow: it flies up out of
 * whatever held it, the runes close round it and name its grade, the light breaks, and then it comes down
 * with its full weight. Chests, the Reliquary and the lucky finds all share this one.
 */
export type AscentCue = 'rise' | 'grade' | 'reveal' | 'land'
export type Ascent = {
  /** The dialog or panel it fills. */
  host: HTMLElement
  /** What it flies out of. */
  from: Element
  /** Ready markup of the picture. */
  icon: string
  tint: string
  grade: string
  /** 0 for Common to 5 for Mythical (6 where Relic counts). Better things take longer and burn brighter. */
  weight: number
  kicker: string
  title: string
  text: string
  /** The buttons that wait below it. The first is the one to press. */
  actions: [label: string, act: () => void][]
  cue: (step: AscentCue, weight: number) => void
  sparks: (layer: HTMLElement, anchor: Element, color: string, count: number) => void
  still: boolean
}
/** When each thing happens, in milliseconds. */
export function ascentBeats(weight: number) {
  const reveal = 1020 + weight * 70
  const land = reveal + 560 + weight * 60
  return { rise: 90, grade: 470, reveal, land, end: land + 420 }
}

export function ascend(a: Ascent) {
  const stage = document.createElement('div')
  stage.className = 'ascent'
  stage.style.setProperty('--tint', a.tint)
  stage.dataset.weight = String(a.weight)
  stage.innerHTML = `<i class="ascent-dark"></i><i class="ascent-beam"></i>
    <div class="ascent-ring" aria-hidden="true">${runeRing}${runeRing}<i></i></div>
    <b class="ascent-grade" aria-hidden="true"></b>
    <div class="ascent-item" aria-hidden="true"><i class="ascent-shadow"></i><span class="ascent-dim">${a.icon}</span><span class="ascent-lit">${a.icon}</span></div>
    <div class="ascent-text" role="status"><small></small><h3></h3><em></em><p></p></div>
    <div class="ascent-actions"></div><div class="ascent-layer" aria-hidden="true"></div>`
  const find = <T extends HTMLElement>(name: string) => stage.querySelector<T>('.ascent-' + name)!
  const item = find('item'),
    layer = find('layer'),
    text = find('text'),
    actions = find('actions')
  find('grade').textContent = a.grade
  a.host.append(stage)
  const timers: ReturnType<typeof setTimeout>[] = []
  const runs: Animation[] = []
  let landed = false
  let focus: HTMLButtonElement | undefined
  const leave = (act: () => void) => {
    stage.remove()
    act()
  }
  for (const [i, [label, act]] of a.actions.entries()) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = i ? 'secondary' : 'primary'
    button.textContent = label
    button.onclick = (event) => {
      event.stopPropagation()
      leave(act)
    }
    actions.append(button)
    focus ??= button
  }
  /** Everything at rest: also where a tap takes her, and where reduced motion begins. */
  const settle = () => {
    if (landed) return
    landed = true
    timers.forEach(clearTimeout)
    for (const run of runs) run.cancel()
    stage.classList.add('landed')
    text.children[0]!.textContent = a.kicker
    text.children[1]!.textContent = a.title
    text.children[2]!.textContent = a.grade
    text.children[3]!.textContent = a.text
    focus?.focus({ preventScroll: true })
  }
  stage.onclick = () => {
    if (landed) return
    a.cue('reveal', a.weight)
    settle()
  }
  if (a.still || document.hidden) {
    settle()
    return settle
  }
  const box = stage.getBoundingClientRect()
  const source = a.from.getBoundingClientRect()
  const rest = item.getBoundingClientRect()
  // Where it starts and how high it hangs, seen from the place it will rest.
  const x = source.left + source.width / 2 - (rest.left + rest.width / 2)
  const y = source.top + source.height / 2 - (rest.top + rest.height / 2)
  const high = -Math.min(rest.height * 0.5, Math.max(0, rest.top - box.top - 30))
  const beam = find('beam')
  beam.style.left = source.left + source.width / 2 - box.left + 'px'
  beam.style.bottom = box.bottom - source.top - source.height / 2 + 'px'
  const beats = ascentBeats(a.weight)
  const run = (el: Element, frames: Keyframe[], duration: number, delay: number, easing = 'ease-out') =>
    runs.push(el.animate(frames, { duration, delay, easing, fill: 'both' }))
  run(find('dark'), [{ opacity: 0 }, { opacity: 1 }], 260, 0)
  run(
    beam,
    [
      { transform: 'translateX(-50%) scale(.2,0)', opacity: 0 },
      { transform: 'translateX(-50%) scale(1,1)', opacity: 1, offset: 0.24 },
      { transform: 'translateX(-50%) scale(.7,1)', opacity: 0.8, offset: 0.6 },
      { transform: 'translateX(-50%) scale(0,1)', opacity: 0 },
    ],
    beats.reveal,
    0,
  )
  run(
    item,
    [
      { transform: `translate(${x}px,${y}px) scale(.18) rotate(-40deg)`, opacity: 0 },
      { transform: `translate(${x * 0.72}px,${y * 0.45}px) scale(.62) rotate(-14deg)`, opacity: 1, offset: 0.2 },
      { transform: `translate(0,${high * 1.12}px) scale(1.12) rotate(4deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(0,${high}px) scale(1) rotate(0)`, opacity: 1 },
    ],
    beats.reveal - beats.rise,
    beats.rise,
    'cubic-bezier(.2,.7,.3,1)',
  )
  const ring = find('ring')
  run(
    ring,
    [
      { transform: `translateY(${high}px) scale(.15) rotate(-80deg)`, opacity: 0 },
      { transform: `translateY(${high}px) scale(1.1) rotate(6deg)`, opacity: 1, offset: 0.55 },
      { transform: `translateY(${high}px) scale(1) rotate(0)`, opacity: 1 },
    ],
    beats.reveal - beats.grade + 60,
    beats.grade,
  )
  run(
    find('grade'),
    [
      { transform: 'scale(2.1)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1, offset: 0.35 },
      { transform: 'scale(1)', opacity: 1, offset: 0.8 },
      { transform: 'scale(.96)', opacity: 0 },
    ],
    beats.land - beats.grade,
    beats.grade,
  )
  run(find('lit'), [{ opacity: 0 }, { opacity: 1 }], 130, beats.reveal)
  const at = (time: number, act: () => void) => timers.push(setTimeout(act, time))
  at(beats.rise, () => a.cue('rise', a.weight))
  at(beats.grade, () => a.cue('grade', a.weight))
  at(beats.reveal, () => {
    a.cue('reveal', a.weight)
    stage.classList.add('revealed')
    a.sparks(layer, item, a.tint, 12 + a.weight * 9)
    // From here it falls: a held breath at the top, then faster and faster.
    run(
      item,
      [
        { transform: `translate(0,${high}px) scale(1)`, easing: 'ease-out' },
        { transform: `translate(0,${high * 1.16}px) scale(1.16)`, offset: 0.5, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'translate(0,0) scale(1)' },
      ],
      beats.land - beats.reveal,
      0,
      'linear',
    )
    run(
      ring,
      [{ transform: `translateY(${high}px)` }, { transform: 'translateY(0)' }],
      beats.land - beats.reveal,
      0,
      'cubic-bezier(.6,0,.9,.5)',
    )
  })
  at(beats.land, () => {
    a.cue('land', a.weight)
    a.sparks(layer, item, '#fff3cf', 8 + a.weight * 4)
    settle()
    item.animate(
      [
        { transform: 'translateY(0) scale(1.16,.82)' },
        { transform: 'translateY(-5%) scale(.95,1.07)', offset: 0.4 },
        { transform: 'translateY(0) scale(1.02,.98)', offset: 0.72 },
        { transform: 'none' },
      ],
      { duration: 400, easing: 'ease-out' },
    )
    for (const [i, line] of [...text.children, actions].entries())
      line.animate(
        [
          { opacity: 0, transform: 'translateY(9px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 260,
          delay: 60 + i * 60,
          easing: 'ease-out',
          fill: 'backwards',
        },
      )
  })
  return settle
}
