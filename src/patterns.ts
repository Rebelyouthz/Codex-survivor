export const patterns = [
  {
    slot: 'barrel',
    name: 'Guide Rail',
    weapons: ['pistol', 'smg'],
    note: 'One more body at 55% damage. No rebound from that hit. −8% fire rate.',
  },
  {
    slot: 'magazine',
    name: 'Index Feed',
    weapons: ['pistol', 'smg', 'shotgun', 'machinegun', 'frost'],
    note: 'First two volleys after switching from a dry gun get 35% less spread. −10% capacity, rounded.',
  },
  {
    slot: 'guard',
    name: 'Breaker',
    weapons: ['katana'],
    note: 'Parry to gain 25% more stagger and push on the next cut within 1.2 s. Ordinary blocks cost 8% more guard.',
  },
  {
    slot: 'edge',
    name: 'Ash Edge',
    weapons: ['katana'],
    note: 'Cut a burning foe to leave 1.4 m of embers for 1 s. Costs 0.4 s of burn. One trail per cut.',
  },
  {
    slot: 'sight',
    name: 'Field Lens',
    weapons: ['rifle', 'pistol', 'smg', 'machinegun'],
    note: 'Aim steadily for 0.4 s to track a visible target for 1 s. Dash, cover or changing aim breaks the lock.',
  },
] as const
export type PatternSlot = (typeof patterns)[number]['slot']
export type Patterns = Partial<Record<PatternSlot, true>>
export const maxDies = patterns.length + 2
export function recipe(kind: string, slot: string) {
  const index = patterns.findIndex((p) => p.slot === slot && p.weapons.some((w) => w === kind))
  return index < 0 ? undefined : { ...patterns[index], required: index + 3 }
}
export function discovery(dies: number) {
  return dies < 2
    ? ['Spread Crown · Muzzle', 'Needle · Muzzle'][dies]
    : dies < maxDies
      ? patterns[dies - 2].name + ' · ' + patterns[dies - 2].slot
      : ''
}
