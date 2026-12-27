import { paths } from './paths.ts'
import type { Progression } from './progression.ts'

const endings = {
  names: {
    title: 'Let the names stand',
    action: 'Lay the plate on the table',
    change: 'Six brass plates on the middle bridge. Read the small things people remember about each other.',
  },
  map: {
    title: 'Give back the map',
    action: 'Pass the plate to Sera',
    change:
      'A red mailbox by the pine northeast of the watermill. Complete each side trail again to recover four unsent letters.',
  },
}
const plates = [
  [
    'Yr',
    'Yr files a notch in the waterwheel. Every ninth turn I hear a spoon touch china. She makes me promise to keep quiet about the piece of cutlery missing from the kitchen.',
  ],
  [
    'Inez',
    'Inez weighs a sack of nails twice. I see her thumb under the pan. She says the new roof on my cabin is too heavy already.',
  ],
  ['Liv', '“Mum always sings the high part low,” Sera writes. I cross out “always”. In the morning it’s back.'],
  [
    'Sera',
    'Her little finger healed crooked. Every mitten I’ve knitted since has a bend in just that spot. There’s a pair here big enough to fit me.',
  ],
  [
    'Alma',
    'The woman who carried the green case out of the vault taught me to whistle through an acorn cap. When the cases went missing, that was how we found one another.',
  ],
  [
    'Nadir',
    'He draws the house as seen from above. Through the roof you can see us eating soup. He even gets the chipped side of my bowl right.',
  ],
]
const letters = [
  'Mum, I kept your boots by the door. Ferns grew out of the left one. I’ve moved them both outside in case you come home in a hurry. — Sera',
  'Sera, I pulled a slip of paper out of the salt well. It’s the shopping list I wrote the day I left. Did we really need that much butter? — Liv',
  'Liv, I can hear you on the mast every Tuesday asking for nine minutes more. I’m going to let the clock run down so I can hear what you say next. — Inez',
  'Mum, I needed the butter. I made a birthday cake for every year you missed. The ferry took the last one today. It should get there while the icing is still soft. — Sera',
]
const emblem = `<svg class="atlas-mark" viewBox="0 0 100 48" aria-hidden="true" fill="none" stroke="currentColor">
  <path d="M4 23h92M50 0v46M23 23 50 5l27 18-27 18Z"/><circle cx="50" cy="23" r="15"/>
  <path d="M36 16q9-2 14 2 5-4 14-2v14q-9-2-14 2-5-4-14-2Z" fill="#192927" stroke-width="1.5"/>
  <path d="M50 18v14M18 23l-4-4-4 4 4 4zM82 23l4-4 4 4-4 4z"/></svg>`

export function epilogueEntry(game: Progression) {
  if (!game.atlasOpen) return ''
  const { epilogue, unsentLetters } = game.state
  const label = epilogue ? endings[epilogue].title : 'Sera has left a page for you'
  const note = epilogue === 'map' ? ' · ' + unsentLetters.length + '/4 letters' : ''
  return `<section class="path-choices"><button data-path="epilogue"><small>Camp atlas · Giza${note}</small><b>${label}</b></button></section>`
}

const back = '<button class="secondary" data-path="trail-back">Missions</button>'
const atlas = '<button class="secondary" data-path="epilogue">Back to atlas</button>'
const heading = (title: string) =>
  `<span class="kicker">GIZA · CAMP ATLAS</span>${emblem}<h2 id="modal-heading">${title}</h2>`

function invitation(preview: string | undefined) {
  if (preview === 'map' || preview === 'names') {
    const page = endings[preview]
    return `${heading(page.title)}<p>${page.action}. ${page.change}</p>
      <p>This choice is permanent for this profile. You can still return to Giza and complete the vault.</p>
      <div class="modal-actions">${atlas}<button class="primary" data-path="epilogue" data-bind="${preview}">Confirm · ${page.title}</button></div>`
  }
  return `${heading('The eighteenth place')}
    <p>On the back of the Namekeeper’s plate, I find the order. Seventeen women sent home. One witness kept in exchange.</p>
    <p>“Nadir drew a way out for every one of you,” Sera says through the receiver. “There’s room for one more line. What do we write?”</p>
    <div class="path-choices">${Object.entries(endings)
      .map(
        ([id, page]) =>
          `<button data-path="epilogue" data-preview="${id}"><small>Preview</small><b>${page.title}</b><span>${page.change}</span></button>`,
      )
      .join('')}</div>
    <div class="modal-actions">${back}</div>`
}

function readPage(game: Progression, leaf: string | undefined) {
  const { epilogue, nadirAtTable, unsentLetters } = game.state
  const home = game.hasFinding('nadir')
  const names = epilogue === 'names'
  const entries = names ? plates : paths.map((path, i) => [path.title, letters[i]])
  const ready = (i: number) => (names ? i !== plates.length - 1 || home : unsentLetters.includes(i + 1))
  const index = entries.findIndex((_, i) => leaf === String(i) && ready(i))
  if (index >= 0) {
    const [title, body] = entries[index]
    return `${heading(title)}<p>${body}</p><div class="modal-actions">${atlas}</div>`
  }

  const story = names
    ? `<p>Sera reads the names on the plate. At the sixth she gets the surname wrong. ${
        nadirAtTable
          ? '“That’s my mother,” Nadir interrupts. “You want the other one.” Inez laughs until she has to sit down.'
          : 'She waits for the correction. In the silence I hear Inez drag one more chair across the floor.'
      }</p>
      <p>By morning small brass plates line the middle bridge. Someone has left a pencil beside each one.</p>`
    : `<p>Sera turns the plate over. She draws a line from the jetty to the trees. ${
        nadirAtTable
          ? 'Nadir leans across her wrist and draws from the other end.'
          : 'A pencil moves on the far side of the glass, drawing from the other end.'
      }</p>
      <p>The lines meet at a pine northeast of the watermill. In a red mailbox I find a cup with the mark of Sera’s first tooth under the handle. I put it beside the one at home and fill them both.</p>`
  const portrait = home
    ? `<p>${nadirAtTable ? 'That evening' : 'The evening we finally bring him home'}, Nadir draws us at the table. “Your turn,” Sera says, taking the pencil. “There’s no room,” he says. She slides another sheet against the first and draws right across the seam.</p>`
    : '<p>One chair is still empty. Find the paper birds on the Terrace of Rain in Giza.</p>'
  const shelf = entries
    .map(([title], i) =>
      ready(i)
        ? `<button data-path="epilogue" data-leaf="${i}"><small>${names ? 'Brass plate' : 'Read letter'} · 0${i + 1}</small><b>${title}</b></button>`
        : `<button disabled>${names ? 'Blank · Bring Nadir home' : 'Finish ' + title}</button>`,
    )
    .join('')
  return `${heading(names ? endings.names.title : endings.map.title)}${story}${portrait}
    <div class="path-choices"><div>${names ? 'On the bridge' : 'Unsent letters · ' + unsentLetters.length + ' / 4'}</div>${shelf}</div>
    <div class="modal-actions">${back}</div>`
}

export function openEpilogue(
  game: Progression,
  modal: string,
  data: DOMStringMap,
  show: (kind: string, html: string) => void,
  saved: () => void,
) {
  if (!game.atlasOpen || (modal !== 'deploy' && modal !== 'epilogue')) return
  if (data.bind !== undefined) {
    if (modal !== 'epilogue' || !game.bindAtlas(data.bind)) return
    saved()
  }
  show('epilogue', game.state.epilogue ? readPage(game, data.leaf) : invitation(data.preview))
}
