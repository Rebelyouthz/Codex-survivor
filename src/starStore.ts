import { fieldSpecs, fieldWeaponCards } from './fieldWeapons.ts'
import './cardArt.css'
import './starStore.css'
import { portraitMarkup } from './cardPortrait.ts'
import { deckCard } from './combat.ts'
import { canTradeStars, ITEMS, type ProgressionState } from './progression.ts'
import { gearGuide } from './outfit.ts'
import { lootIcon } from './rewards.ts'
import { stars, starStock, soldStar, starStep, type StarOffer } from './stars.ts'

export const starTabs = ['Stalls','Arms','Cards','Gear','Ascend'] as const
export type StarTab = (typeof starTabs)[number]

export function starNav(tab: StarTab) {
  return `<nav class="star-nav" aria-label="Market shelves">${starTabs.map(name=>
    `<button data-stab="${name}" aria-pressed="${name===tab}">${name}</button>`).join('')}</nav>`
}
// One square atlas is fetched only in Constellation. Receipts and the field
// keep their tiny inline emblems, even while the player is offline.
function jewel(id: string) {
  const pos = id === 'night-bands' ? '3% 3%' : id === 'night-drop' ? '97% 3%'
    : id === 'night-shards' ? '3% 100%' : id === 'star-gem' ? '97% 97%' : ''
  return pos
    ? `<span aria-hidden="true" class="star-jewel" style="background-image:url(art/challenges/nightglass.webp);background-position:${pos}"></span>`
    : lootIcon(id)
}
function art(o: StarOffer) {
  return o.kind==='gear' ? jewel(o.id) : portraitMarkup(o.id)
}
function describe(o: StarOffer) {
  if (o.kind==='card') {
    const card = deckCard(o.id)!
    return [card.title,'Mythical · Lv 2',card.description,'Enters your pool at rank 5 on first pick. Keeps any higher level and etching.']
  }
  if (o.kind==='arm') {
    const spec = fieldSpecs[o.id]
    const rounds = spec.pellets > 1 ? spec.pellets + ' × ' : ''
    return [ITEMS[o.id].label,'Legendary · Manual',fieldWeaponCards.find(c=>c.id===o.id)!.description,
      rounds+spec.damage+' base · '+spec.magazine+' rounds · '+spec.reload+' s reload. Includes blueprint and card.']
  }
  return [ITEMS[o.id].label,'Legendary · '+ITEMS[o.id].slot,gearGuide(o.id,'Legendary'),'Protected in Gear. Ascend this design to Mythical.']
}
export function purchaseName(o: StarOffer) { return describe(o)[0]! }
export function starShelf(s: ProgressionState, tab: StarTab, pending?: string) {
  const cash = stars(s)
  const open = canTradeStars(s)
  const wallet = `<div class="star-counter">
    ${jewel('star-gem')}
    <div><small>Constellation · ${cash.earned} earned</small><h3>${cash.balance} Star Gems</h3></div>
    <details><summary>Sources</summary><p>${cash.codex} from the Codex · 1 per family<br>${s.ledger.claimed.length} from medals · 1 per claim<br>${cash.badges * 3} from badges · 3 per pair<br>${cash.hunts} from bosses · 18 per first map, 3 on return<br>${s.constellation.spent} spent</p></details>
    </div>`
  if (!open) return wallet + '<p class="star-explain">Clear the first two maps and finish your camp preparations to open the collection.</p>'
  function action(key: string, cost: number, done: boolean, verb: string) {
    if (done) return '<span class="star-owned">In your collection</span>'
    if (pending === key) return `<div class="star-confirm"><button data-star="cancel">Back</button>
      <button data-confirm="${key}" class="star-pay">Spend ${cost} · ${cash.balance-cost} left</button></div>`
    return `<button data-star="${key}" ${cash.balance<cost ? 'disabled' : ''}>
      ${cash.balance<cost ? 'Need '+(cost-cash.balance)+' more' : verb} · ${cost} gems</button>`
  }
  if (tab==='Ascend') {
    const rows = s.inventory.items.flatMap((item,i) => {
      const offer = starStock.find(o=>o.id===item.kind)
      if (!offer || !s.constellation.orders.includes(item.kind)) return []
      const step = starStep(item.rarity)
      const equipped = Object.values(s.inventory.equipped).includes(item.id)
      return [`<article><div class="star-item"><div class="star-art">${art(offer)}</div>
        <div><small>Lv ${item.level} · Tier ${item.tier}${equipped?' · Equipped':''}</small><h3>${ITEMS[item.kind].label}</h3>
        <p>${item.rarity}${step ? ' → '+step.grade : ' · Max'}</p></div></div>
        ${step ? action('rise-'+i+'-'+item.rarity,step.cost,false,'Ascend') : ''}</article>`]
    })
    return wallet + '<p class="star-explain">Legendary → Relic · 18 gems &nbsp; / &nbsp; Relic → Mythical · 26 gems. Keep the same piece, level, sockets and mods.</p>' +
      (rows.length ? '<div class="star-grid">'+rows.join('')+'</div>' : '<p class="star-explain">Buy a Constellation design first. Its Legendary and Relic copies can ascend here.</p>')
  }
  return wallet + '<div class="star-grid">'+starStock.filter(o=>tab==='Cards' ? o.kind==='card' : tab==='Arms' ? o.kind==='arm' : o.kind==='gear').map(o=>{
    const [label,tag,details,benefit] = describe(o)
    const owned = soldStar(s,o)
    const existing = s.vault.find(c=>c.id===o.id)
    return `<article class="${o.kind==='card'?'star-violet':'star-amber'}"><div class="star-item">
      <div class="star-art">${art(o)}</div><div><small>${tag}</small><h3>${label}</h3><p>${details}</p></div></div>
      <p>${existing && !owned ? 'Upgrade your '+existing.rarity+' copy. ' : ''}${benefit}</p>
      ${action(o.id,o.cost,owned,'Review')}</article>`
  }).join('')+'</div>'
}
