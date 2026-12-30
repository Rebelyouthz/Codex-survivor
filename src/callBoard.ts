import { PETS } from './pets.ts'
import type { Desk } from './hatchery.ts'
import { type Pet, petBuild } from './progression.ts'
import { type CallForm, callForms, formGoals, canSing } from './nightCalls.ts'
import { speciesNights } from './nightWatch.ts'
import { FEATS } from './feats.ts'
import { songbook } from './songbook.ts'

const watching = new WeakMap<Desk['game'],string>()
export function callBoard(desk:Desk, pet:Pet) {
  const {game} = desk
  const expected = game.state
  const home = expected.homestead
  const total = speciesNights(home,pet.species)
  if (total === 0 || pet.stage === 'egg') return
  const panel = document.createElement('details')
  panel.className='call-board'
  const label = document.createElement('summary')
  const seasons = document.createElement('small')
  label.textContent = 'Call patterns'
  seasons.textContent = total+' / 4 nights'
  label.append(seasons)
  const hint = document.createElement('p')
  const inner = document.createElement('div')
  const trials = document.createElement('div')
  const active = pet.form
  const kind = PETS[pet.species]
  function append(form?:CallForm) {
    const {name,effect} = form ? songbook[pet.species][form] : {name:FEATS[kind.call].name,effect:kind.callText}
    const selected = form === active
    const option = desk.action('pattern-'+pet.id+'-'+(form??'first'),name,()=>game.sing(pet.id,form,expected),
      selected,kind.name+' · '+name)
    option.setAttribute('aria-pressed',String(selected))
    const small=document.createElement('small')
    small.textContent=effect
    option.append(small)
    inner.append(option)
  }
  append()
  for (const form of callForms) {
    const goal = formGoals[form]
    if (canSing(home,pet,form)) append(form)
    else {
      const nights=goal.notes-total
      const needs=[]
      if(nights>0)needs.push(nights+' more '+kind.name+(nights===1?' note':' notes')+' in Liv’s night book')
      if (pet.level<goal.level) needs.push(kind.name+' Lv '+goal.level)
      hint.textContent = 'Next pattern · '+needs.join(' + ')+'.'
      break
    }
  }
  if(!hint.textContent)hint.textContent='All three learned. Switch freely at home.'
  inner.className='call-forms'
  trials.className='call-chart'
  const tryIt = document.createElement('button')
  tryIt.type='button'
  tryIt.className='pen-enter'
  tryIt.textContent='Trace this call'
  tryIt.onclick = async () => {
    tryIt.disabled=true
    try {
      const view = await import('./callTrace.ts')
      if(trials.isConnected && panel.open) {
        trials.append(view.traceCall(petBuild(pet)))
        tryIt.remove()
        trials.scrollIntoView({block:'nearest',behavior:'instant'})
      }
    } catch {
      tryIt.textContent='Retry call trace'
    } finally { tryIt.disabled=false }
  }
  trials.append(tryIt)
  panel.append(label,inner,hint,trials)
  panel.ontoggle=()=>{
    if(panel.open) watching.set(game,pet.id)
    else if(watching.get(game)===pet.id) watching.delete(game)
  }
  panel.open=watching.get(game)===pet.id
  return panel
}
