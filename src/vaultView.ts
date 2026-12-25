import { knocks, waveshifts, vaultNames, type HouseLock, type StarLock } from './vaults.ts'

function wave(i: number, turn: number) {
  const gap = (turn - waveshifts[i] + 9) % 6
  const line = Array.from({ length: 72 }, (_, n) => {
    const v = Math.floor(n / 12) === gap ? 0 : Math.sin((n * Math.PI) / 2) * (4 + 6 * Math.sin(0.28 * n + i) ** 2)
    return [4 * n + 2, 14 + v].join(',')
  }).join(' ')
  return `<button data-dial="${i}" style="display:block;width:100%;padding:4px;background:linear-gradient(100deg,#152934,#0f191e);border:1px solid #736143;margin:3px 0" aria-label="Shift channel ${i + 1}"><svg style="width:100%;max-height:min(46px,8vh)" viewBox="0 0 288 28"><path d="M144 0h48v28h-48Z" fill="#efb95a22" stroke="#efb95a"/><polyline fill="none" stroke="${gap === 3 ? '#ffc972' : '#91e3e5'}" stroke-width="1.6" points="${line}"/></svg></button>`
}
export function lockPanel(stage: number, open: boolean, turns: number[], house: HouseLock, misses: number) {
  const ice = stage === 3
  const header = `<span class="kicker">${ice ? 'ANTARCTICA · CHANNEL IV' : 'BLÅKULLA · THE OTHER SIDE'}</span><h2 id="modal-heading">${vaultNames[stage - 1]}</h2>`
  const leave = '<button data-action="close">Leave</button>'
  if (open)
    return (
      header +
      `<p>${ice ? 'When the signal falls silent, reach the glowing refuge before the whiteout. Survive three waves.' : 'The true guest arrives last. Follow the shadow pointing towards the arch. Kill its owner to dispel the copies.'} Your health and ammunition carry over.</p><div class="modal-actions"><button data-path="enter" class="primary">Descend</button>${leave}</div>`
    )
  if (ice)
    return (
      header +
      `<p>Tap the channels to tune them. The fourth voice speaks where all three fall silent.</p>${turns.map((t, i) => wave(i, t)).join('')}<p>${misses >= 2 ? 'Move each silent interval into the gold window.' : misses ? 'Static. The silences are out of phase.' : ' '}</p><div class="modal-actions"><button data-path="seal" class="primary">Listen</button>${leave}</div>`
    )
  return (
    header +
    `<p>“Where three knocks sound, answer twice.” Tap the same door for each reply.</p><div style="display:flex;gap:6px;justify-content:center">${knocks.map((count, i) => `<button data-dial="${i}" aria-label="Door ${i + 1}, ${count} notches" style="padding:4px;width:22%;max-width:90px;background:repeating-linear-gradient(90deg,#392319,#211717 21%,#100e0d 25%);border-color:${house.door === i ? 'gold' : '#92674d'}"><svg viewBox="0 0 64 108"><path d="M6 105V32a26 26 0 0 1 52 0V105M4 57H60M4 91H60" fill="none" stroke="#bd915c" stroke-width="3"/>${Array.from({ length: count }, (_, n) => `<path d="M${30 + 9 * (n - (count - 1) / 2)} 42l5 -15" stroke="#ffdda3" stroke-width="3"/>`).join('')}<circle cx="47" cy="73" r="6" fill="none" stroke="#edb75d" stroke-width="3"/></svg></button>`).join('')}</div><p>${house.door < 0 ? 'The dust stirs.' : knocks[house.door] + ' knocks · ' + (knocks[house.door] === 3 ? 'One more reply…' : 'The handle turns away.')}</p>${leave}`
  )
}
export function stars(lock: StarLock) {
  return `<svg style="width:100%;max-height:min(28vh,215px);background:radial-gradient(circle,#05181f 12%,#01111bcf 42%,transparent 68%)" viewBox="-90 -90 180 180" fill="none" stroke="#bc9555"><circle r="65"/><circle r="51"/><path d="M0 -63L55 32H-55Z M0 63L55 -32H-55Z M-7 -81L0 -70L7 -81Z"/>${lock.pins.map((pin, i) => `<g transform="rotate(${lock.position(i) * 60}) translate(0 ${i === 2 ? -69 : -48})"><circle r="10" stroke="${pin ? '#ffe285' : '#7ae8f7'}" fill="#061417"/><text text-anchor="middle" transform="rotate(${-lock.position(i) * 60})" y="4" fill="white" stroke="none">${'ABC'[i]}</text></g>`).join('')}</svg><div>${lock.pins.map((pin, i) => `<button data-star="${i}" aria-pressed="${pin}">${pin ? '◆' : '◇'} ${'ABC'[i]}</button>`).join('')}<button data-star="turn">Turn ↻</button></div>`
}
