// Only the saved names are needed on the title screen. All field
// geometry, instructions and replies live with the expedition.
const courses = [
  ['moon','sun'], ['hush','whistle'], ['sea','rift'], ['button','toggle'],
  ['lips','hand'], ['ford','shelf'], ['forecast','apology'], ['boat','shore'],
] as const
export type Course = (typeof courses)[number][number]
export function isCourse(index: number, value: unknown): value is Course {
  const pair = courses[index]
  return !!pair && (value === pair[0] || value === pair[1])
}

// Keep one ordered pair on the existing page. It never advances the log,
// unlocks a passage, or changes the earnings for a crossing.
export function readCourses(index: number, value: unknown) {
  if (!Array.isArray(value)) return
  const kept: Course[] = []
  for (const id of value.slice(0,2)) if (isCourse(index,id) && !kept.includes(id)) kept.push(id)
  return kept.length ? kept : undefined
}
