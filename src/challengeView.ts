import './challengeView.css'
import { purchaseName, starNav, starShelf, starTabs, type StarTab } from './starStore.ts'
import { starStock, stars } from './stars.ts'
import { pairMark, supplyPrize } from './honours.ts'
import { CHALLENGES, isComplete, ITEMS, type Progression, type ProgressionState } from './progression.ts'
import { shelves, marketOffers, ranks, sold, type Goal, type Prize } from './challenges.ts'
import { achievements, medallion, readyGoals, visibleGoal } from './medallions.ts'
import { trialArm, isTrialManual, isTrialTerrain } from './trialArms.ts'
import { traits, partModel, type ModelId } from './makers.ts'
import { gearGuide } from './outfit.ts'
import { isWear } from './sets.ts'
import { GEAR } from './equipment.ts'
import { lootIcon } from './rewards.ts'

function gift(prize: Prize, showHolster = false) {
  if (prize.kind === 'arm') {
    const card = trialArm(prize.id)!
    const category = isTrialManual(card.id) ? 'Manual' : isTrialTerrain(card.id) ? 'Environment' : 'Auto'
    return { label: card.title, tag: card.rarity + ' · ' + category, text: card.description + (showHolster && isTrialManual(card.id)
        ? ' Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.' : ''), key: card.id }
  }
  if (prize.kind === 'item') {
    const id = prize.id
    const slot = partModel(id)?.slot ?? ITEMS[id].slot
    return {label: ITEMS[id].label, tag: prize.rarity + ' · ' + slot,
      text: isWear(id) ? gearGuide(id, prize.rarity) : traits(id as ModelId, GEAR.edge), key:id}
  }
  return { ...supplyPrize(prize), tag: 'Camp supply', text:'' }
}
const owned = (s: ProgressionState,g: Goal) => s.ledger.claimed.includes(g.id)
const ratio = (s: ProgressionState,g: Goal) => Math.min(1,g.read(s)/g.target)

export function openBoard(p: Progression, market: boolean, ding: () => void, done: () => void,
                          initialGoal?: string, flush?: () => Promise<boolean>) {
  const available = (counter: boolean) => isComplete(p.state, counter ? 'shop' : 'questboard')
  if (!available(market)) { done(); return }
  if (document.querySelector('dialog.quest-wall')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'quest-wall'
  dialog.setAttribute('aria-labelledby','quest-wall-title')
  const readyHere = (s: ProgressionState) => readyGoals(s).filter(g => visibleGoal(s, g.id))
  const start = CHALLENGES.find(g => g.id === initialGoal && visibleGoal(p.state, g.id)) ??
    CHALLENGES.find(g => g.id === p.state.ledger.tracked && visibleGoal(p.state, g.id))
  let shelf = start?.sheet ?? (readyHere(p.state).length ? shelves.length : 0)
  let selected = start?.id ?? ''
  let tab: StarTab = 'Stalls'
  let review = ''
  let offered = p.state
  let saving = false
  let saveFailed = false
  let rows = false
  let message = ''
  let collected = false
  const shown = (s: ProgressionState) =>
    shelf === shelves.length ? readyHere(s) : CHALLENGES.filter(g=>g.sheet===shelf && visibleGoal(s,g.id))
  function tile(s: ProgressionState, g: Goal) {
    const done = owned(s,g)
    const ready = !done && ratio(s,g) === 1
    const state = done ? 'earned' : ready ? 'ready' : 'open'
    const progress = done ? 'Earned' : ready ? 'Claim' : Math.min(g.read(s),g.target) + ' / ' + g.target
    const pin = s.ledger.tracked === g.id
    return `<button data-goal="${g.id}" ${pin ? 'data-pinned' : ''} aria-label="${pin ? 'Tracked · ' : ''}${g.title} · ${progress}" data-rank="${state}"
      aria-pressed="${selected === g.id}" style="--pct:${ratio(s,g)*100}%">
      ${medallion(g)}<span class="quest-row"><b>${g.title}</b><small>${g.task}</small>
      <em>${progress} · ${gift(g.prize).label}</em></span></button>`
  }
  function detail(s: ProgressionState, g: Goal) {
    const earned = owned(s,g)
    const count = earned ? g.target : Math.min(g.target,g.read(s))
    const ready = count >= g.target
    const prize = gift(g.prize, isComplete(s, 'stash'))
    const featured = s.ledger.featured === g.id
    const pinned = s.ledger.tracked === g.id
    const pair = achievements(s).find(a => a.goals.includes(g))
    const partner = pair?.goals.find(other => other !== g)
    return `<article class="quest-record ${collected?'new-seal':''}">
      <div class="quest-copy">
      <div class="quest-heading">${medallion(g)}<div>
      <small>${earned ? 'Medal earned' : ready ? 'Complete' : shelves[g.sheet]} &nbsp;·&nbsp; ${count} / ${g.target}</small>
      <h3>${g.title}</h3></div></div>
      <p>${g.task}</p>
      <div class="quest-line"><i style="width:${100*count/g.target}%"></i></div>
      <div class="quest-gift"><span>${lootIcon(prize.key)}</span><div><small>${prize.tag} · +1 Star Gem</small><b>${prize.label}</b></div></div>
      ${prize.text ? '<p class="quest-description">'+prize.text+'</p>' : ''}
      ${pair && partner ? `<button class="quest-pair" data-badge="${pair.earned ? 'earned' : 'open'}" data-partner="${partner.id}">
        ${pairMark(pair)}<span><small>${pair.title} · ${pair.earned ? 'Badge earned' : pair.count + ' / 2'}</small>
        Pair with ${partner.title} · ${owned(s,partner) ? 'Claimed' : ratio(s,partner) === 1 ? 'Ready' : partner.read(s) + ' / ' + partner.target} ›</span></button>` : ''}
      ${!earned && !ready && g.sheet === 0 ? '<small>Story hunts count when you return to camp.</small>' : ''}
      ${!earned && ready && pinned ? '<button data-board="track" aria-pressed="true">Stop tracking</button>' : ''}
      </div>
      ${earned ? `<button data-board="feature" ${featured?'disabled':''}>${featured?'On your profile':'Show on profile'}</button>`
        : ready ? '<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>'
        : `<button data-board="track" aria-pressed="${pinned}">${pinned ? 'Stop tracking' : 'Track challenge'}</button>`}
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
        level === 1 ? 'The next rank adds epic parts and fitting kits.' :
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
    const s = p.state, ready = readyHere(s)
    offered = s
    if (shelf === shelves.length && !ready.length) shelf = CHALLENGES.find(g=>g.id===selected)?.sheet ?? 0
    const goals = shown(s)
    const g = goals.find(x=>x.id===selected) ?? goals.find(x=>ready.includes(x)) ??
      goals.filter(x=>!owned(s,x)).sort((a,b)=>ratio(s,b)-ratio(s,a))[0] ?? goals[0]
    selected = g?.id ?? ''
    const scroll = reset ? 0 : dialog.querySelector('.quest-grid,.quest-bazaar')?.scrollTop ?? 0
    dialog.innerHTML = `<header>
      <div><small>${market?s.coins+' coins · '+stars(s).balance+' gems':s.ledger.claimed.length+' / '+CHALLENGES.length+' medals'}</small>
      <h2 id="quest-wall-title">${market?'Black Market':'Challenge Board'}</h2></div>
      ${available(!market) ? `<button data-board="switch">${market?'Challenges':'Black Market'}</button>` : ''}
      <button data-board="close" aria-label="Close">×</button></header>
      ${market ? starNav(s,tab) + (tab==='Stalls' ? shop(s) : '<section class="quest-bazaar">'+starShelf(s,tab,review)+'</section>') : `<nav aria-label="Challenge categories">
        ${[...shelves, 'Ready '+ready.length].map((name,i)=>`<button data-shelf="${i}" aria-pressed="${i===shelf}"
          ${i===shelves.length&&!ready.length?'disabled':''}>${name}</button>`).join('')}
        <button data-board="layout" aria-label="Show ${rows?'medals':'list'}">${rows?'▦':'☰'}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-atlas"><div class="quest-grid ${rows?'quest-rows':''}">${goals.map(x=>tile(s,x)).join('')}</div></div>
        ${detail(s,g)}</section>`}
      <div class="quest-status" role="status">${message}</div>`
    dialog.querySelector('.quest-grid,.quest-bazaar')!.scrollTop = scroll
    const target = focus ? dialog.querySelector<HTMLButtonElement>(focus) : undefined
    ;(target && !target.disabled ? target : dialog.querySelector<HTMLButtonElement>('[data-board="close"]'))?.focus({preventScroll:true})
    if (reset) dialog.querySelector('[data-goal][aria-pressed=true]')?.scrollIntoView({block:'nearest'})
    collected = false
  }
  async function confirmed(b: HTMLButtonElement) {
    if (flush) {
      // The profile is already updated in memory. Never repeat the transaction to retry a write.
      saving = true
      b.disabled = true
      b.textContent = 'Saving…'
      let confirmed = false
      let timeout = 0
      try {
        // A suspended browser transaction cannot trap the player in a modal.
        confirmed = await Promise.race([flush(), new Promise<boolean>(resolve => {
          timeout = window.setTimeout(() => resolve(false), 6000)
        })])
      } catch { /* The storage recovery prompt owns retries. */ }
      finally { clearTimeout(timeout); saving = false }
      if (!dialog.open) return false
      if (!confirmed) {
        saveFailed = true
        b.textContent = 'Save not confirmed'
        dialog.querySelector<HTMLButtonElement>('[data-board=close]')?.focus()
        dialog.querySelector('.quest-status')!.textContent = 'Close this board to check your save.'
        return false
      }
    }
    return true
  }
  dialog.onkeydown = e => e.stopPropagation()
  dialog.oncancel = e => { if (saving) e.preventDefault() }
  dialog.onclick = async event => {
    event.stopPropagation()
    const b = (event.target as Element).closest('button')
    if (!b || b.disabled) return
    const d = b.dataset
    message = ''
    if (saving) return
    if (d.board === 'close') return dialog.close()
    if (saveFailed) return
    if (!available(market)) return dialog.close()
    if (d.board === 'switch') {
      if (!available(!market)) return
      review = ''
      market = !market
      render(true, '[data-board=switch]')
      return
    }
    if (market && d.stab) {
      const next = starTabs.find(id=>id===d.stab)
      if (!next) return
      tab = next
      review = ''
      render(true, '[data-stab][aria-pressed=true]')
      return
    }
    if (market && tab !== 'Stalls') {
      if (offered !== p.state) {
        review = ''
        message = 'Your inventory changed. Review the offer again.'
        render()
        return
      }
      if (d.star) {
        review = d.star==='cancel' ? '' : d.star
        render(false,review ? '[data-star="cancel"]' : '[data-stab][aria-pressed=true]')
        return
      }
      if (!review || d.confirm !== review) return
      const offer = starStock.find(o=>o.id===review)
      const match = /^rise-(\d+)-(Legendary|Relic)$/.exec(review)
      const piece = match && offered.inventory.items[Number(match[1])]
      review = ''
      try {
        const paid = offer ? p.buyStar(offer.id) : piece && p.raiseStar(piece.id,match![2]!)
        if (!paid) message = 'This offer has changed.'
        else if (await confirmed(b)) {
          message = offer ? purchaseName(offer)+' · '+(offer.kind==='card'?'In your card pool':'Saved in Gear')
            : 'Ascended · '+ITEMS[piece!.kind].label
          ding()
        } else return
      } catch { message = 'Could not save. Check device storage and try again.' }
      render(false,'[data-stab][aria-pressed=true]')
      return
    }
    if (market !== !!(d.buy || d.upgrade)) return
    if (!market && !visibleGoal(p.state, d.partner ?? d.goal ?? selected)) return
    if (d.partner) {
      const other = CHALLENGES.find(g => g.id === d.partner)!
      selected = other.id
      shelf = other.sheet
      render(true, '[data-goal][aria-pressed=true]')
      return
    }
    if (d.board === 'layout') { rows = !rows; render(true,'[data-board=layout]'); return }
    if (d.shelf !== undefined) { shelf = Number(d.shelf); selected=''; render(true,'[data-shelf][aria-pressed=true]'); return }
    if (d.goal) { selected = d.goal; render(false,'[data-goal][aria-pressed=true]'); return }
    try {
      if (d.board === 'track') {
        const pin = selected !== p.state.ledger.tracked
        if (p.trackChallenge(pin ? selected : '')) message = pin ? 'Tracked in the field' : 'Tracking stopped'
      } else if (d.board === 'collect') {
        const g = CHALLENGES.find(x=>x.id===selected)!
        const before = stars(p.state).balance
        if (p.claimChallenge(selected)) {
          if (!await confirmed(b)) return
          const badge = achievements(p.state).find(a => a.earned && a.goals.includes(g))
          message = gift(g.prize).label + ' · +' + (stars(p.state).balance - before) + (badge ? ' Star Gems · ' + badge.title : ' Star Gem')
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
    render(collected, d.board === 'track' ? '[data-board=track]' : '[data-goal][aria-pressed=true]')
  }
  dialog.onclose = () => {
    dialog.remove()
    if (saveFailed) document.querySelector<HTMLDialogElement>('dialog.card-archive[open]')?.close()
    done()
  }
  document.body.append(dialog)
  render()
  dialog.showModal()
  if (!market) dialog.querySelector('[data-goal][aria-pressed=true]')?.scrollIntoView({block:'nearest'})
}
