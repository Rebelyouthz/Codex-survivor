(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();const Gr=["wood","stone","ore","scrap","essence"],Ku=["strength","agility","vitality","precision"],Ze=["Common","Uncommon","Rare","Epic","Legendary","Relic","Mythical"],$a=["melee","ranged","armor"],$u=["mossling","sparkwing"],ff=["egg","juvenile","adult"],Zu=["home","expedition","patrol"],pf=1e9,Sn={hearth:{label:"Härd",requires:[],phases:[{label:"Röj gläntan",cost:{}},{label:"Lägg stenringen",cost:{stone:3}},{label:"Tänd elden",cost:{wood:3}}]},home:{label:"Stuga",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Sätt syllar och res reglarna",cost:{wood:8}},{label:"Spika väggar, golv och tak",cost:{wood:8,scrap:2}},{label:"Möblera stugan",cost:{wood:3}}]},forge:{label:"Smedja",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res reglarna",cost:{wood:6}},{label:"Lägg taket",cost:{wood:4}},{label:"Montera ässjan",cost:{stone:3,ore:3}}]},shop:{label:"Handelsbod",requires:["hearth","stash"],phases:[{label:"Lägg golvet",cost:{wood:5,stone:2}},{label:"Res väggar och tak",cost:{wood:6}},{label:"Montera disken",cost:{wood:3,scrap:2}}]},questboard:{label:"Missionshus",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:3}},{label:"Res stommen",cost:{wood:5}},{label:"Häng upp uppdragstavlan",cost:{wood:2,scrap:1}}]},stash:{label:"Förråd",requires:["hearth"],phases:[{label:"Lägg golvet",cost:{stone:3}},{label:"Res väggar och tak",cost:{wood:5}},{label:"Montera lådorna",cost:{wood:3}}]},hatchery:{label:"Kläckeri",requires:["hearth"],phases:[{label:"Röj och hägna in",cost:{wood:5}},{label:"Bygg ett skydd",cost:{wood:4,stone:2}},{label:"Montera kuvösen",cost:{scrap:4,essence:2}}]},ripperdoc:{label:"Implantatklinik",requires:["forge","questboard"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res väggar och tak",cost:{wood:6,scrap:3}},{label:"Starta klinikens system",cost:{ore:6,essence:4}}]}},Ks={dash:{label:"Kedjedash",cost:1,requires:[]},counter:{label:"Kontring",cost:1,requires:[]},"dual-wield":{label:"Dubbla pistoler",cost:2,requires:["dash"]},finisher:{label:"Luftavslut",cost:2,requires:["counter"]}},Za={"wood-bundle":{label:"Virke",cost:{scrap:3},gain:{wood:5}},"stone-bundle":{label:"Byggsten",cost:{scrap:3},gain:{stone:5}},"ore-bundle":{label:"Smältmalm",cost:{scrap:5},gain:{ore:3}}},Vr={"hydraulic-legs":{label:"Hydrauliska ben",description:"Ökad rörelsehastighet.",cost:{ore:4,scrap:6}},"infrared-optics":{label:"Infraröd optik",description:"Förstärkta distansträffar.",cost:{scrap:5,essence:3}},"titan-frame":{label:"Titanskelett",description:"Ökad maximal hälsa.",cost:{ore:8,scrap:3}},"neural-link":{label:"Neurolänk",description:"Snabbare återhämtning för specialförmågor.",cost:{scrap:7,essence:6}}},ge={katana:{label:"Katana",slot:"melee",cost:{ore:3,wood:1},mods:["wrap","edge","guard","sheath"]},pistol:{label:"Pistol",slot:"ranged",cost:{ore:2,scrap:2},mods:["sight","magazine","barrel","muzzle"]},shotgun:{label:"Hagelgevär",slot:"ranged",cost:{ore:4,scrap:3},mods:["sight","magazine","barrel","muzzle"]},machinegun:{label:"Kulspruta",slot:"ranged",cost:{ore:6,scrap:6},mods:["sight","magazine","barrel","muzzle"]},launcher:{label:"Raketkastare",slot:"ranged",cost:{ore:9,scrap:6},mods:["sight","barrel","muzzle"]},prism:{label:"Prismalans",slot:"ranged",cost:{ore:7,essence:4},mods:["sight","muzzle","magazine"]},frost:{label:"Rimfrost",slot:"ranged",cost:{ore:5,essence:3},mods:["magazine","barrel","muzzle"]},armor:{label:"Skyddsväst",slot:"armor",cost:{ore:2,scrap:3}},"ember-rune":{label:"Glödruna",slot:"rune",cost:{essence:3,stone:1}},"frost-rune":{label:"Frostruna",slot:"rune",cost:{essence:3,stone:1}},optic:{label:"Reflexsikte",slot:"sight",cost:{scrap:3,essence:1}},magazine:{label:"Större magasin",slot:"magazine",cost:{ore:2,scrap:2}},barrel:{label:"Precisionspipa",slot:"barrel",cost:{ore:3,scrap:1}},muzzle:{label:"Ekomynning",slot:"muzzle",cost:{ore:2,essence:1}},edge:{label:"Runegg",slot:"edge",cost:{ore:2,scrap:1}},guard:{label:"Parerplåt",slot:"guard",cost:{ore:1,scrap:1}},sheath:{label:"Vindslida",slot:"sheath",cost:{wood:2,essence:1}},wrap:{label:"Handtagslindning",slot:"wrap",cost:{wood:1,scrap:2}}},Hr={hearth:{title:"En eld vid vattnet",goal:"Tänd härden i gläntan",reward:{scrap:3,essence:1}},rescue:{title:"Den andra signalen",goal:"Aktivera ett tidsrelä i fält",reward:{ore:5,essence:3}},cache:{title:"Under kalken",goal:"Bryt den markerade ådern i fält",reward:{wood:8,stone:5}},hunt:{title:"Skuggor över ringen",goal:"Besegra fem flygare",reward:{essence:6,scrap:5}},home:{title:"Två koppar vid bordet",goal:"Färdigställ stugan",reward:{essence:5,ore:3}}};function ve(s,t=pf){return typeof s=="number"&&Number.isSafeInteger(s)&&s>=0?Math.min(s,t):0}function Ln(s){return typeof s=="object"&&s!==null&&!Array.isArray(s)?s:{}}function Pi(s){return Array.isArray(s)?s:[]}function _n(s,t){return typeof t=="string"&&s.some(e=>e===t)}function $n(s,t){return typeof t=="string"&&Object.hasOwn(s,t)}function bo(s,t){return Object.fromEntries(s.map(e=>[e,t(e)]))}const mf=Object.keys(Sn);function Ju(s){return ve(s)===s&&(s>=10||[1,2,4,5,7].includes(s))}function Qu(s){return 1+Math.floor((Math.sqrt(1+s/12.5)-1)/2)}function gf(s){const t=new Map,e=new Map;for(const i of Pi(s)){const r=Ln(i);if(typeof r.id!="string"||!r.id||!$n(ge,r.kind)||t.has(r.id))continue;const a=ve(r.tier,5)||1;t.set(r.id,{id:r.id,kind:r.kind,level:ve(r.level,a*3)||1,rarity:_n(Ze,r.rarity)?r.rarity:"Common",tier:a,mods:{}}),e.set(r.id,r)}const n=new Set;for(const i of t.values()){const r=ge[i.kind];if(!_n($a,r.slot))continue;const a=e.get(i.id),o=typeof a.runeId=="string"?t.get(a.runeId):void 0;o&&ge[o.kind].slot==="rune"&&!n.has(o.id)&&(i.runeId=o.id,n.add(o.id));const l=Ln(a.mods);for(const c of r.mods??[]){const h=l[c],u=typeof h=="string"?t.get(h):void 0;u&&ge[u.kind].slot===c&&!n.has(u.id)&&(i.mods[c]=u.id,n.add(u.id))}}return t}function xf(s){const t=Ln(s),e=Ln(t.resources),n=Ln(t.buildings),i=Ln(t.hero),r=Ln(i.attributes),a=Ln(t.inventory),o=Ln(a.equipped),l=Ln(t.stats),c=gf(a.items),h={};for(const p of $a){const x=o[p],g=typeof x=="string"?c.get(x):void 0;g&&ge[g.kind].slot===p&&(h[p]=g.id)}const u=new Map;let d=!1;for(const p of Pi(t.pets)){const x=Ln(p);if(typeof x.id!="string"||!x.id||u.has(x.id)||!_n($u,x.species))continue;const g=_n(ff,x.stage)?x.stage:"egg";let m=_n(Zu,x.assignment)&&g==="adult"?x.assignment:"home";m==="expedition"&&(d&&(m="home"),d=!0),u.set(x.id,{id:x.id,species:x.species,stage:g,assignment:m})}const f=ve(i.xp);return{version:1,claimed:[...new Set(Pi(t.claimed).filter(p=>$n(Hr,p)))],signals:ve(t.signals),wings:ve(t.wings),veins:ve(t.veins),research:["rift","nova"].flatMap(p=>{const x=Pi(t.research).map(Ln).find(g=>g.id===p);return x&&_n(Ze,x.rarity)?[{id:p,rarity:x.rarity}]:[]}),unlockedStage:ve(t.unlockedStage,3)||1,resources:bo(Gr,p=>ve(e[p])),buildings:bo(mf,p=>ve(n[p],Sn[p].phases.length)),hero:{level:Qu(f),xp:f,rarity:_n(Ze,i.rarity)?i.rarity:"Common",attributePoints:ve(i.attributePoints),skillPoints:ve(i.skillPoints),attributes:bo(Ku,p=>ve(r[p])),skills:[...new Set(Pi(i.skills).filter(p=>$n(Ks,p)))],implants:[...new Set(Pi(i.implants).filter(p=>$n(Vr,p)))]},inventory:{items:[...c.values()],equipped:h},pets:[...u.values()],milestones:[...new Set(Pi(t.milestones).filter(Ju))].sort((p,x)=>p-x),stats:{deaths:ve(l.deaths),extractions:ve(l.extractions),victories:ve(l.victories)},completedRuns:[...new Set(Pi(t.completedRuns).filter(p=>typeof p=="string"&&p.length>0))],nextId:ve(t.nextId)||1}}function pl(s){if(typeof s!="object"||s===null)return s;for(const t of Object.values(s))pl(t);return Object.freeze(s)}function ji(s,t={}){for(const e of Gr)s.resources[e]=ve(s.resources[e]+ve(t[e]))}function kn(s,t){if(Gr.some(e=>s.resources[e]<(t[e]??0)))return!1;for(const e of Gr)s.resources[e]-=t[e]??0;return!0}function fn(s,t){return s.buildings[t]===Sn[t].phases.length}function ia(s,t){return s.inventory.items.some(e=>e.runeId===t||Object.values(e.mods).includes(t))}function sa(s,t){let e;do e=t+s.nextId++;while(s.inventory.items.some(n=>n.id===e)||s.pets.some(n=>n.id===e));return e}class vf{#e;#i;#n=!1;constructor(t,e){this.#e=pl(xf(t)),this.#i=e}get state(){return this.#e}#t(t){if(this.#n)return!1;const e=structuredClone(this.#e);if(!t(e))return!1;this.#n=!0;try{const n=pl(e);return this.#i?.(n),this.#e=n,!0}finally{this.#n=!1}}gather(t,e=1){return!_n(Gr,t)||ve(e)===0?!1:this.#t(n=>(ji(n,{[t]:e}),!0))}buildInfo(t){const e=Sn[t],n=this.#e.buildings[t],i=e.phases[n];return{label:e.label,phase:n,completed:!i,next:i?.label??null,cost:{...i?.cost},blockedBy:e.requires.filter(r=>!fn(this.#e,r))}}build(t){if(!$n(Sn,t))return!1;const e=this.buildInfo(t);return e.completed||e.blockedBy.length?!1:this.#t(n=>kn(n,e.cost)?(n.buildings[t]++,!0):!1)}finishRun(t){if(!["death","extract","victory"].includes(t.outcome)||t.id&&this.#e.completedRuns.includes(t.id))return!1;const e=t.stage??1;return!Number.isInteger(e)||e<1||e>this.#e.unlockedStage?!1:this.#t(n=>{t.id&&n.completedRuns.push(t.id);const i=t.outcome==="death"?"deaths":t.outcome==="extract"?"extractions":"victories";n.stats[i]++,t.outcome==="victory"&&(n.unlockedStage=Math.max(n.unlockedStage,Math.min(3,e+1))),n.signals+=t.relay?1:0,n.veins+=t.vein?1:0,n.wings+=ve(t.wings),ji(n,t.secured),t.outcome!=="death"&&ji(n,t.loot),n.hero.xp=ve(n.hero.xp+ve(t.xp));const r=Qu(n.hero.xp),a=r-n.hero.level;n.hero.level=r,n.hero.attributePoints=ve(n.hero.attributePoints+a),n.hero.skillPoints=ve(n.hero.skillPoints+a);for(const o of n.pets)o.assignment==="expedition"&&(o.assignment="home");return!0})}questReady(t){return t==="hearth"||t==="home"?fn(this.#e,t):t==="rescue"?this.#e.signals>0:t==="cache"?this.#e.veins>0:this.#e.wings>=5}claimQuest(t){return!$n(Hr,t)||this.#e.claimed.includes(t)||!this.questReady(t)?!1:this.#t(e=>(e.claimed.push(t),ji(e,Hr[t].reward),!0))}research(t){return!fn(this.#e,"questboard")||this.#e.research.length>=2||!(t>=0&&t<1)?!1:this.#t(e=>{if(!kn(e,{essence:3}))return!1;const n=t<.4?"Common":t<.68?"Uncommon":t<.86?"Rare":t<.95?"Epic":t<.99?"Legendary":"Mythical";return e.research.push({id:e.research.some(i=>i.id==="rift")?"nova":"rift",rarity:n}),!0})}findBlade(){return this.#e.inventory.items.some(t=>t.kind==="katana")?!1:this.#t(t=>{const e=sa(t,"item-");return t.inventory.items.push({id:e,kind:"katana",rarity:"Common",level:1,tier:1,mods:{}}),t.inventory.equipped.melee=e,!0})}awardMilestone(t){return!Ju(t)||this.#e.milestones.includes(t)?!1:this.#t(e=>(e.milestones.push(t),e.milestones.sort((n,i)=>n-i),ji(e,{essence:Math.min(t,10)}),!0))}spendAttribute(t){return!_n(Ku,t)||!this.#e.hero.attributePoints?!1:this.#t(e=>(e.hero.attributePoints--,e.hero.attributes[t]++,!0))}learnSkill(t){if(!$n(Ks,t))return!1;const e=Ks[t],n=this.#e.hero;return n.skills.includes(t)||n.skillPoints<e.cost||e.requires.some(i=>!n.skills.includes(i))?!1:this.#t(i=>(i.hero.skillPoints-=e.cost,i.hero.skills.push(t),!0))}ascendHero(){return this.#t(t=>{const e=Ze.indexOf(t.hero.rarity)+1;return e>=Ze.length||t.hero.level<(e+1)*2||!kn(t,{essence:e*4})?!1:(t.hero.rarity=Ze[e],!0)})}trade(t){return!$n(Za,t)||!fn(this.#e,"shop")?!1:this.#t(e=>{const n=Za[t];return kn(e,n.cost)?(ji(e,n.gain),!0):!1})}installImplant(t){return!$n(Vr,t)||!fn(this.#e,"ripperdoc")||this.#e.hero.implants.includes(t)?!1:this.#t(e=>kn(e,Vr[t].cost)?(e.hero.implants.push(t),!0):!1)}forge(t){return!$n(ge,t)||!fn(this.#e,"forge")?!1:this.#t(e=>kn(e,ge[t].cost)?(e.inventory.items.push({id:sa(e,"item-"),kind:t,level:1,rarity:"Common",tier:1,mods:{}}),!0):!1)}equip(t){return this.#t(e=>{const n=e.inventory.items.find(r=>r.id===t);if(!n)return!1;const i=ge[n.kind].slot;return _n($a,i)?(e.inventory.equipped[i]=t,!0):!1})}upgradeItem(t){return this.#t(e=>{if(!fn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.level>=n.tier*3||!kn(e,{scrap:n.level+1})?!1:(n.level++,!0)})}ascendItem(t){return this.#t(e=>{if(!fn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.tier>=5||n.level<n.tier*3||!kn(e,{ore:n.tier*3,essence:n.tier*2})?!1:(n.tier++,!0)})}mergeItems(t,e){return t===e?!1:this.#t(n=>{if(!fn(n,"forge")||ia(n,e)||Object.values(n.inventory.equipped).includes(e))return!1;const i=n.inventory.items.find(o=>o.id===t),r=n.inventory.items.find(o=>o.id===e);if(!i||!r||i.kind!==r.kind||i.tier!==r.tier||i.rarity!==r.rarity)return!1;const a=Ze[Ze.indexOf(i.rarity)+1];return a?(i.rarity=a,i.level=Math.max(i.level,r.level),n.inventory.items=n.inventory.items.filter(o=>o.id!==e),!0):!1})}salvageItem(t){return this.#t(e=>{if(!fn(e,"forge")||ia(e,t)||Object.values(e.inventory.equipped).includes(t))return!1;const n=e.inventory.items.find(i=>i.id===t);return n?(e.inventory.items=e.inventory.items.filter(i=>i.id!==t),ji(e,{scrap:n.tier+n.level-1}),!0):!1})}socketRune(t,e){return this.#t(n=>{if(!fn(n,"forge"))return!1;const i=n.inventory.items.find(a=>a.id===t);if(!i||!_n($a,ge[i.kind].slot))return!1;if(e===void 0)return delete i.runeId,!0;const r=n.inventory.items.find(a=>a.id===e);return!r||ge[r.kind].slot!=="rune"||ia(n,e)?!1:(i.runeId=e,!0)})}attachMod(t,e,n){return this.#t(i=>{if(!fn(i,"forge"))return!1;const r=i.inventory.items.find(o=>o.id===t);if(!r||!ge[r.kind].mods?.includes(e))return!1;if(n===void 0)return delete r.mods[e],!0;const a=i.inventory.items.find(o=>o.id===n);return!a||ge[a.kind].slot!==e||ia(i,n)?!1:(r.mods[e]=n,!0)})}findEgg(t){return _n($u,t)?this.#t(e=>!fn(e,"hatchery")||!kn(e,{essence:1})?!1:(e.pets.push({id:sa(e,"pet-"),species:t,stage:"egg",assignment:"home"}),!0)):!1}petCare(t){return this.#t(e=>{const n=e.pets.find(i=>i.id===t);return!n||n.assignment!=="home"||n.stage==="adult"||!kn(e,{essence:1})?!1:(n.stage=n.stage==="egg"?"juvenile":"adult",!0)})}assignPet(t,e){return _n(Zu,e)?this.#t(n=>{const i=n.pets.find(r=>r.id===t);return!i||i.stage!=="adult"||e==="expedition"&&n.pets.some(r=>r.id!==t&&r.assignment==="expedition")?!1:(i.assignment=e,!0)}):!1}breedPets(t,e){return t===e?!1:this.#t(n=>{const i=n.pets.filter(r=>r.id===t||r.id===e);return i.length!==2||i.some(r=>r.stage!=="adult"||r.assignment!=="home")||i[0].species!==i[1].species||!kn(n,{essence:3})?!1:(n.pets.push({id:sa(n,"pet-"),species:i[0].species,stage:"egg",assignment:"home"}),!0)})}}const Gn={wood:{label:"Tall",name:"trä",amount:6,hits:4,color:11659415},stone:{label:"Kalksten",name:"sten",amount:5,hits:3,color:15328206},ore:{label:"Järnmalm",name:"malm",amount:4,hits:4,color:16756319},scrap:{label:"Kapselvrak",name:"skrot",amount:3,hits:3,color:9886207},essence:{label:"Ekoskärva",name:"essens",amount:2,hits:4,color:13736703}},ah={hearth:[-3.1,3.3],home:[2.4,3.55],forge:[4.2,-3.6],shop:[9.5,.3],questboard:[-4.7,-4.5],stash:[5.9,6.9],hatchery:[-8,6.2],ripperdoc:[.5,-9.3]};function Wn(s){return Object.hasOwn(Gn,s.kind)}function _f(s,t){if(Wn(s))return"";const e=t.buildInfo(s.kind);return e.blockedBy.length?"Kräver "+e.blockedBy.map(n=>Sn[n].label).join(" + "):Object.keys(e.cost).map(n=>t.state.resources[n]+"/"+e.cost[n]+" "+Gn[n].name).join(" · ")}class td{nodes=[];camp;constructor(t){this.camp=t;const e=(i,r,a)=>{this.nodes.push({kind:i,x:r,y:a,hits:Object.hasOwn(Gn,i)?Gn[i].hits:3,progress:0,cooldown:0,yaw:0,pulse:0})},n=t?[["wood",-6.7,1.3],["stone",-3.9,-.6],["ore",1.2,-2.5],["scrap",-.8,6.8],["essence",-8.6,-3.4],["wood",-10.5,3],["wood",2,9.3],["wood",9.8,5.6],["stone",-6.4,8.5],["ore",-10,0],["stone",-9.4,-7],["scrap",7.9,-8.3],["essence",7.1,2.1],["wood",-12,-4.6]]:[["wood",-3.9,1.9],["stone",3.3,-2.3],["ore",-1,-5.1],["scrap",3.1,4.1],["essence",-9,3.6],["wood",11,0],["stone",-11,-9],["ore",-11,6],["scrap",-3,-13],["essence",11,-8],["wood",-14,4],["wood",-15,7],["wood",14,-11],["wood",-9,14],["stone",7,13],["ore",-1,12],["essence",-18,-4],["scrap",19,6],["wood",16,15],["ore",-16,-16],["scrap",-4,20],["wood",4,-19],["stone",-22,5],["wood",20,-3],["ore",0,-23]];for(const i of n)e(...i);if(t)for(const i of Object.keys(ah))e(i,...ah[i])}update(t){for(const e of this.nodes)e.pulse=Math.max(0,e.pulse-t),e.cooldown>0&&(e.cooldown=Math.max(0,e.cooldown-t),e.cooldown||(e.progress=0))}contact(t,e,n,i){const r=n-t,a=i-e,o=r*r+a*a;if(!o)return;let l,c=1/0;for(const h of this.nodes){if(h.cooldown>0||!Wn(h))continue;const u=t-h.x,d=e-h.y,f=h.kind==="wood"?.26:h.kind==="scrap"?.48:.73,p=u*u+d*d-f*f,x=u*r+d*a;if(x>=0||p<=0)continue;const g=x*x-o*p;if(g<0)continue;const m=(-x-Math.sqrt(g))/o;m>=0&&m<=1&&m<c&&(l=h,c=m)}if(l)return{node:l,fraction:c}}nearest(t,e=2.05){let n;for(const i of this.nodes){if(i.cooldown>0)continue;const r=Math.hypot(i.x-t.x,i.y-t.y);r<e&&(e=r,n=i)}return n}canWork(t,e){if(t.cooldown>0)return!1;if(Wn(t))return!0;if(!this.camp)return!1;const n=e.buildInfo(t.kind);return!n.completed&&!n.blockedBy.length&&Object.keys(n.cost).every(i=>e.state.resources[i]>=(n.cost[i]??0))}work(t,e,n,i){if(!this.nodes.includes(t)||!this.canWork(t,i)||Math.hypot(t.x-e.x,t.y-e.y)>2.05||!(n>0))return!1;const r=Math.floor(t.progress);if(t.progress+=Math.min(n,.09)/.42,Math.floor(t.progress)===r)return!0;if(t.yaw=Math.atan2(t.x-e.x,t.y-e.y),t.pulse=.26,t.progress>=t.hits){if(Wn(t)){const a=Gn[t.kind];i.gather(t.kind,a.amount),t.cooldown=this.camp?40:75}else i.build(t.kind),t.cooldown=.72;t.progress=t.hits}return!0}}const Mc="182",yf=0,oh=1,Mf=2,Ir=1,Sf=2,Tr=3,Vi=0,hn=1,ln=2,gi=0,$s=1,Ja=2,lh=3,ch=4,bf=5,as=100,wf=101,Ef=102,Tf=103,Af=104,Rf=200,Cf=201,Pf=202,Lf=203,ml=204,gl=205,If=206,Df=207,kf=208,Uf=209,Nf=210,Ff=211,Of=212,Bf=213,zf=214,xl=0,vl=1,_l=2,Qs=3,yl=4,Ml=5,Sl=6,bl=7,ed=0,Gf=1,Vf=2,ni=0,nd=1,id=2,sd=3,Sc=4,rd=5,ad=6,od=7,ld=300,ps=301,tr=302,wl=303,El=304,uo=306,Qa=1e3,mi=1001,Tl=1002,Be=1003,Hf=1004,ra=1005,ze=1006,wo=1007,Oi=1008,Mn=1009,cd=1010,hd=1011,Wr=1012,bc=1013,si=1014,Vn=1015,_i=1016,wc=1017,Ec=1018,Xr=1020,ud=35902,dd=35899,fd=1021,pd=1022,Hn=1023,yi=1026,cs=1027,Tc=1028,Ac=1029,er=1030,Rc=1031,Cc=1033,Ga=33776,Va=33777,Ha=33778,Wa=33779,Al=35840,Rl=35841,Cl=35842,Pl=35843,Ll=36196,Il=37492,Dl=37496,kl=37488,Ul=37489,Nl=37490,Fl=37491,Ol=37808,Bl=37809,zl=37810,Gl=37811,Vl=37812,Hl=37813,Wl=37814,Xl=37815,Yl=37816,ql=37817,jl=37818,Kl=37819,$l=37820,Zl=37821,Jl=36492,Ql=36494,tc=36495,ec=36283,nc=36284,ic=36285,sc=36286,Wf=3200,md=0,Xf=1,ki="",In="srgb",nr="srgb-linear",to="linear",re="srgb",ws=7680,hh=519,Yf=512,qf=513,jf=514,Pc=515,Kf=516,$f=517,Lc=518,Zf=519,uh=35044,Ws=35048,dh="300 es",ti=2e3,eo=2001;function gd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function no(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Jf(){const s=no("canvas");return s.style.display="block",s}const fh={};function ph(...s){const t="THREE."+s.shift();console.log(t,...s)}function It(...s){const t="THREE."+s.shift();console.warn(t,...s)}function Kt(...s){const t="THREE."+s.shift();console.error(t,...s)}function Yr(...s){const t=s.join(" ");t in fh||(fh[t]=!0,It(...s))}function Qf(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}class or{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Ge=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let mh=1234567;const Dr=Math.PI/180,qr=180/Math.PI;function vs(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ge[s&255]+Ge[s>>8&255]+Ge[s>>16&255]+Ge[s>>24&255]+"-"+Ge[t&255]+Ge[t>>8&255]+"-"+Ge[t>>16&15|64]+Ge[t>>24&255]+"-"+Ge[e&63|128]+Ge[e>>8&255]+"-"+Ge[e>>16&255]+Ge[e>>24&255]+Ge[n&255]+Ge[n>>8&255]+Ge[n>>16&255]+Ge[n>>24&255]).toLowerCase()}function Ht(s,t,e){return Math.max(t,Math.min(e,s))}function Ic(s,t){return(s%t+t)%t}function tp(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function ep(s,t,e){return s!==t?(e-s)/(t-s):0}function kr(s,t,e){return(1-e)*s+e*t}function np(s,t,e,n){return kr(s,t,1-Math.exp(-e*n))}function ip(s,t=1){return t-Math.abs(Ic(s,t*2)-t)}function sp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function rp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function ap(s,t){return s+Math.floor(Math.random()*(t-s+1))}function op(s,t){return s+Math.random()*(t-s)}function lp(s){return s*(.5-Math.random())}function cp(s){s!==void 0&&(mh=s);let t=mh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function hp(s){return s*Dr}function up(s){return s*qr}function dp(s){return(s&s-1)===0&&s!==0}function fp(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function pp(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function mp(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:It("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Hs(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function je(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const zi={DEG2RAD:Dr,RAD2DEG:qr,generateUUID:vs,clamp:Ht,euclideanModulo:Ic,mapLinear:tp,inverseLerp:ep,lerp:kr,damp:np,pingpong:ip,smoothstep:sp,smootherstep:rp,randInt:ap,randFloat:op,randFloatSpread:lp,seededRandom:cp,degToRad:hp,radToDeg:up,isPowerOfTwo:dp,ceilPowerOfTwo:fp,floorPowerOfTwo:pp,setQuaternionFromProperEuler:mp,normalize:je,denormalize:Hs};class vt{constructor(t=0,e=0){vt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ht(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ms{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(o<=0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o>=1){t[e+0]=d,t[e+1]=f,t[e+2]=p,t[e+3]=x;return}if(u!==x||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*x;g<0&&(d=-d,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){const M=Math.acos(g),S=Math.sin(M);m=Math.sin(m*M)/S,o=Math.sin(o*M)/S,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o;const M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:It("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ht(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e<=0)return this;if(e>=1)return this.copy(t);let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(t=0,e=0,n=0){L.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(gh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(gh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this.z=Ht(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this.z=Ht(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Eo.copy(this).projectOnVector(t),this.sub(Eo)}reflect(t){return this.sub(Eo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ht(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Eo=new L,gh=new ms;class Nt{constructor(t,e,n,i,r,a,o,l,c){Nt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],x=i[0],g=i[3],m=i[6],M=i[1],S=i[4],y=i[7],E=i[2],T=i[5],A=i[8];return r[0]=a*x+o*M+l*E,r[3]=a*g+o*S+l*T,r[6]=a*m+o*y+l*A,r[1]=c*x+h*M+u*E,r[4]=c*g+h*S+u*T,r[7]=c*m+h*y+u*A,r[2]=d*x+f*M+p*E,r[5]=d*g+f*S+p*T,r[8]=d*m+f*y+p*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(To.makeScale(t,e)),this}rotate(t){return this.premultiply(To.makeRotation(-t)),this}translate(t,e){return this.premultiply(To.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const To=new Nt,xh=new Nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vh=new Nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gp(){const s={enabled:!0,workingColorSpace:nr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===re&&(i.r=xi(i.r),i.g=xi(i.g),i.b=xi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===re&&(i.r=Zs(i.r),i.g=Zs(i.g),i.b=Zs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ki?to:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Yr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Yr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[nr]:{primaries:t,whitePoint:n,transfer:to,toXYZ:xh,fromXYZ:vh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:In},outputColorSpaceConfig:{drawingBufferColorSpace:In}},[In]:{primaries:t,whitePoint:n,transfer:re,toXYZ:xh,fromXYZ:vh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:In}}}),s}const $t=gp();function xi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Zs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Es;class xp{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Es===void 0&&(Es=no("canvas")),Es.width=t.width,Es.height=t.height;const i=Es.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Es}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=no("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=xi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(xi(e[n]/255)*255):e[n]=xi(e[n]);return{data:e,width:t.width,height:t.height}}else return It("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let vp=0;class Dc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:vp++}),this.uuid=vs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Ao(i[a].image)):r.push(Ao(i[a]))}else r=Ao(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Ao(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?xp.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(It("Texture: Unable to serialize Texture."),{})}let _p=0;const Ro=new L;class tn extends or{constructor(t=tn.DEFAULT_IMAGE,e=tn.DEFAULT_MAPPING,n=mi,i=mi,r=ze,a=Oi,o=Hn,l=Mn,c=tn.DEFAULT_ANISOTROPY,h=ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=vs(),this.name="",this.source=new Dc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new vt(0,0),this.repeat=new vt(1,1),this.center=new vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Nt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ro).x}get height(){return this.source.getSize(Ro).y}get depth(){return this.source.getSize(Ro).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){It(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){It(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ld)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Qa:t.x=t.x-Math.floor(t.x);break;case mi:t.x=t.x<0?0:1;break;case Tl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Qa:t.y=t.y-Math.floor(t.y);break;case mi:t.y=t.y<0?0:1;break;case Tl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=ld;tn.DEFAULT_ANISOTROPY=1;class Re{constructor(t=0,e=0,n=0,i=1){Re.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,y=(f+1)/2,E=(m+1)/2,T=(h+d)/4,A=(u+x)/4,P=(p+g)/4;return S>y&&S>E?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=T/n,r=A/n):y>E?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=T/i,r=P/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=A/r,i=P/r),this.set(n,i,r,e),this}let M=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(g-p)/M,this.y=(u-x)/M,this.z=(d-h)/M,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this.z=Ht(this.z,t.z,e.z),this.w=Ht(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this.z=Ht(this.z,t,e),this.w=Ht(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class yp extends or{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ze,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Re(0,0,t,e),this.scissorTest=!1,this.viewport=new Re(0,0,t,e);const i={width:t,height:e,depth:n.depth},r=new tn(i);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:ze,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new Dc(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ii extends yp{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class xd extends tn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Be,this.minFilter=Be,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Mp extends tn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Be,this.minFilter=Be,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _s{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Un.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Un.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Un.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Un):Un.fromBufferAttribute(r,a),Un.applyMatrix4(t.matrixWorld),this.expandByPoint(Un);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),aa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),aa.copy(n.boundingBox)),aa.applyMatrix4(t.matrixWorld),this.union(aa)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Un),Un.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(dr),oa.subVectors(this.max,dr),Ts.subVectors(t.a,dr),As.subVectors(t.b,dr),Rs.subVectors(t.c,dr),bi.subVectors(As,Ts),wi.subVectors(Rs,As),Ki.subVectors(Ts,Rs);let e=[0,-bi.z,bi.y,0,-wi.z,wi.y,0,-Ki.z,Ki.y,bi.z,0,-bi.x,wi.z,0,-wi.x,Ki.z,0,-Ki.x,-bi.y,bi.x,0,-wi.y,wi.x,0,-Ki.y,Ki.x,0];return!Co(e,Ts,As,Rs,oa)||(e=[1,0,0,0,1,0,0,0,1],!Co(e,Ts,As,Rs,oa))?!1:(la.crossVectors(bi,wi),e=[la.x,la.y,la.z],Co(e,Ts,As,Rs,oa))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Un).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Un).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(li),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const li=[new L,new L,new L,new L,new L,new L,new L,new L],Un=new L,aa=new _s,Ts=new L,As=new L,Rs=new L,bi=new L,wi=new L,Ki=new L,dr=new L,oa=new L,la=new L,$i=new L;function Co(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){$i.fromArray(s,r);const o=i.x*Math.abs($i.x)+i.y*Math.abs($i.y)+i.z*Math.abs($i.z),l=t.dot($i),c=e.dot($i),h=n.dot($i);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Sp=new _s,fr=new L,Po=new L;class ys{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Sp.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;fr.subVectors(t,this.center);const e=fr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(fr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Po.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(fr.copy(t.center).add(Po)),this.expandByPoint(fr.copy(t.center).sub(Po))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const ci=new L,Lo=new L,ca=new L,Ei=new L,Io=new L,ha=new L,Do=new L;class fo{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ci)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=ci.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ci.copy(this.origin).addScaledVector(this.direction,e),ci.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Lo.copy(t).add(e).multiplyScalar(.5),ca.copy(e).sub(t).normalize(),Ei.copy(this.origin).sub(Lo);const r=t.distanceTo(e)*.5,a=-this.direction.dot(ca),o=Ei.dot(this.direction),l=-Ei.dot(ca),c=Ei.lengthSq(),h=Math.abs(1-a*a);let u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){const x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Lo).addScaledVector(ca,d),f}intersectSphere(t,e){ci.subVectors(t.center,this.origin);const n=ci.dot(this.direction),i=ci.dot(ci)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ci)!==null}intersectTriangle(t,e,n,i,r){Io.subVectors(e,t),ha.subVectors(n,t),Do.crossVectors(Io,ha);let a=this.direction.dot(Do),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ei.subVectors(this.origin,t);const l=o*this.direction.dot(ha.crossVectors(Ei,ha));if(l<0)return null;const c=o*this.direction.dot(Io.cross(Ei));if(c<0||l+c>a)return null;const h=-o*Ei.dot(Do);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Zt{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){Zt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,n=t.elements,i=1/Cs.setFromMatrixColumn(t,0).length(),r=1/Cs.setFromMatrixColumn(t,1).length(),a=1/Cs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d+x*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-x*u}else if(t.order==="XZY"){const d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(bp,t,wp)}lookAt(t,e,n){const i=this.elements;return pn.subVectors(t,e),pn.lengthSq()===0&&(pn.z=1),pn.normalize(),Ti.crossVectors(n,pn),Ti.lengthSq()===0&&(Math.abs(n.z)===1?pn.x+=1e-4:pn.z+=1e-4,pn.normalize(),Ti.crossVectors(n,pn)),Ti.normalize(),ua.crossVectors(pn,Ti),i[0]=Ti.x,i[4]=ua.x,i[8]=pn.x,i[1]=Ti.y,i[5]=ua.y,i[9]=pn.y,i[2]=Ti.z,i[6]=ua.z,i[10]=pn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],M=n[3],S=n[7],y=n[11],E=n[15],T=i[0],A=i[4],P=i[8],_=i[12],b=i[1],C=i[5],N=i[9],F=i[13],V=i[2],Y=i[6],G=i[10],W=i[14],$=i[3],pt=i[7],ht=i[11],mt=i[15];return r[0]=a*T+o*b+l*V+c*$,r[4]=a*A+o*C+l*Y+c*pt,r[8]=a*P+o*N+l*G+c*ht,r[12]=a*_+o*F+l*W+c*mt,r[1]=h*T+u*b+d*V+f*$,r[5]=h*A+u*C+d*Y+f*pt,r[9]=h*P+u*N+d*G+f*ht,r[13]=h*_+u*F+d*W+f*mt,r[2]=p*T+x*b+g*V+m*$,r[6]=p*A+x*C+g*Y+m*pt,r[10]=p*P+x*N+g*G+m*ht,r[14]=p*_+x*F+g*W+m*mt,r[3]=M*T+S*b+y*V+E*$,r[7]=M*A+S*C+y*Y+E*pt,r[11]=M*P+S*N+y*G+E*ht,r[15]=M*_+S*F+y*W+E*mt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],M=l*f-c*d,S=o*f-c*u,y=o*d-l*u,E=a*f-c*h,T=a*d-l*h,A=a*u-o*h;return e*(x*M-g*S+m*y)-n*(p*M-g*E+m*T)+i*(p*S-x*E+m*A)-r*(p*y-x*T+g*A)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],M=u*g*c-x*d*c+x*l*f-o*g*f-u*l*m+o*d*m,S=p*d*c-h*g*c-p*l*f+a*g*f+h*l*m-a*d*m,y=h*x*c-p*u*c+p*o*f-a*x*f-h*o*m+a*u*m,E=p*u*l-h*x*l-p*o*d+a*x*d+h*o*g-a*u*g,T=e*M+n*S+i*y+r*E;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/T;return t[0]=M*A,t[1]=(x*d*r-u*g*r-x*i*f+n*g*f+u*i*m-n*d*m)*A,t[2]=(o*g*r-x*l*r+x*i*c-n*g*c-o*i*m+n*l*m)*A,t[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*f-n*l*f)*A,t[4]=S*A,t[5]=(h*g*r-p*d*r+p*i*f-e*g*f-h*i*m+e*d*m)*A,t[6]=(p*l*r-a*g*r-p*i*c+e*g*c+a*i*m-e*l*m)*A,t[7]=(a*d*r-h*l*r+h*i*c-e*d*c-a*i*f+e*l*f)*A,t[8]=y*A,t[9]=(p*u*r-h*x*r-p*n*f+e*x*f+h*n*m-e*u*m)*A,t[10]=(a*x*r-p*o*r+p*n*c-e*x*c-a*n*m+e*o*m)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*A,t[12]=E*A,t[13]=(h*x*i-p*u*i+p*n*d-e*x*d-h*n*g+e*u*g)*A,t[14]=(p*o*i-a*x*i-p*n*l+e*x*l+a*n*g-e*o*g)*A,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*d+e*o*d)*A,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,x=a*h,g=a*u,m=o*u,M=l*c,S=l*h,y=l*u,E=n.x,T=n.y,A=n.z;return i[0]=(1-(x+m))*E,i[1]=(f+y)*E,i[2]=(p-S)*E,i[3]=0,i[4]=(f-y)*T,i[5]=(1-(d+m))*T,i[6]=(g+M)*T,i[7]=0,i[8]=(p+S)*A,i[9]=(g-M)*A,i[10]=(1-(d+x))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;if(t.x=i[12],t.y=i[13],t.z=i[14],this.determinant()===0)return n.set(1,1,1),e.identity(),this;let r=Cs.set(i[0],i[1],i[2]).length();const a=Cs.set(i[4],i[5],i[6]).length(),o=Cs.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),Nn.copy(this);const c=1/r,h=1/a,u=1/o;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=h,Nn.elements[5]*=h,Nn.elements[6]*=h,Nn.elements[8]*=u,Nn.elements[9]*=u,Nn.elements[10]*=u,e.setFromRotationMatrix(Nn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=ti,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i);let p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===ti)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===eo)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=ti,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i);let p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===ti)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===eo)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Cs=new L,Nn=new Zt,bp=new L(0,0,0),wp=new L(1,1,1),Ti=new L,ua=new L,pn=new L,_h=new Zt,yh=new ms;class ri{constructor(t=0,e=0,n=0,i=ri.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ht(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ht(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ht(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:It("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return _h.makeRotationFromQuaternion(t),this.setFromRotationMatrix(_h,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return yh.setFromEuler(this),this.setFromQuaternion(yh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ri.DEFAULT_ORDER="XYZ";class kc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ep=0;const Mh=new L,Ps=new ms,hi=new Zt,da=new L,pr=new L,Tp=new L,Ap=new ms,Sh=new L(1,0,0),bh=new L(0,1,0),wh=new L(0,0,1),Eh={type:"added"},Rp={type:"removed"},Ls={type:"childadded",child:null},ko={type:"childremoved",child:null};class Me extends or{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ep++}),this.uuid=vs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Me.DEFAULT_UP.clone();const t=new L,e=new ri,n=new ms,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Zt},normalMatrix:{value:new Nt}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=Me.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new kc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.premultiply(Ps),this}rotateX(t){return this.rotateOnAxis(Sh,t)}rotateY(t){return this.rotateOnAxis(bh,t)}rotateZ(t){return this.rotateOnAxis(wh,t)}translateOnAxis(t,e){return Mh.copy(t).applyQuaternion(this.quaternion),this.position.add(Mh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Sh,t)}translateY(t){return this.translateOnAxis(bh,t)}translateZ(t){return this.translateOnAxis(wh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?da.copy(t):da.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(pr,da,this.up):hi.lookAt(da,pr,this.up),this.quaternion.setFromRotationMatrix(hi),i&&(hi.extractRotation(i.matrixWorld),Ps.setFromRotationMatrix(hi),this.quaternion.premultiply(Ps.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Eh),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null):Kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Rp),ko.child=t,this.dispatchEvent(ko),ko.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hi.multiply(t.parent.matrixWorld)),t.applyMatrix4(hi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Eh),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,t,Tp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,Ap,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Me.DEFAULT_UP=new L(0,1,0);Me.DEFAULT_MATRIX_AUTO_UPDATE=!0;Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Fn=new L,ui=new L,Uo=new L,di=new L,Is=new L,Ds=new L,Th=new L,No=new L,Fo=new L,Oo=new L,Bo=new Re,zo=new Re,Go=new Re;class zn{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Fn.subVectors(t,e),i.cross(Fn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Fn.subVectors(i,e),ui.subVectors(n,e),Uo.subVectors(t,e);const a=Fn.dot(Fn),o=Fn.dot(ui),l=Fn.dot(Uo),c=ui.dot(ui),h=ui.dot(Uo),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,di)===null?!1:di.x>=0&&di.y>=0&&di.x+di.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,di.x),l.addScaledVector(a,di.y),l.addScaledVector(o,di.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Bo.setScalar(0),zo.setScalar(0),Go.setScalar(0),Bo.fromBufferAttribute(t,e),zo.fromBufferAttribute(t,n),Go.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Bo,r.x),a.addScaledVector(zo,r.y),a.addScaledVector(Go,r.z),a}static isFrontFacing(t,e,n,i){return Fn.subVectors(n,e),ui.subVectors(t,e),Fn.cross(ui).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Fn.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),Fn.cross(ui).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return zn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return zn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return zn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return zn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return zn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Is.subVectors(i,n),Ds.subVectors(r,n),No.subVectors(t,n);const l=Is.dot(No),c=Ds.dot(No);if(l<=0&&c<=0)return e.copy(n);Fo.subVectors(t,i);const h=Is.dot(Fo),u=Ds.dot(Fo);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Is,a);Oo.subVectors(t,r);const f=Is.dot(Oo),p=Ds.dot(Oo);if(p>=0&&f<=p)return e.copy(r);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(Ds,o);const g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return Th.subVectors(r,i),o=(u-h)/(u-h+(f-p)),e.copy(i).addScaledVector(Th,o);const m=1/(g+x+d);return a=x*m,o=d*m,e.copy(n).addScaledVector(Is,a).addScaledVector(Ds,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const vd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ai={h:0,s:0,l:0},fa={h:0,s:0,l:0};function Vo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class lt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=In){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,$t.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=$t.workingColorSpace){return this.r=t,this.g=e,this.b=n,$t.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=$t.workingColorSpace){if(t=Ic(t,1),e=Ht(e,0,1),n=Ht(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Vo(a,r,t+1/3),this.g=Vo(a,r,t),this.b=Vo(a,r,t-1/3)}return $t.colorSpaceToWorking(this,i),this}setStyle(t,e=In){function n(r){r!==void 0&&parseFloat(r)<1&&It("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:It("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);It("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=In){const n=vd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):It("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xi(t.r),this.g=xi(t.g),this.b=xi(t.b),this}copyLinearToSRGB(t){return this.r=Zs(t.r),this.g=Zs(t.g),this.b=Zs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=In){return $t.workingToColorSpace(Ve.copy(this),t),Math.round(Ht(Ve.r*255,0,255))*65536+Math.round(Ht(Ve.g*255,0,255))*256+Math.round(Ht(Ve.b*255,0,255))}getHexString(t=In){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=$t.workingColorSpace){$t.workingToColorSpace(Ve.copy(this),e);const n=Ve.r,i=Ve.g,r=Ve.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=$t.workingColorSpace){return $t.workingToColorSpace(Ve.copy(this),e),t.r=Ve.r,t.g=Ve.g,t.b=Ve.b,t}getStyle(t=In){$t.workingToColorSpace(Ve.copy(this),t);const e=Ve.r,n=Ve.g,i=Ve.b;return t!==In?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Ai),this.setHSL(Ai.h+t,Ai.s+e,Ai.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ai),t.getHSL(fa);const n=kr(Ai.h,fa.h,e),i=kr(Ai.s,fa.s,e),r=kr(Ai.l,fa.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ve=new lt;lt.NAMES=vd;let Cp=0;class Ms extends or{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=vs(),this.name="",this.type="Material",this.blending=$s,this.side=Vi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ml,this.blendDst=gl,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new lt(0,0,0),this.blendAlpha=0,this.depthFunc=Qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ws,this.stencilZFail=ws,this.stencilZPass=ws,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){It(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){It(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==$s&&(n.blending=this.blending),this.side!==Vi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ml&&(n.blendSrc=this.blendSrc),this.blendDst!==gl&&(n.blendDst=this.blendDst),this.blendEquation!==as&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Qs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ws&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ws&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ws&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class bn extends Ms{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.combine=ed,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ie=new L,pa=new vt;let Pp=0;class Xe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Pp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=uh,this.updateRanges=[],this.gpuType=Vn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)pa.fromBufferAttribute(this,e),pa.applyMatrix3(t),this.setXY(e,pa.x,pa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Hs(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=je(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Hs(e,this.array)),e}setX(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Hs(e,this.array)),e}setY(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Hs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Hs(e,this.array)),e}setW(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),n=je(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),n=je(n,this.array),i=je(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),n=je(n,this.array),i=je(i,this.array),r=je(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==uh&&(t.usage=this.usage),t}}class _d extends Xe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class yd extends Xe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Wt extends Xe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Lp=0;const Rn=new Zt,Ho=new Me,ks=new L,mn=new _s,mr=new _s,Ne=new L;class Ee extends or{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=vs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(gd(t)?yd:_d)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Nt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Rn.makeRotationFromQuaternion(t),this.applyMatrix4(Rn),this}rotateX(t){return Rn.makeRotationX(t),this.applyMatrix4(Rn),this}rotateY(t){return Rn.makeRotationY(t),this.applyMatrix4(Rn),this}rotateZ(t){return Rn.makeRotationZ(t),this.applyMatrix4(Rn),this}translate(t,e,n){return Rn.makeTranslation(t,e,n),this.applyMatrix4(Rn),this}scale(t,e,n){return Rn.makeScale(t,e,n),this.applyMatrix4(Rn),this}lookAt(t){return Ho.lookAt(t),Ho.updateMatrix(),this.applyMatrix4(Ho.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ks).negate(),this.translate(ks.x,ks.y,ks.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Wt(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&It("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _s);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ne.addVectors(this.boundingBox.min,mn.min),this.boundingBox.expandByPoint(Ne),Ne.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(Ne)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ys);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];mr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ne.addVectors(mn.min,mr.min),mn.expandByPoint(Ne),Ne.addVectors(mn.max,mr.max),mn.expandByPoint(Ne)):(mn.expandByPoint(mr.min),mn.expandByPoint(mr.max))}mn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ne.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ne));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ne.fromBufferAttribute(o,c),l&&(ks.fromBufferAttribute(t,c),Ne.add(ks)),i=Math.max(i,n.distanceToSquared(Ne))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Xe(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new L,l[P]=new L;const c=new L,h=new L,u=new L,d=new vt,f=new vt,p=new vt,x=new L,g=new L;function m(P,_,b){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,_),u.fromBufferAttribute(n,b),d.fromBufferAttribute(r,P),f.fromBufferAttribute(r,_),p.fromBufferAttribute(r,b),h.sub(c),u.sub(c),f.sub(d),p.sub(d);const C=1/(f.x*p.y-p.x*f.y);isFinite(C)&&(x.copy(h).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(C),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(C),o[P].add(x),o[_].add(x),o[b].add(x),l[P].add(g),l[_].add(g),l[b].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let P=0,_=M.length;P<_;++P){const b=M[P],C=b.start,N=b.count;for(let F=C,V=C+N;F<V;F+=3)m(t.getX(F+0),t.getX(F+1),t.getX(F+2))}const S=new L,y=new L,E=new L,T=new L;function A(P){E.fromBufferAttribute(i,P),T.copy(E);const _=o[P];S.copy(_),S.sub(E.multiplyScalar(E.dot(_))).normalize(),y.crossVectors(T,_);const C=y.dot(l[P])<0?-1:1;a.setXYZW(P,S.x,S.y,S.z,C)}for(let P=0,_=M.length;P<_;++P){const b=M[P],C=b.start,N=b.count;for(let F=C,V=C+N;F<V;F+=3)A(t.getX(F+0)),A(t.getX(F+1)),A(t.getX(F+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Xe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ne.fromBufferAttribute(t,e),Ne.normalize(),t.setXYZ(e,Ne.x,Ne.y,Ne.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Xe(d,h,u)}if(this.index===null)return It("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ee,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ah=new Zt,Zi=new fo,ma=new ys,Rh=new L,ga=new L,xa=new L,va=new L,Wo=new L,_a=new L,Ch=new L,ya=new L;class Yt extends Me{constructor(t=new Ee,e=new bn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){_a.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Wo.fromBufferAttribute(u,t),a?_a.addScaledVector(Wo,h):_a.addScaledVector(Wo.sub(e),h))}e.add(_a)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ma.copy(n.boundingSphere),ma.applyMatrix4(r),Zi.copy(t.ray).recast(t.near),!(ma.containsPoint(Zi.origin)===!1&&(Zi.intersectSphere(ma,Rh)===null||Zi.origin.distanceToSquared(Rh)>(t.far-t.near)**2))&&(Ah.copy(r).invert(),Zi.copy(t.ray).applyMatrix4(Ah),!(n.boundingBox!==null&&Zi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Zi)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const g=d[p],m=a[g.materialIndex],M=Math.max(g.start,f.start),S=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let y=M,E=S;y<E;y+=3){const T=o.getX(y),A=o.getX(y+1),P=o.getX(y+2);i=Ma(this,m,t,n,c,h,u,T,A,P),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const M=o.getX(g),S=o.getX(g+1),y=o.getX(g+2);i=Ma(this,a,t,n,c,h,u,M,S,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const g=d[p],m=a[g.materialIndex],M=Math.max(g.start,f.start),S=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let y=M,E=S;y<E;y+=3){const T=y,A=y+1,P=y+2;i=Ma(this,m,t,n,c,h,u,T,A,P),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const M=g,S=g+1,y=g+2;i=Ma(this,a,t,n,c,h,u,M,S,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Ip(s,t,e,n,i,r,a,o){let l;if(t.side===hn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Vi,o),l===null)return null;ya.copy(o),ya.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(ya);return c<e.near||c>e.far?null:{distance:c,point:ya.clone(),object:s}}function Ma(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,ga),s.getVertexPosition(l,xa),s.getVertexPosition(c,va);const h=Ip(s,t,e,n,ga,xa,va,Ch);if(h){const u=new L;zn.getBarycoord(Ch,ga,xa,va,u),i&&(h.uv=zn.getInterpolatedAttribute(i,o,l,c,u,new vt)),r&&(h.uv1=zn.getInterpolatedAttribute(r,o,l,c,u,new vt)),a&&(h.normal=zn.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new L,materialIndex:0};zn.getNormal(ga,xa,va,d.normal),h.face=d,h.barycoord=u}return h}class cn extends Ee{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Wt(c,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(u,2));function p(x,g,m,M,S,y,E,T,A,P,_){const b=y/A,C=E/P,N=y/2,F=E/2,V=T/2,Y=A+1,G=P+1;let W=0,$=0;const pt=new L;for(let ht=0;ht<G;ht++){const mt=ht*C-F;for(let Gt=0;Gt<Y;Gt++){const Ot=Gt*b-N;pt[x]=Ot*M,pt[g]=mt*S,pt[m]=V,c.push(pt.x,pt.y,pt.z),pt[x]=0,pt[g]=0,pt[m]=T>0?1:-1,h.push(pt.x,pt.y,pt.z),u.push(Gt/A),u.push(1-ht/P),W+=1}}for(let ht=0;ht<P;ht++)for(let mt=0;mt<A;mt++){const Gt=d+mt+Y*ht,Ot=d+mt+Y*(ht+1),be=d+(mt+1)+Y*(ht+1),xe=d+(mt+1)+Y*ht;l.push(Gt,Ot,xe),l.push(Ot,be,xe),$+=6}o.addGroup(f,$,_),f+=$,d+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ir(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(It("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Ke(s){const t={};for(let e=0;e<s.length;e++){const n=ir(s[e]);for(const i in n)t[i]=n[i]}return t}function Dp(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Md(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:$t.workingColorSpace}const kp={clone:ir,merge:Ke};var Up=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Np=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Dn extends Ms{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Up,this.fragmentShader=Np,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ir(t.uniforms),this.uniformsGroups=Dp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Sd extends Me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=ti,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Ri=new L,Ph=new vt,Lh=new vt;class yn extends Sd{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=qr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Dr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return qr*2*Math.atan(Math.tan(Dr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ri.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ri.x,Ri.y).multiplyScalar(-t/Ri.z),Ri.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ri.x,Ri.y).multiplyScalar(-t/Ri.z)}getViewSize(t,e){return this.getViewBounds(t,Ph,Lh),e.subVectors(Lh,Ph)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Dr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Us=-90,Ns=1;class Fp extends Me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new yn(Us,Ns,t,e);i.layers=this.layers,this.add(i);const r=new yn(Us,Ns,t,e);r.layers=this.layers,this.add(r);const a=new yn(Us,Ns,t,e);a.layers=this.layers,this.add(a);const o=new yn(Us,Ns,t,e);o.layers=this.layers,this.add(o);const l=new yn(Us,Ns,t,e);l.layers=this.layers,this.add(l);const c=new yn(Us,Ns,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===ti)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===eo)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class bd extends tn{constructor(t=[],e=ps,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class wd extends ii{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new bd(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new cn(5,5,5),r=new Dn({name:"CubemapFromEquirect",uniforms:ir(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:hn,blending:gi});r.uniforms.tEquirect.value=e;const a=new Yt(i,r),o=e.minFilter;return e.minFilter===Oi&&(e.minFilter=ze),new Fp(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class ue extends Me{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Op={type:"move"};class Xo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Op)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ue;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Uc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new lt(t),this.density=e}clone(){return new Uc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Bp extends Me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ri,this.environmentIntensity=1,this.environmentRotation=new ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Nc extends tn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Be,h=Be,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ih extends Xe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Fs=new Zt,Dh=new Zt,Sa=[],kh=new _s,zp=new Zt,gr=new Yt,xr=new ys;class jn extends Yt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ih(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,zp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new _s),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Fs),kh.copy(t.boundingBox).applyMatrix4(Fs),this.boundingBox.union(kh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ys),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Fs),xr.copy(t.boundingSphere).applyMatrix4(Fs),this.boundingSphere.union(xr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(gr.geometry=this.geometry,gr.material=this.material,gr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xr.copy(this.boundingSphere),xr.applyMatrix4(n),t.ray.intersectsSphere(xr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Fs),Dh.multiplyMatrices(n,Fs),gr.matrixWorld=Dh,gr.raycast(t,Sa);for(let a=0,o=Sa.length;a<o;a++){const l=Sa[a];l.instanceId=r,l.object=this,e.push(l)}Sa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ih(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Nc(new Float32Array(i*this.count),i,this.count,Tc,Vn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Yo=new L,Gp=new L,Vp=new Nt;class Ii{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Yo.subVectors(n,e).cross(Gp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Yo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Vp.getNormalMatrix(t),i=this.coplanarPoint(Yo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ji=new ys,Hp=new vt(.5,.5),ba=new L;class Fc{constructor(t=new Ii,e=new Ii,n=new Ii,i=new Ii,r=new Ii,a=new Ii){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ti,n=!1){const i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],M=r[12],S=r[13],y=r[14],E=r[15];if(i[0].setComponents(c-a,f-h,m-p,E-M).normalize(),i[1].setComponents(c+a,f+h,m+p,E+M).normalize(),i[2].setComponents(c+o,f+u,m+x,E+S).normalize(),i[3].setComponents(c-o,f-u,m-x,E-S).normalize(),n)i[4].setComponents(l,d,g,y).normalize(),i[5].setComponents(c-l,f-d,m-g,E-y).normalize();else if(i[4].setComponents(c-l,f-d,m-g,E-y).normalize(),e===ti)i[5].setComponents(c+l,f+d,m+g,E+y).normalize();else if(e===eo)i[5].setComponents(l,d,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ji.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ji.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ji)}intersectsSprite(t){Ji.center.set(0,0,0);const e=Hp.distanceTo(t.center);return Ji.radius=.7071067811865476+e,Ji.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ji)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(ba.x=i.normal.x>0?t.max.x:t.min.x,ba.y=i.normal.y>0?t.max.y:t.min.y,ba.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(ba)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ed extends Ms{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const io=new L,so=new L,Uh=new Zt,vr=new fo,wa=new ys,qo=new L,Nh=new L;class Wp extends Me{constructor(t=new Ee,e=new Ed){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)io.fromBufferAttribute(e,i-1),so.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=io.distanceTo(so);t.setAttribute("lineDistance",new Wt(n,1))}else It("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wa.copy(n.boundingSphere),wa.applyMatrix4(i),wa.radius+=r,t.ray.intersectsSphere(wa)===!1)return;Uh.copy(i).invert(),vr.copy(t.ray).applyMatrix4(Uh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=h.getX(x),M=h.getX(x+1),S=Ea(this,t,vr,l,m,M,x);S&&e.push(S)}if(this.isLineLoop){const x=h.getX(p-1),g=h.getX(f),m=Ea(this,t,vr,l,x,g,p-1);m&&e.push(m)}}else{const f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=Ea(this,t,vr,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){const x=Ea(this,t,vr,l,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ea(s,t,e,n,i,r,a){const o=s.geometry.attributes.position;if(io.fromBufferAttribute(o,i),so.fromBufferAttribute(o,r),e.distanceSqToSegment(io,so,qo,Nh)>n)return;qo.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(qo);if(!(c<t.near||c>t.far))return{distance:c,point:Nh.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}const Fh=new L,Oh=new L;class Bh extends Wp{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Fh.fromBufferAttribute(e,i),Oh.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Fh.distanceTo(Oh);t.setAttribute("lineDistance",new Wt(n,1))}else It("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Xp extends Ms{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const zh=new Zt,rc=new fo,Ta=new ys,Aa=new L;class Gh extends Me{constructor(t=new Ee,e=new Xp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ta.copy(n.boundingSphere),Ta.applyMatrix4(i),Ta.radius+=r,t.ray.intersectsSphere(Ta)===!1)return;zh.copy(i).invert(),rc.copy(t.ray).applyMatrix4(zh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,x=f;p<x;p++){const g=c.getX(p);Aa.fromBufferAttribute(u,g),Vh(Aa,g,l,i,t,e,this)}}else{const d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,x=f;p<x;p++)Aa.fromBufferAttribute(u,p),Vh(Aa,p,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Vh(s,t,e,n,i,r,a){const o=rc.distanceSqToPoint(s);if(o<e){const l=new L;rc.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class jr extends tn{constructor(t,e,n=si,i,r,a,o=Be,l=Be,c,h=yi,u=1){if(h!==yi&&h!==cs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Dc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Yp extends jr{constructor(t,e=si,n=ps,i,r,a=Be,o=Be,l,c=yi){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Td extends tn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Ur extends Ee{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,p=n*2+r,x=i+1,g=new L,m=new L;for(let M=0;M<=p;M++){let S=0,y=0,E=0,T=0;if(M<=n){const _=M/n,b=_*Math.PI/2;y=-h-t*Math.cos(b),E=t*Math.sin(b),T=-t*Math.cos(b),S=_*u}else if(M<=n+r){const _=(M-n)/r;y=-h+_*e,E=t,T=0,S=u+_*d}else{const _=(M-n-r)/n,b=_*Math.PI/2;y=h+t*Math.sin(b),E=t*Math.cos(b),T=t*Math.sin(b),S=u+d+_*u}const A=Math.max(0,Math.min(1,S/f));let P=0;M===0?P=.5/i:M===p&&(P=-.5/i);for(let _=0;_<=i;_++){const b=_/i,C=b*Math.PI*2,N=Math.sin(C),F=Math.cos(C);m.x=-E*F,m.y=y,m.z=E*N,o.push(m.x,m.y,m.z),g.set(-E*F,T,E*N),g.normalize(),l.push(g.x,g.y,g.z),c.push(b+P,A)}if(M>0){const _=(M-1)*x;for(let b=0;b<i;b++){const C=_+b,N=_+b+1,F=M*x+b,V=M*x+b+1;a.push(C,N,F),a.push(N,V,F)}}}this.setIndex(a),this.setAttribute("position",new Wt(o,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ur(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class Js extends Ee{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new L,h=new vt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Wt(a,3)),this.setAttribute("normal",new Wt(o,3)),this.setAttribute("uv",new Wt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Js(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class gs extends Ee{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let p=0;const x=[],g=n/2;let m=0;M(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Wt(u,3)),this.setAttribute("normal",new Wt(d,3)),this.setAttribute("uv",new Wt(f,2));function M(){const y=new L,E=new L;let T=0;const A=(e-t)/n;for(let P=0;P<=r;P++){const _=[],b=P/r,C=b*(e-t)+t;for(let N=0;N<=i;N++){const F=N/i,V=F*l+o,Y=Math.sin(V),G=Math.cos(V);E.x=C*Y,E.y=-b*n+g,E.z=C*G,u.push(E.x,E.y,E.z),y.set(Y,A,G).normalize(),d.push(y.x,y.y,y.z),f.push(F,1-b),_.push(p++)}x.push(_)}for(let P=0;P<i;P++)for(let _=0;_<r;_++){const b=x[_][P],C=x[_+1][P],N=x[_+1][P+1],F=x[_][P+1];(t>0||_!==0)&&(h.push(b,C,F),T+=3),(e>0||_!==r-1)&&(h.push(C,N,F),T+=3)}c.addGroup(m,T,0),m+=T}function S(y){const E=p,T=new vt,A=new L;let P=0;const _=y===!0?t:e,b=y===!0?1:-1;for(let N=1;N<=i;N++)u.push(0,g*b,0),d.push(0,b,0),f.push(.5,.5),p++;const C=p;for(let N=0;N<=i;N++){const V=N/i*l+o,Y=Math.cos(V),G=Math.sin(V);A.x=_*G,A.y=g*b,A.z=_*Y,u.push(A.x,A.y,A.z),d.push(0,b,0),T.x=Y*.5+.5,T.y=G*.5*b+.5,f.push(T.x,T.y),p++}for(let N=0;N<i;N++){const F=E+N,V=C+N;y===!0?h.push(V,V+1,F):h.push(V+1,V,F),P+=3}c.addGroup(m,P,y===!0?1:2),m+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gs(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Oc extends gs{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Oc(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ta extends Ee{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Wt(r,3)),this.setAttribute("normal",new Wt(r.slice(),3)),this.setAttribute("uv",new Wt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const S=new L,y=new L,E=new L;for(let T=0;T<e.length;T+=3)f(e[T+0],S),f(e[T+1],y),f(e[T+2],E),l(S,y,E,M)}function l(M,S,y,E){const T=E+1,A=[];for(let P=0;P<=T;P++){A[P]=[];const _=M.clone().lerp(y,P/T),b=S.clone().lerp(y,P/T),C=T-P;for(let N=0;N<=C;N++)N===0&&P===T?A[P][N]=_:A[P][N]=_.clone().lerp(b,N/C)}for(let P=0;P<T;P++)for(let _=0;_<2*(T-P)-1;_++){const b=Math.floor(_/2);_%2===0?(d(A[P][b+1]),d(A[P+1][b]),d(A[P][b])):(d(A[P][b+1]),d(A[P+1][b+1]),d(A[P+1][b]))}}function c(M){const S=new L;for(let y=0;y<r.length;y+=3)S.x=r[y+0],S.y=r[y+1],S.z=r[y+2],S.normalize().multiplyScalar(M),r[y+0]=S.x,r[y+1]=S.y,r[y+2]=S.z}function h(){const M=new L;for(let S=0;S<r.length;S+=3){M.x=r[S+0],M.y=r[S+1],M.z=r[S+2];const y=g(M)/2/Math.PI+.5,E=m(M)/Math.PI+.5;a.push(y,1-E)}p(),u()}function u(){for(let M=0;M<a.length;M+=6){const S=a[M+0],y=a[M+2],E=a[M+4],T=Math.max(S,y,E),A=Math.min(S,y,E);T>.9&&A<.1&&(S<.2&&(a[M+0]+=1),y<.2&&(a[M+2]+=1),E<.2&&(a[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,S){const y=M*3;S.x=t[y+0],S.y=t[y+1],S.z=t[y+2]}function p(){const M=new L,S=new L,y=new L,E=new L,T=new vt,A=new vt,P=new vt;for(let _=0,b=0;_<r.length;_+=9,b+=6){M.set(r[_+0],r[_+1],r[_+2]),S.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),T.set(a[b+0],a[b+1]),A.set(a[b+2],a[b+3]),P.set(a[b+4],a[b+5]),E.copy(M).add(S).add(y).divideScalar(3);const C=g(E);x(T,b+0,M,C),x(A,b+2,S,C),x(P,b+4,y,C)}}function x(M,S,y,E){E<0&&M.x===1&&(a[S]=M.x-1),y.x===0&&y.z===0&&(a[S]=E/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function m(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ta(t.vertices,t.indices,t.radius,t.detail)}}class po extends ta{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new po(t.radius,t.detail)}}class ai{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){It("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new vt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new L,i=[],r=[],a=[],o=new L,l=new Zt;for(let f=0;f<=t;f++){const p=f/t;i[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(Ht(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Ht(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Bc extends ai{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new vt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class qp extends Bc{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function zc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const Ra=new L,jo=new zc,Ko=new zc,$o=new zc;class jp extends ai{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Ra.subVectors(i[0],i[1]).add(i[0]),c=Ra);const u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Ra.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Ra),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),jo.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,x,g),Ko.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,x,g),$o.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(jo.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Ko.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),$o.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(jo.calc(l),Ko.calc(l),$o.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Hh(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Kp(s,t){const e=1-s;return e*e*t}function $p(s,t){return 2*(1-s)*s*t}function Zp(s,t){return s*s*t}function Nr(s,t,e,n){return Kp(s,t)+$p(s,e)+Zp(s,n)}function Jp(s,t){const e=1-s;return e*e*e*t}function Qp(s,t){const e=1-s;return 3*e*e*s*t}function tm(s,t){return 3*(1-s)*s*s*t}function em(s,t){return s*s*s*t}function Fr(s,t,e,n,i){return Jp(s,t)+Qp(s,e)+tm(s,n)+em(s,i)}class Ad extends ai{constructor(t=new vt,e=new vt,n=new vt,i=new vt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new vt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fr(t,i.x,r.x,a.x,o.x),Fr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class nm extends ai{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fr(t,i.x,r.x,a.x,o.x),Fr(t,i.y,r.y,a.y,o.y),Fr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Rd extends ai{constructor(t=new vt,e=new vt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new vt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new vt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class im extends ai{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Cd extends ai{constructor(t=new vt,e=new vt,n=new vt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new vt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Nr(t,i.x,r.x,a.x),Nr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class sm extends ai{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Nr(t,i.x,r.x,a.x),Nr(t,i.y,r.y,a.y),Nr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Pd extends ai{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new vt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Hh(o,l.x,c.x,h.x,u.x),Hh(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new vt().fromArray(i))}return this}}var Wh=Object.freeze({__proto__:null,ArcCurve:qp,CatmullRomCurve3:jp,CubicBezierCurve:Ad,CubicBezierCurve3:nm,EllipseCurve:Bc,LineCurve:Rd,LineCurve3:im,QuadraticBezierCurve:Cd,QuadraticBezierCurve3:sm,SplineCurve:Pd});class rm extends ai{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Wh[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Wh[i.type]().fromJSON(i))}return this}}class Xh extends rm{constructor(t){super(),this.type="Path",this.currentPoint=new vt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Rd(this.currentPoint.clone(),new vt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Cd(this.currentPoint.clone(),new vt(t,e),new vt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Ad(this.currentPoint.clone(),new vt(t,e),new vt(n,i),new vt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Pd(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new Bc(t,e,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Ld extends Xh{constructor(t){super(t),this.uuid=vs(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Xh().fromJSON(i))}return this}}function am(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=Id(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=um(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<i;d+=e){const f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Kr(r,a,e,o,l,c,0),a}function Id(s,t,e,n,i){let r;if(i===Sm(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=Yh(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Yh(a/n|0,s[a],s[a+1],r);return r&&sr(r,r.next)&&(Zr(r),r=r.next),r}function xs(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(sr(e,e.next)||we(e.prev,e,e.next)===0)){if(Zr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Kr(s,t,e,n,i,r,a){if(!s)return;!a&&r&&gm(s,n,i,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?lm(s,n,i,r):om(s)){t.push(l.i,s.i,c.i),Zr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=cm(xs(s),t),Kr(s,t,e,n,i,r,2)):a===2&&hm(s,t,e,n,i,r):Kr(xs(s),t,e,n,i,r,1);break}}}function om(s){const t=s.prev,e=s,n=s.next;if(we(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Ar(i,o,r,l,a,c,p.x,p.y)&&we(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function lm(s,t,e,n){const i=s.prev,r=s,a=s.next;if(we(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),x=Math.max(o,l,c),g=Math.max(h,u,d),m=ac(f,p,t,e,n),M=ac(x,g,t,e,n);let S=s.prevZ,y=s.nextZ;for(;S&&S.z>=m&&y&&y.z<=M;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=g&&S!==i&&S!==a&&Ar(o,h,l,u,c,d,S.x,S.y)&&we(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Ar(o,h,l,u,c,d,y.x,y.y)&&we(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=m;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=g&&S!==i&&S!==a&&Ar(o,h,l,u,c,d,S.x,S.y)&&we(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Ar(o,h,l,u,c,d,y.x,y.y)&&we(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function cm(s,t){let e=s;do{const n=e.prev,i=e.next.next;!sr(n,i)&&kd(n,e,e.next,i)&&$r(n,i)&&$r(i,n)&&(t.push(n.i,e.i,i.i),Zr(e),Zr(e.next),e=s=i),e=e.next}while(e!==s);return xs(e)}function hm(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&_m(a,o)){let l=Ud(a,o);a=xs(a,a.next),l=xs(l,l.next),Kr(a,t,e,n,i,r,0),Kr(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function um(s,t,e,n){const i=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Id(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(vm(c))}i.sort(dm);for(let r=0;r<i.length;r++)e=fm(i[r],e);return e}function dm(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function fm(s,t){const e=pm(s,t);if(!e)return t;const n=Ud(e,s);return xs(n,n.next),xs(e,e.next)}function pm(s,t){let e=t;const n=s.x,i=s.y;let r=-1/0,a;if(sr(s,e))return e;do{if(sr(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Dd(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){const u=Math.abs(i-e.y)/(n-e.x);$r(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&mm(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function mm(s,t){return we(s.prev,s,t.prev)<0&&we(t.next,s,s.next)<0}function gm(s,t,e,n){let i=s;do i.z===0&&(i.z=ac(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,xm(i)}function xm(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function ac(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function vm(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Dd(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Ar(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&Dd(s,t,e,n,i,r,a,o)}function _m(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!ym(s,t)&&($r(s,t)&&$r(t,s)&&Mm(s,t)&&(we(s.prev,s,t.prev)||we(s,t.prev,t))||sr(s,t)&&we(s.prev,s,s.next)>0&&we(t.prev,t,t.next)>0)}function we(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function sr(s,t){return s.x===t.x&&s.y===t.y}function kd(s,t,e,n){const i=Pa(we(s,t,e)),r=Pa(we(s,t,n)),a=Pa(we(e,n,s)),o=Pa(we(e,n,t));return!!(i!==r&&a!==o||i===0&&Ca(s,e,t)||r===0&&Ca(s,n,t)||a===0&&Ca(e,s,n)||o===0&&Ca(e,t,n))}function Ca(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Pa(s){return s>0?1:s<0?-1:0}function ym(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&kd(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function $r(s,t){return we(s.prev,s,s.next)<0?we(s,t,s.next)>=0&&we(s,s.prev,t)>=0:we(s,t,s.prev)<0||we(s,s.next,t)<0}function Mm(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Ud(s,t){const e=oc(s.i,s.x,s.y),n=oc(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Yh(s,t,e,n){const i=oc(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Zr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function oc(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Sm(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class bm{static triangulate(t,e,n=2){return am(t,e,n)}}class Or{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Or.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];qh(t),jh(n,t);let a=t.length;e.forEach(qh);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,jh(n,e[l]);const o=bm.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function qh(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function jh(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class us extends ta{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new us(t.radius,t.detail)}}class rr extends ta{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new rr(t.radius,t.detail)}}class lr extends Ee{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<h;m++){const M=m*d-a;for(let S=0;S<c;S++){const y=S*u-r;p.push(y,-M,0),x.push(0,0,1),g.push(S/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){const S=M+c*m,y=M+c*(m+1),E=M+1+c*(m+1),T=M+1+c*m;f.push(S,y,T),f.push(y,E,T)}this.setIndex(f),this.setAttribute("position",new Wt(p,3)),this.setAttribute("normal",new Wt(x,3)),this.setAttribute("uv",new Wt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new lr(t.width,t.height,t.widthSegments,t.heightSegments)}}class mo extends Ee{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const d=(e-t)/i,f=new L,p=new vt;for(let x=0;x<=i;x++){for(let g=0;g<=n;g++){const m=r+g/n*a;f.x=u*Math.cos(m),f.y=u*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,h.push(p.x,p.y)}u+=d}for(let x=0;x<i;x++){const g=x*(n+1);for(let m=0;m<n;m++){const M=m+g,S=M,y=M+n+1,E=M+n+2,T=M+1;o.push(S,y,T),o.push(y,E,T)}}this.setIndex(o),this.setAttribute("position",new Wt(l,3)),this.setAttribute("normal",new Wt(c,3)),this.setAttribute("uv",new Wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mo(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Gc extends Ee{constructor(t=new Ld([new vt(0,.5),new vt(-.5,-.5),new vt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],i=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Wt(i,3)),this.setAttribute("normal",new Wt(r,3)),this.setAttribute("uv",new Wt(a,2));function c(h){const u=i.length/3,d=h.extractPoints(e);let f=d.shape;const p=d.holes;Or.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){const M=p[g];Or.isClockWise(M)===!0&&(p[g]=M.reverse())}const x=Or.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){const M=p[g];f=f.concat(M)}for(let g=0,m=f.length;g<m;g++){const M=f[g];i.push(M.x,M.y,0),r.push(0,0,1),a.push(M.x,M.y)}for(let g=0,m=x.length;g<m;g++){const M=x[g],S=M[0]+u,y=M[1]+u,E=M[2]+u;n.push(S,y,E),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return wm(e,t)}static fromJSON(t,e){const n=[];for(let i=0,r=t.shapes.length;i<r;i++){const a=e[t.shapes[i]];n.push(a)}return new Gc(n,t.curveSegments)}}function wm(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){const i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}class Jr extends Ee{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new L,d=new L,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){const M=[],S=m/n;let y=0;m===0&&a===0?y=.5/e:m===n&&l===Math.PI&&(y=-.5/e);for(let E=0;E<=e;E++){const T=E/e;u.x=-t*Math.cos(i+T*r)*Math.sin(a+S*o),u.y=t*Math.cos(a+S*o),u.z=t*Math.sin(i+T*r)*Math.sin(a+S*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(T+y,1-S),M.push(c++)}h.push(M)}for(let m=0;m<n;m++)for(let M=0;M<e;M++){const S=h[m][M+1],y=h[m][M],E=h[m+1][M],T=h[m+1][M+1];(m!==0||a>0)&&f.push(S,y,T),(m!==n-1||l<Math.PI)&&f.push(y,E,T)}this.setIndex(f),this.setAttribute("position",new Wt(p,3)),this.setAttribute("normal",new Wt(x,3)),this.setAttribute("uv",new Wt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Jr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Vc extends Ee{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new L,u=new L,d=new L;for(let f=0;f<=n;f++)for(let p=0;p<=i;p++){const x=p/i*r,g=f/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(x),u.y=(t+e*Math.cos(g))*Math.sin(x),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(p/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let p=1;p<=i;p++){const x=(i+1)*f+p-1,g=(i+1)*(f-1)+p-1,m=(i+1)*(f-1)+p,M=(i+1)*f+p;a.push(x,g,M),a.push(g,m,M)}this.setIndex(a),this.setAttribute("position",new Wt(o,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vc(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Em extends Dn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class he extends Ms{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=md,this.normalScale=new vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ri,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Tm extends Ms{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Wf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Am extends Ms{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Hc extends Me{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new lt(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class Rm extends Hc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new lt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Zo=new Zt,Kh=new L,$h=new L;class Nd{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new vt(512,512),this.mapType=Mn,this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fc,this._frameExtents=new vt(1,1),this._viewportCount=1,this._viewports=[new Re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Kh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Kh),$h.setFromMatrixPosition(t.target.matrixWorld),e.lookAt($h),e.updateMatrixWorld(),Zo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zo,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Zo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Cm extends Nd{constructor(){super(new yn(90,1,.5,500)),this.isPointLightShadow=!0}}class Rr extends Hc{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Cm}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}}class Wc extends Sd{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Pm extends Nd{constructor(){super(new Wc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Jo extends Hc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.shadow=new Pm}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class Lm extends yn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}const Zh=new Zt;class Im{constructor(t,e,n=0,i=1/0){this.ray=new fo(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new kc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Kt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Zh.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Zh),this}intersectObject(t,e=!0,n=[]){return lc(t,this,n,e),n.sort(Jh),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)lc(t[i],this,n,e);return n.sort(Jh),n}}function Jh(s,t){return s.distance-t.distance}function lc(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)lc(r[a],t,e,!0)}}function Qh(s,t,e,n){const i=Dm(n);switch(e){case fd:return s*t;case Tc:return s*t/i.components*i.byteLength;case Ac:return s*t/i.components*i.byteLength;case er:return s*t*2/i.components*i.byteLength;case Rc:return s*t*2/i.components*i.byteLength;case pd:return s*t*3/i.components*i.byteLength;case Hn:return s*t*4/i.components*i.byteLength;case Cc:return s*t*4/i.components*i.byteLength;case Ga:case Va:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ha:case Wa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Rl:case Pl:return Math.max(s,16)*Math.max(t,8)/4;case Al:case Cl:return Math.max(s,8)*Math.max(t,8)/2;case Ll:case Il:case kl:case Ul:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Dl:case Nl:case Fl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Bl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case zl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Xl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Yl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case ql:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case jl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Kl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case $l:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Zl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Jl:case Ql:case tc:return Math.ceil(s/4)*Math.ceil(t/4)*16;case ec:case nc:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ic:case sc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Dm(s){switch(s){case Mn:case cd:return{byteLength:1,components:1};case Wr:case hd:case _i:return{byteLength:2,components:1};case wc:case Ec:return{byteLength:2,components:4};case si:case bc:case Vn:return{byteLength:4,components:1};case ud:case dd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Mc}}));typeof window<"u"&&(window.__THREE__?It("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Mc);function Fd(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function km(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){const p=u[d],x=u[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){const x=u[f];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Um=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Nm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Fm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Om=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Vm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Wm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ym=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Km=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,$m=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Jm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,t0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,e0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,n0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,i0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,s0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,r0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,a0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,o0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,l0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,c0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,h0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,u0="gl_FragColor = linearToOutputTexel( gl_FragColor );",d0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,f0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,p0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,m0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,g0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,x0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,v0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,y0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,M0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,S0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,b0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,w0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,E0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,T0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,A0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,R0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,C0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,P0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,L0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,I0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,D0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( vec3( 1.0 ) - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,k0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,U0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,N0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,F0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,O0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,B0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,G0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,V0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,H0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,W0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,X0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Y0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,q0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,j0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,K0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Z0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,J0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Q0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,eg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ng=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ig=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,sg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ag=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,og=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,hg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ug=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,fg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 0, 5, phi ).x + bitangent * vogelDiskSample( 0, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 1, 5, phi ).x + bitangent * vogelDiskSample( 1, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 2, 5, phi ).x + bitangent * vogelDiskSample( 2, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 3, 5, phi ).x + bitangent * vogelDiskSample( 3, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 4, 5, phi ).x + bitangent * vogelDiskSample( 4, 5, phi ).y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadow = step( depth, dp );
			#else
				shadow = step( dp, depth );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,_g=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Mg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Sg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,wg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Eg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Tg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ag=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Cg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Lg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Dg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const kg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ug=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Hg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Xg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Kg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$g=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Qg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ex=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,nx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ix=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,rx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ax=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ox=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,cx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ux=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,dx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ft={alphahash_fragment:Um,alphahash_pars_fragment:Nm,alphamap_fragment:Fm,alphamap_pars_fragment:Om,alphatest_fragment:Bm,alphatest_pars_fragment:zm,aomap_fragment:Gm,aomap_pars_fragment:Vm,batching_pars_vertex:Hm,batching_vertex:Wm,begin_vertex:Xm,beginnormal_vertex:Ym,bsdfs:qm,iridescence_fragment:jm,bumpmap_pars_fragment:Km,clipping_planes_fragment:$m,clipping_planes_pars_fragment:Zm,clipping_planes_pars_vertex:Jm,clipping_planes_vertex:Qm,color_fragment:t0,color_pars_fragment:e0,color_pars_vertex:n0,color_vertex:i0,common:s0,cube_uv_reflection_fragment:r0,defaultnormal_vertex:a0,displacementmap_pars_vertex:o0,displacementmap_vertex:l0,emissivemap_fragment:c0,emissivemap_pars_fragment:h0,colorspace_fragment:u0,colorspace_pars_fragment:d0,envmap_fragment:f0,envmap_common_pars_fragment:p0,envmap_pars_fragment:m0,envmap_pars_vertex:g0,envmap_physical_pars_fragment:A0,envmap_vertex:x0,fog_vertex:v0,fog_pars_vertex:_0,fog_fragment:y0,fog_pars_fragment:M0,gradientmap_pars_fragment:S0,lightmap_pars_fragment:b0,lights_lambert_fragment:w0,lights_lambert_pars_fragment:E0,lights_pars_begin:T0,lights_toon_fragment:R0,lights_toon_pars_fragment:C0,lights_phong_fragment:P0,lights_phong_pars_fragment:L0,lights_physical_fragment:I0,lights_physical_pars_fragment:D0,lights_fragment_begin:k0,lights_fragment_maps:U0,lights_fragment_end:N0,logdepthbuf_fragment:F0,logdepthbuf_pars_fragment:O0,logdepthbuf_pars_vertex:B0,logdepthbuf_vertex:z0,map_fragment:G0,map_pars_fragment:V0,map_particle_fragment:H0,map_particle_pars_fragment:W0,metalnessmap_fragment:X0,metalnessmap_pars_fragment:Y0,morphinstance_vertex:q0,morphcolor_vertex:j0,morphnormal_vertex:K0,morphtarget_pars_vertex:$0,morphtarget_vertex:Z0,normal_fragment_begin:J0,normal_fragment_maps:Q0,normal_pars_fragment:tg,normal_pars_vertex:eg,normal_vertex:ng,normalmap_pars_fragment:ig,clearcoat_normal_fragment_begin:sg,clearcoat_normal_fragment_maps:rg,clearcoat_pars_fragment:ag,iridescence_pars_fragment:og,opaque_fragment:lg,packing:cg,premultiplied_alpha_fragment:hg,project_vertex:ug,dithering_fragment:dg,dithering_pars_fragment:fg,roughnessmap_fragment:pg,roughnessmap_pars_fragment:mg,shadowmap_pars_fragment:gg,shadowmap_pars_vertex:xg,shadowmap_vertex:vg,shadowmask_pars_fragment:_g,skinbase_vertex:yg,skinning_pars_vertex:Mg,skinning_vertex:Sg,skinnormal_vertex:bg,specularmap_fragment:wg,specularmap_pars_fragment:Eg,tonemapping_fragment:Tg,tonemapping_pars_fragment:Ag,transmission_fragment:Rg,transmission_pars_fragment:Cg,uv_pars_fragment:Pg,uv_pars_vertex:Lg,uv_vertex:Ig,worldpos_vertex:Dg,background_vert:kg,background_frag:Ug,backgroundCube_vert:Ng,backgroundCube_frag:Fg,cube_vert:Og,cube_frag:Bg,depth_vert:zg,depth_frag:Gg,distance_vert:Vg,distance_frag:Hg,equirect_vert:Wg,equirect_frag:Xg,linedashed_vert:Yg,linedashed_frag:qg,meshbasic_vert:jg,meshbasic_frag:Kg,meshlambert_vert:$g,meshlambert_frag:Zg,meshmatcap_vert:Jg,meshmatcap_frag:Qg,meshnormal_vert:tx,meshnormal_frag:ex,meshphong_vert:nx,meshphong_frag:ix,meshphysical_vert:sx,meshphysical_frag:rx,meshtoon_vert:ax,meshtoon_frag:ox,points_vert:lx,points_frag:cx,shadow_vert:hx,shadow_frag:ux,sprite_vert:dx,sprite_frag:fx},ut={common:{diffuse:{value:new lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Nt}},envmap:{envMap:{value:null},envMapRotation:{value:new Nt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Nt},normalScale:{value:new vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0},uvTransform:{value:new Nt}},sprite:{diffuse:{value:new lt(16777215)},opacity:{value:1},center:{value:new vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}}},Zn={basic:{uniforms:Ke([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:Ke([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new lt(0)}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:Ke([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new lt(0)},specular:{value:new lt(1118481)},shininess:{value:30}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:Ke([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:Ke([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new lt(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:Ke([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:Ke([ut.points,ut.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:Ke([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:Ke([ut.common,ut.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:Ke([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:Ke([ut.sprite,ut.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Nt}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distance:{uniforms:Ke([ut.common,ut.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distance_vert,fragmentShader:Ft.distance_frag},shadow:{uniforms:Ke([ut.lights,ut.fog,{color:{value:new lt(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};Zn.physical={uniforms:Ke([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Nt},clearcoatNormalScale:{value:new vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Nt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Nt},sheen:{value:0},sheenColor:{value:new lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Nt},transmissionSamplerSize:{value:new vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Nt},attenuationDistance:{value:0},attenuationColor:{value:new lt(0)},specularColor:{value:new lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Nt},anisotropyVector:{value:new vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Nt}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};const La={r:0,b:0,g:0},Qi=new ri,px=new Zt;function mx(s,t,e,n,i,r,a){const o=new lt(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function p(S){let y=S.isScene===!0?S.background:null;return y&&y.isTexture&&(y=(S.backgroundBlurriness>0?e:t).get(y)),y}function x(S){let y=!1;const E=p(S);E===null?m(o,l):E&&E.isColor&&(m(E,1),y=!0);const T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(S,y){const E=p(y);E&&(E.isCubeTexture||E.mapping===uo)?(h===void 0&&(h=new Yt(new cn(1,1,1),new Dn({name:"BackgroundCubeMaterial",uniforms:ir(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,A,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Qi.copy(y.backgroundRotation),Qi.x*=-1,Qi.y*=-1,Qi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Qi.y*=-1,Qi.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(px.makeRotationFromEuler(Qi)),h.material.toneMapped=$t.getTransfer(E.colorSpace)!==re,(u!==E||d!==E.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=E,d=E.version,f=s.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new Yt(new lr(2,2),new Dn({name:"BackgroundMaterial",uniforms:ir(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:Vi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=$t.getTransfer(E.colorSpace)!==re,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||d!==E.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=E,d=E.version,f=s.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,y){S.getRGB(La,Md(s)),n.buffers.color.setClear(La.r,La.g,La.b,y,a)}function M(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,y=1){o.set(S),l=y,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,m(o,l)},render:x,addToRenderList:g,dispose:M}}function gx(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(b,C,N,F,V){let Y=!1;const G=u(F,N,C);r!==G&&(r=G,c(r.object)),Y=f(b,F,N,V),Y&&p(b,F,N,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,y(b,C,N,F),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function u(b,C,N){const F=N.wireframe===!0;let V=n[b.id];V===void 0&&(V={},n[b.id]=V);let Y=V[C.id];Y===void 0&&(Y={},V[C.id]=Y);let G=Y[F];return G===void 0&&(G=d(l()),Y[F]=G),G}function d(b){const C=[],N=[],F=[];for(let V=0;V<e;V++)C[V]=0,N[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:N,attributeDivisors:F,object:b,attributes:{},index:null}}function f(b,C,N,F){const V=r.attributes,Y=C.attributes;let G=0;const W=N.getAttributes();for(const $ in W)if(W[$].location>=0){const ht=V[$];let mt=Y[$];if(mt===void 0&&($==="instanceMatrix"&&b.instanceMatrix&&(mt=b.instanceMatrix),$==="instanceColor"&&b.instanceColor&&(mt=b.instanceColor)),ht===void 0||ht.attribute!==mt||mt&&ht.data!==mt.data)return!0;G++}return r.attributesNum!==G||r.index!==F}function p(b,C,N,F){const V={},Y=C.attributes;let G=0;const W=N.getAttributes();for(const $ in W)if(W[$].location>=0){let ht=Y[$];ht===void 0&&($==="instanceMatrix"&&b.instanceMatrix&&(ht=b.instanceMatrix),$==="instanceColor"&&b.instanceColor&&(ht=b.instanceColor));const mt={};mt.attribute=ht,ht&&ht.data&&(mt.data=ht.data),V[$]=mt,G++}r.attributes=V,r.attributesNum=G,r.index=F}function x(){const b=r.newAttributes;for(let C=0,N=b.length;C<N;C++)b[C]=0}function g(b){m(b,0)}function m(b,C){const N=r.newAttributes,F=r.enabledAttributes,V=r.attributeDivisors;N[b]=1,F[b]===0&&(s.enableVertexAttribArray(b),F[b]=1),V[b]!==C&&(s.vertexAttribDivisor(b,C),V[b]=C)}function M(){const b=r.newAttributes,C=r.enabledAttributes;for(let N=0,F=C.length;N<F;N++)C[N]!==b[N]&&(s.disableVertexAttribArray(N),C[N]=0)}function S(b,C,N,F,V,Y,G){G===!0?s.vertexAttribIPointer(b,C,N,V,Y):s.vertexAttribPointer(b,C,N,F,V,Y)}function y(b,C,N,F){x();const V=F.attributes,Y=N.getAttributes(),G=C.defaultAttributeValues;for(const W in Y){const $=Y[W];if($.location>=0){let pt=V[W];if(pt===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(pt=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(pt=b.instanceColor)),pt!==void 0){const ht=pt.normalized,mt=pt.itemSize,Gt=t.get(pt);if(Gt===void 0)continue;const Ot=Gt.buffer,be=Gt.type,xe=Gt.bytesPerElement,q=be===s.INT||be===s.UNSIGNED_INT||pt.gpuType===bc;if(pt.isInterleavedBufferAttribute){const Z=pt.data,_t=Z.stride,Ut=pt.offset;if(Z.isInstancedInterleavedBuffer){for(let St=0;St<$.locationSize;St++)m($.location+St,Z.meshPerAttribute);b.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let St=0;St<$.locationSize;St++)g($.location+St);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let St=0;St<$.locationSize;St++)S($.location+St,mt/$.locationSize,be,ht,_t*xe,(Ut+mt/$.locationSize*St)*xe,q)}else{if(pt.isInstancedBufferAttribute){for(let Z=0;Z<$.locationSize;Z++)m($.location+Z,pt.meshPerAttribute);b.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=pt.meshPerAttribute*pt.count)}else for(let Z=0;Z<$.locationSize;Z++)g($.location+Z);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let Z=0;Z<$.locationSize;Z++)S($.location+Z,mt/$.locationSize,be,ht,mt*xe,mt/$.locationSize*Z*xe,q)}}else if(G!==void 0){const ht=G[W];if(ht!==void 0)switch(ht.length){case 2:s.vertexAttrib2fv($.location,ht);break;case 3:s.vertexAttrib3fv($.location,ht);break;case 4:s.vertexAttrib4fv($.location,ht);break;default:s.vertexAttrib1fv($.location,ht)}}}}M()}function E(){P();for(const b in n){const C=n[b];for(const N in C){const F=C[N];for(const V in F)h(F[V].object),delete F[V];delete C[N]}delete n[b]}}function T(b){if(n[b.id]===void 0)return;const C=n[b.id];for(const N in C){const F=C[N];for(const V in F)h(F[V].object),delete F[V];delete C[N]}delete n[b.id]}function A(b){for(const C in n){const N=n[C];if(N[b.id]===void 0)continue;const F=N[b.id];for(const V in F)h(F[V].object),delete F[V];delete N[b.id]}}function P(){_(),a=!0,r!==i&&(r=i,c(r.object))}function _(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:P,resetDefaultState:_,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:g,disableUnusedAttributes:M}}function xx(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let p=0;p<u;p++)f+=h[p];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)a(c[p],h[p],d[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let p=0;for(let x=0;x<u;x++)p+=h[x]*d[x];e.update(p,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function vx(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(A){return!(A!==Hn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const P=A===_i&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Mn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Vn&&!P)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(It("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:y,maxSamples:E,samples:T}}function _x(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new Ii,o=new Nt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{const M=r?0:n,S=M*4;let y=m.clippingState||null;l.value=y,y=h(p,d,S,f);for(let E=0;E!==S;++E)y[E]=e[E];m.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){const x=u!==null?u.length:0;let g=null;if(x!==0){if(g=l.value,p!==!0||g===null){const m=f+x*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,y=f;S!==x;++S,y+=4)a.copy(u[S]).applyMatrix4(M,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function yx(s){let t=new WeakMap;function e(a,o){return o===wl?a.mapping=ps:o===El&&(a.mapping=tr),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===wl||o===El)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new wd(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Bi=4,tu=[.125,.215,.35,.446,.526,.582],os=20,Mx=256,_r=new Wc,eu=new lt;let Qo=null,tl=0,el=0,nl=!1;const Sx=new L;class nu{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=Sx}=r;Qo=this._renderer.getRenderTarget(),tl=this._renderer.getActiveCubeFace(),el=this._renderer.getActiveMipmapLevel(),nl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ru(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=su(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Qo,tl,el),this._renderer.xr.enabled=nl,t.scissorTest=!1,Os(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ps||t.mapping===tr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Qo=this._renderer.getRenderTarget(),tl=this._renderer.getActiveCubeFace(),el=this._renderer.getActiveMipmapLevel(),nl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ze,minFilter:ze,generateMipmaps:!1,type:_i,format:Hn,colorSpace:nr,depthBuffer:!1},i=iu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=iu(t,e,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=bx(r)),this._blurMaterial=Ex(r,t,e),this._ggxMaterial=wx(r,t,e)}return i}_compileMaterial(t){const e=new Yt(new Ee,t);this._renderer.compile(e,_r)}_sceneToCubeUV(t,e,n,i,r){const l=new yn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(eu),u.toneMapping=ni,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Yt(new cn,new bn({name:"PMREM.Background",side:hn,depthWrite:!1,depthTest:!1})));const x=this._backgroundBox,g=x.material;let m=!1;const M=t.background;M?M.isColor&&(g.color.copy(M),t.background=null,m=!0):(g.color.copy(eu),m=!0);for(let S=0;S<6;S++){const y=S%3;y===0?(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[S],r.y,r.z)):y===1?(l.up.set(0,0,c[S]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[S],r.z)):(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[S]));const E=this._cubeSize;Os(i,y*E,S>2?E:0,E,E),u.setRenderTarget(i),m&&u.render(x,l),u.render(t,l)}u.toneMapping=f,u.autoClear=d,t.background=M}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ps||t.mapping===tr;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ru()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=su());const r=i?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Os(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,_r)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){const i=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),d=0+c*1.25,f=u*d,{_lodMax:p}=this,x=this._sizeLods[n],g=3*x*(n>p-Bi?n-p+Bi:0),m=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=f,l.mipInt.value=p-e,Os(r,g,m,3*x,2*x),i.setRenderTarget(r),i.render(o,_r),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,Os(t,g,m,3*x,2*x),i.setRenderTarget(t),i.render(o,_r)}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&Kt("blur direction must be either latitudinal or longitudinal!");const h=3,u=this._lodMeshes[i];u.material=c;const d=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*os-1),x=r/p,g=isFinite(r)?1+Math.floor(h*x):os;g>os&&It(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${os}`);const m=[];let M=0;for(let A=0;A<os;++A){const P=A/x,_=Math.exp(-P*P/2);m.push(_),A===0?M+=_:A<g&&(M+=2*_)}for(let A=0;A<m.length;A++)m[A]=m[A]/M;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:S}=this;d.dTheta.value=p,d.mipInt.value=S-n;const y=this._sizeLods[i],E=3*y*(i>S-Bi?i-S+Bi:0),T=4*(this._cubeSize-y);Os(e,E,T,3*y,2*y),l.setRenderTarget(e),l.render(u,_r)}}function bx(s){const t=[],e=[],n=[];let i=s;const r=s-Bi+1+tu.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);t.push(o);let l=1/o;a>s-Bi?l=tu[a-s+Bi-1]:a===0&&(l=0),e.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,p=6,x=3,g=2,m=1,M=new Float32Array(x*p*f),S=new Float32Array(g*p*f),y=new Float32Array(m*p*f);for(let T=0;T<f;T++){const A=T%3*2/3-1,P=T>2?0:-1,_=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];M.set(_,x*p*T),S.set(d,g*p*T);const b=[T,T,T,T,T,T];y.set(b,m*p*T)}const E=new Ee;E.setAttribute("position",new Xe(M,x)),E.setAttribute("uv",new Xe(S,g)),E.setAttribute("faceIndex",new Xe(y,m)),n.push(new Yt(E,null)),i>Bi&&i--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function iu(s,t,e){const n=new ii(s,t,e);return n.texture.mapping=uo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Os(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function wx(s,t,e){return new Dn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Mx,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:go(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Ex(s,t,e){const n=new Float32Array(os),i=new L(0,1,0);return new Dn({name:"SphericalGaussianBlur",defines:{n:os,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function su(){return new Dn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function ru(){return new Dn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function go(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Tx(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===wl||l===El,h=l===ps||l===tr;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new nu(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new nu(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Ax(s){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Yr("WebGLRenderer: "+n+" extension not supported."),i}}}function Rx(s,t,e,n){const i={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const p in d.attributes)t.remove(d.attributes[p]);d.removeEventListener("dispose",a),delete i[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)t.update(d[f],s.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,p=u.attributes.position;let x=0;if(f!==null){const M=f.array;x=f.version;for(let S=0,y=M.length;S<y;S+=3){const E=M[S+0],T=M[S+1],A=M[S+2];d.push(E,T,T,A,A,E)}}else if(p!==void 0){const M=p.array;x=p.version;for(let S=0,y=M.length/3-1;S<y;S+=3){const E=S+0,T=S+1,A=S+2;d.push(E,T,T,A,A,E)}}else return;const g=new(gd(d)?yd:_d)(d,1);g.version=x;const m=r.get(u);m&&t.remove(m),r.set(u,g)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Cx(s,t,e){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,p){p!==0&&(s.drawElementsInstanced(n,f,r,d*a,p),e.update(f,n,p))}function h(d,f,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];e.update(g,n,1)}function u(d,f,p,x){if(p===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<d.length;m++)c(d[m]/a,f[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,x,0,p);let m=0;for(let M=0;M<p;M++)m+=f[M]*x[M];e.update(m,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Px(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Kt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Lx(s,t,e){const n=new WeakMap,i=new Re;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let _=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",_)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let S=0;f===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let y=o.attributes.position.count*S,E=1;y>t.maxTextureSize&&(E=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const T=new Float32Array(y*E*4*u),A=new xd(T,y,E,u);A.type=Vn,A.needsUpdate=!0;const P=S*4;for(let b=0;b<u;b++){const C=g[b],N=m[b],F=M[b],V=y*E*4*b;for(let Y=0;Y<C.count;Y++){const G=Y*P;f===!0&&(i.fromBufferAttribute(C,Y),T[V+G+0]=i.x,T[V+G+1]=i.y,T[V+G+2]=i.z,T[V+G+3]=0),p===!0&&(i.fromBufferAttribute(N,Y),T[V+G+4]=i.x,T[V+G+5]=i.y,T[V+G+6]=i.z,T[V+G+7]=0),x===!0&&(i.fromBufferAttribute(F,Y),T[V+G+8]=i.x,T[V+G+9]=i.y,T[V+G+10]=i.z,T[V+G+11]=F.itemSize===4?i.w:1)}}d={count:u,texture:A,size:new vt(y,E)},n.set(o,d),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Ix(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Dx={[nd]:"LINEAR_TONE_MAPPING",[id]:"REINHARD_TONE_MAPPING",[sd]:"CINEON_TONE_MAPPING",[Sc]:"ACES_FILMIC_TONE_MAPPING",[ad]:"AGX_TONE_MAPPING",[od]:"NEUTRAL_TONE_MAPPING",[rd]:"CUSTOM_TONE_MAPPING"};function kx(s,t,e,n,i){const r=new ii(t,e,{type:s,depthBuffer:n,stencilBuffer:i}),a=new ii(t,e,{type:_i,depthBuffer:!1,stencilBuffer:!1}),o=new Ee;o.setAttribute("position",new Wt([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Wt([0,2,0,0,2,0],2));const l=new Em({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new Yt(o,l),h=new Wc(-1,1,1,-1,0,1);let u=null,d=null,f=!1,p,x=null,g=[],m=!1;this.setSize=function(M,S){r.setSize(M,S),a.setSize(M,S);for(let y=0;y<g.length;y++){const E=g[y];E.setSize&&E.setSize(M,S)}},this.setEffects=function(M){g=M,m=g.length>0&&g[0].isRenderPass===!0;const S=r.width,y=r.height;for(let E=0;E<g.length;E++){const T=g[E];T.setSize&&T.setSize(S,y)}},this.begin=function(M,S){if(f||M.toneMapping===ni&&g.length===0)return!1;if(x=S,S!==null){const y=S.width,E=S.height;(r.width!==y||r.height!==E)&&this.setSize(y,E)}return m===!1&&M.setRenderTarget(r),p=M.toneMapping,M.toneMapping=ni,!0},this.hasRenderPass=function(){return m},this.end=function(M,S){M.toneMapping=p,f=!0;let y=r,E=a;for(let T=0;T<g.length;T++){const A=g[T];if(A.enabled!==!1&&(A.render(M,E,y,S),A.needsSwap!==!1)){const P=y;y=E,E=P}}if(u!==M.outputColorSpace||d!==M.toneMapping){u=M.outputColorSpace,d=M.toneMapping,l.defines={},$t.getTransfer(u)===re&&(l.defines.SRGB_TRANSFER="");const T=Dx[d];T&&(l.defines[T]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=y.texture,M.setRenderTarget(x),M.render(c,h),x=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}const Od=new tn,cc=new jr(1,1),Bd=new xd,zd=new Mp,Gd=new bd,au=[],ou=[],lu=new Float32Array(16),cu=new Float32Array(9),hu=new Float32Array(4);function cr(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=au[i];if(r===void 0&&(r=new Float32Array(i),au[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function De(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function ke(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function xo(s,t){let e=ou[t];e===void 0&&(e=new Int32Array(t),ou[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Ux(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Nx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;s.uniform2fv(this.addr,t),ke(e,t)}}function Fx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(De(e,t))return;s.uniform3fv(this.addr,t),ke(e,t)}}function Ox(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;s.uniform4fv(this.addr,t),ke(e,t)}}function Bx(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(De(e,n))return;hu.set(n),s.uniformMatrix2fv(this.addr,!1,hu),ke(e,n)}}function zx(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(De(e,n))return;cu.set(n),s.uniformMatrix3fv(this.addr,!1,cu),ke(e,n)}}function Gx(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(De(e,n))return;lu.set(n),s.uniformMatrix4fv(this.addr,!1,lu),ke(e,n)}}function Vx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Hx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;s.uniform2iv(this.addr,t),ke(e,t)}}function Wx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;s.uniform3iv(this.addr,t),ke(e,t)}}function Xx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;s.uniform4iv(this.addr,t),ke(e,t)}}function Yx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function qx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;s.uniform2uiv(this.addr,t),ke(e,t)}}function jx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;s.uniform3uiv(this.addr,t),ke(e,t)}}function Kx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;s.uniform4uiv(this.addr,t),ke(e,t)}}function $x(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(cc.compareFunction=e.isReversedDepthBuffer()?Lc:Pc,r=cc):r=Od,e.setTexture2D(t||r,i)}function Zx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||zd,i)}function Jx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Gd,i)}function Qx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Bd,i)}function tv(s){switch(s){case 5126:return Ux;case 35664:return Nx;case 35665:return Fx;case 35666:return Ox;case 35674:return Bx;case 35675:return zx;case 35676:return Gx;case 5124:case 35670:return Vx;case 35667:case 35671:return Hx;case 35668:case 35672:return Wx;case 35669:case 35673:return Xx;case 5125:return Yx;case 36294:return qx;case 36295:return jx;case 36296:return Kx;case 35678:case 36198:case 36298:case 36306:case 35682:return $x;case 35679:case 36299:case 36307:return Zx;case 35680:case 36300:case 36308:case 36293:return Jx;case 36289:case 36303:case 36311:case 36292:return Qx}}function ev(s,t){s.uniform1fv(this.addr,t)}function nv(s,t){const e=cr(t,this.size,2);s.uniform2fv(this.addr,e)}function iv(s,t){const e=cr(t,this.size,3);s.uniform3fv(this.addr,e)}function sv(s,t){const e=cr(t,this.size,4);s.uniform4fv(this.addr,e)}function rv(s,t){const e=cr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function av(s,t){const e=cr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function ov(s,t){const e=cr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function lv(s,t){s.uniform1iv(this.addr,t)}function cv(s,t){s.uniform2iv(this.addr,t)}function hv(s,t){s.uniform3iv(this.addr,t)}function uv(s,t){s.uniform4iv(this.addr,t)}function dv(s,t){s.uniform1uiv(this.addr,t)}function fv(s,t){s.uniform2uiv(this.addr,t)}function pv(s,t){s.uniform3uiv(this.addr,t)}function mv(s,t){s.uniform4uiv(this.addr,t)}function gv(s,t,e){const n=this.cache,i=t.length,r=xo(e,i);De(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=cc:a=Od;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function xv(s,t,e){const n=this.cache,i=t.length,r=xo(e,i);De(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||zd,r[a])}function vv(s,t,e){const n=this.cache,i=t.length,r=xo(e,i);De(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Gd,r[a])}function _v(s,t,e){const n=this.cache,i=t.length,r=xo(e,i);De(n,r)||(s.uniform1iv(this.addr,r),ke(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Bd,r[a])}function yv(s){switch(s){case 5126:return ev;case 35664:return nv;case 35665:return iv;case 35666:return sv;case 35674:return rv;case 35675:return av;case 35676:return ov;case 5124:case 35670:return lv;case 35667:case 35671:return cv;case 35668:case 35672:return hv;case 35669:case 35673:return uv;case 5125:return dv;case 36294:return fv;case 36295:return pv;case 36296:return mv;case 35678:case 36198:case 36298:case 36306:case 35682:return gv;case 35679:case 36299:case 36307:return xv;case 35680:case 36300:case 36308:case 36293:return vv;case 36289:case 36303:case 36311:case 36292:return _v}}class Mv{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=tv(e.type)}}class Sv{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=yv(e.type)}}class bv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const il=/(\w+)(\])?(\[|\.)?/g;function uu(s,t){s.seq.push(t),s.map[t.id]=t}function wv(s,t,e){const n=s.name,i=n.length;for(il.lastIndex=0;;){const r=il.exec(n),a=il.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){uu(e,c===void 0?new Mv(o,s,t):new Sv(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new bv(o),uu(e,u)),e=u}}}class Xa{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);wv(o,l,this)}const i=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function du(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Ev=37297;let Tv=0;function Av(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const fu=new Nt;function Rv(s){$t._getMatrix(fu,$t.workingColorSpace,s);const t=`mat3( ${fu.elements.map(e=>e.toFixed(4))} )`;switch($t.getTransfer(s)){case to:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return It("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function pu(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Av(s.getShaderSource(t),o)}else return r}function Cv(s,t){const e=Rv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}const Pv={[nd]:"Linear",[id]:"Reinhard",[sd]:"Cineon",[Sc]:"ACESFilmic",[ad]:"AgX",[od]:"Neutral",[rd]:"Custom"};function Lv(s,t){const e=Pv[t];return e===void 0?(It("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ia=new L;function Iv(){$t.getLuminanceCoefficients(Ia);const s=Ia.x.toFixed(4),t=Ia.y.toFixed(4),e=Ia.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Dv(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Cr).join(`
`)}function kv(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Uv(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Cr(s){return s!==""}function mu(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function gu(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Nv=/^[ \t]*#include +<([\w\d./]+)>/gm;function hc(s){return s.replace(Nv,Ov)}const Fv=new Map;function Ov(s,t){let e=Ft[t];if(e===void 0){const n=Fv.get(t);if(n!==void 0)e=Ft[n],It('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return hc(e)}const Bv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xu(s){return s.replace(Bv,zv)}function zv(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function vu(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Gv={[Ir]:"SHADOWMAP_TYPE_PCF",[Tr]:"SHADOWMAP_TYPE_VSM"};function Vv(s){return Gv[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Hv={[ps]:"ENVMAP_TYPE_CUBE",[tr]:"ENVMAP_TYPE_CUBE",[uo]:"ENVMAP_TYPE_CUBE_UV"};function Wv(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":Hv[s.envMapMode]||"ENVMAP_TYPE_CUBE"}const Xv={[tr]:"ENVMAP_MODE_REFRACTION"};function Yv(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Xv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const qv={[ed]:"ENVMAP_BLENDING_MULTIPLY",[Gf]:"ENVMAP_BLENDING_MIX",[Vf]:"ENVMAP_BLENDING_ADD"};function jv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":qv[s.combine]||"ENVMAP_BLENDING_NONE"}function Kv(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function $v(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Vv(e),c=Wv(e),h=Yv(e),u=jv(e),d=Kv(e),f=Dv(e),p=kv(r),x=i.createProgram();let g,m,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Cr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Cr).join(`
`),m.length>0&&(m+=`
`)):(g=[vu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Cr).join(`
`),m=[vu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ni?"#define TONE_MAPPING":"",e.toneMapping!==ni?Ft.tonemapping_pars_fragment:"",e.toneMapping!==ni?Lv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,Cv("linearToOutputTexel",e.outputColorSpace),Iv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Cr).join(`
`)),a=hc(a),a=mu(a,e),a=gu(a,e),o=hc(o),o=mu(o,e),o=gu(o,e),a=xu(a),o=xu(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===dh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===dh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const S=M+g+a,y=M+m+o,E=du(i,i.VERTEX_SHADER,S),T=du(i,i.FRAGMENT_SHADER,y);i.attachShader(x,E),i.attachShader(x,T),e.index0AttributeName!==void 0?i.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(x,0,"position"),i.linkProgram(x);function A(C){if(s.debug.checkShaderErrors){const N=i.getProgramInfoLog(x)||"",F=i.getShaderInfoLog(E)||"",V=i.getShaderInfoLog(T)||"",Y=N.trim(),G=F.trim(),W=V.trim();let $=!0,pt=!0;if(i.getProgramParameter(x,i.LINK_STATUS)===!1)if($=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,x,E,T);else{const ht=pu(i,E,"vertex"),mt=pu(i,T,"fragment");Kt("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(x,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+Y+`
`+ht+`
`+mt)}else Y!==""?It("WebGLProgram: Program Info Log:",Y):(G===""||W==="")&&(pt=!1);pt&&(C.diagnostics={runnable:$,programLog:Y,vertexShader:{log:G,prefix:g},fragmentShader:{log:W,prefix:m}})}i.deleteShader(E),i.deleteShader(T),P=new Xa(i,x),_=Uv(i,x)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let _;this.getAttributes=function(){return _===void 0&&A(this),_};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=i.getProgramParameter(x,Ev)),b},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Tv++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=E,this.fragmentShader=T,this}let Zv=0;class Jv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Qv(t),e.set(t,n)),n}}class Qv{constructor(t){this.id=Zv++,this.code=t,this.usedTimes=0}}function t_(s,t,e,n,i,r,a){const o=new kc,l=new Jv,c=new Set,h=[],u=new Map,d=i.logarithmicDepthBuffer;let f=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(_){return c.add(_),_===0?"uv":`uv${_}`}function g(_,b,C,N,F){const V=N.fog,Y=F.geometry,G=_.isMeshStandardMaterial?N.environment:null,W=(_.isMeshStandardMaterial?e:t).get(_.envMap||G),$=W&&W.mapping===uo?W.image.height:null,pt=p[_.type];_.precision!==null&&(f=i.getMaxPrecision(_.precision),f!==_.precision&&It("WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));const ht=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,mt=ht!==void 0?ht.length:0;let Gt=0;Y.morphAttributes.position!==void 0&&(Gt=1),Y.morphAttributes.normal!==void 0&&(Gt=2),Y.morphAttributes.color!==void 0&&(Gt=3);let Ot,be,xe,q;if(pt){const ie=Zn[pt];Ot=ie.vertexShader,be=ie.fragmentShader}else Ot=_.vertexShader,be=_.fragmentShader,l.update(_),xe=l.getVertexShaderID(_),q=l.getFragmentShaderID(_);const Z=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),Ut=F.isInstancedMesh===!0,St=F.isBatchedMesh===!0,Jt=!!_.map,Ue=!!_.matcap,jt=!!W,ne=!!_.aoMap,le=!!_.lightMap,Bt=!!_.bumpMap,Pe=!!_.normalMap,I=!!_.displacementMap,Le=!!_.emissiveMap,ee=!!_.metalnessMap,de=!!_.roughnessMap,wt=_.anisotropy>0,R=_.clearcoat>0,v=_.dispersion>0,k=_.iridescence>0,X=_.sheen>0,K=_.transmission>0,H=wt&&!!_.anisotropyMap,At=R&&!!_.clearcoatMap,st=R&&!!_.clearcoatNormalMap,bt=R&&!!_.clearcoatRoughnessMap,Dt=k&&!!_.iridescenceMap,Q=k&&!!_.iridescenceThicknessMap,at=X&&!!_.sheenColorMap,Mt=X&&!!_.sheenRoughnessMap,Et=!!_.specularMap,rt=!!_.specularColorMap,zt=!!_.specularIntensityMap,D=K&&!!_.transmissionMap,ft=K&&!!_.thicknessMap,tt=!!_.gradientMap,gt=!!_.alphaMap,J=_.alphaTest>0,j=!!_.alphaHash,it=!!_.extensions;let kt=ni;_.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(kt=s.toneMapping);const fe={shaderID:pt,shaderType:_.type,shaderName:_.name,vertexShader:Ot,fragmentShader:be,defines:_.defines,customVertexShaderID:xe,customFragmentShaderID:q,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:St,batchingColor:St&&F._colorsTexture!==null,instancing:Ut,instancingColor:Ut&&F.instanceColor!==null,instancingMorph:Ut&&F.morphTexture!==null,outputColorSpace:Z===null?s.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:nr,alphaToCoverage:!!_.alphaToCoverage,map:Jt,matcap:Ue,envMap:jt,envMapMode:jt&&W.mapping,envMapCubeUVHeight:$,aoMap:ne,lightMap:le,bumpMap:Bt,normalMap:Pe,displacementMap:I,emissiveMap:Le,normalMapObjectSpace:Pe&&_.normalMapType===Xf,normalMapTangentSpace:Pe&&_.normalMapType===md,metalnessMap:ee,roughnessMap:de,anisotropy:wt,anisotropyMap:H,clearcoat:R,clearcoatMap:At,clearcoatNormalMap:st,clearcoatRoughnessMap:bt,dispersion:v,iridescence:k,iridescenceMap:Dt,iridescenceThicknessMap:Q,sheen:X,sheenColorMap:at,sheenRoughnessMap:Mt,specularMap:Et,specularColorMap:rt,specularIntensityMap:zt,transmission:K,transmissionMap:D,thicknessMap:ft,gradientMap:tt,opaque:_.transparent===!1&&_.blending===$s&&_.alphaToCoverage===!1,alphaMap:gt,alphaTest:J,alphaHash:j,combine:_.combine,mapUv:Jt&&x(_.map.channel),aoMapUv:ne&&x(_.aoMap.channel),lightMapUv:le&&x(_.lightMap.channel),bumpMapUv:Bt&&x(_.bumpMap.channel),normalMapUv:Pe&&x(_.normalMap.channel),displacementMapUv:I&&x(_.displacementMap.channel),emissiveMapUv:Le&&x(_.emissiveMap.channel),metalnessMapUv:ee&&x(_.metalnessMap.channel),roughnessMapUv:de&&x(_.roughnessMap.channel),anisotropyMapUv:H&&x(_.anisotropyMap.channel),clearcoatMapUv:At&&x(_.clearcoatMap.channel),clearcoatNormalMapUv:st&&x(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:bt&&x(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Dt&&x(_.iridescenceMap.channel),iridescenceThicknessMapUv:Q&&x(_.iridescenceThicknessMap.channel),sheenColorMapUv:at&&x(_.sheenColorMap.channel),sheenRoughnessMapUv:Mt&&x(_.sheenRoughnessMap.channel),specularMapUv:Et&&x(_.specularMap.channel),specularColorMapUv:rt&&x(_.specularColorMap.channel),specularIntensityMapUv:zt&&x(_.specularIntensityMap.channel),transmissionMapUv:D&&x(_.transmissionMap.channel),thicknessMapUv:ft&&x(_.thicknessMap.channel),alphaMapUv:gt&&x(_.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Pe||wt),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!Y.attributes.uv&&(Jt||gt),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.flatShading===!0&&_.wireframe===!1,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:_t,skinning:F.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:mt,morphTextureStride:Gt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:kt,decodeVideoTexture:Jt&&_.map.isVideoTexture===!0&&$t.getTransfer(_.map.colorSpace)===re,decodeVideoTextureEmissive:Le&&_.emissiveMap.isVideoTexture===!0&&$t.getTransfer(_.emissiveMap.colorSpace)===re,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===ln,flipSided:_.side===hn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:it&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(it&&_.extensions.multiDraw===!0||St)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return fe.vertexUv1s=c.has(1),fe.vertexUv2s=c.has(2),fe.vertexUv3s=c.has(3),c.clear(),fe}function m(_){const b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(const C in _.defines)b.push(C),b.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(M(b,_),S(b,_),b.push(s.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function M(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapCubeUVHeight),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.morphAttributeCount),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function S(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),_.push(o.mask)}function y(_){const b=p[_.type];let C;if(b){const N=Zn[b];C=kp.clone(N.uniforms)}else C=_.uniforms;return C}function E(_,b){let C=u.get(b);return C!==void 0?++C.usedTimes:(C=new $v(s,b,_,r),h.push(C),u.set(b,C)),C}function T(_){if(--_.usedTimes===0){const b=h.indexOf(_);h[b]=h[h.length-1],h.pop(),u.delete(_.cacheKey),_.destroy()}}function A(_){l.remove(_)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:y,acquireProgram:E,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:P}}function e_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function n_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function _u(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function yu(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,d,f,p,x,g){let m=s[t];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:p,renderOrder:u.renderOrder,z:x,group:g},s[t]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=x,m.group=g),t++,m}function o(u,d,f,p,x,g){const m=a(u,d,f,p,x,g);f.transmission>0?n.push(m):f.transparent===!0?i.push(m):e.push(m)}function l(u,d,f,p,x,g){const m=a(u,d,f,p,x,g);f.transmission>0?n.unshift(m):f.transparent===!0?i.unshift(m):e.unshift(m)}function c(u,d){e.length>1&&e.sort(u||n_),n.length>1&&n.sort(d||_u),i.length>1&&i.sort(d||_u)}function h(){for(let u=t,d=s.length;u<d;u++){const f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function i_(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new yu,s.set(n,[a])):i>=r.length?(a=new yu,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function s_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new lt};break;case"SpotLight":e={position:new L,direction:new L,color:new lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new lt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new lt,groundColor:new lt};break;case"RectAreaLight":e={color:new lt,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function r_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let a_=0;function o_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function l_(s){const t=new s_,e=r_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);const i=new L,r=new Zt,a=new Zt;function o(c){let h=0,u=0,d=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let f=0,p=0,x=0,g=0,m=0,M=0,S=0,y=0,E=0,T=0,A=0;c.sort(o_);for(let _=0,b=c.length;_<b;_++){const C=c[_],N=C.color,F=C.intensity,V=C.distance;let Y=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===er?Y=C.shadow.map.texture:Y=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=N.r*F,u+=N.g*F,d+=N.b*F;else if(C.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(C.sh.coefficients[G],F);A++}else if(C.isDirectionalLight){const G=t.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const W=C.shadow,$=e.get(C);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,n.directionalShadow[f]=$,n.directionalShadowMap[f]=Y,n.directionalShadowMatrix[f]=C.shadow.matrix,M++}n.directional[f]=G,f++}else if(C.isSpotLight){const G=t.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(N).multiplyScalar(F),G.distance=V,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[x]=G;const W=C.shadow;if(C.map&&(n.spotLightMap[E]=C.map,E++,W.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[x]=W.matrix,C.castShadow){const $=e.get(C);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,n.spotShadow[x]=$,n.spotShadowMap[x]=Y,y++}x++}else if(C.isRectAreaLight){const G=t.get(C);G.color.copy(N).multiplyScalar(F),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[g]=G,g++}else if(C.isPointLight){const G=t.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){const W=C.shadow,$=e.get(C);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,$.shadowCameraNear=W.camera.near,$.shadowCameraFar=W.camera.far,n.pointShadow[p]=$,n.pointShadowMap[p]=Y,n.pointShadowMatrix[p]=C.shadow.matrix,S++}n.point[p]=G,p++}else if(C.isHemisphereLight){const G=t.get(C);G.skyColor.copy(C.color).multiplyScalar(F),G.groundColor.copy(C.groundColor).multiplyScalar(F),n.hemi[m]=G,m++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ut.LTC_FLOAT_1,n.rectAreaLTC2=ut.LTC_FLOAT_2):(n.rectAreaLTC1=ut.LTC_HALF_1,n.rectAreaLTC2=ut.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==p||P.spotLength!==x||P.rectAreaLength!==g||P.hemiLength!==m||P.numDirectionalShadows!==M||P.numPointShadows!==S||P.numSpotShadows!==y||P.numSpotMaps!==E||P.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=y+E-T,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,P.directionalLength=f,P.pointLength=p,P.spotLength=x,P.rectAreaLength=g,P.hemiLength=m,P.numDirectionalShadows=M,P.numPointShadows=S,P.numSpotShadows=y,P.numSpotMaps=E,P.numLightProbes=A,n.version=a_++)}function l(c,h){let u=0,d=0,f=0,p=0,x=0;const g=h.matrixWorldInverse;for(let m=0,M=c.length;m<M;m++){const S=c[m];if(S.isDirectionalLight){const y=n.directional[u];y.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),u++}else if(S.isSpotLight){const y=n.spot[f];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),f++}else if(S.isRectAreaLight){const y=n.rectArea[p];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),a.identity(),r.copy(S.matrixWorld),r.premultiply(g),a.extractRotation(r),y.halfWidth.set(S.width*.5,0,0),y.halfHeight.set(0,S.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),p++}else if(S.isPointLight){const y=n.point[d];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),d++}else if(S.isHemisphereLight){const y=n.hemi[x];y.direction.setFromMatrixPosition(S.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:n}}function Mu(s){const t=new l_(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function c_(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Mu(s),t.set(i,[o])):r>=a.length?(o=new Mu(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const h_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,u_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,d_=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],f_=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],Su=new Zt,yr=new L,sl=new L;function p_(s,t,e){let n=new Fc;const i=new vt,r=new vt,a=new Re,o=new Tm,l=new Am,c={},h=e.maxTextureSize,u={[Vi]:hn,[hn]:Vi,[ln]:ln},d=new Dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new vt},radius:{value:4}},vertexShader:h_,fragmentShader:u_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new Ee;p.setAttribute("position",new Xe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Yt(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ir;let m=this.type;this.render=function(T,A,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;T.type===Sf&&(It("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),T.type=Ir);const _=s.getRenderTarget(),b=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),N=s.state;N.setBlending(gi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const F=m!==this.type;F&&A.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(Y=>Y.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,Y=T.length;V<Y;V++){const G=T[V],W=G.shadow;if(W===void 0){It("WebGLShadowMap:",G,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const $=W.getFrameExtents();if(i.multiply($),r.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/$.x),i.x=r.x*$.x,W.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/$.y),i.y=r.y*$.y,W.mapSize.y=r.y)),W.map===null||F===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Tr){if(G.isPointLight){It("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new ii(i.x,i.y,{format:er,type:_i,minFilter:ze,magFilter:ze,generateMipmaps:!1}),W.map.texture.name=G.name+".shadowMap",W.map.depthTexture=new jr(i.x,i.y,Vn),W.map.depthTexture.name=G.name+".shadowMapDepth",W.map.depthTexture.format=yi,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Be,W.map.depthTexture.magFilter=Be}else{G.isPointLight?(W.map=new wd(i.x),W.map.depthTexture=new Yp(i.x,si)):(W.map=new ii(i.x,i.y),W.map.depthTexture=new jr(i.x,i.y,si)),W.map.depthTexture.name=G.name+".shadowMap",W.map.depthTexture.format=yi;const ht=s.state.buffers.depth.getReversed();this.type===Ir?(W.map.depthTexture.compareFunction=ht?Lc:Pc,W.map.depthTexture.minFilter=ze,W.map.depthTexture.magFilter=ze):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Be,W.map.depthTexture.magFilter=Be)}W.camera.updateProjectionMatrix()}const pt=W.map.isWebGLCubeRenderTarget?6:1;for(let ht=0;ht<pt;ht++){if(W.map.isWebGLCubeRenderTarget)s.setRenderTarget(W.map,ht),s.clear();else{ht===0&&(s.setRenderTarget(W.map),s.clear());const mt=W.getViewport(ht);a.set(r.x*mt.x,r.y*mt.y,r.x*mt.z,r.y*mt.w),N.viewport(a)}if(G.isPointLight){const mt=W.camera,Gt=W.matrix,Ot=G.distance||mt.far;Ot!==mt.far&&(mt.far=Ot,mt.updateProjectionMatrix()),yr.setFromMatrixPosition(G.matrixWorld),mt.position.copy(yr),sl.copy(mt.position),sl.add(d_[ht]),mt.up.copy(f_[ht]),mt.lookAt(sl),mt.updateMatrixWorld(),Gt.makeTranslation(-yr.x,-yr.y,-yr.z),Su.multiplyMatrices(mt.projectionMatrix,mt.matrixWorldInverse),W._frustum.setFromProjectionMatrix(Su,mt.coordinateSystem,mt.reversedDepth)}else W.updateMatrices(G);n=W.getFrustum(),y(A,P,W.camera,G,this.type)}W.isPointLightShadow!==!0&&this.type===Tr&&M(W,P),W.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(_,b,C)};function M(T,A){const P=t.update(x);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new ii(i.x,i.y,{format:er,type:_i})),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(A,null,P,d,x,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(A,null,P,f,x,null)}function S(T,A,P,_){let b=null;const C=P.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)b=C;else if(b=P.isPointLight===!0?l:o,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){const N=b.uuid,F=A.uuid;let V=c[N];V===void 0&&(V={},c[N]=V);let Y=V[F];Y===void 0&&(Y=b.clone(),V[F]=Y,A.addEventListener("dispose",E)),b=Y}if(b.visible=A.visible,b.wireframe=A.wireframe,_===Tr?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:u[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,P.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const N=s.properties.get(b);N.light=P}return b}function y(T,A,P,_,b){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&b===Tr)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,T.matrixWorld);const F=t.update(T),V=T.material;if(Array.isArray(V)){const Y=F.groups;for(let G=0,W=Y.length;G<W;G++){const $=Y[G],pt=V[$.materialIndex];if(pt&&pt.visible){const ht=S(T,pt,_,b);T.onBeforeShadow(s,T,A,P,F,ht,$),s.renderBufferDirect(P,null,F,ht,T,$),T.onAfterShadow(s,T,A,P,F,ht,$)}}}else if(V.visible){const Y=S(T,V,_,b);T.onBeforeShadow(s,T,A,P,F,Y,null),s.renderBufferDirect(P,null,F,Y,T,null),T.onAfterShadow(s,T,A,P,F,Y,null)}}const N=T.children;for(let F=0,V=N.length;F<V;F++)y(N[F],A,P,_,b)}function E(T){T.target.removeEventListener("dispose",E);for(const P in c){const _=c[P],b=T.target.uuid;b in _&&(_[b].dispose(),delete _[b])}}}const m_={[xl]:vl,[_l]:Sl,[yl]:bl,[Qs]:Ml,[vl]:xl,[Sl]:_l,[bl]:yl,[Ml]:Qs};function g_(s,t){function e(){let D=!1;const ft=new Re;let tt=null;const gt=new Re(0,0,0,0);return{setMask:function(J){tt!==J&&!D&&(s.colorMask(J,J,J,J),tt=J)},setLocked:function(J){D=J},setClear:function(J,j,it,kt,fe){fe===!0&&(J*=kt,j*=kt,it*=kt),ft.set(J,j,it,kt),gt.equals(ft)===!1&&(s.clearColor(J,j,it,kt),gt.copy(ft))},reset:function(){D=!1,tt=null,gt.set(-1,0,0,0)}}}function n(){let D=!1,ft=!1,tt=null,gt=null,J=null;return{setReversed:function(j){if(ft!==j){const it=t.get("EXT_clip_control");j?it.clipControlEXT(it.LOWER_LEFT_EXT,it.ZERO_TO_ONE_EXT):it.clipControlEXT(it.LOWER_LEFT_EXT,it.NEGATIVE_ONE_TO_ONE_EXT),ft=j;const kt=J;J=null,this.setClear(kt)}},getReversed:function(){return ft},setTest:function(j){j?Z(s.DEPTH_TEST):_t(s.DEPTH_TEST)},setMask:function(j){tt!==j&&!D&&(s.depthMask(j),tt=j)},setFunc:function(j){if(ft&&(j=m_[j]),gt!==j){switch(j){case xl:s.depthFunc(s.NEVER);break;case vl:s.depthFunc(s.ALWAYS);break;case _l:s.depthFunc(s.LESS);break;case Qs:s.depthFunc(s.LEQUAL);break;case yl:s.depthFunc(s.EQUAL);break;case Ml:s.depthFunc(s.GEQUAL);break;case Sl:s.depthFunc(s.GREATER);break;case bl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}gt=j}},setLocked:function(j){D=j},setClear:function(j){J!==j&&(ft&&(j=1-j),s.clearDepth(j),J=j)},reset:function(){D=!1,tt=null,gt=null,J=null,ft=!1}}}function i(){let D=!1,ft=null,tt=null,gt=null,J=null,j=null,it=null,kt=null,fe=null;return{setTest:function(ie){D||(ie?Z(s.STENCIL_TEST):_t(s.STENCIL_TEST))},setMask:function(ie){ft!==ie&&!D&&(s.stencilMask(ie),ft=ie)},setFunc:function(ie,Xn,oi){(tt!==ie||gt!==Xn||J!==oi)&&(s.stencilFunc(ie,Xn,oi),tt=ie,gt=Xn,J=oi)},setOp:function(ie,Xn,oi){(j!==ie||it!==Xn||kt!==oi)&&(s.stencilOp(ie,Xn,oi),j=ie,it=Xn,kt=oi)},setLocked:function(ie){D=ie},setClear:function(ie){fe!==ie&&(s.clearStencil(ie),fe=ie)},reset:function(){D=!1,ft=null,tt=null,gt=null,J=null,j=null,it=null,kt=null,fe=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],p=null,x=!1,g=null,m=null,M=null,S=null,y=null,E=null,T=null,A=new lt(0,0,0),P=0,_=!1,b=null,C=null,N=null,F=null,V=null;const Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,W=0;const $=s.getParameter(s.VERSION);$.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec($)[1]),G=W>=1):$.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),G=W>=2);let pt=null,ht={};const mt=s.getParameter(s.SCISSOR_BOX),Gt=s.getParameter(s.VIEWPORT),Ot=new Re().fromArray(mt),be=new Re().fromArray(Gt);function xe(D,ft,tt,gt){const J=new Uint8Array(4),j=s.createTexture();s.bindTexture(D,j),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let it=0;it<tt;it++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(ft,0,s.RGBA,1,1,gt,0,s.RGBA,s.UNSIGNED_BYTE,J):s.texImage2D(ft+it,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,J);return j}const q={};q[s.TEXTURE_2D]=xe(s.TEXTURE_2D,s.TEXTURE_2D,1),q[s.TEXTURE_CUBE_MAP]=xe(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[s.TEXTURE_2D_ARRAY]=xe(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),q[s.TEXTURE_3D]=xe(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(s.DEPTH_TEST),a.setFunc(Qs),Bt(!1),Pe(oh),Z(s.CULL_FACE),ne(gi);function Z(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function _t(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function Ut(D,ft){return u[D]!==ft?(s.bindFramebuffer(D,ft),u[D]=ft,D===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ft),D===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ft),!0):!1}function St(D,ft){let tt=f,gt=!1;if(D){tt=d.get(ft),tt===void 0&&(tt=[],d.set(ft,tt));const J=D.textures;if(tt.length!==J.length||tt[0]!==s.COLOR_ATTACHMENT0){for(let j=0,it=J.length;j<it;j++)tt[j]=s.COLOR_ATTACHMENT0+j;tt.length=J.length,gt=!0}}else tt[0]!==s.BACK&&(tt[0]=s.BACK,gt=!0);gt&&s.drawBuffers(tt)}function Jt(D){return p!==D?(s.useProgram(D),p=D,!0):!1}const Ue={[as]:s.FUNC_ADD,[wf]:s.FUNC_SUBTRACT,[Ef]:s.FUNC_REVERSE_SUBTRACT};Ue[Tf]=s.MIN,Ue[Af]=s.MAX;const jt={[Rf]:s.ZERO,[Cf]:s.ONE,[Pf]:s.SRC_COLOR,[ml]:s.SRC_ALPHA,[Nf]:s.SRC_ALPHA_SATURATE,[kf]:s.DST_COLOR,[If]:s.DST_ALPHA,[Lf]:s.ONE_MINUS_SRC_COLOR,[gl]:s.ONE_MINUS_SRC_ALPHA,[Uf]:s.ONE_MINUS_DST_COLOR,[Df]:s.ONE_MINUS_DST_ALPHA,[Ff]:s.CONSTANT_COLOR,[Of]:s.ONE_MINUS_CONSTANT_COLOR,[Bf]:s.CONSTANT_ALPHA,[zf]:s.ONE_MINUS_CONSTANT_ALPHA};function ne(D,ft,tt,gt,J,j,it,kt,fe,ie){if(D===gi){x===!0&&(_t(s.BLEND),x=!1);return}if(x===!1&&(Z(s.BLEND),x=!0),D!==bf){if(D!==g||ie!==_){if((m!==as||y!==as)&&(s.blendEquation(s.FUNC_ADD),m=as,y=as),ie)switch(D){case $s:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ja:s.blendFunc(s.ONE,s.ONE);break;case lh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case ch:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Kt("WebGLState: Invalid blending: ",D);break}else switch(D){case $s:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ja:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case lh:Kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ch:Kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Kt("WebGLState: Invalid blending: ",D);break}M=null,S=null,E=null,T=null,A.set(0,0,0),P=0,g=D,_=ie}return}J=J||ft,j=j||tt,it=it||gt,(ft!==m||J!==y)&&(s.blendEquationSeparate(Ue[ft],Ue[J]),m=ft,y=J),(tt!==M||gt!==S||j!==E||it!==T)&&(s.blendFuncSeparate(jt[tt],jt[gt],jt[j],jt[it]),M=tt,S=gt,E=j,T=it),(kt.equals(A)===!1||fe!==P)&&(s.blendColor(kt.r,kt.g,kt.b,fe),A.copy(kt),P=fe),g=D,_=!1}function le(D,ft){D.side===ln?_t(s.CULL_FACE):Z(s.CULL_FACE);let tt=D.side===hn;ft&&(tt=!tt),Bt(tt),D.blending===$s&&D.transparent===!1?ne(gi):ne(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);const gt=D.stencilWrite;o.setTest(gt),gt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Le(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?Z(s.SAMPLE_ALPHA_TO_COVERAGE):_t(s.SAMPLE_ALPHA_TO_COVERAGE)}function Bt(D){b!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),b=D)}function Pe(D){D!==yf?(Z(s.CULL_FACE),D!==C&&(D===oh?s.cullFace(s.BACK):D===Mf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):_t(s.CULL_FACE),C=D}function I(D){D!==N&&(G&&s.lineWidth(D),N=D)}function Le(D,ft,tt){D?(Z(s.POLYGON_OFFSET_FILL),(F!==ft||V!==tt)&&(s.polygonOffset(ft,tt),F=ft,V=tt)):_t(s.POLYGON_OFFSET_FILL)}function ee(D){D?Z(s.SCISSOR_TEST):_t(s.SCISSOR_TEST)}function de(D){D===void 0&&(D=s.TEXTURE0+Y-1),pt!==D&&(s.activeTexture(D),pt=D)}function wt(D,ft,tt){tt===void 0&&(pt===null?tt=s.TEXTURE0+Y-1:tt=pt);let gt=ht[tt];gt===void 0&&(gt={type:void 0,texture:void 0},ht[tt]=gt),(gt.type!==D||gt.texture!==ft)&&(pt!==tt&&(s.activeTexture(tt),pt=tt),s.bindTexture(D,ft||q[D]),gt.type=D,gt.texture=ft)}function R(){const D=ht[pt];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function v(){try{s.compressedTexImage2D(...arguments)}catch(D){Kt("WebGLState:",D)}}function k(){try{s.compressedTexImage3D(...arguments)}catch(D){Kt("WebGLState:",D)}}function X(){try{s.texSubImage2D(...arguments)}catch(D){Kt("WebGLState:",D)}}function K(){try{s.texSubImage3D(...arguments)}catch(D){Kt("WebGLState:",D)}}function H(){try{s.compressedTexSubImage2D(...arguments)}catch(D){Kt("WebGLState:",D)}}function At(){try{s.compressedTexSubImage3D(...arguments)}catch(D){Kt("WebGLState:",D)}}function st(){try{s.texStorage2D(...arguments)}catch(D){Kt("WebGLState:",D)}}function bt(){try{s.texStorage3D(...arguments)}catch(D){Kt("WebGLState:",D)}}function Dt(){try{s.texImage2D(...arguments)}catch(D){Kt("WebGLState:",D)}}function Q(){try{s.texImage3D(...arguments)}catch(D){Kt("WebGLState:",D)}}function at(D){Ot.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),Ot.copy(D))}function Mt(D){be.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),be.copy(D))}function Et(D,ft){let tt=c.get(ft);tt===void 0&&(tt=new WeakMap,c.set(ft,tt));let gt=tt.get(D);gt===void 0&&(gt=s.getUniformBlockIndex(ft,D.name),tt.set(D,gt))}function rt(D,ft){const gt=c.get(ft).get(D);l.get(ft)!==gt&&(s.uniformBlockBinding(ft,gt,D.__bindingPointIndex),l.set(ft,gt))}function zt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},pt=null,ht={},u={},d=new WeakMap,f=[],p=null,x=!1,g=null,m=null,M=null,S=null,y=null,E=null,T=null,A=new lt(0,0,0),P=0,_=!1,b=null,C=null,N=null,F=null,V=null,Ot.set(0,0,s.canvas.width,s.canvas.height),be.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Z,disable:_t,bindFramebuffer:Ut,drawBuffers:St,useProgram:Jt,setBlending:ne,setMaterial:le,setFlipSided:Bt,setCullFace:Pe,setLineWidth:I,setPolygonOffset:Le,setScissorTest:ee,activeTexture:de,bindTexture:wt,unbindTexture:R,compressedTexImage2D:v,compressedTexImage3D:k,texImage2D:Dt,texImage3D:Q,updateUBOMapping:Et,uniformBlockBinding:rt,texStorage2D:st,texStorage3D:bt,texSubImage2D:X,texSubImage3D:K,compressedTexSubImage2D:H,compressedTexSubImage3D:At,scissor:at,viewport:Mt,reset:zt}}function x_(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new vt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,v){return f?new OffscreenCanvas(R,v):no("canvas")}function x(R,v,k){let X=1;const K=wt(R);if((K.width>k||K.height>k)&&(X=k/Math.max(K.width,K.height)),X<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const H=Math.floor(X*K.width),At=Math.floor(X*K.height);u===void 0&&(u=p(H,At));const st=v?p(H,At):u;return st.width=H,st.height=At,st.getContext("2d").drawImage(R,0,0,H,At),It("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+H+"x"+At+")."),st}else return"data"in R&&It("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),R;return R}function g(R){return R.generateMipmaps}function m(R){s.generateMipmap(R)}function M(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function S(R,v,k,X,K=!1){if(R!==null){if(s[R]!==void 0)return s[R];It("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let H=v;if(v===s.RED&&(k===s.FLOAT&&(H=s.R32F),k===s.HALF_FLOAT&&(H=s.R16F),k===s.UNSIGNED_BYTE&&(H=s.R8)),v===s.RED_INTEGER&&(k===s.UNSIGNED_BYTE&&(H=s.R8UI),k===s.UNSIGNED_SHORT&&(H=s.R16UI),k===s.UNSIGNED_INT&&(H=s.R32UI),k===s.BYTE&&(H=s.R8I),k===s.SHORT&&(H=s.R16I),k===s.INT&&(H=s.R32I)),v===s.RG&&(k===s.FLOAT&&(H=s.RG32F),k===s.HALF_FLOAT&&(H=s.RG16F),k===s.UNSIGNED_BYTE&&(H=s.RG8)),v===s.RG_INTEGER&&(k===s.UNSIGNED_BYTE&&(H=s.RG8UI),k===s.UNSIGNED_SHORT&&(H=s.RG16UI),k===s.UNSIGNED_INT&&(H=s.RG32UI),k===s.BYTE&&(H=s.RG8I),k===s.SHORT&&(H=s.RG16I),k===s.INT&&(H=s.RG32I)),v===s.RGB_INTEGER&&(k===s.UNSIGNED_BYTE&&(H=s.RGB8UI),k===s.UNSIGNED_SHORT&&(H=s.RGB16UI),k===s.UNSIGNED_INT&&(H=s.RGB32UI),k===s.BYTE&&(H=s.RGB8I),k===s.SHORT&&(H=s.RGB16I),k===s.INT&&(H=s.RGB32I)),v===s.RGBA_INTEGER&&(k===s.UNSIGNED_BYTE&&(H=s.RGBA8UI),k===s.UNSIGNED_SHORT&&(H=s.RGBA16UI),k===s.UNSIGNED_INT&&(H=s.RGBA32UI),k===s.BYTE&&(H=s.RGBA8I),k===s.SHORT&&(H=s.RGBA16I),k===s.INT&&(H=s.RGBA32I)),v===s.RGB&&(k===s.UNSIGNED_INT_5_9_9_9_REV&&(H=s.RGB9_E5),k===s.UNSIGNED_INT_10F_11F_11F_REV&&(H=s.R11F_G11F_B10F)),v===s.RGBA){const At=K?to:$t.getTransfer(X);k===s.FLOAT&&(H=s.RGBA32F),k===s.HALF_FLOAT&&(H=s.RGBA16F),k===s.UNSIGNED_BYTE&&(H=At===re?s.SRGB8_ALPHA8:s.RGBA8),k===s.UNSIGNED_SHORT_4_4_4_4&&(H=s.RGBA4),k===s.UNSIGNED_SHORT_5_5_5_1&&(H=s.RGB5_A1)}return(H===s.R16F||H===s.R32F||H===s.RG16F||H===s.RG32F||H===s.RGBA16F||H===s.RGBA32F)&&t.get("EXT_color_buffer_float"),H}function y(R,v){let k;return R?v===null||v===si||v===Xr?k=s.DEPTH24_STENCIL8:v===Vn?k=s.DEPTH32F_STENCIL8:v===Wr&&(k=s.DEPTH24_STENCIL8,It("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===si||v===Xr?k=s.DEPTH_COMPONENT24:v===Vn?k=s.DEPTH_COMPONENT32F:v===Wr&&(k=s.DEPTH_COMPONENT16),k}function E(R,v){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==Be&&R.minFilter!==ze?Math.log2(Math.max(v.width,v.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?v.mipmaps.length:1}function T(R){const v=R.target;v.removeEventListener("dispose",T),P(v),v.isVideoTexture&&h.delete(v)}function A(R){const v=R.target;v.removeEventListener("dispose",A),b(v)}function P(R){const v=n.get(R);if(v.__webglInit===void 0)return;const k=R.source,X=d.get(k);if(X){const K=X[v.__cacheKey];K.usedTimes--,K.usedTimes===0&&_(R),Object.keys(X).length===0&&d.delete(k)}n.remove(R)}function _(R){const v=n.get(R);s.deleteTexture(v.__webglTexture);const k=R.source,X=d.get(k);delete X[v.__cacheKey],a.memory.textures--}function b(R){const v=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(v.__webglFramebuffer[X]))for(let K=0;K<v.__webglFramebuffer[X].length;K++)s.deleteFramebuffer(v.__webglFramebuffer[X][K]);else s.deleteFramebuffer(v.__webglFramebuffer[X]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[X])}else{if(Array.isArray(v.__webglFramebuffer))for(let X=0;X<v.__webglFramebuffer.length;X++)s.deleteFramebuffer(v.__webglFramebuffer[X]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let X=0;X<v.__webglColorRenderbuffer.length;X++)v.__webglColorRenderbuffer[X]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[X]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const k=R.textures;for(let X=0,K=k.length;X<K;X++){const H=n.get(k[X]);H.__webglTexture&&(s.deleteTexture(H.__webglTexture),a.memory.textures--),n.remove(k[X])}n.remove(R)}let C=0;function N(){C=0}function F(){const R=C;return R>=i.maxTextures&&It("WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+i.maxTextures),C+=1,R}function V(R){const v=[];return v.push(R.wrapS),v.push(R.wrapT),v.push(R.wrapR||0),v.push(R.magFilter),v.push(R.minFilter),v.push(R.anisotropy),v.push(R.internalFormat),v.push(R.format),v.push(R.type),v.push(R.generateMipmaps),v.push(R.premultiplyAlpha),v.push(R.flipY),v.push(R.unpackAlignment),v.push(R.colorSpace),v.join()}function Y(R,v){const k=n.get(R);if(R.isVideoTexture&&ee(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){const X=R.image;if(X===null)It("WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)It("WebGLRenderer: Texture marked for update but image is incomplete");else{q(k,R,v);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,k.__webglTexture,s.TEXTURE0+v)}function G(R,v){const k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){q(k,R,v);return}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,k.__webglTexture,s.TEXTURE0+v)}function W(R,v){const k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){q(k,R,v);return}e.bindTexture(s.TEXTURE_3D,k.__webglTexture,s.TEXTURE0+v)}function $(R,v){const k=n.get(R);if(R.isCubeDepthTexture!==!0&&R.version>0&&k.__version!==R.version){Z(k,R,v);return}e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture,s.TEXTURE0+v)}const pt={[Qa]:s.REPEAT,[mi]:s.CLAMP_TO_EDGE,[Tl]:s.MIRRORED_REPEAT},ht={[Be]:s.NEAREST,[Hf]:s.NEAREST_MIPMAP_NEAREST,[ra]:s.NEAREST_MIPMAP_LINEAR,[ze]:s.LINEAR,[wo]:s.LINEAR_MIPMAP_NEAREST,[Oi]:s.LINEAR_MIPMAP_LINEAR},mt={[Yf]:s.NEVER,[Zf]:s.ALWAYS,[qf]:s.LESS,[Pc]:s.LEQUAL,[jf]:s.EQUAL,[Lc]:s.GEQUAL,[Kf]:s.GREATER,[$f]:s.NOTEQUAL};function Gt(R,v){if(v.type===Vn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===ze||v.magFilter===wo||v.magFilter===ra||v.magFilter===Oi||v.minFilter===ze||v.minFilter===wo||v.minFilter===ra||v.minFilter===Oi)&&It("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,pt[v.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,pt[v.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,pt[v.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,ht[v.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,ht[v.minFilter]),v.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,mt[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Be||v.minFilter!==ra&&v.minFilter!==Oi||v.type===Vn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,i.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Ot(R,v){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,v.addEventListener("dispose",T));const X=v.source;let K=d.get(X);K===void 0&&(K={},d.set(X,K));const H=V(v);if(H!==R.__cacheKey){K[H]===void 0&&(K[H]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,k=!0),K[H].usedTimes++;const At=K[R.__cacheKey];At!==void 0&&(K[R.__cacheKey].usedTimes--,At.usedTimes===0&&_(v)),R.__cacheKey=H,R.__webglTexture=K[H].texture}return k}function be(R,v,k){return Math.floor(Math.floor(R/k)/v)}function xe(R,v,k,X){const H=R.updateRanges;if(H.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,v.width,v.height,k,X,v.data);else{H.sort((Q,at)=>Q.start-at.start);let At=0;for(let Q=1;Q<H.length;Q++){const at=H[At],Mt=H[Q],Et=at.start+at.count,rt=be(Mt.start,v.width,4),zt=be(at.start,v.width,4);Mt.start<=Et+1&&rt===zt&&be(Mt.start+Mt.count-1,v.width,4)===rt?at.count=Math.max(at.count,Mt.start+Mt.count-at.start):(++At,H[At]=Mt)}H.length=At+1;const st=s.getParameter(s.UNPACK_ROW_LENGTH),bt=s.getParameter(s.UNPACK_SKIP_PIXELS),Dt=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,v.width);for(let Q=0,at=H.length;Q<at;Q++){const Mt=H[Q],Et=Math.floor(Mt.start/4),rt=Math.ceil(Mt.count/4),zt=Et%v.width,D=Math.floor(Et/v.width),ft=rt,tt=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,zt),s.pixelStorei(s.UNPACK_SKIP_ROWS,D),e.texSubImage2D(s.TEXTURE_2D,0,zt,D,ft,tt,k,X,v.data)}R.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,st),s.pixelStorei(s.UNPACK_SKIP_PIXELS,bt),s.pixelStorei(s.UNPACK_SKIP_ROWS,Dt)}}function q(R,v,k){let X=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(X=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(X=s.TEXTURE_3D);const K=Ot(R,v),H=v.source;e.bindTexture(X,R.__webglTexture,s.TEXTURE0+k);const At=n.get(H);if(H.version!==At.__version||K===!0){e.activeTexture(s.TEXTURE0+k);const st=$t.getPrimaries($t.workingColorSpace),bt=v.colorSpace===ki?null:$t.getPrimaries(v.colorSpace),Dt=v.colorSpace===ki||st===bt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);let Q=x(v.image,!1,i.maxTextureSize);Q=de(v,Q);const at=r.convert(v.format,v.colorSpace),Mt=r.convert(v.type);let Et=S(v.internalFormat,at,Mt,v.colorSpace,v.isVideoTexture);Gt(X,v);let rt;const zt=v.mipmaps,D=v.isVideoTexture!==!0,ft=At.__version===void 0||K===!0,tt=H.dataReady,gt=E(v,Q);if(v.isDepthTexture)Et=y(v.format===cs,v.type),ft&&(D?e.texStorage2D(s.TEXTURE_2D,1,Et,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,Et,Q.width,Q.height,0,at,Mt,null));else if(v.isDataTexture)if(zt.length>0){D&&ft&&e.texStorage2D(s.TEXTURE_2D,gt,Et,zt[0].width,zt[0].height);for(let J=0,j=zt.length;J<j;J++)rt=zt[J],D?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,rt.width,rt.height,at,Mt,rt.data):e.texImage2D(s.TEXTURE_2D,J,Et,rt.width,rt.height,0,at,Mt,rt.data);v.generateMipmaps=!1}else D?(ft&&e.texStorage2D(s.TEXTURE_2D,gt,Et,Q.width,Q.height),tt&&xe(v,Q,at,Mt)):e.texImage2D(s.TEXTURE_2D,0,Et,Q.width,Q.height,0,at,Mt,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){D&&ft&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,Et,zt[0].width,zt[0].height,Q.depth);for(let J=0,j=zt.length;J<j;J++)if(rt=zt[J],v.format!==Hn)if(at!==null)if(D){if(tt)if(v.layerUpdates.size>0){const it=Qh(rt.width,rt.height,v.format,v.type);for(const kt of v.layerUpdates){const fe=rt.data.subarray(kt*it/rt.data.BYTES_PER_ELEMENT,(kt+1)*it/rt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,kt,rt.width,rt.height,1,at,fe)}v.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,rt.width,rt.height,Q.depth,at,rt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,J,Et,rt.width,rt.height,Q.depth,0,rt.data,0,0);else It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else D?tt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,rt.width,rt.height,Q.depth,at,Mt,rt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,J,Et,rt.width,rt.height,Q.depth,0,at,Mt,rt.data)}else{D&&ft&&e.texStorage2D(s.TEXTURE_2D,gt,Et,zt[0].width,zt[0].height);for(let J=0,j=zt.length;J<j;J++)rt=zt[J],v.format!==Hn?at!==null?D?tt&&e.compressedTexSubImage2D(s.TEXTURE_2D,J,0,0,rt.width,rt.height,at,rt.data):e.compressedTexImage2D(s.TEXTURE_2D,J,Et,rt.width,rt.height,0,rt.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):D?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,rt.width,rt.height,at,Mt,rt.data):e.texImage2D(s.TEXTURE_2D,J,Et,rt.width,rt.height,0,at,Mt,rt.data)}else if(v.isDataArrayTexture)if(D){if(ft&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,Et,Q.width,Q.height,Q.depth),tt)if(v.layerUpdates.size>0){const J=Qh(Q.width,Q.height,v.format,v.type);for(const j of v.layerUpdates){const it=Q.data.subarray(j*J/Q.data.BYTES_PER_ELEMENT,(j+1)*J/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,j,Q.width,Q.height,1,at,Mt,it)}v.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,at,Mt,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Et,Q.width,Q.height,Q.depth,0,at,Mt,Q.data);else if(v.isData3DTexture)D?(ft&&e.texStorage3D(s.TEXTURE_3D,gt,Et,Q.width,Q.height,Q.depth),tt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,at,Mt,Q.data)):e.texImage3D(s.TEXTURE_3D,0,Et,Q.width,Q.height,Q.depth,0,at,Mt,Q.data);else if(v.isFramebufferTexture){if(ft)if(D)e.texStorage2D(s.TEXTURE_2D,gt,Et,Q.width,Q.height);else{let J=Q.width,j=Q.height;for(let it=0;it<gt;it++)e.texImage2D(s.TEXTURE_2D,it,Et,J,j,0,at,Mt,null),J>>=1,j>>=1}}else if(zt.length>0){if(D&&ft){const J=wt(zt[0]);e.texStorage2D(s.TEXTURE_2D,gt,Et,J.width,J.height)}for(let J=0,j=zt.length;J<j;J++)rt=zt[J],D?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,at,Mt,rt):e.texImage2D(s.TEXTURE_2D,J,Et,at,Mt,rt);v.generateMipmaps=!1}else if(D){if(ft){const J=wt(Q);e.texStorage2D(s.TEXTURE_2D,gt,Et,J.width,J.height)}tt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,at,Mt,Q)}else e.texImage2D(s.TEXTURE_2D,0,Et,at,Mt,Q);g(v)&&m(X),At.__version=H.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function Z(R,v,k){if(v.image.length!==6)return;const X=Ot(R,v),K=v.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+k);const H=n.get(K);if(K.version!==H.__version||X===!0){e.activeTexture(s.TEXTURE0+k);const At=$t.getPrimaries($t.workingColorSpace),st=v.colorSpace===ki?null:$t.getPrimaries(v.colorSpace),bt=v.colorSpace===ki||At===st?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Dt=v.isCompressedTexture||v.image[0].isCompressedTexture,Q=v.image[0]&&v.image[0].isDataTexture,at=[];for(let j=0;j<6;j++)!Dt&&!Q?at[j]=x(v.image[j],!0,i.maxCubemapSize):at[j]=Q?v.image[j].image:v.image[j],at[j]=de(v,at[j]);const Mt=at[0],Et=r.convert(v.format,v.colorSpace),rt=r.convert(v.type),zt=S(v.internalFormat,Et,rt,v.colorSpace),D=v.isVideoTexture!==!0,ft=H.__version===void 0||X===!0,tt=K.dataReady;let gt=E(v,Mt);Gt(s.TEXTURE_CUBE_MAP,v);let J;if(Dt){D&&ft&&e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,zt,Mt.width,Mt.height);for(let j=0;j<6;j++){J=at[j].mipmaps;for(let it=0;it<J.length;it++){const kt=J[it];v.format!==Hn?Et!==null?D?tt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it,0,0,kt.width,kt.height,Et,kt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it,zt,kt.width,kt.height,0,kt.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):D?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it,0,0,kt.width,kt.height,Et,rt,kt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it,zt,kt.width,kt.height,0,Et,rt,kt.data)}}}else{if(J=v.mipmaps,D&&ft){J.length>0&&gt++;const j=wt(at[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,zt,j.width,j.height)}for(let j=0;j<6;j++)if(Q){D?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,at[j].width,at[j].height,Et,rt,at[j].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,zt,at[j].width,at[j].height,0,Et,rt,at[j].data);for(let it=0;it<J.length;it++){const fe=J[it].image[j].image;D?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it+1,0,0,fe.width,fe.height,Et,rt,fe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it+1,zt,fe.width,fe.height,0,Et,rt,fe.data)}}else{D?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Et,rt,at[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,zt,Et,rt,at[j]);for(let it=0;it<J.length;it++){const kt=J[it];D?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it+1,0,0,Et,rt,kt.image[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,it+1,zt,Et,rt,kt.image[j])}}}g(v)&&m(s.TEXTURE_CUBE_MAP),H.__version=K.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function _t(R,v,k,X,K,H){const At=r.convert(k.format,k.colorSpace),st=r.convert(k.type),bt=S(k.internalFormat,At,st,k.colorSpace),Dt=n.get(v),Q=n.get(k);if(Q.__renderTarget=v,!Dt.__hasExternalTextures){const at=Math.max(1,v.width>>H),Mt=Math.max(1,v.height>>H);K===s.TEXTURE_3D||K===s.TEXTURE_2D_ARRAY?e.texImage3D(K,H,bt,at,Mt,v.depth,0,At,st,null):e.texImage2D(K,H,bt,at,Mt,0,At,st,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),Le(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,X,K,Q.__webglTexture,0,I(v)):(K===s.TEXTURE_2D||K>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,X,K,Q.__webglTexture,H),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ut(R,v,k){if(s.bindRenderbuffer(s.RENDERBUFFER,R),v.depthBuffer){const X=v.depthTexture,K=X&&X.isDepthTexture?X.type:null,H=y(v.stencilBuffer,K),At=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Le(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,I(v),H,v.width,v.height):k?s.renderbufferStorageMultisample(s.RENDERBUFFER,I(v),H,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,H,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,At,s.RENDERBUFFER,R)}else{const X=v.textures;for(let K=0;K<X.length;K++){const H=X[K],At=r.convert(H.format,H.colorSpace),st=r.convert(H.type),bt=S(H.internalFormat,At,st,H.colorSpace);Le(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,I(v),bt,v.width,v.height):k?s.renderbufferStorageMultisample(s.RENDERBUFFER,I(v),bt,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,bt,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function St(R,v,k){const X=v.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(v.depthTexture);if(K.__renderTarget=v,(!K.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),X){if(K.__webglInit===void 0&&(K.__webglInit=!0,v.depthTexture.addEventListener("dispose",T)),K.__webglTexture===void 0){K.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,v.depthTexture);const Dt=r.convert(v.depthTexture.format),Q=r.convert(v.depthTexture.type);let at;v.depthTexture.format===yi?at=s.DEPTH_COMPONENT24:v.depthTexture.format===cs&&(at=s.DEPTH24_STENCIL8);for(let Mt=0;Mt<6;Mt++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,at,v.width,v.height,0,Dt,Q,null)}}else Y(v.depthTexture,0);const H=K.__webglTexture,At=I(v),st=X?s.TEXTURE_CUBE_MAP_POSITIVE_X+k:s.TEXTURE_2D,bt=v.depthTexture.format===cs?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(v.depthTexture.format===yi)Le(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,bt,st,H,0,At):s.framebufferTexture2D(s.FRAMEBUFFER,bt,st,H,0);else if(v.depthTexture.format===cs)Le(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,bt,st,H,0,At):s.framebufferTexture2D(s.FRAMEBUFFER,bt,st,H,0);else throw new Error("Unknown depthTexture format")}function Jt(R){const v=n.get(R),k=R.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==R.depthTexture){const X=R.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),X){const K=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,X.removeEventListener("dispose",K)};X.addEventListener("dispose",K),v.__depthDisposeCallback=K}v.__boundDepthTexture=X}if(R.depthTexture&&!v.__autoAllocateDepthBuffer)if(k)for(let X=0;X<6;X++)St(v.__webglFramebuffer[X],R,X);else{const X=R.texture.mipmaps;X&&X.length>0?St(v.__webglFramebuffer[0],R,0):St(v.__webglFramebuffer,R,0)}else if(k){v.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[X]),v.__webglDepthbuffer[X]===void 0)v.__webglDepthbuffer[X]=s.createRenderbuffer(),Ut(v.__webglDepthbuffer[X],R,!1);else{const K=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,H=v.__webglDepthbuffer[X];s.bindRenderbuffer(s.RENDERBUFFER,H),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,H)}}else{const X=R.texture.mipmaps;if(X&&X.length>0?e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),Ut(v.__webglDepthbuffer,R,!1);else{const K=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,H=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,H),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,H)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ue(R,v,k){const X=n.get(R);v!==void 0&&_t(X.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),k!==void 0&&Jt(R)}function jt(R){const v=R.texture,k=n.get(R),X=n.get(v);R.addEventListener("dispose",A);const K=R.textures,H=R.isWebGLCubeRenderTarget===!0,At=K.length>1;if(At||(X.__webglTexture===void 0&&(X.__webglTexture=s.createTexture()),X.__version=v.version,a.memory.textures++),H){k.__webglFramebuffer=[];for(let st=0;st<6;st++)if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer[st]=[];for(let bt=0;bt<v.mipmaps.length;bt++)k.__webglFramebuffer[st][bt]=s.createFramebuffer()}else k.__webglFramebuffer[st]=s.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer=[];for(let st=0;st<v.mipmaps.length;st++)k.__webglFramebuffer[st]=s.createFramebuffer()}else k.__webglFramebuffer=s.createFramebuffer();if(At)for(let st=0,bt=K.length;st<bt;st++){const Dt=n.get(K[st]);Dt.__webglTexture===void 0&&(Dt.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&Le(R)===!1){k.__webglMultisampledFramebuffer=s.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let st=0;st<K.length;st++){const bt=K[st];k.__webglColorRenderbuffer[st]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,k.__webglColorRenderbuffer[st]);const Dt=r.convert(bt.format,bt.colorSpace),Q=r.convert(bt.type),at=S(bt.internalFormat,Dt,Q,bt.colorSpace,R.isXRRenderTarget===!0),Mt=I(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,Mt,at,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+st,s.RENDERBUFFER,k.__webglColorRenderbuffer[st])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=s.createRenderbuffer(),Ut(k.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(H){e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,v);for(let st=0;st<6;st++)if(v.mipmaps&&v.mipmaps.length>0)for(let bt=0;bt<v.mipmaps.length;bt++)_t(k.__webglFramebuffer[st][bt],R,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+st,bt);else _t(k.__webglFramebuffer[st],R,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+st,0);g(v)&&m(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let st=0,bt=K.length;st<bt;st++){const Dt=K[st],Q=n.get(Dt);let at=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(at=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(at,Q.__webglTexture),Gt(at,Dt),_t(k.__webglFramebuffer,R,Dt,s.COLOR_ATTACHMENT0+st,at,0),g(Dt)&&m(at)}e.unbindTexture()}else{let st=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(st=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(st,X.__webglTexture),Gt(st,v),v.mipmaps&&v.mipmaps.length>0)for(let bt=0;bt<v.mipmaps.length;bt++)_t(k.__webglFramebuffer[bt],R,v,s.COLOR_ATTACHMENT0,st,bt);else _t(k.__webglFramebuffer,R,v,s.COLOR_ATTACHMENT0,st,0);g(v)&&m(st),e.unbindTexture()}R.depthBuffer&&Jt(R)}function ne(R){const v=R.textures;for(let k=0,X=v.length;k<X;k++){const K=v[k];if(g(K)){const H=M(R),At=n.get(K).__webglTexture;e.bindTexture(H,At),m(H),e.unbindTexture()}}}const le=[],Bt=[];function Pe(R){if(R.samples>0){if(Le(R)===!1){const v=R.textures,k=R.width,X=R.height;let K=s.COLOR_BUFFER_BIT;const H=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,At=n.get(R),st=v.length>1;if(st)for(let Dt=0;Dt<v.length;Dt++)e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer);const bt=R.texture.mipmaps;bt&&bt.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Dt=0;Dt<v.length;Dt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(K|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(K|=s.STENCIL_BUFFER_BIT)),st){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,At.__webglColorRenderbuffer[Dt]);const Q=n.get(v[Dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Q,0)}s.blitFramebuffer(0,0,k,X,0,0,k,X,K,s.NEAREST),l===!0&&(le.length=0,Bt.length=0,le.push(s.COLOR_ATTACHMENT0+Dt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(le.push(H),Bt.push(H),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,Bt)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,le))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),st)for(let Dt=0;Dt<v.length;Dt++){e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,At.__webglColorRenderbuffer[Dt]);const Q=n.get(v[Dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,Q,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){const v=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function I(R){return Math.min(i.maxSamples,R.samples)}function Le(R){const v=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function ee(R){const v=a.render.frame;h.get(R)!==v&&(h.set(R,v),R.update())}function de(R,v){const k=R.colorSpace,X=R.format,K=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==nr&&k!==ki&&($t.getTransfer(k)===re?(X!==Hn||K!==Mn)&&It("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Kt("WebGLTextures: Unsupported texture color space:",k)),v}function wt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=N,this.setTexture2D=Y,this.setTexture2DArray=G,this.setTexture3D=W,this.setTextureCube=$,this.rebindTextures=Ue,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=ne,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=Jt,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=Le,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function v_(s,t){function e(n,i=ki){let r;const a=$t.getTransfer(i);if(n===Mn)return s.UNSIGNED_BYTE;if(n===wc)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ec)return s.UNSIGNED_SHORT_5_5_5_1;if(n===ud)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===dd)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===cd)return s.BYTE;if(n===hd)return s.SHORT;if(n===Wr)return s.UNSIGNED_SHORT;if(n===bc)return s.INT;if(n===si)return s.UNSIGNED_INT;if(n===Vn)return s.FLOAT;if(n===_i)return s.HALF_FLOAT;if(n===fd)return s.ALPHA;if(n===pd)return s.RGB;if(n===Hn)return s.RGBA;if(n===yi)return s.DEPTH_COMPONENT;if(n===cs)return s.DEPTH_STENCIL;if(n===Tc)return s.RED;if(n===Ac)return s.RED_INTEGER;if(n===er)return s.RG;if(n===Rc)return s.RG_INTEGER;if(n===Cc)return s.RGBA_INTEGER;if(n===Ga||n===Va||n===Ha||n===Wa)if(a===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Wa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Va)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ha)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Wa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Al||n===Rl||n===Cl||n===Pl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Al)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Cl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ll||n===Il||n===Dl||n===kl||n===Ul||n===Nl||n===Fl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ll||n===Il)return a===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Dl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===kl)return r.COMPRESSED_R11_EAC;if(n===Ul)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Nl)return r.COMPRESSED_RG11_EAC;if(n===Fl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ol||n===Bl||n===zl||n===Gl||n===Vl||n===Hl||n===Wl||n===Xl||n===Yl||n===ql||n===jl||n===Kl||n===$l||n===Zl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ol)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===zl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Gl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Hl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Wl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Xl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Yl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ql)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===jl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Kl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$l)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zl)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Jl||n===Ql||n===tc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Jl)return a===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ql)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===tc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ec||n===nc||n===ic||n===sc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ec)return r.COMPRESSED_RED_RGTC1_EXT;if(n===nc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ic)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===sc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Xr?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const __=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,y_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class M_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Td(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Dn({vertexShader:__,fragmentShader:y_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new lr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class S_ extends or{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",g=new M_,m={},M=e.getContextAttributes();let S=null,y=null;const E=[],T=[],A=new vt;let P=null;const _=new yn;_.viewport=new Re;const b=new yn;b.viewport=new Re;const C=[_,b],N=new Lm;let F=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Z=E[q];return Z===void 0&&(Z=new Xo,E[q]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(q){let Z=E[q];return Z===void 0&&(Z=new Xo,E[q]=Z),Z.getGripSpace()},this.getHand=function(q){let Z=E[q];return Z===void 0&&(Z=new Xo,E[q]=Z),Z.getHandSpace()};function Y(q){const Z=T.indexOf(q.inputSource);if(Z===-1)return;const _t=E[Z];_t!==void 0&&(_t.update(q.inputSource,q.frame,c||a),_t.dispatchEvent({type:q.type,data:q.inputSource}))}function G(){i.removeEventListener("select",Y),i.removeEventListener("selectstart",Y),i.removeEventListener("selectend",Y),i.removeEventListener("squeeze",Y),i.removeEventListener("squeezestart",Y),i.removeEventListener("squeezeend",Y),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",W);for(let q=0;q<E.length;q++){const Z=T[q];Z!==null&&(T[q]=null,E[q].disconnect(Z))}F=null,V=null,g.reset();for(const q in m)delete m[q];t.setRenderTarget(S),f=null,d=null,u=null,i=null,y=null,xe.stop(),n.isPresenting=!1,t.setPixelRatio(P),t.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&It("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&It("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(S=t.getRenderTarget(),i.addEventListener("select",Y),i.addEventListener("selectstart",Y),i.addEventListener("selectend",Y),i.addEventListener("squeeze",Y),i.addEventListener("squeezestart",Y),i.addEventListener("squeezeend",Y),i.addEventListener("end",G),i.addEventListener("inputsourceschange",W),M.xrCompatible!==!0&&await e.makeXRCompatible(),P=t.getPixelRatio(),t.getSize(A),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,Ut=null,St=null;M.depth&&(St=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=M.stencil?cs:yi,Ut=M.stencil?Xr:si);const Jt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Jt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new ii(d.textureWidth,d.textureHeight,{format:Hn,type:Mn,depthTexture:new jr(d.textureWidth,d.textureHeight,Ut,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const _t={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,_t),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ii(f.framebufferWidth,f.framebufferHeight,{format:Hn,type:Mn,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),xe.setContext(i),xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(q){for(let Z=0;Z<q.removed.length;Z++){const _t=q.removed[Z],Ut=T.indexOf(_t);Ut>=0&&(T[Ut]=null,E[Ut].disconnect(_t))}for(let Z=0;Z<q.added.length;Z++){const _t=q.added[Z];let Ut=T.indexOf(_t);if(Ut===-1){for(let Jt=0;Jt<E.length;Jt++)if(Jt>=T.length){T.push(_t),Ut=Jt;break}else if(T[Jt]===null){T[Jt]=_t,Ut=Jt;break}if(Ut===-1)break}const St=E[Ut];St&&St.connect(_t)}}const $=new L,pt=new L;function ht(q,Z,_t){$.setFromMatrixPosition(Z.matrixWorld),pt.setFromMatrixPosition(_t.matrixWorld);const Ut=$.distanceTo(pt),St=Z.projectionMatrix.elements,Jt=_t.projectionMatrix.elements,Ue=St[14]/(St[10]-1),jt=St[14]/(St[10]+1),ne=(St[9]+1)/St[5],le=(St[9]-1)/St[5],Bt=(St[8]-1)/St[0],Pe=(Jt[8]+1)/Jt[0],I=Ue*Bt,Le=Ue*Pe,ee=Ut/(-Bt+Pe),de=ee*-Bt;if(Z.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(de),q.translateZ(ee),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),St[10]===-1)q.projectionMatrix.copy(Z.projectionMatrix),q.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{const wt=Ue+ee,R=jt+ee,v=I-de,k=Le+(Ut-de),X=ne*jt/R*wt,K=le*jt/R*wt;q.projectionMatrix.makePerspective(v,k,X,K,wt,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function mt(q,Z){Z===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Z.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let Z=q.near,_t=q.far;g.texture!==null&&(g.depthNear>0&&(Z=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),N.near=b.near=_.near=Z,N.far=b.far=_.far=_t,(F!==N.near||V!==N.far)&&(i.updateRenderState({depthNear:N.near,depthFar:N.far}),F=N.near,V=N.far),N.layers.mask=q.layers.mask|6,_.layers.mask=N.layers.mask&3,b.layers.mask=N.layers.mask&5;const Ut=q.parent,St=N.cameras;mt(N,Ut);for(let Jt=0;Jt<St.length;Jt++)mt(St[Jt],Ut);St.length===2?ht(N,_,b):N.projectionMatrix.copy(_.projectionMatrix),Gt(q,N,Ut)};function Gt(q,Z,_t){_t===null?q.matrix.copy(Z.matrixWorld):(q.matrix.copy(_t.matrixWorld),q.matrix.invert(),q.matrix.multiply(Z.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Z.projectionMatrix),q.projectionMatrixInverse.copy(Z.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=qr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(q){return m[q]};let Ot=null;function be(q,Z){if(h=Z.getViewerPose(c||a),p=Z,h!==null){const _t=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let Ut=!1;_t.length!==N.cameras.length&&(N.cameras.length=0,Ut=!0);for(let jt=0;jt<_t.length;jt++){const ne=_t[jt];let le=null;if(f!==null)le=f.getViewport(ne);else{const Pe=u.getViewSubImage(d,ne);le=Pe.viewport,jt===0&&(t.setRenderTargetTextures(y,Pe.colorTexture,Pe.depthStencilTexture),t.setRenderTarget(y))}let Bt=C[jt];Bt===void 0&&(Bt=new yn,Bt.layers.enable(jt),Bt.viewport=new Re,C[jt]=Bt),Bt.matrix.fromArray(ne.transform.matrix),Bt.matrix.decompose(Bt.position,Bt.quaternion,Bt.scale),Bt.projectionMatrix.fromArray(ne.projectionMatrix),Bt.projectionMatrixInverse.copy(Bt.projectionMatrix).invert(),Bt.viewport.set(le.x,le.y,le.width,le.height),jt===0&&(N.matrix.copy(Bt.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ut===!0&&N.cameras.push(Bt)}const St=i.enabledFeatures;if(St&&St.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();const jt=u.getDepthInformation(_t[0]);jt&&jt.isValid&&jt.texture&&g.init(jt,i.renderState)}if(St&&St.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let jt=0;jt<_t.length;jt++){const ne=_t[jt].camera;if(ne){let le=m[ne];le||(le=new Td,m[ne]=le);const Bt=u.getCameraImage(ne);le.sourceTexture=Bt}}}}for(let _t=0;_t<E.length;_t++){const Ut=T[_t],St=E[_t];Ut!==null&&St!==void 0&&St.update(Ut,Z,c||a)}Ot&&Ot(q,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),p=null}const xe=new Fd;xe.setAnimationLoop(be),this.setAnimationLoop=function(q){Ot=q},this.dispose=function(){}}}const ts=new ri,b_=new Zt;function w_(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Md(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,M,S,y){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,y)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,M,S):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===hn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===hn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const M=t.get(m),S=M.envMap,y=M.envMapRotation;S&&(g.envMap.value=S,ts.copy(y),ts.x*=-1,ts.y*=-1,ts.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),g.envMapRotation.value.setFromMatrix4(b_.makeRotationFromEuler(ts)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,M,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*M,g.scale.value=S*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,M){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===hn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){const M=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function E_(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,S){const y=S.program;n.uniformBlockBinding(M,y)}function c(M,S){let y=i[M.id];y===void 0&&(p(M),y=h(M),i[M.id]=y,M.addEventListener("dispose",g));const E=S.program;n.updateUBOMapping(M,E);const T=t.render.frame;r[M.id]!==T&&(d(M),r[M.id]=T)}function h(M){const S=u();M.__bindingPointIndex=S;const y=s.createBuffer(),E=M.__size,T=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,E,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,S,y),y}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return Kt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){const S=i[M.id],y=M.uniforms,E=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let T=0,A=y.length;T<A;T++){const P=Array.isArray(y[T])?y[T]:[y[T]];for(let _=0,b=P.length;_<b;_++){const C=P[_];if(f(C,T,_,E)===!0){const N=C.__offset,F=Array.isArray(C.value)?C.value:[C.value];let V=0;for(let Y=0;Y<F.length;Y++){const G=F[Y],W=x(G);typeof G=="number"||typeof G=="boolean"?(C.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,N+V,C.__data)):G.isMatrix3?(C.__data[0]=G.elements[0],C.__data[1]=G.elements[1],C.__data[2]=G.elements[2],C.__data[3]=0,C.__data[4]=G.elements[3],C.__data[5]=G.elements[4],C.__data[6]=G.elements[5],C.__data[7]=0,C.__data[8]=G.elements[6],C.__data[9]=G.elements[7],C.__data[10]=G.elements[8],C.__data[11]=0):(G.toArray(C.__data,V),V+=W.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,N,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(M,S,y,E){const T=M.value,A=S+"_"+y;if(E[A]===void 0)return typeof T=="number"||typeof T=="boolean"?E[A]=T:E[A]=T.clone(),!0;{const P=E[A];if(typeof T=="number"||typeof T=="boolean"){if(P!==T)return E[A]=T,!0}else if(P.equals(T)===!1)return P.copy(T),!0}return!1}function p(M){const S=M.uniforms;let y=0;const E=16;for(let A=0,P=S.length;A<P;A++){const _=Array.isArray(S[A])?S[A]:[S[A]];for(let b=0,C=_.length;b<C;b++){const N=_[b],F=Array.isArray(N.value)?N.value:[N.value];for(let V=0,Y=F.length;V<Y;V++){const G=F[V],W=x(G),$=y%E,pt=$%W.boundary,ht=$+pt;y+=pt,ht!==0&&E-ht<W.storage&&(y+=E-ht),N.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=W.storage}}}const T=y%E;return T>0&&(y+=E-T),M.__size=y,M.__cache={},this}function x(M){const S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?It("WebGLRenderer: Texture samplers can not be part of an uniforms group."):It("WebGLRenderer: Unsupported uniform value type.",M),S}function g(M){const S=M.target;S.removeEventListener("dispose",g);const y=a.indexOf(S.__bindingPointIndex);a.splice(y,1),s.deleteBuffer(i[S.id]),delete i[S.id],delete r[S.id]}function m(){for(const M in i)s.deleteBuffer(i[M]);a=[],i={},r={}}return{bind:l,update:c,dispose:m}}const T_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Yn=null;function A_(){return Yn===null&&(Yn=new Nc(T_,16,16,er,_i),Yn.name="DFG_LUT",Yn.minFilter=ze,Yn.magFilter=ze,Yn.wrapS=mi,Yn.wrapT=mi,Yn.generateMipmaps=!1,Yn.needsUpdate=!0),Yn}class R_{constructor(t={}){const{canvas:e=Jf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Mn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const x=f,g=new Set([Cc,Rc,Ac]),m=new Set([Mn,si,Wr,Xr,wc,Ec]),M=new Uint32Array(4),S=new Int32Array(4);let y=null,E=null;const T=[],A=[];let P=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const _=this;let b=!1;this._outputColorSpace=In;let C=0,N=0,F=null,V=-1,Y=null;const G=new Re,W=new Re;let $=null;const pt=new lt(0);let ht=0,mt=e.width,Gt=e.height,Ot=1,be=null,xe=null;const q=new Re(0,0,mt,Gt),Z=new Re(0,0,mt,Gt);let _t=!1;const Ut=new Fc;let St=!1,Jt=!1;const Ue=new Zt,jt=new L,ne=new Re,le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Bt=!1;function Pe(){return F===null?Ot:1}let I=n;function Le(w,U){return e.getContext(w,U)}try{const w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Mc}`),e.addEventListener("webglcontextlost",kt,!1),e.addEventListener("webglcontextrestored",fe,!1),e.addEventListener("webglcontextcreationerror",ie,!1),I===null){const U="webgl2";if(I=Le(U,w),I===null)throw Le(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw Kt("WebGLRenderer: "+w.message),w}let ee,de,wt,R,v,k,X,K,H,At,st,bt,Dt,Q,at,Mt,Et,rt,zt,D,ft,tt,gt,J;function j(){ee=new Ax(I),ee.init(),tt=new v_(I,ee),de=new vx(I,ee,t,tt),wt=new g_(I,ee),de.reversedDepthBuffer&&d&&wt.buffers.depth.setReversed(!0),R=new Px(I),v=new e_,k=new x_(I,ee,wt,v,de,tt,R),X=new yx(_),K=new Tx(_),H=new km(I),gt=new gx(I,H),At=new Rx(I,H,R,gt),st=new Ix(I,At,H,R),zt=new Lx(I,de,k),Mt=new _x(v),bt=new t_(_,X,K,ee,de,gt,Mt),Dt=new w_(_,v),Q=new i_,at=new c_(ee),rt=new mx(_,X,K,wt,st,p,l),Et=new p_(_,st,de),J=new E_(I,R,de,wt),D=new xx(I,ee,R),ft=new Cx(I,ee,R),R.programs=bt.programs,_.capabilities=de,_.extensions=ee,_.properties=v,_.renderLists=Q,_.shadowMap=Et,_.state=wt,_.info=R}j(),x!==Mn&&(P=new kx(x,e.width,e.height,i,r));const it=new S_(_,I);this.xr=it,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const w=ee.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=ee.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Ot},this.setPixelRatio=function(w){w!==void 0&&(Ot=w,this.setSize(mt,Gt,!1))},this.getSize=function(w){return w.set(mt,Gt)},this.setSize=function(w,U,z=!0){if(it.isPresenting){It("WebGLRenderer: Can't change size while VR device is presenting.");return}mt=w,Gt=U,e.width=Math.floor(w*Ot),e.height=Math.floor(U*Ot),z===!0&&(e.style.width=w+"px",e.style.height=U+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(mt*Ot,Gt*Ot).floor()},this.setDrawingBufferSize=function(w,U,z){mt=w,Gt=U,Ot=z,e.width=Math.floor(w*z),e.height=Math.floor(U*z),this.setViewport(0,0,w,U)},this.setEffects=function(w){if(x===Mn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let U=0;U<w.length;U++)if(w[U].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(G)},this.getViewport=function(w){return w.copy(q)},this.setViewport=function(w,U,z,B){w.isVector4?q.set(w.x,w.y,w.z,w.w):q.set(w,U,z,B),wt.viewport(G.copy(q).multiplyScalar(Ot).round())},this.getScissor=function(w){return w.copy(Z)},this.setScissor=function(w,U,z,B){w.isVector4?Z.set(w.x,w.y,w.z,w.w):Z.set(w,U,z,B),wt.scissor(W.copy(Z).multiplyScalar(Ot).round())},this.getScissorTest=function(){return _t},this.setScissorTest=function(w){wt.setScissorTest(_t=w)},this.setOpaqueSort=function(w){be=w},this.setTransparentSort=function(w){xe=w},this.getClearColor=function(w){return w.copy(rt.getClearColor())},this.setClearColor=function(){rt.setClearColor(...arguments)},this.getClearAlpha=function(){return rt.getClearAlpha()},this.setClearAlpha=function(){rt.setClearAlpha(...arguments)},this.clear=function(w=!0,U=!0,z=!0){let B=0;if(w){let O=!1;if(F!==null){const ct=F.texture.format;O=g.has(ct)}if(O){const ct=F.texture.type,xt=m.has(ct),dt=rt.getClearColor(),yt=rt.getClearAlpha(),Rt=dt.r,Lt=dt.g,Ct=dt.b;xt?(M[0]=Rt,M[1]=Lt,M[2]=Ct,M[3]=yt,I.clearBufferuiv(I.COLOR,0,M)):(S[0]=Rt,S[1]=Lt,S[2]=Ct,S[3]=yt,I.clearBufferiv(I.COLOR,0,S))}else B|=I.COLOR_BUFFER_BIT}U&&(B|=I.DEPTH_BUFFER_BIT),z&&(B|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",kt,!1),e.removeEventListener("webglcontextrestored",fe,!1),e.removeEventListener("webglcontextcreationerror",ie,!1),rt.dispose(),Q.dispose(),at.dispose(),v.dispose(),X.dispose(),K.dispose(),st.dispose(),gt.dispose(),J.dispose(),bt.dispose(),it.dispose(),it.removeEventListener("sessionstart",Qc),it.removeEventListener("sessionend",th),Yi.stop()};function kt(w){w.preventDefault(),ph("WebGLRenderer: Context Lost."),b=!0}function fe(){ph("WebGLRenderer: Context Restored."),b=!1;const w=R.autoReset,U=Et.enabled,z=Et.autoUpdate,B=Et.needsUpdate,O=Et.type;j(),R.autoReset=w,Et.enabled=U,Et.autoUpdate=z,Et.needsUpdate=B,Et.type=O}function ie(w){Kt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Xn(w){const U=w.target;U.removeEventListener("dispose",Xn),oi(U)}function oi(w){rf(w),v.remove(w)}function rf(w){const U=v.get(w).programs;U!==void 0&&(U.forEach(function(z){bt.releaseProgram(z)}),w.isShaderMaterial&&bt.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,z,B,O,ct){U===null&&(U=le);const xt=O.isMesh&&O.matrixWorld.determinant()<0,dt=of(w,U,z,B,O);wt.setMaterial(B,xt);let yt=z.index,Rt=1;if(B.wireframe===!0){if(yt=At.getWireframeAttribute(z),yt===void 0)return;Rt=2}const Lt=z.drawRange,Ct=z.attributes.position;let Vt=Lt.start*Rt,ae=(Lt.start+Lt.count)*Rt;ct!==null&&(Vt=Math.max(Vt,ct.start*Rt),ae=Math.min(ae,(ct.start+ct.count)*Rt)),yt!==null?(Vt=Math.max(Vt,0),ae=Math.min(ae,yt.count)):Ct!=null&&(Vt=Math.max(Vt,0),ae=Math.min(ae,Ct.count));const Te=ae-Vt;if(Te<0||Te===1/0)return;gt.setup(O,B,dt,z,yt);let Ae,ce=D;if(yt!==null&&(Ae=H.get(yt),ce=ft,ce.setIndex(Ae)),O.isMesh)B.wireframe===!0?(wt.setLineWidth(B.wireframeLinewidth*Pe()),ce.setMode(I.LINES)):ce.setMode(I.TRIANGLES);else if(O.isLine){let Pt=B.linewidth;Pt===void 0&&(Pt=1),wt.setLineWidth(Pt*Pe()),O.isLineSegments?ce.setMode(I.LINES):O.isLineLoop?ce.setMode(I.LINE_LOOP):ce.setMode(I.LINE_STRIP)}else O.isPoints?ce.setMode(I.POINTS):O.isSprite&&ce.setMode(I.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)Yr("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ce.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(ee.get("WEBGL_multi_draw"))ce.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Pt=O._multiDrawStarts,se=O._multiDrawCounts,Qt=O._multiDrawCount,un=yt?H.get(yt).bytesPerElement:1,bs=v.get(B).currentProgram.getUniforms();for(let dn=0;dn<Qt;dn++)bs.setValue(I,"_gl_DrawID",dn),ce.render(Pt[dn]/un,se[dn])}else if(O.isInstancedMesh)ce.renderInstances(Vt,Te,O.count);else if(z.isInstancedBufferGeometry){const Pt=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,se=Math.min(z.instanceCount,Pt);ce.renderInstances(Vt,Te,se)}else ce.render(Vt,Te)};function Jc(w,U,z){w.transparent===!0&&w.side===ln&&w.forceSinglePass===!1?(w.side=hn,w.needsUpdate=!0,na(w,U,z),w.side=Vi,w.needsUpdate=!0,na(w,U,z),w.side=ln):na(w,U,z)}this.compile=function(w,U,z=null){z===null&&(z=w),E=at.get(z),E.init(U),A.push(E),z.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(E.pushLight(O),O.castShadow&&E.pushShadow(O))}),w!==z&&w.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(E.pushLight(O),O.castShadow&&E.pushShadow(O))}),E.setupLights();const B=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const ct=O.material;if(ct)if(Array.isArray(ct))for(let xt=0;xt<ct.length;xt++){const dt=ct[xt];Jc(dt,z,O),B.add(dt)}else Jc(ct,z,O),B.add(ct)}),E=A.pop(),B},this.compileAsync=function(w,U,z=null){const B=this.compile(w,U,z);return new Promise(O=>{function ct(){if(B.forEach(function(xt){v.get(xt).currentProgram.isReady()&&B.delete(xt)}),B.size===0){O(w);return}setTimeout(ct,10)}ee.get("KHR_parallel_shader_compile")!==null?ct():setTimeout(ct,10)})};let yo=null;function af(w){yo&&yo(w)}function Qc(){Yi.stop()}function th(){Yi.start()}const Yi=new Fd;Yi.setAnimationLoop(af),typeof self<"u"&&Yi.setContext(self),this.setAnimationLoop=function(w){yo=w,it.setAnimationLoop(w),w===null?Yi.stop():Yi.start()},it.addEventListener("sessionstart",Qc),it.addEventListener("sessionend",th),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){Kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;const z=it.enabled===!0&&it.isPresenting===!0,B=P!==null&&(F===null||z)&&P.begin(_,F);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(U),U=it.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,U,F),E=at.get(w,A.length),E.init(U),A.push(E),Ue.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Ut.setFromProjectionMatrix(Ue,ti,U.reversedDepth),Jt=this.localClippingEnabled,St=Mt.init(this.clippingPlanes,Jt),y=Q.get(w,T.length),y.init(),T.push(y),it.enabled===!0&&it.isPresenting===!0){const xt=_.xr.getDepthSensingMesh();xt!==null&&Mo(xt,U,-1/0,_.sortObjects)}Mo(w,U,0,_.sortObjects),y.finish(),_.sortObjects===!0&&y.sort(be,xe),Bt=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,Bt&&rt.addToRenderList(y,w),this.info.render.frame++,St===!0&&Mt.beginShadows();const O=E.state.shadowsArray;if(Et.render(O,w,U),St===!0&&Mt.endShadows(),this.info.autoReset===!0&&this.info.reset(),(B&&P.hasRenderPass())===!1){const xt=y.opaque,dt=y.transmissive;if(E.setupLights(),U.isArrayCamera){const yt=U.cameras;if(dt.length>0)for(let Rt=0,Lt=yt.length;Rt<Lt;Rt++){const Ct=yt[Rt];nh(xt,dt,w,Ct)}Bt&&rt.render(w);for(let Rt=0,Lt=yt.length;Rt<Lt;Rt++){const Ct=yt[Rt];eh(y,w,Ct,Ct.viewport)}}else dt.length>0&&nh(xt,dt,w,U),Bt&&rt.render(w),eh(y,w,U)}F!==null&&N===0&&(k.updateMultisampleRenderTarget(F),k.updateRenderTargetMipmap(F)),B&&P.end(_),w.isScene===!0&&w.onAfterRender(_,w,U),gt.resetDefaultState(),V=-1,Y=null,A.pop(),A.length>0?(E=A[A.length-1],St===!0&&Mt.setGlobalState(_.clippingPlanes,E.state.camera)):E=null,T.pop(),T.length>0?y=T[T.length-1]:y=null};function Mo(w,U,z,B){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)z=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)E.pushLight(w),w.castShadow&&E.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Ut.intersectsSprite(w)){B&&ne.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Ue);const xt=st.update(w),dt=w.material;dt.visible&&y.push(w,xt,dt,z,ne.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Ut.intersectsObject(w))){const xt=st.update(w),dt=w.material;if(B&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ne.copy(w.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),ne.copy(xt.boundingSphere.center)),ne.applyMatrix4(w.matrixWorld).applyMatrix4(Ue)),Array.isArray(dt)){const yt=xt.groups;for(let Rt=0,Lt=yt.length;Rt<Lt;Rt++){const Ct=yt[Rt],Vt=dt[Ct.materialIndex];Vt&&Vt.visible&&y.push(w,xt,Vt,z,ne.z,Ct)}}else dt.visible&&y.push(w,xt,dt,z,ne.z,null)}}const ct=w.children;for(let xt=0,dt=ct.length;xt<dt;xt++)Mo(ct[xt],U,z,B)}function eh(w,U,z,B){const{opaque:O,transmissive:ct,transparent:xt}=w;E.setupLightsView(z),St===!0&&Mt.setGlobalState(_.clippingPlanes,z),B&&wt.viewport(G.copy(B)),O.length>0&&ea(O,U,z),ct.length>0&&ea(ct,U,z),xt.length>0&&ea(xt,U,z),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function nh(w,U,z,B){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[B.id]===void 0){const Vt=ee.has("EXT_color_buffer_half_float")||ee.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[B.id]=new ii(1,1,{generateMipmaps:!0,type:Vt?_i:Mn,minFilter:Oi,samples:de.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$t.workingColorSpace})}const ct=E.state.transmissionRenderTarget[B.id],xt=B.viewport||G;ct.setSize(xt.z*_.transmissionResolutionScale,xt.w*_.transmissionResolutionScale);const dt=_.getRenderTarget(),yt=_.getActiveCubeFace(),Rt=_.getActiveMipmapLevel();_.setRenderTarget(ct),_.getClearColor(pt),ht=_.getClearAlpha(),ht<1&&_.setClearColor(16777215,.5),_.clear(),Bt&&rt.render(z);const Lt=_.toneMapping;_.toneMapping=ni;const Ct=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),E.setupLightsView(B),St===!0&&Mt.setGlobalState(_.clippingPlanes,B),ea(w,z,B),k.updateMultisampleRenderTarget(ct),k.updateRenderTargetMipmap(ct),ee.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let ae=0,Te=U.length;ae<Te;ae++){const Ae=U[ae],{object:ce,geometry:Pt,material:se,group:Qt}=Ae;if(se.side===ln&&ce.layers.test(B.layers)){const un=se.side;se.side=hn,se.needsUpdate=!0,ih(ce,z,B,Pt,se,Qt),se.side=un,se.needsUpdate=!0,Vt=!0}}Vt===!0&&(k.updateMultisampleRenderTarget(ct),k.updateRenderTargetMipmap(ct))}_.setRenderTarget(dt,yt,Rt),_.setClearColor(pt,ht),Ct!==void 0&&(B.viewport=Ct),_.toneMapping=Lt}function ea(w,U,z){const B=U.isScene===!0?U.overrideMaterial:null;for(let O=0,ct=w.length;O<ct;O++){const xt=w[O],{object:dt,geometry:yt,group:Rt}=xt;let Lt=xt.material;Lt.allowOverride===!0&&B!==null&&(Lt=B),dt.layers.test(z.layers)&&ih(dt,U,z,yt,Lt,Rt)}}function ih(w,U,z,B,O,ct){w.onBeforeRender(_,U,z,B,O,ct),w.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(_,U,z,B,w,ct),O.transparent===!0&&O.side===ln&&O.forceSinglePass===!1?(O.side=hn,O.needsUpdate=!0,_.renderBufferDirect(z,U,B,O,w,ct),O.side=Vi,O.needsUpdate=!0,_.renderBufferDirect(z,U,B,O,w,ct),O.side=ln):_.renderBufferDirect(z,U,B,O,w,ct),w.onAfterRender(_,U,z,B,O,ct)}function na(w,U,z){U.isScene!==!0&&(U=le);const B=v.get(w),O=E.state.lights,ct=E.state.shadowsArray,xt=O.state.version,dt=bt.getParameters(w,O.state,ct,U,z),yt=bt.getProgramCacheKey(dt);let Rt=B.programs;B.environment=w.isMeshStandardMaterial?U.environment:null,B.fog=U.fog,B.envMap=(w.isMeshStandardMaterial?K:X).get(w.envMap||B.environment),B.envMapRotation=B.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Rt===void 0&&(w.addEventListener("dispose",Xn),Rt=new Map,B.programs=Rt);let Lt=Rt.get(yt);if(Lt!==void 0){if(B.currentProgram===Lt&&B.lightsStateVersion===xt)return rh(w,dt),Lt}else dt.uniforms=bt.getUniforms(w),w.onBeforeCompile(dt,_),Lt=bt.acquireProgram(dt,yt),Rt.set(yt,Lt),B.uniforms=dt.uniforms;const Ct=B.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ct.clippingPlanes=Mt.uniform),rh(w,dt),B.needsLights=cf(w),B.lightsStateVersion=xt,B.needsLights&&(Ct.ambientLightColor.value=O.state.ambient,Ct.lightProbe.value=O.state.probe,Ct.directionalLights.value=O.state.directional,Ct.directionalLightShadows.value=O.state.directionalShadow,Ct.spotLights.value=O.state.spot,Ct.spotLightShadows.value=O.state.spotShadow,Ct.rectAreaLights.value=O.state.rectArea,Ct.ltc_1.value=O.state.rectAreaLTC1,Ct.ltc_2.value=O.state.rectAreaLTC2,Ct.pointLights.value=O.state.point,Ct.pointLightShadows.value=O.state.pointShadow,Ct.hemisphereLights.value=O.state.hemi,Ct.directionalShadowMap.value=O.state.directionalShadowMap,Ct.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ct.spotShadowMap.value=O.state.spotShadowMap,Ct.spotLightMatrix.value=O.state.spotLightMatrix,Ct.spotLightMap.value=O.state.spotLightMap,Ct.pointShadowMap.value=O.state.pointShadowMap,Ct.pointShadowMatrix.value=O.state.pointShadowMatrix),B.currentProgram=Lt,B.uniformsList=null,Lt}function sh(w){if(w.uniformsList===null){const U=w.currentProgram.getUniforms();w.uniformsList=Xa.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function rh(w,U){const z=v.get(w);z.outputColorSpace=U.outputColorSpace,z.batching=U.batching,z.batchingColor=U.batchingColor,z.instancing=U.instancing,z.instancingColor=U.instancingColor,z.instancingMorph=U.instancingMorph,z.skinning=U.skinning,z.morphTargets=U.morphTargets,z.morphNormals=U.morphNormals,z.morphColors=U.morphColors,z.morphTargetsCount=U.morphTargetsCount,z.numClippingPlanes=U.numClippingPlanes,z.numIntersection=U.numClipIntersection,z.vertexAlphas=U.vertexAlphas,z.vertexTangents=U.vertexTangents,z.toneMapping=U.toneMapping}function of(w,U,z,B,O){U.isScene!==!0&&(U=le),k.resetTextureUnits();const ct=U.fog,xt=B.isMeshStandardMaterial?U.environment:null,dt=F===null?_.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:nr,yt=(B.isMeshStandardMaterial?K:X).get(B.envMap||xt),Rt=B.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Lt=!!z.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Ct=!!z.morphAttributes.position,Vt=!!z.morphAttributes.normal,ae=!!z.morphAttributes.color;let Te=ni;B.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(Te=_.toneMapping);const Ae=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ce=Ae!==void 0?Ae.length:0,Pt=v.get(B),se=E.state.lights;if(St===!0&&(Jt===!0||w!==Y)){const qe=w===Y&&B.id===V;Mt.setState(B,w,qe)}let Qt=!1;B.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==se.state.version||Pt.outputColorSpace!==dt||O.isBatchedMesh&&Pt.batching===!1||!O.isBatchedMesh&&Pt.batching===!0||O.isBatchedMesh&&Pt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Pt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Pt.instancing===!1||!O.isInstancedMesh&&Pt.instancing===!0||O.isSkinnedMesh&&Pt.skinning===!1||!O.isSkinnedMesh&&Pt.skinning===!0||O.isInstancedMesh&&Pt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Pt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Pt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Pt.instancingMorph===!1&&O.morphTexture!==null||Pt.envMap!==yt||B.fog===!0&&Pt.fog!==ct||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==Mt.numPlanes||Pt.numIntersection!==Mt.numIntersection)||Pt.vertexAlphas!==Rt||Pt.vertexTangents!==Lt||Pt.morphTargets!==Ct||Pt.morphNormals!==Vt||Pt.morphColors!==ae||Pt.toneMapping!==Te||Pt.morphTargetsCount!==ce)&&(Qt=!0):(Qt=!0,Pt.__version=B.version);let un=Pt.currentProgram;Qt===!0&&(un=na(B,U,O));let bs=!1,dn=!1,ur=!1;const pe=un.getUniforms(),en=Pt.uniforms;if(wt.useProgram(un.program)&&(bs=!0,dn=!0,ur=!0),B.id!==V&&(V=B.id,dn=!0),bs||Y!==w){wt.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),pe.setValue(I,"projectionMatrix",w.projectionMatrix),pe.setValue(I,"viewMatrix",w.matrixWorldInverse);const nn=pe.map.cameraPosition;nn!==void 0&&nn.setValue(I,jt.setFromMatrixPosition(w.matrixWorld)),de.logarithmicDepthBuffer&&pe.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&pe.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),Y!==w&&(Y=w,dn=!0,ur=!0)}if(Pt.needsLights&&(se.state.directionalShadowMap.length>0&&pe.setValue(I,"directionalShadowMap",se.state.directionalShadowMap,k),se.state.spotShadowMap.length>0&&pe.setValue(I,"spotShadowMap",se.state.spotShadowMap,k),se.state.pointShadowMap.length>0&&pe.setValue(I,"pointShadowMap",se.state.pointShadowMap,k)),O.isSkinnedMesh){pe.setOptional(I,O,"bindMatrix"),pe.setOptional(I,O,"bindMatrixInverse");const qe=O.skeleton;qe&&(qe.boneTexture===null&&qe.computeBoneTexture(),pe.setValue(I,"boneTexture",qe.boneTexture,k))}O.isBatchedMesh&&(pe.setOptional(I,O,"batchingTexture"),pe.setValue(I,"batchingTexture",O._matricesTexture,k),pe.setOptional(I,O,"batchingIdTexture"),pe.setValue(I,"batchingIdTexture",O._indirectTexture,k),pe.setOptional(I,O,"batchingColorTexture"),O._colorsTexture!==null&&pe.setValue(I,"batchingColorTexture",O._colorsTexture,k));const An=z.morphAttributes;if((An.position!==void 0||An.normal!==void 0||An.color!==void 0)&&zt.update(O,z,un),(dn||Pt.receiveShadow!==O.receiveShadow)&&(Pt.receiveShadow=O.receiveShadow,pe.setValue(I,"receiveShadow",O.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(en.envMap.value=yt,en.flipEnvMap.value=yt.isCubeTexture&&yt.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&U.environment!==null&&(en.envMapIntensity.value=U.environmentIntensity),en.dfgLUT!==void 0&&(en.dfgLUT.value=A_()),dn&&(pe.setValue(I,"toneMappingExposure",_.toneMappingExposure),Pt.needsLights&&lf(en,ur),ct&&B.fog===!0&&Dt.refreshFogUniforms(en,ct),Dt.refreshMaterialUniforms(en,B,Ot,Gt,E.state.transmissionRenderTarget[w.id]),Xa.upload(I,sh(Pt),en,k)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Xa.upload(I,sh(Pt),en,k),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&pe.setValue(I,"center",O.center),pe.setValue(I,"modelViewMatrix",O.modelViewMatrix),pe.setValue(I,"normalMatrix",O.normalMatrix),pe.setValue(I,"modelMatrix",O.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const qe=B.uniformsGroups;for(let nn=0,So=qe.length;nn<So;nn++){const qi=qe[nn];J.update(qi,un),J.bind(qi,un)}}return un}function lf(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function cf(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(w,U,z){const B=v.get(w);B.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),v.get(w.texture).__webglTexture=U,v.get(w.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:z,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,U){const z=v.get(w);z.__webglFramebuffer=U,z.__useDefaultFramebuffer=U===void 0};const hf=I.createFramebuffer();this.setRenderTarget=function(w,U=0,z=0){F=w,C=U,N=z;let B=null,O=!1,ct=!1;if(w){const dt=v.get(w);if(dt.__useDefaultFramebuffer!==void 0){wt.bindFramebuffer(I.FRAMEBUFFER,dt.__webglFramebuffer),G.copy(w.viewport),W.copy(w.scissor),$=w.scissorTest,wt.viewport(G),wt.scissor(W),wt.setScissorTest($),V=-1;return}else if(dt.__webglFramebuffer===void 0)k.setupRenderTarget(w);else if(dt.__hasExternalTextures)k.rebindTextures(w,v.get(w.texture).__webglTexture,v.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Lt=w.depthTexture;if(dt.__boundDepthTexture!==Lt){if(Lt!==null&&v.has(Lt)&&(w.width!==Lt.image.width||w.height!==Lt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");k.setupDepthRenderbuffer(w)}}const yt=w.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(ct=!0);const Rt=v.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Rt[U])?B=Rt[U][z]:B=Rt[U],O=!0):w.samples>0&&k.useMultisampledRTT(w)===!1?B=v.get(w).__webglMultisampledFramebuffer:Array.isArray(Rt)?B=Rt[z]:B=Rt,G.copy(w.viewport),W.copy(w.scissor),$=w.scissorTest}else G.copy(q).multiplyScalar(Ot).floor(),W.copy(Z).multiplyScalar(Ot).floor(),$=_t;if(z!==0&&(B=hf),wt.bindFramebuffer(I.FRAMEBUFFER,B)&&wt.drawBuffers(w,B),wt.viewport(G),wt.scissor(W),wt.setScissorTest($),O){const dt=v.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+U,dt.__webglTexture,z)}else if(ct){const dt=U;for(let yt=0;yt<w.textures.length;yt++){const Rt=v.get(w.textures[yt]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+yt,Rt.__webglTexture,z,dt)}}else if(w!==null&&z!==0){const dt=v.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,dt.__webglTexture,z)}V=-1},this.readRenderTargetPixels=function(w,U,z,B,O,ct,xt,dt=0){if(!(w&&w.isWebGLRenderTarget)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=v.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xt!==void 0&&(yt=yt[xt]),yt){wt.bindFramebuffer(I.FRAMEBUFFER,yt);try{const Rt=w.textures[dt],Lt=Rt.format,Ct=Rt.type;if(!de.textureFormatReadable(Lt)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!de.textureTypeReadable(Ct)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-B&&z>=0&&z<=w.height-O&&(w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+dt),I.readPixels(U,z,B,O,tt.convert(Lt),tt.convert(Ct),ct))}finally{const Rt=F!==null?v.get(F).__webglFramebuffer:null;wt.bindFramebuffer(I.FRAMEBUFFER,Rt)}}},this.readRenderTargetPixelsAsync=async function(w,U,z,B,O,ct,xt,dt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=v.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&xt!==void 0&&(yt=yt[xt]),yt)if(U>=0&&U<=w.width-B&&z>=0&&z<=w.height-O){wt.bindFramebuffer(I.FRAMEBUFFER,yt);const Rt=w.textures[dt],Lt=Rt.format,Ct=Rt.type;if(!de.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!de.textureTypeReadable(Ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Vt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Vt),I.bufferData(I.PIXEL_PACK_BUFFER,ct.byteLength,I.STREAM_READ),w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+dt),I.readPixels(U,z,B,O,tt.convert(Lt),tt.convert(Ct),0);const ae=F!==null?v.get(F).__webglFramebuffer:null;wt.bindFramebuffer(I.FRAMEBUFFER,ae);const Te=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Qf(I,Te,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Vt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ct),I.deleteBuffer(Vt),I.deleteSync(Te),ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,U=null,z=0){const B=Math.pow(2,-z),O=Math.floor(w.image.width*B),ct=Math.floor(w.image.height*B),xt=U!==null?U.x:0,dt=U!==null?U.y:0;k.setTexture2D(w,0),I.copyTexSubImage2D(I.TEXTURE_2D,z,0,0,xt,dt,O,ct),wt.unbindTexture()};const uf=I.createFramebuffer(),df=I.createFramebuffer();this.copyTextureToTexture=function(w,U,z=null,B=null,O=0,ct=null){ct===null&&(O!==0?(Yr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ct=O,O=0):ct=0);let xt,dt,yt,Rt,Lt,Ct,Vt,ae,Te;const Ae=w.isCompressedTexture?w.mipmaps[ct]:w.image;if(z!==null)xt=z.max.x-z.min.x,dt=z.max.y-z.min.y,yt=z.isBox3?z.max.z-z.min.z:1,Rt=z.min.x,Lt=z.min.y,Ct=z.isBox3?z.min.z:0;else{const An=Math.pow(2,-O);xt=Math.floor(Ae.width*An),dt=Math.floor(Ae.height*An),w.isDataArrayTexture?yt=Ae.depth:w.isData3DTexture?yt=Math.floor(Ae.depth*An):yt=1,Rt=0,Lt=0,Ct=0}B!==null?(Vt=B.x,ae=B.y,Te=B.z):(Vt=0,ae=0,Te=0);const ce=tt.convert(U.format),Pt=tt.convert(U.type);let se;U.isData3DTexture?(k.setTexture3D(U,0),se=I.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(k.setTexture2DArray(U,0),se=I.TEXTURE_2D_ARRAY):(k.setTexture2D(U,0),se=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,U.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,U.unpackAlignment);const Qt=I.getParameter(I.UNPACK_ROW_LENGTH),un=I.getParameter(I.UNPACK_IMAGE_HEIGHT),bs=I.getParameter(I.UNPACK_SKIP_PIXELS),dn=I.getParameter(I.UNPACK_SKIP_ROWS),ur=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,Ae.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ae.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Rt),I.pixelStorei(I.UNPACK_SKIP_ROWS,Lt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ct);const pe=w.isDataArrayTexture||w.isData3DTexture,en=U.isDataArrayTexture||U.isData3DTexture;if(w.isDepthTexture){const An=v.get(w),qe=v.get(U),nn=v.get(An.__renderTarget),So=v.get(qe.__renderTarget);wt.bindFramebuffer(I.READ_FRAMEBUFFER,nn.__webglFramebuffer),wt.bindFramebuffer(I.DRAW_FRAMEBUFFER,So.__webglFramebuffer);for(let qi=0;qi<yt;qi++)pe&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,v.get(w).__webglTexture,O,Ct+qi),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,v.get(U).__webglTexture,ct,Te+qi)),I.blitFramebuffer(Rt,Lt,xt,dt,Vt,ae,xt,dt,I.DEPTH_BUFFER_BIT,I.NEAREST);wt.bindFramebuffer(I.READ_FRAMEBUFFER,null),wt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(O!==0||w.isRenderTargetTexture||v.has(w)){const An=v.get(w),qe=v.get(U);wt.bindFramebuffer(I.READ_FRAMEBUFFER,uf),wt.bindFramebuffer(I.DRAW_FRAMEBUFFER,df);for(let nn=0;nn<yt;nn++)pe?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,An.__webglTexture,O,Ct+nn):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,An.__webglTexture,O),en?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,qe.__webglTexture,ct,Te+nn):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,qe.__webglTexture,ct),O!==0?I.blitFramebuffer(Rt,Lt,xt,dt,Vt,ae,xt,dt,I.COLOR_BUFFER_BIT,I.NEAREST):en?I.copyTexSubImage3D(se,ct,Vt,ae,Te+nn,Rt,Lt,xt,dt):I.copyTexSubImage2D(se,ct,Vt,ae,Rt,Lt,xt,dt);wt.bindFramebuffer(I.READ_FRAMEBUFFER,null),wt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else en?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(se,ct,Vt,ae,Te,xt,dt,yt,ce,Pt,Ae.data):U.isCompressedArrayTexture?I.compressedTexSubImage3D(se,ct,Vt,ae,Te,xt,dt,yt,ce,Ae.data):I.texSubImage3D(se,ct,Vt,ae,Te,xt,dt,yt,ce,Pt,Ae):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ct,Vt,ae,xt,dt,ce,Pt,Ae.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ct,Vt,ae,Ae.width,Ae.height,ce,Ae.data):I.texSubImage2D(I.TEXTURE_2D,ct,Vt,ae,xt,dt,ce,Pt,Ae);I.pixelStorei(I.UNPACK_ROW_LENGTH,Qt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,un),I.pixelStorei(I.UNPACK_SKIP_PIXELS,bs),I.pixelStorei(I.UNPACK_SKIP_ROWS,dn),I.pixelStorei(I.UNPACK_SKIP_IMAGES,ur),ct===0&&U.generateMipmaps&&I.generateMipmap(se),wt.unbindTexture()},this.initRenderTarget=function(w){v.get(w).__webglFramebuffer===void 0&&k.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?k.setTextureCube(w,0):w.isData3DTexture?k.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?k.setTexture2DArray(w,0):k.setTexture2D(w,0),wt.unbindTexture()},this.resetState=function(){C=0,N=0,F=null,wt.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ti}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=$t._getDrawingBufferColorSpace(t),e.unpackColorSpace=$t._getUnpackColorSpace()}}const bu={block:"M16 3 27 7v8q0 8-11 14Q5 23 5 15V7Z M16 7v17M9 10l7-3 7 3",interact:"M9 17V8a2 2 0 0 1 4 0v7-10a2 2 0 0 1 4 0v10-8a2 2 0 0 1 4 0v9-5a2 2 0 0 1 4 0v8q-1 9-9 9-5 0-8-5l-4-7q0-4 3-2l5 6",swap:"M4 13a12 12 0 0 1 21-4L28 13M28 5v8h-8M28 19A12 12 0 0 1 7 23l-3-4m0 8v-8h8",katana:"M10 19 26 3q0 7-6 13l-7 6M6 17l10 10M10 22l-6 6M7 25l2 2M4 22l6 6M15 5l1 4m-3-2h6",pistol:"M13 5a11 11 0 1 0 6 0M16 2v8m0 12v8M2 16h8m12 0h8M14 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0",shotgun:"M14 26 5 12l8 3 3-11 3 11 8-3-9 14ZM6 6l3 3m17-3-3 3",machineGun:"M4 23 18 9l4-1-1 4L7 26ZM11 25 25 11m-8 15 11-11M4 17 17 4",rocket:"M13 21l-2-4Q16 6 28 4q-1 11-12 17ZM11 15l-7 1 6-7 6-1m1 13-1 7 7-7 1-7M10 22l-6 6m14-15 2-2",prism:"M16 2 28 16 16 30 4 16ZM16 2l-4 14 4 14 4-14ZM4 16h24",frost:"M16 2v28M4 9l24 14M4 23 28 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-1-1-5m14 16-1-5 5-1",wood:"M16 2 7 14h5L5 23h22l-7-9h5ZM16 23v6",stone:"M3 19 8 9l10-4 9 7 2 10-8 5-14-2ZM8 9l6 7 13-4m-13 4-2 9",ore:"M4 19 8 6l6 3 4-6 8 5 2 11-11 9ZM14 9l3 19 5-15 4-5",scrap:"M12 4h8v4l4 3 4-1 2 7-5 2-1 4 1 4-7 2-3-4-5-1-4 1-3-7 4-2 1-5-1-4ZM12 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0",essence:"M16 2Q14 10 8 14a9 9 0 1 0 16 0q-4 2-6 0ZM15 19l-2 5 3 3 4-4Z",vital:"M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8Z",stride:"m5 5 11 11L5 27m11-22 11 11-11 11",tempo:"M5 8h16l-6 7h12L10 28l4-9H4ZM12 4h14",field:"M9 6q-12 10 0 20M23 6q12 10 0 20M16 10l6 6-6 6-6-6Z",vamp:"M4 7l12 6 12-6-4 14-8 7-8-7ZM10 15l6 6 6-6M16 5v8",armor:"M6 3h6l4 5 4-5h6v9l3 3-4 13H7L3 15l3-3ZM8 16h16M8 21h16",barrel:"M5 23 21 7l5 5-16 16ZM16 9l9 9M6 19l8 8",magazine:"M10 4h12v10l-3 14-12-3 3-12ZM10 9h12m-12 5h12m-13 5h12"},C_={edge:"katana",muzzle:"shotgun",wrap:"barrel",guard:"block",sheath:"katana",optic:"pistol",focus:"pistol",thorns:"block",stock:"magazine",nova:"frost",rift:"field",machinegun:"machineGun",launcher:"rocket","frost-rune":"frost","ember-rune":"essence"};function Mi(s){return'<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+(bu[C_[s]??s]??bu.prism)+'"/></svg>'}function Bs(s,t=!0){const e=new jn(s,t?new he({roughness:.88,flatShading:!0}):new bn({toneMapped:!1}),160);return e.count=0,e.castShadow=t,e.receiveShadow=t,e.frustumCulled=!1,e.instanceMatrix.setUsage(Ws),e}class P_{trunk=Bs(new gs(.13,.21,1,7));leaves=Bs(new Oc(1,1,9));rock=Bs(new po(1,0));box=Bs(new cn);chip=Bs(new rr,!1);rings=Bs(new mo(.93,1,40).rotateX(-Math.PI/2),!1);parts=[this.trunk,this.leaves,this.rock,this.box,this.chip,this.rings];dummy=new Me;color=new lt;point=new L;root=new ue;labels=new Map;fallen=new Set;field;layer;pivot=new Zt;bend=new Zt;constructor(t,e){this.root.add(...this.parts),t.add(this.root),this.layer=e}bind(t){if(this.field=t,this.fallen.clear(),this.root.visible=!!t,this.layer.replaceChildren(),this.labels.clear(),!!t)for(const e of t.nodes){const n=document.createElement("span"),i=Wn(e);n.className=i?"field-tag resource-tag":"field-tag",i?n.innerHTML=Mi(e.kind)+"<b>"+Gn[e.kind].label+"</b>":n.textContent=Sn[e.kind].label,this.layer.append(n),this.labels.set(e,n)}}draw(t,e,n,i,r,a,o,l,c=0,h=0,u=!1){const d=this.dummy;d.position.set(e,n,i),d.rotation.set(0,c,h),d.scale.set(r,a,o),d.updateMatrix(),u&&d.matrix.premultiply(this.pivot),t.setMatrixAt(t.count,d.matrix),t.setColorAt(t.count++,this.color.setHex(l))}render(t,e,n,i,r){const a=this.field;if(!a)return;for(const h of this.parts)h.count=0;const o=innerWidth,l=innerHeight,c=a.nearest(t);for(const[h,u]of this.labels){const{x:d,y:f,kind:p}=h,x=Math.hypot(d-t.x,f-t.y),g=Wn(h),m=h===c,M=g&&h.cooldown>0,S=!g&&i.buildInfo(p).completed;if(u.hidden=m||M||x>(g?a.camp?6.6:4:10),!u.hidden){this.point.set(d,g?p==="wood"?3.55:1.55:.55,f).project(e);const A=(1+this.point.x)*o/2,P=(1-this.point.y)*l/2;(P<(l<540?A<244?149:112:204)||P>l-(l<540?86:190))&&(u.hidden=!0),u.style.transform="translate("+Math.round((1+this.point.x)*o/2)+"px,"+Math.round((1-this.point.y)*l/2)+"px) translate(-50%,-100%)",u.classList.toggle("near",m),u.classList.toggle("built",S)}const y=g?Gn[h.kind].color:S?8910024:16763766;if(!M){const A=(m?1.12:.9)+.035*Math.sin(n*3+h.x);this.draw(this.rings,d,.062,f,A,1,A,m?16777215:y)}if(!g){if(!i.state.buildings[p]){for(let A=0;A<4;A++)this.draw(this.box,d+(A%2?.83:-.83),.2,f+(A<2?.83:-.83),.088,.45,.088,11766367,.2);this.draw(this.box,d,.08,f,1.3,.09,.19,10714712,-.67),this.draw(this.box,d,.18,f,1.4,.09,.17,12621669,.67)}this.draw(this.chip,d,.75+Math.sin(n*3)*.1,f,.14,.29,.14,y,n);continue}const E=Math.sin(h.pulse*38)*h.pulse*.34,T=1-.32*h.progress/h.hits;if(p==="wood"){M||this.fallen.delete(h);const A=M?(a.camp?40:75)-h.cooldown:0;if(this.draw(this.trunk,d,.17,f,1.42,.4,1.42,7753780),A>3.1)continue;const P=A>.98;P&&!this.fallen.has(h)&&(this.fallen.add(h),r(h));const _=P?1.51-.22*Math.abs(Math.sin((A-.98)*11))*Math.exp(-4*(A-.98)):1.51*A*A/.9604,b=Math.min(1,(3.1-A)*1.6);this.pivot.makeRotationY(h.yaw).multiply(this.bend.makeRotationX(_+E)).setPosition(d,.27,f),this.draw(this.trunk,0,1.68,0,b,3.55,b,8408365,0,0,!0);for(let C=0;C<4;C++){const N=(1.03-C*.15)*b;this.draw(this.leaves,0,1.75+C*.5,0,N,1.68*b,N,[2312502,3301703,4683860,6067041][C],C*.74,0,!0)}for(let C=0;C<6;C++){const N=C*2.39;this.draw(this.leaves,Math.sin(N)*.58,1.58+C*.26,Math.cos(N)*.58,.42*b,.96*b,.49*b,3565643,N,.42,!0)}continue}if(!M){if(p==="scrap")for(let A=0;A<4;A++)this.draw(this.box,d,.17+A*.17,f,1.21,.27,.68,A%2?7832455:10245429,A*1.1,E);else this.draw(this.rock,d,.43,f,1.18*T,.99*T,.91*T,p==="ore"?5328201:p==="essence"?5325673:10724502,d,E+.31),this.draw(this.rock,d-.52,.25,f+.46,.58,.55*T,.51,7371123,f+.5);for(let A=0;A<6;A++){const P=A*2.4+d;this.draw(this.rock,d+.86*Math.cos(P),.108,f+.86*Math.sin(P),.19,.21,.23,A%2?6643543:8685186,P)}for(let A=0;A<4;A++){const P=A*1.57+d;this.draw(this.chip,d+.48*Math.cos(P),T*(p==="essence"?1.31:1.1),f+.48*Math.sin(P),.13,(p==="essence"?.65:.27)*T,.105,y,P,.36+E)}}}for(const h of this.parts)h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}}function Vd(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new Ee;let c=0;for(let h=0;h<s.length;++h){const u=s[h];let d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in u.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(t){let f;if(e)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(e){let h=0;const u=[];for(let d=0;d<s.length;++d){const f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(const h in r){const u=wu(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][d]);const p=wu(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}return l}function wu(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const a=new t(r),o=new Xe(a,e,n);let l=0;for(let c=0;c<s.length;++c){const h=s[c];if(h.isInterleavedBufferAttribute){const u=l/e;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<e;p++){const x=h.getComponent(d,p);o.setComponent(d+u,p,x)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}const fi=Math.PI*2,es=256,Eu=2200,zs=1100,rl=32,al=["grunt","shooter","brute","boss","wing"],ns={physical:new lt("#ffe3a2"),fire:new lt("#ff7a47"),ice:new lt("#79efff"),poison:new lt("#a5ef59"),electric:new lt("#a2a4ff"),enemy:new lt("#ff6d9d")},Da=new lt("#b35046"),Tu=new lt("#a29e82"),Gs=new lt("#a92e3c"),ka=new lt("#ecfff3"),On=new lt("#e95c50"),Mr=new lt("#9cdeff"),Fe=new lt("#ffd274"),Au=new lt("#b38543"),L_=new lt("#ad4c35"),Sr=new lt("#79858a"),is=new lt("#9d9e89"),I_=new lt("#332628"),Ru=new lt("#81f7c7"),Ua=new lt("#7bccff"),br=new lt("#9fa9ff"),Bn=new lt("#ff9c5e"),Ya={prism:{length:1.28,width:.1,muzzle:.45,flash:2,recoil:.14,settle:5,handX:.3,handY:1.14,handZ:.3,casing:null},frost:{length:.82,width:.19,muzzle:.39,flash:3,recoil:.24,settle:7,handX:.27,handY:1.19,handZ:.4,casing:null},pistol:{length:.48,width:.1,muzzle:.32,flash:1,recoil:.17,settle:8.8,handX:.39,handY:1.15,handZ:.47,casing:Au},shotgun:{length:.96,width:.136,muzzle:.65,flash:3,recoil:.44,settle:5.6,handX:.26,handY:1.2,handZ:.47,casing:L_},machineGun:{length:.89,width:.12,muzzle:.28,flash:1,recoil:.13,settle:11,handX:.22,handY:1.18,handZ:.4,casing:Au},rocket:{length:1.19,width:.21,muzzle:.68,flash:2,recoil:.3,settle:4.1,handX:.43,handY:1.38,handZ:.19,casing:null}},D_=typeof matchMedia<"u"&&matchMedia("(pointer: coarse)").matches;function ye(s,t=.1,e=.75){return new he({color:s,metalness:t,roughness:e})}function ds(s){return new bn({color:s})}const Se=new cn(1,1,1),_e=new po(.7,0),Gi=new us(.7,0),on=new rr(.7),$e=new gs(.42,.55,1,7),k_=new Jr(.5,12,8),te=ds(16777215),Cu=[ye(8419178,.06,.91),ye(4933957,.35,.8),ye(10921893,.22,.83),ye(12562603,.34,.8),ye(7836857)],Pu=new bn({color:132616,transparent:!0,opacity:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),ss=new bn({color:16777215,transparent:!0,opacity:.28,depthWrite:!1,blending:Ja,side:ln}),U_=new bn({color:16777215,transparent:!0,opacity:.31,depthWrite:!1});function ot(s,t,e,n,i,r=0){const a=new Yt(t,e);return a.position.set(...n),a.scale.set(...i),a.rotation.z=r,a.castShadow=!0,s.add(a),a}function Lu(s){const t=new Ld;for(let e=0;e<s.length;e++){const[n,i]=s[e];e===0?t.moveTo(n,i):t.lineTo(n,i)}return t.closePath(),new Gc(t)}function qn(s,t,e=fi,n=0){return new mo(s,t,48,1,n,e).rotateX(-Math.PI/2)}function me(s,t,e){const n=new jn(s,t,e);return n.count=0,n.frustumCulled=!1,n.instanceMatrix.setUsage(Ws),n}function ol(s){const t=s.map(n=>(n.updateMatrix(),(n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone()).applyMatrix4(n.matrix))),e=Vd(t);for(const n of t)n.dispose();if(!e)throw new Error("Failed to assemble actor geometry");return e}function Iu(s,t){const e=new ue,n=s==="brute"||s==="boss",i=s==="grunt",r=n?1.22:.83,a=[ot(e,_e,te,[0,.93,0],[.85*r,.94,.57*r]),ot(e,n?Gi:_e,te,[0,1.54,.04],[i?.52:.47,.63,.52]),ot(e,$e,te,[-.27*r,.38,0],[.32*r,.73,.33],-.17),ot(e,$e,te,[.27*r,.37,.03],[.32*r,.73,.33],.2),ot(e,Gi,te,[-.53*r,1.09,0],[.45*r,.42,.47],.2),ot(e,Gi,te,[.53*r,1.09,0],[.45*r,.42,.47],-.2),ot(e,$e,te,[-.55*r,.8,.15],[.27*r,.58,.29],-.3),ot(e,$e,te,[.55*r,.82,.23],[.29*r,.59,.3],.36)];if(n&&(a.push(ot(e,on,te,[-.73*r,1.28,.02],[.25,.58,.44],.6)),a.push(ot(e,on,te,[.73*r,1.28,.02],[.25,.58,.44],-.6))),s==="shooter"&&a.push(ot(e,Se,te,[.42,.94,.5],[.17,.17,.64])),s==="wing"&&(a.splice(2,2),a.push(ot(e,on,te,[0,1.14,-.38],[.34,.4,.8]))),t==="upper"||t==="lower"){const c=a[0];c.scale.y*=.54,c.rotation.z=.42,c.position.y+=t==="upper"?.24:-.24,t==="upper"?a.splice(2,2):(a.splice(4),a.splice(1,1))}else if(t==="neck")a.splice(1,1);else if(t==="arm")a.splice(7,1),a.splice(5,1),s==="shooter"&&a.pop();else if(t==="leg")a.splice(3,1);else if(t==="head"){const c=a[1];c.scale.x*=.53,c.position.x-=.12}const o=[ot(e,_e,te,[0,1.5,.29],[.34,.42,.11]),ot(e,_e,te,[0,.77,-.13],[.81*r,.92,.33]),ot(e,_e,te,[-.25*r,.105,.13],[.25*r,.22,.51]),ot(e,_e,te,[.25*r,.105,.13],[.25*r,.22,.51])],l=[ot(e,Se,te,[0,1.61,.35],[i?.18:.24,.045,.04]),ot(e,on,te,[0,1.08,.383*r],[.11,.19,.06])];return[ol(a),ol(o),ol(l)]}function N_(){const s=new ue,t=new ue;s.add(t);const e=ye(3688510,.21,.72),n=ye(1515296,.25,.78),i=ye(7826256,.22,.6),r=ye(11975602,.78,.29),a=ye(9461322,.06,.76),o=ye(2303269,.06,.91),l=ds(9043942),c=ye(3425085,.04,.98);c.side=ln,ot(t,_e,n,[0,.96,0],[.53,.63,.45]),ot(t,_e,e,[0,1.19,.02],[.7,.61,.5]),ot(t,_e,n,[0,.8,.014],[.7,.24,.5]),ot(t,Se,i,[0,.9,.27],[.41,.058,.08],.18),ot(t,Se,l,[-.13,1.26,.32],[.073,.024,.024]),ot(t,k_,a,[0,1.62,.035],[.43,.49,.42]),ot(t,_e,o,[0,1.72,-.015],[.52,.39,.48]),ot(t,_e,o,[0,1.65,-.23],[.28,.28,.29]),ot(t,$e,o,[.04,1.48,-.27],[.14,.39,.15],.17),ot(t,Se,n,[0,1.59,.223],[.36,.11,.08]),ot(t,Se,l,[.006,1.616,.273],[.29,.033,.022],-.025);const h=ot(t,Lu([[-.41,.03],[-.29,-.81],[-.06,-.76],[.09,-.87],[.36,-.74],[.28,.05]]),c,[0,1.37,-.25],[1,1,1],.05);h.rotation.x=.3;const u=[ot(t,Gi,ye(5774120),[-.19,1.2,.28],[.09,.043,.013],.31),ot(t,Gi,ye(5774120),[.15,1.02,.23],[.11,.073,.012],-.2),ot(t,Gi,ye(5774120),[.222,1.27,.25],[.054,.066,.012],-.62)];for(const S of u)S.visible=!1;const d=[-1,1].map(S=>{const y=new ue;return y.position.set(S*.38,1.32,.015),ot(y,_e,e,[0,0,0],[.29,.3,.4]),ot(y,$e,n,[S*.05,-.15,.055],[.17,.38,.21],S*.28),ot(y,_e,e,[S*.085,-.34,.15],[.2,.28,.2],S*.28),ot(y,_e,n,[S*.09,-.48,.21],[.13,.18,.14]),t.add(y),y}),f=[-1,1].map(S=>{const y=new ue;return y.position.set(S*.185,.82,0),ot(y,$e,n,[0,-.16,0],[.23,.41,.23],S*.08),ot(y,_e,e,[.015,-.35,.05],[.25,.21,.26]),ot(y,$e,n,[.024,-.55,.03],[.19,.37,.25]),ot(y,_e,e,[.024,-.68,.105],[.2,.2,.37]),s.add(y),y}),p=new ue;p.position.set(.47,.84,.24),t.add(p);const x=new ue;x.rotation.set(Math.PI*.54,0,-.31),ot(x,Se,F_(),[0,.08,0],[.087,.32,.065]),ot(x,$e,i,[0,.25,0],[.23,.046,.14]);const g=Lu([[-.037,.28],[-.036,1.17],[-.012,1.36],[.046,1.29],[.055,.28]]),m=r.clone();m.side=ln,ot(x,g,m,[0,0,0],[1,1,1]),ot(x,Se,O_(),[.035,.73,.008],[.018,.9,.017]),p.add(x);const M=new Map;for(const S of["pistol","shotgun","machineGun","rocket","prism","frost"]){const y=new ue,{length:E,width:T}=Ya[S],A=new ue;y.add(A),ot(y,_e,n,[0,-.04,.05],[.13,.4,.19],.15),ot(y,Se,e,[0,.08,E*.28],[T*1.29,T*1.55,E*.65]);const P=ot(S==="pistol"?A:y,$e,r,[0,.088,E*.73],[T,E*.63,T]);P.rotation.x=Math.PI/2;const _=new ue;if(y.add(_),S==="prism"||S==="frost"){const b=ds(S==="prism"?13599743:6418431);for(let C=0;C<5;C++)ot(y,on,b,[0,.15,.13+E*C*.19],[.11,.12+C*.018,.14],.21);for(const C of[-1,1])ot(y,Se,r,[C*T,.12,E*.65],[.05,.14,E*.86])}else if(S==="pistol")ot(A,Se,n,[0,.15,E*.27],[.125,.12,E*.7]),ot(_,Se,r,[0,-.19,.025],[.086,.07,.12]);else if(S==="shotgun"){const b=ot(y,$e,n,[0,.009,E*.69],[T*.7,E*.58,T*.7]);b.rotation.x=Math.PI/2,ot(A,Se,i,[0,.016,E*.62],[T*1.65,.105,.24]),ot(y,_e,i,[0,.034,-.14],[.14,.14,.3]),ot(_,Se,r,[0,-.07,.19],[.09,.02,.13])}else if(S==="machineGun")ot(y,Se,r,[0,.195,.29],[.106,.032,.36]),ot(y,_e,n,[0,.07,-.14],[.16,.16,.36]),ot(_,Se,n,[0,-.12,.18],[.16,.26,.14],.13),ot(A,Se,r,[.105,.132,.24],[.06,.044,.11]);else{for(const C of[.13,.44,.82]){const N=ot(y,$e,n,[0,.085,C],[.29,.078,.29]);N.rotation.x=Math.PI/2}const b=ot(_,on,l,[0,.1,-.16],[.16,.16,.31]);b.rotation.x=Math.PI/2,ot(A,Se,i,[0,.27,.33],[.14,.06,.25])}ot(y,Se,l,[0,.177,E*.18],[.049,.04,.084]),y.visible=!1,p.add(y),M.set(S,{model:y,action:A,magazine:_})}return{hero:s,trunk:t,shoulders:d,legs:f,cloak:h,weapon:p,sword:x,guns:M,stains:u}}function F_(){return ye(2370602,.27,.6)}function O_(){return new bn({color:13756379})}function B_(){const s=new ue,t=ye(10263426,.02,.95),e=ye(12827027,.02,.92),n=ye(4671294,.03,.94),i=ds(13172707);ot(s,_e,t,[0,.26,0],[.41,.33,.68]),ot(s,_e,e,[0,.4,.3],[.31,.27,.34]),ot(s,on,n,[0,.36,.49],[.18,.15,.24]);for(const o of[-1,1]){ot(s,on,n,[o*.105,.57,.3],[.115,.24,.11],o*-.26),ot(s,Se,i,[o*.09,.43,.455],[.049,.028,.016]);for(const l of[-1,1])ot(s,$e,n,[o*.12,.13,l*.21],[.082,.25,.082],l*.14)}const r=ot(s,_e,e,[-.04,.29,-.48],[.2,.21,.5],.17),a=ot(s,qn(.52,.59),ss,[0,.11,0],[1,1,1]);return s.visible=!1,{pet:s,tail:r,aura:a}}class z_{effects={blood:1,density:D_?.63:1};root=new ue;hero=N_();companion=B_();heroShadow=new Yt(new Js(.65,24).rotateX(-Math.PI/2),Pu);reticle=new ue;aimTip=new Yt(qn(.1,.13),ds(10548445));guard=new Yt(qn(.9,1.06,2.61,-Math.PI/2-1.305),ss.clone());enemyBatches=al.map((t,e)=>{const[n,i,r]=Iu(t);return[me(n,Cu[e],es+rl),me(i,ye(2631205),es),me(r,te,es)]});damagedBodies=["grunt","shooter"].map((t,e)=>{const n=i=>{const[r,a,o]=Iu(t,i);return a.dispose(),o.dispose(),me(r,Cu[e],rl)};return{head:n("head"),arm:n("arm"),leg:n("leg"),upper:n("upper"),lower:n("lower"),neck:n("neck")}});wings=me(_e,ye(7576242),es*2);light=new Rr(16750899,0,6);tools=new ue;pick=new ue;axe=new ue;stabbing=0;shadows=me(new Js(1,16).rotateX(-Math.PI/2),Pu,es);telegraphs=me(qn(.92,1),te,es);tellLines=me(Se,te,es);shots=me(new Jr(1,7,4),te,Eu);bolts=me(new Jr(1,7,4),te,Eu);loot=me(on,te,500);sparks=me(Gi,te,zs);splatter=me(on,te,zs);debris=me(_e,ye(10189686),zs);stains=me(new Js(1,7).rotateX(-Math.PI/2),te,zs);rings=me(qn(.86,1),ss,zs);cases=me($e,ye(16777215,.58,.51),160);flares=me(on,ss,160);smoke=me(Gi,U_,160);slashes=me(qn(.79,1,Math.PI*.88,Math.PI*.05),ss,80);auras=me(qn(.965,1),ss,48);streams=me(Se,ss,240);impacts=me(on,te,170);objectives=me(qn(.87,1),te,50);objectiveTicks=me(qn(.98,1.035,fi/32),te,120);objectiveCores=me(on,te,50);batches=[this.wings,...this.enemyBatches.flat(),...this.damagedBodies.flatMap(t=>Object.values(t)),this.shadows,this.telegraphs,this.tellLines,this.shots,this.bolts,this.loot,this.sparks,this.splatter,this.debris,this.stains,this.rings,this.cases,this.flares,this.smoke,this.slashes,this.auras,this.streams,this.impacts,this.objectives,this.objectiveTicks,this.objectiveCores];fx=Array.from({length:zs},()=>({active:!1,type:"spark",x:0,y:0,z:0,dx:0,dy:0,dz:0,life:0,duration:1,scale:1,rotation:0,color:new lt,blood:!1}));marks=Array.from({length:170},()=>({enemy:0,generation:0,angle:0,height:0,scale:0,life:0,blood:!1}));fallen=Array.from({length:rl},()=>({kind:0,life:0,x:0,y:0,z:0,vx:0,vy:0,heading:0,size:1,blood:!1,missing:null,scarX:0,scarY:0,scars:0,pose:"fall"}));nextFallen=0;lineDirection=new L;nextMark=0;tickBudget=0;matrix=new Zt;modelPosition=new L;modelScale=new L;modelRotation=new ms;leanRotation=new ms;right=new L(1,0,0);up=new L(0,1,0);color=new lt;enemyTints=[new lt("#f5a888"),new lt("#ff7b99"),new lt("#ffb07a"),new lt("#fde38c"),new lt("#76eeff")];nextFx=0;seen;seenTick=-1;strike=0;recoil=0;reloadDuration=1;hitTilt=0;dash=0;yaw=0;gait=0;previousX=0;previousY=0;facingRight=!1;bloodSpots=0;lastWeapon="katana";constructor(t){this.root.add(this.hero.hero,this.companion.pet,this.heroShadow,this.reticle,this.guard,...this.batches),this.root.add(this.light),this.hero.trunk.add(this.tools),this.tools.add(this.axe,this.pick),this.tools.visible=!1;const e=ye(9787188),n=ye(12241095,.58,.4);for(const i of[this.axe,this.pick])ot(i,$e,e,[0,.41,0],[.095,1.28,.095]),ot(i,Se,n,[0,1,0],[.23,.23,.28]);ot(this.axe,_e,n,[0,.99,.25],[.16,.41,.38]),ot(this.axe,Se,ds(15005416),[0,.98,.44],[.08,.41,.046]);for(const i of[-1,1])ot(this.pick,on,n,[0,.9,i*.29],[.105,.14,.44]).rotation.x=i*.33;this.reticle.add(this.aimTip);for(let i=0;i<4;i++){const r=new Yt(qn(.15,.17,Math.PI*.14,i*Math.PI/2),ds(10548445));this.reticle.add(r)}this.guard.position.y=.09,this.guard.visible=!1,this.sparks.renderOrder=2,this.rings.renderOrder=1,this.flares.renderOrder=2,this.streams.renderOrder=2,this.telegraphs.renderOrder=2,this.stains.renderOrder=1,this.shots.renderOrder=3,this.bolts.renderOrder=3,this.heroShadow.position.y=.018,t.add(this.root)}clear(){this.seen=void 0,this.seenTick=-1,this.strike=0,this.stabbing=0,this.light.intensity=0,this.tools.visible=!1,this.recoil=0,this.hitTilt=0,this.dash=0,this.bloodSpots=0;for(const t of this.hero.stains)t.visible=!1;for(const t of this.batches)t.count=0;for(const t of this.fx)t.active=!1;for(const t of this.marks)t.life=0;for(const t of this.fallen)t.life=0;this.hero.hero.visible=!1,this.companion.pet.visible=!1,this.heroShadow.visible=!1,this.guard.visible=!1,this.reticle.visible=!1}dispose(){this.clear(),this.root.removeFromParent();for(const t of this.batches)t.dispose()}draw(t,e,n,i,r,a,o,l,c,h=0){t.count!==t.instanceMatrix.count&&(this.modelPosition.set(e,i,n),this.modelScale.set(r,a,o),this.modelRotation.setFromAxisAngle(this.up,l),h&&this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.right,h)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),t.setMatrixAt(t.count,this.matrix),c&&t.setColorAt(t.count,c),t.count++)}drawLine(t,e,n,i,r,a,o,l){if(this.streams.count===this.streams.instanceMatrix.count)return;this.lineDirection.set(i-t,a-n,r-e);const c=this.lineDirection.length();c<.003||(this.modelPosition.set((t+i)*.5,(n+a)*.5,(e+r)*.5),this.modelScale.set(o,c,o),this.modelRotation.setFromUnitVectors(this.up,this.lineDirection.multiplyScalar(1/c)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),this.streams.setMatrixAt(this.streams.count,this.matrix),this.streams.setColorAt(this.streams.count,l),this.streams.count++)}poolFx(t,e,n,i,r,a,o,l,c,h,u=!1,d=Math.random()*fi){const f=this.fx[this.nextFx];this.nextFx=(this.nextFx+1)%this.fx.length,f.active=!0,f.type=t,f.x=e,f.y=n,f.z=i,f.dx=r,f.dy=a,f.dz=o,f.scale=c,f.life=l,f.duration=l,f.color.copy(h),f.rotation=d,f.blood=u}burst(t,e,n,i,r=!1,a=fi,o=t.x,l=t.y,c=t.z){const h=Math.min(this.tickBudget,Math.max(1,Math.round(e*this.effects.density)));this.tickBudget-=h;const u=Math.atan2(t.dy,t.dx);for(let d=0;d<h;d++){const f=u+(Math.random()-.5)*a,p=i*(.27+Math.random()*.73);this.poolFx("spark",o,l,Math.max(c,.18),Math.cos(f)*p,Math.sin(f)*p,p*(.33+Math.random()*.78),r?.39+Math.random()*.62:.15+Math.random()*.24,r?.034+Math.random()*.11:.027+Math.random()*.073,n,r)}}fire(t,e){const n=Ya[e];this.recoil=Math.min(1,Math.max(this.recoil*.65,.76)+.1);const i=Math.atan2(t.dx,t.dy),r=n.handZ+n.length,a=t.x+t.dx*r+t.dy*n.handX,o=t.y+t.dy*r-t.dx*n.handX,l=n.handY+.1;this.light.position.set(a,l,o),this.light.color.copy(t.element==="physical"?Fe:ns[t.element]),this.light.intensity=n.muzzle*22,this.poolFx("flare",a,o,l,0,0,1,.064,n.muzzle*.75,ka,!1,i),this.burst(t,e==="shotgun"?7:3,Fe,4,!1,.62,a,o,l);for(let c=0;c<n.flash;c++){const h=i+(c-(n.flash-1)/2)*.26;this.poolFx("flare",a,o,l,0,0,e==="rocket"?2:1,.105,n.muzzle,t.element==="physical"&&c===0?Fe:ns[t.element],!1,h)}if(n.casing){const c=n.handX+.11;this.poolFx("case",t.x+t.dy*c,t.y-t.dx*c,l,t.dy*2.8-t.dx*1.4,-t.dx*2.8-t.dy*1.4,2.4,2,e==="shotgun"?.13:.083,n.casing)}(e!=="machineGun"||this.seenTick%3===0)&&this.poolFx("smoke",a,o,l,-t.dx*.24,-t.dy*.24,.75,.48,e==="rocket"?.47:e==="shotgun"?.28:.13,Sr),e==="rocket"&&this.poolFx("smoke",t.x-t.dx*.45,t.y-t.dy*.45,l,-t.dx*4.1,-t.dy*4.1,.85,.75,.53,Sr)}defeat(t,e,n,i){if(!t.enemyKind)return;const r=this.fallen[this.nextFallen];this.nextFallen=(this.nextFallen+1)%this.fallen.length;const a=((t.targetId??0)+e.tick)%3;r.pose=t.powerId==="meteor"&&t.zone==="core"?"crush":t.element==="electric"?"shock":n&&t.weapon==="katana"&&!t.powerId&&t.zone==="core"?"split":i||a===2?"spin":a===1?"kneel":"fall";const o=r.pose==="crush"?1.1:i?10.4:r.pose==="kneel"?1.1:t.weapon==="katana"?4.3:3.1,l=t.targetId===void 0?void 0:e.enemies[t.targetId];r.kind=al.indexOf(t.enemyKind),r.life=2.9,r.x=r.scarX=t.x,r.y=r.scarY=t.y,r.z=Math.max(0,t.z-.7),r.vx=t.dx*o,r.vy=t.dy*o,r.heading=Math.atan2(t.dx,t.dy),r.size=l?Math.max(.67,l.radius*(r.kind===3?1.78:1.91)):.7,r.blood=n;const c=Math.hypot(t.x-e.player.x,t.y-e.player.y);r.missing=n&&!t.powerId&&t.zone!=="core"&&(t.weapon==="shotgun"&&c<5||t.weapon==="katana"&&t.zone==="head")?t.zone:null,r.missing==="head"&&t.weapon==="katana"&&(r.missing="neck"),r.pose==="split"&&(r.missing="lower"),r.scars=0}impact(t,e){const n=t.type==="kill",i=t.enemyKind==="grunt"||t.enemyKind==="shooter",r=!t.powerId&&t.weapon!=="katana"&&t.weapon!=="enemy",a=t.powerId==="meteor"||!t.powerId&&(t.weapon==="rocket"||t.weapon==="shotgun");if(n&&this.defeat(t,e,i,a),!n){const c=t.targetId===void 0?void 0:e.enemies[t.targetId];if(c?.active&&c.generation===t.targetGeneration){const h=this.marks[this.nextMark];this.nextMark=(this.nextMark+1)%this.marks.length,h.enemy=c.id,h.generation=c.generation;const u=Math.atan2(e.player.x-c.x,e.player.y-c.y),d=Math.atan2(t.x-c.x,t.y-c.y);h.angle=d-u,h.height=Math.min(1.48,Math.max(.39,t.z-c.z)),h.scale=r?.07:.11,h.life=r?3.2:2,h.blood=i}}if(t.element==="electric"&&this.poolFx("lightning",t.x,t.y,.14,t.dx,t.dy,0,.24,.92,br),t.element!=="physical"?this.burst(t,n?7:4,ns[t.element],a?6:3.6,!1,2.5):i?this.burst(t,r?2:3,Fe,2.6,!1,1.6):(this.burst(t,n?8:5,is,5,!1,2.35),n||this.poolFx("smoke",t.x,t.y,t.z,0,0,.27,.29,.2,Sr)),t.exitX!==void 0&&t.exitY!==void 0&&t.exitZ!==void 0&&(i&&this.effects.blood>0?this.burst(t,9*this.effects.blood,Gs,6.5,!0,.9,t.exitX,t.exitY,t.exitZ):this.burst(t,3,is,3,!1,1.15,t.exitX,t.exitY,t.exitZ)),!i||this.effects.blood<=0)return;const o=(n?a?26:17:a?7:5)*this.effects.blood;if(this.burst(t,o,Gs,a?7.4:4.7,!0,t.powerId==="meteor"?fi:a?2.3:r?.89:1.65),n&&(t.zone==="head"||a||t.weapon==="katana")){const c=Math.ceil(this.effects.blood*(a?7:4));for(let h=0;h<c;h++){const u=Math.random()*4-2;this.poolFx("debris",t.x,t.y,t.z,t.dx*4+t.dy*u,t.dy*4-t.dx*u,Math.random()*4,3.8,.11+Math.random()*.17,h%2?Gs:Da,!0)}}if(!n)return;const l=Math.atan2(t.dx,t.dy);if(this.poolFx("stain",t.x,t.y,.031,0,0,0,12,.42,Gs,!0,l),a||!t.powerId&&t.weapon==="katana"){const c=t.zone==="head"?Tu:Da;this.poolFx("debris",t.x,t.y,t.z,t.dx*4.5,t.dy*4.5,3.2,5,.26,c,!0)}Math.hypot(t.x-e.player.x,t.y-e.player.y)<1.9&&(this.bloodSpots=Math.min(this.hero.stains.length,this.bloodSpots+1))}power(t){const e=Math.max(.8,t.power);switch(t.powerId){case"nova":case"rift":{const n=t.powerId==="nova"?Ua:br;this.poolFx("ring",t.x,t.y,.16,0,0,0,.58,e,n);for(let i=0;i<16;i++){const r=i/8*Math.PI;this.poolFx("debris",t.x+Math.cos(r)*e,t.y+Math.sin(r)*e,.25,-Math.cos(r)*4,-Math.sin(r)*4,3,.78,.22,n)}break}case"aura":this.poolFx("aura",t.x,t.y,.16,0,0,0,.68,e,Ru),this.burst(t,10,Ru,e);break;case"meteor":if(t.powerPhase==="cast"){this.poolFx("meteor",t.x,t.y,.15,0,0,0,.31,e,Bn),this.poolFx("aura",t.x,t.y,.09,0,0,0,.39,e,Bn);break}this.poolFx("ring",t.x,t.y,.23,0,0,0,.49,e,Bn),this.light.position.set(t.x,1.6,t.y),this.light.color.copy(Bn),this.light.intensity=64,this.poolFx("ring",t.x,t.y,.31,0,0,0,.63,e*1.52,Fe),this.poolFx("aura",t.x,t.y,.11,0,0,0,1.46,e*.57,On),this.poolFx("flare",t.x,t.y,.46,0,0,0,.24,e*.54,Fe);for(let n=0;n<18;n++){const i=n*fi/18,r=Math.sin(i),a=Math.cos(i),o=e*(.37+Math.random()*.18);this.poolFx("debris",t.x+r*o,t.y+a*o,.1,0,0,0,6,.22+Math.random()*.2,is),this.poolFx("debris",t.x,t.y,.36,r*3.3,a*3.3,2+Math.random()*5,1.85,.13+Math.random()*.18,n%3?is:Bn),this.poolFx("stain",t.x+r*o*.69,t.y+a*o*.69,.059,0,0,0,4,.28,n%2?On:Bn,!1,i)}this.poolFx("debris",t.x,t.y,.35,.8,.52,4.2,1.4,e*.16,is),this.poolFx("smoke",t.x,t.y,.52,0,0,1.1,.82,e*.5,Sr),this.burst(t,25,Bn,7.6);break;case"waterfall":this.poolFx("waterfall",t.x,t.y,.21,t.dx,t.dy,0,.56,e,Ua),this.poolFx("ring",t.x,t.y,.18,0,0,0,.56,e,Ua),this.burst(t,16,Ua,5.7,!1,1.9);break;case"shock":case"lightning":this.poolFx("lightning",t.x,t.y,.12,t.dx,t.dy,0,.27,e,br),this.poolFx("ring",t.x,t.y,.11,0,0,0,.35,e,br),this.burst(t,10,br,5.8);break}}consume(t){if(!(this.seen===t&&this.seenTick===t.tick)){this.seen=t,this.seenTick=t.tick,this.tickBudget=Math.round(69*this.effects.density);for(const e of t.events)switch(e.type){case"rupture":this.poolFx("ring",e.x,e.y,.35,0,0,0,.4,e.power,On),this.poolFx("flare",e.x,e.y,.47,0,0,.1,.24,1.22,Bn),this.burst(e,27,On,6.2);break;case"charge":this.poolFx("flare",e.x,e.y,1,0,0,0,.27,.87,Fe);for(let n=0;n<16;n++){const i=n*fi/16;this.poolFx("spark",e.x+Math.cos(i)*1.8,e.y+Math.sin(i)*1.8,.12,-Math.cos(i)*8,-Math.sin(i)*8,6,.24,.16,Fe)}break;case"surge":this.light.position.set(e.x,2,e.y),this.light.color.copy(Fe),this.light.intensity=74,this.poolFx("ring",e.x,e.y,.32,0,0,0,.64,e.power,Fe),this.poolFx("ring",e.x,e.y,.24,0,0,0,.45,e.power,ka),this.poolFx("aura",e.x,e.y,.12,0,0,0,.54,e.power*.88,Bn),this.burst(e,55,Fe,9);break;case"attack":{if(e.message==="stab"&&(this.stabbing=.31),e.weapon==="enemy")break;if(this.strike=1,this.facingRight=!this.facingRight,e.weapon!=="katana")this.fire(e,e.weapon);else{const n=Math.atan2(e.dx,e.dy);this.poolFx("slash",e.x,e.y,.62,0,0,this.facingRight?1:-1,.24,e.power>1?2.8:2.03,e.element==="physical"?ka:ns[e.element],!1,n)}break}case"hit":case"kill":this.impact(e,t);break;case"power":this.power(e);break;case"reload":this.reloadDuration=e.power;break;case"parry":case"special":case"explosion":case"objective":{if(e.type==="special"&&e.weapon!=="enemy")if(e.weapon==="katana"){this.strike=1;for(let i=0;i<e.power;i++)this.poolFx("slash",e.x,e.y,.5+.28*i,0,0,i%2?-1:1,.3+i*.06,3.6,Fe,!1,Math.atan2(e.dx,e.dy))}else this.fire(e,e.weapon);const n=e.type==="explosion"?On:e.type==="parry"?Mr:Fe;this.burst(e,e.type==="explosion"?23:12,n,7),this.poolFx("ring",e.x,e.y,.11,0,0,0,.42,e.type==="explosion"?4.6:2.8,n);break}case"dash":{this.dash=1,this.burst(e,11,Mr,2.2);break}case"hurt":this.hitTilt=1,this.burst(e,9,On,4);break}}}idle(t,e,n){this.hero.hero.visible=!0,this.companion.pet.visible=!1,this.heroShadow.visible=!0,this.reticle.visible=!1,this.guard.visible=!1,this.hero.hero.position.set(t,0,e),this.hero.hero.rotation.y=Math.PI*.15,this.heroShadow.position.set(t,.018,e),this.hero.trunk.rotation.set(.02,0,.04+Math.sin(n*1.8)*.025),this.hero.cloak.rotation.x=.27+Math.sin(n*2.6)*.09,this.hero.weapon.position.set(.47,.84,.24),this.hero.weapon.rotation.set(Math.PI*.12,-.07,.19),this.hero.shoulders[1].rotation.set(-.2,0,.17),this.setWeapon("katana")}explore(t,e,n,i,r,a){this.idle(t,e,n);const o=Math.min(1,Math.hypot(i,r));o>.02&&(this.yaw=Math.atan2(i,r)),this.hero.hero.rotation.y=this.yaw,this.hero.legs[0].rotation.x=Math.sin(n*11)*.54*o,this.hero.legs[1].rotation.x=-this.hero.legs[0].rotation.x,this.hero.trunk.position.y=Math.abs(Math.sin(n*11))*.06*o,this.hero.cloak.rotation.x+=o*.48,this.hero.cloak.rotation.z=Math.sin(n*7)*(.05+o*.08),this.hero.shoulders[0].rotation.x=-this.hero.legs[0].rotation.x,this.hero.weapon.visible=a,this.tools.visible=!1}work(t,e,n){this.hero.hero.rotation.y=e,this.hero.weapon.visible=!1,this.tools.visible=!0,this.axe.visible=t==="axe",this.pick.visible=!this.axe.visible;const i=n%1,r=Math.pow(i,2.7);this.tools.position.set(.32,1.07,.51),this.tools.rotation.set(-.42+2.18*r,.04,t==="axe"?-.69:.12),this.tools.scale.setScalar(t==="hammer"?.76:1),this.hero.trunk.rotation.x=.06+r*.28,this.hero.shoulders[1].rotation.x=-2.38+r*1.3,this.hero.shoulders[0].rotation.x=-2.15+r*1.2}setWeapon(t){if(t!==this.lastWeapon){this.lastWeapon=t,this.hero.sword.visible=t==="katana";for(const[e,n]of this.hero.guns)n.model.visible=e===t}}animateHero(t,e){const n=t.player,i=Math.min(1,Math.hypot(n.x-this.previousX,n.y-this.previousY)/(Math.max(.012,e)*4));this.previousX=n.x,this.previousY=n.y;const r=n.weapon,a=r==="katana",o=a?void 0:Ya[r];this.strike=Math.max(0,this.strike-e*(a?3.8:9)),this.recoil*=Math.exp(-e*(o?.settle??9)),this.hitTilt*=Math.exp(-e*10),this.dash=Math.max(0,this.dash-e*5),this.gait+=e*(2+11*i);const l=Math.atan2(n.aimX,n.aimY),c=Math.atan2(Math.sin(l-this.yaw),Math.cos(l-this.yaw));this.yaw+=c*Math.min(1,e*25),this.hero.hero.visible=!0,this.heroShadow.visible=!0,this.hero.hero.position.set(n.x,n.z,n.y),this.hero.hero.rotation.y=this.yaw,this.heroShadow.position.set(n.x,.018,n.y),this.hero.trunk.position.y=Math.sin(this.gait*2)*i*.041,this.hero.trunk.rotation.set(.07+i*.1+this.dash*.22-this.recoil*.1,(a?this.strike*(this.facingRight?.33:-.33):-.09)+this.hitTilt*.12,Math.sin(this.gait)*.04+this.hitTilt*.16),this.hero.cloak.rotation.x=.29+Math.sin(this.gait)*.1+i*.46+this.dash*.3,this.hero.legs[0].rotation.x=Math.sin(this.gait)*.47*i-this.dash*.32,this.hero.legs[1].rotation.x=-Math.sin(this.gait)*.47*i+this.dash*.38;const u=n.reloadTimer>0?Math.max(0,Math.min(1,1-n.reloadTimer/Math.max(.001,this.reloadDuration))):0,d=Math.sin(u*Math.PI);if(this.hero.shoulders[0].rotation.set(n.blocking?-1.32:o?-.58-d*.94:Math.sin(this.gait)*.34*i,0,o?-.34:-.12),this.hero.shoulders[1].rotation.set(a?-.38-this.strike*1.15:-.87+this.recoil*.15+d*.34,0,a?.31+this.strike*(this.facingRight?1.17:-.55):-.24),this.setWeapon(r),r==="katana"){const p=this.strike*(this.facingRight?1.3:-1.3);this.hero.weapon.position.set(.46-this.strike*.24,.92+this.strike*.23,.34+this.strike*.19),this.hero.weapon.rotation.set(.24-this.strike*.31,p,.21+p*.27)}else{const p=this.hero.guns.get(r),x=Ya[r];this.hero.weapon.position.set(x.handX,x.handY-d*.12,x.handZ-this.recoil*x.recoil*.4),this.hero.weapon.rotation.set(-x.recoil*this.recoil-d*.25,-d*.38,d*.64);const g=r==="shotgun"?Math.sin(Math.PI*Math.min(1,this.recoil*1.14))*.23:this.recoil*(r==="pistol"?.09:.035);p.action.position.z=-g,p.magazine.position.y=-d*(r==="machineGun"?.39:.22),p.magazine.position.z=-d*(r==="rocket"?.35:.09),p.magazine.rotation.z=d*.25}this.aimTip.visible=!a,this.reticle.visible=!0;const f=n.weapon==="katana"?1.48:2.4;this.reticle.position.set(n.x+n.aimX*f,.085,n.y+n.aimY*f),this.reticle.rotation.y=this.yaw,this.guard.visible=n.blocking,this.guard.rotation.y=this.yaw,this.guard.position.set(n.x,.093,n.y);for(let p=0;p<this.hero.stains.length;p++)this.hero.stains[p].visible=this.effects.blood>0&&p<this.bloodSpots}sync(t,e){this.consume(t),this.hero.weapon.visible=!0,this.tools.visible=!1,this.light.intensity*=Math.exp(-e*12),this.stabbing=Math.max(0,this.stabbing-e),this.animateHero(t,e),this.stabbing>0&&(this.hero.weapon.rotation.set(Math.PI*.5,0,0),this.hero.weapon.position.set(.24,1.25,1.1*Math.sin(this.stabbing*10)));for(const i of this.batches)i.count=0;for(const i of t.enemies){if(!i.active)continue;const r=al.indexOf(i.kind),a=this.enemyBatches[Math.max(0,r)],o=Math.max(.67,i.radius*(r===3?1.78:1.91)),l=Math.sin(t.elapsed*11+i.id*2.399),c=i.z+Math.abs(l)*.037+(i.statusElement==="electric"&&i.statusTime>0?.09*Math.sin(t.elapsed*59):0),h=Math.atan2(t.player.x-i.x,t.player.y-i.y);if(r===4)for(const d of[-1,1]){const f=d*(.83+.14*l);this.draw(this.wings,i.x+Math.cos(h)*f,i.y-Math.sin(h)*f,c+.98+l*.51,1.52,.092,.52,h+d*.37,Mr,l)}this.color.copy(r>1?Tu:Da),i.statusTime>0&&this.color.lerp(ns[i.statusElement],.31),i.flash>0&&this.color.lerp(ka,.64);const u=i.flash>0?.055:0;if(this.draw(a[0],i.x,i.y,c,o*(1+u),o*(1+l*.025-u),o,h,this.color),this.draw(a[1],i.x,i.y,c,o,o,o,h),this.draw(a[2],i.x,i.y,c,o,o,o,h,this.enemyTints[Math.max(0,r)]),this.draw(this.shadows,i.x,i.y,.016,o*.64,1,o*.57,h),i.telegraph>0){const d=Math.max(.8,i.radius*1.6)*(1+.08*Math.sin(t.elapsed*25));this.draw(this.telegraphs,i.x,i.y,.055,d,1,d,0,On);const f=r===1?3.2:r===3?5.2:1.5,p=d+f*.5;this.color.copy(On).multiplyScalar(.47+.44*Math.min(1,i.telegraph*3)),this.draw(this.tellLines,i.x+Math.sin(h)*p,i.y+Math.cos(h)*p,.058,.036,.012,f,h,this.color)}}for(const i of t.projectiles){if(!i.active)continue;const r=Math.atan2(i.vx,i.vy),a=i.friendly?ns[i.element]??Fe:ns.enemy,o=i.friendly?Math.max(.052,i.radius):Math.max(.105,i.radius*1.2),l=i.friendly?i.weapon==="rocket"?.48:i.weapon==="pistol"?.22:i.weapon==="machineGun"?.3:.13:o*1.52;if(this.draw(this.shots,i.x,i.y,i.z+.115,o,o*.8,l,r,a),this.color.copy(a).multiplyScalar(.57),i.friendly&&(i.weapon!=="shotgun"||i.id%3===0)){const c=Math.hypot(i.vx,i.vy)||1,h=i.weapon==="prism"?1.4:i.weapon==="rocket"?.78:i.weapon==="machineGun"?.54:.38;this.drawLine(i.x,i.y,i.z+.11,i.x-i.vx/c*h*1.4,i.y-i.vy/c*h*1.4,i.z+.11,i.weapon==="prism"?.088:.026,i.weapon==="rocket"?Bn:a),i.weapon==="rocket"&&t.tick%2===0&&e>0&&this.poolFx("smoke",i.x,i.y,i.z,0,0,.55,.42,.23,Sr);const u=i.x-i.vx/c*h,d=i.y-i.vy/c*h;this.draw(this.bolts,u,d,i.z+.115,o*.45,o*.45,l*1.7,r,this.color)}}for(const i of t.pickups){if(!i.active)continue;const r=i.kind==="xp"?Mr:i.kind==="health"?On:Fe,a=i.kind==="xp"?.16:.25,o=.25+Math.sin(t.elapsed*4+i.id)*.065;this.draw(this.loot,i.x,i.y,o,a,a*1.4,a,i.id+t.elapsed,r)}if(t.rift){const{x:i,y:r,ticks:a,radius:o}=t.rift,l=o*(1-a/52);this.draw(this.telegraphs,i,r,.095,o,1,o,0,On),this.draw(this.rings,i,r,.105,l,1,l,0,On);for(let c=0;c<10;c++){const h=c*fi/10+t.elapsed*.9;this.draw(this.sparks,i+o*Math.sin(h),r+o*Math.cos(h),.2,.085,.25,.085,h,Bn)}}for(const i of t.objectives){if(i.kind==="ore"&&!i.complete){this.draw(this.debris,i.x,i.y,.49,.95,.98,.85,.77,is);for(let l=0;l<5;l++)this.draw(this.impacts,i.x+Math.sin(l*1.25)*.37,i.y+Math.cos(l*1.25)*.37,.78,.13,.31,.16,l,Fe)}const r=i.complete?Mr:Fe,a=i.kind==="rune"?1.75:i.kind==="ore"?.93:1.4;this.color.copy(r).multiplyScalar(i.complete?.72:.36),this.draw(this.objectives,i.x,i.y,.06,a,1,a,t.elapsed*.2,this.color),this.draw(this.objectiveCores,i.x,i.y,.57+Math.sin(t.elapsed*2.5)*.15,.24,.68,.24,t.elapsed,r);const o=i.complete?24:Math.ceil(Math.min(1,i.progress/i.target)*24);for(let l=0;l<o;l++)this.draw(this.objectiveTicks,i.x,i.y,.067,a,1,a,-l*fi/24,r)}const n=t.pet;this.companion.pet.visible=!!n,n&&(this.companion.pet.position.set(n.x,n.z+Math.abs(Math.sin(t.elapsed*16))*.035,n.y),this.companion.pet.rotation.y=Math.atan2(t.player.x-n.x,t.player.y-n.y),this.companion.tail.rotation.y=Math.sin(t.elapsed*8)*.43,this.companion.aura.visible=n.flash>0),this.stepFallen(e),this.stepMarks(t,e),this.stepFx(e);for(const i of this.batches)i.count!==0&&(i.instanceMatrix.clearUpdateRanges(),i.instanceMatrix.addUpdateRange(0,i.count*16),i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.clearUpdateRanges(),i.instanceColor.addUpdateRange(0,i.count*3),i.instanceColor.needsUpdate=!0))}stepFallen(t){const e=Math.exp(-t*3.1);for(const n of this.fallen){if(n.life<=0)continue;n.life-=t,n.x+=n.vx*t,n.y+=n.vy*t,n.vx*=e,n.vy*=e,n.z=Math.max(0,n.z-2.4*t);const i=2.9-n.life,r=n.pose==="kneel"?.44:n.pose==="shock"?.29:0;n.pose==="spin"&&(n.heading+=t*16*Math.exp(-i*3)),n.pose==="shock"&&i<.48&&(n.heading+=Math.sin(i*107)*.16);const a=Math.max(0,Math.min(1,(i-r)*4.6)),o=Math.PI*.48*(1-(1-a)**2),l=n.size*Math.max(.01,Math.min(1,n.life*2.6)),c=this.color.copy(n.kind>1?is:Da).multiplyScalar(.62),h=n.missing&&this.effects.blood>0?this.damagedBodies[n.kind]?.[n.missing]:null;if(this.draw(h??this.enemyBatches[n.kind][0],n.x,n.y,n.z+a*.25*l,l,l*(n.pose==="crush"?.19:n.pose==="kneel"&&i<.44?.64:1),l*(n.pose==="crush"?.42:1),n.heading,c,o),n.pose==="split"&&this.effects.blood>0){const u=this.damagedBodies[n.kind]?.upper,d=Math.min(i*3,1.14);u&&this.draw(u,n.x+Math.cos(n.heading)*d,n.y-Math.sin(n.heading)*d,n.z+.16+Math.max(0,i*(3.3-i*6)),l,l,l,n.heading-d*.85,c,-o)}!n.blood||this.effects.blood<=0||n.scars>=13||Math.hypot(n.x-n.scarX,n.y-n.scarY)<.21||(n.scarX=n.x,n.scarY=n.y,n.scars++,this.poolFx("stain",n.x,n.y,.032,0,0,0,8.5,(.38-n.scars*.016)*this.effects.blood,Gs,!0,n.heading))}}stepMarks(t,e){for(const n of this.marks){if(n.life<=0)continue;n.life-=e;const i=t.enemies[n.enemy];if(!i?.active||i.generation!==n.generation){n.life=0;continue}if(n.blood&&this.effects.blood<=0)continue;const a=Math.atan2(t.player.x-i.x,t.player.y-i.y)+n.angle,o=i.radius*(Math.abs(Math.sin(n.angle))>.72?.8:.58),l=i.x+Math.sin(a)*o,c=i.y+Math.cos(a)*o,h=n.scale*Math.min(1,n.life*2);this.draw(this.impacts,l,c,i.z+n.height,h,h*1.12,h*.45,a,n.blood?Gs:I_)}}stepFx(t){for(const e of this.fx){if(!e.active)continue;if(e.life-=t,e.life<=0){e.active=!1;continue}const n=e.life/e.duration;if(!(e.blood&&this.effects.blood<=0))switch(e.type){case"debris":{(e.z>.11||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.11,e.z+e.dz*t),e.dz-=9*t,e.rotation+=t*13);const i=e.scale*Math.min(1,n*6);this.draw(this.debris,e.x,e.y,e.z,i,i*.78,i*1.18,e.rotation,e.color);break}case"spark":{if(e.x+=e.dx*t,e.y+=e.dy*t,e.z+=e.dz*t,e.dz-=9*t,e.z<=.035&&e.dz<0){e.blood?(e.type="stain",e.duration=7+Math.random()*5,e.life=e.duration,e.z=.027):e.active=!1;break}const i=e.scale*(.3+n*.7),r=e.blood?Math.atan2(e.dx,e.dy):e.rotation;this.draw(e.blood?this.splatter:this.sparks,e.x,e.y,e.z,i,i*.78,i*(e.blood?2.2:1.5),r,e.color);break}case"stain":{const i=e.scale*Math.min(1,n*3);this.color.copy(e.color).multiplyScalar(.34+n*.32),this.draw(this.stains,e.x,e.y,e.z,i*.77,1,i*1.48,e.rotation,this.color);break}case"ring":{const i=e.scale*(1-n*.76);this.color.copy(e.color).multiplyScalar(n),this.draw(this.rings,e.x,e.y,e.z,i,1,i,e.rotation,this.color);break}case"case":{(e.z>.045||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.045,e.z+e.dz*t),e.dz-=12*t,e.rotation+=t*13,e.z<=.045&&e.dz<-1.12&&(e.dz*=-.29,e.dx*=.51,e.dy*=.51));const i=e.scale*Math.min(1,n*4);this.draw(this.cases,e.x,e.y,e.z,i*.55,i*.76,i*1.27,e.rotation,e.color);break}case"flare":{const i=e.scale*Math.min(1,n*1.8);this.color.copy(e.color).multiplyScalar(n*2.4),this.draw(this.flares,e.x,e.y,e.z,i,i*.74,i*(1.45+e.dz),e.rotation,this.color);break}case"smoke":{e.x+=e.dx*t,e.y+=e.dy*t,e.z+=e.dz*t;const i=e.scale*(1.32-n*.58)*Math.min(1,n*2.5);this.color.copy(e.color).multiplyScalar(.49+n*.17),this.draw(this.smoke,e.x,e.y,e.z,i,i*.82,i,e.rotation+n,this.color);break}case"slash":{const i=e.rotation+(.32-n)*e.dz*1.7,r=e.scale*(1.12-.44*n);this.color.copy(e.color).multiplyScalar(n*1.9),this.draw(this.slashes,e.x,e.y,e.z,r,1,r,i,this.color);break}case"aura":{const i=e.scale*(1-.14*n),r=e.scale*(.43+.52*(1-n));this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.auras,e.x,e.y,e.z,i,1,i,0,this.color),this.draw(this.auras,e.x,e.y,e.z,r,1,r,0,this.color);break}case"meteor":{const i=e.scale*.2,r=.5+6.8*n,a=n*3;this.draw(this.debris,e.x+a,e.y-a,r,i,i,i,e.rotation+n*3,e.color),this.color.copy(e.color).multiplyScalar(1.72),this.drawLine(e.x+a,e.y-a,r,e.x+a+1.15,e.y-a-1.15,r+3.3,i*.58,this.color);break}case"waterfall":{const i=Math.atan2(e.dx,e.dy),r=1-n;this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.slashes,e.x,e.y,.32,e.scale,1,e.scale,i,this.color);const a=this.effects.density<.8?4:7;for(let o=0;o<a;o++){const l=(o/(a-1)-.5)*e.scale*1.42,c=e.x+Math.cos(i)*l+e.dx*r*1.1,h=e.y-Math.sin(i)*l+e.dy*r*1.1,u=(.45+Math.sin((o+1)*1.4)*.16)*e.scale*n;this.drawLine(c-e.dx*.4,h-e.dy*.4,u+.12,c,h,e.z,.085+n*.11,this.color)}break}case"lightning":{this.color.copy(e.color).multiplyScalar(Math.min(2.4,n*2.8));const i=Math.min(7.5,e.scale*2.1),r=5;let a=e.x,o=e.y,l=e.z;for(let c=1;c<=r;c++){const h=c===r?0:.61,u=e.x+Math.cos(e.rotation+c*6.25+n)*h,d=e.y+Math.sin(e.rotation+c*3.33+n)*h,f=e.z+i*c/r;this.drawLine(a,o,l,u,d,f,.035+n*.09,this.color),a=u,o=d,l=f}break}}}}}const Ce={prism:{damage:42,cadence:.44,magazine:8,reserve:80,reload:.86,velocity:47,pellets:1,spread:0},frost:{damage:17,cadence:.38,magazine:9,reserve:90,reload:.94,velocity:24,pellets:3,spread:.18},katana:{damage:31,cadence:.3,magazine:0,reserve:0,reload:0,velocity:0,pellets:0,spread:0},pistol:{damage:27,cadence:.2,magazine:12,reserve:108,reload:.72,velocity:36,pellets:1,spread:.025},shotgun:{damage:11,cadence:.52,magazine:5,reserve:48,reload:1.15,velocity:31,pellets:7,spread:.24},machineGun:{damage:13,cadence:.075,magazine:36,reserve:252,reload:1.24,velocity:40,pellets:1,spread:.13},rocket:{damage:105,cadence:.76,magazine:2,reserve:18,reload:1.3,velocity:19,pellets:1,spread:.015}},ll=["aura","meteor","waterfall","lightning","rift","nova"],Xc={katana:["Månskära","Himmelslyft","Fallande stjärna"],pistol:["Träffpunkt","Dubbelblick","Dödens öga"],shotgun:["Stormkägla","Jordskred","Splitterstorm"],machineGun:["Korseld","Eldregn","Glödspiral"],rocket:["Tvillingkomet","Eldvägg","Domedag"],prism:["Ljusspjut","Prisma","Solhjul"],frost:["Isfläkt","Polarnatt","Snöstorm"]},G_=[{id:"pistol",title:"Väktarpistol",description:"Snabba enkelskott. Specialen låser siktet på huvudhöjd.",rarity:"Common",kind:"manual"},{id:"shotgun",title:"Hagelgevär",description:"En bred salva på nära håll. Specialen slår undan en hel front.",rarity:"Uncommon",kind:"manual"},{id:"machineGun",title:"Kulspruta",description:"Snabb eldgivning. Ladda specialen för en spiral av eld.",rarity:"Rare",kind:"manual"},{id:"rocket",title:"Raketkastare",description:"Sprängskada i en cirkel. Specialen delar kometen.",rarity:"Epic",kind:"manual"},{id:"prism",title:"Prismalans",description:"En ljusstråle som bryter igenom fyra fiender och ger elskada.",rarity:"Epic",kind:"manual"},{id:"frost",title:"Rimfrost",description:"Tre isfragment i en solfjäder. Frusna fiender kan splittras.",rarity:"Rare",kind:"manual"}],V_=[{id:"rift",title:"Gravitationsbrunn",description:"Drar samman fiender kring en punkt. Kombinera med meteor.",rarity:"Epic",kind:"power"},{id:"nova",title:"Polstjärna",description:"En isring fryser fiender omkring dig. Blixtar förstärks av is.",rarity:"Epic",kind:"power"},{id:"vamp",title:"Livstråd",description:"Var sjätte besegrad fiende läker dig. +3 liv per rang.",rarity:"Rare",kind:"stat"},{id:"focus",title:"Nervimpuls",description:"Fyll specialmätaren 20 % snabbare per rang.",rarity:"Rare",kind:"stat"},{id:"thorns",title:"Spegelsköld",description:"Tajmade blockeringar sänder ut en skadevåg.",rarity:"Epic",kind:"stat"}],cl=[{id:"aura",title:"Runvakt",description:"Pulser nära dig skadar fiender. Större radie och skada per nivå. Nivå 3 får elektriska pulser.",rarity:"Uncommon",kind:"power"},{id:"meteor",title:"Meteorregn",description:"En meteor faller vid en fiende, spränger ytan och antänder fiender i närheten.",rarity:"Epic",kind:"power"},{id:"waterfall",title:"Vattenfall",description:"En våg går mot närmaste hot, skjuter bort fiender och kyler dem.",rarity:"Rare",kind:"power"},{id:"lightning",title:"Kedjeblixt",description:"Blixtar hoppar mellan fiender. Fler mål och starkare urladdning per nivå.",rarity:"Rare",kind:"power"},{id:"shock",title:"Shock",description:"Elektriska träffar slår en båge till närliggande fiender. Var tredje manuell träff kan också utlösa den.",rarity:"Epic",kind:"weapon"},{id:"electric-shot",title:"Elprojektil",description:"Fysiska skott blir elektriska. Uppgraderingar höjer elskadan, och nivå 3 låter skott penetera.",rarity:"Rare",kind:"weapon"},{id:"edge",title:"Skärpa",description:"+18 % vapenskada. Nivå 3 ger genomborrande eld och längre katanasvep.",rarity:"Uncommon",kind:"weapon"},{id:"tempo",title:"Stridstempo",description:"+13 % attackhastighet. Nivå 3 ger snabbare omladdning.",rarity:"Uncommon",kind:"stat"},{id:"stride",title:"Fassteg",description:"+9 % rörelsefart och kortare dashcooldown.",rarity:"Common",kind:"stat"},{id:"vital",title:"Livskärna",description:"+18 maxhälsa och återställ 24 hälsa.",rarity:"Common",kind:"stat"},{id:"field",title:"Resonansfält",description:"Plocka upp fynd längre bort. Nivå 3 laddar eld med elektricitet.",rarity:"Uncommon",kind:"stat"},{id:"stock",title:"Fältförråd",description:"Fyll på ammunition och öka specialens skadebonus.",rarity:"Rare",kind:"weapon"}],Na={wing:{radius:.41,health:36,move:3.3,damage:8,xp:13},grunt:{radius:.45,health:44,move:2.15,damage:13,xp:8},shooter:{radius:.45,health:39,move:1.45,damage:11,xp:11},brute:{radius:.72,health:135,move:1.34,damage:25,xp:17},boss:{radius:1.28,health:860,move:1.75,damage:28,xp:140}},Xt=1/60,Fa=2*Math.PI,H_=new Set([1,2,4,5,7,10]);function Vs(s,t,e){return Math.max(t,Math.min(e,s))}function Oe(s,t){return Number.isFinite(s)?s:t}function Du(s,t,e,n,i,r,a){const o=s-i,l=t-r,c=o*o+l*l-a*a;if(c<=0)return 0;const h=e*e+n*n,u=o*e+l*n;if(h===0||u>0)return 1/0;const d=u*u-h*c;if(d<0)return 1/0;const f=(-u-Math.sqrt(d))/h;return f<=1?f:1/0}function W_(s){return{id:s,generation:0,active:!1,x:0,y:0,z:0,radius:0,health:0,maxHealth:0,kind:"grunt",flash:0,telegraph:0,attackTimer:0,liftSpeed:0,knockX:0,knockY:0,statusTime:0,statusElement:"physical"}}function X_(s){return{id:s,active:!1,x:0,y:0,z:0,vx:0,vy:0,radius:0,friendly:!1,weapon:"enemy",element:"physical",damage:0,life:0,hitsRemaining:0,previousTarget:-1}}function Y_(s){return{id:s,active:!1,x:0,y:0,kind:"xp",value:0}}class q_{player;pet;enemies=Array.from({length:256},(t,e)=>W_(e));projectiles=Array.from({length:2048},(t,e)=>X_(e));pickups=Array.from({length:256},(t,e)=>Y_(e));events=[];objectives;securedLoot={scrap:0,ore:0,essence:0};cardLevels={};loadout;expedition;discoveries;bonuses;skills;favorite;rift=null;nextRift=1800;surgeTicks=0;stabTick=0;stabX=0;stabY=0;kills=0;wingKills=0;charge=0;get specialTier(){return Math.min(3,Math.floor(this.charge/4))}get readiness(){const t=Ce[this.currentWeapon];return Vs(1-(this.player.reloadTimer>0?this.player.reloadTimer/t.reload:this.attackTimer/t.cadence),0,1)}powerLevels;stage;endless;duration;arenaRadius=28;status="active";endReason=null;phase=1;tick=0;score=0;combo=0;multiplier=1;level=1;xp=0;xpRequired=24;cardChoices=[];randomState;bladeElement;ammo;trainingOpening;traceScenery;activePowerLevels;nextPowerTick={aura:46,meteor:12,waterfall:30,lightning:19,rift:33,nova:25};arcTargets=new Set;meteorImpact=null;shockSource=null;nextShockTick=0;shockCharge=0;baseElement;baseMoveSpeed;baseDamage;baseAttackSpeed;baseDashMultiplier;magazines;reserves;eventPool=[];enemyFree=this.enemies.map(t=>t.id).reverse();projectileFree=this.projectiles.map(t=>t.id).reverse();pickupFree=this.pickups.map(t=>t.id).reverse();activeEnemies=[];activeProjectiles=[];activePickups=[];spawnTimer=0;nextTrainingWindup=0;trainingRecoveryDropped=!1;attackTimer=0;chainTimer=0;lastSource="";parryTimer=0;counterTimer=0;dashTimer=0;dashVX=0;dashVY=0;moveVX=0;moveVY=0;petTimer=0;bossSpawned=!1;bossExposed=0;heldDash=!1;heldSpecial=!1;heldBlock=!1;heldReload=!1;heldSwap=!1;katanaChain=0;lastObjectiveTick=-1;runeDamage=0;runeMove=0;constructor(t={}){this.randomState=(t.seed??732123)>>>0||732123,this.stage=Vs(Math.floor(Oe(t.stage??1,1)),1,3),this.endless=t.endless??!1,this.duration=Math.max(3,Oe(t.duration??900,900)),this.expedition=t.expedition===!0,this.discoveries=t.discoveries??[],this.favorite=t.favorite,this.bonuses=t.bonuses??{},this.skills=t.skills??[],this.trainingOpening=t.trainingOpening===!0&&!this.endless,this.trainingOpening&&(this.xpRequired=12);const e=this.expedition?"katana":t.primary??t.loadout?.[0]??"katana",n=t.secondary??(e==="pistol"?"katana":"pistol"),i=t.loadout?[e,...t.loadout,n]:[e,n,"shotgun"];this.loadout=this.expedition?["katana"]:[...new Set(i)],this.bladeElement=t.bladeElement,this.ammo=t.ammo??"standard",this.traceScenery=t.traceScenery,this.activePowerLevels={aura:this.normalizePowerLevel(t.autoPowers?.aura??(this.expedition?0:1)),meteor:this.normalizePowerLevel(t.autoPowers?.meteor??0),waterfall:this.normalizePowerLevel(t.autoPowers?.waterfall??0),rift:this.normalizePowerLevel(t.autoPowers?.rift??0),nova:this.normalizePowerLevel(t.autoPowers?.nova??0),lightning:this.normalizePowerLevel(t.autoPowers?.lightning??0)},this.powerLevels=this.activePowerLevels;for(const o of ll)this.powerLevels[o]>0&&(this.cardLevels[o]=this.powerLevels[o]);this.baseElement=t.element??"physical",this.baseMoveSpeed=Math.max(0,Oe(t.moveSpeed??5.2,5.2)),this.baseDamage=Math.max(0,Oe(t.damageMultiplier??1,1)),this.baseAttackSpeed=Math.max(.1,Oe(t.attackSpeed??1,1)),this.baseDashMultiplier=Vs(Oe(t.dashMultiplier??1,1),.4,2.2),this.pet=t.pet?{x:-.75,y:.65,z:.18,flash:0}:null,this.magazines={katana:Ce.katana.magazine,pistol:Ce.pistol.magazine,shotgun:Ce.shotgun.magazine,machineGun:Ce.machineGun.magazine,rocket:Ce.rocket.magazine,prism:Ce.prism.magazine,frost:Ce.frost.magazine},this.reserves={katana:Ce.katana.reserve,pistol:Ce.pistol.reserve,shotgun:Ce.shotgun.reserve,machineGun:Ce.machineGun.reserve,rocket:Ce.rocket.reserve,prism:Ce.prism.reserve,frost:Ce.frost.reserve};for(const o of Object.keys(this.bonuses))this.magazines[o]+=this.bonuses[o]?.magazine??0;const r=Math.max(1,Oe(t.maxHealth??100,100));this.player={x:0,y:0,z:0,health:r,maxHealth:r,aimX:1,aimY:0,radius:.38,guard:70,maxGuard:70,dashCooldown:0,specialCooldown:0,invulnerable:0,magazine:this.magazines[e],maxMagazine:this.magazines[e],reserve:this.reserves[e],reloadTimer:0,weapon:e,blocking:!1};const a=[["Runsten","Kalkåder","Tidsrelä"],["Prismasten","Glasmalm","Spegelrelä"],["Ekosten","Isotopåder","Ankarrelä"]][this.stage-1]??["Runsten","Kalkåder","Tidsrelä"];this.objectives=[{id:"rune",label:a[0]??"Runsten",kind:"rune",x:-7,y:-4,progress:0,target:126,complete:!1},{id:"ore",label:a[1]??"Malm",kind:"ore",x:8,y:4,progress:0,target:72,complete:!1},{id:"relay",label:a[2]??"Relä",kind:"relay",x:4,y:-11,progress:0,target:162,complete:!1}]}get elapsed(){return this.tick/60}get synergy(){return this.powerLevels.lightning>=3&&this.powerLevels.waterfall>=3}get currentWeapon(){return this.player.weapon}get inTrainingOpening(){return this.trainingOpening&&this.elapsed<12}step(t){if(this.events.length=0,this.status==="surge"){if(this.tick++,this.surgeTicks++,this.surgeTicks===13&&this.shockwave(5.4,22+this.level*2),this.surgeTicks>13)for(const e of this.activeEnemies)e.x+=e.knockX*Xt,e.y+=e.knockY*Xt,e.knockX*=.9,e.knockY*=.9;this.surgeTicks>=54&&this.openCards();return}this.status==="active"&&(this.tick+=1,this.advanceTimers(),this.updateAim(t),this.stabTick>0&&this.stabTick<=this.tick&&(this.stabTick=this.tick,this.emit("attack",this.player.x,this.player.y,1,2,this.stabX,this.stabY,"katana","electric","head",void 0,"stab"),this.swing(82*this.damageScale,!1,!0,this.stabX,this.stabY),this.stabTick=0),t.swap&&!this.heldSwap&&this.swap(),this.updateGuard(!!t.block),t.dash&&!this.heldDash&&this.startDash(t),this.updateMovement(t),t.reload&&!this.heldReload&&this.startReload(),t.special&&!this.heldSpecial&&!this.player.blocking&&this.special(t),t.attack&&!this.player.blocking&&this.attack(),this.heldDash=!!t.dash,this.heldSpecial=!!t.special,this.heldBlock=!!t.block,this.heldReload=!!t.reload,this.heldSwap=!!t.swap,t.interact&&this.interact(),this.updatePacing(),this.expedition&&this.updateRift(),this.status==="active"&&(this.updateEnemies(),this.status==="active"&&(this.updateProjectiles(),this.status==="active"&&(this.updatePowers(),this.status==="active"&&(this.updatePickups(),this.pet&&this.updatePet(this.pet),!this.endless&&this.status==="active"&&this.elapsed>=this.duration&&(this.endReason="timeout",this.status="dead"),this.status==="active"&&this.xp>=this.xpRequired&&(this.expedition?(this.status="surge",this.surgeTicks=0,this.player.invulnerable=1,this.emit("charge",this.player.x,this.player.y,.2,this.level+1)):this.openCards()))))))}chooseCard(t){if(this.status!=="cards")return!1;const e=this.cardChoices.find(n=>n.id===t);if(!e)return!1;this.cardLevels[t]=e.nextLevel;for(const n of ll)n===t&&(this.activePowerLevels[n]=e.nextLevel);if(e.kind==="manual"){const n=t;this.loadout.includes(n)?this.refillAmmo(.28):this.loadout.push(n),this.equip(n)}return t==="vital"&&(this.player.maxHealth+=18,this.player.health=Math.min(this.player.maxHealth,this.player.health+24)),t==="stock"&&this.refillAmmo(.32),this.cardChoices=[],this.status="active",!0}interact(){if(this.status!=="active"||this.lastObjectiveTick===this.tick)return!1;const t=this.objectives.find(e=>!e.complete&&Math.hypot(e.x-this.player.x,e.y-this.player.y)<=1.75);return t?(this.lastObjectiveTick=this.tick,t.progress+=1,t.progress<t.target||(t.complete=!0,t.kind==="rune"?(this.runeDamage=.2,this.runeMove=.35,this.securedLoot.essence+=2):t.kind==="ore"?this.securedLoot.ore+=8:(this.bossExposed=1,this.securedLoot.scrap+=16,this.refillAmmo(.5)),this.addScore(140,"objective"),this.emit("objective",t.x,t.y,0,140,0,0,this.currentWeapon,"electric","core",void 0,t.label)),!0):!1}random(){return this.randomState^=this.randomState<<13,this.randomState^=this.randomState>>>17,this.randomState^=this.randomState<<5,(this.randomState>>>0)/4294967296}cardLevel(t){return this.cardLevels[t]??0}normalizePowerLevel(t){return Vs(Math.floor(Oe(t,0)),0,5)}emit(t,e,n,i,r=1,a=0,o=0,l=this.currentWeapon,c="physical",h="core",u,d){const f=this.events.length;if(f>=512)return;const p=this.eventPool[f]??{type:t,x:e,y:n,z:i,dx:a,dy:o,power:r,weapon:l,element:c,zone:h};return p.type=t,p.x=e,p.y=n,p.z=i,p.power=r,p.dx=a,p.dy=o,p.weapon=l,p.element=c,p.zone=h,p.enemyKind=u,p.message=d,p.targetId=void 0,p.targetGeneration=void 0,p.exitX=void 0,p.exitY=void 0,p.exitZ=void 0,p.powerId=void 0,p.powerPhase=void 0,this.eventPool[f]=p,this.events.push(p),p}advanceTimers(){const t=this.player;if(t.invulnerable=Math.max(0,t.invulnerable-Xt),t.dashCooldown=Math.max(0,t.dashCooldown-Xt),t.specialCooldown=Math.max(0,t.specialCooldown-Xt),this.attackTimer=Math.max(0,this.attackTimer-Xt),this.parryTimer=Math.max(0,this.parryTimer-Xt),this.counterTimer=Math.max(0,this.counterTimer-Xt),this.chainTimer=Math.max(0,this.chainTimer-Xt),this.chainTimer===0&&this.combo!==0&&(this.combo=0,this.multiplier=1),t.reloadTimer<=0||(t.reloadTimer=Math.max(0,t.reloadTimer-Xt),t.reloadTimer>0))return;const e=this.currentWeapon,n=Math.min(t.maxMagazine-t.magazine,this.reserves[e]);this.magazines[e]+=n,this.reserves[e]-=n,this.syncWeapon()}updateAim(t){const e=Oe(t.aimX,0),n=Oe(t.aimY,0),i=Math.hypot(e,n);i<.05||(this.player.aimX=e/i,this.player.aimY=n/i)}updateGuard(t){const e=this.player;e.blocking=t&&e.guard>0&&this.dashTimer<=0,e.blocking&&!this.heldBlock&&(this.parryTimer=.115),e.blocking||(e.guard=Math.min(e.maxGuard,e.guard+Xt*23))}startDash(t){const e=this.player;if(e.dashCooldown>0)return;let n=Oe(t.dashX??t.moveX,0),i=Oe(t.dashY??t.moveY,0),r=Math.hypot(n,i);r<.1&&(n=e.aimX,i=e.aimY,r=1);const a=Vs(Oe(t.dashPower??1,1),.72,1.35)*this.baseDashMultiplier*17;this.dashVX=n/r*a,this.dashVY=i/r*a,this.dashTimer=.17,e.invulnerable=Math.max(e.invulnerable,.18),e.dashCooldown=Math.max(.37,.92-.065*this.cardLevel("stride")),e.blocking=!1,this.attackTimer=Math.min(this.attackTimer,.075),this.emit("dash",e.x,e.y,0,1,n/r,i/r)}updateMovement(t){const e=this.player;if(this.dashTimer>0)e.x+=this.dashVX*Xt,e.y+=this.dashVY*Xt,this.dashTimer=Math.max(0,this.dashTimer-Xt);else{const r=Oe(t.moveX,0),a=Oe(t.moveY,0),o=Math.max(1,Math.hypot(r,a)),l=(this.baseMoveSpeed*(1+.09*this.cardLevel("stride"))+this.runeMove)*(e.blocking?.57:1);this.moveVX+=(r/o*l-this.moveVX)*.38,this.moveVY+=(a/o*l-this.moveVY)*.38,e.x+=this.moveVX*Xt,e.y+=this.moveVY*Xt}const n=Math.hypot(e.x,e.y),i=this.arenaRadius-e.radius;n<=i||(e.x*=i/n,e.y*=i/n)}syncWeapon(){const t=this.currentWeapon;this.player.magazine=this.magazines[t],this.player.maxMagazine=Ce[t].magazine+(this.bonuses[t]?.magazine??0),this.player.reserve=this.reserves[t]}swap(){const t=this.loadout.indexOf(this.currentWeapon),e=this.loadout[(t+1)%this.loadout.length];this.equip(e)}equip(t){t!==this.currentWeapon&&(this.player.weapon=t,this.player.reloadTimer=0,this.attackTimer=Math.min(this.attackTimer,.09),this.katanaChain=0,this.syncWeapon())}startReload(){const t=this.player,e=this.currentWeapon;e==="katana"||t.reloadTimer>0||t.reserve<=0||t.magazine>=t.maxMagazine||(t.reloadTimer=Ce[e].reload*(this.cardLevel("tempo")>=3?.75:1),this.emit("reload",t.x,t.y,t.z,t.reloadTimer))}refillAmmo(t){for(const e of this.loadout){const n=Ce[e];this.reserves[e]=Math.min(n.reserve,this.reserves[e]+Math.ceil(n.reserve*t))}this.syncWeapon()}get damageScale(){return this.baseDamage*(1+.18*this.cardLevel("edge")+this.runeDamage)}get attackElement(){return this.currentWeapon==="katana"&&this.bladeElement?this.bladeElement:this.currentWeapon==="prism"?"electric":this.currentWeapon==="frost"?"ice":this.currentWeapon!=="katana"&&(this.ammo==="fire"||this.ammo==="ice"||this.ammo==="poison"||this.ammo==="electric")?this.ammo:this.currentWeapon!=="katana"&&this.cardLevel("electric-shot")>0||this.baseElement==="physical"&&this.cardLevel("field")>=3?"electric":this.baseElement}attack(){const t=this.player;if(this.attackTimer>0||t.reloadTimer>0)return;let e=this.currentWeapon;if(e!=="katana"&&t.magazine<=0){if(t.reserve>0){this.startReload();return}const o=this.loadout.find(l=>l!=="katana"&&(this.magazines[l]>0||this.reserves[l]>0))??this.loadout.find(l=>l==="katana");if(!o)return;if(this.equip(o),e=o,e!=="katana"&&t.magazine<=0){this.startReload();return}}const n=Ce[e];this.attackTimer=n.cadence/((this.bonuses[e]?.speed??1)*this.baseAttackSpeed*(1+.13*this.cardLevel("tempo")));const i=this.counterTimer>0;this.counterTimer=0,this.emit("attack",t.x,t.y,.95,i?1.7:1,t.aimX,t.aimY,e,this.attackElement);const r=n.damage*this.damageScale*this.weaponScale(e)*(i?this.skills.includes("counter")?2.45:1.65:1);if(e==="katana"){this.katanaChain=(this.katanaChain+1)%3,this.swing(r,i||this.katanaChain===0,!1);return}this.magazines[e]-=1,this.syncWeapon();const a=Math.atan2(t.aimY,t.aimX);e==="pistol"&&this.skills.includes("dual-wield")&&this.fireFriendly(a-.085,r*.75,e,this.attackElement);for(let o=0;o<n.pellets;o+=1){const c=((n.pellets>1?(o/(n.pellets-1)-.5)*2:0)+(this.random()-.5)*(n.pellets>1?.22:.8))*n.spread*(this.bonuses[e]?.precision??1);this.fireFriendly(a+c,r,e,this.attackElement)}}weaponScale(t){return(this.bonuses[t]?.damage??1)*(1+Math.max(0,this.cardLevel(t)-1)*.26)}special(t){const e=this.player,n=this.expedition?this.specialTier:1;if(!n||e.specialCooldown>0)return;this.charge=0,e.specialCooldown=this.expedition?.68:Math.max(2.8,6.35-this.cardLevel("stock")*.24),this.attackTimer=Math.max(this.attackTimer,.2);const i=this.currentWeapon,r=this.attackElement,a=Oe(t.specialX??0,0),o=Oe(t.specialY??0,0),l=Math.hypot(a,o),c=l>.05?a/l:e.aimX,h=l>.05?o/l:e.aimY;this.emit("special",e.x,e.y,.9,n,c,h,i,r,"core",void 0,Xc[i][n-1]);const u=Ce[i].damage*this.damageScale*this.weaponScale(i)*(1+this.cardLevel("stock")*.08);if(i==="katana"){this.swing(u*(n===1?1.85:1.22),n>=2,!0,c,h),(n===3||n===2&&this.skills.includes("finisher"))&&(this.stabTick=this.tick+27,this.stabX=c,this.stabY=h,e.invulnerable=.56);return}const d=Math.atan2(h,c),f=n===3&&(i==="machineGun"||i==="prism"||i==="frost"),p=f?Fa:i==="rocket"?.21*n:i==="pistol"?.13*n:.4+n*.22,x=i==="rocket"?n+1:i==="pistol"?n*2+1:i==="shotgun"?n*8:5+n*5;for(let g=0;g<x;g++){const m=(g/(f?x:x-1)-.5)*p;this.fireFriendly(d+m,u*(.96+n*.18),i,i==="machineGun"?"fire":r,!0)}}swing(t,e,n,i=this.player.aimX,r=this.player.aimY){const a=this.player,o=(n?4.1:2.08)+(this.cardLevel("edge")>=3?.46:0);for(let l=this.activeEnemies.length-1;l>=0;l-=1){const c=this.activeEnemies[l];if(!c?.active)continue;const h=c.x-a.x,u=c.y-a.y,d=Math.hypot(h,u);if(d>o+c.radius||(d<.01?1:(h*i+u*r)/d)<(n?-.5:.16))continue;const p=d>.01?h/d:i,x=d>.01?u/d:r,g=c.z>.12&&c.liftSpeed<0,m=n&&(this.stabTick===this.tick||c.kind!=="boss"&&c.health<=c.maxHealth*.31)&&c.kind!=="boss",M=m||g?"head":e?"leg":this.katanaChain===1?"arm":"core";e&&c.kind!=="boss"&&(c.liftSpeed=c.kind==="brute"?3.25:6.5),c.knockX=p*(n?5.8:2),c.knockY=x*(n?5.8:2),this.hit(c,m?c.health+1:t*(g?1.5:1),"katana",this.attackElement,p,x,M,g?"air":e?"launch":"katana")}}fireFriendly(t,e,n,i,r=!1){const a=this.player,o=Ce[n],l=Math.cos(t),c=Math.sin(t),h=n==="rocket",u=i==="electric"?this.cardLevel("electric-shot"):0,d=this.spawnProjectile(a.x+l*.42,a.y+c*.42,h?.7:.93,l,c,o.velocity,e*(1+.13*u),!0,n,i,h?.22:.075,n==="shotgun"?.37:h?1.15:.83,n==="prism"?4:!h&&(this.ammo==="armor"||this.cardLevel("edge")>=3||u>=3)?2:1);d&&(d.critical=r&&n==="pistol")}spawnProjectile(t,e,n,i,r,a,o,l,c,h,u,d,f){const p=this.projectileFree.pop();if(p===void 0)return;const x=this.projectiles[p];if(x)return x.active=!0,x.x=t,x.y=e,x.z=n,x.vx=i*a,x.vy=r*a,x.radius=u,x.friendly=l,x.weapon=c,x.element=h,x.damage=o,x.life=d,x.hitsRemaining=f,x.previousTarget=-1,x.critical=!1,this.activeProjectiles.push(x),x}updateProjectiles(){const t=this.player;for(let e=this.activeProjectiles.length-1;e>=0;e-=1){const n=this.activeProjectiles[e];if(!n)continue;const i=n.vx*Xt,r=n.vy*Xt;if(n.life-=Xt,n.friendly){let a,o=1/0;for(const u of this.activeEnemies){if(!u.active||n.previousTarget===u.id)continue;const d=Du(n.x,n.y,i,r,u.x,u.y,u.radius+n.radius);d<o&&(o=d,a=u)}const l=Math.min(1,o),c=n.weapon==="rocket"?3:n.weapon==="shotgun"?.55:1,h=this.traceScenery?.(n.x,n.y,n.x+i*l,n.y+r*l,c);if(h!==void 0&&Number.isFinite(h)&&h>=0&&h<=1){n.weapon==="rocket"&&this.explode(n,n.x+i*l*h,n.y+r*l*h),this.releaseProjectile(e,n);continue}if(a){const u=Math.hypot(n.vx,n.vy)||1,d=n.vx/u,f=n.vy/u;if(n.weapon==="rocket")this.explode(n,n.x+i*o,n.y+r*o);else{const p=this.random(),x=n.critical||p<.13?"head":p<.26?"arm":p<.34?"leg":"core",g=a.kind!=="brute"&&a.kind!=="boss",m=this.ammo==="hollow"&&g?1.22:this.ammo==="dumdum"?g?1.13:.85:1;this.ammo==="dumdum"&&g&&(a.knockX+=d*1.7,a.knockY+=f*1.7);const M=n.x+i*o-a.x,S=n.y+r*o-a.y,y=Math.hypot(M,S),E=a.x+(y>.001?M/y:-d)*a.radius,T=a.y+(y>.001?S/y:-f)*a.radius,A=2*((a.x-E)*d+(a.y-T)*f);this.hit(a,n.damage*m*(x==="head"?1.22:1),n.weapon,n.element,d,f,x,n.weapon,{x:E,y:T,exitDistance:n.hitsRemaining>1&&A>.02?A:void 0})}if(n.previousTarget=a.id,n.hitsRemaining-=1,n.hitsRemaining<=0){this.releaseProjectile(e,n);continue}}}else if(Du(n.x,n.y,i,r,t.x,t.y,t.radius+n.radius)!==1/0&&t.invulnerable<=0){if(this.parryTimer>0&&this.facing(-i,-r)){this.parry(n.damage),n.friendly=!0,n.vx*=-1.42,n.vy*=-1.42,n.element="electric",n.damage*=4,n.life=1,n.hitsRemaining=1;continue}this.hurt(n.damage,this.facing(-i,-r)),this.releaseProjectile(e,n);continue}n.x+=i,n.y+=r,!(n.life>0&&Math.hypot(n.x,n.y)<=this.arenaRadius+1)&&(n.weapon==="rocket"&&n.friendly&&this.explode(n,n.x,n.y),this.releaseProjectile(e,n))}}releaseProjectile(t,e){e.active=!1,this.activeProjectiles.splice(t,1),this.projectileFree.push(e.id)}explode(t,e,n){this.emit("explosion",e,n,.25,2.6,0,0,"rocket",t.element);for(let i=this.activeEnemies.length-1;i>=0;i-=1){const r=this.activeEnemies[i];if(!r?.active)continue;const a=r.x-e,o=r.y-n,l=Math.hypot(a,o);if(l>2.75+r.radius)continue;const c=a/Math.max(.1,l),h=o/Math.max(.1,l);r.knockX=c*5.1,r.knockY=h*5.1,this.hit(r,t.damage*Vs(1-l*.2,.32,1),"rocket",t.element,c,h,l<1?"core":"leg","explosion")}}updatePacing(){const t=this.endless?120:this.duration/3,e=Math.min(3,Math.floor(this.elapsed/t)+1),n=this.objectives[0].complete,i=this.objectives[2].complete,r=this.endless?1:i&&this.phase>=2?3:n?2:1,a=Math.max(this.phase,e,r);a>this.phase&&(this.phase=a,this.emit("phase",0,0,0,a,0,0,this.currentWeapon,"physical","core",void 0,"Ny sektor"));const o=this.tick/3600;if(this.endless&&Number.isInteger(o)&&(H_.has(o)||o>10)&&(this.securedLoot.essence+=o<10?2:3,this.emit("checkpoint",this.player.x,this.player.y,0,o)),!this.bossSpawned&&!this.endless&&this.elapsed>=this.duration*.8&&this.spawnEnemy("boss",6.2)&&(this.bossSpawned=!0),this.spawnTimer-=Xt,this.spawnTimer>0||this.activeEnemies.length>=180)return;if(this.inTrainingOpening){this.activeEnemies.length<3&&(this.spawnEnemy("grunt",this.tick===1?3.35:4.1),this.spawnTimer=1.75);return}const l=this.endless?o*.42:this.elapsed/this.duration*3.2,c=this.random();let h="grunt";this.expedition&&this.tick>540&&c>.39&&c<.54?h="wing":this.tick>240&&c<Math.min(.38,.18+l*.045)?h="shooter":this.phase>1&&c>Math.max(.66,.86-l*.025)&&(h="brute"),this.spawnEnemy(h,this.tick===1?3.7:5+this.random()*4.5),this.phase>1&&l>1&&c>.6&&this.spawnEnemy("grunt",6.6+this.random()*3),this.expedition&&this.tick>150&&c<.48&&this.spawnEnemy("grunt",7+this.random()*4),this.spawnTimer=this.expedition?Math.max(.26,.81-l*.124-this.stage*.04):Math.max(.24,1.12-.15*l-(this.stage-1)*.09)}updateRift(){const t=this.player;if(!this.rift&&this.tick>=this.nextRift){const i=t.x+this.moveVX*.81,r=t.y+this.moveVY*.81,a=Math.min(1,(this.arenaRadius-.9)/Math.max(.1,Math.hypot(i,r)));this.rift={x:i*a,y:r*a,ticks:52,radius:this.bossSpawned?2.75:2.24},this.emit("warning",i*a,r*a,0,2.24)}const e=this.rift;if(!(!e||--e.ticks>0)&&(this.rift=null,this.nextRift=this.tick+(this.bossSpawned?215:605-this.phase*61),this.emit("rupture",e.x,e.y,.16,e.radius,0,0,"enemy","fire"),Math.hypot(t.x-e.x,t.y-e.y)<e.radius&&this.hurt(14+this.phase*3,!1,"rift"),this.phase>1)){const n=this.bossSpawned?16:8;for(let i=0;i<n;i++){const r=i*Fa/n+this.elapsed;this.spawnProjectile(e.x,e.y,.38,Math.cos(r),Math.sin(r),5.5,8,!1,"enemy","fire",.14,1.9,1)}}}spawnEnemy(t,e){const n=this.enemyFree.pop();if(n===void 0)return!1;const i=this.enemies[n];if(!i)return!1;const r=this.random()*Fa,a=this.player.x+Math.cos(r)*e,o=this.player.y+Math.sin(r)*e,l=Math.min(1,(this.arenaRadius-1.2)/Math.max(.01,Math.hypot(a,o))),c=Na[t],h=this.endless?1+this.elapsed/660:1+(this.phase-1)*.22;return i.active=!0,i.generation+=1,i.x=a*l,i.y=o*l,i.z=t==="wing"?1:0,i.radius=c.radius,i.maxHealth=Math.round(c.health*h*(1+.24*(this.stage-1))),i.health=i.maxHealth,i.kind=t,i.flash=0,i.telegraph=0,i.attackTimer=.25+this.random()*.72,i.liftSpeed=0,i.knockX=0,i.knockY=0,i.statusTime=0,i.statusElement="physical",this.activeEnemies.push(i),!0}updateEnemies(){const t=this.player;for(let e=this.activeEnemies.length-1;e>=0;e-=1){const n=this.activeEnemies[e];if(!n?.active)continue;const i=Na[n.kind];if(n.flash=Math.max(0,n.flash-Xt),n.attackTimer=Math.max(0,n.attackTimer-Xt),n.statusTime=Math.max(0,n.statusTime-Xt),n.statusTime>0&&(n.statusElement==="fire"||n.statusElement==="poison")&&(n.health-=Xt*(n.statusElement==="fire"?12:8)*this.damageScale,n.health<=0)){this.kill(n,this.currentWeapon,n.statusElement,0,0,"core");continue}if(n.x+=n.knockX*Xt,n.y+=n.knockY*Xt,n.knockX*=.9,n.knockY*=.9,n.kind==="wing"){n.z=1.05+Math.sin(this.elapsed*4+n.id)*.28;const m=Math.atan2(n.y-t.y,n.x-t.x),M=n.id%2===0?1.7:-1.7;n.x-=Math.sin(m)*M*Xt,n.y+=Math.cos(m)*M*Xt}else if((n.z>0||n.liftSpeed>0)&&(n.z=Math.max(0,n.z+n.liftSpeed*Xt),n.liftSpeed-=17*Xt,n.z===0&&(n.liftSpeed=0),n.z>.1))continue;const r=t.x-n.x,a=t.y-n.y,o=Math.hypot(r,a),l=r/Math.max(o,.001),c=a/Math.max(o,.001),h=n.kind==="wing"||n.kind==="shooter"||n.kind==="boss",u=this.inTrainingOpening&&n.kind==="grunt",d=n.radius+t.radius+(n.kind==="brute"?.55:.32);if(n.telegraph>0){if(n.telegraph=Math.max(0,n.telegraph-Xt),n.telegraph>0)continue;if(h)this.enemyFire(n,l,c);else if(o<=d+.18)if(this.parryTimer>0&&this.facing(-l,-c)&&t.invulnerable<=0)this.parry(i.damage),this.hit(n,15*this.damageScale,this.currentWeapon,"physical",-l,-c,"core","counter"),n.knockX=-l*6,n.knockY=-c*6;else{const m=u?.5:1;this.hurt(i.damage*(1+.15*(this.stage-1))*m,this.facing(-l,-c))}n.attackTimer=h?n.kind==="boss"?1.65:2.15:.78;continue}const f=h?n.kind==="boss"?13:10.5:d;if(n.attackTimer===0&&o<f){if(u){if(this.tick<this.nextTrainingWindup)continue;this.nextTrainingWindup=this.tick+69}n.telegraph=h?.46:n.kind==="brute"||u?.48:.27;continue}const p=h?n.kind==="boss"?4:6.2:d*.77;if(o<=p)continue;const x=n.statusTime>0&&n.statusElement==="ice"?.52:1,g=i.move*x*(1+(this.phase-1)*.1+(this.stage-1)*.07);n.x+=l*g*Xt,n.y+=c*g*Xt}}enemyFire(t,e,n){this.expedition&&t.kind==="wing"&&(e+=this.moveVX*.118,n+=this.moveVY*.118);const i=Math.atan2(n,e),r=t.kind==="boss",a=t.kind==="wing"?3:r?12+this.stage*3:this.stage===1?1:3;for(let o=0;o<a;o+=1){const l=r?o/a*Fa+this.elapsed*.4:(o-(a-1)/2)*.19,c=Math.cos(i+l),h=Math.sin(i+l);this.spawnProjectile(t.x+c*t.radius,t.y+h*t.radius,.72,c,h,r?6.1:8.2,Na[t.kind].damage,!1,"enemy",t.kind==="wing"?"ice":this.stage===3?"electric":this.stage===2?"fire":"physical",.15,3.8,1)}}hit(t,e,n,i,r,a,o,l,c){if(!t.active)return;let h=e;i==="electric"&&t.statusElement==="ice"&&t.statusTime>0&&(h*=1.35),n==="shotgun"&&!c?.powerId&&(t.knockX+=r*1.6,t.knockY+=a*1.6),t.kind==="boss"&&!this.bossExposed&&(h*=.84),t.kind==="brute"&&n!=="katana"&&this.ammo!=="armor"&&(h*=.78),t.statusTime>0&&t.statusElement==="ice"&&(l==="explosion"||l==="launch")&&(h*=1.42,t.statusTime=0,l="shatter"),i!=="physical"&&(t.statusElement=i,t.statusTime=i==="ice"?1.75:i==="fire"?1.2:2.2),t.health-=h,t.flash=.105;const u=t.z+(o==="head"?1.5:o==="leg"?.35:.9),d=this.emit("hit",c?.x??t.x-r*t.radius,c?.y??t.y-a*t.radius,u,h,r,a,n,i,o,t.kind);d&&(d.targetId=t.id,d.targetGeneration=t.generation,d.powerId=c?.powerId,c?.exitDistance&&(d.exitX=d.x+r*c.exitDistance,d.exitY=d.y+a*c.exitDistance,d.exitZ=u)),this.addScore(7+Math.round(h*.14),l),h>0&&!c?.powerId&&l!=="pet"&&n!=="enemy"&&this.chargeShock(t,i),t.health<=0&&this.kill(t,n,i,r,a,o,c?.powerId)}kill(t,e,n,i,r,a,o){this.kills++,t.kind==="wing"&&this.wingKills++,this.charge=Math.min(12,this.charge+1+.2*this.cardLevel("focus")),this.kills%6===0&&(this.player.health=Math.min(this.player.maxHealth,this.player.health+3*this.cardLevel("vamp"))),t.active=!1,t.health=0;const l=this.activeEnemies.indexOf(t);l!==-1&&this.activeEnemies.splice(l,1),this.enemyFree.push(t.id);const c=Na[t.kind];this.addScore(t.kind==="boss"?1250:t.kind==="brute"?115:52,"kill");const h=this.emit("kill",t.x,t.y,t.z+.7,c.health,i,r,e,n,a,t.kind);h&&(h.targetId=t.id,h.targetGeneration=t.generation,h.powerId=o),this.spawnPickup(t.x,t.y,"xp",c.xp),this.random()<.57&&this.spawnPickup(t.x+.22,t.y,"scrap",t.kind==="brute"?5:2);const u=this.random();this.inTrainingOpening&&!this.trainingRecoveryDropped&&t.kind==="grunt"&&this.player.maxHealth-this.player.health>=7?(this.trainingRecoveryDropped=!0,this.spawnPickup(t.x-.24,t.y,"health",16)):u<(this.expedition?.055:.11)&&this.spawnPickup(t.x-.24,t.y,"health",12),u>.84&&this.refillAmmo(.08),!(t.kind!=="boss"||this.endless)&&(this.securedLoot.essence+=10+this.stage*3,this.securedLoot.ore+=6+this.stage,this.status="victory")}parry(t){const e=this.player;this.parryTimer=0,this.counterTimer=.8,e.guard=Math.min(e.maxGuard,e.guard+10),this.cardLevel("thorns")&&this.shockwave(3.2,12*this.cardLevel("thorns")),this.addScore(85,"parry"),this.emit("parry",e.x,e.y,.9,t,e.aimX,e.aimY,this.currentWeapon,"electric")}facing(t,e){return this.player.blocking&&t*this.player.aimX+e*this.player.aimY>=.26*Math.hypot(t,e)}shockwave(t,e){const n=this.player;this.emit("surge",n.x,n.y,.1,t);for(let i=this.activeEnemies.length-1;i>=0;i--){const r=this.activeEnemies[i],a=r.x-n.x,o=r.y-n.y,l=Math.max(.001,Math.hypot(a,o));l>t||(r.telegraph=0,r.knockX=a/l*15,r.knockY=o/l*15,this.hit(r,e,this.currentWeapon,"physical",a/l,o/l,"core","level"))}for(let i=this.activeProjectiles.length-1;i>=0;i--){const r=this.activeProjectiles[i];!r.friendly&&Math.hypot(r.x-n.x,r.y-n.y)<t&&this.releaseProjectile(i,r)}}hurt(t,e,n){const i=this.player;i.invulnerable>0||this.status!=="active"||(e&&i.guard>0&&(i.guard=Math.max(0,i.guard-t*1.25),t*=.22),i.health=Math.max(0,i.health-t),i.invulnerable=.44,this.combo=Math.floor(this.combo/2),this.multiplier=Math.max(1,this.multiplier-2),this.emit("hurt",i.x,i.y,.75,t,0,0,"enemy","physical","core",void 0,n),i.health===0&&(this.endReason="defeat",this.status="dead"))}addScore(t,e){this.chainTimer===0&&(this.combo=0);const n=e===this.lastSource?1:1.28;this.lastSource=e,this.combo+=e==="parry"||e==="objective"?3:1,this.chainTimer=3.25,this.multiplier=Math.min(12,Math.max(this.multiplier,1+Math.floor(this.combo/5))),this.score+=Math.round(t*n*this.multiplier)}spawnPickup(t,e,n,i){const r=this.pickupFree.pop();if(r===void 0)return;const a=this.pickups[r];a&&(a.active=!0,a.x=t,a.y=e,a.kind=n,a.value=i,this.activePickups.push(a))}updatePickups(){const t=this.player,e=2.75+this.cardLevel("field")*.65;for(let n=this.activePickups.length-1;n>=0;n-=1){const i=this.activePickups[n];if(!i)continue;const r=t.x-i.x,a=t.y-i.y,o=Math.hypot(r,a);if(!(o>e)){if(o>.43){const l=Math.min(1,Xt*(7.5+2.8*(e-o))/o);i.x+=r*l,i.y+=a*l;continue}i.kind==="xp"?this.xp+=i.value:i.kind==="scrap"?this.securedLoot.scrap+=i.value:i.kind==="ore"?this.securedLoot.ore+=i.value:t.health=Math.min(t.maxHealth,t.health+i.value),this.emit("pickup",i.x,i.y,.2,i.value,0,0,this.currentWeapon,"physical","core",void 0,i.kind),i.active=!1,this.activePickups.splice(n,1),this.pickupFree.push(i.id)}}}updatePet(t){const e=this.player;if(t.x+=(e.x-e.aimX*.8-t.x)*.08,t.y+=(e.y-e.aimY*.8+.62-t.y)*.08,t.z=.18+Math.sin(this.elapsed*6)*.08,t.flash=Math.max(0,t.flash-Xt),this.petTimer-=Xt,this.petTimer>0)return;let n,i=4.8;for(const r of this.activeEnemies){const a=Math.hypot(r.x-e.x,r.y-e.y);a<i&&(n=r,i=a)}n&&(this.petTimer=1.75,t.flash=.18,this.hit(n,10*this.damageScale,"pistol","electric",(n.x-e.x)/Math.max(i,.01),(n.y-e.y)/Math.max(i,.01),"leg","pet"))}chargeShock(t,e){this.cardLevel("shock")===0||this.tick<this.nextShockTick||(this.shockCharge+=1,!(e!=="electric"&&this.shockCharge<3)&&(this.shockCharge=0,this.nextShockTick=this.tick+26,this.shockSource={x:t.x,y:t.y}))}updatePowers(){if(this.shockSource){const{x:e,y:n}=this.shockSource,i=this.cardLevel("shock");this.shockSource=null,this.emitPower("shock",e,n,.7,.8,0,0,"electric"),this.chainPower("shock",e,n,2.8+i*.3,10+i*4,1+i)}if(this.status!=="active")return;const t=this.meteorImpact;if(t&&this.tick>=t.tick){this.meteorImpact=null;const e=this.powerLevels.meteor;this.areaPower("meteor",t.x,t.y,2.45+.32*e,53+10*e,"fire"),e===5&&this.areaPower("meteor",t.x+2.6,t.y-1.6,2.7,66,"fire")}if(this.status==="active")for(const e of ll){const n=this.powerLevels[e];if(n<=0||this.tick<this.nextPowerTick[e])continue;const i=this.player;if(e==="aura")this.areaPower(e,i.x,i.y,2.35+n*.3,8+5.2*n,n>=3?"electric":"physical"),this.nextPowerTick[e]=this.tick+83-n*6;else{const r=this.nearestEnemy(i.x,i.y,e==="waterfall"?8:13);if(!r)continue;if(e==="meteor")this.emitPower(e,r.x,r.y,0,2.45+.32*n,0,0,"fire","cast"),this.meteorImpact={x:r.x,y:r.y,tick:this.tick+19},this.nextPowerTick[e]=this.tick+298-n*19;else if(e==="rift"||e==="nova"){const a=e==="rift";this.areaPower(e,a?r.x:i.x,a?r.y:i.y,4+.4*n,15+n*5,a?"electric":"ice"),this.nextPowerTick[e]=this.tick+245-15*n}else e==="waterfall"?(this.waterfallPower(r,n),this.nextPowerTick[e]=this.tick+222-n*16):(this.chainPower(e,i.x,i.y,13,17+6*n,2+n+(n===5?3:0),3.8+.25*n),this.nextPowerTick[e]=this.tick+(this.synergy?142:207)-n*14)}if(this.status!=="active")return}}emitPower(t,e,n,i,r,a,o,l,c="impact"){const h=this.emit("power",e,n,i,r,a,o,this.currentWeapon,l);h&&(h.powerId=t,h.powerPhase=c)}areaPower(t,e,n,i,r,a){this.emitPower(t,e,n,.15,i,0,0,a);for(let o=this.activeEnemies.length-1;o>=0;o-=1){const l=this.activeEnemies[o],c=l.x-e,h=l.y-n,u=Math.hypot(c,h);if(u>i+l.radius)continue;const d=c/Math.max(u,.01),f=h/Math.max(u,.01);t==="rift"&&(l.knockX=-d*u*4.8,l.knockY=-f*u*4.8),t==="meteor"&&u<i*.45&&(l.liftSpeed=0,l.z=0);const p=t==="meteor"?Math.max(.55,1-u*.12):1;t==="meteor"&&(l.knockX+=d*4.2,l.knockY+=f*4.2),this.hit(l,r*p*this.damageScale,this.currentWeapon,a,d,f,t==="meteor"&&u>i*.45?"leg":"core",t,{powerId:t})}}waterfallPower(t,e){const n=this.player,i=t.x-n.x,r=t.y-n.y,a=Math.hypot(i,r),o=a>.01?i/a:n.aimX,l=a>.01?r/a:n.aimY,c=7.5+e*.6,h=.95+e*.26;this.emitPower("waterfall",n.x,n.y,.22,c,o,l,"ice");for(let u=this.activeEnemies.length-1;u>=0;u-=1){const d=this.activeEnemies[u],f=d.x-n.x,p=d.y-n.y,x=f*o+p*l,g=Math.abs(f*l-p*o);x<-d.radius||x>c+d.radius||g>h+d.radius||(d.knockX+=o*(2.9+e*.5),d.knockY+=l*(2.9+e*.5),this.hit(d,(12+e*5)*this.damageScale,this.currentWeapon,"ice",o,l,"leg","waterfall",{powerId:"waterfall"}))}}nearestEnemy(t,e,n,i){let r=n*n,a;for(const o of this.activeEnemies){if(i?.has(o.id))continue;const l=o.x-t,c=o.y-e,h=l*l+c*c;h>r||(r=h,a=o)}return a}chainPower(t,e,n,i,r,a,o=i){this.arcTargets.clear();let l=e,c=n;for(let h=0;h<a;h+=1){const u=this.nearestEnemy(l,c,h===0?i:o,this.arcTargets);if(!u)break;this.arcTargets.add(u.id);const d=u.x-l,f=u.y-c,p=Math.hypot(d,f),x=d/Math.max(p,.01),g=f/Math.max(p,.01);if(this.emitPower(t,u.x,u.y,u.z+.7,Math.max(.9,p),x,g,"electric"),this.hit(u,r*this.damageScale*Math.max(.55,1-h*.11),this.currentWeapon,"electric",x,g,"core",t,{powerId:t}),this.status!=="active")break;l=u.x,c=u.y}}openCards(){if(this.xp-=this.xpRequired,this.level+=1,this.xpRequired=Math.round(24+(this.level-1)*10+(this.level-1)**1.12),this.expedition){this.status="cards";const i=[...cl,...V_.filter(h=>h.kind!=="power"||this.discoveries.some(u=>u.id===h.id))],r=G_.filter(h=>this.cardLevel(h.id)<5),a=i.filter(h=>h.kind==="power"&&this.cardLevel(h.id)<5),o=i.filter(h=>(h.kind==="weapon"||h.kind==="stat")&&this.cardLevel(h.id)<5),l=h=>h[Math.floor(this.random()*h.length)],c=[this.level===2&&r.find(h=>h.id===this.favorite)||l(r),l(a),l(o)];this.cardChoices=[];for(let h of c){h||(h=l(cl.filter(m=>m.kind==="stat"&&!this.cardChoices.some(M=>M.id===m.id))));const u=this.cardLevel(h.id),d=this.discoveries.find(m=>m.id===h.id),f=d?["Common","Uncommon","Rare","Epic","Legendary","Relic","Mythical"].indexOf(d.rarity):0,p=u===4?"Mythical":u===3?"Legendary":d?.rarity??h.rarity,x=Math.min(5,u+1+(u===0?Math.floor(f/2):0)),g=x===5?"Evolution · ":u===0&&d?"Forskning · ":"";this.cardChoices.push({...h,title:g+h.title,description:u&&h.kind==="manual"?"+26 % skada, fyller på ammunition och byter vapen.":h.description,level:u,nextLevel:x,rarity:p})}return}const t=cl.filter(i=>i.kind!=="power"&&i.id!=="shock"&&i.id!=="electric-shot"||this.cardLevel(i.id)<5),e=t.filter(i=>i.kind==="power"),n=this.level===2?e.filter(i=>i.id!=="aura"):[];this.cardChoices=[];for(let i=0;i<3;i+=1){const r=n.length>0?n:i===0&&e.length>0?e:t,a=r[Math.floor(this.random()*r.length)];if(!a)continue;r!==t&&r.splice(r.indexOf(a),1),t.splice(t.indexOf(a),1);const o=this.cardLevel(a.id),l=a.kind==="power"||a.id==="shock"||a.id==="electric-shot",c=l&&o===4?"Mythical":l&&o===3?"Legendary":a.rarity;this.cardChoices.push({id:a.id,title:a.title,description:a.description,level:o,nextLevel:o+1,rarity:c,kind:a.kind})}this.status="cards"}}const Br={x:0,y:0},j_={Space:"dash",KeyF:"special",KeyR:"reload",Digit1:"swap",Tab:"swap"},K_=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight","KeyE","KeyQ","ShiftLeft","ShiftRight"]);function Oa(s,t,e){const n=Math.hypot(s,t);if(n<=e)return{x:0,y:0};const i=(Math.min(n,1)-e)/(1-e)/n;return{x:s*i,y:t*i}}function $_(s,t,e){return s<=.26&&t>=.86&&e>=0&&e<=145}function Pn(){return{from:0,started:0,armed:!0}}function Z_(s,t,e){return t<=.26?(s.from=t,s.started=0,s.armed=!0,!1):s.armed?(s.started||(s.started=e),e-s.started>145?(s.armed=!1,!1):$_(s.from,t,e-s.started)?(s.armed=!1,!0):!1):!1}function ku(s){const t=document.createElement("div");t.className="touch-stick",t.dataset.stick=s,t.setAttribute("role","group"),t.setAttribute("aria-label",s==="move"?"Rörelse och dash":"Sikta och skjut");const e=document.createElement("span");return e.className="touch-knob",t.append(e),{element:t,pointerId:null,origin:Br,vector:Br,swipe:Pn()}}function J_(s){return s instanceof Element&&!!s.closest('button, a[href], input, select, textarea, [contenteditable], [role="button"]')}function Q_(s){return s instanceof Element&&!!s.closest("input, select, textarea, [contenteditable]")}function Uu(s,t){try{s.setPointerCapture?.(t)}catch(e){if(!(e instanceof DOMException)||e.name!=="NotFoundError")throw e}}function Nu(s,t){s.hasPointerCapture?.(t)&&s.releasePointerCapture(t)}class t1{listeners=new AbortController;keys=new Set;actions=new Set;moveStick=ku("move");aimStick=ku("aim");touchControls=document.createElement("div");touchButtons=new Map;pointerActions=new Map;surface;aimAt;enabled=!1;hasTouch=!1;mouse=null;mouseButtons=0;lastAim={x:0,y:-1};aimMode="mouse";dashIntent=null;specialIntent=null;padButtons=null;padIndex=null;padBlockedButtons=new Set;padAimBlocked=!1;padMoveSwipe=Pn();padAimSwipe=Pn();settings={moveDeadzone:.17,aimDeadzone:.2,invertAimX:!1,invertAimY:!1,swipes:!0};constructor(t,e){this.surface=t,this.aimAt=e;const n=this.listeners.signal,i={signal:n},r=window.matchMedia?.("(any-pointer: coarse)");this.hasTouch=navigator.maxTouchPoints>0||r?.matches===!0,r?.addEventListener("change",this.onPointerCapability,i),window.addEventListener("keydown",this.keyDown,i),window.addEventListener("keyup",this.keyUp,i),window.addEventListener("pointerdown",this.observePointer,{signal:n,capture:!0}),window.addEventListener("pointermove",this.pointerMove,i),window.addEventListener("pointerup",this.pointerEnd,{signal:n,capture:!0}),window.addEventListener("pointercancel",this.pointerEnd,{signal:n,capture:!0}),window.addEventListener("blur",this.onBlur,i),document.addEventListener("visibilitychange",this.onVisibility,i),t.addEventListener("pointerdown",this.pointerDown,i),t.addEventListener("contextmenu",this.onContextMenu,i),this.mountTouchControls(),this.setEnabled(!1)}setEnabled(t){this.enabled!==t&&this.clear(),this.enabled=t,this.updateTouchControls()}get active(){return this.enabled&&!document.hidden}configure(t){this.settings={...this.settings,...t},this.settings.moveDeadzone=Math.max(0,Math.min(.9,this.settings.moveDeadzone)),this.settings.aimDeadzone=Math.max(0,Math.min(.9,this.settings.aimDeadzone)),this.padMoveSwipe=Pn(),this.padAimSwipe=Pn(),this.moveStick.swipe=Pn(),this.aimStick.swipe=Pn()}clear(){this.keys.clear(),this.actions.clear(),this.mouseButtons=0,this.dashIntent=null,this.specialIntent=null,this.padButtons=null,this.padIndex=null,this.padBlockedButtons.clear(),this.padAimBlocked=!1,this.padMoveSwipe=Pn(),this.padAimSwipe=Pn(),this.pointerActions.clear();for(const t of this.touchButtons.keys())this.releaseTouchButton(t);this.releaseStick(this.moveStick),this.releaseStick(this.aimStick)}dispose(){this.clear(),this.listeners.abort(),this.touchControls.remove()}sample(){if(!this.active)return{moveX:0,moveY:0,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:!1,interact:!1};const t=this.readPad(),e=Oa(Number(this.keys.has("KeyD")||this.keys.has("ArrowRight"))-Number(this.keys.has("KeyA")||this.keys.has("ArrowLeft")),Number(this.keys.has("KeyS")||this.keys.has("ArrowDown"))-Number(this.keys.has("KeyW")||this.keys.has("ArrowUp")),0),n=this.moveStick.pointerId!==null?this.moveStick.vector:e.x||e.y?e:t.move,i=this.aimStick.pointerId!==null,r=i&&(this.aimStick.vector.x!==0||this.aimStick.vector.y!==0);if(i)r&&(this.lastAim=this.aimStick.vector),this.aimMode="stick";else if(t.aim.x||t.aim.y)this.lastAim=t.aim,this.aimMode="stick";else if(this.mouse&&this.aimMode==="mouse"){const u=this.aimAt(this.mouse.x,this.mouse.y);Number.isFinite(u.x)&&Number.isFinite(u.y)&&Math.hypot(u.x,u.y)>.001&&(this.lastAim=u)}let a=!1,o=!1;for(const{hold:u}of this.touchButtons.values())u==="block"&&(a=!0),u==="interact"&&(o=!0);let l=this.dashIntent,c=this.specialIntent;for(const{action:u,dash:d,special:f}of this.pointerActions.values())this.actions.add(u),d&&(l=d),f&&(c=f);const h={moveX:n.x,moveY:n.y,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:i?r:!!(this.mouseButtons&1)||t.attack,block:!!(this.mouseButtons&2)||this.keys.has("KeyQ")||this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||t.block||a,interact:this.keys.has("KeyE")||t.interact||o,dash:this.actions.has("dash"),dashX:l?.direction.x,dashY:l?.direction.y,dashPower:l?.power,special:this.actions.has("special"),specialX:c?.x,specialY:c?.y,reload:this.actions.has("reload"),swap:this.actions.has("swap")};return this.actions.clear(),this.pointerActions.clear(),this.dashIntent=null,this.specialIntent=null,h}readPad(){const t=navigator.getGamepads?.(),e=t&&Array.from(t).find(g=>g?.connected);if(!e)return this.padButtons=null,this.padIndex=null,{move:Br,aim:Br,attack:!1,block:!1,interact:!1};this.padIndex!==e.index&&(this.padButtons=null,this.padIndex=e.index,this.padBlockedButtons.clear(),this.padAimBlocked=!1,this.padMoveSwipe=Pn(),this.padAimSwipe=Pn());const n=e.buttons.map(g=>g.pressed);if(this.padButtons){const g=m=>n[m]&&!this.padButtons?.[m];g(0)&&this.actions.add("dash"),g(2)&&this.actions.add("reload"),g(3)&&this.actions.add("swap"),g(5)&&this.actions.add("special")}else for(const g of[1,4,6,7])n[g]&&this.padBlockedButtons.add(g);const i=e.axes[0]??0,r=e.axes[1]??0,a=(e.axes[2]??0)*(this.settings.invertAimX?-1:1),o=(e.axes[3]??0)*(this.settings.invertAimY?-1:1),l=performance.now(),c=Math.hypot(a,o)<=.26;this.padButtons?(this.detectSwipe(this.padMoveSwipe,i,r,"dash",l),this.detectSwipe(this.padAimSwipe,a,o,"special",l)):(this.padMoveSwipe.armed=Math.hypot(i,r)<=.26,this.padAimSwipe.armed=c,this.padAimBlocked=!c),c&&(this.padAimBlocked=!1),this.padButtons=n;const h=Oa(i,r,this.settings.moveDeadzone),u=Oa(a,o,this.settings.aimDeadzone),d=g=>(n[g]||this.padBlockedButtons.delete(g),!!n[g]&&!this.padBlockedButtons.has(g)),f=d(7),p=d(4),x=d(6);return{move:h,aim:u,attack:f||!this.padAimBlocked&&Math.hypot(u.x,u.y)>.22,block:p||x,interact:d(1)}}keyDown=t=>{if(!this.active||Q_(t.target)||t.ctrlKey||t.metaKey||t.altKey||(t.code==="Space"||t.code==="Tab")&&J_(t.target))return;const e=j_[t.code];e&&(t.preventDefault(),t.repeat||this.actions.add(e)),K_.has(t.code)&&(t.preventDefault(),this.keys.add(t.code))};keyUp=t=>{this.keys.delete(t.code)};pointerDown=t=>{!this.active||t.pointerType==="touch"||t.button!==0&&t.button!==2||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons|=t.button===0?1:2)};pointerMove=t=>{if(this.active){if(this.moveStick.pointerId===t.pointerId){this.moveTouchStick(this.moveStick,"dash",t);return}if(this.aimStick.pointerId===t.pointerId){this.moveTouchStick(this.aimStick,"special",t);return}t.pointerType!=="touch"&&(t.target!==this.surface&&this.mouseButtons===0||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons&=t.buttons))}};pointerEnd=t=>{t.type==="pointercancel"&&this.pointerActions.delete(t.pointerId),this.releaseTouchButton(t.pointerId),this.moveStick.pointerId===t.pointerId&&this.releaseStick(this.moveStick),this.aimStick.pointerId===t.pointerId&&this.releaseStick(this.aimStick),t.pointerType!=="touch"&&(this.mouseButtons&=t.buttons)};observePointer=t=>{t.pointerType==="touch"&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};onPointerCapability=t=>{t.matches&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};updateTouchControls(){this.touchControls.hidden=!this.active||!this.hasTouch,this.touchControls.classList.toggle("is-active",this.active),this.touchControls.classList.toggle("has-touch",this.hasTouch)}onContextMenu=t=>{this.active&&t.preventDefault()};onBlur=()=>{this.clear()};onVisibility=()=>{this.clear(),this.updateTouchControls()};buttons=new Map;updateHud(t,e,n,i,r,a,o){const l=this.buttons,c=l.get("special");c.dataset.weapon!==e&&(c.innerHTML=Mi(e),c.dataset.weapon=e),c.setAttribute("aria-label",o),c.dataset.tier=String(n),c.dataset.ready=n?"yes":"no",l.get("interact").dataset.ready=t?"yes":"no",l.get("swap").dataset.ready=i?"yes":"no",l.get("block").dataset.ready=e==="none"?"no":"yes",this.moveStick.element.style.setProperty("--ready",Math.round(r*360)+"deg"),this.aimStick.element.style.setProperty("--ready",Math.round(a*360)+"deg")}mountTouchControls(){this.touchControls.className="touch-controls";const t=document.createElement("div");t.className="touch-actions";const e=[["special","Special"],["block","Block"],["interact","Använd"],["swap","Byt vapen"]];for(const[n,i]of e){const r=document.createElement("button");r.type="button",r.dataset.action=n,r.setAttribute("aria-label",i),r.innerHTML=Mi(n==="special"?"katana":n),this.buttons.set(n,r);const a=this.listeners.signal;r.addEventListener("pointerdown",o=>{if(r.dataset.ready==="no"||!this.active||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault();const l=n==="block"||n==="interact"?n:void 0;this.touchButtons.set(o.pointerId,{element:r,hold:l}),n!=="block"&&n!=="interact"&&this.pointerActions.set(o.pointerId,{action:n}),Uu(r,o.pointerId)},{signal:a}),r.addEventListener("lostpointercapture",o=>{this.touchButtons.get(o.pointerId)?.element===r&&(this.pointerActions.delete(o.pointerId),this.releaseTouchButton(o.pointerId))},{signal:a}),r.addEventListener("click",o=>{!this.active||o.detail!==0||n==="block"||n==="interact"||this.actions.add(n)},{signal:a}),t.append(r)}this.bindStick(this.moveStick),this.bindStick(this.aimStick),this.touchControls.addEventListener("contextmenu",this.onContextMenu,{signal:this.listeners.signal}),this.touchControls.append(this.moveStick.element,t,this.aimStick.element),this.surface.parentElement?.append(this.touchControls)}bindStick(t){const e=this.listeners.signal;t.element.addEventListener("pointerdown",n=>{!this.active||t.pointerId!==null||n.pointerType==="mouse"||(n.preventDefault(),t.pointerId=n.pointerId,t.origin={x:n.clientX,y:n.clientY},Uu(t.element,n.pointerId),t.element.classList.add("is-held"))},{signal:e}),t.element.addEventListener("lostpointercapture",n=>{t.pointerId===n.pointerId&&(this.pointerActions.delete(n.pointerId),this.releaseStick(t))},{signal:e})}moveTouchStick(t,e,n){const i=Math.max(28,t.element.clientWidth*.39),r=(n.clientX-t.origin.x)/i,a=(n.clientY-t.origin.y)/i,o=e==="special",l=Oa(r,a,o?this.settings.aimDeadzone:this.settings.moveDeadzone),c=o&&this.settings.invertAimX?-1:1,h=o&&this.settings.invertAimY?-1:1;t.vector={x:l.x*c,y:l.y*h},t.element.style.setProperty("--stick-x",`${l.x*i}px`),t.element.style.setProperty("--stick-y",`${l.y*i}px`),!(o&&this.settings.buttonSpecial)&&this.detectSwipe(t.swipe,r*c,a*h,e,n.timeStamp,n.pointerId)}detectSwipe(t,e,n,i,r,a){const o=Math.hypot(e,n);if(!this.settings.swipes||!Z_(t,o,r))return;const l={x:e/o,y:n/o},c={action:i};if(i==="dash"){const h=1-(r-t.started)/145,u=Math.min(1,(o-.86)/.65);c.dash={direction:l,power:.76+.22*h+.3*u}}else c.special=l;if(a!==void 0){this.pointerActions.set(a,c);return}c.dash&&(this.dashIntent=c.dash),c.special&&(this.specialIntent=c.special),this.actions.add(i)}releaseTouchButton(t){const e=this.touchButtons.get(t);e&&(this.touchButtons.delete(t),Nu(e.element,t))}releaseStick(t){const e=t.pointerId;t.pointerId=null,t.vector=Br,t.swipe=Pn(),t.element.classList.remove("is-held"),t.element.style.setProperty("--stick-x","0px"),t.element.style.setProperty("--stick-y","0px"),e!==null&&Nu(t.element,e)}}const e1={build:"Byggplan",arsenal:"Arsenal",character:"Liv",pets:"Följeslagare",journal:"Journal"},zr={wood:"Trä",stone:"Sten",ore:"Malm",scrap:"Skrot",essence:"Essens"},n1={hearth:"Röj gläntan och bygg en lägereld.",home:"Bygg Livs stuga med ett tak över bädden.",forge:"Tillverka vapen, delar och runor.",shop:"Byt förnödenheter med återvändande expeditioner.",questboard:"Samla fältrapporter och förbered nästa uppdrag.",stash:"Förvara material och utrustning inför nästa försök.",hatchery:"Kläck ägg och låt dina följeslagare växa.",ripperdoc:"Förbered Liv för svårare expeditioner med teknologi."},i1={dash:"Förbättra utrymmet för snabba undanmanövrer.",counter:"Gör den tajmade pareringen till ett offensivt verktyg.","dual-wield":"Öppna vägen till ett snabbare avståndsbygge.",finisher:"Öppna ett avslut när fiendens balans bryts."},Ba={strength:"Styrka",agility:"Smidighet",vitality:"Uthållighet",precision:"Precision"},wr={melee:"Närstrid",ranged:"Distans",armor:"Skydd"},s1={prism:"PRS",frost:"FRS",edge:"EGG",guard:"PAR",sheath:"SLD",muzzle:"EKO",katana:"KAT",pistol:"PST",shotgun:"HAG",machinegun:"KSP",launcher:"RKT",armor:"VST","ember-rune":"ELD","frost-rune":"IS",optic:"SIK",magazine:"MAG",barrel:"PIP",wrap:"LIN"},Hd="noll.loadout.ammo",Er=60,Xs={standard:{label:"Standard",description:"Vanliga projektiler med vapnets grundegenskaper."},hollow:{label:"Hålspets",description:"Högre skada mot lätt skyddade mål."},dumdum:{label:"Dumdum",description:"Mer balansskada mot oskyddade mål och sämre verkan mot rustning."},armor:{label:"Pansarbrytande",description:"Tränger igenom mål och kringgår tung rustning."},ice:{label:"Is",description:"Saktar ner träffade mål."},fire:{label:"Eld",description:"Antänder träffade mål."},poison:{label:"Gift",description:"Orsakar skada över tid."},electric:{label:"Elektrisk",description:"Laddar träffen med elektricitet."}};function uc(s){return typeof s=="string"&&Object.hasOwn(Xs,s)}function r1(){try{const s=JSON.parse(localStorage.getItem(Hd)??"{}");return!s||typeof s!="object"||Array.isArray(s)?{}:Object.fromEntries(Object.entries(s).filter(t=>uc(t[1])))}catch{return{}}}function xn(s){return Object.keys(s)}function Tt(s,t="",e=""){const n=document.createElement(s);return t&&(n.className=t),e&&(n.textContent=e),n}function Ci(s){return xn(zr).filter(t=>(s[t]??0)>0).map(t=>`${s[t]} ${zr[t].toLocaleLowerCase("sv-SE")}`).join(" · ")}function gn(s,t=""){const e=Tt("section","hideout-section");return e.append(Tt("h3","",s)),t&&e.append(Tt("p","hideout-muted",t)),e}function sn(s,t,e="ready"){const n=Tt("article","hideout-item");n.dataset.state=e;const i=Tt("div");i.append(Tt("strong","",s),Tt("span","hideout-detail",t));const r=Tt("div","hideout-actions");return n.append(i,r),{view:n,text:i,actions:r}}class a1{root;progression;onChange;station="hearth";activeTab="build";message="";selectedItem="";inventoryPage=0;ammoByItem=r1();constructor(t,e,n){this.root=t,this.progression=e,this.onChange=n,t.classList.add("hideout-panel")}visit(t){this.station=t,this.select(t==="hatchery"?"pets":t==="ripperdoc"||t==="home"?"character":t==="hearth"||t==="questboard"?"journal":"arsenal"),this.root.scrollTop=0}select(t){this.activeTab=t,this.message="",this.render()}activeAmmo(){const t=this.progression.state.inventory.equipped.ranged,e=t?this.ammoByItem[t]:void 0;return uc(e)?e:"standard"}selectAmmo(t,e){this.ammoByItem[t]=e;try{localStorage.setItem(Hd,JSON.stringify(this.ammoByItem))}catch{}this.message=`${Xs[e].label} laddad för nästa expedition.`,this.onChange?.(),this.render()}render(){const t=document.activeElement instanceof HTMLElement&&this.root.contains(document.activeElement)?document.activeElement.dataset.campAction:void 0,e=Tt("nav","hideout-nav");e.setAttribute("aria-label","Fristaden");const n={hearth:["journal","character","build"],questboard:["journal","build"],home:["character","arsenal"],hatchery:["pets"],forge:["arsenal"],shop:["arsenal"],stash:["arsenal"],ripperdoc:["character"]};for(const a of n[this.station]){const o=Tt("button","hideout-tab",e1[a]);o.type="button",o.dataset.campAction=`tab-${a}`,o.setAttribute("aria-pressed",String(this.activeTab===a)),o.addEventListener("click",()=>this.select(a)),e.append(o)}const i=Tt("p","hideout-status",this.message);i.setAttribute("role","status");const r={build:()=>this.renderBuild(),arsenal:()=>this.renderArsenal(),character:()=>this.renderCharacter(),pets:()=>this.renderPets(),journal:()=>this.renderJournal()};if(this.root.replaceChildren(e,this.renderResources(),i,r[this.activeTab]()),t){const a=Array.from(this.root.querySelectorAll("[data-camp-action]")).find(o=>o.dataset.campAction===t);a&&!a.hasAttribute("disabled")&&a.focus({preventScroll:!0})}}action(t,e,n,i=!1,r=""){const a=Tt("button","hideout-action",e);return a.type="button",a.dataset.campAction=t,a.disabled=i,a.addEventListener("click",()=>{try{const o=n(),l=o!==!1&&o!==null&&!(typeof o=="object"&&o!==null&&"ok"in o&&o.ok===!1);this.message=l?r:"Handlingen kan inte genomföras ännu.",l&&this.onChange?.()}catch(o){this.message=o instanceof Error?o.message:"Handlingen kunde inte genomföras."}this.render()}),a}canPay(t){return xn(zr).every(e=>this.progression.state.resources[e]>=(t[e]??0))}renderResources(){const t=Tt("div","hideout-inventory");t.setAttribute("aria-label","Material i förrådet");for(const e of xn(zr)){const n=Tt("div","hideout-resource");n.append(Tt("span","",zr[e]),Tt("b","",String(this.progression.state.resources[e]))),t.append(n)}return t}renderBuild(){const t=Tt("div"),e=gn("Byggprojekt","Gå till den gyllene markeringen på tomten och håll in handen för att bygga."),n=Tt("div","hideout-list");for(const i of xn(Sn)){const r=this.progression.buildInfo(i),a=r.blockedBy.length>0,o=!a&&this.canPay(r.cost),l=r.completed?"I drift":a?`${n1[i]} Först ${r.blockedBy.map(u=>Sn[u].label.toLocaleLowerCase("sv-SE")).join(", ")}.`:`${r.next??"Bygg"}${Ci(r.cost)?` · ${Ci(r.cost)}`:""}`,c=sn(r.label,l,r.completed?"done":o?"ready":"locked"),h=Tt("div","hideout-construction");h.setAttribute("aria-label",`${r.phase} av ${Sn[i].phases.length} delsteg`);for(let u=0;u<Sn[i].phases.length;u+=1){const d=Tt("span");d.dataset.built=String(u<r.phase),h.append(d)}c.text.append(h),n.append(c.view)}return e.append(n),t.append(e),t}renderCharacter(){const t=Tt("div"),e=this.progression.state.hero,n=gn(`Liv · nivå ${e.level}`,`${e.rarity} · ${e.xp} XP · ${e.attributePoints} attributpoäng`),i=Tt("div","hideout-attributes");for(const c of xn(Ba)){const h=c,u=sn(Ba[h],String(e.attributes[h]));u.actions.append(this.action(`attribute-${h}`,"+",()=>this.progression.spendAttribute(h),e.attributePoints<1,`${Ba[h]} ökade.`)),u.actions.firstElementChild?.setAttribute("aria-label",`Höj ${Ba[h].toLocaleLowerCase("sv-SE")}`),i.append(u.view)}n.append(i);const r=gn("Färdighetsträd",`${e.skillPoints} färdighetspoäng`);for(const c of xn(Ks)){const h=Ks[c],u=e.skills.includes(c),d=h.requires.filter(x=>!e.skills.includes(x)),f=d.length?` · Först ${d.map(x=>Ks[x].label).join(", ")}`:"",p=sn(h.label,u?"Upplåst":`${i1[c]} · ${h.cost} poäng${f}`,u?"done":d.length?"locked":"ready");u||p.actions.append(this.action(`skill-${c}`,"Lär dig",()=>this.progression.learnSkill(c),e.skillPoints<h.cost||!!d.length,`${h.label} upplåst.`)),r.append(p.view)}t.append(n,r);const a=Ze.indexOf(e.rarity)+1;if(a<Ze.length){const c=a*4,h=(a+1)*2,u=gn("Minnesresonans",`Nästa steg ${Ze[a]} · Nivå ${h} · ${c} essens`);u.append(this.action("ascend-hero","Stärk resonansen",()=>this.progression.ascendHero(),e.level<h||!this.canPay({essence:c}),"Minnesresonansen har stärkts.")),t.append(u)}const o=this.progression.buildInfo("ripperdoc").completed,l=gn("Implantatklinik",o?"Installera teknik för nästa expedition.":"Bygg implantatkliniken för att installera teknik.");if(o)for(const c of xn(Vr)){const h=Vr[c],u=e.implants.includes(c),d=sn(h.label,u?h.description:`${h.description} · ${Ci(h.cost)}`,u?"done":this.canPay(h.cost)?"ready":"locked");u||d.actions.append(this.action(`implant-${c}`,"Installera",()=>this.progression.installImplant(c),!this.canPay(h.cost),`${h.label} installerad.`)),l.append(d.view)}return this.station==="ripperdoc"&&t.replaceChildren(l),t}renderJournal(){const t=this.progression.state.stats,e=gn("Uppdrag","Fynd och profilpoäng följer med till nästa expedition.");for(const i of xn(Hr)){const r=Hr[i],a=this.progression.state.claimed.includes(i),o=this.progression.questReady(i),l=i==="hunt"?" · "+Math.min(5,this.progression.state.wings)+"/5":"",c=sn(r.title,r.goal+l+" · "+Ci(r.reward),a?"done":o?"ready":"locked");a?c.actions.append(Tt("strong","","✓")):o&&c.actions.append(this.action("quest-"+i,"Hämta belöning",()=>this.progression.claimQuest(i),!1,"Belöning hämtad.")),e.append(c.view)}if(this.station==="questboard"){const i=gn("Signalarkiv","Lås upp ett nytt kraftkort för 3 essens. Ett starkare fynd ger fler startranger. Varje kraft kan upptäckas en gång."),r=Tt("div","odds");for(const[a,o]of[["Common",40],["Uncommon",28],["Rare",18],["Epic",9],["Legendary",4],["Mythical",1]]){const l=Tt("span","",a+" "+o+" %");l.dataset.rarity=a.toLowerCase(),r.append(l)}i.append(r);for(const a of this.progression.state.research){const o=Tt("div","archive-reveal",(a.id==="rift"?"Gravitationsbrunn":"Polstjärna")+" · "+a.rarity);o.dataset.rarity=a.rarity.toLowerCase(),i.append(o)}this.progression.state.research.length<2&&i.append(this.action("discover","Avkoda · 3 essens",()=>this.progression.research(Math.random()),!this.canPay({essence:3}),"Kraftkortet finns nu i expeditionens kortlek.")),e.prepend(i)}const n=this.progression.buildInfo("questboard").completed;if(this.progression.state.signals>0){const i=gn("Röstminne · Sera","”Jag ställde två koppar vid elden varje kväll. Den ena blev alltid kall. I natt var den tom när jag vaknade.”");i.classList.add("memory"),e.append(i)}return e.append(sn("En signal under Salisbury",n?"Välj nästa expedition när du har förberett utrustningen.":"Färdigställ uppdragstavlan vid lägret.",n?"ready":"locked").view,sn("Dödsfall",String(t.deaths)).view,sn("Extraktioner",String(t.extractions)).view,sn("Kartsegrar",String(t.victories)).view,sn("Endless",this.progression.state.milestones.length?`Säkrade minuter ${this.progression.state.milestones.join(", ")}`:"Inga milstolpar säkrade").view),e}renderArsenal(){const t=Tt("div");this.progression.state.inventory;const e=this.station==="forge"&&this.progression.buildInfo("forge").completed,n=this.renderEquipment(),i=this.renderInventory(e),r=gn("Smedja",e?"Välj ett recept.":"Färdigställ smedjan innan du kan tillverka och bearbeta utrustning.");if(e)for(const l of xn(ge)){const c=ge[l],h=this.canPay(c.cost),u=sn(c.label,Ci(c.cost),h?"ready":"locked");u.actions.append(this.action(`forge-${l}`,"Tillverka",()=>this.progression.forge(l),!h,`${c.label} tillverkad.`)),r.append(u.view)}const a=this.progression.buildInfo("shop").completed,o=gn("Handelsbod",a?"Byt material i disken.":"Bygg handelsboden för att börja handla.");if(a)for(const l of xn(Za)){const c=Za[l],h=this.canPay(c.cost),u=sn(c.label,`${Ci(c.gain)} för ${Ci(c.cost)}`,h?"ready":"locked");u.actions.append(this.action(`trade-${l}`,"Byt",()=>this.progression.trade(l),!h,"Material lagt i förrådet.")),o.append(u.view)}return this.station==="shop"?t.append(o):(t.append(n,i),e&&t.append(r)),t}inspectItem(t){const n=this.progression.state.inventory.items.findIndex(i=>i.id===t);n<0||(this.selectedItem=this.selectedItem===t?"":t,this.inventoryPage=Math.floor(n/Er),this.message="",this.render())}renderEquipment(){const t=this.progression.state.inventory,e=gn("Utrustad"),n=Tt("div","hideout-equipment");for(const o of xn(wr)){const l=t.items.find(h=>h.id===t.equipped[o]);if(!l){const h=Tt("div","hideout-slot hideout-slot-empty");h.append(Tt("span","",wr[o]),Tt("strong","","Tom plats")),n.append(h);continue}const c=Tt("button","hideout-slot");c.type="button",c.dataset.campAction=`slot-${o}`,c.dataset.rarity=l.rarity.toLowerCase(),c.setAttribute("aria-pressed",String(this.selectedItem===l.id)),c.setAttribute("aria-label",`${wr[o]}, ${ge[l.kind].label}, ${l.rarity}`),c.append(Tt("span","",wr[o]),Tt("strong","",ge[l.kind].label)),c.addEventListener("click",()=>this.inspectItem(l.id)),n.append(c)}const i=Tt("div","paper-doll"),r=Tt("div","doll-portrait");r.setAttribute("aria-label","Liv"),i.append(r,n),e.append(i,Tt("p","hideout-muted","Dra föremål till en plats eller välj dem i ryggsäcken. Ditt distansvapen dyker upp i första kortvalet."));for(let o=0;o<n.children.length;o++){const l=n.children[o];l.dataset.equip=xn(wr)[o]}const a=t.equipped.ranged;if(a){const o=this.activeAmmo(),l=Tt("div","hideout-ammo"),c=this.pick("Ammunition till distansvapnet",xn(Xs).map(d=>({id:d,label:Xs[d].label})));c.id="hideout-ammo-select",c.dataset.campAction="ammo",c.value=o,c.addEventListener("change",()=>{uc(c.value)&&this.selectAmmo(a,c.value)});const h=Tt("label","","Ammunition");h.htmlFor=c.id;const u=Tt("p","hideout-muted",Xs[o].description);u.id="hideout-ammo-description",c.setAttribute("aria-describedby",u.id),l.append(h,c,u),e.append(l)}return e}renderInventory(t){const e=this.progression.state.inventory,n=e.items.length,i=Math.max(1,Math.ceil(n/Er));this.inventoryPage=Math.min(this.inventoryPage,i-1);const r=this.inventoryPage*Er,a=e.items.slice(r,r+Er),o=new Set(Object.values(e.equipped)),l=gn("Ryggsäck",`${n} föremål`),c=Tt("div","hideout-pack");c.setAttribute("aria-label","Ryggsäck, tio kolumner och sex rader");for(let u=0;u<Er;u+=1){const d=a[u];if(!d){const x=Tt("span","hideout-pack-empty");x.setAttribute("aria-hidden","true"),c.append(x);continue}const f=Tt("button","hideout-pack-cell",s1[d.kind]);f.type="button",f.innerHTML=Mi(d.kind),f.dataset.item=d.id,this.drag(f,d),f.dataset.campAction=`item-${d.id}`,f.dataset.rarity=d.rarity.toLowerCase(),f.dataset.equipped=String(o.has(d.id)),f.setAttribute("aria-pressed",String(this.selectedItem===d.id));const p=`${ge[d.kind].label}, ${d.rarity}, nivå ${d.level}${o.has(d.id)?", utrustad":""}`;f.title=p,f.setAttribute("aria-label",p),f.addEventListener("click",()=>this.inspectItem(d.id)),c.append(f)}if(l.append(c),i>1){const u=Tt("div","hideout-actions"),d=f=>{this.inventoryPage+=f,this.selectedItem=""};u.append(this.action("inventory-prev","Föregående",()=>d(-1),this.inventoryPage===0),Tt("span","hideout-muted",`${this.inventoryPage+1} / ${i}`),this.action("inventory-next","Nästa",()=>d(1),this.inventoryPage>=i-1)),l.append(u)}const h=a.find(u=>u.id===this.selectedItem);if(h){const u=o.has(h.id),d=`${h.rarity} · Tier ${h.tier} · Nivå ${h.level}${u?" · Utrustad":""}`,f=sn(ge[h.kind].label,d,u?"done":"ready");f.view.dataset.rarity=h.rarity.toLowerCase(),l.append(f.view,this.renderItemActions(h,t,u))}return l}drag(t,e){t.addEventListener("pointerdown",n=>{if(n.button!==0)return;const{clientX:i,clientY:r,pointerId:a}=n,o=new AbortController,l={signal:o.signal};let c;const h=()=>{o.abort(),c?.remove()};t.setPointerCapture?.(a),t.addEventListener("pointermove",u=>{if(u.pointerId!==a||Math.hypot(u.clientX-i,u.clientY-r)<8)return;c||(c=Tt("div","drag-icon"),c.innerHTML=Mi(e.kind),document.body.append(c)),c.style.transform="translate("+u.clientX+"px,"+u.clientY+"px) translate(-50%,-50%)";const d=this.root.getBoundingClientRect();u.clientY<d.top+54&&(this.root.scrollTop-=14),u.clientY>d.bottom-54&&(this.root.scrollTop+=14)},l),t.addEventListener("pointerup",u=>{if(u.pointerId!==a||(h(),!c))return;const d=document.elementFromPoint(u.clientX,u.clientY)?.closest("[data-equip],[data-item]");if(!d||!this.root.contains(d))return;const f=ge[e.kind].slot,p=d.dataset.item??this.progression.state.inventory.equipped[d.dataset.equip],x=f===d.dataset.equip?this.progression.equip(e.id):this.station==="forge"&&p&&(f==="rune"?this.progression.socketRune(p,e.id):f!=="melee"&&f!=="ranged"&&f!=="armor"&&this.progression.attachMod(p,f,e.id));this.message=x?"Utrustningen är uppdaterad.":"Föremålet passar inte här.",this.render()},l),t.addEventListener("lostpointercapture",h,l),t.addEventListener("pointercancel",h,l)})}renderItemActions(t,e,n){const i=Tt("div","hideout-item-options"),r=Tt("div","hideout-actions"),a=ge[t.kind],o=["melee","ranged","armor"].includes(a.slot);if(o&&r.append(this.action(`equip-${t.id}`,"Utrusta",()=>this.progression.equip(t.id),n,`${a.label} utrustad.`)),!e)return i.append(r),i;r.append(this.action(`upgrade-${t.id}`,`Uppgradera · ${t.level+1} skrot`,()=>this.progression.upgradeItem(t.id),t.level>=t.tier*3||!this.canPay({scrap:t.level+1}),"Föremålet fick en ny nivå."),this.action(`ascend-${t.id}`,`Höj tier · ${Ci({ore:t.tier*3,essence:t.tier*2})}`,()=>this.progression.ascendItem(t.id),t.level<t.tier*3||t.tier>=5||!this.canPay({ore:t.tier*3,essence:t.tier*2}),"Föremålet har nått nästa tier.")),i.append(r);const l=this.progression.state.inventory.items,c=this.mountedIds(),h=l.filter(x=>x.id!==t.id&&x.kind===t.kind&&x.tier===t.tier&&x.rarity===t.rarity&&!c.has(x.id)&&!Object.values(this.progression.state.inventory.equipped).includes(x.id)),u=Ze[Ze.indexOf(t.rarity)+1];if(h.length&&u){const x=this.pick("Välj förbrukad kopia",h.map((m,M)=>({id:m.id,label:`${a.label} ${M+1} · Nivå ${m.level}`}))),g=Tt("div","hideout-actions");g.append(x,this.action(`merge-${t.id}`,`Slå ihop · ${u}`,()=>this.progression.mergeItems(t.id,x.value),!1,"Kopiorna förenades.")),i.append(g)}const d=l.filter(x=>ge[x.kind].slot==="rune"&&!c.has(x.id)),f=l.find(x=>x.id===t.runeId);if(f&&i.append(this.action(`unsocket-${t.id}`,`Ta loss ${ge[f.kind].label}`,()=>this.progression.socketRune(t.id),!1,"Runan ligger nu lös i förrådet.")),d.length&&o){const x=this.pick("Välj runa",d.map(m=>({id:m.id,label:`${ge[m.kind].label} · ${m.rarity}`}))),g=Tt("div","hideout-actions");g.append(x,this.action(`socket-${t.id}`,"Sätt i runa",()=>this.progression.socketRune(t.id,x.value),!1,"Runan är infattad.")),i.append(g)}const p={sight:"Sikte · mindre spridning",barrel:"Pipa · +12 % skada",magazine:"Magasin · +4 kapacitet",muzzle:"Ekomynning · +12 % hastighet",guard:"Parerplåt · +10 liv",sheath:"Vindslida · längre dash",wrap:"Lindning · +12 % hastighet",edge:"Runegg · +12 % skada"};for(const x of a.mods??[]){i.append(Tt("small","hideout-muted",(t.mods[x]?"◆ ":"◇ ")+p[x]));const g=l.find(S=>S.id===t.mods[x]),m=l.filter(S=>ge[S.kind].slot===x&&!c.has(S.id)),M=Tt("div","hideout-actions");if(g&&M.append(this.action(`detach-${t.id}-${x}`,`Ta loss ${ge[g.kind].label}`,()=>this.progression.attachMod(t.id,x),!1,"Delen ligger nu lös i förrådet.")),m.length){const S=this.pick("Välj kompatibel del",m.map(y=>({id:y.id,label:ge[y.kind].label})));M.append(S,this.action(`attach-${t.id}-${x}`,"Montera",()=>this.progression.attachMod(t.id,x,S.value),!1,"Delen monterades."))}M.childElementCount&&i.append(M)}if(!n&&!c.has(t.id)){const x=Tt("details","hideout-salvage");x.append(Tt("summary","","Bryt ned föremålet"),Tt("p","hideout-muted",`${a.label} förbrukas och blir material.`)),x.append(this.action(`salvage-${t.id}`,"Bekräfta nedbrytning",()=>this.progression.salvageItem(t.id),!1,"Material lagt i förrådet.")),i.append(x)}return i}mountedIds(){const t=new Set;for(const e of this.progression.state.inventory.items){e.runeId&&t.add(e.runeId);for(const n of Object.values(e.mods))t.add(n)}return t}pick(t,e){const n=Tt("select","hideout-select");n.setAttribute("aria-label",t);for(const i of e){const r=Tt("option","",i.label);r.value=i.id,n.append(r)}return n}renderPets(){const t=this.progression.state.pets,e=this.progression.buildInfo("hatchery").completed,n=gn("Djurhuset",e?"Sköt om djuren och välj vem som följer med ut.":"Bygg ett djurhus för att ta hand om dina fynd.");t.length||n.append(Tt("p","hideout-empty","Inga ägg ännu. Skaffa essens under en expedition."));for(const i of t)n.append(this.renderPet(i,e));if(e){const i=Tt("div","hideout-actions"),r=this.progression.state.resources.essence<1;i.append(this.action("egg-mossling","Kalkrävsägg · 1 essens",()=>this.progression.findEgg("mossling"),r,"Kalkrävsägget ligger i djurhuset."),this.action("egg-sparkwing","Gnisterägg · 1 essens",()=>this.progression.findEgg("sparkwing"),r,"Gnisterägget ligger i djurhuset.")),n.append(i)}return n}renderPet(t,e){const n=t.species==="mossling"?"Kalkräv":"Gnistervinge",i={egg:"Ägg",juvenile:"Unge",adult:"Vuxen"},r={home:"Vila",patrol:"Patrull",expedition:"Expedition"},a=sn(n,[i[t.stage],r[t.assignment]].filter(Boolean).join(" · "),t.assignment==="expedition"?"done":"ready");if(e){const o=this.progression.state.resources.essence;if(t.stage!=="adult"){const l=t.stage==="egg"?"Kläck · 1 essens":"Mata · 1 essens";a.actions.append(this.action(`care-${t.id}`,l,()=>this.progression.petCare(t.id),o<1,`${n} växte.`))}if(t.stage==="adult"){const l=[{id:"home",label:"Vila"},{id:"patrol",label:"Patrull"},{id:"expedition",label:"Expedition"}],c=this.progression.state.pets.some(u=>u.id!==t.id&&u.assignment==="expedition");for(const u of l){const d=t.assignment===u.id||u.id==="expedition"&&c;a.actions.append(this.action(`pet-${t.id}-${u.id}`,u.label,()=>this.progression.assignPet(t.id,u.id),d,`${n} tilldelad ${u.label.toLocaleLowerCase("sv-SE")}.`))}const h=this.progression.state.pets.filter(u=>u.stage==="adult"&&u.species===t.species&&u.id!==t.id&&u.assignment==="home");if(h.length&&t.assignment==="home"){const u=this.pick("Välj förälder",h.map((d,f)=>({id:d.id,label:`${n} ${f+1}`})));a.actions.append(u,this.action(`breed-${t.id}`,"Avla · 3 essens",()=>this.progression.breedPets(t.id,u.value),o<3,"Ett nytt ägg har lagts till."))}}}return a.view}}const o1={salisbury:{sky:1124133,ground:4215621,stone:8884871,forest:3560778,glow:8978400,sun:11530971,fill:11912902,fog:.022},quarry:{sky:1581348,ground:4999488,stone:9536633,forest:5260349,glow:16761736,sun:15192746,fill:10267071,fog:.027},vault:{sky:1122090,ground:2702661,stone:4610915,forest:3491415,glow:8060888,sun:10668259,fill:9219008,fog:.026},gobekli:{sky:3286815,ground:7493443,stone:10390120,forest:5457706,glow:16763010,sun:16765094,fill:12497060,fog:.02},desert:{sky:3217964,ground:6961990,stone:10580081,forest:4861261,glow:16755363,sun:16759950,fill:12101082,fog:.022},antarctica:{sky:1188914,ground:6458003,stone:6715008,forest:3497328,glow:10155519,sun:14020607,fill:10275071,fog:.02},hollow:{sky:1053478,ground:3487823,stone:5395060,forest:3486553,glow:11377663,sun:10140414,fill:10785256,fog:.022},hideout:{sky:2438964,ground:5398597,stone:7238756,forest:3558448,glow:16170881,sun:16766353,fill:11061964,fog:.019}};function qa(s){let t=s>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function rs(s,t){const e=zi.smoothstep(Math.hypot(s,t),28,42);return-.035+(Math.sin(s*.19)*.42+Math.sin(t*.25+s*.08)*.28+Math.cos(s*.31-t*.23)*.13)*e}function hl(s){const t=qa(s),e=new cn(1,1,1,6,8,6),n=e.getAttribute("position"),i=new Float32Array(n.count*3),r=t()*6;for(let a=0;a<n.count;a++){const o=n.getX(a),l=n.getY(a),c=n.getZ(a),h=Math.sin(o*9+l*14+c*6+r),u=Math.sin(o*53+l*27-c*17+r),f=1-Math.pow(Math.abs(o)*2*Math.abs(l)*2*Math.abs(c)*2,1.15)*.22+h*.048+u*.021;n.setXYZ(a,o*f+.065*l,l*f+.024*Math.cos(o*10+c*6),c*f-.075*l);const p=.8+.14*h+.09*u+l*.2;i.set([p*.97,p,p*.94],a*3)}return e.setAttribute("color",new Xe(i,3)),e.computeVertexNormals(),e}function l1(s){const e=new Uint8Array(65536);for(let i=0;i<128;i++)for(let r=0;r<128;r++){const a=r/128*Math.PI*2,o=i/128*Math.PI*2,c=221+Math.sin(a*3+o*5+Math.cos(o*8))*Math.cos(o*9-a*7)*20-s()*31;e.set([c,c,c,255],(r+i*128)*4)}const n=new Nc(e,128,128);return n.wrapS=n.wrapT=Qa,n.repeat.set(28,28),n.magFilter=ze,n.minFilter=Oi,n.generateMipmaps=!0,n.needsUpdate=!0,n}function c1(s,t){const e=new lr(150,150,170,170);e.rotateX(-Math.PI/2);const n=e.getAttribute("position"),i=new Float32Array(n.count*3),r=new lt(s.ground),a=r.clone().multiplyScalar(1.28),o=r.clone().lerp(new lt(7693655),.29),l=new lt;for(let u=0;u<n.count;u++){const d=n.getX(u),f=n.getZ(u),p=Math.hypot(d,f),x=Math.sin(d*.3+f*.109)*Math.sin(f*.25-d*.17),g=Math.max(0,1-Math.abs(d+Math.sin(f*.14)*2.7)/3.5)*.65,m=Math.max(0,1-Math.abs(p-10.1)/1.95)*.45;l.copy(r).lerp(a,.43+x*.34).lerp(o,Math.max(g,m)).multiplyScalar(.78+t()*.29),i.set([l.r,l.g,l.b],u*3),n.setY(u,rs(d,f))}e.setAttribute("color",new Xe(i,3)),e.computeVertexNormals();const c=l1(t),h=new Yt(e,new he({vertexColors:!0,map:c,bumpMap:c,bumpScale:.08,roughness:.97}));return h.receiveShadow=!0,h}function h1(){const s=new us(1,1),t=s.getAttribute("position");for(let e=0;e<t.count;e++){const n=t.getX(e),i=t.getY(e),r=t.getZ(e),a=1+Math.sin(n*21-r*13+i*15)*.18;t.setXYZ(e,n*a,i*a,r*a)}return s.computeVertexNormals(),s}const u1=4,dc=12,ul=128,d1={tree:[8957776,11975030,13280617],crystal:[11967487,8813311,15194623],rock:[9669237,11905419,6973530]};function Cn(s){return Math.max(-dc,Math.min(dc,Math.floor(s/u1)))}function dl(s,t){return s+t*(dc*2+1)}class f1{root=new ue;campStructures=new ue;capsule=new ue;construction=[];buildingProgress={};time=0;water=[];emitters=[];motes;biome;scenery=new Map;shakenTrees=new Set;trunkMesh;crownMesh;debrisMesh;debris=Array.from({length:ul},()=>({life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,spin:0,size:0,color:0,leaf:!1}));debrisCursor=0;debrisActive=0;debrisRandom=qa(25);matrix=new Zt;debrisTransform=new Me;debrisColor=new lt;scene;constructor(t){this.scene=t,this.scene.add(this.root),this.setBiome("salisbury")}setBiome(t,e=1933){if(this.biome===t&&e===this.root.userData.seed)return;this.clear(),this.biome=t,this.root.userData.seed=e;const n=o1[t],i=qa(e);this.debrisRandom=qa(e^8337828),this.scene.background=new lt(n.sky),this.scene.fog=new Uc(n.sky,n.fog),this.root.add(new Rm(n.fill,2303276,1.78));const r=new Jo(n.sun,t==="hideout"?2.55:2.1);r.position.set(-15,23,-10),r.castShadow=!0,r.shadow.bias=-29e-5,r.shadow.normalBias=.045,r.shadow.radius=3,r.shadow.mapSize.set(1536,1536),Object.assign(r.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.5,far:77});const a=new Jo(n.glow,.45);a.position.set(13,14,17),this.root.add(r,r.target,a,c1(n,i)),t==="salisbury"?this.ring(n,i):t==="quarry"||t==="vault"?this.underground(n,i,t==="vault"):t==="gobekli"?this.pillars(n,i):t==="antarctica"?this.station(n,i):t==="desert"?this.pyramids(n):t==="hollow"?this.crystals(n,i):this.hideout(n,i),(t==="salisbury"||t==="hideout")&&this.forest(n,i,t==="hideout"),(t==="gobekli"||t==="vault"||t==="desert"||t==="antarctica")&&this.rockClusters(n,i,t==="antarctica"),this.groundCover(n,i,t==="salisbury"||t==="hideout"),this.air(n,i),this.setupDebris()}update(t){const e=Math.min(.06,Math.max(0,t-this.time));this.time=t,this.updateTrees(),this.updateDebris(e);for(const n of this.water)n.uniforms.time.value=t;this.motes&&(this.motes.uniforms.time.value=t);for(const n of this.emitters)n.light.intensity=n.intensity*(.86+.1*Math.sin(t*4.37+n.phase)+.04*Math.sin(t*13.97+n.phase));for(let n=this.construction.length-1;n>=0;n--){const i=this.construction[n],r=zi.smoothstep(t-i.userData.started,0,.54);for(let a=0;a<i.children.length;a++){const o=i.children[a];o.userData.restY===void 0&&(o.userData.restY=o.position.y);const l=zi.smoothstep(r*1.35-a/i.children.length,0,.35);o.visible=l>0,o.position.y=o.userData.restY+.65*(1-l)}r===1&&(this.finishBuilding(i),this.construction.splice(n,1))}}impact(t,e,n,i,r=1){const a=n-t,o=i-e,l=a*a+o*o;if(!(l>0)||!Number.isFinite(l))return;const c=Cn(Math.min(t,n)),h=Cn(Math.max(t,n)),u=Cn(Math.min(e,i)),d=Cn(Math.max(e,i));let f=1/0,p;for(let m=u;m<=d;m++)for(let M=c;M<=h;M++){const S=this.scenery.get(dl(M,m));if(S)for(const y of S){if(y.health<=0)continue;const E=t-y.x,T=e-y.z,A=E*E+T*T-y.radius*y.radius,P=E*a+T*o,_=P*P-l*A;if(A>0&&(P>=0||_<0))continue;const b=A<=0?0:(-P-Math.sqrt(_))/l;b<f&&b<=1&&(f=b,p=y)}}if(!p)return;const x=Math.sqrt(l),g=Number.isFinite(r)?zi.clamp(r,.1,4):1;return this.strike(p,t+a*f,e+o*f,a/x,o/x,g),f}contact(t,e,n){if(!this.trunkMesh||!Number.isFinite(t)||!Number.isFinite(e)||!(n>.18))return;const i=Cn(t-.66),r=Cn(t+.66),a=Cn(e-.66),o=Cn(e+.66);for(let l=a;l<=o;l++)for(let c=i;c<=r;c++){const h=this.scenery.get(dl(c,l));if(h)for(const u of h){if(!u.tree||this.time-u.lastEffect<.6)continue;const d=u.x-t,f=u.z-e,p=d*d+f*f;if(p>(u.radius+.66)**2)continue;const x=Math.sqrt(p)||1;this.shakeTree(u,p>0?d/x:.6,f/x,.45+Math.min(1,n)*.5);return}}}finishBuilding(t){const e=new Map;for(const n of t.children){if(!(n instanceof Yt)||n.material instanceof Array)continue;const i=e.get(n.material)??[];i.push(n),e.set(n.material,i)}for(const[n,i]of e){if(i.length<2)continue;const r=i.map(l=>(l.updateMatrix(),l.geometry.clone().applyMatrix4(l.matrix))),a=Vd(r);for(const l of r)l.dispose();if(!a)continue;const o=new Yt(a,n);o.receiveShadow=i.some(l=>l.receiveShadow),o.castShadow=i.some(l=>l.castShadow);for(const l of i)t.remove(l),l.geometry.dispose();t.add(o)}}setBuildings(t){if(this.biome!=="hideout")return;const e={home:{x:2.4,z:1.6,width:3.8,depth:3.2,color:9465681},forge:{x:4.2,z:-5.8,width:4.9,depth:3.8,color:9461316},shop:{x:9.5,z:-1.6,width:4,depth:3.15,color:10845008},questboard:{x:-4.7,z:-6.2,width:3.2,depth:2.8,color:8941913},stash:{x:5.9,z:5,width:3.1,depth:3.2,color:7954763},hatchery:{x:-8,z:4.3,width:3.65,depth:3.2,color:6977875},ripperdoc:{x:.5,z:-11.1,width:4.1,depth:3,color:5404541}},n=["hearth",...Object.keys(e)];for(const i of n){const r=Math.max(0,Math.floor(t[i]||0)),a=this.buildingProgress[i];if(a===r)continue;const o=this.campStructures.getObjectByName(i);if(o&&(this.construction=this.construction.filter(c=>c!==o),this.disposeGroup(o),this.campStructures.remove(o)),this.buildingProgress[i]=r,!r)continue;const l=i==="hearth"?this.hearth(r):this.cabin(e[i],r,i);l.name=i,this.campStructures.add(l),a!==void 0&&r>a?(l.userData.started=this.time,this.construction.push(l)):this.finishBuilding(l)}}setCapsule(t,e,n=!0){this.capsule.parent&&this.removeCapsule(),this.capsule.position.set(t,0,e);const i=new he({color:3425875,metalness:.52,roughness:.47}),r=new he({color:8427162,metalness:.33,roughness:.54}),a=new he({color:1987156,metalness:.2,roughness:.3,emissive:1653303,emissiveIntensity:.8}),o=new bn({color:10485737}),l=new Yt(new Ur(.65,1.7,5,12),i);l.position.y=.48,l.rotation.x=Math.PI/2,l.castShadow=!0;const c=new Yt(new Ur(.58,1.54,4,12),r);c.position.y=.69,c.rotation.x=Math.PI/2,c.scale.set(1,1,.61);const h=new Yt(new Ur(.52,1.52,5,12),a);h.position.set(n?.52:0,n?1.02:.88,0),h.rotation.x=Math.PI/2,h.rotation.z=n?.25:0,h.scale.z=.59,h.castShadow=!0;const u=new Yt(new cn(.035,.025,1.55),o);u.position.set(-.49,.91,0),this.capsule.add(l,c,h,u),this.root.add(this.capsule)}removeCapsule(){this.disposeGroup(this.capsule),this.root.remove(this.capsule)}dispose(){this.clear(),this.scene.remove(this.root),this.scene.fog=null,this.scene.background=null}clear(){this.disposeGroup(this.root),this.campStructures.clear(),this.capsule.clear(),this.construction=[],this.buildingProgress={},this.emitters=[],this.water=[],this.motes=void 0,this.scenery.clear(),this.shakenTrees.clear(),this.trunkMesh=void 0,this.crownMesh=void 0,this.debrisMesh=void 0,this.debrisCursor=0,this.debrisActive=0;for(const t of this.debris)t.life=0}addScenery(t){const e=Cn(t.x-t.radius),n=Cn(t.x+t.radius),i=Cn(t.z-t.radius),r=Cn(t.z+t.radius);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){const l=dl(o,a),c=this.scenery.get(l);c?c.push(t):this.scenery.set(l,[t])}}destructible(t,e,n,i){this.addScenery({x:t.position.x,z:t.position.z,radius:i,kind:e,height:n,ground:rs(t.position.x,t.position.z),health:e==="crystal"?1.4:2,lastEffect:-1/0,mesh:t})}strike(t,e,n,i,r,a){if(t.tree){this.time-t.lastEffect>=.16&&this.shakeTree(t,i,r,Math.min(1.65,.65+a*.36));return}t.health-=a,t.health<=0&&t.mesh?(t.mesh.visible=!1,this.emitDebris(t.x,t.ground+t.height*.45,t.z,i,r,t.kind,14)):this.time-t.lastEffect>=.09&&this.emitDebris(e,t.ground+Math.min(t.height*.65,1.15),n,-i,-r,t.kind,4),t.lastEffect=this.time}shakeTree(t,e,n,i){const r=t.tree;r&&(r.start=this.time,r.nudgeX=e*i,r.nudgeZ=n*i,t.lastEffect=this.time,this.shakenTrees.add(t),this.emitDebris(t.x,t.ground+t.height*.56,t.z,e,n,"tree",i>1?9:6))}updateTrees(){if(!(!this.shakenTrees.size||!this.trunkMesh||!this.crownMesh)){for(const t of this.shakenTrees){const e=t.tree,n=this.time-e.start,i=n<.74?Math.sin(n*19)*(1-n/.74)*.48:0;this.matrix.copy(e.trunk),this.matrix.elements[12]+=e.nudgeX*i*.16,this.matrix.elements[14]+=e.nudgeZ*i*.16,this.matrix.elements[4]+=e.nudgeX*i*.32,this.matrix.elements[6]+=e.nudgeZ*i*.32,this.trunkMesh.setMatrixAt(e.index,this.matrix);for(let r=0;r<e.crowns.length;r++)this.matrix.copy(e.crowns[r]),this.matrix.elements[12]+=e.nudgeX*i*(.5+r*.24),this.matrix.elements[14]+=e.nudgeZ*i*(.5+r*.24),this.crownMesh.setMatrixAt(e.index*3+r,this.matrix);n>=.74&&this.shakenTrees.delete(t)}this.trunkMesh.instanceMatrix.needsUpdate=!0,this.crownMesh.instanceMatrix.needsUpdate=!0}}setupDebris(){const t=new jn(new rr(1,0),new he({color:16777215,roughness:.84,flatShading:!0}),ul);t.count=0,t.frustumCulled=!1,t.instanceMatrix.setUsage(Ws),t.setColorAt(0,this.debrisColor.setHex(16777215)),t.instanceColor?.setUsage(Ws),this.debrisMesh=t,this.root.add(t)}workImpact(t,e,n,i=!1){this.emitDebris(t,i?.25:n?1.6:.8,e,0,0,n?"tree":"rock",i?26:9),i&&this.emitDebris(t,.16,e,0,0,"rock",9)}emitDebris(t,e,n,i,r,a,o){const l=this.debrisRandom,c=a==="tree",h=d1[a];for(let u=0;u<o;u++){const d=this.debris[this.debrisCursor];d.life<=0&&this.debrisActive++,this.debrisCursor=(this.debrisCursor+1)%ul,d.leaf=c,d.life=.5+l()*(c?1.25:.78),d.x=t+(l()-.5)*(c?1.55:.24),d.y=e+l()*(c?.55:.16),d.z=n+(l()-.5)*(c?1.55:.24),d.vx=i*(.4+l()*1.4)+(l()-.5)*3,d.vz=r*(.4+l()*1.4)+(l()-.5)*3,d.vy=c?l()*1.1+.15:l()*4.1+.7,d.spin=l()*6.28,d.size=(c?.075:.09)+l()*(c?.1:.13),d.color=h[u%h.length]}}updateDebris(t){const e=this.debrisMesh;if(!e||!this.debrisActive&&!e.count)return;let n=0;for(const i of this.debris){if(i.life<=0)continue;if(i.life-=t,i.life<=0){this.debrisActive--;continue}i.vy-=t*(i.leaf?3.8:13),i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const r=rs(i.x,i.z)+.075;i.y<r&&(i.y=r,i.vy*=-.29,i.vx*=.72,i.vz*=.72),i.spin+=t*(i.leaf?5.7:9.2);const a=i.size*Math.min(1,i.life*4.5);this.debrisTransform.position.set(i.x,i.y,i.z),this.debrisTransform.rotation.set(i.spin,i.spin*.63,i.spin*.27),this.debrisTransform.scale.set(a,a*(i.leaf?.24:.83),a*(i.leaf?.62:.72)),this.debrisTransform.updateMatrix(),e.setMatrixAt(n,this.debrisTransform.matrix),e.setColorAt(n,this.debrisColor.setHex(i.color)),n++}e.count=n,e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}disposeGroup(t){const e=new Set,n=new Set;t.traverse(r=>{if(r instanceof Yt||r instanceof Gh||r instanceof Bh){e.add(r.geometry);for(const a of[r.material].flat())n.add(a)}(r instanceof Jo||r instanceof Rr)&&r.shadow.dispose(),r instanceof jn&&r.dispose()});for(const r of e)r.dispose();const i=new Set;for(const r of n)r instanceof he&&(r.map&&i.add(r.map),r.bumpMap&&i.add(r.bumpMap)),r.dispose();for(const r of i)r.dispose();t.clear()}part(t,e,n,i,r,a,o,l){const c=new Yt(new cn(a,o,l),e);return c.position.set(n,i,r),c.castShadow=!0,c.receiveShadow=!0,t.add(c),c}hearth(t){const e=new ue;e.position.set(-3.1,0,3.3);const n=new Yt(new Js(1.38,22),new he({color:5064764,roughness:1}));n.rotation.x=-Math.PI/2,n.position.y=.02,e.add(n);const i=new he({color:7828585,roughness:.92,vertexColors:!0}),r=new he({color:5718071,roughness:.92});if(t>=2)for(let a=0;a<10;a++){const o=a*Math.PI/5,l=new Yt(hl(a+108),i);l.position.set(Math.sin(o)*1.19,.14,Math.cos(o)*1.19),l.scale.set(.5,.27,.34),l.rotation.y=Math.PI/2-o,e.add(l)}if(t>=3){for(const l of[-.5,.65,1.57])this.part(e,r,0,.14,0,.27,.28,1.25).rotation.y=l;const a=new Yt(new us(.34,0),new bn({color:16751185}));a.scale.y=1.62,a.position.y=.59;const o=new Rr(16751957,37,13,2);o.position.set(0,1.15,0),e.add(a,o),this.part(e,r,0,.52,2.2,2.25,.17,.68),this.part(e,r,-.75,.22,2.2,.22,.48,.4),this.part(e,r,.75,.22,2.2,.22,.48,.4)}return e}cabin(t,e,n){const i=new ue;i.position.set(t.x,0,t.z);const{width:r,depth:a}=t,o=new he({color:7565409,roughness:1}),l=new he({color:6046260,roughness:.88}),c=new he({color:n==="ripperdoc"?4679273:4673090,roughness:.92});this.part(i,o,0,.09,0,r+.5,.26,a+.46);const h=Array.from({length:4},(u,d)=>new he({color:new lt(t.color).multiplyScalar(.84+d*.11),roughness:.93}));for(let u=0;u<9;u++)this.part(i,h[u%4],(u-4)*r/9,.26,0,r/9-.024,.13,a);if(e===1)return i;for(const u of[-1,1]){for(const d of[-1,1])this.part(i,l,u*(r/2-.1),1.42,d*(a/2-.11),.2,2.35,.21);for(let d=0;d<5;d++)this.part(i,h[(d+1)%4],u*(r/2-.08),.55+d*.35,-.08,.12,.32,a-.18);this.part(i,l,u*(r/2-.09),2.47,0,.15,.17,a)}for(let u=0;u<6;u++)this.part(i,h[u%4],0,.52+u*.34,-a/2+.065,r,.32,.14);if(e>=(n==="forge"?3:2)){for(const u of[-1,1]){const d=(r/2+.36)/Math.cos(.34),f=this.part(i,c,u*(r/4+.13),2.73,0,d,.17,a+.52);f.rotation.z=-u*.34;for(let p=0;p<5;p++){const x=this.part(i,l,u*(r/4+.13),2.825,(p-2)*(a+.42)/5,d,.046,.07);x.rotation.z=-u*.34}}this.part(i,l,0,3.145,0,.15,.15,a+.56)}if(e>=(n==="forge"?4:3)){const u=n==="ripperdoc"?10485225:16760697,d=new bn({color:u});this.part(i,d,-r/2+.27,1.89,a/2+.06,.17,.23,.22),this.part(i,l,r*.16,.65,a*.3,r*.57,.82,.62),n==="forge"&&this.part(i,o,-r*.3,2.54,-a*.27,.73,2.95,.65),n==="questboard"&&this.part(i,h[3],0,1.49,-a*.43,r*.62,.8,.12);const f=new Rr(u,14,6,2);f.position.set(-r/2+.27,1.85,a/2+.26),i.add(f)}return i}lamp(t,e,n,i,r,a){const o=new Rr(t,e,n,2);o.position.set(i,r,a),this.root.add(o),this.emitters.push({light:o,intensity:e,phase:i+a})}rock(t,e,n,i,r,a,o,l,c=0){const h=new Yt(hl(e),t);return h.scale.set(r,a,o),h.position.set(n,c+a/2,i),h.rotation.y=l,h.castShadow=!0,h.receiveShadow=!0,this.root.add(h),h}stoneMaterial(t){return new he({color:t.stone,roughness:.91,vertexColors:!0})}rockClusters(t,e,n){const i=new lt(n?10077131:t.stone).multiplyScalar(1.13),r=new he({color:i,roughness:n?.52:.94,vertexColors:!0});for(let a=0;a<7;a++){const o=(a+.25+e()*.5)*Math.PI*2/7,l=10.5+e()*7.5,c=Math.cos(o)*l,h=Math.sin(o)*l,u=.95+e()*.92,d=.72+e()*.48,f=1+e()*.53,p=this.rock(r,420+a,c,h,u,d,f,o,rs(c,h));this.destructible(p,n?"crystal":"rock",d,Math.min(u,f)*.51)}}ring(t,e){const n=this.stoneMaterial(t),i=[1,3,5,6,10,11,12,16,20,21,22,24,26,29],r=new Set([5,10,11,20,21]);for(const l of i){const c=l*Math.PI*2/30,h=Math.cos(c)*10,u=Math.sin(c)*10,d=3.32+e()*.67,f=this.rock(n,230+l,h,u,1.22+e()*.38,d,.89+e()*.28,Math.PI/2-c);if(f.rotation.z=(e()-.5)*.11,r.has(l)){const p=c+Math.PI/30;this.rock(n,730+l,Math.cos(p)*9.94,Math.sin(p)*9.94,3.05,.66,1.13,Math.PI/2-p,3.45)}}const a=[.2,2.2,3.6,4.9];for(let l=0;l<a.length;l++){const c=a[l],h=Math.cos(c)*6.55,u=Math.sin(c)*6.55,d=Math.sin(c)*1.23,f=-Math.cos(c)*1.23,p=4.15+l*.19;this.rock(n,440+l,h-d,u-f,1.38,p,1.1,Math.PI/2-c+.08),this.rock(n,550+l,h+d,u+f,1.37,p-.12,1.13,Math.PI/2-c),l!==0&&this.rock(n,660+l,h,u,4.04,.65,1.25,Math.PI/2-c,p-.04)}for(let l=0;l<13;l++){const c=e()*Math.PI*2,h=10.8+e()*7,u=.45+e()*1.3,d=.28+e()*.62,f=.5+e()*.95,p=this.rock(n,900+l,Math.cos(c)*h,Math.sin(c)*h,u,d,f,c);d>=.48&&this.destructible(p,"rock",d,Math.min(u,f)*.52)}const o=this.rock(n,970,0,0,3.4,.32,2.35,-.46);o.receiveShadow=!1,this.sigil(t.glow,0,0,4.2,.013),this.sigil(t.glow,0,0,.89,.34),this.lamp(t.glow,47,13,0,2.1,0),this.lamp(13864019,54,13,-9,1.45,5),this.rock(n,622,-11.8,-15,1.1,3,1,.16,rs(-11.8,-15))}underground(t,e,n){const i=new he({color:t.stone,roughness:.9,vertexColors:!0}),r=n?28:40,a=new jn(hl(n?121:241),i,r),o=new Me;for(let l=0;l<r;l++){const c=l*Math.PI*2/r,h=23+e()*2.5,u=4.5+e()*3.5;o.position.set(Math.cos(c)*h,u/2-.9,Math.sin(c)*h),o.scale.set(3.6+e()*2.6,u,3.3+e()*2.6),o.rotation.set(0,-c+(e()-.5)*.4,(e()-.5)*.26),o.updateMatrix(),a.setMatrixAt(l,o.matrix)}if(a.castShadow=!0,a.receiveShadow=!0,this.root.add(a),n){this.sigil(t.glow,0,0,9.2,.032),this.sigil(t.glow,0,0,5.7,.029);for(let l=0;l<6;l++){const c=l*Math.PI/3,h=Math.cos(c)*13.8,u=Math.sin(c)*13.8;this.rock(i,123+l,h,u,.95,4.4,1.15,-c),this.sigil(t.glow,h,u,.95,.025)}}else{this.lamp(t.glow,35,10,-5,1.8,-8),this.lamp(t.glow,28,8,7,1.6,8);for(let l=0;l<14;l++){const c=e()*Math.PI*2,h=14+e()*6,u=.9+e()*2.2,d=.4+e()*.75,f=.8+e()*1.8,p=this.rock(i,320+l,Math.cos(c)*h,Math.sin(c)*h,u,d,f,c);d>=.55&&this.destructible(p,"rock",d,Math.min(u,f)*.55)}}}sigil(t,e,n,i,r){const a=[],o=(h,u,d,f)=>a.push(h,r,u,d,r,f),l=(h,u)=>[e+Math.cos(u)*h,n+Math.sin(u)*h];for(let h=0;h<72;h++){const u=h*Math.PI*2/72;h%6<5&&o(...l(i,u),...l(i,u+Math.PI*2/72)),h%4===0&&(o(...l(i*1.02,u),...l(i*1.12,u)),o(...l(i*.92,u-.035),...l(i*.92,u+.035)))}const c=new Ee;c.setAttribute("position",new Wt(a,3)),this.root.add(new Bh(c,new Ed({color:t,transparent:!0,opacity:.66})))}forest(t,e,n){const r=new jn(new gs(.14,.29,1,6),new he({color:4077614,roughness:1}),178),a=new jn(h1(),new he({color:16777215,roughness:.99}),534);r.instanceMatrix.setUsage(Ws),a.instanceMatrix.setUsage(Ws);const o=new Me,l=new lt(t.forest);for(let c=0;c<178;c++){const h=e()*Math.PI*2;let u=16.8+Math.pow(e(),1.4)*42;n&&(u+=4),Math.abs(Math.cos(h))<.16&&Math.sin(h)>0&&(u+=15);const d=Math.cos(h)*u,f=Math.sin(h)*u,p=rs(d,f),x=3+e()*5.2;o.rotation.set(0,e()*6.28,(e()-.5)*.09),o.position.set(d,p+x*.44,f),o.scale.setScalar(1),o.scale.y=x*.88,o.updateMatrix(),r.setMatrixAt(c,o.matrix);const g=u<25?{index:c,trunk:o.matrix.clone(),crowns:[],start:0,nudgeX:0,nudgeZ:0}:void 0,m=.65+e()*.55;for(let M=0;M<3;M++){const S=(1.3-M*.27)*m*x*.22;o.position.set(d+(e()-.5)*.45,p+x*(.51+M*.19),f+(e()-.5)*.45),o.scale.set(S,x*(.27-M*.034),S),o.updateMatrix(),a.setMatrixAt(c*3+M,o.matrix),g&&g.crowns.push(o.matrix.clone()),a.setColorAt(c*3+M,l.clone().multiplyScalar(.64+e()*.8+M*.12))}g&&this.addScenery({x:d,z:f,height:x,ground:p,radius:.31,kind:"tree",health:1/0,lastEffect:-1/0,tree:g})}r.receiveShadow=!0,r.castShadow=!0,a.receiveShadow=!0,a.castShadow=!0,this.trunkMesh=r,this.crownMesh=a,this.root.add(r,a)}groundCover(t,e,n){const i=new Ee;i.setAttribute("position",new Wt([-.08,0,0,.05,0,0,-.1,.28,-.04,0,0,-.1,0,0,.07,.055,.35,.1,.1,0,.09,.18,0,.12,.19,.22,.16],3)),i.computeVertexNormals();const r=n?i:new us(.32,0);n||i.dispose();const a=n?6200:490,o=new jn(r,new he({color:16777215,roughness:1,side:ln}),a),l=new Me,c=new lt(n?t.forest:t.stone);for(let h=0;h<a;h++){const u=e()*Math.PI*2,d=n&&h<2700?Math.sqrt(e())*15:3.6+Math.sqrt(e())*38,f=Math.cos(u)*d,p=Math.sin(u)*d;let x=.34+e()*1.49;d<2.8||Math.abs(f+Math.sin(p*.14)*2.7)<1.4&&p>1?x*=.36:n&&d<15&&(x*=.46+.56*(Math.sin(f*2+p)+Math.sin(p*1.6+f*.4))*.46),l.position.set(f,rs(f,p)-.02,p),l.rotation.set(0,e()*6.28,0),l.scale.set(x,x*(n?1:.45),x),l.updateMatrix(),o.setMatrixAt(h,l.matrix),o.setColorAt(h,c.clone().lerp(new lt(12174696),e()*.55).multiplyScalar(.7+e()*1.3))}o.receiveShadow=!0,this.root.add(o)}pillars(t,e){const n=this.stoneMaterial(t);for(let i=0;i<3;i++){const r=6.2+i*5.3;for(let a=0;a<10+i*3;a++){const o=a*Math.PI*2/(10+i*3)+i*.12;if(Math.sin(o)>.88&&Math.abs(Math.cos(o))<.31)continue;const l=2.1+e()*1.25,c=Math.cos(o)*r,h=Math.sin(o)*r;this.rock(n,219+a+i*20,c,h,.94,l,.52,-o),this.rock(n,318+a+i*24,c,h,1.75,.53,.68,-o,l-.15)}}this.sigil(t.glow,0,0,3.4,.02),this.lamp(t.glow,35,17,0,2.7,0)}station(t,e){const n=new he({color:4610404,metalness:.43,roughness:.61}),i=new he({color:9100799,emissive:3646169,emissiveIntensity:1.9}),r=new cn(1,1,1),a=(l,c,h,u,d,f,p)=>{const x=new Yt(r,l);x.position.set(c,h,u),x.scale.set(d,f,p),x.castShadow=!0,x.receiveShadow=!0,this.root.add(x)};for(const[l,c]of[[-13,-12],[13,-9],[-15,6],[16,8],[0,-17]])a(n,l,1.8,c,6,3.6,4.2),a(n,l,3.65,c,6.4,.27,4.6),a(i,l,2.45,c+2.14,3.85,.18,.1),this.lamp(t.glow,17,8,l,2.1,c+2.6);const o=this.stoneMaterial(t);for(let l=0;l<24;l++){const c=e()*6.28,h=20+e()*27;this.rock(o,601+l,Math.cos(c)*h,Math.sin(c)*h,1+e()*4,1+e()*5.6,1+e()*4.2,c)}this.sigil(t.glow,0,-4,3.3,.025)}pyramids(t){const e=new he({color:t.stone,roughness:.88,flatShading:!0}),n=new gs(0,1,1,4,1);for(const[i,r,a]of[[0,-17,12],[-18,-1,8],[18,7,6]]){const o=new Yt(n,e);o.scale.set(a,a*.79,a),o.position.set(i,a*.395,r),o.rotation.y=Math.PI/4,o.receiveShadow=!0,o.castShadow=!0,this.root.add(o)}this.sigil(t.glow,0,-5,2.6,.025)}crystals(t,e){const n=new he({color:6512383,emissive:3351914,emissiveIntensity:.86,roughness:.53,flatShading:!0}),i=new rr(1,0);for(let r=0;r<24;r++){const a=e()*Math.PI*2,o=9+e()*28,l=1+e()*4,c=new Yt(i,n);c.position.set(Math.cos(a)*o,l*.54,Math.sin(a)*o),c.scale.set(.24*l,l,.27*l),c.rotation.set(a*.15,a,-.21),this.root.add(c),o<23&&this.destructible(c,"crystal",l,l*.25)}this.sigil(t.glow,0,0,4.1,.018),this.lamp(t.glow,34,15,0,1.9,0)}waterSurface(t,e,n,i,r,a){const o=new Dn({uniforms:{time:{value:0},fall:{value:a?1:0}},vertexShader:`
        varying vec2 uvSurface;
        void main() {
          uvSurface = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,fragmentShader:`
        uniform float time;
        uniform float fall;
        varying vec2 uvSurface;
        void main() {
          vec2 uv = uvSurface;
          float ripples = sin(uv.y * (26.0 + 74.0 * fall) + time * (2.1 + fall * 8.0) + sin(uv.x * 23.0) * 1.6);
          float strands = sin(uv.x * 36.0 + sin(uv.y * 16.0 + time * 2.0) * 0.4);
          float glint = pow(max(0.0, ripples * 0.5 + 0.5), 4.0) * (0.14 + 0.36 * fall);
          float edge = smoothstep(0.0, 0.16, uv.x) * (1.0 - smoothstep(0.86, 1.0, uv.x));
          vec3 water = mix(vec3(0.065, 0.30, 0.29), vec3(0.55, 0.85, 0.78), fall * 0.56 + glint + strands * 0.057);
          gl_FragColor = vec4(water, (0.68 + glint * 0.18) * edge);
        }`,transparent:!0,depthWrite:!1,side:ln}),l=new Yt(new lr(t,e),o);l.position.set(n,i,r),l.rotation.x=a?-.1:-Math.PI/2,this.water.push(o),this.root.add(l)}hideout(t,e){const n=this.stoneMaterial(t);for(let u=0;u<15;u++){const d=-24+u*1.3,f=-14+Math.cos(u*.6)*1.6,p=2.7+e()*4;this.rock(n,812+u,d,f,2.4,p,4+e()*1.6,e()*6.28)}this.waterSurface(3.2,5.8,-16.7,2.9,-11,!0),this.waterSurface(4,20,-16.7,.022,-1,!1);const i=new he({color:8478269,roughness:.94}),r=new cn(.23,.2,3.5);for(let u=0;u<7;u++){const d=new Yt(r,i);d.position.set(-16.7,.21+Math.sin(u/6*Math.PI)*.1,2+u*.26),d.rotation.y=Math.PI/2,d.castShadow=!0,this.root.add(d)}const a=new jn(new cn(1,1,1),i,100),o=new jn(new us(1,0),new he({roughness:1}),430),l=new Me;a.count=0;const c=(u,d,f,p,x,g,m)=>{l.position.set(u,d,f),l.scale.set(p,x,g),l.rotation.set(0,m,.035),l.updateMatrix(),a.setMatrixAt(a.count++,l.matrix)};for(const[u,d,f,p]of[[-13,6,6,.22],[-13,-9,4,-.14],[7.2,9,5,.85],[8,-10,5,-.05],[-8,10,5,.05]])for(let x=0;x<f;x++){const g=Math.cos(p)*1.36,m=-Math.sin(p)*1.36;if(c(u+x*g,.48,d+x*m,.18,.91+.2*e(),.18,p),x>0)for(const M of[.35,.74])c(u+x*g-g*.5,M,d+x*m-m*.5,1.51,.115,.08,p)}const h=[15838560,15519104,15257065,12627442].map(u=>new lt(u));for(let u=0;u<430;u++){const d=u%28,f=d*2.399,p=3.1+d*.34;l.position.set(Math.sin(f)*p+e()*1.7,.11+e()*.1,Math.cos(f)*p+e()*1.4),l.scale.set(.035+e()*.043,.047,.064),l.updateMatrix(),o.setMatrixAt(u,l.matrix),o.setColorAt(u,h[d%4])}a.castShadow=!0,a.receiveShadow=!0,this.root.add(this.campStructures,a,o)}air(t,e){const n=new Float32Array(378),i=new Float32Array(378);for(let o=0;o<126;o++)i.set([(e()-.5)*53,e()*5+.28,(e()-.5)*48],o*3),n.set([e()*Math.PI*2,.35+e()*.65,.5+e()*1.8],o*3);const r=new Ee;r.setAttribute("position",new Xe(i,3)),r.setAttribute("phase",new Xe(n,3));const a=new Dn({uniforms:{time:{value:0},tint:{value:new lt(t.glow)}},vertexShader:`
        uniform float time;
        attribute vec3 phase;
        varying float alpha;
        void main() {
          vec3 drift = vec3(sin(time * phase.y * 0.21 + phase.x), sin(time * 0.31 + phase.x), cos(time * 0.21 + phase.x));
          vec4 view = modelViewMatrix * vec4(position + drift * phase.z, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp(54.0 * phase.z / -view.z, 1.0, 6.0);
          alpha = (0.18 + 0.25 * sin(time * 0.71 * phase.y + phase.x)) * exp(-length(view.xyz) * 0.018);
        }`,fragmentShader:`
        uniform vec3 tint;
        varying float alpha;
        void main() {
          float falloff = exp(-12.0 * dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, max(alpha, 0.0) * falloff);
        }`,transparent:!0,depthWrite:!1,blending:Ja});this.motes=a,this.root.add(new Gh(r,a))}}class p1{enabled=!0;context;output;noiseBuffer;last=new Map;start(){if(this.enabled)try{if(!this.context){this.context=new AudioContext,this.output=this.context.createGain(),this.output.gain.value=.26;const t=this.context.createDynamicsCompressor();this.output.connect(t).connect(this.context.destination),this.noiseBuffer=this.context.createBuffer(1,this.context.sampleRate,this.context.sampleRate);const e=this.noiseBuffer.getChannelData(0);for(let n=0;n<e.length;n++)e[n]=Math.random()*2-1}this.context.resume().catch(()=>{})}catch{this.enabled=!1}}play(t){if(!(!this.enabled||!this.context||!this.output||this.context.state!=="running"))for(const e of t)switch(e.type){case"attack":if(e.weapon==="enemy")break;e.weapon==="katana"?(this.noise("blade",2200,.13,.23),this.tone("blade-tone",420,105,.12,.14,"triangle")):e.weapon==="frost"||e.weapon==="prism"?(this.tone("plasma",e.weapon==="frost"?760:1480,135,.22,.28,"triangle"),this.noise("spark",3400,.13,.38)):e.weapon==="shotgun"?(this.noise("shotgun",1050,.24,.85),this.tone("shotgun-low",115,28,.24,.65,"sine")):e.weapon==="machineGun"?(this.noise("automatic",3100,.07,.43),this.tone("automatic-low",155,64,.075,.3,"triangle")):e.weapon==="rocket"?(this.noise("rocket",390,.27,.64),this.tone("rocket-low",81,32,.32,.66,"sine")):(this.noise("pistol",4100,.105,.55),this.tone("pistol-low",225,59,.12,.36,"triangle"));break;case"kill":this.noise("crumble",e.powerId==="meteor"?187:440,.21,.43),this.tone("collapse",136,34,.18,.32,"sine");break;case"special":this.tone("special",210,72,.25,.46,"sawtooth"),this.noise("sweep",1600,.3,.43);break;case"charge":this.tone("rise",146,738,.25,.23,"sine");break;case"warning":this.tone("alarm",243,201,.24,.17,"triangle"),this.tone("alarm-echo",330,287,.21,.17,"triangle",.27);break;case"rupture":case"surge":this.noise("wave",410,.57,.72),this.tone("wave-bass",180,32,.48,.66,"sine");break;case"hit":this.noise("hit",e.element==="electric"?1750:510,.085,.16),this.tone("hit-tone",e.element==="electric"?710:107,48,.075,.23,"triangle");break;case"reload":this.noise("reload",3300,.115,.19),this.tone("clip",900,480,.13,.14,"triangle");break;case"power":e.powerId==="lightning"||e.powerId==="shock"?(this.noise("thunder",1800,.27,.42),this.tone("thunder-low",78,28,.31,.32,"sine")):e.powerId==="meteor"?(this.noise("meteor",560,.48,.65),this.tone("meteor-low",105,25,.48,.55,"triangle")):e.powerId==="waterfall"?this.noise("water",620,.43,.34):this.tone("aura",156,74,.26,.15,"sine");break;case"explosion":this.tone("boom",93,18,.43,.52,"sawtooth");break;case"hurt":this.tone("hurt",64,32,.25,.5,"square");break;case"parry":this.tone("parry",950,270,.25,.26,"triangle");break;case"dash":this.tone("dash",135,410,.12,.12,"sine");break;case"objective":case"checkpoint":this.tone("signal",355,715,.55,.19,"sine");break}}beat=0;nextBeat=0;music(t){const e=this.context;if(!this.enabled||!e||e.state!=="running"||e.currentTime<this.nextBeat)return;this.nextBeat=e.currentTime+(t?.295:.61);const n=this.beat++%32,i=[73.42,55,65.41,49][Math.floor(n/8)];n%4===0&&(this.tone("bed",i,i*.998,t?1.8:3.5,.105,"sine"),this.tone("fifth",i*1.5,i*1.501,t?1.7:3.1,.048,"sine",.04));const a=i*[4,0,6,9,0,8,6,0,4,0,6,0,9,0,12,8,4,0,6,8,12,0,6,0,6,0,12,9,8,6,4,0][n];a&&(this.tone("harp",a,a,1.58,.058,"triangle"),this.tone("echo",a*.998,a*.999,1.7,.025,"sine",.21)),t?(n%2===0&&this.tone("beat",112,33,.27,n%4?.13:.26,"sine"),(n%4===2||n%8===7)&&this.noise("rattle",1250,.19,.092)):n%3===0&&this.noise("wind",630,1.3,.07)}impact(t){if(t==="fall")this.noise("brush",1200,.74,.57),this.noise("thunk",190,.68,.86),this.tone("tree-low",93,24,.6,.65,"sine"),this.tone("snap",178,40,.28,.32,"triangle",.07);else if(t==="stone")this.noise("mine",3500,.21,.6),this.tone("ore",1584,1565,.34,.21,"sine"),this.tone("ore-ring",2600,2510,.26,.092,"sine",.04);else{const e=(t==="wood"?172:282)*(1+Math.random()*.17);this.noise("axe",780,.17,.58),this.tone("log",e,e*.45,.195,.51,"triangle"),this.tone("chips",e*3.1,e,.13,.14,"sine",.06)}}reward(){this.tone("reward-root",261.63,261.63,.55,.28,"sine"),this.tone("reward-fifth",392,392,.63,.18,"triangle",.07),this.tone("reward-octave",523.25,523.25,.74,.14,"sine",.15)}noise(t,e,n,i){const r=this.context;if(!this.enabled||!r||!this.output||!this.noiseBuffer||r.state!=="running")return;const a=r.currentTime;if(a-(this.last.get(t)??-1)<.06)return;this.last.set(t,a);const o=r.createBufferSource(),l=r.createBiquadFilter(),c=r.createGain();o.buffer=this.noiseBuffer,l.type="bandpass",l.Q.value=.48,l.frequency.setValueAtTime(e,a),l.frequency.exponentialRampToValueAtTime(Math.max(80,e/4),a+n),c.gain.setValueAtTime(i,a),c.gain.exponentialRampToValueAtTime(.001,a+n),o.connect(l).connect(c).connect(this.output),o.start(a,Math.random()*.4),o.stop(a+n)}tone(t,e,n,i,r,a,o=0){const l=this.context;if(!this.enabled||!l||!this.output||l.state!=="running")return;const c=l.currentTime+o;if(c-(this.last.get(t)??-1)<.039)return;this.last.set(t,c);const h=l.createOscillator(),u=l.createGain();h.type=a,h.frequency.setValueAtTime(e,c),h.frequency.exponentialRampToValueAtTime(n,c+i),u.gain.setValueAtTime(.001,c),u.gain.linearRampToValueAtTime(r,c+.008),u.gain.exponentialRampToValueAtTime(.001,c+i),h.connect(u).connect(this.output),h.start(c),h.stop(c+i)}}const Yc=[{title:"Ringen under Salisbury",location:"Stonehenge · Salisbury Plain",coordinate:"51°10′44″ N",biomes:["salisbury","quarry","vault"],places:["Stonehenge","Kalkgångarna","Ringen under stenarna"]},{title:"Minnet i sanden",location:"Göbekli Tepe · Glasöknen",coordinate:"37°13′23″ N",biomes:["gobekli","desert","desert"],places:["Göbekli Tepe","Glasöknen","Pyramidkomplexet"]},{title:"Under den vita horisonten",location:"Antarktis · Hollow Earth",coordinate:"77°50′ S",biomes:["antarctica","antarctica","hollow"],places:["Stationen","Isschaktet","Hollow Earth"]}];function fc(s){const t=Math.max(0,Math.floor(s));return[Math.floor(t/60),t%60].map(e=>String(e).padStart(2,"0")).join(":")}function m1(s,t){const e=[];for(let n=Math.floor(s/60)+1;n<=Math.floor(t/60);n++)(n>=10||[1,2,4,5,7].includes(n))&&e.push(n);return e}function Fu(s){const t=s!==null&&typeof s=="object"?s:{},e=(n,i,r,a)=>typeof n=="number"&&Number.isFinite(n)?Math.min(a,Math.max(r,n)):i;return{sound:t.sound!==!1,blood:e(t.blood,1,0,1),shake:t.shake!==!1,firstSignal:t.firstSignal===!0,firstHome:t.firstHome===!0,aimDeadzone:e(t.aimDeadzone,.2,.1,.45),swipes:t.swipes===!0}}function g1(){try{return Fu(JSON.parse(localStorage.getItem("noll.settings")??"null"))}catch{return Fu(null)}}function ls(s){try{localStorage.setItem("noll.settings",JSON.stringify(s))}catch{}}const Ou="noll.profile";async function x1(){let s;try{s=JSON.parse(localStorage.getItem(Ou)??"null")}catch{s=null}let t;try{if(t=await new Promise((e,n)=>{const i=indexedDB.open("nollpunkten",1);i.onupgradeneeded=()=>i.result.createObjectStore("profile"),i.onblocked=()=>n(new Error("Profile database blocked")),i.onsuccess=()=>e(i.result),i.onerror=()=>n(i.error)}),!s){const e=t;s=await new Promise((n,i)=>{const r=e.transaction("profile").objectStore("profile").get("primary");r.onsuccess=()=>n(r.result),r.onerror=()=>i(r.error)})}}catch{}return{snapshot:s,save(e){let n=!1;try{localStorage.setItem(Ou,JSON.stringify(e)),n=!0}catch{if(!t)throw new Error("Profilen kunde inte sparas.")}try{t?.transaction("profile","readwrite").objectStore("profile").put(e,"primary")}catch(i){if(!n)throw i}}}}function nt(s){const t=document.getElementById(s);if(!t)throw new Error("Missing element: "+s);return t}const qt=g1(),ro=nt("game"),ar=nt("main-menu"),Bu=nt("hud"),qc=nt("camp"),ao=nt("modal"),Ui=nt("modal-content"),oo=nt("notification"),v1=nt("hideout-panel"),Ss=matchMedia("(any-pointer: coarse)").matches,Ye=new p1;Ye.enabled=qt.sound;let Je;try{Je=new R_({antialias:!Ss,powerPreference:"high-performance"})}catch{const s=document.createElement("p");throw s.className="modal-content",s.textContent="Nollpunkten behöver WebGL 2. Aktivera grafikacceleration eller öppna spelet i en webbläsare med WebGL 2.",ro.append(s),ar.hidden=!0,new Error("WebGL 2 unavailable")}const pc=Math.min(window.devicePixelRatio||1,Ss?1.2:1.5);Je.setPixelRatio(pc);Je.shadowMap.enabled=!0;Je.shadowMap.type=Ir;Je.toneMapping=Sc;Je.toneMappingExposure=1.15;Je.domElement.setAttribute("aria-label","Nollpunktens spelvärld");ro.append(Je.domElement);const hr=new Bp,Kn=new yn(54,1,.1,160),We=new f1(hr),En=new z_(hr),vo=new P_(hr,nt("field-labels")),Wd=new td(!0);let vn=Wd,lo,fs=!1,Si=!1,Ni=!1,zu="",mc;const pi={x:-3.1,y:1.9},Qr={x:0,y:8},Xi=new ue;for(const[s,t,e,n]of[[.095,1.35,14417918,.76],[.41,.08,16760655,1.46],[.13,.48,6767917,1.74]]){const i=new Yt(new cn(s,t,.09),new bn({color:e}));i.position.y=n,Xi.add(i)}Xi.position.set(Qr.x,0,Qr.y);Xi.rotation.z=-.49;Xi.visible=!1;hr.add(Xi);En.effects.blood=qt.blood;const _1=new Ii(new L(0,1,0),0),Gu=new Im,fl=new L,Vu=new vt,Fi=new L,co=new L,Ys={x:0,y:17.4},jc={...Ys};let rn="blade";const Hi=new Yt(new Vc(.73,.035,8,48),new bn({color:11403232}));Hi.rotation.x=-Math.PI/2;Hi.position.set(0,.08,0);Hi.visible=!1;hr.add(Hi);const Hu=await x1(),oe=new vf(Hu.snapshot,Hu.save),Xd=new a1(v1,oe,$c);let He="menu",et,Qe="",Jn=1,Li=0,vi=!1,gc="",xc="",za=16.7,Wu=0,ja=0,Yd="",qs=0,Di=0,qd=0,Xu=0,Yu=performance.now(),Pr=null;const Tn=new t1(Je.domElement,(s,t)=>{const e=Je.domElement.getBoundingClientRect();if(Vu.set((s-e.left)/e.width*2-1,1-(t-e.top)/e.height*2),Gu.setFromCamera(Vu,Kn),!Gu.ray.intersectPlane(_1,fl))return{x:0,y:-1};const n=He==="intro"?jc:He==="camp"?pi:et?.player;return{x:fl.x-(n?.x??0),y:fl.z-(n?.y??0)}});Tn.configure({aimDeadzone:qt.aimDeadzone,swipes:!0,buttonSpecial:!qt.swipes});function _o(s){He=s,ar.hidden=s!=="menu",Bu.hidden=s==="menu",Bu.dataset.screen=s,Si=!1,qc.hidden=!0,Ni=!0,fs=!1,lo=void 0,vo.bind(void 0),Xi.visible=!1;for(const t of["work","level-flash","boss-hud","training-progress","power-hud","objective-progress"])nt(t).hidden=!0;nt("charge-hud").hidden=s!=="run",nt("leave-camp").hidden=s!=="camp",nt("field-stock").hidden=s!=="camp"&&s!=="run",Hi.visible=s==="intro",oo.hidden=!0,Tn.setEnabled(s!=="menu"),qs=0}function Wi(s,t,e=!1){ao.hidden&&(Pr=document.activeElement instanceof HTMLElement?document.activeElement:null),Qe=s,Tn.setEnabled(!1),Ui.classList.toggle("story-box",s==="story"||s==="home"),Ui.classList.toggle("wide",e),Ui.classList.toggle("reward-modal",s==="cards"),Ui.innerHTML=t,ao.hidden=!1,Ui.querySelector("button, input")?.focus()}function wn(){ao.hidden=!0,Qe="",Tn.setEnabled(He!=="menu"&&!Si),Pr?.isConnected&&!Pr.closest("[hidden]")&&Pr.focus(),Pr=null}function Kc(){const s=Yc[Jn-1];nt("region-title").textContent=s.title,nt("region-location").textContent=s.location,nt("region-coordinate").textContent=s.coordinate;const t=Jn<=oe.state.unlockedStage,e=ar.querySelector('[data-action="start"]');e.disabled=!t,nt("start-label").textContent=t?"Starta expedition":"Expedition låst",nt("region-duration").textContent=t?"15 MIN":"KLARA FÖRRA KARTAN",ar.querySelectorAll("[data-stage]").forEach(n=>{const i=Number(n.dataset.stage)===Jn;n.classList.toggle("chosen",i),n.setAttribute("aria-pressed",String(i))})}function $c(){const s=oe.state;We.setBuildings(s.buildings);const t=nt("endless");t.disabled=s.stats.victories===0,t.title=t.disabled?"Klara Salisbury för att låsa upp":"Spela utan slut"}function hs(s,t,e,n,i,r="story"){mc=i,Wi(r,'<div class="talker '+s.toLowerCase()+'"></div><article><span class="kicker">'+t+'</span><h2 id="modal-heading">'+s+"</h2><p>"+e+'</p><button class="primary" data-action="story-next">'+n+' <span><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16 16 4M5 4h11v11"/></svg></span></button></article>')}function jd(){wn(),_o("camp"),Ye.start(),et=void 0,En.clear(),We.setBiome("hideout",11),We.setCapsule(-1.9,5.25,!0),pi.x=-3.1,pi.y=1.9,vn=Wd,vo.bind(vn),$c(),Fi.set(pi.x,0,pi.y),En.idle(pi.x,pi.y,0),nt("hud-chapter").textContent="FRISTADEN",nt("hud-place").textContent="Kalkbrottet",nt("clock").textContent="LV "+oe.state.hero.level,nt("phase").textContent="LIV · "+oe.state.hero.xp+" XP",qt.firstHome||(qt.firstHome=!0,ls(qt),hs("Sera","KALKBROTTET · TIDSANKARE 02","Din kapsel landade här för elva år sedan. Jag har väntat sedan dess. Röj platsen framför dig. Bryt kalkstenen, fäll en tall och tänd elden. Då kan de andra hitta oss.","Kliv ut i gläntan",wn,"home"))}function y1(s){Tn.setEnabled(!1),Si=!0,qc.hidden=!1,nt("station").textContent=Sn[s].label,Xd.visit(s)}function vc(){qc.hidden=!0,Si=!1,Ni=!0,Tn.setEnabled(!0)}function Kd(){wn(),et=void 0,En.clear(),_o("menu"),Kc()}function qu(){Ye.start(),wn(),_o("intro"),En.clear(),We.setBiome("salisbury",31),We.setCapsule(Ys.x,Ys.y,!0),Object.assign(jc,Ys),rn="blade",Hi.position.set(Qr.x,.08,Qr.y),Xi.visible=!0,Qn("health",100,100),Qn("guard",70,70),Qn("xp",0,100),nt("boss-hud").hidden=!0,nt("training-progress").hidden=!0,nt("power-hud").hidden=!0,nt("loadout").replaceChildren(),Fi.set(0,0,Ys.y-1),nt("hud-chapter").textContent="PROLOG",nt("hud-place").textContent="Salisbury Plain",nt("clock").textContent="—",nt("phase").textContent="KAPSELN",nt("objective-kind").textContent="HUVUDUPPDRAG",nt("objective").textContent="Följ det gröna ljuset till stenen.",nt("objective-guide").textContent=Ss?"Vänster spak uppåt. Håll Använd vid cirkeln.":"Rör dig norrut och håll E vid cirkeln.",nt("objective-progress").hidden=!0,nt("weapon-label").textContent="OBEVÄPNAD",nt("ammo").textContent="—",nt("weapon-detail").textContent="",hs("Liv","PROLOG · 51°10′44″ N","På insidan av glaset har någon ristat mitt namn. Under det står samma datum sjutton gånger. Jag hör en röst i radion. Hon ber mig följa ljuset norrut.","Öppna kapseln",wn)}const M1={prism:"prism",frost:"frost",katana:"katana",pistol:"pistol",shotgun:"shotgun",machinegun:"machineGun",launcher:"rocket"},Ka={prism:"Prismalans",frost:"Rimfrost",katana:"Katana",pistol:"Pistol",shotgun:"Hagelgevär",machineGun:"Kulspruta",rocket:"Raketkastare"},$d={rift:"Gravitationsbrunn",nova:"Polstjärna",aura:"Aura",meteor:"Meteor",waterfall:"Vattenfall",lightning:"Blixt"},ju={Common:"#b0b5bf",Uncommon:"#57dc82",Rare:"#66a7ff",Epic:"#bc83ff",Legendary:"#ffac50",Mythical:"#ff687d"},S1=new Intl.NumberFormat("sv-SE"),b1=120;let Zd="";function Lr(s=!1,t=!1){oe.findBlade();const e=oe.state;if(Jn>e.unlockedStage||s&&e.stats.victories===0)return;wn(),Ye.start(),_o("run"),vi=t,gc="",xc="",ja=Math.floor(Math.random()*2147483647),Yd=crypto.randomUUID?.()??Date.now()+"-"+ja;const n=e.inventory.items.find(E=>E.id===e.inventory.equipped.ranged),i=e.inventory.items.find(E=>E.id===e.inventory.equipped.melee),r=e.inventory.items.find(E=>E.id===n?.runeId),a=e.inventory.items.find(E=>E.id===i?.runeId),o=e.inventory.items.find(E=>E.id===e.inventory.equipped.armor),l=e.inventory.items.find(E=>E.id===o?.runeId),c=e.hero.attributes,h=e.hero.implants,u=Number(h.includes("infrared-optics")),d=Number(h.includes("hydraulic-legs")),f=Number(h.includes("titan-frame")),p=Number(h.includes("neural-link")),x=M1[n?.kind??"pistol"]??"pistol",g=Xd.activeAmmo(),m=g!=="standard"?g:r?.kind==="ember-rune"?"fire":r?.kind==="frost-rune"?"ice":"standard";Zd=Xs[m]?.label??"Standard";const M=E=>E?(E.level-1)*.055+Ze.indexOf(E.rarity)*.08:0,S=E=>e.inventory.items.filter(T=>T.id===E?.runeId||Object.values(E?.mods??{}).includes(T.id)).reduce((T,A)=>T+M(A)*.5,0),y=E=>({damage:1+M(E)+S(E)+ +!!(E?.mods.edge||E?.mods.barrel)*.12,speed:E?.mods.wrap||E?.mods.muzzle?1.12:1,magazine:E?.mods.magazine?4:0,precision:E?.mods.sight?.68:1});vn=new td(!1),vo.bind(vn),et=new q_({expedition:!0,discoveries:e.research,skills:e.hero.skills,favorite:n?x:void 0,bonuses:{katana:y(i),[x]:y(n)},stage:Jn,seed:ja,endless:s,duration:vi?b1:void 0,trainingOpening:vi,traceScenery:(E,T,A,P,_)=>{const b=vn.contact(E,T,A,P),C=b?.fraction??1,N=We.impact(E,T,E+(A-E)*C,T+(P-T)*C,_);if(N!==void 0)return C*N;if(!b)return;const F=b.node;return F.pulse<=.1&&(F.pulse=.23,F.yaw=Math.atan2(A-E,P-T),We.workImpact(F.x,F.y,F.kind==="wood")),C},bladeElement:a?.kind==="ember-rune"?"fire":a?.kind==="frost-rune"?"ice":void 0,maxHealth:100+ +!!l*8+Math.round(M(o)*38)+ +!!i?.mods.guard*10+c.vitality*6+f*20+(o?12+o.level*2:0),moveSpeed:6+c.agility*.11+d*.45,damageMultiplier:1+c.strength*.045+c.precision*.015+u*.07+Ze.indexOf(e.hero.rarity)*.035,pet:e.pets.some(E=>E.assignment==="expedition"),ammo:m,dashMultiplier:1+ +!!i?.mods.sheath*.16+Number(e.hero.skills.includes("dash"))*.22+d*.2,attackSpeed:1+p*.12+ +!!n?.mods.magazine*.06}),En.clear(),We.removeCapsule(),Li=0,Jd(),Fi.set(et.player.x,0,et.player.y),Zc(),ei(s?"Endless · överlev så länge du kan":Ss?"Styr med vänster. Dra höger spak för att hugga.":"Sikta med musen och håll vänster musknapp.")}function Jd(){if(!et||Li===et.phase)return;Li=et.phase;const s=Yc[et.stage-1],t=s.biomes[Li-1];if(t&&We.setBiome(t,ja),nt("hud-chapter").textContent=et.endless?"ENDLESS":vi?"SNABBSTRID · SALISBURY":s.title.toUpperCase(),nt("hud-place").textContent=s.places[Li-1],!vi&&!et.endless&&Li>1){const e=[["Det finns avtryck efter händer i kalken. Alla är mina. En av dem är så liten att den bara kan tillhöra ett barn.","Meridian har märkt varje platta med ett årtal. På den sista står det år jag föddes. Vem har minnena kommit ifrån?"],["Sanden är glas. Under den ser jag ett rum fullt av kapslar. I varje kapsel sover någon jag känner.","Pyramiden är en sändare. Signalen går rakt genom jorden. Sera svarar från andra sidan innan jag hunnit ropa."],["Jag hittade bandet från polarexpeditionen. I bakgrunden sjunger du samma sång som när jag var liten.","Under isen finns en himmel till. Meridian vill återställa världen till dagen före min födelse. Då försvinner jag."]];hs(et.stage===3?"Sera":"Liv",s.places[Li-1].toUpperCase(),e[et.stage-1][Li-2],"Fortsätt",wn)}}function ei(s){oo.textContent=s,oo.hidden=!1,qd=performance.now()+3e3}function Zc(){if(!et)return;const s=et.player,t=fc(et.elapsed);nt("clock").textContent=t,nt("phase").textContent=et.endless?"ÖVERLEVNAD":"SEKTOR "+et.phase+" / 3",nt("score").textContent=S1.format(et.score),nt("combo").textContent="×"+et.multiplier+" · KEDJA "+et.combo,nt("health-number").textContent=Math.ceil(s.health)+" / "+s.maxHealth,Qn("health",s.health,s.maxHealth),Qn("guard",s.guard,s.maxGuard),Qn("xp",et.xp,et.xpRequired);const e=nt("training-progress");e.hidden=!vi||et.level!==1,e.hidden||(e.textContent="Första kraften · "+et.xp+"/"+et.xpRequired+" XP"),nt("level").textContent="NIVÅ "+et.level,nt("dash-state").textContent=s.dashCooldown>0?"DASH LADDAR":"DASH REDO",nt("weapon-label").textContent=Ka[et.currentWeapon].toUpperCase(),nt("ammo").textContent=et.currentWeapon==="katana"?"∞":s.magazine+" / "+s.reserve,nt("weapon-detail").textContent=s.reloadTimer>0?"LADDAR OM":et.currentWeapon==="katana"?"NÄRSTRID":Zd.toUpperCase();const n=et.objectives.find(c=>!c.complete);nt("objective-kind").textContent=n?.kind==="ore"?"SIDOUPPDRAG · BRYT MALM":"HUVUDUPPDRAG";const i=et.enemies.find(c=>c.active&&c.kind==="boss");if(nt("boss-hud").hidden=!i,i&&(nt("boss-name").textContent=["Ringväktaren","Prisman","Kuratorn"][et.stage-1],Qn("boss-health",i.health,i.maxHealth)),nt("objective").textContent=i?"Besegra "+nt("boss-name").textContent:n?.label??"Överlev nästa våg.",i)nt("objective-guide").textContent="Tidsfönstret stängs vid "+fc(et.duration)+".";else if(n){const c=n.x-s.x,h=n.y-s.y,u=Math.hypot(c,h),d=["Norr","Nordost","Öster","Sydost","Söder","Sydväst","Väster","Nordväst"][Math.round(Math.atan2(c,-h)*4/Math.PI+8)%8];nt("objective-guide").textContent=u<1.75?js+" för att aktivera.":d+" · "+Math.ceil(u)+" m"}else nt("objective-guide").textContent="Håll dig i rörelse.";vi&&et.level===1&&!i&&(nt("objective-kind").textContent="FÖRSTA UPPGRADERINGEN",nt("objective").textContent="Samla blå gnistor",nt("objective-guide").textContent=Ss?"Hugg med höger spak och plocka upp blå gnistor.":"Hugg med musknappen och ta de blå gnistorna.");const r=nt("objective-progress");r.hidden=!n||n.progress<=0,n&&Qn("objective-progress",n.progress,n.target);const a=et.loadout.join(",")+":"+et.currentWeapon;gc!==a&&(gc=a,nt("loadout").replaceChildren(...et.loadout.map(h=>{const u=document.createElement("span");return u.className="weapon-slot"+(h===et?.currentWeapon?" active":""),u.innerHTML=Mi(h),u.title=Ka[h],u.setAttribute("aria-label",Ka[h]),u})));const o=Object.entries(et.powerLevels).filter(c=>c[1]>0),l=o.map(([c,h])=>c+h).join(",");if(xc!==l||o.length&&nt("power-hud").hidden){xc=l;const c=nt("power-hud");c.hidden=o.length===0,c.replaceChildren(...o.map(([h,u])=>{const d=document.createElement("span");d.className="power-slot",d.dataset.power=h,d.title=$d[h]+" "+u,d.setAttribute("aria-label",d.title),(h==="rift"||h==="nova")&&(d.innerHTML=Mi(h));const f=document.createElement("small");return f.className="power-rank",f.textContent=String(u),d.append(f),d}))}}function Qn(s,t,e){const n=nt(s);n.max=Math.max(1,e),n.value=Math.max(0,t)}function _c(s){if(!et)return;const{score:t,level:e,stage:n,endless:i,securedLoot:r,elapsed:a,endReason:o}=et,l=oe.state.hero.level,c=et.kills+" besegrade · "+et.wingKills+" flygare",h=(i||vi)&&s==="victory"?"extract":s,u={scrap:Math.floor(r.scrap/2),ore:Math.floor(r.ore/2),essence:r.essence};try{oe.finishRun({id:Yd,relay:et.objectives[2].complete,vein:et.objectives[1].complete,wings:et.wingKills,stage:n,outcome:h,xp:Math.max(10,Math.floor(t/110)+e*5),loot:{scrap:r.scrap-u.scrap,ore:r.ore-u.ore},secured:u})}catch{Wi("save-error",'<h2 id="modal-heading">Rapporten behöver sparas</h2><p>Webbläsaren kunde inte skriva till spellagringen.</p><div class="modal-actions"><button class="primary" data-action="retry-save">Försök igen</button></div>');return}const f=vi&&s==="victory"?"Snabbstriden är vunnen":o==="timeout"?"Tidsfönstret stängdes":h==="death"?"Ankaret drar dig hem":h==="victory"?"Expeditionen är säkrad":"Tillbaka till gläntan";jd();const p=oe.state.hero.level-l,x=p?"Profilnivå "+oe.state.hero.level+" · +"+p+" attributpoäng och +"+p+" färdighetspoäng.":"Profilnivå "+oe.state.hero.level+" · "+oe.state.hero.xp+" XP";if(Qe==="home"){Ui.querySelector("p").textContent+=" "+x;return}Wi("result",'<span class="kicker">EXPEDITIONSRAPPORT · '+fc(a)+'</span><h2 id="modal-heading">'+f+"</h2><p>"+t.toLocaleString("sv-SE")+" poäng · runnivå "+e+"</p><p>"+c+"</p><p>"+x+"</p><p>"+(h==="death"?"Säkrad last och erfarenhet följde med.":"Lasten är överförd till Hideout.")+'</p><div class="modal-actions"><button class="primary" data-action="close">Till Hideout</button></div>')}function w1(){if(!et)return;Wi("cards",'<span class="kicker">RUNNIVÅ '+et.level+'</span><h2 id="modal-heading">Välj uppgradering</h2><div class="cards"></div>',!0),Ye.reward();const s=Ui.querySelector(".cards");for(const t of et.cardChoices){const e=document.createElement("button");e.className="upgrade-card reward-card",e.dataset.card=t.id,e.style.setProperty("--rarity",ju[t.rarity]??ju.Common);const n=document.createElement("span");n.className="card-icon",n.setAttribute("aria-hidden","true"),n.dataset.power=t.id,["aura","meteor","lightning","waterfall","electric-shot","shock"].includes(t.id)||(n.innerHTML=Mi(t.id));const i=document.createElement("small");i.className="card-rank";const r=t.kind==="power"?"Automatisk":t.kind==="manual"?"Manuellt vapen":t.kind==="weapon"?"Vapenmod":"Passiv";i.textContent=t.rarity+" · "+r;const a=document.createElement("strong");a.textContent=t.title;const o=document.createElement("span");if(o.textContent=t.description,t.id==="lightning"||t.id==="waterfall"){const c=t.id==="lightning"?"waterfall":"lightning";et.powerLevels[c]&&(o.textContent+=" Synergi när båda når rang 3.")}const l=document.createElement("span");l.className="card-growth",l.textContent=t.level?"Rang "+t.level+" → "+t.nextLevel:"Lås upp · Rang "+t.nextLevel,e.append(n,i,a,o,l),s.append(e)}s.querySelector("button")?.focus()}function ho(s=!1){Wi("pause",`
    <span class="kicker">EXPEDITION PAUSAD</span>
    <h2 id="modal-heading">Paus</h2>
    ${s?"<p>Expeditionen pausades när spelet hamnade i bakgrunden.</p>":""}
    <div class="modal-actions">
      <button class="secondary" data-action="controls">Styrning</button>
      <button class="secondary" data-action="settings">Inställningar</button>
      ${He==="run"?'<button class="secondary" data-action="extract">Extrahera</button>':'<button class="secondary" data-action="menu">Huvudmeny</button>'}
      <button class="primary" data-action="close">Fortsätt</button>
    </div>
  `)}function E1(){Wi("controls",'<span class="kicker">KONTROLLER</span><h2 id="modal-heading">Styrning</h2><dl><dt><kbd>WASD</kbd></dt><dd>Rörelse</dd><dt><kbd>MUS</kbd></dt><dd>Sikta och attackera</dd><dt><kbd>SPACE</kbd></dt><dd>Dash</dd><dt><kbd>Q</kbd></dt><dd>Blockera. Tajma trycket för att parera.</dd><dt><kbd>F</kbd></dt><dd>Special eller finisher</dd><dt><kbd>1</kbd> <kbd>R</kbd></dt><dd>Byt vapen / ladda om</dd><dt><kbd>E</kbd></dt><dd>Håll vid mål för att interagera</dd></dl><p>På pekskärm rör du dig med vänster spak. Håll höger spak utåt för att sikta och skjuta. Svep snabbt med vänster spak för dash. Håll skölden och rikta med höger spak. Tryck på vapensymbolen vid 4, 8 eller 12 besegrade fiender för en special. Pilarna byter vapen. Håll handen vid en fyndighet eller tomt för att arbeta. Krafter du väljer under rundan utlöses automatiskt.</p><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>')}function T1(){Wi("settings",`
    <span class="kicker">PERSONLIGA VAL</span>
    <h2 id="modal-heading">Inställningar</h2>
    <label class="settings-row">Ljud <input id="sound-setting" type="checkbox"></label>
    <label class="settings-row">Kameraimpuls <input id="shake-setting" type="checkbox"></label>
    <label class="settings-row">Blodeffekter <input id="blood-setting" type="range" min="0" max="1" step=".1"></label>
    <div class="settings-row">
      <label for="aim-setting">Dödzon för höger spak</label>
      <output id="aim-value" for="aim-setting"></output>
      <input id="aim-setting" type="range" min=".10" max=".45" step=".01" aria-describedby="aim-help">
    </div>
    <p id="aim-help" class="settings-help">Dödzonen avgör hur långt du för spaken innan siktet reagerar.</p>
    <label class="settings-row">Svep även till höger för special <input id="swipe-setting" type="checkbox"></label>
    <div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>
  `);const s=nt("sound-setting"),t=nt("blood-setting"),e=nt("shake-setting"),n=nt("aim-setting"),i=nt("aim-value"),r=nt("swipe-setting");n.value=String(qt.aimDeadzone),i.value=Math.round(qt.aimDeadzone*100)+" %",r.checked=qt.swipes,n.oninput=()=>{qt.aimDeadzone=Number(n.value),i.value=Math.round(qt.aimDeadzone*100)+" %",Tn.configure({aimDeadzone:qt.aimDeadzone}),ls(qt)},r.onchange=()=>{qt.swipes=r.checked,Tn.configure({swipes:!0,buttonSpecial:!qt.swipes}),ls(qt)},s.checked=qt.sound,t.value=String(qt.blood),e.checked=qt.shake,s.onchange=()=>{Ye.enabled=qt.sound=s.checked,qt.sound&&Ye.start(),ls(qt)},t.oninput=()=>{En.effects.blood=qt.blood=Number(t.value),ls(qt)},e.onchange=()=>{qt.shake=e.checked,ls(qt)}}function A1(){const s=Yc.map((t,e)=>{const n=e+1>oe.state.unlockedStage;return'<button class="upgrade-card" data-deploy-stage="'+(e+1)+'" '+(n?"disabled":"")+"><small>"+(n?"LÅST":"15 MIN")+"</small><strong>"+t.title+"</strong><span>"+t.location+"</span></button>"}).join("");Wi("deploy",'<span class="kicker">UPPDRAG</span><h2 id="modal-heading">Välj expedition</h2><div class="cards">'+s+'</div><div class="modal-actions"><button class="secondary" data-action="close">Tillbaka</button></div>',!0)}document.addEventListener("click",s=>{const t=s.target instanceof Element?s.target.closest("button"):null;if(!(!t||t.disabled)){if(t.dataset.stage){Jn=Number(t.dataset.stage),Kc();return}if(t.dataset.deployStage){Jn=Number(t.dataset.deployStage),Lr();return}if(t.dataset.card&&et?.chooseCard(t.dataset.card)){const e=$d[t.dataset.card];wn(),et.loadout.includes(t.dataset.card)&&ei(Ka[et.currentWeapon]+" · "+Xc[et.currentWeapon].join(" / ")),e&&ei(et.synergy?"Synergi · Vatten leder ström. Tätare blixtar!":e+" · utlöses automatiskt i strid"),Zc();return}switch(t.dataset.action){case"story-next":{const e=mc;mc=void 0,e?.();break}case"walk":vc();break;case"prologue":Jn=1,qu();break;case"start":!qt.firstSignal&&Jn===1?qu():Lr();break;case"trial":Jn=1,Lr(!1,!0);break;case"hideout":jd();break;case"menu":Kd();break;case"pause":ho();break;case"close":Qe==="pause"&&Ye.start(),wn();break;case"controls":E1();break;case"settings":T1();break;case"back":He!=="menu"?ho():wn();break;case"deploy":Si&&vc(),A1();break;case"endless":Lr(!0);break;case"extract":_c("extract");break;case"retry-save":_c(et?.status==="dead"?"death":et?.status==="victory"?"victory":"extract");break}}});document.addEventListener("keydown",s=>{if(s.code==="Escape"){if(Qe==="cards"||Qe==="story"||Qe==="home")return;if(Si){vc();return}Qe?wn():He==="intro"||He==="run"?ho():He==="camp"&&Kd()}if(s.code==="Tab"&&!ao.hidden){const t=Array.from(Ui.querySelectorAll("button:not(:disabled), input")),e=t.indexOf(document.activeElement);t.length&&(s.shiftKey?e<=0:e===t.length-1)&&(s.preventDefault(),t[s.shiftKey?t.length-1:0].focus())}});function Qd(){const s=Math.max(1,ro.clientWidth),t=Math.max(1,ro.clientHeight);Je.setSize(s,t),Kn.aspect=s/t,Kn.updateProjectionMatrix()}document.addEventListener("visibilitychange",()=>{qs=0,document.hidden&&!Qe&&!Si&&He!=="menu"&&ho(!0)});window.addEventListener("resize",Qd);Qd();Kc();ar.inert=!1;ar.removeAttribute("aria-busy");function tf(s,t){const e=t.x-s.x,n=t.y-s.y;return["Norr","Nordost","Öster","Sydost","Söder","Sydväst","Väster","Nordväst"][Math.round(Math.atan2(e,-n)*4/Math.PI+8)%8]+" "+Math.ceil(Math.hypot(e,n))+" m"}function an(s,t){const e=nt(s);e.textContent!==t&&(e.textContent=t)}const js=Ss?"Håll handen":"Håll E";function ef(s,t,e){vn.update(t);const n=et?.objectives.find(d=>!d.complete&&Math.hypot(d.x-s.x,d.y-s.y)<1.75),i=n?void 0:vn.nearest(s);lo=i,fs=!1,e||(Ni=!1);const r=i&&!Wn(i)?i.kind:void 0,a=r&&oe.buildInfo(r).completed,o=!!n||!!a||!!i&&vn.canWork(i,oe);if(e&&!Ni&&i&&o){if(r&&a)return y1(r),!0;const d=Math.floor(i.progress);try{fs=vn.work(i,s,t,oe)}catch{return Ni=!0,ei("Lagringen är full. Frigör utrymme för att spara."),!0}if(fs&&Math.floor(i.progress)>d){const f=i.kind==="wood";if(Ye.impact(f?"wood":r?"build":"stone"),We.workImpact(i.x,i.y,f),qt.shake&&(Di=.068),i.cooldown>0){if(r)$c(),ei(Sn[r].label+" · "+(oe.buildInfo(r).completed?"Färdig":oe.buildInfo(r).next)),oe.buildInfo(r).completed&&Ye.reward();else if(Wn(i)){const p=Gn[i.kind];ei("+"+p.amount+" "+p.name+" · sparat i lägret")}Ni=!0}}}n&&e&&n.kind==="ore"&&!Ni&&n.progress%24===23&&(We.workImpact(n.x,n.y,!1),Ye.impact("stone"));const l=et?Xc[et.currentWeapon][Math.max(0,et.specialTier-1)]:"";Tn.updateHud(o,et?.currentWeapon??"none",et?.specialTier??0,(et?.loadout.length??0)>1,et?1-et.player.dashCooldown/.92:1,et?.readiness??1,l),et&&(an("special-label",l+"  "+Math.floor(et.charge)+"/12"),nt("charge-bar").style.setProperty("--charge",Math.floor(et.charge/12*100)+"%"),nt("charge-hud").dataset.tier=String(et.specialTier));const c=oe.state.resources,h=Object.values(c).join(":");zu!==h&&(zu=h,nt("field-stock").innerHTML=Object.keys(Gn).map(d=>'<span title="'+Gn[d].name+'">'+Mi(d)+" "+c[d]+"</span>").join("")),nt("work").hidden=!i&&!n,nt("work").classList.toggle("blocked",!o);const u=nt("work-progress");if(u.hidden=!0,i){if(Wn(i)){const d=Gn[i.kind];an("work-title",d.label+" · +"+d.amount+" "+d.name),an("work-info",js+" · "+(i.kind==="wood"?"Yxa":"Hacka")+" · "+Math.floor(i.progress)+"/"+i.hits)}else if(r){const d=oe.buildInfo(r);an("work-title",d.label+" · "+(d.next??"Öppet")),an("work-info",(o?js+"  ":"")+_f(i,oe))}!a&&i.progress>0&&(u.hidden=!1,Qn("work-progress",i.progress,i.hits))}else n&&(an("work-title",n.label),an("work-info",js+(n.kind==="ore"?" · Hacka":" · Aktivera")),u.hidden=!1,Qn("work-progress",n.progress,n.target));if(vn.camp){const d=oe.buildInfo("hearth"),f=d.phase===1&&c.stone<3?"stone":d.phase===2&&c.wood<3?"wood":void 0,p=f?vn.nodes.find(x=>x.kind===f&&!x.cooldown):vn.nodes.find(x=>x.kind==="hearth");an("objective-kind",d.completed?"FRISTADEN · BYGGMÅL":"UPPDRAG 01 · TÄND ELDEN"),an("objective",f==="stone"?"Bryt kalksten":f==="wood"?"Fäll en tall":d.next??"Gå till en tomt"),an("objective-guide",d.completed?"Vid elden finns uppdrag och färdigheter.":(p?tf(s,p)+" · ":"")+js+" vid målet.")}return!!i}function nf(s){if(fs&&lo){const t=lo;En.work(t.kind==="wood"?"axe":Wn(t)?"pick":"hammer",Math.atan2(t.x-s.x,t.y-s.y),t.progress)}else if(et){const t=et.objectives[1];!t.complete&&t.progress>0&&Math.hypot(s.x-t.x,s.y-t.y)<1.75&&yc&&En.work("pick",Math.atan2(t.x-s.x,t.y-s.y),t.progress/24)}}function R1(s,t){const e=Tn.sample(),n=jc;n.x=zi.clamp(n.x+e.moveX*s*4.8,-11,11),n.y=zi.clamp(n.y+e.moveY*s*4.8,-11,20);const i=rn==="blade"?Qr:rn==="stone"?{x:0,y:0}:Ys,r=Math.hypot(n.x-i.x,n.y-i.y)<1.85;Hi.position.set(i.x,.1,i.y),Hi.scale.setScalar(1+Math.sin(t/310)*.11),an("objective",rn==="blade"?"Hitta katanan på stigen":rn==="stone"?"Rör vid runstenen":"Återvänd till kapseln"),an("objective-guide",r?js+" vid ljuset.":tf(n,i)+" · Följ det gröna ljuset"),an("phase",rn==="blade"?"KAPSELN":rn==="stone"?"RINGEN":"SIGNALEN"),an("weapon-label",rn==="blade"?"OBEVÄPNAD":"KATANA"),Tn.updateHud(r,"none",0,!1,1,1,""),!Qe&&r&&e.interact&&(Ye.reward(),rn==="blade"?(Xi.visible=!1,oe.findBlade(),rn="stone",hs("Sera","RADIO · 02","Du slipade den åt mig när jag fyllde sexton. Du minns väl hur man håller den? Gå vidare norrut. Stenen där inne reagerar bara på din hand.","Ta katanan",wn)):rn==="stone"?(rn="capsule",qt.shake&&(Di=.7),Ye.impact("fall"),hs("Liv","RUNSTENEN · 03","En skiva av metall snurrar under min hand. Stenen sjunker. Under marken ropar någon ”!!#^!#”. Sedan hör jag det på svenska. ”Mamma, stäng dörren.”","Spring tillbaka",wn)):hs("Sera","TIDSANKARET · 04","Jag var sexton när du gick in i ringen. Nu är jag äldre än du. Meridian skickade dig efter plattan. Varje gång de spolar tillbaka dig står min klocka kvar.","Återställ minnet",()=>{hs("Liv","EXPEDITION 01 · SALISBURY","Modulen bränner till i nacken. Jag minns kartan. En linje från Salisbury till Göbekli Tepe och vidare under isen. Jag minns också mitt löfte till Sera. Den här gången ska jag komma hem.","Dra katanan",()=>{qt.firstSignal=!0,ls(qt),Lr()})})),En.explore(n.x,n.y,t/1e3,e.moveX,e.moveY,rn!=="blade"),co.set(n.x,0,n.y+(rn==="capsule"?1:-1.4))}function C1(s,t){const e=Tn.sample(),n=pi;if(!Qe&&!Si){n.x=zi.clamp(n.x+e.moveX*s*5.1,-19,14),n.y=zi.clamp(n.y+e.moveY*s*5.1,-11,12);for(const i of vn.nodes){if(Wn(i)||i.kind==="hearth"||!oe.state.buildings[i.kind])continue;const r=i.kind==="forge"?2.65:2;Math.abs(n.x-i.x)<r&&n.y<i.y-.17&&n.y>i.y-3.85&&(Math.min(r-Math.abs(n.x-i.x),i.y-.17-n.y,n.y-i.y+3.85)===r-Math.abs(n.x-i.x)?n.x=i.x+(n.x<i.x?-r:r):n.y=n.y>i.y-2?i.y-.17:i.y-3.85)}ef(n,s,e.interact),We.contact(n.x,n.y,Math.hypot(e.moveX,e.moveY))}En.explore(n.x,n.y,t/1e3,e.moveX,e.moveY,!1),nf(n),co.set(n.x,0,n.y-.8)}let yc=!1;function sf(s){requestAnimationFrame(sf);const t=s-Yu,e=Math.min(.085,t/1e3);if(Yu=s,document.hidden||He==="menu")return;if(Ss&&!Qe&&t<100&&(za+=(t-za)*.045,s-Wu>2500)){Wu=s;const i=Je.getPixelRatio();za>24&&i>.84?Je.setPixelRatio(Math.max(.82,i-.12)):za<17&&i<pc&&Je.setPixelRatio(Math.min(pc,i+.06))}if(qd<s&&(oo.hidden=!0),He==="intro")R1(e,s);else if(He==="run"&&et){const i=et;if(!Qe){qs+=e;const r=1/60;for(;qs>=r&&(i.status==="active"||i.status==="surge");){const a=Tn.sample();i.status==="active"?((ef(i.player,r,a.interact)||Ni)&&(a.interact=!1),yc=a.interact,(a.interact||fs)&&(a.attack=!1,a.special=!1)):(fs=!1,yc=!1);const o=i.elapsed;i.step(a),We.contact(i.player.x,i.player.y,Math.hypot(a.moveX,a.moveY)),En.consume(i),qs-=r,Ye.play(i.events);for(const l of i.events){if(l.type==="warning"&&i.elapsed<33&&ei("Röd ring · lämna området eller dasha"),l.type==="charge"){const c=nt("level-flash");c.textContent="LEVEL UP  ·  "+l.power,c.hidden=!1}l.type==="special"&&l.message&&ei(l.message),(l.type==="surge"||l.type==="power"&&l.powerId==="meteor"&&l.powerPhase==="impact")&&(qt.shake&&(Di=.48),We.workImpact(l.x,l.y,!1,!0)),qt.shake&&["explosion","hurt","parry"].includes(l.type)&&(Di=Math.max(Di,l.type==="explosion"?.31:.15)),l.message&&["objective","checkpoint","phase"].includes(l.type)&&ei(l.message)}if(i.endless)for(const l of m1(o,i.elapsed))oe.awardMilestone(l)&&ei("Permanent milstolpe · "+l+" min")}Jd(),i.status==="cards"?(qs=0,nt("level-flash").hidden=!0,w1()):(i.status==="dead"||i.status==="victory")&&_c(i.status==="dead"?"death":"victory")}et&&(s-Xu>85&&(Zc(),Xu=s),En.sync(et,Qe?0:e),nf(et.player),co.set(et.player.x+et.player.aimX*.55,0,et.player.y+et.player.aimY*.55))}else C1(e,s);!Qe&&!Si&&Ye.music(He==="run"),We.update(s/1e3),Fi.lerp(co,1-Math.exp(-e*9)),Di*=Math.pow(.06,e);const n=He==="run"?Kn.aspect<.8?18.8:13.9:Kn.aspect<.8?13.5:10.4;Kn.position.set(Fi.x+Math.sin(s/20)*Di,n,Fi.z+n*.53),Kn.lookAt(Fi.x,0,Fi.z),Kn.updateMatrixWorld(),(He==="camp"||et)&&vo.render(et?.player??pi,Kn,s/1e3,oe,i=>{Ye.impact("fall");const r=i.x+Math.sin(i.yaw)*3,a=i.y+Math.cos(i.yaw)*3;We.workImpact(r,a,!0,!0),qt.shake&&(Di=.21)}),Je.render(hr,Kn)}requestAnimationFrame(sf);
