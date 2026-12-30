import { dishes, madePlate, offered, plateCount, tableStamp } from './breakfast.ts'
import { homeBenefit, homePlans, rooms, type Homestead } from './homestead.ts'
import { housePlate, ingredient } from './housePlate.ts'
import type { HomePanel } from './homesteadView.ts'
import type { Progression } from './progression.ts'
import { activityGoals } from './workshop.ts'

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

const el = <K extends keyof HTMLElementTagNameMap>(tag:K, cls:string, text='') => {
  const part = document.createElement(tag)
  part.className = cls
  if (text) part.textContent = text
  return part
}
const roomTitle = (i:number) => dishes[i].rooms.map(key => homePlans[key].name).join(' + ')

export function invite(home: Homestead, view: HTMLElement, panel: HomePanel, look: () => void, shelf: HTMLElement) {
  const list = offered(home)
  if (!list.length || !home.active) return
  if (!art) void scenery().catch(() => undefined)
  const n = plateCount(home)
  const open = el('button','lh-lid lh-meal')
  open.type = 'button'
  open.dataset.campAction = 'table-open'
  const current = home.table?.choice
  const first = current ?? list.find(i => madePlate(home,i))
  open.innerHTML = first === undefined ? plain : madePlate(home, first) ? housePlate(first) : ingredient(first)
  open.setAttribute('aria-label', 'A place for two · '+list.length+' available recipes · '+n+' of 6 plates')
  const title = el('span','')
  const sub = el('small','',n + '/6 plates')
  sub.append(el('span','',current === undefined ? ' · Share two room bonuses' : ' · '+dishes[current].name))
  title.append(el('b','', 'A place for two'),sub)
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
  shelf.append(open)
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
  const saved = home.table?.saved?.[i] ?? 0
  const mark = saved || home.table?.marks[i] || 0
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
    const rule = i === 5 ? 'Victory required.' : i === 1 ? 'Keep your best chain, even in defeat.' : 'Losses count too.'
    chase.append(line,el('p','',meal.goal+' with this dish. '+rule))
    if (i !== 5) {
      const ways = el('p','lh-cook-rule', (saved
        ? 'Saved · Keep this meal to claim it. '
        : 'Short trips count. ') + 'Finish a campaign objective or fill either meter.')
      for (const goal of activityGoals(game.state.workshop)) ways.append(el('span','',goal))
      chase.append(ways)
    }
  }
  main.append(summary,slot,chase)
  if (list.length < dishes.length) {
    const next = rooms.filter(k => !home.ranks[k])
    main.append(el('small','lh-new-dish','Add recipes by furnishing '+next.map(k => homePlans[k].name).join(' or ')+'.'))
  }
  view.append(head,picture,options,main)
  void paint(picture,i,done)
  return view
}
