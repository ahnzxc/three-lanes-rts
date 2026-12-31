// 왕국의 후반 수성: '최선의 공격은 방어' 칙령의 재건, 공성탑의 일제 포격, 왕립 거포. 수치는 config.js의 QUESTS.bulwark, UNITS.siegetower, BUILDINGS.bombard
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
// ---- 떨어지고 있는 포탄 (S.shells) ----
// 공성탑의 포탄 {u, x, y, r, dmg, t}: r 안(중심 사이 거리)의 적 구조물과 본부에 피해. 왕립 거포의 포탄 {b, id, x, y, dmg, t}: 쏜 순간에 겨눈 건물 하나에만 피해
// 공성탑: 겨눈 것을 가운데로, 길을 따라 한 줄로 포탄을 떨어뜨림. 쏜 뒤에 공성탑이 쓰러져도 포탄은 떨어짐
function volley(u,tg){
 const v=UNITS[u.kind].volley,{dir}=onLane(u.lane,tg),dmg=atkOf(u);
 for(let i=0;i<v.n;i++){const o=(i-(v.n-1)/2)*v.gap,x=tg.x+dir.x*o,y=tg.y+dir.y*o;
  S.shells.push({u,side:u.side,x,y,r:v.r,dmg,t:v.fall});S.fx.push({id:newId(),lob:v.fall,r:v.r,n:i,side:u.side,x,y,tx:u.x,ty:u.y,life:v.fall})}
 u.cd=UNITS[u.kind].cd;avenge(u,tg);
}
// 왕립 거포: 척후병이 표시한 적 건물 중 가장 가까운 것을 쏨. 안개 속에서 이미 사라진 건물이어도 표시가 남아 있으면 쏘고, 떨어진 뒤에 표시를 지움
function bombStep(towers,dt){
 for(const b of towers){const g=BUILDINGS[b.kind].bomb;if(!g||!built(b)||b.numb>0)continue;
  b.cd=Math.max(0,b.cd-dt*towerRate(b));if(b.cd>1e-6)continue;
  const e=S.p[b.side].spied.filter(e=>dist(e,b)<=rangeOf(b)).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(!e){b.aim=null;continue}
  b.cd=g.every;b.aim={x:e.x,y:e.y,hp:1};S.shells.push({b,side:b.side,id:e.id,x:e.x,y:e.y,dmg:g.dmg,t:g.fall});
  // 쏜 자리와 떨어질 자리의 이펙트를 나눔: 상대는 맞을 건물만 보이고, 거포가 어디 있는지는 시야 안일 때만 알 수 있음
  S.fx.push({id:newId(),muzzle:.9,side:b.side,x:b.x,y:b.y,life:.9,a:Math.atan2(e.y-b.y,e.x-b.x)},{id:newId(),drop:g.fall,side:b.side,x:e.x,y:e.y,life:g.fall});
 }
}
function shellStep(dt){
 for(const s of S.shells){s.t-=dt;if(s.t>1e-6)continue;
  const foe=S.p[1-s.side],big=!!s.b;
  S.fx.push({boom:true,x:s.x,y:s.y,r:big?52:s.r,life:.6,side:s.side},{id:newId(),clash:'blast',res:'hit',w:big?1.5:1,a:0,to:0,side:s.side,x:s.x,y:s.y,life:.3,full:.3});
  if(big){const t=foe.towers.find(t=>t.id===s.id&&t.hp>0);
   if(t)shot(s.b,t,s.dmg,false,'',{x:t.x,y:t.y-1});else S.p[s.side].spied=S.p[s.side].spied.filter(e=>e.id!==s.id);continue}
  for(const t of[...foe.towers.filter(t=>t.lane!==null),foe.base])if(t.hp>0&&dist(t,s)<=s.r)strike(s.u,t,s.dmg,power(),false,true,'',{x:s.x,y:s.y-1});
 }
 S.shells=S.shells.filter(s=>s.t>1e-6);
}
