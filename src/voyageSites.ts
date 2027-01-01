import { SOCOTRA, isAerie } from './aerie.ts'
import { isStation, giftAt } from './farStations.ts'
import { jettyGuide } from './crewGuide.ts'
import type { Campaign } from './campaign.ts'
import type { Biome } from './world.ts'
import { offsetFor, rescued } from './voyage.ts'

export type Work = 'align' | 'vent' | 'defend' | 'drift' | 'pulse' | 'draw' | 'listen' | 'sweep' | 'lift' | 'tune' | 'knock' | 'prism' | 'triangulate'
type Signal = readonly [title: string, work: Work]
type Site = {
  title: string
  location: string
  coordinate: string
  biomes: readonly [Biome, Biome, Biome]
  places: readonly [string, string, string]
  gates: readonly [string, string]
  signals: readonly [Signal, Signal, Signal]
  lead: string
}

// Fixed order is shared with the navigation survey, the Keepers, the nine
// minutes of radio traffic and the objects that return to the Cabin.
export const sites: readonly Site[] = [
  {
    title: 'The Ninth Shadow',
    location: 'Callanish · Isle of Lewis',
    coordinate: '58°12′ N',
    biomes: ['salisbury', 'salisbury', 'salisbury'],
    places: ['Copper Moor', 'The Peat Cut', 'The Stone Clock'],
    gates: ['Follow the cut', 'Cross the meridian'],
    signals: [['Line up the stones', 'align'], ['Lift the black box', 'draw'], ['Read the ninth shadow', 'drift']],
    lead: 'An SOS rattles the compass on Liv’s windowsill. The call is nine minutes old. The ship vanished twenty-six years ago.',
  },
  {
    title: 'A Pocket of Air',
    location: 'Derinkuyu · Cappadocia',
    coordinate: '38°22′ N',
    biomes: ['gobekli', 'quarry', 'vault'],
    places: ['Chimney Valley', 'The Ventilation Shaft', 'The Lower Refuge'],
    gates: ['Descend the shaft', 'Pass the millstone door'],
    signals: [['Find the whistle', 'listen'], ['Vent the shaft', 'vent'], ['Hold the air pump', 'defend']],
    lead: 'A little boy has been counting his breaths beneath a stone door. He knows the call sign of Rescue Nine.',
  },
  {
    title: 'A Hull in the Lava',
    location: 'Surtsey · Vestmannaeyjar',
    coordinate: '63°18′ N',
    biomes: ['abbey', 'blakulla', 'quarry'],
    places: ['Basalt Sound', 'The Red Fissure', 'Steam Exchange'],
    gates: ['Cross the black shelf', 'Reach the condenser'],
    signals: [['Free the towline', 'draw'], ['Cool the open seam', 'vent'], ['Match the current', 'pulse']],
    lead: 'White letters in reverse, burnt into the basalt. Follow the mark of a rescue boat through the rock.',
  },
  {
    title: 'Light Facing Inland',
    location: 'Visby · Gotland',
    coordinate: '57°38′ N',
    biomes: ['quarry', 'salisbury', 'abbey'],
    places: ['The Sea Wall', 'Abbey of Roses', 'The Missing Lantern'],
    gates: ['Enter the garden', 'Climb to the lantern'],
    signals: [['Trace the old coast', 'sweep'], ['Protect the roses', 'defend'], ['Focus the lens', 'align']],
    lead: 'An inland lighthouse casts a ship’s shadow across the abbey wall. Light its lamp and count the people on deck.',
  },
  {
    title: 'Seats for the Missing',
    location: 'Venice · The Lagoon',
    coordinate: '45°26′ N',
    biomes: ['abbey', 'vault', 'abbey'],
    places: ['Drowned Quays', 'Teatro delle Ombre', 'The Tidal Clock'],
    gates: ['Enter the stalls', 'Take the stage door'],
    signals: [['Follow the tide', 'drift'], ['Silence the gallery', 'listen'], ['Wind the clock', 'draw']],
    lead: 'A ticket arrives for an empty seat. From the gallery Sera hears every passenger say her name at once.',
  },
  {
    title: 'A Fare in Water',
    location: 'Petra · The Siq',
    coordinate: '30°19′ N',
    biomes: ['desert', 'desert', 'vault'],
    places: ['Rose Canyon', 'The Carved Treasury', 'The Cistern'],
    gates: ['Cross the colonnade', 'Descend the channel'],
    signals: [['Open the sluice', 'pulse'], ['Guard the measure', 'defend'], ['Connect the channels', 'sweep']],
    lead: 'The toll collector has charged one cup of water for every life aboard. There is one extra cup.',
  },
  {
    title: 'A Voice Under Snow',
    location: 'Svalbard · Spitsbergen',
    coordinate: '78°14′ N',
    biomes: ['antarctica', 'antarctica', 'antarctica'],
    places: ['The Cableway', 'Seed Vault', 'Polar Array'],
    gates: ['Board the cableway', 'Follow the aerial'],
    signals: [['Release the cable car', 'lift'], ['Equalise pressure', 'vent'], ['Tune the array', 'tune']],
    lead: 'The only warm thing in the seed vault is a parcel in Inez’s handwriting. Its radio is sending tomorrow’s weather.',
  },
  {
    title: 'Leave the Light On',
    location: 'Doggerland · North Sea',
    coordinate: '55°09′ N',
    biomes: ['salisbury', 'salisbury', 'abbey'],
    places: ['Drowned Forest', 'The Exposed Village', 'The Last Anchorage'],
    gates: ['Take the causeway', 'Cross at low water'],
    signals: [['Mark a safe path', 'sweep'], ['Follow the footsteps', 'drift'], ['Answer Nine', 'knock']],
    lead: 'Low tide reveals a whole village and an orange hull. Find the last name on the manifest and bring the crew ashore.',
  },
]

// These are excursions after crossing IV. No rescue flag or crew slot
// is associated with either site.
export const stations: Record<16 | 17, Site> = {
  16: {
    title: 'The Light Between',
    location: 'Pharos · Alexandria',
    coordinate: '31°13′ N',
    biomes: ['abbey','gobekli','abbey'],
    places: ['Eastern Harbour', 'The Map Court', 'The Lighthouse'],
    gates: ['Cross the sea wall', 'Climb to the lantern'],
    signals: [['Haul the brass mirror','draw'], ['Read the lost chart','tune'], ['Split the light','prism']],
    lead: 'A green flash appears between the lighthouse sweeps. Find who left the extra mark on Eilidh’s chart.',
  },
  17: {
    title: 'One Second of Sky',
    location: 'Arecibo · Puerto Rico',
    coordinate: '18°21′ N',
    biomes: ['salisbury','quarry','vault'],
    places: ['The Karst Trail', 'The Suspension Bridge', 'The Reflector'],
    gates: ['Climb the catwalk', 'Enter the bowl'],
    signals: [['Listen for the echo','listen'], ['Release the cable','lift'], ['Find the source','triangulate']],
    lead: 'A dish in the hills is listening to our camp. The signal has been travelling longer than Liv has been alive.',
  },
}

export const skyRoutes: readonly Site[] = [
  {
    title: 'A Second Heart', location: 'Socotra · Yemen', coordinate: '12°34′ N',
    biomes: ['witchwood','abbey','quarry'],
    places: ['Dragon’s Blood Grove','Shu’ab Lagoon','Resin Grotto'],
    gates: ['Descend to the lagoon','Enter the resin cave'],
    signals: [['Listen beneath the bark','listen'],['Turn the islet mirrors','align'],['Protect the egg','defend']],
    lead: 'A second heartbeat interrupts Liv’s old capsule recording. Sera traces it to a tree on an island in the Arabian Sea.',
  },
  {
    title: 'The Cost of Warmth', location: 'Danakil · Ethiopia', coordinate: '14°14′ N',
    biomes: ['gobekli','gobekli','quarry'],
    places: ['Salt Caravans','Sulphur Terraces','The Red Well'],
    gates: ['Reach the terraces','Descend into the well'],
    signals: [['Lift the salt gate','lift'],['Open the sulphur vents','vent'],['Match the heartbeat','pulse']],
    lead: 'There is a frost line inside the egg. Each frozen minute buys a stranger another year. Bring the heat back to the Red Well.',
  },
  {
    title: 'The Open Sky', location: 'Tianmen · China', coordinate: '29°03′ N',
    biomes: ['witchwood','gobekli','gobekli'],
    places: ['Ghost Plank Road','Ninety-Nine Turns','Heaven’s Gate'],
    gates: ['Climb to the switchbacks','Enter the eye of the mountain'],
    signals: [['Find the wind line','sweep'],['Follow the updraft','drift'],['Untie the sky','knock']],
    lead: 'The hatchling has been drawing a mountain in the ashes. Inez recognises the one place where the sky has a lock.',
  },
]
export function crossingAt(index: number) {
  if (isAerie(index)) return skyRoutes[index - SOCOTRA]
  return index === 16 || index === 17 ? stations[index] : sites[index]
}

export const itineraries = [sites.slice(0, 4), sites.slice(4)]
export function voyageSites(c: Campaign) {
  if (c.voyage === 'aerie') return skyRoutes
  return c.voyage ? itineraries[offsetFor(c.voyage) / 4] : undefined
}

/** The title and book picker share the next real objective, even after a reload.
 * An attempted page also exists after a death. Only a rescue counts. */
export function crossingLead(c: Campaign, index: number) {
  if (isAerie(index)) return c.log?.aerie?.[index - SOCOTRA]?.time
    ? 'Memory sealed. Replay for loot and a better time. Your dragon keeps every bond.'
    : crossingAt(index).lead
  const count = rescued(c)
  if (isStation(index)) return c.log?.stations?.[index]?.time
    ? giftAt(index) + ' · Cabin → Home → Go inside. Replay for loot and a faster time.'
    : crossingAt(index).lead
  if (index >= count) return sites[index].lead
  if (index === 7) return jettyGuide(c)
  if (index === 3 && count === 4)
    return 'Four passengers are home. Choose Nine Lives in the story menu to follow the next signal on Eclipse.'
  return 'Rescue complete. Replay for loot and a faster time. Your keepsake is safe in Cabin → Home.'
}
