import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ground,height,obstacleX} from './sim.js'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,120)
const navy=0x222047,ivory=0xfff6df,red=0xff345f,yellow=0xffb817,pink=0xff96c1,green=0x1cbc94
const palettes=[[0xff593c,0x09bfdf],[0x8251ef,0xff77ae],[0x18b66f,0xffbf14],[0x3248a3,0xe44b45],[0x18182e,0xffd438]]
const styles=[
 [0x7dd9ff,0xffeda1,0xff829e,0x5fc5bc,0xffc871],
 [0xffb48d,0xffebb8,0x9c82dc,0xf490aa,0x8fbdef],
 [0x54cced,0xb3fdec,0x328acb,0x37c6b2,0xff9d48],
 [0xada8fd,0xffd5eb,0x777adb,0xb6ddff,0xb98bfd],
 [0xff8c65,0xffda88,0xdf4871,0x8565c7,0xffaf48]]
const light=new T.DirectionalLight(0xfff1c9,1.83);light.position.set(-5,9,6)
scene.add(light,new T.HemisphereLight(0xfffaff,0xe3c0ff,1.86))
let world,cast,tray,parcel,platforms,shadows,decor=[],water,baby
const mats=new Map(),assets=new Map()
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a)
function mesh(p,key,build,c,x,y,z){
 if(!assets.has(key))assets.set(key,build())
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
 return add(p,new T.Mesh(assets.get(key),mats.get(c)),x,y,z)
}
function box(p,x,y,z,w,h,d,c,r=.06){return mesh(p,[w,h,d,r].join(','),()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(p,x,y,z,w,h,d,c){let a=mesh(p,'ball',()=>new T.SphereGeometry(1,18,12),c,x,y,z);a.scale.set(w,h,d);return a}
function disc(p,x,y,z,r,h,c){let a=mesh(p,'disc',()=>new T.CylinderGeometry(1,1,1,36),c,x,y,z);a.scale.set(r,h,r);return a}
function courier(i,outfit){
 let root=group(world),body=group(root),color=palettes[outfit][i],legs=[],arms=[]
 for(let side of [-1,1]){
 let leg=group(body,side*.19,.54,0);legs.push(leg)
 box(leg,0,-.21,0,.24,.43,.29,navy,.1)
 box(leg,.04,-.43,.05,.33,.21,.46,ivory,.085)
 box(leg,.04,-.37,.05,.34,.13,.44,color)
 let arm=group(body,side*.36,1,.17);arms.push(arm)
 box(arm,0,.28,0,.205,.57,.23,color,.1)
 ball(arm,0,.57,0,.158,.17,.15,ivory)
 }
 box(body,0,.81,0,.8,.83,.61,color,.23)
 box(body,0,.78,.31,.37,.26,.05,ivory)
 box(body,0,.8,.34,.21,.045,.025,navy)
 box(body,0,1.47,0,1.04,.88,.86,color,.32)
 box(body,0,1.43,.309,.91,.64,.4,0xffdb9f,.2)
 const eyes=[]
 for(let side of [-1,1]){
 eyes.push(ball(body,side*.195,1.48,.514,.055,.093,.031,navy))
 ball(body,side*.305,1.34,.48,.08,.043,.036,0xff8772)
 }
 const mouth=ball(body,0,1.345,.513,.065,.042,.018,navy)
 box(body,.058,1.777,.39,.95,.095,.5,color,.05)
 ball(body,0,1.846,0,.49,.188,.42,color)
 ball(body,0,2.024,0,.082,.047,.079,ivory)
 if(outfit===1)for(let j of [-1,1])ball(body,j*.34,2,0,.155,.18,.14,color)
 if(outfit===2)for(let j of [-1,0,1])ball(body,j*.13,2.04,.04,.16,.22,.1,ivory)
 if(outfit===3)for(let j of [-1,1])box(body,j*.45,1.95,0,.1,.39,.18,yellow).rotation.z=-j*.5
 if(outfit===4)for(let j of [-1,0,1])box(body,j*.24,2.09,0,.205,.27,.21,yellow).rotation.z=-j*.25
 return {root,body,legs,arms,eyes,mouth}
}
function load(job){
 const p=group(tray);water=baby=null
 if(job===0){
 for(let k=0;k<3;k++){
 let r=.83-k*.172,y=k*.43
 disc(p,0,y+.22,0,r,.44,ivory)
 disc(p,0,y+.13,0,r+.01,.095,pink)
 disc(p,0,y+.41,0,r+.025,.11,0xff5279)
 for(let j=0;j<10;j++){
 let a=j*Math.PI/5
 ball(p,Math.cos(a)*r,y+.365,Math.sin(a)*r,.098,.104,.098,0xff5279)
 }
 }
 ball(p,0,1.61,0,.262,.29,.25,red)
 ball(p,.11,1.893,0,.166,.053,.084,green).rotation.z=.4
 }else if(job===1){
 box(p,0,.32,0,1.72,.6,.94,0x9458ec,.26)
 box(p,0,.62,0,1.8,.18,1,ivory,.09)
 baby=group(p,-.4,.82,0)
 ball(baby,0,0,0,.43,.43,.43,0xffcf8e)
 for(let j of [-1,1])box(baby,j*.16,0,.4,.124,.035,.03,navy)
 ball(baby,0,-.13,.42,.09,.082,.045,pink)
 ball(baby,0,.42,0,.1,.12,.1,yellow)
 ball(p,.37,.69,0,.48,.31,.41,0xff94b2)
 }else if(job===2){
 box(p,0,.6,0,1.64,1.16,.81,0x9ef3ff)
 water=group(p,0,.51,.35)
 box(water,0,0,0,1.59,.86,.17,0x17addf)
 for(let j of [-1,1]){
 ball(water,j*.36,j*.115,.15,.227,.144,.1,0xff8116)
 ball(water,j*.36-.23,j*.115,.15,.067,.135,.06,yellow)
 ball(water,j*.36+.113,j*.115+.033,.23,.032,.04,.02,navy)
 }
 for(let y of [.08,1.2])box(p,0,y,0,1.85,.15,1.04,navy)
 }else if(job===3){
 for(let j of [0,1,2]){
 let a=mesh(p,'ice',()=>new T.OctahedronGeometry(1),[0x36c5ee,0x92f4ff,0x4a94ff][j],(j-1)*.42,.63,0)
 a.scale.set(.47,j===1?1.07:.76,.54);a.rotation.z=(1-j)*.39
 }
 disc(p,0,.16,0,.8,.28,0xacfcff)
 }else{
 disc(p,0,.15,0,1.04,.3,0xca632c);disc(p,0,.31,0,1.04,.15,0xffae39);disc(p,0,.405,0,.91,.08,0xffdc43)
 for(let i=0;i<8;i++)disc(p,.69*Math.sin(i*2.4),.46,.69*Math.cos(i*2.4),.142,.06,red)
 for(let i=0;i<6;i++)box(p,i*.29-.69,.27,.88,.12,.14+.08*(i%3),.1,yellow)
 }
 return p
}
function city(s,colors){
 let seed=492+s.job
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)

 // Merge the static scenery into one vertex-coloured mesh.
 const bg=group(world)
 for(let x=-19;x<s.len+23;x+=3){
 let h=2+Math.floor(rand()*5),z=-8-rand()*4
 box(bg,x,h/2-2,z,2.86,h,3,colors[2+Math.floor(rand()*3)],0)
 box(bg,x,h-2,z,3.02,.25,3.15,ivory,0)
 for(let j=0;j<3;j++)for(let k=0;k<h-2;k++)box(bg,x+(j-1)*.77,k+.43,z+1.52,.42,.54,.06,k%3?ivory:0x716199,0)
 if(rand()>.4)box(bg,x+.55,h-1.6,z,.85,.75,1.3,colors[2],0)
 }
 for(let x=-14;x<s.len+18;x+=4.5){
 let z=-3.5-rand()*1.1
 box(bg,x,.53,z,.26,2,.3,0x995841,0)
 ball(bg,x,1.8,z,.88,1.21,.8,s.job===3?0x9de6ff:0x23b69a)
 ball(bg,x-.53,1.62,z,.65,.85,.65,s.job===3?ivory:0x76d065)
 }
 for(let x=-20;x<s.len+28;x+=7){
 let y=5+rand()*3
 for(let j=-1;j<=1;j++)ball(bg,x+j*.84,y,-14,1.02,j?.54:.94,.74,ivory)
 }
 const positions=[],normals=[],tints=[]
 bg.updateMatrixWorld()
 for(let child of bg.children){
 const a=child.geometry,mat=new T.Matrix3().getNormalMatrix(child.matrixWorld),v=new T.Vector3()
 for(let i=0;i<(a.index?.count??a.attributes.position.count);i++){
 const k=a.index?a.index.getX(i):i
 v.fromBufferAttribute(a.attributes.position,k).applyMatrix4(child.matrixWorld);positions.push(v.x,v.y,v.z)
 v.fromBufferAttribute(a.attributes.normal,k).applyNormalMatrix(mat);normals.push(v.x,v.y,v.z)
 const c=child.material.color;tints.push(c.r,c.g,c.b)
 }
 }
 world.remove(bg)
 let merged=new T.BufferGeometry()
 for(let [key,values] of [['position',positions],['normal',normals],['color',tints]])merged.setAttribute(key,new T.Float32BufferAttribute(values,3))
 const city=add(world,new T.Mesh(merged,new T.MeshLambertMaterial({vertexColors:true})));city.name='city'
}
export function build(s,outfit){
 if(world){
 const old=world.getObjectByName('city');old.geometry.dispose();old.material.dispose();scene.remove(world)
 }
 world=group(scene)
 const colors=styles[s.job]
 document.body.style.background='linear-gradient(#'+colors[0].toString(16).padStart(6,'0')+', #'+colors[1].toString(16)+' 78%)'
 scene.fog=new T.Fog(colors[0],24,41)
 city(s,colors)
 box(world,s.len/2,-1.52,0,s.len+36,3,5,0xf5be83,0)
 box(world,s.len/2,-.19,0,s.len+36,.37,5.1,0xffe1a2,0)
 box(world,s.len/2,-.48,2.52,s.len+36,.2,.12,0xe77e54,0)
 for(let j=-6;j<s.len+12;j+=2.3)box(world,j,.004,1.69,1.16,.02,.17,ivory,0)
 platforms=[];decor=[]
 for(let o of s.obs){
 if(o.kind==='r'){
 for(let j=-12;j<=12;j++){
 let h=ground(s,o.x+j/4)
 box(world,o.x+j/4,h/2-.015,0,.253,h+.03,2.55,0xee9054,0)
 }
 }else if(o.kind==='h'){
 const honey=group(world,o.x,0,0)
 ball(honey,0,.015,0,1.07,.054,1.25,0xf0780c)
 ball(honey,0,.046,0,.92,.048,1.12,0xffb315)
 for(let j of [-1,1]){
 ball(honey,j*.76,.036,j*.84,.32,.05,.36,0xff9f00)
 ball(honey,j*.48,.09,j*.41,.17,.016,.081,ivory)
 }
 for(let i=0;i<3;i++)ball(honey,i*.29-.28,.09,.79,.073,.071,.071,0xffe238)
 }else if(o.kind==='d'){
 const axle=group(world,o.x,.36,0)
 disc(axle,0,0,0,.36,1.96,0x7935d8).rotation.x=Math.PI/2
 for(let j of [-1,1])disc(axle,0,0,.79*j,.367,.12,yellow).rotation.x=Math.PI/2
 disc(axle,0,0,1,.33,.05,navy).rotation.x=Math.PI/2
 for(let j=0;j<3;j++){
 const spoke=group(axle)
 spoke.rotation.z=j*2*Math.PI/3
 box(spoke,0,.15,1.045,.107,.22,.04,yellow)
 }
 platforms.push([o,axle])
 }else if(o.kind==='g'){
 box(world,o.x,.015,0,.86,.07,2.23,navy)
 const posts=group(world,o.x,0,0)
 for(let j=-1;j<=1;j++){
 disc(posts,0,.5,j*.7,.278,1,0x134cca)
 disc(posts,0,.67,j*.7,.285,.24,ivory)
 disc(posts,0,.98,j*.7,.285,.08,yellow)
 }
 platforms.push([o,posts])
 }else if(o.kind==='w'){
 let fan=group(world,o.x,1.13,-1.86)
 box(world,o.x,.54,-1.86,.16,1.13,.24,navy)
 for(let i=0;i<4;i++){
 let arm=group(fan);arm.rotation.z=i*Math.PI/2
 box(arm,0,.46,0,.28,.85,.13,0x437ae8,.11)
 }
 ball(fan,0,0,.12,.21,.21,.15,yellow);decor.push(fan)
 }else{
 let a=group(world,o.x,0,0)
 box(a,0,.49,0,.71,1,2.04,red)
 for(let z of [-.69,0,.69])box(a,0,.51,z,.74,1,.28,ivory)
 box(a,0,.5,1.02,.37,.22,.04,ivory,.03)
 platforms.push([o,a])
 }
 }
 for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(world,s.len+(j-.5)*.34,.017,(i-4.5)*.34,.34,.026,.34,(i+j)%2?navy:ivory,0)
 box(world,s.len,1.76,-1.88,.116,3.52,.116,navy)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(world,s.len+.14+.26*i,3.42-.26*j,-1.88,.26,.26,.055,(i+j)%2?ivory:navy,0)
 cast=[courier(0,outfit),courier(1,outfit)]
 shadows=cast.map(()=>ball(world,0,.012,0,.55,.023,.32,0xc88969))
 tray=group(world)
 box(tray,0,0,0,2.42,.18,1.16,navy)
 box(tray,0,.06,0,2.44,.09,1.18,yellow)
 parcel=load(s.job)
}
let lastW=0,lastH=0
export function paint(s,time,hero,fall=0){
 let w=innerWidth,h=innerHeight
 if(lastW!==w||lastH!==h){
 lastW=w;lastH=h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,1700/w));renderer.setSize(w,h,false)
 }
 let ratio=w/h,view=hero?Math.max(5.9,10.5/ratio):Math.max(6.85,12.15/ratio)
 camera.left=-view*ratio/2;camera.right=-camera.left;camera.top=view/2;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 const focus=s.x+(hero?-view*ratio*.196:1.96)
 camera.position.set(focus+(hero?3:1.2),hero?7:8.1,21)
 camera.lookAt(focus,hero?1.49:2.03,0)
 const bob=hero?Math.sin(time*3)*.06:0
 const [a,b]=s.p,tilt=hero?.075*Math.cos(time*2):s.angle
 cast.forEach((c,i)=>{
 let p=s.p[i],dir=i?1:-1,motion=hero?time*5+i:p.x*2.7
 let stride=hero?.44:Math.min(.64,Math.abs(p.v)*.16)
 c.root.position.set(p.x+dir*fall*.5,p.y+(hero?.14+dir*1.8*tilt:0),0)
 const rag=s.rag?.[Math.floor(95*fall)]?.[i],launch=Math.sin(Math.PI*fall)
 c.root.position.y+=rag?.y??0
 c.body.rotation.z=(rag?.a??0)-(hero?0:p.v*.023)
 c.root.position.x+=dir*(launch*.42+.35*fall)
 c.body.position.x=dir*fall*.25
 c.body.position.y=Math.abs(Math.sin(motion))*stride*.1+fall*.45
 c.body.rotation.y=hero?-dir*.19+.06:.095
 c.legs.forEach((l,k)=>l.rotation.z=(k?1:-1)*(Math.sin(motion)*stride+(rag?.legs??0)+(p.ground?0:.42)))
 c.arms.forEach((arm,k)=>{
 const inner=k!==i,side=k?1:-1
 const dx=side*(inner?.28:.16),dy=inner?.305+side*.61*tilt+bob:-.39
 arm.rotation.z=Math.atan2(-dx,dy)+side*(rag?.arms??0)
 arm.children[0].scale.y=Math.hypot(dx,dy)/.57
 arm.children[0].position.y=Math.hypot(dx,dy)/2
 arm.children[1].position.y=Math.hypot(dx,dy)
 })
 c.mouth.scale.y=fall||s.stress>.48?.087:.041
 c.eyes.forEach(e=>e.scale.y=(time+i*.62)%3.1<.11?.013:.091)
 shadows[i].position.set(p.x,ground(s,p.x)+.018,0)
 })
 tray.position.set(s.x,1.36+(hero?.14:0)+(a.y+b.y)/2+bob+Math.sin(Math.PI*fall)*1.12-fall*.29,0)
 tray.rotation.z=tilt+fall*1.02
 tray.children[0].scale.x=tray.children[1].scale.x=(Math.hypot(b.x-a.x,b.y-a.y)-1.13)/2.44
 parcel.position.set(s.slide+fall*.82,.11+2.1*fall*(1-fall),0)
 parcel.rotation.z=-s.speed*.1+fall*.74
 if(water)water.rotation.z=s.slosh*.4
 if(baby)baby.rotation.z=.2*s.stress
 if(s.job===3)parcel.scale.y=1-.45*s.t/s.limit
 for(let [o,m] of platforms){
 if(o.kind==='d'){
 m.position.x=obstacleX(o,s.t)
 m.rotation.z=(o.x-m.position.x)/.36
 }else m.scale.y=Math.max(.001,height(o,s.t))
 }
 for(let fan of decor)fan.rotation.z=time*4
 renderer.render(scene,camera)
}
