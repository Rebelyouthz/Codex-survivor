import type { Breed } from './bestiary.ts'
import { swing, type Pose } from './motion.ts'

// Angles in radians. A gesture rotates only the named joint chain in the
// captured pose. Positive sagittal angles lift the muzzle or bend the elbow.
type Joint = 'neck' | 'look' | 'chest' | 'roll' | 'guard' | 'reach' | 'catch' | 'brace' | 'wrist' | 'knee' | 'fold'
type Gesture = readonly [Joint, number, Joint, number, Joint, number]
interface Response { hit: Gesture; fall: Gesture; delay: number }
const response = (delay: number, hit: Gesture, fall: Gesture): Response => ({delay, hit, fall})

// Each line describes the first impulse, the counter-movement and what
// follows through last. Pairing changes on a fall, when a knee can give way.
const responses: Record<Breed, Response> = {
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
