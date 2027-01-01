import type { AudioAssets } from './audioAssets.ts'
import type { CombatEvent } from './combat.ts'
import { isFieldWeapon, type FieldWeapon } from './fieldWeapons.ts'

const powerMix: Record<string,number> = {
  sunwheel:.43, bonefan:.39, frostchain:.48, scarab:.27, prismray:.38,
  bramble:.38, geyser:.44, sundial:.37, mire:.34, avalanche:.54,
  emberfan:.51, rimegate:.66, boltstep:.49, witchfire:.54, starfall:.59,
  runeshell:.32, galeheart:.36, wildspark:.26, crossbrand:.29, edgewatch:.22,
}
const volume: Record<FieldWeapon, number> = {
  longbow:.59, crossbow:.64, blunderbuss:.75, revolver:.65, railgun:.68, chakram:.43, repeater:.71,
  arcfork:.46, sunjaw:.76, thornjack:.62,
  flaregun:.7, needler:.35, slugger:.73,
}
const reload: Partial<Record<FieldWeapon,string>> = {
  arcfork:'cell', sunjaw:'cylinder', thornjack:'windlass',
  longbow:'nock', crossbow:'windlass', revolver:'cylinder', railgun:'cell', slugger:'cell', flaregun:'cylinder', needler:'nock',
}
// The Constellation guns recut existing takes. Map before enumerating assets
// so no synthetic name ever becomes a network request.
const repitches: Partial<Record<FieldWeapon,[string,number]>> = {
  arcfork:['fx-railgun',1.31], sunjaw:['fx-blunderbuss',.87], thornjack:['fx-crossbow',.82],
}
export const fieldClips = [
  'draw','bow-light','bow-full','bow-flight','bow-volley',
  'knife-pass','axe-pass','axe-strike','stormlash','fuse-pin','fuse-blast','ram-strike',
  'glassharp','stonehail','dustdevil','waspnest','earthdrum','greenward',
  ...Object.keys(volume).filter(k=>k!=='longbow' && !Object.hasOwn(repitches,k)), ...new Set(Object.values(reload)), ...Object.keys(powerMix),
].map(id=>'fx-'+id)

export function fieldSample(id: FieldWeapon, count = 1, force = 16, special = false) {
  if (id !== 'longbow') return repitches[id]?.[0] ?? 'fx-'+id
  return special || force >= 20 || count >= 5 ? 'fx-bow-full' : 'fx-bow-light'
}

export function fieldReload(id: FieldWeapon) {
  const kit = reload[id]
  return kit && 'fx-'+kit
}

type Player = Pick<AudioAssets,'effect'>
/** One string release per nock. The second layer is a single fly-by even
 * with a fully upgraded volley. Never enqueue late sounds for past shots. */
export function fieldShot(assets: Player, id: FieldWeapon, count = 1, force = 16, special = false) {
  const full = special || force >= 20 || count >= 5
  const bow = id==='longbow'
  const sample = fieldSample(id,count,force,special)
  const rate = (repitches[id]?.[1] ?? 1) * (special ? .89 : 1) * (.965 + Math.random()*.07)
  const played = assets.effect(sample,volume[id]*(special ? 1.1 : 1),.038,false,
    { group:id, voices:3, rate })
  if (bow || id==='crossbow' || id==='thornjack') {
    const spread = count>1
    assets.effect(spread?'fx-bow-volley':'fx-bow-flight',spread ? .26 : .19,.09,false,{
      group:'flight', voices:2, delay:full ? .048 : .063,
      rate:rate*(.88 + Math.min(.25,force*.006)+Math.min(.11,count*.012)),
    })
  }
  return played
}

export function fieldCue(assets: Player, e: CombatEvent) {
  if (e.type==='power') {
    const key = e.powerId ?? e.source
    if (!key || !Object.hasOwn(powerMix,key)) return false
    // Environmental bursts sound at the visible impact. A travelling
    // weapon speaks on launch, then leaves every hit to the shared thump.
    const impact = key==='bramble'||key==='geyser'||key==='sundial'||key==='mire'||key==='avalanche'
    if (e.powerPhase && impact !== (e.powerPhase==='impact')) return true
    return assets.effect('fx-'+key,powerMix[key],.14,true,{group:key,voices:2})
  }
  if (!isFieldWeapon(e.weapon)) return false
  if (e.type==='drawBow') return assets.effect('fx-draw',.19,.13,true,{group:'string',voices:1})
  if (e.type==='attack'||e.type==='special')
    return fieldShot(assets,e.weapon,e.volleySize,e.shotForce,e.type==='special')
  const kit = fieldReload(e.weapon)
  if (kit && (e.type==='reload'||e.type==='loaded')) {
    if (e.type==='reload') assets.effect(kit,.49,.21,true,{group:'mechanism',voices:1})
    return true
  }
  return false
}
