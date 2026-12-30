import{c as M,p as A,b as F}from"./cardAccess-Bx9dzNRr.js";import{a as j}from"./cardPortrait-Dxci0DLh.js";import{r as E,L as P}from"./huntLedger-CgP30JV-.js";import"./combat-u1xhxoWc.js";import"./afterRoutes-Bck9CHlv.js";import"./voyageSites-C05zvCDa.js";import"./crewLessons-CQn1O_eF.js";import"./woundTrack-WHJOeSj6.js";import"./goods-B49yyr4T.js";import"./ringbreaker-CA12SDn9.js";import"./bossFootwork-Cj7AMIDs.js";import"./urns-Ci8EOxuL.js";import"./progression-VrUpr9E4.js";import"./breakfast-B5ofRRDl.js";import"./medallions-DPp_6hni.js";import"./rewards-D6M4OENY.js";import"./housePlate-CabzDdEL.js";const y=12,L=new Map(["pistol","sawthorn","aura","katana","meteor","lightning","tempo","ravens","harpoon","emberfan","vamp","waterfall"].map((t,i)=>[t,i])),H=["Ready","Unlocked","Locked","Conditional","Full rank"],R=t=>t.map(i=>`<option>${i}</option>`).join(""),T=({meter:t})=>t?`<progress value="${t.ratio}" max="1" aria-label="Unlock progress"></progress>${t.text}`:"";function N(t){return`<span class="folio-paint">${j(t.c.id)}</span>`}function U(t){return`<button type="button" class="folio-tile" data-card-key="${t.c.id}" data-state="${t.status}">
    ${N(t)}<small>${t.type}</small><strong>${t.c.title}</strong>
    <span class="folio-status">${t.status}${t.rank?" · R"+t.rank:""}</span>
    ${t.meter&&t.status==="Locked"?`<span class="folio-meter">${T(t)}</span>`:""}
  </button>`}function V(t,i){const{c:a,held:w,rank:e,route:f,needs:c,goal:S,status:k}=t,r=E(a.id),d=A(a),p=w?"Owned · "+w.rarity:["Calling","Extra slot","Reserve"].includes(t.type)?a.rarity:"Rolled on draw",m=P.filter(([l,v])=>l===a.id||v===a.id);return`<section class="folio-summary" data-state="${k}">
    <div class="folio-hero">${N(t)}
      <div><small>${t.type} · ${p}${e?" · Rank "+e:""}</small>
        <h3>${a.title}</h3></div></div>
    <p>${a.description}</p>
    <div class="folio-gate">
      <strong class="folio-status">${k}</strong>
      <p>${f}</p>${t.meter?`<div class="folio-meter">${T(t)}</div>`:""}
      ${c?`<p>${c}</p>`:""}
      ${S&&i?`<button data-archive-board>${k==="Ready"?"Collect at board":"View challenge"} →</button>`:""}
    </div>
    ${r?`<h4>Weapon form · ${r.title}</h4><p>${r.effect}</p>`:""}
    ${m.map(([l,v,u,g])=>`<h4>${u} · with ${F.get(l===a.id?v:l)?.title}</h4>
        <p>Both at rank 8. ${g}</p>`).join("")}
  </section>
  <section class="folio-paths"><h3>Possible paths</h3><p>First upgrade preview. Each offer shows a selection.</p>
    ${d.map(l=>`<div><strong>${l.title}</strong><p>${l.text}</p></div>`).join("")}
  </section>`}function at(t,i,a){if(document.querySelector("dialog.card-archive"))return;const w=document.activeElement,e=document.createElement("dialog");e.className="card-archive",e.setAttribute("aria-labelledby","folio-title");let f=M(t.state,a),c=0,S=0;const k=[...new Set(f.map(s=>s.type))].sort();e.innerHTML=`<header>
    <button data-archive-back hidden>‹ Back</button>
    <h2 id="folio-title">Level-up cards</h2>
    <button data-archive-close aria-label="Close cards">×</button></header>
    <div class="folio-catalogue">
      <div class="folio-tools">
        <input type="search" autocomplete="off" placeholder="Find card, effect or goal" aria-label="Search cards">
        <select aria-label="Card type"><option value="">All types</option>${R(k)}</select>
        <select aria-label="Unlock status"><option value="">All states</option>${R(H.filter(s=>a||s!=="Full rank"))}</select>
      </div>
      <div class="folio-list"></div>
      <footer><button data-archive-prev aria-label="Previous cards">‹</button>
        <span role="status"></span><button data-archive-next aria-label="Next cards">›</button>
      </footer>
    </div>
    <div class="folio-inspect" hidden></div>`;const r=e.querySelector(".folio-catalogue"),d=r.querySelector(".folio-list"),p=e.querySelector(".folio-inspect"),m=e.querySelector("[data-archive-back]"),l=r.querySelector("[data-archive-prev]"),v=r.querySelector("[data-archive-next]"),u=r.querySelector("input"),[g,q]=r.querySelectorAll("select");function $(){const s=u.value.toLowerCase().trim().split(/\s+/),o=f.filter(b=>(!g.value||b.type===g.value)&&(!q.value||q.value===b.status)&&s.every(x=>b.search.includes(x)));o.sort((b,x)=>+(x.status==="Ready")-+(b.status==="Ready")||(L.get(b.c.id)??y)-(L.get(x.c.id)??y)),c=Math.max(0,Math.min(c,Math.ceil(o.length/y)-1));const n=c*y,h=o.slice(n,n+y);d.innerHTML=h.map(U).join("")||"<button data-archive-reset>No matches · Clear filters</button>",d.scrollTop=0,l.disabled=!n,v.disabled=n+y>=o.length,r.querySelector("[role=status]").textContent=o.length?`${n+1}–${n+h.length} of ${o.length} cards`:"No cards"}function C(s){const o=f.find(h=>h.c.id===s);r.hidden=!0,p.hidden=m.hidden=!1,p.innerHTML=V(o,!!i),p.scrollTop=0,m.focus({preventScroll:!0}),m.onclick=()=>{r.hidden=!1,p.hidden=m.hidden=!0,$(),d.scrollTop=S;const h=d.querySelector(`[data-card-key="${s}"]`);(h??u).focus({preventScroll:!0}),h?.scrollIntoView({block:"nearest"})};const n=p.querySelector("[data-archive-board]");n&&o.goal&&i&&(n.onclick=()=>i(!1,o.goal.id,()=>{e.open&&(f=M(t.state,a),C(s),p.querySelector("[data-archive-board]")?.focus())}))}d.onclick=s=>{const o=s.target.closest("button");o&&(o.dataset.cardKey?(S=d.scrollTop,C(o.dataset.cardKey)):(g.value=q.value=u.value="",$(),u.focus()))},u.oninput=g.onchange=q.onchange=()=>{c=0,$()},l.onclick=()=>{c--,$()},v.onclick=()=>{c++,$()},e.querySelector("[data-archive-close]").onclick=()=>e.close(),e.onkeydown=s=>s.stopPropagation(),e.onclose=()=>{e.remove(),!w?.isConnected&&!a&&document.querySelector(".open-card-archive")?.focus()},$(),document.body.append(e),e.showModal()}export{at as openCardArchive};
