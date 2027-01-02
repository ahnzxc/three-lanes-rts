if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 학회의 표본 도감 연구실, 공간 왜곡기, 샐러맨더와 큰 불의 정령, 빙벽의 모형과, 새 주문 여섯 가지의 이펙트와 소리. 규칙은 academy.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 모형 ----
// 표본 도감 연구실: 흰 탑 위에 펼쳐진 커다란 도감과 그 위의 돋보기
plainParts.observatory=COL.map(c=>sculpt([[cyl(.72,.84,.2,12),'#8b80aa',0,.1],[cyl(.42,.56,.8,12),'#f4effc',0,.58],[cyl(.54,.57,.16,12),c,0,.46],[cyl(.66,.44,.2,12),c,0,1.06],[cyl(.7,.7,.07,16),GOLD_C,0,1.18],
 ...both(s=>[[box(.74,.07,.92),'#8a5a33',s*.37,1.4,.08,.42,0,s*.2],[box(.68,.09,.84),'#f6ead0',s*.36,1.47,.08,.42,0,s*.2],...noInk([0,1,2,3].map(i=>[box(.44,.02,.05),i%2?'#8b80aa':'#5b4a8a',s*.36,1.6-i*.075,-.14+i*.17,.42,0,s*.2]))]),
 [new T.TorusGeometry(.27,.06,8,20),'#33264f',.34,2.02,.3,-.35],...noInk([[cyl(.25,.25,.04,18),'#9fe8d8',.34,2.02,.3,Math.PI/2-.35]]),limb('#33264f',.5,1.8,.36,.78,1.5,.5,.06,.07,8)]));
// 공간 왜곡기: 흰 탑 위에서 어긋난 고리들이 어두운 균열을 감쌈
plainParts.warper=COL.map(c=>sculpt([[cyl(.68,.8,.2,8),'#5b4a8a',0,.1],[cyl(.36,.52,.7,8),'#f4effc',0,.54],[cyl(.5,.54,.16,8),c,0,.44],[cyl(.6,.4,.18,8),c,0,.96],
 ...[0,1,2,3].map(i=>{const a=i*TAU/4+.4;return limb('#8b80aa',Math.cos(a)*.48,1.02,Math.sin(a)*.48,Math.cos(a)*.66,1.5,Math.sin(a)*.66,.08,.04,6)}),
 [ball(.36),'#150a30',0,1.72],...noInk([[ball(.27).scale(1,1,.5),'#5a35c0',0,1.72,.24],[ball(.13).scale(1,1,.5),'#8ff5ea',0,1.74,.37]]),
 [new T.TorusGeometry(.58,.05,8,26),'#b48cff',0,1.72,0,1.15,0,.35],[new T.TorusGeometry(.72,.045,8,28),'#5fe8dc',0,1.72,0,1.5,0,-.4],[new T.OctahedronGeometry(.13,0),'#8ff5ea',-.66,2.02,.1],[new T.OctahedronGeometry(.1,0),'#b48cff',.66,1.44,.16]]));
// 빙벽: 촘촘히 솟은 얼음 기둥의 줄. 밑동에 진영 색 띠. 길 너비에 맞춰 옆으로 늘어나므로(faceWall) 기둥은 좁게, 옆으로 기울이지 않고 만듦
const icewallParts=COL.map(c=>sculpt([[box(1.7,.14,.42),'#dff4ff',0,.07],[box(1.56,.1,.5),c,0,.05],
 ...[.8,1.2,.95,1.45,1.1,1.6,1.25,1.5,1,1.35,.9,1.15,.75].map((h,i)=>[cone(.2,h,5).scale(.5,1,1),i%2?'#8fd8f8':'#b9ecff',-.75+i*.125,h/2+.05,i%2?.08:-.07,i%2?-.07:.06]),
 ...noInk([1,3,5,7,9,11].map(i=>[box(.02,.42,.02),'#ffffff',-.75+i*.125,.5,.22,-.16]))]));
// 샐러맨더: 낮게 엎드린 커다란 불도마뱀. 등의 불갈기, 달아오른 배, 불타는 꼬리
unitParts.salam=COL.map(c=>({
 body:sculpt([[ball(.5).scale(1,.72,1.5),'#4a2018',0,.52,-.05],[ball(.42).scale(.95,.5,1.35),'#ff8a2e',0,.36,.02],[cyl(.43,.46,.13,14),c,0,.66,.5,1.25],
  [ball(.36).scale(1.05,.78,1.2),'#5a281c',0,.82,.82],[box(.44,.14,.46),'#4a2018',0,.74,1.14,.08],[box(.36,.08,.4),'#ff8a2e',0,.63,1.1,.16],...both(s=>[...noInk([[ball(.075),'#ffe08a',s*.24,.94,1.02],[ball(.035),'#33140c',s*.26,.94,1.08]]),[cone(.07,.34,6),'#f2c14e',s*.24,1.1,.66,-.9,0,-s*.25]]),
  limb('#4a2018',0,.5,-.7,.18,.42,-1.3,.26,.16,9),limb('#5a281c',.18,.42,-1.3,-.05,.78,-1.78,.16,.07,8),...flame(-.05,.84,-1.8,.9),
  ...[[.42,.95,.62],[.08,1.05,.8],[-.3,1,.7],[-.64,.88,.5]].flatMap(([z,y,h])=>[[cone(.17,h,7),'#ff7a2e',0,y+h*.2,z,-.35],...noInk([[cone(.09,h*.62,6),'#ffd65a',0,y+h*.12,z+.08,-.35]])]),
  ...both(s=>[limb('#5a281c',s*.34,.46,-.5,s*.62,.1,-.62,.15,.11,7),[box(.24,.1,.3),'#33140c',s*.64,.05,-.52]])]),
 leg:sculpt([limb('#5a281c',0,.1,.42,0,-.26,.56,.15,.11,7),[box(.26,.1,.34),'#33140c',0,-.3,.66]]),
 arm:sculpt(noInk([[ball(.04),'#ffd65a',0,0,-.3]]))
}));
// 큰 불의 정령: 작열의 마녀가 남기는 불의 정령보다 크고, 사람의 상반신과 긴 불꽃 팔을 가짐
unitParts.firesprite=COL.map(c=>({
 body:sculpt([[cone(.42,.95,9),'#e2541f',0,.42,0,Math.PI],[ball(.4).scale(1.1,.95,.8),'#ff7a2e',0,1],[cyl(.38,.34,.12,14),c,0,.74],[ball(.31),'#ff9d2e',0,1.5],...[[0,2,-.02,0,.8,.24],[-.24,1.84,0,.5,.52,.16],[.24,1.84,0,-.5,.52,.16]].map(([x,y,z,r,h,w])=>[cone(w,h,8),'#ff7a2e',x,y,z,0,r]),
  ...noInk([[ball(.24).scale(1,1,.5),'#ffd65a',0,1.02,.24],[cone(.1,.45,7),'#ffe9a0',0,1.9,.12]]),...gaze(1.54,.3,'#7a1f12',.26),limb('#ff7a2e',.36,1.1,0,.72,.82,.3,.14,.08,7),...flame(.74,.78,.32,.5)]),
 leg:sculpt([[cone(.12,.4,6),'#ff9d2e',0,-.06,0,Math.PI]]),
 arm:sculpt([limb('#ff7a2e',.1,.3,0,-.16,0,.2,.14,.08,7),...flame(-.18,-.04,.24,.5)])
}));

// ---- 이펙트. 도구는 skillfx.js와 miraclefx.js ----
// 왜곡의 원: 끊어진 두 겹의 고리가 서로 반대로 돌며 r까지 조여듦
const rift=(x,y,r,t,a=1)=>{for(const[m,col,d]of[[1,'#b48cff',1],[.78,'#5fe8dc',-1]])for(let i=0;i<3;i++){const s=t*d+i*TAU/3,pts=[];for(let j=0;j<=8;j++){const q=s+j*.2;pts.push(scr(x+Math.cos(q)*r*m,y+Math.sin(q)*r*m,.1))}
 fade(a);g.strokeStyle=col;g.lineWidth=Math.max(1,2.6*fxPx);g.lineCap='round';g.beginPath();pts.forEach((p,j)=>j?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}};
// 육각 얼음 결정: 가운데 p, 높이 h
function iceShell(x,y,w,h,a){const b=up(x,y,2),s=fxPx,W=w*s,H=h*s,P=[[0,-H],[W,-H*.72],[W,-H*.2],[0,0],[-W,-H*.2],[-W,-H*.72]].map(([dx,dy])=>({x:b.x+dx,y:b.y+dy}));
 fade(a);path(P,'#a8e6ff77','#e8fbff',1.6);path([P[0],P[1],{x:b.x,y:b.y-H*.5},P[5]],'#ffffff66');g.strokeStyle='#ffffffcc';g.lineWidth=Math.max(.8,1.1*s);g.beginPath();g.moveTo(b.x,b.y-H*.5);g.lineTo(P[3].x,P[3].y);g.stroke()}
// 샐러맨더의 전조: 땅의 문양이 밝아지며 불길이 점점 높이 피어오름
const pyreK=z=>clamp01(1-z.t/SPELLS.salamander.omen);
function drawPyreGround(z,now){const k=pyreK(z);setFxPx(z);g.save();fade(1);ring(z.x,z.y,z.r,'#ffb03a','#ff5a1e33');ring(z.x,z.y,z.r*(1-(now*.08%1)),'#ffd65a88');sigil(z.x,z.y,z.r*.82,6,2,now*.1,'#ff9d2e',2.4);ring(z.x,z.y,z.r*.3*k,'#ffe9a0','#ffb03a66');g.restore()}
function drawPyre(z,now){
 const k=pyreK(z),t=flameTime(now),puffs=[];setFxPx(z);g.save();
 for(let i=0;i<26;i++){const a=i*2.4+t*.25,d=z.r*Math.sqrt((i+.5)/26)*.95,tall=(.35+.75*k)*(.7+.5*wob(i,2)+.2*Math.sin(t*8+i*2));for(let j=0;j<4;j++){const p=up(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,3+j*12*tall);puffs.push({x:p.x,y:p.y,r:(17-j*3)*(.6+.4*k)*fxPx,a:.85-j*.13})}}
 for(let j=0;j<7;j++){const p=up(z.x+Math.sin(t*5+j)*5,z.y,j*15*k);puffs.push({x:p.x,y:p.y,r:(20-j*2)*k*fxPx,a:.75*k})} // 가운데 불기둥
 fade(1);flameField(puffs,up(z.x,z.y,0),-Math.PI/2,t,1,{ramp:fireTint(z).ramp,rise:1,cells:11000,grain:1.3});g.restore();
}
// 차원 단층: 땅이 가운데부터 갈라지다가(전조) 어두운 소용돌이 포탈로 열림
const faultK=z=>clamp01(1-(z.t-SPELLS.fault.time)/SPELLS.fault.omen);
const faultLine=(z,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=Math.max(1,w*fxPx);g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach(([a,d],i)=>{const p=scr(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,.1);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.stroke()};
function drawFaultGround(z,now){
 const t=now*.09,open=faultOpen(z),k=faultK(z);setFxPx(z);g.save();
 if(!open){
  fade(.35+.65*k);ring(z.x,z.y,z.r,'#b48cff','#5a35c0'+(k>.66?'66':k>.33?'4d':'33'));
  for(let i=0;i<9;i++){const a0=i*TAU/9+.3,pts=[[a0,0]];for(let j=1;j<=6;j++)pts.push([a0+(wob(i*7+j,1)-.5)*.5,z.r*(.25+.75*k)*j/6]);faultLine(z,pts,'#1b1038',(3+7*k)*(i%2?.7:1));faultLine(z,pts,i%2?'#5fe8dc':'#c9a6ff',(1+2.2*k)*(i%2?.7:1))} // 점점 길고 넓게 벌어지는 금
  fade(.55+.45*k);rift(z.x,z.y,z.r*.98,t*.7,.4+.6*k);
  fade(1);ring(z.x,z.y,Math.max(4,z.r*(1-k)),'#8ff5ea'); // 남은 시간: 가운데까지 조여드는 고리
 }else{
  const o=easeOut(clamp01((SPELLS.fault.time-z.t)*5))*clamp01(z.t*5),R=z.r*o;if(R>1){
   fade(1);ring(z.x,z.y,R,'#5fe8dc','#5a35c0cc');ring(z.x,z.y,R*.82,'#b48cff','#32187acc');ring(z.x,z.y,R*.58,'#5a35c0','#170a35dd');ring(z.x,z.y,R*.3,'#8ff5ea','#05020fee');
   for(let i=0;i<6;i++){const pts=[];for(let j=0;j<=14;j++)pts.push([i*TAU/6-t*2.4+j*.17,R*(.14+.84*j/14)]);fade(.85);faultLine(z,pts,i%2?'#5fe8dc':'#c9a6ff',i%2?2:3.4)}
   fade(.5);ring(z.x,z.y,R*(1-(t*.9)%1),'#ffffff')}
 }
 g.restore();
}
function drawFault(z,now){
 const t=now*.09,open=faultOpen(z),k=open?1:faultK(z);setFxPx(z);g.save();
 if(open){fade(1);glow(up(z.x,z.y,12),z.r*.75,'120,90,255',.4);for(let i=0;i<12;i++){const a=i*TAU/12+t*.5;pillar(z.x+Math.cos(a)*z.r*.96,z.y+Math.sin(a)*z.r*.96,5,46+16*Math.sin(t*5+i*2),i%2?'95,232,220':'180,140,255',.6)}}
 for(let i=0;i<Math.round(6+16*k);i++){const v=(t*(open?.9:.45)+i*.381)%1,a=i*2.4+(open?-v*2.5:0),d=z.r*(open?1-v:.25+.7*wob(i,3));fade(Math.sin(v*Math.PI)*(.4+.6*k));chip(up(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,open?26*(1-v):6+v*46),3.6+i%3,a+t*3,i%2?'#8ff5ea':'#c9a6ff')} // 떠오르다가, 열리면 빨려 드는 조각
 g.restore();
}
// 매 순간 보이는 것: 겨눠진 적과 시전 중인 왜곡기, 격리된 것, 결정, 빙벽의 냉기, 샐러맨더의 오라, 분석이 끝난 적의 돋보기
function drawAcademy(now,vis){
 const seen=o=>!o.side||vis(o),t=now*.09;g.save();
 for(const u of S.units){if(u.hp<=0||!seen(u))continue;setFxPx(u);
  if(u.aimed){const k=(t*1.1)%1;rift(u.x,u.y,(u.r+30)*(1-k*.55),t*1.6,.95);fade(.9);ring(u.x,u.y,u.r+8,'#5fe8dc','#5a35c055')}
  if(u.dizzy>0)for(let i=0;i<3;i++){const a=t*2+i*TAU/3;fade(.75);dot(up(u.x+Math.cos(a)*11,u.y+Math.sin(a)*6,44),1.9,i%2?'#b48cff':'#5fe8dc')}
  if(u.kind=='salam'&&!u.phantom){const r=UNITS.salam.basks.r;fade(.8);ring(u.x,u.y,r,'#ff9d2e99','#ff5a1e22');for(let i=0;i<9;i++){const a=i*TAU/9+t*.8,v=(t*.7+i*.37)%1;fade((1-v)*.9);glow(up(u.x+Math.cos(a)*r*.9,u.y+Math.sin(a)*r*.9,v*26),8*(1-v*.5),'255,140,50',.85)}}
  if(u.encase>0)iceShell(u.x,u.y,17,46,.95);
 }
 for(const P of S.p)for(const o of P.towers){if(o.lane===null||o.hp<=0||!seen(o))continue;setFxPx(o);
  if(o.cast>0&&BUILDINGS[o.kind].warp){const k=1-o.cast/BUILDINGS[o.kind].warp.cast;rift(o.x,o.y,o.r+34-22*k,t*(1+k*2),.95);fade(.95);glow(up(o.x,o.y,44),16+26*k,'120,240,225',.7);glow(up(o.x,o.y,44),30+14*k,'150,90,255',.45)}
  if(o.kind=='icewall'){const r=SPELLS.iceform.r;fade(.7);ring(o.x,o.y,r,'#bfeaff88','#8fe3ff1c');for(let i=0;i<8;i++){const a=i*2.4,v=(t*.35+i*.29)%1;fade(Math.sin(v*Math.PI)*.8);dot(up(o.x+Math.cos(a+v)*r*(.3+.6*wob(i,1)),o.y+Math.sin(a+v)*r*(.3+.6*wob(i,2)),8+v*20),1.7,'#ffffff')}}
  if(o.numb>0){fade(.6);glow(up(o.x,o.y,20),30,'150,220,255',.5)}}
 for(const o of[...S.units,...S.p.flatMap(P=>P.towers)])if(o.iso>0&&!(o.booked>0)&&o.lane!==null&&seen(o)){ // 시간이 멈춘 막
  setFxPx(o);const unit=!!UNITS[o.kind],c=up(o.x,o.y,unit?18:26),r=(unit?24:46)*fxPx;fade(.9);g.fillStyle='#8f74e033';g.strokeStyle='#e4d8ff';g.lineWidth=Math.max(1,1.5*fxPx);g.beginPath();g.arc(c.x,c.y,r,0,7);g.fill();g.stroke();
  g.beginPath();g.moveTo(c.x,c.y);g.lineTo(c.x,c.y-r*.62);g.moveTo(c.x,c.y);g.lineTo(c.x+r*.42,c.y);g.stroke()} // 멈춘 시계바늘
 for(const u of S.units)if(u.hp>0&&seen(u)){const o=studyOf(u);if(!o||o.side&&!vis(o))continue; // 약점이 분석된 적: 작은 돋보기
  setFxPx(u);const p=scr(u.x,u.y,headOf(u)),s=(WIDE?6.5:4.5),x=p.x+(WIDE?25:16),y=p.y-1;fade(1);for(const[w,col]of[[4,'#10151dcc'],[2,'#9fe8d8']]){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,s*.62,0,7);g.moveTo(x+s*.45,y+s*.45);g.lineTo(x+s*1.1,y+s*1.1);g.stroke()}}
 g.restore();g.globalAlpha=1;
}
// 건물과 차원 단층 위의 글자: 연구실의 진행, 왜곡기의 시전, 빙벽과 시간 격리의 남은 시간
function labelAcademy(label,vis){
 for(const P of S.p)for(const t of P.towers){if(t.lane===null||t.build||t.side&&!vis(t))continue;const h=2.3*buildingSize(t.kind);
  if(t.booked>0&&t.iso>0)continue; // 봉인의 책갈피 (walkobsfx.js)
  if(t.iso>0)label(t,h,'시간 격리'+(isGuest()?'':' '+secsLeft(t.iso)));
  else if(BUILDINGS[t.kind].study)label(t,h,studyText(t));
  else if(t.cast>0&&BUILDINGS[t.kind].warp)label(t,h,'왜곡 '+secsTenth(t.cast));
  else if(t.kind=='icewall')label(t,2.2,'빙벽 '+secsLeft(t.melt||0))}
 for(const z of S.hells)if(z.fault&&(!z.side||vis(z)))label(z,1.6,(z.to<0?'다른 길':NAMES[z.to])+(faultOpen(z)?'로 이동':'로 · '+secsLeft(z.t-SPELLS.fault.time-1e-6)))
}
Object.assign(RITE_FX,{
 // 절대영도: 서릿발이 한순간에 번지고, 둘레를 따라 얼음 기둥이 솟음
 abszero(f,k){const o=easeOut(k*4);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ffffff','#bfeaff66');sigil(f.x,f.y,f.r*.92*o,6,1,0,'#ffffff',3);sigil(f.x,f.y,f.r*.6*o,12,5,.26,'#8fe3ff',2);skyBeam(f.x,f.y,f.r*.5*(1-k),'200,240,255',.5);
  for(let i=0;i<22;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/22),h=(26+i%4*13)*easeOut(k*5-d/f.r)*(1-k*.25);if(h<=0)continue;const p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,0),w=5*fxPx,q=h*fxPx;path([{x:p.x-w,y:p.y},{x:p.x+(i%3-1)*3*fxPx,y:p.y-q},{x:p.x+w,y:p.y}],i%2?'#a8e6ffdd':'#e8fbffdd','#ffffff',1)}
  for(let i=0;i<3;i++){const t=clamp01(k*2.2-i*.2);if(t>0&&t<1){fade((1-t)*1.5);ring(f.x,f.y,f.r*1.15*easeOut(t),'#ffffff')}}},
 // 시간 격리: 시계 문양이 나타나 돌다가 딱 멈추고, 막이 내려앉음
 isolate(f,k){const o=easeOut(k*3),turn=6*easeOut(Math.min(1,k*2));fade((1-k)*2);ring(f.x,f.y,f.r*o,'#e4d8ff','#7a5fd044');ring(f.x,f.y,f.r*.86*o,'#b48cff');for(let i=0;i<12;i++){const a=i*TAU/12,p=scr(f.x+Math.cos(a)*f.r*.86*o,f.y+Math.sin(a)*f.r*.86*o,.1),q=scr(f.x+Math.cos(a)*f.r*.72*o,f.y+Math.sin(a)*f.r*.72*o,.1);g.strokeStyle='#ffffff';g.lineWidth=(i%3?1.5:3)*fxPx;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
  for(const[a,l,w]of[[turn,.62,3.4],[turn/6-1.2,.4,4.6]]){const p=scr(f.x,f.y,.12),q=scr(f.x+Math.cos(a)*f.r*l*o,f.y+Math.sin(a)*f.r*l*o,.12);g.strokeStyle='#ffe9a0';g.lineWidth=w*fxPx;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
  if(k>.5){const t=(k-.5)*2;fade((1-t)*1.4);ring(f.x,f.y,f.r*(1+.12*t),'#ffffff')}},
 salamander(f,k){const o=easeOut(k*3);fade((1-k)*1.9);ring(f.x,f.y,f.r*(1.4-.4*o),'#ffd65a','#ff5a1e33');sigil(f.x,f.y,f.r*o,6,2,-k*2,'#ffb03a',3);glow(up(f.x,f.y,10),f.r*.6*(1-k),'255,160,60',.9)},
 // 샐러맨더가 나타남: 불기둥이 터지며 불씨가 쏟아짐
 salamanderUp(f,k){const o=easeOut(k*2.6);fade((1-k)*2);skyBeam(f.x,f.y,f.r*.45*(1-k),'255,140,50',.75);skyBeam(f.x,f.y,f.r*.15*(1-k),'255,245,190',.95);ring(f.x,f.y,f.r*1.5*o,'#ffd65a','#ff7a2e44');for(let i=0;i<20;i++){const a=i*2.4,d=f.r*(.5+i%4*.3)*o;glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.2)*Math.PI)*(40+i%5*12)),8*(1-k*.6),i%3?'255,120,40':'255,220,120',1)}},
 fault(f,k){const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*(1.35-.35*o),'#8ff5ea','#5a35c033');sigil(f.x,f.y,f.r*o,7,3,k*3,'#b48cff',2.6);skyBeam(f.x,f.y,10*(1-k),'150,110,255',.8)},
 // 포탈이 열리는 순간: 금이 터지며 빛의 고리가 퍼짐
 faultUp(f,k){const o=easeOut(k*2.4);fade((1-k)*2);ring(f.x,f.y,f.r*(.3+1.1*o),'#ffffff','#8ff5ea22');ring(f.x,f.y,f.r*(.2+.9*o),'#b48cff');glow(up(f.x,f.y,14),f.r*1.1*(1-k),'190,160,255',.9);for(let i=0;i<18;i++){const a=i*2.4,d=f.r*(.3+i%4*.28)*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.2)*Math.PI)*(36+i%5*11)),6,a+k*8,i%2?'#8ff5ea':'#c9a6ff')}},
 // 도착한 자리: 작은 포탈이 열렸다 닫힘
 faultOut(f,k){const o=easeOut(k*5)*clamp01((1-k)*3),r=(f.r+12)*o;if(r<1)return;fade(1);ring(f.x,f.y,r,'#8ff5ea','#32187acc');ring(f.x,f.y,r*.55,'#b48cff','#0b041fdd');rift(f.x,f.y,r*1.2,-k*9,.9);fade((1-k)*1.6);skyBeam(f.x,f.y,8*(1-k),'150,110,255',.75);skyBeam(f.x,f.y,3*(1-k),'200,255,246',1)},
 iceform(f,k){const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ffffff','#bfeaff44');sigil(f.x,f.y,f.r*.6*o,6,1,0,'#e8fbff',2.4);for(let i=0;i<14;i++){const a=i*2.4,d=f.r*.7*o*(.4+i%3*.3);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.4)*Math.PI)*30),5,a+k*6,i%2?'#ffffff':'#8fe3ff')}},
 icewallEnd(f,k){const o=easeOut(k*2);fade((1-k)*1.6);ring(f.x,f.y,f.r*(.6+.5*o),'#bfeaff','#8fc8ff33');for(let i=0;i<12;i++){const a=i*2.4,d=f.r*(.3+i%4*.2);dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,30*(1-k)),2.6*(1-k*.5),i%2?'#dff4ff':'#8fc8ff')}},
 encase(f,k){const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,40*(1.5-o*.9),'#e8fbff','#8fe3ff44');skyBeam(f.x,f.y,13*(1-k),'200,240,255',.8);for(let i=0;i<10;i++){const a=i*TAU/10+k*2,d=52*(1-o)+14;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,14+i%3*12),6,a,i%2?'#ffffff':'#8fe3ff')}},
 encaseEnd(f,k){const o=easeOut(k*2);fade((1-k)*2);ring(f.x,f.y,38*o,'#ffffff','#8fe3ff44');for(let i=0;i<14;i++){const a=i*2.4,d=(10+i%4*11)*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,18+Math.sin(k*Math.PI)*24-k*22),6*(1-k*.4),a+k*9,i%2?'#ffffff':'#a8e6ff')}},
 distort(f,k){const o=easeOut(k*2);fade((1-k)*1.8);ring(f.x,f.y,f.r*(1.5-.8*o),'#b48cff','#1b103855');sigil(f.x,f.y,f.r*1.3*o,7,3,k*4,'#5fe8dc',2.4)},
 // 순간이동의 두 끝: 공간이 접혔다 펴지며 빛의 선이 솟음
 distorted(f,k){const o=easeOut(k*2.2);fade((1-k)*2);rift(f.x,f.y,f.r+34*o,k*7,(1-k)*1.6);skyBeam(f.x,f.y,15*(1-k),'150,90,255',.75);skyBeam(f.x,f.y,5*(1-k),'190,255,245',1);ring(f.x,f.y,(f.r+22)*(1-o*.7),'#5fe8dc','#5a35c066')},
 studied(f,k){const o=easeOut(k*2.5),p=up(f.x,f.y,92+10*o),s=20*easeOut(k*5)*fxPx;fade((1-k)*2);ring(f.x,f.y,f.r*1.3*o,'#9fe8d8','#9fe8d833');glow(p,34,'159,232,216',.7);for(const[w,col]of[[7,'#33264f'],[3.5,'#c9fff2']]){g.strokeStyle=col;g.lineWidth=w*fxPx;g.lineCap='round';g.beginPath();g.arc(p.x,p.y,s*.6,0,7);g.moveTo(p.x+s*.45,p.y+s*.45);g.lineTo(p.x+s*1.05,p.y+s*1.05);g.stroke()}}
});
Object.assign(RITE_SOUNDS,{
 abszero:({tone,noise})=>{noise({f:6000,to:1400,pass:'highpass',dur:.5,vol:.28});tone({f:1760,to:880,dur:.5,vol:.2});tone({f:110,to:55,dur:.7,vol:.35});for(let i=0;i<5;i++)tone({f:1400+i*260,at:.08+i*.05,dur:.18,vol:.1})},
 isolate:({tone})=>{for(let i=0;i<4;i++)tone({f:1100,at:i*.1,dur:.04,vol:.2});tone({f:520,to:130,at:.42,dur:.7,vol:.28});tone({f:780,to:195,at:.42,dur:.6,vol:.14})},
 salamander:({tone,noise})=>{noise({f:300,to:1400,pass:'bandpass',q:1.2,dur:.8,vol:.28});tone({f:90,to:140,dur:.7,vol:.28})},
 salamanderUp:({tone,noise})=>{noise({f:1800,to:200,pass:'lowpass',dur:.7,vol:.4});tone({f:150,to:60,dur:.6,vol:.4});tone({f:320,to:180,at:.1,dur:.4,vol:.18})},
 fault:({tone,noise})=>{tone({f:70,to:130,dur:1.1,vol:.32});tone({f:410,to:220,dur:.9,vol:.14});noise({f:700,to:240,pass:'bandpass',q:3,dur:.8,vol:.18})},
 faultUp:({tone,noise})=>{tone({f:60,to:38,dur:.9,vol:.42});tone({f:260,to:1040,dur:.45,vol:.2});noise({f:400,to:3600,pass:'bandpass',q:1.5,dur:.6,vol:.3})},
 faultOut:({tone})=>{tone({f:220,to:880,dur:.3,vol:.16});tone({f:1320,at:.14,dur:.25,vol:.09})},
 iceform:({tone,noise})=>{noise({f:3200,to:900,pass:'bandpass',q:2,dur:.35,vol:.3});tone({f:980,to:1480,dur:.25,vol:.16});tone({f:140,to:80,dur:.35,vol:.26})},
 icewallEnd:({tone,noise})=>{noise({f:1400,to:500,pass:'bandpass',q:2,dur:.4,vol:.16});tone({f:900,to:400,dur:.35,vol:.1})},
 encase:({tone,noise})=>{noise({f:4200,pass:'highpass',dur:.16,vol:.18});tone({f:1180,dur:.3,vol:.16});tone({f:1570,at:.07,dur:.4,vol:.14})},
 encaseEnd:({tone,noise})=>{noise({f:5200,to:2200,pass:'highpass',dur:.25,vol:.24});for(let i=0;i<4;i++)tone({f:2200-i*300,at:i*.04,dur:.12,vol:.1})},
 distort:({tone})=>{tone({f:120,to:420,dur:.9,vol:.24});tone({f:123,to:440,dur:.9,vol:.18})},
 distorted:({tone,noise})=>{tone({f:900,to:90,dur:.35,vol:.28});noise({f:500,to:3000,pass:'bandpass',q:3,dur:.25,vol:.2})},
 studied:({tone})=>{tone({f:659,dur:.16,vol:.2});tone({f:880,at:.1,dur:.18,vol:.2});tone({f:1319,at:.2,dur:.4,vol:.2})}
});
