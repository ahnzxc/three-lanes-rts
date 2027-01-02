if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 왕의 오른팔의 모형, 던지는 동작, 날아가는 유닛, 착지, 소리. 규칙은 rightarm.js. 모양일 뿐이고 판정에는 영향이 없음

// 오른팔만 유난히 굵고, 왕실 문장(왕관)이 새겨진 금빛 팔 갑옷을 낌. 왼팔은 맨팔. 오른팔(arm)은 어깨에서 아래로 늘어져 어깨를 축으로 돎
const GIANT_SKIN='#eab98a',GIANT_D='#c98f62',GIANT_HAIR='#6b3f2a';
unitParts.rightarm=COL.map(c=>{
 const crown=(x,y,z,s=1)=>noInk([plate('#fff6d0',[[-.17,-.1],[.17,-.1],[.2,.13],[.09,.03],[0,.17],[-.09,.03],[-.2,.13]].map(([a,b])=>[a*s,b*s]),.04,x,y,z),[box(.34*s,.05*s,.06),'#d64545',x,y-.13*s,z+.02]]);
 return{
  body:sculpt([[cyl(.52,.5,.34,14),'#4a3d52',0,.5],[cyl(.66,.52,.66,14),GIANT_SKIN,0,.94],[box(.84,.5,.1),'#7c5136',0,.98,.54,-.1],[box(.2,.62,.08),c,.02,.94,.6,-.1],...belt(.56,.64,SADDLE_D,GOLD_C),[box(.5,.34,.08),c,0,.42,.5,-.08],...cape(c,GOLD_C,1.35,1.16,.76,-.5,.2),
   [new T.DodecahedronGeometry(.27,0),GIANT_SKIN,.66,1.2,0],limb(GIANT_SKIN,.66,1.18,0,.86,.72,.14,.17,.15),limb(GIANT_SKIN,.86,.74,.14,.82,.36,.34,.15,.12),[ball(.17),GIANT_SKIN,.82,.3,.38],[cyl(.17,.17,.1,10),SADDLE,.83,.44,.3], // 맨 왼팔
   limb('#7c5136',.5,1.26,.3,-.5,.72,.5,.07,.07),[cyl(.3,.34,.16,12),GIANT_D,0,1.3],
   [ball(.4).scale(1,.98,.95),GIANT_SKIN,0,1.62,.06],[ball(.42).scale(1,.72,.9),GIANT_HAIR,0,1.8,-.04],...beardOf(GIANT_HAIR,1.44,.26,.28,.44),...gaze(1.68,.42,GIANT_HAIR,.16),[ball(.07),GIANT_D,0,1.6,.45],[cyl(.41,.41,.08,14),GOLD_C,0,1.83,.03]]),
  leg:sculpt([[box(.34,.34,.36),'#4a3d52',0,-.02],[box(.42,.22,.54),SADDLE_D,0,-.25,.06],[box(.38,.07,.4),GOLD_C,0,-.1,.01]]),
  arm:sculpt([[new T.DodecahedronGeometry(.42,0),GOLD_C,0,.04,0],[cyl(.44,.44,.09,14),'#d79b2a',0,-.16,0],[box(.3,.16,.5),c,0,.34,0],limb(GIANT_SKIN,0,-.1,0,0,-.42,.03,.27,.25,12),
   limb('#d79b2a',0,-.38,.03,0,-.5,.04,.34,.36,14),limb(GOLD_C,0,-.48,.04,0,-.94,.08,.34,.42,14),limb('#fff0b8',0,-.92,.08,0,-1.02,.09,.45,.45,14),...crown(0,-.7,.47,1.25),...crown(0,.06,.42,.8),
   [box(.62,.42,.56),GOLD_C,0,-1.2,.1],...[-.2,0,.2].map(x=>[box(.17,.24,.3),'#ffe08a',x,-1.38,.24]),[box(.18,.3,.22),'#d79b2a',.34,-1.16,.24,0,.3]])};
});
FRAMES.rightarm={legX:.25,legY:.38,armX:-.78,armY:1.24,armZ:0};
Object.assign(GOLEM_SIZE,{rightarm:1.6});Object.assign(HEAD,{rightarm:2.35*1.6});

// 던지는 동작의 시각(게임 시간의 초): 뻗기 → 머리 뒤로 젖히기 → 내던지기. 날아가는 유닛은 FREE까지 손에 들려 있음
const GRIP=.07,BACK=.2,FREE=.26;
// 오른팔의 각도. 0은 늘어뜨림, 음수면 앞으로 들어 올림 (-PI가 머리 위, 그보다 작으면 머리 뒤)
const swingAt=t=>t<GRIP?-1.25*t/GRIP:t<BACK?-1.25-2.75*easeOut((t-GRIP)/(BACK-GRIP)):t<FREE+.05?-4+2.9*clamp01((t-BACK)/(FREE+.05-BACK)):-1.1*(1-clamp01((t-FREE-.05)/.4));
const poseOf=(u,skill,rite)=>S.fx.find(f=>skill?f.by===u.id&&f.skill==skill:f.on===u.id&&f.rite==rite);
const fxNow=f=>f.full-f.life+(isGuest()||paused?0:acc);
function poseGiant(u,m,arm,body,walk,blow,fight){
 const f=stopped(u)?null:poseOf(u,'hurl'),hi=f?null:poseOf(u,null,'salute');let lean=0,turn=0,a=fight?-.35-1.35*blow+(u.cd>0&&u.cd<.25?1.5*(1-u.cd/.25):0):-walk*.3,z=-.1;
 if(f){const t=fxNow(f);a=swingAt(t);z=0;lean=t<GRIP?.3*t/GRIP:t<BACK?.3-.65*(t-GRIP)/(BACK-GRIP):t<FREE+.05?-.35+.85*(t-BACK)/(FREE+.05-BACK):.5*(1-clamp01((t-FREE-.05)/.4));turn=t>BACK&&t<FREE+.3?.25:0}
 else if(hi){const k=clamp01(hi.life/hi.full),s=clamp01(Math.min(k,1-k)*5);a=-.95*s;z=.95*s;lean=.16*s}
 else if(fight){lean=.22*blow;turn=.3*blow}
 arm.rotation.set(a,0,z);body.rotation.set(lean,turn,0);
}
// 손에 들린 자리: 거인의 어깨를 축으로 팔 길이만큼 (게임 좌표와 높이)
function handAt(f,t){
 const s=unitSize()*GOLEM_SIZE.rightarm*50,a=swingAt(t),L=1.45,d=Math.hypot(f.x-f.ox,f.y-f.oy)||1,x=(f.x-f.ox)/d,y=(f.y-f.oy)/d,z=-Math.sin(a)*L*s,w=.78*s;
 return{x:f.ox+x*z-y*w,y:f.oy+y*z+x*w,h:Math.max(0,(1.24-Math.cos(a)*L)*s-.5*unitSize()*50)};
}
// 날아가는 유닛: 떨어질 자리에 작은 그림자, 포물선으로 빙글 돎. 상대의 것은 지금 있는 곳이나 떨어질 곳이 시야 안일 때만
function drawHurls(now,vis){
 if(!S.hurls.length)return;g.save();
 for(const f of S.hurls){
  const t=f.full-Math.max(0,f.t-(isGuest()||paused?0:acc)),k=clamp01((t-FREE)/(f.full-FREE)),free=handAt(f,FREE),mine=!f.side;setFxPx(f);
  if(mine||vis(f)){const r=9+9*clamp01(t/f.full),pts=[];for(let i=0;i<20;i++){const a=i*TAU/20;pts.push(scr(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,.07))}fade(.3+.4*t/f.full);path(pts,'#0b0f16');fade(.8);ring(f.x,f.y,r+3,f.side?'#ff9d96':'#ffe08a')}
  const L=Math.hypot(f.x-free.x,f.y-free.y),q=t<FREE?handAt(f,t):{x:free.x+(f.x-free.x)*k,y:free.y+(f.y-free.y)*k,h:free.h*(1-k)+Math.sin(k*Math.PI)*L*.38};
  if(!mine&&!vis(q))continue;
  const m=model('hurl'+f.id,()=>make(f.kind,f.side),q.x,q.y),fly=m.userData.fly;sizeUnit(m,f.kind,f.side);m.position.y=.1+q.h/50;faceTo(m,q.x,q.y,f.x+(f.x-f.ox),f.y+(f.y-f.oy));
  const spin=t<FREE?-.5*clamp01(t/FREE):-.5+(TAU+.5)*k;if(fly){fly.position.set(0,.8*(1-Math.cos(spin)),-.8*Math.sin(spin));fly.rotation.x=spin} // 몸의 가운데를 축으로 앞구르기
  m.userData.l.rotation.x=Math.sin(now*1.6)*.7;m.userData.r.rotation.x=-Math.sin(now*1.6)*.7; // 버둥거림
  if(k>0){const at=v=>{const j=Math.max(0,k-v*.3);return up(free.x+(f.x-free.x)*j,free.y+(f.y-free.y)*j,free.h*(1-j)+Math.sin(j*Math.PI)*L*.38+18)};fade(.55);taper([at(0),at(.33),at(.66),at(1)],v=>13*(1-v)+.5,'#fff6e0aa')}
 }
 g.restore();g.globalAlpha=1;
}
SKILL_FX.hurl=(f,k)=>{
 const t=k*f.full;if(t<FREE+.16&&t>BACK-.02){const q=clamp01((t-BACK)/(FREE+.16-BACK)),h={x:f.x,y:f.y,ox:f.x,oy:f.y},d=Math.hypot(f.tx-f.x,f.ty-f.y)||1,x=(f.tx-f.x)/d,y=(f.ty-f.y)/d,s=unitSize()*GOLEM_SIZE.rightarm*50,pts=[]; // 팔이 지나간 자리
  for(let i=0;i<=8;i++){const a=-4+2.9*q*i/8,z=-Math.sin(a)*1.5*s;pts.push(up(f.x+x*z-y*.78*s,f.y+y*z+x*.78*s,(1.24-Math.cos(a)*1.5)*s))}fade((1-q)*1.3);taper(pts,v=>17*v+.5,'#ffe08acc','#fff6d0aa',1)}
 const o=easeOut(k*2.5);fade((1-k)*.8);ring(f.x,f.y,16+22*o,'#ffe08a','#ffd65a22');for(let i=0;i<6;i++){const a=i*TAU/6;fade((1-k)*.5);glow(up(f.x+Math.cos(a)*26*o,f.y+Math.sin(a)*26*o,4+k*10),9,'206,188,156',.6)}
};
SKILL_SOUNDS.hurl=({tone,noise},r)=>{tone({f:92,to:150,dur:.22*r,vol:.34});noise({f:240,to:520,pass:'bandpass',q:1.6,dur:.2*r,vol:.2,rise:.08});noise({f:500,to:2600,pass:'bandpass',q:1.3,at:.22*r,dur:.28,vol:.34,rise:.05});tone({f:170,to:88,at:.22*r,dur:.25,vol:.3})};
Object.assign(RITE_FX,{
 // 착지: 갈라진 땅과 흙먼지, '쿵!'
 hurlLand(f,k){const o=easeOut(k*2.6),out=clamp01((1-k)*1.9);fade(out);for(let i=0;i<7;i++)groundCrack(f,i*TAU/7+.3,f.r*(i%2?.62:.9),6-i%2*2,o,i+4,0);
  fade((1-k)*1.4);ring(f.x,f.y,f.r*o,'#ffe6b0','#c9a87a26');
  for(let i=0;i<12;i++){const a=i*TAU/12+.2;fade((1-k)*.8);glow(up(f.x+Math.cos(a)*f.r*.85*o,f.y+Math.sin(a)*f.r*.85*o,5+k*20),13+k*13,'204,182,146',.6)}
  for(let i=0;i<13;i++){const a=i*2.4,d=f.r*(.25+.7*wob(i,3))*o,h=Math.sin(clamp01(k*1.6)*Math.PI)*(14+34*wob(i,4));fade((1-k)*1.8);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),3+3*wob(i,5),i+k*9,i%3?'#7a6248':'#b99a6c')}
  const p=up(f.x,f.y,30+18*o),n=(WIDE?30:19)*(1+.5*(1-easeOut(k*5)));fade(out*1.2);g.font=`900 ${n}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=n*.28;g.lineJoin='round';g.strokeStyle='#2a1c10';g.strokeText('쿵!',p.x,p.y);g.fillStyle='#ffe08a';g.fillText('쿵!',p.x,p.y)},
 // 국왕에게 인사: 가슴에서 번지는 금빛
 salute(f,k){const a=clamp01(Math.min(k,1-k)*5);fade(a*.9);glow(up(f.x,f.y,unitSize()*88),13,'255,224,138',.8);ring(f.x,f.y,f.r,'#ffe08a88','#ffe08a18')}
});
Object.assign(RITE_SOUNDS,{
 hurlLand({tone,noise}){tone({f:120,to:30,dur:.6,vol:.6});noise({f:1100,to:80,dur:.5,vol:.42});noise({f:2600,to:900,pass:'bandpass',q:2,at:.05,dur:.18,vol:.16})},
 salute({tone}){tone({f:98,to:92,dur:.18,vol:.3});[392,523].forEach((f,i)=>tone({f,at:.12+i*.12,dur:.4,vol:.07,rise:.03}))}
});
// 던질 수 있는 거리: 거인을 고르거나, 끌거나, 정보를 보는 동안
function drawHurlRange(o){const{min,max}=hurlOf();ring(o.x,o.y,max,'#ffe08a','#ffd65a14');ring(o.x,o.y,min,'#ffb36b','#10151d22')}
