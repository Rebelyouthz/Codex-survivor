(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();const Ba=["wood","stone","ore","scrap","essence","goldOre"],Gf=["strength","agility","vitality","precision"],ln=["Common","Uncommon","Rare","Epic","Legendary","Relic","Mythical"],al=["melee","ranged","armor"],Hf=["mossling","sparkwing"],d0=["egg","juvenile","adult"],Wf=["home","expedition","patrol"],u0=1e9,Ln={hearth:{label:"Härd",requires:[],phases:[{label:"Röj gläntan",cost:{}},{label:"Lägg stenringen",cost:{stone:3}},{label:"Tänd elden",cost:{wood:3}}]},home:{label:"Stuga",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Sätt syllar och res reglarna",cost:{wood:8}},{label:"Spika väggar, golv och tak",cost:{wood:8,scrap:2}},{label:"Möblera stugan",cost:{wood:3}}]},forge:{label:"Smedja",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res reglarna",cost:{wood:6}},{label:"Lägg taket",cost:{wood:4}},{label:"Montera ässjan",cost:{stone:3,ore:3}}]},shop:{label:"Handelsbod",requires:["hearth","stash"],phases:[{label:"Lägg golvet",cost:{wood:5,stone:2}},{label:"Res väggar och tak",cost:{wood:6}},{label:"Montera disken",cost:{wood:3,scrap:2}}]},questboard:{label:"Missionshus",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:3}},{label:"Res stommen",cost:{wood:5}},{label:"Häng upp uppdragstavlan",cost:{wood:2,scrap:1}}]},stash:{label:"Förråd",requires:["hearth"],phases:[{label:"Lägg golvet",cost:{stone:3}},{label:"Res väggar och tak",cost:{wood:5}},{label:"Montera lådorna",cost:{wood:3}}]},hatchery:{label:"Kläckeri",requires:["hearth"],phases:[{label:"Röj och hägna in",cost:{wood:5}},{label:"Bygg ett skydd",cost:{wood:4,stone:2}},{label:"Montera kuvösen",cost:{scrap:4,essence:2}}]},ripperdoc:{label:"Implantatklinik",requires:["forge","questboard"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res väggar och tak",cost:{wood:6,scrap:3}},{label:"Starta klinikens system",cost:{ore:6,essence:4}}]}},Hr={dash:{label:"Kedjedash",cost:1,requires:[]},counter:{label:"Kontring",cost:1,requires:[]},"dual-wield":{label:"Dubbla pistoler",cost:2,requires:["dash"]},finisher:{label:"Luftavslut",cost:2,requires:["counter"]}},ol={"wood-bundle":{label:"Virke",cost:{scrap:3},gain:{wood:5}},"stone-bundle":{label:"Byggsten",cost:{scrap:3},gain:{stone:5}},"ore-bundle":{label:"Smältmalm",cost:{scrap:5},gain:{ore:3}}},za={"hydraulic-legs":{label:"Hydrauliska ben",description:"Ökad rörelsehastighet.",cost:{ore:4,scrap:6}},"infrared-optics":{label:"Infraröd optik",description:"Förstärkta distansträffar.",cost:{scrap:5,essence:3}},"titan-frame":{label:"Titanskelett",description:"Ökad maximal hälsa.",cost:{ore:8,scrap:3}},"neural-link":{label:"Neurolänk",description:"Snabbare återhämtning för specialförmågor.",cost:{scrap:7,essence:6}}},ge={katana:{label:"Katana",slot:"melee",cost:{ore:3,wood:1},mods:["wrap","edge","guard","sheath"]},pistol:{label:"Pistol",slot:"ranged",cost:{ore:2,scrap:2},mods:["sight","magazine","barrel","muzzle"]},smg:{label:"Kulsprutepistol",slot:"ranged",cost:{ore:3,scrap:3},mods:["sight","magazine","barrel","muzzle"]},rifle:{label:"Automatkarbin",slot:"ranged",cost:{ore:7,scrap:5},mods:["sight","magazine","barrel","muzzle"]},shotgun:{label:"Hagelgevär",slot:"ranged",cost:{ore:4,scrap:3},mods:["sight","magazine","barrel","muzzle"]},machinegun:{label:"Kulspruta",slot:"ranged",cost:{ore:6,scrap:6},mods:["sight","magazine","barrel","muzzle"]},launcher:{label:"Raketkastare",slot:"ranged",cost:{ore:9,scrap:6},mods:["sight","barrel","muzzle"]},prism:{label:"Prismalans",slot:"ranged",cost:{ore:7,essence:4},mods:["sight","muzzle","magazine"]},frost:{label:"Rimfrost",slot:"ranged",cost:{ore:5,essence:3},mods:["magazine","barrel","muzzle"]},armor:{label:"Skyddsväst",slot:"armor",cost:{ore:2,scrap:3}},"ember-rune":{label:"Glödruna",slot:"rune",cost:{essence:3,stone:1}},"frost-rune":{label:"Frostruna",slot:"rune",cost:{essence:3,stone:1}},optic:{label:"Reflexsikte",slot:"sight",cost:{scrap:3,essence:1}},magazine:{label:"Större magasin",slot:"magazine",cost:{ore:2,scrap:2}},barrel:{label:"Precisionspipa",slot:"barrel",cost:{ore:3,scrap:1}},muzzle:{label:"Ekomynning",slot:"muzzle",cost:{ore:2,essence:1}},edge:{label:"Runegg",slot:"edge",cost:{ore:2,scrap:1}},guard:{label:"Parerplåt",slot:"guard",cost:{ore:1,scrap:1}},sheath:{label:"Vindslida",slot:"sheath",cost:{wood:2,essence:1}},wrap:{label:"Handtagslindning",slot:"wrap",cost:{wood:1,scrap:2}}},ll={timber:{label:"Sågat virke",cost:6,gain:{wood:10}},chalk:{label:"Byggsten",cost:5,gain:{stone:8}},metal:{label:"Järnmalm",cost:8,gain:{ore:5}},parts:{label:"Kapseldelar",cost:6,gain:{scrap:5}},shard:{label:"Ekokristaller",cost:12,gain:{essence:3}}},Wr={hearth:{coins:12,title:"En eld vid vattnet",goal:"Tänd härden i gläntan",reward:{scrap:3,essence:1}},rescue:{coins:15,title:"Den andra signalen",goal:"Aktivera ett tidsrelä i fält",reward:{ore:5,essence:3}},cache:{coins:8,title:"Under kalken",goal:"Bryt den markerade ådern i fält",reward:{wood:8,stone:5}},hunt:{coins:10,title:"Skuggor över ringen",goal:"Besegra fem flygare",reward:{essence:6,scrap:5}},merchant:{coins:6,title:"Vittnet vid västra stigen",goal:"Tala med vandraren Inez utanför skyddsringen",reward:{wood:4,ore:2}},forge:{coins:10,title:"Låna min hammare",goal:"Bygg smedjan vid bäcken",reward:{stone:4,scrap:3}},survey:{coins:14,title:"Guldet i sprickan",goal:"Bryt guldmalm i yttersta stenröset",reward:{essence:2,ore:3}},questboard:{coins:15,title:"Frekvens 17",goal:"Res missionshuset",reward:{wood:8,stone:5}},home:{coins:18,title:"Två koppar vid bordet",goal:"Färdigställ stugan",reward:{essence:5,ore:3}}};function de(s,t=u0){return typeof s=="number"&&Number.isSafeInteger(s)&&s>=0?Math.min(s,t):0}function Wn(s){return typeof s=="object"&&s!==null&&!Array.isArray(s)?s:{}}function ji(s){return Array.isArray(s)?s:[]}function Cn(s,t){return typeof t=="string"&&s.some(e=>e===t)}function li(s,t){return typeof t=="string"&&Object.hasOwn(s,t)}function Ol(s,t){return Object.fromEntries(s.map(e=>[e,t(e)]))}const f0=Object.keys(Ln);function Xf(s){return de(s)===s&&(s>=10||[1,2,4,5,7].includes(s))}function qf(s){return 1+Math.floor((Math.sqrt(1+s/12.5)-1)/2)}function p0(s){const t=new Map,e=new Map;for(const i of ji(s)){const r=Wn(i);if(typeof r.id!="string"||!r.id||!li(ge,r.kind)||t.has(r.id))continue;const a=de(r.tier,5)||1;t.set(r.id,{id:r.id,kind:r.kind,level:de(r.level,a*3)||1,rarity:Cn(ln,r.rarity)?r.rarity:"Common",tier:a,mods:{}}),e.set(r.id,r)}const n=new Set;for(const i of t.values()){const r=ge[i.kind];if(!Cn(al,r.slot))continue;const a=e.get(i.id),o=typeof a.runeId=="string"?t.get(a.runeId):void 0;o&&ge[o.kind].slot==="rune"&&!n.has(o.id)&&(i.runeId=o.id,n.add(o.id));const l=Wn(a.mods);for(const c of r.mods??[]){const h=l[c],d=typeof h=="string"?t.get(h):void 0;d&&ge[d.kind].slot===c&&!n.has(d.id)&&(i.mods[c]=d.id,n.add(d.id))}}return t}function m0(s){const t=Wn(s),e=Wn(t.resources),n=Wn(t.buildings),i=Wn(t.hero),r=Wn(i.attributes),a=Wn(t.inventory),o=Wn(a.equipped),l=Wn(t.stats),c=p0(a.items),h={};for(const p of al){const x=o[p],g=typeof x=="string"?c.get(x):void 0;g&&ge[g.kind].slot===p&&(h[p]=g.id)}const d=new Map;let u=!1;for(const p of ji(t.pets)){const x=Wn(p);if(typeof x.id!="string"||!x.id||d.has(x.id)||!Cn(Hf,x.species))continue;const g=Cn(d0,x.stage)?x.stage:"egg";let m=Cn(Wf,x.assignment)&&g==="adult"?x.assignment:"home";m==="expedition"&&(u&&(m="home"),u=!0),d.set(x.id,{id:x.id,species:x.species,stage:g,assignment:m})}const f=de(i.xp);return{version:1,coins:de(t.coins),memories:[...new Set(ji(t.memories).filter(p=>typeof p=="string"&&/^[a-z0-9-]{1,48}$/.test(p)))].slice(0,200),claimed:[...new Set(ji(t.claimed).filter(p=>li(Wr,p)))],signals:de(t.signals),wings:de(t.wings),veins:de(t.veins),research:["rift","nova"].flatMap(p=>{const x=ji(t.research).map(Wn).find(g=>g.id===p);return x&&Cn(ln,x.rarity)?[{id:p,rarity:x.rarity}]:[]}),unlockedStage:de(t.unlockedStage,3)||1,resources:Ol(Ba,p=>de(e[p])),buildings:Ol(f0,p=>de(n[p],Ln[p].phases.length)),hero:{level:qf(f),xp:f,rarity:Cn(ln,i.rarity)?i.rarity:"Common",attributePoints:de(i.attributePoints),skillPoints:de(i.skillPoints),attributes:Ol(Gf,p=>de(r[p])),skills:[...new Set(ji(i.skills).filter(p=>li(Hr,p)))],implants:[...new Set(ji(i.implants).filter(p=>li(za,p)))]},inventory:{items:[...c.values()],equipped:h},pets:[...d.values()],milestones:[...new Set(ji(t.milestones).filter(Xf))].sort((p,x)=>p-x),stats:{deaths:de(l.deaths),extractions:de(l.extractions),victories:de(l.victories)},completedRuns:[...new Set(ji(t.completedRuns).filter(p=>typeof p=="string"&&p.length>0))],nextId:de(t.nextId)||1}}function Uc(s){if(typeof s!="object"||s===null)return s;for(const t of Object.values(s))Uc(t);return Object.freeze(s)}function hs(s,t={}){for(const e of Ba)s.resources[e]=de(s.resources[e]+de(t[e]))}function ti(s,t){if(Ba.some(e=>s.resources[e]<(t[e]??0)))return!1;for(const e of Ba)s.resources[e]-=t[e]??0;return!0}function tn(s,t){return s.buildings[t]===Ln[t].phases.length}function so(s,t){return s.inventory.items.some(e=>e.runeId===t||Object.values(e.mods).includes(t))}function ro(s,t){let e;do e=t+s.nextId++;while(s.inventory.items.some(n=>n.id===e)||s.pets.some(n=>n.id===e));return e}class g0{#t;#i;#n=!1;constructor(t,e){this.#t=Uc(m0(t)),this.#i=e}get state(){return this.#t}#e(t){if(this.#n)return!1;const e=structuredClone(this.#t);if(!t(e))return!1;this.#n=!0;try{const n=Uc(e);return this.#i?.(n),this.#t=n,!0}finally{this.#n=!1}}remember(t){return!/^[a-z0-9-]{1,48}$/.test(t)||this.#t.memories.includes(t)||this.#t.memories.length>=200?!1:this.#e(e=>(e.memories.push(t),!0))}bonuses(){const t=e=>Number(tn(this.#t,e));return{health:12*t("hearth")+10*t("home")+6*t("stash"),damage:.1*t("forge")+.05*t("questboard"),speed:.2*t("shop")}}mint(){return!tn(this.#t,"forge")||!this.#t.resources.goldOre?!1:this.#e(t=>(t.resources.goldOre--,t.coins=de(t.coins+18),!0))}purchase(t){return li(ll,t)?this.#e(e=>{const n=ll[t];return e.coins<n.cost?!1:(e.coins-=n.cost,hs(e,n.gain),!0)}):!1}gather(t,e=1){return!Cn(Ba,t)||de(e)===0?!1:this.#e(n=>(hs(n,{[t]:e}),t==="goldOre"&&!n.memories.includes("mined-gold")&&n.memories.push("mined-gold"),!0))}buildInfo(t){const e=Ln[t],n=this.#t.buildings[t],i=e.phases[n];return{label:e.label,phase:n,completed:!i,next:i?.label??null,cost:{...i?.cost},blockedBy:e.requires.filter(r=>!tn(this.#t,r))}}build(t){if(!li(Ln,t))return!1;const e=this.buildInfo(t);return e.completed||e.blockedBy.length?!1:this.#e(n=>ti(n,e.cost)?(n.buildings[t]++,!0):!1)}finishRun(t){if(!["death","extract","victory"].includes(t.outcome)||t.id&&this.#t.completedRuns.includes(t.id))return!1;const e=t.stage??1;return!Number.isInteger(e)||e<1||e>this.#t.unlockedStage?!1:this.#e(n=>{t.id&&n.completedRuns.push(t.id);const i=t.outcome==="death"?"deaths":t.outcome==="extract"?"extractions":"victories";n.stats[i]++,t.outcome==="victory"&&(n.coins=de(n.coins+20*e)),t.outcome==="victory"&&(n.unlockedStage=Math.max(n.unlockedStage,Math.min(3,e+1))),n.signals+=t.relay?1:0,n.veins+=t.vein?1:0,n.wings+=de(t.wings),hs(n,t.secured),t.outcome!=="death"&&hs(n,t.loot),n.hero.xp=de(n.hero.xp+de(t.xp));const r=qf(n.hero.xp),a=r-n.hero.level;n.hero.level=r,n.hero.attributePoints=de(n.hero.attributePoints+a),n.hero.skillPoints=de(n.hero.skillPoints+a);for(const o of n.pets)o.assignment==="expedition"&&(o.assignment="home");return!0})}questReady(t){return t==="survey"?this.#t.memories.includes("mined-gold"):t==="merchant"?this.#t.memories.includes("trader"):t==="hearth"||t==="home"||t==="forge"||t==="questboard"?tn(this.#t,t):t==="rescue"?this.#t.signals>0:t==="cache"?this.#t.veins>0:this.#t.wings>=5}claimQuest(t){return!li(Wr,t)||this.#t.claimed.includes(t)||!this.questReady(t)?!1:this.#e(e=>(e.claimed.push(t),e.coins=de(e.coins+Wr[t].coins),hs(e,Wr[t].reward),!0))}research(t){return!tn(this.#t,"questboard")||this.#t.research.length>=2||!(t>=0&&t<1)?!1:this.#e(e=>{if(!ti(e,{essence:3}))return!1;const n=t<.4?"Common":t<.68?"Uncommon":t<.86?"Rare":t<.95?"Epic":t<.99?"Legendary":"Mythical";return e.research.push({id:e.research.some(i=>i.id==="rift")?"nova":"rift",rarity:n}),!0})}findBlade(){return this.#t.inventory.items.some(t=>t.kind==="katana")?!1:this.#e(t=>{const e=ro(t,"item-");return t.inventory.items.push({id:e,kind:"katana",rarity:"Common",level:1,tier:1,mods:{}}),t.inventory.equipped.melee=e,!0})}awardMilestone(t){return!Xf(t)||this.#t.milestones.includes(t)?!1:this.#e(e=>(e.milestones.push(t),e.milestones.sort((n,i)=>n-i),hs(e,{essence:Math.min(t,10)}),!0))}spendAttribute(t){return!Cn(Gf,t)||!this.#t.hero.attributePoints?!1:this.#e(e=>(e.hero.attributePoints--,e.hero.attributes[t]++,!0))}learnSkill(t){if(!li(Hr,t))return!1;const e=Hr[t],n=this.#t.hero;return n.skills.includes(t)||n.skillPoints<e.cost||e.requires.some(i=>!n.skills.includes(i))?!1:this.#e(i=>(i.hero.skillPoints-=e.cost,i.hero.skills.push(t),!0))}ascendHero(){return this.#e(t=>{const e=ln.indexOf(t.hero.rarity)+1;return e>=ln.length||t.hero.level<(e+1)*2||!ti(t,{essence:e*4})?!1:(t.hero.rarity=ln[e],!0)})}trade(t){return!li(ol,t)||!tn(this.#t,"shop")?!1:this.#e(e=>{const n=ol[t];return ti(e,n.cost)?(hs(e,n.gain),!0):!1})}installImplant(t){return!li(za,t)||!tn(this.#t,"ripperdoc")||this.#t.hero.implants.includes(t)?!1:this.#e(e=>ti(e,za[t].cost)?(e.hero.implants.push(t),!0):!1)}forge(t){return!li(ge,t)||!tn(this.#t,"forge")?!1:this.#e(e=>ti(e,ge[t].cost)?(e.inventory.items.push({id:ro(e,"item-"),kind:t,level:1,rarity:"Common",tier:1,mods:{}}),!0):!1)}equip(t){return this.#e(e=>{const n=e.inventory.items.find(r=>r.id===t);if(!n)return!1;const i=ge[n.kind].slot;return Cn(al,i)?(e.inventory.equipped[i]=t,!0):!1})}upgradeItem(t){return this.#e(e=>{if(!tn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.level>=n.tier*3||!ti(e,{scrap:n.level+1})?!1:(n.level++,!0)})}ascendItem(t){return this.#e(e=>{if(!tn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.tier>=5||n.level<n.tier*3||!ti(e,{ore:n.tier*3,essence:n.tier*2})?!1:(n.tier++,!0)})}mergeItems(t,e){return t===e?!1:this.#e(n=>{if(!tn(n,"forge")||so(n,e)||Object.values(n.inventory.equipped).includes(e))return!1;const i=n.inventory.items.find(o=>o.id===t),r=n.inventory.items.find(o=>o.id===e);if(!i||!r||i.kind!==r.kind||i.tier!==r.tier||i.rarity!==r.rarity)return!1;const a=ln[ln.indexOf(i.rarity)+1];return a?(i.rarity=a,i.level=Math.max(i.level,r.level),n.inventory.items=n.inventory.items.filter(o=>o.id!==e),!0):!1})}salvageItem(t){return this.#e(e=>{if(!tn(e,"forge")||so(e,t)||Object.values(e.inventory.equipped).includes(t))return!1;const n=e.inventory.items.find(i=>i.id===t);return n?(e.inventory.items=e.inventory.items.filter(i=>i.id!==t),hs(e,{scrap:n.tier+n.level-1}),!0):!1})}socketRune(t,e){return this.#e(n=>{if(!tn(n,"forge"))return!1;const i=n.inventory.items.find(a=>a.id===t);if(!i||!Cn(al,ge[i.kind].slot))return!1;if(e===void 0)return delete i.runeId,!0;const r=n.inventory.items.find(a=>a.id===e);return!r||ge[r.kind].slot!=="rune"||so(n,e)?!1:(i.runeId=e,!0)})}attachMod(t,e,n){return this.#e(i=>{if(!tn(i,"forge"))return!1;const r=i.inventory.items.find(o=>o.id===t);if(!r||!ge[r.kind].mods?.includes(e))return!1;if(n===void 0)return delete r.mods[e],!0;const a=i.inventory.items.find(o=>o.id===n);return!a||ge[a.kind].slot!==e||so(i,n)?!1:(r.mods[e]=n,!0)})}findEgg(t){return Cn(Hf,t)?this.#e(e=>!tn(e,"hatchery")||!ti(e,{essence:1})?!1:(e.pets.push({id:ro(e,"pet-"),species:t,stage:"egg",assignment:"home"}),!0)):!1}petCare(t){return this.#e(e=>{const n=e.pets.find(i=>i.id===t);return!n||n.assignment!=="home"||n.stage==="adult"||!ti(e,{essence:1})?!1:(n.stage=n.stage==="egg"?"juvenile":"adult",!0)})}assignPet(t,e){return Cn(Wf,e)?this.#e(n=>{const i=n.pets.find(r=>r.id===t);return!i||i.stage!=="adult"||e==="expedition"&&n.pets.some(r=>r.id!==t&&r.assignment==="expedition")?!1:(i.assignment=e,!0)}):!1}breedPets(t,e){return t===e?!1:this.#e(n=>{const i=n.pets.filter(r=>r.id===t||r.id===e);return i.length!==2||i.some(r=>r.stage!=="adult"||r.assignment!=="home")||i[0].species!==i[1].species||!ti(n,{essence:3})?!1:(n.pets.push({id:ro(n,"pet-"),species:i[0].species,stage:"egg",assignment:"home"}),!0)})}}const un={goldOre:{label:"Guldåder",name:"guldmalm",amount:1,hits:5,color:16763958},wood:{label:"Tall",name:"trä",amount:6,hits:4,color:11659415},stone:{label:"Kalksten",name:"sten",amount:5,hits:3,color:15328206},ore:{label:"Järnmalm",name:"malm",amount:4,hits:4,color:16756319},scrap:{label:"Kapselvrak",name:"skrot",amount:3,hits:3,color:9886207},essence:{label:"Ekoskärva",name:"essens",amount:2,hits:4,color:13736703}},Gd={hearth:[-3.1,3.3],home:[2.4,3.55],forge:[4.2,-3.6],shop:[9.5,.3],questboard:[-4.7,-4.5],stash:[5.9,6.9],hatchery:[-8,6.2],ripperdoc:[.5,-9.3]};function vi(s){return Object.hasOwn(un,s.kind)}function x0(s,t){if(vi(s))return"";const e=t.buildInfo(s.kind);return e.blockedBy.length?"Kräver "+e.blockedBy.map(n=>Ln[n].label).join(" + "):Object.keys(e.cost).map(n=>t.state.resources[n]+"/"+e.cost[n]+" "+un[n].name).join(" · ")}class Yf{nodes=[];camp;constructor(t){this.camp=t;const e=(i,r,a)=>{this.nodes.push({kind:i,x:r,y:a,hits:Object.hasOwn(un,i)?un[i].hits:3,progress:0,cooldown:0,yaw:0,pulse:0})},n=t?[["stone",-4,-13.8],["wood",-12.8,2],["wood",-15,6],["wood",-19,9],["ore",-19,-2],["scrap",-17,-11],["wood",-12,-15],["stone",-11,-9],["essence",-21,4],["ore",-9,15],["stone",-4,17],["wood",-14,17],["scrap",4,15],["wood",10,13],["ore",15,8],["stone",13,3],["wood",19,6],["scrap",18,-3],["wood",14,-8],["stone",13,-16],["ore",8,-14],["essence",3,-17],["wood",-1,-21],["scrap",-8,-21],["stone",22,4],["ore",9,21],["wood",-4,22],["goldOre",17.5,-17]]:[["wood",-3.9,1.9],["stone",3.3,-2.3],["ore",-1,-5.1],["scrap",3.1,4.1],["essence",-9,3.6],["wood",11,0],["stone",-11,-9],["ore",-11,6],["scrap",-3,-13],["essence",11,-8],["wood",-14,4],["wood",-15,7],["wood",14,-11],["wood",-9,14],["stone",7,13],["ore",-1,12],["essence",-18,-4],["scrap",19,6],["wood",16,15],["ore",-16,-16],["scrap",-4,20],["wood",4,-19],["stone",-22,5],["wood",20,-3],["ore",0,-23]];for(const i of n)e(...i);if(t)for(const i of Object.keys(Gd))e(i,...Gd[i])}update(t){for(const e of this.nodes)e.pulse=Math.max(0,e.pulse-t),e.cooldown>0&&(e.cooldown=Math.max(0,e.cooldown-t),e.cooldown||(e.progress=0))}contact(t,e,n,i){const r=n-t,a=i-e,o=r*r+a*a;if(!o)return;let l,c=1/0;for(const h of this.nodes){if(h.cooldown>0||!vi(h))continue;const d=t-h.x,u=e-h.y,f=h.kind==="wood"?.26:h.kind==="scrap"?.48:.73,p=d*d+u*u-f*f,x=d*r+u*a;if(x>=0||p<=0)continue;const g=x*x-o*p;if(g<0)continue;const m=(-x-Math.sqrt(g))/o;m>=0&&m<=1&&m<c&&(l=h,c=m)}if(l)return{node:l,fraction:c}}nearest(t,e=2.05){let n;for(const i of this.nodes){if(i.cooldown>0)continue;const r=Math.hypot(i.x-t.x,i.y-t.y);r<e&&(e=r,n=i)}return n}canWork(t,e){if(t.cooldown>0)return!1;if(vi(t))return!0;if(!this.camp)return!1;const n=e.buildInfo(t.kind);return!n.completed&&!n.blockedBy.length&&Object.keys(n.cost).every(i=>e.state.resources[i]>=(n.cost[i]??0))}work(t,e,n,i){if(!this.nodes.includes(t)||!this.canWork(t,i)||Math.hypot(t.x-e.x,t.y-e.y)>2.05||!(n>0))return!1;const r=Math.floor(t.progress);if(t.progress+=Math.min(n,.09)/.42,Math.floor(t.progress)===r)return!0;if(t.yaw=Math.atan2(t.x-e.x,t.y-e.y),t.pulse=.26,t.progress>=t.hits){if(vi(t)){const a=un[t.kind];i.gather(t.kind,a.amount),t.cooldown=t.kind==="goldOre"?300:this.camp?40:75}else i.build(t.kind),t.cooldown=.72;t.progress=t.hits}return!0}}const v0=["hearth","forge","questboard","home","stash","shop","hatchery","ripperdoc"];function y0(s,t,e){const n=t.nodes.find(i=>i.kind==="hearth");for(const[i,r]of v0.entries()){const a=s.buildInfo(r),o="BYGGUPPDRAG 0"+(i+1)+" · "+a.label.toUpperCase();if(a.completed){if((r==="hearth"||r==="forge"||r==="questboard"||r==="home")&&!s.state.claimed.includes(r))return{chapter:o,title:"Hämta belöning vid elden",node:n,claim:!0};if(r==="hearth"&&!s.state.memories.includes("trader"))return{chapter:"SIDOUPPDRAG · VÄST",title:"Hitta vandraren Inez",trader:!0};continue}const l=Object.keys(a.cost).find(c=>s.state.resources[c]<(a.cost[c]??0));if(l){const c=s.state.resources,h=t.nodes.filter(f=>f.kind===l),d=f=>Math.hypot(f.x-e.x,f.y-e.y),u=h.sort((f,p)=>f.cooldown-p.cooldown||d(f)-d(p))[0];return{chapter:o,title:(l==="wood"?"Fäll en tall":l==="scrap"?"Bärga skrot":"Bryt "+un[l].name)+" · "+c[l]+"/"+a.cost[l],node:u}}return{chapter:o,title:a.next,node:t.nodes.find(c=>c.kind===r)}}return s.state.memories.includes("mined-gold")?{chapter:"FRISTADEN",title:"Välj expedition eller sök fler fynd",node:t.nodes.find(i=>i.kind==="questboard")}:{chapter:"SIDOUPPDRAG · GULD",title:"Sök i nordöstra brottet",node:t.nodes.find(i=>i.kind==="goldOre")}}const Qh="182",_0=0,Hd=1,M0=2,Pa=1,b0=2,ba=3,Is=0,Mn=1,Xe=2,is=0,Xr=1,Kr=2,Wd=3,Xd=4,S0=5,Ks=100,w0=101,E0=102,T0=103,A0=104,R0=200,C0=201,P0=202,k0=203,Fc=204,Oc=205,L0=206,I0=207,D0=208,N0=209,U0=210,F0=211,O0=212,B0=213,z0=214,Bc=0,zc=1,Vc=2,Jr=3,Gc=4,Hc=5,Wc=6,Xc=7,td=0,V0=1,G0=2,Ni=0,jf=1,Zf=2,$f=3,ed=4,Kf=5,Jf=6,Qf=7,qd="attached",H0="detached",tp=300,ar=301,Qr=302,qc=303,Yc=304,Tl=306,cl=1e3,es=1001,jc=1002,qe=1003,W0=1004,ao=1005,Ye=1006,Bl=1007,ws=1008,kn=1009,ep=1010,np=1011,Va=1012,nd=1013,Fi=1014,$n=1015,os=1016,id=1017,sd=1018,Ga=1020,ip=35902,sp=35899,rp=1021,ap=1022,Kn=1023,ls=1026,er=1027,rd=1028,ad=1029,ta=1030,od=1031,ld=1033,Yo=33776,jo=33777,Zo=33778,$o=33779,Zc=35840,$c=35841,Kc=35842,Jc=35843,Qc=36196,th=37492,eh=37496,nh=37488,ih=37489,sh=37490,rh=37491,ah=37808,oh=37809,lh=37810,ch=37811,hh=37812,dh=37813,uh=37814,fh=37815,ph=37816,mh=37817,gh=37818,xh=37819,vh=37820,yh=37821,_h=36492,Mh=36494,bh=36495,Sh=36283,wh=36284,Eh=36285,Th=36286,X0=3200,cd=0,q0=1,bs="",qn="srgb",ea="srgb-linear",hl="linear",he="srgb",fr=7680,Yd=519,Y0=512,j0=513,Z0=514,hd=515,$0=516,K0=517,dd=518,J0=519,jd=35044,Li=35048,Zd="300 es",Ii=2e3,dl=2001;function op(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function ul(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Q0(){const s=ul("canvas");return s.style.display="block",s}const $d={};function Kd(...s){const t="THREE."+s.shift();console.log(t,...s)}function Dt(...s){const t="THREE."+s.shift();console.warn(t,...s)}function ie(...s){const t="THREE."+s.shift();console.error(t,...s)}function Ha(...s){const t=s.join(" ");t in $d||($d[t]=!0,Dt(...s))}function tm(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}class ra{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Jd=1234567;const ka=Math.PI/180,Wa=180/Math.PI;function Fs(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(je[s&255]+je[s>>8&255]+je[s>>16&255]+je[s>>24&255]+"-"+je[t&255]+je[t>>8&255]+"-"+je[t>>16&15|64]+je[t>>24&255]+"-"+je[e&63|128]+je[e>>8&255]+"-"+je[e>>16&255]+je[e>>24&255]+je[n&255]+je[n>>8&255]+je[n>>16&255]+je[n>>24&255]).toLowerCase()}function te(s,t,e){return Math.max(t,Math.min(e,s))}function ud(s,t){return(s%t+t)%t}function em(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function nm(s,t,e){return s!==t?(e-s)/(t-s):0}function La(s,t,e){return(1-e)*s+e*t}function im(s,t,e,n){return La(s,t,1-Math.exp(-e*n))}function sm(s,t=1){return t-Math.abs(ud(s,t*2)-t)}function rm(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function am(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function om(s,t){return s+Math.floor(Math.random()*(t-s+1))}function lm(s,t){return s+Math.random()*(t-s)}function cm(s){return s*(.5-Math.random())}function hm(s){s!==void 0&&(Jd=s);let t=Jd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function dm(s){return s*ka}function um(s){return s*Wa}function fm(s){return(s&s-1)===0&&s!==0}function pm(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function mm(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function gm(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),u=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*d,l*u,o*c);break;case"YZY":s.set(l*u,o*h,l*d,o*c);break;case"ZXZ":s.set(l*d,l*u,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:Dt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ir(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function nn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Re={DEG2RAD:ka,RAD2DEG:Wa,generateUUID:Fs,clamp:te,euclideanModulo:ud,mapLinear:em,inverseLerp:nm,lerp:La,damp:im,pingpong:sm,smoothstep:rm,smootherstep:am,randInt:om,randFloat:lm,randFloatSpread:cm,seededRandom:hm,degToRad:dm,radToDeg:um,isPowerOfTwo:fm,ceilPowerOfTwo:pm,floorPowerOfTwo:mm,setQuaternionFromProperEuler:gm,normalize:nn,denormalize:Ir};class xt{constructor(t=0,e=0){xt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class cs{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3],u=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(o<=0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(o>=1){t[e+0]=u,t[e+1]=f,t[e+2]=p,t[e+3]=x;return}if(d!==x||l!==u||c!==f||h!==p){let g=l*u+c*f+h*p+d*x;g<0&&(u=-u,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){const v=Math.acos(g),y=Math.sin(v);m=Math.sin(m*v)/y,o=Math.sin(o*v)/y,l=l*m+u*o,c=c*m+f*o,h=h*m+p*o,d=d*m+x*o}else{l=l*m+u*o,c=c*m+f*o,h=h*m+p*o,d=d*m+x*o;const v=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=v,c*=v,h*=v,d*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],d=r[a],u=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*d+l*f-c*u,t[e+1]=l*p+h*u+c*d-o*f,t[e+2]=c*p+h*f+o*u-l*d,t[e+3]=h*p-o*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),d=o(r/2),u=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:Dt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e<=0)return this;if(e>=1)return this.copy(t);let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class k{constructor(t=0,e=0,n=0){k.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Qd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Qd.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=i+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zl.copy(this).projectOnVector(t),this.sub(zl)}reflect(t){return this.sub(zl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const zl=new k,Qd=new cs;class Yt{constructor(t,e,n,i,r,a,o,l,c){Yt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],x=i[0],g=i[3],m=i[6],v=i[1],y=i[4],_=i[7],w=i[2],A=i[5],T=i[8];return r[0]=a*x+o*v+l*w,r[3]=a*g+o*y+l*A,r[6]=a*m+o*_+l*T,r[1]=c*x+h*v+d*w,r[4]=c*g+h*y+d*A,r[7]=c*m+h*_+d*T,r[2]=u*x+f*v+p*w,r[5]=u*g+f*y+p*A,r[8]=u*m+f*_+p*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,p=e*d+n*u+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=d*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=u*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Vl.makeScale(t,e)),this}rotate(t){return this.premultiply(Vl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Vl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Vl=new Yt,tu=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),eu=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xm(){const s={enabled:!0,workingColorSpace:ea,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===he&&(i.r=ss(i.r),i.g=ss(i.g),i.b=ss(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===he&&(i.r=qr(i.r),i.g=qr(i.g),i.b=qr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===bs?hl:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Ha("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Ha("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ea]:{primaries:t,whitePoint:n,transfer:hl,toXYZ:tu,fromXYZ:eu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:qn},outputColorSpaceConfig:{drawingBufferColorSpace:qn}},[qn]:{primaries:t,whitePoint:n,transfer:he,toXYZ:tu,fromXYZ:eu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:qn}}}),s}const se=xm();function ss(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function qr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let pr;class vm{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{pr===void 0&&(pr=ul("canvas")),pr.width=t.width,pr.height=t.height;const i=pr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=pr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ul("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=ss(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ss(e[n]/255)*255):e[n]=ss(e[n]);return{data:e,width:t.width,height:t.height}}else return Dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ym=0;class fd{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ym++}),this.uuid=Fs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Gl(i[a].image)):r.push(Gl(i[a]))}else r=Gl(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Gl(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?vm.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Dt("Texture: Unable to serialize Texture."),{})}let _m=0;const Hl=new k;class pn extends ra{constructor(t=pn.DEFAULT_IMAGE,e=pn.DEFAULT_MAPPING,n=es,i=es,r=Ye,a=ws,o=Kn,l=kn,c=pn.DEFAULT_ANISOTROPY,h=bs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=Fs(),this.name="",this.source=new fd(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){Dt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){Dt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==tp)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cl:t.x=t.x-Math.floor(t.x);break;case es:t.x=t.x<0?0:1;break;case jc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cl:t.y=t.y-Math.floor(t.y);break;case es:t.y=t.y<0?0:1;break;case jc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}pn.DEFAULT_IMAGE=null;pn.DEFAULT_MAPPING=tp;pn.DEFAULT_ANISOTROPY=1;class Te{constructor(t=0,e=0,n=0,i=1){Te.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,_=(f+1)/2,w=(m+1)/2,A=(h+u)/4,T=(d+x)/4,C=(p+g)/4;return y>_&&y>w?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=A/n,r=T/n):_>w?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=A/i,r=C/i):w<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(w),n=T/r,i=C/r),this.set(n,i,r,e),this}let v=Math.sqrt((g-p)*(g-p)+(d-x)*(d-x)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(g-p)/v,this.y=(d-x)/v,this.z=(u-h)/v,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Mm extends ra{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Te(0,0,t,e),this.scissorTest=!1,this.viewport=new Te(0,0,t,e);const i={width:t,height:e,depth:n.depth},r=new pn(i);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:Ye,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new fd(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ui extends Mm{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class lp extends pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=qe,this.minFilter=qe,this.wrapR=es,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class bm extends pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=qe,this.minFilter=qe,this.wrapR=es,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Os{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ei.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ei.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=ei.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ei):ei.fromBufferAttribute(r,a),ei.applyMatrix4(t.matrixWorld),this.expandByPoint(ei);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),oo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),oo.copy(n.boundingBox)),oo.applyMatrix4(t.matrixWorld),this.union(oo)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ei),ei.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ca),lo.subVectors(this.max,ca),mr.subVectors(t.a,ca),gr.subVectors(t.b,ca),xr.subVectors(t.c,ca),ds.subVectors(gr,mr),us.subVectors(xr,gr),Gs.subVectors(mr,xr);let e=[0,-ds.z,ds.y,0,-us.z,us.y,0,-Gs.z,Gs.y,ds.z,0,-ds.x,us.z,0,-us.x,Gs.z,0,-Gs.x,-ds.y,ds.x,0,-us.y,us.x,0,-Gs.y,Gs.x,0];return!Wl(e,mr,gr,xr,lo)||(e=[1,0,0,0,1,0,0,0,1],!Wl(e,mr,gr,xr,lo))?!1:(co.crossVectors(ds,us),e=[co.x,co.y,co.z],Wl(e,mr,gr,xr,lo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ei).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ei).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Hi=[new k,new k,new k,new k,new k,new k,new k,new k],ei=new k,oo=new Os,mr=new k,gr=new k,xr=new k,ds=new k,us=new k,Gs=new k,ca=new k,lo=new k,co=new k,Hs=new k;function Wl(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Hs.fromArray(s,r);const o=i.x*Math.abs(Hs.x)+i.y*Math.abs(Hs.y)+i.z*Math.abs(Hs.z),l=t.dot(Hs),c=e.dot(Hs),h=n.dot(Hs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Sm=new Os,ha=new k,Xl=new k;class Bi{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Sm.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ha.subVectors(t,this.center);const e=ha.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ha,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Xl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ha.copy(t.center).add(Xl)),this.expandByPoint(ha.copy(t.center).sub(Xl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const Wi=new k,ql=new k,ho=new k,fs=new k,Yl=new k,uo=new k,jl=new k;class Qa{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Wi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Wi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Wi.copy(this.origin).addScaledVector(this.direction,e),Wi.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ql.copy(t).add(e).multiplyScalar(.5),ho.copy(e).sub(t).normalize(),fs.copy(this.origin).sub(ql);const r=t.distanceTo(e)*.5,a=-this.direction.dot(ho),o=fs.dot(this.direction),l=-fs.dot(ho),c=fs.lengthSq(),h=Math.abs(1-a*a);let d,u,f,p;if(h>0)if(d=a*l-o,u=a*o-l,p=r*h,d>=0)if(u>=-p)if(u<=p){const x=1/h;d*=x,u*=x,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(ql).addScaledVector(ho,u),f}intersectSphere(t,e){Wi.subVectors(t.center,this.origin);const n=Wi.dot(this.direction),i=Wi.dot(Wi)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Wi)!==null}intersectTriangle(t,e,n,i,r){Yl.subVectors(e,t),uo.subVectors(n,t),jl.crossVectors(Yl,uo);let a=this.direction.dot(jl),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fs.subVectors(this.origin,t);const l=o*this.direction.dot(uo.crossVectors(fs,uo));if(l<0)return null;const c=o*this.direction.dot(Yl.cross(fs));if(c<0||l+c>a)return null;const h=-o*fs.dot(jl);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class It{constructor(t,e,n,i,r,a,o,l,c,h,d,u,f,p,x,g){It.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,d,u,f,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,d,u,f,p,x,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new It().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,n=t.elements,i=1/vr.setFromMatrixColumn(t,0).length(),r=1/vr.setFromMatrixColumn(t,1).length(),a=1/vr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const u=a*h,f=a*d,p=o*h,x=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=u-x*c,e[9]=-o*l,e[2]=x-u*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){const u=l*h,f=l*d,p=c*h,x=c*d;e[0]=u+x*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=x+u*o,e[10]=a*l}else if(t.order==="ZXY"){const u=l*h,f=l*d,p=c*h,x=c*d;e[0]=u-x*o,e[4]=-a*d,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=x-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const u=a*h,f=a*d,p=o*h,x=o*d;e[0]=l*h,e[4]=p*c-f,e[8]=u*c+x,e[1]=l*d,e[5]=x*c+u,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const u=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-u*d,e[8]=p*d+f,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*d+p,e[10]=u-x*d}else if(t.order==="XZY"){const u=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+x,e[5]=a*h,e[9]=f*d-p,e[2]=p*d-f,e[6]=o*h,e[10]=x*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(wm,t,Em)}lookAt(t,e,n){const i=this.elements;return wn.subVectors(t,e),wn.lengthSq()===0&&(wn.z=1),wn.normalize(),ps.crossVectors(n,wn),ps.lengthSq()===0&&(Math.abs(n.z)===1?wn.x+=1e-4:wn.z+=1e-4,wn.normalize(),ps.crossVectors(n,wn)),ps.normalize(),fo.crossVectors(wn,ps),i[0]=ps.x,i[4]=fo.x,i[8]=wn.x,i[1]=ps.y,i[5]=fo.y,i[9]=wn.y,i[2]=ps.z,i[6]=fo.z,i[10]=wn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],v=n[3],y=n[7],_=n[11],w=n[15],A=i[0],T=i[4],C=i[8],M=i[12],S=i[1],P=i[5],D=i[9],U=i[13],B=i[2],W=i[6],z=i[10],G=i[14],j=i[3],rt=i[7],at=i[11],dt=i[15];return r[0]=a*A+o*S+l*B+c*j,r[4]=a*T+o*P+l*W+c*rt,r[8]=a*C+o*D+l*z+c*at,r[12]=a*M+o*U+l*G+c*dt,r[1]=h*A+d*S+u*B+f*j,r[5]=h*T+d*P+u*W+f*rt,r[9]=h*C+d*D+u*z+f*at,r[13]=h*M+d*U+u*G+f*dt,r[2]=p*A+x*S+g*B+m*j,r[6]=p*T+x*P+g*W+m*rt,r[10]=p*C+x*D+g*z+m*at,r[14]=p*M+x*U+g*G+m*dt,r[3]=v*A+y*S+_*B+w*j,r[7]=v*T+y*P+_*W+w*rt,r[11]=v*C+y*D+_*z+w*at,r[15]=v*M+y*U+_*G+w*dt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],v=l*f-c*u,y=o*f-c*d,_=o*u-l*d,w=a*f-c*h,A=a*u-l*h,T=a*d-o*h;return e*(x*v-g*y+m*_)-n*(p*v-g*w+m*A)+i*(p*y-x*w+m*T)-r*(p*_-x*A+g*T)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],v=d*g*c-x*u*c+x*l*f-o*g*f-d*l*m+o*u*m,y=p*u*c-h*g*c-p*l*f+a*g*f+h*l*m-a*u*m,_=h*x*c-p*d*c+p*o*f-a*x*f-h*o*m+a*d*m,w=p*d*l-h*x*l-p*o*u+a*x*u+h*o*g-a*d*g,A=e*v+n*y+i*_+r*w;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/A;return t[0]=v*T,t[1]=(x*u*r-d*g*r-x*i*f+n*g*f+d*i*m-n*u*m)*T,t[2]=(o*g*r-x*l*r+x*i*c-n*g*c-o*i*m+n*l*m)*T,t[3]=(d*l*r-o*u*r-d*i*c+n*u*c+o*i*f-n*l*f)*T,t[4]=y*T,t[5]=(h*g*r-p*u*r+p*i*f-e*g*f-h*i*m+e*u*m)*T,t[6]=(p*l*r-a*g*r-p*i*c+e*g*c+a*i*m-e*l*m)*T,t[7]=(a*u*r-h*l*r+h*i*c-e*u*c-a*i*f+e*l*f)*T,t[8]=_*T,t[9]=(p*d*r-h*x*r-p*n*f+e*x*f+h*n*m-e*d*m)*T,t[10]=(a*x*r-p*o*r+p*n*c-e*x*c-a*n*m+e*o*m)*T,t[11]=(h*o*r-a*d*r-h*n*c+e*d*c+a*n*f-e*o*f)*T,t[12]=w*T,t[13]=(h*x*i-p*d*i+p*n*u-e*x*u-h*n*g+e*d*g)*T,t[14]=(p*o*i-a*x*i-p*n*l+e*x*l+a*n*g-e*o*g)*T,t[15]=(a*d*i-h*o*i+h*n*l-e*d*l-a*n*u+e*o*u)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,p=r*d,x=a*h,g=a*d,m=o*d,v=l*c,y=l*h,_=l*d,w=n.x,A=n.y,T=n.z;return i[0]=(1-(x+m))*w,i[1]=(f+_)*w,i[2]=(p-y)*w,i[3]=0,i[4]=(f-_)*A,i[5]=(1-(u+m))*A,i[6]=(g+v)*A,i[7]=0,i[8]=(p+y)*T,i[9]=(g-v)*T,i[10]=(1-(u+x))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;if(t.x=i[12],t.y=i[13],t.z=i[14],this.determinant()===0)return n.set(1,1,1),e.identity(),this;let r=vr.set(i[0],i[1],i[2]).length();const a=vr.set(i[4],i[5],i[6]).length(),o=vr.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),ni.copy(this);const c=1/r,h=1/a,d=1/o;return ni.elements[0]*=c,ni.elements[1]*=c,ni.elements[2]*=c,ni.elements[4]*=h,ni.elements[5]*=h,ni.elements[6]*=h,ni.elements[8]*=d,ni.elements[9]*=d,ni.elements[10]*=d,e.setFromRotationMatrix(ni),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Ii,l=!1){const c=this.elements,h=2*r/(e-t),d=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i);let p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Ii)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===dl)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Ii,l=!1){const c=this.elements,h=2/(e-t),d=2/(n-i),u=-(e+t)/(e-t),f=-(n+i)/(n-i);let p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Ii)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===dl)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const vr=new k,ni=new It,wm=new k(0,0,0),Em=new k(1,1,1),ps=new k,fo=new k,wn=new k,nu=new It,iu=new cs;class Qn{constructor(t=0,e=0,n=0,i=Qn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(te(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-te(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(te(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return nu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(nu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return iu.setFromEuler(this),this.setFromQuaternion(iu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Qn.DEFAULT_ORDER="XYZ";class pd{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Tm=0;const su=new k,yr=new cs,Xi=new It,po=new k,da=new k,Am=new k,Rm=new cs,ru=new k(1,0,0),au=new k(0,1,0),ou=new k(0,0,1),lu={type:"added"},Cm={type:"removed"},_r={type:"childadded",child:null},Zl={type:"childremoved",child:null};class xe extends ra{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Tm++}),this.uuid=Fs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=xe.DEFAULT_UP.clone();const t=new k,e=new Qn,n=new cs,i=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new It},normalMatrix:{value:new Yt}}),this.matrix=new It,this.matrixWorld=new It,this.matrixAutoUpdate=xe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return yr.setFromAxisAngle(t,e),this.quaternion.multiply(yr),this}rotateOnWorldAxis(t,e){return yr.setFromAxisAngle(t,e),this.quaternion.premultiply(yr),this}rotateX(t){return this.rotateOnAxis(ru,t)}rotateY(t){return this.rotateOnAxis(au,t)}rotateZ(t){return this.rotateOnAxis(ou,t)}translateOnAxis(t,e){return su.copy(t).applyQuaternion(this.quaternion),this.position.add(su.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ru,t)}translateY(t){return this.translateOnAxis(au,t)}translateZ(t){return this.translateOnAxis(ou,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?po.copy(t):po.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),da.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xi.lookAt(da,po,this.up):Xi.lookAt(po,da,this.up),this.quaternion.setFromRotationMatrix(Xi),i&&(Xi.extractRotation(i.matrixWorld),yr.setFromRotationMatrix(Xi),this.quaternion.premultiply(yr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ie("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(lu),_r.child=t,this.dispatchEvent(_r),_r.child=null):ie("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Cm),Zl.child=t,this.dispatchEvent(Zl),Zl.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(lu),_r.child=t,this.dispatchEvent(_r),_r.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(da,t,Am),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(da,Rm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}xe.DEFAULT_UP=new k(0,1,0);xe.DEFAULT_MATRIX_AUTO_UPDATE=!0;xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ii=new k,qi=new k,$l=new k,Yi=new k,Mr=new k,br=new k,cu=new k,Kl=new k,Jl=new k,Ql=new k,tc=new Te,ec=new Te,nc=new Te;class fi{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ii.subVectors(t,e),i.cross(ii);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ii.subVectors(i,e),qi.subVectors(n,e),$l.subVectors(t,e);const a=ii.dot(ii),o=ii.dot(qi),l=ii.dot($l),c=qi.dot(qi),h=qi.dot($l),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,f=(c*l-o*h)*u,p=(a*h-o*l)*u;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Yi)===null?!1:Yi.x>=0&&Yi.y>=0&&Yi.x+Yi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Yi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Yi.x),l.addScaledVector(a,Yi.y),l.addScaledVector(o,Yi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return tc.setScalar(0),ec.setScalar(0),nc.setScalar(0),tc.fromBufferAttribute(t,e),ec.fromBufferAttribute(t,n),nc.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(tc,r.x),a.addScaledVector(ec,r.y),a.addScaledVector(nc,r.z),a}static isFrontFacing(t,e,n,i){return ii.subVectors(n,e),qi.subVectors(t,e),ii.cross(qi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ii.subVectors(this.c,this.b),qi.subVectors(this.a,this.b),ii.cross(qi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return fi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return fi.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return fi.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return fi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return fi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Mr.subVectors(i,n),br.subVectors(r,n),Kl.subVectors(t,n);const l=Mr.dot(Kl),c=br.dot(Kl);if(l<=0&&c<=0)return e.copy(n);Jl.subVectors(t,i);const h=Mr.dot(Jl),d=br.dot(Jl);if(h>=0&&d<=h)return e.copy(i);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Mr,a);Ql.subVectors(t,r);const f=Mr.dot(Ql),p=br.dot(Ql);if(p>=0&&f<=p)return e.copy(r);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(br,o);const g=h*p-f*d;if(g<=0&&d-h>=0&&f-p>=0)return cu.subVectors(r,i),o=(d-h)/(d-h+(f-p)),e.copy(i).addScaledVector(cu,o);const m=1/(g+x+u);return a=x*m,o=u*m,e.copy(n).addScaledVector(Mr,a).addScaledVector(br,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const cp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ms={h:0,s:0,l:0},mo={h:0,s:0,l:0};function ic(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class nt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=qn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,se.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=se.workingColorSpace){return this.r=t,this.g=e,this.b=n,se.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=se.workingColorSpace){if(t=ud(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ic(a,r,t+1/3),this.g=ic(a,r,t),this.b=ic(a,r,t-1/3)}return se.colorSpaceToWorking(this,i),this}setStyle(t,e=qn){function n(r){r!==void 0&&parseFloat(r)<1&&Dt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Dt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Dt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=qn){const n=cp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Dt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ss(t.r),this.g=ss(t.g),this.b=ss(t.b),this}copyLinearToSRGB(t){return this.r=qr(t.r),this.g=qr(t.g),this.b=qr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=qn){return se.workingToColorSpace(Ze.copy(this),t),Math.round(te(Ze.r*255,0,255))*65536+Math.round(te(Ze.g*255,0,255))*256+Math.round(te(Ze.b*255,0,255))}getHexString(t=qn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=se.workingColorSpace){se.workingToColorSpace(Ze.copy(this),e);const n=Ze.r,i=Ze.g,r=Ze.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(i-r)/d+(i<r?6:0);break;case i:l=(r-n)/d+2;break;case r:l=(n-i)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=se.workingColorSpace){return se.workingToColorSpace(Ze.copy(this),e),t.r=Ze.r,t.g=Ze.g,t.b=Ze.b,t}getStyle(t=qn){se.workingToColorSpace(Ze.copy(this),t);const e=Ze.r,n=Ze.g,i=Ze.b;return t!==qn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ms),this.setHSL(ms.h+t,ms.s+e,ms.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ms),t.getHSL(mo);const n=La(ms.h,mo.h,e),i=La(ms.s,mo.s,e),r=La(ms.l,mo.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ze=new nt;nt.NAMES=cp;let Pm=0;class Bs extends ra{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Pm++}),this.uuid=Fs(),this.name="",this.type="Material",this.blending=Xr,this.side=Is,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Fc,this.blendDst=Oc,this.blendEquation=Ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new nt(0,0,0),this.blendAlpha=0,this.depthFunc=Jr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Yd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fr,this.stencilZFail=fr,this.stencilZPass=fr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){Dt(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){Dt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Xr&&(n.blending=this.blending),this.side!==Is&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Fc&&(n.blendSrc=this.blendSrc),this.blendDst!==Oc&&(n.blendDst=this.blendDst),this.blendEquation!==Ks&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Jr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Yd&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==fr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==fr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==fr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Un extends Bs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=td,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ue=new k,go=new xt;let km=0;class He{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:km++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=jd,this.updateRanges=[],this.gpuType=$n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)go.fromBufferAttribute(this,e),go.applyMatrix3(t),this.setXY(e,go.x,go.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix3(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix4(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyNormalMatrix(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.transformDirection(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ir(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=nn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ir(e,this.array)),e}setX(t,e){return this.normalized&&(e=nn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ir(e,this.array)),e}setY(t,e){return this.normalized&&(e=nn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ir(e,this.array)),e}setZ(t,e){return this.normalized&&(e=nn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ir(e,this.array)),e}setW(t,e){return this.normalized&&(e=nn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=nn(e,this.array),n=nn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=nn(e,this.array),n=nn(n,this.array),i=nn(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=nn(e,this.array),n=nn(n,this.array),i=nn(i,this.array),r=nn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==jd&&(t.usage=this.usage),t}}class md extends He{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class hp extends He{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Xt extends He{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Lm=0;const Bn=new It,sc=new xe,Sr=new k,En=new Os,ua=new Os,Ge=new k;class be extends ra{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=Fs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(op(t)?hp:md)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Yt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Bn.makeRotationFromQuaternion(t),this.applyMatrix4(Bn),this}rotateX(t){return Bn.makeRotationX(t),this.applyMatrix4(Bn),this}rotateY(t){return Bn.makeRotationY(t),this.applyMatrix4(Bn),this}rotateZ(t){return Bn.makeRotationZ(t),this.applyMatrix4(Bn),this}translate(t,e,n){return Bn.makeTranslation(t,e,n),this.applyMatrix4(Bn),this}scale(t,e,n){return Bn.makeScale(t,e,n),this.applyMatrix4(Bn),this}lookAt(t){return sc.lookAt(t),sc.updateMatrix(),this.applyMatrix4(sc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Sr).negate(),this.translate(Sr.x,Sr.y,Sr.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Xt(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Os);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];En.setFromBufferAttribute(r),this.morphTargetsRelative?(Ge.addVectors(this.boundingBox.min,En.min),this.boundingBox.expandByPoint(Ge),Ge.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(Ge)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ie('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ie("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){const n=this.boundingSphere.center;if(En.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];ua.setFromBufferAttribute(o),this.morphTargetsRelative?(Ge.addVectors(En.min,ua.min),En.expandByPoint(Ge),Ge.addVectors(En.max,ua.max),En.expandByPoint(Ge)):(En.expandByPoint(ua.min),En.expandByPoint(ua.max))}En.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ge.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ge));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ge.fromBufferAttribute(o,c),l&&(Sr.fromBufferAttribute(t,c),Ge.add(Sr)),i=Math.max(i,n.distanceToSquared(Ge))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&ie('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ie("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new He(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new k,l[C]=new k;const c=new k,h=new k,d=new k,u=new xt,f=new xt,p=new xt,x=new k,g=new k;function m(C,M,S){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,M),d.fromBufferAttribute(n,S),u.fromBufferAttribute(r,C),f.fromBufferAttribute(r,M),p.fromBufferAttribute(r,S),h.sub(c),d.sub(c),f.sub(u),p.sub(u);const P=1/(f.x*p.y-p.x*f.y);isFinite(P)&&(x.copy(h).multiplyScalar(p.y).addScaledVector(d,-f.y).multiplyScalar(P),g.copy(d).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(P),o[C].add(x),o[M].add(x),o[S].add(x),l[C].add(g),l[M].add(g),l[S].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let C=0,M=v.length;C<M;++C){const S=v[C],P=S.start,D=S.count;for(let U=P,B=P+D;U<B;U+=3)m(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const y=new k,_=new k,w=new k,A=new k;function T(C){w.fromBufferAttribute(i,C),A.copy(w);const M=o[C];y.copy(M),y.sub(w.multiplyScalar(w.dot(M))).normalize(),_.crossVectors(A,M);const P=_.dot(l[C])<0?-1:1;a.setXYZW(C,y.x,y.y,y.z,P)}for(let C=0,M=v.length;C<M;++C){const S=v[C],P=S.start,D=S.count;for(let U=P,B=P+D;U<B;U+=3)T(t.getX(U+0)),T(t.getX(U+1)),T(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new He(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new k,r=new k,a=new k,o=new k,l=new k,c=new k,h=new k,d=new k;if(t)for(let u=0,f=t.count;u<f;u+=3){const p=t.getX(u+0),x=t.getX(u+1),g=t.getX(u+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ge.fromBufferAttribute(t,e),Ge.normalize(),t.setXYZ(e,Ge.x,Ge.y,Ge.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h);let f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let m=0;m<h;m++)u[p++]=c[f++]}return new He(u,h,d)}if(this.index===null)return Dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const u=c[h],f=t(u,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const hu=new It,Ws=new Qa,xo=new Bi,du=new k,vo=new k,yo=new k,_o=new k,rc=new k,Mo=new k,uu=new k,bo=new k;class ne extends xe{constructor(t=new be,e=new Un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Mo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],d=r[l];h!==0&&(rc.fromBufferAttribute(d,t),a?Mo.addScaledVector(rc,h):Mo.addScaledVector(rc.sub(e),h))}e.add(Mo)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),xo.copy(n.boundingSphere),xo.applyMatrix4(r),Ws.copy(t.ray).recast(t.near),!(xo.containsPoint(Ws.origin)===!1&&(Ws.intersectSphere(xo,du)===null||Ws.origin.distanceToSquared(du)>(t.far-t.near)**2))&&(hu.copy(r).invert(),Ws.copy(t.ray).applyMatrix4(hu),!(n.boundingBox!==null&&Ws.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ws)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){const g=u[p],m=a[g.materialIndex],v=Math.max(g.start,f.start),y=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let _=v,w=y;_<w;_+=3){const A=o.getX(_),T=o.getX(_+1),C=o.getX(_+2);i=So(this,m,t,n,c,h,d,A,T,C),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const v=o.getX(g),y=o.getX(g+1),_=o.getX(g+2);i=So(this,a,t,n,c,h,d,v,y,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){const g=u[p],m=a[g.materialIndex],v=Math.max(g.start,f.start),y=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let _=v,w=y;_<w;_+=3){const A=_,T=_+1,C=_+2;i=So(this,m,t,n,c,h,d,A,T,C),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const v=g,y=g+1,_=g+2;i=So(this,a,t,n,c,h,d,v,y,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Im(s,t,e,n,i,r,a,o){let l;if(t.side===Mn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Is,o),l===null)return null;bo.copy(o),bo.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(bo);return c<e.near||c>e.far?null:{distance:c,point:bo.clone(),object:s}}function So(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,vo),s.getVertexPosition(l,yo),s.getVertexPosition(c,_o);const h=Im(s,t,e,n,vo,yo,_o,uu);if(h){const d=new k;fi.getBarycoord(uu,vo,yo,_o,d),i&&(h.uv=fi.getInterpolatedAttribute(i,o,l,c,d,new xt)),r&&(h.uv1=fi.getInterpolatedAttribute(r,o,l,c,d,new xt)),a&&(h.normal=fi.getInterpolatedAttribute(a,o,l,c,d,new k),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new k,materialIndex:0};fi.getNormal(vo,yo,_o,u.normal),h.face=u,h.barycoord=d}return h}class _i extends be{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let u=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Xt(c,3)),this.setAttribute("normal",new Xt(h,3)),this.setAttribute("uv",new Xt(d,2));function p(x,g,m,v,y,_,w,A,T,C,M){const S=_/T,P=w/C,D=_/2,U=w/2,B=A/2,W=T+1,z=C+1;let G=0,j=0;const rt=new k;for(let at=0;at<z;at++){const dt=at*P-U;for(let Bt=0;Bt<W;Bt++){const Ht=Bt*S-D;rt[x]=Ht*v,rt[g]=dt*y,rt[m]=B,c.push(rt.x,rt.y,rt.z),rt[x]=0,rt[g]=0,rt[m]=A>0?1:-1,h.push(rt.x,rt.y,rt.z),d.push(Bt/T),d.push(1-at/C),G+=1}}for(let at=0;at<C;at++)for(let dt=0;dt<T;dt++){const Bt=u+dt+W*at,Ht=u+dt+W*(at+1),ue=u+(dt+1)+W*(at+1),pe=u+(dt+1)+W*at;l.push(Bt,Ht,pe),l.push(Ht,ue,pe),j+=6}o.addGroup(f,j,M),f+=j,u+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function na(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(Dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function sn(s){const t={};for(let e=0;e<s.length;e++){const n=na(s[e]);for(const i in n)t[i]=n[i]}return t}function Dm(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function dp(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:se.workingColorSpace}const Nm={clone:na,merge:sn};var Um=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Fn extends Bs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Um,this.fragmentShader=Fm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=na(t.uniforms),this.uniformsGroups=Dm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class up extends xe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new It,this.projectionMatrix=new It,this.projectionMatrixInverse=new It,this.coordinateSystem=Ii,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const gs=new k,fu=new xt,pu=new xt;class Pn extends up{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Wa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ka*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Wa*2*Math.atan(Math.tan(ka*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gs.x,gs.y).multiplyScalar(-t/gs.z),gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gs.x,gs.y).multiplyScalar(-t/gs.z)}getViewSize(t,e){return this.getViewBounds(t,fu,pu),e.subVectors(pu,fu)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ka*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const wr=-90,Er=1;class Om extends xe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Pn(wr,Er,t,e);i.layers=this.layers,this.add(i);const r=new Pn(wr,Er,t,e);r.layers=this.layers,this.add(r);const a=new Pn(wr,Er,t,e);a.layers=this.layers,this.add(a);const o=new Pn(wr,Er,t,e);o.layers=this.layers,this.add(o);const l=new Pn(wr,Er,t,e);l.layers=this.layers,this.add(l);const c=new Pn(wr,Er,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Ii)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===dl)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class fp extends pn{constructor(t=[],e=ar,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class pp extends Ui{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new fp(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new _i(5,5,5),r=new Fn({name:"CubemapFromEquirect",uniforms:na(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Mn,blending:is});r.uniforms.tEquirect.value=e;const a=new ne(i,r),o=e.minFilter;return e.minFilter===ws&&(e.minFilter=Ye),new Om(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class oe extends xe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bm={type:"move"};class ac{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new oe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new oe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new oe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Bm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new oe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class gd{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new nt(t),this.density=e}clone(){return new gd(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class zm extends xe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}const mu=new k,gu=new Te,xu=new Te,Vm=new k,vu=new It,wo=new k,oc=new Bi,yu=new It,lc=new Qa;class Gm extends ne{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=qd,this.bindMatrix=new It,this.bindMatrixInverse=new It,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Os),this.boundingBox.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,wo),this.boundingBox.expandByPoint(wo)}computeBoundingSphere(){const t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Bi),this.boundingSphere.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,wo),this.boundingSphere.expandByPoint(wo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),oc.copy(this.boundingSphere),oc.applyMatrix4(i),t.ray.intersectsSphere(oc)!==!1&&(yu.copy(i).invert(),lc.copy(t.ray).applyMatrix4(yu),!(this.boundingBox!==null&&lc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,lc)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const t=new Te,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);const r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===qd?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===H0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Dt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){const n=this.skeleton,i=this.geometry;gu.fromBufferAttribute(i.attributes.skinIndex,t),xu.fromBufferAttribute(i.attributes.skinWeight,t),mu.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){const a=xu.getComponent(r);if(a!==0){const o=gu.getComponent(r);vu.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Vm.copy(mu).applyMatrix4(vu),a)}}return e.applyMatrix4(this.bindMatrixInverse)}}class mp extends xe{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Al extends pn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=qe,h=qe,d,u){super(null,a,o,l,c,h,i,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const _u=new It,Hm=new It;class xd{constructor(t=[],e=[]){this.uuid=Fs(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.init()}init(){const t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Dt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new It)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){const n=new It;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){const o=t[r]?t[r].matrixWorld:Hm;_u.multiplyMatrices(o,e[r]),_u.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new xd(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);const e=new Float32Array(t*t*4);e.set(this.boneMatrices);const n=new Al(e,t,t,Kn,$n);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){const i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){const r=t.bones[n];let a=e[r];a===void 0&&(Dt("Skeleton: No bone found with UUID:",r),a=new mp),this.bones.push(a),this.boneInverses.push(new It().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){const t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;const e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){const a=e[i];t.bones.push(a.uuid);const o=n[i];t.boneInverses.push(o.toArray())}return t}}class Ah extends He{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Tr=new It,Mu=new It,Eo=[],bu=new Os,Wm=new It,fa=new ne,pa=new Bi;class Rn extends ne{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ah(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Wm)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Os),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Tr),bu.copy(t.boundingBox).applyMatrix4(Tr),this.boundingBox.union(bu)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Bi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Tr),pa.copy(t.boundingSphere).applyMatrix4(Tr),this.boundingSphere.union(pa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(fa.geometry=this.geometry,fa.material=this.material,fa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),pa.copy(this.boundingSphere),pa.applyMatrix4(n),t.ray.intersectsSphere(pa)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Tr),Mu.multiplyMatrices(n,Tr),fa.matrixWorld=Mu,fa.raycast(t,Eo);for(let a=0,o=Eo.length;a<o;a++){const l=Eo[a];l.instanceId=r,l.object=this,e.push(l)}Eo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ah(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Al(new Float32Array(i*this.count),i,this.count,rd,$n));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const cc=new k,Xm=new k,qm=new Yt;class _s{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=cc.subVectors(n,e).cross(Xm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(cc),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||qm.getNormalMatrix(t),i=this.coplanarPoint(cc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Xs=new Bi,Ym=new xt(.5,.5),To=new k;class vd{constructor(t=new _s,e=new _s,n=new _s,i=new _s,r=new _s,a=new _s){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ii,n=!1){const i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],v=r[12],y=r[13],_=r[14],w=r[15];if(i[0].setComponents(c-a,f-h,m-p,w-v).normalize(),i[1].setComponents(c+a,f+h,m+p,w+v).normalize(),i[2].setComponents(c+o,f+d,m+x,w+y).normalize(),i[3].setComponents(c-o,f-d,m-x,w-y).normalize(),n)i[4].setComponents(l,u,g,_).normalize(),i[5].setComponents(c-l,f-u,m-g,w-_).normalize();else if(i[4].setComponents(c-l,f-u,m-g,w-_).normalize(),e===Ii)i[5].setComponents(c+l,f+u,m+g,w+_).normalize();else if(e===dl)i[5].setComponents(l,u,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Xs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Xs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Xs)}intersectsSprite(t){Xs.center.set(0,0,0);const e=Ym.distanceTo(t.center);return Xs.radius=.7071067811865476+e,Xs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Xs)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(To.x=i.normal.x>0?t.max.x:t.min.x,To.y=i.normal.y>0?t.max.y:t.min.y,To.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(To)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class gp extends Bs{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new nt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const fl=new k,pl=new k,Su=new It,ma=new Qa,Ao=new Bi,hc=new k,wu=new k;class jm extends xe{constructor(t=new be,e=new gp){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)fl.fromBufferAttribute(e,i-1),pl.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=fl.distanceTo(pl);t.setAttribute("lineDistance",new Xt(n,1))}else Dt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(i),Ao.radius+=r,t.ray.intersectsSphere(Ao)===!1)return;Su.copy(i).invert(),ma.copy(t.ray).applyMatrix4(Su);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=h.getX(x),v=h.getX(x+1),y=Ro(this,t,ma,l,m,v,x);y&&e.push(y)}if(this.isLineLoop){const x=h.getX(p-1),g=h.getX(f),m=Ro(this,t,ma,l,x,g,p-1);m&&e.push(m)}}else{const f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=Ro(this,t,ma,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){const x=Ro(this,t,ma,l,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ro(s,t,e,n,i,r,a){const o=s.geometry.attributes.position;if(fl.fromBufferAttribute(o,i),pl.fromBufferAttribute(o,r),e.distanceSqToSegment(fl,pl,hc,wu)>n)return;hc.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(hc);if(!(c<t.near||c>t.far))return{distance:c,point:wu.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}const Eu=new k,Tu=new k;class Au extends jm{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Eu.fromBufferAttribute(e,i),Tu.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Eu.distanceTo(Tu);t.setAttribute("lineDistance",new Xt(n,1))}else Dt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Zm extends Bs{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new nt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ru=new It,Rh=new Qa,Co=new Bi,Po=new k;class Cu extends xe{constructor(t=new be,e=new Zm){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Co.copy(n.boundingSphere),Co.applyMatrix4(i),Co.radius+=r,t.ray.intersectsSphere(Co)===!1)return;Ru.copy(i).invert(),Rh.copy(t.ray).applyMatrix4(Ru);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){const u=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=u,x=f;p<x;p++){const g=c.getX(p);Po.fromBufferAttribute(d,g),Pu(Po,g,l,i,t,e,this)}}else{const u=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=u,x=f;p<x;p++)Po.fromBufferAttribute(d,p),Pu(Po,p,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Pu(s,t,e,n,i,r,a){const o=Rh.distanceSqToPoint(s);if(o<e){const l=new k;Rh.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Xa extends pn{constructor(t,e,n=Fi,i,r,a,o=qe,l=qe,c,h=ls,d=1){if(h!==ls&&h!==er)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:t,height:e,depth:d};super(u,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new fd(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class $m extends Xa{constructor(t,e=Fi,n=ar,i,r,a=qe,o=qe,l,c=ls){const h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class xp extends pn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class yd extends be{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],l=[],c=[],h=e/2,d=Math.PI/2*t,u=e,f=2*d+u,p=n*2+r,x=i+1,g=new k,m=new k;for(let v=0;v<=p;v++){let y=0,_=0,w=0,A=0;if(v<=n){const M=v/n,S=M*Math.PI/2;_=-h-t*Math.cos(S),w=t*Math.sin(S),A=-t*Math.cos(S),y=M*d}else if(v<=n+r){const M=(v-n)/r;_=-h+M*e,w=t,A=0,y=d+M*u}else{const M=(v-n-r)/n,S=M*Math.PI/2;_=h+t*Math.sin(S),w=t*Math.cos(S),A=t*Math.sin(S),y=d+u+M*d}const T=Math.max(0,Math.min(1,y/f));let C=0;v===0?C=.5/i:v===p&&(C=-.5/i);for(let M=0;M<=i;M++){const S=M/i,P=S*Math.PI*2,D=Math.sin(P),U=Math.cos(P);m.x=-w*U,m.y=_,m.z=w*D,o.push(m.x,m.y,m.z),g.set(-w*U,A,w*D),g.normalize(),l.push(g.x,g.y,g.z),c.push(S+C,T)}if(v>0){const M=(v-1)*x;for(let S=0;S<i;S++){const P=M+S,D=M+S+1,U=v*x+S,B=v*x+S+1;a.push(P,D,U),a.push(D,B,U)}}}this.setIndex(a),this.setAttribute("position",new Xt(o,3)),this.setAttribute("normal",new Xt(l,3)),this.setAttribute("uv",new Xt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yd(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class qa extends be{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new k,h=new xt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const f=n+d/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Xt(a,3)),this.setAttribute("normal",new Xt(o,3)),this.setAttribute("uv",new Xt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qa(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ds extends be{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],d=[],u=[],f=[];let p=0;const x=[],g=n/2;let m=0;v(),a===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Xt(d,3)),this.setAttribute("normal",new Xt(u,3)),this.setAttribute("uv",new Xt(f,2));function v(){const _=new k,w=new k;let A=0;const T=(e-t)/n;for(let C=0;C<=r;C++){const M=[],S=C/r,P=S*(e-t)+t;for(let D=0;D<=i;D++){const U=D/i,B=U*l+o,W=Math.sin(B),z=Math.cos(B);w.x=P*W,w.y=-S*n+g,w.z=P*z,d.push(w.x,w.y,w.z),_.set(W,T,z).normalize(),u.push(_.x,_.y,_.z),f.push(U,1-S),M.push(p++)}x.push(M)}for(let C=0;C<i;C++)for(let M=0;M<r;M++){const S=x[M][C],P=x[M+1][C],D=x[M+1][C+1],U=x[M][C+1];(t>0||M!==0)&&(h.push(S,P,U),A+=3),(e>0||M!==r-1)&&(h.push(P,D,U),A+=3)}c.addGroup(m,A,0),m+=A}function y(_){const w=p,A=new xt,T=new k;let C=0;const M=_===!0?t:e,S=_===!0?1:-1;for(let D=1;D<=i;D++)d.push(0,g*S,0),u.push(0,S,0),f.push(.5,.5),p++;const P=p;for(let D=0;D<=i;D++){const B=D/i*l+o,W=Math.cos(B),z=Math.sin(B);T.x=M*z,T.y=g*S,T.z=M*W,d.push(T.x,T.y,T.z),u.push(0,S,0),A.x=W*.5+.5,A.y=z*.5*S+.5,f.push(A.x,A.y),p++}for(let D=0;D<i;D++){const U=w+D,B=P+D;_===!0?h.push(B,B+1,U):h.push(B+1,B,U),C+=3}c.addGroup(m,C,_===!0?1:2),m+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ds(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class _d extends Ds{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new _d(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class to extends be{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Xt(r,3)),this.setAttribute("normal",new Xt(r.slice(),3)),this.setAttribute("uv",new Xt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const y=new k,_=new k,w=new k;for(let A=0;A<e.length;A+=3)f(e[A+0],y),f(e[A+1],_),f(e[A+2],w),l(y,_,w,v)}function l(v,y,_,w){const A=w+1,T=[];for(let C=0;C<=A;C++){T[C]=[];const M=v.clone().lerp(_,C/A),S=y.clone().lerp(_,C/A),P=A-C;for(let D=0;D<=P;D++)D===0&&C===A?T[C][D]=M:T[C][D]=M.clone().lerp(S,D/P)}for(let C=0;C<A;C++)for(let M=0;M<2*(A-C)-1;M++){const S=Math.floor(M/2);M%2===0?(u(T[C][S+1]),u(T[C+1][S]),u(T[C][S])):(u(T[C][S+1]),u(T[C+1][S+1]),u(T[C+1][S]))}}function c(v){const y=new k;for(let _=0;_<r.length;_+=3)y.x=r[_+0],y.y=r[_+1],y.z=r[_+2],y.normalize().multiplyScalar(v),r[_+0]=y.x,r[_+1]=y.y,r[_+2]=y.z}function h(){const v=new k;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];const _=g(v)/2/Math.PI+.5,w=m(v)/Math.PI+.5;a.push(_,1-w)}p(),d()}function d(){for(let v=0;v<a.length;v+=6){const y=a[v+0],_=a[v+2],w=a[v+4],A=Math.max(y,_,w),T=Math.min(y,_,w);A>.9&&T<.1&&(y<.2&&(a[v+0]+=1),_<.2&&(a[v+2]+=1),w<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function f(v,y){const _=v*3;y.x=t[_+0],y.y=t[_+1],y.z=t[_+2]}function p(){const v=new k,y=new k,_=new k,w=new k,A=new xt,T=new xt,C=new xt;for(let M=0,S=0;M<r.length;M+=9,S+=6){v.set(r[M+0],r[M+1],r[M+2]),y.set(r[M+3],r[M+4],r[M+5]),_.set(r[M+6],r[M+7],r[M+8]),A.set(a[S+0],a[S+1]),T.set(a[S+2],a[S+3]),C.set(a[S+4],a[S+5]),w.copy(v).add(y).add(_).divideScalar(3);const P=g(w);x(A,S+0,v,P),x(T,S+2,y,P),x(C,S+4,_,P)}}function x(v,y,_,w){w<0&&v.x===1&&(a[y]=v.x-1),_.x===0&&_.z===0&&(a[y]=w/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function m(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new to(t.vertices,t.indices,t.radius,t.detail)}}class aa extends to{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new aa(t.radius,t.detail)}}class zi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Dt("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],u=n[i+1]-h,f=(a-h)/u;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new xt:new k);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new k,i=[],r=[],a=[],o=new k,l=new It;for(let f=0;f<=t;f++){const p=f/t;i[f]=this.getTangentAt(p,new k)}r[0]=new k,a[0]=new k;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(te(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(te(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Md extends zi{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new xt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*h-f*d+this.aX,c=u*d+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Km extends Md{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function bd(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,f*=h,i(a,o,u,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const ko=new k,dc=new bd,uc=new bd,fc=new bd;class Jm extends zi{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new k){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(ko.subVectors(i[0],i[1]).add(i[0]),c=ko);const d=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(ko.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=ko),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(d),f),x=Math.pow(d.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),dc.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,p,x,g),uc.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,p,x,g),fc.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(dc.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),uc.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),fc.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(dc.calc(l),uc.calc(l),fc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new k().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function ku(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Qm(s,t){const e=1-s;return e*e*t}function tg(s,t){return 2*(1-s)*s*t}function eg(s,t){return s*s*t}function Ia(s,t,e,n){return Qm(s,t)+tg(s,e)+eg(s,n)}function ng(s,t){const e=1-s;return e*e*e*t}function ig(s,t){const e=1-s;return 3*e*e*s*t}function sg(s,t){return 3*(1-s)*s*s*t}function rg(s,t){return s*s*s*t}function Da(s,t,e,n,i){return ng(s,t)+ig(s,e)+sg(s,n)+rg(s,i)}class vp extends zi{constructor(t=new xt,e=new xt,n=new xt,i=new xt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new xt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Da(t,i.x,r.x,a.x,o.x),Da(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class yp extends zi{constructor(t=new k,e=new k,n=new k,i=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new k){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Da(t,i.x,r.x,a.x,o.x),Da(t,i.y,r.y,a.y,o.y),Da(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class _p extends zi{constructor(t=new xt,e=new xt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new xt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new xt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ag extends zi{constructor(t=new k,e=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new k){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new k){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Mp extends zi{constructor(t=new xt,e=new xt,n=new xt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new xt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Ia(t,i.x,r.x,a.x),Ia(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class og extends zi{constructor(t=new k,e=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new k){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Ia(t,i.x,r.x,a.x),Ia(t,i.y,r.y,a.y),Ia(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bp extends zi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new xt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set(ku(o,l.x,c.x,h.x,d.x),ku(o,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new xt().fromArray(i))}return this}}var Lu=Object.freeze({__proto__:null,ArcCurve:Km,CatmullRomCurve3:Jm,CubicBezierCurve:vp,CubicBezierCurve3:yp,EllipseCurve:Md,LineCurve:_p,LineCurve3:ag,QuadraticBezierCurve:Mp,QuadraticBezierCurve3:og,SplineCurve:bp});class lg extends zi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Lu[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Lu[i.type]().fromJSON(i))}return this}}class Iu extends lg{constructor(t){super(),this.type="Path",this.currentPoint=new xt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new _p(this.currentPoint.clone(),new xt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Mp(this.currentPoint.clone(),new xt(t,e),new xt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new vp(this.currentPoint.clone(),new xt(t,e),new xt(n,i),new xt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new bp(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new Md(t,e,n,i,r,a,o,l);if(this.curves.length>0){const d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Sd extends Iu{constructor(t){super(t),this.uuid=Fs(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Iu().fromJSON(i))}return this}}function cg(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=Sp(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=pg(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,d=l;for(let u=e;u<i;u+=e){const f=s[u],p=s[u+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>d&&(d=p)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return Ya(r,a,e,o,l,c,0),a}function Sp(s,t,e,n,i){let r;if(i===Eg(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=Du(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Du(a/n|0,s[a],s[a+1],r);return r&&ia(r,r.next)&&(Za(r),r=r.next),r}function or(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ia(e,e.next)||Pe(e.prev,e,e.next)===0)){if(Za(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ya(s,t,e,n,i,r,a){if(!s)return;!a&&r&&yg(s,n,i,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?dg(s,n,i,r):hg(s)){t.push(l.i,s.i,c.i),Za(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=ug(or(s),t),Ya(s,t,e,n,i,r,2)):a===2&&fg(s,t,e,n,i,r):Ya(or(s),t,e,n,i,r,1);break}}}function hg(s){const t=s.prev,e=s,n=s.next;if(Pe(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),d=Math.min(o,l,c),u=Math.max(i,r,a),f=Math.max(o,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&Sa(i,o,r,l,a,c,p.x,p.y)&&Pe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function dg(s,t,e,n){const i=s.prev,r=s,a=s.next;if(Pe(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,d=r.y,u=a.y,f=Math.min(o,l,c),p=Math.min(h,d,u),x=Math.max(o,l,c),g=Math.max(h,d,u),m=Ch(f,p,t,e,n),v=Ch(x,g,t,e,n);let y=s.prevZ,_=s.nextZ;for(;y&&y.z>=m&&_&&_.z<=v;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Sa(o,h,l,d,c,u,y.x,y.y)&&Pe(y.prev,y,y.next)>=0||(y=y.prevZ,_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==i&&_!==a&&Sa(o,h,l,d,c,u,_.x,_.y)&&Pe(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;y&&y.z>=m;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Sa(o,h,l,d,c,u,y.x,y.y)&&Pe(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;_&&_.z<=v;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==i&&_!==a&&Sa(o,h,l,d,c,u,_.x,_.y)&&Pe(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function ug(s,t){let e=s;do{const n=e.prev,i=e.next.next;!ia(n,i)&&Ep(n,e,e.next,i)&&ja(n,i)&&ja(i,n)&&(t.push(n.i,e.i,i.i),Za(e),Za(e.next),e=s=i),e=e.next}while(e!==s);return or(e)}function fg(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&bg(a,o)){let l=Tp(a,o);a=or(a,a.next),l=or(l,l.next),Ya(a,t,e,n,i,r,0),Ya(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function pg(s,t,e,n){const i=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Sp(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Mg(c))}i.sort(mg);for(let r=0;r<i.length;r++)e=gg(i[r],e);return e}function mg(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function gg(s,t){const e=xg(s,t);if(!e)return t;const n=Tp(e,s);return or(n,n.next),or(e,e.next)}function xg(s,t){let e=t;const n=s.x,i=s.y;let r=-1/0,a;if(ia(s,e))return e;do{if(ia(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const d=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=n&&d>r&&(r=d,a=e.x<e.next.x?e:e.next,d===n))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&wp(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){const d=Math.abs(i-e.y)/(n-e.x);ja(e,s)&&(d<h||d===h&&(e.x>a.x||e.x===a.x&&vg(a,e)))&&(a=e,h=d)}e=e.next}while(e!==o);return a}function vg(s,t){return Pe(s.prev,s,t.prev)<0&&Pe(t.next,s,s.next)<0}function yg(s,t,e,n){let i=s;do i.z===0&&(i.z=Ch(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,_g(i)}function _g(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function Ch(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Mg(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function wp(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Sa(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&wp(s,t,e,n,i,r,a,o)}function bg(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Sg(s,t)&&(ja(s,t)&&ja(t,s)&&wg(s,t)&&(Pe(s.prev,s,t.prev)||Pe(s,t.prev,t))||ia(s,t)&&Pe(s.prev,s,s.next)>0&&Pe(t.prev,t,t.next)>0)}function Pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ia(s,t){return s.x===t.x&&s.y===t.y}function Ep(s,t,e,n){const i=Io(Pe(s,t,e)),r=Io(Pe(s,t,n)),a=Io(Pe(e,n,s)),o=Io(Pe(e,n,t));return!!(i!==r&&a!==o||i===0&&Lo(s,e,t)||r===0&&Lo(s,n,t)||a===0&&Lo(e,s,n)||o===0&&Lo(e,t,n))}function Lo(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Io(s){return s>0?1:s<0?-1:0}function Sg(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Ep(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function ja(s,t){return Pe(s.prev,s,s.next)<0?Pe(s,t,s.next)>=0&&Pe(s,s.prev,t)>=0:Pe(s,t,s.prev)<0||Pe(s,s.next,t)<0}function wg(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Tp(s,t){const e=Ph(s.i,s.x,s.y),n=Ph(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Du(s,t,e,n){const i=Ph(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Za(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Ph(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Eg(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Tg{static triangulate(t,e,n=2){return cg(t,e,n)}}class Na{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Na.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];Nu(t),Uu(n,t);let a=t.length;e.forEach(Nu);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Uu(n,e[l]);const o=Tg.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Nu(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Uu(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Yr extends to{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Yr(t.radius,t.detail)}}class Cs extends to{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Cs(t.radius,t.detail)}}class Ns extends be{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,d=t/o,u=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<h;m++){const v=m*u-a;for(let y=0;y<c;y++){const _=y*d-r;p.push(_,-v,0),x.push(0,0,1),g.push(y/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<o;v++){const y=v+c*m,_=v+c*(m+1),w=v+1+c*(m+1),A=v+1+c*m;f.push(y,_,A),f.push(_,w,A)}this.setIndex(f),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ns(t.width,t.height,t.widthSegments,t.heightSegments)}}class eo extends be{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let d=t;const u=(e-t)/i,f=new k,p=new xt;for(let x=0;x<=i;x++){for(let g=0;g<=n;g++){const m=r+g/n*a;f.x=d*Math.cos(m),f.y=d*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,h.push(p.x,p.y)}d+=u}for(let x=0;x<i;x++){const g=x*(n+1);for(let m=0;m<n;m++){const v=m+g,y=v,_=v+n+1,w=v+n+2,A=v+1;o.push(y,_,A),o.push(_,w,A)}}this.setIndex(o),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(c,3)),this.setAttribute("uv",new Xt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new eo(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Rl extends be{constructor(t=new Sd([new xt(0,.5),new xt(-.5,-.5),new xt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],i=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Xt(i,3)),this.setAttribute("normal",new Xt(r,3)),this.setAttribute("uv",new Xt(a,2));function c(h){const d=i.length/3,u=h.extractPoints(e);let f=u.shape;const p=u.holes;Na.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){const v=p[g];Na.isClockWise(v)===!0&&(p[g]=v.reverse())}const x=Na.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){const v=p[g];f=f.concat(v)}for(let g=0,m=f.length;g<m;g++){const v=f[g];i.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let g=0,m=x.length;g<m;g++){const v=x[g],y=v[0]+d,_=v[1]+d,w=v[2]+d;n.push(y,_,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Ag(e,t)}static fromJSON(t,e){const n=[];for(let i=0,r=t.shapes.length;i<r;i++){const a=e[t.shapes[i]];n.push(a)}return new Rl(n,t.curveSegments)}}function Ag(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){const i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}class ml extends be{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],d=new k,u=new k,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){const v=[],y=m/n;let _=0;m===0&&a===0?_=.5/e:m===n&&l===Math.PI&&(_=-.5/e);for(let w=0;w<=e;w++){const A=w/e;d.x=-t*Math.cos(i+A*r)*Math.sin(a+y*o),d.y=t*Math.cos(a+y*o),d.z=t*Math.sin(i+A*r)*Math.sin(a+y*o),p.push(d.x,d.y,d.z),u.copy(d).normalize(),x.push(u.x,u.y,u.z),g.push(A+_,1-y),v.push(c++)}h.push(v)}for(let m=0;m<n;m++)for(let v=0;v<e;v++){const y=h[m][v+1],_=h[m][v],w=h[m+1][v],A=h[m+1][v+1];(m!==0||a>0)&&f.push(y,_,A),(m!==n-1||l<Math.PI)&&f.push(_,w,A)}this.setIndex(f),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ml(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Rg extends Fn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Ee extends Bs{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new nt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=cd,this.normalScale=new xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Ko extends Bs{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=cd,this.normalScale=new xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=td,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Cg extends Bs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=X0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Pg extends Bs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class wd extends xe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new nt(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class kg extends wd{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new nt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const pc=new It,Fu=new k,Ou=new k;class Ap{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xt(512,512),this.mapType=kn,this.map=null,this.mapPass=null,this.matrix=new It,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vd,this._frameExtents=new xt(1,1),this._viewportCount=1,this._viewports=[new Te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Fu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Fu),Ou.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Ou),e.updateMatrixWorld(),pc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pc,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(pc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Lg extends Ap{constructor(){super(new Pn(90,1,.5,500)),this.isPointLightShadow=!0}}class Fr extends wd{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Lg}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}}class Ed extends up{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Ig extends Ap{constructor(){super(new Ed(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class mc extends wd{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.target=new xe,this.shadow=new Ig}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class Dg extends Pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}const Bu=new It;class Ng{constructor(t,e,n=0,i=1/0){this.ray=new Qa(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new pd,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ie("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Bu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Bu),this}intersectObject(t,e=!0,n=[]){return kh(t,this,n,e),n.sort(zu),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)kh(t[i],this,n,e);return n.sort(zu),n}}function zu(s,t){return s.distance-t.distance}function kh(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)kh(r[a],t,e,!0)}}function Vu(s,t,e,n){const i=Ug(n);switch(e){case rp:return s*t;case rd:return s*t/i.components*i.byteLength;case ad:return s*t/i.components*i.byteLength;case ta:return s*t*2/i.components*i.byteLength;case od:return s*t*2/i.components*i.byteLength;case ap:return s*t*3/i.components*i.byteLength;case Kn:return s*t*4/i.components*i.byteLength;case ld:return s*t*4/i.components*i.byteLength;case Yo:case jo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Zo:case $o:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case $c:case Jc:return Math.max(s,16)*Math.max(t,8)/4;case Zc:case Kc:return Math.max(s,8)*Math.max(t,8)/2;case Qc:case th:case nh:case ih:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case eh:case sh:case rh:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ah:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case oh:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case lh:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ch:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case hh:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case dh:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case uh:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case fh:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ph:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case mh:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case gh:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case xh:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case vh:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case yh:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case _h:case Mh:case bh:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Sh:case wh:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Eh:case Th:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ug(s){switch(s){case kn:case ep:return{byteLength:1,components:1};case Va:case np:case os:return{byteLength:2,components:1};case id:case sd:return{byteLength:2,components:4};case Fi:case nd:case $n:return{byteLength:4,components:1};case ip:case sp:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Qh}}));typeof window<"u"&&(window.__THREE__?Dt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Qh);function Rp(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Fg(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,d=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){const h=l.array,d=l.updateRanges;if(s.bindBuffer(c,o),d.length===0)s.bufferSubData(c,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){const p=d[u],x=d[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++u,d[u]=x)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){const x=d[f];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Og=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bg=`#ifdef USE_ALPHAHASH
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
#endif`,zg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wg=`#ifdef USE_AOMAP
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
#endif`,Xg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qg=`#ifdef USE_BATCHING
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
#endif`,Yg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,jg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$g=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Kg=`#ifdef USE_IRIDESCENCE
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
#endif`,Jg=`#ifdef USE_BUMPMAP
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
#endif`,Qg=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,t1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,e1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,n1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,i1=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,s1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,r1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,a1=`#if defined( USE_COLOR_ALPHA )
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
#endif`,o1=`#define PI 3.141592653589793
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
} // validated`,l1=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,c1=`vec3 transformedNormal = objectNormal;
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
#endif`,h1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,d1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,u1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,f1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,p1="gl_FragColor = linearToOutputTexel( gl_FragColor );",m1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,g1=`#ifdef USE_ENVMAP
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
#endif`,x1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,v1=`#ifdef USE_ENVMAP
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
#endif`,y1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_1=`#ifdef USE_ENVMAP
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
#endif`,M1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,b1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,S1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,w1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,E1=`#ifdef USE_GRADIENTMAP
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
}`,T1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,A1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,R1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,C1=`uniform bool receiveShadow;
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
#endif`,P1=`#ifdef USE_ENVMAP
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
#endif`,k1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,L1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,I1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,D1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,N1=`PhysicalMaterial material;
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
#endif`,U1=`uniform sampler2D dfgLUT;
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
}`,F1=`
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
#endif`,O1=`#if defined( RE_IndirectDiffuse )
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
#endif`,B1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,z1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,V1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,G1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,H1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,W1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,X1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,q1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Y1=`#if defined( USE_POINTS_UV )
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
#endif`,j1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Z1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,K1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,J1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Q1=`#ifdef USE_MORPHTARGETS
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
#endif`,tx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ex=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,nx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ix=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ax=`#ifdef USE_NORMALMAP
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
#endif`,ox=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,dx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ux=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,fx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,px=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,xx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,vx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,yx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,_x=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,bx=`float getShadowMask() {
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
}`,Sx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wx=`#ifdef USE_SKINNING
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
#endif`,Ex=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Tx=`#ifdef USE_SKINNING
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
#endif`,Ax=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Px=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,kx=`#ifdef USE_TRANSMISSION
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
#endif`,Lx=`#ifdef USE_TRANSMISSION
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
#endif`,Ix=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ux=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Fx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ox=`uniform sampler2D t2D;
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
}`,Bx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zx=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Vx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hx=`#include <common>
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
}`,Wx=`#if DEPTH_PACKING == 3200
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
}`,Xx=`#define DISTANCE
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
}`,qx=`#define DISTANCE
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
}`,Yx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,jx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zx=`uniform float scale;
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
}`,$x=`uniform vec3 diffuse;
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
}`,Kx=`#include <common>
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
}`,Jx=`uniform vec3 diffuse;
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
}`,Qx=`#define LAMBERT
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
}`,tv=`#define LAMBERT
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
}`,ev=`#define MATCAP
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
}`,nv=`#define MATCAP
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
}`,iv=`#define NORMAL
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
}`,sv=`#define NORMAL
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
}`,rv=`#define PHONG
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
}`,av=`#define PHONG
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
}`,ov=`#define STANDARD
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
}`,lv=`#define STANDARD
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
}`,cv=`#define TOON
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
}`,hv=`#define TOON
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
}`,dv=`uniform float size;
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
}`,uv=`uniform vec3 diffuse;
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
}`,fv=`#include <common>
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
}`,pv=`uniform vec3 color;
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
}`,mv=`uniform float rotation;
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
}`,gv=`uniform vec3 diffuse;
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
}`,Zt={alphahash_fragment:Og,alphahash_pars_fragment:Bg,alphamap_fragment:zg,alphamap_pars_fragment:Vg,alphatest_fragment:Gg,alphatest_pars_fragment:Hg,aomap_fragment:Wg,aomap_pars_fragment:Xg,batching_pars_vertex:qg,batching_vertex:Yg,begin_vertex:jg,beginnormal_vertex:Zg,bsdfs:$g,iridescence_fragment:Kg,bumpmap_pars_fragment:Jg,clipping_planes_fragment:Qg,clipping_planes_pars_fragment:t1,clipping_planes_pars_vertex:e1,clipping_planes_vertex:n1,color_fragment:i1,color_pars_fragment:s1,color_pars_vertex:r1,color_vertex:a1,common:o1,cube_uv_reflection_fragment:l1,defaultnormal_vertex:c1,displacementmap_pars_vertex:h1,displacementmap_vertex:d1,emissivemap_fragment:u1,emissivemap_pars_fragment:f1,colorspace_fragment:p1,colorspace_pars_fragment:m1,envmap_fragment:g1,envmap_common_pars_fragment:x1,envmap_pars_fragment:v1,envmap_pars_vertex:y1,envmap_physical_pars_fragment:P1,envmap_vertex:_1,fog_vertex:M1,fog_pars_vertex:b1,fog_fragment:S1,fog_pars_fragment:w1,gradientmap_pars_fragment:E1,lightmap_pars_fragment:T1,lights_lambert_fragment:A1,lights_lambert_pars_fragment:R1,lights_pars_begin:C1,lights_toon_fragment:k1,lights_toon_pars_fragment:L1,lights_phong_fragment:I1,lights_phong_pars_fragment:D1,lights_physical_fragment:N1,lights_physical_pars_fragment:U1,lights_fragment_begin:F1,lights_fragment_maps:O1,lights_fragment_end:B1,logdepthbuf_fragment:z1,logdepthbuf_pars_fragment:V1,logdepthbuf_pars_vertex:G1,logdepthbuf_vertex:H1,map_fragment:W1,map_pars_fragment:X1,map_particle_fragment:q1,map_particle_pars_fragment:Y1,metalnessmap_fragment:j1,metalnessmap_pars_fragment:Z1,morphinstance_vertex:$1,morphcolor_vertex:K1,morphnormal_vertex:J1,morphtarget_pars_vertex:Q1,morphtarget_vertex:tx,normal_fragment_begin:ex,normal_fragment_maps:nx,normal_pars_fragment:ix,normal_pars_vertex:sx,normal_vertex:rx,normalmap_pars_fragment:ax,clearcoat_normal_fragment_begin:ox,clearcoat_normal_fragment_maps:lx,clearcoat_pars_fragment:cx,iridescence_pars_fragment:hx,opaque_fragment:dx,packing:ux,premultiplied_alpha_fragment:fx,project_vertex:px,dithering_fragment:mx,dithering_pars_fragment:gx,roughnessmap_fragment:xx,roughnessmap_pars_fragment:vx,shadowmap_pars_fragment:yx,shadowmap_pars_vertex:_x,shadowmap_vertex:Mx,shadowmask_pars_fragment:bx,skinbase_vertex:Sx,skinning_pars_vertex:wx,skinning_vertex:Ex,skinnormal_vertex:Tx,specularmap_fragment:Ax,specularmap_pars_fragment:Rx,tonemapping_fragment:Cx,tonemapping_pars_fragment:Px,transmission_fragment:kx,transmission_pars_fragment:Lx,uv_pars_fragment:Ix,uv_pars_vertex:Dx,uv_vertex:Nx,worldpos_vertex:Ux,background_vert:Fx,background_frag:Ox,backgroundCube_vert:Bx,backgroundCube_frag:zx,cube_vert:Vx,cube_frag:Gx,depth_vert:Hx,depth_frag:Wx,distance_vert:Xx,distance_frag:qx,equirect_vert:Yx,equirect_frag:jx,linedashed_vert:Zx,linedashed_frag:$x,meshbasic_vert:Kx,meshbasic_frag:Jx,meshlambert_vert:Qx,meshlambert_frag:tv,meshmatcap_vert:ev,meshmatcap_frag:nv,meshnormal_vert:iv,meshnormal_frag:sv,meshphong_vert:rv,meshphong_frag:av,meshphysical_vert:ov,meshphysical_frag:lv,meshtoon_vert:cv,meshtoon_frag:hv,points_vert:dv,points_frag:uv,shadow_vert:fv,shadow_frag:pv,sprite_vert:mv,sprite_frag:gv},ft={common:{diffuse:{value:new nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new nt(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},Ai={basic:{uniforms:sn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:sn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new nt(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:sn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new nt(0)},specular:{value:new nt(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:sn([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:sn([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new nt(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:sn([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:sn([ft.points,ft.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:sn([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:sn([ft.common,ft.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:sn([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:sn([ft.sprite,ft.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distance:{uniforms:sn([ft.common,ft.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distance_vert,fragmentShader:Zt.distance_frag},shadow:{uniforms:sn([ft.lights,ft.fog,{color:{value:new nt(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};Ai.physical={uniforms:sn([Ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new nt(0)},specularColor:{value:new nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};const Do={r:0,b:0,g:0},qs=new Qn,xv=new It;function vv(s,t,e,n,i,r,a){const o=new nt(0);let l=r===!0?0:1,c,h,d=null,u=0,f=null;function p(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?e:t).get(_)),_}function x(y){let _=!1;const w=p(y);w===null?m(o,l):w&&w.isColor&&(m(w,1),_=!0);const A=s.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(y,_){const w=p(_);w&&(w.isCubeTexture||w.mapping===Tl)?(h===void 0&&(h=new ne(new _i(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:na(Ai.backgroundCube.uniforms),vertexShader:Ai.backgroundCube.vertexShader,fragmentShader:Ai.backgroundCube.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),qs.copy(_.backgroundRotation),qs.x*=-1,qs.y*=-1,qs.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(qs.y*=-1,qs.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(xv.makeRotationFromEuler(qs)),h.material.toneMapped=se.getTransfer(w.colorSpace)!==he,(d!==w||u!==w.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,d=w,u=w.version,f=s.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new ne(new Ns(2,2),new Fn({name:"BackgroundMaterial",uniforms:na(Ai.background.uniforms),vertexShader:Ai.background.vertexShader,fragmentShader:Ai.background.fragmentShader,side:Is,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=se.getTransfer(w.colorSpace)!==he,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(d!==w||u!==w.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,d=w,u=w.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,_){y.getRGB(Do,dp(s)),n.buffers.color.setClear(Do.r,Do.g,Do.b,_,a)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,_=1){o.set(y),l=_,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:x,addToRenderList:g,dispose:v}}function yv(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,a=!1;function o(S,P,D,U,B){let W=!1;const z=d(U,D,P);r!==z&&(r=z,c(r.object)),W=f(S,U,D,B),W&&p(S,U,D,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,_(S,P,D,U),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(S){return s.bindVertexArray(S)}function h(S){return s.deleteVertexArray(S)}function d(S,P,D){const U=D.wireframe===!0;let B=n[S.id];B===void 0&&(B={},n[S.id]=B);let W=B[P.id];W===void 0&&(W={},B[P.id]=W);let z=W[U];return z===void 0&&(z=u(l()),W[U]=z),z}function u(S){const P=[],D=[],U=[];for(let B=0;B<e;B++)P[B]=0,D[B]=0,U[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:U,object:S,attributes:{},index:null}}function f(S,P,D,U){const B=r.attributes,W=P.attributes;let z=0;const G=D.getAttributes();for(const j in G)if(G[j].location>=0){const at=B[j];let dt=W[j];if(dt===void 0&&(j==="instanceMatrix"&&S.instanceMatrix&&(dt=S.instanceMatrix),j==="instanceColor"&&S.instanceColor&&(dt=S.instanceColor)),at===void 0||at.attribute!==dt||dt&&at.data!==dt.data)return!0;z++}return r.attributesNum!==z||r.index!==U}function p(S,P,D,U){const B={},W=P.attributes;let z=0;const G=D.getAttributes();for(const j in G)if(G[j].location>=0){let at=W[j];at===void 0&&(j==="instanceMatrix"&&S.instanceMatrix&&(at=S.instanceMatrix),j==="instanceColor"&&S.instanceColor&&(at=S.instanceColor));const dt={};dt.attribute=at,at&&at.data&&(dt.data=at.data),B[j]=dt,z++}r.attributes=B,r.attributesNum=z,r.index=U}function x(){const S=r.newAttributes;for(let P=0,D=S.length;P<D;P++)S[P]=0}function g(S){m(S,0)}function m(S,P){const D=r.newAttributes,U=r.enabledAttributes,B=r.attributeDivisors;D[S]=1,U[S]===0&&(s.enableVertexAttribArray(S),U[S]=1),B[S]!==P&&(s.vertexAttribDivisor(S,P),B[S]=P)}function v(){const S=r.newAttributes,P=r.enabledAttributes;for(let D=0,U=P.length;D<U;D++)P[D]!==S[D]&&(s.disableVertexAttribArray(D),P[D]=0)}function y(S,P,D,U,B,W,z){z===!0?s.vertexAttribIPointer(S,P,D,B,W):s.vertexAttribPointer(S,P,D,U,B,W)}function _(S,P,D,U){x();const B=U.attributes,W=D.getAttributes(),z=P.defaultAttributeValues;for(const G in W){const j=W[G];if(j.location>=0){let rt=B[G];if(rt===void 0&&(G==="instanceMatrix"&&S.instanceMatrix&&(rt=S.instanceMatrix),G==="instanceColor"&&S.instanceColor&&(rt=S.instanceColor)),rt!==void 0){const at=rt.normalized,dt=rt.itemSize,Bt=t.get(rt);if(Bt===void 0)continue;const Ht=Bt.buffer,ue=Bt.type,pe=Bt.bytesPerElement,q=ue===s.INT||ue===s.UNSIGNED_INT||rt.gpuType===nd;if(rt.isInterleavedBufferAttribute){const J=rt.data,_t=J.stride,zt=rt.offset;if(J.isInstancedInterleavedBuffer){for(let Mt=0;Mt<j.locationSize;Mt++)m(j.location+Mt,J.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Mt=0;Mt<j.locationSize;Mt++)g(j.location+Mt);s.bindBuffer(s.ARRAY_BUFFER,Ht);for(let Mt=0;Mt<j.locationSize;Mt++)y(j.location+Mt,dt/j.locationSize,ue,at,_t*pe,(zt+dt/j.locationSize*Mt)*pe,q)}else{if(rt.isInstancedBufferAttribute){for(let J=0;J<j.locationSize;J++)m(j.location+J,rt.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let J=0;J<j.locationSize;J++)g(j.location+J);s.bindBuffer(s.ARRAY_BUFFER,Ht);for(let J=0;J<j.locationSize;J++)y(j.location+J,dt/j.locationSize,ue,at,dt*pe,dt/j.locationSize*J*pe,q)}}else if(z!==void 0){const at=z[G];if(at!==void 0)switch(at.length){case 2:s.vertexAttrib2fv(j.location,at);break;case 3:s.vertexAttrib3fv(j.location,at);break;case 4:s.vertexAttrib4fv(j.location,at);break;default:s.vertexAttrib1fv(j.location,at)}}}}v()}function w(){C();for(const S in n){const P=n[S];for(const D in P){const U=P[D];for(const B in U)h(U[B].object),delete U[B];delete P[D]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;const P=n[S.id];for(const D in P){const U=P[D];for(const B in U)h(U[B].object),delete U[B];delete P[D]}delete n[S.id]}function T(S){for(const P in n){const D=n[P];if(D[S.id]===void 0)continue;const U=D[S.id];for(const B in U)h(U[B].object),delete U[B];delete D[S.id]}}function C(){M(),a=!0,r!==i&&(r=i,c(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:C,resetDefaultState:M,dispose:w,releaseStatesOfGeometry:A,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function _v(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,d){d!==0&&(s.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function o(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let f=0;for(let p=0;p<d;p++)f+=h[p];e.update(f,n,1)}function l(c,h,d,u){if(d===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)a(c[p],h[p],u[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let p=0;for(let x=0;x<d;x++)p+=h[x]*u[x];e.update(p,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Mv(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(T){return!(T!==Kn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){const C=T===os&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==kn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==$n&&!C)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Dt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),A=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:_,maxSamples:w,samples:A}}function bv(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new _s,o=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){const p=d.clippingPlanes,x=d.clipIntersection,g=d.clipShadows,m=s.get(d);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{const v=r?0:n,y=v*4;let _=m.clippingState||null;l.value=_,_=h(p,u,y,f);for(let w=0;w!==y;++w)_[w]=e[w];m.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,p){const x=d!==null?d.length:0;let g=null;if(x!==0){if(g=l.value,p!==!0||g===null){const m=f+x*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<m)&&(g=new Float32Array(m));for(let y=0,_=f;y!==x;++y,_+=4)a.copy(d[y]).applyMatrix4(v,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Sv(s){let t=new WeakMap;function e(a,o){return o===qc?a.mapping=ar:o===Yc&&(a.mapping=Qr),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===qc||o===Yc)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new pp(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Es=4,Gu=[.125,.215,.35,.446,.526,.582],Js=20,wv=256,ga=new Ed,Hu=new nt;let gc=null,xc=0,vc=0,yc=!1;const Ev=new k;class Wu{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=Ev}=r;gc=this._renderer.getRenderTarget(),xc=this._renderer.getActiveCubeFace(),vc=this._renderer.getActiveMipmapLevel(),yc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Yu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(gc,xc,vc),this._renderer.xr.enabled=yc,t.scissorTest=!1,Ar(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ar||t.mapping===Qr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),gc=this._renderer.getRenderTarget(),xc=this._renderer.getActiveCubeFace(),vc=this._renderer.getActiveMipmapLevel(),yc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ye,minFilter:Ye,generateMipmaps:!1,type:os,format:Kn,colorSpace:ea,depthBuffer:!1},i=Xu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Xu(t,e,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Tv(r)),this._blurMaterial=Rv(r,t,e),this._ggxMaterial=Av(r,t,e)}return i}_compileMaterial(t){const e=new ne(new be,t);this._renderer.compile(e,ga)}_sceneToCubeUV(t,e,n,i,r){const l=new Pn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,f=d.toneMapping;d.getClearColor(Hu),d.toneMapping=Ni,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(i),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ne(new _i,new Un({name:"PMREM.Background",side:Mn,depthWrite:!1,depthTest:!1})));const x=this._backgroundBox,g=x.material;let m=!1;const v=t.background;v?v.isColor&&(g.color.copy(v),t.background=null,m=!0):(g.color.copy(Hu),m=!0);for(let y=0;y<6;y++){const _=y%3;_===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):_===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));const w=this._cubeSize;Ar(i,_*w,y>2?w:0,w,w),d.setRenderTarget(i),m&&d.render(x,l),d.render(t,l)}d.toneMapping=f,d.autoClear=u,t.background=v}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ar||t.mapping===Qr;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Yu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=qu());const r=i?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Ar(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,ga)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){const i=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),d=Math.sqrt(c*c-h*h),u=0+c*1.25,f=d*u,{_lodMax:p}=this,x=this._sizeLods[n],g=3*x*(n>p-Es?n-p+Es:0),m=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=f,l.mipInt.value=p-e,Ar(r,g,m,3*x,2*x),i.setRenderTarget(r),i.render(o,ga),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,Ar(t,g,m,3*x,2*x),i.setRenderTarget(t),i.render(o,ga)}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ie("blur direction must be either latitudinal or longitudinal!");const h=3,d=this._lodMeshes[i];d.material=c;const u=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Js-1),x=r/p,g=isFinite(r)?1+Math.floor(h*x):Js;g>Js&&Dt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Js}`);const m=[];let v=0;for(let T=0;T<Js;++T){const C=T/x,M=Math.exp(-C*C/2);m.push(M),T===0?v+=M:T<g&&(v+=2*M)}for(let T=0;T<m.length;T++)m[T]=m[T]/v;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:y}=this;u.dTheta.value=p,u.mipInt.value=y-n;const _=this._sizeLods[i],w=3*_*(i>y-Es?i-y+Es:0),A=4*(this._cubeSize-_);Ar(e,w,A,3*_,2*_),l.setRenderTarget(e),l.render(d,ga)}}function Tv(s){const t=[],e=[],n=[];let i=s;const r=s-Es+1+Gu.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);t.push(o);let l=1/o;a>s-Es?l=Gu[a-s+Es-1]:a===0&&(l=0),e.push(l);const c=1/(o-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,p=6,x=3,g=2,m=1,v=new Float32Array(x*p*f),y=new Float32Array(g*p*f),_=new Float32Array(m*p*f);for(let A=0;A<f;A++){const T=A%3*2/3-1,C=A>2?0:-1,M=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];v.set(M,x*p*A),y.set(u,g*p*A);const S=[A,A,A,A,A,A];_.set(S,m*p*A)}const w=new be;w.setAttribute("position",new He(v,x)),w.setAttribute("uv",new He(y,g)),w.setAttribute("faceIndex",new He(_,m)),n.push(new ne(w,null)),i>Es&&i--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function Xu(s,t,e){const n=new Ui(s,t,e);return n.texture.mapping=Tl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ar(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Av(s,t,e){return new Fn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:wv,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Cl(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function Rv(s,t,e){const n=new Float32Array(Js),i=new k(0,1,0);return new Fn({name:"SphericalGaussianBlur",defines:{n:Js,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Cl(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function qu(){return new Fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Cl(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function Yu(){return new Fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Cl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:is,depthTest:!1,depthWrite:!1})}function Cl(){return`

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
	`}function Cv(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===qc||l===Yc,h=l===ar||l===Qr;if(c||h){let d=t.get(o);const u=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return e===null&&(e=new Wu(s)),d=c?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Wu(s)),d=c?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Pv(s){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ha("WebGLRenderer: "+n+" extension not supported."),i}}}function kv(s,t,e,n){const i={},r=new WeakMap;function a(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const p in u.attributes)t.remove(u.attributes[p]);u.removeEventListener("dispose",a),delete i[u.id];const f=r.get(u);f&&(t.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(d,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,e.memory.geometries++),u}function l(d){const u=d.attributes;for(const f in u)t.update(u[f],s.ARRAY_BUFFER)}function c(d){const u=[],f=d.index,p=d.attributes.position;let x=0;if(f!==null){const v=f.array;x=f.version;for(let y=0,_=v.length;y<_;y+=3){const w=v[y+0],A=v[y+1],T=v[y+2];u.push(w,A,A,T,T,w)}}else if(p!==void 0){const v=p.array;x=p.version;for(let y=0,_=v.length/3-1;y<_;y+=3){const w=y+0,A=y+1,T=y+2;u.push(w,A,A,T,T,w)}}else return;const g=new(op(u)?hp:md)(u,1);g.version=x;const m=r.get(d);m&&t.remove(m),r.set(d,g)}function h(d){const u=r.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function Lv(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){s.drawElements(n,f,r,u*a),e.update(f,n,1)}function c(u,f,p){p!==0&&(s.drawElementsInstanced(n,f,r,u*a,p),e.update(f,n,p))}function h(u,f,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];e.update(g,n,1)}function d(u,f,p,x){if(p===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)c(u[m]/a,f[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,u,0,x,0,p);let m=0;for(let v=0;v<p;v++)m+=f[v]*x[v];e.update(m,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Iv(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:ie("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Dv(s,t,e){const n=new WeakMap,i=new Te;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let M=function(){T.dispose(),n.delete(o),o.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],v=o.morphAttributes.color||[];let y=0;f===!0&&(y=1),p===!0&&(y=2),x===!0&&(y=3);let _=o.attributes.position.count*y,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);const A=new Float32Array(_*w*4*d),T=new lp(A,_,w,d);T.type=$n,T.needsUpdate=!0;const C=y*4;for(let S=0;S<d;S++){const P=g[S],D=m[S],U=v[S],B=_*w*4*S;for(let W=0;W<P.count;W++){const z=W*C;f===!0&&(i.fromBufferAttribute(P,W),A[B+z+0]=i.x,A[B+z+1]=i.y,A[B+z+2]=i.z,A[B+z+3]=0),p===!0&&(i.fromBufferAttribute(D,W),A[B+z+4]=i.x,A[B+z+5]=i.y,A[B+z+6]=i.z,A[B+z+7]=0),x===!0&&(i.fromBufferAttribute(U,W),A[B+z+8]=i.x,A[B+z+9]=i.y,A[B+z+10]=i.z,A[B+z+11]=U.itemSize===4?i.w:1)}}u={count:d,texture:T,size:new xt(_,w)},n.set(o,u),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Nv(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(i.get(d)!==c&&(t.update(d),i.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return d}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Uv={[jf]:"LINEAR_TONE_MAPPING",[Zf]:"REINHARD_TONE_MAPPING",[$f]:"CINEON_TONE_MAPPING",[ed]:"ACES_FILMIC_TONE_MAPPING",[Jf]:"AGX_TONE_MAPPING",[Qf]:"NEUTRAL_TONE_MAPPING",[Kf]:"CUSTOM_TONE_MAPPING"};function Fv(s,t,e,n,i){const r=new Ui(t,e,{type:s,depthBuffer:n,stencilBuffer:i}),a=new Ui(t,e,{type:os,depthBuffer:!1,stencilBuffer:!1}),o=new be;o.setAttribute("position",new Xt([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Xt([0,2,0,0,2,0],2));const l=new Rg({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new ne(o,l),h=new Ed(-1,1,1,-1,0,1);let d=null,u=null,f=!1,p,x=null,g=[],m=!1;this.setSize=function(v,y){r.setSize(v,y),a.setSize(v,y);for(let _=0;_<g.length;_++){const w=g[_];w.setSize&&w.setSize(v,y)}},this.setEffects=function(v){g=v,m=g.length>0&&g[0].isRenderPass===!0;const y=r.width,_=r.height;for(let w=0;w<g.length;w++){const A=g[w];A.setSize&&A.setSize(y,_)}},this.begin=function(v,y){if(f||v.toneMapping===Ni&&g.length===0)return!1;if(x=y,y!==null){const _=y.width,w=y.height;(r.width!==_||r.height!==w)&&this.setSize(_,w)}return m===!1&&v.setRenderTarget(r),p=v.toneMapping,v.toneMapping=Ni,!0},this.hasRenderPass=function(){return m},this.end=function(v,y){v.toneMapping=p,f=!0;let _=r,w=a;for(let A=0;A<g.length;A++){const T=g[A];if(T.enabled!==!1&&(T.render(v,w,_,y),T.needsSwap!==!1)){const C=_;_=w,w=C}}if(d!==v.outputColorSpace||u!==v.toneMapping){d=v.outputColorSpace,u=v.toneMapping,l.defines={},se.getTransfer(d)===he&&(l.defines.SRGB_TRANSFER="");const A=Uv[u];A&&(l.defines[A]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=_.texture,v.setRenderTarget(x),v.render(c,h),x=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}const Cp=new pn,Lh=new Xa(1,1),Pp=new lp,kp=new bm,Lp=new fp,ju=[],Zu=[],$u=new Float32Array(16),Ku=new Float32Array(9),Ju=new Float32Array(4);function oa(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=ju[i];if(r===void 0&&(r=new Float32Array(i),ju[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function ze(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ve(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Pl(s,t){let e=Zu[t];e===void 0&&(e=new Int32Array(t),Zu[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Ov(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Bv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2fv(this.addr,t),Ve(e,t)}}function zv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ze(e,t))return;s.uniform3fv(this.addr,t),Ve(e,t)}}function Vv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4fv(this.addr,t),Ve(e,t)}}function Gv(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;Ju.set(n),s.uniformMatrix2fv(this.addr,!1,Ju),Ve(e,n)}}function Hv(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;Ku.set(n),s.uniformMatrix3fv(this.addr,!1,Ku),Ve(e,n)}}function Wv(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;$u.set(n),s.uniformMatrix4fv(this.addr,!1,$u),Ve(e,n)}}function Xv(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function qv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2iv(this.addr,t),Ve(e,t)}}function Yv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3iv(this.addr,t),Ve(e,t)}}function jv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4iv(this.addr,t),Ve(e,t)}}function Zv(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function $v(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2uiv(this.addr,t),Ve(e,t)}}function Kv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3uiv(this.addr,t),Ve(e,t)}}function Jv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4uiv(this.addr,t),Ve(e,t)}}function Qv(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Lh.compareFunction=e.isReversedDepthBuffer()?dd:hd,r=Lh):r=Cp,e.setTexture2D(t||r,i)}function ty(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||kp,i)}function ey(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Lp,i)}function ny(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Pp,i)}function iy(s){switch(s){case 5126:return Ov;case 35664:return Bv;case 35665:return zv;case 35666:return Vv;case 35674:return Gv;case 35675:return Hv;case 35676:return Wv;case 5124:case 35670:return Xv;case 35667:case 35671:return qv;case 35668:case 35672:return Yv;case 35669:case 35673:return jv;case 5125:return Zv;case 36294:return $v;case 36295:return Kv;case 36296:return Jv;case 35678:case 36198:case 36298:case 36306:case 35682:return Qv;case 35679:case 36299:case 36307:return ty;case 35680:case 36300:case 36308:case 36293:return ey;case 36289:case 36303:case 36311:case 36292:return ny}}function sy(s,t){s.uniform1fv(this.addr,t)}function ry(s,t){const e=oa(t,this.size,2);s.uniform2fv(this.addr,e)}function ay(s,t){const e=oa(t,this.size,3);s.uniform3fv(this.addr,e)}function oy(s,t){const e=oa(t,this.size,4);s.uniform4fv(this.addr,e)}function ly(s,t){const e=oa(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function cy(s,t){const e=oa(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function hy(s,t){const e=oa(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function dy(s,t){s.uniform1iv(this.addr,t)}function uy(s,t){s.uniform2iv(this.addr,t)}function fy(s,t){s.uniform3iv(this.addr,t)}function py(s,t){s.uniform4iv(this.addr,t)}function my(s,t){s.uniform1uiv(this.addr,t)}function gy(s,t){s.uniform2uiv(this.addr,t)}function xy(s,t){s.uniform3uiv(this.addr,t)}function vy(s,t){s.uniform4uiv(this.addr,t)}function yy(s,t,e){const n=this.cache,i=t.length,r=Pl(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Lh:a=Cp;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function _y(s,t,e){const n=this.cache,i=t.length,r=Pl(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||kp,r[a])}function My(s,t,e){const n=this.cache,i=t.length,r=Pl(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Lp,r[a])}function by(s,t,e){const n=this.cache,i=t.length,r=Pl(e,i);ze(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Pp,r[a])}function Sy(s){switch(s){case 5126:return sy;case 35664:return ry;case 35665:return ay;case 35666:return oy;case 35674:return ly;case 35675:return cy;case 35676:return hy;case 5124:case 35670:return dy;case 35667:case 35671:return uy;case 35668:case 35672:return fy;case 35669:case 35673:return py;case 5125:return my;case 36294:return gy;case 36295:return xy;case 36296:return vy;case 35678:case 36198:case 36298:case 36306:case 35682:return yy;case 35679:case 36299:case 36307:return _y;case 35680:case 36300:case 36308:case 36293:return My;case 36289:case 36303:case 36311:case 36292:return by}}class wy{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=iy(e.type)}}class Ey{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Sy(e.type)}}class Ty{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const _c=/(\w+)(\])?(\[|\.)?/g;function Qu(s,t){s.seq.push(t),s.map[t.id]=t}function Ay(s,t,e){const n=s.name,i=n.length;for(_c.lastIndex=0;;){const r=_c.exec(n),a=_c.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Qu(e,c===void 0?new wy(o,s,t):new Ey(o,s,t));break}else{let d=e.map[o];d===void 0&&(d=new Ty(o),Qu(e,d)),e=d}}}class Jo{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ay(o,l,this)}const i=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function tf(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Ry=37297;let Cy=0;function Py(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const ef=new Yt;function ky(s){se._getMatrix(ef,se.workingColorSpace,s);const t=`mat3( ${ef.elements.map(e=>e.toFixed(4))} )`;switch(se.getTransfer(s)){case hl:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return Dt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function nf(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Py(s.getShaderSource(t),o)}else return r}function Ly(s,t){const e=ky(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}const Iy={[jf]:"Linear",[Zf]:"Reinhard",[$f]:"Cineon",[ed]:"ACESFilmic",[Jf]:"AgX",[Qf]:"Neutral",[Kf]:"Custom"};function Dy(s,t){const e=Iy[t];return e===void 0?(Dt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const No=new k;function Ny(){se.getLuminanceCoefficients(No);const s=No.x.toFixed(4),t=No.y.toFixed(4),e=No.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Uy(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wa).join(`
`)}function Fy(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Oy(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function wa(s){return s!==""}function sf(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function rf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const By=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ih(s){return s.replace(By,Vy)}const zy=new Map;function Vy(s,t){let e=Zt[t];if(e===void 0){const n=zy.get(t);if(n!==void 0)e=Zt[n],Dt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ih(e)}const Gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function af(s){return s.replace(Gy,Hy)}function Hy(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function of(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}const Wy={[Pa]:"SHADOWMAP_TYPE_PCF",[ba]:"SHADOWMAP_TYPE_VSM"};function Xy(s){return Wy[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const qy={[ar]:"ENVMAP_TYPE_CUBE",[Qr]:"ENVMAP_TYPE_CUBE",[Tl]:"ENVMAP_TYPE_CUBE_UV"};function Yy(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":qy[s.envMapMode]||"ENVMAP_TYPE_CUBE"}const jy={[Qr]:"ENVMAP_MODE_REFRACTION"};function Zy(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":jy[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const $y={[td]:"ENVMAP_BLENDING_MULTIPLY",[V0]:"ENVMAP_BLENDING_MIX",[G0]:"ENVMAP_BLENDING_ADD"};function Ky(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":$y[s.combine]||"ENVMAP_BLENDING_NONE"}function Jy(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Qy(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Xy(e),c=Yy(e),h=Zy(e),d=Ky(e),u=Jy(e),f=Uy(e),p=Fy(r),x=i.createProgram();let g,m,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(wa).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(wa).join(`
`),m.length>0&&(m+=`
`)):(g=[of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wa).join(`
`),m=[of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ni?"#define TONE_MAPPING":"",e.toneMapping!==Ni?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Ni?Dy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,Ly("linearToOutputTexel",e.outputColorSpace),Ny(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(wa).join(`
`)),a=Ih(a),a=sf(a,e),a=rf(a,e),o=Ih(o),o=sf(o,e),o=rf(o,e),a=af(a),o=af(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Zd?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Zd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=v+g+a,_=v+m+o,w=tf(i,i.VERTEX_SHADER,y),A=tf(i,i.FRAGMENT_SHADER,_);i.attachShader(x,w),i.attachShader(x,A),e.index0AttributeName!==void 0?i.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(x,0,"position"),i.linkProgram(x);function T(P){if(s.debug.checkShaderErrors){const D=i.getProgramInfoLog(x)||"",U=i.getShaderInfoLog(w)||"",B=i.getShaderInfoLog(A)||"",W=D.trim(),z=U.trim(),G=B.trim();let j=!0,rt=!0;if(i.getProgramParameter(x,i.LINK_STATUS)===!1)if(j=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,x,w,A);else{const at=nf(i,w,"vertex"),dt=nf(i,A,"fragment");ie("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(x,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+W+`
`+at+`
`+dt)}else W!==""?Dt("WebGLProgram: Program Info Log:",W):(z===""||G==="")&&(rt=!1);rt&&(P.diagnostics={runnable:j,programLog:W,vertexShader:{log:z,prefix:g},fragmentShader:{log:G,prefix:m}})}i.deleteShader(w),i.deleteShader(A),C=new Jo(i,x),M=Oy(i,x)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(x,Ry)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cy++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=A,this}let t_=0;class e_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new n_(t),e.set(t,n)),n}}class n_{constructor(t){this.id=t_++,this.code=t,this.usedTimes=0}}function i_(s,t,e,n,i,r,a){const o=new pd,l=new e_,c=new Set,h=[],d=new Map,u=i.logarithmicDepthBuffer;let f=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return c.add(M),M===0?"uv":`uv${M}`}function g(M,S,P,D,U){const B=D.fog,W=U.geometry,z=M.isMeshStandardMaterial?D.environment:null,G=(M.isMeshStandardMaterial?e:t).get(M.envMap||z),j=G&&G.mapping===Tl?G.image.height:null,rt=p[M.type];M.precision!==null&&(f=i.getMaxPrecision(M.precision),f!==M.precision&&Dt("WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const at=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,dt=at!==void 0?at.length:0;let Bt=0;W.morphAttributes.position!==void 0&&(Bt=1),W.morphAttributes.normal!==void 0&&(Bt=2),W.morphAttributes.color!==void 0&&(Bt=3);let Ht,ue,pe,q;if(rt){const le=Ai[rt];Ht=le.vertexShader,ue=le.fragmentShader}else Ht=M.vertexShader,ue=M.fragmentShader,l.update(M),pe=l.getVertexShaderID(M),q=l.getFragmentShaderID(M);const J=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),zt=U.isInstancedMesh===!0,Mt=U.isBatchedMesh===!0,vt=!!M.map,Ut=!!M.matcap,Ft=!!G,qt=!!M.aoMap,jt=!!M.lightMap,Vt=!!M.bumpMap,Se=!!M.normalMap,L=!!M.displacementMap,ke=!!M.emissiveMap,re=!!M.metalnessMap,ve=!!M.roughnessMap,Tt=M.anisotropy>0,R=M.clearcoat>0,b=M.dispersion>0,N=M.iridescence>0,Y=M.sheen>0,$=M.transmission>0,X=Tt&&!!M.anisotropyMap,Rt=R&&!!M.clearcoatMap,lt=R&&!!M.clearcoatNormalMap,Et=R&&!!M.clearcoatRoughnessMap,Ot=N&&!!M.iridescenceMap,tt=N&&!!M.iridescenceThicknessMap,ht=Y&&!!M.sheenColorMap,St=Y&&!!M.sheenRoughnessMap,At=!!M.specularMap,ct=!!M.specularColorMap,$t=!!M.specularIntensityMap,I=$&&!!M.transmissionMap,mt=$&&!!M.thicknessMap,it=!!M.gradientMap,gt=!!M.alphaMap,Q=M.alphaTest>0,Z=!!M.alphaHash,ot=!!M.extensions;let Gt=Ni;M.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Gt=s.toneMapping);const ye={shaderID:rt,shaderType:M.type,shaderName:M.name,vertexShader:Ht,fragmentShader:ue,defines:M.defines,customVertexShaderID:pe,customFragmentShaderID:q,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Mt,batchingColor:Mt&&U._colorsTexture!==null,instancing:zt,instancingColor:zt&&U.instanceColor!==null,instancingMorph:zt&&U.morphTexture!==null,outputColorSpace:J===null?s.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:ea,alphaToCoverage:!!M.alphaToCoverage,map:vt,matcap:Ut,envMap:Ft,envMapMode:Ft&&G.mapping,envMapCubeUVHeight:j,aoMap:qt,lightMap:jt,bumpMap:Vt,normalMap:Se,displacementMap:L,emissiveMap:ke,normalMapObjectSpace:Se&&M.normalMapType===q0,normalMapTangentSpace:Se&&M.normalMapType===cd,metalnessMap:re,roughnessMap:ve,anisotropy:Tt,anisotropyMap:X,clearcoat:R,clearcoatMap:Rt,clearcoatNormalMap:lt,clearcoatRoughnessMap:Et,dispersion:b,iridescence:N,iridescenceMap:Ot,iridescenceThicknessMap:tt,sheen:Y,sheenColorMap:ht,sheenRoughnessMap:St,specularMap:At,specularColorMap:ct,specularIntensityMap:$t,transmission:$,transmissionMap:I,thicknessMap:mt,gradientMap:it,opaque:M.transparent===!1&&M.blending===Xr&&M.alphaToCoverage===!1,alphaMap:gt,alphaTest:Q,alphaHash:Z,combine:M.combine,mapUv:vt&&x(M.map.channel),aoMapUv:qt&&x(M.aoMap.channel),lightMapUv:jt&&x(M.lightMap.channel),bumpMapUv:Vt&&x(M.bumpMap.channel),normalMapUv:Se&&x(M.normalMap.channel),displacementMapUv:L&&x(M.displacementMap.channel),emissiveMapUv:ke&&x(M.emissiveMap.channel),metalnessMapUv:re&&x(M.metalnessMap.channel),roughnessMapUv:ve&&x(M.roughnessMap.channel),anisotropyMapUv:X&&x(M.anisotropyMap.channel),clearcoatMapUv:Rt&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:lt&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Et&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Ot&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:tt&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:ht&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:St&&x(M.sheenRoughnessMap.channel),specularMapUv:At&&x(M.specularMap.channel),specularColorMapUv:ct&&x(M.specularColorMap.channel),specularIntensityMapUv:$t&&x(M.specularIntensityMap.channel),transmissionMapUv:I&&x(M.transmissionMap.channel),thicknessMapUv:mt&&x(M.thicknessMap.channel),alphaMapUv:gt&&x(M.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(Se||Tt),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!W.attributes.uv&&(vt||gt),fog:!!B,useFog:M.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:U.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:Bt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:Gt,decodeVideoTexture:vt&&M.map.isVideoTexture===!0&&se.getTransfer(M.map.colorSpace)===he,decodeVideoTextureEmissive:ke&&M.emissiveMap.isVideoTexture===!0&&se.getTransfer(M.emissiveMap.colorSpace)===he,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Xe,flipSided:M.side===Mn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ot&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ot&&M.extensions.multiDraw===!0||Mt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return ye.vertexUv1s=c.has(1),ye.vertexUv2s=c.has(2),ye.vertexUv3s=c.has(3),c.clear(),ye}function m(M){const S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(const P in M.defines)S.push(P),S.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(v(S,M),y(S,M),S.push(s.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function v(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function y(M,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),M.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),M.push(o.mask)}function _(M){const S=p[M.type];let P;if(S){const D=Ai[S];P=Nm.clone(D.uniforms)}else P=M.uniforms;return P}function w(M,S){let P=d.get(S);return P!==void 0?++P.usedTimes:(P=new Qy(s,S,M,r),h.push(P),d.set(S,P)),P}function A(M){if(--M.usedTimes===0){const S=h.indexOf(M);h[S]=h[h.length-1],h.pop(),d.delete(M.cacheKey),M.destroy()}}function T(M){l.remove(M)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:_,acquireProgram:w,releaseProgram:A,releaseShaderCache:T,programs:h,dispose:C}}function s_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function r_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function lf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function cf(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d,u,f,p,x,g){let m=s[t];return m===void 0?(m={id:d.id,object:d,geometry:u,material:f,groupOrder:p,renderOrder:d.renderOrder,z:x,group:g},s[t]=m):(m.id=d.id,m.object=d,m.geometry=u,m.material=f,m.groupOrder=p,m.renderOrder=d.renderOrder,m.z=x,m.group=g),t++,m}function o(d,u,f,p,x,g){const m=a(d,u,f,p,x,g);f.transmission>0?n.push(m):f.transparent===!0?i.push(m):e.push(m)}function l(d,u,f,p,x,g){const m=a(d,u,f,p,x,g);f.transmission>0?n.unshift(m):f.transparent===!0?i.unshift(m):e.unshift(m)}function c(d,u){e.length>1&&e.sort(d||r_),n.length>1&&n.sort(u||lf),i.length>1&&i.sort(u||lf)}function h(){for(let d=t,u=s.length;d<u;d++){const f=s[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function a_(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new cf,s.set(n,[a])):i>=r.length?(a=new cf,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function o_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new k,color:new nt};break;case"SpotLight":e={position:new k,direction:new k,color:new nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new nt,groundColor:new nt};break;case"RectAreaLight":e={color:new nt,position:new k,halfWidth:new k,halfHeight:new k};break}return s[t.id]=e,e}}}function l_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let c_=0;function h_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function d_(s){const t=new o_,e=l_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new k);const i=new k,r=new It,a=new It;function o(c){let h=0,d=0,u=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,p=0,x=0,g=0,m=0,v=0,y=0,_=0,w=0,A=0,T=0;c.sort(h_);for(let M=0,S=c.length;M<S;M++){const P=c[M],D=P.color,U=P.intensity,B=P.distance;let W=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ta?W=P.shadow.map.texture:W=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=D.r*U,d+=D.g*U,u+=D.b*U;else if(P.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(P.sh.coefficients[z],U);T++}else if(P.isDirectionalLight){const z=t.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const G=P.shadow,j=e.get(P);j.shadowIntensity=G.intensity,j.shadowBias=G.bias,j.shadowNormalBias=G.normalBias,j.shadowRadius=G.radius,j.shadowMapSize=G.mapSize,n.directionalShadow[f]=j,n.directionalShadowMap[f]=W,n.directionalShadowMatrix[f]=P.shadow.matrix,v++}n.directional[f]=z,f++}else if(P.isSpotLight){const z=t.get(P);z.position.setFromMatrixPosition(P.matrixWorld),z.color.copy(D).multiplyScalar(U),z.distance=B,z.coneCos=Math.cos(P.angle),z.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),z.decay=P.decay,n.spot[x]=z;const G=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,G.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[x]=G.matrix,P.castShadow){const j=e.get(P);j.shadowIntensity=G.intensity,j.shadowBias=G.bias,j.shadowNormalBias=G.normalBias,j.shadowRadius=G.radius,j.shadowMapSize=G.mapSize,n.spotShadow[x]=j,n.spotShadowMap[x]=W,_++}x++}else if(P.isRectAreaLight){const z=t.get(P);z.color.copy(D).multiplyScalar(U),z.halfWidth.set(P.width*.5,0,0),z.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=z,g++}else if(P.isPointLight){const z=t.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),z.distance=P.distance,z.decay=P.decay,P.castShadow){const G=P.shadow,j=e.get(P);j.shadowIntensity=G.intensity,j.shadowBias=G.bias,j.shadowNormalBias=G.normalBias,j.shadowRadius=G.radius,j.shadowMapSize=G.mapSize,j.shadowCameraNear=G.camera.near,j.shadowCameraFar=G.camera.far,n.pointShadow[p]=j,n.pointShadowMap[p]=W,n.pointShadowMatrix[p]=P.shadow.matrix,y++}n.point[p]=z,p++}else if(P.isHemisphereLight){const z=t.get(P);z.skyColor.copy(P.color).multiplyScalar(U),z.groundColor.copy(P.groundColor).multiplyScalar(U),n.hemi[m]=z,m++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ft.LTC_FLOAT_1,n.rectAreaLTC2=ft.LTC_FLOAT_2):(n.rectAreaLTC1=ft.LTC_HALF_1,n.rectAreaLTC2=ft.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const C=n.hash;(C.directionalLength!==f||C.pointLength!==p||C.spotLength!==x||C.rectAreaLength!==g||C.hemiLength!==m||C.numDirectionalShadows!==v||C.numPointShadows!==y||C.numSpotShadows!==_||C.numSpotMaps!==w||C.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+w-A,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=T,C.directionalLength=f,C.pointLength=p,C.spotLength=x,C.rectAreaLength=g,C.hemiLength=m,C.numDirectionalShadows=v,C.numPointShadows=y,C.numSpotShadows=_,C.numSpotMaps=w,C.numLightProbes=T,n.version=c_++)}function l(c,h){let d=0,u=0,f=0,p=0,x=0;const g=h.matrixWorldInverse;for(let m=0,v=c.length;m<v;m++){const y=c[m];if(y.isDirectionalLight){const _=n.directional[d];_.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(g),d++}else if(y.isSpotLight){const _=n.spot[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(g),f++}else if(y.isRectAreaLight){const _=n.rectArea[p];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),p++}else if(y.isPointLight){const _=n.point[u];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),u++}else if(y.isHemisphereLight){const _=n.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:n}}function hf(s){const t=new d_(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function u_(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new hf(s),t.set(i,[o])):r>=a.length?(o=new hf(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const f_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,p_=`uniform sampler2D shadow_pass;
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
}`,m_=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],g_=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],df=new It,xa=new k,Mc=new k;function x_(s,t,e){let n=new vd;const i=new xt,r=new xt,a=new Te,o=new Cg,l=new Pg,c={},h=e.maxTextureSize,d={[Is]:Mn,[Mn]:Is,[Xe]:Xe},u=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:f_,fragmentShader:p_}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const p=new be;p.setAttribute("position",new He(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new ne(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pa;let m=this.type;this.render=function(A,T,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;A.type===b0&&(Dt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),A.type=Pa);const M=s.getRenderTarget(),S=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),D=s.state;D.setBlending(is),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const U=m!==this.type;U&&T.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(W=>W.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,W=A.length;B<W;B++){const z=A[B],G=z.shadow;if(G===void 0){Dt("WebGLShadowMap:",z,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);const j=G.getFrameExtents();if(i.multiply(j),r.copy(G.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/j.x),i.x=r.x*j.x,G.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/j.y),i.y=r.y*j.y,G.mapSize.y=r.y)),G.map===null||U===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===ba){if(z.isPointLight){Dt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Ui(i.x,i.y,{format:ta,type:os,minFilter:Ye,magFilter:Ye,generateMipmaps:!1}),G.map.texture.name=z.name+".shadowMap",G.map.depthTexture=new Xa(i.x,i.y,$n),G.map.depthTexture.name=z.name+".shadowMapDepth",G.map.depthTexture.format=ls,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=qe,G.map.depthTexture.magFilter=qe}else{z.isPointLight?(G.map=new pp(i.x),G.map.depthTexture=new $m(i.x,Fi)):(G.map=new Ui(i.x,i.y),G.map.depthTexture=new Xa(i.x,i.y,Fi)),G.map.depthTexture.name=z.name+".shadowMap",G.map.depthTexture.format=ls;const at=s.state.buffers.depth.getReversed();this.type===Pa?(G.map.depthTexture.compareFunction=at?dd:hd,G.map.depthTexture.minFilter=Ye,G.map.depthTexture.magFilter=Ye):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=qe,G.map.depthTexture.magFilter=qe)}G.camera.updateProjectionMatrix()}const rt=G.map.isWebGLCubeRenderTarget?6:1;for(let at=0;at<rt;at++){if(G.map.isWebGLCubeRenderTarget)s.setRenderTarget(G.map,at),s.clear();else{at===0&&(s.setRenderTarget(G.map),s.clear());const dt=G.getViewport(at);a.set(r.x*dt.x,r.y*dt.y,r.x*dt.z,r.y*dt.w),D.viewport(a)}if(z.isPointLight){const dt=G.camera,Bt=G.matrix,Ht=z.distance||dt.far;Ht!==dt.far&&(dt.far=Ht,dt.updateProjectionMatrix()),xa.setFromMatrixPosition(z.matrixWorld),dt.position.copy(xa),Mc.copy(dt.position),Mc.add(m_[at]),dt.up.copy(g_[at]),dt.lookAt(Mc),dt.updateMatrixWorld(),Bt.makeTranslation(-xa.x,-xa.y,-xa.z),df.multiplyMatrices(dt.projectionMatrix,dt.matrixWorldInverse),G._frustum.setFromProjectionMatrix(df,dt.coordinateSystem,dt.reversedDepth)}else G.updateMatrices(z);n=G.getFrustum(),_(T,C,G.camera,z,this.type)}G.isPointLightShadow!==!0&&this.type===ba&&v(G,C),G.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(M,S,P)};function v(A,T){const C=t.update(x);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Ui(i.x,i.y,{format:ta,type:os})),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(T,null,C,u,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(T,null,C,f,x,null)}function y(A,T,C,M){let S=null;const P=C.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)S=P;else if(S=C.isPointLight===!0?l:o,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const D=S.uuid,U=T.uuid;let B=c[D];B===void 0&&(B={},c[D]=B);let W=B[U];W===void 0&&(W=S.clone(),B[U]=W,T.addEventListener("dispose",w)),S=W}if(S.visible=T.visible,S.wireframe=T.wireframe,M===ba?S.side=T.shadowSide!==null?T.shadowSide:T.side:S.side=T.shadowSide!==null?T.shadowSide:d[T.side],S.alphaMap=T.alphaMap,S.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,S.map=T.map,S.clipShadows=T.clipShadows,S.clippingPlanes=T.clippingPlanes,S.clipIntersection=T.clipIntersection,S.displacementMap=T.displacementMap,S.displacementScale=T.displacementScale,S.displacementBias=T.displacementBias,S.wireframeLinewidth=T.wireframeLinewidth,S.linewidth=T.linewidth,C.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const D=s.properties.get(S);D.light=C}return S}function _(A,T,C,M,S){if(A.visible===!1)return;if(A.layers.test(T.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===ba)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,A.matrixWorld);const U=t.update(A),B=A.material;if(Array.isArray(B)){const W=U.groups;for(let z=0,G=W.length;z<G;z++){const j=W[z],rt=B[j.materialIndex];if(rt&&rt.visible){const at=y(A,rt,M,S);A.onBeforeShadow(s,A,T,C,U,at,j),s.renderBufferDirect(C,null,U,at,A,j),A.onAfterShadow(s,A,T,C,U,at,j)}}}else if(B.visible){const W=y(A,B,M,S);A.onBeforeShadow(s,A,T,C,U,W,null),s.renderBufferDirect(C,null,U,W,A,null),A.onAfterShadow(s,A,T,C,U,W,null)}}const D=A.children;for(let U=0,B=D.length;U<B;U++)_(D[U],T,C,M,S)}function w(A){A.target.removeEventListener("dispose",w);for(const C in c){const M=c[C],S=A.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}const v_={[Bc]:zc,[Vc]:Wc,[Gc]:Xc,[Jr]:Hc,[zc]:Bc,[Wc]:Vc,[Xc]:Gc,[Hc]:Jr};function y_(s,t){function e(){let I=!1;const mt=new Te;let it=null;const gt=new Te(0,0,0,0);return{setMask:function(Q){it!==Q&&!I&&(s.colorMask(Q,Q,Q,Q),it=Q)},setLocked:function(Q){I=Q},setClear:function(Q,Z,ot,Gt,ye){ye===!0&&(Q*=Gt,Z*=Gt,ot*=Gt),mt.set(Q,Z,ot,Gt),gt.equals(mt)===!1&&(s.clearColor(Q,Z,ot,Gt),gt.copy(mt))},reset:function(){I=!1,it=null,gt.set(-1,0,0,0)}}}function n(){let I=!1,mt=!1,it=null,gt=null,Q=null;return{setReversed:function(Z){if(mt!==Z){const ot=t.get("EXT_clip_control");Z?ot.clipControlEXT(ot.LOWER_LEFT_EXT,ot.ZERO_TO_ONE_EXT):ot.clipControlEXT(ot.LOWER_LEFT_EXT,ot.NEGATIVE_ONE_TO_ONE_EXT),mt=Z;const Gt=Q;Q=null,this.setClear(Gt)}},getReversed:function(){return mt},setTest:function(Z){Z?J(s.DEPTH_TEST):_t(s.DEPTH_TEST)},setMask:function(Z){it!==Z&&!I&&(s.depthMask(Z),it=Z)},setFunc:function(Z){if(mt&&(Z=v_[Z]),gt!==Z){switch(Z){case Bc:s.depthFunc(s.NEVER);break;case zc:s.depthFunc(s.ALWAYS);break;case Vc:s.depthFunc(s.LESS);break;case Jr:s.depthFunc(s.LEQUAL);break;case Gc:s.depthFunc(s.EQUAL);break;case Hc:s.depthFunc(s.GEQUAL);break;case Wc:s.depthFunc(s.GREATER);break;case Xc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}gt=Z}},setLocked:function(Z){I=Z},setClear:function(Z){Q!==Z&&(mt&&(Z=1-Z),s.clearDepth(Z),Q=Z)},reset:function(){I=!1,it=null,gt=null,Q=null,mt=!1}}}function i(){let I=!1,mt=null,it=null,gt=null,Q=null,Z=null,ot=null,Gt=null,ye=null;return{setTest:function(le){I||(le?J(s.STENCIL_TEST):_t(s.STENCIL_TEST))},setMask:function(le){mt!==le&&!I&&(s.stencilMask(le),mt=le)},setFunc:function(le,Si,Gi){(it!==le||gt!==Si||Q!==Gi)&&(s.stencilFunc(le,Si,Gi),it=le,gt=Si,Q=Gi)},setOp:function(le,Si,Gi){(Z!==le||ot!==Si||Gt!==Gi)&&(s.stencilOp(le,Si,Gi),Z=le,ot=Si,Gt=Gi)},setLocked:function(le){I=le},setClear:function(le){ye!==le&&(s.clearStencil(le),ye=le)},reset:function(){I=!1,mt=null,it=null,gt=null,Q=null,Z=null,ot=null,Gt=null,ye=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},d={},u=new WeakMap,f=[],p=null,x=!1,g=null,m=null,v=null,y=null,_=null,w=null,A=null,T=new nt(0,0,0),C=0,M=!1,S=null,P=null,D=null,U=null,B=null;const W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,G=0;const j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(j)[1]),z=G>=1):j.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),z=G>=2);let rt=null,at={};const dt=s.getParameter(s.SCISSOR_BOX),Bt=s.getParameter(s.VIEWPORT),Ht=new Te().fromArray(dt),ue=new Te().fromArray(Bt);function pe(I,mt,it,gt){const Q=new Uint8Array(4),Z=s.createTexture();s.bindTexture(I,Z),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let ot=0;ot<it;ot++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(mt,0,s.RGBA,1,1,gt,0,s.RGBA,s.UNSIGNED_BYTE,Q):s.texImage2D(mt+ot,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Q);return Z}const q={};q[s.TEXTURE_2D]=pe(s.TEXTURE_2D,s.TEXTURE_2D,1),q[s.TEXTURE_CUBE_MAP]=pe(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[s.TEXTURE_2D_ARRAY]=pe(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),q[s.TEXTURE_3D]=pe(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),J(s.DEPTH_TEST),a.setFunc(Jr),Vt(!1),Se(Hd),J(s.CULL_FACE),qt(is);function J(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function _t(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function zt(I,mt){return d[I]!==mt?(s.bindFramebuffer(I,mt),d[I]=mt,I===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=mt),I===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=mt),!0):!1}function Mt(I,mt){let it=f,gt=!1;if(I){it=u.get(mt),it===void 0&&(it=[],u.set(mt,it));const Q=I.textures;if(it.length!==Q.length||it[0]!==s.COLOR_ATTACHMENT0){for(let Z=0,ot=Q.length;Z<ot;Z++)it[Z]=s.COLOR_ATTACHMENT0+Z;it.length=Q.length,gt=!0}}else it[0]!==s.BACK&&(it[0]=s.BACK,gt=!0);gt&&s.drawBuffers(it)}function vt(I){return p!==I?(s.useProgram(I),p=I,!0):!1}const Ut={[Ks]:s.FUNC_ADD,[w0]:s.FUNC_SUBTRACT,[E0]:s.FUNC_REVERSE_SUBTRACT};Ut[T0]=s.MIN,Ut[A0]=s.MAX;const Ft={[R0]:s.ZERO,[C0]:s.ONE,[P0]:s.SRC_COLOR,[Fc]:s.SRC_ALPHA,[U0]:s.SRC_ALPHA_SATURATE,[D0]:s.DST_COLOR,[L0]:s.DST_ALPHA,[k0]:s.ONE_MINUS_SRC_COLOR,[Oc]:s.ONE_MINUS_SRC_ALPHA,[N0]:s.ONE_MINUS_DST_COLOR,[I0]:s.ONE_MINUS_DST_ALPHA,[F0]:s.CONSTANT_COLOR,[O0]:s.ONE_MINUS_CONSTANT_COLOR,[B0]:s.CONSTANT_ALPHA,[z0]:s.ONE_MINUS_CONSTANT_ALPHA};function qt(I,mt,it,gt,Q,Z,ot,Gt,ye,le){if(I===is){x===!0&&(_t(s.BLEND),x=!1);return}if(x===!1&&(J(s.BLEND),x=!0),I!==S0){if(I!==g||le!==M){if((m!==Ks||_!==Ks)&&(s.blendEquation(s.FUNC_ADD),m=Ks,_=Ks),le)switch(I){case Xr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Kr:s.blendFunc(s.ONE,s.ONE);break;case Wd:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Xd:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:ie("WebGLState: Invalid blending: ",I);break}else switch(I){case Xr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Kr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Wd:ie("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xd:ie("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ie("WebGLState: Invalid blending: ",I);break}v=null,y=null,w=null,A=null,T.set(0,0,0),C=0,g=I,M=le}return}Q=Q||mt,Z=Z||it,ot=ot||gt,(mt!==m||Q!==_)&&(s.blendEquationSeparate(Ut[mt],Ut[Q]),m=mt,_=Q),(it!==v||gt!==y||Z!==w||ot!==A)&&(s.blendFuncSeparate(Ft[it],Ft[gt],Ft[Z],Ft[ot]),v=it,y=gt,w=Z,A=ot),(Gt.equals(T)===!1||ye!==C)&&(s.blendColor(Gt.r,Gt.g,Gt.b,ye),T.copy(Gt),C=ye),g=I,M=!1}function jt(I,mt){I.side===Xe?_t(s.CULL_FACE):J(s.CULL_FACE);let it=I.side===Mn;mt&&(it=!it),Vt(it),I.blending===Xr&&I.transparent===!1?qt(is):qt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const gt=I.stencilWrite;o.setTest(gt),gt&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),ke(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?J(s.SAMPLE_ALPHA_TO_COVERAGE):_t(s.SAMPLE_ALPHA_TO_COVERAGE)}function Vt(I){S!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),S=I)}function Se(I){I!==_0?(J(s.CULL_FACE),I!==P&&(I===Hd?s.cullFace(s.BACK):I===M0?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):_t(s.CULL_FACE),P=I}function L(I){I!==D&&(z&&s.lineWidth(I),D=I)}function ke(I,mt,it){I?(J(s.POLYGON_OFFSET_FILL),(U!==mt||B!==it)&&(s.polygonOffset(mt,it),U=mt,B=it)):_t(s.POLYGON_OFFSET_FILL)}function re(I){I?J(s.SCISSOR_TEST):_t(s.SCISSOR_TEST)}function ve(I){I===void 0&&(I=s.TEXTURE0+W-1),rt!==I&&(s.activeTexture(I),rt=I)}function Tt(I,mt,it){it===void 0&&(rt===null?it=s.TEXTURE0+W-1:it=rt);let gt=at[it];gt===void 0&&(gt={type:void 0,texture:void 0},at[it]=gt),(gt.type!==I||gt.texture!==mt)&&(rt!==it&&(s.activeTexture(it),rt=it),s.bindTexture(I,mt||q[I]),gt.type=I,gt.texture=mt)}function R(){const I=at[rt];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function b(){try{s.compressedTexImage2D(...arguments)}catch(I){ie("WebGLState:",I)}}function N(){try{s.compressedTexImage3D(...arguments)}catch(I){ie("WebGLState:",I)}}function Y(){try{s.texSubImage2D(...arguments)}catch(I){ie("WebGLState:",I)}}function $(){try{s.texSubImage3D(...arguments)}catch(I){ie("WebGLState:",I)}}function X(){try{s.compressedTexSubImage2D(...arguments)}catch(I){ie("WebGLState:",I)}}function Rt(){try{s.compressedTexSubImage3D(...arguments)}catch(I){ie("WebGLState:",I)}}function lt(){try{s.texStorage2D(...arguments)}catch(I){ie("WebGLState:",I)}}function Et(){try{s.texStorage3D(...arguments)}catch(I){ie("WebGLState:",I)}}function Ot(){try{s.texImage2D(...arguments)}catch(I){ie("WebGLState:",I)}}function tt(){try{s.texImage3D(...arguments)}catch(I){ie("WebGLState:",I)}}function ht(I){Ht.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),Ht.copy(I))}function St(I){ue.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),ue.copy(I))}function At(I,mt){let it=c.get(mt);it===void 0&&(it=new WeakMap,c.set(mt,it));let gt=it.get(I);gt===void 0&&(gt=s.getUniformBlockIndex(mt,I.name),it.set(I,gt))}function ct(I,mt){const gt=c.get(mt).get(I);l.get(mt)!==gt&&(s.uniformBlockBinding(mt,gt,I.__bindingPointIndex),l.set(mt,gt))}function $t(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},rt=null,at={},d={},u=new WeakMap,f=[],p=null,x=!1,g=null,m=null,v=null,y=null,_=null,w=null,A=null,T=new nt(0,0,0),C=0,M=!1,S=null,P=null,D=null,U=null,B=null,Ht.set(0,0,s.canvas.width,s.canvas.height),ue.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:J,disable:_t,bindFramebuffer:zt,drawBuffers:Mt,useProgram:vt,setBlending:qt,setMaterial:jt,setFlipSided:Vt,setCullFace:Se,setLineWidth:L,setPolygonOffset:ke,setScissorTest:re,activeTexture:ve,bindTexture:Tt,unbindTexture:R,compressedTexImage2D:b,compressedTexImage3D:N,texImage2D:Ot,texImage3D:tt,updateUBOMapping:At,uniformBlockBinding:ct,texStorage2D:lt,texStorage3D:Et,texSubImage2D:Y,texSubImage3D:$,compressedTexSubImage2D:X,compressedTexSubImage3D:Rt,scissor:ht,viewport:St,reset:$t}}function __(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new xt,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,b){return f?new OffscreenCanvas(R,b):ul("canvas")}function x(R,b,N){let Y=1;const $=Tt(R);if(($.width>N||$.height>N)&&(Y=N/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const X=Math.floor(Y*$.width),Rt=Math.floor(Y*$.height);d===void 0&&(d=p(X,Rt));const lt=b?p(X,Rt):d;return lt.width=X,lt.height=Rt,lt.getContext("2d").drawImage(R,0,0,X,Rt),Dt("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+X+"x"+Rt+")."),lt}else return"data"in R&&Dt("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),R;return R}function g(R){return R.generateMipmaps}function m(R){s.generateMipmap(R)}function v(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(R,b,N,Y,$=!1){if(R!==null){if(s[R]!==void 0)return s[R];Dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let X=b;if(b===s.RED&&(N===s.FLOAT&&(X=s.R32F),N===s.HALF_FLOAT&&(X=s.R16F),N===s.UNSIGNED_BYTE&&(X=s.R8)),b===s.RED_INTEGER&&(N===s.UNSIGNED_BYTE&&(X=s.R8UI),N===s.UNSIGNED_SHORT&&(X=s.R16UI),N===s.UNSIGNED_INT&&(X=s.R32UI),N===s.BYTE&&(X=s.R8I),N===s.SHORT&&(X=s.R16I),N===s.INT&&(X=s.R32I)),b===s.RG&&(N===s.FLOAT&&(X=s.RG32F),N===s.HALF_FLOAT&&(X=s.RG16F),N===s.UNSIGNED_BYTE&&(X=s.RG8)),b===s.RG_INTEGER&&(N===s.UNSIGNED_BYTE&&(X=s.RG8UI),N===s.UNSIGNED_SHORT&&(X=s.RG16UI),N===s.UNSIGNED_INT&&(X=s.RG32UI),N===s.BYTE&&(X=s.RG8I),N===s.SHORT&&(X=s.RG16I),N===s.INT&&(X=s.RG32I)),b===s.RGB_INTEGER&&(N===s.UNSIGNED_BYTE&&(X=s.RGB8UI),N===s.UNSIGNED_SHORT&&(X=s.RGB16UI),N===s.UNSIGNED_INT&&(X=s.RGB32UI),N===s.BYTE&&(X=s.RGB8I),N===s.SHORT&&(X=s.RGB16I),N===s.INT&&(X=s.RGB32I)),b===s.RGBA_INTEGER&&(N===s.UNSIGNED_BYTE&&(X=s.RGBA8UI),N===s.UNSIGNED_SHORT&&(X=s.RGBA16UI),N===s.UNSIGNED_INT&&(X=s.RGBA32UI),N===s.BYTE&&(X=s.RGBA8I),N===s.SHORT&&(X=s.RGBA16I),N===s.INT&&(X=s.RGBA32I)),b===s.RGB&&(N===s.UNSIGNED_INT_5_9_9_9_REV&&(X=s.RGB9_E5),N===s.UNSIGNED_INT_10F_11F_11F_REV&&(X=s.R11F_G11F_B10F)),b===s.RGBA){const Rt=$?hl:se.getTransfer(Y);N===s.FLOAT&&(X=s.RGBA32F),N===s.HALF_FLOAT&&(X=s.RGBA16F),N===s.UNSIGNED_BYTE&&(X=Rt===he?s.SRGB8_ALPHA8:s.RGBA8),N===s.UNSIGNED_SHORT_4_4_4_4&&(X=s.RGBA4),N===s.UNSIGNED_SHORT_5_5_5_1&&(X=s.RGB5_A1)}return(X===s.R16F||X===s.R32F||X===s.RG16F||X===s.RG32F||X===s.RGBA16F||X===s.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function _(R,b){let N;return R?b===null||b===Fi||b===Ga?N=s.DEPTH24_STENCIL8:b===$n?N=s.DEPTH32F_STENCIL8:b===Va&&(N=s.DEPTH24_STENCIL8,Dt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Fi||b===Ga?N=s.DEPTH_COMPONENT24:b===$n?N=s.DEPTH_COMPONENT32F:b===Va&&(N=s.DEPTH_COMPONENT16),N}function w(R,b){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==qe&&R.minFilter!==Ye?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function A(R){const b=R.target;b.removeEventListener("dispose",A),C(b),b.isVideoTexture&&h.delete(b)}function T(R){const b=R.target;b.removeEventListener("dispose",T),S(b)}function C(R){const b=n.get(R);if(b.__webglInit===void 0)return;const N=R.source,Y=u.get(N);if(Y){const $=Y[b.__cacheKey];$.usedTimes--,$.usedTimes===0&&M(R),Object.keys(Y).length===0&&u.delete(N)}n.remove(R)}function M(R){const b=n.get(R);s.deleteTexture(b.__webglTexture);const N=R.source,Y=u.get(N);delete Y[b.__cacheKey],a.memory.textures--}function S(R){const b=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(b.__webglFramebuffer[Y]))for(let $=0;$<b.__webglFramebuffer[Y].length;$++)s.deleteFramebuffer(b.__webglFramebuffer[Y][$]);else s.deleteFramebuffer(b.__webglFramebuffer[Y]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[Y])}else{if(Array.isArray(b.__webglFramebuffer))for(let Y=0;Y<b.__webglFramebuffer.length;Y++)s.deleteFramebuffer(b.__webglFramebuffer[Y]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Y=0;Y<b.__webglColorRenderbuffer.length;Y++)b.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[Y]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const N=R.textures;for(let Y=0,$=N.length;Y<$;Y++){const X=n.get(N[Y]);X.__webglTexture&&(s.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(N[Y])}n.remove(R)}let P=0;function D(){P=0}function U(){const R=P;return R>=i.maxTextures&&Dt("WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+i.maxTextures),P+=1,R}function B(R){const b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function W(R,b){const N=n.get(R);if(R.isVideoTexture&&re(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&N.__version!==R.version){const Y=R.image;if(Y===null)Dt("WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)Dt("WebGLRenderer: Texture marked for update but image is incomplete");else{q(N,R,b);return}}else R.isExternalTexture&&(N.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,N.__webglTexture,s.TEXTURE0+b)}function z(R,b){const N=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&N.__version!==R.version){q(N,R,b);return}else R.isExternalTexture&&(N.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,N.__webglTexture,s.TEXTURE0+b)}function G(R,b){const N=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&N.__version!==R.version){q(N,R,b);return}e.bindTexture(s.TEXTURE_3D,N.__webglTexture,s.TEXTURE0+b)}function j(R,b){const N=n.get(R);if(R.isCubeDepthTexture!==!0&&R.version>0&&N.__version!==R.version){J(N,R,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,N.__webglTexture,s.TEXTURE0+b)}const rt={[cl]:s.REPEAT,[es]:s.CLAMP_TO_EDGE,[jc]:s.MIRRORED_REPEAT},at={[qe]:s.NEAREST,[W0]:s.NEAREST_MIPMAP_NEAREST,[ao]:s.NEAREST_MIPMAP_LINEAR,[Ye]:s.LINEAR,[Bl]:s.LINEAR_MIPMAP_NEAREST,[ws]:s.LINEAR_MIPMAP_LINEAR},dt={[Y0]:s.NEVER,[J0]:s.ALWAYS,[j0]:s.LESS,[hd]:s.LEQUAL,[Z0]:s.EQUAL,[dd]:s.GEQUAL,[$0]:s.GREATER,[K0]:s.NOTEQUAL};function Bt(R,b){if(b.type===$n&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Ye||b.magFilter===Bl||b.magFilter===ao||b.magFilter===ws||b.minFilter===Ye||b.minFilter===Bl||b.minFilter===ao||b.minFilter===ws)&&Dt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,rt[b.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,rt[b.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,rt[b.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,at[b.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,at[b.minFilter]),b.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,dt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===qe||b.minFilter!==ao&&b.minFilter!==ws||b.type===$n&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const N=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,N.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Ht(R,b){let N=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",A));const Y=b.source;let $=u.get(Y);$===void 0&&($={},u.set(Y,$));const X=B(b);if(X!==R.__cacheKey){$[X]===void 0&&($[X]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,N=!0),$[X].usedTimes++;const Rt=$[R.__cacheKey];Rt!==void 0&&($[R.__cacheKey].usedTimes--,Rt.usedTimes===0&&M(b)),R.__cacheKey=X,R.__webglTexture=$[X].texture}return N}function ue(R,b,N){return Math.floor(Math.floor(R/N)/b)}function pe(R,b,N,Y){const X=R.updateRanges;if(X.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,b.width,b.height,N,Y,b.data);else{X.sort((tt,ht)=>tt.start-ht.start);let Rt=0;for(let tt=1;tt<X.length;tt++){const ht=X[Rt],St=X[tt],At=ht.start+ht.count,ct=ue(St.start,b.width,4),$t=ue(ht.start,b.width,4);St.start<=At+1&&ct===$t&&ue(St.start+St.count-1,b.width,4)===ct?ht.count=Math.max(ht.count,St.start+St.count-ht.start):(++Rt,X[Rt]=St)}X.length=Rt+1;const lt=s.getParameter(s.UNPACK_ROW_LENGTH),Et=s.getParameter(s.UNPACK_SKIP_PIXELS),Ot=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,b.width);for(let tt=0,ht=X.length;tt<ht;tt++){const St=X[tt],At=Math.floor(St.start/4),ct=Math.ceil(St.count/4),$t=At%b.width,I=Math.floor(At/b.width),mt=ct,it=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,$t),s.pixelStorei(s.UNPACK_SKIP_ROWS,I),e.texSubImage2D(s.TEXTURE_2D,0,$t,I,mt,it,N,Y,b.data)}R.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,lt),s.pixelStorei(s.UNPACK_SKIP_PIXELS,Et),s.pixelStorei(s.UNPACK_SKIP_ROWS,Ot)}}function q(R,b,N){let Y=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Y=s.TEXTURE_3D);const $=Ht(R,b),X=b.source;e.bindTexture(Y,R.__webglTexture,s.TEXTURE0+N);const Rt=n.get(X);if(X.version!==Rt.__version||$===!0){e.activeTexture(s.TEXTURE0+N);const lt=se.getPrimaries(se.workingColorSpace),Et=b.colorSpace===bs?null:se.getPrimaries(b.colorSpace),Ot=b.colorSpace===bs||lt===Et?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot);let tt=x(b.image,!1,i.maxTextureSize);tt=ve(b,tt);const ht=r.convert(b.format,b.colorSpace),St=r.convert(b.type);let At=y(b.internalFormat,ht,St,b.colorSpace,b.isVideoTexture);Bt(Y,b);let ct;const $t=b.mipmaps,I=b.isVideoTexture!==!0,mt=Rt.__version===void 0||$===!0,it=X.dataReady,gt=w(b,tt);if(b.isDepthTexture)At=_(b.format===er,b.type),mt&&(I?e.texStorage2D(s.TEXTURE_2D,1,At,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,At,tt.width,tt.height,0,ht,St,null));else if(b.isDataTexture)if($t.length>0){I&&mt&&e.texStorage2D(s.TEXTURE_2D,gt,At,$t[0].width,$t[0].height);for(let Q=0,Z=$t.length;Q<Z;Q++)ct=$t[Q],I?it&&e.texSubImage2D(s.TEXTURE_2D,Q,0,0,ct.width,ct.height,ht,St,ct.data):e.texImage2D(s.TEXTURE_2D,Q,At,ct.width,ct.height,0,ht,St,ct.data);b.generateMipmaps=!1}else I?(mt&&e.texStorage2D(s.TEXTURE_2D,gt,At,tt.width,tt.height),it&&pe(b,tt,ht,St)):e.texImage2D(s.TEXTURE_2D,0,At,tt.width,tt.height,0,ht,St,tt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){I&&mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,At,$t[0].width,$t[0].height,tt.depth);for(let Q=0,Z=$t.length;Q<Z;Q++)if(ct=$t[Q],b.format!==Kn)if(ht!==null)if(I){if(it)if(b.layerUpdates.size>0){const ot=Vu(ct.width,ct.height,b.format,b.type);for(const Gt of b.layerUpdates){const ye=ct.data.subarray(Gt*ot/ct.data.BYTES_PER_ELEMENT,(Gt+1)*ot/ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Q,0,0,Gt,ct.width,ct.height,1,ht,ye)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Q,0,0,0,ct.width,ct.height,tt.depth,ht,ct.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Q,At,ct.width,ct.height,tt.depth,0,ct.data,0,0);else Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else I?it&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Q,0,0,0,ct.width,ct.height,tt.depth,ht,St,ct.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Q,At,ct.width,ct.height,tt.depth,0,ht,St,ct.data)}else{I&&mt&&e.texStorage2D(s.TEXTURE_2D,gt,At,$t[0].width,$t[0].height);for(let Q=0,Z=$t.length;Q<Z;Q++)ct=$t[Q],b.format!==Kn?ht!==null?I?it&&e.compressedTexSubImage2D(s.TEXTURE_2D,Q,0,0,ct.width,ct.height,ht,ct.data):e.compressedTexImage2D(s.TEXTURE_2D,Q,At,ct.width,ct.height,0,ct.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):I?it&&e.texSubImage2D(s.TEXTURE_2D,Q,0,0,ct.width,ct.height,ht,St,ct.data):e.texImage2D(s.TEXTURE_2D,Q,At,ct.width,ct.height,0,ht,St,ct.data)}else if(b.isDataArrayTexture)if(I){if(mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,At,tt.width,tt.height,tt.depth),it)if(b.layerUpdates.size>0){const Q=Vu(tt.width,tt.height,b.format,b.type);for(const Z of b.layerUpdates){const ot=tt.data.subarray(Z*Q/tt.data.BYTES_PER_ELEMENT,(Z+1)*Q/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Z,tt.width,tt.height,1,ht,St,ot)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,ht,St,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,At,tt.width,tt.height,tt.depth,0,ht,St,tt.data);else if(b.isData3DTexture)I?(mt&&e.texStorage3D(s.TEXTURE_3D,gt,At,tt.width,tt.height,tt.depth),it&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,ht,St,tt.data)):e.texImage3D(s.TEXTURE_3D,0,At,tt.width,tt.height,tt.depth,0,ht,St,tt.data);else if(b.isFramebufferTexture){if(mt)if(I)e.texStorage2D(s.TEXTURE_2D,gt,At,tt.width,tt.height);else{let Q=tt.width,Z=tt.height;for(let ot=0;ot<gt;ot++)e.texImage2D(s.TEXTURE_2D,ot,At,Q,Z,0,ht,St,null),Q>>=1,Z>>=1}}else if($t.length>0){if(I&&mt){const Q=Tt($t[0]);e.texStorage2D(s.TEXTURE_2D,gt,At,Q.width,Q.height)}for(let Q=0,Z=$t.length;Q<Z;Q++)ct=$t[Q],I?it&&e.texSubImage2D(s.TEXTURE_2D,Q,0,0,ht,St,ct):e.texImage2D(s.TEXTURE_2D,Q,At,ht,St,ct);b.generateMipmaps=!1}else if(I){if(mt){const Q=Tt(tt);e.texStorage2D(s.TEXTURE_2D,gt,At,Q.width,Q.height)}it&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ht,St,tt)}else e.texImage2D(s.TEXTURE_2D,0,At,ht,St,tt);g(b)&&m(Y),Rt.__version=X.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function J(R,b,N){if(b.image.length!==6)return;const Y=Ht(R,b),$=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+N);const X=n.get($);if($.version!==X.__version||Y===!0){e.activeTexture(s.TEXTURE0+N);const Rt=se.getPrimaries(se.workingColorSpace),lt=b.colorSpace===bs?null:se.getPrimaries(b.colorSpace),Et=b.colorSpace===bs||Rt===lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et);const Ot=b.isCompressedTexture||b.image[0].isCompressedTexture,tt=b.image[0]&&b.image[0].isDataTexture,ht=[];for(let Z=0;Z<6;Z++)!Ot&&!tt?ht[Z]=x(b.image[Z],!0,i.maxCubemapSize):ht[Z]=tt?b.image[Z].image:b.image[Z],ht[Z]=ve(b,ht[Z]);const St=ht[0],At=r.convert(b.format,b.colorSpace),ct=r.convert(b.type),$t=y(b.internalFormat,At,ct,b.colorSpace),I=b.isVideoTexture!==!0,mt=X.__version===void 0||Y===!0,it=$.dataReady;let gt=w(b,St);Bt(s.TEXTURE_CUBE_MAP,b);let Q;if(Ot){I&&mt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,$t,St.width,St.height);for(let Z=0;Z<6;Z++){Q=ht[Z].mipmaps;for(let ot=0;ot<Q.length;ot++){const Gt=Q[ot];b.format!==Kn?At!==null?I?it&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot,0,0,Gt.width,Gt.height,At,Gt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot,$t,Gt.width,Gt.height,0,Gt.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot,0,0,Gt.width,Gt.height,At,ct,Gt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot,$t,Gt.width,Gt.height,0,At,ct,Gt.data)}}}else{if(Q=b.mipmaps,I&&mt){Q.length>0&&gt++;const Z=Tt(ht[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,$t,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(tt){I?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,ht[Z].width,ht[Z].height,At,ct,ht[Z].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,$t,ht[Z].width,ht[Z].height,0,At,ct,ht[Z].data);for(let ot=0;ot<Q.length;ot++){const ye=Q[ot].image[Z].image;I?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot+1,0,0,ye.width,ye.height,At,ct,ye.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot+1,$t,ye.width,ye.height,0,At,ct,ye.data)}}else{I?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,At,ct,ht[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,$t,At,ct,ht[Z]);for(let ot=0;ot<Q.length;ot++){const Gt=Q[ot];I?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot+1,0,0,At,ct,Gt.image[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ot+1,$t,At,ct,Gt.image[Z])}}}g(b)&&m(s.TEXTURE_CUBE_MAP),X.__version=$.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function _t(R,b,N,Y,$,X){const Rt=r.convert(N.format,N.colorSpace),lt=r.convert(N.type),Et=y(N.internalFormat,Rt,lt,N.colorSpace),Ot=n.get(b),tt=n.get(N);if(tt.__renderTarget=b,!Ot.__hasExternalTextures){const ht=Math.max(1,b.width>>X),St=Math.max(1,b.height>>X);$===s.TEXTURE_3D||$===s.TEXTURE_2D_ARRAY?e.texImage3D($,X,Et,ht,St,b.depth,0,Rt,lt,null):e.texImage2D($,X,Et,ht,St,0,Rt,lt,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),ke(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,$,tt.__webglTexture,0,L(b)):($===s.TEXTURE_2D||$>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,$,tt.__webglTexture,X),e.bindFramebuffer(s.FRAMEBUFFER,null)}function zt(R,b,N){if(s.bindRenderbuffer(s.RENDERBUFFER,R),b.depthBuffer){const Y=b.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,X=_(b.stencilBuffer,$),Rt=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ke(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,L(b),X,b.width,b.height):N?s.renderbufferStorageMultisample(s.RENDERBUFFER,L(b),X,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,X,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Rt,s.RENDERBUFFER,R)}else{const Y=b.textures;for(let $=0;$<Y.length;$++){const X=Y[$],Rt=r.convert(X.format,X.colorSpace),lt=r.convert(X.type),Et=y(X.internalFormat,Rt,lt,X.colorSpace);ke(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,L(b),Et,b.width,b.height):N?s.renderbufferStorageMultisample(s.RENDERBUFFER,L(b),Et,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,Et,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Mt(R,b,N){const Y=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const $=n.get(b.depthTexture);if($.__renderTarget=b,(!$.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),Y){if($.__webglInit===void 0&&($.__webglInit=!0,b.depthTexture.addEventListener("dispose",A)),$.__webglTexture===void 0){$.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),Bt(s.TEXTURE_CUBE_MAP,b.depthTexture);const Ot=r.convert(b.depthTexture.format),tt=r.convert(b.depthTexture.type);let ht;b.depthTexture.format===ls?ht=s.DEPTH_COMPONENT24:b.depthTexture.format===er&&(ht=s.DEPTH24_STENCIL8);for(let St=0;St<6;St++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,ht,b.width,b.height,0,Ot,tt,null)}}else W(b.depthTexture,0);const X=$.__webglTexture,Rt=L(b),lt=Y?s.TEXTURE_CUBE_MAP_POSITIVE_X+N:s.TEXTURE_2D,Et=b.depthTexture.format===er?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(b.depthTexture.format===ls)ke(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Et,lt,X,0,Rt):s.framebufferTexture2D(s.FRAMEBUFFER,Et,lt,X,0);else if(b.depthTexture.format===er)ke(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Et,lt,X,0,Rt):s.framebufferTexture2D(s.FRAMEBUFFER,Et,lt,X,0);else throw new Error("Unknown depthTexture format")}function vt(R){const b=n.get(R),N=R.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==R.depthTexture){const Y=R.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Y){const $=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),b.__depthDisposeCallback=$}b.__boundDepthTexture=Y}if(R.depthTexture&&!b.__autoAllocateDepthBuffer)if(N)for(let Y=0;Y<6;Y++)Mt(b.__webglFramebuffer[Y],R,Y);else{const Y=R.texture.mipmaps;Y&&Y.length>0?Mt(b.__webglFramebuffer[0],R,0):Mt(b.__webglFramebuffer,R,0)}else if(N){b.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[Y]),b.__webglDepthbuffer[Y]===void 0)b.__webglDepthbuffer[Y]=s.createRenderbuffer(),zt(b.__webglDepthbuffer[Y],R,!1);else{const $=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,X=b.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,X),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,X)}}else{const Y=R.texture.mipmaps;if(Y&&Y.length>0?e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),zt(b.__webglDepthbuffer,R,!1);else{const $=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,X=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,X),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,X)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ut(R,b,N){const Y=n.get(R);b!==void 0&&_t(Y.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),N!==void 0&&vt(R)}function Ft(R){const b=R.texture,N=n.get(R),Y=n.get(b);R.addEventListener("dispose",T);const $=R.textures,X=R.isWebGLCubeRenderTarget===!0,Rt=$.length>1;if(Rt||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=b.version,a.memory.textures++),X){N.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0){N.__webglFramebuffer[lt]=[];for(let Et=0;Et<b.mipmaps.length;Et++)N.__webglFramebuffer[lt][Et]=s.createFramebuffer()}else N.__webglFramebuffer[lt]=s.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){N.__webglFramebuffer=[];for(let lt=0;lt<b.mipmaps.length;lt++)N.__webglFramebuffer[lt]=s.createFramebuffer()}else N.__webglFramebuffer=s.createFramebuffer();if(Rt)for(let lt=0,Et=$.length;lt<Et;lt++){const Ot=n.get($[lt]);Ot.__webglTexture===void 0&&(Ot.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&ke(R)===!1){N.__webglMultisampledFramebuffer=s.createFramebuffer(),N.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,N.__webglMultisampledFramebuffer);for(let lt=0;lt<$.length;lt++){const Et=$[lt];N.__webglColorRenderbuffer[lt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,N.__webglColorRenderbuffer[lt]);const Ot=r.convert(Et.format,Et.colorSpace),tt=r.convert(Et.type),ht=y(Et.internalFormat,Ot,tt,Et.colorSpace,R.isXRRenderTarget===!0),St=L(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,St,ht,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,N.__webglColorRenderbuffer[lt])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(N.__webglDepthRenderbuffer=s.createRenderbuffer(),zt(N.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(X){e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),Bt(s.TEXTURE_CUBE_MAP,b);for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0)for(let Et=0;Et<b.mipmaps.length;Et++)_t(N.__webglFramebuffer[lt][Et],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Et);else _t(N.__webglFramebuffer[lt],R,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);g(b)&&m(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Rt){for(let lt=0,Et=$.length;lt<Et;lt++){const Ot=$[lt],tt=n.get(Ot);let ht=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ht=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ht,tt.__webglTexture),Bt(ht,Ot),_t(N.__webglFramebuffer,R,Ot,s.COLOR_ATTACHMENT0+lt,ht,0),g(Ot)&&m(ht)}e.unbindTexture()}else{let lt=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(lt=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(lt,Y.__webglTexture),Bt(lt,b),b.mipmaps&&b.mipmaps.length>0)for(let Et=0;Et<b.mipmaps.length;Et++)_t(N.__webglFramebuffer[Et],R,b,s.COLOR_ATTACHMENT0,lt,Et);else _t(N.__webglFramebuffer,R,b,s.COLOR_ATTACHMENT0,lt,0);g(b)&&m(lt),e.unbindTexture()}R.depthBuffer&&vt(R)}function qt(R){const b=R.textures;for(let N=0,Y=b.length;N<Y;N++){const $=b[N];if(g($)){const X=v(R),Rt=n.get($).__webglTexture;e.bindTexture(X,Rt),m(X),e.unbindTexture()}}}const jt=[],Vt=[];function Se(R){if(R.samples>0){if(ke(R)===!1){const b=R.textures,N=R.width,Y=R.height;let $=s.COLOR_BUFFER_BIT;const X=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Rt=n.get(R),lt=b.length>1;if(lt)for(let Ot=0;Ot<b.length;Ot++)e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ot,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ot,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Rt.__webglMultisampledFramebuffer);const Et=R.texture.mipmaps;Et&&Et.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer);for(let Ot=0;Ot<b.length;Ot++){if(R.resolveDepthBuffer&&(R.depthBuffer&&($|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&($|=s.STENCIL_BUFFER_BIT)),lt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Rt.__webglColorRenderbuffer[Ot]);const tt=n.get(b[Ot]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,tt,0)}s.blitFramebuffer(0,0,N,Y,0,0,N,Y,$,s.NEAREST),l===!0&&(jt.length=0,Vt.length=0,jt.push(s.COLOR_ATTACHMENT0+Ot),R.depthBuffer&&R.resolveDepthBuffer===!1&&(jt.push(X),Vt.push(X),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,Vt)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,jt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),lt)for(let Ot=0;Ot<b.length;Ot++){e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ot,s.RENDERBUFFER,Rt.__webglColorRenderbuffer[Ot]);const tt=n.get(b[Ot]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ot,s.TEXTURE_2D,tt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){const b=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function L(R){return Math.min(i.maxSamples,R.samples)}function ke(R){const b=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function re(R){const b=a.render.frame;h.get(R)!==b&&(h.set(R,b),R.update())}function ve(R,b){const N=R.colorSpace,Y=R.format,$=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||N!==ea&&N!==bs&&(se.getTransfer(N)===he?(Y!==Kn||$!==kn)&&Dt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ie("WebGLTextures: Unsupported texture color space:",N)),b}function Tt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=D,this.setTexture2D=W,this.setTexture2DArray=z,this.setTexture3D=G,this.setTextureCube=j,this.rebindTextures=Ut,this.setupRenderTarget=Ft,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=vt,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=ke,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function M_(s,t){function e(n,i=bs){let r;const a=se.getTransfer(i);if(n===kn)return s.UNSIGNED_BYTE;if(n===id)return s.UNSIGNED_SHORT_4_4_4_4;if(n===sd)return s.UNSIGNED_SHORT_5_5_5_1;if(n===ip)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===sp)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===ep)return s.BYTE;if(n===np)return s.SHORT;if(n===Va)return s.UNSIGNED_SHORT;if(n===nd)return s.INT;if(n===Fi)return s.UNSIGNED_INT;if(n===$n)return s.FLOAT;if(n===os)return s.HALF_FLOAT;if(n===rp)return s.ALPHA;if(n===ap)return s.RGB;if(n===Kn)return s.RGBA;if(n===ls)return s.DEPTH_COMPONENT;if(n===er)return s.DEPTH_STENCIL;if(n===rd)return s.RED;if(n===ad)return s.RED_INTEGER;if(n===ta)return s.RG;if(n===od)return s.RG_INTEGER;if(n===ld)return s.RGBA_INTEGER;if(n===Yo||n===jo||n===Zo||n===$o)if(a===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Yo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Zo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===$o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Yo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===jo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Zo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===$o)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Zc||n===$c||n===Kc||n===Jc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Zc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$c)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Kc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Jc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Qc||n===th||n===eh||n===nh||n===ih||n===sh||n===rh)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Qc||n===th)return a===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===eh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===nh)return r.COMPRESSED_R11_EAC;if(n===ih)return r.COMPRESSED_SIGNED_R11_EAC;if(n===sh)return r.COMPRESSED_RG11_EAC;if(n===rh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ah||n===oh||n===lh||n===ch||n===hh||n===dh||n===uh||n===fh||n===ph||n===mh||n===gh||n===xh||n===vh||n===yh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ah)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===lh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ch)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===hh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===dh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===uh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ph)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===mh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===gh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===xh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===vh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===yh)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===_h||n===Mh||n===bh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===_h)return a===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===bh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Sh||n===wh||n===Eh||n===Th)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Sh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===wh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Eh)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Th)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ga?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const b_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,S_=`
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

}`;class w_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new xp(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Fn({vertexShader:b_,fragmentShader:S_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ne(new Ns(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class E_ extends ra{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",g=new w_,m={},v=e.getContextAttributes();let y=null,_=null;const w=[],A=[],T=new xt;let C=null;const M=new Pn;M.viewport=new Te;const S=new Pn;S.viewport=new Te;const P=[M,S],D=new Dg;let U=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let J=w[q];return J===void 0&&(J=new ac,w[q]=J),J.getTargetRaySpace()},this.getControllerGrip=function(q){let J=w[q];return J===void 0&&(J=new ac,w[q]=J),J.getGripSpace()},this.getHand=function(q){let J=w[q];return J===void 0&&(J=new ac,w[q]=J),J.getHandSpace()};function W(q){const J=A.indexOf(q.inputSource);if(J===-1)return;const _t=w[J];_t!==void 0&&(_t.update(q.inputSource,q.frame,c||a),_t.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",G);for(let q=0;q<w.length;q++){const J=A[q];J!==null&&(A[q]=null,w[q].disconnect(J))}U=null,B=null,g.reset();for(const q in m)delete m[q];t.setRenderTarget(y),f=null,u=null,d=null,i=null,_=null,pe.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Dt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&Dt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(i,e)),d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(y=t.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",z),i.addEventListener("inputsourceschange",G),v.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(T),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,zt=null,Mt=null;v.depth&&(Mt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=v.stencil?er:ls,zt=v.stencil?Ga:Fi);const vt={colorFormat:e.RGBA8,depthFormat:Mt,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(vt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new Ui(u.textureWidth,u.textureHeight,{format:Kn,type:kn,depthTexture:new Xa(u.textureWidth,u.textureHeight,zt,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const _t={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,_t),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new Ui(f.framebufferWidth,f.framebufferHeight,{format:Kn,type:kn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),pe.setContext(i),pe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function G(q){for(let J=0;J<q.removed.length;J++){const _t=q.removed[J],zt=A.indexOf(_t);zt>=0&&(A[zt]=null,w[zt].disconnect(_t))}for(let J=0;J<q.added.length;J++){const _t=q.added[J];let zt=A.indexOf(_t);if(zt===-1){for(let vt=0;vt<w.length;vt++)if(vt>=A.length){A.push(_t),zt=vt;break}else if(A[vt]===null){A[vt]=_t,zt=vt;break}if(zt===-1)break}const Mt=w[zt];Mt&&Mt.connect(_t)}}const j=new k,rt=new k;function at(q,J,_t){j.setFromMatrixPosition(J.matrixWorld),rt.setFromMatrixPosition(_t.matrixWorld);const zt=j.distanceTo(rt),Mt=J.projectionMatrix.elements,vt=_t.projectionMatrix.elements,Ut=Mt[14]/(Mt[10]-1),Ft=Mt[14]/(Mt[10]+1),qt=(Mt[9]+1)/Mt[5],jt=(Mt[9]-1)/Mt[5],Vt=(Mt[8]-1)/Mt[0],Se=(vt[8]+1)/vt[0],L=Ut*Vt,ke=Ut*Se,re=zt/(-Vt+Se),ve=re*-Vt;if(J.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(ve),q.translateZ(re),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Mt[10]===-1)q.projectionMatrix.copy(J.projectionMatrix),q.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const Tt=Ut+re,R=Ft+re,b=L-ve,N=ke+(zt-ve),Y=qt*Ft/R*Tt,$=jt*Ft/R*Tt;q.projectionMatrix.makePerspective(b,N,Y,$,Tt,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function dt(q,J){J===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(J.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let J=q.near,_t=q.far;g.texture!==null&&(g.depthNear>0&&(J=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),D.near=S.near=M.near=J,D.far=S.far=M.far=_t,(U!==D.near||B!==D.far)&&(i.updateRenderState({depthNear:D.near,depthFar:D.far}),U=D.near,B=D.far),D.layers.mask=q.layers.mask|6,M.layers.mask=D.layers.mask&3,S.layers.mask=D.layers.mask&5;const zt=q.parent,Mt=D.cameras;dt(D,zt);for(let vt=0;vt<Mt.length;vt++)dt(Mt[vt],zt);Mt.length===2?at(D,M,S):D.projectionMatrix.copy(M.projectionMatrix),Bt(q,D,zt)};function Bt(q,J,_t){_t===null?q.matrix.copy(J.matrixWorld):(q.matrix.copy(_t.matrixWorld),q.matrix.invert(),q.matrix.multiply(J.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(J.projectionMatrix),q.projectionMatrixInverse.copy(J.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Wa*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(q){l=q,u!==null&&(u.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(q){return m[q]};let Ht=null;function ue(q,J){if(h=J.getViewerPose(c||a),p=J,h!==null){const _t=h.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let zt=!1;_t.length!==D.cameras.length&&(D.cameras.length=0,zt=!0);for(let Ft=0;Ft<_t.length;Ft++){const qt=_t[Ft];let jt=null;if(f!==null)jt=f.getViewport(qt);else{const Se=d.getViewSubImage(u,qt);jt=Se.viewport,Ft===0&&(t.setRenderTargetTextures(_,Se.colorTexture,Se.depthStencilTexture),t.setRenderTarget(_))}let Vt=P[Ft];Vt===void 0&&(Vt=new Pn,Vt.layers.enable(Ft),Vt.viewport=new Te,P[Ft]=Vt),Vt.matrix.fromArray(qt.transform.matrix),Vt.matrix.decompose(Vt.position,Vt.quaternion,Vt.scale),Vt.projectionMatrix.fromArray(qt.projectionMatrix),Vt.projectionMatrixInverse.copy(Vt.projectionMatrix).invert(),Vt.viewport.set(jt.x,jt.y,jt.width,jt.height),Ft===0&&(D.matrix.copy(Vt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),zt===!0&&D.cameras.push(Vt)}const Mt=i.enabledFeatures;if(Mt&&Mt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){d=n.getBinding();const Ft=d.getDepthInformation(_t[0]);Ft&&Ft.isValid&&Ft.texture&&g.init(Ft,i.renderState)}if(Mt&&Mt.includes("camera-access")&&x){t.state.unbindTexture(),d=n.getBinding();for(let Ft=0;Ft<_t.length;Ft++){const qt=_t[Ft].camera;if(qt){let jt=m[qt];jt||(jt=new xp,m[qt]=jt);const Vt=d.getCameraImage(qt);jt.sourceTexture=Vt}}}}for(let _t=0;_t<w.length;_t++){const zt=A[_t],Mt=w[_t];zt!==null&&Mt!==void 0&&Mt.update(zt,J,c||a)}Ht&&Ht(q,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),p=null}const pe=new Rp;pe.setAnimationLoop(ue),this.setAnimationLoop=function(q){Ht=q},this.dispose=function(){}}}const Ys=new Qn,T_=new It;function A_(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,dp(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,v,y,_){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,v,y):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Mn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Mn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const v=t.get(m),y=v.envMap,_=v.envMapRotation;y&&(g.envMap.value=y,Ys.copy(_),Ys.x*=-1,Ys.y*=-1,Ys.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Ys.y*=-1,Ys.z*=-1),g.envMapRotation.value.setFromMatrix4(T_.makeRotationFromEuler(Ys)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,v,y){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*v,g.scale.value=y*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,v){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Mn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){const v=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function R_(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){const _=y.program;n.uniformBlockBinding(v,_)}function c(v,y){let _=i[v.id];_===void 0&&(p(v),_=h(v),i[v.id]=_,v.addEventListener("dispose",g));const w=y.program;n.updateUBOMapping(v,w);const A=t.render.frame;r[v.id]!==A&&(u(v),r[v.id]=A)}function h(v){const y=d();v.__bindingPointIndex=y;const _=s.createBuffer(),w=v.__size,A=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,_),s.bufferData(s.UNIFORM_BUFFER,w,A),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,_),_}function d(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return ie("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const y=i[v.id],_=v.uniforms,w=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let A=0,T=_.length;A<T;A++){const C=Array.isArray(_[A])?_[A]:[_[A]];for(let M=0,S=C.length;M<S;M++){const P=C[M];if(f(P,A,M,w)===!0){const D=P.__offset,U=Array.isArray(P.value)?P.value:[P.value];let B=0;for(let W=0;W<U.length;W++){const z=U[W],G=x(z);typeof z=="number"||typeof z=="boolean"?(P.__data[0]=z,s.bufferSubData(s.UNIFORM_BUFFER,D+B,P.__data)):z.isMatrix3?(P.__data[0]=z.elements[0],P.__data[1]=z.elements[1],P.__data[2]=z.elements[2],P.__data[3]=0,P.__data[4]=z.elements[3],P.__data[5]=z.elements[4],P.__data[6]=z.elements[5],P.__data[7]=0,P.__data[8]=z.elements[6],P.__data[9]=z.elements[7],P.__data[10]=z.elements[8],P.__data[11]=0):(z.toArray(P.__data,B),B+=G.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,D,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(v,y,_,w){const A=v.value,T=y+"_"+_;if(w[T]===void 0)return typeof A=="number"||typeof A=="boolean"?w[T]=A:w[T]=A.clone(),!0;{const C=w[T];if(typeof A=="number"||typeof A=="boolean"){if(C!==A)return w[T]=A,!0}else if(C.equals(A)===!1)return C.copy(A),!0}return!1}function p(v){const y=v.uniforms;let _=0;const w=16;for(let T=0,C=y.length;T<C;T++){const M=Array.isArray(y[T])?y[T]:[y[T]];for(let S=0,P=M.length;S<P;S++){const D=M[S],U=Array.isArray(D.value)?D.value:[D.value];for(let B=0,W=U.length;B<W;B++){const z=U[B],G=x(z),j=_%w,rt=j%G.boundary,at=j+rt;_+=rt,at!==0&&w-at<G.storage&&(_+=w-at),D.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=_,_+=G.storage}}}const A=_%w;return A>0&&(_+=w-A),v.__size=_,v.__cache={},this}function x(v){const y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?Dt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):Dt("WebGLRenderer: Unsupported uniform value type.",v),y}function g(v){const y=v.target;y.removeEventListener("dispose",g);const _=a.indexOf(y.__bindingPointIndex);a.splice(_,1),s.deleteBuffer(i[y.id]),delete i[y.id],delete r[y.id]}function m(){for(const v in i)s.deleteBuffer(i[v]);a=[],i={},r={}}return{bind:l,update:c,dispose:m}}const C_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let wi=null;function P_(){return wi===null&&(wi=new Al(C_,16,16,ta,os),wi.name="DFG_LUT",wi.minFilter=Ye,wi.magFilter=Ye,wi.wrapS=es,wi.wrapT=es,wi.generateMipmaps=!1,wi.needsUpdate=!0),wi}class k_{constructor(t={}){const{canvas:e=Q0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=kn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const x=f,g=new Set([ld,od,ad]),m=new Set([kn,Fi,Va,Ga,id,sd]),v=new Uint32Array(4),y=new Int32Array(4);let _=null,w=null;const A=[],T=[];let C=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const M=this;let S=!1;this._outputColorSpace=qn;let P=0,D=0,U=null,B=-1,W=null;const z=new Te,G=new Te;let j=null;const rt=new nt(0);let at=0,dt=e.width,Bt=e.height,Ht=1,ue=null,pe=null;const q=new Te(0,0,dt,Bt),J=new Te(0,0,dt,Bt);let _t=!1;const zt=new vd;let Mt=!1,vt=!1;const Ut=new It,Ft=new k,qt=new Te,jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Vt=!1;function Se(){return U===null?Ht:1}let L=n;function ke(E,F){return e.getContext(E,F)}try{const E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Qh}`),e.addEventListener("webglcontextlost",Gt,!1),e.addEventListener("webglcontextrestored",ye,!1),e.addEventListener("webglcontextcreationerror",le,!1),L===null){const F="webgl2";if(L=ke(F,E),L===null)throw ke(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw ie("WebGLRenderer: "+E.message),E}let re,ve,Tt,R,b,N,Y,$,X,Rt,lt,Et,Ot,tt,ht,St,At,ct,$t,I,mt,it,gt,Q;function Z(){re=new Pv(L),re.init(),it=new M_(L,re),ve=new Mv(L,re,t,it),Tt=new y_(L,re),ve.reversedDepthBuffer&&u&&Tt.buffers.depth.setReversed(!0),R=new Iv(L),b=new s_,N=new __(L,re,Tt,b,ve,it,R),Y=new Sv(M),$=new Cv(M),X=new Fg(L),gt=new yv(L,X),Rt=new kv(L,X,R,gt),lt=new Nv(L,Rt,X,R),$t=new Dv(L,ve,N),St=new bv(b),Et=new i_(M,Y,$,re,ve,gt,St),Ot=new A_(M,b),tt=new a_,ht=new u_(re),ct=new vv(M,Y,$,Tt,lt,p,l),At=new x_(M,lt,ve),Q=new R_(L,R,ve,Tt),I=new _v(L,re,R),mt=new Lv(L,re,R),R.programs=Et.programs,M.capabilities=ve,M.extensions=re,M.properties=b,M.renderLists=tt,M.shadowMap=At,M.state=Tt,M.info=R}Z(),x!==kn&&(C=new Fv(x,e.width,e.height,i,r));const ot=new E_(M,L);this.xr=ot,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const E=re.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=re.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return Ht},this.setPixelRatio=function(E){E!==void 0&&(Ht=E,this.setSize(dt,Bt,!1))},this.getSize=function(E){return E.set(dt,Bt)},this.setSize=function(E,F,H=!0){if(ot.isPresenting){Dt("WebGLRenderer: Can't change size while VR device is presenting.");return}dt=E,Bt=F,e.width=Math.floor(E*Ht),e.height=Math.floor(F*Ht),H===!0&&(e.style.width=E+"px",e.style.height=F+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(dt*Ht,Bt*Ht).floor()},this.setDrawingBufferSize=function(E,F,H){dt=E,Bt=F,Ht=H,e.width=Math.floor(E*H),e.height=Math.floor(F*H),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(x===kn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(z)},this.getViewport=function(E){return E.copy(q)},this.setViewport=function(E,F,H,V){E.isVector4?q.set(E.x,E.y,E.z,E.w):q.set(E,F,H,V),Tt.viewport(z.copy(q).multiplyScalar(Ht).round())},this.getScissor=function(E){return E.copy(J)},this.setScissor=function(E,F,H,V){E.isVector4?J.set(E.x,E.y,E.z,E.w):J.set(E,F,H,V),Tt.scissor(G.copy(J).multiplyScalar(Ht).round())},this.getScissorTest=function(){return _t},this.setScissorTest=function(E){Tt.setScissorTest(_t=E)},this.setOpaqueSort=function(E){ue=E},this.setTransparentSort=function(E){pe=E},this.getClearColor=function(E){return E.copy(ct.getClearColor())},this.setClearColor=function(){ct.setClearColor(...arguments)},this.getClearAlpha=function(){return ct.getClearAlpha()},this.setClearAlpha=function(){ct.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,H=!0){let V=0;if(E){let O=!1;if(U!==null){const ut=U.texture.format;O=g.has(ut)}if(O){const ut=U.texture.type,yt=m.has(ut),pt=ct.getClearColor(),bt=ct.getClearAlpha(),Ct=pt.r,Nt=pt.g,Pt=pt.b;yt?(v[0]=Ct,v[1]=Nt,v[2]=Pt,v[3]=bt,L.clearBufferuiv(L.COLOR,0,v)):(y[0]=Ct,y[1]=Nt,y[2]=Pt,y[3]=bt,L.clearBufferiv(L.COLOR,0,y))}else V|=L.COLOR_BUFFER_BIT}F&&(V|=L.DEPTH_BUFFER_BIT),H&&(V|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Gt,!1),e.removeEventListener("webglcontextrestored",ye,!1),e.removeEventListener("webglcontextcreationerror",le,!1),ct.dispose(),tt.dispose(),ht.dispose(),b.dispose(),Y.dispose(),$.dispose(),lt.dispose(),gt.dispose(),Q.dispose(),Et.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",Nd),ot.removeEventListener("sessionend",Ud),zs.stop()};function Gt(E){E.preventDefault(),Kd("WebGLRenderer: Context Lost."),S=!0}function ye(){Kd("WebGLRenderer: Context Restored."),S=!1;const E=R.autoReset,F=At.enabled,H=At.autoUpdate,V=At.needsUpdate,O=At.type;Z(),R.autoReset=E,At.enabled=F,At.autoUpdate=H,At.needsUpdate=V,At.type=O}function le(E){ie("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Si(E){const F=E.target;F.removeEventListener("dispose",Si),Gi(F)}function Gi(E){i0(E),b.remove(E)}function i0(E){const F=b.get(E).programs;F!==void 0&&(F.forEach(function(H){Et.releaseProgram(H)}),E.isShaderMaterial&&Et.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,H,V,O,ut){F===null&&(F=jt);const yt=O.isMesh&&O.matrixWorld.determinant()<0,pt=r0(E,F,H,V,O);Tt.setMaterial(V,yt);let bt=H.index,Ct=1;if(V.wireframe===!0){if(bt=Rt.getWireframeAttribute(H),bt===void 0)return;Ct=2}const Nt=H.drawRange,Pt=H.attributes.position;let Jt=Nt.start*Ct,fe=(Nt.start+Nt.count)*Ct;ut!==null&&(Jt=Math.max(Jt,ut.start*Ct),fe=Math.min(fe,(ut.start+ut.count)*Ct)),bt!==null?(Jt=Math.max(Jt,0),fe=Math.min(fe,bt.count)):Pt!=null&&(Jt=Math.max(Jt,0),fe=Math.min(fe,Pt.count));const Le=fe-Jt;if(Le<0||Le===1/0)return;gt.setup(O,V,pt,H,bt);let Ie,me=I;if(bt!==null&&(Ie=X.get(bt),me=mt,me.setIndex(Ie)),O.isMesh)V.wireframe===!0?(Tt.setLineWidth(V.wireframeLinewidth*Se()),me.setMode(L.LINES)):me.setMode(L.TRIANGLES);else if(O.isLine){let kt=V.linewidth;kt===void 0&&(kt=1),Tt.setLineWidth(kt*Se()),O.isLineSegments?me.setMode(L.LINES):O.isLineLoop?me.setMode(L.LINE_LOOP):me.setMode(L.LINE_STRIP)}else O.isPoints?me.setMode(L.POINTS):O.isSprite&&me.setMode(L.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)Ha("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),me.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(re.get("WEBGL_multi_draw"))me.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const kt=O._multiDrawStarts,ce=O._multiDrawCounts,ae=O._multiDrawCount,bn=bt?X.get(bt).bytesPerElement:1,ur=b.get(V).currentProgram.getUniforms();for(let Sn=0;Sn<ae;Sn++)ur.setValue(L,"_gl_DrawID",Sn),me.render(kt[Sn]/bn,ce[Sn])}else if(O.isInstancedMesh)me.renderInstances(Jt,Le,O.count);else if(H.isInstancedBufferGeometry){const kt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ce=Math.min(H.instanceCount,kt);me.renderInstances(Jt,Le,ce)}else me.render(Jt,Le)};function Dd(E,F,H){E.transparent===!0&&E.side===Xe&&E.forceSinglePass===!1?(E.side=Mn,E.needsUpdate=!0,io(E,F,H),E.side=Is,E.needsUpdate=!0,io(E,F,H),E.side=Xe):io(E,F,H)}this.compile=function(E,F,H=null){H===null&&(H=E),w=ht.get(H),w.init(F),T.push(w),H.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(w.pushLight(O),O.castShadow&&w.pushShadow(O))}),E!==H&&E.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(w.pushLight(O),O.castShadow&&w.pushShadow(O))}),w.setupLights();const V=new Set;return E.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const ut=O.material;if(ut)if(Array.isArray(ut))for(let yt=0;yt<ut.length;yt++){const pt=ut[yt];Dd(pt,H,O),V.add(pt)}else Dd(ut,H,O),V.add(ut)}),w=T.pop(),V},this.compileAsync=function(E,F,H=null){const V=this.compile(E,F,H);return new Promise(O=>{function ut(){if(V.forEach(function(yt){b.get(yt).currentProgram.isReady()&&V.delete(yt)}),V.size===0){O(E);return}setTimeout(ut,10)}re.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let Nl=null;function s0(E){Nl&&Nl(E)}function Nd(){zs.stop()}function Ud(){zs.start()}const zs=new Rp;zs.setAnimationLoop(s0),typeof self<"u"&&zs.setContext(self),this.setAnimationLoop=function(E){Nl=E,ot.setAnimationLoop(E),E===null?zs.stop():zs.start()},ot.addEventListener("sessionstart",Nd),ot.addEventListener("sessionend",Ud),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){ie("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;const H=ot.enabled===!0&&ot.isPresenting===!0,V=C!==null&&(U===null||H)&&C.begin(M,U);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(F),F=ot.getCamera()),E.isScene===!0&&E.onBeforeRender(M,E,F,U),w=ht.get(E,T.length),w.init(F),T.push(w),Ut.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),zt.setFromProjectionMatrix(Ut,Ii,F.reversedDepth),vt=this.localClippingEnabled,Mt=St.init(this.clippingPlanes,vt),_=tt.get(E,A.length),_.init(),A.push(_),ot.enabled===!0&&ot.isPresenting===!0){const yt=M.xr.getDepthSensingMesh();yt!==null&&Ul(yt,F,-1/0,M.sortObjects)}Ul(E,F,0,M.sortObjects),_.finish(),M.sortObjects===!0&&_.sort(ue,pe),Vt=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,Vt&&ct.addToRenderList(_,E),this.info.render.frame++,Mt===!0&&St.beginShadows();const O=w.state.shadowsArray;if(At.render(O,E,F),Mt===!0&&St.endShadows(),this.info.autoReset===!0&&this.info.reset(),(V&&C.hasRenderPass())===!1){const yt=_.opaque,pt=_.transmissive;if(w.setupLights(),F.isArrayCamera){const bt=F.cameras;if(pt.length>0)for(let Ct=0,Nt=bt.length;Ct<Nt;Ct++){const Pt=bt[Ct];Od(yt,pt,E,Pt)}Vt&&ct.render(E);for(let Ct=0,Nt=bt.length;Ct<Nt;Ct++){const Pt=bt[Ct];Fd(_,E,Pt,Pt.viewport)}}else pt.length>0&&Od(yt,pt,E,F),Vt&&ct.render(E),Fd(_,E,F)}U!==null&&D===0&&(N.updateMultisampleRenderTarget(U),N.updateRenderTargetMipmap(U)),V&&C.end(M),E.isScene===!0&&E.onAfterRender(M,E,F),gt.resetDefaultState(),B=-1,W=null,T.pop(),T.length>0?(w=T[T.length-1],Mt===!0&&St.setGlobalState(M.clippingPlanes,w.state.camera)):w=null,A.pop(),A.length>0?_=A[A.length-1]:_=null};function Ul(E,F,H,V){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)H=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||zt.intersectsSprite(E)){V&&qt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ut);const yt=lt.update(E),pt=E.material;pt.visible&&_.push(E,yt,pt,H,qt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||zt.intersectsObject(E))){const yt=lt.update(E),pt=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),qt.copy(E.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),qt.copy(yt.boundingSphere.center)),qt.applyMatrix4(E.matrixWorld).applyMatrix4(Ut)),Array.isArray(pt)){const bt=yt.groups;for(let Ct=0,Nt=bt.length;Ct<Nt;Ct++){const Pt=bt[Ct],Jt=pt[Pt.materialIndex];Jt&&Jt.visible&&_.push(E,yt,Jt,H,qt.z,Pt)}}else pt.visible&&_.push(E,yt,pt,H,qt.z,null)}}const ut=E.children;for(let yt=0,pt=ut.length;yt<pt;yt++)Ul(ut[yt],F,H,V)}function Fd(E,F,H,V){const{opaque:O,transmissive:ut,transparent:yt}=E;w.setupLightsView(H),Mt===!0&&St.setGlobalState(M.clippingPlanes,H),V&&Tt.viewport(z.copy(V)),O.length>0&&no(O,F,H),ut.length>0&&no(ut,F,H),yt.length>0&&no(yt,F,H),Tt.buffers.depth.setTest(!0),Tt.buffers.depth.setMask(!0),Tt.buffers.color.setMask(!0),Tt.setPolygonOffset(!1)}function Od(E,F,H,V){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[V.id]===void 0){const Jt=re.has("EXT_color_buffer_half_float")||re.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[V.id]=new Ui(1,1,{generateMipmaps:!0,type:Jt?os:kn,minFilter:ws,samples:ve.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:se.workingColorSpace})}const ut=w.state.transmissionRenderTarget[V.id],yt=V.viewport||z;ut.setSize(yt.z*M.transmissionResolutionScale,yt.w*M.transmissionResolutionScale);const pt=M.getRenderTarget(),bt=M.getActiveCubeFace(),Ct=M.getActiveMipmapLevel();M.setRenderTarget(ut),M.getClearColor(rt),at=M.getClearAlpha(),at<1&&M.setClearColor(16777215,.5),M.clear(),Vt&&ct.render(H);const Nt=M.toneMapping;M.toneMapping=Ni;const Pt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),w.setupLightsView(V),Mt===!0&&St.setGlobalState(M.clippingPlanes,V),no(E,H,V),N.updateMultisampleRenderTarget(ut),N.updateRenderTargetMipmap(ut),re.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let fe=0,Le=F.length;fe<Le;fe++){const Ie=F[fe],{object:me,geometry:kt,material:ce,group:ae}=Ie;if(ce.side===Xe&&me.layers.test(V.layers)){const bn=ce.side;ce.side=Mn,ce.needsUpdate=!0,Bd(me,H,V,kt,ce,ae),ce.side=bn,ce.needsUpdate=!0,Jt=!0}}Jt===!0&&(N.updateMultisampleRenderTarget(ut),N.updateRenderTargetMipmap(ut))}M.setRenderTarget(pt,bt,Ct),M.setClearColor(rt,at),Pt!==void 0&&(V.viewport=Pt),M.toneMapping=Nt}function no(E,F,H){const V=F.isScene===!0?F.overrideMaterial:null;for(let O=0,ut=E.length;O<ut;O++){const yt=E[O],{object:pt,geometry:bt,group:Ct}=yt;let Nt=yt.material;Nt.allowOverride===!0&&V!==null&&(Nt=V),pt.layers.test(H.layers)&&Bd(pt,F,H,bt,Nt,Ct)}}function Bd(E,F,H,V,O,ut){E.onBeforeRender(M,F,H,V,O,ut),E.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),O.onBeforeRender(M,F,H,V,E,ut),O.transparent===!0&&O.side===Xe&&O.forceSinglePass===!1?(O.side=Mn,O.needsUpdate=!0,M.renderBufferDirect(H,F,V,O,E,ut),O.side=Is,O.needsUpdate=!0,M.renderBufferDirect(H,F,V,O,E,ut),O.side=Xe):M.renderBufferDirect(H,F,V,O,E,ut),E.onAfterRender(M,F,H,V,O,ut)}function io(E,F,H){F.isScene!==!0&&(F=jt);const V=b.get(E),O=w.state.lights,ut=w.state.shadowsArray,yt=O.state.version,pt=Et.getParameters(E,O.state,ut,F,H),bt=Et.getProgramCacheKey(pt);let Ct=V.programs;V.environment=E.isMeshStandardMaterial?F.environment:null,V.fog=F.fog,V.envMap=(E.isMeshStandardMaterial?$:Y).get(E.envMap||V.environment),V.envMapRotation=V.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Ct===void 0&&(E.addEventListener("dispose",Si),Ct=new Map,V.programs=Ct);let Nt=Ct.get(bt);if(Nt!==void 0){if(V.currentProgram===Nt&&V.lightsStateVersion===yt)return Vd(E,pt),Nt}else pt.uniforms=Et.getUniforms(E),E.onBeforeCompile(pt,M),Nt=Et.acquireProgram(pt,bt),Ct.set(bt,Nt),V.uniforms=pt.uniforms;const Pt=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Pt.clippingPlanes=St.uniform),Vd(E,pt),V.needsLights=o0(E),V.lightsStateVersion=yt,V.needsLights&&(Pt.ambientLightColor.value=O.state.ambient,Pt.lightProbe.value=O.state.probe,Pt.directionalLights.value=O.state.directional,Pt.directionalLightShadows.value=O.state.directionalShadow,Pt.spotLights.value=O.state.spot,Pt.spotLightShadows.value=O.state.spotShadow,Pt.rectAreaLights.value=O.state.rectArea,Pt.ltc_1.value=O.state.rectAreaLTC1,Pt.ltc_2.value=O.state.rectAreaLTC2,Pt.pointLights.value=O.state.point,Pt.pointLightShadows.value=O.state.pointShadow,Pt.hemisphereLights.value=O.state.hemi,Pt.directionalShadowMap.value=O.state.directionalShadowMap,Pt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Pt.spotShadowMap.value=O.state.spotShadowMap,Pt.spotLightMatrix.value=O.state.spotLightMatrix,Pt.spotLightMap.value=O.state.spotLightMap,Pt.pointShadowMap.value=O.state.pointShadowMap,Pt.pointShadowMatrix.value=O.state.pointShadowMatrix),V.currentProgram=Nt,V.uniformsList=null,Nt}function zd(E){if(E.uniformsList===null){const F=E.currentProgram.getUniforms();E.uniformsList=Jo.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function Vd(E,F){const H=b.get(E);H.outputColorSpace=F.outputColorSpace,H.batching=F.batching,H.batchingColor=F.batchingColor,H.instancing=F.instancing,H.instancingColor=F.instancingColor,H.instancingMorph=F.instancingMorph,H.skinning=F.skinning,H.morphTargets=F.morphTargets,H.morphNormals=F.morphNormals,H.morphColors=F.morphColors,H.morphTargetsCount=F.morphTargetsCount,H.numClippingPlanes=F.numClippingPlanes,H.numIntersection=F.numClipIntersection,H.vertexAlphas=F.vertexAlphas,H.vertexTangents=F.vertexTangents,H.toneMapping=F.toneMapping}function r0(E,F,H,V,O){F.isScene!==!0&&(F=jt),N.resetTextureUnits();const ut=F.fog,yt=V.isMeshStandardMaterial?F.environment:null,pt=U===null?M.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:ea,bt=(V.isMeshStandardMaterial?$:Y).get(V.envMap||yt),Ct=V.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Nt=!!H.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Pt=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,fe=!!H.morphAttributes.color;let Le=Ni;V.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(Le=M.toneMapping);const Ie=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,me=Ie!==void 0?Ie.length:0,kt=b.get(V),ce=w.state.lights;if(Mt===!0&&(vt===!0||E!==W)){const Qe=E===W&&V.id===B;St.setState(V,E,Qe)}let ae=!1;V.version===kt.__version?(kt.needsLights&&kt.lightsStateVersion!==ce.state.version||kt.outputColorSpace!==pt||O.isBatchedMesh&&kt.batching===!1||!O.isBatchedMesh&&kt.batching===!0||O.isBatchedMesh&&kt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&kt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&kt.instancing===!1||!O.isInstancedMesh&&kt.instancing===!0||O.isSkinnedMesh&&kt.skinning===!1||!O.isSkinnedMesh&&kt.skinning===!0||O.isInstancedMesh&&kt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&kt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&kt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&kt.instancingMorph===!1&&O.morphTexture!==null||kt.envMap!==bt||V.fog===!0&&kt.fog!==ut||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==St.numPlanes||kt.numIntersection!==St.numIntersection)||kt.vertexAlphas!==Ct||kt.vertexTangents!==Nt||kt.morphTargets!==Pt||kt.morphNormals!==Jt||kt.morphColors!==fe||kt.toneMapping!==Le||kt.morphTargetsCount!==me)&&(ae=!0):(ae=!0,kt.__version=V.version);let bn=kt.currentProgram;ae===!0&&(bn=io(V,F,O));let ur=!1,Sn=!1,la=!1;const _e=bn.getUniforms(),gn=kt.uniforms;if(Tt.useProgram(bn.program)&&(ur=!0,Sn=!0,la=!0),V.id!==B&&(B=V.id,Sn=!0),ur||W!==E){Tt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),_e.setValue(L,"projectionMatrix",E.projectionMatrix),_e.setValue(L,"viewMatrix",E.matrixWorldInverse);const xn=_e.map.cameraPosition;xn!==void 0&&xn.setValue(L,Ft.setFromMatrixPosition(E.matrixWorld)),ve.logarithmicDepthBuffer&&_e.setValue(L,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&_e.setValue(L,"isOrthographic",E.isOrthographicCamera===!0),W!==E&&(W=E,Sn=!0,la=!0)}if(kt.needsLights&&(ce.state.directionalShadowMap.length>0&&_e.setValue(L,"directionalShadowMap",ce.state.directionalShadowMap,N),ce.state.spotShadowMap.length>0&&_e.setValue(L,"spotShadowMap",ce.state.spotShadowMap,N),ce.state.pointShadowMap.length>0&&_e.setValue(L,"pointShadowMap",ce.state.pointShadowMap,N)),O.isSkinnedMesh){_e.setOptional(L,O,"bindMatrix"),_e.setOptional(L,O,"bindMatrixInverse");const Qe=O.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),_e.setValue(L,"boneTexture",Qe.boneTexture,N))}O.isBatchedMesh&&(_e.setOptional(L,O,"batchingTexture"),_e.setValue(L,"batchingTexture",O._matricesTexture,N),_e.setOptional(L,O,"batchingIdTexture"),_e.setValue(L,"batchingIdTexture",O._indirectTexture,N),_e.setOptional(L,O,"batchingColorTexture"),O._colorsTexture!==null&&_e.setValue(L,"batchingColorTexture",O._colorsTexture,N));const On=H.morphAttributes;if((On.position!==void 0||On.normal!==void 0||On.color!==void 0)&&$t.update(O,H,bn),(Sn||kt.receiveShadow!==O.receiveShadow)&&(kt.receiveShadow=O.receiveShadow,_e.setValue(L,"receiveShadow",O.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(gn.envMap.value=bt,gn.flipEnvMap.value=bt.isCubeTexture&&bt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&F.environment!==null&&(gn.envMapIntensity.value=F.environmentIntensity),gn.dfgLUT!==void 0&&(gn.dfgLUT.value=P_()),Sn&&(_e.setValue(L,"toneMappingExposure",M.toneMappingExposure),kt.needsLights&&a0(gn,la),ut&&V.fog===!0&&Ot.refreshFogUniforms(gn,ut),Ot.refreshMaterialUniforms(gn,V,Ht,Bt,w.state.transmissionRenderTarget[E.id]),Jo.upload(L,zd(kt),gn,N)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Jo.upload(L,zd(kt),gn,N),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&_e.setValue(L,"center",O.center),_e.setValue(L,"modelViewMatrix",O.modelViewMatrix),_e.setValue(L,"normalMatrix",O.normalMatrix),_e.setValue(L,"modelMatrix",O.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){const Qe=V.uniformsGroups;for(let xn=0,Fl=Qe.length;xn<Fl;xn++){const Vs=Qe[xn];Q.update(Vs,bn),Q.bind(Vs,bn)}}return bn}function a0(E,F){E.ambientLightColor.needsUpdate=F,E.lightProbe.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function o0(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(E,F,H){const V=b.get(E);V.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),b.get(E.texture).__webglTexture=F,b.get(E.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:H,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){const H=b.get(E);H.__webglFramebuffer=F,H.__useDefaultFramebuffer=F===void 0};const l0=L.createFramebuffer();this.setRenderTarget=function(E,F=0,H=0){U=E,P=F,D=H;let V=null,O=!1,ut=!1;if(E){const pt=b.get(E);if(pt.__useDefaultFramebuffer!==void 0){Tt.bindFramebuffer(L.FRAMEBUFFER,pt.__webglFramebuffer),z.copy(E.viewport),G.copy(E.scissor),j=E.scissorTest,Tt.viewport(z),Tt.scissor(G),Tt.setScissorTest(j),B=-1;return}else if(pt.__webglFramebuffer===void 0)N.setupRenderTarget(E);else if(pt.__hasExternalTextures)N.rebindTextures(E,b.get(E.texture).__webglTexture,b.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Nt=E.depthTexture;if(pt.__boundDepthTexture!==Nt){if(Nt!==null&&b.has(Nt)&&(E.width!==Nt.image.width||E.height!==Nt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");N.setupDepthRenderbuffer(E)}}const bt=E.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(ut=!0);const Ct=b.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ct[F])?V=Ct[F][H]:V=Ct[F],O=!0):E.samples>0&&N.useMultisampledRTT(E)===!1?V=b.get(E).__webglMultisampledFramebuffer:Array.isArray(Ct)?V=Ct[H]:V=Ct,z.copy(E.viewport),G.copy(E.scissor),j=E.scissorTest}else z.copy(q).multiplyScalar(Ht).floor(),G.copy(J).multiplyScalar(Ht).floor(),j=_t;if(H!==0&&(V=l0),Tt.bindFramebuffer(L.FRAMEBUFFER,V)&&Tt.drawBuffers(E,V),Tt.viewport(z),Tt.scissor(G),Tt.setScissorTest(j),O){const pt=b.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,pt.__webglTexture,H)}else if(ut){const pt=F;for(let bt=0;bt<E.textures.length;bt++){const Ct=b.get(E.textures[bt]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+bt,Ct.__webglTexture,H,pt)}}else if(E!==null&&H!==0){const pt=b.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pt.__webglTexture,H)}B=-1},this.readRenderTargetPixels=function(E,F,H,V,O,ut,yt,pt=0){if(!(E&&E.isWebGLRenderTarget)){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=b.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(bt=bt[yt]),bt){Tt.bindFramebuffer(L.FRAMEBUFFER,bt);try{const Ct=E.textures[pt],Nt=Ct.format,Pt=Ct.type;if(!ve.textureFormatReadable(Nt)){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ve.textureTypeReadable(Pt)){ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-V&&H>=0&&H<=E.height-O&&(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+pt),L.readPixels(F,H,V,O,it.convert(Nt),it.convert(Pt),ut))}finally{const Ct=U!==null?b.get(U).__webglFramebuffer:null;Tt.bindFramebuffer(L.FRAMEBUFFER,Ct)}}},this.readRenderTargetPixelsAsync=async function(E,F,H,V,O,ut,yt,pt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=b.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(bt=bt[yt]),bt)if(F>=0&&F<=E.width-V&&H>=0&&H<=E.height-O){Tt.bindFramebuffer(L.FRAMEBUFFER,bt);const Ct=E.textures[pt],Nt=Ct.format,Pt=Ct.type;if(!ve.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ve.textureTypeReadable(Pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Jt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Jt),L.bufferData(L.PIXEL_PACK_BUFFER,ut.byteLength,L.STREAM_READ),E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+pt),L.readPixels(F,H,V,O,it.convert(Nt),it.convert(Pt),0);const fe=U!==null?b.get(U).__webglFramebuffer:null;Tt.bindFramebuffer(L.FRAMEBUFFER,fe);const Le=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await tm(L,Le,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Jt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,ut),L.deleteBuffer(Jt),L.deleteSync(Le),ut}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,H=0){const V=Math.pow(2,-H),O=Math.floor(E.image.width*V),ut=Math.floor(E.image.height*V),yt=F!==null?F.x:0,pt=F!==null?F.y:0;N.setTexture2D(E,0),L.copyTexSubImage2D(L.TEXTURE_2D,H,0,0,yt,pt,O,ut),Tt.unbindTexture()};const c0=L.createFramebuffer(),h0=L.createFramebuffer();this.copyTextureToTexture=function(E,F,H=null,V=null,O=0,ut=null){ut===null&&(O!==0?(Ha("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ut=O,O=0):ut=0);let yt,pt,bt,Ct,Nt,Pt,Jt,fe,Le;const Ie=E.isCompressedTexture?E.mipmaps[ut]:E.image;if(H!==null)yt=H.max.x-H.min.x,pt=H.max.y-H.min.y,bt=H.isBox3?H.max.z-H.min.z:1,Ct=H.min.x,Nt=H.min.y,Pt=H.isBox3?H.min.z:0;else{const On=Math.pow(2,-O);yt=Math.floor(Ie.width*On),pt=Math.floor(Ie.height*On),E.isDataArrayTexture?bt=Ie.depth:E.isData3DTexture?bt=Math.floor(Ie.depth*On):bt=1,Ct=0,Nt=0,Pt=0}V!==null?(Jt=V.x,fe=V.y,Le=V.z):(Jt=0,fe=0,Le=0);const me=it.convert(F.format),kt=it.convert(F.type);let ce;F.isData3DTexture?(N.setTexture3D(F,0),ce=L.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(N.setTexture2DArray(F,0),ce=L.TEXTURE_2D_ARRAY):(N.setTexture2D(F,0),ce=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,F.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,F.unpackAlignment);const ae=L.getParameter(L.UNPACK_ROW_LENGTH),bn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),ur=L.getParameter(L.UNPACK_SKIP_PIXELS),Sn=L.getParameter(L.UNPACK_SKIP_ROWS),la=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Ie.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Ie.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ct),L.pixelStorei(L.UNPACK_SKIP_ROWS,Nt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Pt);const _e=E.isDataArrayTexture||E.isData3DTexture,gn=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){const On=b.get(E),Qe=b.get(F),xn=b.get(On.__renderTarget),Fl=b.get(Qe.__renderTarget);Tt.bindFramebuffer(L.READ_FRAMEBUFFER,xn.__webglFramebuffer),Tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Fl.__webglFramebuffer);for(let Vs=0;Vs<bt;Vs++)_e&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,b.get(E).__webglTexture,O,Pt+Vs),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,b.get(F).__webglTexture,ut,Le+Vs)),L.blitFramebuffer(Ct,Nt,yt,pt,Jt,fe,yt,pt,L.DEPTH_BUFFER_BIT,L.NEAREST);Tt.bindFramebuffer(L.READ_FRAMEBUFFER,null),Tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(O!==0||E.isRenderTargetTexture||b.has(E)){const On=b.get(E),Qe=b.get(F);Tt.bindFramebuffer(L.READ_FRAMEBUFFER,c0),Tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,h0);for(let xn=0;xn<bt;xn++)_e?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,On.__webglTexture,O,Pt+xn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,On.__webglTexture,O),gn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Qe.__webglTexture,ut,Le+xn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Qe.__webglTexture,ut),O!==0?L.blitFramebuffer(Ct,Nt,yt,pt,Jt,fe,yt,pt,L.COLOR_BUFFER_BIT,L.NEAREST):gn?L.copyTexSubImage3D(ce,ut,Jt,fe,Le+xn,Ct,Nt,yt,pt):L.copyTexSubImage2D(ce,ut,Jt,fe,Ct,Nt,yt,pt);Tt.bindFramebuffer(L.READ_FRAMEBUFFER,null),Tt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else gn?E.isDataTexture||E.isData3DTexture?L.texSubImage3D(ce,ut,Jt,fe,Le,yt,pt,bt,me,kt,Ie.data):F.isCompressedArrayTexture?L.compressedTexSubImage3D(ce,ut,Jt,fe,Le,yt,pt,bt,me,Ie.data):L.texSubImage3D(ce,ut,Jt,fe,Le,yt,pt,bt,me,kt,Ie):E.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,ut,Jt,fe,yt,pt,me,kt,Ie.data):E.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,ut,Jt,fe,Ie.width,Ie.height,me,Ie.data):L.texSubImage2D(L.TEXTURE_2D,ut,Jt,fe,yt,pt,me,kt,Ie);L.pixelStorei(L.UNPACK_ROW_LENGTH,ae),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,bn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ur),L.pixelStorei(L.UNPACK_SKIP_ROWS,Sn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,la),ut===0&&F.generateMipmaps&&L.generateMipmap(ce),Tt.unbindTexture()},this.initRenderTarget=function(E){b.get(E).__webglFramebuffer===void 0&&N.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?N.setTextureCube(E,0):E.isData3DTexture?N.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?N.setTexture2DArray(E,0):N.setTexture2D(E,0),Tt.unbindTexture()},this.resetState=function(){P=0,D=0,U=null,Tt.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ii}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=se._getDrawingBufferColorSpace(t),e.unpackColorSpace=se._getUnpackColorSpace()}}const uf={block:"M16 3 27 7v8q0 8-11 14Q5 23 5 15V7Z M16 7v17M9 10l7-3 7 3",interact:"M9 17V8a2 2 0 0 1 4 0v7-10a2 2 0 0 1 4 0v10-8a2 2 0 0 1 4 0v9-5a2 2 0 0 1 4 0v8q-1 9-9 9-5 0-8-5l-4-7q0-4 3-2l5 6",swap:"M4 13a12 12 0 0 1 21-4L28 13M28 5v8h-8M28 19A12 12 0 0 1 7 23l-3-4m0 8v-8h8",katana:"M10 19 26 3q0 7-6 13l-7 6M6 17l10 10M10 22l-6 6M7 25l2 2M4 22l6 6M15 5l1 4m-3-2h6",pistol:"M13 5a11 11 0 1 0 6 0M16 2v8m0 12v8M2 16h8m12 0h8M14 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0",shotgun:"M14 26 5 12l8 3 3-11 3 11 8-3-9 14ZM6 6l3 3m17-3-3 3",machineGun:"M4 23 18 9l4-1-1 4L7 26ZM11 25 25 11m-8 15 11-11M4 17 17 4",rocket:"M13 21l-2-4Q16 6 28 4q-1 11-12 17ZM11 15l-7 1 6-7 6-1m1 13-1 7 7-7 1-7M10 22l-6 6m14-15 2-2",prism:"M16 2 28 16 16 30 4 16ZM16 2l-4 14 4 14 4-14ZM4 16h24",frost:"M16 2v28M4 9l24 14M4 23 28 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-1-1-5m14 16-1-5 5-1",smg:"M4 23 14 13m-4 14 13-13 5-9-9 5-4 4M4 14 12 6m5 21 9-9",rifle:"M2 16h26l-6-5m6 5-6 5M6 11l4-4h6M6 21l4 4h6",goldOre:"M6 24 2 17l8-10h12l8 10-5 7zM10 7l-4 10h20L22 7M15 5V2m9 2 3-3",wood:"M16 2 7 14h5L5 23h22l-7-9h5ZM16 23v6",stone:"M3 19 8 9l10-4 9 7 2 10-8 5-14-2ZM8 9l6 7 13-4m-13 4-2 9",ore:"M4 19 8 6l6 3 4-6 8 5 2 11-11 9ZM14 9l3 19 5-15 4-5",scrap:"M12 4h8v4l4 3 4-1 2 7-5 2-1 4 1 4-7 2-3-4-5-1-4 1-3-7 4-2 1-5-1-4ZM12 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0",essence:"M16 2Q14 10 8 14a9 9 0 1 0 16 0q-4 2-6 0ZM15 19l-2 5 3 3 4-4Z",vital:"M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8Z",stride:"m5 5 11 11L5 27m11-22 11 11-11 11",tempo:"M5 8h16l-6 7h12L10 28l4-9H4ZM12 4h14",field:"M9 6q-12 10 0 20M23 6q12 10 0 20M16 10l6 6-6 6-6-6Z",vamp:"M4 7l12 6 12-6-4 14-8 7-8-7ZM10 15l6 6 6-6M16 5v8",armor:"M6 3h6l4 5 4-5h6v9l3 3-4 13H7L3 15l3-3ZM8 16h16M8 21h16",barrel:"M5 23 21 7l5 5-16 16ZM16 9l9 9M6 19l8 8",magazine:"M10 4h12v10l-3 14-12-3 3-12ZM10 9h12m-12 5h12m-13 5h12"},L_={edge:"katana",muzzle:"shotgun",wrap:"barrel",guard:"block",sheath:"katana",optic:"pistol",focus:"pistol",thorns:"block",stock:"magazine",nova:"frost",rift:"field",machinegun:"machineGun",launcher:"rocket","frost-rune":"frost","ember-rune":"essence"};function Oi(s){return'<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+(uf[L_[s]??s]??uf.prism)+'"/></svg>'}function Rr(s,t=!0){const e=new Rn(s,t?new Ee({roughness:.88,flatShading:!0}):new Un({toneMapped:!1}),320);return e.count=0,e.castShadow=t,e.receiveShadow=t,e.frustumCulled=!1,e.instanceMatrix.setUsage(Li),e}class I_{trunk=Rr(new Ds(.13,.21,1,7));leaves=Rr(new _d(1,1,9));rock=Rr(new aa(1,0));box=Rr(new _i);chip=Rr(new Cs,!1);rings=Rr(new eo(.93,1,40).rotateX(-Math.PI/2),!1);parts=[this.trunk,this.leaves,this.rock,this.box,this.chip,this.rings];dummy=new xe;color=new nt;point=new k;root=new oe;labels=new Map;fallen=new Set;field;layer;pivot=new It;bend=new It;constructor(t,e){this.root.add(...this.parts),t.add(this.root),this.layer=e}bind(t){if(this.field=t,this.fallen.clear(),this.root.visible=!!t,this.layer.replaceChildren(),this.labels.clear(),!!t)for(const e of t.nodes){const n=document.createElement("span"),i=vi(e);n.className=i?"field-tag resource-tag":"field-tag",i?n.innerHTML=Oi(e.kind)+"<b>"+un[e.kind].label+"</b>":n.textContent=Ln[e.kind].label,this.layer.append(n),this.labels.set(e,n)}}draw(t,e,n,i,r,a,o,l,c=0,h=0,d=!1){const u=this.dummy;u.position.set(e,n,i),u.rotation.set(0,c,h),u.scale.set(r,a,o),u.updateMatrix(),d&&u.matrix.premultiply(this.pivot),t.setMatrixAt(t.count,u.matrix),t.setColorAt(t.count++,this.color.setHex(l))}render(t,e,n,i,r){const a=this.field;if(!a)return;for(const h of this.parts)h.count=0;const o=innerWidth,l=innerHeight,c=a.nearest(t);for(const[h,d]of this.labels){const{x:u,y:f,kind:p}=h,x=Math.hypot(u-t.x,f-t.y),g=vi(h),m=h===c,v=g&&h.cooldown>0,y=!g&&i.buildInfo(p).completed;if(d.hidden=m||v||x>(g?a.camp?6.6:4:10),!d.hidden){this.point.set(u,g?p==="wood"?3.55:1.55:.55,f).project(e);const T=(1+this.point.x)*o/2,C=(1-this.point.y)*l/2;(C<(l<540?T<244?149:112:204)||C>l-(l<540?86:190))&&(d.hidden=!0),d.style.transform="translate("+Math.round((1+this.point.x)*o/2)+"px,"+Math.round((1-this.point.y)*l/2)+"px) translate(-50%,-100%)",d.classList.toggle("near",m),d.classList.toggle("built",y)}const _=g?un[h.kind].color:y?8910024:16763766;if(!v){const T=(m?1.12:.9)+.035*Math.sin(n*3+h.x);this.draw(this.rings,u,.062,f,T,1,T,m?16777215:_)}if(!g){if(!i.state.buildings[p]){for(let T=0;T<4;T++)this.draw(this.box,u+(T%2?.83:-.83),.2,f+(T<2?.83:-.83),.088,.45,.088,11766367,.2);this.draw(this.box,u,.08,f,1.3,.09,.19,10714712,-.67),this.draw(this.box,u,.18,f,1.4,.09,.17,12621669,.67)}this.draw(this.chip,u,.75+Math.sin(n*3)*.1,f,.14,.29,.14,_,n);continue}const w=Math.sin(h.pulse*38)*h.pulse*.34,A=1-.32*h.progress/h.hits;if(p==="wood"){v||this.fallen.delete(h);const T=v?(a.camp?40:75)-h.cooldown:0;if(this.draw(this.trunk,u,.17,f,1.42,.4,1.42,7753780),T>3.1)continue;const C=T>.98;C&&!this.fallen.has(h)&&(this.fallen.add(h),r(h));const M=C?1.51-.22*Math.abs(Math.sin((T-.98)*11))*Math.exp(-4*(T-.98)):1.51*T*T/.9604,S=Math.min(1,(3.1-T)*1.6);this.pivot.makeRotationY(h.yaw).multiply(this.bend.makeRotationX(M+w)).setPosition(u,.27,f),this.draw(this.trunk,0,1.68,0,S,3.55,S,8408365,0,0,!0);for(let P=0;P<4;P++){const D=(1.03-P*.15)*S;this.draw(this.leaves,0,1.75+P*.5,0,D,1.68*S,D,[2312502,3301703,4683860,6067041][P],P*.74,0,!0)}for(let P=0;P<6;P++){const D=P*2.39;this.draw(this.leaves,Math.sin(D)*.58,1.58+P*.26,Math.cos(D)*.58,.42*S,.96*S,.49*S,3565643,D,.42,!0)}continue}if(!v){if(p==="scrap")for(let T=0;T<4;T++)this.draw(this.box,u,.17+T*.17,f,1.21,.27,.68,T%2?7832455:10245429,T*1.1,w);else this.draw(this.rock,u,.43,f,1.18*A,.99*A,.91*A,p==="goldOre"?5456432:p==="ore"?5328201:p==="essence"?5325673:10724502,u,w+.31),this.draw(this.rock,u-.52,.25,f+.46,.58,.55*A,.51,7371123,f+.5);if(p==="goldOre")for(let T=0;T<9;T++)this.draw(this.chip,u+.59*Math.sin(T*2.39),(.42+.059*T)*A,f+.48*Math.cos(T*2.39),.25,.44,.28,T%2?10905887:16769648,T,.62+w);for(let T=0;T<6;T++){const C=T*2.4+u;this.draw(this.rock,u+.86*Math.cos(C),.108,f+.86*Math.sin(C),.19,.21,.23,T%2?6643543:8685186,C)}for(let T=0;T<4;T++){const C=T*1.57+u;this.draw(this.chip,u+.48*Math.cos(C),A*(p==="essence"?1.31:1.1),f+.48*Math.sin(C),.13,(p==="essence"?.65:.27)*A,.105,_,C,.36+w)}}}for(const h of this.parts)h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0)}}const{sin:Oe,cos:ci,PI:yn}=Math,{clamp:D_,lerp:Ke,smoothstep:Gn}=Re,ff=new k(0,-1,0),Ip=455,Dp=332,jr=1514788,pi=725272,rn=[3358796,.36,.044],Or=[5530478,.48,.049],Np=[11716029,.62],jn=[13929034,.53],Qo=5782064,vn=[1638363,.08,1.24],Ts=[1411458,.35,.22],$a=[15485213,0,.13],gl=[16749100,0,.26],Up=9183513,Zi=[2694687,.07,.04],tl=[5255210,.05,.05],pf=[14785139,.03,.22];class N_{bones=[];vertices=[];indices=[];colors=[];finish=[];joints=[];weights=[];bone(t,e=0){const n=new mp;return n.name=t,n.position.y=e/1e3,this.bones.push(n),n}chain(t,e,n){return Array.from({length:e+1},(i,r)=>this.bone(t+(r===e?"Tip":r),-n*r))}loft(t,e,n,i=12,r=-yn,a=yn,o=1){const[l,c,h=0]=typeof e=="number"?[e,.04]:e,d=new nt(l),u=a-r>=2*yn,f=u?i:i+1,p=n[0][0]<n[n.length-1][0],x=this.vertices.length/3;for(let g=0;g<n.length;g++){const[m,v,y,_=0,w=0,A=0,T=0]=n[p?g:n.length-1-g];let C,M,S=0;if(Array.isArray(t)){const U=-t[1].position.y*1e3,B=t.length===2?Gn(-m,U-50,U+50):D_(-m/U,0,t.length-1),W=Math.min(t.length-2,Math.floor(B));C=t[W],M=t[W+1],S=B-W}else C=M=t;const P=this.bones.indexOf(C),D=this.bones.indexOf(M);for(let U=0;U<f;U++){const B=Ke(r,a,U/i),W=Math.sign(Oe(B))*Math.abs(Oe(B))**o,z=Math.sign(ci(B))*Math.abs(ci(B))**o;if(this.vertices.push((_+W*v)/1e3,(m+W*A+z*T)/1e3,(w+z*y)/1e3),this.colors.push(d.r,d.g,d.b),this.finish.push(c,h),this.joints.push(P,D,0,0),this.weights.push(1-S,S,0,0),!g||U>=i)continue;const G=x+(g-1)*f+U,j=x+(g-1)*f+(U+1)%f;this.indices.push(G,j,G+f,j,j+f,G+f)}}if(u){const g=x+f*(n.length-1);for(let m=1;m<i-1;m++)this.indices.push(x,x+m+1,x+m,g,g+m,g+m+1)}}pad(t,e,n,i,r,a,o,l,c=0){this.loft(t,e,[[i-o,a*.82,l*.8,n,r,c],[i-o*.67,a,l,n,r,c],[i+o*.67,a,l,n,r,c],[i+o,a*.82,l*.8,n,r,c]],8,-yn,yn,.53)}sew(){const t=new be;t.setAttribute("position",new Xt(this.vertices,3)),t.setAttribute("color",new Xt(this.colors,3)),t.setAttribute("finish",new Xt(this.finish,2)),t.setAttribute("skinIndex",new md(this.joints,4)),t.setAttribute("skinWeight",new Xt(this.weights,4)),t.setIndex(this.indices),t.computeVertexNormals();const e=new Ee({vertexColors:!0,roughness:.79});e.onBeforeCompile=i=>{i.vertexShader=`attribute vec2 finish; varying vec2 vFinish;
`+i.vertexShader.replace("#include <color_vertex>",`#include <color_vertex>
 vFinish = finish;`),i.fragmentShader=`varying vec2 vFinish;
`+i.fragmentShader.replace("#include <emissivemap_fragment>",`
          metalnessFactor = vFinish.x;
          roughnessFactor -= 0.66 * vFinish.x;
          float rim = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          totalEmissiveRadiance += diffuseColor.rgb * vFinish.y + vec3(0.055,0.14,0.16) * rim * rim * rim;
        `)};const n=new Gm(t,e);return n.add(...this.bones),n.bind(new xd(this.bones)),n.castShadow=!0,n.boundingSphere=new Bi(new k(0,1,0),1.55),n}}function U_(s,t,e){s.loft(t,jr,[[-105,78,55],[-76,158,100,0,-12],[-34,196,128,0,-17],[32,194,129,0,-10],[108,163,102],[128,146,98]],20),s.loft(t,Qo,[[41,198,139,0,-9,21],[89,182,120,0,-6,21]],20),s.loft(t,pi,[[47,200,141,0,-9,21],[78,191,131,0,-6,21]],20),s.pad(t,jn,0,65,132,47,29,10,5),s.pad(t,pi,0,65,141,35,19,8,4),s.pad(t,vn,0,65,150,21,6,3,3);for(const n of[-1,1])s.pad(t,rn,n*156,63+n*16,-58,56,57,57),s.pad(t,Qo,n*161,82+n*16,-56,58,20,61),s.pad(t,Np,n*170,64+n*16,-113,12,12,5),s.pad(t,jn,n*104,59+n*10,106,9,26,13);s.loft(e,jr,[[-47,161,105],[28,149,101],[79,139,99],[153,158,111],[226,178,126,0,6],[285,193,145,0,13],[338,206,132,0,4],[381,208,114,0,-2],[406,179,91],[438,83,67]],20);for(let n=0;n<3;n++){const i=[120,124,138][n],r=38+n*57,a=102+n*7;s.loft(e,rn,[[r-11,i-18,a,0,3,0,-24],[r,i,a+5,0,4,0,-27],[r+63,i+9,a+8,0,2,0,-29]],10,-1.25,1.25)}s.loft(e,rn,[[218,172,142,0,9,0,-37],[250,184,146,0,15,0,-19],[280,188,152,0,17],[325,202,145,0,6],[382,207,116]],20,-1.43,1.43);for(const n of[-1,1])s.loft(e,Or,[[246,10,10,n*35,160,n*8],[295,59,22,n*84,132,n*35],[358,66,27,n*108,96,n*23],[397,45,28,n*136,70]]),s.pad(e,Ts,n*110,341,124,48,8,8,15*n),s.pad(e,vn,n*93,337,134,29,5,6,9*n),s.pad(e,Or,n*113,302,-84,50,93,31);s.loft(e,Qo,[[0,23,8,126,70],[76,24,8,73,100],[150,25,8,18,123],[222,25,9,-34,159],[278,25,10,-73,162],[353,28,12,-121,119],[402,27,24,-152,64]],8),s.pad(e,jn,-42,231,169,31,29,8,18),s.pad(e,pi,-42,231,176,21,19,5,12),s.loft(e,pi,[[46,34,19,0,-98],[228,81,48,0,-116],[382,100,48,0,-110]]),s.pad(e,Ts,0,150,-147,9,59,12);for(let n=0;n<3;n++)s.pad(e,vn,0,115+n*38,-160,6,12,5);for(const[n,i,r]of[[96,jn,156],[84,rn,165],[69,vn,174],[56,pi,179],[33,Ts,186],[22,vn,191]])s.loft(e,i,Array.from({length:15},(a,o)=>{const l=yn*(o/14-.5);return[295+n*Oe(l),Math.max(1,n*ci(l)),7,0,-r]}),8);s.loft(e,jr,[[390,78,72],[530,69,64]],14),s.loft(e,Up,[[365,140,125,0,-8,26,-23],[417,157,135],[491,120,115]],20),s.loft(e,$a,[[371,145,137,0,0,-21,-21],[392,166,153,0,0,-37,-13],[414,177,152,-3,-3,-43,-5],[440,152,141,-6,-6,-29]],20),s.loft(e,12727313,[[406,172,149,-2,0,-21,-13],[411,174,155,-3,-2,-24,-10],[422,158,148,-7,0,-20]],20),s.loft(e,gl,[[404,159,144,-8,-9,41,-21],[422,169,160,-9,-6,40,-26],[451,154,154,-7,-5,28,-20],[471,135,134,-3,-1,23,-12]],20),s.loft(e,$a,[[432,166,155,-7,-4,33,-22],[449,159,157,-6,-3,30,-23],[480,135,140,-3,-2,22,-9],[489,112,113,-1,1,20,-8]],20),s.loft(e,gl,[[478,137,140,-3,-2,22,-10],[486,133,138,-3,-2,22,-10],[488,116,113,-2,0,17,-8]],20),s.pad(e,jn,-147,419,-77,42,41,28),s.pad(e,vn,-168,433,-83,19,21,23)}function F_(s,t){s.loft(t,pf,[[-142,23,35,0,62],[-131,47,66,0,43],[-108,72,91,0,20],[-81,87,108,0,9],[-37,104,118,0,2],[14,105,117,0,-2],[77,97,105,0,-8],[112,82,88,0,-9]],20,-yn,yn,.9),s.loft(t,pf,[[-69,8,8,0,118],[-61,17,15,0,124],[-53,12,14,0,127],[-5,9,6,0,117]],10),s.loft(t,[10175547,.04,.18],[[-98,10,5,0,111],[-91,27,6,0,113],[-87,16,5,0,113]],10),s.loft(t,Zi,[[-105,64,49,0,-55,0,29],[-39,106,92,0,-45,0,71],[20,117,129,0,-24,21,58],[88,110,125,0,-23,13,26],[132,85,96,0,-30],[155,44,49,0,-34],[160,12,19,0,-43]],20);function e(n,i,r,a){const o=new yp(new k(...n),new k(...i),new k(i[0]*.68,166,-95),new k(0,126,-151)),l=[];for(let c=0;c<=14;c++){const h=c/14,d=o.getPoint(h),u=o.getTangent(h),f=r*(.03+Math.min(1,h*6)*(1-.65*h**2));l.push([d.y,f,f*.68*u.y,d.x,d.z,0,-f*.68*u.z])}s.loft(t,a,l,8)}e([-95,-43,74],[-91,145,79],29,Zi),e([-94,29,75],[-58,173,124],33,Zi),e([-47,57,98],[9,188,118],30,tl),e([17,74,105],[45,164,109],30,Zi),e([99,-42,69],[106,144,81],25,Zi),e([76,29,87],[58,159,110],23,Zi),e([-84,-56,95],[-117,139,86],7,tl),e([-64,23,105],[-69,175,116],5,tl);for(const n of[-1,1])s.loft(t,Zi,[[-91-25*n,1,2,n*83,87],[-24,9,15,n*103,70],[46,18,19,n*95,55],[87,13,23,n*80,52]],8),s.pad(t,rn,n*111,-24,-2,22,50,40),s.pad(t,jn,n*128,-21,1,9,35,29),s.pad(t,vn,n*137,-20,5,6,21,18);s.loft(t,Zi,[[69,33,39,0,-129],[120,55,58,0,-139],[164,37,31,0,-139]]),s.loft(t,jn,[[111,54,53,0,-155],[149,54,56,0,-148]]),s.loft(t,vn,[[122,56,56,0,-156],[139,55,57,0,-154]]),s.loft(t,pi,[[-16,111,122,0,0,0,-26],[-9,119,137,0,0,0,-28],[27,119,133,0,0,0,-18],[39,108,117,0,0,0,-18]],24,-1.6,1.6),s.loft(t,Ts,[[-9,120,139,0,0,0,-20],[24,120,134,0,0,0,-16]],24,-1.32,1.32),s.loft(t,vn,[[8,121,141,0,0,0,-24],[21,121,138,0,0,0,-19]],24,-1.44,1.44)}function mf(s,t){const e=t>0?"right":"left",n=s.bone(e+"Arm"),i=s.bone(e+"Forearm",-Dp),r=s.bone(e+"Hand"),a=s.bone(e+"Thigh"),o=s.bone(e+"Shin",-Ip),l=s.bone(e+"Foot");s.loft([n,i],jr,[[60,32,36],[33,61,70],[-26,72,79],[-103,58,69],[-157,56,66],[-228,50,60],[-291,45,50],[-322,44,48],[-349,43,48],[-389,54,57],[-446,53,55],[-530,39,44],[-612,35,38],[-648,32,31]]),s.loft(n,rn,[[-107,60,74,t*10,0,-18*t],[-78,70,87,t*8,0,-22*t],[-8,78,96,t*3],[48,65,75],[68,34,41]],14),s.loft(n,t<0?Or:rn,[[-44,80,96,t*3,0,-31*t],[-12,84,99,t*3,0,-28*t],[42,72,84,0,0,-16*t],[72,39,52]],14),s.loft(n,t<0?jn:Np,[[-42,82,98,t*3,0,-30*t],[-33,84,99,t*3,0,-30*t]],14),s.loft(n,t<0?vn:Ts,[[-19,86,101,t*3,0,-29*t],[-2,86,101,t*3,0,-29*t]],9,t*1.35-1.31,t*1.35+1.31),s.loft(n,pi,[[-163,59,70],[-194,56,66]]),s.loft(n,t<0?$a:rn,[[-167,60,71],[-181,59,69]]),s.loft(i,rn,[[-370,48,54,0,0,18*t],[-402,62,67],[-489,55,56],[-566,43,48],[-589,40,43]]),s.loft(i,Or,[[-391,58,62,0,0,21*t],[-423,66,69],[-507,56,57,0,0,-13*t]],10,t*1.48-1.31,t*1.48+1.31);for(const c of[0,27])s.loft(i,c?jn:vn,[[-535-c,52,55],[-551-c,50,53]]);t<0&&(s.pad(i,jn,-52,-450,8,25,67,49),s.pad(i,Ts,-72,-450,8,10,53,36),s.pad(i,vn,-81,-450,8,5,36,24)),s.loft(r,pi,[[-62,28,40],[-39,48,57],[29,49,58],[58,30,42]],10);for(let c=0;c<3;c++)s.pad(r,rn,t*22,-32+c*23,19,25,10,39);s.pad(r,jr,-t*36,21,24,21,22,43),s.loft([a,o],jr,[[48,77,96],[-32,104,120,0,-6],[-125,101,114],[-202,91,106,0,6],[-320,71,79,0,9],[-403,59,66],[-444,61,66],[-473,56,61],[-522,61,69],[-602,69,82,0,-10],[-657,64,77,0,-15],[-771,46,52,0,-8],[-872,43,51]],14),s.loft(a,rn,[[-58,107,125,0,-4],[-196,96,112,0,4,39*t],[-318,73,82,0,8,21*t],[-365,66,75,0,3,5*t]],9,t*1.43-.79,t*1.43+.79),s.loft(a,Ts,[[-62,109,127],[-200,99,115],[-313,77,89]],4,t*.78-.09,t*.78+.09),s.loft(a,pi,[[-149,105,120,0,4,20*t],[-190,101,117,0,5,20*t]]),t>0&&(s.pad(a,Qo,92,-171,-6,36,73,65),s.pad(a,rn,110,-144,-6,23,38,67),s.pad(a,jn,133,-164,-9,7,17,17)),s.loft(o,rn,[[-397,44,25,0,58],[-433,62,43,0,45],[-486,57,36,0,47],[-532,32,23,0,50]]),s.pad(o,Or,0,-455,80,39,39,10,8*t),s.pad(o,vn,0,-438,91,25,5,3,6*t),s.loft(o,pi,[[-598,73,85,0,-11,0,41],[-649,70,82,0,-13],[-744,58,66,0,-7],[-821,51,58],[-904,57,58]]),s.loft(o,rn,[[-558,57,58,0,16,0,23],[-620,69,77],[-759,57,66],[-797,49,63,0,0,0,-26]],10,-1.44,1.44);for(const c of[-646,-728])s.loft(o,Or,[[c,71+(c+646)*.12,84+(c+646)*.12,0,-6,14*t],[c-17,70+(c+646)*.12,82+(c+646)*.12,0,-6,14*t]]);return s.loft(o,Ts,[[-782,57,62],[-804,56,62]]),s.loft(l,pi,[[-99,62,131,0,53],[-88,68,141,0,53],[-62,68,142,0,52],[-39,62,136,0,50],[12,51,66,0,-3],[43,47,52]],14,-yn,yn,.65),s.loft(l,rn,[[-70,69,88,0,111],[-47,65,79,0,114],[-26,55,65,0,100]],12),s.pad(l,vn,0,-45,-82,29,7,5),{s:t,upper:n,lower:i,hand:r,hip:a,shin:o,foot:l}}function O_(s){const t=s.chain("scarf",7,128),e=s.chain("ribbon",5,119),n=s.chain("ponytail",5,94);for(const i of[t,e]){const r=i===t,a=r?896:595,o=[],l=[];for(let c=0;c<=20;c++){const h=c/20,d=(r?88:51)*(.5+.55*Oe(yn*(h+.03))-.36*h**6),u=h**3*(r?72:-44);o.push([-h*a,d,9+6*(1-h),u,0,d*h*.4]),l.push([-h*a+d*h*.34,d*.15,6,u+d*.86])}s.loft(i,r?$a:Up,o,10),s.loft(i,r?gl:$a,l,6);for(const c of[13,15]){const[h,d,u,f]=o[c];s.loft(i,c===13?jn:gl,[[h,d+2,u+2,f,0,d*.5],[h-19,d+1,u+2,f,0,d*.5]],10)}}for(const i of[-1,0,1])s.loft(n,i===-1?tl:Zi,Array.from({length:15},(r,a)=>{const o=a/14,l=(.81+Oe(yn*1.13*o)*.51-o*.55)*(i===0?49:28);return[-o*(470-51*i**2),l,l*.94,i*(27+15*Oe(6*o))+37*o**2,14*i*ci(5*o)]}),9);return{scarf:t,short:e,pony:n}}function si(s,t,e,n,i){return s.set(e,n,i).applyQuaternion(t.quaternion).add(t.position)}class B_{root=new oe;right=new oe;left=new oe;body;hips;chest;head;marks;sides;cloth;direction=new k;pole=new k;point=new k;lastTime=-1;guard=0;constructor(){this.root.name="Liv",this.right.name="rightGrip",this.left.name="leftGrip";const t=new N_;this.hips=t.bone("pelvis"),this.chest=t.bone("chest"),this.head=t.bone("head"),U_(t,this.hips,this.chest),F_(t,this.head),this.sides=[mf(t,-1),mf(t,1)],this.cloth=O_(t),this.marks=[[103,289,145],[-64,156,107],[40,100,112]].map(([e,n,i],r)=>{const a=t.bone("mark"+r);return t.pad(a,8262688,e,n,i,32,11,9,14),t.pad(a,8262688,e-14,n-25,i,8,15,7),a}),this.body=t.sew(),this.root.add(this.body,this.right,this.left),this.pose({time:0})}dispose(){this.body.skeleton.dispose(),this.body.geometry.dispose(),this.body.material.dispose()}bend(t,e,n,i,r){const a=this.direction.subVectors(n,t.position),o=Math.max(.001,a.length());a.divideScalar(o);const l=this.pole.addScaledVector(a,-a.dot(this.pole)).normalize(),c=Math.max(1,o/(i+r-.002)),h=(o*o+(i*i-r*r)*c*c)/(2*o),d=Math.sqrt(Math.max(0,(i*c)**2-h**2));e.position.copy(t.position).addScaledVector(a,h).addScaledVector(l,d),t.quaternion.setFromUnitVectors(ff,a.subVectors(e.position,t.position).normalize()),e.quaternion.setFromUnitVectors(ff,a.subVectors(n,e.position).normalize()),t.scale.y=e.scale.y=c}pose(t){const{time:e,move:n=0,gait:i=e*12,strafe:r=0,forward:a=1,turn:o=0,weapon:l,strike:c=0,stab:h=0,recoil:d=0,reload:u=0,hit:f=0,dash:p=0,stains:x=0}=t,{chest:g,hips:m,head:v,right:y,left:_}=this,w=l==="katana",A=l&&!w,T=e-this.lastTime;this.lastTime=e;const C=this.guard=Ke(this.guard,t.block?1:0,T<=0||T>.25?1:1-Math.exp(-T*29)),M=Oe(e*2.45)*.8+Oe(e*5.2)*.2,S=Oe(e*1.73)*(1-n),P=n*(1-.78*p),D=Oe(i)*P,U=P*(.03*ci(i*2+.4)-.051),B=t.facingRight?1:-1,W=1-c,z=Gn(W,0,.16)*(1-Gn(W,.63,1)),G=B*Ke(1.32,-1.57,Gn(W,.16,.56)),j=Oe(yn*h)**2,rt=Oe(yn*u),at=t.tool??0,dt=Gn(at,0,.36)*(1-Gn(at,.46,.74)),Bt=Gn(at,.47,.76)*(1-Gn(at,.8,1)),Ht=.18*P*a+.51*p+Bt*.43-dt*.11+.16*j,ue=G*z*.39,pe=.19*p+.085*C+.066*z+.09*j+.084*Bt;m.position.set(S*.012-ci(i)*P*.024,.965+U-pe,-.035*C),m.rotation.set(.018+Ht*.23,-.19*D*a+r*P*.55+ue*.44-.36*o,.047*P*ci(i)-.027*S,"YXZ"),si(g.position,m,0,.105+M*.006,0),g.rotation.set(.043+Ht+M*.018-d*.135+C*.13-Math.abs(f)*.19,ue+(A?.29+.065*D*a:.19*D*a)+.13*o-.18*j+.11*r*P+.13*f+.24*dt-.19*Bt,.03*S-.053*P*ci(i)-.21*r*P+.29*f-.07*z*B,"YXZ"),si(v.position,g,0,.631,.031),v.rotation.set(-.027+.13*Ht+.17*rt+.32*Bt+.022*M,o*.36+ue*.26+.079*S-rt*.13,f*.24+.036*S-.09*P*r,"YXZ");for(let vt=0;vt<this.marks.length;vt++){const Ut=this.marks[vt];Ut.position.copy(g.position),Ut.quaternion.copy(g.quaternion),Ut.scale.setScalar(vt<x?1:0)}for(const{foot:vt,s:Ut,hip:Ft,shin:qt}of this.sides){const jt=Math.max(0,Ut*ci(i)),Vt=jt*jt*P,Se=Ut*D,L=(1-P)*(.086-C*.22),ke=.358*Se-.114*Vt+p*Ut*.37,re=Ut*(.149+.039*C+.04*P*Math.abs(r));vt.position.set(re+r*(.227*Se+Ut*.24*p),.1+(.209-.053*Se)*Vt+p*(Ut<0?.125:.013),a*ke+Ut*L-.11*Ut*Math.abs(r)*P),vt.rotation.set((.59-Se*.49)*Vt+(Ut<0?.66:0)*p,.105*Ut+.67*r*P-.31*o,0,"YXZ"),si(Ft.position,m,Ut*.104,0,0),this.pole.set(.15*Ut+.61*P*r,0,1),this.bend(Ft,qt,vt.position,Ip/1e3,.439)}const q=m.position.y-.965+M*.008,J=D*a;for(const{s:vt}of this.sides){const Ut=vt>0?y:_,Ft=-vt*J;Ut.position.set(vt*(.31+P*.044)-D*vt*r*.084,.858+q+.24*P+.14*Ft+.023*vt*S,.101+.333*Ft+.065*P+.024*S),Ut.rotation.set(.33-Ft*.28,.16*vt,-.1*vt,"YXZ")}if(t.tool!==void 0)y.position.set(.096+.131*dt,1.155+q+.494*dt-.21*Bt,.443-.22*dt+.19*Bt),y.rotation.set(-.66-1.25*dt+1.22*Bt,-.15+.29*dt,.08,"YXZ"),si(_.position,y,-.028,0,-.147),_.quaternion.copy(y.quaternion);else if(w){const vt=.19*J;y.position.set(.341,.954+q+.1*P-vt*.28,.239-vt),y.position.lerp(this.point.set(.124+.272*Oe(G),1.29+q+.16*B*Oe(G),.404+.196*ci(G)),z),y.position.lerp(this.point.set(.09,1.29+q,.763),j),y.rotation.set(Ke(Ke(.29+vt,-.32*B*Oe(G),z),-.07,j),Ke(.29,G,z)*(1-j),Ke(.16,-G*.42,z),"YXZ"),_.position.lerp(this.point.set(-.377+.146*Oe(G),1.184+q,.204-.24*ci(G)),z),_.position.lerp(this.point.set(-.34,1.31+q,-.12),j)}else if(A){const vt=t.profile,Ut=d*(vt?.recoil??.2),Ft=vt?.handY??1.18;y.position.set((vt?.handX??.22)*(1-.67*rt)+.015*D,Ft+q+.12*rt+Ut*.24,(vt?.handZ??.4)-.54*Ut-.105*rt+.031*P),y.rotation.set(-Ut-.52*rt+.013*M,-.59*rt,.81*rt,"YXZ");const qt=l==="pistol"?.035:l==="rocket"?.273:.207;si(_.position,y,-.068,0,qt);const jt=Gn(u,.06,.38)*(1-Gn(u,.48,.73)),Vt=Gn(u,.32,.66)*(1-Gn(u,.81,1));_.position.lerp(this.point.set(-.22,.94+q,.015),jt),si(this.point,y,-.036,-.175,.07),_.position.lerp(this.point,Vt),_.rotation.set(-.11,.2*rt,.64-.85*jt)}C>.001&&(_.position.lerp(this.point.set(-.015,1.41+q,.468),C),_.rotation.set(Ke(_.rotation.x,-.33,C),Ke(_.rotation.y,0,C),Ke(_.rotation.z,-.98,C),"YXZ"),y.position.lerp(this.point.set(.276,1.19+q,.424),C),y.rotation.set(Ke(y.rotation.x,-.86,C),Ke(y.rotation.y,-1.35,C),Ke(y.rotation.z,-.64,C),"YXZ"));const _t=t.tool!==void 0||A&&!u&&!C;for(const{s:vt,upper:Ut}of this.sides){const Ft=vt>0?y:_;si(Ut.position,g,vt*.222,.366,A&&vt<0?.054:.006);const qt=this.point.subVectors(Ut.position,Ft.position),jt=qt.length();jt>.668&&(qt.multiplyScalar(1-.668/jt),Ft.position.add(qt),_t&&(vt>0?_:y).position.add(qt))}for(const{s:vt,upper:Ut,lower:Ft,hand:qt}of this.sides){const jt=vt>0?y:_;qt.position.copy(jt.position),qt.quaternion.copy(jt.quaternion),this.pole.set(vt*(.49+.26*z),-.86,-.98),this.bend(Ut,Ft,jt.position,Dp/1e3,.321)}const zt=n*.76+.55*p,Mt=o+r*P*.94+ue*.69;si(this.cloth.scarf[0].position,g,-.129,.406,-.102),si(this.cloth.short[0].position,g,-.109,.417,-.116),si(this.cloth.pony[0].position,v,0,.132,-.169),this.flow(this.cloth.scarf,.128,e,T,zt,Mt,i),this.flow(this.cloth.short,.119,e+.31,T,zt,Mt,i),this.flow(this.cloth.pony,.094,e+.14,T,zt,Mt,i)}flow(t,e,n,i,r,a,o){const l=t===this.cloth.pony,c=t===this.cloth.short;for(let h=0;h<t.length;h++){const d=t[h],u=h/(t.length-1),f=Oe(6.7*n-u*6.4),p=Oe(o*2-u*5.3)*r,x=(l?.14:.45)+(l?1.73:.86)*(1-u)**3+r*(.49+u*.44)+(.07+.14*u)*f+.27*p,g=(l?-.27:c?-.13:.43)+a*(.18+u)+.26*Oe(3.1*n-u*5),m=.13*f+(c?.32:l?.16:-.11)-.19*u*a,v=i<0||i>.25?1:1-Math.exp(-i*(34-23*u));d.rotation.set(Ke(d.rotation.x,x,v),Ke(d.rotation.y,g,v),Ke(d.rotation.z,m,v),"YXZ"),h+1<t.length&&si(t[h+1].position,d,0,-e,0)}}}const ir=["grunt","shooter","brute","boss","wing"];function el(s){return Math.max(.67,s.radius*(s.kind==="boss"?1.78:1.91))}const Br=Math.PI*2,lr=[-1,1],Uo=Re.clamp,en=Re.smoothstep,Ei=Re.lerp,Ki=1775140,Ea=4405577,xl=15981741,Ps=14062936,cr={grunt:{dark:5774128,mid:12331574,edge:16735549,light:16751926},shooter:{dark:3678272,mid:9708899,edge:16666756,light:16733342},brute:{dark:3746873,mid:7947073,edge:15162663,light:16741916},boss:{dark:2367030,mid:7684183,edge:16295486,light:16767844},wing:{dark:1648196,mid:3627950,edge:6340586,light:8060927}};class Ci{points=[];colors=[];color=new nt;tri(t,e,n,i,r=0){this.points.push(...t,...e,...n);const{r:a,g:o,b:l}=this.color.setHex(i);for(let c=0;c<3;c++)this.colors.push(a,o,l,r)}loft(t,e,n=6,i=0){const r=t.map(([a,o,l,c=0,h=0])=>Array.from({length:n},(d,u)=>{const f=(u+.5)*Br/n;return[h+Math.sin(f)*o,a,c+Math.cos(f)*l]}));for(let a=1;a<r.length;a++){const o=r[a-1],l=r[a],c=typeof e=="number"?e:e[a-1];for(let h=0;h<n;h++){const d=(h+1)%n;t[a-1][1]&&this.tri(o[h],o[d],l[h],c,i),t[a][1]&&this.tri(l[h],o[d],l[d],c,i)}}}shard(t,e,n,i,r=0,a=.32){const o=new k(...e).sub(new k(...t)).normalize(),l=Math.abs(o.z)<.92?new k(0,0,1):new k(0,1,0),c=new k().crossVectors(o,l).normalize();l.crossVectors(c,o);const h=new k(...t).lerp(new k(...e),a),d=[l,c,l.clone().negate(),c.clone().negate()].map(u=>h.clone().addScaledVector(u,n).toArray());for(let u=0;u<4;u++)this.tri(t,d[(u+1)%4],d[u],i,r),this.tri(e,d[u],d[(u+1)%4],i,r)}geometry(){const t=new be;return t.setAttribute("position",new Xt(this.points,3)),t.setAttribute("color",new Xt(this.colors,4)),t.computeVertexNormals(),t}}function z_(s){const t=new Ci,{dark:e,mid:n,edge:i,light:r}=cr[s],a=s==="brute"||s==="boss",o=s==="shooter";t.loft([[-.09,0,0],[0,.22,.21],[.22,.31,.31,-.035],[.36,.23,.24,-.09],[o?.63:.45,0,0,a?-.15:-.35]],[e,e,n,i],8),t.loft([[-.05,0,0,.21],[.12,.235,.15,.18],[.25,.22,.13,.16],[.35,0,0,.17]],Ki);for(const l of lr){const c=a?i:xl;t.shard([0,.227,.298],[l*.3,.36,.1],.056,c,0,.55),t.shard([l*.19,.21,.235],[l*.105,-.05,.31],.053,c),o||t.shard([l*.017,.142,.35],[l*.19,.212,.292],.051,r,4.2,.59),s==="boss"?(t.shard([l*.14,.19,0],[l*.555,.54,-.05],.095,Ps),t.shard([l*.4,.39,-.035],[l*.42,.77,-.16],.069,r,.48),t.shard([l*.32,.36,0],[l*.24,.61,.035],.051,i)):a?t.shard([l*.15,.11,0],[l*.42,.4,.355],.115,xl):(o||s==="wing")&&t.shard([l*.19,.17,0],[l*.4,.61,-.41],.07,o?Ps:i)}return o&&t.shard([0,.023,.32],[0,.302,.328],.088,r,3,.49),t.shard([0,.25,.24],[0,o?.57:.435,-.07],.06,r,1.8,.44),t}function V_(s){const t=new Ci,{dark:e,mid:n,edge:i,light:r}=cr[s],a=s==="brute"||s==="boss",o=a?.57:.38;t.loft([[-.17,0,0],[-.08,.28,.21],[.09,.235,.19],[.39,o,.295],[.56,o*.92,.25],[.69,0,0]],[Ki,e,Ea,n,e],8),t.loft([[-.02,.288,.228],[.053,.272,.224]],Ps,8),t.loft([[.38,o*.8,.29],[.54,o*1.13,.337,-.034],[.65,.242,.26]],[e,n],8);for(const l of lr){if(t.shard([0,.24,.267],[l*o,.55,.116],.069,a?i:xl),t.shard([0,.28,-.28],[l*o,.6,-.21],.052,i,.41),a)for(let c=0;c<3;c++){const h=l*(.36+c*.114);t.shard([h*.7,.31,-.11],[h*1.34,1.02-c*.158,-.57+c*.11],.17,c===1?i:n,c===1?.4:0)}s==="shooter"&&(t.shard([l*.17,.38,-.17],[l*.62,.96,-.36],.104,i,.56),t.shard([l*.26,.35,-.13],[l*.64,.7,-.38],.082,Ps))}return t.shard([0,.13,.255],[0,.53,.326],.088,r,2.4,.61),t.shard([0,.105,-.203],[0,.59,-.366],.071,r,1.2,.71),t}function G_(s){const{dark:t,mid:e,edge:n}=cr[s],i=new Ci;for(let r=-2;r<=2;r++){const a=r*.14,o=[a-.081,0,Math.abs(a)*.42],l=[a+.081,0,Math.abs(a)*.42],c=[a*1.45-.109,-.65,-.16],h=[a*1.45+.109,-.65,-.16],d=[a*1.24,-.47,-.245],u=[a*1.98+.04,-1.17+Math.abs(r)%2*.28+r*.052,-.42];i.tri(o,l,d,e),i.tri(o,d,c,t),i.tri(l,h,d,e),i.tri(c,d,u,e),i.tri(d,h,u,Math.abs(r)===2?n:t)}return i}function H_(s){const t=new Ci,{dark:e,mid:n,edge:i,light:r}=cr.wing,a=[0,0,0],o=[s*.71,.25,.158],l=[[s*1.48,.18,.11],[s*1.32,.015,-.48],[s*1.03,-.14,-.87],[s*.58,-.12,-1.14],[s*.21,-.16,-.83]];t.shard(a,o,.111,e),t.shard(a,[s*.73,.34,.2],.053,r,.9);for(let c=0;c<l.length;c++){const h=l[c],d=c<=2?o:a;if(t.shard(d,h,.046,c%2?e:r,c%2?0:1.14),!c)continue;const u=l[c-1],f=[(h[0]+u[0])*.404,h[1]-.065,(h[2]+u[2])*.408];t.tri(d,f,u,c%2?i:n),t.tri(d,h,f,c%2?n:e)}return t.tri(a,o,l[2],n),t}function W_(){const s=new Ci;for(let t=0;t<16;t++){const e=t*Br/16,n=(i,r)=>[Math.sin(r)*i,Math.cos(r)*i,0];s.shard(n(.81,e),n(.81,e+.32),.046,cr.boss.light,2,.5),t%2===0&&s.shard(n(.72,e),n(1.02,e),.064,Ps)}return s}function X_(){const s=new Ci;s.loft([[-.48,0,0],[-.37,.099,.126],[-.085,.148,.166],[.049,0,0]],Ki);const t=new Ci;t.loft([[-.446,.08,.101],[-.185,.112,.12],[.013,.117,.139],[.09,0,0]],[Ki,Ea,Ps]),t.shard([0,-.28,.089],[0,.052,.11],.069,9532787,0,.69);const e=new Ci;e.loft([[-.083,.103,.205,.07],[0,.115,.239,.084],[.12,0,0]],[Ki,Ea]);const n=new Ci;n.loft([[-.426,0,0],[-.338,.088,.091],[-.105,.139,.15],[0,.188,.183],[.13,.128,.136],[.185,0,0]],[Ki,Ki,Ps,Ea,9597558]);const i=[!1,!0].map(r=>{const a=new Ci;a.loft([[-.49,0,0],[-.4,.116,.155],[-.32,.098,.113],[-.116,.155,.159],[-.066,.148,.156],[.062,0,0]],[Ea,Ki,r?10111283:8016469,Ps,Ki]);for(const o of[-1,0,1]){const l=o*.081;a.shard([l,-.34,.02],[l*1.39,o?-.593:-.677,.129],.045,r?cr.brute.light:xl,r?.5:0)}return r&&a.shard([0,-.36,-.09],[0,.08,-.25],.09,cr.brute.edge,.6),a});return{thigh:s,shin:t,foot:e,arm:n,claw:i[0],fist:i[1]}}function q_(){const s=new Ko({vertexColors:!0,side:Xe});return s.onBeforeCompile=t=>{t.vertexShader=`varying vec3 reaction;
`+t.vertexShader.replace("#include <color_vertex>","vColor = color; reaction = instanceColor;"),t.fragmentShader=`varying vec3 reaction;
`+t.fragmentShader.replace("#include <color_fragment>","diffuseColor.rgb *= vColor.rgb;").replace("#include <opaque_fragment>",`
        float vitality = 1.0 + min(0.0, reaction.r);
        outgoingLight += vColor.rgb * (0.16 + vColor.a * pow(vitality, 4.0));
        outgoingLight = outgoingLight * vitality + max(reaction, vec3(0.0));
        #include <opaque_fragment>
      `)},s}function Y_(s){const{thigh:t,shin:e,foot:n,arm:i,claw:r,fist:a}=X_();return{heads:ir.map(o=>s(o+"-head",z_(o))),chests:ir.map(o=>s(o+"-chest",V_(o))),cloth:ir.map(o=>o==="grunt"||o==="shooter"||o==="boss"?s(o+"-mantle",G_(o)):null),halo:s("halo",W_()),wings:lr.map(o=>s("wing-"+(o===-1?"left":"right"),H_(o))),thigh:s("thigh",t,2),shin:s("shin",e,2),foot:s("foot",n,2),arm:s("arm",i,2),claw:s("claw",r,2),fist:s("fist",a,2)}}class vl{hip=.785;pitch=0;twist=0;roll=0;nod=0;phase=0;stride=0;windup=0;strike=0;stagger=0;buckle=0;spread=0;flap=0;trailing=0;turn=0;side=1}class j_{generation=-1;hitGeneration=-1;elapsed=0;x=0;y=0;warning=0;release=1;impact=1;dx=0;dy=0;force=0;zone="core";pose=new vl;chest=new It;head=new It;arms=lr.map(()=>new It);shins=lr.map(()=>new It)}const bc=new vl,gf={physical:new nt(16768940),fire:new nt(16732180),ice:new nt(5693183),electric:new nt(10850047),poison:new nt(8775465)};class Z_{batches=[];models;material=q_();motion;captured=new WeakMap;falling=new vl;tint=new nt;base=new It;trunk=new It;upper=new It;lower=new It;detail=new It;scaled=new It;axis=new k;rotation=new cs;incline=new cs;euler=new Qn;position=new k;scale=new k;constructor(t,e){this.motion=Array.from({length:t},()=>new j_),this.models=Y_((n,i,r=1)=>{const a=r*(t+e),o=new Rn(i.geometry(),this.material,a);return o.name="foe-"+n,o.instanceMatrix.setUsage(Li),o.instanceColor=new Ah(new Float32Array(a*3),3),o.instanceColor.setUsage(Li),o.count=0,o.frustumCulled=!1,this.batches.push(o),o})}clear(){for(const t of this.motion)t.generation=t.hitGeneration=-1;for(const t of this.batches)t.count=0}dispose(){for(const t of this.batches)t.geometry.dispose();this.material.dispose()}contact(t,e){const n=this.motion[t.id],i=e.x<0?0:1,r=lr[i],a=t.kind==="boss"||t.kind==="brute";return e.y>1.4?(e.y-=1.41,e.z+=.028*Math.sign(e.z),e.applyMatrix4(n.head)):e.y<.65&&t.kind!=="wing"?(e.set(r*.04,e.y-.41,Math.sign(e.z)*.134),e.applyMatrix4(n.shins[i])):Math.abs(e.x)>.33?(e.set(r*.086,e.y-1.265,Math.sign(e.z)*.1),e.applyMatrix4(n.arms[i])):(e.y-=.785,a&&(e.x*=1.37),e.applyMatrix4(n.chest))}hit(t){if(t.targetId===void 0)return;const e=this.motion[t.targetId];if(!e||t.targetGeneration===void 0||t.targetGeneration<e.generation)return;e.hitGeneration=t.targetGeneration,e.zone=t.zone;const n=Math.hypot(t.dx,t.dy)||1;e.dx=t.dx/n,e.dy=t.dy/n,e.impact=0,e.force=Uo(.73+t.power*.011,.78,1.35)}capture(t,e){const n=e.targetId===void 0?void 0:this.motion[e.targetId],i=this.captured.get(t)??new vl;Object.assign(i,n&&n.generation===e.targetGeneration?n.pose:bc),this.captured.set(t,i)}live(t,e,n,i){const r=this.motion[t.id],a=r.pose,o=t.kind,l=el(t),c=o==="brute"||o==="boss",h=o==="wing",d=h||o==="shooter"||o==="boss",u=t.id*2.399+t.generation;r.generation!==t.generation&&(r.generation=t.generation,r.elapsed=n,r.x=t.x,r.y=t.y,r.hitGeneration!==t.generation&&(r.impact=1),r.release=1,r.warning=0,Object.assign(a,bc),a.phase=u%1,a.side=(t.id+t.generation)%2?1:-1);const f=n-r.elapsed;if(i>0&&f>0){r.elapsed=n;const S=Math.hypot(r.x-t.x,r.y-t.y)/l,P=!h&&!t.telegraph&&t.z<.06;P&&(a.phase=(a.phase+Math.min(f*3,S/1.38))%1);const D=P?Math.min(1,S/(f*.79)):0;a.stride=Ei(a.stride,D,1-Math.exp(-f*19)),r.x=t.x,r.y=t.y}r.impact+=i,r.release+=i,t.telegraph>0?(r.warning=Math.max(t.telegraph,r.warning),a.strike=1-en(t.telegraph,0,.062),a.windup=(.2+.8*en(1-t.telegraph/r.warning,0,.72))*(1-a.strike)):(r.warning>0&&(r.warning=0,r.release=.062),a.windup=0,a.strike=1-en(r.release,.109,c?.42:.31));const p=Math.cos(a.phase*Br)*a.stride,x=Math.sin(a.phase*Br)*a.stride,g=Math.sin(n*(c?2.7:4.2)+u),v=t.statusTime>0&&t.statusElement==="electric"?Math.sin(n*58+u):0,y=h?0:Math.min(1,t.z*3),w=r.force*(c?.62:1)*(1-en(r.impact,.052,.32))*(.38+.62*en(r.impact,0,.06)),A=r.dx*Math.sin(e)+r.dy*Math.cos(e),T=r.dx*Math.cos(e)-r.dy*Math.sin(e),C=a.side,M=Math.sin(r.impact*19)*(1-en(r.impact,.18,.4));a.stagger=w,a.buckle=r.zone==="leg"?w:0,a.spread=y*.43+w*.51,a.flap=Math.sin(n*13+u)*.91+.13+a.windup*.42-a.strike*.57,a.trailing=.23+a.stride*.32+g*.098+x*.085+y*.26,a.turn=n*.57+u,a.hip=(h?.38:.762)+g*.014+Math.abs(x)*.059-a.windup*.095-a.strike*.072-a.buckle*.19-w*.04,a.pitch=.08+a.stride*.18+g*.041-a.windup*.29+a.strike*(d?.32:.53)+A*w*.52-y*.43,a.twist=p*.23+C*(d?.09:.53)*(a.windup-a.strike)+C*M*(r.zone==="arm"?.56:.24),a.roll=x*.113+C*a.windup*.12-T*w*.58+v*.093+a.buckle*C*.24,a.nod=-.35-.74*a.pitch+A*w*(r.zone==="head"?.63:.21)+v*.19,this.tint.setRGB(.19*a.windup,.026*a.windup,0),t.statusTime>0&&this.tint.lerp(gf[t.statusElement],.23+.077*g),this.tint.addScalar(1.47*en(t.flash,0,.096)),this.position.set(t.x+r.dx*w*.125,t.z+l*(a.hip+v*.055),t.y+r.dy*w*.125),this.rotation.setFromEuler(this.euler.set(-y*.41,e,y*C*.24,"YXZ")),this.base.compose(this.position,this.rotation,this.scale.setScalar(l)),this.pose(ir.indexOf(o),a,null,r)}fallen(t,e,n){if(t.life<=0)return;const i=this.falling,r=this.captured.get(t)??bc,a=t.pose,o=(t.seed??0)%2?1:-1,l=t.facing??t.heading+Math.PI,c=a==="spin",h=a==="shock",d=a==="crush",u=a==="kneel",f=a==="split"&&n,p=u?.42:h?.33:0,g=(c?.61:d?.21:f?.36:.44)+p,m=en(e,0,.19),v=en(e,p,g),y=en(e,0,.072)*(1-en(e,.072,g)),_=h?Math.sin(e*88)*(1-v):0,w=Math.max(0,e-g),A=Math.max(0,w*(1.72-w*10)),T=d?0:c?5.38:u?0:1.87,C=Math.max(0,t.z+e*(T-9*e)),M=t.size*Math.min(1,t.life*2.6),S=c?o*5.64*(1-(1-Math.min(1,e/g))**2):o*v*.34,P=u||d?l:t.heading+(h?o*1.18:0),D=v*1.54-A*1.55+y*(c?.45:.12);i.side=r.side,i.phase=r.phase,i.hip=Ei(r.hip,u?.4:d?.47:.71,m),i.stride=r.stride*(1-m),i.windup=r.windup*(1-m),i.strike=r.strike*(1-m),i.pitch=r.pitch*(1-m)+y*(u||d?.46:-.44)+_*.15,i.twist=r.twist*(1-m)+o*y*(c?.93:.31),i.roll=r.roll*(1-m)+o*(.32*y+v*.073),i.nod=Ei(r.nod,.27*v,m)+y*(u?.74:-.52)+_*.34,i.buckle=Ei(r.buckle,u?1:.2,m),i.spread=Ei(r.spread,(d?1:.54)+y*.64+_*.26,m),i.stagger=Ei(r.stagger,y+v*.31,m),i.flap=Ei(r.flap,-.25+.36*Math.sin(e*26)*y,m),i.turn=r.turn+o*.83*m,i.trailing=Ei(r.trailing,.17+.62*y,m);const U=en(e,.05,.61)*.69,B=1.37*(1-en(e,.025,.143));if(this.tint.setScalar(B-U),h&&this.tint.lerp(gf.electric,Math.abs(_)*.81),this.position.set(t.x,C+M*(Ei(i.hip,.25,v)+A),t.y),this.axis.set(Math.cos(P),0,-Math.sin(P)),this.incline.setFromAxisAngle(this.axis,D),this.rotation.setFromEuler(this.euler.set(0,l+S+_*.16,0)).premultiply(this.incline),this.base.compose(this.position,this.rotation,this.scale.setScalar(M)),this.pose(t.kind,i,f?"lower":n?t.missing:null),f){this.axis.set(Math.cos(P),0,-Math.sin(P));const W=M*o*Math.min(1.16,e*3.2),z=Math.max(0,e*(3.4-e*6.7));this.position.x+=this.axis.x*W,this.position.y+=z,this.position.z+=this.axis.z*W,this.incline.setFromAxisAngle(this.axis,D+Br*en(e,0,.52)),this.rotation.setFromEuler(this.euler.set(0,l-o*v*1.29,0)).premultiply(this.incline),this.base.compose(this.position,this.rotation,this.scale.setScalar(M)),this.pose(t.kind,i,"upper")}}joint(t,e,n,i,r,a=0,o=0,l=0){t.makeRotationFromEuler(this.euler.set(a,o,l,"YXZ")),t.setPosition(n,i,r),t.premultiply(e)}draw(t,e,n=1,i=1){if(t.count>=t.instanceMatrix.count)return;const r=n===1&&i===1?e:this.scaled.copy(e).scale(this.scale.set(n,i,n));t.setMatrixAt(t.count,r),t.setColorAt(t.count++,this.tint)}support(t,e,n){const i=t.elements,r=Math.hypot(i[4],i[5],i[6]);if(i[13]-e*i[5]>=n*r)return;const a=Uo((n-i[13]/r)/e,-1,1);this.axis.set(i[6],0,-i[4]).normalize(),this.axis.lengthSq()<.5&&this.axis.set(1,0,0),this.scaled.makeRotationAxis(this.axis,Math.asin(a)-Math.asin(Uo(-i[5]/r,-1,1)));const o=i[12],l=i[13],c=i[14];t.premultiply(this.scaled).setPosition(o,l,c)}pose(t,e,n,i){const r=ir[t],a=r==="brute"||r==="boss",o=r==="wing",l=r==="shooter"||o||r==="boss",c=this.models;if(this.joint(this.trunk,this.base,0,0,0,e.pitch,e.twist,e.roll),n!=="lower"){i?.chest.copy(this.trunk),this.draw(c.chests[t],this.trunk);const h=c.cloth[t];h&&(this.joint(this.detail,this.trunk,0,.53,-.259,e.trailing,e.roll*.41,-e.roll),this.draw(h,this.detail,a?1.3:1,r==="shooter"?1.04:.83)),n!=="head"&&n!=="neck"&&(this.joint(this.detail,this.trunk,0,.625,.106,e.nod,-e.twist*.55,-e.roll*.42),i?.head.copy(this.detail),this.draw(c.heads[t],this.detail)),r==="boss"&&(this.joint(this.detail,this.trunk,0,.62,-.5,-.69,0,e.turn),this.draw(c.halo,this.detail,1+e.windup*.15,1+e.windup*.15))}for(let h=0;h<2;h++){const d=lr[h],u=d===e.side;if(o)this.joint(this.detail,this.trunk,d*.25,.46,-.102,e.flap*.29,d*.11,d*e.flap),this.draw(c.wings[h],this.detail);else if(n!=="upper"&&!(n==="leg"&&u)){const y=(e.phase+.5*h)%1,_=Math.max(0,(y-.5)*2),w=Math.sin(_*Math.PI),T=(y<.5?1-4*y:2*en(_,0,1)-1)*e.stride*.345+(u?1:-1)*(.061+e.strike*.19),C=e.hip-.085-e.stride*w*.179,M=Math.acos(Uo(Math.hypot(C,T)/.84,.02,1)),S=Math.atan2(-T,C)-M;this.joint(this.upper,this.base,d*(a?.248:.172),0,0,S+e.buckle*(u?.24:-.16),0,d*(.061+e.spread*(u?.55:.22))),i||this.support(this.upper,.42,.106),this.draw(c.thigh,this.upper,a?1.34:1),this.joint(this.lower,this.upper,0,-.42,0,M*2),i||this.support(this.lower,.42,.107),i?.shins[h].copy(this.lower),this.draw(c.shin,this.lower,a?1.4:1),this.joint(this.detail,this.lower,0,-.42,0,-S-2*M+w*e.stride*.39,d*.16),this.draw(c.foot,this.detail,a?1.31:1)}if(n==="lower"||n==="arm"&&u)continue;const f=d*Math.cos(e.phase*Br)*e.stride,p=l?-.87:r==="brute"?-2.05:u?1.29:-.54,x=l?-1.26:u||a?-1.94:.51,g=.11+.66*f+e.windup*p+e.strike*x-e.stagger*(u?.96:.49),m=(a?.33:.215)+e.spread+e.windup*(l?.79:.39);this.joint(this.upper,this.trunk,d*(a?.555:.391),.493,0,g,-d*e.strike*.24,d*m),i||this.support(this.upper,.36,.123),i?.arms[h].copy(this.upper),this.draw(c.arm,this.upper,a?1.39:1);const v=Ei(o?-1.14:-.77-.23*f,-.12,e.strike);this.joint(this.lower,this.upper,0,-.36,0,v-e.windup*.42,0,-d*.19),i||this.support(this.lower,.56,.085),this.draw(a?c.fist:c.claw,this.lower,a?1.74:1,a?1.17:1)}}}function $_(){const s=new be,t=[],e=[],n=[];for(let i=0;i<=36;i++){const r=i/36,a=(r-.5)*2.8,o=Math.sin(r*Math.PI)**.7;for(const[l,c]of[[.185,0],[.03,.48],[.016,1],[0,.9]]){const h=1-l*o;t.push(Math.sin(a)*h,0,Math.cos(a)*h),e.push(c*o,c*o,c*o)}if(i)for(let l=0;l<3;l++){const c=(i-1)*4+l;n.push(c,c+1,c+4,c+1,c+5,c+4)}}return s.setIndex(n),s.setAttribute("position",new Xt(t,3)),s.setAttribute("color",new Xt(e,3)),s}function K_(){const s=new Sd,t=[.66,.82,.64,.79,.71,.99,.69,.71,.52,.88,.72,.86,.57,.95,.63,.8];return t.forEach((e,n)=>{const i=n/t.length*Math.PI*2,r=Math.cos(i)*e,a=Math.sin(i)*e;n?s.lineTo(r,a):s.moveTo(r,a)}),s.closePath(),new Rl(s).rotateX(-Math.PI/2)}const va=16,xf=.112;class J_{positions=new He(new Float32Array(va*6),3).setUsage(Li);colors=new He(new Float32Array(va*6),3).setUsage(Li);age=new Float32Array(va);count=0;point=new k;mesh=new ne(new be,new Un({color:12320750,vertexColors:!0,transparent:!0,depthWrite:!1,side:Xe,blending:Kr}));constructor(){this.mesh.name="Liv · blade trail",this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=2;const t=this.mesh.geometry;t.setAttribute("position",this.positions),t.setAttribute("color",this.colors);const e=[];for(let n=0;n<(va-1)*2;n+=2)e.push(n,n+1,n+2,n+1,n+3,n+2);t.setIndex(e)}update(t,e,n){if(!(e<=0)){for(let i=0;i<this.count;i++)this.age[i]+=e;for(;this.count>0&&this.age[this.count-1]>xf;)this.count--;if(n){this.count=Math.min(va,this.count+1),this.positions.array.copyWithin(6,0,this.count*6-6),this.age.copyWithin(1,0,this.count-1),this.age[0]=0,t.updateWorldMatrix(!0,!1);for(let i=0;i<2;i++){const r=this.point.set(0,0,i?1.36:.59).applyMatrix4(t.matrixWorld);this.positions.setXYZ(i,r.x,r.y,r.z)}this.positions.needsUpdate=!0}if(this.mesh.visible=this.count>1,!!this.mesh.visible){for(let i=0;i<this.count;i++){const r=(1-this.age[i]/xf)**1.4;this.colors.setXYZ(i*2,0,0,0),this.colors.setXYZ(i*2+1,r,r,r)}this.colors.needsUpdate=!0,this.mesh.geometry.setDrawRange(0,(this.count-1)*6)}}}clear(t){t&&this.mesh.material.color.copy(t),this.count=0,this.mesh.visible=!1}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}}const oi=Math.PI*2,Fo=256,vf=2200,Cr=1100,Sc=32,xs={physical:new nt("#ffe3a2"),fire:new nt("#ff7a47"),ice:new nt("#79efff"),poison:new nt("#a5ef59"),electric:new nt("#a2a4ff"),enemy:new nt("#ff6d9d")},yf=new nt("#b35046"),Q_=new nt("#a29e82"),Pr=new nt("#c82943"),Oo=new nt("#ecfff3"),ri=new nt("#e95c50"),Bo=new nt("#9cdeff"),Fe=new nt("#ffd274"),Ta=new nt("#b38543"),tM=new nt("#ad4c35"),ya=new nt("#79858a"),kr=new nt("#9d9e89"),eM=new nt("#332628"),zo=new nt("#81f7c7"),Vo=new nt("#7bccff"),Lr=new nt("#9fa9ff"),ai=new nt("#ff9c5e"),Ua={prism:{length:1.28,width:.1,muzzle:.45,flash:2,recoil:.14,settle:5,handX:.3,handY:1.14,handZ:.3,casing:null},frost:{length:.82,width:.19,muzzle:.39,flash:3,recoil:.24,settle:7,handX:.27,handY:1.19,handZ:.4,casing:null},pistol:{length:.305,width:.078,muzzle:.32,flash:1,recoil:.17,settle:8.8,handX:.17,handY:1.24,handZ:.42,casing:Ta},shotgun:{length:.89,width:.115,muzzle:.65,flash:3,recoil:.44,settle:5.6,handX:.22,handY:1.22,handZ:.38,casing:tM},smg:{length:.56,width:.115,muzzle:.24,flash:1,recoil:.1,settle:15,handX:.27,handY:1.17,handZ:.42,casing:Ta},rifle:{length:1.09,width:.102,muzzle:.54,flash:2,recoil:.29,settle:6,handX:.21,handY:1.23,handZ:.38,casing:Ta},machineGun:{length:.81,width:.105,muzzle:.28,flash:1,recoil:.13,settle:11,handX:.22,handY:1.18,handZ:.4,casing:Ta},rocket:{length:1.19,width:.21,muzzle:.68,flash:2,recoil:.3,settle:4.1,handX:.29,handY:1.38,handZ:.19,casing:null}},nM=typeof matchMedia<"u"&&matchMedia("(pointer: coarse)").matches;function xi(s,t=.1,e=.75){return new Ee({color:s,metalness:t,roughness:e})}function ns(s){return new Un({color:s})}const Ae=new _i(1,1,1),ks=new aa(.7,0),_f=new Yr(.7,0),Ri=new Cs(.7),Ss=new Ds(.42,.55,1,7),zn=ns(16777215),Mf=new Un({color:132616,transparent:!0,opacity:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),Dr=new Un({color:16777215,transparent:!0,opacity:.28,depthWrite:!1,blending:Kr,side:Xe}),iM=new Un({color:16777215,transparent:!0,opacity:.31,depthWrite:!1});function Wt(s,t,e,n,i,r=0){const a=new ne(t,e);return a.position.set(...n),a.scale.set(...i),a.rotation.z=r,a.castShadow=!0,s.add(a),a}function sM(s){const t=new Sd;for(let e=0;e<s.length;e++){const[n,i]=s[e];e===0?t.moveTo(n,i):t.lineTo(n,i)}return t.closePath(),new Rl(t)}function $i(s,t,e=oi,n=0){return new eo(s,t,48,1,n,e).rotateX(-Math.PI/2)}function De(s,t,e){const n=new Rn(s,t,e);return n.count=0,n.frustumCulled=!1,n.instanceMatrix.setUsage(Li),n}function rM(){const s=new B_,t=xi(3688510,.21,.72),e=xi(1515296,.25,.78),n=xi(11437393,.22,.6),i=xi(11975602,.78,.29),r=ns(9043942),a=new oe;a.name="Liv · equipment",s.right.add(a);const o=new oe;o.name="katana",o.rotation.x=Math.PI/2,Wt(o,Ae,e,[0,.025,0],[.087,.4,.065]);for(const d of[-.16,.14,.19])Wt(o,Ae,n,[0,d,0],[.096,.036,.072],.09);Wt(o,Ss,n,[0,.25,0],[.23,.046,.14]);const l=sM([[-.037,.28],[-.036,1.17],[-.012,1.36],[.046,1.29],[.055,.28]]),c=i.clone();c.side=Xe,Wt(o,l,c,[0,0,0],[1,1,1]),Wt(o,Ae,ns(12976114),[.035,.8,0],[.027,1.04,.025]),a.add(o);const h=new Map;for(const d of Object.keys(Ua)){const u=new oe;u.name=d;const f=d==="pistol"?.73:.87;u.scale.set(f,f,1);const{length:p,width:x}=Ua[d],g=new oe;u.add(g),Wt(u,Ae,e,[0,-.045,.018],[.089,.214,.107],.08),Wt(u,Ae,t,[0,.08,p*.28],[x*1.29,x*1.55,p*.65]);const m=Wt(d==="pistol"?g:u,Ss,i,[0,.088,p*.73],[x,p*.63,x]);m.rotation.x=Math.PI/2;const v=new oe;if(u.add(v),d==="prism"||d==="frost"){const y=ns(d==="prism"?13599743:6418431);for(let _=0;_<5;_++)Wt(u,Ri,y,[0,.15,.13+p*_*.19],[.11,.12+_*.018,.14],.21);for(const _ of[-1,1])Wt(u,Ae,i,[_*x,.12,p*.65],[.05,.14,p*.86])}else if(d==="pistol")Wt(g,Ae,e,[0,.139,p*.35],[.114,.08,p*.84]),Wt(v,Ae,i,[0,-.151,.025],[.086,.035,.11]);else if(d==="shotgun"){const y=Wt(u,Ss,e,[0,.009,p*.69],[x*.7,p*.58,x*.7]);y.rotation.x=Math.PI/2,Wt(g,Ae,n,[0,.016,p*.62],[x*1.65,.105,.24]),Wt(u,ks,n,[0,.034,-.14],[.14,.14,.3]),Wt(v,Ae,i,[0,-.07,.19],[.09,.02,.13])}else if(d==="smg"||d==="rifle"){const y=d==="rifle",_=y?n:ns(16745815);Wt(u,ks,e,[0,.08,-.14],[.15,.18,y?.38:.23]),Wt(u,Ae,_,[0,.13,p*.55],[x*1.5,.08,p*.22]),Wt(v,Ae,e,[0,-.075,.19],[.106,.183,.13]),Wt(g,Ae,i,[0,.18,.1],[x,.065,.31]),y&&(Wt(u,Ss,e,[0,.25,.26],[.12,.36,.12]).rotation.x=Math.PI/2)}else if(d==="machineGun")Wt(u,Ae,i,[0,.195,.29],[.106,.032,.36]),Wt(u,ks,e,[0,.07,-.14],[.16,.16,.36]),Wt(v,Ae,e,[0,-.083,.18],[.115,.198,.12],.13),Wt(g,Ae,i,[.105,.132,.24],[.06,.044,.11]);else{for(const _ of[.13,.44,.82]){const w=Wt(u,Ss,e,[0,.085,_],[.29,.078,.29]);w.rotation.x=Math.PI/2}const y=Wt(v,Ri,r,[0,.1,-.16],[.16,.16,.31]);y.rotation.x=Math.PI/2,Wt(g,Ae,n,[0,.27,.33],[.14,.06,.25])}Wt(u,Ae,r,[0,.177,p*.18],[.049,.04,.084]),u.visible=!1,a.add(u),h.set(d,{model:u,action:g,magazine:v})}return{rig:s,weapon:a,sword:o,guns:h}}function aM(){const s=new oe,t=xi(10263426,.02,.95),e=xi(12827027,.02,.92),n=xi(4671294,.03,.94),i=ns(13172707);Wt(s,ks,t,[0,.26,0],[.41,.33,.68]),Wt(s,ks,e,[0,.4,.3],[.31,.27,.34]),Wt(s,Ri,n,[0,.36,.49],[.18,.15,.24]);for(const o of[-1,1]){Wt(s,Ri,n,[o*.105,.57,.3],[.115,.24,.11],o*-.26),Wt(s,Ae,i,[o*.09,.43,.455],[.049,.028,.016]);for(const l of[-1,1])Wt(s,Ss,n,[o*.12,.13,l*.21],[.082,.25,.082],l*.14)}const r=Wt(s,ks,e,[-.04,.29,-.48],[.2,.21,.5],.17),a=Wt(s,$i(.52,.59),Dr,[0,.11,0],[1,1,1]);return s.visible=!1,{pet:s,tail:r,aura:a}}class oM{effects={blood:1,density:nM?.63:1};root=new oe;hero=rM();companion=aM();heroShadow=new ne(new qa(.65,24).rotateX(-Math.PI/2),Mf);reticle=new oe;aimTip=new ne($i(.1,.13),ns(10548445));guard=new ne($i(.9,1.06,2.61,-Math.PI/2-1.305),Dr.clone());foes=new Z_(Fo,Sc);trail=new J_;light=new Fr(16750899,0,6);tools=new oe;pick=new oe;axe=new oe;hammer=new oe;stabbing=0;shadows=De(new qa(1,16).rotateX(-Math.PI/2),Mf,Fo+Sc);telegraphs=De($i(.92,1),zn,Fo);tellLines=De(Ae,zn,Fo);shots=De(new ml(1,7,4),zn,vf);bolts=De(new ml(1,7,4),zn,vf);loot=De(Ri,zn,500);sparks=De(_f,zn,Cr);splatter=De(Ri,zn,Cr);debris=De(ks,xi(10189686),Cr);stains=De(K_(),zn,Cr);rings=De($i(.86,1),Dr,Cr);cases=De(Ss,xi(16777215,.58,.51),160);flares=De(Ri,Dr,160);smoke=De(_f,iM,160);slashes=De($_(),new Un({vertexColors:!0,transparent:!0,opacity:.75,depthWrite:!1,blending:Kr,side:Xe}),80);auras=De($i(.965,1),Dr,48);streams=De(Ae,Dr,640);impacts=De(Ri,zn,360);contactPoint=new k;muzzle=new k;objectives=De($i(.87,1),zn,50);objectiveTicks=De($i(.98,1.035,oi/32),zn,120);objectiveCores=De(Ri,zn,50);batches=[...this.foes.batches,this.shadows,this.telegraphs,this.tellLines,this.shots,this.bolts,this.loot,this.sparks,this.splatter,this.debris,this.stains,this.rings,this.cases,this.flares,this.smoke,this.slashes,this.auras,this.streams,this.impacts,this.objectives,this.objectiveTicks,this.objectiveCores];fx=Array.from({length:Cr},()=>({active:!1,type:"spark",x:0,y:0,z:0,dx:0,dy:0,dz:0,life:0,duration:1,scale:1,rotation:0,color:new nt,blood:!1}));marks=Array.from({length:170},()=>({enemy:0,generation:0,angle:0,local:new k,cut:!1,scale:0,life:0,blood:!1}));fallen=Array.from({length:Sc},()=>({kind:0,life:0,x:0,y:0,z:0,vx:0,vy:0,heading:0,size:1,blood:!1,missing:null,scarX:0,scarY:0,scars:0,pose:"fall"}));nextFallen=0;lineDirection=new k;nextMark=0;tickBudget=0;matrix=new It;modelPosition=new k;modelScale=new k;modelRotation=new cs;leanRotation=new cs;right=new k(1,0,0);up=new k(0,1,0);color=new nt;nextFx=0;seen;seenTick=-1;strike=0;recoil=0;reloadDuration=1;hitTilt=0;dash=0;yaw=0;gait=0;move=0;velocityX=0;velocityY=0;previousTick;lastMotion;previousX=0;previousY=0;facingRight=!1;bloodSpots=0;lastWeapon="katana";constructor(t){this.root.add(this.hero.rig.root,this.companion.pet,this.heroShadow,this.reticle,this.guard,...this.batches),this.root.add(this.light,this.trail.mesh),this.hero.rig.right.add(this.tools),this.tools.name="Liv · tools",this.axe.name="axe",this.pick.name="pick",this.hammer.name="hammer",this.slashes.name="Slash",this.splatter.name="Splatter",this.stains.name="Ground marks",this.impacts.name="Contact marks",this.streams.name="Light streaks",this.flares.name="Impact light",this.tools.add(this.axe,this.pick,this.hammer),this.tools.visible=!1;const e=xi(9787188),n=xi(12241095,.58,.4);for(const i of[this.axe,this.pick,this.hammer])i.rotation.x=Math.PI/2,Wt(i,Ss,e,[0,.41,0],[.095,1.28,.095]),Wt(i,Ae,n,[0,1,0],[.23,.23,.28]);Wt(this.hammer,Ae,n,[0,1,0],[.28,.31,.55]),this.hammer.scale.setScalar(.73),Wt(this.axe,ks,n,[0,.99,.25],[.16,.41,.38]),Wt(this.axe,Ae,ns(15005416),[0,.98,.44],[.08,.41,.046]);for(const i of[-1,1])Wt(this.pick,Ri,n,[0,.9,i*.29],[.105,.14,.44]).rotation.x=i*.33;this.reticle.add(this.aimTip);for(let i=0;i<4;i++){const r=new ne($i(.15,.17,Math.PI*.14,i*Math.PI/2),ns(10548445));this.reticle.add(r)}this.guard.position.y=.09,this.guard.visible=!1,this.sparks.renderOrder=2,this.rings.renderOrder=1,this.flares.renderOrder=2,this.streams.renderOrder=2,this.telegraphs.renderOrder=2,this.stains.renderOrder=1,this.shots.renderOrder=3,this.bolts.renderOrder=3,this.heroShadow.position.y=.018,t.add(this.root)}clear(){this.seen=void 0,this.seenTick=-1,this.strike=0,this.stabbing=0,this.light.intensity=0,this.tools.visible=!1,this.recoil=0,this.hitTilt=0,this.dash=0,this.bloodSpots=0,this.foes.clear(),this.trail.clear(),this.gait=this.yaw=this.velocityX=this.velocityY=this.move=0,this.lastMotion=void 0,this.previousTick=void 0,this.facingRight=!1;for(const t of this.batches)t.count=0;for(const t of this.fx)t.active=!1;for(const t of this.marks)t.life=0;for(const t of this.fallen)t.life=0;this.hero.rig.root.visible=!1,this.companion.pet.visible=!1,this.heroShadow.visible=!1,this.guard.visible=!1,this.reticle.visible=!1}dispose(){this.clear(),this.root.removeFromParent();for(const t of this.batches)t.dispose();this.foes.dispose(),this.hero.rig.dispose(),this.trail.dispose()}draw(t,e,n,i,r,a,o,l,c,h=0){t.count!==t.instanceMatrix.count&&(this.modelPosition.set(e,i,n),this.modelScale.set(r,a,o),this.modelRotation.setFromAxisAngle(this.up,l),h&&this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.right,h)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),t.setMatrixAt(t.count,this.matrix),c&&t.setColorAt(t.count,c),t.count++)}drawLine(t,e,n,i,r,a,o,l){if(this.streams.count===this.streams.instanceMatrix.count)return;this.lineDirection.set(i-t,a-n,r-e);const c=this.lineDirection.length();c<.003||(this.modelPosition.set((t+i)*.5,(n+a)*.5,(e+r)*.5),this.modelScale.set(o,c,o),this.modelRotation.setFromUnitVectors(this.up,this.lineDirection.multiplyScalar(1/c)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),this.streams.setMatrixAt(this.streams.count,this.matrix),this.streams.setColorAt(this.streams.count,l),this.streams.count++)}poolFx(t,e,n,i,r,a,o,l,c,h,d=!1,u=Math.random()*oi){const f=this.fx[this.nextFx];this.nextFx=(this.nextFx+1)%this.fx.length,f.active=!0,f.type=t,f.x=e,f.y=n,f.z=i,f.dx=r,f.dy=a,f.dz=o,f.scale=c,f.life=l,f.duration=l,f.color.copy(h),f.rotation=u,f.blood=d}burst(t,e,n,i,r=!1,a=oi,o=t.x,l=t.y,c=t.z){const h=Math.min(this.tickBudget,Math.max(1,Math.round(e*this.effects.density)));this.tickBudget-=h;const d=Math.atan2(t.dy,t.dx);for(let u=0;u<h;u++){const f=d+(Math.random()-.5)*a,p=i*(.27+Math.random()*.73);this.poolFx("spark",o,l,Math.max(c,.18),Math.cos(f)*p,Math.sin(f)*p,p*(r?.08+Math.random()*.46:.33+Math.random()*.78),r?1.6:.17+Math.random()*.19,r?(.063+Math.random()*.095)*Math.sqrt(this.effects.blood):.042+Math.random()*.067,n,r)}}fire(t,e){const n=Ua[e];this.recoil=1;const i=n.handZ+n.length,r=t.x+t.dx*i+t.dy*n.handX,a=t.y+t.dy*i-t.dx*n.handX,o=n.handY+.1;this.light.position.set(r,o,a),this.light.color.copy(t.element==="physical"?Fe:xs[t.element]),this.light.intensity=n.muzzle*22,this.poolFx("muzzle",r,a,o,0,0,1,.064,n.muzzle*.75,Oo,!1,0),this.burst(t,e==="shotgun"?7:3,Fe,4,!1,.62,r,a,o);for(let l=0;l<n.flash;l++){const c=(l-(n.flash-1)/2)*.26;this.poolFx("muzzle",r,a,o,0,0,e==="rocket"?2:1,.105,n.muzzle,t.element==="physical"&&l===0?Fe:xs[t.element],!1,c)}if(n.casing){const l=n.handX+.11;this.poolFx("case",t.x+t.dy*l,t.y-t.dx*l,o,t.dy*2.8-t.dx*1.4,-t.dx*2.8-t.dy*1.4,2.4,2,e==="shotgun"?.13:.083,n.casing)}(e!=="machineGun"&&e!=="smg"||this.seenTick%3===0)&&this.poolFx("smoke",r,a,o,-t.dx*.24,-t.dy*.24,.75,.48,e==="rocket"?.47:e==="shotgun"?.28:.13,ya),e==="rocket"&&this.poolFx("smoke",t.x-t.dx*.45,t.y-t.dy*.45,o,-t.dx*4.1,-t.dy*4.1,.85,.75,.53,ya)}defeat(t,e,n,i){if(!t.enemyKind)return;const r=this.fallen[this.nextFallen];this.nextFallen=(this.nextFallen+1)%this.fallen.length;const a=((t.targetId??0)+e.tick)%3;r.pose=t.powerId==="meteor"&&t.zone==="core"?"crush":t.element==="electric"?"shock":n&&t.weapon==="katana"&&!t.powerId&&t.zone==="core"?"split":i||a===2?"spin":a===1?"kneel":"fall";const o=r.pose==="crush"?1.1:i?10.4:r.pose==="kneel"?1.1:t.weapon==="katana"?4.3:3.1,l=t.targetId===void 0?void 0:e.enemies[t.targetId];r.kind=ir.indexOf(t.enemyKind),r.life=2.9,r.x=r.scarX=t.x,r.y=r.scarY=t.y,r.z=Math.max(0,t.z-.7),r.vx=t.dx*o,r.vy=t.dy*o,r.heading=Math.atan2(t.dx,t.dy),r.facing=Math.atan2(e.player.x-r.x,e.player.y-r.y),r.seed=e.tick+(t.targetId??0),r.size=l&&l.generation===t.targetGeneration?el(l):.7,r.blood=n;const c=Math.hypot(t.x-e.player.x,t.y-e.player.y);r.missing=n&&!t.powerId&&t.zone!=="core"&&(t.weapon==="shotgun"&&c<5||t.weapon==="katana"&&t.zone==="head")?t.zone:null,r.missing==="head"&&t.weapon==="katana"&&(r.missing="neck"),r.pose==="split"&&(r.missing="lower"),r.scars=0,this.foes.capture(r,t)}impact(t,e){const n=t.type==="kill",i=t.enemyKind==="grunt"||t.enemyKind==="shooter",r=!t.powerId&&t.weapon!=="katana"&&t.weapon!=="enemy",a=t.powerId==="meteor"||!t.powerId&&(t.weapon==="rocket"||t.weapon==="shotgun"),o=t.weapon==="katana"&&!t.powerId,l=t.element==="physical"?o?zo:Fe:xs[t.element];if(n)this.defeat(t,e,i,a),this.poolFx("ring",t.x,t.y,.16,0,0,0,.32,a?1.56:1.09,l);else{const d=a?1.22:t.zone==="head"?1.06:.8,u=Math.atan2(t.dx,t.dy);this.poolFx("contact",t.x,t.y,t.z,t.dx,t.dy,o?1:0,.158,d,l,!1,u),this.foes.hit(t);const f=t.targetId===void 0?void 0:e.enemies[t.targetId];if(f?.active&&f.generation===t.targetGeneration){const p=this.marks[this.nextMark];this.nextMark=(this.nextMark+1)%this.marks.length,p.enemy=f.id,p.generation=f.generation;const x=Math.atan2(e.player.x-f.x,e.player.y-f.y),g=Math.atan2(t.x-f.x,t.y-f.y);p.angle=g-x;const m=Math.sin(p.angle),v=Math.abs(m)>.12?Math.sign(m):this.facingRight?1:-1,y=Math.cos(p.angle);switch(t.zone){case"head":p.local.set(m*.28,1.65,y*.29);break;case"leg":p.local.set(v*.2,.42,y*.17);break;case"arm":p.local.set(v*.46,1.2,y*.14);break;default:p.local.set(m*.36,1.18,y*.29)}p.cut=o,p.scale=(r?.145:.175)*Math.min(1.25,el(f)),p.life=r?4.8:2.4,p.blood=i}}if(t.element==="electric"&&!n&&this.poolFx("lightning",t.x,t.y,.14,t.dx,t.dy,0,.24,.92,Lr),t.element!=="physical"?this.burst(t,n?7:4,xs[t.element],a?6:3.6,!1,2.5):i?this.burst(t,n?7:r?3:5,l,n?6.7:4.8,!1,n?3.8:2.7):(this.burst(t,n?8:5,kr,5,!1,2.35),n||this.poolFx("smoke",t.x,t.y,t.z,0,0,.27,.29,.2,ya)),t.exitX!==void 0&&t.exitY!==void 0&&t.exitZ!==void 0&&(i&&this.effects.blood>0?this.burst(t,9*this.effects.blood,Pr,6.5,!0,.9,t.exitX,t.exitY,t.exitZ):this.burst(t,3,kr,3,!1,1.15,t.exitX,t.exitY,t.exitZ)),!i||this.effects.blood<=0)return;const c=(n?a?26:17:a?7:5)*this.effects.blood;if(this.burst(t,c,Pr,a?7.4:4.7,!0,t.powerId==="meteor"?oi:a?2.3:r?.89:1.65),n&&(t.zone==="head"||a||t.weapon==="katana")){const d=Math.ceil(this.effects.blood*(a?7:4));for(let u=0;u<d;u++){const f=Math.random()*4-2;this.poolFx("debris",t.x,t.y,t.z,t.dx*4+t.dy*f,t.dy*4-t.dx*f,Math.random()*4,3.8,.11+Math.random()*.17,u%2?Pr:yf,!0)}}if(!n)return;const h=Math.atan2(t.dx,t.dy);if(this.poolFx("stain",t.x,t.y,.031,0,0,0,12,.58*Math.sqrt(this.effects.blood),Pr,!0,h),a||!t.powerId&&t.weapon==="katana"){const d=t.zone==="head"?Q_:yf;this.poolFx("debris",t.x,t.y,t.z,t.dx*4.5,t.dy*4.5,3.2,5,.26,d,!0)}Math.hypot(t.x-e.player.x,t.y-e.player.y)<1.9&&(this.bloodSpots=Math.min(3,this.bloodSpots+1))}power(t){const e=Math.max(.8,t.power);switch(t.powerId){case"nova":case"rift":{const n=t.powerId==="nova"?Vo:Lr;this.poolFx("ring",t.x,t.y,.16,0,0,0,.58,e,n);for(let i=0;i<16;i++){const r=i/8*Math.PI;this.poolFx("debris",t.x+Math.cos(r)*e,t.y+Math.sin(r)*e,.25,-Math.cos(r)*4,-Math.sin(r)*4,3,.78,.22,n)}break}case"aura":this.poolFx("aura",t.x,t.y,.16,0,0,0,.68,e,zo),this.burst(t,10,zo,e);break;case"meteor":if(t.powerPhase==="cast"){this.poolFx("meteor",t.x,t.y,.15,0,0,0,.31,e,ai),this.poolFx("aura",t.x,t.y,.09,0,0,0,.39,e,ai);break}this.poolFx("ring",t.x,t.y,.23,0,0,0,.49,e,ai),this.light.position.set(t.x,1.6,t.y),this.light.color.copy(ai),this.light.intensity=64,this.poolFx("ring",t.x,t.y,.31,0,0,0,.63,e*1.52,Fe),this.poolFx("aura",t.x,t.y,.11,0,0,0,1.46,e*.57,ri),this.poolFx("flare",t.x,t.y,.46,0,0,0,.24,e*.54,Fe);for(let n=0;n<18;n++){const i=n*oi/18,r=Math.sin(i),a=Math.cos(i),o=e*(.37+Math.random()*.18);this.poolFx("debris",t.x+r*o,t.y+a*o,.1,0,0,0,6,.22+Math.random()*.2,kr),this.poolFx("debris",t.x,t.y,.36,r*3.3,a*3.3,2+Math.random()*5,1.85,.13+Math.random()*.18,n%3?kr:ai),this.poolFx("stain",t.x+r*o*.69,t.y+a*o*.69,.059,0,0,0,4,.28,n%2?ri:ai,!1,i)}this.poolFx("debris",t.x,t.y,.35,.8,.52,4.2,1.4,e*.16,kr),this.poolFx("smoke",t.x,t.y,.52,0,0,1.1,.82,e*.5,ya),this.burst(t,25,ai,7.6);break;case"waterfall":this.poolFx("waterfall",t.x,t.y,.21,t.dx,t.dy,0,.56,e,Vo),this.poolFx("ring",t.x,t.y,.18,0,0,0,.56,e,Vo),this.burst(t,16,Vo,5.7,!1,1.9);break;case"shock":case"lightning":this.poolFx("lightning",t.x,t.y,.12,t.dx,t.dy,0,.27,e,Lr),this.poolFx("ring",t.x,t.y,.11,0,0,0,.35,e,Lr),this.burst(t,10,Lr,5.8);break}}consume(t){if(!(this.seen===t&&this.seenTick===t.tick)){this.seen=t,this.seenTick=t.tick,this.tickBudget=Math.round(69*this.effects.density);for(const e of t.events)switch(e.type){case"rupture":this.poolFx("ring",e.x,e.y,.35,0,0,0,.4,e.power,ri),this.poolFx("flare",e.x,e.y,.47,0,0,.1,.24,1.22,ai),this.burst(e,27,ri,6.2);break;case"charge":this.poolFx("flare",e.x,e.y,1,0,0,0,.27,.87,Fe);for(let i=0;i<16;i++){const r=i*oi/16;this.poolFx("spark",e.x+Math.cos(r)*1.8,e.y+Math.sin(r)*1.8,.12,-Math.cos(r)*8,-Math.sin(r)*8,6,.24,.16,Fe)}break;case"surge":this.light.position.set(e.x,2,e.y),this.light.color.copy(Fe),this.light.intensity=74,this.poolFx("ring",e.x,e.y,.32,0,0,0,.64,e.power,Fe),this.poolFx("ring",e.x,e.y,.24,0,0,0,.45,e.power,Oo),this.poolFx("aura",e.x,e.y,.12,0,0,0,.54,e.power*.88,ai),this.burst(e,55,Fe,9);break;case"attack":{if(e.weapon==="enemy")break;if(this.stabbing=e.message==="stab"?1:0,e.weapon!=="katana")this.fire(e,e.weapon);else{this.strike=this.stabbing?0:1,this.facingRight=!this.facingRight,this.trail.clear(e.element==="physical"?zo:xs[e.element]);const i=Math.atan2(e.dx,e.dy);this.poolFx("slash",e.x,e.y,.62,0,0,this.facingRight?1:-1,.24,e.power>1?2.8:2.03,e.element==="physical"?Oo:xs[e.element],!1,i)}break}case"hit":case"kill":this.impact(e,t);break;case"power":this.power(e);break;case"reload":this.reloadDuration=e.power;break;case"parry":case"special":case"explosion":case"objective":{if(e.type==="special"&&e.weapon!=="enemy")if(e.weapon==="katana"){this.strike=1,this.facingRight=!this.facingRight,this.trail.clear(Fe);for(let r=0;r<e.power;r++)this.poolFx("slash",e.x,e.y,.5+.28*r,0,0,r%2?-1:1,.3+r*.06,3.6,Fe,!1,Math.atan2(e.dx,e.dy))}else this.fire(e,e.weapon);const i=e.type==="explosion"?ri:e.type==="parry"?Bo:Fe;this.burst(e,e.type==="explosion"?23:12,i,7),this.poolFx("ring",e.x,e.y,.11,0,0,0,.42,e.type==="explosion"?4.6:2.8,i);break}case"dash":{this.dash=1,this.burst(e,11,Bo,2.2);break}case"hurt":const n=e.dx*Math.cos(this.yaw)-e.dy*Math.sin(this.yaw);this.hitTilt=Math.sign(n)||(t.tick%2?1:-1),this.burst(e,9,ri,4);break}}}placeHero(t,e,n,i){const{rig:r}=this.hero;r.root.visible=this.heroShadow.visible=!0,r.root.position.set(t,n,e),r.root.rotation.y=this.yaw,this.heroShadow.position.set(t,.018,e),this.hero.weapon.visible=!!i,i&&this.setWeapon(i),this.tools.visible=!1}walk(t,e){const n=e-this.yaw,i=Math.atan2(Math.sin(n),Math.cos(n));this.yaw+=i*(1-Math.exp(-t*24));const r=Math.hypot(this.velocityX,this.velocityY);this.move+=(Math.min(r,1)-this.move)*(1-Math.exp(-t*17)),this.gait+=t*Math.min(16,5+this.move*8+Math.max(0,r-1)*2);const a=Math.sin(this.yaw),o=Math.cos(this.yaw);return{move:this.move,gait:this.gait,strafe:r>.01?(o*this.velocityX-a*this.velocityY)/r:0,forward:r>.01?(a*this.velocityX+o*this.velocityY)/r:0,turn:Re.clamp(i,-1,1)}}idle(t,e,n){this.yaw=Math.PI*.15,this.lastMotion=void 0,this.move=0,this.explore(t,e,n,0,0,!1)}explore(t,e,n,i,r,a){const o=this.lastMotion===void 0?.016666666666666666:Re.clamp(n-this.lastMotion,0,.085);this.lastMotion=n,this.companion.pet.visible=this.reticle.visible=this.guard.visible=!1,this.velocityX=i,this.velocityY=r;const l=this.walk(o,Math.hypot(i,r)>.02?Math.atan2(i,r):this.yaw),c=a?"katana":void 0;this.placeHero(t,e,0,c),this.hero.rig.pose({time:n,weapon:c,...l})}work(t,e,n){this.hero.rig.root.rotation.y=this.yaw=e,this.hero.weapon.visible=!1,this.tools.visible=!0,this.axe.visible=t==="axe",this.pick.visible=t==="pick",this.hammer.visible=t==="hammer",this.hero.rig.pose({time:this.lastMotion??0,tool:n%1,stains:this.effects.blood>0?this.bloodSpots:0}),this.trail.clear()}setWeapon(t){if(t!==this.lastWeapon){this.lastWeapon=t,this.hero.sword.visible=t==="katana";for(const[e,n]of this.hero.guns)n.model.visible=e===t}}animateHero(t,e){const n=t.player;if(this.previousTick!==t.tick){if(this.previousTick!==void 0&&t.tick>this.previousTick){const h=(t.tick-this.previousTick)/60;this.velocityX=(n.x-this.previousX)/(5.6*h),this.velocityY=(n.y-this.previousY)/(5.6*h)}else this.yaw=Math.atan2(n.aimX,n.aimY),this.velocityX=this.velocityY=0;this.previousTick=t.tick,this.previousX=n.x,this.previousY=n.y}this.lastMotion=t.elapsed;const i=n.weapon,r=i==="katana",a=r?void 0:Ua[i];this.strike=Math.max(0,this.strike-e*3.65),this.stabbing=Math.max(0,this.stabbing-e/.31),this.recoil*=Math.exp(-e*(a?.settle??9)),this.hitTilt*=Math.exp(-e*9),this.dash=Math.max(0,this.dash-e*5);const o=this.walk(e,Math.atan2(n.aimX,n.aimY));this.placeHero(n.x,n.y,n.z,i);const l=n.reloadTimer>0?Re.clamp(1-n.reloadTimer/Math.max(.001,this.reloadDuration),0,1):0;if(this.hero.rig.pose({time:t.elapsed,...o,weapon:i,profile:a,reload:l,recoil:this.recoil,dash:this.dash,strike:r?this.strike:0,facingRight:this.facingRight,stab:r?this.stabbing:0,hit:this.hitTilt,block:n.blocking,stains:this.effects.blood>0?this.bloodSpots:0}),this.trail.update(this.hero.rig.right,e,r&&this.strike>.36&&this.strike<.9),i!=="katana"){const h=this.hero.guns.get(i),d=Math.sin(l*Math.PI);this.hero.rig.right.localToWorld(this.muzzle.set(0,.076,Ua[i].length));const u=i==="shotgun"?Math.sin(Math.PI*Math.min(1,this.recoil*1.14))*.23:this.recoil*(i==="pistol"?.055:.035);h.action.position.z=-u,h.magazine.position.y=-d*(i==="machineGun"?.28:.19),h.magazine.position.z=-d*(i==="rocket"?.35:.09),h.magazine.rotation.z=d*.25}this.aimTip.visible=!r,this.reticle.visible=!0;const c=n.weapon==="katana"?1.48:2.4;this.reticle.position.set(n.x+n.aimX*c,.085,n.y+n.aimY*c),this.reticle.rotation.y=this.yaw,this.guard.visible=n.blocking,this.guard.rotation.y=this.yaw,this.guard.position.set(n.x,.093,n.y)}sync(t,e){this.consume(t),this.light.intensity*=Math.exp(-e*12),this.animateHero(t,e);for(const i of this.batches)i.count=0;for(const i of t.enemies){if(!i.active)continue;const r=ir.indexOf(i.kind),a=el(i),o=Math.atan2(t.player.x-i.x,t.player.y-i.y);if(this.foes.live(i,o,t.elapsed,e),i.statusTime>0&&i.statusElement==="electric"&&this.arcs(i,a,t.tick),this.draw(this.shadows,i.x,i.y,.016,a*.64,1,a*.57,o),i.telegraph>0){const l=Math.max(.8,i.radius*1.6)*(1+.08*Math.sin(t.elapsed*25));this.draw(this.telegraphs,i.x,i.y,.055,l,1,l,0,ri);const c=r===1?3.2:r===3?5.2:1.5,h=l+c*.5;this.color.copy(ri).multiplyScalar(.47+.44*Math.min(1,i.telegraph*3)),this.draw(this.tellLines,i.x+Math.sin(o)*h,i.y+Math.cos(o)*h,.058,.036,.012,c,o,this.color)}}for(const i of t.projectiles){if(!i.active)continue;const r=Math.atan2(i.vx,i.vy),a=i.friendly?xs[i.element]??Fe:xs.enemy,o=i.friendly?Math.max(.052,i.radius):Math.max(.105,i.radius*1.2),l=i.friendly?i.weapon==="rocket"?.48:i.weapon==="pistol"?.22:i.weapon==="machineGun"?.3:.13:o*1.52;if(this.draw(this.shots,i.x,i.y,i.z+.115,o,o*.8,l,r,a),this.color.copy(a).multiplyScalar(.57),i.friendly&&(i.weapon!=="shotgun"||i.id%3===0)){const c=Math.hypot(i.vx,i.vy)||1,h=i.weapon==="prism"?1.4:i.weapon==="rocket"?.78:i.weapon==="machineGun"?.54:.38;this.drawLine(i.x,i.y,i.z+.11,i.x-i.vx/c*h*1.4,i.y-i.vy/c*h*1.4,i.z+.11,i.weapon==="prism"?.088:.026,i.weapon==="rocket"?ai:a),i.weapon==="rocket"&&t.tick%2===0&&e>0&&this.poolFx("smoke",i.x,i.y,i.z,0,0,.55,.42,.23,ya);const d=i.x-i.vx/c*h,u=i.y-i.vy/c*h;this.draw(this.bolts,d,u,i.z+.115,o*.45,o*.45,l*1.7,r,this.color)}}for(const i of t.pickups){if(!i.active)continue;const r=i.kind==="xp"?Bo:i.kind==="health"?ri:Fe,a=i.kind==="xp"?.16:.25,o=.25+Math.sin(t.elapsed*4+i.id)*.065;this.draw(this.loot,i.x,i.y,o,a,a*1.4,a,i.id+t.elapsed,r)}if(t.rift){const{x:i,y:r,ticks:a,radius:o}=t.rift,l=o*(1-a/52);this.draw(this.telegraphs,i,r,.095,o,1,o,0,ri),this.draw(this.rings,i,r,.105,l,1,l,0,ri);for(let c=0;c<10;c++){const h=c*oi/10+t.elapsed*.9;this.draw(this.sparks,i+o*Math.sin(h),r+o*Math.cos(h),.2,.085,.25,.085,h,ai)}}for(const i of t.objectives){if(i.kind==="ore"&&!i.complete){this.draw(this.debris,i.x,i.y,.49,.95,.98,.85,.77,kr);for(let l=0;l<5;l++)this.draw(this.objectiveCores,i.x+Math.sin(l*1.25)*.37,i.y+Math.cos(l*1.25)*.37,.78,.13,.31,.16,l,Fe)}const r=i.complete?Bo:Fe,a=i.kind==="rune"?1.75:i.kind==="ore"?.93:1.4;this.color.copy(r).multiplyScalar(i.complete?.72:.36),this.draw(this.objectives,i.x,i.y,.06,a,1,a,t.elapsed*.2,this.color),this.draw(this.objectiveCores,i.x,i.y,.57+Math.sin(t.elapsed*2.5)*.15,.24,.68,.24,t.elapsed,r);const o=i.complete?24:Math.ceil(Math.min(1,i.progress/i.target)*24);for(let l=0;l<o;l++)this.draw(this.objectiveTicks,i.x,i.y,.067,a,1,a,-l*oi/24,r)}const n=t.pet;this.companion.pet.visible=!!n,n&&(this.companion.pet.position.set(n.x,n.z+Math.abs(Math.sin(t.elapsed*16))*.035,n.y),this.companion.pet.rotation.y=Math.atan2(t.player.x-n.x,t.player.y-n.y),this.companion.tail.rotation.y=Math.sin(t.elapsed*8)*.43,this.companion.aura.visible=n.flash>0),this.stepFallen(e),this.stepMarks(t,e),this.stepFx(e);for(const i of this.batches)i.count!==0&&(i.instanceMatrix.clearUpdateRanges(),i.instanceMatrix.addUpdateRange(0,i.count*16),i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.clearUpdateRanges(),i.instanceColor.addUpdateRange(0,i.count*3),i.instanceColor.needsUpdate=!0))}stepFallen(t){const e=Math.exp(-t*3.1);for(const n of this.fallen){if(n.life<=0||(n.life-=t,n.life<=0))continue;n.x+=n.vx*(1-e)/3.1,n.y+=n.vy*(1-e)/3.1,n.vx*=e,n.vy*=e;const i=2.9-n.life;this.foes.fallen(n,i,this.effects.blood>0);const r=n.size*Math.max(0,Math.min(1,n.life*2.6));this.draw(this.shadows,n.x,n.y,.015,r*.49,1,r*.69,n.heading),!(!n.blood||this.effects.blood<=0||n.scars>=13||Math.hypot(n.x-n.scarX,n.y-n.scarY)<.21)&&(n.scarX=n.x,n.scarY=n.y,n.scars++,this.poolFx("stain",n.x,n.y,.032,0,0,0,8.5,(.38-n.scars*.016)*this.effects.blood,Pr,!0,n.heading))}}stepMarks(t,e){for(const n of this.marks){if(n.life<=0)continue;n.life-=e;const i=t.enemies[n.enemy];if(!i?.active||i.generation!==n.generation){n.life=0;continue}if(n.life<=0)continue;const r=this.foes.contact(i,this.contactPoint.copy(n.local)),a=Math.atan2(t.player.x-i.x,t.player.y-i.y)+n.angle,o=n.scale*Math.min(1,n.life*2),l=n.cut?o*1.72:o,c=n.cut?o*.48:o,h=n.blood&&this.effects.blood>0?Pr:Ta;this.draw(this.impacts,r.x,r.z,r.y,l,c,o*.57,a,h),this.draw(this.impacts,r.x,r.z,r.y+o*.19,l*.77,c*.87,o*.68,a,eM)}}arcs(t,e,n){const i=Math.floor(n/3)+t.id*11;if(i%5>2)return;const r=this.foes.contact(t,this.contactPoint.set(0,1.14,0));let a=r.x,o=r.z,l=r.y+e*.69;this.color.copy(Lr).multiplyScalar(2.9*Math.min(1,t.statusTime*4));const c=this.effects.density<.8?4:6;for(let h=1;h<=c;h++){const d=h/c,u=i*1.9+(h%2?.7:-.5)+d*2.1,f=Math.sin(Math.PI*d)*(h%2?.72:.45)*e,p=r.x+Math.cos(u)*f,x=r.z+Math.sin(u)*f,g=r.y+e*(.69-1.46*d);this.drawLine(a,o,l,p,x,g,.047*e,this.color),a=p,o=x,l=g}}stepFx(t){for(const e of this.fx){if(!e.active)continue;if(e.life-=t,e.life<=0){e.active=!1;continue}const n=e.life/e.duration;if(e.blood&&this.effects.blood<=0){e.active=!1;continue}switch(e.type){case"contact":{const{x:i,y:r,z:a,rotation:o,scale:l}=e,c=e.dz>0,h=l*(1-n*.53),d=l*n;this.color.copy(e.color).multiplyScalar(3.2*n),this.draw(this.flares,i,r,a,d*.86,d*.95,d,o,this.color),this.draw(this.sparks,i,r,a,d*.11,d*.14,d*(c?1.53:.78),o+(c?1.27:0),Oo,.26);const u=c?4:5;for(let f=0;f<u;f++){const p=o+f*oi/u+.31,x=Math.sin(p)*h,g=Math.cos(p)*h,m=h*(f%2?.47:.22),v=1-n*.96;this.drawLine(i+x*v,r+g*v,a+m*v,i+x,r+g,a+m,.083*d,this.color)}break}case"debris":{(e.z>.11||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.11,e.z+e.dz*t),e.dz-=9*t,e.rotation+=t*13);const i=e.scale*Math.min(1,n*6);this.draw(this.debris,e.x,e.y,e.z,i,i*.78,i*1.18,e.rotation,e.color);break}case"spark":{const i=e.blood?15.6:9;if(e.x+=e.dx*t,e.y+=e.dy*t,e.z+=(e.dz-.5*i*t)*t,e.dz-=i*t,e.z<=.035&&e.dz<0){e.blood?(e.type="stain",e.duration=7+Math.random()*5,e.life=e.duration,e.z=.027+Math.random()*.006,e.rotation=Math.atan2(e.dx,e.dy),e.scale*=1.28):e.active=!1;break}const r=e.scale*(.32+n*.68),a=Math.hypot(e.dx,e.dy),o=Math.atan2(e.dx,e.dy);if(!e.blood){const l=Math.min(.078*n,e.duration-e.life);this.color.copy(e.color).multiplyScalar(2.4*n),this.drawLine(e.x,e.y,e.z,e.x-e.dx*l,e.y-e.dy*l,e.z-e.dz*l,r*.62,this.color)}this.draw(e.blood?this.splatter:this.sparks,e.x,e.y,e.z,r,r*.82,r*(e.blood?1+a*.44:1.52),o,e.color,-Math.atan2(e.dz,a));break}case"stain":{const i=1-.46*Math.exp(-19*(e.duration-e.life)),r=e.scale*i*Math.min(1,n*3);this.color.copy(e.color).multiplyScalar(.18+n*.39),this.draw(this.stains,e.x,e.y,e.z,r*.77,1,r*1.48,e.rotation,this.color);break}case"ring":{const i=e.scale*(1-n*.76);this.color.copy(e.color).multiplyScalar(n),this.draw(this.rings,e.x,e.y,e.z,i,1,i,e.rotation,this.color);break}case"case":{(e.z>.045||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.045,e.z+e.dz*t),e.dz-=12*t,e.rotation+=t*13,e.z<=.045&&e.dz<-1.12&&(e.dz*=-.29,e.dx*=.51,e.dy*=.51));const i=e.scale*Math.min(1,n*4);this.draw(this.cases,e.x,e.y,e.z,i*.55,i*.76,i*1.27,e.rotation,e.color);break}case"muzzle":case"flare":{const i=e.type==="muzzle";if(i&&this.lastWeapon==="katana")break;const r=e.scale*Math.min(1,n*1.8);this.color.copy(e.color).multiplyScalar(n*2.4),this.draw(this.flares,i?this.muzzle.x:e.x,i?this.muzzle.z:e.y,i?this.muzzle.y:e.z,r,r*.74,r*(1.45+e.dz),i?this.yaw+e.rotation:e.rotation,this.color);break}case"smoke":{e.x+=e.dx*t,e.y+=e.dy*t,e.z+=e.dz*t;const i=e.scale*(1.32-n*.58)*Math.min(1,n*2.5);this.color.copy(e.color).multiplyScalar(.49+n*.17),this.draw(this.smoke,e.x,e.y,e.z,i,i*.82,i,e.rotation+n,this.color);break}case"slash":{const i=e.rotation+(n-.61)*e.dz*.9,r=e.scale*(1.1-.27*n);this.color.copy(e.color).multiplyScalar(n*1.58),this.draw(this.slashes,e.x,e.y,e.z,r,1,r,i,this.color,-.084*e.dz);break}case"aura":{const i=e.scale*(1-.14*n),r=e.scale*(.43+.52*(1-n));this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.auras,e.x,e.y,e.z,i,1,i,0,this.color),this.draw(this.auras,e.x,e.y,e.z,r,1,r,0,this.color);break}case"meteor":{const i=e.scale*.2,r=.5+6.8*n,a=n*3;this.draw(this.debris,e.x+a,e.y-a,r,i,i,i,e.rotation+n*3,e.color);const o=e.x+a,l=e.y-a;this.draw(this.flares,o,l,r,i*1.5,i*1.7,i*1.5,0,Fe);const c=this.effects.density<.8?3:6;for(let h=0;h<c;h++){const d=h*oi/c+n*2.8,u=h?i*.64:0,f=Math.sin(d)*u,p=Math.cos(d)*u,x=h?.87+.45*Math.sin(h*3.8):1.65;this.color.copy(h%2?e.color:Fe).multiplyScalar(h?1.8:3.2),this.drawLine(o+f,l+p,r,o+f*1.2+x,l+p*1.2-x,r+x*2.27,i*(h?.135:.49),this.color)}break}case"waterfall":{const i=Math.atan2(e.dx,e.dy),r=1-n;this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.slashes,e.x,e.y,.32,e.scale,1,e.scale,i,this.color);const a=this.effects.density<.8?4:7;for(let o=0;o<a;o++){const l=(o/(a-1)-.5)*e.scale*1.42,c=e.x+Math.cos(i)*l+e.dx*r*1.1,h=e.y-Math.sin(i)*l+e.dy*r*1.1,d=(.45+Math.sin((o+1)*1.4)*.16)*e.scale*n;this.drawLine(c-e.dx*.4,h-e.dy*.4,d+.12,c,h,e.z,.085+n*.11,this.color)}break}case"lightning":{this.color.copy(e.color).multiplyScalar(Math.min(2.4,n*2.8));const i=Math.min(7.5,e.scale*2.1),r=5;let a=e.x,o=e.y,l=e.z;for(let c=1;c<=r;c++){const h=c===r?0:.61,d=e.x+Math.cos(e.rotation+c*6.25+n)*h,u=e.y+Math.sin(e.rotation+c*3.33+n)*h,f=e.z+i*c/r;this.drawLine(a,o,l,d,u,f,.035+n*.09,this.color),a=d,o=u,l=f}break}}}}}const we={prism:{damage:42,cadence:.44,magazine:8,reserve:80,reload:.86,velocity:47,pellets:1,spread:0},frost:{damage:17,cadence:.38,magazine:9,reserve:90,reload:.94,velocity:24,pellets:3,spread:.18},katana:{damage:31,cadence:.3,magazine:0,reserve:0,reload:0,velocity:0,pellets:0,spread:0},pistol:{damage:27,cadence:.2,magazine:12,reserve:108,reload:.72,velocity:36,pellets:1,spread:.025},smg:{damage:15,cadence:.095,magazine:24,reserve:192,reload:.68,velocity:37,pellets:1,spread:.1},shotgun:{damage:11,cadence:.52,magazine:5,reserve:48,reload:1.15,velocity:31,pellets:7,spread:.24},machineGun:{damage:16,cadence:.075,magazine:36,reserve:252,reload:1.24,velocity:40,pellets:1,spread:.13},rifle:{damage:29,cadence:.15,magazine:20,reserve:160,reload:.88,velocity:48,pellets:1,spread:.035},rocket:{damage:105,cadence:.76,magazine:2,reserve:18,reload:1.3,velocity:19,pellets:1,spread:.015}},wc=["aura","meteor","waterfall","lightning","rift","nova"],Td={katana:["Månskära","Himmelslyft","Fallande stjärna"],pistol:["Träffpunkt","Dubbelblick","Dödens öga"],smg:["Gnistsvärm","Blixtfläkt","Åskfront"],shotgun:["Stormkägla","Jordskred","Splitterstorm"],machineGun:["Korseld","Eldregn","Glödspiral"],rifle:["Gryningsstråle","Ljuslinje","Solstorm"],rocket:["Tvillingkomet","Eldvägg","Domedag"],prism:["Ljusspjut","Prisma","Solhjul"],frost:["Isfläkt","Polarnatt","Snöstorm"]},lM=[{id:"pistol",title:"Väktarpistol",description:"Snabba enkelskott. Specialen låser siktet på huvudhöjd.",rarity:"Common",kind:"manual"},{id:"smg",title:"Kulsprutepistol",description:"Snabba skott i tät följd. Specialen skickar ut en solfjäder av gnistor som ger elskada.",rarity:"Uncommon",kind:"manual"},{id:"shotgun",title:"Hagelgevär",description:"En bred salva på nära håll. Specialen slår undan en hel front.",rarity:"Uncommon",kind:"manual"},{id:"machineGun",title:"Kulspruta",description:"Snabb eldgivning. Ladda specialen för en spiral av eld.",rarity:"Rare",kind:"manual"},{id:"rifle",title:"Automatkarbin",description:"Träffsäkra skott med hög skada. Specialen skär genom flera fiender i rad.",rarity:"Rare",kind:"manual"},{id:"rocket",title:"Raketkastare",description:"Sprängskada i en cirkel. Specialen delar kometen.",rarity:"Epic",kind:"manual"},{id:"prism",title:"Prismalans",description:"En ljusstråle som bryter igenom fyra fiender och ger elskada.",rarity:"Epic",kind:"manual"},{id:"frost",title:"Rimfrost",description:"Tre isfragment i en solfjäder. Frusna fiender kan splittras.",rarity:"Rare",kind:"manual"}],cM=[{id:"rift",title:"Gravitationsbrunn",description:"Drar samman fiender kring en punkt. Kombinera med meteor.",rarity:"Epic",kind:"power"},{id:"nova",title:"Polstjärna",description:"En isring fryser fiender omkring dig. Blixtar förstärks av is.",rarity:"Epic",kind:"power"},{id:"vamp",title:"Livstråd",description:"Var sjätte besegrad fiende läker dig. +3 liv per rang.",rarity:"Rare",kind:"stat"},{id:"focus",title:"Nervimpuls",description:"Fyll specialmätaren 20 % snabbare per rang.",rarity:"Rare",kind:"stat"},{id:"thorns",title:"Spegelsköld",description:"Tajmade blockeringar sänder ut en skadevåg.",rarity:"Epic",kind:"stat"}],bf=[{id:"aura",title:"Runvakt",description:"Pulser nära dig skadar fiender. Större radie och skada per nivå. Nivå 3 får elektriska pulser.",rarity:"Uncommon",kind:"power"},{id:"meteor",title:"Meteorregn",description:"En meteor faller vid en fiende, spränger ytan och antänder fiender i närheten.",rarity:"Epic",kind:"power"},{id:"waterfall",title:"Vattenfall",description:"En våg går mot närmaste hot, skjuter bort fiender och kyler dem.",rarity:"Rare",kind:"power"},{id:"lightning",title:"Kedjeblixt",description:"Blixtar hoppar mellan fiender. Fler mål och starkare urladdning per nivå.",rarity:"Rare",kind:"power"},{id:"shock",title:"Shock",description:"Elektriska träffar slår en båge till närliggande fiender. Var tredje manuell träff kan också utlösa den.",rarity:"Epic",kind:"weapon"},{id:"electric-shot",title:"Elprojektil",description:"Fysiska skott blir elektriska. Uppgraderingar höjer elskadan, och nivå 3 låter skott penetera.",rarity:"Rare",kind:"weapon"},{id:"edge",title:"Skärpa",description:"+18 % vapenskada. Nivå 3 ger genomborrande eld och längre katanasvep.",rarity:"Uncommon",kind:"weapon"},{id:"tempo",title:"Stridstempo",description:"+13 % attackhastighet. Nivå 3 ger snabbare omladdning.",rarity:"Uncommon",kind:"stat"},{id:"stride",title:"Fassteg",description:"+9 % rörelsefart och kortare dashcooldown.",rarity:"Common",kind:"stat"},{id:"vital",title:"Livskärna",description:"+18 maxhälsa och återställ 24 hälsa.",rarity:"Common",kind:"stat"},{id:"field",title:"Resonansfält",description:"Plocka upp fynd längre bort. Nivå 3 laddar eld med elektricitet.",rarity:"Uncommon",kind:"stat"},{id:"stock",title:"Fältförråd",description:"Fyll på ammunition och öka specialens skadebonus.",rarity:"Rare",kind:"weapon"}],Go={wing:{radius:.41,health:36,move:3.3,damage:8,xp:13},grunt:{radius:.45,health:44,move:2.15,damage:13,xp:8},shooter:{radius:.45,health:39,move:1.45,damage:11,xp:11},brute:{radius:.72,health:135,move:1.34,damage:25,xp:17},boss:{radius:1.28,health:860,move:1.75,damage:28,xp:140}},Kt=1/60,Ho=2*Math.PI,hM=new Set([1,2,4,5,7,10]),di=11.5,Yn=27,Sf=240;function vs(s,t,e){return Math.max(t,Math.min(e,s))}function We(s,t){return Number.isFinite(s)?s:t}function Ec(s,t,e,n,i,r,a){const o=s-i,l=t-r,c=o*o+l*l-a*a;if(c<=0)return 0;const h=e*e+n*n,d=o*e+l*n;if(h===0||d>0)return 1/0;const u=d*d-h*c;if(u<0)return 1/0;const f=(-d-Math.sqrt(u))/h;return f<=1?f:1/0}function dM(s){return{id:s,generation:0,active:!1,x:0,y:0,z:0,radius:0,health:0,maxHealth:0,kind:"grunt",flash:0,telegraph:0,attackTimer:0,liftSpeed:0,knockX:0,knockY:0,statusTime:0,statusElement:"physical"}}function uM(s){return{id:s,active:!1,x:0,y:0,z:0,vx:0,vy:0,radius:0,friendly:!1,weapon:"enemy",element:"physical",damage:0,life:0,hitsRemaining:0,previousTarget:-1}}function fM(s){return{id:s,active:!1,x:0,y:0,kind:"xp",value:0}}class Fp{player;pet;enemies=Array.from({length:256},(t,e)=>dM(e));projectiles=Array.from({length:2048},(t,e)=>uM(e));pickups=Array.from({length:256},(t,e)=>fM(e));events=[];objectives;securedLoot={scrap:0,ore:0,essence:0};cardLevels={};loadout;expedition;discoveries;bonuses;skills;favorite;rift=null;nextRift=1800;surgeTicks=0;stabTick=0;stabX=0;stabY=0;kills=0;wingKills=0;charge=0;get specialTier(){return Math.min(3,Math.floor(this.charge/4))}get readiness(){const t=we[this.currentWeapon];return vs(1-(this.player.reloadTimer>0?this.player.reloadTimer/t.reload:this.attackTimer/t.cadence),0,1)}powerLevels;stage;endless;duration;pursuit;perimeter;arenaRadius;status="active";endReason=null;phase=1;tick=0;score=0;combo=0;multiplier=1;level=1;xp=0;xpRequired=24;cardChoices=[];randomState;bladeElement;ammo;trainingOpening;traceScenery;activePowerLevels;nextPowerTick={aura:46,meteor:12,waterfall:30,lightning:19,rift:33,nova:25};arcTargets=new Set;meteorImpact=null;shockSource=null;nextShockTick=0;shockCharge=0;baseElement;baseMoveSpeed;baseDamage;baseAttackSpeed;baseDashMultiplier;magazines;reserves;eventPool=[];enemyFree=this.enemies.map(t=>t.id).reverse();projectileFree=this.projectiles.map(t=>t.id).reverse();pickupFree=this.pickups.map(t=>t.id).reverse();activeEnemies=[];activeProjectiles=[];activePickups=[];spawnTimer=0;fieldTicks=0;nextTrainingWindup=0;trainingRecoveryDropped=!1;attackTimer=0;chainTimer=0;lastSource="";parryTimer=0;counterTimer=0;dashTimer=0;dashVX=0;dashVY=0;moveVX=0;moveVY=0;petTimer=0;bossSpawned=!1;bossExposed=0;heldDash=!1;heldSpecial=!1;heldBlock=!1;heldReload=!1;heldSwap=!1;katanaChain=0;lastObjectiveTick=-1;runeDamage=0;runeMove=0;constructor(t={}){this.randomState=(t.seed??732123)>>>0||732123,this.stage=vs(Math.floor(We(t.stage??1,1)),1,3),this.perimeter=t.perimeter===!0,this.pursuit=!this.perimeter&&t.pursuit===!0,this.arenaRadius=this.perimeter?Yn:this.pursuit?55:28,this.endless=!this.perimeter&&t.endless===!0,this.duration=this.perimeter||this.pursuit?1/0:Math.max(3,We(t.duration??900,900)),this.expedition=this.perimeter||this.pursuit||t.expedition===!0,this.discoveries=t.discoveries??[],this.favorite=t.favorite,this.bonuses=t.bonuses??{},this.skills=t.skills??[],this.trainingOpening=t.trainingOpening===!0&&!this.endless&&!this.perimeter,this.trainingOpening?this.xpRequired=12:this.expedition&&(this.xpRequired=16);const e=this.expedition?"katana":t.primary??t.loadout?.[0]??"katana",n=t.secondary??(e==="pistol"?"katana":"pistol"),i=t.loadout?[e,...t.loadout,n]:[e,n,"shotgun"];this.loadout=this.expedition?["katana"]:[...new Set(i)],this.bladeElement=t.bladeElement,this.ammo=t.ammo??"standard",this.traceScenery=t.traceScenery,this.activePowerLevels={aura:this.normalizePowerLevel(t.autoPowers?.aura??(this.expedition?0:1)),meteor:this.normalizePowerLevel(t.autoPowers?.meteor??0),waterfall:this.normalizePowerLevel(t.autoPowers?.waterfall??0),rift:this.normalizePowerLevel(t.autoPowers?.rift??0),nova:this.normalizePowerLevel(t.autoPowers?.nova??0),lightning:this.normalizePowerLevel(t.autoPowers?.lightning??0)},this.powerLevels=this.activePowerLevels;for(const o of wc)this.powerLevels[o]>0&&(this.cardLevels[o]=this.powerLevels[o]);this.baseElement=t.element??"physical",this.baseMoveSpeed=Math.max(0,We(t.moveSpeed??5.2,5.2)),this.baseDamage=Math.max(0,We(t.damageMultiplier??1,1)),this.baseAttackSpeed=Math.max(.1,We(t.attackSpeed??1,1)),this.baseDashMultiplier=vs(We(t.dashMultiplier??1,1),.4,2.2),this.pet=t.pet?{x:-.75,y:.65,z:.18,flash:0}:null,this.magazines={katana:we.katana.magazine,pistol:we.pistol.magazine,smg:we.smg.magazine,shotgun:we.shotgun.magazine,machineGun:we.machineGun.magazine,rifle:we.rifle.magazine,rocket:we.rocket.magazine,prism:we.prism.magazine,frost:we.frost.magazine},this.reserves={katana:we.katana.reserve,pistol:we.pistol.reserve,smg:we.smg.reserve,shotgun:we.shotgun.reserve,machineGun:we.machineGun.reserve,rifle:we.rifle.reserve,rocket:we.rocket.reserve,prism:we.prism.reserve,frost:we.frost.reserve};for(const o of Object.keys(this.bonuses))this.magazines[o]+=this.bonuses[o]?.magazine??0;const r=Math.max(1,We(t.maxHealth??100,100));if(this.player={x:0,y:0,z:0,health:r,maxHealth:r,aimX:1,aimY:0,radius:.38,guard:70,maxGuard:70,dashCooldown:0,specialCooldown:0,invulnerable:0,magazine:this.magazines[e],maxMagazine:this.magazines[e],reserve:this.reserves[e],reloadTimer:0,weapon:e,blocking:!1},this.perimeter||this.pursuit){this.objectives=[];return}const a=[["Runsten","Kalkåder","Tidsrelä"],["Prismasten","Glasmalm","Spegelrelä"],["Ekosten","Isotopåder","Ankarrelä"]][this.stage-1]??["Runsten","Kalkåder","Tidsrelä"];this.objectives=[{id:"rune",label:a[0]??"Runsten",kind:"rune",x:-7,y:-4,progress:0,target:126,complete:!1},{id:"ore",label:a[1]??"Malm",kind:"ore",x:8,y:4,progress:0,target:72,complete:!1},{id:"relay",label:a[2]??"Relä",kind:"relay",x:4,y:-11,progress:0,target:162,complete:!1}]}get elapsed(){return this.tick/60}get synergy(){return this.powerLevels.lightning>=3&&this.powerLevels.waterfall>=3}get currentWeapon(){return this.player.weapon}get inCamp(){return this.perimeter&&Math.hypot(this.player.x,this.player.y)<=di}get inTrainingOpening(){return this.trainingOpening&&this.elapsed<12}step(t){if(this.events.length=0,this.status==="surge"){if(this.tick++,this.surgeTicks++,this.surgeTicks===13&&this.shockwave(5.4,22+this.level*2),this.surgeTicks>13){for(const n of this.activeEnemies)n.x+=n.knockX*Kt,n.y+=n.knockY*Kt,n.knockX*=.9,n.knockY*=.9;this.perimeter&&this.boundFieldEnemies()}this.surgeTicks>=54&&this.openCards();return}if(this.status!=="active")return;this.tick+=1,this.advanceTimers(),this.updateAim(t),t.swap&&!this.heldSwap&&this.swap(),this.updateGuard(!!t.block),t.dash&&!this.heldDash&&this.startDash(t),this.updateMovement(t);const e=!this.perimeter||this.updatePerimeter();this.stabTick>0&&this.stabTick<=this.tick&&(this.stabTick=this.tick,this.emit("attack",this.player.x,this.player.y,1,2,this.stabX,this.stabY,"katana","electric","head",void 0,"stab"),this.swing(82*this.damageScale,!1,!0,this.stabX,this.stabY),this.stabTick=0),t.reload&&!this.heldReload&&this.startReload(),e&&!this.player.blocking&&(t.special&&!this.heldSpecial&&this.special(t),t.attack&&this.attack()),this.heldDash=!!t.dash,this.heldSpecial=!!t.special,this.heldBlock=!!t.block,this.heldReload=!!t.reload,this.heldSwap=!!t.swap,t.interact&&this.interact(),this.pursuit?(this.tick===1&&(this.spawnEnemy("grunt",3.3),this.spawnEnemy("grunt",4),this.spawnEnemy("grunt",4.4)),this.phase<3&&this.player.y>=12+16*(this.phase-1)&&(this.phase++,this.spawnEnemy("grunt",5),this.spawnEnemy("grunt",6))):this.perimeter||(this.updatePacing(),this.expedition&&this.updateRift()),this.status==="active"&&(this.updateEnemies(),this.perimeter&&this.boundFieldEnemies(),this.status==="active"&&(this.updateProjectiles(),this.status==="active"&&(e&&this.updatePowers(),this.status==="active"&&(this.updatePickups(),this.pet&&this.updatePet(this.pet),!this.endless&&this.status==="active"&&this.elapsed>=this.duration&&(this.endReason="timeout",this.status="dead"),this.status==="active"&&this.xp>=this.xpRequired&&(this.expedition?(this.status="surge",this.surgeTicks=0,this.player.invulnerable=1,this.emit("charge",this.player.x,this.player.y,.2,this.level+1)):this.openCards())))))}chooseCard(t){if(this.status!=="cards")return!1;const e=this.cardChoices.find(n=>n.id===t);if(!e)return!1;this.cardLevels[t]=e.nextLevel;for(const n of wc)n===t&&(this.activePowerLevels[n]=e.nextLevel);if(e.kind==="manual"){const n=t;this.loadout.includes(n)?this.refillAmmo(.28):this.loadout.push(n),this.equip(n)}return t==="vital"&&(this.player.maxHealth+=18,this.player.health=Math.min(this.player.maxHealth,this.player.health+24)),t==="stock"&&this.refillAmmo(.32),this.cardChoices=[],this.status="active",!0}interact(){if(this.status!=="active"||this.lastObjectiveTick===this.tick)return!1;const t=this.objectives.find(e=>!e.complete&&Math.hypot(e.x-this.player.x,e.y-this.player.y)<=1.75);return t?(this.lastObjectiveTick=this.tick,t.progress+=1,t.progress<t.target||(t.complete=!0,t.kind==="rune"?(this.runeDamage=.2,this.runeMove=.35,this.securedLoot.essence+=2):t.kind==="ore"?this.securedLoot.ore+=8:(this.bossExposed=1,this.securedLoot.scrap+=16,this.refillAmmo(.5)),this.addScore(140,"objective"),this.emit("objective",t.x,t.y,0,140,0,0,this.currentWeapon,"electric","core",void 0,t.label)),!0):!1}random(){return this.randomState^=this.randomState<<13,this.randomState^=this.randomState>>>17,this.randomState^=this.randomState<<5,(this.randomState>>>0)/4294967296}cardLevel(t){return this.cardLevels[t]??0}normalizePowerLevel(t){return vs(Math.floor(We(t,0)),0,5)}emit(t,e,n,i,r=1,a=0,o=0,l=this.currentWeapon,c="physical",h="core",d,u){const f=this.events.length;if(f>=512)return;const p=this.eventPool[f]??{type:t,x:e,y:n,z:i,dx:a,dy:o,power:r,weapon:l,element:c,zone:h};return p.type=t,p.x=e,p.y=n,p.z=i,p.power=r,p.dx=a,p.dy=o,p.weapon=l,p.element=c,p.zone=h,p.enemyKind=d,p.message=u,p.targetId=void 0,p.targetGeneration=void 0,p.exitX=void 0,p.exitY=void 0,p.exitZ=void 0,p.powerId=void 0,p.powerPhase=void 0,this.eventPool[f]=p,this.events.push(p),p}advanceTimers(){const t=this.player;if(t.invulnerable=Math.max(0,t.invulnerable-Kt),t.dashCooldown=Math.max(0,t.dashCooldown-Kt),t.specialCooldown=Math.max(0,t.specialCooldown-Kt),this.attackTimer=this.attackTimer<=Kt+1e-9?0:this.attackTimer-Kt,this.parryTimer=Math.max(0,this.parryTimer-Kt),this.counterTimer=Math.max(0,this.counterTimer-Kt),this.chainTimer=Math.max(0,this.chainTimer-Kt),this.chainTimer===0&&this.combo!==0&&(this.combo=0,this.multiplier=1),t.reloadTimer<=0||(t.reloadTimer=Math.max(0,t.reloadTimer-Kt),t.reloadTimer>0))return;const e=this.currentWeapon,n=Math.min(t.maxMagazine-t.magazine,this.reserves[e]);this.magazines[e]+=n,this.reserves[e]-=n,this.syncWeapon()}updateAim(t){const e=We(t.aimX,0),n=We(t.aimY,0),i=Math.hypot(e,n);i<.05||(this.player.aimX=e/i,this.player.aimY=n/i)}updateGuard(t){const e=this.player;e.blocking=t&&e.guard>0&&this.dashTimer<=0,e.blocking&&!this.heldBlock&&(this.parryTimer=.115),e.blocking||(e.guard=Math.min(e.maxGuard,e.guard+Kt*23))}startDash(t){const e=this.player;if(e.dashCooldown>0)return;let n=We(t.dashX??t.moveX,0),i=We(t.dashY??t.moveY,0),r=Math.hypot(n,i);r<.1&&(n=e.aimX,i=e.aimY,r=1);const a=vs(We(t.dashPower??1,1),.72,1.35)*this.baseDashMultiplier*17;this.dashVX=n/r*a,this.dashVY=i/r*a,this.moveVX=0,this.moveVY=0,this.dashTimer=.17,e.invulnerable=Math.max(e.invulnerable,.18),e.dashCooldown=Math.max(.37,.92-.065*this.cardLevel("stride")),e.blocking=!1,this.attackTimer=Math.min(this.attackTimer,.075),this.emit("dash",e.x,e.y,0,1,n/r,i/r)}updateMovement(t){const e=this.player;if(this.dashTimer>0)e.x+=this.dashVX*Kt,e.y+=this.dashVY*Kt,this.dashTimer=Math.max(0,this.dashTimer-Kt);else{const r=We(t.moveX,0),a=We(t.moveY,0),o=Math.max(1,Math.hypot(r,a)),l=(this.baseMoveSpeed*(1+.09*this.cardLevel("stride"))+this.runeMove)*(e.blocking?.57:1),h=r===0&&a===0||r*this.moveVX+a*this.moveVY<-.01?.6:.43;this.moveVX+=(r/o*l-this.moveVX)*h,this.moveVY+=(a/o*l-this.moveVY)*h,e.x+=this.moveVX*Kt,e.y+=this.moveVY*Kt}const n=Math.hypot(e.x,e.y),i=this.perimeter?Yn:this.arenaRadius-e.radius;n<=i||(e.x*=i/n,e.y*=i/n)}syncWeapon(){const t=this.currentWeapon;this.player.magazine=this.magazines[t],this.player.maxMagazine=we[t].magazine+(this.bonuses[t]?.magazine??0),this.player.reserve=this.reserves[t]}swap(){const t=this.loadout.indexOf(this.currentWeapon),e=this.loadout[(t+1)%this.loadout.length];this.equip(e)}equip(t){t!==this.currentWeapon&&(this.player.weapon=t,this.player.reloadTimer=0,this.attackTimer=Math.min(this.attackTimer,.09),this.katanaChain=0,this.syncWeapon())}startReload(){const t=this.player,e=this.currentWeapon;e==="katana"||t.reloadTimer>0||t.reserve<=0||t.magazine>=t.maxMagazine||(t.reloadTimer=we[e].reload*(this.cardLevel("tempo")>=3?.75:1),this.emit("reload",t.x,t.y,t.z,t.reloadTimer))}refillAmmo(t){for(const e of this.loadout){const n=we[e];this.reserves[e]=Math.min(n.reserve,this.reserves[e]+Math.ceil(n.reserve*t))}this.syncWeapon()}get damageScale(){return this.baseDamage*(1+.18*this.cardLevel("edge")+this.runeDamage)}get attackElement(){return this.currentWeapon==="katana"&&this.bladeElement?this.bladeElement:this.currentWeapon==="prism"?"electric":this.currentWeapon==="frost"?"ice":this.currentWeapon!=="katana"&&(this.ammo==="fire"||this.ammo==="ice"||this.ammo==="poison"||this.ammo==="electric")?this.ammo:this.currentWeapon!=="katana"&&this.cardLevel("electric-shot")>0||this.baseElement==="physical"&&this.cardLevel("field")>=3?"electric":this.baseElement}attack(){const t=this.player;if(this.attackTimer>0||t.reloadTimer>0)return;let e=this.currentWeapon;if(e!=="katana"&&t.magazine<=0){if(t.reserve>0){this.startReload();return}const o=this.loadout.find(l=>l!=="katana"&&(this.magazines[l]>0||this.reserves[l]>0))??this.loadout.find(l=>l==="katana");if(!o)return;if(this.equip(o),e=o,e!=="katana"&&t.magazine<=0){this.startReload();return}}const n=we[e];this.attackTimer=n.cadence/((this.bonuses[e]?.speed??1)*this.baseAttackSpeed*(1+.13*this.cardLevel("tempo")));const i=this.counterTimer>0;this.counterTimer=0,this.emit("attack",t.x,t.y,.95,i?1.7:1,t.aimX,t.aimY,e,this.attackElement);const r=n.damage*this.damageScale*this.weaponScale(e)*(i?this.skills.includes("counter")?2.45:1.65:1);if(e==="katana"){this.katanaChain=(this.katanaChain+1)%3,this.swing(r,i||this.katanaChain===0,!1);return}this.magazines[e]-=1,this.syncWeapon();const a=Math.atan2(t.aimY,t.aimX);e==="pistol"&&this.skills.includes("dual-wield")&&this.fireFriendly(a-.085,r*.75,e,this.attackElement);for(let o=0;o<n.pellets;o+=1){const c=((n.pellets>1?(o/(n.pellets-1)-.5)*2:0)+(this.random()-.5)*(n.pellets>1?.22:.8))*n.spread*(this.bonuses[e]?.precision??1);this.fireFriendly(a+c,r,e,this.attackElement)}}weaponScale(t){return(this.bonuses[t]?.damage??1)*(1+Math.max(0,this.cardLevel(t)-1)*.26)}special(t){const e=this.player,n=this.expedition?this.specialTier:1;if(!n||e.specialCooldown>0)return;this.charge=0,e.specialCooldown=this.expedition?.68:Math.max(2.8,6.35-this.cardLevel("stock")*.24),this.attackTimer=Math.max(this.attackTimer,.2);const i=this.currentWeapon,r=i==="machineGun"?"fire":i==="smg"?"electric":this.attackElement,a=We(t.specialX??0,0),o=We(t.specialY??0,0),l=Math.hypot(a,o),c=l>.05?a/l:e.aimX,h=l>.05?o/l:e.aimY;this.emit("special",e.x,e.y,.9,n,c,h,i,r,"core",void 0,Td[i][n-1]);const d=we[i].damage*this.damageScale*this.weaponScale(i)*(1+this.cardLevel("stock")*.08);if(i==="katana"){this.swing(d*(n===1?1.85:1.22),n>=2,!0,c,h),(n===3||n===2&&this.skills.includes("finisher"))&&(this.stabTick=this.tick+27,this.stabX=c,this.stabY=h,e.invulnerable=.56);return}const u=Math.atan2(h,c);if(i==="rifle"){for(let g=-n;g<=n;g++)this.fireFriendly(u+g*.075,d*(1+n*.2),i,r,!0);return}const f=n===3&&(i==="machineGun"||i==="prism"||i==="frost"),p=f?Ho:i==="rocket"?.21*n:i==="pistol"?.13*n:.4+n*.22,x=i==="rocket"?n+1:i==="pistol"?n*2+1:i==="shotgun"?n*8:5+n*5;for(let g=0;g<x;g++){const m=(g/(f?x:x-1)-.5)*p;this.fireFriendly(u+m,d*(.96+n*.18),i,r,!0)}}swing(t,e,n,i=this.player.aimX,r=this.player.aimY){const a=this.player,o=(n?4.1:2.08)+(this.cardLevel("edge")>=3?.46:0);for(let l=this.activeEnemies.length-1;l>=0;l-=1){const c=this.activeEnemies[l];if(!c?.active)continue;const h=c.x-a.x,d=c.y-a.y,u=Math.hypot(h,d);if(u>o+c.radius||(u<.01?1:(h*i+d*r)/u)<(n?-.5:.16))continue;const p=u>.01?h/u:i,x=u>.01?d/u:r,g=c.z>.12&&c.liftSpeed<0,m=n&&(this.stabTick===this.tick||c.kind!=="boss"&&c.health<=c.maxHealth*.31)&&c.kind!=="boss",v=m||g?"head":e?"leg":this.katanaChain===1?"arm":"core";e&&c.kind!=="boss"&&(c.liftSpeed=c.kind==="brute"?3.25:6.5),c.knockX=p*(n?5.8:2),c.knockY=x*(n?5.8:2),this.hit(c,m?c.health+1:t*(g?1.5:1),"katana",this.attackElement,p,x,v,g?"air":e?"launch":"katana")}}fireFriendly(t,e,n,i,r=!1){const a=this.player,o=we[n],l=Math.cos(t),c=Math.sin(t),h=n==="rocket",d=i==="electric"?this.cardLevel("electric-shot"):0,u=this.spawnProjectile(a.x+l*.42,a.y+c*.42,h?.7:.93,l,c,o.velocity,e*(1+.13*d),!0,n,i,h?.22:.075,n==="shotgun"?.37:h?1.15:.83,n==="prism"?4:!h&&(this.ammo==="armor"||this.cardLevel("edge")>=3||d>=3)?2:1);u&&r&&(u.critical=n==="pistol",n==="rifle"&&(u.hitsRemaining=3))}spawnProjectile(t,e,n,i,r,a,o,l,c,h,d,u,f){if(this.perimeter&&Math.hypot(t,e)<=di+d)return;const p=this.projectileFree.pop();if(p===void 0)return;const x=this.projectiles[p];if(x)return x.active=!0,x.x=t,x.y=e,x.z=n,x.vx=i*a,x.vy=r*a,x.radius=d,x.friendly=l,x.weapon=c,x.element=h,x.damage=o,x.life=u,x.hitsRemaining=f,x.previousTarget=-1,x.critical=!1,this.activeProjectiles.push(x),x}updateProjectiles(){const t=this.player;for(let e=this.activeProjectiles.length-1;e>=0;e-=1){const n=this.activeProjectiles[e];if(!n)continue;const i=n.vx*Kt,r=n.vy*Kt;if(this.perimeter&&Ec(n.x,n.y,i,r,0,0,di+n.radius)!==1/0){this.releaseProjectile(e,n);continue}if(n.life-=Kt,n.friendly){let a,o=1/0;for(const d of this.activeEnemies){if(!d.active||n.previousTarget===d.id)continue;const u=Ec(n.x,n.y,i,r,d.x,d.y,d.radius+n.radius);u<o&&(o=u,a=d)}const l=Math.min(1,o),c=n.weapon==="rocket"?3:n.weapon==="shotgun"?.55:1,h=this.traceScenery?.(n.x,n.y,n.x+i*l,n.y+r*l,c);if(h!==void 0&&Number.isFinite(h)&&h>=0&&h<=1){n.weapon==="rocket"&&this.explode(n,n.x+i*l*h,n.y+r*l*h),this.releaseProjectile(e,n);continue}if(a){const d=Math.hypot(n.vx,n.vy)||1,u=n.vx/d,f=n.vy/d;if(n.weapon==="rocket")this.explode(n,n.x+i*o,n.y+r*o);else{const p=this.random(),x=n.critical||p<.13?"head":p<.26?"arm":p<.34?"leg":"core",g=a.kind!=="brute"&&a.kind!=="boss",m=this.ammo==="hollow"&&g?1.22:this.ammo==="dumdum"?g?1.13:.85:1;this.ammo==="dumdum"&&g&&(a.knockX+=u*1.7,a.knockY+=f*1.7);const v=n.x+i*o-a.x,y=n.y+r*o-a.y,_=Math.hypot(v,y),w=a.x+(_>.001?v/_:-u)*a.radius,A=a.y+(_>.001?y/_:-f)*a.radius,T=2*((a.x-w)*u+(a.y-A)*f);this.hit(a,n.damage*m*(x==="head"?1.22:1),n.weapon,n.element,u,f,x,n.weapon,{x:w,y:A,exitDistance:n.hitsRemaining>1&&T>.02?T:void 0})}if(n.previousTarget=a.id,n.hitsRemaining-=1,n.hitsRemaining<=0){this.releaseProjectile(e,n);continue}}}else if(Ec(n.x,n.y,i,r,t.x,t.y,t.radius+n.radius)!==1/0&&t.invulnerable<=0){if(this.parryTimer>0&&this.facing(-i,-r)){this.parry(n.damage),n.friendly=!0,n.vx*=-1.42,n.vy*=-1.42,n.element="electric",n.damage*=4,n.life=1,n.hitsRemaining=1;continue}this.hurt(n.damage,this.facing(-i,-r)),this.releaseProjectile(e,n);continue}n.x+=i,n.y+=r,!(n.life>0&&Math.hypot(n.x,n.y)<=this.arenaRadius+1)&&(n.weapon==="rocket"&&n.friendly&&this.explode(n,n.x,n.y),this.releaseProjectile(e,n))}}releaseProjectile(t,e){e.active=!1,this.activeProjectiles.splice(t,1),this.projectileFree.push(e.id)}explode(t,e,n){this.emit("explosion",e,n,.25,2.6,0,0,"rocket",t.element);for(let i=this.activeEnemies.length-1;i>=0;i-=1){const r=this.activeEnemies[i];if(!r?.active)continue;const a=r.x-e,o=r.y-n,l=Math.hypot(a,o);if(l>2.75+r.radius)continue;const c=a/Math.max(.1,l),h=o/Math.max(.1,l);r.knockX=c*5.1,r.knockY=h*5.1,this.hit(r,t.damage*vs(1-l*.2,.32,1),"rocket",t.element,c,h,l<1?"core":"leg","explosion")}}updatePerimeter(){if(this.inCamp){if(this.fieldTicks===0)return!1;this.fieldTicks=0,this.spawnTimer=0,this.stabTick=0,this.meteorImpact=null,this.shockSource=null;for(let n=this.activeEnemies.length-1;n>=0;n--)this.releaseEnemy(this.activeEnemies[n]);for(let n=this.activeProjectiles.length-1;n>=0;n--)this.releaseProjectile(n,this.activeProjectiles[n]);return!1}if(this.fieldTicks++,this.fieldTicks<=Sf)return!1;const t=(this.fieldTicks-Sf)*Kt,e=Math.min(6,3+Math.floor(t/12));if(this.spawnTimer-=Kt,this.spawnTimer<=0&&this.activeEnemies.length<e){const n=this.random(),i=t>20&&n<.08?"wing":t>8&&n<.22?"shooter":"grunt";this.spawnEnemy(i,5.5+this.random()*2.5),this.spawnTimer=Math.max(1.8,2.8-t/60)}return!0}boundFieldEnemies(){for(const t of this.activeEnemies){const e=Math.hypot(t.x,t.y),n=vs(e,di+t.radius,Yn-t.radius);e!==n&&(t.x=e?t.x/e*n:n,t.y=e?t.y/e*n:0)}}updatePacing(){const t=this.endless?120:this.duration/3,e=Math.min(3,Math.floor(this.elapsed/t)+1),n=this.objectives[0].complete,i=this.objectives[2].complete,r=this.endless?1:i&&this.phase>=2?3:n?2:1,a=Math.max(this.phase,e,r);a>this.phase&&(this.phase=a,this.emit("phase",0,0,0,a,0,0,this.currentWeapon,"physical","core",void 0,"Ny sektor"));const o=this.tick/3600;if(this.endless&&Number.isInteger(o)&&(hM.has(o)||o>10)&&(this.securedLoot.essence+=o<10?2:3,this.emit("checkpoint",this.player.x,this.player.y,0,o)),!this.bossSpawned&&!this.endless&&this.elapsed>=this.duration*.8&&this.spawnEnemy("boss",6.2)&&(this.bossSpawned=!0),this.spawnTimer-=Kt,this.spawnTimer>0||this.activeEnemies.length>=180)return;if(this.inTrainingOpening){this.activeEnemies.length<3&&(this.spawnEnemy("grunt",this.tick===1?3.35:4.1),this.spawnTimer=1.75);return}const l=this.endless?o*.42:this.elapsed/this.duration*3.2,c=this.random();let h="grunt";this.expedition&&this.tick>540&&c>.39&&c<.54?h="wing":this.tick>240&&c<Math.min(.38,.18+l*.045)?h="shooter":this.phase>1&&c>Math.max(.66,.86-l*.025)&&(h="brute"),this.spawnEnemy(h,this.tick===1?3.7:5+this.random()*4.5),this.phase>1&&l>1&&c>.6&&this.spawnEnemy("grunt",6.6+this.random()*3),this.expedition&&this.tick>150&&c<.48&&this.spawnEnemy("grunt",7+this.random()*4),this.spawnTimer=this.expedition?Math.max(.26,.81-l*.124-this.stage*.04):Math.max(.24,1.12-.15*l-(this.stage-1)*.09)}updateRift(){const t=this.player;if(!this.rift&&this.tick>=this.nextRift){const i=t.x+this.moveVX*.81,r=t.y+this.moveVY*.81,a=Math.min(1,(this.arenaRadius-.9)/Math.max(.1,Math.hypot(i,r)));this.rift={x:i*a,y:r*a,ticks:52,radius:this.bossSpawned?2.75:2.24},this.emit("warning",i*a,r*a,0,2.24)}const e=this.rift;if(!(!e||--e.ticks>0)&&(this.rift=null,this.nextRift=this.tick+(this.bossSpawned?215:605-this.phase*61),this.emit("rupture",e.x,e.y,.16,e.radius,0,0,"enemy","fire"),Math.hypot(t.x-e.x,t.y-e.y)<e.radius&&this.hurt(14+this.phase*3,!1,"rift"),this.phase>1)){const n=this.bossSpawned?16:8;for(let i=0;i<n;i++){const r=i*Ho/n+this.elapsed;this.spawnProjectile(e.x,e.y,.38,Math.cos(r),Math.sin(r),5.5,8,!1,"enemy","fire",.14,1.9,1)}}}spawnEnemy(t,e){const n=this.enemyFree.pop();if(n===void 0)return!1;const i=this.enemies[n];if(!i)return!1;const r=this.random()*Ho;let a=this.player.x+Math.cos(r)*e,o=this.player.y+Math.sin(r)*e;this.pursuit&&(a=this.player.x+(this.activeEnemies.length%2?-1:1)*1.5,o=this.player.y+(this.tick===1&&this.activeEnemies.length===2?-e:e));const l=Math.hypot(a,o);if(this.perimeter&&(l<di+1.2||l>Yn-1.2)){const u=vs(Math.hypot(this.player.x,this.player.y),di+1.2,Yn-1.2),f=Math.atan2(this.player.y,this.player.x)+(r<Math.PI?1:-1)*(e/u);a=Math.cos(f)*u,o=Math.sin(f)*u}const c=this.perimeter?1:Math.min(1,(this.arenaRadius-1.2)/Math.max(.01,l)),h=Go[t],d=this.endless?1+this.elapsed/660:1+(this.phase-1)*.22;return i.active=!0,i.generation+=1,i.x=a*c,i.y=o*c,i.z=t==="wing"?1:0,i.radius=h.radius,i.maxHealth=Math.round(h.health*d*(1+.24*(this.stage-1))),i.health=i.maxHealth,i.kind=t,i.flash=0,i.telegraph=0,i.attackTimer=.25+this.random()*.72,i.liftSpeed=0,i.knockX=0,i.knockY=0,i.statusTime=0,i.statusElement="physical",this.activeEnemies.push(i),!0}updateEnemies(){const t=this.player;for(let e=this.activeEnemies.length-1;e>=0;e-=1){const n=this.activeEnemies[e];if(!n?.active)continue;const i=Go[n.kind];if(n.flash=Math.max(0,n.flash-Kt),n.attackTimer=Math.max(0,n.attackTimer-Kt),n.statusTime=Math.max(0,n.statusTime-Kt),n.statusTime>0&&(n.statusElement==="fire"||n.statusElement==="poison")&&(n.health-=Kt*(n.statusElement==="fire"?12:8)*this.damageScale,n.health<=0)){this.kill(n,this.currentWeapon,n.statusElement,0,0,"core");continue}if(n.x+=n.knockX*Kt,n.y+=n.knockY*Kt,n.knockX*=.9,n.knockY*=.9,n.kind==="wing"){n.z=1.05+Math.sin(this.elapsed*4+n.id)*.28;const m=Math.atan2(n.y-t.y,n.x-t.x),v=n.id%2===0?1.7:-1.7;n.x-=Math.sin(m)*v*Kt,n.y+=Math.cos(m)*v*Kt}else if((n.z>0||n.liftSpeed>0)&&(n.z=Math.max(0,n.z+n.liftSpeed*Kt),n.liftSpeed-=17*Kt,n.z===0&&(n.liftSpeed=0),n.z>.1))continue;const r=t.x-n.x,a=t.y-n.y,o=Math.hypot(r,a),l=r/Math.max(o,.001),c=a/Math.max(o,.001),h=n.kind==="wing"||n.kind==="shooter"||n.kind==="boss",d=this.inTrainingOpening&&n.kind==="grunt",u=n.radius+t.radius+(n.kind==="brute"?.55:.32);if(n.telegraph>0){if(n.telegraph=Math.max(0,n.telegraph-Kt),n.telegraph>0)continue;if(h)this.enemyFire(n,l,c);else if(o<=u+.18)if(this.parryTimer>0&&this.facing(-l,-c)&&t.invulnerable<=0)this.parry(i.damage),this.hit(n,15*this.damageScale,this.currentWeapon,"physical",-l,-c,"core","counter"),n.knockX=-l*6,n.knockY=-c*6;else{const m=d?.5:1;this.hurt(i.damage*(1+.15*(this.stage-1))*m,this.facing(-l,-c))}n.attackTimer=h?n.kind==="boss"?1.65:2.15:.78;continue}const f=h?n.kind==="boss"?13:10.5:u;if(n.attackTimer===0&&o<f){if(d){if(this.tick<this.nextTrainingWindup)continue;this.nextTrainingWindup=this.tick+69}n.telegraph=h?.46:n.kind==="brute"||d?.48:.27;continue}const p=h?n.kind==="boss"?4:6.2:u*.77;if(o<=p)continue;const x=n.statusTime>0&&n.statusElement==="ice"?.52:1,g=i.move*x*(1+(this.phase-1)*.1+(this.stage-1)*.07);n.x+=l*g*Kt,n.y+=c*g*Kt}}enemyFire(t,e,n){this.expedition&&t.kind==="wing"&&(e+=this.moveVX*.118,n+=this.moveVY*.118);const i=Math.atan2(n,e),r=t.kind==="boss",a=t.kind==="wing"?3:r?12+this.stage*3:this.stage===1?1:3;for(let o=0;o<a;o+=1){const l=r?o/a*Ho+this.elapsed*.4:(o-(a-1)/2)*.19,c=Math.cos(i+l),h=Math.sin(i+l);this.spawnProjectile(t.x+c*t.radius,t.y+h*t.radius,.72,c,h,r?6.1:8.2,Go[t.kind].damage,!1,"enemy",t.kind==="wing"?"ice":this.stage===3?"electric":this.stage===2?"fire":"physical",.15,3.8,1)}}hit(t,e,n,i,r,a,o,l,c){if(!t.active)return;let h=e;i==="electric"&&t.statusElement==="ice"&&t.statusTime>0&&(h*=1.35),n==="shotgun"&&!c?.powerId&&(t.knockX+=r*1.6,t.knockY+=a*1.6),t.kind==="boss"&&!this.bossExposed&&(h*=.84),t.kind==="brute"&&n!=="katana"&&this.ammo!=="armor"&&(h*=.78),t.statusTime>0&&t.statusElement==="ice"&&(l==="explosion"||l==="launch")&&(h*=1.42,t.statusTime=0,l="shatter"),i!=="physical"&&(t.statusElement=i,t.statusTime=i==="ice"?1.75:i==="fire"?1.2:2.2),t.health-=h,t.flash=.105;const d=t.z+(o==="head"?1.5:o==="leg"?.35:.9),u=this.emit("hit",c?.x??t.x-r*t.radius,c?.y??t.y-a*t.radius,d,h,r,a,n,i,o,t.kind);u&&(u.targetId=t.id,u.targetGeneration=t.generation,u.powerId=c?.powerId,c?.exitDistance&&(u.exitX=u.x+r*c.exitDistance,u.exitY=u.y+a*c.exitDistance,u.exitZ=d)),this.addScore(7+Math.round(h*.14),l),h>0&&!c?.powerId&&l!=="pet"&&n!=="enemy"&&this.chargeShock(t,i),t.health<=0&&this.kill(t,n,i,r,a,o,c?.powerId)}releaseEnemy(t){t.active=!1,t.health=0,t.telegraph=0;const e=this.activeEnemies.indexOf(t);e!==-1&&this.activeEnemies.splice(e,1),this.enemyFree.push(t.id)}kill(t,e,n,i,r,a,o){this.kills++,t.kind==="wing"&&this.wingKills++,this.charge=Math.min(12,this.charge+1+.2*this.cardLevel("focus")),this.kills%6===0&&(this.player.health=Math.min(this.player.maxHealth,this.player.health+3*this.cardLevel("vamp"))),this.releaseEnemy(t);const l=Go[t.kind];this.addScore(t.kind==="boss"?1250:t.kind==="brute"?115:52,"kill");const c=this.emit("kill",t.x,t.y,t.z+.7,l.health,i,r,e,n,a,t.kind);if(c&&(c.targetId=t.id,c.targetGeneration=t.generation,c.powerId=o),this.pursuit)return;this.spawnPickup(t.x,t.y,"xp",l.xp),this.random()<.57&&this.spawnPickup(t.x+.22,t.y,"scrap",t.kind==="brute"?5:2);const h=this.random();this.inTrainingOpening&&!this.trainingRecoveryDropped&&t.kind==="grunt"&&this.player.maxHealth-this.player.health>=7?(this.trainingRecoveryDropped=!0,this.spawnPickup(t.x-.24,t.y,"health",16)):h<(this.expedition?.055:.11)&&this.spawnPickup(t.x-.24,t.y,"health",12),h>.84&&this.refillAmmo(.08),!(t.kind!=="boss"||this.endless)&&(this.securedLoot.essence+=10+this.stage*3,this.securedLoot.ore+=6+this.stage,this.status="victory")}parry(t){const e=this.player;this.parryTimer=0,this.counterTimer=.8,e.guard=Math.min(e.maxGuard,e.guard+10),this.cardLevel("thorns")&&this.shockwave(3.2,12*this.cardLevel("thorns")),this.addScore(85,"parry"),this.emit("parry",e.x,e.y,.9,t,e.aimX,e.aimY,this.currentWeapon,"electric")}facing(t,e){return this.player.blocking&&t*this.player.aimX+e*this.player.aimY>=.26*Math.hypot(t,e)}shockwave(t,e){const n=this.player;this.emit("surge",n.x,n.y,.1,t);for(let i=this.activeEnemies.length-1;i>=0;i--){const r=this.activeEnemies[i],a=r.x-n.x,o=r.y-n.y,l=Math.max(.001,Math.hypot(a,o));l>t||(r.telegraph=0,r.knockX=a/l*15,r.knockY=o/l*15,this.hit(r,e,this.currentWeapon,"physical",a/l,o/l,"core","level"))}for(let i=this.activeProjectiles.length-1;i>=0;i--){const r=this.activeProjectiles[i];!r.friendly&&Math.hypot(r.x-n.x,r.y-n.y)<t&&this.releaseProjectile(i,r)}}hurt(t,e,n){const i=this.player;i.invulnerable>0||this.status!=="active"||this.inCamp||(e&&i.guard>0&&(i.guard=Math.max(0,i.guard-t*1.25),t*=.22),i.health=Math.max(this.pursuit?1:0,i.health-t),i.invulnerable=.44,this.combo=Math.floor(this.combo/2),this.multiplier=Math.max(1,this.multiplier-2),this.emit("hurt",i.x,i.y,.75,t,0,0,"enemy","physical","core",void 0,n),i.health===0&&(this.endReason="defeat",this.status="dead"))}addScore(t,e){this.chainTimer===0&&(this.combo=0);const n=e===this.lastSource?1:1.28;this.lastSource=e,this.combo+=e==="parry"||e==="objective"?3:1,this.chainTimer=3.25,this.multiplier=Math.min(12,Math.max(this.multiplier,1+Math.floor(this.combo/5))),this.score+=Math.round(t*n*this.multiplier)}spawnPickup(t,e,n,i){const r=this.pickupFree.pop();if(r===void 0)return;const a=this.pickups[r];a&&(a.active=!0,a.x=t,a.y=e,a.kind=n,a.value=i,this.activePickups.push(a))}updatePickups(){const t=this.player,e=2.75+this.cardLevel("field")*.65;for(let n=this.activePickups.length-1;n>=0;n-=1){const i=this.activePickups[n];if(!i)continue;const r=t.x-i.x,a=t.y-i.y,o=Math.hypot(r,a);if(!(o>e)){if(o>.43){const l=Math.min(1,Kt*(7.5+2.8*(e-o))/o);i.x+=r*l,i.y+=a*l;continue}i.kind==="xp"?this.xp+=i.value:i.kind==="scrap"?this.securedLoot.scrap+=i.value:i.kind==="ore"?this.securedLoot.ore+=i.value:t.health=Math.min(t.maxHealth,t.health+i.value),this.emit("pickup",i.x,i.y,.2,i.value,0,0,this.currentWeapon,"physical","core",void 0,i.kind),i.active=!1,this.activePickups.splice(n,1),this.pickupFree.push(i.id)}}}updatePet(t){const e=this.player;if(t.x+=(e.x-e.aimX*.8-t.x)*.08,t.y+=(e.y-e.aimY*.8+.62-t.y)*.08,t.z=.18+Math.sin(this.elapsed*6)*.08,t.flash=Math.max(0,t.flash-Kt),this.petTimer-=Kt,this.petTimer>0)return;let n,i=4.8;for(const r of this.activeEnemies){const a=Math.hypot(r.x-e.x,r.y-e.y);a<i&&(n=r,i=a)}n&&(this.petTimer=1.75,t.flash=.18,this.hit(n,10*this.damageScale,"pistol","electric",(n.x-e.x)/Math.max(i,.01),(n.y-e.y)/Math.max(i,.01),"leg","pet"))}chargeShock(t,e){this.cardLevel("shock")===0||this.tick<this.nextShockTick||(this.shockCharge+=1,!(e!=="electric"&&this.shockCharge<3)&&(this.shockCharge=0,this.nextShockTick=this.tick+26,this.shockSource={x:t.x,y:t.y}))}updatePowers(){if(this.shockSource){const{x:e,y:n}=this.shockSource,i=this.cardLevel("shock");this.shockSource=null,this.emitPower("shock",e,n,.7,.8,0,0,"electric"),this.chainPower("shock",e,n,2.8+i*.3,10+i*4,1+i)}if(this.status!=="active")return;const t=this.meteorImpact;if(t&&this.tick>=t.tick){this.meteorImpact=null;const e=this.powerLevels.meteor;this.areaPower("meteor",t.x,t.y,2.45+.32*e,53+10*e,"fire"),e===5&&this.areaPower("meteor",t.x+2.6,t.y-1.6,2.7,66,"fire")}if(this.status==="active")for(const e of wc){const n=this.powerLevels[e];if(n<=0||this.tick<this.nextPowerTick[e])continue;const i=this.player;if(e==="aura")this.areaPower(e,i.x,i.y,2.35+n*.3,8+5.2*n,n>=3?"electric":"physical"),this.nextPowerTick[e]=this.tick+83-n*6;else{const r=this.nearestEnemy(i.x,i.y,e==="waterfall"?8:13);if(!r)continue;if(e==="meteor")this.emitPower(e,r.x,r.y,0,2.45+.32*n,0,0,"fire","cast"),this.meteorImpact={x:r.x,y:r.y,tick:this.tick+19},this.nextPowerTick[e]=this.tick+298-n*19;else if(e==="rift"||e==="nova"){const a=e==="rift";this.areaPower(e,a?r.x:i.x,a?r.y:i.y,4+.4*n,15+n*5,a?"electric":"ice"),this.nextPowerTick[e]=this.tick+245-15*n}else e==="waterfall"?(this.waterfallPower(r,n),this.nextPowerTick[e]=this.tick+222-n*16):(this.chainPower(e,i.x,i.y,13,17+6*n,2+n+(n===5?3:0),3.8+.25*n),this.nextPowerTick[e]=this.tick+(this.synergy?142:207)-n*14)}if(this.status!=="active")return}}emitPower(t,e,n,i,r,a,o,l,c="impact"){const h=this.emit("power",e,n,i,r,a,o,this.currentWeapon,l);h&&(h.powerId=t,h.powerPhase=c)}areaPower(t,e,n,i,r,a){this.emitPower(t,e,n,.15,i,0,0,a);for(let o=this.activeEnemies.length-1;o>=0;o-=1){const l=this.activeEnemies[o],c=l.x-e,h=l.y-n,d=Math.hypot(c,h);if(d>i+l.radius)continue;const u=c/Math.max(d,.01),f=h/Math.max(d,.01);t==="rift"&&(l.knockX=-u*d*4.8,l.knockY=-f*d*4.8),t==="meteor"&&d<i*.45&&(l.liftSpeed=0,l.z=0);const p=t==="meteor"?Math.max(.55,1-d*.12):1;t==="meteor"&&(l.knockX+=u*4.2,l.knockY+=f*4.2),this.hit(l,r*p*this.damageScale,this.currentWeapon,a,u,f,t==="meteor"&&d>i*.45?"leg":"core",t,{powerId:t})}}waterfallPower(t,e){const n=this.player,i=t.x-n.x,r=t.y-n.y,a=Math.hypot(i,r),o=a>.01?i/a:n.aimX,l=a>.01?r/a:n.aimY,c=7.5+e*.6,h=.95+e*.26;this.emitPower("waterfall",n.x,n.y,.22,c,o,l,"ice");for(let d=this.activeEnemies.length-1;d>=0;d-=1){const u=this.activeEnemies[d],f=u.x-n.x,p=u.y-n.y,x=f*o+p*l,g=Math.abs(f*l-p*o);x<-u.radius||x>c+u.radius||g>h+u.radius||(u.knockX+=o*(2.9+e*.5),u.knockY+=l*(2.9+e*.5),this.hit(u,(12+e*5)*this.damageScale,this.currentWeapon,"ice",o,l,"leg","waterfall",{powerId:"waterfall"}))}}nearestEnemy(t,e,n,i){let r=n*n,a;for(const o of this.activeEnemies){if(i?.has(o.id))continue;const l=o.x-t,c=o.y-e,h=l*l+c*c;h>r||(r=h,a=o)}return a}chainPower(t,e,n,i,r,a,o=i){this.arcTargets.clear();let l=e,c=n;for(let h=0;h<a;h+=1){const d=this.nearestEnemy(l,c,h===0?i:o,this.arcTargets);if(!d)break;this.arcTargets.add(d.id);const u=d.x-l,f=d.y-c,p=Math.hypot(u,f),x=u/Math.max(p,.01),g=f/Math.max(p,.01);if(this.emitPower(t,d.x,d.y,d.z+.7,Math.max(.9,p),x,g,"electric"),this.hit(d,r*this.damageScale*Math.max(.55,1-h*.11),this.currentWeapon,"electric",x,g,"core",t,{powerId:t}),this.status!=="active")break;l=d.x,c=d.y}}openCards(){this.xp-=this.xpRequired,this.level+=1;const t=this.level-1;if(this.xpRequired=this.expedition?16+Math.min(t,4)*6+Math.max(0,t-4)*12:Math.round(24+t*10+t**1.12),this.expedition){this.status="cards";const r=[...bf,...cM.filter(u=>u.kind!=="power"||this.discoveries.some(f=>f.id===u.id))],a=lM.filter(u=>this.cardLevel(u.id)<5),o=a.find(u=>!this.loadout.includes(u.id)),l=r.filter(u=>u.kind==="power"&&this.cardLevel(u.id)<5),c=r.filter(u=>(u.kind==="weapon"||u.kind==="stat")&&this.cardLevel(u.id)<5),h=u=>u[Math.floor(this.random()*u.length)],d=[this.level===2&&a.find(u=>u.id===this.favorite)||h(o?[o]:a),h(l),h(c)];this.cardChoices=[];for(let u of d){if(!u){const y=r.filter(w=>!d.includes(w)&&!this.cardChoices.some(A=>A.id===w.id)),_=y.filter(w=>this.cardLevel(w.id)<5);u=h(_.length?_:y.filter(w=>w.kind==="stat"))}const f=this.cardLevel(u.id),p=this.discoveries.find(y=>y.id===u.id),x=p?["Common","Uncommon","Rare","Epic","Legendary","Relic","Mythical"].indexOf(p.rarity):0,g=f===4?"Mythical":f===3?"Legendary":p?.rarity??u.rarity,m=Math.min(5,f+1+(f===0?Math.floor(x/2):0)),v=m===5?"Evolution · ":f===0&&p?"Forskning · ":"";this.cardChoices.push({...u,title:v+u.title,description:f&&u.kind==="manual"?"+26 % skada, fyller på ammunition och byter vapen.":u.description,level:f,nextLevel:m,rarity:g})}return}const e=bf.filter(r=>r.kind!=="power"&&r.id!=="shock"&&r.id!=="electric-shot"||this.cardLevel(r.id)<5),n=e.filter(r=>r.kind==="power"),i=this.level===2?n.filter(r=>r.id!=="aura"):[];this.cardChoices=[];for(let r=0;r<3;r+=1){const a=i.length>0?i:r===0&&n.length>0?n:e,o=a[Math.floor(this.random()*a.length)];if(!o)continue;a!==e&&a.splice(a.indexOf(o),1),e.splice(e.indexOf(o),1);const l=this.cardLevel(o.id),c=o.kind==="power"||o.id==="shock"||o.id==="electric-shot",h=c&&l===4?"Mythical":c&&l===3?"Legendary":o.rarity;this.cardChoices.push({id:o.id,title:o.title,description:o.description,level:l,nextLevel:l+1,rarity:h,kind:o.kind})}this.status="cards"}}const Fa={x:0,y:0},pM={Space:"dash",KeyF:"special",KeyR:"reload",Digit1:"swap",Tab:"swap"},mM=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight","KeyE","KeyQ","ShiftLeft","ShiftRight"]);function Wo(s,t,e){const n=Math.hypot(s,t);if(n<=e)return{x:0,y:0};const i=(Math.min(n,1)-e)/(1-e)/n;return{x:s*i,y:t*i}}function gM(s,t,e){return s<=.26&&t>=.86&&e>=0&&e<=145}function Hn(){return{from:0,started:0,armed:!0}}function xM(s,t,e){return t<=.26?(s.from=t,s.started=0,s.armed=!0,!1):s.armed?(s.started||(s.started=e),e-s.started>145?(s.armed=!1,!1):gM(s.from,t,e-s.started)?(s.armed=!1,!0):!1):!1}function wf(s){const t=document.createElement("div");t.className="touch-stick",t.dataset.stick=s,t.setAttribute("role","group"),t.setAttribute("aria-label",s==="move"?"Rörelse och dash":"Sikta och skjut");const e=document.createElement("span");return e.className="touch-knob",t.append(e),{element:t,pointerId:null,origin:Fa,vector:Fa,swipe:Hn()}}function vM(s){return s instanceof Element&&!!s.closest('button, a[href], input, select, textarea, [contenteditable], [role="button"]')}function yM(s){return s instanceof Element&&!!s.closest("input, select, textarea, [contenteditable]")}function Ef(s,t){try{s.setPointerCapture?.(t)}catch(e){if(!(e instanceof DOMException)||e.name!=="NotFoundError")throw e}}function Tf(s,t){s.hasPointerCapture?.(t)&&s.releasePointerCapture(t)}class _M{listeners=new AbortController;keys=new Set;actions=new Set;moveStick=wf("move");aimStick=wf("aim");touchControls=document.createElement("div");touchButtons=new Map;pointerActions=new Map;surface;aimAt;enabled=!1;hasTouch=!1;mouse=null;mouseButtons=0;lastAim={x:0,y:-1};aimMode="mouse";dashIntent=null;specialIntent=null;padButtons=null;padIndex=null;padBlockedButtons=new Set;padAimBlocked=!1;padMoveSwipe=Hn();padAimSwipe=Hn();settings={moveDeadzone:.17,aimDeadzone:.2,invertAimX:!1,invertAimY:!1,swipes:!0};constructor(t,e){this.surface=t,this.aimAt=e;const n=this.listeners.signal,i={signal:n},r=window.matchMedia?.("(any-pointer: coarse)");this.hasTouch=navigator.maxTouchPoints>0||r?.matches===!0,r?.addEventListener("change",this.onPointerCapability,i),window.addEventListener("keydown",this.keyDown,i),window.addEventListener("keyup",this.keyUp,i),window.addEventListener("pointerdown",this.observePointer,{signal:n,capture:!0}),window.addEventListener("pointermove",this.pointerMove,i),window.addEventListener("pointerup",this.pointerEnd,{signal:n,capture:!0}),window.addEventListener("pointercancel",this.pointerEnd,{signal:n,capture:!0}),window.addEventListener("blur",this.onBlur,i),document.addEventListener("visibilitychange",this.onVisibility,i),t.addEventListener("pointerdown",this.pointerDown,i),t.addEventListener("contextmenu",this.onContextMenu,i),this.mountTouchControls(),this.setEnabled(!1)}setEnabled(t){this.enabled!==t&&this.clear(),this.enabled=t,this.updateTouchControls()}get active(){return this.enabled&&!document.hidden}configure(t){this.settings={...this.settings,...t},this.settings.moveDeadzone=Math.max(0,Math.min(.9,this.settings.moveDeadzone)),this.settings.aimDeadzone=Math.max(0,Math.min(.9,this.settings.aimDeadzone)),this.padMoveSwipe=Hn(),this.padAimSwipe=Hn(),this.moveStick.swipe=Hn(),this.aimStick.swipe=Hn()}clear(){this.keys.clear(),this.actions.clear(),this.mouseButtons=0,this.dashIntent=null,this.specialIntent=null,this.padButtons=null,this.padIndex=null,this.padBlockedButtons.clear(),this.padAimBlocked=!1,this.padMoveSwipe=Hn(),this.padAimSwipe=Hn(),this.pointerActions.clear();for(const t of this.touchButtons.keys())this.releaseTouchButton(t);this.releaseStick(this.moveStick),this.releaseStick(this.aimStick)}dispose(){this.clear(),this.listeners.abort(),this.touchControls.remove()}sample(){if(!this.active)return{moveX:0,moveY:0,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:!1,interact:!1};const t=this.readPad(),e=Wo(Number(this.keys.has("KeyD")||this.keys.has("ArrowRight"))-Number(this.keys.has("KeyA")||this.keys.has("ArrowLeft")),Number(this.keys.has("KeyS")||this.keys.has("ArrowDown"))-Number(this.keys.has("KeyW")||this.keys.has("ArrowUp")),0),n=this.moveStick.pointerId!==null?this.moveStick.vector:e.x||e.y?e:t.move,i=this.aimStick.pointerId!==null,r=i&&(this.aimStick.vector.x!==0||this.aimStick.vector.y!==0);if(i)r&&(this.lastAim=this.aimStick.vector),this.aimMode="stick";else if(t.aim.x||t.aim.y)this.lastAim=t.aim,this.aimMode="stick";else if(this.mouse&&this.aimMode==="mouse"){const d=this.aimAt(this.mouse.x,this.mouse.y);Number.isFinite(d.x)&&Number.isFinite(d.y)&&Math.hypot(d.x,d.y)>.001&&(this.lastAim=d)}let a=!1,o=!1;for(const{hold:d}of this.touchButtons.values())d==="block"&&(a=!0),d==="interact"&&(o=!0);let l=this.dashIntent,c=this.specialIntent;for(const{action:d,dash:u,special:f}of this.pointerActions.values())this.actions.add(d),u&&(l=u),f&&(c=f);const h={moveX:n.x,moveY:n.y,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:i?r:!!(this.mouseButtons&1)||t.attack,block:!!(this.mouseButtons&2)||this.keys.has("KeyQ")||this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||t.block||a,interact:this.keys.has("KeyE")||t.interact||o,dash:this.actions.has("dash"),dashX:l?.direction.x,dashY:l?.direction.y,dashPower:l?.power,special:this.actions.has("special"),specialX:c?.x,specialY:c?.y,reload:this.actions.has("reload"),swap:this.actions.has("swap")};return this.actions.clear(),this.pointerActions.clear(),this.dashIntent=null,this.specialIntent=null,h}readPad(){const t=navigator.getGamepads?.(),e=t&&Array.from(t).find(g=>g?.connected);if(!e)return this.padButtons=null,this.padIndex=null,{move:Fa,aim:Fa,attack:!1,block:!1,interact:!1};this.padIndex!==e.index&&(this.padButtons=null,this.padIndex=e.index,this.padBlockedButtons.clear(),this.padAimBlocked=!1,this.padMoveSwipe=Hn(),this.padAimSwipe=Hn());const n=e.buttons.map(g=>g.pressed);if(this.padButtons){const g=m=>n[m]&&!this.padButtons?.[m];g(0)&&this.actions.add("dash"),g(2)&&this.actions.add("reload"),g(3)&&this.actions.add("swap"),g(5)&&this.actions.add("special")}else for(const g of[1,4,6,7])n[g]&&this.padBlockedButtons.add(g);const i=e.axes[0]??0,r=e.axes[1]??0,a=(e.axes[2]??0)*(this.settings.invertAimX?-1:1),o=(e.axes[3]??0)*(this.settings.invertAimY?-1:1),l=performance.now(),c=Math.hypot(a,o)<=.26;this.padButtons?(this.detectSwipe(this.padMoveSwipe,i,r,"dash",l),this.detectSwipe(this.padAimSwipe,a,o,"special",l)):(this.padMoveSwipe.armed=Math.hypot(i,r)<=.26,this.padAimSwipe.armed=c,this.padAimBlocked=!c),c&&(this.padAimBlocked=!1),this.padButtons=n;const h=Wo(i,r,this.settings.moveDeadzone),d=Wo(a,o,this.settings.aimDeadzone),u=g=>(n[g]||this.padBlockedButtons.delete(g),!!n[g]&&!this.padBlockedButtons.has(g)),f=u(7),p=u(4),x=u(6);return{move:h,aim:d,attack:f||!this.padAimBlocked&&Math.hypot(d.x,d.y)>.22,block:p||x,interact:u(1)}}keyDown=t=>{if(!this.active||yM(t.target)||t.ctrlKey||t.metaKey||t.altKey||(t.code==="Space"||t.code==="Tab")&&vM(t.target))return;const e=pM[t.code];e&&(t.preventDefault(),t.repeat||this.actions.add(e)),mM.has(t.code)&&(t.preventDefault(),this.keys.add(t.code))};keyUp=t=>{this.keys.delete(t.code)};pointerDown=t=>{!this.active||t.pointerType==="touch"||t.button!==0&&t.button!==2||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons|=t.button===0?1:2)};pointerMove=t=>{if(this.active){if(this.moveStick.pointerId===t.pointerId){this.moveTouchStick(this.moveStick,"dash",t);return}if(this.aimStick.pointerId===t.pointerId){this.moveTouchStick(this.aimStick,"special",t);return}t.pointerType!=="touch"&&(t.target!==this.surface&&this.mouseButtons===0||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons&=t.buttons))}};pointerEnd=t=>{t.type==="pointercancel"&&this.pointerActions.delete(t.pointerId),this.releaseTouchButton(t.pointerId),this.moveStick.pointerId===t.pointerId&&this.releaseStick(this.moveStick),this.aimStick.pointerId===t.pointerId&&this.releaseStick(this.aimStick),t.pointerType!=="touch"&&(this.mouseButtons&=t.buttons)};observePointer=t=>{t.pointerType==="touch"&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};onPointerCapability=t=>{t.matches&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};updateTouchControls(){this.touchControls.hidden=!this.active||!this.hasTouch,this.touchControls.classList.toggle("is-active",this.active),this.touchControls.classList.toggle("has-touch",this.hasTouch)}onContextMenu=t=>{this.active&&t.preventDefault()};onBlur=()=>{this.clear()};onVisibility=()=>{this.clear(),this.updateTouchControls()};buttons=new Map;updateHud(t,e,n,i,r,a,o){const l=this.buttons,c=l.get("special");c.dataset.weapon!==e&&(c.innerHTML=Oi(e),c.dataset.weapon=e),c.setAttribute("aria-label",o),c.dataset.tier=String(n),c.dataset.ready=n?"yes":"no",l.get("interact").dataset.ready=t?"yes":"no",l.get("swap").dataset.ready=i?"yes":"no",l.get("block").dataset.ready=e==="none"?"no":"yes",this.moveStick.element.style.setProperty("--ready",Math.round(r*360)+"deg"),this.aimStick.element.style.setProperty("--ready",Math.round(a*360)+"deg")}mountTouchControls(){this.touchControls.className="touch-controls";const t=document.createElement("div");t.className="touch-actions";const e=[["special","Special"],["block","Block"],["interact","Använd"],["swap","Byt vapen"]];for(const[n,i]of e){const r=document.createElement("button");r.type="button",r.dataset.action=n,r.setAttribute("aria-label",i),r.innerHTML=Oi(n==="special"?"katana":n),this.buttons.set(n,r);const a=this.listeners.signal;r.addEventListener("pointerdown",o=>{if(r.dataset.ready==="no"||!this.active||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault();const l=n==="block"||n==="interact"?n:void 0;this.touchButtons.set(o.pointerId,{element:r,hold:l}),n!=="block"&&n!=="interact"&&this.pointerActions.set(o.pointerId,{action:n}),Ef(r,o.pointerId)},{signal:a}),r.addEventListener("lostpointercapture",o=>{this.touchButtons.get(o.pointerId)?.element===r&&(this.pointerActions.delete(o.pointerId),this.releaseTouchButton(o.pointerId))},{signal:a}),r.addEventListener("click",o=>{!this.active||o.detail!==0||n==="block"||n==="interact"||this.actions.add(n)},{signal:a}),t.append(r)}this.bindStick(this.moveStick),this.bindStick(this.aimStick),this.touchControls.addEventListener("contextmenu",this.onContextMenu,{signal:this.listeners.signal}),this.touchControls.append(this.moveStick.element,t,this.aimStick.element),this.surface.parentElement?.append(this.touchControls)}bindStick(t){const e=this.listeners.signal;t.element.addEventListener("pointerdown",n=>{!this.active||t.pointerId!==null||n.pointerType==="mouse"||(n.preventDefault(),t.pointerId=n.pointerId,t.origin={x:n.clientX,y:n.clientY},Ef(t.element,n.pointerId),t.element.classList.add("is-held"))},{signal:e}),t.element.addEventListener("lostpointercapture",n=>{t.pointerId===n.pointerId&&(this.pointerActions.delete(n.pointerId),this.releaseStick(t))},{signal:e})}moveTouchStick(t,e,n){const i=Math.max(28,t.element.clientWidth*.39),r=(n.clientX-t.origin.x)/i,a=(n.clientY-t.origin.y)/i,o=e==="special",l=Wo(r,a,o?this.settings.aimDeadzone:this.settings.moveDeadzone),c=o&&this.settings.invertAimX?-1:1,h=o&&this.settings.invertAimY?-1:1;t.vector={x:l.x*c,y:l.y*h},t.element.style.setProperty("--stick-x",`${l.x*i}px`),t.element.style.setProperty("--stick-y",`${l.y*i}px`),!(o&&this.settings.buttonSpecial)&&this.detectSwipe(t.swipe,r*c,a*h,e,n.timeStamp,n.pointerId)}detectSwipe(t,e,n,i,r,a){const o=Math.hypot(e,n);if(!this.settings.swipes||!xM(t,o,r))return;const l={x:e/o,y:n/o},c={action:i};if(i==="dash"){const h=1-(r-t.started)/145,d=Math.min(1,(o-.86)/.65);c.dash={direction:l,power:.76+.22*h+.3*d}}else c.special=l;if(a!==void 0){this.pointerActions.set(a,c);return}c.dash&&(this.dashIntent=c.dash),c.special&&(this.specialIntent=c.special),this.actions.add(i)}releaseTouchButton(t){const e=this.touchButtons.get(t);e&&(this.touchButtons.delete(t),Tf(e.element,t))}releaseStick(t){const e=t.pointerId;t.pointerId=null,t.vector=Fa,t.swipe=Hn(),t.element.classList.remove("is-held"),t.element.style.setProperty("--stick-x","0px"),t.element.style.setProperty("--stick-y","0px"),e!==null&&Tf(t.element,e)}}function MM(s,t){const e=Math.round(Math.max(310,Math.min(880,4800/s))),n=[];let i=!1;function r(){i||(i=!0,n.forEach(clearTimeout),t("finish",s,e))}for(let a=0;a<s;a++){const o=a*e;a===0?t("drop",a,e):n.push(setTimeout(()=>t("drop",a,e),o)),n.push(setTimeout(()=>t("slam",a,e),o+e*.2),setTimeout(()=>t("fly",a,e),o+e*.49),setTimeout(()=>t("store",a,e),o+e*.92))}return n.push(setTimeout(r,e*s+180)),r}function st(s,t){return`<path fill="#${s}" d="${t}"/>`}const Ti=st("fffbd6","M49 3l2 7 6 2-6 2-2 7-2-7-7-2 7-2zM11 40l1.5 4.5L17 46l-4.5 1.5L11 52l-1.5-4.5L5 46l4.5-1.5Z"),bM=st("ffa52b","M32 2 40 22 61 24 45 38 50 59 32 48 14 59 19 38 3 24 24 22Z")+st("ffe78b","M32 2v29L3 24l21-2zM32 31l29-7-16 14-13 10zM32 31 14 59l5-21z")+st("b34f1d","M14 59 32 31l18 28-18-11zM32 31l8-9 21 2z")+st("fffbd1","M32 2l-4 23-25-1 21-2zM32 31l13 7 16-14z");function Af(s,t,e,n){return st(s,"M3 32 32 9 53 13 61 31 32 55 3 48Z")+st(t,"M3 32 30 39 32 55 3 48ZM30 39 53 13 61 31 38 50Z")+st(e,"M3 32 32 9 53 13 30 39Z")+st(n,"M3 32 32 9 53 13 33 12 23 23 10 34ZM15 35 41 11 46 12 22 37ZM30 39 53 13 38 33 32 55Z")+st(s,"M3 41l11 4 2-4 3 5 11 3 2 6-29-7z")+Ti}function Tc(s,t){return`<g transform="translate(${s} ${t}) rotate(-28)">
    <path d="M0-10H29Q40 0 29 10H0Z" fill="#723723" stroke="#43251d" stroke-width="2"/>
    ${st("c27035","M0-10H29Q34-8 34 0L17 2 21-1 10 3 0 1Z")}
    ${st("f6ae57","M0-10H29L13-6H0ZM14 5L32 2 23 5Z")}
    <ellipse rx="9" ry="10" fill="#ffda88" stroke="#673a20" stroke-width="2"/>
    <path d="M1 3Q-2 3-2 0T1-3Q5-3 5 2T0 7Q-6 7-6 0T0-7M3-6L1-2" fill="none" stroke="#bb6d37" stroke-width="1.8"/>
    </g>`}const Ac={wood:Tc(14,43)+Tc(19,28)+Tc(27,49)+st("313637","M30 11 34 9 52 47 47 50Z")+st("9bb7a1","M29 12 32 10 50 48 47 50Z"),stone:st("424358","M2 42 13 18 39 7 56 21 62 44 44 57 13 55Z")+st("83899b","M2 42 13 18 34 26 26 46 13 55ZM34 26 56 21 48 37 26 46Z")+st("c6cfd1","M13 18 39 7 56 21 34 26ZM2 42 13 18 17 30Z")+st("fff3da","M13 18 39 7 26 19 34 26ZM28 44 33 26 56 21 36 29Z")+st("626782","M26 46 48 37 44 57 34 55ZM55 35 61 44 53 49Z")+st("a3b6c1","M6 48 16 42 24 47 19 54 11 54ZM45 55 50 43 57 39 61 46Z"),ore:Af("39475f","75869e","bed6df","f6fffe"),goldOre:Af("b55720","ee9525","ffcf4f","fff6ba"),scrap:st("454256","M4 35 19 13 44 9 60 33 50 51 24 61 9 52Z")+st("a4502e","M13 17 19 6 33 15 57 7 62 22 48 26 20 48 3 31Z")+st("ffb06a","M13 17 19 6 30 17 18 11ZM34 15 57 7 53 13Z")+'<g transform="translate(30 34) rotate(12)"><circle r="20" fill="none" stroke="#8da8b9" stroke-width="11"/><circle r="21" fill="none" stroke="#bce0e7" stroke-width="12" stroke-dasharray="9 7.5"/><circle r="15" fill="#203843" stroke="#496179" stroke-width="6"/><path fill="#f3e7ad" d="M0-13 12-6 12 6 0 13-12 6-12-6Z"/><circle r="7" fill="#964826"/></g>'+st("fff1da","M6 25 13 15 20 14 10 24ZM25 9 34 8 34 11 25 13Z"),essence:st("5e2ecc","M37 1Q44 14 38 27L51 17Q67 54 34 61 2 58 8 27L16 32Q12 18 37 1")+st("ac61ff","M37 1Q25 23 32 33L51 17Q48 31 44 35 64 44 34 61 11 57 10 34L22 42Q11 19 37 1")+st("f1aaff","M37 1Q15 20 28 37L43 25Q37 40 48 34 49 53 32 59 19 55 19 42L24 45Q6 21 37 1")+st("fff6ff","M32 25 39 45 32 56 25 45Z")+Ti,coins:[51,42,33].map(s=>`<g transform="translate(23 ${s})"><rect y="-8" x="-19" width="38" height="14" rx="6" fill="#a75219"/><path fill="#f8a22a" d="M-17-8H17V1Q0 9-17 1Z"/><path fill="#ffe17b" d="M-12-4H-7V4H-12Z"/><ellipse cy="-7" rx="19" ry="7" fill="#ffdc61" stroke="#fff299" stroke-width="2"/></g>`).join("")+'<circle cx="41" cy="27" r="20" fill="#c66218"/><circle cx="40" cy="24" r="19" fill="#ffd34c" stroke="#fff9af" stroke-width="2"/><circle cx="40" cy="24" r="14" fill="#ea9124" stroke="#cc6a1e" stroke-width="2"/>'+st("fff3a7","M40 11 49 24 40 37 31 24Z")+st("ffd447","M40 11 40 24 49 24 40 37Z")+Ti,xp:bM+st("ffc040","M32 19 36 28 46 28 38 35 40 45 32 39 24 45 26 35 18 28 28 28Z")+Ti,fragments:st("5356c9","M27 1 43 11 23 56 10 22ZM48 24 60 29 55 46 27 61ZM4 42 10 35 18 57Z")+st("559aff","M27 1 34 16 23 56 10 22ZM48 24 60 29 51 39 27 61ZM4 42 10 35 12 47Z")+st("66f9ff","M27 1 43 11 34 16 10 22ZM16 21 24 18 23 56ZM48 24 60 29 47 34 27 61Z")+st("e2ffff","M27 1 34 16 16 21ZM48 24 60 29 45 32Z")+Ti,attribute:st("087f6f","M4 29 32 3 60 29V44L32 25 4 44ZM4 49 32 30 60 49V61L32 44 4 61Z")+st("48e7ac","M4 26 32 1 60 26V38L32 19 4 38ZM4 46 32 26 60 46V56L32 40 4 56Z")+st("d6ffbd","M4 26 32 1V19L4 38ZM4 46 32 26V40L4 56Z")+Ti,skill:st("b9541e","M29 4 55 5 37 26 55 26 13 63 22 38 5 38Z")+st("ffc24d","M29 1 55 1 32 22 50 22 13 60 22 34 5 34Z")+st("fffab1","M29 1 43 1 23 29H37L13 60 22 34H5Z")+Ti,heart:st("8c1943","M32 15 42 6 55 10 62 22 59 34 32 60 4 33 2 21 10 9 23 7Z")+st("f34660","M32 15 42 6 55 10 46 38 32 56 15 36 2 21 10 9 23 7Z")+st("ff8d8a","M10 9 23 7 32 15 19 22 4 24ZM42 6 55 10 32 24 32 15Z")+st("fff5c8","M28 20H36V28H44V36H36V44H28V36H20V28H28Z"),bag:`<g stroke-linejoin="round" stroke="#321f1e" stroke-width="1.5">
    <rect x="22" y="3" width="20" height="14" rx="6" fill="none" stroke="#c88845" stroke-width="4"/>
    <rect x="11" y="12" width="42" height="48" rx="9" fill="#683626"/>
    <rect x="3" y="32" width="13" height="22" rx="4" fill="#a75b34"/>
    <rect x="48" y="32" width="13" height="22" rx="4" fill="#a75b34"/>
    <path fill="#e49748" d="M3 39V34Q3 30 7 30H57Q61 30 61 34V39L49 42H15Z"/>
    <rect x="12" y="15" width="40" height="42" rx="7" fill="#b56431"/>
    <path fill="#783322" d="M12 30H52V42L32 48 12 42Z"/>
    <rect x="6" y="8" width="52" height="14" rx="6" fill="#376864"/>
    <path fill="#e59b51" d="M10 22Q32 17 54 22V31Q32 45 10 31Z"/>
    <path fill="#c66d34" d="M19 54V45L32 42 45 45V54Z"/>
    </g>
    ${st("89cfab","M9 10Q32 6 55 10L56 14L51 12 8 14Z")}
    ${st("ffd775","M10 22Q32 17 54 22V24Q32 20 10 25ZM11 30 29 35 53 30 32 39ZM13 51V35L15 41 15 52 20 55Z")}
    ${st("773921","M15 7H21V32L18 37 15 32ZM43 7H49V32L46 37 43 32Z")}
    ${st("ffd465","M14 16H22V22H14ZM42 16H50V22H42Z")}
    ${st("4d3021","M16 18H20V20H16ZM44 18H48V20H44ZM32 25 42 35 32 46 22 35Z")}
    ${st("ffca4a","M32 25 41 34 32 44 23 34Z")}
    ${st("fff9bb","M32 25V34L23 34Z")}
    ${st("256164","M32 29 37 34 32 39 27 34Z")}
    ${st("9ffed2","M32 29 37 34 32 35 27 34Z")}`,egg:'<path fill="#f3d683" stroke="#996346" stroke-width="2" d="M32 3C10 3-7 61 32 61S54 3 32 3Z"/>'+st("fbffcd","M32 3C19 3 9 23 14 43L25 48 32 39 44 43C57 32 40 3 32 3Z")+st("40927a","M13 31 21 38 32 27 44 38 51 31V39L44 46 32 35 21 46 13 39ZM28 16 32 11 36 16 32 22ZM28 49 32 44 36 49 32 54Z"),mossling:st("387260","M3 4Q20 9 24 18H40Q44 9 61 4L54 35 61 43 32 60 3 43 10 35Z")+st("fee2a4","M8 11 23 24 13 31ZM56 11 41 24 51 31ZM4 41 23 36H41L60 41 32 58Z")+st("91d893","M8 33Q17 16 31 16 48 16 56 33L38 39 32 48 26 39Z")+st("fff8cf","M5 41 20 33 32 48 44 33 59 41 32 50ZM32 20 36 26 32 36 28 26Z")+st("1c2a30","M14 31 25 34 24 40 19 39ZM50 31 39 34 40 40 45 39ZM27 45H37L32 51Z")+st("75e68b","M32 19Q20 22 17 10 29 9 32 19 30 5 46 2 44 16 32 19Z"),sparkwing:st("bc5824","M32 23Q19 5 1 4L6 24 14 31 9 31 16 43 27 44 22 57 32 51 42 57 37 44 48 43 55 31 50 31 58 24 63 4Q45 5 32 23")+st("ffb941","M27 27 3 7 9 23 20 31 11 30 18 40 30 42ZM37 27 61 7 55 23 44 31 53 30 46 40 34 42Z")+st("fff0a1","M29 34 7 17 15 27 22 28ZM35 34 57 17 49 27 42 28ZM32 48 41 54 32 42 23 54Z")+st("284361","M21 14 32 19 43 14 42 25 39 37 32 47 25 37 22 25Z")+st("b2fff7","M23 23 30 26 29 30 26 29ZM41 23 34 26 35 30 38 29ZM32 30 35 34 32 38 29 34Z")+Ti,armor:st("26324c","M5 8 21 4 32 15 43 4 59 8 54 21 60 30 53 56 32 61 11 56 4 30 10 21Z")+st("6396a9","M6 9 20 5 32 17 44 5 58 9 50 24 32 33 14 24ZM10 30 32 39 54 30 48 51 32 56 16 51Z")+st("abdfdf","M20 5 32 17V33L14 24ZM10 30 32 39V56L16 51ZM44 5 58 9 47 10 32 17Z")+st("3e5371","M9 35 32 44 55 35 51 41 32 48 13 41Z")+st("ffd666","M32 20 39 28 32 37 25 28Z"),katana:st("354360","M12 42 58 2Q59 16 47 28L24 50Z")+st("75c9e6","M14 41 58 2 50 22 23 47Z")+st("e1fffe","M58 2Q55 19 42 29L22 48 19 44Z")+st("af4634","M2 54 15 40 24 48 10 62Z")+st("ffda74","M8 37 12 33 31 51 27 55ZM2 55 5 52 13 59 10 62ZM8 49 11 46 19 53 16 56Z")+Ti,gift:st("ae3a31","M9 23H55V57H9Z")+st("e75836","M5 18H59V30H5Z")+st("ffca4e","M27 17H37V57H27ZM5 19H59V24H5ZM32 19Q4 19 14 6 22 0 32 19 40 0 50 6 60 19 32 19Z")+Ti},Rf={"wood-bundle":"wood","stone-bundle":"stone","ore-bundle":"ore","egg-mossling":"egg","egg-sparkwing":"egg",attributePoints:"attribute",skillPoints:"skill",gold:"coins",coin:"coins",experience:"xp",backpack:"bag",chest:"gift",fragment:"fragments",pet:"mossling",machineGun:"machinegun"},Dh={wood:"#fabb76",stone:"#c4e0ea",ore:"#a4ceee",scrap:"#e5bba0",essence:"#d8a4ff",goldOre:"#ffcb52",coins:"#ffdb69",xp:"#ffce76",fragments:"#84d8ff",attribute:"#86f7c4",skill:"#ffc063",heart:"#ff808b",mossling:"#92f59f",sparkwing:"#ffd888","ember-rune":"#ff915a","frost-rune":"#72d6ff",rift:"#be8cfd",nova:"#73eaff",frost:"#77d7f0",prism:"#cb8dff"};function Op(s){return Object.hasOwn(Rf,s)?Rf[s]:s}const SM=new Set(["smg","rifle","pistol","shotgun","machinegun","launcher","prism","frost","rift","nova","ember-rune","frost-rune","optic","magazine","barrel","wrap","muzzle","edge","guard","sheath"]);function rs(s){const t=Op(s);let e=Object.hasOwn(Ac,t)?Ac[t]:Ac.gift;if(SM.has(t)){const n=Dh[t]??"#ffcd82";e=st("263349","M5 18 32 3 59 18V46L32 61 5 46Z")+`<path fill="${n}" fill-opacity=".12" stroke="${n}" stroke-width="2" d="M5 18 32 3 59 18V46L32 61 5 46Z"/>
        <g color="${n}">${Oi(t).replace("<svg ",'<svg x="11" y="11" width="42" height="42" ')}</g>`+st("fff0b0","M32 2 36 6 32 10 28 6ZM32 54 36 58 32 62 28 58Z")}return`<svg class="loot-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${e}</svg>`}const Cf={common:["Vanlig","#ccdbdf"],uncommon:["Ovanlig","#8bf1ad"],rare:["Sällsynt","#78bcff"],epic:["Episk","#cd9aff"],legendary:["Legendarisk","#ffbc58"],relic:["Relik","#6bf6e5"],mythical:["Mytisk","#ff849c"]};function wM(s){if(!s||typeof AudioContext>"u")return;let t;try{t=new AudioContext,t.resume().catch(()=>{})}catch{return}const e=t.createGain();e.gain.value=.21,e.connect(t.destination);const n=t.createBuffer(1,Math.ceil(t.sampleRate*.2),t.sampleRate),i=n.getChannelData(0);for(let l=0;l<i.length;l++)i[l]=Math.random()*2-1;function r(l,c,h){const d=t.createGain();return d.gain.setValueAtTime(1e-4,l),d.gain.linearRampToValueAtTime(h,l+.006),d.gain.exponentialRampToValueAtTime(1e-4,l+c),d.connect(e),d}function a(l,c,h,d=0,u=l,f="sine"){const p=t.currentTime+d,x=t.createOscillator();x.type=f,x.frequency.setValueAtTime(l,p),x.frequency.exponentialRampToValueAtTime(u,p+c),x.connect(r(p,c,h)),x.start(p),x.stop(p+c)}function o(l,c,h,d){const u=t.currentTime,f=t.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(l,u),f.frequency.exponentialRampToValueAtTime(c,u+h);const p=t.createBufferSource();p.buffer=n,p.connect(f).connect(r(u,h,d)),p.start(u),p.stop(u+h)}return{play(l,c){if(t.state!=="running")return;const h=293.66*2**([0,2,4,7,9,12,14,16][c%8]/12);if(l==="drop"&&o(1200,4900,.16,.22),l==="slam"&&(o(3100,200,.18,.6),a(186,.24,.68,0,43),a(h,.74,.35,.012,h,"triangle"),a(h*2.003,.48,.16,.024),a(h*3,.38,.066,.084)),l==="fly"&&a(h,.23,.09,0,h*2),l==="store"&&(a(220,.14,.47,0,87,"triangle"),a(h*2,.42,.22,.01),a(h*3,.28,.076,.045)),l==="finish"){a(146.83,1.1,.36);for(const[d,u]of[293.66,369.99,440,587.33,880].entries())a(u,1.4,.21,d*.074),a(u*2.001,.86,.055,d*.074+.115)}},close(){e.gain.setTargetAtTime(0,t.currentTime,.012),setTimeout(()=>{t.close().catch(()=>{})},64)}}}const EM=`<svg class="loot-compass" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <circle cx="100" cy="100" r="87" stroke-opacity=".55"/>
  <circle cx="100" cy="100" r="78" stroke-dasharray=".8 5.326" stroke-width="7"/>
  <circle cx="100" cy="100" r="71" stroke-opacity=".5"/>
  ${Array.from({length:8},(s,t)=>`<g transform="rotate(${t*45} 100 100)">
    <path d="M75 26 100 12 125 26M92 16 100 4 108 16 100 28Z" stroke-width=".8"/>
    <path d="M100 8 104 16 100 24 96 16Z" fill="currentColor"/>
    <path d="M100 28 116 69 84 69Z" opacity=".3"/>
  </g>`).join("")}
</svg>`,Bp='<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m4 10 4 4 8-9"/></svg>',TM='<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 4 6 6-6 6m8-12 6 6-6 6"/></svg>',AM='<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10h15m-7-7 7 7-7 7"/></svg>';function RM(s){const t=document.createElement("li"),e=s.rarity?.toLowerCase()??"",n=Object.hasOwn(Cf,e)?Cf[e]:null,i=Op(s.key),r=n?.[1]??(Object.hasOwn(Dh,i)?Dh[i]:"#ffe3a3");t.style.setProperty("--tint",r),t.innerHTML=`<div class="loot-piece">
    <span class="loot-art">${rs(i)}</span>
    <strong></strong>
    <span class="loot-label"></span>
    ${n?`<small>${n[0]}</small>`:""}
    <i>${Bp}</i>
  </div>`;const a=t.querySelector("strong");return a.textContent="+"+s.amount.toLocaleString("sv-SE"),s.amount>=1e4&&a.classList.add("loot-large"),t.querySelector(".loot-label").textContent=s.label.replace(new RegExp("(Färdighets|Attribut|Gravita|tions|Kulsprute|Automat|Hagel|Raket|Precisions|Handtags|Gnister)(?=\\p{L})","gu"),"$1­"),t.setAttribute("aria-hidden","true"),t}function Nh(s){const t=s.getBoundingClientRect();return{x:t.x+t.width/2,y:t.y+t.height/2,width:t.width}}function Uh(s,t,e,n,i){const r=document.createElement("i");return r.className="loot-spark",Object.assign(r.style,{left:t+"px",top:e+"px",width:n+"px",color:i}),s.append(r),r}function Rc(s,t,e,n){const{x:i,y:r,width:a}=Nh(t),o=Uh(s,i,r,a,e);o.className="loot-wave",o.animate([{transform:"scale(.65)"},{transform:"scale(2)",opacity:0}],{duration:440,easing:"ease-out"}).onfinish=()=>o.remove();for(let l=0;l<n;l++){const c=(l/n+Math.random()/n)*Math.PI*2,h=a*(.65+Math.random()*.6),d=Math.cos(c)*h,u=Math.sin(c)*h,f=Uh(s,i,r,4+Math.random()*11,l%3?e:"#fff");f.animate([{transform:`translate(${d*.31}px,${u*.31}px) scale(.3)`,opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.4},{transform:`translate(${d}px,${u}px) rotate(110deg) scale(0)`,opacity:0}],{duration:400+Math.random()*380,easing:"ease-out"}).onfinish=()=>f.remove()}}function CM(s,t,e,n,i){const r=Nh(t),a=Nh(e),o=a.x-r.x,l=a.y-r.y,c=Math.min(75,Math.hypot(o,l)*.24),h=[{transform:"translate(0,0) scale(.95)"},{transform:`translate(${o*.5+(o>0?-c:c)}px, ${l*.5-c}px) rotate(15deg) scale(1.15)`},{transform:`translate(${o}px, ${l}px) rotate(-24deg) scale(.2)`}];for(let d=5;d>=0;d--){const u=Uh(s,r.x,r.y,d?20-d*2:r.width,n);d||(u.className="loot-flight",u.append(t.cloneNode(!0))),u.animate(h,{duration:i,delay:d*12,easing:"cubic-bezier(.36,.02,.72,.53)",fill:"backwards"}).onfinish=()=>u.remove()}}function PM(s,t,e,n){if(!t.length)return n();const i=document.createElement("dialog");i.className="loot-reveal",i.setAttribute("aria-label",s),i.innerHTML=`<section class="loot-frame">
    <h2></h2>
    <div class="loot-hero">
      <div class="loot-dial" aria-hidden="true">
        ${EM}
        <div class="loot-bag">${rs("bag")}</div>
        <span class="loot-seal">${Bp}</span>
      </div>
      <div role="status" class="loot-count"></div>
    </div>
    <ul class="loot-grid" aria-label="Belöningar" aria-busy="true"></ul>
    <button type="button" autofocus>Hoppa över ${TM}</button>
  </section><div class="loot-effects" aria-hidden="true"></div>`;const r=i.querySelector("button"),a=i.querySelector(".loot-bag"),o=i.querySelector(".loot-effects"),l=i.querySelector(".loot-count"),c=i.querySelector("ul"),h=t.map(RM);c.append(...h),h.length<3&&c.classList.add("loot-few"),h.length>6&&c.classList.add("loot-many"),i.querySelector("h2").textContent=s,l.textContent=`Insamlat 0 / ${t.length}`,document.body.append(i),i.showModal();const d=wM(e),u=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let f=!1,p=()=>{};function x(){document.hidden&&p()}document.addEventListener("visibilitychange",x);function g(){if(!f)return p();i.open&&(document.removeEventListener("visibilitychange",x),d?.close(),i.close(),i.remove(),n())}r.onclick=g,i.oncancel=v=>{v.preventDefault(),g()},i.onkeydown=v=>{v.stopPropagation(),v.repeat&&["Escape","Enter"," "].includes(v.key)&&v.preventDefault()};function m(v,y,_){if(document.hidden||d?.play(v,y),v==="finish"){f=!0,i.classList.add("is-complete");for(const M of h)M.removeAttribute("aria-hidden");c.setAttribute("aria-busy","false"),c.scrollTop=0;const C=c.scrollHeight>c.clientHeight;C&&(c.tabIndex=0),o.replaceChildren(),r.innerHTML="Fortsätt "+AM,l.textContent=C?`Insamlat ${t.length} / ${t.length}`:"Allt insamlat",!u&&!document.hidden&&Rc(o,a,"#ffdc85",26);return}const w=h[y],A=w.querySelector(".loot-art"),T=w.style.getPropertyValue("--tint");if(v==="drop"){const C=w.getBoundingClientRect(),M=c.getBoundingClientRect();C.bottom>M.bottom?c.scrollTop+=C.bottom-M.bottom+5:C.top<M.top&&(c.scrollTop-=M.top-C.top+5),w.style.setProperty("--fall",_*.2+"ms"),w.classList.add("arrived")}else v==="slam"?Rc(o,A,T,11):v==="fly"?CM(o,A,a,T,_*.43):v==="store"&&(w.classList.add("stored"),l.textContent=`Insamlat ${y+1} / ${t.length}`,a.animate([{transform:"translateY(0)"},{transform:"translateY(6%) scale(1.18,.88)",offset:.16},{transform:"translateY(-8%) scale(.96,1.14)",offset:.48},{transform:"translateY(0)"}],{duration:Math.min(440,_),easing:"ease-out"}),Rc(o,a,T,13))}u?m("finish",t.length,0):p=MM(t.length,m)}const kM={build:"Byggplan",arsenal:"Arsenal",character:"Liv",pets:"Följeslagare",journal:"Journal"},Oa={goldOre:"Guldmalm",wood:"Trä",stone:"Sten",ore:"Malm",scrap:"Skrot",essence:"Essens"},LM={hearth:"Röj gläntan och bygg en lägereld.",home:"Bygg Livs stuga med ett tak över bädden.",forge:"Tillverka vapen, delar och runor.",shop:"Byt förnödenheter med återvändande expeditioner.",questboard:"Samla fältrapporter och förbered nästa uppdrag.",stash:"Förvara material och utrustning inför nästa försök.",hatchery:"Kläck ägg och låt dina följeslagare växa.",ripperdoc:"Förbered Liv för svårare expeditioner med teknologi."},IM={dash:"Förbättra utrymmet för snabba undanmanövrer.",counter:"Gör den tajmade pareringen till ett offensivt verktyg.","dual-wield":"Öppna vägen till ett snabbare avståndsbygge.",finisher:"Öppna ett avslut när fiendens balans bryts."},Xo={strength:"Styrka",agility:"Smidighet",vitality:"Uthållighet",precision:"Precision"},_a={melee:"Närstrid",ranged:"Distans",armor:"Skydd"},DM={prism:"PRS",frost:"FRS",edge:"EGG",guard:"PAR",sheath:"SLD",muzzle:"EKO",katana:"KAT",pistol:"PST",smg:"KPI",rifle:"AK",shotgun:"HAG",machinegun:"KSP",launcher:"RKT",armor:"VST","ember-rune":"ELD","frost-rune":"IS",optic:"SIK",magazine:"MAG",barrel:"PIP",wrap:"LIN"},zp="noll.loadout.ammo",Ma=60,zr={standard:{label:"Standard",description:"Vanliga projektiler med vapnets grundegenskaper."},hollow:{label:"Hålspets",description:"Högre skada mot lätt skyddade mål."},dumdum:{label:"Dumdum",description:"Mer balansskada mot oskyddade mål och sämre verkan mot rustning."},armor:{label:"Pansarbrytande",description:"Tränger igenom mål och kringgår tung rustning."},ice:{label:"Is",description:"Saktar ner träffade mål."},fire:{label:"Eld",description:"Antänder träffade mål."},poison:{label:"Gift",description:"Orsakar skada över tid."},electric:{label:"Elektrisk",description:"Laddar träffen med elektricitet."}};function Fh(s){return typeof s=="string"&&Object.hasOwn(zr,s)}function NM(){try{const s=JSON.parse(localStorage.getItem(zp)??"{}");return!s||typeof s!="object"||Array.isArray(s)?{}:Object.fromEntries(Object.entries(s).filter(t=>Fh(t[1])))}catch{return{}}}function An(s){return Object.keys(s)}function wt(s,t="",e=""){const n=document.createElement(s);return t&&(n.className=t),e&&(n.textContent=e),n}function ys(s){return An(Oa).filter(t=>(s[t]??0)>0).map(t=>`${s[t]} ${Oa[t].toLocaleLowerCase("sv-SE")}`).join(" · ")}function Tn(s,t=""){const e=wt("section","hideout-section");return e.append(wt("h3","",s)),t&&e.append(wt("p","hideout-muted",t)),e}function $e(s,t,e="ready"){const n=wt("article","hideout-item");n.dataset.state=e;const i=wt("div");i.append(wt("strong","",s),wt("span","hideout-detail",t));const r=wt("div","hideout-actions");return n.append(i,r),{view:n,text:i,actions:r}}class UM{root;progression;onChange;station="hearth";activeTab="build";message="";selectedItem="";inventoryPage=0;ammoByItem=NM();constructor(t,e,n){this.root=t,this.progression=e,this.onChange=n,t.classList.add("hideout-panel")}visit(t){this.station=t,this.select(t==="hatchery"?"pets":t==="ripperdoc"||t==="home"?"character":t==="hearth"||t==="questboard"?"journal":"arsenal"),this.root.scrollTop=0}select(t){this.activeTab=t,this.message="",this.render()}activeAmmo(){const t=this.progression.state.inventory.equipped.ranged,e=t?this.ammoByItem[t]:void 0;return Fh(e)?e:"standard"}selectAmmo(t,e){this.ammoByItem[t]=e;try{localStorage.setItem(zp,JSON.stringify(this.ammoByItem))}catch{}this.message=`${zr[e].label} laddad för nästa expedition.`,this.onChange?.(),this.render()}render(){const t=document.activeElement instanceof HTMLElement&&this.root.contains(document.activeElement)?document.activeElement.dataset.campAction:void 0,e=wt("nav","hideout-nav");e.setAttribute("aria-label","Fristaden");const n={hearth:["journal","character","build"],questboard:["journal","build"],home:["character","arsenal"],hatchery:["pets"],forge:["arsenal"],shop:["arsenal"],stash:["arsenal"],ripperdoc:["character"]};for(const a of n[this.station]){const o=wt("button","hideout-tab",kM[a]);o.type="button",o.dataset.campAction=`tab-${a}`,o.setAttribute("aria-pressed",String(this.activeTab===a)),o.addEventListener("click",()=>this.select(a)),e.append(o)}const i=wt("p","hideout-status",this.message);i.setAttribute("role","status");const r={build:()=>this.renderBuild(),arsenal:()=>this.renderArsenal(),character:()=>this.renderCharacter(),pets:()=>this.renderPets(),journal:()=>this.renderJournal()};if(this.root.replaceChildren(e,this.renderResources(),i,r[this.activeTab]()),t){const a=Array.from(this.root.querySelectorAll("[data-camp-action]")).find(o=>o.dataset.campAction===t);a&&!a.hasAttribute("disabled")&&a.focus({preventScroll:!0})}}action(t,e,n,i=!1,r=""){const a=wt("button","hideout-action",e);return a.type="button",a.dataset.campAction=t,a.disabled=i,a.addEventListener("click",()=>{try{const o=this.progression.state,l=n(),c=l!==!1&&l!==null&&!(typeof l=="object"&&l!==null&&"ok"in l&&l.ok===!1);this.message=c?r:"Handlingen kan inte genomföras ännu.",c&&this.onChange?.(o)}catch(o){this.message=o instanceof Error?o.message:"Handlingen kunde inte genomföras."}this.render()}),a}canPay(t){return An(Oa).every(e=>this.progression.state.resources[e]>=(t[e]??0))}renderResources(){const t=wt("div","hideout-inventory");t.setAttribute("aria-label","Material i förrådet");const e=wt("div","hideout-resource");e.innerHTML=rs("coins"),e.append(wt("span","","Mynt"),wt("b","",String(this.progression.state.coins))),t.append(e);for(const n of An(Oa)){const i=wt("div","hideout-resource");i.innerHTML=rs(n),i.append(wt("span","",Oa[n]),wt("b","",String(this.progression.state.resources[n]))),t.append(i)}return t}renderBuild(){const t=wt("div"),e=Tn("Byggprojekt","Gå till den gyllene markeringen på tomten och håll in handen för att bygga."),n=wt("div","hideout-list");for(const i of An(Ln)){const r=this.progression.buildInfo(i),a=r.blockedBy.length>0,o=!a&&this.canPay(r.cost),l=r.completed?"I drift":a?`${LM[i]} Först ${r.blockedBy.map(d=>Ln[d].label.toLocaleLowerCase("sv-SE")).join(", ")}.`:`${r.next??"Bygg"}${ys(r.cost)?` · ${ys(r.cost)}`:""}`,c=$e(r.label,l,r.completed?"done":o?"ready":"locked"),h=wt("div","hideout-construction");h.setAttribute("aria-label",`${r.phase} av ${Ln[i].phases.length} delsteg`);for(let d=0;d<Ln[i].phases.length;d+=1){const u=wt("span");u.dataset.built=String(d<r.phase),h.append(u)}c.text.append(h),n.append(c.view)}return e.append(n),t.append(e),t}renderCharacter(){const t=wt("div"),e=this.progression.state.hero,n=Tn(`Liv · nivå ${e.level}`,`${e.rarity} · ${e.xp} XP · ${e.attributePoints} attributpoäng`),i=wt("div","hideout-attributes");for(const c of An(Xo)){const h=c,d=$e(Xo[h],String(e.attributes[h]));d.actions.append(this.action(`attribute-${h}`,"+",()=>this.progression.spendAttribute(h),e.attributePoints<1,`${Xo[h]} ökade.`)),d.actions.firstElementChild?.setAttribute("aria-label",`Höj ${Xo[h].toLocaleLowerCase("sv-SE")}`),i.append(d.view)}n.append(i);const r=Tn("Färdighetsträd",`${e.skillPoints} färdighetspoäng`);for(const c of An(Hr)){const h=Hr[c],d=e.skills.includes(c),u=h.requires.filter(x=>!e.skills.includes(x)),f=u.length?` · Först ${u.map(x=>Hr[x].label).join(", ")}`:"",p=$e(h.label,d?"Upplåst":`${IM[c]} · ${h.cost} poäng${f}`,d?"done":u.length?"locked":"ready");d||p.actions.append(this.action(`skill-${c}`,"Lär dig",()=>this.progression.learnSkill(c),e.skillPoints<h.cost||!!u.length,`${h.label} upplåst.`)),r.append(p.view)}t.append(n,r);const a=ln.indexOf(e.rarity)+1;if(a<ln.length){const c=a*4,h=(a+1)*2,d=Tn("Minnesresonans",`Nästa steg ${ln[a]} · Nivå ${h} · ${c} essens`);d.append(this.action("ascend-hero","Stärk resonansen",()=>this.progression.ascendHero(),e.level<h||!this.canPay({essence:c}),"Minnesresonansen har stärkts.")),t.append(d)}const o=this.progression.buildInfo("ripperdoc").completed,l=Tn("Implantatklinik",o?"Installera teknik för nästa expedition.":"Bygg implantatkliniken för att installera teknik.");if(o)for(const c of An(za)){const h=za[c],d=e.implants.includes(c),u=$e(h.label,d?h.description:`${h.description} · ${ys(h.cost)}`,d?"done":this.canPay(h.cost)?"ready":"locked");d||u.actions.append(this.action(`implant-${c}`,"Installera",()=>this.progression.installImplant(c),!this.canPay(h.cost),`${h.label} installerad.`)),l.append(u.view)}return this.station==="ripperdoc"&&t.replaceChildren(l),t}renderJournal(){const t=this.progression.state.stats,e=Tn("Uppdrag","Fynd och profilpoäng följer med till nästa expedition."),n=this.progression.bonuses();e.append($e("Inför nästa resa","Fristaden ger +"+n.health+" liv, +"+Math.round(n.damage*100)+" % skada och +"+n.speed.toLocaleString("sv-SE")+" fart.").view);for(const r of An(Wr).sort((a,o)=>Number(this.progression.questReady(o)&&!this.progression.state.claimed.includes(o))-Number(this.progression.questReady(a)&&!this.progression.state.claimed.includes(a)))){const a=Wr[r],o=this.progression.state.claimed.includes(r),l=this.progression.questReady(r),c=r==="hunt"?" · "+Math.min(5,this.progression.state.wings)+"/5":"",h=$e(a.title,a.goal+c+" · "+ys(a.reward)+" · "+a.coins+" guldmynt",o?"done":l?"ready":"locked");o?h.actions.append(wt("strong","","✓")):l&&h.actions.append(this.action("quest-"+r,"Hämta belöning",()=>this.progression.claimQuest(r),!1,"Belöning hämtad.")),e.append(h.view)}if(this.station==="questboard"){const r=Tn("Signalarkiv","Lås upp ett nytt kraftkort för 3 essens. Ett starkare fynd ger fler startranger. Varje kraft kan upptäckas en gång."),a=wt("div","odds");for(const[o,l]of[["Common",40],["Uncommon",28],["Rare",18],["Epic",9],["Legendary",4],["Mythical",1]]){const c=wt("span","",o+" "+l+" %");c.dataset.rarity=o.toLowerCase(),a.append(c)}r.append(a);for(const o of this.progression.state.research){const l=wt("div","archive-reveal",(o.id==="rift"?"Gravitationsbrunn":"Polstjärna")+" · "+o.rarity);l.dataset.rarity=o.rarity.toLowerCase(),r.append(l)}this.progression.state.research.length<2&&r.append(this.action("discover","Avkoda · 3 essens",()=>this.progression.research(Math.random()),!this.canPay({essence:3}),"Kraftkortet finns nu i expeditionens kortlek.")),e.prepend(r)}const i=this.progression.buildInfo("questboard").completed;if(this.progression.state.signals>0){const r=Tn("Röstminne · Sera","”Jag ställde två koppar vid elden varje kväll. Den ena blev alltid kall. I natt var den tom när jag vaknade.”");r.classList.add("memory"),e.append(r)}return e.append($e("En signal under Salisbury",i?"Välj nästa expedition när du har förberett utrustningen.":"Färdigställ uppdragstavlan vid lägret.",i?"ready":"locked").view,$e("Dödsfall",String(t.deaths)).view,$e("Extraktioner",String(t.extractions)).view,$e("Kartsegrar",String(t.victories)).view,$e("Endless",this.progression.state.milestones.length?`Säkrade minuter ${this.progression.state.milestones.join(", ")}`:"Inga milstolpar säkrade").view),e}renderArsenal(){const t=wt("div");this.progression.state.inventory;const e=this.station==="forge"&&this.progression.buildInfo("forge").completed,n=this.renderEquipment(),i=this.renderInventory(e),r=Tn("Smedja",e?"Välj ett recept.":"Färdigställ smedjan innan du kan tillverka och bearbeta utrustning.");if(e){const l=this.progression.state.resources.goldOre,c=$e("Prägla guldmynt","1 guldmalm ger 18 mynt · Guldådern finns i nordost utanför ringen.",l?"ready":"locked");c.actions.append(this.action("mint","Prägla",()=>this.progression.mint(),!l,"18 mynt präglade.")),r.append(c.view);for(const h of An(ge)){const d=ge[h],u=this.canPay(d.cost),f=$e(d.label,ys(d.cost),u?"ready":"locked");f.actions.append(this.action(`forge-${h}`,"Tillverka",()=>this.progression.forge(h),!u,`${d.label} tillverkad.`)),r.append(f.view)}}const a=this.progression.buildInfo("shop").completed,o=Tn("Handelsbod",a?"Byt material i disken.":"Bygg handelsboden för att börja handla.");if(a)for(const l of An(ol)){const c=ol[l],h=this.canPay(c.cost),d=$e(c.label,`${ys(c.gain)} för ${ys(c.cost)}`,h?"ready":"locked");d.actions.append(this.action(`trade-${l}`,"Byt",()=>this.progression.trade(l),!h,"Material lagt i förrådet.")),o.append(d.view)}return this.station==="shop"?t.append(o):(t.append(n,i),e&&t.prepend(r)),t}inspectItem(t){const n=this.progression.state.inventory.items.findIndex(i=>i.id===t);n<0||(this.selectedItem=this.selectedItem===t?"":t,this.inventoryPage=Math.floor(n/Ma),this.message="",this.render())}renderEquipment(){const t=this.progression.state.inventory,e=Tn("Utrustad"),n=wt("div","hideout-equipment");for(const o of An(_a)){const l=t.items.find(h=>h.id===t.equipped[o]);if(!l){const h=wt("div","hideout-slot hideout-slot-empty");h.append(wt("span","",_a[o]),wt("strong","","Tom plats")),n.append(h);continue}const c=wt("button","hideout-slot");c.type="button",c.dataset.campAction=`slot-${o}`,c.dataset.rarity=l.rarity.toLowerCase(),c.setAttribute("aria-pressed",String(this.selectedItem===l.id)),c.setAttribute("aria-label",`${_a[o]}, ${ge[l.kind].label}, ${l.rarity}`),c.append(wt("span","",_a[o]),wt("strong","",ge[l.kind].label)),c.addEventListener("click",()=>this.inspectItem(l.id)),n.append(c)}const i=wt("div","paper-doll"),r=wt("div","doll-portrait");r.setAttribute("aria-label","Liv"),i.append(r,n),e.append(i,wt("p","hideout-muted","Dra föremål till en plats eller välj dem i ryggsäcken. Ditt distansvapen dyker upp i första kortvalet."));for(let o=0;o<n.children.length;o++){const l=n.children[o];l.dataset.equip=An(_a)[o]}const a=t.equipped.ranged;if(a){const o=this.activeAmmo(),l=wt("div","hideout-ammo"),c=this.pick("Ammunition till distansvapnet",An(zr).map(u=>({id:u,label:zr[u].label})));c.id="hideout-ammo-select",c.dataset.campAction="ammo",c.value=o,c.addEventListener("change",()=>{Fh(c.value)&&this.selectAmmo(a,c.value)});const h=wt("label","","Ammunition");h.htmlFor=c.id;const d=wt("p","hideout-muted",zr[o].description);d.id="hideout-ammo-description",c.setAttribute("aria-describedby",d.id),l.append(h,c,d),e.append(l)}return e}renderInventory(t){const e=this.progression.state.inventory,n=e.items.length,i=Math.max(1,Math.ceil(n/Ma));this.inventoryPage=Math.min(this.inventoryPage,i-1);const r=this.inventoryPage*Ma,a=e.items.slice(r,r+Ma),o=new Set(Object.values(e.equipped)),l=Tn("Ryggsäck",`${n} föremål`),c=wt("div","hideout-pack");c.setAttribute("aria-label","Ryggsäck, tio kolumner och sex rader");for(let d=0;d<Ma;d+=1){const u=a[d];if(!u){const x=wt("span","hideout-pack-empty");x.setAttribute("aria-hidden","true"),c.append(x);continue}const f=wt("button","hideout-pack-cell",DM[u.kind]);f.type="button",f.innerHTML=Oi(u.kind),f.dataset.item=u.id,this.drag(f,u),f.dataset.campAction=`item-${u.id}`,f.dataset.rarity=u.rarity.toLowerCase(),f.dataset.equipped=String(o.has(u.id)),f.setAttribute("aria-pressed",String(this.selectedItem===u.id));const p=`${ge[u.kind].label}, ${u.rarity}, nivå ${u.level}${o.has(u.id)?", utrustad":""}`;f.title=p,f.setAttribute("aria-label",p),f.addEventListener("click",()=>this.inspectItem(u.id)),c.append(f)}if(l.append(c),i>1){const d=wt("div","hideout-actions"),u=f=>{this.inventoryPage+=f,this.selectedItem=""};d.append(this.action("inventory-prev","Föregående",()=>u(-1),this.inventoryPage===0),wt("span","hideout-muted",`${this.inventoryPage+1} / ${i}`),this.action("inventory-next","Nästa",()=>u(1),this.inventoryPage>=i-1)),l.append(d)}const h=a.find(d=>d.id===this.selectedItem);if(h){const d=o.has(h.id),u=`${h.rarity} · Tier ${h.tier} · Nivå ${h.level}${d?" · Utrustad":""}`,f=$e(ge[h.kind].label,u,d?"done":"ready");f.view.dataset.rarity=h.rarity.toLowerCase(),l.append(f.view,this.renderItemActions(h,t,d))}return l}drag(t,e){t.addEventListener("pointerdown",n=>{if(n.button!==0)return;const{clientX:i,clientY:r,pointerId:a}=n,o=new AbortController,l={signal:o.signal};let c;const h=()=>{o.abort(),c?.remove()};t.setPointerCapture?.(a),t.addEventListener("pointermove",d=>{if(d.pointerId!==a||Math.hypot(d.clientX-i,d.clientY-r)<8)return;c||(c=wt("div","drag-icon"),c.innerHTML=Oi(e.kind),document.body.append(c)),c.style.transform="translate("+d.clientX+"px,"+d.clientY+"px) translate(-50%,-50%)";const u=this.root.getBoundingClientRect();d.clientY<u.top+54&&(this.root.scrollTop-=14),d.clientY>u.bottom-54&&(this.root.scrollTop+=14)},l),t.addEventListener("pointerup",d=>{if(d.pointerId!==a||(h(),!c))return;const u=document.elementFromPoint(d.clientX,d.clientY)?.closest("[data-equip],[data-item]");if(!u||!this.root.contains(u))return;const f=ge[e.kind].slot,p=u.dataset.item??this.progression.state.inventory.equipped[u.dataset.equip],x=f===u.dataset.equip?this.progression.equip(e.id):this.station==="forge"&&p&&(f==="rune"?this.progression.socketRune(p,e.id):f!=="melee"&&f!=="ranged"&&f!=="armor"&&this.progression.attachMod(p,f,e.id));this.message=x?"Utrustningen är uppdaterad.":"Föremålet passar inte här.",this.render()},l),t.addEventListener("lostpointercapture",h,l),t.addEventListener("pointercancel",h,l)})}renderItemActions(t,e,n){const i=wt("div","hideout-item-options"),r=wt("div","hideout-actions"),a=ge[t.kind],o=["melee","ranged","armor"].includes(a.slot);if(o&&r.append(this.action(`equip-${t.id}`,"Utrusta",()=>this.progression.equip(t.id),n,`${a.label} utrustad.`)),!e)return i.append(r),i;r.append(this.action(`upgrade-${t.id}`,`Uppgradera · ${t.level+1} skrot`,()=>this.progression.upgradeItem(t.id),t.level>=t.tier*3||!this.canPay({scrap:t.level+1}),"Föremålet fick en ny nivå."),this.action(`ascend-${t.id}`,`Höj tier · ${ys({ore:t.tier*3,essence:t.tier*2})}`,()=>this.progression.ascendItem(t.id),t.level<t.tier*3||t.tier>=5||!this.canPay({ore:t.tier*3,essence:t.tier*2}),"Föremålet har nått nästa tier.")),i.append(r);const l=this.progression.state.inventory.items,c=this.mountedIds(),h=l.filter(x=>x.id!==t.id&&x.kind===t.kind&&x.tier===t.tier&&x.rarity===t.rarity&&!c.has(x.id)&&!Object.values(this.progression.state.inventory.equipped).includes(x.id)),d=ln[ln.indexOf(t.rarity)+1];if(h.length&&d){const x=this.pick("Välj förbrukad kopia",h.map((m,v)=>({id:m.id,label:`${a.label} ${v+1} · Nivå ${m.level}`}))),g=wt("div","hideout-actions");g.append(x,this.action(`merge-${t.id}`,`Slå ihop · ${d}`,()=>this.progression.mergeItems(t.id,x.value),!1,"Kopiorna förenades.")),i.append(g)}const u=l.filter(x=>ge[x.kind].slot==="rune"&&!c.has(x.id)),f=l.find(x=>x.id===t.runeId);if(f&&i.append(this.action(`unsocket-${t.id}`,`Ta loss ${ge[f.kind].label}`,()=>this.progression.socketRune(t.id),!1,"Runan ligger nu lös i förrådet.")),u.length&&o){const x=this.pick("Välj runa",u.map(m=>({id:m.id,label:`${ge[m.kind].label} · ${m.rarity}`}))),g=wt("div","hideout-actions");g.append(x,this.action(`socket-${t.id}`,"Sätt i runa",()=>this.progression.socketRune(t.id,x.value),!1,"Runan är infattad.")),i.append(g)}const p={sight:"Sikte · mindre spridning",barrel:"Pipa · +12 % skada",magazine:"Magasin · +4 kapacitet",muzzle:"Ekomynning · +12 % hastighet",guard:"Parerplåt · +10 liv",sheath:"Vindslida · längre dash",wrap:"Lindning · +12 % hastighet",edge:"Runegg · +12 % skada"};for(const x of a.mods??[]){i.append(wt("small","hideout-muted",(t.mods[x]?"◆ ":"◇ ")+p[x]));const g=l.find(y=>y.id===t.mods[x]),m=l.filter(y=>ge[y.kind].slot===x&&!c.has(y.id)),v=wt("div","hideout-actions");if(g&&v.append(this.action(`detach-${t.id}-${x}`,`Ta loss ${ge[g.kind].label}`,()=>this.progression.attachMod(t.id,x),!1,"Delen ligger nu lös i förrådet.")),m.length){const y=this.pick("Välj kompatibel del",m.map(_=>({id:_.id,label:ge[_.kind].label})));v.append(y,this.action(`attach-${t.id}-${x}`,"Montera",()=>this.progression.attachMod(t.id,x,y.value),!1,"Delen monterades."))}v.childElementCount&&i.append(v)}if(!n&&!c.has(t.id)){const x=wt("details","hideout-salvage");x.append(wt("summary","","Bryt ned föremålet"),wt("p","hideout-muted",`${a.label} förbrukas och blir material.`)),x.append(this.action(`salvage-${t.id}`,"Bekräfta nedbrytning",()=>this.progression.salvageItem(t.id),!1,"Material lagt i förrådet.")),i.append(x)}return i}mountedIds(){const t=new Set;for(const e of this.progression.state.inventory.items){e.runeId&&t.add(e.runeId);for(const n of Object.values(e.mods))t.add(n)}return t}pick(t,e){const n=wt("select","hideout-select");n.setAttribute("aria-label",t);for(const i of e){const r=wt("option","",i.label);r.value=i.id,n.append(r)}return n}renderPets(){const t=this.progression.state.pets,e=this.progression.buildInfo("hatchery").completed,n=Tn("Djurhuset",e?"Sköt om djuren och välj vem som följer med ut.":"Bygg ett djurhus för att ta hand om dina fynd.");t.length||n.append(wt("p","hideout-empty","Inga ägg ännu. Skaffa essens under en expedition."));for(const i of t)n.append(this.renderPet(i,e));if(e){const i=wt("div","hideout-actions"),r=this.progression.state.resources.essence<1;i.append(this.action("egg-mossling","Kalkrävsägg · 1 essens",()=>this.progression.findEgg("mossling"),r,"Kalkrävsägget ligger i djurhuset."),this.action("egg-sparkwing","Gnisterägg · 1 essens",()=>this.progression.findEgg("sparkwing"),r,"Gnisterägget ligger i djurhuset.")),n.append(i)}return n}renderPet(t,e){const n=t.species==="mossling"?"Kalkräv":"Gnistervinge",i={egg:"Ägg",juvenile:"Unge",adult:"Vuxen"},r={home:"Vila",patrol:"Patrull",expedition:"Expedition"},a=$e(n,[i[t.stage],r[t.assignment]].filter(Boolean).join(" · "),t.assignment==="expedition"?"done":"ready");if(e){const o=this.progression.state.resources.essence;if(t.stage!=="adult"){const l=t.stage==="egg"?"Kläck · 1 essens":"Mata · 1 essens";a.actions.append(this.action(`care-${t.id}`,l,()=>this.progression.petCare(t.id),o<1,`${n} växte.`))}if(t.stage==="adult"){const l=[{id:"home",label:"Vila"},{id:"patrol",label:"Patrull"},{id:"expedition",label:"Expedition"}],c=this.progression.state.pets.some(d=>d.id!==t.id&&d.assignment==="expedition");for(const d of l){const u=t.assignment===d.id||d.id==="expedition"&&c;a.actions.append(this.action(`pet-${t.id}-${d.id}`,d.label,()=>this.progression.assignPet(t.id,d.id),u,`${n} tilldelad ${d.label.toLocaleLowerCase("sv-SE")}.`))}const h=this.progression.state.pets.filter(d=>d.stage==="adult"&&d.species===t.species&&d.id!==t.id&&d.assignment==="home");if(h.length&&t.assignment==="home"){const d=this.pick("Välj förälder",h.map((u,f)=>({id:u.id,label:`${n} ${f+1}`})));a.actions.append(d,this.action(`breed-${t.id}`,"Avla · 3 essens",()=>this.progression.breedPets(t.id,d.value),o<3,"Ett nytt ägg har lagts till."))}}}return a.view}}function FM(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new be;let c=0;for(let h=0;h<s.length;++h){const d=s[h];let u=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in d.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(d.attributes[f]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in d.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(d.morphAttributes[f])}if(t){let f;if(e)f=d.index.count;else if(d.attributes.position!==void 0)f=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(e){let h=0;const d=[];for(let u=0;u<s.length;++u){const f=s[u].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+h);h+=s[u].attributes.position.count}l.setIndex(d)}for(const h in r){const d=Pf(r[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,d)}for(const h in a){const d=a[h][0].length;if(d===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<d;++u){const f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][u]);const p=Pf(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}return l}function Pf(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const a=new t(r),o=new He(a,e,n);let l=0;for(let c=0;c<s.length;++c){const h=s[c];if(h.isInterleavedBufferAttribute){const d=l/e;for(let u=0,f=h.count;u<f;u++)for(let p=0;p<e;p++){const x=h.getComponent(u,p);o.setComponent(u+d,p,x)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}const yi={capsule:{x:0,y:44},antenna:{x:4,y:33},blade:{x:-3,y:21},stone:{x:0,y:0}},on={x:-16,y:-6},{capsule:Oh,antenna:Qs,blade:ts}=yi,{smoothstep:Zr,lerp:Cc}=Re,Ka=Math.PI*2;function Qi(s){return s>=Qs.y?Cc(Qs.x,Oh.x,Zr(s,Qs.y,Oh.y)):s>=ts.y?Cc(ts.x,Qs.x,Zr(s,ts.y,Qs.y)):Cc(0,ts.x,Zr(s,10,ts.y))}function Vp(s,t,e){const n=Math.hypot(s,t);return e?Math.min(Math.abs(s+Math.sin(t*.31)*1.4)+.25,Math.abs(t-s*(on.y/on.x)-Math.sin(s*.46)*.46),Math.abs(n-18.9+Math.sin((s+t)*.5)*.9)+.5,Math.abs(n-10.1)+.88):Math.min(Math.abs(s-Qi(t))+Math.max(0,-t,t-46),Math.abs(n-8.6)+.6)}class Mi{pieces=new Map;part=new xe;add(t,e,n,i,r,a,o,l,c=0,h=0,d=0){const u=this.part;u.position.set(n,i,r),u.scale.set(a,o,l),u.rotation.set(d,c,h,"YXZ"),u.updateMatrix(),this.pieces.has(t)||this.pieces.set(t,[]),this.pieces.get(t).push({matrix:u.matrix.clone(),color:e})}build(t){const e=new oe;e.name=t;const n=new Ee({roughness:.82,flatShading:!0}),i=new Un({toneMapped:!1}),r=new nt;for(const[a,o]of this.pieces){const l=a==="rock"?new aa(.55):a==="post"?new Ds(.4,.5,1,9):a==="spark"?new Cs(.5):new _i,c=a!=="lamp"&&a!=="spark",h=new Rn(l,c?n:i,o.length);for(let d=0;d<o.length;d++)h.setMatrixAt(d,o[d].matrix),h.setColorAt(d,r.setHex(o[d].color));h.castShadow=h.receiveShadow=c,e.add(h)}return e}}function $r(s,t,e,n=1){return new ne(new eo(s-t,s,64).rotateX(-Math.PI/2),new Un({color:e,transparent:!0,opacity:n,depthWrite:!1,toneMapped:!1}))}const nr=14144953,Ls=3688272,Us=1318696,as=10641975,bi=16759126,cn=9240545;function OM(){const s=new Mi,t=new Mi,e=new oe;e.name="pod";const n=new oe;n.name="pod-lid";const i=(r,a,o,l,c,h=0)=>{const d=new ne(new yd(l,1.75,4,12),new Ee({color:a,emissive:h,metalness:.37,roughness:h?.22:.52}));d.rotation.x=Math.PI/2,d.position.y=o,d.scale.z=c,d.castShadow=d.receiveShadow=!0,r.add(d)};i(e,Ls,.38,.84,.57),i(e,nr,.6,.8,.36),i(e,Us,.72,.68,.3),i(n,2122090,.96,.66,.62,402732);for(const r of[-1,1]){s.add("box",4809067,0,.91,r*.78,.76,.1,.39),s.add("lamp",cn,0,.98,r*.78,.38,.035,.049),s.add("box",nr,0,.61,r*1.5,.82,.52,.3),s.add("box",Us,r*.82,.39,0,.18,.6,1.8),s.add("lamp",cn,r*.83,.7,0,.065,.065,1.46),t.add("box",Ls,r*.61,.96,0,.088,.18,1.87),t.add("lamp",cn,r*.56,1.155,0,.044,.054,1.76),t.add("box",nr,0,1.245,r*1.08,.91,.15,.12);for(const a of[-1,1])s.add("box",Ls,r*.79,.24,a*1.08,.45,.49,.54,r*a*.35),s.add("box",nr,r*.77,.55,a*1.08,.33,.21,.5,r*a*.35),s.add("lamp",bi,r*.76,.66,a*1.08,.31,.04,.105,r*a*.35)}return t.add("lamp",cn,0,1.38,-.57,.33,.04,.05),t.add("lamp",cn,0,1.38,-.57,.05,.04,.33),n.add(t.build("pod-frame")),e.add(s.build("pod-cradle"),n),{body:e,lid:n}}function BM(){const s=new Mi;s.add("box",Ls,0,.37,0,1.12,.74,.85,.15),s.add("box",Us,0,.74,0,.94,.13,.74,.15),s.add("box",nr,-.35,.82,0,.22,.18,.82,.15),s.add("post",Ls,.08,1.25,0,.26,1.12,.26,0,-.22),s.add("post",nr,.43,1.95,0,.2,.67,.2,0,-.92),s.add("lamp",16738106,.73,2.165,0,.2,.14,.12,0,-.92),s.add("post",Ls,-1.65,.12,-.68,.18,1.85,.18,.54,-1.55);for(let e=0;e<4;e++)s.add("lamp",e===3?16738377:bi,-.02+e*.14,.83,.1,.068,.08,.26,.15),s.add("box",nr,-1.22-.37*e,.16,-.93+e*.22,.08,.08,1.45-.15*e,.54);const t=s.build("relay");return t.position.set(Qs.x,0,Qs.y),t}function zM(){const s=new Mi;s.add("box",9616595,0,.75,0,.16,1.5,.08),s.add("lamp",15204351,.05,.75,.054,.089,1.46,.04),s.add("post",as,0,1.56,0,.62,.09,.4),s.add("lamp",bi,0,1.6,0,.57,.05,.16),s.add("box",Us,0,1.96,0,.16,.7,.14);for(let e=0;e<5;e++)s.add("box",13130052,0,1.74+e*.115,0,.174,.06,.158,0,-.35);s.add("lamp",bi,0,2.34,0,.17,.09,.18);const t=s.build("trail-blade");return t.rotation.set(-.49,0,-.83),t.position.set(ts.x-.7,.16,ts.y+.24),t}function VM(){const s=new Mi;s.add("post",Ls,0,.21,0,1.69,.42,1.69),s.add("post",as,0,.44,0,1.4,.13,1.4),s.add("post",Us,0,.51,0,1.18,.15,1.18),s.add("lamp",cn,0,.604,0,.064,.03,.7);for(const n of[-1,1])s.add("lamp",cn,.12*n,.604,-.077,.063,.03,.335,-.77*n),s.add("lamp",cn,.095*n,.604,.067,.063,.03,.29,-.77*n);for(let n=0;n<12;n++){const i=n*Ka/12;s.add("lamp",n%3?cn:bi,Math.sin(i)*.64,.51,Math.cos(i)*.64,.046,.03,.105,i)}const t=s.build("rune-button"),e=$r(.46,.025,cn);return e.position.y=.606,t.add(e),t}class GM extends oe{beat="off";blade=zM();rune=VM();pulse=$r(1.11,.046,cn);halo=$r(1.26,.025,cn,.54);shock=$r(1,.045,16734298);light=new Fr(cn,13,6);waterTime;started;constructor(t){super(),this.name="salisbury-trail";const{stream:e,banks:n,bridge:i}=qM(t);this.waterTime=e.material.uniforms.seconds,this.add(e,n,i);const r=new Mi,a=[7964285,6058087,9672323,5202519];for(const o of[40,35,30,25,19,15,11]){const l=Qi(o)+(o%2?-2.35:2.35);for(let c=0;c<4;c++){const h=.97-.16*c;r.add("rock",a[c],l+Math.sin(c)*.07,.11+.204*c,o,h,.31,h*.82,c*1.95)}r.add("spark",cn,l,.93,o,.17,.32,.17)}for(let o=0;o<72;o++){const l=t()*Ka,c=1.8+t()**2*2.15,h=.06+t()*.32;r.add(o%6?"rock":"box",o%6?a[o%4]:Ls,Math.sin(l)*c,.04,Oh.y+Math.cos(l)*c*1.25,h,h*.7,h*1.55,l)}r.add("rock",3490622,ts.x,.14,ts.y,1.95,.57,1.19,.27),this.add(r.build("trail-cairns"),this.blade,BM(),this.rune,this.pulse,this.halo,this.light,this.shock)}setBeat(t){if(t===this.beat||(this.beat=t,this.started=void 0,this.visible=t!=="off",t==="off"))return;this.blade.visible=t==="antenna"||t==="blade",this.shock.visible=t==="capsule";const{x:e,y:n}=yi[t];this.pulse.position.set(e,.079,n),this.halo.position.set(e,.081,n),this.light.position.set(e,1.74,n+.22)}animate(t,e,n){if(!this.visible)return;this.waterTime.value=t,this.started??=t;const i=t-this.started,r=Math.sin(t*3.1),a=this.beat==="capsule"?1.8:this.beat==="stone"?1.53:1;if(this.pulse.scale.setScalar(a*(1+.04*r)),this.halo.scale.setScalar(a*(1-.053*r)),this.light.intensity=10+2.5*r,this.blade.position.y=.29+Math.sin(t*2.5)*.055,n&&this.beat==="antenna"){const l=Zr(i,.18,1.53);n.position.x=1.11*l,n.position.y=Math.sin(l*Math.PI)*.31,n.rotation.z=-l*.14}const o=this.beat==="capsule"?Zr(i,0,1.15):0;this.rune.position.y=.26-o*.5,this.rune.rotation.y=o*Ka*1.5,this.beat==="capsule"&&(this.shock.position.y=.08,this.shock.visible=i<2,this.shock.scale.setScalar(1+i*6.4),this.shock.material.opacity=1-Zr(i,.5,2))}}function HM(){const s=new Mi,t=6833201,e=11698765,n=11093046;for(const i of[-1,1]){const r=i*1.77;s.add("post",t,r,1.23,-1.68,.19,2.45,.19),s.add("post",as,r,2.48,-1.68,.27,.2,.27),s.add("box",e,r,2.31,-1.41,.14,.13,2.32),s.add("post",t,r,.55,-1.28,1.12,.23,1.12,0,Math.PI/2),s.add("post",e,r+.09*i,.55,-1.28,.73,.19,.73,0,Math.PI/2),s.add("post",Us,r,1.99,-.41,.07,.7,.07),s.add("lamp",bi,r,1.65,-.41,.23,.37,.23);for(const a of[1.46,1.85])s.add("post",as,r,a,-.41,.35,.08,.35);s.add("box",e,i*1.42,.43,-.38,.8,.89,.76);for(const a of[.19,.6,.86])s.add("box",t,i*1.42,a,-.38,.84,.097,.79);for(let a=0;a<5;a++){const o=i===1?16562267:8510159;s.add("spark",o,i*1.42+Math.sin(a*3.2)*.49,.98,-.38+Math.cos(a*2.2)*.2,.12,.22+.3*Math.sin(a*.7),.13,a,.32-a*.14)}}for(let i=0;i<9;i++){const r=i%2?15650701:n,a=(i-4)*.445;s.add("box",r,a,2.52,-1.91,.446,.067,1.21,0,0,-.41),s.add("box",r,a,2.52,-.83,.446,.067,1.18,0,0,.41),s.add("box",r,a,2.15,-.3,.443,.31,.065),s.add("post",r,a,2.01,-.3,.48,.06,.25,0,0,1.57)}s.add("box",t,0,.56,-1.47,3.38,.86,1.71),s.add("box",e,0,1,-1.47,3.51,.16,1.77);for(let i=-4;i<=4;i++)s.add("rock",i%2?10840132:7955016,i*.36,1.24,-.94,.39,.46,.46,i);s.add("box",n,0,.006,.58,2.52,.045,2.62);for(const i of[-1,1]){s.add("box",bi,i*1.15,.033,.58,.051,.012,2.62);for(let r=0;r<16;r++)s.add("box",14859127,r*.155-1.16,.028,.58+i*1.35,.067,.02,.22)}return s.add("box",13535558,0,.038,.67,1.4,.017,1.4,Math.PI/4),s.add("box",8860474,0,.052,.67,1.21,.017,1.21,Math.PI/4),s.build("trader-wagon")}function WM(){const s=new Mi,t=3229016,e=6768503;s.add("post",t,0,.78,0,.83,.93,.76),s.add("post",as,0,.92,0,.83,.13,.75),s.add("rock",e,0,1.22,0,1.15,.72,.86),s.add("post",13794621,0,1.41,0,.84,.22,.75),s.add("rock",Us,0,1.63,0,.61,.58,.59),s.add("post",5649706,0,1.84,-.07,1.04,.14,.91,0,-.09,-.17),s.add("post",as,0,1.99,-.11,.64,.29,.63,0,-.09,-.17),s.add("rock",2652788,-.36,2.07,0,.21,.66,.12,.3,.44);for(const n of[-1,1])s.add("lamp",bi,n*.1,1.64,.274,.083,.066,.055),s.add("rock",Us,n*.18,.19,.04,.31,.38,.53),s.add("post",t,n*.41,1.08,.18,.25,.49,.27,0,-.16*n,-.53),s.add("rock",9921342,n*.39,.92,.33,.25,.24,.23);return s.add("box",as,.08,.84,.4,.39,.31,.18),s.add("lamp",bi,.09,.92,.51,.09,.06,.04),s.add("post",7358005,-.47,.93,.4,.085,1.86,.085,0,.056),s.add("spark",cn,-.53,1.91,.4,.18,.31,.18),s.build("wandering-trader")}class XM extends oe{keeper=WM();ward=$r(di,.065,16760422,.78);marker=$r(1.47,.038,16768389);constructor(t){super(),this.name="forest-camp";const e=new Mi,n=Math.atan2(on.x,on.y);for(let r=0;r<96;r++){const a=n+r*Ka/96,o=Math.sin(a)*di,l=Math.cos(a)*di,c=r===2||r===94;if(c||r%6===0&&r>0){const h=c?2:.67;e.add("rock",6644048,o,.15,l,.58,.45,.6,a),e.add("post",7688760,o,h*.5,l,.24,h,.24,a),e.add("lamp",c?16767612:bi,o,h,l,.23,c?.58:.24,.23,a),e.add("post",as,o,h+(c?.29:.135),l,.41,.09,.41,a),c&&(e.add("post",as,o,h-.29,l,.37,.1,.37,a),e.add("box",11486266,o-Math.sin(a)*.31,h-.57,l-Math.cos(a)*.31,.05,.64,.53,a))}else e.add("rock",9863784,o,.017,l,.25+t()*.22,.14,.29,a),e.add("lamp",16761456,o,.094,l,.044,.014,r%3?.19:.36,a)}for(let r=0;r<200;r++){const a=r*Ka/200,o=Yn+.4+t()*.61,l=.19+t()*.95;e.add("rock",r%2?5661265:7958107,Math.sin(a)*o,l*.19,Math.cos(a)*o,.84+t(),l,.75+t()*.42,a)}this.ward.name="camp-boundary",this.ward.position.y=.045,this.marker.position.y=.086;const i=new oe;i.position.set(on.x,0,on.y),i.rotation.y=.39,i.add(HM(),this.keeper,this.marker),this.add(i,e.build("camp-lanterns"),this.ward)}animate(t,e){this.ward.material.opacity=.63+.15*Math.sin(t*1.7),this.marker.scale.setScalar(1+.035*Math.sin(t*2.9));const n=(e?.x??0)-on.x,i=(e?.y??0)-on.y,r=n*n+i*i<20,a=Math.sin(t*.74)*.39;this.keeper.position.set(a,.04+Math.abs(Math.sin(t*2.22))*.035,.29+a*.15),this.keeper.rotation.y=r?Math.atan2(n,i)-.39:Math.cos(t*.74)*.61,this.keeper.rotation.z=Math.sin(t*2.22)*.039}}function Bh(s){return 27-(s-.5)*.62+Math.sin((s-.5)*.77)*.31}function qM(s){const t=new Mi,e=new Ns(43,3.2,66,1).rotateX(-Math.PI/2),n=e.getAttribute("position");for(let c=0;c<n.count;c++){const h=n.getX(c);n.setXYZ(c,h,.004,Bh(h)+n.getZ(c)*(1+Math.cos(h*1.15)*.13))}const i=new Fn({uniforms:{seconds:{value:0}},vertexShader:`
      varying vec2 vUV;
      void main() {
        vUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      uniform float seconds;
      varying vec2 vUV;
      void main() {
        float a = abs(vUV.y - 0.5) * 2.0;
        float t = vUV.x * 126.0 + seconds * 1.7;
        float u = sin(t + cos(vUV.y * 19.0 + t * 0.25));
        float w = sin(vUV.y * 86.0 + t + u * 3.4);
        float crest = smoothstep(0.9, 1.0, u * w) + 0.5 * smoothstep(0.78, 1.0, a + 0.08 * w);
        vec3 base = mix(vec3(0.012, 0.078, 0.088), vec3(0.098, 0.39, 0.30), a * a + u * 0.055);
        gl_FragColor = vec4(base + vec3(0.22, 0.38, 0.4) * crest, 0.88);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1}),r=new ne(e,i);r.name="chalk-stream";for(let c=0;c<180;c++){const h=(s()-.5)*38,d=Bh(h)+(c%2?1:-1)*(1.36+s()*.62),u=s()**2*.69+.1;Math.abs(h-Qi(d))>1.64&&t.add("rock",[9738112,4545616,5927781][c%3],h,.017,d,u*1.34,u*.95,u,.67)}const a=t.build("stream-banks"),o=new Mi;for(let c=-7;c<=7;c++){const h=.065-c*c*.001;o.add("box",[8934960,10057030,7753780,9464389][(c+7)%4],(s()-.5)*.15,h,c*.33,2.93,.089,.296,(s()-.5)*.032)}for(const c of[-1,1]){const h=c*1.27;o.add("box",5386022,h,.076,0,.13,.13,4.93);for(const d of[-2.26,0,2.26])o.add("post",5846826,h,.41,d,.2,.89,.2),o.add("post",12888176,h,.74,d,.237,.13,.237),d!==0&&o.add("spark",bi,h,.96,d,.19,.28,.19);for(let d=0;d<12;d++){const u=(d+.5)*Math.PI/6;o.add("box",12556889,h,.7-.22*Math.abs(Math.sin(u)),-2.26+(d+.5)*.377,.048,.048,.406,0,0,Math.cos(u)*Math.sign(Math.sin(u))*.3)}}const l=o.build("footbridge");return l.position.set(.5,0,27),l.rotation.y=.56,{stream:r,banks:a,bridge:l}}const Vr={salisbury:{sky:1124133,ground:3493445,stone:8884871,forest:3560778,glow:8978400,sun:16770748,fill:10669537,fog:.022},quarry:{sky:1581348,ground:4999488,stone:9536633,forest:5260349,glow:16761736,sun:15192746,fill:10267071,fog:.027},vault:{sky:1122090,ground:2702661,stone:4610915,forest:3491415,glow:8060888,sun:10668259,fill:9219008,fog:.026},gobekli:{sky:3286815,ground:7493443,stone:10390120,forest:5457706,glow:16763010,sun:16765094,fill:12497060,fog:.02},desert:{sky:3217964,ground:6961990,stone:10580081,forest:4861261,glow:16755363,sun:16759950,fill:12101082,fog:.022},antarctica:{sky:1188914,ground:6458003,stone:6715008,forest:3497328,glow:10155519,sun:14020607,fill:10275071,fog:.02},hollow:{sky:1053478,ground:3487823,stone:5395060,forest:3486553,glow:11377663,sun:10140414,fill:10785256,fog:.022},hideout:{sky:2438964,ground:5398597,stone:7238756,forest:3558448,glow:16170881,sun:16766353,fill:11061964,fog:.019}};function Aa(s){let t=s>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function js(s,t,e=!1){const n=Re.smoothstep(Math.hypot(s,e?Math.min(t,0):t),28,42);return-.035+(Math.sin(s*.19)*.42+Math.sin(t*.25+s*.08)*.28+Math.cos(s*.31-t*.23)*.13)*n}function Pc(s){const t=Aa(s),e=new _i(1,1,1,6,8,6),n=e.getAttribute("position"),i=new Float32Array(n.count*3),r=t()*6;for(let a=0;a<n.count;a++){const o=n.getX(a),l=n.getY(a),c=n.getZ(a),h=Math.sin(o*9+l*14+c*6+r),d=Math.sin(o*53+l*27-c*17+r),f=1-Math.pow(Math.abs(o)*2*Math.abs(l)*2*Math.abs(c)*2,1.15)*.22+h*.048+d*.021;n.setXYZ(a,o*f+.065*l,l*f+.024*Math.cos(o*10+c*6),c*f-.075*l);const p=.8+.14*h+.09*d+l*.2;i.set([p*.97,p,p*.94],a*3)}return e.setAttribute("color",new He(i,3)),e.computeVertexNormals(),e}function YM(s){const e=new Uint8Array(65536);for(let i=0;i<128;i++)for(let r=0;r<128;r++){const a=r/128*Math.PI*2,o=i/128*Math.PI*2,c=221+Math.sin(a*3+o*5+Math.cos(o*8))*Math.cos(o*9-a*7)*20-s()*31;e.set([c,c,c,255],(r+i*128)*4)}const n=new Al(e,128,128);return n.wrapS=n.wrapT=cl,n.repeat.set(28,28),n.magFilter=Ye,n.minFilter=ws,n.generateMipmaps=!0,n.needsUpdate=!0,n}function jM(s,t){const e=s===Vr.hideout,n=s===Vr.salisbury,i=n||e,r=i?new Ns(74,86,118,138):new Ns(150,150,170,170);n&&r.translate(0,-9,0),r.rotateX(-Math.PI/2);const a=r.getAttribute("position"),o=new Float32Array(a.count*3),l=new nt(s.ground),c=l.clone().multiplyScalar(1.28),h=l.clone().lerp(new nt(7693655),.29),d=new nt,u=new nt(e?10057550:9600097),f=new nt(e?5400119:6977093),p=new nt(3156522);for(let m=0;m<a.count;m++){const v=a.getX(m),y=a.getZ(m),_=Math.hypot(v,y),w=Math.sin(v*.3+y*.109)*Math.sin(y*.25-v*.17);if(i){const A=Math.sin(y*2+v*1.5)*Math.cos(v*.8-y*1.8),T=Vp(v,y,e)+A*.27+(t()-.5)*.35,C=1-Re.smoothstep(T,.55,2.2),M=e?1-Re.smoothstep(_,di-1,di+2.5):0;if(d.copy(l).lerp(f,.3+w*.28+A*.13).lerp(u,Math.max(M*.34,C*(.78+.18*A))).multiplyScalar((.72+t()*.38+w*.21)*(e?.7+M*.44:1)),n){const S=Math.hypot(v,(y-yi.capsule.y)*.68)+A*.47;d.lerp(p,1-Re.smoothstep(S,.95,3.2))}}else{const A=Math.max(0,1-Math.abs(v+Math.sin(y*.14)*2.7)/3.5)*.65,T=Math.max(0,1-Math.abs(_-10.1)/1.95)*.45;d.copy(l).lerp(c,.43+w*.34).lerp(h,Math.max(A,T)).multiplyScalar(.78+t()*.29)}o.set([d.r,d.g,d.b],m*3),a.setY(m,js(v,y,n))}r.setAttribute("color",new He(o,3)),r.computeVertexNormals();const x=YM(t),g=new ne(r,new Ee({vertexColors:!0,map:x,bumpMap:x,bumpScale:.08,roughness:.97}));return g.receiveShadow=!0,g}function ZM(){const s=new aa(1,0),t=s.getAttribute("position");for(let e=0;e<t.count;e++){const n=t.getX(e),i=t.getY(e),r=t.getZ(e),a=1+Math.sin(n*21-r*13+i*15)*.18;t.setXYZ(e,n*a,i*a,r*a)}return s.computeVertexNormals(),s}const $M=4,zh=12,kc=128,KM={tree:[8957776,11975030,13280617],crystal:[11967487,8813311,15194623],rock:[9669237,11905419,6973530]};function Vn(s){return Math.max(-zh,Math.min(zh,Math.floor(s/$M)))}function Lc(s,t){return s+t*(zh*2+1)}class JM{root=new oe;campStructures=new oe;capsule;lid;trail;camp;sunlight;hero=new xt(1e3,1e3);wind={value:0};construction=[];buildingProgress={};time=0;water=[];emitters=[];motes;biome;scenery=new Map;shakenTrees=new Set;trunkMesh;crownMesh;debrisMesh;debris=Array.from({length:kc},()=>({life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,spin:0,size:0,color:0,leaf:!1}));debrisCursor=0;debrisActive=0;debrisRandom=Aa(25);matrix=new It;debrisTransform=new xe;debrisColor=new nt;scene;constructor(t){this.scene=t,this.scene.add(this.root),this.setBiome("salisbury")}setBiome(t,e=1933){if(this.biome===t&&e===this.root.userData.seed)return;this.clear(),this.biome=t,this.root.userData.seed=e;const n=Vr[t],i=Aa(e);this.debrisRandom=Aa(e^8337828),this.scene.background=new nt(n.sky),this.scene.fog=new gd(n.sky,n.fog),this.root.add(new kg(n.fill,2303276,1.78));const r=new mc(n.sun,t==="hideout"?2.55:2.1);this.sunlight=r,r.position.set(-15,23,-10),r.castShadow=!0,r.shadow.bias=-29e-5,r.shadow.normalBias=.045,r.shadow.radius=3,r.shadow.mapSize.set(1536,1536),Object.assign(r.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.5,far:77});const a=new mc(n.glow,.45);a.position.set(13,14,17),this.root.add(r,r.target,a,jM(n,i)),t==="salisbury"?this.ring(n,i):t==="quarry"||t==="vault"?this.underground(n,i,t==="vault"):t==="gobekli"?this.pillars(n,i):t==="antarctica"?this.station(n,i):t==="desert"?this.pyramids(n):t==="hollow"?this.crystals(n,i):this.hideout(n,i),(t==="salisbury"||t==="hideout")&&this.forest(n,i,t==="hideout"),(t==="gobekli"||t==="vault"||t==="desert"||t==="antarctica")&&this.rockClusters(n,i,t==="antarctica"),this.groundCover(n,i,t==="salisbury"||t==="hideout"),this.air(n,i),this.setupDebris()}setTrail(t){if(!(this.biome!=="salisbury"||this.trail?.beat===t)){if(!this.trail){if(t==="off")return;this.trail=new GM(Aa(this.root.userData.seed+19)),this.root.add(this.trail)}this.trail.setBeat(t)}}update(t,e){const n=Math.min(.06,Math.max(0,t-this.time));if(this.time=t,this.wind.value=t,this.hero.set(e?.x??1e3,e?.y??1e3),this.camp?.animate(t,e),this.trail?.visible&&this.sunlight){const i=Math.max(0,Math.round((e?.y??yi.capsule.y)/12)*12);this.sunlight.target.position.z=i,this.sunlight.position.z=i-10,this.trail.animate(t,e??yi.stone,this.lid)}else this.sunlight&&(this.sunlight.target.position.z=0,this.sunlight.position.z=-10);this.updateTrees(),this.updateDebris(n);for(const i of this.water)i.uniforms.time.value=t;this.motes&&(this.motes.uniforms.time.value=t);for(const i of this.emitters)i.light.intensity=i.intensity*(.86+.1*Math.sin(t*4.37+i.phase)+.04*Math.sin(t*13.97+i.phase));for(let i=this.construction.length-1;i>=0;i--){const r=this.construction[i],a=Re.smoothstep(t-r.userData.started,0,.54);for(let o=0;o<r.children.length;o++){const l=r.children[o];l.userData.restY===void 0&&(l.userData.restY=l.position.y);const c=Re.smoothstep(a*1.35-o/r.children.length,0,.35);l.visible=c>0,l.position.y=l.userData.restY+.65*(1-c)}a===1&&(this.finishBuilding(r),this.construction.splice(i,1))}}impact(t,e,n,i,r=1){const a=n-t,o=i-e,l=a*a+o*o;if(!(l>0)||!Number.isFinite(l))return;const c=Vn(Math.min(t,n)),h=Vn(Math.max(t,n)),d=Vn(Math.min(e,i)),u=Vn(Math.max(e,i));let f=1/0,p;for(let m=d;m<=u;m++)for(let v=c;v<=h;v++){const y=this.scenery.get(Lc(v,m));if(y)for(const _ of y){if(_.health<=0)continue;const w=t-_.x,A=e-_.z,T=w*w+A*A-_.radius*_.radius,C=w*a+A*o,M=C*C-l*T;if(T>0&&(C>=0||M<0))continue;const S=T<=0?0:(-C-Math.sqrt(M))/l;S<f&&S<=1&&(f=S,p=_)}}if(!p)return;const x=Math.sqrt(l),g=Number.isFinite(r)?Re.clamp(r,.1,4):1;return this.strike(p,t+a*f,e+o*f,a/x,o/x,g),f}contact(t,e,n){if(!this.trunkMesh||!Number.isFinite(t)||!Number.isFinite(e)||!(n>.18))return;const i=Vn(t-.66),r=Vn(t+.66),a=Vn(e-.66),o=Vn(e+.66);for(let l=a;l<=o;l++)for(let c=i;c<=r;c++){const h=this.scenery.get(Lc(c,l));if(h)for(const d of h){if(!d.tree||this.time-d.lastEffect<.6)continue;const u=d.x-t,f=d.z-e,p=u*u+f*f;if(p>(d.radius+.66)**2)continue;const x=Math.sqrt(p)||1;this.shakeTree(d,p>0?u/x:.6,f/x,.45+Math.min(1,n)*.5);return}}}finishBuilding(t){const e=new Map;for(const n of t.children){if(!(n instanceof ne)||n.material instanceof Array)continue;const i=e.get(n.material)??[];i.push(n),e.set(n.material,i)}for(const[n,i]of e){if(i.length<2)continue;const r=i.map(l=>(l.updateMatrix(),l.geometry.clone().applyMatrix4(l.matrix))),a=FM(r);for(const l of r)l.dispose();if(!a)continue;const o=new ne(a,n);o.receiveShadow=i.some(l=>l.receiveShadow),o.castShadow=i.some(l=>l.castShadow);for(const l of i)t.remove(l),l.geometry.dispose();t.add(o)}}setBuildings(t){if(this.biome!=="hideout")return;const e={home:{x:2.4,z:1.6,width:3.8,depth:3.2,color:9465681},forge:{x:4.2,z:-5.8,width:4.9,depth:3.8,color:9461316},shop:{x:9.5,z:-1.6,width:4,depth:3.15,color:10845008},questboard:{x:-4.7,z:-6.2,width:3.2,depth:2.8,color:8941913},stash:{x:5.9,z:5,width:3.1,depth:3.2,color:7954763},hatchery:{x:-8,z:4.3,width:3.65,depth:3.2,color:6977875},ripperdoc:{x:.5,z:-11.1,width:4.1,depth:3,color:5404541}},n=["hearth",...Object.keys(e)];for(const i of n){const r=Math.max(0,Math.floor(t[i]||0)),a=this.buildingProgress[i];if(a===r)continue;const o=this.campStructures.getObjectByName(i);if(o&&(this.construction=this.construction.filter(c=>c!==o),this.disposeGroup(o),this.campStructures.remove(o)),this.buildingProgress[i]=r,!r)continue;const l=i==="hearth"?this.hearth(r):this.cabin(e[i],r,i);if(i!=="hearth")for(const c of l.children)c instanceof ne&&this.cutAway(c.material);l.name=i,this.campStructures.add(l),a!==void 0&&r>a?(l.userData.started=this.time,this.construction.push(l)):this.finishBuilding(l)}}setCapsule(t,e,n=!0){this.removeCapsule();const{body:i,lid:r}=OM();this.capsule=i,this.lid=r,i.position.set(t,0,e),r.position.x=n?1.11:0,r.rotation.z=n?-.14:0,this.root.add(i)}removeCapsule(){this.capsule&&(this.disposeGroup(this.capsule),this.root.remove(this.capsule),this.capsule=this.lid=void 0)}dispose(){this.clear(),this.scene.remove(this.root),this.scene.fog=null,this.scene.background=null}clear(){this.disposeGroup(this.root),this.campStructures.clear(),this.capsule=this.lid=void 0,this.trail=void 0,this.camp=void 0,this.sunlight=void 0,this.construction=[],this.buildingProgress={},this.emitters=[],this.water=[],this.motes=void 0,this.scenery.clear(),this.shakenTrees.clear(),this.trunkMesh=void 0,this.crownMesh=void 0,this.debrisMesh=void 0,this.debrisCursor=0,this.debrisActive=0;for(const t of this.debris)t.life=0}addScenery(t){const e=Vn(t.x-t.radius),n=Vn(t.x+t.radius),i=Vn(t.z-t.radius),r=Vn(t.z+t.radius);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){const l=Lc(o,a),c=this.scenery.get(l);c?c.push(t):this.scenery.set(l,[t])}}destructible(t,e,n,i){this.addScenery({x:t.position.x,z:t.position.z,radius:i,kind:e,height:n,ground:js(t.position.x,t.position.z),health:e==="crystal"?1.4:2,lastEffect:-1/0,mesh:t})}strike(t,e,n,i,r,a){if(t.tree){this.time-t.lastEffect>=.16&&this.shakeTree(t,i,r,Math.min(1.65,.65+a*.36));return}t.health-=a,t.health<=0&&t.mesh?(t.mesh.visible=!1,this.emitDebris(t.x,t.ground+t.height*.45,t.z,i,r,t.kind,14)):this.time-t.lastEffect>=.09&&this.emitDebris(e,t.ground+Math.min(t.height*.65,1.15),n,-i,-r,t.kind,4),t.lastEffect=this.time}shakeTree(t,e,n,i){const r=t.tree;r&&(r.start=this.time,r.nudgeX=e*i,r.nudgeZ=n*i,t.lastEffect=this.time,this.shakenTrees.add(t),this.emitDebris(t.x,t.ground+t.height*.56,t.z,e,n,"tree",i>1?9:6))}updateTrees(){if(!(!this.shakenTrees.size||!this.trunkMesh||!this.crownMesh)){for(const t of this.shakenTrees){const e=t.tree,n=this.time-e.start,i=n<.74?Math.sin(n*19)*(1-n/.74)*.48:0;this.matrix.copy(e.trunk),this.matrix.elements[12]+=e.nudgeX*i*.16,this.matrix.elements[14]+=e.nudgeZ*i*.16,this.matrix.elements[4]+=e.nudgeX*i*.32,this.matrix.elements[6]+=e.nudgeZ*i*.32,this.trunkMesh.setMatrixAt(e.index,this.matrix);for(let r=0;r<e.crowns.length;r++)this.matrix.copy(e.crowns[r]),this.matrix.elements[12]+=e.nudgeX*i*(.5+r*.24),this.matrix.elements[14]+=e.nudgeZ*i*(.5+r*.24),this.crownMesh.setMatrixAt(e.index*3+r,this.matrix);n>=.74&&this.shakenTrees.delete(t)}this.trunkMesh.instanceMatrix.needsUpdate=!0,this.crownMesh.instanceMatrix.needsUpdate=!0}}setupDebris(){const t=new Rn(new Cs(1,0),new Ee({color:16777215,roughness:.84,flatShading:!0}),kc);t.count=0,t.frustumCulled=!1,t.instanceMatrix.setUsage(Li),t.setColorAt(0,this.debrisColor.setHex(16777215)),t.instanceColor?.setUsage(Li),this.debrisMesh=t,this.root.add(t)}workImpact(t,e,n,i=!1){this.emitDebris(t,i?.25:n?1.6:.8,e,0,0,n?"tree":"rock",i?26:9),i&&this.emitDebris(t,.16,e,0,0,"rock",9)}emitDebris(t,e,n,i,r,a,o){const l=this.debrisRandom,c=a==="tree",h=KM[a];for(let d=0;d<o;d++){const u=this.debris[this.debrisCursor];u.life<=0&&this.debrisActive++,this.debrisCursor=(this.debrisCursor+1)%kc,u.leaf=c,u.life=.5+l()*(c?1.25:.78),u.x=t+(l()-.5)*(c?1.55:.24),u.y=e+l()*(c?.55:.16),u.z=n+(l()-.5)*(c?1.55:.24),u.vx=i*(.4+l()*1.4)+(l()-.5)*3,u.vz=r*(.4+l()*1.4)+(l()-.5)*3,u.vy=c?l()*1.1+.15:l()*4.1+.7,u.spin=l()*6.28,u.size=(c?.075:.09)+l()*(c?.1:.13),u.color=h[d%h.length]}}updateDebris(t){const e=this.debrisMesh;if(!e||!this.debrisActive&&!e.count)return;let n=0;for(const i of this.debris){if(i.life<=0)continue;if(i.life-=t,i.life<=0){this.debrisActive--;continue}i.vy-=t*(i.leaf?3.8:13),i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const r=js(i.x,i.z)+.075;i.y<r&&(i.y=r,i.vy*=-.29,i.vx*=.72,i.vz*=.72),i.spin+=t*(i.leaf?5.7:9.2);const a=i.size*Math.min(1,i.life*4.5);this.debrisTransform.position.set(i.x,i.y,i.z),this.debrisTransform.rotation.set(i.spin,i.spin*.63,i.spin*.27),this.debrisTransform.scale.set(a,a*(i.leaf?.24:.83),a*(i.leaf?.62:.72)),this.debrisTransform.updateMatrix(),e.setMatrixAt(n,this.debrisTransform.matrix),e.setColorAt(n,this.debrisColor.setHex(i.color)),n++}e.count=n,e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}disposeGroup(t){const e=new Set,n=new Set;t.traverse(r=>{if(r instanceof ne||r instanceof Cu||r instanceof Au){e.add(r.geometry);for(const a of[r.material].flat())n.add(a)}(r instanceof mc||r instanceof Fr)&&r.shadow.dispose(),r instanceof Rn&&r.dispose()});for(const r of e)r.dispose();const i=new Set;for(const r of n)r instanceof Ee&&(r.map&&i.add(r.map),r.bumpMap&&i.add(r.bumpMap)),r.dispose();for(const r of i)r.dispose();t.clear()}part(t,e,n,i,r,a,o,l){const c=new ne(new _i(a,o,l),e);return c.position.set(n,i,r),c.castShadow=!0,c.receiveShadow=!0,t.add(c),c}hearth(t){const e=new oe;e.position.set(-3.1,0,3.3);const n=new ne(new qa(1.38,22),new Ee({color:5064764,roughness:1}));n.rotation.x=-Math.PI/2,n.position.y=.02,e.add(n);const i=new Ee({color:7828585,roughness:.92,vertexColors:!0}),r=new Ee({color:5718071,roughness:.92});if(t>=2)for(let a=0;a<10;a++){const o=a*Math.PI/5,l=new ne(Pc(a+108),i);l.position.set(Math.sin(o)*1.19,.14,Math.cos(o)*1.19),l.scale.set(.5,.27,.34),l.rotation.y=Math.PI/2-o,e.add(l)}if(t>=3){for(const l of[-.5,.65,1.57])this.part(e,r,0,.14,0,.27,.28,1.25).rotation.y=l;const a=new ne(new Yr(.34,0),new Un({color:16751185}));a.scale.y=1.62,a.position.y=.59;const o=new Fr(16751957,37,13,2);o.position.set(0,1.15,0),e.add(a,o),this.part(e,r,0,.52,2.2,2.25,.17,.68),this.part(e,r,-.75,.22,2.2,.22,.48,.4),this.part(e,r,.75,.22,2.2,.22,.48,.4)}return e}cabin(t,e,n){const i=new oe;i.position.set(t.x,0,t.z);const{width:r,depth:a}=t,o=new Ee({color:7565409,roughness:1}),l=new Ee({color:6046260,roughness:.88}),c=new Ee({color:n==="ripperdoc"?4679273:4673090,roughness:.92});this.part(i,o,0,.09,0,r+.5,.26,a+.46);const h=Array.from({length:4},(d,u)=>new Ee({color:new nt(t.color).multiplyScalar(.84+u*.11),roughness:.93}));for(let d=0;d<9;d++)this.part(i,h[d%4],(d-4)*r/9,.26,0,r/9-.024,.13,a);if(e===1)return i;for(const d of[-1,1]){for(const u of[-1,1])this.part(i,l,d*(r/2-.1),1.42,u*(a/2-.11),.2,2.35,.21);for(let u=0;u<5;u++)this.part(i,h[(u+1)%4],d*(r/2-.08),.55+u*.35,-.08,.12,.32,a-.18);this.part(i,l,d*(r/2-.09),2.47,0,.15,.17,a)}for(let d=0;d<6;d++)this.part(i,h[d%4],0,.52+d*.34,-a/2+.065,r,.32,.14);if(e>=(n==="forge"?3:2)){for(const d of[-1,1]){const u=(r/2+.36)/Math.cos(.34),f=this.part(i,c,d*(r/4+.13),2.73,0,u,.17,a+.52);f.rotation.z=-d*.34;for(let p=0;p<5;p++){const x=this.part(i,l,d*(r/4+.13),2.825,(p-2)*(a+.42)/5,u,.046,.07);x.rotation.z=-d*.34}}this.part(i,l,0,3.145,0,.15,.15,a+.56)}if(e>=(n==="forge"?4:3)){const d=n==="ripperdoc"?10485225:16760697,u=new Un({color:d});this.part(i,u,-r/2+.27,1.89,a/2+.06,.17,.23,.22),this.part(i,l,r*.16,.65,a*.3,r*.57,.82,.62),n==="forge"&&this.part(i,o,-r*.3,2.54,-a*.27,.73,2.95,.65),n==="questboard"&&this.part(i,h[3],0,1.49,-a*.43,r*.62,.8,.12);const f=new Fr(d,14,6,2);f.position.set(-r/2+.27,1.85,a/2+.26),i.add(f)}return i}lamp(t,e,n,i,r,a){const o=new Fr(t,e,n,2);o.position.set(i,r,a),this.root.add(o),this.emitters.push({light:o,intensity:e,phase:i+a})}rock(t,e,n,i,r,a,o,l,c=0){const h=new ne(Pc(e),t);return h.scale.set(r,a,o),h.position.set(n,c+a/2,i),h.rotation.y=l,h.castShadow=!0,h.receiveShadow=!0,this.root.add(h),h}cutAway(t){t.onBeforeCompile=e=>{e.uniforms.heroGround={value:this.hero},e.vertexShader=`varying vec3 propWorld;
`+e.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
         vec4 prop = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           prop = instanceMatrix * prop;
         #endif
         propWorld = (modelMatrix * prop).xyz;`),e.fragmentShader=`varying vec3 propWorld; uniform vec2 heroGround;
`+e.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
         vec2 ray = (cameraPosition.xz - heroGround) / cameraPosition.y;
         vec2 gap = propWorld.xz - heroGround - ray * (propWorld.y - 0.8);
         float d = dot(gap, gap);
         if (propWorld.y > 0.26 && d < 2.9) {
           float noise = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
           if (smoothstep(0.85, 2.90, d) < noise) discard;
         }`)}}stoneMaterial(t){const e=new Ee({color:t.stone,roughness:.91,vertexColors:!0});return t===Vr.salisbury&&this.cutAway(e),e}rockClusters(t,e,n){const i=new nt(n?10077131:t.stone).multiplyScalar(1.13),r=new Ee({color:i,roughness:n?.52:.94,vertexColors:!0});for(let a=0;a<7;a++){const o=(a+.25+e()*.5)*Math.PI*2/7,l=10.5+e()*7.5,c=Math.cos(o)*l,h=Math.sin(o)*l,d=.95+e()*.92,u=.72+e()*.48,f=1+e()*.53,p=this.rock(r,420+a,c,h,d,u,f,o,js(c,h));this.destructible(p,n?"crystal":"rock",u,Math.min(d,f)*.51)}}ring(t,e){const n=this.stoneMaterial(t),i=[1,3,5,6,10,11,12,16,20,21,22,24,26,29],r=new Set([5,10,11,20,21]);for(const l of i){const c=l*Math.PI*2/30,h=Math.cos(c)*10,d=Math.sin(c)*10,u=3.32+e()*.67,f=this.rock(n,230+l,h,d,1.22+e()*.38,u,.89+e()*.28,Math.PI/2-c);if(f.rotation.z=(e()-.5)*.11,r.has(l)){const p=c+Math.PI/30;this.rock(n,730+l,Math.cos(p)*9.94,Math.sin(p)*9.94,3.05,.66,1.13,Math.PI/2-p,3.45)}}const a=[.2,2.2,3.6,4.9];for(let l=0;l<a.length;l++){const c=a[l],h=Math.cos(c)*6.55,d=Math.sin(c)*6.55,u=Math.sin(c)*1.23,f=-Math.cos(c)*1.23,p=4.15+l*.19;this.rock(n,440+l,h-u,d-f,1.38,p,1.1,Math.PI/2-c+.08),this.rock(n,550+l,h+u,d+f,1.37,p-.12,1.13,Math.PI/2-c),l!==0&&this.rock(n,660+l,h,d,4.04,.65,1.25,Math.PI/2-c,p-.04)}for(let l=0;l<13;l++){const c=e()*Math.PI*2,h=10.8+e()*7,d=.45+e()*1.3,u=.28+e()*.62,f=.5+e()*.95,p=this.rock(n,900+l,Math.cos(c)*h,Math.sin(c)*h,d,u,f,c);u>=.48&&this.destructible(p,"rock",u,Math.min(d,f)*.52)}const o=this.rock(n,970,0,0,3.4,.32,2.35,-.46);o.receiveShadow=!1,this.sigil(t.glow,0,0,4.2,.013),this.sigil(t.glow,0,0,.89,.34),this.lamp(t.glow,47,13,0,2.1,0),this.lamp(13864019,54,13,-9,1.45,5),this.rock(n,622,-11.8,-15,1.1,3,1,.16,js(-11.8,-15))}underground(t,e,n){const i=new Ee({color:t.stone,roughness:.9,vertexColors:!0}),r=n?28:40,a=new Rn(Pc(n?121:241),i,r),o=new xe;for(let l=0;l<r;l++){const c=l*Math.PI*2/r,h=23+e()*2.5,d=4.5+e()*3.5;o.position.set(Math.cos(c)*h,d/2-.9,Math.sin(c)*h),o.scale.set(3.6+e()*2.6,d,3.3+e()*2.6),o.rotation.set(0,-c+(e()-.5)*.4,(e()-.5)*.26),o.updateMatrix(),a.setMatrixAt(l,o.matrix)}if(a.castShadow=!0,a.receiveShadow=!0,this.root.add(a),n){this.sigil(t.glow,0,0,9.2,.032),this.sigil(t.glow,0,0,5.7,.029);for(let l=0;l<6;l++){const c=l*Math.PI/3,h=Math.cos(c)*13.8,d=Math.sin(c)*13.8;this.rock(i,123+l,h,d,.95,4.4,1.15,-c),this.sigil(t.glow,h,d,.95,.025)}}else{this.lamp(t.glow,35,10,-5,1.8,-8),this.lamp(t.glow,28,8,7,1.6,8);for(let l=0;l<14;l++){const c=e()*Math.PI*2,h=14+e()*6,d=.9+e()*2.2,u=.4+e()*.75,f=.8+e()*1.8,p=this.rock(i,320+l,Math.cos(c)*h,Math.sin(c)*h,d,u,f,c);u>=.55&&this.destructible(p,"rock",u,Math.min(d,f)*.55)}}}sigil(t,e,n,i,r){const a=[],o=(h,d,u,f)=>a.push(h,r,d,u,r,f),l=(h,d)=>[e+Math.cos(d)*h,n+Math.sin(d)*h];for(let h=0;h<72;h++){const d=h*Math.PI*2/72;h%6<5&&o(...l(i,d),...l(i,d+Math.PI*2/72)),h%4===0&&(o(...l(i*1.02,d),...l(i*1.12,d)),o(...l(i*.92,d-.035),...l(i*.92,d+.035)))}const c=new be;c.setAttribute("position",new Xt(a,3)),this.root.add(new Au(c,new gp({color:t,transparent:!0,opacity:.66})))}forest(t,e,n){const i=[[6.2,16.9],[14.8,17.6],[19.9,11.5],[16.2,2.8],[22.7,-4],[19.9,-11.5],[9.3,-11.1],[7.9,-21.6],[-14.8,-17.6],[-19.9,-11.5],[-22.7,-4],[-17.7,3.1],[-12.6,7.3],[-9.3,11.1],[-7.9,21.6]],r=188,a=new Rn(new Ds(.14,.29,1,6),new Ee({color:4077614,roughness:1}),r),o=new Rn(ZM(),new Ee({color:16777215,roughness:.99}),r*3);a.instanceMatrix.setUsage(Li),o.instanceMatrix.setUsage(Li);const l=new xe,c=new nt(t.forest),h=new nt(n?8223031:5469252),d=new nt;this.cutAway(a.material),this.cutAway(o.material);for(let u=0;u<r;u++){const f=u*2.39996;let p=n?Yn+1.75+e()**2*11:17+e()**1.4*19,x=Math.cos(f)*p,g=Math.sin(f)*p;n&&u<i.length?(x=i[u][0],g=i[u][1]):!n&&u<40&&(g=17+u*.8,x=Qi(g)+(u%2?1:-1)*(5.4+e()*6.7)),!n&&g>14&&Math.abs(x-Qi(g))<5.2&&(x=Qi(g)+(x<Qi(g)?-6:6)),p=Math.hypot(x,g);const m=js(x,g,!n),v=3.4+e()*(n&&p<Yn?1.9:4.1);c.setHex(t.forest).lerp(h,e()**1.4),l.rotation.set(0,e()*6.28,(e()-.5)*.09),l.position.set(x,m+v*.44,g),l.scale.setScalar(1),l.scale.y=v*.88,l.updateMatrix(),a.setMatrixAt(u,l.matrix);const y=p<(n?Yn:25)?{index:u,trunk:l.matrix.clone(),crowns:[],start:0,nudgeX:0,nudgeZ:0}:void 0,_=.65+e()*.55;for(let w=0;w<3;w++){const A=(1.3-w*.27)*_*v*.22;l.position.set(x+(e()-.5)*.45,m+v*(.51+w*.19),g+(e()-.5)*.45),l.scale.set(A,v*(.27-w*.034),A),l.updateMatrix(),o.setMatrixAt(u*3+w,l.matrix),y&&y.crowns.push(l.matrix.clone()),o.setColorAt(u*3+w,d.copy(c).multiplyScalar(.6+e()*.46+w*.37))}y&&this.addScenery({x,z:g,height:v,ground:m,radius:.31,kind:"tree",health:1/0,lastEffect:-1/0,tree:y})}a.receiveShadow=!0,a.castShadow=!0,o.receiveShadow=!0,o.castShadow=!0,this.trunkMesh=a,this.crownMesh=o,this.root.add(a,o)}groundCover(t,e,n){if(n){this.meadow(t===Vr.hideout,e);return}const i=new Rn(new Yr(.32,0),new Ee({color:16777215,roughness:1,side:Xe}),490),r=new xe,a=new nt(t.stone);for(let o=0;o<i.count;o++){const l=e()*Math.PI*2,c=3.6+Math.sqrt(e())*38,h=Math.cos(l)*c,d=Math.sin(l)*c;let u=.34+e()*1.49;Math.abs(h+Math.sin(d*.14)*2.7)<1.4&&d>1&&(u*=.36),r.position.set(h,js(h,d)-.02,d),r.rotation.set(0,e()*6.28,0),r.scale.set(u,u*.45,u),r.updateMatrix(),i.setMatrixAt(o,r.matrix),i.setColorAt(o,a.clone().lerp(new nt(12174696),e()*.55).multiplyScalar(.7+e()*1.3))}i.receiveShadow=!0,this.root.add(i)}meadow(t,e){const n=new be,i=[],r=[];for(let m=0;m<4;m++){const v=m*2.39,y=Math.sin(v),_=Math.cos(v),w=.15+e()*.25;i.push(y*.09-_*.061,0,_*.09+y*.061,y*.09+_*.061,0,_*.09-y*.061,y*w,.21+e()*.29,_*w),r.push(.15,.32,.29,.32,.51,.36,1,1,.9)}n.setAttribute("position",new Xt(i,3)),n.setAttribute("color",new Xt(r,3)),n.computeVertexNormals();const a=new Ko({vertexColors:!0,side:Xe});a.onBeforeCompile=m=>{m.uniforms.windTime=this.wind,m.vertexShader=`uniform float windTime;
`+m.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        vec2 patchPos = instanceMatrix[3].xz;
        float gust = sin(dot(patchPos, vec2(0.8, 1.26)) + windTime * 2.2);
        gust += 0.43 * sin(dot(patchPos, vec2(-1.6, 0.61)) + windTime * 3.3);
        transformed.xz += position.y * position.y * vec2(gust * 0.53, 0.22 * gust);`)};const o=new Rn(n,a,14600),l=new Rn(new Cs(1),new Ko({flatShading:!0}),1350),c=new Rn(new Yr(1),new Ko({flatShading:!0}),560);o.name="wind-grass";const h=[16761182,16771758,16741185,12884462,12771031],d=new xe,u=new nt,f=new nt(t?12175173:11848296);let p=0,x=0,g=0;for(let m=0;m<17100&&p<o.count;m++){const v=e()*Math.PI*2,y=Math.sqrt(e())*(t?29:23);let _=Math.sin(v)*y,w=Math.cos(v)*y;!t&&m%2===0&&(w=10+e()*39,_=Qi(w)+(e()-.5)*18);const A=Math.hypot(_,w),T=Vp(_,w,t),C=Math.sin(_*1.82+w*.8)*Math.sin(w*2.31-_*.28),M=Re.smoothstep(T+C*.48,.58,2.27);if(g<c.count&&T<1.83&&e()<.46){const P=.035+e()**2*.18;d.position.set(_,-.02,w),d.rotation.set(0,v,0),d.scale.set(P,P*.39,P*.71),d.updateMatrix(),c.setMatrixAt(g,d.matrix),c.setColorAt(g++,u.setHex(10261116).multiplyScalar(.45+e()*.94))}if(!t&&(Math.abs(w-Bh(_))<1.36||Math.hypot(_,w-yi.capsule.y)<1.9)||t&&Math.hypot(_-on.x,w-on.y)<2.3||M<.14&&e()>.14)continue;const S=(.25+.92*M)*(.8+e()*.62+C*.48)*(A<3.2?.35:A<10.1?.66:1);if(d.position.set(_,-.043,w),d.rotation.set(0,e()*6.28,0),d.scale.setScalar(Math.max(.08,S)),d.updateMatrix(),o.setMatrixAt(p,d.matrix),u.setHex(t?6982467:5020033).lerp(f,e()**1.54),o.setColorAt(p++,u.multiplyScalar(.83+e()*.47)),x+3<=l.count&&S>.61&&C>.36&&e()<.23){const P=h[Math.abs(Math.round(_*.22+w*.76))%h.length];for(let D=0;D<3;D++){const U=v+D*2.094,B=.037+e()*.059;d.position.set(_+Math.cos(U)*.16,S*(.15+e()*.12),w+Math.sin(U)*.16),d.scale.set(B,B*.67,B*.84),d.updateMatrix(),l.setMatrixAt(x,d.matrix),l.setColorAt(x++,u.setHex(P))}}}o.count=p,l.count=x,c.count=g,o.receiveShadow=l.receiveShadow=c.receiveShadow=!0,this.root.add(o,l,c)}pillars(t,e){const n=this.stoneMaterial(t);for(let i=0;i<3;i++){const r=6.2+i*5.3;for(let a=0;a<10+i*3;a++){const o=a*Math.PI*2/(10+i*3)+i*.12;if(Math.sin(o)>.88&&Math.abs(Math.cos(o))<.31)continue;const l=2.1+e()*1.25,c=Math.cos(o)*r,h=Math.sin(o)*r;this.rock(n,219+a+i*20,c,h,.94,l,.52,-o),this.rock(n,318+a+i*24,c,h,1.75,.53,.68,-o,l-.15)}}this.sigil(t.glow,0,0,3.4,.02),this.lamp(t.glow,35,17,0,2.7,0)}station(t,e){const n=new Ee({color:4610404,metalness:.43,roughness:.61}),i=new Ee({color:9100799,emissive:3646169,emissiveIntensity:1.9}),r=new _i(1,1,1),a=(l,c,h,d,u,f,p)=>{const x=new ne(r,l);x.position.set(c,h,d),x.scale.set(u,f,p),x.castShadow=!0,x.receiveShadow=!0,this.root.add(x)};for(const[l,c]of[[-13,-12],[13,-9],[-15,6],[16,8],[0,-17]])a(n,l,1.8,c,6,3.6,4.2),a(n,l,3.65,c,6.4,.27,4.6),a(i,l,2.45,c+2.14,3.85,.18,.1),this.lamp(t.glow,17,8,l,2.1,c+2.6);const o=this.stoneMaterial(t);for(let l=0;l<24;l++){const c=e()*6.28,h=20+e()*27;this.rock(o,601+l,Math.cos(c)*h,Math.sin(c)*h,1+e()*4,1+e()*5.6,1+e()*4.2,c)}this.sigil(t.glow,0,-4,3.3,.025)}pyramids(t){const e=new Ee({color:t.stone,roughness:.88,flatShading:!0}),n=new Ds(0,1,1,4,1);for(const[i,r,a]of[[0,-17,12],[-18,-1,8],[18,7,6]]){const o=new ne(n,e);o.scale.set(a,a*.79,a),o.position.set(i,a*.395,r),o.rotation.y=Math.PI/4,o.receiveShadow=!0,o.castShadow=!0,this.root.add(o)}this.sigil(t.glow,0,-5,2.6,.025)}crystals(t,e){const n=new Ee({color:6512383,emissive:3351914,emissiveIntensity:.86,roughness:.53,flatShading:!0}),i=new Cs(1,0);for(let r=0;r<24;r++){const a=e()*Math.PI*2,o=9+e()*28,l=1+e()*4,c=new ne(i,n);c.position.set(Math.cos(a)*o,l*.54,Math.sin(a)*o),c.scale.set(.24*l,l,.27*l),c.rotation.set(a*.15,a,-.21),this.root.add(c),o<23&&this.destructible(c,"crystal",l,l*.25)}this.sigil(t.glow,0,0,4.1,.018),this.lamp(t.glow,34,15,0,1.9,0)}waterSurface(t,e,n,i,r,a){const o=new Fn({uniforms:{time:{value:0},fall:{value:a?1:0}},vertexShader:`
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
        }`,transparent:!0,depthWrite:!1,side:Xe}),l=new ne(new Ns(t,e),o);l.position.set(n,i,r),l.rotation.x=a?-.1:-Math.PI/2,this.water.push(o),this.root.add(l)}hideout(t,e){const n=this.stoneMaterial(t);for(let i=0;i<11;i++){const r=-10+i*1.7,a=-Yn-5+Math.cos(i*.46)*.8,o=i===6?5.4:2.7+e()*4;this.rock(n,812+i,r,a,2.64,o,3.7,e()*6.28,-.5)}this.waterSurface(3.2,5.3,.2,2.6,-Yn-2.5,!0),this.waterSurface(7.5,3.3,.2,.073,-Yn-1.51,!1),this.camp=new XM(e),this.root.add(this.campStructures,this.camp),this.lamp(16756565,17,7,on.x-.6,2.24,on.y+.42),this.lamp(16759117,22,7.3,-10.86,1.86,-4.06)}air(t,e){const n=t===Vr.salisbury?295:126,i=new Float32Array(n*3),r=new Float32Array(n*3);for(let l=0;l<n;l++){const c=l<126?(e()-.5)*48:12+e()*37,h=l<126?(e()-.5)*53:Qi(c)+(e()-.5)*18;r.set([h,e()*4+.28,c],l*3),i.set([e()*Math.PI*2,.35+e()*.65,.5+e()*1.8],l*3)}const a=new be;a.setAttribute("position",new He(r,3)),a.setAttribute("phase",new He(i,3));const o=new Fn({uniforms:{time:{value:0},tint:{value:new nt(t.glow)}},vertexShader:`
        uniform float time;
        attribute vec3 phase;
        varying float alpha;
        void main() {
          vec3 drift = vec3(sin(time * phase.y * 0.21 + phase.x), sin(time * 0.31 + phase.x), cos(time * 0.21 + phase.x));
          vec4 view = modelViewMatrix * vec4(position + drift * phase.z, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp(68.0 * phase.z / -view.z, 1.0, 9.0);
          alpha = (0.23 + 0.39 * sin(time * 0.71 * phase.y + phase.x)) * exp(-length(view.xyz) * 0.018);
        }`,fragmentShader:`
        uniform vec3 tint;
        varying float alpha;
        void main() {
          float falloff = exp(-12.0 * dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, max(alpha, 0.0) * falloff);
        }`,transparent:!0,depthWrite:!1,blending:Kr});this.motes=o,this.root.add(new Cu(a,o))}}class QM{enabled=!0;context;output;noiseBuffer;last=new Map;start(){if(this.enabled)try{if(!this.context){this.context=new AudioContext,this.output=this.context.createGain(),this.output.gain.value=.26;const t=this.context.createDynamicsCompressor();this.output.connect(t).connect(this.context.destination),this.noiseBuffer=this.context.createBuffer(1,this.context.sampleRate,this.context.sampleRate);const e=this.noiseBuffer.getChannelData(0);for(let n=0;n<e.length;n++)e[n]=Math.random()*2-1}this.context.resume().catch(()=>{})}catch{this.enabled=!1}}play(t){if(!(!this.enabled||!this.context||!this.output||this.context.state!=="running"))for(const e of t)switch(e.type){case"attack":if(e.weapon==="enemy")break;e.weapon==="katana"?(this.noise("blade",2200,.13,.23),this.tone("blade-tone",420,105,.12,.14,"triangle")):e.weapon==="frost"||e.weapon==="prism"?(this.tone("plasma",e.weapon==="frost"?760:1480,135,.22,.28,"triangle"),this.noise("spark",3400,.13,.38)):e.weapon==="shotgun"?(this.noise("shotgun",1050,.24,.85),this.tone("shotgun-low",115,28,.24,.65,"sine")):e.weapon==="smg"?(this.noise("zip",3900,.076,.4),this.tone("pulse",256,81,.08,.28,"triangle")):e.weapon==="rifle"?(this.noise("thwack",1850,.16,.55),this.tone("crack",171,46,.13,.46,"sine"),this.tone("echo",399,94,.12,.08,"triangle",.067)):e.weapon==="machineGun"?(this.noise("automatic",3100,.07,.43),this.tone("automatic-low",155,64,.075,.3,"triangle")):e.weapon==="rocket"?(this.noise("rocket",390,.27,.64),this.tone("rocket-low",81,32,.32,.66,"sine")):(this.noise("pistol",4100,.105,.55),this.tone("pistol-low",225,59,.12,.36,"triangle"));break;case"kill":this.noise("crumble",e.powerId==="meteor"?187:440,.21,.43),this.tone("collapse",118+Math.random()*44,32,.22,.48,"sine"),e.weapon==="katana"&&this.tone("edge",670+Math.random()*210,230,.16,.14,"triangle",.026),this.noise("impact-tail",970+Math.random()*440,.145,.32);break;case"special":this.tone("special",210,72,.25,.46,"sawtooth"),this.noise("sweep",1600,.3,.43);break;case"charge":this.tone("rise",146,738,.25,.23,"sine");break;case"warning":this.tone("alarm",243,201,.24,.17,"triangle"),this.tone("alarm-echo",330,287,.21,.17,"triangle",.27);break;case"rupture":case"surge":this.noise("wave",410,.57,.72),this.tone("wave-bass",180,32,.48,.66,"sine");break;case"hit":this.noise("hit",e.element==="electric"?1750:670+Math.random()*160,.11,.4),this.tone("body",e.weapon==="katana"?155:124,40,.088,.36,"sine"),this.tone("hit-tone",e.element==="electric"?710:107,48,.075,.23,"triangle");break;case"reload":this.noise("reload",3300,.115,.19),this.tone("clip",900,480,.13,.14,"triangle");break;case"power":e.powerId==="lightning"||e.powerId==="shock"?(this.noise("thunder",1800,.27,.42),this.tone("thunder-low",78,28,.31,.32,"sine")):e.powerId==="meteor"?(this.noise("meteor",560,.48,.65),this.tone("meteor-low",105,25,.48,.55,"triangle")):e.powerId==="waterfall"?this.noise("water",620,.43,.34):this.tone("aura",156,74,.26,.15,"sine");break;case"explosion":this.tone("boom",93,18,.43,.52,"sawtooth");break;case"hurt":this.tone("hurt",64,32,.25,.5,"square");break;case"parry":this.tone("parry",950,270,.25,.26,"triangle");break;case"dash":this.tone("dash",135,410,.12,.12,"sine");break;case"objective":case"checkpoint":this.tone("signal",355,715,.55,.19,"sine");break}}beat=0;nextBeat=0;music(t){const e=this.context;if(!this.enabled||!e||e.state!=="running"||e.currentTime<this.nextBeat)return;this.nextBeat=e.currentTime+(t?.295:.61);const n=this.beat++%32,i=[73.42,55,65.41,49][Math.floor(n/8)];n%4===0&&(this.tone("bed",i,i*.998,t?1.8:3.5,.105,"sine"),this.tone("fifth",i*1.5,i*1.501,t?1.7:3.1,.048,"sine",.04));const a=i*[4,0,6,9,0,8,6,0,4,0,6,0,9,0,12,8,4,0,6,8,12,0,6,0,6,0,12,9,8,6,4,0][n];a&&(this.tone("harp",a,a,1.58,.058,"triangle"),this.tone("echo",a*.998,a*.999,1.7,.025,"sine",.21)),t?(n%2===0&&this.tone("beat",112,33,.27,n%4?.13:.26,"sine"),(n%4===2||n%8===7)&&this.noise("rattle",1250,.19,.092)):n%3===0&&this.noise("wind",630,1.3,.07)}impact(t){if(t==="fall")this.noise("brush",1200,.74,.57),this.noise("thunk",190,.68,.86),this.tone("tree-low",93,24,.6,.65,"sine"),this.tone("snap",178,40,.28,.32,"triangle",.07);else if(t==="stone")this.noise("mine",3500,.21,.6),this.tone("ore",1584,1565,.34,.21,"sine"),this.tone("ore-ring",2600,2510,.26,.092,"sine",.04);else{const e=(t==="wood"?172:282)*(1+Math.random()*.17);this.noise("axe",780,.17,.58),this.tone("log",e,e*.45,.195,.51,"triangle"),this.tone("chips",e*3.1,e,.13,.14,"sine",.06)}}signal(t){for(let e=0;e<t;e++)this.tone("morse"+e,550,450,.056,.095,"triangle",.105*e),this.tone("tap"+e,183,68,.087,.19,"sine",.105*e)}reward(){this.tone("reward-root",261.63,261.63,.55,.28,"sine"),this.tone("reward-fifth",392,392,.63,.18,"triangle",.07),this.tone("reward-octave",523.25,523.25,.74,.14,"sine",.15)}noise(t,e,n,i){const r=this.context;if(!this.enabled||!r||!this.output||!this.noiseBuffer||r.state!=="running")return;const a=r.currentTime;if(a-(this.last.get(t)??-1)<.06)return;this.last.set(t,a);const o=r.createBufferSource(),l=r.createBiquadFilter(),c=r.createGain();o.buffer=this.noiseBuffer,l.type="bandpass",l.Q.value=.48,l.frequency.setValueAtTime(e,a),l.frequency.exponentialRampToValueAtTime(Math.max(80,e/4),a+n),c.gain.setValueAtTime(i,a),c.gain.exponentialRampToValueAtTime(.001,a+n),o.connect(l).connect(c).connect(this.output),o.start(a,Math.random()*.4),o.stop(a+n)}tone(t,e,n,i,r,a,o=0){const l=this.context;if(!this.enabled||!l||!this.output||l.state!=="running")return;const c=l.currentTime+o;if(c-(this.last.get(t)??-1)<.039)return;this.last.set(t,c);const h=l.createOscillator(),d=l.createGain();h.type=a,h.frequency.setValueAtTime(e,c),h.frequency.exponentialRampToValueAtTime(n,c+i),d.gain.setValueAtTime(.001,c),d.gain.linearRampToValueAtTime(r,c+.008),d.gain.exponentialRampToValueAtTime(.001,c+i),h.connect(d).connect(this.output),h.start(c),h.stop(c+i)}}const Ad=[{title:"Ringen under Salisbury",location:"Stonehenge · Salisbury Plain",coordinate:"51°10′44″ N",biomes:["salisbury","quarry","vault"],places:["Stonehenge","Kalkgångarna","Ringen under stenarna"]},{title:"Minnet i sanden",location:"Göbekli Tepe · Glasöknen",coordinate:"37°13′23″ N",biomes:["gobekli","desert","desert"],places:["Göbekli Tepe","Glasöknen","Pyramidkomplexet"]},{title:"Under den vita horisonten",location:"Antarktis · Hollow Earth",coordinate:"77°50′ S",biomes:["antarctica","antarctica","hollow"],places:["Stationen","Isschaktet","Hollow Earth"]}];function Vh(s){const t=Math.max(0,Math.floor(s));return[Math.floor(t/60),t%60].map(e=>String(e).padStart(2,"0")).join(":")}function t2(s,t){const e=[];for(let n=Math.floor(s/60)+1;n<=Math.floor(t/60);n++)(n>=10||[1,2,4,5,7].includes(n))&&e.push(n);return e}function kf(s){const t=s!==null&&typeof s=="object"?s:{},e=(n,i,r,a)=>typeof n=="number"&&Number.isFinite(n)?Math.min(a,Math.max(r,n)):i;return{sound:t.sound!==!1,blood:e(t.blood,1,0,1),shake:t.shake!==!1,firstSignal:t.firstSignal===!0,firstHome:t.firstHome===!0,aimDeadzone:e(t.aimDeadzone,.2,.1,.45),swipes:t.swipes===!0}}function e2(){try{return kf(JSON.parse(localStorage.getItem("noll.settings")??"null"))}catch{return kf(null)}}function tr(s){try{localStorage.setItem("noll.settings",JSON.stringify(s))}catch{}}const Lf="noll.profile";async function n2(){let s;try{s=JSON.parse(localStorage.getItem(Lf)??"null")}catch{s=null}let t;try{if(t=await new Promise((e,n)=>{const i=indexedDB.open("nollpunkten",1);i.onupgradeneeded=()=>i.result.createObjectStore("profile"),i.onblocked=()=>n(new Error("Profile database blocked")),i.onsuccess=()=>e(i.result),i.onerror=()=>n(i.error)}),!s){const e=t;s=await new Promise((n,i)=>{const r=e.transaction("profile").objectStore("profile").get("primary");r.onsuccess=()=>n(r.result),r.onerror=()=>i(r.error)})}}catch{}return{snapshot:s,save(e){let n=!1;try{localStorage.setItem(Lf,JSON.stringify(e)),n=!0}catch{if(!t)throw new Error("Profilen kunde inte sparas.")}try{t?.transaction("profile","readwrite").objectStore("profile").put(e,"primary")}catch(i){if(!n)throw i}}}}const If=[{target:"antenna",zone:"RADIOSKUGGA",goal:"Väck den fallna antennen",use:"Koppla in radion"},{target:"blade",zone:"STIGEN",goal:"Hitta katanan vid stigen",use:"Ta upp katanan"},{target:"stone",zone:"STONEHENGE",goal:"Tryck in runan i stenen",use:"Lägg handen mot runan"},{target:"capsule",zone:"JAKTEN",goal:"Tillbaka till kapseln!",use:"Öppna nödpanelen"}];function kl(s){return!!(s.stats.deaths||s.stats.victories||s.stats.extractions||Object.values(s.buildings).some(Boolean))}function Qt(s,t,e,...n){return{title:s,picture:t,action:e,lines:n}}const Gh={wake:Qt("PROLOG  ·  01    /    Sjutton streck",0,"Kliv ur kapseln",["Liv","Glaset är immigt på insidan. Jag torkar av det med ärmen. Sjutton streck. Ett namn, ristat med en nyckel. Liv. Det står på min jacka också."],["Liv","Någon knackar tre korta slag i hörsnäckan. Utanför reser sig en antenn över gräset. Den blinkar i samma takt."]),radio:Qt("PROLOG  ·  02    /    Tre korta",0,"Följ stigen",["Sera","Tre knackningar genom väggen. Du svarade alltid med två. Prova."],["Liv","Två slag med nageln. Kvinnan börjar gråta. Jag kan höra att hon försöker skratta bort det."],["Sera","Följ stigen uppför backen. Jag lämnade en sak åt dig där träden glesnar. Du kommer känna igen det orange bandet."]),blade:Qt("PROLOG  ·  03    /    Knuten",0,"Bär katanan till ringen",["Liv","En katana. Den röda lindningen har gått upp i ena änden. Mina fingrar gör en knut som jag aldrig har sett förut."],["Sera","När jag var sexton lärde du mig knyta så där med vänster hand. Du hade den högra i gips. Framför dig ligger Stonehenge. Leta efter spiralen."]),stone:Qt("PROLOG  ·  04    /    Handavtrycket",1,"Spring till kapseln",["Liv","Under handflatan ger stenen efter. En metallskiva skruvar sig ett halvt varv. Hela blocket sjunker. I springan under det står någon på andra sidan och trycker sin hand mot min."],["Sera","Hör du ropen? »!!#^!#« … översättaren har fastnat. De säger ditt namn, Liv. Jag håller ankaret öppet. Hugg med höger spak eller spring förbi dem!"]),capsule:Qt("PROLOG  ·  05    /    Den som väntade",0,"Sätt in minnesnyckeln",["Liv","Nödluckan sitter fast. En kvinna med silverfläta slår undan väktaren bakom mig. Hon vet precis var hon ska trycka. Ur kapseln tar hon ett litet svart frö."],["Sera","Det här satt i din nacke när du reste. Jag tog ut det förra gången. Om du vill veta vad du lovade mig måste du låta mig sätta tillbaka det."]),flash:Qt("MINNESFRAGMENT    /    Avresan",1,"Försvara ringen",["Liv","Vit korridor. En flicka i för stor jacka räknar ner från tio. Jag har arbetat åt Meridian i tolv år. Den här resan genom tiden skulle ta nio minuter. Hämta plattan under Stonehenge. Tillbaka i tid till middagen."],["Liv","Sera. Min dotter. Du har fått min mammas grå hår."],["Sera","Och du har fortfarande gipsdammet på kragen. Vi tar middagen sen. De kommer."]),anchor:Qt("TIDSANKARE 02    /    Ett andetag senare",2,"Se dig omkring",["Liv","Jag kände marken mot ansiktet. Sedan vaknade jag här med gräs i munnen och en hacka i handen. Jag dog."],["Sera","När din puls stannar hämtar kapseln den sista levande versionen av dig. Jag kopplade om mottagaren till kalkbrottet. Sjutton gånger har Meridian fått dig tillbaka. Nu fick jag dig."],["Liv","Två koppar på en sten. Hon håller handen över den ena för att behålla värmen. Jag vågar inte fråga hur länge hon har suttit där."]),refuge:Qt("KALKBROTTET    /    Den första elden",2,"Röj platsen vid pilen",["Sera","Här är ankarets skyddsring. Utanför finns väktare. Röj härden här först. Följ sedan pilen ut, bryt kalksten och kom hem med den. När stenringen är klar behöver vi virke."],["Sera","Hackan och yxan hänger i bältet. Håll in handen vid fyndet tills det lossnar. Materialet skickas hit direkt, även om du själv faller på vägen."]),hearth:Qt("HÄRDEN    /    Två koppar",2,"Hämta belöningen vid elden",["Sera","Titta på kanten av din kopp. Där är märket efter min första tand. Jag trodde att du hade slängt den."],["Liv","Jag tog med den hemifrån. Jag skulle ju bara vara borta i nio minuter."],["Sera","Elden håller ankaret stabilt. Nästa gång tål du 12 mer skada. Hämta dina mynt här vid elden. Följ sedan lyktorna i väster till Inez."]),trader:Qt("VÄSTRA STIGEN    /    Vandraren",3,"Se Inez varor",["Inez","Förra gången bad du mig sälja din klocka. Jag vägrade. Den går baklänges. I dag har den börjat gå framåt igen."],["Inez","Jag tar guldmynt. Du får dem för uppdrag och besegrade väktare. I nordost går en guldåder genom berget. Bygg smedjan så kan du prägla egna mynt."]),forge:Qt("SMEDJAN    /    Ett namn i stålet",2,"Gå till elden",["Liv","När järnet blir varmt träder ett namn fram i bladet. Inez var med när Meridian sände iväg mig. Hon stod på andra sidan glaset."],["Sera","Nu gör du 10 procent mer skada på nästa försök. Hämta belöningen vid elden och bygg missionshuset. Jag behöver en antenn som når under stenarna."]),questboard:Qt("MISSIONSHUSET    /    Frekvens 17",2,"Öppna journalen vid elden",["Sera","Du hör sjutton versioner av din egen röst. Någon har spelat in alla dina sista ord. I den sista inspelningen säger du åt mig att leta efter tre sånger i berget."],["Liv","En åder på varje plats. Vi tar dem en i taget. Signalen ger oss ytterligare 5 procent skada på nästa försök."]),home:Qt("STUGAN    /    Karmen",2,"Gå till härden",["Liv","Hon ställer sig med ryggen mot dörrposten för att jag ska markera hur lång hon är. Jag får stå på tå."],["Sera","Skriv dagens datum. Vi kan börja räkna härifrån. Nu får du 10 till i liv när du ger dig av."]),stash:Qt("FÖRRÅDET    /    Namnlappar",2,"Fortsätt bygga",["Sera","Jag har märkt alla lådor. På den översta står det Livs saker. De ska stå där tills du själv vill flytta dem. Du får 6 extra liv på nästa resa."]),shop:Qt("HANDELSBODEN    /    En grön duk",3,"Fortsätt",["Inez","Jag lämnar material här som du kan byta mot skrot. Mig hittar du fortfarande ute på stigen. Prova de nya sulorna. De borde ge dig lite extra fart."]),hatchery:Qt("KLÄCKERIET    /    Ett hjärtslag",2,"Se till äggen",["Sera","Ägget svarar på ljudet av min röst. Det knackade tre gånger. Det här är första gången jag får lära någon annan att svara."]),ripperdoc:Qt("KLINIKEN    /    Den artonde platsen",2,"Besök kliniken",["Liv","Under minnesnyckeln finns en ledig kontakt. Meridians tekniker trodde väl att de skulle få en chans till. Den här gången väljer jag vad som får sitta där."]),"a1-entry":Qt("SALISBURY    /    På nytt",1,"Sök runstenen",["Sera","Väktarna håller passagen stängd. Ladda runstenen för att hitta kalkgången. Där finns en åder med ett av dina gamla minnen."]),"a1-veil":Qt("KALKGÅNGARNA    /    Barnet",4,"Sök kalkådern",["Liv","Små händer i den vita kalken. Ett avtryck med krokigt lillfinger. Sera bröt sitt när hon var sju. Hon har varit här förut."],["Sera","Följ avtrycken. Varje gång de skickade tillbaka dig gick jag ner ett stycke till."]),"a1-shard":Qt("SÅNG I    /    Kökstimern",4,"Spara första tonen",["Liv","I sprickan hör jag en timer ringa. En flicka stänger av den och väntar vid ett köksbord. När ljuset slocknar ställer hon fram en tallrik till."]),"a1-vault":Qt("UNDER STENARNA    /    Arkivet",4,"Håll passagen öppen",["Sera","På plattan står namnen på dem som Meridian hämtat ur tiden. Det sista är överstruket. Inuti strecket finns en karta. Göbekli Tepe."]),"a1-boss":Qt("RINGVÄKTAREN    /    Uniformen",4,"Bryt sigillet",["Liv","Under benmasken sitter en namnbricka från Meridian. Nummer ett. Väktaren har samma gipsdamm på kragen som jag."]),"a1-won":Qt("FÖRSTA PLATTAN    /    Vittnet",4,"Bär plattan hem",["Liv","Jag vänder plattan. På baksidan står min egen begäran om att få glömma. Under den har Inez skrivit ett enda ord. Nekas."],["Sera","Det finns ett vittne till. En av de långa grå. Hitta henne vid pelarna i Turkiet."]),"a2-entry":Qt("GÖBEKLI TEPE    /    Djuren",5,"Väck prismastenen",["Sera","Räven, ormen, gamen. Varje pelare pekar mot en annan himmel. Den långa grå väntar där skuggorna möts."]),"a2-veil":Qt("GLASÖKNEN    /    Budbärarna",5,"Sök glasmalmen",["Liv","De korta grå går under glaset. Den långa lägger två fingrar på sin strupe. Ur min radio kommer en röst som jag känner från de gamla banden. Inez."]),"a2-shard":Qt("SÅNG II    /    Den lediga stolen",5,"Spara andra tonen",["Inez","Jag hade lovat att hämta din dotter vid köksbordet. När jag kom dit var hon redan vuxen. Vi gick tillbaka dit varje födelsedag och bytte vattnet i vasen."]),"a2-vault":Qt("PYRAMIDKOMPLEXET    /    Spegeln",5,"Hitta prismats kärna",["Sera","Pyramiderna speglar ljuset rakt genom jordskorpan. Meridian kallar byggarna Anunnaki. I deras egen skrift betyder tecknet ungefär de som minns åt andra."]),"a2-boss":Qt("PRISMAN    /    Lånad röst",5,"Följ den riktiga signalen",["Sera","Den kan prata som jag. Lyssna på rytmen mellan orden. Den svarar med tre slag. Vi svarar alltid med två."]),"a2-won":Qt("ANDRA PLATTAN    /    Mottagaren",5,"Förbered polarresan",["Liv","Under glaset hittar jag min klocka. Inez har ställt den på nio minuter. En sekund återstår. På urtavlan speglas polarskenet."]),"a3-entry":Qt("ANTARKTIS    /    Sista skiftet",6,"Väck ekostenen",["Liv","Stationen är öde. En kaffebryggare står fortfarande på. Över radion hörs sjutton kvinnor som räknar ner i otakt."]),"a3-veil":Qt("ISSCHAKTET    /    Reservplanen",6,"Sök isotopådern",["Inez","Jag skrev återställningsordern. Meridian vill rädda alla de förlorade genom att radera tiden efter din avresa. En människas nittonde födelsedag är ett rätt högt pris. Fråga Sera."]),"a3-shard":Qt("SÅNG III    /    Sista takten",6,"Spara tredje tonen",["Sera","På min nittonårsdag slutade jag duka för två. Jag tog din plats i expeditionen och började leta. Du behöver inte ge mig de åren tillbaka. De är mina."]),"a3-vault":Qt("HOLLOW EARTH    /    Den inre solen",7,"Sök Kuratorn",["Liv","Under våra fötter en himmel. Över våra huvuden tusen floder. I varje flod ser jag ett liv där jag kom hem i tid. Sera ser inget av dem."]),"a3-boss":Qt("KURATORN    /    Sista sekunden",7,"Försvara ankaret",["Sera","Om han får ihop plattorna blir jag sexton igen. Den flickan skulle ge vad som helst för att få hem dig. Jag är rädd för hur mycket jag fortfarande håller med henne."]),"a3-won":Qt("NOLLPUNKTEN    /    Vad får finnas kvar?",7,"Välj vad Liv gör",["Liv","Klockan i min hand går att vrida åt båda håll. För första gången kan jag se kvinnan vid min sida och flickan i köket på samma gång."]),anchorend:Qt("SLUT    /    Den nya dörrposten",2,"Till gläntan",["Liv","Jag lägger klockan i elden. Alla kök slocknar utom vårt. Sera tar en kniv och skär ett nytt streck i dörrposten. Strax nedanför sitt eget."]),rewindend:Qt("SLUT    /    Nio minuter",0,"Till gläntan",["Liv","Jag öppnar dörren till köket. Sera är sexton och arg för att jag är sen. När jag kramar henne hittar jag ett silvergrått hår på min ärm. Ingen av oss vet vems det är."]),chorusend:Qt("DOLT SLUT    /    En tredje kopp",7,"Till gläntan",["Liv","Jag spelar de tre tonerna i stället för att vrida om. Från andra sidan väggen knackar ett barn tre gånger. Vi svarar med två, tillsammans."],["Sera","Jag tar ner en kopp till. På andra sidan bordet ser en sextonårig flicka upp på mig och frågar om det gör ont att bli gammal. Jag säger att hon ska få se."])};function hr(s,t){return"a"+s+"-"+t}function Gp(s){const t=[{id:"anchorend",label:"Stanna med Sera"},{id:"rewindend",label:"Vrid tillbaka klockan"}];return[1,2,3].every(e=>s.includes(hr(e,"shard")))&&t.push({id:"chorusend",label:"Spela de tre tonerna"}),t}function Ll(s,t){const e=[],n=(i,r,a,o)=>{a>0&&e.push({key:i,label:r,amount:a,rarity:o})};for(const i of Object.keys(un))n(i,un[i].name,t.resources[i]-s.resources[i],i==="goldOre"?"Legendary":i==="essence"?"Epic":"Common");n("coins","Guldmynt",t.coins-s.coins,"Legendary"),n("xp","Profil-XP",t.hero.xp-s.hero.xp,"Rare"),n("attribute","Attributpoäng",t.hero.attributePoints-s.hero.attributePoints,"Epic"),n("skill","Färdighetspoäng",t.hero.skillPoints-s.hero.skillPoints,"Epic");for(const i of t.inventory.items){const r=s.inventory.items.find(a=>a.id===i.id);(!r||i.rarity!==r.rarity||i.tier>r.tier||i.level>r.level)&&n(i.kind,ge[i.kind].label+" · Nivå "+i.level,1,i.rarity)}for(const i of t.pets)s.pets.some(r=>r.id===i.id)||n(i.species,i.species==="sparkwing"?"Gnistvinge":"Mossling",1,"Rare");for(const i of t.research)s.research.some(r=>r.id===i.id)||n(i.id,i.id==="rift"?"Gravitationsbrunn":"Polstjärna",1,i.rarity);return e}function et(s){const t=document.getElementById(s);if(!t)throw new Error("Missing element: "+s);return t}const ee=e2(),yl=et("game"),sr=et("main-menu"),_l=et("hud"),Rd=et("camp"),Ml=et("modal"),Ms=et("modal-content"),bl=et("notification"),i2=et("hideout-panel"),dr=matchMedia("(any-pointer: coarse)").matches,Be=new QM;Be.enabled=ee.sound;let fn;try{fn=new k_({antialias:!dr,powerPreference:"high-performance"})}catch{const s=document.createElement("p");throw s.className="modal-content",s.textContent="Nollpunkten behöver WebGL 2. Aktivera grafikacceleration eller öppna spelet i en webbläsare med WebGL 2.",yl.append(s),sr.hidden=!0,new Error("WebGL 2 unavailable")}const Hh=Math.min(window.devicePixelRatio||1,dr?1.2:1.5);fn.setPixelRatio(Hh);fn.shadowMap.enabled=!0;fn.shadowMap.type=Pa;fn.toneMapping=ed;fn.toneMappingExposure=1.15;fn.domElement.setAttribute("aria-label","Nollpunktens spelvärld");yl.append(fn.domElement);const Il=new zm,hi=new Pn(54,1,.1,160),Ne=new JM(Il),In=new oM(Il),Cd=new I_(Il,et("field-labels")),Hp=new Yf(!0);let Pi=Hp,Sl,rr=!1,_n=!1,an=!1,Df="",Wh,hn=!1,Ji=0,Je,Nr=0,Ur=0,Ra=0,Zs=0,nl=0,il=0,ui,Xh;const Ic=new k;In.effects.blood=ee.blood;const s2=new _s(new k(0,1,0),0),Nf=new Ng,Dc=new k,Uf=new xt,ki=new k,sa=new k,Ja={...yi.capsule},Ff=await n2(),Lt=new g0(Ff.snapshot,Ff.save),Wp=new UM(i2,Lt,s=>{Ld(),s&&Dl("Till din väska",Ll(s,Lt.state))});let dn="menu",K,Me="",Zn=1,$s=0,Jn=!1,qh="",Yh="",qo=16.7,Of=0,sl=0,Xp="",mi=0,Xn=0,qp=0,Nc=0,Bf=performance.now(),Ca=null;const mn=new _M(fn.domElement,(s,t)=>{const e=fn.domElement.getBoundingClientRect();if(Uf.set((s-e.left)/e.width*2-1,1-(t-e.top)/e.height*2),Nf.setFromCamera(Uf,hi),!Nf.ray.intersectPlane(s2,Dc))return{x:0,y:-1};const n=dn==="intro"?Ja:K?.player;return{x:Dc.x-(n?.x??0),y:Dc.z-(n?.y??0)}});mn.configure({aimDeadzone:ee.aimDeadzone,swipes:!0,buttonSpecial:!ee.swipes});function Pd(s){dn=s,Je=void 0,Nr=0,sr.hidden=s!=="menu",_l.hidden=s==="menu",_l.dataset.screen=s,_n=!1,Rd.hidden=!0,an=!0,rr=!1,Sl=void 0,Cd.bind(void 0),ui=void 0,Ne.setTrail("off"),et("guide-arrow").hidden=!0,et("pursuit").hidden=!0,et("journey-help").hidden=s!=="camp",Zs=nl=il=0;for(const t of["work","level-flash","boss-hud","training-progress","power-hud","objective-progress"])et(t).hidden=!0;et("charge-hud").hidden=s!=="run",et("leave-camp").hidden=s!=="camp",et("field-stock").hidden=s!=="camp"&&s!=="run",bl.hidden=!0,mn.setEnabled(s!=="menu"),mi=0}function Vi(s,t,e=!1){Ml.hidden&&(Ca=document.activeElement instanceof HTMLElement?document.activeElement:null),Me=s,mn.setEnabled(!1),Ms.classList.toggle("story-box",s==="story"),Ms.classList.toggle("trader-box",s==="trader"),Ms.classList.toggle("wide",e),Ms.classList.toggle("reward-modal",s==="cards"),Ms.innerHTML=t,Ml.hidden=!1,Ms.querySelector("button, input")?.focus()}function Nn(){Ml.hidden=!0,Me="",mn.setEnabled(dn!=="menu"&&!_n&&!hn),Ca?.isConnected&&!Ca.closest("[hidden]")&&Ca.focus(),Ca=null}function kd(){const s=Ad[Zn-1];et("region-title").textContent=s.title,et("region-location").textContent=s.location,et("region-coordinate").textContent=s.coordinate;const t=Zn<=Lt.state.unlockedStage,e=sr.querySelector('[data-action="start"]');e.disabled=!t,sr.querySelector('[data-action="hideout"]').hidden=!kl(Lt.state);const n=Zn===1&&!Lt.state.memories.includes("flash");et("start-label").textContent=t?n?"Vakna i kapseln":"Starta expedition":"Expedition låst",et("region-duration").textContent=t?"15 MIN":"KLARA FÖRRA KARTAN",sr.querySelectorAll("[data-stage]").forEach(i=>{const r=Number(i.dataset.stage)===Zn;i.classList.toggle("chosen",r),i.setAttribute("aria-pressed",String(r))})}function Ld(){const s=Lt.state;Ne.setBuildings(s.buildings);const t=et("endless");t.disabled=s.stats.victories===0,t.title=t.disabled?"Klara Salisbury för att låsa upp":"Spela utan slut"}function Dl(s,t,e){if(!t.length){e?.();return}hn=!0,an=!0,mn.setEnabled(!1),PM(s,t,ee.sound,()=>{hn=!1,mn.setEnabled(!Me&&dn!=="menu"&&!_n),e?.()})}function Id(s){return'<div aria-hidden="true" class="scene-art '+(s>=4?"later":"early")+'" style="--row:'+s%4+'"></div>'}function Dn(s,t=Nn,e=!1){const n=Gh[s];if(!n){t();return}let i=0;function r(){const[a,o]=n.lines[i],l=i===n.lines.length-1;Wh=()=>{if(!l){i++,r();return}e||Lt.remember(s),an=!0,t()},Vi("story",Id(n.picture)+'<article><div class="scene-name"><div class="talker '+a.toLowerCase()+'"></div><div><span class="kicker">'+n.title+'</span><h2 id="modal-heading">'+a+"</h2></div></div><p>"+o+'</p><div class="scene-foot"><small>'+n.lines.map((c,h)=>h===i?"◆":"◇").join(" ")+'</small><button class="primary" data-action="story-next">'+(l?e?"Tillbaka":n.action:"Fortsätt")+' <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 14 13 3M4 3h9v9"/></svg></button></div></article>'),Be.signal(a==="Sera"?3:2)}r()}function zf(){const s=Lt.state.memories.filter(e=>Object.hasOwn(Gh,e)),t=s.filter(e=>e.endsWith("-shard")).length;Vi("archive",'<span class="kicker">MERIDIAN  /  LAGRAT I ANKARET</span><h2 id="modal-heading">Minnesarkiv</h2><p>'+t+' av 3 toner · Sök den markerade ådern på varje karta.</p><div class="memory-list">'+s.map(e=>'<button data-memory="'+e+'">'+Gh[e].title+" <b>↗</b></button>").join("")+'</div><div class="modal-actions"><button class="primary" data-action="close">Tillbaka</button></div>')}function jh(){const s=Lt.state.coins,t=Object.keys(ll).map(e=>{const n=ll[e],[i,r]=Object.entries(n.gain)[0];return'<button class="caravan-offer" data-buy="'+e+'" '+(s<n.cost?"disabled":"")+">"+rs(i)+"<span>"+n.label+" <strong>× "+r+"</strong></span><b>"+n.cost+" "+rs("coins")+"</b></button>"}).join("");Vi("trader",Id(3)+'<article><div class="scene-foot"><div><span class="kicker">VANDRAREN · VÄSTRA STIGEN</span><h2 id="modal-heading">Inez</h2></div><b class="purse">'+rs("coins")+s+'</b></div><p>Guldådern finns i nordost. Prägla mynt i smedjan.</p><div class="caravan-list">'+t+'</div><button class="secondary" data-action="close">Lämna ståndet</button></article>')}function r2(s){Xh=s;const t=Gp(Lt.state.memories);Vi("ending",'<span class="kicker">DEN SISTA SEKUNDEN</span><h2 id="modal-heading">Livs val</h2>'+Id(7)+'<p>Vad vill du att Sera ska minnas?</p><div class="modal-actions">'+t.map(e=>'<button class="primary" data-ending="'+e.id+'">'+e.label+"</button>").join("")+"</div>")}function Yp(){Gr(!1,!1,!0)}function a2(s){mn.setEnabled(!1),_n=!0,Rd.hidden=!1,et("station").textContent=Ln[s].label,Wp.visit(s)}function Zh(){Rd.hidden=!0,_n=!1,an=!0,mn.setEnabled(!0)}function jp(){Nn(),K=void 0,In.clear(),Pd("menu"),kd()}function $h(){Be.start(),Nn(),Pd("intro"),K=void 0,In.clear(),Ne.setBiome("salisbury",31),Ne.setCapsule(yi.capsule.x,yi.capsule.y,!1),Object.assign(Ja,{x:-1.3,y:44}),Ji=0,Ur=Ra=0,gi("health",100,100),gi("guard",70,70),gi("xp",0,100),et("boss-hud").hidden=!0,et("training-progress").hidden=!0,et("power-hud").hidden=!0,et("loadout").replaceChildren(),ki.set(Ja.x,0,yi.capsule.y-1),sa.copy(ki),et("hud-chapter").textContent="PROLOG",et("hud-place").textContent="Salisbury Plain",et("clock").textContent="—",et("phase").textContent="KAPSELN",et("objective-kind").textContent="HUVUDUPPDRAG",et("objective").textContent="Följ det gröna ljuset till stenen.",et("objective-guide").textContent=dr?"Vänster spak uppåt. Håll Använd vid cirkeln.":"Rör dig norrut och håll E vid cirkeln.",et("objective-progress").hidden=!0,et("weapon-label").textContent="OBEVÄPNAD",et("ammo").textContent="—",et("weapon-detail").textContent="",Dn("wake",()=>{Ne.setTrail("antenna"),Nn()})}const o2={prism:"prism",frost:"frost",katana:"katana",smg:"smg",rifle:"rifle",pistol:"pistol",shotgun:"shotgun",machinegun:"machineGun",launcher:"rocket"},rl={prism:"Prismalans",frost:"Rimfrost",katana:"Katana",smg:"Kulsprutepistol",rifle:"Automatkarbin",pistol:"Pistol",shotgun:"Hagelgevär",machineGun:"Kulspruta",rocket:"Raketkastare"},Zp={rift:"Gravitationsbrunn",nova:"Polstjärna",aura:"Aura",meteor:"Meteor",waterfall:"Vattenfall",lightning:"Blixt"},Vf={Common:"#b0b5bf",Uncommon:"#57dc82",Rare:"#66a7ff",Epic:"#bc83ff",Legendary:"#ffac50",Mythical:"#ff687d"},$p=new Intl.NumberFormat("sv-SE"),l2=120;let Kp="";function Gr(s=!1,t=!1,e=!1){if(e&&!kl(Lt.state)){$h();return}Lt.findBlade();const n=Lt.state;if(!e&&(Zn>n.unlockedStage||s&&n.stats.victories===0))return;Nn(),Be.start(),Pd(e?"camp":"run"),Jn=t,As.length=0,!Jn&&!e&&!s&&As.push(hr(Zn,"entry")),qh="",Yh="",sl=Math.floor(Math.random()*2147483647),Xp=crypto.randomUUID?.()??Date.now()+"-"+sl;const i=n.inventory.items.find(T=>T.id===n.inventory.equipped.ranged),r=n.inventory.items.find(T=>T.id===n.inventory.equipped.melee),a=n.inventory.items.find(T=>T.id===i?.runeId),o=n.inventory.items.find(T=>T.id===r?.runeId),l=n.inventory.items.find(T=>T.id===n.inventory.equipped.armor),c=n.inventory.items.find(T=>T.id===l?.runeId),h=n.hero.attributes,d=n.hero.implants,u=Number(d.includes("infrared-optics")),f=Number(d.includes("hydraulic-legs")),p=Number(d.includes("titan-frame")),x=Number(d.includes("neural-link")),g=o2[i?.kind??"pistol"]??"pistol",m=Wp.activeAmmo(),v=m!=="standard"?m:a?.kind==="ember-rune"?"fire":a?.kind==="frost-rune"?"ice":"standard";Kp=zr[v]?.label??"Standard";const y=T=>T?(T.level-1)*.055+ln.indexOf(T.rarity)*.08:0,_=T=>n.inventory.items.filter(C=>C.id===T?.runeId||Object.values(T?.mods??{}).includes(C.id)).reduce((C,M)=>C+y(M)*.5,0),w=T=>({damage:1+y(T)+_(T)+ +!!(T?.mods.edge||T?.mods.barrel)*.12,speed:T?.mods.wrap||T?.mods.muzzle?1.12:1,magazine:T?.mods.magazine?4:0,precision:T?.mods.sight?.68:1});Pi=e?Hp:new Yf(!1),Cd.bind(Pi);const A=Lt.bonuses();if(K=new Fp({perimeter:e,expedition:!0,discoveries:n.research,skills:n.hero.skills,favorite:i?g:void 0,bonuses:{katana:w(r),[g]:w(i)},stage:e?1:Zn,seed:sl,endless:s,duration:Jn?l2:void 0,trainingOpening:Jn,traceScenery:(T,C,M,S,P)=>{const D=Pi.contact(T,C,M,S),U=D?.fraction??1,B=Ne.impact(T,C,T+(M-T)*U,C+(S-C)*U,P);if(B!==void 0)return U*B;if(!D)return;const W=D.node;return W.pulse<=.1&&(W.pulse=.23,W.yaw=Math.atan2(M-T,S-C),Ne.workImpact(W.x,W.y,W.kind==="wood")),U},bladeElement:o?.kind==="ember-rune"?"fire":o?.kind==="frost-rune"?"ice":void 0,maxHealth:100+A.health+ +!!c*8+Math.round(y(l)*38)+ +!!r?.mods.guard*10+h.vitality*6+p*20+(l?12+l.level*2:0),moveSpeed:6+A.speed+h.agility*.11+f*.45,damageMultiplier:1+A.damage+h.strength*.045+h.precision*.015+u*.07+ln.indexOf(n.hero.rarity)*.035,pet:n.pets.some(T=>T.assignment==="expedition"),ammo:v,dashMultiplier:1+ +!!r?.mods.sheath*.16+Number(n.hero.skills.includes("dash"))*.22+f*.2,attackSpeed:1+x*.12+ +!!i?.mods.magazine*.06}),In.clear(),e){Ne.setBiome("hideout",11),Ne.setCapsule(-1.9,5.25,!0),K.player.x=-3.1,K.player.y=1.9,ki.set(K.player.x,0,K.player.y),sa.copy(ki),Ld(),wl(),e0(K.player,0,!1);return}Ne.removeCapsule(),$s=0,Jp(),ki.set(K.player.x,0,K.player.y),wl(),Di(s?"Endless · överlev så länge du kan":dr?"Styr med vänster. Dra höger spak för att hugga.":"Sikta med musen och håll vänster musknapp.")}function Jp(){if(!K||$s===K.phase)return;$s=K.phase;const s=Ad[K.stage-1],t=s.biomes[$s-1];t&&Ne.setBiome(t,sl),et("hud-chapter").textContent=K.endless?"ENDLESS":Jn?"SNABBSTRID · SALISBURY":s.title.toUpperCase(),et("hud-place").textContent=s.places[$s-1],!Jn&&!K.endless&&$s>1&&As.push(hr(K.stage,$s===2?"veil":"vault"))}const As=[];function c2(s){if(!(Jn||s.endless||s.perimeter||Me||hn||s.status!=="active")){if(s.enemies.some(t=>t.active&&t.kind==="boss")){const t=hr(s.stage,"boss");!Lt.state.memories.includes(t)&&!As.includes(t)&&As.push(t)}for(;As.length;){const t=As.shift();if(!Lt.state.memories.includes(t)){Dn(t);return}}}}function Di(s){bl.textContent=s,bl.hidden=!1,qp=performance.now()+3e3}function wl(){if(!K)return;const s=K.player,t=Vh(K.elapsed);et("clock").textContent=t,et("phase").textContent=K.endless?"ÖVERLEVNAD":"SEKTOR "+K.phase+" / 3",et("score").textContent=$p.format(K.score),et("combo").textContent="×"+K.multiplier+" · KEDJA "+K.combo,et("health-number").textContent=Math.ceil(s.health)+" / "+s.maxHealth,gi("health",s.health,s.maxHealth),gi("guard",s.guard,s.maxGuard),gi("xp",K.xp,K.xpRequired);const e=et("training-progress");e.hidden=!Jn||K.level!==1,e.hidden||(e.textContent="Första kraften · "+K.xp+"/"+K.xpRequired+" XP"),et("level").textContent="NIVÅ "+K.level,et("dash-state").textContent=s.dashCooldown>0?"DASH LADDAR":"DASH REDO",et("weapon-label").textContent=rl[K.currentWeapon].toUpperCase(),et("ammo").textContent=K.currentWeapon==="katana"?"∞":s.magazine+" / "+s.reserve,et("weapon-detail").textContent=s.reloadTimer>0?"LADDAR OM":K.currentWeapon==="katana"?"NÄRSTRID":Kp.toUpperCase();const n=K.objectives.find(c=>!c.complete);et("objective-kind").textContent=n?.kind==="ore"?"SIDOUPPDRAG · BRYT MALM":"HUVUDUPPDRAG";const i=K.enemies.find(c=>c.active&&c.kind==="boss");if(et("boss-hud").hidden=!i,i&&(et("boss-name").textContent=["Ringväktaren","Prisman","Kuratorn"][K.stage-1],gi("boss-health",i.health,i.maxHealth)),et("objective").textContent=i?"Besegra "+et("boss-name").textContent:n?.label??"Överlev nästa våg.",i)et("objective-guide").textContent="Tidsfönstret stängs vid "+Vh(K.duration)+".";else if(n){const c=n.x-s.x,h=n.y-s.y,d=Math.hypot(c,h),u=["Norr","Nordost","Öster","Sydost","Söder","Sydväst","Väster","Nordväst"][Math.round(Math.atan2(c,-h)*4/Math.PI+8)%8];et("objective-guide").textContent=d<1.75?Rs+" för att aktivera.":u+" · "+Math.ceil(d)+" m"}else et("objective-guide").textContent="Håll dig i rörelse.";Jn&&K.level===1&&!i&&(et("objective-kind").textContent="FÖRSTA UPPGRADERINGEN",et("objective").textContent="Samla blå gnistor",et("objective-guide").textContent=dr?"Hugg med höger spak och plocka upp blå gnistor.":"Hugg med musknappen och ta de blå gnistorna.");const r=et("objective-progress");r.hidden=!n||n.progress<=0,n&&gi("objective-progress",n.progress,n.target),K.perimeter?(_l.dataset.screen=K.inCamp?"camp":"field",et("leave-camp").hidden=!K.inCamp,et("journey-help").hidden=!K.inCamp,et("charge-hud").hidden=K.inCamp,Ce("clock",K.inCamp?"LV "+Lt.state.hero.level:t),Ce("phase",K.inCamp?"ANKARET":"RESURSRUNDA"),Ce("hud-chapter",K.inCamp?"FRISTADEN":"UTANFÖR RINGEN"),Ce("hud-place",K.inCamp?"Kalkbrottet":"Väktarskogen"),m2(s)):ui=i??n;const a=K.loadout.join(",")+":"+K.currentWeapon;qh!==a&&(qh=a,et("loadout").replaceChildren(...K.loadout.map(h=>{const d=document.createElement("span");return d.className="weapon-slot"+(h===K?.currentWeapon?" active":""),d.innerHTML=Oi(h),d.title=rl[h],d.setAttribute("aria-label",rl[h]),d})));const o=Object.entries(K.powerLevels).filter(c=>c[1]>0),l=o.map(([c,h])=>c+h).join(",");if(Yh!==l||o.length&&et("power-hud").hidden){Yh=l;const c=et("power-hud");c.hidden=o.length===0,c.replaceChildren(...o.map(([h,d])=>{const u=document.createElement("span");u.className="power-slot",u.dataset.power=h,u.title=Zp[h]+" "+d,u.setAttribute("aria-label",u.title),(h==="rift"||h==="nova")&&(u.innerHTML=Oi(h));const f=document.createElement("small");return f.className="power-rank",f.textContent=String(d),u.append(f),u}))}}function gi(s,t,e){const n=et(s);n.max=Math.max(1,e),n.value=Math.max(0,t)}function Kh(s){if(!K)return;const{score:t,level:e,stage:n,endless:i,securedLoot:r,elapsed:a,endReason:o}=K,l=Lt.state,c=K.kills,h=K.perimeter,d=!kl(l),u=!Jn&&!i&&!h,f=(i||Jn)&&s==="victory"?"extract":s,p={scrap:Math.floor(r.scrap/2),ore:Math.floor(r.ore/2),essence:r.essence};try{Lt.finishRun({id:Xp,relay:!!K.objectives[2]?.complete,vein:!!K.objectives[1]?.complete,wings:K.wingKills,stage:n,outcome:f,xp:Math.max(10,Math.floor(t/110)+e*5),loot:{scrap:r.scrap-p.scrap,ore:r.ore-p.ore},secured:p})}catch{Vi("save-error",'<h2 id="modal-heading">Rapporten behöver sparas</h2><p>Webbläsaren kunde inte skriva till spellagringen.</p><div class="modal-actions"><button class="primary" data-action="retry-save">Försök igen</button></div>');return}const x=Ll(l,Lt.state),g=h?"Resursrunda":o==="timeout"?"Tidsfönstret stängdes":f==="death"?"Återkallad":f==="victory"?"Väktaren besegrad":"Expedition säkrad";Yp();const m=()=>{Dl(g+" · "+Vh(a)+" · "+c+" besegrade",x,()=>{d&&!Lt.buildInfo("hearth").completed?(ee.firstHome=!0,tr(ee),Dn("refuge")):(Nn(),Di("Profilnivå "+Lt.state.hero.level+" · "+$p.format(t)+" poäng · "+(f==="death"?"Säkrad last räddad":"Lasten är hemma")))})};u&&f==="victory"?Dn(hr(n,"won"),()=>{n===3?r2(m):m()}):f==="death"&&!Lt.state.memories.includes("anchor")?Dn("anchor",m):m()}function h2(){if(!K)return;Vi("cards",'<span class="kicker">RUNNIVÅ '+K.level+'</span><h2 id="modal-heading">Välj uppgradering</h2><div class="cards"></div>',!0),Be.reward();const s=Ms.querySelector(".cards");for(const t of K.cardChoices){const e=document.createElement("button");e.className="upgrade-card reward-card",e.dataset.card=t.id,e.style.setProperty("--rarity",Vf[t.rarity]??Vf.Common);const n=document.createElement("span");n.className="card-icon",n.setAttribute("aria-hidden","true"),n.dataset.power=t.id,["aura","meteor","lightning","waterfall","electric-shot","shock"].includes(t.id)||(n.innerHTML=Oi(t.id));const i=document.createElement("small");i.className="card-rank";const r=t.kind==="power"?"Automatisk":t.kind==="manual"?"Manuellt vapen":t.kind==="weapon"?"Vapenmod":"Passiv";i.textContent=t.rarity+" · "+r;const a=document.createElement("strong");a.textContent=t.title;const o=document.createElement("span");if(o.textContent=t.description,t.id==="lightning"||t.id==="waterfall"){const c=t.id==="lightning"?"waterfall":"lightning";K.powerLevels[c]&&(o.textContent+=" Synergi när båda når rang 3.")}const l=document.createElement("span");l.className="card-growth",l.textContent=t.level?"Rang "+t.level+" → "+t.nextLevel:"Lås upp · Rang "+t.nextLevel,e.append(n,i,a,o,l),s.append(e)}s.querySelector("button")?.focus()}function El(s=!1){const t=dn==="run"?kl(Lt.state)?'<button class="secondary" data-action="extract">Extrahera</button>':'<button class="secondary" data-action="menu">Avbryt försök</button>':'<button class="secondary" data-action="menu">Huvudmeny</button>';Vi("pause",`
    <span class="kicker">EXPEDITION PAUSAD</span>
    <h2 id="modal-heading">Paus</h2>
    ${s?"<p>Expeditionen pausades när spelet hamnade i bakgrunden.</p>":""}
    <div class="modal-actions">
      <button class="secondary" data-action="controls">Styrning</button>
      <button class="secondary" data-action="settings">Inställningar</button>
      <button class="secondary" data-action="memories">Minnesarkiv</button>
      ${t}
      <button class="primary" data-action="close">Fortsätt</button>
    </div>
  `)}function d2(){Vi("controls",'<span class="kicker">KONTROLLER</span><h2 id="modal-heading">Styrning</h2><dl><dt><kbd>WASD</kbd></dt><dd>Rörelse</dd><dt><kbd>MUS</kbd></dt><dd>Sikta och attackera</dd><dt><kbd>SPACE</kbd></dt><dd>Dash</dd><dt><kbd>Q</kbd></dt><dd>Blockera. Tajma trycket för att parera.</dd><dt><kbd>F</kbd></dt><dd>Special eller finisher</dd><dt><kbd>1</kbd> <kbd>R</kbd></dt><dd>Byt vapen / ladda om</dd><dt><kbd>E</kbd></dt><dd>Håll vid mål för att interagera</dd></dl><p>På pekskärm rör du dig med vänster spak. Håll höger spak utåt för att sikta och skjuta. Svep snabbt med vänster spak för dash. Håll skölden och rikta med höger spak. Tryck på vapensymbolen vid 4, 8 eller 12 besegrade fiender för en special. Pilarna byter vapen. Håll handen vid en fyndighet eller tomt för att arbeta. Krafter du väljer under rundan utlöses automatiskt.</p><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>')}function u2(){Vi("settings",`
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
  `);const s=et("sound-setting"),t=et("blood-setting"),e=et("shake-setting"),n=et("aim-setting"),i=et("aim-value"),r=et("swipe-setting");n.value=String(ee.aimDeadzone),i.value=Math.round(ee.aimDeadzone*100)+" %",r.checked=ee.swipes,n.oninput=()=>{ee.aimDeadzone=Number(n.value),i.value=Math.round(ee.aimDeadzone*100)+" %",mn.configure({aimDeadzone:ee.aimDeadzone}),tr(ee)},r.onchange=()=>{ee.swipes=r.checked,mn.configure({swipes:!0,buttonSpecial:!ee.swipes}),tr(ee)},s.checked=ee.sound,t.value=String(ee.blood),e.checked=ee.shake,s.onchange=()=>{Be.enabled=ee.sound=s.checked,ee.sound&&Be.start(),tr(ee)},t.oninput=()=>{In.effects.blood=ee.blood=Number(t.value),tr(ee)},e.onchange=()=>{ee.shake=e.checked,tr(ee)}}function f2(){const s=Ad.map((t,e)=>{const n=e+1>Lt.state.unlockedStage;return'<button class="upgrade-card" data-deploy-stage="'+(e+1)+'" '+(n?"disabled":"")+"><small>"+(n?"LÅST":"15 MIN")+"</small><strong>"+t.title+"</strong><span>"+t.location+"</span></button>"}).join("");Vi("deploy",'<span class="kicker">UPPDRAG</span><h2 id="modal-heading">Välj expedition</h2><div class="cards">'+s+'</div><div class="modal-actions"><button class="secondary" data-action="close">Tillbaka</button></div>',!0)}document.addEventListener("click",s=>{const t=s.target instanceof Element?s.target.closest("button"):null;if(!(!t||t.disabled||hn)){if(t.dataset.memory&&Lt.state.memories.includes(t.dataset.memory)){Dn(t.dataset.memory,zf,!0);return}if(t.dataset.ending&&Me==="ending"&&Gp(Lt.state.memories).some(e=>e.id===t.dataset.ending)){const e=Xh;Xh=void 0,Dn(t.dataset.ending,e);return}if(t.dataset.buy&&Me==="trader"){const e=Lt.state;Lt.purchase(t.dataset.buy)&&(jh(),Dl("Köp hos Inez",Ll(e,Lt.state)));return}if(t.dataset.stage){Zn=Number(t.dataset.stage),kd();return}if(t.dataset.deployStage){Zn=Number(t.dataset.deployStage),Gr();return}if(t.dataset.card&&K?.chooseCard(t.dataset.card)){const e=Zp[t.dataset.card];Nn(),K.loadout.includes(t.dataset.card)&&Di(rl[K.currentWeapon]+" · "+Td[K.currentWeapon].join(" / ")),e&&Di(K.synergy?"Synergi · Vatten leder ström. Tätare blixtar!":e+" · utlöses automatiskt i strid"),wl();return}switch(t.dataset.action){case"story-next":{const e=Wh;Wh=void 0,e?.();break}case"memories":zf();break;case"walk":Zh();break;case"prologue":Zn=1,$h();break;case"start":!Lt.state.memories.includes("flash")&&Zn===1?$h():Gr();break;case"trial":Zn=1,Gr(!1,!0);break;case"hideout":Yp();break;case"menu":jp();break;case"pause":El();break;case"close":Me==="pause"&&Be.start(),Nn();break;case"controls":d2();break;case"settings":u2();break;case"back":dn!=="menu"?El():Nn();break;case"deploy":_n&&Zh(),f2();break;case"endless":Gr(!0);break;case"extract":Kh("extract");break;case"retry-save":Kh(K?.status==="dead"?"death":K?.status==="victory"?"victory":"extract");break}}});document.addEventListener("keydown",s=>{if(!(hn||Me==="ending")){if(s.code==="Escape"){if(Me==="cards"||Me==="story"||Me==="home")return;if(_n){Zh();return}Me?Nn():dn==="intro"||dn==="run"?El():dn==="camp"&&jp()}if(s.code==="Tab"&&!Ml.hidden){const t=Array.from(Ms.querySelectorAll("button:not(:disabled), input")),e=t.indexOf(document.activeElement);t.length&&(s.shiftKey?e<=0:e===t.length-1)&&(s.preventDefault(),t[s.shiftKey?t.length-1:0].focus())}}});function Qp(){const s=Math.max(1,yl.clientWidth),t=Math.max(1,yl.clientHeight);fn.setSize(s,t),hi.aspect=s/t,hi.updateProjectionMatrix()}document.addEventListener("visibilitychange",()=>{mi=0,document.hidden&&!hn&&!Me&&!_n&&dn!=="menu"&&El(!0)});window.addEventListener("resize",Qp);Qp();kd();sr.inert=!1;sr.removeAttribute("aria-busy");function t0(s,t){const e=t.x-s.x,n=t.y-s.y;return["Norr","Nordost","Öster","Sydost","Söder","Sydväst","Väster","Nordväst"][Math.round(Math.atan2(e,-n)*4/Math.PI+8)%8]+" "+Math.ceil(Math.hypot(e,n))+" m"}function Ce(s,t){const e=et(s);e.textContent!==t&&(e.textContent=t)}const Rs=dr?"Håll handen":"Håll E";function e0(s,t,e){Pi.update(t);const n=K?.objectives.find(f=>!f.complete&&Math.hypot(f.x-s.x,f.y-s.y)<1.75),i=Pi.camp&&Math.hypot(s.x-on.x,s.y-on.y)<2.4,r=n||i?void 0:Pi.nearest(s);Sl=r,rr=!1,e||(an=!1);const a=r&&!vi(r)?r.kind:void 0,o=a&&Lt.buildInfo(a).completed;if(i&&e&&!an)return an=!0,Lt.state.memories.includes("trader")?jh():Dn("trader",jh),!0;const l=i||!!n||!!o||!!r&&Pi.canWork(r,Lt);if(e&&!an&&r&&l){if(a&&o)return a2(a),!0;const f=Math.floor(r.progress);try{rr=Pi.work(r,s,t,Lt)}catch{return an=!0,Di("Lagringen är full. Frigör utrymme för att spara."),!0}if(rr&&Math.floor(r.progress)>f){const p=r.kind==="wood";if(Be.impact(p?"wood":a?"build":"stone"),Ne.workImpact(r.x,r.y,p),ee.shake&&(Xn=.068),r.cooldown>0){if(a)Ld(),Di(Ln[a].label+" · "+(Lt.buildInfo(a).completed?"Färdig":Lt.buildInfo(a).next)),Lt.buildInfo(a).completed&&(Be.reward(),Lt.state.memories.includes(a)||Dn(a,()=>{r.cooldown=0,r.progress=0,Nn()}));else if(vi(r)){const x=un[r.kind];p2(r.kind,x.amount)}an=!0}}}n&&e&&n.kind==="ore"&&!an&&n.progress%24===23&&(Ne.workImpact(n.x,n.y,!1),Be.impact("stone"));const c=K?Td[K.currentWeapon][Math.max(0,K.specialTier-1)]:"";mn.updateHud(l,K?.inCamp?"none":K?.currentWeapon??"none",K?.specialTier??0,(K?.loadout.length??0)>1,K?1-K.player.dashCooldown/.92:1,K?.readiness??1,c),K&&(Ce("special-label",c+"  "+Math.floor(K.charge)+"/12"),et("charge-bar").style.setProperty("--charge",Math.floor(K.charge/12*100)+"%"),et("charge-hud").dataset.tier=String(K.specialTier));const h=Lt.state.resources,d=Object.values(h).join(":")+":"+Lt.state.coins;Df!==d&&(Df=d,et("field-stock").innerHTML=Object.keys(un).filter(f=>f!=="goldOre"||h.goldOre>0).map(f=>'<span title="'+un[f].name+'">'+Oi(f)+" "+h[f]+"</span>").join("")+'<span class="wallet" title="Guldmynt">'+rs("coins")+" "+Lt.state.coins+"</span>"),et("work").hidden=!r&&!n&&!i,et("work").classList.toggle("blocked",!l);const u=et("work-progress");if(u.hidden=!0,i)Ce("work-title","Inez · Vandrande handelsbod"),Ce("work-info",Rs+" för att handla");else if(r){if(vi(r)){const f=un[r.kind];Ce("work-title",f.label+" · +"+f.amount+" "+f.name),Ce("work-info",Rs+" · "+(r.kind==="wood"?"Yxa":"Hacka")+" · "+Math.floor(r.progress)+"/"+r.hits)}else if(a){const f=Lt.buildInfo(a);Ce("work-title",f.label+" · "+(f.next??"Öppet")),Ce("work-info",(l?Rs+"  ":"")+x0(r,Lt))}!o&&r.progress>0&&(u.hidden=!1,gi("work-progress",r.progress,r.hits))}else n&&(Ce("work-title",n.label),Ce("work-info",Rs+(n.kind==="ore"?" · Hacka":" · Aktivera")),u.hidden=!1,gi("work-progress",n.progress,n.target));return!!r||i}function p2(s,t){const e=document.createElement("span");e.className="fleeting-loot",e.innerHTML=rs(s)+"<b>+"+t+" "+un[s].name+"</b>",_l.append(e),e.addEventListener("animationend",()=>e.remove(),{once:!0}),setTimeout(()=>e.remove(),2e3),Be.reward()}function m2(s){const t=y0(Lt,Pi,s);ui=t.trader?on:t.node;const e=ui&&Math.hypot(ui.x-s.x,ui.y-s.y)<2.05;Ce("objective-kind",t.chapter),Ce("objective",t.title),Ce("objective-guide",t.node?.cooldown&&t.node.cooldown>1?"Åter om "+Math.ceil(t.node.cooldown)+" s":e?Rs+(t.claim?" · Journal":" vid målet"):ui?t0(s,ui)+(K?.inCamp?" · Följ pilen":" · Utanför skyddet"):"")}function g2(s){const t=et("guide-arrow"),e=ui,n=e?Math.hypot(e.x-s.x,e.y-s.y):0;if(t.hidden=!e||n<1.65||!!Me||hn||_n,t.hidden||!e)return;const i=Math.atan2(e.x-s.x,(s.y-e.y)*.87);Ic.set(s.x,.82,s.y).project(hi);const r=Math.min(93,innerHeight*.151,innerWidth*.22);t.style.left=(1+Ic.x)*innerWidth/2+Math.sin(i)*r+"px",t.style.top=(1-Ic.y)*innerHeight/2-Math.cos(i)*r+"px",t.style.setProperty("--bearing",i+"rad")}function x2(s){if(rr&&Sl){const t=Sl;In.work(t.kind==="wood"?"axe":vi(t)?"pick":"hammer",Math.atan2(t.x-s.x,t.y-s.y),t.progress)}else if(K){const t=K.objectives[1];t&&!t.complete&&t.progress>0&&Math.hypot(s.x-t.x,s.y-t.y)<1.75&&Jh&&In.work("pick",Math.atan2(t.x-s.x,t.y-s.y),t.progress/24)}}function v2(s,t){const e=mn.sample(),n=Ja,i=If[Ji],r=yi[i.target],a=i.target==="capsule";if(Nr>0){if(Me)return;Nr=Math.max(0,Nr-s),In.explore(n.x,n.y,t/1e3,0,0,!0),et("work").hidden=!0,ui=void 0,sa.set(n.x,0,n.y),Nr===0&&Dn("stone",()=>{Ji++,Je=new Fp({pursuit:!0,seed:91,moveSpeed:7.2}),Je.player.x=n.x,Je.player.y=n.y,mi=0,Nn()});return}if(a&&Je){if(!Me&&!hn){mi+=s;const l=Je.player;for(!e.attack&&!e.block&&Math.hypot(e.moveX,e.moveY)>.1&&(e.aimX=e.moveX,e.aimY=e.moveY);mi>=1/60;)Je.step(e),l.x=Re.clamp(l.x,-11,11),l.y=Re.clamp(l.y,-7,47),In.consume(Je),Be.play(Je.events),ee.shake&&Je.events.some(c=>c.type==="kill"||c.type==="hurt")&&(Xn=.16),mi-=1/60;n.x=l.x,n.y=l.y,Ne.contact(n.x,n.y,Math.hypot(e.moveX,e.moveY))}In.sync(Je,Me?0:s)}else if(!Me&&!hn){const l=Math.hypot(e.moveX,e.moveY)>.01;Ra=Re.damp(Ra,l?4.85:0,18,s),n.x=Re.clamp(n.x+e.moveX*s*Ra,-11,11),n.y=Re.clamp(n.y+e.moveY*s*Ra,-7,47),Ne.contact(n.x,n.y,l?1:0)}ui=r;const o=Math.hypot(r.x-n.x,r.y-n.y)<2;if(Ce("objective-kind","PROLOG  ·  0"+(Ji+1)+" / 04"),Ce("objective",i.goal),Ce("objective-guide",o?Rs+" tills mätaren fylls":t0(n,r)+"  ·  Följ pilen"),Ce("phase",i.zone),Ce("weapon-label",Ji>=2?"KATANA":"OBEVÄPNAD"),mn.updateHud(o,a?"katana":"none",Je?.specialTier??0,!1,Je?1-Je.player.dashCooldown/.92:1,Je?.readiness??1,""),et("work").hidden=!o,o&&(Ce("work-title",i.use),Ce("work-info",Rs),et("work-progress").hidden=!1,gi("work-progress",Ur,.42)),e.interact||(an=!1),Ur=!Me&&o&&e.interact&&!an?Ur+s:0,et("pursuit").hidden=!a||!!Me,Ur>=.42){if(Ur=0,an=!0,Be.reward(),i.target==="blade"&&Lt.findBlade(),i.target==="stone"){ee.shake&&(Xn=.68),Be.impact("fall"),Ne.setTrail("capsule"),Nr=1.48,mn.setEnabled(!1);return}if(a)Dn("capsule",()=>Dn("flash",()=>{ee.firstSignal=!0,tr(ee),Lt.remember(hr(1,"entry")),Gr()}));else{const l=i.target==="antenna"?"radio":i.target;Dn(l,()=>{Ji++,Ne.setTrail(If[Ji].target),Nn()})}}Je||In.explore(n.x,n.y,t/1e3,e.moveX,e.moveY,Ji>=2),sa.set(n.x,0,n.y+(a?1.15:i.target==="stone"?-.96:-1.15))}function y2(s){for(const t of Pi.nodes){if(vi(t)||t.kind==="hearth"||!Lt.state.buildings[t.kind])continue;const e=t.kind==="forge"?2.65:2;Math.abs(s.x-t.x)<e&&s.y<t.y-.17&&s.y>t.y-3.85&&(e-Math.abs(s.x-t.x)<=Math.min(t.y-.17-s.y,s.y-t.y+3.85)?s.x=t.x+(s.x<t.x?-e:e):s.y=s.y>t.y-2?t.y-.17:t.y-3.85)}}let Jh=!1;function n0(s){requestAnimationFrame(n0);const t=s-Bf,e=Re.clamp(t/1e3,0,.085);if(Bf=s,document.hidden||dn==="menu")return;if(dr&&!Me&&t<100&&(qo+=(t-qo)*.045,s-Of>2500)){Of=s;const c=fn.getPixelRatio();qo>24&&c>.84?fn.setPixelRatio(Math.max(.82,c-.12)):qo<17&&c<Hh&&fn.setPixelRatio(Math.min(Hh,c+.06))}if(qp<s&&(bl.hidden=!0),dn==="intro")v2(e,s);else if(K){const c=K;if(nl-=e,Zs=Math.max(0,Zs-e),!Me&&!_n&&!hn&&!Zs){mi+=e;const h=1/60;for(;!Zs&&!hn&&!Me&&!_n&&mi>=h&&(c.status==="active"||c.status==="surge");){const d=mn.sample();if(c.status==="active"){const p=e0(c.player,h,d.interact);if(_n||Me||hn){mi=0;break}(p||an)&&(d.interact=!1),Jh=d.interact,(d.interact||rr)&&(d.attack=!1,d.special=!1)}else rr=!1,Jh=!1;const u=c.elapsed,f=c.inCamp;c.step(d),c.perimeter&&(y2(c.player),f!==c.inCamp&&(Nc=-1/0,Be.signal(c.inCamp?2:3),Di(c.inCamp?"Innanför skyddsringen":"Resursrunda · Väktare på väg"))),Ne.contact(c.player.x,c.player.y,Math.hypot(d.moveX,d.moveY)),In.consume(c),mi-=h,Be.play(c.events);for(const p of c.events){if(!c.perimeter&&!Jn&&!c.endless&&p.type==="objective"&&p.message===c.objectives[1]?.label&&As.push(hr(c.stage,"shard")),(p.type==="parry"||p.type==="kill"||p.type==="hit"&&p.zone==="head")&&nl<=0&&(Zs=p.type==="parry"?.062:p.type==="kill"&&p.weapon==="katana"?.046:.026,nl=.135,ee.shake&&(il=p.type==="hit"?.075:.22,Xn=Math.max(Xn,p.type==="kill"?.115:.052))),p.type==="warning"&&c.elapsed<33&&Di("Röd ring · lämna området eller dasha"),p.type==="charge"){const x=et("level-flash");x.textContent="LEVEL UP  ·  "+p.power,x.hidden=!1}p.type==="special"&&p.message&&Di(p.message),(p.type==="surge"||p.type==="power"&&p.powerId==="meteor"&&p.powerPhase==="impact")&&(ee.shake&&(Xn=.48),Ne.workImpact(p.x,p.y,!1,!0)),ee.shake&&["explosion","hurt","parry"].includes(p.type)&&(Xn=Math.max(Xn,p.type==="explosion"?.31:.15)),p.message&&["objective","checkpoint","phase"].includes(p.type)&&Di(p.message)}if(c.endless)for(const p of t2(u,c.elapsed)){const x=Lt.state;Lt.awardMilestone(p)&&Dl("Milstolpe · "+p+" min",Ll(x,Lt.state))}}c.perimeter||Jp(),c2(c),c.status==="cards"?(mi=0,et("level-flash").hidden=!0,h2()):(c.status==="dead"||c.status==="victory")&&Kh(c.status==="dead"?"death":"victory")}K&&(s-Nc>85&&(wl(),Nc=s),In.sync(K,Me||_n||hn||Zs?0:e),x2(K.player),sa.set(K.player.x+K.player.aimX*.55,0,K.player.y+K.player.aimY*.55))}const n=K?.player??Ja;!Me&&!_n&&!hn&&Be.music(dn==="run"||!!K&&!K.inCamp),Ne.update(s/1e3,n),ki.lerp(sa,1-Math.exp(-e*10)),Xn*=Math.pow(.0016,e),il*=Math.exp(-e*11);const i=hi.aspect<.8,r=dn==="intro"&&Ji===2?Re.smoothstep(21-n.y,0,10):0,o=(dn==="run"||K?.perimeter&&!K.inCamp?i?16.9:12.45:i?12.4:9.1)+r*3-il,l=Re.damp(hi.position.y||o,o,10,e);hi.position.set(ki.x+Math.sin(s/16)*Xn,l,ki.z+l*(.56+.12*r)+Math.cos(s/14)*Xn),hi.lookAt(ki.x,0,ki.z),hi.updateMatrixWorld(),g2(n),K&&Cd.render(n,hi,s/1e3,Lt,c=>{Be.impact("fall");const h=c.x+Math.sin(c.yaw)*3,d=c.y+Math.cos(c.yaw)*3;Ne.workImpact(h,d,!0,!0),ee.shake&&(Xn=.21)}),fn.render(Il,hi)}requestAnimationFrame(n0);
