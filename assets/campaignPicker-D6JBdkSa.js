import{by as m,O as v,a4 as w,bo as E,a6 as H,a5 as P,bz as D,bA as L,bB as O,bC as M,bD as N,bE as T}from"./huntLedger-5HoXJq1N.js";import{x as $,y as b,n as z,z as R,A as F,a as j,e as S,w as B}from"./voyageSites-DdJxbuSa.js";import{m as I}from"./session-Cbz_QMEO.js";import"./farStations-Bowx6KZG.js";import"./crewLessons-BwYJfaCB.js";import"./progression-Bs_QjWsU.js";import"./packNotes-N336L88c.js";import"./breakfast-CUwvJ-LC.js";import"./pets-Bchcdqdr.js";import"./goods-OPpqZpnQ.js";import"./campLayout-KIfsu_GN.js";import"./campBrook-vBkc9UQS.js";import"./campPeople-DJN0gC1O.js";const V={liv:"Nine minutes away from her daughter cost Liv a lifetime. Follow Sera’s signal into the chalk.",sera:"A trail of white chalk leads from an empty kitchen to a girl who never stopped waiting.",inez:"One life, paid in full. Find the buyer behind a bill signed by a dead woman."};function G(i,l){switch(i){case"liv":return"<strong>Red Thread</strong> Fight with your full camp build. Draw your blade or use a loaded gun to counter after a perfect dodge.";case"sera":return"<strong>Resonance</strong> A perfect dodge sends out a 3 m pulse for "+L(l)+" base damage and gives you 1.4 s to counter. +4 damage per chapter.";case"inez":return"<strong>Paid in full</strong> A perfect reload restores 12 guard and adds "+D(l)+"% damage to the next volley. +4 percentage points per chapter."}}function J(i,l){if(!i&&!l)return"Play four chapters in order. Hard keeps its own progress.";const d=i==="eclipse",r=Math.round((d?O:M)*100)-100,o=Math.round((d?N:T)*100)-100;return(d?"Eclipse":"Hard")+" · Enemy speed +"+r+"%, damage +"+o+"% before Threat."}function x(i,l,d,r){if(i.cleared.liv!==4||r&&!b(i,r))return;const o={...i,hero:l,hard:!!r||d,voyage:r},a=w(o),s=E(o),e=j(o,s),p=e===void 0?I[s-1]:S[e];return{done:a,stage:s,index:e,current:i.hero===l&&i.hard===o.hard&&i.voyage===r,label:P(o),title:e===void 0?H[l]:S[e].title,intro:e===void 0?V[l]:B(o,e),next:(a===4?"Complete · ":"Next · 0"+s+" / 04 · ")+p.location.split(" · ")[0]}}function ne(i,l,d){const r=i.state.campaign;if(r.cleared.liv!==4||document.querySelector(".chronicle-picker[open]"))return;let{hero:o,voyage:a}=r,s=r.hard&&!a;const e=document.createElement("dialog");e.className="chronicle-picker",e.setAttribute("aria-labelledby","chronicle-heading"),e.innerHTML=`
    <header><div><small>Expedition archive</small><h2 id="chronicle-heading">Choose your story</h2></div>
      <button type="button" aria-label="Close" data-dismiss>×</button></header>
    <div class="chronicle-books" role="group" aria-label="Story">
      <button type="button" data-book="original">Original<span>Story / Hard</span></button>
      ${$.filter(t=>b(r,t)).map(t=>'<button type="button" data-book="'+t+'">'+z[t]+"<span>"+R[t]+"</span></button>").join("")}
    </div>
    <div class="chronicle-grid">
      <section>
        <div class="chronicle-party" role="group" aria-label="Character">${m.map(t=>`
          <button type="button" data-hero="${t}">
            <i aria-hidden="true" class="chronicle-face ${t}"></i>
            <b>${v[t]}</b><span></span>
          </button>`).join("")}
        </div>
        <div class="chronicle-modes" role="group" aria-label="Original difficulty">
          <button type="button" data-level="normal">Story</button>
          <button type="button" data-level="hard">Hard</button>
        </div>
        <p data-gift></p>
        <p data-mode></p>
        <p data-shared></p>
      </section>
      <section aria-live="polite">
        <div class="voyage-plate" hidden></div>
        <small data-next></small>
        <h3></h3><p data-intro></p>
        <button type="button" data-choose></button>
        <p role="alert" hidden>Couldn’t save. Check storage and try again.</p>
      </section>
    </div>`;const p=e.querySelector("[data-choose]"),C=e.querySelectorAll("[data-hero]"),q=e.querySelectorAll("[data-book]"),A=e.querySelectorAll("[data-level]"),y=e.querySelector("[role=alert]"),k=e.querySelector(".voyage-plate");function f(){const t=x(r,o,s,a);if(t){y.hidden=!0,e.toggleAttribute("data-voyage",!!a);for(const n of q)n.setAttribute("aria-pressed",String(n.dataset.book===(a??"original")));C.forEach((n,h)=>{const c=m[h],u=w(r,c,s);n.setAttribute("aria-pressed",String(c===o));const g=n.querySelector("span");g.hidden=!!a,g.textContent=a?"":u===4?"Complete":u+" / 4"}),e.querySelector(".chronicle-modes").hidden=!!a;for(const n of A)n.setAttribute("aria-pressed",String(s===(n.dataset.level==="hard")));d(k,t.index),e.querySelector("h3").textContent=t.title,e.querySelector("[data-intro]").textContent=t.intro,e.querySelector("[data-gift]").innerHTML=G(o,r.cleared[o]),e.querySelector("[data-next]").textContent=t.next,e.querySelector("[data-mode]").textContent=J(a,s),e.querySelector("[data-shared]").textContent=a?"All three heroes share the voyage and camp gear.":"Share camp gear. Switch heroes between expeditions.",p.textContent=(t.current?"Continue with ":"Choose ")+(a?v[o]:t.label)}}e.onkeydown=t=>t.stopPropagation(),e.onclick=t=>{t.stopPropagation();const n=t.target instanceof Element&&t.target.closest("button");if(!n)return;if(n.hasAttribute("data-dismiss"))return e.close();if(n===p){const u=x(r,o,s,a);if(!u)return;if(!u.current)try{if(!(a?i.chooseVoyage(a,o):i.chooseCampaign(o,s)))return e.close()}catch{y.hidden=!1;return}e.close(),l();return}const h=m.find(u=>u===n.dataset.hero);h&&(o=h);const c=n.dataset.book;c==="original"?a=void 0:F(c)&&b(r,c)&&(a=c),n.dataset.level&&!a&&(s=n.dataset.level==="hard"),f()},e.onclose=()=>e.remove(),document.body.append(e),e.showModal(),f(),e.querySelector("[data-book][aria-pressed=true]").focus({preventScroll:!0})}export{ne as openCampaign,x as previewRoute};
