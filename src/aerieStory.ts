import { SOCOTRA } from './aerie.ts'
import type { Scene } from './story.ts'

// A recording is saved under the same key as the playable beat. The archive
// can replay all fifteen without spending care or unlocking a route.
const beats = ['entry','veil','vault','boss','won'] as const
const scenes: Record<string,Scene> = {}
function chapter(n:number, parts: [title:string, action:string, lines:Scene['lines']][]) {
  parts.forEach(([title,action,lines], i) => {
    scenes['aerie-a' + n + '-' + beats[i]] = { title, action, lines, picture: 0, vista: SOCOTRA + n - 1 }
  })
}
chapter(1, [
  ['SOCOTRA / The other pulse','Listen beneath the bark',[
    ['Sera','I found the nine minutes the capsule cut from your tape. Listen. Two hearts.'],
    ['Liv','One is mine. The other one stopped the second they woke me.'],
    ['Inez','It started again last night. Under the oldest tree on Socotra.'],
  ]],
  ['SHU’AB / The drowned mirror','Turn the mirrors',[
    ['Liv','There are pieces of my capsule in the lagoon. I can see our kitchen in every one.'],
    ['Sera','Turn the mirrors towards the cliff. I want to see who was looking back.'],
  ]],
  ['RESIN GROTTO / Nine knocks','Protect the egg',[
    ['Liv','An egg. There’s a little claw moving under the shell.'],
    ['Sera','I used to knock on your glass when nobody was watching. Nine times.'],
    ['Liv','Try it now. Listen, Sera. It knows you.'],
  ]],
  ['THE RESIN THIEF / First heartbeat','Break the seal',[
    ['Inez','That thing has sealed the first beat in its chest. Cut the red thread where it meets the resin.'],
    ['Liv','Keep knocking. I’ll bring both halves of that beat home.'],
  ]],
  ['THE HEARTH / A place at the fire','Bring the egg home',[
    ['Sera','I’ve folded your old coat into a nest. The left pocket still smells of woodsmoke.'],
    ['Liv','There’s frost inside the shell. Inez, where did the warmth go?'],
    ['Inez','The Red Well. Wrap it up. We leave for Danakil at first light.'],
  ]],
])
chapter(2, [
  ['DANAKIL / The price of a minute','Lift the salt gate',[
    ['Inez','A year of life for every minute of warmth. I signed one of those receipts.'],
    ['Sera','Whose year did you buy?'],
    ['Inez','Yours. You had a fever and I was afraid.'],
  ]],
  ['SULPHUR TERRACES / Borrowed heat','Vent the springs',[
    ['Liv','The springs are boiling under a crust of ice. Something is holding it down.'],
    ['Inez','Open the vents one at a time. If the steam turns gold, the well is breathing.'],
  ]],
  ['THE RED WELL / Call and answer','Match the pulse',[
    ['Sera','If you send it all back, do I lose that year?'],
    ['Inez','The collector told us we would. I’ve kept that piece of paper for twenty-six years.'],
    ['Sera','Then give it to me. I want to tear it myself.'],
  ]],
  ['THE BRINE COLLECTOR / Salt lock','Shoot the valve',[
    ['Liv','When he raises the weight, I can see the valve.'],
    ['Inez','The little brass one behind the salt. One clean shot. I’ll hold the line.'],
  ]],
  ['THE HEARTH / Kindle','Hatch the dragon',[
    ['Sera','I’m still here. And something just bit through your coat.'],
    ['Liv','A dragon the size of my glove. What do we call you?'],
    ['Sera','Kindle. Look what she’s drawing in the ash. A mountain with a hole in it.'],
  ]],
])
chapter(3, [
  ['TIANMEN / A hole in the sky','Find the wind line',[
    ['Inez','They took the minute of her first flight and stitched it across Heaven’s Gate.'],
    ['Liv','She can stretch her wings. Every time she tries to leave the ground she’s back in my hand.'],
  ]],
  ['NINETY-NINE TURNS / Following','Read the updraft',[
    ['Liv','She’s following my footprints. How do you show a dragon where the wind is?'],
    ['Sera','Your scarf. Untie one end. Let her chase it.'],
  ]],
  ['HEAVEN’S GATE / The last stitch','Answer the gate',[
    ['Sera','I used to think the nine knocks woke you up.'],
    ['Liv','I heard them every night. I just couldn’t knock back.'],
    ['Sera','You can now.'],
  ]],
  ['THE SKYBINDER / Cut the knot','Face the Skybinder',[
    ['Liv','Every stitch in his sleeve is tied to her wings.'],
    ['Inez','Wait until his hands are apart. Cut the last knot. Then let her go.'],
  ]],
  ['A BORROWED SKY / The tenth knock','Return to the nest',[
    ['Liv','She flew straight through the gate. I stood there in the cold with an empty saddle.'],
    ['Sera','And then?'],
    ['Liv','Nine knocks on the roof. I knocked back once. She came down and folded a wing around me.'],
    ['Sera','Keep the saddle by the fire. Next time you can ask her to take you with her.'],
  ]],
])
export const aerieStories = scenes
