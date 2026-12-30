// The eight techniques of Rescue Nine. A small gilt rim distinguishes a
// lesson from the unframed object it can replace. The same 64-unit cut works
// on the 29 px Cabin switch and in the texture atlas for a large reward.
import { disc, group, paint as p, pair } from './rewardPieces.ts'

const night = '101827'
const gold = 'ffb53d'
const sun = 'ffe9a1'
const ice = 'daffff'
const white = 'fffef6'

function line(color: string, width: number, d: string) {
  return `<path fill="none" stroke="#${color}" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`
}
const rim =
  disc('311e25',31.6) + disc('a96536',30.5) + disc('fac269',30,32,31) +
  p('fff3c1','M2 32A30 30 0 0 1 43 3L13 42ZM60 23Q63 30 59 42L47 53 47 37Z') +
  disc('553035',28.5) + disc(night,27) +
  pair(p('fff2ab','M1 32 5 28 8 32 5 36Z') +
    p('ae5931','M12 12 23 3 19 9ZM9 47 7 50 16 55ZM25 60 31 63V60Z') +
    p('fff8d1','M17 8 26 2 22 6ZM23 57 30 59 28 60Z'))
const arc = (face: string, light: string) =>
  rim + disc(face,25.5) + p(light,'M7 32Q8 8 32 6.5 40 6 46 11L24 36 27 25 11 46Q7 39 7 32Z')
const glint = (x: number, y: number, r = 1) =>
  group(`translate(${x} ${y}) scale(${r})`, p(white,'M0-7 1.6-1.6 7 0 1.6 1.6 0 7-1.6 1.6-7 0-1.6-1.6Z'))

// Eilidh. A breaker turns back on itself, catching a full charge.
const fair =
  arc('0c3851', '155b72') +
  p('1386bd','M6 38Q21 39 23 24 31 5 46 20 34 18 34 29 38 39 56 33 53 54 34 57 11 56 6 38Z') +
  p('32efe6','M6 38Q19 37 22 23C24 10 41 8 47 23Q40 20 36 25L33 33 28 28Q24 46 9 45ZM19 52Q28 51 35 46L49 47Q37 60 19 52Z') +
  p(ice,'M8 37Q16 36 21 24C25 11 36 6 47 18L40 17 44 24 36 20 30 25 30 21Q24 38 8 37ZM21 49Q32 47 37 40 49 34 57 30L53 40Q44 38 39 44L40 40Q34 48 21 49Z') +
  p(night,'M38 6 52 6 43 23 52 24 25 57 30 36 18 37Z') +
  p(gold,'M39 8H49L37 27 48 26 29 50 33 34 22 35Z') +
  p('fffbba','M39 8H45L31 30 22 35ZM34 31 48 26 29 50Z') + glint(17,19)

// Cem. A moth gathers blue experience stones into its lantern-bright body.
const moth =
  arc('1d254e','334979') +
  pair(
    p(gold,'M33 26Q25 16 7 13 8 32 20 34 11 42 21 50 30 50 33 34Z') +
    p('f46431','M28 34 12 19 14 29 22 32 26 31ZM28 37 19 40 19 46 25 48Z') +
    p(sun,'M8 13Q23 15 31 24L24 22 11 17 11 25ZM16 40 24 35 20 41 22 47Z') +
    disc('75233c',3,20,25) + disc('fffee4',1.8,20,24) +
    line(sun,2,'M31 25Q30 18 25 16') +
    p('66f0fa','M7 30 11 35 7 41 3 35Z') + p(white,'M7 30V36L3 35Z')
  ) +
  p(night,'M32 17 43 32 32 49 21 32Z') +
  p('159dff','M32 21 40 32 32 45 24 32Z') +
  p('4df8ff','M32 21 40 32H32V45L24 32Z') +
  p(white,'M32 21V34L24 32ZM32 45 35 52 32 58 29 52Z') + glint(32,10)

// Rúnar. Two cards, both struck from the deck.
function card(x: number, turn: number, ink: string, face: string) {
  return group(`translate(${x} 30) rotate(${turn})`,
    p(night,'M-12-19H12V19H-12Z') + p(ink,'M-10-17H10V17H-10Z') +
    p(face,'M-10-17H10L-10 5Z') + p(sun,'M-9-15H-2L-9-8ZM9 15H2L9 8Z') +
    line(night,6,'M-6-7 6 7M-6 7 6-7') + line('fff7d2',2.8,'M-6-7 6 7M-6 7 6-7'))
}
const turns =
  arc('502539','862635') +
  card(20,-16,'a73a34','ec6a42') + card(43,15,'e14425','ff9c2a') +
  p(gold,'M30 50 38 56 28 56ZM16 49 24 49 21 54ZM45 50 50 48 47 54Z') + glint(34,12,.9)

// Alva. A scarlet thread and steel needle pierce the target.
const eye =
  arc('47213b','853456') +
  pair(p('ffb77d','M7 29Q15 15 32 15V20Q20 19 7 29ZM8 36Q20 51 31 48V52Q15 51 8 36Z')) +
  p('fff9dd','M5 32Q32 6 59 32 32 59 5 32Z') +
  disc('642339',13) + disc('fb4356',11) + disc(night,6) +
  p('d2f3ff','M12 52 29 30 43 20 49 21 48 26 34 35Z') +
  p('537188','M12 52 42 24 48 26 34 35Z') +
  line('fc3457',3.3,'M43 24C59 15 47 7 44 12S46 26 56 20') +
  glint(26,26) + glint(44,23,.64)

// Renzo. A winged boot runs through the return arrow.
const second =
  arc('332753','583a7f') +
  p('b278ed','M12 38C15 53 36 61 46 46L41 40Q28 55 12 38ZM45 19H5L17 23H37ZM38 26H8L19 30H36Z') +
  p('65f4e3','M15 49C45 70 69 36 47 15L54 11 34 9 40 27 43 21C57 39 40 59 15 49Z') +
  p(ice,'M32 54Q48 53 51 35 54 51 39 55ZM34 9 54 11 43 15 40 27Z') +
  p('9652bc','M12 13 21 16 36 21 32 31 45 37 43 43H30L26 40 23 43 16 38 24 28Z') +
  p(white,'M9 10Q24 11 36 21L33 31 38 34Q45 33 44 40H31L25 36 21 39 16 36 25 28 14 24 25 24 10 17 24 19Z') +
  p(sun,'M21 13 32 21 17 15ZM22 28 34 24 33 30 26 32ZM25 34 40 40H32Z') + glint(49,39,.7)

// Nura. A fresh brass round sliding into the perfect reload window.
const hands =
  arc('432734','7f3241') +
  line('f59542',4,'M16 46Q5 34 15 20M48 44Q59 33 49 20') +
  p('81ffe2','M7 17 20 12 18 25ZM44 39 57 44 44 52Z') +
  p(gold,'M26 27Q26 15 32 7 38 15 38 27L41 30V48H23V30ZM22 50H42V55H22Z') +
  p('f3723a','M32 7Q38 15 38 27H26Q26 15 32 7Z') +
  p(sun,'M32 7Q29 19 31 27H26Q26 14 32 7ZM25 30H31V48H25ZM22 50H32V55H22Z') +
  p('643232','M36 29H41V48H36ZM26 26H38V29H26Z') +
  p(white,'M33 26 36 36 44 38 36 40 33 48 30 40 22 38 30 36Z') + glint(28,16,.68)

// Bo. A heart in the thaw, sprouting over the last shards of ice.
const thaw =
  arc('134064','236480') +
  p('5df397','M31 26Q14 27 13 10 29 9 31 21 34 8 49 8 48 23 34 26Z') +
  p('ecffbd','M13 10Q28 10 31 22L17 15ZM31 24Q35 8 49 8Z') +
  p('962746','M32 54C-12 30 16 10 32 25 48 10 76 30 32 54Z') +
  p('ff435a','M32 50C-8 26 18 10 32 25 46 10 72 26 32 50Z') +
  p('ffae9f','M12 35C7 20 24 14 31 25Q17 19 12 35ZM32 25Q49 11 53 26L44 22Z') +
  p('cb2643','M25 42 39 42 32 50Z') +
  p(white,'M29 27H35V32H41V38H35V44H29V38H23V32H29Z') +
  pair(p('80ecff','M32 54 13 45 22 54 32 59ZM19 44 13 38 15 44Z')) + glint(17,25,.75)

// Tove. A direct shot splits a crowned warden's brow.
const captain =
  arc('143646','176169') +
  p('e13b2d','M11 9 23 17 32 5 41 17 53 9 47 29H17Z') +
  p(gold,'M11 9 23 17 32 5 41 17 53 9 48 23H16Z') +
  p(sun,'M11 9 23 17H16ZM23 17 32 5V21ZM39 20 53 9 48 20Z') +
  p('d68244','M14 30 21 22H43L50 30 47 43 43 45 40 54H24L21 45 15 41Z') +
  p('ffebbd','M14 30 21 22H43L49 29 46 40 40 42 38 52H26L24 42 17 39Z') +
  pair(p('25172a','M17 29 29 34 27 39 20 38ZM27 46 30 45 29 54H27Z')) +
  p('572433','M31 38 36 44H29Z') +
  p('fd3c22','M8 56 34 28 31 24 38 25 39 14 43 22 59 9 48 24 55 26 44 30 44 40 39 34Z') +
  p(white,'M8 56 39 27 42 20 43 24 55 14 44 27 48 28 42 30 41 35 39 30Z') + glint(42,27)

export const crewArt = {
  'crew-0': fair,
  'crew-1': moth,
  'crew-2': turns,
  'crew-3': eye,
  'crew-4': second,
  'crew-5': hands,
  'crew-6': thaw,
  'crew-7': captain,
}
