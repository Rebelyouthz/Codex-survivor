import{o as g,s as v,av as G,I,aw as W,ax as U}from"./progression-dzbetBip.js";import{r as x,m as P,a as z}from"./medallions-CfRO0F4g.js";import{bV as D,bL as N,bW as F,P as J}from"./huntLedger-CweWiFtv.js";import{p as K,t as Q}from"./goods-OPpqZpnQ.js";import{g as X}from"./outfit-DEOPBaqm.js";import{G as Y}from"./equipment-DPfNDyvP.js";import{l as L}from"./rewards-Bm4ZJ4hU.js";import"./farStations-Bowx6KZG.js";import"./crewLessons-BwYJfaCB.js";import"./voyageSites-BWFZJsxG.js";import"./breakfast-CUwvJ-LC.js";import"./pets-Bchcdqdr.js";import"./woundTrack-DmJvgW5Q.js";import"./combat-Do5vX9q0.js";import"./afterRoutes-JsD9KjoT.js";import"./ringbreaker-CA12SDn9.js";import"./bossFootwork-Cj7AMIDs.js";import"./feats-pU7QmrzK.js";import"./urns-Ci8EOxuL.js";import"./logStamps-yKUNGqYj.js";import"./housePlate-KJAZnuzu.js";const Z={coins:"coins",tokens:"tokens",parts:"precision parts",weave:"weave",alloy:"alloy",couplings:"fitting kits",essence:"essence"};function q(r){if(r.kind==="arm"){const d=D(r.id),y=N(d.id)?"Manual":F(d.id)?"Environment":"Auto";return{label:d.title,tag:d.rarity+" · "+y,text:d.description+(N(d.id)?" Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.":""),key:d.id}}if(r.kind==="item"){const d=r.id,y=K(d)?.slot??I[d].slot;return{label:I[d].label,tag:r.rarity+" · "+y,text:J(d)?X(d,r.rarity):Q(d,Y.edge),key:d}}const p=Z[r.kind];return{label:r.amount+" "+(r.amount===1?p.replace(/s$/,""):p),tag:"Camp supply",key:r.kind,text:""}}const E=(r,p)=>r.ledger.claimed.includes(p.id),T=(r,p)=>Math.min(1,p.read(r)/p.target);function ye(r,p,d,y,O,A){if(document.querySelector("dialog.quest-wall"))return;const i=document.createElement("dialog");i.className="quest-wall",i.setAttribute("aria-labelledby","quest-wall-title");const B=g.find(a=>a.id===O)??g.find(a=>a.id===r.state.ledger.tracked);let h=B?.sheet??(x(r.state).length?v.length:0),m=B?.id??"",w=!1,C=!1,k=!1,b="",S=!1;const R=a=>h===v.length?x(a):g.filter(e=>e.sheet===h);function j(a,e){const t=E(a,e),s=!t&&T(a,e)===1,l=t?"earned":s?"ready":"open",c=t?"Earned":s?"Claim":Math.min(e.read(a),e.target)+" / "+e.target,n=a.ledger.tracked===e.id;return`<button data-goal="${e.id}" ${n?"data-pinned":""} aria-label="${n?"Tracked · ":""}${e.title} · ${c}" data-rank="${l}"
      aria-pressed="${m===e.id}" style="--pct:${T(a,e)*100}%">
      ${P(e)}<span class="quest-row"><b>${e.title}</b><small>${e.task}</small>
      <em>${c} · ${q(e.prize).label}</em></span></button>`}function H(a,e){const t=E(a,e),s=t?e.target:Math.min(e.target,e.read(a)),l=s>=e.target,c=q(e.prize),n=a.ledger.featured===e.id,u=a.ledger.tracked===e.id,o=z(a).find(M=>M.goals.includes(e)),f=o?.goals.find(M=>M!==e);return`<article class="quest-record ${S?"new-seal":""}">
      <div class="quest-copy">
      <div class="quest-heading">${P(e)}<div>
      <small>${t?"Medal earned":l?"Complete":v[e.sheet]} &nbsp;·&nbsp; ${s} / ${e.target}</small>
      <h3>${e.title}</h3></div></div>
      <p>${e.task}</p>
      <div class="quest-line"><i style="width:${100*s/e.target}%"></i></div>
      <div class="quest-gift"><span>${L(c.key)}</span><div><small>${c.tag}</small><b>${c.label}</b></div></div>
      ${c.text?'<p class="quest-description">'+c.text+"</p>":""}
      ${o&&f?`<button class="quest-pair" data-partner="${f.id}">
        ${P(f)}<span><small>${o.title} · ${o.earned?"Earned":o.count+" / 2"}</small>
        Pair with ${f.title} ›</span></button>`:""}
      ${!t&&!l&&e.sheet===0?"<small>Story hunts count when you return to camp.</small>":""}
      ${!t&&l&&u?'<button data-board="track" aria-pressed="true">Stop tracking</button>':""}
      </div>
      ${t?`<button data-board="feature" ${n?"disabled":""}>${n?"On your profile":"Show on profile"}</button>`:l?'<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>':`<button data-board="track" aria-pressed="${u}">${u?"Stop tracking":"Track challenge"}</button>`}
    </article>`}function V(a){const e=a.ledger.market,t=r.buildInfo("shop").completed,s=W[e],l=t?G(a):[],c=(n,u,o)=>`<span class="${n>=u?"met":""}">${Math.min(n,u)} / ${u} ${o}</span>`;return`<section class="quest-bazaar"><div class="quest-permit">
      <small>Trading Post · Rank ${e} / 3</small>
      <h3>${s?s.title:"The vault"}</h3>
      <p>${e===0?"Open the night counter for rare weapon parts and supplies.":e===1?"The next rank adds epic parts and fitting kits.":e===2?"The final rank adds legendary Nightglass gear.":"All four stalls are open."}</p>
      ${s?`<div class="quest-requirements">
        <span class="${t?"met":""}">${t?"Trading Post built":"Build the Trading Post"}</span>
        ${c(a.ledger.claimed.length,s.medals,"medals")}
        ${s.victories?c(a.stats.victories,s.victories,"wins"):""}</div>
        <button data-upgrade="${e+1}" class="quest-claim"
          ${!t||a.coins<s.cost||a.ledger.claimed.length<s.medals||a.stats.victories<s.victories?"disabled":""}>
          ${e?"Upgrade":"Unlock"} · ${s.cost} coins</button>`:""}
      </div>${l.length?"<p>One per stall. Stock changes with the next supply shipment.</p>":""}
      <div class="quest-stalls">${l.map(n=>{const u=q(n.prize),o=U(a,n.id);return`<article><div class="quest-gift"><span>${L(u.key)}</span><div><small>${u.tag}</small><b>${u.label}</b></div></div>
          <p>${u.text}</p><button data-buy="${n.id}" data-cycle="${a.workshop.sorties}"
            ${o||a.coins<n.price?"disabled":""}>${o?"Sold":"Buy · "+n.price+" coins"}</button></article>`}).join("")}</div></section>`}function $(a=!1,e=""){const t=r.state,s=x(t);h===v.length&&!s.length&&(h=g.find(o=>o.id===m)?.sheet??0);const l=R(t),c=l.find(o=>o.id===m)??l.find(o=>s.includes(o))??l.filter(o=>!E(t,o)).sort((o,f)=>T(t,f)-T(t,o))[0]??l[0];m=c.id;const n=a?0:i.querySelector(".quest-grid,.quest-bazaar")?.scrollTop??0;i.innerHTML=`<header>
      <div><small>${p?t.coins+" coins":t.ledger.claimed.length+" / "+g.length+" medals"}</small>
      <h2 id="quest-wall-title">${p?"Black Market":"Challenge Board"}</h2></div>
      <button data-board="switch">${p?"Challenges":"Black Market"}</button>
      <button data-board="close" aria-label="Close">×</button></header>
      ${p?V(t):`<nav aria-label="Challenge categories">
        ${[...v,"Ready "+s.length].map((o,f)=>`<button data-shelf="${f}" aria-pressed="${f===h}"
          ${f===v.length&&!s.length?"disabled":""}>${o}</button>`).join("")}
        <button data-board="layout" aria-label="Show ${k?"medals":"list"}">${k?"▦":"☰"}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-atlas"><div class="quest-grid ${k?"quest-rows":""}">${l.map(o=>j(t,o)).join("")}</div></div>
        ${H(t,c)}</section>`}
      <div class="quest-status" role="status">${b}</div>`,i.querySelector(".quest-grid,.quest-bazaar").scrollTop=n;const u=e?i.querySelector(e):void 0;(u&&!u.disabled?u:i.querySelector('[data-board="close"]'))?.focus({preventScroll:!0}),a&&i.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"}),S=!1}i.onkeydown=a=>a.stopPropagation(),i.oncancel=a=>{w&&a.preventDefault()},i.onclick=async a=>{a.stopPropagation();const e=a.target.closest("button");if(!e||e.disabled)return;const t=e.dataset;if(b="",!w){if(t.board==="close")return i.close();if(!C){if(t.partner){const s=g.find(l=>l.id===t.partner);m=s.id,h=s.sheet,$(!0,"[data-goal][aria-pressed=true]");return}if(t.board==="switch"){p=!p,$(!0,"[data-board=switch]");return}if(t.board==="layout"){k=!k,$(!0,"[data-board=layout]");return}if(t.shelf!==void 0){h=Number(t.shelf),m="",$(!0,"[data-shelf][aria-pressed=true]");return}if(t.goal){m=t.goal,$(!1,"[data-goal][aria-pressed=true]");return}try{if(t.board==="track"){const s=m!==r.state.ledger.tracked;r.trackChallenge(s?m:"")&&(b=s?"Tracked in the field":"Tracking stopped")}else if(t.board==="collect"){const s=g.find(l=>l.id===m);if(r.claimChallenge(m)){if(A){w=!0,e.disabled=!0,e.textContent="Saving…";let l=!1,c=0;try{l=await Promise.race([A(),new Promise(n=>{c=window.setTimeout(()=>n(!1),6e3)})])}catch{}finally{clearTimeout(c),w=!1}if(!i.open)return;if(!l){C=!0,e.textContent="Save not confirmed",i.querySelector("[data-board=close]")?.focus(),i.querySelector(".quest-status").textContent="Close this board to check your save.";return}}b="Received · "+q(s.prize).label,S=!0,h=s.sheet}}else if(t.board==="feature"&&r.featureChallenge(m))b="Profile medal changed";else if(t.upgrade&&r.openMarket(Number(t.upgrade)))b="Market rank "+r.state.ledger.market+" opened";else if(t.buy){const s=G(r.state).find(l=>l.id===t.buy);s&&r.buyMarket(t.buy,Number(t.cycle))&&(b="Purchased · "+q(s.prize).label)}b?d():b="That offer is no longer available."}catch{b="Could not save. Check device storage and try again."}$(S,t.board==="track"?"[data-board=track]":"[data-goal][aria-pressed=true]")}}},i.onclose=()=>{i.remove(),C&&document.querySelector("dialog.card-archive[open]")?.close(),y()},document.body.append(i),$(),i.showModal(),p||i.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"})}export{ye as openBoard};
