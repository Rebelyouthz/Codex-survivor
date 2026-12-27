import { cardEmblem } from './cardArt.ts'
import { CALLINGS, type CallingId } from './callings.ts'
import { isField, petSlot, type CardDefinition } from './combat.ts'
import { isAction } from './fieldActions.ts'
import { mediaFile } from './media.ts'
import { lootIcon } from './rewards.ts'

/** What the player sees in the hand. Ground effects can still consume an automatic slot. */
const terrain = new Set(['meteor', 'waterfall', 'rift', 'pyre', 'lodestar', 'hands', 'totem', 'hexes'])
export type CardType = 'manual' | 'auto' | 'environment' | 'passive'

export function cardType({ id, kind }: Pick<CardDefinition, 'id' | 'kind'>): CardType {
  if (kind === 'manual' || isAction(id) || petSlot(id) === 'Pet command' || id === 'slot-manual') return 'manual'
  if (isField(id) || terrain.has(id)) return 'environment'
  if (kind === 'power' || id === 'slot-automatic') return 'auto'
  return 'passive'
}

const guns = ['pistol', 'shotgun', 'rifle']
const paintings = [
  'aura', 'meteor', 'waterfall', 'lightning',
  'rift', 'nova', 'shock', 'electric-shot',
  'edge', 'tempo', 'stride', 'vital',
  'sun', 'storm', 'vamp', 'thorns',
] as const
type Painting = (typeof paintings)[number]

// The illuminated background should hint at the effect even before the emblem comes to rest.
const backgrounds: Record<Painting, string> = {
  aura: 'field viper momentum backtrace fetch-find second-wind',
  meteor: 'rocket flame pyre censer cinder-step firestorm ember-rite',
  waterfall: 'bell two-breaths winter-rite storm-tide harpoon',
  lightning: 'smg split watch-eye conductor tuningfork herald-rite',
  rift: 'hourglass ravens wing-guard undertow scavenger',
  nova: 'orbit frost cold-front shatterpoint glassgun',
  shock: 'quake fault last-rivet lode executioner',
  'electric-shot': 'machineGun pierce horizon still-hand opener',
  edge: 'foldbow blades scythe glass-path splinters windfall katana huntress-rite',
  tempo: 'sandclock lodestar stock supply-rounds slot-manual keeper-rite',
  stride: 'lead-home dodge tooth span nailer trail-nose',
  vital: 'overdrive frenzy cornered fell-joint reaver-rite',
  sun: 'sunspike sunbee flareguard hexes eclipse',
  storm: 'focus shard prism reserve-core convergence slot-passive',
  vamp: 'linger suture supply-health',
  thorns: 'totem hands mortar lantern slot-automatic singer-rite',
}
const colors: Record<Painting, string> = {
  aura: '#66ffc0', meteor: '#ff8535', waterfall: '#62c0ff', lightning: '#5d92ff',
  rift: '#bd6bff', nova: '#9eeaff', shock: '#de81ff', 'electric-shot': '#71d7ff',
  edge: '#70fff3', tempo: '#ffa645', stride: '#ffcf7e', vital: '#ff586c',
  sun: '#ffba3d', storm: '#da8bff', vamp: '#ff396b', thorns: '#b3e780',
}
const scenes = new Map<string, Painting>()
for (const scene of paintings) {
  for (const id of backgrounds[scene].split(' ')) scenes.set(id, scene)
}
const callingScenes: Record<CallingId, Painting> = {
  huntress: 'waterfall',
  herald: 'shock',
  reaver: 'vamp',
  keeper: 'stride',
  winter: 'nova',
  ember: 'sun',
  singer: 'aura',
}
for (const { id } of CALLINGS) {
  scenes.set(id, callingScenes[id])
  scenes.set(id + '-gift', callingScenes[id])
  scenes.set(id + '-oath', callingScenes[id])
}

function cell(scene: Painting) {
  const index = paintings.indexOf(scene)
  return ((index % 4) * 100) / 3 + '% ' + (Math.floor(index / 4) * 100) / 3 + '%'
}

/** A single URL shared by the hand, the reels and the atlas, even in the embedded edition. */
function gunSheet() {
  if (typeof document === 'undefined') return
  const root = document.documentElement.style
  if (root.getPropertyValue('--portrait-guns')) return
  let url = mediaFile('tablet-guns.png')
  // An embedded gun sheet exceeds Chromium's limit on CSS custom property values.
  if (url.startsWith('data:')) {
    const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))
    url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }))
  }
  root.setProperty('--portrait-guns', 'url("' + new URL(url, document.baseURI).href + '")')
}

/** Square artwork shared by camp, level offers and spinning reels. */
export function portraitMarkup(id: string, eclipse = false) {
  if (eclipse) id = 'eclipse'
  const gun = guns.indexOf(id)
  if (gun >= 0) {
    gunSheet()
    return `<span aria-hidden="true" class="card-portrait gun" style="--cell:${gun * 50}% center"></span>`
  }
  const painting = paintings.find((name) => id === name)
  if (painting) return `<span aria-hidden="true" class="card-portrait" style="--cell:${cell(painting)}"></span>`
  const calling = CALLINGS.find((c) => c.id === id || id.startsWith(c.id + '-'))
  const scene = scenes.get(id)
  if (!scene) return lootIcon(id)
  const color = calling?.tint ?? colors[scene]
  const crest = calling?.id === id
  const symbol = cardEmblem(id) ?? lootIcon(crest ? 'calling-' + id : id)
  return `<span aria-hidden="true" class="card-portrait relief${crest ? ' crowned' : ''}" style="--cell:${cell(scene)};--glow:${color}">${symbol}</span>`
}

export function paintPortrait(icon: HTMLElement, id: string, eclipse = false) {
  icon.innerHTML = portraitMarkup(id, eclipse)
  return guns.indexOf(id)
}
