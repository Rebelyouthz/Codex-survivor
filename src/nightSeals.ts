import type { Room } from './homestead.ts'

// One ink stamp per room. The paper shows through the cut lines.
const marks: Record<Room,string> = {
  oven:'M8 26V17a9 9 0 0 1 18 0v9zm3 0v-8a6 6 0 0 1 12 0v8M17 24c-4-1-3-4-1-6l1-3 2 4q2 3-2 5M6 22h5m12 0h5M9 13l3 2m5-7v4m8 1-3 2',
  garden:'M16 28q4-6-2-12l-4-4M7 9q12-1 10 10Q7 19 7 9zm10 13q3-5 7-6M17 21q0-9 10-9 0 10-10 9M12 27q1-2 4-2t6 2M21 5v4m-2-2h4',
  loft:'M7 20L17 9l10 11M10 17v9h14v-9M10 20h14M14 20v-3h6v3m-6 3h6M20 5a5 5 0 0 0 9 4q-7 1-5-5a5 5 0 0 0-4 1',
  beacon:'M6 28q9-2 12 0t10 0M12 26l2-11m6 0 2 12M11 15h12m-10 0V9h8v6M12 9l5-4 5 4M6 9l5 2m-5 3 5-1m17-4-5 2m5 3-5-1m-6 9v-3',
}

export function printRoom(room: Room) {
  return `<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="17" cy="17" r="16" stroke-width="1.5"/><circle cx="17" cy="17" r="14" stroke-dasharray="2 1.8" stroke-width=".6"/>
    <path d="${marks[room]}" stroke-width="1.35"/></svg>`
}
