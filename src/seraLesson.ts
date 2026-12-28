import { BUILDINGS, SKILLS, type ProgressionState, type Skill } from './progression.ts'
import type { RingImpact } from './ringbreaker.ts'

// The stone marks reward distance. The following wave rewards dash timing.
// His fists can be blocked, but Ringbreaker never opens a parry window.
const fists: readonly Skill[] = ['block', 'dash', 'brace', 'slip']
const lessons: Record<RingImpact, readonly Skill[]> = {
  throw: ['dash', 'slip', 'block'],
  slam: ['dash', 'block', 'slip'],
  landing: ['dash', 'slip', 'block'],
  'right fist': fists,
  'left fist': fists,
  shockwave: ['dash', 'slip', 'afterimage', 'block'],
  'return wave': ['dash', 'slip', 'afterimage'],
}

/** Recheck the live profile on each visit. A suggestion never reserves points. */
export function seraLesson(state: ProgressionState, hit: RingImpact | undefined): Skill | undefined {
  const { skills, skillPoints } = state.hero
  if (!hit || !skillPoints || state.buildings.home !== BUILDINGS.home.phases.length) return
  return lessons[hit].find(id => {
    const skill = SKILLS[id]
    return !skills.includes(id) && skill.cost <= skillPoints && skill.requires.every(parent => skills.includes(parent))
  })
}

const advice: Record<RingImpact, string> = {
  throw: 'He learns which way you run. Wait for the copper circle, then cut back the other way.',
  slam: 'Watch the ground under your boots. Get past the copper rim before the pale ring closes.',
  landing: 'Let him jump. Step aside once he commits, then strike while he plants his feet.',
  'right fist': 'That was his right. He leads with the left next. Keep moving across his reach.',
  'left fist': 'He switches hands with every blow. Move as he raises the next fist.',
  shockwave: 'The wave rolls out from the impact. Cross it towards the centre and you’ll have a moment to hit back.',
  'return wave': 'The blue wave closes in. Dodge the first hit, then reach the green centre before it closes to break his guard.',
}

export function fieldAdvice(hit: RingImpact, suggested?: Skill) {
  if (suggested === 'brace') return advice[hit] + ' Lower your guard between blows to let it recover.'
  if (suggested === 'block') return advice[hit] + ' If you’re boxed in, guard before the hit.'
  return advice[hit]
}
