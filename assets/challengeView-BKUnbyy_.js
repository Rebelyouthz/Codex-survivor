import{d4 as $,c4 as w,d5 as S,d6 as L,cV as x,C as O,I as E,aq as R,d7 as j,d8 as z}from"./progression-BBCUQ8wo.js";import{e as M,l as P,m as A}from"./rewards-BCum3tnL.js";import{p as H,d as U}from"./goods-Jtt2AHww.js";import{a1 as V,E as W}from"./outfit-C53iPRpf.js";import"./woundTrack-DaWNOo3W.js";import"./ringbreaker-A-Uj7R_o.js";import"./bossFootwork-Cj7AMIDs.js";import"./urns-Ci8EOxuL.js";const D={coins:"coins",tokens:"tokens",parts:"precision parts",weave:"weave",alloy:"alloy",couplings:"couplings",essence:"essence"};function k(l){if(l.kind==="arm"){const o=L(l.id),g=x(o.id)?"Manual":O(o.id)?"Environment":"Auto";return{label:o.title,tag:o.rarity+" · "+g,text:o.description+(x(o.id)?" Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.":""),key:o.id}}if(l.kind==="item"){const o=l.id,g=H(o)?.slot??E[o].slot;return{label:E[o].label,tag:l.rarity+" · "+g,text:R(o)?V(o,l.rarity):U(o,W.edge),key:o}}const d=D[l.kind];return{label:l.amount+" "+(l.amount===1?d.replace(/s$/,""):d),tag:"Camp supply",key:l.kind,text:""}}const T=(l,d)=>l.ledger.claimed.includes(d.id),C=(l,d)=>Math.min(1,d.read(l)/d.target);function ee(l,d,o,g){if(document.querySelector("dialog.quest-wall"))return;const n=document.createElement("dialog");n.className="quest-wall",n.setAttribute("aria-labelledby","quest-wall-title");let h=M(l.state).length?$.length:0,b="",v=!1,m="",q=!1;const B=a=>h===$.length?M(a):w.filter(e=>e.sheet===h);function N(a,e){const t=T(a,e),s=!t&&C(a,e)===1,i=t?"earned":s?"ready":"open",c=t?"Earned":s?"Claim":Math.min(e.read(a),e.target)+" / "+e.target;return`<button data-goal="${e.id}" aria-label="${e.title} · ${c}" data-rank="${i}"
      aria-pressed="${b===e.id}" style="--pct:${C(a,e)*100}%">
      ${A(e)}<span class="quest-row"><b>${e.title}</b><small>${e.task}</small>
      <em>${c} · ${k(e.prize).label}</em></span></button>`}function G(a,e){const t=T(a,e),s=t?e.target:Math.min(e.target,e.read(a)),i=s>=e.target,c=k(e.prize),u=a.ledger.featured===e.id;return`<article class="quest-record ${q?"new-seal":""}">
      <div class="quest-heading">${A(e)}<div>
      <small>${t?"Medal earned":i?"Complete":$[e.sheet]} &nbsp;·&nbsp; ${s} / ${e.target}</small>
      <h3>${e.title}</h3></div></div>
      <p>${e.task}</p>
      <div class="quest-line"><i style="width:${100*s/e.target}%"></i></div>
      <div class="quest-gift"><span>${P(c.key)}</span><div><small>${c.tag}</small><b>${c.label}</b></div></div>
      ${c.text?'<p class="quest-description">'+c.text+"</p>":""}
      ${t?`<button data-board="feature" ${u?"disabled":""}>${u?"On your profile":"Show on profile"}</button>`:i?'<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>':`<small>${e.sheet===0?"Story hunts count when you return to camp.":e.prize.kind==="arm"?"Claim to add this card to future level-ups.":"Complete this goal to claim the prize."}</small>`}
    </article>`}function I(a){const e=a.ledger.market,t=l.buildInfo("shop").completed,s=j[e],i=t?S(a):[],c=(u,p,r)=>`<span class="${u>=p?"met":""}">${Math.min(u,p)} / ${p} ${r}</span>`;return`<section class="quest-bazaar"><div class="quest-permit">
      <small>Trading Post · Rank ${e} / 3</small>
      <h3>${s?s.title:"The vault"}</h3>
      <p>${e===0?"Open the night counter for rare weapon parts and supplies.":e===1?"The next rank adds epic parts and couplings.":e===2?"The final rank adds legendary Nightglass gear.":"All four stalls are open."}</p>
      ${s?`<div class="quest-requirements">
        <span class="${t?"met":""}">${t?"Trading Post built":"Build the Trading Post"}</span>
        ${c(a.ledger.claimed.length,s.medals,"medals")}
        ${s.victories?c(a.stats.victories,s.victories,"wins"):""}</div>
        <button data-upgrade="${e+1}" class="quest-claim"
          ${!t||a.coins<s.cost||a.ledger.claimed.length<s.medals||a.stats.victories<s.victories?"disabled":""}>
          ${e?"Upgrade":"Unlock"} · ${s.cost} coins</button>`:""}
      </div>${i.length?"<p>One per stall. Stock changes with the next supply shipment.</p>":""}
      <div class="quest-stalls">${i.map(u=>{const p=k(u.prize),r=z(a,u.id);return`<article><div class="quest-gift"><span>${P(p.key)}</span><div><small>${p.tag}</small><b>${p.label}</b></div></div>
          <p>${p.text}</p><button data-buy="${u.id}" data-cycle="${a.workshop.sorties}"
            ${r||a.coins<u.price?"disabled":""}>${r?"Sold":"Buy · "+u.price+" coins"}</button></article>`}).join("")}</div></section>`}function f(a=!1,e=""){const t=l.state,s=M(t);h===$.length&&!s.length&&(h=w.find(r=>r.id===b)?.sheet??0);const i=B(t),c=i.find(r=>r.id===b)??i.find(r=>s.includes(r))??i.filter(r=>!T(t,r)).sort((r,y)=>C(t,y)-C(t,r))[0]??i[0];b=c.id;const u=a?0:n.querySelector(".quest-grid,.quest-bazaar")?.scrollTop??0;n.innerHTML=`<header>
      <div><small>${d?t.coins+" coins":t.ledger.claimed.length+" / "+w.length+" medals"}</small>
      <h2 id="quest-wall-title">${d?"Black Market":"Challenge Board"}</h2></div>
      <button data-board="switch">${d?"Challenges":"Black Market"}</button>
      <button data-board="close" aria-label="Close">×</button></header>
      ${d?I(t):`<nav aria-label="Challenge categories">
        ${[...$,"Ready "+s.length].map((r,y)=>`<button data-shelf="${y}" aria-pressed="${y===h}"
          ${y===$.length&&!s.length?"disabled":""}>${r}</button>`).join("")}
        <button data-board="layout" aria-label="Show ${v?"medals":"list"}">${v?"▦":"☰"}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-grid ${v?"quest-rows":""}">${i.map(r=>N(t,r)).join("")}</div>
        ${G(t,c)}</section>`}
      <div class="quest-status" role="status">${m}</div>`,n.querySelector(".quest-grid,.quest-bazaar").scrollTop=u;const p=e?n.querySelector(e):void 0;(p&&!p.disabled?p:n.querySelector('[data-board="close"]'))?.focus({preventScroll:!0}),a&&n.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"}),q=!1}n.onkeydown=a=>a.stopPropagation(),n.onclick=a=>{a.stopPropagation();const e=a.target.closest("button");if(!e||e.disabled)return;const t=e.dataset;if(m="",t.board==="close")return n.close();if(t.board==="switch"){d=!d,f(!0,"[data-board=switch]");return}if(t.board==="layout"){v=!v,f(!0,"[data-board=layout]");return}if(t.shelf!==void 0){h=Number(t.shelf),b="",f(!0,"[data-shelf][aria-pressed=true]");return}if(t.goal){b=t.goal,f(!1,"[data-goal][aria-pressed=true]");return}try{if(t.board==="collect"){const s=w.find(i=>i.id===b);l.claimChallenge(b)&&(m="Received · "+k(s.prize).label,q=!0,h=s.sheet)}else if(t.board==="feature"&&l.featureChallenge(b))m="Profile medal changed";else if(t.upgrade&&l.openMarket(Number(t.upgrade)))m="Market rank "+l.state.ledger.market+" opened";else if(t.buy){const s=S(l.state).find(i=>i.id===t.buy);s&&l.buyMarket(t.buy,Number(t.cycle))&&(m="Purchased · "+k(s.prize).label)}m?o():m="That offer is no longer available."}catch{m="Could not save. Check device storage and try again."}f(q,"[data-goal][aria-pressed=true]")},n.onclose=()=>{n.remove(),g()},document.body.append(n),f(),n.showModal()}export{ee as openBoard};
