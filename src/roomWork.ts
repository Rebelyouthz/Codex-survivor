import { bench, copy, each, ember, group, herb, line, oval, outline, paint, painting, post, put, symbol, wash } from './roomCarving.ts'

// Hearth • under the tarred awning at the water's edge
function bank() {
  const branch = (colour: string, count: number, x: number, gap: number, scale: number) =>
    '<g color="#' + colour + '">' + each(count,i => copy('fir',x+i*gap,106+(i*7)%11,scale+((i*3)%11)*.034)) + '</g>'
  return paint('@rain','M0 0H540V150H0Z') +
    oval('@cool',170,38,124,80) + oval('@light',185,32,40,40) +
    paint('fff9cd','M190 16Q165 30 190 44Q171 49 169 32Q170 15 190 16Z') +
    each(18,i => copy('spark',59+i*39%404,8+i*17%54,.18+(i%4)*.06)) +
    paint('427687','M0 88 93 47 120 62 146 48 170 73 204 58 221 66 242 46 267 67 292 55 325 73 385 42 430 72 489 48 540 82V126H0Z') +
    paint('b4d8c5','M109 65 146 48 165 68 146 57 142 62 139 57ZM339 67 385 42 401 53 386 50 377 56 374 54Z') +
    paint('244857','M0 84Q49 59 105 85T207 79Q257 62 312 85T414 72L510 70V117H0Z') +
    paint('@lake','M0 93 540 95V151H0Z') +
    line('9fcaca9c',1.8,'M73 105H127M135 100H217M142 109H170M203 121H238M310 102H416M352 106H373M333 119H418M317 112H333') +
    line('fde4a3',1.5,'M173 94H196M169 98H187M178 101H205M162 105H184M171 110H194') +
    group('inside-surface',line('70caeead',1.4,'M178 113H209M171 118H179M333 97H351M323 113H351M361 114H374')) +
    branch('1a353d',5,78,13,.4) + branch('163442',5,373,14,.34) +
    branch('0c2332',5,47,19,.68) + branch('0a2330',5,411,17,.83) +
    paint('0f2731','M0 113 113 103 170 119 148 127 92 128 64 133 105 144H0ZM540 85 413 112 392 111 368 119 347 122 382 129 414 130 420 146H540Z')
}

function brassChest() {
  const cinch = (x: number) => put(x,0,
    outline('@brass','M-4-20H6Q-3-15-1 6V12H-13Q-16-13-4-20Z') +
    line('e2c697',1.5,'M-12 5Q-13-13-4-18') +
    copy('nail',-6,-10,.74) + copy('nail',-7,5,.9))
  const lid = outline('@post','M-55 14V-2Q-53-20-35-20H40Q57-20 58-3V13Z') +
    paint('@oak','M-54-1Q-49-18-35-19H41Q29-14 29 1V13H-54Z') +
    copy('grain',-40,-13,1.14) + copy('grain',-9,-16,.9) + copy('grain',36,-2,.44) +
    line('4a1f23',1.5,'M-54 4H29M-50-8H31M-38-16H33') +
    line('e2a35c',1.4,'M-54 6H29M-50-6H32M-39-15H34') +
    outline('@brass','M-55 7H31L57 2V12L31 17H-55Z') +
    cinch(-38) + cinch(25) +
    line('e2c697',2,'M36-11Q53-16 54-3') +
    oval('@light',-33,-10,21,6)
  return oval('@shadow',-3,58,87,17) +
    outline('@cloth','M-55 12H30L57 7V45L30 57H-55Z') +
    paint('@plank','M-54 15H27V55H-54Z') +
    copy('grain',-39,14,.93) + copy('grain',-12,31,.91) + copy('grain',30,20,.62,-12) +
    line('361522',2,'M-55 30H30L57 21M-55 43H30L57 34') +
    line('ae7846',1.6,'M-55 32H29M-55 45H29M29 15V54') +
    outline('@brass','M-55 50H28L56 40V47L30 58H-55Z') +
    each(2,i=>put(-45+63*i,0,outline('@copper','M-6 12H6V55H-6Z') +
      copy('fleck',4,27,.73,90) + copy('nail',0,24,.82)+copy('nail',0,45,.72))) +
    group('inside-lid',lid) +
    outline('@brass','M-25 12-13 6 0 12-2 33-13 39-25 32Z') +
    paint('291925','M-19 20Q-19 14-13 14Q-4 15-10 23L-9 30H-17L-16 24Q-20 23-19 20Z') +
    copy('fleck',-21,31,.64)+copy('fleck',-27,51,.7)+copy('fleck',44,40,.51,-22)+
    line('ffe8ac',1.4,'M-21 13-13 9-5 13') +
    oval('180e20',44,25,9,7) + line('edac50',2.7,'M39 23Q44 37 50 19') +
    group('inside-glint',copy('spark',20,8,1.3)+copy('spark',-18,34,.72))
}

function journal() {
  return oval('@shadow',-2,33,83,19) +
    outline('661e23','M-45-22Q-23-27 0-19Q19-27 44-23L56 29 51 35Q20 30 8 37H-6Q-25 32-56 38L-59 31Z') +
    outline('c07636','M-42-25Q-23-28 0-21Q21-33 42-25L56 27 52 33Q17 28 0 36Q-25 31-55 34L-55 26Z') +
    outline('@paper','M-41-29Q-23-33 0-24Q22-34 40-28L54 25Q25 23 0 32Q-16 24-54 28Z',1.4) +
    copy('fleck',-36,15,.7) + copy('fleck',-44,20,.56,-4) +
    line('ffeec4',1.5,'M-41-28Q-23-31 0-23Q22-33 38-27M-50 26Q-24 21-1 29M5 29Q27 22 49 24') +
    paint('83392363','M-6-24Q-2 5-6 29L0 32 7 28 5-25 0-23Z') +
    line('9a5c3975',.7,each(7,i=>'M-39 '+(-20+6*i)+'l29 2'))+
    each(3,i=>copy('nib',-38,i*15-21,.89,2)+copy('nib',-38,i*15-17,.67,-1)) + line('9c432b',2.8,'M-37-10Q-33-13-23-10M-37 6Q-33 4-24 6') +
    group('inside-page',outline('@paper','M0-24Q24-37 40-28L50 22Q27 18 2 31Z',1.3) +
      paint('9d643e','M9-21Q25-28 35-23L36-17Q25-20 10-16Z') +
      each(5,i=>copy('nib',9,-10+4*i,i%2?.72:.97,-7)) +
      line('fceeae',1.2,'M2-21V27Q27 14 48 20')) +
    paint('9b2024','M-3-24 0-23 2-23 0 43-6 38-11 45-7 11Z') +
    line('ffba42',1.2,'M-2-22-6 31') +
    group('inside-wax',paint('@cloth','M31 19 51 32 40 33 37 40 22 22ZM18 19 13 40 22 36 27 40 29 20Z') +
      outline('8e2930','M13 18 17 10 24 11 31 8 36 15 36 23 30 26 25 29 18 25Z',1.3) +
      oval('d04221',25,19,8) + line('ffd16b',2.3,'M20 18 24 23 30 15'))
}

function quill() {
  return outline('688f8e','M2-5Q-6-23 7-44L10-39 14-51 26-61 25-42 20-37 24-36Q17-16 3-10Z',1.2) +
    paint('fff3c9','M3-10 25-60 25-45 18-38 23-36Q17-17 3-10Z') +
    line('33162588',.78,'M7-18 6-26M11-24 10-37M14-33 14-41M7-17 11-20M13-32 19-38M15-38 23-45') +
    line('fcd18b',1.5,'M0 0 15-35')
}

function map() {
  const c='6c4935'
  return group('inside-blueprint',oval('@shadow',0,22,93,15) +
    outline('@paper','M-57-11-7-15 4-12 59-15 71 20 24 19 0 24-69 20Z') +
    line('feebb3',2,'M-55-10-7-14 4-11 57-14M-65 18-2 22') +
    paint('48a198','M-17-12Q4-8-16 4Q-21 14-1 23L10 22Q-15 11-2 2Q16-9-5-14Z') +
    line('825c43',.67,'M-41-8 -45 15M-26-8 -27 13M14 -10 18 17M28-8 39 13M-51 8 -16 8M3-6 44-5M-23-8Q3-5-21 7L-17 13M9-2 17 0 23-5 32-2 34-4')+
    line('4d826d',2.2,'M-47 7l5-8 3 6M-32 0l6-8 4 9M-34 13l4-7 5 7') +
    line(c,1.3,'M-54-6 54-9 65 17-57 15ZM-13 6 1 4M-12 9 2 7') +
    line('ad3129',1.9,'M-46 11h3M-37 10l2-2M-30 6h3M-20 5l1-1M8 3l2 0M17 7l3 2M29 11l9-10M30 2l7 10') +
    outline('@paper','M-64-17Q-50-21-48-8L-57 27Q-66 32-71 22ZM49-16Q61-23 64-11L75 18Q71 28 62 23Z') +
    oval('91542d',-64,24,5,4) + oval('8d522d',68,21,5,3)) +
    put(48,9,oval('572223',0,2,14,12)+oval('@copper',0,0,14,12)+oval('134457',0,0,10,9) +
      paint('ffdf7b','M-8 0-1-2 4-8 2-1 8 0 1 2-4 8-2 1Z')+oval('f44b20',0,0,2))
}

export function hearthPaint(token: string) {
  const room = bank() +
    paint('241523','M0 0H23V200H0ZM510 0H540V194H510Z') +
    paint('@cloth','M-25-37Q160 48 278 8Q418 43 566-13V26Q455 75 279 17Q120 66-15 35Z') +
    line('c89057',2,'M-4 29Q117 61 279 11Q455 69 542 28M-4 34Q118 66 279 16Q455 74 542 33') +
    line('411f25bb',.86,'M14 30Q121 63 279 17Q455 74 542 34M21 25Q119 56 280 8Q457 66 532 28') +
    line('351e27',2.2,'M148-2Q229 67 306 4Q404 48 478 12') +
    each(10,i=>put(174+i*28,13+Math.sin(i*.72)*12,oval('@light',0,0,12)+oval('ffe590',0,0,2.4))) +
    post(29) + post(507) + post(373,151) +
    paint('@oath','M0 26Q47 15 119 27L203 81 451 75 539 11V100H0Z') +
    put(57,71,copy('chain',0,-15)+copy('lantern',0,0,1.26)) +
    put(455,61,copy('chain',0,-14)+copy('lantern',0,0,1.1)) +
    herb(14,101,.72,112) + herb(523,18,.72,157) +
    oval('@shadow',270,152,151,35) + paint('31222a','M125 117H409L439 157H107Z') +
    put(270,125,
      oval('311927',0,10,95,21) +
      each(5,i=>put((i-2)*32,-7+Math.abs(i-2)*2,outline('5c4645','M-18 4-14-10 7-12 16-8 18 3Z')+
        line('d2753f',3,'M-9-8H11'))) +
      ember(0,4,1.32) + ember(-37,5,.77)+ember(35,6,.83) +
      each(6,i=>put((i-2.5)*29,14-(i===0||i===5?5:0),outline('56332e','M-17 5-15-8 2-13 14-9 18 4 13 9-9 9Z')+
        paint('be562b','M-14-6 1-12 12-9 6-4-9-2Z')+line('ffbe4a',1.57,'M-10-7 2-10 10-8')+copy('fleck',-11,-2,.75))) +
      line('201a24',4.3,'M-71 13-5-98 5-90 72 13') + line('de8c4c',1.6,'M-68 9 1-97M3-88 69 8') +
      put(0,-47,copy('chain',0,-18,.72)+line('362124',2.4,'M-21 0Q-4-36 20 0') +
        outline('@iron','M-24-3H24Q30 18 13 22H-12Q-28 17-24-3Z')+
        line('243138',1,'M-23 2H22M-23 7H23M-21 14H20')+copy('fleck',-21,4,.54)+copy('fleck',3,13,.4) +
        line('ffaa59',1.55,'M-20 12Q-12 25 12 20M-25-4H25')+
        oval('211620',0,-5,25,4)+oval('a3641d',-2,-5,17,2.4)) +
      group('inside-breath',line('ffe0bb98',3,'M-9-56Q-22-63-8-72T-12-85M8-58Q19-64 4-74')) ) +
    bench(148) + herb(14,173,.76,22) + herb(507,166,.82,45) +
    paint('170f1970','M55 114 0 157V197H120L142 154ZM391 140 418 168 540 192V145Z') +
    put(97,133,journal(),1.18,-6) +
    put(162,145,quill()+oval('170f1d',0,21,15,4)+outline('@glaze','M-7 1H7V7L13 12 11 20H-11L-13 12-7 7Z')+
      line('9de4d1',2,'M-9 11L-6 16'),.83,6) +
    paint('130c186a','M249 142 175 196H331L347 185 306 144Z') + put(266,162,map(),1.02,-4) +
    paint('18122285','M406 154 459 196H540V168L511 146Z') + put(448,112,brassChest(),1.02,-3) +
    line('f4cb7777',1.3,'M19 179H43M161 185H218M305 186H381M458 183H535') +
    oval('@light',228,138,26,10) + copy('spark',211,139,.55)
  return painting(token,wash('rain','131736 343f4d 6f8988 b58658') + wash('lake','6593aa 245875 173744'),room)
}

// Forge • the trip hammer is driven from the race in the cliff face.
function kiln() {
  const opening = 'M13 136V97A59 62 0 0 1 131 93V136Z'
  return paint('@soot','M0 0H266V159H0Z') +
    line('311724',3.3,each(7,i=>'M0 '+i*24+'h266M'+(21+38*(i%2))+' '+24*i+'v24m74-24v24m72-24v24')) +
    paint('180e20',opening) + oval('@amber',74,97,96,98) +
    each(9,i=> put(72,92,outline('@brick','M-12-52-15-72 -2-76 9-74 15-71 11-50Z')+
      line('ff9d40',1.8,'M-10-52 -3-54 9-52'),1,(i-4)*20)) +
    outline('@brass','M61 13H83L80 49 73 54 65 51Z') +
    paint('903721','M67 21H78L73 41Z') +
    each(9,i=> put(72,92,copy('fleck',-10,-61,.95),1,(i-4)*20))+
    line('fba84f',1.4,'M3 95H18V110H6M130 94H140V112H132') +
    ember(80,124,1.52) + ember(51,123,1.18) + ember(107,116,.88) +
    outline('@iron','M0 123H149V144H0Z') + line('ff8f2f',2.2,'M2 122H140') +
    line('160e1c',3,each(7,i=>'M'+(13+i*19)+' 130h8'))+
    oval('@light',75,112,65,21)
}
function recipe() {
  return oval('@shadow',-4,38,66,21) +
    group('inside-blueprint',outline('@paper','M-39-37H37L35 40-48 38Z') +
      each(3,i=>copy('nib',-32,-23+i*4,.59)) + each(3,i=>copy('nib',4,8+i*4,.66)) +
      line('704222',.75,'M15-24H-30M-29-26v38M-31 18h8M-31 13h8M23-20V4M15 2H27M15 6H29M-37 27 19-26M-31 28 24-24') +
      line('804329',.97,'M-34-29H31V30H-41Z M-34-18H-11M-35-13H-21M-35-8H-27M8 16H26M16 21H26') +
      outline('@iron','M-19 9 10-19 22-24 18-11-12 15Z',1.5) +
      line('e9fff0',2,'M-15 9 17-20') + line('572124',5,'M-26 22-13 9M-21 2-7 16') +
      line('ef9822',2,'M-21 2-7 16') +
      outline('@oak','M-45-28Q-54-37-44-44H41Q49-36 41-28Z') +
      oval('754227',41,-36,5,7) + oval('2b1523',41,-36,2,4) +
      line('fee091',1.6,'M-40-41H29') +
      outline('@brass','M-54 34H41L37 45H-53Q-59 40-54 34Z') + oval('985324',39,39,4,6)) +
    put(20,25,outline('@cloth','M-6 2 4 0 7 28-2 23-10 29Z')+oval('64222b',0,2,13)+
      oval('cc4823',0,0,12)+line('ffdca9',2.6,'M-6-4H6L0 6Z'))
}
function ironTable() {
  return oval('@shadow',6,52,84,21) +
    outline('@post','M-46 26H47L53 60H-57Z') + copy('grain',-48,36,.94)+copy('grain',-9,36,1.04)+line('be612b',.9,'M-35 45V57M-22 50V59M-27 56V60M24 50V58') +
    paint('@iron','M-49 42L-49 48H49L48 42Z')+copy('nail',33,44,.74)+copy('nail',-35,44,.74) +
    outline('@iron','M-70-16H-32V-20H53V-3H37Q8 5 31 21L45 25 47 37H-40L-36 23Q-6 19-23 5Q-55 3-70-16Z') +
    paint('e48b47','M-66-14H-33Q-31 6-16 7Q-51-1-66-14Z') +
    paint('475b61','M-20 1H30Q2 12 23 25H-18Q8 16-20 1Z') +
    copy('fleck',-31,28,.81)+copy('fleck',-16,9,.61)+copy('fleck',18,-12,1.02)+copy('fleck',-31,-14,.84)+
    line('dfbf98',1.47,'M-66-15H-30V-20H43M-37 25-18 20M-35 28H40') +
    line('8cb7c0',1.8,'M28 0 18 5M27 21 41 25M49-12V-7M-10 34H21') +
    line('211728',3,'M-11 0H36M-27 28V36M31 28V36') +
    oval('@amber',0,-24,87,38)+
    put(-1,-18,outline('@brand','M-42-5H44L68-1 48 4H-40Z',1.5) +
      line('fff828',2.3,'M-34-3H38M14 2H46') +
      line('502026',4,'M-29 3-36 1-43-6-70-23M-31-7-40-7-50 0-73 7')+
      line('fed27b',1.4,'M-35-5-41-5-48 0M-50-9-67-22')+copy('nail',-44,-4,.79),1,-5) +
    group('inside-hammer',put(-4,-69,
      outline('@oak','M0-5H66L71 0 67 6H2Z') + line('f2af60',1.6,'M14-3H63')+
      line('461f25',3.7,'M39-3L36 5M45-3 42 5M51-3 48 5M57-3 54 5M63-3 60 5')+
      outline('@iron','M-20-19-7-25 16-25 14-13 10-10 10 5 17 10 17 24H-20V11L-13 5-13-10-20-13Z')+
      paint('ff9441','M-18 11-11 6-11-6-4 3-6 17-18 19Z') +
      copy('fleck',-13,-21,.89) + copy('fleck',-7,10,.63) + copy('fleck',0,16,.47) +
      line('ffd381',1.7,'M-17 20H13M-18-18-6-23H12')+
      line('6a8b8b',1.6,'M-5-18H11M11 13V17')+copy('nail',0,-3,.88),1,-23)) +
    group('inside-smelt',oval('@light',0,-23,41,20)+copy('spark',5,-24)+
      line('ffcf5f',1.9,'M-33-46-38-50M-24-36-35-40M19-33 24-37M30-30 37-31M-23-50-25-57'))
}
function race() {
  return paint('@fall','M256 0H437V161H256Z') +
    paint('19415a','M249 75 293 24 318 39 378 9 434 37V166H242Z') +
    paint('163346','M276 32 291 39 299 63 319 68 353 37 397 33 437 74V151H262Z') +
    paint('@water','M301 67 312 19 374 0 368 37 385 65 376 77 395 140H277Z') +
    line('a5fff498',1.7,'M324 19 307 69M345 4 325 53M365 7 352 49M375 55 386 99M369 67 379 122') +
    '<g color="#122438">' + copy('fir',285,88,.87) + copy('fir',398,98,1.01) + '</g>' +
    oval('@cool',331,73,118,133) +
    put(338,91,group('inside-wheel',
      oval('2b1924',0,0,66)+oval('@copper',0,0,62)+oval('172435',0,0,57)+oval('@water',0,0,51)+
      each(12,i=> put(0,0,outline('@post','M-3 0-5-55H5L3 0Z',1.2) +
        outline('@plank','M-13-60-16-69H17L13-60Z',1.8) +
        copy('fleck',-10,-67,.79) + line('e39d47',1.1,'M-9-67H14M-3-50-2-26')+copy('nail',0,-58,.58),1,30*i)) +
      oval('180e20',0,0,27) + oval('@oak',0,0,24))) +
    group('inside-splash',line('b6f3eb',2,each(7,i=>'M'+(278+18*i)+' '+(54+(i*19)%28)+'l1-5')))+
    line('c4f6e2',2,'M271 129 287 123M280 136H313M365 128H395M376 131H409')
}
function ram() {
  return oval('@shadow',0,39,76,15) +
    outline('@iron','M-45 26H46L49 39H-50ZM-38 27V-38H-28V27ZM28 27V-38H38V27Z') +
    copy('fleck',-8,28,.76)+copy('fleck',-33,-25,.74,90)+copy('fleck',37,12,.55,90) +
    line('e2f6d2',1.35,'M-35-33V6M31-33V19M-42 28H43') +
    outline('@brass','M-46-25-43-38H44L48-25Z') +
    group('inside-press',outline('@copper','M-9-50H9V-8H-9Z')+
      outline('@iron','M-22-9H21L25 6H-23Z')+
      line('bee7ea',2,'M-19-8H19M-18 1H22')+
      outline('@brass','M-14-26H13V-14H-14Z'))+
    oval('132124',0,-46,17) + oval('@brass',0,-47,15)+oval('3b2026',0,-47,10)+
    outline('@iron','M-8-44-6-53 2-55 8-50 7-43 0-40Z',1) + line('e7c68e',1.3,'M-6-48-5-52 2-53')+
    copy('nail',-34,-31,.73)+copy('nail',34,-31,.73)+
    outline('@iron','M-25 25V17H24V25Z')+line('f6bf66',3,'M-21 17H20')+
    line('ffd992',1.8,'M-36 29V36M36 29V36')+
    oval('@light',0,14,34,11)
}
function honours() {
  const edge = outline('@iron','M-8-43-6-67 0-82 7-65 8 19-9 20Z') +
    paint('bbc9c1','M0-78-7-61-7 11 0-5Z') +
    copy('fleck',4,-58,.58,90) + line('f2c689',1.2,'M-6-55V7M-2-75 3-67') +
    outline('@post','M-5 15H5V51H-5Z') +
    line('ffd679',1.9,'M-4 23 3 19M-3 31 3 27M-2 39 3 35M-3 46 3 42') +
    outline('@copper','M-20 23-25 16-21 7-16 13H14L21 6 25 17 20 24 15 20H-15ZM-7 48H9V56L0 62-8 56Z')+
    copy('nail',0,17,.92)
  return paint('@cloth','M-44-133H40L45 44 2 69-46 54Z') +
    line('b8884a',1.7,'M-38-104V40L-1 60 39 39 35-96M-34-91V32L-2 56 34 36 31-104') +
    oval('@shadow',0,10,57,79) +
    outline('@oak','M-42-63H42L48-51H-48Z') + copy('nail',-33,-58) + copy('nail',33,-58) +
    put(2,7,edge,1,-37) + put(-2,8,edge,1,37) +
    group('inside-crest',outline('@brass','M-31-10-28-30 0-41 29-29 31-9 21 9 0 29-22 8Z') +
      outline('@glaze','M-25-10-22-25 0-35 22-25 25-10 15 6 0 21-16 5Z',1.4) +
      paint('244358','M0-34 22-25 24-10 14 6 0 19Z') +
      each(6,i=>line('ebe3aa',.73,'M'+(-17+i*4)+' '+(-23-i*1.6)+'l2 1m'+(32-i*8)+' -1l2-1')) +
      line('d4a857',1.7,'M-7 5-18-3-19-11M8 5 17-3 18-11') +
      outline('@brass','M0-28 4-12 15-10 5-5 0 11-5-5-15-10-4-12Z',1.25) +
      oval('fffbca',0,-9,3)) +
    group('inside-glint',copy('spark',22,-24,.66)+copy('spark',-18,11,.58))
}
export function forgePaint(token: string) {
  const scene = paint('291622','M0 0H540V196H0Z') +
    kiln() + race() +
    paint('@post','M400 0H540V160H400Z') +
    line('271421',2,each(7,i=>'M'+(413+i*19)+' 0V167')) +
    post(402) + post(267) + post(147) +
    outline('@oak','M0 0H540V13H0Z') +
    line('fbac54',1.6,'M36 8H131M229 6H337M408 9H504') +
    paint('@oath','M0 12H540V78L437 92 387 62 250 65 96 81 21 55 0 43Z') +
    paint('060f1575','M410 8 436 54H514L535 22 540 10V115L530 151H418L410 128Z') +
    put(470,94,honours()) +
    oval('@amber',74,96,39,42) + put(140,46,copy('chain',0,-19)+copy('lantern',0,0,.98)) +
    put(527,85,copy('chain',0,-21,1.08)+line('ffc267',2,'M0-21V-9Q13 4-3 7L-8-2')) +
    oval('@amber',14,63,53,92) + oval('@light',80,122,88,44) +
    bench(140) +
    paint('140e196d','M36 140 0 148V196H98L112 177 154 181 282 196 319 187 268 141H165L114 153 94 140Z M303 140 259 196H446L373 141Z M427 140 515 180H540V140Z') +
    put(338,130,ram()) + put(205,122,ironTable()) + put(68,130,recipe(),1.08,-7) +
    put(13,176,outline('@iron','M-20-20-7-38 2-36 11-24 23-20 26-9 41-4 39 7H-17Z') +
      copy('fleck',6,-11,.85) + line('ef7842',2,'M5-27l9 8M23-10l13 6')) +
    put(467,157,oval('@shadow',16,16,73,18) +
      each(3,i=>put(15+i*11,i*6,outline('@brass','M-36 0-27-9H21L28 1V9H-37Z') +
        copy('fleck',-15,-6,.62)+line('361321',1.3,'M10 6V-1L19-9M10-1H-34') + line('fff6b4',1.8,'M-22-8H17'),1,-10))) +
    put(422,169,oval('@shadow',0,9,38,10) +
      outline('@iron','M-18-24H16L11 7-9 9Z') +
      line('efc37a',2,'M-17-20 15-22M-13 3 10 1') +
      oval('211827',-1,-24,17,4)+oval('8fded4',-.4,-22,14,2),1,-7) +
    line('bb8d4966',1.5,'M67 189H121M148 192H211M324 179H399M468 190H521')
  return painting(token,
    wash('soot','251d24 513025 673620 4a1f1b') +
    wash('brick','87553c 462d27 2b1d1b 824229') +
    wash('brand','9e120d fff282 ff6a1e feeed7',true) +
    wash('fall','181e2e 335564 d9b66f') +
    wash('water','214b56 b1e5d7 377c88 2a3d44'),scene)
}
