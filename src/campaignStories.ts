import type { Scene } from './story.ts'

type Echo = [title: string, picture: number, action: string, dialogue: string, reply?: string]

// Both expeditions revisit the four sites after Liv has broken the staff.
// Each memory belongs to its speaker. The optional song shards stay shared.
const beats = ['entry', 'veil', 'vault', 'boss', 'won'] as const
const sera: Echo[][] = [
  [
    ['SALISBURY / Room for One', 1, 'Charge the runestone',
      'The day after the island I hear a chair drag across our empty kitchen. Its legs have tracked white chalk all the way to the circle.',
      'Take my kit. I’ll stay on the radio this time.'],
    ['CHALK / The Other Hand', 4, 'Reach the vein',
      'Those are my prints. But that little girl pressed both hands into the rock. I had a cast on the left one.'],
    ['THE ARCHIVE / Roll Call', 4, 'Open the passage',
      'Seventeen names in the register. Someone added an eighteenth in blue crayon. It’s mine, Mum. She’s still looking for you.'],
    ['THE WARDEN / Scuff Marks', 4, 'Take back the chair',
      'He’s sitting on her chair. The legs don’t quite touch the ground. Every time he swings he kicks the seat back under him.'],
    ['THE EMPTY CHAIR / A Promise', 4, 'Return to camp',
      'Under the seat is a little brass fox. She’s left me the first piece of our old game.',
      'Hide and seek. Fox always went first. Try the pillars at Göbekli Tepe.'],
  ],
  [
    ['GÖBEKLI TEPE / Ready or Not', 5, 'Wake the prism',
      'I set the fox on the tallest stone. Somewhere inside, a child counts to nine. She never could wait for ten.'],
    ['THE GLASS DESERT / One Step Late', 5, 'Find the glass ore',
      'The girl runs beside me under the glass. When I stop, she takes one more step. Now she’s pointing to the pyramids.'],
    ['THE PYRAMIDS / What the Eye Keeps', 5, 'Reach the core',
      'The builders kept the memory of everyone who waited. Even the years we threw away. All those children grew up. Except this one.'],
    ['THE PRISM / Wrong Answer', 5, 'Silence the prism',
      'It asks what I’ll give to see you again. That’s not a question my mother would ask.',
      'I’m here, Sera. You don’t owe me anything.'],
    ['THE EMPTY CHAIR / A Tooth', 5, 'Return to camp',
      'Inside the prism is a milk tooth wrapped in polar station paper. She’s hidden something under the ice. I used to hide things under my pillow.'],
  ],
  [
    ['ANTARCTICA / The Night Shift', 6, 'Wake the echo stone',
      'A bunk made up for a child. On the wall someone has kept a tally of nights. It goes right around the room.'],
    ['ICE SHAFT / Night Light', 6, 'Reach the isotope vein',
      'There’s a kitchen light down the shaft. I remember lying awake, listening for the scrape of your key.',
      'The spare was on a blue string. You could always tell it by the sound.'],
    ['HOLLOW EARTH / The Spare', 7, 'Find the Curator',
      'There it is. Blue string, brass teeth. She had a way out all this time. Why didn’t she take it?'],
    ['THE CURATOR / Nine More Minutes', 7, 'Protect the Anchor',
      'He starts the timer again each time she gets up. She thinks if she leaves the kitchen for a second, she’ll miss you.'],
    ['THE EMPTY CHAIR / Let Her Know', 7, 'Return to camp',
      'The clock has stopped. She’s gone. The key tastes of salt.',
      'There’s only one kitchen left with a place laid for her. Take the boat.'],
  ],
  [
    ['BLÅ JUNGFRUN / Three Small Knocks', 8, 'Go ashore',
      'I knock three times on the gunwale. From the island I hear three back. She thinks I’m the one who’s lost.'],
    ['THE DROWNED CHURCH / Low Tide', 9, 'Reach the bell bronze',
      'The key fits the church. Behind the door is a child in a yellow coat. We both reach out with our good hand.'],
    ['BLÅKULLA / The Place Card', 10, 'Approach the table',
      'The Host has set one place for the two of us. He’s written my name on both sides of the card. Only one of us gets to go home.'],
    ['THE HOST / Table Manners', 11, 'Break his hold',
      'The girl climbs on the chair. For the first time I can see what she’s been trying to reach. The latch. Keep it open for us, Mum.'],
    ['THE EMPTY CHAIR / Breakfast', 2, 'Return to camp',
      'She walks straight through me. For a moment I’m seven, standing on a chair to help you make toast. I can feel the heat on my fingers.',
      'In the morning Sera sets out two plates. Halfway through breakfast she leans over and steals the crust off mine. She always did.'],
  ],
]
const inez: Echo[][] = [
  [
    ['SALISBURY / A Bad Account', 1, 'Charge the runestone',
      'A bill came under the shop door. One life, paid in full. My mother’s signature at the bottom. She died before I joined Meridian.',
      'Put me on the radio, Inez. Who’s collecting?'],
    ['CHALK / The Small Print', 4, 'Reach the vein',
      'There’s a carbon copy pressed into the chalk. My reset order, with an extra line. A witness can stand in for the missing.'],
    ['THE ARCHIVE / Ink Test', 4, 'Open the passage',
      'I wet my thumb and the name rubs off. Somebody has been trading people with my stamp.'],
    ['THE WARDEN / In Uniform', 4, 'Break the seal',
      'My old supervisor used to jingle those keys when he wanted me to hurry. He’s doing it now. He’s forgotten I know which one opens the till.'],
    ['THE LAST RECEIPT / The Buyer', 4, 'Return to camp',
      'The till holds a glass coin stamped with a vulture. I made the die myself in Turkey.',
      'Show me where you made it. I want to hear this part.'],
  ],
  [
    ['GÖBEKLI TEPE / The First Sale', 5, 'Wake the prism',
      'The first thing I ever sold here was nine minutes of silence. Meridian wanted a clear frequency while you were under the stones.'],
    ['THE GLASS DESERT / The Price', 5, 'Find the glass ore',
      'The glass plays every call I blocked that morning. Children. A whole room of them. I thought it was static.'],
    ['THE PYRAMIDS / A Change of Hands', 5, 'Reach the core',
      'A Grey presses my coin into the wall. It fits an empty eye in the carving. The other eye is watching the South Pole.'],
    ['THE PRISM / My Voice', 5, 'Cut the signal',
      'Listen. That’s me giving the reset order. In the pause before the last word there’s a little tune. My mother sang that over the washing up.'],
    ['THE LAST RECEIPT / Freight', 5, 'Return to camp',
      'The prism holds a packing slip for seventeen receivers. Delivered to the polar station. Signed for by a woman who couldn’t possibly be there.'],
  ],
  [
    ['ANTARCTICA / Goods In', 6, 'Wake the echo stone',
      'Sixteen empty cases. The last one is warm. Someone has been keeping a telephone in there against the cold.'],
    ['ICE SHAFT / Reverse Charges', 6, 'Reach the isotope vein',
      'The phone rings. She asks how I’ve been. Tells me to put my gloves on. Then she asks for the name of someone I can spare.'],
    ['HOLLOW EARTH / A Blank Line', 7, 'Find the Curator',
      'A thousand contracts, one for each family that heard a voice at the church door. Every signature is mine.',
      'Look at the dates. You were six when the first one was signed.'],
    ['THE CURATOR / Counterfeit', 7, 'Protect the Anchor',
      'He’s copying my hands as I move. Left, right, left. Let’s see if the old fraud can do this.'],
    ['THE LAST RECEIPT / A Return Address', 7, 'Return to camp',
      'Under the ink pad is a brass rubbing from the drowned church. The buyer has been there since 1676. Bring a dry match.'],
  ],
  [
    ['BLÅ JUNGFRUN / Final Notice', 8, 'Go ashore',
      'There’s a light in the church. I hear her calling through the boards again. Last time I answered, Meridian got its first plate.'],
    ['THE DROWNED CHURCH / The Witness', 9, 'Reach the bell bronze',
      'I find her name inside the bell. She scratched a second word underneath it. Denied. So that’s where I learned to write it.'],
    ['BLÅKULLA / Settlement', 10, 'Approach the table',
      'Every missing person has a price beside the plate. The Host pushes the book towards me. He has saved the last line for you, Liv.'],
    ['THE HOST / Strike Anywhere', 11, 'Break the bargain',
      'I light the match on his horn. He snatches at the book. There’s the first honest thing I’ve seen him do.'],
    ['THE LAST RECEIPT / No Charge', 2, 'Return to camp',
      'The names rise out of the smoke. For a second I hear her laugh. Back at the shop I take the price tags off all the little things she made.',
      'Inez gives me a brass key. I ask what I owe her. She turns the ledger around so I can read it. The page is clean.'],
  ],
]

export function campaignStories() {
  const scenes: Record<string, Scene> = {}
  for (const [speaker, chapters] of [['Sera', sera], ['Inez', inez]] as const) {
    chapters.forEach((chapter, i) => chapter.forEach(([title, picture, action, line, reply], j) => {
      const key = speaker.toLowerCase() + '-a' + (i + 1) + '-' + beats[j]
      const lines: Scene['lines'] = [[speaker, line]]
      if (reply) lines.push(['Liv', reply])
      scenes[key] = { title, picture, action, lines }
    }))
  }
  return scenes
}
