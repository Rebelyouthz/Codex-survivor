import { isAction } from './fieldActions.ts'
import { formFor, tuneRank } from './forms.ts'
import { cardType, paintPortrait } from './cardPortrait.ts'
import { lootIcon } from './rewards.ts'
import { spinReels, rarityColors } from './reels.ts'
import { pathMenu } from './pathPreferences.ts'
import { formPanel } from './weaponTuning.ts'
import type { PathOption } from './refinement.ts'
import type { Allocation } from './forms.ts'
import { compareMetric } from './cardDelta.ts'
import type { GameSound } from './sound.ts'
import {
  type CardChoice,
  type CombatSim,
  WEAPON_SPECS, BONDS, petSlot,
  type WeaponId,
} from './combat.ts'
import { MAX_RANK } from './refinement.ts'
import { worth, GRADES, STRENGTH, gradeBenefits } from './deal.ts'
import { vitalGain } from './cardMetrics.ts'
import { unisons, twinPowers, completion } from './mastery.ts'
import { cardMetric, cardWords, gain } from './presentation.ts'
import { type Tuning } from './talents.ts'
import { cardSchool, fusionNames, schoolNotice } from './pathAtlas.ts'
import { echoes, isManual, schools } from './discipline.ts'

// A signed trade-off can combine a gain and a cost in one line. Comparisons
// have their own rules (for instance shorter reload times are favourable).
export function pathEffect(text: string) {
  return text.split(' · ').map(part => {
    const html = compareMetric(part)
    if (part.includes('→')) return html
    if (/^[+−-]\d/.test(part)) {
      const lower = /cooldown|reload time|damage taken/i.test(part)
      if (lower || /HP|shield|damage|area|radius|(?:move|walk|attack) ?speed|critical chance|target/i.test(part)) {
        const better = lower === /^[−-]/.test(part)
        return '<b class="' + (better ? 'better' : 'worse') + '">' + html + '</b>'
      }
    }
    return html
  }).join(' · ')
}

export const pairFor = (id: string) => unisons.find(([a, b]) => a === id || b === id)
export const oneShot = (card: CardChoice) => card.kind === 'slot' || card.id.startsWith('supply-') || card.id === 'overdrive'

/** The Forge and the original pairs are independent. One pick can complete
 * either, neither, or both, sometimes with two different partners. */
export function tabletLinks(card: CardChoice, run: CombatSim) {
  const { id, nextLevel } = card
  const rows: [string, string][] = []
  const notice = schoolNotice(run, card)
  const school = cardSchool(run, id)
  const rank = (key: string) => key === id ? nextLevel : run.cardLevels[key] ?? 0
  const part = (key: string) => fusionNames[key] + (rank(key) ? ' R' + rank(key) :
    isManual(key) && run.loadout.includes(key) ? ' (carried)' : ' (missing)')
  const pair = pairFor(id)
  const classic = completion(run.cardLevels, id, nextLevel)
  let headline = ''
  if (school) {
    const { arm, flags: learned } = school
    const { partner, name, effect, union } = schools[arm]
    const main = echoes[effect], follow = echoes[union]
    if (notice) {
      if (notice.kind === 'Synergy') headline = name + ' · +6% each with ' + fusionNames[id === arm ? partner : arm]
      else if (notice.kind === 'Weapon fusion') headline = (classic ? classic[2] + ' + ' : '') + name + ' · ' + notice.text
      else headline = main.title + ' · ' + notice.text
    }
    if (learned.evolve && (id === arm || learned.fuse))
      rows.push(['Evolution', part(arm) + ' · From R3, ' + main.title + ' triggers on hit. ' +
        main.detail + ' · ' + main.force + ' base damage · ' + main.delay + ' s cooldown.'])
    if (learned.link) {
      rows.push([name, part(arm) + ' + ' + part(partner) + '. Carry both for +6% damage each.' +
        (learned.fuse ? ' At R' + MAX_RANK + ' each, ' + main.title + ' triggers ' + follow.title +
          ' after 0.2 s. ' + follow.detail + ' · ' + follow.force + ' base damage.' : '')])
    }
  }
  if (pair) {
    rows.push([pair[2], part(pair[0]) + ' + ' + part(pair[1]) + '. Both at rank ' + MAX_RANK + ' · ' +
      pair[3].replace(' One automatic slot opens.', '') + (['lightning', 'meteor', 'aura'].includes(pair[0])
        ? ' Orb every 3.6 s · 13 m range · 2.4 m base radius.' : '')])
  }
  if (notice?.kind === 'Weapon fusion' || (classic && twinPowers.includes(classic))) {
    // Both ingredients already have ranks. Project just the final rank
    // through the real slot getter so a shared partner never pays twice.
    const next: CombatSim = Object.assign(Object.create(run), { cardLevels: { ...run.cardLevels, [id]: nextLevel } })
    const count = run.automaticCount, after = next.automaticCount
    rows.push(['Auto slots', after < count
      ? count + ' → ' + after + ' used. One slot opens.'
      : 'Already sharing a slot. No additional slot opens.'])
  }
  return { headline, rows }
}

/** A projection keeps the offer grade and existing paths constant. Nothing in the run is rolled or spent. */
export function rankTable(card: CardChoice, run: CombatSim, tuning: Tuning) {
  const rows: string[] = []
  const player = { health: run.player.health, maxHealth: run.player.maxHealth }
  let quality = run.quality[card.id] ?? 0
  for (let rank = card.nextLevel; rank <= MAX_RANK; rank++) {
    const c = { ...card, level: rank - 1, nextLevel: rank }
    if (rank !== card.nextLevel) c.worth = worth(c)
    rows.push(
      cardMetric(c, tuning, {
        quality: { [c.id]: quality },
        player,
        cardLevels: run.cardLevels,
        area: run.area,
        tabletMetric: run.tabletMetric.bind(run),
        steadyTicks: run.steadyTicks,
        training: run.training,
        pathRank: run.pathRank.bind(run),
        hasForm: run.hasForm.bind(run),
      }),
    )
    if (card.id === 'vital') {
      const gain = vitalGain(rank, c.worth === undefined ? 1 : STRENGTH[c.rarity])
      player.maxHealth += gain.capacity
      player.health = Math.min(player.maxHealth, player.health + gain.healing)
    }
    quality += c.worth ?? 0
  }
  return rows
}

export function inspectTablet(card: CardChoice, run: CombatSim, tuning: Tuning, button: HTMLButtonElement) {
  const dialog = document.createElement('dialog')
  dialog.className = 'refine tablet-info'
  dialog.autofocus = true
  const title = button.querySelector('.tablet-name')!.textContent || card.title
  dialog.setAttribute('aria-label', title)
  dialog.style.setProperty('--tone', rarityColors[card.rarity] ?? rarityColors.Common)
  const links = tabletLinks(card, run)
  let menu = pathMenu(run, card)
  let selected: PathOption | undefined
  const line = (label: string, value: string) =>
    '<div class="facts"><b>' + label + '</b><span>' + value + '</span></div>'
  const row = oneShot(card) ? [] : rankTable(card, run, tuning)
  const weapon = card.kind === 'manual' ? WEAPON_SPECS[card.id as WeaponId] : undefined
  const shape = formFor(card.id)
  const tuningNow = run.allocation(card.id)
  const projection = (metric: string, draft?: Allocation) => {
    const label = oneShot(card) ? 'On pick' : 'Rank ' + card.nextLevel
    return line(label, metric || card.description) +
      run.tabletFacts(card, draft, selected?.id).map(([k, v]) => line(k!, v!)).join('')
  }
  const body = [
    card.level && !oneShot(card)
      ? line('Now · ' + card.level, cardMetric(card, tuning, run, true))
      : card.id === 'vital' ? line('Now', cardMetric(card, tuning, run, true)) : '',
    '<div class="projection"></div>',
    links.rows.map(([heading, detail]) => line(heading, detail)).join(''),
    shape ? line(run.hasForm(card.id) ? 'Active form' : 'Rank 4 form', shape.title + ' · ' + shape.effect) : '',
    shape && card.level
      ? line(
          'Current tuning',
          '+' +
            tuningNow.force * 3 +
            '% damage · ' +
            (weapon ? '+' : '−') +
            tuningNow.tempo * 3 +
            (weapon ? '% rate' : '% cooldown'),
        )
      : '',
    weapon
      ? line(
          'Base weapon',
          weapon.damage +
            ' damage × ' +
            (weapon.pellets || 1) +
            ' · ' +
            (card.id === 'katana' ? weapon.cadence.toFixed(2) + ' s average per cut' : weapon.cadence + ' s per attack') +
            (weapon.magazine
              ? ' · ' +
                weapon.magazine +
                ' loaded · ' +
                weapon.reserve +
                ' reserve · ' +
                weapon.reload +
                ' s reload · ' +
                weapon.velocity +
                ' m/s'
              : ''),
        )
      : '',
    row.length > 1
      ? '<h3>Future ranks</h3><p>Same rarity and existing paths. Excludes this draft, future bonuses and enemy defences.</p>' +
        row
          .slice(1)
          .map((text, i) => line('Rank ' + (card.nextLevel + i + 1), text))
          .join('')
      : '',
  ].join('')
  const hasPaths = menu.options.length > 0
  if (hasPaths) dialog.setAttribute('aria-description', 'Pick one path. Banish replaces a path for this run only.')
  const draft = hasPaths && shape ? run.allocation(card.id) : undefined
  const current = card.level || card.id === 'vital' ? cardMetric(card, tuning, run, true) : ''
  const after = row[0] || (card.kind === 'slot' ? slotLine(card.id, run) : cardMetric(card, tuning, run))
  const changes = (result: string) => gain(current, result).map(({ text, was, now, rest }) =>
    '<span>' + compareMetric(now ? text + was + ' → ' + now + (rest ?? '') : text) + '</span>').join('')
  const benefits = gradeBenefits(card)
  const gradeInfo = benefits.length ? '<h3>Included with ' + card.rarity + ' rarity</h3><div class="grade-perks">' +
    benefits.map(b => '<span>' + b + '</span>').join('') + '</div>' : ''
  const linkInfo = links.headline ? '<div class="grade-perks mastery-note"><span>' + links.headline + '</span></div>' : ''
  const swap = isAction(card.id) ? run.actionSwap(card.id) : ''
  dialog.dataset.family = cardType(card)
  const rank = oneShot(card) ? 'On pick' : card.level ? 'Rank ' + card.level + ' → ' + card.nextLevel : 'New · Rank ' + card.nextLevel
  dialog.innerHTML = `<div class="tablet-overview">
      <span class="reverse-skin" aria-hidden="true"><i class="astrolabe"></i><span class="tablet-socket"></span></span>
      ${hasPaths ? '<div class="path-list" role="group" aria-label="Choose one path"></div>' : ''}
    </div>
    <div class="tablet-body">
      <header><div class="tablet-heading">
        <small>${card.rarity} · ${familyTitle(card)} · ${rank}</small>
        <h2>${title}</h2></div>
        ${hasPaths ? '<div class="path-head"><button data-edit aria-expanded="false">Priority</button><button data-reset>Reset</button></div>' : ''}
      </header>
      <div class="readout" aria-live="polite">${changes(after)}</div>
      ${hasPaths ? '' : linkInfo}
      ${swap.startsWith('Replaces') ? '<p class="worse">↓ ' + swap + '</p>' : ''}
      ${hasPaths ? '<div class="path-notes"></div><small class="path-key" role="status"></small>' : ''}
      ${hasPaths ? '' : gradeInfo}
      ${hasPaths ? '' : '<p class="card-explanation">' + cardWords(card) + '</p>'}
      <details class="advanced"><summary>More details</summary>
      ${hasPaths ? gradeInfo + linkInfo : ''}
      ${hasPaths ? '<p class="card-explanation">' + cardWords(card) + '</p>' : ''}
      ${hasPaths ? `<details class="alternates"><summary>Next paths in reserve</summary><div></div></details>` : ''}
      ${draft ? '<details class="tune"><summary>Weapon tuning · ' + shape!.title + '</summary><div class="armoury"></div></details>' : ''}
      <details class="rank-facts"><summary>Full stats, effects &amp; progression</summary>${body}</details></details>
    </div>
    <footer><button value="back">Back</button><button value="take">Take card</button></footer>`
  // Both sides use one atlas, aperture, orientation and aspect ratio. Re-read
  // only on actual size changes, including while the phone rotates in a choice.
  const reverse = dialog.querySelector<HTMLElement>('.tablet-overview')!
  const size = (width: number, height: number) => {
    if (!width || !height) return
    reverse.style.setProperty('--width', width + 'px')
    reverse.style.setProperty('--ratio', String(width / height))
  }
  const face = button.getBoundingClientRect()
  size(face.width, face.height)
  const observer = new ResizeObserver(([entry]) => size(entry.contentRect.width, entry.contentRect.height))
  observer.observe(button)
  dialog.addEventListener('close', () => observer.disconnect(), { once: true })
  if (hasPaths) {
    const badge = document.createElement('span')
    badge.className = 'reverse-badge'
    badge.setAttribute('aria-hidden', 'true')
    badge.append(button.querySelector('.inlay-art')!.firstElementChild!.cloneNode(true), button.querySelector('.type-crest')!.cloneNode(true))
    dialog.querySelector('header')!.prepend(badge)
  } else {
    // When the card is a plain upgrade the reverse gives its effect directly.
    reverse.querySelector('.tablet-socket')!.append(button.querySelector('.inlay-art')!.cloneNode(true))
    const copy = document.createElement('div')
    copy.className = 'reverse-effect'
    copy.innerHTML = '<strong>' + rank + '</strong>' + changes(after)
    reverse.append(copy)
    dialog.querySelector('.readout')!.remove()
  }
  const confirm = dialog.querySelector<HTMLButtonElement>('[value=take]')!
  const list = dialog.querySelector<HTMLElement>('.path-list')
  const notes = dialog.querySelector<HTMLElement>('.path-notes')
  const reset = dialog.querySelector<HTMLButtonElement>('[data-reset]')
  const facts = dialog.querySelector('.projection')!
  const draw = () => {
    if (!list || !notes || !reset) {
      facts.innerHTML = projection(after)
      return
    }
    menu = pathMenu(run, card)
    selected = menu.options.find(p => p.id === selected?.id)
    // Show the actual selected result for passive and skill cards too.
    // Always return to the base offer if a chosen path gets banished.
    const quality = (run.quality[card.id] ?? 0) + (card.worth ?? 0)
    const tuned = draft ? run.tabletMetric(card.id, card.nextLevel, quality, draft, selected?.id) :
      selected && card.kind !== 'slot' ? cardMetric(card, tuning, run, false, selected.id) : undefined
    dialog.querySelector('.readout')!.innerHTML = changes(tuned ?? after)
    facts.innerHTML = projection(tuned ?? after, draft)
    const reserve = dialog.querySelector<HTMLDetailsElement>('.alternates')!
    reserve.hidden = !menu.remaining.length
    reserve.querySelector('div')!.innerHTML = menu.remaining.map(p =>
      line(p.title, pathEffect(run.tabletPath(card, p, draft)))).join('')
    reset.hidden = !menu.changed
    notes.toggleAttribute('data-reserve', menu.canExclude)
    dialog.querySelector('.path-key')!.textContent = dialog.classList.contains('editing-order')
      ? '↑ Offer first at future ranks · Tap again to unpin'
      : menu.canExclude ? 'Banish for this run · Next up · ' + menu.remaining[0]!.title
      : menu.changed ? 'Reset to restore your paths.' : 'Choose one path for this rank.'
    // A single button per path. Its stat line is an associated label, so that
    // touching the comparison is just as reliable as touching the engraving.
    list.innerHTML = menu.options.map((p, i) => `<button id="reverse-${i}" value="${p.id}" aria-pressed="${selected?.id === p.id}"
      aria-label="${p.title}" aria-describedby="effect-${i}" class="route-pick" style="--ink:${p.color}">
        <i class="path-symbol" aria-hidden="true">${lootIcon(p.icon)}</i><b>${p.title}</b></button>`).join('')
    notes.innerHTML = menu.options.map((p, i) => `<div class="route-row" data-selected="${selected?.id === p.id}">
      <label for="reverse-${i}" style="--ink:${p.color}">
        <strong>${p.title}</strong>
        <small aria-label="Rank ${p.picked} to ${p.picked + 1} of ${p.cap}">${p.picked} → ${p.picked + 1}/${p.cap}</small>
        <span id="effect-${i}">${pathEffect(run.tabletPath(card, p, draft))}</span></label>
      <button data-first value="${p.id}" aria-label="Offer ${p.title} first" aria-pressed="${menu.first === p.id}">${menu.first === p.id ? '✓' : '↑'}</button>
      ${menu.canExclude ? `<button data-exclude value="${p.id}" aria-label="Banish ${p.title} this run">Banish</button>` : ''}</div>`).join('')
    confirm.disabled = !selected
    confirm.textContent = selected ? 'Take card' : 'Choose one path'
    if (selected) {
      // Keep the choice visible when tuning, comparing stats or rotating.
      const path = document.createElement('span')
      path.textContent = '✓ ' + selected.title
      confirm.append(path)
    }
  }
  if (draft) formPanel(dialog.querySelector('.armoury')!, card, draft, draw)
  else draw()
  document.body.append(dialog)
  return new Promise<{ choice?: PathOption; draft?: Allocation } | undefined>((resolve) => {
    dialog.onkeydown = (e) => {
      if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) e.preventDefault()
      e.stopPropagation()
    }
    let turnBack = () => dialog.close('back')
    dialog.oncancel = (e) => { e.preventDefault(); turnBack() }
    dialog.onclick = (e) => {
      const action = (e.target as Element).closest('button')
      if (!action || action.disabled || action.closest('.armoury')) return
      if (action.value === 'back') return turnBack()
      if (action.value === 'take') return dialog.close('take')
      if (action.hasAttribute('data-edit')) {
        const sorting = dialog.classList.toggle('editing-order')
        action.setAttribute('aria-expanded', String(sorting))
        action.textContent = sorting ? 'Done' : 'Priority'
        draw()
        return
      }
      const option = menu.options.find(p => p.id === action.value)
      const swap = action.hasAttribute('data-exclude') && menu.remaining[0]
      if (action === reset) menu.reset()
      else if (!option) return
      else if (action.hasAttribute('data-first')) menu.prioritize(option.id)
      else if (action.hasAttribute('data-exclude')) menu.exclude(option.id)
      else selected = option
      draw()
      const focus = action.hasAttribute('data-first') ? '[data-first]' : '.route-pick'
      const next = dialog.querySelector<HTMLButtonElement>(focus + '[value="' + (swap ? swap.id : action.value) + '"]') ?? list?.querySelector('button')
      if (swap && next && option) {
        dialog.querySelector('.path-key')!.textContent = option.title + ' → ' + swap.title + ' · ' + menu.remaining.length + ' left'
        next.classList.add('dealt')
      }
      if (action.classList.contains('route-pick')) next?.classList.add('attuned')
      if (swap || action.classList.contains('route-pick')) next?.labels?.[0]?.scrollIntoView({ block: 'nearest' })
      next?.focus({ preventScroll: true })
      if (action.hasAttribute('data-first') || action === reset) next?.scrollIntoView({ block: 'nearest' })
    }
    dialog.onclose = () => {
      dialog.remove()
      button.focus({ preventScroll: true })
      resolve(dialog.returnValue === 'take' && (!hasPaths || selected) ? { choice: selected, draft } : undefined)
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (!motion.matches) dialog.classList.add('turning')
    dialog.showModal()
    if (!motion.matches) turnBack = turnTablet(button, dialog, reverse, motion)
  })
}

/** Two real faces meet edge-on. Re-measure both on return: the hand may have
 * rotated and the reverse may have grown while the player was comparing paths. */
function turnTablet(button: HTMLButtonElement, dialog: HTMLDialogElement, reverse: HTMLElement, motion: MediaQueryList) {
  const half = 205
  let active: { outgoing: Animation; incoming: Animation } | undefined
  const stop = () => {
    active?.outgoing.cancel()
    active?.incoming.cancel()
  }
  const turn = (closing: boolean) => {
    // A filled rotateY(90deg) has a different DOMRect from the resting card.
    // Cancel it before reading either box, then install both halves in the same frame.
    stop()
    const a = button.getBoundingClientRect()
    const b = reverse.getBoundingClientRect()
    if (!a.width || !a.height || !b.width || !b.height) return
    const x = (b.left - a.left + (b.width - a.width) / 2) / 2
    const y = (b.top - a.top + (b.height - a.height) / 2) / 2
    const first = closing ? reverse : button
    const second = closing ? button : reverse
    const direction = closing ? -1 : 1
    const scale = Math.sqrt(closing ? a.height / b.height : b.height / a.height)
    const edge = (d: number, height: number) => ({
      transform: `translate(${x * d}px,${y * d}px) perspective(1200px) rotateY(${90 * d}deg) scale(${height})`,
    })
    const outgoing = first.animate([{ transform: 'none' }, edge(direction, scale)], {
      duration: half, easing: 'ease-in', fill: 'forwards',
    })
    const incoming = second.animate([edge(-direction, 1 / scale), { transform: 'none' }], {
      delay: half, duration: half, easing: 'ease-out', fill: 'backwards',
    })
    active = { outgoing, incoming }
    return active
  }
  dialog.addEventListener('close', stop, { once: true })
  const opening = turn(false)
  if (opening) opening.outgoing.finished.then(() => dialog.classList.remove('turning'), () => {})
  else dialog.classList.remove('turning')
  const finish = () => dialog.close('back')
  return () => {
    if (dialog.inert) return
    dialog.inert = true
    if (motion.matches || opening?.incoming.playState !== 'finished') return finish()
    dialog.classList.add('turning')
    const closing = turn(true)
    if (!closing) return finish()
    closing.incoming.finished.then(finish, finish)
  }
}

export { rarityColors }

const families = {
  manual: 'Manual', auto: 'Auto', environment: 'Auto · Environment', passive: 'Passive skill',
}
// The frame only determines the shape. A skill shares the hand-operated
// frame without occupying a weapon slot.
export function familyTitle(card: Pick<CardChoice, 'id' | 'kind'>) {
  return petSlot(card.id) ?? (isAction(card.id) ? 'Active' : families[cardType(card)])
}
/** The summary keeps two facts. The inspection always uses the complete metric. */
export function handLines(before: string, after: string) {
  const parts = gain(before, after)
    .map(({ text, was, now, rest = '' }) => {
      if (!now) return text
      const change = text + was + ' → ' + now + rest
      return change.length <= 22 ? change : text + now + rest
    })
    .filter(Boolean)
  return [parts[0] ?? 'Inspect effect', parts[1] ?? ''] as const
}

/** One reason that is true now, including a distinction between working toward a pair and completing it. */
export function handFit(card: CardChoice, run: CombatSim) {
  const { id, kind, level, nextLevel } = card
  if (kind === 'calling') return 'Choose your path'
  if (kind === 'slot') return 'Your row is full'
  const notice = schoolNotice(run, card)
  if (notice?.kind === 'Weapon fusion') {
    const classic = completion(run.cardLevels, id, nextLevel)
    return classic ? classic[2] + ' + ' + notice.title : 'Fuse · ' + notice.title
  }
  if (notice?.kind === 'Evolution + synergy') return 'Evolve + Synergy'
  if (notice?.kind === 'Evolution' && isManual(id)) return 'Evolve · ' + echoes[schools[id].effect].title
  if (notice?.kind === 'Synergy') return 'Synergy · +6% each'
  if (completion(run.cardLevels, id, nextLevel)) return 'Fuse now'
  const plan = run.trackedSchool
  if (plan && (id === plan || id === schools[plan].partner)) {
    const other = id === plan ? schools[plan].partner : plan
    return run.study?.skills[plan]?.fuse
      ? fusionNames[other] + ' ' + (run.cardLevels[other] ?? 0) + '/' + MAX_RANK
      : 'Pair with ' + fusionNames[other]
  }
  if (nextLevel === MAX_RANK) return 'Final rank'
  const pair = pairFor(id)
  if (pair) {
    const other = pair[0] === id ? pair[1] : pair[0]
    const rank = run.cardLevels[other] ?? 0
    if (rank > 0) return pair[2] + ' · pair ' + rank + '/' + MAX_RANK
  }
  const bond = BONDS.find(b => b.a === id ? run.cardLevels[b.b] : b.b === id && run.cardLevels[b.a])
  if (bond && !level) return 'Links ' + bond.name
  if (card.lesson && !isAction(id)) return ({ fire: 'Fire', ice: 'Ice', electric: 'Storm' })[card.lesson] + ' · Spell bonus'
  if (id === 'vital') return run.player.health < run.player.maxHealth ? 'Heal & raise HP' : 'Raise HP cap'
  if (id === 'supply-health') return 'Recover lost HP'
  if (id === 'supply-rounds') return 'Refill supplies'
  if (kind === 'manual') {
    if (id === run.currentWeapon) return 'Weapon in hand'
    if (run.loadout.some(w => w === id)) return 'Upgrade & equip'
    return run.loadout.length === 1 && run.loadout[0] === 'katana' ? 'First ranged weapon' : 'Open weapon slot'
  }
  const pet = petSlot(id)
  if (pet) return pet
  if (isAction(id)) return run.actionSwap(id).startsWith('Replaces') ? 'Swap skill' : level ? 'Upgrade skill' : 'Tap to cast'
  if (id === 'opener') return 'First volley'
  if (id === 'pierce') return 'Shoot through rows'
  if (id === 'split') return run.powerLevels.blades ? 'More blades' : 'More projectiles'
  if (id === 'stock') return run.canSpecial ? 'Boost special' : 'Refill ammo'
  if (id === 'edge') return run.currentWeapon === 'katana' ? 'Stronger cuts' : 'Stronger shots'
  if (id === 'tempo') return run.currentWeapon === 'katana' ? 'Faster cuts' : 'Faster shots'
  if (id === 'magnet-pill') return 'Pull XP'
  if (id === 'heartseed') return 'Recover HP'
  if (id === 'blade-rush') return 'Faster cuts'
  if (id === 'rapid-fire') return 'Faster shots'
  if (id === 'field') return 'Pickup range'
  if (id === 'stride') return 'Move faster'
  if (id === 'shock') return 'Chain manual hits'
  if (id === 'dodge') return 'Evade hits'
  if (id === 'linger') return 'Bleeding hits'
  if (id === 'span') return 'Wider attacks'
  if (id === 'lightning') return 'Chain through packs'
  if (id === 'meteor') return 'Burn groups'
  if (id === 'rift') return 'Group enemies'
  if (id === 'waterfall') return 'Push enemies away'
  if (id === 'blades' || id === 'aura') return 'Close protection'
  if (level) return 'Uses no new slot'
  if (kind === 'power') return 'Free auto slot'
  return cardType(card) === 'environment' ? 'Free terrain slot' : 'New bonus'
}

/** Lay one card on the table. */
export function handCard(card: CardChoice, run: CombatSim, tuning: Tuning) {
  return tabletButton(card, run, tuning)
}

/** The prize shows the actual base stats at its learned opening rank. A run
 * rolls its own extra grade effects later, when the player takes the card. */
export function prizeTablet(def: Pick<CardChoice, 'id' | 'kind' | 'title' | 'rarity' | 'description'>,
  ownedGrade: string, rank: number, tuning: Tuning) {
  const button = tabletButton({ ...def, level: 0, nextLevel: rank }, undefined, tuning, ownedGrade)
  button.type = 'button'
  button.disabled = true
  return button
}

function tabletButton(card: CardChoice, run: CombatSim | undefined, tuning: Tuning, ownedGrade?: string) {
  const button = document.createElement('button')
  const unlock = run && completion(run.cardLevels, card.id, card.nextLevel)
  button.className = 'upgrade-card reward-card'
  button.dataset.card = card.id
  // The permanent collection includes Relic, which cannot be rolled on a run.
  const grade = ownedGrade ?? card.rarity
  button.dataset.grade = grade.toLowerCase()
  button.dataset.rank = String(card.nextLevel)
  button.dataset.kind = card.kind
  const family = cardType(card)
  button.dataset.family = family
  button.style.setProperty('--rarity', grade === 'Relic' ? '#6bf6e5' : rarityColors[grade] ?? rarityColors.Common)
  const node = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = '') => {
    const child = document.createElement(tag)
    child.className = name
    child.textContent = text
    return child
  }
  const icon = node('span', 'inlay-art')
  icon.setAttribute('aria-hidden', 'true')
  icon.dataset.power = card.id
  paintPortrait(icon, card.id, unlock?.[0])

  const rank = node('small', 'card-rank')
  rank.append(node('b', 'card-grade', grade), node('span', 'card-kind', familyTitle(card)))
  const title = card.title.replace(/^(Trained|Evolution|Research|Vault|Mastery) · /, '')
  const simultaneous = run && unlock && schoolNotice(run, card)?.kind === 'Weapon fusion'
  const name = node('strong', 'tablet-name', unlock ? 'Fuse · ' + (simultaneous ? fusionNames[card.id] : unlock[2]) : title)
  if (name.textContent!.length > 15) name.classList.add('long')
  const description = node(
    'span',
    'card-text',
    unlock
      ? (card.id === 'edge' ? card.title : card.title.replace('Mastery · ', '')) + ' · ' + unlock[3]
      : cardWords(card),
  )
  if (!unlock && (card.id === 'lightning' || card.id === 'waterfall')) {
    const partner = card.id === 'lightning' ? 'waterfall' : 'lightning'
    if (run?.powerLevels[partner]) description.textContent += ' Synergy when both reach rank 3.'
  }
  const before = card.level || card.id === 'vital' ? cardMetric(card, tuning, run, true) : ''
  // Match the exact initial reverse, including its new force point. A
  // later branch or transfer to tempo changes only the live projection.
  const projected = run && formFor(card.id) && card.level && pathMenu(run, card).options.length
    ? run.tabletMetric(card.id, card.nextLevel, (run.quality[card.id] ?? 0) + (card.worth ?? 0),
        tuneRank(run.allocation(card.id), card.nextLevel))
    : undefined
  const after = run && card.kind === 'slot' ? slotLine(card.id, run) : projected ?? cardMetric(card, tuning, run)
  const [effect, extra] = handLines(before, after)
  const metric = node('em', 'card-stat')
  metric.innerHTML = compareMetric(effect)
  const secondary = node('span', 'card-extra')
  const swap = run && isAction(card.id) ? run.actionSwap(card.id) : ''
  secondary.innerHTML = swap.startsWith('Replaces') ? '<b class="worse">↓ ' + swap + '</b>' : compareMetric(extra)
  for (const stat of [metric, secondary]) {
    if (stat.textContent!.length > 20) stat.classList.add('long')
  }
  const growth = node('span', 'card-growth')
  if (oneShot(card)) growth.textContent = 'On pick'
  else {
    growth.textContent = (!run ? 'Opens at ' : card.level ? 'R' + card.level + ' → ' : 'New · ') + 'R' + card.nextLevel
    const track = node('span', 'pips')
    track.innerHTML = Array.from(
      { length: MAX_RANK },
      (_, i) => '<i class="' + (i < card.level ? 'past' : i < card.nextLevel ? 'gain' : '') + '"></i>',
    ).join('')
    growth.append(track)
  }
  const perks = gradeBenefits(card)
  if (perks.length) growth.append(node('i', 'perk-count', '+' + perks.length + (perks.length === 1 ? ' perk' : ' perks')))
  if (card.nextLevel >= MAX_RANK) button.classList.add('evolved')
  const face = node('span', 'tablet-face')
  const reason = node('span', 'tablet-link', run ? handFit(card, run) : 'Base stats')
  face.append(rank, name, metric)
  if (secondary.textContent) face.append(secondary)
  face.append(growth, reason)
  const socket = node('span', 'tablet-socket')
  const crest = node('i', isAction(card.id) ? 'type-crest cast-crest' : 'type-crest')
  crest.setAttribute('aria-hidden', 'true')
  socket.append(icon, crest)
  const cover = node('span', 'tablet-seal')
  cover.setAttribute('aria-hidden', 'true')
  cover.append(crest.cloneNode(), node('b', 'seal-grade', grade))
  button.title = description.textContent ?? ''
  button.append(node('span', 'astrolabe'), socket, face, cover)
  // Fit long names and metrics to the inner metal rim without a layout read or a resize callback.
  for (const label of [name, metric, secondary, reason]) {
    const text = label.textContent ?? ''
    if (text.length < 10) continue
    const width = [...text].reduce((w, c) => w + (/[iljt1 .·]/.test(c) ? .24 : c === 'r' ? .31 : /[WMOQmw%→]/.test(c) ? .66 : .46), 0)
    label.style.setProperty('--ems', String(width))
  }
  button.setAttribute('aria-label', [grade, familyTitle(card), name.textContent, reason.textContent, effect, extra, swap, ...perks].filter(Boolean).join('. '))
  return button
}
function slotLine(id: string, run: CombatSim) {
  const now = id === 'slot-manual' ? run.manualSlots : id === 'slot-automatic' ? run.automaticSlots : run.passiveSlots
  return now + ' → ' + (now + 1) + ' places'
}

/** Show the grade first and settle the rarest card last. */
export function spinHand(cards: readonly HTMLElement[], audio: Pick<GameSound, 'tablet'>, still: boolean) {
  if (!still) audio.tablet('turn')
  else audio.tablet('land')
  const settle = spinReels(
    cards.map((card) => ({
      card,
      grade: GRADES.find((grade) => grade.toLowerCase() === card.dataset.grade)!,
    })),
    (kind, grade) => {
      if (kind === 'stop') audio.tablet('land', grade)
    },
    still,
  )
  return () => {
    audio.tablet('skip')
    settle()
  }
}
