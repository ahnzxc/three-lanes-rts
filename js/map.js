if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 게임 좌표(0~MAP) <-> 3D
const W=(x,y,h=0)=>new T.Vector3((x-HALF)/50,h,(y-HALF)/50);
function add(o,x,y,z){o.position.set(x,y,z);scene.add(o);return o}
add(build([[box(MAP/50+.6,1.2,MAP/50+.6),'#4f8a52']]),0,-.6,0);
const road=new T.MeshToonMaterial({color:0xcdae78,gradientMap:grad});
LANES.forEach((l,k)=>{const p=l.map(q=>W(...q));for(let i=1;i<p.length;i++){const a=p[i-1],d=p[i].clone().sub(a);
 add(new T.Mesh(box(1.5,.1,d.length()),road),a.x+d.x/2,.04+k*.003,a.z+d.z/2).rotation.y=Math.atan2(d.x,d.z)}
 p.forEach(q=>add(new T.Mesh(cyl(.75,.75,.1,24),road),q.x,.045+k*.003,q.z))});
for(const[x,y]of[[528,528],[416,688],[672,400],[1072,1072],[1200,928],[944,1200],[528,848],[1056,736],[360,480],[420,960],[620,680],[800,340],[960,460],[330,860],[1240,1120],[1180,640],[980,980],[800,1260],[640,1140],[1270,740]]){const p=W(x*MAP/1600,y*MAP/1600);
 add(build([[cyl(.15,.2,.6,8),'#7a5232',0,.3],[cone(.75,1.3,8),'#2f6b3c',0,1.1],[cone(.55,1,8),'#3c8049',0,1.8]]),p.x,0,p.z)}
// 본부. 왕국은 성, 성국은 성당, 자유 도시 연합은 시청, 학회는 별탑, 유랑 부족은 대천막. 진영마다 모두 만들어 두고 draw.js가 고른 세력의 것만 보이게 함
// 성: 네 귀퉁이에 둥근 탑이 있는 성벽, 앞쪽 성문, 가운데 높은 본성과 깃발
const castle=c=>{const LIGHT='#e3e7ed',WALL='#cfd5de',DARK='#9aa3b1',parts=[
  [box(2.3,.2,2.2),'#a8987a',0,.1], // 안뜰
  [box(2.1,.85,.26),WALL,0,.48,.95],[box(2.1,.85,.26),WALL,0,.48,-.95],[box(.26,.85,1.9),WALL,-1.02,.48],[box(.26,.85,1.9),WALL,1.02,.48],
  [box(.95,1.9,.9),LIGHT,0,1,-.25],[box(1.15,.16,1.1),DARK,0,2,-.25], // 본성
  [box(.14,.34,.06),'#1d2433',-.24,1.5,.21],[box(.14,.34,.06),'#1d2433',.24,1.5,.21],
  [cyl(.27,.27,.6),LIGHT,0,2.35,-.25],[cone(.42,.7),c,0,2.98,-.25],[cyl(.04,.04,.9,6),'#1d2433',0,3.65,-.25],[box(.62,.36,.05),c,.33,3.9,-.25],
  [box(.86,1.15,.42),LIGHT,0,.6,1.08],[box(.46,.5,.08),'#5a3d2b',0,.32,1.29],[cyl(.23,.23,.08,16),'#5a3d2b',0,.57,1.29,Math.PI/2],[box(.05,.7,.1),DARK,0,.42,1.31],[box(.5,.06,.1),DARK,0,.45,1.31]]; // 성문
 const tooth=(x,y,z,s=.19)=>parts.push([box(s,.2,s),LIGHT,x,y,z]); // 톱니 모양 흉벽
 for(const a of[-.47,0,.47])for(const b of[-.45,0,.45])if(a||b)tooth(a,2.18,b-.25);
 for(const x of[-.33,0,.33])tooth(x,1.27,1.19);
 for(const s of[-1,1]){for(const z of[-.45,0,.45])tooth(s*1.02,1,z);tooth(s*.6,1,.95);tooth(s*.35,1,-.95);
  parts.push([box(.2,.55,.05),c,s*.62,.52,1.1]); // 성벽에 건 깃발
  for(const[z,h]of[[-.95,1.75],[.95,1.4]])parts.push([cyl(.33,.38,h),LIGHT,s*1.05,h/2,z],[cyl(.41,.36,.16),DARK,s*1.05,h,z],[cone(.47,.8),c,s*1.05,h+.48,z],[box(.1,.3,.06),'#1d2433',s*1.05,h*.62,z+.35])}
 return build(parts)};
// 맞배지붕(세모 기둥): 너비 w, 높이 h, 앞뒤 길이 d. 가운데가 원점
const gable=(w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).center()};
const spire=(r,h)=>cone(r,h,4).rotateY(Math.PI/4);
// 십자가: y는 맨 아래, h는 높이. 위에서 내려다봐도 모양이 보이도록 뒤로 눕힘
const LEAN=.6,cross=(x,y,z,h)=>[[box(h*.15,h,h*.12),.5],[box(h*.68,h*.15,h*.12),.66]].map(([geo,k])=>[geo,GOLD_C,x,y+h*k*Math.cos(LEAN),z-h*k*Math.sin(LEAN),-LEAN]);
const cathedral=c=>{const GLASS='#5f8fd8',SLATE='#66708a',parts=[
  [box(2.7,.14,2.6),'#c9c2ae',0,.07],[box(.9,.1,.3),'#ddd6c2',0,.05,1.4], // 받침과 계단
  [box(1.15,1.2,2.2),HOLY_W,0,.74],[gable(1.4,.8,2.3),SLATE,0,1.72], // 앞뒤로 긴 본당
  [box(2.4,1.1,.75),HOLY_W,0,.69,-.4],[gable(.95,.6,2.5).rotateY(Math.PI/2),SLATE,0,1.52,-.4], // 좌우로 뻗은 날개. 위에서 보면 지붕도 십자 모양
  [box(.62,1.1,.62),HOLY_W,0,2.1,-.4],[box(.74,.1,.74),GOLD_C,0,2.65,-.4],[spire(.42,1),c,0,3.2,-.4],...cross(0,3.55,-.4,1), // 가운데 첨탑
  [gable(1.15,.66,.08),HOLY_W,0,1.68,1.17],[cyl(.21,.21,.08,16),GOLD_C,0,1.6,1.2,Math.PI/2],[cyl(.14,.14,.1,16),GLASS,0,1.6,1.22,Math.PI/2], // 앞 벽과 둥근 창
  [box(.5,.62,.08),'#8a5a33',0,.45,1.13],[cyl(.25,.25,.08,16),'#8a5a33',0,.76,1.13,Math.PI/2],[box(.05,.8,.1),GOLD_C,0,.56,1.14]];
 for(const dx of[-.88,.88])parts.push([box(.56,1.75,.56),HOLY_W,dx,1.01,.9],[box(.66,.1,.66),GOLD_C,dx,1.9,.9],[spire(.38,.9),c,dx,2.4,.9],...cross(dx,2.75,.9,.6),
  [box(.18,.5,.06),GLASS,dx,1.35,1.19],[box(.2,.5,.06),GLASS,dx,.7,-.01]);
 return build(parts)};
// 시청: 가운데 시계탑, 아치가 늘어선 회관, 양옆의 상인 집과 부두 짐
const cityhall=c=>{const parts=[
  [box(2.7,.14,2.6),'#cbbfa8',0,.07],[box(1.7,1.05,1.2),CREAM,0,.66,-.15],[gable(1.35,.6,1.8).rotateY(Math.PI/2),c,0,1.48,-.15], // 회관
  [box(.6,2.5,.6),'#f0dfbf',0,1.35,.35],[box(.74,.12,.74),GOLD_C,0,2.6,.35],[spire(.52,.95),c,0,3.13,.35],[cyl(.035,.035,.6,6),'#1d2433',0,3.8,.35],[box(.5,.28,.05),c,.27,3.95,.35], // 시계탑과 깃발
  [cyl(.24,.24,.06,18),GOLD_C,0,2.15,.66,Math.PI/2],[cyl(.19,.19,.08,18),'#ffffff',0,2.15,.67,Math.PI/2],[box(.04,.16,.1),'#1d2433',0,2.21,.68],[box(.12,.04,.1),'#1d2433',.05,2.15,.68],
  [box(.3,.5,.08),'#8a5a33',0,.4,.66],[cyl(.15,.15,.08,14),'#8a5a33',0,.65,.66,Math.PI/2]];
 for(const s of[-1,1]){
  for(const x of[.42,.68])parts.push([box(.17,.42,.06),'#6d5a48',s*x,.4,.47],[box(.17,.24,.06),'#7cc4f0',s*x,.92,.47]);
  parts.push([box(.7,.85,.7),s<0?'#e8c9a0':'#f3d9b8',s*.92,.56,.72],[gable(.85,.5,.8),c,s*.92,1.23,.72],[box(.2,.34,.06),'#8a5a33',s*.92,.34,1.09],[box(.16,.18,.06),'#ffe08a',s*.92,.75,1.09])}
 parts.push([box(.3,.3,.3),'#c79a62',-.32,.29,1.1],[box(.24,.24,.24),WOOD,-.28,.55,1.08],[cyl(.15,.15,.34,10),WOOD,.34,.3,1.1]);
 return build(parts)};
// 별탑: 가운데 높은 마탑과 금빛 고리, 양옆의 작은 탑과 수정, 뒤쪽의 둥근 천문대
const magetower=c=>{const STONE_W='#f4effc',parts=[
  [cyl(1.35,1.42,.14,16),'#a99fc4',0,.07],[cyl(1.15,1.2,.12,16),'#d9d0ec',0,.18],
  [cyl(.52,.68,2,12),STONE_W,0,1.2,-.1],[cyl(.64,.66,.16,12),c,0,.75,-.1],[cyl(.72,.56,.2,12),GOLD_C,0,2.25,-.1],[cyl(.5,.5,.35,12),'#ffe9a0',0,2.5,-.1],[cone(.8,1.3,12),c,0,3.3,-.1],[ball(.14),'#ffe08a',0,4,-.1],
  [new T.TorusGeometry(1.02,.05,8,32).rotateX(Math.PI/2),GOLD_C,0,2.95,-.1,.18,.14],[ball(.15),ICE,-1,2.8,.05],[ball(.15),'#ff9d2e',.95,3.12,.1],
  [box(.44,.62,.1),'#5b4a8a',0,.5,.58],[cyl(.22,.22,.1,16),'#5b4a8a',0,.82,.57,Math.PI/2],[box(.2,.34,.08),'#ffe9a0',0,1.6,.47],[box(.8,.1,.4),'#d9d0ec',0,.2,.95],
  [cyl(.42,.42,.6,14),STONE_W,-.62,.5,-.85],[new T.SphereGeometry(.44,14,8,0,7,0,1.57),c,-.62,.8,-.85],[cyl(.08,.1,.55,8),GOLD_C,-.62,1.25,-.68,.7]];
 for(const s of[-1,1])parts.push([cyl(.3,.36,1.15,10),STONE_W,s*.98,.7,.35],[cyl(.38,.32,.12,10),GOLD_C,s*.98,1.3,.35],[cone(.46,.85,10),c,s*.98,1.78,.35],[box(.14,.26,.08),'#ffe9a0',s*.98,.85,.68],
  [cone(.13,.5,6),'#b48cff',s*.55,.48,1],[cone(.09,.32,6),ICE,s*.72,.4,1.05]);
 return build(parts)};
// 대천막: 큰 원형 천막과 작은 천막 둘, 말뚝 울타리, 모닥불과 말총 깃대
const warcamp=c=>{const yurt=(x,z,r,h)=>[[cyl(r,r*1.04,h,18),FELT,x,h/2+.1,z],[cyl(r*1.05,r*1.05,h*.16,18),c,x,h*.92+.1,z],[cyl(r*1.06,r*1.06,h*.1,18),HIDE,x,h*.25+.1,z],[cyl(r*.24,r*1.12,r*.62,18),c,x,h+.1+r*.31,z],[cyl(r*.26,r*.26,r*.1,14),GOLD_C,x,h+.1+r*.66,z]],parts=[
  [cyl(1.42,1.48,.12,18),'#b39a6d',0,.06],...yurt(0,-.2,.88,.85),[box(.5,.66,.1),'#8e3b2f',0,.42,.7],[box(.06,.66,.13),GOLD_C,0,.42,.7],[box(.62,.1,.14),GOLD_C,0,.78,.7],
  ...yurt(-.95,.62,.36,.42),...yurt(.95,.62,.36,.42),[box(.2,.34,.06),'#8e3b2f',-.95,.28,.99],[box(.2,.34,.06),'#8e3b2f',.95,.28,.99],
  [cyl(.05,.05,1.3,6),WOOD,0,2.1,-.2],[box(.75,.42,.05),c,.4,2.5,-.2],[ball(.09),GOLD_C,0,2.78,-.2], // 꼭대기의 깃발
  [cyl(.24,.28,.1,10),'#6d6a70',0,.16,1.15],[cone(.17,.42,8),'#ff7a2e',0,.4,1.15],[cone(.09,.26,8),'#ffd65a',0,.36,1.22]]; // 모닥불
 for(const s of[-1,1])parts.push([cyl(.04,.05,1.9,6),WOOD,s*.62,1,.95],[cyl(.17,.17,.06,12),GOLD_C,s*.62,1.86,.95],[cone(.17,.5,8),'#c2413c',s*.62,1.58,.95],[cone(.07,.3,4),'#dfe6ee',s*.62,2.05,.95]); // 말총 깃대
 for(let i=0;i<13;i++){const a=Math.PI*(1.02+i*.08),x=Math.cos(a)*1.32,z=Math.sin(a)*1.32;parts.push([cyl(.08,.09,.6,6),'#8a5a33',x,.36,z],[cone(.08,.2,6),'#d8b07a',x,.76,z])} // 뒤쪽 말뚝 울타리
 return build(parts)};
const HQ=[[LO,HI,0],[HI,LO,1]].map(([x,y,s])=>{const p=W(x,y),o={};for(const[n,f]of Object.entries({kingdom:castle,holy:cathedral,league:cityhall,academy:magetower,nomad:warcamp})){const m=o[n]=add(f(COL[s]),p.x,0,p.z);m.scale.setScalar(.82);m.visible=n=='kingdom'}return o});
// 길목 거점의 깃발: 유닛을 가리지 않게 길 옆(위쪽)에 세움. 주인 없음, 내 진영, 상대 진영 순서로 만들어 두고 draw.js가 하나만 보이게 함
const postFlags=POSTS.map(q=>{const p=W(q.x-44,q.y-44);return['#c9ced8',...COL].map(c=>{const m=add(build([
  [cyl(.62,.7,.2,8),'#8b919c',0,.1],[cyl(.42,.5,.22,8),'#b9bfca',0,.3],[cyl(.07,.08,2.9,8),'#7a5232',0,1.8],[ball(.15),'#f2c14e',0,3.3],[box(1.25,.8,.07),c,.68,2.75],[box(1.25,.14,.09),'#f7f3e6',.68,2.42]]),p.x,0,p.z);m.visible=false;return m})});
// 지도 바깥 숲: 넓은 화면에서만 보임 (camera.js의 resize)
const outside=new T.Group();scene.add(outside);
{const m=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({color:0x2c4a35}));m.rotation.x=-Math.PI/2;m.position.y=-.1;outside.add(m);
 const parts=[];for(let i=0;i<240;i++){const a=i*2.4,r=MAP/125+1.6+(i*7%23)*.5,x=Math.cos(a)*r*1.25,z=Math.sin(a)*r*1.25;if(Math.max(Math.abs(x),Math.abs(z))<MAP/100+1.8)continue;
  parts.push([cone(.95,1.7,7),i%2?'#234f2f':'#2a5a36',x,1.1,z],[cone(.65,1.2,7),'#2f6b3c',x,2,z])}
 outside.add(build(parts))}
// 배치 범위 표시
const zoneMat=COL.map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.3,depthWrite:false}));
const lowZones=[]; // 아랫길 범위는 1라운드에 숨김
for(let side=0;side<2;side++)for(let l=0;l<3;l++){
 const a=toSide(side,point(sideLane(side,l),UNIT_S[0])),b=toSide(side,point(sideLane(side,l),UNIT_S[1])),A=W(a.x,a.y),d=W(b.x,b.y).sub(A);
 const m=add(new T.Mesh(box(UNIT_W*2/50,.02,d.length()),zoneMat[side]),A.x+d.x/2,.12+l*.002,A.z+d.z/2);m.rotation.y=Math.atan2(d.x,d.z);if(l==2)lowZones.push(m)}
const cellMat=new T.MeshBasicMaterial({color:0x9fe0ff,transparent:true,opacity:.4,depthWrite:false});
const wallZones=[0,1,2].map(l=>{const zone=new T.Group();scene.add(zone);
 // 옆길은 꺾이는 곳에서 둘로 나눔. 앞 조각을 길 너비의 절반만큼 늘려 모서리를 채움
 for(const[s0,s1,more]of l===1?[[...WALL_S,0]]:[[WALL_S[0],BEND,WALL_W],[BEND+WALL_W,endOf(WALL_S,l),0]]){
  const a=point(l,s0),b=point(l,s1),A=W(a.x,a.y),d=W(b.x,b.y).sub(A);d.setLength(d.length()+more/50);
  const m=new T.Mesh(box(WALL_W*2/50,.02,d.length()),cellMat);m.position.set(A.x+d.x/2,.15+l*.002,A.z+d.z/2);m.rotation.y=Math.atan2(d.x,d.z);zone.add(m)}
 return zone});
const cells=[0,1,2].map(l=>{const cellPos=[];for(const c of TOWER_CELLS){if(c.l!==l)continue;const x=(c.x-HALF)/50,z=(c.y-HALF)/50,h=.095;cellPos.push(x-h,.08,z-h,x-h,.08,z+h,x+h,.08,z+h,x-h,.08,z-h,x+h,.08,z+h,x+h,.08,z-h)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(cellPos,3));
 const m=new T.Mesh(geo,cellMat);scene.add(m);return m});
