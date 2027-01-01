import { approach, farStamp } from './logStamps.ts'
import { campEmblems } from './campEmblems.ts'
import { studyMedal } from './weaveStones.ts'
import { SKILLS, type Skill } from './talents.ts'
import { housePlate, ingredient } from './housePlate.ts'
import { isManual } from './discipline.ts'
import { weaponSeal } from './weaponSeal.ts'
import { afterArt, stationGifts } from './afterArt.ts'
import { crewArt } from './crewArt.ts'
import { disc, group, paint, pair, radial, relicMount, relicPortraits, stockArt, kitArt, returnArt } from './rewardPieces.ts'
import { crest as relicCrests, relief } from './relicInsignia.ts'
import { MODEL, MAKERS, modelIds, type ModelId } from './makers.ts'
import { occasions, openScene, riteArt, spinWheel, type Scene } from './ceremony.ts'
import { artifacts, familyOf } from './coffer.ts'
import { GRADES } from './deal.ts'
import type { WearKind } from './sets.ts'
export type Reward = {
  key: string
  label: string
  amount: number
  rarity?: string
  detail?: string
  stamp?: string
  /** One physical find per unit. Coins, XP and other bulk grants still count as one reward. */
  stacked?: boolean
  section?: 'Gear' | 'Mods' | 'Pets'
  /** A workbench or Hatchery readout. Only appears after sorting a long haul. */
  guide?: string
}

const weight = (item: Reward) => item.stacked ? item.amount : 1
export const rewardCount = (items: readonly Reward[]) => items.reduce((n, item) => n + weight(item), 0)

export type Cue = 'drop' | 'slam' | 'fly' | 'store' | 'finish' | 'tick'

/** Summarise the physical finds on long expedition receipts only.
 * Values on a discovery (coins, marks, XP) never inflate a tab count. */
export function receiptSections(items: readonly Reward[]) {
  if (items.length <= 9) return []
  const counts = { All: 0, Gains: 0, Gear: 0, Mods: 0, Pets: 0 }
  for (const item of items) {
    const n = weight(item)
    counts.All += n
    counts[item.section ?? 'Gains'] += n
  }
  const options = Object.entries(counts).filter(([, n]) => n > 0)
  return options.length > 2 ? options : []
}

function arrange(grid: HTMLUListElement, tiles: HTMLLIElement[], items: readonly Reward[], update: () => void) {
  const options = receiptSections(items)
  if (!options.length) return
  const wrapper = document.createElement('div')
  wrapper.className = 'loot-index'
  const controls = document.createElement('div')
  controls.setAttribute('role', 'group')
  controls.setAttribute('aria-label', 'Filter rewards')
  grid.replaceWith(wrapper)
  wrapper.append(controls, grid)
  const buttons = options.map(([name, count]) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-pressed', String(name === 'All'))
    const number = document.createElement('span')
    number.textContent = count.toLocaleString('en-US')
    button.append(name, number)
    button.onclick = () => {
      for (const node of buttons) node.setAttribute('aria-pressed', String(node === button))
      tiles.forEach((tile, i) => {
        const item = items[i]
        const filtered = name !== 'All'
        tile.hidden = filtered && (item.section ?? 'Gains') !== name
        if (!item.guide || tile.hidden) return
        const line = filtered ? [item.guide, item.detail].filter(Boolean).join(' · ') : item.detail
        const readout = tile.querySelector('.loot-detail')
        tile.classList.toggle('loot-readout', !!line)
        if (!line) return readout?.remove()
        const text = readout ?? document.createElement('span')
        text.textContent = line
        if (!readout) {
          text.className = 'loot-detail'
          tile.querySelector('.loot-piece')!.append(text)
        }
      })
      grid.setAttribute('aria-label', name === 'All' ? 'Rewards' : name)
      grid.scrollTop = 0
      update()
    }
    controls.append(button)
    return button
  })
}

// A stack of identical goods has one face. Every distinct face gets its own
// impact and flight, even if a long frame or a rotated phone stalls the clock.
export function receiptBeat(count: number) {
  return Math.round(Math.max(880 / 3, Math.min(880, 4800 / Math.max(1,count))))
}

export function playReceipt(count: number, cue: (step: Cue, start: number, end: number, beat: number) => void) {
  return playReveals(count, (step, i, beat) => cue(step, i, Math.min(i + 1, count), beat))
}

export function playReveals(count: number, cue: (step: Cue, index: number, beat: number) => void) {
  const beat = receiptBeat(count)
  const steps = ['drop', 'slam', 'fly', 'store'] as const
  const ends = [0, .2, .49, .92, 1].map(f => Math.round(f * beat))
  let timer: ReturnType<typeof setTimeout> | undefined
  let finished = false
  let index = 0, phase = 0
  function finish() {
    if (finished) return
    finished = true
    clearTimeout(timer)
    cue('finish', count, beat)
  }
  function next() {
    if (finished) return
    cue(steps[phase], index, beat)
    if (finished) return
    const delay = ends[phase + 1] - ends[phase]
    if (++phase === steps.length) {
      phase = 0
      index++
    }
    timer = index < count ? setTimeout(next, delay) : setTimeout(finish, delay + 180)
  }
  if (count > 0) next()
  else finish()
  return finish
}

// Faceted game pieces. No SVG ids or references, so a moving copy can coexist with its original.
const shine = paint(
  'fffbd6',
  'M49 3l2 7 6 2-6 2-2 7-2-7-7-2 7-2zM11 40l1.5 4.5L17 46l-4.5 1.5L11 52l-1.5-4.5L5 46l4.5-1.5Z',
)
const mirroredShine = group('translate(64 0) scale(-1 1)', shine)

// Artwork stays in the same 64-unit coordinate system at HUD and card size.
// Bake repeated details into the markup once, never during a frame.
function gem(x: number, y: number, r: number, shade: string, face: string, light: string) {
  return group(
    `translate(${x} ${y}) scale(${r / 10})`,
    disc(shade, 10, 0, 0) +
      disc(face, 8.5, 0, -1) +
      paint(light, 'M-8 1Q-9-9 2-9L-3-3 5-6 7 0 0 4Z') +
      paint('ffffff', 'M-7-3Q-6-8 1-8L-3-4ZM4 5 8 1 7 5Z'),
  )
}

const weaponArt = {
  emberfan:
    disc('551e21', 22) +
    paint('dd3b26', 'M32 60 5 19 24 30 18 5 32 19 45 4 41 30 61 19Z') +
    paint('ffa52d', 'M32 59 12 27 26 39 24 15 32 26 41 14 38 39 52 27Z') +
    paint('fff5c3', 'M32 56 24 40 30 44 32 29 35 44 40 40Z') + shine,
  rimegate:
    disc('214564', 23) +
    radial(6, paint('59baff', 'M32 1 39 17 32 27 25 17Z') + paint('dbfcff', 'M32 1V27L25 17Z')) +
    gem(32, 32, 9, '175583', '92efff', 'fcffff') + shine,
  boltstep:
    disc('313773', 23) +
    paint('729aff', 'M2 32H27L16 38ZM6 21H29L19 26ZM6 44H27L19 49Z') +
    paint('a3d8ff', 'M32 4H55L36 26H54L18 60 28 35H13Z') +
    paint('ffffff', 'M34 7H46L22 31H18ZM31 29H45L27 47Z') + shine,
  witchfire:
    disc('441632', 22) +
    paint('ff3863', 'M32 3Q35 13 44 17L46 10Q54 24 40 30H24Q9 23 19 13L23 19Q31 14 32 3Z') +
    paint('ffdcce', 'M32 17Q45 27 32 32Q20 27 32 17Z') +
    paint('d99a46', 'M11 28H53Q52 42 35 46V53L48 59H16L29 53V46Q12 42 11 28Z') +
    paint('fff4af', 'M13 29H51V32H13ZM17 33 27 35 31 44 24 40Z') +
    gem(34, 37, 5, '7f1d40', 'ff3978', 'fff3d4') + shine,
  starfall:
    disc('563820', 21) +
    radial(6, paint('dd9041', 'M32 0 38 23 32 28 26 23Z') + paint('ffe78e', 'M32 0V28L26 23Z')) +
    disc('ffcc55', 14) + paint('fffbe4', 'M32 6 36 27 52 32 36 36 32 58 28 36 12 32 28 27Z') + shine,
  earthdrum:
    disc('381e26',25) +
    paint('bc3127','M8 24H56V48Q32 61 8 48Z') + paint('7d1930','M32 29H56V48Q45 54 32 54Z') +
    paint('f1b558','M8 29 19 46 30 31H34L45 46 56 29V36L46 52 32 36 18 52 8 36ZM7 46Q32 58 57 46V51Q32 62 7 51Z') +
    paint('fed680','M6 24C6 9 58 9 58 24S6 39 6 24Z') +
    paint('b24838','M10 23C10 13 54 13 54 23S10 33 10 23Z') +
    pair(paint('fff3ca','M5 4 8 2 30 22 27 25Z') + disc('fba548',5,26,21) + disc('fff6b8',2,25,19)) + shine,
  greenward:
    paint('d4ac51','M32 1Q41 9 58 10Q57 44 32 62Q7 44 6 10Q23 9 32 1Z') +
    paint('0f4e3e','M32 5Q41 12 54 13Q52 42 32 57Q12 42 10 13Q23 12 32 5Z') +
    pair(paint('35ba79','M29 40Q13 37 15 18Q28 21 29 40ZM30 50Q17 49 15 35Q28 39 30 50Z')) +
    paint('adff91','M32 48Q24 20 32 10Q40 20 32 48Z') +
    pair(paint('e6ffcb','M32 46 19 24 32 40Z')) + shine,
  nightglass:
    disc('48285a',24) + disc('a580ff',21,33,26) + disc('1b1234',20,39,20) +
    paint('fdeaff','M26 5Q1 40 47 44Q20 57 12 29Q10 10 26 5ZM45 4 47 11 55 13 47 15 45 23 43 15 35 13 43 11Z') +
    paint('b591ff','M19 29 8 49 16 45 3 61 6 39 8 45ZM39 24 23 52 30 48 19 63 21 45 23 49Z') +
    paint('fff4fe','M56 25 43 49 51 44 37 61 40 40 43 46Z') + shine,
  luckycoin:
    disc('844810',29) + disc('ffe38a',27) + disc('cc7718',24) + disc('ffbb36',21) +
    radial(4,paint('195a34','M32 34Q14 15 28 13L32 16 36 13Q50 15 32 34Z') +
      paint('80df58','M32 30Q17 13 29 16L32 19Z')) +
    gem(32,32,5,'227c4c','d5ff64','ffffff') + shine,
  windboot:
    disc('1b3859',24) +
    paint('ae5a28','M19 14H40V34L47 41 59 44V54H13V42L19 34Z') +
    paint('ffcb66','M15 12H42V19H15ZM11 49H60V56H11ZM31 24H40V28H31ZM31 31H40V35H31Z') +
    paint('70cfee','M3 4Q13 16 33 17L22 40 6 33 16 30 3 21 14 22Z') +
    paint('eeffff','M3 4Q18 19 33 17L27 24Q7 19 3 4ZM3 21 26 26 22 30ZM6 33 22 33 20 37Z') +
    gem(27,30,6,'196199','b2eeff','ffffff') + shine,
  ironheart:
    paint('3a465b','M32 60 3 31V17L15 5H26L32 12 38 5H49L61 17V31Z') +
    paint('bac7d0','M32 55 7 29V19L16 9H25L32 16 40 9H48L57 19V29Z') +
    paint('506479','M32 49 11 28 21 19 32 24 43 19 53 28ZM32 16 41 9 32 29 23 9Z') +
    paint('f1e4c6','M7 19 16 9H24L13 19 10 30ZM31 55 30 29H34L33 55Z') +
    gem(32,29,10,'7a1424','f34938','ffdea0') + pair(disc('ebce79',2,14,24)) + shine,
  flareguard:
    radial(12, paint('ffb33f', 'M29 12 32 1 35 12Z')) +
    disc('f9902d', 23) +
    disc('552337', 20) +
    disc('ffd45e', 11) +
    paint('fff9da', 'M4 35 24 31 32 18 40 31 60 35 35 38 32 50 29 38Z') +
    pair(paint('ffe48e', 'M15 20 9 23 14 29 13 24 23 28 24 25 14 22Z')) +
    shine,
  backtrace:
    disc('1c334d', 25) +
    disc('315e66', 22) +
    paint('44e4c1', 'M16 20Q51-1 60 35Q54 22 38 27L22 33 29 45 1 33 12 6Z') +
    paint('e2fff4', 'M16 20Q38 5 54 21Q34 13 17 26L12 6ZM1 33 26 39 29 45Z') +
    paint('64eac5', 'M55 44Q44 59 22 50Q47 64 59 48L62 55 63 36 45 45Z') +
    disc('f9ffff', 4, 37, 35) +
    disc('91e5ed', 2, 45, 33) +
    shine,
  tuningfork:
    radial(8, paint('86aaff', 'M32 1 35 9H29Z')) +
    disc('2a3063', 22) +
    paint('7889cb', 'M10 5 18 3 22 30Q32 42 42 30L46 3 54 5 49 34Q47 41 36 44V58H28V44Q17 41 15 34Z') +
    paint('f1f8ff', 'M10 5 14 4 19 31 24 38 15 34ZM46 3H51L45 33 37 37 42 30Z') +
    paint('b4fbff', 'M32 7 39 20 32 34 25 20Z') +
    disc('e6923c', 6, 32, 57) +
    disc('fff4cc', 3, 32, 57) +
    shine,
  lodestar:
    disc('421d25', 27) +
    disc('b27132', 25) +
    disc('211d27', 23) +
    radial(12, paint('ffe6a0', 'M31 6h2v4h-2Z')) +
    disc('ffc451', 8, 32, 14) +
    disc('442435', 4, 32, 14) +
    paint('89421e', 'M19 21 45 21 55 47 49 52 15 52 9 47Z') +
    paint('ffca6b', 'M19 21H45L54 46H10Z') +
    paint('fff4cd', 'M19 21H31L23 45H11Z') +
    paint('c06a30', 'M42 22 51 46H41L37 22Z') +
    paint('692122', 'M32 21 41 34 32 47 23 34Z') +
    paint('fff9da', 'M32 26 36 34 32 42 28 34Z') +
    shine,
  sandclock:
    pair(paint('8d572b', 'M12 8h5v48h-5z') + paint('ffdfa0', 'M12 9h2v45h-2z')) +
    paint('91f5f4', 'M17 8H47Q47 23 35 32Q47 41 47 56H17Q17 41 29 32Q17 23 17 8Z') +
    paint('184259', 'M20 10H44Q44 22 33 32Q44 43 44 54H20Q20 43 31 32Q20 22 20 10Z') +
    paint('ffca61', 'M22 18Q29 19 42 16L32 32ZM19 54L32 43 45 54Z') +
    disc('fff6c1', 1.8, 32, 35) +
    disc('ffe2a6', 1.3, 32, 40) +
    paint('c77a32', 'M8 3H56V11H8ZM8 54H56V62H8Z') +
    paint('ffdd88', 'M8 3H56V7H8ZM8 54H56V58H8Z') +
    shine,
  sunbee:
    radial(12, paint('bc7630', 'M30 14 32 2 34 14Z')) +
    disc('ffba31', 19) +
    disc('5b2e1d', 16) +
    pair(
      paint('defaff', 'M26 27Q4 6 2 26Q3 39 25 34Q4 37 10 46Q21 55 30 33Z') +
        paint('60bed8', 'M4 23 24 31 7 28ZM11 45 24 36 20 44Z'),
    ) +
    paint('281827', 'M21 25 32 10 43 25 41 42 32 59 23 42Z') +
    paint('ffd05a', 'M22 25H42L41 31H23ZM24 36H40L38 42H26ZM27 46H37L32 54Z') +
    disc('fff8ce', 3, 28, 21) +
    disc('fff8ce', 3, 36, 21) +
    shine,
  eclipse:
    radial(16, paint('ff9b35', 'M29 12 33 0 35 12Z')) +
    disc('ef7524', 25) +
    disc('fff6b8', 22) +
    disc('221c35', 19, 33, 30) +
    disc('0b0b17', 17, 34, 29) +
    paint('fff8be', 'M2 42 15 39 17 30 19 39 34 42 19 44 17 54 15 44Z'),
  cinderlock:
    group('rotate(-27 32 32)',
      paint('361f25','M4 17H59V30H35L28 37H20L14 55H1L9 33 3 29Z') +
      paint('b0572b','M9 34H22L14 53H3ZM7 16H31V34H7Z') +
      paint('efb451','M4 13H12V21H4ZM13 17H36V32H13ZM4 48H17V53H4ZM36 20H61V28H36Z') +
      paint('fff0ae','M13 17H36V20H13ZM38 19H61V23H38Z') +
      paint('502d37','M17 21H32V25H17ZM17 27H32V30H17ZM45 18H48V29H45ZM54 18H57V29H54Z') +
      paint('ff682b','M17 22H30V24H17ZM17 27H28V29H17Z')) + mirroredShine,
  keelbolt:
    group('rotate(-36 32 32)',
      paint('263147','M-1 22H62V38H29V50H18V38H9L0 45Z') +
      paint('987049','M13 17H52V37H13ZM4 24H13V31H4Z') +
      paint('f3c469','M17 15H21V39H17ZM27 15H31V39H27ZM37 15H41V39H37ZM46 15H50V39H46Z') +
      paint('86a5bb','M10 21H55V14L70 27 55 39V32H10Z') +
      paint('e2f5ff','M10 21H55V14L70 27 10 26Z') +
      paint('425168','M12 31 54 28 55 39 61 34 55 32Z')) + mirroredShine,
  hornetgun:
    group('rotate(-33 32 32)',
      paint('1b423b','M3 17H57V38H40V48H27V37H20L12 53H3L10 36H3Z') +
      paint('9bb268','M4 17H31V36H4ZM28 35H39V40H28Z') +
      paint('15836f','M32 13H62V24H32ZM32 27H62V38H32Z') +
      paint('aeff62','M15 15H20V36H15ZM7 15H12V36H7ZM32 13H62V17H32ZM32 27H62V31H32Z') +
      paint('f6ffc5','M50 12H54V25H50ZM50 26H54V39H50ZM28 42H39V45H28Z')) + mirroredShine,
  saltshot:
    group('rotate(-37 32 32)',
      paint('612f28','M-1 19H52V40H14L0 48Z') + paint('e2914e','M-1 19H49V27H10L0 35Z') +
      paint('3f5269','M16 10H60V34H16ZM11 31H24V44H11Z') +
      paint('91acba','M19 11H59V18H19ZM19 24H59V31H19Z') +
      paint('edf8ff','M18 10H60V13H18ZM18 23H60V26H18Z') +
      paint('ffce73','M31 8H36V36H31ZM51 8H56V36H51ZM12 40H23V43H12Z')) + mirroredShine,
  glacerifle:
    group('rotate(-36 32 32)',
      paint('192b50','M-3 24H65V32H34L29 45H19L21 33H10L-2 41Z') +
      paint('507dab','M9 19H45V34H9ZM18 12H33V22H18Z') +
      paint('74dbea','M4 24H44V28H4ZM13 10H42V17H13ZM40 19H65V24H40Z') +
      paint('defaff','M34 10H42V17H34ZM25 36H31L28 43H22ZM46 26H66V29H46Z') +
      paint('3bf9ff','M13 21H17V32H13ZM19 21H23V32H19ZM25 21H29V32H25ZM57 18H61V34H57Z')) + mirroredShine,
  emberkite:
    pair(paint('ac3321','M32 20 2 7 11 28 23 34 15 58 32 46Z') +
      paint('ff8629','M32 25 3 9 19 27 26 27 22 48 32 39Z') +
      paint('ffd34d','M7 11 26 19 32 31 22 19ZM20 51 31 34 32 42Z')) +
    paint('fff5c3','M32 6 40 27 32 42 24 27Z') + shine,
  hailwheel:
    disc('234970',25) + disc('45b2e8',21) + disc('103355',18) +
    radial(6,paint('82e3fb','M32 1 41 10 34 21 32 34 29 13Z') +
      paint('f0ffff','M32 1 31 21 27 14Z')) + disc('edfeff',6),
  thornshot:
    [-34,0,34].map(a=>group('rotate('+a+' 32 50)',
      paint('275a2d','M31 60 24 22 26 25 32 3 39 26 43 20 34 59Z') +
      paint('8ae04f','M31 56 26 24 32 3 33 40Z') + paint('e6ff99','M32 4 34 31 37 25Z'))).join('') + shine,
  voltlance:
    paint('5541ae','M2 55 20 25 24 31 34 22 23 18 61 3 47 39 43 31 31 42 39 45 12 61Z') +
    paint('a079fc','M4 59 32 32 23 18 61 3 42 25Z') +
    paint('7addff','M6 56 29 28 32 31 61 3 32 42 27 38Z') +
    paint('f9ffff','M3 60 30 32 27 28 61 3 32 36 29 34Z') + mirroredShine,
  gravechoir:
    pair(paint('573868','M5 46V23L16 11 24 19 26 54Z') + paint('c79beb','M5 46V23L16 11 13 32Z')) +
    paint('713856','M12 54 20 41 21 21Q32-4 43 21L44 41 52 54Z') +
    paint('f2b567','M15 48H49L53 55H11ZM24 16H40L36 8H28ZM21 22H27V41L20 46Z') +
    paint('fdf4cb','M26 50H50L52 53H31Z') + disc('ffdc7f',4,32,58) + shine,
  firefault:
    paint('842422','M5 51 2 22 15 29 24 9 32 27 43 1 45 34 59 17 55 49 32 62Z') +
    paint('f35021','M6 50 6 28 19 38 24 10 36 42 43 8 46 41 58 22 53 49 32 57Z') +
    paint('ffb23e','M11 46 19 41 25 29 32 39 43 24 48 48 34 55Z') +
    paint('fff6ad','M4 48 26 44 31 49 58 42 34 54Z'),
  glacialrift:
    paint('26589b','M3 10 20 22 28 2 42 24 57 11 61 54 4 57Z') +
    paint('439eec','M4 11 19 22 12 51ZM29 3 38 26 28 53ZM57 11 53 54 35 52Z') +
    paint('87f1fa','M4 11 12 51 6 52ZM29 3 28 52 17 49ZM57 11 56 51 61 43Z') +
    paint('e2ffff','M28 2 27 27 18 21ZM43 22 57 11 46 27ZM3 10 13 22 7 23Z') + shine,
  briarwell:
    disc('26452b',24) + disc('77a438',18) + disc('1c2b26',14) +
    radial(6,paint('78d463','M6 14 28 2 24 9 39 6 18 27 22 18Z') +
      paint('dcfe89','M28 2 24 9 6 14Z')) + disc('d8ff75',5),
  thunderhead:
    disc('5442aa',17,20,26) + disc('7353ce',18,34,19) + disc('8f77e1',14,47,26) +
    paint('c1a8ff','M7 21Q15 9 22 14Q32-8 49 15Q30 6 25 23Z') +
    paint('7ad9ff','M34 17 16 44 30 42 21 63 48 32 35 34 45 17Z') +
    paint('fff9da','M34 17 22 39 35 37 21 63 42 34 32 36 41 17Z') + mirroredShine,
  twinfall:
    [0,1].map(i=>group('translate('+(i*24)+' '+(i*9)+') scale(.67)',
      paint('ac3125','M0 55 46 1 43 20 55 15 32 64Z') +
      paint('fe802c','M8 55 45 1 35 29 51 18 26 62Z') +
      paint('ffe78c','M10 48 37 20 25 51Z') +
      disc('933821',15,17,50) + disc('ffc067',12,17,50) + disc('fff9d8',7,18,47))).join('') + mirroredShine,
  sunspike:
    paint('5a241c', 'M3 55 42 13 50 21 10 62Z') +
    paint('f59b27', 'M4 55 43 14 46 17 7 58ZM11 39 25 53 30 48 16 34Z') +
    paint('fbce59', 'M16 19 61 2 47 47 38 28Z') +
    paint('fff9dd', 'M16 19 61 2 38 28Z') +
    paint('d25620', 'M31 25 43 20 38 32 30 34Z') +
    shine,
  longbow:
    paint('d9fffa','M4 6 10 54 59 59 11 51Z') +
    paint('a55728','M2 5Q26 4 42 21Q59 37 60 62L52 52Q49 36 37 26Q25 14 12 13Z') +
    paint('ffd37a','M3 5Q25 3 42 20Q60 38 60 61L56 54Q48 17 10 9Z') +
    paint('70362a','M25 18 32 11 53 32 46 39Z') +
    paint('f0d47a','M10 51 49 12 52 15 13 54Z') +
    paint('c86433','M4 56 5 44 14 41 16 48 22 50 19 59 7 61Z') +
    paint('72d6cf','M37 9 61 2 54 26 47 16Z') + paint('fff9dd','M37 9 61 2 47 16Z') + mirroredShine,
  crossbow:
    paint('a2d1f6','M2 11 18 43 53 61 21 40Z') +
    paint('293654','M2 9Q24 4 42 22Q60 36 56 63L49 54Q51 34 31 21Q18 12 8 16Z') +
    paint('efb468','M3 9Q24 4 42 22Q60 36 56 62L52 54Q49 16 11 12Z') +
    paint('974624','M3 51 38 17 47 25 11 61 2 60Z') +
    paint('df9148','M3 51 38 17 43 21 6 57Z') +
    paint('6e95be','M13 38 34 17 47 30 26 51Z') +
    paint('c1e7ff','M14 43 46 11 51 16 19 48ZM38 9 59 4 55 26Z') +
    paint('f5fdff','M38 9 59 4 47 16Z') + mirroredShine,
  revolver:
    group('rotate(-27 32 32)', paint('25283c','M8 17H62V29H42L34 37H22L14 54H4L11 33 4 28Z') +
      paint('91512e','M12 32H25L15 56H1Z') + paint('f6c477','M12 32H17L8 53H3Z M5 13H14V21H5ZM38 18H62V24H38Z') +
      paint('8b9fad','M38 24H62V29H38ZM14 13H36V36H14Z') +
      paint('f6b458','M17 15H36V33H17Z') + paint('743721','M19 18H33V21H19ZM19 25H33V29H19Z') +
      paint('fff0bd','M17 15H36V18H17ZM38 18H62V21H38Z') + disc('f5c27f',3,13,39)) + mirroredShine,
  blunderbuss:
    group('rotate(-31 32 32)',paint('713722','M1 22H42L30 33 5 48Z') + paint('c37c45','M0 22H35L15 31 3 37Z') +
      paint('985323','M21 18 58 8 61 41 20 32Z') + paint('e19e46','M22 19 59 10 59 32 22 28Z') +
      paint('ffdf7b','M21 19 58 11 58 18 21 23Z') + paint('394e64','M25 15H30V34H25ZM40 12H45V37H40Z') +
      paint('fff5be','M52 7H60V41H52Z') + disc('e6a14b',4,15,28)) + mirroredShine,
  chakram:
    radial(8,paint('5ac9e0','M11 17 38 1 31 14Z') + paint('effffc','M11 17 38 1 24 12Z')) +
    disc('425c7a',24) + disc('f7c564',21) + disc('192439',16) +
    radial(8,paint('9ffbff','M30 16 32 8 34 16Z')) + shine,
  railgun:
    group('rotate(-37 32 32)', paint('222c4f','M-3 19H60V34H33V45H24V34H14L3 45H-3Z') +
      paint('637db4','M0 19H64V24H9L0 33ZM15 32H62V37H15Z') +
      paint('8af9fd','M2 25H66V30H2ZM26 36H31V43H26Z') +
      paint('ca83ff','M23 17H28V38H23ZM34 17H39V38H34ZM46 17H51V38H46Z') +
      paint('ffcd78','M8 15H14V33H8ZM56 16H61V37H56Z') + paint('ecffff','M18 25H64V27H18Z')) + mirroredShine,
  flaregun: group('rotate(-27 32 32)',
    paint('432029','M9 19H60V34H31L21 56L6 52L15 34H9Z') +
    paint('c54030','M10 19H57V31H10ZM18 35H29L19 53L10 50Z') +
    paint('ffc469','M13 21H34V25H13ZM40 18H45V33H40ZM53 16H60V34H53ZM17 38L25 37L21 41H15Z') +
    paint('fff0be','M10 18H52V21H10ZM56 16H60V28H56Z')) + mirroredShine,
  needler: group('rotate(-31 32 32)',
    paint('714129','M0 30L15 23H51V32H19L12 44H5L8 34L0 40Z') +
    paint('e2a04b','M9 25H48V30H9ZM23 29H41V44H23ZM31 21H48V25H31Z') +
    paint('aafa47','M24 33H30V42H24ZM34 33H40V42H34Z') +
    paint('f5f6df','M14 24H46V26H14ZM44 25L67 26L44 29ZM26 34H28V40H26Z')) + mirroredShine,
  arcfork: group('rotate(-27 32 32)',
    paint('183956','M6 22H37V17H59V23H39V32H61V39H34L29 36H24L17 54L5 49L13 34H6Z') +
    paint('92b4cd','M10 24H36V32H10ZM9 47L16 35H20L14 49Z') +
    paint('ffbc5f','M16 19H20V36H16ZM25 19H29V36H25ZM34 15H39V39H34ZM43 15H47V24H43ZM43 30H47V41H43Z') +
    paint('99faff','M34 16H59V19H34ZM35 32H60V35H35ZM52 18L41 29H53L49 39L61 25H51Z')) + mirroredShine,
  sunjaw: group('rotate(-35 32 32)',
    paint('39182c','M0 24H15L20 16L32 19H63V37H33L29 45H18L21 36H12L10 47H5L7 36H0Z') +
    paint('ec9328','M1 25H14L3 32H1ZM20 21H61V34H19ZM17 32L8 16L24 22ZM18 32L11 38L17 27Z') +
    paint('992c17','M20 24H30L26 30H18ZM34 24H62V30H34ZM38 18H42V35H38ZM52 18H56V35H52Z') +
    paint('fff597','M19 23L28 25L23 28H20ZM31 19H60V22H31ZM32 30H61V33H32ZM57 16H62V35H57Z')) + mirroredShine,
  thornjack: group('rotate(-32 32 32)',
    paint('27182a','M-2 30L15 21H46V25H53L41 15L67 27L42 39L52 29H34V42H19V32H15L10 45H5L8 33L-2 39Z') +
    paint('875130','M-2 30L15 22H40V28H8L-2 35ZM17 31H32V36H17Z') +
    paint('b8d5f4','M17 24H57L44 16L67 27L43 38L54 29H17Z') +
    paint('f43246','M24 21H28V33H24ZM32 21H36V32H32ZM40 21H44V32H40Z') +
    paint('fff3bd','M6 26L17 21H37V23H17ZM47 24H61L54 26H47Z')) + mirroredShine,
  slugger: group('rotate(-32 32 32)',
    paint('2b3e50','M0 21H24V16H63V38H33V50H22V37H17L11 46H6L10 34H0Z') +
    paint('86b0c9','M17 20H61V34H17ZM3 23H23V27H3ZM23 39H32V47H23Z') +
    paint('46deff','M25 21H55V32H25ZM22 40H32V44H22Z') +
    paint('456488','M30 17H35V37H30ZM43 17H48V37H43ZM55 15H61V39H55Z') +
    paint('c6ffff','M18 18H56V22H18ZM58 15H62V32H58Z')) + mirroredShine,
  repeater:
    group('rotate(-35 32 32)', paint('6f3a28','M-3 21H40V35H16L-3 43Z') + paint('ca7850','M-3 21H36V27H11L-3 37Z') +
      paint('313a53','M11 16H64V32H11ZM18 33H32V45H18Z') +
      paint('92b4cd','M9 16H64V21H9ZM12 25H64V30H12Z') +
      paint('e6b968','M10 16H29V34H10ZM37 15H42V32H37ZM54 15H59V32H54Z') +
      paint('ffefb9','M11 17H30V21H11ZM22 35H29V41H22ZM43 16H54V19H43Z')) + mirroredShine,
  foldbow:
    paint('62ffe4', 'M4 8 57 60 54 54 9 10ZM4 55 48 11 51 14 7 58Z') +
    paint('b87438', 'M2 5Q54 3 60 61L51 50Q47 15 13 14Z') +
    paint('ffdf87', 'M3 5Q54 3 60 61L55 52Q49 12 9 9Z') +
    paint('318db4', 'M34 10 58 3 52 28 46 17Z') +
    paint('e1fffe', 'M34 10 58 3 46 17Z') +
    shine,
  // Echo the scope, brass collars and violet focusing crystal of the Glass Rifle.
  glassgun:
    group(
      'translate(3.5 2) rotate(-38 32 32)',
      paint('233055', 'M-3 21H13L16 17H36L40 21H60V32H38L35 39H25V33H20L16 46H6L10 31-4 38Z') +
        paint('785038', 'M-3 21H11L9 29-4 36Z') +
        paint('5372a6', 'M12 21H38V28H20L9 32ZM8 43 12 33H16L13 43Z') +
        paint('87f9ff', 'M14 9H34V15H14ZM24 33H33V37H24ZM37 20H59V29H37ZM16 23H21L18 28H13ZM24 23H29L26 28H21Z') +
        paint('4471dc', 'M37 24H59V29H37ZM19 12H30V16H19Z') +
        paint('f3b14b', 'M-3 21H11L8 24H-3ZM12 8H17V17H12ZM29 7H35V17H29ZM12 18H33V21H12ZM32 20H38V32H32ZM51 18H56V32H51Z') +
        paint('945aff', 'M56 25 61 17 72 25 61 33Z') +
        paint('e2a2ff', 'M56 25 61 17 72 25Z') +
        paint('f9ffff', 'M12 8H34V11H12ZM32 19H38V23H32ZM38 20H51V22H38ZM56 25 61 17 62 25Z'),
    ) + mirroredShine,
  harpoon:
    group(
      'translate(5 -2) scale(.98) rotate(-38 32 32)',
      paint('233954', 'M-1 18H39V35H28L30 46H19L17 35H13L8 46H-2L2 34-3 30Z') +
        paint('49647e', 'M-2 19H31V27H10L1 32-2 30ZM-1 44 3 35H9L4 44Z') +
        paint('f46a24', 'M15 20H44V33H15ZM19 35H26L28 43H21Z') +
        paint('ffce66', 'M-1 16H13V24H-1ZM16 16H20V36H16ZM25 16H29V36H25ZM34 16H38V36H34Z') +
        paint('943729', 'M20 26H25V32H20ZM29 26H34V32H29ZM38 26H43V32H38Z') +
        paint('a2cde1', 'M40 23H54L46 13 71 26 46 39 54 29H40Z') +
        paint('f5ffff', 'M40 23H54L46 13 71 26H40ZM-1 16H13V19H-1ZM16 16H20V23H16ZM25 16H29V23H25ZM34 16H38V23H34Z') +
        disc('172639', 6, 8, 28) +
        disc('ff9530', 4, 8, 28) +
        disc('fff1b1', 2, 8, 28),
    ) + mirroredShine,
  viper:
    paint('187758', 'M4 5 21 14H43L60 5 54 38 32 61 10 38Z') +
    paint('89de27', 'M4 5 32 21 60 5 52 30 32 38 12 30Z') +
    paint('133133', 'M10 15 26 23 25 29 14 25ZM54 15 38 23 39 29 50 25Z') +
    paint('ffeda3', 'M20 33 28 36 26 51ZM44 33 36 36 38 51Z') +
    shine,
  // Four bolts fanning out of the three icy barrels distinguish this from Rime.
  shard:
    group(
      'translate(1 0) rotate(-23 32 32)',
      paint('263d79', 'M3 19H27L35 14H41V39H28L30 49H20L17 38H13L8 51H-2L3 36-1 30Z') +
        paint('476bc2', 'M3 19H23V32H9L3 36-1 30ZM3 40H9L5 49H0Z') +
        paint('64ddff', 'M4 19H21V25H1ZM21 38H26L28 46H22ZM27 15H42V21H27ZM27 24H46V30H27ZM27 33H42V39H27Z') +
        paint('ffbb60', 'M20 15H26V39H20ZM5 28H15L12 32H5ZM34 14H38V40H34Z') +
        paint('a4faff', 'M39 13 40 7 49 6 46 12ZM47 21 51 14 64 13 56 21ZM47 32 55 31 62 39 51 39ZM41 41 50 42 56 53 44 49Z') +
        paint('4c9ef9', 'M39 13 49 6 46 12ZM47 21 64 13 56 21ZM47 32 62 39H51ZM41 41 56 53 44 49Z') +
        paint('ffffff', 'M4 19H21V22H3ZM20 15H26V22H20ZM27 15H42V17H27ZM27 24H46V26H27ZM27 33H42V35H27Z'),
    ) + mirroredShine,
  'ice-shard':
    paint('0c539f', 'M32 2 41 24 32 60 23 24ZM2 15 19 29 26 57 7 39ZM62 15 45 29 38 57 57 39Z') +
    paint('62bfff', 'M32 2V60L23 24ZM2 15 26 57 7 39ZM62 15 38 57 45 29Z') +
    paint('a0ffff', 'M32 2 41 24 32 31 23 24ZM2 15 19 29 14 35ZM62 15 45 29 50 35Z') +
    shine,
  quake:
    radial(4, paint('a5592a', 'M32 2 46 20 38 24 32 14 26 24 18 20Z') + paint('ffb84d', 'M32 2 46 20 32 14 18 20Z')) +
    gem(32, 32, 14, 'ea4e1f', 'ff9011', 'ffec94') +
    shine,
  orbit:
    disc('5276dc', 21) +
    disc('193470', 18) +
    paint('abfaff', 'M34 14A18 18 0 1 0 50 34Q31 39 34 14Z') +
    gem(15, 18, 11, '365ee0', '79cfff', 'dbfcff') +
    gem(50, 46, 9, '365ee0', '79cfff', 'dbfcff') +
    shine,
  blades:
    radial(
      3,
      paint('24364c', 'M32 1Q55 6 55 28L44 26 39 14 29 11Z') +
        paint('8fb0cc', 'M32 1Q55 6 55 28L48 17 36 9Z') +
        paint('f4fbff', 'M32 1Q55 6 55 28 50 11 32 1Z') +
        paint('d99a3d', 'M29 11 39 14 36 19 28 17Z'),
    ) +
    gem(32, 32, 10, '9c211d', 'ff5546', 'ffc3a8') +
    shine,
  scythe:
    paint('4a2b22', 'M8 61 37 8 42 10 14 63Z') +
    paint('a2663b', 'M8 61 37 8 39 9 10 62Z') +
    paint('d99a3d', 'M19 37 28 42 26 46 17 41ZM30 16 39 21 37 25 28 20Z') +
    paint('2c3c52', 'M33 14Q50-7 62 27 60 37 57 40 55 20 36 20Z') +
    paint('9dbbd4', 'M33 14Q50-7 62 27 48 5 35 18Z') +
    paint('f4fbff', 'M36 20Q53 18 57 40 58 24 47 17 41 15 35 18Z') +
    paint('e2392f', 'M57 40Q63 50 57 54 51 50 57 40Z') +
    gem(36, 14, 6, '9c211d', 'ff5546', 'ffc3a8'),
  // Another place to carry something: an empty setting, and the light that is about to fill it.
  // The seven callings.
  'calling-huntress':
    disc('16304e', 29) +
    disc('2c5a86', 26) +
    paint('dff3ff', 'M40 5A27 27 0 1 0 58 40 23 23 0 1 1 40 5Z') +
    paint('8fc6f2', 'M30 7A27 27 0 0 0 40 58 30 30 0 0 1 12 33 28 28 0 0 1 30 7Z') +
    paint('5b3420', 'M20 14Q48 16 50 46L46 47Q43 20 19 18Z') +
    paint('c98a4a', 'M20 14Q46 17 49 45L47 45Q44 20 20 16Z') +
    paint('eaf7ff', 'M19 15 21 14 50 46 48 47Z') +
    paint('f4fbff', 'M10 54 44 20 47 23 13 57Z') +
    paint('ffffff', 'M40 14 56 8 50 24 46 20Z') +
    paint('9fd4ff', 'M56 8 50 24 46 20Z') +
    paint('b9e2ff', 'M10 54 6 48 14 47 17 50 17 58 13 57Z'),
  'calling-herald':
    disc('241c4e', 29) +
    disc('3f3390', 26) +
    pair(
      paint('8c7fe0', 'M32 23 20 18 14 5 11 21 17 31 32 36Z') +
        paint('c7bdff', 'M32 23 20 18 14 5 15 17 21 26 32 29Z') +
        paint('5b4dba', 'M11 33 4 28 9 42 20 47 24 41Z'),
    ) +
    paint('fff6c2', 'M37 12 20 36H31L25 60 47 30H36L45 12Z') +
    paint('ffcf4d', 'M36 30 25 60 47 30ZM37 12 20 36H25L40 12Z') +
    paint('ffffff', 'M37 12 26 32H33L31 42 41 31H34L43 12Z') +
    shine,
  'calling-reaver':
    disc('3c0a12', 29) +
    disc('8f1720', 26) +
    disc('d8362f', 21, 34, 29) +
    paint('ff7a5c', 'M34 8A21 21 0 0 0 13 29 23 23 0 0 1 34 12 23 23 0 0 1 54 24 21 21 0 0 0 34 8Z') +
    paint('3b2a26', 'M29 62 33 12 37 12 36 62Z') +
    paint('8f6a4c', 'M29 62 33 12H35L32 62Z') +
    pair(
      paint('39424c', 'M31 14Q22 13 11 5 3 24 14 40 20 32 31 31Z') +
        paint('9fb2c2', 'M31 14Q22 13 11 5L10 12Q20 20 31 21Z') +
        paint('f2fbff', 'M11 5Q3 24 14 40L15 36Q8 24 11 5Z'),
    ) +
    paint('e0121f', 'M12 40Q8 48 12 51 17 49 14 41ZM51 41Q48 49 52 53 57 50 53 41Z') +
    shine,
  'calling-keeper':
    disc('2b241a', 29) +
    disc('5a4a2f', 26) +
    paint('ffe3a0', 'M32 14A15 15 0 0 0 17 29V52H47V29A15 15 0 0 0 32 14Z') +
    paint('fff7da', 'M32 20A10 10 0 0 0 22 30V52H42V30A10 10 0 0 0 32 20Z') +
    paint('6c6353', 'M9 20 22 18 24 56 8 57ZM42 18 55 20 56 57 40 56Z') +
    paint('b9ab8d', 'M9 20 15 19 14 56 8 57ZM42 18 48 19 47 56 40 56Z') +
    paint('847960', 'M5 9 58 7 60 20 4 22Z') +
    paint('d8cba9', 'M5 9 58 7 58 11 5 13Z') +
    paint(
      'ffd36b',
      'M14 30 17 27 20 30 17 33ZM16 36H18V46H16ZM45 30 48 27 51 30 48 33ZM47 36H49V46H47ZM30 11H34V18H30Z',
    ) +
    paint('3c3222', 'M4 57H60V61H4Z') +
    shine,
  'calling-winter':
    disc('123a52', 29) +
    disc('226a8c', 26) +
    radial(
      6,
      paint('8fe3f7', 'M32 32 28 22 32 3 36 22Z') +
        paint('f3feff', 'M32 32V3L36 22Z') +
        paint('c2f5ff', 'M32 15 24 8 25 12 32 20 39 12 40 8Z'),
    ) +
    gem(32, 32, 9, '1b7ea8', '7fe8ff', 'f2feff') +
    shine,
  'calling-ember':
    disc('3d1408', 29) +
    disc('8a2f0c', 26) +
    paint('ff5a1f', 'M33 2Q30 14 40 21 52 27 51 42 50 60 32 61 14 60 13 43 12 30 23 22 20 34 27 33 24 14 33 2Z') +
    paint('ffa52b', 'M34 14Q34 24 41 30 47 36 45 46 43 57 32 58 20 57 19 45 19 36 26 32 26 41 32 38 29 26 34 14Z') +
    paint('ffef9e', 'M12 45Q32 26 52 45 32 60 12 45Z') +
    paint('5a1606', 'M32 36 38 45 32 55 26 45Z') +
    paint('ffffff', 'M32 39 34 43 32 45 30 43Z') +
    shine,
  'calling-singer':
    disc('0d2f25', 29) +
    disc('17604a', 26) +
    paint('0a1f1a', 'M32 5Q50 8 53 30 54 50 60 60H4Q10 50 11 30 14 8 32 5Z') +
    paint('1f4a3e', 'M32 5Q50 8 53 30 54 50 60 60H52Q46 44 46 30 44 14 32 5Z') +
    paint('dcefe0', 'M32 14Q45 15 45 29 45 36 41 39L40 46H24L23 39Q19 36 19 29 19 15 32 14Z') +
    paint('9dbfae', 'M32 14Q45 15 45 29 45 36 41 39L40 46H34Q40 36 38 26 36 17 32 14Z') +
    paint('0b2620', 'M23 27 30 29 28 35 23 34ZM41 27 34 29 36 35 41 34ZM32 36 34 40H30Z') +
    paint('0b2620', 'M27 43Q32 40 37 43 38 54 32 55 26 54 27 43Z') +
    paint('8dffc0', 'M29 49Q32 46 35 49 35 56 32 63 29 56 29 49Z') +
    paint('e9fff3', 'M32 48 34 51 32 58 30 51Z') +
    shine,
  'huntress-rite':
    disc('16304e', 29) +
    [
      [14, 6, 0.86],
      [32, 0, 1],
      [50, 8, 0.86],
    ]
      .map(([x, y, k]) =>
        group(
          `translate(${x} ${y}) scale(${k})`,
          paint('8fc6f2', 'M-1.6 2H1.600V46H-1.600Z') +
            paint('ffffff', 'M0 60-7 42 0 46 7 42Z') +
            paint('a9d8ff', 'M0 60V46L7 42Z') +
            paint('dff3ff', 'M0 6-6 0V10L0 18 6 10V0Z'),
        ),
      )
      .join('') +
    shine,
  'herald-rite':
    disc('241c4e', 29) +
    paint('5b4dba', 'M10 24Q8 12 20 12 26 3 38 8 52 6 54 18 62 28 50 32H16Q6 32 10 24Z') +
    paint('a99cf5', 'M10 24Q8 12 20 12 26 3 38 8 52 6 54 18 44 12 36 15 26 11 22 18 13 17 10 24Z') +
    paint('fff6c2', 'M18 30 10 45H17L13 60 28 40H20L25 30ZM36 30 27 47H35L31 63 48 41H39L45 30Z') +
    paint('ffcf4d', 'M20 40 13 60 28 40ZM39 41 31 63 48 41Z') +
    shine,
  'reaver-rite':
    disc('3c0a12', 29) +
    disc('ff5a45', 22) +
    disc('b81722', 21, 34, 34) +
    paint('ffb59c', 'M32 10A22 22 0 0 0 10 32 24 24 0 0 1 32 14Z') +
    paint('6d0c14', 'M22 24A4 4 0 1 0 23 24ZM42 30A6 6 0 1 0 43 30ZM28 42A3 3 0 1 0 29 42Z') +
    paint('ff2d2d', 'M20 50Q14 58 20 62 26 58 20 50ZM44 51Q38 59 44 63 50 59 44 51Z') +
    shine,
  'keeper-rite':
    disc('2b241a', 29) +
    paint('ffe08a', 'M32 24 50 34 56 48 32 56 8 48 14 34Z') +
    paint('3c3222', 'M32 28 46 36 50 46 32 52 14 46 18 36Z') +
    [
      [6, 22, 1],
      [18, 10, 0.86],
      [36, 10, 0.86],
      [48, 22, 1],
      [27, 30, 1.16],
    ]
      .map(([x, y, k]) =>
        group(
          `translate(${x} ${y}) scale(${k})`,
          paint('6c6353', 'M0 3 5 0 10 3 11 28H-1Z') +
            paint('d8cba9', 'M0 3 5 0 4 28H-1Z') +
            paint('ffd36b', 'M5 8 7 11 5 14 3 11ZM4 16H6V23H4Z'),
        ),
      )
      .join('') +
    shine,
  'winter-rite':
    disc('0a1c30', 29) +
    paint('cfefff', 'M44 6A20 20 0 1 0 58 32 16 16 0 0 1 44 6Z') +
    paint('8fe3f7', 'M8 62 14 30 20 62ZM18 62 28 20 38 62ZM36 62 45 34 54 62Z') +
    paint('f3feff', 'M8 62 14 30 15 62ZM18 62 28 20 29 62ZM36 62 45 34 46 62Z') +
    shine,
  'ember-rite':
    disc('3d1408', 29) +
    paint('ff5a1f', 'M60 2 34 38 26 30ZM40 0 20 26 14 20ZM63 26 48 52 42 46Z') +
    paint('ffd16b', 'M60 2 32 34 28 31ZM40 0 18 24 15 21ZM63 26 47 50 44 47Z') +
    gem(24, 42, 14, '6b2410', 'c2521c', 'ffcf7a') +
    gem(12, 24, 7, '6b2410', 'c2521c', 'ffcf7a') +
    gem(44, 52, 7, '6b2410', 'c2521c', 'ffcf7a') +
    shine,
  'singer-rite':
    disc('0d2f25', 29) +
    [
      [16, 40, 0.9],
      [48, 40, 0.9],
      [32, 26, 1.25],
    ]
      .map(([x, y, k]) =>
        group(
          `translate(${x} ${y}) scale(${k})`,
          paint('3fd99a', 'M0-20Q3-10 9-6 13 4 8 11 0 18-8 11-13 4-9-6-2-9 0-20Z') +
            paint('c9ffe2', 'M0-9Q8-4 7 4 4 11 0 11-4 11-7 4-8-4 0-9Z') +
            paint('0b2620', 'M-5 0-1 1-2 5-5 4ZM5 0 1 1 2 5 5 4Z'),
        ),
      )
      .join('') +
    shine,
  // The powers artifacts let loose.
  'feat-foxfire':
    paint('0f5a3c', 'M32 2Q44 14 41 24 49 21 50 12 62 30 54 46 46 62 32 62T10 46Q2 30 14 12 15 21 23 24 20 14 32 2Z') +
    paint(
      '37c874',
      'M32 11Q40 22 36 31 46 32 50 24 55 40 47 49 41 57 32 57T17 49Q9 40 14 24 18 32 28 31 24 22 32 11Z',
    ) +
    paint('eafff0', 'M17 27 26 36H38L47 27 45 42 32 56 19 42Z') +
    paint('0c3a29', 'M22 40 28 43 25 46ZM42 40 36 43 39 46ZM30 50H34L32 53Z'),
  'feat-cloudburst':
    paint('274968', 'M14 34Q2 32 5 21 8 13 17 15 21 3 34 5 45 6 47 15 60 14 60 25 59 35 49 34Z') +
    paint('7fd3ee', 'M15 29Q7 27 10 21 14 17 20 20 23 9 34 10 42 11 43 20 54 18 55 25 54 30 48 29Z') +
    paint('e6fdff', 'M20 20Q23 9 34 10 28 13 27 21Z') +
    paint('ffd34d', 'M34 27 22 46H31L25 62 45 40H35L42 27Z') +
    paint('fff7c9', 'M34 27 26 42H33L30 53 39 42H32L38 27Z'),
  'feat-howl':
    paint('7a2a10', 'M4 60 12 38 22 24 30 6 34 18 46 12 40 24 50 28 38 33 34 46 40 60Z') +
    paint('2b2026', 'M8 60 15 40 25 27 31 12 34 22 41 18 36 27 42 29 34 32 30 46 35 60Z') +
    paint('ff7a34', 'M44 8Q62 20 52 42L48 39Q55 23 41 13ZM42 18Q53 26 46 38L42 35Q46 28 39 23Z') +
    paint('ffd98a', 'M29 21 33 23 29 26ZM16 47 22 40 20 50 26 45 23 57 19 52Z'),
  'feat-unkindness':
    paint(
      '16203a',
      'M32 27Q26 12 6 8 12 14 11 18 18 20 18 25 25 26 27 33L32 41 37 33Q39 26 46 25 46 20 53 18 52 14 58 8 38 12 32 27Z',
    ) +
    paint('86a8e6', 'M31 27Q25 16 11 11 20 21 28 30ZM33 27Q39 16 53 11 44 21 36 30Z') +
    group(
      'translate(-1 30) scale(.5)',
      paint('5b7cc0', 'M32 27Q26 12 6 8 18 20 27 33L32 41 37 33Q46 20 58 8 38 12 32 27Z'),
    ) +
    group(
      'translate(33 30) scale(.5)',
      paint('5b7cc0', 'M32 27Q26 12 6 8 18 20 27 33L32 41 37 33Q46 20 58 8 38 12 32 27Z'),
    ) +
    paint('ffd08a', 'M29 39H35L32 49Z') +
    paint('eaf4ff', 'M28 32A2 2 0 1 1 28 36 2 2 0 0 1 28 32ZM36 32A2 2 0 1 1 36 36 2 2 0 0 1 36 32Z'),
  'feat-deepwater':
    paint('0a4c5c', 'M4 50Q18 40 32 46T60 50Q58 62 32 62T4 50Z') +
    paint(
      '23a9b4',
      'M24 50Q28 34 22 22 14 20 15 11 20 13 23 12 23 4 32 1 41 4 41 12 44 13 49 11 50 20 42 22 36 34 40 50Q32 55 24 50Z',
    ) +
    paint(
      'b8fff2',
      'M29 49Q32 32 28 20 24 14 32 6 39 13 35 20 32 32 35 49 32 51 29 49ZM14 27 18 34 14 38 11 33ZM50 27 53 33 50 38 46 34Z',
    ) +
    paint('7fe6e6', 'M12 52Q22 47 24 52T14 57ZM52 52Q42 47 40 52T50 57Z'),
  'feat-firewheel':
    disc('3d1408', 29) +
    radial(
      6,
      paint('ff5a1f', 'M32 32 30 20Q34 10 46 4 42 14 40 22Z') + paint('ffd16b', 'M32 32 32 21Q36 13 43 8 39 16 37 23Z'),
    ) +
    gem(32, 32, 9, 'b8380e', 'ff8a2a', 'fff0b0') +
    shine,
  'feat-flood':
    disc('0b2c44', 29) +
    paint('1f7fc0', 'M2 40Q12 12 36 8 58 8 58 26 50 18 42 24 38 34 50 40 60 42 62 38L60 56H4Z') +
    paint('8fdcff', 'M2 40Q12 12 36 8 58 8 58 26 50 14 36 16 20 22 12 44Z') +
    paint('ffffff', 'M36 8Q58 8 58 26 52 13 38 12ZM10 50Q30 40 58 50L57 53Q30 45 11 54Z') +
    shine,
  'feat-vaultbreak':
    disc('1f1846', 29) +
    paint('6a5bd0', 'M32 4 56 18V46L32 60 8 46V18Z') +
    paint('b8a4ff', 'M32 4 56 18 32 32 8 18Z') +
    paint('1f1846', 'M30 12 38 24 32 32 40 40 33 52 24 40 30 32 22 24Z') +
    paint('fff6c2', 'M31 16 35 24 29 32 37 40 33 47 27 40 33 32 25 24Z') +
    shine,
  'feat-whitewall':
    disc('3b3427', 29) +
    paint('8d846d', 'M32 4 57 13V34Q54 52 32 61 10 52 7 34V13Z') +
    paint('f7efd9', 'M32 4V61Q10 52 7 34V13Z') +
    paint('cfc4a6', 'M32 11 50 17V34Q48 47 32 54Z') +
    paint('ffffff', 'M32 11V54Q16 47 14 34V17Z') +
    paint('b39f6e', 'M30 18H34V46H30ZM20 28H44V32H20Z') +
    shine,
  'feat-stoppedclock':
    disc('6b4a16', 29) +
    disc('d9a13d', 27) +
    disc('fff4d4', 22) +
    radial(12, paint('6b4a16', 'M31 11H33V16H31Z')) +
    paint('3a2a10', 'M30 32 32 15 34 32ZM32 30 46 39 44 41 31 34Z') +
    gem(32, 32, 4, '6b4a16', 'd9a13d', 'fff4d4') +
    paint('b3261e', 'M12 8 56 52 52 56 8 12Z') +
    shine,
  'slot-manual':
    paint('5a3a22', 'M14 8H50L46 50 32 61 18 50Z') +
    paint('8d5d34', 'M14 8H50L48 28 32 34 16 28Z') +
    paint('d99a3d', 'M10 5H54V14H10ZM20 50 32 61 44 50 32 54Z') +
    paint('ffe2a0', 'M10 5H54V8H10Z') +
    paint('1c1512', 'M24 18H40L38 42 32 47 26 42Z') +
    paint('ffd36e', 'M29.5 24H34.5V29.500H40V34.500H34.500V40H29.500V34.500H24V29.500H29.500Z') +
    shine,
  'slot-automatic':
    radial(6, paint('2c4a86', 'M32 1 42 14 32 19 22 14Z') + paint('8fd0ff', 'M32 1 42 14 32 11 22 14Z')) +
    disc('16264d', 19) +
    disc('3f7fe0', 15) +
    disc('0d1838', 12.5) +
    paint('b9f4ff', 'M29.500 22H34.500V29.500H42V34.500H34.500V42H29.500V34.500H22V29.500H29.500Z') +
    shine,
  'slot-passive':
    paint('3b1f62', 'M32 3 55 15V41Q50 55 32 62 14 55 9 41V15Z') +
    paint('8d55d8', 'M32 3 55 15 32 22 9 15Z') +
    paint('5f36a0', 'M9 15 32 22V62Q14 55 9 41Z') +
    disc('1b0f33', 13, 32, 36) +
    paint('f0c9ff', 'M29.500 27H34.500V33.500H41V38.500H34.500V45H29.500V38.500H23V33.500H29.500Z') +
    shine,
  dodge:
    paint('1b5f68', 'M12 14Q22 4 28 14L24 30 28 44 20 60 12 58 17 43 10 30Z') +
    paint('38b8a8', 'M24 12Q34 2 40 12L36 30 40 44 32 60 24 58 29 43 22 30Z') +
    paint('b7fff0', 'M38 14 52 16 57 32 50 36 46 28 47 42 54 59 45 61 38 47 34 61 26 59 34 40Z') +
    disc('fff3d2', 7, 45, 9) +
    paint('ffffff', 'M40 16 50 17 47 27 41 25Z') +
    paint('ff8068', 'M2 24 20 21 2 27ZM1 38 17 36 1 41Z'),
  span:
    disc('7a3a12', 30) +
    disc('ffab3c', 27) +
    disc('2b1a2e', 23) +
    radial(8, paint('ffe08a', 'M32 3 37 13 32 10 27 13Z')) +
    disc('c95a22', 13) +
    disc('ffd067', 10) +
    paint('fff8dc', 'M32 22 35 29 42 32 35 35 32 42 29 35 22 32 29 29Z'),
  linger:
    paint('5a0d17', 'M32 2Q54 28 54 42A22 20 0 0 1 10 42Q10 28 32 2Z') +
    paint('d62a33', 'M32 7Q50 30 50 42A18 17 0 0 1 14 42Q14 30 32 7Z') +
    paint('ff7a6a', 'M31 14Q19 31 19 43 20 52 27 55 22 42 31 14Z') +
    paint('ffe1d2', 'M24 33Q20 41 23 47L26 43Z') +
    paint('8e1420', 'M36 30 44 42 38 40 42 53 32 40 37 41Z') +
    paint('ffc061', 'M36 30 40 37 37 36Z'),
  pyre:
    paint('c13921', 'M37 1Q61 30 53 48C45 70 3 63 8 40L23 15 27 30Z') +
    paint('ff811b', 'M40 23Q68 59 29 60 7 55 18 32L29 43Z') +
    paint('ffda64', 'M32 35Q13 61 34 60 47 57 32 35Z') +
    shine,
  opener:
    radial(8, paint('ff8a21', 'M32 1 37 15 27 15Z')) +
    disc('fff291', 16) +
    disc('e94c23', 12) +
    paint('fff9da', 'M32 20 38 34 32 45 26 34Z') +
    shine,
  'reserve-core':
    radial(3, paint('8940cb', 'M32 2 55 18 41 24 32 13 22 24 9 18Z') + paint('e294ff', 'M32 2 55 18 32 13 9 18Z')) +
    gem(32, 32, 15, '502bdb', 'dc6af9', 'dcf8ff') +
    shine,
  horizon:
    paint('186e7a', 'M2 32 23 12 14 29 57 17 41 32 57 47 14 35 23 52Z') +
    paint('2fffc4', 'M2 32 23 12 14 29 57 17 41 32Z') +
    paint('adfce0', 'M8 32H60L46 37Z') +
    shine,
  sun:
    radial(
      6,
      paint('c24121', 'M16 21Q17 5 37 2L33 8Q39 8 43 15L37 21Z') +
        paint('ff9b23', 'M16 21Q21 6 37 2L29 10 39 12 35 17 24 16Z') +
        paint('fff992', 'M16 21Q20 5 37 2L30 5 31 6Q24 8 16 21M20 17 28 11 36 13 27 13Z'),
    ) +
    disc('fff6ad', 21) +
    disc('f6971c', 19.5) +
    disc('8e3219', 17) +
    disc('4f2231', 15) +
    radial(6, paint('ffb42c', 'M26 21 32 11 37 21 32 31Z') + paint('ffffbf', 'M26 21 32 11 31 21Z')) +
    gem(32, 32, 11, 'c94023', 'ff8217', 'ffe840') +
    paint('ffffdf', 'M32 20 34 29 42 32 34 34 32 43 30 35 21 32 30 30Z') +
    shine,
  storm:
    paint(
      '8b56ff',
      'M4 35 18 23 14 28 24 23 14 39 14 33ZM44 49 51 35 52 38 62 25 54 44 52 41ZM18 17 27 3 26 10 33 4 25 17 24 12Z',
    ) +
    group(
      'rotate(45 32 32)',
      paint(
        '504a95',
        'M25 29 19 24 13 12 23 3 20 14 31 21 43 14 41 3 51 12 45 24 39 29 36 32 36 65 32 73 28 65 28 32Z',
      ) +
        paint('b989ff', 'M14 12 23 3 18 14 26 24 32 27V72L28 63V31L19 24ZM41 3 51 12 45 24 43 21 47 13Z') +
        paint(
          'ffe7a4',
          'M14 12 23 3 16 13 24 25 14 18ZM41 3 51 12 48 13ZM24 25H40L37 32 32 36 27 32ZM27 60 37 56V60L27 64Z',
        ) +
        paint('563888', 'M21 12 32-7 43 12 32 27Z') +
        paint('9970ff', 'M21 12 32-7 43 12 32 20Z') +
        paint('dfbaff', 'M21 12 32-7 30 13 32 25ZM36 4 43 12 36 17Z') +
        paint('fffaff', 'M32-7 27 11 21 12ZM34 2 32 10 40 11 33 14 31 22 30 13 24 11 31 9ZM29 35 32 37 30 56Z') +
        gem(32, 29, 4, '52229c', 'af5bff', 'ffbaff'),
    ) +
    paint('d6fcff', 'M4 35 22 26 13 37 16 31ZM41 52 51 36 53 40 62 25 54 43 51 40ZM18 17 27 3 24 11Z') +
    shine,
  prism:
    paint('bf49c6', 'M2 62 11 44 25 31 14 27 30 20 61 2 43 35 37 50 33 39 20 54Z') +
    paint('6c32c4', 'M11 44 24 42 20 54 2 62ZM24 42 61 2 43 35 34 39Z') +
    paint('ec79ff', 'M29 36 29 20 61 2 44 25ZM2 62 11 44 19 43Z') +
    paint('64ddff', 'M61 2 45 25 31 34ZM15 27 29 20 27 30ZM35 38 43 35 37 50ZM3 48 11 32 18 34Z') +
    paint('fff4ff', 'M24 37 61 2 42 23 30 36ZM28 20 61 2 35 20 29 32ZM36 39 44 34 37 49Z') +
    paint('ffbf39', 'M12 25 37 40 38 52 30 41 17 34ZM12 45 20 51 16 55 8 50Z') +
    paint('fff4ac', 'M12 25 25 33 18 32ZM12 45 20 51 10 48Z') +
    gem(26, 37, 5, '7b1c95', 'e358f2', 'ffc3ff') +
    shine,
  frost:
    pair(
      paint('366fc6', 'M1 12 22 24 31 48 25 57 11 40Z') +
        paint('63dcff', 'M1 12 16 31 25 55 11 40ZM1 12 22 24 17 30Z') +
        paint('dbfcff', 'M1 12 13 37 25 55 11 40ZM1 12 22 24 18 26Z'),
    ) +
    paint('1e4fa0', 'M19 23 32 1 45 23 38 51 32 61 26 51Z') +
    paint('50bbff', 'M19 23 32 1 45 23 32 39ZM19 23 32 39 32 60Z') +
    paint('8dfaff', 'M19 23 32 1 32 39ZM32 40 45 23 32 60Z') +
    paint('f6ffff', 'M19 23 32 1 24 24 32 39ZM32 1 45 23 36 27Z') +
    pair(paint('86efff', 'M2 44 12 46 20 57ZM5 28 8 38 2 35Z')) +
    shine,
}

const pistol =
  group(
    'translate(4 1) scale(.93) rotate(-27 32 32)',
    paint('25324d', 'M9 10H60L64 25 58 30H35L32 39H22L17 54H2L9 30 3 26Z') +
      paint('496281', 'M10 15H61V24H56L52 28H24L17 50H3L9 30 4 25Z') +
      paint('ceb583', 'M10 10H60V21H28L20 26H4Z') +
      paint('fff3c1', 'M10 10H60V14H9L4 25ZM16 16H21L17 21H12ZM23 16H28L24 21H19Z') +
      paint('9f6237', 'M4 51 9 31H19L15 51Z') +
      paint('efb64e', 'M2 50H18V55H1ZM9 31H19L9 35ZM37 20H56L50 24H34Z') +
      paint('243342', 'M10 15H15L11 21H6ZM17 15H21L17 21H13ZM23 15H27L23 21H19ZM29 16H57V20H27Z') +
      paint('68ffff', 'M32 15H54L51 18H29ZM9 41 13 37 16 40 12 45Z') +
      paint('0f1b28', 'M25 29H32L30 36H22ZM57 14H61V24H57ZM5 48L7 43 9 47ZM9 48L16 43 14 48Z') +
      paint('96bad1', 'M23 27H49L47 29H25L21 37H30L33 30H35L32 39H20ZM39 25H55L53 27H39Z') +
      paint('ffce73', 'M26 29H29L26 33 28 35 24 34Z') +
      paint('fff5be', 'M57 17H60V21H57ZM9 41L13 37 12 41ZM3 50H17L10 52H3Z'),
  ) + shine

const rangedArt = {
  pistol,
  smg:
    group(
      'translate(5 1) rotate(-32 32 32)',
      paint('323362', 'M2 13H46L49 16H61L63 28 46 30 44 36H39L42 52H32L28 35H20L16 47H5L9 34 3 32Z') +
        paint('237299', 'M4 14H44V29H23L16 34 12 45H5L9 31 3 29Z') +
        paint('73fff6', 'M3 13H45L42 20H24L20 24H3ZM49 17H62V21H49ZM35 48H42V51H35Z') +
        paint('ffae43', 'M30 33H38L40 46H33ZM5 28H19L12 32H5ZM51 14H56V29H51Z') +
        paint('ddffff', 'M3 13H44L33 16H4ZM30 33H33L36 45H33Z') +
        paint('232340', 'M8 16H12L10 22H6ZM15 16H19L17 22H13ZM30 23H41V26H30ZM49 21H59V26H49ZM7 40 10 34H14L12 40Z') +
        paint('a3d8e6', 'M19 30H28V37H17L18 35H26V32H19ZM30 28H43L40 31H30ZM49 22H60V24H49Z') +
        paint('fece65', 'M20 31H23L21 35ZM52 15H54V28H52Z') +
        paint('8b381f', 'M32 35H39V37H32ZM33 39H40V41H33ZM34 43H41V45H34Z'),
    ) + shine,
  rifle:
    group(
      'translate(7 5) rotate(-42 32 32)',
      paint('243d4b', 'M-3 15H12L18 10H38L43 14H61V18H68V26H43L38 32 41 42 30 45 26 33H18L15 43H6L10 29-3 35Z') +
        paint('4d906b', 'M-3 16H42V25H25L21 30H11L-3 33ZM26 32H36L40 41 30 44Z') +
        paint('abdc88', 'M-3 16H39L35 21H15L11 25-2 26ZM42 15H60V20H42Z') +
        paint('ffd06d', 'M15 8H38V14H15ZM26 27H38L35 30H26ZM57 16H61V26H57Z') +
        paint('4c5267', 'M19 7H33V14H19ZM44 15H47V24H44ZM51 15H54V24H51Z') +
        paint('27313c', 'M0 26 10 23 8 28 0 31ZM14 20H28L25 24H11ZM29 21H38V24H29ZM27 34H36V36H28ZM29 38H38V40H30ZM45 20H59V23H45Z') +
        paint('99beca', 'M17 29H26V36H15L16 34H24V31H17ZM36 18H43L39 26H35ZM45 21H62V23H45Z') +
        paint('eeffdf', 'M-3 16H39L31 18H-3ZM17 8H35V10H17ZM26 32 31 33 32 42ZM2 24H7L3 25ZM49 14H52V20H49Z') +
        paint('60eeff', 'M34 9H37V13H34ZM16 21H25L22 23H13Z') +
        paint('eeaa49', 'M19 30H22L20 34ZM58 20H61V25H58Z'),
    ) + shine,
  shotgun:
    group(
      'translate(8 6) scale(.94) rotate(-39 32 32)',
      paint('602743', 'M-4 18H15L22 15H66V30H34L29 37H18L15 32-2 42-5 38Z') +
        paint('e44440', 'M-4 19H17L24 15H65V23H33L25 29H11L-3 37Z') +
        paint('acbdd8', 'M29 13H66V19H29ZM17 19H31V28H16Z') +
        paint('ffac49', 'M34 22H53L51 31H34ZM9 18H14V29H9ZM58 13H62V29H58Z') +
        paint('743352', 'M37 24H40V31H37ZM44 24H47V31H44ZM49 24H51V31H49ZM-3 28 5 25V28L-3 33ZM19 30H29L27 35H20Z') +
        paint('352136', 'M19 30H28L26 34H20ZM20 21H31V25H20ZM31 19H66V22H31Z') +
        paint('fee088', 'M21 21H27V23H21ZM24 30H26L23 34ZM57 13H60V29H57Z') +
        paint('fff6c1', 'M-4 18H14V21H-4ZM18 18H32L24 22H18ZM29 13H66V15H29ZM35 22H52V24H35ZM53 23H57V25H53Z') +
        paint('93c1cf', 'M0 22H7L5 24H0ZM14 29H29V30H15ZM19 34H27L25 36H19Z'),
    ) + shine,
  machinegun:
    group(
      'translate(6 6) scale(.97) rotate(-36 32 32)',
      paint('34334e', 'M-1 16 7 11 28 11 33 16 64 16 64 33 32 33 23 43 14 33 1 36Z') +
        paint('b75026', 'M-1 16 7 11H28L34 16V31H16L12 25H-1ZM39 15H61V30H39Z') +
        paint('ffc440', 'M0 16 7 11H28L33 16ZM39 15H61V19H39ZM39 22H61V25H39ZM39 28H61V30H39Z') +
        paint('98a6bf', 'M33 12H41V34H33ZM55 12H64V34H55ZM2 19H15V31H2Z') +
        paint('fff4cd', 'M33 12H41V18H33ZM55 12H64V18H55ZM3 20H15V23H3Z') +
        gem(23, 35, 14, '343151', '878aa1', 'eaf3fa') +
        disc('793333', 10, 23, 35) +
        gem(23, 35, 7, 'b83b25', 'ff9a1f', 'ffe552') +
        paint('4e3651', 'M44 19H54V22H44ZM44 25H54V28H44ZM36 20H39V30H36ZM58 19H61V30H58ZM4 24H13L8 28H4Z') +
        paint('ffd05a', 'M10 15H27L30 18H9ZM42 16H55V17H42ZM58 15H63V17H58Z') +
        paint('ffeec4', 'M14 36Q13 24 27 26 17 26 14 36ZM24 46Q33 41 33 35 35 44 24 46Z'),
    ) + shine,
  launcher:
    group(
      'rotate(45 32 32)',
      paint('f54228', 'M13 46 17 32 24 31 32 42 40 31 47 32 51 46 39 40 39 53 32 72 25 53 25 40Z') +
        paint('ffcc38', 'M23 41H41L32 68ZM18 42 12 56 19 50ZM46 42 52 56 45 50Z') +
        paint('fff6ba', 'M28 42H36L32 60Z') +
        paint('5b4b73', 'M20 32Q18 7 32-5 46 7 44 32L39 42H25Z') +
        paint('b0bed7', 'M20 32Q18 7 32-5 38 8 34 32L28 42Z') +
        paint('f13a34', 'M22 11Q26 0 32-5 39 2 42 11ZM21 34H43L41 38H23Z') +
        paint('fff4ce', 'M23 11 32-5 28 11ZM21 31 22 13H26L25 31Z') +
        gem(33, 22, 7, '48385e', '04b4df', '98fbff'),
    ) + shine,
}

const powerArt = {
  aura:
    disc('164754', 26) +
    disc('28c096', 24) +
    disc('0e444d', 21) +
    radial(6, paint('9effbc', 'M32 1 36 8 32 14 28 8Z') + paint('ffffd9', 'M32 1V9L28 8Z')) +
    paint('36efb5', 'M32 7 37 24 48 16 42 39 32 55 22 39 16 16 27 24Z') +
    paint('09676a', 'M32 20 38 32 32 47 26 32Z') +
    paint('fff9b8', 'M32 6 32 20 26 32 16 16 27 24ZM32 55 38 32 48 16 42 39ZM32 24 35 32 32 40 29 32Z') +
    paint('adffb5', 'M4 28Q-4 42 33 37 59 34 60 23 71 38 30 41-9 44 4 28Z'),
  meteor:
    paint('d73827', 'M3 42 13 14 14 26 28 10 26 18 42 5 38 12 61 2 53 24 58 22 40 45 52 41 28 59 12 59Z') +
    paint('ff8420', 'M4 39 13 23 12 34 32 11 28 23 61 2 38 36 56 24 32 53 16 57Z') +
    paint('ffe745', 'M4 45 11 30 12 37 40 14 31 30 55 8 28 45 39 40 27 59 10 60Z') +
    paint('fffcba', 'M12 30 29 22 23 32 49 15 33 41 34 49 23 59Z') +
    paint('96233b', 'M4 39 12 31 25 31 36 41 31 54 22 61 9 58 2 50Z') +
    paint('ff6b22', 'M4 39 12 31 25 31 36 41 24 38 21 47 28 52 16 50 8 56 12 45Z') +
    paint('442345', 'M11 36 21 35 17 45 14 46 7 41ZM24 41 33 43 29 51 24 48ZM12 56 17 52 24 57 21 60Z') +
    paint('ffdf60', 'M49 51 59 42 54 52ZM4 23 10 10 4 14ZM14 43 23 37 17 43 19 48Z'),
  waterfall:
    paint('1354b7', 'M1 48Q13 47 18 26C24-2 59 1 61 27L51 22 53 33Q42 22 39 33 36 45 60 48 35 69 1 48Z') +
    paint('168ffa', 'M1 48C29 46 11 2 50 10 22 15 43 47 59 49L40 52 48 55Q24 61 1 48Z') +
    paint(
      '42e5fb',
      'M3 49C33 38 12 11 47 9 26 16 37 32 21 47L31 43 18 51ZM34 33Q37 44 57 49L42 50 50 54Q31 51 34 33Z',
    ) +
    paint(
      'b7fff9',
      'M15 22Q20 9 33 9L29 5Q43 1 52 11L52 7 61 17 59 16 62 28 51 23 53 33Q42 21 37 36 31 14 49 18 38 10 27 17L29 13ZM9 48Q19 45 24 30 22 47 9 48Z',
    ) +
    paint(
      'ffffff',
      'M20 14 31 11 29 5Q46 3 52 15L41 10 32 15 35 10ZM58 22 53 13 59 17ZM4 37Q3 30 14 28 12 37 4 37ZM48 41Q49 34 58 33L52 41Z',
    ) +
    disc('83e8ff', 2, 9, 20) +
    disc('ddffef', 2, 59, 39),
  lightning:
    paint('5d3cba', 'M32 1 10 27 16 29 4 49 24 37 15 63 48 35 45 47 61 26 42 31 57 4Z') +
    paint('9a82ff', 'M34 1 11 29 24 24 17 42 52 19 36 22 57 4ZM46 28 60 24 43 49 46 38 35 44Z') +
    paint('5de8ff', 'M32 3 7 35 19 29 3 54 25 33 21 33 39 5ZM45 29 62 20 49 36 55 36 39 55 43 42 33 46Z') +
    paint('ffdd48', 'M36 3 16 36 29 32 15 63 53 19 37 24 57 3Z') +
    paint('ffffda', 'M39 2 20 32 33 29 15 63 47 23 33 27 57 2ZM5 51 14 33 19 32ZM41 53 51 37 46 37 59 25Z') +
    shine,
  shock:
    radial(
      3,
      paint('6455f7', 'M18 37 9 31 1 34 8 24 16 26 10 14 23 18 33 1 37 22 29 31Z') +
        paint('82cfff', 'M8 24 22 28 16 19 25 22 33 1 31 31 14 32 5 37 10 30Z') +
        paint('ffffff', 'M7 34 10 28 27 30 33 2 30 35 13 30Z'),
    ) +
    gem(32, 32, 16, '6340dc', 'ae81ff', '99faff') +
    paint('fffcff', 'M32 13 36 27 50 24 38 34 43 46 32 38 19 49 26 34 14 25 28 27Z'),
  'electric-shot':
    paint('117ada', 'M2 57 19 32 5 36 33 16 22 18 40 7 60 3 55 24 21 58 26 48Z') +
    paint('29e6ff', 'M3 50 32 20 8 35 17 26 4 27 36 14 61 3 46 31 7 62 23 44ZM25 61 52 36 45 50 60 42 44 56 42 51Z') +
    paint('2655a9', 'M18 39 44 10 61 3 53 20 25 46Z') +
    paint('fff365', 'M17 37 44 10 61 3 53 20 27 47Z') +
    paint('ffffff', 'M4 56 44 10 61 3 31 31ZM6 30 23 24 16 24 30 11 8 24 14 24ZM29 59 44 47 47 48 55 39 44 44Z') +
    paint('1f76b9', 'M27 27 36 38 33 41 24 31Z') +
    shine,
  rift:
    group(
      'rotate(-27 32 32)',
      disc('522891', 24) +
        disc('a957ff', 21) +
        disc('ff9dff', 17) +
        disc('130d33', 15) +
        paint('753de4', 'M10 28C-25 46 76 52 57 24 82 48 2 58 2 38ZM12 21C24-3 50 0 57 22 45 4 27 3 12 21Z') +
        paint('e670fa', 'M17 24Q-12 37 32 34 75 32 47 23 84 29 46 38-17 48 17 24Z') +
        paint('fff7fc', 'M17 24Q-12 37 32 34 75 32 47 23 84 32 37 37-14 40 17 24ZM17 32Q18 14 36 15 21 19 17 32Z'),
    ) + shine,
  nova:
    radial(
      6,
      paint('306dd6', 'M32 1 41 21 32 34 23 21Z') +
        paint('48e9fc', 'M32 1 37 19 32 29 23 21ZM22 7 26 12 23 17 18 12Z') +
        paint('e1fffc', 'M32 1V30L26 19ZM22 7 22 12 18 12Z'),
    ) +
    disc('0282bb', 13) +
    radial(6, paint('a3fffd', 'M32 7 35 29 32 35 29 29Z')) +
    paint('ffffff', 'M32 17 36 28 47 32 36 36 32 47 28 36 17 32 28 28Z'),
}

const shield =
  paint('ae5a22', 'M3 11 32 2 61 11 56 41 32 62 8 41Z') +
  paint('ffd568', 'M3 11 32 2 61 11 54 37 32 59 10 37Z') +
  paint('fff9c3', 'M3 11 32 2 12 16 10 37ZM32 59 54 37 48 36Z') +
  paint('255595', 'M11 15 32 8 53 15 49 36 32 51 15 36Z') +
  paint('4ac5e2', 'M11 15 32 8V51L15 36ZM32 8 53 15 32 30Z') +
  paint('c6ffff', 'M11 15 32 8 15 36ZM32 51 42 21 49 36Z')

const passiveArt = {
  vamp:
    pair(
      paint('8f1b58', 'M1 7 28 20 30 55 15 42 22 42 9 31 16 32 6 22Z') +
        paint('ff467a', 'M1 7 28 20 25 27 9 20 17 26 6 22ZM11 31 25 35 25 40Z') +
        paint('ffab98', 'M1 7 28 20 12 16Z'),
    ) +
    paint('b31d51', 'M32 5C29 20 16 30 16 42A16 16 0 0 0 48 42C48 30 35 20 32 5Z') +
    gem(32, 42, 15, '810939', 'ff2251', 'ff858b') +
    paint('fff9df', 'M32 6 29 28 21 32ZM3 40Q13 61 49 40 56 35 59 26 58 45 29 50 7 56 3 40Z'),
  focus:
    paint('8232bc', 'M2 32 19 13 32 10 45 13 62 32 48 51 32 55 16 51Z') +
    paint('fa72cb', 'M2 32Q32-4 62 32 32 68 2 32Z') +
    paint('ffebe8', 'M6 32Q33 6 58 32 32 57 6 32Z') +
    gem(32, 32, 15, '482065', 'ab38ef', 'ff92ff') +
    paint('ffed65', 'M34 2 21 36 32 34 27 62 45 27 34 29 45 2Z') +
    paint('fffff2', 'M34 2 24 33 34 32 27 62 41 29 31 31 42 2Z'),
  thorns:
    shield +
    pair(paint('1550a1', 'M6 31 23 25 27 29 21 31 9 49Z') + paint('fff9bf', 'M1 15 24 28 20 34 9 36Z')) +
    paint('fffef0', 'M32 2 37 24 56 27 37 33 32 56 26 33 10 27 27 24Z') +
    gem(32, 28, 8, '1664ab', '09c4de', '88fff2'),
  edge:
    paint('92284d', 'M4 41Q38 24 60 2 52 33 19 51L4 61Z') +
    paint('ff6c30', 'M1 37Q37 24 60 2 49 31 4 54Z') +
    paint('fff682', 'M8 41Q45 21 60 2 49 30 8 46ZM20 55 48 34 41 45 57 38 29 58 33 50Z') +
    paint('fffef1', 'M3 29 17 25 20 8 23 23 39 22 24 29 21 47 17 32ZM35 17 48 2 40 15Z') +
    gem(20, 27, 4, 'cc341c', 'ff7628', 'ffdda2'),
  tempo:
    paint('934435', 'M1 24 11 10 35 10 32 16 48 16 61 36 44 55 27 55 33 49 3 49 16 36Z') +
    paint('ff9d28', 'M1 19 12 9H34L29 13H46L62 32 44 51H27L42 32 28 16 29 20ZM26 26 35 32 25 42H4L15 31 9 26Z') +
    paint('ffef78', 'M1 19 12 9H34L29 13H46L62 32 54 30 42 18 2 20ZM3 43 15 31H35L25 38H12Z') +
    paint('fffde1', 'M25 10 44 16 56 32 43 46 32 48 46 32 36 19ZM1 32H27L17 35Z'),
  stride:
    paint('4968d7', 'M29 5 54 11 46 33 60 47 58 55 17 55 19 43 27 36Z') +
    paint('24b4d2', 'M29 5 54 11 40 35 56 47 22 46 30 34Z') +
    paint('81ffda', 'M28 5 54 11 53 17 28 12ZM25 37 7 29 21 30 1 11 30 17 37 23 36 32ZM18 47 59 49 58 52 18 51Z') +
    paint('fffaca', 'M1 11 32 18 17 19ZM7 29 27 31 25 35ZM5 41H26L15 45Z') +
    gem(35, 29, 7, '4539a3', '805aff', 'fcdeff'),
  vital:
    pair(
      paint('167e68', 'M31 59Q2 53 3 22L17 36 12 28Q33 35 31 59Z') +
        paint('62fda6', 'M30 56 3 22 8 43ZM16 10 19 2 24 14Z'),
    ) +
    paint('93223f', 'M32 17C15-9-5 24 32 53 69 24 49-9 32 17Z') +
    paint('ff415f', 'M32 17C15-9-4 24 32 48 62 22 49-6 32 17Z') +
    paint('ffb794', 'M13 24Q14 5 27 16Z') +
    paint('ffffc3', 'M28 16H36V24H44V32H36V40H28V32H20V24H28Z'),
  field:
    radial(
      3,
      paint('196d99', 'M11 9Q32-6 53 9 31 1 11 9ZM9 25 23 29 21 36 5 38Z') +
        paint('4cedce', 'M9 10Q30-4 53 9 31 2 9 10ZM7 27 20 32 5 35ZM19 12 32 8 42 12 32 19Z') +
        paint('fffdd6', 'M19 12 32 8 32 19Z'),
    ) +
    gem(32, 32, 11, '086576', '20eabc', 'a6ffec') +
    shine,
  stock:
    paint('343b53', 'M3 17 40 7 61 16V51L27 59 3 50Z') +
    paint('549474', 'M4 18 27 24V54L4 46ZM27 24 60 16V46L27 54Z') +
    paint('a3d8aa', 'M3 17 40 7 61 16 27 25Z') +
    paint('244753', 'M3 26 27 34 61 26V30L27 39 3 30ZM14 13 36 21V53L31 54V23L9 15Z') +
    paint('ffb130', 'M23 57V24L28 23V57ZM51 51V19L56 17V50ZM3 17 8 19V50L3 48ZM38 30 46 28V40L38 42Z') +
    paint('fff8b1', 'M3 17 40 7 18 17 27 25ZM24 26 27 25 24 49ZM38 31 46 29 38 36Z'),
}

function rune(shade: string, face: string, rim: string, glow: string, mark: string) {
  return (
    paint(shade, 'M19 3 43 2 56 18 52 49 34 62 12 51 7 20Z') +
    paint(face, 'M19 3 43 2 54 18 47 45 32 54 15 46 7 20Z') +
    paint(rim, 'M19 3 43 2 52 14 40 7 22 9 14 22 15 46 7 20ZM32 54 47 45 52 49 34 62Z') +
    paint(shade, 'M22 9 41 8 49 18 44 43 32 51 19 43 14 22Z') +
    paint(glow, mark) +
    shine
  )
}

const scope =
  disc('303855', 26) +
  disc('9ea8c3', 24) +
  disc('343c55', 20) +
  gem(32, 32, 17, '182d75', '1864ba', '2cdcf1') +
  radial(4, paint('fff5c3', 'M30 3H34V23H30Z')) +
  gem(32, 32, 5, 'f8404e', 'ff9e38', 'fff774')

// The same mint, copper and cobalt enamel identifies each maker across
// glass, feeds and tubes. Keep the silhouettes distinct at inventory size.
function makerIcon(id: ModelId) {
  const part = MODEL[id], tint = MAKERS[part.maker].tint
  const dark = '1c2a3d', steel = '4c6176', rim = 'abcbd8', glint = 'fff6d8'
  if (part.slot === 'sight') {
    const foot = paint(dark, 'M12 43H52L60 57H4Z') + paint(rim, 'M12 43H52L54 47H10Z') +
      paint(tint, 'M11 50H23L20 55H8ZM41 50H53L56 55H44Z')
    if (id === 'mork-eclipse') return foot +
      disc(dark,26,32,27) + disc(tint,23,32,27) + disc('321c29',19,32,27) +
      disc('f3ad69',14,32,27) + disc('111929',13,36,23) +
      paint(glint,'M11 26H21V29H11ZM43 26H53V29H43ZM31 8H33V16H31ZM31 37H33V48H31Z') +
      disc(tint,3,32,27)
    if (id === 'lind-swell') return foot +
      paint(dark, 'M2 23 10 8H44L52 17V34L43 43H9L2 34Z') +
      paint(steel, 'M4 23 11 11H39V39H10L4 32Z') +
      paint(tint, 'M11 10L15 10V42H11ZM19 10H22V40H19Z') +
      disc(rim, 21, 41, 25) + disc(dark, 19, 41, 25) + disc('24447e', 15, 41, 25) +
      paint('417ec8', 'M26 27Q25 11 40 10L46 13 30 33Z') +
      paint(tint, 'M27 29Q34 16 42 23Q50 29 55 18Q51 33 41 27Q35 21 27 29Z') +
      paint(glint, 'M13 8 42 4 35 9 10 12ZM31 21 36 13 41 13ZM42 16 44 20 48 21 44 22 42 26 41 22 37 21 41 20Z')
    if (id === 'lind-prism') return foot +
      paint(dark,'M2 25L19 4H45L62 25 46 47H18Z') + paint(tint,'M6 25L21 8H43L58 25 43 43H21Z') +
      paint('10325f','M13 25L24 12H40L51 25 40 39H24Z') +
      paint(glint,'M20 30L32 18 44 30 32 24ZM12 25L24 10H38L25 14Z')
    if (id === 'svale-dot') return foot +
      paint(steel, 'M8 46V14L17 4H47L56 14V46Z') + paint(tint, 'M9 35V14L17 4H47L55 14V35L48 16H16Z') +
      paint('132438', 'M14 43V17L20 11H44L50 17V43Z') + paint('315c66','M14 43V17L20 11H42Z') +
      paint(glint, 'M13 14L18 6H40L20 9Z') + disc(tint,6,32,28) + disc(glint,3,32,28)
    if (id === 'mork-iris') return foot +
      paint(steel, 'M3 19H61V35H3Z') + disc(dark,25,32,26) + disc(tint,22,32,26) + disc('522b39',18,32,26) +
      paint('93423d','M16 28Q14 10 34 10L32 16Q21 15 16 28Z') +
      paint(tint, 'M31 8H33V21H31ZM14 25H27V27H14ZM37 25H50V27H37ZM31 31H33V44H31Z') +
      gem(32,26,4,'bd4615',tint,glint)
    return foot + paint(dark,'M6 17L21 6H43L56 10V42L43 46H21L6 35Z') +
      paint(steel,'M5 15L20 6H41L32 27H4Z') + paint(rim,'M5 15L20 6H41L12 12Z') +
      paint(tint,'M11 12L15 10V39L11 37ZM20 6L23 5V43L20 41Z') +
      disc(rim,22,40,26) + disc(dark,19,40,26) + disc('24447e',16,40,26) +
      paint(tint,'M25 28Q25 12 41 11L26 30ZM40 16V35H42V16ZM30 25H52V27H30Z') + disc(glint,2,41,26)
  }
  if (part.slot === 'magazine') {
    if (id === 'mork-reef') return group('rotate(-16 32 32)',
      paint(dark, 'M15 5H48V24L54 37 58 47 28 62 12 41 9 16Z') +
      paint(steel, 'M14 9H43L46 31 54 46 28 57 16 40Z') +
      paint(tint, 'M11 4H49V13H11ZM20 49 53 34 57 44 25 59Z') +
      paint(rim, 'M14 13H20L22 30 30 45 23 48 16 32Z') +
      paint(dark, 'M24 18 42 15 43 20 25 23ZM25 28 44 23 45 27 26 32ZM28 35 46 29 48 33 31 39Z') +
      paint(glint, 'M13 5H40L33 8H13ZM24 48 49 37 39 44 26 51Z'))
    if (id === 'svale-twin') return group('rotate(10 32 32)',
      [5,33].map(x => group('translate('+x+' 0)',paint(dark,'M0 5H25V59H0Z') +
        paint(steel,'M2 8H18V56H2Z') + paint(tint,'M0 4H25V11H0ZM0 49H25V57H0Z') +
        paint(glint,'M6 15H11V42H6Z'))).join('') + paint(tint,'M2 28H60V34H2Z'))
    if (id === 'lind-vault') return group('rotate(15 32 32)',paint(dark,'M10 1H47L55 50 14 60 8 22Z') +
      paint(steel,'M14 4H43L51 47 17 56 12 23Z') + paint(tint,'M8 3H49V11H8ZM12 49L53 39 56 50 14 60Z') +
      disc(dark,14,32,28) + disc(rim,11,32,28) + gem(32,28,8,dark,tint,glint))
    if (id === 'mork-drum') return paint(steel,'M17 3H47V22H17Z') + paint(tint,'M15 1H49V8H15Z') +
      disc(dark,26,32,37) + disc(rim,23,32,37) + disc(steel,21,32,37) +
      group('translate(0 5)',radial(8,paint(dark,'M28 12H36L34 21H30Z')) +
        disc(tint,12) + disc(dark,8) + gem(32,32,6,'ca5b21',tint,glint))
    const fast = id === 'svale-spring'
    return group('rotate(18 32 32)', paint(dark, fast ? 'M14 8H50V43L44 51H14Z' : 'M16 5H48V59H16Z') +
      paint(steel, fast ? 'M14 8H37V46H14Z' : 'M16 5H37V59H16Z') +
      paint(rim,'M18 7H22V44H18Z') +
      paint(tint,fast ? 'M11 7H52V15H11ZM10 44H48V52H10ZM9 53H18V60H9ZM34 53H43V60H34Z' :
        'M13 3H51V12H13ZM13 51H51V60H13ZM39 18H43V44H39Z') +
      paint(glint, fast ? 'M11 7H37V11H11ZM25 22L30 17 35 22V28L30 23 25 28ZM25 33L30 28 35 33V39L30 34 25 39Z' :
        'M13 3H37V7H13ZM25 16H32V21H25ZM25 24H32V29H25ZM25 32H32V37H25ZM25 40H32V45H25Z'))
  }
  if (id === 'svale-echo') return group('rotate(42 32 32)',
    paint(dark, 'M20 6H44V47L40 50V60H24V50L20 47Z') +
    paint(steel, 'M21 7H38V47H21ZM24 49H39V56H24Z') +
    paint(rim, 'M24 8H29V47H24ZM26 51H30V57H26Z') +
    paint(tint, 'M18 7H46V14H18ZM18 40H46V47H18ZM25 18 42 22V25L25 22ZM25 26 42 30V33L25 30Z') +
    paint(glint, 'M22 9H32V12H22ZM21 41H31V43H21ZM23 14H26V37H23Z') +
    '<ellipse cx="32" cy="7" rx="12" ry="5" stroke="#adfce8" stroke-width="2.5" fill="#121e36"/>')
  if (id === 'mork-breaker' || id === 'svale-whistle') {
    const wide = id === 'mork-breaker'
    return group('rotate(37 32 32)',paint(dark,'M22 4H42L48 16V52H16V16Z') +
      paint(steel,'M24 7H40V48H19V18Z') + paint(tint,'M17 11H47V18H17ZM15 48H49V56H15Z') +
      paint(rim,'M20 18H26V48H20Z') +
      paint(dark, wide ? 'M15 22H37V29H15ZM15 35H37V42H15Z' : 'M21 21H25V44H21ZM31 26H35V44H31ZM40 32H44V44H40Z') +
      paint(glint, 'M17 11H28V13H17ZM15 48H30V51H15Z') +
      paint(tint, wide ? 'M38 22 45 25 38 29ZM38 35 45 38 38 42Z' : 'M29 22H36L33 24ZM39 28H46L42 30Z') +
      '<ellipse cx="32" cy="6" rx="11" ry="5" stroke="#fefcdb" stroke-width="2" fill="#121e36"/>')
  }
  const short = id === 'svale-short', width = id === 'mork-bull' ? 16 : short ? 13 : 10
  const muzzle = short ? 14 : 5
  return group('rotate(42 32 32)', paint(dark,'M23 18H41V59L36 64H26L23 57Z') +
    group('translate('+(32-width)+' '+muzzle+') scale('+(width/12)+' '+((54-muzzle)/48)+')',
      paint(steel,'M0 0H24V48H0Z') + paint(rim,'M0 0H14V48H0Z') + paint(glint,'M2 5H5V44H2Z') +
      paint(tint,'M-2 5H26V11H-2ZM-2 40H26V46H-2Z') +
      paint(dark, short ? 'M8 16H20V20H8ZM8 24H20V28H8ZM8 32H20V36H8Z' :
        id === 'mork-bull' ? 'M0 19H24V24H0ZM0 28H24V33H0Z' : 'M7 14H10V37H7ZM13 14H16V37H13Z') +
      paint(glint, 'M0 5H13V7H0ZM0 40H13V42H0Z') +
      paint(steel, 'M16 11H24V13H16ZM16 37H24V40H16Z') +
      '<ellipse cx="12" cy="0" rx="11" ry="5" stroke="#e1faf9" stroke-width="2.5" fill="#121e36"/>'))
}

const modArt = {
  ...Object.fromEntries(modelIds.map(id => [id, makerIcon(id)])),
  'ember-rune': rune(
    '762040',
    'e4542a',
    'ffab53',
    'fffa81',
    'M35 10Q19 17 26 31L20 27Q18 40 32 45 24 40 33 31 40 39 34 45 48 37 40 20L34 28Q31 20 35 10Z',
  ),
  'frost-rune': rune(
    '264879',
    '168ccd',
    '6aedff',
    'd4fffc',
    'M32 10 36 23 43 18 39 29 44 38 35 34 32 47 29 34 20 38 25 29 21 18 29 23ZM32 24 29 29 32 34 35 29Z',
  ),
  optic:
    group('translate(5 1) scale(.84)', scope) +
    paint('516477', 'M12 46H52L59 59H5Z') +
    paint('ffd486', 'M12 46H52L54 50H10ZM9 53H21L17 58H6Z'),
  magazine: group(
    'rotate(20 32 32)',
    paint('37415c', 'M15 5H49V24L41 58H11L15 25Z') +
      paint('718da6', 'M15 5H39V25L31 58H11L15 25Z') +
      paint('a2d8d0', 'M15 5H20V25L16 57H11L15 25ZM33 16H37V25L31 48H27Z') +
      paint('ff9b31', 'M13 4H51V12H13ZM9 51H45V59H9ZM23 19H30V24H23ZM22 29H29V34H22Z') +
      paint('fff2ab', 'M13 4H39V8H13ZM9 51H32V55H9Z'),
  ),
  barrel: group(
    'rotate(45 32 32)',
    paint('455276', 'M19 4H45V54L39 64H26L19 54Z') +
      paint('94c6d9', 'M19 4H37V58L27 64 19 54Z') +
      paint('eeffff', 'M21 7H26V56L21 51Z') +
      paint('df8a39', 'M17 7H47V17H17ZM17 41H47V51H17Z') +
      paint('ffec9b', 'M17 7H33V17H17ZM17 41H33V51H17Z') +
      '<ellipse cx="32" cy="5" rx="13" ry="7" stroke="#bce3f0" stroke-width="3" fill="#162844"/>',
  ),
  muzzle: group(
    'rotate(40 32 32)',
    paint('354650', 'M25 44H39V61H25Z') +
      paint('ffbc55', 'M24 50H40V53H24ZM24 55H40V58H24Z') +
      paint('151f29', 'M18 11H46V45L40 50H24L18 45Z') +
      paint('536978', 'M20 11H35V47H23L20 44Z') +
      paint('97b1b8', 'M22 10H26V43H22Z') +
      paint('273440', 'M18 25H46V28H18ZM18 30H46V33H18ZM18 35H46V38H18Z') +
      paint('ffca6c', 'M18 12H46V16H18ZM18 41H46V45H18Z') +
      paint('60fff0', 'M31 17H35V23H31Z') +
      '<ellipse cx="32" cy="10" rx="13" ry="6" stroke="#bfd3d5" stroke-width="3" fill="#192831"/>' +
      '<ellipse cx="32" cy="10" rx="6" ry="3" fill="#030911"/>',
  ),
  guard:
    radial(
      4,
      paint('a04728', 'M14 15 32 3 49 15 32 36Z') +
        paint('ffb033', 'M14 15 32 3 48 15 32 26Z') +
        paint('fff6b8', 'M15 15 32 3 32 12Z'),
    ) +
    disc('85322c', 19) +
    disc('ffcc55', 16) +
    disc('0e716f', 13) +
    paint('99f8c1', 'M21 33 32 21 43 33 32 44Z') +
    paint('30374b', 'M29 24H35V40H29Z'),
  sheath: group(
    'rotate(42 32 32)',
    paint('1c4850', 'M21-1H43L37 60 24 69Z') +
      paint('318775', 'M21-1H35L31 61 24 69Z') +
      paint('75e5c4', 'M21-1H26L27 57 24 69Z') +
      paint('ffbd4f', 'M19-1H45V10H19ZM21 18H42V23H21ZM24 56H38V64L24 70ZM31 27 36 35 30 47 26 35Z') +
      paint('fffaac', 'M19-1H26V10H19ZM31 27 30 37 26 35Z') +
      paint('f6503e', 'M21 13H41V18H21ZM23 13Q3 33 12 52L4 44Q0 24 23 13Z'),
  ),
  wrap:
    paint('822642', 'M7 25 37 3 61 30 33 56 7 60 13 48Z') +
    paint('e44442', 'M7 25 37 3 47 18 15 42ZM2 55 27 47 35 55 8 63Z') +
    paint('ff9270', 'M12 22 19 16 24 28 17 33ZM24 13 31 8 36 19 29 25Z') +
    disc('8d2544', 21, 41, 24) +
    disc('ffcd79', 18, 41, 24) +
    disc('c02d3b', 14, 41, 24) +
    disc('ff8d65', 11, 41, 24) +
    disc('4f2535', 8, 41, 24) +
    shine,
}

const heroArt = {
  keen: crest('9b3525', 'ffac66', 'M18 45 38 14 48 10 43 23 25 43 23 49Z'),
  reachblade: crest('ac5029', 'ffd384', 'M12 41Q17 5 51 18Q27 18 20 43ZM25 47Q28 23 46 23Q32 29 32 45Z'),
  crescendo: crest('97375f', 'ff8077', 'M16 20 26 36 23 46 13 32ZM27 10 37 29 32 42 27 30ZM48 20 38 36 41 46 51 32Z'),
  slip: crest('0b7b76', '50efbd', 'M31 13 20 31 30 47 12 32ZM33 13 44 31 34 47 52 32ZM32 21 38 32 32 40 26 32Z'),
  wake: crest(
    '146882',
    '69ebce',
    'M12 30 27 24 32 12 37 24 52 30 37 34 32 48 27 34ZM14 17 23 22 17 24ZM47 43 40 38 46 36Z',
  ),
  brace: shield + paint('fff7ce', 'M20 21H44V27H35V40H29V27H20Z'),
  block: group('translate(5 4) scale(.84)', shield),
  mirror: crest('2873a4', '8cd9ff', 'M12 29 32 10 52 29 32 48ZM22 29 32 39 42 29 32 19ZM28 29 32 24 36 29 32 34Z'),
  shelter: crest('3a54b7', '9bd7ff', 'M32 46Q2 26 20 19Q28 16 32 25Q42 10 49 24Q53 32 32 46Z'),
  carousel: crest('753421','ffd289','M11 30A21 21 0 0 1 48 18L53 12V30H35L42 23A13 13 0 0 0 19 30ZM53 34A21 21 0 0 1 16 46L11 52V34H29L22 41A13 13 0 0 0 45 34Z'),
  lodestone: crest('284b40','8fffd4','M32 9L46 31L32 55L18 31ZM8 22L17 32L8 42ZM56 22L47 32L56 42Z'),
  backlash: crest('383869','b6cfff','M10 15L28 21L32 35L36 21L54 15L46 32L39 35L47 40L32 53L17 40L25 35L18 32Z'),
  gather: crest('44762b', 'c5ed76', 'M16 17H25V33C25 43 39 43 39 33V17H48V34Q34 59 16 34ZM28 15H36L32 27Z'),
  remedy: crest('39704f', '9fed93', 'M27 13H37V25H49V35H37V47H27V35H15V25H27Z'),
  quick: crest('a55721', 'f9c862', 'M45 17Q21 5 15 29Q15 45 31 46L28 38Q14 23 32 20L30 26 50 24ZM33 31 50 28 40 44Z'),
  harness: crest('814530', 'ffc05b', 'M16 14H29V36L21 48 16 35ZM35 14H48V35L43 48 35 36Z'),
  pulse: crest('684db0', 'bd97ff', 'M10 31H20L26 17 33 32 40 12 45 31H54V35H41L40 28 33 46 26 29 23 35H10Z'),
  aurora: crest('7c3ba4', 'edabfc', 'M12 22 21 32 32 13 41 32 52 22 43 42H21ZM24 46H40V48H24Z'),
  fuse: crest('5c3089', 'cc86ff', 'M31 10 35 22 49 14 42 27 53 33 38 35 32 50 27 36 12 40 22 27 18 16 29 22Z'),
  ignition: crest('8f4382', 'ffafd1', 'M19 38Q12 26 42 12L33 27 50 19 39 35Q33 49 19 38ZM22 34 27 37 33 31 27 28Z'),
  reach: radial(4, paint('39dcb4', 'M32 1 43 14 32 10 21 14Z')) + gem(32, 32, 17, '255782', '4ac6df', 'eefdfb') + shine,
  resonance:
    disc('6437b6', 25) +
    radial(6, paint('f1a5ff', 'M32 0 37 15 32 27 27 15Z')) +
    gem(32, 32, 13, '8444db', 'cd73ff', 'ffeafd'),
  afterimage:
    radial(3, paint('57afff', 'M32 4Q68 12 56 40L46 21Z')) + gem(32, 32, 15, '2a5a85', '25ffcb', 'fffffd') + shine,
  siphon: shield + paint('c72451', 'M32 5Q64 53 32 53Q0 53 32 5Z') + paint('ffd4ce', 'M29 22Q14 44 31 44Z'),
  surge: scope + paint('f8c059', 'M39 1 13 38 29 36 23 62 52 23 37 26Z') + shine,
  harvest:
    radial(7, paint('fcbe45', 'M30 2 38 17 30 28 26 19Z')) + gem(32, 32, 14, '55893f', 'a1e354', 'f2fddb') + shine,
  strength:
    paint('923746', 'M4 20 24 6 46 8 59 20 53 45 42 59 13 54 11 42Z') +
    paint('e45539', 'M4 20 24 6 46 8 57 20 46 34 31 34 43 40 14 48 11 42Z') +
    paint(
      'ffab50',
      'M4 20 13 14 17 30 10 34ZM15 13 24 6 28 27 20 30ZM27 6 36 7 37 25 31 27ZM39 7 48 10 46 22 40 25ZM14 48 51 41 45 51 13 55Z',
    ) +
    paint('782344', 'M25 29 47 20 58 22 47 37 37 34 24 41Z') +
    paint('ffb051', 'M28 31 49 22 57 22 50 29 30 35Z') +
    paint('fff9b4', 'M4 20 13 14 14 20ZM15 13 24 6 25 14ZM27 6 36 7 28 11ZM14 48 51 41 13 51Z'),
  agility:
    paint('165c79', 'M8 57Q6 10 60 2L50 34 40 34 42 40 27 51 12 54Z') +
    paint('2bc795', 'M8 57Q6 10 60 2L37 33 23 48Z') +
    paint('a2f177', 'M8 57Q6 10 60 2L38 15 34 12 30 20 26 15 25 23 14 34ZM60 2 50 26 39 29 30 39 35 41 14 53Z') +
    paint('fffbd5', 'M1 61 19 39 60 2 25 41 7 62ZM24 18 42 6 36 4 24 7Z') +
    shine,
  vitality:
    shield +
    paint('e63855', 'M32 22C13 5 10 27 32 43 54 27 51 5 32 22Z') +
    paint('fffecd', 'M5 31 21 29 26 22 32 34 39 24 42 29 59 30 40 33 38 31 32 40 26 29 23 33Z'),
  precision: scope + shine,
  dash:
    paint('4e53bd', 'M2 25 32 15 43 6 61 32 49 54 23 50 4 39 21 34Z') +
    paint('369df2', 'M2 25 41 11 57 20 49 31 22 30ZM6 43 32 33 57 33 50 50 27 52Z') +
    paint('80fafa', 'M2 25 41 11 33 18ZM3 44 31 35 32 42ZM48 6 62 32 46 58 49 40 55 31Z') +
    paint('ecffff', 'M20 6 40 14 54 31 37 51 15 57 35 37 11 32 37 26Z'),
  counter:
    group('translate(-1 8) scale(.8)', shield) +
    paint('e16630', 'M9 10 27 15 34 32 44 19 37 14 59 3 62 29 52 24 34 48Z') +
    paint('ffcf54', 'M5 4 24 12 34 32 48 16 37 14 59 3 59 25 52 20 34 42Z') +
    paint('fffdcf', 'M5 4 24 12 34 32 46 19 34 37 21 16ZM37 14 59 3 48 16Z'),
  'dual-wield': pair(group('translate(26 3) scale(.62)', pistol)),
  finisher:
    paint('c6324d', 'M4 49 25 40 17 11 32 24 46 2 45 40 61 48 32 62Z') +
    paint('ff6241', 'M16 3 32 14 49 3 32 50ZM3 37 23 48 21 56ZM61 37 43 56 41 48Z') +
    paint('ffce46', 'M20 9 32 15 43 11 32 46ZM1 52 24 50 32 55 41 50 63 52 32 61Z') +
    paint('fffee8', 'M28 1 36 1 32 48ZM12 41 32 52 52 41 32 58Z'),
  'hydraulic-legs':
    paint('344367', 'M14 4H46L35 26 42 44 58 52V60H19L15 41 8 25Z') +
    paint('79b6cc', 'M14 4H31L22 30 33 49 45 55H21L15 41 8 25Z') +
    paint('d2ffff', 'M14 4H23L14 25H8ZM30 31 36 31 43 46 35 42Z') +
    paint('ffae31', 'M13 1H47L44 9H12ZM19 45 42 40V48L21 51Z') +
    gem(21, 26, 13, '41528c', '0383bc', '39fffd') +
    shine,
  'infrared-optics':
    paint('45475b', 'M2 16 32 10 62 16 58 44 44 52 32 41 20 52 6 44Z') +
    paint('aebacf', 'M2 16 32 10 62 16 56 22H8ZM4 26 16 46 24 49 8 45Z') +
    paint('f23f49', 'M8 22H56L51 39 42 42 32 35 22 42 13 39Z') +
    paint('ff9855', 'M8 22H56L38 31 31 28 14 37Z') +
    paint('fff3a7', 'M1 31 21 28 26 18 28 27 63 25 27 31 24 37 21 32Z'),
  'titan-frame':
    pair(
      paint('566287', 'M3 9 26 3 32 19 26 58 10 43Z') +
        paint(
          'a6d9df',
          'M3 9 23 3 26 11 14 16 5 14ZM10 19 28 25 28 32 10 26ZM13 31 28 36 27 42 15 38ZM16 42 28 47 26 56Z',
        ) +
        paint('fafffc', 'M3 9 23 3 9 13ZM10 19 28 25 10 23Z'),
    ) +
    paint('47ffc7', 'M32 8 36 20 32 62 28 20Z') +
    gem(32, 21, 8, '32688e', '33db92', 'd4ff8a'),
  'neural-link':
    radial(
      5,
      paint('6968ff', 'M32 4 37 19 32 35 24 16Z') +
        paint('bc9bff', 'M32 7 32 29 26 15Z') +
        gem(32, 8, 6, '7a38ba', 'e758ff', 'ffbffa'),
    ) +
    disc('5f50ab', 18) +
    disc('3a275c', 14) +
    gem(32, 32, 11, '1677bd', '13e4e6', 'd9ffff') +
    shine,
}

const mossEgg =
  paint('199579', 'M32 2C11 2-7 60 32 60S53 2 32 2Z') +
  paint('99eda9', 'M32 2C16 2-1 48 30 53 53 52 52 16 32 2Z') +
  paint('fffbce', 'M14 30Q17 10 32 2L22 24ZM12 33 32 45 52 33 51 39 32 52 13 39Z') +
  paint('257361', 'M32 39Q14 19 31 27 32 14 43 14 42 27 34 31Z')
const sparkEgg =
  paint('da5730', 'M32 2C11 2-7 60 32 60S53 2 32 2Z') +
  paint('ffb646', 'M32 2C16 2-1 48 30 53 53 52 52 16 32 2Z') +
  paint('fffdba', 'M14 30Q17 10 32 2L22 24ZM32 15 38 30 50 24 42 40 32 48 22 40 14 24 26 30Z') +
  gem(32, 34, 7, '353873', '16bbe3', 'c5fff9')

const shell = (dark: string, base: string, light: string, mark: string) =>
  paint(dark, 'M32 2C11 2-7 60 32 60S53 2 32 2Z') +
  paint(base, 'M32 2C16 2-1 48 30 53 53 52 52 16 32 2Z') +
  paint(light, 'M14 30Q17 10 32 2L22 24Z') +
  mark

/** Signs for messages from the browser's side of the game. */
const drive =
  paint('123a42', 'M6 14 14 6H50L58 14V52L52 58H12L6 52Z') +
  paint('38989a', 'M10 16 16 10H48L54 16V50L50 54H14L10 50Z') +
  paint('9cebdc', 'M10 16 16 10H48L30 23 10 34Z') +
  paint('0b2730', 'M18 31H46V50H18Z') +
  paint('ffd26f', 'M22 35H42V38H22ZM22 42H35V45H22Z') +
  paint('fff0c4', 'M24 10H40V23H24Z') +
  paint('123a42', 'M33 12H38V20H33Z')
const systemArt: Record<string, string> = {
  drive,
  'drive-lost':
    drive +
    paint('6f1a19', 'M43 27 64 64H22Z') +
    paint('ff9a62', 'M43 34 58 61H28Z') +
    paint('ffe3a6', 'M43 34V61H28Z') +
    paint('6f1a19', 'M40.5 42H45.5L44.5 52H41.5ZM41 54H45V58H41Z'),
  veil:
    paint('32245a', 'M3 21Q32 8 61 21L55 43Q46 53 36 41L32 37 28 41Q18 53 9 43Z') +
    paint('8a70d6', 'M3 21Q32 8 61 21L32 29Z') +
    paint('6650ad', 'M3 21 32 29 9 43Z') +
    paint('fff3cf', 'M13 29Q21 24 28 32Q20 38 13 29ZM51 29Q43 24 36 32Q44 38 51 29Z') +
    shine,
  'picture-lost':
    paint('263a48', 'M3 9H61V47H3Z') +
    paint('8db0bd', 'M3 9H61L53 14H11V42L3 47Z') +
    paint('07191f', 'M9 14H55V42H9Z') +
    paint('1f6f74', 'M9 14H37L23 42H9Z') +
    paint('ffb13d', 'M38 11 27 28H35L25 46 47 24H38L45 11Z') +
    paint('fff0bd', 'M38 11 27 28H35L38 24Z') +
    paint('5b7480', 'M24 47H40L45 57H19Z'),
  twin:
    paint('123a42', 'M3 7H43V39H3Z') +
    paint('5fcfc2', 'M3 7H43V15H3Z') +
    paint('0a222a', 'M7 18H39V35H7Z') +
    paint('6a3d12', 'M21 25H61V57H21Z') +
    paint('ffc566', 'M21 25H61V33H21Z') +
    paint('27170a', 'M25 36H57V53H25Z') +
    paint('fff0c4', 'M36 39 49 45 36 51Z'),
  return:
    '<path d="M50 21A22 22 0 1 0 54 37" fill="none" stroke="#7a4312" stroke-width="13"/>' +
    '<path d="M50 21A22 22 0 1 0 54 37" fill="none" stroke="#ffb84d" stroke-width="8"/>' +
    paint('fff0bd', 'M59 5V29H35Z'),
  erase:
    paint('4e1213', 'M32 2 54 18 50 48 32 62 14 48 10 18Z') +
    paint('d9493b', 'M32 7 49 20 46 45 32 56 18 45 15 20Z') +
    paint('ff9d7c', 'M32 7 15 20 28 30Z') +
    paint('2a0a0c', 'M35 5 27 24 35 31 25 59 41 33 34 26 42 9Z') +
    shine,
}

const campArt = {
  'egg-mossling': mossEgg + shine,
  'egg-sparkwing': sparkEgg + shine,
  'egg-grim':
    shell(
      '17131a',
      '3a2c33',
      '7d5a58',
      paint('ff7a34', 'M30 8 36 19 29 26 38 36 31 44 35 53 31 53 26 43 33 36 23 26 31 18Z') +
        paint('ffd37a', 'M31 12 34 19 29 25 33 21ZM29 28 35 36 30 42 33 36Z') +
        paint('ff7a34', 'M13 33 21 37 17 45 22 49 14 44ZM51 28 43 32 47 40 42 47 50 41Z'),
    ) + shine,
  'egg-corbie':
    shell(
      '1b2a4a',
      '5a7fb4',
      'cfe6ff',
      paint(
        '24375c',
        'M20 20l5-3 1 5-4 2ZM38 16l5 4-4 4-4-4ZM16 36l6-2 2 5-6 3ZM33 31l6 1-1 6-6-2ZM45 33l4 3-4 5-3-4ZM27 46l6-2 2 5-6 2Z',
      ),
    ) + shine,
  'egg-knucker':
    shell(
      '0b4b57',
      '1f9aa0',
      'aef5e4',
      paint(
        '0f6d78',
        'M10 34Q20 26 32 34T54 34L53 41Q42 33 32 41T11 41ZM16 20Q24 14 32 20T48 20L50 26Q41 20 32 27T14 26Z',
      ) + paint('7ff0dc', 'M12 35Q21 28 32 36T53 35Q42 31 32 39T12 35Z'),
    ) + shine,
  ...campEmblems,
}

// Element crests mark ammunition choices without resembling the armor slot.
function crest(shade: string, light: string, symbol: string) {
  return (
    paint('35425b', 'M4 20 32 2 60 20V46L32 62 4 46Z') +
    paint(light, 'M4 17 32 2 60 17V42L32 57 4 42Z') +
    paint(shade, 'M9 20 32 7 55 20V40L32 52 9 40Z') +
    paint('fffbe4', symbol) +
    paint('ffffff', 'M4 17 32 2 9 20 4 42Z')
  )
}
const ammoArt = {
  // A skull with a flame for a crown: how hard a map fights back.
  threat: crest(
    '8f1f16',
    'ff9a4a',
    'M32 9C31 14 36 15 35 20 39 18 39 14 38 12 43 16 45 21 45 26 47 30 47 35 44 38L43 43H38V48H26V43H21L20 38C17 35 17 30 19 26 19 21 22 17 25 14 25 17 26 19 28 20 27 16 29 12 32 9ZM25 27A4.5 4.5 0 1 0 25 36 4.5 4.5 0 1 0 25 27ZM39 27A4.5 4.5 0 1 0 39 36 4.5 4.5 0 1 0 39 27ZM32 35 29.5 40H34.5Z',
  ),
  'ammo-standard': crest('50647b', 'bbd5dc', 'M32 13 43 23V39H21V23Z'),
  'ammo-hollow': crest('a36329', 'ffc679', 'M17 30 32 14 47 30 32 46ZM24 30 32 38 40 30 32 22Z'),
  'ammo-dumdum': crest('a53149', 'ff858b', 'M18 16 32 24 46 16 39 30 46 44 32 36 18 44 25 30Z'),
  'ammo-armor': crest('4253a0', '8ca9ff', 'M32 10 46 29 36 24 36 44H28V24L18 29Z'),
  'ammo-ice': crest('1686b6', '80f4ff', 'M32 10 36 24 48 20 39 30 48 40 36 36 32 49 28 36 16 40 25 30 16 20 28 24Z'),
  'ammo-fire': crest('cb371e', 'ffab3d', 'M34 10C29 20 46 22 44 33Q43 46 32 46 14 44 20 25L26 32Q21 21 34 10Z'),
  'ammo-poison': crest(
    '418946',
    'c5ff57',
    'M32 12C14 31 16 44 32 44S50 31 32 12ZM26 29 23 35 30 36ZM38 29 34 36 41 35Z',
  ),
  'ammo-electric': crest('81369b', 'e686ff', 'M32 13H45L33 27H44L23 47 29 32H19Z'),
}

// Synergy and Evolution skills, the three late attributes and the Card Vault cards.
const deckArt = {
  'storm-tide': crest(
    '17587a',
    '5fd8ff',
    'M10 40Q18 32 26 40T42 40T56 38V46Q48 50 42 46T26 46T10 46ZM34 8 23 28H31L26 40 43 20H35L39 8Z',
  ),
  firestorm: crest(
    '8a2c1d',
    'ff8a3d',
    'M32 8Q45 21 39 30Q47 27 45 40Q41 51 32 51Q21 51 19 40Q17 29 28 23Q26 32 32 34Q37 23 32 8Z',
  ),
  shatterpoint: crest(
    '225878',
    '9fe8ff',
    'M32 9 40 23 32 29 24 23ZM19 27 28 31 24 46 13 38ZM45 27 51 38 40 46 36 31ZM30 35H34L36 51H28Z',
  ),
  convergence:
    crest(
      '3e2d86',
      'a991ff',
      'M32 9 37 21H27ZM55 32 43 37V27ZM32 55 27 43H37ZM9 32 21 27V37ZM32 25 39 32 32 39 25 32Z',
    ) + disc('ffe9a8', 2.6),
  quickening: crest('6e4a12', 'ffd35c', 'M13 18 25 32 13 46H21L33 32 21 18ZM30 18 42 32 30 46H38L50 32 38 18Z'),
  'second-look':
    crest('1f5d58', '74f0d6', 'M9 32Q32 13 55 32Q32 51 9 32Z') +
    disc('1f5d58', 8) +
    disc('fffbe4', 3.2) +
    paint('1f5d58', 'M44 12 52 16 45 21Z'),
  'wide-draw':
    crest('5a3a1a', 'f2b260', 'M15 21 28 17 32 46 19 50ZM27 13H38V47H27ZM37 17 50 21 45 50 33 46Z') +
    paint('5a3a1a', 'M29 17H36V43H29Z') +
    paint('f2b260', 'M30 25 32.5 21 35 25 32.5 29Z'),
  apex: crest('7a2c4a', 'ff9ac2', 'M13 44 19 21 27 33 32 12 37 33 45 21 51 44ZM13 46H51V50H13Z'),
  haste:
    radial(5, paint('ffd45c', 'M32 1 37 14 32 11 27 14Z')) +
    gem(32, 32, 16, '8a5a12', 'ffc83d', 'fff7d6') +
    paint('7a3d00', 'M34 22 27 33H32L29 42 38 30H33Z') +
    shine,
  grit:
    paint('4a3829', 'M32 3 57 13V34Q57 52 32 61Q7 52 7 34V13Z') +
    paint('957457', 'M32 8 52 16V34Q52 49 32 56Q12 49 12 34V16Z') +
    paint('d8b48a', 'M21 22 32 17 43 22 41 37 32 43 23 37Z') +
    paint('fff1d8', 'M23 23 32 19 31 30 24 35Z'),
  luck:
    radial(4, paint('2f9e4f', 'M32 30Q17 24 21 11Q30 6 32 17Q34 6 43 11Q47 24 32 30Z')) +
    radial(4, paint('7ef08f', 'M32 26Q24 21 26 14Q30 12 32 19Z')) +
    disc('1c6b34', 5) +
    paint('e9ffe6', 'M31 34 33 34 35 58 31 58Z') +
    shine,
  executioner:
    paint('3a2b2e', 'M29 5H35V60H29Z') +
    paint('8b9aa5', 'M35 8Q60 12 58 36Q47 29 35 32Z') +
    paint('ff5a4f', 'M35 12Q55 16 55 32Q46 27 35 29Z') +
    paint('fff2ea', 'M37 13Q50 16 53 23L37 18Z'),
  frenzy:
    radial(6, paint('ff4d6d', 'M32 1 39 16 32 13 25 16Z')) +
    disc('6a1230', 18) +
    paint('ff8a5b', 'M23 21 42 32 23 43 28 32Z') +
    shine,
  scavenger:
    paint('3d4b63', 'M13 13H26V36Q26 45 32 45Q38 45 38 36V13H51V36Q51 57 32 57Q13 57 13 36Z') +
    paint('e84b4b', 'M13 13H26V22H13Z') +
    paint('5aa7ff', 'M38 13H51V22H38Z') +
    paint('ffe28a', 'M32 2 34 8 40 10 34 12 32 18 30 12 24 10 30 8Z'),
  'second-wind':
    pair(paint('ff9b3d', 'M32 47Q11 45 4 21Q19 30 30 29Z') + paint('c4471c', 'M32 50Q17 50 11 37Q22 41 30 40Z')) +
    paint('ffd76a', 'M32 52 25 36 32 17 39 36Z') +
    paint('fff6d6', 'M32 23 35 36 32 45 29 36Z'),
}

// The three buried families. Wicker is woven straw and rowan, Herla is oxblood, fur and bone, Barrow is
// green bronze and the blue light of the mound.
/** A chequer of straw: bundles that go over and under. */
function weave(x: number, y: number, w: number, h: number, nx: number, ny: number, over: string, under: string) {
  const a: string[] = [],
    b: string[] = []
  const cw = w / nx,
    ch = h / ny
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const px = x + i * cw,
        py = y + j * ch
      ;((i + j) % 2 ? a : b).push(
        (i + j) % 2
          ? `M${px} ${py + ch * 0.16}h${cw}v${ch * 0.68}h${-cw}Z`
          : `M${px + cw * 0.16} ${py}h${cw * 0.68}v${ch}h${-cw * 0.68}Z`,
      )
    }
  return paint(over, a.join('')) + paint(under, b.join(''))
}
const ember = (x: number, y: number, r: number) => gem(x, y, r, '8a2c0c', 'ff8a2a', 'fff0b0')
const blood = (x: number, y: number, r: number) => gem(x, y, r, '4a0d18', 'd8344a', 'ffc0b8')
const mound = (x: number, y: number, r: number) => gem(x, y, r, '1a2f5c', '6fa4ff', 'eaf6ff')
function coastIcon(sun: boolean, slot: number, night = false) {
  const dark = night ? '160f30' : sun ? '552b1a' : '112746',
    cloth = night ? '503a86' : sun ? 'a35c23' : '236391',
    edge = night ? 'c0a3fe' : sun ? 'ffce65' : '73dfed',
    gloss = night ? 'fff6cf' : sun ? 'fff4bc' : 'cdfeff'
  const d = [
    'M12 9L24 4 32 13 40 4 52 9 62 25 51 35 50 54 32 62 14 54 13 35 2 25Z',
    'M14 4H50L56 52 40 60 32 32 24 60 8 52Z',
    'M17 5H53L49 39 56 50 50 58H6Q4 44 23 38Z',
    'M4 5L12 3Q32 42 52 3L60 5 41 30 55 42 32 63 9 42 23 30Z',
    'M4 31A17 17 0 1 1 38 31A17 17 0 1 1 4 31 M12 31A9 9 0 1 0 30 31A9 9 0 1 0 12 31 M26 39A16 16 0 1 1 58 39A16 16 0 1 1 26 39 M34 39A8 8 0 1 0 50 39A8 8 0 1 0 34 39',
    'M16 3L24 11 19 24 29 44 16 61 3 44 13 24 8 11ZM48 3L56 11 51 24 61 44 48 61 35 44 45 24 40 11Z',
  ][slot]
  const crest = night
    ? paint(edge, 'M0 -16L11 -2 0 15 -11 -2Z') + paint('2e146b', 'M0 -11L6 -2 0 11 -6 -2Z') +
      paint(gloss,'M-8 -2L-2 -4 0 -12 2 -4 8 -2 2 0 0 8 -2 0Z')
    : sun
    ? paint(edge, 'M0 -14L4 -5 13 -7 8 0 13 8 4 5 0 14 -4 5 -13 8 -8 0 -13 -7 -4 -5Z') +
      paint(gloss, 'M0 -7L6 0 0 7 -6 0Z')
    : paint(edge, 'M0 -14Q17 5 0 13Q-17 5 0 -14Z') + paint(gloss, 'M-1 -7Q-8 3 -2 6Z')
  return (
    `<path fill="#${cloth}" stroke="#${dark}" stroke-width="4" d="${d}"/><path fill="none" stroke="#${edge}" stroke-width="2" d="${d}"/>` +
    (slot === 5 ? [16, 48] : [32])
      .map(
        (x) =>
          `<g transform="translate(${x} ${[30, 17, 24, 41, 20, 43][slot]}) scale(${slot === 5 ? 0.72 : 1})">${crest}</g>`,
      )
      .join('') +
    shine
  )
}
const wearArt: Record<Extract<WearKind, `${string}-${string}`>, string> = {
  'wicker-coat':
    paint('3a2210', 'M16 7 26 3 32 11 38 3 48 7 61 25 50 32 53 59 32 63 11 59 14 32 3 25Z') +
    paint('8a5a24', 'M18 9 25 6 32 15 39 6 46 9 57 24 47 28 50 56 32 60 14 56 17 28 7 24Z') +
    weave(18, 25, 28, 32, 6, 7, 'f2c66a', 'b9812f') +
    paint('5a3514', 'M17 27 47 27 47 31 17 31ZM16 43 48 43 48 47 16 47Z') +
    paint('ffe6a8', 'M18 9 25 6 30 13 25 24 17 27 8 24ZM46 9 39 6 34 13 39 24 47 27 56 24Z') +
    paint('d9a24a', 'M18 9 21 8 23 24 17 27 8 24ZM46 9 43 8 41 24 47 27 56 24Z') +
    paint('6f8f34', 'M12 12 6 3 15 5 19 10ZM52 12 58 3 49 5 45 10Z') +
    ember(32, 37, 7),
  'wicker-chaps':
    paint('3a2210', 'M13 4H51L57 40 52 62 35 58 32 30 29 58 12 62 7 40Z') +
    paint('8a5a24', 'M15 9H49L53 40 49 57 38 55 33 22 31 22 26 55 15 57 11 40Z') +
    weave(12, 17, 14, 36, 3, 8, 'f2c66a', 'b9812f') +
    weave(38, 17, 14, 36, 3, 8, 'f2c66a', 'b9812f') +
    paint('5a3514', 'M14 5H50V13H14ZM11 33 27 33 26 38 11 38ZM37 33 53 33 53 38 38 38Z') +
    paint('ffe6a8', 'M12 56 16 63 18 57 21 63 23 56ZM41 56 43 63 46 57 48 63 52 56ZM16 7H48V9H16Z') +
    ember(32, 9, 6),
  'wicker-boots':
    paint('3a2210', 'M12 6 39 4 38 31 58 43 62 55 50 60H9L6 47 14 33Z') +
    paint('8a5a24', 'M14 10 36 8 35 33 53 45 54 53 11 53 17 34Z') +
    weave(16, 12, 19, 24, 4, 5, 'f2c66a', 'b9812f') +
    paint('d9a24a', 'M15 38 34 36 52 46 53 52 11 52Z') +
    paint('ffe6a8', 'M9 6 16 0 19 6 24 0 27 5 33 0 35 5 42 1 40 12 11 14Z') +
    paint('5a3514', 'M13 32 36 30 36 34 13 37ZM9 53 57 53 54 59 9 59Z') +
    paint('6f8f34', 'M39 38 48 28 47 38 56 36 47 44Z') +
    ember(24, 34, 5),
  'wicker-doll':
    paint('8a5a24', 'M4 4 11 3Q18 16 32 18 46 16 53 3L60 4Q52 21 32 23 12 21 4 4Z') +
    paint('3a2210', 'M32 13 41 20 39 29 58 33 57 40 40 38 47 61 32 63 17 61 24 38 7 40 6 33 25 29 23 20Z') +
    paint('e0a94c', 'M32 16 38 21 36 28 32 31 28 28 26 21ZM27 31 37 31 44 58 32 60 20 58Z') +
    paint(
      'fff0bc',
      'M32 16 32 31 28 28 26 21ZM27 31 32 31 32 60 20 58ZM8 34 26 31 26 36 8 38ZM56 34 38 31 38 36 56 38Z',
    ) +
    paint('8a5a24', 'M26 37 38 37 39 41 25 41ZM23 49 41 49 42 52 22 52Z') +
    paint('6f8f34', 'M24 16 16 8 27 11 32 5 37 11 48 8 40 16 32 13Z') +
    paint('d8344a', 'M20 11a2.4 2.4 0 1 0 .1 0ZM44 11a2.4 2.4 0 1 0 .1 0Z') +
    ember(32, 35, 5),
  'wicker-ivy':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 15 : -8) + ' ' + (i ? 8 : -7) + ')',
          disc('3a2210', 15, 26, 36) +
            disc('b9812f', 13, 26, 36) +
            disc('f2c66a', 11.5, 25.4, 35.4) +
            disc('1d1a14', 8, 26, 36) +
            paint('8a5a24', 'M14 30 20 34 17 39 12 36ZM36 27 40 32 36 36 33 31ZM22 47 28 45 32 49 26 51Z') +
            paint('4d7a2c', 'M20 26 10 18 20 18 26 10 30 19 40 19 32 26 26 30Z') +
            paint('a4d052', 'M26 10 26 30 20 26 10 18 20 18Z'),
        ),
      )
      .join('') +
    ember(18, 14, 5) +
    ember(41, 29, 5),
  'wicker-bells':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 30 : 2) + ' ' + (i ? 6 : 0) + ')',
          paint('8a5a24', 'M15 2a7 7 0 1 0 .1 0ZM15 5a4 4 0 1 1-.1 0Z') +
            paint('6f8f34', 'M15 14 4 12 9 20 15 21 21 20 26 12Z') +
            paint('3a2210', 'M8 21H22L28 43 24 49H6L2 43Z') +
            paint('e0a94c', 'M10 24H20L25 42 22 46H8L5 42Z') +
            paint('fff0bc', 'M10 24H14L11 46H8L5 42Z') +
            paint('8a5a24', 'M6 36H24L25 40H5Z') +
            ember(15, 51, 5),
        ),
      )
      .join('') + shine,

  'herla-coat':
    paint('1c1118', 'M15 9 24 3 32 10 40 3 49 9 62 30 52 37 55 60 36 57 32 63 28 57 9 60 12 37 2 30Z') +
    paint('6b1f2c', 'M17 13 32 22 47 13 57 30 48 33 51 56 36 53 32 57 28 53 13 56 16 33 7 30Z') +
    paint('a83244', 'M17 13 32 22 31 54 28 53 13 56 16 33 7 30Z') +
    paint('d8c4a4', 'M12 14 9 8 17 10 18 3 24 9 32 5 40 9 46 3 47 10 55 8 52 14 45 22 32 26 19 22Z') +
    paint('8c7558', 'M19 22 23 14 27 21 32 13 37 21 41 14 45 22 32 26Z') +
    paint(
      'd6dbe4',
      'M20 33 29 35 29 38 20 36ZM44 33 35 35 35 38 44 36ZM19 43 29 45 29 48 19 46ZM45 43 35 45 35 48 45 46Z',
    ) +
    blood(32, 27, 5),
  'herla-breeches':
    paint('1c1118', 'M13 5H51L58 38 51 60 35 57 32 30 29 57 13 60 6 38Z') +
    paint('6b1f2c', 'M15 11H49L54 38 48 54 38 53 33 22 31 22 26 53 16 54 10 38Z') +
    paint('a83244', 'M15 11H31V22L26 53 16 54 10 38Z') +
    paint(
      'd8c4a4',
      'M8 34 28 33 27 42 24 39 21 44 17 40 13 45 10 41ZM36 33 56 34 54 41 51 45 47 40 43 44 40 39 37 42Z',
    ) +
    paint('d6dbe4', 'M14 5H50V11H14ZM18 16 22 17 20 30 16 30ZM46 16 42 17 44 30 48 30Z') +
    blood(32, 9, 6),
  'herla-spurs':
    paint('1c1118', 'M14 5 39 3 38 32 57 43 61 54 50 59H18L16 52 8 47 14 34Z') +
    paint('6b1f2c', 'M17 9 36 7 35 34 53 45 53 52H20L18 34Z') +
    paint('a83244', 'M17 9 26 8 26 52H20L18 34Z') +
    paint('d8c4a4', 'M11 5 17 1 21 5 26 1 30 4 36 0 42 5 40 14 35 11 31 16 26 12 21 17 17 12 13 15Z') +
    paint('d6dbe4', 'M3 41 10 44 16 41 17 47 11 49 13 57 6 52 0 55 3 48-2 43Z') +
    paint('d6dbe4', 'M17 40 37 37 38 41 17 45ZM18 52 58 52 54 59 18 59Z') +
    blood(27, 28, 5),
  'herla-horn':
    paint('8c7558', 'M3 6 10 3Q18 20 32 20 48 20 55 3L61 6Q52 27 32 26 12 27 3 6Z') +
    paint('1c1118', 'M5 34 16 27Q22 44 38 41 48 38 50 26L62 30Q60 54 38 58 14 60 5 34Z') +
    paint('d8c4a4', 'M9 35 15 31Q22 48 39 45 50 42 53 30L58 32Q55 50 38 54 17 55 9 35Z') +
    paint('fff4dc', 'M9 35 15 31Q22 48 39 45L38 48Q19 52 9 35Z') +
    paint('d6dbe4', 'M3 35 17 25 19 30 6 40ZM47 26 63 29 62 34 47 31ZM30 43 38 42 39 56 31 56Z') +
    paint('6b1f2c', 'M31 24 34 24 36 43 32 43Z') +
    blood(35, 49, 6),
  'herla-bridle':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 16 : -7) + ' ' + (i ? 7 : -6) + ')',
          disc('1c1118', 15, 26, 36) +
            disc('9aa4b4', 13, 26, 36) +
            disc('eef2f8', 11.6, 25, 35) +
            disc('151019', 8, 26, 36) +
            paint('6b1f2c', 'M11 33H18V39H11ZM34 33H41V39H34Z') +
            paint('a83244', 'M11 33H18V35H11ZM34 33H41V35H34Z') +
            paint('d8c4a4', 'M19 24 23 13 26 21 29 13 33 24 26 28Z'),
        ),
      )
      .join('') +
    blood(19, 19, 5) +
    blood(42, 32, 5),
  'herla-teeth':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 30 : 2) + ' ' + (i ? 5 : 0) + ')',
          paint('9aa4b4', 'M15 1a7 7 0 1 0 .1 0ZM15 4a4 4 0 1 1-.1 0Z') +
            paint('1c1118', 'M4 14H26L25 24Q22 44 15 58 8 44 5 24Z') +
            paint('d8c4a4', 'M7 23H23Q20 41 15 53 10 41 7 23Z') +
            paint('fff4dc', 'M7 23H14L15 53Q10 41 7 23Z') +
            paint('9aa4b4', 'M4 13H26V22H4Z') +
            paint('eef2f8', 'M4 13H26V15H4Z') +
            blood(15, 18, 4),
        ),
      )
      .join('') + shine,

  'watch-cuirass': coastIcon(true, 0),
  'watch-plates': coastIcon(true, 1),
  'watch-greaves': coastIcon(true, 2),
  'watch-dial': coastIcon(true, 3),
  'watch-rings': coastIcon(true, 4),
  'watch-rays': coastIcon(true, 5),
  'nacre-plate': relief(relicCrests['nacre-plate']),
  'nacre-scale': relief(relicCrests['nacre-scale']),
  'nacre-boots': relief(relicCrests['nacre-boots']),
  'nacre-shell': relief(relicCrests['nacre-shell']),
  'nacre-pearl': relief(relicCrests['nacre-pearl']),
  'nacre-tears': relief(relicCrests['nacre-tears']),
  'night-mantle': coastIcon(false, 0, true),
  'night-stride': coastIcon(false, 1, true),
  'night-boots': coastIcon(false, 2, true),
  'night-drop': coastIcon(false, 3, true),
  'night-bands': coastIcon(false, 4, true),
  'night-shards': coastIcon(false, 5, true),
  'shore-coat': coastIcon(false, 0),
  'shore-silk': coastIcon(false, 1),
  'shore-boots': coastIcon(false, 2),
  'shore-pearl': coastIcon(false, 3),
  'shore-loops': coastIcon(false, 4),
  'shore-drops': coastIcon(false, 5),
  'barrow-mail':
    paint('15242c', 'M14 8 25 4 32 9 39 4 50 8 63 24 53 35 54 58 32 63 10 58 11 35 1 24Z') +
    paint('3f6b63', 'M16 11 25 8 32 14 39 8 48 11 58 24 49 30 50 55 32 59 14 55 15 30 6 24Z') +
    paint('74a893', 'M16 11 25 8 32 14 32 59 14 55 15 30 6 24Z') +
    paint('c08a4a', 'M5 23 16 10 23 11 18 29 11 33ZM59 23 48 10 41 11 46 29 53 33Z') +
    paint('f0c07a', 'M5 23 16 10 19 10 10 27ZM59 23 48 10 45 10 54 27Z') +
    paint('15242c', 'M17 36 47 36 47 38 17 38ZM16 45 48 45 48 47 16 47ZM16 53 48 53 48 54 16 54Z') +
    paint('c08a4a', 'M22 18Q32 34 42 18L46 22Q32 42 18 22Z') +
    mound(32, 30, 7),
  'barrow-skirt':
    paint('15242c', 'M10 4H54L60 44 53 61 43 52 36 62 32 54 28 62 21 52 11 61 4 44Z') +
    paint('3f6b63', 'M13 14H51L55 43 51 53 43 45 36 55 32 46 28 55 21 45 13 53 9 43Z') +
    paint('74a893', 'M13 14 22 14 21 45 13 53 9 43ZM31 14 24 14 28 55 32 46Z') +
    paint('c08a4a', 'M10 5H54V14H10ZM11 28 53 28 54 32 10 32Z') +
    paint('f0c07a', 'M10 5H54V7.5H10ZM11 28 53 28 53 29.5 11 29.5Z') +
    paint('15242c', 'M22 15 24 15 23 45 21 45ZM40 15 42 15 43 45 41 45Z') +
    mound(32, 10, 6),
  'barrow-treads':
    paint('15242c', 'M12 4 41 2 40 30 60 41 63 57 51 62H7L4 46 13 33Z') +
    paint('5f6a72', 'M15 9 37 7 36 32 55 44 57 53 11 54 18 34Z') +
    paint('9aa6ac', 'M15 9 26 8 25 32 20 53 11 54 18 34Z') +
    paint('c08a4a', 'M11 4 42 2 41 12 12 14ZM15 30 38 28 40 34 15 37Z') +
    paint('f0c07a', 'M11 4 42 2 42 5 11 7Z') +
    paint('3f6b63', 'M8 52 24 46 40 48 58 50 60 58 8 59Z') +
    paint('74a893', 'M8 52 24 46 30 47 22 58 8 59Z') +
    mound(27, 21, 6),
  'barrow-torc':
    paint(
      '5a3a18',
      'M32 3Q60 6 60 32 58 56 40 61L36 52Q50 47 50 32 48 14 32 13 16 14 14 32 14 47 28 52L24 61Q6 56 4 32 4 6 32 3Z',
    ) +
    paint(
      'c08a4a',
      'M32 5Q57 8 58 32 56 53 41 58L39 53Q52 48 52 32 50 12 32 11 14 12 12 32 12 48 25 53L23 58Q8 53 6 32 7 8 32 5Z',
    ) +
    paint('f7cf8c', 'M32 5Q12 6 7 25L11 26Q15 12 32 11ZM51 14 56 22 52 24 48 17ZM55 36 53 45 49 43 51 36Z') +
    paint(
      '5a3a18',
      'M18 8 23 14 21 15 16 10ZM46 8 41 14 43 15 48 10ZM7 24 13 25 12 28 6 27ZM57 24 51 25 52 28 58 27ZM8 42 14 40 15 43 10 46ZM56 42 50 40 49 43 54 46Z',
    ) +
    mound(27, 56, 6) +
    mound(38, 56, 6) +
    paint('dbe9ff', 'M32 22 35 30 42 32 35 35 32 43 29 35 22 32 29 30Z'),
  'barrow-oaths':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 15 : -8) + ' ' + (i ? 7 : -7) + ')',
          disc('3a2512', 16, 26, 36) +
            disc('c08a4a', 14, 26, 36) +
            disc('f7cf8c', 12.4, 25, 35) +
            disc('12181f', 8, 26, 36) +
            paint(
              '5a3a18',
              'M12 34 17 35 17 38 12 38ZM35 35 40 34 40 38 35 38ZM20 47 23 43 25 45 22 49ZM32 47 29 43 27 45 30 49Z',
            ) +
            paint('3f6b63', 'M17 15H35L38 22 32 28H20L14 22Z') +
            paint('74a893', 'M17 15H26V28H20L14 22Z'),
        ),
      )
      .join('') +
    mound(18, 14, 5) +
    mound(41, 28, 5),
  'barrow-coins':
    [0, 1]
      .map((i) =>
        group(
          'translate(' + (i ? 30 : 2) + ' ' + (i ? 7 : 0) + ')',
          paint('c08a4a', 'M15 1a7 7 0 1 0 .1 0ZM15 4a4 4 0 1 1-.1 0Z') +
            paint('5a3a18', 'M13 13H17V24H13Z') +
            disc('3a2512', 15, 15, 37) +
            disc('c08a4a', 13.4, 15, 37) +
            disc('f0c07a', 11.4, 14.4, 36.4) +
            disc('9a6a34', 9.6, 15, 37) +
            paint('f7cf8c', 'M4 37Q15 26 26 37 15 48 4 37Z') +
            mound(15, 37, 5),
        ),
      )
      .join('') + shine,
}

// The sealed shelf: five weapons, five powers and five passives that are won by deeds.
const sealedArt = {
  flame:
    paint('4a1206', 'M34 30Q40 12 60 4 50 16 61 20 52 24 63 32 52 34 62 46 48 44 52 58 40 48 34 42Z') +
    paint('ff5a1a', 'M34 31Q42 17 56 10 47 20 57 23 48 28 58 33 48 36 55 43 45 42 47 52 39 45 34 41Z') +
    paint('ffc24a', 'M35 33Q42 25 50 20 43 27 50 29 43 33 50 36 43 38 46 43 38 41 35 39Z') +
    paint('fff6c8', 'M35 34 43 30 39 35 43 38 36 38Z') +
    paint('1d2430', 'M2 30 12 24 30 22 41 15 38 26 41 31 30 34 40 38 38 46 28 44 12 44 2 42Z') +
    paint('4c5a6e', 'M2 30 12 24 30 22 41 15 36 24 38 29 26 32 12 31 2 35Z') +
    paint('8fa1b5', 'M12 24 30 22 41 15 35 23 24 26 12 27Z') +
    paint('1d2430', 'M22 23 19 12 28 21ZM30 21 31 10 36 18Z') +
    paint('f4efe0', 'M33 31 35 36 36 31ZM37 31 39 35 40 31ZM33 39 35 35 36 40Z') +
    disc('ff7a2a', 2.6, 29, 27) +
    disc('fff2b8', 1.2, 29, 26.6) +
    paint('b5792e', 'M4 34H22V41H4ZM8 44 16 44 13 58 5 58Z') +
    paint('f0c06a', 'M4 34H22V36H4ZM9 45 12 45 9 57 6 57Z') +
    shine,
  nailer:
    paint('2c1b12', 'M3 22 36 20 40 25 40 38 34 42 24 42 20 60 8 60 12 41 3 40Z') +
    paint('7d4a2a', 'M4 23 35 21 38 25 38 31 4 33Z') +
    paint('b87645', 'M4 23 35 21 36 24 4 27Z') +
    paint('5b3420', 'M4 34 38 32 38 37 33 41 4 39ZM13 42 22 42 18 58 10 58Z') +
    paint('39434f', 'M8 21H13V42H8ZM27 20H32V42H27Z') +
    paint('8d9aa8', 'M8 21H10V42H8ZM27 20H29V42H27Z') +
    paint('ffd27a', 'M18 25H21V28H24V31H21V38H18V31H15V28H18Z') +
    paint('5f6b78', 'M38 25H48V28H38ZM38 34H48V37H38Z') +
    paint('c9d3dc', 'M36 29 58 28 63 31 58 34 36 33Z') +
    paint('ffffff', 'M36 29 58 28 63 31 36 30.5Z') +
    disc('39434f', 9, 34, 48) +
    disc('8d9aa8', 6.6, 34, 47.6) +
    disc('2a323c', 3, 34, 47.6) +
    paint('e8eef3', 'M46 8 60 12 46 15ZM42 6H46V17H42ZM48 48 62 52 48 55ZM44 46H48V57H44Z') +
    paint('8d9aa8', 'M46 11.5 60 12 46 15ZM48 51.5 62 52 48 55Z'),
  mortar:
    paint('1c2a10', 'M8 50 34 18 54 36 28 62 10 60Z') +
    paint('8a5a26', 'M9 50 34 20 51 36 27 60 11 58Z') +
    paint('d69a4a', 'M9 50 34 20 40 25 14 55Z') +
    paint('ffdf9a', 'M12 49 34 23 36 25 14 52Z') +
    paint('5a3818', 'M18 38 38 55 34 58 15 42ZM26 29 46 45 43 48 23 33Z') +
    paint('3a4a22', 'M32 14 58 36 52 42 27 20Z') +
    paint('a8e04a', 'M34 18 54 35 51 38 31 21Z') +
    paint('5e8f22', 'M50 1Q62 2 62 14 60 24 50 24 39 22 39 12 41 1 50 1Z') +
    paint('b8f05a', 'M49 3Q58 4 59 12 52 7 42 12 43 4 49 3Z') +
    paint('182208', 'M45 13A3 3 0 1 0 46 13ZM55 13A3 3 0 1 0 56 13ZM46 19 55 19 53 22H48Z') +
    paint('efffc0', 'M20 6 23 12 20 16 17 12ZM10 22 12 26 10 29 8 26ZM30 4 32 7 30 9 28 7Z'),
  lantern:
    disc('0c2c40', 27, 32, 35) +
    disc('145a78', 21, 32, 36) +
    paint('2b2118', 'M20 12H44L50 21H14ZM14 53H50L46 61H18ZM27 8A5 5 0 1 1 37 8L35 12H29Z') +
    paint('b98440', 'M20 12H44L46 15H18ZM15 53H49L48 56H16ZM29 8A3 3 0 1 1 35 8L34 11H30Z') +
    paint('8ff0ff', 'M32 22Q45 31 43 43 40 52 32 52 24 52 21 43 19 34 27 29 27 35 30 35 34 30 32 22Z') +
    paint('eaffff', 'M32 30Q40 37 39 44 37 50 32 50 27 50 26 44 25 39 30 38 33 36 32 30Z') +
    paint('0c2c40', 'M28 40 31 42 30 46 27 44ZM37 40 34 42 35 46 38 44ZM31 47H34L33 50H32Z') +
    paint('2b2118', 'M15 21H19V53H15ZM45 21H49V53H45Z') +
    paint('d8a45a', 'M15 21H16.5V53H15ZM45 21H46.5V53H45Z') +
    paint('8ff0ff', 'M6 22Q12 22 10 30 6 34 4 28ZM58 38Q62 42 58 48 53 46 55 40Z') +
    shine,
  censer:
    paint('3a2a16', 'M4 4 8 1 24 16 20 20Z') +
    paint('b5792e', 'M4 3 6 1 22 17 20 19Z') +
    paint(
      '8a94a0',
      'M21 15A4 4 0 1 0 28 20 4 4 0 0 0 21 15ZM23 17A2 2 0 1 1 26 19 2 2 0 0 1 23 17ZM27 20A4 4 0 1 0 34 25 4 4 0 0 0 27 20ZM29 22A2 2 0 1 1 32 24 2 2 0 0 1 29 22Z',
    ) +
    disc('4a1a08', 18, 42, 42) +
    disc('ff6a1c', 14, 42, 42) +
    disc('ffd06a', 8, 41, 41) +
    paint('8a6126', 'M42 23A19 19 0 1 0 43 23ZM42 27A15 15 0 1 1 41 27Z') +
    paint('e2b565', 'M42 23A19 19 0 0 0 23 42H26A16 16 0 0 1 42 26Z') +
    paint('8a6126', 'M24 40H60V44H24ZM40 24H44V60H40Z') +
    paint('e2b565', 'M24 40H60V41.5H24ZM40 24H41.5V60H40ZM36 24 42 16 48 24 42 27Z') +
    paint('f2ead2', 'M58 36 63 42 58 48ZM36 58 42 63 48 58ZM27 27 24 21 31 24ZM57 27 61 22 54 24Z') +
    paint('ffb24a', 'M10 40Q16 34 12 26 22 32 18 44 14 50 8 46ZM16 58Q22 56 20 50 26 56 22 62Z'),
  'magnet-pill':
    disc('12393b',29) +
    paint('63f4dd','M5 33L15 25 21 31 12 38ZM14 48L20 41 26 47 20 55ZM6 19L10 12 16 19 10 24Z') +
    paint('d99d5a','M22 30L36 12C47 1 63 17 54 28L38 48C29 59 11 43 22 30Z') +
    paint('ab222c','M30 23L38 14C47 6 59 18 51 27L45 35Z') +
    paint('45e4ff','M28 26L42 37 36 45Q28 52 22 42L24 35Z') +
    paint('fff5cc','M35 21Q41 9 49 14L41 16Z'),
  'blade-rush':
    disc('47251d',29) +
    paint('ffab49','M5 28Q24 4 57 9Q29 11 5 28M6 38Q21 20 50 14Q23 24 6 38M27 58Q48 45 58 22Q54 50 27 58') +
    paint('e2f5ff','M18 38Q42 29 57 5Q52 29 25 45Z') +
    paint('ff6048','M6 53L20 39 25 44 12 59Z') + paint('ffd680','M13 35L17 32 32 47 29 51Z'),
  'rapid-fire':
    disc('4d3021',28) +
    paint('ffd489','M5 43L20 18 29 24 13 48ZM22 45L33 13 43 17 31 49ZM40 48L44 24 55 26 51 52Z') +
    paint('b46931','M10 44L25 20 29 24 13 48ZM27 46L38 15 43 17 31 49ZM46 49L50 25 55 26 51 52Z') +
    paint('fff0ba','M4 44L14 50 12 54 2 48ZM20 46L32 51 30 55 18 50ZM39 49L52 52 51 56 38 53Z'),
  heartseed:
    disc('13342e',29) +
    paint('63d78f','M27 58Q1 50 5 20Q16 23 14 35Q13 43 27 58M37 58Q63 50 59 20Q48 23 50 35Q51 43 37 58') +
    paint('ffe7bc','M32 17C15 -2 0 26 32 50C64 26 49 -2 32 17Z') +
    paint('d31f4c','M32 22C15 3 10 27 32 44C54 27 49 3 32 22Z') +
    paint('fff1e0','M30 22H34V28H40V32H34V38H30V32H24V28H30Z'),
  lock: disc('183036',28) +
    paint('cfb47c','M16 29V21A16 16 0 0 1 48 21V29H42V21A10 10 0 0 0 22 21V29Z') +
    paint('957344','M11 26H53V51L32 60 11 51Z') + paint('eac58b','M11 26H53V45L32 53 11 45Z') +
    paint('2b2829','M29 40A5 5 0 1 1 35 40L37 48H27Z'),
  runeshell:
    disc('142938',29) +
    paint('287698','M32 2 57 16V45L32 62 7 45V16Z') +
    paint('7addff','M32 2 57 16 32 29 7 16Z') +
    paint('154365','M32 22 49 17V40L32 54 15 40V17Z') +
    paint('c6ffff','M30 14H34V27L42 20V26L34 33V43L30 47V35L22 28V22L30 29ZM10 18H13V42L31 57 10 45ZM51 19 54 18V45L33 57 51 42Z'),
  galeheart:
    disc('422231',28) +
    paint('e56122','M9 35Q2 24 11 15Q29 0 46 12Q58 21 51 34Q48 17 35 19Q20 21 29 33Q31 34 31 44Q15 51 7 45Q23 45 21 40Q19 37 9 35Z') +
    paint('ffc04f','M3 25Q15 11 25 15Q6 24 20 33Q10 32 3 25ZM30 52Q57 46 49 31Q59 34 61 24Q65 44 43 54L50 57Q42 63 18 55Z') +
    paint('fff0b0','M32 19 36 28 45 31 35 35 32 46 29 36 20 32 29 28Z'),
  wildspark:
    disc('473620',27) +
    paint('d57926','M16 12H48V55H16ZM25 6H39V10H25Z') +
    paint('362229','M20 16H44V51H20Z') +
    paint('ffcf43','M21 45H43V50H21ZM21 38H43V43H21ZM38 11 13 32H29L24 45 51 21H34Z') +
    paint('fff6b8','M36 15 22 28 30 26 28 32 43 22H32ZM6 10 15 17 8 15ZM50 46 59 54 53 53ZM51 14 56 6 57 12Z'),
  crossbrand:
    disc('321e51',28) +
    paint('885bc9','M32 3 60 32 32 61 4 32ZM32 9 10 32 32 55 54 32Z') +
    paint('c774ff','M8 8 31 24 55 9 40 33 55 56 31 41 8 56 24 32Z') +
    paint('551786','M20 19 32 29 44 19 36 32 44 45 32 35 20 45 28 32Z') +
    paint('fff3ff','M32 21 38 32 32 43 26 32Z'),
  edgewatch:
    disc('3c2319',27) +
    paint('cf763c','M1 22Q29 10 63 4L55 15 62 13 51 23Q44 45 29 45L15 58 16 44 5 49 13 35Z') +
    paint('27191d','M7 25Q32 24 52 16Q40 43 26 41L18 45 20 38Z') +
    disc('ffc65d',10,32,28) + disc('211e23',6,32,28) + disc('fff3bc',2.4,35,25) +
    paint('f6bd74','M4 23 53 7 44 17 23 25Z'),
  sunwheel:
    disc('101c29',30) + disc('90430d',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#ffcb61" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M16 3 19 9 26 6 24 13 30 16 24 19 26 26 19 23 16 29 13 23 6 26 8 19 2 16 8 13 6 6 13 9Z M11 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/></g>' + shine,
  bonefan:
    disc('101c29',30) + disc('745541',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#ede1cb" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M15 27 13 8 16 2 19 8 17 27ZM11 26 4 14 3 8 8 11 13 23M21 26 28 14 29 8 24 11 19 23"/></g>' + shine,
  frostchain:
    disc('101c29',30) + disc('155da0',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#8eeaff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 28 20 12M11 5 29 3 27 21 21 12ZM9 13l10 10M5 18l9 9M6 22l1-8M10 26l8-1"/></g>' + shine,
  scarab:
    disc('101c29',30) + disc('155e45',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#75e7a5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M16 28C3 23 7 9 16 9S29 23 16 28ZM16 10v17M11 10 9 4l7 3 7-3-2 6M8 16 3 13v-3M8 21l-5 3v3M24 16l5-3v-3M24 21l5 3v3"/></g>' + shine,
  prismray:
    disc('101c29',30) + disc('501d83',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#d197ff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 16 12 4 22 16 12 28ZM3 16h26M12 5 9 16l3 11M22 13l7-6M22 19l7 6"/></g>' + shine,
  bramble:
    disc('101c29',30) + disc('3c691a',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#b7dc71" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 27Q4 14 27 5M14 13 8 5l1 12M22 9l8 3-13 2M8 22l10-1-12 5M23 27q1-6-4-10l9 2"/></g>' + shine,
  geyser:
    disc('101c29',30) + disc('1d6581',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#b9f4f1" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 27 12 23q0-12-9-15l8 2 5-7 4 8 9-3q-10 8-9 15l9 4ZM16 16v8M4 15l2 3M26 16l-2 3"/></g>' + shine,
  sundial:
    disc('101c29',30) + disc('c26318',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#fff0a1" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 25q12-9 24 0-12 9-24 0ZM16 24 20 4l-9 9M5 11l4 4M23 15l5-6M16 3v2"/></g>' + shine,
  mire:
    disc('101c29',30) + disc('556421',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#9fbf44" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M2 23q7-4 14 0t14 0M6 28q5-2 10 0t10 0M5 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M16 8a5 5 0 1 0 10 0 5 5 0 1 0-10 0M23 18h1"/></g>' + shine,
  avalanche:
    disc('101c29',30) + disc('3e5793',27) + disc('182335',23) +
    '<g transform="translate(4 4) scale(1.75)" fill="none" stroke="#bbdeff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M2 21 10 5 17 14 21 9 30 24M5 15l6-3 3 3M8 24l5-6 7 3 1 6-7 3ZM24 23l3-1 3 4-4 3Z"/></g>' + shine,
  ravens:
    disc('1a2440', 28) +
    disc('31466f', 24, 34, 28) +
    disc('dfe8ff', 11, 44, 18) +
    paint('b7c6ec', 'M44 7A11 11 0 0 0 33 18 13 13 0 0 1 46 9Z') +
    paint('0b0e18', 'M2 18Q18 16 28 28 34 20 46 20L54 24 46 26Q44 36 34 40L30 54 26 44 18 52 20 40Q8 34 2 18Z') +
    paint('39466a', 'M2 18Q18 16 28 28 22 28 20 34 10 28 2 18Z') +
    paint('5c6d9c', 'M6 20Q18 20 26 29 16 28 12 25ZM34 24Q40 21 46 21 40 25 36 29Z') +
    paint('ff5a4a', 'M43 22.5A1.5 1.5 0 1 0 44 22.5Z') +
    paint('f0c26a', 'M46 21 55 24 46 25Z') +
    paint('0b0e18', 'M34 50Q42 46 48 52 54 46 62 48 56 52 53 58L48 62 44 57Q38 56 34 50Z') +
    paint('39466a', 'M34 50Q42 46 48 52 44 53 42 54 38 53 34 50Z'),
  hands:
    paint('1a140e', 'M2 48Q32 36 62 48L60 61H4Z') +
    paint('5a4632', 'M2 48Q32 36 62 48L56 52Q32 42 8 52Z') +
    paint(
      '3c4a30',
      'M22 52 19 31 11 20 14 17 22 25 21 9 25 8 28 23 31 5 35 6 34 24 41 11 45 13 40 28 47 25 49 28 40 38 39 53Z',
    ) +
    paint('8fa878', 'M22 52 19 31 11 20 14 17 23 28 21 9 25 8 28 25 28 52Z') +
    paint('c9deb0', 'M20 30 12 19 14 17 24 29ZM22 9 25 8 27 24 25 24ZM31 6 33 6 32 24 30 24Z') +
    paint('1a140e', 'M11 20 9 16 14 17ZM21 9 22 4 25 8ZM31 5 34 1 35 6ZM41 11 45 8 45 13ZM47 25 52 24 49 28Z') +
    paint(
      '3c4a30',
      'M50 53 49 41 45 35 47 33 52 38 53 30 56 31 56 38 60 35 62 37 57 45 57 53ZM6 53 5 43 2 39 4 37 8 41 9 34 12 35 12 42 14 53Z',
    ) +
    paint('8fa878', 'M50 53 49 41 45 35 47 33 53 41 53 53ZM6 53 5 43 2 39 4 37 9 44 9 53Z') +
    paint('b2f05a', 'M30 57 33 53 36 57 33 60ZM16 57 18 54 20 57 18 59ZM46 57 48 54 50 57 48 59Z'),
  totem:
    paint('33210f', 'M29 34H35V63H29Z') +
    paint('8a5f34', 'M29 34H31V63H29Z') +
    pair(paint('6d5a34', 'M20 14Q8 12 6 1 14 8 24 9Z') + paint('d9c48e', 'M20 13Q10 10 6 1 14 6 24 9Z')) +
    paint('7d7250', 'M32 5Q50 6 49 21 48 28 43 30V37H21V30Q16 28 15 21 14 6 32 5Z') +
    paint('efe6c4', 'M32 5Q50 6 49 21 46 12 32 12 18 12 15 21 14 6 32 5Z') +
    paint('cfc296', 'M32 12Q46 12 48 22 46 28 42 29V34H22V29Q17 27 16 22 18 12 32 12Z') +
    paint('182208', 'M20 20 29 22 28 28 21 27ZM44 20 35 22 36 28 43 27ZM32 27 34 31H30Z') +
    paint('a8f04a', 'M22 22 27 23 26 26 23 26ZM42 22 37 23 38 26 41 26Z') +
    paint('5a5136', 'M25 33H27V38H25ZM30 33H31.5V38H30ZM33.5 33H35V38H33.5ZM38 33H40V38H38Z') +
    paint('b8ab7c', 'M12 44H52V49H12Z') +
    paint('efe6c4', 'M12 44H52V46H12ZM9 42 14 42 14 51 9 51ZM50 42 55 42 55 51 50 51Z') +
    paint('8a2a20', 'M20 49H23L22 59ZM42 49H45L43 57Z') +
    paint('a8f04a', 'M56 18 60 24 57 29 53 24ZM60 34 62 37 60 40 58 37ZM5 26 8 30 5 34 2 30Z'),
  hexes:
    disc('1c0806', 30) +
    disc('ff6a1c', 27) +
    disc('3a0f08', 24.5) +
    paint('ff6a1c', 'M32 6 47.3 53 7.3 24H56.7L16.7 53Z') +
    paint(
      '3a0f08',
      'M32 15 37.5 28H26.5ZM41 31 51 28 42.6 36ZM36 42 42 47 32 41 22 47 28 42 32 39ZM23 31 13 28 21.4 36ZM32 25 39 30 36.5 38H27.5L25 30Z',
    ) +
    paint(
      'ffd27a',
      'M32 6 34 12 30 12ZM56.7 24 51 27 50 24ZM47.3 53 43 49 46 47ZM16.7 53 18 47 21 49ZM7.3 24 14 24 13 27Z',
    ) +
    paint('fff3c4', 'M32 27Q38 32 36 37 34 40 32 40 29 40 28 37 27 34 30 32 31 34 32 33 33 30 32 27Z') +
    paint(
      'ffb24a',
      'M32 1 34 4 32 6 30 4ZM60 20 63 23 61 26 58 24ZM51 58 54 60 51 63 48 60ZM13 58 16 60 13 63 10 60ZM4 20 6 24 3 26 1 23Z',
    ),
  bell:
    pair(paint('1d5f8a', 'M9 8Q-1 26 8 46L4 48Q-6 26 5 6Z') + paint('7fd4ff', 'M16 13Q9 26 14 40L11 41Q5 26 13 11Z')) +
    paint('2a2114', 'M27 6A6 6 0 1 1 37 6L36 11Q47 14 47 32 48 42 54 47V52H10V47Q16 42 17 32 17 14 28 11Z') +
    paint('8a6a34', 'M32 12Q45 13 45 32 46 43 52 48H12Q18 43 19 32 19 13 32 12Z') +
    paint('d8b46a', 'M30 12Q21 14 21 32 20 43 14 48H24Q28 40 27 28 27 16 32 12Z') +
    paint('3f8a78', 'M34 13Q44 17 44 32 43 36 39 33 36 28 38 22ZM18 42 26 44 24 48H13ZM42 41 47 43 51 48H44Z') +
    paint('8fe0c4', 'M37 16 41 24 40 30 38 24ZM20 43 24 44 22 47Z') +
    paint('5b4322', 'M10 47H54V52H10Z') +
    paint('f2d79a', 'M10 47H54V48.5H10ZM29 6A4 4 0 0 1 33 2L32 4 30 7Z') +
    disc('155a80', 7, 32, 56) +
    disc('6fd0ff', 5.4, 32, 55.4) +
    paint('eafaff', 'M28 55Q29 51 33 51L30 54Z') +
    paint('2f6e48', 'M12 52H15L14 61ZM50 52H53L51 63ZM19 52H21L20 57Z'),
  cornered:
    paint('3a0a0a', 'M3 5 15 14 32 9 49 14 61 5 58 28 61 38 48 56 32 63 16 56 3 38 6 28Z') +
    paint('8a2a1e', 'M5 8 16 17 32 12 48 17 59 8 56 28 58 37 47 53 32 60 17 53 6 37 8 28Z') +
    paint('d8593a', 'M5 8 16 17 32 12 22 24 12 24 8 28ZM59 8 48 17 32 12 42 24 52 24 56 28Z') +
    paint('ffc06a', 'M13 25 28 31 26 36 17 33ZM51 25 36 31 38 36 47 33Z') +
    paint('2a0604', 'M20 28 26 31 24 34 21 32ZM44 28 38 31 40 34 43 32ZM27 38H37L32 43Z') +
    paint('2a0604', 'M14 43Q32 40 50 43 46 54 32 57 18 54 14 43Z') +
    paint(
      'fff4dc',
      'M16 43 21 43 19 52ZM24 42 29 42 26.5 48ZM35 42 40 42 37.5 48ZM43 43 48 43 45 52ZM23 54 26 49 29 56ZM35 56 38 49 41 54Z',
    ) +
    paint('ff5a4a', 'M29 49 32 47 35 49 34 56H30Z'),
  splinters:
    disc('3a1a16', 11) +
    radial(
      6,
      paint('6d6242', 'M28 26 30 7 33 1 36 24Z') +
        paint('fff6d8', 'M29 25 31 8 33 1 33 24Z') +
        paint('cabd92', 'M33 1 36 24 33 24Z'),
    ) +
    radial(
      6,
      group('rotate(30 32 32)', paint('a4976c', 'M30.5 24 32 12 34 24Z') + paint('fff6d8', 'M30.5 24 32 12 32 24Z')),
    ) +
    gem(32, 32, 10, '7a1410', 'e2392f', 'ffb8a0') +
    paint('e2392f', 'M10 12 13 14 11 17 8 15ZM55 45 58 47 56 50 53 48ZM50 9 52 11 50 13 48 11Z'),
  hourglass:
    paint('150f1e', 'M10 3H54V12Q53 24 40 32 53 40 54 52V61H10V52Q11 40 24 32 11 24 10 12Z') +
    paint('5a3f8a', 'M15 11H49Q48 23 35 31V33Q48 41 49 53H15Q16 41 29 33V31Q16 23 15 11Z') +
    paint('b592f0', 'M15 11H22Q22 22 31 30V33Q22 41 22 53H15Q16 41 29 33V31Q16 23 15 11Z') +
    paint('150f1e', 'M19 18H45Q41 26 32 30 23 26 19 18ZM31 30H33V44H31ZM17 53Q22 44 32 42 42 44 47 53Z') +
    paint('d8c4ff', 'M20 18H44L43 20H21ZM24 48Q28 44 32 43 29 47 27 51Z') +
    paint('8a5a26', 'M8 2H56V9H8ZM8 55H56V62H8Z') +
    paint('f0c06a', 'M8 2H56V4.5H8ZM8 55H56V57.5H8Z') +
    paint('6b4420', 'M10 9H13V55H10ZM51 9H54V55H51Z') +
    paint('eadcff', 'M4 28 6 32 4 36 2 32ZM60 24 62 28 60 32 58 28Z') +
    gem(32, 5.5, 3, '5a3f8a', 'b592f0', 'ffffff'),
  tooth:
    paint(
      '5a2f08',
      'M14 8Q24 4 32 9 40 4 50 8 62 16 56 34 52 44 50 56 46 64 41 59L35 42H29L23 59Q18 64 14 56 12 44 8 34 2 16 14 8Z',
    ) +
    paint(
      'e8a02a',
      'M16 10Q25 7 32 12 39 7 48 10 58 17 53 33 49 43 47 55 45 59 43 56L37 39H27L21 56Q19 59 17 55 15 43 11 33 6 17 16 10Z',
    ) +
    paint('ffd76a', 'M16 10Q25 7 32 12 24 13 20 20 16 30 20 44L18 54Q15 43 11 33 6 17 16 10Z') +
    paint('fff6c8', 'M16 13Q20 11 24 12 16 16 15 26 10 19 16 13Z') +
    paint('b56a14', 'M48 14Q56 20 51 32 47 42 45 53L40 40Q48 30 48 14ZM26 18Q32 23 38 18 34 28 26 18Z') +
    paint(
      'ffffff',
      'M48 2 50 8 56 10 50 12 48 18 46 12 40 10 46 8ZM6 44 7.5 48 11 49.5 7.5 51 6 55 4.5 51 1 49.5 4.5 48Z',
    ),
  momentum:
    disc('0f3a33', 29) +
    disc('1c6a58', 26) +
    paint('6fe0b8', 'M2 22H20V25H2ZM0 32H15V35H0ZM5 42H18V45H5Z') +
    paint('0a2620', 'M18 62Q30 50 28 40 24 30 34 22 44 16 62 14V62Z') +
    paint('d9b06a', 'M22 62Q34 50 32 40 29 31 37 25 46 19 62 17V28Q48 28 44 33 41 38 46 46 50 54 48 62Z') +
    paint('fff0c4', 'M22 62Q34 50 32 40 29 31 37 25 46 19 62 17V19Q46 22 39 28 34 33 37 41 38 51 28 62Z') +
    paint('7a5426', 'M40 35 43 34 42 37ZM43 44 46 43 46 46ZM40 54 44 52 44 56Z') +
    paint('ffffff', 'M34 6 50 10 44 14 47 20 41 17 37 23 38 15Z') +
    paint('b8ffe4', 'M34 6 50 10 40 11Z') +
    shine,
}
const art: Record<string, string> = {
  'forked-sky':
    paint('264b9c', 'M30 3 55 15 61 39 36 61 10 54 3 28Z') +
    paint('63dafa', 'M33 5 15 25 25 30 3 50 34 31 26 24 48 10Z') +
    paint('ffb23b', 'M48 13 27 35 38 39 21 62 56 34 45 30 58 16Z') +
    paint('fff9dd', 'M33 5 20 24 30 29 10 45 35 28 27 24 42 9ZM46 17 31 34 42 38 25 58 52 35 41 31 54 17Z') +
    shine,
  ...kitArt,
  ...returnArt,
  ...afterArt,
  ...stationGifts,
  ...crewArt,
  ...wearArt,

  ...systemArt,
  ...sealedArt,
  ...ammoArt,
  ...deckArt,
  ...campArt,
  ...heroArt,
  ...modArt,
  ...passiveArt,
  ...powerArt,
  ...rangedArt,
  ...weaponArt,
  ...stockArt,
  broth:
    paint('2b1712', 'M7 30 57 30 54 45 44 57 20 57 10 45Z') +
    paint('8a4a2a', 'M9 32 55 32 52 44 43 54 21 54 12 44Z') +
    paint('b8693a', 'M9 32 26 32 24 53 21 54 12 44Z') +
    paint('2b1712', 'M4 27 13 21 51 21 60 27 51 34 13 34Z') +
    paint('e8a94e', 'M9 27 15 23 49 23 55 27 49 31 15 31Z') +
    paint('ffe0a0', 'M15 26 22 24 30 25 24 28ZM38 28 45 26 48 28 42 30Z') +
    paint('fbf3df', 'M31 22 48 8 52 8 53 11 57 12 57 16 53 17 38 28 32 27Z') +
    paint('d6c8a8', 'M32 27 38 28 53 17 51 15 35 25Z') +
    '<path d="M18 17c-4-4 4-6 0-11M27 16c-4-4 4-6 0-11" fill="none" stroke="#dff3ee" stroke-width="3" stroke-linecap="round" opacity=".75"/>',
  edge:
    paint('1d2a31', 'M4 44 16 33 60 33 60 49 48 60 4 60Z') +
    paint('8d99a0', 'M6 45 17 35 58 35 47 45Z') +
    paint('5b6a73', 'M6 47 47 47 47 58 6 58Z') +
    paint('3d4b55', 'M49 46 58 37 58 48 49 57Z') +
    paint('cfdbe0', 'M12 43 18 37 34 37 27 43Z') +
    paint('0f2027', 'M2 30 52 3 62 5 60 13 14 37Z') +
    paint('dff6ff', 'M6 30 52 6 59 7 14 34Z') +
    paint('86c9dc', 'M14 34 59 7 58 11 15 36Z') +
    paint('ffe39a', 'M36 24 39 30 45 31 40 35 42 41 36 38 30 41 32 35 27 31 33 30Z'),
  loads: [0, 1, 2]
    .map(
      (i) =>
        '<g transform="translate(' +
        (5 + i * 18) +
        ' ' +
        (i === 1 ? 2 : 8) +
        ')">' +
        paint('2a1a0c', 'M0 24 3 11 9 3 15 11 18 24 18 50 0 50Z') +
        paint('d07a35', 'M3 22 5 12 9 6 13 12 15 22Z') +
        paint('ffbf80', 'M5 21 6 13 9 8 9 21Z') +
        paint('e8b84f', 'M2 24 16 24 16 43 2 43Z') +
        paint('fff0b0', 'M4 24 8 24 8 43 4 43Z') +
        paint('a2761f', 'M2 45 16 45 16 49 2 49Z') +
        '</g>',
    )
    .join(''),
  signs:
    paint('2a170c', 'M28 6 36 6 37 61 27 61Z') +
    paint('8a5a33', 'M30 8 34 8 35 59 29 59Z') +
    paint('2a170c', 'M7 12 46 9 58 18 47 28 8 28Z') +
    paint('c98f51', 'M10 14 45 12 54 18 46 25 10 25Z') +
    paint('f3cd8e', 'M10 14 45 12 47 14 10 17Z') +
    paint('2a170c', 'M57 32 20 31 7 40 19 49 56 48Z') +
    paint('a8713d', 'M54 35 21 34 11 40 20 46 54 45Z') +
    paint('dca968', 'M54 35 21 34 18 36 54 38Z') +
    paint(
      '4b2b14',
      'M18 18 24 18 24 22 18 22ZM28 17 34 17 34 22 28 22ZM30 38 36 38 36 43 30 43ZM40 38 46 38 46 43 40 43Z',
    ),
  clover:
    '<path d="M33 34c2 10-1 19-9 27" fill="none" stroke="#123d28" stroke-width="7" stroke-linecap="round"/><path d="M33 34c2 10-1 19-9 27" fill="none" stroke="#57b96c" stroke-width="3" stroke-linecap="round"/>' +
    [0, 90, 180, 270]
      .map(
        (a) =>
          '<g transform="rotate(' +
          (a + 45) +
          ' 33 28)">' +
          paint('0f3a25', 'M33 28 20 17 20 6 28 1 33 5 38 1 46 6 46 17Z') +
          paint('3aa65c', 'M33 25 23 16 23 8 28 4 33 8 38 4 43 8 43 16Z') +
          paint('8fe59a', 'M33 25 23 16 23 8 28 4 31 7 28 14Z') +
          '</g>',
      )
      .join(''),
  grease:
    paint('1b1511', 'M6 28 14 20 50 20 58 28 58 52 50 60 14 60 6 52Z') +
    paint('6b7d86', 'M9 30 55 30 55 51 49 57 15 57 9 51Z') +
    paint('a9bcc4', 'M9 30 22 30 22 57 15 57 9 51Z') +
    paint('1b1511', 'M4 24 12 15 52 15 60 24 52 33 12 33Z') +
    paint('d99a3c', 'M8 24 14 18 50 18 56 24 50 30 14 30Z') +
    paint('ffdf94', 'M15 23 24 19 40 20 30 25 20 28Z') +
    paint('f5ead0', 'M20 38 44 38 44 50 20 50Z') +
    paint('3a2a1a', 'M27 40 34 40 34 45 41 46 41 49 27 49Z'),
  parts:
    paint('253543', 'M4 50 31 22Q29 3 48 3L39 15 46 23 60 14Q60 34 41 34L14 61 5 59Z') +
    paint('86a5b4', 'M5 51 34 23Q30 11 44 5L36 16 46 26 58 18Q55 34 40 31L13 59 7 57Z') +
    paint('e1fffd', 'M7 51 35 23Q33 11 42 8L36 17 38 24ZM47 27 57 19 53 27Z') +
    paint('4e677a', 'M13 52 33 31 36 33 15 55Z') +
    disc('182835', 2.5, 11, 54) +
    paint('784626', 'M36 21H46V26L51 28 56 24 61 31 58 35 59 39 63 40V48L58 49 56 53 59 56 53 61 49 58 45 59 44 63H36L35 59 31 57 27 60 21 54 24 50 22 46 17 45V37L22 36 24 31 21 27 28 22 32 25 36 24Z') +
    paint('dfa140', 'M36 18H45V23L50 25 54 21 61 28 57 32 58 36 63 37V45L58 46 56 50 59 53 53 59 49 55 44 57V61H36V56L31 54 27 57 21 51 24 47 22 43 17 42V34L22 33 24 29 21 25 28 19 32 23 36 22Z') +
    paint('ffdf80', 'M36 18H45L37 27ZM21 25 28 19 32 23 24 29ZM17 34 27 31 23 39 17 41ZM49 26 54 21 61 28Z') +
    disc('81481e', 14, 40, 40) +
    disc('ffc555', 11.5, 40, 40) +
    paint('fff5be', 'M29 40Q32 23 49 33L40 31 34 35ZM45 49 51 40 51 45Z') +
    paint('282837', 'M36 33H44L48 40 44 47H36L32 40Z'),
  fragments:
    paint('5356c9', 'M27 1 43 11 23 56 10 22ZM48 24 60 29 55 46 27 61ZM4 42 10 35 18 57Z') +
    paint('559aff', 'M27 1 34 16 23 56 10 22ZM48 24 60 29 51 39 27 61ZM4 42 10 35 12 47Z') +
    paint('66f9ff', 'M27 1 43 11 34 16 10 22ZM16 21 24 18 23 56ZM48 24 60 29 47 34 27 61Z') +
    paint('e2ffff', 'M27 1 34 16 16 21ZM48 24 60 29 45 32Z') +
    shine,
  heart:
    paint('791336', 'M32 13 42 5 55 8 63 21 59 35 32 61 4 34 1 21 9 8 23 6Z') +
    paint('c92147', 'M32 15 42 6 55 10 61 21 52 36 32 56 15 36 3 21 10 9 23 7Z') +
    paint('f34660', 'M32 15 42 6 55 10 46 38 32 56 14 31 3 21 10 9 23 7Z') +
    paint('ff8d8a', 'M10 9 23 7 32 15 19 22 4 24ZM42 6 55 10 32 24 32 15ZM46 38 55 10 58 21ZM15 36 32 51 32 56Z') +
    paint('fff0be', 'M11 9 20 9 13 13 6 21ZM41 7 51 10 44 11 33 17Z') +
    paint('b31737', 'M26 19H38V27H46V38H38V46H26V38H18V27H26Z') +
    paint('ffda8d', 'M28 20H36V28H44V36H36V44H28V36H20V28H28Z') +
    paint('fffde4', 'M28 20H36V28H44L42 34H33V42L28 44V34H20V28H28Z'),
  egg:
    paint('72412b', 'M32 2C10 2-7 62 32 62S54 2 32 2Z') +
    paint('e39b47', 'M32 3C11 3-5 60 32 60S53 3 32 3Z') +
    paint('ffd984', 'M32 3C19 3 9 23 12 41L20 52 32 57 45 50 49 35C51 19 40 3 32 3Z') +
    paint('fbffcd', 'M32 3C19 3 9 23 14 43L25 48 32 39 44 43C57 32 40 3 32 3Z') +
    paint('297063', 'M13 30 21 37 32 26 44 37 51 30V39L44 46 32 35 21 46 13 39ZM25 16 32 8 39 16 32 24ZM27 49 32 43 37 49 32 55Z') +
    paint('55c795', 'M13 30 21 37 32 26 44 37 51 30 44 41 32 32 21 42ZM25 16 32 8 34 13 30 20ZM27 49 32 43V51Z') +
    paint('ffffff', 'M13 30Q17 7 31 4L22 11 19 22ZM28 16 32 10V14ZM23 38 32 26 36 30 32 29Z'),
  mossling:
    paint('387260', 'M3 4Q20 9 24 18H40Q44 9 61 4L54 35 61 43 32 60 3 43 10 35Z') +
    paint('fee2a4', 'M8 11 23 24 13 31ZM56 11 41 24 51 31ZM4 41 23 36H41L60 41 32 58Z') +
    paint('91d893', 'M8 33Q17 16 31 16 48 16 56 33L38 39 32 48 26 39Z') +
    paint('fff8cf', 'M5 41 20 33 32 48 44 33 59 41 32 50ZM32 20 36 26 32 36 28 26Z') +
    paint('1c2a30', 'M14 31 25 34 24 40 19 39ZM50 31 39 34 40 40 45 39ZM27 45H37L32 51Z') +
    paint('75e68b', 'M32 19Q20 22 17 10 29 9 32 19 30 5 46 2 44 16 32 19Z'),
  sparkwing:
    paint(
      'bc5824',
      'M32 23Q19 5 1 4L6 24 14 31 9 31 16 43 27 44 22 57 32 51 42 57 37 44 48 43 55 31 50 31 58 24 63 4Q45 5 32 23',
    ) +
    paint('ffb941', 'M27 27 3 7 9 23 20 31 11 30 18 40 30 42ZM37 27 61 7 55 23 44 31 53 30 46 40 34 42Z') +
    paint('fff0a1', 'M29 34 7 17 15 27 22 28ZM35 34 57 17 49 27 42 28ZM32 48 41 54 32 42 23 54Z') +
    paint('284361', 'M21 14 32 19 43 14 42 25 39 37 32 47 25 37 22 25Z') +
    paint('b2fff7', 'M23 23 30 26 29 30 26 29ZM41 23 34 26 35 30 38 29ZM32 30 35 34 32 38 29 34Z') +
    shine,
  grim:
    paint('120e14', 'M8 3 24 13H40L56 3 55 27 60 40 47 52 32 62 17 52 4 40 9 27Z') +
    paint('3b2f38', 'M12 9 24 18H40L52 9 50 28 54 39 32 57 10 39 14 28Z') +
    paint('5c4a50', 'M24 18H40L36 36 40 47 32 52 24 47 28 36Z') +
    paint('ff6a26', 'M13 28 26 33 23 39 15 35ZM51 28 38 33 41 39 49 35ZM31 18 35 25 30 29 34 36 29 29 33 25Z') +
    paint('ffe08a', 'M17 31 24 34 22 37ZM47 31 40 34 42 37Z') +
    paint('0c090d', 'M25 45H39L36 52H28Z') +
    paint('c9b8a6', 'M16 50 32 60 48 50 48 55 32 64 16 55Z'),
  corbie:
    paint('11172a', 'M4 30Q6 6 30 5 44 5 48 17L63 27 47 30Q48 50 30 61L31 50 18 58 20 47 7 50 11 40Z') +
    paint('34466f', 'M9 29Q12 11 30 10 41 10 44 20L38 33 27 46 27 38 17 45 19 35 10 38Z') +
    paint('6f8fc9', 'M14 24Q19 13 31 13L22 22 24 29 14 33Z') +
    paint('c98a4a', 'M46 17 63 27 47 30 40 24Z') +
    paint('ffd79a', 'M46 18 60 26 44 24Z') +
    paint('eaf6ff', 'M32 17A5 5 0 1 1 32 27 5 5 0 0 1 32 17Z') +
    paint('0c1222', 'M33 19.5A2.6 2.6 0 1 1 33 25 2.6 2.6 0 0 1 33 19.5Z'),
  knucker:
    paint('07353f', 'M6 2Q16 8 20 20L32 13 44 20Q48 8 58 2 61 16 51 28L55 38 43 57 32 62 21 57 9 38 13 28Q3 16 6 2Z') +
    paint('1b8d93', 'M20 23 32 16 44 23 50 38 40 53 32 57 24 53 14 38Z') +
    paint('efe0b4', 'M8 6Q17 13 18 25L14 26Q6 17 8 6ZM56 6Q47 13 46 25L50 26Q58 17 56 6Z') +
    paint('7df0dc', 'M32 18 37 27 34 46 32 52 30 46 27 27Z') +
    paint('d8fff4', 'M17 34 27 36 24 42 19 40ZM47 34 37 36 40 42 45 40Z') +
    paint('082a33', 'M21 36 24 36 23 41ZM43 36 40 36 41 41ZM27 50 29 47 30 51ZM37 50 35 47 34 51Z'),
  katana:
    paint('22334a', 'M11 45 Q37 25 61 2 Q59 16 21 51Z') +
    paint('81b7cb', 'M14 44 Q44 22 60 3 Q58 12 19 49Z') +
    paint('f0ffff', 'M18 46 Q49 20 60 3 Q57 16 20 49Z') +
    paint('ffc16b', 'M9 39 13 37 26 51 24 54Z') +
    paint('351f21', 'M2 57 15 44 21 50 7 63Z') +
    paint('d54232', 'M4 55 6 53 12 58 10 60ZM8 51 10 49 16 54 14 56ZM12 47 14 45 20 50 18 52Z') +
    paint('ffe7a4', 'M1 57 4 55 10 61 7 63ZM14 43 18 40 23 46 20 49Z') +
    paint('e38630', 'M11 40 13 38 25 51 24 54ZM4 57 7 61 5 62 2 58Z') +
    paint('a0e8ff', 'M21 41Q49 18 58 7L22 44Z') +
    paint('fff0ad', 'M10 39 13 37 15 39 11 41ZM21 49 24 48 26 51 24 53ZM5 57 8 56 8 59ZM10 52 13 51 13 54ZM15 47 18 46 18 49Z') +
    paint('ffffff', 'M48 9 50 16 56 18 50 19 49 26 47 19 41 18 47 16Z'),
  gift:
    paint('641e37', 'M5 18H59V30H56V57L52 60H12L8 57V30H5Z') +
    paint('c2333c', 'M10 32H54V55H10Z') +
    paint('ed6343', 'M6 19H58V27H6ZM10 35H26V54H10ZM37 35H54L38 53Z') +
    paint('ffa658', 'M6 19H58V22H6ZM10 35H13V54H10Z') +
    paint('b05b24', 'M25 18H38V58H25ZM8 51H55V56H8Z') +
    paint('ffbe3e', 'M26 17H37V57H26ZM8 51H55V54H8ZM32 19Q4 19 14 6 22 0 32 19 40 0 50 6 60 19 32 19Z') +
    paint('fff2ab', 'M26 19H30V51H26ZM8 51H55V52H8ZM13 9Q14-2 28 12L27 14Q20 5 13 9ZM35 15Q43 1 50 7Q41 5 35 15Z') +
    paint('9f3921', 'M19 10 26 15 18 14ZM38 15 46 10 47 14Z') +
    paint('672633', 'M32 21 41 30 32 39 23 30Z') +
    paint('fff3a4', 'M32 23 39 30 32 37 25 30Z') +
    paint('269f9a', 'M32 25 37 30 32 35 27 30Z') + shine,
}

const aliases: Record<string, string> = {
  'huntress-gift': 'calling-huntress',
  'herald-gift': 'calling-herald',
  'reaver-gift': 'calling-reaver',
  'keeper-gift': 'calling-keeper',
  'winter-gift': 'calling-winter',
  'ember-gift': 'calling-ember',
  'singer-gift': 'calling-singer',
  'huntress-oath': 'opener',
  'herald-oath': 'tempo',
  'reaver-oath': 'vital',
  'keeper-oath': 'grit',
  'winter-oath': 'dodge',
  'ember-oath': 'linger',
  'singer-oath': 'reserve-core',
  'wood-bundle': 'wood',
  'stone-bundle': 'stone',
  'ore-bundle': 'ore',
  timber: 'wood',
  chalk: 'stone',
  metal: 'ore',
  attributePoints: 'attribute',
  skillPoints: 'skill',
  gold: 'coins',
  coin: 'coins',
  experience: 'xp',
  backpack: 'bag',
  chest: 'chest-common',
  pet: 'mossling',
  machineGun: 'machinegun',
  rocket: 'launcher',
  health: 'heart',
}
// The HUD has tiny versions of Nacre armour and several weapon parts.
// Their full-size reward illustrations are already registered above.
for (const [id, enamel] of Object.entries(relicCrests)) {
  if (!id.startsWith('nacre-') && !Object.hasOwn(MODEL, id)) art[id] = relief(enamel)
}
const colors: Record<string, string> = {
  ...Object.fromEntries(Object.entries(relicCrests).map(([id,[tint]]) => [id,tint])),
  'school-point': '#ffbd71',
  'home-evening': '#ffc98a',
  'night-pages': '#c7b5ff',
  wood: '#fabb76',
  stone: '#c4e0ea',
  ore: '#a4ceee',
  scrap: '#e5bba0',
  essence: '#d8a4ff',
  goldOre: '#ffcb52',
  coins: '#ffdb69',
  xp: '#85ceff',
  fragments: '#84d8ff',
  attribute: '#86f7c4',
  skill: '#ffc063',
  heart: '#ff808b',
  mossling: '#92f59f',
  sparkwing: '#ffd888',
  'ember-rune': '#ff915a',
  'frost-rune': '#72d6ff',
  rift: '#be8cfd',
  nova: '#73eaff',
  frost: '#77d7f0',
  prism: '#cb8dff',
  sun: '#ffb53b',
  storm: '#c4afff',
  flame: '#ff8a3c',
  nailer: '#e3cfa6',
  mortar: '#b8ea5a',
  lantern: '#8feaff',
  censer: '#ffb45e',
  ravens: '#b9c9ef',
  hands: '#bcd3a0',
  totem: '#b9f06a',
  hexes: '#ff8a4a',
  bell: '#8fdcff',
  cornered: '#ff8f7a',
  splinters: '#f4e8c4',
  hourglass: '#c8a4ff',
  tooth: '#ffd76a',
  momentum: '#8df0c8',
  'magnet-pill': '#6de4d8',
  'blade-rush': '#ff955e',
  'rapid-fire': '#ffd77b',
  heartseed: '#fa8b9b',
  runeshell: '#70ddff',
  galeheart: '#ffac62',
  wildspark: '#ffdd6b',
  crossbrand: '#d792ff',
  edgewatch: '#edb06f',
  grim: '#ff8a4c',
  corbie: '#a9c8ff',
  knucker: '#5fe6e6',
  'egg-grim': '#ff8a4c',
  'egg-corbie': '#a9c8ff',
  'egg-knucker': '#5fe6e6',
  'egg-sparkwing': '#ffbd6d',
  'egg-mossling': '#a1fdb4',
}

function canonical(key: string) {
  return Object.hasOwn(aliases, key) ? aliases[key] : key
}

// The socket colour identifies the branch. Diamonds show the technique's order.
const insignia: Record<string, [string, string, number]> = {
  'still-hand': ['optic', '#8ae8ff', 1],
  'two-breaths': ['guard', '#ffd697', 2],
  'last-rivet': ['armor', '#ffb96a', 3],
  conductor: ['lightning', '#96feee', 4],
  windfall: ['wood', '#b6ec99', 1],
  'glass-path': ['ice-shard', '#96bfff', 2],
  'fetch-find': ['mossling', '#ffda7c', 1],
  'fell-joint': ['grim', '#ff9063', 2],
  'lead-home': ['dash', '#83efff', 3],
  'watch-eye': ['optic', '#f99f94', 4],
  'trail-nose': ['ore', '#edcf66', 1],
  'wing-guard': ['corbie', '#95dafe', 2],
  suture: ['vamp', '#f59099', 3],
  'cinder-step': ['dash', '#ff873d', 2],
  'cold-front': ['nova', '#b3eaff', 2],
  lode: ['ore', '#bf90ff', 3],
  undertow: ['rift', '#5fcfff', 1],
  fault: ['stone', '#ffae62', 4],
  acceleration: ['dash', '#98dd9a', 1],
  braking: ['brace', '#fbba88', 2],
  steering: ['afterimage', '#6aacfb', 3],
  strafe: ['slip', '#8af1e4', 2],
  retreat: ['wake', '#ffc086', 4],
  fourth: ['katana', '#ff7551', 1],
  fifth: ['finisher', '#ff7551', 2],
  crosscut: ['keen', '#ff7551', 3],
  spin: ['crescendo', '#ff7551', 4],
  iaido: ['reachblade', '#ffab78', 1],
  risingcut: ['wake', '#ffab78', 2],
  plunge: ['meteor', '#ffab78', 3],
  execution: ['katana', '#ffab78', 4],
  sling: ['rifle', '#ffce6d', 1],
  piercer: ['pistol', '#ffce6d', 2],
  fragment: ['shotgun', '#ffce6d', 3],
  headhunter: ['dual-wield', '#ffce6d', 4],
  critical: ['keen', '#ff7591', 1],
  supercrit: ['surge', '#ff7591', 2],
  redline: ['apex', '#ff7591', 3],
  megacrit: ['mirror', '#ff7591', 4],
  relay: ['aura', '#8ebaff', 1],
  duplex: ['lightning', '#8ebaff', 2],
  trinity: ['waterfall', '#8ebaff', 3],
  array: ['nova', '#8ebaff', 4],
  slide: ['dash', '#68edc4', 1],
  rush: ['afterimage', '#68edc4', 2],
  drawcut: ['katana', '#68edc4', 3],
  backdraft: ['wake', '#68edc4', 4],
  forester: ['wood', '#e6ba89', 1],
  splinter: ['scrap', '#e6ba89', 2],
  salvage: ['stone', '#e6ba89', 3],
  quarry: ['ore', '#e6ba89', 4],
  conduct: ['lightning', '#cf9afa', 1],
  cautery: ['firestorm', '#cf9afa', 2],
  permafrost: ['nova', '#cf9afa', 3],
  thermal: ['shatterpoint', '#cf9afa', 4],
  pierce: ['rifle', '#f3846b', 2],
  split: ['shotgun', '#64e9fb', 3],
  evasion: ['dodge', '#8ff5d6', 2],
  area: ['span', '#ffc56b', 2],
  affliction: ['linger', '#ff7f77', 2],
}
for (const [id, [image, color, rank]] of Object.entries(insignia)) {
  const pins = Array.from(
    { length: rank },
    (_, i) => '<path fill="#fff3bc" d="M' + (32 + (i - (rank - 1) / 2) * 8) + ' 54l3 4-3 4-3-4z"/>',
  ).join('')
  art[id] =
    `<circle cx="32" cy="30" r="28" fill="#192132" stroke="${color}" stroke-width="2"/><path d="M2 32 8 20V43ZM62 32 56 20V43Z" fill="#ab7745"/><g transform="translate(9 6) scale(.72)">${art[canonical(image)]}</g>${pins}`
}
/** A closed chest for every grade. The finer it is, the more metal it wears. */
const chests: Record<string, [wood: string, shade: string, metal: string, light: string, jewel: string]> = {
  common: ['67717d', '343d49', '8995a2', 'c1ccd5', 'e2e8ee'],
  uncommon: ['4e6b41', '2c4229', '8c7a4a', 'dcc684', '8bf1ad'],
  rare: ['335a80', '1b3450', '7f93a5', 'd5e8f5', '78bcff'],
  epic: ['583a80', '321e50', '9c7b45', 'f1cf8a', 'cd9aff'],
  legendary: ['a4621f', '5d2f10', 'd79a3a', 'fff0b0', 'ffdf7a'],
  mythical: ['7d2033', '3c0c19', 'd3a24a', 'fff1bd', 'ff849c'],
}
Object.entries(chests).forEach(([id, [wood, shade, metal, light, jewel]], rank) => {
  art['chest-' + id] =
    (rank > 2 ? paint(light, 'M6 27 0 18 4 33ZM58 27 64 18 60 33Z') : '') +
    (rank > 3 ? paint(light, 'M19 10 21 2 28 6 32 0 36 6 43 2 45 10Z') : '') +
    paint(shade, 'M4 31H60L58 59H6ZM4 29V19Q6 8 17 7H47Q58 8 60 19V29Z') +
    paint(wood, 'M7 35H57L56 44H8ZM8 46H56L55 56H9ZM7 27V20Q9 11 18 10H46Q55 11 57 20V27Z') +
    '<path fill="#fff" opacity=".18" d="M10 18Q12 12 19 12H45Q52 12 54 18 48 15 44 15H20Q16 15 10 18ZM7 35H57V37H7ZM8 46H56V48H8Z"/>' +
    [11, 47]
      .map((x) => paint(metal, `M${x} 8H${x + 7}V58H${x}Z`) + paint(light, `M${x} 8H${x + 2.5}V58H${x}Z`))
      .join('') +
    paint(metal, 'M3 27H61V35H3Z') +
    paint(light, 'M3 27H61V29H3Z') +
    paint(jewel, 'M3 30.5H61V32H3Z') +
    paint(metal, 'M4 50 13 57H51L60 50V57L57 60H7L4 57ZM6 20Q7 7 22 7H42Q57 7 58 20L54 15 45 10H19L10 15Z') +
    pair(paint(light, 'M7 18Q10 7 23 7H32V9H21L13 11ZM5 51 10 56 6 55ZM11 38H17V40H11ZM11 53H17V55H11Z') +
      paint(shade, 'M14 16H17V19H14ZM14 45H17V48H14ZM7 31H10V33H7ZM22 47H29L23 49Z')) +
    paint(shade, 'M19 26 32 17 45 26 42 43 32 49 22 43Z') +
    paint(light, 'M32 19 43 25 40 40 32 46 24 40 21 25Z') +
    paint(metal, 'M32 23 40 27 37 38 32 42 27 38 24 27Z') +
    paint('140d12', 'M32 27A4 4 0 0 1 34 34L35 39H29L30 34A4 4 0 0 1 32 27Z') +
    (rank > 1 ? paint(jewel, 'M32 27 35 31 32 35 29 31Z') : '') +
    (rank > 2 ? paint(light, 'M31 27 32 27 31 31 29 31ZM17 7 19 12 24 13 19 14 17 19 16 14 11 13 16 12Z') : '') +
    (rank === 5 ? pair(paint(jewel, 'M4 19 10 26 4 25ZM20 41 27 48 23 48 22 52Z')) : '')
})
art.cards =
  paint('184761', 'M1 17 26 10 37 50 14 57Z') +
  paint('74dcf6', 'M2 17 22 11 23 15 6 19 17 54 14 55ZM11 26 17 21 20 37Z') +
  paint('502e71', 'M39 10 63 17 50 57 28 50Z') +
  paint('c595ff', 'M40 11 62 17 50 55 47 54 58 19 39 15ZM53 26 47 21 44 37Z') +
  paint('693824', 'M16 10 20 5H44L48 10V54L44 59H20L16 54Z') +
  paint('ffb750', 'M17 10 21 6H43L47 10V53L43 57H21L17 53Z') +
  paint('fff2ab', 'M17 10 21 6H43L47 10H22L17 28ZM20 55H42L47 50 43 57H21Z') +
  paint('162236', 'M20 14 25 10H39L44 14V49L39 53H25L20 49Z') +
  paint('365573', 'M21 25 32 14 43 25V39L32 50 21 39Z') +
  paint('ffb644', 'M32 13 36 26 44 31 36 36 32 49 28 36 20 31 28 26Z') +
  paint('fff5c3', 'M32 13V31H20L28 26ZM32 31H44L36 36 32 49ZM17 10H20V13H17ZM44 10H47V13H44Z') +
  paint('192a3b', 'M32 22 38 31 32 40 26 31Z') +
  paint('61f2df', 'M32 25 36 31 32 37 28 31Z')
art.reliquary =
  paint('291d29', 'M4 54V23Q6 10 29 3 52 10 54 23V39H57V24H61V46H54V58H4Z') +
  paint('884125', 'M5 22Q8 10 29 4 50 10 53 22V57H5Z') +
  paint('d78534', 'M5 22Q8 10 29 4L43 13 9 23 10 55H5ZM49 26H53V52H49ZM2 54H56V60H2Z') +
  paint('ffcb66', 'M5 23Q8 10 29 4 50 10 53 23L45 18 29 9 11 19 10 54H7ZM48 24H51V51H48ZM2 54H56V57H2Z') +
  paint('392534', 'M13 21Q29 2 45 21ZM12 47H46V53H12Z') +
  paint('f1b85a', 'M7 22H51V45H7ZM17 49H41V51H17Z') +
  paint('11253c', 'M10 25H21V42H10ZM23 25H35V42H23ZM37 25H48V42H37Z') +
  paint('6cffe2', 'M22 15 29 8 36 15 29 22Z') +
  paint('ff7151', 'M11 33 16 26 20 33 16 40Z') +
  paint('84bbff', 'M24 33 29 26 34 33 29 40Z') +
  paint('d385ff', 'M38 33 43 26 47 33 43 40Z') +
  paint('bcdae3', 'M55 38H58V24H61V41H55Z') +
  disc('d4362e', 5, 59, 23) +
  paint('fff9c9', 'M8 19Q17 5 29 4L18 11ZM22 15 29 8V15ZM11 33 16 26V33ZM24 33 29 26V33ZM38 33 43 26V33ZM3 54H41L6 56ZM55 23Q56 19 60 19L57 23Z')
// The closed reliquary gives away neither a particular family nor its first prize.
art['relic-case'] =
  paint('74432a', 'M32 1 59 16V48L32 63 5 48V16Z') +
  paint('e1a34b', 'M32 2 58 17V46L32 61 6 46V17Z') +
  paint('fff2ae', 'M6 17 32 2 58 17 32 7 10 21 6 46ZM32 61 54 42 58 46Z') +
  paint('143543', 'M32 8 53 20V43L32 55 11 43V20Z') +
  paint('287879', 'M32 10V31L13 21ZM51 21V42L32 31ZM13 42 32 31V53Z') +
  paint('71ead9', 'M13 21 32 10 18 23 13 42ZM32 53 51 42 47 38ZM47 25 51 21V36Z') +
  paint('142738', 'M32 5 39 24 56 32 39 39 32 58 25 39 8 32 25 24Z') +
  paint('55d7d0', 'M32 9 37 26 52 32 37 37 32 54 27 37 12 32 27 26Z') +
  paint('d6fff0', 'M32 9V32H12L27 26ZM52 32 37 37 32 54V32Z') +
  paint('a76934', 'M32 22 40 32 32 42 24 32Z') +
  paint('ffe98d', 'M32 24 38 32 32 40 26 32Z') +
  paint('fffef3', 'M32 24V32H26ZM8 18 10 21 8 24 6 21ZM56 18 58 21 56 24 54 21Z')
artifacts.forEach((artifact, i) => {
  const motif = relicPortraits[i]
  art['artifact-' + i] = relicMount(familyOf(i), motif)
  // Survey clues also have their own unmounted field glyphs.
  if (!Object.hasOwn(art, artifact[2])) art[artifact[2]] = motif
})
// A full family grants a power. Its badge must not suggest Liv has
// equipped a particular piece, or use its picture for a different effect.
for (const [family, key] of ['pyre', 'waterfall', 'lightning', 'quake', 'second-look'].entries()) {
  art['attunement-' + family] = relicMount(family, group('translate(9 9) scale(.72)', art[key]))
}
export function lootIcon(key: string): string {
  if (key === 'star-gem') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#131b30" stroke="#916042" stroke-width="3" d="M32 2 53 21 49 43 32 62 15 43 11 21Z"/><path fill="#614090" stroke="#fdd79b" stroke-width="2" d="M32 5 50 22 46 41 32 58 18 41 14 22Z"/><path fill="#208cb0" d="M14 22 26 20 32 58 18 41Z"/><path fill="#92f5ff" d="M32 5 14 22 26 20 32 58 38 20Z"/><path fill="#66bfe7" d="M32 5 38 20 50 22 42 30 32 58Z"/><path fill="#efffff" d="M32 8 35 23 48 26 35 30 32 47 29 30 16 26 29 23Z"/><path fill="#ffe2a3" d="m51 5 2 7 6 2-6 2-2 7-2-7-6-2 6-2Zm-39 33 2 6 5 2-5 1-2 6-2-6-5-1 5-2Z"/></svg>'
  if (/^sky-[123]$/.test(key)) return farStamp(14 + Number(key[4]), true)
  if (key === 'approach-16') return approach(13)
  if (key === 'approach-17') return approach(14)
  if (/^meal-[0-5]$/.test(key)) return ingredient(Number(key[5]))
  if (key.startsWith('plate-') && /^plate-[0-5]$/.test(key)) return housePlate(Number(key[6]))
  if (key.startsWith('gilt-') || key.startsWith('silver-')) {
    const id = key.slice(key.indexOf('-') + 1)
    if (isManual(id)) return weaponSeal(id, key[0] === 'g')
  }
  const id = canonical(key === 'supply-rounds' ? 'magazine' : key === 'supply-health' ? 'heart' : key)
  const piece = Object.hasOwn(art, id) ? art[id] : art.gift
  // Only art that has a painted badge gets a hook for its image.
  const hook = id === 'block' ? ' data-art="block"' : ''
  return `<svg class="loot-icon"${hook} viewBox="0 0 64 64" aria-hidden="true" focusable="false">${piece}</svg>`
}

const rarityTints: Record<string, [string, string]> = {
  common: ['Common', '#ccdbdf'],
  uncommon: ['Uncommon', '#8bf1ad'],
  rare: ['Rare', '#78bcff'],
  epic: ['Epic', '#cd9aff'],
  legendary: ['Legendary', '#ffbc58'],
  relic: ['Relic', '#6bf6e5'],
  mythical: ['Mythical', '#ff849c'],
}

// The pitch follows a D major pentatonic scale. The impact, bell and its echo all start
// from the actual visual cue, including on phones where the audio clock may resume late.
function soundtrack(enabled: boolean) {
  if (!enabled || typeof AudioContext === 'undefined') return
  let audio: AudioContext
  try {
    audio = new AudioContext()
    void audio.resume().catch(() => undefined)
  } catch {
    return
  }
  const master = audio.createGain()
  master.gain.value = 0.21
  master.connect(audio.destination)
  const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.2), audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function envelope(start: number, duration: number, gain: number) {
    const node = audio.createGain()
    node.gain.setValueAtTime(0.0001, start)
    node.gain.linearRampToValueAtTime(gain, start + 0.006)
    node.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    node.connect(master)
    return node
  }
  function tone(hz: number, duration: number, gain: number, delay = 0, target = hz, wave: OscillatorType = 'sine') {
    const start = audio.currentTime + delay
    const osc = audio.createOscillator()
    osc.type = wave
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(target, start + duration)
    osc.connect(envelope(start, duration, gain))
    osc.start(start)
    osc.stop(start + duration)
  }
  function swish(from: number, to: number, duration: number, gain: number) {
    const start = audio.currentTime
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, start + duration)
    const source = audio.createBufferSource()
    source.buffer = noise
    source.connect(filter).connect(envelope(start, duration, gain))
    source.start(start)
    source.stop(start + duration)
  }
  return {
    play(step: Cue, index: number) {
      if (audio.state !== 'running') return
      const note = 293.66 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][index % 8] / 12)
      if (step === 'drop') swish(1200, 4900, 0.16, 0.22)
      if (step === 'tick') swish(2600, 900, 0.05, 0.3)
      if (step === 'slam') {
        swish(3100, 200, 0.18, 0.6)
        tone(186, 0.24, 0.68, 0, 43)
        tone(note, 0.74, 0.35, 0.012, note, 'triangle')
        tone(note * 2.003, 0.48, 0.16, 0.024)
        tone(note * 3, 0.38, 0.066, 0.084)
      }
      if (step === 'fly') tone(note, 0.23, 0.09, 0, note * 2)
      if (step === 'store') {
        tone(220, 0.14, 0.47, 0, 87, 'triangle')
        tone(note * 2, 0.42, 0.22, 0.01)
        tone(note * 3, 0.28, 0.076, 0.045)
      }
      if (step === 'finish') {
        tone(146.83, 1.1, 0.36)
        for (const [i, hz] of [293.66, 369.99, 440, 587.33, 880].entries()) {
          tone(hz, 1.4, 0.21, i * 0.074)
          tone(hz * 2.001, 0.86, 0.055, i * 0.074 + 0.115)
        }
      }
    },
    close() {
      master.gain.setTargetAtTime(0, audio.currentTime, 0.012)
      setTimeout(() => void audio.close().catch(() => undefined), 64)
    },
  }
}

const compass = `<svg class="loot-compass" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <circle cx="100" cy="100" r="87" stroke-opacity=".55"/>
  <circle cx="100" cy="100" r="78" stroke-dasharray=".8 5.326" stroke-width="7"/>
  <circle cx="100" cy="100" r="71" stroke-opacity=".5"/>
  ${Array.from(
    { length: 8 },
    (_, i) => `<g transform="rotate(${i * 45} 100 100)">
    <path d="M75 26 100 12 125 26M92 16 100 4 108 16 100 28Z" stroke-width=".8"/>
    <path d="M100 8 104 16 100 24 96 16Z" fill="currentColor"/>
    <path d="M100 28 116 69 84 69Z" opacity=".3"/>
  </g>`,
  ).join('')}
</svg>`

const check =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m4 10 4 4 8-9"/></svg>'
const forward =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 4 6 6-6 6m8-12 6 6-6 6"/></svg>'
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10h15m-7-7 7 7-7 7"/></svg>'

/** Rarity by worth, for whatever has to come first. */
const worth = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'relic', 'mythical']
/** What is counted and spent, as opposed to things with a name of their own. */
const spent =
  /^(wood|scrap|ore|goldOre|essence|coins|xp|echoes|weave|alloy|precision-parts|couplings|wire|core|token|ward-key|research)$/
/**
 * Which of the goods deserve a place of their own, at most `most` of them, and which are counted beside them.
 * Things with a name come first, the finest first; goods only fill up to three.
 */
export function shareOut(goods: readonly Reward[], most: number) {
  const rank = (item: Reward) => worth.indexOf(item.rarity?.toLowerCase() ?? '')
  const order = (list: Reward[]) => list.sort((a, b) => rank(b) - rank(a))
  const named = order(goods.filter((item) => !spent.test(item.key)))
  const stock = order(goods.filter((item) => spent.test(item.key)))
  const places = Math.min(most, Math.max(named.length, 3))
  const items = [...named, ...stock].slice(0, places)
  return { items, rest: goods.filter((item) => !items.includes(item)) }
}

/** The colour a reward has everywhere: that of its rarity, or that of the thing itself. */
export function rewardTint(item: Reward) {
  const key = canonical(item.key)
  const code = item.rarity?.toLowerCase() ?? ''
  if (Object.hasOwn(rarityTints, code)) return rarityTints[code]![1]
  return Object.hasOwn(colors, key) ? colors[key]! : '#ffe3a3'
}

/** Separate the level stamp from the actual quantity. The number in a
 * weapon name is never a level unless the reward carries that exact suffix. */
export function rewardFace(item: Reward) {
  const code = item.rarity?.toLowerCase() ?? ''
  const rank = Object.hasOwn(rarityTints, code) ? rarityTints[code]![0] : ''
  const gear = /^(.*) · Level ([1-9]\d*)$/.exec(item.label)
  return {
    label: gear?.[1] ?? item.label,
    amount: item.detail && item.amount === 1 ? '' : '+' + item.amount.toLocaleString('en-US'),
    stamp: [rank, gear && 'Lv ' + gear[2], item.stamp].filter(Boolean).join(' · '),
  }
}

// A skill receipt gets the same stamp in the ceremony, dial and tile.
export function skillAward(scene: Scene, items: readonly Reward[]): Skill | undefined {
  if (scene.kind !== 'skill' || items.length !== 1 || items[0].amount !== 1) return
  const key = items[0].key
  if (Object.hasOwn(SKILLS, key)) return key as Skill
}

function card(item: Reward, learned?: Skill) {
  const icon = learned
    ? `<svg class="loot-icon" viewBox="0 0 64 64" aria-hidden="true">${studyMedal(learned)}</svg>`
    : lootIcon(item.key)
  const tile = document.createElement('li')
  const face = rewardFace(item)
  tile.style.setProperty('--tint', rewardTint(item))
  tile.innerHTML = `<div class="loot-piece">
    <span class="loot-art">${icon}</span>
    ${face.amount ? '<strong' + (item.amount >= 10000 ? ' class="loot-large"' : '') + '>' + face.amount + '</strong>' : ''}
    <span class="loot-label"></span>
    ${face.stamp ? '<small></small>' : ''}
  </div>`
  tile.querySelector('.loot-label')!.textContent = face.label
  if (face.stamp) tile.querySelector('small')!.textContent = face.stamp
  tile.setAttribute('aria-hidden', 'true')
  return tile
}

function center(element: Element) {
  const box = element.getBoundingClientRect()
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width }
}

function spark(layer: HTMLElement, x: number, y: number, size: number, color: string) {
  const node = document.createElement('i')
  node.className = 'loot-spark'
  Object.assign(node.style, { left: x + 'px', top: y + 'px', width: size + 'px', color })
  layer.append(node)
  return node
}

export function burst(layer: HTMLElement, anchor: Element, color: string, count: number) {
  const { x, y, width } = center(anchor)
  const wave = spark(layer, x, y, width, color)
  wave.className = 'loot-wave'
  wave.animate([{ transform: 'scale(.65)' }, { transform: 'scale(2)', opacity: 0 }], {
    duration: 440,
    easing: 'ease-out',
  }).onfinish = () => wave.remove()
  for (let i = 0; i < count; i++) {
    const angle = (i / count + Math.random() / count) * Math.PI * 2
    const radius = width * (0.65 + Math.random() * 0.6)
    const dx = Math.cos(angle) * radius
    const dy = Math.sin(angle) * radius
    const star = spark(layer, x, y, 4 + Math.random() * 11, i % 3 ? color : '#fff')
    star.animate(
      [
        { transform: `translate(${dx * 0.31}px,${dy * 0.31}px) scale(.3)`, opacity: 0 },
        { opacity: 1, offset: 0.14 },
        { opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px,${dy}px) rotate(110deg) scale(0)`, opacity: 0 },
      ],
      { duration: 400 + Math.random() * 380, easing: 'ease-out' },
    ).onfinish = () => star.remove()
  }
}

function fly(layer: HTMLElement, icon: HTMLElement, bag: HTMLElement, color: string, duration: number, out = false) {
  const from = center(icon)
  const to = center(bag)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const bend = Math.min(75, Math.hypot(dx, dy) * 0.24)
  const arc = [
    { transform: 'translate(0,0) scale(.95)' },
    { transform: `translate(${dx * 0.5 + (dx > 0 ? -bend : bend)}px, ${dy * 0.5 - bend}px) rotate(15deg) scale(1.15)` },
    { transform: `translate(${dx}px, ${dy}px) rotate(-24deg) scale(.2)` },
  ]
  for (let i = 5; i >= 0; i--) {
    const particle = spark(layer, from.x, from.y, i ? 20 - i * 2 : from.width, color)
    if (!i) {
      particle.className = 'loot-flight'
      particle.append(icon.cloneNode(true))
    }
    particle.animate(arc, {
      duration,
      delay: i * 12,
      easing: 'cubic-bezier(.36,.02,.72,.53)',
      fill: 'backwards',
      direction: out ? 'reverse' : 'normal',
    }).onfinish = () => particle.remove()
  }
}

export function revealRewards(
  title: string,
  items: Reward[],
  sound: boolean | ((step: Cue) => void),
  done: () => void,
  scene: Scene = { kind: 'pack' },
): void {
  if (!items.length && !scene.draw) return done()
  const learned = skillAward(scene, items)
  const dialog = document.createElement('dialog')
  dialog.className = 'loot-reveal'
  dialog.dataset.scene = scene.kind
  const look = occasions[scene.kind]
  const glow = rarityTints[(scene.draw?.card.rarity ?? scene.grade ?? '').toLowerCase()]?.[1]
  const sealed = (scene.kind === 'chest' || scene.kind === 'draw') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  dialog.style.setProperty('--accent', sealed ? rarityTints.common![1] : glow ?? look.tint)
  // Let Vite (or the one-file builder) resolve the interior in the CSS.
  // An absolute path in an inline style loses the GitHub Pages subdirectory.
  const room = scene.site ?? look.room ?? (scene.kind === 'pack' ? 'hearth' : undefined)
  if (room) dialog.dataset.room = room
  // A chest or a crate throws its loot out; everything else goes into the bag.
  const outward = scene.kind === 'chest' || scene.kind === 'delivery'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `<section class="loot-frame">
    <header class="loot-title"><span></span><h2></h2></header>
    <div class="loot-hero">
      <div class="loot-dial" aria-hidden="true">
        ${compass}
        <div class="loot-bag">${riteArt(scene.kind, sealed ? 'Common' : scene.grade, learned) || lootIcon('bag')}</div>
        <span class="loot-seal">${check}</span>
      </div>
      <div role="status" class="loot-count"></div>
    </div>
    <ul class="loot-grid" aria-label="Rewards" aria-busy="true"></ul>
    <button type="button" autofocus>Skip ${forward}</button>
  </section><div class="loot-effects" aria-hidden="true"></div>`

  const button = dialog.querySelector('button')!
  const bag = dialog.querySelector<HTMLElement>('.loot-bag')!
  const layer = dialog.querySelector<HTMLElement>('.loot-effects')!
  const counter = dialog.querySelector<HTMLElement>('.loot-count')!
  const grid = dialog.querySelector('ul')!
  const tiles = items.map(item => card(item, learned))
  const single = items.length === 1 && scene.kind === 'pack' && items[0].detail && items[0].amount === 1 ? items[0] : undefined
  if (single) {
    dialog.classList.add('single-award', 'skill-award')
    bag.innerHTML = lootIcon(single.key)
    const note = document.createElement('p')
    note.className = 'reward-explain'
    note.textContent = single.detail!
    tiles[0]!.querySelector('.loot-piece')!.append(note)
    if (single.key === 'katana') {
      note.classList.add('blade-readout')
      const parts = single.detail!.split(' · ')
      const ribbon = tiles[0]!.querySelector('small')
      if (ribbon && parts[0]?.startsWith('Level ')) ribbon.textContent += ' · ' + parts.shift()
      note.replaceChildren(...parts.map(text => {
        const stat = document.createElement('span')
        stat.textContent = text
        return stat
      }))
    }
  } else {
    items.forEach((item, index) => {
      if (!item.detail) return
      tiles[index]!.classList.add('loot-readout')
      const info = document.createElement('span')
      info.className = 'loot-detail'
      info.textContent = item.detail
      tiles[index]!.querySelector('.loot-piece')!.append(info)
    })
  }
  grid.append(...tiles)
  if (tiles.length < 3) grid.classList.add('loot-few')
  // A readout has its own row, even when it is the only award with detail.
  const spaces = tiles.reduce((n, tile) => n + (tile.classList.contains('loot-readout') ? 3 : 1), 0)
  if (spaces > 6) grid.classList.add('loot-many')
  if (spaces > 9) grid.classList.add('loot-full')
  dialog.querySelector('h2')!.textContent = title
  dialog.querySelector('.loot-title span')!.textContent = single?.key === 'katana' ? 'MERIDIAN  /  MELEE' : look.line
  if (sealed) counter.setAttribute('aria-hidden', 'true')
  const count = rewardCount(items)
  const total = count.toLocaleString('en-US')
  let collected = 0
  counter.textContent = `Collected 0 / ${total}`
  document.body.append(dialog)
  dialog.showModal()

  const music = typeof sound === 'boolean' ? soundtrack(sound) : undefined
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let complete = false
  let observer: ResizeObserver | undefined
  // Once a reader starts reviewing earlier drops, leave their position alone.
  let following = true
  const review = () => { if (!complete) following = false }
  grid.addEventListener('wheel', review, { passive:true })
  grid.addEventListener('touchmove', review, { passive:true })
  grid.addEventListener('keydown', review)
  if (grid.scrollHeight > grid.clientHeight + 1) grid.tabIndex = 0
  // The trace under the title remains accurate on rotation and after fonts
  // finish loading. Only a genuinely scrollable collection takes a tab stop.
  const refreshCount = () => {
    const more = grid.scrollHeight > grid.clientHeight + 1
    grid.tabIndex = more ? 0 : -1
    const text = learned ? (more ? 'See skill below' : 'Ready next run')
      : more ? total + ' collected · Scroll'
      : count > items.length ? total + ' collected' : single ? 'Acquired' : 'All loot collected'
    if (counter.textContent !== text) counter.textContent = text
  }
  let skip = () => {}
  function onVisibilityChange() {
    // Avoid a backlog of simultaneous blasts after resuming a throttled tab.
    if (!document.hidden || complete) return
    const opening = skip
    opening()
    // Finishing a chest opening starts the separate item reveals.
    if (!complete && opening !== skip) skip()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  function advance() {
    if (!complete) return skip()
    if (!dialog.open) return
    document.removeEventListener('visibilitychange', onVisibilityChange)
    observer?.disconnect()
    music?.close()
    dialog.close()
    dialog.remove()
    done()
  }
  button.onclick = advance
  dialog.oncancel = (e) => {
    e.preventDefault()
    advance()
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.repeat && ['Escape', 'Enter', ' '].includes(e.key)) e.preventDefault()
  }

  function cue(step: Cue, index: number, end: number, beat: number) {
    if (!document.hidden) {
      if (typeof sound === 'function') sound(step)
      else music?.play(step, index)
    }
    if (step === 'finish') {
      complete = true
      dialog.classList.add('is-complete')
      for (const tile of tiles) tile.removeAttribute('aria-hidden')
      grid.setAttribute('aria-busy', 'false')
      const scroll = following ? 0 : grid.scrollTop
      layer.replaceChildren()
      button.innerHTML = 'Continue ' + arrow
      if (scene.kind === 'pack') arrange(grid, tiles, items, refreshCount)
      grid.scrollTop = scroll
      refreshCount()
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(refreshCount)
        observer.observe(grid)
      }
      if (!reduced && !document.hidden) burst(layer, bag, '#ffdc85', 26)
      return
    }

    const tile = tiles[index]
    const icon = tile.querySelector<HTMLElement>('.loot-art')!
    const tint = tile.style.getPropertyValue('--tint')
    const land = () => {
      tile.style.setProperty('--fall', beat * 0.2 + 'ms')
      if (!following) return
      const row = tile.getBoundingClientRect()
      const box = grid.getBoundingClientRect()
      if (row.bottom > box.bottom) grid.scrollTop += row.bottom - box.bottom + 5
      else if (row.top < box.top) grid.scrollTop -= box.top - row.top + 5
    }
    if (step === 'drop') {
      land()
      if (outward) { if (following) fly(layer, icon, bag, tint, beat * 0.47, true) }
      else tile.classList.add('arrived')
    } else if (step === 'slam') {
      if (following && !outward) burst(layer, icon, tint, 11)
    } else if (step === 'fly') {
      if (single) return
      if (!outward) return following ? fly(layer, icon, bag, tint, beat * 0.43) : undefined
      tile.classList.add('arrived')
      if (following) burst(layer, icon, tint, 13)
    } else if (step === 'store') {
      tile.classList.add('stored')
      for (let i = index; i < end; i++) collected += weight(items[i])
      counter.textContent = `Collected ${collected.toLocaleString('en-US')} / ${total}`
      if (outward) return
      bag.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(6%) scale(1.18,.88)', offset: 0.16 },
          { transform: 'translateY(-8%) scale(.96,1.14)', offset: 0.48 },
          { transform: 'translateY(0)' },
        ],
        { duration: Math.min(440, beat), easing: 'ease-out' },
      )
      burst(layer, bag, tint, 13)
    }
  }
  const play = (step: Cue) => {
    if (document.hidden) return
    if (typeof sound === 'function') sound(step)
    else music?.play(step, 0)
  }
  if (scene.draw)
    skip = spinWheel({
      dialog,
      draw: scene.draw,
      tint: glow ?? look.tint,
      cue: play,
      sparks: (anchor, color, count) => burst(layer, anchor, color, count),
      reduced,
      done() {
        play('finish')
        complete = true
        dialog.classList.add('is-complete')
        button.innerHTML = 'Continue ' + arrow
      },
    })
  else if (reduced) cue('finish', items.length, items.length, 0)
  else if (look.length)
    skip = openScene({
      dialog,
      learned,
      scene,
      tint: glow ?? look.tint,
      cue: play,
      sparks: (anchor, color, count) => burst(layer, anchor, color, count),
      tints: GRADES.map((grade) => rarityTints[grade.toLowerCase()]![1]),
      chest: scene.voice,
      done() {
        if (sealed) {
          counter.removeAttribute('aria-hidden')
          dialog.style.setProperty('--accent', glow ?? look.tint)
          bag.innerHTML = riteArt('chest', scene.grade)
        }
        burst(layer, bag, glow ?? look.tint, 22)
        skip = playReceipt(items.length, cue)
      },
    })
  else skip = playReceipt(items.length, cue)
}
