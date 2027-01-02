import test from 'node:test'
import assert from 'node:assert/strict'
import { bearings,dens,gather,ledHome,march,trailLimit } from '../src/foxTrail.ts'
import { trailOpen } from '../src/nestFlood.ts'
import { Progression } from '../src/progression.ts'

const win={ trips:2, time:350, kills:40, signals:3, level:4 }
const routes=['DRcDfDDD','aDDRddDhDD','bbDLdDDgDULdDD']
const trails=['RRUURRDD','RRUULLLLDDDRDRRR','DDDLLULUURRDRRDDLLLD']
function nest(water:unknown) {
  return new Progression({memories:['a4-won'],campaign:{voyage:'aerie',
    log:{pages:[],aerie:[win,win,win],care:3,firewatch:3,mounted:true,letters:{18:'read',19:'read',20:'read'},water}}})
}
test('Fox Trail checks every restored rescue and expedition in order, even while Kindle is resting',()=>{
  const locked=nest({routes:routes.slice(0,2),trails})
  assert.equal(locked.state.campaign.log?.water?.trails,undefined)
  assert.equal(locked.leadCubs(0,trails[0]),false)
  const p=nest({routes})
  assert.ok(trailOpen(p.state.campaign,0))
  assert.equal(p.leadCubs(1,trails[1]),false)
  assert.equal(p.leadCubs(0,'R'.repeat(trailLimit+1)),false)
  assert.equal(p.leadCubs(0,trails[0]+'L'),false)
  assert.ok(p.leadCubs(0,'UD'+trails[0]))
  assert.ok(p.leadCubs(0,trails[0]))
  assert.equal(p.leadCubs(0,'UD'+trails[0]),false)
  assert.ok(p.brookPatrol(true))
  assert.ok(p.leadCubs(1,trails[1]))
  assert.ok(p.leadCubs(2,trails[2]))
  const prior=JSON.stringify(p.state)
  assert.equal(p.leadCubs(2,trails[2]),false)
  assert.equal(JSON.stringify(p.state),prior)
  assert.deepEqual(new Progression(p.state).state.campaign.log?.water,{routes,trails,patrol:true})
  const partial=nest({routes,trails:[trails[0],null,trails[2]]})
  assert.deepEqual(partial.state.campaign.log?.water?.trails,[trails[0]])
  assert.equal(trailOpen(partial.state.campaign,2),false)
})
test('Cubs form a moving queue. The rear footprint can be used again without a second pickup',()=>{
  let s=gather(0)
  assert.equal(march(0,s,'L'),undefined)
  s=march(0,s,'R')!
  assert.equal(s.line.length,2)
  s=march(0,s,'L')!
  s=march(0,s,'R')!
  assert.equal(s.line.length,2)
  for(const cmd of 'RUUR') s=march(0,s,cmd)!
  assert.equal(s.line.length,3)
  assert.equal(march(0,s,'L'),undefined)
  assert.equal(march(0,s,'D'),undefined)
  assert.equal(march(0,{line:[19],found:0},'R'),undefined)
  assert.equal(march(0,{line:[14],found:0},'D'),undefined)
  assert.equal(ledHome(0,'UUUU'),false)
})
test('Printed par is achievable and optimal for the entire moving line on each board',()=>{
  for (const [site,den] of dens.entries()) {
    assert.ok(ledHome(site,trails[site]))
    const seen=new Set<string>()
    const queue=[{state:gather(site),length:0}]
    let best=Infinity
    for (const {state,length} of queue) {
      if (den.map[state.line[0]]==='L') { best=length;break }
      const key=state.found+'/'+state.line.join(',')
      if (seen.has(key)) continue
      seen.add(key)
      for (const cmd of bearings) {
        const next=march(site,state,cmd)
        if (next) queue.push({state:next,length:length+1})
      }
    }
    assert.equal(best,den.par)
    assert.equal(best,trails[site].length)
  }
})
