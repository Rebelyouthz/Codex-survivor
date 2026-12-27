// TT Games' Abyssal Slime studio ident, adapted for the offline opening of Zero Point Recalled.
// Source artwork and timeline from ball-slem revision 38b2353902310ecdb2717fbfad4da552a42b72d9.
import { DRIPS, SPECK, SPECKS, type Look } from './studioStage.ts';

/** Seconds from the start. The blow, the second accent and the drops are the same moments as in the sound. */
export const CUE = { blow: 1.25, enamel: 1.7, full: 2.75, accent: 3.65, end: 5.8 } as const;
/** When a painted drip lets go of a drop, and which one it is. */
const FALLS: readonly (readonly [at: number, drip: number])[] = [
  [2.02, 0], [2.36, 10], [2.62, 5], [2.95, 7], [3.2, 1], [3.45, 4], [3.72, 5], [3.98, 0], [4.2, 13], [4.3, 6], [4.5, 1],
];
/** Gems that catch the light at the accent. */
const GEMS: readonly (readonly [number, number, number])[] = [
  [0.501, 0.112, 0.9], [0.501, 0.352, 1.25], [0.153, 0.498, 0.85], [0.847, 0.498, 0.85], [0.501, 0.815, 1], [0.264, 0.706, 0.45], [0.734, 0.706, 0.45],
];
/** Drips made of gold. The others are red. */
const GOLD = new Set([0, 2, 5, 8, 9, 11, 12, 13]);
const GOLD_PAINT = [0.62, 0.3, 0.045] as const;
const RED_PAINT = [0.5, 0.012, 0.014] as const;
const GRAVITY = 2300;

const enum Kind { Spark, Drop, Glint, Puff }

interface Bit {
  kind: Kind;
  x: number; y: number; vx: number; vy: number;
  r: number; life: number; max: number;
  red: number; green: number; blue: number;
  /** Where it lands on the floor, a little nearer or further away. */
  ground: number;
  small: boolean;
  on: boolean;
}

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const ease = (a: number, b: number, v: number): number => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** The intro, moment by moment: what moves, falls, glows and flies. Every piece is reused, nothing is made on the way. */
export class Show {
  t = 0;
  readonly specks = new Float32Array(SPECK * SPECKS);
  count = 0;
  readonly look: Look = {
    time: 0, since: -1, box: { x: 0, y: 0, w: 1, h: 1 }, floor: 1, scale: 1, tilt: [0, 0], shift: [0, 0], trace: 0, fill: 1.1, pulse: 0,
    lit: 0, lamp: -1.4, glow: 0, flash: 0, ring: 0, fringe: 0, fade: 1, sag: new Float32Array(DRIPS.length), rings: new Float32Array(32),
  };
  private bits: Bit[] = Array.from({ length: SPECKS - 20 }, () => ({
    kind: Kind.Spark, x: 0, y: 0, vx: 0, vy: 0, r: 0, life: 0, max: 1, red: 0, green: 0, blue: 0, ground: 0, small: false, on: false,
  }));
  private next = 0;
  private fallen = 0;
  /** Seconds since each drip let go, for the spring back. */
  private loose = new Float32Array(DRIPS.length).fill(9);
  private ring = 0;
  private struck = false;
  private w = 1;
  private h = 1;

  resize(w: number, h: number, box: Look['box']): void {
    this.w = w;
    this.h = h;
    this.look.box = box;
    this.look.floor = h * .8;
  }

  private bit(kind: Kind, x: number, y: number, vx: number, vy: number, r: number, life: number, color: readonly [number, number, number], small = true): Bit {
    // Round and round: when all are in use, the oldest makes way.
    const b = this.bits[(this.next = (this.next + 1) % this.bits.length)];
    b.on = true;
    b.kind = kind;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
    b.r = r; b.life = b.max = life;
    [b.red, b.green, b.blue] = color;
    b.ground = this.look.floor + this.random() ** 1.5 * Math.min(this.h - this.look.floor, this.look.box.h * 0.2);
    b.small = small;
    return b;
  }

  // Repeatable sub-frame particles on forward playback and reverse seeks.
  private seed = 0x78abe512;
  private random(): number {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  step(dt: number): void {
    this.t += dt;
    const { t, look } = this;
    const { box } = look;
    const since = t - CUE.blow;
    look.time = t;
    look.since = since;
    if (t < 4.38) this.embers(dt);
    if (since >= 0 && !this.struck) this.blow();
    while (this.fallen < FALLS.length && t >= FALLS[this.fallen][0]) this.letGo(FALLS[this.fallen++][1]);
    this.sag(dt);
    this.fly(dt);
    for (let i = 0; i < 8; i++) if (look.rings[i * 4 + 3] > 0 && (look.rings[i * 4 + 2] += dt) > 2.6) look.rings[i * 4 + 3] = 0;

    // It hangs in the dark, draws back a little, and then comes in hard.
    const pull = ease(0.62, 1.02, t);
    const rush = clamp((t - 1.02) / (CUE.blow - 1.02)) ** 2.6;
    const settle = since > 0 ? Math.exp(-since * 7.5) * Math.cos(since * 27) : 0;
    look.scale = since < 0 ? (1.025 + t * 0.03 + pull * 0.084) * (1 - rush) + 0.965 * rush : 1 - settle * 0.035 + Math.min(since, 6) * 0.0035;
    const accent = t - CUE.accent;
    const hum = accent > 0 ? Math.exp(-accent * 2.6) : 0;
    look.tilt = since < 0
      ? [Math.sin(t * 1.1) * 0.16 * (1 - rush), (0.2 + pull * 0.14) * (1 - rush)]
      : [Math.sin(since * 1.25 + 0.4) * 0.15 * ease(0.1, 1.2, since) + settle * 0.03, Math.sin(since * 0.9) * 0.055 * ease(0.1, 1, since) - settle * 0.06];
    const quake = since > 0 ? Math.exp(-since * 6.2) * box.w * 0.016 : 0;
    look.shift = [Math.sin(t * 91) * quake + Math.sin(t * 57) * quake * 0.5, Math.cos(t * 83) * quake + quake * 0.6 + Math.max(0, box.w - this.h * .936) * .59 * (1 - rush)];
    look.trace = -0.12 + ease(0.05, 1.12, t) * 1.15;
    look.fill = t < CUE.enamel ? 1.1 : 1.04 - ease(CUE.enamel, CUE.full, t) * 1.02;
    look.pulse = hum * 1.3 + (t > CUE.full ? 0.16 + 0.13 * Math.sin((t - CUE.full) * 5.2) : 0);
    look.lit = since < 0 ? 0.035 : ease(-0.02, 1.1, since) * 0.97 + 0.03;
    // The lamp goes over once while the metal cools, and once more with the accent.
    look.lamp = t < 3.3 ? -1.5 + ease(1.75, 3.15, t) * 3 : 1.5 - ease(3.45, 4.7, t) * 2.35;
    look.glow = since < 0 ? 0.16 * ease(0.1, 1.1, t) : Math.exp(-since * 1.75) * 1.05 + hum * 0.16;
    look.flash = since < 0 ? 0 : Math.exp(-since * 9.5) * 1.1;
    look.ring = Math.max(0, since);
    look.fringe = since < 0 ? rush * 0.6 : Math.exp(-since * 5) * 1.5;
    look.fade = ease(0, 0.26, t) * (1 - ease(5.24, CUE.end, t));

    this.pack(accent);
  }

  /** Glowing dust that rises from the first moment. */
  private embers(dt: number): void {
    const { t, look, w } = this;
    if (this.random() > dt * (t < CUE.blow ? 34 : 15)) return;
    const { box, floor } = look;
    const heat = 0.5 + this.random();
    this.bit(Kind.Spark, w / 2 + (this.random() - 0.5) * Math.min(w, box.w * 1.5), floor + this.random() * 20, (this.random() - 0.5) * 34, -box.h * (0.12 + this.random() * 0.3), box.w * (0.0011 + this.random() * 0.0015), 1.6 + this.random() * 1.6, [2.6 * heat, 0.85 * heat, 0.16 * heat]).ground = Infinity;
  }

  private blow(): void {
    this.struck = true;
    const { box, floor } = this.look;
    const u = box.w / 1000;
    const x = box.x + box.w / 2;
    for (let i = 0; i < 190; i++) {
      const side = this.random() * 2 - 1;
      const a = -Math.PI / 2 + side * 1.75;
      const v = (420 + this.random() ** 2 * 2500) * Math.sqrt(u);
      const hot = 0.6 + this.random() * 1.1;
      this.bit(Kind.Spark, x + side * box.w * 0.4, box.y + box.h * (0.3 + this.random() * 0.5), Math.cos(a) * v, Math.sin(a) * v * 0.8, (1.1 + this.random() * 1.8) * Math.max(0.55, u), 0.45 + this.random() * 1.2, [4.6 * hot, 1.9 * hot, 0.42 * hot]);
    }
    for (let i = 0; i < 26; i++) {
      const side = this.random() * 2 - 1;
      const gold = i % 2 === 0;
      this.bit(Kind.Drop, x + side * box.w * 0.42, box.y + box.h * (0.6 + this.random() * 0.3), side * 620 * u + (this.random() - 0.5) * 300 * u, -(240 + this.random() * 720) * Math.sqrt(u), (3 + this.random() ** 2 * 11) * u, 3, gold ? GOLD_PAINT : RED_PAINT);
    }
    for (let i = 0; i < 16; i++) {
      const side = i / 7.5 - 1;
      this.bit(Kind.Puff, x + side * box.w * 0.45, floor, side * 210 * u + (this.random() - 0.5) * 60, -20 - this.random() * 60 * u, (60 + this.random() * 90) * u, 0.9 + this.random() * 0.9, [0.16, 0.09, 0.06]).ground = Infinity;
    }
    this.wave(x, floor + box.h * 0.02, 1.6);
  }

  private wave(x: number, y: number, power: number): void {
    this.ring = (this.ring + 1) % 8;
    this.look.rings.set([x, y, 0, power], this.ring * 4);
  }

  private letGo(i: number): void {
    const { box } = this.look;
    const [x, half, top, tip] = DRIPS[i];
    this.loose[i] = 0;
    const r = Math.min(half * 0.78, 0.0145) * box.w;
    this.bit(Kind.Drop, box.x + x * box.w, box.y + (tip + (tip - top) * 0.24) * box.h, 0, 30, r, 4, GOLD.has(i) ? GOLD_PAINT : RED_PAINT, false);
  }

  /** A drip gets longer and longer, lets go, and swings back like rubber. */
  private sag(dt: number): void {
    const { t, look } = this;
    for (let i = 0; i < DRIPS.length; i++) {
      this.loose[i] += dt;
      let due = 9;
      for (let n = this.fallen; n < FALLS.length; n++) if (FALLS[n][1] === i) { due = FALLS[n][0] - t; break; }
      const pull = clamp(1 - due / 0.62) ** 2.4 * 0.3;
      const l = this.loose[i];
      const back = l < 1.6 ? 0.3 * Math.exp(-l * 6) * Math.cos(l * 24) : 0;
      const since = t - CUE.blow;
      const hit = since > 0 ? Math.exp(-since * 3.6) * Math.cos(since * 19 + i) * 0.17 : 0;
      look.sag[i] = pull + back + hit + Math.sin(t * 2.1 + i * 1.7) * 0.012;
    }
  }

  private fly(dt: number): void {
    const u = this.look.box.w / 1000;
    for (const b of this.bits) {
      if (!b.on) continue;
      if ((b.life -= dt) <= 0) { b.on = false; continue; }
      const floats = b.ground === Infinity;
      if (b.kind === Kind.Puff) {
        b.r += dt * 90 * u;
        b.vx *= Math.exp(-dt * 2.2);
      } else if (floats) b.vx += Math.sin(this.t * 3 + b.max * 40) * 60 * dt;
      else b.vy += GRAVITY * (b.kind === Kind.Spark ? 0.62 : 1) * Math.max(0.5, u) * dt;
      if (b.kind === Kind.Spark && !floats) { b.vx *= Math.exp(-dt * 1.1); b.vy *= Math.exp(-dt * 0.5); }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < b.ground || b.vy < 0) continue;
      if (b.kind === Kind.Spark) {
        b.y = b.ground;
        b.vy *= -0.38;
        b.vx *= 0.7;
        b.life *= 0.6;
        continue;
      }
      b.on = false;
      if (b.small) continue;
      this.wave(b.x, b.ground, clamp(b.r / (9 * u), 0.7, 1.7));
      for (let n = 0; n < 9; n++) {
        const s = n / 4 - 1;
        this.bit(Kind.Drop, b.x, b.ground - 2, s * 250 * u + (this.random() - 0.5) * 60 * u, -(170 + this.random() * 330) * Math.sqrt(u), b.r * (0.16 + this.random() * 0.26), 2, [b.red, b.green, b.blue]).ground = b.ground;
      }
    }
  }

  private put(x: number, y: number, size: number, angle: number, r: number, g: number, b: number, a: number, kind: Kind, stretch: number): void {
    if (this.count >= SPECKS) return;
    const at = this.count++ * SPECK;
    const { specks: s } = this;
    s[at] = x; s[at + 1] = y; s[at + 2] = size; s[at + 3] = angle;
    s[at + 4] = r; s[at + 5] = g; s[at + 6] = b; s[at + 7] = a;
    s[at + 8] = kind; s[at + 9] = stretch;
  }

  /** Dust behind, then drops, then everything that shines. */
  private pack(accent: number): void {
    this.count = 0;
    const { look } = this;
    const { box } = look;
    for (const order of [Kind.Puff, Kind.Drop, Kind.Spark]) {
      for (const b of this.bits) {
        if (!b.on || b.kind !== order) continue;
        const k = b.life / b.max;
        if (order === Kind.Puff) this.put(b.x, b.y, b.r, 0, b.red, b.green, b.blue, Math.min(1, (1 - k) * 8) * k * k * 0.5, order, 0);
        else {
          const speed = Math.hypot(b.vx, b.vy);
          const stretch = order === Kind.Drop ? Math.min(2.4, speed / 620) : Math.min(16, speed / (b.r * 46));
          this.put(b.x, b.y, order === Kind.Drop ? b.r : b.r * (0.6 + 0.4 * k), Math.atan2(b.vy, b.vx), b.red, b.green, b.blue, order === Kind.Drop ? 1 : Math.min(1, k * 1.8), order, stretch);
        }
      }
    }
    const { since } = look;
    if (since >= 0 && since < 1.1) this.put(box.x + box.w * 0.5, box.y + box.h * 0.5, box.w * .735, 0, 2.4, 1.43, 0.84, Math.exp(-since * 6.5), Kind.Glint, 0);
    GEMS.forEach(([x, y, size], i) => {
      const a = accent - Math.abs(x - 0.5) * 0.35 - (i > 4 ? 0.12 : 0);
      if (a <= 0 || a > 1.2) return;
      const shine = Math.min(1, a * 14) * Math.exp(-a * 4.4);
      // The logo is tilted, so the gems are not quite where they were painted.
      const px = box.x + box.w * (0.5 + (x - 0.5) * look.scale * Math.cos(look.tilt[0]) / (1 + (x - 0.5) * Math.sin(look.tilt[0]) / 1.9));
      this.put(px + look.shift[0], box.y + box.h * (0.5 + (y - 0.5) * look.scale) + look.shift[1], box.w * 0.15 * size, a * 0.5, 2.8, 1.5, 1.15, shine, Kind.Glint, 0);
    });
  }
}
