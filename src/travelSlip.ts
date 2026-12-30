import { dishes } from './breakfast.ts'
import { crewLessons } from './crewLessons.ts'
import { schools } from './discipline.ts'
import { homeBenefit, homePlans, isRoom, pairText } from './homestead.ts'
import { unisons } from './mastery.ts'
import { currentPack, packLimit, samePack, type PackNote } from './packNotes.ts'
import { fusionNames } from './pathAtlas.ts'
import type { ProgressionState } from './progression.ts'
import { keepsakes } from './voyage.ts'

export const numerals = ['I', 'II', 'III'] as const
export const cardLabels = ['Cabin', 'Keepsake', 'Level 2', 'Tracking'] as const

/** All text comes from the live game tables. The paper never holds a value
 * copied from a previous level, a manually-entered name or a raw save. */
export function planLines(s: ProgressionState, p: PackNote) {
  const home = s.homestead, room = p.home
  const souvenir = p.souvenir
  const recipe = p.pair && unisons.find(r => r[0] === p.pair)
  const school = p.school && schools[p.school]
  const gift = souvenir !== undefined && (p.lesson ? crewLessons[souvenir] : keepsakes[souvenir])
  return [
    isRoom(room) ? [homePlans[room].name, homeBenefit(room, home.ranks[room])]
      : [dishes[room].name, pairText(home, room)],
    gift ? [gift[0], gift[1]] : undefined,
    p.opener ? [fusionNames[p.opener], 'First hand'] : undefined,
    p.school && school
      ? [school.name, fusionNames[p.school] + ' + ' + fusionNames[school.partner]]
      : recipe ? [recipe[2], fusionNames[recipe[0]] + ' + ' + fusionNames[recipe[1]]] : undefined,
  ] as const
}

// Three leather loops and a folded map. Draw it once on the clasp.
const buckle = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M7 17L43 7l13 39L20 58Z" fill="#192528" stroke="#9e7447" stroke-width="2"/>
  <path d="M19 48L11 9l15 3L44 5l8 40-16 5Z" fill="#ffe2a5" stroke="#512e1a" stroke-width="2"/>
  <path fill="#bb783f" d="M26 12L44 5l5 23-19 6Z"/>
  <path fill="none" stroke="#346963" stroke-width="1.8" d="M15 13q3 9 10 5t15 5M18 29q4-9 13-6t8-11"/>
  <path d="M9 27l42-4q7 0 8 7l1 20-42 6Q8 56 7 47L5 33Z" fill="#532f24" stroke="#c68e4a" stroke-width="2"/>
  <path fill="#915235" stroke="#efbc6f" d="M6 28l46-5 5 4-2 8-20 8-24-3Z"/>
  <path fill="#254341" stroke="#dfa768" stroke-width="2" d="M17 26l3 29h5l-3-30zm27-2 3 28h5l-3-29z"/>
  <circle cx="35" cy="39" r="10" fill="#172728" stroke="#e0a351" stroke-width="2"/>
  <path d="M35 30l2 7 6 2-6 2-2 7-2-7-6-2 6-2z" fill="#ffe8ab"/>
  <path d="M11 45q0 7 7 7m37-15v10l-17 2" fill="none" stroke="#ffcb7c" stroke-dasharray="2 2"/>
</svg>`

export function travelSlip(s: ProgressionState) {
  const active = currentPack(s)
  if (!active) return ''
  const saved = Object.entries(s.homestead.pegs ?? {}).find(([,v]) => samePack(active,v))
  const heading = saved ? 'Travel plan ' + numerals[Number(saved[0])] : 'Travel plans'
  const warning = packLimit(s, active)
  const lines = planLines(s,active).map((line,i) => line
    ? '<span><em>' + cardLabels[i] + '</em><span><b>' + line[0] + '</b>' +
      (i < 2 ? ' · ' + line[1] : '') + '</span></span>' : '').join('')
  return '<button type="button" class="tr-roll" data-note-open>' + buckle +
    '<span>' + heading + '</span><strong>Review ›</strong><span class="tr-lines">' + lines +
    '</span>' + (warning ? '<span class="tr-hold">Check plan · ' + warning + '</span>' : '') + '</button>'
}
