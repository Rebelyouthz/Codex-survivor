import { BREEDS, SPECIES, type Breed } from './bestiary.ts'
import type { LessonAttack } from './lessonAttack.ts'

export interface AttackStudy {
  move: LessonAttack
  falls: number
}

export const sketchGoal = 3
const capacity = 256
const validBreed = (id: unknown): id is Breed => BREEDS.includes(id as Breed)
const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max

// Never hydrate a live actor or arbitrary animation index from a save.
function readMove(raw: unknown): LessonAttack | undefined {
  if (!raw || typeof raw !== 'object') return
  const m = raw as LessonAttack
  switch (m.type) {
    case 'dive':
      return { type: 'dive' }
    case 'swipe':
      if (Number.isInteger(m.style) && inRange(m.style, 0, 2)) return { type: m.type, style: m.style }
      break
    case 'strike': {
      if (!validBreed(m.breed) || !Number.isInteger(m.strike)) return
      const attack = SPECIES[m.breed].strikes[m.strike]
      // Volleys are rehearsed from the projectile which actually hit Liv.
      if (attack && attack.shape !== 'volley') return { type: m.type, breed: m.breed, strike: m.strike }
      break
    }
    case 'charge':
      if (typeof m.hunter !== 'boolean' || (m.guise !== undefined && !validBreed(m.guise))) return
      return { type: m.type, hunter: m.hunter, guise: m.hunter ? undefined : m.guise }
    case 'melee':
      if (m.kind !== 'brute' && m.kind !== 'grunt') return
      if (m.guise !== undefined && !validBreed(m.guise)) return
      return {
        type: m.type,
        kind: m.kind,
        guise: m.guise,
        opening: m.kind === 'grunt' && m.opening === true,
        swarm: m.swarm === true,
      }
    case 'projectile':
      if (!['physical', 'fire', 'ice', 'poison', 'electric'].includes(m.element)) return
      if (
        !inRange(m.radius, 0.001, 3) ||
        !inRange(m.speed, 0.1, 150) ||
        !inRange(m.damage, 0.01, 100000) ||
        !inRange(m.z, -1, 8)
      )
        return
      return { type: m.type, element: m.element, speed: m.speed, z: m.z, radius: m.radius, damage: m.damage }
  }
}

export function attackKey(m: LessonAttack) {
  switch (m.type) {
    case 'dive':
      return 'dive'
    case 'strike':
      return 'strike/' + m.breed + '/' + m.strike
    case 'swipe':
      return 'swipe/' + m.style
    case 'charge':
      return 'charge/' + (m.hunter ? 'hunter' : (m.guise ?? 'ram'))
    case 'melee':
      return [m.kind, m.guise, !!m.opening, !!m.swarm].join('/')
    // Direction can change the last bit of hypot. Damage also scales with chapter.
    case 'projectile':
      return [m.element, m.speed.toFixed(3), m.radius.toFixed(3)].join('/')
  }
}

export function restoreStudies(raw: unknown): AttackStudy[] {
  const saved: AttackStudy[] = []
  if (!Array.isArray(raw)) return saved
  const keys = new Set<string>()
  for (const entry of raw.slice(0, capacity)) {
    const move = readMove(entry?.move)
    if (!move || !Number.isSafeInteger(entry.falls) || entry.falls < 1) continue
    const key = attackKey(move)
    if (keys.has(key)) continue
    keys.add(key)
    saved.push({ move, falls: Math.min(entry.falls, sketchGoal) })
  }
  return saved
}

export function noteDefeat(studies: AttackStudy[], origin: LessonAttack) {
  const move = readMove(origin)
  if (!move) return
  const key = attackKey(move)
  const i = studies.findIndex((s) => attackKey(s.move) === key)
  const previous = i < 0 ? 0 : studies.splice(i, 1)[0].falls
  if (studies.length >= capacity) {
    // At capacity prefer old pencil marks over finished pages for replacement.
    let replace = studies.length - 1
    while (replace >= 0 && studies[replace].falls === sketchGoal) replace--
    if (replace < 0) return
    studies.splice(replace, 1)
  }
  studies.unshift({ move, falls: Math.min(sketchGoal, previous + 1) })
}

export function newSketch(before: readonly AttackStudy[], after: readonly AttackStudy[]) {
  const last = after[0]
  if (!last || last.falls !== sketchGoal) return
  const key = attackKey(last.move)
  if (!before.some((s) => s.falls === sketchGoal && attackKey(s.move) === key)) return last.move
}

export function yardPages(studies: readonly AttackStudy[], latest?: LessonAttack) {
  const saved = studies.filter((s) => s.falls === sketchGoal).map((s) => s.move)
  const extra = latest && !saved.some((m) => attackKey(m) === attackKey(latest))
  return { saved, extra: extra ? latest : undefined }
}
