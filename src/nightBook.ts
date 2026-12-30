import { printRoom } from './nightSeals.ts'
import { rooms, homePlans, type Room, type Homestead } from './homestead.ts'
import { PETS, PET_SPECIES, type PetSpecies } from './pets.ts'
import { smallCount, pawPrint, fullWatch, speciesNights } from './nightWatch.ts'
import { finalPage, tales } from './nightTales.ts'
import { sleepingPortrait } from './bedtimeArt.ts'

function node<K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') {
  const part = document.createElement(tag)
  if (style) part.className = style
  if (text) part.textContent = text
  return part
}

export function nightBook(home: Homestead, focus?: Room) {
  const watch = home.watch ?? 0
  if (!watch) return
  const book = node('details', 'bed-stays night-book')
  const cover = node('summary')
  const count = smallCount(watch)
  cover.append(node('strong','','Liv’s night book'),node('small','',count+' / 20 notes'))
  book.append(cover)
  book.ontoggle = () => {
    if (!book.open || book.childElementCount > 1) return
    const inside = node('div','bed-inside')
    const friends = node('div','night-friends')
    const pages = node('div','night-rooms')
    const sheet = node('article','night-paper')
    sheet.setAttribute('aria-live','polite')
    const hint = node('p')
    const signed = node('small','night-key')
    const seal = node('span','night-seal')
    const title = node('strong')
    const body = node('p')
    sheet.append(seal,signed,title,body)
    const leaves = new Map<Room,HTMLButtonElement>()
    const tabs = new Map<PetSpecies,HTMLButtonElement>()
    let chosen: PetSpecies
    let current = focus
    for (const species of PET_SPECIES) {
      const nights = speciesNights(home,species)
      if (!nights) continue
      const tab = node('button')
      tab.type = 'button'
      tab.title = PETS[species].name
      tab.setAttribute('aria-label',tab.title+' · '+nights+' of 4 notes')
      tab.innerHTML = sleepingPortrait(species)
      tab.append(node('span','',nights+' / 4'))
      tab.onclick = () => select(species)
      tabs.set(species,tab)
      friends.append(tab)
    }
    function page(room: Room) {
      current = room
      for (const [r,button] of leaves) button.setAttribute('aria-pressed',String(room === r))
      seal.innerHTML = printRoom(room)
      signed.textContent = PETS[chosen].name+'  ·  '+homePlans[room].name
      const entry = tales[chosen][room]
      title.textContent = entry[0]
      body.textContent = entry[1]
    }
    function select(species: PetSpecies) {
      chosen = species
      for (const [key,tab] of tabs) tab.setAttribute('aria-pressed',String(species === key))
      for (const [room,button] of leaves) {
        const earned = !!(watch & pawPrint(species,room))
        button.disabled = !earned
        button.setAttribute('aria-label',homePlans[room].name+(earned?' · Read':' · Missing note'))
      }
      const missing = rooms.find(r => home.ranks[r] && leaves.get(r)!.disabled)
      const absent = missing ?? rooms.find(r => leaves.get(r)!.disabled)
      hint.textContent = !absent ? PETS[species].name+' · All four notes collected.'
        : (missing ? '' : 'Furnish the '+homePlans[absent].name+' first. ')+
          'Invite a '+PETS[species].name+' to the '+homePlans[absent].name+' before your next expedition.'
      page(current && !leaves.get(current)!.disabled ? current : rooms.find(r=>!leaves.get(r)!.disabled)!)
    }
    for (const room of rooms) {
      const button = node('button','',homePlans[room].name)
      button.type = 'button'
      button.onclick = () => page(room)
      leaves.set(room,button)
      pages.append(button)
    }
    inside.append(friends,pages,sheet,hint)
    if (watch === fullWatch) {
      const third = node('details','night-end')
      third.append(node('summary','',finalPage[0]),node('p','',finalPage[1]))
      inside.append(third)
    }
    book.append(inside)
    select(PET_SPECIES.find(s=>focus && (watch & pawPrint(s,focus))) ?? [...tabs.keys()][0])
  }
  return book
}
