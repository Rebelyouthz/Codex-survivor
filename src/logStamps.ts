// Twelve cloisonné dies, in chapter order. Thick cutouts keep the landscape
// legible at 20px. No IDs, so the two selectors can show the same plate.
const ink = '#13232f', cream = '#fff6ce'
const path = (fill: string, d: string) => '<path fill="' + fill + '" d="' + d + '"/>'
const sun = (x: number, y: number, r: number) => '<circle fill="' + cream + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const dies = [
  // Stonehenge, light through the lintel
  ['#82e1c4', sun(32,32,8) + path(ink,'M9 35L19 32 19 22H15L16 15 47 14 49 22H45V34L55 37 32 51ZM27 22L26 39H37L36 22Z') +
    path('#e6c982','M16 15L47 14 42 17 16 18M19 22H22L19 34M36 22H40L38 35')],
  // Twin pillars of Göbekli Tepe
  ['#f8a159', sun(36,21,8) + path('#ac542f','M9 32L29 24 55 35 33 49Z') +
    path(ink,'M9 36L16 34V27L11 26V20L26 22V28H22V37L33 33V21L25 20V13L46 16V23H40V35L55 38 32 51Z') +
    path(cream,'M25 13L46 16V18L25 15M33 21H36V32L33 35M11 20L26 22V24L11 22')],
  // The split glacier
  ['#23518a', path('#86e7fc','M9 36L19 19 24 25 33 11 43 29 49 23 55 35 32 49Z') +
    path('#f7ffff','M18 28L33 11 29 26 35 24 25 41 26 29 9 36 19 19ZM41 36L49 23 50 32Z') +
    path('#164569','M32 41L41 25 44 31 37 37 53 33 53 38Z')],
  // The drowned church
  ['#ae92db', sun(24,22,10) + path(ink,'M9 35L22 32V23L30 10 37 24V27L45 22 53 29H49V34L55 36 32 49Z') +
    path(cream,'M27 29V24Q29 19 31 24V29M40 34V29H44V34M14 37L43 36 31 40Z')],
  // Callanish
  ['#ed8555', sun(35,25,12) + path(ink,'M9 37L14 33 15 24 19 22 21 32 25 34 27 15 33 11 36 35 41 34 44 21 48 24 49 32 55 33 32 51Z') +
    path('#ffd37a','M33 11L36 35 32 31M44 21L48 24 46 32M13 38L42 35 28 40Z')],
  // Derinkuyu, the millstone door and lamplit stair
  ['#583744', path('#f0b066','M10 35Q10 10 33 10Q54 12 54 37L32 51Z') +
    path(ink,'M13 38Q13 16 29 16Q44 16 44 32L51 39 33 49Z') +
    path(cream,'M28 34V26Q35 16 39 28V34ZM26 36H42V38H26ZM22 40H45V42H22Z') + sun(20,29,3)],
  // Surtsey
  ['#8ad6e0', path(ink,'M9 34L17 32 26 21H37L49 33 55 35 32 50Z') +
    path('#ff612f','M26 21H37L48 34 34 26 31 35 17 39 27 31 30 25 21 28Z') +
    path(cream,'M33 21Q19 16 34 10Q30 15 39 16ZM30 22L27 32 34 23M12 37L20 39 33 37 49 39 36 41 21 41Z')],
  // Gotland
  ['#155679', path('#fde17c','M10 19L28 22V26L10 30M53 16L36 22V26L54 29') +
    path('#eb6148','M21 21L32 11 43 21H38V27L43 39H21L26 27V21Z') +
    path(cream,'M28 20H36V26H28M25 29H39L40 34H24M10 35L28 40 52 36 47 41 25 43Z')],
  // Venice at dusk
  ['#e1a4ad', sun(37,21,10) + path(ink,'M9 36V28Q32 8 55 28V39L45 40Q32 18 19 40Z') +
    path(cream,'M9 26Q32 5 55 26V29Q32 11 9 29ZM14 38L28 36 43 39 27 41Z') +
    path('#65444b','M21 38L15 34Q32 38 44 32Q39 41 21 38Z')],
  // Petra, the Treasury
  ['#8f3841', path('#ffb26d','M11 23L32 10 53 23V26H11M17 25H23V37H17M29 25H35V37H29M41 25H47V37H41M12 37H52L46 41H18Z') +
    path(ink,'M20 22L32 15 44 22Z') + path(cream,'M11 23L32 10 53 23 32 14M17 26H20V36H17M29 26H32V36H29M41 26H44V36H41')],
  // Svalbard, dish and northern lights
  ['#214664', path('#46e8b3','M10 20L25 12 17 27 43 12 29 29 54 19 25 36 31 22 10 32Z') +
    path(ink,'M11 39L16 14 48 36 35 40 47 43 23 45 29 37Q21 39 11 39') +
    path(cream,'M16 14L47 34Q15 44 16 14M27 33H32L36 41H23Z') + sun(36,18,4)],
  // Doggerland, Rescue Nine
  ['#58abc9', path(ink,'M16 32V22H27V13H31V17H42V20H32V24H39V32ZM10 34L53 27 45 41 25 42Z') +
    path(cream,'M20 25H25V29H20M28 25H34V29H28M10 32L53 25 51 29 13 35M11 39L29 42 51 36 47 42 28 44Z') +
    path('#ff6d28','M13 35L51 29 43 37 22 40Z')],
]

export function logStamp(id: number): string {
  if (!Number.isInteger(id) || !dies[id]) return ''
  const [sky, relief] = dies[id]
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64">' +
    path('#bb7c3d','M32 1L61 11V32Q61 49 32 63Q3 49 3 32V11Z') +
    path('#ffe5a0','M32 1L61 11 8 41 3 32V11ZM58 41Q50 54 32 63L20 56Z') +
    path(ink,'M32 5L57 14V32Q57 46 32 59Q7 46 7 32V14Z') +
    path(sky,'M32 8L54 16V35Q53 42 32 53Q11 42 10 35V16Z') + relief +
    path(ink,'M8 36Q32 44 56 36Q52 48 32 59Q12 48 8 36') +
    path('#fff3bc','M18 44L24 42 30 47 43 36 47 39 30 55Z') + '</svg>'
}
