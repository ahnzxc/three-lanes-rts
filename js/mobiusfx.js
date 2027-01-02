if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 학회의 뫼비우스 궤도기구의 모형, 이펙트, 소리, 글자. 규칙은 mobius.js. 모양일 뿐이고 판정에는 영향이 없음
const MOB_B='#d9a441',MOB_D='#9a6a24',MOB_L='#ffd98a',RIFT_IN='#3fe0cf',RIFT_OUT='#ffc53d',CORE_Y=2.14; // CORE_Y: 수정의 높이
const RIFT_RGB={in:'70,232,214',out:'255,200,80'};
// 에메랄드빛 반투명 정이십면체. 모서리에는 밝은 선이 있고 가운데에 작은 빛이 떠 있음
const emeraldMat=toon.clone();emeraldMat.transparent=true;emeraldMat.opacity=.66;emeraldMat.spirit=true;
const icoEdges=r=>{
 const p=new T.IcosahedronGeometry(r,0).attributes.position,V=[],E=[];
 for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i);if(!V.some(o=>o.distanceTo(v)<.01))V.push(v)}
 const d=Math.min(...V.slice(1).map(v=>v.distanceTo(V[0])))+.02;V.forEach((a,i)=>V.forEach((b,j)=>{if(j>i&&a.distanceTo(b)<d)E.push([a,b])}));return E};
const ringBand=(r,w,col,inlay)=>[[new T.TorusGeometry(r,w,8,44).scale(1,1,1.5),col],...(inlay?noInk([[new T.TorusGeometry(r+w*.55,w*.5,6,44).scale(1,1,1.7),inlay]]):[])];
const beads=(r,n,col)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n;return[ball(.075),col,Math.cos(a)*r,Math.sin(a)*r,0]});
unitParts.mobius=COL.map(c=>{
 // 황동 수레: 밑판, 진영 색 띠, 톱니바퀴, 수정을 받치는 두 팔
 const body=sculpt([[box(1.16,.2,1.5),MOB_D,0,.52],[box(1.22,.1,1.56),c,0,.65],[cyl(.5,.6,.22,16),MOB_B,0,.8],[cyl(.36,.46,.16,16),MOB_D,0,.98],[cyl(.2,.3,.16,12),MOB_L,0,1.12],
  ...Array.from({length:10},(_,i)=>{const a=i*TAU/10;return[box(.14,.16,.12),MOB_L,Math.sin(a)*.6,.8,Math.cos(a)*.6,0,0,a]}),
  ...both(s=>[limb(MOB_B,s*.5,.72,0,s*.98,1.12,0,.1,.085),limb(MOB_B,s*.98,1.1,0,s*1.28,1.62,0,.085,.07),limb(MOB_B,s*1.28,1.6,0,s*1.36,CORE_Y,0,.07,.06),[ball(.13),c,s*1.36,CORE_Y,0],[ball(.11),MOB_L,s*.98,1.11,0],
   [cyl(.13,.13,.1,10),MOB_L,s*.42,.74,.66],[cyl(.1,.1,.34,8),'#5a4322',s*.42,.86,-.6],[ball(.11),RIFT_IN,s*.42,1.06,-.6]]),
  [box(.5,.22,.1),'#2d4a44',0,.52,.77],...noInk([[box(.38,.1,.06),RIFT_IN,0,.52,.82]])]);
 [['ring0',ringBand(.86,.055,MOB_B,RIFT_IN).concat(beads(.86,4,RIFT_IN))],['ring1',ringBand(.99,.055,MOB_B,RIFT_OUT).concat(beads(.99,4,RIFT_OUT))],['ring2',ringBand(1.12,.05,MOB_L).concat(beads(1.12,3,c))],['ring3',ringBand(1.25,.06,MOB_D).concat(beads(1.25,2,MOB_L))]]
  .forEach(([name,parts],i)=>{const o=sculpt(parts);o.name=name;o.position.y=CORE_Y;o.rotation.set(.5+i*.72,i*1.05,i*.4);body.add(o)});
 const shell=sculpt([[new T.IcosahedronGeometry(.66,0),'#27c983']]);shell.traverse(o=>{if(o.material===toon)o.material=emeraldMat});
 const core=sculpt(noInk([[new T.OctahedronGeometry(.19,0),'#eafff4'],...icoEdges(.665).map(([a,b])=>limb('#b6ffdd',a.x,a.y,a.z,b.x+1e-4,b.y,b.z,.022,.022,5))])),arm=new T.Group();arm.add(shell,core);
 const wheel=s=>[[new T.TorusGeometry(.29,.065,8,20).rotateY(Math.PI/2),MOB_B,s*.68,0,0],[ball(.1),MOB_L,s*.7,0,0],...[0,1,2].map(i=>{const a=i*Math.PI/3;return limb(MOB_D,s*.68,Math.cos(a)*.28,Math.sin(a)*.28,s*.68+1e-4,-Math.cos(a)*.28,-Math.sin(a)*.28,.035,.035,6)})];
 return{body,leg:sculpt([limb('#5a4322',-.66,0,0,.66,0,0,.06,.06,8),...both(wheel)]),arm};
});
Object.defineProperty(GOLEM_SIZE,'mobius',{get:()=>WIDE?1.5:1.12,enumerable:true});Object.defineProperty(HEAD,'mobius',{get:()=>3.62*GOLEM_SIZE.mobius,enumerable:true}); // 좁은 화면은 유닛이 이미 크게 보여 덜 키움
MATTERS.metal+=' mobius';
WEAPONS.emerald='mobius';SHOTS.emerald={rgb:'60,235,150',col:'#5ff0ac',r:5.6};
WEAPON_FX.emerald=(p,d,s,k)=>{glow(p,20*s,'60,235,150',.85*(1-k));const e=easeOut(k*3);if(k<.6)starburst(p,(6+13*e)*s*(1-k),5,d+k*2,'#d8ffe9');const R=(5+14*e)*s*fxPx,six=[0,1,2,3,4,5].map(i=>({x:p.x+Math.cos(i*TAU/6+k)*R,y:p.y+Math.sin(i*TAU/6+k)*R}));fade(1-k);path(six,null,'#4fe0a0',2.2*(1-k)+.4);for(let i=0;i<5;i++)chip(off(p,i*1.257+d,(7+15*e)*s),3.2*s*(1-k),i+k*6,i%2?'#eafff4':'#35d48d')};
WEAPON_SOUNDS.emerald=({tone,noise},v)=>{tone({f:1180*v,to:590*v,type:'triangle',dur:.16,vol:.2});tone({f:1770*v,dur:.22,vol:.07});noise({f:3200*v,to:1400*v,pass:'bandpass',q:3,dur:.06,vol:.2})};
SHOT_SOUNDS.emerald=({tone},v)=>{tone({f:740*v,to:1480*v,type:'triangle',dur:.12,vol:.15});tone({f:1110*v,dur:.16,vol:.05})};
// 바퀴가 구르고 고리들이 서로 다른 축으로 돎. 입구와 출구가 열려 있는 동안에는 고리 두 개가 떨어져 나가 있음
function poseMobius(u,m,now,still=true,blow=0){
 const d=m.userData,away=!u.phantom&&S.rifts.some(z=>z.by===u.id&&z.t>0),full=clamp01((u.energy||0)/ENERGY.max),t=now*.05;
 d.orbs=d.orbs||[0,1,2,3].map(i=>d.body.getObjectByName('ring'+i));
 d.l.rotation.x=d.r.rotation.x=still?0:now*.45;d.body.position.y=still?0:Math.abs(Math.sin(now*.9))*.025;
 d.orbs.forEach((o,i)=>{o.visible=i>1||!away;const v=(i%2?-1:1)*(1+i*.23);o.rotation.set(.5+i*.72+t*v*.8,i*1.05+t*v*1.15,i*.4+t*v*.35)});
 d.arm.position.set(0,CORE_Y+Math.sin(now*.11)*.05,0);d.arm.rotation.set(Math.sin(t*.7)*.25,t*1.5,0);d.arm.scale.setScalar(1+.05*full*Math.sin(now*.3)+blow*.14);
}
// ---- 세워진 고리 ----
const riftRingG={};
const riftRing=out=>{
 const col=out?RIFT_OUT:RIFT_IN,k=out?'out':'in';
 if(!riftRingG[k])riftRingG[k]=sculpt([...ringBand(1,.075,MOB_B,col),...beads(1,6,col),...both(s=>[limb(MOB_D,s*.62,-.79,0,s*.86,-1.12,0,.08,.1,8)]),[box(.3,.12,.34),MOB_D,-.88,-1.14,0],[box(.3,.12,.34),MOB_D,.88,-1.14,0],
  ...[0,1,2].map(i=>{const a=Math.PI/2+(i-1)*.42;return[new T.OctahedronGeometry(i==1?.15:.1,0),col,Math.cos(a)*1.18,Math.sin(a)*1.18,0]})]);
 return riftRingG[k].clone();
};
const riftSize=()=>WIDE?.74:1.15;
// 고리가 바라보는 쪽. 길이 옆으로 뻗어 있어도 고리가 선으로 보이지 않게 카메라 쪽으로 조금 돌려 세움
function riftYaw(dir){let a=Math.atan2(dir.x,dir.y);if(a>Math.PI/2)a-=Math.PI;else if(a<-Math.PI/2)a+=Math.PI;return Math.max(-.85,Math.min(.85,a))}
const riftLate=z=>isGuest()||paused?0:acc;
// 입구와 출구의 지금 모양: {x, y, h:가운데의 높이, r:크기, yaw, k:펴진 정도}. 열릴 때는 기구에서 떨어져 나와 날아가 섬
function riftPose(z,out){
 const q=out?z.out:z,past=z.full-z.t+riftLate(z),k=easeOut(clamp01(past/.42)),end=clamp01((z.t-riftLate(z))/.22),u=S.units.find(o=>o.id===z.by&&o.hp>0),R=riftSize(),h=1.24*R;
 const a=u&&k<1?{x:u.x,y:u.y,h:CORE_Y*GOLEM_SIZE.mobius*unitSize(),r:.9*GOLEM_SIZE.mobius*unitSize()}:{x:q.x,y:q.y,h,r:R*.3};
 return{x:a.x+(q.x-a.x)*k,y:a.y+(q.y-a.y)*k,h:a.h+(h-a.h)*k+Math.sin(k*Math.PI)*.9,r:(a.r+(R-a.r)*k)*Math.max(.05,end),yaw:riftYaw(z.dir)+(1-k)*7,k:k*end};
}
function modelRifts(vis){
 for(const z of S.rifts){if(z.t<=0)continue;
  for(const out of[0,1]){if(z.side&&!vis(out?z.out:z))continue;const p=riftPose(z,out),m=model('rift'+z.id+out,()=>riftRing(out),p.x,p.y);m.position.y=p.h;m.scale.setScalar(p.r);m.rotation.y=p.yaw}}
}
// 입구가 지키는 곳: 입구에서 뒤쪽으로 펼쳐진 반원 (차원문의 보랏빛 바닥 원과 구별)
function drawRiftGround(vis){
 for(const z of S.rifts){if(z.t<=0||z.side&&!vis(z))continue;
  const r=riftOf().zone,a0=Math.atan2(-z.dir.y,-z.dir.x),k=clamp01((z.full-z.t)/.5)*clamp01(z.t/.3),pts=[];for(let i=0;i<=26;i++){const a=a0+(i/26-.5)*Math.PI;pts.push(up(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r,1))}
  setFxPx(z);fade(k);path(pts,z.side?'#ff8a8a1c':'#3fe0cf20',null);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.strokeStyle=z.side?'#ffa3a3aa':'#7ff0dcaa';g.lineWidth=Math.max(1,2*fxPx);g.stroke()}
 g.globalAlpha=1;
}
// 고리 안에 차오르는 소용돌이
function drawRiftFilm(z,out,now){
 const p=riftPose(z,out),rgb=RIFT_RGB[out?'out':'in'],R=p.r*.95,tx=Math.cos(p.yaw),ty=-Math.sin(p.yaw),P=(a,v)=>{const c=Math.cos(a)*R*v*50;return scr(p.x+tx*c,p.y+ty*c,p.h+.1+Math.sin(a)*R*v)},c=P(0,0);setFxPx(p);
 const rim=Array.from({length:30},(_,i)=>P(i*TAU/30,1)),far=Math.max(1,...rim.map(q=>Math.hypot(q.x-c.x,q.y-c.y))),gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,far);
 gr.addColorStop(0,out?'rgba(255,252,226,.95)':'rgba(6,40,52,.92)');gr.addColorStop(.45,`rgba(${rgb},.62)`);gr.addColorStop(1,`rgba(${rgb},.34)`);fade(p.k);path(rim,gr);
 for(let j=0;j<4;j++){const s=(out?1:-1)*now*.16+j*TAU/4,pts=Array.from({length:9},(_,i)=>{const v=.12+i/8*.84;return P(s+v*2.5*(out?-1:1),v)});fade(p.k*.85);taper(pts,v=>.8+3.4*Math.sin(v*Math.PI),out?'#fff6d8':'#c9fff6')}
 for(let i=0;i<7;i++){const v=(now*.05+i/7)%1,q=out?v:1-v;fade(p.k*Math.sin(v*Math.PI));dot(P(i*2.4+now*.03,q),1.9,out?'#ffe9a8':'#dffffa')} // 입구는 안으로, 출구는 밖으로 흐름
 fade(p.k*.5);glow(c,far/fxPx*1.35,rgb,.45);
 if(!out){const left=clamp01(z.left/riftOf().most),n=Math.max(1,Math.round(30*left));g.lineCap='round';for(const[w,col,to]of[[5,'#06302f99',30],[3.2,left<.3?'#ff9a6b':'#8ffbe9',n]]){fade(p.k);g.strokeStyle=col;g.lineWidth=Math.max(1.2,w*fxPx);g.beginPath();for(let i=0;i<=to;i++){const q=P(Math.PI/2-i/30*TAU,1.3);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y)}g.stroke()}g.lineCap='butt'} // 둘레의 띠: 더 흡수할 수 있는 양
}
function drawMobius(now,vis){
 if(!S.rifts.length)return;g.save();
 for(const z of S.rifts)if(z.t>0){if(!z.side||vis(z))drawRiftFilm(z,0,now);if(!z.side||vis(z.out))drawRiftFilm(z,1,now)}
 g.restore();g.globalAlpha=1;
}
function labelMobius(label,vis){for(const z of S.rifts)if(z.t>0&&(!z.side||vis(z)))label(z,2.75*riftSize(),'흡수 '+Math.round(riftOf().most-z.left)+'/'+riftOf().most,'#a8fff0')}
// ---- 이펙트와 소리 ----
const riftEye=(x,y)=>scr(x,y,1.3*riftSize()),coreEye=(x,y)=>scr(x,y,CORE_Y*GOLEM_SIZE.mobius*unitSize()+.1);
SKILL_FX.rift=(f,k)=>{
 const c=coreEye(f.x,f.y),o=easeOut(k*2.2);fade((1-k)*1.6);glow(c,(70-25*k),'70,235,170',.8);
 for(const[x,y,col]of[[f.tx,f.ty,RIFT_IN],[f.ax,f.ay,RIFT_OUT]]){if(x===undefined||y===undefined)continue;const e=riftEye(x,y),a=clamp01(k*3.2),b=clamp01(k*3.2-.55);if(b<1){const at=v=>({x:c.x+(e.x-c.x)*v,y:c.y+(e.y-c.y)*v-Math.sin(v*Math.PI)*45*fxPx});fade(1);taper([0,.2,.4,.6,.8,1].map(i=>at(b+(a-b)*i)),v=>.5+6*v,col)}}
 for(let i=0;i<2;i++)halo(c,(16+46*o)*(1-i*.25),3*(1-k),i?RIFT_OUT:RIFT_IN);
 for(let i=0;i<12;i++){const a=i*2.4+k*3,d=(12+34*o)*fxPx;fade((1-k)*1.4);chip({x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d*.7},4*(1-k*.6),a+k*6,['#5ff0ac','#dfffef',RIFT_IN,RIFT_OUT][i%4])}
};
SKILL_SOUNDS.rift=({tone,noise},r)=>{tone({f:220,to:440,dur:.5*r,vol:.16,rise:.08});[659,988].forEach((f,i)=>{tone({f,at:(.1+i*.16)*r,dur:.7*r,type:'triangle',vol:.12});tone({f:f*1.5,at:(.1+i*.16)*r,dur:.4*r,vol:.04})});noise({f:500,to:2600,pass:'bandpass',q:2,dur:.5*r,vol:.18,rise:.2})};
// 빨려 든 것이 수정 속을 가로지름. f.k: 무기, f.big: 범위 공격
RITE_FX.riftPass=(f,k)=>{
 const sh=SHOTS[f.k]||SHOTS.arcane,e=riftEye(f.x,f.y),c=coreEye(f.tx,f.ty),s=f.big?1.7:1;
 if(k<.35){const v=k/.35;fade(1-v);halo(e,(30-24*v)*riftSize()/.74,3,'#c9fff6');glow(e,24*s,sh.rgb,.9)}
 const v=clamp01((k-.12)/.76);if(v<=0||v>=1)return;
 const w=34*unitSize()/UNIT_SCALE*(WIDE?1:.8)*fxPx,at=v=>({x:c.x+(v-.5)*w*1.5,y:c.y+Math.sin(v*TAU)*w*.26}),p=at(v),q=at(Math.max(0,v-.12)),a=Math.atan2(p.y-q.y,p.x-q.x);
 fade(Math.sin(v*Math.PI)*1.5);glow(c,30*s,sh.rgb,.5);glow(p,12*s,sh.rgb,.95);
 if(f.k=='arrow'){path([off(p,a,8),off(p,a+2.5,4.5),off(p,a+Math.PI,2),off(p,a-2.5,4.5)],'#fff6dc');taper([at(Math.max(0,v-.3)),q,p],v=>.4+1.8*v,sh.col)}
 else{taper([at(Math.max(0,v-.36)),at(Math.max(0,v-.24)),q,p],v=>.4+4.4*s*v,sh.col);dot(p,3.6*s,'#ffffff')}
};
RITE_SOUNDS.riftPass=({tone,noise},r,f)=>{noise({f:2400,to:500,pass:'bandpass',q:2.5,dur:.2,vol:f&&f.big?.24:.13});tone({f:f&&f.big?330:520,to:f&&f.big?165:260,dur:.22,vol:.1})};
RITE_FX.riftSpit=(f,k)=>{const e=riftEye(f.x,f.y),o=easeOut(k*3),sh=SHOTS[f.k]||SHOTS.arcane;fade((1-k)*1.7);glow(e,(f.r?46:30)*(1-k*.4),RIFT_RGB.out,.9);glow(e,18,sh.rgb,.8);halo(e,(8+28*o)*riftSize()/.74,3*(1-k),'#fff0b8');
 const a=f.tx===undefined?0:Math.atan2(f.ty-f.y,f.tx-f.x);for(let i=0;i<7;i++){const b=a+(i-3)*.26,d=(10+26*o)*fxPx;chip({x:e.x+Math.cos(b)*d,y:e.y+Math.sin(b)*d*.8},3.4*(1-k),b+k*5,i%2?'#ffe9a8':sh.col)}};
RITE_SOUNDS.riftSpit=({tone,noise},r,f)=>{tone({f:392,to:880,type:'triangle',dur:.14,vol:.16});noise({f:900,to:3200,pass:'bandpass',q:1.6,dur:.13,vol:f&&f.r?.26:.15})};
RITE_FX.riftMove=(f,k)=>{const e=riftEye(f.x,f.y);fade((1-k)*1.6);halo(e,(6+30*easeOut(k*2))*riftSize()/.74,3*(1-k),RIFT_OUT);glow(e,30*(1-k),RIFT_RGB.out,.8)};
RITE_SOUNDS.riftMove=({tone})=>tone({f:784,to:1175,type:'triangle',dur:.2,vol:.07});
RITE_FX.riftEnd=(f,k)=>{for(const[x,y,rgb,col]of[[f.x,f.y,RIFT_RGB.in,RIFT_IN],[f.tx,f.ty,RIFT_RGB.out,RIFT_OUT]]){const e=riftEye(x,y),v=easeOut(k*1.6);fade((1-k)*1.6);glow(e,34*(1-v)+6,rgb,.9);halo(e,30*(1-v)*riftSize()/.74,2.6,col);for(let i=0;i<6;i++){const a=i*TAU/6+k*4,d=34*(1-v)*fxPx;dot({x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d},2*(1-k),'#ffffff')}}};
RITE_SOUNDS.riftEnd=({tone})=>{tone({f:880,to:330,dur:.4,vol:.1});tone({f:660,to:247,type:'triangle',dur:.45,vol:.08})};
RITE_FX.riftBreak=(f,k)=>{for(const[x,y,rgb,col]of[[f.x,f.y,RIFT_RGB.in,RIFT_IN],[f.tx,f.ty,RIFT_RGB.out,RIFT_OUT]]){const e=riftEye(x,y),o=easeOut(k*2.2);fade((1-k)*1.8);glow(e,62*(1-k),rgb,.9);if(k<.4)starburst(e,(14+44*o)*(1-k),8,k*2,'#ffffff');
 for(let i=0;i<16;i++){const a=i*2.4,d=(10+(24+i%5*11)*o)*fxPx;chip({x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d*.85+k*k*46*fxPx},(6-i%3)*(1-k*.7),a+k*9,i%3?col:'#ffffff')}}};
RITE_SOUNDS.riftBreak=({tone,noise})=>{noise({f:5200,to:1400,pass:'highpass',dur:.5,vol:.3});[1760,1397,1109,831].forEach((f,i)=>tone({f,at:i*.05,dur:.3,type:'triangle',vol:.1}));tone({f:150,to:60,dur:.4,vol:.3})};
// ---- 화염구가 본부에서 쏘아지는 순간 (날아가는 모양은 flamefx.js의 drawFireball) ----
RITE_FX.fireShot=(f,k)=>{const c0=fireTint(f),p=up(f.x,f.y,FIRE_MUZZLE),a=-Math.PI/2,o=easeOut(k*2.6);fade((1-k)*1.9);glow(p,74*(1-k*.6),c0.far,.9);glow(p,36*(1-k),c0.near,1);if(k<.5)starburst(p,(18+30*o)*(1-k),8,k*2,c0.tip);halo(p,10+46*o,4*(1-k),c0.line);
 for(let i=0;i<12;i++){const b=a+(i-5.5)*.19,q=v=>({x:p.x+Math.cos(b)*(14+v*(40+i%4*16))*fxPx,y:p.y+(Math.sin(b)*(14+v*(40+i%4*16))*.8-Math.sin(v*Math.PI)*22)*fxPx});fade((1-k)*1.5);fireSpark(q(Math.max(0,o-.16)),q(o),1.3,c0.spark)}
 for(let i=0;i<5;i++){fade(Math.sin(k*Math.PI)*.45);stamp(smokeBlob,{x:p.x+Math.cos(i*1.3)*(10+k*26)*fxPx,y:p.y-(k*30+i*4)*fxPx},(16+k*22)*fxPx)}};
RITE_SOUNDS.fireShot=({tone,noise})=>{tone({f:150,to:52,dur:.34,vol:.5});noise({f:1500,to:240,dur:.34,vol:.4});noise({f:420,to:1300,pass:'bandpass',q:.9,at:.08,dur:.8,vol:.2,rise:.12})};
