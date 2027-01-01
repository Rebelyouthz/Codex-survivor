// Small paintings for the working rooms. No external textures or canvas.
// @ is expanded once on mounting, so even two open illustrations may
// borrow the same ink names without their gradients or dies colliding.
export const each = (count: number, draw: (n: number) => string) =>
  Array.from({ length: count }, (_, n) => draw(n)).join('')
const ink = (code: string) => code[0] === '@' ? 'url(#' + code + ')' : '#' + code
export const paint = (c: string, d: string, stroke = '', width = 2) =>
  `<path fill="${ink(c)}" d="${d}"${stroke ? ' stroke="' + ink(stroke) + '" stroke-width="' + width + '"' : ''}/>`
export const outline = (c: string, d: string, w = 1.45) => paint(c, d, '130f14', w)
export const line = (c: string, w: number, d: string) =>
  `<path fill="none" stroke="${ink(c)}" stroke-width="${w}" d="${d}"/>`
export const oval = (c: string, x: number, y: number, w: number, h = w) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${ink(c)}"/>`
export const group = (style: string, content: string) => `<g class="${style}">${content}</g>`
export const put = (x: number, y: number, contents: string, scale = 1, angle = 0) =>
  `<g transform="translate(${x} ${y})${angle ? ' rotate(' + angle + ')' : ''}${scale !== 1 ? ' scale(' + scale + ')' : ''}">${contents}</g>`
export const copy = (key: string, x: number, y: number, scale = 1, angle = 0) =>
  `<use href="#@${key}" transform="translate(${x} ${y})${angle ? ' rotate(' + angle + ')' : ''}${scale !== 1 ? ' scale(' + scale + ')' : ''}"/>`
export const wash = (name: string, colours: string, across = false) => {
  const tones = colours.split(' ')
  return `<linearGradient id="@${name}" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}">${tones.map((c, i) =>
    `<stop offset="${(i / (tones.length - 1)).toFixed(2)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
}
export const light = (name: string, centre: string, rim: string, power: number) =>
  `<radialGradient id="@${name}"><stop stop-color="#${centre}" stop-opacity="${power}"/><stop offset="1" stop-color="#${rim}" stop-opacity="0"/></radialGradient>`
export const symbol = (name: string, contents: string) => '<g id="@' + name + '">' + contents + '</g>'

function palette() {
  return '<radialGradient id="@hour" cx=".49" cy=".54" r=".65"><stop stop-color="#132427" stop-opacity="0"/><stop offset="0.57" stop-color="#09252e" stop-opacity=".14"/><stop offset=".81" stop-color="#091a25" stop-opacity=".38"/><stop offset="1" stop-color="#071620" stop-opacity=".77"/></radialGradient>' +
    '<linearGradient id="@oath" y2="1" x2="0"><stop stop-color="#060f18" stop-opacity=".81"/><stop offset="1" stop-color="#10202b" stop-opacity="0"/></linearGradient>' +
    wash('post', '19171c 4d3224 794d31 432c24 30252a 18191c', true) +
    wash('oak', 'b9874c c89354 66442b 3f2a22 190f10') +
    wash('plank', '5e4430 915932 533421 382826 19161b') +
    wash('copper', '341b18 ad6f3a dcbc76 96643e 513429 6a4330 492521', true) +
    wash('brass', 'fff7c0 e7c58c b77f41 70502e 65442d 8a5e38 26191b') +
    wash('iron', 'b4b8aa 708181 4b5c5b 37484b 23363d 141b20 424748') +
    wash('glaze', '8be1d2 479799 20516a') +
    wash('cloth', '895037 602e29 492428 321c1b') +
    wash('leaf', 'c6ab68 788341 335237 112c2e') +
    wash('paper', 'eccfa2 d5ad7f b38459 885238') +
    wash('flame', 'd53416 f68422 ffd761 fffff0') +
    light('amber', 'ffae42', 'ea531d', .49) + light('light', 'fffad3','ffac41',.77) +
    light('cool','92e1d6','325775',.41) + light('shadow','0a0a11','180f20',.93) +
    symbol('grain',
      line('ffe2a639',.67,'M6 4Q2 7 11 8H34M33 8Q28 10 41 11M5 19Q20 21 41 19M30 14Q13 16 24 11M15 5H38M14 22H33M1 12H12')+
      line('28141291',.87,'M8 3Q9 7 31 6M16 12Q18 19 39 15M6 1Q12 4 25 4M34 10H38M12 12Q20 8 21 10Q18 14 16 12M4 13Q14 15 11 14M19 19Q26 20 36 18') +
      line('19101383',.94,'M0 2H5M25 14H29M7 17H16M33 4H39M1 9L5 8M9 10L10 10M29 22L37 22M4 19H6M13 21H14M31 2H33')) +
    symbol('fleck',
      line('261d1fb3',.69,'M0 2l4-2M3 4H7M9 5l8-5M8 0h3m8 3h2M4 7l4-2M10 7h3M17 7l3-1M2 5h1M13 2l4-1M4 1h2') +
      line('fff7bf9c',.76,'M0 3h2M3 5H7M10 5l6-3M4 8l2-1M16 8h3M20 6h1M7 1h3')) +
    symbol('nib',line('613a27',.97,'M0 1.5Q3 1 4-2L3.5 0Q5 1 7-1L8 0 10-.4 11-2 11 .4 14-.7M16-1l1 1L21-2Q18 2 24-.3M26-.8Q28 1 30-2L29-1 32-.7M7 2l1-1')) +
    symbol('nail',oval('160f10',0,1,3.4) + oval('@brass',0,0,3) + oval('fff4a8',-.9,-1,1)) +
    symbol('spark',paint('fff9c9','M0-6 1-1 5 0 1 1 0 7-1 1-5 0-1-1Z')) +
    symbol('fir',`<path fill="currentColor" d="M0-107-10-73l5-3-13 22 9-5-14 21 9-4-16 21 10-4-7 12 13-4-7 10 19-6V0H3v-14L22-6l-7-11 7 3-13-22 8 4-13-24 10 7L5-73l6 4Z"/>`) +
    symbol('chain',line('160f1d',4,'M0-90V0') + line('edb362',1.7,each(14,n=>'M-1 '+(-7*n)+'v-3h3v3'))) +
    symbol('lantern',oval('@amber',0,-2,65,58) + oval('@light',0,2,29,33) +
      outline('@copper','M-12-9 0-19 12-9 8-7V9L12 12 10 16H-10L-12 12-8 9V-7Z') +
      paint('ffce57','M-7-7H7V10H-7Z') + paint('fffac9','M-4-5H3V8H-4Z') +
      line('ffe8a0',1.4,'M-10-10H9M-7 11H7') +
      line('50302a',1.6,'M-5-14Q-9-24 0-24Q8-24 5-15M-7-7 7 9M-7 9 7-7')) +
    symbol('berry',oval('642437',0,0,4) + oval('e45232',-.6,-.6,3) + oval('ffc054',-1,-1.7,1))
}

export function painting(token: string, defs: string, body: string) {
  return (`<svg xmlns="http://www.w3.org/2000/svg" width="540" height="196" viewBox="0 0 540 196" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${palette()}${defs}</defs>${body}<path d="M0 0H540V196H0Z" fill="url(#@hour)"/></svg>`).replaceAll('@', token + '-')
}

// The short counter at the front of each room is carefully lit on top
// and dark near the label rail. Its length stays constant under every lens.
export function bench(y: number) {
  return paint('@plank',`M-8 ${y}H548V205H-8Z`) +
    each(11,i => copy('grain',i*50-10,y+5+(i*29)%16,1.23)) +
    each(13,i => copy('grain',i*47-3,y+22+(i*17)%19,1.18)) +
    line('d89046',1.45,`M0 ${y}H540`) +
    line('3a1720',2.5,each(4,i=>'M0 '+(y+10+15*i)+'H540')) +
    line('f9b46b6e',.9,each(4,i=>'M0 '+(y+12+15*i)+'H540')) +
    line('3618238c',1.8,each(22,i=>'M'+(i*53%530)+' '+(y+4+(i*19)%54)+'q17 -2 31 0'))
}

export function post(x: number, foot = 167) {
  return put(x, foot, outline('@post','M-11-184H11V0H-11Z') +
    copy('grain',9,-165,.85,89)+copy('grain',10,-133,.88,90)+copy('grain',10,-84,.88,90)+copy('grain',9,-54,.91,90)+
    line('d29b5d',.87,'M-7-163V-19M3-131Q-1-108 0-69M7-50V-20') +
    paint('422029','M-12-107H12V-89H-12Z') + line('ae6743',2,'M-11-104H11M-11-93H11') +
    copy('nail',0,-98,.67) + outline('@brass','M-13-20H13L16 0H-16Z') + line('462227',3,'M-12-15H12'))
}

export function herb(x: number, y: number, scale = 1, angle = 0) {
  return put(x,y,line('654726',2,'M0 5Q-4-33-36-54M-1-7Q13-27 21-55') +
    each(5, i => put(-6*i,-8-i*10,
      paint('@leaf','M0 0Q-16 1-25-10Q-6-12 0 0ZM2-3Q-1-24 7-30Q13-17 2-3Z'),1-i*.11,-8-i*4)) +
    each(3, i => put(5+i*6,-16-10*i,paint('@leaf','M0 0Q-8-16 3-31L4-12Q15-23 27-21Q22-6 0 0Z'),1-i*.08,14)) +
    copy('berry',-5,-14)+copy('berry',7,-28,.76)+copy('berry',11,-22,.94), scale,angle)
}
export const ember = (x: number,y: number,s = 1) => put(x,y,
  oval('@amber',0,-20,68,71) +
  group('inside-fire',paint('@flame','M-25 3Q-34-10-19-35Q-20-18-15-21Q-4-38-9-55Q9-44 11-27Q16-33 17-44Q35-7 22 5Z') +
    paint('ffea5d','M-16-2Q-22-12-12-22Q-13-9-8-14L1-40Q12-34 9-13L16-22Q24-12 14-1Z') +
    paint('ffffd6','M-11 0-3-19 3-8 9-26 13 0Z')) +
  group('inside-ash',line('ffce56',2.6,'M-11-44l2-4M14-57l1-5M-26-26l1-4M19-32l2-4')) +
  oval('@light',0,0,33,23),s)
