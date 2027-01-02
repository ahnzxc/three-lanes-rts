if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 학회의 천구 거상, 오르트고래, 봉인의 책갈피의 모형, 이펙트, 소리, 글자. 규칙은 walkobs.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 천구 거상 ----
// 네 다리로 걷는 돌 천문대. 둥근 지붕이 양쪽으로 열려 있고, 그 위에 든 행성이 떠서 돎 (행성은 poseObs가 붙임)
const OBS_S='#b9b3c8',OBS_D='#7d7690',OBS_Y=2.72;
unitParts.walkobs=COL.map(c=>({
 body:sculpt([[cyl(.74,.62,.26,14),OBS_D,0,.66],[cyl(.66,.72,.72,14),OBS_S,0,1.12],[cyl(.75,.75,.1,16),GOLD_C,0,1.5],[cyl(.74,.74,.14,16),c,0,.82],
  ...[0,1,2,3,4,5].map(i=>{const a=i*TAU/6+.52;return[box(.2,.34,.08),'#2a2148',Math.sin(a)*.69,1.16,Math.cos(a)*.69,0,0,a]}),...noInk([0,1,2,3,4,5].map(i=>{const a=i*TAU/6+.52;return[box(.1,.2,.04),'#ffe08a',Math.sin(a)*.74,1.14,Math.cos(a)*.74,0,0,a]})),
  ...both(s=>[[new T.SphereGeometry(.68,14,8,s>0?-Math.PI/2+.3:Math.PI/2+.3,Math.PI-.6,0,Math.PI/2).scale(1,.92,1),'#4b3f86',s*.3,1.55,0,0,-s*.42],limb(GOLD_C,s*.34,1.56,.62,s*.72,2.04,.3,.05,.04),limb(GOLD_C,s*.34,1.56,-.62,s*.72,2.04,-.3,.05,.04)]), // 좌우로 젖혀진 지붕
  [cyl(.46,.5,.1,16),'#1b1540',0,1.55],...noInk([[-.2,.1],[.16,-.14],[.05,.24],[.26,.12],[-.1,-.22]].map(([x,z])=>[ball(.028),'#fff3c4',x,1.61,z])),
  limb(GOLD_C,.1,1.5,.5,.36,1.86,.98,.1,.15,12),[cyl(.17,.17,.06,12),'#8fe3ff',.38,1.89,1.01,.95,-.2],...both(s=>[[ball(.17),OBS_D,s*.56,.64,.44],[ball(.17),OBS_D,s*.56,.64,-.44]])]),
 leg:sculpt([...[.45,-.45].flatMap(z=>{const s=z>0?1:-1;return[limb(OBS_S,0,.14,z,0,-.04,z+s*.3,.15,.13,8),[ball(.14),GOLD_C,0,-.04,z+s*.3],limb(OBS_D,0,-.04,z+s*.3,0,-.42,z+s*.36,.12,.15,8),[box(.34,.14,.38),OBS_D,0,-.48,z+s*.38]]})]),
 arm:sculpt(noInk([[ball(.02),GOLD_C]]))
}));
FRAMES.walkobs={legX:.62,legY:.56,armX:0,armY:1.5,armZ:0};
Object.assign(GOLEM_SIZE,{walkobs:1.75,oortwhale:1.75});Object.assign(HEAD,{walkobs:4.15*1.75,oortwhale:(2.15+AIR_H)*1.75});
MATTERS.stone+=' walkobs';MATTERS.ward+=' oortwhale';WEAPONS.arcane+=' walkobs';WEAPONS.blunt+=' oortwhale';
const orbOf={
 icespire:()=>planet('#3fb4de',[['#a5ecf2',.5,.72,.15,-.35],['#2a86c4',.95,1.15,.15,-.35],['#d9faf8',1.3,1.5,.15,-.35],['#2a86c4',2.05,2.3,.15,-.35],['#ffffff',0,.13,.75,.45]],0),
 crystal:()=>planet('#dc4a30',[['#f0804e',.75,1.05,.1,.2],['#a83224',1.6,1.95,.1,.2],['#fff1e6',0,.36,.1,.2],['#8f2a20',0,.17,1.35,.35],['#a83224',0,.26,-1.2,.3]],0),
 moon:()=>planet('#e4e8f4',[['#c3c9da',0,.26,1.05,-.45],['#c3c9da',0,.18,1.5,.4],['#b4bbd0',0,.14,.6,.35],['#c3c9da',0,.24,-1.1,.4]],0),
 jupiter:()=>planet('#e6c49a',[['#c98a5a',.7,.9,.05,.1],['#f6e6cc',1.1,1.3,.05,.1],['#b87048',1.5,1.72,.05,.1],['#d9a878',2,2.2,.05,.1],['#c4523a',0,.2,1.75,.3]],0),
 saturn:()=>[...planet('#ecc796',[['#d9a86a',.9,1.15,.05,.1],['#f6e0b8',1.5,1.7,.05,.1]],0),[new T.TorusGeometry(.78,.1,8,36).scale(1,1,.3).rotateX(Math.PI/2),'#c9a46a',0,0,0,.3,.28],[new T.TorusGeometry(.95,.05,8,36).scale(1,1,.3).rotateX(Math.PI/2),'#f0ddb0',0,0,0,.3,.28]]};
const orbMade={},OBS_RGB={icespire:'130,225,255',crystal:'255,120,70',moon:'235,240,255',jupiter:'255,214,150',saturn:'255,214,140'};
// 행성을 바꿔 달고 돌림. 각성 공격이 남은 동안에는 청록빛 고리가 돎
function poseObs(u,m,l,r,body,now,walk){
 const d=m.userData,k=u.carry||null;
 if(d.orbK!==k){d.orbK=k;if(d.orb)d.body.remove(d.orb);d.orb=null;if(k&&orbOf[k]){d.orb=(orbMade[k]||(orbMade[k]=sculpt(orbOf[k]()))).clone();d.orb.scale.setScalar(.92);if(d.ghost)asGhost(d.orb,false,d.ghost=='wait');d.body.add(d.orb)}}
 if(d.orb){d.orb.position.set(0,OBS_Y+Math.sin(now*.12)*.07,0);d.orb.rotation.y=now*.06}
 if(!l)return;l.rotation.x=walk*.2;r.rotation.x=-walk*.2;l.position.y=.56+Math.max(0,walk)*.1;r.position.y=.56+Math.max(0,-walk)*.1;body.position.y=Math.abs(walk)*.05;body.rotation.z=walk*.035;
}
// ---- 오르트고래 ----
// 별자리가 비치는 반투명한 남빛 고래. 꼬리(arm)와 지느러미(leg)가 천천히 헤엄침
const whaleMat=toon.clone();whaleMat.transparent=true;whaleMat.opacity=.74;whaleMat.spirit=true;
const STARS_W=[[-.34,1.28,.62],[-.1,1.44,.42],[.18,1.42,.66],[.36,1.24,.34],[.3,1.34,-.1],[.06,1.5,-.1],[-.26,1.36,-.24],[-.06,1.4,-.56],[.16,1.3,-.78]];
unitParts.oortwhale=COL.map(c=>{
 const deep='#4560c8',pale='#a9bdf5',body=sculpt([[ball(.56).scale(1.02,.84,1.5),deep,0,1.02,.12],[ball(.5).scale(.96,.56,1.42),pale,0,.84,.2],limb(deep,0,1.02,-.5,0,1.08,-1.22,.4,.14,14),[cone(.14,.34,7),deep,0,1.46,-.5,-.7],
  [new T.TorusGeometry(.5,.05,8,26).scale(1,.84,1),c,0,1.02,-.22],...both(s=>[...noInk([[ball(.065),'#ffffff',s*.46,1.06,.6],[ball(.04),'#141a3c',s*.49,1.06,.63]]),limb(pale,s*.16,.66,.78,s*.13,.62,.1,.02)]),[box(.5,.04,.1),'#1d2a63',0,.9,.9,.3],
  ...noInk([...STARS_W.map(([x,y,z],i)=>[new T.OctahedronGeometry(i%3?.055:.085,0),i%2?'#fff3c4':'#d6f0ff',x,y,z]),...STARS_W.slice(1).map((q,i)=>{const p=STARS_W[i];return limb('#9fc4ff',...p,...q,.018,.018,4)})])]);
 const spirit=o=>{o.traverse(q=>{if(q.material===toon)q.material=whaleMat});return o};
 return{body:spirit(body),
  leg:spirit(sculpt([limb(deep,0,0,0,0,-.2,-.16,.13,.1,8),[ball(.2).scale(1.1,.22,1.7),deep,0,-.28,-.34,.7]])),
  arm:spirit(sculpt([limb(deep,0,0,.1,0,.04,-.42,.17,.08,10),...both(s=>[[ball(.26).scale(1.45,.24,.75),deep,s*.3,.08,-.6,0,s*.22,s*.5]]),...noInk([[new T.OctahedronGeometry(.045,0),'#fff3c4',.32,.16,-.6],[new T.OctahedronGeometry(.045,0),'#d6f0ff',-.3,.16,-.64]])]))};
});
FRAMES.oortwhale={legX:.56,legY:.92,armX:0,armY:1.08,armZ:-1.2};
function poseWhale(u,m,arm,body,l,r,now,blow){
 const t=now*.16+u.off.x,stop=stopped(u);arm.rotation.set(stop?0:Math.sin(t*1.5)*.38-blow*.5,0,0);l.rotation.set(Math.sin(t)*.3,0,-.75-Math.cos(t)*.18);r.rotation.set(Math.sin(t)*.3,0,.75+Math.cos(t)*.18);
 body.rotation.x=stop?.1:Math.sin(t)*.07+blow*.22;body.position.y=Math.sin(t)*.06;l.position.y=r.position.y=.92+body.position.y;arm.position.y=1.08+body.position.y-Math.sin(body.rotation.x)*-1.2;
}
// 둘레에 피어오르는 오로라: 세로로 늘어진 빛의 장막
function auroraAt(x,y,R,now,a,h=60){
 const t=now*.05;for(let j=0;j<3;j++){const pts=[],n=20;for(let i=0;i<=n;i++){const b=(i/n-.5)*2.5+j*TAU/3+t*(j%2?-.5:.5),w=R*(1+.14*Math.sin(t*3+i*.6+j));pts.push([x+Math.cos(b)*w,y+Math.sin(b)*w,h*(.55+.45*Math.sin(t*2.4+i*.45+j*2))])}
  for(let i=0;i<n;i++){const[p,q]=[pts[i],pts[i+1]],lo=up(p[0],p[1],8),hi=up(p[0],p[1],8+p[2]),hj=up(q[0],q[1],8+q[2]),lj=up(q[0],q[1],8),edge=Math.sin((i+.5)/n*Math.PI),gr=g.createLinearGradient(lo.x,lo.y,hi.x,hi.y),col=['110,255,200','130,170,255','215,140,255'][j];
   gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(.3,`rgba(${col},.85)`);gr.addColorStop(1,`rgba(${col},0)`);fade(a*edge);g.fillStyle=gr;g.beginPath();g.moveTo(lo.x,lo.y);g.lineTo(hi.x,hi.y);g.lineTo(hj.x+.6,hj.y);g.lineTo(lj.x+.6,lj.y);g.fill()}}
}
// 얼음비 한 자리. 겹쳐 이어지므로 자리마다 몇 가닥만 그림
function drawRainGround(z){const a=clamp01(z.t/.6);setFxPx(z);fade(a*.55);ring(z.x,z.y,z.r,null,z.side?'#ff9fb01c':'#8fd8ff24');fade(a*.3);ring(z.x,z.y,z.r,z.side?'#ffb0bc55':'#bfeaff55')}
function drawRain(z,now){
 setFxPx(z);const a=clamp01(z.t/.6),n=z.last?16:5;
 for(let i=0;i<n;i++){const v=(now*.075+wob(i,z.id%97))%1,turn=Math.floor(now*.075+wob(i,z.id%97)),b=wob(i+turn*3,z.id%89)*TAU,d=z.r*Math.sqrt(wob(i+turn*5,z.id%83))*.95,x=z.x+Math.cos(b)*d,y=z.y+Math.sin(b)*d;
  if(v<.7){const h=78*(1-v/.7),p=up(x+h*.12,y,h),q=up(x+(h+17)*.12,y,h+17);fade(a);path([{x:q.x,y:q.y},{x:p.x+2.3*fxPx,y:p.y-5*fxPx},{x:p.x,y:p.y},{x:p.x-2.3*fxPx,y:p.y-5*fxPx}],'#e8fbff','#8fd8ffcc',.8)}
  else{const k=(v-.7)/.3;fade(a*(1-k));const p=up(x,y,3);for(let j=0;j<3;j++)dot({x:p.x+(j-1)*8*k*fxPx,y:p.y-Math.sin(k*Math.PI)*8*fxPx},1.8,'#dff4ff');glow(p,8,'190,235,255',.6)}}
}
RITE_FX.whaleFall=(f,k)=>{const now=k*26;fade((1-k)*1.2);glow(up(f.x,f.y,40+40*k),70*(1-k*.4),'140,190,255',.7);auroraAt(f.x,f.y,16+46*easeOut(k*1.3),now*2+f.id,clamp01((1-k)*1.7),95+60*k);
 for(let i=0;i<22;i++){const a=i*2.4+k*1.6,d=(8+i%6*9)*(.5+easeOut(k*1.4));fade(1-k);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,34+k*(26+i%5*17)),4.4*(1-k*.5),a+k*5,['#fff3c4','#9fffd8','#c9b0ff','#9fc4ff'][i%4])}};
RITE_SOUNDS.whaleFall=({tone,noise})=>{tone({f:196,to:82,dur:1.6,vol:.24,rise:.1});tone({f:294,to:123,at:.15,dur:1.4,vol:.13,rise:.1});[1568,1865,2349,2093].forEach((f,i)=>tone({f,at:.3+i*.18,dur:.5,vol:.05}));noise({f:5200,to:2400,pass:'highpass',at:.3,dur:1.2,vol:.09,rise:.3})};

// ---- 천문대의 능력 ----
RITE_FX.obsNova=(f,k)=>{const o=easeOut(k*1.8);fade((1-k)*1.7);ring(f.x,f.y,f.r*o,'#dff8ff','#5fc8ff2e');ring(f.x,f.y,f.r*easeOut(k*1.8-.18),'#8fe3ff');for(let i=0;i<16;i++){const a=i*TAU/16+.2,d=f.r*o,p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,4);path([{x:p.x-4*fxPx,y:p.y},{x:p.x+2*fxPx,y:p.y-(20+i%3*7)*fxPx*(1-k)},{x:p.x+5*fxPx,y:p.y}],i%2?'#c9f2ff':'#8fd8f8')}};
RITE_SOUNDS.obsNova=({tone,noise})=>{noise({f:3000,to:800,pass:'bandpass',q:1.6,dur:.3,vol:.14});tone({f:880,to:1320,dur:.2,vol:.07})};
RITE_FX.obsWard=(f,k)=>{const o=easeOut(k*2.4);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#ffe3b0','#ffd28a26');sigil(f.x,f.y,f.r*.8*o,8,3,k*1.4,'#ffdca0',2.2);glow(up(f.x,f.y,70),34*(1-k*.5),'255,214,150',.8)};
RITE_SOUNDS.obsWard=({tone})=>{[392,523,659].forEach((f,i)=>tone({f,at:i*.07,dur:.5,vol:.08,rise:.04}))};
RITE_FX.obsCrash=(f,k)=>{const o=easeOut(k*3),out=clamp01((1-k)*1.9);fade(out);for(let i=0;i<7;i++)groundCrack(f,i*TAU/7+.2,f.r*(i%2?.6:.92),6-i%2*2,o,i+2,1-k);fade((1-k)*1.5);ring(f.x,f.y,f.r*o,'#ffe3b0','#e0a24a2e');glow(up(f.x,f.y,12),f.r*.9*(1-k),'255,205,120',.9);
 for(let i=0;i<15;i++){const a=i*2.4,d=f.r*(.2+.75*wob(i,3))*o,h=Math.sin(clamp01(k*1.5)*Math.PI)*(20+40*wob(i,4));chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),3+3.4*wob(i,5),i+k*9,i%3?'#8a7762':'#ffd98a')}};
RITE_SOUNDS.obsCrash=({tone,noise})=>{tone({f:110,to:34,dur:.55,vol:.5});noise({f:1400,to:120,dur:.45,vol:.34})};
SKILL_FX.surge=(f,k)=>{const o=easeOut(k*2.4),p=up(f.x,f.y,106);fade((1-k)*1.7);ring(f.x,f.y,18+44*o,'#8df0e6','#5fc8ff33');sigil(f.x,f.y,52*o,8,3,k*3,'#8df0e6',2.6);glow(p,(56-20*k),'120,240,225',.85);for(let i=0;i<3;i++){const a=i*TAU/3+k*5;taper([0,.25,.5,.75,1].map(v=>({x:p.x+Math.cos(a-v*1.3)*(24+10*o)*fxPx,y:p.y+Math.sin(a-v*1.3)*(11+5*o)*fxPx})),v=>5*(1-v)+.3,i%2?'#ffe08a':'#dffffa')}
 for(let i=0;i<14;i++){const a=i*2.4,d=(14+i%5*9)*o;dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.3)*Math.PI)*(30+i%4*14)),3*(1-k*.5),i%2?'#bfeaff':'#5fc8ff')}};
SKILL_SOUNDS.surge=({tone,noise},r)=>{noise({f:260,to:1500,pass:'bandpass',q:.9,dur:.8*r,vol:.34,rise:.15});tone({f:82,to:55,dur:.8*r,vol:.3});[523,784,1047].forEach((f,i)=>tone({f,at:(.1+i*.09)*r,dur:.5,vol:.07}))};
// 화성의 광선: 천문대 위의 행성에서 겨눈 적까지. 맞힐수록 굵어짐
function drawRay(u,now){
 const t=u.ray,c=carryOf().crystal,k=clamp01((u.rayHeat||0)*c.up/(c.max-1)),h=headOf(u)-1.3*GOLEM_SIZE.walkobs*unitSize(),a=scr(u.x,u.y,h),bent=S.rifts.find(z=>z.side!==u.side&&z.t>0&&z.left>0&&riftGuards(z,t)),b=bent?riftEye(bent.x,bent.y):t.base?scr(t.x,t.y,1.6):BUILDINGS[t.kind]?scr(t.x,t.y,1.2*buildingSize(t.kind)):scr(t.x,t.y,headOf(t)*.45+(airUnit(t)?AIR_H*unitSize()*.5:0)),w=(1+k*1.1)*(1+.13*Math.sin(now*2.3));setFxPx(u);g.lineCap='round';
 for(const[r,col,al]of[[9,'#ff3d1a',.28],[5,'#ff6a2a',.75],[2,'#fff0c8',1]]){fade(al);g.strokeStyle=col;g.lineWidth=Math.max(r>8?3:r>4?1.8:.9,r*w*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 fade(1);for(let i=0;i<4;i++){const q=(now*.09+i/4)%1;glow({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q},6+4*k,'255,225,150',.8)}glow(a,15+7*k,'255,120,50',.85);glow(b,14+11*k,'255,130,50',.8);
}
// ---- 봉인의 책갈피 ----
// 커다란 책장 두 쪽이 건물을 덮고, 가운데에 붉은 책갈피가 꽂힘. k는 덮인 정도
function bookOver(t,k,now){
 setFxPx(t);const s=buildingSize(t.kind)*(WIDE?2.05:1.08)*fxPx,c=up(t.x,t.y,4),H=62*s,W=42*s,open=(1-k)*26*s,P=(x,y)=>({x:c.x+x,y:c.y-y});
 for(const d of[-1,1]){const o=d*open;
  path([P(o,0),P(o+d*W*.5,-7*s),P(o+d*W,1*s),P(o+d*W*.97,H*.9),P(o+d*W*.5,H*.84),P(o,H)],'#6d4a8e','#33264f',2);
  path([P(o,3*s),P(o+d*W*.5,-3*s),P(o+d*W*.92,5*s),P(o+d*W*.9,H*.88),P(o+d*W*.48,H*.83),P(o,H*.97)],d<0?'#f6ead0f2':'#fff6e0f2','#b99a6c',1);
  g.strokeStyle='#8f74b0aa';g.lineWidth=Math.max(.8,1.6*s/fxPx*fxPx*.6);for(let i=0;i<5;i++){const y=H*(.24+i*.13);g.beginPath();g.moveTo(c.x+o+d*W*.12,c.y-y-1*s);g.quadraticCurveTo(c.x+o+d*W*.48,c.y-y+4*s,c.x+o+d*W*(.8-i%2*.16),c.y-y-2*s);g.stroke()}}
 if(k>.55){const q=clamp01((k-.55)/.45),w=6.5*s,top=H*1.12,bot=H*(1.12-.86*easeOut(q)),sw=Math.sin(now*.09)*1.6*s;path([P(-w,top),P(w,top),P(w+sw,bot),P(sw,bot+7*s),P(-w+sw,bot)],'#d8382f','#7a1713',1.6);path([P(-w*.5,top),P(-w*.1,top),P(-w*.1+sw,bot+8*s),P(-w*.5+sw,bot+4*s)],'#ff8a78')}
}
RITE_FX.bookmark=(f,k)=>{const o=easeOut(k*3);fade((1-k)*1.9);ring(f.x,f.y,f.r*(1.5-.5*o),'#ff9a86','#8a5fd033');sigil(f.x,f.y,f.r*1.1*o,6,2,-k*2,'#d9c8ff',2.4);for(let i=0;i<10;i++){const a=i*TAU/10+k*3,d=f.r*(1.5-.8*o);fade((1-k)*1.3);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,16+k*44),6*(1-k*.5),a+k*7,i%2?'#fff6e0':'#d9c8ff')}};
RITE_SOUNDS.bookmark=({tone,noise})=>{noise({f:900,to:3000,pass:'bandpass',q:1,dur:.22,vol:.2,rise:.08});noise({f:700,to:200,at:.24,dur:.16,vol:.4});tone({f:130,to:82,at:.24,dur:.3,vol:.34});tone({f:660,to:440,at:.3,dur:.5,vol:.08})};

// ---- 매 순간 보이는 것 ----
const sealed=t=>t.booked>0&&t.iso>0;
function drawWalkobsGround(vis){for(const z of S.rains)if(!z.side||vis(z))drawRainGround(z);g.globalAlpha=1}
function drawWalkobs(now,vis){
 g.save();const seen=o=>!o.side||vis(o);
 for(const u of S.units){if(u.hp<=0||!seen(u))continue;
  if(u.kind=='oortwhale'&&!(u.veil>0)){setFxPx(u);auroraAt(u.x,u.y,u.r+22,now+u.off.x*9,stopped(u)?.35:.9,92)}
  if(isObs(u)){setFxPx(u);const top=scr(u.x,u.y,headOf(u)-1.3*GOLEM_SIZE.walkobs*unitSize());
   if(u.ray&&u.ray.hp>0&&seen(u.ray))drawRay(u,now);
   if(u.carry&&!(u.hush>0)&&!u.phantom){fade(.6);glow(top,26,OBS_RGB[u.carry],.5)}
   if(u.sunShots>0)for(let i=0;i<u.sunShots;i++){const a=i*TAU/u.sunShots+now*.12;fade(1);glow({x:top.x+Math.cos(a)*23*fxPx,y:top.y+Math.sin(a)*9*fxPx},8,'255,190,90',.95);dot({x:top.x+Math.cos(a)*23*fxPx,y:top.y+Math.sin(a)*9*fxPx},2.6,'#fff0c8')}}}
 for(const z of S.rains)if(seen(z))drawRain(z,now);
 for(const P of S.p)for(const t of P.towers)if(t.lane!==null&&sealed(t)&&seen(t)){fade(.96);bookOver(t,easeOut(clamp01(Math.min((t.booked-t.iso)*3.4,t.iso*3.4))),now)}
 g.restore();g.globalAlpha=1;
}
// 다음 능력까지의 막대: 에너지 막대 바로 아래
function barsWalkobs(vis){
 for(const u of S.units){if(!isObs(u)||u.hp<=0||u.phantom||!u.carry||u.side&&!vis(u))continue;
  const c=carryOf()[u.carry],own=!!ORBITS[u.carry],k=own?1-(u.orbit||0)/c.gap:u.carry=='crystal'?Math.min(1,(u.rayHeat||0)*c.up/(c.max-1)):1-Math.max(0,u.cd)/c.gap,p=scr(u.x,u.y,headOf(u)),w=26*(WIDE?.7:1)*mk,t=WIDE?7:4;
  g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+2*t+1,w,t-1);g.fillStyle=u.hush>0?'#8a8f9c':`rgb(${OBS_RGB[u.carry]})`;g.fillRect(p.x-w/2,p.y+2*t+1,w*clamp01(k),t-1)}
}
function labelWalkobs(label,vis){for(const P of S.p)for(const t of P.towers)if(t.lane!==null&&sealed(t)&&(!t.side||vis(t)))label(t,2.9*buildingSize(t.kind),'봉인 '+secsLeft(t.iso),'#ffb3a3')}
