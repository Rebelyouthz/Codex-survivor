import type { Campaign } from './campaign.ts'
import type { Biome } from './world.ts'
import { offsetFor, rescued } from './voyage.ts'

export type Work = 'align' | 'vent' | 'defend' | 'drift' | 'pulse' | 'draw' | 'listen' | 'sweep' | 'lift' | 'tune' | 'knock'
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
    lead: 'An SOS rattles the compass on Liv’s windowsill. The call is nine minutes old. The ship was lost before Sera was born.',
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

export const itineraries = [sites.slice(0, 4), sites.slice(4)]
export function voyageSites(c: Campaign) {
  return c.voyage ? itineraries[offsetFor(c.voyage) / 4] : undefined
}

/** The title and book picker share the next real objective, even after a reload.
 * An attempted page also exists after a death. Only a rescue counts. */
export function crossingLead(c: Campaign, index: number) {
  const count = rescued(c)
  if (index >= count) return sites[index].lead
  if (index === 7)
    return 'All eight are home. Visit the jetty to learn from the crew, or sail again to beat your best time.'
  if (index === 3 && count === 4)
    return 'Four passengers are home. Choose Nine Lives in the story menu to follow the next signal on Eclipse.'
  return 'Rescue complete. Replay for loot and a faster time. Your keepsake is safe in Cabin → Home.'
}
