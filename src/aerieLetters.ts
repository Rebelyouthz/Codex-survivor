import { eyries, SOCOTRA, type AerieIndex } from './aerie.ts'
import { hasPost, letterPrize, letterSites, newLetter, packedLetter } from './aeriePost.ts'
import type { Progression } from './progression.ts'
import type { GameSound } from './sound.ts'
import './aerieLetters.css'

// The three scraps refer to Liv's coat, Inez's receipt and Sera's scarf.
// Each can be the first letter. Only the last opens the shared ending.
const pages = [
  {
    icon: 'M12 20V10M12 16Q11 12 4 11M12 14Q14 11 20 11M3 11Q2 6 8 7Q10 1 15 6Q22 5 21 11ZM7 20H17',
    ink: '#fcb978',
    title: 'The left pocket',
    note: '“I sewed a ribbon to the saddle. Ask the tree what Kindle hid in the pocket of your old coat.”',
    answer: '“A brass button. I counted the holes when you were asleep. She gave it back with a very small tooth still in one.”',
  },
  {
    icon: 'M12 2V22M3 7L21 17M3 17L21 7M7 5L12 8L17 5M7 19L12 16L17 19M3 10V14M21 10V14',
    ink: '#a5e8e4',
    title: 'The year we kept',
    note: '“I tore up the receipt. Inez says the wind kept the writing. Can Kindle find the part with my name?”',
    answer: '“My name is gone. On the back, in her smallest handwriting, Inez wrote down every word of the first song I sang.”',
  },
  {
    icon: 'M2 19L8 9L11 12L15 5L22 19ZM7 19Q12 8 17 19M13 9L16 10L17 8M2 5Q6 2 9 5',
    ink: '#c7b5ff',
    title: 'One loose thread',
    note: '“The red end of my scarf came off on the mountain. I still feel a tug when she takes off. Follow it for me.”',
    answer: '“There was a little knot in the red thread for every night I knocked. The last knot is too big for my fingers. She tied it.”',
  },
] as const

export function openLetters(host: HTMLElement, book: Progression, sound: GameSound) {
  function show(site: AerieIndex) {
    const campaign = book.state.campaign
    if (!hasPost(campaign)) return
    const here = site - SOCOTRA, page = pages[here]
    const letters = campaign.log?.letters
    const old = packedLetter(campaign)
    const read = eyries.filter(i => letters?.[i] === 'read').length
    const state = letters?.[site]
    const back = state === 'read', sealed = state === 'sealed', packed = state === 'packed'
    const tabs = eyries.map((key,i) => {
      const status = letters?.[key]
      const tag = status === 'read' ? 'Read' : status === 'sealed' ? 'Reply' : status === 'packed' ? 'Tied' : ''
      return '<button style="--post-ink:' + pages[i].ink + '" aria-pressed="' + (key===site) + '" data-note>' +
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + pages[i].icon + '"/></svg>' +
        '<span>' + letterSites[i] + (tag ? '<small>' + tag + '</small>' : '') + '</span></button>'
    }).join('')
    const action = (caption: string, command: string) => '<button data-mail="' + command + '">' + caption + '</button>'
    const reply = sealed ? action('Open reply · +' + letterPrize + ' essence','open') : ''
    const pack = old ? 'Move ribbon from ' + letterSites[old-SOCOTRA] : 'Tie letter to saddle'
    const go = campaign.log?.mounted ? '<button data-action="sky-route" data-letter="' + site + '">Choose expedition</button>' :
      action('Saddle up','ride')
    const controls = sealed || back ? reply : packed ? go + action('Untie','tie') : action(pack,'tie')
    const line = read === 3 ? 'Sera sews all three scraps into the nest. Tonight Liv taps once on the glass. Two voices answer.' :
      back ? 'Filed at the nest · +' + letterPrize + ' essence received.' :
      sealed ? 'Kindle came home with a folded note under her wing.' :
      letterSites[here] + ' · After signal 1, Dash through 3 blue rings in one flight before the gate. Win the run.'
    host.innerHTML = '<section class="sky-mail"><header><button data-action="sky-nest">‹ Nest</button>' +
      '<h2 id="modal-heading">Sera’s letters</h2><b>' + read + '/3</b></header>' +
      '<div class="sky-stamps">' + tabs + '</div>' +
      '<article style="--post-ink:' + page.ink + '"><strong>' + page.title + '</strong>' +
      '<p>' + (back ? page.answer : page.note) + '</p></article><p role="status">' + line + '</p>' +
      (controls ? '<footer>' + controls + '</footer>' : '') + '</section>'
    host.scrollTop = 0
    const buttons = host.querySelectorAll<HTMLButtonElement>('[data-note]')
    buttons.forEach((button,i) => {
      button.onclick = () => { if (host.contains(button)) show(eyries[i]) }
    })
    buttons[here].focus({preventScroll:true})
    host.querySelectorAll<HTMLButtonElement>('[data-mail]').forEach(button => {
      button.onclick = () => {
        if (!host.contains(button)) return
        const cmd = button.dataset.mail
        try {
          const saved = cmd === 'open' ? book.openLetter(site) :
            cmd === 'ride' ? book.rideDragon(true) : book.packLetter(site,old)
          if (saved) sound.sky(cmd === 'open' ? 'answer' : cmd === 'ride' ? 'saddle' : 'nest')
        } catch {
          host.querySelector('[role="status"]')!.textContent = 'Could not save your letter. Try again.'
          return
        }
        show(site)
      }
    })
  }
  const c = book.state.campaign
  show(newLetter(c) ?? packedLetter(c) ?? eyries.find(i => !c.log?.letters?.[i]) ?? SOCOTRA)
}
