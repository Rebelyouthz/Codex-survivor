// Fixed comparison hand. The preview never opens or writes a game profile.
const cards = await fetch('./cards.json').then(r => r.json())
const types = ['Manual', 'Auto', 'Auto · Env.', 'Passive skill']
const units = ['per shot', 'first hit', 'damage', 'max HP']
const palette = ['#7eccff', '#d2a3ff', '#ffbc57', '#91edac']
const layouts = ['Katedral', 'Runsten', 'Korpsigill', 'Obsidian', 'Astrolabium']
const edges = [0, 310, 608, 899, 1202, 1536]
const keys = 'ABCDE'
const $ = selector => document.querySelector(selector)
const main = $('main')
const dialog = $('dialog')
const sound = $('#sound')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const prefs = cards.map(() => ({first: null, blocked: new Set()}))
const sounds = Object.fromEntries(['land', 'turn', 'choose', 'dust'].map(key =>
  [key, new Audio('../audio/tablet-' + key + '.mp3')]))
let count = 4
let style = Math.max(0, keys.indexOf(location.hash.charAt(1).toUpperCase()))
let current, choice, dealTimer
function play(key) {
  if (sound.ariaPressed !== 'true') return
  const clip = sounds[key]
  clip.volume = .58
  clip.currentTime = 0
  clip.play().catch(() => {})
}
function mark(i) {
  const x = [151, 427, 697, 968][i]
  const y = [135, 402, 670, 939, 1214][style]
  return `<i class="mark" style="background-position:${100*(x-133)/856}% ${100*(y-133)/1136}%"></i>`
}
function front(c, i) {
  const value = s => s.split(' ')[0]
  const detail = i === 3 ? '+' + (Number(value(c.after)) - Number(value(c.before))) + ' HP now' : i === 2 ?
    value(c.before.split(' · ')[1]) + ' → ' + c.after.split(' · ')[1] : c.after.split(' · ')[1]
  const ticks = Array.from({length: 8}, (_, k) => `<i class="${k < c.level ? 'earned' : k === c.level ? 'gain' : ''}"></i>`).join('')
  return `<button class="card ${c.id}" style="--rare:${palette[i]};--n:${i}">
    <span class="seal" aria-hidden="true"><i class="frame"></i>${mark(i)}<b>${c.rarity}</b></span>
    <span class="front">
      <i class="frame"></i>
      <span class="icon"><i class="bezel"><i class="art"></i></i>${mark(i)}</span>
      <span class="copy">
        <span class="category">${c.rarity} <em>◆</em> <strong>${i === 2 ? "Auto · Environment" : types[i]}</strong></span>
        <b class="title">${c.title}</b>
        <span class="effect">${value(c.before)} <strong>→ ${value(c.after)}</strong> ${units[i]}</span>
        <span class="detail">${detail}</span>
        <span class="rank">Rank ${c.level} → ${c.level+1}<span class="ticks" aria-hidden="true">${ticks}</span></span>
      </span>
    </span>
  </button>`
}
function status(message) {
  $('#status').textContent = message || keys[style] + '  ·  ' + layouts[style] + '   /   Vänd ett kort för vägval'
}
function deal() {
  clearTimeout(dealTimer)
  document.body.dataset.layout = keys[style]
  const height = edges[style+1]-edges[style]
  document.body.style.setProperty('--fh', 153600 / height + '%')
  document.body.style.setProperty('--fy', 100 * edges[style] / (1536-height) + '%')
  main.style.setProperty('--count', count)
  $('#number').textContent = count + ' kort'
  $('#number').setAttribute('aria-label', 'Visa ' + (7-count) + ' kort')
  for (const [i, b] of [...$('nav').children].entries()) b.ariaPressed = String(i === style)
  main.innerHTML = cards.slice(0, count).map(front).join('')
  for (const [i, b] of [...main.children].entries()) b.onclick = () => open(i)
  status()
  play('turn')
  if (!reduced.matches) dealTimer = setTimeout(() => play('land'), 720)
}
function open(i) {
  clearTimeout(dealTimer)
  current = i
  choice = undefined
  const c = cards[i]
  dialog.style.setProperty('--rare', palette[i])
  dialog.innerHTML = `
    <div class="summary ${c.id}"><span class="specimen"><i class="bezel"><i class="art"></i></i>${mark(i)}</span><div>
      <small>${c.rarity} · ${types[i]}</small>
      <h2>${c.title}</h2>
      <span>${c.after}</span></div>
      <button id="cancel" aria-label="Tillbaka">×</button></div>
    <div class="pathhead"><b>Välj en väg</b><button id="reset">Återställ</button></div>
    <section></section>
    <p>↑ Visa först nästa gång &nbsp; · &nbsp; × Byt ut och uteslut</p>
    <button id="pick" disabled>Bekräfta vägval</button>
    <small>Provval · Din sparfil ändras aldrig</small>`
  $('#cancel').onclick = () => dialog.close()
  $('#reset').onclick = () => {
    prefs[i].first = null
    prefs[i].blocked.clear()
    choice = undefined
    drawPaths()
  }
  $('#pick').onclick = () => {
    play('choose')
    status(c.title + '  ·  ' + c.options[choice][0] + '  ✓')
    dialog.close()
    const card = main.children[i]
    if (!reduced.matches) card.animate([
      {filter:'brightness(2)',transform:'scale(1.04)'},{filter:'brightness(1)',transform:'scale(1)'}
    ], {duration:420})
  }
  drawPaths()
  play('turn')
  dialog.showModal()
  $('#cancel').focus({preventScroll:true})
  dialog.scrollTop = 0
  if (!reduced.matches) {
    const rect = main.children[i].getBoundingClientRect()
    const dx = rect.x + rect.width/2 - innerWidth/2
    const dy = rect.y + rect.height/2 - innerHeight/2
    dialog.animate([
      {transform:`translate(${dx}px,${dy}px) perspective(1000px) rotateY(-165deg) scale(.38)`, opacity:0},
      {opacity:.5,offset:.25}, {transform:'none',opacity:1}
    ], {duration:480,easing:'cubic-bezier(.15,.77,.24,1)'})
  }
}
function drawPaths(focus) {
  const options = cards[current].options
  const {first, blocked} = prefs[current]
  const list = [...new Set([first, ...options.keys()])]
    .filter(n => n !== null && !blocked.has(n))
  $('section').innerHTML = list.slice(0,4).map(n => {
    const [title, desc, cap] = options[n]
    return `<div class="route">
      <button lang="en" id="r${n}" aria-pressed="${choice === n}"><b>${title}</b><small>0/${cap}</small><span>${desc}</span></button>
      <button id="f${n}" aria-label="Prioritera ${title}" aria-pressed="${first === n}">↑</button>
      <button id="x${n}" aria-label="Uteslut ${title}" ${list.length === 4 ? 'disabled' : ''}>×</button>
    </div>`
  }).join('')
  $('#pick').disabled = choice === undefined
  for (const n of list.slice(0,4)) {
    $('#r'+n).onclick = () => { choice = n; play('land'); drawPaths('#r'+n) }
    $('#f'+n).onclick = () => { prefs[current].first = first === n ? null : n; drawPaths('#f'+n) }
    $('#x'+n).onclick = () => {
      if (first === n) prefs[current].first = null
      if (choice === n) choice = undefined
      blocked.add(n)
      drawPaths('#r'+list[4])
    }
  }
  if (focus) $(focus).focus({preventScroll:true})
}
dialog.onclose = () => play('dust')
$('nav').innerHTML = layouts.map((label,i) => `<button aria-label="${keys[i]} · ${label}">${keys[i]}</button>`).join('')
for (const [i,b] of [...$('nav').children].entries()) b.onclick = () => {
  style = i
  history.replaceState(null, '', '#' + keys[i])
  deal()
}
$('#play').onclick = deal
$('#number').onclick = () => { count = 7-count; deal() }
sound.onclick = () => {
  sound.ariaPressed = String(sound.ariaPressed !== 'true')
  sound.textContent = sound.ariaPressed === 'true' ? 'Ljud på' : 'Ljud av'
  if (sound.ariaPressed === 'true') deal()
  else Object.values(sounds).forEach(s => s.pause())
}
deal()
