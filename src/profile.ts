import { displayedMedal, medallion } from './medallions.ts'
import { heroNames } from './campaign.ts'
import { change, heroSheet, type Reading, type ReadingGroup } from './heroKit.ts'
import { livRoutes, type LivRoute } from './livDesk.ts'
import { levelGifts, totalXp, type LevelGift } from './levelPath.ts'
import { isComplete, type Progression, type ProgressionState } from './progression.ts'
import { xpGauge } from './recall.ts'
import { escapeText } from './regalia.ts'
import { lootIcon } from './rewards.ts'

const number = new Intl.NumberFormat('en-US')
const plural = (count: number, word: string) => count + ' ' + word + (count === 1 ? '' : 's')

/** The plaque in the camp's upper left corner. Written only when something on it changed. */
export function paintBanner(banner: HTMLElement, state: ProgressionState) {
  const who = state.campaign.hero
  const hero = state.hero
  const medal = displayedMedal(state)
  const gauge = xpGauge(hero.xp, hero.level)
  const points = isComplete(state, 'home') ? hero.attributePoints + hero.skillPoints : 0
  const key = [gauge.level, gauge.gained, points, who, medal?.id].join()
  if (banner.dataset.key === key) return
  banner.dataset.key = key
  banner.setAttribute(
    'aria-label',
    `${heroNames[who]}, level ${gauge.level}. Show upgrades and total stats${points ? '. ' + plural(points, 'point') + ' to spend' : ''}`,
  )
  banner.innerHTML = `<span class="banner-plate"></span>
    <span class="banner-seal">${medal ? medallion(medal) : '<span class="talker chronicle-face '+who+'"></span>'}</span>
    <span class="banner-copy"><b>${heroNames[who]}</b><i>Level ${gauge.level}</i><span class="banner-track"><i style="transform:scaleX(${gauge.fill})"></i></span></span>
    ${points ? `<em class="banner-points">${points}</em>` : ''}`
}

function statRow(row: Reading, i: number) {
  const turn = change(row)
  const share = row.from ? Math.round(Math.abs(row.to / row.from - 1) * 100) : 0
  const sign = row.to > row.from ? '+' : '−'
  const tag = !turn ? '' : row.from && share ? sign + share + '%' : sign + row.text(Math.abs(row.to - row.from))
  return `<li data-turn="${turn}" style="--i:${i}">
    ${lootIcon(row.icon)}<span class="stat-name">${escapeText(row.label)}</span>
    <span class="stat-from"><span class="sr-only">originally </span>${row.text(row.from)}</span>
    <svg class="stat-arrow" viewBox="0 0 28 14" aria-hidden="true"><path d="M1 7h21M16 1.5 22.5 7 16 12.5"/></svg>
    <span class="stat-to"><span class="sr-only">now </span>${row.text(row.to)}</span>
    <small>${tag}</small>
  </li>`
}

function giftList(gifts: LevelGift[]) {
  return gifts
    .map(
      (gift) =>
        `<span class="path-gift${gift.unlock ? ' fresh' : ''}">${lootIcon(gift.icon)}<span><b>${escapeText(gift.label.replace(' Point', ''))}</b>${gift.unlock ? `<small>${escapeText(gift.detail)}</small>` : ''}</span></span>`,
    )
    .join('')
}

const tick =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="currentColor" stroke-width="3.6"/></svg>'

function pathRow(level: number, profile: ProgressionState) {
  const hero = profile.hero
  const gauge = xpGauge(hero.xp, hero.level)
  const state = level <= gauge.level ? 'done' : level === gauge.level + 1 ? 'next' : 'ahead'
  const gifts = levelGifts(level, profile)
  return `<li data-state="${state}"${state === 'next' ? ' aria-current="step"' : ''}>
    <span class="path-seat"><b>${level}</b></span>
    <div class="path-card">
      ${gifts.length ? giftList(gifts) : '<span class="path-gift"><span><b>Liv wakes in the capsule</b></span></span>'}
      ${
        state === 'next'
          ? `<div class="path-meter"><span class="path-track"><i style="transform:scaleX(${gauge.fill})"></i></span><span>In progress · ${number.format(gauge.gained)} / ${number.format(gauge.need)} XP</span></div>`
          : ''
      }
      <span class="path-mark">${state === 'done' ? tick + '<span class="sr-only">Reached</span>' : state === 'ahead' ? number.format(totalXp(level)) + ' XP' : ''}</span>
    </div>
  </li>`
}

/** These are the current combat numbers, not another estimate built out
 * of the visible item cards. Luck shows the chance of a better XP rune. */
function upgradePanel(routes: LivRoute[], groups: ReadingGroup[]) {
  const rows = groups.flatMap(group => group.rows)
  const stats = [['heart', 'Health'], ['strength', 'Damage'], ['tempo', 'Rate'], ['luck', 'Luck']]
    .map(([key, title]) => {
      const row = rows.find(row => row.icon === key)!
      return `<div><dt>${lootIcon(key)}${title}</dt><dd>${row.text(row.to)}</dd></div>`
    }).join('')
  return `<div class="liv-upgrades">
    <dl class="liv-vitals">${stats}</dl>
    <p>Luck shows the chance of a better XP rune.</p>
    <div class="liv-paths">${routes.map(route => `
      <button type="button" class="liv-path" data-upgrade="${route.id}"${route.ready ? ' data-ready' : ''}>
        <span class="liv-mark">${lootIcon(route.icon)}</span>
        <span><b>${route.title}</b><span>${escapeText(route.summary)}</span><small>${escapeText(route.hint)}</small></span>
      </button>`).join('')}
    </div>
  </div>`
}

/** Open Liv's page. `spend` leads to where points are spent, when that place is built. */
export function openProfile(progression: Progression, gunName: string, on: { done: () => void; spend?: () => void; upgrade?: (route: LivRoute) => void }) {
  const hero = progression.state.hero
  const who = progression.state.campaign.hero
  const medal = displayedMedal(progression.state)
  const gauge = xpGauge(hero.xp, hero.level)
  const points = isComplete(progression.state, 'home') ? hero.attributePoints + hero.skillPoints : 0
  const routes = on.upgrade ? livRoutes(progression.state) : []
  const groups = heroSheet(progression, gunName)
  const raised = groups.flatMap((group) => group.rows).filter((row) => change(row) > 0).length
  // Enough levels ahead to always see the next few things that open.
  const last = Math.max(14, gauge.level + 5)
  const levels = Array.from({ length: last }, (_, i) => last - i)
  let i = 0

  const dialog = document.createElement('dialog')
  dialog.className = 'profile-sheet'
  dialog.setAttribute('aria-labelledby', 'profile-name')
  dialog.innerHTML = `<section class="regal-frame profile-card">
    <header>
      <span class="medal profile-medal" aria-hidden="true"><span class="medal-heart">${medal ? medallion(medal) : '<span class="talker chronicle-face '+who+'"></span>'}</span><b class="crest-level">${gauge.level}</b></span>
      <div class="profile-who">
        <span class="kicker">${escapeText(hero.rarity)} resonance</span>
        <h2 id="profile-name"><span class="gilt">${heroNames[who]}</span> <small>Level ${gauge.level}</small></h2>
        <div class="profile-xp" role="progressbar" aria-label="Profile XP" aria-valuemin="0" aria-valuemax="${gauge.need}" aria-valuenow="${gauge.gained}"><i style="--fill:${gauge.fill}"></i><span>${number.format(gauge.gained)} / ${number.format(gauge.need)} XP</span></div>
      </div>
      <button type="button" class="icon-button profile-close" aria-label="Close">×</button>
    </header>
    <div class="profile-tabs" role="tablist" aria-label="${heroNames[who]}’s profile">
      ${routes.length ? '<button type="button" role="tab" id="tab-upgrades" aria-selected="false" tabindex="-1">Upgrades</button>' : ''}
      <button type="button" role="tab" id="tab-stats" aria-selected="true">Total stats</button>
      <button type="button" role="tab" id="tab-levels" aria-selected="false" tabindex="-1">Milestones</button>
    </div>
    <div class="profile-panels">
      ${routes.length ? `<div role="tabpanel" aria-labelledby="tab-upgrades" tabindex="0" hidden>${upgradePanel(routes, groups)}</div>` : ''}
      <div role="tabpanel" aria-labelledby="tab-stats" tabindex="0">
        <p class="stat-key"><span class="stat-from">Original</span><svg class="stat-arrow" viewBox="0 0 28 14" aria-hidden="true"><path d="M1 7h21M16 1.5 22.5 7 16 12.5"/></svg><span class="stat-to">Now</span><span>${raised ? plural(raised, 'stat') + ' raised' : 'Raised by levels, camp and gear'}</span></p>
        <div class="stat-groups">${groups
          .map(
            (group) =>
              `<section><h3>${group.title}</h3><ul>${group.rows.map((row) => statRow(row, i++)).join('')}</ul></section>`,
          )
          .join('')}</div>
      </div>
      <div role="tabpanel" aria-labelledby="tab-levels" tabindex="0" hidden>
        <ol class="level-path" reversed>${levels.map((level) => pathRow(level, progression.state)).join('')}</ol>
      </div>
    </div>
    ${
      points
        ? `<footer><span>${lootIcon('attribute')}${plural(hero.attributePoints, 'attribute point')}</span><span>${lootIcon('skill')}${plural(hero.skillPoints, 'skill point')}</span>${
            on.spend && isComplete(progression.state, 'home')
              ? `<button type="button" class="gilded profile-spend">${hero.skillPoints ? 'Go to Skill Tree' : 'Spend attributes'}</button>`
              : '<small>Points saved for the Cabin</small>'
          }</footer>`
        : ''
    }
  </section>`
  document.body.append(dialog)
  dialog.showModal()

  const tabs = [...dialog.querySelectorAll<HTMLButtonElement>('[role=tab]')]
  const panels = [...dialog.querySelectorAll<HTMLElement>('[role=tabpanel]')]
  function show(index: number) {
    tabs.forEach((tab, at) => {
      tab.setAttribute('aria-selected', String(at === index))
      tab.tabIndex = at === index ? 0 : -1
      panels[at].hidden = at !== index
    })
    // The path opens where Liv stands, with what comes next right above.
    if (tabs[index].id === 'tab-levels') panels[index].querySelector('[data-state=next]')?.scrollIntoView({ block: 'center' })
    else panels[index].scrollTop = 0
  }
  if (routes.length) show(0)
  tabs.forEach((tab, at) => {
    tab.onclick = () => show(at)
    tab.onkeydown = (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!step) return
      const to = (at + step + tabs.length) % tabs.length
      tabs[to].focus()
      show(to)
    }
  })

  function leave(after?: () => void) {
    dialog.close()
    dialog.remove()
    on.done()
    after?.()
  }
  dialog.querySelector<HTMLElement>('.profile-close')!.onclick = () => leave()
  for (const route of routes) {
    const entry = dialog.querySelector<HTMLButtonElement>(`[data-upgrade="${route.id}"]`)!
    entry.onclick = () => {
      const current = livRoutes(progression.state).find(item => item.id === route.id)
      if (current) leave(() => on.upgrade?.(current))
    }
  }
  const spend = dialog.querySelector<HTMLElement>('.profile-spend')
  if (spend) spend.onclick = () => leave(isComplete(progression.state, 'home') ? on.spend : undefined)
  // A tap beside the card closes it, like stepping away from the page.
  dialog.onclick = (event) => {
    if (event.target === dialog) leave()
  }
  dialog.oncancel = (event) => {
    event.preventDefault()
    leave()
  }
  dialog.onkeydown = (event) => event.stopPropagation()
}
