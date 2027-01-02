import { aboard, boarding, canPatrol, drift, launch, moves, reaches, routeCap } from './nestFlood.ts'
import type { Progression } from './progression.ts'
import type { GameSound } from './sound.ts'
import { lootIcon } from './rewards.ts'
import { PETS } from './pets.ts'
import { portraitMarkup } from './cardPortrait.ts'
import './nestFlood.css'
import { foxTrail } from './foxTrailView.ts'

const par = [8,10,14]
const tales = [
  'A cub calls from a drifting raft. Help Kindle rescue six cubs to unlock her brook patrol.',
  'Two cubs are adrift. The split rafts share a rope. Mind the gap between them.',
  'Three more by the wheel. The middle ropes cross. A gust moves them opposite ways.',
]
const replies = [
  'The cub burrows into Liv’s sleeve. Two voices answer from the spillway.',
  'Sera counts three wet noses. Kindle tilts her head. Another litter by the wheel.',
  'Six small hearts beat inside Liv’s coat. At dawn Kindle takes the first watch over the brook.',
]
const paw = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="#ffdb8d"><circle cx="5" cy="12" r="3.3"/><circle cx="12" cy="7" r="3.5"/><circle cx="20" cy="7" r="3.5"/><circle cx="27" cy="12" r="3.3"/><path d="M7 21Q16 5 25 21C30 31 19 26 16 26S2 31 7 21Z"/></svg>'
const gust = (row:number,side:number) => '<button data-gust="' + moves[4+2*row+side] + '" aria-label="Blow row ' +
  (row+1) + (side ? ' right' : ' left') + '"><svg viewBox="0 0 40 40" aria-hidden="true" style="transform:scaleX('+(side?1:-1)+')"><path d="M6 17H20L16 8L34 20L16 32L20 23H6M10 12H5M10 28H5"/></svg></button>'
function river(index:number) {
  const reach = reaches[index]
  const bank = (n:number,home=false) => '<div class="raft-bank"><label>'+(home?'Home':'Start')+'</label>' +
    '<button data-lip="'+(home?'mill':'bank')+'" style="left:'+((n+1)*100/6)+'%" aria-label="'+
    (home?'Bring everyone home':'Starting pier')+'">'+(home?'<i>⚑</i>':'')+'</button></div>'
  return bank(reach.start) + reach.planks.map((mask,i) => {
    let parts=''
    for (let x=0;x<4;x++) if ((1<<x)&mask) {
      const pet = reach.lost.findIndex(([row,col])=>row===i && col===x)
      parts+='<button data-post="'+x+'" style="left:'+(25*x)+'%">'+
        (pet!==-1?'<span class="raft-cub" data-cub="'+pet+'">'+lootIcon('mossling')+'</span>':'')+'</button>'
    }
    const tow = reach.linked && (i===1 || i===2)
    return '<div class="raft-row'+(tow?' linked':'')+'">'+gust(i,0)+
      '<div class="raft-wake"><div class="raft-logs" style="transform:translateX('+reach.tide[i]*25+'%)">'+
      (mask===5?'<i></i>':'')+parts+'</div></div>'+gust(i,1)+'</div>'
  }).join('')+bank(reach.home,true)
}

export function highWater(host:HTMLElement,book:Progression,sound:GameSound) {
  const pets=book.buildInfo('hatchery').completed ? book.state.pets : []
  const scout=pets.find(p=>p.assignment==='expedition'&&p.stage!=='egg') ??
    pets.find(p=>p.assignment==='home'&&p.stage!=='egg'&&p.campMode!=='stay')
  const name=scout ? scout.nickname || PETS[scout.species].name : 'Sera'
  const routes=()=>book.state.campaign.log?.water?.routes ?? []
  function start(index:number) {
    if (!boarding(book.state.campaign,index)) return
    const reach=reaches[index], history=[launch(index)]
    let path='', started=false, saved=false
    host.innerHTML='<section class="flood" tabindex="-1"><div class="raft-board">'+river(index)+
      '<span class="raft-scout">'+(scout?lootIcon(scout.species):'<span class="raft-sera" role="img" aria-label="Sera"></span>')+'</span></div>'+
      '<div class="raft-copy"><header><button data-action="sky-nest">‹ Nest</button><h2 id="modal-heading">High Water</h2>'+
      '<span class="raft-kindle">'+portraitMarkup('kindle')+'</span></header>'+
      '<div class="raft-tabs"></div><strong></strong><p role="status"></p><div class="raft-count"></div><footer></footer></div></section>'
    host.scrollTop=0
    const root=host.querySelector<HTMLElement>('.flood')!
    const get=(s:string)=>root.querySelector<HTMLElement>(s)!
    const rows=[...root.querySelectorAll<HTMLElement>('.raft-row')]
    const passengers=document.createElement('span')
    passengers.className='raft-passengers'
    get('.raft-scout').append(passengers)
    const note=get('p'), footer=get('footer')
    const home=root.querySelector<HTMLButtonElement>('[data-lip=mill]')!
    const current=()=>history[history.length-1]
    get('[data-lip=bank]').setAttribute('disabled','')
    root.querySelectorAll<HTMLButtonElement>('[data-gust]').forEach(b=>b.onclick=()=>go(b.dataset.gust!))
    home.onclick=()=>go('D')
    function tabs() {
      const choices=get('.raft-tabs')
      choices.replaceChildren()
      for (let i=0;i<reaches.length && i<=routes().length;i++) {
        const b=document.createElement('button')
        b.textContent=(routes()[i]?'✓ ':'')+reaches[i].title
        b.setAttribute('aria-pressed',String(i===index))
        b.disabled=started && current().y!==4
        b.onclick=()=>start(i)
        choices.append(b)
      }
    }
    function button(label:string,act:()=>void, disabled=false) {
      const b=document.createElement('button')
      b.textContent=label
      b.disabled=disabled
      b.onclick=act
      footer.append(b)
    }
    function go(cmd:string) {
      if (!host.contains(root)||!started||path.length>=routeCap||!boarding(book.state.campaign,index)) return
      const old=current(), next=drift(index,old,cmd)
      if (!next) return
      path+=cmd
      history.push(next)
      if (next.safe!==old.safe) sound.sky('answer')
      else if (cmd===cmd.toLowerCase()) sound.sky('wing')
      else sound.fitKnock('sight','tick',.43)
      draw()
    }
    function undo() {
      if (!path || current().y===4) return
      history.pop()
      path=path.slice(0,-1)
      draw()
    }
    function draw() {
      const s=current(), done=s.y===4, n=aboard(s)
      const live=started && !done && path.length<routeCap
      const movesLeft=live ? ['U','D','L','R'].map(c=>drift(index,s,c)) : []
      if (!scout) get('.raft-sera').classList.toggle('home',done)
      get('.raft-scout').style.transform='translate('+100*(s.x+1)+'%,'+100*(s.y+1)+'%)'
      for (const [i,row] of rows.entries()) {
        row.querySelector<HTMLElement>('.raft-logs')!.style.transform='translateX('+25*s.tide[i]+'%)'
        row.querySelectorAll<HTMLButtonElement>('[data-post]').forEach(b=>{
          const x=s.tide[i]+Number(b.dataset.post)
          const dir=movesLeft.findIndex(t=>t?.x===x && t.y===i)
          b.disabled=dir<0
          b.setAttribute('aria-label','Raft '+(i+1)+', column '+(x+1))
          b.onclick=()=>go(moves[dir])
        })
        row.querySelectorAll<HTMLButtonElement>('[data-gust]').forEach(b=>b.disabled=!live||!drift(index,s,b.dataset.gust!))
      }
      root.querySelectorAll<HTMLElement>('[data-cub]').forEach(b=>b.hidden=!!(s.safe&(1<<Number(b.dataset.cub))))
      passengers.innerHTML=paw.repeat(n)
      home.disabled=movesLeft[1]?.y!==4
      footer.replaceChildren()
      const prev=routes()[index]?.length
      let failed=false
      if (done && !saved) {
        try {
          const improved=book.ferryHome(index,path)
          saved=improved || (routes()[index]?.length??Infinity)<=path.length
          if (saved) sound.sky('hatch')
          else failed=true
        } catch { failed=true }
      }
      const best=routes()[index]?.length
      get('strong').textContent=done ? failed?'Crossing not saved':!prev?'Safe at the mill':path.length<prev?'New best':'Safe at the mill' :
        started ? name+' · '+n+'/'+reach.lost.length+' aboard' : 'Crossing '+(index+1)+' · '+reach.title
      note.textContent=done ? failed?'Try saving again. Your crossing is still here.':replies[index] :
        !started ? tales[index] : !live ? 'Long route. Undo or restart to keep going.' :
        n===reach.lost.length?'All aboard. Reach the gold pier at the bottom.':
        'Arrows move rafts. Tap a glowing neighbour to step. Collect the cubs.'+
          (reach.linked?' Blue ropes move opposite ways.':'')
      get('.raft-count').innerHTML=paw+'<span>'+n+'/'+reach.lost.length+' · '+path.length+' moves</span>'+
        '<span>Par '+par[index]+(best?' · Best '+best:'')+'</span>'
      if (failed) button('Retry save',draw)
      else if (!started) button('Start with '+name,()=>{started=true; sound.sky('nest');draw()})
      else if (done) {
        if (index+1<reaches.length) button('Next crossing',()=>start(index+1))
        button('Replay',()=>start(index))
      } else {
        button('Undo',undo,!path)
        button('Restart',()=>start(index))
      }
      if ((!started||done) && !failed && canPatrol(book.state.campaign)) {
        const trails=book.state.campaign.log?.water?.trails?.length??0
        get('.raft-kindle').classList.toggle('fox-pin',trails===3)
        button(trails===3?'Fox Trail ✓':'Fox Trail '+trails+'/3',()=>{
          foxTrail(host,book,sound,()=>start(index))
        })
        const on=!!book.state.campaign.log?.water?.patrol
        button(on?'Rest Kindle':'Start patrol',()=>{
          try {
            if (book.brookPatrol(!on)) {
              draw()
              note.textContent=on?'Kindle will rest in the nest.':'Patrol on. Return to camp to see Kindle fly over the brook.'
              sound.sky(on?'answer':'lift')
            }
          } catch { note.textContent='Could not save. Try again.' }
        })
      }
      tabs()
      root.focus({preventScroll:true})
    }
    root.onkeydown=e=>{
      if (!started || current().y===4 || e.ctrlKey || e.altKey || e.metaKey) return
      const row=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code)
      if (row!==-1) {
        e.preventDefault();e.stopPropagation()
        if (!e.repeat) go(moves[4+2*row+Number(e.shiftKey)])
        return
      }
      const i=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','z'].indexOf(e.key)
      if (i<0) return
      e.preventDefault();e.stopPropagation()
      if (e.repeat) return
      if (i===4) undo()
      else go(moves[i])
    }
    draw()
  }
  start(Math.min(routes().length,reaches.length-1))
}
