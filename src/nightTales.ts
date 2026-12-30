import type { PetSpecies } from './pets.ts'
import type { Room } from './homestead.ts'

type Page = readonly [title:string, note:string]

/** Liv's notes can be found in any order. Each household object is there
 * from the first furnishing, even if the room has never been upgraded. */
export const tales: Record<PetSpecies, Record<Room, Page>> = {
  mossling: {
    oven:['First snow','A line of white paw prints runs from the flour to my boots. Sera says there were seven foxes when she came in. I only own one flour tin.'],
    garden:['The soft way','The fox has worn a path through the mint. A straight line would have been shorter. I got down on my hands and knees. From there you can see every door.'],
    loft:['Red wool','It pulled a thread from my good sock and took it downstairs. Now there’s a red line all the way from my bed to Sera’s chair.'],
    beacon:['Out and back','We watched a little red light run down the road and turn at the bridge. By the time the fox came back I’d put my coat on. Tomorrow I’ll go too.'],
  },
  sparkwing: {
    oven:['One blue grain','Sera lifted the bowl in the dark. One blue grain of salt jumped to her finger, then to mine. The moth slept right through it.'],
    garden:['The wire','Rainwater hung in beads along the fence. Sparkwing tapped the wire. The whole garden lit up, bead by bead, all the way to the gate.'],
    loft:['Summer thunder','The first flash put two enormous wings on my ceiling. In the pause before the thunder I felt the smallest feet walk over my hand.'],
    beacon:['Postscript','I turned the lamp out. The moth flashed twice more, waited, then once. Far across the quarry somebody flashed back.'],
  },
  grim: {
    oven:['The burnt end','I always leave the last crust. This morning a black nose pushed it back across the table to me. I had forgotten to eat again.'],
    garden:['Something at the gate','Grim growled once and the leaves bowed away from the door. A hedgehog sneezed. They spent the rest of the night sharing the dry patch.'],
    loft:['Night watch','I woke up clinging to the edge of the mattress again. The dog had the corner of the blanket between its teeth. It was tucking me in.'],
    beacon:['Three hills','A bark went out over the water. Three hills gave it back. The last echo came from the path home, just ahead of Sera’s boots.'],
  },
  corbie: {
    oven:['Breakfast for two','Two spoons, two cups, two heels of bread. I turned round for the butter. The raven had set a third place by the window.'],
    garden:['Nine black seeds','I found nine seeds planted in two circles. Corbie dug them all up and did it again the other way round. Very particular about the middle.'],
    loft:['The collection','My lost button, a bone needle, a bent pin and the key to my old flat. Sera held it up to the light. Neither of us could say which city.'],
    beacon:['Roll call','The raven tapped a brass screw every time a light came on in camp. After the last one he turned to the dark hillside and waited. So did I.'],
  },
  knucker: {
    oven:['Too hot','A thread of mist slid across the table and settled on my tea. It was exactly cool enough to drink. The dragon was still asleep in the basin.'],
    garden:['A door of ice','Four little springs froze in a row across the path. On the other side the first green shoot had pushed through the frost. I walked round.'],
    loft:['Low tide','Water ticking under the bed kept me awake. I looked down and saw a dark sea in a cup. Something very big turned over at the bottom.'],
    beacon:['The other shore','The lamp reflected on the pool in four bright steps. The dragon put one foot on the first. I called it back before I could see where they led.'],
  },
}

export const finalPage: Page = ['The third place','I set three cups out tonight. Sera took my other hand and laid it flat on the empty chair. On the radio, under the rain, I heard my own voice as a girl. “You can stop counting now. I got home.”']
