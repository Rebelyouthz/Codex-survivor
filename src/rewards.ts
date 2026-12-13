import { glyph } from './icons.ts'

export type Reward = { key: string; label: string; amount: number; rarity?: string }

type Cue = 'drop' | 'slam' | 'fly' | 'store' | 'finish'

// All sound and movement share the same beat. A larger collection gets a faster cadence.
export function playReveals(count: number, cue: (step: Cue, index: number, beat: number) => void) {
  const beat = Math.round(Math.max(310, Math.min(880, 4800 / count)))
  const timers: ReturnType<typeof setTimeout>[] = []
  let finished = false
  function finish() {
    if (finished) return
    finished = true
    timers.forEach(clearTimeout)
    cue('finish', count, beat)
  }
  for (let i = 0; i < count; i++) {
    const at = i * beat
    if (i === 0) cue('drop', i, beat)
    else timers.push(setTimeout(() => cue('drop', i, beat), at))
    timers.push(
      setTimeout(() => cue('slam', i, beat), at + beat * 0.2),
      setTimeout(() => cue('fly', i, beat), at + beat * 0.49),
      setTimeout(() => cue('store', i, beat), at + beat * 0.92),
    )
  }
  timers.push(setTimeout(finish, beat * count + 180))
  return finish
}

// Faceted game pieces. No SVG ids or references, so a moving copy can coexist with its original.
function paint(color: string, d: string) {
  return `<path fill="#${color}" d="${d}"/>`
}
const shine = paint(
  'fffbd6',
  'M49 3l2 7 6 2-6 2-2 7-2-7-7-2 7-2zM11 40l1.5 4.5L17 46l-4.5 1.5L11 52l-1.5-4.5L5 46l4.5-1.5Z',
)
const gold =
  paint('ffa52b', 'M32 2 40 22 61 24 45 38 50 59 32 48 14 59 19 38 3 24 24 22Z') +
  paint('ffe78b', 'M32 2v29L3 24l21-2zM32 31l29-7-16 14-13 10zM32 31 14 59l5-21z') +
  paint('b34f1d', 'M14 59 32 31l18 28-18-11zM32 31l8-9 21 2z') +
  paint('fffbd1', 'M32 2l-4 23-25-1 21-2zM32 31l13 7 16-14z')

function ingot(base: string, mid: string, top: string, gleam: string) {
  return (
    paint(base, 'M3 32 32 9 53 13 61 31 32 55 3 48Z') +
    paint(mid, 'M3 32 30 39 32 55 3 48ZM30 39 53 13 61 31 38 50Z') +
    paint(top, 'M3 32 32 9 53 13 30 39Z') +
    paint(gleam, 'M3 32 32 9 53 13 33 12 23 23 10 34ZM15 35 41 11 46 12 22 37ZM30 39 53 13 38 33 32 55Z') +
    paint(base, 'M3 41l11 4 2-4 3 5 11 3 2 6-29-7z') +
    shine
  )
}

function log(x: number, y: number) {
  return `<g transform="translate(${x} ${y}) rotate(-28)">
    <path d="M0-10H29Q40 0 29 10H0Z" fill="#723723" stroke="#43251d" stroke-width="2"/>
    ${paint('c27035', 'M0-10H29Q34-8 34 0L17 2 21-1 10 3 0 1Z')}
    ${paint('f6ae57', 'M0-10H29L13-6H0ZM14 5L32 2 23 5Z')}
    <ellipse rx="9" ry="10" fill="#ffda88" stroke="#673a20" stroke-width="2"/>
    <path d="M1 3Q-2 3-2 0T1-3Q5-3 5 2T0 7Q-6 7-6 0T0-7M3-6L1-2" fill="none" stroke="#bb6d37" stroke-width="1.8"/>
    </g>`
}

const art: Record<string, string> = {
  wood:
    log(14, 43) +
    log(19, 28) +
    log(27, 49) +
    paint('313637', 'M30 11 34 9 52 47 47 50Z') +
    paint('9bb7a1', 'M29 12 32 10 50 48 47 50Z'),
  stone:
    paint('424358', 'M2 42 13 18 39 7 56 21 62 44 44 57 13 55Z') +
    paint('83899b', 'M2 42 13 18 34 26 26 46 13 55ZM34 26 56 21 48 37 26 46Z') +
    paint('c6cfd1', 'M13 18 39 7 56 21 34 26ZM2 42 13 18 17 30Z') +
    paint('fff3da', 'M13 18 39 7 26 19 34 26ZM28 44 33 26 56 21 36 29Z') +
    paint('626782', 'M26 46 48 37 44 57 34 55ZM55 35 61 44 53 49Z') +
    paint('a3b6c1', 'M6 48 16 42 24 47 19 54 11 54ZM45 55 50 43 57 39 61 46Z'),
  ore: ingot('39475f', '75869e', 'bed6df', 'f6fffe'),
  goldOre: ingot('b55720', 'ee9525', 'ffcf4f', 'fff6ba'),
  scrap:
    paint('454256', 'M4 35 19 13 44 9 60 33 50 51 24 61 9 52Z') +
    paint('a4502e', 'M13 17 19 6 33 15 57 7 62 22 48 26 20 48 3 31Z') +
    paint('ffb06a', 'M13 17 19 6 30 17 18 11ZM34 15 57 7 53 13Z') +
    '<g transform="translate(30 34) rotate(12)"><circle r="20" fill="none" stroke="#8da8b9" stroke-width="11"/><circle r="21" fill="none" stroke="#bce0e7" stroke-width="12" stroke-dasharray="9 7.5"/><circle r="15" fill="#203843" stroke="#496179" stroke-width="6"/><path fill="#f3e7ad" d="M0-13 12-6 12 6 0 13-12 6-12-6Z"/><circle r="7" fill="#964826"/></g>' +
    paint('fff1da', 'M6 25 13 15 20 14 10 24ZM25 9 34 8 34 11 25 13Z'),
  essence:
    paint('5e2ecc', 'M37 1Q44 14 38 27L51 17Q67 54 34 61 2 58 8 27L16 32Q12 18 37 1') +
    paint('ac61ff', 'M37 1Q25 23 32 33L51 17Q48 31 44 35 64 44 34 61 11 57 10 34L22 42Q11 19 37 1') +
    paint('f1aaff', 'M37 1Q15 20 28 37L43 25Q37 40 48 34 49 53 32 59 19 55 19 42L24 45Q6 21 37 1') +
    paint('fff6ff', 'M32 25 39 45 32 56 25 45Z') +
    shine,
  coins:
    [51, 42, 33]
      .map(
        (y) =>
          `<g transform="translate(23 ${y})"><rect y="-8" x="-19" width="38" height="14" rx="6" fill="#a75219"/><path fill="#f8a22a" d="M-17-8H17V1Q0 9-17 1Z"/><path fill="#ffe17b" d="M-12-4H-7V4H-12Z"/><ellipse cy="-7" rx="19" ry="7" fill="#ffdc61" stroke="#fff299" stroke-width="2"/></g>`,
      )
      .join('') +
    '<circle cx="41" cy="27" r="20" fill="#c66218"/><circle cx="40" cy="24" r="19" fill="#ffd34c" stroke="#fff9af" stroke-width="2"/><circle cx="40" cy="24" r="14" fill="#ea9124" stroke="#cc6a1e" stroke-width="2"/>' +
    paint('fff3a7', 'M40 11 49 24 40 37 31 24Z') +
    paint('ffd447', 'M40 11 40 24 49 24 40 37Z') +
    shine,
  xp: gold + paint('ffc040', 'M32 19 36 28 46 28 38 35 40 45 32 39 24 45 26 35 18 28 28 28Z') + shine,
  fragments:
    paint('5356c9', 'M27 1 43 11 23 56 10 22ZM48 24 60 29 55 46 27 61ZM4 42 10 35 18 57Z') +
    paint('559aff', 'M27 1 34 16 23 56 10 22ZM48 24 60 29 51 39 27 61ZM4 42 10 35 12 47Z') +
    paint('66f9ff', 'M27 1 43 11 34 16 10 22ZM16 21 24 18 23 56ZM48 24 60 29 47 34 27 61Z') +
    paint('e2ffff', 'M27 1 34 16 16 21ZM48 24 60 29 45 32Z') +
    shine,
  attribute:
    paint('087f6f', 'M4 29 32 3 60 29V44L32 25 4 44ZM4 49 32 30 60 49V61L32 44 4 61Z') +
    paint('48e7ac', 'M4 26 32 1 60 26V38L32 19 4 38ZM4 46 32 26 60 46V56L32 40 4 56Z') +
    paint('d6ffbd', 'M4 26 32 1V19L4 38ZM4 46 32 26V40L4 56Z') +
    shine,
  skill:
    paint('b9541e', 'M29 4 55 5 37 26 55 26 13 63 22 38 5 38Z') +
    paint('ffc24d', 'M29 1 55 1 32 22 50 22 13 60 22 34 5 34Z') +
    paint('fffab1', 'M29 1 43 1 23 29H37L13 60 22 34H5Z') +
    shine,
  heart:
    paint('8c1943', 'M32 15 42 6 55 10 62 22 59 34 32 60 4 33 2 21 10 9 23 7Z') +
    paint('f34660', 'M32 15 42 6 55 10 46 38 32 56 15 36 2 21 10 9 23 7Z') +
    paint('ff8d8a', 'M10 9 23 7 32 15 19 22 4 24ZM42 6 55 10 32 24 32 15Z') +
    paint('fff5c8', 'M28 20H36V28H44V36H36V44H28V36H20V28H28Z'),
  bag: `<g stroke-linejoin="round" stroke="#321f1e" stroke-width="1.5">
    <rect x="22" y="3" width="20" height="14" rx="6" fill="none" stroke="#c88845" stroke-width="4"/>
    <rect x="11" y="12" width="42" height="48" rx="9" fill="#683626"/>
    <rect x="3" y="32" width="13" height="22" rx="4" fill="#a75b34"/>
    <rect x="48" y="32" width="13" height="22" rx="4" fill="#a75b34"/>
    <path fill="#e49748" d="M3 39V34Q3 30 7 30H57Q61 30 61 34V39L49 42H15Z"/>
    <rect x="12" y="15" width="40" height="42" rx="7" fill="#b56431"/>
    <path fill="#783322" d="M12 30H52V42L32 48 12 42Z"/>
    <rect x="6" y="8" width="52" height="14" rx="6" fill="#376864"/>
    <path fill="#e59b51" d="M10 22Q32 17 54 22V31Q32 45 10 31Z"/>
    <path fill="#c66d34" d="M19 54V45L32 42 45 45V54Z"/>
    </g>
    ${paint('89cfab', 'M9 10Q32 6 55 10L56 14L51 12 8 14Z')}
    ${paint('ffd775', 'M10 22Q32 17 54 22V24Q32 20 10 25ZM11 30 29 35 53 30 32 39ZM13 51V35L15 41 15 52 20 55Z')}
    ${paint('773921', 'M15 7H21V32L18 37 15 32ZM43 7H49V32L46 37 43 32Z')}
    ${paint('ffd465', 'M14 16H22V22H14ZM42 16H50V22H42Z')}
    ${paint('4d3021', 'M16 18H20V20H16ZM44 18H48V20H44ZM32 25 42 35 32 46 22 35Z')}
    ${paint('ffca4a', 'M32 25 41 34 32 44 23 34Z')}
    ${paint('fff9bb', 'M32 25V34L23 34Z')}
    ${paint('256164', 'M32 29 37 34 32 39 27 34Z')}
    ${paint('9ffed2', 'M32 29 37 34 32 35 27 34Z')}`,
  egg:
    '<path fill="#f3d683" stroke="#996346" stroke-width="2" d="M32 3C10 3-7 61 32 61S54 3 32 3Z"/>' +
    paint('fbffcd', 'M32 3C19 3 9 23 14 43L25 48 32 39 44 43C57 32 40 3 32 3Z') +
    paint(
      '40927a',
      'M13 31 21 38 32 27 44 38 51 31V39L44 46 32 35 21 46 13 39ZM28 16 32 11 36 16 32 22ZM28 49 32 44 36 49 32 54Z',
    ),
  mossling:
    paint('387260', 'M3 4Q20 9 24 18H40Q44 9 61 4L54 35 61 43 32 60 3 43 10 35Z') +
    paint('fee2a4', 'M8 11 23 24 13 31ZM56 11 41 24 51 31ZM4 41 23 36H41L60 41 32 58Z') +
    paint('91d893', 'M8 33Q17 16 31 16 48 16 56 33L38 39 32 48 26 39Z') +
    paint('fff8cf', 'M5 41 20 33 32 48 44 33 59 41 32 50ZM32 20 36 26 32 36 28 26Z') +
    paint('1c2a30', 'M14 31 25 34 24 40 19 39ZM50 31 39 34 40 40 45 39ZM27 45H37L32 51Z') +
    paint('75e68b', 'M32 19Q20 22 17 10 29 9 32 19 30 5 46 2 44 16 32 19Z'),
  sparkwing:
    paint(
      'bc5824',
      'M32 23Q19 5 1 4L6 24 14 31 9 31 16 43 27 44 22 57 32 51 42 57 37 44 48 43 55 31 50 31 58 24 63 4Q45 5 32 23',
    ) +
    paint('ffb941', 'M27 27 3 7 9 23 20 31 11 30 18 40 30 42ZM37 27 61 7 55 23 44 31 53 30 46 40 34 42Z') +
    paint('fff0a1', 'M29 34 7 17 15 27 22 28ZM35 34 57 17 49 27 42 28ZM32 48 41 54 32 42 23 54Z') +
    paint('284361', 'M21 14 32 19 43 14 42 25 39 37 32 47 25 37 22 25Z') +
    paint('b2fff7', 'M23 23 30 26 29 30 26 29ZM41 23 34 26 35 30 38 29ZM32 30 35 34 32 38 29 34Z') +
    shine,
  armor:
    paint('26324c', 'M5 8 21 4 32 15 43 4 59 8 54 21 60 30 53 56 32 61 11 56 4 30 10 21Z') +
    paint('6396a9', 'M6 9 20 5 32 17 44 5 58 9 50 24 32 33 14 24ZM10 30 32 39 54 30 48 51 32 56 16 51Z') +
    paint('abdfdf', 'M20 5 32 17V33L14 24ZM10 30 32 39V56L16 51ZM44 5 58 9 47 10 32 17Z') +
    paint('3e5371', 'M9 35 32 44 55 35 51 41 32 48 13 41Z') +
    paint('ffd666', 'M32 20 39 28 32 37 25 28Z'),
  katana:
    paint('354360', 'M12 42 58 2Q59 16 47 28L24 50Z') +
    paint('75c9e6', 'M14 41 58 2 50 22 23 47Z') +
    paint('e1fffe', 'M58 2Q55 19 42 29L22 48 19 44Z') +
    paint('af4634', 'M2 54 15 40 24 48 10 62Z') +
    paint('ffda74', 'M8 37 12 33 31 51 27 55ZM2 55 5 52 13 59 10 62ZM8 49 11 46 19 53 16 56Z') +
    shine,
  gift:
    paint('ae3a31', 'M9 23H55V57H9Z') +
    paint('e75836', 'M5 18H59V30H5Z') +
    paint('ffca4e', 'M27 17H37V57H27ZM5 19H59V24H5ZM32 19Q4 19 14 6 22 0 32 19 40 0 50 6 60 19 32 19Z') +
    shine,
}

const aliases: Record<string, string> = {
  'wood-bundle': 'wood',
  'stone-bundle': 'stone',
  'ore-bundle': 'ore',
  'egg-mossling': 'egg',
  'egg-sparkwing': 'egg',
  attributePoints: 'attribute',
  skillPoints: 'skill',
  gold: 'coins',
  coin: 'coins',
  experience: 'xp',
  backpack: 'bag',
  chest: 'gift',
  fragment: 'fragments',
  pet: 'mossling',
  machineGun: 'machinegun',
}
const colors: Record<string, string> = {
  wood: '#fabb76',
  stone: '#c4e0ea',
  ore: '#a4ceee',
  scrap: '#e5bba0',
  essence: '#d8a4ff',
  goldOre: '#ffcb52',
  coins: '#ffdb69',
  xp: '#ffce76',
  fragments: '#84d8ff',
  attribute: '#86f7c4',
  skill: '#ffc063',
  heart: '#ff808b',
  mossling: '#92f59f',
  sparkwing: '#ffd888',
  'ember-rune': '#ff915a',
  'frost-rune': '#72d6ff',
  rift: '#be8cfd',
  nova: '#73eaff',
  frost: '#77d7f0',
  prism: '#cb8dff',
}

function canonical(key: string) {
  return Object.hasOwn(aliases, key) ? aliases[key] : key
}

const badges = new Set([
  'smg',
  'rifle',
  'pistol',
  'shotgun',
  'machinegun',
  'launcher',
  'prism',
  'frost',
  'rift',
  'nova',
  'ember-rune',
  'frost-rune',
  'optic',
  'magazine',
  'barrel',
  'wrap',
  'muzzle',
  'edge',
  'guard',
  'sheath',
])

export function lootIcon(key: string): string {
  const id = canonical(key)
  let piece = Object.hasOwn(art, id) ? art[id] : art.gift
  if (badges.has(id)) {
    const color = colors[id] ?? '#ffcd82'
    piece =
      paint('263349', 'M5 18 32 3 59 18V46L32 61 5 46Z') +
      `<path fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="2" d="M5 18 32 3 59 18V46L32 61 5 46Z"/>
        <g color="${color}">${glyph(id).replace('<svg ', '<svg x="11" y="11" width="42" height="42" ')}</g>` +
      paint('fff0b0', 'M32 2 36 6 32 10 28 6ZM32 54 36 58 32 62 28 58Z')
  }
  return `<svg class="loot-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${piece}</svg>`
}

const rarityTints: Record<string, [string, string]> = {
  common: ['Vanlig', '#ccdbdf'],
  uncommon: ['Ovanlig', '#8bf1ad'],
  rare: ['Sällsynt', '#78bcff'],
  epic: ['Episk', '#cd9aff'],
  legendary: ['Legendarisk', '#ffbc58'],
  relic: ['Relik', '#6bf6e5'],
  mythical: ['Mytisk', '#ff849c'],
}

// The pitch follows a D major pentatonic scale. The impact, bell and its echo all start
// from the actual visual cue, including on phones where the audio clock may resume late.
function soundtrack(enabled: boolean) {
  if (!enabled || typeof AudioContext === 'undefined') return
  let audio: AudioContext
  try {
    audio = new AudioContext()
    void audio.resume().catch(() => undefined)
  } catch {
    return
  }
  const master = audio.createGain()
  master.gain.value = 0.21
  master.connect(audio.destination)
  const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.2), audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function envelope(start: number, duration: number, gain: number) {
    const node = audio.createGain()
    node.gain.setValueAtTime(0.0001, start)
    node.gain.linearRampToValueAtTime(gain, start + 0.006)
    node.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    node.connect(master)
    return node
  }
  function tone(hz: number, duration: number, gain: number, delay = 0, target = hz, wave: OscillatorType = 'sine') {
    const start = audio.currentTime + delay
    const osc = audio.createOscillator()
    osc.type = wave
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(target, start + duration)
    osc.connect(envelope(start, duration, gain))
    osc.start(start)
    osc.stop(start + duration)
  }
  function swish(from: number, to: number, duration: number, gain: number) {
    const start = audio.currentTime
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, start + duration)
    const source = audio.createBufferSource()
    source.buffer = noise
    source.connect(filter).connect(envelope(start, duration, gain))
    source.start(start)
    source.stop(start + duration)
  }
  return {
    play(step: Cue, index: number) {
      if (audio.state !== 'running') return
      const note = 293.66 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][index % 8] / 12)
      if (step === 'drop') swish(1200, 4900, 0.16, 0.22)
      if (step === 'slam') {
        swish(3100, 200, 0.18, 0.6)
        tone(186, 0.24, 0.68, 0, 43)
        tone(note, 0.74, 0.35, 0.012, note, 'triangle')
        tone(note * 2.003, 0.48, 0.16, 0.024)
        tone(note * 3, 0.38, 0.066, 0.084)
      }
      if (step === 'fly') tone(note, 0.23, 0.09, 0, note * 2)
      if (step === 'store') {
        tone(220, 0.14, 0.47, 0, 87, 'triangle')
        tone(note * 2, 0.42, 0.22, 0.01)
        tone(note * 3, 0.28, 0.076, 0.045)
      }
      if (step === 'finish') {
        tone(146.83, 1.1, 0.36)
        for (const [i, hz] of [293.66, 369.99, 440, 587.33, 880].entries()) {
          tone(hz, 1.4, 0.21, i * 0.074)
          tone(hz * 2.001, 0.86, 0.055, i * 0.074 + 0.115)
        }
      }
    },
    close() {
      master.gain.setTargetAtTime(0, audio.currentTime, 0.012)
      setTimeout(() => void audio.close().catch(() => undefined), 64)
    },
  }
}

const compass = `<svg class="loot-compass" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <circle cx="100" cy="100" r="87" stroke-opacity=".55"/>
  <circle cx="100" cy="100" r="78" stroke-dasharray=".8 5.326" stroke-width="7"/>
  <circle cx="100" cy="100" r="71" stroke-opacity=".5"/>
  ${Array.from(
    { length: 8 },
    (_, i) => `<g transform="rotate(${i * 45} 100 100)">
    <path d="M75 26 100 12 125 26M92 16 100 4 108 16 100 28Z" stroke-width=".8"/>
    <path d="M100 8 104 16 100 24 96 16Z" fill="currentColor"/>
    <path d="M100 28 116 69 84 69Z" opacity=".3"/>
  </g>`,
  ).join('')}
</svg>`

const check =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m4 10 4 4 8-9"/></svg>'
const forward =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 4 6 6-6 6m8-12 6 6-6 6"/></svg>'
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10h15m-7-7 7 7-7 7"/></svg>'

function card(item: Reward) {
  const tile = document.createElement('li')
  const rarity = item.rarity?.toLowerCase() ?? ''
  const rank = Object.hasOwn(rarityTints, rarity) ? rarityTints[rarity] : null
  const key = canonical(item.key)
  const tint = rank?.[1] ?? (Object.hasOwn(colors, key) ? colors[key] : '#ffe3a3')
  tile.style.setProperty('--tint', tint)
  tile.innerHTML = `<div class="loot-piece">
    <span class="loot-art">${lootIcon(key)}</span>
    <strong></strong>
    <span class="loot-label"></span>
    ${rank ? `<small>${rank[0]}</small>` : ''}
    <i>${check}</i>
  </div>`
  const amount = tile.querySelector('strong')!
  amount.textContent = '+' + item.amount.toLocaleString('sv-SE')
  if (item.amount >= 10000) amount.classList.add('loot-large')
  // Swedish compounds otherwise wrap mid-syllable on small phones without a hyphenation dictionary.
  tile.querySelector('.loot-label')!.textContent = item.label.replace(
    /(Färdighets|Attribut|Gravita|tions|Kulsprute|Automat|Hagel|Raket|Precisions|Handtags|Gnister)(?=\p{L})/gu,
    '$1\u00ad',
  )
  tile.setAttribute('aria-hidden', 'true')
  return tile
}

function center(element: Element) {
  const box = element.getBoundingClientRect()
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width }
}

function spark(layer: HTMLElement, x: number, y: number, size: number, color: string) {
  const node = document.createElement('i')
  node.className = 'loot-spark'
  Object.assign(node.style, { left: x + 'px', top: y + 'px', width: size + 'px', color })
  layer.append(node)
  return node
}

function burst(layer: HTMLElement, anchor: Element, color: string, count: number) {
  const { x, y, width } = center(anchor)
  const wave = spark(layer, x, y, width, color)
  wave.className = 'loot-wave'
  wave.animate([{ transform: 'scale(.65)' }, { transform: 'scale(2)', opacity: 0 }], {
    duration: 440,
    easing: 'ease-out',
  }).onfinish = () => wave.remove()
  for (let i = 0; i < count; i++) {
    const angle = (i / count + Math.random() / count) * Math.PI * 2
    const radius = width * (0.65 + Math.random() * 0.6)
    const dx = Math.cos(angle) * radius
    const dy = Math.sin(angle) * radius
    const star = spark(layer, x, y, 4 + Math.random() * 11, i % 3 ? color : '#fff')
    star.animate(
      [
        { transform: `translate(${dx * 0.31}px,${dy * 0.31}px) scale(.3)`, opacity: 0 },
        { opacity: 1, offset: 0.14 },
        { opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px,${dy}px) rotate(110deg) scale(0)`, opacity: 0 },
      ],
      { duration: 400 + Math.random() * 380, easing: 'ease-out' },
    ).onfinish = () => star.remove()
  }
}

function fly(layer: HTMLElement, icon: HTMLElement, bag: HTMLElement, color: string, duration: number) {
  const from = center(icon)
  const to = center(bag)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const bend = Math.min(75, Math.hypot(dx, dy) * 0.24)
  const arc = [
    { transform: 'translate(0,0) scale(.95)' },
    { transform: `translate(${dx * 0.5 + (dx > 0 ? -bend : bend)}px, ${dy * 0.5 - bend}px) rotate(15deg) scale(1.15)` },
    { transform: `translate(${dx}px, ${dy}px) rotate(-24deg) scale(.2)` },
  ]
  for (let i = 5; i >= 0; i--) {
    const particle = spark(layer, from.x, from.y, i ? 20 - i * 2 : from.width, color)
    if (!i) {
      particle.className = 'loot-flight'
      particle.append(icon.cloneNode(true))
    }
    particle.animate(arc, {
      duration,
      delay: i * 12,
      easing: 'cubic-bezier(.36,.02,.72,.53)',
      fill: 'backwards',
    }).onfinish = () => particle.remove()
  }
}

export function revealRewards(title: string, items: Reward[], sound: boolean, done: () => void): void {
  if (!items.length) return done()
  const dialog = document.createElement('dialog')
  dialog.className = 'loot-reveal'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `<section class="loot-frame">
    <h2></h2>
    <div class="loot-hero">
      <div class="loot-dial" aria-hidden="true">
        ${compass}
        <div class="loot-bag">${lootIcon('bag')}</div>
        <span class="loot-seal">${check}</span>
      </div>
      <div role="status" class="loot-count"></div>
    </div>
    <ul class="loot-grid" aria-label="Belöningar" aria-busy="true"></ul>
    <button type="button" autofocus>Hoppa över ${forward}</button>
  </section><div class="loot-effects" aria-hidden="true"></div>`

  const button = dialog.querySelector('button')!
  const bag = dialog.querySelector<HTMLElement>('.loot-bag')!
  const layer = dialog.querySelector<HTMLElement>('.loot-effects')!
  const counter = dialog.querySelector<HTMLElement>('.loot-count')!
  const grid = dialog.querySelector('ul')!
  const tiles = items.map(card)
  grid.append(...tiles)
  if (tiles.length < 3) grid.classList.add('loot-few')
  if (tiles.length > 6) grid.classList.add('loot-many')
  dialog.querySelector('h2')!.textContent = title
  counter.textContent = `Insamlat 0 / ${items.length}`
  document.body.append(dialog)
  dialog.showModal()

  const music = soundtrack(sound)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let complete = false
  let skip = () => {}
  function onVisibilityChange() {
    // Avoid a backlog of simultaneous blasts after resuming a throttled tab.
    if (document.hidden) skip()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  function advance() {
    if (!complete) return skip()
    if (!dialog.open) return
    document.removeEventListener('visibilitychange', onVisibilityChange)
    music?.close()
    dialog.close()
    dialog.remove()
    done()
  }
  button.onclick = advance
  dialog.oncancel = (e) => {
    e.preventDefault()
    advance()
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.repeat && ['Escape', 'Enter', ' '].includes(e.key)) e.preventDefault()
  }

  function cue(step: Cue, index: number, beat: number) {
    if (!document.hidden) music?.play(step, index)
    if (step === 'finish') {
      complete = true
      dialog.classList.add('is-complete')
      for (const tile of tiles) tile.removeAttribute('aria-hidden')
      grid.setAttribute('aria-busy', 'false')
      grid.scrollTop = 0
      const scrollable = grid.scrollHeight > grid.clientHeight
      if (scrollable) grid.tabIndex = 0
      layer.replaceChildren()
      button.innerHTML = 'Fortsätt ' + arrow
      counter.textContent = scrollable ? `Insamlat ${items.length} / ${items.length}` : 'Allt insamlat'
      if (!reduced && !document.hidden) burst(layer, bag, '#ffdc85', 26)
      return
    }

    const tile = tiles[index]
    const icon = tile.querySelector<HTMLElement>('.loot-art')!
    const tint = tile.style.getPropertyValue('--tint')
    if (step === 'drop') {
      const row = tile.getBoundingClientRect()
      const box = grid.getBoundingClientRect()
      if (row.bottom > box.bottom) grid.scrollTop += row.bottom - box.bottom + 5
      else if (row.top < box.top) grid.scrollTop -= box.top - row.top + 5
      tile.style.setProperty('--fall', beat * 0.2 + 'ms')
      tile.classList.add('arrived')
    } else if (step === 'slam') {
      burst(layer, icon, tint, 11)
    } else if (step === 'fly') {
      fly(layer, icon, bag, tint, beat * 0.43)
    } else if (step === 'store') {
      tile.classList.add('stored')
      counter.textContent = `Insamlat ${index + 1} / ${items.length}`
      bag.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(6%) scale(1.18,.88)', offset: 0.16 },
          { transform: 'translateY(-8%) scale(.96,1.14)', offset: 0.48 },
          { transform: 'translateY(0)' },
        ],
        { duration: Math.min(440, beat), easing: 'ease-out' },
      )
      burst(layer, bag, tint, 13)
    }
  }
  if (reduced) cue('finish', items.length, 0)
  else skip = playReveals(items.length, cue)
}
