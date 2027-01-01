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
  return Number.isInteger(id) && dies[id] ? shield(dies[id]) : ''
}

function shield([sky, relief]: string[], loot = false): string {
  const badge = loot ? ' class="loot-icon"' : ''
  return '<svg' + badge + ' aria-hidden="true" focusable="false" viewBox="0 0 64 64">' +
    path('#bb7c3d','M32 1L61 11V32Q61 49 32 63Q3 49 3 32V11Z') +
    path('#ffe5a0','M32 1L61 11 8 41 3 32V11ZM58 41Q50 54 32 63L20 56Z') +
    path(ink,'M32 5L57 14V32Q57 46 32 59Q7 46 7 32V14Z') +
    path(sky,'M32 8L54 16V35Q53 42 32 53Q11 42 10 35V16Z') + relief +
    path(ink,'M8 36Q32 44 56 36Q52 48 32 59Q12 48 8 36') +
    path('#fff3bc','M18 44L24 42 30 47 43 36 47 39 30 55Z') + '</svg>'
}

// Optional stations and the aerie have no berths in the crew log.
// Keep their ID range separate so an old or invalid log index stays empty.
const far = [
  // The Giza plateau at sundown
  ['#cb5e39', sun(39,20,9) +
    path(ink,'M9 35L18 23 23 31 33 12 42 28 48 22 55 35 32 48Z') +
    path('#ffce72','M10 35L18 23 17 34 33 12 29 34 48 22 44 31 55 35 32 43Z') +
    path(cream,'M23 27L33 12 31 23 28 21ZM13 34H27L35 31 47 35 32 37Z')],
  // Pharos, the lamp splitting into green beams above the harbour
  ['#124350', path('#5afead','M10 17L31 16 54 18 54 23 37 19 54 30 54 34 32 19 10 34 10 29 27 19 10 23Z') +
    path('#ec9860','M20 38L23 24H26V18H38V24H41L44 38Z') +
    path(cream,'M20 38 23 24H33V38ZM26 18H33V24H26ZM31 10Q38 14 32 17Q26 17 31 10Z') +
    path(ink,'M22 24H42V26H22ZM27 35V30H31V35Z') +
    path('#6ce6d5','M9 35H55L35 41 28 39Z')],
  // Arecibo, a suspended receiver over a silver bowl in the jungle
  ['#564984', path('#41ce9b','M9 24L18 33 23 28 34 35 44 25 55 29V39L32 44 9 37Z') +
    path(cream,'M14 28V15H18V28L14 33ZM46 28V15H50V33ZM13 29Q31 34 51 29Q35 48 13 29Z') +
    path(ink,'M16 17L32 21 49 17 39 23V26Q32 33 25 26V23Z') +
    path('#ff9875','M23 21H41V25H23ZM14 18H18V22H14ZM46 18H50V22H46Z') +
    path(cream,'M31 10 33 13 38 14 33 16 32 20 30 16 26 14 30 13Z')],
  ['#1a5254', sun(39,20,7)+
    path(ink,'M17 35Q16 22 32 10Q51 22 48 36L29 42Z')+
    path('#f0b050','M21 36Q20 21 32 13Q45 21 44 36L33 41Z')+
    path('#329680','M24 37Q22 23 32 15Q43 24 40 36L31 39Z')+
    path(cream,'M23 27L30 30 33 23 36 29 43 23 37 33 34 29 30 34Z')],
  ['#9b452d', sun(25,23,11)+path(ink,'M19 38L27 30 14 29 24 21 30 12 33 19 43 11 41 22 53 24 44 29 48 37Z')+
    path('#3cd1b8','M18 28L27 22 31 16 32 22 39 18 37 25 46 27 36 29 42 36 23 37 31 31 30 28Z')+
    path(cream,'M26 26L32 23 30 26ZM15 32L29 33 19 36Z')],
  ['#315983',sun(33,23,10)+path(ink,'M8 16L26 19 33 29 38 16 57 13 46 21 50 24 44 25 36 38 27 38 23 26 13 25 17 20Z')+
    path('#81dfdf','M13 18L25 20 30 32 22 24ZM38 30L41 18 52 16 45 21Z')+
    path(cream,'M20 33L31 30 36 22 40 28 34 38 28 37 31 32Z')],
]

// The same silhouette fits a receipt at its own CSS size and the journal frame.
export function farStamp(id: number, loot = false): string {
  return Number.isInteger(id) && far[id - 12] ? shield(far[id - 12], loot) : ''
}

/** Complete catalogue of earned map seals for the selectors and album. */
export function mapStamp(id: number) {
  return id < 12 ? logStamp(id) : farStamp(id)
}

// An invitation is a view through Nine's porthole. The shield and tick
// belong exclusively to the impressions made after returning victorious.
export function approach(id: number): string {
  if (id !== 13 && id !== 14) return ''
  const [sky, relief] = far[id - 12]
  const water = id === 13
    ? path('#087878','M8 36Q20 42 39 38L56 35 50 51 20 55 13 47Z') +
      path('#87ffe0','M8 36H53L23 40ZM22 44L46 41 35 45ZM29 50L41 47 36 50Z')
    : path('#143438','M7 34L19 39 12 30 26 41 35 44 50 40 56 34 50 48 32 56 15 48Z') +
      path('#69e2ae','M12 41L23 44 21 41 29 47ZM36 47L51 39 46 45 42 45 48 46 32 51Z')
  return '<svg class="loot-icon" aria-hidden="true" focusable="false" viewBox="0 0 64 64">' +
    '<circle fill="' + sky + '" cx="32" cy="32" r="27"/>' + relief + water +
    '<circle stroke="' + ink + '" stroke-width="8" fill="none" cx="32" cy="32" r="27"/>' +
    '<circle stroke="#c4793c" stroke-width="4" fill="none" cx="32" cy="32" r="27"/>' +
    path('#ffdfa0','M4 40A29 29 0 0 1 54 13L50 15A25 25 0 0 0 8 39ZM16 51A25 25 0 0 0 55 42L56 47A29 29 0 0 1 20 58Z') +
    path(ink,'M32 2L36 6 32 10 28 6ZM32 62L36 58 32 54 28 58ZM2 32L6 36 10 32 6 28ZM62 32L58 28 54 32 58 36Z') +
    sun(5,32,1.5) + sun(59,32,1.5) + sun(32,5,1.5) + sun(32,59,1.5) + '</svg>'
}
