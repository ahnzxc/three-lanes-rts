if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 게임 좌표(0~MAP) <-> 3D
const W=(x,y,h=0)=>new T.Vector3((x-HALF)/50,h,(y-HALF)/50);
function add(o,x,y,z){o.position.set(x,y,z);scene.add(o);return o}
add(build([[box(MAP/50+.6,1.2,MAP/50+.6),'#4f8a52']]),0,-.6,0);
const road=new T.MeshToonMaterial({color:0xcdae78,gradientMap:grad});
LANES.forEach((l,k)=>{const p=l.map(q=>W(...q));for(let i=1;i<p.length;i++){const a=p[i-1],d=p[i].clone().sub(a);
 add(new T.Mesh(box(ROAD_W*laneK(k)/25,.1,d.length()),road),a.x+d.x/2,.04+k*.003,a.z+d.z/2).rotation.y=Math.atan2(d.x,d.z)}
 p.forEach(q=>add(new T.Mesh(cyl(ROAD_W*laneK(k)/50,ROAD_W*laneK(k)/50,.1,24),road),q.x,.045+k*.003,q.z))});
for(const[x,y]of[[1072,1072],[1200,928],[944,1200],[1056,736],[1240,1120],[1180,640],[1015,1015],[800,1260],[640,1140],[1270,740]]){const p=W(x*MAP/1600,y*MAP/1600);
 if(dist(p,{x:0,y:0})<-1)continue;
 add(build([[cyl(.15,.2,.6,8),'#7a5232',0,.3],[cone(.75,1.3,8),'#2f6b3c',0,1.1],[cone(.55,1,8),'#3c8049',0,1.8]]),p.x,0,p.z)}
// 가운데 길 작은 공터(MID_CLEARING): 길 교차부를 깔끔한 흙바닥 광장으로 표시
{const c=W(MID_CLEARING.x,MID_CLEARING.y),R=MID_CLEARING.r/50;
 add(new T.Mesh(cyl(R,R,.1,48),road),c.x,.044,c.z)}
// 좌상단(윗길↔가운데 사이) 숲: 교역소 공터, 전진 토대, 윗길↔토대 룬 길, 건물 배치 구역을 피해 울창하게 배치
{const parts=[],roll=(i,j,n)=>{const v=Math.sin(i*193.7+j*263.3+n*91.1)*43758.5;return v-Math.floor(v)},GREEN=['#255c35','#2f6b3c','#3a7f48','#4a9456'];
 const open=p=>[[0,0],[30,0],[-30,0],[0,26],[0,-30],[25,-65],[-25,-65],[0,-100],[0,-130]].some(([a,b])=>{const q={x:p.x+a,y:p.y+b};return[0,1].some(side=>towerLane(toSide(side,q),side)!==null)});
 for(let i=0;i*54<MAP;i++)for(let j=0;j*54<MAP;j++){
  const p={x:i*54+roll(i,j,1)*32,y:j*54+roll(i,j,2)*32};
  if(p.x<EDGE+70||p.y<EDGE+70||p.x+p.y>MAP-120)continue;
  if(near(0,p).d<112||near(1,p).d<142||[[LO,HI],[HI,LO]].some(([x,y])=>Math.hypot(p.x-x,p.y-y)<170)||open(p))continue;
  if(dist(p,MARKET_AT)<142||dist(p,OUTPOST)<92||Math.abs(p.x-p.y)<42)continue;
  if(roll(i,j,3)<.28)continue;
  const k=.68+roll(i,j,4)*.4,q=W(p.x,p.y),c=GREEN[Math.floor(roll(i,j,5)*3)],g2=GREEN[Math.min(3,GREEN.indexOf(c)+1)];
  if(roll(i,j,6)<.16)parts.push([ball(.26*k),'#8b919c',q.x,.14*k,q.z],[ball(.18*k),'#a3a9b3',q.x+.24*k,.1*k,q.z+.12]); // 바위
  else if(roll(i,j,6)<.34)parts.push([ball(.44*k),c,q.x,.26*k,q.z],[ball(.3*k),g2,q.x+.28*k,.2*k,q.z+.14]); // 덤불
  else parts.push([cyl(.13*k,.18*k,.6*k,6),'#6a4629',q.x,.3*k,q.z],[cone(.78*k,1.35*k,7),c,q.x,1.08*k,q.z],[cone(.54*k,1.05*k,7),g2,q.x,1.8*k,q.z]);
 }
 add(build(parts),0,0,0)}
// 윗길 거점 ↔ 숲속 교역소 ↔ 고대 감시탑(무적 포탑)을 잇는 마력 연결선과 고대 룬 돌 표식
const runeMats=['#9aa3b1',...COL].map(c=>new T.MeshBasicMaterial({color:c}));
const outpostRunes=[],TURRET_LINK=[[EDGE,EDGE],[200,200],[360,360],[MARKET_AT.x,MARKET_AT.y],[640,640],[780,780],[920,920],[OUTPOST.x,OUTPOST.y]];
{for(const v of[210,300,660,770]){
  const p=W(v,v),g3=new T.Group();
  g3.add(build([[cyl(.38,.44,.12,6),'#8d95a3',0,.06]]));
  const gem=new T.Mesh(cyl(.18,.18,.04,6),runeMats[0]);gem.position.y=.13;g3.add(gem);
  add(g3,p.x,0,p.z);outpostRunes.push(gem);
 }
 // 바닥에 깔린 얇은 마력 도관(연결선)
 for(let i=1;i<TURRET_LINK.length;i++){
  const a=W(...TURRET_LINK[i-1]),b=W(...TURRET_LINK[i]),d=b.clone().sub(a);
  const seg=new T.Mesh(box(.14,.05,d.length()),runeMats[0]);
  seg.position.set(a.x+d.x/2,.085,a.z+d.z/2);seg.rotation.y=Math.atan2(d.x,d.z);
  scene.add(seg);outpostRunes.push(seg);
 }}
// 고대 감시탑(무적 포탑) 3D 모형 (OUTPOST): 계단식 팔각 석단, 아치형 4기둥, 금테 첨탑, 이중 룬 고리와 부유 수정핵·호위 파편
const turret3d=(()=>{
 const g3=new T.Group(),p=W(OUTPOST.x,OUTPOST.y),DARK='#5f687a',STONE='#9aa3b4',LIGHT='#dde3ec',GOLD='#e3b857';
 const base=[
  [cyl(1.42,1.58,.18,8),DARK,0,.09],[cyl(1.22,1.34,.18,8),STONE,0,.27],[cyl(1.06,1.12,.06,8),GOLD,0,.38],
  [cyl(.72,.92,.58,8),STONE,0,.67],[cyl(.58,.68,.95,8),LIGHT,0,1.42],[cyl(.76,.64,.16,8),DARK,0,1.94],[cyl(.82,.82,.07,8),GOLD,0,2.04]
 ];
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+Math.PI/4,cx=Math.cos(a),cz=Math.sin(a);
  base.push(
   [box(.28,.36,.28),DARK,cx*1.08,.56,cz*1.08,0,0,a],
   [box(.2,.1,.48),GOLD,cx*.95,.76,cz*.95,0,0,a],
   [cyl(.11,.15,1.62,6),STONE,cx*.88,1.36,cz*.88,0,0,a],
   [cone(.16,.38,4),LIGHT,cx*.88,2.32,cz*.88],
   [box(.1,.42,.1),GOLD,cx*.54,1.32,cz*.54,0,0,a],
   [box(.12,.08,.56),LIGHT,cx*.68,2.04,cz*.68,0,0,a]
  );
 }
 // 하단 바닥 룬 고리 + 상단 왕관 장식
 g3.add(build(base));
 const ring3d=new T.Mesh(new T.RingGeometry(.66,.88,32).rotateX(-Math.PI/2),runeMats[0]);ring3d.position.y=2.09;g3.add(ring3d);
 const baseRing=new T.Mesh(new T.RingGeometry(1.48,1.64,32).rotateX(-Math.PI/2),runeMats[0]);baseRing.position.y=.05;g3.add(baseRing);
 // 부유 수정핵 + 이중 회전 고리 + 공전 수정 파편 4개
 const core=new T.Group();core.position.y=2.85;
 const orb=new T.Mesh(new T.OctahedronGeometry(.48,0),runeMats[0]);orb.scale.set(.78,1.38,.78);core.add(orb);
 const haloA=new T.Mesh(new T.TorusGeometry(.78,.05,8,28),runeMats[0]);haloA.rotation.x=Math.PI/2+.28;core.add(haloA);
 const haloB=new T.Mesh(new T.TorusGeometry(.64,.035,6,24),new T.MeshBasicMaterial({color:0xf2c14e}));haloB.rotation.set(Math.PI/2-.45,.35,0);core.add(haloB);
 const shards=new T.Group();
 for(let i=0;i<4;i++){const a=i*Math.PI/2,sh=new T.Mesh(new T.OctahedronGeometry(.14,0),runeMats[0]);sh.position.set(Math.cos(a)*.92,0,Math.sin(a)*.92);sh.scale.set(.65,1.4,.65);shards.add(sh)}
 core.add(shards);g3.add(core);
 g3.userData={ring:ring3d,baseRing,orb,halo:haloA,haloB,core,shards};
 return add(g3,p.x,0,p.z);
})();
// 숲속 교역소 3D 랜드마크 (MARKET_AT): 둥근 흙바닥 공터, 줄무늬 천막, 나무 수레, 상자, 모닥불
const market3d=(()=>{
 const g3=new T.Group(),p=W(MARKET_AT.x,MARKET_AT.y);
 add(new T.Mesh(cyl(2.45,2.45,.08,36),road),p.x,.04,p.z);
 const parts=[];
 for(let i=0;i<16;i++){const a=i*TAU/16;if(Math.abs(Math.sin(a-Math.PI/4))<.35)continue;const k=.16+(i*5%4)*.04;parts.push([ball(k),i%2?'#8b919c':'#a3a9b3',Math.cos(a)*2.45,k*.45,Math.sin(a)*2.45])}
 // 천막 (북서쪽)
 parts.push([box(1.5,.08,1.1),'#7a5232',-.7,.08,-.65]);
 for(const[x,z]of[[-1.35,-1.1],[0,-1.1],[-1.35,-.2],[0,-.2]])parts.push([cyl(.05,.06,.95,6),'#6b4529',x,.5,z]);
 parts.push([box(1.55,.16,1.25),'#e07a32',-.68,1.02,-.65,.12],[box(.38,.18,1.27),'#f5ebd6',-.95,1.03,-.65,.12],[box(.38,.18,1.27),'#f5ebd6',-.4,1.03,-.65,.12],[box(1.2,.44,.42),'#a9713f',-.68,.3,-.8]);
 // 나무 수레 (동쪽)
 parts.push([box(.95,.34,1.35),'#a9713f',1.1,.45,-.2],[box(.88,.1,1.28),'#7a5232',1.1,.26,-.2],[box(.46,.32,.46),'#d6b078',1,.76,-.4],[box(.38,.28,.38),'#c29256',1.18,.74,.08],
  [cyl(.32,.32,.08,14),'#5a3d2b',.56,.34,-.2,0,Math.PI/2],[cyl(.32,.32,.08,14),'#5a3d2b',1.64,.34,-.2,0,Math.PI/2]);
 // 상자와 술통 (남서쪽)
 parts.push([box(.46,.42,.46),'#b07a45',-.9,.25,.85],[box(.36,.32,.36),'#c9965c',-.45,.2,1.05],[cyl(.2,.2,.42,10),'#7a4a2a',-1.3,.25,.6],[cyl(.21,.21,.05,10),'#4a5160',-1.3,.34,.6]);
 // 모닥불 화덕 돌 (가운데 앞쪽)
 for(let i=0;i<7;i++){const a=i*TAU/7;parts.push([ball(.12),'#7d8694',.1+Math.cos(a)*.34,.1,.75+Math.sin(a)*.34])}
 parts.push([cyl(.05,.05,.46,6),'#5a3d2b',.1,.12,.75,.2,1.2],[cyl(.05,.05,.46,6),'#5a3d2b',.1,.12,.75,-.2,-1.1]);
 g3.add(build(parts));
 const fire=new T.Group();fire.position.set(.1,.16,.75);
 fire.add(build([[cone(.24,.55,7),'#ff6a1e',0,.26],[cone(.15,.38,6),'#ffd65a',0,.22]]));
 g3.add(fire);
 g3.userData.tick=t=>{fire.scale.set(1+.12*Math.sin(t*7),1+.22*Math.sin(t*9+1),1+.12*Math.cos(t*7));fire.rotation.y=t*2};
 return add(g3,p.x,0,p.z);
})();
// 아랫길 둘레의 울창한 숲: 건물을 지을 수 없는 곳임을 보여 줌. 길, 본부, 건물을 놓을 수 있는 곳은 비워 둠
{const parts=[],roll=(i,j,n)=>{const v=Math.sin(i*127.1+j*311.7+n*74.7)*43758.5;return v-Math.floor(v)},GREEN=['#1f4f2e','#275c36','#2f6b3c','#3c8049']; // 열 때마다 같은 숲이 되게 정해진 난수를 씀
 const open=p=>[[0,0],[30,0],[-30,0],[0,26],[0,-30],[25,-65],[-25,-65],[0,-100],[0,-130]].some(([a,b])=>{const q={x:p.x+a,y:p.y+b};return[0,1].some(side=>towerLane(toSide(side,q),side)!==null)}); // 화면 위쪽(-y)에 있는 건물을 가리지 않게 그쪽은 더 멀리까지 비움
 for(let i=0;i*42<MAP;i++)for(let j=0;j*42<MAP;j++){
  const p={x:i*42+roll(i,j,1)*26,y:j*42+roll(i,j,2)*26},d=Math.min(near(LOW.lane,p).d,dist(p,RING)-RING.r+ROAD_W),edge=p.x>FAR||p.y>FAR;if(edge)continue;
  if(d<ROAD_W+26||d>330||roll(i,j,3)<(d-170)/200||near(1,p).d<140||near(0,p).d<140||[[LO,HI],[HI,LO]].some(([x,y])=>Math.hypot(p.x-x,p.y-y)<150)||open(p)||DENS.some(q=>dist(p,q)<78)||GATES.some(q=>dist(p,q)<150&&Math.min(Math.abs(p.x-q.x),Math.abs(p.y-q.y))<26))continue;
  const k=(.7+Math.min(.45,(d-ROAD_W)/400))+roll(i,j,4)*.2,q=W(p.x,p.y),c=GREEN[Math.floor(roll(i,j,5)*3)];
  if(roll(i,j,6)<.18)parts.push([ball(.42*k),c,q.x,.26*k,q.z],[ball(.3*k),'#3c8049',q.x+.3*k,.2*k,q.z+.12]); // 덤불
  else parts.push([cyl(.13*k,.18*k,.6*k,6),'#6a4629',q.x,.3*k,q.z],[cone(.8*k,1.4*k,7),c,q.x,1.1*k,q.z],[cone(.56*k,1.1*k,7),GREEN[GREEN.indexOf(c)+1],q.x,1.85*k,q.z])}
 // 길 바깥쪽은 지도 가장자리까지 좁으므로 작은 나무와 덤불을 한 줄로 촘촘히
 for(let i=0;i*34<LOW_LEN;i++){const o=onLane(LOW.lane,point(LOW.lane,i*34)),low=o.y>FAR-1,off=ROAD_W+24+roll(i,7,1)*14,p={x:low?o.x:FAR+off,y:low?FAR+off:o.y};
  if(!low&&o.x<FAR-1||dist(p,{x:LO,y:HI})<150||dist(p,{x:HI,y:LO})<150||GATES.some(q=>dist(p,q)<85)||inRing(p,16))continue;
  const k=.42+roll(i,7,2)*.2,q=W(p.x,p.y),c=GREEN[Math.floor(roll(i,7,3)*3)];
  if(i%3)parts.push([cyl(.13*k,.18*k,.6*k,6),'#6a4629',q.x,.3*k,q.z],[cone(.8*k,1.4*k,7),c,q.x,1.1*k,q.z],[cone(.56*k,1.1*k,7),GREEN[GREEN.indexOf(c)+1],q.x,1.85*k,q.z]);else parts.push([ball(.6*k),c,q.x,.36*k,q.z])}
 add(build(parts),0,0,0)}
// 아랫길 한가운데의 둥근 공터(lowroad.js의 RING): 다져진 흙바닥, 둘레의 바위, 모퉁이의 드래곤 둥지
{const c=W(RING.x,RING.y),R=RING.r/50,at=(p,h)=>{const q=W(p.x,p.y,h);return[q.x-c.x,h,q.z-c.z]},parts=[],spot=(k,color,x,y,z)=>add(new T.Mesh(cyl(k,k,.02,24),new T.MeshToonMaterial({color,gradientMap:grad})),x,y,z);
 add(new T.Mesh(cyl(R,R,.1,64),road),c.x,.043,c.z);
 for(const[a,r,k]of[[.4,.5,1.1],[1.9,.62,.8],[3.1,.45,1.3],[4.1,.7,.9],[5.3,.55,1],[2.6,.05,1.5]])spot(k,0xbd9d66,c.x+Math.cos(a)*r*R,.1,c.z+Math.sin(a)*r*R);
 {const q=W(DRAGON.x,DRAGON.y);spot(1.05,0x8f7450,q.x,.105,q.z)}
 for(let i=0;i<46;i++){const a=i*TAU/46,p={x:RING.x+Math.cos(a)*(RING.r+4),y:RING.y+Math.sin(a)*(RING.r+4)},k=.16+(i*7%5)*.045;if(near(LOW.lane,p).d<ROAD_W+14||p.x>MAP-12||p.y>MAP-12||DENS.some(q=>dist(p,q)<58))continue;parts.push([ball(k),i%3?'#8b919c':'#a3a9b3',...at(p,k*.5)])}
 add(build(parts),c.x,0,c.z)}
// 비늘갉이의 둥지. 갉던 큰 비늘(prey)은 비늘갉이가 보일 때만 보임 (draw.js)
const nests3d=DENS.map(q=>{const p=W(q.x,q.y);return add(makeGnawNest(),p.x,.06,p.z)});
// 아랫길의 관문: 진영마다 하나. 길을 막은 성벽과 쇠창살이고, 아군이 다가오면 창살이 올라감(draw.js의 drawGates). 길은 z축, 숲 안쪽은 +x쪽
const lowGate=side=>{const g=new T.Group(),w=ROAD_W/50,c=COL[side],LIGHT='#d5dae2',WALL='#aeb6c2',DARK='#7d8694',parts=[[box(2*w+.5,.3,.42),LIGHT,0,1.42],[box(.5,.42,.06),c,0,1.36,.24],[box(.5,.42,.06),c,0,1.36,-.24]],bars=[];
 for(const[s,n]of[[1,3.2],[-1,.8]])parts.push([box(n,.95,.3),WALL,s*(w+.3+n/2),.47],[box(n,.08,.38),DARK,s*(w+.3+n/2),.95],...[...Array(Math.floor(n/.34))].map((_,i)=>[box(.17,.17,.32),LIGHT,s*(w+.62+i*.34),1.06]));
 for(const s of[-1,1])parts.push([cyl(.3,.35,1.7,10),LIGHT,s*(w+.3),.85],[cyl(.38,.32,.14,10),DARK,s*(w+.3),1.72],[cone(.42,.7,10),c,s*(w+.3),2.12]);
 for(let i=-3;i<=3;i++)bars.push([cyl(.035,.035,1.24,6),'#4a5160',i*w*.29,.64],[cone(.055,.14,6),'#4a5160',i*w*.29,1.3]);
 for(const y of[.35,.8])bars.push([box(2*w,.07,.07),'#5d6675',0,y]);
 g.add(build(parts),build(bars));return g};
const lowGates3d=GATES.map(q=>{const p=W(q.x,q.y),m=add(lowGate(q.side),p.x,0,p.z);m.rotation.y=q.side?Math.PI:Math.PI/2;return m});
// 본부. 왕국은 성, 성국은 성당, 학회는 꼭대기에 태양이 있는 별탑. 진영마다 모두 만들어 두고 draw.js가 고른 세력의 것만 보이게 함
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
// 별탑: 가운데 높은 마탑 위의 태양과 그 둘레를 도는 행성들, 양옆의 작은 탑과 수정, 뒤쪽의 둥근 천문대
const magetower=c=>{const STONE_W='#f4effc',parts=[
  [cyl(1.35,1.42,.14,16),'#a99fc4',0,.07],[cyl(1.15,1.2,.12,16),'#d9d0ec',0,.18],
  [cyl(.52,.68,2,12),STONE_W,0,1.2,-.1],[cyl(.64,.66,.16,12),c,0,.75,-.1],[cyl(.72,.56,.2,12),GOLD_C,0,2.25,-.1],[cyl(.5,.5,.35,12),'#ffe9a0',0,2.5,-.1],[cyl(.2,.8,.5,12),c,0,2.92,-.1],
  [new T.TorusGeometry(1.02,.05,8,32).rotateX(Math.PI/2),GOLD_C,0,3.5,-.1,.18,.14],[ball(.15),'#3fb4de',-1,3.34,.05],[ball(.15),'#e2382f',.95,3.58,.2],[ball(.12),'#dfe5f2',-.35,3.25,.86],[ball(.16),'#ecd094',.45,3.75,-1],
  [box(.44,.62,.1),'#5b4a8a',0,.5,.58],[cyl(.22,.22,.1,16),'#5b4a8a',0,.82,.57,Math.PI/2],[box(.2,.34,.08),'#ffe9a0',0,1.6,.47],[box(.8,.1,.4),'#d9d0ec',0,.2,.95],
  [cyl(.42,.42,.6,14),STONE_W,-.62,.5,-.85],[new T.SphereGeometry(.44,14,8,0,7,0,1.57),c,-.62,.8,-.85],[cyl(.08,.1,.55,8),GOLD_C,-.62,1.25,-.68,.7]];
 for(const s of[-1,1])parts.push([cyl(.3,.36,1.15,10),STONE_W,s*.98,.7,.35],[cyl(.38,.32,.12,10),GOLD_C,s*.98,1.3,.35],[cone(.46,.85,10),c,s*.98,1.78,.35],[box(.14,.26,.08),'#ffe9a0',s*.98,.85,.68],
  [cone(.13,.5,6),'#b48cff',s*.55,.48,1],[cone(.09,.32,6),ICE,s*.72,.4,1.05]);
 const m=build(parts);
 // 꼭대기 태양: 변화의 천왕성으로 각성(P.sun)하면 커지고 청록빛 고리가 나타남
 const sun=new T.Group();sun.position.set(0,3.5,-.1);
 sun.add(build([[ball(.4),'#ffc93c',0,0,0],...[...Array(10)].map((_,i)=>{const a=i*TAU/10;return[cone(.09,.24,5),'#ff9d2e',Math.sin(a)*.56,Math.cos(a)*.56,0,0,-a]})]));
 const halo=new T.Mesh(new T.TorusGeometry(.95,.055,8,28),new T.MeshBasicMaterial({color:'#8df0e6'}));halo.rotation.x=Math.PI/2;halo.visible=false;sun.add(halo);
 m.add(sun);m.userData.tick=(t,on)=>{sun.scale.setScalar(on?1.45+.08*Math.sin(t*3):1);sun.rotation.z=on?t*1.2:0;halo.visible=!!on;if(on)halo.rotation.y=t*2};
 return m};
const HQ=[[LO,HI,0],[HI,LO,1]].map(([x,y,s])=>{const p=W(x,y),o={};for(const[n,f]of Object.entries({kingdom:castle,holy:cathedral,academy:magetower,union:hornhall})){const m=o[n]=add(f(COL[s]),p.x,0,p.z);m.scale.setScalar(.82);m.visible=n=='kingdom'}return o});
// 길목 거점의 깃발: 유닛을 가리지 않게 길 옆(위쪽)에 세움. 주인 없음, 내 진영, 상대 진영 순서로 만들어 두고 draw.js가 하나만 보이게 함
const postFlags=POSTS.map(q=>{const p=W(flagSpot(q).x,flagSpot(q).y);return['#c9ced8',...COL].map(c=>{const m=add(build([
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
 const m=add(new T.Mesh(box(UNIT_W*laneK(l)*2/50,.02,d.length()),zoneMat[side]),A.x+d.x/2,.12+l*.002,A.z+d.z/2);m.rotation.y=Math.atan2(d.x,d.z);if(l==2)lowZones.push(m)}
const cellMat=new T.MeshBasicMaterial({color:0x9fe0ff,transparent:true,opacity:.4,depthWrite:false});
const wallZones=[0,1,2].map(l=>{const zone=new T.Group();scene.add(zone);
 // 옆길은 꺾이는 곳에서 둘로 나눔. 앞 조각을 길 너비의 절반만큼 늘려 모서리를 채움
 for(const[s0,s1,more]of l===1?[[...WALL_S,0]]:[[WALL_S[0],BEND,WALL_W],[BEND+WALL_W,endOf(WALL_S,l),0]]){
  const a=point(l,s0),b=point(l,s1),A=W(a.x,a.y),d=W(b.x,b.y).sub(A);d.setLength(d.length()+more/50);
  const m=new T.Mesh(box(WALL_W*laneK(l)*2/50,.02,d.length()),cellMat);m.position.set(A.x+d.x/2,.15+l*.002,A.z+d.z/2);m.rotation.y=Math.atan2(d.x,d.z);zone.add(m)}
 return zone});
// 건물의 범위: 건물이 서는 줄(rowSpots)마다 띠를 하나씩 그림. 띠 사이의 틈이 줄의 경계
cellMat.side=T.DoubleSide;
const cells=[0,1,2].map(l=>{const cellPos=[],half=24;let was=null;
 for(const c of rowSpots()){if(c.l!==l)continue;const q=point(l,c.s),n={x:(c.x-q.x)/c.off*half,y:(c.y-q.y)/c.off*half},now={c,a:[(c.x-n.x-HALF)/50,.08,(c.y-n.y-HALF)/50],b:[(c.x+n.x-HALF)/50,.08,(c.y+n.y-HALF)/50]};
  if(was&&was.c.k===c.k&&was.c.off===c.off&&c.s-was.c.s===ROW_STEP&&dist(was.c,c)<ROW_STEP*3)cellPos.push(...was.a,...was.b,...now.b,...was.a,...now.b,...now.a);was=now}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(cellPos,3));
 const m=new T.Mesh(geo,cellMat);scene.add(m);return m});
