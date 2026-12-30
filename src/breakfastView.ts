import { dishes, madePlate, offered, plateCount, tableStamp } from './breakfast.ts'
import { homeBenefit, homePlans, type Homestead } from './homestead.ts'
import { housePlate } from './housePlate.ts'
import type { HomePanel } from './homesteadView.ts'
import type { Progression } from './progression.ts'

type Action = (key:string, label:string, fn:()=>boolean) => HTMLButtonElement
const labels = ['Mint soup', 'Toast', 'Rolls', 'Oats', 'Tart', 'Coffee']
const letters = [
  'I made two thumbprints under the rim. You taught me that trick. The clay shrank in the kiln and now my hand fits yours.',
  'You used to cut my toast into little doors. I remember the day you passed me the knife and asked for a window.',
  'I can still see the light on the headland from my room. If I leave my curtains open a finger’s width, it sweeps across the lighthouse on your plate.',
  'I was saving the first berry of the year for you. Then it grew mould. I ate the next one straight off the plant. You would have liked that.',
  'There were no candles left on my nineteenth birthday. I put a star on the tart and took it outside to blow on it. It snowed.',
  'I never told you who drank your coffee the morning you left. It was me. It was awful. I spent years learning to make it exactly that way.',
]
const newPage = 'You keep asking what happened during those years. Start with Tuesday. I have all morning.'
const plain = '<svg aria-hidden="true" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#355354" stroke="#ae9668" stroke-width="2"/><circle cx="28" cy="28" r="19.5" fill="#152e34" stroke="#d6b176"/><path d="M17 37Q27 31 37 15Q35 34 17 37Z" stroke="#fff1cd" fill="#79ac94"/><path d="M17 17H23M20 14V20M34 38H40M37 35V41" stroke="#fdd192" stroke-width="2"/></svg>'

// Small ingredient silhouettes help identify recipes before the porcelain is painted.
const marks = [
  '<path fill="#8ad996" d="M25 42Q22 18 42 13Q45 34 25 42Z"/><path fill="#def5a9" d="M25 42Q8 38 12 23Q27 22 25 42"/><path d="M24 45L37 21M25 43L17 30" stroke="#15493a" stroke-width="2"/>',
  '<path fill="#ffa744" stroke="#fdd592" stroke-width="2" d="M15 42V28Q6 21 15 15Q29 8 41 16Q49 21 41 28V42Z"/><path fill="#ffeac1" d="M19 38V25Q11 19 24 17Q45 15 37 25V38Z"/><path fill="#e58e1a" d="M23 33Q17 29 28 20Q40 31 33 34Q28 38 23 33Z"/>',
  '<path fill="#da8346" d="M10 31Q13 14 29 16T46 33Q45 44 26 42Q11 41 10 31Z"/><path fill="#ffd37e" d="M11 30Q17 10 33 16T45 34Q22 41 11 30Z"/><path fill="#b05a32" d="M17 28Q19 18 26 17L22 27ZM27 29Q27 20 34 18L32 28Z"/>',
  '<path fill="#f4624f" d="M28 20Q6 13 14 30T29 45Q39 39 42 26Q43 13 28 20"/><path fill="#a2e584" d="M29 15Q33 10 41 10L36 18L43 22L30 21L27 27L23 20L13 19L22 16L18 10Z"/><path stroke="#fff299" stroke-width="3" d="M21 25V29M35 25V29M27 33V37"/>',
  '<path fill="#f74d47" d="M28 20C10 10 7 28 18 41Q22 47 28 43Q38 49 43 32Q49 11 28 20Z"/><path fill="#a8d75c" d="M30 17Q29 6 42 10Q41 18 30 17"/><path stroke="#ffe0a2" stroke-width="3" fill="none" d="M29 24Q30 19 24 11M20 24Q16 25 18 31"/>',
  '<path fill="#c3854d" stroke="#ffc37c" stroke-width="2" d="M16 40C4 27 30 1 41 16C53 31 26 54 16 40Z"/><path fill="none" stroke="#4b2940" stroke-width="4" d="M15 40Q30 39 28 27T41 16"/>',
]
const ingredient = (i: number) => '<svg aria-hidden="true" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#14373c" stroke="#a27e52" stroke-width="2"/>' + marks[i] + '</svg>'

const el = <K extends keyof HTMLElementTagNameMap>(tag:K, cls:string, text='') => {
  const part = document.createElement(tag)
  part.className = cls
  if (text) part.textContent = text
  return part
}
const roomTitle = (i:number) => dishes[i].rooms.map(key => homePlans[key].name).join(' + ')

export function invite(home: Homestead, view: HTMLElement, panel: HomePanel, look: () => void) {
  const list = offered(home)
  if (!list.length || !home.active) return
  if (!art) void scenery().catch(() => undefined)
  const n = plateCount(home)
  const open = el('button','lh-lid lh-meal')
  open.type = 'button'
  open.dataset.campAction = 'table-open'
  const first = list.find(i => madePlate(home,i))
  open.innerHTML = first === undefined ? plain : housePlate(first)
  const title = el('span','')
  title.append(el('b','', 'A place for two'), el('small','', n + '/6 plates · Share two room bonuses'))
  open.append(title,el('i','','›'))
  open.onclick = () => {
    const parent = view.parentElement
    panel.patternTop = parent?.scrollTop
    panel.dish = home.table?.choice ?? list.find(i => !madePlate(home,i)) ?? list[0]
    const focused = document.activeElement === open
    look()
    if (parent) parent.scrollTop = 0
    if (focused) parent?.querySelector<HTMLElement>('.lh-courses [aria-pressed=true]')?.focus({preventScroll:true})
  }
  view.append(open)
}

let art: typeof import('./tableArt.ts').tableSetting | undefined
async function scenery() {
  return art ??= (await import('./breakfastSpread.ts')).tableSetting
}
const paint = async (target: HTMLElement, i: number, earned: boolean) => {
  try {
    const draw = art ?? await scenery()
    if (target.isConnected || target.parentElement) target.innerHTML = draw(i,earned)
  } catch {
    // The recipe, actions and letter stay available if the scene could not load.
    target.hidden = true
  }
}

export function sitDown(game: Progression, panel: HomePanel, look: () => void,
    action: Action, view: HTMLElement, i: number) {
  const home = game.state.homestead
  const meal = dishes[i], list = offered(home), active = home.table?.choice
  const shared = active === i, done = madePlate(home,i), count = plateCount(home)
  view.classList.add('lh-breakfast')
  view.setAttribute('aria-label','A place for two')
  const head = el('div','lh-place')
  const back = el('button','lh-read','‹ Home')
  back.type = 'button'
  back.dataset.campAction = 'table-back'
  back.onclick = () => {
    const parent = view.parentElement
    const focused = document.activeElement === back
    panel.dish = undefined
    look()
    if (parent) parent.scrollTop = panel.patternTop ?? 0
    if (focused) parent?.querySelector<HTMLElement>('.lh-meal')?.focus({preventScroll:true})
  }
  head.append(back, el('h3','','A place for two'), el('small','',count+'/6 plates'))
  const picture = el('div','lh-table-art')
  picture.setAttribute('aria-hidden','true')
  const options = el('div','lh-courses')
  options.setAttribute('role','group')
  options.setAttribute('aria-label','Choose a dish to preview')
  for (const id of list) {
    const button = el('button',active === id ? 'lh-served' : '')
    button.type = 'button'
    button.dataset.campAction = 'dish-'+id
    const painted = madePlate(home,id)
    button.innerHTML = painted ? housePlate(id) : ingredient(id)
    button.append(labels[id])
    button.setAttribute('aria-label',dishes[id].name+', '+roomTitle(id)+(painted?', painted':'')+(active===id?', serving':''))
    button.setAttribute('aria-pressed',String(i===id))
    button.onclick = () => {
      if (i === id) return
      const focused = document.activeElement === button
      const parent = view.parentElement
      panel.dish = id
      look()
      if (focused) parent?.querySelector<HTMLElement>('.lh-courses [aria-pressed=true]')?.focus({preventScroll:true})
     }
    options.append(button)
  }
  const main = el('div','lh-sharing')
  const summary = el('div','lh-dish-summary')
  summary.setAttribute('aria-live','polite')
  const listItems = el('div','lh-halves')
  for (const id of meal.rooms) {
    const stat = el('span','')
    stat.append(homePlans[id].name+' ',el('strong','',homeBenefit(id,home.ranks[id]/2)))
    listItems.append(stat)
  }
  const expected = tableStamp(home)
  const choice = shared ? undefined : i
  const serve = action('table-'+(shared?'put-away':'serve')+'-'+i, shared ? 'Put away' : 'Serve', () => {
    const changed = game.serve({ choice, expected })
    if (changed) queueMicrotask(() => {
      const current = document.querySelector<HTMLElement>('.lh-dish-summary button')
      if (current && !current.closest('[hidden]')) current.focus({preventScroll:true})
    })
    return changed
  })
  if (shared) serve.classList.add('hideout-secondary')
  summary.append(el('h3','',meal.name), serve, listItems)
  const slot = el('p','lh-half-note')
  slot.append(shared ? 'Serving · Each room gives half its bonus.' : 'Half of each bonus. Replaces '+(active===undefined?
    homePlans[home.active!].name : dishes[active].name)+'.')
  if (shared) slot.append(' Put away to use '+ homePlans[home.active!].name+'.')
  const chase = el('div','lh-plate-goal')
  const mark = home.table?.marks[i] ?? 0
  if (done) {
    const platemark = el('span','lh-plate-preview')
    platemark.innerHTML = housePlate(i)
    chase.append(platemark,el('strong','',meal.design+' plate · Sera’s note'), el('p','',letters[i]))
    if (count === dishes.length) chase.append(el('p','lh-last-letter',newPage))
  } else {
    chase.append(el('strong','',meal.design+' plate'),el('b','',mark+' / '+meal.total))
    const line = el('progress','')
    line.max = meal.total
    line.value = mark
    line.setAttribute('aria-label',meal.goal)
    chase.append(line,el('p','',meal.goal+' with this dish. Workshop returns count. '+
      (i===1 ? 'Best chain counts.' : 'Losses count too.')))
  }
  main.append(summary,slot,chase)
  if (list.length < dishes.length) main.append(el('small','lh-new-dish','Furnish another room to add recipes.'))
  view.append(head,picture,options,main)
  void paint(picture,i,done)
  return view
}
