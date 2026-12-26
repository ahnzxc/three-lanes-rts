// 전장의 안개: 한쪽 진영이 볼 수 있는 원들과 시야 판정
// 1, 2라운드의 마지막 턴에 유닛이 모두 죽은 진영은 상대 유닛의 시야도 함께 봄 (라운드가 끝날 때까지 지켜볼 수 있게)
const wiped=side=>locked()&&!S.units.some(u=>u.side==side&&u.hp>0);
function eyes(side){
 const P=S.p[side],all=wiped(side);
 return[{x:P.base.x,y:P.base.y,v:VISION.base},
  ...P.towers.filter(t=>t.lane!==null).map(t=>({x:t.x,y:t.y,v:BUILDINGS[t.kind].sight||VISION.building})),
  ...S.units.filter(u=>(all||u.side==side)&&u.hp>0).map(u=>({x:u.x,y:u.y,v:UNITS[u.kind].sight||VISION.unit}))];
}
// 은신한 유닛은 시야 안이어도 보이지 않고, 사냥감으로 표시된 유닛은 안개 속이어도 보임 (hunt.js). 상대의 것인지는 부르는 쪽에서 먼저 확인함
const seenBy=(list,o)=>!(o.veil>0)&&(o.prey>0||list.some(e=>dist(e,o)<=e.v));
// 지난 SPELLS.firewall.lit초 동안의 시야(S.lit)를 LIT_GAP초마다 기록해, 한 곳이 그동안 계속 보였는지 판정. 준비 시간의 시야도 셈
const LIT_GAP=.25,LIT_N=Math.ceil(SPELLS.firewall.lit/LIT_GAP)+1;
function watchLit(dt){
 S.litWait-=dt;if(S.litWait>1e-6)return;S.litWait+=LIT_GAP;
 S.lit.forEach((q,side)=>{q.push(eyes(side));if(q.length>LIT_N)q.shift()});
}
const litLong=(side,o)=>S.lit[side].length>=LIT_N&&seenBy(eyes(side),o)&&S.lit[side].every(list=>seenBy(list,o));
// AI도 안개의 영향을 받음: 실제로 본 상대의 유닛, 건물, 영역만 기억함(S.mind, ai.js)
function aiWatch(list){
 const M=S.mind;
 for(const u of S.units)if(u.side==0&&u.hp>0&&!u.spotted&&seenBy(list,u)){u.spotted=true;const n=M.seen[u.lane];n[u.kind]=(n[u.kind]||0)+1/(UNITS[u.kind].pack||1);if(gearOf(u,'air'))M.sky+=worth(u.kind)}
 for(const id in M.towers)if(seenBy(list,M.towers[id]))delete M.towers[id]; // 보이는 곳은 새로 셈 (부서졌거나 옮긴 건물을 잊음)
 for(const t of S.p[0].towers)if(t.lane!==null&&t.hp>0&&seenBy(list,t))M.towers[t.id]={kind:t.kind,lane:t.lane,x:t.x,y:t.y};
 if(!M.fields)M.fields=[...S.hells,...S.sanctums,...S.zones,...S.falls].some(z=>z.side===0&&!z.tg&&seenBy(list,z));
}
