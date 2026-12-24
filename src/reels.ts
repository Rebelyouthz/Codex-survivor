import { GRADES, type Grade } from './deal.ts'

/** One card waiting for its picture: the box the pictures run through, and what the card turned out to be. */
export type Reel = { card: HTMLElement; window: HTMLElement; grade: Grade }

const FIRST_STOP = 430
const BETWEEN = 165
/** A great card makes the last wheel fight for it. */
const SUSPENSE = 340
const FACES = 9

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

/**
 * Deal a hand the way a machine would: pictures run through every card and stop one after the
 * other. Only transforms and opacity move, so the wheels never cost the page a layout. Calling
 * the returned function stops them all at once.
 */
export function spinReels(
  reels: readonly Reel[],
  faces: readonly string[],
  cue: (kind: 'tick' | 'stop', grade: number) => void,
  still: boolean,
) {
  const timers: ReturnType<typeof setTimeout>[] = []
  const runs: Animation[] = []
  const waiting = new Set(reels)
  const land = (reel: Reel, quiet = false) => {
    if (!waiting.delete(reel)) return
    reel.window.querySelector('.reel-strip')?.remove()
    reel.card.classList.remove('spinning')
    reel.card.classList.add('landed')
    if (!quiet) cue('stop', GRADES.indexOf(reel.grade))
  }
  if (still) {
    for (const reel of reels) land(reel, true)
    return () => {}
  }
  const times = stopTimes(reels.map((reel) => reel.grade))
  for (const [index, reel] of reels.entries()) {
    reel.card.classList.add('spinning')
    const strip = document.createElement('span')
    strip.className = 'reel-strip'
    strip.setAttribute('aria-hidden', 'true')
    let html = ''
    // The strip runs downwards and ends just above the card's own picture.
    for (let i = 0; i < FACES; i++) html += '<i>' + (faces[(i * 5 + index * 3) % faces.length] ?? '') + '</i>'
    strip.innerHTML = html
    reel.window.append(strip)
    const last = Math.max(...times) === times[index]
    runs.push(
      reel.card.animate([
        { transform: 'perspective(950px) translateY(-24%) rotateY(-375deg) scale(.69)', opacity: 0 },
        { opacity: 1, offset: .19 },
        { transform: 'perspective(950px) translateY(2%) rotateY(8deg) scale(1.02)', offset:.89 },
        { transform: 'perspective(950px) translateY(0) rotateY(0) scale(1)' }
      ], {duration: times[index]!, easing: 'cubic-bezier(.27,.5,.5,1)'}),
      strip.animate(
        [
          { transform: 'translateY(' + (-100 * (FACES - 1)) / FACES + '%)' },
          { transform: 'translateY(' + 100 / FACES + '%)' },
        ],
        {
          duration: times[index]!,
          easing: last ? 'cubic-bezier(.16,.6,.22,1)' : 'cubic-bezier(.3,.55,.4,1)',
          fill: 'forwards',
        },
      ),
    )
    timers.push(setTimeout(() => land(reel), times[index]))
  }
  const end = Math.max(...times)
  // Quick at first and slower towards the end, never closer together than the ear can part.
  for (let at = 60, gap = 66; at < end - 90; at += gap, gap *= 1.09) timers.push(setTimeout(() => cue('tick', 0), at))
  return () => {
    if (!waiting.size) return
    timers.forEach(clearTimeout)
    for (const run of runs) run.cancel()
    const best = Math.max(...reels.map((reel) => GRADES.indexOf(reel.grade)))
    for (const reel of reels) land(reel, true)
    cue('stop', best)
  }
}
