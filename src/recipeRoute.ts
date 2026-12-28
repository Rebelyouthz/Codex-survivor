import type { CombatSim } from './combat.ts'
import { deposits, isResource, type FieldWork, type FieldNode } from './field.ts'
import { GOODS, bankedOnLoss } from './goods.ts'
import { ITEMS, type ItemKind, type ProgressionState } from './progression.ts'
import { pattern, materials } from './workshop.ts'

export type Ingredient = { label: string; need: number; held: number; pack: number; risk: number }

/** The board counts only banked goods. The field ledger also accounts for the pack. */
export function recipeBill(id: ItemKind, state: ProgressionState, sim?: CombatSim) {
  const plan = pattern(state, id)
  if (!plan.known) return
  const { cost, label } = ITEMS[id]
  const rows: Ingredient[] = []
  const missing = new Set<string>()
  for (const kind of GOODS) {
    const need = cost[kind]
    if (!need) continue
    const held = state.resources[kind]
    const pack = !sim || sim.perimeter ? 0 : sim.securedLoot[kind]
    rows.push({ label: deposits[kind].name, need, held, pack, risk: pack - bankedOnLoss(kind, pack) })
    if (held + pack < need) missing.add(kind)
  }
  rows.push({ label: 'Precision parts', need: plan.cost, held: state.workshop.parts, pack: 0, risk: 0 })
  if (plan.material)
    rows.push({ label: materials[plan.material], need: 1, held: state.workshop[plan.material], pack: 0, risk: 0 })
  const ready = plan.ready && !missing.size
  return { label, rows, ready, missing }
}

/** Only positions live on this floor may be followed. Carried goods count once, after pickup. */
export function recipeRoute(id: ItemKind, state: ProgressionState, sim: CombatSim, field: FieldWork, pin?: { x: number; y: number }) {
  const bill = recipeBill(id, state, sim)
  if (!bill) return
  const { label, rows, ready, missing } = bill
  let node: FieldNode | undefined
  let nearest = Infinity
  if (!sim.passage && sim.perimeter === field.camp) {
    for (const n of field.nodes) {
      if (ready && n.kind === 'forge') {
        node = n
        break
      }
      if (!missing.has(n.kind) || n.cooldown > 0 || (!sim.perimeter && n.fallAge !== undefined)) continue
      if (sim.perimeter && n === pin) {
        node = n
        break
      }
      const d = (n.x - sim.player.x) ** 2 + (n.y - sim.player.y) ** 2
      if (d < nearest && n.x ** 2 + n.y ** 2 <= sim.arenaRadius ** 2) {
        nearest = d
        node = n
      }
    }
  }
  const risky = rows.some((row) => row.held + row.pack >= row.need && row.held + row.pack - row.risk < row.need)
  const target = node && isResource(node) ? deposits[node.kind].label : node ? 'Forge' : undefined
  const hint = ready
    ? sim.perimeter
      ? 'Ready to forge'
      : risky
        ? 'Extract to keep enough materials'
        : 'Ready when you return'
    : target
      ? 'Gather · ' + target
      : missing.size
        ? 'No matching deposits here'
        : 'Check workshop supplies'
  return { id, label, rows, ready, risky, node, target, hint }
}
