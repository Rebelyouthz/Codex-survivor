import './challengeView.css'
import { CHALLENGES, ITEMS, type Progression, type ProgressionState } from './progression.ts'
import { shelves, marketOffers, ranks, sold, type Goal, type Prize } from './challenges.ts'
import { medallion, readyGoals } from './medallions.ts'
import { trialArm, isTrialManual, isTrialTerrain } from './trialArms.ts'
import { traits, partModel, type ModelId } from './makers.ts'
import { gearGuide } from './outfit.ts'
import { isWear } from './sets.ts'
import { GEAR } from './equipment.ts'
import { lootIcon } from './rewards.ts'

const units = { coins:'coins', tokens:'tokens', parts:'precision parts', weave:'weave',
  alloy:'alloy', couplings:'couplings', essence:'essence' }
function gift(prize: Prize) {
  if (prize.kind === 'arm') {
    const card = trialArm(prize.id)!
    const category = isTrialManual(card.id) ? 'Manual' : isTrialTerrain(card.id) ? 'Environment' : 'Auto'
    return { label: card.title, tag: card.rarity + ' · ' + category, text: card.description + (isTrialManual(card.id)
        ? ' Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.' : ''), key: card.id }
  }
  if (prize.kind === 'item') {
    const id = prize.id
    const slot = partModel(id)?.slot ?? ITEMS[id].slot
    return {label: ITEMS[id].label, tag: prize.rarity + ' · ' + slot,
      text: isWear(id) ? gearGuide(id, prize.rarity) : traits(id as ModelId, GEAR.edge), key:id}
  }
  const label = units[prize.kind]
  return { label: prize.amount + ' ' + (prize.amount === 1 ? label.replace(/s$/,'') : label),
    tag: 'Camp supply', key: prize.kind, text:'' }
}
const owned = (s: ProgressionState,g: Goal) => s.ledger.claimed.includes(g.id)
const ratio = (s: ProgressionState,g: Goal) => Math.min(1,g.read(s)/g.target)

export function openBoard(p: Progression, market: boolean, ding: () => void, done: () => void) {
  if (document.querySelector('dialog.quest-wall')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'quest-wall'
  dialog.setAttribute('aria-labelledby','quest-wall-title')
  let shelf = readyGoals(p.state).length ? shelves.length : 0
  let selected = ''
  let rows = false
  let message = ''
  let collected = false
  const shown = (s: ProgressionState) =>
    shelf === shelves.length ? readyGoals(s) : CHALLENGES.filter(g=>g.sheet===shelf)
  function tile(s: ProgressionState, g: Goal) {
    const done = owned(s,g)
    const ready = !done && ratio(s,g) === 1
    const state = done ? 'earned' : ready ? 'ready' : 'open'
    const progress = done ? 'Earned' : ready ? 'Claim' : Math.min(g.read(s),g.target) + ' / ' + g.target
    return `<button data-goal="${g.id}" aria-label="${g.title} · ${progress}" data-rank="${state}"
      aria-pressed="${selected === g.id}" style="--pct:${ratio(s,g)*100}%">
      ${medallion(g)}<span class="quest-row"><b>${g.title}</b><small>${g.task}</small>
      <em>${progress} · ${gift(g.prize).label}</em></span></button>`
  }
  function detail(s: ProgressionState, g: Goal) {
    const earned = owned(s,g)
    const count = earned ? g.target : Math.min(g.target,g.read(s))
    const ready = count >= g.target
    const prize = gift(g.prize)
    const featured = s.ledger.featured === g.id
    return `<article class="quest-record ${collected?'new-seal':''}">
      <div class="quest-heading">${medallion(g)}<div>
      <small>${earned ? 'Medal earned' : ready ? 'Complete' : shelves[g.sheet]} &nbsp;·&nbsp; ${count} / ${g.target}</small>
      <h3>${g.title}</h3></div></div>
      <p>${g.task}</p>
      <div class="quest-line"><i style="width:${100*count/g.target}%"></i></div>
      <div class="quest-gift"><span>${lootIcon(prize.key)}</span><div><small>${prize.tag}</small><b>${prize.label}</b></div></div>
      ${prize.text ? '<p class="quest-description">'+prize.text+'</p>' : ''}
      ${earned ? `<button data-board="feature" ${featured?'disabled':''}>${featured?'On your profile':'Show on profile'}</button>`
        : ready ? '<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>'
        : `<small>${g.sheet === 0 ? 'Story hunts count when you return to camp.' :
          g.prize.kind === 'arm' ? 'Claim to add this card to future level-ups.' : 'Complete this goal to claim the prize.'}</small>`}
    </article>`
  }
  function shop(s: ProgressionState) {
    const level = s.ledger.market
    const built = p.buildInfo('shop').completed
    const rank = ranks[level]
    const offers = built ? marketOffers(s) : []
    const label = (n: number, target: number, name: string) =>
      `<span class="${n>=target?'met':''}">${Math.min(n,target)} / ${target} ${name}</span>`
    return `<section class="quest-bazaar"><div class="quest-permit">
      <small>Trading Post · Rank ${level} / 3</small>
      <h3>${rank ? rank.title : 'The vault'}</h3>
      <p>${level === 0 ? 'Open the night counter for rare weapon parts and supplies.' :
        level === 1 ? 'The next rank adds epic parts and couplings.' :
        level === 2 ? 'The final rank adds legendary Nightglass gear.' : 'All four stalls are open.'}</p>
      ${rank ? `<div class="quest-requirements">
        <span class="${built?'met':''}">${built?'Trading Post built':'Build the Trading Post'}</span>
        ${label(s.ledger.claimed.length,rank.medals,'medals')}
        ${rank.victories ? label(s.stats.victories,rank.victories,'wins') : ''}</div>
        <button data-upgrade="${level+1}" class="quest-claim"
          ${!built || s.coins<rank.cost || s.ledger.claimed.length<rank.medals || s.stats.victories<rank.victories ? 'disabled':''}>
          ${level?'Upgrade':'Unlock'} · ${rank.cost} coins</button>` : ''}
      </div>${offers.length ? '<p>One per stall. Stock changes with the next supply shipment.</p>' : ''}
      <div class="quest-stalls">${offers.map(o=>{
        const item = gift(o.prize), bought = sold(s,o.id)
        return `<article><div class="quest-gift"><span>${lootIcon(item.key)}</span><div><small>${item.tag}</small><b>${item.label}</b></div></div>
          <p>${item.text}</p><button data-buy="${o.id}" data-cycle="${s.workshop.sorties}"
            ${bought||s.coins<o.price?'disabled':''}>${bought?'Sold':'Buy · '+o.price+' coins'}</button></article>`
      }).join('')}</div></section>`
  }
  function render(reset = false, focus = '') {
    const s = p.state, ready = readyGoals(s)
    if (shelf === shelves.length && !ready.length) shelf = CHALLENGES.find(g=>g.id===selected)?.sheet ?? 0
    const goals = shown(s)
    const g = goals.find(x=>x.id===selected) ?? goals.find(x=>ready.includes(x)) ??
      goals.filter(x=>!owned(s,x)).sort((a,b)=>ratio(s,b)-ratio(s,a))[0] ?? goals[0]
    selected = g.id
    const scroll = reset ? 0 : dialog.querySelector('.quest-grid,.quest-bazaar')?.scrollTop ?? 0
    dialog.innerHTML = `<header>
      <div><small>${market?s.coins+' coins':s.ledger.claimed.length+' / '+CHALLENGES.length+' medals'}</small>
      <h2 id="quest-wall-title">${market?'Black Market':'Challenge Board'}</h2></div>
      <button data-board="switch">${market?'Challenges':'Black Market'}</button>
      <button data-board="close" aria-label="Close">×</button></header>
      ${market ? shop(s) : `<nav aria-label="Challenge categories">
        ${[...shelves, 'Ready '+ready.length].map((name,i)=>`<button data-shelf="${i}" aria-pressed="${i===shelf}"
          ${i===shelves.length&&!ready.length?'disabled':''}>${name}</button>`).join('')}
        <button data-board="layout" aria-label="Show ${rows?'medals':'list'}">${rows?'▦':'☰'}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-grid ${rows?'quest-rows':''}">${goals.map(x=>tile(s,x)).join('')}</div>
        ${detail(s,g)}</section>`}
      <div class="quest-status" role="status">${message}</div>`
    dialog.querySelector('.quest-grid,.quest-bazaar')!.scrollTop = scroll
    const target = focus ? dialog.querySelector<HTMLButtonElement>(focus) : undefined
    ;(target && !target.disabled ? target : dialog.querySelector<HTMLButtonElement>('[data-board="close"]'))?.focus({preventScroll:true})
    if (reset) dialog.querySelector('[data-goal][aria-pressed=true]')?.scrollIntoView({block:'nearest'})
    collected = false
  }
  dialog.onkeydown = e => e.stopPropagation()
  dialog.onclick = event => {
    event.stopPropagation()
    const b = (event.target as Element).closest('button')
    if (!b || b.disabled) return
    const d = b.dataset
    message = ''
    if (d.board === 'close') return dialog.close()
    if (d.board === 'switch') { market = !market; render(true,'[data-board=switch]'); return }
    if (d.board === 'layout') { rows = !rows; render(true,'[data-board=layout]'); return }
    if (d.shelf !== undefined) { shelf = Number(d.shelf); selected=''; render(true,'[data-shelf][aria-pressed=true]'); return }
    if (d.goal) { selected = d.goal; render(false,'[data-goal][aria-pressed=true]'); return }
    try {
      if (d.board === 'collect') {
        const g = CHALLENGES.find(x=>x.id===selected)!
        if (p.claimChallenge(selected)) {
          message = 'Received · '+gift(g.prize).label
          collected = true
          shelf = g.sheet
        }
      } else if (d.board === 'feature' && p.featureChallenge(selected)) message = 'Profile medal changed'
      else if (d.upgrade && p.openMarket(Number(d.upgrade))) message = 'Market rank '+p.state.ledger.market+' opened'
      else if (d.buy) {
        const offer = marketOffers(p.state).find(o=>o.id===d.buy)
        if (offer && p.buyMarket(d.buy,Number(d.cycle))) message = 'Purchased · '+gift(offer.prize).label
      }
      if (message) ding()
      else message = 'That offer is no longer available.'
    } catch { message = 'Could not save. Check device storage and try again.' }
    render(collected, '[data-goal][aria-pressed=true]')
  }
  dialog.onclose = () => { dialog.remove(); done() }
  document.body.append(dialog)
  render()
  dialog.showModal()
}
