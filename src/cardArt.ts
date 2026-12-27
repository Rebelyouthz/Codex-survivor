/** The seven oaths are engraved on the same silver shield as their calling's jewel.
 * The smaller reward icons elsewhere reuse other upgrades, such as dodge for Snow Blind. */
const oaths: Record<string, string> = {
  // Long Draw. The string pulls the bow to its limit.
  'huntress-oath': 'M14 31 30 16V9L32 6 34 9V16L50 31 34 23V39H40L32 51 24 39H30V23Z',
  // Charged Air. Twin arcs above the bolt.
  'herald-oath': 'M15 16 26 19 24 23 14 21ZM49 16 38 19 40 23 50 21ZM32 9 21 32H30L26 49 43 26H34L39 9Z',
  // Thick Blood. The facets meet at the tip of a drop.
  'reaver-oath': 'M32 9C31 18 20 24 20 33A12 12 0 0 0 44 33C44 24 33 18 32 9ZM31 23Q18 36 31 41Q26 33 31 23Z',
  // Old Granite. A fissure through the mountain.
  'keeper-oath': 'M12 30 24 18 28 24 35 9 52 30 32 47ZM35 16 30 30H35L32 41 41 27H36Z',
  // Snow Blind. A glacial eye.
  'winter-oath': 'M10 28Q32 5 54 28Q32 51 10 28ZM32 20A8 8 0 1 0 32 36 8 8 0 1 0 32 20ZM29 28 32 22 35 28 32 34ZM32 10 27 16 32 14 37 16ZM32 46 27 40 32 42 37 40Z',
  // Kindling. The last spark between two flames.
  'ember-oath': 'M34 9Q32 18 40 25L44 20Q51 38 35 46Q41 38 32 29Q24 38 29 46Q12 39 22 19L25 28Q25 16 34 9Z',
  // Borrowed Time. A winged hourglass.
  'singer-oath': 'M13 18 21 20 26 31 15 24ZM51 18 43 20 38 31 49 24ZM21 13H43V18L35 28 42 39V43H22V39L29 28 21 18ZM26 18 32 26 38 18ZM26 39H38L32 35Z',
}

const overdrive = `<path fill="#862515" d="M32 2 58 16 56 41 32 62 8 41 6 16Z"/>
  <path fill="#ff7836" d="M32 2 58 16 49 38 32 54 15 38 6 16Z"/>
  <path fill="#ffcd55" d="M32 2 58 16 49 19 32 12 15 19 6 16ZM32 54 48 36 56 31 55 42 32 62 9 42 8 31 16 36Z"/>
  <path fill="#541127" d="M32 9 51 19 47 36 32 51 17 36 13 19Z"/>
  <path fill="#fff5c3" d="M32 12 47 32 36 27V39L32 45 28 39V27L17 32Z"/>
  <path fill="#ffb434" d="M32 12 47 32 36 27 32 21V45L28 39V27L17 32Z"/>`

export function cardEmblem(id: string) {
  if (id === 'overdrive') return `<svg viewBox="0 0 64 64">${overdrive}</svg>`
  if (!Object.hasOwn(oaths, id)) return
  return `<svg viewBox="0 0 64 64">
    <path fill="#927247" d="M32 1 61 12 56 39 32 63 8 39 3 12Z"/>
    <path fill="#fff5cb" d="M32 1 61 12 53 15 32 8 11 15 8 39 3 12Z"/>
    <path fill="#f3bd71" d="M8 39 15 36 32 52 49 36 56 39 32 63Z"/>
    <path fill="#121224" d="M32 6 55 15 51 36 32 55 13 36 9 15Z"/>
    <path fill="var(--glow)" opacity=".28" d="M32 6 55 15 51 36 32 55Z"/>
    <path fill="var(--glow)" fill-rule="evenodd" d="${oaths[id]}"/>
    <path fill="#fff9db" d="M32 52 35 56 32 60 29 56Z"/>
  </svg>`
}
