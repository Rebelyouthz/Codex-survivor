import test from 'node:test'
import assert from 'node:assert/strict'
import { Pose } from '../src/motion.ts'
import { bodyReaction } from '../src/bodyLanguage.ts'
import { BREEDS } from '../src/bestiary.ts'

for (const fall of [false,true]) test((fall ? 'Falls' : 'Flinches')+' have distinct joint sequences, both sides, with continuous rotations',()=>{
  for (const sign of [-1,1]) {
    const seen = new Set<string>()
    for(const id of BREEDS) {
      let last = new Pose()
      let sequence = ''
      for (let frame=0;frame<=60;frame++) {
        const pose = new Pose()
        bodyReaction(pose,id,fall,frame/60,sign,1)
        if (!frame || (!fall && frame===60)) assert.deepEqual(pose.q,new Pose().q)
        if (frame % 10 === 0) sequence += Array.from(pose.q,n=>Math.round(n*50)).join(',')
        for(let i=0;i<pose.q.length;i+=4) {
          const [a,b,c,d]=pose.q.subarray(i,i+4)
          assert.ok(Math.abs(Math.hypot(a,b,c,d)-1)<1e-5,id)
          const dot = a*last.q[i]+b*last.q[i+1]+c*last.q[i+2]+d*last.q[i+3]
          assert.ok(dot>.997,id+' '+frame)
        }
        last=pose
      }
      assert.ok(!seen.has(sequence),id)
      seen.add(sequence)
    }
  }
})
