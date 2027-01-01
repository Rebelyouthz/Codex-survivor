import { isArcanum } from './arcana.ts'
import { catalogueView, type CatalogueEntry } from './cardAccess.ts'
import { VAULT, petSlot, type CombatSim } from './combat.ts'
import { weapons } from './manualLoadout.ts'
import { isComplete, type ProgressionState } from './progression.ts'

const vault = new Set(VAULT.map(c => c.id))
const recipes = new Set<string>(Object.values(weapons))

/** The full catalogue remains available to the simulation. The journal and
 * its search index describe places the player can actually visit today. */
export function archiveShelf(state: ProgressionState, run?: CombatSim) {
  const board = isComplete(state, 'questboard')
  const school = isComplete(state, 'observatory')
  const home = isComplete(state, 'home')
  const forge = isComplete(state, 'forge')
  const pets = isComplete(state, 'hatchery')
  const rows: CatalogueEntry[] = []
  for (const row of catalogueView(state, run)) {
    const { c, type, held, rank, goal } = row
    const id = c.id
    const companion = petSlot(id)
    const vaultOnly = vault.has(id) && !(forge && recipes.has(id))
    const blocked =
      (goal && !board) || (isArcanum(id) && !school) || (companion && !pets) ||
      ((id === 'katana' || type === 'Synergy') && !home) ||
      (vaultOnly && !board) ||
      (id !== 'pistol' && id !== 'katana' && !vault.has(id) && recipes.has(id) && !forge)
    // An earned or active card stays visible on migrated saves. Never
    // advertise a second source while its workroom is still closed.
    if (blocked) {
      if (!held && !rank && (row.status === 'Locked' || row.status === 'Ready')) continue
      row.route = rank ? 'In your current build.' : 'Saved in your collection.'
      row.needs = ''
      row.goal = undefined
      row.meter = undefined
    } else if (vault.has(id) && recipes.has(id) && (!board || !forge)) {
      row.route = forge ? 'Craft at the Forge.' : 'Draw in the Card Vault or find in an eligible chest.'
    } else {
      rows.push(row)
      continue
    }
    row.search = [c.title, id, type, row.route, row.needs, c.description].join(' ').toLowerCase()
    rows.push(row)
  }
  return rows
}
