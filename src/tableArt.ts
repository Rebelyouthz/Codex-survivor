import { pottery } from './housePlate.ts'
export { housePlate } from './housePlate.ts'

// Looking across Liv's table towards the little east window. All coordinates
// are local. No paint servers, filters, fonts or links to a hidden sprite.
const dark = '2e1d29'
const cream = 'fff6d8'
const butter = 'ffdc88'
const light = 'fffde7'
const group = (tx: string, art: string) => `<g transform="${tx}">${art}</g>`
const at = (x: number, y: number, art: string, scale = 1, angle = 0) =>
  group(`translate(${x} ${y})${angle ? ' rotate(' + angle + ')' : ''}${scale === 1 ? '' : ' scale(' + scale + ')'}`, art)
const fade = (alpha: number, art: string) => `<g opacity="${alpha}">${art}</g>`
const p = (color: string, d: string) => `<path fill="#${color}" d="${d}"/>`
const l = (color: string, w: number, d: string) =>
  `<path fill="none" stroke="#${color}" stroke-width="${w}" stroke-linecap="round" d="${d}"/>`
const o = (color: string, x: number, y: number, rx: number, ry = rx) =>
  `<ellipse fill="#${color}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`
const row = (n: number, render: (i: number) => string) => Array.from({ length: n }, (_, i) => render(i)).join('')
const glint = (x: number, y: number, size = 1) =>
  at(x, y, p(light, 'M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z'), size)

function oak() {
  const grain = l('713433', 1.8, 'M0 13Q69 19 101 11T220 9M401 13Q455 20 497 14T552 11M-8 43Q38 33 83 33T204 37M321 39Q368 27 404 36T548 31M81 38Q119 37 151 43M453 24Q486 27 505 23T540 24') +
    p('ffa957','M0 7 110 3 49 10ZM378 10 453 5 475 11ZM0 25 86 31 16 31ZM467 40 548 32 508 41ZM86 40 114 40 122 42ZM492 19 533 17 498 20Z') +
    p('81342b','M19 22Q51 11 80 22 107 28 154 21L127 28Q93 30 55 21L29 21 51 24ZM399 23 469 20 418 27 382 26Z')
  const boards = ['8e4533','b15a34','ab4e30','bf6438','a34730','783133']
  return p('48222b','M0 0H540V236H0Z') +
    group('skewY(-5)', row(6, i => at(0, i * 48, p(boards[i], 'M0 0H540V46H0Z') +
      l('ef914e', 2, 'M0 1H540') + fade(.64, i % 2 ? group('translate(540 0) scale(-1 1)', grain) : grain)))) +
    fade(.28, p('301d39','M310 0H540V236H422L245 70Z')) +
    fade(.42, p('ffdf7b','M0 0H82L293 236H147L0 68ZM100 0H290L505 236H322ZM314 0H405L540 156V236H526Z')) +
    fade(.23, p('622634','M0 78 540 22V42L0 104Z')) +
    fade(.22, p('ffb453','M0 0H340L453 139 143 154Z')) +
    fade(.34,p('2b2241','M0 193 365 171 540 122V236H0ZM419 0H540V235H511Z'))
}

function linen() {
  return p('35232c','M0 68 108 46 198 236H0Z') +
    p('194355','M0 62 100 41 188 236H0Z') +
    p('23717a','M0 62 100 41 177 236H92L79 208 70 236H7Z') +
    p('35918c','M0 62 62 49 74 145ZM68 48 99 42 150 185Z') +
    p('184656','M69 51 146 236H110L78 155ZM0 199 4 120 48 236H34Z') +
    l('56aca2', 2.5, 'M23 60 81 206M28 59 82 195M75 48 156 233M5 89 107 68M2 96 112 74M7 208 150 181M6 215 160 188') +
    l('ffc277', 2.2, 'M0 69 98 48 124 105M8 62 64 236M14 62 71 236M0 222 152 193') +
    p('91d6bc','M0 85 61 72 24 83ZM64 224 80 180 72 226Z')
}

function utensil(fork: boolean) {
  const head = fork
    ? 'M-16-29-11-29-10-4H-7L-6-29H-3L-2-4H2L3-29H6L7-4H10L11-29H16L14 3Q13 11 5 15H-5Q-13 12-14 3Z'
    : 'M0-27C25-25 23 16 0 17-23 16-25-25 0-27Z'
  const handle = 'M-4 10Q-3 72-9 106-11 123 0 126 11 123 9 106 3 72 4 10Z'
  return at(46,102,fade(.44, at(7,5,p(dark,head+handle))) +
    p('a2c6c7',handle+head) +
    p(cream,'M-3 14-1 67-6 114-2 123Q-11 124-7 91Z') +
    p('486480','M1 18 2 76 8 106 5 118 3 103 0 98ZM-4 113 0 106 4 113 0 120Z') +
    (fork ? l(light, 2, 'M-14-26-12 1-7 8M-5-25-4-3M5-26 5-6M13-28 12-9')
      : p('426577','M0-23Q22-13 10 7L-15 0Q-16-18 0-23Z') +
        p(cream,'M-2-22Q-24-9-8 11-27-5-8-22ZM-9 7 9 5Q2 12-9 7Z') +
        p('80bfcc','M-12-9Q-6-21 6-16L13-5-5-2Z')) +
    l('c99a58', 2.7,'M-5 19H5M-5 23H5M-6 97H6') + glint(-11,-17,.67), 1.03,-19)
}

function leaf() {
  return p('215140','M0 0-6-1-12-10-14-7-17-16-20-15-20-24-23-23-23-31-26-31-23-43-15-37-15-34-8-33-10-29-4-26-6-22 0-17-2-14 1-9Z') +
    p('77aa36','M0 0-23-43-15-37-15-33-8-33-10-29-5-26-6-22 0-17-2-14 1-9Z') +
    p('bbe158','M-21-38-10-31-17-33-6-24-13-27-2-14-9-19Z') +
    l('d4e780',1.25,'M-21-37 0-1M-15-18-6-12-6-21M-21-29-12-23')
}
function mint() {
  const blade = leaf()
  return at(1,0,blade,.84,-33) + at(1,1,blade,.94,60) + at(0,0,blade,.73,119) +
    l('e2f09b', 2,'M2-3-7 9')
}

function jug() {
  const daisy = p(cream,'M-2 0Q-12-13-1-14 6-13 2-2 8-14 14-5 16 2 5 2 18 6 8 12 4 16 0 5-5 17-12 9-17 5-4 3-17 0-11-8-6-11-2 0Z') +
    o('f29317',0,1,6) + o('ffdf4f',-1,-1,4,3)
  return fade(.45, o(dark,41,38,72,29)) +
    p('17374c','M0 1H61Q92 39 62 53 24 61 0 49Z') +
    p('31808c','M0 1H59Q71 18 64 41 30 53 0 42Z') +
    p('70bcaf','M8 30Q19 37 50 32L35 41 16 39Z') +
    l(butter,3,'M0 39Q29 53 67 39M7 8Q55 11 70 6') +
    l('5e923d',3,'M32 9Q51 46 109 10M94 26 125 29') +
    at(52,26,mint(),1.15,61) + at(100,33,leaf(),.9,138) + at(57,25,leaf(),.75,-66) +
    at(108,11,daisy,.86,-16) + at(41,25,daisy,1.14,8) + at(7,7,daisy,.9,45)
}

function plate(index: number, far = false) {
  return group(far ? 'translate(483 30) scale(1.19 .68)' : 'translate(252 125) scale(1.75 1.04)',
    fade(.24,o('171827',6,10,95,96)) + fade(.35,o('301932',4,9,91,92)) +
    o('402534',1,5,89,90) + o('88606a',0,3.8,88,89) + o('cb9976',-1,2,88,89) +
    pottery(index, far))
}

function steam(x: number, y: number) {
  return at(x,y,fade(.52,p('fff8d8','M0 0C-22-21 14-26-4-53 23-26-14-24 0 0ZM13-11C21-26 40-30 16-53 45-38 25-27 13-11Z')) +
    fade(.32,l(cream,2,'M-16-9Q-25-15-12-29T-17-62')))
}

function cup(coffee: boolean) {
  const rim = coffee ? '63999b' : 'c7773c'
  return l(dark, 15, 'M36-1C84-9 75 29 36 33') + l(rim, 11, 'M36-1C84-9 75 29 36 33') +
    l(butter, 3, 'M49-2Q73-3 64 13') +
    p('452733','M-48-3Q-46 37-30 44-1 58 31 44 45 37 48-3Z') +
    p(coffee ? '1e5663':'9b4532','M-47 0Q-43 38-29 42 6 55 32 40 45 31 47-2Z') +
    p(coffee ? '428d85':'d87332','M-46 0-39 25Q-26 46 9 44L28 38 29 0Z') +
    p(coffee ? 'b8dfc7':'ffbe4a','M-44 10-37 29-28 34-32 19ZM-27 22-25 35-20 38-23 23Z') +
    l(butter,1.8,'M-38 29Q-3 56 39 29M-32 37Q-8 55 27 41') +
    p(cream, 'M-10 27Q-3 26-1 35-10 33-10 27ZM0 36Q2 25 12 26 11 34 0 36Z') +
    o('59312a',0,-1,49,26) + o(cream,0,-2,48,25) +
    o('ad7661',0,-3,44,21) + o('583032',0,-1,42,19) +
    o(coffee ? '341d22':'a34518',0,1,40,17) +
    p(coffee ? '9e5221' : 'fe9525','M-34-8Q3-23 34-8 21-12-9-10-46-3-18 12-49 5-34-8Z') +
    (coffee ? p('e1a15e','M-30-2C-21-15 18-12 27-4 12-12-21-7-22-2-25 6 22 13 30-2 30 15-33 10-30-2Z') +
      p(cream,'M29 2Q1 3-17-6-5-8 6-2 17-10 20-6L13-2 22-4Q25-1 17 0ZM17 3Q5 10 1 4L-13 4-17 0Z')
      : p('ffc860','M-25 9Q14 17 35 1L28 11 10 16-11 14Z')) +
    p(cream,'M-36 0-18-6-15-2-33 4ZM-14-8-7-10-6-5-11-3Z') + glint(-34,-17,.8)
}

function bowl(broth: string, surface: string, garnish: string) {
  return fade(.43, o('663336', 7, 37, 88, 31)) +
    p('412331','M-112-30Q-107 25-64 49-8 80 61 51 108 31 112-30Z') +
    p('b48c7c','M-109-30Q-101 45-31 56 94 79 109-30Z') +
    p('e1c59c','M-109-30C-102 44-41 65 34 52L57-6Z') +
    p(cream,'M-100-8Q-89 32-37 47L-56 12Z') +
    l('166773',4,'M-99 4C-62 56 61 56 100 4') +
    l('d78e4f',2.2,'M-85 21Q-13 79 84 21') +
    o('644532',0,-27,112,58) + o('fff3ca',0,-29,112,57) +
    o('368a87',0,-30,107,53) + o('dfcd9f',0,-29,104,51) +
    o('9f7d58',0,-29,100,47) +
    o(broth,0,-25,99,44) + o(surface,0,-21,97,40) +
    p('fff8ca','M-100-31Q-92-64-35-69-86-57-100-31ZM-85-7Q-29 31 70 3 2 37-85-7Z') +
    at(0,-25,garnish) + glint(-87,-62,.8)
}

const pea = o('2b5934',1,2,7,6) + o('8ab633',0,0,6,5) + o('e3ec8b',-2,-2,2.4,1.3)
function soup() {
  const swirl = p('6ea82f','M-91 2Q-85-29-33-31-85-13-68 5 29 38 86 0 73 38-20 38-94 32-91 2ZM-13-9Q14-28 33-4L21-1 -5-4Z') +
    p('fff1be','M75-14C137 18-58 59-77 9-91-22 8-41 44-16 67 0 12 23-26 8 8 17 53 1 36-12 6-32-82-9-66 8-32 44 112 19 75-14Z') +
    p('ceec63','M-36 19Q20 28 31 11L16 21 3 24ZM25-35Q67-31 76-13L56-17Z') +
    at(-38,6,pea) + at(-25,13,pea,.82) + at(65,0,pea) + at(53,9,pea,.76) + at(35,-25,pea,.94) +
    p('535c1c','M-49-33H-45V-30H-49ZM-22-21H-17V-18H-22ZM-54-4H-48V-2H-54ZM38 13H42V16H38ZM78 8H82V10H78ZM47-14H51V-12H47ZM-12 30H-17V28H-12Z') +
    p('f7ef97','M-59 8l8 3-6 2ZM-30-8l6 1-1 2-6 1ZM52-10l11 1-4 2-9-1ZM20 31l9-2-5 4ZM-16-31l11-3-4 4Z') +
    p('87401e','M-64-17-48-21-42-10-47-5-62-6ZM35 8l12-4 6 10-13 6Z') +
    p('ffc157','M-65-19-49-23-44-13-60-10ZM35 6l12-4 4 7-13 6Z') +
    p(butter,'M-63-18-49-22-52-19-60-15ZM38 7l7-4 2 4-5 2Z') + at(5,5,mint(),.88,-1)
  return bowl('396935','a4c242',swirl) + steam(-37,-67)
}

function strawberry() {
  return p('922538','M-4-18C-34-27-33 10 0 27 33 11 30-27-4-18Z') +
    p('e63729','M-7-17Q-30-21-19 4L-1 20Q16 10 17-8 12-24-7-17Z') +
    p('ff8164','M-21-8Q-14-19 0-13L-13-8-17 1ZM3-10 15-13 10-6Z') +
    p(butter,'M-13 0-10-3-9 4ZM-17-7H-14V-4ZM-4-5H0L-2 0ZM8-5H12L10 1ZM6 3H10L7 9ZM-5 5H-2L-3 10ZM0 12H3L1 16Z') +
    p('235134','M-21-18-8-18-12-29 0-21 7-29 10-21 21-19 10-16 11-11 0-14-5-8-8-14-17-13Z') +
    p('7eaf31','M-10-24 0-20 6-25 7-19 15-19 6-16 0-18-5-11Z')
}
function oatBowl() {
  const berries = berryBlue()
  const oats =
    p('dc955e','M-89 4-68-10-55 0-59 8ZM-31-18Q6-30 20-26L-4-12ZM40-14 77-7 58-19ZM-57 15-33 5-12 22ZM11 21 33 12 61 18Z') +
    p('cd3252','M-71 7Q-51-26 1-27-28-19-29-6L-16 16Q40 26 70 3 65 19 23 25 6 36-38 17L-28 20-5 34Q-64 26-71 7Z') +
    p(cream,'M-88 1Q-41-33 0-34-49-30-75 3L-69 11ZM-38 19Q32 37 74-8L66 8 76 9Q41 29 19 30Z') +
    p('fff3ad','M-74-19l7-2 2 3-5 2ZM-85-11l7-1 1 4-6-1ZM58-25l8 3-3 3-6-2ZM74 6l6-5 5 2-6 5ZM-80 8l12-2-5 5ZM-61-23l10-3 4 4-9 2ZM51 19l11-3-1 5-10 3ZM-15 33l6-3 9 2-5 4ZM65-15l8-2 6 5-11 2ZM33-24l8-4 5 1-9 7ZM-43 25l9-4 6 4-10 3ZM81 1l8-3 4 4-7 2Z') +
    at(-44,-8,berries) + at(-29,-22,berries,.88) + at(26,9,berries,.97) +
    p('dc8a47','M-84-5l11-4 4 4-10 2ZM68 5l7-1-1 4-8 1ZM24 30l9-7 8 3-9 4ZM-59 17l8-3 7 4-11 1Z') +
    at(6,-6,strawberry(),1.1,13) + at(-29,4,strawberry(),.96,-23) +
    at(44,-5,strawberry(),.84,42) + at(-58,7,berries,.9) + at(7,21,berries,.84) +
    at(19,-12,mint(),.63,9)
  return bowl('b86b4a','f6cf8f',oats)
}
function berryBlue() {
  return o('291c3d',0,2,11,10) + o('485181',-1,-1,10) +
    p('8ad8e5','M-9-2Q-8-10 1-10L-6-4-7 1Z') +
    p('261f4b','M-5-5H-1L1-10 4-5H7L5-2 6 1 0-2-4 0-2-3Z')
}

function toast() {
  const crust = 'M-85 28-77-17C-101-32-74-57-39-55-1-63 95-55 86-25L80-8 92 31Q92 45 76 46H-70Q-88 44-85 28Z'
  const bread = p('733127',crust) + at(0,-10,p('b85325',crust)) +
    p('f1a043','M-78 20-71-25C-94-48-49-61-10-59S104-58 72-20L84 29-78 26Z') +
    p('ffda7f','M-74 16-67-28Q-94-54-19-56 90-57 65-19L78 23H-70Z') +
    p('b86a29','M-77-38-69-45-62-41-67-33ZM-71 3-58 0-59 5ZM-42-49H-31L-33-45H-47ZM63 7 72 8 66 13ZM46-49 57-46 60-41 50-43ZM-62 16-52 12-42 17ZM11 19 22 17 25 20ZM-63 38H-8L-35 42Z')
  const comb =
    p('9e4211','M-50-24-34-33 41-30 57-15 57 16 42 23-42 23-51 8Z') +
    p('ff9d1c','M-50-25-37-35 42-32 57-18 50 7 39 15H-44L-51-1Z') +
    p('ffe767','M-51-20-42-34H45L56-20 52-3 56 6 46 12H-46L-52 2Z') +
    row(3,r => at(-40+(r%2)*8,-25+r*14,
      row(6-(r%2),c=>at(c*16,0,p((c+r)%3?'e67612':'fba826','M0-7 7-4V4L0 8-7 4V-4Z') +
        p('aa400b','M-7 4V-4L0-7 7-4 0-5-5-1Z'))))) +
    p('ffa31e','M-35 11Q-21 8-17 17L-15 30Q-12 52-21 43L-25 23ZM25 12 40 6Q39 19 35 33 31 43 29 32Z') +
    l('ffeb77',2.1,'M-23 21-20 33M32 22 32 30M-48-13-44-24M3 9H19') +
    glint(39,-24,.72) + glint(-8,-4,.64)
  return fade(.36,o('6d3230',0,26,106,38)) + at(-12,10,bread,.99,10) +
    at(3,-4,bread,1.01,-13) + at(-3,-8,comb,.99,-11) +
    p('e78b12','M49 32Q53 28 62 26C54 44 78 39 71 48 62 55 42 46 50 42Z') +
    l('ffebab',2,'M55 32Q53 39 59 42M56 46H62')
}

const salt = p('fcfff0','M-21-17-15-20-12-16-18-11ZM2-27 6-24 3-20-1-23ZM14-6 21-9 24-4 18 0ZM-35-4-31-8-27-6-28-2ZM-3 4 2 2 4 8-2 8ZM22-22 25-25 31-21 27-16Z')
function rolls() {
  const roll = o('6d2d23',3,6,56,35) + o('b74e20',0,0,56,35) +
    p('dd7027','M-54-5C-29-60 61-30 51-6Q25 23-1 25-49 24-54-5Z') +
    p('f99b3a','M-55-5Q-48-30-17-31-48-15-24 4L-36 2ZM-31 11Q-23-18-1-33 27-36 41-19 12-9 3 11Z') +
    p('9a381b','M-41 13Q-26-31 5-34-17-30-31 19ZM-16 29Q3-24 41-23 18-19-7 29ZM12 27Q33-10 54-7 37-4 22 30Z') +
    p('ffdc85','M-45 8Q-35-30-4-33-37-17-36 13ZM-25 24Q1-22 37-24 5-14-15 26ZM6 29Q24-9 51-8 27 1 17 29Z') +
    p(cream,'M-43-9Q-41-17-32-19L-37-11ZM-8-2 5-16 17-17ZM22 7 30 1 32 0ZM-18 2l6-5 1 4-5 3ZM35-10l5-3 3 2-6 4Z') + salt
  return fade(.52,o('69332a',3,19,108,49)) + at(-45,-21,roll,1,-14) + at(48,-23,roll,1.04,21) +
    at(1,21,roll,1.14,10) + at(-77,21,mint(),.63,-39)
}

function tart() {
  const arc = p('bb3427','M-16-64Q-25-92-3-102L28-99Q6-92 0-61Z') +
    p('ffe496','M-13-65Q-21-91 0-97L23-98Q3-90 0-61Z') +
    p('f6a836','M-11-67Q-14-85 3-91L14-91Q5-86-2-63Z')
  const petals = row(15, i => group('rotate('+ i*24 +')', arc))
  const star = row(7, i=>group('rotate(' + Math.round(i*360/7) + ')', p('833519','M0 0Q-16-16 0-34 14-18 0 0Z') + o('330e21',0,-17,4,9)))
  return o('84351d',2,9,113,62) + o('c45c21',1,1,113,63) +
    l('f8ad46',5,'M-97 31Q-18 87 90 40M-83 45Q-25 76 7 66') +
    group('translate(0 -10) scale(1 .56)', o('f3a342',0,0,114) +
      o('ffcb56',0,0,109) + o('dc5721',0,0,101) +
      petals + group('rotate(12) scale(.67)',petals) + o('ba3720',0,0,39) +
      o('ffbf39',0,0,35) + l('fff2ab',3,'M-96 2A96 96 0 0 1-12-96M-29 91Q19 103 56 74M-56-26Q-39-56-9-59') +
      p('f06a28','M-27 4Q-4-38 25-4L34 11Q12-7-27 4ZM-27 12Q8 24 24 6L16 23-8 26Z') +
      group('scale(.72)',star) + glint(-42,-81) + glint(57,66,.72))
}

function chocolate() {
  const square = p('230f1b','M0 0H30V36H0Z') + p('764333','M0-2H29V30H0Z') +
    p('b4653e','M0-2H29L24 4H5V24L0 30Z') + p('49232a','M5 4H24V25H5Z') +
    p('82412e','M9 10 20 9 19 20 16 13Z')
  return row(3,n => group('translate('+n*31+' 0)', square))
}
function coffee() {
  return fade(.42,o('643120',-11,32,89,37)) + at(-30,-31,cup(true),1.46) +
    group('translate(1 29) rotate(-17) skewX(-5) scale(1.13 .8)',chocolate()) +
    group('translate(7 3) rotate(6) scale(.93 .83)',chocolate()) +
    at(-48,47,pods(),.54,10) + steam(-41,-54)
}

// Little clues left beside the second place. The pods, salt cellar, crumbs
// and cut fruit change with what Liv has brought down from the pantry.
function pod() {
  return p('214432','M-43 4Q-4-23 42-7L28-5Q-4 19-43 4Z') +
    p('96b532','M-43 3Q-10-23 42-7L18-6Q-3 12-43 3Z') +
    p('ddf574','M-41 4Q-3-15 33-7L16-6Q5 4-41 4Z') +
    at(-19,0,pea) + at(-6,-3,pea) + at(7,-5,pea,.84)
}
function honeyDipper() {
  const shape = 'M-60-8H-16Q-12-20-4-16L3-6 69-4V5H2L-5 16Q-21 20-25 10H-56Z'
  const ridges = 'M-50-14V14M-39-17V17M-27-17V17M-15-17V17M-4-14V14'
  return fade(.55,at(5,6,p('5d2330',shape))) + p('a44620',shape) +
    p('f1a448','M-30-10-1-8 71-5 70 0-22 2Z') +
    p('ffd78d','M7-5 79-4 16-2Z') +
    o('f49113',-29,0,31,16) + l('a64a1a',7,ridges) + l('ffbe31',4,ridges) +
    p('ffe27b','M-56-8Q-41-20-7-11L-21-9ZM-55 4-24 7-34 10Z') + glint(-42,-12,.9)
}
function pinch() {
  return p('572538','M-30-2Q-27 21 3 19 29 18 30-2Z') +
    p('3e6789','M-29-3Q-27 15-1 16 22 17 26-2Z') +
    l('8fc7e1',3,'M-23 7Q-5 17 13 10') + o('ffe7b5',0,-2,32,14) +
    o('345770',0,-2,29,12) +
    p(light,'M-26 1-19-7-14-6-10-12-6-10 2-17 7-12 12-13 25 2Q3 16-26 1Z') +
    p('bfdbdc','M-14 3-10-6-6-3ZM2-11 13-6 11-2ZM-4 6 6 0 16 3Z')
}
function apple() {
  const slice = p('971f2e','M-33-10Q-27 24-1 24 31 22 32-13L-4 0Z') +
    p('ef5441','M-33-13Q-29 17 1 17L-18 1Z') +
    p('ffcd85','M-32-14Q-23 12 3 15 26 13 32-16L-6-17Z') +
    p(cream,'M-31-16Q-26 4-5 7 15 8 31-16L8-10 2-14-5-8Z') +
    p('66332a','M-7 0Q-12-6-3-5L2-1Z')
  return at(20,-12,slice,1,16) + at(-1,4,slice,1,-17) +
    p('8c3717','M-7 18 44-1 59 5 0 31Z') +
    p('da7530','M-9 16 47-5 56 1-2 23Z') +
    p('ffc66e','M-8 18 42-2 34 3Z') + l('53212a',4,'M-5 21 50 0')
}
function pods() {
  const spice = p('4d5a28','M-18 2Q-5-18 17-2 2 14-18 2Z') +
    p('b4b848','M-18 1Q-6-15 17-2 2 4-18 1Z') +
    p('ffe183','M-13 0Q-3-7 12-3L0-4Z')
  const bean = o('371a22',0,1,11,7) + o('733927',-1,-1,10,6) +
    l('230f1b',2.4,'M-11 1Q-4-4 0-1T10-3') + p('c16f3a','M-8-4-2-7 1-5Z')
  return at(-33,0,bean,1.08,-30) + at(-14,7,bean,.92,14) + at(30,-14,bean,1,34) +
    at(-4,-7,spice,1.25,-31) + at(24,7,spice,1.3,25) + at(3,13,spice,.92,-10)
}
function pantry(i: number) {
  const shade = fade(.34, o('2d1325',473,210,47,13))
  switch (i) {
    case 0:
      return shade + at(480,207,mint(),.9,74) + at(461,203,pod(),1.15,-22) +
        at(423,217,pea,.95) + at(437,224,pea,.8)
    case 1:
      return o('b85815',432,214,21,6) + at(477,193,honeyDipper(),1.06,22) +
        p(butter,'M432 212 441 211 437 216Z') + o('ffd360',409,213,4,2)
    case 2:
      return shade + at(474,198,pinch(),1.28) + at(394,225,salt,.74,-12)
    case 3:
      return shade + at(447,202,strawberry(),1.02,-52) + at(485,192,strawberry(),.94,15) +
        at(492,214,berryBlue()) + at(510,198,berryBlue(),.79) + at(413,219,berryBlue(),.95)
    case 4:
      return shade + at(450,198,apple(),1.13)
    default:
      return shade + at(463,200,pods(),1.15,-9)
  }
}

const meals = [soup, toast, rolls, oatBowl, tart, coffee]
export function tableSetting(index: number, earned: boolean): string {
  const i = Number.isInteger(index) && index >= 0 && index < meals.length ? index : 0
  const glaze = earned && i === index ? i : -1
  const setting = oak() + linen() + jug() + utensil(i === 1 || i === 4) + plate(glaze, true) +
    fade(.46,o(dark,486,154,59,24)) + at(471,115,cup(false),.9) +
    plate(glaze) + at(252,125,meals[i]()) + pantry(i) +
    fade(.28,l('fff5be',1.8,'M140 14Q159 10 174 15T217 13M233 11 288 5M346 4 376 2M359 12l18-1M15 152l9 23M367 225l31-5')) +
    fade(.35,p('ffe6a9','M39 54l5-3 6 1-4 4ZM120 27l8-5 4 4-6 3ZM338 19h8l-1 3-8-1ZM386 211l11-3-5 6-7-1ZM171 221l6-3 2 4-5 2ZM365 31l4-1 2 2-4 1Z'))
  return '<svg xmlns="http://www.w3.org/2000/svg" width="540" height="236" viewBox="0 0 540 236" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true" focusable="false" stroke-linejoin="round">' +
    setting + '</svg>'
}
