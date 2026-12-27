import { GRADES, type Grade } from './deal.ts'

/** One card waiting for its picture: the box the pictures run through, and what the card turned out to be. */
export type Reel = { card: HTMLElement; grade: Grade }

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

/** Let the rarity and crest appear first. One edge-on turn reveals the card.
 * The first tap settles the whole hand without accidentally picking an offer. */
export function spinReels(reels: readonly Reel[], cue: (kind: 'stop', grade: number) => void, still: boolean) {
  const timers: ReturnType<typeof setTimeout>[] = []
  const runs: Animation[] = []
  const waiting = new Set(reels)
  const land = (reel: Reel, quiet = false) => {
    if (!waiting.delete(reel)) return
    reel.card.classList.remove('spinning')
    if (!quiet) cue('stop', GRADES.indexOf(reel.grade))
  }
  if (still) return () => {}
  const times = stopTimes(reels.map(r => r.grade))
  for (const [i, reel] of reels.entries()) {
    const duration = times[i]! + 170
    reel.card.classList.add('spinning')
    runs.push(reel.card.animate([
      { transform: 'perspective(950px) translateY(-12%) scale(.78)', opacity: 0 },
      { transform: 'perspective(950px) scale(.93)', opacity: 1, offset: .19 },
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
