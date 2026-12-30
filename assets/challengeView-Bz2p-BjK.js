import{r as x,b as E,d as V,m as A,p as W}from"./honours-U4R-_ldS.js";import{C as $,s as g,ar as G,I,as as D,at as F}from"./progression-bJsWKakJ.js";import{bZ as Q,bP as N,b_ as Z,Q as _}from"./huntLedger-DpPA4RfC.js";import{p as J,t as K}from"./goods-DPiTvNyF.js";import{g as X}from"./outfit-DiNbs1ei.js";import{G as Y}from"./equipment-DlF2HClU.js";import{l as z}from"./rewards-Dn8in7_w.js";import"./farStations-Bowx6KZG.js";import"./crewLessons-BwYJfaCB.js";import"./voyageSites-BWFZJsxG.js";import"./breakfast-CUwvJ-LC.js";import"./pets-Bchcdqdr.js";import"./woundTrack-CWUl3rF_.js";import"./combat-DJQsqI8o.js";import"./afterRoutes-JsD9KjoT.js";import"./ringbreaker-CA12SDn9.js";import"./bossFootwork-Cj7AMIDs.js";import"./feats-pU7QmrzK.js";import"./urns-Ci8EOxuL.js";import"./logStamps-yKUNGqYj.js";import"./housePlate-KJAZnuzu.js";function k(i){if(i.kind==="arm"){const s=Q(i.id),v=N(s.id)?"Manual":Z(s.id)?"Environment":"Auto";return{label:s.title,tag:s.rarity+" · "+v,text:s.description+(N(s.id)?" Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.":""),key:s.id}}if(i.kind==="item"){const s=i.id,v=J(s)?.slot??I[s].slot;return{label:I[s].label,tag:i.rarity+" · "+v,text:_(s)?X(s,i.rarity):K(s,Y.edge),key:s}}return{...V(i),tag:"Camp supply",text:""}}const T=(i,s)=>i.ledger.claimed.includes(s.id),q=(i,s)=>Math.min(1,s.read(i)/s.target);function ke(i,s,v,R,L,P){if(document.querySelector("dialog.quest-wall"))return;const n=document.createElement("dialog");n.className="quest-wall",n.setAttribute("aria-labelledby","quest-wall-title");const B=$.find(a=>a.id===L)??$.find(a=>a.id===i.state.ledger.tracked);let f=B?.sheet??(x(i.state).length?g.length:0),m=B?.id??"",w=!1,C=!1,y=!1,b="",S=!1;const O=a=>f===g.length?x(a):$.filter(e=>e.sheet===f);function j(a,e){const t=T(a,e),r=!t&&q(a,e)===1,o=t?"earned":r?"ready":"open",d=t?"Earned":r?"Claim":Math.min(e.read(a),e.target)+" / "+e.target,c=a.ledger.tracked===e.id;return`<button data-goal="${e.id}" ${c?"data-pinned":""} aria-label="${c?"Tracked · ":""}${e.title} · ${d}" data-rank="${o}"
      aria-pressed="${m===e.id}" style="--pct:${q(a,e)*100}%">
      ${A(e)}<span class="quest-row"><b>${e.title}</b><small>${e.task}</small>
      <em>${d} · ${k(e.prize).label}</em></span></button>`}function H(a,e){const t=T(a,e),r=t?e.target:Math.min(e.target,e.read(a)),o=r>=e.target,d=k(e.prize),c=a.ledger.featured===e.id,u=a.ledger.tracked===e.id,l=E(a).find(M=>M.goals.includes(e)),p=l?.goals.find(M=>M!==e);return`<article class="quest-record ${S?"new-seal":""}">
      <div class="quest-copy">
      <div class="quest-heading">${A(e)}<div>
      <small>${t?"Medal earned":o?"Complete":g[e.sheet]} &nbsp;·&nbsp; ${r} / ${e.target}</small>
      <h3>${e.title}</h3></div></div>
      <p>${e.task}</p>
      <div class="quest-line"><i style="width:${100*r/e.target}%"></i></div>
      <div class="quest-gift"><span>${z(d.key)}</span><div><small>${d.tag}</small><b>${d.label}</b></div></div>
      ${d.text?'<p class="quest-description">'+d.text+"</p>":""}
      ${l&&p?`<button class="quest-pair" data-badge="${l.earned?"earned":"open"}" data-partner="${p.id}">
        ${W(l)}<span><small>${l.title} · ${l.earned?"Badge earned":l.count+" / 2"}</small>
        Pair with ${p.title} · ${T(a,p)?"Claimed":q(a,p)===1?"Ready":p.read(a)+" / "+p.target} ›</span></button>`:""}
      ${!t&&!o&&e.sheet===0?"<small>Story hunts count when you return to camp.</small>":""}
      ${!t&&o&&u?'<button data-board="track" aria-pressed="true">Stop tracking</button>':""}
      </div>
      ${t?`<button data-board="feature" ${c?"disabled":""}>${c?"On your profile":"Show on profile"}</button>`:o?'<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>':`<button data-board="track" aria-pressed="${u}">${u?"Stop tracking":"Track challenge"}</button>`}
    </article>`}function U(a){const e=a.ledger.market,t=i.buildInfo("shop").completed,r=D[e],o=t?G(a):[],d=(c,u,l)=>`<span class="${c>=u?"met":""}">${Math.min(c,u)} / ${u} ${l}</span>`;return`<section class="quest-bazaar"><div class="quest-permit">
      <small>Trading Post · Rank ${e} / 3</small>
      <h3>${r?r.title:"The vault"}</h3>
      <p>${e===0?"Open the night counter for rare weapon parts and supplies.":e===1?"The next rank adds epic parts and fitting kits.":e===2?"The final rank adds legendary Nightglass gear.":"All four stalls are open."}</p>
      ${r?`<div class="quest-requirements">
        <span class="${t?"met":""}">${t?"Trading Post built":"Build the Trading Post"}</span>
        ${d(a.ledger.claimed.length,r.medals,"medals")}
        ${r.victories?d(a.stats.victories,r.victories,"wins"):""}</div>
        <button data-upgrade="${e+1}" class="quest-claim"
          ${!t||a.coins<r.cost||a.ledger.claimed.length<r.medals||a.stats.victories<r.victories?"disabled":""}>
          ${e?"Upgrade":"Unlock"} · ${r.cost} coins</button>`:""}
      </div>${o.length?"<p>One per stall. Stock changes with the next supply shipment.</p>":""}
      <div class="quest-stalls">${o.map(c=>{const u=k(c.prize),l=F(a,c.id);return`<article><div class="quest-gift"><span>${z(u.key)}</span><div><small>${u.tag}</small><b>${u.label}</b></div></div>
          <p>${u.text}</p><button data-buy="${c.id}" data-cycle="${a.workshop.sorties}"
            ${l||a.coins<c.price?"disabled":""}>${l?"Sold":"Buy · "+c.price+" coins"}</button></article>`}).join("")}</div></section>`}function h(a=!1,e=""){const t=i.state,r=x(t);f===g.length&&!r.length&&(f=$.find(l=>l.id===m)?.sheet??0);const o=O(t),d=o.find(l=>l.id===m)??o.find(l=>r.includes(l))??o.filter(l=>!T(t,l)).sort((l,p)=>q(t,p)-q(t,l))[0]??o[0];m=d.id;const c=a?0:n.querySelector(".quest-grid,.quest-bazaar")?.scrollTop??0;n.innerHTML=`<header>
      <div><small>${s?t.coins+" coins":t.ledger.claimed.length+" / "+$.length+" medals"}</small>
      <h2 id="quest-wall-title">${s?"Black Market":"Challenge Board"}</h2></div>
      <button data-board="switch">${s?"Challenges":"Black Market"}</button>
      <button data-board="close" aria-label="Close">×</button></header>
      ${s?U(t):`<nav aria-label="Challenge categories">
        ${[...g,"Ready "+r.length].map((l,p)=>`<button data-shelf="${p}" aria-pressed="${p===f}"
          ${p===g.length&&!r.length?"disabled":""}>${l}</button>`).join("")}
        <button data-board="layout" aria-label="Show ${y?"medals":"list"}">${y?"▦":"☰"}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-atlas"><div class="quest-grid ${y?"quest-rows":""}">${o.map(l=>j(t,l)).join("")}</div></div>
        ${H(t,d)}</section>`}
      <div class="quest-status" role="status">${b}</div>`,n.querySelector(".quest-grid,.quest-bazaar").scrollTop=c;const u=e?n.querySelector(e):void 0;(u&&!u.disabled?u:n.querySelector('[data-board="close"]'))?.focus({preventScroll:!0}),a&&n.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"}),S=!1}n.onkeydown=a=>a.stopPropagation(),n.oncancel=a=>{w&&a.preventDefault()},n.onclick=async a=>{a.stopPropagation();const e=a.target.closest("button");if(!e||e.disabled)return;const t=e.dataset;if(b="",!w){if(t.board==="close")return n.close();if(!C){if(t.partner){const r=$.find(o=>o.id===t.partner);m=r.id,f=r.sheet,h(!0,"[data-goal][aria-pressed=true]");return}if(t.board==="switch"){s=!s,h(!0,"[data-board=switch]");return}if(t.board==="layout"){y=!y,h(!0,"[data-board=layout]");return}if(t.shelf!==void 0){f=Number(t.shelf),m="",h(!0,"[data-shelf][aria-pressed=true]");return}if(t.goal){m=t.goal,h(!1,"[data-goal][aria-pressed=true]");return}try{if(t.board==="track"){const r=m!==i.state.ledger.tracked;i.trackChallenge(r?m:"")&&(b=r?"Tracked in the field":"Tracking stopped")}else if(t.board==="collect"){const r=$.find(o=>o.id===m);if(i.claimChallenge(m)){if(P){w=!0,e.disabled=!0,e.textContent="Saving…";let d=!1,c=0;try{d=await Promise.race([P(),new Promise(u=>{c=window.setTimeout(()=>u(!1),6e3)})])}catch{}finally{clearTimeout(c),w=!1}if(!n.open)return;if(!d){C=!0,e.textContent="Save not confirmed",n.querySelector("[data-board=close]")?.focus(),n.querySelector(".quest-status").textContent="Close this board to check your save.";return}}const o=E(i.state).find(d=>d.earned&&d.goals.includes(r));b="Received · "+k(r.prize).label+(o?" · Badge earned · "+o.title:""),S=!0,f=r.sheet}}else if(t.board==="feature"&&i.featureChallenge(m))b="Profile medal changed";else if(t.upgrade&&i.openMarket(Number(t.upgrade)))b="Market rank "+i.state.ledger.market+" opened";else if(t.buy){const r=G(i.state).find(o=>o.id===t.buy);r&&i.buyMarket(t.buy,Number(t.cycle))&&(b="Purchased · "+k(r.prize).label)}b?v():b="That offer is no longer available."}catch{b="Could not save. Check device storage and try again."}h(S,t.board==="track"?"[data-board=track]":"[data-goal][aria-pressed=true]")}}},n.onclose=()=>{n.remove(),C&&document.querySelector("dialog.card-archive[open]")?.close(),R()},document.body.append(n),h(),n.showModal(),s||n.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"})}export{ke as openBoard};
