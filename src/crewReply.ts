import type { Campaign } from './campaign.ts'
import { canAnswer } from './crewLessons.ts'

export const distressCall = 'Three short, three long, three short. The compass on the sill is still calling for help. Tove sets the radio beside it. “Will somebody tell them we’re safe?”'

const lines = [
  'Eilidh reads down the list. When she reaches Cem, he leans over her shoulder. “Here.” She goes back a line, just to hear him say it again.',
  'Cem whistles four notes and stops for breath. His mother whistles the last four. “You’re meant to wait,” he says. “I did,” she says.',
  'Rúnar taps eight of the dents in his copper pipe. For the ninth he holds the microphone to my wrist.',
  'Alva tips nine buttons into a tin. “There’s your roll call.” I recognise the ninth one. That’s how I find out who mended my cuff.',
  'Renzo holds the last frame up to the window. “A correction to our earlier bulletin,” he says. “Liv made the boat.”',
  '“Thank you,” I say, just before she presses the switch. Nura hands me the flask. “Say it again. I’d like the others to hear.”',
  'Bo reads tomorrow’s forecast. “Fog lifting at six.” A wren starts up by the window. He holds the switch down for the whole song.',
  '“Still awake, Liv?” Tove puts a hand over the mouthpiece. I tell her I can take the next watch. By the time I finish the sentence she’s asleep on my shoulder.',
]

export function allHandsSafe(c: Campaign) {
  const i = c.log?.reply
  if (!canAnswer(c.log?.lessons, i)) return
  const three = c.cleared.sera === 4 ? 'Sera steals my crust, then knocks three times.' : 'Sera knocks three times.'
  const two = c.cleared.inez === 4 ? 'I tap twice with the brass key Inez gave me.' : 'I answer twice.'
  return { i, line: lines[i], last: three + ' ' + two + ' The needle swings towards the kitchen door and stays there.' }
}

// On the lid of Nine’s radio, three brass contacts and two in reply.
// The long end of the needle points to the lighted kitchen.
export const homeBearing = `<svg viewBox="0 0 260 48" fill="none" aria-hidden="true">
  <path d="M1 24h35m188 0h35M83 24h19m56 0h24" stroke="#cfac6b"/>
  <path d="M3 24l5 -3 4 3-4 3zm245 0 5-3 5 3-5 3Z" fill="#ebc076"/>
  <g fill="#ffc76d"><circle cx="45" cy="24" r="3"/><circle cx="59" cy="24" r="3"/><circle cx="73" cy="24" r="3"/></g>
  <g fill="#92f3d9"><circle cx="191" cy="24" r="3"/><circle cx="205" cy="24" r="3"/></g>
  <circle cx="130" cy="24" r="22.5" stroke="#e6b96b" stroke-width="2" fill="#102b30"/>
  <circle cx="130" cy="24" r="18" stroke="#c79959" stroke-dasharray="1 1.36" stroke-width="3"/>
  <path d="M130 5l4 15 10 4-10 4-4 15-4-15-10-4 10-4Z" fill="#a57946"/>
  <path d="M111 24l19-5 20 5-20 5Z" fill="#d3ede6"/><path d="M130 19l20 5-20 5Z" fill="#ffb856"/>
  <circle cx="130" cy="24" r="3" fill="#183238" stroke="#f6db88"/>
  <path d="M212 22l7-7 7 7m-12-2v10h10V20m-2-2v-3" stroke="#d7a367" stroke-width="1.5"/>
  <path d="M217 22h4v7h-4z" fill="#ffde8a"/>
</svg>`
