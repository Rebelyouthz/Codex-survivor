import { examples, lessons, prestigeLessons, type Lesson } from './lessons.ts'
import { lessonClips } from './lessonClips.ts'
import { lessonStats } from './lessonStats.ts'
import { mediaFile } from './media.ts'
import { BRANCHES, SKILLS, type Skill } from './talents.ts'
import type { Progression, ProgressionState } from './progression.ts'
import { heroNames } from './campaign.ts'
import { board as graph, firstLesson, height as H, lanes, place as at, studyPlan, skillText, width as W, afterLesson } from './weavePlan.ts'
import { nightSky, roads, lightRoads } from './weaveEngraving.ts'
import { engraving } from './weaveStones.ts'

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
  dlg.innerHTML = `<header><div><small>SKILL TREE / ${heroNames[game.state.campaign.hero]}</small><h2>Memory Weave</h2></div><b data-points></b><button aria-label="Close" data-close>×</button></header>
 <nav aria-label="Branches">${lanes.map(b => `<button style="--hue:${b.color}" data-branch="${b.i}">${b.name} <span></span></button>`).join('')}</nav>
 <section class="star-space"><div class="star-field"><div class="star-sheet" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${nightSky()}<g class="links">${roads()}</g></svg>
 ${graph.map(n => `<button class="star-node" ${lessons[n.id] ? 'data-film="true"' : ''} data-node="${n.id}" style="left:${n.x}px;top:${n.y}px;--hue:${n.color}${n.tight ? ';--tag:98px' : ''}"><i>${engraving(n.id)}</i><small></small><b>${SKILLS[n.id].label}</b></button>`).join('')}</div></div>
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
  const space = $('.star-field'),
    sheet = $('.star-sheet'),
    footer = $('footer')
  const nodes = [...dlg.querySelectorAll<HTMLButtonElement>('[data-node]')]
  const tabs = [...dlg.querySelectorAll<HTMLButtonElement>('[data-branch]')]
  const links = dlg.querySelector('.links')!
  let id: Skill = focus ?? firstLesson(game.state.hero) ?? 'keen'
  let destination: Skill | undefined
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
    const node = at(id), lane = lanes[node.branch]
    const spaceY = space.clientHeight
    const laneHeight = (lane.rows - 1) * 153 + 166
    if (reset) z = Math.max(.79, Math.min(1.13, (spaceY-8) / laneHeight, space.clientWidth / lane.width))
    // Keep siblings in sight when the branch fits, including the two
    // flanking lessons of the three-way forks. At manual zoom follow the pin.
    const fits = lane.width * z <= space.clientWidth + 1
    x = space.clientWidth / 2 - (fits ? lane.x : node.x) * z
    y = spaceY / 2 - (laneHeight * z <= spaceY ? H / 2 + 11 : node.y + 17) * z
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
    const n = at(id), s = SKILLS[id], learned = known(id)
    const description = skillText(id, game.state.veteranControls)
    const plan = studyPlan(hero,id)
    if (destination && (known(destination) || destination === id)) destination = undefined
    const path = destination ? studyPlan(hero,destination) : plan
    const short = Math.max(0, s.cost - hero.skillPoints)
    const locked = plan.parents.length > 0
    const visit = learned ? (path.next ?? afterLesson(hero,id)) : locked ? plan.next : undefined
    const canLearn = !learned && !locked && !short
    dlg.classList.toggle('first-skill', !hero.skills.length && canLearn)
    $('[data-points]').textContent = hero.skillPoints + ' SP · ' + hero.skills.length + '/' + graph.length
    dlg.style.setProperty('--hue', n.color)
    graph.forEach((node,i) => {
      const b = nodes[i], spec = SKILLS[node.id]
      const state = known(node.id) ? 'owned' : spec.requires.some(p => !known(p)) ? 'locked'
        : hero.skillPoints >= spec.cost ? 'ready' : 'open'
      if (state !== b.dataset.state) {
        b.dataset.state = state
        b.querySelector('small')!.textContent = state === 'owned' ? '✓' : String(spec.cost)
        const price = state === 'owned' ? 'learned' : (state === 'locked' ? 'locked, ' : '') + spec.cost + ' skill points'
        b.setAttribute('aria-label', spec.label + ', ' + price)
      }
      b.tabIndex = node.id === id ? 0 : -1
      b.setAttribute('aria-pressed', String(node.id === id))
      b.toggleAttribute('data-waypoint', node.id !== id && path.steps.includes(node.id))
    })
    lightRoads(links, known, path.steps, id)
    tabs.forEach((b,i) => {
      const { ids, name } = lanes[i]
      const count = ids.filter(known).length
      const ready = ids.some(k => !known(k) && SKILLS[k].cost <= hero.skillPoints && SKILLS[k].requires.every(known))
      b.setAttribute('aria-pressed', String(i === n.branch))
      b.toggleAttribute('data-ready', ready)
      b.setAttribute('aria-label', name + ', ' + count + ' of ' + ids.length + ' learned' + (ready ? ', training available' : ''))
      b.querySelector('span')!.textContent = count === ids.length ? '✓' : count + '/' + ids.length
    })
    const active = tabs[n.branch]
    active.parentElement!.scrollLeft =
      active.offsetLeft - active.parentElement!.clientWidth / 2 + active.offsetWidth / 2
    const via = destination ? 'To ' + SKILLS[destination].label + ' · ' + path.cost + ' SP left' : ''
    const income = game.state.echoes && game.buildInfo('hearth').completed
      ? 'Hearth → Quests · Trade 1 echo for 1 SP.'
      : 'Each profile level gives 1 skill point (SP).'
    const parents = plan.parents.map(k => SKILLS[k].label).join(' + ')
    const viaParent = plan.parents.length === 1 && plan.steps.length === 3
      ? SKILLS[plan.steps[0]].label + ' → ' + parents
      : 'Needs ' + parents
    const hint = locked ? viaParent + ' · ' + plan.cost + ' SP total'
      : learned ? via || 'Learned · active next run.'
      : short ? income
      : via || 'Permanent · applies next run.'
    const action = visit
      ? (locked ? 'Find ' : 'Next · ') + SKILLS[visit].label + ' ›'
      : learned ? 'All skills learned' : short ? 'Need ' + short + ' more SP' : 'Learn · ' + s.cost + ' SP'
    const line = destination && !learned && short ? via : BRANCHES[n.branch].name + ' · ' + (learned ? 'LEARNED' : s.cost + ' SP')
    footer.innerHTML = `<i>${engraving(id)}</i><div><small>${line}</small><h3>${s.label}</h3><p>${description}</p><em>${hint}</em></div><button data-learn ${visit ? 'data-visit="'+visit+'"' : canLearn ? '' : 'disabled'}>${action}</button>`
    footer.scrollTop = 0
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
        watchLesson(tape, trigger, s.label, description, comparison ? [lesson[0], lesson[1], comparison] : lesson)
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
      if (dlg.dataset.pending) return
      if (visit) {
        select(visit,true, locked ? id : destination)
        $('[data-node="' + id + '"]').focus({ preventScroll:true })
        return
      }
      const old = game.state
      try {
        if (!canLearn || !game.learnSkill(id)) return
      } catch {
        $('footer em').textContent = 'Could not save. Your skill points are unchanged.'
        return
      }
      compare = lessonStats(game)
      render()
      center()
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
  function select(k: Skill, reset = false, goal?: Skill) {
    if (dlg.dataset.pending || (k === id && !reset)) return
    destination = goal
    // A previously heard line is skipped by Narrator.once, so selecting it
    // must independently silence any playing or still-loading description.
    window.clearTimeout(voice)
    describe?.()
    id = k
    render()
    center(reset)
    voice = window.setTimeout(() => {
      if (dlg.open && id === k) describe?.(skillText(k, game.state.veteranControls))
    }, 140)
  }
  for (const b of nodes) {
    b.onclick = (e) => {
      if (!drag || e.detail === 0) select(b.dataset.node as Skill)
    }
    b.onfocus = () => {
      if (b.matches(':focus-visible') && !points.size) select(b.dataset.node as Skill)
    }
  }
  for (const b of tabs) {
    b.onclick = () => {
      const { ids } = lanes[Number(b.dataset.branch)]
      const end = ids.reduce((a,b) => at(a).y > at(b).y ? a : b)
      select(firstLesson(game.state.hero, ids) ?? end, true)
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
    if (!(e.target instanceof HTMLButtonElement) || !e.target.dataset.node || !e.key.startsWith('Arrow')) return
    e.preventDefault()
    const from = at(id)
    const candidates = graph.filter(n => {
      if (e.key === 'ArrowLeft') return n.x < from.x
      if (e.key === 'ArrowRight') return n.x > from.x
      return n.branch === from.branch && (e.key === 'ArrowUp' ? n.y < from.y : n.y > from.y)
    })
    const distance = (n: typeof from) => Math.abs(n.y - from.y) + Math.abs(n.x - from.x)
    const next = candidates.sort((a,b) => distance(a)-distance(b))[0]
    if (next) {
      select(next.id)
      $('[data-node="' + id + '"]').focus({ preventScroll:true })
    }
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
