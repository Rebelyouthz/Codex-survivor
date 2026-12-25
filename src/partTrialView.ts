import { measurePart, rangeChoices, type RangeResult } from './partTrial.ts'
import { recipe } from './patterns.ts'
import type { ProgressionState } from './progression.ts'
import { dummy } from './stationTrials.ts'

function report(pair: RangeResult[], name: string) {
  const maxAngle = Math.max(0.001, ...pair.flatMap((r) => r.volleys.flatMap((v) => v.angles.map(Math.abs))))
  const diagrams = pair.map((r, lane) => {
    const targets = r.damage
      .map(
        (d, i) =>
          `<div class="${d ? 'struck' : ''}"><small>${[3, 5.5, 8][i]} m</small>${dummy(0)}<b>${d ? d.toFixed(1) : '—'}</b></div>`,
      )
      .join('')
    return `<div><strong>${lane ? name : 'Original'}</strong><div class="range-targets">${targets}</div></div>`
  })
  const values = (label: string, read: (r: RangeResult) => string) =>
    `<tr><th scope="row">${label}</th>${pair.map((r) => `<td>${read(r)}</td>`).join('')}</tr>`
  return `<div class="range-lanes">${diagrams.join('')}</div>
  <table><thead><tr><th>Three volleys</th><th>Original</th><th>${name}</th></tr></thead><tbody>
  ${values('Damage', (r) => r.damage.reduce((sum, d) => sum + d, 0).toFixed(1))}
  ${values('Magazine', (r) => r.capacity + ' → ' + r.volleys[2].ammo)}
  ${values('First to last', (r) => Math.round(((r.volleys[2].tick - r.volleys[0].tick) * 1000) / 60) + ' ms')}
  ${values('90% recoil reset', (r) => Math.round(r.recoilMs) + ' ms')}
  ${[0, 1, 2]
    .map((i) =>
      values('Volley ' + (i + 1), (r) => {
        const a = r.volleys[i].angles
        const dots = a.map((x) => `<circle cx="${50 + (45 * x) / maxAngle}" cy="7" r="2.5"/>`).join('')
        const width = (Math.max(...a.map(Math.abs)) * 180) / Math.PI
        return `<svg viewBox="0 0 100 14" aria-hidden="true"><path d="M1 7H99M50 0V14" stroke="#71817b"/>${dots}</svg>${width.toFixed(2)}°`
      }),
    )
    .join('')}
  </tbody></table>
  <p>Damage per dummy above. Dots show each shot from the centre line on a shared scale. Degrees measure the widest angle in each volley.</p>`
}

/** Build only in the Forge. The two independent fights live only for the duration of a requested test. */
export function partTrialView(state: ProgressionState) {
  const box = document.createElement('section')
  box.className = 'discipline-card part-range'
  const choices = rangeChoices(state)
  box.innerHTML =
    '<header class="discipline-head"><div><small>FORGE  /  PATTERN TRIALS</small><strong>Firing lane</strong></div></header>'
  const note = document.createElement('p')
  box.append(note)
  if (!choices.length) {
    note.textContent =
      'Complete three trails to test Guide Rail and four to test Index Feed. Trails completed · ' +
      state.paths.dies +
      ' / 4'
    return box
  }
  let index = 0,
    dry = true,
    sequence = 0,
    seed = 871
  const picker = document.createElement('div')
  picker.className = 'range-picker'
  const name = document.createElement('strong')
  const result = document.createElement('div')
  result.className = 'range-result'
  result.setAttribute('role', 'status')
  result.setAttribute('aria-atomic', 'true')
  const button = (id: string, label: string, click: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'hideout-action hideout-secondary'
    b.dataset.campAction = 'lane-' + id
    b.textContent = label
    b.addEventListener('click', click)
    return b
  }
  const cycle = (by: number) => {
    index = (index + choices.length + by) % choices.length
    dry = true
    update()
  }
  const prev = button('prev', '‹', () => cycle(-1))
  const next = button('next', '›', () => cycle(1))
  prev.setAttribute('aria-label', 'Previous weapon pattern')
  next.setAttribute('aria-label', 'Next weapon pattern')
  if (choices.length > 1) picker.append(prev, name, next)
  else box.append(name)
  const entry = button('switch', '', () => {
    dry = !dry
    update()
  })
  const pull = button('fire', 'Fire paired bursts', () => {
    if (result.hasAttribute('aria-busy')) return
    const current = choices[index]
    const plan = recipe(current.item.kind, current.slot)!
    const token = ++sequence
    const sameSeed = seed++
    const change = dry && current.slot === 'magazine'
    const pair: RangeResult[] = []
    let steps = measurePart(current, false, change, sameSeed)
    result.setAttribute('aria-busy', 'true')
    result.textContent = 'Measuring…'
    const frame = () => {
      if (!box.isConnected || token !== sequence) return
      try {
        const until = performance.now() + 2
        do {
          const part = steps.next()
          if (!part.done) continue
          pair.push(part.value)
          if (pair.length === 2) {
            result.removeAttribute('aria-busy')
            result.innerHTML = report(pair, plan.name)
            pull.textContent = 'Fire again'
            pull.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            return
          }
          steps = measurePart(current, true, change, sameSeed)
          break
        } while (performance.now() < until)
        requestAnimationFrame(frame)
      } catch (error) {
        result.removeAttribute('aria-busy')
        result.textContent = 'Burst interrupted. Fire again to retry.'
        console.error(error)
      }
    }
    requestAnimationFrame(frame)
  })
  pull.classList.remove('hideout-secondary')
  function update() {
    ++sequence
    seed = 871
    const c = choices[index],
      plan = recipe(c.item.kind, c.slot)!
    name.textContent = plan.name + ' · ' + c.label
    if (choices.length > 1) name.textContent += ' · ' + (index + 1) + '/' + choices.length
    note.textContent = plan.note
    entry.hidden = c.slot !== 'magazine'
    entry.textContent = dry ? 'Start · Dry switch ⇄' : 'Start · Already loaded ⇄'
    entry.setAttribute('aria-pressed', String(dry))
    pull.textContent = 'Fire paired bursts'
    result.removeAttribute('aria-busy')
    result.replaceChildren()
  }
  const info = document.createElement('p')
  info.textContent = 'Matched rolls · standard ammo · weapon and fittings only. No ammunition or parts spent.'
  if (state.paths.dies < 4) info.textContent += ' Index Feed opens after trail four.'
  box.append(picker, entry, pull, result, info)
  update()
  return box
}
