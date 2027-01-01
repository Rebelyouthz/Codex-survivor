// Independent 32-unit silhouettes for HUD buttons. The enamel inlay below
// reuses their exact outline at the 64-unit resolution of loot popups.
type Enamel = readonly [hue: string, silhouette: string, inlay: string]
const red = '#ee525c', jade = '#45d5be', tide = '#55caff', violet = '#bc83ff', orange = '#ff9c40'
export const crest = {
  knifeflight:['#91d5f7','M16 1 19 10 17 20H15L13 10ZM3 6 10 11 13 23 7 19ZM29 6 22 11 19 23 25 19Z','M12 19h8M16 20v10M8 21l3 6M24 21l-3 6'],
  stormlash:[violet,'M3 27 9 18 13 21 6 30ZM11 18C7 3 26-2 28 11S12 27 15 13Q17 8 21 12','M21 5l-7 11 6-1-3 11 10-15-6 2Z'],
  fusepot:[orange,'M13 11 12 7 19 4 22 9A11 11 0 1 1 13 11Z','M17 5Q15 1 22 3T29 5M8 19 14 13l8 3 1 8-8 3ZM16 14l-2 12M9 21l13-3'],
  skyaxe:['#d69357','M4 28 22 3 25 6 8 30ZM16 8Q28 4 30 21Q26 18 18 22L20 13Z','M20 6 26 11 23 14 17 9ZM21 20Q25 16 28 17M9 24l5 3'],
  stormheron:[tide,'M2 5Q15 6 16 15L23 10 31 12 23 14 17 20 12 28 13 19 5 15 9 14 3 10 7 11Z','M8 9 14 14M18 16 23 12M8 20 4 24 9 23 5 30 14 21'],
  saltspire:['#94d4ed','M14 4 18 2 21 9 17 25 12 23ZM3 12 8 10 12 24 5 21ZM22 15 30 8 28 21 19 26Z','M16 7 17 10 15 20M6 13 9 19M27 13 23 20M3 27 13 29 28 26'],
  hawkeye:['#ffbc54','M2 9Q14 2 30 7L22 11Q16 24 7 13ZM9 20 16 23 25 16 16 29Z','M10 10Q15 6 20 10Q16 18 10 10ZM17 10l-2 2M8 24l4 4'],
  ghostbow:[jade,'M4 3C13 6 7 10 16 12L19 15C22 23 27 19 29 28L22 30C23 21 15 23 13 16 8 10 7 12 2 10Z','M4 4 6 26 28 28M6 26 28 4M18 5 29 3 26 14 24 8Z'],
  ramshead:['#d7923a','M11 11C10-2-2 5 3 15L9 18 7 12 12 17 13 25 16 29 19 25 20 17 25 12 23 18 29 15C34 5 22-2 21 11L16 8Z','M11 14l4 4M21 14l-4 4M15 24h2M4 12Q4 6 8 9M28 12Q28 6 24 9'],
  glassharp:['#ac9bff','M5 5Q13 11 24 3L29 9 24 29H11Q1 24 5 5ZM9 11Q8 23 15 24L21 23 24 8Z','M12 12v9M16 12v12M20 10v12M3 28h25M23 3l2 5'],
  stonehail:['#93877a','M4 9 11 3 21 6 20 13 12 17 5 15ZM16 20 23 14 30 20 26 27 18 29ZM2 24 8 20 13 26 9 30Z','M5 10 12 9 18 14M12 9 14 4M16 21 23 21 27 18M23 21 20 28'],
  dustdevil:['#e8ae63','M3 6Q15 1 30 6L23 10Q11 16 3 6ZM6 13Q14 17 25 12Q19 22 9 18ZM12 21 21 19 17 25 20 29 11 26Z','M9 7 23 6M5 22l3 2M24 21l4-3'],
  waspnest:['#b8d84c','M10 15C-1 7 1 23 12 20L16 29 20 20C31 23 33 7 22 15L19 8H13Z','M10 14h12M12 19h8M14 23h4M12 8 9 4M20 8l3-4'],
  sawthorn:[red,'M2 24 11 15l1-4 3 1L25 2l4 4L13 22l-5 7Z','M14 23l4 1 1-4 4 1 1-4 4-1-2-7Q24 17 14 23Z'],
  veindrinker:[red,'M5 11 25 3l3 6-11 5-2 5-2 10H4L7 17Z','M14 15 18 27l1-11 5 5-1-10ZM8 12l5-2 2 4-5 2Z'],
  tidecoil:[tide,'M2 19 14 7l4 1 4-5 7 7-5 5-1 4-12 9Z','M7 16Q21 11 16 24M11 12Q24 8 20 20M4 23l4 5-6 2Z'],
  wraithbell:[violet,'M3 25 15 12 16 5 29 18 21 17 9 30Z','M18 7Q16 1 23 5L28 10Q32 17 25 15ZM10 18l4 5-7 1Z'],
  cindermaw:[orange,'M2 22 17 6l12 12-14 3-9 9Z','M12 14l-2-9 9 2 6-5-2 8 7 1-3 6-5-2-2 4ZM5 22l8-5'],
  razorwing:[red,'M3 3Q4 14 16 17Q28 14 29 3L30 15l-5 4 1 4-10-2-10 2 1-4-5-4Z','M5 9 24 29M27 9 8 29'],
  soulfang:[jade,'M2 6l10 2-3 17ZM30 6 20 8l3 17Z','M16 14Q6 28 16 29Q26 28 16 14Z'],
  tidefork:[tide,'M16 30V2l-4 6 4-2 4 2ZM5 7v7l11 6 11-6V7','M1 10l4-7 5 7ZM22 10l5-7 4 7ZM11 23h10'],
  voidloom:[violet,'M16 1 29 10 26 24 16 30 5 24 3 10ZM4 10l23 13M28 10 5 24M16 2v28','M16 8l7 7-7 7-7-7Z'],
  cindercoil:[orange,'M16 2q-8 9 2 12c12 5 5 14-4 11C-5 19 12 6 22 8c14 4 8 22-4 22Q1 30 6 15Z','M17 7l6-4 4 7-8 3Z'],
  bloodmill:[red,'M4 4l8 3L19 1v6l10-2-3 8 5 6-8 1 2 8-9-3-7 6v-8l-8 1 5-9Z','M11 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0'],
  redtithe:[red,'M5 9H27Q26 20 16 21Q6 20 5 9ZM16 21v7M9 29h14','M16 2Q5 16 16 16T16 2Z'],
  floodgate:[tide,'M2 25V5H9V16M23 16V5H30V25M10 9H22V19H10Z','M2 27q5-6 10-2t9 0 9 0M3 21l8-1 6 2 12-3'],
  nightveil:[violet,'M16 2a14 14 0 1 0 .1 0ZM16 7a9 9 0 1 1-.1 0Z','M14 6 16 1 18 6 23 8 17 10 16 16 14 10 8 8Z'],
  blightpool:['#a4de54','M3 17H29Q27 30 16 30T3 17ZM6 14H26M6 22 1 18M26 22 31 18','M13 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 12l4-6 3 6ZM23 11l2-4 4 4Z'],
  'scarlet-thread':[red,'M2 30 21 5Q29-2 29 4L26 10Z','M26 5C2 4-4 20 15 17S33 28 17 28'],
  'hollow-heart':[red,'M16 29C-13 7 9-1 16 8 24-1 45 7 16 29Z','M17 10q8 6 0 12l4-7-11 3Z'],
  rimeheart:[tide,'M16 30 2 10 9 3l7 6 7-6 7 7Z','M16 8v22M3 11l13 6 13-6M6 20l10-4 10 4'],
  'drowned-pearl':[jade,'M2 15Q16 31 30 15L25 26 16 30 7 26Z','M8 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0'],
  'witch-oath':[violet,'M5 3 29 6 25 30 2 26Z','M16 7l5 15-12-9 15 2-14 6Z'],
  'nacre-plate':[jade,'M3 6l7-4 6 6 6-6 7 4-3 9-4-2 3 14-9 3-9-3 3-14-4 2Z','M7 8l9 6 9-6-9 15Z'],
  'nacre-scale':[jade,'M7 3h18l3 25-8 1-4-17-4 17-8-1Z','M7 7h18M6 14l6 4M26 14l-6 4'],
  'nacre-boots':[jade,'M3 4H12V18L17 23V29H4ZM18 3H27L26 17 31 21V26H20Z','M4 8l8 4M18 7l8 4M6 23h7M22 20h5'],
  'nacre-shell':[jade,'M3 4l13 9L29 4M16 30 3 17q13-9 26 0Z','M8 15l8 15V14l1 14 7-13Z'],
  'nacre-pearl':[jade,'M4 18a12 12 0 1 0 24 0 12 12 0 1 0-24 0','M8 8l8-6 8 6-8 9Z'],
  'nacre-tears':[jade,'M9 4C-7 34 25 33 9 4ZM23 4C7 33 39 34 23 4Z','M4 6l5-4 5 4M18 6l5-4 5 4'],
  'lind-swell':[tide,'M2 11h7l4-5h10l6 4v12l-6 4H13l-4-5H2Z','M20 6v20M12 12 5 15l8 4 5-4Z'],
  'mork-reef':[red,'M4 4h16Q20 18 29 23l-11 7Q5 21 4 4Z','M5 9 19 8M7 15l13-3M11 21l11-5'],
  'svale-echo':[violet,'M2 17 21 3l9 12-18 15Z','M9 12l7 12M14 9l7 11M19 6l7 10'],
} as const satisfies Record<string,Enamel>

export function relief([hue, outline, detail]: Enamel) {
  return `<g transform="scale(2)" stroke-linejoin="round" stroke-linecap="round"><path fill="#101825" stroke="#0c121f" stroke-width="4" d="${outline}"/><path fill="${hue}" stroke="#fdd08c" stroke-width="1.25" d="${outline}"/><path fill="#143044" stroke="#163047" stroke-width="3" d="${detail}"/><path fill="${hue}" stroke="#fff4d5" stroke-width="1.35" d="${detail}"/></g>`
}
