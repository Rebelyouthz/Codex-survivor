import { isAction } from './fieldActions.ts'
import { formFor } from './forms.ts'
import { mediaFile } from './media.ts'
import { spinReels } from './reels.ts'
import type { GameSound } from './sound.ts'
import {
  MANUALS,
  CARDS,
  EXTRAS,
  FIELD_CARDS,
  ARMS,
  type CardChoice,
  type CombatSim,
  WEAPON_SPECS,
  type WeaponId,
} from './combat.ts'
import { MAX_RANK } from './refinement.ts'
import { worth, GRADES } from './deal.ts'
import { unisons, twinPowers, completion } from './mastery.ts'
import { cardMetric, cardWords, gain } from './presentation.ts'
import { type Tuning } from './talents.ts'
import { linkHint } from './pathAtlas.ts'
import { lootIcon } from './rewards.ts'

export const pairFor = (id: string) => unisons.find(([a, b]) => a === id || b === id)
export const oneShot = (card: CardChoice) => card.kind === 'slot' || card.id.startsWith('supply-')

/** A projection keeps the offer grade and existing paths constant. Nothing in the run is rolled or spent. */
export function rankTable(card: CardChoice, run: CombatSim, tuning: Tuning) {
  const rows: string[] = []
  let quality = run.quality[card.id] ?? 0
  for (let rank = card.nextLevel; rank <= MAX_RANK; rank++) {
    const c = { ...card, level: rank - 1, nextLevel: rank }
    if (rank !== card.nextLevel) c.worth = worth(c)
    rows.push(
      cardMetric(c, tuning, {
        quality: { [c.id]: quality },
        steadyTicks: run.steadyTicks,
        training: run.training,
        pathRank: run.pathRank.bind(run),
        hasForm: run.hasForm.bind(run),
      }),
    )
    quality += c.worth ?? 0
  }
  return rows
}

export function inspectTablet(card: CardChoice, run: CombatSim, tuning: Tuning, button: HTMLButtonElement) {
  const dialog = document.createElement('dialog')
  dialog.className = 'refine tablet-info'
  dialog.setAttribute('aria-label', card.title)
  dialog.style.setProperty('--tone', button.style.getPropertyValue('--rarity'))
  const pair = pairFor(card.id)
  const paths = card.level && ['manual', 'power'].includes(card.kind) ? run.optionsFor(card) : []
  const line = (label: string, value: string) =>
    '<div class="facts"><b>' + label + '</b><span>' + value + '</span></div>'
  const row = oneShot(card) ? [] : rankTable(card, run, tuning)
  const weapon = card.kind === 'manual' ? WEAPON_SPECS[card.id as WeaponId] : undefined
  const shape = formFor(card.id)
  const tuningNow = run.allocation(card.id)
  const body = [
    line('Effect', card.description),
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
    card.level && !oneShot(card) ? line('Now · ' + card.level, cardMetric(card, tuning, run, true)) : '',
    line(
      oneShot(card) ? 'On pick' : 'After · ' + card.nextLevel,
      row[0] || button.querySelector('.card-stat')!.textContent!,
    ),
    weapon
      ? line(
          'Base weapon',
          weapon.damage +
            ' damage × ' +
            (weapon.pellets || 1) +
            ' · ' +
            weapon.cadence +
            ' s per attack' +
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
    ...run.tabletFacts(card).map(([k, v]) => line(k!, v!)),
    pair
      ? line(
          'Fusion',
          linkHint(run, card) +
            '<br>Both at rank ' +
            MAX_RANK +
            ' · ' +
            pair[3] +
            (pair[0] !== 'lodestar' && twinPowers.includes(pair) ? ' Frees one automatic slot.' : '') +
            (['lightning', 'meteor', 'aura'].includes(pair[0])
              ? ' Orb every 3.6 s · 13 m range · 2.4 m base radius.'
              : ''),
        )
      : '',
    ...paths.map((p) => line(p.title, p.text + ' · ' + (p.picked + 1) + '/' + p.cap)),
    row.length > 1
      ? '<h3>Future ranks</h3><p>Same rarity and current paths. Future bonuses and enemy defences are excluded.</p>' +
        row
          .slice(1)
          .map((text, i) => line('Rank ' + (card.nextLevel + i + 1), text))
          .join('')
      : '',
  ].join('')
  dialog.innerHTML =
    '<header>' +
    lootIcon(card.id) +
    '<div><small>' +
    card.rarity +
    ' · ' +
    button.querySelector('.card-kind')!.textContent +
    ' · This run</small><h2>' +
    card.title +
    '</h2></div></header><section>' +
    body +
    '</section><footer><button value="back">Back</button><button value="take">' +
    (paths.length ? 'Choose a path' : 'Take card') +
    '</button></footer>'
  document.body.append(dialog)
  return new Promise<boolean>((resolve) => {
    dialog.onkeydown = (e) => e.stopPropagation()
    dialog.onclick = (e) => {
      const action = (e.target as Element).closest('button')
      if (action) dialog.close(action.value)
    }
    dialog.onclose = () => {
      dialog.remove()
      resolve(dialog.returnValue === 'take')
    }
    dialog.showModal()
  })
}

export const rarityColors: Record<string, string> = {
  Common: '#b0b5bf',
  Uncommon: '#57dc82',
  Rare: '#66a7ff',
  Epic: '#bc83ff',
  Legendary: '#ffac50',
  Mythical: '#ff687d',
}

const cardPaint = [
  'aura',
  'meteor',
  'waterfall',
  'lightning',
  'rift',
  'nova',
  'shock',
  'electric-shot',
  'edge',
  'tempo',
  'stride',
  'vital',
  'sun',
  'storm',
  'vamp',
  'thorns',
]
const cardKinds = {
  power: 'Automatic',
  manual: 'Manual weapon',
  weapon: 'Weapon mod',
  stat: 'Passive',
  slot: 'New place',
  calling: 'Calling',
} as const

/** Lay one card on the table. */
export function handCard(card: CardChoice, run: CombatSim, tuning: Tuning) {
  const button = document.createElement('button')
  const unlock = completion(run.cardLevels, card.id, card.nextLevel)
  button.className = 'upgrade-card reward-card'
  button.dataset.card = card.id
  button.dataset.grade = card.rarity.toLowerCase()
  button.dataset.rank = String(card.nextLevel)
  button.dataset.kind = card.kind
  button.style.setProperty('--rarity', rarityColors[card.rarity] ?? rarityColors.Common)
  const node = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = '') => {
    const child = document.createElement(tag)
    child.className = name
    child.textContent = text
    return child
  }
  const eclipse = unlock?.[0] === 'lodestar'
  const icon = node('span', 'card-icon')
  icon.setAttribute('aria-hidden', 'true')
  icon.dataset.power = card.id
  const gun = ['pistol', 'shotgun', 'rifle'].indexOf(card.id)
  const art = cardPaint.indexOf(card.id)
  if (gun >= 0) {
    icon.style.backgroundImage = 'url(' + mediaFile('tablet-guns.png') + ')'
    icon.style.backgroundPosition = gun * 50 + '% center'
    icon.style.backgroundSize = '300% 100%'
  } else if (art >= 0) {
    icon.classList.add('painted')
    icon.style.setProperty('--pos', ((art % 4) * 100) / 3 + '% ' + (Math.floor(art / 4) * 100) / 3 + '%')
  } else icon.innerHTML = lootIcon(eclipse ? 'eclipse' : card.id)

  const rank = node('small', 'card-rank')
  const environment = FIELD_CARDS.some((c) => c.id === card.id)
  rank.append(
    node('b', 'card-grade', card.rarity),
    node(
      'span',
      'card-kind',
      isAction(card.id) ? 'Active · V / L3' : environment ? 'Environment' : cardKinds[card.kind],
    ),
  )
  const name = node('strong', '', unlock ? 'Fuse · ' + unlock[2] : card.title)
  const description = node(
    'span',
    'card-text',
    unlock
      ? (card.id === 'edge' ? card.title : card.title.replace('Mastery · ', '')) + ' · ' + unlock[3]
      : cardWords(card),
  )
  if (!unlock && (card.id === 'lightning' || card.id === 'waterfall')) {
    const partner = card.id === 'lightning' ? 'waterfall' : 'lightning'
    if (run.powerLevels[partner]) description.textContent += ' Synergy when both reach rank 3.'
  }
  const metric = node('em', 'card-stat')
  if (isAction(card.id)) metric.style.textWrap = 'balance'
  const after = cardMetric(card, tuning, run)
  const before = card.level ? cardMetric(card, tuning, run, true) : ''
  for (const [i, part] of gain(before, after).entries()) {
    if (i) metric.append(' · ')
    metric.append(part.text)
    if (part.now) metric.append(node('s', '', part.was), node('b', '', part.now), part.rest ?? '')
  }
  if (eclipse) metric.textContent = '100 base · 35 outer ring · +1 free slot'
  if (card.kind === 'slot') metric.textContent = slotLine(card.id, run)
  const growth = node('span', 'card-growth')
  if (card.kind === 'slot' || card.id.startsWith('supply-')) growth.textContent = 'At once'
  else {
    growth.textContent = card.level ? 'Rank ' + card.level + ' → ' + card.nextLevel : 'New · Rank ' + card.nextLevel
    const track = node('span', 'pips')
    track.innerHTML = Array.from(
      { length: MAX_RANK },
      (_, i) => '<i class="' + (i < card.level ? 'past' : i < card.nextLevel ? 'gain' : '') + '"></i>',
    ).join('')
    growth.append(track)
  }
  if (card.nextLevel >= MAX_RANK) button.classList.add('evolved')
  const frame = node('span', 'tablet-frame')
  const theme =
    gun >= 0
      ? gun
      : ['lodestar', 'sunbee', 'meteor', 'pyre', 'quake', 'flame', 'edge'].includes(card.id) || card.kind === 'manual'
        ? 1
        : ['sandclock', 'lightning', 'waterfall', 'nova', 'aura', 'frost', 'orbit'].includes(card.id) ||
            card.kind === 'stat'
          ? 2
          : 0
  frame.style.backgroundPosition = theme * 50 + '% center'
  button.dataset.tablet = String(theme)
  if (['rift', 'meteor', 'lightning'].includes(card.id)) icon.classList.add('engraved')
  frame.append(icon)
  const seal = node('i', 'tablet-seal')
  seal.innerHTML = lootIcon(card.id)
  const face = node('span', 'tablet-face')
  const pair = pairFor(card.id)
  const bond = node(
    'span',
    'tablet-link',
    eclipse
      ? '◇ ' + card.title.replace('Evolution · ', '') + ' · 8/8'
      : pair
        ? '◇ ' + pair[2] + ' · ' + (run.cardLevels[card.id === pair[0] ? pair[1] : pair[0]] ?? 0) + '/' + MAX_RANK
        : 'This run',
  )
  if (isAction(card.id)) bond.textContent = run.actionSwap(card.id)
  face.append(rank, name, metric, growth, bond, node('span', 'tablet-action', 'Inspect  ›'))
  button.title = description.textContent ?? ''
  button.append(frame, seal, face)
  return button
}
function slotLine(id: string, run: CombatSim) {
  const now = id === 'slot-manual' ? run.manualSlots : id === 'slot-automatic' ? run.automaticSlots : run.passiveSlots
  return now + ' → ' + (now + 1) + ' places'
}

/** Let the wheels run over the given cards. The faces come from the whole deck, so any card could still be the one. */
export function spinHand(cards: readonly HTMLElement[], audio: Pick<GameSound, 'tablet'>, still: boolean) {
  const faces = [...MANUALS, ...ARMS, ...EXTRAS, ...CARDS].map((card) => lootIcon(card.id))
  if (!still) audio.tablet('turn')
  else audio.tablet('land')
  const settle = spinReels(
    cards.map((card) => ({
      card,
      window: card.querySelector<HTMLElement>('.card-icon')!,
      grade: GRADES.find((grade) => grade.toLowerCase() === card.dataset.grade)!,
    })),
    faces,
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
