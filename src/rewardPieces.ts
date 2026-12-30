// Shared by the field inventory, the rotating 3D plaques and the return screen.
// Keep every illustration a 64-unit SVG fragment. There are no paint-server
// ids, page styles or references to resolve when a plaque becomes a texture.
export function paint(color: string, d: string) {
  return `<path fill="#${color}" d="${d}"/>`
}

export function group(transform: string, art: string) {
  return `<g transform="${transform}">${art}</g>`
}

export function radial(count: number, motif: string) {
  return Array.from({ length: count }, (_, i) => group(`rotate(${(i * 360) / count} 32 32)`, motif)).join('')
}

export function pair(half: string) {
  return half + group('translate(64 0) scale(-1 1)', half)
}

export function disc(color: string, radius: number, x = 32, y = 32) {
  return `<circle fill="#${color}" cx="${x}" cy="${y}" r="${radius}"/>`
}

// A glint is cut into the lit edge. Preserve the silhouette at 20 px.
function glint(x: number, y: number, size = 1) {
  return group(`translate(${x} ${y}) scale(${size})`, paint('fffde4', 'M0-8 1.5-1.6 7 0 1.5 1.4 0 8-1.3 1.4-7 0-1.3-1.6Z'))
}

function stroke(color: string, w: number, d: string) {
  return `<path fill="none" stroke="#${color}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`
}

function gem(x: number, y: number, size = 1, hue = '1cbdc0', light = '89ffee') {
  return group(`translate(${x} ${y}) scale(${size})`,
    paint('38212b', 'M0-10 9 0 0 10-9 0Z') +
    paint('eda74f', 'M0-9 8 0 0 9-8 0Z') +
    paint('fff4a8', 'M-8 0 0-9 8 0 0-5Z') +
    paint('12253e', 'M0-6 5 0 0 6-5 0Z') +
    paint(hue, 'M0-5 4 0 0 4-4 0Z') +
    paint(light, 'M0-5 1-1-4 0Z'))
}

// Bedroll, map tube, webbing and the brass compass clasp on Liv's field pack.
const pack =
  stroke('301c1b', 6, 'M22 13V8Q22 4 27 4H37Q42 4 42 8V13') +
  stroke('df9852', 2, 'M21 10V7Q21 3 26 3H38Q43 3 43 7V10') +
  paint('311b17', 'M8 24 16 15 50 14 56 26 60 28 62 49 58 54 53 54 48 61 19 62 12 59 9 54 4 53 2 50 3 29Z') +
  paint('a9522b', 'M5 32 12 28 10 51 4 49ZM51 27 58 29 60 50 52 50ZM12 19 51 20 51 54 46 58H18L13 55Z') +
  paint('613027', 'M12 29 32 40 51 29V53L45 56 33 49 18 58 13 54ZM4 37 10 40V48H4ZM55 37 60 35V48H54Z') +
  paint('e19249', 'M3 30 13 27 10 36 4 35ZM52 29 59 28 60 34 54 36ZM12 19 52 19 53 31 32 42 11 31Z') +
  paint('b15f32', 'M12 23 48 23 52 30 31 39 15 31Z') +
  paint('ffc878', 'M14 24 33 23 17 26 14 29ZM5 30 9 29 4 34ZM12 30 32 38 51 30 32 40Z') +
  paint('163133', 'M4 13Q5 7 13 7H52Q61 7 60 15L59 20Q58 25 51 24H11Q4 24 4 18Z') +
  paint('398581', 'M7 11 13 9H53L57 12 56 19 52 21H10Q4 19 7 11Z') +
  paint('1a5354', 'M9 10Q15 12 11 21H51Q49 13 55 10L45 17 14 18Z') +
  paint('98e1c2', 'M7 15Q6 10 11 10L51 9 43 12 12 12ZM6 16 11 18 11 21Z') +
  pair(paint('482320', 'M14 7 20 6 22 17V34L18 39 14 34Z') +
    paint('bb6838', 'M15 7 19 7 20 17 20 32 17 35Z') +
    paint('ffde87', 'M13 16H22V23H13ZM16 26H18V28H16Z') + paint('5a3020', 'M15 18H20V21H15Z')) +
  paint('c96d35', 'M18 45Q32 37 46 45V54L42 57 23 58 18 55Z') +
  paint('f6ae57', 'M18 45 32 39 46 45 32 48ZM17 47 20 50 20 55Z') +
  stroke('884020', 1.6, 'M20 48Q32 52 44 48M23 56H41') +
  gem(32, 36, 1.26) + glint(24, 11, .65)

// Read the same blue Algiz rune as on the field. The bottom bevel is
// deliberately heavier than the rim to show the thickness of the stone.
const profileRune =
  group('rotate(11 32 32)',
    paint('06162e', 'M7 15 29 2H36L56 14 59 18V46L55 52 35 63H29L8 51 5 46V19Z') +
    paint('2566a6', 'M8 39 33 47 56 39V46L52 51 33 61 28 60 8 48Z') +
    paint('61caff', 'M9 15 29 3H34L54 14 56 18V42L53 45 34 56H29L8 44 7 41V19Z') +
    paint('1b345b', 'M10 18 31 6 53 17V41L31 53 10 41Z') +
    paint('122644', 'M12 39 32 9 51 18V39L32 51Z') +
    paint('386895', 'M10 18 31 6 18 17 12 37ZM33 53 51 38 52 41ZM31 56 34 56V60L31 61Z') +
    stroke('458eb8', 1.2, 'M14 36V20L31 11 49 20V36M14 39 31 48 49 39') +
    paint('ebfcff', 'M9 15 29 3 34 4 14 15 8 30 7 19ZM54 32 56 19 58 23 56 33ZM21 51 31 54 39 53 32 57Z') +
    stroke('2876bd', 7, 'M31 13V44M19 18 31 31 43 18') +
    stroke('d8ffff', 3.8, 'M31 13V44M19 18 31 31 43 18') +
    paint('ffffff', 'M31 23 33 29 40 31 33 32 31 40 29 32 22 31 29 29Z')) +
  glint(49, 15, .95) + glint(7, 45, .6)

function coinEdge(x: number, y: number) {
  return group(`translate(${x} ${y})`,
    paint('813820', 'M-18 0Q-16-9 0-9T18 0V6Q14 13 0 13T-18 7Z') +
    paint('da7a21', 'M-17 1Q0 9 17 1V6Q0 16-17 6Z') +
    paint('ffcc55', 'M-15 2-5 5V10L-15 7ZM5 6 9 5V10L5 11Z') +
    paint('fff3ab', 'M-13 3-10 4V8L-13 7Z') +
    paint('ffc550', 'M-18 0Q-15-8 0-8T18 0Q15 7 0 7T-18 0Z') +
    paint('fff2a1', 'M-18 0Q-13 5 3 4L13 3Q10 7-1 7T-18 0Z'))
}

const coins = coinEdge(25, 49) + coinEdge(22, 40) + coinEdge(21, 31) +
  disc('782d18', 20, 42, 34) + disc('f6972b', 20, 41, 31) +
  disc('ffe178', 19, 40, 29) + disc('b15819', 16, 40, 29) + disc('f7af24', 14.5, 40, 29) +
  paint('ffe875', 'M28 34Q22 20 38 15L47 16Z') +
  paint('fff8b4', 'M21 29A19 19 0 0 1 57 20Q31 3 21 29ZM47 46 58 33Q59 42 47 46Z') +
  paint('9a4719', 'M40 16 44 26 54 30 45 33 40 43 36 33 27 30 36 26Z') +
  paint('fff8b9', 'M40 15 43 26 52 29 43 31 40 41 37 31 28 29 37 26Z') +
  paint('d88518', 'M40 29V16L43 26ZM40 29 52 29 43 31 40 41ZM40 29 28 29 37 26Z') +
  glint(27, 16, 1.2) + glint(9, 44, .6)

function pine(x: number, y: number) {
  return group(`translate(${x} ${y}) rotate(-28)`,
    paint('3a201b', 'M0-10H29Q40 0 29 10H0Z') +
    paint('9f4f29', 'M0-8H29L32-4 23-3 32-2 30 5 4 8Z') +
    paint('dc7f36', 'M0-8H29L27-5 11-2 9 3 23 1 7 6Z') +
    paint('ffc675', 'M5-8H29L9-5Z') +
    disc('64351f', 9.5, 0, 0) + disc('ffe09a', 8, 0, 0) +
    stroke('b56736', 1.5, 'M2 0Q0-3-2 0Q-2 4 2 3Q6 2 5-2Q4-6-2-5T-6 1M-3 5 0 3'))
}

const wood =
  pine(14, 43) + pine(19, 28) + pine(27, 49) +
  paint('241d21', 'M29 12 36 8 55 43 48 48Z') +
  paint('9cbea7', 'M30 11 35 8 53 44 49 46Z') +
  paint('faf1ba', 'M30 11 35 8 41 21 38 24ZM46 40 51 39 53 44 49 46Z') +
  stroke('975126', 1.4, 'M41 32 46 29M42 35 48 32')

const stone =
  paint('28323d', 'M1 43 9 17 32 6 48 10 57 27 62 44 53 50 45 57 16 57Z') +
  paint('677787', 'M3 42 11 19 43 12 55 26 47 37 52 45 16 55Z') +
  paint('9dabb3', 'M4 42 11 19 32 8 46 12 53 22 33 30 18 27 14 39ZM22 48 35 34 51 28 44 35 23 52Z') +
  paint('d1d8d2', 'M10 19 32 8 46 12 31 16 27 23 18 27ZM15 29 11 40 4 42ZM48 37 56 29 57 34Z') +
  paint('525c70', 'M3 42 18 38 25 44 16 54ZM34 32 48 25 46 30 36 34ZM34 47 45 38 46 43 38 52 21 54Z') +
  paint('f9f1d9', 'M10 19 32 8 24 14ZM17 27 28 25 24 29ZM28 43 35 34 46 30 35 37ZM52 22 48 16 42 19Z') +
  paint('2b3541', 'M43 11 36 18 37 21 29 28 39 22 38 18ZM19 28 23 32 20 38 26 33ZM15 52 23 48 31 53 19 57Z') +
  paint('98a9af', 'M5 49 14 45 22 48 15 54 6 53ZM44 52 49 43 59 41 61 49 54 54Z') +
  paint('ebe6d9', 'M6 49 12 45 20 47 16 49ZM45 49 49 43 59 41 54 46Z')

function ore(gold: boolean) {
  const edge = gold ? 'ffbc44' : '9acbe2', light = gold ? 'fff9ad' : 'edffff'
  const ore = gold ? 'cb741b' : '497493'
  return paint('192b39', 'M3 43 7 27 16 23 19 12 34 6 48 14 49 27 57 30 62 48 50 53 21 59 6 55Z') +
    paint('5d6472', 'M4 43 8 27 20 25 38 11 46 15 47 31 57 31 61 45 55 49 30 52Z') +
    paint('a3bac7', 'M7 30 18 26 24 28 8 35ZM26 14 38 10 44 15 41 20ZM46 33 54 30 59 34 57 38ZM8 52 20 49 23 54 12 55Z') +
    paint(ore, 'M12 42 7 22 12 15 22 17 29 36 37 28 48 6 57 12 49 33 41 41 29 51ZM44 56 49 42 56 40 59 49Z') +
    paint(edge, 'M7 22 13 16 21 17 25 36 16 39ZM28 41 48 7 51 19 38 40 32 45ZM45 53 49 43 56 40 54 49Z') +
    paint(light, 'M7 22 13 16 21 17 16 22ZM11 24 15 23 17 35ZM32 40 48 7 50 13ZM46 52 49 43 55 41Z') +
    (gold ? paint('753413', 'M12 50 17 32 25 29 24 8 36 2 42 9 36 36 24 47Z') +
      paint(ore, 'M13 50 17 34 27 29 25 10 36 3 41 10 36 33 25 44Z') +
      paint(edge, 'M15 48 19 34 27 29 25 10 36 3 34 29 30 34 22 40ZM37 25 41 9 34 9Z') +
      paint(light, 'M25 10 36 3 33 11ZM27 12 31 12 32 25ZM20 33 27 29 18 42Z') :
      paint('29425e', 'M14 44 18 23 28 16 39 26 30 45 20 50Z') +
      paint(edge, 'M14 44 18 23 28 16 35 26 25 41 21 48Z') +
      paint(light, 'M18 23 28 16 34 25 24 28ZM18 27 22 29 16 40Z')) +
    paint('394455', 'M3 42 12 36 29 44 40 36 48 42 44 55 24 59 8 54Z') +
    paint('8696a5', 'M4 42 12 36 29 44 40 36 48 42 30 49 15 45 10 51Z') +
    paint(edge, 'M30 48 40 36 47 42 36 42ZM21 56 28 49 40 52 33 53 30 57ZM5 42 12 37 13 41Z') +
    glint(gold ? 37 : 27, gold ? 10 : 20)
}

const scrap =
  group('rotate(-27 32 32)',
    paint('5c2f25', 'M6 5H23L26 13 20 21 22 45 11 54 4 44 10 30 6 26Z') +
    paint('cf6b30', 'M8 7H21L23 14 15 18 18 41 11 48 10 15Z') +
    paint('ffbf78', 'M8 8H20L9 12ZM10 15 14 18 16 34Z')) +
  paint('4c3538', 'M4 37 40 8 56 5 60 17 47 26 51 46 20 57 6 47Z') +
  paint('ae5937', 'M7 35 40 7 55 5 47 18 20 48 6 44ZM49 21 57 18 60 33 53 47Z') +
  paint('ffc47c', 'M18 28 37 9 55 5 46 9ZM53 26 57 19 59 31Z') +
  group('translate(-4 7) rotate(13 32 32)',
    radial(8, paint('5d708a', 'M26 9 27 4 37 4 38 14Z') + paint('bdd3d9', 'M27 8 27 4 36 4 32 7 30 10Z')) +
    disc('344357', 22) + disc('93aabe', 21, 32, 30) + disc('d8e6e3', 17, 32, 31) +
    disc('41506a', 15) + disc('687880', 13) + disc('4f2c23', 9) +
    paint('e88941', 'M22 27 31 21 41 26 42 37 32 43 22 37Z') +
    paint('78361e', 'M23 36 32 39 41 27V36L32 43Z') +
    paint('fbd497', 'M22 27 31 21 41 26 34 28 26 31Z') +
    disc('29212c', 5)) +
  glint(15, 23, .85)

const essence =
  paint('2a163a', 'M7 41 10 15 18 21Q19 9 40 1Q36 14 41 24L52 12Q53 28 58 34Q62 55 35 63Q11 61 7 41Z') +
  paint('6834b4', 'M9 39 11 20 19 29Q15 13 38 2Q32 18 40 26L52 14Q55 28 57 38Q55 58 32 61Q7 56 9 39Z') +
  paint('ac60f4', 'M11 22 20 39Q13 18 35 6Q22 20 36 34L52 17Q44 32 54 35Q57 55 33 60Q6 55 11 22Z') +
  paint('dc97ff', 'M13 33 22 40Q19 25 31 16L35 39Q42 38 52 29Q44 37 49 43Q47 55 33 58Q17 55 13 33Z') +
  paint('f3cfff', 'M22 37Q21 24 30 15L27 29ZM26 49 33 28 43 45 33 59Z') +
  paint('fffcfe', 'M25 46 33 33 36 42 33 55Z') +
  paint('dbaaff', 'M4 29 5 14 8 24ZM42 16 46 6 45 13ZM59 29 61 20 62 25Z') +
  glint(47, 22, .72) + glint(17, 51, .65)

const echoes =
  paint('473170', 'M29 3Q14 12 9 26 4 19 12 9Q3 13 2 31L10 47Q19 55 29 61L51 55 59 41 61 17 54 22Q43 3 29 3Z') +
  paint('9057ce', 'M26 4Q13 21 23 26L45 34 33 61Q9 49 9 29L5 36Q5 14 26 4ZM38 9Q51 17 49 36L59 24 58 44 47 54 45 41Z') +
  paint('df9cff', 'M24 7Q5 33 31 55L18 50Q1 23 24 7ZM35 61 57 36 49 51Z') +
  paint('3a2464', 'M16 28Q24 10 32 7Q47 15 49 27L46 42 39 45 39 50 31 55 25 51 25 44 18 41Z') +
  paint('b393f4', 'M17 29Q18 19 31 10Q49 21 47 31L44 39 37 42 37 49 31 52 26 48 26 40 19 38Z') +
  paint('dbe0ff', 'M17 31Q19 19 32 10V47L29 37 24 40 20 37Z') +
  paint('ffffff', 'M21 23Q23 16 32 10L30 24Z') +
  paint('472960', 'M20 28 30 32 28 36 23 36ZM34 32 45 28 40 36 35 36ZM30 41 32 36 34 41Z') +
  paint('eefbff', 'M28 43H30V51H28ZM32 45H34V51H32ZM36 44H38V49H36Z') +
  glint(43, 13, .8)

// The bench's fitting kit is a bronze spanner and screwdriver, not another
// gear. A dismantled clockwork movement is the separate precision material.
const fittings =
  group('rotate(-45 32 32)',
    paint('141b24', 'M29 2H36V36L41 40V61H22V40L29 37Z') +
    paint('8d9fa9', 'M29 1H35V41H29Z') + paint('e2f6ff', 'M29 1H32V38H29Z') +
    paint('af5e2c', 'M21 36H42V42H39V59L36 62H27L24 59V42H21Z') +
    paint('e6a651', 'M22 37H41V40H22ZM27 41H34V57H27Z') +
    paint('ffdfa0', 'M23 37H32V39H23ZM26 43H29V56H26Z')) +
  group('rotate(45 32 32)',
    paint('38201b', 'M17 16Q17 5 26 1V16H38V1Q55 13 40 29V50L44 56 39 64H25L20 56 24 48V29Z') +
    paint('b46a26', 'M18 15Q18 7 25 3V16H39V3Q51 17 38 27V49L42 55 38 62H26L22 56 26 49V27Z') +
    paint('f0b858', 'M18 14 25 5V18H39L42 10 46 15 36 25 35 48 31 51 24 57 27 49V25Z') +
    paint('fff0ae', 'M19 11 25 4 22 17 28 23 25 19ZM28 25H31L29 48 27 51ZM38 18 42 13 43 21Z') +
    stroke('834723', 2, 'M32 29V47') +
    disc('fff0a7', 5.2, 32, 55) + disc('222b33', 3.8, 32, 55)) + glint(39, 13, .85)

const precision =
  disc('26303b', 25, 30, 34) + disc('849eb2', 23, 30, 32) + disc('192832', 20, 30, 32) +
  disc('395571', 17, 30, 32) +
  group('translate(-2 0)', radial(4, paint('b2cfe3', 'M29 9H35V33H29Z') + paint('e6ffff', 'M29 10H31V29H29Z'))) +
  disc('2d3e50', 11, 30, 32) + disc('87e3f2', 8, 30, 32) + disc('0e647f', 5, 30, 32) +
  paint('d6fafd', 'M6 38Q0 14 25 9L29 12Q11 14 6 38Z') +
  paint('d79345', 'M40 1H51L41 13H31ZM51 24 57 10 63 17 59 32 53 34Z') +
  paint('ffe095', 'M40 1H51L39 7 31 13ZM53 18 58 11 60 14Z') +
  group('translate(45 43) scale(.63) translate(-32 -32)',
    radial(6, paint('dc943c', 'M25 14V5H39V14Z')) + disc('784423', 23) + disc('ffc86c', 21, 32, 30) +
    disc('b65921', 16) + disc('1b343e', 12) + disc('8ed5ea', 8) +
    paint('fff5c3', 'M12 30Q19 3 43 13L39 19Q28 11 12 30Z')) +
  glint(19, 16)

function spool(silk: boolean) {
  const rim = silk ? '824f39' : '396582', metal = silk ? 'e7a65a' : '8fcfe4', trim = silk ? 'ffe39b' : 'dbf8fc'
  const dark = silk ? '5a2a82' : '8b3920', tone = silk ? 'ad60df' : 'd97936', light = silk ? 'eca8ff' : 'ffc473'
  return group(silk ? 'rotate(27 32 32)' : 'rotate(-18 32 32)',
    paint(rim, 'M9 49Q32 37 55 49V55Q32 68 9 55Z') +
    paint(metal, 'M9 47Q32 37 55 47V51Q32 62 9 51Z') +
    paint(trim, 'M9 47 28 51 45 50 32 56 9 51Z') +
    paint(dark, 'M14 11H50V49Q32 55 14 49Z') +
    (silk ? paint(tone, 'M15 14 48 16 42 42 29 51 14 46 29 38 13 44 14 36 28 29 15 32Z') +
      paint(light, 'M16 19 39 24 14 29 26 24ZM14 34 44 25 36 31 14 40ZM18 47 43 35 29 47Z') +
      paint('fff1fd', 'M16 35 32 30 18 36ZM19 47 34 40 27 44Z') :
      [16, 23, 30, 37, 44].map(y => group(`translate(0 ${y})`,
        paint(tone, 'M12-1Q33 5 52-1V5Q32 11 12 5Z') +
        paint(light, 'M12 0 46 2 28 6 13 3Z') + paint('ffecd0', 'M17 1 27 2 22 5 16 3Z'))).join('')) +
    paint(rim, 'M9 9Q32-4 55 9V16Q32 26 9 16Z') +
    paint(metal, 'M9 9Q32-3 55 9V12Q32 21 9 12Z') +
    paint(trim, 'M9 9Q31-3 51 8Q28 4 17 9L22 14 10 12Z') +
    paint('27313c', 'M23 9Q32 4 41 9Q33 14 23 9Z')) +
    (silk ? stroke(light, 2.4, 'M31 55Q48 62 54 46Q56 38 60 38') : stroke(light, 2.8, 'M28 52Q10 61 5 42V35')) +
    glint(silk ? 46 : 14, 11, .8)
}

const alloy =
  paint('582e2d', 'M3 32 29 10 51 10 61 28 58 39 34 57 6 49Z') +
  paint('c87944', 'M6 32 31 13 50 12 59 28 57 37 32 55 6 48Z') +
  paint('eda46c', 'M7 32 31 13 50 12 32 37ZM28 48 57 21 56 30 32 53Z') +
  paint('ffd9ac', 'M6 32 30 12 51 11 31 37Z') +
  paint('fcf5dd', 'M7 32 30 12 38 12 23 30 32 36ZM35 43 51 18 55 20Z') +
  paint('8b3542', 'M7 36 31 40 31 53 7 46ZM24 27 32 22 32 17 35 20 43 19 36 24 35 30 31 26Z') +
  paint('fbb956', 'M9 41 29 44 29 47 9 45Z') + glint(50, 13, 1.15)

const core =
  group('rotate(8 32 32)', radial(6,
    paint('3f343d', 'M20 6 32 1 42 5 46 16 35 27 23 21Z') +
    paint('ad5f2d', 'M21 7 32 2 41 6 40 15 26 16Z') +
    paint('ffcc7c', 'M21 7 32 2 41 6 30 6 26 13Z') +
    paint('413342', 'M29 4H35L32 10Z'))) +
  disc('151d28', 22) + disc('fc6a22', 18) + disc('742f1c', 16) +
  paint('fc8a1f', 'M32 15 47 27 45 38 32 49 19 38 17 27Z') +
  paint('ffb72a', 'M32 15 47 27 32 32 19 38 17 27Z') +
  paint('ffe76b', 'M32 15 32 28 47 27 34 35 32 49 27 32 17 27 29 27Z') +
  paint('fffacf', 'M32 18 35 28 41 31 34 35 32 42 29 34 22 30 30 28Z') +
  glint(50, 17) + glint(14, 48, .7)

const token =
  paint('673620', 'M32 2 57 15 60 45 32 63 5 47 4 17Z') +
  paint('e6a246', 'M32 2 57 15 58 43 32 59 5 43 5 16Z') +
  paint('fff0a1', 'M5 16 32 2 57 15 33 8 10 19 5 43ZM31 55 57 40 32 59Z') +
  paint('47252a', 'M32 8 53 18 53 40 32 54 11 41 11 19Z') +
  paint('16605f', 'M32 11 50 20 51 39 32 51 13 40 13 21Z') +
  paint('0d343c', 'M32 11 50 20 51 39 32 51Z') +
  paint('edb86a', 'M10 31 32 15 54 31 32 47Z') +
  paint('fff0bc', 'M10 31 32 15 54 31 32 24Z') +
  paint('1c1b29', 'M14 31 32 20 50 31 32 42Z') +
  disc('3ebcb3', 8, 32, 31) + disc('165a65', 5, 32, 31) + disc('d8fff8', 3, 29, 28) +
  glint(10, 17, .85)

const key =
  group('rotate(43 32 32)',
    paint('552d1c', 'M26 2 37 0 37 72 26 72 26 67 19 67 19 60 26 60 26 55 17 55 17 47 26 47Z') +
    paint('d79643', 'M27 1H36V70H27V65H20V61H27V53H19V48H27Z') +
    paint('ffe28c', 'M27 1H30V69H27V64H19V61H27V53H19V48H27Z') +
    paint('fff1b1', 'M27 27H30V61H27Z') +
    paint('7d4227', 'M16 3 32-5 48 3 48 20 32 29 16 20Z') +
    paint('e9b05a', 'M16 2 32-5 48 2 47 17 32 26 17 17Z') +
    paint('fff2ac', 'M16 2 32-5 48 2 31-1 19 11 17 17Z') +
    paint('552822', 'M22 8 32-2 42 8 42 13 32 22 22 13Z') +
    gem(32, 10, 1, '8277ef', 'e2cbff') +
    paint('d49044', 'M23 28H41V34H23Z') + paint('ffe595', 'M23 28H41V31H23Z')) +
  glint(51, 9, .8)

const attributes =
  pair(paint('21453f', 'M4 23 32 2V23L4 42ZM4 45 32 26V43L6 61Z') +
    paint('66ffcf', 'M4 23 32 2V17L4 37ZM5 43 32 24V38L6 55Z') +
    paint('ddffe4', 'M4 23 32 2 25 10 6 27ZM5 43 32 24 27 32 6 47Z')) +
  paint('1fb597', 'M32 2 60 23V37L32 17ZM32 24 59 43 58 55 32 38Z') +
  paint('f9d77c', 'M3 27 5 25 8 53 5 59ZM61 27 59 25 56 53 59 59Z') +
  gem(32, 21, .94) + glint(12, 19, .84)

const skill =
  disc('552f29', 22) + disc('b36c37', 21, 32, 31) + disc('67352a', 18) +
  radial(4, paint('ffc970', 'M23 12 27 8 23 16 12 23Z')) +
  paint('763719', 'M28 3H52L37 24H55L12 63 22 38H7Z') +
  paint('ffa72b', 'M27 2H51L33 23H52L13 60 24 35H6Z') +
  paint('ffe05d', 'M27 2H47L18 31H39L14 56 24 35H6Z') +
  paint('fff9c6', 'M27 2H38L18 31H39L14 56 26 33H8Z') +
  glint(41, 5, .82)

export const stockArt = {
  bag: pack,
  xp: profileRune,
  coins,
  wood,
  stone,
  ore: ore(false),
  goldOre: ore(true),
  scrap,
  essence,
  echoes,
  core,
  token,
  wire: spool(false),
  weave: spool(true),
  alloy,
  'ward-key': key,
  'precision-parts': precision,
  couplings: fittings,
  attribute: attributes,
  skill,
}

// Two starter sets, recognisable down to the last earring. The turquoise
// enamel belongs to Kestrel. Bastion wears a gunmetal shell with amber pins.
const copper = 'ff8526', amber = 'fff291'
const vest =
  paint('101a29', 'M2 25 6 8 21 3 32 12 43 3 58 8 62 25 56 31 52 55 32 62 12 55 8 31Z') +
  pair(paint('60788d', 'M3 25 7 9 21 4 25 10 18 27 9 30ZM9 31 32 36V58L13 53Z') +
    paint('becfda', 'M4 23 8 10 19 6 12 14ZM6 25 13 15 9 25ZM11 33 32 41V44L12 37ZM12 41 32 49V52L13 45Z') +
    paint('31485b', 'M15 22 20 7 24 11 19 22ZM11 30 32 35V41ZM13 38 32 44V48ZM14 46 32 52V57Z') +
    paint('da9850', 'M6 22 10 11 17 10 12 14 9 23Z')) +
  paint('273242', 'M16 19 21 6 32 16 43 6 49 18 55 32 32 44 9 32Z') +
  paint('a2b9cb', 'M11 30 23 10 32 21 42 10 53 30 32 41Z') +
  paint('587483', 'M12 30 28 26 32 40ZM32 21 42 10 53 30 32 41Z') +
  paint('d9eeec', 'M12 27 22 11 31 20 23 17ZM12 30 28 26 24 30ZM35 21 46 17 49 23Z') +
  paint('263f51', 'M11 24 32 29 53 24 32 39Z') +
  paint('efb564', 'M11 24 32 31 53 24 32 35Z') +
  gem(32, 31, 1.08, copper, amber) + glint(21, 13, .78)

const jacket =
  paint('0f2530', 'M14 9 25 4 32 14 39 4 50 9 63 36 53 43 49 36 53 57 37 62 32 55 27 62 11 57 15 36 11 43 1 36Z') +
  pair(paint('145555', 'M15 10 24 6 32 18V51L26 60 14 55 22 32 16 24 10 41 2 36Z') +
    paint('229992', 'M4 35 15 11 23 8 17 14 12 29 13 22 7 36ZM19 19 30 24 27 36 21 30ZM21 45 29 44 26 57 17 54Z') +
    paint('6be3cb', 'M14 13 19 10 9 22ZM18 17 21 26 26 23ZM23 46 28 44 20 54Z') +
    paint('efb35c', 'M4 31 13 36 11 40 2 36ZM14 53 26 58 31 47 27 60 14 56Z')) +
  paint('0d3940', 'M16 9 23 3 32 12 41 3 48 9 41 21 32 29 22 19Z') +
  paint('8cdccf', 'M16 9 23 4 32 15 41 4 48 9 42 15 41 8 32 25 23 8 19 14Z') +
  paint('488f94', 'M32 24 41 8 44 13 38 20Z') +
  paint('5f3227', 'M18 37H46V43H18ZM16 12 19 10 43 36 40 37Z') +
  paint('db9551', 'M17 37H46V39H17ZM19 10 28 21 20 15Z') +
  gem(32, 40, .9) + glint(18, 11, .7)

function leggings(heavy: boolean) {
  const edge = heavy ? 'abbbd0' : '5ad7ba', face = heavy ? '556a7c' : '238483', dark = heavy ? '374357' : '125056'
  return paint('161e29', 'M12 3H52L58 42 52 60 35 61 32 32 29 61 12 60 6 42Z') +
    pair(paint(dark, 'M14 9H32L28 34 27 58 13 56 9 42Z') +
      paint(face, 'M14 13H31L27 27 19 19 26 36 12 34Z') +
      paint(edge, 'M14 13H28L20 16 15 29 17 33 12 32ZM11 40 15 42 18 56 13 55Z') +
      paint('382322', 'M11 27 27 30 28 34 10 31ZM13 54 28 56 27 59 12 57Z') +
      paint('e2a35a', 'M10 26 27 29V31L10 28ZM12 54 27 56V58L12 56Z') +
      (heavy ?
        paint('222e43', 'M9 29 26 32 29 41 21 51 9 47 6 38Z') +
        paint('829bae', 'M10 31 25 34 27 40 20 49 11 46 8 38Z') +
        paint('d6e5e9', 'M10 31 24 34 16 36 11 45 9 37Z') +
        paint('476073', 'M18 38 25 36 20 47Z') :
        paint('298d88', 'M9 33 25 36 21 41 14 45 11 40Z') +
        paint('a4f7d8', 'M11 34 18 36 15 39Z') +
        paint('0c333a', 'M14 47 24 42 19 50 24 49 22 54 15 52Z'))) +
    paint('683c27', 'M12 4H52V12H12Z') + paint('db8b43', 'M12 4H52V8H12Z') +
    paint('ffe7ab', 'M17 4H20V12H17ZM44 4H47V12H44Z') +
    gem(32, 9, .88, heavy ? copper : undefined, heavy ? amber : undefined)
}

function boot(heavy: boolean) {
  const edge = heavy ? 'c2d2db' : '6ae4ce', face = heavy ? '7c96a8' : '268782', dark = heavy ? '344555' : '114355'
  return paint('101b28', 'M6 7 43 3 39 34 59 44 63 55 54 60 9 60 6 51 11 36Z') +
    paint(dark, 'M9 10 41 6 37 35 58 45 60 53H9L14 38Z') +
    paint(face, 'M10 12 20 10 18 32 12 36ZM12 45 18 40 29 44 48 42 56 46 56 52H12Z') +
    paint(edge, 'M7 8 42 4 40 11 8 16ZM11 48 20 43 18 49 10 52Z') +
    paint('623420', 'M9 16 41 11 40 15 9 20ZM16 36 37 30 38 35 16 41ZM8 52H60L59 56H9Z') +
    paint('de9352', 'M9 16 40 11V13L9 18ZM16 36 37 30V32L16 38ZM8 52H60V54H9Z') +
    paint('fff0bd', 'M9 8 40 4 18 10ZM10 52H30L11 55Z') +
    (heavy ?
      paint('263841', 'M19 11 42 9 40 32 30 36 23 31ZM32 42 57 43 63 53H31Z') +
      paint(face, 'M22 13 40 11 37 30 30 33 25 29ZM36 44 54 45 59 51H34Z') +
      paint(edge, 'M22 13 39 11 31 17 30 32 24 29ZM36 44 54 45 41 48 36 51Z') +
      paint('edf8fd', 'M22 13 33 12 28 15 26 26ZM38 45H51L37 48Z') :
      stroke(edge, 2.4, 'M24 18 36 21 23 26 36 29 26 32M37 37 34 43M43 40 40 45') +
      paint('acf6db', 'M43 45 57 45 58 50Z')) +
    gem(19, 38, .82, heavy ? copper : undefined, heavy ? amber : undefined) + glint(35, 7, .68)
}

function jewels(heavy: boolean, drops: boolean) {
  const band = heavy ? 'aeccda' : 'f3ac54', shadow = heavy ? '42516c' : '7c4128'
  const jewel = gem(0, 0, heavy ? 1.08 : .84, heavy ? copper : undefined, heavy ? amber : undefined)
  const ring = stroke(shadow, 7, 'M0-12A13 13 0 1 0 .1-12Z') +
    stroke(band, 4, 'M0-14A13 13 0 1 0 .1-14Z') +
    stroke('fff3c8', 2, 'M-14-1Q-13-14 0-14M3 13Q11 12 13 6')
  const piece = drops ? disc(shadow, 6, 0, -23) + disc(band, 5, 0, -24) +
    disc('fff7ce', 2, -1, -25) +
    stroke(band, 3, 'M0-20V-11') +
    (heavy ? paint('37516a', 'M0-15 12 2 0 18-12 2Z') +
      paint(band, 'M-12 2 0-15V18ZM6 8 12 2 0-15Z') :
      group('scale(.75 1)', ring)) +
    group('translate(0 4)', jewel) :
    ring + group('translate(0 -14)', jewel)
  return group(drops ? 'translate(17 34)' : 'translate(18 32) rotate(-17) scale(.93)', piece) +
    group(drops ? 'translate(47 39)' : 'translate(45 42) rotate(21) scale(.93)', piece) +
    glint(drops ? 14 : 12, drops ? 34 : 14, .74)
}

function pendant(heavy: boolean) {
  return stroke('743626', 6, 'M7 4Q13 24 32 31Q51 24 57 4') +
    stroke('edb158', 4, 'M7 3Q13 23 32 29Q51 23 57 3') +
    stroke('fff1ac', 1.8, 'M6 3Q12 23 32 28M42 22Q51 16 56 3') +
    (heavy ?
      paint('304156', 'M10 21 32 27 54 21 50 46 32 62 14 46Z') +
      paint('8caac0', 'M12 24 32 30 52 24 47 46 32 60 17 46Z') +
      paint('e6effc', 'M12 24 24 27 18 45ZM33 57 46 42 41 51Z') +
      paint('182839', 'M20 31 32 25 44 31 42 44 32 55 22 44Z') :
      paint('784426', 'M8 36 32 18 56 36 32 63Z') +
      paint('f1b458', 'M9 35 32 19 55 35 32 61Z') +
      paint('88ead3', 'M13 36 32 24 51 36 32 58Z') +
      paint('124851', 'M13 36 32 25 51 36 32 42Z') +
      paint('107f8b', 'M51 36 32 58 32 42Z') +
      paint('cefef1', 'M13 36 32 42 32 58Z')) +
    gem(32, heavy ? 39 : 36, 1.33, heavy ? copper : undefined, heavy ? amber : undefined) +
    glint(heavy ? 16 : 12, heavy ? 26 : 34, .85)
}

export const kitArt = {
  armor: vest,
  mantle: jacket,
  trousers: leggings(false),
  greaves: leggings(true),
  boots: boot(false),
  sabatons: boot(true),
  rings: jewels(false, false),
  bands: jewels(true, false),
  earrings: jewels(false, true),
  studs: jewels(true, true),
  amulet: pendant(false),
  seal: pendant(true),
}

// The sockets unlocked at levels 8 and 14 are places for any relic, not
// particular items. A bright open socket marks the additional place.
function sockets(n: 3 | 4) {
  const seat = (x: number, y: number) =>
    disc('fff0bd', 10, x, y) + disc('1c2838', 8, x, y) +
    paint('96d6fc', `M${x} ${y - 6}l5 6-5 6-5-6Z`)
  return paint('824026', 'M32 1 61 18V47L32 63 3 47V18Z') +
    paint('f7b85b', 'M32 1 61 18V44L32 59 3 44V18Z') +
    paint('142630', 'M32 5 58 20V42L32 56 6 42V20Z') +
    (n === 3 ? seat(20, 26) + seat(32, 43) : seat(20, 24) + seat(20, 43) + seat(43, 43)) +
    disc('73fff0', 13, 44, 21) + disc('114354', 10, 44, 21) +
    paint('fff9da', 'M42 14H46V19H51V23H46V28H42V23H37V19H42Z') + glint(53, 12, .7)
}

// These two currencies must be legible beside skill points and Death Echoes.
// Mastery and evenings have separate badges, distinct from skill points.
export const returnArt = {
  'artifact-place-3': sockets(3),
  'artifact-place-4': sockets(4),
  archive:
    paint('76412e', 'M1 12 27 9 32 15 38 9 63 12V56H42L34 60H29L22 56H1Z') +
    paint('f2ae50', 'M2 12H62V52H41L32 56 23 52H2Z') +
    paint('c68647', 'M6 9Q22 4 32 14Q42 4 58 9V48Q44 45 32 54Q19 45 6 48Z') +
    paint('ffe7ac', 'M6 6Q22 4 30 14V50Q19 40 6 44ZM34 14Q47 5 58 6V43Q44 41 34 50Z') +
    paint('fff9de', 'M6 6Q22 4 30 14L9 37ZM34 14Q47 5 58 6L35 40Z') +
    paint('ab2634', 'M48 9 55 7V57L52 52 48 59Z') +
    stroke('75412d', 2, 'M10 15Q19 13 26 19M10 21Q19 19 24 24M10 27Q16 26 19 29M38 20 44 17M38 26 44 23') +
    disc('754325', 11, 32, 39) + disc('1c776f', 9, 32, 39) + glint(32, 39, 1.16),
  overdrive:
    paint('e09b39', 'M1 17 20 20 25 44 7 36 14 35 4 28 13 28 1 22ZM63 17 44 20 39 44 57 36 50 35 60 28 51 28 63 22Z') +
    paint('691730', 'M32 61 9 33Q4 6 31 16Q57 3 55 30L50 40Z') +
    paint('f83b45', 'M32 56 12 31Q9 11 31 20Q49 8 52 25Q53 36 32 56Z') +
    paint('ffaaa4', 'M15 29Q14 15 26 21L18 24ZM15 32 29 46 27 49Z') +
    paint('54172e', 'M33 8H49L39 26H50L23 57 28 37H18Z') +
    paint('ffc424', 'M35 3H49L35 28H46L22 55 31 34H21Z') +
    paint('fff9ae', 'M35 3H45L29 31H39L27 45 31 34H21Z') + glint(38, 6, .84),
  'school-point':
    paint('432623', 'M32 1 63 32 32 63 1 32Z') +
    paint('d8752e', 'M32 2 62 32 32 61 2 32Z') +
    paint('ffe191', 'M32 2 62 32 32 9 2 32ZM2 32 32 53 62 32 32 57Z') +
    paint('44242a', 'M32 8 56 32 32 55 8 32Z') +
    paint('803821', 'M32 12 51 32 32 50 13 32Z') +
    radial(4, paint('ffb957', 'M29 15 32 11 35 15 32 23Z')) +
    pair(
      paint('151f29', 'M3 3 16 8 46 39 52 34 56 40 51 44 61 54 54 61 44 50 38 55 34 50 39 44 7 15Z') +
      paint('7499b0', 'M5 5 15 9 46 41 41 45 9 15Z') +
      paint('f0ffff', 'M5 5 15 9 46 41 44 43Z') +
      paint('ca5d27', 'M43 48 48 43 58 54 54 59Z') +
      paint('ffb247', 'M35 49 50 35 53 39 39 53ZM51 56 56 51 60 55 55 60Z') +
      paint('fff2ae', 'M35 49 50 35 52 37 37 51ZM51 56 56 51 58 53 53 58Z')) +
    gem(32, 32, 1, 'f34a28', 'ffed85') + glint(13, 10, .8),
  'night-pages':
    paint('201529', 'M1 22Q13 17 31 25L52 14 63 18V53L34 62 2 55Z') +
    paint('675080', 'M2 25 31 30 63 21V51L34 60 2 54Z') +
    paint('ca9a62', 'M3 19Q20 18 32 26Q42 18 61 19V48Q44 48 32 58Q19 50 3 51Z') +
    paint('f1d09a', 'M5 18Q17 15 31 26V54Q22 45 5 47Z') +
    paint('fff0be', 'M34 26Q42 17 59 17V45Q45 44 34 54Z') +
    paint('9f5248', 'M47 46 53 45V58L50 55 47 60ZM8 39 26 42 27 44 8 41ZM38 39 55 34V36L38 41ZM38 43 50 39V41L38 45Z') +
    paint('2b2036', 'M16 33Q17 27 20 30L23 34Q25 37 19 36Q12 36 16 33ZM11 29a2 2 0 1 1 0 .1M16 25a2 2 0 1 1 0 .1M22 28a2 2 0 1 1 0 .1') +
    paint('ffd786', 'M48 4C24 0 23 37 46 33Q58 32 61 22C42 36 31 11 48 4Z') +
    paint('fff8cf', 'M47 4Q29 6 36 25Q25 7 47 4Z') +
    glint(51,14) + glint(26,12,.65),
  'home-evening':
    disc('182038', 29) + disc('434881', 27, 32, 31) +
    paint('8073b4', 'M6 22Q27 11 56 17L58 21 43 18 23 23 40 23 10 29Z') +
    paint('fae5ad', 'M45 3Q40 15 56 13Q47 27 37 15Q33 6 45 3Z') +
    glint(18, 12, .58) + glint(27, 7, .32) +
    paint('201c2b', 'M1 30 25 11 42 21V15H49L50 27 61 34 57 39 53 37V55L42 61H9V35L4 36Z') +
    paint('783929', 'M11 33 26 21 50 34V54L42 59H11Z') +
    paint('b46939', 'M12 32 26 20 40 35V57H12Z') +
    paint('31212a', 'M3 31 25 13 59 34 55 36 42 29 40 33 26 23 7 35Z') +
    paint('95a9c7', 'M3 31 25 12 59 33 26 17Z') +
    stroke('603327', 2, 'M12 38H40M12 44H40M12 50H40M43 39 50 36M43 45 50 42M43 51 50 48') +
    paint('f49b41', 'M14 31 26 25 38 31V53H14Z') +
    paint('ffe079', 'M16 33H36V52H16ZM45 37 49 35V44L45 46Z') +
    paint('fff6b0', 'M16 33H33L19 52H16Z') +
    stroke('793925', 2.5, 'M26 31V52M15 42H37M12 53H40') +
    paint('0f3841', 'M4 57 7 50 12 53 21 57 32 58 43 55 51 50 61 52 56 58 26 62Z') +
    paint('66af95', 'M4 57 7 50 12 53 9 55ZM42 56 51 50 59 52 51 53Z') + glint(34, 33, .72),
}

// An artifact and the effect it grants are different finds. Keep the
// inscription colour round both, give the object itself the whole die.
export function relicMount(family: number, motif: string) {
  const edge = ['ff815e', '55ffdf', '8eb7ff', 'f9e1a9', 'df94ff'][family]
  return paint(edge, 'M32 1 60 17V47L32 63 4 47V17Z') +
    paint('fff5cc', 'M4 17 32 1 60 17 32 6ZM6 44 31 58 57 45 32 61Z') +
    paint('112534', 'M32 6 56 19V45L32 58 8 45V19Z') + motif
}

const gilt = 'efac49', sunlit = 'fff4bd', snow = 'f7ffff', ink = '142434'
const glass = '68ffff', sea = '0cafbd', flame = 'fa5326', lilac = 'ca85ff'

// In the order of the relic collection. Strong negative space and broad
// facets survive both the little slot reels and the large inspection plaque.
export const relicPortraits = [
  // Ash compass
  disc(gilt, 21) + disc('4a2432', 17) +
    paint(sunlit, 'M13 30Q17 14 33 12L27 15ZM12 32 23 29V35ZM52 32 41 35V29ZM32 12 35 23H29ZM32 52 29 41H35Z') +
    paint(flame, 'M47 16 37 37 26 26Z') +
    paint(snow, 'M47 16 32 32 26 26ZM16 48 26 26 37 37Z') +
    paint('7ca1c9', 'M16 48 32 32 37 37Z') + disc(gilt, 4) + disc(ink, 2),
  // Sera’s match
  paint(gilt, 'M13 44 34 25 39 30 18 49Z') +
    paint(sunlit, 'M13 44 30 29 16 46Z') +
    paint(flame, 'M26 32Q21 27 26 17L29 23Q39 19 39 10Q47 15 45 24L51 20Q51 42 32 38Z') +
    paint('ffb01c', 'M29 32Q31 22 39 20L40 29 46 25Q43 40 31 36Z') +
    paint(sunlit, 'M31 34Q31 30 36 26L39 35 44 31Q39 40 31 34ZM14 27 20 30 15 31ZM46 41 51 39 49 43Z') +
    disc('651925', 5, 29, 34) + disc('ff3a22', 3, 29, 34),
  // Tide glass
  paint(gilt, 'M22 14H42V19H22ZM27 10H37V15H27Z') +
    paint(glass, 'M24 19H40L48 43 40 51H24L16 43Z') +
    paint('165486', 'M27 19H37L42 33Q26 28 20 40Z') +
    paint(sea, 'M20 40Q29 23 43 36L45 42 39 48H25Z') +
    paint(snow, 'M17 42Q22 25 37 30Q29 29 31 36L26 32ZM25 20H29L25 28H23ZM37 47 44 41 40 47Z') +
    disc(snow, 2, 36, 25) + glint(39, 39, .6),
  // Drowned bell
  disc(gilt, 6, 32, 17) + disc(ink, 3, 32, 17) +
    paint(gilt, 'M12 41Q19 37 19 30Q19 18 32 18T45 30Q45 37 52 41V44H12Z') +
    paint('aa4e26', 'M22 36 35 31 34 20Q43 22 42 32L46 37H20Z') +
    paint(sunlit, 'M14 40H49L42 42H14ZM21 34Q20 21 32 21Q26 24 26 30Z') +
    disc(gilt, 4, 32, 45) +
    stroke(glass, 3, 'M11 45Q17 41 23 45M23 51Q29 47 35 50T49 46'),
  // Broken gnomon
  paint(gilt, 'M11 34Q31 24 53 34V43Q33 57 11 43Z') +
    paint('364f72', 'M13 36Q32 26 51 36V40Q34 52 13 40Z') +
    paint('74bfff', 'M15 38 29 24 36 26 34 31 39 29V41ZM30 19 39 10V24Z') +
    paint(snow, 'M13 39 29 23 36 26 29 27ZM30 19 39 10 36 18ZM14 43 24 45 20 47ZM28 48H31V51H28ZM38 47 44 45 45 47Z') +
    paint(ink, 'M16 40 48 37 39 44Z') + glint(16, 23, .79),
  // Parallax lens
  paint(gilt, 'M14 43 28 31 35 38 21 50Z') +
    paint(sunlit, 'M14 43 26 33 28 36 16 46Z') +
    disc(gilt, 17, 37, 28) + disc('3540a4', 14, 37, 28) + disc('9982ff', 11, 37, 28) +
    paint('52ddeb', 'M25 25Q40 30 48 19Q55 34 36 41Z') +
    paint(snow, 'M24 27Q26 13 42 16L35 18 27 32ZM38 38 48 29 46 36Z') + glint(41, 22, .82),
  // Ivory seal
  paint('bb233c', 'M12 41 20 36 36 37 48 40 50 45 44 46 42 52 34 50 29 55 21 49 14 49Z') +
    paint('fc5249', 'M14 47 19 41 46 41 38 48 29 51 23 46Z') +
    paint('d6a06d', 'M17 41V34Q34 31 24 25A10 10 0 1 1 40 25Q30 32 47 34V41Z') +
    paint(sunlit, 'M17 34H43V39H17ZM24 19Q25 9 37 13L32 19 30 27Q25 25 24 19Z') +
    paint(snow, 'M19 34H44L31 36 19 38ZM25 19 30 12 33 13 28 18Z') +
    paint(gilt, 'M26 26H38V30H26Z') + glint(40, 37, .82),
  // White flint
  paint('8ba9ca', 'M14 39 21 28 21 24 41 14 49 38 36 49 29 47 25 51Z') +
    paint(snow, 'M14 39 23 25 41 14 38 24 43 30 31 42 25 51Z') +
    paint('bddcef', 'M14 39 31 30 25 51 23 41ZM21 32 23 25 41 14ZM38 24 41 14 48 36Z') +
    paint('546d8a', 'M28 34 37 24 36 30ZM31 44 44 32 37 40 39 42ZM19 37 27 34 19 40Z') +
    glint(17, 24) + glint(47, 42, .65),
  // Needle of Nine
  stroke(lilac, 4, 'M18 45Q0 23 29 26T47 44Q31 54 28 41T32 19') +
    paint('a3bad7', 'M12 49 37 15Q44 10 47 20Z') +
    paint(snow, 'M12 49 37 15Q43 10 45 15Z') +
    stroke(ink, 2.4, 'M37 24 43 17') + stroke(lilac, 2.5, 'M39 21Q56 24 50 36') + glint(25, 34, .68),
  // Echo reel
  stroke(lilac, 4, 'M14 29Q10 51 43 48L52 43') +
    disc('8454b1', 18, 30, 30) + disc('f5c5ff', 16, 30, 29) +
    paint('583483', 'M13 27 44 16Q51 43 25 46Z') +
    disc(lilac, 14, 30, 29) + disc(ink, 5, 21, 29) + disc(ink, 5, 39, 29) +
    disc(ink, 5, 30, 20) + disc(ink, 5, 30, 38) + disc(sunlit, 3, 30, 29) +
    paint(snow, 'M13 28Q14 13 32 12Q18 16 17 24ZM43 47 47 45V47L43 49Z'),
  // Cinder thread
  paint(gilt, 'M12 20H39V26H12ZM12 41H39V47H12Z') + paint(flame, 'M16 26H35V41H16Z') +
    paint(sunlit, 'M12 20H37L12 23ZM12 41H38L12 44ZM22 16H28V20H22ZM22 47H28V50H22Z') +
    stroke('ffb631', 2, 'M16 29 35 33M16 34 35 38M17 39 34 27') +
    stroke(flame, 3, 'M30 38Q39 46 47 33') +
    paint('ff7725', 'M48 38Q39 36 42 23L45 26 48 16Q57 32 48 38Z') +
    paint(sunlit, 'M48 34Q45 33 48 26L51 31Z'),
  // Harbour lantern
  disc(gilt, 7, 32, 17) + disc(ink, 4, 32, 17) +
    paint(sea, 'M14 25 24 18H40L50 25V28H46L43 44 47 49H17L21 44 18 28H14Z') +
    paint(glass, 'M14 25 24 18H36L28 21 21 26ZM20 46H45V48H20Z') +
    paint('fd8c27', 'M21 27H43L40 44H24Z') +
    paint(sunlit, 'M26 27H38L35 42H29Z') +
    paint('81432c', 'M21 27 27 28 24 42ZM43 27 36 28 40 42ZM24 44V42H40V44Z') +
    glint(32, 35, .98),
  // Copper vane
  paint('d97138', 'M30 52V32H19L15 26Q25 23 25 33Q26 26 22 24Q28 23 30 28L36 17 42 16 48 21 41 22Q43 30 35 32V52Z') +
    paint('ffc16c', 'M30 29Q30 34 21 29L27 32 37 22 37 28ZM27 52V48H39V52Z') +
    paint(sunlit, 'M10 31 19 35H42V30L55 37 42 43V39H19L10 43 14 37ZM33 45H40V48H33Z') +
    paint(flame, 'M35 17 34 12 38 14 40 11 44 14 42 18Z') +
    disc(ink, 1.5, 40, 19) + disc('bb6521', 4, 32, 37),
  // Quarry tooth
  paint('e2a563', 'M15 24Q17 14 30 17Q48 7 50 24Q50 44 24 54Q31 36 16 30Z') +
    paint(sunlit, 'M17 22 26 17 30 20 41 15Q52 36 24 54Q34 34 17 28Z') +
    paint(snow, 'M18 22 26 17 29 20 22 26 27 32ZM31 44 39 28 37 40 26 51Z') +
    paint('a26939', 'M12 26 21 30 41 24 50 20 49 27 26 35 14 31Z') +
    paint(gilt, 'M12 26 21 30 49 21 43 26 21 33 14 30Z') + glint(36, 27, .7),
  // Tenth minute
  paint(gilt, 'M26 10H38V18H26ZM41 20 46 16 50 20 45 24Z') +
    disc(gilt, 20, 32, 35) + disc('512967', 16, 32, 35) +
    paint(lilac, 'M32 20Q49 21 47 35H32ZM18 33H21V37H18ZM30 46H34V50H30Z') +
    stroke(snow, 3, 'M32 22V35L42 28') + disc(gilt, 3.5, 32, 35) + glint(19, 20, .87),
  // Brass Plummet
  stroke(gilt, 2.5, 'M31 28V18Q29 11 36 11Q43 12 42 18Q41 22 34 21L21 20') +
    paint('c16b2d', 'M15 32 24 23H40L49 32 32 54Z') +
    paint(gilt, 'M16 32 24 23H37L42 32 32 54Z') +
    paint(sunlit, 'M16 32 24 23H30L26 32ZM26 32H35L32 54Z') +
    paint('81432c', 'M16 32H49L46 36H19Z') + glint(24, 28, .81),
  // Blank Wristband
  paint(sea, 'M12 23Q29 8 52 21V42Q38 56 12 44Z') +
    paint(glass, 'M12 23 32 22 52 21V40Q41 51 24 47Z') +
    paint('22304d', 'M12 23Q27 8 52 21Q41 34 12 23Z') +
    paint(sunlit, 'M21 31 41 30V42L21 43Z') +
    paint(snow, 'M21 31 41 30 29 42H21ZM12 23Q23 13 39 17L25 20 18 24Z') +
    disc(ink, 2, 16, 36) + disc(ink, 2, 46, 34),
  // Nadir’s Needle
  paint(lilac, 'M25 14 34 26 47 11 40 29 54 32 38 36 23 52 25 37 11 34 26 28Z') +
    paint(snow, 'M12 34 27 29 25 14 31 34 47 11 35 32 54 32 36 34 23 52 30 34Z') +
    paint('8059c3', 'M25 37 30 35 23 52ZM35 30 45 16 40 29 48 32Z') +
    disc(ink, 6, 32, 32) + disc(gilt, 4) + glint(31, 31, .75),
]
