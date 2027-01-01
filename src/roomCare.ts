import { bench, copy, each, group, herb, line, oval, outline, paint, painting, post, put, wash } from './roomCarving.ts'
import { sleepingPet } from './bedtimeArt.ts'
import { PETS, type PetSpecies } from './pets.ts'

// Hatchery • warm rushes and two baskets under the glass.
function glasshouse() {
  return paint('@grove','M0 0H540V168H0Z') +
    oval('@light',208,27,106,92) + oval('fffbd5',205,22,10) +
    paint('568479','M0 82Q65 15 148 79Q205 24 281 52L355 28Q391 19 472 44L540 15V164H0Z')+
    '<g color="#204e47">'+each(16,i=>copy('fir',i*36,116,.43+(i*5)%9*.058))+'</g>' +
    paint('@meadow','M0 89Q196 118 415 85L540 67V163H0Z')+
    paint('@brook','M250 98Q298 103 243 117Q151 137 192 155H297Q205 145 272 129Q339 110 265 98Z') +
    line('9be1cd',1,'M240 125H268M275 105H287M191 138H213M210 132H232')+
    line('142a22',10,'M3 130Q60-12 198-6M52 136Q111 10 238-14M102 129 445-6M530 117Q449 6 346-9M478 139Q431 17 314-8') +
    line('9ba36e',1.4,'M3 133Q62-11 207-5M55 136Q119 9 237-13M102 132 445-4M530 116Q447 1 345-13M480 138Q439 19 308-12')+
    paint('edffd830','M145 36 246 0 422 110 345 136Z M86 22 107 12 226 153 197 151Z')+
    post(26)+post(345)+post(522)+
    paint('@oath','M0 0H540V52L400 20 191 12 0 77Z')+
    outline('@post','M0 2H540V10H0Z M15 72 67 5 79 9 24 93Z M521 37 487 9 459 4 520 60Z')+
    line('c38c48',1.1,'M15 75 68 8M0 10 536 11M478 7 514 43')+
    each(5,i=>herb([47,93,298,381,500][i],7,.59+(i%3)*.07,152+(i*45)%63))+
    group('inside-ash',each(13,i=>copy('spark',22+(i*73)%500,44+i*39%81,.26+(i%4)*.06)))
}
function nest() {
  return oval('@shadow',-3,36,103,22) +
    outline('@wicker','M-75-7-56 34Q0 50 58 34L75-5Z') +
    line('d8994b',2,'M-63 13Q0 38 63 13M-60 22Q0 47 61 22M-57 28Q0 50 58 28') +
    line('4a2d21',2.4,each(14,i=>'M'+(i*9-60)+' '+(9-Math.abs(7-i)*1.5)+'l'+(3-i*.5)+' 31'))+
    line('ecb765',.9,each(15,i=>'M'+(i*9-64)+' '+(10-Math.abs(i-7))+'l'+(6-i*.9)+' 26'))+
    oval('211817',0,-2,75,17)+oval('@oak',0,1,69,14)
}
function straw() {
  return line('533221',9,'M-74-2Q-8 26 74-1')+
    line('d6a25f',5,'M-74-3Q-7 24 73-3') +
    line('775033',2,each(15,i=>'M'+(i*9-66)+' '+(9-(i-7)**2*.23)+'l4 4'))+
    line('ebbb65',1.8,'M-72-9-53 4-50-4-42 5M63 1 70-12 56-3M56 2 47-6 44 2M29 6 38-5')+
    copy('fleck',-38,19,.83,9)+copy('fleck',9,29,.59)
}
function egg(species: PetSpecies) {
  return '<g data-shell="'+species+'">' +
    group('inside-egg',outline('@shell','M-25-10C-35-27-15-69-2-70Q21-65 27-32Q36-9 13-1Q-9 8-25-10Z')+
      paint(PETS[species].tint.slice(1),'M-24-14-23-27-13-18 5-27 21-33 28-29Q32-3 10-1Q-11 5-24-14Z') +
      line('a16a38',3.3,'M-13-32l3-4M2-41l1 3M5-54l-3 1M9-21l3-4M-2-8l-1-3M-18-27l1 1M23-30l1 2M16-38l2 1')+
      line('fff9da',2,'M-19-40Q-11-62-1-65M-26-26V-22')+copy('spark',-13,-47,.63)) +
    '</g>'
}
function whistle() {
  return oval('@shadow',-4,73,93,19) +
    outline('@post','M-19-61H26L22 72H-25Z') +
    each(4,i=>copy('grain',11,24*i-20,.89,89)) +
    outline('@oak','M-70-53-66-61 61-61 76-53 67-35H-65Z')+
    each(3,i=>copy('grain',-61+40*i,-59,.86))+
    line('e9bc73',1.5,'M-65-57H61M-69-53H73M-15-25V53')+
    outline('@copper','M-29 54H25L28 74H-28Z')+copy('nail',0,63) +
    line('8e251f',4,'M-62-47Q-13-30-31-16Q-72 13-24 47') +
    line('fdb262',1.1,'M-63-47Q-18-28-34-18M-45 0 -41 22') +
    group('inside-call',put(-4,1,
      outline('@brass','M-53-8-35-17-13-19Q18-38 30-7L61-6 63 8 25 11Q16 32-10 27L-46 17Z') +
      outline('@copper','M-28-4Q-9-27 10-13Q27-5 17 11Q4 28-17 17Q-30 10-28-4Z') +
      oval('3f2622',-3,1,12,10)+oval('0e1e26',-2,-1,9,7)+
      line('f6e5ad',1.7,'M-26-7Q-2-27 17-11M-28 7-21 13M30-4 60-3M-47-6-34-10') +
      line('352227',2.4,'M33-3V8M41 6H59M-32 10-34-10')+
      copy('fleck',0,13,.61)+copy('spark',13,-13,.63),1,-22))+
    group('inside-bell',put(46,-6,line('452b1f',3,'M0-45V-13')+
      outline('@brass','M-13-5Q-11-19 0-19Q11-18 13-5L18 10H-20Z')+
      oval('3f241c',-1,10,19,4)+copy('nail',0,12,1.64)+copy('spark',-7,-11,.38))) +
    put(3,38,paint('be8d52','M-9 5Q-11 0-5-5L0-10Q6-6 10 2Q10 10 4 9L-1 7-5 9Q-9 9-9 5Z')+
      each(4,i=>oval('be9254',-13+i*8,i===0||i===3?-6:-14,2.6,4.1)),.72) +
    copy('nail',-59,-46,1.1) + copy('nail',47,-47,1.13) + copy('nail',3,-45,1.1)
}
export function hatcheryPaint(token: string, pet?: PetSpecies, shell?: PetSpecies) {
  return painting(token,wash('grove','597978 bfdcc0 fcf3bc a8c779') +
    wash('wicker','4f3428 9e6132 613a26 342022')+wash('meadow','6e9453 384926')+
    wash('brook','a0cbb1 398879 1a383d')+wash('shell','fff7de f5db9d b39162 7a5433'),
    glasshouse()+
    put(117,53,copy('chain',0,-31) +
      outline('@copper','M-42 5-43-4-16-13-10-25 12-25 16-14 40-3 45 4Z')+
      oval('2c241e',0,4,43,9)+oval('ffffc9',0,5,31,5)+oval('@amber',0,38,92,96)+
      paint('ffcb671f','M-24 5H30L71 88-65 82Z'))+
    bench(140)+paint('15121a83','M0 147 165 136 208 173 347 157 437 141 540 192H0Z')+
    put(119,134,nest() + (shell ? egg(shell) : put(-1,-6,herb(-34,4,.72,17)+herb(11,10,.78,27))) + straw())+
    put(251,156,nest() + (pet ? '<g data-rest="'+pet+'">'+group('inside-nap',put(0,4,sleepingPet(pet),1.53))+'</g>'
      : fillNest()) + straw(),.83,6) +
    put(412,92,whistle())+
    herb(24,184,1.04,18)+herb(497,172,1.28,12)+herb(366,169,.61,-21))
}
function fillNest() {
  return outline('@cloth','M-51-4Q-38-31-17-22Q-3-31 13-26L39-21 59-6 43 2-17 10Z')+
    line('e7ab68',1.2,'M-36 0-25-19M-16 7-2-23M13 1 21-21M-42-9Q-19-18 47-10M-4-5H53')
}

// Clinic • bone white porcelain, gunmetal and copper in the monitor light.
function brace() {
  const finger = outline('@ivory','M-6 2-6-21-3-31 6-31 8-7 6 3Z')+
    outline('@iron','M-8-16 7-18 6-11-6-10Z') +
    outline('@ivory','M-4-31-3-44 1-49 5-42 6-32Z') +
    line('9a7848',1.2,'M2-27 4-21M3-38V-34') + copy('nail',0,-15,.69)
  return oval('@shadow',8,67,113,22) +
    line('231821',6,'M43 32C94 14 53 73 123 61M-36 37Q-76 9-91 46')+
    line('bd5938',2,'M43 32C94 14 53 73 123 61M-37 38Q-76 10-92 48')+
    line('5ecdbb',1.3,'M49 40Q58 22 75 55Q94 76 129 51M-31 44Q-69-1-88 51')+
    outline('@iron','M-36 31H24L43 83H-37Z') +
    outline('@ivory','M-32 31-20 23 8 26 29 60 41 75H-33Z')+
    line('71644c',2,'M-23 32-16 46-9 49-6 64M7 39 15 50 16 67')+
    copy('fleck',-24,58,.68)+copy('fleck',17,62,.64) +
    group('inside-palm',put(-4,-2,
      each(4,i=>put(-23+i*15,-21+(i===0?8:i===3?4:0),finger,[.78,1.05,1.16,1.05][i],[ -16,-10,0,9][i]))+
      put(30,10,finger,.94,49)+
      outline('@ivory','M-28-18-11-26 24-23 30-7 37 10 16 34-18 28-29 6Z')+
      line('393b42',1.7,'M-21-6-19 6-14 19 6 23M23-10 21 3 26 14')+
      line('d4e4cb',1.6,'M-18-18 15-19M-22 9-17 19')+
      oval('09161c',0,1,16) + oval('@copper',0,1,14) + oval('173641',0,1,12) +
      paint('86fcd6','M-8-1H-2V-8H2V-1H8V3H2V10H-2V3H-8Z')+
      group('inside-pulse',oval('@cool',0,1,26)) +
      copy('nail',-23,-12,.64)+copy('nail',18,-12,.6),1.08,-20))+
    outline('@iron','M-31 26-21 34 8 36 20 24 29 37 16 47-23 46-32 42Z') +
    line('f7c994',1.6,'M-27 36-19 40H10L21 34')+
    outline('@iron','M-70 66H64L78 80H-87Z')+
    line('96cabe',1.1,'M-68 69H61M-50 73H22')+
    each(3,i=>oval(i===2?'ca7a56':'88fcbe',34+8*i,74,2))
}

function cycles() {
  const vial = outline('@steel','M-10-49H10V25Q0 35-10 25Z')+
    outline('@brass','M-11-54H11V-46H-11Z')+
    paint('@saline','M-7-10Q-3-13 6-11V23Q0 30-7 24Z') +
    line('e0fff2',1.1,'M-6-39V-16M4 13V22')
  return oval('@shadow',-9,64,118,22)+
    put(-18,-31,outline('@iron','M-79-39-69-51 49-51 67-35V16L55 29H-67L-79 13Z')+
      outline('0a2028','M-71-34-63-42H48L57-32V12L49 22H-61L-71 12Z')+
      line('2f655b',.85,each(6,i=>'M-66 '+(i*10-35)+'H53')+each(12,i=>'M'+(i*10-63)+'-38V16')) +
      group('inside-heartline',line('8bfad5',2.4,'M-69 1H-54L-45-14-42 3-37-23-33 10-28-2-22 2-16-2H8L15-9 21 2H50')+
        oval('@cool',-37,-8,26,38)+copy('spark',-36,-22,.49)))+
    put(9,8,outline('@steel','M-52-54-43-67H44L52-54V31L45 51H-48L-52 35Z') +
      paint('@saline','M-45-26Q-11-17 44-27V31L42 43H-44Z') +
      oval('83e7c7',-4,-28,42,6) +
      group('inside-bubbles',each(11,i=>oval('b2feeeb3',i*19%65-36,46-i*7,1.2+(i*3)%4*.51))) +
      group('inside-dose',put(0,0,
        outline('@ivory','M-13-19A13 13 0 0 1 13-19V19A13 13 0 0 1-13 19Z') +
        paint('@cloth','M-12 0H12V18A12 12 0 0 1-12 18Z') +
        line('aec4ab',1.3,'M-10-1H11M-8 7V14'),.99,37)) +
      line('dcfff5',2,'M-38-48V24M-34-40V-11M39 3V23M36-45V-34') +
      line('c1fffa',1.1,each(9,i=>'M24 '+(-36+i*8)+'h'+(i%3?5:9)))+
      outline('@brass','M-54-55-41-67H41L54-55V-46H-54Z M-59 38H55L65 56H-61Z')+
      copy('fleck',-22,-59,.75)+copy('fleck',31,43,.77)+
      line('191822',3,'M-48-51H46M-45 47H45')+
      line('9cf5db',1.6,'M-17 47H28')+
      oval('@cool',17,-4,52,81))+
    put(-78,43,vial,.8,-7)+put(-49,39,vial,.87,3)+put(80,48,vial,.68,9) +
    outline('@iron','M-98 46H-33L-23 61-28 68H-101Z')+
    copy('nail',-87,56,.79)+copy('nail',-43,56,.8)
}
export function clinicPaint(token: string) {
  return painting(token,wash('ivory','f2f0d7 c3c9b9 8f9e9a 4f5b5e',true)+
    wash('ward','101520 16313a 16212b 19343b')+
    wash('steel','102b35 235464 172332 102c38 3c7778 1e4b54',true)+
    wash('saline','188781 106264 0f464d 154241 3b9683',true),
    paint('@ward','M0 0H540V196H0Z') +
    each(8,i=>put(13+i*69,6,
      outline('@steel','M0 0H59V151H0Z')+
      line('8eada055',1.3,each(4,i=>'M5 '+(i*31+21)+'H54'))+
      line('89f0d3',1,'M17 8H38')+
      copy('nail',7,8,.6)))+
    paint('@oath','M0 0H540V116H0Z') +
    post(24)+post(493) +
    line('c49454',3.3,'M-5 41H62V13H204L218 26H241V-5M323-4V29H452L468 39V131')+
    line('171a24',10,'M235 0V119 M267 0V119 M292 0V119')+
    line('4c716b',6,'M230 0V119 M263 0V119 M286 0V119')+
    line('89b09a',1.2,'M231 0V52M264 14V77M288 9V65')+
    put(261,62,oval('@shadow',-3,7,48)+
      oval('161621',0,0,29)+oval('@copper',0,-2,28)+oval('172632',0,-2,24)+
      oval('ccbe96',0,-1,21)+
      line('4c463d',1.2,'M-15 0A15 15 0 0 1 15 0M-4 9H4')+
      each(11,i=>put(0,-1,line(i>8?'ae4229':'484035',1.3,'M0-19V-14'),1,(i-5)*20))+
      group('inside-needle',paint('8e291c','M-4 2 11-11 0 5Z')) +
      copy('nail',0,1,.95) + copy('fleck',-9,11,.59))+
    put(130,20,oval('@cool',7,35,131,75)+outline('@iron','M-72-6H81L90 3H-77Z')+
      line('b5fff1',3,'M-65 4H68')+
      paint('d1ffee26','M-53 6H68L134 145H-115Z'))+
    bench(140)+paint('0c112093','M0 150H540V186H0Z')+
    put(133,100,brace()) +
    put(403,110,cycles()) +
    put(274,147,oval('@shadow',-12,31,76,15)+
      outline('@iron','M-37-8H34L49 16 41 30H-41L-51 24Z')+
      outline('@brass','M-32-3H29L38 19H-42Z')+
      each(3,i=>put(i*19-17,6,oval('191d20',0,1,7,5)+oval('@glaze',0,-2,7,5)+line('f6e1aa',1.4,'M0-2 2-7')))+
      line('8cf3df',1,'M-39 24H-27 M-18 24H-8M-5 24H4'))+
    herb(525,173,.76,4))
}
