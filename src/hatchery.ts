import { callBoard } from './callBoard.ts'
import { songbook } from './songbook.ts'
import { nightBook } from './nightBook.ts'
import { cabinGuests, petFace, petName } from './bedtime.ts'
import { openPen } from './penView.ts'
import { stationStats, callRate } from './stationRanks.ts'
import { FEATS } from './feats.ts'
import {
  SCHOOLS,
  broodOdds,
  bredGrade,
  higherGradeChance,
  type PetBuild,
  petReach,
  trainingRank,
  wardTime,
  huntBonus,
  PET_RIG,
  callHaste,
  type TraitId,
  giftText,
  levelCap,
  MOST_TRAITS,
  patrolYield,
  petDamage,
  petNeed,
  PETS,
  PET_SPECIES,
  petWait,
  TRAITS,
} from './pets.ts'
import type { Price } from './purse.ts'
import {
  MOST_PETS,
  petBuild,
  petCareResult,
  petTrio,
  petMergeResult,
  RARITIES,
  type Pet,
  type Progression,
} from './progression.ts'

/**
 * The hatchery's page. One companion stands on the stage with all it can do; below it are its kin, the
 * eggs and the nests. Everything is laid out from the saved profile, so it never shows other numbers
 * than the ones the companion fights with.
 */
type Choice = { id: string; label: string; icon?: string; detail?: string }
export type Desk = {
  game: Progression
  focus: string
  look(id: string): void
  action(key: string, label: string, fn: () => unknown, disabled?: boolean, success?: string): HTMLButtonElement
  priced(button: HTMLButtonElement, price: Price): HTMLButtonElement
  pick(label: string, choices: Choice[]): HTMLButtonElement
  icon(key: string, style?: string): HTMLElement
}
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') => {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}
export { petFace, petName }
const rounded = (n: number) => (Math.round(n * 10) / 10).toString()
const giftIcon = { luck: 'luck', rate: 'tempo', damage: 'edge', evasion: 'dodge', health: 'heart' }
const forage = { wood: 'wood', stone: 'stone', ore: 'ore', scrap: 'scrap', essence: 'essence', goldOre: 'gold ore' }
const rank = (pet: Pet) => (pet.assignment === 'expedition' ? 1000 : 0) + RARITIES.indexOf(pet.rarity) * 100 + pet.level

function fact(desk: Desk, icon: string, name: string, text: string, value: string) {
  const line = make('li')
  const words = make('div')
  words.append(make('strong', '', name), make('span', '', text))
  line.append(desk.icon(icon, 'pet-fact-icon'), words, make('b', '', value))
  return line
}

const percent = (n: number) => rounded(n * 100) + '%'
function identity(game: Progression, p: Pet) {
  return '#' + (game.state.pets.indexOf(p) + 1) + ' ' + petName(p)
}
function treatmentLabel(pet: Pet, next: Pet, xp: number) {
  const atCap = next.level === levelCap(petBuild(next).grade)
  const progress = atCap ? 'Max level' : next.xp + ' / ' + petNeed(next.level) + ' XP'
  const detail =
    pet.level === next.level
      ? 'Lv ' + next.level + ' · ' + progress
      : 'Lv ' +
        pet.level +
        ' → ' +
        next.level +
        ' · ' +
        rounded(petDamage(petBuild(pet))) +
        ' → ' +
        rounded(petDamage(petBuild(next))) +
        ' damage'
  const opens =
    next.level === pet.level
      ? ''
      : { 4: 'Training and harness unlocked', 6: 'Charm unlocked', 7: 'Training rank 2', 10: 'Training rank 3' }[
          next.level
        ]
  return { action: xp ? 'Feed · +' + xp + ' XP' : 'Raise to adult', detail, opens }
}
function rigValue(slot: 'harness' | 'charm', build: PetBuild, bond: number) {
  if (slot === 'harness') return rounded(petDamage(build)) + ' dmg · ' + petWait(build).toFixed(2) + ' s'
  return (
    rounded(FEATS[PETS[build.species].call].recharge / callRate(callHaste(build), 0, bond)) + ' s · ' + giftText(build)
  )
}
function previewMerge(game: Progression, trio: [Pet, Pet, Pet]) {
  const pet = trio[0],
    result = petMergeResult(trio)
  const before = petBuild(pet),
    after = petBuild(result)
  const panel = make('section', 'pet-forecast pet-combine')
  const lead = make('div', 'pet-prediction')
  const line = make('div')
  line.append(
    make('strong', '', identity(game, pet) + ' stays'),
    make(
      'span',
      '',
      result.rarity +
        ' · Lv ' +
        result.level +
        ' · ' +
        rounded(petDamage(before)) +
        ' → ' +
        rounded(petDamage(after)) +
        ' damage',
    ),
  )
  lead.append(petFace(pet.species), line)
  panel.append(lead, make('div', 'pet-inheritance', result.traits.map((t) => TRAITS[t].name).join(' · ')))
  panel.append(make('b', 'pet-warning', 'Permanently consumed'))
  for (const donor of trio.slice(1)) {
    panel.append(
      make(
        'span',
        '',
        identity(game, donor) + ' · Lv ' + donor.level + ' · ' + donor.traits.map((t) => TRAITS[t].name).join(', '),
      ),
    )
  }
  return panel
}
function forecast(panel: HTMLElement, first: Pet, second: Pet, pin?: TraitId) {
  panel.replaceChildren()
  const a = petBuild(first),
    b = petBuild(second)
  const base = bredGrade(a.grade, b.grade, 1),
    high = bredGrade(a.grade, b.grade, 0)
  const odds = broodOdds(first.traits, second.traits, pin)
  const one = first.species === second.species
  const head = make('div', 'pet-prediction')
  const faces = make('div', 'pet-outcomes')
  faces.append(petFace(first.species, true))
  if (!one) faces.append(petFace(second.species, true))
  const line = make('div')
  line.append(
    make(
      'strong',
      '',
      PETS[first.species].name + (one ? ' · 100%' : ' or ' + PETS[second.species].name + ' · 50% each'),
    ),
    make(
      'span',
      '',
      base === high
        ? RARITIES[base] + ' · 100%'
        : RARITIES[base] +
            ' ' +
            percent(1 - higherGradeChance) +
            ' · ' +
            RARITIES[high] +
            ' ' +
            percent(higherGradeChance),
    ),
  )
  head.append(faces, line)
  panel.append(head)
  const slots = make('div', 'pet-inheritance')
  for (let i = 1; i <= MOST_TRAITS; i++)
    if (odds.slots[i] > 0)
      slots.append(make('span', '', i + (i === 1 ? ' trait' : ' traits') + ' · ' + percent(odds.slots[i])))
  panel.append(slots, make('b', '', 'Chance of each trait'))
  const list = make('div', 'pet-odds')
  for (const [trait, weight] of odds.chance) {
    const row = make('span')
    const pinned = trait === pin
    row.style.setProperty('--chance', percent(weight))
    row.title = TRAITS[trait].text
    if (pinned) row.dataset.pinned = ''
    row.append(make('span', '', TRAITS[trait].name + (pinned ? ' · pinned' : '')), make('b', '', percent(weight)))
    list.append(row)
  }
  panel.append(
    list,
    make(
      'span',
      '',
      pin
        ? 'One pin guarantees ' + TRAITS[pin].name + '. ' + TRAITS[pin].text
        : 'An egg can have several traits. Both parents stay in the pen.',
    ),
  )
}

/** Everything about one companion, and what can be done with it. */
function stage(desk: Desk, pet: Pet) {
  const { game } = desk
  const bond = stationStats(game.state.workshop.stations).bond
  const kind = PETS[pet.species],
    build = petBuild(pet),
    egg = pet.stage === 'egg'
  const card = make('article', 'pet-stage')
  card.dataset.rarity = pet.rarity.toLowerCase()
  card.style.setProperty('--tint', kind.tint)
  const head = make('header')
  const words = make('div', 'pet-words')
  const state =
    pet.assignment === 'expedition'
      ? 'At your heel'
      : pet.assignment === 'patrol'
        ? 'On patrol'
        : egg
          ? 'In the nest'
          : pet.stage === 'juvenile'
            ? 'Young'
            : 'In the pen'
  words.append(
    make('small', '', pet.rarity + ' · ' + state),
    make('h4', '', petName(pet)),
    make('em', '', pet.nickname ? kind.name : kind.kin),
  )
  if (!egg) {
    const cap = levelCap(build.grade),
      full = pet.level >= cap
    const level = make('div', 'pet-level')
    const bar = make('i')
    bar.style.setProperty('--share', String(full ? 1 : pet.xp / petNeed(pet.level)))
    level.append(
      make('span', '', 'Level ' + pet.level + ' of ' + cap),
      bar,
      make(
        'small',
        '',
        full
          ? pet.rarity === 'Mythical'
            ? 'Fully grown'
            : 'Raise its rarity to grow on'
          : pet.xp + ' / ' + petNeed(pet.level) + ' XP',
      ),
    )
    words.append(level)
  }
  head.append(petFace(pet.species, egg), words)
  card.append(head)
  const tag = make('div', 'pet-nameplate')
  const name = make('input')
  name.maxLength = 16
  name.placeholder = kind.name
  name.setAttribute('aria-label', 'Companion name')
  name.value = pet.nickname ?? ''
  const save = desk.action('name-' + pet.id, 'Name', () => game.namePet(pet.id, name.value), true, 'Name saved.')
  name.oninput = () => {
    save.disabled = name.value.trim() === (pet.nickname ?? '')
  }
  name.onkeydown = (e) => {
    e.stopPropagation()
    if (e.key === 'Enter' && !e.isComposing) save.click()
  }
  name.onkeyup = (e) => e.stopPropagation()
  tag.append(name, save)
  card.append(tag)
  const facts = make('ul', 'pet-facts')
  facts.append(
    fact(
      desk,
      pet.species,
      kind.strike.name,
      kind.strike.text + ' · ' + kind.element + ' · ' + rounded(petReach(build)) + ' m',
      rounded(petDamage(build)) + ' dmg · ' + petWait(build).toFixed(2) + ' s',
    ),
    fact(desk, giftIcon[kind.gift.kind], kind.gift.name, 'Always on while it follows you.', giftText(build)),
    fact(
      desk,
      'feat-' + kind.call,
      pet.form ? songbook[pet.species][pet.form].name : FEATS[kind.call].name,
      pet.form ? songbook[pet.species][pet.form].effect : kind.callText,
      'up to ' + rounded(FEATS[kind.call].recharge / callRate(callHaste(build), 0, bond)) + ' s',
    ),
  )
  card.append(facts)
  if (!egg) {
    const board = callBoard(desk,pet)
    if (board) card.append(board)
    const practise = make('button', 'pen-enter', 'Practise commands & reactions')
    practise.type = 'button'
    practise.dataset.campAction = 'flight-pen'
    practise.onclick = () => openPen(petName(pet), petFace(pet.species))
    practise.prepend(desk.icon('watch-eye'))
    card.append(practise)
  }
  const traits = make('ul', 'pet-traits')
  for (const id of pet.traits) {
    const chip = make('li')
    chip.append(
      make('strong', '', TRAITS[id].name),
      make('span', '', id === 'guardian' ? 'Stops a blow every ' + wardTime(build) + ' s' : TRAITS[id].text),
    )
    traits.append(chip)
  }
  const free = MOST_TRAITS - pet.traits.length
  if (free)
    traits.append(
      make(
        'li',
        'pet-trait-free',
        (free > 1 ? free + ' free traits' : 'Room for one more trait') + ' · merge or breed',
      ),
    )
  card.append(traits)

  const actions = make('div', 'hideout-actions')
  const { essence } = game.state.resources
  const fav = desk.action(
    'favourite-' + pet.id,
    pet.favourite ? '★ Protected' : '☆ Protect',
    () => game.favouritePet(pet.id),
    false,
    pet.favourite ? 'Protection lifted.' : 'Safe from merges.',
  )
  fav.setAttribute('aria-pressed', String(!!pet.favourite))
  actions.append(fav)
  if (egg)
    actions.append(
      desk.priced(
        desk.action('care-' + pet.id, 'Hatch', () => game.petCare(pet.id), essence < 1, kind.name + ' hatched.'),
        { essence: 1 },
      ),
    )
  else {
    const rig = make('div', 'pet-rig')
    for (const slot of ['harness', 'charm'] as const) {
      const lock = slot === 'harness' ? 4 : 6
      const title = slot === 'harness' ? 'Harness' : 'Charm'
      const row = make('div')
      const locked = pet.stage !== 'adult' || pet.level < lock
      row.append(
        make(
          'strong',
          '',
          title + (locked ? ' · Lv ' + lock : slot === 'charm' ? ' · Base recharge and gift' : ' · Damage and rest'),
        ),
      )
      if (!locked) row.append(make('span', 'pet-now', 'Now · ' + rigValue(slot, build, bond)))
      for (const [id, [name, detail]] of Object.entries(PET_RIG[slot])) {
        const selected = pet[slot] === id
        const part = desk.action(
          'fit-' + pet.id + '-' + id,
          (selected ? '✓ ' : '') + name,
          () => game.fitPet(pet.id, slot, selected ? undefined : (id as NonNullable<Pet[typeof slot]>)),
          locked,
          selected ? title + ' removed.' : name + ' fitted.',
        )
        part.setAttribute('aria-pressed', String(selected))
        part.append(make('small', '', detail))
        if (!locked) {
          const equipped = { ...build, [slot]: selected ? undefined : id }
          part.append(make('span', 'pet-outfit', (selected ? 'Remove → ' : '') + rigValue(slot, equipped, bond)))
        }
        row.append(part)
      }
      rig.append(row)
    }
    if (pet.stage === 'adult') {
      const school = make('div', 'pet-school')
      school.append(make('strong', '', 'Training · ' + trainingRank(build) + ' / 3 · Levels 4, 7, 10'))
      for (const path of SCHOOLS) {
        const selected = path === pet.school
        const plan = { ...build, school: path }
        const label = { tracking: 'Track', warding: 'Guard', hunting: 'Hunt' }[path]
        const effect = {
          tracking: rounded(petReach(plan)) + ' m detection · +1 patrol find at Lv 10',
          warding: 'Stops one blow every ' + wardTime(plan) + ' s',
          hunting: 'Seeks champions, hunters and bosses · +' + huntBonus(plan) + '% against them',
        }[path]
        const opt = desk.action(
          'school-' + pet.id + '-' + path,
          (selected ? '✓ ' : '') + label,
          () => game.trainPet(pet.id, selected ? undefined : path),
          false,
          selected ? 'Training paused.' : label + ' · ' + effect,
        )
        opt.setAttribute('aria-pressed', String(selected))
        const summary = make('small', '', effect)
        if (trainingRank(plan) < 3) {
          const level = trainingRank(plan) === 1 ? 7 : 10
          const later = { ...plan, level }
          const improvement =
            path === 'tracking'
              ? rounded(petReach(later)) + ' m'
              : path === 'warding'
                ? wardTime(later) + ' s'
                : '+' + huntBonus(later) + '%'
          summary.append(make('span', 'pet-next', 'Lv ' + level + ' → ' + improvement))
        }
        opt.append(summary)
        school.append(opt)
      }
      rig.prepend(school)
    }
    card.append(rig)
    const orders = make('div', 'hideout-actions')
    for (const mode of ['roam', 'follow', 'stay'] as const) {
      const selected = (pet.campMode ?? 'roam') === mode
      const label = { roam: 'Roam', follow: 'Follow', stay: 'Stay' }[mode]
      const order = desk.action(
        'order-' + pet.id + '-' + mode,
        (selected ? '✓ ' : '') + label,
        () => game.directPet(pet.id, mode),
        selected,
        kind.name + ' · ' + label,
      )
      order.setAttribute('aria-pressed', String(selected))
      orders.append(order)
    }
    card.append(
      make('strong', '', 'Camp behaviour'),
      orders,
      make(
        'p',
        '',
        'Tap the paw, X or L3 to call your companion. Hold to gather the five on view. They return to their routines after a short rest.',
      ),
    )
    if (pet.species === 'corbie' || pet.species === 'sparkwing') {
      card.append(make('p', 'hideout-note', 'Roam · With the incubator built, winged companions can rest on the post by the gate.'))
    }
    const along = pet.assignment === 'expedition'
    const lead = along
      ? desk.action(
          'pet-' + pet.id + '-home',
          'Leave in camp',
          () => game.assignPet(pet.id, 'home'),
          false,
          kind.name + ' stays in the pen.',
        )
      : desk.action(
          'pet-' + pet.id + '-expedition',
          'Take along',
          () => game.leadPet(pet.id),
          false,
          kind.name + ' comes with you.',
        )
    actions.append(lead)
    if (pet.stage === 'adult' && !along) {
      const away = pet.assignment === 'patrol',
        haul = patrolYield(build)
      actions.append(
        away
          ? desk.action(
              'pet-' + pet.id + '-home',
              'Call it home',
              () => game.assignPet(pet.id, 'home'),
              false,
              kind.name + ' is back in the pen.',
            )
          : desk.action(
              'pet-' + pet.id + '-patrol',
              'Patrol · ' + haul.amount + ' ' + forage[haul.kind] + ' a run',
              () => game.assignPet(pet.id, 'patrol'),
              false,
              kind.name + ' went on patrol.',
            ),
      )
    }
    const care = petCareResult(pet)
    if (care) {
      const label = treatmentLabel(pet, care.next, care.xp)
      const row = make('div', 'pet-feed')
      const detail = make('div')
      detail.append(make('strong', '', label.detail))
      if (label.opens) detail.append(make('small', '', label.opens))
      if (essence < 1) detail.append(make('small', 'pet-warning', 'Needs 1 essence'))
      row.append(
        detail,
        desk.priced(
          desk.action(
            'care-' + pet.id,
            label.action,
            () => game.petCare(pet.id),
            essence < 1,
            kind.name + ' · ' + label.detail,
          ),
          { essence: 1 },
        ),
      )
      actions.append(row)
    }
    const next = RARITIES[build.grade + 1]
    if (next) {
      const trio = petTrio(game.state.pets, pet.id)
      const alike = game.state.pets.filter(
        (p) =>
          p.species === pet.species &&
          p.rarity === pet.rarity &&
          p.stage !== 'egg' &&
          (p === pet || (!p.favourite && p.assignment === 'home')),
      ).length
      const merge = desk.action(
        'merge-' + pet.id,
        'Merge ' + Math.min(3, alike) + ' of 3 · ' + next,
        () => game.mergePets(pet.id),
        !trio,
        kind.name + ' is now ' + next + '.',
      )
      merge.dataset.rarity = next.toLowerCase()
      merge.classList.add('pet-merge')
      if (trio) actions.append(previewMerge(game, trio))
      actions.append(merge)
    }
  }
  card.append(actions)

  if (pet.stage === 'adult' && pet.assignment === 'home') {
    const mates = game.state.pets.filter(
      (p) => p.id !== pet.id && p.stage === 'adult' && p.assignment === 'home' && !p.spent,
    )
    const nest = make('div', 'pet-breed')
    if (pet.spent)
      nest.append(make('p', '', kind.name + ' has a new egg to mind. It can breed again after your next run.'))
    else if (!mates.length)
      nest.append(make('p', '', 'Two grown companions in the pen can breed. The egg takes after both.'))
    else {
      nest.append(make('h4', '', 'Breeding'))
      const partner = desk.pick(
        'Choose a partner',
        mates.map((p) => ({
          id: p.id,
          label: identity(game, p) + ' · Lv ' + p.level,
          icon: p.species,
          detail: p.rarity + ' · ' + p.traits.map((t) => TRAITS[t].name).join(', '),
        })),
      )
      const pins = game.state.broodPins
      const bind = desk.pick('Pass on a trait', [
        { id: '', label: 'Natural inheritance' },
        ...pet.traits.map((t) => ({ id: t, label: TRAITS[t].name + ' · 1 pin', detail: TRAITS[t].text })),
      ])
      bind.disabled = !pins
      const panel = make('section', 'pet-forecast')
      panel.setAttribute('aria-live', 'polite')
      const draw = () =>
        forecast(
          panel,
          pet,
          mates.find((m) => m.id === partner.value)!,
          (bind.value as TraitId) || undefined,
        )
      partner.onchange = bind.onchange = draw
      draw()
      const full = game.state.pets.length >= MOST_PETS
      nest.append(
        make(
          'p',
          '',
          'Choose another adult. Both rest until the next run. Pin a trait from ' +
            petName(pet) +
            ' or leave it to chance.',
        ),
        partner,
        bind,
        make(
          'p',
          '',
          full
            ? 'Pen full · Merge companions to make room.'
            : essence < 3
              ? 'You need 3 essence to breed.'
              : 'Brood pins · ' + pins + ' / 3 · Earn one on a side trail.',
        ),
        panel,
        desk.priced(
          desk.action(
            'breed-' + pet.id,
            'Breed',
            () => game.breedPets(pet.id, partner.value, Math.random, (bind.value || undefined) as TraitId | undefined),
            essence < 3 || game.state.pets.length >= MOST_PETS,
            'A new egg lies in the nest.',
          ),
          { essence: 3 },
        ),
      )
    }
    card.append(nest)
  }
  return card
}

export function renderHatchery(desk: Desk) {
  const { game } = desk
  const pets = [...game.state.pets].sort((a, b) => rank(b) - rank(a))
  const view = make('section', 'hideout-section pet-house')
  view.append(make('h3', '', 'Companions · ' + pets.length + ' / ' + MOST_PETS))
  if (pets.length >= MOST_PETS - 1)
    view.append(make('p', 'hideout-muted', 'When the pen is full, camp families take new chest eggs and give 1–6 essence by rarity.'))
  if (!game.buildInfo('hatchery').completed) {
    view.append(
      make(
        'p',
        'hideout-muted',
        pets.length
          ? 'Build the hatchery to hatch what you have found.'
          : 'Build a hatchery to care for eggs. War chests hold them.',
      ),
    )
    if (pets.length) view.append(herd(desk, pets, ''))
    return view
  }
  const shown = pets.find((p) => p.id === desk.focus) ?? pets.find((p) => p.stage !== 'egg') ?? pets[0]
  view.append(
    make(
      'p',
      'hideout-muted',
      'Bring one companion into battle for its attack, gift and call. Those in the pen grow with each expedition.',
    ),
  )
  const visitors = cabinGuests(game, desk.action)
  if (visitors) view.append(visitors)
  const nightPages = nightBook(game.state.homestead)
  if (nightPages) view.append(nightPages)
  if (shown) view.append(stage(desk, shown), herd(desk, pets, shown.id))
  const nests = make('div', 'pet-nests')
  nests.append(
    make('h4', '', 'Search the nests'),
    make('p', '', 'Common 70% · Uncommon 24% · Rare 6%. Each search costs 1 essence. Hatching costs 1 more.'),
  )
  const eggs = make('div', 'hideout-eggs')
  for (const species of PET_SPECIES) {
    const button = desk.action(
      'egg-' + species,
      PETS[species].name,
      () => game.findEgg(species),
      game.state.resources.essence < 1 || pets.length >= MOST_PETS,
      'The ' + PETS[species].name + ' egg is in the hatchery.',
    )
    button.prepend(petFace(species, true))
    button.append(
      make('small', '', PETS[species].strike.name + ' · ' + PETS[species].element),
      make('small', '', FEATS[PETS[species].call].name),
    )
    button.style.setProperty('--tint', PETS[species].tint)
    eggs.append(desk.priced(button, { essence: 1 }))
  }
  nests.append(eggs)
  view.append(nests)
  return view
}
/** All of them side by side, the strongest first. */
function herd(desk: Desk, pets: Pet[], shown: string) {
  const list = make('div', 'pet-herd')
  for (const pet of pets) {
    const egg = pet.stage === 'egg'
    const tile = make('button')
    tile.type = 'button'
    tile.dataset.campAction = 'look-' + pet.id
    tile.dataset.rarity = pet.rarity.toLowerCase()
    if (pet.stage === 'juvenile') tile.dataset.young = ''
    tile.setAttribute('aria-pressed', String(pet.id === shown))
    const mark =
      pet.assignment === 'expedition' ? 'With you' : pet.assignment === 'patrol' ? 'Patrol' : egg ? 'Egg' : ''
    tile.setAttribute(
      'aria-label',
      [petName(pet), pet.rarity, egg ? '' : 'level ' + pet.level, mark].filter(Boolean).join(', '),
    )
    tile.append(
      petFace(pet.species, egg),
      make(
        'span',
        '',
        (pet.favourite ? '★ ' : '') +
          '#' +
          (desk.game.state.pets.indexOf(pet) + 1) +
          (egg ? ' Egg' : ' Lv ' + pet.level),
      ),
    )
    if (pet.nickname) tile.append(make('small', '', pet.nickname))
    if (mark && !egg) tile.append(make('b', '', mark))
    if (petTrio(pets, pet.id)) tile.dataset.trio = ''
    tile.onclick = () => desk.look(pet.id)
    list.append(tile)
  }
  return list
}
