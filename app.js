'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, visual=root.dataset.track==='visual';
const projects=[
 ['reelshort','ReelShort','ReelShort',[4,5,6,7,8,9,3]],
 ['koaplate','KoaPlate','KoaPlate',[10,11,12,13,14,15,16,17,18,19,20]],
 ['summer','夏日出逃计划','Summer Escape',[21]],
 ['jd','京东春季大促','JD Spring Sale',[22]],
 ['una','虚拟偶像设计_UNA','Virtual Idol Design_UNA',['una']],
 ['aigc','AIGC 赋能视觉设计','AI-Assisted Visual Design',[23,24,25,26,27,28]]
].map(([id,zh,en,pages],i)=>({id,zh,en,pages,i}));
const heights=[1080,1080,1080,1440,1080,1080,1080,1080,1080,4320,3240,2160,1080,1080,1080,2160,4320,1080,3240,3240,2160,15120,9720,1080,1080,2160,1080,1080,3240];
const fmt=n=>String(n).padStart(2,'0');
function asset(path){return path}
const copy={
 togglePass:['翻转工牌，查看照片或设计工具','Flip pass between portrait and design tools'],
 seeTools:['查看工具','View tools'],seePhoto:['返回照片','View photo'],toolkit:['设计工具','Design tools'],
 interface:['界面','UI'],graphics:['视觉','Visual'],motion:['动效','Motion'],
 atlas:['星球地图','Planet map'],ride:['返回驾驶','Resume drive'],forward:['前进','Accelerate'],reverse:['倒车','Reverse'],left:['左转','Left'],right:['右转','Right'],driveCanvas:['方向键或 WASD 驾驶，M 查看地图，回车查看作品','Drive with arrows or WASD, M for map, Enter for project'],
 drive:['开车探索','Explore'],drag:['拖动旋转星球','Drag to rotate'],resetCam:['重置视角','Reset view'],leave:['退出探索','Exit drive'],steer:['方向键驾驶 · 回车看作品','Arrows to drive · Enter to open'],toMap:['返回地图','Back to map'],prev:['上一个项目','Previous project'],cv:['查看简历','View résumé'],download:['下载简历','Download résumé'],preview:['切换预览','Change preview'],open:['查看项目','Open project'],
 home:['首页','Home'],work:['作品','Work'],about:['关于我','About me'],contact:['联系我','Contact'],name:['陈璟昂','Jing’ang Chen'],
 role:visual?['AI 视觉设计师','AI Visual Designer']:['UI 与体验设计师','UI / UX Designer'],
 explore:['查看作品','View work'],selected:['精选作品','Selected work'],cityu:['香港城市大学','City University of Hong Kong'],ma:['创意媒体硕士','MA Creative Media'],ju:['江南大学','Jiangnan University'],ba:['公共艺术设计','Public Art Design'],
 bio:visual?['我是陈璟昂。我喜欢把熟悉的东西放进新场景，比如把露天影院搬到另一颗星球。做视觉设计时，我会从品牌和受众出发，用三维、插画和 AI 尝试不同的构图与质感。','I’m Jing’ang Chen. I like putting familiar objects in unexpected places, like a drive-in cinema on a distant planet. I start with the brand and its audience, then explore composition and texture through 3D, illustration and AI.']:
 ['我是陈璟昂。我喜欢把复杂的业务需求拆成用户每一步要做的选择，再用交互原型验证。我也会用 AI 和代码做设计工具，帮团队减少重复操作。','I’m Jing’ang Chen. I break down business requirements into the choices people make at each step, then test those choices with interactive prototypes. I also use AI and code to build tools that save my team repetitive work.'],
 top:['回到顶部','Back to top'],back:['返回作品','All work'],next:['下一个项目','Next project'],live:['访问网站','Visit site'],send:['写邮件','Send email'],copy:['复制邮箱地址','Copy email address'],copied:['邮箱已复制','Email copied'],select:['已选中邮箱，请手动复制','Email selected. Copy it with your keyboard.'],close:['关闭','Close'],menu:['打开菜单','Open menu'],switch:['Switch to English','切换至中文'],orbit:['横向环廊','Curved gallery'],flip:['纵向翻卡','Flip deck'],night:['切换到夜景','Switch to night'],day:['切换到日景','Switch to day'],enlarge:['放大画板','Enlarge artwork'],shrink:['恢复原比例','Fit to screen'],board:['画板','Artboard'],portfolio:['作品集','Portfolio']
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let lang='zh', active=null, selected=null, zoom=false;
const saved=(k,f)=>{try{return localStorage.getItem('ja-26-'+k)||f}catch{return f}};
function remember(k,v){try{localStorage.setItem('ja-26-'+k,v)}catch{}}
const param=new URLSearchParams(location.search).get('lang');
lang=(param||saved('lang','zh'))==='en'?'en':'zh';
const t=k=>copy[k][lang==='en'?1:0];
function label(el,key){el.setAttribute('aria-label',t(key));el.title=t(key)}
// Draw the six original covers on one continuous curved surface.
// The middle stays nearly flat. Extra mesh columns carry the bend to the edges.
function makeRibbon(canvas,cards){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:false,premultipliedAlpha:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function add(type,src){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 add(gl.VERTEX_SHADER,`
 attribute vec2 point;
 uniform vec2 viewport,card;
 uniform float offset,spread,wing;
 varying vec2 uv;
 varying float shade;
 void main(){
  uv=point;
  float q=offset+(point.x-.5)*.955;
  float edge=max(0.,abs(q)-.33);
  float x=sign(q)*(min(abs(q),.33)+edge*.19+.81*atan(2.65*edge)/2.65+wing*max(0.,abs(q)-.5));
  float z=exp(-.55*pow(max(0.,abs(q)-.055),2.));
  float y=(point.y-.5)*(.37+.63*z);
  float fan=offset*.051;
  vec2 pile=vec2((point.x-.5)*.75+fan+(point.y-.5)*fan,
                 (point.y-.5)*.75+abs(fan)*.68-(point.x-.5)*fan*2.+.08);
  vec2 pos=mix(pile,vec2(x*1.045,y),spread);
  gl_Position=vec4(pos*card/viewport*vec2(2.,-2.),0.,1.);
  shade=(1.-z)*.115;
 }`);
 add(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 varying float shade;
 uniform vec2 card;
 uniform vec3 tone;
 uniform sampler2D art;
 void main(){
  vec2 p=(uv-.5)*card;
  float r=clamp(card.x*.024,8.,23.);
  vec2 v=abs(p)-.5*card+r;
  float d=length(max(v,0.))+min(0.,max(v.x,v.y))-r;
  float line=clamp(.0033*card.x,1.55,2.8);
  float frame=clamp(.012*card.x,4.,13.);
  vec3 ink=vec3(.161,.133,.22);
  vec3 base=mix(ink,tone,1.-smoothstep(-line-.48,-line+.48,d));
  vec3 col=texture2D(art,p/(card-2.*frame)+.5).rgb;
  base=mix(base,ink,.38*(1.-smoothstep(-frame-.6,-frame+.85,d)));
  col=mix(base,col,1.-smoothstep(-frame-.52,-frame+.39,d));
  col=mix(col,ink,shade);
  float a=1.-smoothstep(-.94,.0,d);
  gl_FragColor=vec4(col*a,a);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=k=>gl.getUniformLocation(program,k),u={};
 for(const k of ['viewport','card','wing','offset','spread','tone'])u[k]=loc(k);
 const vertices=[];
 for(let i=0;i<=96;i++)vertices.push(i/96,0,i/96,1);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(program,'point');
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const textures=thumbs.map(im=>{
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  return tex;
 });
 const tones=cards.map(a=>getComputedStyle(a).getPropertyValue('--tone').trim().slice(1).match(/../g).map(v=>parseInt(v,16)/255));
 return (w,h,cw,wing,items)=>{
  const ratio=Math.min(devicePixelRatio||1,2,4096/w);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   gl.viewport(0,0,canvas.width,canvas.height)
  }
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(u.viewport,w,h);gl.uniform2f(u.card,cw,cw*9/16);
  gl.uniform1f(u.wing,wing);
  for(const {index,delta,spread} of items){
   gl.uniform3fv(u.tone,tones[index]);gl.uniform1f(u.offset,delta);
   gl.uniform1f(u.spread,spread);
   gl.bindTexture(gl.TEXTURE_2D,textures[index]);gl.drawArrays(gl.TRIANGLE_STRIP,0,vertices.length/2);
  }
 };
}
const thumbs=[];
const work=$('#work'),stage=$('#projects'),ribbon=$('#ribbon'),road=$('.road'),indexLinks=$('.workIndex');
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const count=projects.length,wrap=x=>((x%count)+count)%count,relative=x=>wrap(x+count/2)-count/2;
const cards=[],stops=[],links=[];
let mode='orbit',chosen=0,turn=0,goal=0,hand=null,ignoreClick=0,drawRibbon=null;
let frame=0,prevTime=0,reveal=0,entry=0,modeStart=0,dimensions=null;
function renderGallery(){
 for(const p of projects){
  const a=document.createElement('a'),im=new Image(),cover=document.createElement('span');
  a.className='project';a.href='#project/'+p.id;a.dataset.id=p.id;a.draggable=false;
  im.alt='';im.width=960;im.height=540;im.draggable=false;
  im.src=window.localCovers?.[p.i]||asset('works/'+fmt(p.pages[0])+'-c.webp');
  cover.className='cover';cover.append(im);a.append(cover);stage.append(a);cards.push(a);thumbs.push(im);
  const link=document.createElement('a');
  link.href=a.hash;link.innerHTML='<small>'+fmt(p.i+1)+'</small><span></span>';
  link.style.setProperty('--tone',getComputedStyle(a).getPropertyValue('--tone'));
  link.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&chosen!==p.i)choose(p.i)});
  link.onfocus=()=>{if(chosen!==p.i)choose(p.i)};
  indexLinks.append(link);links.push(link);
  const stop=document.createElement('button');stop.style.left=(100*p.i/(count-1))+'%';
  stop.onclick=()=>choose(p.i);road.append(stop);stops.push(stop);
  a.onclick=e=>{
   if(performance.now()<ignoreClick&&e.detail){e.preventDefault();return}
   if(p.i!==chosen&&!e.metaKey&&!e.ctrlKey){e.preventDefault();choose(p.i);cards[chosen].focus({preventScroll:true})}
  };
 }
 const upload=()=>{
  try{drawRibbon=makeRibbon(ribbon,cards)}
  catch(err){drawRibbon=null;console.warn('Using CSS gallery',err)}
  stage.classList.toggle('curved',!!drawRibbon);schedule();
 };
 ribbon.addEventListener('webglcontextlost',e=>{e.preventDefault();drawRibbon=null;stage.classList.remove('curved');schedule()});
 ribbon.addEventListener('webglcontextrestored',upload);
 Promise.all(thumbs.map(im=>im.decode())).then(upload,()=>schedule());
 if(window.ResizeObserver)new ResizeObserver(()=>{dimensions=null;syncGallery()}).observe(stage);
 addEventListener('resize',()=>{dimensions=null;syncGallery()});
 reduced.addEventListener('change',syncGallery);
}
function galleryLabels(){
 const item=projects[chosen],now=$('#workNow');
 now.href='#project/'+item.id;
 const caption=now.querySelector('h3');
 if(caption.textContent!==item[lang])caption.textContent=item[lang];
 now.classList.toggle('cn',chosen>=2);now.classList.toggle('long',chosen>=4);
 for(const p of projects){
  const i=p.i,here=i===chosen,name=p[lang];
  const title=links[i].querySelector('span');if(title.textContent!==name)title.textContent=name;
  if(here)links[i].setAttribute('aria-current','true');else links[i].removeAttribute('aria-current');
  stops[i].setAttribute('aria-label',fmt(i+1)+' · '+name);stops[i].title=name;
  stops[i].setAttribute('aria-pressed',String(here));
  cards[i].tabIndex=here?0:-1;cards[i].setAttribute('aria-label',(here?t('open')+' · ':'')+name);
  cards[i].setAttribute('aria-current',String(here));
 }
}
function choose(i,instant=false){
 const next=wrap(i),hold=stage.contains(document.activeElement);
 goal=instant?next:turn+relative(next-turn);goal=Math.round(goal);
 if(instant||reduced.matches)turn=goal;
 chosen=next;galleryLabels();
 if(hold)cards[chosen].focus({preventScroll:true});
 schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(paintGallery)}
function syncGallery(){
 if(active||driving||!cards.length)return;
 const top=work.getBoundingClientRect().top;
 if(top>innerHeight+40){entry=reveal=0;work.style.setProperty('--rise','0');return}
 if(!dimensions){
  const w=stage.clientWidth,h=stage.clientHeight,cw=cards[0].offsetWidth;
  if(!w||!h||!cw)return;
  dimensions={w,h,cw,lead:stage.getBoundingClientRect().top-top};
 }
 const {h,lead}=dimensions;
 const visible=innerHeight-top;
 const rise=reduced.matches?1:smooth((visible-14)/Math.min(lead*1.35,innerHeight*.34));
 work.style.setProperty('--rise',rise);
 const next=reduced.matches?1:smooth((visible-lead+25)/Math.min(h*1.13,innerHeight*.54));
 if(entry===next&&reveal===next&&frame===0&&top< -lead-h)return;
 entry=next;
 if(reduced.matches||!entry)reveal=entry;
 schedule()
}
function paintGallery(time){
 frame=0;
 if(active||driving||!dimensions)return;
 const dt=prevTime?Math.min(50,Math.max(1,time-prevTime)):16;
 prevTime=time;
 const {w,h,cw}=dimensions,flip=mode==='flip',ch=cw*9/16;
 const change=modeStart&&!reduced.matches?smooth((time-modeStart)/480):1;
 if(!hand?.moving)turn+=(goal-turn)*(reduced.matches?1:1-Math.exp(-dt/100));
 if(Math.abs(goal-turn)<.0008)turn=goal;
 reveal+=(entry-reveal)*(reduced.matches?1:1-Math.exp(-dt/65));
 if(Math.abs(entry-reveal)<.001)reveal=entry;
 const open=reveal*change;
 work.style.setProperty('--reveal',String(smooth((reveal-.25)/.75)));
 const wing=Math.max(0,(w/(cw*2.09)-1.155)/1.95);
 function bend(q){
  const x=Math.abs(q),edge=Math.max(0,x-.33);
  return Math.sign(q)*(Math.min(x,.33)+edge*.19+.81*Math.atan(2.65*edge)/2.65+wing*Math.max(0,x-.5))*1.045;
 }
 const items=cards.map((card,index)=>{
  const delta=relative(index-turn),dist=Math.abs(delta);
  const spread=smooth((open-.065*dist)/(.97-.065*dist));
  return {index,delta,dist,spread}
 }).sort((a,b)=>b.dist-a.dist);
 for(const {index,delta,dist,spread} of items){
  const a=cards[index],css=a.style;
  css.zIndex=String(100-Math.round(dist*20));
  if(flip){
   const step=Math.min(dist,2),side=Math.sign(delta);
   const y=-side*ch*(Math.sin(Math.min(1.57,step*1.08))*.71+.12*step)*spread;
   const x=side*cw*(.036*step)*spread;
   const rx=side*Math.min(82,step*62)*spread;
   const scale=(.79+.21*spread)*(1-.13*step);
   css.transform='translate(-50%,-50%) perspective('+(cw*1.86)+'px) translate3d('+x+'px,'+y+'px,0) rotateY(-13deg) rotateZ('+(3.5+side*step*2)+'deg) rotateX('+rx+'deg) scale('+scale+')';
   css.opacity=String(1-smooth((dist-1.2)/.68));
   css.pointerEvents=dist<1.56?'auto':'none';
  }else{
   const left=bend(delta-.4775),right=bend(delta+.4775);
   const x=cw*((left+right)*.5*spread+delta*.051*(1-spread));
   const sy=(1-spread)*.75+spread*(.37+.63*Math.exp(-.55*Math.max(0,dist-.055)**2));
   const sx=(1-spread)*.75+spread*(right-left)*(drawRibbon?1:1+.11*Math.min(1,dist));
   const angle=Math.sign(delta)*Math.min(44,dist*37)*spread;
   const fallback=drawRibbon?'':' perspective('+(cw*2.55)+'px) rotateY('+angle+'deg)';
   css.transform='translate(-50%,-50%) translateX('+x+'px) scale('+sx+','+sy+')'+fallback;
   css.opacity='1';css.pointerEvents=dist<2.62?'auto':'none';
  }
 }
 if(!flip&&drawRibbon)drawRibbon(w,h,cw,wing,items);
 const truck=road.querySelector('svg'),place=wrap(turn);
 truck.style.left=100*(place>count-.5?0:clamp(place/(count-1)))+'%';
 truck.style.opacity=place>count-1&&place<count-.001?String(Math.abs(2*(place-count+1)-1)):'';
 if(change<1||(!hand?.moving&&turn!==goal)||entry!==reveal)schedule();
}
function setStyle(style){
 if(mode===style)return;
 mode=work.dataset.mode=style;modeStart=performance.now();
 $$('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===style)));
 dimensions=null;sync();
}
$$('[data-style]').forEach(el=>el.onclick=()=>setStyle(el.dataset.style));
$('#prevWork').onclick=()=>choose(chosen-1);
$('#nextWork').onclick=()=>choose(chosen+1);
document.addEventListener('keydown',e=>{
 if(!work.contains(e.target)){
  if(active||driving||dialog.open||$('#launch').open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const r=stage.getBoundingClientRect();
  if(r.top<0||r.bottom>innerHeight)return;
 }
 if(e.target.closest('.view')||e.altKey||e.ctrlKey||e.metaKey)return;
 let i=chosen;
 if(e.key==='ArrowRight'||(mode==='flip'&&e.key==='ArrowDown'))i++;
 else if(e.key==='ArrowLeft'||(mode==='flip'&&e.key==='ArrowUp'))i--;
 else if(e.key==='Home')i=0;
 else if(e.key==='End')i=count-1;
 else return;
 e.preventDefault();choose(i);
 if(indexLinks.contains(e.target))links[chosen].focus({preventScroll:true});
 if(road.contains(e.target))stops[chosen].focus({preventScroll:true});
});
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!dimensions)return;
 const flip=mode==='flip';
 hand={id:e.pointerId,flip,start:flip?e.clientY:e.clientX,other:flip?e.clientX:e.clientY,origin:turn,moving:false};
});
stage.addEventListener('pointermove',e=>{
 if(hand?.id!==e.pointerId)return;
 if(!dimensions)return;
 const {flip,start,other,origin}=hand;
 const distance=flip?e.clientY-start:start-e.clientX;
 if(!hand.moving){
  if(Math.abs(distance)<7)return;
  if(Math.abs(distance)<Math.abs((flip?e.clientX:e.clientY)-other)){hand=null;return}
  hand.moving=true;stage.setPointerCapture(e.pointerId);stage.classList.add('grabbing');
 }
 const step=dimensions.cw*(flip ? .42 : .66);
 turn=origin+distance/step;schedule();
});
function letGo(e){
 if(hand?.id!==e.pointerId)return;
 const {moving,origin}=hand;hand=null;stage.classList.remove('grabbing');
 if(!moving)return;
 ignoreClick=performance.now()+300;
 const d=turn-origin;
 choose(e.type==='pointercancel'?chosen:Math.abs(d)>.14&&Math.abs(d)<.5?Math.round(origin)+Math.sign(d):Math.round(turn));
}
window.addEventListener('pointerup',letGo);
window.addEventListener('pointercancel',letGo);
// Touch capture transfers from the child link to the stage on drag.
stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)letGo(e)});
stage.addEventListener('click',e=>{if(e.detail&&performance.now()<ignoreClick)e.preventDefault()},true);
let wheelTotal=0,lastWheel=0,lastStep=-Infinity;
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 const flip=mode==='flip';
 let diff=e.deltaX;
 if(flip||e.shiftKey)diff=Math.abs(diff)>Math.abs(e.deltaY)?diff:e.deltaY;
 else if(Math.abs(diff)<Math.abs(e.deltaY))return;
 if(!diff)return;
 const now=performance.now();
 if(flip){
  const rect=stage.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight+10||(chosen===0&&diff<0)||(chosen===count-1&&diff>0))return;
 }
 e.preventDefault();
 if(now-lastWheel>140)wheelTotal=0;
 lastWheel=now;
 if(now-lastStep<350)return;
 wheelTotal+=diff*(e.deltaMode?18:1);
 if(Math.abs(wheelTotal)>=30){choose(chosen+Math.sign(wheelTotal));wheelTotal=0;lastStep=now}
},{passive:false});
function renderText(){
 root.lang=lang==='zh'?'zh-CN':'en';
 $$('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));
 $$('[data-label]').forEach(el=>label(el,el.dataset.label));
 if(driving){showStop(position);model?.paint();driveCopy()}
 label($('#resize'),zoom?'shrink':'enlarge');
 label($('#hamb'),$('#mobileNav').hidden?'menu':'close');
 const ret=history.state?.via==='map'&&active;
 $$('#case a.back,#case .nextline>a:first-child').forEach(el=>{el.href=ret?'#drive':'#work';el.querySelector('span').textContent=t(ret?'toMap':'back');label(el,ret?'toMap':'back')});
 label($('#live'),'live');
 $('.top .brand').setAttribute('aria-label',t('portfolio')+' · '+t('home'));
 $('.portrait img').alt=t('name');
 $('.notice').textContent='';
 galleryLabels();
 $('.driveHint').textContent=innerWidth<=800?(lang==='en'?'Drag to drive':'滑动驾驶'):t('steer');
 document.title=(active?active[lang]+' · ':'')+t('name')+' · '+t('role');
 if(active){
  $('#current').textContent=active[lang];
  if($('#images>a'))label($('#images>a'),'live');
  const next=projects[(active.i+1)%projects.length];
  $('#next').href='#project/'+next.id;$('#next b').textContent=next[lang];
  $$('#images img').forEach((im,i)=>im.alt=active[lang]+' · '+t('board')+' '+(i+1)+' / '+active.pages.length);
 }
}
$$('.language').forEach(button=>button.onclick=()=>{
 lang=lang==='zh'?'en':'zh';remember('lang',lang);renderText();sync();
});
function toggleMenu(show){
 $('#mobileNav').hidden=!show;$('.top').classList.toggle('open',show);
 $('#hamb').setAttribute('aria-expanded',String(show));label($('#hamb'),show?'close':'menu');
}
$('#hamb').onclick=()=>toggleMenu($('#mobileNav').hidden);
document.addEventListener('pointerdown',e=>{if(!$('#mobileNav').hidden&&!e.target.closest('.top'))toggleMenu(false)});
const dialog=$('#reach');
$$('[data-contact]').forEach(el=>el.onclick=()=>{
 if(!$('#mobileNav').hidden){toggleMenu(false);$('#hamb').focus()}
 $('.notice').textContent='';dialog.showModal();
});
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()}};
$('#copyMail').onclick=async()=>{
 const node=$('.mail a');let ok=false;
 try{await navigator.clipboard.writeText(node.textContent);ok=true}catch{
  const range=document.createRange();range.selectNodeContents(node);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  try{ok=document.execCommand('copy')}catch{}if(ok)sel.removeAllRanges()
 }
 $('.notice').textContent=t(ok?'copied':'select');
};
let model=null,driving=false,position=0,keys=false;
const pins=$$('[data-stop]');
function showStop(n){
 position=n;
 const item=projects[n];$('.selectedProject').href='#project/'+item.id;
 $('.selectedProject small').textContent=fmt(n+1)+' / 06';$('.selectedProject b').textContent=item[lang];
 $('.selectedProject img').src=thumbs[n].src;
 pins.forEach((el,i)=>{el.title=projects[i][lang];el.setAttribute('aria-label',fmt(i+1)+' '+projects[i][lang]);el.setAttribute('aria-pressed',String(i===n))});
}
function selectStop(i){const n=(i%6+6)%6;if(model)model.choose(n);else showStop(n);driveCopy()}
function enterMap(start=0){
 driving=true;root.classList.add('driving');$('#mapUI').hidden=false;$('.pins').hidden=false;
 $('.intro').inert=true;$('.edge').inert=true;
 showStop(start);model?.mode(true,start);driveCopy();$('#world3d').tabIndex=-1;$('#world3d').focus({preventScroll:true});
 scrollTo(0,0)
}
function leaveMap(){
 if(!driving)return;
 driving=false;keys=false;root.classList.remove('driving');$('#mapUI').hidden=true;$('.pins').hidden=true;
 $('.intro').inert=false;$('.edge').inert=false;
 model?.mode(false);driveCopy();$('#drive').focus({preventScroll:true})
}
$('#drive').onclick=()=>navigate('#drive');$('#exit').onclick=()=>navigate('#home');
$('#homeCam').onclick=()=>model?.reset();
pins.forEach((el,i)=>el.onclick=()=>{selectStop(i);$('#world3d').focus({preventScroll:true})});
$('.prev').onclick=()=>{selectStop(position-1);$('#world3d').focus({preventScroll:true})};$('.forward').onclick=()=>{selectStop(position+1);$('#world3d').focus({preventScroll:true})};
const direction=key=>({arrowright:'right',arrowleft:'left',arrowup:'up',arrowdown:'down',w:'up',a:'left',s:'down',d:'right'})[key.toLowerCase()];
function driveCopy(){
 const atlas=root.classList.contains('atlas');
 $('#atlas span').textContent=t(atlas?'ride':'atlas');
 label($('#world3d'),driving?'driveCanvas':'drag');
}
function mapToggle(){model?.atlas();driveCopy();$('#world3d').focus({preventScroll:true})}
$('#atlas').onclick=mapToggle;
addEventListener('keydown',e=>{
 if(!driving||dialog.open||document.getElementById("launch").open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){e.preventDefault();if(root.classList.contains('atlas'))mapToggle();else navigate('#home');return}
 if(e.key.toLowerCase()==='m'){e.preventDefault();if(!e.repeat)mapToggle();return}
 const dir=direction(e.key);
 if(dir){e.preventDefault();if(e.repeat)return;keys=true;if(model){model.steer(dir);driveCopy()}else selectStop(position+(['right','up'].includes(dir)?1:-1));return}
 if(e.key==='Enter'&&(e.target===document.body||e.target===$('#world3d'))){e.preventDefault();navigate($('.selectedProject').hash)}
});
addEventListener('keyup',e=>{const d=direction(e.key);if(d&&driving)model?.steer(d,false)});
for(const b of document.querySelectorAll('.pilot button')){
 const d=b.dataset.move;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');model?.steer(d);driveCopy()};
 b.onlostpointercapture=()=>{b.classList.remove('held');model?.steer(d,false)};
}
function initScene(){
 try{
  model=window.initIsland?.({lang:()=>lang,image:i=>thumbs[i],name:i=>projects[i][lang],select:showStop,start:i=>{position=i;navigate('#drive')},open:i=>navigate('#project/'+projects[i].id)});
  if(model){root.classList.add('rendered');thumbs.forEach(im=>im.addEventListener('load',()=>driving&&model.paint()));}else root.classList.add('lite')
 }catch(err){console.warn('3D preview unavailable',err);root.classList.add('lite')}
}
function sync(){
 if(active){
  const full=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  $('.progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/full))+')';return;
 }
 syncGallery();
 const y=scrollY+innerHeight*.35;
 const current=y>=$('#about').offsetTop||scrollY+innerHeight>=document.documentElement.scrollHeight-2?'about':y>=$('#work').offsetTop?'work':'home';
 $('.top').classList.toggle('solid',scrollY>14);
 if(selected===current)return;
 selected=current;
 $$('nav a,#mobileNav a').forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function resizeCase(on){
 zoom=on;$('#case').classList.toggle('enlarged',on);
 $('#resize use').setAttribute('href',on?'#shrink':'#zoom');
 $('#resize').setAttribute('aria-pressed',String(on));label($('#resize'),on?'shrink':'enlarge');
}
$('#resize').onclick=()=>{
 const y=$('#images').getBoundingClientRect(),mid=innerHeight*.5;
 const relative=Math.max(0,(mid-y.top)/y.height);
 resizeCase(!zoom);
 const paper=$('.paper');
 paper.scrollLeft=(paper.scrollWidth-paper.clientWidth)/2;
 scrollTo(0,$('#images').getBoundingClientRect().top+scrollY+$('#images').offsetHeight*relative-mid);
 sync();
};
const sectionIds=['home','work','about'];
history.scrollRestoration='manual';
function route(animate=false,restore=false){
 const key=location.hash.slice(1)||'home';
 const dest=projects.find(p=>key==='project/'+p.id);
 const was=active;if(driving)leaveMap();
 if(dialog.open)dialog.close();
 toggleMenu(false);
 active=dest||null;
 $('#main').hidden=!!dest;$('#case').hidden=!dest;
 if(dest){
  resizeCase(false);
  const items=dest.pages.map((no,i)=>{
   const im=new Image();im.width=1920;im.height=heights[no]||1080;
   im.loading=i===0?'eager':'lazy';
   im.src=asset('works/'+fmt(no)+(no==='una'?'.png':'.webp'));
   return im;
  });
  $('#images').replaceChildren(...items);
  $('#live').hidden=$('#visitMobile').hidden=dest.id!=='una';
  if(dest.id==='una'){const link=document.createElement('a');link.href=$('#live').href;link.target='_blank';link.rel='noopener';link.append(items[0]);$('#images').replaceChildren(link)}
  renderText();
  $('#current').focus({preventScroll:true});
  if(restore&&history.state?.zoom)resizeCase(true);
  $('.paper').scrollLeft=restore?history.state?.x||0:0;
  scrollTo(0,restore?history.state?.y||0:0);
 }else{
  $('#images').replaceChildren();
  renderText();
  if(key==='drive'){enterMap(history.state?.stop??position);sync();return}
  const target=sectionIds.includes(key)?key:'home';
  const from=history.state?.from;
  const card=from&&$('.project[data-id="'+from+'"]');
  if(card&&was&&target!=='drive')choose(projects.findIndex(p=>p.id===from),true);
  if(restore&&history.state?.y!=null){scrollTo(0,history.state.y)}
  else if(card&&target==='work'&&was){work.scrollIntoView({block:'start'})}
  else $('#'+target).scrollIntoView({behavior:animate&&!was&&!reduced.matches?'smooth':'instant',block:'start'});
  if(card&&was)card.focus({preventScroll:true});
 }
 sync();
}
function navigate(hash){
 const back=active&&hash==='#work';
 const state={...history.state,stop:position,y:scrollY,x:$('.paper').scrollLeft,zoom:!!active&&zoom};
 if(!active&&hash.startsWith('#project/'))state.from=hash.split('/')[1];
 history.replaceState(state,'',location.href);
 const toProject=hash.startsWith('#project/');
 const viaMap=driving||(active&&history.state?.via==='map');
 const nextState=toProject&&viaMap?{via:'map',stop:position}:hash==='#drive'?{stop:active?.i??position}:back?{from:active.id}:{};
 if(hash!==location.hash)history.pushState(nextState,'',hash);
 route(true);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(e.defaultPrevented||!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
 e.preventDefault();navigate(a.hash);
});
addEventListener('popstate',()=>route(false,true));
addEventListener('scroll',sync,{passive:true});
addEventListener('resize',()=>{if(driving)renderText();if(innerWidth>800&&!$('#mobileNav').hidden)toggleMenu(false);sync()});
addEventListener('keydown',e=>{
 if(e.key!=='Escape'||dialog.open)return;
 if(e.defaultPrevented)return;if(!$('#mobileNav').hidden){toggleMenu(false);$('#hamb').focus()}else if(active){if(zoom)$('#resize').click();else navigate('#work')}
});
// The pass hangs from the top edge. Dragging moves the pendulum, tapping flips the card.
function attachPass(){
 const holder=$('.portrait'),arm=$('.lanyard'),card=$('.pass');
 const front=$('.passPhoto'),back=$('.passTools');
 let length=1,minAngle=-13,maxAngle=13,angle=0,velocity=0,frame=0,time=0,grab=null,skipTap=false;
 const limit=(v,max)=>Math.max(-max,Math.min(max,v));
 function measure(){
  const box=holder.getBoundingClientRect(),top=box.top-$('#about').getBoundingClientRect().top;
  // Keep the lower corners and the pen stroke clear of the bio and screen edges.
  const edge=matchMedia('(max-width:800px)').matches?document.documentElement.clientWidth:$('.profile').getBoundingClientRect().left;
  const arc=gap=>Math.asin(Math.min(.36,Math.max(0,gap-9)/(top+box.height)))*180/Math.PI;
  minAngle=Math.max(-13,Math.min(-1.2,4.5-arc(edge-box.right-box.width*.07)));
  maxAngle=Math.min(13,4.5+arc(box.left));
  present();
  length=Math.max(1,top+holder.clientHeight*.53);
  arm.style.setProperty('--pin',-top+'px');
 }
 function present(){
  angle=Math.max(minAngle,Math.min(maxAngle,angle));
  arm.style.setProperty('--swing',(-4.5+angle)+'deg');
 }
 function settle(now){
  frame=0;
  if(grab||document.hidden||reduced.matches)return;
  const dt=Math.min(.042,(now-time)/1000);
  time=now;
  // Small-angle pendulum, with damping for a short, bounded swing on release.
  velocity+=(-angle*118-velocity*8.5)*dt;
  angle=limit(angle+velocity*dt,14);
  if(Math.abs(angle)<.035&&Math.abs(velocity)<.2){angle=velocity=0}
  else frame=requestAnimationFrame(settle);
  present();
 }
 function swing(kick=0){
  if(reduced.matches||document.hidden||grab)return;
  velocity+=kick;
  if(!frame){time=performance.now();frame=requestAnimationFrame(settle)}
 }
 function reset(){
  cancelAnimationFrame(frame);frame=0;grab=null;angle=velocity=0;present();
 }
 if(window.ResizeObserver){
  const observer=new ResizeObserver(measure);observer.observe($('#about'));observer.observe(holder);
 }
 addEventListener('resize',measure);measure();
 document.addEventListener('visibilitychange',reset);
 reduced.addEventListener('change',reset);
 card.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!e.buttons&&!frame)swing(e.clientX<holder.getBoundingClientRect().left+holder.clientWidth/2?-17:17);
 });
 card.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  skipTap=false;
  if(reduced.matches)return;
  cancelAnimationFrame(frame);frame=0;
  grab={id:e.pointerId,x:e.clientX,start:angle,t:performance.now()};
  velocity=0;card.setPointerCapture(e.pointerId);
 });
 card.addEventListener('pointermove',e=>{
  if(grab?.id!==e.pointerId)return;
  const dx=e.clientX-grab.x;
  if(!skipTap&&Math.abs(dx)<5)return;
  skipTap=true;
  const now=performance.now(),prev=angle;
  angle=limit(grab.start-Math.atan(dx/length)*180/Math.PI,13);
  velocity=limit((angle-prev)*1000/Math.max(8,now-grab.t),65);
  grab.t=now;present();
 });
 function release(e){
  if(grab?.id!==e.pointerId)return;
  if(performance.now()-grab.t>75)velocity=0;
  grab=null;swing();
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(type,release);
 card.addEventListener('click',e=>{
  if(skipTap&&e.detail){skipTap=false;return}
  const show=card.getAttribute('aria-pressed')!=='true';
  card.setAttribute('aria-pressed',String(show));
  front.setAttribute('aria-hidden',String(show));back.setAttribute('aria-hidden',String(!show));
  if(show)card.setAttribute('aria-describedby','passInfo');else card.removeAttribute('aria-describedby');
  swing(show?-21:21);
 });
}
// Place the cursor in the topmost dialog when one is open. Only the trail lags behind.
function attachPointer(){
 const orb=$('#planetPointer'),dots=$$('.comet i'),dialogs=$$('dialog');
 const fine=matchMedia('(any-hover: hover) and (any-pointer: fine) and (forced-colors: none)');
 let x=0,y=0,frame=0,last=0,updated=0;
 const trail=dots.map(()=>({x:0,y:0}));
 function layer(){
  const destination=dialogs.find(d=>d.open)||document.body;
  if(orb.parentNode!==destination)destination.appendChild(orb);
 }
 const modalObserver=new MutationObserver(layer);
 dialogs.forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}));
 layer();
 function hide(){
  root.classList.remove('orbPointer');orb.hidden=true;orb.classList.remove('flying','press','over');
  cancelAnimationFrame(frame);frame=0;last=0;
  for(const dot of dots)dot.style.opacity=0;
 }
 function glow(now){
  frame=0;
  const age=now-updated,dt=Math.min(50,Math.max(1,now-last));last=now;
  if(age>105)orb.classList.remove('flying');
  if(!reduced.matches){
   const follow=1-Math.exp(-dt/18);
   let px=x,py=y;
   for(let i=0;i<trail.length;i++){
    const pt=trail[i],dot=dots[i];
    pt.x+=(px-pt.x)*follow;pt.y+=(py-pt.y)*follow;
    const dx=pt.x-x+12,dy=pt.y-y+12;
    const intensity=clamp((Math.hypot(dx-12,dy-12)-6)/12)*clamp(1-age/260);
    dot.style.opacity=String(intensity*(1-i*.082));
    dot.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+(1.18-.088*i)+')';
    px=pt.x;py=pt.y;
   }
  }
  if(age<(reduced.matches?115:270))frame=requestAnimationFrame(glow);
 }
 function move(e){
  if(e.pointerType!=='mouse'||!fine.matches){if(!orb.hidden)hide();return}
  const now=performance.now(),first=orb.hidden;
  if(first||now-updated>300||Math.hypot(e.clientX-x,e.clientY-y)>155){
   trail.forEach(pt=>{pt.x=e.clientX;pt.y=e.clientY});
   last=now-16;
  }
  if(first){layer();orb.hidden=false;root.classList.add('orbPointer')}
  x=e.clientX;y=e.clientY;updated=now;
  orb.style.transform='translate3d('+x+'px,'+y+'px,0)';
  orb.classList.add('flying');
  orb.classList.toggle('over',!!e.target.closest?.('a,button,#world3d'));
  orb.classList.toggle('press',!!e.buttons);
  if(!frame)frame=requestAnimationFrame(glow);
 }
 for(const type of ['pointermove','pointerdown','pointerup'])document.addEventListener(type,move,{capture:true,passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType==='mouse')hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Tab')hide()});
 document.addEventListener('pointercancel',hide);document.addEventListener('visibilitychange',hide);
 addEventListener('blur',hide);addEventListener('pagehide',hide);
 fine.addEventListener('change',hide);reduced.addEventListener('change',hide);
}
attachPass();attachPointer();
renderGallery();initScene();route();window.meridian?.ready(thumbs);
document.fonts.ready.then(()=>{if(!active&&['#work','#about'].includes(location.hash)&&!history.state?.y)$(location.hash).scrollIntoView({block:'start'});sync()});
})();

