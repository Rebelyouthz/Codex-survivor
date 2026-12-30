import{ap as g,as as v,dl as I,dm as V,d7 as N,dn as W,I as G,aw as z,dp as D,dq as F}from"./progression-BH2L_SW9.js";import{r as x,l as L,m as P,a as J}from"./rewards-D04P4wNE.js";import{p as K,d as Q}from"./goods-euzgRTKY.js";import{g as X}from"./outfit-8fDaJZFj.js";import{x as Y}from"./equipment-D60aRPeX.js";import"./crewLessons-BAvoYGQJ.js";import"./voyageSites-BFN0gpyY.js";import"./woundTrack-DdHIgvAZ.js";import"./afterRoutes-Bck9CHlv.js";import"./ringbreaker-CA12SDn9.js";import"./bossFootwork-Cj7AMIDs.js";import"./urns-Ci8EOxuL.js";const Z={coins:"coins",tokens:"tokens",parts:"precision parts",weave:"weave",alloy:"alloy",couplings:"fitting kits",essence:"essence"};function q(r){if(r.kind==="arm"){const d=V(r.id),y=N(d.id)?"Manual":W(d.id)?"Environment":"Auto";return{label:d.title,tag:d.rarity+" · "+y,text:d.description+(N(d.id)?" Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.":""),key:d.id}}if(r.kind==="item"){const d=r.id,y=K(d)?.slot??G[d].slot;return{label:G[d].label,tag:r.rarity+" · "+y,text:z(d)?X(d,r.rarity):Q(d,Y.edge),key:d}}const p=Z[r.kind];return{label:r.amount+" "+(r.amount===1?p.replace(/s$/,""):p),tag:"Camp supply",key:r.kind,text:""}}const E=(r,p)=>r.ledger.claimed.includes(p.id),T=(r,p)=>Math.min(1,p.read(r)/p.target);function ue(r,p,d,y,O,A){if(document.querySelector("dialog.quest-wall"))return;const o=document.createElement("dialog");o.className="quest-wall",o.setAttribute("aria-labelledby","quest-wall-title");const B=g.find(a=>a.id===O)??g.find(a=>a.id===r.state.ledger.tracked);let h=B?.sheet??(x(r.state).length?v.length:0),b=B?.id??"",w=!1,C=!1,k=!1,f="",S=!1;const R=a=>h===v.length?x(a):g.filter(e=>e.sheet===h);function j(a,e){const t=E(a,e),s=!t&&T(a,e)===1,l=t?"earned":s?"ready":"open",c=t?"Earned":s?"Claim":Math.min(e.read(a),e.target)+" / "+e.target,n=a.ledger.tracked===e.id;return`<button data-goal="${e.id}" ${n?"data-pinned":""} aria-label="${n?"Tracked · ":""}${e.title} · ${c}" data-rank="${l}"
      aria-pressed="${b===e.id}" style="--pct:${T(a,e)*100}%">
      ${P(e)}<span class="quest-row"><b>${e.title}</b><small>${e.task}</small>
      <em>${c} · ${q(e.prize).label}</em></span></button>`}function H(a,e){const t=E(a,e),s=t?e.target:Math.min(e.target,e.read(a)),l=s>=e.target,c=q(e.prize),n=a.ledger.featured===e.id,u=a.ledger.tracked===e.id,i=J(a).find(M=>M.goals.includes(e)),m=i?.goals.find(M=>M!==e);return`<article class="quest-record ${S?"new-seal":""}">
      <div class="quest-copy">
      <div class="quest-heading">${P(e)}<div>
      <small>${t?"Medal earned":l?"Complete":v[e.sheet]} &nbsp;·&nbsp; ${s} / ${e.target}</small>
      <h3>${e.title}</h3></div></div>
      <p>${e.task}</p>
      <div class="quest-line"><i style="width:${100*s/e.target}%"></i></div>
      <div class="quest-gift"><span>${L(c.key)}</span><div><small>${c.tag}</small><b>${c.label}</b></div></div>
      ${c.text?'<p class="quest-description">'+c.text+"</p>":""}
      ${i&&m?`<button class="quest-pair" data-partner="${m.id}">
        ${P(m)}<span><small>${i.title} · ${i.earned?"Earned":i.count+" / 2"}</small>
        Pair with ${m.title} ›</span></button>`:""}
      ${!t&&!l&&e.sheet===0?"<small>Story hunts count when you return to camp.</small>":""}
      ${!t&&l&&u?'<button data-board="track" aria-pressed="true">Stop tracking</button>':""}
      </div>
      ${t?`<button data-board="feature" ${n?"disabled":""}>${n?"On your profile":"Show on profile"}</button>`:l?'<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>':`<button data-board="track" aria-pressed="${u}">${u?"Stop tracking":"Track challenge"}</button>`}
    </article>`}function U(a){const e=a.ledger.market,t=r.buildInfo("shop").completed,s=D[e],l=t?I(a):[],c=(n,u,i)=>`<span class="${n>=u?"met":""}">${Math.min(n,u)} / ${u} ${i}</span>`;return`<section class="quest-bazaar"><div class="quest-permit">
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
      <div class="quest-stalls">${l.map(n=>{const u=q(n.prize),i=F(a,n.id);return`<article><div class="quest-gift"><span>${L(u.key)}</span><div><small>${u.tag}</small><b>${u.label}</b></div></div>
          <p>${u.text}</p><button data-buy="${n.id}" data-cycle="${a.workshop.sorties}"
            ${i||a.coins<n.price?"disabled":""}>${i?"Sold":"Buy · "+n.price+" coins"}</button></article>`}).join("")}</div></section>`}function $(a=!1,e=""){const t=r.state,s=x(t);h===v.length&&!s.length&&(h=g.find(i=>i.id===b)?.sheet??0);const l=R(t),c=l.find(i=>i.id===b)??l.find(i=>s.includes(i))??l.filter(i=>!E(t,i)).sort((i,m)=>T(t,m)-T(t,i))[0]??l[0];b=c.id;const n=a?0:o.querySelector(".quest-grid,.quest-bazaar")?.scrollTop??0;o.innerHTML=`<header>
      <div><small>${p?t.coins+" coins":t.ledger.claimed.length+" / "+g.length+" medals"}</small>
      <h2 id="quest-wall-title">${p?"Black Market":"Challenge Board"}</h2></div>
      <button data-board="switch">${p?"Challenges":"Black Market"}</button>
      <button data-board="close" aria-label="Close">×</button></header>
      ${p?U(t):`<nav aria-label="Challenge categories">
        ${[...v,"Ready "+s.length].map((i,m)=>`<button data-shelf="${m}" aria-pressed="${m===h}"
          ${m===v.length&&!s.length?"disabled":""}>${i}</button>`).join("")}
        <button data-board="layout" aria-label="Show ${k?"medals":"list"}">${k?"▦":"☰"}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-atlas"><div class="quest-grid ${k?"quest-rows":""}">${l.map(i=>j(t,i)).join("")}</div></div>
        ${H(t,c)}</section>`}
      <div class="quest-status" role="status">${f}</div>`,o.querySelector(".quest-grid,.quest-bazaar").scrollTop=n;const u=e?o.querySelector(e):void 0;(u&&!u.disabled?u:o.querySelector('[data-board="close"]'))?.focus({preventScroll:!0}),a&&o.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"}),S=!1}o.onkeydown=a=>a.stopPropagation(),o.oncancel=a=>{w&&a.preventDefault()},o.onclick=async a=>{a.stopPropagation();const e=a.target.closest("button");if(!e||e.disabled)return;const t=e.dataset;if(f="",!w){if(t.board==="close")return o.close();if(!C){if(t.partner){const s=g.find(l=>l.id===t.partner);b=s.id,h=s.sheet,$(!0,"[data-goal][aria-pressed=true]");return}if(t.board==="switch"){p=!p,$(!0,"[data-board=switch]");return}if(t.board==="layout"){k=!k,$(!0,"[data-board=layout]");return}if(t.shelf!==void 0){h=Number(t.shelf),b="",$(!0,"[data-shelf][aria-pressed=true]");return}if(t.goal){b=t.goal,$(!1,"[data-goal][aria-pressed=true]");return}try{if(t.board==="track"){const s=b!==r.state.ledger.tracked;r.trackChallenge(s?b:"")&&(f=s?"Tracked in the field":"Tracking stopped")}else if(t.board==="collect"){const s=g.find(l=>l.id===b);if(r.claimChallenge(b)){if(A){w=!0,e.disabled=!0,e.textContent="Saving…";let l=!1,c=0;try{l=await Promise.race([A(),new Promise(n=>{c=window.setTimeout(()=>n(!1),6e3)})])}catch{}finally{clearTimeout(c),w=!1}if(!o.open)return;if(!l){C=!0,e.textContent="Save not confirmed",o.querySelector("[data-board=close]")?.focus(),o.querySelector(".quest-status").textContent="Close this board to check your save.";return}}f="Received · "+q(s.prize).label,S=!0,h=s.sheet}}else if(t.board==="feature"&&r.featureChallenge(b))f="Profile medal changed";else if(t.upgrade&&r.openMarket(Number(t.upgrade)))f="Market rank "+r.state.ledger.market+" opened";else if(t.buy){const s=I(r.state).find(l=>l.id===t.buy);s&&r.buyMarket(t.buy,Number(t.cycle))&&(f="Purchased · "+q(s.prize).label)}f?d():f="That offer is no longer available."}catch{f="Could not save. Check device storage and try again."}$(S,t.board==="track"?"[data-board=track]":"[data-goal][aria-pressed=true]")}}},o.onclose=()=>{o.remove(),C&&document.querySelector("dialog.card-archive[open]")?.close(),y()},document.body.append(o),$(),o.showModal(),p||o.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"})}export{ue as openBoard};
