import { trailScale, trailLevels, trailGuardTicks } from './paths.ts'
import { discovery, maxDies } from './patterns.ts'
import { COUPLING_COST } from './spoils.ts'
import { signatures, vaultKeys, vaultEffects, vaultNames } from './vaults.ts'
import { hewnStone, weathered } from './nature.ts'
import * as THREE from 'three'
import {
  gate,
  handSite,
  seals,
  bearings,
  paths,
  gems,
  gemId,
  gemKind,
  gemGrade,
  fittedGems,
  gemLabel,
  socketable,
} from './paths.ts'
import { carried, ITEMS, RARITIES, type Progression } from './progression.ts'
import type { CombatSim } from './combat.ts'
import './paths.css'

export const mirrorText = vaultEffects[1]
export function glassPuzzle(turns: number[], misses: number, hint: boolean) {
  const animals = ['Fox', 'Snake', 'Vulture']
  const marks = [
    'M21 21L42 34H58L79 21L70 50L50 71L30 50Z M34 41L45 47 M66 41L55 47 M46 61H54',
    'M34 64Q72 74 66 54Q64 46 43 47Q19 45 34 31Q43 24 61 29L67 25L75 32L64 36L60 32Q28 29 38 38Q71 39 73 53Q77 77 34 64Z',
    'M50 71L39 49L23 43L12 26L39 33L48 43L53 31L65 32L56 38L59 42L69 33L88 26L77 43L61 49Z',
  ]
  return `<span class="kicker">GLASS RIDGE · IN THE ROUND</span><h2 id="modal-heading">Three shadows</h2>
 <p>${hint ? 'Turn each amber pointer towards the notch on its own outer rim.' : misses ? 'Light slips through the gaps. A notch glows at each rim.' : 'Three animals face the buried sun. Turn their shadows to seal the circle.'}</p>
 <div class="dials">${animals
   .map(
     (
       name,
       i,
     ) => `<button data-dial="${i}" aria-label="Rotate ${name}"><svg viewBox="0 0 100 100" fill="none" stroke="#90d5d2" stroke-width="2">
 <circle cx="50" cy="50" r="44"/><path d="M43 1L50 10L57 1" stroke-width="4" transform="rotate(${90 * bearings[i]} 50 50)"/>
 <g transform="rotate(${90 * turns[i]} 50 50)"><path d="${marks[i]}" stroke="#eac387" fill="#573e2f"/><path d="M43 20L50 10L57 20Z" fill="#ffd677" stroke="#ffd677"/></g></svg>${name}</button>`,
   )
   .join('')}</div>
 <div class="modal-actions"><button data-path="seal" class="primary">Seal circle</button>${misses >= 2 && !hint ? '<button data-path="hint">Hint</button>' : ''}<button data-action="close">Leave</button></div>`
}

const palm =
  'M87 169 Q75 150 56 135 L30 99 Q24 87 36 88 L61 108 L49 45 Q48 33 60 36 L78 85 L76 21 Q80 8 89 21 L96 82 L105 28 Q111 16 117 28 L114 85 L133 53 Q143 45 145 58 L141 74 L129 92 L130 118 Q129 139 112 149 L112 169 Z'
export function inscription(offset: number, misses: number, hint: boolean) {
  return `<span class="kicker">SALISBURY · A HOLLOW SOUND</span><h2 id="modal-heading">The missing print</h2>
  <div class="stone-print"><svg viewBox="0 0 220 182" aria-label="Two halves of a chalk hand">
  <defs><clipPath id="upper"><rect width="220" height="76"/></clipPath><clipPath id="lower"><rect y="76" width="220" height="108"/></clipPath></defs>
  <path clip-path="url(#upper)" d="${palm}" fill="#b9c9b8"/>
  <path d="M0 76H220" stroke="#ab895c" stroke-dasharray="4 4"/>
  <path clip-path="url(#lower)" transform="translate(${(offset - 2) * 15} 0)" d="${palm}" fill="#e1c38f"/>
  </svg></div>
  <p>${hint ? 'Line up the bent little finger on the right, then press the rune.' : misses ? 'The groove catches. The two edges remember a single hand.' : 'A slab moves in the groove. Chalk dust collects below the fingers.'}</p>
  <div class="cut-row"><button data-slab="-1" aria-label="Slide left" ${offset <= 0 ? 'disabled' : ''}>‹</button><button class="primary" data-path="seal">ᛟ　Press rune</button><button data-slab="1" aria-label="Slide right" ${offset >= 5 ? 'disabled' : ''}>›</button></div>
  <div class="modal-actions">${misses >= 2 && !hint ? '<button data-path="hint">Hint</button>' : ''}<button data-action="close">Leave</button></div>`
}
export const fractureText = vaultEffects[0]
export function trailChoice(game: Progression, stage: number) {
  const depth = game.state.paths.clears[stage - 1]
  const trail = paths[stage - 1]
  const grade = game.state.paths.sunSeal === 'ready' ? 'Legendary' : RARITIES[stage - 1]
  return `<span class="kicker">SIDE TRAIL · 0${stage}　/　${grade} stone</span><h2 id="modal-heading">${trail.title}</h2>
 <p>${trail.rooms.join(' → ')}</p>
 <p>Katana · Cut incoming shots in front of you. ${stage === 2 ? 'Glass Pass reflects them back as ice. ' : ''}Land the third cut for 45% protection for ${trailGuardTicks(stage) / 60} s.</p>
 <p>Shared reload · The slowest magazine takes full time. Each other refill adds half its own time.</p>
 <div class="trail-levels">${trailLevels
   .slice(0, depth + 1)
   .map(
     (level, i) =>
       `<button data-trail="${stage}" data-tier="${i}"><strong>${i ? 'Threat ' + level : 'Base'}</strong><small>${i < depth ? 'Cleared' : 'New'}</small><span>${trailScale(i).toFixed(2)}× health　·　${3 + i} fragments</span></button>`,
   )
   .join('')}</div>
 <p>One fragment per room. Bonus fragments and one stone in the last room only.${depth < trailLevels.length - 1 ? ' Clear Threat ' + trailLevels[depth] + ' to open Threat ' + trailLevels[depth + 1] + '.' : depth === 4 ? ' Threat XII is the final challenge.' : ' All threats cleared.'}</p>
 <div class="modal-actions"><button data-path="trail-back">Back to expeditions</button></div>`
}
export function pathLinks(game: Progression) {
  const { pending, fragments, sunSeal } = game.state.paths
  const sealText =
    sunSeal === 'bound'
      ? 'Legendary stone secured'
      : sunSeal === 'ready'
        ? 'Next full trail · Legendary stone'
        : game.vaultProgress(5) === 3
          ? 'Win in Giza to recharge the Sun Seal'
          : ''
  const list = paths
    .map((path, i) =>
      game.pathOpen(i + 1)
        ? `<button data-trail="${i + 1}"><small>0${i + 1}　/　${sunSeal === 'ready' ? 'Legendary' : RARITIES[i]}</small><b>${path.title}</b><span>${path.rooms.join(' → ')}</span>${game.state.epilogue === 'map' && !game.state.unsentLetters.includes(i + 1) ? '<small>Unsent letter</small>' : ''}${game.state.paths.clears[i] ? `<small>Threat ${trailLevels[Math.min(4, game.state.paths.clears[i])]}　›</small>` : ''}</button>`
        : '',
    )
    .join('')
  const saved = game.state.paths.caches.length
  if (!list && !pending && !saved) return ''
  return `<section class="path-choices"><div><b>Side trails</b> · ${fragments} fragments</div><p>Three rooms · Fragments and one stone.${game.state.paths.dies < maxDies && !pending ? ' Next clear unlocks ' + discovery(game.state.paths.dies) + '.' : ''}</p>
 ${sealText ? `<div class="seal-strip"><i aria-hidden="true"></i>Sun Seal · ${sealText}</div>` : ''}
 ${saved ? `<button data-path="vault-cache">Open vault cache · ${saved}</button>` : ''}
 ${pending ? '<button data-path="claim">Collect your stone</button>' : list}</section>`
}
export function cacheChoice(game: Progression, run?: string) {
  const c = run ? game.state.paths.caches.find((prize) => prize.run === run) : game.state.paths.caches[0]
  if (!c) return ''
  const grade = RARITIES[c.stage - 1]
  const count = COUPLING_COST[grade]
  return `<span class="kicker">${vaultNames[c.stage - 1]} · Vault cache</span><h2 id="modal-heading">Keep one find</h2>
  <div class="cut-choices cache-prizes"><button data-path="cache-stone">${stone(c.stone)}${uses(c.stone)}</button>
  <button data-path="cache-part"><svg class="cache-part" viewBox="0 0 64 64" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="4" d="M5 33L20 9H44L59 33L44 55H20ZM16 33L24 19H40L48 33L40 46H24Z"/><circle fill="currentColor" cx="32" cy="33" r="7"/></svg>
  <strong>${ITEMS[c.part].label}</strong><small>${grade}</small><span>Fits ${ITEMS[c.weapon].label}</span><span>Includes ${count} coupling${count === 1 ? '' : 's'}</span></button></div>
  <p>Unclaimed finds stay under Missions → Side trails.</p><button data-path="cache-later">Decide later</button>`
}
function uses(n: number) {
  const k = gemKind(n)
  if (k >= 3) return `<span>${k === 6 ? 'Ranged & gear' : 'Weapons & gear'}</span><span>${gemLabel(n, true)}</span>`
  return `<span>${k === 0 ? 'Gun' : 'Weapon'} · ${gemLabel(n, true)}</span>${k === 0 ? '<span>Blade · ' + gemLabel(n, true, true) + '</span>' : ''}<span>Gear · ${gemLabel(n, false)}</span>`
}
function stone(n: number) {
  return `<i class="stone-gem cut-${gemKind(n)}"></i><strong>${gems[gemKind(n)]}</strong><small>${RARITIES[gemGrade(n)]}</small>`
}
export function stoneChoice(game: Progression, extra = false) {
  const { stage, stones, sunSeal } = game.state.paths
  const unlocked = game.state.paths.archive === 3
  const offset = unlocked && extra ? 3 : 0
  const sealed = sunSeal === 'bound'
  const grade = game.stoneGrade
  return `<span class="kicker">${paths[stage - 1].title} · ${3 + game.state.paths.tier} fragments · Brood pins ${game.state.broodPins} of 3</span>
  <h2 id="modal-heading">${sealed ? 'Sun Seal' : 'Keep one stone'}</h2>
  <p>${sealed ? 'Choose one Legendary stone. Win in Giza to recharge the seal.' : 'Drill a socket at the Forge for three fragments. Taking a stone out is free.'}</p>
  ${game.state.unsentLetters.includes(stage) ? `<p>Letter filed · Missions → Camp atlas · ${game.state.unsentLetters.length}/4</p>` : ''}
  ${game.state.paths.dies ? `<small>Forge · ${discovery(game.state.paths.dies - 1)} available in Mods</small>` : ''}
  <div class="cut-choices trail-prize ${sealed ? 'sun-bound' : ''}">${gems
    .slice(offset, offset ? 7 : 3)
    .map((_, pos) => {
      const k = pos + offset
      const n = gemId(k, grade)
      const count = stones[n] + 1
      const set = game.state.inventory.items.find((i) => fittedGems(i).some((id) => gemKind(id) === k))
      const next = count >= 3 ? 'Can cut ' + RARITIES[grade + 1] : count + ' / 3 toward ' + RARITIES[grade + 1]
      return `<button data-stone="${k}"><div class="gem-crown" aria-hidden="true"><i class="stone-gem cut-${k}"></i></div>
      <strong>${gems[k]}</strong><small>${RARITIES[grade]}</small>
      ${uses(n)}
      <em>${next}</em>${set ? `<span>In use · ${ITEMS[set.kind].label}</span>` : ''}</button>`
    })
    .join('')}</div>
${unlocked ? `<button data-path="${offset ? 'originals' : 'facets'}">${offset ? 'Original stones · 1 / 2' : 'Archive stones · 2 / 2'} →</button>` : ''}`
}
export function lapidary(game: Progression, index: number, slot: 'socket' | 'second' = 'socket', family = -1) {
  const { paths, inventory } = game.state
  const list = inventory.items
  const loose = paths.stones.map((v, n) => (v ? n : -1)).filter((n) => n >= 0)
  const base = list[index]
  const arm = base && ['melee', 'ranged'].includes(ITEMS[base.kind].slot)
  const worn = carried(inventory)
  const rows = list
    .map((item, i) =>
      socketable(ITEMS[item.kind].slot)
        ? `<button data-workpiece="${i}" aria-pressed="${index === i}"><strong>${ITEMS[item.kind].label} · ${item.level}</strong><small>${item.rarity} ${worn.has(item.id) ? ' · Equipped' : ''}</small><span>${item.socket === undefined ? 'Uncut' : item.socket === null ? 'Empty' : gems[gemKind(item.socket)]}${item.second === undefined ? '' : ' · ' + (item.second === null ? 'Empty' : gems[gemKind(item.second)])}</span></button>`
        : '',
    )
    .join('')
  const current = base?.[slot]
  const available = [...new Set(loose.map(gemKind))].sort((a, b) => a - b)
  const filter = loose.length > 6 && available.length > 1
  const active = available.includes(family)
    ? family
    : current != null && available.includes(gemKind(current))
      ? gemKind(current)
      : available[0]
  const choices = filter ? loose.filter((n) => gemKind(n) === active) : loose
  const families = filter
    ? `<nav class="cut-filter" aria-label="Stone family">${available.map((k) => `<button data-path="family" data-family="${k}" aria-pressed="${active === k}"><i class="stone-gem cut-${k}"></i>${gems[k]}</button>`).join('')}</nav>`
    : ''
  const price = slot === 'second' ? 6 : 3
  const blade = base?.kind === 'katana'
  const filled = list.flatMap(fittedGems).length
  const sockets = !base
    ? 'Select a piece above.'
    : current === undefined
      ? `<button data-fit="" ${paths.fragments < price ? 'disabled' : ''}>Drill · ${price} fragments</button>`
      : current === null
        ? 'Empty socket'
        : `<div>${stone(current)}<p>${gemLabel(current, arm, blade)}</p><button data-fit="">Remove for free</button></div>`
  return `<span class="kicker">FORGE · ${paths.fragments} FRAGMENTS</span><h2 id="modal-heading">Stone cutting</h2>
 <p>${filled} / 3 fitted · One per family. Equip to activate. Replaced stones return to the Forge.</p>
 <div class="cut-shelf">${rows}</div>
 <div class="cut-focus">${base ? '<b>' + ITEMS[base.kind].label + '</b>' : ''}<button data-path="socket" aria-label="First socket" aria-pressed="${slot === 'socket'}">I</button><button data-path="second" aria-label="Second socket" aria-pressed="${slot === 'second'}" ${paths.station !== 3 || base?.socket === undefined ? 'disabled' : ''}>II${paths.station !== 3 ? ' · Silent Station' : base?.socket === undefined ? ' · Drill I first' : ''}</button>${sockets}</div>
 ${families}
 <div class="cut-choices">${
   choices
     .map((n) => {
       const used = list.find((i) => fittedGems(i).some((id) => id !== current && gemKind(id) === gemKind(n)))
       const block =
         current === n
           ? 'Fitted'
           : used
             ? 'Already on ' + ITEMS[used.kind].label
             : current === null && filled >= 3
               ? 'Remove a stone first'
               : ''
       return `<div>${stone(n)}<span>× ${paths.stones[n]} · ${gemLabel(n, arm, blade)}</span>
       ${block ? `<span>${block}</span>` : current === undefined || (blade && gemKind(n) === 6) ? '' : `<button data-fit="${n}">${current === null ? 'Fit stone' : 'Replace ' + gems[gemKind(current)]}</button>`}
       ${gemGrade(n) < 6 ? `<button ${paths.stones[n] < 3 ? 'disabled' : ''} data-cut="${n}">3 → 1 ${RARITIES[1 + gemGrade(n)]}</button>` : ''}</div>`
     })
     .join('') || (base?.socket != null ? '' : '<p>Clear a side trail to earn a stone.</p>')
 }</div>
 ${paths.archive === 3 ? '<p>Chalk Fracture · Active<br>' + fractureText + '</p>' : ''}
 ${paths.mirror === 3 ? '<p>Mirror Stitch · Active<br>' + mirrorText + '</p>' : ''}
 ${vaultKeys.map((key, i) => (i >= 2 && paths[key] === 3 ? '<p>' + signatures[i] + ' · Active<br>' + vaultEffects[i] + '</p>' : '')).join('')}
 <div class="modal-actions"><button data-action="close">Back to Forge</button></div>`
}

/** Persistent geometry. The doors retract when the last enemy falls. */
export class PathView extends THREE.Group {
  private arch = new THREE.Group()
  private tablet = new THREE.Group()
  private plates = new THREE.Group()
  private doors: THREE.Mesh[] = []
  private rings: THREE.Mesh[] = []
  private light = new THREE.MeshBasicMaterial({ color: 0xf8d686 })
  private cold = new THREE.MeshBasicMaterial({ color: 0x78efdc })
  private broken = new THREE.MeshBasicMaterial({ color: 0xb4472d })
  private opening = 0
  private beam = new THREE.Group()
  private pulse = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), this.light)
  private waveform = new THREE.Group()
  private doorMark = new THREE.Group()
  private shadow = new THREE.Group()
  private frost = [new THREE.Group(), new THREE.Group()]
  private glassMark = new THREE.Group()
  private hand = new THREE.Group()
  private planks = new THREE.Group()
  private falls = new THREE.Group()
  private drops: THREE.InstancedMesh
  private seconds = 0
  private stream = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { clock: { value: 0 } },
    vertexShader: `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float clock; varying vec2 v;
  float noise(float x){return fract(sin(dot(vec2(x, .35),vec2(12.9898,78.233)))*43758.5453);}
  void main(){
   float x=v.x+.015*sin(v.y*9.+clock*2.7);
   float thread=noise(floor(x*64.));
   float fall=sin(v.y*13.+clock*(7.+thread*3.)+thread*24.);
   float mist=1.-smoothstep(.0,.32,v.y);
   float op=smoothstep(.0,.2,min(x,1.-x))*(.36+.28*thread+.13*fall+mist*.6);
   gl_FragColor=vec4(mix(vec3(.12,.42,.49),vec3(.86,1.,.99),clamp(mist+.44*thread+.16*fall,.0,1.)),op);
  }`,
  })

  constructor() {
    super()
    const slab = weathered(new THREE.MeshStandardMaterial({ color: 0xacaaa0, roughness: 0.86, vertexColors: true }), {
      map: 'rock',
      span: 1.75,
      own: true,
    })
    const brass = new THREE.MeshStandardMaterial({
      color: 0xe6b975,
      roughness: 0.41,
      metalness: 0.57,
      emissive: 0x3c1f0a,
    })
    const make = (
      group: THREE.Object3D,
      g: THREE.BufferGeometry,
      m: THREE.Material,
      x: number,
      y: number,
      z: number,
    ) => {
      const mesh = new THREE.Mesh(g, m)
      mesh.position.set(x, y, z)
      if (m === slab) {
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
      group.add(mesh)
      return mesh
    }
    this.add(this.arch, this.tablet, this.plates, this.beam)
    this.tablet.add(this.glassMark, this.hand, this.waveform, this.doorMark)
    for (let i = -4; i <= 4; i++)
      make(
        this.waveform,
        new THREE.BoxGeometry(0.061, 0.18 + 0.66 * Math.cos(i * 1.1) ** 2, 0.09),
        this.light,
        i * 0.118,
        1,
        0.39,
      )
    for (let i = -1; i <= 1; i++)
      make(this.doorMark, new THREE.BoxGeometry(0.088, 0.69, 0.1), this.light, i * 0.24, 1, 0.39).rotation.z = -0.31
    this.add(this.shadow, ...this.frost)
    const shade = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.83, color: 0x12091d, depthWrite: false })
    make(this.shadow, new THREE.CircleGeometry(0.48, 24), shade, 0, 0.065, -1.05).scale.set(1, 1, 1)
    this.shadow.children[0].rotation.x = -Math.PI / 2
    this.shadow.children[0].scale.y = 2.9
    make(this.shadow, new THREE.TorusGeometry(0.45, 0.034, 6, 24), this.light, 0, 0.08, -2.14).rotation.x = Math.PI / 2
    for (const group of this.frost) {
      make(group, new THREE.RingGeometry(2.31, 2.4, 48), this.cold, 0, 0.08, 0).rotation.x = -Math.PI / 2
      make(
        group,
        new THREE.CircleGeometry(2.33, 48),
        new THREE.MeshBasicMaterial({ color: 0x71dfff, transparent: true, opacity: 0.19, depthWrite: false }),
        0,
        0.05,
        0,
      ).rotation.x = -Math.PI / 2
    }
    this.arch.add(this.planks, this.falls)
    this.beam.add(this.pulse)
    const water = new THREE.MeshBasicMaterial({ color: 0x9beee9, transparent: true, opacity: 0.38, depthWrite: false })
    const oak = new THREE.MeshStandardMaterial({ color: 0x60412b, roughness: 0.94 })
    const walk = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.13, 0.47), oak, 13)
    for (let i = 0; i < 13; i++)
      walk.setMatrixAt(
        i,
        new THREE.Matrix4()
          .makeRotationY(0.021 * Math.sin(i * 84))
          .setPosition(Math.cos(i * 13) * 0.045, 0.055, 0.52 * i),
      )
    this.planks.add(walk)
    this.drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.6, 0.045), water, 144)
    this.drops.frustumCulled = false
    this.falls.add(this.drops)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        make(this.planks, new THREE.CylinderGeometry(0.13, 0.21, 0.76, 8), oak, sign * 1.6, 0.32, i * 1.88).rotation.z =
          sign * 0.12
        make(this.planks, new THREE.CylinderGeometry(0.16, 0.16, 0.09, 8), brass, sign * 1.6, 0.55, i * 1.88)
      }
      make(this.falls, new THREE.PlaneGeometry(2.65, 4.6), this.stream, sign * 3.1, 2.32, 0)
      make(this.falls, hewnStone(65 + sign, 2.74, 0.65, 1.29), slab, sign * 3.14, 4.66, -0.26)
      make(this.falls, hewnStone(85 + sign, 1.18, 5, 1.34), slab, sign * 4.4, 2.37, 0)
      make(this.falls, hewnStone(53 + sign, 2.58, 4.88, 0.8), slab, sign * 3.25, 2.15, -0.9)
      for (let k = 0; k < 6; k++)
        make(
          this.falls,
          hewnStone(18 + k, 1, 1, 1, { steps: 5 }),
          slab,
          sign * (2 + k * 0.47),
          0.1,
          Math.cos(k) * 0.25,
        ).scale.y = 0.6
    }
    make(this.beam, new THREE.BoxGeometry(0.066, 0.06, 7.21), this.cold, 0, 0, 3.605)
    for (let i = 0; i < 3; i++) {
      const a = (2 * Math.PI * i) / 3
      make(
        this.glassMark,
        new THREE.TorusGeometry(0.23, 0.042, 6, 18),
        this.cold,
        0.34 * Math.sin(a),
        1 + 0.34 * Math.cos(a),
        0.4,
      )
    }
    this.arch.position.set(gate.x, 0, gate.y)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        make(
          this.arch,
          hewnStone(i + 17 * s, 0.97, 0.64, 0.94, { steps: 5 }),
          slab,
          1.58 * s,
          0.3 + i * 0.62,
          0,
        ).rotation.y = i * 0.4
        make(this.arch, new THREE.CylinderGeometry(0.46, 0.48, 0.055, 6), brass, 1.58 * s, 0.606 + i * 0.62, 0)
      }
      const door = make(
        this.arch,
        hewnStone(102 + s, 1.51, 3.04, 0.31, { round: 0.1, bite: 0.06 }),
        slab,
        s * 0.7,
        1.49,
        0,
      )
      this.doors.push(door)
      for (const a of [-1, 1])
        make(door, new THREE.BoxGeometry(0.045, 1.45, 0.05), brass, 0, 0.47 * a, 0.16).rotation.z = s * a * 0.71
      make(door, new THREE.BoxGeometry(0.045, 3, 0.05), this.light, -s * 0.65, 0, 0.18)
    }
    make(this.arch, hewnStone(412, 4.6, 0.68, 1.22, { round: 0.2 }), slab, 0, 3.17, 0)
    make(this.arch, new THREE.OctahedronGeometry(0.34), this.cold, 0, 3.23, 0.7)
    make(this.arch, new THREE.TorusGeometry(0.44, 0.054, 8, 24), brass, 0, 3.23, 0.7)
    for (const sign of [-1, 1])
      for (let i = 0; i < 4; i++) {
        make(
          this.arch,
          new THREE.BoxGeometry(0.145, 0.145, 0.05),
          brass,
          sign * (0.7 + i * 0.32),
          3.22,
          0.62,
        ).rotation.z = Math.PI / 4
      }
    for (let i = 0; i < 3; i++)
      make(this.arch, new THREE.BoxGeometry(2.8, 0.08, 0.08), this.cold, 0, 0.08, 0.55 + i * 0.52)
    this.tablet.position.set(handSite.x, 0, handSite.y)
    make(this.tablet, hewnStone(12, 1.8, 2.18, 0.63, { round: 0.28 }), slab, 0, 0.85, 0).rotation.z = -0.08
    make(this.tablet, new THREE.TorusGeometry(0.61, 0.034, 6, 36), brass, 0, 1, 0.36)
    make(this.hand, new THREE.SphereGeometry(0.24, 8, 6), this.light, 0, 0.91, 0.36).scale.set(1, 1, 0.32)
    for (let i = 0; i < 5; i++)
      make(
        this.hand,
        new THREE.CapsuleGeometry(0.048, 0.22, 2, 6),
        this.light,
        (i - 2) * 0.133,
        1.29 - 0.054 * (i - 2) ** 2,
        0.36,
      ).rotation.z = (2 - i) * 0.23
    for (const pos of [handSite, ...seals]) {
      const parent = pos === handSite ? this.tablet : this.plates
      const x = pos === handSite ? 0 : pos.x,
        z = pos === handSite ? 0 : pos.y
      make(parent, new THREE.CylinderGeometry(0.94, 1.17, 0.18, 12), brass, x, 0.06, z)
      const ring = make(parent, new THREE.TorusGeometry(0.85, 0.065, 6, 36), this.light, x, 0.18, z)
      ring.rotation.x = Math.PI / 2
      if (pos !== handSite) {
        this.rings.push(ring)
        make(ring, new THREE.OctahedronGeometry(0.32), this.light, 0, 0, -0.45)
      }
    }
    this.visible = false
  }
  sync(run: CombatSim | undefined, dt: number) {
    const room = run?.passage
    this.visible = !!(room || run?.canFindArchive || run?.frostFields.length)
    this.arch.visible = !!room
    this.plates.visible = !!room?.archive && !room.house
    this.tablet.visible = !!run?.canFindArchive
    if (!this.visible) return
    this.glassMark.visible = run?.stage === 2
    this.hand.visible = run?.stage === 1
    this.waveform.visible = run?.stage === 3
    this.doorMark.visible = run?.stage === 4
    this.shadow.visible = !!run?.witness
    if (run?.witness) {
      this.shadow.position.set(run.witness.x, 0, run.witness.y)
      this.shadow.rotation.y = Math.atan2(run.witness.x, run.witness.y - gate.y)
    }
    this.frost.forEach((g, i) => {
      const f = run?.frostFields[i]
      g.visible = !!f
      if (f && run) {
        g.position.set(f.x, 0, f.y)
        g.scale.setScalar(Math.min(1, (f.until - run.tick) / 9))
      }
    })
    if (run) this.tablet.position.set(run.vaultSite.x, 0, run.vaultSite.y)
    this.planks.visible = room?.stage === 1 && !room.archive && room.room === 1
    this.falls.visible = room?.stage === 1 && !room.archive && room.room === 2
    if (this.falls.visible) {
      this.seconds += dt
      this.stream.uniforms.clock.value = this.seconds
      const m = new THREE.Matrix4()
      for (let i = 0; i < 144; i++) {
        const x = (i % 2 ? 1 : -1) * (2.1 + ((i * 0.7549) % 1) * 2.12)
        const t = (this.seconds * (0.79 + ((i * 0.07) % 1) * 0.34) + i * 0.3819) % 1
        this.drops.setMatrixAt(i, m.makeTranslation(x, 4.4 - t * t * 4.2, 0.12 * Math.sin(i * 4.77) + 0.19))
      }
      this.drops.instanceMatrix.needsUpdate = true
    }
    this.beam.visible = !!room?.lighting
    if (room && this.beam.visible) {
      this.beam.position.set(0, 0.64, -4)
      this.beam.rotation.y = Math.atan2(seals[room.mirror].x, 6)
      this.pulse.position.z = (7.21 * room.beam) / 180
    }
    this.opening = room?.clear ? Math.min(1, this.opening + dt * 1.4) : 0
    this.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.7 + 1.6 * this.opening)))
    if (room?.archive)
      this.rings.forEach((r, i) => {
        r.scale.setScalar(room.ice && room.gust && room.target === i ? 2.3 : 1)
        if (room.ice) {
          r.children[0].visible = room.gust && room.target === i
          r.material = r.children[0].visible ? this.light : this.cold
          r.children[0].rotation.y += dt * (2 + room.storm / 25)
          return
        }
        r.material =
          room.glass && this.beam.visible && i === room.mirror ? this.light : room.wax[i] ? this.cold : this.broken
        r.children[0].visible = room.wax[i]
        r.children[0].rotation.y += dt
      })
  }
}
