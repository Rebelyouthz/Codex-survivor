/** The Observatory teaches permanent reload magic. Only the bound spell travels. */
export const spellIds = ['fire', 'ice', 'electric'] as const
export type SpellId = (typeof spellIds)[number]
export type Grimoire = { ranks: Partial<Record<SpellId, number>>; bound?: SpellId }
export const spellCost = [
  { coins: 16, essence: 2 },
  { coins: 32, essence: 4 },
  { coins: 56, essence: 7 },
]
export const spellCooldown = 7
export const perfectCast = 1.25
export const spellPicks: Record<SpellId, readonly string[]> = {
  fire: ['emberfan', 'pyre', 'meteor', 'cinder-step', 'witchfire'],
  ice: ['rimegate', 'frost', 'nova', 'waterfall', 'cold-front', 'avalanche', 'frostchain'],
  electric: ['boltstep', 'lightning', 'shock', 'electric-shot', 'starfall'],
}
export const lessons = {
  fire: {
    name: 'Foxfire', icon: 'meteor', role: 'Single target',
    effect: 'Burn the foe with the most health in reach.',
    reach: 8, damage: [24, 33, 44], count: [1, 1, 1], jump: 0,
  },
  ice: {
    name: 'Rime Thorns', icon: 'nova', role: 'Crowd control',
    effect: 'Chill nearby foes. A perfect reload freezes ordinary foes for 1–1.4 s. Finish with steel or lead to shatter them.',
    reach: 4.5, damage: [8, 11, 14], count: [2, 3, 4], jump: 0,
  },
  electric: {
    name: 'Storm Thread', icon: 'lightning', role: 'Chain',
    effect: 'Shock the nearest foe. Each jump reaches 3 m and loses 11% of base damage.',
    reach: 6, damage: [11, 14, 17], count: [3, 4, 5], jump: 3,
  },
} as const
export const isSpell = (id: unknown): id is SpellId => typeof id === 'string' && Object.hasOwn(lessons, id)

export function restoreGrimoire(saved: unknown): Grimoire {
  const book: Grimoire = { ranks: {} }
  if (!saved || typeof saved !== 'object') return book
  const { ranks, bound } = saved as Grimoire
  for (const id of spellIds) {
    const rank = ranks?.[id]
    if (rank && Number.isInteger(rank) && rank >= 1 && rank <= spellCost.length) book.ranks[id] = rank
  }
  if (isSpell(bound) && book.ranks[bound]) book.bound = bound
  return book
}

export function prepareSpell(book: Grimoire) {
  const id = book.bound
  return id && book.ranks[id] ? { id, rank: book.ranks[id] } : undefined
}

type Point = { x: number; y: number }
type Target = Point & { active: boolean; health: number; gilded?: number; generation?: number }

/** Resolve the whole cast before the first hit mutates the enemy pool. No per-frame targeting. */
export function spellTargets<T extends Target>(
  id: SpellId, rank: number, start: Point, enemies: readonly T[],
  blocked?: (x: number, y: number, tx: number, ty: number) => boolean,
) {
  const lesson = lessons[id]
  const hits: { enemy: T; generation?: number; damage: number; dx: number; dy: number; distance: number }[] = []
  let origin = start
  for (let n = 0; n < lesson.count[rank - 1]; n++) {
    const range = n && lesson.jump ? lesson.jump : lesson.reach
    let best: T | undefined
    let nearest = range * range
    for (const enemy of enemies) {
      if (!enemy.active || enemy.gilded || enemy.health <= 0) continue
      const d = (enemy.x - origin.x) ** 2 + (enemy.y - origin.y) ** 2
      if (d > range * range) continue
      if (best && id === 'fire' && best.health !== enemy.health) {
        if (enemy.health < best.health) continue
      } else if (d > nearest) continue
      if (n && hits.some(hit => hit.enemy === enemy)) continue
      if (blocked?.(origin.x, origin.y, enemy.x, enemy.y)) continue
      best = enemy
      nearest = d
    }
    if (!best) break
    const distance = Math.sqrt(nearest)
    hits.push({
      enemy: best,
      generation: best.generation,
      damage: lesson.damage[rank - 1] * (lesson.jump ? 1 - n * 0.11 : 1),
      dx: (best.x - origin.x) / Math.max(distance, 0.01),
      dy: (best.y - origin.y) / Math.max(distance, 0.01),
      distance,
    })
    if (lesson.jump) origin = best
  }
  return hits
}
