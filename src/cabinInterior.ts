import { ARECIBO, PHAROS, earnedStationGift, shipLamps } from './farStations.ts'
import type { ShipsLog } from './voyage.ts'
import type { ProgressionState } from './progression.ts'
import { visitors } from './bedtimeArt.ts'
import { madePlate, dishes } from './breakfast.ts'
import { pottery } from './housePlate.ts'
import { cabinPattern, type CabinPattern } from './cabinPatterns.ts'
import { dye, weave } from './cabinTextiles.ts'
import type { Homestead, Room } from './homestead.ts'

// A cutaway of Liv's cabin, looking out across the same north shore as the roof view.
// Keep each instance's paint servers private even during a view transition.
let serial = 0
const row = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const ink = (color: string) => color[0] === '@' ? `url(#${color})` : '#' + color
const shape = (color: string, d: string, rim?: string, w = 3) =>
  `<path fill="${ink(color)}" d="${d}"${rim ? ` stroke="${ink(rim)}" stroke-width="${w}"` : ''}/>`
const line = (color: string, w: number, d: string) =>
  `<path fill="none" stroke="${ink(color)}" stroke-width="${w}" d="${d}"/>`
const oval = (color: string, x: number, y: number, a: number, b = a) =>
  `<ellipse fill="${ink(color)}" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`
const use = (id: string, x: number, y: number, scale = 1, angle = 0) =>
  `<use href="#@${id}" transform="translate(${x} ${y})${angle ? ` rotate(${angle})` : ''}${scale === 1 ? '' : ` scale(${Math.round(scale * 1000) / 1000})`}"/>`
function wash(name: string, colors: string, across = false) {
  const tones = colors.split(' ')
  return `<linearGradient id="@${name}" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}">${tones.map((c, i) =>
    `<stop stop-color="#${c}" offset="${(i / (tones.length - 1)).toFixed(2)}"/>`).join('')}</linearGradient>`
}
const light = (name: string, c: string, edge: string, intensity: number) =>
  `<radialGradient id="@${name}"><stop stop-color="#${c}" stop-opacity="${intensity}"/><stop offset="1" stop-color="#${edge}" stop-opacity="0"/></radialGradient>`

function palette() {
  return `<defs>
    ${wash('dusk', '0a1a39 1c4560 5899a5 f6c899')}
    ${wash('lake', 'bde3cd 439093 224a60')}
    ${wash('under', '200e21ab 270d1f00')}
    ${wash('iron', '142633 366061 17383b', true)}
    ${wash('cedar', '4e272a 793a2d 854331 572c2c')}
    ${wash('spar', 'bb6c3e 7b3b2b 482326')}
    ${wash('post', '4a2325 9c5130 743427 411e25', true)}
    ${wash('oak', 'ffbd67 b36032 69282a')}
    ${wash('floor', '5c2b26 b05c37 88462f 48242a 1b1624')}
    ${wash('copper', '7b3225 e47e32 ffe089 d66a23 84362d', true)}
    ${wash('jade', 'a4d5a5 45978a 1a5453')}
    ${wash('wool', 'f48c54 c94e3d 8d2431')}
    ${wash('leaf', 'd4df74 73b34d 247057 133d3b')}
    ${wash('glass', '8be1d2 479799 20516a')}
    ${wash('fire', 'ff7138 ffd057 fff7ac')}
    ${light('pool', 'ffbd52', 'fa5833', .68)}
    ${light('shine', 'ffffbd', 'ff9f35', .91)}
    ${light('blue', 'c5f9e6', '65c9df', .66)}
    ${light('shade', '170d1d', '160e20', .9)}
    ${light('pick', 'ffda72', 'ffbc54', .48)}
    <g id="@fir" fill="currentColor">
      <path d="M0-103-10-74l5-3-13 22 9-5-14 21 9-3-16 21 9-4-8 13 13-4-7 11 20-7V1H3v-14L22-6l-7-10 14 5-7-12 7 3-14-23 8 5-14-23 9 5-12-21 4 2Z"/>
    </g>
    <g id="@nail">${oval('331d21', 0, 1, 4)}${oval('b97a45', 0, 0, 3)}${oval('ffe299', -1, -1, 1.3)}</g>
    <g id="@mint">
      ${shape('@leaf', 'M0 0Q-28-3-24-20Q-5-20 0-5Q-11-33 2-36Q15-27 4-6Q15-28 25-21Q25-5 0 0', '214437', 1.8)}
      ${line('b2d26c', 1.5, 'M-16-14-1-2M2-27 1-7M17-16 5-5')}
    </g>
    <g id="@spark">${shape('fff6b8', 'M0-7 1-1 6 0 1 1 0 7-1 1-6 0-1-1Z')}</g>
    <g id="@timber">
      ${shape('@cedar', 'M0 0H447V24H0Z', '331923')}
      ${line('ae5d37', 2, 'M2 3h83m8 0h189l12 1 54-1h78')}
      ${line('613027', 2, 'M8 16q73-6 96-3t67 0m72 5q22-4 58-3t109-2M200 12q14-4 23 0-15 4-23 0Z')}
    </g>
  </defs>`
}

// One continuous dusk beyond the lookout, the round window and the garden.
function shore() {
  return `${shape('@dusk', 'M0 0H660V215H0Z')}
    ${oval('@blue', 568, 123, 110)}
    ${oval('fff5c3', 568, 123, 29)}
    ${shape('c3dcd796', 'M469 119q22-8 43-3l47 5-24 2ZM573 133l45-5 36 7-20 1Z')}
    ${[68, 118, 132, 474, 503, 538, 606, 623].map((x, i) => use('spark', x, [29, 57, 13, 121, 99, 81, 104, 121][i], .44 + i % 3 * .24)).join('')}
    ${shape('4c7887', 'M0 109 40 77 103 110 194 74 341 160 458 161 485 158 503 150 512 151 537 122 564 152 589 162 621 132 660 182V217H0Z')}
    ${shape('bacfbd', 'M516 146 537 122 553 141 538 133 533 141 530 136Z')}
    ${shape('325875', 'M0 123 61 95 131 123 329 156 435 143 518 169 544 182 594 154 606 151 624 136 660 165V222H0Z')}
    ${shape('214356', 'M421 181 486 160 547 192 630 159 660 153V221H421Z')}
    <g color="#152e41">
      ${row(14, i => use('fir', 431 + 16 * i, 211, .31 + (i * 17 % 27) / 100))}
      ${row(5, i => use('fir', 21 + i * 35, 125, .31 + (i * 53 % 47) / 100))}
    </g>
    <g color="#0b222d">
      ${[[35, .92], [70, .6], [128, .69], [149, 1]].map(([x, s]) => use('fir', x, 122, s)).join('')}
      ${[[449, 1.08], [479, .8], [510, .58], [606, .69], [643, 1.1]].map(([x, s]) => use('fir', x, 221, s)).join('')}
    </g>
    ${shape('0b222d', 'M438 179Q525 212 557 204T648 170V225H438Z')}
    ${shape('@lake', 'M0 218Q115 210 430 214T660 211V295H0Z')}
    ${line('ffecab', 3, 'M549 218h44m-58 6h39m-20 6h46m-62 7h30m-21 8h42m-35 7h15m-38 15h40')}
    ${line('85c7be', 2, 'M468 223h42m-15 5h24m88-5h34m-39 16h31m-172-4h39')}
    ${oval('@blue', 551, 234, 100, 34)}`
}

function frame(pattern?: CabinPattern) {
  const corner = '331825'
  return `
    ${row(6, i => `<use href="#@timber" transform="translate(${-i * 43} ${157 + i * 24}) scale(${(1 + i * 43 / 447).toFixed(3)} 1)"/>`)}
    <g transform="translate(166 -7) scale(.63 1)">${row(6, i => use('timber', 0, i * 24))}</g>
    ${shape('@under', 'M0 159H442V210H0ZM167 0H443V96H167Z')}
    ${shape('@post', 'M0 0H30V306H0ZM153-4H180V145H153ZM426-5H453V312H426Z', corner, 5)}
    ${line('c57846', 3, 'M28 0v287M177 0v132M452 93v206M34 14v106M149 14v108')}
    ${shape('@spar', 'M28 115H151L178 137H0Z', corner)}
    ${shape('38222a', 'M148 0H660V87L450 45 352 0H249L177 79H165V0Z')}
    ${shape('@spar', 'M154-4H273L170 79H157L235 4H154ZM350-5 452 71V98L319-5ZM436-6H660V81Z', corner)}
    ${shape('@spar', 'M381 0H476L660 71V102ZM450 128V96L516 51 547 61Z', corner, 5)}
    ${line('c38153', 3, 'M167 74 260 0M350 10l78 61M450 32l205 67m-204 25 84-61')}
    ${line('5c2a22', 2, 'M168 56 229 4m142 12 54 43m14-40 79 30 48 13 59 23m-123-56 106 39')}
    ${line('d27238', 2, 'M450 103l62-41M228 19l17-14m-66 44 31-23')}
    ${line('753125', 5, 'M450 295H656M440 246H656M479 250v40m32-40v40m32-40v40m32-40v40m32-40v40')}
    ${line('daa66a', 5, 'M444 240H655')}
    ${shape('@post', 'M638-3H667V324H638Z', corner, 5)}
    ${line('bf6e40', 2, 'M646 106v181M7 176v39m15 17v63M435 164v107')}
    ${shape('@iron', 'M425 85H456V103H425ZM636 99H661V117H636ZM2 81H30V98H2Z', '261927')}
    ${use('nail', 442, 94)}${use('nail', 648, 108)}${use('nail', 16, 89)}
    ${shape('@spar', 'M0 131H450L455 138V158H0Z', corner, 5)}
    ${line('edac5a', 3, 'M5 133h272m4 0h138m20 0h6M3 296h420')}
    ${line('462020', 2, 'M36 146q38 5 84 1m73 1h82q19 0 42-4M7 153h105m28 0h264')}
    ${[16, 80, 163, 215, 295, 437].map(x => use('nail', x, 144, 1.3)).join('')}
    ${shape('@iron', 'M151 119H176L178 164H149ZM419 127H451V165H426Z', '221624')}
    ${use('nail', 162, 128, .86)}${use('nail', 437, 153, .86)}
    ${line(corner, 7, 'M0 300H660')}
    ${shape('@floor', 'M0 303H660V400H0Z')}
    ${row(9, i => line('402027', 3, `M${i * 82} 303 ${i * 130 - 182} 401`))}
    ${line('5c2d26', 2, 'M0 320H660M0 347H660m-435-18v-8m208 18v8M40 315h160m296 9h146')}
    ${line('e0904f', 2, 'M0 322h103m24 0h311m-405 28h324m30 0h260')}
    ${line('5a3024', 2, 'M35 313q10 3 48 0m18 18q19-3 32 0m23 9q13 3 31-1M483 341l53-2 84 1M71 364q93-3 122 0m259 2 117-6M390 383q44-4 80-2')}
    ${oval('@shade', 207, 306, 250, 23)}
    ${oval('@blue', 536, 312, 158, 56)}
    ${oval('@pool', 250, 306, 230, 128)}
    ${oval('@shade', 332, 351, 170, 41)}
    ${pattern ? weave(pattern, true) : `<g transform="translate(296 342) scale(1 .26)">
      ${oval('7e2a2a', 0, 0, 143)}${oval('d68a4e', 0, 0, 131)}${oval('376768', 0, 0, 121)}
      ${row(28, i => `<path fill="#f3b967" d="M0-116 8-101 0-88-8-101Z" transform="rotate(${(i * 360 / 28).toFixed(1)})"/>`)}
      ${oval('722739', 0, 0, 88)}${oval('bc543f', 0, 0, 74)}
      ${row(8, i => `<path fill="#fad490" d="M0-69 11-27 0-9-11-27Z" transform="rotate(${i * 45})"/>`)}
    </g>`}`
}

function nook(complete: boolean, pattern?: CabinPattern) {
  // A candle in the window, the rota on its nail and a cat in the good chair.
  return `
    ${shape('2e1621', 'M257 167H385V251H257Z')}
    ${shape('@glass', 'M267 172H376V241H267Z')}
    ${shape('345869', 'M267 218 293 200 330 221 370 196 376 201V229H267Z')}
    ${shape('1c3e47', 'M282 230l7-9-4 1 11-14-4 1 8-17 8 17-4-1 6 12 4-6-3 1 7-14 8 14-3-1 11 14 38-9v13Z')}
    ${line('69372e', 5, 'M321 172v65M275 193h103')}
    ${line('dfa676', 2, 'M323 178v61m1-49h52')}
    ${shape(pattern ? dye(pattern, 1) : '@jade', 'M264 172h35q6 19-16 42l8 24-24 2ZM378 172h-24q-6 28 11 42l-12 24 24 3Z', '173842')}
    ${line('ffe0a4', 4, 'M268 210l15 3m82 1 11-3')}
    ${shape('@spar', 'M253 241H385L376 253H257Z', '331b21')}
    ${oval('@pool', 305, 228, 91)}
    ${oval('@shine', 305, 218, 36)}
    ${shape('fff6b8', 'M298 240v-12h14v12ZM305 226q-9-3 0-18 10 16 0 18Z')}
    ${shape('695350', 'M320 233h21l-3 9h-14Z', '361d28', 2)}
    ${line('ffb361', 2, 'M321 233h20m-6-4q-3-5 0-9')}
    ${complete ? `<g>
    ${shape('814226', 'M264 228l18-3 2 38-22-3Z', '391c26')}
    ${shape('f5c984', 'M264 229l15-3 2 32-19-2Z')}
    ${line('823d2b', 2, 'M268 237l8-1m-10 7h11m-10 5 8 1')}
    ${use('nail', 273, 229, .7)}
    </g>` : ''}
    ${oval('@shade', 317, 318, 73, 20)}
    ${shape('@spar', 'M275 287Q272 260 303 260H343Q367 265 360 295L351 320H338L336 308H301L296 321H282Z', '462027')}
    ${oval('873032', 317, 295, 48, 16)}
    ${oval('c34537', 317, 289, 46, 15)}
    ${shape('f5a048', 'M293 287c-2-36 37-41 56-23 13 12 4 35-8 36h-31Z', '78342a')}
    ${shape('ffdb9a', 'M286 279l-1-20 12 7q8-3 14 0l11-8v22c0 23-38 20-36-1Z', '78342a')}
    ${shape('c86831', 'M287 263l10 6q6-3 12-1l10-6v15l-9-3-6 8-8-8-9 4Z')}
    ${line('58302a', 2, 'M291 280q4 5 8 0m10 0q4 5 8 0m-14 6h2')}
    ${line('f6dfb1', 1.8, 'M295 286l-17-1m16 4-15 2m32-5 15-1m-15 4 12 2')}
    ${line('b6502e', 4, 'M327 259l1 7m9-4 1 7')}
    ${line('9a3e27', 13, 'M349 280q4 21-33 14')}
    ${line('ffd88c', 10, 'M346 282q0 17-34 11')}`
}

function ladder() {
  return `<g transform="translate(389 122) skewX(-11)">
    ${line('431e21', 16, 'M0 0V206M42 0V206')}
    ${line('be6538', 9, 'M0 0V205M42 0V205')}
    ${line('f7b264', 2, 'M-3 0V205M39 0V205')}
    ${row(6, i => `<g transform="translate(0 ${19 + 31 * i})">
      ${line('4a221e', 10, 'M0 3h42')}${line('df8a45', 7, 'M0 0h42')}
      ${line('ffca7e', 2, 'M2-2h38')}${use('nail', 1, 0, .7)}${use('nail', 41, 0, .7)}</g>`)}
  </g>`
}

function lookout(n: number) {
  return `
    ${n ? `<g data-furnishing="beacon-1">
      ${oval('@shade', 92, 126, 69, 12)}
      ${shape('@post', 'M48 124V98H137V125H124L114 110H74L63 125Z', '3d2126')}
      ${shape('@copper', 'M38 92H146L140 103H44Z', '532b28')}
      ${line('ffca71', 3, 'M40 93h104M55 108v10m76-10v10')}
      ${use('nail', 94, 99)}
    </g>` : ''}
    ${n > 1 ? `<g data-furnishing="beacon-2">
      ${shape('ffda9d35', 'M0 49 90 61 182 38V107L93 78 0 90Z')}
      ${oval('@pool', 91, 72, 109)}
      ${shape('@fire', 'M59 57H127V91H59Z', '321d22', 5)}
      ${line('b15d25', 3, 'M71 57v34m42-34v34M60 74h65')}
      ${oval('@shine', 93, 73, 53)}
      ${shape('fffee0', 'M93 57 105 74 93 90 80 74Z')}
      ${line('563025', 8, 'M52 56h81M52 90h81')}
      ${line('ffa54f', 3, 'M51 58h81M54 88h76')}
      ${use('spark', 107, 68, .76)}
    </g>` : ''}
    ${n > 2 ? `<g data-furnishing="beacon-3">
      ${shape('@copper', 'M42 54Q72 47 76 32L92 28 108 32Q114 48 143 54L139 58H46Z', '632b24')}
      ${shape('@jade', 'M47 54Q74 46 78 33H86Q82 50 72 54ZM96 33H106Q111 46 131 54H110Z')}
      ${line('ffcf71', 3, 'M45 55H139M78 32H105M85 28H99')}
    </g>` : ''}
    ${n > 3 ? `<g data-furnishing="beacon-4">
      ${oval('@shine', 86, 14, 54, 23)}
      ${line('f7b348', 4, 'M92 13V33M62 25H126')}
      ${shape('ffd468', 'M134 14 120 18Q113 23 95 18L61 21 78 15 55 6 87 12Q77 6 78 2L110 11Q118 7 122 13Z', '683322', 2)}
      ${shape('fff6b8', 'M78 3 109 11 99 15Z')}
      ${use('spark', 120, 12)}
    </g>` : ''}`
}

function loft(n: number, pattern?: CabinPattern) {
  return `
    ${oval('391823', 330, 54, 47)}
    ${oval('@oak', 330, 53, 43)}
    ${oval('@dusk', 330, 53, 37)}
    ${line('4d2729', 5, 'M330 18V89M296 53H365')}
    ${use('spark', 309, 44, .74)}${use('spark', 353, 36, .57)}
    ${shape('@spar', 'M247 128V87L255 82 263 87V111H360V74L370 68 380 74V129Z', '341925')}
    ${use('nail', 255, 93)}${use('nail', 370, 79)}
    ${shape('bd8056', 'M257 111Q265 98 288 103H360V119H257Z', '53302a')}
    ${line('e3ad71', 2, 'M260 110H354M248 119h131')}
    ${n ? `<g data-furnishing="loft-1">
      ${line('37202b', 8, 'M173 62H271')}
      ${line('df9757', 3, 'M173 59H271')}
      ${use('nail', 176, 61, 1.3)}${use('nail', 269, 61)}
      ${row(6, i => `<g transform="translate(${181 + i * 14} 62) rotate(${i % 2 ? 3 : 8})">
        ${shape(['c3412e', 'f4ce90', '328d85'][i >> 1], 'M0 0H11V22L5 30Q-9 31-4 23L0 19Z', '47232a', 2)}
        ${line(i >> 1 === 1 ? 'b66844' : 'fff0b0', 3, 'M1 4h9m-9 5h9')}
        ${line('ffa957', 3, 'M5-5v7')}
      </g>`)}
    </g>` : ''}
    ${n > 1 ? `<g data-furnishing="loft-2">
      ${shape('ffebbc', 'M316 98Q315 80 337 84L360 76 361 103Z', '4f2522')}
      ${shape(pattern ? dye(pattern, 0) : '@wool', 'M239 117Q242 92 273 94L329 93 349 103 346 153Q296 149 241 154Z', '5f1d2b')}
      ${line('ffb154', 3, 'M245 110Q289 104 343 109M244 148Q300 143 343 147')}
      ${row(4, i => `<g transform="translate(${252 + i * 24} 127)">
        ${shape(pattern ? dye(pattern, 3) : 'ffce73', 'M0-17 11 0 0 17-11 0Z')}
        ${shape(pattern ? dye(pattern, 1 + i % 2) : i % 2 ? '377768' : 'ac3031', 'M0-10 6 0 0 10-6 0Z')}
        ${oval('ffddb1', 0, 0, 2.4)}
      </g>`)}
      ${shape('507765', 'M301 94v10l10 5 10-5V94Z', 'e6cd79', 2)}
      ${use('nail', 311, 101, .63)}
    </g>` : ''}
    ${n > 2 ? `<g data-furnishing="loft-3">
      ${oval('@shade', 396, 66, 47, 63)}
      ${line('e3a65b', 2, 'M395 11V29')}
      ${line('ffc55a', 3, 'M368 39 395 28 421 39H368')}
      ${row(3, i => `<g transform="translate(${378 + i * 16} 37)">
        ${line('f0b666', 2, `M0 0V${[50, 72, 61][i]}`)}
        <g transform="translate(0 ${[19, 41, 30][i]})">
          ${oval('ffca66', 0, -2, 4)}
          ${shape('@wool', 'M-12 18Q-7 12-7 7Q0-7 7 7L12 18Z', '481a22', 2)}
          ${line('ffda95', 3, 'M-10 16H10M-2 7h3')}
          ${oval('76f0d7', 0, 27, 4.2)}
        </g>
      </g>`)}
    </g>` : ''}
    ${n > 3 ? `<g data-furnishing="loft-4">
      ${oval('@pool', 330, 53, 104, 97)}
      ${oval('@shine', 330, 53, 60)}
      <g transform="translate(330 53)">
        ${row(8, i => `<g transform="rotate(${i * 45}) scale(${i % 2 ? .72 : 1})">
          ${shape('ffbd43', 'M-10-10 0-46 10-10 0 1Z')}
          ${shape('fff4a8', 'M0-46 10-10 0 1Z')}
        </g>`)}
        ${oval('ffffde', 0, 0, 11)}
      </g>
    </g>` : ''}`
}

function kitchen(n: number) {
  // A wedge of birch split for the first firing stays stacked behind the firebox.
  const stove = n > 1 ? `
    ${oval('@pool', 96, 264, 180, 158)}
    ${oval('@shine', 96, 311, 132, 34)}
    ${shape('@cedar', 'M49 159H109V207H49Z', '431925')}
    ${line('c56639', 3, 'M49 171h60m-60 12h60m-26-12v-10m-13 22v-12')}
    ${shape('76312a', 'M17 304V230Q19 186 78 184Q138 186 140 230V304Z', '401b25', 6)}
    ${shape('@spar', 'M22 231 27 212Q45 183 78 186Q115 183 131 212L137 231Z')}
    ${line('ca6635', 4, 'M36 202h81M22 218h112M16 238h123M16 255h123M16 271h123M16 285h123')}
    ${line('db7942', 3, 'M40 204v14m47-28v12m-27-1v15m41-14v14M28 238v18m102-18v17M28 270v12m100-11v11')}
    ${shape('c35329', 'M36 281V240A42 42 0 0 1 120 240V281Z', '642522', 6)}
    ${row(7, i => `<g transform="translate(78 240) rotate(${(i - 3) * 26})">
      ${shape(i % 2 ? 'f6ab57' : 'df7c3c', 'M-7-31-10-47H10L7-31Z', '772c26', 2)}
      ${line('ffda8b', 1.8, 'M-7-45H7')}
    </g>`)}
    ${shape('3d1821', 'M43 280V243A35 35 0 0 1 113 243V280Z', 'ffb544', 4)}
    ${oval('@pool', 77, 265, 80, 54)}
    ${shape('ff7b26', 'M49 276q12-8 9-35l13 8Q61 236 77 219q-3 15 11 22t11 21l8-6 2 20Z')}
    ${shape('@fire', 'M54 275Q71 266 65 247l11 9q8-11 0-23 23 14 15 35l12-10-2 17Z')}
    ${oval('@shine', 77, 263, 38)}
    ${shape('fffad1', 'M64 276Q77 266 78 253l12 23Z')}
    ${line('743127', 7, 'M52 274l36 6m14-9-24 8')}
    ${shape('@oak', 'M14 278H144L137 291H20Z', '692323')}
    ${line('ffdb85', 4, 'M14 279h128')}
    ${oval('5a241c', 79, 300, 36, 7)}
    ${line('e9994a', 2, 'M27 303h101')}` : ''
  return `
    ${oval('@shade', 82, 307, 88, 26)}
    ${row(5, i => `<g transform="translate(${43 + i % 3 * 29 + Math.floor(i / 3) * 16} ${292 - Math.floor(i / 3) * 23})">
      ${shape('48242c', 'M-12-3-2-14 21-14Q31-12 27-4L13 7Z')}
      ${oval('ba7543', 0, 0, 13)}${oval('623826', 0, 0, 8)}${oval('df9c58', 0, 0, 4)}
    </g>`)}
    ${shape('@spar', 'M24 289Q79 304 123 289L115 315H32Z', '411d23', 3)}
    ${line('e7a65a', 3, 'M28 294Q72 305 120 294M34 308Q71 316 115 308M45 302l2 8m25-6v8m26-11-2 8')}
    ${n > 1 ? `<g data-furnishing="oven-2">${stove}</g>` : ''}
    ${n ? `<g data-furnishing="oven-1">
      ${oval('@shade', 193, 331, 113, 18)}
      ${shape('@post', 'M131 280H149L144 329H133ZM240 280H258L259 329H247Z', '3a1c24')}
      ${shape('@spar', 'M135 302H255V312H135Z', '451c24')}
      ${line('e59048', 4, 'M134 288v34m112-37 3 35M140 302h109')}
      ${shape('@oak', 'M114 274 138 258H251L274 274 270 287H117Z', '3f1e26')}
      ${line('ffce76', 4, 'M116 274h155')}
      ${use('nail', 138, 281)}${use('nail', 251, 281)}
      ${shape('fff1bf', 'M220 271q18-6 33 0Zm-77-5q13-8 30 3Z')}
      ${line('7e3e27', 5, 'M130 268l54 1')}
      ${line('f7c381', 11, 'M142 267l29 1')}
      ${shape('@jade', 'M180 248H220Q208 285 180 259Z', '4a2228')}
      ${oval('ffe7b9', 200, 248, 22, 5)}
      ${line('7e3728', 5, 'M193 252l-15-21')}
      ${oval('c3703d', 177, 231, 5, 7)}
      ${shape(n > 1 ? 'ffe897' : 'ffeec4', 'M220 263Q222 245 240 247Q257 248 259 263Z', 'a75029')}
      ${n > 1 ? line('fff6b378', 2.2, 'M232 243q-6-4-2-9m10 11q5-4 0-12') : ''}
      ${n > 1 ? line('cc7538', 3, 'M235 250l-4 6m13-5-3 6') : ''}
    </g>` : ''}
    ${n > 2 ? `<g data-furnishing="oven-3">
      ${line('341e23', 9, 'M125 177H208')}
      ${line('dd8850', 3, 'M125 174H208')}
      ${use('nail', 127, 177)}${use('nail', 206, 177)}
      ${row(3, i => `<g transform="translate(${139 + 25 * i} 174)">
        ${line('ffda7c', 2, 'M0 0V22')}
        ${use('mint', 0, 19, [.65, .85, .58][i], 177 - i * 5)}
        ${use('mint', 0, 16, [.48, .61, .53][i], 193)}
        ${line('ffd470', 4, 'M-4 17h8')}
        ${oval(i % 2 ? 'e88084' : 'c6dd6c', 0, 34, 3)}
      </g>`)}
    </g>` : ''}
    ${n > 3 ? `<g data-furnishing="oven-4">
      ${oval('@pool', 232, 202, 67)}
      ${line('421f26', 8, 'M210 169h41')}
      ${line('f6ae45', 5, 'M231 163v20')}
      ${oval('ffbb51', 231, 218, 6, 9)}
      ${shape('@copper', 'M205 213Q216 206 216 192A15 15 0 0 1 246 192Q246 206 257 213L255 219H207Z', '612425')}
      ${line('ffe797', 3, 'M210 212h42m-30-14 3-11')}
      ${use('spark', 221, 189, 1.3)}
      ${line('f09b55', 2, 'M245 221q9 7 3 14')}
      ${shape('ae2f30', 'M248 229l-7 12 12 1Z')}
    </g>` : ''}`
}

function deck(n: number) {
  return `
    ${n ? `<g data-furnishing="garden-1">
      ${oval('@shade', 532, 331, 135, 26)}
      ${shape('@spar', 'M435 283H636L625 333H445Z', '3a1c24', 4)}
      ${line('361d24', 3, 'M445 307H627M478 296v31m111-31v31')}
      ${line('c17a3f', 3, 'M445 308H625M447 329h178')}
      ${line('45534a', 10, 'M481 291l4 38m111-38-4 38')}
      ${row(2, i => use('nail', 484 + 109 * i, 315, 1.3))}
      ${row(7, i => use('mint', 455 + 26 * i, 292, [1, .87, .94, .71, .83, .97, .85][i], i % 2 ? 7 : -6))}
      ${shape('@oak', 'M428 284H640V296H429Z', '4b2622')}
      ${line('ffce7e', 3, 'M429 285H640')}
      ${use('mint', 450, 301, 1.06, -8)}
      ${shape('@post', 'M430 296 467 294 463 316Q439 337 405 326Q406 315 423 312L428 311Z', '331d24')}
      ${line('e1a355', 4, 'M429 297l37-2m-42 19 14-1m-9-5h12m-13-6h15')}
      ${line('402026', 5, 'M405 328q37 6 59-9')}
      ${line('734035', 2, 'M452 302l-6 7 9 2-5 7')}
    </g>` : ''}
    ${n > 1 ? `<g data-furnishing="garden-2">
      ${line('552726', 7, 'M463 271V185m45 84V185M456 193h59m-59 30h59m-59 29h59M487 187v83')}
      ${line('e4a95c', 3, 'M462 267V185m45 81V185M456 192h59m-59 30h59m-59 29h59M485 187v83')}
      ${line('225735', 5, 'M466 266q27-29 1-51t8-30M506 270q-17-24-2-36t-4-38q-6-10 3-13')}
      ${row(6, i => use('mint', 463 + i % 2 * 41, 202 + i * 11, .56 + i % 2 * .12, i % 2 ? 26 : -30))}
      ${row(3, i => `<g transform="translate(${[473, 502, 472][i]} ${[204, 219, 239][i]}) rotate(19)">
        ${shape('9ace58', 'M0 0Q15 9 6 24Q-2 20 0 0Z', '38652c', 2)}
        ${line('d9ee7d', 2, 'M4 5q6 4 2 14')}
        ${oval('fff4c3', -3, -3, 3)}
      </g>`)}
    </g>` : ''}
    ${n > 2 ? `<g data-furnishing="garden-3">
      ${line('50272a', 2, 'M443 123Q518 197 636 145M535 165v26')}
      ${oval('@pool', 535, 199, 79)}
      ${shape('@fire', 'M518 192 535 180 552 192 547 213 535 220 522 213Z', '692729', 4)}
      ${line('933425', 4, 'M518 193h34m-29 20h24')}
      ${oval('@shine', 535, 201, 41)}
      ${shape('fffece', 'M535 189l6 13-6 11-6-11Z')}
      ${row(3, i => `<g transform="translate(${[514, 559, 564][i]} ${[170, 187, 209][i]}) rotate(${[18, -34, 51][i]})">
        ${shape('fff6b8', 'M0-1Q-12-15-13-7L-8-1Q-12 11 0 4Q11 10 8-1Q17-17 0-1Z', 'e99647', 1.3)}
        ${line('b97144', 1.7, 'M0 5 0-1m-2-2-1-3m5 3 1-3')}
      </g>`)}
      ${row(6, i => `<g transform="translate(${493 + i * 13} ${[269, 253, 278, 243, 268, 255][i]})">
        ${line('214c40', 3, `M0 5V${[14, 31, 6, 40, 16, 29][i]}`)}
        ${oval('@pool', 0, 0, 24)}
        ${shape(['ea6384', 'ffd7ad', 'ffb1b8'][i % 3], 'M0-6Q12-15 9-3Q21 5 7 8Q0 21-4 8Q-21 7-10-2Q-8-16 0-6Z', 'bd4c49', 2)}
        ${oval('ffd854', 0, 2, 5)}${oval('fff9c9', -1, 0, 2.5)}
      </g>`)}
    </g>` : ''}
    ${n > 3 ? `<g data-furnishing="garden-4">
      ${shape('@glass', 'M560 245 582 213H604L632 247V283H560Z', '3d3026', 4)}
      ${shape('44746a', 'M609 243 582 214 606 215 632 244V283H609Z')}
      ${shape('b4fff24a', 'M560 245 581 215H605L565 283H560ZM609 266l14-20h9v12l-17 24H609Z')}
      ${line('f6c971', 4, 'M560 283V244L582 213 607 243V283M582 213H605L632 244V283M560 244H632M558 283H638')}
      ${use('mint', 588, 262, .75)}
      ${shape('fa5541', 'M586 258Q569 250 573 269Q578 284 587 281Q607 270 598 260Q594 254 586 258Z', '832722', 2)}
      ${shape('8bcd53', 'M586 255 571 251 576 262 585 259 593 264 601 253Z')}
      ${line('ffe993', 3, 'M581 266h1m8 0h1m-6 7h1')}
      ${line('f4fff5', 2, 'M567 244l17-21m28 49 14-19m-11 24 11-15')}
      ${use('spark', 606, 242, 1.7)}
    </g>` : ''}`
}

function focus(room: Room) {
  switch (room) {
    case 'beacon': return oval('@pick', 95, 72, 109, 102)
    case 'loft': return oval('@pick', 298, 84, 184, 117)
    case 'oven': return oval('@pick', 125, 246, 209, 149)
    case 'garden': return oval('@pick', 531, 258, 155, 148)
  }
}

// The glow moves to the next project or stays on the final piece of a finished room.
function gleam(room: Room, rank: number) {
  const anchors = {
    beacon: [[85, 97], [92, 75], [72, 43], [72, 18]],
    loft: [[223, 72], [294, 120], [393, 74], [312, 34]],
    oven: [[175, 270], [74, 248], [148, 181], [235, 192]],
    garden: [[494, 283], [480, 218], [522, 247], [608, 246]],
  }
  const [x, y] = anchors[room][Math.min(3, rank)]
  return `<g opacity="${rank === 4 ? .64 : .93}" transform="translate(${x} ${y})">
    ${oval('@pick', 0, 0, 90, 70)}
    ${oval('@shine', -18, 2, 31)}
    ${use('spark', -18, 2, 1.9)}
    ${use('spark', 13, -9, .82)}
    ${use('spark', 25, 9, 1.2)}
  </g>`
}

// The rail hangs from the beam under the loft. Gaps follow the dish order.
function plateRail(home: Homestead) {
  if (!home.table?.marks.some(Boolean)) return ''
  return '<g>' + shape('492332', 'M181 152H382V158H181Z') +
    line('ffbc6e', 2, 'M182 153H381') +
    dishes.map((_, i) => madePlate(home, i)
      ? '<g data-plate="' + i + '" transform="translate(' + (200 + 33*i) + ' 138) scale(.172)">' +
        pottery(i,true) + '</g>'
      : '').join('') + '</g>'
}

// A green heart from the Eastern Harbour in a brass cradle. The mirror
// sends narrow bands back over the crossbeam and out across the lake.
function seaGlass() {
  return `<g data-station="16" transform="translate(-3 10)" pointer-events="none">
    <defs>${light('wake', 'c1ffbb', '09f9be', .87)}${wash('prism', 'ebffd7 6cffbf 11b496 0b6966')}</defs>
    ${oval('@wake', 479, 131, 98, 65)}
    ${shape('6bffd641', 'M479 124 369 90 325 92 477 136 615 152 641 147 511 128Z')}
    ${shape('8bffca80', 'M480 128 375 104 410 108ZM490 133 624 144 568 136ZM462 132 377 119 430 131Z')}
    ${shape('ffe58e64', 'M476 128 343 96 367 99ZM501 137 638 154 592 153Z')}
    ${shape('74d2ff70', 'M471 121 392 94 389 97ZM483 141 589 162 558 152Z')}
    ${line('33202b', 6, 'M444 96H484L463 111H444M478 96V109')}
    ${line('efa859', 2, 'M445 95H484L464 109M478 96V109')}
    ${use('nail', 446, 96, 1.15)}
    ${shape('@copper', 'M468 109Q478 91 488 109L503 118 498 151 478 164 457 151 453 118Z', '293038', 4)}
    ${shape('10434d', 'M456 117 478 104 499 117V145L478 157 457 146Z')}
    ${shape('@prism', 'M460 120 478 111 496 120 494 142 478 153 462 142Z')}
    ${shape('008979', 'M459 120 472 133 479 152 462 142ZM479 152 486 132 497 120 495 143Z')}
    ${shape('a4ffe4', 'M462 120 478 112 470 130ZM484 139 496 120 492 138Z')}
    ${line('ffe797', 2.5, 'M456 118 478 106 500 118M457 148 478 160 500 148M460 118H497')}
    ${oval('@wake', 478, 133, 34)}
    ${shape('ffffd5', 'M478 115 482 130 493 133 482 136 478 150 474 136 464 133 474 130Z')}
    ${use('spark', 494, 117, .9)}
  </g>`
}

// Nine lanterns redraw the rescue ship on the rafters above the socks.
// The chart stays clear of the door control on narrow screens.
function starChart() {
  return `<g data-station="17" pointer-events="none">
    <defs>
      ${wash('sky', '141832 2c2d5a 392950')}
      ${light('orbit', 'b5fbff', '658cfb', .68)}
      <g id="@starLamp">
        ${oval('@orbit', 0, 0, 13)}
        ${shape('ffda82', 'M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z')}
        ${oval('ffffd3', 0, 0, 2.8)}
      </g>
    </defs>
    ${oval('@orbit', 218, 26, 111, 58)}
    ${shape('@sky', 'M151 4L216 1 287 4 275 44 260 55H168L151 40Z', '34212b', 4)}
    ${line('f6b869', 2, 'M157 7 159 36 173 51H258L271 39 281 7 215 4Z')}
    ${line('849bca', 1.3, 'M160 35Q216-24 272 33M169 11Q204 58 266 35M183 4Q206 31 254 9')}
    ${shape('a2e8ff', 'M167 10h3v3h-3ZM180 20h3v3h-3ZM200 7h3v3h-3ZM254 38h3v3h-3ZM246 15h3v3h-3ZM266 5h3v3h-3Z')}
    ${line('a3f6ff', 2.2, 'M170 26 185 44H242L264 26 239 31H193ZM193 31 200 19H233L239 31M214 31V14L226 16')}
    ${shipLamps.map(([x, y], i) => use('starLamp', x, y, i === 6 || i === 3 ? 1.27 : .9)).join('')}
  </g>`
}

export function cabinInterior(home: Homestead, selected: Room, stations?: ShipsLog['stations'], guests?: ProgressionState['guests']): string {
  const { oven, garden, loft: bed, beacon } = home.ranks
  const pattern = cabinPattern(home.pattern)
  const lantern = earnedStationGift(stations?.[PHAROS]?.time) ? seaGlass() : ''
  const chart = earnedStationGift(stations?.[ARECIBO]?.time) ? starChart() : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 400" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">
    ${palette()}
    ${shore()}
    ${frame(pattern)}
    ${focus(selected)}
    ${lookout(beacon)}
    ${loft(bed, pattern)}
    ${plateRail(home)}
    ${nook(oven + garden + bed + beacon === 16, pattern)}
    ${ladder()}
    ${kitchen(oven)}
    ${deck(garden)}\n    ${gleam(selected, home.ranks[selected])}${lantern}${chart}
    ${guests ? visitors(guests) : ''}
    <g fill="transparent" cursor="pointer">
      <path data-room="beacon" d="M0 0H170V158H0Z"/>
      <path data-room="loft" d="M170 0H436V158H170Z"/>
      <path data-room="oven" d="M0 158H274V350H0Z"/>
      <path data-room="garden" d="M424 132H660V350H403Z"/>
    </g>
  </svg>`.replaceAll('@', `liv-in-${++serial}-`)
}
