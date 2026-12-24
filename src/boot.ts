// The first file of the game, and a small one: the looks and the studio's name. Everything else is fetched meanwhile.
import './style.css'
import './hideout.css'
import './expedition.css'
import './rewards.css'
import './journey.css'
import './atlas.css'
import './viewport.css'
import './buttons.css'
import './zero.css'
import './survey.css'
import './workshop.css'
import './gear.css'
import './menus.css'
import './tray.css'
import './recall.css'
import './regalia.css'
import './ceremony.css'
import './levelUp.css'
import './profile.css'
import './desk.css'
import './coach.css'
import './vitals.css'
import './finds.css'
import './pack.css'
import './provisions.css'
import './threat.css'
import './hand.css'
import './crossroads.css'
import './feats.css'
import './sticks.css'
import './ascend.css'
import './slot.css'
import './haul.css'
import './deeds.css'
import './pets.css'
import './bench.css'
import './attributes.css'
import './chests.css'
import './purse.css'
import './directory.css'
import './pad.css'
import { identFailed, playIdent } from './ident.ts'

// The large files are on their way already: the page asks for them in its head.
playIdent(document.querySelector<HTMLElement>('.studio-ident')!, document.querySelector<HTMLElement>('#main-menu')!)
  .then(() => import('./main.ts'))
  .catch((reason: unknown) => {
    console.error(reason)
    // Without WebGL the game has already said what is wrong.
    if (!document.querySelector('.no-picture')) identFailed()
  })
