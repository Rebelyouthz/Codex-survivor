import { prepared } from '../src/progression.ts'
import { bankedOnLoss } from '../src/goods.ts'
// A whole campaign played with the real save file: fight, build, spend, fight again.
// Shows how strong Liv is on her first night, and how many nights each map takes.
// Node 22.6+: node --experimental-strip-types scripts/campaign.mjs [nights] [seeds] [expert|casual]
import { CAMP_GROUND, groundKey } from '../src/campFinds.ts'
import { CombatSim } from '../src/combat.ts'
import { deposits, FieldWork } from '../src/field.ts'
import { familyOf } from '../src/coffer.ts'
import { heroKit } from '../src/heroKit.ts'
import { PET_SPECIES, petDamage } from '../src/pets.ts'
import { BODY_SLOTS, ITEMS, MOD_SLOTS, Progression, RARITIES, SKILLS, petBuild } from '../src/progression.ts'
import { alike, best, prizeGrade } from '../src/reliquary.ts'
import { runXp } from '../src/session.ts'
import { cutOf, piecesOf, SET_IDS } from '../src/sets.ts'
import { phases } from '../src/workshop.ts'
import { pilotStep, rng } from './pilot.ts'

const nights = Number(process.argv[2] ?? 16)
const seeds = Number(process.argv[3] ?? 1)
const pilots = process.argv[4] ? [process.argv[4]] : ['expert', 'casual']
// Compare equal seed ranges, including unfinished attempts. Each line is a
// complete profile. Example: REPORT=1 UNTIL_STAGE=1 node scripts/campaign.mjs 18 30
const until = Number(process.env.UNTIL_STAGE ?? 0)
if (!Number.isInteger(until) || until < 0 || until > 4) throw Error('UNTIL_STAGE must be 0..4')
const ORDER = ['strength', 'vitality', 'haste', 'precision', 'grit', 'agility', 'evasion', 'area', 'luck']

function run(game, seed, pilot) {
  const packed = game.shoulder()
  const kit = heroKit(game, 'standard', packed)
  const stage = game.state.unlockedStage
  // Every map once, then the last one at the highest threat she has opened.
  const threat = game.state.stats.victories < 3 ? 0 : game.state.threat[stage - 1]
  // The same ground as in the game: what her shots and cuts break lies there to be picked up.
  let field = new FieldWork(false, 1)
  const sim = new CombatSim({
    seed,
    stage,
    threat,
    route: true,
    ringbreaker: stage === 1,
    preparationBlocked: !prepared(game.state),
    wardenFinales: true,
    ...kit,
    traceScenery: (x0, y0, x1, y1, power) => {
      const hit = field.contact(x0, y0, x1, y1)
      if (!hit) return
      field.strike(hit.node, x1 - x0, y1 - y0, power)
      return hit.fraction
    },
    sweepScenery: (...blow) => field.sweep(...blow, () => {}),
  })
  let mined = 0
  const spill = (kind, amount, ...where) => {
    mined += amount
    sim.spill(kind, amount, ...where)
  }
  field.spill = spill
  const step = pilotStep(sim, seed, pilot, kit)
  let phase = 1,
    met = 0,
    burnt = 0
  for (let i = 0; i < 60 * 905 && !['dead', 'victory'].includes(sim.status); i++) {
    if (sim.phase !== phase) {
      field = new FieldWork(false, (phase = sim.phase))
      field.spill = spill
    }
    field.advanceTimber(1 / 60, () => {})
    step(i)
    if (sim.atReturnRelay) break
    if (!met && sim.bossSpawned) met = sim.elapsed
    // How much of her life the last duel cost.
    if (met) for (const e of sim.events) if (e.type === 'hurt') burnt += e.power / sim.player.maxHealth
  }
  const won = sim.status === 'victory'
  const safeReturn = sim.atReturnRelay
  if (!safeReturn && !won && sim.status !== 'dead') throw Error('Pilot did not finish: ' + sim.status)
  if (!game.finishRun({
    id: 'night-' + seed,
    outcome: won ? 'victory' : safeReturn ? 'extract' : 'death',
    safeReturn,
    activity: sim.activity,
    fieldGoal: sim.objectives.some((o) => o.complete),
    stage,
    threat,
    xp: runXp({ kills: sim.kills, level: sim.level, elapsed: sim.activity.seconds, phase: sim.phase,
      stage, route: true, status: sim.status, threat }),
    run: {
      time: Math.floor(sim.elapsed),
      kills: sim.kills,
      score: sim.score,
      depth: sim.phase,
      level: sim.level,
      mode: 'map' + stage,
    },
    secured: Object.fromEntries(Object.entries(sim.securedLoot).map(([k, n]) => [k, bankedOnLoss(k, n)])),
    loot: Object.fromEntries(Object.entries(sim.securedLoot).map(([k, n]) => [k, n - bankedOnLoss(k, n)])),
    spoils: sim.spoils,
    bestChain: sim.bestChain,
    relay: !!sim.objectives[2]?.complete,
    vein: !!sim.objectives[1]?.complete,
  }, rng(seed ^ 0x454747))) throw Error('Rejected campaign receipt')
  return {
    stage,
    threat,
    won,
    time: sim.elapsed,
    duel: met && sim.elapsed - met,
    burnt,
    level: sim.level,
    kit,
    sim,
    spoils: sim.spoils,
    mined,
    packed,
  }
}

/** An honest evening in camp: build what is open, then spend everything in a sensible order. */
function camp(game, seed) {
  // Only the few things that turned up round the camp since last time.
  for (const place of CAMP_GROUND) {
    const key = groundKey(...place)
    if (!game.state.depleted.includes(key)) game.gather(place[0], deposits[place[0]].amount, key)
  }
  // A new house often waits for the first use of the last one: build, use, build again.
  for (let pass = 0; pass < 3; pass++) {
    for (const id of phases.flat()) while (!game.buildInfo(id).completed && game.build(id));
    for (const id of phases.flat()) game.visitStation(id)
    spend(game, seed + pass * 31)
  }
  for (const id of ['edge', 'broth']) if (!game.state.workshop.packed.includes(id)) game.pack(id)
}

function spend(game, seed) {
  let roll = seed * 0.137
  const chance = () => (roll = (roll * 9301 + 0.49297) % 1)
  for (const id of [
    'hearth',
    'home',
    'forge',
    'questboard',
    'tuning',
    'archive',
    'apprentice',
    'mastery',
    'rescue',
    'cache',
  ])
    game.claimQuest(id)
  game.findBlade()
  game.claimSupply(game.state.stats.runs)
  for (let grade = 6; grade >= 0; grade--) while (game.openChest(grade, chance(), chance()));
  // Every token goes into the Reliquary. She pushes a lone wheel once and keeps the best of the three.
  while (game.spinReliquary(chance)) {
    let { spin } = game.state.coffer
    const lone = [0, 1, 2].find((i) => alike(spin, i) === 1)
    if (best(spin) === 2 && lone !== undefined) game.pushReliquary(lone, chance)
    spin = game.state.coffer.spin
    game.keepReliquary([0, 1, 2].reduce((a, b) => (prizeGrade(spin, b) > prizeGrade(spin, a) ? b : a)))
  }
  // The family she owns most of goes on first.
  const box = game.state.coffer
  const owned = box.ranks.map((_, id) => id).filter((id) => box.ranks[id])
  const size = (id) => owned.filter((other) => familyOf(other) === familyOf(id)).length
  for (const id of box.equipped) game.equipArtifact(id)
  for (const id of owned.sort((a, b) => size(b) - size(a) || familyOf(a) - familyOf(b))) game.equipArtifact(id)
  // One companion is raised first and comes along. PETS=0 leaves the hatchery empty.
  if (process.env.PETS !== '0' && game.buildInfo('hatchery').completed) {
    const species = PET_SPECIES[(process.env.PET ? PET_SPECIES.indexOf(process.env.PET) : seed) % PET_SPECIES.length]
    if (!game.state.pets.length) game.findEgg(species, chance)
    for (const pet of game.state.pets) if (pet.stage === 'egg') game.petCare(pet.id)
    for (const pet of game.state.pets) game.mergePets(pet.id)
    const worth = (pet) => (pet.stage === 'egg' ? -1 : petDamage(petBuild(pet)))
    const best = [...game.state.pets].sort((a, b) => worth(b) - worth(a))[0]
    if (best && best.stage !== 'egg') game.leadPet(best.id)
  }
  for (const id of Object.keys(SKILLS)) game.learnSkill(id)
  for (let i = 0; game.state.hero.attributePoints && i < 60; i++) game.spendAttribute(ORDER[i % ORDER.length])
  game.ascendHero()
  while (game.research(chance()));
  const bag = () => game.state.inventory
  for (const kind of ['pistol', 'smg', 'shotgun', 'rifle', 'armor', 'boots', 'trousers', 'amulet', 'rings'])
    if (!bag().items.some((i) => i.kind === kind) && game.forge(kind)) game.equip(bag().items.at(-1).id)
  // Alike things are melded, then she dresses: the family she owns most of, and the best of the rest.
  game.mergeAll()
  const rate = (item) => RARITIES.indexOf(item.rarity) * 3 + item.level
  const have = (set) => piecesOf(set).filter((kind) => bag().items.some((i) => i.kind === kind)).length
  const favour = [...SET_IDS].sort((a, b) => have(b) - have(a))[0]
  for (const slot of BODY_SLOTS) {
    const pick = bag()
      .items.filter((i) => ITEMS[i.kind].slot === slot)
      .sort((a, b) => (cutOf(b.kind).set === favour) - (cutOf(a.kind).set === favour) || rate(b) - rate(a))[0]
    if (pick && bag().equipped[slot] !== pick.id) game.equip(pick.id)
  }
  // The best loose part goes into every empty seat.
  for (const base of [bag().equipped.melee, bag().equipped.ranged]) {
    const weapon = bag().items.find((i) => i.id === base)
    for (const slot of ITEMS[weapon?.kind]?.mods ?? []) {
      if (weapon.mods[slot]) continue
      const kind = Object.keys(ITEMS).find((k) => ITEMS[k].slot === slot)
      if (!bag().items.some((i) => ITEMS[i.kind].slot === slot)) game.forge(kind)
      for (const part of bag()
        .items.filter((i) => ITEMS[i.kind].slot === slot)
        .reverse())
        if (game.attachMod(base, slot, part.id)) break
    }
  }
  for (let i = 0; i < 12; i++) {
    let spent = false
    for (const id of Object.values(bag().equipped)) spent = game.upgradeItem(id) || game.ascendItem(id) || spent
    for (const item of bag().items)
      if (MOD_SLOTS.includes(ITEMS[item.kind].slot) && game.state.workshop.couplings > 4)
        spent = game.upgradeItem(item.id) || spent
    if (!spent) break
  }
}

const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
for (const pilot of pilots)
  for (let seed = Number(process.env.FROM ?? 1); seed <= seeds; seed++) {
    const game = new Progression()
    game.findBlade()
    const rows = []
    for (let night = 1; night <= nights; night++) {
      const r = run(game, 700 * seed + night, pilot)
      camp(game, seed + night)
      const s = game.state
      rows.push({
        night,
        map: r.stage + (r.threat ? '+' + r.threat : ''),
        end: r.won ? 'WON' : r.sim.atReturnRelay ? 'relay' : 'dead',
        ring: r.sim.guardian?.mode ?? '',
        sector: r.sim.phase,
        kills: r.sim.kills,
        time: mmss(r.time),
        duel: r.duel ? Math.round(r.duel) : '',
        burnt: r.duel ? Math.round(r.burnt * 100) + '%' : '',
        cards: r.level,
        damage: r.kit.damageMultiplier.toFixed(2),
        pistol: (r.kit.bonuses[r.kit.starter ?? 'pistol']?.damage ?? 1).toFixed(2),
        life: r.sim.player.maxHealth,
        hero: s.hero.level,
        power: r.kit.attuned ?? '',
        artifacts: s.coffer.ranks.filter(Boolean).length,
        boxes: s.workshop.boxes,
        skills: s.hero.skills.length,
        built: phases.flat().filter((id) => game.buildInfo(id).completed).length,
        'champ/trial/chest': r.sim.championsSlain + '/' + r.sim.trialsWon + '/' + r.sim.chestsOpened,
        parts: s.workshop.parts,
        couplings: s.workshop.couplings,
        'found (c/p)': r.spoils.couplings + '/' + r.spoils.finds.length,
        coins: s.coins,
        pet: r.kit.pet ? r.kit.pet.species + ' ' + r.kit.pet.grade + '/' + r.kit.pet.level : '',
        'load w/s/o/c/e': ['wood', 'stone', 'ore', 'scrap', 'essence'].map((k) => r.sim.securedLoot[k]).join('/'),
        mined: r.mined,
        packed: r.packed.join(' '),
        'left w/s/o/c/e': ['wood', 'stone', 'ore', 'scrap', 'essence'].map((k) => s.resources[k]).join('/'),
        eggs: r.spoils.eggs?.length ?? 0,
        worn: SET_IDS.filter((id) => r.kit.outfit.sets[id])
          .map((id) => id + ' ' + r.kit.outfit.sets[id])
          .join(' '),
      })
      if (r.won && r.stage === until) break
    }
    if (process.env.REPORT === '1') {
      const wins = [1, 2, 3, 4].map(stage =>
        rows.find(r => Number(r.map) === stage && r.end === 'WON')?.night ?? null)
      console.log(JSON.stringify({ pilot, seed, ring: rows.find(r => r.ring && r.ring !== 'sleep')?.night ?? null,
        won: wins[0], wins, first: rows[0].kills, n: rows.length, rows }))
      continue
    }
    console.log(pilot, 'seed', seed)
    console.table(rows)
  }
