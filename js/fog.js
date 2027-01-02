// 전장의 안개: 한쪽 진영이 볼 수 있는 원들과 시야 판정
// 1, 2라운드의 마지막 턴에 유닛이 모두 죽은 진영은 상대 유닛의 시야도 함께 봄 (라운드가 끝날 때까지 지켜볼 수 있게)
const wiped=side=>locked()&&!S.units.some(u=>u.side==side&&u.hp>0&&!isOrb(u)&&!isHawk(u))&&![...S.drops,...S.hurls].some(f=>f.side===side); // 떠 있는 꿈꾸는 별은 살아 있는 것. 관측 구체는 세지 않음
function eyes(side){
 const P=S.p[side],all=wiped(side);
 return[{x:P.base.x,y:P.base.y,v:VISION.base},
  ...(S.turret.owner===side&&!(S.turret.wait>0)?[{x:OUTPOST.x,y:OUTPOST.y,v:OUTPOST.sight}]:[]),
  ...P.towers.filter(t=>t.lane!==null).map(t=>({x:t.x,y:t.y,v:t.converted?SPELLS.convert.sight:VISION.building+reachMore(t)})),
  ...S.units.filter(u=>(u.side==side||all&&!isOrb(u))&&u.hp>0).map(u=>({x:u.x,y:u.y,v:sightOf(u)})),
  ...S.sights.filter(z=>z.side===side).map(z=>({x:z.x,y:z.y,v:z.r}))];
}
const sightOf=u=>isOrb(u)?SPELLS.stargaze.r:!u.phantom&&UNITS[u.kind].sight||VISION.unit; // 환영은 보통 유닛만큼만 봄
// 척후병이 찾은 적 건물(설치물 제외). P.spied: {id, kind, x, y}. 라운드가 끝나면 지워짐
// 부서지거나 팔린 건물의 표시는, 그 자리가 다시 시야에 들어와야 사라짐 (안개 속의 일을 알려 주지 않게)
function spyStep(){
 for(const side of[0,1]){
  const P=S.p[side],foes=S.p[1-side].towers,eye=S.units.filter(u=>u.side===side&&u.hp>0&&!u.phantom&&UNITS[u.kind].sight);
  if(P.spied.length&&P.spied.some(e=>!foes.some(t=>t.id===e.id))){const list=eyes(side);P.spied=P.spied.filter(e=>foes.some(t=>t.id===e.id)||!seenBy(list,e))}
  if(eye.length)for(const t of foes){
   if(t.lane===null||t.hp<=0||BUILDINGS[t.kind].wall||BUILDINGS[t.kind].outpost||P.spied.some(e=>e.id===t.id)||!eye.some(u=>dist(u,t)<=sightOf(u)))continue;
   const h=homeOf(t);P.spied.push({id:t.id,kind:t.kind,x:h.x,y:h.y});S.fx.push({side,x:h.x,y:h.y,text:'발견: '+nameOf(t.kind,1-side),col:SPY_COL,life:1});questStep(side,(g,n)=>g.type=='spy'?n+1:n);
  }
 }
}
const SPY_COL='#ffd166';
// 적 공중 유닛(공중부양 빗자루·그물로 추락한 상태 포함)을 시야에서 처음 발견하면 P.sawAir를 켜 '대공 경계' 칙령을 시작함
function airSpot(){
 for(const side of[0,1]){
  const P=S.p[side];if(P.sawAir)continue;
  const foes=S.units.filter(u=>u.side!==side&&u.hp>0&&flyer(u));if(!foes.length)continue;
  const list=eyes(side);if(foes.some(u=>seenBy(list,u))){P.sawAir=true;autoQuest(side)}
 }
}
// '적진 정찰'을 완료한 진영이 표시한 건물이면 받는 피해가 늘어남
const spyHit=t=>{const P=S.p[1-t.side];return P&&P.quests.recon?.done&&P.spied.some(e=>e.id===t.id)?1+QUESTS.recon.mark:1};
// 은신한 유닛은 시야 안이어도 보이지 않고, 사냥감이나 상자·알을 운반 중인 유닛은 안개 속이어도 보임. 상대의 것인지는 부르는 쪽에서 먼저 확인함
const seenBy=(list,o)=>!(o.veil>0)&&(o.prey>0||!!o.chest||list.some(e=>dist(e,o)<=e.v));
// 지점 시야 판정: 시야 안이거나, 반경 r 안에 적 운반병이 있으면 주문 저격 허용
const seenSpot=(side,at,r=0)=>seenBy(eyes(side),at)||r>0&&S.units.some(u=>u.side!==side&&u.hp>0&&u.chest&&dist(u,at)<=r+u.r);
// 지난 SPELLS.firewall.lit초 동안의 시야(S.lit)를 LIT_GAP초마다 기록해, 한 곳이 그동안 계속 보였는지 판정. 준비 시간의 시야도 셈
const LIT_GAP=.25,LIT_N=Math.ceil(SPELLS.firewall.lit/LIT_GAP)+1;
function watchLit(dt){
 S.litWait-=dt;if(S.litWait>1e-6)return;S.litWait+=LIT_GAP;
 S.lit.forEach((q,side)=>{q.push(eyes(side));if(q.length>LIT_N)q.shift()});
}
const litLong=(side,o)=>S.lit[side].length>=LIT_N&&seenBy(eyes(side),o)&&S.lit[side].every(list=>seenBy(list,o));
// AI도 안개의 영향을 받음: 실제로 본 상대의 유닛, 건물, 영역만 기억함(S.mind, ai.js)
function aiWatch(list){
 {const fly=S.units.filter(u=>u.side===0&&u.hp>0&&flyer(u)&&!isOrb(u)&&!isHawk(u)&&seenBy(list,u)),n=l=>fly.filter(u=>u.lane===l).length;if(fly.length>=S.mind.wings[0]&&fly.length){S.mind.wings[0]=fly.length;S.mind.wingLane=warLanes().sort((a,b)=>n(b)-n(a))[0]}}
 const M=S.mind;
 for(const u of S.units)if(u.side==0&&u.hp>0&&!u.spotted&&!u.turned&&!isOrb(u)&&seenBy(list,u)){u.spotted=true;const n=M.seen[u.lane];n[u.kind]=(n[u.kind]||0)+1/bodiesOf(u.kind);if(gearOf(u,'air'))M.sky+=worth(u.kind)}
 for(const id in M.towers)if(seenBy(list,M.towers[id]))delete M.towers[id]; // 보이는 곳은 새로 셈 (부서졌거나 옮긴 건물을 잊음)
 for(const t of S.p[0].towers)if(t.lane!==null&&t.hp>0&&seenBy(list,t))M.towers[t.id]={kind:t.kind,lane:t.lane,x:t.x,y:t.y};
 if(!M.fields)M.fields=[...S.hells,...S.sanctums,...S.falls].some(z=>z.side===0&&!z.tg&&!z.lava&&seenBy(list,z));
}
