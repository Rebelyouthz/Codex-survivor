import { SPECIES } from './bestiary.ts'
import { describeAttack, type LessonAttack } from './lessonAttack.ts'
import { yardPages, type AttackStudy } from './attackStudies.ts'
import { GUARD_TIME, MIRROR_GUARD_TIME } from './guardTrace.ts'

function sketchShape(move: LessonAttack) {
  if (move.type === 'strike') {
    const shape = SPECIES[move.breed].strikes[move.strike].shape
    if (move.breed === 'lizard') return shape === 'leap' ? 'dart' : 'hook'
    if (move.breed === 'draconian' && shape === 'arc') return 'claws'
    return shape
  }
  if (move.type === 'charge' && !move.hunter && !move.guise) return 'rush'
  if (move.type === 'melee' && move.kind === 'brute' && !move.guise) return 'hammerfall'
  return move.type
}

// Draw the tell, not the parry window. A dive or leap can connect before landing.
function drawing(move: LessonAttack, shape: ReturnType<typeof sketchShape>) {
  const path = (d: string, fill = false) => `<path d="${d}"${fill ? ' fill="currentColor"' : ''}/>`
  let ink = ''
  switch (shape) {
    case 'dart':
      ink =
        path('M17 56Q40 26 74 53L64 42M74 53L60 54M18 64H76M22 48L29 41M33 53L46 48') +
        path('M32 37Q50 22 70 40Q54 33 32 37Z', true)
      break
    case 'hook':
      ink =
        path('M24 28L42 42L38 47L20 34ZM32 48L46 34') +
        path('M44 40Q75 53 60 74L59 62Q48 62 37 47ZM45 44Q53 51 59 56', true) +
        path('M52 22Q77 29 76 52L69 44M76 52L81 42')
      break
    case 'claws':
      ink =
        path('M16 48Q26 25 61 19Q35 29 16 48ZM21 58Q39 29 75 28Q45 40 21 58ZM30 65Q52 42 79 40Q53 51 30 65Z', true) +
        path('M19 54Q46 84 77 53L66 56M77 53L74 64')
      break
    case 'rush':
      // Cross the locked lane between the Weaver's raised hooks.
      ink =
        path('M39 33L27 43L20 26L30 19L27 29L39 33ZM57 33L69 43L76 26L66 19L69 29L57 33Z', true) +
        path('M34 46V73M62 46V73M48 22V72L42 65M48 72L54 65M41 32L48 39L55 32') +
        path('M18 55H78L70 48M78 55L70 62')
      break
    case 'hammerfall':
      // The dipping mask between two falling fists.
      ink =
        path('M37 24Q48 15 59 24L57 40L48 49L39 40ZM41 30L45 33M55 30L51 33M48 38V43') +
        path('M22 30H30V46H36L26 58L16 46H22ZM66 30H74V46H80L70 58L60 46H66Z', true) +
        path('M22 63H37L42 69L48 54L54 69L59 63H74M36 75H60')
      break
    case 'dive':
      ink =
        path(
          'M17 24Q39 23 48 36Q59 21 80 22L67 30L73 31L60 39L65 40L51 44L47 53L42 42L33 40L36 38L23 33L29 32Z',
          true,
        ) + path('M19 38Q28 52 47 62Q69 52 75 37M23 51Q32 61 47 70L62 60M37 69L47 76L56 69')
      break
    case 'disc':
      ink =
        '<circle cx="48" cy="55" r="20"/><circle cx="48" cy="55" r="14" stroke-dasharray="3 4"/>' +
        path('M48 18V45M41 36L48 45L55 36M22 55H36M60 55H74M48 64V80')
      break
    case 'leap':
      ink =
        path('M17 59Q37 -5 68 59L58 53M68 59L68 47M19 65H76M22 58Q39 15 56 45') +
        '<ellipse cx="67" cy="64" rx="12" ry="6"/>'
      break
    case 'charge':
    case 'line':
      ink = path('M33 25V68M63 25V68M48 22V72L39 61M48 72L57 61M39 39L48 48L57 39M39 29L48 38L57 29')
      if (shape === 'charge') ink += path('M31 22Q14 32 31 43M65 22Q82 32 65 43')
      break
    case 'projectile':
      ink = path('M20 33L42 48L20 63L77 48Z', true) + path('M30 46H12M33 50H17M38 61L56 57M35 35L58 40')
      break
    case 'swipe':
      ink =
        '<g transform="' +
        (move.type === 'swipe' && move.style === 1
          ? 'translate(96) scale(-1 1)'
          : move.type === 'swipe' && move.style === 2
            ? 'rotate(40 48 48)'
            : '') +
        '">' +
        [0, 1, 2]
          .map(
            (n) =>
              `<path transform="translate(${n * 7} ${n * 7})" fill="currentColor" d="M17 58Q24 29 59 17Q31 33 17 58Z"/>`,
          )
          .join('') +
        '</g>'
      break
    default: {
      const angle =
        move.type === 'strike'
          ? SPECIES[move.breed].strikes[move.strike].width
          : move.type === 'melee' && move.kind === 'brute'
            ? 1.1
            : 0.73
      const x = 30 * Math.sin(angle),
        y = 42 + 30 * Math.cos(angle)
      ink =
        path(`M48 42L${48 - x} ${y}A30 30 0 ${angle > Math.PI / 2 ? 1 : 0} 0 ${48 + x} ${y}Z`) +
        path('M48 19V37M42 25L48 19L54 25M48 49V66M40 57L48 66L56 57')
    }
  }
  return `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <g stroke-width="1" opacity=".6"><circle cx="48" cy="48" r="42"/><circle cx="48" cy="48" r="38" stroke-dasharray="1 4"/>
  <path d="M48 1V12M48 84V95M1 48H12M84 48H95M15 15L19 19M77 77L81 81M15 81L19 77M77 19L81 15"/></g>
  <g stroke-width="2">${ink}</g></svg>`
}

function studyRow(move: LessonAttack, index?: number) {
  const { name, tell, warning } = describeAttack(move)
  const shape = sketchShape(move)
  const fieldTip =
    shape === 'rush'
      ? 'Shoot a raised hook to shorten the rush.'
      : shape === 'hammerfall'
        ? 'Cut a side leg to slow his approach. His hands can still strike.'
        : ''
  const timing =
    move.type === 'projectile' ? Number(move.speed.toFixed(2)) + ' m/s' : Math.round(warning * 1000) + ' ms wind-up'
  const detail = move.type === 'strike' ? ' · ' + SPECIES[move.breed].strikes[move.strike].reach + ' m reach' : ''
  return `<button type="button" class="study" data-ink="${move.type === 'projectile' ? move.element : move.type}" data-action="practice" data-sketch="${index ?? 'latest'}">
    ${drawing(move, shape)}
    <span><small>${index === undefined ? 'Last attack' : 'Saved'} · ${timing}${detail}</small>
    <strong>${name}</strong><span>${tell}</span>${fieldTip && index !== undefined ? '<small>In the field · ' + fieldTip + '</small>' : ''}</span><i aria-hidden="true">›</i></button>`
}

export function yardBook(studies: readonly AttackStudy[], latest: LessonAttack | undefined, mirror: boolean) {
  const { saved, extra } = yardPages(studies, latest)
  return `<div class="yard-book"><div class="study-heading"><b>Sera’s field notes</b>
    <span>${mirror ? 'Mirror Counter' : 'Parry window'} · ${Math.round((mirror ? MIRROR_GUARD_TIME : GUARD_TIME) * 1000)} ms</span></div>
    <p>Fall three times to the same attack to keep its sketch. Pick a drill to practise at full or half speed.</p>
    <div class="study-list">${extra ? studyRow(extra) : ''}${saved.map(studyRow).join('')}</div></div>`
}
