import { PHAROS, ARECIBO, stations, isStation, type Station } from './farStations.ts'
import { afterWarden } from './afterWardens.ts'
import type { Scene } from './story.ts'
import { crossingAt } from './voyageSites.ts'
import { voyagePrefix } from './voyage.ts'

type Talk = Scene['lines']
const liv = (s: string): Talk[number] => ['Liv', s]
const sera = (s: string): Talk[number] => ['Sera', s]
const inez = (s: string): Talk[number] => ['Inez', s]
type Log = {
  arrival: Talk
  below: Talk
  last: Talk
  warning: Talk[number]
  home: Talk
  name: string
  farewell: string
}

// Liv, Sera and Inez share one radio channel. Any of them can be in the
// field. The crew cannot depend on an optional rescue, ending or letter.
const log: Log[] = [
  {
    arrival: [
      sera('It was quiet for six mornings. This morning the little compass on the sill started tapping against the glass. Three short, three long, three short.'),
      inez('Rescue Nine vanished twenty-six years ago. The distress call is nine minutes old. Get the standing stones in line. I need a bearing.'),
    ],
    below: [
      liv('There’s a braided cable in the peat. I used to tie that knot in Sera’s shoelaces. You can get it undone with mittens on.'),
      sera('There’s a voice on the other end. A woman says to pull when the box goes slack.'),
    ],
    last: [
      inez('The recorder has eight names and a blank line. At the stone clock take the moon on the left or the sun on the right. The watch follows the shadow round.'),
      liv('This box was recording the whole time I was in the capsule. I can hear myself breathing.'),
    ],
    warning: sera('The woman is under the dial. Find the missing hour. When the hand moves, follow the gap one notch.'),
    home: [
      liv('Eilidh sits by our fire turning the brass compass over in her hands. She was on the bridge when Nine ran aground. She remembers hitting something soft.'),
      sera('She puts the compass to my ear. There’s a boy in there trying to whistle.'),
    ],
    name: 'Eilidh',
    farewell: 'Bring the navigator home',
  },
  {
    arrival: [
      sera('Four notes. A breath. Wait at the bell for quiet, or stand on the brass note to answer. A whistle draws the guards into a line.'),
      inez('The shaft runs down through seven floors of the city. That boy is at the bottom with half a pocket of air.'),
    ],
    below: [
      liv('Cem. He’s scratched it on the wall over and over, a little higher up each time.'),
      inez('Open the valve, get back before it kicks, then come in and seal it. I’ll count his breaths.'),
    ],
    last: [
      sera('He’s teaching me the tune. He left his mother a message in a tin. He thinks I’ll be the one who gets out.'),
      liv('Keep the pump moving. If he whistles, follow it from side to side. He can deliver that message himself.'),
    ],
    warning: inez('The door rolls back on the third beat. Cross behind it before he gets the pin in.'),
    home: [
      sera('Cem’s mother runs up from the fire in her socks. Eilidh has been waiting twenty-six years to hear what was in the tin.'),
      liv('A tooth. He’d swallowed the last one and he wanted proof this time. He gives me his lamp on the condition that I check it for teeth.'),
    ],
    name: 'Cem',
    farewell: 'Reunite Cem and Eilidh',
  },
  {
    arrival: [
      inez('The next stretch of tape is hot enough to curl. Look at the black rock on the shore. Read the letters backwards.'),
      liv('RESCUE. There’s a line as thick as my wrist going straight into the lava. Somebody on the other end is hauling back.'),
    ],
    below: [
      sera('Rúnar, the engineer. He says the pumps are lifting seawater into the engine room. I can see the water boiling through the seam.'),
      inez('Give the steam room to escape. Back out towards the sea to work both pistons or towards the rift to fire twice in quick succession.'),
    ],
    last: [
      liv('There’s an engine turning inside the island. Each time it fires, I lose a second on my watch.'),
      inez('Match three strokes on the condenser. The steam will drive the sentries back. Watch the lever.'),
    ],
    warning: liv('See the cold strip between the cracks? Cross there. Rúnar’s keeping it cool with his last bucket.'),
    home: [
      inez('Rúnar has brought me a length of copper pipe. There are nine small dents in it, each exactly a minute apart.'),
      liv('I know the sound of that pipe. Someone was knocking on it when I first woke up. I thought it was my heart.'),
    ],
    name: 'Rúnar',
    farewell: 'Cut the engine loose',
  },
  {
    arrival: [
      sera('The lighthouse is pointing inland. Through the roses I can see the shadow of a boat on the abbey wall.'),
      liv('There used to be water here. Trace the old shore. See where the shadow docks.'),
    ],
    below: [
      liv('Someone’s tied a shirt button to every rose. A small white one for Cem. A wooden toggle for his mother.'),
      sera('Alva calls this garden a passenger list that still grows. Keep Cem’s button safe here or take his mother’s toggle on the right.'),
    ],
    last: [
      inez('Eight shadows on deck, even the three sitting here with me. Alva says to focus the lens. Four holes for a button. A figure eight for a toggle.'),
      sera('There’s another shadow at the rail. Mum, turn your head. Oh. It just turned too.'),
    ],
    warning: inez('Stay behind the lamp. The keeper swings it back twice before he sets it down.'),
    home: [
      liv('Alva holds the lens over an old strip of film. Nine didn’t run aground. My capsule came down through her deck.'),
      inez('I filed the accident report. I left the last line empty. Somewhere in Venice there’s a theatre that still runs that film.'),
    ],
    name: 'Alva',
    farewell: 'Develop the photograph',
  },
  {
    arrival: [
      sera('One ticket under the door this morning. It’s damp. My name is on it in eight different hands.'),
      liv('The tide’s running into the theatre. Follow the foam. The holes in the floor go down a long way.'),
    ],
    below: [
      sera('The people in the gallery all say my name. In the front row there’s a man with a silver mask over his good eye.'),
      inez('Renzo can read lips. Hold still for him or step down to the handprint in the water. It will lead you back through the film.'),
    ],
    last: [
      liv('There I am on the screen, reaching for an emergency handle. There’s a little hand on the glass. Cem was trying to get me out.'),
      sera('Wind the clock. Take the lower handle if you followed the hand. For once I want to see what happened after the picture went dark.'),
    ],
    warning: inez('That weight comes back along the same line. Wait for the water to turn before crossing it.'),
    home: [
      sera('The last frame is your mouth, Mum. Renzo writes down what you were saying. “Tell Sera I missed the boat.”'),
      liv('I thought I’d made a very good joke. What a ridiculous thing to remember. I thought I’d drowned.'),
    ],
    name: 'Renzo',
    farewell: 'Watch the last frame',
  },
  {
    arrival: [
      liv('At the entrance to the canyon a woman is pouring a cup of water into a groove in the rock. It runs uphill.'),
      inez('Nura. Nine’s medic. She measured out eight cups for the people on board. She’s gone back for a ninth.'),
    ],
    below: [
      sera('A small handprint beside a pile of coins. Cem paid twice. He wanted somebody to look after the woman in the glass.'),
      liv('There’s enough here for everyone if we keep the sand out of the measure.'),
    ],
    last: [
      inez('Four channels run to the bottom of the cistern. Take the ford to cross the current first or follow the high shelf to cross it last.'),
      liv('Nura’s still counting. She had her fingers on my wrist when the crew went missing. That’s why she can hear my heart.'),
    ],
    warning: sera('Those two channels empty together. Get clear of the mouth before he opens the sluice.'),
    home: [
      liv('Nura makes me drink from the painted flask. I tell her the water tastes like the inside of a kettle. She starts to cry.'),
      sera('Those are the first words she’s heard you say in twenty-six years. Try saying thank you as well.'),
    ],
    name: 'Nura',
    farewell: 'Take a drink',
  },
  {
    arrival: [
      inez('The station is broadcasting tomorrow’s weather. Snow at sea level, fog lifting at six. I recognise the pause before “six”.'),
      sera('It’s you. You used to read the forecast when I couldn’t sleep. Take the cable up. I want to hear where this one ends.'),
    ],
    below: [
      liv('There’s a parcel under the vault door, warm to the touch. Inside are runner beans and a radio with a loose battery.'),
      inez('I packed that tin for Bo, our radio officer. The valve powers the set. Step back left to send the forecast. Or right to let me tell him I’m sorry.'),
    ],
    last: [
      inez('I could bring the capsule back or bring the boat back. I told Meridian only the capsule had answered.'),
      liv('Give him time to answer. Point the dishes at the part of the North Sea where the land used to be.'),
    ],
    warning: sera('The signal doubles back in the snow. Find a gap and hold it through the second flash.'),
    home: [
      inez('Bo hands me the radio. I’ve rehearsed an apology for twenty-six years and all I can get out is the forecast.'),
      liv('A voice answers from the bottom of the sea. “That gives us until six. Leave the light on.”'),
    ],
    name: 'Bo',
    farewell: 'Answer the pilot',
  },
  {
    arrival: [
      sera('The sea is gone. I can see roots, hearthstones, a street of little houses. There are birds walking on the roofs.'),
      inez('Low water lasts nine minutes on the pilot’s watch. Mark a way through the forest before the tide finds it.'),
    ],
    below: [
      liv('Eight sets of wet footprints and a long scrape down the middle. They carried me all the way through this village.'),
      sera('One set turns back. Follow it. Tove is still on the boat.'),
    ],
    last: [
      inez('The empty line is for the person they picked up. I’ve written Liv. Nine of us. Listen from shore or go towards the boat and stand still for the second flash.'),
      liv('Three short on the radio. Two back from the deck. Sera, how did the pilot know our knock?'),
    ],
    warning: sera('You taught her while she kept you awake. Break the thing wearing her coat, then walk to the white step on the orange boat. I’ll put the kettle on.'),
    home: [
      liv('Tove takes the wheel. The nine minutes run out halfway up our stream. She ties up at the foot of the bridge and asks if we have a spare chair.'),
      sera('I tell her we’ve got a whole house. Then I open the door before anybody has to knock.'),
      inez('On the last line of the report, in the space marked “Time recovered”, I write “Just before breakfast”.'),
    ],
    name: 'Tove',
    farewell: 'Go home for breakfast',
  },
]

// No side route presupposes that the other one has been visited. Eilidh
// and her son are home before the first. Tove is home before the second.
const letters: Record<Station, Log> = {
  [PHAROS]: {
    arrival: [
      sera('Eilidh mended my coat this morning. I found a bit of green glass sewn inside the cuff. She said to keep it near a window.'),
      inez('Alexandria harbour. I can see the old lighthouse through the new breakwater. Haul the mirror in from the quay before the two tides cross.'),
    ],
    below: [
      liv('There’s a child’s height marked on every column. Cem, aged four. Cem, aged five. The last mark comes up to my shoulder.'),
      sera('While he was missing, she came here every birthday and guessed how tall he’d be. Turn that brass dial. Let’s see where she was looking.'),
    ],
    last: [
      inez('The extra bearing goes straight through our house. Raise the mirror. Catch the amber light, then blue, then green. The shutter opens on its own.'),
      liv('I held a lamp to my window for you once, Sera. Stood on a chair so you could see it over the fence.'),
    ],
    warning: sera('I saw it from the bus. Mum, get out of the glare. There’s a shadow between those two beams. Move with it.'),
    home: [
      liv('We put the green glass in the lamp. Cem stands against the doorpost. Eilidh sets a ruler on his head and makes one short line in pencil.'),
      sera('She guessed wrong by half an inch. We can hear the two of them laughing from all the way down by the water.'),
    ],
    name: 'Pharos',
    farewell: 'Light the green lantern',
  },
  [ARECIBO]: {
    arrival: [
      inez('The telescope at Arecibo collapsed years ago. There it is, cable by cable, in the rain. We’ve stepped into a second that survived it.'),
      sera('Listen up on the ridge. Each time the bird falls silent, I hear our kettle whistling in the dish.'),
    ],
    below: [
      inez('They sent a picture in bits towards a cluster of stars in 1974. An answer would take thousands of years. This signal is coming from right under our feet.'),
      liv('The catwalk keeps bouncing under the same raindrop. Take the brake. Give the weight enough cable to reach the other side.'),
    ],
    last: [
      sera('Three receivers around the dish. Stop at each one. Bring their readings to the centre and hold still while I put the picture together.'),
      liv('I can see the roof. I can see us outside it. One of us has a hand on a switch.'),
    ],
    warning: inez('The Listener is feeding the picture back into the same second. Count the year in the pulses. Move between bursts and cut the loop.'),
    home: [
      sera('It was Tove at the switch. She turned on the porch light. One second later nine of us walked in, and Arecibo let the rain fall.'),
      liv('Cem has traced the lights on the ceiling. Eight stars and a space. I ask him where the ninth one is.'),
      inez('He points to the lamp in your hand.'),
    ],
    name: 'Arecibo',
    farewell: 'Hang the star chart',
  },
}

export function afterStories() {
  const chapters: Record<string, Scene> = {}
  for (const i of [...log.keys(), ...stations]) {
    const entry = isStation(i) ? letters[i] : log[i]
    const site = crossingAt(i), keeper = afterWarden(i)!
    const key = voyagePrefix(i)
    const scene = (beat: string, title: string, action: string, lines: Talk) => {
      chapters[key + beat] = { title, picture: 0, vista: i, action, lines }
    }
    const sector = (n: number) => site.places[n].toUpperCase() + ' / ' + site.signals[n][0]
    scene('entry', site.location.split(' · ')[0].toUpperCase() + ' / ' + site.title, site.signals[0][0], entry.arrival)
    scene('veil', sector(1), site.signals[1][0], entry.below)
    scene('vault', sector(2), site.signals[2][0], entry.last)
    scene('boss', keeper.name.toUpperCase() + ' / The watch recording', 'Face the keeper',
      [liv('The tape starts again. “' + keeper.intro + '”'), entry.warning])
    const title = isStation(i) ? 'HOME LIGHTS' : 'RESCUE ' + (i + 1)
    scene('won', title + ' / ' + entry.name, entry.farewell, entry.home)
  }
  return chapters
}
