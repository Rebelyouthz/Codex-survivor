import { speciesNights } from './nightWatch.ts'
import type { PetSpecies } from './pets.ts'
import type { Homestead } from './homestead.ts'

export const callForms = ['trail', 'hearth'] as const
export type CallForm = typeof callForms[number]
export const formGoals = {
  trail: { notes:2, level:4 },
  hearth: { notes:4, level:7 },
}
export function canSing(home: Homestead, pet: { species:PetSpecies; level:number; stage:string }, id:unknown): id is CallForm {
  if (pet.stage !== 'adult' || (id !== 'trail' && id !== 'hearth')) return false
  const need = formGoals[id]
  return pet.level >= need.level && speciesNights(home,pet.species) >= need.notes
}
