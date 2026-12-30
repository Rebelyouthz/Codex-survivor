import { rooms, homePlans, type Room } from './homestead.ts'
import { PETS, PET_SPECIES, type PetSpecies, MOST_PETS } from './pets.ts'
import type { Pet, Progression } from './progression.ts'

/** Its portrait, cut from one sheet of all ten. */
export function petFace(species: PetSpecies, egg = false) {
  const face = document.createElement('span')
  face.className = 'pet-face'
  face.setAttribute('aria-hidden', 'true')
  face.style.setProperty('--at', PET_SPECIES.indexOf(species) * 25 + '% ' + (egg ? 100 : 0) + '%')
  face.style.setProperty('--tint', PETS[species].tint)
  return face
}
export const petName = (pet: Pick<Pet, 'species' | 'stage' | 'nickname'>) =>
  (pet.nickname || PETS[pet.species].name) + (pet.stage === 'egg' ? ' egg' : '')

const rest: Record<Room,string> = { oven:'Under the worktop', garden:'Garden sill', loft:'Foot of the bed', beacon:'Lookout ledge' }
const ready = (p: Pet) => p.stage !== 'egg' && p.assignment === 'home'
type Action = (key: string, label: string, fn: () => boolean, disabled?: boolean, done?: string) => HTMLButtonElement
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = '') => {
  const part = document.createElement(tag)
  if (name) part.className = name
  if (text) part.textContent = text
  return part
}

/** One and the same transaction from the cutaway or from the pen. No hidden
 * automatic swaps. Both participants are visible before the player taps. */
export function cabinGuests(game: Progression, action: Action, here?: Room, reveal?: () => void) {
  const state = game.state
  const { pets, guests, homestead } = state
  const built = rooms.filter(r => homestead.ranks[r])
  if (!built.length || (here && !built.includes(here)) || !game.buildInfo('home').completed ||
    !game.buildInfo('hatchery').completed || (!pets.some(p=>p.stage!=='egg') && !Object.keys(guests).length)) return
  const choices = pets.filter(ready)
  const details = make('details', 'bed-stays')
  const head = make('summary')
  const inner = make('div','bed-inside')
  const occupant = here && guests[here]
  const count = Object.keys(guests).length
  const label = here ? (occupant ? petName(occupant) : 'Invite a companion') : 'Cabin guests'
  head.append(make('strong','',label), make('small','',here ? rest[here] : count+' / '+built.length+' resting'))
  if (occupant) head.prepend(petFace(occupant.species))
  details.append(head, inner)
  const message = 'Visiting frees a place in the pen. Guests keep their gear and rest from training. Earn a night on expedition to find a note for each new animal and room pairing.'
  inner.append(make('p','',message))
  const place = make('div','bed-place')
  let selected = here ?? built.find(r=>guests[r]) ?? built[0]
  if (!here && built.length>1) {
    const tabs = make('div','bed-tracks')
    for (const id of built) {
      const current=guests[id]
      const b=make('button','',homePlans[id].name)
      b.type='button'
      b.setAttribute('aria-pressed',String(selected===id))
      if (current) b.prepend(petFace(current.species))
      b.onclick=()=>{
        selected=id
        for(const t of Array.from(tabs.children)) t.setAttribute('aria-pressed',String(t===b))
        render(id)
      }
      tabs.append(b)
    }
    inner.append(tabs)
  }
  inner.append(place)
  function render(room:Room) {
    const old = guests[room]
    const full = pets.length>=MOST_PETS
    place.replaceChildren()
    const invite=(id?:string) => {
      if (!game.visitCabin(room,id,state)) return false
      reveal?.()
      return true
    }
    if (old) {
      const row = make('div','bed-row')
      if (!here) row.append(petFace(old.species))
      const read=make('div')
      read.append(make('b','',petName(old)),make('small','',old.rarity+' · Lv '+old.level+(old.nickname?' · '+PETS[old.species].name:'')))
      row.append(read)
      if (!full) row.append(action('pet-wake-'+room,'To pen',()=>invite(),false,petName(old)+' is back in the pen.'))
      place.append(row)
      if (full) place.append(make('p','','Pen full · Swap to bring '+petName(old)+' back.'))
    } else if (!here) {
      place.append(make('strong','',rest[room]+' · Free'))
    }
    if (!choices.length) {
      if (!old || full) place.append(make('p','','Hatch a companion or bring one home from duty.'))
      return
    }
    const box=make('div','bed-row bed-pick')
    const pick=make('select')
    pick.setAttribute('aria-label','Companion to rest in the '+homePlans[room].name)
    const photo=make('span','bed-icon')
    const controls=make('div','bed-button')
    for (const p of choices) pick.append(new Option('#'+(pets.indexOf(p)+1)+' · '+petName(p), p.id))
    const preview=()=>{
      const next=choices[pick.selectedIndex]
      if (!next) return
      photo.replaceChildren(petFace(next.species))
      const now=action('pet-stay-'+room,old?'Swap':'Invite',()=>invite(next.id),false,
        petName(next)+' is resting in the '+homePlans[room].name+'.'+(old?' '+petName(old)+' is back in the pen.':''))
      now.setAttribute('aria-label',(old?'Swap '+petName(old)+' for ':'Invite ')+petName(next)+' · '+homePlans[room].name)
      controls.replaceChildren(now)
    }
    pick.onchange=preview
    box.append(photo,pick,controls)
    place.append(box)
    preview()
  }
  details.ontoggle=()=>{
    if (details.open && !place.childElementCount) render(selected)
  }
  return details
}
