// Liv’s six glazes. The outer band stays visible under the meal. Only a
// finished breakfast reveals its painted centre on the kitchen shelf.
const cream = 'fff6d8'
const ice = 'd3fbff'
const gold = 'ffc866'
const ink = '20203a'
const white = 'ffffee'
const p = (c: string, d: string) => `<path fill="#${c}" d="${d}"/>`
const l = (c: string, w: number, d: string) =>
  `<path fill="none" stroke="#${c}" stroke-width="${w}" stroke-linecap="round" d="${d}"/>`
const dot = (c: string, r: number, x = 0, y = 0) => `<circle fill="#${c}" r="${r}" cx="${x}" cy="${y}"/>`
const g = (tx: string, art: string) => `<g transform="${tx}">${art}</g>`
const repeat = (n: number, art: string) =>
  Array.from({ length: n }, (_, i) => g('rotate(' + i * (360 / n) + ')', art)).join('')
const spark = (x: number, y: number, size: number) =>
  g(`translate(${x} ${y}) scale(${size})`, p(white, 'M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z'))

// Brushstrokes round a wheel. Simple colour blocks and the dark fired edge
// keep each crest legible at the 40 px size of a shelf button.
const bands = [
  ['126670', '9ff1e3', 'M-19-74Q-13-83-2-77L-1-73Q-10-79-19-74ZM0-76Q7-85 20-74L6-78 3-73Z'],
  ['8b3c27', 'ffcb47', 'M-14-78-7-82H7L14-78 7-73H-7ZM17-76 21-79 24-75 21-72Z'],
  ['254e8a', 'd5faff', 'M-20-74-10-80-2-75Q6-85 18-75L5-78-2-72-9-76Z'],
  ['145846', 'f4e589', 'M-14-79Q-6-82-2-74-12-72-14-79ZM0-74Q5-82 14-79 11-71 0-74ZM17-74 20-79 24-75 20-72Z'],
  ['653054', 'ffcc69', 'M-19-73 0-82 18-73 0-78ZM-6-75 0-78 6-75 0-72Z'],
  ['193963', '76ecd9', 'M-18-74Q-6-85 3-77L15-74Q7-73 1-74-8-80-18-74ZM16-76 18-80 22-75 19-72Z'],
] as const

/** Shared perspective-neutral ceramic, centred at (0,0) with radius 89. */
export function pottery(i: number, centre = false) {
  const pattern = bands[i]
  const glaze = pattern?.[0] ?? '457c7a'
  return dot('362630', 89) + dot('9b7572', 87.6, 0, 1) + dot(cream, 86.8, 0, -1) +
    dot(glaze, 84.4) +
    (pattern ? repeat(12, p(pattern[1], pattern[2])) : l('9ce4cb', 3, 'M-77-15A78 78 0 0 1 77-15M-75 22A78 78 0 0 0 75 22')) +
    dot(gold, 71) + dot('ac8576', 68.5) + dot('f9e3be', 67, 0, 1.2) + dot(cream, 64.5, 0, 2) +
    (centre && pattern ? painting[i]() : '') +
    p('fffee5', 'M-74-41Q-53-81-12-85L-34-76Q-55-68-74-41ZM-82-28Q-79-39-71-43L-80-26Z') +
    p('fffbdd', 'M62 57Q45 76 25 78L41 73ZM-36-61Q-20-71-3-70L-16-67Z') +
    spark(-55, -65, .68)
}

function swallow() {
  return dot('ffd677', 36, 10, -14) + dot('ff9958', 27, 21, -11) +
    p('57c4c0', 'M-57 21Q-19 13 9 28T58 18Q38 58-2 59T-57 21Z') +
    p('14828a', 'M-51 26Q-20 21-3 35L16 39Q-13 41-24 34ZM-26 48Q-5 41 18 44L40 40Q16 57-1 57Z') +
    p(ink, 'M-52 35-20 1Q-33-2-51-28L-28-17-37-29-8-17Q-22-32-14-61 8-47 15-15 30-28 43-16L59-11 42-7Q32 17-11 14L-36 51-29 20Z') +
    p('156988', 'M-16-54Q3-39 6-20L-8-29 3-13-13-24ZM-46-24-20-6-11-8-13-15-3-3-18-1ZM-31 16-2-3 23-8-6 7Z') +
    p('93ede0', 'M-14-56Q1-43 7-28L-5-41ZM-13-20 7-9-5-11Z') +
    p(white, 'M-15 12Q8 6 22-6L36-4Q22 15-15 12Z') +
    p('f25c3c', 'M17-5 42-9Q34 7 28 7Z') + dot(white, 2.5, 34, -15) +
    p(cream, 'M-27 30 3 35-11 35ZM17 47 44 38 25 47Z')
}

function bee() {
  return dot('ffdfa0', 51) +
    p('f6ae48', 'M-48-14-35-22-22-14V1L-35 9-48 1ZM3 40 14 33 25 40V52L14 58 3 52ZM31-40 42-33V-20L31-13 20-20V-33Z') +
    g('rotate(-27)', l(ink, 3.5, 'M26-3Q21-27 40-30M30-1Q41-22 52-14') +
      dot(ink, 4, 41, -30) + dot(ink, 4, 53, -14) +
      p(ink, 'M-58 7-46 2Q-22-29 6-13 23-22 26-9 50-8 47 10 44 21 29 20L19 32 19 21Q11 19 4 26L-8 36-4 24Q-36 27-48 12Z') +
      p('ffb01c', 'M-44 6Q-41-3-32-6L-32 19Q-41 15-44 6ZM-20-10-11-12Q-15 1-8 20L-20 20Q-25 3-20-10ZM1-10 12-10Q8 1 14 16L4 18Q-1 4 1-10Z') +
      p(cream, 'M-40 1-32-5V1ZM-21-9-11-11-13-5-22-2ZM1-8 12-9 10-5 0-4Z') +
      p('155475', 'M1-9C-48-14-35-59-11-43L1-27C6-57 36-43 23-19L10-9Z') +
      p('9ee4e9', 'M-6-15C-44-24-20-54-9-32L1-11ZM6-12C0-36 15-47 21-31Q23-21 6-12Z') +
      p(white, 'M-3-15-20-30-10-16Q-32-28-18-39L-10-36ZM10-19 8-31Q16-42 19-31Z') +
      dot(white, 3.6, 38, .5))
}

function beacon() {
  return dot('70ccd9', 61.5) + dot('ffdf80', 17, 26, -28) +
    p(white, 'M-54-23-44-32Q-35-44-23-34L-13-29ZM16 1Q31-12 38-5L59-6 45 0Z') +
    p('2e789e', 'M-59 8Q-42 0-21 10T60 4Q51 56 1 60-47 60-59 8Z') +
    p('183356', 'M-50 30-27 16 17 7 37 25 54 28Q33 49 9 42ZM-23 51 18 42 39 44Q31 54 10 59Z') +
    p('e94b2c', 'M-26 21-15-32H5L17 21ZM-24-34-5-53 13-34Z') +
    p('9e3042', 'M-5-52 13-33H5ZM0-31 5-32 17 21H4Z') +
    p(white, 'M-19-11 9-24 12-10-22 6ZM-25 14 13-3 16 8-16 21H-26Z') +
    p('122f4e', 'M-24-35H13V-30H-24ZM-24-21H13V-16H-24ZM-10 21V10Q-6 3-2 10V21ZM-8-8H-3V0H-8Z') +
    p('ffca54', 'M-17-30H7V-21H-17Z') + spark(-6,-26,1.3) +
    p('bcffef', 'M-51 21Q-33 10-22 28L-13 27-23 35Q-38 15-51 21ZM-30 43Q-16 32 13 37L43 31Q19 43-9 40ZM18 47 33 44 24 49Z')
}

function berry() {
  const leaf = p('1b744a', 'M0 0Q-30-1-33-25-10-30 0 0Z') +
    p('98c43d', 'M0 0-32-24Q-9-31 0 0Z')
  const fruit = p('b71c3a', 'M0-16C-17-25-27-7-18 7L0 29 18 7C28-7 16-25 0-16Z') +
    p('fa4431', 'M0-16Q11-21 14-9 14 9-3 19-25-2-13-14Z') +
    p('15724a', 'M-18-21-7-21-4-31 3-22 18-21 10-16 15-10 3-12 0-7-6-14-16-10-11-18Z') +
    p('fff09d', 'M-12-6H-8L-11 0ZM-4-3H0L-2 3ZM6-6H10L8 0ZM-6 5H-2L-4 11ZM5 4H9L7 10ZM-1 13H3L1 18Z')
  return dot('f9d996', 53) + l('1c6034', 4, 'M-44 34Q-11 6-6-39L5-54M-21 6Q-6-12 24-25') +
    g('translate(-12 -3) rotate(24)',leaf) + g('translate(2 -29) rotate(110) scale(.8)', leaf) +
    g('translate(16 28) rotate(154) scale(.82)',leaf) +
    g('translate(29 -7) rotate(-23) scale(.94)', fruit) +
    g('translate(-10 16) rotate(16) scale(1.37)', fruit) +
    g('translate(-30 -32)',repeat(5, dot(white,7,0,-9)) + dot('eb8d1b',6))
}

function star() {
  return dot('5d355d', 61.5) +
    p('d46061','M-58-9Q2-3 61-6 51 49 4 59-42 57-58-9Z') +
    p('ffae62','M-56 12Q-18 22 58 7L45 35-39 40Z') +
    p('401f4c','M-56 20-36 12-9 34 31 16 56 23Q29 62 0 61-43 57-56 20Z') +
    p('90395f','M-50 24-36 14-19 33ZM8 30 31 17 46 26Z') +
    p('f78e43','M0-61 10-23 37-41 21-13 56-8 21-2 37 26 9 9 0 53-10 10-37 26-21-2-56-8-21-13-37-41-10-23Z') +
    g('translate(0 -8)',repeat(4, p('ffed86','M0-51 10-14 32-30 12-6 0 0Z') +
      p(white,'M0-51V1L-10-9Z')) + spark(-42, -16, .6) + spark(42, 17, .7))
}

function moons() {
  return dot('192959', 61.5) +
    p('514397','M-57 14Q-23-22 27-40L41-41Q20-12-13 17L-40 41Z') +
    p('ffb235','M5-51C-23-46-25-7 4 7Q17 14 33 11C13 49-33 48-49 14-62-21-36-54 5-51Z') +
    p('ffed9f','M3-51C-46-43-61 14-22 33-61 19-69-49 3-51ZM-16-26Q-14 12 26 12L9 18Q-21 12-16-26Z') +
    p('56cbe8','M-8 51Q29 36 29 6 32-23 3-39C32-45 56-18 53 5 51 33 26 56-8 51Z') +
    p(ice,'M4-39Q53-33 51 12C56-15 16-39 4-39ZM-7 51Q26 37 29 10L32 16Q26 40-7 51Z') +
    spark(5,-9,1.42) + spark(-34,-13,.72) + spark(11,28,.62) + spark(40,8,.6)
}
const painting = [swallow, bee, beacon, berry, star, moons]

export function housePlate(index: number): string {
  const i = Number.isInteger(index) && index >= 0 && index < bands.length ? index : -1
  return '<svg class="loot-icon" xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
    g('translate(90 90)', pottery(i, true)) + '</svg>'
}

// Small ingredient silhouettes help identify recipes before the porcelain is painted.
const marks = [
  '<path fill="#8ad996" d="M25 42Q22 18 42 13Q45 34 25 42Z"/><path fill="#def5a9" d="M25 42Q8 38 12 23Q27 22 25 42"/><path d="M24 45L37 21M25 43L17 30" stroke="#15493a" stroke-width="2"/>',
  '<path fill="#ffa744" stroke="#fdd592" stroke-width="2" d="M15 42V28Q6 21 15 15Q29 8 41 16Q49 21 41 28V42Z"/><path fill="#ffeac1" d="M19 38V25Q11 19 24 17Q45 15 37 25V38Z"/><path fill="#e58e1a" d="M23 33Q17 29 28 20Q40 31 33 34Q28 38 23 33Z"/>',
  '<path fill="#da8346" d="M10 31Q13 14 29 16T46 33Q45 44 26 42Q11 41 10 31Z"/><path fill="#ffd37e" d="M11 30Q17 10 33 16T45 34Q22 41 11 30Z"/><path fill="#b05a32" d="M17 28Q19 18 26 17L22 27ZM27 29Q27 20 34 18L32 28Z"/>',
  '<path fill="#f4624f" d="M28 20Q6 13 14 30T29 45Q39 39 42 26Q43 13 28 20"/><path fill="#a2e584" d="M29 15Q33 10 41 10L36 18L43 22L30 21L27 27L23 20L13 19L22 16L18 10Z"/><path stroke="#fff299" stroke-width="3" d="M21 25V29M35 25V29M27 33V37"/>',
  '<path fill="#f74d47" d="M28 20C10 10 7 28 18 41Q22 47 28 43Q38 49 43 32Q49 11 28 20Z"/><path fill="#a8d75c" d="M30 17Q29 6 42 10Q41 18 30 17"/><path stroke="#ffe0a2" stroke-width="3" fill="none" d="M29 24Q30 19 24 11M20 24Q16 25 18 31"/>',
  '<path fill="#c3854d" stroke="#ffc37c" stroke-width="2" d="M16 40C4 27 30 1 41 16C53 31 26 54 16 40Z"/><path fill="none" stroke="#4b2940" stroke-width="4" d="M15 40Q30 39 28 27T41 16"/>',
]
export const ingredient = (i: number) => '<svg aria-hidden="true" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#14373c" stroke="#a27e52" stroke-width="2"/>' + marks[i] + '</svg>'
