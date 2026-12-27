import { GRADES, type Grade } from './deal.ts'

/** One card waiting for its picture: the box the pictures run through, and what the card turned out to be. */
export type Reel = { card: HTMLElement; grade: Grade }

export const rarityColors: Record<string, string> = {
  Common: '#b0b5bf',
  Uncommon: '#57dc82',
  Rare: '#66a7ff',
  Epic: '#bc83ff',
  Legendary: '#ffac50',
  Mythical: '#ff687d',
}

const FIRST_STOP = 430
const BETWEEN = 165
/** A great card makes the last wheel fight for it. */
const SUSPENSE = 340


/** The order the wheels stop in: the plainest card first, the best one last. */
export function stopOrder(grades: readonly Grade[]) {
  return grades.map((_, i) => i).sort((a, b) => GRADES.indexOf(grades[a]!) - GRADES.indexOf(grades[b]!) || a - b)
}
/** When each wheel stops, in milliseconds from the deal. */
export function stopTimes(grades: readonly Grade[]) {
  const times: number[] = []
  const order = stopOrder(grades)
  for (const [place, index] of order.entries()) {
    const great = place === order.length - 1 && GRADES.indexOf(grades[index]!) >= 4
    times[index] = FIRST_STOP + place * BETWEEN + (great ? SUSPENSE : 0)
  }
  return times
}

// A reveal only climbs to the grade already dealt. No extra rolls or combat RNG.
export function gradeSteps(grade: Grade, stop: number) {
  const count = GRADES.indexOf(grade)
  return GRADES.slice(0, count + 1).map((value, i) => ({
    value, at: i === 0 ? 0 : Math.round(48 + (stop - 280) * i / count),
  }))
}

/** Let the rarity and crest appear first. One edge-on turn reveals the card.
 * The first tap settles the whole hand without accidentally picking an offer. */
export function spinReels(reels: readonly Reel[], cue: (kind: 'stop', grade: number) => void, still: boolean) {
  const timers: ReturnType<typeof setTimeout>[] = []
  const runs: Animation[] = []
  const waiting = new Set(reels)
  const land = (reel: Reel, quiet = false) => {
    if (!waiting.delete(reel)) return
    reel.card.style.setProperty('--rarity', rarityColors[reel.grade])
    reel.card.classList.remove('spinning')
    if (!quiet) cue('stop', GRADES.indexOf(reel.grade))
  }
  if (still) return () => {}
  const times = stopTimes(reels.map(r => r.grade))
  for (const [i, reel] of reels.entries()) {
    const duration = times[i]! + 170
    reel.card.classList.add('spinning')
    const label = reel.card.querySelector<HTMLElement>('.seal-grade')
    const show = (value: Grade) => {
      reel.card.style.setProperty('--rarity', rarityColors[value])
      if (label) label.textContent = value
    }
    for (const step of gradeSteps(reel.grade, times[i]!)) {
      if (!step.at) show(step.value)
      else timers.push(setTimeout(() => show(step.value), step.at))
    }
    runs.push(reel.card.animate([
      { transform: 'perspective(950px) translate3d(0,18%,-140px) rotateX(-19deg) rotateZ(-4deg) scale(.8)', opacity: 0 },
      { transform: 'perspective(950px) scale(.93)', opacity: 1, offset: .16 },
      { transform: 'perspective(950px) scale(.96)', offset: 1 - 360 / duration },
      { transform: 'perspective(950px) rotateY(90deg)', offset: 1 - 195 / duration },
      { transform: 'perspective(950px) rotateY(-90deg)', offset: 1 - 194 / duration },
      { transform: 'perspective(950px) rotateY(0)' },
    ], { duration }))
    timers.push(setTimeout(() => reel.card.classList.add('revealed'), duration - 195))
    timers.push(setTimeout(() => {
      land(reel)
      reel.card.classList.remove('revealed')
    }, duration))
  }
  return () => {
    if (!waiting.size) return
    timers.forEach(clearTimeout)
    runs.forEach(run => run.cancel())
    for (const reel of reels) {
      land(reel, true)
      reel.card.classList.remove('revealed')
    }
    cue('stop', Math.max(...reels.map(reel => GRADES.indexOf(reel.grade))))
  }
}
