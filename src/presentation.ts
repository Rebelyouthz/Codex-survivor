import { manualGrowth, type PathId } from './refinement.ts'
import { WEAPON_SPECS, type WeaponId, type CardChoice } from './combat.ts'
import { lootIcon } from './rewards.ts'
import { CIRCUITS, type Tuning } from './talents.ts'
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
const number = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export function cardMetric(c: CardChoice, tuning: Tuning, run?: Pick<import('./combat.ts').CombatSim, 'pathRank'>) {
  const branch = (id: PathId) => run?.pathRank(c.id, id) ?? 0
  const n = Math.min(5, c.nextLevel),
    id = c.id,
    slot = id as keyof Tuning
  if (c.nextLevel > 5) return 'Mastery ' + (c.nextLevel - 5) + ' / 2 · Evolved'
  const mask = tuning[slot] ?? 0,
    a = !!(mask & 1),
    b = !!(mask & 2)
  if (c.kind === 'manual') {
    const spec = WEAPON_SPECS[id as WeaponId]
    return c.level
      ? 'Damage +' + Math.round(100 * manualGrowth(id, n)) + ' % from the base value'
      : number(spec.damage) + ' base damage · ' + number(spec.cadence) + ' s'
  }
  const stats: Record<string, string> = {
    aura:
      number(2.35 + 0.3 * n + 0.4 * branch('signature') + (a ? 1 : 0)) +
      ' m · ' +
      number(8 + 5.2 * n + (b ? 6 : 0)) +
      ' base damage',
    meteor:
      number(2.45 + 0.32 * n + 0.45 * branch('signature') + (a ? 0.9 : 0)) +
      ' m · ' +
      (1 + Number(b) + Number(n === 5)) +
      (1 + Number(b) + Number(n === 5) === 1 ? ' impact' : ' impacts'),
    waterfall:
      number(7.5 + 0.6 * n + 1.6 * branch('echo') + (b ? 3 : 0)) +
      ' m · ' +
      number(2 * (0.95 + 0.26 * n) * (1 + 0.22 * branch('signature')) * (a ? 1.45 : 1)) +
      ' m wide',
    lightning:
      2 +
      n +
      (n === 5 ? 3 : 0) +
      (a ? 2 : 0) +
      branch('signature') +
      ' targets · ' +
      number(3.8 + 0.25 * n + (b ? 1.8 : 0) + 0.9 * branch('echo')) +
      ' m per jump' +
      (branch('technique') ? ' · +1 bolt' : ''),
    nova:
      number(4 + 0.4 * n + 0.65 * branch('signature') + (a ? 1.5 : 0)) +
      ' m · ' +
      (15 + 5 * n + (b ? 12 : 0)) +
      ' base damage',
    rift:
      number(4 + 0.4 * n + 0.8 * branch('echo') + (a ? 1.5 : 0)) +
      ' m · ' +
      (b ? '+50% pull strength' : 'Pulls in targets'),
    edge: '+' + 18 * n + ' % damage',
    tempo: '+' + 13 * n + ' % tempo',
    pierce: '+' + n + (n === 1 ? ' enemy' : ' enemies') + ' per bullet',
    split: 'Up to 2 side shots · 1 heavy / 3 shotgun · +' + 4 * n + '% side damage',
    stride: '+' + 9 * n + ' % speed rating',
    vital: '+18 max HP · heal 24',
    vamp: '+' + 3 * n + ' HP every sixth defeat',
    stock: '+' + 8 * n + ' % special damage',
    field: '+' + number(0.65 * n) + ' m pickup radius',
    focus: '+' + 20 * n + ' % base charge',
    'electric-shot': '+' + 13 * n + ' % electric shot damage',
    thorns: 12 * n + ' damage on parry',
    shock: 1 + n + ' targets per discharge',
  }
  return (stats[id] ?? '') + (mask && Object.hasOwn(CIRCUITS, id) ? ' · MOD' : '')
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
