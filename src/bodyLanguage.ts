import type { ContactMotion } from './contactMotion.ts'
import type { Breed } from './bestiary.ts'
import { spin, swing, type Pose, type Skeleton } from './motion.ts'

// Angles in radians. A gesture rotates only the named joint chain in the
// captured pose. Positive sagittal angles lift the muzzle or bend the elbow.
type Joint = 'neck' | 'look' | 'chest' | 'roll' | 'guard' | 'reach' | 'catch' | 'brace' | 'wrist' | 'knee' | 'fold'
type Gesture = readonly [Joint, number, Joint, number, Joint, number]
interface Response { hit: Gesture; fall: Gesture; delay: number }
const response = (delay: number, hit: Gesture, fall: Gesture): Response => ({delay, hit, fall})

// Each line describes the first impulse, the counter-movement and what
// follows through last. Pairing changes on a fall, when a knee can give way.
const responses: Record<Breed, Response> = {
  lizard: response(.12,['look',.49,'guard',.37,'fold',-.27],['wrist',-.61,'roll',-.48,'knee',-.64]),
  draconian: response(.33,['chest',-.16,'neck',.39,'brace',.42],['knee',-.52,'neck',-.43,'catch',.83]),
  ashmaw: response(.25,['neck',.26,'catch',.38,'chest',-.19],['guard',.67,'fold',-.63,'neck',-.43]),
  vampire: response(.13,['look',.4,'brace',.56,'wrist',-.44],['reach',.48,'neck',.37,'fold',-.72]),
  goatman: response(.32,['roll',-.18,'neck',.33,'guard',.48],['neck',-.52,'knee',-.7,'reach',-.57]),
  devil: response(.23,['chest',.23,'neck',-.32,'catch',.53],['catch',.65,'roll',-.37,'brace',-.63]),
  ashguard: response(.28,['brace',.61,'roll',-.15,'look',-.23],['wrist',.42,'fold',-.59,'chest',.31]),
  rimejaw: response(.17,['neck',-.28,'look',.35,'reach',-.32],['knee',-.6,'guard',.48,'neck',.52]),
  frostseer: response(.29,['wrist',-.46,'guard',.36,'neck',.26],['brace',.62,'look',.44,'reach',-.64]),
  veil: response(.17,['guard',.43,'look',-.37,'roll',-.29],['roll',.51,'catch',.61,'knee',-.55]),
  cantor: response(.22,['catch',.44,'wrist',.5,'chest',.15],['neck',.39,'brace',.72,'fold',-.48]),
  hollow: response(.31,['look',-.29,'chest',-.17,'catch',.33],['fold',-.6,'knee',-.58,'wrist',-.53]),
  skeleton: response(.34,['neck',.45,'wrist',-.46,'roll',.18],['look',.53,'wrist',.57,'guard',-.6]),
  dogman: response(.13,['neck',.31,'reach',-.46,'catch',.39],['roll',-.47,'brace',.55,'knee',-.73]),
  rake: response(.12,['reach',.49,'chest',-.23,'look',.21],['wrist',-.56,'neck',-.4,'catch',.7]),
  mantid: response(.12,['catch',.65,'brace',.53,'look',-.38],['guard',-.51,'reach',-.54,'neck',-.61]),
  grey: response(.33,['look',.29,'neck',.31,'wrist',.41],['chest',-.35,'neck',.54,'brace',-.47]),
  mothman: response(.15,['guard',.55,'reach',-.38,'neck',-.29],['reach',.71,'roll',-.48,'guard',-.68]),
  werewolf: response(.21,['roll',.35,'catch',.51,'neck',-.3],['neck',.47,'chest',-.45,'guard',.59]),
  wendigo: response(.34,['chest',-.24,'look',.36,'neck',.33],['knee',-.6,'neck',-.55,'look',.51]),
  king: response(.27,['brace',.34,'chest',.11,'neck',-.19],['knee',-.7,'chest',.25,'guard',-.54]),
  troll: response(.35,['chest',.14,'roll',-.14,'guard',-.27],['roll',.33,'knee',-.72,'brace',.54]),
  jotun: response(.38,['neck',-.14,'roll',.19,'brace',.27],['chest',.3,'fold',-.56,'neck',-.38]),
  reptile: response(.16,['look',-.46,'reach',.33,'neck',.18],['catch',.55,'look',-.49,'roll',.4]),
  acolyte: response(.20,['brace',.5,'catch',.37,'neck',-.24],['fold',-.65,'brace',.62,'neck',-.45]),
  hexer: response(.31,['wrist',.45,'neck',.26,'reach',.38],['look',-.53,'catch',.56,'fold',-.52]),
  goblin: response(.11,['roll',.29,'guard',-.44,'wrist',-.5],['reach',.69,'knee',-.6,'look',.47]),
  quiet: response(.36,['wrist',-.29,'look',.22,'catch',.21],['neck',-.38,'wrist',-.37,'knee',-.54]),
  draugr: response(.27,['guard',-.38,'chest',.18,'look',-.23],['wrist',.5,'roll',.38,'fold',-.68]),
  visitor: response(.18,['look',.42,'guard',-.32,'chest',.2],['chest',-.28,'wrist',.45,'look',.62]),
  bockfot: response(.23,['neck',.36,'brace',.34,'roll',-.16],['fold',-.62,'look',-.52,'chest',.32]),
  bones: response(.32,['catch',-.33,'neck',.42,'wrist',.47],['guard',.54,'neck',.59,'roll',.38]),
}

function turn(p: Pose, joint: Joint, side: number, a: number) {
  const arm = side > 0 ? 12 : 7
  const free = 19 - arm
  switch(joint) {
    case 'neck': return swing(p,4,5,0,0,1,a)
    case 'look': return swing(p,4,5,0,1,0,a*side)
    case 'chest': return swing(p,2,15,0,0,1,a)
    case 'roll': return swing(p,2,15,1,0,0,a*side)
    case 'guard': return swing(p,arm,arm+3,1,0,0,-a*side)
    case 'reach': return swing(p,free,free+3,1,0,0,a*side)
    case 'catch': return swing(p,arm+1,arm+3,0,0,1,a)
    case 'brace': return swing(p,free+1,free+3,0,0,1,a)
    case 'wrist': return swing(p,arm+2,arm+3,0,1,0,a*side)
    case 'fold':
    case 'knee': {
      const knee = (joint === 'knee') === (side > 0) ? 21 : 17
      swing(p,knee-1,knee+2,0,0,1,-a*.44)
      swing(p,knee,knee+2,0,0,1,a)
    }
  }
}

export function bodyReaction(
  pose: Pose, breed: Breed, fall: boolean, t: number, side: number, strength: number,
  contact?: ContactMotion, rig?: Skeleton, limbs?: Float32Array,
) {
  if (breed === 'hollow' && contact && rig && limbs && contact.reflex === 'plain' && contact.transfer > 0) {
    hollowCatch(pose, fall, t, strength, contact, rig, limbs)
    return
  }
  const response = responses[breed]
  const g = fall ? response.fall : response.hit
  for (let i=0; i<3; i++) {
    const start = response.delay*i*.72
    if (t <= start) continue
    const u = Math.min(1,(t-start)/(1-start))
    const weight = fall ? u*u*(3-2*u) : 6.75*u*(1-u)*(1-u)
    turn(pose,g[2*i] as Joint,side,(g[2*i+1] as number)*weight*strength)
  }
}

// Minimum clearances in body heights. The source walk was captured on a
// different pelvis. On some slender bodies (notably Loom) the feet actually
// passed through one another. Correct only the missing width, never shorten
// the stride, and preserve the original pitch and roll of the soles.
const stance: Partial<Record<Breed, number>> = {
  bones: .16, rake: .145, skeleton: .16, visitor: .107, troll: .244,
  goblin: .174, hollow: .131, hexer: .144, quiet: .106, draugr: .18,
  lizard: .134, draconian: .217,
  dogman: .138, werewolf: .196, wendigo: .175, mantid: .137, grey: .106, veil: .125,
  rimejaw: .206, ashguard: .15, vampire: .105, goatman: .18, devil: .21,
  frostseer: .12, king: .22, reptile: .145, jotun: .2, bockfot: .16,
}
const legVectors = new Float32Array(18)

function readLegs(p: Pose, rig: Skeleton) {
  const rest = rig.rest, v = legVectors
  // Only six bone directions. No joint palettes, temporary objects or a
  // second skeleton solve. Left hip, thigh, shin, then their right peers.
  for (let side=0;side<2;side++) {
    for (let limb=0;limb<3;limb++) {
      const joint = 16 + 4*side + limb
      const parent = limb === 0 ? 0 : joint-1
      const a = 3*joint, b = 3*parent
      spin(p.q,parent*4,rest[a]-rest[b],rest[a+1]-rest[b+1],rest[a+2]-rest[b+2],v,9*side+limb*3)
    }
  }
  return v
}

function smooth(value: number) {
  const x = Math.max(0, Math.min(1, value))
  return x*x*(3-2*x)
}

// The Possessed lurches forward, then checks the blow with the loaded foot.
// Keep the original Meshy step: compensate only for motion added here,
// using the lower ankle as the pivot and sharing the load at double support.
function hollowCatch(
  p: Pose, fall: boolean, t: number, weight: number, c: ContactMotion, rig: Skeleton, limbs: Float32Array,
) {
  if (t <= 0 || (!fall && t >= 1) || weight <= 0) return
  const side = c.side
  const shot = c.load === 'scatter'
  const blade = c.load === 'edge'
  const force = weight * Math.min(1.34, c.transfer) * (.8 + .2 * c.trace.drive)
  const delay = c.lag * .65 + (c.zone === 'leg' ? 0 : c.load === 'shaft' ? .19 : shot ? .035 : .09)
  const snap = 6.75 * t * (1-t) * (1-t) * force
  const catchStep = smooth((t-delay)/.39) * force * (fall ? 1 : 1-smooth((t-.58)/.42))
  // The head momentarily resists the displaced chest. On a head hit it
  // leads instead. A slash carries the far shoulder through the cut.
  const recoil = (shot ? .27 : .17) * snap * (c.zone === 'head' ? -1 : 1)
  swing(p,4,5,0,0,1,c.along * recoil - (fall ? .21 : .08) * catchStep)
  swing(p,4,5,1,0,0,-c.across * recoil)
  swing(p,2,15,0,1,0,(side*c.along-c.across) * (blade ? .26 : .13) * catchStep)
  const free = side > 0 ? 7 : 12
  if (limbs[side > 0 ? 2 : 3] > .37) {
    // Brace with the free arm, then let its wrist go slack on a fall.
    swing(p,free,free+3,1,0,0,side * (shot ? .43 : .26) * catchStep)
    swing(p,free+1,free+3,0,0,1,(fall ? .34*snap - .18*catchStep : .45*catchStep))
    if (fall) swing(p,free+2,free+3,0,0,1,-.38 * smooth((t-.54)/.46) * force)
  }
  if (!catchStep || limbs[4] < .75 || limbs[5] < .75) return
  const v = readLegs(p,rig)
  const left = v[1]+v[4]+v[7], right = v[10]+v[13]+v[16]
  // Keep the authored crawl or an already fallen body.
  const upright = smooth((-Math.min(left,right)-.17)/.21)
  if (!upright) return
  const onRight = smooth(.5 + (left-right)*12)
  const sink = upright * catchStep * (fall ? .36 : shot ? .3 : c.zone === 'leg' ? .25 : .16)
  const x = (v[3]+v[6])*(1-onRight) + (v[12]+v[15])*onRight
  const z = (v[5]+v[8])*(1-onRight) + (v[14]+v[17])*onRight
  for (let i=0; i<2; i++) {
    const thigh = 16 + 4*i
    const struck = (i === 1) === (side > 0)
    const fold = sink * (struck ? 1 : .65 + .2*t)
    // Keep soles level. Shift the hips along the force, never along
    // whichever mirrored take happened to be chosen for the collapse.
    swing(p,thigh,thigh,0,0,1,fold - .34*c.along*sink)
    swing(p,thigh+1,thigh+1,0,0,1,-fold - .34*c.along*sink)
    swing(p,thigh,thigh+1,1,0,0,.34*c.across*sink)
  }
  readLegs(p,rig)
  p.x += x - ((v[3]+v[6])*(1-onRight) + (v[12]+v[15])*onRight)
  p.z += z - ((v[5]+v[8])*(1-onRight) + (v[14]+v[17])*onRight)
}

function support(p: Pose, rig: Skeleton, width: number, strength: number) {
  const v = readLegs(p,rig)
  const left = -v[4]-v[7], right = -v[13]-v[16]
  const gap = v[11]+v[14]+v[17]-v[2]-v[5]-v[8]
  // Equal and opposite abduction, softened near the limit. In prone
  // captures neither shin points down; do not fight the crawl.
  const drop = left + right
  if (gap < width && drop > .22) {
    const open = Math.min(.32, (width-gap)/drop)*Math.min(1,(drop-.22)*4)*strength
    swing(p,16,17,1,0,0,open)
    swing(p,20,21,1,0,0,-open)
  }
  // Positive while the right foot is carrying the weight. This follows
  // the actual mirrored pose instead of assuming which foot leads.
  const load = (v[1]-left - v[10]+right) * 17
  return load / Math.sqrt(1 + load*load)
}

export function approach(
  p: Pose, breed: Breed, rig: Skeleton, walk: number, strike: number, strength: number,
) {
  const width = stance[breed]
  if (!width || strength <= 0) return
  const load = support(p,rig,width,strength)
  const ready = (1-strike)*strength
  if (ready <= 0) return
  const shift = load*walk*ready
  const idle = (1-walk)*ready
  // Counter-rotate the neck against the loaded shoulder so the gaze is
  // steady even on the heavy walkers. Never move a planted foot forward.
  swing(p,1,15,1,0,0,width*.37*shift)
  swing(p,4,5,1,0,0,-width*.4*shift)
  switch (breed) {
    case 'dogman':
      // Nose over bent forelegs. Counter the rising shoulder with the
      // opposite paw to keep the muzzle level while stalking.
      swing(p,1,15,0,0,1,-.09*idle)
      swing(p,4,5,0,0,1,.13*idle+.07*load*shift)
      swing(p,3,15,0,1,0,.13*shift)
      swing(p,4,5,0,1,0,-.17*shift)
      break
    case 'werewolf':
      // A wider, upright guard. The trailing fist opens as weight
      // moves onto the opposite leg.
      swing(p,2,15,1,0,0,-.17*shift)
      swing(p,4,5,1,0,0,.13*shift)
      break
    case 'wendigo':
      // Low heavy crown, long arms swinging below the antlers.
      swing(p,2,15,0,1,0,.21*shift)
      swing(p,4,5,0,1,0,-.25*shift)
      swing(p,4,5,0,0,1,-.12*idle+.1*load*shift)
      break
    case 'mantid':
      // Sickle tips remain parted at rest and trail the body in turns.
      swing(p,4,5,1,0,0,.19*idle-.17*shift)
      break
    case 'grey':
      // Keep the head still against the lateral sway. Long wrists
      // float outside the knees, hands folded inwards.
      swing(p,4,5,0,1,0,-.11*idle-.14*shift)
      break
    case 'veil':
      // Lead with the empty shoulder; the weapon stays outside the robe.
      swing(p,2,15,0,1,0,-.24*ready+.08*shift)
      swing(p,4,5,0,1,0,.21*ready-.09*shift)
      break
    case 'bones':
      // Trail the hook outside the shins, leading with a hollow shoulder.
      swing(p,3,15,0,1,0,-.19*ready+.13*shift)
      break
    case 'skeleton':
      swing(p,2,15,0,1,0,.13*ready-.08*shift)
      break
    case 'rake':
      // Eyes remain fixed on the target as the hips compress.
      swing(p,4,5,0,0,1,.17*ready-.07*shift)
      break
    case 'visitor':
      swing(p,4,5,1,0,0,.15*idle-.14*shift)
      swing(p,4,5,0,1,0,-.22*shift)
      break
    case 'troll':
      // Heavy club lags the shoulder. Keep both elbows clear of the belly.
      swing(p,3,15,1,0,0,-.08*ready+.08*shift)
      break
    case 'goblin':
      swing(p,1,15,0,0,1,-.09*ready)
      swing(p,4,5,0,0,1,.12*ready+.09*load*shift)
      break
    case 'hollow':
      swing(p,4,5,1,0,0,.26*idle-.14*shift)
      break
    case 'hexer':
      swing(p,4,5,0,0,1,-.19*idle)
      break
    case 'quiet':
      swing(p,2,15,0,1,0,.16*idle)
      swing(p,4,5,0,1,0,-.16*idle+.06*shift)
      swing(p,8,10,0,0,1,.45*idle)
      swing(p,13,15,0,0,1,.32*idle)
      break
    case 'draugr':
      swing(p,1,15,0,1,0,-.2*shift)
      swing(p,4,5,0,1,0,.19*shift)
      break
    case 'lizard':
      // Keep the knife hand clear of the bent knee, free palm leading.
      swing(p,2,15,0,1,0,-.17*ready+.16*shift)
      swing(p,4,5,0,1,0,.17*ready-.2*shift)
      break
    case 'draconian':
      // The wings travel with the ribs. Let the claws pendulum below.
      swing(p,2,15,0,1,0,-.18*shift)
      swing(p,4,5,0,1,0,.22*shift)
      swing(p,4,5,0,0,1,-.12*idle+.06*load*shift)
      break
    case 'vampire':
      // Tilt away from the raised sword shoulder.
      swing(p,4,5,1,0,0,-.17*ready)
      break
    case 'goatman':
      // Under the weight of the horns the muzzle dips between steps.
      swing(p,2,15,0,0,1,-.12*idle)
      swing(p,4,5,0,0,1,-.19*ready+.11*load*shift)
      swing(p,3,15,0,1,0,-.14*shift)
      break
    case 'ashguard':
      // Let the guard lead with the shoulder above the sword.
      swing(p,3,15,0,1,0,-.13*ready)
      break
    case 'devil':
      swing(p,2,15,0,0,1,-.12*ready)
      swing(p,4,5,0,1,0,-.21*shift)
      break
    case 'rimejaw': {
      // The crawl capture lies almost flat. Lift the neck and rib cage
      // while reaching down through the elbows. Fade this out naturally
      // when the spine rises for a sprint; do not tilt a running predator.
      const prone = Math.min(1,(p.q[4]**2+p.q[6]**2)*1.9)
      const lift = prone*walk*ready
      swing(p,1,15,0,0,1,.63*lift-.34*idle)
      swing(p,4,5,0,0,1,.27*idle)
      swing(p,7,10,0,0,1,-.79*lift+.41*idle)
      swing(p,12,15,0,0,1,-.79*lift+.26*idle)
      swing(p,7,10,1,0,0,.47*idle)
      swing(p,12,15,1,0,0,-.48*idle)
      swing(p,8,10,0,0,1,.91*idle)
      swing(p,13,15,0,0,1,.76*idle)
      swing(p,9,10,0,0,1,-.48*idle)
      swing(p,14,15,0,0,1,-.44*idle)
      // Fold at the haunches, with one paw a half-step ahead. Restore
      // the original ankle angle by rotating only thigh and shin.
      swing(p,16,16,0,0,1,.46*idle)
      swing(p,17,17,0,0,1,-.26*idle)
      swing(p,20,20,0,0,1,.23*idle)
      swing(p,21,21,0,0,1,-.42*idle)
      swing(p,3,15,0,1,0,.13*shift)
      break
    }
    case 'frostseer':
      // The chronometer leads the body into the glide.
      swing(p,2,15,0,1,0,.13*ready-.05*shift)
      swing(p,4,5,0,1,0,-.12*ready)
      break
    case 'king':
      swing(p,2,15,0,1,0,.17*shift)
      swing(p,4,5,0,1,0,-.22*shift)
      break
    case 'reptile':
      swing(p,2,15,0,1,0,-.24*shift)
      swing(p,4,5,0,1,0,.32*shift)
      swing(p,2,15,0,0,1,-.22*idle)
      break
    case 'jotun':
      // Turn the shoulder girdle with the weight of the axe.
      swing(p,3,15,0,1,0,-.17*ready+.16*shift)
      swing(p,4,5,0,1,0,.18*ready-.2*shift)
      swing(p,2,15,0,0,1,-.11*load*shift)
      break
    case 'bockfot':
      swing(p,2,15,0,1,0,.18*ready-.13*shift)
      swing(p,4,5,0,1,0,-.17*ready+.19*shift)
      swing(p,4,5,1,0,0,.16*ready)
      break
  }
}
