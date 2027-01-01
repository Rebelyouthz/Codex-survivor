import{a as q,d as I,r as F,e as Q,m as N,p as Z}from"./honours-CE9vVfX4.js";import{C as g,s as y,at as z,e as R,I as H,au as _,av as J}from"./progression-BrNKReCb.js";import{bZ as K,bP as L,b_ as X,Q as Y}from"./huntLedger-1N4AVxK1.js";import{p as ee,t as te}from"./goods-DeOBKNDu.js";import{g as ae}from"./outfit-KPsxNqv3.js";import{G as re}from"./equipment-BiIpJ0RF.js";import{l as O}from"./rewards-CuhzgjYb.js";import"./farStations-Bowx6KZG.js";import"./crewLessons-BwYJfaCB.js";import"./voyageSites-BWFZJsxG.js";import"./breakfast-CUwvJ-LC.js";import"./pets-Bchcdqdr.js";import"./woundTrack-DLaJYLUT.js";import"./combat-BHLSlKDQ.js";import"./afterRoutes-JsD9KjoT.js";import"./ringbreaker-2T-UbSNc.js";import"./bossFootwork-Cj7AMIDs.js";import"./feats-pU7QmrzK.js";import"./urns-Ci8EOxuL.js";import"./logStamps-yKUNGqYj.js";import"./housePlate-KJAZnuzu.js";function w(s,n=!1){if(s.kind==="arm"){const p=K(s.id),v=L(p.id)?"Manual":X(p.id)?"Environment":"Auto";return{label:p.title,tag:p.rarity+" · "+v,text:p.description+(n&&L(p.id)?" Leave a holster open in Gear → Weapons, or pick Third Holster from level 5.":""),key:p.id}}if(s.kind==="item"){const p=s.id,v=ee(p)?.slot??H[p].slot;return{label:H[p].label,tag:s.rarity+" · "+v,text:Y(p)?ae(p,s.rarity):te(p,re.edge),key:p}}return{...Q(s),tag:"Camp supply",text:""}}const x=(s,n)=>s.ledger.claimed.includes(n.id),S=(s,n)=>Math.min(1,n.read(s)/n.target);function Ce(s,n,p,v,j,G){const C=t=>R(s.state,t?"shop":"questboard");if(!C(n)){v();return}if(document.querySelector("dialog.quest-wall"))return;const o=document.createElement("dialog");o.className="quest-wall",o.setAttribute("aria-labelledby","quest-wall-title");const P=t=>F(t).filter(e=>q(t,e.id)),A=g.find(t=>t.id===j&&q(s.state,t.id))??g.find(t=>t.id===s.state.ledger.tracked&&q(s.state,t.id));let h=A?.sheet??(P(s.state).length?y.length:0),f=A?.id??"",T=!1,B=!1,k=!1,m="",M=!1;const U=t=>h===y.length?P(t):g.filter(e=>e.sheet===h&&q(t,e.id));function V(t,e){const a=x(t,e),r=!a&&S(t,e)===1,i=a?"earned":r?"ready":"open",d=a?"Earned":r?"Claim":Math.min(e.read(t),e.target)+" / "+e.target,c=t.ledger.tracked===e.id;return`<button data-goal="${e.id}" ${c?"data-pinned":""} aria-label="${c?"Tracked · ":""}${e.title} · ${d}" data-rank="${i}"
      aria-pressed="${f===e.id}" style="--pct:${S(t,e)*100}%">
      ${N(e)}<span class="quest-row"><b>${e.title}</b><small>${e.task}</small>
      <em>${d} · ${w(e.prize).label}</em></span></button>`}function W(t,e){const a=x(t,e),r=a?e.target:Math.min(e.target,e.read(t)),i=r>=e.target,d=w(e.prize,R(t,"stash")),c=t.ledger.featured===e.id,u=t.ledger.tracked===e.id,l=I(t).find(E=>E.goals.includes(e)),b=l?.goals.find(E=>E!==e);return`<article class="quest-record ${M?"new-seal":""}">
      <div class="quest-copy">
      <div class="quest-heading">${N(e)}<div>
      <small>${a?"Medal earned":i?"Complete":y[e.sheet]} &nbsp;·&nbsp; ${r} / ${e.target}</small>
      <h3>${e.title}</h3></div></div>
      <p>${e.task}</p>
      <div class="quest-line"><i style="width:${100*r/e.target}%"></i></div>
      <div class="quest-gift"><span>${O(d.key)}</span><div><small>${d.tag}</small><b>${d.label}</b></div></div>
      ${d.text?'<p class="quest-description">'+d.text+"</p>":""}
      ${l&&b?`<button class="quest-pair" data-badge="${l.earned?"earned":"open"}" data-partner="${b.id}">
        ${Z(l)}<span><small>${l.title} · ${l.earned?"Badge earned":l.count+" / 2"}</small>
        Pair with ${b.title} · ${x(t,b)?"Claimed":S(t,b)===1?"Ready":b.read(t)+" / "+b.target} ›</span></button>`:""}
      ${!a&&!i&&e.sheet===0?"<small>Story hunts count when you return to camp.</small>":""}
      ${!a&&i&&u?'<button data-board="track" aria-pressed="true">Stop tracking</button>':""}
      </div>
      ${a?`<button data-board="feature" ${c?"disabled":""}>${c?"On your profile":"Show on profile"}</button>`:i?'<button class="quest-claim" data-board="collect">Claim medal &amp; prize</button>':`<button data-board="track" aria-pressed="${u}">${u?"Stop tracking":"Track challenge"}</button>`}
    </article>`}function D(t){const e=t.ledger.market,a=s.buildInfo("shop").completed,r=_[e],i=a?z(t):[],d=(c,u,l)=>`<span class="${c>=u?"met":""}">${Math.min(c,u)} / ${u} ${l}</span>`;return`<section class="quest-bazaar"><div class="quest-permit">
      <small>Trading Post · Rank ${e} / 3</small>
      <h3>${r?r.title:"The vault"}</h3>
      <p>${e===0?"Open the night counter for rare weapon parts and supplies.":e===1?"The next rank adds epic parts and fitting kits.":e===2?"The final rank adds legendary Nightglass gear.":"All four stalls are open."}</p>
      ${r?`<div class="quest-requirements">
        <span class="${a?"met":""}">${a?"Trading Post built":"Build the Trading Post"}</span>
        ${d(t.ledger.claimed.length,r.medals,"medals")}
        ${r.victories?d(t.stats.victories,r.victories,"wins"):""}</div>
        <button data-upgrade="${e+1}" class="quest-claim"
          ${!a||t.coins<r.cost||t.ledger.claimed.length<r.medals||t.stats.victories<r.victories?"disabled":""}>
          ${e?"Upgrade":"Unlock"} · ${r.cost} coins</button>`:""}
      </div>${i.length?"<p>One per stall. Stock changes with the next supply shipment.</p>":""}
      <div class="quest-stalls">${i.map(c=>{const u=w(c.prize),l=J(t,c.id);return`<article><div class="quest-gift"><span>${O(u.key)}</span><div><small>${u.tag}</small><b>${u.label}</b></div></div>
          <p>${u.text}</p><button data-buy="${c.id}" data-cycle="${t.workshop.sorties}"
            ${l||t.coins<c.price?"disabled":""}>${l?"Sold":"Buy · "+c.price+" coins"}</button></article>`}).join("")}</div></section>`}function $(t=!1,e=""){const a=s.state,r=P(a);h===y.length&&!r.length&&(h=g.find(l=>l.id===f)?.sheet??0);const i=U(a),d=i.find(l=>l.id===f)??i.find(l=>r.includes(l))??i.filter(l=>!x(a,l)).sort((l,b)=>S(a,b)-S(a,l))[0]??i[0];f=d?.id??"";const c=t?0:o.querySelector(".quest-grid,.quest-bazaar")?.scrollTop??0;o.innerHTML=`<header>
      <div><small>${n?a.coins+" coins":a.ledger.claimed.length+" / "+g.length+" medals"}</small>
      <h2 id="quest-wall-title">${n?"Black Market":"Challenge Board"}</h2></div>
      ${C(!n)?`<button data-board="switch">${n?"Challenges":"Black Market"}</button>`:""}
      <button data-board="close" aria-label="Close">×</button></header>
      ${n?D(a):`<nav aria-label="Challenge categories">
        ${[...y,"Ready "+r.length].map((l,b)=>`<button data-shelf="${b}" aria-pressed="${b===h}"
          ${b===y.length&&!r.length?"disabled":""}>${l}</button>`).join("")}
        <button data-board="layout" aria-label="Show ${k?"medals":"list"}">${k?"▦":"☰"}</button>
      </nav>
      <section class="quest-book">
        <div class="quest-atlas"><div class="quest-grid ${k?"quest-rows":""}">${i.map(l=>V(a,l)).join("")}</div></div>
        ${W(a,d)}</section>`}
      <div class="quest-status" role="status">${m}</div>`,o.querySelector(".quest-grid,.quest-bazaar").scrollTop=c;const u=e?o.querySelector(e):void 0;(u&&!u.disabled?u:o.querySelector('[data-board="close"]'))?.focus({preventScroll:!0}),t&&o.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"}),M=!1}o.onkeydown=t=>t.stopPropagation(),o.oncancel=t=>{T&&t.preventDefault()},o.onclick=async t=>{t.stopPropagation();const e=t.target.closest("button");if(!e||e.disabled)return;const a=e.dataset;if(m="",!T){if(a.board==="close")return o.close();if(!B){if(!C(n))return o.close();if(a.board==="switch"){if(!C(!n))return;n=!n,$(!0,"[data-board=switch]");return}if(n===!!(a.buy||a.upgrade)&&!(!n&&!q(s.state,a.partner??a.goal??f))){if(a.partner){const r=g.find(i=>i.id===a.partner);f=r.id,h=r.sheet,$(!0,"[data-goal][aria-pressed=true]");return}if(a.board==="layout"){k=!k,$(!0,"[data-board=layout]");return}if(a.shelf!==void 0){h=Number(a.shelf),f="",$(!0,"[data-shelf][aria-pressed=true]");return}if(a.goal){f=a.goal,$(!1,"[data-goal][aria-pressed=true]");return}try{if(a.board==="track"){const r=f!==s.state.ledger.tracked;s.trackChallenge(r?f:"")&&(m=r?"Tracked in the field":"Tracking stopped")}else if(a.board==="collect"){const r=g.find(i=>i.id===f);if(s.claimChallenge(f)){if(G){T=!0,e.disabled=!0,e.textContent="Saving…";let d=!1,c=0;try{d=await Promise.race([G(),new Promise(u=>{c=window.setTimeout(()=>u(!1),6e3)})])}catch{}finally{clearTimeout(c),T=!1}if(!o.open)return;if(!d){B=!0,e.textContent="Save not confirmed",o.querySelector("[data-board=close]")?.focus(),o.querySelector(".quest-status").textContent="Close this board to check your save.";return}}const i=I(s.state).find(d=>d.earned&&d.goals.includes(r));m="Received · "+w(r.prize).label+(i?" · Badge earned · "+i.title:""),M=!0,h=r.sheet}}else if(a.board==="feature"&&s.featureChallenge(f))m="Profile medal changed";else if(a.upgrade&&s.openMarket(Number(a.upgrade)))m="Market rank "+s.state.ledger.market+" opened";else if(a.buy){const r=z(s.state).find(i=>i.id===a.buy);r&&s.buyMarket(a.buy,Number(a.cycle))&&(m="Purchased · "+w(r.prize).label)}m?p():m="That offer is no longer available."}catch{m="Could not save. Check device storage and try again."}$(M,a.board==="track"?"[data-board=track]":"[data-goal][aria-pressed=true]")}}}},o.onclose=()=>{o.remove(),B&&document.querySelector("dialog.card-archive[open]")?.close(),v()},document.body.append(o),$(),o.showModal(),n||o.querySelector("[data-goal][aria-pressed=true]")?.scrollIntoView({block:"nearest"})}export{Ce as openBoard};
