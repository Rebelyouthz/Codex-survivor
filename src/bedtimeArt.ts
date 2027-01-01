import type { Room } from './homestead.ts'
import type { Pet } from './progression.ts'
import type { PetSpecies } from './pets.ts'

// Small studies in the same ochre light as Liv's cutaway. All five rest
// on the same baseline. Nothing on the rig or the 3D scene is kept awake.
const path = (d:string,fill:string,stroke?:string,width=2.4) =>
  `<path d="${d}" fill="${fill?'#'+fill:'none'}"${stroke?` stroke="#${stroke}" stroke-width="${width}"`:''}/>`
const edge=(d:string,c:string)=>path(d,c,'391c27')
const light=(d:string,c='fff4ae',w=2.4)=>path(d,'',c,w)
const ink=(d:string,w=2.5)=>light(d,'311525',w)
const spark=(x:number,y:number,c='ffe391',r=1.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#${c}"/>`
const portraits:Record<PetSpecies,()=>string> = {
  // Drowsing under its brush with one ear still catching the wind.
  mossling: () =>
    edge('M-34-12Q-28-39 1-30L22-16 20-6Q-25 5-34-12','d39b66')+
    path('M-29-20Q-21-35 3-29L3-21-11-18-14-23-18-17Z','fbddab')+
    edge('M-4-10-10-14-5-17Q-8-27-7-40L9-30 20-29 34-41 31-20 37-14 21-4H3Z','ffeed2')+
    path('M-5-35 3-28-3-24ZM30-36 24-26 29-24Z','dc8d76')+
    path('M-4-20Q7-21 11-12L15-8 21-19 31-20 30-10 15-3 0-8Z','e6ae7c')+
    ink('M1-18Q5-13 9-17M21-17Q24-13 28-17')+
    path('M10-11Q15-14 21-11L15-7Z','372022')+
    edge('M-30-24Q-45-14-32-3Q-23 4 3-2L18-7Q5-21-9-13T-30-24','fff2ce')+
    path('M-34-14Q-31-9-24-9L-22-12Q-13-6-4-13L-8-7-2-4Q-33 3-34-14','d7995c')+
    light('M-31-23Q-23-34-11-30M-7-39 7-29M23-29 33-39','fffae1'),
  sparkwing: () =>
    ink('M-8-17Q-12-37-22-39M-4-15Q0-39 9-39')+
    light('M-8-17Q-12-37-22-39M-4-15Q0-39 9-39','ffeeae',1.1)+
    spark(-22,-39,'ffda7c',2.4)+spark(9,-39,'ffda7c',2.4)+
    edge('M-13-7Q-29-7-37-16L-30-15-39-29Q-24-33-10-19Z','2e4466')+
    edge('M0-5Q15-31 34-24L27-18 39-17Q32-4 0-5','317699')+
    edge('M-3-12Q3-39 39-37L33-23Q30-16 3-10Z','4884a6')+
    path('M-2-12 21-34 34-36 23-25 28-26 15-15 17-22Z','92e7dd')+
    light('M-30-27-25-22-21-25-11-15M1-18Q9-35 38-37M20-32 14-24 20-25 12-17','ffdf77',2.5)+
    edge('M-18-7Q-20-26-6-26T10-7Q-1 2-18-7Z','d9a569')+
    path('M-17-12Q-9-7 9-14V-5Q-4 2-17-5Z','493449')+
    ink('M-17-10-25-4-27-1M7-10 14-5 16-2M-10-8-12-2M3-9 5-2')+
    light('M-15-16Q-13-12-9-15M-3-15Q1-12 4-16','b6ffff',3.3)+spark(-6,-19),
  grim: () =>
    edge('M-37-8Q-29-27-10-28L16-22 23-6-24-2Z','492731')+
    light('M-35-10Q-28-26-14-26M-21-33Q-9-43 2-31M16-31Q29-42 34-32M-31-15-23-13-27-10-17-9','ff9942',2.8)+
    edge('M-12-24-21-33Q-9-43 2-30L17-31Q31-43 36-32L29-21 23-31 20-5-6-8Z','743b31')+
    edge('M-10-20Q-6-35 8-34Q24-36 27-19L28-11Q18 2-5-9Z','392330')+
    path('M3-30 6-16 18-14 9-20 9-32Z','aa5638')+
    light('M-6-20Q-3-16 2-19M15-20Q19-16 23-20','ffdb92',3.3)+
    edge('M-1-12Q5-21 14-14L22-8 20-3-2-5Z','8f4937')+
    edge('M7-12Q11-16 18-12L14-8Z','29192a')+
    path('M3-10 8-8 5-6Z','fff5cb')+
    edge('M-23-8Q-12-13-6-8L2-7Q9-4 5 0H-19Z M18-5Q20-13 28-10Q39-7 33-2H16Z','683632')+
    light('M-8-5-6-2M-3-6 0-2M25-7 26-4M30-6 31-4M-11-35-5-34','ffba67',2),
  corbie: () =>
    edge('M-5-20-25-13-40-7-28-6-35-2-8-3 16-11Z','38254a')+
    edge('M25-18Q21 3-4-1Q-28-3-22-20Q-17-33 8-29Z','253452')+
    path('M-9-26Q-1-26-2-18L-21-5-17-14-27-9-20-23Z','4a5983')+
    light('M-23-14-14-21M-16-13-7-21M-20-22Q-14-30-1-29','aaa2db',1.9)+
    edge('M-1-21Q0-38 17-37Q28-36 27-24Q25-13 11-12L-7-9-3-16Z','3c315b')+
    path('M3-30Q14-41 22-32L14-33 17-29 8-31Z','a68dbd')+
    edge('M15-19Q27-24 35-10Q22-13 13-16Z','252030')+
    light('M-1-24Q5-40 20-36M19-19 27-18M4-23Q9-19 13-24','ffd7a3')+
    light('M3-6V-2L-2-1M11-7 12-1 17-1','e49c6a',2.5),
  knucker: () =>
    edge('M-29-5Q-42-21-20-25Q-6-27 4-16Q-9-9-18-13L-18-7Z','208a92')+
    path('M-26-23-21-32-17-25-9-30-8-22-2-26 1-17Z','ffd784')+
    edge('M-22-13Q-2-6 3-24Q7-38 25-32L29-22 38-17 37-12Q33-6 18-12L10-9Q-3 2-27-5Z','32b6af')+
    path('M5-7Q13-13 14-22Q21-14 36-14Q34-8 19-13L15-8Z','ffe69b')+
    path('M9-28 1-40 15-33 16-30ZM19-31 22-42 26-29Z','ffda83','7e483a',2)+
    ink('M16-23Q20-19 24-24')+spark(32,-17,'27343c')+
    edge('M-19-20Q-37-13-19-8Q-9-5 9-11Q25-18 31-5Q25-8 18-4Q-14 7-28-4Q-42-17-19-20','259899')+
    light('M-24-17Q-36-14-24-8M-10-7Q1-7 12-11M8-25Q13-34 22-29','adfff0')+
    spark(-15,-4,'adffff')+spark(-2,-18,'d9ffff',2)+spark(-9,-21,'d9ffff'),
}

export function sleepingPortrait(species: PetSpecies) {
  return `<svg viewBox="-45 -45 90 55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${portraits[species]()}</svg>`
}

const beds:Record<Room,[number,number,number]>={
  oven:[204,324,1.08], loft:[309,108,1], garden:[519,306,1], beacon:[101,129,.92]
}
export function visitors(guests:Partial<Record<Room,Pet>>) {
  let picture=''
  for (const room of Object.keys(beds) as Room[]) {
    const pet=guests[room]
    if (!pet) continue
    const [x,y,size]=beds[room]
    const scale=size*(pet.stage==='adult'?1:.86)
    picture+=`<g data-guest="${room}" transform="translate(${x} ${y}) scale(${room==='loft'||room==='garden'?-scale:scale} ${scale})">
      <ellipse cx="0" cy="0" rx="43" ry="6" fill="#351421aa"/>
      <g class="lh-sleep-${room}">${portraits[pet.species]()}</g></g>`
  }
  return picture
}

export const sleepingPet = (species: PetSpecies) => portraits[species]()
