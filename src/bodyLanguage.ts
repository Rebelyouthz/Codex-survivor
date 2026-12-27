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
  veil: response(.14,['guard',.49,'look',-.32,'roll',-.2],['roll',.47,'catch',.65,'knee',-.42]),
  cantor: response(.22,['catch',.44,'wrist',.5,'chest',.15],['neck',.39,'brace',.72,'fold',-.48]),
  hollow: response(.31,['look',-.29,'chest',-.17,'catch',.33],['fold',-.6,'knee',-.58,'wrist',-.53]),
  skeleton: response(.34,['neck',.45,'wrist',-.46,'roll',.18],['look',.53,'wrist',.57,'guard',-.6]),
  dogman: response(.16,['neck',.25,'reach',-.42,'catch',.3],['roll',-.47,'brace',.45,'knee',-.68]),
  rake: response(.12,['reach',.49,'chest',-.23,'look',.21],['wrist',-.56,'neck',-.4,'catch',.7]),
  mantid: response(.20,['catch',.58,'brace',.49,'look',-.38],['guard',-.56,'reach',-.58,'neck',-.55]),
  grey: response(.33,['look',.29,'neck',.33,'wrist',.27],['chest',-.31,'neck',.5,'brace',-.35]),
  mothman: response(.15,['guard',.55,'reach',-.38,'neck',-.29],['reach',.71,'roll',-.48,'guard',-.68]),
  werewolf: response(.19,['roll',.23,'catch',.48,'neck',-.34],['neck',.51,'chest',-.39,'catch',.55]),
  wendigo: response(.31,['chest',-.2,'look',.41,'neck',.29],['knee',-.54,'neck',-.49,'look',.57]),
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

export function bodyReaction(pose: Pose, breed: Breed, fall: boolean, t: number, side: number, strength: number) {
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
  rimejaw: .206, ashguard: .15, vampire: .105, goatman: .18, devil: .21,
  frostseer: .12, king: .22, reptile: .145, jotun: .2, bockfot: .16,
}
const legVectors = new Float32Array(18)

function support(p: Pose, rig: Skeleton, width: number, strength: number) {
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
    case 'bones':
      // Trail the hook outside the shins, leading with a hollow shoulder.
      swing(p,3,15,0,1,0,-.19*ready+.13*shift)
      swing(p,7,10,0,0,1,.42*idle)
      swing(p,12,15,1,0,0,-.31*ready+.09*shift)
      swing(p,13,15,0,0,1,.34*ready)
      break
    case 'skeleton':
      swing(p,2,15,0,1,0,.13*ready-.08*shift)
      swing(p,8,10,0,0,1,.71*idle)
      swing(p,12,15,1,0,0,-.21*ready)
      swing(p,13,15,0,0,1,.79*idle+.32*walk*ready-.12*shift)
      break
    case 'rake':
      // Hands open wide as the hips compress, eyes held on the target.
      swing(p,4,5,0,0,1,.17*ready-.07*shift)
      swing(p,7,10,1,0,0,.36*ready+.12*shift)
      swing(p,12,15,1,0,0,-.34*ready+.12*shift)
      swing(p,8,10,0,0,1,.73*idle+.19*shift)
      swing(p,13,15,0,0,1,.52*idle-.19*shift)
      break
    case 'visitor':
      swing(p,4,5,1,0,0,.15*idle-.14*shift)
      swing(p,4,5,0,1,0,-.22*shift)
      swing(p,8,10,0,0,1,.61*ready-.12*shift)
      swing(p,13,15,0,0,1,.61*ready+.12*shift)
      break
    case 'troll':
      // Heavy club lags the shoulder. Keep both elbows clear of the belly.
      swing(p,3,15,1,0,0,-.08*ready+.08*shift)
      swing(p,7,10,1,0,0,.37*ready)
      swing(p,12,15,1,0,0,-.49*ready+.05*shift)
      swing(p,13,15,0,0,1,.71*ready-.15*shift)
      break
    case 'goblin':
      swing(p,1,15,0,0,1,-.09*ready)
      swing(p,4,5,0,0,1,.12*ready+.09*load*shift)
      swing(p,7,10,1,0,0,.41*ready+.14*shift)
      swing(p,12,15,1,0,0,-.28*ready)
      swing(p,13,15,0,0,1,.6*idle+.22*shift)
      break
    case 'hollow':
      swing(p,4,5,1,0,0,.26*idle-.14*shift)
      swing(p,7,10,0,0,1,.58*idle+.12*shift)
      swing(p,12,15,1,0,0,-.19*ready)
      swing(p,14,15,0,1,0,-.32*ready)
      break
    case 'hexer':
      swing(p,4,5,0,0,1,-.19*idle)
      swing(p,8,10,0,0,1,.72*idle+.16*shift)
      swing(p,12,15,1,0,0,-.34*ready)
      swing(p,13,15,0,0,1,.91*ready-.08*shift)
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
      swing(p,7,10,1,0,0,.24*ready)
      swing(p,12,15,1,0,0,-.33*ready)
      swing(p,13,15,0,0,1,.56*idle-.11*shift)
      break
    case 'lizard':
      // Keep the knife hand clear of the bent knee, free palm leading.
      swing(p,2,15,0,1,0,-.17*ready+.16*shift)
      swing(p,4,5,0,1,0,.17*ready-.2*shift)
      swing(p,7,10,0,0,1,.43*idle)
      swing(p,8,10,0,0,1,.68*idle+.17*shift)
      swing(p,12,15,1,0,0,-.25*ready)
      swing(p,13,15,0,0,1,.42*ready-.17*shift)
      swing(p,14,15,0,1,0,-.24*ready)
      break
    case 'draconian':
      // The wings travel with the ribs. Let the claws pendulum below.
      swing(p,2,15,0,1,0,-.18*shift)
      swing(p,4,5,0,1,0,.22*shift)
      swing(p,4,5,0,0,1,-.12*idle+.06*load*shift)
      swing(p,7,10,1,0,0,.34*ready+.07*shift)
      swing(p,12,15,1,0,0,-.34*ready+.07*shift)
      swing(p,8,10,0,0,1,.38*ready-.17*shift)
      swing(p,13,15,0,0,1,.38*ready+.17*shift)
      break
    case 'vampire':
      // One palm invites, the other stays tucked close to the ribs.
      swing(p,7,10,1,0,0,.24*ready-.14*shift)
      swing(p,8,10,0,0,1,.46*idle+.18*ready)
      swing(p,13,15,0,0,1,.42*ready+.16*shift)
      swing(p,4,5,1,0,0,-.17*ready)
      break
    case 'goatman':
      // Under the weight of the horns the muzzle dips between steps.
      swing(p,2,15,0,0,1,-.12*idle)
      swing(p,4,5,0,0,1,-.19*ready+.11*load*shift)
      swing(p,7,10,1,0,0,.29*ready+.11*shift)
      swing(p,12,15,1,0,0,-.29*ready+.11*shift)
      swing(p,3,15,0,1,0,-.14*shift)
      break
    case 'ashguard':
      // Advance with the off-hand high, point outboard of the lead knee.
      swing(p,7,10,0,0,1,.37*idle)
      swing(p,8,10,0,0,1,.57*idle+.12*ready)
      swing(p,12,15,1,0,0,-.26*ready)
      swing(p,13,15,0,0,1,.5*idle-.12*shift)
      swing(p,3,15,0,1,0,-.13*ready)
      break
    case 'devil':
      swing(p,7,10,1,0,0,.46*ready+.12*shift)
      swing(p,12,15,1,0,0,-.46*ready+.12*shift)
      swing(p,8,10,0,0,1,.64*ready-.21*shift)
      swing(p,13,15,0,0,1,.54*ready+.21*shift)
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
      // A cupped free hand counters the staff, nearly still over the glide.
      swing(p,7,10,1,0,0,.3*ready)
      swing(p,8,10,0,0,1,.69*ready-.07*shift)
      swing(p,9,10,1,0,0,-.41*ready)
      swing(p,12,15,1,0,0,-.19*ready)
      swing(p,13,15,0,0,1,.31*ready+.1*shift)
      break
    case 'king':
      swing(p,2,15,0,1,0,.17*shift)
      swing(p,4,5,0,1,0,-.22*shift)
      swing(p,8,10,0,0,1,.47*ready+.12*shift)
      swing(p,13,15,0,0,1,.29*ready-.12*shift)
      break
    case 'reptile':
      swing(p,2,15,0,1,0,-.24*shift)
      swing(p,4,5,0,1,0,.32*shift)
      swing(p,7,10,1,0,0,.37*ready+.14*shift)
      swing(p,13,15,0,0,1,.51*idle+.17*shift)
      swing(p,2,15,0,0,1,-.22*idle)
      break
    case 'jotun':
      // Two-handed weapon: turn the whole shoulder girdle together.
      swing(p,3,15,0,1,0,-.17*ready+.16*shift)
      swing(p,4,5,0,1,0,.18*ready-.2*shift)
      swing(p,2,15,0,0,1,-.11*load*shift)
      swing(p,8,10,0,0,1,.29*ready)
      swing(p,13,15,0,0,1,.29*ready)
      break
    case 'bockfot':
      swing(p,2,15,0,1,0,.18*ready-.13*shift)
      swing(p,4,5,0,1,0,-.17*ready+.19*shift)
      swing(p,4,5,1,0,0,.16*ready)
      swing(p,7,10,1,0,0,.38*ready-.15*shift)
      swing(p,8,10,0,0,1,.34*idle+.15*shift)
      break
  }
}
