import { stampedStation } from './farStations.ts'
import { BINDER_NAME, WEAVER_NAME } from './bestiary.ts'
import { guardSummary, type GuardTrace } from './guardTrace.ts'
import type { Cue } from './rewards.ts'
import { lootIcon } from './rewards.ts'
import { compassLogo, crestMarkup } from './regalia.ts'
import { auraLooks, lightAura } from './aura.ts'
import type { RingImpact } from './ringbreaker.ts'

/** What the last run was worth, told as Liv wakes up in the capsule. */
export interface RecallReport {
  outcome: 'death' | 'victory' | 'extract'
  title: string
  place: string
  /** Index of an earned destination in the current campaign. */
  destination?: number
  line: string
  impact?: GuardTrace
  before: { xp: number; level: number }
  after: { xp: number; level: number }
  health: number
  maxHealth: number
  stats: { label: string; value: number; text?: (value: number) => string; best?: boolean }[]
  cards: { icon: string; title: string; kind: string; rank: number; tint: string }[]
  notes: string[]
  /** The sealed card this run came closest to, and how far it got. */
  deed?: { icon: string; title: string; text: string; from: number; to: number; goal: number }
  drill?: 'attack' | 'guard' | 'sera'
  action: string
}

/** Where a profile stands on the level curve. A level once reached is kept, so the gauge never runs backwards. */
export function xpGauge(xp: number, kept: number) {
  const level = Math.max(kept, 1 + Math.floor((Math.sqrt(1 + Math.max(0, xp) / 20) - 1) / 2))
  const need = 160 * level
  const gained = Math.min(need, Math.max(0, Math.floor(xp - 80 * level * (level - 1))))
  return { level, need, gained, fill: gained / need }
}

const foes: Record<string, string> = {
  grunt: 'A blade from the crowd',
  shooter: 'A shot from the dark',
  shot: 'A shot from the dark',
  seer: 'A seer',
  wing: 'A Shrike',
  brute: 'A ' + BINDER_NAME,
  ram: 'A charging ' + WEAVER_NAME,
  hunter: 'The Skinwalker',
  champion: 'A champion',
  boss: 'The Warden',
  rift: 'A tear in the ground',
}
const article = (name: string) => (/^The /.test(name) ? name : 'The ' + name)
const ringAdvice: Record<RingImpact, string> = {
  throw: 'Reverse direction when the copper circle appears.',
  slam: 'Step past the copper rim before the stone lands.',
  landing: 'Sidestep his leap. Strike as he gets back up.',
  'right fist': 'Move as he winds up. His left fist comes next.',
  'left fist': 'Move as he winds up. His right fist comes next.',
  shockwave: 'Run out early or dash through the wave.',
  'return wave': 'Step out, then run back to the green centre.',
}
/** How it ended, in Liv's world. `seed` picks among the closing lines, so repeat deaths do not repeat words. */
export function recallLine(outcome: RecallReport['outcome'], foe: string, time: string, seed: number, ringHit?: RingImpact) {
  if (outcome === 'victory') return 'The Warden is down. For the first time in ages, nothing is hunting you.'
  if (outcome === 'extract') return 'You walked out on your own two feet, with everything you carried.'
  if (foe === 'Ringbreaker') {
    if (ringHit) return "The Ringbreaker's " + ringHit + ' got you at ' + time + '. ' + ringAdvice[ringHit]
    return 'The Ringbreaker got you at ' + time + '. Step past the copper rim before impact.'
  }
  const who = foe ? (foes[foe] ?? article(foe)) : 'The dark'
  const closing = [
    'The capsule caught your last heartbeat.',
    'Sera pulled you back before the light went out.',
    'You remember every step. They do not.',
    'The anchor held. Go again.',
  ]
  return who + ' got you at ' + time + '. ' + closing[Math.abs(Math.floor(seed)) % closing.length]
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
const number = new Intl.NumberFormat('en-US')

export function recallMarkup(report: RecallReport) {
  const impact = report.outcome === 'death' && report.impact && guardSummary(report.impact)
  const gauge = xpGauge(report.before.xp, report.before.level)
  const { destination } = report
  // Size the result once from its final printed value. Animated digits must
  // never move the next counter or force a layout read on each frame.
  const figures = report.stats.map(({ text, value }) =>
    Math.max(5, (text ? text(value) : number.format(value)).length)
  )
  // Only settled chapter victories earn a stamp. A failed or offline import
  // leaves the normal compass and never interrupts the XP sequence.
  const earned = report.outcome === 'victory' && destination !== undefined &&
    Number.isInteger(destination) && destination >= 0 && (destination < 12 || stampedStation(destination) !== undefined)
  const scene = !earned ? '' : destination < 4
    ? ' data-place="' + (destination + 1) + '"'
    : ' data-log-plate="' + (stampedStation(destination) ?? destination - 4) + '"'
  const stamp = earned
    ? '<i class="return-stamp" data-arrival="' + destination + '"></i>'
    : compassLogo
  const bar = (id: string, name: string, icon: string) =>
    `<div class="recall-meter" data-meter="${id}">
      <span class="recall-meter-icon">${lootIcon(icon)}</span>
      <div class="recall-meter-head"><b>${name}</b><span data-note="${id}"></span><output data-value="${id}"></output></div>
      <div class="recall-track" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="100"><i data-ghost="${id}"></i><i data-fill="${id}"></i><u></u></div>
    </div>`
  return `<section class="regal-card recall-frame" data-tone="${report.outcome === 'death' ? 'ember' : 'gold'}" data-outcome="${report.outcome}">
    <i class="regal-art"${scene} aria-hidden="true"></i>
    <canvas class="recall-aura" aria-hidden="true"></canvas>
    ${crestMarkup(
      stamp,
      '',
      'recall-crest',
      `<svg class="crest-gauge" viewBox="0 0 200 200"><circle class="crest-rail" cx="100" cy="100" r="90"/><circle class="crest-ring" cx="100" cy="100" r="90" pathLength="100"/></svg><b class="crest-level">${gauge.level}</b>`,
    )}
    <span class="kicker">${escape((report.outcome === 'death' ? 'Signal lost · ' : 'Expedition report · ') + report.place)}</span>
    <h2 id="modal-heading">${escape(report.title)}</h2>
    <i class="regal-rule" aria-hidden="true"></i>
    <p class="recall-line">${escape(report.line)}</p>
    ${impact
      ? `<span class="recall-impact"><b>${escape(impact.contact)}</b>${escape(impact.guard)}</span>`
      : ''}
    <div class="recall-vitals">
      ${bar('life', 'Life', 'heart')}
      ${bar('xp', 'Profile level', 'xp')}
    </div>
    ${report.deed ? bar('deed', 'Sealed card · ' + escape(report.deed.title), report.deed.icon) : ''}
    <dl class="recall-stats"${figures[2] > 7 ? ' data-wide-score' : ''}>${report.stats
      .map(
        (stat, i) =>
          `<div style="--i:${i};--figures:${figures[i]}"${stat.best ? ' class="best"' : ''}><dt>${escape(stat.label)}</dt><dd data-stat="${i}"></dd>${stat.best ? '<small>New best</small>' : ''}</div>`,
      )
      .join('')}</dl>
    ${
      report.cards.length
        ? `<div class="recall-build"><small>Your build</small><ul>${report.cards
            .map(
              (card, i) =>
                `<li data-kind="${card.kind}" style="--i:${i};--tint:${card.tint}" title="${escape(card.title)}" aria-label="${escape(card.title + (card.rank ? ', rank ' + card.rank : ''))}">${lootIcon(card.icon)}${card.rank ? '<b>' + card.rank + '</b>' : ''}</li>`,
            )
            .join('')}</ul></div>`
        : ''
    }
    <div class="recall-notes">${report.notes.map((note) => `<span>${escape(note)}</span>`).join('')}</div>
    <div class="regal-actions"><button class="primary" data-action="story-next">${escape(report.action)}</button>
    ${report.drill === 'sera' ? '<button class="secondary" data-action="recall-sera">Find Sera</button>' :
      report.drill ? `<button class="secondary" data-action="practice" data-basic="${report.drill === 'guard'}">${report.drill === 'attack' ? 'Practice this attack' : 'Guard practice'}</button>` : ''}</div>
  </section>`
}

const ease = (k: number) => 1 - (1 - k) ** 3
const glide = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)
const part = (now: number, from: number, length: number) => Math.min(1, Math.max(0, (now - from) / length))

/** When each part of the report plays, in milliseconds. More levels gained take longer to savour, up to a limit. */
export function recallScore(levels: number) {
  const life = { from: 420, length: 1050 }
  const xp = { from: 1250, length: Math.min(3000, 1250 + 520 * levels) }
  return { life, xp, end: xp.from + xp.length + 250 }
}

/**
 * Play the meters. Life drains or holds and then returns as the capsule
 * rebuilds her; experience climbs through every level it earned. A tap on the
 * report finishes at once, and reduced motion starts finished.
 */
export function playRecall(root: HTMLElement, report: RecallReport, cue: (step: Cue) => void) {
  const frame = root.querySelector<HTMLElement>('.recall-frame')!
  const find = <T extends Element = HTMLElement>(selector: string) => frame.querySelector<T>(selector)!
  const lifeFill = find('[data-fill=life]'),
    lifeValue = find('[data-value=life]'),
    lifeNote = find('[data-note=life]'),
    xpFill = find('[data-fill=xp]'),
    xpGhost = find('[data-ghost=xp]'),
    xpValue = find('[data-value=xp]'),
    xpNote = find('[data-note=xp]'),
    crest = find('.recall-crest'),
    level = find('.crest-level'),
    ring = find<SVGCircleElement>('.crest-ring')
  const stats = [...frame.querySelectorAll<HTMLElement>('[data-stat]')]
  const { before, after, deed } = report
  const deedFill = frame.querySelector<HTMLElement>('[data-fill=deed]'),
    deedGhost = frame.querySelector<HTMLElement>('[data-ghost=deed]'),
    deedValue = frame.querySelector<HTMLElement>('[data-value=deed]')
  if (deed) find('[data-note=deed]').textContent = deed.text
  const score = recallScore(after.level - before.level)
  const start = xpGauge(before.xp, before.level)
  const dead = report.outcome === 'death'
  let shown = start.level
  let returned = false
  let ended = false
  let started = 0
  const aura = lightAura(find<HTMLCanvasElement>('.recall-aura'), crest, dead ? auraLooks.ember : auraLooks.gold)

  const text = (node: Element, value: string) => {
    if (node.textContent !== value) node.textContent = value
  }
  function paint(now: number) {
    const life = part(now, score.life.from, score.life.length)
    const from = Math.max(0, Math.min(report.maxHealth, report.health))
    const health = from + (report.maxHealth - from) * glide(life)
    lifeFill.style.transform = `scaleX(${health / report.maxHealth})`
    text(lifeValue, Math.round(health) + ' / ' + report.maxHealth)
    text(lifeNote, life >= 1 ? 'Restored' : life > 0 ? 'Rebuilding' : dead ? 'No pulse' : 'Vital signs')
    frame.dataset.life = life >= 1 ? 'whole' : life > 0 ? 'rising' : 'lost'
    if (life >= 1 && !returned) {
      returned = true
      if (!ended) {
        aura.strike()
        cue('slam')
      }
    }
    const climb = glide(part(now, score.xp.from, score.xp.length))
    const earned = after.xp - before.xp
    const xp = before.xp + earned * climb
    const gauge = climb >= 1 ? xpGauge(after.xp, after.level) : xpGauge(xp, before.level)
    if (gauge.level > shown) {
      shown = gauge.level
      if (!ended) {
        aura.strike()
        cue(shown === after.level ? 'finish' : 'slam')
        crest.classList.remove('rise')
        void crest.offsetWidth
        crest.classList.add('rise')
      }
    }
    xpFill.style.transform = `scaleX(${gauge.fill})`
    // The pale stretch behind the bar is what this run added to the current level.
    xpGhost.style.transform = `scaleX(${gauge.level === after.level ? xpGauge(after.xp, after.level).fill : 1})`
    ring.style.strokeDashoffset = String(100 - gauge.fill * 100)
    text(level, String(gauge.level))
    text(xpValue, number.format(gauge.gained) + ' / ' + number.format(gauge.need) + ' XP')
    text(xpNote, '+' + number.format(Math.round(earned * climb)) + ' XP')
    if (deed) {
      const done = deed.from + (deed.to - deed.from) * glide(part(now, score.xp.from + 260, 1100))
      deedFill!.style.transform = `scaleX(${done / deed.goal})`
      deedGhost!.style.transform = `scaleX(${deed.to / deed.goal})`
      text(deedValue!, number.format(Math.round(done)) + ' / ' + number.format(deed.goal))
    }
    stats.forEach((node, i) => {
      const stat = report.stats[i]
      const value = Math.round(stat.value * ease(part(now, 350 + i * 110, 900)))
      text(node, stat.text ? stat.text(value) : number.format(value))
    })
  }
  function finish() {
    if (ended) return
    ended = true
    paint(score.end)
    for (const track of frame.querySelectorAll('.recall-track')) track.setAttribute('aria-valuenow', '100')
    find('[data-meter=xp] .recall-track').setAttribute(
      'aria-valuenow',
      String(Math.round(xpGauge(after.xp, after.level).fill * 100)),
    )
    if (deed)
      find('[data-meter=deed] .recall-track').setAttribute(
        'aria-valuenow',
        String(Math.round((deed.to / deed.goal) * 100)),
      )
    frame.classList.add('settled')
  }
  function turn(now: number) {
    if (ended || !frame.isConnected) return
    started ||= now
    const at = now - started
    if (at >= score.end) return finish()
    paint(at)
    requestAnimationFrame(turn)
  }
  frame.addEventListener('pointerdown', (event) => {
    if (!(event.target as Element).closest('button:not([data-action=practice])')) finish()
  })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
  else {
    paint(0)
    requestAnimationFrame(turn)
  }
}
