import {create,jobs,hints,step,dt,tumble,obstacleX,height} from './sim.js'
import {build,paint} from './art.js'
const ui=document.querySelector('main'),touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
const fits=['Original','Bear crew','Pastry chefs','Wing hats','Royal express'],cost=[0,3,12,30,60]
let data={stars:Array(50).fill(0),outfit:0,mute:false},persist=true
try{const a=JSON.parse(localStorage.getItem('delivery-1'));if(a?.stars?.length===50)data=a}catch{persist=false}
function save(){try{localStorage.setItem('delivery-1',JSON.stringify(data))}catch{persist=false}}
const total=()=>data.stars.reduce((a,b)=>a+b,0),next=()=>data.stars.indexOf(0)<0?49:data.stars.indexOf(0)
let mode='boot',duo=false,num=next(),s,tab=0,ctx,sdk,active=false,ad=false,acc=0,age=0,now=0,history=[],keys={},pointers={},tap=[false,false],init=false
function event(k){try{sdk?.[k]?.()}catch{}}
function sync(){
 let b=mode==='play'&&!ad&&!document.hidden
 if(!sdk||ad||b===active)return
 active=b;event(b?'gameplayStart':'gameplayStop')
}
window.initPoki=async()=>{
 if(!window.PokiSDK||init)return
 init=true
 try{await window.PokiSDK.init();sdk=window.PokiSDK;event('gameLoadingFinished');sync()}catch{}
}
function tone(freq=490,len=.13,end=freq*.74){
 if(data.mute||ad||document.hidden)return
 try{
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,ctx.currentTime+len)
 g.gain.value=.115;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+len)
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+len)
 }catch{}
}
const btn=(action,label,cls='',off=false)=>'<button data-act="'+action+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
function clearInput(){keys={};pointers={};tap=[false,false]}
function screen(kind,html){
 clearInput();mode=kind;age=0;ui.innerHTML=html;sync()
}
const panel=(small,title,content,buttons)=>'<div class="shade"><section class="panel"><small>'+small+'</small><h2>'+title+'</h2>'+content+'<div class="row">'+buttons+'</div></section></div>'
const audio=()=>btn('mute',data.mute?'Sound off':'Sound on')
function home(){
 s=create(0,false);build(s,data.outfit)
 screen('home','<div class="top"><div class="chip"><b>★</b> '+total()+' / 150</div>'+audio()+'</div><section class="hero"><h1 class="logo">DON&apos;T<span>DROP IT!</span></h1>'+btn('solo','Play solo <small>1P</small>','yellow')+btn('duo','Play together <small>2P</small>','blue')+'<div class="row">'+btn('levels','Routes')+btn('fits','Outfits')+btn('help','?')+'</div></section><div class="hint">'+(persist?'NEXT UP   /   '+(next()+1)+'   ·   '+jobs[Math.floor(next()/10)].toUpperCase():'Session only · storage unavailable')+'</div>')
}
function levels(){
 let html='<div class="grid">'
 for(let i=10*tab;i<10*tab+10;i++)html+=btn('level'+i,(i+1)+'<small>'+(i>next()?'Locked':'★'.repeat(data.stars[i])+'☆'.repeat(3-data.stars[i]))+'</small>',i===next()?'yellow':'',i>next())
 screen('levels',panel('Delivery book  /  '+(tab+1)+' of 5',jobs[tab],html+'</div>',btn('prev','‹ Back')+btn('toggle',duo?'Two players':'Solo','blue')+btn('more','More ›')+btn('home','Done','yellow')))
}
function fitsMenu(){
 let choices=fits.map((f,i)=>btn('wear'+i,f+' · '+(i===data.outfit?'On':cost[i]+' ★'),i===data.outfit?'yellow':'',total()<cost[i])).join('')
 screen('fits',panel(total()+' stars earned','Crew outfits','<p>Earn stars to unlock new looks. Your stars stay yours.</p><div style="display:flex;gap:2vh;flex-wrap:wrap;justify-content:center;max-width:86vh">'+choices+'</div>',btn('home','Done','blue')))
}
function help(){
 screen('help',panel('Dispatch desk','How to deliver','<p>Move right until the centre of the tray crosses the flag. Jump just before a striped barrier. Jump the purple drums, hop over honey to avoid slowing down and cross the blue posts when they retract.</p><p>Solo controls the blue courier. The rear courier follows and jumps automatically. In co-op each player jumps when their own feet reach a barrier.</p><p>'+(touch?'Use the left and right sets of touch buttons.':'Solo: arrows or A D and W. Co-op: A D and W on the left, arrows on the right. Space or Esc pauses.')+'</p><p>Earn one star for delivery, one for speed and one for keeping steady without bumping a barrier.</p>',btn('home','Got it','yellow')))
}
function start(){
 s=create(num,duo);history=[];build(s,data.outfit);acc=0;hud()
}
function pad(i){
 return '<div class="pad">'+['←','→','↑'].map((k,j)=>'<button aria-label="'+(i?'Right courier ':'Left courier ')+['left','right','jump'][j]+'" class="'+(i?'blue':'hot')+'" data-key="'+i+j+'">'+k+'<b>'+(touch||i?['LEFT','RIGHT','JUMP']:['A','D','W'])[j]+'</b></button>').join('')+'</div>'
}
function hud(){
 screen('play','<div class="bar"><div class="chip">'+(num+1)+' / 50 · '+jobs[s.job]+'</div><div class="status"><div id="numbers"></div><div class="track"><div id="fill"></div></div></div>'+btn('pause','Pause')+'</div><div class="chip" id="coach"></div><div class="controls">'+(duo?pad(0):'<div class="chip">Rear courier · Auto</div>')+pad(1)+'</div>')
}
function pause(){
 if(mode==='play')screen('pause',panel('Route '+(num+1)+' / '+jobs[s.job],'On a break','<p>'+hints[s.job]+'</p><p>'+(duo?'Move together. Each player jumps separately.':'Move right and jump as you reach each barrier.')+'</p>',btn('resume','Resume','yellow')+btn('retry','Restart')+audio()+btn('home','Menu')))
}
async function backToGame(restart){
 if(ad)return
 ad=true;ui.innerHTML='<div class="loading">Ready…</div>'
 try{await ctx?.suspend();await sdk?.commercialBreak?.()}catch{}finally{
 ad=false;if(!data.mute&&!document.hidden)ctx?.resume().catch(()=>{})
 if(restart)start();else hud()
 if(document.hidden||innerHeight>innerWidth)pause()
 }
}
function results(){
 let win=!!s.stars
 let text=win?'<div class="stars">'+'★'.repeat(s.stars)+'☆'.repeat(3-s.stars)+'</div><p>'+s.t.toFixed(1)+'s · Speed target '+(s.len/2.9+2).toFixed(1)+'s · '+(s.bumps?'Barrier bumps: '+s.bumps:s.peak>=.76?'Try a steadier run':'Steady delivery')+'</p>':'<p>'+({'Off the tray!':'Ease off the brakes and watch the tilt.','Too far apart!':'Move together. Wait for your partner.','Too much tilt!':'Jump closer to the barrier and keep moving.','Baby woke up!':'Avoid extra jumps and bumps. Rest to calm the baby.','Ice melted!':'Keep moving and jump before the barrier.'}[s.end]||'Try again.')+'</p>'
 screen('result',panel('Route '+(num+1)+' / '+jobs[s.job],win&&num===49?'All routes delivered!':s.end,text,(win&&num<49?btn('next','Next route','yellow'):'')+btn('retry','Retry',win?'':'yellow')+(!win?btn('replay','Slow replay','blue'):'')+btn('home','Menu')))
 if(win)for(let i=0;i<32;i++){
 let a=document.createElement('i');a.className='confetti';a.style.cssText='left:'+Math.random()*96+'%;background:'+['#ffd53a','#ff5960','#49e5fe'][i%3]+';animation-delay:'+Math.random()+'s';ui.append(a)
 }
}
function replay(){
 screen('replay','<div class="chip replay">SLOW REPLAY · 0.5×</div><div class="top">'+btn('skip','Skip')+'</div>')
}
ui.onclick=e=>{
 let k=e.target.closest('button')?.dataset.act
 if(!k||ad)return
 if(k==='mute'){data.mute=!data.mute;save();e.target.textContent=data.mute?'Sound off':'Sound on';tone();return}
 tone()
 if(k==='home')home()
 if(k==='help')help()
 if(k==='solo'||k==='duo'){duo=k==='duo';num=next();start()}
 if(k==='levels'){tab=Math.floor(next()/10);levels()}
 if(k==='toggle'){duo=!duo;levels()}
 if(k==='prev'||k==='more'){tab=(tab+(k==='more'?1:4))%5;levels()}
 if(/^level\d/.test(k)){num=Number(k.slice(5));start()}
 if(k==='fits')fitsMenu()
 if(k.startsWith('wear')){data.outfit=Number(k.slice(4));save();home()}
 if(k==='pause')pause()
 if(k==='resume')backToGame(false)
 if(k==='retry')backToGame(true)
 if(k==='next'){num++;backToGame(true)}
 if(k==='replay')replay()
 if(k==='skip')results()
}
function jump(i){tap[i]=true}
ui.onpointerdown=e=>{
 const b=e.target.closest('[data-key]');if(!b)return
 e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held')
 pointers[e.pointerId]=b.dataset.key
 if(b.dataset.key[1]==='2')jump(+b.dataset.key[0])
}
ui.onlostpointercapture=ui.onpointercancel=ui.onpointerup=e=>{
 delete pointers[e.pointerId];e.target.closest('[data-key]')?.classList.remove('held')
}
window.onkeydown=e=>{
 const k=e.code
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Escape'].includes(k))e.preventDefault()
 if(e.repeat||ad)return
 if(k==='Space'||k==='Escape'){
 if(mode==='play')pause();else if(mode==='pause')backToGame(false);else if(['levels','help','fits'].includes(mode))home()
 return
 }
 if(mode==='play'){
 keys[k]=1
 if(k==='KeyW')jump(duo?0:1)
 if(k==='ArrowUp')jump(1)
 }
}
window.onkeyup=e=>delete keys[e.code]
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden){pause();ctx?.suspend().catch(()=>{})}else if(!ad&&!data.mute)ctx?.resume().catch(()=>{})}
window.onresize=()=>{if(innerHeight>innerWidth)pause()}
window.addEventListener('wheel',e=>e.preventDefault(),{passive:false})
window.oncontextmenu=e=>e.preventDefault()
function update(){
 const pressed=Object.values(pointers)
 const inputs=[0,1].map(i=>({dir:Number(!!(pressed.includes(i+'1')||keys[i?'ArrowRight':'KeyD']||!duo&&keys.KeyD))-Number(!!(pressed.includes(i+'0')||keys[i?'ArrowLeft':'KeyA']||!duo&&keys.KeyA)),jump:tap[i]}))
 tap=[false,false]
 const was=s.p.map(p=>p.ground)
 step(s,duo?inputs:[inputs[1]])
 if(s.p.some((p,i)=>was[i]&&p.dy>6))tone(300,.14,670)
 history.push({...s,p:s.p.map(p=>({...p}))});if(history.length>135)history.shift()
 if(s.end){
 if(s.stars){data.stars[num]=Math.max(data.stars[num],s.stars);save();tone(410,.33,1120);results()}
 else{s.rag=tumble(s);history[history.length-1].rag=s.rag;tone(390,.45,63);screen('fall','')}
 }
}
function info(){
 let risk=Math.min(1,Math.max(s.stress,Math.abs(s.slide)/1.25))
 const label=document.getElementById('numbers')
 label.textContent=Math.max(0,Math.ceil(s.len-s.x))+'m left   /   '+(s.job===3?(s.limit-s.t).toFixed(1)+'s to melt':s.t.toFixed(1)+'s')+'   /   '+Math.round(risk*100)+'% risk'
 label.style.color=risk>.68?'#d52c42':'#251c50'
 document.getElementById('fill').style.width=Math.min(100,100*s.x/s.len)+'%'
 const c=document.getElementById('coach')
 let msg=s.t<3?(num===0?(duo?'Move right together · Jump one at a time':'Move right · Jump just before the barrier'):hints[s.job]):''
 const near=s.obs.find(o=>'bmdg'.includes(o.kind)&&s.p.some((p,i)=>{
 const ahead=obstacleX(o,s.t)-p.x
 return (duo||i)&&ahead<2.15&&ahead>.5&&p.ground
 }))
 if(near){
 const courier=duo?(obstacleX(near,s.t)-s.p[1].x>.5?'Right':'Left')+' courier · ':''
 msg=courier+(near.kind==='g'&&!height(near,s.t)?'Gate down · Go!':near.kind==='d'?'Jump the drum!':near.kind==='g'?'Jump the posts!':'Jump now!  ↑')
 }else if(s.obs.some(o=>o.kind==='h'&&s.p.some(p=>o.x-p.x<2.6&&o.x-p.x>-.9)))msg='Sticky honey · Jump or slow down'
 else if(Math.abs(s.wind)>.9)msg='Crosswind!'
 else if(risk>.72)msg='Steady the load!'
 c.hidden=!msg;c.textContent=msg
}
let last=performance.now()
function frame(t){
 const elapsed=Math.min(.08,(t-last)/1000);last=t;age+=elapsed;now+=elapsed
 if(mode==='play'){
 acc+=elapsed;while(acc>=dt&&mode==='play'){acc-=dt;update()}
 if(mode==='play')info()
 }
 let show=s,fall=0
 if(mode==='fall'){fall=Math.min(1,age*1.55);if(age>1.05)results()}
 if(mode==='replay'){
 const index=Math.floor(age*.5/dt)
 show=history[Math.min(index,history.length-1)]
 fall=Math.max(0,Math.min(1,(age*.5-history.length*dt)*1.55))
 if(age*.5>history.length*dt+.9)results()
 }
 if(mode==='result'&&!s.stars)fall=1
 const hero=['home','help','fits','levels'].includes(mode)
 paint(show,hero?now:show.t,hero,fall)
 requestAnimationFrame(frame)
}
home();paint(s,0,true);window.initPoki();requestAnimationFrame(frame)
