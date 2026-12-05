import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CombatSim, CombatEvent, WeaponId } from './combat.ts';

const TAU = Math.PI * 2;
const ENEMY_CAPACITY = 256;
const SHOT_CAPACITY = 2200;
const FX_CAPACITY = 1100;
const ENEMY_KINDS = ['grunt', 'shooter', 'brute', 'boss'] as const;
const elementTint = {
  physical: new THREE.Color('#ffe3a2'),
  fire: new THREE.Color('#ff7a47'),
  ice: new THREE.Color('#79efff'),
  poison: new THREE.Color('#a5ef59'),
  electric: new THREE.Color('#a2a4ff'),
  enemy: new THREE.Color('#ff6d9d'),
};
const TERRACOTTA = new THREE.Color('#b35046');
const BONE = new THREE.Color('#a29e82');
const FLESH = new THREE.Color('#a92e3c');
const WHITE = new THREE.Color('#ecfff3');
const RED = new THREE.Color('#e95c50');
const BLUE = new THREE.Color('#9cdeff');
const GOLD = new THREE.Color('#ffd274');

function standard(color: number, metalness = 0.1, roughness = 0.75) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function optics(color: number) {
  return new THREE.MeshBasicMaterial({ color });
}

const box = new THREE.BoxGeometry(1, 1, 1);
const bevel = new THREE.DodecahedronGeometry(0.7, 0);
const hard = new THREE.IcosahedronGeometry(0.7, 0);
const oct = new THREE.OctahedronGeometry(0.7);
const tube = new THREE.CylinderGeometry(0.42, 0.55, 1, 7);
const sphere = new THREE.SphereGeometry(0.5, 12, 8);
const whiteBasic = optics(0xffffff);
const enemyBase = [
  standard(0x80776a, 0.06, 0.91),
  standard(0x4b4945, 0.35, 0.8),
  standard(0xa6a7a5, 0.22, 0.83),
  standard(0xbfb0ab, 0.34, 0.8),
];
const shadow = new THREE.MeshBasicMaterial({
  color: 0x020608,
  transparent: true,
  opacity: 0.45,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});

const phantom = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});

function part(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number],
  size: [number, number, number],
  angle = 0,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.scale.set(...size);
  mesh.rotation.z = angle;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function shape(points: readonly [number, number][]) {
  const path = new THREE.Shape();
  for (let index = 0; index < points.length; index++) {
    const [x, y] = points[index];
    if (index === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return new THREE.ShapeGeometry(path);
}

function ringGeometry(inner: number, outer: number, arc = TAU, start = 0) {
  return new THREE.RingGeometry(inner, outer, 48, 1, start, arc).rotateX(-Math.PI / 2);
}

function batch(geometry: THREE.BufferGeometry, material: THREE.Material, size: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, size);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

function mergeParts(pieces: readonly THREE.Mesh[]) {
  const copies = pieces.map((piece) => {
    piece.updateMatrix();
    const geometry = piece.geometry.index ? piece.geometry.toNonIndexed() : piece.geometry.clone();
    return geometry.applyMatrix4(piece.matrix);
  });
  const result = mergeGeometries(copies);
  for (const copy of copies) copy.dispose();
  if (!result) throw new Error('Failed to assemble actor geometry');
  return result;
}

function bakeEnemy(kind: (typeof ENEMY_KINDS)[number]) {
  const dummy = new THREE.Group();
  const heavy = kind === 'brute' || kind === 'boss';
  const hood = kind === 'grunt';
  const bulk = heavy ? 1.22 : 0.83;
  const armor: THREE.Mesh[] = [
    part(dummy, bevel, whiteBasic, [0, 0.93, 0], [0.85 * bulk, 0.94, 0.57 * bulk]),
    part(dummy, heavy ? hard : bevel, whiteBasic, [0, 1.54, 0.04], [hood ? 0.52 : 0.47, 0.63, 0.52]),
    part(dummy, tube, whiteBasic, [-0.27 * bulk, 0.38, 0], [0.32 * bulk, 0.73, 0.33], -0.17),
    part(dummy, tube, whiteBasic, [0.27 * bulk, 0.37, 0.03], [0.32 * bulk, 0.73, 0.33], 0.2),
    part(dummy, hard, whiteBasic, [-0.53 * bulk, 1.09, 0], [0.45 * bulk, 0.42, 0.47], 0.2),
    part(dummy, hard, whiteBasic, [0.53 * bulk, 1.09, 0], [0.45 * bulk, 0.42, 0.47], -0.2),
    part(dummy, tube, whiteBasic, [-0.55 * bulk, 0.8, 0.15], [0.27 * bulk, 0.58, 0.29], -0.3),
    part(dummy, tube, whiteBasic, [0.55 * bulk, 0.82, 0.23], [0.29 * bulk, 0.59, 0.3], 0.36),
  ];
  if (heavy) {
    armor.push(part(dummy, oct, whiteBasic, [-0.73 * bulk, 1.28, 0.02], [0.25, 0.58, 0.44], 0.6));
    armor.push(part(dummy, oct, whiteBasic, [0.73 * bulk, 1.28, 0.02], [0.25, 0.58, 0.44], -0.6));
  }
  if (kind === 'shooter') {
    armor.push(part(dummy, box, whiteBasic, [0.42, 0.94, 0.5], [0.17, 0.17, 0.64]));
  }
  const dark = [
    part(dummy, bevel, whiteBasic, [0, 1.5, 0.29], [0.34, 0.42, 0.11]),
    part(dummy, bevel, whiteBasic, [0, 0.77, -0.13], [0.81 * bulk, 0.92, 0.33]),
    part(dummy, bevel, whiteBasic, [-0.25 * bulk, 0.105, 0.13], [0.25 * bulk, 0.22, 0.51]),
    part(dummy, bevel, whiteBasic, [0.25 * bulk, 0.105, 0.13], [0.25 * bulk, 0.22, 0.51]),
  ];
  const glow = [
    part(dummy, box, whiteBasic, [0, 1.61, 0.35], [hood ? 0.18 : 0.24, 0.045, 0.04]),
    part(dummy, oct, whiteBasic, [0, 1.08, 0.383 * bulk], [0.11, 0.19, 0.06]),
  ];
  return [mergeParts(armor), mergeParts(dark), mergeParts(glow)];
}

function buildHero() {
  const hero = new THREE.Group();
  const trunk = new THREE.Group();
  hero.add(trunk);
  const look = standard(0x38483e, 0.21, 0.72);
  const shade = standard(0x171f20, 0.25, 0.78);
  const stripes = standard(0x776b50, 0.22, 0.6);
  const steel = standard(0xb6bbb2, 0.78, 0.29);
  const face = standard(0x905e4a, 0.06, 0.76);
  const hair = standard(0x232525, 0.06, 0.91);
  const glow = optics(0x89ffe6);
  const cloakMaterial = standard(0x34433d, 0.04, 0.98);
  cloakMaterial.side = THREE.DoubleSide;
  part(trunk, bevel, shade, [0, 0.96, 0], [0.53, 0.63, 0.45]);
  part(trunk, bevel, look, [0, 1.19, 0.02], [0.7, 0.61, 0.5]);
  part(trunk, bevel, shade, [0, 0.8, 0.014], [0.7, 0.24, 0.5]);
  part(trunk, box, stripes, [0, 0.9, 0.27], [0.41, 0.058, 0.08], 0.18);
  part(trunk, box, glow, [-0.13, 1.26, 0.32], [0.073, 0.024, 0.024]);
  part(trunk, sphere, face, [0, 1.62, 0.035], [0.43, 0.49, 0.42]);
  part(trunk, bevel, hair, [0, 1.72, -0.015], [0.52, 0.39, 0.48]);
  part(trunk, bevel, hair, [0, 1.65, -0.23], [0.28, 0.28, 0.29]);
  part(trunk, tube, hair, [0.04, 1.48, -0.27], [0.14, 0.39, 0.15], 0.17);
  part(trunk, box, shade, [0, 1.59, 0.223], [0.36, 0.11, 0.08]);
  part(trunk, box, glow, [0.006, 1.616, 0.273], [0.29, 0.033, 0.022], -0.025);
  const cloak = part(trunk, shape([[-0.41, 0.03], [-0.29, -0.81], [-0.06, -0.76], [0.09, -0.87], [0.36, -0.74], [0.28, 0.05]]), cloakMaterial, [0, 1.37, -0.25], [1, 1, 1], 0.05);
  cloak.rotation.x = 0.3;
  const stains = [
    part(trunk, hard, standard(0x581b28), [-0.19, 1.2, 0.28], [0.09, 0.043, 0.013], 0.31),
    part(trunk, hard, standard(0x581b28), [0.15, 1.02, 0.23], [0.11, 0.073, 0.012], -0.2),
    part(trunk, hard, standard(0x581b28), [0.222, 1.27, 0.25], [0.054, 0.066, 0.012], -0.62),
  ];
  for (const stain of stains) stain.visible = false;
  const shoulders = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.38, 1.32, 0.015);
    part(arm, bevel, look, [0, 0, 0], [0.29, 0.3, 0.4]);
    part(arm, tube, shade, [side * 0.05, -0.15, 0.055], [0.17, 0.38, 0.21], side * 0.28);
    part(arm, bevel, look, [side * 0.085, -0.34, 0.15], [0.2, 0.28, 0.2], side * 0.28);
    part(arm, bevel, shade, [side * 0.09, -0.48, 0.21], [0.13, 0.18, 0.14]);
    trunk.add(arm);
    return arm;
  });
  const legs = [-1, 1].map((side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.185, 0.82, 0);
    part(leg, tube, shade, [0, -0.16, 0], [0.23, 0.41, 0.23], side * 0.08);
    part(leg, bevel, look, [0.015, -0.35, 0.05], [0.25, 0.21, 0.26]);
    part(leg, tube, shade, [0.024, -0.55, 0.03], [0.19, 0.37, 0.25]);
    part(leg, bevel, look, [0.024, -0.68, 0.105], [0.2, 0.2, 0.37]);
    hero.add(leg);
    return leg;
  });
  const weapon = new THREE.Group();
  weapon.position.set(0.07, -0.47, 0.24);
  shoulders[1].add(weapon);
  const sword = new THREE.Group();
  sword.rotation.set(Math.PI * 0.54, 0, -0.31);
  part(sword, box, shadesForHandle(), [0, 0.08, 0], [0.087, 0.32, 0.065]);
  part(sword, tube, stripes, [0, 0.25, 0], [0.23, 0.046, 0.14]);
  const blade = shape([[-0.037, 0.28], [-0.036, 1.17], [-0.012, 1.36], [0.046, 1.29], [0.055, 0.28]]);
  const bladeMaterial = steel.clone();
  bladeMaterial.side = THREE.DoubleSide;
  part(sword, blade, bladeMaterial, [0, 0, 0], [1, 1, 1]);
  part(sword, box, lightBlade(), [0.035, 0.73, 0.008], [0.018, 0.9, 0.017]);
  weapon.add(sword);

  const guns = new Map<WeaponId, THREE.Group>();
  for (const key of ['pistol', 'shotgun', 'machineGun', 'rocket'] as const) {
    const gun = new THREE.Group();
    const length = key === 'pistol' ? 0.43 : key === 'rocket' ? 1.1 : 0.86;
    const width = key === 'rocket' ? 0.18 : 0.095;
    part(gun, bevel, shade, [0, -0.04, 0.05], [0.13, 0.4, 0.19], 0.15);
    part(gun, box, look, [0, 0.08, length * 0.28], [width * 1.29, width * 1.55, length * 0.65]);
    const barrel = part(gun, tube, steel, [0, 0.088, length * 0.73], [width, length * 0.63, width]);
    barrel.rotation.x = Math.PI / 2;
    part(gun, box, glow, [0, 0.177, length * 0.18], [0.049, 0.04, 0.084]);
    gun.visible = false;
    weapon.add(gun);
    guns.set(key, gun);
  }

  return { hero, trunk, shoulders, legs, cloak, sword, guns, stains };
}

function shadesForHandle() {
  return standard(0x242c2a, 0.27, 0.6);
}

function lightBlade() {
  return new THREE.MeshBasicMaterial({ color: 0xd1e7db });
}

function buildPet() {
  const pet = new THREE.Group();
  const fur = standard(0x9c9b82, 0.02, 0.95);
  const pale = standard(0xc3b993, 0.02, 0.92);
  const dark = standard(0x47473e, 0.03, 0.94);
  const light = optics(0xc8ffe3);
  part(pet, bevel, fur, [0, 0.26, 0], [0.41, 0.33, 0.68]);
  part(pet, bevel, pale, [0, 0.4, 0.3], [0.31, 0.27, 0.34]);
  part(pet, oct, dark, [0, 0.36, 0.49], [0.18, 0.15, 0.24]);
  for (const side of [-1, 1]) {
    part(pet, oct, dark, [side * 0.105, 0.57, 0.3], [0.115, 0.24, 0.11], side * -0.26);
    part(pet, box, light, [side * 0.09, 0.43, 0.455], [0.049, 0.028, 0.016]);
    for (const end of [-1, 1]) {
      part(pet, tube, dark, [side * 0.12, 0.13, end * 0.21], [0.082, 0.25, 0.082], end * 0.14);
    }
  }
  const tail = part(pet, bevel, pale, [-0.04, 0.29, -0.48], [0.2, 0.21, 0.5], 0.17);
  const aura = part(pet, ringGeometry(0.52, 0.59), phantom, [0, 0.11, 0], [1, 1, 1]);
  pet.visible = false;
  return { pet, tail, aura };
}

type Fx = {
  active: boolean;
  type: 'spark' | 'stain' | 'ring' | 'debris';
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  life: number;
  duration: number;
  scale: number;
  rotation: number;
  color: THREE.Color;
  blood: boolean;
};

export class Actors {
  readonly effects = { blood: 1 };

  private readonly root = new THREE.Group();
  private readonly hero = buildHero();
  private readonly companion = buildPet();
  private readonly heroShadow = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24).rotateX(-Math.PI / 2), shadow);
  private readonly reticle = new THREE.Group();
  private readonly aimTip = new THREE.Mesh(ringGeometry(0.1, 0.13), optics(0xa0f4dd));
  private readonly guard = new THREE.Mesh(ringGeometry(0.69, 0.83), phantom.clone());
  private readonly enemyBatches = ENEMY_KINDS.map((kind, index) => {
    const [armor, dark, eyes] = bakeEnemy(kind);
    return [
      batch(armor, enemyBase[index], ENEMY_CAPACITY),
      batch(dark, standard(0x282625), ENEMY_CAPACITY),
      batch(eyes, whiteBasic, ENEMY_CAPACITY),
    ] as const;
  });
  private readonly shadows = batch(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), shadow, ENEMY_CAPACITY);
  private readonly telegraphs = batch(ringGeometry(0.92, 1.0), whiteBasic, ENEMY_CAPACITY);
  private readonly tellLines = batch(box, whiteBasic, ENEMY_CAPACITY);
  private readonly shots = batch(new THREE.SphereGeometry(1, 7, 4), whiteBasic, SHOT_CAPACITY);
  private readonly bolts = batch(new THREE.SphereGeometry(1, 7, 4), whiteBasic, SHOT_CAPACITY);
  private readonly loot = batch(oct, whiteBasic, 500);
  private readonly sparks = batch(hard, whiteBasic, FX_CAPACITY);
  private readonly debris = batch(bevel, standard(0x9b7b76), FX_CAPACITY);
  private readonly stains = batch(new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2), whiteBasic, FX_CAPACITY);
  private readonly rings = batch(ringGeometry(0.86, 1), phantom, FX_CAPACITY);
  private readonly objectives = batch(ringGeometry(0.87, 1.0), whiteBasic, 50);
  private readonly objectiveTicks = batch(ringGeometry(0.98, 1.035, TAU / 32), whiteBasic, 120);
  private readonly objectiveCores = batch(oct, whiteBasic, 50);
  private readonly batches: THREE.InstancedMesh[] = [
    ...this.enemyBatches.flat(), this.shadows, this.telegraphs, this.tellLines, this.shots, this.bolts,
    this.loot, this.sparks, this.debris, this.stains, this.rings, this.objectives,
    this.objectiveTicks, this.objectiveCores,
  ];
  private readonly fx: Fx[] = Array.from({ length: FX_CAPACITY }, () => ({
    active: false, type: 'spark', x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0,
    life: 0, duration: 1, scale: 1, rotation: 0, color: new THREE.Color(), blood: false,
  }));
  private readonly matrix = new THREE.Matrix4();
  private readonly modelPosition = new THREE.Vector3();
  private readonly modelScale = new THREE.Vector3();
  private readonly modelRotation = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly color = new THREE.Color();
  private readonly enemyTints = [new THREE.Color('#f5a888'), new THREE.Color('#ff7b99'), new THREE.Color('#ffb07a'), new THREE.Color('#fde38c')];
  private nextFx = 0;
  private seen: CombatSim | undefined;
  private seenTick = -1;
  private strike = 0;
  private dash = 0;
  private yaw = 0;
  private gait = 0;
  private previousX = 0;
  private previousY = 0;
  private facingRight = false;
  private bloodSpots = 0;
  private lastWeapon: WeaponId = 'katana';

  constructor(scene: THREE.Scene) {
    this.root.add(this.hero.hero, this.companion.pet, this.heroShadow, this.reticle, this.guard, ...this.batches);
    this.reticle.add(this.aimTip);
    for (let i = 0; i < 4; i++) {
      const dash = new THREE.Mesh(ringGeometry(0.15, 0.17, Math.PI * 0.14, i * Math.PI / 2), optics(0xa0f4dd));
      this.reticle.add(dash);
    }
    this.guard.position.y = 0.09;
    this.guard.visible = false;
    this.sparks.renderOrder = 2;
    this.rings.renderOrder = 1;
    this.telegraphs.renderOrder = 2;
    this.stains.renderOrder = 1;
    this.shots.renderOrder = 3;
    this.bolts.renderOrder = 3;
    this.heroShadow.position.y = 0.018;
    scene.add(this.root);
  }

  clear() {
    this.seen = undefined;
    this.seenTick = -1;
    this.strike = 0;
    this.dash = 0;
    this.bloodSpots = 0;
    for (const stain of this.hero.stains) stain.visible = false;
    for (const mesh of this.batches) mesh.count = 0;
    for (const effect of this.fx) effect.active = false;
    this.hero.hero.visible = false;
    this.companion.pet.visible = false;
    this.heroShadow.visible = false;
    this.guard.visible = false;
    this.reticle.visible = false;
  }

  dispose() {
    this.clear();
    this.root.removeFromParent();
    for (const mesh of this.batches) mesh.dispose();
  }

  private draw(mesh: THREE.InstancedMesh, x: number, y: number, z: number, sx: number, sy: number, sz: number, angle: number, color?: THREE.Color) {
    if (mesh.count === mesh.instanceMatrix.count) return;
    this.modelPosition.set(x, z, y);
    this.modelScale.set(sx, sy, sz);
    this.modelRotation.setFromAxisAngle(this.up, angle);
    this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale);
    mesh.setMatrixAt(mesh.count, this.matrix);
    if (color) mesh.setColorAt(mesh.count, color);
    mesh.count++;
  }

  private poolFx(
    type: Fx['type'], x: number, y: number, z: number,
    dx: number, dy: number, dz: number, duration: number, size: number,
    color: THREE.Color, blood = false,
  ) {
    const effect = this.fx[this.nextFx];
    this.nextFx = (this.nextFx + 1) % this.fx.length;
    effect.active = true;
    effect.type = type;
    effect.x = x;
    effect.y = y;
    effect.z = z;
    effect.dx = dx;
    effect.dy = dy;
    effect.dz = dz;
    effect.scale = size;
    effect.life = duration;
    effect.duration = duration;
    effect.color.copy(color);
    effect.rotation = Math.random() * TAU;
    effect.blood = blood;
  }

  private burst(event: CombatEvent, count: number, color: THREE.Color, force: number, blood = false) {
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * TAU;
      const speed = force * (0.32 + Math.random() * 0.68);
      this.poolFx(
        'spark', event.x, event.y, Math.max(event.z, 0.66),
        event.dx * force * 0.32 + Math.cos(angle) * speed,
        event.dy * force * 0.32 + Math.sin(angle) * speed,
        speed * (0.33 + Math.random() * 0.78),
        blood ? 0.39 + Math.random() * 0.62 : 0.15 + Math.random() * 0.24,
        blood ? 0.045 + Math.random() * 0.16 : 0.027 + Math.random() * 0.073,
        color, blood,
      );
    }
  }

  consume(sim: CombatSim) {
    if (this.seen === sim && this.seenTick === sim.tick) return;
    this.seen = sim;
    this.seenTick = sim.tick;
    for (const event of sim.events) {
      switch (event.type) {
        case 'attack': {
          if (event.weapon === 'enemy') break;
          this.strike = 1;
          this.facingRight = !this.facingRight;
          const tint = elementTint[event.element] ?? GOLD;
          if (event.weapon !== 'katana') {
            this.burst(event, 4, tint, 4);
          } else {
            this.poolFx('ring', event.x + event.dx * 0.46, event.y + event.dy * 0.46, 0.46, 0, 0, 0, 0.19, 1.1, WHITE);
          }
          break;
        }
        case 'hit':
        case 'kill': {
          const splatter = event.enemyKind === 'grunt' || event.enemyKind === 'shooter';
          this.burst(event, event.type === 'kill' ? 9 : 4, event.element === 'physical' ? GOLD : elementTint[event.element] ?? GOLD, 5);
          if (splatter && this.effects.blood > 0) {
            this.burst(event, Math.ceil((event.type === 'kill' ? 19 : 6) * this.effects.blood), FLESH, 4, true);
            if (event.type === 'kill') {
              this.poolFx('stain', event.x, event.y, 0.031, 0, 0, 0, 11, 0.38, FLESH, true);
              if (event.weapon === 'katana' || event.weapon === 'shotgun' || event.weapon === 'rocket') {
                const tint = event.zone === 'head' ? BONE : TERRACOTTA;
                this.poolFx('debris', event.x, event.y, 0.82, event.dx * 4.5, event.dy * 4.5, 3.2, 5, 0.26, tint, true);
              }
              if (Math.hypot(event.x - sim.player.x, event.y - sim.player.y) < 1.9) {
                this.bloodSpots = Math.min(this.hero.stains.length, this.bloodSpots + 1);
              }
            }
          }
          break;
        }
        case 'parry':
        case 'special':
        case 'explosion':
        case 'objective': {
          const tint = event.type === 'explosion' ? RED : event.type === 'parry' ? BLUE : GOLD;
          this.burst(event, event.type === 'explosion' ? 23 : 12, tint, 7);
          this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.42, event.type === 'explosion' ? 4.6 : 2.8, tint);
          break;
        }
        case 'dash': {
          this.dash = 1;
          this.burst(event, 11, BLUE, 2.2);
          break;
        }
        case 'hurt':
          this.burst(event, 9, RED, 4);
          break;
      }
    }
  }

  idle(x: number, y: number, seconds: number) {
    this.hero.hero.visible = true;
    this.companion.pet.visible = false;
    this.heroShadow.visible = true;
    this.reticle.visible = false;
    this.guard.visible = false;
    this.hero.hero.position.set(x, 0, y);
    this.hero.hero.rotation.y = Math.PI * 0.15;
    this.heroShadow.position.set(x, 0.018, y);
    this.hero.trunk.rotation.set(0.02, 0, 0.04 + Math.sin(seconds * 1.8) * 0.025);
    this.hero.cloak.rotation.x = 0.27 + Math.sin(seconds * 2.6) * 0.09;
    this.hero.shoulders[1].rotation.set(-0.2, 0, 0.17);
    this.setWeapon('katana');
  }

  private setWeapon(weapon: WeaponId) {
    if (weapon === this.lastWeapon) return;
    this.lastWeapon = weapon;
    this.hero.sword.visible = weapon === 'katana';
    for (const [id, model] of this.hero.guns) model.visible = id === weapon;
  }

  private animateHero(sim: CombatSim, dt: number) {
    const player = sim.player;
    const movement = Math.min(1, Math.hypot(player.x - this.previousX, player.y - this.previousY) / (Math.max(0.012, dt) * 4));
    this.previousX = player.x;
    this.previousY = player.y;
    this.strike = Math.max(0, this.strike - dt * (player.weapon === 'katana' ? 3.8 : 9));
    this.dash = Math.max(0, this.dash - dt * 5);
    this.gait += dt * (2 + 11 * movement);
    const targetAngle = Math.atan2(player.aimX, player.aimY);
    const shortest = Math.atan2(Math.sin(targetAngle - this.yaw), Math.cos(targetAngle - this.yaw));
    this.yaw += shortest * Math.min(1, dt * 25);
    this.hero.hero.visible = true;
    this.heroShadow.visible = true;
    this.hero.hero.position.set(player.x, player.z, player.y);
    this.hero.hero.rotation.y = this.yaw;
    this.heroShadow.position.set(player.x, 0.018, player.y);
    this.hero.trunk.position.y = Math.sin(this.gait * 2) * movement * 0.041;
    this.hero.trunk.rotation.set(0.07 + movement * 0.1 + this.dash * 0.22, this.strike * (this.facingRight ? 0.33 : -0.33), Math.sin(this.gait) * 0.04);
    this.hero.cloak.rotation.x = 0.29 + Math.sin(this.gait) * 0.1 + movement * 0.46 + this.dash * 0.3;
    this.hero.legs[0].rotation.x = Math.sin(this.gait) * 0.47 * movement - this.dash * 0.32;
    this.hero.legs[1].rotation.x = -Math.sin(this.gait) * 0.47 * movement + this.dash * 0.38;
    this.hero.shoulders[0].rotation.x = player.blocking ? -1.32 : Math.sin(this.gait) * 0.34 * movement;
    this.hero.shoulders[1].rotation.x = player.weapon === 'katana'
      ? -0.38 - this.strike * 1.15
      : -1.25 + 0.28 * this.strike;
    this.hero.shoulders[1].rotation.z = player.weapon === 'katana'
      ? 0.31 + this.strike * (this.facingRight ? 1.17 : -0.55)
      : 0.08;
    this.setWeapon(player.weapon);
    this.aimTip.visible = player.weapon !== 'katana';
    this.reticle.visible = true;
    const reach = player.weapon === 'katana' ? 1.48 : 2.4;
    this.reticle.position.set(player.x + player.aimX * reach, 0.085, player.y + player.aimY * reach);
    this.reticle.rotation.y = this.yaw;
    this.guard.visible = player.blocking;
    this.guard.position.set(player.x, 0.093, player.y);
    for (let index = 0; index < this.hero.stains.length; index++) {
      this.hero.stains[index].visible = this.effects.blood > 0 && index < this.bloodSpots;
    }
  }

  sync(sim: CombatSim, dt: number) {
    this.consume(sim);
    this.animateHero(sim, dt);
    for (const mesh of this.batches) mesh.count = 0;

    for (const enemy of sim.enemies) {
      if (!enemy.active) continue;
      const kind = ENEMY_KINDS.indexOf(enemy.kind);
      const pieces = this.enemyBatches[Math.max(0, kind)];
      const size = Math.max(0.67, enemy.radius * (kind === 3 ? 1.78 : 1.91));
      const wobble = Math.sin(sim.elapsed * 11 + enemy.id * 2.399);
      const height = enemy.z + Math.abs(wobble) * 0.037;
      const heading = Math.atan2(sim.player.x - enemy.x, sim.player.y - enemy.y);
      this.color.copy(kind > 1 ? BONE : TERRACOTTA);
      if (enemy.statusTime > 0) this.color.lerp(elementTint[enemy.statusElement], 0.31);
      if (enemy.flash > 0) this.color.lerp(WHITE, 0.64);
      this.draw(pieces[0], enemy.x, enemy.y, height, size, size * (1 + wobble * 0.025), size, heading, this.color);
      this.draw(pieces[1], enemy.x, enemy.y, height, size, size, size, heading);
      this.draw(pieces[2], enemy.x, enemy.y, height, size, size, size, heading, this.enemyTints[Math.max(0, kind)]);
      this.draw(this.shadows, enemy.x, enemy.y, 0.016, size * 0.64, 1, size * 0.57, heading);
      if (enemy.telegraph > 0) {
        const radius = Math.max(0.8, enemy.radius * 1.6) * (1 + 0.08 * Math.sin(sim.elapsed * 25));
        this.draw(this.telegraphs, enemy.x, enemy.y, 0.055, radius, 1, radius, 0, RED);
        const range = kind === 1 ? 3.2 : kind === 3 ? 5.2 : 1.5;
        const lead = radius + range * 0.5;
        this.color.copy(RED).multiplyScalar(0.47 + 0.44 * Math.min(1, enemy.telegraph * 3));
        this.draw(this.tellLines, enemy.x + Math.sin(heading) * lead, enemy.y + Math.cos(heading) * lead, 0.058, 0.036, 0.012, range, heading, this.color);
      }
    }

    for (const projectile of sim.projectiles) {
      if (!projectile.active) continue;
      const angle = Math.atan2(projectile.vx, projectile.vy);
      const color = projectile.friendly ? elementTint[projectile.element] ?? GOLD : elementTint.enemy;
      const size = projectile.friendly ? Math.max(0.052, projectile.radius) : Math.max(0.105, projectile.radius * 1.2);
      const stretch = projectile.friendly ? (projectile.weapon === 'rocket' ? 0.34 : 0.24) : size * 1.52;
      this.draw(this.shots, projectile.x, projectile.y, projectile.z + 0.115, size, size * 0.8, stretch, angle, color);
      this.color.copy(color).multiplyScalar(0.57);
      if (projectile.friendly) {
        const length = Math.hypot(projectile.vx, projectile.vy) || 1;
        const trailingX = projectile.x - projectile.vx / length * 0.32;
        const trailingY = projectile.y - projectile.vy / length * 0.32;
        this.draw(this.bolts, trailingX, trailingY, projectile.z + 0.115, size * 0.45, size * 0.45, stretch * 1.7, angle, this.color);
      }
    }

    for (const item of sim.pickups) {
      if (!item.active) continue;
      const tint = item.kind === 'xp' ? BLUE : item.kind === 'health' ? RED : GOLD;
      const size = item.kind === 'xp' ? 0.16 : 0.25;
      const bob = 0.25 + Math.sin(sim.elapsed * 4 + item.id) * 0.065;
      this.draw(this.loot, item.x, item.y, bob, size, size * 1.4, size, item.id + sim.elapsed, tint);
    }

    for (const goal of sim.objectives) {
      const tint = goal.complete ? BLUE : GOLD;
      const radius = goal.kind === 'rune' ? 1.75 : goal.kind === 'ore' ? 0.93 : 1.4;
      this.color.copy(tint).multiplyScalar(goal.complete ? 0.72 : 0.36);
      this.draw(this.objectives, goal.x, goal.y, 0.06, radius, 1, radius, sim.elapsed * 0.2, this.color);
      this.draw(this.objectiveCores, goal.x, goal.y, 0.57 + Math.sin(sim.elapsed * 2.5) * 0.15, 0.24, 0.68, 0.24, sim.elapsed, tint);
      const progress = goal.complete ? 24 : Math.ceil(Math.min(1, goal.progress / goal.target) * 24);
      for (let index = 0; index < progress; index++) {
        this.draw(this.objectiveTicks, goal.x, goal.y, 0.067, radius, 1, radius, -index * TAU / 24, tint);
      }
    }

    const pet = sim.pet;
    this.companion.pet.visible = Boolean(pet);
    if (pet) {
      this.companion.pet.position.set(pet.x, pet.z + Math.abs(Math.sin(sim.elapsed * 16)) * 0.035, pet.y);
      this.companion.pet.rotation.y = Math.atan2(sim.player.x - pet.x, sim.player.y - pet.y);
      this.companion.tail.rotation.y = Math.sin(sim.elapsed * 8) * 0.43;
      this.companion.aura.visible = pet.flash > 0;
    }

    this.stepFx(dt);
    for (const mesh of this.batches) {
      if (mesh.count === 0) continue;
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceColor.addUpdateRange(0, mesh.count * 3);
        mesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private stepFx(dt: number) {
    for (const effect of this.fx) {
      if (!effect.active) continue;
      effect.life -= dt;
      if (effect.life <= 0) {
        effect.active = false;
        continue;
      }
      const lifetime = effect.life / effect.duration;
      switch (effect.type) {
        case 'debris': {
          if (this.effects.blood === 0) break;
          if (effect.z > 0.11 || effect.dz > 0) {
            effect.x += effect.dx * dt;
            effect.y += effect.dy * dt;
            effect.z = Math.max(0.11, effect.z + effect.dz * dt);
            effect.dz -= 9 * dt;
            effect.rotation += dt * 13;
          }
          const size = effect.scale * Math.min(1, lifetime * 6);
          this.draw(this.debris, effect.x, effect.y, effect.z, size, size * 0.78, size * 1.18, effect.rotation, effect.color);
          break;
        }
        case 'spark': {
          effect.x += effect.dx * dt;
          effect.y += effect.dy * dt;
          effect.z += effect.dz * dt;
          effect.dz -= 9 * dt;
          if (effect.z <= 0.035 && effect.dz < 0) {
            if (effect.blood) {
              effect.type = 'stain';
              effect.duration = 7 + Math.random() * 5;
              effect.life = effect.duration;
              effect.z = 0.027;
            } else {
              effect.active = false;
            }
            break;
          }
          const size = effect.scale * (0.3 + lifetime * 0.7);
          this.draw(this.sparks, effect.x, effect.y, effect.z, size, size * 0.78, size * 1.5, effect.rotation, effect.color);
          break;
        }
        case 'stain': {
          if (effect.blood && this.effects.blood === 0) break;
          const size = effect.scale * Math.min(1, lifetime * 3);
          this.color.copy(effect.color).multiplyScalar(0.28 + lifetime * 0.21);
          this.draw(this.stains, effect.x, effect.y, effect.z, size * 1.35, 1, size * 0.68, effect.rotation, this.color);
          break;
        }
        case 'ring': {
          const size = effect.scale * (1 - lifetime * 0.76);
          this.color.copy(effect.color).multiplyScalar(lifetime);
          this.draw(this.rings, effect.x, effect.y, effect.z, size, 1, size, effect.rotation, this.color);
          break;
        }
      }
    }
  }
}
