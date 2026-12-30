const Z=8409145,k=[{name:"Lewis check",dye:[2571094,3502950,10901345,16761706],rows:["0030100","0030110","3332333","0020100","1112121","1122121","0030100","0030100"]},{name:"Ember moth",dye:[1914970,3570343,16027967,16767862],rows:["1000003","0113022","0122103","0112311","1001223","0101313","1002103","0010002"]},{name:"Hot seam",dye:[3683140,6894918,14242085,16757285],rows:["0000102","0000123","0111230","0123201","0120112","0001232","1123210","3211000"]},{name:"Abbey rose",dye:[6960715,3630164,14772849,16767910],rows:["1100002","0311023","1002230","0002302","0112023","0102320","1010202","0100011"]},{name:"Canal silk",dye:[4335187,9322869,3188906,16371059],rows:["0001000","0120013","0322013","0120013","1001000","3012001","3013201","2012001"]},{name:"Blue well",dye:[8862020,13858894,16760697,4107434],rows:["1122211","0001000","1112112","0012211","1121100","1221003","2211303","2113333"]},{name:"First leaf",dye:[1325413,2652536,8243330,13957852],rows:["0011131","0100113","0031011","1113220","2031221","1210132","0110012","0000003"]},{name:"Home waters",dye:[1392717,1473413,15893058,16772032],rows:["0000033","1010322","0102310","0013100","0103101","1002301","0110321","0000033"]}];function p(t){return t!==void 0&&Number.isInteger(t)?k[t]:void 0}function v(t,a,o,s,r){const l=Math.min(o,s-1-o),i=t.rows[Math.floor((a+.5)*8/r)];return Number(i[Math.floor(l*7/Math.ceil(s/2))])}const f=(t,a)=>t.dye[a].toString(16).padStart(6,"0");function w(t,a=!1){const o=["","","",""];for(let r=0;r<8;r++){const l=r%2/2,i=13+2*l,h=(e,d)=>{const n=Math.max(0,Math.min(1,(e-l)/13));return Math.round(a?175-5*d+n*(242+10*d):171-3.875*d+n*(307+9.5*d))},c=a?311+8*r:65+10*r;for(let e=0;e<i;e++){const d=v(t,r,e,i,8),n=h(e,r+1),M=h(e+1,r+1);o[d]+=`M${h(e,r)} ${c}H${h(e+1,r)}`+(a?`L${M} ${c+8}H${n}Z`:`L${M} ${c+8}l-2 2H${n+2}l-2-2Z`)}}const s=o.map((r,l)=>`<path fill="#${f(t,l)}" d="${r}"/>`).join("");return a?`<path fill="#361a20" d="M170 308H422L467 381H125Z"/>
    <path d="M136 381H456" stroke="#${f(t,3)}" stroke-dasharray="2 6" stroke-width="7"/>
    <g stroke="#380f26" stroke-opacity=".32" stroke-width="1.4">${s}</g>
    <path fill="none" stroke="#${f(t,3)}" stroke-width="2.8" d="M177 313H415L452 373H140Z"/>
    <path stroke="#fff1c1" opacity=".21" stroke-dasharray="2 4" stroke-width="2" d="M156 355H440M145 367H448M171 324H419"/>`:`<g stroke="#2b1526" stroke-opacity=".46" stroke-width="1.6">${s}</g>`}function Q(t){switch(t){case 0:return`<path fill="none" stroke-width="3" d="M-19-9H19M-19 9H19M-9-18V18M9-18V18"/>
        <circle r="14" fill="var(--a)" stroke="var(--d)"/>
        <path fill="var(--d)" d="M0-20 4-5 18 0 4 5 0 20-4 5-18 0-4-5Z"/>
        <path fill="var(--c)" d="M0-20V0L4-5ZM-4 5 0 20V0ZM4 5 18 0H0ZM-18 0H0L-4-5Z"/>`;case 1:return`<path d="M0-4Q-7-17-20-17Q-20-3-13 0Q-16 7-11 13L-2 7H2L11 13Q16 7 13 0Q20-3 20-17Q7-17 0-4Z" fill="var(--c)"/>
        <path d="M-1 0-15-12-10-3ZM1 0 15-12 10-3Z" fill="var(--d)"/>
        <path d="M-6-14 0-9 6-14M0-9V9" stroke="var(--d)" fill="none" stroke-width="3"/>
        <circle cx="-9" cy="5" r="3" fill="var(--b)"/><circle cx="9" cy="5" r="3" fill="var(--b)"/>`;case 2:return`<path d="M-21 12-10-5H9L20 12Z" fill="var(--c)"/>
        <path d="M0-5-7 6H2L-2 15 11 2H4L8-5Z" fill="var(--d)"/>
        <path d="M-8-10Q-12-18 0-15T12-18" fill="none" stroke="var(--c)" stroke-width="4"/>`;case 3:return`<path fill="var(--b)" d="M0 10Q-17 20-18 8Q-12 3 0 10Q14 2 18 8Q19 19 0 10Z"/>
        <path fill="var(--c)" d="M0-14Q-9-22-11-9Q-25-3-11 3Q-9 14 0 9Q11 15 12 3Q23-5 11-9Q9-22 0-14Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="3" d="M0 2Q-8-6 0-7T6 2Q2 8-7 4"/>`;case 4:return`<path d="M-21-9Q-6-12 0-6Q8-13 21-9Q17 14 6 6L0 13-6 6Q-17 14-21-9Z" fill="var(--d)"/>
        <path d="M-16-5Q-14 4-4 1Q-9-5-16-5ZM16-5Q14 4 4 1Q9-5 16-5Z"/>
        <path d="M0-19 6-12 0-5-6-12Z" fill="var(--c)"/>`;case 5:return`<path fill="var(--c)" d="M-19-8 0-20 19-8ZM-13-5H-7V8H-13ZM7-5H13V8H7Z"/>
        <path fill="var(--d)" d="M0-6Q-10 5 0 7Q10 5 0-6Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="4" d="M-16 12q4-3 8 0t8 0 8 0 8 0"/>`;case 6:return`<path fill="var(--c)" d="M0 5Q-18 7-19-9Q-4-11 0 5Q1-11 19-14Q20 4 0 5Z"/>
        <path d="M0 4V14M-9 14H9" stroke="var(--c)" stroke-width="4"/>
        <path fill="var(--d)" d="M-5-21-2-16 4-15-2-12-5-6-7-12-13-15-7-16Z"/>`;case 7:return`<circle r="14" fill="none" stroke="var(--d)" stroke-width="7"/>
        <circle r="14" fill="none" stroke="var(--c)" stroke-dasharray="11 11" stroke-dashoffset="5.5" stroke-width="7"/>
        <path d="M-19 2q6-5 12 0T5 2t14 0" fill="none" stroke="var(--b)" stroke-width="3"/>`;default:return`<path fill="var(--c)" d="M-16 12V-3L0-16 16-3V12Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="4" d="M-20 0 0-18 20 0"/>
        <path d="M-7 12V-3H7V12Z"/>`}}function H(t){return`<svg class="lh-cloth" style="${(p(t)?.dye??[4268840,7815473,12148791,16766864]).map((s,r)=>`--${"abcd"[r]}:#${s.toString(16).padStart(6,"0")}`).join(";")}" viewBox="-28 -27 56 56" aria-hidden="true">
    <path fill="var(--b)" d="M-26-26H26V20L0 28-26 20Z"/>
    <path fill="var(--a)" d="M-22-22H22V16L0 23-22 16Z"/>
    <path fill="none" stroke="var(--d)" stroke-width="1.3" stroke-dasharray="2 3" d="M-24-24H24V18L0 25-24 18Z"/>
    <g stroke="var(--a)" stroke-width="1.2" stroke-linejoin="round" fill="var(--a)">${Q(t)}</g>
  </svg>`}export{p as a,Z as b,k as c,f as d,v as e,H as s,w};
