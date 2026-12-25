import { mediaFile } from './media.ts'
import { lootIcon } from './rewards.ts'

const cardPaint = [
  'aura',
  'meteor',
  'waterfall',
  'lightning',
  'rift',
  'nova',
  'shock',
  'electric-shot',
  'edge',
  'tempo',
  'stride',
  'vital',
  'sun',
  'storm',
  'vamp',
  'thorns',
]

/** The same atlas cell belongs to a card at camp and in the hand. */
export function paintPortrait(icon: HTMLElement, id: string, eclipse = false) {
  const gun = ['pistol', 'shotgun', 'rifle'].indexOf(id)
  const art = cardPaint.indexOf(id)
  if (gun >= 0) {
    icon.style.backgroundImage = 'url(' + mediaFile('tablet-guns.png') + ')'
    icon.style.backgroundPosition = gun * 50 + '% center'
    icon.style.backgroundSize = '300% 100%'
  } else if (art >= 0) {
    icon.classList.add('painted')
    icon.style.setProperty('--pos', ((art % 4) * 100) / 3 + '% ' + (Math.floor(art / 4) * 100) / 3 + '%')
  } else icon.innerHTML = lootIcon(eclipse ? 'eclipse' : id)
  return gun
}
