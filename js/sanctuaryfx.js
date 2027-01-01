if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 건물 7종과 학회의 엘퀴네스의 모형, 이펙트, 소리. 규칙은 sanctuary.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 모형 ----
const SLAB_L='#d8dce6',SLAB_D='#a3abbc';
// 참회의 향로: 세 다리 위의 커다란 황금 향로, 뚜껑의 구멍과 꼭대기의 십자가
plainParts.censer=COL.map(c=>sculpt([[cyl(.66,.8,.2,10),SLAB_D,0,.1],[cyl(.52,.6,.12,10),c,0,.26],...[0,1,2].map(i=>{const a=i*TAU/3+.5;return limb(GOLD_C,Math.cos(a)*.5,.3,Math.sin(a)*.5,Math.cos(a)*.34,.82,Math.sin(a)*.34,.08,.06,6)}),
 [ball(.54).scale(1,.72,1),GOLD_C,0,.98],[new T.TorusGeometry(.53,.07,8,20),'#a87920',0,1.06,0,Math.PI/2],[ball(.46).scale(1,.9,1),'#ffe08a',0,1.18],...noInk([0,1,2,3,4].map(i=>{const a=i*TAU/5+.2;return[ball(.085),'#5b3a8f',Math.sin(a)*.4,1.36,Math.cos(a)*.4]})),
 [cyl(.1,.16,.2,8),GOLD_C,0,1.66],[box(.09,.42,.09),'#fff3b0',0,1.94],[box(.28,.09,.09),'#fff3b0',0,1.98]]));
// 성흔의 제단: 붉은 천을 덮은 돌 제단 위에 떠 있는 피 묻은 별 모양 성흔
plainParts.stigmata=COL.map(c=>sculpt([[box(1.5,.2,1.1),SLAB_D,0,.1],[box(1.16,.56,.78),SLAB_L,0,.48],[box(1.36,.14,.96),'#f3efe2',0,.83],[box(.46,.66,.9),'#b01c32',0,.6,.06],[box(.48,.06,.92),GOLD_C,0,.3,.06],[box(.22,.24,.04),c,0,.56,.53],
 ...both(s=>[[cyl(.05,.07,.34,7),'#fff8d6',s*.52,1.06,.16],...noInk([[cone(.06,.2,6),'#ffb03a',s*.52,1.32,.16]])]),...[0,1,2,3,4,5,6,7].map(i=>{const a=i*TAU/8,l=i%2?.3:.56;return[cone(.1,l,5),i%2?GOLD_C:'#d0162e',Math.sin(a)*(.14+l/2),1.66+Math.cos(a)*(.14+l/2),0,0,-a]}),[ball(.19),'#ffd65a',0,1.66,.02]]));
// 면죄의 우물: 돌로 쌓은 우물과 푸른 물, 지붕 대신 물방울을 받드는 아치
plainParts.mercywell=COL.map(c=>sculpt([[cyl(.82,.94,.18,14),SLAB_D,0,.09],[cyl(.7,.76,.56,14),SLAB_L,0,.44],[new T.TorusGeometry(.68,.1,8,22),'#f3efe2',0,.74,0,Math.PI/2],[cyl(.74,.74,.1,14),c,0,.3],...noInk([[cyl(.6,.6,.05,18),'#3fa9ea',0,.72],[cyl(.36,.36,.05,16),'#9fe2ff',0,.74]]),
 ...both(s=>[limb('#f3efe2',s*.7,.7,0,s*.56,1.5,0,.09,.07,8),limb('#f3efe2',s*.56,1.5,0,0,1.92,0,.07,.06,8)]),[ball(.2).scale(1,1,1),'#7fd0ff',0,1.5],[cone(.155,.3,10),'#7fd0ff',0,1.72],[ball(.1),GOLD_C,0,1.98]]));
// 영원한 예배당: 푸른 지붕의 하얀 예배당, 장미창과 쌍둥이 첨탑, 꼭대기의 빛나는 후광
plainParts.chapel=COL.map(c=>sculpt([[box(1.7,.18,1.56),SLAB_D,0,.09],[box(1.16,.96,1.26),HOLY_W,0,.66],[box(.94,.94,1.3),c,0,1.12,0,0,Math.PI/4],[box(.74,.74,1.44),HOLY_W,0,1.06,0,0,Math.PI/4],[box(.96,.5,1.16),HOLY_W,0,1.02],[box(.4,.6,.08),'#8a5a33',0,.48,.66],[cyl(.2,.2,.08,14),'#8a5a33',0,.78,.66,Math.PI/2],[cyl(.24,.24,.06,18),GOLD_C,0,1.2,.74,Math.PI/2],...noInk([[cyl(.17,.17,.07,18),'#8fd0ff',0,1.2,.76,Math.PI/2],[box(.05,.34,.02),GOLD_C,0,1.2,.81],[box(.34,.05,.02),GOLD_C,0,1.2,.81]]),
 ...both(s=>[[box(.32,1.5,.32),'#e9edf5',s*.66,.9,.5],[cone(.28,.62,4),c,s*.66,1.96,.5,0,0,Math.PI/4],[ball(.06),GOLD_C,s*.66,2.3,.5]]),[box(.09,.5,.09),GOLD_C,0,2.02],[box(.3,.09,.09),GOLD_C,0,2.08],[new T.TorusGeometry(.36,.035,6,24),'#ffe9a0',0,2.08,-.04]]));
// 거룩한 맹세의 비석: 금 방패를 새긴 높은 둥근 비석
plainParts.oathstone=COL.map(c=>sculpt([[box(1.5,.2,1),SLAB_D,0,.1],[box(1.24,.2,.8),SLAB_L,0,.3],[box(.96,1.3,.34),'#c9cfdb',0,1],[cyl(.48,.48,.34,18),'#c9cfdb',0,1.64,0,Math.PI/2],[box(.42,.42,.1),GOLD_C,0,1.5,.2],[cone(.3,.42,4).rotateY(Math.PI/4).scale(1,1,.25),GOLD_C,0,1.1,.2,Math.PI],...noInk([[box(.08,.44,.05),'#ffffff',0,1.42,.27],[box(.28,.08,.05),'#ffffff',0,1.5,.27],...[0,1,2].map(i=>[box(.58-i*.1,.045,.03),'#7d8596',0,.78-i*.13,.18])]),
 [box(1,.14,.38),c,0,.48],...both(s=>[[cyl(.1,.13,.5,8),SLAB_L,s*.66,.62,.2],...noInk([[cone(.1,.28,7),'#ffd65a',s*.66,1,.2]])])]));
// 대성당의 종루: 기둥 넷이 받친 지붕 아래 커다란 금종
plainParts.belfry=COL.map(c=>sculpt([[box(1.5,.2,1.5),SLAB_D,0,.1],[box(1.2,.62,1.2),SLAB_L,0,.5],[box(1.32,.12,1.32),c,0,.86],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>[box(.17,1.12,.17),HOLY_W,x*.5,1.46,z*.5]),[box(1.24,.12,.16),SLAB_L,0,2.04,-.5],[box(1.24,.12,.16),SLAB_L,0,2.04,.5],...both(s=>[[box(.16,.12,1.1),SLAB_L,s*.54,2.04,0]]),[cone(.66,.7,4),c,0,2.5,-.28,0,0,Math.PI/4],[box(.08,.4,.08),GOLD_C,0,2.98,-.28],[box(.26,.08,.08),GOLD_C,0,3.02,-.28],
 [cyl(.22,.5,.66,16),GOLD_C,0,1.5,.16],[ball(.23),'#ffe08a',0,1.84,.16],[new T.TorusGeometry(.5,.07,8,22),'#c9932a',0,1.2,.16,Math.PI/2],[ball(.13),'#7a5212',0,1.1,.2],[box(.34,.44,.06),'#5b6478',0,.44,.6]]));
// 침묵의 회랑: 반원으로 늘어선 아치 기둥과, 그 안에 떠 있는 봉인의 구슬
plainParts.cloister=COL.map(c=>sculpt([[cyl(.94,1.04,.18,16),SLAB_D,0,.09],[cyl(.78,.84,.1,16),'#39435c',0,.22],...[0,1,2,3,4,5].map(i=>{const a=Math.PI*(.02+i*.192)+Math.PI/2+Math.PI/2*1.02,x=Math.cos(a)*.8,z=Math.sin(a)*.62;return[cyl(.085,.11,1.24,8),'#eef1f7',x,.84,z]}),
 ...[0,1,2,3,4].map(i=>{const at=k=>{const a=Math.PI*(.02+k*.192)+Math.PI/2+Math.PI/2*1.02;return[Math.cos(a)*.8,Math.sin(a)*.62]},[x,z]=at(i),[p,q]=at(i+1);return limb(i%2?c:'#d8dce6',x,1.54,z,p,1.54,q,.13,.13,7)}),
 [ball(.3),'#6f86b8',0,1.04,.14],...noInk([[ball(.14),'#e4ecff',0,1.06,.36]]),[new T.TorusGeometry(.42,.045,8,26),'#cfd8ea',0,1.04,.14,.5],[new T.TorusGeometry(.5,.035,8,26),GOLD_C,0,1.04,.14,1.3,.5],[cyl(.12,.26,.42,8),SLAB_L,0,.48,.14]]));
// 엘퀴네스: 얼음 왕관을 쓴 거대한 정령. 다리 대신 얼음 소용돌이 위에 서고, 어깨와 등에 얼음 기둥이 솟음
unitParts.elquine=COL.map(c=>({
 body:sculpt([[cone(.72,1.1,9),'#5fb4e6',0,.42,0,Math.PI],[new T.TorusGeometry(.62,.13,7,20),'#dff6ff',0,.3,0,Math.PI/2],[new T.TorusGeometry(.42,.1,7,18),'#9fdcf8',0,.08,0,Math.PI/2],[cyl(.5,.46,.2,10),c,0,.92],
  [ball(.62).scale(1.1,.95,.8),'#8fd8f8',0,1.4],[ball(.4).scale(1,.9,.5),'#dff6ff',0,1.42,.34],...noInk([[new T.OctahedronGeometry(.18,0),'#ffffff',0,1.46,.56]]),[ball(.36),'#b9ecff',0,2.12],[box(.3,.2,.2),'#dff6ff',0,1.96,.22],...both(s=>noInk([[box(.14,.055,.05),'#0f5aa8',s*.14,2.15,.33,0,s*.3]])),
  ...[-.3,-.16,0,.16,.3].map((x,i)=>[cone(.085,[.36,.5,.74,.5,.36][i],5),'#e8fbff',x,2.38+[.1,.18,.28,.18,.1][i],-.04,0,-x*1.1]),[cyl(.35,.35,.09,12),GOLD_C,0,2.36],
  ...both(s=>[[ball(.32),'#a8e6ff',s*.74,1.68],[cone(.17,.7,5),'#e8fbff',s*.82,2.06,-.05,0,-s*.45],[cone(.12,.48,5),'#b9ecff',s*1,1.9,.02,0,-s*.85],[cone(.16,.9,5),'#8fd8f8',s*.34,2,-.46,-.5,-s*.3]])]),
 leg:sculpt([[cone(.14,.5,5),'#b9ecff',0,-.06,0,Math.PI]]),
 arm:sculpt([limb('#8fd8f8',.14,.56,0,.24,-.04,.2,.17,.14,8),[ball(.24),'#dff6ff',.25,-.14,.26],...[-.13,0,.13].map(x=>[cone(.07,.34,5),'#ffffff',.25+x,-.24,.44,1.3])])
}));
Object.assign(GOLEM_SIZE,{elquine:1.75});Object.assign(HEAD,{elquine:5.4});

// ---- 이펙트 ----
// 여섯 갈래 눈꽃을 땅에 그림: 가지마다 끝이 가늘어지는 면
function snowflake(x,y,r,turn,col){for(let i=0;i<6;i++){const a=turn+i*TAU/6,at=(d,o=0)=>scr(x+Math.cos(a)*d-Math.sin(a)*o,y+Math.sin(a)*d+Math.cos(a)*o,.1);taper([0,.3,.65,1].map(q=>at(r*q)),q=>r*.13*(1-q)+.8,col);for(const s of[-1,1])for(const q of[.45,.7])taper([0,.5,1].map(t=>at(r*(q+t*.17),s*r*t*.2)),t=>r*.075*(1-t)+.5,col)}}
// 둥글게 덮는 빛의 막. 위쪽이 진함
function veilDome(x,y,w,h,fill,line,a=1){const c=up(x,y,4),W=w*fxPx,H=h*fxPx;fade(a);const q=g.createLinearGradient(0,c.y-H,0,c.y);q.addColorStop(0,fill);q.addColorStop(1,'#ffffff08');g.fillStyle=q;g.strokeStyle=line;g.lineWidth=Math.max(1.2,1.8*fxPx);g.beginPath();g.ellipse(c.x,c.y,W,H,0,Math.PI,TAU);g.ellipse(c.x,c.y,W,W*.42,0,0,Math.PI);g.closePath();g.fill();g.stroke()}
// 늘 보이는 것: 소환진, 엘퀴네스의 냉기, 무적의 막, 속성 보호막, 죄책감과 성흔의 표식, 향로의 연기
function drawSanctuary(now,vis){
 const seen=o=>!o.side||vis(o),t=now*.09;g.save();
 for(const f of S.falls)if(f.k=='elquines'&&seen(f)){const sp=SPELLS.elquines,k=clamp01(1-f.t/sp.delay);setFxPx(f);fade(.5+.5*k);sigil(f.x,f.y,sp.r*.62,6,2,t*.5,'#bfeaff',2.2);snowflake(f.x,f.y,sp.r*.5*(.3+.7*k),-t*.35,'#dff6ffcc');arcRing(f.x,f.y,sp.r*.68,k,'#ffffff',5);
  for(let i=0;i<12;i++){const a=i*TAU/12+.2,h=(8+54*k)*(.6+.4*wob(i,2));fade(.35+.6*k);const x=f.x+Math.cos(a)*sp.r*.62,y=f.y+Math.sin(a)*sp.r*.62;taper([0,.5,1].map(q=>up(x,y,h*q)),q=>9*(1-q)+.5,'#a8e6ffcc','#ffffff',.9)} // 둘레에서 자라나는 얼음 기둥
  fade(k);glow(up(f.x,f.y,20+30*k),34*k+6,'170,230,255',.75)}
 for(const u of S.units){if(u.hp<=0||!seen(u))continue;setFxPx(u);
  if(u.kind=='elquine'&&!u.phantom){const r=UNITS.elquine.frost.r;fade(.85);ring(u.x,u.y,r,'#bfeaff99','#8fe3ff20');fade(.35);snowflake(u.x,u.y,r*.8,t*.15,'#dff6ff88');
   for(let i=0;i<14;i++){const a=i*2.4+t*.5,v=(t*.4+i*.27)%1,d=r*(.35+.6*wob(i,3));fade(Math.sin(v*Math.PI)*.9);dot(up(u.x+Math.cos(a)*d,u.y+Math.sin(a)*d,30*(1-v)),2.2,'#ffffff')}}
  if(u.elw>0)veilDome(u.x,u.y,u.r+13,42,'#b7a6ff66','#d9ceff',.85);
  if(u.guilt>0||u.stigma>0){const p=scr(u.x,u.y,headOf(u)),s=WIDE?1:.72;fade(1);
   if(u.guilt>0){const full=u.guilt>=BUILDINGS.censer.smoke.max;for(let i=0;i<BUILDINGS.censer.smoke.max;i++){g.fillStyle=i<u.guilt?full?'#ff8ad0':'#c9a6ff':'#0009';g.strokeStyle='#2a1838';g.lineWidth=1;g.beginPath();g.arc(p.x+(i-1)*7*s,p.y-10*s,2.8*s,0,7);g.fill();g.stroke()}}
   if(u.stigma>0){const x=p.x-20*s,y=p.y-3*s,q=(1+.12*Math.sin(t*5))*s,star=[];for(let i=0;i<8;i++){const a=i*TAU/8,d=(i%2?2.4:7.5)*q;star.push({x:x+Math.sin(a)*d,y:y-Math.cos(a)*d})}path(star,'#e0142c','#ffd65a',1.4)}}}
 for(const P of S.p)for(const o of P.towers){if(o.lane===null||o.hp<=0||!seen(o))continue;setFxPx(o);const b=BUILDINGS[o.kind];
  if(o.vowed>0){veilDome(o.x,o.y,48,84,'#ffe08a88','#fff3b0',.75+.2*Math.sin(t*6));fade(.8);glow(up(o.x,o.y,40),44,'255,225,130',.5)}
  if(o.elw>0)veilDome(o.x,o.y,42,70,'#b7a6ff55','#d9ceff',.8);
  if(o.build)continue;
  if(b.smoke)for(let i=0;i<5;i++){const v=(t*.22+i/5)%1;fade(Math.sin(v*Math.PI)*.5);glow(up(o.x+Math.sin(v*6+i*2)*9,o.y,44+v*46),7+v*12,'190,160,235',.7)}
  if(b.drip&&!o.side)for(let i=0;i<(o.stock||0);i++){const a=t+i*TAU/6;fade(.95);dot(up(o.x+Math.cos(a)*22,o.y+Math.sin(a)*22,54),3.4,'#7fd0ff')}}
 g.restore();g.globalAlpha=1;
}
function labelSanctuary(label,vis){
 for(const P of S.p)for(const t of P.towers){if(t.side&&!vis(t)||t.hp<=0||t.lane===null||t.build)continue;const b=BUILDINGS[t.kind],y=3*buildingSize(t.kind);
  if(b.devout&&P.devout>0)label(t,y,`기도 ${P.devout}/${b.devout.max}`);if(t.vowed>0)label(t,y,isGuest()?'무적':`무적 ${Math.ceil(t.vowed)}초`)}
}
const MARK_GOLD=['#ffe08a','#fff8d6'];
Object.assign(RITE_FX,{
 // 예배당의 기도: 빛기둥과, 바깥으로 퍼지는 후광 두 겹
 devoted(f,k){const o=easeOut(k*2);fade((1-k)*1.8);pillar(f.x,f.y,20*(1-k*.5),150*o,'255,236,160',.7);ring(f.x,f.y,f.r*o,'#fff3b0','#ffe08a33');ring(f.x,f.y,f.r*1.5*easeOut(k*1.4),'#ffe9a088');sigil(f.x,f.y,f.r*.8*o,8,3,k,'#ffe08a',2);burstBits(f,k,14,f.r,90,MARK_GOLD)},
 // 풀려난 방해가 물방울이 되어 우물로 날아감
 drop(f,k){const e=k*k*(3-2*k);gout(q=>{const w=Math.sin(q*Math.PI);return up(f.x+(f.tx-f.x)*q,f.y+(f.ty-f.y)*q,20+w*44+q*16)},e,.16,10,['#2f86c8','#7fd0ff','#ffffff'])},
 absolved(f,k){const e=clamp01(k*2.4),s=clamp01((k-.38)/.62);if(e<1)for(let i=0;i<3;i++)gout(q=>{const w=Math.sin(q*Math.PI);return up(f.tx+(f.x-f.tx)*q+(i-1)*9*w,f.ty+(f.y-f.ty)*q,46+w*40-q*26)},clamp01(e-i*.06),.2,11,['#2f86c8','#7fd0ff','#ffffff']);if(s>0){splash(f.x,f.y,4,f.r*1.1,34,s,9,['#3fa9ea','#bfeaff']);fade((1-s)*1.4);pillar(f.x,f.y,11,64*easeOut(s*2),'150,220,255',.6)}},
 // 거룩한 맹세: 비석에서 방패가 날아와 건물을 덮고, 충격이 둘레로 퍼짐
 vowed(f,k){const e=easeOut(clamp01(k*5)),x=f.tx+(f.x-f.tx)*e,y=f.ty+(f.y-f.ty)*e,p=up(x,y,62),s=(20+10*Math.sin(clamp01(k*4)*Math.PI))*fxPx,o=easeOut((k-.18)*2.4);fade((1-k)*2.2);
  if(k>.18){ring(f.x,f.y,f.r*o,'#fff3b0','#ffe08a40');sigil(f.x,f.y,f.r*.9*o,4,1,-k*2,'#ffe08a',2.6);for(let i=0;i<10;i++){const a=i*TAU/10;taper([.55,.8,1].map(q=>scr(f.x+Math.cos(a)*f.r*q*o,f.y+Math.sin(a)*f.r*q*o,.12)),q=>10*(1-q)*(1-k)+.5,'#fff3b0cc')}}
  glow(p,46,'255,230,140',.6);path([[-1,-1],[0,-1.22],[1,-1],[1,.2],[0,1.25],[-1,.2]].map(([a,b])=>({x:p.x+a*s*.8,y:p.y+b*s})),'#ffe08aee','#8a5a18',2);path([[-.14,-.75],[.14,-.75],[.14,-.3],[.5,-.3],[.5,-.02],[.14,-.02],[.14,.75],[-.14,.75],[-.14,-.02],[-.5,-.02],[-.5,-.3],[-.14,-.3]].map(([a,b])=>({x:p.x+a*s*.8,y:p.y+b*s})),'#ffffff')},
 // 종이 울림: 소리의 물결이 세 번 퍼지고 금빛 가루가 쏟아짐
 tolled(f,k){for(let i=0;i<3;i++){const q=clamp01((k-i*.16)*1.9);if(q<=0||q>=1)continue;fade((1-q)*1.5);ring(f.x,f.y,f.r*2.1*easeOut(q),'#ffe08a','#ffe08a1a');ring(f.x,f.y,f.r*2.1*easeOut(q)*.93,'#fff8d6')}
  fade((1-k)*1.6);glow(up(f.x,f.y,70),40+26*Math.abs(Math.sin(k*14))*(1-k),'255,220,120',.85);burstBits(f,k,18,f.r,110,MARK_GOLD)},
 renewed(f,k){const o=easeOut(k*2);fade((1-k)*1.7);arcRing(f.x,f.y,f.r,Math.min(1,k*1.8),'#ffe08a',4);ring(f.x,f.y,f.r*(1.5-.5*o),'#fff3b0')},
 // 향로의 연기: 낮게 깔려 범위 끝까지 퍼지는 보랏빛 안개
 censed(f,k){const o=easeOut(k*1.5);for(let i=0;i<22;i++){const a=i*2.4+k*.9,d=f.r*o*(.35+.62*wob(i,2));fade(Math.sin(clamp01(k*1.05)*Math.PI)*.62);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,10+k*18*wob(i,5)),20+14*wob(i,7),'176,140,230',.55)}fade((1-k)*1.3);ring(f.x,f.y,f.r*o,'#c9a6ff88')},
 stigma(f,k){const o=easeOut(k*3);fade((1-k)*1.9);sigil(f.x,f.y,f.r*(1.7-.7*o),8,3,k,'#ffd65a',2);for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4;taper([1,.5,0].map(q=>scr(f.x+Math.cos(a)*f.r*q*1.5,f.y+Math.sin(a)*f.r*q*1.5,.1)),q=>8*q+.5,'#e0142ccc')}},
 // 성흔이 터짐: 붉은 별이 벌어지며 빛이 새어 나옴
 branded(f,k){const p=up(f.x,f.y,24),o=easeOut(k*3),star=[];for(let i=0;i<16;i++){const a=i*TAU/16+.2,d=(i%2?9:f.r*1.35)*o*(1-k*.3)*fxPx;star.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})}fade((1-k)*2);glow(p,40*o,'255,210,110',.9);path(star,'#e0142c','#ffd65a',1.8);path(star.map(q=>({x:p.x+(q.x-p.x)*.5,y:p.y+(q.y-p.y)*.5})),'#fff3b0');burstBits(f,k,9,f.r+10,44,['#e0142c','#ffd65a'])},
 // 봉인: 적의 머리 위에서 고리가 조여들며 깨지고, 회랑에서 보랏빛 막이 퍼짐
 sealed(f,k){const o=easeOut(k*2);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#d9ceff','#a08fe033');sigil(f.x,f.y,f.r*.86*o,6,2,k*1.5,'#cfd8ea',2);const p=up(f.tx,f.ty,46),q=clamp01(k*3.2),s=fxPx;
  for(const[m,c]of[[34,'#e4ecff'],[24,'#8f7be0']]){const d=m*(1.7-.9*easeOut(q))*s;g.strokeStyle=c;g.lineWidth=Math.max(2,4.5*s*(1-k));g.beginPath();g.arc(p.x,p.y,d,0,7);g.stroke()}
  if(q>=1){const d=15*s,w=5*s;for(const r of[.785,-.785]){const c=Math.cos(r),z=Math.sin(r);path([[-d,-w/2],[d,-w/2],[d,w/2],[-d,w/2]].map(([a,b])=>({x:p.x+a*c-b*z,y:p.y+a*z+b*c})),'#ffffff','#39435c',1.4)}for(let i=0;i<8;i++){const a=i*.8,e=(k-.3)*80*s;chip({x:p.x+Math.cos(a)*e,y:p.y+Math.sin(a)*e},4,i+k*9,'#cfd8ea')}}},
 // 엘퀴네스의 강림: 얼음 기둥이 둘레에서 터지듯 솟고 서리가 퍼짐
 elquines(f,k){const o=easeOut(k*2.4),out=clamp01((1-k)*2);fade(out);ring(f.x,f.y,f.r*o,'#ffffff','#8fe3ff40');snowflake(f.x,f.y,f.r*.92*o,.2,'#dff6ffbb');pillar(f.x,f.y,34*(1-k*.7),190*o,'170,230,255',.75);
  for(let i=0;i<16;i++){const a=i*TAU/16+.15,d=f.r*(i%2?.42:.72),h=(i%2?84:56)*easeOut(k*4-i%4*.12)*(1-clamp01((k-.6)/.4)),x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d;if(h<2)continue;fade(out);taper([0,.5,1].map(q=>up(x+Math.cos(a)*q*h*.28,y+Math.sin(a)*q*h*.28,h*q)),q=>17*(1-q)+.5,i%2?'#a8e6ffee':'#dff6ffee','#3f8fc8',1.1)}
  burstBits(f,k,20,f.r*.8,110,['#dff6ff','#8fd8f8'])},
 elquineEnd(f,k){fade((1-k)*1.7);ring(f.x,f.y,f.r*(1+k),'#dff6ff','#8fe3ff33');for(let i=0;i<22;i++){const a=i*2.4,q=k*(.8+wob(i,2)*.6);chip(up(f.x+Math.cos(a)*(14+q*52),f.y+Math.sin(a)*(14+q*52),20+wob(i,4)*80+q*60),5+i%3*3,i+k*6,i%2?'#dff6ff':'#8fd8f8')}},
 quelled(f,k){const o=easeOut(k*4),h=46*o*(1-clamp01((k-.7)/.3));fade((1-k)*2.2);snowflake(f.x,f.y,f.r*1.3*o,.3,'#dff6ffdd');for(let i=0;i<7&&h>2;i++){const a=i*TAU/7,x=f.x+Math.cos(a)*f.r*.8,y=f.y+Math.sin(a)*f.r*.8;taper([0,.5,1].map(q=>up(x-Math.cos(a)*q*9,y-Math.sin(a)*q*9,h*q)),q=>10*(1-q)+.5,'#bfeaffdd','#3f8fc8',1)}}
});
// ---- 소리 ----
const chime=(s,list,at=0,vol=.13,dur=1)=>list.forEach((f,i)=>s.tone({f,type:'sine',at:at+i*.07,dur,vol}));
Object.assign(RITE_SOUNDS,{
 devoted(s){chime(s,[392,523,659,784],0,.12,1.5);s.noise({f:2600,to:5200,pass:'bandpass',q:3,dur:1,vol:.06,rise:.3})},
 drop(s){s.tone({f:920,to:1500,dur:.12,vol:.1})},
 absolved(s){s.tone({f:700,to:1300,dur:.16,vol:.12});chime(s,[659,988],.3,.1,.7);s.noise({f:1500,to:500,at:.3,dur:.3,vol:.12})},
 vowed(s){s.tone({f:196,to:190,dur:1.3,vol:.34});chime(s,[587,784,1175],.08,.13,1.2);s.noise({f:3200,to:500,at:.12,dur:.5,vol:.24})},
 tolled(s){for(const at of[0,.55]){for(const[m,v]of[[1,.34],[2.01,.16],[2.98,.1],[4.2,.06]])s.tone({f:164*m,at,dur:1.9,vol:v});s.noise({f:2400,to:600,at,dur:.07,vol:.2})}},
 censed(s){s.noise({f:500,to:1300,pass:'bandpass',q:2,dur:1.1,vol:.12,rise:.4});s.tone({f:1318,dur:.6,vol:.05})},
 stigma(s){s.tone({f:880,to:440,type:'triangle',dur:.3,vol:.1})},
 branded(s){s.noise({f:3000,to:400,dur:.25,vol:.26});chime(s,[988,1480],0,.12,.4)},
 sealed(s){s.tone({f:740,to:110,type:'triangle',dur:.5,vol:.26});s.noise({f:4200,to:260,at:.28,dur:.3,vol:.26});chime(s,[330,494],.34,.1,.9)},
 elquines(s){const{tone,noise}=s;tone({f:74,to:32,dur:1.3,vol:.5});noise({f:5200,to:700,dur:.9,vol:.3});chime(s,[1047,1319,1568,2093],.1,.09,1.4);noise({f:900,to:120,at:.1,dur:.9,vol:.3})},
 elquineEnd(s){s.noise({f:5200,to:1400,dur:.7,vol:.24});chime(s,[1568,1175,784],0,.1,.7)},
 quelled(s){s.noise({f:4600,to:1600,dur:.18,vol:.2});s.tone({f:1760,to:1200,dur:.25,vol:.1})}
});
