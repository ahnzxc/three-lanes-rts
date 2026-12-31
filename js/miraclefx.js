if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 기적을 쓸 때의 이펙트와, 상대의 신앙심이 찼을 때의 경고
// faith.js의 useMiracle이 S.fx에 {id, miracle:종류, side, x,y,r, life, full}을 넣고, draw.js가 모든 것을 그린 뒤 여기로 넘김
// 화면 전체의 빛, 가운데의 글(#omen), 소리는 안개와 관계없이 양쪽 모두에게, 빛기둥은 그곳이 보일 때만(here) 나타남
const HOLY_LIGHT={genesis:['190,255,160','#8df09a'],undying:['255,214,110','#ffe08a'],revive:['190,220,255','#dff0ff'],beast:['235,45,75','#ff4a60'],smite:['255,220,100','#ffe08a']}; // 기적마다의 빛 색
const calm=matchMedia('(prefers-reduced-motion:reduce)');
// 하늘(화면 위쪽 끝)에서 땅까지 이어지는 빛기둥
function skyBeam(x,y,w,rgb,a){
 const b=up(x,y,0),s=w*fxPx,q=g.createLinearGradient(0,b.y,0,Math.min(0,b.y-1));if(b.y<-s||w<=0||a<=0)return;
 q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},${a*.35})`);g.fillStyle=q;
 g.beginPath();g.ellipse(b.x,b.y,s,s*.45,0,0,Math.PI);g.lineTo(b.x-s*.7,-10);g.lineTo(b.x+s*.7,-10);g.closePath();g.fill();
}
// 작은 빛기둥: 부활하는 유닛마다, 그리고 만물 창조로 본부가 회복되는 순간
function drawBeam(f){
 if(!has(HOLY_LIGHT,f.beam))return;const[rgb,line]=HOLY_LIGHT[f.beam],k=clamp01(1-f.life/f.full),o=easeOut(k*5),e=1-k;setFxPx(f);
 g.save();fade(e*1.8);skyBeam(f.x,f.y,20*o,rgb,.55);skyBeam(f.x,f.y,8*o,'255,255,240',.85);ring(f.x,f.y,44*easeOut(k*2),line,`rgba(${rgb},.25)`);
 for(let i=0;i<8;i++){const t=(k*1.4+i/8)%1,a=i*2.4;glow(up(f.x+Math.cos(a)*18,f.y+Math.sin(a)*18,t*90),6*(1-t),rgb,1)}g.restore();
}
function drawMiracle(f,here){
 if(!has(MIRACLES,f.miracle))return;
 const[rgb,line]=HOLY_LIGHT[f.miracle],k=clamp01(1-f.life/f.full),env=Math.min(1,k*9)*clamp01((1-k)*2.6),now=k*f.full;
 // 글과 소리는 기적마다 한 번 (heard: 이미 낸 이펙트의 번호, sound.js). PvP 참가자가 임시로 만든 것(번호 0)은 방장의 답을 기다림
 const key='omen'+f.id;if(f.id&&!heard.has(key)){heard.add(key);const m=MIRACLES[f.miracle],tag=f.miracle=='beast'?(f.side?'적의 금기':'금기'):(f.side?'적의 기적':'기적');showOmen(f.side?'foe':'mine',tag,m.name,m.omen,f.miracle);playWide('miracle')}
 g.save();
 // 하늘이 열리는 빛: 위쪽부터 내려오는 금빛과, 천천히 도는 빛줄기
 fade(env);const sky=g.createLinearGradient(0,0,0,VH*.85);sky.addColorStop(0,`rgba(${rgb},.6)`);sky.addColorStop(.5,'rgba(255,225,140,.2)');sky.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=sky;g.fillRect(0,0,VW,VH);
 const L=Math.hypot(VW,VH)*1.1,cx=VW/2,cy=-VH*.12;
 for(let i=0;i<13;i++){const a=.15+i*.235+(calm.matches?0:Math.sin(now*.35+i)*.05),w=.035+i%3*.02,q=g.createRadialGradient(cx,cy,0,cx,cy,L);q.addColorStop(0,'rgba(255,250,215,.6)');q.addColorStop(1,'rgba(255,225,140,0)');
  g.fillStyle=q;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-w)*L,cy+Math.sin(a-w)*L);g.lineTo(cx+Math.cos(a+w)*L,cy+Math.sin(a+w)*L);g.closePath();g.fill()}
 if(f.side){const q=g.createRadialGradient(cx,VH/2,Math.min(VW,VH)*.45,cx,VH/2,Math.hypot(VW,VH)*.55);q.addColorStop(0,'rgba(255,60,40,0)');q.addColorStop(1,'rgba(255,60,40,.5)');g.fillStyle=q;g.fillRect(0,0,VW,VH)} // 적의 기적은 가장자리가 붉음
 for(let i=0;i<34;i++){const t=(now*.16+i*.137)%1,x=(i*.618%1)*VW+Math.sin(now+i)*14,s=(WIDE?3.4:1.8)*(1+i%3*.5);fade(env*Math.sin(t*Math.PI));g.fillStyle=i%2?'#fff8dc':line;g.beginPath();g.arc(x,t*VH*.9,s,0,7);g.fill()} // 흩날리는 빛 가루
 // 기적이 일어난 곳
 if(here){
  setFxPx(f);const r=f.r||80,o=easeOut(k*7),pulse=1+.06*Math.sin(now*9),out=clamp01((1-k)*2.6);
  fade(out);ring(f.x,f.y,r*o,line,`rgba(${rgb},.28)`);
  for(let i=0;i<3;i++){const t=clamp01(k*2.6-i*.28);if(t>0&&t<1){fade((1-t)*1.4);ring(f.x,f.y,r*(.4+2.3*easeOut(t)),'#fff8dc')}} // 퍼져 나가는 물결
  fade(out);sigil(f.x,f.y,r*.95*o,8,3,now*.35,line,2.6);sigil(f.x,f.y,r*.6*o,6,2,-now*.5,'#ffffff',1.8);
  skyBeam(f.x,f.y,r*.75*o*pulse,rgb,.32);skyBeam(f.x,f.y,r*.45*o*pulse,'255,236,160',.5);skyBeam(f.x,f.y,r*.18*o,'255,255,245',.95);
  glow(up(f.x,f.y,20),r*1.1*o,'255,248,210',.8);
  for(let i=0;i<22;i++){const t=(now*.45+i/22)%1,a=i*2.4+t*3,d=r*(.85-.5*t),p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,t*190);fade(out*(1-t));if(f.miracle=='genesis')chip(p,7*(1-t*.4),a+t*5,i%2?'#4fdc6a':'#d9ffb0');else if(i%4)glow(p,9*(1-t*.5),rgb,1);else crossMark(p,15*(1-t*.4),'#fffbe8')}
  // 빛기둥 위에 펼쳐지는 세 쌍의 날개
  const p=up(f.x,f.y,95),w=easeOut(k*3-.25),s=fxPx*r/70;fade(out*.9);
  if(w>0)for(const d of[-1,1])for(let i=0;i<9;i++){const a=(-1.2+i*.2)*w+(1-w)*.8,l=(105-i*6)*w*s,x=p.x+d*8*s,y=p.y+i*2*s,ux=Math.cos(a)*d,uy=Math.sin(a),v=7*s;
   path([{x,y},{x:x+ux*l*.6-uy*v*d,y:y+uy*l*.6+ux*v*d},{x:x+ux*l,y:y+uy*l},{x:x+ux*l*.6+uy*v*d,y:y+uy*l*.6-ux*v*d}],i%2?'#fffbe8d9':`rgba(${rgb},.8)`)}
 }
 g.restore();
}
// 화면 가운데에 크게 뜨는 글. cls: mine(내 기적), foe(적의 기적), warn(경고)
let omenTimer=0;
function showOmen(cls,top,title,sub,ic){
 const o=$('#omen');clearTimeout(omenTimer);o.className='';o.innerHTML=`${icon(ic)}<small>${top}</small><b>${title}</b><span>${sub}</span>`;void o.offsetWidth;o.className='show '+cls;
 omenTimer=setTimeout(()=>o.className='',3600);
}
// 상대의 신앙심이 기적을 쓸 만큼 모이면 한 번 크게 알리고, 그동안 작은 경고를 계속 보여 줌
// 상대 학회의 마나가 MANA_WARN 이상인 동안에도 작은 경고를 보여 줌. 자주 오르내리므로 크게 알리거나 소리를 내지는 않음
// S.omenSeen: 이미 알렸는지. PvP 참가자는 모였는지만 받고 양은 알 수 없으므로, 여기서도 양은 보여 주지 않음
function omenUi(){
 const N=S.p[1].nation,live=!S.waiting&&!S.over&&!!N,forb=live&&hasForbidden(1),on=live&&!!NATIONS[N].miracles&&!forb&&S.p[1].faith>=MIRACLE_COST,beast=live&&!!NATIONS[N].miracles&&(S.p[1].crimson||0)>=BEAST_COST,w=$('#warn');
 const rq=S.p[1].quests.rapture,rapLeft=live&&S.round>=3&&rq&&!rq.done?Math.max(0,QUESTS.rapture.goals[0].n-Math.floor(rq.got[0]||0)):0;
 const text=rapLeft>0?`⚠ 적의 구원의 날까지 ${rapLeft}턴`:beast?'⚠ 적이 종말을 일으킬 수 있습니다':on?'⚠ 적이 기적을 쓸 수 있습니다':live&&NATIONS[N].mana&&S.p[1].mana>=MANA_WARN?'⚠ 적의 마나가 끓어오릅니다':'';
 if(w.hidden===!!text||text&&w.textContent!==text){w.hidden=!text;w.textContent=text}
 if(rapLeft>0&&!S.rapSeen){S.rapSeen=1;showOmen('warn','구원의 날의 징조','상대가 구원의 날을 준비합니다',rapLeft+'턴 뒤 적의 구원의 날이 완성됩니다','rapture');playWide('omen')}
 else if(rapLeft>0&&rapLeft<=PASSION.warn&&(S.rapSeen||0)<2){S.rapSeen=2;showOmen('warn','구원의 날 임박','적의 구원의 날까지 '+rapLeft+'턴','그전에 적 본부를 파괴해야 합니다','rapture');playWide('omen')}
 else if(beast&&!S.beastOmenSeen){showOmen('warn','종말의 경고','적의 죄악이 '+BEAST_COST+'에 도달했습니다','언제든 종말의 짐승이 깨어날 수 있습니다','crimson');playWide('omen')}
 else if(on&&!S.omenSeen){showOmen('warn','경고','적의 신앙심이 '+MIRACLE_COST+'에 도달했습니다','언제든 기적이 일어날 수 있습니다','faith');playWide('omen')}
 if(!rapLeft)S.rapSeen=0;
 S.omenSeen=on;S.beastOmenSeen=beast;
}
