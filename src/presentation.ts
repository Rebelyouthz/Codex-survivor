import { rearRange, scentRange, fetchRange, fellDamage, fellRange, leadRange, wingDelay } from './packTactics.ts'
import { isAction, actionMetric } from './fieldActions.ts'
import { skyDamage, skyWait, orbitRadius, grains, beeTime, beeRange, grainReach } from './eclipse.ts'
import { ALL_CALLING_CARDS, callingMetric } from './callings.ts'
import { POWER_QUALITY, STRENGTH } from './deal.ts'
import { manualGrowth, passiveWeight, powerWeight, type PathId } from './refinement.ts'
import { WEAPON_SPECS, type WeaponId, type CardChoice } from './combat.ts'
import { lootIcon } from './rewards.ts'
import { bladeCount } from './steel.ts'
import { CIRCUITS, type Tuning } from './talents.ts'
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
const number = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 1 })
/** What a card gives after it is taken, or with `now` what it gives already. */
export function cardMetric(
  c: CardChoice,
  tuning: Tuning,
  run?: Pick<import('./combat.ts').CombatSim, 'pathRank' | 'quality'> & {
    hasForm?: (id: string) => boolean
    steadyTicks?: number
    training?: { return: number }
  },
  now = false,
) {
  const branch = (id: PathId) => run?.pathRank(c.id, id) ?? 0
  const tide = (key: PathId) => run?.pathRank('storm-tide', key) ?? 0
  const fire = (key: PathId) => run?.pathRank('firestorm', key) ?? 0
  const rank = now ? c.level : c.nextLevel
  // What the grades of earlier picks have added, and this one with them.
  const quality = (run?.quality[c.id] ?? 0) + (now ? 0 : (c.worth ?? 0))
  const n = c.kind === 'power' ? powerWeight(rank) : rank + quality,
    p = passiveWeight(rank) + quality,
    id = c.id,
    slot = id as keyof Tuning
  if (ALL_CALLING_CARDS.some((card) => card.id === id)) return callingMetric(id, n)
  const strength = 1 + POWER_QUALITY * quality

  if (id === 'supply-rounds') return '+50% reserves · +3 charge'
  if (id === 'supply-health') return 'Heal up to 45 HP'
  if (id === 'overdrive') return '+8% base damage · +10 max HP'
  const form = run?.hasForm?.(id)
  const mask = tuning[slot] ?? 0,
    a = !!(mask & 1),
    b = !!(mask & 2)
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
  if (isAction(id)) return actionMetric(id, p, branch('p1'), branch('p2'), branch('p3'), branch('p5'))
  if (id === 'fetch-find') return number(fetchRange(p) + branch('p1')) + ' m · ' + (branch('p3') ? 1 + branch('p3') + ' drops' : '1 drop')
  if (id === 'fell-joint') return number(fellDamage(p) + 9 * branch('p2')) + ' damage · ' + number(fellRange + 0.6 * branch('p1')) + ' m'
  if (id === 'lead-home') return number(leadRange(p) + 0.5 * branch('p2')) + ' m · ' + number(3 + 0.4 * branch('p1')) + ' m wide'
  if (id === 'watch-eye') return number(rearRange(p) + branch('p1')) + ' m · ' + (branch('p2') ? 180 + 20 * branch('p2') + '° rear' : 'rear half')
  if (id === 'trail-nose') return number(scentRange(p) + 1.5 * branch('p1')) + ' m · 1 trail'
  if (id === 'wing-guard') return number(wingDelay(p, branch('p5'))) + ' s recovery'
  const skyBonus = (b ? 1.16 : 1) * strength * (1 + 0.04 * Math.max(0, rank - 5)) * (1 + 0.12 * branch('focus'))
  if (id === 'lodestar')
    return (
      number(orbitRadius(n, branch('signature'), a)) +
      ' m · ' +
      (form ? '75% + 40% of ' : '') +
      number(skyDamage(id, n) * skyBonus) +
      ' damage'
    )
  if (id === 'sandclock')
    return (
      grains(n, branch('signature')) +
      ' grains · ' +
      number(grainReach(branch('technique'), a)) +
      ' m · ' +
      number(skyDamage(id, n) * skyBonus) +
      ' each'
    )
  if (id === 'sunbee')
    return (
      number(beeRange(branch('signature'), a)) +
      ' m · +' +
      ((form ? 15 : 10) + 5 * branch('echo')) +
      '% vs armour · ' +
      number(beeTime(branch('technique')) / 60) +
      ' s · ' +
      number(skyDamage(id, n) * skyBonus) +
      ' damage'
    )
  const stats: Record<string, string> = {
    'still-hand': '−' + number(5 * p) + '% spread · ' + number((run?.steadyTicks ?? 24) / 60) + ' s',
    'two-breaths': number(0.35 + 0.14 * p) + ' s · 35% guard',
    'last-rivet': '+' + number(12 * p) + '% impact · 65–50% HP',
    conductor: number(6 + 4 * p + 3 * branch('p2')) + ' arc damage · ' + (3 + branch('p1')) + ' targets',
    windfall: '+' + number(10 * p + 15 * branch('p1')) + '% felling · +' + number(10 * p + 12 * branch('p2')) + '% impact',
    'glass-path': number(9 + 5 * p + 4 * branch('p4')) + ' damage · ' + number(0.9 + 0.15 * branch('p2')) + ' m',
    'cinder-step': number(8 + 6 * rank + 4 * branch('p2')) + ' damage · ' + number(1.8 + rank * 0.16 + 0.2 * branch('p1')) + ' m',
    'cold-front': number((rank === 8 ? 2 : 1) * (9 + 4 * n + 4 * branch('p3'))) + ' damage · ' + number(2 + rank * 0.3 + 0.2 * branch('p1')) + ' m',
    fault: number(12 + 6 * n + 5 * branch('p3')) + ' damage · every ' + ((rank === 8 ? 5 : 8) - branch('p1')) + ' kills',
    lode: number(8 + 5 * n + 4 * branch('p4')) + ' damage · ' + number((rank === 8 ? 4.6 : 3) + 0.25 * branch('p1')) + ' m',
    undertow: number(7 * n + 5 * branch('p3')) + ' damage · ' + number(5.6 + 0.35 * branch('p1')) + ' m',
    'storm-tide': 'Water & lightning · +' + number(2.6 * (n - 1)) + '% damage',
    firestorm: 'Meteor & aura · +' + number(3 * (n - 1)) + '% damage',
    shatterpoint: '+' + number(70 + 5 * (n - 1) + 6 * branch('p1')) + '% on frozen targets',
    convergence: '+' + number(5 + 0.4 * (n - 1) + 0.3 * branch('p1')) + '% per auto',
    'second-wind': number(20 + 10 * p) + '% recovery',
    suture: '+' + number(p) + ' HP per reload',
    quake:
      (form ? '3 impacts · ' : '2 impacts · ') +
      number(1.65 + 0.15 * n + 0.6 * branch('signature') + (a ? 0.4 : 0)) +
      ' m radius',
    orbit:
      2 +
      branch('signature') +
      ' moons · ' +
      number(1.35 + 0.12 * n + 0.55 * branch('echo') + (a ? 0.35 : 0)) +
      ' m radius',
    blades:
      bladeCount(rank, branch('signature')) +
      ' blades · ' +
      number(1.95 + 0.13 * n + 0.6 * branch('technique') + (a ? 0.5 : 0)) +
      ' m radius',
    scythe:
      number(3.05 + 0.2 * n + 0.55 * branch('signature') + (a ? 0.6 : 0)) +
      ' m reach · ' +
      number((27 + 7.5 * n) * strength * (form ? 0.9 : 1)) +
      ' base damage',
    dodge: number(4.5 * p + branch('p1')) + '% chance to dodge',
    span: '+' + number(7 * p + 3 * branch('p1')) + '% area',
    linger: number(10 * p + 5 * branch('p1')) + '% bleed · +' + number(12 * p) + '% damage over time',
    pyre:
      3 +
      branch('signature') +
      ' fires · ' +
      number(1.2 + 0.08 * n + 0.45 * branch('technique') + (a ? 0.25 : 0)) +
      ' m radius',
    opener: '+' + number(9 * n + 5 * branch('p1')) + '% opening volley',
    horizon: '+' + number(4 * n) + '% shot speed',
    'reserve-core': '−' + number(1.5 * n) + '% cooldown',
    executioner: 'Execute below ' + number(6 + 2 * p) + '% HP',
    frenzy: Math.round(3 * p) + ' stacks · +4% rate each',
    aura:
      number(2.35 + 0.15 * fire('p1') + 0.3 * n + 0.4 * branch('signature') + (a ? 1 : 0)) +
      ' m · ' +
      number((8 + 5.2 * n + (b ? 6 : 0)) * strength) +
      ' base damage',
    meteor:
      number((2.45 + 0.2 * fire('p4') + 0.32 * n + 0.45 * branch('signature') + (a ? 0.9 : 0)) * (form ? 0.69 : 1)) +
      ' m · ' +
      (1 + 2 * Number(!!form) + Number(b) + Number(n === 5)) +
      (1 + 2 * Number(!!form) + Number(b) + Number(n === 5) === 1 ? ' impact' : ' impacts'),
    waterfall:
      number(7.5 + 0.6 * tide('p4') + 0.6 * n + 1.6 * branch('echo') + (b ? 3 : 0)) +
      ' m · ' +
      number(2 * (0.95 + 0.26 * n + 0.15 * tide('p2')) * (1 + 0.22 * branch('signature')) * (a ? 1.45 : 1)) +
      ' m wide',
    lightning:
      2 +
      Math.floor(n) +
      (n === 5 ? 3 : 0) +
      (a ? 2 : 0) +
      branch('signature') + tide('p5') +
      ' targets · ' +
      number(3.8 + 0.35 * tide('p3') + 0.25 * n + (b ? 1.8 : 0) + 0.9 * branch('echo')) +
      ' m per jump' +
      (branch('technique') ? ' · +1 bolt' : ''),
    nova:
      number(4 + 0.4 * n + 0.65 * branch('signature') + (a ? 1.5 : 0)) +
      ' m · ' +
      number((15 + 5 * n + (b ? 12 : 0)) * strength) +
      ' base damage',
    rift:
      number(4 + 0.4 * n + 0.8 * branch('echo') + (a ? 1.5 : 0)) +
      ' m · ' +
      (b ? '+50% pull strength' : 'Pulls in targets'),
    edge: '+' + number(18 * p + 4 * branch('p1')) + ' % damage',
    tempo: '+' + number(13 * p) + ' % tempo',
    pierce:
      '+' +
      (Math.ceil(p) + branch('p1')) +
      (Math.ceil(p) + branch('p1') === 1 ? ' enemy' : ' enemies') +
      ' per bullet' +
      (rank > 3 ? ' · +' + (rank - 3) * 2.5 + '% damage' : ''),
    split: '+1 projectile per gun · +1 blade · +' + number(4 * p + 5 * branch('p1')) + '% side damage',
    stride: '+' + number(9 * p + 3 * branch('p1')) + ' % speed rating',
    vital:
      '+' +
      Math.round((rank > 4 ? 9 : 18) * (c.worth === undefined ? 1 : STRENGTH[c.rarity])) +
      ' max HP · heal ' +
      Math.round((rank > 4 ? 14 : 24) * (c.worth === undefined ? 1 : STRENGTH[c.rarity])),
    vamp: '+' + number(3 * p + 2 * branch('p1')) + ' HP every ' + ['sixth', 'fifth', 'fourth'][branch('p2')] + ' defeat',
    stock: '+' + number(8 * p + 5 * branch('p3')) + ' % special damage',
    field: '+' + number(0.65 * n + 0.18 * branch('p1')) + ' m pickup radius',
    focus: '+' + number(20 * p + 6 * branch('p1')) + ' % base charge',
    'electric-shot': '+' + number(100 * ((1 + 0.13 * p) * (1 + 0.06 * branch('p1')) - 1)) + ' % electric shot damage',
    thorns: number(12 * n + 5 * branch('p2')) + ' damage on parry',
    shock: 1 + rank + branch('p1') + ' targets · ' + number(10 + 4 * n + 4 * branch('p3')) + ' damage',
  }
  const shown = stats[id] ?? ''
  // Powers whose line speaks of reach and count say what their grades add to the blow.
  const extra = c.kind === 'power' && quality > 0.005 && !/base damage/.test(shown)
  return (
    shown +
    (extra ? ' · +' + Math.round(100 * (strength - 1)) + '% damage' : '') +
    (mask && Object.hasOwn(CIRCUITS, id) ? ' · MOD' : '')
  )
}

/** What a card does, in words. How much it does depends on its grade and stands in the line below. */
const plain: Record<string, string> = {
  edge: 'Every weapon hits harder. Rank 3 grants piercing fire and a wider katana sweep.',
  tempo: 'Attack faster. Rank 3 also speeds up reloading.',
  stride: 'Run faster and dash more often.',
  dodge: 'A chance to slip aside from a blow, unharmed.',
  span: 'Wider blasts, automatic powers and katana sweeps.',
  linger: 'Weapon hits also bleed. Fire, poison and bleeding bite deeper.',
  opener: 'The first volley of a full magazine hits harder.',
  vamp: 'Every sixth enemy defeated restores health.',
  focus: 'Every kill fills more of the special meter.',
  vital: 'A larger life bar, and some of it back at once.',
  executioner: 'Hits cut down any foe but a Warden left close to death.',
  frenzy: 'Each kill speeds up your attacks for three seconds, and it stacks.',
  scavenger: 'Every rune is worth more XP, and loot answers from farther away.',
  'still-hand': 'Hold still to tighten gun spread. Moving or dashing resets aim.',
  'two-breaths': 'Perfect reloads grant a short window of 35% damage resistance.',
  'last-rivet': 'Push brutes and bosses harder as they approach a plate break between 65% and 50% health.',
  conductor: 'Waterfall conducts a single arc through up to three wet targets. Each can be struck once.',
  windfall: 'Fell trees faster. Your last hit aims the trunk. Increase its impact damage.',
  'glass-path': 'A dash leaves three shards. They shatter together after 0.3 s. Each foe can be cut once.',
  'fetch-find': 'Command · Call to bring home one landed drop in your aim cone. Equipment comes first.',
  'fell-joint': 'Command · Call to strike the leg of the nearest foe on your line of aim and slow it for 2 s.',
  'lead-home': 'Command · Call to push lesser foes aside along your aim. Clears a 3 m wide escape lane.',
  'watch-eye': 'Reaction · Red rings warn of the nearest attack winding up behind your aim.',
  'trail-nose':
    'Reaction · A gold trail points to the nearest loose crafting material. It stays on the ground until collected.',
  'wing-guard': 'Reaction · Interrupt the first Shrike lining up a dive. The next one can slip past during recovery.',
  'reserve-core': 'Automatic powers recover faster.',
  horizon: 'Ranged shots travel faster and farther.',
  'cinder-step': 'Dashing ignites the ground you leave. Rank 8 ignites your landing too.',
  'cold-front': 'Finish a reload to release a freezing ring. Rank 8 doubles its damage.',
  lode: 'Hitting cover pulls foes into the impact every 0.8 s. Evolve for a wider pull.',
  undertow: 'Each level wave draws a gravity well. Evolve to freeze the centre.',
  fault: 'Every eighth kill fractures the ground under Liv. Evolve for every fifth.',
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
  const item = document.createElement('span')
  item.className = 'fleeting-loot'
  item.innerHTML = lootIcon(key) + '<b>+' + amount + ' ' + label + '</b>'
  hud.append(item)
  if (!motion()) {
    setTimeout(() => item.remove(), 900)
    return
  }
  // Stock is refreshed just after the work tick, so measure the destination on the next frame.
  requestAnimationFrame(() => {
    const pack = hud.querySelector<HTMLElement>('#pack-button')
    const bag = pack?.offsetWidth ? pack : hud.querySelector<HTMLElement>('.stock-bag')
    if (!bag || hud.hidden) {
      item.remove()
      return
    }
    const r = bag.getBoundingClientRect(),
      a = item.getBoundingClientRect()
    const dx = r.x + r.width / 2 - a.x - a.width / 2,
      dy = r.y + r.height / 2 - a.y - a.height / 2
    const fx = item.animate(
      [
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1.12, offset: 0.14 },
        { opacity: 1, scale: 1, offset: 0.49 },
        { translate: dx * 0.6 + 40 + 'px ' + dy * 0.7 + 'px', scale: 0.74, offset: 0.8 },
        { scale: 0.15, translate: dx + 'px ' + dy + 'px' },
      ],
      { duration: 1030, easing: 'ease-in-out', fill: 'both' },
    )
    fx.onfinish = () => {
      item.remove()
      bag.animate([{ scale: 1.45, filter: 'brightness(2)' }, { scale: 1 }], { duration: 390 })
      hud
        .querySelector<HTMLElement>('[data-stock="' + key + '"]')
        ?.animate([{ color: '#fff', scale: 1.55 }, { scale: 1 }], { duration: 460 })
    }
  })
}
