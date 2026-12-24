import { ascend, type Ascent, type AscentCue } from './ascend.ts'
import type { SlotMachine } from './machineView.ts'
import { artifacts, describeArtifact, familyOf, gradeOf, grades, placesAt } from './coffer.ts'
import { FEATS } from './feats.ts'
import type { Progression } from './progression.ts'
import {
  alike,
  best,
  LAMPS,
  prizeGrade,
  PUSH_PAIR,
  PUSH_THIRD,
  relicPowers,
  SPIN_ODDS,
  temperOf,
  TRIPLE_ODDS,
  PAIR_ODDS,
  type Spin,
} from './reliquary.ts'
import { lootIcon } from './rewards.ts'

/** The Reliquary up close: three wheels, ten lamps, a lever and a crack that shows the grade before anything else. */
export type SlotCue = 'lever' | 'tick' | 'stop' | 'tense' | AscentCue
type Bench = {
  game: Progression
  tints: readonly string[]
  cue: (what: SlotCue, grade: number) => void
  sparks: Ascent['sparks']
  /** Where the arrival is shown: the whole screen, not the frame. */
  host: HTMLElement
  still: boolean
  /** The machine in the camp. With it the page only holds the words and the buttons. */
  machine?: SlotMachine
  /** And what she keeps flies out of its tray. */
  arrive?: (kept: Kept) => void
}
export type Kept = Pick<Ascent, 'tint' | 'kicker' | 'title' | 'text' | 'actions'> & {
  id: number
  grade: number
  rarity: string
}
const FACES = 15
/** How long each wheel runs. The last one fights when the first two agree. */
export const wheelTimes = (reels: Spin['reels']) => [1050, 1550, reels[0] === reels[1] ? 3500 : 2100] as const

const crown = `<svg class="slot-crown" viewBox="0 0 360 92" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#24170f" d="M6 92V58Q40 14 118 10L180 0 242 10Q320 14 354 58V92Z"/>
  <path fill="#8a5a2d" d="M6 92V58Q40 14 118 10L180 0 242 10Q320 14 354 58V92H344V61Q312 24 240 19L180 10 120 19Q48 24 16 61V92Z"/>
  <path fill="#f0c677" d="M6 58Q40 14 118 10L180 0 242 10Q320 14 354 58L350 60Q316 19 241 14L180 4 119 14Q44 19 10 60Z"/>
  <path fill="#3b2716" d="M22 92V66Q54 32 124 27L180 20 236 27Q306 32 338 66V92Z"/>
</svg>`

const odds = `<details class="slot-odds"><summary>How it pays</summary><div>
    <p>Every turn gives you one artifact. Two alike raise its grade by one, three alike by two. You may push one wheel again in every turn.</p>
    <ul>${SPIN_ODDS.map((odds, i) => `<li data-grade="${i}"><span>${grades[i]}</span><b>${odds}%</b></li>`).join('')}</ul>
    <p>Two alike: ${PAIR_ODDS * 100}%. Three alike: ${TRIPLE_ODDS * 100}%, and certain when all ten lamps are lit. A pushed wheel finds a third alike in ${PUSH_THIRD * 100}% of cases and a pair in ${PUSH_PAIR * 100}%.</p>
    <p>You earn one token for every map you clear and for every Endless milestone from the fourth minute.</p>
  </div></details>`

/** What lies over the machine in the camp: names and buttons under the wheels, and the way on at the foot. */
export function liveSlotMarkup() {
  return `<header><small>THE RELIQUARY</small><h2 id="slot-heading">Turn the wheels</h2></header>
  <div class="slot" data-state="idle">
    <ol class="slot-lamps">${'<li></li>'.repeat(LAMPS)}</ol>
    <div class="slot-wheels">${'<div class="slot-wheel"><div class="slot-pick"><b></b><em></em></div></div>'.repeat(3)}</div>
    <button type="button" class="slot-lever" aria-label="Pull the lever"></button>
    <div class="slot-foot"><div class="slot-tray"><span role="status"></span></div><div class="slot-acts"></div>
      <div class="slot-rest">${odds}<button type="button" class="secondary slot-back">Back</button></div></div>
  </div>`
}

export function slotMarkup() {
  return `<span class="kicker">THE RELIQUARY</span><h2 id="modal-heading">Turn the wheels</h2>
  <div class="slot" data-state="idle">
    <div class="slot-top">${crown}<ol class="slot-lamps">${'<li></li>'.repeat(LAMPS)}</ol><span class="slot-eye"><i></i></span></div>
    <div class="slot-body">
      <div class="slot-wheels">${[0, 1, 2]
        .map(
          (i) =>
            `<div class="slot-wheel" data-wheel="${i}"><div class="slot-window"><div class="slot-strip"></div><i class="slot-glass"></i><i class="slot-frame"></i></div><div class="slot-pick"><b></b><em></em></div></div>`,
        )
        .join('')}</div>
      <ul class="slot-pay"><li><b>3</b>alike: two grades higher</li><li><b>2</b>alike: one grade higher</li><li><b>1</b>push in every turn</li></ul>
      <button type="button" class="slot-lever" aria-label="Pull the lever"><i><b></b></i></button>
    </div>
    <div class="slot-tray"><i class="slot-crack"></i><span role="status"></span></div>
  </div>
  <div class="slot-acts"></div>
  ${odds}
  <div class="modal-actions"><button type="button" class="secondary" data-action="close">Back</button></div>`
}

export function tendSlot(root: HTMLElement, bench: Bench) {
  const { game, tints, cue, still, machine } = bench
  const slot = root.querySelector<HTMLElement>('.slot')!
  const wheels = [...root.querySelectorAll<HTMLElement>('.slot-wheel')]
  const strips = wheels.map((wheel) => wheel.querySelector<HTMLElement>('.slot-strip')!)
  const lamps = [...root.querySelectorAll<HTMLElement>('.slot-lamps li')]
  const row = root.querySelector<HTMLElement>('.slot-lamps')!
  const lever = root.querySelector<HTMLButtonElement>('.slot-lever')!
  const line = root.querySelector<HTMLElement>('.slot-tray span')!
  const acts = root.querySelector<HTMLElement>('.slot-acts')!
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const box = () => game.state.coffer
  const later = (time: number, act: () => void) => {
    const id = setTimeout(() => {
      timers.delete(id)
      // The page may have been closed, or rebuilt, while the wheels ran.
      if (slot.isConnected && !bench.host.hidden) act()
    }, time)
    timers.add(id)
  }
  // What the wheels show while nobody has turned them.
  let shown: number[] = [6, 12, 8]
  let hurry: (() => void) | undefined
  const face = (id: number) => `<span>${lootIcon('artifact-' + id)}</span>`
  const near = (id: number, step: number) => (id + step * 4 + artifacts.length * 4) % artifacts.length
  const rest = (i: number) => {
    if (machine) return machine.face(i, shown[i]!)
    strips[i]!.innerHTML = face(near(shown[i]!, 1)) + face(shown[i]!) + face(near(shown[i]!, -1))
    strips[i]!.style.transform = ''
  }
  const button = (label: string, act: () => void, kind = 'primary') => {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = kind
    el.innerHTML = label
    el.onclick = act
    return el
  }
  const setState = (state: 'idle' | 'turning' | 'choose') => {
    slot.dataset.state = state
    lever.disabled = state !== 'idle' || !box().tokens
  }
  const tense = (on: boolean) => {
    slot.classList.toggle('tense', on)
    machine?.tense(on)
  }
  const light = () => {
    const { dark } = box()
    machine?.lamps(dark)
    lamps.forEach((lamp, i) => lamp.classList.toggle('lit', i < dark))
    row.setAttribute(
      'aria-label',
      dark >= LAMPS - 1
        ? 'The next turn shows three alike'
        : dark + ' of ' + LAMPS + ' lamps lit. When all are lit, three alike are certain',
    )
  }

  /** Run one wheel to its artifact. The strip moves down, a little too far, and settles. */
  function run(i: number, id: number, time: number, done: () => void) {
    const strip = strips[i]!
    const wheel = wheels[i]!
    const old = shown[i]!
    shown[i] = id
    if (still) {
      rest(i)
      return done()
    }
    if (machine) {
      machine.run(i, id, time)
      wheel.classList.add('running')
      let over = false
      const land = () => {
        if (over) return
        over = true
        wheel.classList.remove('running')
        rest(i)
        done()
      }
      later(time, land)
      return land
    }
    let html = face(near(id, 1)) + face(id) + face(near(id, -1))
    for (let k = 3; k < FACES - 3; k++) html += face((id * 3 + k * 7 + i * 5) % artifacts.length)
    html += face(near(old, 1)) + face(old) + face(near(old, -1))
    strip.innerHTML = html
    wheel.classList.add('running')
    const at = (n: number) => `translateY(calc(var(--face) * ${(0.25 - n).toFixed(2)}))`
    const slow = time > 2600
    const motion = strip.animate(
      [
        { transform: at(FACES - 2), easing: 'ease-out' },
        {
          transform: at(FACES - 1.84),
          offset: 90 / time,
          easing: slow ? 'cubic-bezier(.12,.62,.2,1)' : 'cubic-bezier(.24,.5,.42,1)',
        },
        { transform: at(0.76), offset: 1 - 170 / time, easing: 'ease-in-out' },
        { transform: at(1) },
      ],
      { duration: time, fill: 'forwards' },
    )
    let over = false
    const land = () => {
      if (over) return
      over = true
      motion.cancel()
      wheel.classList.remove('running')
      wheel.classList.add('stopped')
      rest(i)
      done()
    }
    later(time, land)
    return land
  }

  function turn() {
    if (slot.dataset.state !== 'idle' || !game.spinReliquary()) return
    const { reels } = box().spin!
    cue('lever', 0)
    machine?.pull()
    machine?.glow()
    lever.classList.add('pulled')
    later(520, () => lever.classList.remove('pulled'))
    wheels.forEach((wheel) => wheel.classList.remove('alike', 'stopped'))
    setState('turning')
    line.textContent = 'The wheels turn…'
    const times = wheelTimes(reels)
    const lands: (void | (() => void))[] = []
    let left = 3
    const stop = (i: number) => {
      cue('stop', i === 2 ? 2 : 0)
      if (i === 1 && reels[0] === reels[1] && left > 1) {
        wheels[0]!.classList.add('alike')
        wheels[1]!.classList.add('alike')
        tense(true)
        machine?.glow(undefined, [true, true, false])
        line.textContent = 'Two alike. One wheel left…'
        cue('tense', 0)
      }
      if (!--left) choose()
    }
    for (const i of [0, 1, 2]) lands[i] = run(i, reels[i]!, times[i]!, () => stop(i))
    if (!still) {
      for (let at = 90, gap = 64; at < times[2] - 160; at += gap, gap *= 1.07) later(at, () => cue('tick', 0))
      // A tap on the machine stops the wheels at once.
      hurry = () => {
        timers.forEach(clearTimeout)
        timers.clear()
        lever.classList.remove('pulled')
        for (const land of lands) land?.()
      }
      acts.replaceChildren(button('Stop the wheels', () => hurry?.(), 'secondary'))
    }
  }

  function push(i: number) {
    const spin = box().spin
    if (slot.dataset.state !== 'choose' || !spin || !game.pushReliquary(i)) return
    const { reels } = box().spin!
    const others = [0, 1, 2].filter((k) => k !== i)
    const hope = reels[others[0]!] === reels[others[1]!]
    setState('turning')
    clearPicks()
    wheels[i]!.classList.remove('alike', 'stopped')
    tense(hope)
    machine?.pull()
    machine?.glow(
      undefined,
      [0, 1, 2].map((k) => hope && k !== i),
    )
    line.textContent = 'Once more…'
    cue('lever', 0)
    if (hope) cue('tense', 0)
    const time = hope ? 2900 : 1500
    const land = run(i, reels[i]!, time, () => {
      cue('stop', 1)
      choose()
    })
    for (let at = 90, gap = 70; at < time - 160; at += gap, gap *= 1.08) if (!still) later(at, () => cue('tick', 0))
    hurry = () => {
      timers.forEach(clearTimeout)
      timers.clear()
      land?.()
    }
    acts.replaceChildren(button('Stop the wheel', () => hurry?.(), 'secondary'))
  }

  const clearPicks = () => {
    for (const wheel of wheels) {
      const pick = wheel.querySelector('.slot-pick')!
      pick.children[0]!.textContent = ''
      pick.children[1]!.textContent = ''
      pick.children[1]!.className = ''
      pick.querySelectorAll('button').forEach((b) => b.remove())
    }
  }

  /** All wheels stand. The crack glows in the colour of what lies behind it, and she keeps one. */
  function choose() {
    const spin = box().spin
    if (!spin) return idle()
    hurry = undefined
    const same = best(spin)
    const top = Math.max(...[0, 1, 2].map((i) => prizeGrade(spin, i)))
    tense(false)
    machine?.glow(
      tints[top],
      [0, 1, 2].map((i) => alike(spin, i) > 1),
    )
    slot.style.setProperty('--glow', tints[top]!)
    setState('choose')
    clearPicks()
    line.textContent =
      same === 3
        ? 'Three alike! Two grades higher.'
        : same === 2
          ? 'Two alike. One grade higher.'
          : 'One prize. A single earns the shown grade.'
    for (const [i, wheel] of wheels.entries()) {
      const id = spin.reels[i]!
      const grade = prizeGrade(spin, i)
      const count = alike(spin, i)
      wheel.classList.toggle('alike', count > 1)
      wheel.style.setProperty('--tint', tints[grade]!)
      const pick = wheel.querySelector('.slot-pick')!
      pick.children[0]!.textContent = artifacts[id]![0]
      pick.children[1]!.textContent = grades[grade]!
      pick.children[1]!.className = box().ranks[id] ? '' : 'new'
      const keep = button('Select', () => {
        for(const other of wheels) other.querySelector('.slot-pick button')?.setAttribute('aria-pressed','false')
        keep.setAttribute('aria-pressed','true')
        acts.replaceChildren(button('Claim '+artifacts[id]![0]+' · '+grades[grade],()=>take(i)))
      })
      keep.setAttribute('aria-label', 'Select ' + artifacts[id]![0] + ', ' + grades[grade])
      pick.append(keep)
      if (!spin.pushed && same < 3) {
        const again = button('Push', () => push(i), 'secondary')
        again.setAttribute('aria-label', 'Push the wheel with ' + artifacts[id]![0] + ' again')
        pick.append(again)
      }
    }
    if (!still) {
      cue('grade', top)
      if (same > 1 && !machine) bench.sparks(bench.host, slot.querySelector('.slot-eye')!, tints[top]!, 8 + same * 8)
    }
    acts.replaceChildren()
    if (!spin.pushed && same < 3) acts.textContent = 'Select then claim one prize. Push rerolls just that wheel once.'
  }

  function take(i: number) {
    const spin = box().spin
    if (slot.dataset.state !== 'choose' || !spin) return
    const id = spin.reels[i]!
    const was = box().ranks[id]!
    const grade = prizeGrade(spin, i)
    if (!game.keepReliquary(i)) return
    const now = box().ranks[id]!
    const family = relicPowers[familyOf(id)]!
    setState('turning')
    const actions: Ascent['actions'] = []
    const free = box().equipped.length < placesAt(game.state.hero.level)
    if (!box().equipped.includes(id) && free)
      actions.push([
        'Bind it',
        () => {
          game.equipArtifact(id)
          idle('Bound. ' + (box().equipped[0] === id ? FEATS[family.feat].name + ' is yours.' : ''))
        },
      ])
    if (box().tokens)
      actions.push([
        'Turn again',
        () => {
          idle()
          turn()
        },
      ])
    actions.push([actions.length ? 'Back' : 'Continue', () => idle()])
    const kept = {
      tint: tints[gradeOf(now)]!,
      kicker: was === 24 ? 'Already perfect' : was ? 'Level ' + was + ' → ' + now : 'New artifact',
      title: artifacts[id]![0],
      text:
        was === 24
          ? 'It is Mythical and at full level, so it turns into 6 essence.'
          : describeArtifact(id, now) +
            '. ' +
            temperOf(id).name +
            ' ' +
            FEATS[family.feat].name +
            ' when it sits in the first socket.',
      actions,
    }
    const rarity = grades[Math.max(grade, gradeOf(now))]!
    if (bench.arrive) return bench.arrive({ ...kept, id, grade: Math.max(grade, gradeOf(now)), rarity })
    ascend({
      ...kept,
      host: bench.host,
      from: wheels[i]!.querySelector('.slot-window')!,
      icon: lootIcon('artifact-' + id),
      grade: rarity,
      weight: grade,
      cue,
      sparks: bench.sparks,
      still,
    })
  }

  function idle(message = '') {
    slot.style.removeProperty('--glow')
    tense(false)
    machine?.glow()
    for (const wheel of wheels) wheel.classList.remove('alike', 'stopped')
    clearPicks()
    light()
    setState('idle')
    const { tokens, dark } = box()
    line.textContent =
      message ||
      (dark >= LAMPS - 1 ? 'All lamps are lit. Three alike are certain.' : tokens ? 'It is listening.' : 'It sleeps.')
    const pull = button(
      `Turn ${lootIcon('token')}<span>1 token · you have ${tokens}</span>`,
      () => turn(),
      'primary slot-turn',
    )
    pull.disabled = !tokens
    acts.replaceChildren(pull)
    if (!tokens) {
      const hint = document.createElement('p')
      hint.textContent = 'Clear a map or reach an Endless milestone to earn a token.'
      acts.append(hint)
    }
    if (slot.contains(document.activeElement) || document.activeElement === document.body)
      pull.focus({ preventScroll: true })
  }
  lever.onclick = () => turn()
  slot.querySelector<HTMLElement>('.slot-wheels')!.onclick = (event) => {
    if (slot.dataset.state === 'turning' && !(event.target as Element).closest('button')) hurry?.()
  }
  const { spin } = box()
  if (spin) shown = [...spin.reels]
  for (const i of [0, 1, 2]) rest(i)
  light()
  // A turn from last time still waits for its answer.
  if (spin) choose()
  else idle()
}
