import { smallCount, fullWatch } from './nightWatch.ts'
import { PHAROS, stations, stationPrefix, giftAt, type Station } from './farStations.ts'
import { aerieStories } from './aerieStory.ts'
import { flightLog } from './aerie.ts'
import { afterStories } from './afterStory.ts'
import { crewLessons, crewNames } from './crewLessons.ts'
import { dishes, madePlate } from './breakfast.ts'
import { cabinPatterns } from './cabinPatterns.ts'
import { keepsakes, rescued, stationAccess, voyageIndex } from './voyage.ts'
import { campaignScene, type Campaign } from './campaign.ts'
import { schoolIds, schoolPoints, thresholds } from './discipline.ts'
import { fusionNames } from './pathAtlas.ts'
import { etchEffect } from './etching.ts'
import { campaignStories } from './campaignStories.ts'
import { PETS, TRAITS } from './pets.ts'
import { findGuide } from './itemGuide.ts'
import { cuts } from './choke.ts'
import { patterns } from './patterns.ts'
import { gemGrade, gemKind, gems } from './paths.ts'
import { ammoPaths, phases, type Round } from './workshop.ts'
import { firmware, grade, linked, links, readout, serial } from './clinic.ts'
import { artifacts, grades, gradeOf } from './coffer.ts'
import { letters } from './letters.ts'
import { CIRCUITS } from './talents.ts'
import { skillText } from './weavePlan.ts'
import { dueSite } from './homecoming.ts'
import { BUILD_GAINS, BUILDINGS, isComplete, EQUIPMENT_SLOTS, IMPLANTS, ITEMS, RARITIES, SKILLS, type Building, type Item, type Pet, type ProgressionState, type Resource } from './progression.ts'
import { deckCard, STARTER_CARDS } from './combat.ts'
import { deposits } from './field.ts'
import type { Reward } from './rewards.ts'

// Keep changing stats on the receipt. Spoken lines are keyed to exact
// recordings and should still make sense when replayed years later.
export function buildingRewards(site: Building): Reward[] {
  const { home, forge, questboard, shop } = BUILD_GAINS
  const opens: Record<Building, string> = {
    hearth: 'Claim supplies in Quests. Trade death echoes here for points.',
    home: '+' + home.skillPoints + ' skill point · Spend in Skills · Furnish rooms in Home',
    stash: 'Compare equipment and fit weapon parts in Mods.',
    forge: forge.parts + ' precision parts, ' + forge.couplings + ' fitting kits, ' +
      forge.weave + ' Anchor silk and ' + forge.alloy + ' Star alloy',
    shop: 'Barter for building materials.',
    questboard: questboard.essence + ' essence · Decode a signal in Cards.',
    observatory: 'Card levels, fusions and reload spells',
    hatchery: 'Companions and eggs',
    ripperdoc: 'Implants',
  }
  const rewards: Reward[] = [{ key: site, label: BUILDINGS[site].label, amount: 1, rarity: 'Legendary', detail: opens[site] }]
  const permanent = (key: string, detail: string) => {
    rewards.push({ key, label: 'Lasting bonus', amount: 1, rarity: 'Epic', detail })
  }
  if (site === 'hearth' || site === 'home' || site === 'stash')
    permanent('heart', '+' + BUILD_GAINS[site].health + ' base HP · smaller gains above 142 HP')
  else if (site === 'forge' || site === 'questboard')
    permanent('strength', '+' + BUILD_GAINS[site].damage * 100 + '% damage on every expedition')
  else if (site === 'shop') permanent('agility', '+' + shop.speed + ' speed rating on every expedition')
  return rewards
}

export const introSteps = [
  { target: 'antenna', zone: 'RADIO SHADOW', goal: 'Power up the fallen antenna', use: 'Connect the radio' },
  { target: 'blade', zone: 'THE TRAIL', goal: 'Find the katana on the trail', use: 'Pick up the katana' },
  { target: 'stone', zone: 'STONEHENGE', goal: 'Press the rune into the stone', use: 'Put your palm on the rune' },
  { target: 'capsule', zone: 'THE CHASE', goal: 'Back to the capsule!', use: 'Open the emergency panel' },
] as const
export { canReturn } from './return.ts'
type Line = readonly [speaker: 'Sera' | 'Liv' | 'Inez' | 'Elias', text: string]
export type Scene = { title: string; picture: number; action: string; lines: Line[]; vista?: number }
function page(title: string, picture: number, action: string, ...lines: Line[]): Scene {
  return { title, picture, action, lines }
}
export const scenes: Record<string, Scene> = {
  ...campaignStories(),
  ...afterStories(),
  ...aerieStories,
  'elias-call': page('FIELD SIGNAL / A second heartbeat', 5, 'Reach the hatch', [
    'Elias',
    'Wait. I can hear you through the glass. Stay by the hatch. The seal needs a second heartbeat.',
  ]),
  'elias-free': page('GÖBEKLI TEPE / Open air', 5, 'Send Elias home', [
    'Elias',
    "Air. Real air. I'm Elias, Meridian field engineer. I'll meet you by the fire. Bring me a piece of that echo shard.",
  ]),
  'elias-home': page('THE HEARTH / Nine years', 2, 'Listen to the signal', [
    'Elias',
    'We sent a signal every Tuesday. One day my own voice answered. It was nine years older.',
  ]),
  'elias-repair': page('THE HEARTH / Signal isolated', 2, 'Reinforce suit · +5 max HP', [
    'Elias',
    "That's my frequency. I've isolated the signal. I'll reinforce your suit before every drop.",
  ]),
  wake: page(
    'PROLOGUE · 01 / Seventeen Marks',
    0,
    'Leave the capsule',
    [
      'Liv',
      "Mission log. I'm Liv, Meridian retrieval agent. I volunteered to cross time in this capsule. Nine minutes to find the plate beneath Stonehenge and come back.",
    ],
    [
      'Liv',
      "The glass has fogged up on the inside. I wipe it with my sleeve. Seventeen marks. A name scratched in with a key. Liv. It's on my jacket, too.",
    ],
    [
      'Liv',
      'Three short taps in my earpiece. An antenna rises above the grass outside. It flashes in the same rhythm.',
    ],
  ),
  radio: page(
    'PROLOGUE · 02 / Three Short Taps',
    0,
    'Follow the trail',
    ['Sera', 'Three knocks through the wall. You always answered with two. Try it.'],
    ['Liv', 'Two taps with my fingernail. The woman starts crying. I can hear her trying to laugh it off.'],
    [
      'Sera',
      "Follow the trail uphill. I left something for you where the trees thin out. You'll recognize the orange ribbon.",
    ],
  ),
  blade: page(
    'PROLOGUE · 03 / The Knot',
    0,
    'Take the katana to the ring',
    ['Liv', "A katana. The red wrap has come loose at one end. My fingers tie a knot I've never seen before."],
    [
      'Sera',
      'I was sixteen when you taught me that knot, left-handed. Your right hand was in a cast. Stonehenge is up ahead. Look for the spiral.',
    ],
  ),
  stone: page(
    'PROLOGUE · 04 / The Handprint',
    1,
    'Run to the capsule',
    [
      'Liv',
      'The stone gives beneath my palm. A metal disc turns halfway and the whole block sinks. Through the gap, someone on the other side presses their hand to mine.',
    ],
    [
      'Sera',
      "Hear them shouting? The translator's jammed. They're saying your name, Liv. I'll keep the Anchor open. Strike with the right stick, or run past them!",
    ],
  ),
  capsule: page(
    'PROLOGUE · 05 / The One Who Waited',
    0,
    'Insert the memory key',
    [
      'Sera',
      'The plate can put a moment back the way it was. Meridian kept sending you back whenever you failed. Each reset stole another piece of your memory.',
    ],
    [
      'Liv',
      'The emergency hatch is jammed. A woman with a silver braid strikes down the Warden behind me. She knows exactly where to press. She takes a little black seed from the capsule.',
    ],
    [
      'Sera',
      'This was in the back of your neck when you left. I took it out last time. If you want to know what you promised me, you have to let me put it back.',
    ],
  ),
  flash: page(
    'MEMORY FRAGMENT / Departure',
    1,
    'Defend the ring',
    [
      'Liv',
      "A white corridor. A girl in a jacket too big for her counts backward from ten. I've worked for Meridian for twelve years. This trip through time was meant to take nine minutes. Get the plate under Stonehenge. Home in time for dinner.",
    ],
    ['Liv', "Sera. My daughter. You've got my mother's silver hair."],
    ['Sera', "And you've still got plaster dust on your collar. Dinner can wait. They're coming."],
  ),
  anchor: page(
    'TIME ANCHOR 02 / One Breath Later',
    2,
    'Look around',
    [
      'Liv',
      'I felt my face hit the ground. Then I woke up here with grass in my mouth and a pickaxe in my hand. I died.',
    ],
    [
      'Sera',
      'When your pulse stops, the capsule recalls the last living version of you. I rerouted the receiver to the chalk quarry. Meridian brought you back seventeen times. This time it was me.',
    ],
    [
      'Liv',
      "Two cups on a stone. She's keeping her hand over one to keep it warm. I don't dare ask how long she's been sitting there.",
    ],
  ),
  'return-2': page(
    'SECOND RETURN / The Other Pocket',
    2,
    'Follow the arrow',
    [
      'Liv',
      "I feel around my belt. Sera puts her hand on mine. There's a small brass key in her palm, with two holes in it.",
    ],
    [
      'Sera',
      "It's for your pack. Katana in one slot, pistol in the other. Use the arrows to switch. Anything you forge here can go with you or appear in a card draw.",
    ],
  ),
  'return-3': page(
    'THIRD RETURN / The First Night',
    2,
    'Go to the glade',
    [
      'Liv',
      'I wake to someone sewing my sleeve. Every time I come back, the tear is there again. Sera picks out the old thread and starts over.',
    ],
    [
      'Sera',
      'We can change what comes back with you. Once the Forge is running, make a Grip Wrap. Open Mods in Gear and fit it to your katana. Your hand will remember a little faster.',
    ],
  ),
  'return-4': page(
    'FOURTH RETURN / Interference',
    3,
    'Listen for the signal',
    [
      'Inez',
      'Yesterday I heard a message on your radio. You were right here with me. The voice asked us to make room for a third chair.',
    ],
    [
      'Liv',
      'I can hear a voice beneath the static now. At the Mission House we can spend three essence to decode a signal and add a power card to the deck.',
    ],
  ),
  'return-5': page(
    'FIFTH RETURN / A Map of My Own',
    2,
    'Choose your path',
    [
      'Sera',
      'While you were away I moved the map. It hung too high for me as a child. It occurred to me that you might have hung it just right for you.',
    ],
    [
      'Liv',
      "Let's put it on the table. There's room for both of us. I'm choosing which leads we follow now. I can turn off the building arrow in the Hideout.",
    ],
  ),
  refuge: page(
    'CHALK QUARRY / The First Fire',
    2,
    'Clear the site at the arrow',
    [
      'Sera',
      "Clear the hearth first. Then follow the arrow, mine some chalk and bring it back. Once the stone ring is up, we'll need timber.",
    ],
    [
      'Sera',
      "The pickaxe and axe are on your belt. Hold Interact at a deposit until it breaks loose.",
    ],
  ),
  hearth: page(
    'THE HEARTH / Two Cups',
    2,
    'Open Quests',
    ['Sera', "Look at the rim of your cup. That's the mark my first tooth left. I thought you'd thrown it out."],
    ['Liv', 'I brought it from home. I was only going to be gone nine minutes.'],
    [
      'Sera',
      "Your hand is shaking. Mine did too. If you bring a death echo home, trade it here for one skill point or two attribute points. Build the Cabin to spend them.",
    ],
    [
      'Sera',
      "The fire steadies the Anchor. Claim our supplies in Quests. We need five stones to lay the cabin footing.",
    ],
  ),
  trader: page(
    'WEST TRAIL / The Wanderer',
    3,
    "See Inez's wares",
    [
      'Inez',
      'Last time you asked me to sell your watch. I refused. It runs backward. Today it started running forward again.',
    ],
    [
      'Inez',
      "I take gold coins. You earn them for quests and defeated Wardens. There's a gold vein in the rock to the northeast. Build a forge and you can mint your own.",
    ],
  ),
  forge: page(
    'THE FORGE / A Name in the Steel',
    2,
    'Open Recipes',
    [
      'Liv',
      'As the iron heats up, a name emerges on the blade. Inez was there when Meridian sent me away. She stood on the other side of the glass.',
    ],
    [
      'Sera',
      "Make a Grip Wrap here. Open Mods in Gear and fit it to your katana before you head out. When the Mission House is up, its antenna will reach beneath the stones.",
    ],
  ),
  questboard: page(
    'THE MISSION HOUSE / Frequency 17',
    2,
    'Open Cards',
    [
      'Sera',
      'You can hear seventeen versions of your own voice. Someone recorded all your last words. In the final recording you tell me to look for three songs in the rock.',
    ],
    [
      'Liv',
      "A vein at each site. We'll take them one at a time.",
    ],
  ),
  home: page(
    'THE CABIN / The Doorframe',
    2,
    'Visit the Cabin',
    ['Liv', 'She stands against the doorframe so I can mark how tall she is. I have to stand on tiptoe.'],
    ['Sera', "Write today's date. We can start counting from here."],
  ),
  stash: page('THE ARMORY / Name Tags', 2, 'Check your gear', [
    'Sera',
    "I've labeled every crate. The top one says Liv's Things. They'll stay there until you decide to move them.",
  ]),
  shop: page('THE TRADING POST / A Green Cloth', 3, 'Continue', [
    'Inez',
    "I'll leave materials here to trade for scrap. You can still find me out on the trail. Try the new soles. They should make you a little faster.",
  ]),
  observatory: page('THE OBSERVATORY / Borrowed Light', 2, 'Etch the recovered cards', [
    'Sera',
    'The sky has moved since you left. I kept plotting your way home, one star at a time. Hold a card under the lens. See those scratches? They’re my handwriting.',
  ]),
  hatchery: page('THE HATCHERY / A Heartbeat', 2, 'Check the eggs', [
    'Sera',
    'The egg responds to my voice. It knocked three times. For once I get to teach someone else how to answer.',
  ]),
  ripperdoc: page('THE CLINIC / The Eighteenth Slot', 2, 'Visit the clinic', [
    'Liv',
    "There's an empty socket under the memory key. Meridian's technicians must have expected another chance. This time I decide what goes in it.",
  ]),
  'a1-entry': page('SALISBURY / Again', 1, 'Find the runestone', [
    'Sera',
    'The Wardens are holding the passage shut. Charge the runestone to find the chalk tunnels. A purple Echo Shard inside holds an old memory.',
  ]),
  'a1-veil': page(
    'THE CHALK TUNNELS / The Child',
    4,
    'Find the chalk vein',
    [
      'Liv',
      "Little hands in the white chalk. A print with a crooked little finger. Sera broke hers when she was seven. She's been here before.",
    ],
    ['Sera', 'Follow the prints. Every time they sent you back, I went a little deeper.'],
    [
      'Sera',
      "Mine the chalk vein to open the way. If there's time, follow the note in the purple shard, too. I've been trying to remember how the song begins.",
    ],
  ),
  'a1-shard': page('SONG I / The Kitchen Timer', 4, 'Save the first note', [
    'Liv',
    'In the crack I hear a timer ring. A girl turns it off and waits at a kitchen table. When the light goes out, she sets out another plate.',
  ]),
  'a1-vault': page('BENEATH THE STONES / The Archive', 4, 'Hold the passage open', [
    'Sera',
    'The plate lists everyone Meridian pulled out of time. The last name is crossed out. There is a map inside the line. Göbekli Tepe.',
  ]),
  'a1-boss': page('THE RING WARDEN / The Uniform', 4, 'Break the seal', [
    'Liv',
    "There's a Meridian name tag under the bone mask. Number one. The Warden has the same plaster dust on her collar as I do.",
  ]),
  'a1-won': page(
    'FIRST PLATE / The Witness',
    4,
    'Bring the plate home',
    [
      'Liv',
      'I turn over the plate. On the back is my own request to forget. Under it, Inez has written a single word. Denied.',
    ],
    ['Sera', "There's one more witness. One of the Tall Greys. Find her at the pillars in Turkey."],
  ),
  'a2-entry': page('GÖBEKLI TEPE / The Animals', 5, 'Wake the prism stone', [
    'Sera',
    'The fox, the snake, the vulture. Each pillar points to a different sky. The Tall Grey is waiting where the shadows meet.',
  ]),
  'a2-veil': page('THE GLASS DESERT / The Messengers', 5, 'Find the glass ore', [
    'Liv',
    'The short Greys walk beneath the glass. The tall one puts two fingers to her throat. A voice I know from the old tapes comes over my radio. Inez.',
  ]),
  'a2-shard': page('SONG II / The Empty Chair', 5, 'Save the second note', [
    'Inez',
    "I promised I'd pick up your daughter at the kitchen table. When I got there she was already grown. We went back on every birthday and changed the water in the vase.",
  ]),
  'a2-vault': page('THE PYRAMID COMPLEX / The Mirror', 5, "Find the prism's core", [
    'Sera',
    "The pyramids reflect light right through the Earth's crust. Meridian calls the builders Anunnaki. In their own writing, the sign means something like those who remember for others.",
  ]),
  'a2-boss': page('THE PRISM / A Borrowed Voice', 5, 'Follow the real signal', [
    'Sera',
    'It can sound like me. Listen to the pauses between words. It answers with three taps. We always answer with two.',
  ]),
  'a2-won': page('SECOND PLATE / The Receiver', 5, 'Prepare for the polar expedition', [
    'Liv',
    "I find my watch beneath the glass. Inez set it to nine minutes. There's one second left. The aurora is reflected on its face.",
  ]),
  'a3-entry': page('ANTARCTICA / The Last Shift', 6, 'Wake the echo stone', [
    'Liv',
    'The station is deserted. A coffee machine is still running. Seventeen women count down out of sync over the radio.',
  ]),
  'a3-veil': page('ICE SHAFT / The Fallback Plan', 6, 'Find the isotope vein', [
    'Inez',
    "I wrote the reset order. Meridian wants to save everyone it lost by erasing the time after you left. A person's nineteenth birthday is a high price to pay. Ask Sera.",
  ]),
  'a3-shard': page('SONG III / The Last Beat', 6, 'Save the third note', [
    'Sera',
    "On my nineteenth birthday I stopped laying two places. I took your place on the expedition and started looking. You don't have to give me those years back. They're mine.",
  ]),
  'a3-vault': page('HOLLOW EARTH / The Inner Sun', 7, 'Find the Curator', [
    'Liv',
    'A sky beneath our feet. A thousand rivers over our heads. In each river I see a life where I came home in time. Sera sees none of them.',
  ]),
  'a3-boss': page('THE CURATOR / The Last Second', 7, 'Defend the Anchor', [
    'Sera',
    "If he puts the plates together, I'll be sixteen again. That girl would give anything to bring you home. I'm afraid how much I still agree with her.",
  ]),
  'a3-won': page('ZERO POINT / What Gets to Stay?', 7, 'Choose what Liv does', [
    'Liv',
    'The watch in my hand can turn either way. For the first time I can see the woman beside me and the girl in the kitchen at once.',
  ]),
  'a4-entry': page(
    'BLÅ JUNGFRUN / The Fourth Knock',
    8,
    'Go ashore',
    [
      'Sera',
      "Three knocks, that's me. Two back, that's you. We've never needed more than that. Last night there were four.",
    ],
    [
      'Liv',
      'The radio puts it on an island in the Kalmar Strait. For four hundred years the children along this coast have dreamt of the same meadow, and the same host at the head of the table. They call it Blåkulla.',
    ],
  ),
  'a4-veil': page('THE DROWNED CHURCH / Nailed From Outside', 9, 'Find the bell bronze', [
    'Liv',
    'The parish walked in on Maundy Thursday, 1676, to hide from the witches. Someone nailed the doors shut and the sea took it. The bells still ring. Where I step, the water lights up, as if it wanted to see who came.',
  ]),
  'a4-shard': page('SONG IV / The Extra Place', 9, 'Leave the bell where it is', [
    'Inez',
    "We never built the first plate. We found it, knocking on the inside of a church door. I told the others not to answer. Then I heard my mother's voice, and I answered.",
  ]),
  'a4-vault': page('BLÅKULLA / The Long Table', 10, 'Walk up to the table', [
    'Sera',
    "It's laid for everyone who ever went missing. Seventeen plates have your name on them. Don't sit down. Don't eat anything. And if he knocks four times, find the door that's open.",
  ]),
  'a4-boss': page('THE HOST / Bockfot', 11, 'Stay on your feet', [
    'Liv',
    'He has the hooves the priests drew and the manners of a man who has all night. He lifts his staff and asks which of my names I would like on the door.',
  ]),
  'a4-won': page('THE FOURTH KNOCK / Nobody Home', 2, 'Go to the glade', [
    'Liv',
    'The staff breaks and every chair along the table is pushed back at once. Seventeen women who look like me stand up and walk out into the morning. At home, Sera knocks three times. I answer with two. Then we listen, and it is quiet.',
  ]),
  anchorend: page('ENDING / The New Doorframe', 2, 'Go to the glade', [
    'Liv',
    'I put the watch in the fire. Every kitchen goes dark but ours. Sera takes a knife and cuts another notch in the doorframe, just beneath her own.',
  ]),
  rewindend: page('ENDING / Nine Minutes', 0, 'Go to the glade', [
    'Liv',
    "I open the kitchen door. Sera is sixteen and angry that I'm late. When I hug her I find a silver hair on my sleeve. Neither of us knows whose it is.",
  ]),
  chorusend: page(
    'HIDDEN ENDING / A Third Cup',
    7,
    'Go to the glade',
    [
      'Liv',
      'I play the three notes instead of turning back the clock. A child knocks three times on the far side of the wall. We answer with two, together.',
    ],
    [
      'Sera',
      "I take down another cup. Across the table, a sixteen-year-old girl looks up and asks if it hurts to grow old. I tell her she'll find out.",
    ],
  ),
}
for (const [i, l] of letters.entries()) {
  for (const [j, option] of l.options.entries()) {
    scenes['letter-' + i + '-' + j] = page(
      'LETTER 0' + (i + 1) + '    /    ' + l.title,
      l.picture,
      'Close the letter',
      [l.speaker, l.text],
      ['Liv', option.reply],
    )
  }
}
export function chapterKey(stage: number, beat: 'entry' | 'veil' | 'vault' | 'boss' | 'shard' | 'won') {
  return 'a' + stage + '-' + beat
}
/** Called with the log from before settlement. Original chapter victories
 * still lead to their endings. Each rescue stays replayable in the archive. */
export function victoryScene(before: Campaign, stage: number, station?: Station) {
  if (station !== undefined) return stage === 4 && stationAccess(before, station) &&
    !before.log?.stations?.[station]?.time ? stationPrefix(station) + 'won' : undefined
  if (before.voyage === 'aerie') return stage === flightLog(before) + 1 && stage <= 3
    ? campaignScene(before, chapterKey(stage, 'won')) : undefined
  if (before.voyage && voyageIndex(before, stage) !== rescued(before)) return
  return campaignScene(before, chapterKey(stage, 'won'))
}
export function endingOptions(memories: readonly string[]) {
  const endings = [
    { id: 'anchorend', label: 'Stay with Sera' },
    { id: 'rewindend', label: 'Turn back the clock' },
  ]
  if ([1, 2, 3].every((s) => memories.includes(chapterKey(s, 'shard'))))
    endings.push({ id: 'chorusend', label: 'Play the three notes' })
  return endings
}
import { starReceipt } from './stars.ts'

export function rewardsSince(before: ProgressionState, after: ProgressionState): Reward[] {
  const result: Reward[] = []
  const starGain = starReceipt(before, after)
  if (starGain) result.push(starGain)
  const beforeNest = flightLog(before.campaign), afterNest = flightLog(after.campaign)
  if (afterNest > beforeNest) {
    const [label, detail] = [
      ['Time egg', 'Socotra · Tap Nest in Camp to wrap the egg.'],
      ['Kindle', 'Danakil · Return to the nest and answer the first call.'],
      ['Sky saddle', 'Tianmen · Complete all three bonds in the nest to fly.'],
    ][afterNest - 1]
    result.push({ key:'sky-' + afterNest, label, amount:1, rarity:afterNest === 3 ? 'Mythical' : 'Legendary', detail })
  }
  const cabinReady = isComplete(after, 'home')
  const home = cabinReady ? 'Cabin → Home' : 'Saved for the Cabin'
  for (let index = rescued(before.campaign); index < rescued(after.campaign); index++) {
    const [label, gain] = keepsakes[index]
    result.push({ key: 'voyage-' + index, label, amount: 1, rarity: index < 4 ? 'Legendary' : 'Mythical',
      detail: gain + (index === 0 ? ' Packed.' : '') + ' ' + home + ' → Keepsake case.' })
  }
  for (const id of stations) {
    if (before.campaign.log?.stations?.[id]?.time || !after.campaign.log?.stations?.[id]?.time) continue
    const light = id === PHAROS
    result.push({ key:'station-' + id, label:giftAt(id), amount:1, rarity:light ? 'Legendary' : 'Mythical',
      detail:(light ? 'The lamp casts green light across your room.' : 'Nine stars trace a ship on the ceiling.') +
        ' ' + home + (cabinReady ? ' → Go inside.' : '.') })
  }
  const breakfast = before.homestead.table?.choice
  if (breakfast !== undefined && madePlate(after.homestead, breakfast) && !madePlate(before.homestead, breakfast)) {
    const { name, design } = dishes[breakfast]
    result.push({ key:'plate-' + breakfast, amount:1, label:design + ' plate', rarity:'Epic',
      detail:name + ' · New note from Sera. ' + (cabinReady ? 'See the plate in ' + home + ' → A place for two.' : home + '.') })
  } else if (breakfast !== undefined) {
    const was = before.homestead.table?.saved?.[breakfast] ?? 0
    const saved = after.homestead.table?.saved?.[breakfast] ?? 0
    if (saved > was) {
      const dish = dishes[breakfast]
      result.push({key:'meal-' + breakfast,label:dish.name,amount:saved - (was || before.homestead.table!.marks[breakfast]),
        rarity:'Uncommon', detail:saved + '/' + dish.total + ' saved · Finish a campaign objective with this meal or fill the camp meter.'})
    }
  }
  const trainee = before.campaign.log?.carrying
  if (trainee !== undefined) {
    const start = before.campaign.log?.lessons?.[trainee]?.marks ?? 0
    const end = after.campaign.log?.lessons?.[trainee]?.marks ?? 0
    if (end > start) {
      const [lesson, effect, goal, max] = crewLessons[trainee]
      const done = end === max
      result.push({
        key: (done ? 'crew-' : 'voyage-') + trainee,
        label: done ? lesson : crewNames[trainee] + ' · Lesson ' + end + '/' + max,
        amount: done ? 1 : end - start, rarity: done ? 'Legendary' : 'Rare',
        detail: done ? effect + ' ' + home + ' → Keepsake case → ' + crewNames[trainee] + '.' +
          ' Pattern unlocked · ' + cabinPatterns[trainee].name + '.'
          : goal + ' with the ' + keepsakes[trainee][0].toLowerCase() + ' to learn ' + lesson + '.',
      })
    }
  }
  const add = (key: string, label: string, amount: number, rarity?: string) => {
    if (amount > 0) result.push({ key, label, amount, rarity })
  }
  for (const key of Object.keys(deposits) as Resource[])
    add(
      key,
      deposits[key].name,
      after.resources[key] - before.resources[key],
      key === 'goldOre' ? 'Legendary' : key === 'essence' ? 'Epic' : 'Common',
    )
  const earned: { progress: string; gain: number }[] = [], practising: string[] = []
  let points = 0, marks = 0
  for (const id of schoolIds) {
    const seal = after.disciplines.weapons[id]?.seal
    if (seal && seal > (before.disciplines.weapons[id]?.seal ?? 0)) {
      result.push({
        key: (seal === 2 ? 'gilt-' : 'silver-') + id, amount: 1, rarity: seal === 2 ? 'Legendary' : 'Rare',
        label: (seal === 2 ? 'Gold' : 'Silver') + ' · ' + fusionNames[id],
        detail: (seal === 2 ? 'First fusion hit' : 'First evolution hit') + ' · ' +
          (!cabinReady ? home : after.disciplines.mounted === id ? 'On the Cabin wall' : 'Cabin → Home → Weapon wall'),
      })
    }
    const old = before.disciplines.weapons[id]?.practice ?? 0
    const now = after.disciplines.weapons[id]?.practice ?? 0
    if (now <= old) continue
    const rank = schoolPoints(now)
    const gain = rank - schoolPoints(old)
    points += gain
    marks += now - old
    const progress = fusionNames[id] + ' ' + (thresholds[rank] ? now + '/' + thresholds[rank] : 'practice complete')
    if (gain) earned.push({ progress, gain })
    else practising.push(progress)
  }
  if (marks) result.push({
    key: 'school-point', amount: points || marks, rarity: points ? 'Rare' : 'Common',
    label: points ? (points === 1 ? 'Mastery point' : 'Mastery points') : (marks === 1 ? 'Practice mark' : 'Practice marks'),
    detail: (isComplete(after, 'forge') ? 'Forge → Mastery' : 'Mastery saved') +
      ' · ' + earned.map(({ progress, gain }) =>
        gain > 1 && earned.length === 1 && !practising.length
          ? progress : progress + ' (+' + gain + (gain === 1 ? ' point)' : ' points)'),
      ).concat(practising).join(' · '),
  })
  const pages = smallCount((after.homestead.watch ?? 0) & ~(before.homestead.watch ?? 0))
  if (pages) result.push({
    key:'night-pages', label: pages === 1 ? 'New night note' : 'New night notes', amount:pages,
    detail:home+' → Liv’s night book · '+(cabinReady && after.homestead.watch === fullWatch ? 'Open The third place.' : smallCount(after.homestead.watch)+' / 20'),
    rarity:after.homestead.watch === fullWatch ? 'Epic' : 'Uncommon',
  })
  const evenings = after.homestead.nights - before.homestead.nights
  if (evenings > 0) result.push({
    key: 'home-evening', label: 'Cabin evening', amount: evenings,
    detail: cabinReady ? home + ' · Furnish rooms for expedition bonuses.' : home, rarity: 'Uncommon',
  })
  add('token', 'Artifact Token', after.coffer.tokens - before.coffer.tokens, 'Epic')
  add('ward-key', 'Chest Key', after.coffer.keys - before.coffer.keys, 'Rare')
  const sealed = after.coffer.chests.reduce((total, n, i) => total + Math.max(0, n - before.coffer.chests[i]), 0)
  add('chest-common', 'Sealed chest', sealed)
  after.coffer.ranks.forEach((v, i) => {
    if (v > before.coffer.ranks[i])
      result.push({
        key: 'artifact-' + i,
        label: artifacts[i][0],
        detail: (before.coffer.ranks[i] ? 'Rank up' : 'NEW') + ' · ' + artifacts[i][1] + ' · Lv ' + v,
        amount: 1,
        rarity: grades[gradeOf(v)],
      })
  })
  const w = after.workshop
  add('weave', 'Anchor silk', w.weave - before.workshop.weave, 'Epic')
  add('alloy', 'Star alloy', w.alloy - before.workshop.alloy, 'Epic')
  add('precision-parts', 'Precision parts', w.parts - before.workshop.parts, 'Rare')
  const kits = w.couplings - before.workshop.couplings
  add('couplings', kits === 1 ? 'Fitting kit' : 'Fitting kits', kits, 'Epic')
  // A chapter can advance when a lesson ends, before the next expedition
  // actually releases its plot. Compare actionable sites, not chapter numbers.
  if (w.homecoming) {
    const id = dueSite(after, isComplete)
    if (id && !after.buildings[id] && id !== dueSite(before, isComplete))
      result.push({ key: id, label: 'New site · ' + BUILDINGS[id].label, amount: 1, rarity: 'Epic' })
  } else if (w.chapter > before.workshop.chapter) {
    for (const id of phases[w.chapter] ?? [])
      if (!after.buildings[id]) result.push({ key: id, label: 'New site · ' + BUILDINGS[id].label, amount: 1, rarity: 'Epic' })
  }
  for (const id of Object.keys(ammoPaths) as Round[]) {
    const [label, contract] = ammoPaths[id]
    if (after.claimed.includes(contract) && !before.claimed.includes(contract))
      add('ammo-' + id, label + ' recipe', 1, 'Uncommon')
    if (w.ammo.includes(id) && !before.workshop.ammo.includes(id)) add('ammo-' + id, label + ' unlocked', 1, 'Rare')
  }
  for (const id of Object.keys(w.powers) as (keyof typeof CIRCUITS)[]) {
    const n = w.powers[id] ?? 0
    if ((n === 1 || n === 3) && n !== (before.workshop.powers[id] ?? 0))
      add(id, CIRCUITS[id][0] + ' · Circuit ' + (n === 1 ? 'I' : 'II'), 1, 'Epic')
  }
  add('echoes', 'Death Echo', after.echoes - before.echoes, 'Epic')
  for (const key of Object.keys(CIRCUITS) as (keyof typeof CIRCUITS)[]) {
    const added = (after.tuning[key] ?? 0) & ~(before.tuning[key] ?? 0)
    for (const i of [0, 1]) if (added & (1 << i)) add(key, CIRCUITS[key][1 + i].split(' · ')[0], 1, 'Legendary')
  }
  add('coins', 'Gold Coins', after.coins - before.coins, 'Legendary')
  add('xp', 'Profile XP', after.hero.xp - before.hero.xp, 'Rare')
  if (after.hero.level > before.hero.level)
    result.push({ key: 'xp', label: 'Profile level ' + after.hero.level, amount: 1, rarity: 'Legendary' })
  if (after.hero.rarity !== before.hero.rarity)
    result.push({
      key: 'resonance',
      label: 'Memory Resonance · ' + after.hero.rarity,
      amount: 1,
      rarity: after.hero.rarity,
    })
  for (const id of w.programs)
    if (!before.workshop.programs.includes(id))
      result.push({
        key: id,
        label: firmware[id].name + ' installed',
        rarity: 'Uncommon',
        amount: 1,
        detail: firmware[id].detail,
      })
  add('wire', 'Synapse Wire', after.clinic.wire - before.clinic.wire, 'Rare')
  add('core', 'Warden Core', after.clinic.cores - before.clinic.cores, 'Legendary')
  for (const id of after.hero.implants) {
    const rank = after.clinic.ranks[id] ?? 1
    if (!before.hero.implants.includes(id) || rank > (before.clinic.ranks[id] ?? 0))
      result.push({
        key: id,
        label: IMPLANTS[id].label,
        amount: 1,
        rarity: grade(rank),
        detail: serial(rank) + ' · ' + readout(id, rank),
      })
  }
  for (const pair of links)
    if (linked(after.clinic.ranks, pair) && !linked(before.clinic.ranks, pair))
      result.push({ key: pair.parts[1], label: pair.name + ' linked', amount: 1, rarity: 'Rare', detail: pair.effect })
  add('attribute', 'Attribute Points', after.hero.attributePoints - before.hero.attributePoints, 'Epic')
  add('skill', 'Skill Points', after.hero.skillPoints - before.hero.skillPoints, 'Epic')
  for (const id of after.hero.skills)
    if (!before.hero.skills.includes(id))
      result.push({ key: id, label: SKILLS[id].label, amount: 1, rarity: 'Epic', detail: skillText(id, after.veteranControls) })
  // Keep the first occurrence in place. Only physical copies can stack,
  // with the serial omitted and every property of the saved find retained.
  // Ordinary drops have no parts. Index the packed items lazily when a
  // fitted weapon or a rune actually needs the lookup.
  let parts: Map<string, Item> | undefined
  function attachment(id: string) {
    parts ??= new Map(after.inventory.items.map(item => [item.id, item]))
    return parts.get(id)
  }
  const copies = new Map<string, Reward>()
  const find = (drop: Item | Pet, row: Reward) => {
    const { id, ...spec } = drop
    const key = JSON.stringify(spec)
    const previous = copies.get(key)
    if (previous) {
      previous.amount++
      previous.stacked = true
    } else {
      if ('species' in drop) {
        row.section = 'Pets'
        const { strike } = PETS[drop.species]
        row.guide = strike.name + ' · ' + strike.text +
          (!isComplete(after, 'hatchery') ? ' Saved for the Hatchery.' : drop.stage === 'egg' ? ' Hatch for 1 essence.' : '')
      } else {
        const { slot } = ITEMS[drop.kind]
        const gear = EQUIPMENT_SLOTS.some(s => s === slot)
        row.section = gear ? 'Gear' : 'Mods'
        row.guide = slot.charAt(0).toUpperCase() + slot.slice(1) + ' · ' + findGuide(drop) +
          (isComplete(after, 'stash') ? '' : ' · Saved for Gear & Inventory')
      }
      copies.set(key, row)
      result.push(row)
    }
  }
  const previousItems = new Map(before.inventory.items.map(i => [i.id, i]))
  for (const item of after.inventory.items) {
    const old = previousItems.get(item.id)
    if (!old) {
      const row: Reward = { key: item.kind, label: ITEMS[item.kind].label + ' · Level ' + item.level, amount: 1, rarity: item.rarity }
      if (item.tier > 1) row.stamp = 'Tier ' + item.tier
      const extra: string[] = item.protected ? ['Protected'] : []
      for (const id of [...Object.values(item.mods), item.runeId]) {
        if (!id) continue
        const part = attachment(id)
        if (part) extra.push(part.rarity + ' ' + ITEMS[part.kind].label + ' Lv ' + part.level + (part.tier > 1 ? ' · Tier ' + part.tier : ''))
      }
      if (item.choke) extra.push(cuts[item.choke].name)
      if (item.patterns) for (const p of patterns) if (item.patterns[p.slot]) extra.push(p.name)
      for (const stone of [item.socket, item.second]) {
        if (stone === null) extra.push('Empty socket')
        else if (stone !== undefined) extra.push(RARITIES[gemGrade(stone)] + ' ' + gems[gemKind(stone)])
      }
      if (extra.length) row.detail = extra.join(' · ')
      find(item, row)
      continue
    }
    if (item.rarity !== old.rarity || item.tier > old.tier || item.level > old.level)
      add(item.kind, ITEMS[item.kind].label + ' · Level ' + item.level, 1, item.rarity)
    // Parts and runes fitted to gear show what they went into.
    const fitted = [
      ...Object.entries(item.mods).filter(([slot, id]) => old.mods[slot as keyof typeof old.mods] !== id),
      ...(item.runeId && item.runeId !== old.runeId ? [['rune', item.runeId]] : []),
    ]
    for (const [, id] of fitted) {
      const part = attachment(id)
      if (part)
        result.push({
          key: part.kind,
          label: ITEMS[part.kind].label + ' fitted',
          amount: 1,
          rarity: part.rarity,
          detail: 'Now on your ' + ITEMS[item.kind].label,
        })
    }
  }
  for (const kind of after.blueprints)
    if (!before.blueprints.includes(kind))
      result.push({
        key: kind,
        label: ITEMS[kind as keyof typeof ITEMS]?.label + ' card unlocked',
        amount: 1,
        rarity: 'Epic',
      })
  for (const pet of after.pets)
    if (!before.pets.some((p) => p.id === pet.id) && !Object.values(before.guests).some(p => p.id === pet.id))
      find(pet, {
        key: (pet.stage === 'egg' ? 'egg-' : '') + pet.species,
        label: PETS[pet.species].name + (pet.stage === 'egg' ? ' egg' : ''),
        amount: 1,
        rarity: pet.rarity,
        stamp: pet.traits.map(t => TRAITS[t].name).join(' · '),
      })
  for (const r of after.research)
    if (!before.research.some((s) => s.id === r.id))
      add(r.id, r.id === 'rift' ? 'Gravity Well' : 'North Star', 1, r.rarity)
  // Cards won in the Card Vault, and duplicates that raised a card's grade.
  for (const card of after.vault) {
    const old = before.vault.find((entry) => entry.id === card.id)
    if (old && old.rarity === card.rarity && old.mod === card.mod && old.level === card.level) continue
    const starter = STARTER_CARDS.find((entry) => entry.id === card.id)
    const spec = starter ?? deckCard(card.id)
    result.push({
      key: card.id,
      label: (old || starter ? 'Upgraded · ' : 'New card · ') + (spec?.title ?? card.id),
      amount: 1,
      rarity: card.rarity,
      detail:
        'Card Lv ' +
        (card.level ?? 1) +
        (card.mod ? (card.mod === 'prime' ? ' · Prime ' : ' · Mend ') + etchEffect(card.mod) : '') +
        ' · ' +
        (spec?.description ?? ''),
    })
  }
  return result
}
