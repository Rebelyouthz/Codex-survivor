import type { PetSpecies } from './pets.ts'
import type { CallForm } from './nightCalls.ts'

type Page = { name:string; effect:string }
export const songbook: Record<PetSpecies, Record<CallForm, Page>> = {
  mossling: {
    trail:{name:'Red road',effect:'Aim seven foxes down a long fan. They turn and run back to you. Hits deal 20% less.'},
    hearth:{name:'Mint spiral',effect:'Seven foxes spiral twice within 5 m of you. Hits deal 25% less.'},
  },
  sparkwing:{
    trail:{name:'Forked wire',effect:'Twelve strikes favour the front. Each jumps to two more foes. Narrower blasts, 20% less bolt damage.'},
    hearth:{name:'Thunderhead',effect:'Twelve strikes protect your back, including nearby flanks. Wider blasts. No jumps.'},
  },
  grim:{
    trail:{name:'Three hills',effect:'Howl along your aim at 3, 6 and 9 m. Each cry stops foes for 1.2 s in a 4 m ring.'},
    hearth:{name:'Close guard',effect:'Carry the three howls as you move. Foes inside 4 m stop for 1 s per howl. The last pushes them away.'},
  },
  corbie:{
    trail:{name:'Black needle',effect:'Nine ravens weave along a long loop ahead. Keep moving to sweep the flock through a line.'},
    hearth:{name:'Roll call',effect:'Nine ravens cross in two tight knots, left and right of you. Hits deal 20% less.'},
  },
  knucker:{
    trail:{name:'Four steps',effect:'Four springs burst 2.5 m apart down your aim. Step through the gaps while enemies are frozen.'},
    hearth:{name:'Frost gate',effect:'Four springs build a wall across your path, 3 m ahead. The middle freezes first.'},
  },
}
