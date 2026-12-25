import { WEAPON_SPECS } from './combat.ts'
import { FEATS } from './feats.ts'
import {
  callRate,
  gain,
  lensTime,
  plateDamage,
  recoveryRate,
  scatterAngle,
  stoneHit,
  swordCadence,
  type Discipline,
} from './stationRanks.ts'

// One identical pair of trials for any two ranks. No simulation clock, hero or inventory is borrowed.
export const shell = 310
export function stoneTrial(rank: number, hits: number) {
  const blow = stoneHit(plateDamage(100, 0, gain(rank)), true)
  const count = Math.ceil(shell / blow)
  return { left: Math.max(0, shell - Math.round(hits * blow)), count }
}

export function shotTrial(rank: number, sample: number) {
  const gun = WEAPON_SPECS.shotgun
  // Reproducible scatter for each pull. Trace the centre of each pellet to a plane eight metres away.
  let seed = sample + 71
  const holes = Array.from({ length: gun.pellets }, (_, i) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const angle = scatterAngle(i, gun.pellets, gun.pellets, gun.spread, seed / 4294967296) * (1 - gain(rank))
    return 8 * Math.tan(angle)
  })
  return { holes, width: Math.max(...holes) - Math.min(...holes) }
}

type Timed = Exclude<Discipline, 'steady' | 'breaker'>
export function interval(mode: Timed, rank: number) {
  const bonus = gain(rank)
  switch (mode) {
    case 'return':
      return swordCadence(WEAPON_SPECS.katana.cadence, bonus)
    case 'cooling':
      return lensTime(WEAPON_SPECS.glassgun.reload, bonus)
    case 'footing':
      return 70 / recoveryRate(false, bonus)
    case 'bond':
      return FEATS.foxfire.recharge / callRate(1, 0, bonus)
  }
}

const actions = {
  breaker: 'Strike both dummies',
  steady: 'Fire both patterns',
  return: 'Compare sword recovery',
  cooling: 'Compare cooling',
  footing: 'Compare guard recovery',
  bond: 'Compare call charge',
}
const clocks = {
  return: 'One swing interval · ¼ speed',
  cooling: 'One full reload · real time',
  footing: 'Restore 70 guard · real time',
  bond: 'Foxfire from empty · 10× speed',
}

export function dummy(left: number) {
  const wear = 1 - left / shell
  return `<svg viewBox="0 0 128 105" aria-hidden="true">
    <path d="M56 104V28H72V104M18 45V33H110V45Z" fill="#694329" stroke="#bd8653" stroke-width="2"/>
    <path d="M26 30V48M31 30V48M97 30V48M102 30V48M58 93H70M58 97H70" stroke="#e0b372" stroke-width="3"/>
    <path d="M48 18L52 7 64 3 76 7 80 18 75 29H53Z" fill="#937252" stroke="#edc186"/>
    <path d="M50 12L77 17M50 17L76 12M53 22L74 21" stroke="#432f22" stroke-width="3"/>
    <path d="M37 27L64 32 91 27 94 64 74 83H54L34 64Z" fill="#442e21" stroke="#c59859" stroke-width="2"/>
    <circle cx="64" cy="54" r="19" fill="#ae5635" stroke="#edc186"/>
    <circle cx="64" cy="54" r="10" fill="#773724" stroke="#edc186"/>
    ${
      left
        ? `<g class="trial-armour">
      <path d="M64 24L94 34 88 68 64 87 40 68 34 34Z" fill="#233437" stroke="#dab177" stroke-width="2"/>
      <path d="M64 25L93 35 64 49 35 35Z" fill="#94a1a0"/>
      <path d="M35 35L64 49 64 85 41 67Z" fill="#53676a"/>
      <path d="M64 31L87 39 82 64 64 78 46 64 41 39Z" fill="none" stroke="#d1bc8e"/>
      <path d="M64 37L75 51 64 69 53 51Z" fill="#272f34" stroke="#ffd889" stroke-width="2"/>
      <path d="M64 43L70 51 64 61 58 51Z" fill="currentColor"/>
      ${wear > 0.15 ? '<path d="M35 34L51 44 50 51 60 54 46 54 44 46Z" fill="#101819"/>' : ''}
      ${wear > 0.44 ? '<path d="M93 36L83 52 75 52 84 58 80 67 70 50 80 47Z" fill="#131813"/>' : ''}
      ${wear > 0.75 ? '<path d="M60 84L56 69 65 64 64 55 71 65 62 71Z" fill="#111715"/>' : ''}
    </g>`
        : ''
    }
    <path class="trial-flash" d="M64 27L67 51 89 54 67 57 64 79 61 57 39 54 61 51Z" fill="#fff3bd"/>
  </svg>`
}

function fan(holes: number[]) {
  return `<svg viewBox="0 0 128 105" aria-hidden="true">
    <path d="M12 16H116M25 35H103M35 56H93M46 76H82M64 16V97" stroke="#557276" stroke-dasharray="3 3"/>
    <path d="M5 8H123V21H5Z" fill="#503b2b" stroke="#c39b63"/>
    <path d="M6 17H122M6 11H122" stroke="#816043"/>
    ${holes.map((x) => `<path d="M64 96L${64 + x * 24} 15" stroke="currentColor" opacity=".8" class="trial-ray"/><circle cx="${64 + x * 24}" cy="15" r="2.6" fill="#1e1510" stroke="currentColor"/>`).join('')}
    <path d="M59 102L64 88 69 102Z" fill="#fff0b8"/>
 </svg>`
}

export function trial(mode: Discipline, from: number, to: number) {
  const box = document.createElement('div')
  box.className = 'station-trial'
  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = 'hideout-action hideout-secondary'
  trigger.dataset.campAction = 'trial-' + mode
  trigger.textContent = actions[mode]
  const results = document.createElement('div')
  results.setAttribute('role', 'status')
  results.setAttribute('aria-atomic', 'true')
  box.append(trigger, results)
  let n = 0
  trigger.addEventListener('click', () => {
    n++
    const last = mode === 'breaker' && n >= stoneTrial(from, n).count
    const caption =
      mode === 'breaker'
        ? 'Stone shell · ' + shell + ' HP · Hit ' + n
        : mode === 'steady'
          ? 'Shotgun · width at 8 m · shot ' + n
          : clocks[mode]
    const rows = [from, to].map((rank) => {
      let art: string, readout: string
      if (mode === 'breaker') {
        const { left, count } = stoneTrial(rank, n)
        art = dummy(left)
        readout = left ? left + ' HP left' : 'Broke on hit ' + count
      } else if (mode === 'steady') {
        const { holes, width } = shotTrial(rank, n)
        art = fan(holes)
        readout = width.toFixed(2) + ' m'
      } else {
        const time = interval(mode, rank)
        const duration = time * (mode === 'return' ? 4 : mode === 'bond' ? 0.1 : 1)
        readout = time.toFixed(3) + ' s'
        art = `<div class="trial-timer"><i style="animation-duration:${duration}s"></i></div>`
      }
      return `<div>${rank ? 'Rank ' + rank : 'Base'}${art}<b>${readout}</b></div>`
    })
    results.innerHTML = `<div class="trial-pair">${rows.join('')}</div><div class="trial-legend">${caption}</div>`
    trigger.textContent = last ? 'Reset and strike' : actions[mode]
    if (last) n = 0
    // Keep the paired readout and the button together on narrow screens.
    box.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
  return box
}
