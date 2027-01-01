import { bench, copy, each, group, herb, line, oval, outline, paint, painting, post, put, wash } from './roomCarving.ts'

// A folded jerkin on the caravan, a steel breastplate hung by the watermill.
function leathers(iron: boolean) {
  const hide = iron ? '@iron' : '@hide'
  const shoulder = outline(hide,'M-23-15-16-30-10-33 10-28 18 2 11 7-21 6Z') +
    outline(hide,'M-23-21-19-33-4-38 13-29 16-8-4-13Z') +
    outline(hide,'M-20-33-9-47 8-46 17-28 2-31Z') +
    line('dbb269',1.8,'M-18 2 11 4 M-19-16-4-9 13-6 M-18-28-1-24 13-23') +
    line('ffd797',.85,'M-16-34-7-45 3-44M-19-30-21-23') +
    copy('nail',-13,-32,.58)+copy('nail',9,-29,.61)+copy('fleck',-12,-26,.71)
  return oval('@shadow',0,54,94,17) +
    outline('@post','M-16-67V-51H-25V33H-16V59H23V-53H14V-67Z') +
    oval('@oak',0,-66,15,4) +
    outline(hide,'M-38-48-5-53 34-48 54-18 36-4 35 17 42 46 12 53-4 45-15 51-38 48-30 20-34-6-49-25Z') +
    put(-48,-2,shoulder,.98,-16) + '<g transform="scale(-1 1)">' + put(-48,-2,shoulder,.98,-16) + '</g>' +
    outline(hide,'M-34-48-14-55 0-48 15-54 33-50 37-3 20 9 2 17-36-5Z') +
    paint('14111658','M-37-23-4-7 0 17 3-11 38-28 37-5 0 16-35-5Z') +
    line('b5bbb0',1,'M-34-43-35-18-31-12M-27-6 2 10 29-6M29-46 31-31M-23 32 -24 42M27 29 29 45') +
    paint('@cloth','M-26-52-16-57Q0-45 16-57L25-53 11-27-19-32Z') +
    line('ecd697',2,'M-25-49-18-34 3-30 22-43 M-12-52 2-45 15-51') +
    outline('@post','M-34 10 2 15 37 10 38 22 0 29-34 22Z') +
    line('c6975f',1,'M-32 19 3 26 35 19M-32 12-6 16') +
    each(5,i=>put(0,i*6-26,line('f5d686',1,'M-5-1 6 3M5-1-5 3'))) +
    copy('fleck',-24,-20,.67) + copy('fleck',13,-13,.62) +
    outline('@brass','M-11 13H11V30H-10Z') + outline('@post','M-6 17H7V26H-6Z') +
    line('f5d380',2,'M-9 21H1') + copy('nail',-25,17,.83)+copy('nail',24,17,.78) +
    copy('nail',15,-32,1.08) + group('inside-glint',copy('spark',-8,15,.53))
}
function awning() {
  const house = paint('93694d','M-16 0V-33L14-31 19 1Z')+paint('58392e','M-20-32-14-43 5-57 24-29Z')+
    line('432829',2,'M-10-29V-6M12-28V-3M-9-24H12M3-22V-13M-10-9H16') +
    line('ffedb5',4,'M-5-20V-17M8-21V-17')
  return paint('@air','M0 0H540V180H0Z') +
    oval('@cool',176,66,235,111) +
    paint('566973','M0 98 67 19 85 43 112 24 179 63 210 40 270 57 398 30 447 62 517 28 540 38V140H0Z') +
    paint('273c42','M0 48 55 65 134 72 192 98 246 69 310 81 393 99 504 42 540 69V151H0Z') +
    each(7,i=> put(i*77+31,128,house,.92+(i*5)%4*.18)) +
    '<g color="#182d34">' + each(7,i=>copy('fir',i*82,137,.6+(i*17)%3*.23)) + '</g>' +
    post(26)+post(177)+post(363)+post(514) +
    paint('@oath','M0 0H540V110L418 52 302 97 202 57 74 119 0 86Z') +
    each(13,i=>put(i*42-3,0,
      outline(i%2?'@jade':'@sail','M0-5H44V21L40 32Q28 43 17 38L6 36 0 21Z') +
      line('f7daa34f',1.1,'M5 31 16 34 31 33 39 27 M8 2 13 24M35 2 33 21') +
      line('32151880',1.2,'M19 11 17 24M21 0 20 16M38 7V21')))+
    line('52352b',2,'M96 0Q174 99 292 3Q352 93 493 0') +
    each(8,i=>put(113+45*i,19+Math.sin((i%4)*.79)*27,outline(i%2?'@cloth':'@jade','M-8 0H9L-3 19Z',.8),.9,22-i%4*16)) +
    copy('lantern',181,65,.83) + copy('lantern',363,52,.83)
}
function balance() {
  const pan = line('e2b773',1.3,'M-26 46 0 0 24 46M0 0V45') +
    outline('@brass','M-28 45 26 44Q21 60 0 60Q-19 60-28 45Z')+line('f6e1ab',2,'M-27 46 24 45')
  return outline('@copper','M-5-11H5V85H22L28 96H-30L-22 86H-5Z') +
    outline('@iron','M-18 82H18L23 89H-24Z') +
    line('fff4bb',1.2,'M-3-7V76M-17 84H17') +
    group('inside-balance',
      outline('@brass','M-53-1-6-8 0-16 7-8 51-1 55 7-53 6Z') +
      copy('nail',42,3,.78) + copy('nail',-43,3,.78) +
      put(-42,2,pan + outline('@iron','M-19 45-21 35-12 25-2 28 11 21 21 33 17 44Z') +
        line('bccac1',1.3,'M-16 34-12 29-4 32-1 29M0 31 13 23 16 30')) +
      put(42,1,pan + outline('@copper','M-15 43-11 27-4 26-6 18H6L4 26 12 27 15 43Z') + line('fff1a7',1.1,'M-9 31H11')))+
    oval('371f1a',0,0,9)+copy('nail',0,0,2.1)
}
function wires() {
  const spool = outline('@post','M-25-22H26V20H-25Z')+oval('@iron',0,19,29,6) +
    each(9,i=>put(0,i*4-18,outline('@copper','M-24-3Q0 3 24-3V1Q0 10-24 1Z',.87))) +
    oval('@brass',0,-22,27,6)+oval('66371c',0,-23,10,3) + copy('fleck',9,-22,.48)
  return oval('@shadow',-8,56,95,20)+
    put(-35,21,spool,1.03,-9) + put(-6,35,spool,.77,4)+
    line('cb7f46',2,'M-45 31Q-91 46-22 53C34 56 18 74 60 64')+
    put(29,-3,oval('@cool',0,21,73,86) +
      outline('@iron','M-21-17-7-34 8-34 20-21 23 46 10 52-17 49-22 36Z') +
      outline('@core','M-17-9H18V30L0 40-17 31Z') +
      group('inside-pulse',oval('@cool',-4,9,38,53)+
        line('abfff2',2,'M-17 9H-10L-7 4-5 8 1-3 5 15 10 10H17') +
        copy('spark',-11,-6,.49))+
      outline('@brass','M-21-18 19-19 22-9-19-8Z M-21 33 0 40 21 32 19 43 0 49-21 42Z') +
      copy('fleck',-14,-16,.69)+line('f4d284',1.4,'M-15-20H16M-14 40 0 45')+
      line('bce5db',1.2,'M-12-4V5M-12 13V24M14 16V28')+
      paint('201317','M-7-37H7V-29H-7Z') + oval('@brass',0,-36,8,2)) +
    put(32,-41,line('c18c62',2,'M-3 4C-9-39-55-41-59-14Q-59-9-46-5')+
      line('e3b46d',1.2,'M1 3C-4-56-46-27-32-5'))
}
export function shopPaint(token: string) {
  return painting(token,wash('air','1b4862 f4d2a3 a85c42')+wash('jade','184950 328082 17434b') +
    wash('sail','625243 d2b583 7d6039')+wash('hide','95714d 623d2a 3e2723 79513a')+
    wash('core','0d2735 1c555e 368d88 195664 082531',true),
    awning()+bench(135)+paint('1e0f1b85','M20 140 151 141 167 186 76 189 16 178ZM197 145 351 132 368 195 248 192Z')+
    put(91,70,balance())+put(269,112,group('inside-trade',leathers(false)),1.08)+
    put(453,119,group('inside-spool',wires()))+
    herb(9,115,.73,25) +
    each(3,i=>put(44+i*15,166+i*4,
      outline(i%2?'@jade':'@cloth','M-24-17H22L28-9V10L12 12-21 11Z')+
      copy('fleck',-13,-11,.84)+line('ffcb72',1.1,'M-20-14 19-15 23-10M-16-7V7')+
      oval('372227',23,-4,9,13)+oval('@paper',23,-4,7,10)+oval('372227',23,-4,4,6),.84,-9))+
    each(4,i=>put(129+i*22,168+i%2*4,
      outline('@copper','M-9-1 0-7 19-2 21 5 5 8-7 5Z',1)+oval('@brass',6,-1,15,4)+copy('fleck',0,-4,.64),.8,-10+i*8))+
    herb(534,178,.79,-13))
}

// Gear is the small room beside the mill wheel. All four silhouettes
// cross the middle band, including when the fitting table needs the space.
function cape() {
  const edge = 'M-16-18-8-36Q2-45 14-35L20-12 42-4 52 9 44 14 53 73 13 61 2 38-16 66-56 72-36 13-54 9-41-4Z'
  return outline('@weft',edge) +
    paint('320e1ab0','M-43 5-24-5-40 45-25 34-32 58-43 66-26 57-12 59-2 17 10 54 28 59 20 24 48 62 32 10 45 12 32-2 6-14Z') +
    paint('@iron','M-14-13 -6-31 6-33 15-12 0 1Z') +
    line('d3b36a',1.8,'M-19-11-8-36 4-39 13-33 20-12 3 6-7 0-19-11 -48 5-24 13-19 8M23-10 45 3 34 8 15 9M-21 7-41 64-24 51M22 10 42 57 29 47') +
    line('e0b15f',1.2,'M-4-25-3-31 5-28 10-17M-46 6 -31 3-10-6 M27-4 41 2M-22 12-29 31M26 17 31 30')+
    line('582822',3,'M-21 0-3 17 0 41M18-7 7 11 15 43') +
    line('a17746',1.2,'M-36 53-26 39-21 46-13 30M19 38 24 29 30 43') +
    put(0,7,outline('@brass','M-13 0 0-12 14-1 0 12Z') + outline('@glaze','M-8 1 0-8 8 1 0 8Z',.8) + copy('spark',-4,-3,.5)) +
    copy('fleck',-38,4,.63,-31)+copy('fleck',21,2,.61,17)
}
function scattergun() {
  return outline('@plank','M-66 4-55 0-48 2-23 0-20-6 7-7 4 5-12 6-22 10-30 6-48 22-66 23Z') +
    copy('grain',-63,3,.66,-8)+line('af7747',1.1,'M-62 7-31 4-50 17-62 22M-51 9-47 10-54 15M-43 6-38 7')+
    outline('@iron','M-28-8H64V1H-21Z M-21-9-24-15-17-10H-7L-5-7Z') +
    line('d8d0b1',1.2,'M-22-6H61M-8-3H37') +
    outline('@copper','M-24-5H3L5 5H-21ZM-65 3-62 23H-68V5ZM51-9H54V1H51Z') +
    copy('nail',-16,0,.7)+copy('nail',-6,0,.8) + copy('fleck',10,-6,.8) +
    line('d7aa5d',1.8,'M1 7Q-12 24-19 5M-10 5Q-11 13-5 12') +
    outline('@oak','M6-2H38L34 7H3Z') + line('bc7036',1,each(7,i=>'M'+(7+i*4)+' 0l-2 5')) +
    group('inside-glint',copy('spark',54,-8,.5))
}
function scope() {
  return outline('@iron','M-39-12H-24L-16-7H9L26-15 41-15V16H27L8 9H-16L-23 13H-38Z') +
    paint('07141b','M-38 1H-14V6H7L21 2H36V13H26L9 7H-16L-22 10H-38Z')+
    line('c2fcfd',1.2,'M-38-11H-29M-22-6H8L23-13M26-14H37') +
    outline('@copper','M-34-12H-29V14H-34Z M19-14H24V16H19Z M-10-11H-5V10H-10Z') +
    oval('091620',40,0,9,16)+oval('@glaze',41,-1,6,14)+oval('0d2f3a',43,-1,4,10)+
    line('bcfefa',1.4,'M40-9 38-3M44 4 43 7') + outline('@iron','M-7-8-5-16H5L7-8Z') +
    outline('@brass','M-7-17H7V-14H-7Z') + copy('nail',2,1) + copy('fleck',10,-1,.52)
}
export function stashPaint(token: string) {
  return painting(token,wash('weft','dc8a47 a33c29 6b2822 301729') + wash('mill','0c1a29 355765 60a798 173f50') +
    wash('wood','684328 473529 302222'),
    paint('@post','M0 0H540V196H0Z') +
    each(6,i=>put(0,29*i,outline('@wood','M0 0H540V28H0Z') +
      each(9,j=>copy('grain',61*j-16,2,.93+(j%3)*.2)))) +
    put(269,63,oval('19141b',0,0,62)+oval('@brass',0,-2,59)+oval('@mill',0,0,54)+
      paint('152e39','M-51 12-23-12 3 0 40-30 49-18 51 9 40 35H-42Z')+
      line('b6ffe7',1.1,'M-44 24H-17M-33 31H6M-25 20H39M11 27H43M11-37L-21 6M33-27 4 16')+
      line('2e2422',4,'M-53 0H54M0-54V55M-31-45V45M31-44V45')+oval('@cool',2,1,92,72))+
    post(18)+post(134)+post(405)+post(524)+
    paint('@oath','M0 0H540V48L406 112 388 79 174 114 121 77 0 121Z') +
    line('1c1016',7,'M63 0V55M205 0V68M308 0V101M369 0V74')+
    line('a56c37',2,'M61 0V55M203 1V68M306 5V99M367 2V72')+
    copy('chain',192,50,.71)+copy('chain',444,56,.74)+
    copy('lantern',130,55,.87)+copy('lantern',418,45,1.08)+
    group('inside-mail',put(67,101,leathers(true),.78)) +
    group('inside-cloak',put(200,88,cape(),.98))+
    put(338,91,oval('@shadow',-3,9,86,59) +
      group('inside-rack',put(2,-11,scattergun(),.93,-10)+put(-8,27,scattergun(),.76,-9)))+
    put(468,106,oval('@shadow',-4,9,68,64)+
      outline('@iron','M-33 22-17 1H12L31 22V31H-34Z') +
      line('deb670',1.5,'M-28 25H27M-11 12H8M-5 4V20')+
      group('inside-screw',put(1,-21,scope(),1.08,-12)))+
    bench(154)+
    each(4,i=>put(304+i*10,163+i%2*4,outline('@copper','M-3-9-1-18 2-18 4-9V9H-3Z') + line('f7cb6b',1.1,'M-3 7H4'),1,-15))+
    put(117,165,outline('@cloth','M-26-12H7L38-7 32 14-29 17Z') + line('fac066',1,'M-21-11 -25 6 35 7 M-11 5-7-11'))+
    put(469,169,oval('@shadow',0,0,65,21)+
      line('332124',8,'M-38 0 0 2M8-7 38 5')+line('b0b9ad',2.2,'M-33-2 4 0M3-6 31 4')+
      each(4,i=>copy('nail',7+i*6,7-i%3*3,1.12))))
}
