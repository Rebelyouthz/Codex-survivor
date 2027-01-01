import { HEROES, campaignLabel, chamberPercent, chapterCount, chapterLimit, eclipseDamage, eclipsePace, hardDamage, hardPace, heroNames, pulseDamage, storyNames, type Campaign, type CampaignHero } from './campaign.ts'
import type { Progression } from './progression.ts'
import { bookDifficulty, bookOpen, stories, bookTitle, isBook, voyageIndex, type Book } from './voyage.ts'
import { bondActions, eyries } from './aerie.ts'
import { crossingLead, crossingAt } from './voyageSites.ts'
import { missions } from './session.ts'
import './campaignPicker.css'
import './voyagePicker.css'

const opening = {
  liv: 'Nine minutes away from her daughter cost Liv a lifetime. Follow Sera’s signal into the chalk.',
  sera: 'A trail of white chalk leads from an empty kitchen to a girl who never stopped waiting.',
  inez: 'One life, paid in full. Find the buyer behind a bill signed by a dead woman.',
}

function gift(hero: CampaignHero, marks: number) {
  switch (hero) {
    case 'liv': return '<strong>Red Thread</strong> Fight with your full camp build. Draw your blade or use a loaded gun to counter after a perfect dodge.'
    case 'sera': return '<strong>Resonance</strong> A perfect dodge sends out a 3 m pulse for ' + pulseDamage(marks) + ' base damage and gives you 1.4 s to counter. +4 damage per chapter.'
    case 'inez': return '<strong>Paid in full</strong> A perfect reload restores 12 guard and adds ' + chamberPercent(marks) + '% damage to the next volley. +4 percentage points per chapter.'
  }
}

function danger(book: Book | undefined, hard: boolean) {
  if (!book && !hard) return 'Play four chapters in order. Hard keeps its own progress.'
  const eclipse = book === 'eclipse'
  const speed = Math.round((eclipse ? eclipsePace : hardPace) * 100) - 100
  const damage = Math.round((eclipse ? eclipseDamage : hardDamage) * 100) - 100
  if (book === 'aerie') return 'Hard · Enemy base speed +' + speed + '%, damage +' + damage + '%.'
  return (eclipse ? 'Eclipse' : 'Hard') + ' · Enemy speed +' + speed + '%, damage +' + damage + '% before Threat.'
}

// Treat previews as drafts. A hero switch changes the original chapter
// list, but all three travellers read from the same ship's log.
export function previewRoute(active: Campaign, hero: CampaignHero, hard: boolean, book?: Book) {
  if (active.cleared.liv !== 4 || (book && !bookOpen(active, book))) return
  const draft: Campaign = { ...active, hero, hard: !!book || hard, voyage: book }
  const done = chapterCount(draft)
  const stage = chapterLimit(draft)
  const index = voyageIndex(draft, stage)
  const place = index === undefined ? missions[stage - 1] : crossingAt(index)
  const length = book === 'aerie' ? eyries.length : 4
  return {
    done, stage, index,
    current: active.hero === hero && active.hard === draft.hard && active.voyage === book,
    label: campaignLabel(draft),
    title: index === undefined ? storyNames[hero] : crossingAt(index).title,
    intro: index === undefined ? opening[hero] : crossingLead(draft, index),
    next: (done === length ? 'Complete · ' : 'Next · 0' + stage + ' / 0' + length + ' · ') + place.location.split(' · ')[0],
  }
}

function dragonNote(active: Campaign, done: number) {
  const care = active.log?.care ?? 0
  if (care < done) return 'Camp → Nest · ' + bondActions[care]
  return [
    'Bring the egg to camp. Tend it after each chapter.',
    'The nest is ready. Carry the egg to the Red Well.',
    'Kindle knows your voice. Find the way through the mountain.',
    'Kindle trusts you. All three heroes can ride.',
  ][done]
}

export function openCampaign(
  profile: Progression,
  changed: () => void,
  showPlate: (host: HTMLElement, index?: number) => void,
) {
  const active = profile.state.campaign
  if (active.cleared.liv !== 4 || document.querySelector('.chronicle-picker[open]')) return
  let { hero, voyage } = active
  const newAct = !active.log?.aerie?.[0]?.trips
  // Return to Story by default when switching back from a ship's log.
  let hard = active.hard && !voyage
  const box = document.createElement('dialog')
  box.className = 'chronicle-picker'
  box.setAttribute('aria-labelledby', 'chronicle-heading')
  box.innerHTML = `
    <header><div><small>Expedition archive</small><h2 id="chronicle-heading">Choose your story</h2></div>
      <button type="button" aria-label="Close" data-dismiss>×</button></header>
    <div class="chronicle-books" role="group" aria-label="Story">
      <button type="button" data-book="original">Original<span>Story / Hard</span></button>
      ${stories.filter(book => bookOpen(active, book)).map(book =>
        '<button type="button" data-book="' + book + '">' + bookTitle[book] + '<span>' +
          (book === 'aerie' && newAct ? 'New ' : '') + bookDifficulty[book] + '</span></button>',
      ).join('')}
    </div>
    <div class="chronicle-grid">
      <section>
        <div class="chronicle-party" role="group" aria-label="Character">${HEROES.map(id => `
          <button type="button" data-hero="${id}">
            <i aria-hidden="true" class="chronicle-face ${id}"></i>
            <b>${heroNames[id]}</b><span></span>
          </button>`).join('')}
        </div>
        <div class="chronicle-modes" role="group" aria-label="Original difficulty">
          <button type="button" data-level="normal">Story</button>
          <button type="button" data-level="hard">Hard</button>
        </div>
        <p data-gift></p>
        <p data-mode></p>
        <p data-shared></p>
      </section>
      <section aria-live="polite">
        <div class="voyage-plate" hidden></div>
        <small data-next></small>
        <h3></h3><p data-intro></p>
        <button type="button" data-choose></button>
        <p role="alert" hidden>Couldn’t save. Check storage and try again.</p>
      </section>
    </div>`
  const choose = box.querySelector<HTMLButtonElement>('[data-choose]')!
  const people = box.querySelectorAll<HTMLButtonElement>('[data-hero]')
  const routes = box.querySelectorAll<HTMLButtonElement>('[data-book]')
  const modes = box.querySelectorAll<HTMLButtonElement>('[data-level]')
  const alert = box.querySelector<HTMLElement>('[role=alert]')!
  const plate = box.querySelector<HTMLElement>('.voyage-plate')!
  function draw() {
    const view = previewRoute(active, hero, hard, voyage)
    if (!view) return
    alert.hidden = true
    box.toggleAttribute('data-voyage', !!voyage)
    for (const route of routes) route.setAttribute('aria-pressed', String(route.dataset.book === (voyage ?? 'original')))
    people.forEach((card, i) => {
      const current = HEROES[i]
      const n = chapterCount(active, current, hard)
      card.setAttribute('aria-pressed', String(current === hero))
      const progress = card.querySelector('span')!
      progress.hidden = !!voyage
      progress.textContent = voyage ? '' : n === 4 ? 'Complete' : n + ' / 4'
    })
    box.querySelector<HTMLElement>('.chronicle-modes')!.hidden = !!voyage
    for (const mode of modes) mode.setAttribute('aria-pressed', String(hard === (mode.dataset.level === 'hard')))
    showPlate(plate, view.index)
    box.querySelector('h3')!.textContent = view.title
    box.querySelector('[data-intro]')!.textContent = view.intro
    box.querySelector('[data-gift]')!.innerHTML = gift(hero, active.cleared[hero])
    box.querySelector('[data-next]')!.textContent = view.next
    box.querySelector('[data-mode]')!.textContent = danger(voyage, hard)
    box.querySelector('[data-shared]')!.textContent = voyage === 'aerie'
      ? dragonNote(active, view.done)
      : voyage
      ? 'All three heroes share the voyage and camp gear.'
      : 'Share camp gear. Switch heroes between expeditions.'
    choose.textContent = voyage === 'aerie'
      ? (view.current ? 'Continue' : 'Choose') + ' Act II · ' + heroNames[hero]
      : (view.current ? 'Continue with ' : 'Choose ') + (voyage ? heroNames[hero] : view.label)
  }
  box.onkeydown = event => event.stopPropagation()
  box.onclick = event => {
    event.stopPropagation()
    const b = event.target instanceof Element && event.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-dismiss')) return box.close()
    if (b === choose) {
      const view = previewRoute(active, hero, hard, voyage)
      if (!view) return
      if (!view.current) {
        try {
          const saved = voyage ? profile.chooseVoyage(voyage, hero) : profile.chooseCampaign(hero, hard)
          if (!saved) return box.close()
        } catch {
          alert.hidden = false
          return
        }
      }
      box.close()
      changed()
      return
    }
    const option = HEROES.find(id => id === b.dataset.hero)
    if (option) hero = option
    const book = b.dataset.book
    if (book === 'original') voyage = undefined
    else if (isBook(book) && bookOpen(active, book)) voyage = book
    if (b.dataset.level && !voyage) hard = b.dataset.level === 'hard'
    draw()
  }
  box.onclose = () => box.remove()
  document.body.append(box)
  box.showModal()
  draw()
  box.querySelector<HTMLButtonElement>('[data-book][aria-pressed=true]')!.focus({ preventScroll: true })
}
