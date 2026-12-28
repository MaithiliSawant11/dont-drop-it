// Tokens use metres along the route. Each route has its own obstacle placement.
const routes=[
'22 b10','26 r8 b18','28 b8 b17','30 m10 r19','32 w9 b17 b25',
'33 r7 m16 b26','34 b9 w14 m24','35 m8 b17 r23','36 w7 r14 b22 b29','40 b8 m16 w22 r28 b35',
'24 r8','26 b9 w16','29 m10 b21','32 w7 r16 m25','33 r8 r18 b27',
'35 b7 m15 b23 w28','37 m9 w15 b24 b31','38 w8 m16 r22 m32','40 r8 b15 m24 b33','42 m8 b17 w22 m30 b37',
'25 b8 r15','28 w8 b19','30 m9 m21','32 r8 b17 w23','34 m9 b18 b26',
'35 b7 r13 w21 b30','37 m8 w14 m23 b31','40 r8 m18 b26 m34','42 b7 w12 r20 m28 b36','44 m8 b15 m22 w28 b37',
'26 w7 m17','28 b9 b19','31 r8 w16 b25','33 m9 b16 m25','35 w8 b16 w22 m30',
'37 b7 r14 b22 m30','39 w7 r15 m24 b32','41 b8 m16 w22 b30 m36','43 m8 b14 r21 w29 b37','45 w7 m15 m23 b31 b39',
'28 b8 m18','32 w8 b17 r23','34 r7 m16 w23','36 m8 b16 m23 b30','39 w8 m17 r24 b33',
'41 b8 w14 b22 m30 b36','43 r7 m16 b23 w29 m37','45 m8 w14 r22 b31 b39','47 b8 m15 b22 m29 w35 b42','52 m8 b15 w21 m29 r35 b43 m49'
]
// Extended delivery legs: honey, rolling drums and retractable posts.
const legs=[
 'hd','dg','ghb','dhd','gwd','hdmg','dghb','gdhm','hdgd','dgwhb',
 'hb','dg','hdg','ghd','dwh','ghbg','hdwb','dhgm','gwhd','hdgwb',
 'dh','hg','dgh','hmd','gdh','dgwh','hdgm','ghdb','dmhg','gdhmd',
 'gd','dh','hgd','dmg','ghd','hdgb','dghm','gdwh','dhmg','ghdmg',
 'dg','gd','hdm','ghd','dhg','dghd','ghmd','dgwh','hdgm','dghmd'
]
export function obstacleX(o,t){return o.x+(o.kind==='d'?.38*Math.sin(2.05*t+o.x):0)}
export const jobs=['Wedding cake','Sleeping baby','Aquarium','Ice sculpture','Giant pizza']
export const hints=['Keep the tiers upright.','Land gently. Hard landings wake the baby.','Stagger jumps to control the slosh.','Beat the melt timer.','Brake early. The pizza slides easily.']
export const dt=1/90
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function create(n,duo){
 let [len,...tokens]=routes[n].split(' '),job=Math.floor(n/10)
 const last=+tokens[tokens.length-1].slice(1)
 let x=Math.max(+len+1,last+6)
 for(const kind of legs[n]){
   tokens.push(kind+x)
   x+=n%10<3?7:6
 }
 len=x
 return {n,duo,job,len:+len,obs:tokens.map(t=>({kind:t[0],x:+t.slice(1)})),
 p:[-1.8,1.8].map(x=>({x,y:0,v:0,dy:0,ground:true,buffer:0})),x:0,t:0,angle:0,slide:0,speed:0,stress:0,slosh:0,peak:0,bumps:0,wind:0,limit:+len/2.3+6,end:''}
}
export function ground(s,x){
 let h=0
 for(let o of s.obs)if(o.kind==='r'&&Math.abs(x-o.x)<3.2)h+=.45*(1+Math.cos((x-o.x)*Math.PI/3.2))
 return h
}
export function height(o,t){if(o.kind==='g')return .88*clamp(.4+1.5*Math.sin(2.6*t+o.x),0,1)
 if(o.kind==='d')return .72
 return o.kind==='b'?.61:o.kind==='m'?.57+.3*Math.sin(t*2.8+o.x):0}
export function step(s,controls){
 if(s.end)return
 const [left,right]=s.p,old=(left.v+right.v)/2
 s.t+=dt
 const gap=right.x-left.x-3.6
 for(let [i,p] of s.p.entries()){
 const c=controls[s.duo?i:0]
 let drive=c.dir*3.9
 if(!s.duo&&!i)drive=right.v+gap*5
 if(p.ground&&s.obs.some(o=>o.kind==='h'&&Math.abs(o.x-p.x)<1.02))drive*=.54
 p.v+=((drive-p.v)*8+(i?-1:1)*gap*(s.duo?11:18))*dt
 let auto=!s.duo&&!i
 if(!auto&&c.jump)p.buffer=.14
 p.buffer-=dt
 if(auto&&p.v>0&&s.obs.some(o=>(height(o,s.t)||o.kind==='g')&&obstacleX(o,s.t)-p.x>.48&&obstacleX(o,s.t)-p.x<1.46))p.buffer=.09
 if(p.buffer>0&&p.ground){p.dy=7.55;p.ground=false;p.buffer=0}
 let x=clamp(p.x+p.v*dt,-3,s.len+4)
 p.dy-=21*dt;p.y+=p.dy*dt
 let floor=ground(s,x)
 for(let o of s.obs){
 let h=height(o,s.t),center=obstacleX(o,s.t)
 if(!h||Math.abs(center-x)>.57)continue
 if(p.y<h-.06&&Math.abs(center-p.x)>.57){
 if(Math.abs(p.v)>2.2){s.bumps++;s.stress+=.09}
 x=p.x;p.v=0
 }else floor=Math.max(floor,h)
 }
 p.x=x
 if(p.y<=floor){
 if(!p.ground&&p.dy< -5.8)s.stress+=s.job===1?.093:.014
 p.y=floor;p.dy=0;p.ground=true
 }else p.ground=false
 }
 if(right.x-left.x<2.65){let mid=(left.x+right.x)/2;left.x=mid-1.325;right.x=mid+1.325}
 s.x=(left.x+right.x)/2
 s.angle=Math.atan2(right.y-left.y,right.x-left.x)
 s.wind=s.obs.some(o=>o.kind==='w'&&Math.abs(s.x-o.x)<2.7)?Math.sin(2.3*s.t)*2.9:0
 const accel=((left.v+right.v)/2-old)/dt
 s.slosh+=(-s.angle*1.7-accel*.028-s.slosh)*dt*4
 let grip=s.job===4?2.75:4.9
 s.speed+=(-Math.sin(s.angle)*11-accel*.18+s.wind-s.slide*grip-s.speed*2.8+(s.job===2?s.slosh*3:0))*dt
 s.slide+=s.speed*dt
 s.stress=Math.max(0,s.stress-dt*(s.job===1?.08:.09))+Math.max(0,Math.abs(s.angle)-.21)*dt*(s.job===0?2:1.4)
 s.peak=Math.max(s.peak,Math.abs(s.slide),s.stress)
 if(Math.abs(s.slide)>1.25)s.end='Off the tray!'
 else if(s.stress>=1)s.end=s.job===1?'Baby woke up!':'Too much tilt!'
 else if(right.x-left.x>5.18)s.end='Too far apart!'
 else if(s.job===3&&s.t>s.limit)s.end='Ice melted!'
 else if(s.x>=s.len&&left.ground&&right.ground){s.end='Delivered!';s.stars=1+Number(s.t<s.len/2.9+2)+Number(s.peak<.76&&!s.bumps)}
}

// Integrate a short tumble once, then scrub the same joint poses in slow motion.
export function tumble(s){
 const bodies=s.p.map((p,i)=>({y:0,v:3.6+Math.max(0,p.dy)*.33,a:0,w:(i?1:-1)*(4+Math.abs(p.v)*.3),arms:0,wa:7,legs:0,wl:-5}))
 const frames=[]
 for(let k=0;k<96;k++){
 frames.push(bodies.map(b=>({...b})))
 for(let b of bodies){
 b.v-=16*dt;b.y+=b.v*dt;b.a+=b.w*dt
 if(b.y<0){b.y=0;if(b.v< -1){b.wa+=b.v*1.45;b.wl-=b.v;b.w*=-.31}b.v*=-.32}
 b.w+=(-14*(b.a-Math.sign(b.a)*1.32)-4*b.w)*dt
 b.wa+=(-44*(b.arms-1)-3*b.wa)*dt;b.arms+=b.wa*dt
 b.wl+=(-32*(b.legs-.56)-3*b.wl)*dt;b.legs+=b.wl*dt
 }
 }
 return frames
}
