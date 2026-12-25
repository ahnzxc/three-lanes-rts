// 전장의 안개: 한쪽 진영이 볼 수 있는 원들과 시야 판정
// 1, 2라운드의 마지막 턴에 유닛이 모두 죽은 진영은 상대 유닛의 시야도 함께 봄 (라운드가 끝날 때까지 지켜볼 수 있게)
const wiped=side=>locked()&&!S.units.some(u=>u.side==side&&u.hp>0);
function eyes(side){
 const P=S.p[side],all=wiped(side);
 return[{x:P.base.x,y:P.base.y,v:VISION.base},
  ...P.towers.filter(t=>t.lane!==null).map(t=>({x:t.x,y:t.y,v:BUILDINGS[t.kind].sight||VISION.building})),
  ...S.units.filter(u=>(all||u.side==side)&&u.hp>0).map(u=>({x:u.x,y:u.y,v:UNITS[u.kind].sight||VISION.unit}))];
}
const seenBy=(list,o)=>list.some(e=>dist(e,o)<=e.v);
// AI도 안개의 영향을 받음: 실제로 본 상대의 유닛, 건물, 영역만 기억함(S.mind, ai.js)
function aiWatch(list){
 const M=S.mind;
 for(const u of S.units)if(u.side==0&&u.hp>0&&!u.spotted&&seenBy(list,u)){u.spotted=true;const n=M.seen[u.lane];n[u.kind]=(n[u.kind]||0)+1}
 for(const id in M.towers)if(seenBy(list,M.towers[id]))delete M.towers[id]; // 보이는 곳은 새로 셈 (부서졌거나 옮긴 건물을 잊음)
 for(const t of S.p[0].towers)if(t.lane!==null&&t.hp>0&&seenBy(list,t))M.towers[t.id]={kind:t.kind,lane:t.lane,x:t.x,y:t.y};
 if(!M.fields)M.fields=[...S.hells,...S.sanctums,...S.zones,...S.falls].some(z=>z.side===0&&!z.tg&&seenBy(list,z));
}
