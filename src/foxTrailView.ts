import { bearings, dens, gather, march, trailLimit } from './foxTrail.ts'
import { trailOpen } from './nestFlood.ts'
import type { Progression } from './progression.ts'
import type { GameSound } from './sound.ts'
import { lootIcon } from './rewards.ts'
import { portraitMarkup } from './cardPortrait.ts'
import './foxTrail.css'

const tales=[
  'Kindle finds two cubs asleep on Liv’s coat. The brass button from her pocket lies between them.',
  'Four sets of tracks circle the mill. Under the wheel Sera finds the missing end of her red scarf.',
  'Liv pins the button to Kindle’s scarf. Six cubs curl up under her wing. Sera turns the lantern out. Everyone is home.',
]
const directions=['Up','Down','Left','Right']
const translate=(i:number)=>'translate('+100*(i%5)+'%,'+100*Math.floor(i/5)+'%)'
const leaves='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#09221f" d="M2 42L13 28H8L15 16H11L20 3L29 16H25L32 27H27L39 42Z"/><path fill="#447058" d="M7 36L20 16L32 36L20 32ZM11 23L20 9L29 23L20 20ZM14 13L20 3L26 13Z"/><path fill="#81a77a" d="M7 36L20 17V25ZM11 23L20 10V15ZM14 13L20 3V9Z"/><path fill="#193e36" d="M22 40L30 30H26L35 14L44 30H40L47 40Z"/><path fill="#719372" d="M25 38L35 23V32ZM29 27L35 14V21Z"/></svg>'

/** One event-driven board. No timers survive a trip back to the Nest.
 * Each follower moves into the previous footprint of the one ahead. */
export function foxTrail(host:HTMLElement,book:Progression,sound:GameSound,back:()=>void) {
  const trails=()=>book.state.campaign.log?.water?.trails??[]
  const cub=lootIcon('mossling'), kindle=portraitMarkup('kindle'), light=lootIcon('lantern')
  function open(site:number,replay=false) {
    if (!trailOpen(book.state.campaign,site)) return
    const den=dens[site]
    const history=[gather(site)]
    const current=()=>history[history.length-1]
    let path='',saved=false
    const best=trails()[site]
    // Show the actual final formation from the saved trail with its story.
    if (best && !replay) {
      for (const cmd of best) history.push(march(site,current(),cmd)!)
      path=best
      saved=true
    }
    const cells=[...den.map].map(t=>'<button class="fox-step"'+(t==='#'?' data-wood':'')+' disabled>'+
      (t==='#'?leaves:t==='L'?light:t==='F'?'<span class="fox-lost">'+cub+'</span>':'')+'</button>').join('')
    const family=Array.from({length:den.cubCount+1},(_,i)=>'<span class="fox-rider" aria-hidden="true"><i>'+(i?cub:kindle)+'</i></span>').join('')
    const scarf='<svg class="fox-thread" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linejoin="round"><polyline stroke="#8f3825" stroke-width="2.3"/><polyline stroke="#ffc783" stroke-width=".7" stroke-dasharray="2 1"/></svg>'
    host.innerHTML='<section class="flood" tabindex="-1"><div class="fox-field">'+cells+scarf+family+'</div>'+
      '<div class="raft-copy"><header><button>‹ Brook</button><h2 id="modal-heading">Fox Trail</h2>'+
      '<span class="raft-kindle">'+kindle+'</span></header><div class="raft-tabs"></div>'+
      '<strong></strong><p role="status"></p><div class="raft-count"></div><footer></footer></div></section>'
    host.scrollTop=0
    const root=host.querySelector<HTMLElement>('.flood')!
    const get=(s:string)=>root.querySelector<HTMLElement>(s)!
    const tiles=[...root.querySelectorAll<HTMLButtonElement>('.fox-step')]
    const riders=[...root.querySelectorAll<HTMLElement>('.fox-rider')]
    const note=get('p'), footer=get('footer')
    get('header button').onclick=back
    function button(container:HTMLElement,name:string,fn:()=>void,disabled=false) {
      const b=document.createElement('button')
      b.disabled=disabled
      b.textContent=name
      b.onclick=fn
      container.append(b)
      return b
    }
    function go(cmd:string) {
      if (!host.contains(root)||!trailOpen(book.state.campaign,site)||path.length>=trailLimit) return
      const old=current(), next=march(site,old,cmd)
      if (!next) return
      history.push(next)
      path+=cmd
      if (next.found!==old.found) sound.sky('answer')
      else sound.fitKnock('sight','tick',.43)
      draw()
    }
    function undo() {
      if (!path || den.map[current().line[0]]==='L') return
      history.pop()
      path=path.slice(0,-1)
      draw()
    }
    function draw() {
      const {line,found}=current()
      const done=den.map[line[0]]==='L'
      if (done&&!saved) {
        try {
          const improved=book.leadCubs(site,path)
          saved=improved || (trails()[site]?.length??Infinity)<=path.length
          if (saved) sound.sky(site===dens.length-1?'hatch':'alight')
        } catch { saved=false }
      }
      const next=!done && path.length<trailLimit ? [...bearings].map(c=>march(site,current(),c)?.line[0]):[]
      for (const [j,cell] of tiles.entries()) {
        const d=next.indexOf(j)
        cell.disabled=d===-1
        cell.onclick=d===-1?null:()=>go(bearings[d])
        const waiting=cell.querySelector<HTMLElement>('.fox-lost')
        if (waiting) waiting.hidden=!!(found&(1<<j))
        cell.setAttribute('aria-label',(d===-1?'':directions[d]+' · ')+
          (waiting&&!waiting.hidden?'Cub':den.map[j]==='L'?'Lantern':den.map[j]==='#'?'Pines':'Path'))
      }
      for (const [j,rider] of riders.entries()) {
        rider.hidden=j>=line.length
        if (!rider.hidden) rider.style.transform=translate(line[j])
      }
      const points=line.map(i=>(10+20*(i%5))+','+(10+20*Math.floor(i/5))).join(' ')
      for (const seam of root.querySelectorAll('.fox-thread polyline')) seam.setAttribute('points',points)
      const n=line.length-1
      const blocked=!done && !next.some(i=>i!==undefined)
      const medal=trails().length===dens.length
      get('.raft-kindle').classList.toggle('fox-pin',medal)
      get('strong').textContent=done?(saved?(site===dens.length-1?'The brass button':den.name+' · At the lantern'):'Trail not saved'):
        den.name+' · '+n+'/'+den.cubCount+' cubs'
      note.textContent=done?saved?tales[site]:'Try saving again. Your trail is still here.':
        blocked?'No way through. Undo a step or start again.':
        n===den.cubCount?'All in line. Lead them to the blue lantern. You can step where the last cub is leaving.':
        n?'Keep the line clear. You can move into the last cub’s space as it leaves.':
        'Tap a lit tile beside Kindle. Gather every cub, then reach the blue lantern. The cubs follow you.'
      get('.raft-count').innerHTML='<span>'+path.length+' steps · Par '+den.par+'</span><span>'+
        (trails()[site]?'Best '+trails()[site].length:'Brook patrol')+'</span>'
      const tabs=get('.raft-tabs')
      tabs.replaceChildren()
      for (let i=0;i<dens.length && i<=trails().length;i++) {
        const b=button(tabs,(trails()[i]?'✓ ':'')+dens[i].name,()=>open(i),!!path&&!done)
        b.setAttribute('aria-pressed',String(i===site))
      }
      footer.replaceChildren()
      if (done && !saved) button(footer,'Retry save',draw)
      else if (done) {
        button(footer,'Replay',()=>open(site,true))
        if (site+1<dens.length) button(footer,'Next trail',()=>open(site+1))
        else button(footer,'Back to brook',back)
      } else {
        button(footer,'Undo',undo,!path)
        button(footer,'Restart',()=>open(site,true))
      }
      root.focus({preventScroll:true})
    }
    root.onkeydown=e=>{
      if (e.ctrlKey||e.altKey||e.metaKey) return
      const i=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','z'].indexOf(e.key)
      if (i<0) return
      e.preventDefault();e.stopPropagation()
      if (e.repeat) return
      if (i===4) undo()
      else go(bearings[i])
    }
    draw()
  }
  open(Math.min(trails().length,dens.length-1))
}
