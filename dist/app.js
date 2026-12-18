'use strict';
const one=(s,root=document)=>root.querySelector(s), many=(s,root=document)=>[...root.querySelectorAll(s)];
const header=one('header'),mega=one('#all-links'),services=one('.nav-services'),menu=one('.menuToggle'),dialog=one('dialog'),brief=one('#brief'),service=one('#service');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width:760px)');
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
function setMenu(open,all=false){
 menu.setAttribute('aria-expanded',String(open));
 services.setAttribute('aria-expanded',String(all));
 mega.hidden=!all;
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
services.addEventListener('click',()=>setMenu(small.matches,mega.hidden));
small.addEventListener('change',()=>setMenu(false));
document.addEventListener('click',ev=>{
 if(!ev.target.closest('header') || ev.target.closest('a,[data-talk]')) setMenu(false)
});
header.addEventListener('focusout',ev=>{
 if(ev.relatedTarget&&!header.contains(ev.relatedTarget)) setMenu(false)
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
  if(!mega.hidden) {services.focus();setMenu(small.matches)}
  else if(menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
 }
});
many('[data-talk]').forEach(btn=>btn.addEventListener('click',()=>{
 stopPlay();setMenu(false);dialog.showModal();
}));
one('.dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',ev=>{
 if(ev.target===dialog){const b=dialog.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close()}
});
one('form',dialog).addEventListener('submit',ev=>{
 ev.preventDefault();
 const message=(service.value?'Hi Fenil, I’m interested in '+service.value+'. Could we discuss my project?':'Hi Fenil, I’d like help choosing a service for my business.')+(brief.value.trim()?'\n\n'+brief.value.trim():'');
 window.open('https://wa.me/918200095497?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
});
many('a[href^="#"]').forEach(link=>link.addEventListener('click',ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey) return;
 const id=link.getAttribute('href'),target=one(id);if(!target)return;
 ev.preventDefault();setMenu(false);stopPlay();
 if(location.hash!==id && location.protocol!=='file:')history.pushState(null,'',id);
 if(link.classList.contains('take-tour')&&!motion.matches){startPlay(true);return}
 target.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
 if(link.classList.contains('skiplink')) {target.tabIndex=-1;target.focus({preventScroll:true})}
}));
const soundButton=one('.audio');
let sound,volume;
function createAmbience(){
 const AC=window.AudioContext||window.webkitAudioContext;
 sound=new AC();volume=sound.createGain();volume.gain.value=0;volume.connect(sound.destination);
 [55,82.41,110.1,164.81,220,329.63,440.3].forEach((f,i)=>{
  const o=sound.createOscillator(),g=sound.createGain(),mod=sound.createOscillator(),level=sound.createGain(),strength=.082/(i*.63+1);
  o.type='sine';o.frequency.value=f;g.gain.value=strength;
  mod.frequency.value=.036+(i%4)*.027;level.gain.value=strength*.84;
  mod.connect(level).connect(g.gain);o.connect(g).connect(volume);
  mod.start();o.start()
 })
}
function mix(){if(volume)volume.gain.setTargetAtTime(soundButton.getAttribute('aria-pressed')==='true'&&!document.hidden ? .78 : 0,sound.currentTime,.18)}
soundButton.addEventListener('click',async()=>{
 try{
  if(!sound)createAmbience();
  await sound.resume();
  const active=soundButton.getAttribute('aria-pressed')!=='true';
  soundButton.setAttribute('aria-pressed',String(active));one('span',soundButton).textContent=active?'Sound on':'Sound off';mix()
 }catch(e){one('span',soundButton).textContent='Sound unavailable'}
});
const tour=one('#tour'),cinema=one('.cinema'),film=one('video'),frames=many('.frame'),chapters=many('.chapter'),toggle=one('.play-toggle'),skip=one('.skip'),hero=one('.hero'),art=one('.art'),intro=one('.intro'),base=one('.hero-base');
const navItems=[one('nav>a:first-child'),services,one('nav>a[href="#tour"]'),one('nav>a[href="#about"]')];
let loading=false,ready=false,desiredTime=0,progress=0,selected=-1,ended=false,playing=false,origin=0,raf=0,tourStart=0,range=0;
const duration=24000;
function loadFilm(){
 if(loading||motion.matches)return;
 loading=true;
 many('source',film).forEach(el=>{el.src=el.dataset.src});
 film.load()
}
function seekFilm(){
 if(!ready||film.seeking||motion.matches||!isFinite(film.duration))return;
 const seconds=desiredTime*(film.duration-.05);
 if(Math.abs(film.currentTime-seconds)>.029)film.currentTime=seconds;
}
film.addEventListener('loadedmetadata',()=>{ready=true;seekFilm()});
film.addEventListener('seeked',seekFilm);
function metrics(){
 tourStart=tour.offsetTop;range=Math.max(1,tour.offsetHeight-cinema.offsetHeight);
}
function stepState(p){
 const j=Math.min(3,Math.floor(p*4));
 if(j!==selected){
  frames.forEach((el,n)=>{
   el.classList.toggle('active',j===n);el.setAttribute('aria-hidden',String(j!==n));
   chapters[n].classList.toggle('active',j===n);chapters[n].setAttribute('aria-pressed',String(j===n))
  });
  if(motion.matches||!ready)film.poster=new URL('moon',new URL(one('source',film).dataset.src,document.baseURI)).href+['0','.37','.56','.79'][j]+'.webp';
  skip.textContent=j===3?'Continue':'Skip tour';selected=j
 }
 chapters.forEach((el,n)=>el.style.setProperty('--progress',clamp(p*4-n,n===j ? .055 : 0)));
 desiredTime=p;seekFilm()
}
function refresh(){
 raf=0;
 const y=window.scrollY;
 header.classList.toggle('solid',y>42);
 const focusPoint=y+innerHeight*.4;
 const navIndex=focusPoint>=one('#about').offsetTop?3:focusPoint>=tourStart+tour.offsetHeight?1:focusPoint>=tourStart?2:(art?0:1);
 navItems.forEach((item,k)=>item.classList.toggle('current',navIndex===k));
 if(y<tourStart+innerHeight){
  const delta=motion.matches?0:clamp(y/tourStart);
  const fade=clamp(1-delta*2.5);
  if(art)art.style.transform='translate3d(0,'+delta*14+'%,0) scale('+(1+.47*delta)+')';
  intro.style.transform='translate3d(0,'+(-delta*11)+'%,0)';intro.style.opacity=fade;base.style.opacity=clamp(1-delta*6)
 }
 if(y>tourStart-innerHeight*.94)loadFilm();
 progress=clamp((y-tourStart)/range);
 if(!playing)stepState(progress);
}
function schedule(){if(!raf)raf=requestAnimationFrame(refresh)}
function stopPlay(){
 if(!playing)return;
 playing=false;cinema.classList.remove('playing');toggle.setAttribute('aria-label','Play tour');schedule()
}
function tick(now){
 if(!playing)return;
 if(now<origin){if(scrollY<tourStart){const q=1-(origin-now)/680;scrollTo(0,tourStart*(1-Math.pow(1-clamp(q),3)))}}
 else{
  const p=clamp((now-origin)/duration);
  scrollTo(0,Math.round(tourStart+p*range));stepState(p);
  if(p>=1){stopPlay();toggle.setAttribute('aria-label','Replay tour');return}
 }
 requestAnimationFrame(tick)
}
function startPlay(fromStart=false){
 metrics();loadFilm();playing=true;cinema.classList.add('playing');toggle.setAttribute('aria-label','Pause tour');
 const p=fromStart||progress>=.999?0:progress;
 origin=performance.now()-p*duration+(fromStart?680:0);
 requestAnimationFrame(tick)
}
function go(p){stopPlay();metrics();scrollTo({top:tourStart+Math.ceil(range*p),behavior:motion.matches?'instant':'smooth'})}
chapters.forEach((el,n)=>{
 el.dataset.number='0'+(n+1);el.addEventListener('click',()=>go(n/4+.008));
 el.addEventListener('keydown',ev=>{
  const dir=ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0;if(!dir)return;
  ev.preventDefault();const index=clamp(n+dir,0,3);chapters[index].focus();go(index/4+.008)
 })
});
toggle.addEventListener('click',()=>playing?stopPlay():startPlay());
for(const event of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(event,ev=>{
 if(!ev.target.closest?.('.play-toggle')&&(event!=='keydown'||['ArrowDown','ArrowUp','PageDown','PageUp',' ','End','Home','Escape'].includes(ev.key)))stopPlay()
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay();mix()});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('pageshow',()=>{metrics();schedule()});
const stars=one('.stars'),ctx=stars.getContext('2d');
let field=[],w=0,h=0,drawId=0,skyActive=true,mouseX=0,mouseY=0,dx=0,dy=0,last=0;
function sizeScene(){
 metrics();schedule();w=hero.clientWidth;h=hero.clientHeight;const ratio=Math.min(1.5,window.devicePixelRatio||1);
 stars.width=w*ratio;stars.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
 field=Array.from({length:Math.floor(w*h/6100)},()=>({x:Math.random()*w,y:Math.random()*h,z:Math.random(),t:Math.random()*7}));
 drawSky(0,true)
}
function drawSky(time,force=false){
 if(!force)drawId=0;
 if(!skyActive||document.hidden)return;
 if(time-last>32||force){
  last=time;ctx.clearRect(0,0,w,h);ctx.fillStyle='white';dx+=.045*(mouseX-dx);dy+=.045*(mouseY-dy);
  for(const point of field){
   const {x,y,z,t}=point;
   const shade=small.matches?clamp(1-y/h*2):clamp((.59-x/w)*6);
   if(!shade)continue;
   const sx=x+dx*z*16+8*Math.sin(t+time*.00012),sy=(y+dy*z*15+h-(time*.002*(1+z))%h)%h;
   ctx.globalAlpha=shade*(.26+.22*Math.cos(time*.0013+t))*(z+.4);
   ctx.beginPath();ctx.arc(sx,sy,.2+z,0,Math.PI*2);ctx.fill()
  }
 }
 if(!motion.matches&&!drawId)drawId=requestAnimationFrame(drawSky)
}
window.addEventListener('pointermove',ev=>{mouseX=ev.clientX/w-.5;mouseY=ev.clientY/h-.5},{passive:true});
new IntersectionObserver(entries=>{skyActive=entries[0].isIntersecting;if(skyActive)drawSky(0,true)}).observe(hero);
new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!motion.matches)many('.fdm path',entries[0].target).forEach(p=>p.getAnimations().forEach(a=>{a.cancel();a.play()}))}).observe(one('.signature'));
motion.addEventListener('change',()=>{stopPlay();sizeScene();if(motion.matches)film.pause()});
window.addEventListener('resize',sizeScene);document.addEventListener('visibilitychange',()=>drawSky(0,true));
sizeScene();refresh();
