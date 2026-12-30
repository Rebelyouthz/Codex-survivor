import { board, height, lanes, place, width } from './weavePlan.ts'
import { SKILLS, type Skill } from './talents.ts'

// A meridian, etched in the dark behind each branch. The teeth of each
// dial form one path; distant stars share a single stroke at each depth.
export function nightSky() {
  const traces = ['', '', '']
  for (let i=1; i<=300; i++) {
    const x = (i*173.33+Math.sin(i*17)*43+width) % width
    const y = (i*57.17+Math.sin(i*7)*97+height) % height
    traces[i%11 === 1 ? 2 : i%5 === 1 ? 1 : 0] += 'M' + Math.round(x) + ' ' + Math.round(y) + 'h.1'
  }
  const stars = traces.map((d,i)=>`<path d="${d}" stroke-width="${1+i}" opacity="${.5+i*.15}"/>`).join('')
  let ticks = ''
  for (let i=0; i<48; i++) {
    const a = i*Math.PI/24
    const tip = (r:number) => Math.round(r*Math.sin(a)) + ' ' + Math.round(-r*Math.cos(a))
    ticks += 'M'+tip(117)+'L'+tip(i%6 === 0 ? 98 : 111)
  }
  return `<g stroke="#fff0b0" stroke-linecap="round">${stars}</g>` + lanes.map(lane =>
    `<g transform="translate(${lane.x} ${height/2})" stroke="${lane.color}" stroke-width="1" opacity=".23" fill="none">
      <path d="${ticks}M0-253 115 0 0 253-115 0Z M-95 0H95 M0-225V225"/>
      <circle r="118"/><circle r="123"/><circle r="98"/>
    </g>`).join('')
}

// End the inlay just before each socket. Horizontal and cross-discipline
// joins use their own approach so no cord runs through another lesson.
const joins = board.flatMap(to => SKILLS[to.id].requires.map(key => {
  const from = place(key)
  const dx = to.x - from.x, dy = to.y - from.y, side = Math.sign(dx)
  const end = dy ? to.y - 43 : to.y
  let d: string, pin: string
  if (dy === 0) {
    d = `M${from.x+side*41} ${from.y}H${to.x-side*43}`
    pin = `translate(${to.x-side*60} ${end}) rotate(${-side*90})`
  } else if (from.branch !== to.branch) {
    d = `M${from.x+side*40} ${from.y}Q${to.x} ${from.y} ${to.x} ${end}`
    pin = `translate(${to.x-7} ${end-12}) rotate(-39)`
  } else if (!dx) {
    d = `M${to.x} ${from.y+39}V${end}`
    pin = `translate(${to.x} ${end-9})`
  } else {
    d = `M${from.x+side*22} ${from.y+31}C${from.x+dx*.7} ${from.y+55} ${to.x} ${end-40} ${to.x} ${end}`
    pin = `translate(${to.x-side*2} ${end-14}) rotate(${-side*14})`
  }
  return { from:key, to:to.id, detail:`<g style="--ore:${to.color}"><path d="${d}"/><path d="M0-6 4 0 0 6-4 0Z" transform="${pin}"/></g>` }
}))
export function roads() { return joins.map(j=>j.detail).join('') }
export function lightRoads(links: Element, known: (key: Skill) => boolean, route: readonly Skill[], selected: Skill) {
  joins.forEach(({from,to},i) => {
    const state = known(to) ? 'laid' : route.includes(to) && (route.includes(from) || known(from))
      ? 'trail' : from === selected ? 'toward' : known(from) ? 'fed' : ''
    const node = links.children[i]
    if (node.getAttribute('class') !== state) node.setAttribute('class',state)
  })
}
