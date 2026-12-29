import{cX as d,cy as b,an as m,ap as y,ao as v,cY as S,cZ as C}from"./progression-DJP37-EQ.js";import{m as w}from"./session-DNVMO4Gj.js";import"./goods-BWVwdodW.js";import"./campLayout-CFuZoKR7.js";const x={liv:"Nine minutes away from her daughter cost Liv a lifetime. Follow Sera’s signal into the chalk.",sera:"A trail of white chalk leads from an empty kitchen to a girl who never stopped waiting.",inez:"One life, paid in full. Find the buyer behind a bill signed by a dead woman."};function q(i,s){switch(i){case"liv":return"<strong>Red Thread</strong> Fight with your full camp build. Draw your blade or use a loaded gun to counter after a perfect dodge.";case"sera":return"<strong>Resonance</strong> A perfect dodge sends out a 3 m pulse for "+C(s)+" base damage and gives you 1.4 s to counter. +4 damage per chapter.";case"inez":return"<strong>Paid in full</strong> A perfect reload restores 12 guard and adds "+S(s)+"% damage to the next volley. +4 percentage points per chapter."}}function L(i,s){if(i.state.campaign.cleared.liv!==4||document.querySelector(".chronicle-picker[open]"))return;const r=i.state.campaign;let{hero:o,hard:n}=r;const e=document.createElement("dialog");e.className="chronicle-picker",e.setAttribute("aria-labelledby","chronicle-heading"),e.innerHTML=`
    <header><div><small>Expedition archive</small><h2 id="chronicle-heading">Choose your story</h2></div>
      <button type="button" aria-label="Close" data-dismiss>×</button></header>
    <div class="chronicle-grid">
      <section>
        <div class="chronicle-party" role="group" aria-label="Character">${d.map(t=>`
          <button type="button" data-hero="${t}">
            <i aria-hidden="true" class="chronicle-face ${t}"></i>
            <b>${b[t]}</b><span></span>
          </button>`).join("")}
        </div>
        <div class="chronicle-modes" role="group" aria-label="Difficulty">
          <button type="button" data-level="normal">Story</button>
          <button type="button" data-level="hard">Hard</button>
        </div>
        <p data-mode></p>
      </section>
      <section aria-live="polite">
        <small data-next></small>
        <h3></h3><p data-intro></p><p data-gift></p>
        <p data-shared>Share the camp kit. Return as Liv between expeditions.</p>
        <button type="button" data-choose></button>
        <p role="alert" hidden>Couldn’t save. Check storage and try again.</p>
      </section>
    </div>`;const p=e.querySelector("[data-choose]"),g=e.querySelectorAll("[data-hero]"),f=e.querySelectorAll("[data-level]");function u(){g.forEach((a,l)=>{const c=d[l],h=m(r,c,n);a.setAttribute("aria-pressed",String(c===o)),a.querySelector("span").textContent=h===4?"Complete":h+" / 4"});for(const a of f)a.setAttribute("aria-pressed",String(n===(a.dataset.level==="hard")));const t=m(r,o,n);e.querySelector("h3").textContent=y[o],e.querySelector("[data-intro]").textContent=x[o],e.querySelector("[data-gift]").innerHTML=q(o,r.cleared[o]),e.querySelector("[data-next]").textContent=t===4?"All four chapters complete":"Next · 0"+(t+1)+" · "+w[t].location.split(" · ")[0],e.querySelector("[data-mode]").textContent=n?"Separate chapter progress. Foes close 10% faster. Incoming damage +20% on top of Threat.":"Original difficulty. Clear the four chapters in order. Hard keeps separate progress.",p.textContent=(o===r.hero&&n===r.hard?"Continue with ":"Choose ")+v({...r,hero:o,hard:n})}e.onkeydown=t=>t.stopPropagation(),e.onclick=t=>{t.stopPropagation();const a=t.target instanceof Element&&t.target.closest("button");if(!a)return;if(a.hasAttribute("data-dismiss"))return e.close();if(a===p){if(o!==r.hero||n!==r.hard)try{if(!i.chooseCampaign(o,n))return e.close()}catch{e.querySelector("[role=alert]").hidden=!1;return}e.close(),s();return}const l=d.find(c=>c===a.dataset.hero);l&&(o=l),a.dataset.level&&(n=a.dataset.level==="hard"),u()},e.onclose=()=>e.remove(),u(),document.body.append(e),e.showModal(),e.querySelector("[data-hero][aria-pressed=true]").focus({preventScroll:!0})}export{L as openCampaign};
