/* empty css                */import{af as V}from"./talents-CPycVaPP.js";import{c as E,p as P,b as U}from"./cardAccess-ldSysLjd.js";import{V as H,h as O}from"./combat-B-Yn78pu.js";import{X as I,r as K,B as z}from"./huntLedger-1OFN5oza.js";import{e as $}from"./progression-W_K9jPZV.js";import{a as B}from"./cardPortrait-DayO0SND.js";import"./champions-D6zbdGOh.js";import"./honours-DvN0tp-5.js";import"./rewards-Bc5NwKGy.js";import"./logStamps-CTQrHapx.js";import"./housePlate-KJAZnuzu.js";import"./farStations-Bowx6KZG.js";import"./aeriePost-CrQBN8fa.js";import"./aerie-CPlYc41r.js";import"./ringbreaker-XdR6HAPv.js";import"./impactMotion-DgdV5GZR.js";import"./bossFootwork-Cj7AMIDs.js";import"./voyageSites-Dlz8b-OK.js";import"./crewLessons-BwYJfaCB.js";import"./afterRoutes-ByQRi8dw.js";import"./woundTrack-s4q2q1R2.js";import"./goods-BY2uJc_8.js";import"./pets-Bchcdqdr.js";import"./feats-pU7QmrzK.js";import"./urns-CyzxMWeJ.js";import"./packNotes-CM93LE9R.js";import"./breakfast-CUwvJ-LC.js";const L=new Set(H.map(t=>t.id)),M=new Set(Object.values(I));function T(t,c){const r=$(t,"questboard"),k=$(t,"observatory"),e=$(t,"home"),d=$(t,"forge"),p=$(t,"hatchery"),b=[];for(const o of E(t,c)){const{c:s,type:u,held:h,rank:f,goal:l}=o,a=s.id,m=O(a),g=L.has(a)&&!(d&&M.has(a));if(l&&!r||V(a)&&!k||m&&!p||(a==="katana"||u==="Synergy")&&!e||g&&!r||a!=="pistol"&&a!=="katana"&&!L.has(a)&&M.has(a)&&!d){if(!h&&!f&&(o.status==="Locked"||o.status==="Ready"))continue;o.route=f?"In your current build.":"Saved in your collection.",o.needs="",o.goal=void 0,o.meter=void 0}else if(L.has(a)&&M.has(a)&&(!r||!d))o.route=d?"Craft at the Forge.":"Draw in the Card Vault or find in an eligible chest.";else{b.push(o);continue}o.search=[s.title,a,u,o.route,o.needs,s.description].join(" ").toLowerCase(),b.push(o)}return b}const q=12,A=new Map(["pistol","sawthorn","aura","katana","meteor","lightning","tempo","ravens","harpoon","emberfan","vamp","waterfall"].map((t,c)=>[t,c])),D=["Ready","Unlocked","Locked","Conditional","Full rank"],j=t=>t.map(c=>`<option>${c}</option>`).join(""),F=({meter:t})=>t?`<progress value="${t.ratio}" max="1" aria-label="Unlock progress"></progress>${t.text}`:"";function N(t){return`<span class="folio-paint">${B(t.c.id)}</span>`}function W(t){return`<button type="button" class="folio-tile" data-card-key="${t.c.id}" data-state="${t.status}">
    ${N(t)}<small>${t.type}</small><strong>${t.c.title}</strong>
    <span class="folio-status">${t.status}${t.rank?" · R"+t.rank:""}</span>
    ${t.meter&&t.status==="Locked"?`<span class="folio-meter">${F(t)}</span>`:""}
  </button>`}function X(t,c){const{c:r,held:k,rank:e,route:d,needs:p,goal:b,status:o}=t,s=K(r.id),u=P(r),h=k?"Owned · "+k.rarity:["Calling","Extra slot","Reserve"].includes(t.type)?r.rarity:"Rolled on draw",f=z.filter(([l,a])=>l===r.id||a===r.id);return`<section class="folio-summary" data-state="${o}">
    <div class="folio-hero">${N(t)}
      <div><small>${t.type} · ${h}${e?" · Rank "+e:""}</small>
        <h3>${r.title}</h3></div></div>
    <p>${r.description}</p>
    <div class="folio-gate">
      <strong class="folio-status">${o}</strong>
      <p>${d}</p>${t.meter?`<div class="folio-meter">${F(t)}</div>`:""}
      ${p?`<p>${p}</p>`:""}
      ${b&&c?`<button data-archive-board>${o==="Ready"?"Collect at board":"View challenge"} →</button>`:""}
    </div>
    ${s?`<h4>Weapon form · ${s.title}</h4><p>${s.effect}</p>`:""}
    ${f.map(([l,a,m,g])=>`<h4>${m} · with ${U.get(l===r.id?a:l)?.title}</h4>
        <p>Both at rank 8. ${g}</p>`).join("")}
  </section>
  <section class="folio-paths"><h3>Possible paths</h3><p>First upgrade preview. Each offer shows a selection.</p>
    ${u.map(l=>`<div><strong>${l.title}</strong><p>${l.text}</p></div>`).join("")}
  </section>`}function wt(t,c,r){if(document.querySelector("dialog.card-archive"))return;const k=document.activeElement,e=document.createElement("dialog");e.className="card-archive",e.setAttribute("aria-labelledby","folio-title");let d=T(t.state,r),p=0,b=0;const o=[...new Set(d.map(n=>n.type))].sort();e.innerHTML=`<header>
    <button data-archive-back hidden>‹ Back</button>
    <h2 id="folio-title">Level-up cards</h2>
    <button data-archive-close aria-label="Close cards">×</button></header>
    <div class="folio-catalogue">
      <div class="folio-tools">
        <input type="search" autocomplete="off" placeholder="Find card, effect or goal" aria-label="Search cards">
        <select aria-label="Card type"><option value="">All types</option>${j(o)}</select>
        <select aria-label="Unlock status"><option value="">All states</option>${j(D.filter(n=>r||n!=="Full rank"))}</select>
      </div>
      <div class="folio-list"></div>
      <footer><button data-archive-prev aria-label="Previous cards">‹</button>
        <span role="status"></span><button data-archive-next aria-label="Next cards">›</button>
      </footer>
    </div>
    <div class="folio-inspect" hidden></div>`;const s=e.querySelector(".folio-catalogue"),u=s.querySelector(".folio-list"),h=e.querySelector(".folio-inspect"),f=e.querySelector("[data-archive-back]"),l=s.querySelector("[data-archive-prev]"),a=s.querySelector("[data-archive-next]"),m=s.querySelector("input"),[g,C]=s.querySelectorAll("select");function w(){const n=m.value.toLowerCase().trim().split(/\s+/),i=d.filter(S=>(!g.value||S.type===g.value)&&(!C.value||C.value===S.status)&&n.every(x=>S.search.includes(x)));i.sort((S,x)=>+(x.status==="Ready")-+(S.status==="Ready")||(A.get(S.c.id)??q)-(A.get(x.c.id)??q)),p=Math.max(0,Math.min(p,Math.ceil(i.length/q)-1));const v=p*q,y=i.slice(v,v+q);u.innerHTML=y.map(W).join("")||"<button data-archive-reset>No matches · Clear filters</button>",u.scrollTop=0,l.disabled=!v,a.disabled=v+q>=i.length,s.querySelector("[role=status]").textContent=i.length?`${v+1}–${v+y.length} of ${i.length} cards`:"No cards"}function R(n){const i=d.find(y=>y.c.id===n);if(!i){e.close();return}s.hidden=!0,h.hidden=f.hidden=!1,h.innerHTML=X(i,!!c&&$(t.state,"questboard")),h.scrollTop=0,f.focus({preventScroll:!0}),f.onclick=()=>{s.hidden=!1,h.hidden=f.hidden=!0,w(),u.scrollTop=b;const y=u.querySelector(`[data-card-key="${n}"]`);(y??m).focus({preventScroll:!0}),y?.scrollIntoView({block:"nearest"})};const v=h.querySelector("[data-archive-board]");v&&i.goal&&c&&(v.onclick=()=>$(t.state,"questboard")&&c(!1,i.goal.id,()=>{e.open&&(d=T(t.state,r),R(n),h.querySelector("[data-archive-board]")?.focus())}))}u.onclick=n=>{const i=n.target.closest("button");i&&(i.dataset.cardKey?(b=u.scrollTop,R(i.dataset.cardKey)):(g.value=C.value=m.value="",w(),m.focus()))},m.oninput=g.onchange=C.onchange=()=>{p=0,w()},l.onclick=()=>{p--,w()},a.onclick=()=>{p++,w()},e.querySelector("[data-archive-close]").onclick=()=>e.close(),e.onkeydown=n=>n.stopPropagation(),e.onclose=()=>{e.remove(),!k?.isConnected&&!r&&document.querySelector(".open-card-archive")?.focus()},w(),document.body.append(e),e.showModal()}export{wt as openCardArchive};
