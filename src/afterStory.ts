import { afterWardens } from './afterWardens.ts'
import type { Scene } from './story.ts'
import { sites } from './voyageSites.ts'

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
      inez('Rescue Nine went missing before Sera was born. The distress call is nine minutes old. Get the standing stones in line. I need a bearing.'),
    ],
    below: [
      liv('There’s a braided cable in the peat. I used to tie that knot in Sera’s shoelaces. You can get it undone with mittens on.'),
      sera('There’s a voice on the other end. A woman says to pull when the box goes slack.'),
    ],
    last: [
      inez('The recorder has eight names and a blank line. The sun’s been out for an hour. Watch the ninth shadow. It moves the other way.'),
      liv('This box was recording the whole time I was in the capsule. I can hear myself breathing.'),
    ],
    warning: sera('The woman is under the dial. Stay in the gap where the hour hand should be.'),
    home: [
      liv('Eilidh sits by our fire turning the brass compass over in her hands. She was on the bridge when Nine ran aground. She remembers hitting something soft.'),
      sera('She puts the compass to my ear. There’s a boy in there trying to whistle.'),
    ],
    name: 'Eilidh',
    farewell: 'Bring the navigator home',
  },
  {
    arrival: [
      sera('Every time the wind drops, I can hear him. Four notes, a breath, four more. Let the stones go quiet.'),
      inez('The shaft runs down through seven floors of the city. That boy is at the bottom with half a pocket of air.'),
    ],
    below: [
      liv('Cem. He’s scratched it on the wall over and over, a little higher up each time.'),
      inez('Open the valve, get back before it kicks, then come in and seal it. I’ll count his breaths.'),
    ],
    last: [
      sera('He’s teaching me the tune. He left his mother a message in a tin. He thinks I’ll be the one who gets out.'),
      liv('Keep the pump moving. He can deliver it himself.'),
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
      inez('Give the steam room to escape before you close it. He’s standing on the other side.'),
    ],
    last: [
      liv('There’s an engine turning inside the island. Each time it fires, I lose a second on my watch.'),
      inez('Match three strokes on the condenser. I want to know where those seconds go.'),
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
      sera('Alva has a needle between her teeth. She says the garden is the only passenger list that still grows. Keep the roots safe.'),
    ],
    last: [
      inez('Eight shadows on deck, even the three sitting here with me. Alva says to put the pieces of the lens back in line.'),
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
      inez('Renzo is the projectionist. He can read lips. Hold still and let him see you.'),
    ],
    last: [
      liv('There I am on the screen, reaching for an emergency handle. There’s a little hand on the glass. Cem was trying to get me out.'),
      sera('Wind the clock past the cut. For once I want to see what happened after the picture went dark.'),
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
      inez('Four channels run to the bottom of the cistern. Join them up and I can lift her out.'),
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
      inez('I packed that tin. Bo, our radio officer, took it aboard. Let the air out slowly. We’ll need those seeds.'),
    ],
    last: [
      inez('I could bring the capsule back or bring the boat back. I told Meridian only the capsule had answered.'),
      liv('You can still put the call through. Point the dishes at the part of the North Sea where the land used to be.'),
    ],
    warning: sera('The signal doubles back in the snow. Switch lanes when you see the second flash.'),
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
      inez('The blank line on the manifest is for the person they picked up. I’ve written Liv’s name in the space. We have nine.'),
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
export function afterStories() {
  const chapters: Record<string, Scene> = {}
  for (const [i, entry] of log.entries()) {
    const site = sites[i], keeper = afterWardens[i]
    const key = (i < 4 ? 'soundings-' : 'eclipse-') + 'a' + (i % 4 + 1) + '-'
    const scene = (beat: string, title: string, action: string, lines: Talk) => {
      chapters[key + beat] = { title, picture: 0, vista: i, action, lines }
    }
    const sector = (n: number) => site.places[n].toUpperCase() + ' / ' + site.signals[n][0]
    scene('entry', site.location.split(' · ')[0].toUpperCase() + ' / ' + site.title, site.signals[0][0], entry.arrival)
    scene('veil', sector(1), site.signals[1][0], entry.below)
    scene('vault', sector(2), site.signals[2][0], entry.last)
    scene('boss', keeper.name.toUpperCase() + ' / The watch recording', 'Face the keeper',
      [liv('The tape starts again. “' + keeper.intro + '”'), entry.warning])
    scene('won', 'RESCUE ' + (i + 1) + ' / ' + entry.name, entry.farewell, entry.home)
  }
  return chapters
}
