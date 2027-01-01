import { bench, copy, each, group, line, oval, outline, paint, painting, post, put, symbol, wash } from './roomCarving.ts'

function sky() {
  return paint('@dawn','M0 0H540V160H0Z') +
    oval('@cool',311,50,239,124)+
    each(41,i=>copy('spark',13+i*83%516,2+(i*61)%87,.11+(i*9)%5*.06)) +
    group('inside-silk',paint('8bdac140','M0 0H199Q300 12 256 26Q212 38 297 43Q267 58 205 39Q179 36 198 30Q235 20 24 6L0 22Z M257 0H458Q401 37 376 37Q362 44 456 53Q348 56 322 34L304 29 362 17Z')+
      line('c8ffe559',1.3,'M55 0Q292 12 220 29Q176 48 314 46M334 5Q288 44 412 51')) +
    paint('334c65','M0 94 93 66 137 81 206 34 245 68 305 88 377 59 404 74 494 18 540 61V165H0Z') +
    paint('bbd3db','M165 61 206 34 242 66 210 49 213 54 201 46 184 58 191 49Z M455 46 494 18 530 52 505 36 496 44 489 30 479 42 478 36Z') +
    paint('183343','M0 122 60 79 175 103 279 62 352 86 413 112 466 77 540 97V142H0Z') +
    '<g color="#122234">' + each(11,i=>copy('fir',9+51*i,137+(i*19)%11,.36+(i*3)%7*.051)) + '</g>'
}
const stars = () => wash('dawn','0c1424 212f55 386474 a78055')

function radio() {
  return oval('@shadow',7,54,93,30) +
    put(-18,-92,line('141625',4,'M-27 56-3-31 16 55M-17 8H8M-10-11H2M-22 32H11') +
      line('aebeae',1.1,'M-25 46-3-31 8 15M-11 0-5-21 0-8-12-10-1 0-16 7 6 11-21 24 9 28-23 42M-3-28V-55') +
      oval('@amber',-3,-31,17)+group('inside-pulse',oval('ffa65d',-3,-31,3)))+
    outline('@plank','M-65-43-56-53H49L66-43V46H-65Z') + copy('grain',-39,-50,1.08) +
    outline('@iron','M-57-41H57V39H-57Z') +
    line('d3b480',1,'M-56-41H57V37 M-56 37H56')+
    copy('nail',-52,-37,.61)+copy('nail',52,-37,.61)+copy('nail',-52,33,.61)+copy('nail',52,33,.61)+
    outline('@copper','M-45-32H46V-1H-45Z')+paint('161823','M-41-29H42V-4H-41Z')+
    line('ffeab9',1.15,each(19,i=>'M'+(i*4-35)+'-25v'+(i%4?5:10)))+
    line('ffd77e',.9,'M-38-11H37M-26-8H-16M3-8H12')+
    group('inside-tuner',line('fd674c',2,'M3-30V-4')+oval('@amber',3,-17,18,31))+
    each(2,i=>put(i?30:-30,18,oval('11161b',0,0,14)+oval('@copper',0,-1,12)+oval('@iron',1,0,9)+
      line('f5d399',1.8,'M0 1-3-9') + copy('fleck',-2,3,.54)))+
    line('12181c',2.4,each(6,i=>'M-11 '+(7+i*4)+'H12'))+
    line('aabfbf',1.1,'M-12 5H11M-12 12H11M-11 24H13') +
    group('inside-pulse',oval('d2ffa2',44,-18,2.4))
}

function cards() {
  return oval('@shadow',0,43,125,24) +
    each(3,i=>put((i-1)*38,i===1?-15:1,
      outline('@brass','M-33-45-28-50H26L33-43V43L27 50H-27L-33 42Z') +
      outline(i===0?'@card':i===1?'@night':'@cloth','M-29-40-23-46H24L29-40V41L24 45H-23L-29 40Z') +
      line('e0b574',1.15,'M-24-36-16-40 15-40 25-34V34L14 40-15 40-24 34Z M-21-26 20-26 M-21 24H21') +
      line('cdd9cd',.9,'M-19 28H14 M-20 32H7M-19-32H3')+
      oval('101922',0,-1,22)+oval('@cool',0,0,36,37)+
      paint(i===1?'f0d488':'e2c092',i===1?'M-3-21 6-7 18-3 5 1 1 19-4 3-20-2-5-7Z':
        i===0?'M-20 0-3-13 18 0 0 16Z':'M-7 16Q-15-8 9-16L16-13 6-7 11 9Z')+
      oval('@glaze',0,-2,4)+copy('spark',0,-3,.64)+copy('fleck',-21,31,.6),1,(i-1)*18)) +
    outline('@post','M-102 21-69 24-37 33H32L78 21 107 19 91 56H-85Z')+
    copy('grain',-61,33,1.08)+copy('grain',27,28,.98)+line('af854c',1.6,'M-86 31-40 42H29L89 30M-53 53H48')+
    outline('@copper','M-23 39 1 24 21 37 2 55Z')+
    line('fff9ad',2,'M-14 40 1 31 12 37 2 45-7 40')+copy('nail',0,39,.63)
}
function board() {
  const traces = 'M-60-30H-41L-17-8M-60-19H-41L-20-2M-66 16H-43L-33 5H-11 M-46 28H-27L-23 11H-9 M-2 17V33 M-3-17V-35M5-21V-29L13-34H45 M18-8H47L53-19H65M21 0H56L64-6 M8 14H29L42 26H56M16 7H43L58 17H66'
  return oval('@shadow',-3,44,114,20)+
    outline('@plank','M-86-52H86L92-39 99 53H-92Z')+
    outline('@brass','M-82-48H83L92 44H-90Z')+
    outline('@card','M-77-43H78L86 39H-84Z')+
    line('0a2335',5,traces)+line('e3ae61',1.9,traces)+
    each(6,i=>copy('nail',i%2?-72:73,-35+33*Math.floor(i/2),.84))+
    each(4,i=>copy('tube',i%2?-60:55,i<2?-16:13,.61,6))+
    oval('1c1c23',0,0,29)+oval('@copper',0,-1,27)+oval('0f2730',0,0,24)+
    line('dad5aa',1.1,'M-19 2A20 20 0 0 1 16-10M-16 12A20 20 0 0 0 19 6')+
    group('inside-pulse',oval('@cool',0,0,49,46)+
      paint('b8fcfc','M2-20-14 2H-2L-6 21 14-6H6L10-20Z')+copy('spark',4,-8,.6)) +
    line('261d1e',6,'M47-39Q76-93 99-26T98 50L83 79')+
    line('c17a3b',2,'M48-38Q76-90 98-26T96 50L82 79')+
    copy('fleck',37,31,.6)
}

export function questPaint(token: string) {
  return painting(token,stars()+wash('night','467b88 133852 212741')+wash('card','166368 114b4d 1b2633')+
    symbol('tube',outline('@copper','M-7-14H8L9 16H-9Z')+paint('293345','M-9-6H10V6H-9Z')+line('9cf5ef',2,'M-6-4V3M-1-4V3M5-4V3')),
    sky()+post(42)+post(177)+post(351)+post(510)+
    paint('@oath','M0 0H540V36L403 22 161 36 20 67 0 43Z')+
    outline('@post','M0 0H540V13H0Z M42 7 116 6 51 59 44 48 87 16 42 21Z M508 38 474 7 447 7 505 66Z')+
    line('a07945',1.3,'M3 13H118 M451 14 509 63 M90 14 49 53')+
    put(228,103,radio(),.87) +
    copy('chain',78,21)+copy('lantern',78,40,.87) +
    copy('chain',467,22)+copy('lantern',467,43,1.08)+
    bench(140)+paint('0c112094','M51 143 1 175 16 191 225 190 185 144ZM346 146 293 181 532 192 511 141Z')+
    group('inside-deal',put(122,130,cards(),.94,-5))+
    put(401,123,group('inside-grid',board()),1,4)+
    put(267,161,oval('@shadow',-5,13,39,12)+
      outline('@iron','M-39-5H36L43 14H-44Z')+line('d1bc8a',1.5,'M-35-3H33M-36 11H21') +
      copy('tube',-24,-6,.62)+copy('tube',26,-6,.75) +
      line('dfbc70',3,'M-23-8 7-14')+oval('32212a',10,-14,8)+oval('@brass',11,-17,7,5)))
}

function refraction() {
  const pupil = oval('130f1d',94,0,14,29)+oval('@copper',95,0,12,28)+
    oval('1b263b',97,0,10,26)+oval('@prism',99,-2,7,23)+
    line('9bfaf0',1.6,'M102-16 94-7M103-9 96 1')+
    group('inside-glint',copy('spark',99,-11,.89)) +
    oval('@cool',100,-4,40,44)
  return oval('@shadow',-8,80,113,22) +
    outline('@post','M-14 3-72 74-65 81-2 17 10 91 19 90 8 15 71 76 77 70 14 0Z') +
    line('ce8b45',2,'M-63 66-21 22M4 23 10 79M31 22 74 70') +
    outline('@brass','M-68 68-60 75-65 82-74 76ZM9 77 21 75 20 90 10 93Z M58 62 65 54 79 70 72 77Z') +
    outline('@iron','M-26-4H25L28 16H-29Z')+line('dcb879',1.6,'M-24 13H24')+
    group('inside-lens',put(0,-11,
      outline('@copper','M-103-6H-46V7H-96Z')+
      outline('@iron','M-101-12H-92V14H-101ZM-67-11H-39V11H-67Z')+
      outline('@barrel','M-42-13 63-22 70 24-42 15Z') +
      outline('@brass','M-53-16H-42L-41 15-51 16ZM72 27 47 26 44-24 70-26Z') +
      outline('@barrel','M62-29 96-28V29H61Z')+
      line('f5dda4',1.5,'M-39-11 38-17M-52-12H-44M65-24H89M-62-9H-55')+
      line('141424',2,'M-30 6 41 12M-68 8H-54M64 13 83 15') +
      copy('fleck',18,-12,.86,-4)+copy('fleck',-38,4,.72)+copy('fleck',68,16,.91)+
      each(6,i=>line('d5b684',1,'M'+(21+3*i)+'-19v'+(i%2?6:9)))+
      outline('@brass','M-26-15-20-17-20 17-26 16ZM-5-18H4L6 19H-3Z M73-29H80V30H72Z') +
      pupil,1,-25)) +
    oval('201423',0,2,18)+oval('@copper',0,2,16)+oval('@iron',0,1,11)+copy('nail',0,1,1.8)
}
function grimoire() {
  const page = outline('@vellum','M0 21Q30 5 78 19L63-27Q16-42-2-26Z') +
    line('ffda8b',1.6,'M0 18Q38 3 77 17M3-26Q27-40 62-26') +
    line('94522c',1,'M4 16V-21Q21-33 59-24L69 11Q31 3 4 16Z')+
    each(3,i=>copy('nib',16,-7+i*5,1.04,-3+i*2))+
    copy('nib',11,-17,.57,-6)+copy('nib',34,-21,.6,3)
  return oval('@shadow',0,35,131,25)+
    outline('@post','M-93 12-73-34-11-34 0-22 21-33 72-31 89 21 95 39 13 33 0 42-11 33-89 38Z')+
    outline('@paper','M-87 11 0-6 81 5 85 30Q46 20-3 36Q-33 22-84 34Z') +
    line('865232',1.4,'M-81 26Q-43 13-2 33Q26 16 81 27M-81 21Q-42 11 0 26 M5 26Q41 12 78 24') +
    page + '<g transform="scale(-1 1)">' + page + '</g>' +
    outline('@brass','M-89 22-77 29-72 37-89 39Z M72 37 85 27 93 39Z') +
    paint('@cloth','M-21 16-9 19-16 58-19 47-29 57Z')+
    group('inside-glyph',oval('@violet',-4,-23,102,125)+
      line('a1ecff',1.25,'M-4-91-32-57 3-28 27-62Z M-41-54-25-81 8-63 25-32 31-41 M-27-33 5-40 28-87')+
      line('ffce8b',1,'M-42-57A41 41 0 1 1 10-19M33-39A38 38 0 0 1-35-44')+
      each(13,i=>copy('spark',Math.cos(i*.483)*42,Math.sin(i*.483)*42-58,i%3?.38:.93))+
      oval('312657',-3,-59,15)+oval('@prism',-2,-60,12)+
      copy('spark',-3,-61,1.54)+copy('spark',-23,-28,.83)+
      line('f8d3f0',1.2,'M4 4Q43-8 12-30M-3-7Q-40-7-16-29'))
}
export function observatoryPaint(token: string) {
  return painting(token,stars()+wash('barrel','a0c4c0 436279 193955 111f37 64452f')+
    wash('prism','d9fdff 74cdde 3a5a96 16243b 675a8e') + wash('vellum','9c7055 d7a980 f1d49a c18553')+
    '<radialGradient id="@violet"><stop stop-color="#88e8ff" stop-opacity=".85"/><stop offset="1" stop-color="#6e31ff" stop-opacity="0"/></radialGradient>',
    sky()+oval('@light',280,29,79,73) + oval('fdf9dd',285,39,23) +
    paint('fbedd2','M275 18Q244 34 266 56L274 44 257 48 271 37Z') +
    line('ebce98',1.15,'M277 22 276 31 293 20 300 30 291 45 301 50 M269 49 274 54 283 50')+
    line('e9fbdb',1,'M28 37 91 8 124 41 145 38 158 63M356 32 389 54 417 40 463 51 482 30 466 24Z') +
    each(8,i=>copy('spark',[28,91,124,145,356,417,463,482][i],[37,8,41,38,32,40,51,30][i],.59))+
    outline('@barrel','M-8 62Q154-14 303 0Q121-21-9 13Z M530-11 470-1 504 20 540 74Z') +
    line('1e202b',10,'M-14 110Q60 51 110-26M275 196Q294 137 541-12M460-3Q506 32 536 161') +
    line('d3a360',1.8,'M-14 110Q63 52 115-26M275 196Q294 137 541-12M460-3Q506 32 536 161') +
    copy('chain',39,30,.83)+copy('lantern',39,47,.87) +
    copy('chain',487,40,.77)+copy('lantern',487,57,.83) +
    bench(140)+paint('120f18a1','M120 144 15 196H155L189 182 250 196 186 147ZM360 140 261 189 480 196 461 145Z')+
    put(136,91,refraction())+
    put(387,142,group('inside-book',grimoire()),1.08,-7) +
    put(270,159,oval('@shadow',7,12,39,12) +
      outline('@brass','M-17 1-10-4-7-17H6L10-3 18 2V9H-17Z')+
      outline('@paper','M-8-27-5-31 7-26 6-14H-7Z')+
      line('271421',2,'M0-29V-39')+
      oval('@amber',0,-44,38,44)+group('inside-fire',paint('@flame','M-2-35Q-9-38 2-57Q11-33-2-35Z'))))
}
