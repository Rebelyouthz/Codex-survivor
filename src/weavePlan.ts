import { BRANCHES, SKILLS, type Skill } from './talents.ts'

type Learner = { skills: readonly Skill[]; skillPoints: number }
const sequence = BRANCHES.flatMap(branch => branch.ids)

// Veterans from the first edition already have the original six auto
// slots and no passive limit. The cooldown and reserve bonuses still apply.
export function skillText(id: Skill, veteran: boolean) {
  if (veteran) {
    if (id === 'sling') return 'Gain 12% more reserve ammo. Your passive slots are already unlimited.'
    if (id === 'relay' || id === 'duplex' || id === 'trinity') return 'Reduce automatic cooldowns by 2%.'
  }
  return SKILLS[id].desc
}

// Read the receipts, including legacy saves whose purchases predate today's
// requirements. Joining branches share a prerequisite only once.
export function studyPlan(hero: Learner, goal: Skill) {
  const missing = new Set<Skill>()
  const parents: Skill[] = []
  function add(id: Skill) {
    if (hero.skills.includes(id) || missing.has(id)) return
    const needs = SKILLS[id].requires.filter(parent => !hero.skills.includes(parent))
    if (id === goal) parents.push(...needs)
    for (const parent of needs) add(parent)
    missing.add(id)
  }
  add(goal)
  const steps = [...missing]
  const cost = steps.reduce((n, k) => n + SKILLS[k].cost, 0)
  return { steps, parents, cost, next: firstLesson(hero, steps) }
}

// A tap on a branch prefers something affordable on that page. If its
// root lives in another discipline, show the locked destination first.
export function firstLesson(hero: Learner, ids: readonly Skill[] = sequence) {
  const pending = ids.filter(k => !hero.skills.includes(k))
  const ready = pending.filter(k => SKILLS[k].requires.every(parent => hero.skills.includes(parent)))
  return ready.find(k => hero.skillPoints >= SKILLS[k].cost) ?? ready[0] ?? pending[0]
}

export function connections(id: Skill) {
  return sequence.filter(k => (SKILLS[k].requires as readonly Skill[]).includes(id))
}

export function afterLesson(hero: Learner, id: Skill) {
  const next = connections(id).filter(k => !hero.skills.includes(k))
  const branch = BRANCHES.find(b => b.ids.includes(id))!
  return firstLesson(hero, next) ?? firstLesson(hero, branch.ids) ?? firstLesson(hero)
}

// Lifeline takes its first step from Defence. Giving it the inboard seat
// stops the road to Harvest Time running behind Lodestone.
const tier = (id: Skill, ids: readonly Skill[]): number => {
  if (id === 'siphon') return 1
  const inside = SKILLS[id].requires.filter(parent => ids.includes(parent))
  return inside.length ? 1 + Math.max(...inside.map(parent => tier(parent, ids))) : 0
}

const row = 153, top = 96
export const lanes = BRANCHES.map((branch, i) => {
  const ranks = branch.ids.map(id => tier(id, branch.ids))
  const wide = ranks.some(rank => ranks.filter(r => r === rank).length > 2)
  return { ...branch, ranks, x: 0, width: wide ? 324 : 258, rows: 1 + Math.max(...ranks), i }
})
export const width = lanes.reduce((x, lane) => {
  lane.x = x + lane.width / 2
  return x + lane.width
}, 0)
const rows = Math.max(...lanes.map(lane => lane.rows))
export const height = top + row * (rows - 1) + 115
export const board = lanes.flatMap(({ ids, ranks, color, x, i, rows: span }) =>
  ids.map((id,j) => {
    const group = ids.filter((_, n) => ranks[n] === ranks[j])
    const offset = (group.indexOf(id) - (group.length - 1) / 2) * (group.length === 3 ? 104 : 120)
    return {
      id, color, branch:i, x:x + offset, tight:group.length === 3,
      y:top + ((rows - span) / 2 + ranks[j]) * row,
    }
  }))
export const place = (id: Skill) => board.find(n => n.id === id)!
