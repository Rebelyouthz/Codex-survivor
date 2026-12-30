import { BRANCHES, type Skill } from './talents.ts'

// Dies cut for the study's small enamel pieces. The first impression catches
// a warm window light. The next is filled with the discipline's own enamel.
// Use paths alone so a wall of them needs neither textures nor unique IDs.
type Die = [string, string, string?]
const blade = 'M18 41 25 48Q49 22 55 6Q41 23 18 41Z'
const hilt = 'M14 34 31 50 26 53 22 49 12 60 5 54 16 43 12 39Z'
const flint = 'M30 4 41 24 61 32 41 38 32 60 24 38 4 32 23 24Z'
const flash = 'M36 4 15 36H28L20 60 50 25H36L47 4Z'
const shell = 'M32 5 55 14 52 38Q48 50 32 60Q16 50 12 38L9 14Z'
const eye = 'M4 32Q32-4 60 32Q32 68 4 32Z'
const tear = 'M32 4Q13 27 13 39A19 19 0 0 0 51 39Q51 27 32 4Z'
const gun = 'M6 17H16V13H21V17H57V29H39L33 38H24L19 53H6L13 30H6ZM25 29 24 34H30L33 29Z'
const wing = 'M5 10 29 21 29 42 17 36 15 31 23 32 10 25 8 20 21 23 6 16Z'
const crown = 'M6 17 21 29 32 10 43 29 58 17 51 44H13ZM14 48H50L49 54H15Z'
const core = 'M32 18 44 31 32 46 20 31Z'
const north = 'M32 4 38 25 60 32 38 38 32 60 26 38 4 32 26 25Z'
const plus = 'M26 14H38V26H50V38H38V50H26V38H14V26H26Z'
const spark = 'M48 4 51 12 59 15 51 18 48 26 45 18 37 15 45 12Z'
const flame = 'M13 44Q8 31 19 19Q18 32 23 29Q31 18 29 3Q40 8 44 25L50 17Q66 51 34 60Q17 59 13 44Z'
const coin = 'M32 7A25 25 0 1 1 31.9 7ZM32 13A19 19 0 1 1 31.9 13Z'

const dies: Record<Skill, Die> = {
  // Blade and stride.
  keen: [blade, 'M29 4A26 26 0 0 0 7 37Q8 16 29 4ZM31 55Q53 49 59 25Q60 51 31 55Z', hilt],
  reachblade: [blade + hilt, 'M10 31Q25 6 47 5Q15 1 7 23ZM31 56Q51 46 59 14Q65 41 42 56Z'],
  finisher: ['M31 4 38 35 32 41 26 35ZM17 40H45V46H36L34 60H30L28 46H17Z',
    'M6 34 15 15 23 25 18 25 16 36ZM41 24 49 15 58 34 48 36 46 24Z'],
  crescendo: ['M10 46 16 17 23 13 18 46ZM24 48 30 9 37 5 31 48ZM38 46 43 15 50 10 45 46Z',
    'M5 38 22 45 29 36 35 45 58 37 41 50 42 58 29 53 16 58 18 50Z'],
  dash: ['M21 7 41 12 59 32 41 52 21 57 40 32Z','M6 16 25 22 33 32 25 42 6 48 19 32 4 29 17 26Z'],
  afterimage: [coin, 'M31 15H36V29L45 37 39 42 29 33ZM8 10H22L11 19 5 14ZM43 54 53 44 59 50Z',
    'M4 32H27L16 39H5ZM7 23H21L19 27H6Z'],
  slip: ['M34 7A8 8 0 1 1 33.9 7ZM18 30 30 23 44 25 53 34 46 39 39 32 34 47 17 56 10 53 23 43 26 32 13 38 10 33Z',
    'M15 10Q-6 28 8 47Q6 24 15 10ZM49 10Q59 33 41 55Q72 31 49 10Z'],
  wake: ['M34 7 53 30 38 27 30 46 20 28 9 33Z',
    'M24 33C-9 40 14 60 38 56Q76 48 43 33Q59 45 33 48Q7 46 24 33Z'],
  slide: ['M11 39 18 14 32 18 30 28 50 37 52 45 7 45ZM10 50H55L47 55H16Z',
    'M34 12 51 16 58 24 40 23ZM7 26H23L21 31H6Z'],
  rush: ['M5 21 27 28 26 34H4ZM9 12H39L32 18H9ZM9 41H30L21 49H13Z',
    'M41 6 21 31 34 33 25 59 58 24H43L51 11Z'],
  drawcut: [blade+hilt, 'M6 27 21 26 26 17 15 17ZM4 35 17 34 23 29H8ZM36 47Q51 43 57 27Q56 53 29 56Z'],
  backdraft: ['M47 6 50 19 22 43 16 41ZM8 32 30 50 24 54 9 42 8 49 3 46Z',
    'M12 54 28 52 45 38 39 48 59 35 54 49 38 57Z'],
  // Protection and small mercies.
  block: [shell,'M32 12V52Q48 41 48 20Z', 'M19 18 28 15V37L20 31Z'],
  counter: ['M7 15 24 9 40 15 37 36 23 52 10 36Z', 'M26 42 31 49 56 9 45 13ZM20 36 40 49 35 54 25 48 19 57 13 52 20 43Z'],
  brace: [shell,'M16 19H48L43 25H37V40L42 42 32 52 21 42 27 40V25H21Z'],
  mirror: ['M4 34 21 12 30 17 25 42 15 52ZM34 17 43 12 60 34 49 52 39 42Z',
    'M32 4 38 25 50 32 38 36 32 59 26 36 14 32 26 25Z'],
  shelter: ['M32 10Q47-1 57 17Q65 35 32 59Q-1 35 7 17Q17-1 32 10Z',
    'M2 32H19L25 20 32 36 39 16 45 30H62L58 35H43L40 30 32 49 25 34 22 38H7Z'],
  gather: ['M10 17H24V35A8 8 0 0 0 40 35V17H54V35A22 22 0 0 1 10 35ZM9 13V9H24V13ZM40 13V9H55V13Z',
    'M32 4 38 14 34 17 39 23 32 34 27 23 30 18 26 14Z'],
  siphon: [tear,'M15 37H25L32 23 38 37H49L44 43H36L32 36 28 43H20Z'],
  remedy: ['M11 13H23V7H41V13H53Q58 13 58 20V46Q58 53 53 53H11Q6 53 6 46V20Q6 13 11 13ZM28 12V15H36V12Z',plus],
  harvest: ['M9 33Q25 30 31 43V58Q14 53 9 33ZM55 33Q39 30 33 43V58Q50 53 55 33Z',
    'M32 3 47 21 32 38 17 21Z','M32 9 36 21 32 30 27 21Z'],
  lodestone: ['M6 36 14 11H26L19 35Q16 47 31 47T44 35L38 11H50L58 36Q59 59 32 59T6 36Z',
    'M32 3 39 23 32 39 25 23Z', 'M6 28 19 33 17 38 4 33ZM46 33 58 28 60 33 47 38Z'],
  // Ranged, automatic and armory.
  quick: ['M10 11 32 8 36 27 15 33ZM17 37 38 31 40 40 20 47ZM22 50 41 45 43 51 24 56Z',
    'M39 10 54 17 60 33 55 30 51 46 45 34 50 35 48 23Z'],
  harness: [gun,'M9 9 14 5 55 41 55 53 43 54 30 40 24 32Z','M30 28 37 23 45 31 38 38Z'],
  surge: [coin,flash],
  'dual-wield': ['M2 14H8V11H12V14H25V18H28V26L23 28 28 50 18 53 14 36H10L7 26H2ZM11 26 13 32H16L16 26Z','M62 14H56V11H52V14H39V18H36V26L41 28 36 50 46 53 50 36H54L57 26H62ZM53 26 51 32H48L48 26Z',
    'M32 4 37 11 32 18 27 11ZM27 52 32 44 37 52 32 60Z'],
  carousel: [gun,'M7 13Q21-1 40 7L42 1 53 14 36 18 38 13Q23 8 7 13ZM57 36Q56 57 32 58L30 62 22 50 37 43 35 51Q49 48 57 36Z'],
  pulse: ['M32 5A27 27 0 0 0 9 45L15 41Q2 12 32 5ZM32 59A27 27 0 0 0 55 19L49 23Q62 52 32 59Z',
    'M5 32H18L27 12 36 37 42 23 48 31H60L56 38H45L43 33 35 51 26 28 22 39H9Z'],
  aurora: ['M6 45Q32 59 58 45Q50 59 32 59T6 45ZM19 36 22 17 30 13 25 35ZM35 38 39 8 46 12 41 37Z',
    'M6 35 10 14 17 22 14 41ZM26 42 29 5 37 17 33 39ZM45 38 49 24 59 15 51 42Z'],
  fuse: [north, 'M5 7 30 23 55 6 42 32 57 57 32 44 8 58 21 32Z', core],
  ignition: ['M18 22 57 4 48 19 35 24 58 19 46 36 38 43Z',
    'M7 32 18 20 35 24 44 41 31 56 16 56 4 45Z','M12 30 22 37 18 49 10 43ZM23 28 32 29 37 40 28 37Z'],
  backlash: [wing+'M59 13 40 22 42 39 54 28 50 28Z',
    'M29 4 36 4 38 22 45 42 32 59 20 41 26 23ZM47 48 59 35 56 50Z'],
  // Sword forms and hunt.
  fourth: ['M14 13Q34 16 53 53Q25 23 14 29Z',
    'M21 7 28 8 15 34H33V21L42 15V34H50V41H42V55H33V41H6Z'],
  fifth: ['M3 32 44 24 61 32 44 40Z','M7 16 14 15 28 32 15 50 7 49 18 32Z'],
  crosscut: [blade+hilt,'M51 34 32 50 37 53 42 49 51 59 58 54 48 43 53 39ZM46 41 39 48Q15 22 9 6Q23 23 46 41Z'],
  spin: ['M7 28Q10 1 43 7L42 1 59 19 36 24 41 16Q20 11 7 28ZM57 36Q54 63 21 57L22 63 5 45 28 40 23 48Q44 53 57 36Z',core],
  iaido: [blade, 'M4 50 29 31 34 37 13 58ZM30 22 41 34 36 40 23 27Z','M6 17 20 20 14 8 26 14 23 26Z'],
  risingcut: ['M11 41 13 52 24 50Q47 27 46 10Q25 43 11 41Z',
    'M21 21 45 4 59 30 47 20 44 12 33 23ZM26 56Q42 56 50 36L40 42Z'],
  plunge: ['M32 50 39 22 34 15 26 19ZM18 20V14H28V5H36V14H46V20Z',
    'M6 26 23 40 22 29 31 49 42 32 41 41 58 26 48 48 60 49 42 57 23 57 5 48 16 46Z'],
  execution: ['M18 45Q6 42 9 27Q10 8 30 8T54 27Q58 39 45 43L41 54 22 55ZM17 24 27 30 26 36 17 35ZM36 31 46 24 46 35 36 36Z',
    'M7 55 31 27 54 4 45 26 23 48Z'],
  sling: ['M22 13H42L48 25 43 56H21L16 25ZM26 16H38V25H26Z',
    'M5 8 14 8 55 46 52 54 44 51 7 16ZM11 30 15 53 6 46ZM53 11 58 16 52 30 48 24Z'],
  piercer: ['M17 25H35Q48 25 58 32Q48 39 35 39H17ZM6 25H13V39H6Z',
    'M33 8H42L39 26H30ZM30 38H39L42 56H33Z'],
  fragment: ['M4 24H29V40H4ZM31 24 39 30 35 40H31Z',
    'M37 9 46 12 43 20 34 17ZM39 47 47 43 50 52 41 56ZM49 20H57V28H49ZM48 33H57V41H48Z'],
  headhunter: [coin+'M29 3H35V17H29ZM29 47H35V61H29ZM3 29H17V35H3ZM47 29H61V35H47Z',
    'M32 19Q49 22 41 34L38 44H26L23 34Q15 22 32 19ZM26 29 30 30 30 33 26 32ZM34 30 38 29 38 32 34 33Z'],
  // Precision and relay.
  critical: [flint,core],
  supercrit: ['M25 14 31 30 48 36 31 42 25 59 19 42 3 36 19 30Z','M44 3 49 15 61 20 49 25 44 38 39 25 27 20 39 15Z'],
  redline: ['M6 40A27 27 0 0 1 57 20L47 24A18 18 0 0 0 12 40ZM10 45H54L48 52H16Z',
    'M53 11 37 40 25 39 24 31Z'],
  megacrit: [crown,'M32 5 40 32 32 46 24 32Z'],
  relay: [coin,core],
  duplex: ['M5 32 25 8 41 32 23 56ZM14 32 23 46 33 32 24 18Z',
    'M23 32 41 8 59 32 40 56ZM32 32 41 46 50 32 41 18Z'],
  trinity: ['M32 9 58 52H6ZM32 22 18 44H46Z',
    'M32 4 43 18 32 28 21 18ZM13 32 25 45 13 57 3 45ZM51 32 61 45 51 57 39 45Z'],
  array: [coin, 'M32 2 43 14 32 27 21 14ZM32 37 43 50 32 62 21 50ZM14 21 27 32 14 43 2 32ZM50 21 62 32 50 43 37 32Z'],
  // Demolition and reactions.
  forester: ['M15 5 34 23 24 35 37 42 20 43 19 54 13 52 13 43 4 40 12 30 5 28 14 18 9 17Z',
    'M19 54 41 20 47 26 27 58ZM32 12 39 7 57 24 59 40 46 37Z'],
  splinter: ['M4 25 27 28 21 19 47 31 20 45 26 36 4 39Z',
    'M31 7 48 8 41 21ZM47 22 58 16 56 30ZM36 44 53 39 49 54ZM13 48 27 45 32 57Z'],
  salvage: [shell,'M32 12 39 25 49 29 38 35 32 49 26 35 15 29 25 25Z'],
  quarry: ['M10 19Q32 0 53 17L45 18 33 24 24 18ZM30 24 37 25 25 52 19 54Z',
    'M7 38 20 43 14 54 6 48ZM32 48 45 29 55 35 58 49 48 57 32 55Z'],
  conduct: [tear,'M36 9 18 39H29L25 56 47 31H35L44 20Z'],
  cautery: [flame,plus],
  permafrost: ['M28 5H36V25L52 16 56 23 40 32 56 41 52 48 36 39V59H28V39L12 48 8 41 24 32 8 23 12 16 28 25Z',
    'M19 8 32 15 45 8 40 20H24ZM5 28 17 26 17 38 5 36 12 32ZM59 28 47 26 47 38 59 36 52 32ZM19 56 32 49 45 56 40 44H24Z'],
  thermal: ['M32 5Q17 32 11 24Q0 41 15 53Q36 66 44 41L30 45 33 34Q44 22 32 5Z',
    'M43 6 47 22 58 16 52 28 62 32 48 35 43 54 39 36 26 31 39 23Z'],
  // Synergy and evolution.
  'storm-tide': [flash,'M8 41Q18 32 31 41T57 39Q49 55 31 49T6 51ZM12 53Q19 45 32 53T54 50Q47 60 32 58Z'],
  firestorm: [flame,'M12 32Q-6 55 35 53Q72 49 54 28Q58 42 36 44Q6 45 12 32Z'],
  shatterpoint: ['M13 21 30 4 28 22 17 39ZM41 11 55 25 49 49 37 56 45 28 36 28ZM9 34 23 43 17 52Z',
    'M35 3 19 34H31L23 60 43 25H34L42 9Z'],
  convergence: [wing+'M59 10 35 21 35 42 47 36 49 31 41 32 54 25 56 20 43 23 58 16Z',
    'M32 4 40 26 50 33 38 40 32 59 26 40 14 33 26 26Z'],
  quickening: ['M36 5 14 36H28L20 58 48 24H35L47 6Z',
    'M6 32Q5 11 28 5L18 17 22 18ZM57 28Q60 48 36 57L45 45 40 45Z'],
  'second-look': [eye,'M32 17A15 15 0 1 1 31.9 17ZM32 22 38 32 32 42 26 32Z',spark],
  'wide-draw': ['M4 23 14 18 24 48 17 52ZM14 14 27 10 33 49 25 50ZM31 8H45L42 49H35Z',
    'M48 13 60 19 49 54 41 51Z'],
  apex: ['M4 47 25 12 36 7 59 47 43 37 34 21 17 47ZM22 54 32 32 43 54Z',
    'M5 28 22 30 31 24 42 31 58 28 41 39 31 33 22 39Z'],
}

// Hammered detail inside the large silhouettes, kept clear of the cost.
const inlay: Partial<Record<Skill, string>> = {
  reachblade:'M18 45 38 29 24 48Z',
  finisher:'M32 15 34 31 32 35 30 31Z',
  crescendo:'M29 40 33 47 29 52 25 47Z',
  dash:'M36 19 52 31 39 44 45 31Z',
  slip:'M24 28 37 25 33 33Z',
  wake:'M34 14 43 26 36 23 32 31Z',
  slide:'M17 25 29 29 28 33 15 30Z',
  rush:'M46 30 33 46 37 32Z',
  drawcut:'M16 40 20 44 13 52 9 49Z',
  backdraft:'M30 38 41 26 40 34Z',
  counter:'M12 20 25 15 19 36 15 31Z',
  brace:'M29 22 35 22 32 39Z',
  mirror:'M31 22 36 32 31 39 26 32Z',
  shelter:'M41 12 46 11 54 18 46 16Z',
  gather:'M10 15H24V22H10ZM40 15H54V22H40Z',
  siphon:'M26 27Q20 28 19 36L24 35Z',
  remedy:'M29 29H35V35H29Z',
  quick:'M14 15 27 13 28 18 15 21Z',
  surge:'M40 28 33 38 35 29Z',
  carousel:'M15 30H23L18 47H11Z',
  pulse:'M28 22 30 31 28 36 25 31Z',
  aurora:'M22 44 34 46 42 41 40 48 24 49Z',
  backlash:'M31 24 36 43 32 51 27 43Z',
  fourth:'M36 30V42H30Z',
  fifth:'M21 32 45 29 49 32 45 35Z',
  crosscut:'M32 31 37 36 32 41 27 36Z',
  spin:'M29 30 32 21 39 32Z',
  iaido:'M15 41 21 47 13 53 8 49Z',
  risingcut:'M21 38 31 32 23 46 15 48Z',
  plunge:'M32 24 34 28 32 40 30 28Z',
  execution:'M17 44 21 44 31 33Z',
  sling:'M25 29 31 22 42 32 35 39Z',
  piercer:'M34 25Q48 25 58 32Q48 39 34 39Z',
  fragment:'M6 24H11V40H6Z',
  headhunter:'M30 5H34V13H30ZM30 50H34V59H30Z',
  critical:'M32 20 34 30 28 34 24 30Z',
  supercrit:'M25 29 30 36 25 43 20 36Z',
  redline:'M32 35 35 33 39 36 35 39Z',
  megacrit:'M32 16 36 30 32 35 28 30Z',
  relay:'M27 29 32 22 34 30 32 37Z',
  duplex:'M26 32 32 23 38 32 32 41Z',
  trinity:'M28 33 33 29 37 34 33 39Z',
  array:'M26 32 32 25 38 32 32 39Z',
  forester:'M9 34 21 39 16 31Z',
  splinter:'M12 30 37 32 18 35Z',
  salvage:'M14 23 27 14 32 11 36 18 31 16Z',
  quarry:'M12 20 24 11 37 12 33 17 26 15Z',
  conduct:'M23 18Q15 23 15 34L20 33Z',
  cautery:'M29 21H35V40H29Z',
  permafrost:'M25 32 32 22 39 32 32 42Z',
  thermal:'M19 30Q11 36 17 47L20 44Z',
  'storm-tide':'M32 22 26 33H32L39 26Z',
  firestorm:'M30 39 35 22 43 36Z',
  shatterpoint:'M34 22 27 31H35Z',
  convergence:'M26 32 32 25 38 32 32 39Z',
  quickening:'M29 26 35 19 32 29Z',
  'wide-draw':'M48 30 53 25 55 31 52 36Z',
  apex:'M28 30 32 25 36 30 32 34Z',
}

const cut = 'fill-rule="evenodd" stroke="#151327" stroke-width="1.6" stroke-linejoin="round"'
function impression(id: Skill, enamelColour: string) {
  const [light, enamel, gold = inlay[id]] = dies[id]
  return `<path fill="#fff2cd" d="${light}"/><path fill="${enamelColour}" d="${enamel}"/>${gold ? '<path stroke-width="1" fill="#ffb448" d="'+gold+'"/>' : ''}`
}

export function engraving(id: Skill) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" ${cut}>${impression(id, 'var(--hue)')}</svg>`
}

// Mint the inlay only for a learned skill. Gear, level cards and the combat
// HUD can have the same identifiers, but keep their own illustrations.
export function studyMedal(id: Skill) {
  const hue = BRANCHES.find(branch => branch.ids.includes(id))!.color
  return `<circle cx="32" cy="32" r="30" fill="#503627" stroke="#ffe0a2" stroke-width="2"/>
    <path d="M5 22A29 29 0 0 1 36 3L33 8Q18 7 11 22ZM59 40A29 29 0 0 1 29 61L39 53Z" fill="#ffcc70"/>
    <circle cx="32" cy="32" r="26" fill="#111d2a" stroke="${hue}" stroke-width="1.8"/>
    <path fill="#fff1b7" d="M30 4 32 2 34 4 32 7ZM3 32 5 30 7 32 5 34ZM57 32 59 30 61 32 59 34ZM30 60 32 57 34 60 32 62Z"/>
    <g transform="translate(6 6)scale(.8125)" ${cut}>${impression(id,hue)}</g>`
}
