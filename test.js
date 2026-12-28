import {create,step,height,obstacleX} from './sim.js'
import assert from 'node:assert/strict'
for(let duo of [false,true]){
 let failed=[],total=0
 for(let i=0;i<50;i++){
 const s=create(i,duo)
 for(let f=0;f<3000&&!s.end;f++){
 const c=s.p.map(p=>({dir:1,jump:p.ground&&s.obs.some(o=>(height(o,s.t)||o.kind==='g')&&obstacleX(o,s.t)-p.x>1&&obstacleX(o,s.t)-p.x<1.42)}))
 step(s,duo?c:[c[1]])
 }
 if(s.stars)assert.equal(s.stars,3)
 if(!s.stars)failed.push([i+1,s.end,s.x.toFixed(1),s.stress.toFixed(2)])
 total+=s.stars||0
 }
 console.log({duo,failed,total})
 if(failed.length)process.exitCode=1
}
let s=create(0,true)
for(let f=0;f<200;f++)step(s,[{dir:-1},{dir:1}])
assert(s.end&&!s.stars)
for(const k of [1,11,21,31,41]){
 const game=create(k,false)
 for(let i=0;i<2000&&!game.end;i++)step(game,[{dir:1,jump:false}])
 assert(!game.stars,'cannot skip a blocked route')
}
