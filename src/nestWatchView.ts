import './nestWatch.css'
import type { WebGLRenderer } from 'three'
import type { AerieView } from './aerieView.ts'
import type { Progression } from './progression.ts'
import type { GameSound } from './sound.ts'
import { watchPrizes } from './aerie.ts'
import { lootIcon } from './rewards.ts'
import { lanes, LIGHT_SECONDS, NestWatch, nextNight, towers, trails, works, type Lane, type Night, type Tower } from './nestWatch.ts'
import { NestWatchBoard } from './nestWatchBoard.ts'

const seals = ['crossbow', 'frost', 'guard']
const prizes = (night: Night) => Object.entries(watchPrizes[night])
  .map(([k, n]) => '<span>' + lootIcon(k) + n + ' ' + k + '</span>').join('')
const routeButtons = lanes.map(i => '<button data-trail="' + i + '"><strong>' + trails[i] +
  '</strong><span></span></button>').join('')

export class NestWatchView {
  private host: HTMLElement
  private book: Progression
  private sound: GameSound
  private board: NestWatchBoard
  private game: NestWatch
  private pause = false
  private chosen: Tower = 'bolt'
  private pop = 0
  private orders: HTMLElement
  private shelter: HTMLElement
  private buttons: HTMLButtonElement[] = []
  private label?: HTMLElement
  private callLabel?: HTMLElement
  private rewarded = false
  private act: HTMLButtonElement
  private leave: () => void
  constructor(host: HTMLElement, kindle: AerieView, book: Progression, sound: GameSound, leave: () => void) {
    const night = nextNight(book.state.campaign)
    if (!night) throw new Error('No watch tonight')
    this.host = host
    this.book = book
    this.leave = leave
    this.sound = sound
    host.innerHTML = '<header class="watch-head"><button type="button" aria-label="Return to nest">‹ Nest</button>' +
      '<div><small></small><h2 id="modal-heading">Night watch</h2></div><b></b></header>' +
      '<div class="watch-field" role="img" aria-label="Three trails lead to Kindle’s nest."></div>' +
      '<section class="watch-orders"></section>'
    this.shelter = host.querySelector('.watch-head b')!
    this.orders = host.querySelector('.watch-orders')!
    this.act = host.querySelector('button')!
    this.act.onclick = () => {
      if (this.game.phase === 'rush') {
        this.pause = !this.pause
        this.panel()
      } else leave()
    }
    const field = host.querySelector<HTMLElement>('.watch-field')!
    field.onclick = e => this.trail(this.board.trailAt(e.clientX))
    this.sound.warmWatch()
    this.board = new NestWatchBoard(field, kindle)
    this.game = this.begin(night)
    this.panel()
  }
  private begin(night: Night) {
    const game = new NestWatch(night)
    this.board.reset()
    this.chosen = 'bolt'
    this.rewarded = false
    this.sound.sky('nest')
    game.signal = event => {
      this.board.cue(event)
      if (event.type === 'fire') this.sound.sky('fire')
      else if (event.type === 'breach') this.sound.fitKnock('sight', 'slap', .95)
      else if (event.type === 'claw') {
        if (this.pop <= 0) {
          this.sound.fitKnock('sight', 'tick', .3)
          this.pop = .12
        }
      } else if (event.type !== 'fall') this.sound.watchShot(event.type)
    }
    return game
  }
  private trail(lane: Lane) {
    const g = this.game
    if (this.pause) return
    if (g.phase === 'rush') {
      const before = g.lights
      if (!g.breathe(lane)) return
      if (before < g.lights) this.sound.fitKnock('sight', 'set', .63)
      this.refresh()
    }
    if (g.phase === 'plan') {
      g.plan(lane, this.chosen)
      this.sound.fitKnock('sight', 'set', .63)
      this.prepare()
    }
  }
  private prepare() {
    const g = this.game
    for (const [i, btn] of this.buttons.entries()) {
      const post = g.posts[i]
      const number = g.forecast.filter(row => row[i] !== '.').length
      btn.querySelector('strong')!.textContent = trails[i] + ' · ' + number
      btn.title = number + ' approaching'
      btn.querySelector('span')!.textContent = post ? works[post].name + (g.wave ? ' ' + g.tiers[i] : '') : '+ Build'
      btn.setAttribute('aria-pressed', String(g.wave ? g.improve === i : !!post))
    }
    const selections = this.orders.querySelectorAll('button[data-post]')
    selections.forEach((b, i) => b.setAttribute('aria-pressed', String(towers[i] === this.chosen)))
    const repair = this.orders.querySelector('[data-patch]')
    if (repair) repair.setAttribute('aria-pressed', String(g.improve === -1))
    const start = this.orders.querySelector<HTMLButtonElement>('[data-start]')!
    start.disabled = !g.ready
    const boost = g.improve === -1 ? 'Repair +' + g.repair : trails[g.improve] + ' +' + (g.tiers[g.improve] * 40) + '%'
    start.textContent = !g.ready ? 'Place towers on all three trails' :
      (g.wave ? boost + '   ·   ' : '') + 'Start wave ' + (g.wave + 1)
    this.label!.textContent = !g.wave ? works[this.chosen].detail : 'Boost one tower by 40% of base damage' + (g.repair ? ' or repair.' : '.')
  }
  private refresh() {
    const g = this.game
    const heart = 'Nest ' + g.heart + '/10'
    if (this.shelter.textContent !== heart) {
      this.shelter.textContent = heart
      this.shelter.classList.toggle('danger', g.heart <= 3)
    }
    if (g.phase !== 'rush' || this.pause) return
    const target = g.target
    if (this.callLabel) {
      const task = target === undefined ? 'Burn any trail' : 'Light ' + trails[target] + ' · ' + g.secondsLeft + 's left'
      const note = task + ' · ' + g.lights + '/9 lit'
      if (this.callLabel.textContent !== note) this.callLabel.textContent = note
    }
    const cooldown = g.blaze ? 'Flame ready in ' + (Math.ceil(g.blaze / 6) / 10).toFixed(1) + 's' : 'Flame ready · Tap a trail'
    if (this.label!.textContent !== cooldown) this.label!.textContent = cooldown
    for (const lane of lanes) {
      const b = this.buttons[lane]
      let near = 0, count = 0
      for (const guest of g.guests) if (guest.lane === lane && guest.hp > 0) {
        near = Math.max(near, guest.t)
        count++
      }
      const note = count ? count + (count > 1 ? ' threats' : ' threat') : 'Clear'
      const status = b.lastElementChild!
      if (status.textContent !== note) status.textContent = note
      if (this.callLabel) {
        const name = trails[lane] + (target === lane ? ' ◆' : g.lit(lane) ? ' ✓' : '')
        const title = b.firstElementChild!
        if (title.textContent !== name) title.textContent = name
        if (b.classList.contains('beacon') !== (target === lane)) b.classList.toggle('beacon', target === lane)
      }
      const disabled = !!g.blaze || (count === 0 && target !== lane)
      if (b.disabled !== disabled) b.disabled = disabled
      if (b.classList.contains('danger') !== (near > .67)) b.classList.toggle('danger', near > .67)
    }
  }
  private panel() {
    const g = this.game, orders = this.orders
    const cleared = (this.book.state.campaign.log?.firewatch ?? 0) >= g.night
    const live = g.phase === 'rush'
    this.act.textContent = !live ? '‹ Nest' : this.pause ? 'Play' : 'Pause'
    this.act.setAttribute('aria-label', !live ? 'Return to nest' : this.pause ? 'Resume' : 'Pause')
    this.host.querySelector('.watch-head h2')!.textContent = g.call ? 'The Ninth Light' : 'Night watch'
    this.host.querySelector('.watch-head small')!.textContent = 'Night ' + g.night + ' · Wave ' + (g.wave + 1) + '/3'
    const trailsRow = '<div class="watch-row watch-trails">' + routeButtons + '</div>'
    const order = g.call?.map(lane => trails[lane]).join(' → ')
    const top = g.night === 1 ? 'Danakil’s salt is moving.' : 'The sky has cracked.'
    const prepare = order ? 'Build all posts. Light ' + order + ' in ' + LIGHT_SECONDS + 's.' :
      top + ' Pick a tower, then tap a trail. Numbers show incoming threats.'
    const nextWave = order ? 'Light ' + order + ' in ' + LIGHT_SECONDS + 's. Keep the nest safe.' :
      g.wave === 1 ? 'Fast embers slip past the rocks.' : 'Last push. Salt rollers cost three nest points.'
    const prize = '<div class="watch-loot">' + (cleared ? 'Practice · reward claimed' : 'First win ' + prizes(g.night)) + '</div>'
    if (g.phase === 'plan') {
      const towersRow = '<div class="watch-row">' + towers.map((t, i) =>
        '<button data-post="' + t + '">' + lootIcon(seals[i]) + works[t].name + '</button>').join('') + '</div>'
      orders.innerHTML = (!g.wave ? prize + '<p>' + prepare + '</p>' + towersRow :
        '<p>' + nextWave + '</p>') +
        '<div class="watch-hint"></div>' + trailsRow + '<div class="watch-go">' +
        (g.wave && g.repair ? '<button data-patch>Repair +' + g.repair + '</button>' : '') + '<button data-start></button></div>'
      orders.querySelectorAll<HTMLButtonElement>('[data-post]').forEach((btn, i) => btn.onclick = () => {
        this.chosen = towers[i]
        this.prepare()
      })
      const patch = orders.querySelector<HTMLButtonElement>('[data-patch]')
      if (patch) patch.onclick = () => { g.improve = -1; this.prepare() }
      orders.querySelector<HTMLButtonElement>('[data-start]')!.onclick = () => {
        if (g.start()) {
          this.sound.sky('wing')
          this.panel()
        }
      }
    } else if (this.pause) {
      orders.innerHTML = '<p>Watch paused. Leaving ends this watch. Your stores are safe.</p>' +
        '<div class="watch-go"><button data-leave>Leave watch</button><button data-start>Resume</button></div>'
      orders.querySelector<HTMLButtonElement>('[data-start]')!.onclick = () => this.act.click()
      orders.querySelector<HTMLButtonElement>('[data-leave]')!.onclick = this.leave
    } else if (live) {
      orders.innerHTML = (order ? '<p class="watch-call"></p>' :
        '<p>Kindle guards the nest. Tap a trail to scorch every threat on it.</p>') +
        '<div class="watch-hint"></div>' + trailsRow
    } else {
      const next = nextNight(this.book.state.campaign)
      const retry = g.complete && !cleared && !this.rewarded
      const story = !g.complete ? (g.heart && order ?
        'The last knock faded. Fire on the blue gates in order, even when a trail is clear.' :
        'Liv takes Kindle to the cellar. The walls can wait. Your stores are safe.') :
        g.night === 1 ? 'Kindle brings Liv a shard of warm salt. Her little dragon has kept its first watch.' :
        g.night === 2 ? 'At Sera’s door, Liv finds nine tiny prints. Three knocks answer from each of the gates.' :
          'At the ninth light, Kindle taps once on Sera’s window. This time, Sera knocks back.'
      orders.innerHTML = '<strong role="status">' + (g.complete ? 'Nest held' : 'Fallback') + ' · ' + g.stopped + ' stopped</strong><p>' + story + '</p>' +
        (this.rewarded ? '<div class="watch-loot">Received ' + prizes(g.night) + '</div>' :
          retry ? '<p>Could not save. This reward remains available.</p>' : prize) +
        '<div class="watch-go"><button data-leave>Back to nest</button><button data-start>' +
        (retry ? 'Retry save' : next && next > g.night ? 'Next night' : 'Try again') + '</button></div>'
      orders.querySelector<HTMLButtonElement>('[data-leave]')!.onclick = () => this.act.click()
      orders.querySelector<HTMLButtonElement>('[data-start]')!.onclick = () => {
        if (!next) return this.act.click()
        if (retry) this.claim()
        else this.game = this.begin(next)
        this.panel()
      }
    }
    this.callLabel = orders.querySelector<HTMLElement>('.watch-call') ?? undefined
    this.label = orders.querySelector<HTMLElement>('.watch-hint') ?? undefined
    this.buttons = Array.from(orders.querySelectorAll('[data-trail]'))
    this.buttons.forEach((b,i) => b.onclick = () => this.trail(lanes[i]))
    if (g.phase === 'plan') this.prepare()
    this.refresh()
  }
  private claim() {
    try { this.rewarded = this.book.secureNest(this.game) }
    catch { /* Keep the completed watch on screen so the player can retry. */ }
  }
  draw(renderer: WebGLRenderer, delta: number, calm: boolean) {
    const g = this.game, dt = this.pause ? 0 : Math.min(.12, delta)
    this.pop -= dt
    if (!this.pause && g.phase === 'rush') {
      g.step(dt)
      if (g.phase !== 'rush') {
        if (g.complete) this.claim()
        this.sound.sky(g.complete ? 'answer' : g.heart ? 'alight' : 'wing')
        this.panel()
      } else this.refresh()
    }
    this.board.draw(renderer, this.game, dt, calm)
  }
  dispose() {
    this.board.dispose()
    this.host.replaceChildren()
  }
}
