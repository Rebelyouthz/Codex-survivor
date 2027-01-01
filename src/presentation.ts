import { roundJumps } from './electric.ts'
import { charmMetric, isCharm } from './fieldTalismans.ts'
import { perkMetric } from './expeditionPerks.ts'
import { isOmen, omenMetric } from './omenCards.ts'
import { MAX_PASSES, pierceBonus } from './penetration.ts'
import { rearRange, scentRange, fetchRange, fellDamage, fellRange, leadRange, wingDelay } from './packTactics.ts'
import { isAction, actionMetric } from './fieldActions.ts'
import { powerMetric, seconds, value as number, vitalGain } from './cardMetrics.ts'
import { completion } from './mastery.ts'
import { FEATS } from './feats.ts'
import { ALL_CALLING_CARDS, callingMetric, callingOf } from './callings.ts'
import { POWER_QUALITY, STRENGTH } from './deal.ts'
import { manualGrowth, passiveWeight, powerWeight, type PathId } from './refinement.ts'
import { WEAPON_SPECS, type WeaponId, type CardChoice, type SurvivorPowerId, type CombatSim } from './combat.ts'
import { lootIcon } from './rewards.ts'
import { type Tuning } from './talents.ts'
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
/** What a card gives after it is taken, or with `now` what it gives already. */
export function cardMetric(
  c: CardChoice,
  tuning: Tuning,
  run?: Pick<CombatSim, 'pathRank' | 'quality'> & Partial<Pick<CombatSim, 'area' | 'cardLevels' | 'tabletMetric' | 'roundArcs'>> & {
    player?: { health: number; maxHealth: number }
    hasForm?: (id: string) => boolean
    steadyTicks?: number
    training?: { return: number }
  },
  now = false,
  selected?: PathId,
) {
  const branch = (id: PathId) => (run?.pathRank(c.id, id) ?? 0) + Number(!now && selected === id)
  const rank = now ? c.level : c.nextLevel
  // What the grades of earlier picks have added, and this one with them.
  const quality = (run?.quality[c.id] ?? 0) + (now ? 0 : (c.worth ?? 0))
  const n = c.kind === 'power' ? powerWeight(rank) : rank + quality,
    p = passiveWeight(rank) + quality,
    id = c.id,
    slot = id as keyof Tuning
  if (ALL_CALLING_CARDS.some((card) => card.id === id)) return callingMetric(id, n)
  if (c.kind === 'calling') {
    const calling = callingOf(id)!
    return calling.riteName + ' · ' + FEATS[calling.rite].recharge + ' s base recharge'
  }
  if (c.kind === 'slot') return '+1 ' + id.slice(5) + ' slot'
  const live = run?.tabletMetric?.(id, rank, quality, undefined, now ? undefined : selected)
  if (live) return live
  const area = run?.area ?? 1
  const paired = !!completion(run?.cardLevels ?? {}, id, rank)
  const low = run?.player && run.player.health < run.player.maxHealth / 2
  if (id === 'vital') {
    const { capacity, healing } = vitalGain(rank, c.worth === undefined ? 1 : STRENGTH[c.rarity], selected)
    if (!run?.player) return '+' + capacity + ' max HP · heal up to ' + healing
    const max = run.player.maxHealth + (now ? 0 : capacity)
    const hp = Math.min(max, run.player.health + (now ? 0 : healing))
    return number(hp) + ' HP · ' + number(max) + ' max'
  }

  if (id === 'supply-rounds') return '+50% reserves · +3 charge'
  if (id === 'supply-health') return 'Heal up to 45 HP'
  if (id === 'overdrive') return '+8% base damage · +10 max HP'
  if (c.kind === 'power') {
    const path = (key: string, branch: PathId) => run?.pathRank(key, branch) ?? 0
    return powerMetric(id as SurvivorPowerId, rank, {
      levels: { ...run?.cardLevels, [id]: rank },
      path, area, mask: tuning[slot] ?? 0, form: !!run?.hasForm?.(id),
      recovery: 1 - 0.08 * branch('cycle'),
      multiplier: (1 + POWER_QUALITY * quality) * (1 + 0.04 * Math.max(0, rank - 5)) * (1 + 0.12 * branch('focus')),
    }).metric
  }
  if (c.kind === 'manual') {
    const spec = WEAPON_SPECS[id as WeaponId]
    const growth = manualGrowth(id, rank, quality)
    return c.level
      ? '+' + number(100 * growth) + ' % damage'
      : number(spec.damage * (1 + growth)) +
          ' damage · ' +
          number(spec.cadence * (id === 'katana' ? 1 - (run?.training?.return ?? 0) : 1)) +
          ' s'
  }
  if (isCharm(id)) return charmMetric(id, p, {
    p1:branch('p1'), p2:branch('p2'), p3:branch('p3'), p4:branch('p4'), p5:branch('p5'),
  })
  const perk = perkMetric(id, p, {p1:branch('p1'), p4:branch('p4')})
  if (perk) return perk
  if (isOmen(id)) return omenMetric(id,p,{
    p1:branch('p1'), p2:branch('p2'), p3:branch('p3'), p4:branch('p4'), p5:branch('p5'),
  })
  if (isAction(id)) return actionMetric(id, p, branch('p1'), branch('p2'), branch('p3'), branch('p5'), branch('p4'))
  if (id === 'fetch-find') return number(fetchRange(p) + branch('p1')) + ' m · ' + (branch('p3') ? 1 + branch('p3') + ' drops' : '1 drop')
  if (id === 'fell-joint') return number(fellDamage(p) + 9 * branch('p2')) + ' damage · ' + number(fellRange + 0.6 * branch('p1')) + ' m'
  if (id === 'lead-home') return number(leadRange(p) + 0.5 * branch('p2')) + ' m · ' + number(3 + 0.4 * branch('p1')) + ' m wide'
  if (id === 'watch-eye') return number(rearRange(p) + branch('p1')) + ' m · ' + (branch('p2') ? 180 + 20 * branch('p2') + '° rear' : 'rear half')
  if (id === 'trail-nose') return number(scentRange(p) + 1.5 * branch('p1')) + ' m · 1 trail'
  if (id === 'wing-guard') return seconds(Math.ceil(60 * wingDelay(p, branch('p5')))) + ' recovery'
  const stats: Record<string, string> = {
    scavenger: '+' + Math.round(n) + ' XP per rune · +' + number(0.4 * n + 0.22 * branch('p1')) + ' m pickup',
    cornered: '+' + number(1.2 * p + 0.3 * branch('p1') + (low ? 0.5 * branch('p5') : 0)) +
      '% per foe · up to ' + (8 + 2 * branch('p3')) + ' foes',
    splinters: number((9 + 5 * (p + branch('p1'))) * (paired ? 1.4 : 1)) + ' damage · ' + number(5.2 + branch('p2')) + ' m search',
    hourglass: seconds(Math.round(60 * (1 + 0.25 * p + (paired ? 0.5 : 0) + 0.2 * branch('p1')))) +
      ' slow · ' + number((5.5 + 0.65 * branch('p2')) * area) + ' m radius',
    tooth: '+' + number(4 * (p + branch('p1'))) + '% damage cap · +' + (paired ? 2 : 1) + '% per ' + (25 - 4 * branch('p2')) + ' coins',
    momentum: '+' + number(4.5 * p + 2.5 * branch('p3')) + '% at full stride · ' +
      number((paired ? 0.8 : 1.6) / (1 + 0.2 * branch('p1'))) + ' s to build',
    'still-hand': '−' + number(100 * (1 - (1 - 0.05 * p) * (1 - 0.08 * branch('p2')))) + '% spread · ' + number((run?.steadyTicks ?? 24) / 60) + ' s',
    'two-breaths': seconds(Math.round(60 * (0.35 + 0.14 * p)) + 12 * branch('p1')) + ' · ' + (35 + 5 * branch('p2')) + '% guard',
    'last-rivet': '+' + number(12 * p) + '% impact · 65–50% HP',
    conductor: number(6 + 4 * p + 3 * branch('p2')) + ' arc damage · ' + (3 + branch('p1')) + ' targets',
    windfall: '+' + number(10 * p + 15 * branch('p1')) + '% felling · +' + number(10 * p + 12 * branch('p2')) + '% impact',
    'glass-path': number(9 + 5 * p + 4 * branch('p4')) + ' damage · ' + number(0.9 + 0.15 * branch('p2')) + ' m',
    'cinder-step': number(8 + 6 * rank + 4 * branch('p2')) + ' damage · ' + number((1.8 + rank * 0.16 + 0.2 * branch('p1')) * area) + ' m',
    'cold-front': number((rank === 8 ? 2 : 1) * (9 + 4 * n + 4 * branch('p3'))) + ' damage · ' + number((2 + rank * 0.3 + 0.2 * branch('p1')) * area) + ' m',
    fault: number(12 + 6 * n + 5 * branch('p3')) + ' damage · every ' + ((rank === 8 ? 5 : 8) - branch('p1')) + ' kills',
    lode: number(8 + 5 * n + 4 * branch('p4')) + ' damage · ' + number(((rank === 8 ? 4.6 : 3) + 0.25 * branch('p1')) * area) + ' m',
    undertow: number(7 * n + 5 * branch('p3')) + ' damage · ' + number((5.6 + 0.35 * branch('p1')) * area) + ' m',
    'storm-tide': 'Water & lightning · +' + number(2.6 * (n - 1)) + '% damage',
    firestorm: 'Meteor & aura · +' + number(3 * (n - 1)) + '% damage',
    shatterpoint: '+' + number(70 + 5 * (n - 1) + 6 * branch('p1')) + '% on frozen targets',
    convergence: '+' + number(5 + 0.4 * (n - 1) + 0.3 * branch('p1')) + '% per auto',
    'second-wind': number(Math.min(100, 20 + 10 * p + 5 * branch('p1'))) + '% recovery',
    suture: '+' + number(p + branch('p1')) + ' HP per reload',
    dodge: number(4.5 * p + branch('p1')) + '% chance to dodge',
    span: '+' + number(7 * p + 3 * branch('p1')) + '% area',
    linger: number(10 * p + 5 * branch('p1')) + '% bleed · +' + number(12 * p) + '% damage over time',
    opener: '+' + number(9 * n + 5 * branch('p1') + (paired ? 20 : 0)) + '% opening volley',
    horizon: '+' + number(4 * n + 5 * branch('p1')) + '% shot speed',
    'reserve-core': '−' + number(1.5 * n + (paired ? 5 : 0)) + '% cooldown',
    executioner: 'Execute below ' + number(6 + 2 * p + branch('p1')) + '% HP',
    frenzy: (Math.round(3 * p) + branch('p2')) + ' stacks · ' + (3 + 0.5 * branch('p1')) + ' s at +4% each',
    edge: '+' + number(18 * p + 4 * branch('p1')) + ' % damage',
    tempo: '+' + number(13 * p) + ' % tempo' + (branch('p1') ? ' · +' + 4 * branch('p1') + '% base rate' : ''),
    pierce:
      '+' +
      (Math.min(MAX_PASSES, rank + branch('p1'))) +
      (Math.min(MAX_PASSES, rank + branch('p1')) === 1 ? ' enemy' : ' enemies') +
      ' per bullet' +
      (pierceBonus(rank, quality) ? ' · +' + number(100 * pierceBonus(rank, quality)) + '% damage' : ''),
    split: '+' + number(4 * p + 5 * branch('p1')) + '% side damage · up to ' + Math.min(rank, 3) + ' side shots',
    stride: '+' + number(9 * p + 3 * branch('p1')) + ' % speed rating',
    vamp: '+' + number(3 * p + 2 * branch('p1')) + ' HP every ' + ['sixth', 'fifth', 'fourth'][branch('p2')] + ' defeat',
    stock: '+' + number(8 * p + 5 * branch('p3')) + ' % special damage',
    field: '+' + number(0.65 * n + 0.18 * branch('p1')) + ' m pickup radius',
    focus: '+' + number(20 * p + 6 * branch('p1')) + ' % base charge',
    'electric-shot': '+' + number(100 * ((1 + 0.13 * p) * (1 + 0.06 * branch('p1')) - 1)) + '% electric shot damage' +
      (rank && id === 'electric-shot' && run?.roundArcs !== false ? ' · ' + roundJumps(rank) + (roundJumps(rank) === 1 ? ' jump' : ' jumps') : ''),
    thorns: number(12 * n + 5 * branch('p2')) + ' damage on parry',
    shock: 1 + rank + branch('p1') + ' targets · ' + number(10 + 4 * n + 4 * branch('p3')) + ' damage',
  }
  return stats[id] ?? ''
}

/** What a card does, in words. How much it does depends on its grade and stands in the line below. */
const plain: Record<string, string> = {
  cornered: 'Nearby enemies increase your damage. Each counts once, up to the cap.',
  splinters: 'A manual kill sends a splinter toward the nearest other foe.',
  hourglass: 'Dash to slow nearby enemies. Bosses resist part of the slow.',
  tooth: 'Coins found during this run increase damage in steps up to a cap.',
  momentum: 'Running builds damage. Slowing down drains it.',
  ravens: 'Ravens dive from foe to foe. More join at ranks 3 and 6.',
  bell: 'Tolls push enemies outward. A great toll hits harder and travels farther.',
  sunwheel: 'A bronze disc cuts a lane, then returns for a second pass.',
  bonefan: 'A fan of bone spikes pierces the pack ahead.',
  frostchain: 'An icy chain harpoons nearby enemies and slows them.',
  scarab: 'Beetles hunt wounded foes and poison their prey.',
  prismray: 'A crystal beam pierces the line to the strongest foe.',
  bramble: 'A thorn hedge traps ground enemies crossing it. Each takes one hit.',
  geyser: 'A burst of scalding steam knocks lighter foes into the air.',
  sundial: 'Sunlight sweeps an arc from where Liv stood. Each pass burns foes once.',
  mire: 'A bog beneath the nearest foe slows and poisons enemies in pulses.',
  avalanche: 'Ice boulders crash down a lane. Each foe takes one icy hit.',
  edge: 'Every weapon hits harder. Rank 3 grants piercing fire and a wider katana sweep.',
  tempo: 'Attack faster. Rank 3 also speeds up reloading.',
  stride: 'Run faster and dash more often.',
  pierce: 'Bullets pass through up to 4 enemies. Damage drops by 25% after the first, 15% after the second and 7.5% thereafter.',
  dodge: 'A chance to slip aside from a blow, unharmed.',
  span: 'Wider blasts, automatic powers and katana sweeps.',
  linger: 'Weapon hits also bleed. Fire, poison and bleeding bite deeper.',
  opener: 'The first volley of a full magazine hits harder.',
  vamp: 'Defeating enemies periodically restores health.',
  focus: 'Every kill fills more of the special meter.',
  vital: 'A larger life bar, and some of it back at once.',
  executioner: 'Hits cut down any foe but a Warden left close to death.',
  frenzy: 'Kills stack an attack speed bonus and refresh its duration.',
  scavenger: 'Every rune is worth more XP, and loot answers from farther away.',
  'still-hand': 'Hold still to tighten gun spread. Moving or dashing resets aim.',
  'two-breaths': 'Perfect reloads grant a short window of damage resistance.',
  'last-rivet': 'Push brutes and bosses harder as they approach a plate break between 65% and 50% health.',
  conductor: 'Waterfall conducts a single arc through wet targets. Each can be struck once.',
  windfall: 'Fell trees faster. Your last hit aims the trunk. Increase its impact damage.',
  'glass-path': 'A dash leaves shards that shatter together. Each foe can be cut once.',
  'fetch-find': 'Command · Call to bring home landed loot in your aim cone. Equipment comes first.',
  'fell-joint': 'Command · Call to strike the leg of the nearest foe on your line of aim and slow it.',
  'lead-home': 'Command · Call to push lesser foes aside along your aim. Clears an escape lane.',
  'watch-eye': 'Reaction · Red rings warn of the nearest attack winding up behind your aim.',
  'trail-nose':
    'Reaction · A gold trail points to the nearest loose crafting material. It stays on the ground until collected.',
  'wing-guard': 'Reaction · Interrupt the first Shrike lining up a dive. The next one can slip past during recovery.',
  'reserve-core': 'Automatic powers recover faster.',
  horizon: 'Ranged shots travel faster and farther.',
  'cinder-step': 'Dashing ignites the ground you leave. Rank 8 ignites your landing too.',
  'cold-front': 'Finish a reload to release a freezing ring. Rank 8 doubles its damage.',
  lode: 'Hitting cover pulls foes into the impact. Evolve for a wider pull.',
  undertow: 'Each level wave draws a gravity well. Evolve to freeze the centre.',
  fault: 'Kills fracture the ground under Liv. Evolving reduces the kills required.',
}
export const cardWords = (c: CardChoice) =>
  plain[c.id] && !c.fusion ? plain[c.id]! + (c.description.match(/ \+(3 charge|12 HP)\.$/)?.[0] ?? '') : c.description

/** The line that sells a card: every number that moves is shown as before and after. */
export function gain(before: string, after: string): { text: string; was?: string; now?: string; rest?: string }[] {
  const old = before.split(' · ')
  const shape = (part: string) => part.replace(/[\d.]+/g, '#')
  return after.split(' · ').map((part) => {
    const match = old.find((other) => shape(other) === shape(part))
    if (!match || match === part) return { text: part }
    const from = match.match(/[\d.]+/g)!,
      to = part.match(/[\d.]+/g)!
    const index = to.findIndex((value, i) => value !== from[i])
    let at = 0
    for (let i = 0; i < index; i++) at = part.indexOf(to[i]!, at) + to[i]!.length
    at = part.indexOf(to[index]!, at)
    // From nothing to something needs no comparison.
    if (from[index] === '0') return { text: part }
    return { text: part.slice(0, at), was: from[index], now: to[index], rest: part.slice(at + to[index]!.length) }
  })
}

export async function sealCard(target: HTMLButtonElement) {
  const siblings = target.parentElement?.querySelectorAll('button') ?? []
  for (const card of siblings) card.disabled = true
  if (!motion()) return
  const r = target.getBoundingClientRect()
  const shiftX = (innerWidth - r.width) / 2 - r.left,
    shiftY = (innerHeight - r.height) / 2 - r.top
  const layer = document.createElement('div')
  layer.className = 'ash-layer'
  document.body.append(layer)
  target.style.zIndex = '4'
  for (const card of siblings) {
    const box = card.getBoundingClientRect()
    if (card === target) continue
    card.animate(
      [
        { clipPath: 'inset(0)', filter: 'brightness(1)' },
        { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', filter: 'brightness(1.9) sepia(1)', offset: 0.16 },
        {
          clipPath: 'polygon(0 0,100% 0,100% 0,0 0)',
          transform: 'translateY(-28px) scale(.92)',
          filter: 'brightness(3) sepia(1)',
          opacity: 0,
        },
      ],
      { duration: 480, fill: 'forwards' },
    )
    for (let i = 0; i < 22; i++) {
      const spark = document.createElement('i')
      const y = Math.random()
      spark.style.left = box.left + box.width * Math.random() + 'px'
      spark.style.top = box.top + box.height * y + 'px'
      spark.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { opacity: 0, transform: 'translate(' + (Math.random() * 124 - 62) + 'px,-85px) rotate(230deg) scale(.18)' },
        ],
        { duration: 350, delay: (1 - y) * 280, fill: 'both' },
      )
      layer.append(spark)
    }
  }
  const focal = 'translate(' + shiftX + 'px,' + shiftY + 'px)'
  const animation = target.animate(
    [
      { transform: 'scale(1)' },
      { transform: focal + ' scale(1.06) rotateX(-3deg)', filter: 'brightness(1.28)', offset: 0.46 },
      { transform: focal + ' scale(1.07)', offset: 0.77 },
      { transform: focal + ' scale(.3)', opacity: 0, filter: 'brightness(3.2)' },
    ],
    { duration: 710, easing: 'ease-in-out', fill: 'forwards' },
  )
  try {
    await animation.finished
  } catch {
  } finally {
    layer.remove()
  }
}

export function gatherFlight(hud: HTMLElement, key: string, label: string, amount: number) {
  // Field stock is rebuilt after the last swing. Animate to the refreshed count,
  // even when a newly found resource was absent from the previous stock bar.
  requestAnimationFrame(() => {
    const target = hud.querySelector<HTMLElement>('#field-stock [data-stock="' + key + '"]')
    if (!target || hud.hidden || (hud.dataset.screen !== 'camp' && hud.dataset.screen !== 'field')) return
    const item = document.createElement('span')
    item.className = 'fleeting-loot'
    item.setAttribute('role', 'status')
    item.innerHTML = lootIcon(key) + '<b>+' + amount + '</b><span class="sr-only"> ' + label + '</span>'
    target.dataset.gathered = ''
    hud.append(item)
    const done = () => {
      item.remove()
      delete target.dataset.gathered
    }
    if (!motion()) {
      setTimeout(done, 920)
      return
    }
    const r = target.getBoundingClientRect(), a = item.getBoundingClientRect()
    const dx = r.left + r.width / 2 - a.left - a.width / 2
    const dy = r.top + r.height / 2 - a.top - a.height / 2
    const fx = item.animate([
      { opacity: 0, scale: .76, translate: '0px 8px' },
      { opacity: 1, scale: 1, translate: '0px 0px', offset: .16 },
      { opacity: 1, scale: 1, translate: '0px 0px', offset: .38 },
      { opacity: 1, scale: .81, translate: (dx * .5 + 13) + 'px ' + dy * .64 + 'px', offset: .7 },
      { opacity: 0, scale: .24, translate: dx + 'px ' + dy + 'px' },
    ], { duration: 795, easing: 'ease-in-out', fill: 'both' })
    fx.oncancel = done
    fx.onfinish = () => {
      item.remove()
      if (!target.isConnected) return
      const arrival = target.animate([{ color: '#fff', scale: 1.18 }, { scale: 1 }], { duration: 290 })
      arrival.onfinish = arrival.oncancel = done
    }
  })
}
