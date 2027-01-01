import type { WeaponId } from './combat.ts'
import { isManual } from './discipline.ts'
import type { ProgressionState } from './progression.ts'

export const weapons: Record<string, WeaponId> = {
  longbow:'longbow', crossbow:'crossbow', revolver:'revolver', blunderbuss:'blunderbuss',
  chakram:'chakram', railgun:'railgun', repeater:'repeater',
  flaregun:'flaregun', needler:'needler', slugger:'slugger',
  arcfork:'arcfork', sunjaw:'sunjaw', thornjack:'thornjack',
  sun: 'sun',
  storm: 'storm',
  prism: 'prism',
  frost: 'frost',
  katana: 'katana',
  smg: 'smg',
  rifle: 'rifle',
  pistol: 'pistol',
  shotgun: 'shotgun',
  machinegun: 'machineGun',
  launcher: 'rocket',
}

export const manualCapacity = (harness: boolean, mirror: boolean) => 2 + Number(harness) + Number(mirror)

/** Filled holsters, in the same order used to enter an expedition. */
export function loadedManuals(unlocked: readonly WeaponId[] | undefined, slots: number,
  primary?: WeaponId, reserve?: WeaponId, mirror?: WeaponId) {
  const arms: WeaponId[] = ['katana']
  for (const id of [primary, reserve, mirror]) {
    if (id && unlocked?.includes(id) && !arms.includes(id) && arms.length < slots) arms.push(id)
  }
  return arms
}

/** A practice record is never an unlock. Conditional cards can stay selected
 * through a gear change, but may only be dealt from the actual live pool. */
export function knowsManual(s: ProgressionState, id: WeaponId) {
  if (!isManual(id)) return false
  if (id === 'katana') return s.hero.skills.includes('keen')
  return id === 'pistol' || id === 'harpoon' || s.blueprints.some(key => weapons[key] === id) ||
    s.vault.some(card => card.id === id)
}

export function previewOpening(s: ProgressionState, weapon: WeaponId) {
  const { inventory: bag, disciplines: book } = s
  const harness = s.hero.skills.includes('harness')
  const mirror = s.paths.mirror >= 3
  const capacity = s.veteranControls ? 11 : manualCapacity(harness, mirror)
  const equipped = (id?: string) => weapons[bag.items.find(item => item.id === id)?.kind ?? '']
  const loadout = loadedManuals(s.blueprints.map(key => weapons[key]), capacity, equipped(bag.equipped.ranged),
    harness && s.reserveWeapon ? weapons[s.reserveWeapon] : undefined, mirror ? equipped(bag.holsters?.mirror) : undefined)
  const free = capacity - loadout.length
  const need = (id: WeaponId) => {
    if (!knowsManual(s, id)) return id === 'katana' ? 'Learn Moon Edge first.' : 'Unlock this weapon first.'
    if (id === 'katana' && loadout.length === 1) return 'Equip a second weapon.'
    if (id === 'pistol' && loadout.length > 1 && !loadout.includes(id)) return 'Equip the pistol or take only your katana.'
    if (free === 0 && !loadout.includes(id)) return 'Free a manual slot in Gear.'
    return ''
  }
  const reason = need(weapon)
  const other = book.focus
  const conflict = !reason && free === 1 && !loadout.includes(weapon) && other && other !== weapon &&
    !loadout.includes(other) && !need(other) ? other : undefined
  return { reason, conflict }
}
