import { examples, lessons, prestigeLessons, type Lesson } from './lessons.ts'
import { lessonClips } from './lessonClips.ts'
import { lessonStats } from './lessonStats.ts'
import { mediaFile } from './media.ts'
import { BRANCHES, SKILLS, type Skill } from './talents.ts'
import type { Progression, ProgressionState } from './progression.ts'
import { lootIcon } from './rewards.ts'

// Rows follow the prerequisites inside a branch, so a branch can grow deeper than four nodes.
function depthOf(id: Skill, ids: readonly Skill[]): number {
  const inside = SKILLS[id].requires.filter((parent) => ids.includes(parent as Skill)) as Skill[]
  return inside.length ? 1 + Math.max(...inside.map((parent) => depthOf(parent, ids))) : 0
}
const ROW = 150,
  TOP = 118
const rows = Math.max(...BRANCHES.map((b) => 1 + Math.max(...b.ids.map((id) => depthOf(id, b.ids)))))
const W = BRANCHES.length * 256,
  H = TOP + (rows - 1) * ROW + 131,
  MID = H / 2
const SPREAD: Record<number, number[]> = { 1: [0], 2: [-57, 57], 3: [-82, 0, 82] }
const graph = BRANCHES.flatMap((b, i) => {
  const depth = b.ids.map((id) => depthOf(id, b.ids))
  const own = 1 + Math.max(...depth)
  // Shorter branches sit centred beside the deepest one.
  const shift = ((rows - own) / 2) * ROW
  return b.ids.map((id, j) => {
    const row = b.ids.filter((_, k) => depth[k] === depth[j])
    const offsets = SPREAD[row.length] ?? row.map((_, k) => (k - (row.length - 1) / 2) * 70)
    return {
      id,
      x: 128 + i * 256 + offsets[row.indexOf(id)],
      y: TOP + shift + depth[j] * ROW,
      color: b.color,
      branch: i,
    }
  })
})
const at = (id: Skill) => graph.find((n) => n.id === id)!
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// Borrow the playing element. Even in the offline edition a second decoder is unnecessary.
function watchLesson(
  tape: HTMLVideoElement,
  trigger: HTMLElement,
  name: string,
  help: string,
  lesson: Lesson,
  standalone = false,
) {
  const panel = document.createElement('dialog')
  panel.className = 'lesson-player'
  panel.setAttribute('aria-label', name + ' demonstration')
  panel.innerHTML =
    '<header><strong></strong><button type="button" aria-label="Close demonstration" autofocus>×</button></header><div class="lesson-film"><div aria-hidden="true" class="lesson-track"><i></i></div></div><div class="lesson-notes"><b></b><small></small><p></p></div><nav aria-label="Playback"><button type="button">Replay</button><button type="button" aria-pressed="false">½ speed</button><button type="button">Key moment</button></nav>'
  panel.querySelector('strong')!.textContent = name
  panel.querySelector('p')!.textContent = help
  const film = panel.querySelector<HTMLElement>('.lesson-film')!
  film.prepend(tape)
  const track = film.querySelector<HTMLElement>('.lesson-track')!
  const progress = track.querySelector('i')!
  const cue = (lesson[0] + 4) / 60
  const scrub = document.createElement('input')
  scrub.type = 'range'
  scrub.min = '0'
  scrub.step = '1'
  scrub.value = '0'
  scrub.setAttribute('aria-label', 'Frame')
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.textContent = 'Play'
  const controls = document.createElement('div')
  controls.className = 'lesson-scrub'
  controls.append(toggle, scrub)
  panel.querySelector('.lesson-notes')!.prepend(controls)
  let seekOnLoad = false
  const mark = () => {
    if (seekOnLoad) tape.currentTime = cue
    if (tape.duration > 0) scrub.max = String(Math.round(tape.duration * 60) - 1)
    if (tape.duration > 0) track.style.setProperty('--cue', (100 * cue) / tape.duration + '%')
  }
  const paint = () => {
    if (!(tape.duration > 0)) return
    scrub.value = String(Math.floor(tape.currentTime * 60 + 0.0001))
    progress.style.transform = 'scaleX(' + tape.currentTime / tape.duration + ')'
    panel.classList.toggle('lesson-hit', tape.currentTime >= lesson[0] / 60)
  }
  let frame = 0
  const follow = () => {
    paint()
    if (panel.open && !tape.paused) frame = requestAnimationFrame(follow)
  }
  tape.onpause = () => {
    toggle.textContent = 'Play'
  }
  tape.onplaying = () => {
    toggle.textContent = 'Pause'
    cancelAnimationFrame(frame)
    follow()
  }
  tape.onloadedmetadata = mark
  tape.ontimeupdate = paint
  tape.onseeked = paint
  mark()
  panel.querySelector('.lesson-notes b')!.textContent = lesson[1]
  panel.querySelector('.lesson-notes small')!.textContent = lesson[2]
  const close = panel.querySelector('header button') as HTMLButtonElement
  const [replay, speed, moment] = panel.querySelectorAll<HTMLButtonElement>('nav button')
  close.onclick = () => panel.close()
  const play = () => {
    seekOnLoad = false
    tape.dataset.intent = 'play'
    if (tape.hasAttribute('src'))
      void tape.play().catch(() => {
        if (panel.open && tape.dataset.intent === 'play') tape.controls = true
      })
  }
  const pause = () => {
    tape.dataset.intent = 'pause'
    tape.pause()
  }
  toggle.onclick = tape.onclick = () => (tape.paused ? play() : pause())
  scrub.oninput = () => {
    pause()
    seekOnLoad = false
    tape.currentTime = (Number(scrub.value) + 0.1) / 60
  }
  replay.onclick = () => {
    tape.currentTime = 0
    play()
  }
  speed.onclick = () => {
    tape.playbackRate = tape.playbackRate === 1 ? 0.5 : 1
    speed.setAttribute('aria-pressed', String(tape.playbackRate === 0.5))
    play()
  }
  moment.onclick = () => {
    tape.dataset.intent = 'pause'
    tape.pause()
    seekOnLoad = tape.readyState === 0
    if (!seekOnLoad) tape.currentTime = cue
  }
  panel.onkeydown = (e) => e.stopPropagation()
  panel.onclose = () => {
    cancelAnimationFrame(frame)
    tape.onpause = tape.onclick = null
    tape.onplaying = tape.onloadedmetadata = tape.ontimeupdate = tape.onseeked = null
    tape.controls = false
    tape.playbackRate = 1
    panel.remove()
    if (standalone) {
      tape.pause()
      tape.removeAttribute('src')
      tape.load()
      trigger.focus({ preventScroll: true })
      return
    }
    trigger.prepend(tape)
    if (reduced() || !trigger.isConnected) {
      tape.dataset.intent = 'pause'
      tape.pause()
    } else play()
    trigger.focus({ preventScroll: true })
  }
  document.body.append(panel)
  panel.showModal()
  tape.controls = false
  tape.currentTime = 0
  play()
}

function sky() {
  let stars = ''
  for (let i = 1; i <= 360; i++) {
    const x = (i * 173.33 + Math.sin(i * 17) * 43 + W) % W,
      y = (i * 57.17 + Math.sin(i * 7) * 97 + H) % H
    stars +=
      '<circle cx="' +
      x.toFixed(1) +
      '" cy="' +
      y.toFixed(1) +
      '" r="' +
      (i % 9 === 1 ? 1.5 : 0.7) +
      '" opacity="' +
      (0.25 + (i % 7) * 0.1) +
      '"/>'
  }
  const dial = Array.from(
    { length: 72 },
    (_, i) => '<path d="M0 -188v' + (i % 6 === 0 ? 18 : 6) + '" transform="rotate(' + i * 5 + ')"/>',
  ).join('')
  return (
    '<g fill="#e2ead7">' +
    stars +
    '</g>' +
    BRANCHES.map(
      (b, i) =>
        '<g transform="translate(' +
        (i * 256 + 128) +
        ' ' +
        MID +
        ')" stroke="' +
        b.color +
        '" stroke-width=".8" opacity=".23" fill="none">' +
        dial +
        '<circle r="188"/><circle r="178"/><circle r="98"/><path d="M0 -203 104 0 0 204 -104 0Z M-127 0H127 M0 -194V194"/></g>',
    ).join('')
  )
}
export function openTree(
  game: Progression,
  onChange: (old: ProgressionState) => void,
  describe?: (text?: string) => void,
  focus?: Skill,
) {
  if (!game.buildInfo('home').completed) return
  const dlg = document.createElement('dialog')
  dlg.className = 'star-map' + (game.state.hero.skills.length ? '' : ' first-skill')
  dlg.setAttribute('aria-label', 'Memory Weave skill tree')
  dlg.innerHTML = `<header><div><small>MERIDIAN / LIV</small><h2>Memory Weave</h2></div><b data-points></b><button aria-label="Close" data-close>×</button></header>
 <nav aria-label="Branches">${BRANCHES.map((b, i) => `<button style="--hue:${b.color}" data-branch="${i}">${b.name}</button>`).join('')}</nav>
 <section class="star-space"><div class="star-sheet" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${sky()}<g class="links"></g></svg>
 ${BRANCHES.map((b, i) => `<h3 style="left:${128 + i * 256}px;--hue:${b.color}">${String(i + 1).padStart(2, '0')} · ${b.name}</h3>`).join('')}
 ${graph.map((n) => `<button class="star-node" ${lessons[n.id] ? 'data-film="true"' : ''} data-node="${n.id}" style="left:${n.x}px;top:${n.y}px;--hue:${n.color}"><i>${lootIcon(n.id)}</i><small></small><b>${SKILLS[n.id].label}</b></button>`).join('')}</div>
 <div class="star-zoom"><button data-zoom="1.25" aria-label="Zoom in">+</button><button data-zoom=".8" aria-label="Zoom out">−</button><button data-fit aria-label="Center">◎</button></div></section>
 <footer aria-live="polite"></footer>`
  document.body.append(dlg)
  const $ = <T extends HTMLElement = HTMLElement>(css: string) => dlg.querySelector<T>(css)!
  if (game.state.paths.prestige) {
    const prestige = document.createElement('button')
    prestige.textContent = '◆ Prestige · ' + game.state.paths.prestige + '/4'
    prestige.style.color = '#ffda91'
    prestige.onclick = () => {
      stopLesson()
      openPrestige(game, render)
    }
    $('nav').prepend(prestige)
  }
  const space = $('.star-space'),
    sheet = $('.star-sheet'),
    footer = $('footer')
  let id: Skill = focus ??
    graph.find(
      (n) =>
        !game.state.hero.skills.includes(n.id) &&
        SKILLS[n.id].requires.every((parent) => game.state.hero.skills.includes(parent)),
    )?.id ?? 'keen'
  let x = 0,
    y = 0,
    z = 1,
    drag = false
  const points = new Map<number, { x: number; y: number }>()
  function draw() {
    const cx = space.clientWidth / 2,
      cy = space.clientHeight / 2
    x = Math.min(cx, Math.max(cx - W * z, x))
    y = Math.min(cy, Math.max(cy - H * z, y))
    sheet.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + z + ')'
  }
  function center(reset = false) {
    if (reset) z = Math.min(1.05, Math.max(0.67, space.clientHeight / (H - 37)))
    x = space.clientWidth / 2 - at(id).x * z
    y = space.clientHeight / 2 - (z * H <= space.clientHeight + 30 ? H / 2 : at(id).y) * z
    draw()
  }
  function zoom(factor: number, px = space.clientWidth / 2, py = space.clientHeight / 2) {
    const next = Math.max(0.48, Math.min(1.7, z * factor))
    x = px - ((px - x) * next) / z
    y = py - ((py - y) * next) / z
    z = next
    draw()
  }
  const clips = lessonClips()
  let compare = lessonStats(game)
  let voice = 0
  function stopLesson() {
    window.clearTimeout(voice)
    describe?.()
    release()
    clips.retain()
  }
  let release = () => {}
  function render() {
    release()
    clips.retain(lessons[id] ? id : undefined)
    const hero = game.state.hero,
      known = (k: Skill) => hero.skills.includes(k)
    const n = at(id),
      s = SKILLS[id],
      missing = s.requires.filter((k) => !known(k))
    $('[data-points]').textContent = hero.skillPoints + ' SP · ' + hero.skills.length + '/' + graph.length
    dlg.style.setProperty('--hue', n.color)
    for (const node of graph) {
      const b = $<HTMLButtonElement>('[data-node="' + node.id + '"]')
      const spec = SKILLS[node.id]
      b.dataset.state = known(node.id)
        ? 'owned'
        : spec.requires.some((p) => !known(p))
          ? 'locked'
          : hero.skillPoints >= spec.cost
            ? 'ready'
            : 'open'
      b.setAttribute('aria-pressed', String(node.id === id))
      b.querySelector('small')!.textContent = known(node.id) ? '✓' : String(spec.cost)
    }
    $('.links').innerHTML = graph
      .map((child) =>
        SKILLS[child.id].requires
          .map((k) => {
            const a = at(k),
              b = child,
              on = known(k),
              mid = (a.y + b.y) * 0.5
            const d =
              a.branch === b.branch
                ? `M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`
                : `M${a.x} ${a.y} C${a.x + 155} ${a.y} ${b.x - 110} ${b.y - 100} ${b.x} ${b.y}`
            return `<path d="${d}" stroke="#050d13" stroke-width="8"/><path d="${d}" stroke="${on ? child.color : '#555e63'}" stroke-width="${on ? 3 : 2}" class="${on ? 'lit' : ''}" ${known(child.id) ? '' : 'stroke-dasharray="7 5"'}/>`
          })
          .join(''),
      )
      .join('')
    for (const b of dlg.querySelectorAll<HTMLButtonElement>('[data-branch]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.branch) === n.branch))
    const active = $('[data-branch="' + n.branch + '"]')
    active.parentElement!.scrollLeft =
      active.offsetLeft - active.parentElement!.clientWidth / 2 + active.offsetWidth / 2
    const requirements = missing.length
      ? 'Requires ' + missing.map((k) => SKILLS[k].label).join(' + ')
      : known(id)
        ? 'Permanent · active on the next expedition'
        : hero.skillPoints < s.cost
          ? 'Trade a death echo at the hearth or raise your profile level.'
          : 'Permanent · costs ' + s.cost + ' SP'
    footer.innerHTML = `<i>${lootIcon(id)}</i><div><small>${BRANCHES[n.branch].name} / ${known(id) ? 'LEARNED' : s.cost + ' SP'}</small><h3>${s.label}</h3><p>${s.desc}</p><em>${requirements}</em></div><button data-learn ${known(id) || missing.length || hero.skillPoints < s.cost ? 'disabled' : ''}>${known(id) ? '✓ learned' : missing.length ? 'Locked' : 'Learn · ' + s.cost + ' SP'}</button>`
    const lesson = lessons[id]
    const comparison = compare(id)
    const detail = comparison ?? examples[id]
    if (detail) {
      const sample = document.createElement('span')
      sample.className = 'lesson-example'
      sample.textContent = detail
      footer.querySelector('p')!.after(sample)
    }
    if (lesson) {
      const tape = document.createElement('video')
      tape.className = 'move-reel'
      tape.playsInline = true
      tape.loop = true
      tape.muted = true
      const key = id
      tape.defaultMuted = true
      tape.preload = 'none'
      tape.poster = mediaFile(key + '.webp')
      tape.dataset.skill = key
      const trigger = document.createElement('span')
      trigger.className = 'lesson-open'
      trigger.setAttribute('role', 'button')
      trigger.tabIndex = 0
      trigger.setAttribute('aria-label', 'Enlarge ' + s.label + ' demonstration')
      let waiting = 0
      let url = ''
      let started = false
      let disposed = false
      const start = async () => {
        window.clearTimeout(waiting)
        if (started || disposed) return
        started = true
        const ids = BRANCHES[n.branch].ids
        const next = ids[ids.indexOf(key) + 1]
        const clip = await clips.select(key, !reduced() && next && lessons[next] ? next : undefined)
        if (disposed || !clip) return
        if (typeof clip === 'string') tape.src = clip
        else {
          url = URL.createObjectURL(clip)
          tape.src = url
        }
        tape.preload = 'auto'
        if (tape.dataset.intent !== 'pause')
          void tape.play().catch(() => {
            /* Poster remains available. */
          })
      }
      trigger.onclick = () => {
        void start()
        watchLesson(tape, trigger, s.label, s.desc, comparison ? [lesson[0], lesson[1], comparison] : lesson)
      }
      trigger.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          trigger.click()
        }
      }
      trigger.append(tape)
      tape.setAttribute('aria-label', s.label + ' demonstration')
      // Do not open a decoder for every node passed while scrolling the tree.
      if (!reduced())
        waiting = window.setTimeout(() => {
          if (!trigger.isConnected) return
          void start()
        }, 45)
      release = () => {
        window.clearTimeout(waiting)
        tape.pause()
        disposed = true
        if (url) URL.revokeObjectURL(url)
        tape.removeAttribute('src')
        tape.removeAttribute('poster')
        tape.load()
        release = () => {}
      }
      const badge = footer.querySelector('i')!
      tape.addEventListener('error', () => trigger.replaceWith(badge), { once: true })
      badge.replaceWith(trigger)
    }
    $('[data-learn]').onclick = () => {
      const old = game.state
      if (dlg.dataset.pending || !game.learnSkill(id)) return
      compare = lessonStats(game)
      render()
      const node = $('[data-node="' + id + '"]')
      if (!reduced())
        node.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.45)', filter: 'brightness(3)' }, { transform: 'scale(1)' }],
          { duration: 570 },
        )
      // Let the new connections light up before the full-screen reward.
      dlg.dataset.pending = 'true'
      setTimeout(
        () => {
          delete dlg.dataset.pending
          onChange(old)
        },
        reduced() ? 0 : 480,
      )
    }
  }
  function select(k: Skill, reset = false) {
    if (k === id && !reset) return
    // A previously heard line is skipped by Narrator.once, so selecting it
    // must independently silence any playing or still-loading description.
    window.clearTimeout(voice)
    describe?.()
    id = k
    render()
    center(reset)
    voice = window.setTimeout(() => {
      if (dlg.open && id === k) describe?.(SKILLS[k].desc)
    }, 140)
  }
  for (const b of dlg.querySelectorAll<HTMLButtonElement>('[data-node]')) {
    b.onclick = (e) => {
      if (!drag || e.detail === 0) select(b.dataset.node as Skill)
    }
    b.onfocus = () => {
      if (b.matches(':focus-visible') && !points.size) select(b.dataset.node as Skill)
    }
  }
  for (const b of dlg.querySelectorAll<HTMLButtonElement>('[data-branch]')) {
    b.onclick = () => {
      const group = BRANCHES[Number(b.dataset.branch)]
      select(group.ids.find((k) => !game.state.hero.skills.includes(k)) ?? group.ids[3], true)
    }
  }
  for (const b of dlg.querySelectorAll<HTMLButtonElement>('[data-zoom]')) b.onclick = () => zoom(Number(b.dataset.zoom))
  $('[data-fit]').onclick = () => center(true)
  $('[data-close]').onclick = () => {
    if (!dlg.dataset.pending) dlg.close()
  }
  dlg.oncancel = (e) => {
    if (dlg.dataset.pending) e.preventDefault()
  }
  space.onwheel = (e) => {
    e.preventDefault()
    const r = space.getBoundingClientRect()
    zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top)
  }
  space.onpointerdown = (e) => {
    if ((e.target as Element).closest('.star-zoom')) return
    if (!points.size) drag = false
    const r = space.getBoundingClientRect()
    points.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top })
    ;((e.target as Element).closest('button') ?? space).setPointerCapture(e.pointerId)
  }
  let distance = 0
  space.onpointermove = (e) => {
    const p = points.get(e.pointerId)
    if (!p) return
    const r = space.getBoundingClientRect(),
      nx = e.clientX - r.left,
      ny = e.clientY - r.top
    const other = [...points.values()].find((q) => q !== p)
    if (other) {
      drag = true
      const a = Math.hypot(p.x - other.x, p.y - other.y),
        b = Math.hypot(nx - other.x, ny - other.y)
      if (a > 8) zoom(b / a, other.x, other.y)
    } else {
      distance += Math.hypot(nx - p.x, ny - p.y)
      if (distance > 5) drag = true
      if (drag) {
        x += nx - p.x
        y += ny - p.y
        draw()
      }
    }
    p.x = nx
    p.y = ny
  }
  space.onpointercancel = space.onpointerup = (e) => {
    points.delete(e.pointerId)
    if (!points.size) distance = 0
  }
  dlg.onkeydown = (e) => {
    e.stopPropagation()
    if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1.25 : 0.8)
  }
  const resize = () => center(true)
  window.addEventListener('resize', resize)
  dlg.onclose = () => {
    stopLesson()
    window.removeEventListener('resize', resize)
    dlg.remove()
  }
  dlg.showModal()
  render()
  center(true)
}

function openPrestige(game: Progression, resume: () => void) {
  const view = document.createElement('dialog')
  view.className = 'prestige-path'
  const nodes = [
    [
      'Twin Grip',
      'Dual SMG fires two rounds every 0.15 s at 90% damage each. The final odd round fires alone. Every sixth paired volley arcs for 35% within 4 m.',
      'twin-grip',
    ],
    [
      'Rolling Belt',
      'Empty two different guns in one run. Cycle loaded firearms, then reload them from their own reserves. Select your preferred order.',
      'rolling-belt',
    ],
    [
      'Crossfire',
      'Hit different targets with opposite hands within one second. Split aim lets the left gun seek a second target.',
      'crossfire',
    ],
    [
      'Last Click',
      'Land three perfect shared reloads. The next firearm swap after each perfect rack reload steadies aim for 0.4 seconds.',
      'last-click',
    ],
  ] as const
  function draw() {
    const p = game.state.paths
    view.innerHTML = `<header><small>MEMORY WEAVE   /   PRESTIGE</small><button aria-label="Close" data-return>×</button></header>
   <h2>Two hands, one path</h2><p>Earn these skills in combat. Your levels and equipment stay with you.</p>
   ${nodes
     .map(
       ([title, text, key], i) => `<section class="${i < p.prestige ? 'earned' : ''}">
     <button class="prestige-film" data-reel="${i}" aria-label="Watch ${title}"><img alt="" width="640" height="360" src="${mediaFile(key + '.webp')}"><span>▷ Watch</span></button>
     <div><small>${i < p.prestige ? '◆ LEARNED' : i === p.prestige ? '◇ NEXT' : 'LOCKED'}${i === 3 ? ' · ' + p.locks + ' / 3' : ''}</small>
     <h3>${title}</h3><p>${text}</p>
     ${i === 1 && p.prestige >= 2 ? `<button data-mode="reverse">Order · ${p.reverse ? 'Reverse' : 'Holster'}</button>` : i === 2 && p.prestige >= 3 ? `<button data-mode="split">Aim · ${p.split ? 'Split' : 'Focused'}</button>` : ''}</div></section>`,
     )
     .join('')}`
  }
  view.onclick = (e) => {
    const button = (e.target as HTMLElement).closest('button')
    if (!button) return
    if (button.dataset.reel !== undefined) {
      const [title, help, key] = nodes[Number(button.dataset.reel)]
      const tape = document.createElement('video')
      tape.className = 'move-reel'
      tape.playsInline = tape.loop = tape.defaultMuted = tape.muted = true
      tape.setAttribute('aria-label', title + ' demonstration')
      tape.poster = mediaFile(key + '.webp')
      tape.src = mediaFile(key + '.mp4')
      tape.preload = 'auto'
      watchLesson(tape, button, title, help, prestigeLessons[key], true)
      return
    }
    const key = button.dataset.mode
    if (key === 'reverse' || key === 'split') {
      game.setPrestige(key)
      draw()
      view.querySelector<HTMLButtonElement>('[data-mode="' + key + '"]')?.focus()
    } else view.close()
  }
  view.onclose = () => {
    view.remove()
    resume()
  }
  document.body.append(view)
  draw()
  view.showModal()
}
