import type { CombatEvent, PowerEffectId, WeaponId } from './combat.ts'
import { directWeapon } from './impactMotion.ts'

// Which way the force runs through a skeleton. Independent of surface
// element: a burning stone still comes from above, an icy geyser from below.
// 'local' leaves choreography to the dedicated weapon/edge/catch in ContactMotion.
type Path = 'local' | 'overhead' | 'upthrow' | 'push' | 'draw' | 'sweep' | 'hook' | 'snare' | 'point' | 'shrivel' | 'surge'

export const powerPaths = {
  knifeflight:'point', stormlash:'hook', fusepot:'push', skyaxe:'overhead',
  stormheron:'local', saltspire:'local', ghostbow:'point', ramshead:'push',
  glassharp:'surge', stonehail:'overhead', dustdevil:'draw', waspnest:'point',
  sunwheel:'sweep', bonefan:'point', frostchain:'draw', scarab:'snare',
  emberkite:'overhead', hailwheel:'sweep', thornshot:'point', voltlance:'point',
  gravechoir:'shrivel', firefault:'upthrow', glacialrift:'upthrow', briarwell:'snare',
  thunderhead:'overhead', twinfall:'overhead', razorwing:'hook', soulfang:'draw',
  tidefork:'point', voidloom:'draw', cindercoil:'sweep', bloodmill:'sweep',
  redtithe:'draw', floodgate:'push', nightveil:'shrivel', blightpool:'shrivel',
  prismray:'surge', bramble:'snare', geyser:'upthrow', sundial:'sweep', mire:'snare',
  avalanche:'overhead', lodestar:'overhead', sandclock:'shrivel', sunbee:'point',
  ravens:'hook', hands:'snare', totem:'surge', hexes:'shrivel', bell:'push',
  quake:'upthrow', pyre:'upthrow', orbit:'sweep', blades:'local', scythe:'local',
  meteor:'overhead', waterfall:'overhead', rift:'draw', aura:'sweep', nova:'push',
  lightning:'overhead', shock:'surge',
} as const satisfies Record<PowerEffectId, Path>

const weapons = {
  // Guns, bows and blade gestures have an anatomical delivery in ContactMotion.
  pistol:'local', rifle:'local', smg:'local', machineGun:'local', revolver:'local',
  arcfork:'local', sunjaw:'local', thornjack:'local', flaregun:'point',
  needler:'local', slugger:'push', repeater:'local', nailer:'local', railgun:'local',
  keelbolt:'local', cinderlock:'local', hornetgun:'local', glacerifle:'local',
  viper:'local', sawthorn:'hook', veindrinker:'local', tidecoil:'push',
  wraithbell:'shrivel', cindermaw:'local', shotgun:'local', blunderbuss:'local',
  saltshot:'local', shard:'local', frost:'local', longbow:'local', crossbow:'local',
  foldbow:'local', harpoon:'local', sunspike:'local', katana:'local', chakram:'sweep',
  sun:'sweep', censer:'overhead', rocket:'push', mortar:'overhead', prism:'surge',
  glassgun:'point', flame:'surge', storm:'surge', lantern:'shrivel',
} as const satisfies Record<WeaponId, Path>

export function impulsePath(e: Partial<CombatEvent>, weapon = directWeapon(e)): Path {
  if (e.lingering) return 'local'
  const path = e.powerId ? powerPaths[e.powerId] : weapon && weapons[weapon]
  // Outside the landing zone the shock front arrives side-on.
  if (path === 'overhead' && (e.blastRadiusFraction ?? 0) > .62) return 'push'
  if (path) return path
  switch (e.source) {
    case 'rockfall': return 'overhead'
    case 'timber': return 'sweep'
    case 'nails': return 'point'
    case 'pet': return e.element === 'electric' ? 'surge' : 'hook'
    case 'round-arc': case 'twin': case 'mirror': return 'surge'
    case 'bloom': case 'level': case 'counter': case 'garb': case 'explosion': return 'push'
    case 'pool': case 'embers': return 'shrivel'
    default: return 'local'
  }
}
