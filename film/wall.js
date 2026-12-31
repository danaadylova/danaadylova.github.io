/* The film wall. Reads film-data.js (every folder and photo) and choices.js (removed photos and cover photos). */
const COLORS=[['#2f2e2a','#ece5d3'],['#86503c','#f7ecdd'],['#59654b','#f2ecdc'],['#d8d1c1','#1d1a14'],['#b07a52','#1a0f07'],['#75869f','#0e1218'],['#cdbf98','#1d190f'],['#5b4558','#f4e9ea'],['#9aa58c','#14180f'],['#c2974a','#1c1304']];
const TABS=[10,50,22,44,14,30,8];          // tab heights, in % from the top
const SLIM=46,LEAST=150,TIGHT=100;         // px: closed folder beside an open one; narrowest folder at rest; narrowest while another is hovered
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e&&a!=='style'?e[a]=v:e.setAttribute(a,v);e.append(...k);return e};
const btn=(textContent,onclick,className='',label)=>{const b=el('button',{type:'button',textContent,onclick,className});if(label)b.setAttribute('aria-label',label);return b};
const count=k=>k+(k===1?' photo':' photos'),clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const still=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:760px),(max-height:500px)'),phone=()=>small.matches;
const CH=window.CHOICES||{},wall=document.getElementById('wall');
const mine=f=>CH[f.id]||={},gone=f=>new Set(mine(f).removed||[]);
const N=(window.FILM||[]).length;
/* colors and tabs are counted from the oldest folder, so a new folder at the front never changes the others */
const F=(window.FILM||[]).map((f,i)=>{const o=N-1-i;return{...f,all:f.photos,c:COLORS[o%COLORS.length][0],t:COLORS[o%COLORS.length][1],y:TABS[o%TABS.length]}});
const API=window.FILM_API||'https://unraveled.danaadylova.com/site/film';
const src=(f,d,p)=>(f.base||'')+d+'/'+p[0];
const refresh=f=>{const g=gone(f);f.photos=f.all.filter(p=>!g.has(p[0]))};F.forEach(refresh);
const face=f=>{const m=mine(f),has=n=>f.photos.find(p=>p[0]===n);return has(m.cover)||has(f.cover?.[0])||f.photos[0]};
const spot=f=>{const m=mine(f);return m.spot&&face(f)?.[0]===m.cover?m.spot:[.5,.5]};
const label=(f,p)=>p[3]||`${f.name}, photo ${f.photos.indexOf(p)+1} of ${f.photos.length}`;

/* fills a w by h window with a photo, keeping the chosen spot in the middle */
function fit(im,p,[x,y],w,h){const r=p[1]/p[2],ih=Math.max(h,w/r),iw=ih*r;im.style.width=iw+'px';im.style.height=ih+'px';im.style.transform=`translate(${clamp(w/2-x*iw,w-iw,0)}px,${clamp(h/2-y*ih,h-ih,0)}px)`}

const LOCK='<span class="lock"><svg viewBox="0 0 48 56" aria-hidden="true"><path d="M12 25V16a12 12 0 0 1 24 0v9" fill="none" stroke="currentColor" stroke-width="5"/><rect x="4" y="24" width="40" height="29" rx="5" fill="currentColor"/></svg><b>Password needed</b></span>';
/* ---------- build ---------- */
let open=null,hover=-1,edit=false,s=0,canEdit=false,mayEdit=['file:','http:'].includes(location.protocol);
const sum=el('span',{className:'b'}),cover=el('button',{className:'cover stock',onclick:()=>set(null)},el('span',{className:'a wide',textContent:'My film'}),sum);
cover.setAttribute('aria-label','My film, all folders');wall.append(cover);
const home=el('a',{className:'home',href:'https://danaadylova.com/',draggable:false,textContent:'\u2190 ~/dana'});home.setAttribute('aria-label','Back to danaadylova.com');wall.append(home);
const S=F.map((f,i)=>{
  const im=el('img',{alt:'',draggable:false}),peek=el('div',{className:'peek'},im,el('span',{className:'hint',textContent:'Tap again to open'}));if(f.locked)peek.insertAdjacentHTML('beforeend',LOCK);
  const edge=el('button',{className:'edge'},peek,el('div',{className:'card stock'},el('span',{className:'nm',textContent:f.name}),el('span',{className:'dt',textContent:f.date}),el('div',{className:'tab stock'},el('span',{textContent:f.name}))));
  const info=el('p'),grid=el('div'),inside=el('div',{className:'inside'},el('header',{},el('h2',{textContent:f.name}),info),grid);
  const e=el('section',{className:'fold'+(f.locked?' locked':'')},inside,edge);e.style.cssText=`--c:${f.c};--t:${f.t};--y:${f.y}%;--x:${Math.round((f.y-8)/42*100)}%;z-index:${i+1}`;
  /* touch: the first tap shows a bigger picture, the second opens the folder */
  edge.onclick=ev=>{if(dragged)return;if(!f.locked&&!open&&hover!==i&&ev.detail&&(phone()||touch)){if(phone())grow(i);else{hover=i;byKey=true;run()}return flick(i)}if(phone())flick(i);set(open===f.id?null:f.id)};
  edge.onpointerenter=ev=>{if(phone()&&!open&&ev.pointerType==='mouse')flick(i)};
  edge.onfocus=()=>{if(edge.matches(':focus-visible')&&!open&&!phone()){reveal(i);if(hover!==i)flick(i);hover=i;byKey=true;run()}};edge.onblur=()=>{byKey=false;if(hover===i&&!inWall){hover=-1;run()}};
  wall.append(e);return{f,i,e,im,peek,edge,info,grid,inside,x:0,w:0,cells:new Map()}});
function facts(){sum.textContent=`${F.at(-1)?.date.slice(0,4)||''} to ${F[0]?.date.slice(-4)||''}, ${count(F.reduce((a,f)=>a+f.photos.length,0))}`;
  S.forEach(o=>{const p=face(o.f),t=o.f.locked?`${o.f.date}, password needed`:`${o.f.date}, ${count(o.f.photos.length)}`;o.info.textContent=t;o.edge.setAttribute('aria-label',`${o.f.name}, ${t}`);o.im.hidden=!p;if(p){const u=src(o.f,'photos',p);if(o.im.getAttribute('src')!==u)o.im.src=u}})}

/* ---------- where every folder goes ---------- */
let coverW=128,peekH=0;
const space=()=>{const v=innerWidth-128,w=Math.max(v/N,LEAST);return{v,w,max:Math.max(0,N*w-v)}};
function goal(){
  const k=F.findIndex(f=>f.id===open);
  if(k>=0){const v=innerWidth-SLIM,m=Math.min(N-1,v>1100?8:v>850?6:4),H=v-m*SLIM,L=N>1?Math.round(k/(N-1)*m)*SLIM:0;
    return{cover:SLIM,H,at:i=>i<k?[L-(k-i)*SLIM,SLIM]:i===k?[L,H]:[L+H+(i-k-1)*SLIM,SLIM]}}
  const{v,w,max}=space();s=clamp(s,0,max);
  if(hover<0)return{cover:128,at:i=>[i*w-s,w]};
  /* the hovered folder grows around the pointer; the ones beside it squeeze, and any that no longer fit slide off the sides */
  const h=hover,room=v-(N-1)*TIGHT,p=face(F[h]),wide=p?50+peekH*p[1]/p[2]:0;
  const H=Math.max(w,Math.min(clamp(room,v*.46,v*.62),Math.max(wide,v*.34))),L=clamp((h*w-s)/(v-w),0,1)*(v-H);
  const a=h?Math.max(TIGHT,L/h):0,b=h<N-1?Math.max(TIGHT,(v-L-H)/(N-1-h)):0;
  return{cover:128,at:i=>i<h?[L-(h-i)*a,a]:i===h?[L,H]:[L+H+(i-h-1)*b,b]}}
let raf=0,last=0;
function draw(){cover.style.width=coverW+'px';for(const o of S){const seen=coverW+o.x<innerWidth+60&&o.x+o.w>-60;o.e.style.visibility=seen?'':'hidden';if(!seen)continue;
  o.e.style.transform=`translateX(${coverW+o.x}px)`;o.e.style.width=o.w+'px';const p=face(o.f);if(p&&o.f.id!==open)fit(o.im,p,spot(o.f),Math.max(1,o.w-50),peekH)}}
const paint=o=>{const p=face(o.f);if(p&&o.peek.clientWidth)fit(o.im,p,spot(o.f),o.peek.clientWidth,o.peek.clientHeight)};
const watch=new ResizeObserver(L=>{if(phone()&&!open)L.forEach(x=>paint(S.find(o=>o.peek===x.target)))});S.forEach(o=>watch.observe(o.peek));
const tall=o=>{const p=face(o.f);return p?30+Math.max(170,Math.min(innerWidth*p[2]/p[1],innerHeight*.66)):196};
/* phones: grows one folder in the list and glides it fully into view */
let growing=false;
function grow(i){hover=i;growing=true;clearTimeout(grow.t);grow.t=setTimeout(()=>growing=false,480);const e=S[i].e,a=e.getBoundingClientRect().top,h=tall(S[i]),b=clamp(a,Math.min(50,innerHeight-h-12),Math.max(50,innerHeight-h-12)),t0=performance.now();run();
  const go=t=>{if(hover!==i||open||!phone())return;const k=still.matches?1:Math.min(1,(t-t0)/380),z=1-(1-k)**3;scrollBy({top:e.getBoundingClientRect().top-(a+(b-a)*z),behavior:'instant'});if(k<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
function run(snap){if(phone()){cancelAnimationFrame(raf);raf=0;S.forEach(o=>{const up=!open&&o.i===hover;o.e.style.visibility='';o.e.classList.toggle('up',up);o.e.style.setProperty('--fh',(up?tall(o):196)+'px');paint(o)});buttons();return}
  peekH=innerHeight-44;if(snap===true||still.matches){const g=goal();coverW=g.cover;S.forEach(o=>[o.x,o.w]=g.at(o.i));draw();buttons();return}
  if(!raf){last=performance.now();raf=requestAnimationFrame(step)}buttons()}
function step(t){const g=goal(),k=1-Math.exp(-Math.min(t-last,50)/(open?105:85));last=t;let far=Math.abs(g.cover-coverW);coverW+=(g.cover-coverW)*k;
  for(const o of S){const[x,w]=g.at(o.i);far=Math.max(far,Math.abs(x-o.x),Math.abs(w-o.w));o.x+=(x-o.x)*k;o.w+=(w-o.w)*k}
  if(far<.4){coverW=g.cover;S.forEach(o=>[o.x,o.w]=g.at(o.i));raf=0;if(hover>=0&&!byKey)look()}else raf=requestAnimationFrame(step);draw()}
function reveal(i){const{v,w,max}=space();s=clamp(s,Math.min((i+1)*w-v+w*.6,max),Math.max(0,i*w-w*.6))}

/* ---------- sound: a soft flick of card, made here rather than played from a file ---------- */
let audio=null,noise=null,lastFlick=0,sound=true;try{sound=localStorage.getItem('film-sound')!=='off'}catch{}
function voice(ac,out,at,i){if(!noise||noise.sampleRate!==ac.sampleRate){noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noise.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1}
  const hit=(t,len,from,to,vol)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type='bandpass';b.Q.value=.9;b.frequency.setValueAtTime(from,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.05,len+.02)};
  const tone=1+((i*3)%7-3)*.045;hit(at,.075,2600*tone,1100*tone,.4);hit(at+.03,.045,3800*tone,2400*tone,.22);hit(at,.05,240*tone,130*tone,.42)}
function flick(i,soft){const t=performance.now();if(!sound||!audio||t-lastFlick<45)return;lastFlick=t;
  const play=()=>{let out=audio.destination;if(soft){out=audio.createGain();out.gain.value=.5;out.connect(audio.destination)}voice(audio,out,audio.currentTime+.002,i)};
  /* on a phone the very first tap also wakes the sound up, which takes a moment */
  if(audio.state==='running')play();else audio.resume().then(()=>{if(performance.now()-t<400)play()}).catch(()=>{})}
/* phones have no hover, so the flick plays as each folder scrolls past the middle of the screen */
let mid=-1;addEventListener('scroll',()=>{if(!phone()||open)return;const y=innerHeight*.45,i=S.findIndex(o=>{const r=o.e.getBoundingClientRect();return r.top<=y&&r.bottom>y});if(i===mid)return;const was=mid;mid=i;if(was>=0&&i>=0&&!growing)flick(i,true)},{passive:true});
/* browsers stay silent until the first click, tap or key press */
const wake=()=>{if(!sound)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')audio.resume()}catch{}};
for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,wake,true);

/* ---------- hover, wheel, drag ---------- */
let touch=false,byKey=false,px=0,inWall=false,idle=0,drag=null,dragged=false;
const under=()=>S.findIndex(o=>px>=coverW+o.x&&px<coverW+o.x+o.w);
const look=()=>{if(open||drag||phone())return;const h=inWall&&px>=coverW?under():-1;if(h!==hover){hover=h;if(h>=0)flick(h);run()}};
const glide=d=>{s=clamp(s+d,0,space().max);hover=-1;byKey=false;run();clearTimeout(idle);idle=setTimeout(look,260)};
wall.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!drag)return;px=e.clientX;inWall=e.pointerType!=='touch';
  if(drag){const d=e.clientX-drag.x;if(!drag.on&&Math.abs(d)>7){drag.on=dragged=true;hover=-1;wall.classList.add('drag');wall.setPointerCapture(e.pointerId)}
    if(drag.on){const t=performance.now();drag.v=.7*drag.v+.3*((drag.px-e.clientX)/Math.max(1,t-drag.t));drag.px=e.clientX;drag.t=t;s=clamp(drag.s-d,0,space().max);run()}return}
  byKey=false;clearTimeout(idle);look()});
wall.addEventListener('pointerleave',e=>{inWall=false;if(e.pointerType!=='touch')look()});
wall.addEventListener('pointerdown',e=>{dragged=false;touch=e.pointerType==='touch';if(!open&&!phone()&&e.button===0&&space().max>0)drag={x:e.clientX,px:e.clientX,t:performance.now(),s,v:0,on:false}});
const drop=()=>{if(!drag)return;const d=drag;drag=null;wall.classList.remove('drag');if(d.on){glide(performance.now()-d.t<80?d.v*260:0);setTimeout(()=>dragged=false)}};
wall.addEventListener('pointerup',drop);wall.addEventListener('pointercancel',drop);
wall.addEventListener('wheel',e=>{if(open||phone()||e.ctrlKey||!space().max)return;e.preventDefault();glide((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?18:1))},{passive:false});

/* ---------- open a folder ---------- */
const cur=()=>S.find(o=>o.f.id===open);
const PENCIL='<svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M58 3C30 0 4 14 3 47c-1 34 22 50 49 50 28 0 46-20 45-50C96 18 74 4 40 6"/><path d="M52 6C24 6 7 22 6 50c0 27 18 45 46 45"/></svg>';
const CROSS='<svg class="cross" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 10C34 36 64 62 93 91"/><path d="M91 7C66 33 36 62 9 93"/></svg>';
function cell(o,p){const{f}=o,out=gone(f).has(p[0]);let c=o.cells.get(p[0]);
  if(!c){const im=el('img',{loading:'lazy',decoding:'async',src:src(f,'small',p)});c=el('div',{className:'cell'},el('button',{className:'pic',onclick:()=>big(f,p)},im));c.style.aspectRatio=`${p[1]}/${p[2]}`;o.cells.set(p[0],c)}
  const now=!out&&face(f)===p;c.querySelector('img').alt=out?'Removed photo':label(f,p);c.querySelector('.pic').disabled=out;c.classList.toggle('out',out);
  c.querySelectorAll('.acts,svg').forEach(x=>x.remove());if(now)c.insertAdjacentHTML('beforeend',PENCIL);if(out)c.insertAdjacentHTML('beforeend',CROSS);
  if(out)c.append(el('div',{className:'acts'},btn('Put back',()=>putBack(f,p),'solid')));
  else if(edit)c.append(el('div',{className:'acts'},btn('Cover',()=>frame(f,p),now?'solid now':'solid',now?'Move the cover':'Make this the cover'),btn('Remove',()=>remove(f,p),'solid')));
  return c}
/* cuts the photos into strips of 3 to 5, in order, keeping the strips close to a few set lengths so none runs very long */
function cut(L){const n=L.length,h=L.map(p=>p[2]/p[1]);if(n<6)return n?[L]:[];const want=[3.5,2.7,3.9,3.1,2.4],best=Array(n+1).fill(1e9),from=[];best[0]=0;
  for(let i=0;i<n;i++)if(best[i]<1e9)for(let k=3,t=h[i]+h[i+1];k<=5&&i+k<=n;k++){t+=h[i+k-1];const c=best[i]+(t-want[(i*7)%5])**2;if(c<best[i+k]){best[i+k]=c;from[i+k]=i}}
  const out=[];for(let i=n;i>0;i=from[i])out.unshift(L.slice(from[i],i));return out}
function fill(fresh){const o=cur();if(!o)return;const{f,grid}=o,out=[],g=gone(f);if(!phone())o.inside.style.width=goal().H-SLIM+'px';
  /* while editing, removed photos keep their place, so the strips don't jump around; Done closes the gaps */
  if(!edit||!o.sheet||f.photos.some(p=>!o.sheet.includes(p)))o.sheet=[...f.photos];
  const cs=getComputedStyle(o.inside),W=o.inside.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const cols=W<560?2:W<800?3:W<1180?4:W<1500?5:6,gap=phone()?12:Math.round(W*.026),sw=Math.floor((W-gap*(cols-1))/cols),m=phone()?15:25,pw=sw-2*m;
  const tops=Array.from({length:cols},(_,i)=>[0,46,14,70,28,56][i]*(phone()?.5:1)),sheet=el('div',{className:'sheet'});let no=0;
  cut(o.sheet).forEach((q,k)=>{const c=k<cols?k:tops.indexOf(Math.min(...tops)),s=el('div',{className:'strip'},...q.map(p=>{const x=cell(o,p),h=Math.round(pw*p[2]/p[1]);x.style.height=h+'px';x.dataset.no=++no;x.dataset.nm=f.name.length*8.7+4<h*.96?f.name:'';return x}));
    s.style.cssText=`left:${c*(sw+gap)}px;top:${tops[c]}px;width:${sw}px;--m:${m}px;--d:${Math.min(k,9)*45}ms`;tops[c]+=q.reduce((a,p)=>a+Math.round(pw*p[2]/p[1])+9,0)+19+[44,70,54,84][k%4]*(phone()?.5:1);sheet.append(s)});
  sheet.style.height=Math.max(...tops)+'px';sheet.classList.toggle('fresh',fresh===true);out.push(sheet);
  if(!o.sheet.length)out.push(el('p',{textContent:'No photos in this folder.'}));
  const r=f.all.filter(p=>g.has(p[0])&&!o.sheet.includes(p));
  if(edit&&r.length)out.push(el('section',{className:'gone'},el('h3',{textContent:`Removed earlier, ${count(r.length)}`}),el('p',{textContent:'These don\u2019t show on the page. The files are still here.'}),el('div',{},...r.map(p=>el('figure',{},el('img',{src:src(f,'small',p),alt:'Removed photo',loading:'lazy'}),btn('Put back',()=>putBack(f,p),'solid'))))));
  const top=o.inside.scrollTop;grid.replaceChildren(...out);o.inside.scrollTop=top}
/* ---------- locked folders: their photos come from the server once the password is right ---------- */
function unlock(list){for(const g of list){const o=S.find(x=>x.f.id===g.id);if(!o)continue;const f=o.f;f.all=g.photos;f.cover=g.cover;f.locked=false;f.base=API+'/photo/';if(g.choice)CH[f.id]=g.choice;refresh(f);o.e.classList.remove('locked');o.peek.querySelector('.lock')?.remove()}facts();run()}
function ask(id){if(document.querySelector('dialog[open]'))return;const f=F.find(x=>x.id===id),box=el('input',{type:'password',name:'password',required:true,autocomplete:'current-password'}),bad=el('p',{className:'bad'}),go=el('button',{type:'submit',className:'solid',textContent:'Open'});box.setAttribute('aria-label','Password');bad.setAttribute('role','alert');
  const form=el('form',{},box,go),d=el('dialog',{className:'note pass'},el('h2',{textContent:f.name}),el('p',{textContent:'This folder is for family and friends. Ask me if you don\u2019t have the password.'}),form,bad,btn('Not now',()=>d.close(),'quiet'));
  form.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;go.disabled=true;go.textContent='Opening';bad.textContent='';let say='Couldn\u2019t reach the photos. Try again in a minute.';
    try{const r=await fetch(API+'/unlock',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:box.value})}),x=await r.json();
      if(r.ok){unlock(x.folders);d.close();set(id);return}if(x.detail?.message)say=x.detail.message}catch{}
    go.disabled=false;go.textContent='Open';bad.textContent=say;box.select()};
  d.onclose=()=>d.remove();d.addEventListener('keydown',e=>e.stopPropagation());document.body.append(d);d.showModal();box.focus()}
function set(id,push=true){if(id&&F.find(f=>f.id===id).locked)return ask(id);const was=cur();open=id;hover=-1;const o=cur();wall.classList.toggle('has',!!o);S.forEach(x=>{x.e.classList.toggle('open',x===o);x.edge.setAttribute('aria-expanded',x===o)});
  if(was&&was!==o)setTimeout(()=>{if(cur()!==was){was.grid.replaceChildren();was.cells.clear();was.sheet=null}},450);
  if(o){reveal(o.i);o.sheet=null;fill(true);o.inside.scrollTop=0;if(phone())scrollTo(0,0)}else if(was&&phone())was.e.scrollIntoView({block:'center'});
  if(push)history.pushState({},'',id?'#'+id:location.pathname+location.search);run()}
const fromHash=()=>{const h=location.hash.slice(1);return F.some(f=>f.id===h)?h:null};
const move=d=>{if(open){const n=S[cur().i+d];if(n){if(phone())flick(n.i);set(n.f.id)}}else glide(d*space().v*.7)};

/* ---------- large photo ---------- */
const big=(()=>{let f,p;const im=el('img',{alt:'',draggable:false}),neg=el('button',{type:'button',className:'neg',onclick:()=>{if(!swiped)d.close()}},im,el('span',{className:'holes'}),el('span',{className:'holes'})),room=el('div',{className:'room',onclick:e=>{if(e.target===room&&!swiped)d.close()}},neg),c=el('span'),go=k=>{const L=f.photos;p=L[(L.indexOf(p)+k+L.length)%L.length];show()};
  const mk=btn('Make cover',()=>{d.close();frame(f,p)}),rm=btn('Remove',()=>out());
  /* the photo sits in a piece of film: holes along its long sides, as on a real roll */
  const size=()=>{if(!p)return;const wide=p[1]>=p[2],m=phone()?26:42,e=phone()?9:16,mx=wide?e:m,my=wide?m:e,W=room.clientWidth-2*mx,H=room.clientHeight-2*my,k=Math.min(W/p[1],H/p[2]);
    neg.className='neg '+(wide?'wide-neg':'tall-neg');neg.style.cssText=`padding:${my}px ${mx}px;--m:${m}px`;im.style.width=Math.floor(p[1]*k)+'px';im.style.height=Math.floor(p[2]*k)+'px'};
  let swiped=false,x0=null,y0=0;
  const show=()=>{size();neg.dataset.no=f.photos.indexOf(p)+1;neg.dataset.nm=f.name;neg.setAttribute('aria-label',`${label(f,p)}. Close`);im.src=src(f,'small',p);const full=new Image(),q=p;full.onload=()=>{if(p===q)im.src=full.src};full.src=src(f,'photos',p);im.alt=label(f,p);c.textContent=`${f.photos.indexOf(p)+1} of ${f.photos.length}`;mk.hidden=rm.hidden=!edit};
  const out=()=>{const i=f.photos.indexOf(p),q=p;remove(f,q);if(!f.photos.length)return d.close();p=f.photos[Math.min(i,f.photos.length-1)];show()};
  const d=el('dialog',{className:'big'},room,el('div',{className:'bar'},btn('\u2190',()=>go(-1),'','Previous photo'),c,btn('\u2192',()=>go(1),'','Next photo'),mk,rm,btn('Close',()=>d.close())));d.setAttribute('aria-label','Photo');
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1);if(edit&&(e.key==='Delete'||e.key==='Backspace'))out();e.stopPropagation()});document.body.append(d);
  room.addEventListener('touchstart',e=>{swiped=false;x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
  room.addEventListener('touchmove',e=>{if(e.touches.length>1)x0=null},{passive:true});
  room.addEventListener('touchend',e=>{if(x0===null||(window.visualViewport?.scale||1)>1.05)return;const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(t.clientY-y0)){swiped=true;go(dx<0?1:-1);setTimeout(()=>swiped=false,350)}},{passive:true});
  addEventListener('resize',()=>{if(d.open)size()});
  return(F,P)=>{f=F;p=P;swiped=false;d.showModal();show()}})();

/* ---------- editing (only when opened with "Edit film") ---------- */
const toast=(()=>{const t=el('div',{className:'toast',hidden:true});t.setAttribute('role','status');document.body.append(t);let k;return(m,undo)=>{t.replaceChildren(m,...undo?[btn('Undo',()=>{t.hidden=true;undo()})]:[]);t.hidden=false;const d=document.querySelector('dialog[open]');(d||document.body).append(t);clearTimeout(k);k=setTimeout(()=>t.hidden=true,undo?7000:5000)}})();
let queue=Promise.resolve();
function save(){const body=JSON.stringify(CH);queue=queue.then(async()=>{try{const r=await fetch('/save',{method:'POST',headers:{'Content-Type':'application/json'},body});if(!r.ok)throw 0}catch{toast('Not saved. Open \u201cEdit film\u201d again, then redo your last change.')}})}
function changed(f){refresh(f);facts();fill();run();save()}
function remove(f,p){const m=mine(f);m.removed=[...gone(f),p[0]];changed(f);toast('Photo removed',()=>putBack(f,p))}
function putBack(f,p){const m=mine(f);m.removed=(m.removed||[]).filter(n=>n!==p[0]);changed(f)}
function frame(f,p){let at=face(f)===p?[...spot(f)]:[.5,.5];const im=el('img',{src:src(f,'photos',p),alt:label(f,p),draggable:false}),dot=el('i'),mini=el('img',{src:src(f,'photos',p),alt:''}),slice=el('div',{className:'slice'},mini);
  const paint=()=>{dot.style.left=at[0]*100+'%';dot.style.top=at[1]*100+'%';fit(mini,p,at,slice.clientWidth,slice.clientHeight)};
  const pick=el('button',{type:'button',onclick:e=>{if(!e.detail)return;const b=im.getBoundingClientRect();at=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height].map(v=>Math.round(clamp(v,0,1)*1000)/1000);paint()}},im,dot);pick.setAttribute('aria-label','Choose the middle of the cover. Arrow keys move it.');
  pick.onkeydown=e=>{const k={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(k){e.preventDefault();at=at.map((v,i)=>clamp(v+k[i],0,1));paint()}};
  const d=el('dialog',{className:'frame'},el('h2',{className:'wide',textContent:'Cover photo'}),el('p',{textContent:'Click what should stay in view when the folder is closed. The strip shows how it will look.'}),el('div',{className:'two'},el('div',{className:'whole'},pick),slice),
    el('div',{className:'end'},btn('Cancel',()=>d.close(),'solid now'),btn('Use this cover',()=>{Object.assign(mine(f),{cover:p[0],spot:at});d.close();changed(f);toast('Cover saved')},'solid')));
  d.onclose=()=>d.remove();d.addEventListener('keydown',e=>e.stopPropagation());document.body.append(d);d.showModal();paint()}
function help(){const d=el('dialog',{className:'note'},el('h2',{className:'wide',textContent:'Editing is off'}),el('p',{textContent:'To remove photos or choose covers, open the file \u201cEdit film\u201d in your family-timeline folder.'}),btn('OK',()=>d.close(),'solid'));d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
const left=btn('\u2190',()=>move(-1)),right=btn('\u2192',()=>move(1)),ed=btn('Edit photos',()=>{if(!canEdit)return help();edit=!edit;fill();buttons();if(edit&&!open)toast('Open a folder to choose its photos')});
const snd=btn('',()=>{sound=!sound;try{localStorage.setItem('film-sound',sound?'on':'off')}catch{}buttons();if(sound){wake();setTimeout(()=>flick(3),60)}});
const pill=el('nav',{className:'pill'},btn('All folders',()=>set(null),'all'),left,right,snd,ed);document.body.append(pill);
function buttons(){const{max}=space(),o=cur();left.hidden=right.hidden=!o&&(phone()||!max);left.disabled=o?o.i===0:s<=0;right.disabled=o?o.i===N-1:s>=max-1;left.setAttribute('aria-label',o?'Newer folder':'Newer folders');right.setAttribute('aria-label',o?'Older folder':'Older folders');ed.textContent=edit?'Done':'Edit photos';ed.classList.toggle('on',edit);ed.hidden=!mayEdit||phone()&&!canEdit;snd.hidden=!!o;snd.textContent=sound?'Sound on':'Sound off'}
if(location.protocol==='http:')fetch('/can-edit').then(r=>r.ok&&r.text()).then(t=>{mayEdit=canEdit=t==='yes';buttons()}).catch(()=>{mayEdit=false;buttons()});

let rz=0;addEventListener('resize',()=>{run(true);clearTimeout(rz);rz=setTimeout(()=>{fill();run(true)},120)});
addEventListener('popstate',()=>set(fromHash(),false));
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'&&open){const o=cur();set(null);o.edge.focus({preventScroll:true})}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const d=e.key==='ArrowLeft'?-1:1;e.preventDefault();if(open)return move(d);const i=S.findIndex(o=>o.edge===document.activeElement);S[clamp(i<0?0:i+d,0,N-1)]?.edge.focus({preventScroll:true})}});
facts();run(true);const first=fromHash();
if(F.some(f=>f.locked))fetch(API+'/folders',{credentials:'include'}).then(r=>r.json()).then(x=>{if(x.open)unlock(x.folders)}).catch(()=>{}).then(()=>{if(first&&!open&&S.find(o=>o.f.id===first).f.base!==undefined||first&&F.find(f=>f.id===first).locked)set(first,false)});
if(first&&!F.find(f=>f.id===first).locked)set(first,false),run(true);
