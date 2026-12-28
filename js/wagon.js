// 왕국의 수송 마차: 배치한 근접 유닛을 태우고, 적과 싸우지 않고 달려 적진에 내려놓음. 수치는 config.js의 UNITS.wagon.cargo
// 배치한 유닛(roster): 탄 유닛은 u.ride가 마차의 id이고 lane, x, y는 마차를 따라감. 마차의 w.drop은 하차 지점(내 본부에서 길을 따라 잰 거리, 없으면 0)
// 전장의 마차(S.units): u.cargo는 탄 병사 [{kind, items}], u.drop은 하차 지점, u.out은 이번 순간에 내림. 내린 병사는 u.raid(가까운 건물부터 공격)
const wagonOf=(P,u)=>u.ride?P.roster.find(w=>w.id===u.ride&&!!UNITS[w.kind].cargo)||null:null;
const ridersOf=(P,w)=>P.roster.filter(u=>u.ride===w.id);
const canRide=k=>!!UNITS[k]&&UNITS[k].range<50&&!UNITS.wagon.cargo.never.includes(k);
// 태울 수 없으면 그 까닭, 태울 수 있으면 ''
function boardNo(side,u,w){
 const P=S.p[side],most=UNITS.wagon.cargo.most;
 if(locked())return'마지막 턴에는 더 출격하지 않으므로 태울 수 없습니다.';
 if(S.over||S.waiting||!P.roster.includes(u)||!P.roster.includes(w)||!UNITS[w.kind].cargo||w.lane===null)return'지금은 태울 수 없습니다.';
 if(!canRide(u.kind))return josa(nameOf(u.kind,side),'은','는')+' 마차에 탈 수 없습니다.';
 return u.ride!==w.id&&ridersOf(P,w).length>=most?'마차가 가득 찼습니다. '+most+'명까지 탈 수 있습니다.':'';
}
function board(side,u,w){if(boardNo(side,u,w))return false;Object.assign(u,{ride:w.id,lane:w.lane,x:w.x,y:w.y});return true}
// 마차를 옮기면 탄 유닛도 따라가고, 다른 길로 옮기면 하차 지점은 지워짐
function wagonMoved(side,w,from){if(from!==w.lane)w.drop=0;for(const u of ridersOf(S.p[side],w))Object.assign(u,{lane:w.lane,x:w.x,y:w.y})}
// 판 마차에 타고 있던 유닛은 내려서 가운데 길에 섬
function wagonSold(side,w){for(const u of ridersOf(S.p[side],w)){u.ride=0;u.lane=null;musterMid(side,u)}}
// 이번 턴에 따로 출격하는지. 탄 유닛은 마차와 함께 나가고, 빈 마차는 나가지 않음
const goesOut=(P,r)=>UNITS[r.kind].cargo?ridersOf(P,r).length>0:!wagonOf(P,r);
// 본부에서 길을 따라 잰 거리와, 그 거리의 자리
const wagonDeep=(side,l,p)=>side?len(l)-project(l,p):project(l,p);
const dropPoint=(side,l,s)=>point(l,side?len(l)-s:s);
// p를 눌렀을 때의 하차 지점. 길에서 벗어났거나, 배치 범위 안이거나, 적 본부에 너무 가까우면 null
function dropAt(side,w,p){
 const{edge}=UNITS.wagon.cargo;if(!w||w.lane===null||!UNITS[w.kind].cargo||near(w.lane,p).d>ROAD_W*laneK(w.lane)+25)return null;
 const s=wagonDeep(side,w.lane,p);return s<=UNIT_S[1]+20||dist(dropPoint(side,w.lane,s),S.p[1-side].base)<=edge?null:s;
}
// 하차 지점을 정함. 이미 정한 곳 근처를 다시 누르면 지움
function setDrop(side,w,p){
 if(locked()||S.over||S.waiting||!S.p[side].roster.includes(w))return false;const s=dropAt(side,w,p);if(s===null)return false;
 w.drop=w.drop&&Math.abs(w.drop-s)<30?0:s;return true;
}
const loadUp=(P,r,u)=>Object.assign(u,{cargo:ridersOf(P,r).map(o=>({kind:o.kind,items:o.items||[]})),drop:r.drop||0});
// 달리는 마차를 눌러 바로 내리게 함
const canUnload=(side,u)=>!!u&&S.phase=='round'&&!S.over&&!S.waiting&&S.units.includes(u)&&u.side===side&&u.hp>0&&!!u.cargo&&!stopped(u);
function unload(side,u){if(!canUnload(side,u))return false;u.out=true;return true}
// 적 유닛은 지나치고, 하차 지점이나 적 본부 앞의 한계선에 닿거나 적 설치물에 막히면 내림
function wagonWalk(u,towers,dt){
 const dir=u.side?-1:1,base=S.p[1-u.side].base;if(u.out)return;
 const stuck=towers.some(w=>w.dir&&w.hp>0&&!w.build&&w.side!==u.side&&w.lane===u.lane&&along(w,u)*dir<0&&gapTo(u,w)<=4);
 if(stuck||u.drop&&wagonDeep(u.side,u.lane,u)>=u.drop||dist(u,base)<=UNITS.wagon.cargo.edge){u.out=true;return}
 walk(u,nextSpot(u,dir)||base,dt);
}
// 내리는 마차는 전장에서 사라지고(죽은 것이 아님), 부서진 마차에서는 병사가 다친 채 기절해서 나옴
function wagonStep(){
 const gone=[];
 for(const w of S.units.filter(u=>u.cargo&&(u.out||u.hp<=0))){
  const broke=w.hp<=0,{hp,stun}=UNITS.wagon.cargo,{dir}=onLane(w.lane,w),n=w.cargo.length;
  w.cargo.forEach((c,i)=>{const o=(i-(n-1)/2)*24;sortie(w.side,c.kind,w.lane,w.x-dir.y*o,w.y+dir.x*o,c.items);const u=S.units.at(-1);u.raid=true;if(broke){u.hp=u.max*hp;u.stun=stun}});
  w.cargo=null;note(w,broke?'마차가 부서졌다!':'하차!',broke?'#ff9d8a':'#ffe08a');S.fx.push({side:w.side,x:w.x,y:w.y,r:w.r+24,life:.5,line:'#ffe08a',fill:'#ffe08a44'});
  if(!broke)gone.push(w);
 }
 if(gone.length){S.units=S.units.filter(u=>!gone.includes(u));for(const w of gone)w.hp=0} // 체력을 0으로 해 이 마차를 겨누던 것이 멈추게 함
}
// 마차에서 내린 병사가 먼저 노릴 건물. 앞을 막은 적 설치물이 있으면 그것부터. 가까이에 건물이 없으면 그때부터 평소처럼 싸움
function raidOf(u,towers){
 if(!u.raid||u.whirl>0)return null;if(u.stand){u.raid=false;return null}
 const dir=u.side?-1:1;let tg=null,best=1e9;
 for(const t of towers){if(t.side===u.side||t.lane!==u.lane||t.hp<=0||t.dir)continue;const d=gapTo(u,t);if(d<best&&d<=UNITS.wagon.cargo.raid+reachMore(t)){best=d;tg=t}}
 if(!tg){u.raid=false;return null}
 return towers.filter(w=>w.dir&&w.hp>0&&!w.build&&w.side!==u.side&&w.lane===u.lane&&along(w,u)*dir<0&&along(w,tg)*dir>0).sort((a,b)=>gapTo(u,a)-gapTo(u,b))[0]||tg;
}
// AI: 윗길의 마차에 근접 유닛을 채움. 다른 유닛이 너무 줄지 않게 유닛의 1/3까지만. 본 적 건물이 있으면 그 앞에서 내림
function aiLoad(){
 const P=S.p[1],w=P.roster.find(u=>UNITS[u.kind].cargo);if(!w||locked())return;if(w.lane===null)aiPlace(w,0);if(w.lane===null)return;
 const room=Math.min(UNITS.wagon.cargo.most,Math.floor(P.roster.length/3))-ridersOf(P,w).length;
 P.roster.filter(u=>canRide(u.kind)&&!u.ride&&u.lane!==null&&u.lane!==S.mind.lone&&['inf','heavyinf','knight'].includes(u.kind)).sort((a,b)=>atkOf(b)-atkOf(a)).slice(0,Math.max(0,room)).forEach(u=>board(1,u,w));
 const seen=Object.values(S.mind.towers).filter(t=>t.lane===w.lane&&!BUILDINGS[t.kind].wall&&t.x!==undefined).map(t=>dropAt(1,w,onLane(w.lane,t))).filter(s=>s!==null);
 w.drop=seen.length?Math.max(UNIT_S[1]+21,Math.min(...seen)-40):0;
}

// ---- 그리기와 누르기 (화면 좌표) ----
const rideSize=()=>(WIDE?17:11)*Math.max(.8,Math.min(1.5,mk));
// 배치한 마차 위의 빈자리와 탄 병사 아이콘의 자리
function rideSlots(w){const p=scr(w.x,w.y,HEAD.wagon*unitSize()),s=rideSize();return[...Array(UNITS.wagon.cargo.most)].map((_,i)=>({x:p.x+(i-1)*s*1.4,y:p.y-s*.9}))}
const myWagons=()=>locked()||S.over||S.waiting?[]:S.p[0].roster.filter(u=>UNITS[u.kind].cargo&&u.lane!==null);
// 화면 위치 q에 있는 탄 병사
function riderAt(q){for(const w of myWagons()){const at=rideSlots(w),list=ridersOf(S.p[0],w);for(let i=0;i<list.length;i++)if(Math.hypot(at[i].x-q.x,at[i].y-q.y)<=rideSize()*.75)return list[i]}return null}
const overWagon=(u,q)=>[scr(u.x,u.y),scr(u.x,u.y,HEAD.wagon*.5*unitSize())].some(p=>Math.hypot(p.x-q.x,p.y-q.y)<=22*Math.max(1,mk));
const wagonAt=q=>myWagons().find(w=>overWagon(w,q))||null; // 태울 마차
const runnerAt=q=>S.units.find(u=>canUnload(0,u)&&overWagon(u,q))||null; // 누르면 내릴, 달리는 내 마차
function drawFlagAt(p,col){const a=scr(p.x,p.y),b=scr(p.x,p.y,1.1),h=a.y-b.y;g.strokeStyle='#5a3d2b';g.lineWidth=WIDE?3:2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x+h*.6,b.y+h*.2);g.lineTo(b.x,b.y+h*.42);g.fill()}
function drawWagons(){
 const held=drag&&drag.item?drag:sel,w=held&&held.item&&UNITS[held.type]?.cargo?held.item:null,q=mouse&&local(mouse);
 const label=(t,x,y,col='#ffe08a')=>{g.font='bold '+12*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,x,y);text(t,x,y,12,col)};
 for(const o of myWagons()){
  const riders=ridersOf(S.p[0],o),s=rideSize();
  if(!(drag&&drag.moved&&drag.item===o))rideSlots(o).forEach((p,i)=>{const u=riders[i];if(u&&!(drag&&drag.moved&&drag.item===u))gearIcon(u.kind,p.x,p.y,s);else{g.fillStyle='#14181f99';g.strokeStyle='#ffffff88';g.lineWidth=1.5;g.beginPath();g.arc(p.x,p.y,s*.62,0,7);g.fill();g.stroke()}});
  if(held&&held.item&&held.item!==o&&canRide(held.type)&&riders.length<UNITS.wagon.cargo.most)ring(o.x,o.y,26,'#8dffa0','#4fdc6a44'); // 태울 수 있는 마차
  if(o.drop){const p=dropPoint(0,o.lane,o.drop);ring(p.x,p.y,22,'#ffe08a','#ffe08a33');drawFlagAt(p,'#4da3ff')}
 }
 if(w&&w.lane!==null){ // 하차 지점을 고르는 동안: 한계선과, 놓일 자리
  const at=drag&&drag.moved?drag.at:mouse&&pos(mouse),E=S.p[1].base,s=at?dropAt(0,w,at):null;ring(E.x,E.y,UNITS.wagon.cargo.edge,'#ff8d7a');
  if(s!==null){const p=dropPoint(0,w.lane,s),c=scr(p.x,p.y,1.1);ring(p.x,p.y,22,'#ffffff','#ffe08a55');drawFlagAt(p,'#8dffa0');label('하차 지점',c.x,c.y-12)}}
 const hot=q&&!drag&&!aim&&!sel&&!lasso&&!pan?runnerAt(q):null;
 for(const u of S.units)if(u.cargo&&!u.side&&u.hp>0){const p=scr(u.x,u.y,headOf(u));if(u===hot)ring(u.x,u.y,u.r+12,'#ffffff','#ffe08a55');label(u===hot?'눌러서 하차':'병사 '+u.cargo.length,p.x,p.y-(WIDE?18:10))}
}
