// 시간을 달리는 학생(학회): 쓰러지면 다음 턴에 나올 자신을 미리 데려오고, 대신 다음 턴에는 출격하지 않음. 모이면 가속 오라. 수치는 UNITS.timestudent
// u.src: 출격한 몸이 나온 배치 유닛(roster)의 id, u.borrowed: 미리 온 몸. r.debt: 배치 유닛의 빚, r.want: 0이면 빌리지 않음. u.hurry: 가속 오라로 늘어난 공격 속도(0.3이면 +30%)
const STUDENT='timestudent',studentOf=()=>UNITS[STUDENT];
const isStudent=u=>!!UNITS[u.kind]?.borrow;
// 빚이 있으면 이번 턴은 쉬고 빚만 사라짐 (startTurn의 출격 직전)
function payDebt(r){if(!r.debt)return false;r.debt=false;return true}
// 쓰러진 학생의 자리에 새 몸. 철수(went)와 라운드 종료는 쓰러진 것이 아님
function borrowStep(){
 if(locked())return;
 for(const u of[...S.units]){
  if(u.hp>0||!u.src||u.borrowed||u.phantom||u.went||u.gone||!traitOf(u,'borrow'))continue;
  const r=S.p[u.side].roster.find(r=>r.id===u.src);if(!r||r.debt||r.want===0)continue;
  r.debt=true;sortie(u.side,u.kind,u.lane,u.x,u.y,r.items);Object.assign(S.units.at(-1),{src:r.id,borrowed:true,off:{...u.off},past:u.past});
  castRite('late',u.side,u.x,u.y,34);note(u,'지각이다!','#d9b8ff');
 }
}
const debtNo=()=>`빚이 있는 동안에는 팔거나 다른 길로 옮길 수 없습니다. 다음 턴을 쉬거나 라운드가 끝나면 풀립니다.`;
function setBorrow(side,r,v){if(!r||!S.p[side].roster.includes(r)||!isStudent(r))return false;r.want=v?1:0;return true}
// 가속 오라: 가까이 이어진 학생들의 무리마다 가운데에 하나. list는 학생들. 2명이 안 되는 무리는 제외
function hurryRings(list){
 const{link,sizes,per,most}=studentOf().hurry,left=new Set(list),out=[];
 for(const s of list){
  if(!left.delete(s))continue;const g=[s];
  for(const a of g)for(const b of[...left])if(b.side===a.side&&dist(a,b)<=link){left.delete(b);g.push(b)}
  if(g.length<2)continue;
  out.push({side:s.side,n:g.length,x:g.reduce((n,o)=>n+o.x,0)/g.length,y:g.reduce((n,o)=>n+o.y,0)/g.length,r:sizes[Math.min(g.length-2,sizes.length-1)],rate:Math.min(most,per*g.length)});
 }
 return out;
}
const hurryCrowd=()=>S.units.filter(u=>u.hp>0&&!(u.iso>0)&&traitOf(u,'hurry'));
// 무리의 학생 모두와, 그 밖에서 가장 비싼 아군 유닛 몇 기. 겹치면 큰 쪽만
function hurryStep(){
 for(const u of S.units)u.hurry=0;
 for(const z of hurryRings(hurryCrowd())){
  const inn=S.units.filter(u=>u.side===z.side&&u.hp>0&&dist(u,z)<=z.r+u.r),best=inn.filter(u=>!isStudent(u)&&(!u.phantom||u.atkPhantom)&&!isOrb(u)&&UNITS[u.kind].atk>0).sort((a,b)=>bodyCost(b.kind)-bodyCost(a.kind)||dist(a,z)-dist(b,z)||a.id-b.id).slice(0,studentOf().hurry.allies);
  for(const u of[...inn.filter(isStudent),...best])u.hurry=Math.max(u.hurry,z.rate);
 }
}
// 같은 길 앞쪽에 다른 학생이 있으면 빨리 달림
const catchUp=u=>{const c=traitOf(u,'catchUp');return c&&!u.retreat&&!(u.dread>0)&&S.units.some(o=>o!==u&&o.side===u.side&&o.lane===u.lane&&o.hp>0&&isStudent(o)&&wentFar(o)>wentFar(u)+c.gap)?c.speed:1};
