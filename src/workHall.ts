import type { Pet } from './progression.ts'

/** A room is one continuous painting. The tools above the names are part
 * of the actual tab buttons. No copies of the purchase or unlock controls. */
const rooms = {
  hearth: ['journal', 'build', 'coffer'],
  forge: ['forge', 'improve', 'station', 'mastery'],
  shop: ['market', 'supply', 'surgery'],
  stash: ['arsenal', 'outfits', 'guns', 'mods'],
  hatchery: ['pets', 'station'],
  ripperdoc: ['character', 'station'],
  questboard: ['vault', 'circuits'],
  observatory: ['etch', 'spells'],
} as const

export function roomFits(site: string, tabs: string[]): site is keyof typeof rooms {
  if (!Object.hasOwn(rooms, site)) return false
  const desks = rooms[site as keyof typeof rooms]
  return desks.length === tabs.length && desks.every((id, i) => tabs[i] === id)
}

// Guests move out of the pen and into the Cabin list. Only current
// occupants belong in the baskets; patrol and expedition pets stay away.
export function penScene(pets: readonly Pick<Pet, 'stage' | 'assignment' | 'species' | 'campMode'>[]) {
  const rest = pets.find(p => p.assignment === 'home' && !p.campMode && p.stage !== 'egg')?.species
  const shell = pets.find(p => p.stage === 'egg' && p.assignment === 'home')?.species
  return { rest, shell }
}

async function landscape(site: keyof typeof rooms, pen?: ReturnType<typeof penScene>) {
  const token = 'house-' + site
  switch (site) {
    case 'hearth': return (await import('./roomWork.ts')).hearthPaint(token)
    case 'forge': return (await import('./roomWork.ts')).forgePaint(token)
    case 'shop': return (await import('./roomMarket.ts')).shopPaint(token)
    case 'stash': return (await import('./roomMarket.ts')).stashPaint(token)
    case 'questboard': return (await import('./roomSignal.ts')).questPaint(token)
    case 'observatory': return (await import('./roomSignal.ts')).observatoryPaint(token)
    case 'ripperdoc': return (await import('./roomCare.ts')).clinicPaint(token)
    case 'hatchery': return (await import('./roomCare.ts')).hatcheryPaint(token, pen?.rest, pen?.shell)
  }
}

// Follow the choices on the actual bench, including its stock and filters.
// A second tap leads to the work. The free training rig can also be struck
// here. Never forward a tap to anything that spends, sets or equips.
function hand(tab: string, page: HTMLElement) {
  function find(caption: string, selector: string, strike = false) {
    const target = page.querySelector<HTMLElement>(selector)
    if (target) return { target, caption, strike }
  }
  switch (tab) {
    case 'journal':
      return find('See reward', '[data-camp-action^="quest-"]:enabled') ??
        find('See letter', '[data-camp-action="letter"]') ??
        find('See echoes', '.training button:enabled') ??
        find('Read log', '.quest-group summary')
    case 'build': return find('Find plot', '[data-camp-action^="track-"]')
    case 'coffer': return find('See lock', '[data-camp-action="open-chest"]:enabled')
    case 'forge':
      return find('Grip Wrap', '[data-camp-action="repair-grip"], [data-camp-action="preview-grip"], [data-camp-action="guide-wrap"]') ??
        find('Pinned', '[data-camp-action^="recipe-"][aria-pressed=true]') ??
        find('See cost', '[data-camp-action^="forge-"]:enabled') ??
        find('See route', '[data-camp-action^="recipe-"]')
    case 'improve': return find('See cost', '.bench-go:enabled') ??
      find('Pick item', '[data-camp-action^="item-"]')
    case 'station': return find('Try it', '.discipline-card.active .station-trial [data-camp-action^="trial-"]:enabled', true) ??
      find('Try it', '.station-trial [data-camp-action^="trial-"]:enabled', true)
    case 'pets': return find('See care', '[data-camp-action^="care-"]:enabled') ??
      find('See orders', '[data-camp-action^="order-"]:enabled') ??
      find('See nests', '[data-camp-action^="egg-"]:enabled')
    case 'character': return find('See cost', '.clinic-action button:enabled') ??
      find('See socket', '[data-camp-action^="socket-"][aria-pressed=true]')
    case 'market': return find('See trade', '[data-camp-action^="trade-"]:enabled') ??
      find('See stock', '[data-camp-action^="buy-"]:enabled')
    case 'supply':
    case 'surgery': return find('Check price', '[data-camp-action^="order-"]:enabled')
    case 'vault': return find('See signal', '[data-camp-action="discover"]:enabled') ??
      find('See deck', '[data-camp-action="vault-draw"]:enabled') ??
      find('Challenges', '[data-camp-action="open-challenges"]')
    case 'circuits': return find('See mod', '[data-camp-action^="tune-"]:enabled')
    case 'etch': return find('See cost', '[data-camp-action^="etch-"]:enabled')
    case 'spells': return find('See lesson', '[data-camp-action^="spell-study-"]:enabled') ??
      find('See spell', '[data-camp-action^="spell-bind-"]:enabled')
    case 'mastery': return find('See path', '.ms-node[data-state="Available"]') ??
      find('See skill', '.ms-node[aria-pressed="true"]')
  }
}

const switches = new WeakMap<HTMLElement, () => boolean>()
export function useTable(button: HTMLElement) {
  return switches.get(button)?.()
}

export function workRoom(host: HTMLElement, toolbar: HTMLElement, page: HTMLElement, site: string, tabs: string[], tab: string, pets: readonly Pet[]) {
  // A new building or a different layout must still work as plain tabs.
  if (!roomFits(site, tabs)) return
  const current = toolbar.querySelector<HTMLButtonElement>('.hideout-nav [aria-pressed=true]')
  if (!current) return
  toolbar.dataset.workroom = site
  toolbar.dataset.hand = tab
  toolbar.style.setProperty('--tables', String(tabs.length))
  const pen = site === 'hatchery' ? penScene(pets) : undefined
  const look = pen ? [pen.rest,pen.shell].join('-') : ''
  const previous = host.querySelector<HTMLElement>('.hideout-toolbar[data-workroom="' + site + '"] > .inside-art')
  const old = previous?.dataset.look === look ? previous : undefined
  const art = old ?? document.createElement('span')
  toolbar.prepend(art)
  if (!old) {
    art.className = 'inside-art'
    art.setAttribute('aria-hidden', 'true')
    art.dataset.look = look
    void landscape(site, pen).then(svg => {
      if (host.contains(art)) art.innerHTML = svg
    }).catch(() => {
      if (host.contains(art)) {
        const owner = art.closest<HTMLElement>('[data-workroom]')
        if (owner) {
          delete owner.dataset.workroom
          owner.querySelector('.hideout-nav button small')?.remove()
        }
        art.remove()
      }
    })
  }
  const cue = hand(tab, page)
  if (!cue) return
  const hint = document.createElement('small')
  hint.textContent = cue.caption + ' ›'
  current.append(hint)
  switches.set(current, () => {
    // When the painting has slid out of sight, the name still returns
    // to the top of the bench exactly as the regular tabs do.
    if (!host.contains(cue.target) || host.scrollTop >= art.clientHeight ||
      !cue.target.getClientRects().length) return false
    if (cue.strike && cue.target.dataset.campAction?.startsWith('trial-')) cue.target.click()
    cue.target.focus({ preventScroll: true })
    const anchor = (cue.strike ? cue.target.closest('.station-trial') : cue.target.closest('.hideout-item')) || cue.target
    const frame = host.getBoundingClientRect()
    const top = frame.top + (getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight - art.clientHeight : 0)
    const bottom = frame.bottom
    const row = anchor.getBoundingClientRect()
    const aim = row.height < bottom - top - 8 ? row : cue.target.getBoundingClientRect()
    if (aim.bottom > bottom - 6 || aim.top < toolbar.getBoundingClientRect().bottom + 6) {
      host.scrollTop += aim.top + aim.height * .5 - (top + bottom) * .5
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      cue.target.animate([{outline:'2px solid #fff2bd',outlineOffset:'2px'}, {outline:'2px solid transparent', outlineOffset:'6px'}], {duration:980})
    return true
  })
}
