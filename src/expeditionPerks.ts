import { relicArts, relicPaths, relicMetric, isRelicArt, type RelicArt } from './relicArts.ts'
import type { CardDefinition } from './combat.ts'
import type { Five } from './fieldPaths.ts'
import type { PathId } from './refinement.ts'

export type ExpeditionPerk = 'magnet-pill' | 'blade-rush' | 'rapid-fire' | 'heartseed' | RelicArt
export const EXPEDITION_PERKS: (CardDefinition & {id: ExpeditionPerk})[] = [
  ...relicArts,
  { id: 'magnet-pill', title: 'Magnet Pill', rarity: 'Uncommon', kind: 'stat',
    description: 'Reach farther for XP. Every pulse calls in nearby runes after their first bounce.' },
  { id: 'blade-rush', title: 'Blade Rush', rarity: 'Rare', kind: 'stat',
    description: 'Cut faster with the katana. Keeps its own rhythm when you switch weapons.' },
  { id: 'rapid-fire', title: 'Rapid Fire', rarity: 'Rare', kind: 'stat',
    description: 'Shorten the time between manual shots. Reloads and bow draw time stay separate.' },
  { id: 'heartseed', title: 'Heartseed', rarity: 'Epic', kind: 'stat',
    description: 'Regenerate missing health every second. Trade movement for healing or bank a shield.' },
]

export const expeditionPaths: [ExpeditionPerk, Five][] = [
  ...relicPaths,
  ['magnet-pill', [
    ['Far pole', 'field', '+0.3 m XP pickup radius'],
    ['Flux', 'rift', '+20% XP pull speed'],
    ['Long wave', 'shock', '+1 m pulse reach'],
    ['Fast pulse', 'quick', '−1 s between pulses'],
    ['Gold dust', 'coins', '+0.75 m coin pickup radius'],
  ]],
  ['blade-rush', [
    ['Quick cut', 'tempo', '+4% katana attack rate'],
    ['Long steel', 'katana', '+0.12 m blade reach'],
    ['Half moon', 'scythe', '+5° to regular sweeps'],
    ['Heavy edge', 'edge', '+5% katana damage before scaling'],
    ['Poise', 'block', '+2 guard/s while holding the katana'],
  ]],
  ['rapid-fire', [
    ['Hair trigger', 'quick', '+4% ranged fire rate'],
    ['Fast mag', 'magazine', '−4% ranged reload time'],
    ['Hot load', 'edge', '+4% ranged damage before scaling'],
    ['Overstock', 'stock', '+4% reserve capacity and refill 20% ammo now'],
    ['Quick draw', 'pistol', '−0.01 s swap recovery when drawing a ranged weapon'],
  ]],
  ['heartseed', [
    ['Rooted', 'vital', '+1 HP/s · −5% walk speed'],
    ['Aegis', 'guard', 'Block the next hit'],
    ['Deep roots', 'heart', '+6 max HP and heal 6 now'],
    ['Second wind', 'vamp', '+0.5 HP/s below half health'],
    ['Green sap', 'block', '+2 guard/s while not blocking'],
  ]],
]

type Mods = Partial<Record<PathId,number>>
const fmt = (n: number) => String(+n.toFixed(2))
export const magnetReach = (weight: number, mods?: Mods) => 0.45 * weight + 0.3 * (mods?.p1 ?? 0)
export const magnetWave = (mods?: Mods) => 2.5 + (mods?.p3 ?? 0)
export const magnetTicks = (mods?: Mods) => 60 * (8 - (mods?.p4 ?? 0))
export const perkRate = (weight: number, mods?: Mods) => 0.09 * weight + 0.04 * (mods?.p1 ?? 0)
export const heartRate = (weight: number, mods?: Mods, low = false) =>
  0.16 * weight + (mods?.p1 ?? 0) + (low ? 0.5 * (mods?.p4 ?? 0) : 0)

export function perkMetric(id: string, weight: number, mods?: Mods) {
  if (isRelicArt(id)) return relicMetric(id,weight,mods)
  switch (id) {
    case 'magnet-pill': return '+' + fmt(magnetReach(weight, mods)) + ' m XP · ' + magnetTicks(mods)/60 + ' s pulse'
    case 'blade-rush': return '+' + fmt(100 * perkRate(weight, mods)) + '% katana speed'
    case 'rapid-fire': return '+' + fmt(100 * perkRate(weight, mods)) + '% fire rate'
    case 'heartseed': return '+' + fmt(heartRate(weight, mods)) + ' HP/s' + (mods?.p1 ? ' · −' + mods.p1*5 + '% walk' : '')
  }
}
