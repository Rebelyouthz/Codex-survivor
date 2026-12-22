// One game hour per ten seconds in the hideout. Pause outside the biome.
export const DAY_SECONDS = 240
export function campHour(seconds: number) {
  return (14 + (seconds * 24) / DAY_SECONDS) % 24
}
export function daylight(hour: number) {
  const x = Math.max(0, Math.min(1, (7.5 - Math.abs(hour - 12)) / 3))
  return x * x * (3 - 2 * x)
}
export function dayName(hour: number) {
  return hour < 4.5 || hour >= 19.5 ? 'NIGHT' : hour < 7.5 ? 'DAWN' : hour < 16.5 ? 'DAY' : 'DUSK'
}
