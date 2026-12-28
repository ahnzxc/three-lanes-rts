if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 용의 보물과 용의 스킬의 이펙트와 소리. 모양일 뿐이고 판정에는 영향이 없음. 도구는 skillfx.js와 miraclefx.js
const TROVE_LIGHT={수비:'120,200,255',반격:'255,120,50',역전:'255,205,90'};
// 카드가 발동함: 큰 글, 용의 울음, 화면 가장자리의 빛은 안개와 관계없이 양쪽 모두에게. here: 발동한 본부가 보이는지
function drawTrove(f,here){
 if(!has(TROVE.cards,f.trove))return;const c=TROVE.cards[f.trove],rgb=TROVE_LIGHT[c.set],k=clamp01(1-f.life/f.full),env=Math.min(1,k*10)*clamp01((1-k)*2),key='trove'+f.id;
 if(f.id&&!heard.has(key)){heard.add(key);showOmen(f.side?'foe':'mine',f.side?'적의 용의 보물':'용의 보물',c.name,c.omen,f.trove);playWide('trove')}
 g.save();fade(env);const q=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.4,VW/2,VH/2,Math.hypot(VW,VH)*.56);q.addColorStop(0,`rgba(${rgb},0)`);q.addColorStop(1,`rgba(${f.side?'255,50,30':rgb},.55)`);g.fillStyle=q;g.fillRect(0,0,VW,VH);
 if(here){
  setFxPx(f);const o=easeOut(k*4),out=clamp01((1-k)*2.2);
  for(let i=0;i<3;i++){const t=clamp01(k*2.2-i*.25);if(t>0&&t<1){fade((1-t)*1.4);ring(f.x,f.y,50+(f.trove=='dFear'?520:170)*easeOut(t),`rgb(${rgb})`)}}
  fade(out);sigil(f.x,f.y,105*o,7,3,k*3,`rgb(${rgb})`,3);skyBeam(f.x,f.y,46*o,rgb,.4);skyBeam(f.x,f.y,16*o,'255,250,225',.8);glow(up(f.x,f.y,60),90*o,rgb,.6);
  for(let i=0;i<20;i++){const t=(k*2+i/20)%1,a=i*2.4+t*2,d=88*(1-t*.5),p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,t*170);fade(out*(1-t));chip(p,7*(1-t*.4),a+t*6,i%3?'#f2c14e':'#fff3b0')} // 떠오르는 금화와 비늘
 }
 g.restore();
}
// 용의 발톱: 건물마다 비스듬히 그어지는 발톱 자국 세 줄
function drawClaws(f){
 const k=clamp01(1-f.life/f.full);setFxPx(f);const c=up(f.x,f.y,28),s=fxPx;g.save();g.lineCap='round';
 for(let i=0;i<3;i++){const t=easeOut(k*5-i*.35);if(t<=0)continue;const x=c.x+(i-1)*17*s,a={x:x+22*s,y:c.y-40*s},b={x:x-22*s,y:c.y+40*s},e={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  for(const[w,col]of[[13,'#7a1420'],[8,'#ff5a2e'],[3,'#fff3d0']]){fade((1-k)*1.8);g.strokeStyle=col;g.lineWidth=w*s*(1-k*.4);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(e.x,e.y);g.stroke()}}
 g.restore();
}
// 용의 눈: 본부 위에 떠서 노려보는 눈. since: 공격 직후 1에서 0
function drawEye(b,now,left){
 setFxPx(b);const p=up(b.x,b.y,215),s=fxPx,open=Math.min(1,left/.6)*(Math.sin(now*.11)>.985?.15:1),w=48*s,h=25*s*open;g.save();
 ring(b.x,b.y,TROVE.cards.dEye.r,b.side?'#ff9d6b':'#ffd65a',b.side?'#ff5a2e14':'#ffd65a14');glow(p,85,'255,150,40',.55);
 g.beginPath();g.moveTo(p.x-w,p.y);g.quadraticCurveTo(p.x,p.y-h*2,p.x+w,p.y);g.quadraticCurveTo(p.x,p.y+h*2,p.x-w,p.y);g.closePath();g.fillStyle='#2a0d12';g.fill();g.save();g.clip();
 const q=g.createRadialGradient(p.x,p.y,0,p.x,p.y,30*s);q.addColorStop(0,'#fff3a0');q.addColorStop(.45,'#ffb02e');q.addColorStop(1,'#c2301a');g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,29*s,0,7);g.fill();
 g.fillStyle='#14060a';g.beginPath();g.ellipse(p.x+Math.sin(now*.07)*6*s,p.y,5*s,25*s,0,0,7);g.fill();g.restore();g.strokeStyle='#f2c14e';g.lineWidth=Math.max(1.5,4*s);g.stroke();g.restore();
}
// 용의 눈의 공격: 본부에서 범위 끝까지 한꺼번에 퍼지는 빛
function drawGaze(f){
 const k=clamp01(1-f.life/f.gaze),o=easeOut(k*1.6);setFxPx(f);g.save();fade((1-k)*1.5);ring(f.x,f.y,f.r*o,'#fff3b0','#ffb02e2b');ring(f.x,f.y,f.r*o*.9,'#ff9d2e');
 for(let i=0;i<20;i++){const a=i*.314+.1,d=f.r*o;glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,6),17*(1-k*.5),'255,170,60',.8)}g.restore();
}
// 용의 공포에 질린 유닛: 달아나는 동안 발밑의 어둠과 머리 위의 느낌표, 그 뒤에는 옅은 어둠만
function drawDread(u,now){
 ring(u.x,u.y,u.r+9,'#b48cff','#24103a77');if(!(u.dread>0))return;setFxPx(u);g.save();
 for(let i=0;i<4;i++){const t=(now*.07+i/4)%1,a=i*1.7;fade((1-t)*.8);glow(up(u.x+Math.cos(a)*12,u.y+Math.sin(a)*12,t*46),9,'70,30,110',.9)}g.restore();
}
// 용의 피가 흐르는 유닛: 붉게 뛰는 고리
const drawBlood=(u,now)=>ring(u.x,u.y,u.r+6+2*Math.max(0,Math.sin(now*.6)),'#ff4a4a','#c0182844');
// 용의 숨결: 길을 따라 날며 앞쪽 아래로 불을 뿜는 용. 모형은 모델로, 불길은 화면 위에 그림
const FLIGHT_H=1.5;
function flightModel(f,now){const m=model('flight'+f.id,()=>makeDragon(f.side),f.x,f.y);m.scale.setScalar(.85);m.position.y=FLIGHT_H;faceTo(m,f.x,f.y,f.x+(f.dx||0),f.y+(f.dy||0));poseDragon(m,now,{soar:true,energy:1})}
function drawFlight(f,now){
 setFxPx(f);g.save();const x=f.dx||0,y=f.dy||0;
 for(let i=0;i<34;i++){const t=(now*.16+i*.618)%1,w=((i*.37)%1-.5)*t*130,h=(FLIGHT_H*50+45)*(1-t);fade(t<.1?t*8:(1-t)*2);glow(up(f.x+x*(75+t*150)-y*w,f.y+y*(75+t*150)+x*w,h),16+t*34,t<.3?'255,240,180':t<.65?'255,150,40':'225,55,20',.95)}
 g.restore();
}
// 용의 비늘: 중립 드래곤을 감싸는 비늘 모양의 보호막. 피해가 많이 줄어드는 동안 더 짙음
function drawScales(d,now){
 const v=1-scaleOf(d);if(!v)return;setFxPx(d);g.save();const strong=v>.5;ring(d.x,d.y,d.r+26,strong?'#8fe3ff':'#8fe3ff88',strong?'#4da3ff33':'#4da3ff18');
 for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=i*TAU/8+r*.4+now*.02,h=20+r*40,w=(r==1?1:.85)*68,p=up(d.x+Math.cos(a)*w,d.y+Math.sin(a)*w,h),s=(strong?10:7)*fxPx;fade((strong?.45:.25)+.2*Math.sin(now*.3+i+r));
  g.beginPath();g.moveTo(p.x-s,p.y-s*.5);g.quadraticCurveTo(p.x,p.y-s*1.1,p.x+s,p.y-s*.5);g.quadraticCurveTo(p.x+s*.8,p.y+s*.6,p.x,p.y+s*1.1);g.quadraticCurveTo(p.x-s*.8,p.y+s*.6,p.x-s,p.y-s*.5);g.fillStyle='#8fd8ff66';g.fill();g.strokeStyle='#dff6ff';g.lineWidth=Math.max(1,1.6*fxPx);g.stroke()}
 g.restore();
}
// 겁화를 쓰는 정도 (모형의 목과 날개를 움직임)
const infernoRage=o=>{const f=S.fx.find(f=>f.skill=='inferno'&&dist(f,o)<30);if(!f)return 0;const k=1-f.life/f.full;return Math.min(1,k*9)*clamp01((.75-k)*4)};
// 겁화: 원뿔을 따라 겹겹이 밀려 나가는 불의 파도와, 그을린 땅에서 타오르는 불꽃
SKILL_FX.inferno=(f,k)=>{
 const a=Math.atan2(f.ty-f.y,f.tx-f.x),arc=UNITS.wyrm.skill.inferno.arc,L=f.r,front=easeOut(k*2.6),fan=(d,col,al)=>{const o=scr(f.x,f.y,.08);fade(al);g.beginPath();g.moveTo(o.x,o.y);for(let i=0;i<=14;i++){const c=a+arc*(i/7-1),p=scr(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,.08);g.lineTo(p.x,p.y)}g.closePath();g.fillStyle=col;g.fill()};
 fan(L*front,'#2a120c',(1-k)*.75);fan(L*front*.97,'#ff5a1e',(1-k)*.5);
 for(let i=0;i<90;i++){const v=(i*.618)%1,w=((i*.7549)%1*2-1)*arc*.95,start=v*.38,t=(k-start)/.5;if(t<=0||t>=1)continue;const d=30+(L-30)*Math.min(1,v+t*.25),c=a+w;
  fade((1-t)*1.8);glow(up(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,75*(1-v)*(1-t)+8+t*38),(12+v*24)*(.7+t*.6),t<.25?'255,245,190':t<.6?'255,155,45':'220,50,20',.95)}
 fade((1-k)*2);const mouth=up(f.x+Math.cos(a)*40,f.y+Math.sin(a)*40,95);glow(mouth,46*(1-k),'255,240,190',1);
 for(let i=0;i<14;i++){const c=a+((i*.37)%1*2-1)*arc*.9,d=L*(.25+(i*.618)%1*.7);if(d<L*front){fade((1-k)*1.7);flameAt(scr(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,.05),(26+i%4*9)*fxPx*Math.min(1,k*5)*(.8+.25*Math.sin(k*40+i)))}}
};
SKILL_SOUNDS.inferno=({tone,noise},r)=>{tone({f:150,to:58,type:'sawtooth',dur:.9*r,vol:.3,rise:.08,cut:620,wobble:[17,16]});tone({f:75,to:32,dur:1*r,vol:.5});for(let i=0;i<4;i++)noise({f:500+i*260,to:260,at:(.06+i*.16)*r,dur:.7*r,vol:.38,rise:.08});noise({f:3200,to:900,pass:'bandpass',q:1.2,at:.05,dur:.9*r,vol:.12})};
// 용의 울음: 낮게 끓다가 치솟아 길게 갈라지는 소리와, 쏟아지는 금화
WIDE_SOUNDS.trove=({tone,noise})=>{tone({f:62,to:40,dur:2.2,vol:.55});for(const[f,to,at,dur]of[[95,250,0,.5],[250,110,.45,1.5],[380,150,.5,1.2]])tone({f,to,type:'sawtooth',at,dur,vol:.2,rise:.1,cut:1300,wobble:[23,26]});noise({f:420,to:1700,pass:'bandpass',q:1.4,dur:.6,vol:.3,rise:.3});noise({f:1700,to:300,pass:'bandpass',q:1.1,at:.5,dur:1.4,vol:.32});for(let i=0;i<9;i++)tone({f:2100+(i*733)%1700,at:1+i*.07,dur:.22,vol:.05})};
