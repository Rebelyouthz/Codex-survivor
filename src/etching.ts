/** The combat caps apply after the bonus, so a full bar never overflows. */
export const ETCH = { prime: 3, mend: 12 } as const
export function etchEffect(mod?: string) {
  return mod === 'prime' ? '+' + ETCH.prime + ' charge' : mod === 'mend' ? '+' + ETCH.mend + ' HP' : ''
}

const grades = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Relic', 'Mythical']
export const discoveryRank = (rarity?: string) => rarity ? Math.max(0, grades.indexOf(rarity)) : 0

/** Only the first pick from rank zero gets the bonus. The grade on the hand is rolled separately. */
export function openingRank(id: string, grade: number, level: number, skills: readonly string[]) {
  const trained = (id === 'aura' && skills.includes('aurora')) || (id === 'meteor' && skills.includes('ignition'))
  return Math.min(5, level + Math.floor(grade / 2) + Number(trained))
}
