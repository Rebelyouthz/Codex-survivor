import { HEROES, campaignLabel, chamberPercent, chapterCount, heroNames, pulseDamage, storyNames, type CampaignHero } from './campaign.ts'
import type { Progression } from './progression.ts'
import { missions } from './session.ts'
import './campaignPicker.css'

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

export function openCampaign(profile: Progression, changed: () => void) {
  if (profile.state.campaign.cleared.liv !== 4 || document.querySelector('.chronicle-picker[open]')) return
  const active = profile.state.campaign
  let { hero, hard } = active
  const box = document.createElement('dialog')
  box.className = 'chronicle-picker'
  box.setAttribute('aria-labelledby', 'chronicle-heading')
  box.innerHTML = `
    <header><div><small>Expedition archive</small><h2 id="chronicle-heading">Choose your story</h2></div>
      <button type="button" aria-label="Close" data-dismiss>×</button></header>
    <div class="chronicle-grid">
      <section>
        <div class="chronicle-party" role="group" aria-label="Character">${HEROES.map(id => `
          <button type="button" data-hero="${id}">
            <i aria-hidden="true" class="chronicle-face ${id}"></i>
            <b>${heroNames[id]}</b><span></span>
          </button>`).join('')}
        </div>
        <div class="chronicle-modes" role="group" aria-label="Difficulty">
          <button type="button" data-level="normal">Story</button>
          <button type="button" data-level="hard">Hard</button>
        </div>
        <p data-mode></p>
      </section>
      <section aria-live="polite">
        <small data-next></small>
        <h3></h3><p data-intro></p><p data-gift></p>
        <p data-shared>Share the camp kit. Return as Liv between expeditions.</p>
        <button type="button" data-choose></button>
        <p role="alert" hidden>Couldn’t save. Check storage and try again.</p>
      </section>
    </div>`
  const choose = box.querySelector<HTMLButtonElement>('[data-choose]')!
  const people = box.querySelectorAll<HTMLButtonElement>('[data-hero]')
  const modes = box.querySelectorAll<HTMLButtonElement>('[data-level]')
  function draw() {
    people.forEach((card, i) => {
      const current = HEROES[i]
      const n = chapterCount(active, current, hard)
      card.setAttribute('aria-pressed', String(current === hero))
      card.querySelector('span')!.textContent = n === 4 ? 'Complete' : n + ' / 4'
    })
    for (const mode of modes) mode.setAttribute('aria-pressed', String(hard === (mode.dataset.level === 'hard')))
    const cleared = chapterCount(active, hero, hard)
    box.querySelector('h3')!.textContent = storyNames[hero]
    box.querySelector('[data-intro]')!.textContent = opening[hero]
    box.querySelector('[data-gift]')!.innerHTML = gift(hero, active.cleared[hero])
    box.querySelector('[data-next]')!.textContent = cleared === 4 ? 'All four chapters complete'
      : 'Next · 0' + (cleared + 1) + ' · ' + missions[cleared].location.split(' · ')[0]
    box.querySelector('[data-mode]')!.textContent = hard
      ? 'Separate chapter progress. Foes close 10% faster. Incoming damage +20% on top of Threat.'
      : 'Original difficulty. Clear the four chapters in order. Hard keeps separate progress.'
    choose.textContent = (hero === active.hero && hard === active.hard ? 'Continue with ' : 'Choose ') + campaignLabel({ ...active, hero, hard })
  }
  box.onkeydown = event => event.stopPropagation()
  box.onclick = event => {
    event.stopPropagation()
    const b = event.target instanceof Element && event.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-dismiss')) return box.close()
    if (b === choose) {
      if (hero !== active.hero || hard !== active.hard) {
        try {
          if (!profile.chooseCampaign(hero, hard)) return box.close()
        } catch {
          box.querySelector<HTMLElement>('[role=alert]')!.hidden = false
          return
        }
      }
      box.close()
      changed()
      return
    }
    const option = HEROES.find(id => id === b.dataset.hero)
    if (option) hero = option
    if (b.dataset.level) hard = b.dataset.level === 'hard'
    draw()
  }
  box.onclose = () => box.remove()
  draw()
  document.body.append(box)
  box.showModal()
  box.querySelector<HTMLButtonElement>('[data-hero][aria-pressed=true]')!.focus({ preventScroll: true })
}
