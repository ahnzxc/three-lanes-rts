// 왕국의 후반 수성: '최선의 공격은 방어' 칙령의 재건, 공성탑의 일제 포격, 천둥포. 수치는 config.js의 QUESTS.bulwark, UNITS.siegetower, BUILDINGS.bombard
// ---- 본부가 이번 게임에서 얻은 체력 (S.p[side].grown): 공병대 기지로 늘어난 것과 실제로 회복한 것의 합. 그 일부(UNITS의 grown)가 공성탑의 체력에 더해짐 ----
// 본부의 체력을 늘리거나 회복하는 것을 새로 만들면 부를 것 (healBase를 거치면 저절로 불림)
function grow(side,n){
 if(!(n>0))return;S.p[side].grown+=n;
 for(const u of S.units)if(u.side===side&&UNITS[u.kind].grown&&u.hp>0&&!u.phantom){const k=n*UNITS[u.kind].grown*(1+gearOf(u,'hp'));u.max+=k;u.hp+=k} // 이미 출격한 공성탑도 바로 튼튼해짐
}
// ---- 부서진 구조물 되살리기 ('용의 허물'도 함께 씀) ----
// o: S.p[side].fallen에 적힌 것 {kind, lane, x, y, dir}. rate: 되살아날 때의 체력 비율
function revive(side,o,rate){
 const P=S.p[side],t=newBuilding(o.kind,side);P.fallen=P.fallen.filter(f=>f!==o);
 Object.assign(t,{lane:o.lane,x:o.x,y:o.y,hp:t.max*rate},o.dir?{dir:o.dir}:{});P.towers.push(t);
 S.fx.push({side,x:t.x,y:t.y,r:46,life:1,line:'#8df09a',fill:'#8df09a55'});checkPlans(side);return t;
}
// 재건: 매 턴 시작에, 이번 라운드에 부서진 것 중 가장 비싼 하나를 되살림. 그 자리에 다른 것이 놓였으면 그다음으로 비싼 것
function rebuildTurn(side){
 const P=S.p[side];if(!P.quests.bulwark?.done)return;
 const free=o=>!P.towers.some(t=>t.lane!==null&&!!t.dir===!!o.dir&&(!o.dir||t.lane===o.lane)&&dist(homeOf(t),o)<(o.dir?30:TOWER_GAP-1));
 const o=[...P.fallen].sort((a,b)=>COST[b.kind]-COST[a.kind]).find(free);if(!o)return;
 note(revive(side,o,QUESTS.bulwark.rebuild),'재건!','#8df09a');tell(side,`재건: 부서진 ${josa(BUILDINGS[o.kind].name,'이','가')} 되살아났습니다.`);
}
// ---- 라운드 종료 회복과 준비 시간의 복구 (MEND). 설치물과 걷는 요새는 제외 ----
function healTowers(P){for(const t of P.towers)if(!BUILDINGS[t.kind].wall&&!t.march&&t.hp>0&&t.hp<t.max)t.hp+=(t.max-t.hp)*MEND.heal}
// S.p[side].ruins: 방금 끝난 라운드에 부서진 건물 [{id, kind, lane, x, y}]. 다음 라운드가 시작되면 사라짐. 초토화, 제물, 개종된 건물은 P.fallen에 들어가지 않아 저절로 빠짐
function markRuins(P){P.ruins=S.learn?[]:P.fallen.filter(o=>!BUILDINGS[o.kind].wall).map(o=>({id:newId(),kind:o.kind,lane:o.lane,x:o.x,y:o.y}))}
const ruinPrice=o=>Math.round(COST[o.kind]*MEND.price);
// 지금 복구할 수 없는 까닭, 할 수 있으면 ''
function ruinNo(side,o){
 const P=S.p[side];if(S.phase!='prep'||S.over||S.waiting||!P.ruins.includes(o))return'준비 시간에만 복구할 수 있습니다.';
 if(soldOut(P,o.kind))return nameOf(o.kind)+': 더 지을 수 없습니다.';
 if(!towerAt({kind:o.kind,side},o))return'그 자리에 다른 건물이 있거나 이 길에 더 지을 수 없어 복구할 수 없습니다.';
 return P.gold<ruinPrice(o)?`복구하려면 ${ruinPrice(o)}골드가 필요합니다.`:'';
}
// 체력이 가득 찬 새 건물로 되살림. 쌓인 중첩과 세관의 강화는 돌아오지 않음. remade: 복구한 가격. 판매 가격의 기준이 되어, 복구한 뒤 비싸게 팔 수 없음
function mendRuin(side,id){
 const P=S.p[side],o=P.ruins.find(o=>o.id===id);if(!o)return false;const no=ruinNo(side,o);if(no){tell(side,no);return false}
 const had=Object.keys(P.quests),n=ruinPrice(o),t=newBuilding(o.kind,side);P.gold-=n;P.ruins=P.ruins.filter(q=>q!==o);
 Object.assign(t,{lane:o.lane,x:o.x,y:o.y,remade:n});P.towers.push(t);
 let kept=false;if(BUILDINGS[t.kind].ward){t.ward=P.towers.find(w=>w.kind=='barrier'&&w.lane===t.lane&&w.hp>0&&!P.towers.some(q=>q.ward===w)&&dist(w,wardSpot(side,t.lane,t))<30)||null;kept=!!t.ward;if(!t.ward)setWard(t)} // 결계석이 부서진 뒤 남은 결계가 있으면 이어받음
 S.fx.push({side,x:t.x,y:t.y,r:46,life:1,line:'#8df09a',fill:'#8df09a55'});checkPlans(side);
 logTrade(P,{buy:true,kind:t.kind,gold:n,o:t,had,ruin:o,kept});tell(side,`${josa(nameOf(t.kind),'을','를')} 복구했습니다: -${n}골드`);return true;
}
// ---- 떨어지고 있는 포탄 (S.shells) ----
// 공성탑의 포탄 {u, x, y, r, dmg, t}: r 안(중심 사이 거리)의 적 구조물과 본부에 피해. 왕립 거포의 포탄 {b, id, x, y, dmg, t}: 쏜 순간에 겨눈 건물 하나에만 피해
// 공성탑: 겨눈 것을 가운데로, 길을 따라 한 줄로 포탄을 떨어뜨림. 쏜 뒤에 공성탑이 쓰러져도 포탄은 떨어짐
function volley(u,tg){
 const v=UNITS[u.kind].volley,{dir}=onLane(u.lane,tg),dmg=atkOf(u);
 for(let i=0;i<v.n;i++){const o=(i-(v.n-1)/2)*v.gap,x=tg.x+dir.x*o,y=tg.y+dir.y*o;
  S.shells.push({u,side:u.side,x,y,r:v.r,dmg,t:v.fall});S.fx.push({id:newId(),lob:v.fall,r:v.r,n:i,side:u.side,x,y,tx:u.x,ty:u.y,life:v.fall})}
 u.cd=UNITS[u.kind].cd;gainEnergy(u);avenge(u,tg);
}
// 공성탑의 스킬 '과열 포격': 가까이 있고 지금 보이는 적 건물마다 포탄 하나. 솟았다가(rise) 건물 바로 위에서 떨어짐(fall). 보이는 건물이 없으면 에너지가 가득 찬 채로 기다림
// 포탄은 겨눈 건물 하나에만 피해를 주고, 그 전에 건물이 사라지면 헛되이 떨어짐. 공성탑이 쓰러져도 떨어짐
function overheat(u,s){
 const near=S.p[1-u.side].towers.filter(t=>t.lane!==null&&t.hp>0&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&gapTo(u,t)<=s.seek);if(!near.length)return false;
 const see=eyes(u.side),list=near.filter(t=>seenBy(see,t));if(!list.length||tripped(u))return false;
 const time=s.rise+s.fall,dmg=skillDmg(u,UNITS[u.kind].atk*s.rate);
 for(const t of list){S.shells.push({hot:t,side:u.side,x:t.x,y:t.y,r:0,dmg,t:time});S.fx.push({id:newId(),plunge:s.fall,r:t.r+14,side:u.side,x:t.x,y:t.y,life:time,full:time})}
 note(u,'과열 포격!','#ff9d5a');return castFx(u,'overheat',{n:list.length});
}
// 천둥포: 사거리 무제한. every초에 걸쳐 에너지(t.charge)를 충전해 가득 차면 발사.
// 우선순위: ① 척후병이 표시한 적 건물(고가 우선) ② 시야 안의 적 건물/설치물(고가 우선) ③ 락온된 적 본부 ④ 시야 안의 적 유닛 밀집 지점
function pickBombTarget(side,g){
 const P=S.p[side],foe=S.p[1-side],see=eyes(side),sr=g.splash;
 const spied=[...P.spied].sort((a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0));
 if(spied.length)return{x:spied[0].x,y:spied[0].y,id:spied[0].id,spied:true};
 const towers=foe.towers.filter(t=>t.lane!==null&&t.hp>0&&seenBy(see,t)).sort((a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0));
 if(towers.length)return{x:towers[0].x,y:towers[0].y,id:towers[0].id,spied:false};
 if(P.lock.on)return{x:foe.base.x,y:foe.base.y,id:null,spied:false,base:true};
 const units=S.units.filter(u=>u.side!==side&&u.hp>0&&!isOrb(u)&&seenBy(see,u));
 if(!units.length)return null;
 let best=null,cnt=0;
 for(const u of units){const n=units.filter(v=>dist(u,v)<=sr).length;if(n>cnt){cnt=n;best=u}}
 return best?{x:best.x,y:best.y,id:null,spied:false}:null;
}
// 천둥포의 본부 락온. P.lock: {on, t}. t는 락온 전이면 끊기지 않고 보인 시간, 락온 뒤면 이어서 보이지 않은 시간. 한 순간이라도 끊기면 0부터
// 완성된 천둥포가 없으면 세지 않고, 락온도 바로 풀림
const newLock=()=>({on:false,t:0});
function lockStep(towers,dt){
 const L=BUILDINGS.bombard.bomb.lock;
 for(const side of[0,1]){
  const P=S.p[side],base=S.p[1-side].base,k=P.lock;
  if(!towers.some(b=>b.side===side&&BUILDINGS[b.kind].bomb&&built(b))){if(k.on||k.t)P.lock=newLock();continue}
  const seen=seenBy(eyes(side),base);k.t=seen===k.on?0:k.t+dt;
  if(k.t<(k.on?L.off:L.on)-1e-6)continue;
  k.on=!k.on;k.t=0;
  tell(side,k.on?'천둥포가 적 본부를 락온했습니다.':'시야를 잃어 적 본부의 락온이 풀렸습니다.');if(k.on)tell(1-side,'상대의 천둥포가 우리 본부를 락온했습니다.');
 }
}
function bombStep(towers,dt){
 lockStep(towers,dt);
 for(const b of towers){const g=BUILDINGS[b.kind].bomb;if(!g||!built(b)||b.numb>0)continue;
  b.charge=Math.min(ENERGY.max,(b.charge||0)+dt*towerRate(b)*(ENERGY.max/g.every)*leadEnergyMul(b));
  if(b.charge<ENERGY.max-1e-6)continue;
  const tg=pickBombTarget(b.side,g);if(!tg){b.aim=null;continue}
  b.charge=0;b.aim={x:tg.x,y:tg.y,hp:1};hawkCall(b,b.aim);
  S.shells.push({b,side:b.side,id:tg.id,spied:tg.spied,base:!!tg.base,x:tg.x,y:tg.y,r:g.splash,dmg:g.dmg,t:g.fall});
  // 쏜 자리와 떨어질 자리의 이펙트를 나눔: 상대는 맞을 지점만 보이고, 천둥포가 어디 있는지는 시야 안일 때만 알 수 있음
  S.fx.push({id:newId(),muzzle:.9,side:b.side,x:b.x,y:b.y,life:.9,a:Math.atan2(tg.y-b.y,tg.x-b.x)},{id:newId(),drop:g.fall,r:g.splash,side:b.side,x:tg.x,y:tg.y,life:g.fall});
 }
}
function mortarHits(b){
 const m=BUILDINGS[b.kind].mortar,min=m.min+reachMore(b),max=m.max+reachMore(b),see=eyes(b.side);
 const foes=[...S.units.filter(u=>u.side!==b.side&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&u.lane===b.lane&&!laneTruce(u.lane)),...S.p[1-b.side].towers.filter(t=>t.march&&t.hp>0&&t.lane===b.lane&&!laneTruce(t.lane))];
 return foes.filter(u=>seenBy(see,u)&&dist(b,u)>=min&&dist(b,u)<=max);
}
function mortarStep(towers,dt){
 for(const b of towers){
  const m=BUILDINGS[b.kind].mortar;if(!m||!built(b)||b.numb>0){b.blind=false;continue}
  const min=m.min+reachMore(b),max=m.max+reachMore(b);
  const blind=S.units.some(u=>u.side!==b.side&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&dist(b,u)<min)||S.p[1-b.side].towers.some(t=>t.march&&t.hp>0&&dist(b,t)<min);
  b.blind=blind;
  b.cd=Math.max(0,(b.cd||0)-dt*towerRate(b));
  if(blind||b.cd>1e-6||laneTruce(b.lane))continue;
  const list=mortarHits(b);if(!list.length){b.aim=null;continue}
  const[lo,hi]=m.fall,fall=(lo+Math.random()*(hi-lo))/(b.lane===1?1:SIDE_SPEED); // 걸어서 지나가는 적도 가끔 맞게 떨어지는 시간이 조금씩 다름. 옆길은 유닛이 빠른 만큼 빨리 떨어짐
  const best=list.map(u=>[list.filter(o=>dist(o,u)<=m.r).length,-dist(b,u),u]).sort((a,c)=>c[0]-a[0]||c[1]-a[1])[0][2];
  b.cd=m.every;b.aim={x:best.x,y:best.y,hp:1};hawkCall(b,best);
  S.shells.push({mortar:b,side:b.side,x:best.x,y:best.y,r:m.r,dmg:m.dmg,t:fall});
  S.fx.push({id:newId(),muzzle:.9,side:b.side,x:b.x,y:b.y,life:.9,a:Math.atan2(best.y-b.y,best.x-b.x)},{id:newId(),drop:fall,r:m.r,side:b.side,x:best.x,y:best.y,life:fall});
 }
}
function cloudStep(towers,dt){
 S.smokes=(S.smokes||[]).filter(k=>(k.life-=dt)>0);
 for(const b of towers){
  const c=BUILDINGS[b.kind].cloud;if(!c||!built(b)||b.numb>0)continue;
  b.charge=Math.min(ENERGY.max,(b.charge||0)+dt*towerRate(b)*(ENERGY.max/c.every)*leadEnergyMul(b));
  if(b.charge<ENERGY.max-1e-6||laneTruce(b.lane))continue;
  const see=eyes(b.side),counts=[0,1].map(i=>{
   const q=POSTS[i];if(laneTruce(q.lane))return 0;
   const mine=S.posts[i].owner===b.side;
   const foes=[...S.units.filter(u=>u.side!==b.side&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!(u.veil>0)&&dist(q,u)<=c.zone),...S.p[1-b.side].towers.filter(t=>t.march&&t.hp>0&&dist(q,t)<=c.zone)];
   return foes.filter(u=>mine||seenBy(see,u)).length;
  });
  if(!counts[0]&&!counts[1]){b.aim=null;continue}
  const pick=counts[0]>counts[1]?0:counts[1]>counts[0]?1:(b.lastPost===0?1:0);
  b.lastPost=pick;b.charge=0;const q=POSTS[pick],s0=project(q.lane,q),{dir}=onLane(q.lane,q);b.aim={x:q.x,y:q.y,hp:1};hawkCall(b,b.aim);
  const offs=[-75,-45,-15,15,45,75].sort(()=>Math.random()-.5),hit=new Set();
  const smokeLife=c.fall+c.gap*(c.n-1)+1;
  S.smokes.push({side:b.side,x:q.x,y:q.y,r:c.zone,life:smokeLife,full:smokeLife});
  S.fx.push({id:newId(),muzzle:.9,side:b.side,x:b.x,y:b.y,life:.9,a:Math.atan2(q.y-b.y,q.x-b.x)});
  offs.forEach((o,i)=>{
   const p=point(q.lane,s0+o),sideOff=q.lane===1?(i%2?c.side:-c.side):0;
   const x=p.x-dir.y*sideOff,y=p.y+dir.x*sideOff,t=c.fall+i*c.gap;
   S.shells.push({cloud:b,side:b.side,x,y,r:c.r,dmg:c.dmg,t,hit});
   S.fx.push({id:newId(),drop:t,r:c.r,side:b.side,x,y,life:t});
  });
 }
}
function shellStep(dt){
 for(const s of S.shells){s.t-=dt;if(s.t>1e-6)continue;
  if(riftShell(s))continue; // 뫼비우스 궤도기구 (mobius.js)
  if(s.rocket){rocketLand(s);continue} // 화차의 불화살 (netter.js)
  if(s.star){starLand(s);continue} // 천구 거상의 운석 (walkobs.js)
  if(s.mortar||s.cloud){
   const src=s.mortar||s.cloud,foe=S.p[1-s.side],r=s.r||60;
   S.fx.push({boom:true,x:s.x,y:s.y,r,side:s.side,flare:1,soot:1,life:.9,full:.9},{id:newId(),clash:'blast',res:'hit',w:1.2,a:0,to:0,side:s.side,x:s.x,y:s.y,life:.3,full:.3});
   const list=[...S.units.filter(u=>u.side!==s.side&&u.hp>0&&!airUnit(u)&&!isOrb(u)&&!laneTruce(u.lane)&&dist(u,s)<=r),...foe.towers.filter(t=>t.march&&t.hp>0&&!laneTruce(t.lane)&&dist(t,s)<=r)];
   for(const u of list){if(s.hit){if(s.hit.has(u.id))continue;s.hit.add(u.id)}shot(src,u,s.dmg,false,'',{x:s.x,y:s.y-1})}
   continue;
  }
  if(s.hot){ // 과열 포격
   S.fx.push({boom:true,x:s.x,y:s.y,r:34,side:s.side,flare:1,soot:1,life:.9,full:.9},{id:newId(),clash:'blast',res:'hit',w:1,a:0,to:0,side:s.side,x:s.x,y:s.y,life:.3,full:.3});
   if(S.p[1-s.side].towers.includes(s.hot)||S.units.includes(s.hot))scorch(s.hot,s.dmg,true,'',{k:'shell',from:{x:s.hot.x,y:s.hot.y-1},side:s.side});continue}
  const foe=S.p[1-s.side],big=!!s.b,r=s.r||52;
  S.fx.push({boom:true,x:s.x,y:s.y,r,side:s.side,flare:1,soot:1,life:.9,full:.9},{id:newId(),clash:'blast',res:'hit',w:big?1.5:1,a:0,to:0,side:s.side,x:s.x,y:s.y,life:.3,full:.3});
  if(big){
   talionRun(s.b,ctx=>{
    // 안개 속에서 이미 사라진 표시 건물은 떨어진 뒤 표시를 지움
    if(s.spied&&s.id!==null){const t=foe.towers.find(t=>t.id===s.id&&t.hp>0);if(!t)S.p[s.side].spied=S.p[s.side].spied.filter(e=>e.id!==s.id)}
    if(s.base&&foe.base.hp>0)shot(s.b,foe.base,s.dmg*BUILDINGS.bombard.bomb.lock.rate,false,'',{x:s.x,y:s.y-1}); // 락온해서 겨눈 본부. 옆에 떨어진 포탄은 본부에 닿지 않음
    for(const t of foe.towers)if(t.lane!==null&&t.hp>0&&dist(t,s)<=r)shot(s.b,t,s.dmg,false,'',{x:t.x,y:t.y-1});
    for(const u of S.units)if(u.side!==s.side&&u.hp>0&&!isOrb(u)&&dist(u,s)<=r)shot(s.b,u,s.dmg,false,'',{x:u.x,y:u.y-1});
    talionFlush(ctx,0);
   });
   continue;
  }
  for(const t of[...foe.towers.filter(t=>t.lane!==null),foe.base])if(t.hp>0&&dist(t,s)<=s.r)strike(s.u,t,s.dmg,power(),false,true,'',{x:s.x,y:s.y-1});
 }
 S.shells=S.shells.filter(s=>s.t>1e-6);
}
