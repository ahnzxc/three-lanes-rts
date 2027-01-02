if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 일렁이는 불길(dragonfire.js의 flameField)로 그리는 새끼 용의 숨결, 화염 장벽, 화염구, 유성, 포탄의 폭발, 명장의 불 뿜기, 화상, 점화. 모양일 뿐이고 판정에는 영향이 없음
const EMBER_RAMP=fireRamp([[0,120,20,8,0],[16,130,22,8,0],[34,150,26,10,170],[74,204,48,14,222],[122,244,104,24,238],[172,255,162,46,244],[212,255,214,104,248],[242,255,244,190,250],[255,255,253,232,252]]); // 화염 주문의 주황
const GOLD_RAMP=fireRamp([[0,170,96,0,0],[16,176,100,0,0],[34,196,118,4,180],[74,234,162,10,228],[122,255,204,24,242],[172,255,226,66,248],[212,255,240,130,252],[242,255,250,206,255],[255,255,255,240,255]]); // 새끼 용의 노랑
const warmBlob=softBlob(64,[[0,'rgba(255,120,30,1)'],[.5,'rgba(255,80,20,.4)'],[1,'rgba(220,40,10,0)']]),goldBlob=softBlob(64,[[0,'rgba(255,214,70,1)'],[.5,'rgba(255,190,40,.4)'],[1,'rgba(230,150,10,0)']]);
const WARM=['#ff7a22','#fff0b8'],GILT=['#ffc21e','#fffbdc']; // 불티의 겉과 속
// 푸른 불꽃이 된 화염 주문의 색: '숨결 분석' (game.js의 azureNow). 모양과 계산하는 양은 주황과 같고 색만 다름
const AZURE_RAMP=fireRamp([[0,47,53,216,0],[16,47,53,216,0],[34,47,53,216,170],[74,47,70,226,222],[122,47,134,255,238],[172,102,178,255,244],[212,180,224,255,248],[242,212,241,255,250],[255,236,249,255,252]]);
const azureBlob=softBlob(64,[[0,'rgba(47,134,255,1)'],[.5,'rgba(47,90,240,.4)'],[1,'rgba(47,53,216,0)']]);
const HOT_TINT={ramp:EMBER_RAMP,blob:warmBlob,spark:WARM,line:'#ffc04a',far:'255,110,30',mid:'255,190,80',near:'255,250,215',burst:'255,236,180',tip:'#fffbe0'},AZURE_TINT={ramp:AZURE_RAMP,blob:azureBlob,spark:['#2f86ff','#d4f1ff'],line:'#2f86ff',far:'47,90,255',mid:'47,134,255',near:'212,241,255',burst:'212,241,255',tip:'#d4f1ff'};
const fireTint=o=>o.blue?AZURE_TINT:HOT_TINT;
const flameTime=now=>now*.09; // 그리기의 now를 초로

// 길들인 새끼 용의 작은 화염 숨결: 입에서 앞쪽 부채꼴로 뿜는 노란 불 (화상 없음, 판정은 휩쓸기와 같음)
function drawWhelpBreath(f){
 const k=clamp01(1-(f.life-(isGuest()||paused?0:acc))/f.full),a=Math.atan2(f.ty-f.y,f.tx-f.x),arc=.62,L=44,seed=(f.id||1)%97; // 불길은 모형의 입에서 시작하므로 판정(몸을 가운데로 한 f.r)보다 멀리까지 보임
 setFxPx(f);g.save();const own=S.units.find(u=>u.id===f.tail),M=mouthOf(own&&(meshes.get(own)||meshes.get(own.id)),f.x-Math.cos(a)*36,f.y-Math.sin(a)*36,a,24),at=(c,d)=>({x:M.x+Math.cos(c)*d,y:M.y+Math.sin(c)*d}),o=up(M.x,M.y,M.h),puffs=[],LIFE=.42,STOP=.56,n=44;
 for(let i=0;i<9;i++){const v=Math.sqrt((i+.5)/9),q=at(a+(rnd01(i,seed)*2-1)*arc*.8,L*(.3+v*.6));fade(.3*clamp01(k*8)*clamp01((1-k)*2.5));stamp(goldBlob,up(q.x,q.y,1),(9+v*9)*fxPx,.72)} // 땅에 비치는 빛
 for(let i=0;i<n;i++){const phase=i/n,m=Math.floor((k-phase*LIFE)/LIFE),born=(m+phase)*LIFE;if(m<0||born>STOP)continue;
  const t=(k-born)/LIFE,id=i+m*n,w=((id*.618+seed*.1)%1)*2-1,q=1-(1-t)**1.7,e=at(a+w*arc*.86,L*(.9+.12*rnd01(id,seed+3))),p=up(M.x+(e.x-M.x)*q,M.y+(e.y-M.y)*q,M.h*(1-q)+5+t*t*10);
  puffs.push({x:p.x,y:p.y,r:(4.5+q*9.5)*fxPx,a:(t<.65?1:(1-t)/.35)*(.85-q*.3)})}
 const e=at(a,L*.6),tip=up(e.x,e.y,6);fade(1);flameField(puffs,o,Math.atan2(tip.y-o.y,tip.x-o.x),k*.5,clamp01(Math.hypot(tip.x-o.x,tip.y-o.y)/(L*.4*fxPx)-.3),{ramp:GOLD_RAMP,grain:2.4});
 const jet=clamp01(k*14)*clamp01((STOP+.08-k)*8);if(jet){fade(jet);glow(o,10,'255,224,110',.9);glow(o,4.5,'255,255,240',1)}
 for(let i=0;i<8;i++){const t=(k-.08-rnd01(i,seed+20)*.45)/.4;if(t<=0||t>=1)continue;const c=a+(rnd01(i,seed+21)*2-1)*arc*.85,v=.4+rnd01(i,seed+22)*.5,spot=u=>{const q=at(c,L*(v+u*.25));return up(q.x,q.y,7+u*(16+rnd01(i,seed+23)*14))};fade((1-t)*1.6);fireSpark(spot(Math.max(0,t-.12)),spot(t),.6,GILT)}
 g.restore();
}

// ---- 화염 장벽. 그을린 땅은 ritefx.js의 drawScorch ----
function drawFlames(z,now){
 const born=clamp01((SPELLS.firewall.time-z.t)/.45),die=clamp01(z.t/.7),life=(born<1?easeOut(born)*(1+.35*Math.sin(born*Math.PI)):1)*die**.6,t=flameTime(now),wide=fireWide(z),cols=Math.round(wide/6),puffs=[],c0=fireTint(z);
 setFxPx(z);g.save();
 for(let i=0;i<5;i++){const q=stripAt(z,0,i/2-1);fade((.34+.06*Math.sin(t*9+i*2))*life);stamp(c0.blob,up(q.x,q.y,6),46*fxPx,.8)}
 for(let i=0;i<7;i++){const v=(t*.31+i*.381)%1,q=stripAt(z,0,wob(i,3)*1.8-.9),p=up(q.x,q.y,58+v*62);p.x+=Math.sin(t*1.3+i)*7*fxPx;fade(Math.sin(v*Math.PI)*.3*life);stamp(smokeBlob,p,(14+v*16)*fxPx)} // 연기
 // 불길 하나는 위로 갈수록 가늘고 식는 덩이 다섯. 줄마다 높이가 따로 일렁임
 for(let r=0;r<3;r++)for(let i=0;i<=cols;i++){
  const n=r*31+i,b=i/cols*2-1,q=stripAt(z,(r-1)*.55+(wob(n,1)-.5)*.4,b*.94),tall=(1-.3*b*b)*(.72+wob(n,4)*.45+.2*Math.sin(t*(7+wob(n,2)*5)+n*1.9))*life;if(tall<.03)continue;
  for(let j=0;j<5;j++){const p=up(q.x,q.y,4+j*13*tall);p.x+=Math.sin(t*6+n*1.3-j*.8)*j*1.3*fxPx;puffs.push({x:p.x,y:p.y,r:(15-j*1.9)*(.45+.55*Math.min(1,life))*fxPx,a:(.7-j*.09)*Math.min(1,life*1.3)})}}
 fade(1);const c=up(z.x,z.y,0);flameField(puffs,c,-Math.PI/2,t,1,{ramp:c0.ramp,rise:1,cells:13000,grain:1.1});
 for(let i=0;i<20;i++){const at=v=>{const q=stripAt(z,wob(i,13)*1.6-.8,wob(i,14)*2-1),p=up(q.x,q.y,12+v*(72+wob(i,15)*42));p.x+=Math.sin(v*5+i*2)*8*v*fxPx;return p},v=(t*(.4+wob(i,11)*.4)+wob(i,12))%1;fade(Math.sin(v*Math.PI)*life);fireSpark(at(Math.max(0,v-.05)),at(v),.8,c0.spark)}
 g.restore();
}
// 불길이 서기까지: 양쪽 끝에서 도화선처럼 타들어 가 가운데에서 만나면 솟아오름
function drawFuse(z,k,now){
 drawScorch(z,now,.25+.6*k);setFxPx(z);g.save();const t=flameTime(now),n=Math.round(fireWide(z)/5),puffs=[],c0=fireTint(z);
 for(let i=0;i<=n;i++){const b=i/n*2-1,in_=clamp01((k-(1-Math.abs(b)))/.18);if(!in_)continue;const q=stripAt(z,(wob(i,1)-.5)*.5,b*.95),tall=(.7+wob(i,2)*.5+.25*Math.sin(t*13+i*2))*in_;
  for(let j=0;j<3;j++){const p=up(q.x,q.y,2+j*6*tall);puffs.push({x:p.x,y:p.y,r:(7-j*1.5)*(.5+.5*in_)*fxPx,a:.85-j*.16})}}
 fade(1);if(puffs.length)flameField(puffs,up(z.x,z.y,0),-Math.PI/2,t,1,{ramp:c0.ramp,rise:1,cells:7000,grain:2.2});
 for(const m of[-1,1]){const q=stripAt(z,0,m*(1-k)*.95),p=up(q.x,q.y,7);fade(1);glow(p,20+4*Math.sin(t*22),c0.mid,.95);dot(p,2.6,c0.tip);for(let i=0;i<5;i++){const v=(t*1.8+i/5)%1,a=i*2.4+t,at=v=>({x:p.x+Math.cos(a)*15*v*fxPx,y:p.y-(5+20*v-14*v*v)*fxPx});fade(1-v);fireSpark(at(Math.max(0,v-.15)),at(v),.8,c0.spark)}}
 g.restore();
}

// ---- 화염구. 떨어지는 동안(drawFireball)과 땅에 닿은 뒤의 폭발(drawFireburst) ----
// left: 땅에 닿을 때까지 남은 정도 (1에서 0). 쓴 진영의 본부에서 쏘아져 포물선으로 날아가 떨어짐
const FIRE_MUZZLE=132; // 본부에서 쏘아지는 높이
function drawFireball(f,left,now){
 const b=S.p[f.side||0].base,L=Math.max(1,Math.hypot(f.x-b.x,f.y-b.y)),arc=Math.min(105,34+L*.09),q=clamp01(1-left),t=flameTime(now),c0=fireTint(f),puffs=[],n=46,near=q*q;
 const at=v=>{v=clamp01(v);return{x:b.x+(f.x-b.x)*v,y:b.y+(f.y-b.y)*v,h:FIRE_MUZZLE*(1-v)+12*v+Math.sin(v*Math.PI)*arc}},spot=v=>{const o=at(v);return up(o.x,o.y,o.h)},here=at(q),p0=spot(q);
 const way=Math.hypot(L,arc*2),step=d=>d/way,old=spot(Math.max(0,q-step(30))),fore=spot(Math.min(1,q+step(30))),dir=q<.03?Math.atan2(p0.y-fore.y,p0.x-fore.x):Math.atan2(old.y-p0.y,old.x-p0.x),nx=-Math.sin(dir),ny=Math.cos(dir); // dir: 불꼬리가 끌리는 쪽(날아가는 쪽의 반대)
 const trail=(d,w)=>{const p=spot(q-step(d));return{x:p.x+nx*w*fxPx,y:p.y+ny*w*fxPx}},grown=clamp01(q*7); // 막 쏘아졌을 때는 꼬리가 짧음
 setFxPx(f);g.save();fade(.12+.5*near);stamp(c0.blob,up(f.x,f.y,1),(20+38*near)*fxPx,.72); // 떨어질 곳에 비치는 빛
 setFxPx(here);fade(.3);stamp(c0.blob,up(here.x,here.y,1),30*fxPx,.72);
 for(let i=0;i<9;i++){const v=(t*.9+i/9)%1;if(q<step(70+v*150))continue;fade(Math.sin(v*Math.PI)*.3);stamp(smokeBlob,trail(70+v*150,Math.sin(i*2.3+t*3)*9),(10+v*15)*fxPx)}
 for(let i=0;i<n;i++){const s=t*2.6+i/n,v=s%1,id=i+Math.floor(s)*n,p=trail(v*104*grown,(rnd01(id,3)*2-1)*11*(1-v*.7)+Math.sin(t*9+v*6)*4*v);puffs.push({...p,r:(20-v*12)*fxPx,a:(1-v*.85)*.8})} // 뒤로 끌리는 불꼬리
 for(let i=0;i<6;i++){const a=i*1.05+t*4;puffs.push({x:p0.x+Math.cos(a)*6*fxPx,y:p0.y+Math.sin(a)*6*fxPx,r:17*fxPx,a:.62})}
 fade(1);glow(p0,50,c0.far,.55);flameField(puffs,p0,dir,t,1,{ramp:c0.ramp,rise:1,cells:9000,grain:1.7});glow(p0,14,c0.near,.95);
 for(let i=0;i<10;i++){const v=(t*1.5+rnd01(i,5))%1,at=v=>trail(v*165*grown,(rnd01(i,6)*2-1)*(9+v*22));fade((1-v)*1.4);fireSpark(at(v),at(v+.07),.9,c0.spark)}
 g.restore();
}
// 화염구, 유성, 포탄이 함께 씀. z: 화염구(범위 55)에 견준 크기. f.soot: 포탄이라 검은 연기가 짙고 불이 빨리 꺼짐
function drawFireburst(f){
 const z=f.r/55,k=clamp01((f.full-f.life+(isGuest()||paused?0:acc))/f.full),seed=(f.x*7+f.y*3)%97,R=f.r,out=easeOut(k*3.2),soot=f.soot,burn=clamp01((soot?.8-k:1-k)*1.7),puffs=[],c0=fireTint(f);setFxPx(f);g.save();
 const at=(a,d,h)=>up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),c=at(0,0,14);
 for(let i=0;i<14;i++){const p=at(i*2.4,R*Math.sqrt((i+.5)/14)*.85*out,1);fade(.36*burn);stamp(smokeBlob,p,24*z*fxPx,.72);fade(.34*burn);stamp(c0.blob,p,30*z*fxPx,.72)} // 그을음과 비치는 빛
 fade((1-k)*1.3);ring(f.x,f.y,R*Math.min(1,.3+out*.7),c0.line); // 실제 범위
 for(let i=0;i<(soot?13:7);i++){const v=clamp01((k-(soot?.1:.3)-i*.02)/(soot?.65:.6));if(!v||v>=1)continue;fade((soot?.7:.34)*Math.sin(v*Math.PI));stamp(smokeBlob,at(i*2.4,R*(soot?.85:.5)*rnd01(i,seed),30+v*60*z),(15+v*18)*z*fxPx)}
 for(let i=0;i<38;i++){const v=Math.sqrt((i+.5)/38),q=out*(.86+.14*rnd01(i,seed)),lift=((1-v)*34*Math.sin(Math.min(1,k*1.9)*Math.PI/2)+k*22*rnd01(i,seed+1))*z,p=at(i*2.4+seed,R*v*.88*q,6+lift);puffs.push({x:p.x,y:p.y,r:(12+7*out)*z*(.55+.45*burn)*fxPx,a:burn*(.74-.22*v)})}
 for(let i=0;i<9;i++){const a=i*.7+seed,tall=(.6+.6*rnd01(i,seed+2))*out*burn;for(let j=0;j<4;j++){const p=at(a,R*(.5+.28*rnd01(i,seed+4))*out,6+j*13*tall*z);p.x+=Math.sin(k*14+i*2-j)*j*1.4*fxPx;puffs.push({x:p.x,y:p.y,r:(11-j*2)*z*(.5+.5*burn)*fxPx,a:burn*(.7-j*.12)})}} // 가장자리에서 솟는 불의 혀
 fade(1);flameField(puffs,c,-Math.PI/2,.4+k*f.full,1,{ramp:c0.ramp,rise:clamp01((k-.12)*3),ring:true,grain:1.5/Math.sqrt(z),cells:soot?12000:26000});
 if(k<.22){fade(1-k/.22);glow(c,R*.95,c0.burst,1)}
 for(let i=0;i<18;i++){const v=clamp01(k*1.5-rnd01(i,seed+5)*.25);if(!v||v>=1)continue;const a=i*2.4,far=R*(.6+.7*rnd01(i,seed+6)),spot=u=>at(a,far*easeOut(u*1.4),8+Math.sin(u*Math.PI)*(26+46*rnd01(i,seed+7))*z);fade((1-v)*1.7);fireSpark(spot(Math.max(0,v-.07)),spot(v),1,c0.spark)}
 g.restore();
}
// 유성: 불에 싸여 떨어지는 돌. 돌은 모형(makeMeteor)이고, 돌의 아래쪽은 보이게 두고 옆과 위로 불꼬리를 그림. left: 화염구와 같음
function drawMeteor(f,left,now){
 setFxPx(f);g.save();const t=flameTime(now),h=25+left*450,near=1-left,puffs=[],c0=fireTint(f),n=46,p0=up(f.x,f.y,h);
 fade(.25+.5*near);stamp(c0.blob,up(f.x,f.y,1),(50+65*near)*fxPx,.72);
 fxPx=(up(f.x+20,f.y,h).x-up(f.x-20,f.y,h).x)/40; // 높이 있을수록 카메라에 가까워 크게 보이는 돌에 불의 크기를 맞춤
 for(let i=0;i<7;i++){const v=(t*.9+i/7)%1,p=up(f.x,f.y,h+120+v*130);p.x+=Math.sin(i*2.3+t*3)*18*fxPx;fade(Math.sin(v*Math.PI)*.34);stamp(smokeBlob,p,(20+v*24)*fxPx)}
 fade(1);glow(p0,100,c0.far,.5);
 for(let i=0;i<n;i++){const s=t*2.1+i/n,q=s%1,id=i+Math.floor(s)*n,p=up(f.x,f.y,h+14+q*190);p.x+=((rnd01(id,3)*2-1)*34*(1-q*.7)+Math.sin(t*8+q*6)*9*q)*fxPx;puffs.push({x:p.x,y:p.y,r:(27-q*16)*fxPx,a:(1-q)*.66})} // 불꼬리
 for(let i=0;i<12;i++){const a=Math.PI*(i/11),d=38*fxPx;puffs.push({x:p0.x+Math.cos(a)*d,y:p0.y+Math.sin(a)*d*.95,r:(14+3*Math.sin(t*14+i*2))*fxPx,a:.78})} // 아래쪽을 감싸는 불의 테
 flameField(puffs,p0,-Math.PI/2,t,1,{ramp:c0.ramp,rise:1,cells:16000,grain:1.1});
 for(let i=0;i<14;i++){const v=(t*1.3+rnd01(i,5))%1,at=v=>{const p=up(f.x,f.y,h+v*230);p.x+=(rnd01(i,6)*2-1)*(30+v*34)*fxPx;return p};fade((1-v)*1.4);fireSpark(at(v),at(v+.06),1.2,c0.spark)}
 g.restore();
}

// ---- 화상: 한꺼번에 많이 걸리므로 매번 계산하지 않고, 되풀이되는 불꽃 하나를 처음 쓸 때 그려 두고 찍음 ----
const BURN_W=48,BURN_H=72,BURN_N=24,BURN_LOOP=1.1; // 그림 하나의 크기(픽셀), 장 수, 한 바퀴에 걸리는 시간(초)
const fireSheets=new Map(); // 색(ramp)마다 {burn, boom}
function sheetOf(ramp,kind){let o=fireSheets.get(ramp);if(!o)fireSheets.set(ramp,o={});return o[kind]=o[kind]||(kind=='burn'?makeBurn:makeBoom)(ramp)}
function makeBurn(ramp){
 const c=document.createElement('canvas');c.width=BURN_W*BURN_N;c.height=BURN_H;const q=c.getContext('2d',{willReadFrequently:true}),M=FIRE_NOISE-1,N=FIRE_NOISE;
 q.globalCompositeOperation='lighter';
 for(let n=0;n<BURN_N;n++){const a=n/BURN_N*TAU;q.save();q.beginPath();q.rect(n*BURN_W,0,BURN_W,BURN_H);q.clip();
  for(let j=0;j<6;j++){const r=17-j*2,x=n*BURN_W+BURN_W/2+Math.sin(a-j*.9)*j*1.1,y=BURN_H-18-j*8.5;q.globalAlpha=.66-j*.06;q.drawImage(heatBlob,x-r,y-r,r*2,r*2)}q.restore()}
 const img=q.getImageData(0,0,c.width,BURN_H),d=img.data;
 // 잡음이 한 바퀴에 꼭 FIRE_NOISE만큼 흘러, 마지막 장과 첫 장이 이어짐
 for(let y=0,i=0;y<BURN_H;y++)for(let X=0;X<c.width;X++,i+=4){const heat=d[i+3];if(!heat)continue;
  const x=X%BURN_W,flow=Math.floor(X/BURN_W)/BURN_N*N,warp=fireNoise[((y*1.3+flow)&M)*N+(x*1.3&M)],lick=fireNoise[((x*1.9+warp*7)&M)*N+((y*.85+flow+warp*8)&M)];
  let v=heat*1.32-((lick*.74+warp*.26-.5)*1.7+.42)*255;v=v<0?0:v>255?255:v|0;const k=v*4;d[i]=ramp[k];d[i+1]=ramp[k+1];d[i+2]=ramp[k+2];d[i+3]=ramp[k+3]}
 q.putImageData(img,0,0);return plainCopy(c);
}
// 자주 읽는 캔버스는 찍는 것이 느려 옮겨 둠
function plainCopy(c){const out=document.createElement('canvas');out.width=c.width;out.height=c.height;out.getContext('2d').drawImage(c,0,0);return out}
// p: 불꽃의 밑, h: 높이(화면의 픽셀), turn: 바퀴 수 (소수 부분이 몇 번째 장인지)
function burnAt(p,h,turn,ramp=EMBER_RAMP){const n=Math.floor((turn-Math.floor(turn))*BURN_N)%BURN_N,w=h*BURN_W/BURN_H;g.drawImage(sheetOf(ramp,'burn'),n*BURN_W,0,BURN_W,BURN_H,p.x-w/2,p.y-h*.86,w,h)}

// ---- 작은 폭발(boom): 자폭, 화염 숙련, 작열의 마녀의 번지는 불처럼 한꺼번에 많이 터지는 것. 화상처럼 한 번 그려 두고 찍음 ----
const BOOM_S=152,BOOM_N=24,BOOM_R=52,BOOM_Y=92; // 한 장의 크기, 장 수, 그림에서의 폭발 반지름, 가운데의 높이
function makeBoom(ramp){
 const S=BOOM_S,c=document.createElement('canvas');c.width=S*BOOM_N;c.height=S;const all=c.getContext('2d'),one=document.createElement('canvas');one.width=one.height=S;const q=one.getContext('2d',{willReadFrequently:true}),z=BOOM_R/55;
 for(let n=0;n<BOOM_N;n++){const k=(n+.5)/BOOM_N,out=easeOut(k*3.2),burn=clamp01((1-k)*1.7);q.globalCompositeOperation='source-over';q.clearRect(0,0,S,S);q.globalCompositeOperation='lighter';
  const put=(a,d,lift,r,heat,lean=0)=>{const x=S/2+Math.cos(a)*d*BOOM_R+lean,y=BOOM_Y+Math.sin(a)*d*BOOM_R*.72-lift*z;q.globalAlpha=clamp01(heat);q.drawImage(heatBlob,x-r*z,y-r*z,r*z*2,r*z*2)};
  for(let i=0;i<38;i++){const v=Math.sqrt((i+.5)/38);put(i*2.4,v*.86*out*(.86+.14*rnd01(i,3)),4+(1-v)*28*Math.sin(Math.min(1,k*1.9)*Math.PI/2)+k*18*rnd01(i,4),(11+6*out)*(.55+.45*burn),burn*(.74-.22*v))}
  for(let i=0;i<9;i++){const tall=(.6+.6*rnd01(i,5))*out*burn;for(let j=0;j<4;j++)put(i*.7,(.5+.28*rnd01(i,7))*out,4+j*12*tall,(11-j*2)*(.5+.5*burn),burn*(.7-j*.12),Math.sin(k*14+i*2-j)*j*1.4)}
  const img=q.getImageData(0,0,S,S);fireShade(img.data,S,S,S/2,BOOM_Y-10,1.5/z,-Math.PI/2,.4+k*.7,.74,ramp,clamp01((k-.12)*3),true);q.putImageData(img,0,0);all.drawImage(one,n*S,0)}
 return c;
}
function drawBoom(f){
 const full=f.full||.6,k=clamp01((full-f.life+(isGuest()||paused?0:acc))/full),seed=Math.abs(f.x*7+f.y*3+full*50)%97,R=f.r,out=easeOut(k*3.2),[ramp,blob,line,rgb,cols]=f.blue?[FIRE_RAMP,lightBlob,'#8fc4ff','150,200,255',undefined]:[EMBER_RAMP,warmBlob,'#ffc04a','255,236,180',WARM];setFxPx(f);g.save();
 const at=(a,d,h)=>up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),p=scr(f.x,f.y,.1),L=scr(f.x-R,f.y,.1),wide=scr(f.x+R,f.y,.1).x-L.x,s=wide/2/BOOM_R;
 fade(.4*(1-k));stamp(smokeBlob,p,wide*.55,.72);stamp(blob,p,wide*.7,.72);fade((1-k)*1.3);ring(f.x,f.y,R*Math.min(1,.3+out*.7),line); // 그을음, 비치는 빛, 실제 범위
 fade(.86);g.translate(p.x,p.y);g.scale(Math.floor(seed)%2?-s:s,s);g.drawImage(sheetOf(ramp,'boom'),Math.min(BOOM_N-1,Math.floor(k*BOOM_N))*BOOM_S,0,BOOM_S,BOOM_S,-BOOM_S/2,-BOOM_Y,BOOM_S,BOOM_S);g.restore();g.save();
 if(k<.22){fade(1-k/.22);glow(at(0,0,10),R*.8,rgb,1)}
 for(let i=0;i<8;i++){const v=clamp01(k*1.4-rnd01(i,seed)*.2);if(!v||v>=1)continue;const a=i*2.4+seed,far=R*(.6+.6*rnd01(i,seed+1)),spot=u=>at(a,far*easeOut(u*1.4),8+Math.sin(u*Math.PI)*(20+30*rnd01(i,seed+2)));fade((1-v)*1.7);fireSpark(spot(Math.max(0,v-.08)),spot(v),1,cols)}
 g.restore();
}
setTimeout(()=>{sheetOf(EMBER_RAMP,'burn');sheetOf(EMBER_RAMP,'boom')},600); // 전투 중에 처음 쓰며 멈칫하지 않게 미리 그려 둠

// 명장의 불 뿜기: 입에서 원뿔을 따라 계속 뿜는 불. 원뿔은 판정(r, arc)과 같음
function drawBreath(u,now){
 const{r,arc,time}=UNITS[u.kind].skill.breath,f=u.face||{x:u.x+1,y:u.y},a=Math.atan2(f.y-u.y,f.x-u.x),t=flameTime(now),live=!isGuest(),age=live?time-u.breath+(paused?0:acc):9,left=live?u.breath-(paused?0:acc):9; // 참가자는 남은 시간을 받지 않아 처음과 끝이 바로 바뀜
 const front=clamp01(age/.4),shut=clamp01(1-left/.3),n=64,puffs=[],at=(c,d)=>({x:u.x+Math.cos(c)*d,y:u.y+Math.sin(c)*d}),M=at(a,u.r-2),H=24;setFxPx(u);g.save();const o=up(M.x,M.y,H);
 const base=scr(u.x,u.y,.1);g.beginPath();g.moveTo(base.x,base.y);for(let i=0;i<=12;i++){const q=at(a+arc*(i/6-1),r),p=scr(q.x,q.y,.1);g.lineTo(p.x,p.y)}g.closePath();g.fillStyle='#ff5a1e26';g.fill();g.strokeStyle='#ffb03a88';g.lineWidth=2;g.stroke(); // 실제 범위
 for(let i=0;i<14;i++){const v=Math.sqrt((i+.5)/14),q=at(a+(rnd01(i,5)*2-1)*arc*.8,r*(.2+v*.7));if(v>front)continue;const p=up(q.x,q.y,1);fade(.3);stamp(smokeBlob,p,(14+v*14)*fxPx,.72);fade(.26*(1-shut));stamp(warmBlob,p,(18+v*16)*fxPx,.72)} // 그을음과 비치는 빛
 for(let i=0;i<6;i++){const v=(t*.6+i*.381)%1;if(front<1)break;const q=at(a+(rnd01(i,8)*2-1)*arc*.7,r*(.5+.4*rnd01(i,9)));fade(.28*Math.sin(v*Math.PI));stamp(smokeBlob,up(q.x,q.y,24+v*60),(13+v*18)*fxPx)}
 for(let i=0;i<n;i++){const s=t*2.4+i/n,q=s%1,id=i+Math.floor(s)*n,w=((id*.618)%1)*2-1,d=1-(1-q)**1.6;if(d>front||q<shut)continue; // shut: 끝날 때는 입 쪽부터 끊김
  const e=at(a+w*arc*.86,r*(.86+.1*rnd01(id,3))),p=up(M.x+(e.x-M.x)*d,M.y+(e.y-M.y)*d,H*(1-d)+7+q*q*16);puffs.push({x:p.x,y:p.y,r:(11+d*18)*fxPx,a:(q<.68?1:(1-q)/.32)*(.95-d*.4)})}
 const e=at(a,r*.6),tip=up(e.x,e.y,8);fade(1);if(puffs.length)flameField(puffs,o,Math.atan2(tip.y-o.y,tip.x-o.x),t,clamp01(Math.hypot(tip.x-o.x,tip.y-o.y)/(r*.3*fxPx)-.35),{ramp:EMBER_RAMP,cells:14000,grain:1.5});
 if(shut<1){fade(1-shut);glow(o,17+2*Math.sin(t*50),'255,170,60',.9);glow(o,8,'255,252,225',1)}
 for(let i=0;i<14;i++){const v=(t*1.4+rnd01(i,5))%1,c=a+(rnd01(i,6)*2-1)*arc*.85,spot=v=>{const q=at(c,r*(.25+v*.75));return up(q.x,q.y,12+v*(20+rnd01(i,7)*34))};if(v>front||v<shut)continue;fade((1-v)*1.5);fireSpark(spot(Math.max(0,v-.05)),spot(v),1,WARM)}
 g.restore();
}

// 새끼 용의 불에 맞은 곳의 노란 불꽃. 소리는 불과 같음
WEAPON_FX.goldfire=(p,d,s,k,f)=>fireHit(p,d,s,k,f,'255,200,50',GOLD_RAMP);
WEAPON_SOUNDS.goldfire=WEAPON_SOUNDS.fire;
