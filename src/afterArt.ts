// Liv's souvenirs. Like the rest of the pack, each is a standalone 64-unit
// fragment, readable both on the small map and on a chest's glass plaque.
import { shipLamps } from './farStations.ts'
import { disc, group, paint as p, pair, radial } from './rewardPieces.ts'

const ink = '142232'
const gold = 'eba34c'
const brass = '91502e'
const sun = 'ffeda2'
const silver = 'a7c7d4'
const white = 'f7ffff'

function stroke(color: string, width: number, d: string) {
  return `<path d="${d}" stroke="#${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`
}
function sparkle(x: number, y: number, k = 1) {
  return group(`translate(${x} ${y}) scale(${k})`, p('fffce0','M0-8 1.5-1.6 7 0 1.5 1.5 0 8-1.6 1.5-7 0-1.6-1.6Z'))
}

// Callanish. The red needle points past the setting sun.
const compass =
  group('rotate(28 32 32)', disc(brass,7,32,8) + disc(sun,6,32,7) + disc(ink,4,32,7) +
    p(gold,'M27 10H37V17H27Z') + p(sun,'M28 10H31V15H28Z')) +
  disc('432a26',27,31,36) + disc(brass,26,31,36) +
  disc(gold,26,31,33) + disc(sun,24,31,32) + disc('613720',21.5,31,33) +
  disc('1c3e4d',19.5,31,33) + p('3a7683','M13 38Q9 15 34 14L18 31 27 23Z') +
  group('translate(-1 1)', radial(8,p('fbce7d','M30 14H34L32 20Z')) +
    group('rotate(28 32 32)', p(ink,'M32 9 40 33 32 56 24 33Z') +
      p('f34839','M32 11V33H25Z') + p('ffb974','M32 11V33H39Z') +
      p('5ae0d2','M25 33H32V53Z') + p(white,'M32 33H39L32 53Z')) +
    disc(brass,5) + disc(sun,3)) +
  sparkle(12,17,.88)

// Derinkuyu. Green safety glass held in place by a pair of brass stays.
const lantern =
  stroke('5b382e',6,'M20 21V12Q20 3 32 3T44 12V21') +
  stroke(sun,2,'M19 18V11Q21 2 32 2Q43 2 45 12') +
  p('0b282b','M21 13H43L49 21H53V26H49V46L54 53V58L48 62H16L10 58V53L15 46V26H11V21H15Z') +
  p('177862','M18 23H46L45 46 41 52H23L19 46Z') +
  p('32d38a','M20 26H43L40 42 36 49H24L21 42Z') +
  p('98ffd7','M22 27H30L21 40ZM33 24H36L28 36Z') +
  p('fff394','M24 43Q24 38 29 35L30 39Q34 34 32 28Q45 41 37 48H27Z') +
  p('fffdec','M29 47 34 38 36 45 34 48Z') +
  pair(p('69482a','M11 23H18V51H11ZM17 23H20L26 49H23Z') +
    p(gold,'M12 24H15V48H12ZM17 24H19L25 48H23Z')) +
  p('134a43','M18 15H46L53 22H11ZM14 48H50L54 55H10Z') +
  p('58af80','M18 15H34L19 21H12ZM14 48H35L17 53H11Z') +
  p(gold,'M9 21H55V25H9ZM10 54H54V58H10ZM23 11H41V16H23Z') +
  p(sun,'M10 21H35L21 23H10ZM10 54H38L18 56H10ZM24 11H31V14H24Z') +
  sparkle(43,27,.68)

// Surtsey. Distinct from a spool of Synapse Wire: the loops are open
// between two clamps, with two exposed terminals and a cold blue core.
const coil =
  group('translate(2.56 2.56) scale(.92) rotate(33 32 32)',
    p(brass,'M18 10V1H25V10ZM39 10V1H46V10ZM28 51H36V63H28Z') +
    p(sun,'M18 8V1H21V8ZM39 8V1H42V8ZM28 54H31V63H28Z') +
    p(ink,'M11 8H53V16L43 19V46L53 48V56H11V48L21 46V19L11 16Z') +
    p('468bb2','M25 13H38V51H25Z') + p('bbeafa','M26 13H30V51H26Z') +
    p('536a82','M10 8H54V14H10ZM10 47H54V54H10Z') +
    p(silver,'M10 8H36V14H10ZM10 47H36V54H10Z') +
    p(white,'M11 8H42L27 10H11ZM11 47H43L27 49H11Z') +
    [16,24,32,40].map(y => group(`translate(0 ${y})`,
      p('193d85','M19 0H43Q54 0 49 6L20 12Q12 11 15 5Z') +
      p('318bfa','M46-1Q51 1 48 5L19 10Q12 8 16 4Z') +
      p('64f0ff','M46-1 35 4 17 8 15 4Z') +
      p(white,'M16 4 37 1 18 6Z'))).join('')) +
  sparkle(51,19)

// Gotland. A stepped Fresnel lens in a brass cradle.
const lens =
  p(ink,'M8 11H51L59 27 53 51 46 58H17L8 49 5 27Z') +
  p(brass,'M15 5H49V12H15ZM10 51H54V57H10ZM18 57H46V62H18Z') +
  p(sun,'M15 5H33L24 9H15ZM10 51H40L17 54H10ZM18 57H26V61H18Z') +
  disc(gold,26,32,31) + disc('fffabd',24,32,30) + disc('175061',22,32,31) +
  [20,15,10].map(r=>disc('69ccd1',r,32,31)+disc('21688a',r-2,32,31)).join('') +
  p('a7fbef','M12 29Q15 9 37 11L24 16 26 17 20 24 21 21ZM34 52 46 43 43 43 51 32Q53 45 34 52Z') +
  p('ffb045','M6 23H13V39H6ZM51 23H58V39H51Z') +
  p('fffede','M32 13 35 27 63 31 35 34 32 49 29 34 1 31 29 27Z') +
  disc('ffee7d',7,32,31) + disc('fffefd',4,32,31) + sparkle(46,12,.76)

// Venice. Silver Colombina, cut eyelets, and a drop of canal glass.
const mask =
  pair(p('1b2137','M32 21Q14 10 2 9L5 34 10 43 19 48 26 46 32 54Z') +
    p('677690','M32 23Q12 11 3 10L7 35 15 44 24 45 28 43 32 52Z') +
    p('d0e0e6','M32 23 5 12 11 33 17 41 26 41 32 49Z') +
    p(white,'M6 13 21 23 15 22 17 25 10 22ZM11 37 23 41 19 43ZM23 24 29 28 32 46 26 37Z') +
    p('3b3647','M8 23Q20 21 28 34 17 37 10 29Z') +
    p('0a1a2a','M11 25Q20 24 26 33 18 34 11 25Z') +
    p(gold,'M5 11 26 17 32 14V21L24 20ZM12 40Q22 45 26 38L29 43 20 47Z') +
    p(sun,'M6 10 25 16 14 15ZM12 40 25 41 19 44Z') +
    p('515576','M29 26 32 30V50L29 40Z')) +
  p(brass,'M32 8 40 18 32 30 24 18Z') + p(sun,'M32 10 38 18 32 27 26 18Z') +
  p('177d86','M32 13 36 18 32 24 28 18Z') + p('7cf5e8','M28 18 32 13V18Z') +
  sparkle(14,15,.8) + sparkle(48,43,.73)

// Petra. Two ear handles and a repeating cobalt wave on fired clay.
const flask =
  pair(stroke('542833',7,'M21 19C0 10 4 43 16 39') +
    stroke('eea053',3,'M21 18C2 10 6 40 14 37')) +
  p('563038','M23 7H41L40 17Q58 27 51 45L43 57 45 61H19L21 57 13 45Q6 27 24 17Z') +
  p('bd5835','M25 8H39L38 19Q54 30 48 44L40 57H24L16 44Q10 30 26 19Z') +
  p('f29f54','M27 13H36V20Q47 27 43 42L35 55H24L16 44Q10 30 26 19Z') +
  p('ffdf9a','M16 29Q22 25 24 21L29 20 25 26 32 25 18 32ZM27 47H36L31 54H28Z') +
  p('2c516d','M13 30H51L50 44 46 49H18L14 44ZM21 9H43V15H21ZM20 55H44V60H20Z') +
  p('54babc','M13 30H34L25 46H17L14 42ZM21 9H32V15H21ZM20 55H39L29 58H20Z') +
  p('ffe29d','M13 29H51V32H13ZM16 45H48V48H16ZM13 35 18 40 24 33 32 40 40 33 46 40 51 35V39L46 44 40 38 32 44 24 38 18 44 13 39Z') +
  p('8c4729','M25 2H39V9H25Z') + p(gold,'M25 2H34V9H25Z') +
  p(sun,'M24 2H40V5H24ZM21 10H31L21 13Z') + sparkle(20,25,.75)

// Svalbard. A living sprout inside the cryogenic capsule.
const seed =
  group('rotate(13 32 32)',
    p(ink,'M18 3H46L52 9V16L48 20V43L52 48V55L46 61H18L12 55V48L16 43V20L12 16V9Z') +
    p(brass,'M17 9H47V54H17Z') +
    p(gold,'M17 9H40V54H17ZM13 11H51V17H13ZM13 48H51V54H13Z') +
    p('ffde69','M18 16H23V47H18ZM31 16H36V47H31ZM14 10H36V15H14ZM14 48H36V54H14Z') +
    p('85663c','M21 22 26 18H39L44 24V40L39 45H26L21 40Z') +
    p(ink,'M23 23 27 20H38L42 25V39L38 43H27L23 39Z') +
    p('75cb73','M31 39V33Q22 33 24 25 31 25 32 31 33 23 40 23 42 32 34 33V39Z') +
    p('d8ff8b','M25 25Q30 25 31 30ZM33 30Q34 23 40 23Z') +
    p(silver,'M14 9 19 4H45L50 9ZM14 55H50L45 59H19Z') +
    p(white,'M20 4H35L28 7H17ZM15 11H32L16 13ZM15 55H34L25 57H18ZM18 19H20V36H18Z') +
    p('79482f','M39 10H42V16H39ZM45 10H48V16H45ZM39 48H42V54H39ZM45 48H48V54H45Z')) +
  sparkle(48,14,.9)

// Doggerland. Rope, salt-worn canvas and four reflective bands.
const buoy =
  stroke('ffcf86',2,'M17 7Q32 0 47 7L57 17Q64 32 57 47L47 57Q32 64 17 57L7 47Q0 32 7 17Z') +
  group('rotate(23 32 32)',
    disc('5f2926',27,32,33) + disc('d73723',27,32,31) + disc('ff772a',24,32,29) +
    p('ffc150','M7 29Q10 6 32 5L19 11 29 9Q13 17 7 29ZM47 43 55 31 52 40Z') +
    disc('932d26',15,32,33) + disc('ffc76d',14,32,31) + disc(ink,12) +
    radial(4,p('b5c8cd','M25 6 32 4 39 6 36 19H28Z') + p(white,'M25 6 32 4 38 6 35 17H28Z') +
      p('ffedae','M26 6 32 4 37 6 31 7 27 10Z'))) +
  sparkle(12,16,.91)

export const afterArt = {
  'voyage-0': compass,
  'voyage-1': lantern,
  'voyage-2': coil,
  'voyage-3': lens,
  'voyage-4': mask,
  'voyage-5': flask,
  'voyage-6': seed,
  'voyage-7': buoy,
}

// Pharos. The same green heart and brass cradle as the mirror in the cabin.
const seaGlass =
  p('17817d','M0 19L38 33 64 49 53 46 34 36 8 27ZM0 47L12 39 30 32 64 17 58 24 33 35Z') +
  p('a0ffcf','M0 19L24 28 8 24ZM37 30L64 17 58 22ZM44 39L63 48 49 43ZM1 46L17 39 14 38Z') +
  stroke(brass,5,'M25 14Q20 3 32 3T39 14') + stroke(sun,2,'M24 13Q21 3 32 2Q40 2 40 10') +
  p(ink,'M24 10H40L43 14 56 22 52 49 32 63 12 49 8 22 21 14Z') +
  p(brass,'M24 11H40V15L54 22 50 48 32 61 14 48 10 22 24 15Z') +
  p(gold,'M24 11H40V15L54 22 32 18 13 25 17 46 32 55 50 47 32 60 14 48 10 22 24 15Z') +
  p(sun,'M10 22L26 14 34 14 12 25 14 38ZM15 48L32 57V60ZM24 11H37L28 13H24Z') +
  p('073d49','M14 24 32 15 50 24 48 46 32 56 16 46Z') +
  p('01997f','M16 25 32 17 48 25 46 45 32 54 18 45Z') +
  p('3efac7','M16 25 32 17 48 25 39 36 32 54 25 36Z') +
  p('8affde','M16 25 32 17 21 37ZM32 54L39 36 46 29 43 43Z') +
  p('00715f','M32 54L18 45 25 36ZM39 36L46 44 33 54Z') +
  p('e3fff2','M16 25L31 18 23 25 18 33ZM48 26L45 40 42 36Z') +
  p(sun,'M13 24H51V26H13ZM15 45L32 55 49 45 48 48 32 57 16 47Z') +
  p('fffed0','M32 20 35 32 45 35 35 38 32 49 29 38 19 35 29 32Z') +
  sparkle(48,22,.86)

// Arecibo. The nine points come straight from the cabin constellation.
const chart =
  p('4b2932','M5 6H58L62 14 58 18V47L61 51 59 58H5L2 52 6 47V17L2 14Z') +
  p(gold,'M6 9H58V54H6Z') +
  p('171834','M8 9H56V54H8Z') +
  p('363264','M8 15H56V31Q41 44 9 44Z') +
  p('524591','M10 15H36L9 35ZM10 40L42 15H48L10 44Z') +
  stroke('7775bb',.85,'M9 29Q31 3 55 28M15 14Q28 48 55 39M9 20Q25 37 53 18') +
  p(brass,'M2 7 6 4H59L62 8 61 14 57 16H7L3 13ZM2 51 7 48H57L62 51V57L57 60H6L2 57Z') +
  pair(p(gold,'M2 7 6 4H12V13H2ZM2 51 7 48H12V57H2Z') +
    p(sun,'M2 7 6 4 9 5 5 8H12L3 10ZM2 51 7 48H12L6 52H12L4 54Z')) +
  p('ebb162','M11 5H53V13H11ZM11 49H53V57H11Z') +
  p('ffebb0','M11 5H53V10L11 8ZM11 49H53V53L11 52Z') +
  p(brass,'M11 4H16V14H11ZM48 4H53V14H48ZM11 49H16V58H11ZM48 49H53V58H48Z') +
  p(gold,'M12 5H15V8H12ZM49 5H52V8H49ZM12 50H15V53H12ZM49 50H52V53H49Z') +
  group('translate(-63.48 7) scale(.44 .84)',
    p('2f89bb','M170 26 185 44H242L264 26 239 31H193ZM193 31 200 19H233L239 31Z') +
    stroke('9efaff',3,'M170 26 185 44H242L264 26 239 31H193ZM193 31 200 19H233L239 31M214 31V14L226 16') +
    shipLamps.map(([x, y]) => group('translate(' + x + ' ' + y + ')',
      p('f99b29','M-6-2 0-4 6-2V2L0 4-6 2Z') + p(white,'M0-5 2-1 9 0 2 1 0 5-2 1-9 0-2-1Z'))).join(''))

export const stationGifts = { 'station-16': seaGlass, 'station-17': chart }
