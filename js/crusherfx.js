if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 왕국의 방패 파쇄병의 모형, 이펙트, 소리. 규칙은 crusher.js. 모양일 뿐이고 판정에는 영향이 없음

// 흑철 판금과 넓은 어깨, 위가 평평한 사각 투구. 방패 없이, 한쪽은 평평한 타격면이고 한쪽만 뾰족한 거대한 양손 망치. 어깨 모서리와 타격면이 호박색으로 빛남
const BLACKIRON='#3d4657',BLACKIRON_D='#262c38',BLACKIRON_L='#5b677c',FORGE='#ffa52e',FORGE_L='#ffd27a';
unitParts.crusher=COL.map(c=>({
 body:sculpt([[cyl(.5,.6,.26,14),BLACKIRON_D,0,.42],[cyl(.5,.54,.62,14),BLACKIRON,0,.76],[box(.5,.66,.08),c,0,.54,.5,-.1],...noInk([[box(.5,.07,.09),FORGE,0,.25,.54,-.1]]),...belt(.56,.58,BLACKIRON_D,FORGE),...cape(c,BLACKIRON_D,1.06,1.02,.72,-.46,.22),
  limb(BLACKIRON_D,-.36,.98,0,-.52,.8,.16,.18,.15),limb(BLACKIRON_D,.36,.98,0,-.3,.66,.42,.18,.14),[ball(.16),BLACKIRON_L,-.3,.64,.44],
  ...both(s=>[[box(.5,.26,.62),BLACKIRON,s*.56,1.12,0,0,-s*.2],[box(.4,.16,.5),BLACKIRON_L,s*.52,1.29,0,0,-s*.2],...noInk([[box(.1,.17,.66),FORGE,s*.82,1.14,0,0,-s*.2],[box(.54,.08,.07),FORGE,s*.56,1.2,.33,0,-s*.2],[box(.05,.05,.52),FORGE_L,s*.73,1.27,0,0,-s*.2]])]),
  [box(.64,.62,.6),BLACKIRON,0,1.5],[box(.7,.12,.66),BLACKIRON_L,0,1.78],[box(.1,.5,.08),BLACKIRON_L,0,1.44,.32],...noInk([[box(.54,.13,.06),'#10141c',0,1.6,.32],...both(s=>[[box(.17,.075,.05),FORGE,s*.14,1.6,.36]]),...both(s=>[1.3,1.4].map(y=>[box(.14,.035,.05),'#10141c',s*.17,y,.31]))])]),
 leg:legs(BLACKIRON_D,BLACKIRON,.29),
 arm:sculpt([limb(SADDLE,0,-.5,0,0,1.24,0,.065),[cyl(.1,.1,.12,10),BLACKIRON_L,0,-.5],[cyl(.1,.1,.14,10),BLACKIRON_L,0,.86],[ball(.16),BLACKIRON_L],[box(.46,.5,.56),BLACKIRON,0,1.28,.12],[box(.54,.58,.14),BLACKIRON_L,0,1.28,.44],...noInk([[box(.42,.46,.05),FORGE,0,1.28,.53],[box(.44,.04,.1),FORGE,0,1.585,.44],[box(.12,.04,.44),FORGE,0,1.55,.06],[box(.22,.26,.04),FORGE_L,0,1.28,.56],...both(s=>[[box(.04,.12,.46),FORGE,s*.245,1.28,.1]])]),[cone(.25,.66,4).rotateY(Math.PI/4),BLACKIRON_L,0,1.28,-.46,-Math.PI/2],[cone(.13,.24,6),BLACKIRON_L,0,1.62,.1]])
}));
TILT.add('crusher');Object.assign(GOLEM_SIZE,{crusher:1.15});Object.assign(HEAD,{crusher:3});

// 망치를 머리 위로 들었다가 땅에 내리꽂음
function poseSlam(u,m,arm,body){
 const f=stopped(u)?null:S.fx.find(f=>f.by===u.id&&f.skill=='slam');let lean=0;
 if(f){const t=f.full-f.life+(isGuest()||paused?0:acc);if(t<.5){const q=t<.1?-t/.1:t<.18?-1+(t-.1)/.08*2:1-clamp01((t-.3)/.2);arm.rotation.x=q<0?q*1.3:q*2;lean=q*.38}}
 body.rotation.x=lean;
}
// 갈라진 땅: 꺾이며 나아가는 굵은 틈. 안쪽이 호박색으로 타오름
function groundCrack(f,a,len,w,grow,seed,glowK){
 const pts=[],n=6,end=Math.max(.05,grow);for(let i=0;i<=n;i++){const q=i/n*end,o=i&&i<n?(wob(seed,i)-.5)*.34:0;pts.push(scr(f.x+Math.cos(a+o*.55)*len*q,f.y+Math.sin(a+o*.55)*len*q,.08))}
 taper(pts,q=>w*(1-q*.85)+.8,'#1c130e');if(glowK>0){const was=g.globalAlpha;g.globalAlpha=was*glowK;taper(pts,q=>w*.5*(1-q*.85)+.5,'#ffb03a');g.globalAlpha=was}
}
SKILL_FX.slam=(f,k)=>{
 const t=clamp01((k-.13)/.87);if(t<=0)return;const a=Math.atan2(f.ty-f.y,f.tx-f.x),arc=UNITS.crusher.skill.slam.arc,o=easeOut(t*2.4),out=clamp01((1-t)*2.2),R=f.r;
 const at=(c,d,z=0)=>up(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,z);
 fade(out*.55);path([at(a,6),...[...Array(13)].map((_,i)=>at(a-arc+arc*2*i/12,R*o))],'#ffb03a44','#ffc66a',1.6); // 맞는 범위
 fade(out);for(let i=0;i<7;i++)groundCrack(f,a+(i-3)*arc*.3,R*(i%2?.82:1),8-Math.abs(i-3),o,i+3,1-t*.8);
 for(let w=0;w<2;w++){const q=clamp01(t*2.1-w*.26);if(q<=0||q>=1)continue;const d=R*easeOut(q),T=16*(1-q)+4,outer=[],inner=[];for(let i=0;i<=14;i++){const c=a-arc+arc*2*i/14,v=Math.sin(i/14*Math.PI);outer.push(at(c,d,4+14*v*(1-q)));inner.push(at(c,Math.max(2,d-T*v)))}fade((1-q)*1.5);path([...outer,...inner.reverse()],w?'#ffe2a8cc':'#ff9d2ecc')} // 밀려 나가는 충격파
 fade(out);for(let i=0;i<14;i++){const c=a+(wob(i,1)-.5)*arc*1.9,d=R*(.18+.8*wob(i,2))*easeOut(t*2),h=Math.sin(clamp01(t*1.5)*Math.PI)*(16+34*wob(i,3));chip(at(c,d,h),4+4*wob(i,4),i+t*8,i%3?'#6b5a48':'#ffb84a')} // 튀어 오르는 돌
 for(let i=0;i<9;i++){const c=a+(i-4)*arc*.24;fade((1-t)*.6);glow(at(c,R*(.35+.5*o),6+t*14),12+t*16,'206,184,150',.55)}
 fade((1-t)*1.6);glow(at(a,20,8),34*(1-t*.5),'255,180,70',.95);
};
Object.assign(SKILL_SOUNDS,{slam(s,r){const{tone,noise}=s,at=.15*r;noise({f:300,to:900,pass:'bandpass',q:2,dur:at,vol:.16,rise:.08});tone({f:120,to:30,at,dur:.7,vol:.6});noise({f:1500,to:90,at,dur:.6,vol:.46});for(let i=0;i<5;i++)noise({f:2200-i*240,pass:'bandpass',q:4,at:at+.08+i*.07,dur:.06,vol:.16})}});
// 보호막이 깨짐: 유리 조각처럼 흩어지는 파편과 금 간 방패
RITE_FX.shardburst=(f,k)=>{const o=easeOut(k*1.6),c=up(f.x,f.y,24);fade((1-k)*1.9);glow(c,(f.r+16)*(1-k*.4),'255,190,90',.7);ring(f.x,f.y,f.r*(.6+.9*o),'#dff4ff','#8fdcff22');
 for(let i=0;i<15;i++){const a=i*2.4+wob(f.id||1,i),d=(f.r*.5+f.r*1.7*wob(i,3)*o)*fxPx,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d*.8+k*k*34*fxPx,s=(5+7*wob(i,5))*fxPx*(1-k*.5),r=a+k*(i%2?6:-6);path([[0,-1],[.55,.35],[-.4,.7]].map(([p,q])=>({x:x+(p*Math.cos(r)-q*Math.sin(r))*s,y:y+(p*Math.sin(r)+q*Math.cos(r))*s})),i%3?'#bfeaffee':'#ffd27aee','#ffffff',.8)}};
RITE_SOUNDS.shardburst=s=>{for(let i=0;i<5;i++)s.tone({f:2100+i*420-i%2*300,to:1500,at:i*.03,dur:.16,vol:.07});s.noise({f:5200,to:2200,dur:.22,vol:.2})};
// 균열에 걸린 적: 머리 위의 금 간 방패. 방패 파쇄병의 망치와 어깨의 은은한 빛
function crackMark(p,s){
 const at=([x,y])=>({x:p.x+x*s,y:p.y+y*s});path([[-1,-.95],[0,-1.2],[1,-.95],[.9,.2],[0,1.2],[-.9,.2]].map(at),'#8ea2c0','#10151d',1.3);path([[-.72,-.72],[0,-.92],[0,.9],[-.66,.1]].map(at),'#d6e4f8');
 path([[.16,-1.3],[.46,-.5],[.02,-.12],[.42,.3],[-.06,1.35],[.02,.42],[-.42,-.04],[.02,-.52]].map(at),'#ff8a1e','#3a1c08',.8)}
function drawCrusher(vis){
 const seen=o=>!o.side||vis(o);g.save();
 for(const u of S.units){if(u.hp<=0||!seen(u))continue;
  if(u.kind=='crusher'&&!stopped(u)){setFxPx(u);fade(.6);glow(up(u.x,u.y,38),20,'255,160,50',.55)}
  if(u.fissure>0){fade(1);const p=scr(u.x,u.y,headOf(u));crackMark({x:p.x,y:p.y-(WIDE?15:10)},WIDE?10:6.5)}}
 for(const P of S.p)for(const t of P.towers)if(t.fissure>0&&t.lane!==null&&t.hp>0&&seen(t)){fade(1);const p=scr(t.x,t.y,2.75*buildingSize(t.kind));crackMark(p,WIDE?13:8)}
 g.restore();g.globalAlpha=1;
}
