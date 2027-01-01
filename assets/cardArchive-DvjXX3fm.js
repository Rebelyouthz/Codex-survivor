import{cw as V,ai as E,r as P,N as U}from"./huntLedger-BDasPYzK.js";import{c as H,p as O,b as I}from"./cardAccess-DXHATUvg.js";import{V as K,k as z}from"./combat-DdGHVo9z.js";import{e as $}from"./progression-B0f7ZIXE.js";import{a as D}from"./cardPortrait-Bg-5X_b5.js";import"./breakfast-CUwvJ-LC.js";import"./crewLessons-BwYJfaCB.js";import"./pets-Bchcdqdr.js";import"./voyageSites-AhTM6fVW.js";import"./aerie-peq78awt.js";import"./farStations-Bowx6KZG.js";import"./goods-DeOBKNDu.js";import"./honours-DEeKu835.js";import"./rewards-BlCooShs.js";import"./logStamps-CTQrHapx.js";import"./housePlate-KJAZnuzu.js";import"./afterRoutes-ByQRi8dw.js";import"./woundTrack-DcF04gt5.js";import"./ringbreaker-yN2vvScL.js";import"./bossFootwork-Cj7AMIDs.js";import"./feats-pU7QmrzK.js";import"./urns-CyzxMWeJ.js";const L=new Set(K.map(t=>t.id)),M=new Set(Object.values(E));function T(t,c){const s=$(t,"questboard"),k=$(t,"observatory"),e=$(t,"home"),d=$(t,"forge"),u=$(t,"hatchery"),b=[];for(const o of H(t,c)){const{c:r,type:p,held:h,rank:f,goal:l}=o,a=r.id,m=z(a),g=L.has(a)&&!(d&&M.has(a));if(l&&!s||V(a)&&!k||m&&!u||(a==="katana"||p==="Synergy")&&!e||g&&!s||a!=="pistol"&&a!=="katana"&&!L.has(a)&&M.has(a)&&!d){if(!h&&!f&&(o.status==="Locked"||o.status==="Ready"))continue;o.route=f?"In your current build.":"Saved in your collection.",o.needs="",o.goal=void 0,o.meter=void 0}else if(L.has(a)&&M.has(a)&&(!s||!d))o.route=d?"Craft at the Forge.":"Draw in the Card Vault or find in an eligible chest.";else{b.push(o);continue}o.search=[r.title,a,p,o.route,o.needs,r.description].join(" ").toLowerCase(),b.push(o)}return b}const q=12,A=new Map(["pistol","sawthorn","aura","katana","meteor","lightning","tempo","ravens","harpoon","emberfan","vamp","waterfall"].map((t,c)=>[t,c])),W=["Ready","Unlocked","Locked","Conditional","Full rank"],N=t=>t.map(c=>`<option>${c}</option>`).join(""),j=({meter:t})=>t?`<progress value="${t.ratio}" max="1" aria-label="Unlock progress"></progress>${t.text}`:"";function F(t){return`<span class="folio-paint">${D(t.c.id)}</span>`}function B(t){return`<button type="button" class="folio-tile" data-card-key="${t.c.id}" data-state="${t.status}">
    ${F(t)}<small>${t.type}</small><strong>${t.c.title}</strong>
    <span class="folio-status">${t.status}${t.rank?" · R"+t.rank:""}</span>
    ${t.meter&&t.status==="Locked"?`<span class="folio-meter">${j(t)}</span>`:""}
  </button>`}function G(t,c){const{c:s,held:k,rank:e,route:d,needs:u,goal:b,status:o}=t,r=P(s.id),p=O(s),h=k?"Owned · "+k.rarity:["Calling","Extra slot","Reserve"].includes(t.type)?s.rarity:"Rolled on draw",f=U.filter(([l,a])=>l===s.id||a===s.id);return`<section class="folio-summary" data-state="${o}">
    <div class="folio-hero">${F(t)}
      <div><small>${t.type} · ${h}${e?" · Rank "+e:""}</small>
        <h3>${s.title}</h3></div></div>
    <p>${s.description}</p>
    <div class="folio-gate">
      <strong class="folio-status">${o}</strong>
      <p>${d}</p>${t.meter?`<div class="folio-meter">${j(t)}</div>`:""}
      ${u?`<p>${u}</p>`:""}
      ${b&&c?`<button data-archive-board>${o==="Ready"?"Collect at board":"View challenge"} →</button>`:""}
    </div>
    ${r?`<h4>Weapon form · ${r.title}</h4><p>${r.effect}</p>`:""}
    ${f.map(([l,a,m,g])=>`<h4>${m} · with ${I.get(l===s.id?a:l)?.title}</h4>
        <p>Both at rank 8. ${g}</p>`).join("")}
  </section>
  <section class="folio-paths"><h3>Possible paths</h3><p>First upgrade preview. Each offer shows a selection.</p>
    ${p.map(l=>`<div><strong>${l.title}</strong><p>${l.text}</p></div>`).join("")}
  </section>`}function vt(t,c,s){if(document.querySelector("dialog.card-archive"))return;const k=document.activeElement,e=document.createElement("dialog");e.className="card-archive",e.setAttribute("aria-labelledby","folio-title");let d=T(t.state,s),u=0,b=0;const o=[...new Set(d.map(n=>n.type))].sort();e.innerHTML=`<header>
    <button data-archive-back hidden>‹ Back</button>
    <h2 id="folio-title">Level-up cards</h2>
    <button data-archive-close aria-label="Close cards">×</button></header>
    <div class="folio-catalogue">
      <div class="folio-tools">
        <input type="search" autocomplete="off" placeholder="Find card, effect or goal" aria-label="Search cards">
        <select aria-label="Card type"><option value="">All types</option>${N(o)}</select>
        <select aria-label="Unlock status"><option value="">All states</option>${N(W.filter(n=>s||n!=="Full rank"))}</select>
      </div>
      <div class="folio-list"></div>
      <footer><button data-archive-prev aria-label="Previous cards">‹</button>
        <span role="status"></span><button data-archive-next aria-label="Next cards">›</button>
      </footer>
    </div>
    <div class="folio-inspect" hidden></div>`;const r=e.querySelector(".folio-catalogue"),p=r.querySelector(".folio-list"),h=e.querySelector(".folio-inspect"),f=e.querySelector("[data-archive-back]"),l=r.querySelector("[data-archive-prev]"),a=r.querySelector("[data-archive-next]"),m=r.querySelector("input"),[g,C]=r.querySelectorAll("select");function w(){const n=m.value.toLowerCase().trim().split(/\s+/),i=d.filter(S=>(!g.value||S.type===g.value)&&(!C.value||C.value===S.status)&&n.every(x=>S.search.includes(x)));i.sort((S,x)=>+(x.status==="Ready")-+(S.status==="Ready")||(A.get(S.c.id)??q)-(A.get(x.c.id)??q)),u=Math.max(0,Math.min(u,Math.ceil(i.length/q)-1));const v=u*q,y=i.slice(v,v+q);p.innerHTML=y.map(B).join("")||"<button data-archive-reset>No matches · Clear filters</button>",p.scrollTop=0,l.disabled=!v,a.disabled=v+q>=i.length,r.querySelector("[role=status]").textContent=i.length?`${v+1}–${v+y.length} of ${i.length} cards`:"No cards"}function R(n){const i=d.find(y=>y.c.id===n);if(!i){e.close();return}r.hidden=!0,h.hidden=f.hidden=!1,h.innerHTML=G(i,!!c&&$(t.state,"questboard")),h.scrollTop=0,f.focus({preventScroll:!0}),f.onclick=()=>{r.hidden=!1,h.hidden=f.hidden=!0,w(),p.scrollTop=b;const y=p.querySelector(`[data-card-key="${n}"]`);(y??m).focus({preventScroll:!0}),y?.scrollIntoView({block:"nearest"})};const v=h.querySelector("[data-archive-board]");v&&i.goal&&c&&(v.onclick=()=>$(t.state,"questboard")&&c(!1,i.goal.id,()=>{e.open&&(d=T(t.state,s),R(n),h.querySelector("[data-archive-board]")?.focus())}))}p.onclick=n=>{const i=n.target.closest("button");i&&(i.dataset.cardKey?(b=p.scrollTop,R(i.dataset.cardKey)):(g.value=C.value=m.value="",w(),m.focus()))},m.oninput=g.onchange=C.onchange=()=>{u=0,w()},l.onclick=()=>{u--,w()},a.onclick=()=>{u++,w()},e.querySelector("[data-archive-close]").onclick=()=>e.close(),e.onkeydown=n=>n.stopPropagation(),e.onclose=()=>{e.remove(),!k?.isConnected&&!s&&document.querySelector(".open-card-archive")?.focus()},w(),document.body.append(e),e.showModal()}export{vt as openCardArchive};
