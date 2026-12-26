import './style.css'
import './rewards.css'
import './atlas.css'
import './viewport.css'
import './buttons.css'
import './zero.css'
import './workshop.css'
import './regalia.css'
import './desk.css'
import './hand.css'
import './tablet.css'
import { CARDS, EXTRAS, MANUALS, ARMS, CombatSim, type CardChoice } from './combat.ts'
import { handCard, inspectTablet, spinHand } from './tablet.ts'
import { sealCard } from './presentation.ts'
import { worth } from './deal.ts'
import { mediaFile } from './media.ts'
import { AudioAssets } from './audioAssets.ts'

const grid = document.querySelector<HTMLElement>('.tablets')!
const replay = document.querySelector<HTMLButtonElement>('#replay')!
const another = document.querySelector<HTMLButtonElement>('#another')!
const mute = document.querySelector<HTMLButtonElement>('#mute')!
const caption = document.querySelector<HTMLElement>('.try-info')!
const hands = [
  ['pistol', 'meteor', 'vital'],
  ['pistol', 'meteor', 'lightning', 'vital'],
  ['rift', 'meteor', 'lightning'],
  ['aura', 'waterfall', 'nova'],
  ['pistol', 'shotgun', 'rifle'],
]
const run = new CombatSim({ seed: 321, profileLevel: 9 })
let hand = 0,
  busy = false,
  muted = false
const calm = matchMedia('(prefers-reduced-motion: reduce)')
let assets: AudioAssets | undefined, context: AudioContext | undefined
async function sound() {
  if (muted) return
  if (!context) {
    context = new AudioContext()
    assets = new AudioAssets(context, context.destination)
  }
  await context.resume()
  await assets!.warm(['tablet-land', 'tablet-choose', 'tablet-turn', 'tablet-dust'])
}
const audio: Parameters<typeof spinHand>[1] = {
  tablet(kind, grade = 0) {
    if (kind === 'skip') return assets?.stopGroup('tablet-turn')
    if (!muted)
      assets?.effect('tablet-' + kind, { land: 0.48, turn: 0.72, choose: 0.86, dust: 0.63 }[kind], 0.04, false, {
        group: 'tablet-' + kind,
        voices: 2,
        delay: kind === 'dust' ? 0.085 : 0,
        rate: kind === 'land' ? 1.08 - grade * 0.044 : 1,
      })
  },
}
let skip = () => {}
function deal(animate = false) {
  skip()
  grid.replaceChildren()
  caption.textContent = 'Tryck på ett kort för detaljer. Inget sparas.'
  grid.dataset.count = String(hands[hand]!.length)
  hands[hand]!.forEach((id, i) => {
    run.cardLevels[id] = [0, 1, 0, 0][i]!
  })
  hands[hand]!.forEach((id, i) => {
    const def = [...CARDS, ...EXTRAS, ...MANUALS, ...ARMS].find((d) => d.id === id)!
    const level = [0, 1, 0, 0][i]!
    const card: CardChoice = {
      ...def,
      level,
      nextLevel: level + 1,
      rarity: (['Common', 'Epic', 'Rare', 'Uncommon'] as const)[i]!,
    }
    card.worth = worth(card)

    const button = handCard(card, run, {})
    button.onclick = async () => {
      if (busy) return
      if (grid.querySelector('.spinning')) return skip()
      busy = true
      try {
        const warm = sound()
        const inspection = inspectTablet(card, run, {}, button)
        document.querySelector('.tablet-info button[value=take]')!.textContent = 'Prova valet'
        if (!(await inspection)) return
        await warm
        replay.disabled = another.disabled = mute.disabled = true
        audio.tablet('choose')
        audio.tablet('dust')
        await sealCard(button)
        deal()
        caption.textContent = 'Du valde ' + card.title + '. Spela igen eller prova nästa hand.'
      } finally {
        busy = false
        replay.disabled = another.disabled = mute.disabled = false
      }
    }
    grid.append(button)
  })
  if (animate) skip = spinHand([...grid.children] as HTMLElement[], audio, calm.matches)
}
grid.style.setProperty('--plates', 'url("' + new URL(mediaFile('tablets.png'), document.baseURI).href + '")')
async function play(next: boolean) {
  if (busy) return
  if (grid.querySelector('.spinning')) return skip()
  busy = true
  try {
    await sound()
    if (next) hand = (hand + 1) % hands.length
    replay.textContent = 'Spela igen'
    deal(true)
  } finally {
    busy = false
  }
}
replay.onclick = () => play(false)
another.onclick = () => play(true)
mute.onclick = () => {
  if (busy) return
  if (grid.querySelector('.spinning')) return skip()
  muted = !muted
  mute.textContent = muted ? 'Ljud av' : 'Ljud på'
  mute.setAttribute('aria-pressed', String(muted))
  if (assets) assets.buses.effects.gain.value = muted ? 0 : 1
}
deal()
