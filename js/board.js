const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const len=l=>LANES[l].slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-LANES[l][i][0],p[1]-LANES[l][i][1]),0);
function point(l,s){const p=LANES[l];s=Math.max(0,Math.min(len(l),s));for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d||i==p.length-1){const t=s/d;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t}}s-=d}}
function project(l,u){const p=LANES[l];let best=1e9,res=0,acc=0;for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);const t=Math.max(0,Math.min(1,((u.x-ax)*dx+(u.y-ay)*dy)/(d*d)));const e=Math.hypot(u.x-ax-dx*t,u.y-ay-dy*t);if(e<best){best=e;res=acc+d*t}acc+=d}return res}
const flip=p=>({x:MAP-p.x,y:MAP-p.y});
// 배치 범위: 좌표는 모두 내 진영 기준, 적은 flip 해서 사용
const UNIT_S=[70,230],UNIT_W=38,TOWER_S=[150,370],TOWER_W=[50,110];
const SIDE_END=580,endOf=(S,l)=>l==1?S[1]:SIDE_END; // 윗길과 아랫길은 길어서 건물과 설치물을 더 멀리까지 놓을 수 있음
function near(l,p){const s=project(l,p),q=point(l,s);return{l,s,d:dist(p,q)}}
function unitLane(p){const c=[0,1,2].map(l=>near(l,p)).filter(n=>n.d<=UNIT_W&&n.s>=UNIT_S[0]&&n.s<=UNIT_S[1]).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
function towerLane(p){
 if(p.x<22||p.x>MAP-22||p.y<22||p.y>MAP-22)return null;
 const n=[0,1,2].map(l=>near(l,p));if(n.some(v=>v.d<TOWER_W[0]))return null;
 const c=n.filter(v=>v.d<=TOWER_W[1]&&v.s>=TOWER_S[0]&&v.s<=endOf(TOWER_S,v.l)).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
// 설치물은 본부와 가까운 길 위에 놓고, 길 가운데로 맞춤
const WALL_S=[120,370];
function wallLane(p){const c=[0,1,2].map(l=>near(l,p)).filter(n=>n.d<=WALL_W&&n.s>=WALL_S[0]&&n.s<=endOf(WALL_S,n.l)).sort((a,b)=>a.d-b.d);return c.length?c[0].l:null}
const spotLane=(kind,p)=>UNITS[kind]?unitLane(p):BUILDINGS[kind].wall?wallLane(p):towerLane(p);
// 길 위의 위치와 진행 방향(길 번호의 거리가 늘어나는 쪽)
function onLane(l,p){const s=project(l,p),q=point(l,s),a=point(l,s-5),b=point(l,s+5),d=dist(a,b);return{x:q.x,y:q.y,dir:{x:(b.x-a.x)/d,y:(b.y-a.y)/d}}}
// 목책을 기준으로 한 길 방향 거리(앞뒤 부호 있음)
const along=(t,o)=>(o.x-t.x)*t.dir.x+(o.y-t.y)*t.dir.y;
// 유닛과 대상의 몸 가장자리 사이의 거리. 목책은 원이 아니라 길을 가로지르는 막대
function gapTo(u,t){
 if(!t.dir)return dist(u,t)-t.r-u.r;
 const across=Math.abs((u.x-t.x)*t.dir.y-(u.y-t.y)*t.dir.x);
 return Math.hypot(Math.max(0,Math.abs(along(t,u))-WALL_T),Math.max(0,across-WALL_W))-u.r;
}
const toSide=(side,p)=>side?flip(p):{x:p.x,y:p.y};
const sideLane=(side,l)=>side?2-l:l;
// 설치물이 서는 자리. 옆길이 처음 꺾이는 곳(BEND) 근처에서는 적이 옆에서 들어와 막지 못하므로, 가까운 쪽으로 밀어 놓음
const BEND=LO-EDGE;
function wallSpot(side,l,s){const L=len(l);let o=side?L-s:s;if(l!==1&&Math.abs(o-BEND)<50)o=o<BEND?BEND-50:BEND+50;return onLane(l,point(l,side?L-o:o))}
// 1라운드에는 아랫길에 배치할 수 없음 (l은 양쪽 공통 길 번호)
const laneOpen=l=>S.round>1||l!==2;
function placeUnit(side,u,p){const q=toSide(side,p),l=unitLane(q);if(l===null||!laneOpen(sideLane(side,l))||soleOut(side,u.kind))return false;Object.assign(u,{lane:sideLane(side,l),x:p.x,y:p.y});return true}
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
function placeTower(t,p){
 const wall=!!BUILDINGS[t.kind].wall,q=toSide(t.side,p),own=spotLane(t.kind,q);if(own===null)return false;
 const l=sideLane(t.side,own),at=wall?wallSpot(t.side,l,project(l,p)):{x:p.x,y:p.y};
 if(!laneOpen(l)||S.p[t.side].towers.some(o=>o!==t&&o.lane!==null&&!!o.dir==wall&&(!wall||o.lane==l)&&dist(o,at)<(wall?30:56)))return false;
 Object.assign(t,{lane:l},at);if(BUILDINGS[t.kind].ward)setWard(t);return true}
// 결계석이 결계를 만드는 자리: 같은 길에서 적 쪽으로 조금 앞
const wardSpot=(side,l,p)=>wallSpot(side,l,project(l,p)+(side?-1:1)*BUILDINGS.wardstone.ward);
function randomUnit(side,u,lane){
 const q=point(sideLane(side,lane),90+Math.random()*130),p={x:q.x+Math.random()*40-20,y:q.y+Math.random()*40-20};
 if(!placeUnit(side,u,toSide(side,p)))placeUnit(side,u,toSide(side,point(sideLane(side,lane),170)));
}
function randomTower(t){for(let i=0;i<300;i++){const l=rand(3),p=BUILDINGS[t.kind].wall?point(l,WALL_S[0]+Math.random()*(endOf(WALL_S,l)-WALL_S[0])):{x:Math.random()*(LO+400),y:MAP-Math.random()*(LO+400)};
 // 수호상은 사거리가 짧으므로 길에 바짝 붙임
 if(BUILDINGS[t.kind].stun&&![0,1,2].some(l=>near(l,p).d<=62))continue;
 if(placeTower(t,toSide(t.side,p)))return true}return false}
