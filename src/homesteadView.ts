import { nightBook } from './nightBook.ts'
import { cabinGuests } from './bedtime.ts'
import { emblem } from './cabinMarks.ts'
import { canServe, dishes } from './breakfast.ts'
import { invite, sitDown } from './breakfastView.ts'
import { cabinPattern, type CabinPattern } from './cabinPatterns.ts'
import { dye, sample, weave } from './cabinTextiles.ts'
import type { WeaponId } from './combat.ts'
import { schools, schoolIds, echoes, type Disciplines } from './discipline.ts'
import { fusionNames } from './pathAtlas.ts'
import { BUILDINGS, type Building, type Progression } from './progression.ts'
import {
  activeHome, eveningsLeft, homeBenefit, homeCapacity, homePlans, homeQuote, rooms, type Homestead, type Room,
} from './homestead.ts'
import { affordable, PROVISIONS } from './provisions.ts'
import { lootIcon } from './rewards.ts'
import { returnHint } from './workshop.ts'
import { receiverKey } from './shipSignal.ts'
import { allHandsSafe, distressCall, homeBearing } from './crewReply.ts'
import { canAnswer, captain, crewLessons, crewNames, lessonKnown, taught } from './crewLessons.ts'
import { carried, isVoyage, keepsakes, onWatch, rescued, souvenirEffect, souvenirName } from './voyage.ts'
import { sites } from './voyageSites.ts'
import { missions } from './session.ts'

export type HomePanel = { dish?: number; swatch?: number | null; patternTop?: number; inside?: boolean; relief?: WeaponId; selected?: Room; built?: Room; archive?: boolean; keepsake?: number; meeting?: number; radio?: 'first' | 'read'; shelfTop?: number; scroll?: number }
type Action = (key: string, label: string, fn: () => unknown, disabled?: boolean) => HTMLButtonElement

// Liv's notebook lives here rather than in the campaign's branching letters.
// Each entry can be read independently of the order the rooms were finished in.
const notes: Record<Room, [string, string, string, string]> = {
  oven: [
    'I measured the table against my hip. Halfway through sanding, I found myself leaving room for another pair of elbows.',
    'The first loaf came out black underneath. Inez scraped it over the sink and ate the evidence.',
    'Sera tied the mint up left-handed. I taught her that knot when my wrist was in plaster.',
    'Two rings for breakfast. I was still in bed when I heard the second one.',
  ],
  garden: [
    'I planted the mint in a cracked boot. A week ago I would have kept the boot packed.',
    'Inez lent me a length of aerial wire. The peas are picking up a station from Malmö.',
    'The moths come out when I light the lamp. Sera has names for the three that keep missing the window.',
    'We grew a strawberry under the glass in December. I cut it in three with the good knife.',
  ],
  loft: [
    'Three pairs of socks on a rail. I had forgotten the smell of a warm house in wet weather.',
    'Inez turned the lining of my old field jacket into a quilt. She left the pocket where my hand could find it.',
    'The chimes keep waking me up. Tonight I heard them through a dream and knew exactly where I was.',
    'I came in from the ice and followed the little star to my own window. Someone had turned down the quilt.',
  ],
  beacon: [
    'The roof is the only place in camp where I can hear the lake and the kettle at once.',
    'I asked how long to leave the lamp burning. “Until the last one’s in,” said Inez.',
    'The rain on the copper sounds just like the roof of the bus shelter where Sera used to wait for me.',
    'Sera made the swallow face into the wind. I watched it change its mind six times before breakfast.',
  ],
}
const lastPage = 'On the rota by the door, someone has written my name against next Tuesday. Dishes. I leave it there.'

const icon = (id: keyof typeof emblem) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"
   stroke-linejoin="round" aria-hidden="true"><path d="${emblem[id]}"/></svg>`

const repeat = (count: number, draw: (n: number) => string) => Array.from({ length: count }, (_, n) => draw(n)).join('')

// A single still illustration of the same four elevations as the camp model.
// Branches paint only the objects actually installed. The empty wall, bare
// ridge and unplanted soil are intentional, so the first evening is visible.
function glade(pattern?: CabinPattern) {
  const pines = (color: string, base: number, count: number) =>
    `<g fill="${color}">${repeat(count, i =>
      `<use href="#lh-pine" transform="translate(${Math.round(i * 722 / count)} ${base + i * 7 % 14}) scale(${(i * 13 % 34 + 25) / 50})"/>`,
    )}</g>`
  return `<defs>
    <linearGradient id="lh-sky" x2="0" y2="1">
      <stop stop-color="#0f2341"/><stop offset=".31" stop-color="#385d77"/>
      <stop offset=".59" stop-color="#eca779"/><stop offset="1" stop-color="#1b433e"/>
    </linearGradient>
    <linearGradient id="lh-lake" x2="0" y2="1">
      <stop stop-color="#92c8bd"/><stop offset=".41" stop-color="#347d83"/><stop offset="1" stop-color="#112c3b"/>
    </linearGradient>
    <linearGradient id="lh-wall" x2="0" y2="1">
      <stop stop-color="#251b22"/><stop offset=".54" stop-color="#884730"/><stop offset="1" stop-color="#331c24"/>
    </linearGradient>
    <linearGradient id="lh-tile" x2=".12" y2="1">
      <stop stop-color="#713e37"/><stop offset=".72" stop-color="#ad5840"/><stop offset="1" stop-color="#442630"/>
    </linearGradient>
    <linearGradient id="lh-pane" x2="0" y2="1">
      <stop stop-color="#ff9234"/><stop offset=".69" stop-color="#ffd069"/><stop offset="1" stop-color="#fffab6"/>
    </linearGradient>
    <radialGradient id="lh-moon">
      <stop stop-color="#faf5c3" stop-opacity=".85"/><stop offset="1" stop-color="#7cdbf9" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lh-amber">
      <stop stop-color="#ffc144" stop-opacity=".86"/><stop offset=".4" stop-color="#ff9d20" stop-opacity=".34"/>
      <stop offset="1" stop-color="#ff853a" stop-opacity="0"/>
    </radialGradient>
    <path id="lh-pine" d="M0-120-7-91-3-94-16-69-7-74-26-44-13-48-34-21-19-24-39 1-3-2 0 14 4-2 33 0 18-21 29-19 10-48 21-45 8-74 15-69 4-96 7-92Z"/>
    <path id="lh-star" d="M0-8 2-2 7 0 2 2 0 8-2 2-7 0-2-2Z"/>
    <path id="lh-leaf" d="M0 0Q-16-13-26-6L-7-1Q-22-9-17-23L-6-10Q-9-16-3-30L2-10Q4-23 13-27L9-10Q14-16 23-11L11-4 19-1Z"/>
    <pattern id="lh-roof" patternUnits="userSpaceOnUse" width="38" height="22">
      <path d="M0 0H38V22H0" fill="#46262d"/>
      <path d="M0 0H18V9L15 11H2L0 9M19 0H37V9L35 11H21L19 9M-9 11H9V20L7 22H0M10 11H28V20L26 22H12L10 20M29 11H38V22H31L29 20" fill="url(#lh-tile)"/>
    </pattern>
    <g id="lh-glass">
      <rect x="-32" y="-25" width="64" height="50" fill="#2b2023"/>
      <path fill="url(#lh-pane)" d="M-26-20H26V20H-26Z"/>
      <path d="M0-21V21M-27 0H27" stroke="#743b24" stroke-width="4"/>
      <path d="M-35-24H35M-35 25H35" stroke="#b17443" stroke-width="5"/>
      <circle r="64" fill="url(#lh-amber)" opacity=".58"/>
    </g>
  </defs>
  <rect width="720" height="292" fill="url(#lh-sky)"/>
  <g fill="#e1fff6">
    ${repeat(37, i => `<circle cx="${i * 167 % 714}" cy="${8 + i * i * 11 % 83}" r="${i % 3 ? 1 : 1.6}"/>`)}
    <use href="#lh-star" x="143" y="46"/><use href="#lh-star" x="430" y="33"/>
  </g>
  <circle cx="570" cy="63" r="95" fill="url(#lh-moon)"/><circle cx="570" cy="63" r="27" fill="#fff3c9"/>
  <path fill="#40566c" d="M0 116 84 78 132 108 166 94 262 142 385 131 506 82 562 119 621 77 643 89 704 61 720 93V190H0Z"/>
  <path fill="#819295" d="M31 102 84 78 117 100 89 91 85 105 74 90M470 98 506 82 543 106 506 95 496 101 489 97M587 101 621 77 643 89 620 89 614 97 611 91"/>
  <path fill="#244757" d="M0 113Q70 83 145 146T435 109Q517 143 588 137L720 79V183H0Z"/>
  ${pines('#214151', 169, 30)}
  ${pines('#102f39', 185, 26)}
  <path d="M0 184H720V292H0Z" fill="url(#lh-lake)"/>
  <g stroke="#ffe199" stroke-linecap="round" opacity=".8">${repeat(14, i =>
    `<path d="M${532 + i * 17 % 45} ${186 + i * 5}h${i * 29 % 58 + 12}" stroke-width="${i % 3 + 1}"/>`)}
  </g>
  <g fill="#0d2730">
    <use href="#lh-pine" transform="translate(57 189) scale(1.9)"/>
    <use href="#lh-pine" transform="translate(125 201) scale(1.43)"/>
    <use href="#lh-pine" transform="translate(689 178) scale(1.68)"/>
    <use href="#lh-pine" transform="translate(641 191) scale(.92)"/>
  </g>
  <path fill="#204039" d="M0 179Q93 191 189 211L500 221 612 250 720 239V292H0Z"/>
  <path fill="#0c272b" d="M0 233Q122 218 283 243T720 241V292H0Z"/>
  <ellipse cx="339" cy="239" rx="211" ry="38" fill="#091f23"/>
  <ellipse cx="338" cy="246" rx="172" ry="34" fill="url(#lh-amber)" opacity=".42"/>
  <path fill="#513b37" d="M157 220H508V244H157Z"/>
  <path fill="url(#lh-wall)" d="M169 137H498V233H169Z"/>
  <g stroke="#39212a" stroke-width="3">${repeat(7, i => `<path d="M160 ${150 + 12 * i}h346"/>`)}</g>
  <g fill="#75432e" stroke="#3d2322" stroke-width="2">${repeat(8, i =>
    `<circle cx="172" cy="${142 + 12 * i}" r="7"/><circle cx="495" cy="${142 + 12 * i}" r="7"/>`)}
  </g>
  <use href="#lh-glass" x="349" y="192"/>
  <path d="M320 163l-16 8v46l16-1M378 163l16 8v46l-16-1" fill="#${pattern ? dye(pattern, 1) : '306457'}" stroke="#301d22" stroke-width="4"/>
  <path d="M291 245l33-6h52l22 4-19 6h-61zm-5 17 42-9h40l16 6-14 8h-64zm39 15 32-6h50l37 9-39 9h-66Z" fill="#8f704f" opacity=".65"/>
  <path d="M171 66H478L523 145H140Z" fill="${pattern ? '#241b27' : 'url(#lh-roof)'}" stroke="#3d2527" stroke-width="7"/>
  ${pattern ? weave(pattern) : ''}
  <path d="M171 65H478L523 144M141 146H524" stroke="#d3975e" stroke-width="4" fill="none"/>
  <path d="M140 151H525" stroke="#1b2022" stroke-width="7"/>
  <path d="M191 104V46H222V86L211 103" fill="#675253" stroke="#412e33" stroke-width="4"/>
  <path d="M183 43H230V53H183Z" fill="#815848" stroke="#482e2c" stroke-width="3"/>
  <path d="M192 61h14v10h15m-30 11h30M186 43H228" stroke="#b98667" fill="none" stroke-width="3"/>
  <path d="M207 43C209 32 177 40 170 25S131 20 119 4C165 6 169 8 183 19S227 26 207 43" fill="#d2e6d9" opacity=".29"/>
  <path d="M304 98 350 57 397 98V135H304Z" fill="#6c3e33" stroke="#431d24" stroke-width="5"/>
  <path d="M294 102 350 45 409 103 401 112 350 68 302 111Z" fill="#${pattern ? dye(pattern, 1) : '266660'}" stroke="#152932" stroke-width="5"/>
  <path d="M294 101 350 46 409 102" fill="none" stroke="#85bea3" stroke-width="3"/>
  <use href="#lh-glass" transform="translate(350 106) scale(.75)"/> `
}

function cabin(home: Homestead, selected: Room) {
  const { oven, garden, loft, beacon } = home.ranks
  const pin = { oven: [245, 186], garden: [474, 190], loft: [350, 104], beacon: [274, 47] }[selected]
  return `<svg viewBox="0 0 720 292" aria-hidden="true" focusable="false">${glade(cabinPattern(home.pattern))}
    ${oven ? `
      <path d="M197 218h90v8h-4v24h-6v-24h-68v24h-7v-24h-5Z" fill="#844630" stroke="#351f22" stroke-width="3"/>
      <path d="M193 218h97" stroke="#daa15f" stroke-width="6"/>
      <path d="M258 214q14-18 25 0Z" fill="#eda050"/>
      <path d="M264 208l2 5m3-8 3 6m3-4 3 5" stroke="#ffe199" stroke-width="2"/>` : ''}
    ${oven > 1 ? `
      <path d="M199 215v-24a28 28 0 0 1 56 0v24Z" fill="#af5632" stroke="#45222a" stroke-width="4"/>
      <path d="M209 214v-22a18 18 0 0 1 36 0v22Z" fill="#331b27"/>
      <path d="M212 213q-5-7 6-16l3 5q6-7 6-17 19 18 14 28Z" fill="#ff9224"/>
      <path d="M218 213l9-16 9 16Z" fill="#fffda9"/>
      <circle cx="226" cy="205" r="52" fill="url(#lh-amber)"/>` : ''}
    ${oven > 2 ? `
      <path d="M260 164h42" stroke="#efa45b" stroke-width="4"/>
      ${['#86b847', '#c57e99', '#749c48'].map((fill, i) =>
        `<path d="M${266 + i * 14} 165v9" stroke="#d3a666" stroke-width="2"/><path d="M${266 + i * 14} 172l-7 15 5-2 2 6 6-3Z" fill="${fill}"/>`,
      ).join('')}` : ''}
    ${oven > 3 ? `
      <path d="M191 42V27h28v15Z" fill="#391d21" stroke="#cc773a" stroke-width="4"/>
      <path d="M181 27 206 13 231 27l-4 5h-42Z" fill="#dc7936" stroke="#884125" stroke-width="3"/>
      <path d="M181 28h50m-26-12V9" stroke="#ffc771" stroke-width="3"/>` : ''}
    ${garden ? `
      <path d="M417 223h93l-7 24h-79Z" fill="#995a42" stroke="#5d433f" stroke-width="4"/>
      <path d="M413 222h99" stroke="#dfa16c" stroke-width="6"/>
      <g fill="#4a8f4a"><use href="#lh-leaf" x="431" y="221"/><use href="#lh-leaf" x="465" y="220"/><use href="#lh-leaf" x="492" y="221"/></g>` : ''}
    ${garden > 1 ? `
      <path d="M436 167v53m49 0v-53m-59 8h70m-70 15h70m-70 14h70" stroke="#d59755" stroke-width="4"/>
      <path d="M443 216q-21-9-6-21t6-26m15 50q41-19 26-35t13-10" fill="none" stroke="#6b9940" stroke-width="6"/>
      ${repeat(5, i => `<use href="#lh-leaf" transform="translate(${i % 2 ? 484 : 439} ${210 - i * 8}) scale(.6)" fill="#8faf47"/>`)}` : ''}
    ${garden > 2 ? `
      <circle cx="469" cy="193" r="43" fill="url(#lh-amber)"/>
      ${['#f5bb78', '#ffd6bd', '#f89793', '#ffe4ad', '#e87c7b'].map((fill, i) =>
        `<circle cx="${431 + i * 15}" cy="${212 - i * 23 % 31}" r="6" fill="${fill}"/>`,
      ).join('')}
      <path d="M466 163v10" stroke="#cd8866" stroke-width="3"/>
      <path d="M466 170l6 10-6 10-6-10Z" fill="#fff9b6"/>` : ''}
    ${garden > 3 ? `
      <path d="M417 85h46l19 46h-58Z" fill="#65c8a9" stroke="#532f29" stroke-width="5"/>
      <path d="M420 86h37l-33 34ZM456 127l16-14 7 15Z" fill="#cbf6d4" opacity=".69"/>
      <path d="M440 85l13 45m-31-23h50" stroke="#e6af6b" stroke-width="4"/>` : ''}
    ${loft ? '<path d="M305 128h92" stroke="#e9a658" stroke-linecap="round" stroke-width="6"/>' : ''}
    ${loft > 1 ? `
      <path d="M320 125h60v34h-60Z" fill="#be3f38" stroke="#6f2330" stroke-width="3"/>
      <path d="M325 126v31m50 0v-31M319 156h61" stroke="#edb558" stroke-width="3"/>
      <path d="M336 130l5 11-5 11-5-11Zm14 0 5 11-5 11-5-11Zm14 0 5 11-5 11-5-11Z" fill="#ffe195"/>` : ''}
    ${loft > 2 ? '<path d="M309 130v14m82 0v-14" stroke="#dcae67" stroke-width="3"/><path d="M309 140l-6 12h12zm82 0-6 12h12Z" fill="#ffb360"/>' : ''}
    ${loft > 3 ? '<circle cx="350" cy="62" r="43" fill="url(#lh-amber)"/><use href="#lh-star" fill="#fff7b2" transform="translate(350 62) scale(2.4)"/>' : ''}
    ${beacon ? '<path d="M252 64V38h42v26M247 37h54m-56 28h57" stroke="#422425" stroke-width="8" fill="none"/><path d="M245 67h57" stroke="#66a792" stroke-width="5"/>' : ''}
    ${beacon > 1 ? '<rect x="260" y="36" width="27" height="25" fill="url(#lh-pane)"/><path d="M257 49h32" stroke="#8c3d26" stroke-width="3"/><circle cx="274" cy="49" r="68" fill="url(#lh-amber)"/>' : ''}
    ${beacon > 2 ? '<path d="M241 35 273 18 305 35Z" fill="#30726b" stroke="#163b41" stroke-width="3"/><path d="M242 35h62" stroke="#f4b254" stroke-width="4"/>' : ''}
    ${beacon > 3 ? '<path d="M273 19V9m-17 7h34" stroke="#ffd167" stroke-width="3"/><path d="M288 8l-9-2-2 2-17-7 6 8-11-3 5 5-4 3 21-1 6-4Z" fill="#ffd675"/>' : ''}
    <g fill="#3c6549">
      ${repeat(13, i => `<use href="#lh-leaf" transform="translate(${(i * 43) % 161 + (i % 2 ? 550 : 0)} ${259 + i * 47 % 44}) scale(${(i % 5 + 2) / 3})"/>`)}
    </g>
    <path d="M0 223 42 261 78 252 117 281 153 276 243 292H0ZM483 292l62-24 33 12 51-20 27-16 29 6 35-33v75Z" fill="#0b1e26"/>
    <g fill="#ffe489">
      ${repeat(11, i => `<circle cx="${(i * 163) % 137 + (i % 2 ? 550 : 28)}" cy="${145 + i * 137 % 125}" r="2"/>`)}
    </g>
    <g transform="translate(${pin[0]} ${pin[1]})">
      <path d="M-16-16v9m0-9h9m23 0H7m9 0v9m0 23V7m0 9H7m-23 0v-9m0 9h9" fill="none" stroke="#221117" stroke-width="6"/>
      <path d="M-16-16v9m0-9h9m23 0H7m9 0v9m0 23V7m0 9H7m-23 0v-9m0 9h9" fill="none" stroke="#fff4b7" stroke-width="3"/>
    </g>
    <g fill="transparent" cursor="pointer">
      <path data-room="oven" d="M124 140H298V267H124Z"/>
      <path data-room="garden" d="M410 78H551V268H410Z"/>
      <path data-room="loft" d="M298 32H410V167H298Z"/>
      <path data-room="beacon" d="M228 0H298V129H228Z"/>
    </g>
  </svg>`
}

function gateText(gate: Building | Room | number) {
  if (typeof gate === 'number') return 'Finish chapter ' + gate + ' with Liv · ' + missions[gate - 1].title
  if (gate in homePlans) return 'Build ' + homePlans[gate as Room].steps[0].title + ' in the ' + homePlans[gate as Room].name + '.'
  return 'Finish the ' + BUILDINGS[gate as Building].label + ' in camp.'
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, style: string, text?: string) {
  const part = document.createElement(tag)
  part.className = style
  if (text) part.textContent = text
  return part
}

const finished = (state: Progression['state'], id: Building) => state.buildings[id] === BUILDINGS[id].phases.length

// Display only the returns recorded in the ship’s log. The highlighted
// souvenir is a preview until the separate Carry action commits it.
const inscriptions = [
  'I left it on the sill. The needle swings towards the door each time Sera comes home.',
  'A little soot still clings to the green glass. I kept one thumbprint.',
  'Inez soldered the wire back on with the tip of a hot knife. The kettle sings in tune with it.',
  'In the morning I can turn the lens just so and put a patch of sun on any bed in the house.',
  'We tried it on by the fire. For once the face in the tin mirror made me laugh.',
  'There’s a line of blue paint inside the neck. Two mouthfuls each if we fill it to there.',
  'I’m saving a corner of the mint bed for the first of them. One row, close to the warm wall.',
  'I washed the canvas twice. If you hold it to your face, the sea is still there.',
]

function caseButton(view: HTMLElement, panel: HomePanel, look: () => void, owned: number, packed?: number, using = false) {
  const opening = panel.keepsake === undefined
  const control = node('button', opening ? 'lh-lid' : 'lh-back')
  control.type = 'button'
  control.dataset.campAction = 'home-case'
  if (opening) {
    control.innerHTML = lootIcon((using ? 'crew-' : 'voyage-') + (packed ?? owned - 1))
    const label = node('span', '')
    label.append(node('b', '', 'Keepsake case'), node('small', '', packed === undefined
      ? 'Nothing packed' : crewNames[packed] + ' · ' + (using ? crewLessons[packed][0] : keepsakes[packed][0])))
    control.append(label, node('strong', '', owned + ' / ' + keepsakes.length), node('i', '', '›'))
  } else control.textContent = '‹ Projects'
  control.onclick = () => {
    const scroller = view.parentElement
    if (opening) panel.scroll = scroller?.scrollTop
    panel.keepsake = opening ? packed ?? owned - 1 : undefined
    look()
    if (scroller) scroller.scrollTop = opening ? 0 : panel.scroll ?? 0
  }
  return control
}

const meetings = [
  ['Navigator', 'See the eddy behind the piling? It gives you a whole turn of the wheel for free. Watch for that little pocket of quiet as you cross.'],
  ['Lamp keeper', 'When the light goes bright they all come to the window. Try it with the little blue stones. It works. I counted.'],
  ['Engineer', 'The coil will take another winding. Bring your tools down to the jetty and I’ll show you what to do with the spare copper.'],
  ['Seamstress', 'The first thing I mended here was your scarf. Through the eye, round the loose thread, pull. Now try it on something moving.'],
  ['Projectionist', 'I used to take one frame out of a fall so the actor got up quicker. There’s a moment, just as they miss you, when you can do it too.'],
  ['Medic', 'I can hear every time you hurry the last round. Breathe out as the magazine clicks home. You have four seconds before you need to breathe in.'],
  ['Radio officer', 'First thing I heard on the receiver this morning was a wren. The next one won’t have to fly so far for food. I’ve planted the seeds.'],
  ['Captain', 'Our compass is still tapping out a distress call. Take my lifebuoy and bring it home twice. Then we’ll let them know we’re safe.'],
] as const

function portrait(index: number) {
  const ring = node('span', 'lh-passenger', crewNames[index][0])
  ring.setAttribute('aria-hidden', 'true')
  void import('./crewPortraits.ts').then(({ crewPortrait }) => {
    if (ring.isConnected) ring.innerHTML = crewPortrait(index)
  }, () => { /* Keep the initial and the full name usable offline. */ })
  return ring
}

function visit(game: Progression, panel: HomePanel, look: () => void, view: HTMLElement, i: number) {
  const c = game.state.campaign
  const known = lessonKnown(c, i)
  const [technique,,, target] = crewLessons[i]
  const progress = c.log?.lessons?.[i]?.marks ?? 0
  const button = node('button', 'lh-visit')
  button.type = 'button'
  button.dataset.campAction = 'home-meet-' + i
  const caption = node('span', '')
  caption.append(node('b', '', crewNames[i] + ' · ' + meetings[i][0]),
    node('small', '', (known ? 'Choose effect' : 'Learn ' + technique) + ' · ' +
      (known ? technique : progress + ' / ' + target)))
  button.append(portrait(i), caption, node('i', '', '›'))
  button.onclick = () => {
    panel.meeting = i
    const parent = view.parentElement
    panel.shelfTop = parent?.scrollTop
    look()
    if (parent) parent.scrollTop = 0
  }
  return button
}

function radioView(game: Progression, panel: HomePanel, action: Action, look: () => void,
    view: HTMLElement, from: number) {
  const c = game.state.campaign
  const saved = allHandsSafe(c)
  const reply = panel.radio === 'read' ? saved : undefined
  const speaker = reply?.i ?? captain
  const heading = node('div', 'lh-case-title')
  const back = node('button', 'lh-back', '‹ ' + crewNames[from])
  back.type = 'button'
  back.dataset.campAction = 'home-radio-back'
  back.onclick = () => {
    const scroller = view.parentElement
    panel.radio = undefined
    look()
    scroller?.querySelector<HTMLElement>('.lh-signal')?.focus()
  }
  heading.append(back, node('h3', '', reply ? 'All hands safe' : 'The last signal'))
  view.classList.add('lh-radio')
  view.setAttribute('aria-label', 'Rescue Nine')
  const story = node('div', 'lh-conversation')
  story.setAttribute('aria-live', 'polite')
  story.tabIndex = -1
  const caption = node('div', '')
  caption.append(node('small', '', 'Rescue Nine'), node('h3', '', crewNames[speaker]))
  story.append(portrait(speaker), caption, node('p', '', reply?.line ?? distressCall))
  if (reply) {
    const bearing = node('div', 'lh-bearing')
    bearing.innerHTML = homeBearing
    story.append(bearing, node('p', '', reply.last))
  }

  const crew = node('div', 'lh-calls')
  const request = reply ? 'The crew’s reply' : 'Who answers?'
  crew.append(node('b', '', request), node('p', '', 'Each lesson adds a voice. Your gear stays the same.'))
  const list = node('div', 'lh-voices')
  list.setAttribute('role', 'group')
  list.setAttribute('aria-label', 'Choose who sends the all-clear')
  const read = () => {
    panel.radio = 'read'
    const scroller = view.parentElement
    queueMicrotask(() => {
      if (scroller) scroller.scrollTop = 0
      scroller?.querySelector<HTMLElement>('.lh-conversation')?.focus({ preventScroll: true })
    })
  }
  for (const [i, name] of crewNames.entries()) {
    if (!lessonKnown(c, i)) continue
    const chosen = i === saved?.i
    const send = chosen ? node('button', '') : action('home-reply-' + i, '', () => {
      if (!game.answerNine(i, saved?.i)) return false
      read()
      return true
    })
    if (chosen) {
      send.type = 'button'
      send.dataset.campAction = 'home-reply-' + i
      send.disabled = !!reply
      send.onclick = () => { read(); look() }
    }
    send.className = 'lh-voice'
    send.setAttribute('aria-label', chosen ? name + ' · Saved reply' : 'Answer with ' + name)
    send.setAttribute('aria-pressed', String(chosen))
    send.append(portrait(i), name)
    list.append(send)
  }
  crew.append(list)
  if (reply) {
    const again = node('button', 'lh-read', 'Read from the start')
    again.type = 'button'
    again.dataset.campAction = 'home-radio-start'
    again.onclick = () => {
      const scroller = view.parentElement
      panel.radio = 'first'
      look()
      if (scroller) scroller.scrollTop = 0
      scroller?.querySelector<HTMLElement>('.lh-conversation')?.focus({ preventScroll: true })
    }
    crew.append(again)
  }
  crew.prepend(receiverKey(!!reply))
  view.append(heading, story, crew)
  return view
}

function crewView(game: Progression, panel: HomePanel, action: Action, look: () => void,
    view: HTMLElement, i: number, packed?: number) {
  const c = game.state.campaign
  const ready = canAnswer(c.log?.lessons, i)
  if (ready && panel.radio) return radioView(game, panel, action, look, view, i)
  const [title, effect, goal, max] = crewLessons[i]
  const [object, normal] = keepsakes[i]
  const [role, line] = meetings[i]
  const known = lessonKnown(c, i)
  const progress = c.log?.lessons?.[i]?.marks ?? 0
  const using = taught(c, i)
  view.classList.add('lh-meeting')
  const head = node('div', 'lh-case-title')
  const back = node('button', 'hideout-action hideout-secondary', '‹ Keepsakes')
  back.type = 'button'
  back.dataset.campAction = 'home-shelf'
  back.onclick = () => {
    panel.meeting = undefined
    const parent = view.parentElement
    look()
    if (parent) parent.scrollTop = panel.shelfTop ?? 0
  }
  head.append(back, node('h3', '', onWatch(c) === i ? 'At the jetty' : 'At the Cabin'))
  const story = node('div', 'lh-conversation')
  const caption = node('div', '')
  caption.append(node('small', '', role), node('h3', '', crewNames[i]))
  story.append(portrait(i), caption, node('p', '', i === captain && known
    ? 'Your turn at the wheel. Pick the biggest thing in front of you and look for the seam.' : line))
  const work = node('div', 'lh-learn')
  const meter = node('div', 'lh-steps')
  meter.append(node('b', '', known ? 'Lesson learned' : goal), node('strong', '', progress + ' / ' + max))
  const bar = node('span', '')
  const fill = node('i', '')
  fill.style.width = (progress / max * 100) + '%'
  bar.append(fill)
  meter.append(bar)
  const how = known ? 'Pick one effect. Switch for free.'
    : i === captain ? 'Carry Nine’s lifebuoy for both wins. Replays count.'
    : 'Carry the ' + object.toLowerCase() + ' on a campaign or voyage. Progress survives defeat.'
  if (ready) {
    const answered = c.log?.reply
    const signal = node('button', 'lh-signal')
    signal.type = 'button'
    signal.dataset.campAction = 'home-radio'
    signal.append(node('b', '', answered === undefined ? 'Answer the last signal' : 'All hands safe'),
      node('span', '', answered === undefined ? 'Rescue Nine ›' : crewNames[answered] + '’s reply ›'))
    signal.onclick = () => {
      const scroller = view.parentElement
      panel.radio = answered === undefined ? 'first' : 'read'
      look()
      if (scroller) scroller.scrollTop = 0
      scroller?.querySelector<HTMLElement>('.lh-conversation')?.focus({ preventScroll: true })
    }
    work.append(signal)
  }
  work.append(meter, node('p', 'lh-lesson-help', how))
  for (const lesson of [false, true]) {
    const locked = lesson && !known
    const current = packed === i && lesson === using
    const label = lesson ? title : object
    const toggle = action('home-style-' + Number(lesson) + '-' + i, '',
      () => known ? game.chooseLesson(i, lesson, packed) : game.keepSouvenir(i, packed), locked || current)
    toggle.className = 'lh-mode'
    toggle.setAttribute('aria-pressed', String(current))
    const art = node('span', '')
    art.innerHTML = lootIcon(locked ? 'lock' : (lesson ? 'crew-' : 'voyage-') + i)
    const cap = node('span', '')
    cap.append(node('b', '', label), node('small', '', lesson ? effect : normal))
    toggle.append(art, cap, node('strong', '', locked ? 'Locked' : current ? 'In use' : packed === i ? 'Switch' : 'Carry'))
    work.append(toggle)
  }
  if (packed !== undefined && packed !== i)
    work.append(node('p', 'lh-lesson-help', 'This replaces ' + souvenirName(c, packed) + '.'))
  if (known) work.append(swatchBook(view, panel, look, i))
  view.append(head, story, work)
  return view
}

function keepsakeCase(game: Progression, panel: HomePanel, action: Action, look: () => void, view: HTMLElement,
  index: number, owned: number, packed?: number) {
  const c = game.state.campaign
  if (panel.meeting === index) return crewView(game, panel, action, look, view, index, packed)
  const name = keepsakes[index][0]
  const lesson = taught(c, index)
  const effect = souvenirEffect(c, index)
  const active = packed === index
  const site = sites[index]
  view.classList.add('lh-show-case')
  view.setAttribute('aria-label', 'Keepsake case')
  const head = node('div', 'lh-case-title')
  head.append(caseButton(view, panel, look, owned, packed), node('h3', '', 'Keepsake case'))
  const shelf = node('div', 'lh-case')
  const status = node('div', 'lh-case-count')
  const present = onWatch(c)
  const known = crewNames.filter((_, i) => lessonKnown(c, i)).length
  status.append(node('b', '', present === undefined ? 'Rescue Nine' : 'Jetty · ' + crewNames[present]),
    node('span', '', known + ' / ' + owned + ' lessons'))
  const sockets = node('div', 'lh-sockets')
  sockets.setAttribute('role', 'group')
  sockets.setAttribute('aria-label', 'Inspect a recovered keepsake')
  for (let i = 0; owned > 1 && i < owned; i++) {
    const slot = node('button', i === packed ? 'lh-carrying' : '')
    slot.type = 'button'
    slot.dataset.campAction = 'home-case-' + i
    const learned = lessonKnown(c, i)
    slot.setAttribute('aria-label', crewNames[i] + ' · ' + keepsakes[i][0] +
      (learned ? ' · ' + crewLessons[i][0] + ' learned' : '') + (i === packed ? ' · Carried' : ''))
    slot.setAttribute('aria-pressed', String(i === index))
    slot.innerHTML = lootIcon((taught(c, i) ? 'crew-' : 'voyage-') + i)
    slot.append(node('span', learned ? 'lh-known' : '', crewNames[i]))
    slot.onclick = () => {
      if (panel.keepsake === i) return
      panel.keepsake = i
      look()
    }
    sockets.append(slot)
  }
  // No redundant selector when the case only contains the compass.
  const first = 'Each new rescue adds a keepsake. The first one goes straight into your pack.'
  shelf.append(status, owned === 1 ? node('p', 'lh-first-return', first) : sockets)
  const detail = node('div', 'lh-work')
  const piece = node('div', 'lh-piece')
  piece.setAttribute('aria-live', 'polite')
  const art = node('div', '')
  art.innerHTML = lootIcon((lesson ? 'crew-' : 'voyage-') + index)
  const title = node('div', '')
  title.append(node('small', '', lesson ? name : site.location), node('h3', '', lesson ? crewLessons[index][0] : name))
  piece.append(art, title, node('p', 'lh-benefit', effect))
  const pack = node('div', 'lh-pack')
  const carriedNow = node('div', '')
  carriedNow.append(node('small', '', 'Carrying'), node('strong', '', packed === undefined ? 'None' : souvenirName(c, packed)))
  const handle = action('home-carry-' + index, active ? 'Leave here' : 'Carry', () => game.keepSouvenir(index, packed))
  const change = packed !== undefined && !active ? ' instead of ' + souvenirName(c, packed) : ''
  const selected = souvenirName(c, index)
  handle.setAttribute('aria-label', active ? 'Leave ' + selected + ' at home' : 'Carry ' + selected + change)
  if (active) handle.classList.add('hideout-secondary')
  pack.append(carriedNow, handle)
  detail.append(piece, pack)
  const hint = node('p', 'lh-earn', 'Carry one keepsake on campaigns and voyages.' +
    (game.state.homestead.active ? ' Your cabin bonus stays active.' : ' Switch for free.'))
  const note = node('aside', 'lh-journal')
  const author = node('div', 'lh-author')
  author.innerHTML = icon('note')
  author.append('Liv’s notebook · ' + site.coordinate)
  note.append(author, node('p', '', inscriptions[index]))
  view.append(head, shelf, visit(game, panel, look, view, index), detail)
  if (owned > captain && index !== captain && !canAnswer(c.log?.lessons, index)) {
    const invitation = node('button', 'lh-signal')
    invitation.type = 'button'
    invitation.dataset.campAction = 'home-captain'
    invitation.append(node('b', '', 'Talk to Tove'), node('span', '', 'Rescue Nine ›'))
    invitation.onclick = () => {
      const scroller = view.parentElement
      panel.shelfTop = scroller?.scrollTop
      panel.keepsake = panel.meeting = captain
      look()
      if (scroller) scroller.scrollTop = 0
      scroller?.querySelector<HTMLElement>('[data-camp-action=home-shelf]')?.focus({ preventScroll: true })
    }
    view.append(invitation)
  }
  view.append(hint, note)
  return view
}

function trophyArt(book: Disciplines, id: WeaponId) {
  return lootIcon((book.weapons[id]?.seal === 2 ? 'gilt-' : 'silver-') + id)
}

function openWall(book: Disciplines, owned: WeaponId[], panel: HomePanel, look: () => void, view: HTMLElement) {
  const button = node('button', 'lh-lid')
  button.type = 'button'
  button.dataset.campAction = 'home-wall'
  const first = book.mounted ?? owned[0]
  button.innerHTML = trophyArt(book, first)
  const text = node('span', '')
  text.append(node('b', '', 'Weapon wall'), node('small', '',
    book.mounted ? 'Showing ' + fusionNames[first] : 'Choose a piece to hang'))
  button.append(text, node('strong', '', owned.length + ' / ' + schoolIds.length), node('i', '', '›'))
  button.onclick = () => {
    const scroller = view.parentElement
    panel.scroll = scroller?.scrollTop
    panel.relief = first
    look()
    if (scroller) scroller.scrollTop = 0
  }
  return button
}

// Only earned silhouettes appear. Both the receipt and the gallery draw
// from the die the carpenter uses over the door.
function showWall(game: Progression, panel: HomePanel, look: () => void, action: Action, view: HTMLElement,
  book: Disciplines, owned: WeaponId[], weapon: WeaponId) {
  const hanging = book.mounted === weapon
  const gilt = book.weapons[weapon]?.seal === 2
  const plan = schools[weapon]
  const tiers = owned.filter(id => book.weapons[id]?.seal === 2).length
  const heading = node('header', 'lh-case-title')
  const back = node('button', 'lh-back', '‹ Projects')
  back.type = 'button'
  back.dataset.campAction = 'home-wall'
  back.onclick = () => {
    const scroller = view.parentElement
    panel.relief = undefined
    look()
    if (scroller) scroller.scrollTop = panel.scroll ?? 0
  }
  heading.append(node('h3', '', 'Weapon wall'), back)
  view.classList.add('lh-show-wall')
  view.setAttribute('aria-label', 'Cabin trophies')
  const frame = node('div', 'lh-case lh-rack')
  const counts = node('div', 'lh-case-count')
  counts.append(node('b', '', owned.length + ' / ' + schoolIds.length + ' collected'),
    node('span', '', tiers + ' gold'))
  const marker = node('article', 'lh-relief')
  marker.dataset.finish = gilt ? 'gold' : 'silver'
  const die = node('div', 'lh-relief-art')
  die.innerHTML = trophyArt(book, weapon)
  const name = node('div', 'lh-rack-label')
  name.append(node('small', '', (gilt ? 'Gold • ' : 'Silver • ') + plan.name),
    node('h3', '', fusionNames[weapon]), node('p', '', gilt
      ? echoes[plan.effect].title + ' → ' + echoes[plan.union].title
      : echoes[plan.effect].title + ' · Evolution'))
  marker.append(die, name)
  const status = node('p', 'lh-hanging', book.mounted ? 'On the Cabin · ' + fusionNames[book.mounted] : 'Cabin wall empty')
  status.setAttribute('role', 'status')
  const order = { expected: book.mounted, weapon: hanging ? null : weapon }
  const mount = action('home-mount-' + weapon, hanging ? 'Take down' : book.mounted ? 'Replace display' : 'Hang on Cabin',
    () => game.hangWeapon(order))
  const controls = node('div', 'lh-rack-controls')
  controls.append(status, mount)
  const tray = node('div', 'lh-tray')
  tray.setAttribute('role', 'group')
  tray.setAttribute('aria-label', 'Choose a relief')
  for (const id of owned) {
    const slot = node('button', 'lh-plate')
    slot.type = 'button'
    slot.dataset.campAction = 'home-relief-' + id
    const metal = book.weapons[id]?.seal === 2 ? 'Gold' : 'Silver'
    slot.setAttribute('aria-label', metal + ' · ' + fusionNames[id] + (book.mounted === id ? ' · Displayed' : ''))
    slot.setAttribute('aria-pressed', String(id === weapon))
    slot.innerHTML = trophyArt(book, id)
    if (book.mounted === id) slot.append(node('i', '', '✓'))
    slot.onclick = () => {
      if (panel.relief === id) return
      const scroller = view.parentElement
      panel.relief = id
      look()
      if (scroller) scroller.scrollTop = 0
    }
    tray.append(slot)
  }
  frame.append(counts, marker, controls, tray)
  const note = node('p', 'lh-earn', gilt ?
    'Both marks earned. Your display stays here when you return points at the Forge.' :
    'For gold, learn Fusion at the Forge. Reach R8 with ' + fusionNames[weapon] + ' and ' +
    fusionNames[plan.partner] + ' in one run, then hit an enemy with ' + echoes[plan.union].title + '.')
  view.append(heading, frame, note, node('p', 'lh-decor',
    'Earn silver with an evolution hit. Changing your display is free and keeps your loadout intact.'))
  return view
}

// The interior is an optional painting. Keep it out of the front door bundle,
// and discard a delayed tap if the player already changed rooms or tabs.
let insideCabin: typeof import('./cabinInterior.ts').cabinInterior | undefined

function paintCabin(home: Homestead, room: Room, panel: HomePanel, state: Progression['state'], shelf?: HTMLElement) {
  const frame = node('div', 'lh-painting')
  const door = node('button', 'lh-door')
  door.type = 'button'
  door.dataset.campAction = 'home-door'
  const draw = () => {
    const inside = panel.inside && insideCabin
    frame.querySelector(':scope > svg')?.remove()
    frame.insertAdjacentHTML('afterbegin', inside ? inside(home, room, state.campaign.log?.stations, state.guests) : cabin(home, room))
    frame.classList.toggle('lh-interior', !!inside)
    shelf?.querySelector('.folio-link')?.remove()
    if (inside && shelf && home.active && state.campaign.cleared.liv) {
      void import('./travelAlbum.ts').then(({ albumLink }) => {
        if (!frame.isConnected || !panel.inside || shelf.querySelector('.folio-link')) return
        const book = albumLink(state)
        if (book) shelf.prepend(book)
      }).catch(() => undefined)
    }
    door.textContent = inside ? 'Outside' : 'Go inside'
    door.setAttribute('aria-label', inside ? 'View the cabin from outside' : 'Go inside the cabin')
  }
  const open = async (click: boolean) => {
    if (!insideCabin) {
      door.disabled = true
      door.setAttribute('aria-busy', 'true')
      try {
        insideCabin = (await import('./cabinInterior.ts')).cabinInterior
      } catch {
        panel.inside = false
        door.textContent = 'Try again'
        door.setAttribute('aria-label', 'Retry opening the cabin')
        return
      } finally {
        door.disabled = false
        door.removeAttribute('aria-busy')
      }
    }
    if (!door.isConnected) return
    if (click) panel.inside = !panel.inside
    draw()
    if (click) door.focus({ preventScroll: true })
  }
  draw()
  door.onclick = () => void open(true)
  if (panel.inside && !insideCabin) void open(false)
  frame.append(door)
  return frame
}

// Liv writes a line on the back of each sample. A visit, a visitor and the
// effect carried into the field may all be different from the chosen pattern.
const stitches = [
  'Eilidh unpicked the edge of her scarf. The gold strand marks the turn for home.',
  'Cem cupped a moth between his palms until I had the shape of the wings right.',
  'Rúnar drew the first crack in the lava with a curl of wire from the engine room.',
  'Alva pressed a rose in the ship’s ledger. We found a pink print four pages deep.',
  'Renzo held two scraps of silk up to the projector. A mask flickered on the wall.',
  'Nura painted the blue line on her flask at the height the spring used to reach.',
  'Bo stayed up for the first two leaves. I heard the news over the breakfast radio.',
  'Tove stitched a new white band as each name was crossed off the missing list.',
]

const nameOf = (index?: number) => cabinPattern(index)?.name ?? 'Red cedar'

function swatchBook(view: HTMLElement, panel: HomePanel, look: () => void, index: number, earned?: number[]) {
  const button = node('button', earned ? 'lh-lid lh-patterns' : 'lh-pattern-gift')
  button.type = 'button'
  button.dataset.campAction = earned ? 'home-patterns' : 'home-gift-' + index
  button.innerHTML = sample(index)
  const copy = node('span', '')
  copy.append(node('b', '', earned ? 'Cabin patterns' : nameOf(index)), node('small', '',
    earned ? earned.length + (earned.length === 1 ? ' crew gift' : ' crew gifts') + ' · Free to change'
      : 'Lesson gift · Preview at home'))
  button.append(copy, node('i', '', '›'))
  button.onclick = () => {
    panel.swatch = index
    const parent = view.parentElement
    panel.patternTop = parent?.scrollTop
    const focused = document.activeElement === button
    look()
    if (parent) parent.scrollTop = 0
    if (focused) parent?.querySelector<HTMLElement>('.lh-swatch[aria-pressed=true]')?.focus({ preventScroll: true })
  }
  return button
}

function showPattern(view: HTMLElement, game: Progression, panel: HomePanel, look: () => void,
    action: Action, earned: number[]) {
  const home = game.state.homestead
  const saved = home.pattern
  const selected = panel.swatch ?? undefined
  const sender = selected === undefined ? 'Liv · Original' :
    crewNames[selected] + ' · ' + sites[selected].location.split(' · ')[0]
  const applied = selected === saved
  view.classList.add('lh-atelier')
  view.setAttribute('aria-label', 'Cabin patterns')
  const head = node('header', 'lh-case-title')
  const back = node('button', 'lh-back', panel.meeting === undefined ? '‹ Home' : '‹ ' + crewNames[panel.meeting])
  back.type = 'button'
  back.dataset.campAction = 'home-pattern-back'
  back.onclick = () => {
    const parent = view.parentElement
    panel.swatch = undefined
    const focused = document.activeElement === back
    look()
    if (parent) parent.scrollTop = panel.patternTop ?? 0
    if (focused) parent?.querySelector<HTMLElement>('.lh-patterns, .lh-pattern-gift')?.focus({ preventScroll: true })
  }
  head.append(back, node('h3', '', 'Cabin patterns'))
  const picture = paintCabin({ ...home, pattern: selected }, panel.selected ?? home.active ?? 'oven', panel, game.state)
  const palette = node('div', 'lh-swatches')
  palette.setAttribute('role', 'group')
  palette.setAttribute('aria-label', 'Preview a pattern')
  for (const i of [undefined, ...earned]) {
    const choice = node('button', 'lh-swatch')
    const label = nameOf(i) + ' · ' + (i === undefined ? 'Liv' : crewNames[i])
    choice.type = 'button'
    choice.dataset.campAction = 'home-swatch-' + (i ?? 'cedar')
    choice.setAttribute('aria-pressed', String(i === selected))
    choice.setAttribute('aria-label', label + (i === saved ? ' · In use' : ''))
    choice.title = label
    choice.innerHTML = sample(i)
    if (i === saved) {
      choice.setAttribute('aria-current', 'true')
      const mark = node('i', '', '✓')
      mark.setAttribute('aria-hidden', 'true')
      choice.append(mark)
    }
    choice.onclick = () => {
      if (i === selected) return
      panel.swatch = i ?? null
      look()
    }
    palette.append(choice)
  }
  const details = node('div', 'lh-pattern-info')
  const title = node('div', '')
  title.setAttribute('aria-live', 'polite')
  title.append(node('small', '', sender), node('h3', '', nameOf(selected)))
  const set = action('home-dye', applied ? 'In use' : selected === undefined ? 'Restore' : 'Apply',
    () => {
      const parent = view.parentElement
      const ok = game.chooseCabinPattern(selected, saved)
      // The apply button becomes disabled as this page is replaced.
      if (ok && document.activeElement === set)
        queueMicrotask(() => parent?.querySelector<HTMLElement>('.lh-swatch[aria-current]')?.focus({ preventScroll: true }))
      return ok
    }, applied)
  set.setAttribute('aria-label', (applied ? 'In use · ' : 'Apply for free · ') + nameOf(selected))
  details.append(title, set)
  const note = node('div', 'lh-thread')
  note.append(node('p', '', selected === undefined
    ? 'We cut the first shingles before we had a door. I kept one to match the colour next spring.'
    : stitches[selected]), node('small', '', 'Roof and textiles only · Free to change'))
  view.append(head, picture, palette, details, note)
  return view
}

export function homesteadView(game: Progression, panel: HomePanel, action: Action, look: () => void) {
  const state = game.state
  const view = node('section', 'homestead')
  if (state.homestead.active && canServe(state.homestead,panel.dish))
    return sitDown(game,panel,look,action,view,panel.dish)
  panel.dish = undefined
  const owned = rescued(state.campaign)
  const earned = owned ? crewNames.map((_, i) => i).filter(i => i < owned && lessonKnown(state.campaign, i)) : []
  if (panel.swatch !== undefined && earned.length && (panel.swatch === null || earned.includes(panel.swatch)))
    return showPattern(view, game, panel, look, action, earned)
  panel.swatch = undefined
  const packed = carried(state.campaign)
  if (isVoyage(panel.keepsake) && panel.keepsake < owned)
    return keepsakeCase(game, panel, action, look, view, panel.keepsake, owned, packed)
  panel.keepsake = undefined
  panel.meeting = undefined
  const book = state.disciplines
  const plates = schoolIds.filter(id => book.weapons[id]?.seal)
  if (panel.relief && plates.includes(panel.relief))
    return showWall(game, panel, look, action, view, book, plates, panel.relief)
  panel.relief = undefined
  const home = state.homestead
  const { active, ranks } = home
  const breakfast = home.table?.choice
  const room = panel.selected ?? active ?? rooms.find(id => homeQuote(state, id, finished)?.ready) ?? 'oven'
  const rank = ranks[room]
  const plan = homePlans[room]
  const next = homeQuote(state, room, finished)
  const nights = eveningsLeft(home)
  const count = rooms.reduce((n, id) => n + ranks[id], 0)
  const total = rooms.length * plan.steps.length
  view.setAttribute('aria-label', 'Cabin projects')
  if (panel.built === room) view.classList.add('lh-built')
  panel.built = undefined

  const select = (id: Room) => {
    if (room === id) return
    panel.selected = id
    panel.archive = false
    look()
  }

  const work = node('div', 'lh-work')
  const shelf = node('div', 'lh-shelf')
  const illustration = paintCabin(home, room, panel, state, shelf)
  illustration.addEventListener('click', event => {
    const id = (event.target as SVGElement).dataset.room
    if (id && rooms.includes(id as Room)) select(id as Room)
  })
  const head = node('div', 'lh-top')
  const countText = node('span', '', count === total ? 'Home complete' : count + ' / ' + total + ' built')
  const bank = node('span', '')
  bank.innerHTML = icon('nights')
  bank.append(nights + (nights === 1 ? ' evening' : ' evenings'))
  head.append(countText)
  if (count < total) head.append(bank)
  illustration.append(head)

  const tabs = node('div', 'lh-tabs')
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', 'Choose a part of the cabin')
  for (const id of rooms) {
    const project = homePlans[id]
    const button = node('button', 'lh-room')
    button.type = 'button'
    button.dataset.campAction = 'home-' + id
    button.setAttribute('aria-pressed', String(room === id))
    button.setAttribute('aria-label', project.name + ', ' + ranks[id] + ' of ' + project.steps.length +
      ' built' + (breakfast === undefined ? (active === id ? ', active' : '') : dishes[breakfast].rooms.some(key => key === id) ? ', half bonus' : ''))
    button.innerHTML = icon(id)
    const pips = node('span', 'lh-pips')
    pips.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < project.steps.length; i++) pips.append(node('i', i < ranks[id] ? 'lh-full' : ''))
    button.append(project.name, pips)
    button.onclick = () => select(id)
    tabs.append(button)
  }

  const detail = node('div', 'lh-detail')
  const step = next ? 'Step ' + (rank + 1) + ' of ' + plan.steps.length : 'Complete'
  const title = node('div', 'lh-title')
  title.append(node('h3', '', next?.title ?? plan.name), node('span', '', step))
  const bonus = !next ? homeBenefit(room, rank) :
    (rank ? homeBenefit(room, rank) + ' → ' : '') + homeBenefit(room, rank + 1)
  detail.append(title, node('p', 'lh-benefit', bonus))
  if (next) {
    const price = node('div', 'lh-price')
    for (const [id, need] of next.cost) {
      const have = state.resources[id]
      const name = id === 'goldOre' ? 'Gold ore' : id[0].toUpperCase() + id.slice(1)
      const pill = node('div', have < need ? 'lh-short' : '')
      pill.innerHTML = lootIcon(id)
      pill.append(node('span', '', name + ' ×' + need),
        node('small', '', (have > 9999 ? '9999+' : have) + ' held'))
      price.append(pill)
    }
    detail.append(price)
    const label = 'Build for ' + next.nights + (next.nights === 1 ? ' evening' : ' evenings')
    const build = action('home-build-' + room, label, () => {
      const ok = game.furnish({ kind: 'build', room, rank, active, breakfast })
      if (ok) {
        panel.selected = panel.built = room
        panel.archive = false
      }
      return ok
    }, !next.ready)
    build.setAttribute('aria-label', label + ' · ' + next.title)
    build.classList.add('lh-build')
    const hint = next.gate ? gateText(next.gate) :
      nights < next.nights ? 'Earn an evening in the campaign. Losses count and short trips add up.' :
      !next.ready ? 'Gather the missing supplies in camp or out in the field.' : ''
    if (hint) detail.append(node('p', 'lh-hint', hint))
    if (!next.gate && nights < next.nights) detail.append(node('p', 'lh-meter', returnHint(state.workshop)))
    if (next.ready && state.workshop.packed.length) {
      const { packed } = state.workshop
      const stock = { ...state.resources }
      for (const [id, n] of next.cost) stock[id] -= n
      const after = affordable(packed, stock)
      const lost = affordable(packed, state.resources).filter(id => !after.includes(id)).map(id => PROVISIONS[id].title)
      if (lost.length) detail.append(node('p', 'lh-hint', 'Also uses supplies packed for ' + lost.join(' and ') + '.'))
    }
    detail.append(build)
  }
  const pack = node('div', 'lh-pack')
  if (active) {
    if (breakfast !== undefined) pack.classList.add('lh-two')
    const chosen = node('div', '')
    chosen.append(node('small', '', breakfast === undefined ? 'Active on expeditions' : 'Shared breakfast'), node('strong', '', activeHome(home)))
    if (!ranks.oven || count === ranks.oven) {
      chosen.append(node('span', 'lh-table-tip', !ranks.oven
        ? 'Build the Oven for breakfast recipes.'
        : 'Furnish a second room to share two bonuses over breakfast.'))
    }
    pack.append(chosen)
  } else {
    pack.append(node('span', '', 'Your first room sets a bonus. Switch for free. Build the Oven and one other room for breakfast.'))
  }
  if (rank && (active !== room || breakfast !== undefined)) {
    const choose = action('home-use-' + room, 'Use ' + plan.name, () => game.furnish({ kind: 'use', room, rank, active, breakfast }))
    choose.setAttribute('aria-label', 'Use ' + plan.name + ' · ' + homeBenefit(room, rank) + ' · Free')
    choose.classList.add('hideout-secondary')
    pack.append(choose)
  }
  work.append(shelf, detail, pack)
  view.append(illustration, tabs, work)
  const guests = cabinGuests(game, action, room, () => { panel.inside = true; panel.selected = room })
  if (guests) view.append(guests)
  const nightPages = nightBook(game.state.homestead, room)
  if (nightPages) view.append(nightPages)
  if (owned) view.append(caseButton(view, panel, look, owned, packed, packed !== undefined && taught(state.campaign, packed)))
  invite(home,view,panel,look,shelf)
  if (earned.length) view.append(swatchBook(view, panel, look, home.pattern ?? earned[0], earned))
  if (plates.length) view.append(openWall(book, plates, panel, look, view))
  if (rank) {
    const journal = node('aside', 'lh-journal')
    const heading = node('div', 'lh-title')
    const author = node('span', 'lh-author')
    author.innerHTML = icon('note')
    author.append('Liv’s notebook')
    heading.append(author)
    if (rank > 1 || count === total) {
      const archive = node('button', 'lh-read', panel.archive ? 'Close notes' : 'All notes · ' + plan.name)
      archive.type = 'button'
      archive.dataset.campAction = 'home-notes'
      archive.setAttribute('aria-expanded', String(!!panel.archive))
      archive.onclick = () => {
        panel.archive = !panel.archive
        panel.selected = room
        look()
      }
      heading.append(archive)
    }
    journal.append(heading)
    if (count === total) journal.append(node('p', 'lh-ending', lastPage))
    for (let i = rank - 1; i >= 0; i--) {
      if (!panel.archive && i < rank - 1) break
      if (panel.archive) journal.append(node('b', '', plan.steps[i].title))
      journal.append(node('p', '', notes[room][i]))
    }
    view.append(journal)
  }
  if (next && nights >= next.nights && home.nights < homeCapacity) {
    view.append(node('p', 'lh-earn', 'Earn an evening for a map objective or enough active time in the campaign, even on a loss.'))
  }
  return view
}
