const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const len=l=>LANES[l].slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-LANES[l][i][0],p[1]-LANES[l][i][1]),0);
function point(l,s){const p=LANES[l];s=Math.max(0,Math.min(len(l),s));for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d||i==p.length-1){const t=s/d;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t}}s-=d}}
function project(l,u){const p=LANES[l];let best=1e9,res=0,acc=0;for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);const t=Math.max(0,Math.min(1,((u.x-ax)*dx+(u.y-ay)*dy)/(d*d)));const e=Math.hypot(u.x-ax-dx*t,u.y-ay-dy*t);if(e<best){best=e;res=acc+d*t}acc+=d}return res}
const flip=p=>({x:MAP-p.x,y:MAP-p.y});
// 배치 범위: 좌표는 모두 내 진영 기준, 적은 flip 해서 사용
const UNIT_S=[70,230],UNIT_W=44,TOWER_S=[0,370];
// TOWER_W: 건물이 길 가운데에서 떨어질 수 있는 거리. 길 안쪽은 건물 두 채(간격 TOWER_GAP)를 이어 놓을 수 있게 더 넓음(TOWER_IN). 가운데 길은 넓어서 laneMore만큼 더 멀어짐. TOWER_BASE: 본부에서 떨어져야 하는 거리
const TOWER_W=[55,110],TOWER_IN=135,TOWER_GAP=56,TOWER_BASE=105;
const SIDE_END=580,endOf=(S,l)=>l==1?S[1]:SIDE_END; // 윗길은 길어서 건물과 설치물을 더 멀리까지 놓을 수 있음
function near(l,p){const s=project(l,p),q=point(l,s);return{l,s,d:dist(p,q)}}
function unitLane(p){const c=[0,1,2].map(l=>near(l,p)).filter(n=>n.d<=UNIT_W*laneK(n.l)&&n.s>=UNIT_S[0]&&n.s<=UNIT_S[1]).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
// 내 진영 기준으로 길의 안쪽인지. 가운데 길은 양쪽 모두, 윗길과 아랫길은 지도 가장자리의 반대쪽
const inner=(l,p)=>l===1||(l===0?p.x>EDGE&&p.y<HI:p.x>LO&&p.y<FAR);
function towerLane(p,side=0){
 if(p.x<22||p.x>MAP-22||p.y<22||p.y>MAP-22||Math.hypot(p.x-LO,p.y-HI)<TOWER_BASE)return null;
 const n=[0,1,2].map(l=>near(l,p));if(n.some(v=>v.d<TOWER_W[0]+laneMore(v.l)))return null;
 const c=n.filter(v=>buildable(sideLane(side,v.l))&&v.d<=(inner(v.l,p)?TOWER_IN:TOWER_W[1])+laneMore(v.l)&&v.s>=TOWER_S[0]&&v.s<=endOf(TOWER_S,v.l)).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
// 설치물은 본부와 가까운 길 위에 놓고, 길 가운데로 맞춤
const WALL_S=[95,370];
function wallLane(p,side=0){const c=[0,1,2].filter(l=>buildable(sideLane(side,l))).map(l=>near(l,p)).filter(n=>n.d<=WALL_W*laneK(n.l)&&n.s>=WALL_S[0]&&n.s<=endOf(WALL_S,n.l)).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
const spotLane=(kind,p,side=0)=>UNITS[kind]?unitLane(p):BUILDINGS[kind].wall?wallLane(p,side):towerLane(p,side); // p는 내 진영 기준. 아랫길에는 건물을 지을 수 없음(buildable)
// 길 위의 위치와 진행 방향(길 번호의 거리가 늘어나는 쪽)
function onLane(l,p){const s=project(l,p),q=point(l,s),a=point(l,s-5),b=point(l,s+5),d=dist(a,b);return{x:q.x,y:q.y,dir:{x:(b.x-a.x)/d,y:(b.y-a.y)/d}}}
// 목책을 기준으로 한 길 방향 거리(앞뒤 부호 있음)
const along=(t,o)=>(o.x-t.x)*t.dir.x+(o.y-t.y)*t.dir.y;
// 유닛과 대상의 몸 가장자리 사이의 거리. 목책은 원이 아니라 길을 가로지르는 막대
function gapTo(u,t){
 if(!t.dir)return dist(u,t)-t.r-u.r;
 const across=Math.abs((u.x-t.x)*t.dir.y-(u.y-t.y)*t.dir.x);
 return Math.hypot(Math.max(0,Math.abs(along(t,u))-wallT(t)),Math.max(0,across-WALL_W*laneK(t.lane)))-u.r;
}
// 건물의 원래 자리. 깨어난 수호상(t.home이 있음)은 t.x, t.y가 지금 서 있는 곳이므로, 사거리나 배치 간격은 이것으로 잴 것
const homeOf=t=>t.home||t;
// 외곽 효과: 본부에서 멀리 놓인 매 턴 이득 건물은 매 턴 효과가 늘어남. remote: 외곽에 있는 대상 건물인지(흉내 낸 수성 포함), yieldOf: 값 n에 외곽 배수를 곱한 값(반올림)
const remoteAt=(kind,side,p)=>(earner(kind)||!!BUILDINGS[kind]?.egg)&&dist(p,S.p[side].base)>=OUTSKIRT.r;
const remote=t=>!t.converted&&remoteAt(mimicKind(t),t.side,t);
const outK=side=>S.p[side]?.edict=='edictThrive'?1+edictPow(side,'edictThrive'):OUTSKIRT.k;
const yieldOf=(t,n)=>remote(t)?Math.round(n*outK(t.side)):n;
const toSide=(side,p)=>side?flip(p):{x:p.x,y:p.y};
const sideLane=(side,l)=>side?2-l:l;
// 설치물이 서는 자리. 옆길이 처음 꺾이는 곳(BEND) 근처에서는 적이 옆에서 들어와 막지 못하므로, 가까운 쪽으로 밀어 놓음
const BEND=LO-EDGE;
function wallSpot(side,l,s){const L=len(l);let o=side?L-s:s;if(l!==1&&Math.abs(o-BEND)<50)o=o<BEND?BEND-50:BEND+50;return onLane(l,point(l,side?L-o:o))}
// 1라운드에는 아랫길에 배치할 수 없음 (l은 양쪽 공통 길 번호)
const tutorLaneOk=l=>!S.learn||!(typeof tutorLanes=='function')||tutorLanes().includes(l);
const tutorLaneNote=()=>tutorLanes().length>1?'이 연습은 윗길과 가운데 길만 써요.':tutorLanes()[0]===2?'이 연습은 아랫길만 써요.':'이 연습은 가운데 길만 써요.';
const laneOpen=l=>S.learn?!tutorLaneOk(l)?false:S.round>1||l!==2:S.round>1||l!==2;
// 한 길의 배치 인원 제한. 전장의 유닛이 아니라 배치한 유닛(roster)만 셈: 마차에 탄 유닛과 왕실 보병은 세고, 소환된 유닛과 호위 보병, 저절로 나오는 바하무트는 세지 않음
const headsOf=k=>UNITS[k].sacred?0:UNITS[k].pack||1; // 사냥개 한 묶음은 2명
const laneCount=(side,l,skip=[])=>S.p[side].roster.reduce((n,o)=>n+(o.lane===l&&!skip.includes(o)?headsOf(o.kind):0),0);
// 유닛 u를 길 l에 새로 배치할 수 없으면 그 까닭, 배치할 수 있으면 ''. 이미 그 길에 있으면 언제나 됨. 마차는 탄 유닛과 함께 셈. 사기 전이면 u는 {kind,lane:null}
function laneNo(side,u,l){
 if(u.lane===l||UNITS[u.kind].sacred)return'';
 if(u.debt)return debtNo();
 if(UNITS[u.kind].wake)return`${josa(nameOf(u.kind,side),'은','는')} 배치할 수 없습니다. 대기 칸에서 자다가, 한 턴에 주문으로 마나 ${UNITS[u.kind].wake.mana}을 쓰면 마지막 주문을 쓴 곳에 떨어집니다.`;
 const P=S.p[side],team=[u,...(UNITS[u.kind].cargo&&u.id?ridersOf(P,u):[])];
 if(tierOf(u.kind,side)===3&&P.roster.filter(o=>o!==u&&o.kind===u.kind&&o.lane===l).length>=LANE_CAP.ace)return`3티어 유닛은 한 길에 종류마다 ${LANE_CAP.ace}기만 배치할 수 있습니다. ${NAMES[l]}에 이미 ${josa(nameOf(u.kind,side),'이','가')} 있습니다.`;
 return laneCount(side,l,team)+team.reduce((n,o)=>n+headsOf(o.kind),0)>LANE_CAP.units?`${josa(NAMES[l],'이','가')} 가득 찼습니다. 한 길에 ${LANE_CAP.units}기까지 배치할 수 있습니다.`:'';
}
function placeUnit(side,u,p){const q=toSide(side,p),l=unitLane(q);if(l===null)return false;const sl=sideLane(side,l);if(S.learn&&!side&&!tutorLaneOk(sl)){tell(0,tutorLaneNote());return false}if(!laneOpen(sl)||laneNo(side,u,sl)||soleOut(side,u.kind)||UNITS[u.kind].cargo&&!buildable(sl))return false;const from=u.lane;Object.assign(u,{lane:sl,x:p.x,y:p.y});if(u.ride)u.ride=0;if(UNITS[u.kind].cargo)wagonMoved(side,u,from);return true} // 수송 마차는 아랫길로 가지 못함. 탄 유닛을 놓으면 마차에서 내림
// 산 유닛은 대기 칸을 거치지 않고 가운데 길의 빈자리에 배치됨. 근접 유닛은 앞줄부터, 원거리 유닛은 뒷줄부터 채움. 큰 수송 마차는 가운데 줄에, 둘레를 더 띄움(big). 빈자리가 없으면 가장 덜 붐비는 곳
function musterMid(side,u){
 if(laneNo(side,u,1))return false; // 가득 찼으면 대기 칸에 남음
 const own=S.p[side].roster.filter(o=>o!==u&&o.lane===1&&!o.ride).flatMap(o=>packSpots(o.kind,o.x,o.y).map(q=>({...q,big:UNITS[o.kind].cargo?20:0}))),big=UNITS[u.kind].cargo?20:0,rows=[215,193,171,149,127,105,83],L=len(1);let best=null,room=-1;
 for(const s of big?[149,171,127,193,105,215,83]:isFar(u)?[105,83,127,149,171,193,215]:rows)for(const off of[0,22,-22,44,-44,66,-66]){
  const q=onLane(1,point(1,side?L-s:s)),p={x:q.x-q.dir.y*off,y:q.y+q.dir.x*off};if(unitLane(toSide(side,p))!==1)continue;
  const near=Math.min(1e3,...packSpots(u.kind,p.x,p.y).flatMap(a=>own.map(b=>dist(a,b)-Math.max(big,b.big))));
  if(near>=20)return placeUnit(side,u,p);if(near>room){room=near;best=p}}
 return!!best&&placeUnit(side,u,best);
}
// 내 유닛 여러 명을 p로 함께 옮길 때 각자 설 자리 [유닛, 위치]. 앞뒤 간격과 길 가운데에서 벗어난 정도를 그대로 두고, 범위 밖으로 나가면 안쪽으로 당김. 놓을 수 없는 곳이면 null
function teamSpots(list,p){
 const l=unitLane(p);if(l===null||!laneOpen(l)||!list.length)return null;
 const s=list.map(u=>project(u.lane,u)),lo=Math.min(...s),hi=Math.max(...s),[a,b]=UNIT_S;
 const move=Math.max(a-lo,Math.min(b-hi,project(l,p)-(lo+hi)/2));
 return list.map((u,i)=>{
  const o=onLane(u.lane,u),side=(u.y-o.y)*o.dir.x-(u.x-o.x)*o.dir.y,q=onLane(l,point(l,Math.max(a+1,Math.min(b-1,s[i]+move)))),at=k=>({x:q.x-q.dir.y*side*k,y:q.y+q.dir.x*side*k});
  let k=1;while(k>0&&unitLane(at(k))!==l)k-=.25; // 본부 근처에서 옆 길에 더 가까워지면 가운데로 당김
  return[u,at(k)]});
}
// 건물 t를 p에 놓을 때의 길과 자리 {l, at}. 놓을 수 없으면 null
function towerAt(t,p){
 const wall=!!BUILDINGS[t.kind].wall,q=toSide(t.side,p),own=spotLane(t.kind,q,t.side);if(own===null)return null;
 const l=sideLane(t.side,own),at=wall?wallSpot(t.side,l,project(l,p)):{x:p.x,y:p.y};
 if(S.learn&&!t.side&&!tutorLaneOk(l)){tell(0,tutorLaneNote());return null}
 if(!laneOpen(l)||S.p[t.side].towers.some(o=>o!==t&&o.lane!==null&&!o.march&&!!o.dir==wall&&(!wall||o.lane==l)&&dist(homeOf(o),at)<(wall?30:TOWER_GAP-.5)))return null; // .5: 딱 붙여 놓은 건물이 반올림 때문에 막히지 않게 함
 if(BUILDINGS[t.kind].onePerLane&&S.p[t.side].towers.some(o=>o!==t&&o.kind===t.kind&&o.lane===l))return null;
 return{l,at}}
// 건물이 서는 줄: 길가 줄과 그 바깥 줄. 가운데 길은 양쪽에 두 줄씩, 윗길은 안쪽에 두 줄, 바깥쪽에 한 줄. 두 줄의 간격이 건물 간격보다 넓어 어디서든 나란히 두 채가 들어감
// rowSpots: 내 진영에서 줄 위의 자리 모두 [{l, k(길의 어느 쪽), off(길 가운데에서의 거리), s, x, y}]. 처음 부를 때 한 번만 계산
const TOWER_ROWS=[TOWER_W[0]+2,TOWER_W[0]+TOWER_GAP+3],ROW_STEP=2,ROW_PULL=40; // ROW_PULL: 줄에서 이만큼 벗어난 곳까지는 줄로 끌어당김
let rowList=null;
function rowSpots(){
 if(rowList)return rowList;rowList=[];
 for(const l of[0,1,2])for(const k of[1,-1])for(const d of TOWER_ROWS){const off=d+laneMore(l);
  for(let s=TOWER_S[0];s<=endOf(TOWER_S,l);s+=ROW_STEP){const o=onLane(l,point(l,s)),p={l,k,off,s,x:o.x-o.dir.y*off*k,y:o.y+o.dir.x*off*k};if(towerLane(p)===l&&Math.abs(near(l,p).d-off)<1)rowList.push(p)}}
 return rowList}
// 사람이 건물 t를 p에 놓으려 할 때 맞춰지는 줄 위의 자리. 다른 건물과 겹치면 그 옆에 딱 붙는 자리. 줄에서 멀거나 빈자리가 없으면 null
function rowSpot(t,p){
 const list=rowSpots().map(q=>[dist(q,p),q]).filter(a=>a[0]<=ROW_PULL+TOWER_GAP).sort((a,b)=>a[0]-b[0]);if(!list.length||list[0][0]>ROW_PULL)return null;
 const own=S.p[t.side].towers.filter(o=>o!==t&&o.lane!==null&&!o.dir).map(homeOf),hit=list.find(([,q])=>own.every(o=>dist(o,q)>=TOWER_GAP-.5));
 return hit?{x:hit[1].x,y:hit[1].y}:null}
function placeTower(t,p){
 if(t.converted||S.phase=='round'&&t.lane!==null)return false; // 개종된 건물은 옮길 수 없고, 라운드 중에는 새로 놓을 수만 있음
 const spot=towerAt(t,p);if(!spot)return false;
 Object.assign(t,{lane:spot.l,ghost:false},spot.at);delete t.paid;if(S.phase=='round')startBuild(t);if(t.home)t.home=t.aim=null;if(BUILDINGS[t.kind].ward)setWard(t);checkPlans(t.side);return true}
// 사람이 산 건물은 놓기 전까지 맵에 흐릿하게 보임(t.ghost. lane은 null이고 x, y만 있음). 준비 시간에는 끌어서 놓거나 두 번 누르면 놓이고, 준비 시간이 끝나면 그 자리에 놓임. 라운드 중에는 자리만 옮겨지고(movePlan), '짓기' 버튼을 눌러야 놓임(input.js의 planUi)
// planTower: 흐릿하게 보일 빈자리를 정함. 싸우는 건물은 앞쪽 길가, 지원 건물은 본부 가까운 안쪽 줄부터. 가운데 길이 차면 윗길. 빈자리가 없으면 대기 칸에만 남음
const planClash=(t,at)=>S.p[t.side].towers.some(o=>o!==t&&o.ghost&&!!BUILDINGS[o.kind].wall===!!BUILDINGS[t.kind].wall&&dist(o,at)<(BUILDINGS[t.kind].wall?30:TOWER_GAP-.5));
function planTower(t){
 const b=BUILDINGS[t.kind],guard=b.atk||b.wall||b.ward||b.knell||b.avenge||b.stun||b.shove;t.ghost=false;
 for(const l of[1,0]){if(BUILDINGS[t.kind].onePerLane&&S.p[t.side].towers.some(o=>o!==t&&o.kind===t.kind&&o.lane===l))continue;
  const want=b.wall?230:guard?180:60,rows=[];for(let s=60;s<=endOf(TOWER_S,l);s+=ROW_STEP)rows.push(s);rows.sort((a,b)=>Math.abs(a-want)-Math.abs(b-want));
  const[d,far]=TOWER_ROWS.map(v=>v+laneMore(l)),offs=b.wall?[0]:guard?[d,far]:[far,d];
  const spots=guard?rows.flatMap(s=>b.wall?[[s,1]]:[[s,1],[s,-1]]):[1,-1].flatMap(k=>rows.map(s=>[s,k])); // 지원 건물은 성에 가려지지 않는 쪽(화면 아래쪽)을 먼저 채움
  for(const off of offs)for(const[s,sign]of spots){
   const q=onLane(l,point(l,t.side?len(l)-s:s)),spot=towerAt(t,{x:q.x-q.dir.y*off*sign,y:q.y+q.dir.x*off*sign});
   if(spot&&spot.l===l&&!planClash(t,spot.at)){Object.assign(t,{ghost:true},spot.at);return true}}}
 return false;
}
// 흐릿한 건물의 자리만 옮김. 놓을 수 없는 곳이면 false
function movePlan(t,p){
 if(S.over||S.phase!='round'||t.lane!==null||BUILDINGS[t.kind].summon)return false;
 const spot=towerAt(t,p);if(!spot)return false;delete t.dir;Object.assign(t,{ghost:true},spot.at);
 for(const o of S.p[t.side].towers)if(o!==t&&o.ghost&&!!BUILDINGS[o.kind].wall===!!BUILDINGS[t.kind].wall&&dist(o,t)<(BUILDINGS[t.kind].wall?30:TOWER_GAP-.5))planTower(o); // 겹친 다른 흐릿한 건물은 빈자리로 비켜남
 return true}
// 다른 건물이 놓여 자리를 빼앗긴 흐릿한 건물은 다른 빈자리로 옮김
function checkPlans(side){for(const t of S.p[side].towers)if(t.ghost&&!towerAt(t,t))planTower(t)}
// 준비 시간이 끝날 때까지 놓지 않은 흐릿한 건물은 보이던 자리에 놓음
function settlePlans(side){checkPlans(side);for(const t of S.p[side].towers.filter(t=>t.ghost))placeTower(t,{x:t.x,y:t.y})}
// 결계석이 결계를 만드는 자리: 같은 길에서 적 쪽으로 조금 앞
// 결계석이 본부 바로 옆이면 결계가 본부에 겹치지 않게 설치물 범위의 시작으로 밀어냄
function wardSpot(side,l,p){const L=len(l),s=project(l,p),own=Math.max(WALL_S[0],(side?L-s:s)+BUILDINGS.wardstone.ward);return wallSpot(side,l,side?L-own:own)}
function randomUnit(side,u,lane){
 const q=point(sideLane(side,lane),90+Math.random()*130),p={x:q.x+Math.random()*40-20,y:q.y+Math.random()*40-20};
 if(!placeUnit(side,u,toSide(side,p)))placeUnit(side,u,toSide(side,point(sideLane(side,lane),170)));
}
function randomTower(t){for(let i=0;i<300;i++){const l=rand(3),p=BUILDINGS[t.kind].wall?point(l,WALL_S[0]+Math.random()*(endOf(WALL_S,l)-WALL_S[0])):{x:Math.random()*(LO+400),y:MAP-Math.random()*(LO+400)};
 // 수호상은 깨어나는 범위가 좁으므로 길에 바짝 붙임
 if(BUILDINGS[t.kind].stun&&![0,1,2].some(l=>near(l,p).d<=66+laneMore(l)))continue;
 if(placeTower(t,toSide(t.side,p)))return true}return false}
