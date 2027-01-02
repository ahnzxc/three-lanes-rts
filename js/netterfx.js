if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 왕국의 투망꾼, 화차, 용병 캠프의 모형, 이펙트, 소리, 글자. 규칙은 netter.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 모형 ----
// 투망꾼: 소매가 짧은 가죽 갑옷에 가슴판만 댄 경무장 병사. 왼쪽 어깨에서 오른쪽 허리로 그물을 둘러메고, 추가 달린 줄을 듦
const ROPE='#e0c48c',ROPE_D='#b08f55',HIDE_N='#8d6238';
unitParts.netter=COL.map(c=>{
 const coil=[];for(let i=0;i<6;i++){const a=i/5;coil.push(limb(i%2?ROPE:ROPE_D,-.38+a*.72,1.06-a*.5,.2+Math.sin(a*Math.PI)*.2,-.28+a*.72,.98-a*.5,.24+Math.sin(a*Math.PI)*.2,.085,.085,7))}
 return{
  body:sculpt([[cyl(.29,.42,.58,16),HIDE_N,0,.62],[box(.46,.36,.12),STEEL,0,.84,.3,-.1],[box(.3,.4,.07),c,0,.52,.38,-.12],...belt(.41,.5,SADDLE_D,GOLD_C),
   ...both(s=>[[ball(.17).scale(1.1,.8,1.1),STEEL,s*.33,1],[cyl(.13,.16,.14,10),c,s*.39,.91,.03,0,s*.5]]), // 팔뚝이 드러나는 반소매
   limb(SKIN,-.4,.88,.03,-.54,.74,.14,.095,.085),limb(SKIN,.4,.88,.03,.52,.66,.22,.095,.085),[ball(.11),SKIN,.53,.62,.25],[cyl(.1,.11,.1,10),SADDLE_D,.48,.72,.17,.4,.4],
   ...coil,...noInk([0,1,2,3].map(i=>[box(.025,.34,.025),'#fff3d0',-.2+i*.15,.84-i*.1,.44,0,.7])),
   limb(ROPE,-.3,1.05,-.2,.34,.55,-.34,.13,.11,8),...[[-.34,.52],[.1,.34],[.38,.42]].map(([x,y])=>[ball(.075),STEEL_D,x,y,-.34]), // 등 뒤로 늘어진 그물 자락과 쇠추
   [ball(.42),SKIN,0,1.36],...gaze(1.33,.39,'#5a3a22',-.08),[ball(.43).scale(1,.72,.95),'#5a3a22',0,1.52,-.05],[cyl(.44,.44,.1,18),c,0,1.5,0,-.08],[box(.12,.3,.06),c,.3,1.38,-.34,0,-.3],[box(.12,.26,.06),c,.42,1.42,-.3,0,-.7]]),
  leg:legs('#6b5138',SADDLE_D),
  arm:sculpt([[ball(.13),SKIN],limb(ROPE,0,-.05,.02,0,.34,.1,.045),limb(ROPE,0,.34,.1,.16,.02,.24,.04),[ball(.1),STEEL_D,.17,-.02,.25],limb(ROPE,0,.3,.08,-.18,.04,.2,.035),[ball(.085),STEEL_D,-.19,0,.21]])};
});
TILT.add('netter');Object.assign(HEAD,{netter:2.4});
WEAPONS.arrow+=' netter hwacha';MATTERS.wood+=' hwacha mercamp';
// 대공 화차: 좁고 높은 돌 포대(foot)는 땅에 고정되고, 그 위의 작은 발사틀(head)만 겨눈 쪽으로 돎. 구멍마다 화살촉이 보임
const HWACHA_TOP=1.5; // 발사틀이 도는 높이
plainParts.hwacha=COL.map(c=>{
 const a=-.62,q=(u,v,w)=>[u,.3+v*Math.cos(a)-w*Math.sin(a),v*Math.sin(a)+w*Math.cos(a)],holes=[];
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){const at=w=>q(-.26+i*.13,-.18+j*.12,w);holes.push([cyl(.046,.046,.03,8),'#1d2433',...at(.27),Math.PI/2+a]);if((i+j)%2)holes.push([cone(.036,.13,6),STEEL_L,...at(.33),Math.PI/2+a])}
 const foot=sculpt([[cyl(.5,.58,.16,8),'#7d828d',0,.08],[cyl(.34,.46,1.1,8),'#a9a596',0,.66],[cyl(.43,.45,.1,8),c,0,.5],[cyl(.54,.36,.16,8),'#8d8a80',0,1.24],[cyl(.56,.56,.08,8),SADDLE_D,0,1.36],[cyl(.2,.24,.14,10),STEEL_D,0,1.45],
  ...[0,1,2,3].map(i=>{const t=(i+.5)*TAU/4;return limb(SADDLE,Math.cos(t)*.36,.78,Math.sin(t)*.36,Math.cos(t)*.5,1.3,Math.sin(t)*.5,.04)})]);
 const head=sculpt([...[-1,1].map(d=>limb(SADDLE_D,d*.38,-.04,0,d*.38,.36,0,.05)),[box(.84,.07,.3),SADDLE_D,0,-.02],[cyl(.045,.045,.9,8),GOLD_C,0,.3,0,0,Math.PI/2],
  [box(.68,.5,.48),'#9a6a3c',...q(0,0,0),a],[box(.74,.08,.52),c,...q(0,.25,0),a],[box(.74,.08,.52),c,...q(0,-.25,0),a],...noInk(holes)]);
 head.position.y=HWACHA_TOP;const g=new T.Group();g.add(foot,head);return g;
});
// 용병 캠프: 얼룩무늬 천막과 모닥불, 여러 세력의 깃발
plainParts.mercamp=COL.map(c=>sculpt([[cyl(1.02,1.08,.07,18),'#8a7350',0,.03],
 [cone(.66,.95,7),'#e5d6b4',-.3,.62,-.36],[cone(.67,.5,7),c,-.3,.87,-.36],[cyl(.05,.05,.36,6),SADDLE_D,-.3,1.2,-.36],plate('#3a2b20',[[-.17,-.28],[.17,-.28],[0,.3]],.05,-.06,.42,.19,-.36,0,.4),
 ...[[.62,-.5,1.62,c,GOLD_C],[.98,-.06,1.36,'#f3efe2',GOLD_C],[-.98,-.3,1.48,'#5b3fa8','#8fe3ff'],[-.9,.34,1.14,'#3f8a52','#f5e6c0']].flatMap(([x,z,h,col,mark])=>[limb(SADDLE_D,x,0,z,x,h,z,.035),...banner(col,mark,x,h-.2,z,x>0?1:-1,.42,.3)]),
 ...[0,1,2,3,4,5,6].map(i=>{const a=i*TAU/7;return[ball(.075),'#9aa1ad',.28+Math.cos(a)*.22,.08,.42+Math.sin(a)*.22]}),limb(SADDLE,.14,.08,.34,.42,.13,.5,.045),limb(SADDLE,.42,.08,.34,.14,.13,.5,.045),...flame(.28,.18,.42,.55),
 [cyl(.13,.13,.42,10),WOOD_S,-.28,.15,.7,0,Math.PI/2],[box(.3,.24,.24),'#a9713f',.8,.16,.3]]));

// ---- 움직임 ----
// 투망꾼: 에너지가 거의 찬 채 싸우면 머리 위로 그물을 돌리고, 던지는 순간 앞으로 크게 내던짐
const netReady=u=>!u.phantom&&!stopped(u)&&u.hp>0&&!(u.hush>0)&&u.fighting&&energyOf(u)>=ENERGY.max*.82;
const netThrow=u=>S.fx.find(f=>f.skill=='cast'&&Math.hypot(f.x-u.x,f.y-u.y)<30&&f.side===u.side);
function poseNetter(u,m,arm,body,now){
 const f=u.phantom||stopped(u)?null:netThrow(u),t=f?clamp01(1-f.life/f.full):1;body.rotation.set(0,0,0);
 if(f&&t<.6){const k=clamp01(t/.3);arm.rotation.set(-2.9+3.9*k,0,.1);body.rotation.x=.34*Math.sin(clamp01(t/.6)*Math.PI);body.rotation.y=.35*Math.sin(clamp01(t/.6)*Math.PI)}
 else if(netReady(u)){arm.rotation.set(-2.9+.16*Math.sin(now*1.1),0,.16*Math.cos(now*1.1));body.rotation.z=.05*Math.cos(now*1.1)}
}
// 대공 화차의 발사틀만 겨눈 쪽으로 돌고, 쏘는 동안 뒤로 밀리며 떨림. 포대는 움직이지 않음
function poseHwacha(t,m,a,now){
 const k=m.children[0]?.children[1];if(!k)return;faceTo(k,t.x,t.y,a.x,a.y);const f=S.fx.find(f=>f.salvo&&Math.hypot(f.x-t.x,f.y-t.y)<2),q=f?Math.max(0,1-(f.salvo-f.life)*1.6):0,r=k.rotation.y;k.position.x=-Math.sin(r)*q*.1;k.position.z=-Math.cos(r)*q*.1;k.rotation.z=q*.05*Math.sin(now*9);
}
// 고용된 유닛의 팔에 두른 왕국 색 완장
const bandG=new T.CylinderGeometry(.16,.17,.16,12),bandT=new T.CylinderGeometry(.168,.178,.04,12),bandM=COL.map(c=>new T.MeshToonMaterial({color:c,gradientMap:toon.gradientMap})),bandGold=new T.MeshToonMaterial({color:GOLD_C,gradientMap:toon.gradientMap}),bandBack=new T.MeshBasicMaterial({color:0x1d2433,side:T.BackSide});
function mercBand(u,m){
 const d=m.userData,on=u.merc>0;if(!d.band){if(!on)return;const b=d.band=new T.Group(),big=u.kind=='golem'?1.5:1;
  const o=new T.Mesh(bandG,bandBack);o.scale.set(1.18,1.25,1.18);b.add(o,new T.Mesh(bandG,bandM[u.side]),...[-.09,.09].map(y=>{const r=new T.Mesh(bandT,bandGold);r.position.y=y;return r}));b.position.set(.42*big,.86*big,.08);b.rotation.z=.6;b.scale.setScalar(big);(d.body||m).add(b)}
 d.band.visible=on;
}
// 이번 턴의 용병이 모닥불 옆에 앉아 있음
function drawGuest(t,now){
 if(!t.guest||t.hired||t.build||S.phase!='round')return;
 const s=buildingSize('mercamp')*50,x=t.x-.62*s,y=t.y+.82*s,m=model('guest'+t.id+t.guest,()=>make(t.guest,t.side),x,y),{l,r,arm,body,fly}=m.userData;sizeUnit(m,t.guest,t.side);m.scale.multiplyScalar(.8);faceTo(m,x,y,t.x+.5*s,t.y+1.6*s);
 if(fly){fly.position.y=-.24;fly.rotation.z=0}if(l)l.rotation.x=r.rotation.x=-1.45;if(arm)arm.rotation.x=.35;if(body)body.rotation.x=.08+.03*Math.sin(now*.12);
}

// ---- 이펙트 ----
SKILL_FX.cast=(f,k)=>{ // 펼쳐지며 날아가 덮이는 그물
 const a={x:f.x,y:f.y},t=clamp01(k/.34),q=v=>up(a.x+(f.tx-a.x)*v,a.y+(f.ty-a.y)*v,46*(1-v)+12*v+Math.sin(v*Math.PI)*34);
 if(k<.36){taper([0,.25,.5,.75,1].map(v=>q(Math.max(0,t-.4*(1-v)))),v=>1+7*v,'#f5e6c088');fade(1);const s=(9+19*t)*fxPx;netSheet(q(t),s,s*.72,t*6)}
 else{const o=easeOut((k-.36)*3);fade((1-k)*1.7);ring(f.tx,f.ty,14+18*o,'#f5e6c0','#b0905833');for(let i=0;i<8;i++){const b=i*TAU/8;glow(up(f.tx+Math.cos(b)*26*o,f.ty+Math.sin(b)*26*o,4+k*8),9*(1-k*.6),'200,180,140',.6)}}
};
SKILL_SOUNDS.cast=({tone,noise},r)=>{noise({f:420,to:1900,pass:'bandpass',q:1.4,dur:.24*r,vol:.26,rise:.06});noise({f:1500,to:380,pass:'bandpass',q:1.2,at:.26*r,dur:.16,vol:.24});tone({f:210,to:120,at:.26*r,dur:.12,vol:.18})};
// 펼쳐진 그물 한 장. 작은 크기에서도 그물코가 보이게 살을 가늘게 그리고 끝에만 작은 추를 닮
function netSheet(c,w,h,rot){
 const q=(r,a)=>{const x=Math.cos(a)*w*r,y=Math.sin(a)*h*r;return{x:c.x+x*Math.cos(rot)-y*Math.sin(rot),y:c.y+x*Math.sin(rot)+y*Math.cos(rot)}},n=8;
 path(Array.from({length:n},(_,i)=>q(1,i*TAU/n)),'#f5e6c03a');g.strokeStyle='#fff0c8';g.lineWidth=Math.max(1,1.3*fxPx);g.beginPath();
 for(let i=0;i<n;i++){const a=q(1,i*TAU/n);g.moveTo(c.x,c.y);g.lineTo(a.x,a.y)}for(const r of[.5,1])for(let i=0;i<=n;i++){const p=q(r,i*TAU/n);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();
 for(let i=0;i<n;i++)dot(q(1.03,i*TAU/n),1.5,'#6f7c90');
}
// 머리 위에서 도는 그물
const ring2=(p,w,h)=>{g.fillStyle='#f5e6c0';g.beginPath();g.ellipse(p.x,p.y,w*fxPx,h*fxPx,0,0,7);g.fill()};
function drawNetSpin(u,now){
 setFxPx(u);const p=scr(u.x,u.y,headOf(u)+.18),R=17*fxPx,a=now*1.1;
 for(let i=2;i>=0;i--){const b=a-i*.5,q={x:p.x+Math.cos(b)*R,y:p.y+Math.sin(b)*R*.42};if(i){fade(.3/i);ring2(q,14,9);continue}fade(1);netSheet(q,19*fxPx,12*fxPx,b*.5);fade(.9);g.strokeStyle='#e0c48c';g.lineWidth=Math.max(1,1.8*fxPx);g.beginPath();g.moveTo(p.x,p.y+3*fxPx);g.lineTo(q.x,q.y);g.stroke()}
}
// 대공 화차의 불화살: 땅에는 떨어지지 않고, 공중 유닛이 나는 높이(skyH)에서 세 번 터짐. 땅에는 옅은 그림자만 지고, 터질 자리는 공중에 뜬 고리로 양쪽 모두에게 보임
const skyH=()=>50*(AIR_H+.6)*unitSize()+20;
const burstAt=(f,i,w)=>{const a=i*2.4+w*.8,d=f.r*Math.sqrt((i+.5)/12)*.9;return{x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d,h:skyH()+(wob(i,w)-.3)*18}};
function drawArrowLine(p,q,w){fade(1);taper([p,{x:(p.x+q.x)/2,y:(p.y+q.y)/2},q],v=>(1-v)*w+.3,'#ff9d2ecc');g.strokeStyle='#4a2f1c';g.lineWidth=Math.max(1,1.5*fxPx);g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+(q.x-p.x)*.16,q.y+(q.y-p.y)*.16);g.stroke();glow(q,6,'255,214,120',.9)}
// 높이 h에 뜬 고리. n이 있으면 둘레에 위를 가리키는 표시가 돎
function skyHoop(f,r,h,c,w,n,turn){
 const at=(a,z=h,q=r)=>up(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q,z);g.strokeStyle=c;g.lineWidth=Math.max(1,w*fxPx);g.beginPath();for(let i=0;i<=40;i++){const p=at(i*TAU/40);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();
 for(let i=0;i<(n||0);i++){const a=turn+i*TAU/n,p=at(a-.09,h+3),q=at(a,h+14),o=at(a+.09,h+3);g.fillStyle=c;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.lineTo(o.x,o.y);g.fill()}
}
// p: 쏜 자리와 높이. 비스듬히 솟아 공중의 한 점 e로 날아감
const arrowPath=(p,e,lift)=>v=>up(p.x+(e.x-p.x)*v,p.y+(e.y-p.y)*v,p.h+(e.h-p.h)*v+Math.sin(v*Math.PI)*lift);
function drawRockets(f,vis){
 const K=BUILDINGS.hwacha.rocket;setFxPx(f);g.save();
 if(f.salvo){if(!f.side||vis(f)){const t=f.salvo-f.life,h0=50*(HWACHA_TOP+.35)*buildingSize('hwacha'),T={x:f.tx,y:f.ty,r:K.r};
  for(let w=0;w<K.waves;w++){const s=t-w*K.gap;if(s<0)continue;
   if(s<.22){const k=s/.22,m=up(f.x+(f.tx-f.x)*.06,f.y+(f.ty-f.y)*.06,h0);fade((1-k)*1.4);glow(m,44*(.5+k),'255,190,90',.95);starburst(m,(16+24*k)*(WIDE?1:.8),8,w+.3,'#ffe9b0');for(let i=0;i<7;i++){const b=i*.9+w;glow(off(m,b,(8+30*k)),13*(1-k*.4),'190,182,172',.6)}}
   for(let i=0;i<12;i++){const k=clamp01((s-wob(i,w+5)*.05)/(K.fall-.05));if(k>0&&k<1){const at=arrowPath({x:f.x,y:f.y,h:h0},burstAt(T,i,w),46+26*wob(i,w+3));drawArrowLine(at(Math.max(0,k-.2)),at(k),5)}}}}}
 else{const t=f.arrows-f.life,last=K.fall+K.gap*(K.waves-1),H=skyH(),end=t>last?clamp01(1-(t-last)/.3):1,c=f.side?'#ff7a5c':'#ffb03a',lock=clamp01(t/K.fall);
  const o=up(f.x,f.y,0),e=up(f.x+f.r,f.y,0),d=up(f.x,f.y+f.r,0);fade(end*.2);g.fillStyle='#0d1422';g.beginPath();g.ellipse(o.x,o.y,Math.abs(e.x-o.x)*.8,Math.abs(d.y-o.y)*.8,0,0,TAU);g.fill(); // 땅에는 그림자만
  for(let i=0;i<8;i++){const a=i*TAU/8+.39,p=up(f.x+Math.cos(a)*f.r*.8,f.y+Math.sin(a)*f.r*.8,0),q=up(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,H);for(let n=0;n<4;n++){fade(end*(.25+.18*n));glow({x:p.x+(q.x-p.x)*((n+t*2)%4)/4,y:p.y+(q.y-p.y)*((n+t*2)%4)/4},5,f.side?'255,122,92':'255,190,90',.9)}} // 땅에서 고리로 떠오르는 빛: 고리가 공중에 있음을 보임
  fade(end*.95);skyHoop(f,f.r,H,c,2.6,8,t*1.6);fade(end*.8);skyHoop(f,f.r*(1.5-.5*lock),H+26*(1-lock),f.side?'#ff9d8a':'#ffe08a',1.6);
  const shown=S.fx.some(o=>o.salvo&&o.side===f.side&&Math.hypot(o.tx-f.x,o.ty-f.y)<2&&(!o.side||vis(o))); // 쏜 곳이 보이지 않으면 화살은 아래에서 솟는 것만 보임
  for(let w=0;w<K.waves;w++){const s=t-w*K.gap;
   if(!shown){const k=(s-K.fall*.6)/(K.fall*.4);if(k>0&&k<1)for(let i=0;i<12;i++){const e=burstAt(f,i,w),at=arrowPath({x:e.x,y:e.y+18,h:6},e,0);drawArrowLine(at(Math.max(0,k-.5)),at(k),4)}}
   const b=(s-K.fall)/.34;if(b>0&&b<1)for(let i=0;i<12;i++){const e=burstAt(f,i,w),p=up(e.x,e.y,e.h+10*b),o=easeOut(clamp01(b*2));
    fade((1-b)*.55);glow(p,15*(.5+b),'70,74,88',.8);fade((1-b)*1.3);glow(p,13*o,i%3?'255,150,60':'255,226,140',.95);if(i%2)starburst(p,13*o,6,i,'#fff0c0')}}}
 g.restore();g.globalAlpha=1;
}
RITE_FX.hired=(f,k)=>{const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ffe08a','#4da3ff44');for(let i=0;i<9;i++){const a=i*TAU/9,d=f.r*.9*o,h=Math.sin(clamp01(k*1.4)*Math.PI)*46;dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),3.6,i%2?'#f2c14e':'#fff0b8')}};
RITE_SOUNDS.hired=({tone})=>{[1320,1760,1568].forEach((f,i)=>tone({f,at:i*.07,dur:.16,vol:.1}));tone({f:147,to:196,at:.2,dur:.35,vol:.2})};
// 매 순간 보이는 것: 도는 그물, 화차의 장전 막대, 모닥불의 연기
function drawNetter(now,vis){
 g.save();for(const u of S.units)if(u.kind=='netter'&&netReady(u)&&!netThrow(u)&&(!u.side||vis(u)))drawNetSpin(u,now);
 for(const P of S.p)for(const t of P.towers){if(t.lane===null||t.build||t.hp<=0||t.side&&!vis(t))continue;
  const m=BUILDINGS[t.kind].rocket;if(m){const p=scr(t.x,t.y,2.8*buildingSize(t.kind)),w=30*(WIDE?.7:1)*mk,n=WIDE?7:4;fade(1);g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+n+1,w,n-1);g.fillStyle=t.cd>0?'#ff9d2e':'#ffe08a';g.fillRect(p.x-w/2,p.y+n+1,w*clamp01(1-(t.cd||0)/m.every),n-1)}
  if(BUILDINGS[t.kind].hire){setFxPx(t);const s=buildingSize(t.kind)*50,x=t.x+.28*s,y=t.y+.42*s;fade(.6+.2*Math.sin(now*.9));glow(up(x,y,16),20,'255,160,60',.7);for(let i=0;i<4;i++){const k=(now*.02+i/4)%1;fade((1-k)*.35);glow(up(x+Math.sin(k*6+i)*5,y,16+k*52),8+k*10,'210,205,198',.6)}}}
 g.restore();g.globalAlpha=1;
}
function labelNetter(label,vis){
 for(const t of S.p[0].towers)if(BUILDINGS[t.kind].hire&&t.lane!==null&&!t.build&&S.phase=='round'&&t.guest&&!t.hired&&!(t.iso>0)&&!(t.numb>0))label(t,2.1*buildingSize(t.kind),nameOf(t.guest)+' '+hirePrice(t.guest)+'G',S.p[0].gold>=hirePrice(t.guest)?'#ffe08a':'#ff9aa3');
 for(const u of S.units)if(u.merc>0&&u.hp>0&&!u.side&&u.merc<5)label(u,headOf(u)*1.15,'계약 '+secsLeft(u.merc),'#f2c14e');
}
