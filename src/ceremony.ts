import type { Cue } from './rewards.ts'
import { studyMedal } from './weaveStones.ts'
import type { Skill } from './talents.ts'

/** What a reward is for. Every occasion opens in its own way, in its own room of the camp. */
import { GRADES } from './deal.ts'
import { climbChest, type HaulCue } from './haul.ts'
export type Occasion =
  | 'pack'
  | 'draw'
  | 'chest'
  | 'signal'
  | 'contract'
  | 'forge'
  | 'skill'
  | 'built'
  | 'clinic'
  | 'delivery'
  | 'milestone'
  | 'market'
  | 'power'
  | 'relic'
export type DrawnCard = { title: string; rarity: string; text: string }
export type Draw = {
  card: DrawnCard
  /** Its grade before the draw, when it was owned already. */
  was?: string
  /** Set when a mastered card turned into something else. */
  instead?: string
  tablet: HTMLElement
  fromChest: boolean
}
export type Scene = {
  kind: Occasion
  grade?: string
  draw?: Draw
  site?: string
  voice?: (what: HaulCue, grade: number) => void
}

type Look = { line: string; tint: string; room?: string; length: number }
export const occasions: Record<Occasion, Look> = {
  pack: { line: 'Brought home', tint: '#ffd98f', length: 0 },
  draw: { line: 'A new card', tint: '#9fe8ff', room: 'questboard', length: 3300 },
  chest: { line: 'The seal gives way', tint: '#ffbc58', room: 'hearth', length: 1650 },
  signal: { line: 'Signal decoded', tint: '#7fe3ff', room: 'observatory', length: 1300 },
  contract: { line: 'Contract fulfilled', tint: '#f3c987', room: 'questboard', length: 1250 },
  forge: { line: 'Fresh from the anvil', tint: '#ff9a55', room: 'forge', length: 1250 },
  skill: { line: 'Memory Weave', tint: '#a9c4ff', room: 'observatory', length: 1200 },
  built: { line: 'The Anchor grows', tint: '#ffcf87', length: 1250 },
  clinic: { line: 'Fitted by the ripperdoc', tint: '#7ff3e4', room: 'ripperdoc', length: 1200 },
  delivery: { line: 'Left at the gate', tint: '#c9e39a', room: 'stash', length: 1050 },
  milestone: { line: 'You are still standing', tint: '#ffbf7a', length: 1150 },
  market: { line: 'A fair trade', tint: '#ffe08a', room: 'shop', length: 850 },
  power: { line: 'Circuit closed', tint: '#8df0ff', room: 'observatory', length: 1050 },
  relic: { line: 'Recovered', tint: '#f3b26a', length: 0 },
}

const svg = (body: string, name: string, box = '0 0 200 170') =>
  '<svg class="rite rite-' + name + '" viewBox="' + box + '" aria-hidden="true">' + body + '</svg>'
const star = (x: number, y: number, r: number, attr = '') =>
  `<path ${attr} d="M${x} ${y - r}l${r * 0.26} ${r * 0.74} ${r * 0.74} ${r * 0.26} ${-r * 0.74} ${r * 0.26} ${-r * 0.26} ${r * 0.74} ${-r * 0.26} ${-r * 0.74} ${-r * 0.74} ${-r * 0.26} ${r * 0.74} ${-r * 0.26}z"/>`

const chestTones: Record<string, [string, string, string, string, string]> = {
  // wood, wood in shadow, metal, metal in light, jewel
  common: ['#67717d', '#343d49', '#8995a2', '#c1ccd5', '#e2e8ee'],
  uncommon: ['#4e6b41', '#2c4229', '#8c7a4a', '#dcc684', '#8bf1ad'],
  rare: ['#335a80', '#1b3450', '#7f93a5', '#d5e8f5', '#78bcff'],
  epic: ['#583a80', '#321e50', '#9c7b45', '#f1cf8a', '#cd9aff'],
  legendary: ['#9a5a1e', '#5d2f10', '#d79a3a', '#fff0b0', '#ffdf7a'],
  mythical: ['#6d1c2c', '#3c0c19', '#d3a24a', '#fff1bd', '#ff849c'],
}
/** One chest, drawn in facets like the rest of the loot. Higher grades wear more metal. */
export function chestArt(grade = 'Common') {
  const key = grade.toLowerCase()
  const [wood, shade, metal, light, jewel] = chestTones[key] ?? chestTones.common!
  const rank = Math.max(0, Object.keys(chestTones).indexOf(key))
  const bands = [48, 100, 152]
    .filter((_, i) => rank > 0 || i !== 1)
    .map(
      (x) =>
        `<path fill="${metal}" d="M${x - 9} 88h18l-1.5 62h-15z"/><path fill="${light}" d="M${x - 9} 88h5l0 62h-3.500z"/>`,
    )
    .join('')
  const horns =
    rank > 2
      ? `<path fill="${light}" d="M22 92 6 78 14 100 24 108zM178 92l16-14-8 22-10 8z"/><path fill="${metal}" d="M24 150 10 160 40 154zM176 150l14 10-30-6z"/>`
      : ''
  const crown =
    rank > 3
      ? `<path fill="${light}" d="M76 28 84 10l10 12 6-18 6 18 10-12 8 18z"/>` + star(100, 6, 7, `fill="${jewel}"`)
      : ''
  return svg(
    `<linearGradient id="chest-beam-${key}" x2="0" y1="1" y2="0"><stop stop-color="${jewel}" stop-opacity=".85"/><stop offset=".45" stop-color="${jewel}" stop-opacity=".28"/><stop offset="1" stop-color="${jewel}" stop-opacity="0"/></linearGradient><ellipse class="rite-shadow" cx="100" cy="156" rx="86" ry="9" fill="#0008"/>
    <g class="rite-shake">${horns}
      <g class="chest-open"><path fill="${shade}" d="M22 84 30 34Q100 14 170 34L178 84Z"/><path fill="#160d0b" d="M34 80 40 42Q100 26 160 42L166 80Z"/><path fill="${jewel}" opacity=".35" d="M44 80 50 50Q100 38 150 50L156 80Z"/></g>
      <g class="chest-light"><path fill="url(#chest-beam-${key})" d="M34 88 -14 -46H214L166 88Z"/><path fill="url(#chest-beam-${key})" d="M72 88 50 -46H86L92 88ZM110 88 122 -46H160L132 88Z"/></g>
      <path fill="${shade}" d="M22 86H178L170 152H30Z"/><path fill="${wood}" d="M26 90H174L172 108H28ZM29 111H171L169.500 129H30.500ZM31 132H169L168 148H32Z"/>
      <path fill="#fff" opacity=".1" d="M26 90H174L173.500 94H26.500ZM29 111H171L170.500 114H29.500ZM31 132H169L168.500 134.500H31.500Z"/>${bands}
      <path fill="${metal}" d="M20 82H180V92H20Z"/><path fill="${light}" d="M20 82H180V85H20Z"/>
      <g class="chest-lid"><path fill="${shade}" d="M20 84V56Q24 24 58 20H142Q176 24 180 56V84Z"/><path fill="${wood}" d="M26 80V58Q30 30 60 26H140Q170 30 174 58V80Z"/><path fill="#fff" opacity=".13" d="M34 48Q42 32 62 30H138Q158 32 166 48Q150 38 134 37H66Q50 38 34 48Z"/>
        ${[48, 100, 152]
          .filter((_, i) => rank > 0 || i !== 1)
          .map(
            (x) =>
              `<path fill="${metal}" d="M${x - 9} 84V25h18v59z"/><path fill="${light}" d="M${x - 9} 84V26h5v58z"/>`,
          )
          .join('')}${crown}</g>
      <g class="chest-lock"><path fill="${light}" d="M100 66 122 84 116 112 100 122 84 112 78 84Z"/><path fill="${metal}" d="M100 73 116 87 111 108 100 115 89 108 84 87Z"/><path fill="#140d12" d="M100 82a7 7 0 0 1 4 13l3 11H93l3-11a7 7 0 0 1 4-13Z"/>${star(100, 94, 9, `class="chest-gem" fill="${jewel}"`)}</g>
    </g>`,
    'chest',
  )
}

const line = 'pathLength="1"'
const rites: Partial<Record<Occasion, (learned?: Skill) => string>> = {
  contract: () =>
    svg(
      `<g class="scroll-sheet"><path fill="#e8d3a4" d="M40 30H160L164 60 158 92 163 130 158 146H42L37 122 43 88 36 56Z"/><path fill="#c9a86d" d="M40 30H160L161 40H39ZM42 146H158L160 136H41Z"/>
        <g stroke="#6b4a2a" stroke-width="3" fill="none"><path ${line} class="ink" d="M58 56H142"/><path ${line} class="ink" d="M58 70H130"/><path ${line} class="ink" d="M58 84H138"/><path ${line} class="ink" d="M58 98H104"/></g></g>
      <g class="scroll-top"><path fill="#7d5130" d="M26 18H174V34H26Z"/><path fill="#b98350" d="M26 18H174V23H26Z"/><path fill="#d8a95e" d="M18 14H30V38H18ZM170 14H182V38H170Z"/></g>
      <g class="scroll-foot"><path fill="#7d5130" d="M26 142H174V158H26Z"/><path fill="#b98350" d="M26 142H174V147H26Z"/><path fill="#d8a95e" d="M18 138H30V162H18ZM170 138H182V162H170Z"/></g>
      <g class="scroll-seal"><path fill="#7c1420" d="M130 86 142 90 153 86 159 97 169 103 166 115 170 126 159 132 153 143 141 139 129 143 122 132 112 126 116 114 112 103 123 97Z"/><path fill="#c22a3a" d="M141 93a21 21 0 1 1-.1 0Z"/><path fill="none" stroke="#7c1420" stroke-width="2" d="M141 98a16 16 0 1 1-.1 0Z"/>${star(141, 114, 13, 'fill="#ffb1a6"')}</g>`,
      'scroll',
    ),
  forge: () =>
    svg(
      `<ellipse cx="100" cy="158" rx="72" ry="8" fill="#0009"/><path fill="#39424b" d="M30 88H132Q168 92 186 84 178 112 134 114L126 128H142L150 154H50L58 128H74L68 114Q40 112 30 88Z"/><path fill="#6f7d88" d="M30 88H132Q168 92 186 84L183 91Q162 99 132 97H33Z"/><path fill="#232a31" d="M58 128H142L144 136H55Z"/>
      <g class="forge-bar"><path fill="#ff8a2a" d="M52 78H138L144 88H46Z"/><path fill="#fff0b0" d="M58 80H132L134 84H56Z"/></g>
      <g class="forge-hammer"><path fill="#8a5a36" d="M104 40 180 6l4 8-76 34z"/><path fill="#b98350" d="M104 40 180 6l1.500 3-76 34z"/><path fill="#56626d" d="M84 26 112 14 128 52 100 64Z"/><path fill="#94a4b0" d="M84 26 112 14 115 22 87 34Z"/></g>`,
      'forge',
    ),
  skill: (learned) => {
    const heart = learned
      ? `<g class="weave-heart"><g transform="translate(56 42)scale(1.375)">${studyMedal(learned)}</g></g>`
      : star(100, 86, 38, 'class="weave-heart" fill="#fff"')
    const at = [
      [100, 22],
      [150, 48],
      [164, 104],
      [122, 146],
      [68, 140],
      [34, 96],
      [52, 44],
    ] as const
    return svg(
      `<g fill="none" stroke="currentColor" stroke-width="2"><path ${line} class="ink weave" d="${at.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join('')}Z"/><path ${line} class="ink weave late" d="M${at[0].join(' ')}L${at[3].join(' ')}L${at[6].join(' ')}L${at[2].join(' ')}L${at[5].join(' ')}L${at[1].join(' ')}L${at[4].join(' ')}Z" opacity=".5"/></g>
      ${at.map(([x, y], i) => star(x, y, 9, `class="node" style="--n:${i}" fill="currentColor"`)).join('')}${heart}`,
      'weave',
    )
  },
  built: () =>
    svg(
      `<ellipse cx="100" cy="154" rx="84" ry="8" fill="#0007"/><g class="house-body"><path fill="#5b3b27" d="M44 82H156V150H44Z"/><path fill="#7a5236" d="M44 82H156V94H44ZM44 104H156V114H44ZM44 126H156V136H44Z"/><path fill="#ffc873" d="M56 98H78V120H56ZM122 98H144V120H122Z"/><path fill="#24160f" d="M88 104H112V150H88Z"/><path fill="#2f5d5a" d="M100 24 176 84 160 90 100 44 40 90 24 84Z"/><path fill="#4c8d82" d="M100 24 176 84 170 86 100 32 30 86 24 84Z"/><path fill="#6c7a80" d="M134 30H148V62L134 50Z"/></g>
      <g fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"><path ${line} class="ink plan" d="M24 84 100 24 176 84 160 90 100 44 40 90Z"/><path ${line} class="ink plan" d="M44 86V150H156V86"/><path ${line} class="ink plan" d="M88 150V104H112V150M56 98H78V120H56ZM122 98H144V120H122Z"/></g>`,
      'house',
    ),
  clinic: () =>
    svg(
      `<g fill="none" stroke="currentColor" stroke-width="2"><path opacity=".5" d="M56 34H144V122H56Z"/><path d="M66 44H134V112H66Z"/><path opacity=".7" d="M74 34V18M91 34V18M109 34V18M126 34V18M74 122V138M91 122V138M109 122V138M126 122V138M56 52H40M56 69H40M56 87H40M56 104H40M144 52H160M144 69H160M144 87H160M144 104H160"/></g>
      <path class="pulse-heart" fill="currentColor" d="M100 98 78 76Q70 62 82 56 94 52 100 64 106 52 118 56 130 62 122 76Z"/>
      <path ${line} class="ink pulse" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" d="M4 80H66L76 80 84 50 96 112 106 66 112 80H196"/>`,
      'pulse',
    ),
  signal: () =>
    svg(
      `<g fill="none" stroke="currentColor" stroke-width="2">${[22, 38, 54, 70].map((r, i) => `<circle class="echo-ring" style="--n:${i}" cx="100" cy="85" r="${r}"/>`).join('')}</g>
      <path ${line} class="ink wave" fill="none" stroke="#fff" stroke-width="3.500" d="M6 85Q18 60 30 85T54 85Q64 20 76 85T100 85Q112 150 124 85T148 85Q158 58 170 85T194 85"/>
      ${star(100, 85, 26, 'class="wave-heart" fill="#fff"')}`,
      'signal',
    ),
  delivery: () =>
    svg(
      `<ellipse class="rite-shadow" cx="100" cy="156" rx="74" ry="9" fill="#0008"/><g class="crate"><path fill="#4a3320" d="M36 58H164V152H36Z"/><path fill="#8a6238" d="M42 64H158V82H42ZM42 86H158V104H42ZM42 108H158V126H42ZM42 130H158V146H42Z"/><path fill="#b98a50" d="M42 64H158V68H42ZM42 86H158V89H42ZM42 108H158V111H42ZM42 130H158V133H42Z"/><path fill="#5d6b57" d="M30 52H52V156H30ZM148 52H170V156H148Z"/><path fill="#93a886" d="M30 52H36V156H30ZM148 52H154V156H148Z"/>${star(100, 106, 24, 'fill="#f2e6b4"')}
        <g class="crate-lid"><path fill="#6d4a2a" d="M28 42H172V60H28Z"/><path fill="#c39458" d="M28 42H172V47H28Z"/></g></g>`,
      'crate',
    ),
  milestone: () =>
    svg(
      `<g class="laurel" fill="#e0a748">${[-1, 1]
        .map((s) =>
          Array.from({ length: 8 }, (_, i) => {
            const a = 0.42 + i * 0.29
            const x = 100 + s * Math.sin(a) * 68
            const y = 90 + Math.cos(a) * 66
            return `<path class="leaf" style="--n:${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(s * (90 + a * -57)).toFixed(0)})" d="M0 -13Q9 -3 0 13Q-9 -3 0 -13Z"/>`
          }).join(''),
        )
        .join('')}</g>
      <circle cx="100" cy="86" r="42" fill="#131f22" stroke="#e0a748" stroke-width="3"/><circle ${line} class="ink sweep" cx="100" cy="86" r="35" fill="none" stroke="currentColor" stroke-width="7" transform="rotate(-90 100 86)"/>${star(100, 86, 22, 'class="wave-heart" fill="#fff3cc"')}`,
      'laurel',
    ),
  market: () =>
    svg(
      `<ellipse cx="100" cy="150" rx="50" ry="7" fill="#0007"/><g class="coin"><circle cx="100" cy="82" r="50" fill="#a5641c"/><circle cx="100" cy="78" r="50" fill="#f0b23e"/><circle cx="100" cy="78" r="40" fill="#c98422"/><circle cx="100" cy="78" r="36" fill="#ffd468"/>${star(100, 78, 26, 'fill="#8a4f12"')}</g>`,
      'coin',
    ),
  power: () =>
    svg(
      `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path ${line} class="ink trace" d="M4 40H44L66 62"/><path ${line} class="ink trace" d="M4 130H44L66 108"/><path ${line} class="ink trace" d="M196 40H156L134 62"/><path ${line} class="ink trace" d="M196 130H156L134 108"/><path ${line} class="ink trace" d="M100 2V38M100 168V132"/></g>
      <path fill="#101c26" stroke="currentColor" stroke-width="3" d="M100 38 141 61V109L100 132 59 109V61Z"/><path class="pulse-heart" fill="currentColor" d="M108 48 76 90H96L90 122 126 78H105Z"/>`,
      'circuit',
    ),
}
export function riteArt(kind: Occasion, grade?: string, learned?: Skill) {
  return kind === 'chest' ? chestArt(grade) : (rites[kind]?.(learned) ?? '')
}
/** Blows of a hammer, a seal, a landing: the moments that sound and throw sparks, in ms. */
const strikes: Partial<Record<Occasion, [at: number, cue: Cue, sparks: number][]>> = {
  chest: [
    [120, 'fly', 0],
    [420, 'fly', 0],
    [760, 'slam', 12],
    [980, 'finish', 40],
  ],
  forge: [
    [330, 'slam', 12],
    [650, 'slam', 14],
    [970, 'slam', 26],
  ],
  contract: [
    [80, 'drop', 0],
    [850, 'slam', 22],
  ],
  skill: [
    [60, 'drop', 0],
    [820, 'slam', 26],
  ],
  built: [
    [80, 'drop', 0],
    [480, 'drop', 0],
    [820, 'slam', 24],
  ],
  clinic: [
    [120, 'drop', 0],
    [700, 'slam', 14],
  ],
  signal: [
    [60, 'drop', 0],
    [860, 'slam', 24],
  ],
  delivery: [[380, 'slam', 14]],
  milestone: [
    [60, 'drop', 0],
    [780, 'slam', 28],
  ],
  market: [[430, 'slam', 14]],
  power: [
    [60, 'drop', 0],
    [620, 'slam', 22],
  ],
}

type Stage = {
  dialog: HTMLElement
  scene: Scene
  tint: string
  cue: (step: Cue) => void
  sparks: (anchor: Element, color: string, count: number) => void
  done: () => void
  learned?: Skill
  /** Colours of the grades, for the light that climbs under a chest's lid. */
  tints?: readonly string[]
  /** The voice of a chest. Without it the ordinary cues are used. */
  chest?: (what: HaulCue, grade: number) => void
}
/** Plays the opening of an occasion over the frame. The returned function ends it at once. */
export function openScene({ dialog, scene, tint, cue, sparks, done, tints, chest, learned }: Stage) {
  if (scene.kind === 'chest' && tints) {
    const rite = document.createElement('div')
    rite.className = 'rite-stage chest-stage'
    rite.style.setProperty('--beam', tints[0])
    rite.innerHTML = '<div class="rite-body"></div><strong></strong>'
    dialog.append(rite)
    dialog.classList.add('unsealing')
    let rest: ReturnType<typeof setTimeout> | undefined
    const leave = () => {
      if (!rite.isConnected) return
      clearTimeout(rest)
      rite.remove()
      dialog.classList.remove('unsealing')
      done()
    }
    const grade = Math.max(
      0,
      GRADES.findIndex((g) => g === scene.grade),
    )
    const skip = climbChest({
      box: rite.querySelector<HTMLElement>('.rite-body')!,
      grade,
      tints,
      cue: chest ?? (() => {}),
      sparks,
      open() {
        // Its name comes with the light, and the loot follows a breath later.
        rite.style.setProperty('--beam', tints[grade])
        rite.querySelector('strong')!.textContent = scene.grade + ' chest'
        rite.classList.add('named')
        rest = setTimeout(leave, 640)
      },
    })
    return () => {
      skip()
      leave()
    }
  }
  const look = occasions[scene.kind]
  const rite = document.createElement('div')
  rite.className = 'rite-stage'
  rite.style.setProperty('--beam', tint)
  rite.style.setProperty('--length', look.length + 'ms')
  rite.innerHTML = '<div class="rite-body">' + riteArt(scene.kind, scene.grade, learned) + '</div><strong></strong>'
  rite.querySelector('strong')!.textContent = scene.kind === 'chest' ? scene.grade + ' chest' : look.line
  dialog.append(rite)
  dialog.classList.add('unsealing')
  const timers = (strikes[scene.kind] ?? []).map(([at, step, count]) =>
    setTimeout(() => {
      cue(step)
      if (count) sparks(rite.firstElementChild!, tint, count)
    }, at),
  )
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    timers.forEach(clearTimeout)
    rite.remove()
    dialog.classList.remove('unsealing')
    done()
  }
  timers.push(setTimeout(end, look.length))
  return end
}

export const WHEEL = 16
const TURNS = 3
/** Where the wheel stands at a share of its run: fast, then ever slower, a hair past the card and back. */
export function wheelAngle(share: number) {
  const step = 360 / WHEEL
  const whole = TURNS * 360
  if (share >= 1) return whole
  const run = Math.min(1, share / 0.9)
  const past = share > 0.9 ? 0.16 * step * (1 - (share - 0.9) / 0.1) ** 2 : 0
  return share > 0.9 ? whole + past : (whole + 0.16 * step) * (1 - (1 - run) ** 2.7)
}
/** The shares of the run at which another card comes to the front. */
export function wheelTicks() {
  const step = 360 / WHEEL
  const ticks: number[] = []
  let next = step / 2
  for (let i = 1; i <= 600; i++) {
    const at = i / 600
    if (wheelAngle(at) < next) continue
    ticks.push(at)
    next += step
  }
  return ticks
}

type Wheel = Omit<Stage, 'scene' | 'tints' | 'chest'> & {
  draw: Draw
  reduced: boolean
}

/** The wheel never displays a fictitious winning card or grade. A card from
 * a physical chest has already had an opening ceremony, so skip the reel. */
export function spinWheel({ dialog, draw, tint, cue, sparks, done, reduced }: Wheel) {
  const { card, was, instead, tablet, fromChest } = draw
  const stage = document.createElement('div')
  stage.className = 'draw-stage'
  const spin = !fromChest && !reduced
  stage.innerHTML = (spin
    ? '<div class="wheel-room" aria-hidden="true"><div class="wheel">' +
      Array.from({ length: WHEEL }, (_, i) =>
        '<div class="wheel-card" style="--turn:' + i * 360 / WHEEL + 'deg"></div>').join('') +
      '</div></div><div class="wheel-mark"></div>'
    : '') + '<div class="draw-head">Card Vault<small>Drawing a card</small></div>' +
    '<div class="prize"></div><div class="prize-text" role="status"><h2></h2><p></p><em></em></div>'
  const text = stage.querySelector('.prize-text')!
  const head = stage.querySelector('.draw-head')!
  const wheel = stage.querySelector<HTMLElement>('.wheel')
  const prize = stage.querySelector<HTMLElement>('.prize')!
  tablet.setAttribute('aria-hidden', 'true')
  tablet.classList.add('spinning')
  prize.append(tablet)
  dialog.append(stage)
  dialog.classList.add('drawing')

  // Reserve the exact line count before the seal moves, including long pet
  // descriptions. The card stays anchored while the face becomes visible.
  text.setAttribute('aria-hidden', 'true')
  text.children[0]!.textContent = card.title
  text.children[1]!.textContent = card.text
  text.children[2]!.textContent = instead ?? (was ? was + ' → ' + card.rarity : 'Added to your expedition deck')
  let landed = false
  let motion: Animation | undefined
  const timers: ReturnType<typeof setTimeout>[] = []
  function light() {
    stage.classList.add('illuminated')
    dialog.style.setProperty('--accent', tint)
    head.textContent = fromChest ? 'From the chest' : 'Card Vault'
  }
  function showFace() {
    tablet.classList.remove('spinning')
    tablet.removeAttribute('aria-hidden')
    head.textContent = instead ? 'Mythical copy' : was ? 'Grade raised' : 'New card'
    text.removeAttribute('aria-hidden')
    stage.classList.add('face-up')
  }
  const land = () => {
    if (landed) return
    landed = true
    timers.forEach(clearTimeout)
    motion?.cancel()
    if (!stage.classList.contains('illuminated')) light()
    if (!stage.classList.contains('face-up')) showFace()
    if (!reduced && !document.hidden) {
      cue('slam')
      sparks(prize, tint, 10 + 3 * Math.max(0, GRADES.findIndex(g => g === card.rarity)))
    }
    done()
  }
  function turn() {
    motion = prize.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],
      {duration:185, easing:'ease-in', fill:'forwards'})
    motion.onfinish = () => {
      if (landed) return
      motion?.cancel()
      showFace()
      cue('fly')
      motion = prize.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],
        {duration:285, easing:'cubic-bezier(.15,.64,.27,1)'})
      motion.onfinish = land
    }
  }
  function reveal() {
    if (landed) return
    motion?.cancel()
    light()
    cue('drop')
    timers.push(setTimeout(turn, 680))
  }
  if (reduced || !prize.animate) land()
  else if (!wheel) reveal()
  else {
    const duration = occasions.draw.length - 1150
    const frames = Array.from({ length: 73 }, (_, i) => ({
      transform: 'translateZ(calc(var(--radius) * -1)) rotateY(' + (-wheelAngle(i / 72)).toFixed(3) + 'deg)',
    }))
    motion = wheel.animate(frames, { duration, fill: 'forwards' })
    let last = -100
    for (const at of wheelTicks()) {
      if (at * duration - last < 80) continue
      last = at * duration
      timers.push(setTimeout(() => cue('tick'), last))
    }
    motion.onfinish = reveal
  }
  return land
}
