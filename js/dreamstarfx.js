if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 꿈꾸는 별의 모형, 떨어지는 모습, 이펙트, 소리. 규칙은 dreamstar.js. 모양일 뿐이고 판정에는 영향이 없음

// 눈을 감은 거대한 석상. 금이 간 틈으로 별빛이 새고, 머리 둘레를 작은 별들이 돎
const DREAM_S='#7c86a8',DREAM_L='#a3adca',DREAM_D='#4c5475',DREAM_G='#fff0b8',DREAM_B='#a9c9ff';
unitParts[DREAM]=COL.map(c=>{
 const crack=(pts,z,w=.05,col=DREAM_G)=>noInk(pts.slice(1).map(([x,y],i)=>{const[p,q]=pts[i],dx=x-p,dy=y-q;return[box(w,Math.hypot(dx,dy)+.03,.05),col,(x+p)/2,(y+q)/2,z,0,-Math.atan2(dx,dy)]}));
 const body=sculpt([[cyl(.5,.56,.34,9),DREAM_D,0,.5],[cyl(.68,.5,.72,9),DREAM_S,0,.98],[cyl(.74,.7,.2,9),DREAM_L,0,1.36],[cyl(.57,.58,.14,9),c,0,.68],[box(.34,.44,.07),c,0,.5,.53],...noInk([starOf(DREAM_G,.12,0,.5,.58,.04)]),
  ...both(s=>[[new T.DodecahedronGeometry(.36,0),DREAM_S,s*.84,1.32,0],[new T.DodecahedronGeometry(.22,0),DREAM_L,s*.92,1.56,-.06]]),
  limb(DREAM_S,.86,1.2,.02,.96,.62,.12,.2,.25,8),[box(.44,.44,.48),DREAM_L,.98,.4,.18],
  [cyl(.22,.26,.2,8),DREAM_D,0,1.5],[box(.66,.72,.6),DREAM_L,0,1.9,.04],[box(.72,.2,.64),DREAM_S,0,2.26,.02],[box(.5,.2,.48),DREAM_D,0,1.54,.1],[box(.13,.28,.12),DREAM_S,0,1.86,.37],
  ...noInk([...both(s=>[[box(.22,.05,.04),'#262c46',s*.17,1.94,.355,0,s*.16],[box(.24,.06,.06),DREAM_S,s*.17,2.05,.35,0,-s*.08],[box(.05,.05,.03),'#262c46',s*.27,1.97,.35]]),[box(.2,.035,.03),'#262c46',0,1.68,.355]]), // 감은 눈과 다문 입
  ...crack([[-.3,1.3],[-.12,1.14],[-.22,.98],[-.02,.82]],.66),...crack([[-.12,1.14],[.14,1.2],[.3,1.06]],.66,.04),...crack([[.3,2.24],[.2,2.1],[.27,1.98]],.37,.035),...crack([[.28,1.36],[.44,1.2],[.36,1.04]],.56,.04,DREAM_B),...crack([[.9,1.02],[1,.86],[.93,.72]],.36,.045),
  ...noInk([[ball(.1),'#ffffff',-.12,1.14,.64]])]);
 const orbit=new T.Group();orbit.name='orbit';orbit.position.y=2.3;
 orbit.add(sculpt(noInk([...[0,1,2,3,4].map(i=>{const a=i*TAU/5,r=.84,p=starOf(i%2?DREAM_B:DREAM_G,i%2?.11:.16,0,0,0,.06);return[p[0].rotateY(Math.PI/2-a),p[1],Math.cos(a)*r,Math.sin(a*2)*.1,Math.sin(a)*r]}),[new T.TorusGeometry(.84,.012,5,48).rotateX(Math.PI/2),DREAM_B]])));
 body.add(orbit);
 return{body,leg:sculpt([[box(.36,.36,.4),DREAM_D,0,-.02],[box(.44,.2,.56),DREAM_S,0,-.26,.05]]),
  arm:sculpt([limb(DREAM_S,-.32,.46,-.12,-.44,0,0,.2,.25,8),[box(.46,.48,.5),DREAM_L,-.46,-.24,.06],[box(.48,.1,.52),c,-.45,.02,.03],...crack([[-.5,.34],[-.4,.18],[-.48,.06]],.24,.04)])};
});
Object.defineProperty(GOLEM_SIZE,DREAM,{get:()=>WIDE?2.3:1.5,enumerable:true});
Object.defineProperty(HEAD,DREAM,{get:()=>2.9*GOLEM_SIZE[DREAM],enumerable:true});
function poseDream(u,m,now){m.userData.orbit.rotation.y=now*.06;m.userData.orbit.position.y=2.3+Math.sin(now*.12)*.06}
// 금 간 틈에서 새는 별빛. 이번 턴에 낸 마나가 많을수록 밝음(내 것만)
function drawDream(vis){
 g.save();for(const u of S.units)if(u.kind==DREAM&&u.hp>0&&(!u.side||vis(u))&&!(u.iso>0)){setFxPx(u);const k=u.side?.4:clamp01(S.p[0].spent/100);fade(.35+.45*k);glow(up(u.x,u.y,46),24+16*k,'255,236,170',.6)}
 g.restore();g.globalAlpha=1;
}
// 떠 있는 동안: 떨어질 자리의 그림자는 양쪽 모두에게 안개와 관계없이, 몸은 내 것이거나 시야 안일 때만 보임
const dropHeard=new Set();
function drawDrops(now,vis){
 if(!S.drops.length){dropHeard.clear();return}
 const w=dreamWake();g.save();
 for(const f of S.drops){
  if(!dropHeard.has(f.id)){dropHeard.add(f.id);playWide('dreamcall')}
  const t=Math.max(0,f.t-(isGuest()||paused?0:acc)),k=clamp01(1-t/f.full),col=f.side?'#ff9d96':'#ffe9a0';setFxPx(f);
  fade(.25+.4*k);const pts=[];for(let i=0;i<32;i++){const a=i*TAU/32;pts.push(scr(f.x+Math.cos(a)*w.r*(.25+.45*k),f.y+Math.sin(a)*w.r*(.25+.45*k),.06))}path(pts,'#0b0f22'); // 커지는 그림자
  fade(1);ring(f.x,f.y,w.r,col,f.side?'#ff5a5a1c':'#a9c9ff1c');arcRing(f.x,f.y,w.r,k,f.side?'#ff6b6b':'#ffffff',4);
  fade(.5+.3*Math.sin(now*.6));sigil(f.x,f.y,w.r*.78,5,2,now*.02,col,1.6);
  if(f.side&&!vis(f))continue;
  const pose=(key,x,y,h)=>{const m=model(key,()=>make(f.kind,f.side),x,y);sizeUnit(m,f.kind,f.side);m.position.y=h;const e=S.p[1-f.side].base;faceTo(m,x,y,e.x,e.y);poseDream(f,m,now)};
  const q=clamp01((k-.55)/.45);
  if(q>0){const h=8*(1-q*q);pose('drop'+f.id,f.x,f.y,h);const at=z=>scr(f.x,f.y,h+z);fade(.9*q);taper([at(1),at(3),at(5.5),at(8)],p=>26*(1-p)*fxPx+1,'#a9c9ff99','#fff0b8aa',1)} // 별빛 꼬리를 끌며 떨어짐
  else if(f.ox!==undefined&&f.ox!==null&&k<.4){const h=13*(k/.4)**1.6;pose('drop'+f.id,f.ox,f.oy,h)} // 지금 자리에서 뛰어오름
 }
 g.restore();g.globalAlpha=1;
}
// 겨눈 주문을 쓰면 떨어질 자리 (내 화면만)
function drawDreamAim(now){
 if(!aim||!mouse||!SPELLS[aim.k])return;const us=aim.units?aimed():[];let p=pos(mouse);
 if(aim.k=='push'){const to=us.length?warpLane(p):null,go=us.filter(u=>u.lane!==to);if(to===null||!go.length)return;const mean=c=>go.reduce((n,u)=>n+u[c],0)/go.length;p={x:mean('x'),y:mean('y')}}
 const q=dreamPreview(0,aim.k,p.x,p.y,aim.i);if(!q)return;
 const m=model('dreamAim',()=>make(DREAM,0,true),q.x,q.y),e=S.p[1].base;sizeUnit(m,DREAM,0);faceTo(m,q.x,q.y,e.x,e.y);poseDream(null,m,now);
 ring(q.x,q.y,dreamWake().r,'#ffe9a0','#a9c9ff2e');
}
// 유리 조각 하나
function starShard(p,s,a,col){const c=Math.cos(a),n=Math.sin(a);path([[0,-1.2],[.6,.1],[.1,.9],[-.5,.3]].map(([x,y])=>({x:p.x+(x*c-y*n)*s,y:p.y+(x*n+y*c)*s})),col,'#ffffff',.8)}
// 부서지는 꿈: 별빛 고리가 몸에서 퍼져 나가다 유리처럼 금이 가고 조각나 흩어짐
SKILL_FX.nova=(f,k)=>{
 const o=easeOut(k/.5),R=f.r*o,hot=clamp01(1-k/.3),n=30;
 fade(hot);glow(up(f.x,f.y,44),90*(.5+.5*o),'255,244,200',.95);
 if(k<.56){const T0=f.r*(.3*(1-o)+.07),out=[],ins=[];for(let i=0;i<=n;i++){const a=i*TAU/n,j=1+.035*(i%2?1:-1)*o;out.push(up(f.x+Math.cos(a)*R*j,f.y+Math.sin(a)*R*j,7));ins.push(up(f.x+Math.cos(a)*Math.max(1,R-T0),f.y+Math.sin(a)*Math.max(1,R-T0),3))}
  fade(.95);g.fillStyle='#bcd3ffb8';g.beginPath();out.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));ins.reverse().forEach(p=>g.lineTo(p.x,p.y));g.closePath();g.fill();
  for(let i=0;i<16;i++){const a=i*TAU/16+.1,b=a+(wob(i,2)-.5)*.16;taper([0,.5,1].map(q=>up(f.x+Math.cos(a+(b-a)*q)*(R-T0*(1-q)),f.y+Math.sin(a+(b-a)*q)*(R-T0*(1-q)),6)),q=>5*(1-Math.abs(q-.4))+1,i%3?'#ffffff':'#ffe9a0')}}
 if(k>.3){const t=clamp01((k-.3)/.7);for(let i=0;i<44;i++){const a=i*TAU/44+wob(i,1)*.1,d=f.r*(.5+.5*wob(i,3)+.1*t),h=6+Math.sin(Math.min(1,t*1.35)*Math.PI)*(14+40*wob(i,4));fade((1-t)*1.7);starShard(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),(4+6*wob(i,5))*fxPx*(1-t*.4),a*3+t*(i%2?7:-7),i%4?i%2?'#a9c9ffee':'#dfe9ffee':'#ffe9a0ee')}}
 fade((1-k)*.8);ring(f.x,f.y,f.r,'#ffe9a0aa','#a9c9ff18');
};
SKILL_SOUNDS.nova=({tone,noise},r)=>{[523,784,1175].forEach((f,i)=>tone({f,to:f*1.5,at:i*.04*r,dur:.5*r,vol:.12,rise:.05}));tone({f:90,to:40,dur:.6,vol:.4});for(let i=0;i<9;i++)tone({f:1900+wob(i,2)*2200,to:1500,at:(.36+i*.035)*r,dur:.22,vol:.055});noise({f:6400,to:2400,pass:'bandpass',q:1.1,at:.34*r,dur:.5,vol:.28})};
// 뛰어오름: 먼지 고리. 닿음: 갈라진 땅, 흙먼지, 튀어 오르는 별 조각
Object.assign(RITE_FX,{
 dreamUp(f,k){const o=easeOut(k*1.6);fade((1-k)*1.3);ring(f.x,f.y,f.r*(.5+1.1*o),'#dfe9ff','#a9c9ff22');for(let i=0;i<12;i++){const a=i*TAU/12;fade((1-k)*.7);glow(up(f.x+Math.cos(a)*f.r*o,f.y+Math.sin(a)*f.r*o,6+k*16),13,'200,205,225',.6)}fade((1-k)*1.2);pillar(f.x,f.y,16*(1-k),190*o,'190,212,255',.7)},
 dreamFall(f,k){const o=easeOut(k*2.4),out=clamp01((1-k)*1.8);fade(out);for(let i=0;i<11;i++)groundCrack(f,i*TAU/11+.2,f.r*(i%2?.72:1),9-i%3*2,o,i+5,1-k*.7);
  fade((1-k)*1.5);ring(f.x,f.y,f.r*o,'#ffe9a0','#a9c9ff26');
  for(let i=0;i<14;i++){const a=i*TAU/14;fade((1-k)*.75);glow(up(f.x+Math.cos(a)*f.r*.95*o,f.y+Math.sin(a)*f.r*.95*o,8+k*22),20+k*16,'196,198,214',.55)}
  for(let i=0;i<22;i++){const a=i*2.4,d=f.r*(.2+.85*wob(i,3))*o,h=Math.sin(clamp01(k*1.5)*Math.PI)*(24+58*wob(i,4));fade((1-k)*1.8);starShard(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),(4+5*wob(i,5))*fxPx,a+k*8,i%3?'#8e98ba':'#ffe9a0')}
  fade(clamp01(1-k*3.2));glow(up(f.x,f.y,26),110,'255,244,205',1)}
});
Object.assign(RITE_SOUNDS,{
 dreamUp({tone,noise}){tone({f:60,to:190,dur:.5,vol:.35});noise({f:300,to:2600,pass:'bandpass',q:1.4,dur:.55,vol:.24,rise:.1})},
 dreamFall({tone,noise}){tone({f:110,to:26,dur:1.1,vol:.65});noise({f:1400,to:70,dur:.9,vol:.5});[1568,2093,2637].forEach((f,i)=>tone({f,to:f*.8,at:.05+i*.06,dur:.6,vol:.07}))}
});
// 별이 떨어지기 시작함: 내려오는 맑은 음 (양쪽 모두에게)
WIDE_SOUNDS.dreamcall=({tone,noise})=>{[1568,1319,1047,784,523].forEach((f,i)=>tone({f,to:f*.94,at:i*.16,dur:.7,vol:.1,rise:.02}));tone({f:58,to:82,at:.2,dur:1.7,vol:.28,rise:.9});noise({f:900,to:260,pass:'bandpass',q:1.4,at:.7,dur:1.1,vol:.16,rise:.7})};
