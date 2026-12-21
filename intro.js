/* Flight prelude. Load only essential art, scene and fonts, never wait for audio or case pages. */
(()=>{
'use strict';
const root=document.documentElement;
const panel=document.getElementById('launch'), skip=document.getElementById('skipLaunch');
const lap=document.getElementById('lap'),counter=document.getElementById('loadNum'),car=document.getElementById('miniCar');
const title=document.getElementById('launchLabel'), stops=document.getElementById('checks');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let pref;try{pref=localStorage.getItem('ja-26-lang')}catch{}
const lang=new URLSearchParams(location.search).get('lang')||pref;
root.lang=lang==='en'?'en':'zh-CN';
const say=(zh,en)=>root.lang==='en'?en:zh;
const music=document.getElementById('score');
let chosen=false,resume=false,revision=0,failed=false;
const repaint=()=>{
 const words=failed?say('重试播放','Retry music'):chosen?say('关闭音乐','Mute music'):say('开启音乐','Play music');
 for(const b of document.querySelectorAll('.soundButton')){
  b.setAttribute('aria-pressed',String(chosen));b.title=words;b.setAttribute('aria-label',words);
  b.querySelector('use').setAttribute('href',chosen?'#soundOn':'#soundOff');
  const text=b.querySelector('span');if(text)text.textContent=words;
 }
};
async function play(value){
 const id=++revision;
 chosen=value;failed=false;resume=false;repaint();
 if(!value){music.pause();return}
 try{
  music.volume=.64;
  await music.play();
 }catch{
  if(id===revision){chosen=false;failed=true;repaint()}
 }
}
document.addEventListener('click',e=>{if(e.target.closest('.soundButton'))play(!chosen)});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(chosen){++revision;resume=true;music.pause()}}
 else if(resume&&chosen)play(true);
});
addEventListener('pagehide',()=>{if(chosen){++revision;resume=true;music.pause()}});
addEventListener('pageshow',()=>{if(chosen&&resume&&!document.hidden)play(true)});
music.addEventListener('error',()=>{if(chosen){chosen=false;failed=true;repaint()}});
document.addEventListener('DOMContentLoaded',repaint);
new MutationObserver(repaint).observe(root,{attributes:true,attributeFilter:['lang']});

let ready=false,skipEarly=false,complete=false,begun=0,displayed=-1,weight=0,watchdog,raf;
const intro=['','#home','#drive'].includes(location.hash)&&!motion.matches&&typeof panel.showModal==='function';
function finish(immediate=false){
 if(complete||!intro)return;
 complete=true;clearTimeout(watchdog);cancelAnimationFrame(raf);
 root.classList.remove('launching');panel.close();
 if(!immediate&&!motion.matches){
    root.classList.add('arriving');
    setTimeout(()=>root.classList.remove('arriving'),890);
 }
 if(root.classList.contains('driving'))document.getElementById('world3d')?.focus({preventScroll:true});
}
function leave(){
 if(ready)finish(true);
 else {skipEarly=true;skip.disabled=true;skip.querySelector('span').textContent=say('准备中','Preparing')}
}
function meter(progress){
 lap.setAttribute("stroke-dashoffset",100-progress);
 car.setAttribute("transform","rotate("+(3.6*progress)+" 220 220) translate(220 52)");
 const value=Math.floor(progress+.000001);
 if(displayed===value)return;displayed=value;
 counter.textContent=value+'%';counter.setAttribute('aria-valuenow',value);

 Array.from(stops.children).forEach((p,k)=>p.setAttribute('fill',(k+1)*100<=value*6?'#ff7144':'#fff5d8'));
}
function run(now){
 if(complete)return;
 if(!begun)begun=now;
 const elapsed=Math.max(0,now-begun);
 const t=Math.min(1,elapsed/2480);
 // Independent checkpoints cap the illustrated travel animation; 100 only on readiness.
 const available=Math.min(100,weight);
 const aim=Math.min(available,100*(.18*t+.82*(t*t*(3-2*t))));
 const next=Math.min(100,Math.floor(aim+.00001));
 meter(aim);
 if(next>=100){title.textContent=say('星球就绪','Ready to explore');setTimeout(()=>finish(),260);return}
 raf=requestAnimationFrame(run)
}
window.meridian={
 ready(images){
  repaint();if(!intro||complete)return;
  ready=true;if(skipEarly){finish(true);return}
  weight+=38;
  const decode=im=>im?.decode?im.decode().catch(()=>{}):Promise.resolve();
  const observe=(promise,points)=>Promise.resolve(promise).catch(()=>{}).then(()=>weight+=points);
  observe(decode(document.getElementById('poster')),14);
  observe(document.fonts?.ready,10);
  for(const im of images)observe(decode(im),5);
  requestAnimationFrame(()=>requestAnimationFrame(()=>weight+=8));
 }
};
if(!intro)return;
skip.querySelector('span').textContent=say('跳过','Skip');
title.textContent=say('星球加载中','Loading planet');
for(let i=1;i<=6;i++){
 const a=i*Math.PI/3,c=document.createElementNS('http://www.w3.org/2000/svg','circle');
 c.setAttribute('cx',220+166*Math.sin(a));c.setAttribute('cy',220-166*Math.cos(a));c.setAttribute('r',6.4);stops.append(c);
}
repaint();meter(0);root.classList.add('launching');
panel.showModal();panel.focus({preventScroll:true});skip.addEventListener('click',leave);
panel.addEventListener('cancel',e=>{e.preventDefault();leave()});
addEventListener('hashchange',()=>finish(true),{once:true});
motion.addEventListener?.('change',()=>{if(motion.matches)finish(true)});
watchdog=setTimeout(()=>finish(true),7800);
raf=requestAnimationFrame(run);
})();
