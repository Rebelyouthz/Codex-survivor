import { keeps, type ChestSource, type Gift, type Haul } from './champions.ts'
import { runeRing } from './crossroads.ts'
import { chestArt } from './ceremony.ts'
import { GRADES } from './deal.ts'
import { chestTrack, showLive, type LiveStage } from './liveShow.ts'

/**
 * A chest opens. Light leaks out of the gap under the lid and climbs, grade by grade, and the chest
 * itself changes with it, until it stops at what it really holds. Then the lid gives way, and the
 * finds fly up as shadows with their runes burning round them, light up one after another and fall
 * into place. A tap at any time goes straight to the end.
 */
export type HaulCue = 'drop' | 'climb' | 'hold' | 'burst' | 'rise' | 'reveal' | 'land'
type Climb = {
  box: HTMLElement
  grade: number
  tints: readonly string[]
  cue: (what: HaulCue, grade: number) => void
  sparks: (anchor: Element, color: string, count: number) => void
  /** The lid is off. */
  open: () => void
}
/** Milliseconds from the first light to the lid coming off. Every step it climbs takes a little longer. */
export function climbBeats(grade: number) {
  const steps: number[] = []
  let at = 380
  for (let g = 0; g <= grade; g++) {
    steps.push(at)
    at += 320 + g * 48
  }
  return { steps, burst: at + 155 + grade * 24 }
}

/** The part both kinds of chest share: in the camp and in the middle of a run. Returns a way to skip it. */
export function climbChest({ box, grade, tints, cue, sparks, open }: Climb) {
  box.classList.add('climb')
  box.innerHTML = `<i class="climb-floor"></i><i class="climb-beam"></i><div class="climb-chest"></div><i class="climb-gap"></i>`
  const chest = box.querySelector<HTMLElement>('.climb-chest')!
  const gap = box.querySelector<HTMLElement>('.climb-gap')!
  const track = chestTrack(box.parentElement!, tints)
  const wear = (g: number) => {
    track.climb(g)
    box.style.setProperty('--glow', tints[g]!)
    chest.innerHTML = chestArt(GRADES[g]!)
  }
  wear(0)
  const timers: ReturnType<typeof setTimeout>[] = []
  const at = (time: number, act: () => void) => timers.push(setTimeout(act, time))
  const { steps, burst } = climbBeats(grade)
  let over = false
  const end = () => {
    if (over) return
    over = true
    timers.forEach(clearTimeout)
    for (const animation of [...chest.getAnimations(), ...gap.getAnimations()]) animation.cancel()
    wear(grade)
    track.remove()
    box.classList.add('open')
    open()
  }
  cue('drop', 0)
  chest.animate(
    [
      { transform: 'translateY(-150%) scale(.9,1.12)', opacity: 0, easing: 'cubic-bezier(.6,0,1,.7)' },
      { transform: 'translateY(0) scale(1.12,.84)', opacity: 1, offset: 0.55, easing: 'ease-out' },
      { transform: 'translateY(-7%) scale(.96,1.05)', offset: 0.78 },
      { transform: 'none' },
    ],
    { duration: 400 },
  )
  steps.forEach((time, g) =>
    at(time, () => {
      wear(g)
      cue('climb', g)
      if (g) sparks(chest, tints[g]!, 5 + g * 3)
      const last = g === grade
      const long = last ? burst - time : steps[g + 1]! - time
      gap.animate(
        [
          { transform: 'scale(.3,.4)', opacity: 0.2 },
          { transform: `scale(${1 + g * 0.06},${1.5 + g * 0.5})`, opacity: 1, offset: 0.3 },
          { transform: `scale(1,${0.8 + g * 0.24})`, opacity: 0.85 },
        ],
        { duration: long, easing: 'ease-out', fill: 'forwards' },
      )
      // The lid strains harder the higher the light has climbed.
      const force = 1 + g * 0.55
      const shakes: Keyframe[] = [{ transform: 'none' }]
      for (let i = 0; i < 4 + g; i++)
        shakes.push({
          transform: `translateX(${(i % 2 ? 1 : -1) * force}%) rotate(${(i % 2 ? 1 : -1) * force * 0.55}deg) scaleY(${1 + 0.012 * force})`,
        })
      shakes.push({ transform: last ? 'scale(1.06,.9)' : 'none' })
      chest.animate(shakes, { duration: long, easing: 'ease-in-out' })
      if (last) cue('hold', g)
    }),
  )
  at(burst, () => {
    cue('burst', grade)
    sparks(chest, tints[grade]!, 20 + grade * 8)
    end()
    chest.animate(
      [
        { transform: 'scale(1.08,.86)' },
        { transform: 'translateY(-6%) scale(.95,1.1)', offset: 0.35 },
        { transform: 'none' },
      ],
      { duration: 360, easing: 'ease-out' },
    )
  })
  return end
}

const sources: Record<ChestSource, string> = {
  champion: "A champion's chest",
  hunter: "The Skinwalker's chest",
  king: "The Bone King's chest",
  ringbreaker: "Ringbreaker's hoard",
  warden: "The Warden's chest",
  trial: 'Won in a trial',
}
type Stage = Pick<Climb, 'tints' | 'cue'> & {
  haul: Haul
  /** With this the world shows it, and the page only adds the words. */
  live?: LiveStage
  icon: (key: string) => string
  /** What a find does, in one short line with its numbers. */
  worth: (gift: Gift) => string
  sparks: (layer: HTMLElement, anchor: Element, color: string, count: number) => void
  still: boolean
  done: () => void
}
/** Whether it goes home with her or is spent with the run. The first thing anyone wants to know about a find. */
export const stayOf = (gift: Gift) => (keeps(gift) ? 'keep' : 'run') as 'keep' | 'run'
export const STAYS = { keep: 'Keep', run: 'This run' } as const
const stepOf = (gift: Gift) =>
  gift.token ? 'At the Reliquary' : gift.gun ? 'Weapon' :
  gift.egg
    ? 'Hatches at the camp'
    : gift.gear
      ? gift.gear + ' set'
      : gift.part
        ? 'Weapon part'
        : gift.id === 'overdrive'
          ? ''
          : (gift.from ? `Rank ${gift.from} → ${gift.to}` : 'Your first') + (gift.path ? ' · ' + gift.path : '')

/** The words round a chest that opens in the world: who carried it, what each thing is, and the way on. */
function openLive({ haul, icon, worth, tints, live, done }: Stage & { live: LiveStage }) {
  showLive({
    sealed: true,
    kicker: sources[haul.source],
    title: GRADES[haul.grade] + ' chest',
    tint: tints[haul.grade]!,
    tints,
    items: haul.gifts.map((gift) => ({
      icon: gift.id,
      grade: GRADES.indexOf(gift.grade),
      title: gift.title,
      rarity: gift.grade,
      text: stepOf(gift),
      gain: worth(gift),
      stay: stayOf(gift),
    })),
    foot: `<p>${icon('coins')}<b>+${haul.coins}</b> coins</p>`,
    actions: [['Fight on', done]],
    live,
  })
}

export function openHaul(stage: Stage) {
  if (stage.live) return openLive({ ...stage, live: stage.live })
  const { haul, icon, worth, tints, cue, sparks, still, done } = stage
  const { grade, gifts, coins } = haul
  const dialog = document.createElement('dialog')
  dialog.className = 'haul'
  dialog.dataset.count = String(gifts.length)
  dialog.style.setProperty('--tint', tints[0]!)
  dialog.setAttribute('aria-label', 'Sealed chest')
  dialog.innerHTML = `<header><small>${sources[haul.source]}</small><h2></h2></header>
    <ul class="haul-gifts" aria-hidden="true">${gifts
      .map((gift) => {
        const g = GRADES.indexOf(gift.grade)
        return `<li style="--tint:${tints[g]}"><div class="haul-art" aria-hidden="true"><i></i>${runeRing}<span class="haul-dim">${icon(gift.id)}</span><span class="haul-lit">${icon(gift.id)}</span></div><div class="haul-text"><b>${gift.title}</b><div><em>${gift.grade}</em><i class="stay" data-stay="${stayOf(gift)}">${STAYS[stayOf(gift)]}</i></div><q>${worth(gift)}</q><small>${stepOf(gift)}</small></div></li>`
      })
      .join('')}</ul>
    <div class="haul-box" aria-hidden="true"></div>
    <footer><p>${icon('coins')}<b>+${coins}</b> coins</p><button type="button" class="primary">Fight on</button></footer>
    <div class="haul-layer" aria-hidden="true"></div>`
  const find = <T extends HTMLElement>(name: string) => dialog.querySelector<T>(name)!
  const layer = find('.haul-layer')
  const items = [...dialog.querySelectorAll<HTMLElement>('.haul-gifts li')]
  const button = find<HTMLButtonElement>('button')
  document.body.append(dialog)
  dialog.showModal()
  const timers: ReturnType<typeof setTimeout>[] = []
  const runs: Animation[] = []
  const at = (time: number, act: () => void) => timers.push(setTimeout(act, time))
  let phase: 'climb' | 'fly' | 'rest' = 'climb'
  const rest = () => {
    if (phase === 'rest') return
    phase = 'rest'
    timers.forEach(clearTimeout)
    for (const run of runs) run.cancel()
    dialog.classList.add('opened', 'landed')
    button.focus({ preventScroll: true })
  }
  const fly = () => {
    if (phase !== 'climb') return
    phase = 'fly'
    dialog.style.setProperty('--tint', tints[grade]!)
    const title = GRADES[grade] + ' chest'
    dialog.setAttribute('aria-label', title)
    find('h2').textContent = title
    find('.haul-gifts').removeAttribute('aria-hidden')
    dialog.classList.add('opened')
    if (still) return rest()
    const from = find('.haul-box').getBoundingClientRect()
    const gap = Math.max(90, 230 - gifts.length * 26)
    const rise = 760
    cue('rise', grade)
    items.forEach((item, i) => {
      const art = item.querySelector<HTMLElement>('.haul-art')!
      const home = art.getBoundingClientRect()
      const x = from.left + from.width / 2 - home.left - home.width / 2
      const y = from.top + from.height * 0.42 - home.top - home.height / 2
      const delay = i * gap
      const g = GRADES.indexOf(gifts[i]!.grade)
      const up = -home.height * 0.34
      runs.push(
        art.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(.15) rotate(${i % 2 ? 50 : -50}deg)`, opacity: 0 },
            {
              transform: `translate(${x * 0.8}px,${y * 0.5}px) scale(.6) rotate(${i % 2 ? 12 : -12}deg)`,
              opacity: 1,
              offset: 0.24,
            },
            { transform: `translate(0,${up * 1.15}px) scale(1.1)`, opacity: 1, offset: 0.76 },
            { transform: `translate(0,${up}px)`, opacity: 1 },
          ],
          { duration: rise, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' },
        ),
      )
      // Its colour is on the runes before its shape can be read.
      const show = rise + delay + 170 + (i === gifts.length - 1 ? g * 45 : 0)
      const fall = show + 270 + g * 25
      at(show, () => {
        item.classList.add('lit')
        cue('reveal', g)
        sparks(layer, art, tints[g]!, 9 + g * 5)
        runs.push(
          art.animate(
            [
              { transform: `translate(0,${up}px)`, easing: 'ease-out' },
              { transform: `translate(0,${up * 1.3}px) scale(1.14)`, offset: 0.42, easing: 'cubic-bezier(.6,0,.9,.5)' },
              { transform: 'none' },
            ],
            { duration: fall - show, fill: 'both' },
          ),
        )
      })
      at(fall, () => {
        item.classList.add('down')
        cue('land', g)
        art.animate(
          [{ transform: 'scale(1.18,.8)' }, { transform: 'scale(.95,1.07)', offset: 0.45 }, { transform: 'none' }],
          { duration: 300, easing: 'ease-out' },
        )
        if (i === gifts.length - 1) at(200, rest)
      })
    })
  }
  const skip = climbChest({
    box: find('.haul-box'),
    grade,
    tints,
    cue,
    sparks: (anchor, color, count) => sparks(layer, anchor, color, count),
    open: fly,
  })
  if (still) skip()
  const advance = () => {
    if (phase === 'climb') return skip()
    if (phase === 'fly') return rest()
    if (!dialog.isConnected) return
    dialog.close()
    dialog.remove()
    done()
  }
  dialog.onclick = () => advance()
  dialog.oncancel = (event) => {
    event.preventDefault()
    advance()
  }
  dialog.onkeydown = (event) => {
    event.stopPropagation()
    if (event.repeat) event.preventDefault()
  }
}
