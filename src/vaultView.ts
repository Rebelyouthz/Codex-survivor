import { knocks, waveshifts, vaultNames, type HouseLock, type StarLock } from './vaults.ts'

function wave(i: number, turn: number) {
  const gap = (turn - waveshifts[i] + 9) % 6
  const line = Array.from({ length: 72 }, (_, n) => {
    const v = Math.floor(n / 12) === gap ? 0 : Math.sin((n * Math.PI) / 2) * (4 + 6 * Math.sin(0.28 * n + i) ** 2)
    return [4 * n + 2, Math.round((14 + v) * 10) / 10].join(',')
  }).join(' ')
  const tuned = gap === 3
  return `<button data-dial="${i}" style="display:block;width:100%;min-height:44px;padding:4px;background:linear-gradient(100deg,#152934,#0f191e);border:1px solid ${tuned ? '#efb95a' : '#736143'};margin:5px 0" aria-label="Shift channel ${i + 1}, silence in interval ${gap + 1} of 6, gold window at 4">
    <svg aria-hidden="true" style="display:block;width:100%;max-height:min(46px,8vh)" viewBox="0 0 288 28">
      <path d="M144 0h48v28h-48Z" fill="#efb95a22" stroke="#efb95a"/>
      <path d="M48 1v26M96 1v26M240 1v26" stroke="#537074" stroke-dasharray="2 3"/>
      <polyline fill="none" stroke="${tuned ? '#ffc972' : '#91e3e5'}" stroke-width="1.6" points="${line}"/>
      <path d="M${gap * 48 + 6} 18v4h36v-4" stroke="${tuned ? '#ffda81' : '#a9eff0'}" stroke-width="2" fill="none"/>
    </svg>
  </button>`
}
function door(count: number, i: number, active: boolean) {
  const brass = active ? '#ffe19f' : '#bc9563'
  const cuts = Array.from({ length: count }, (_, n) => `M${30 + 9 * (n - (count - 1) / 2)} 42l5 -15`).join('')
  return `<button data-dial="${i}" aria-label="Door ${i + 1}, ${count} notches" aria-pressed="${active}" style="padding:3px;width:22%;max-width:90px;min-height:44px;background:repeating-linear-gradient(90deg,#392319,#211717 21%,#100e0d 25%);border:1px solid ${brass}">
    <svg aria-hidden="true" style="display:block;width:100%;max-height:23vh" viewBox="0 0 64 108" stroke="${brass}" fill="none">
      <path d="M6 105V32a26 26 0 0 1 52 0V105M4 57H60M4 91H60" stroke-width="3"/>
      <path d="M10 60H55M10 94H55M13 50V32a19 19 0 0 1 38 0V50Z" fill="#130f0a"/>
      <path d="${cuts}" stroke="#ffdda3" stroke-width="3" stroke-linecap="round"/>
      <circle cx="47" cy="73" r="6" fill="${active ? brass : 'none'}" stroke-width="3"/>
    </svg>
  </button>`
}
export function lockPanel(stage: number, open: boolean, turns: number[], house: HouseLock, misses: number) {
  const ice = stage === 3
  const header = `<span class="kicker">${ice ? 'ANTARCTICA · CHANNEL IV' : 'BLÅKULLA · THE OTHER SIDE'}</span><h2 id="modal-heading">${vaultNames[stage - 1]}</h2>`
  const leave = '<button class="secondary" style="min-height:44px" data-action="close">Leave</button>'
  if (open)
    return (
      header +
      `<p>${ice ? 'When the signal falls silent, reach the glowing refuge before the whiteout. Survive three waves.' : 'The true guest arrives last. Follow the shadow pointing towards the arch. Kill its owner to dispel the copies.'} Your health and ammunition carry over.</p><div class="modal-actions"><button data-path="enter" class="primary">Descend</button>${leave}</div>`
    )
  if (ice)
    return (
      header +
      `<p>Tap the channels to tune them. The fourth voice speaks where all three fall silent.</p><div class="vault-dials">${turns.map((t, i) => wave(i, t)).join('')}</div><p>${misses >= 2 ? 'Move each silent interval into the gold window.' : misses ? 'Static. The silences are out of phase.' : ' '}</p><div class="modal-actions"><button data-path="seal" class="primary">Listen</button>${leave}</div>`
    )
  return (
    header +
    `<p>“Where three knocks sound, answer twice.” Tap the same door for each reply.</p><div class="vault-dials" style="display:flex;gap:6px;justify-content:center">${knocks.map((count, i) => door(count, i, house.door === i)).join('')}</div><p>${house.door < 0 ? 'The dust stirs.' : knocks[house.door] + ' knocks · ' + (knocks[house.door] === 3 ? 'One more reply…' : 'The handle turns away.')}</p>${leave}`
  )
}
export function stars(lock: StarLock) {
  // Keep the wandering star clear of the north marker and either fixed star
  // even when both occupy the same bearing.
  const markers = lock.pins.map((pin, i) => {
    const angle = lock.position(i) * 60
    return `<g transform="rotate(${angle}) translate(0 ${i === 2 ? -64 : -39})">
      <circle r="11" stroke="${pin ? '#ffe285' : '#7ae8f7'}" stroke-width="1.6" fill="${pin ? '#654320' : '#061417'}"/>
      <text text-anchor="middle" transform="rotate(${-angle})" y="5" font-size="15" font-weight="bold" fill="white" stroke="none">${'ABC'[i]}</text>
    </g>`
  }).join('')
  const controls = lock.pins.map((pin, i) =>
    `<button style="min-height:44px;min-width:44px;padding:6px" data-star="${i}" aria-label="Pin ${'ABC'[i]}, ${['north','north-east','south-east','south','south-west','north-west'][lock.position(i)]}" aria-pressed="${pin}">${pin ? '◆' : '◇'} ${'ABC'[i]}</button>`
  ).join('')
  return `<svg class="star-dial" aria-hidden="true" style="display:block;width:100%;background:radial-gradient(circle,#05181f 12%,#01111bcf 42%,transparent 68%)" viewBox="-90 -90 180 180" fill="none" stroke="#bc9555">
    <circle r="64"/><circle r="39"/>
    <path d="M0 -64L55 32H-55Z M0 64L55 -32H-55Z" stroke="#876e44"/>
    <path d="M-8 -88L0 -79L8 -88Z" fill="#ffe285"/>
    ${markers}
  </svg><div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap">${controls}<button style="min-height:44px" data-star="turn">Turn ↻</button></div>`
}
