/** The combat caps apply after the bonus, so a full bar never overflows. */
export const ETCH = { prime: 3, mend: 12 } as const
export function etchEffect(mod?: string) {
  return mod === 'prime' ? '+' + ETCH.prime + ' charge' : mod === 'mend' ? '+' + ETCH.mend + ' HP' : ''
}
