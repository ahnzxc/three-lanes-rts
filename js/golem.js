// 학회의 골렘: 룬 골렘의 분열, 골렘 창조, 거대 골렘의 지진. 수치는 config.js의 UNITS(golem: true)와 SPELLS.forge
// u.runed: 근처에서 주문이 쓰여 충전된 룬 골렘, u.count: 거대 골렘을 만들 때 소모한 골렘 수
// '골렘학 실험' 연구를 완료하면 골렘 유닛의 공격이 빙결을 검
const golemChill=side=>!!S.p[side].quests.golemry?.done;
// 주문을 (x,y)에 쓰면 충전될 룬 골렘. 어느 진영이 쓴 주문이든, 범위의 크기와 관계없이 쓴 자리까지의 거리로 정함
const runesNear=(x,y)=>S.units.filter(u=>{const s=traitOf(u,'split');return s&&u.hp>0&&!u.phantom&&!u.runed&&dist(u,{x,y})<=s.r});
// 이번에 죽은 충전된 룬 골렘이 꼬마 골렘으로 나뉨
function splitGolems(){
 for(const u of S.units.filter(u=>u.hp<=0&&u.runed&&!(u.hush>0))){
  const{kind,n}=UNITS[u.kind].split;
  for(let i=0;i<n;i++)sortie(u.side,kind,u.lane,u.x+(i%2?10:-10),u.y+(i%2?10:-10));
  S.fx.push({side:u.side,x:u.x,y:u.y,r:u.r+18,life:.5,line:'#c9b0ff',fill:'#b48cff66'});note(u,'분열!','#c9b0ff')}
}
// 이번에 죽은 작열의 마녀(환영과 침묵에 걸린 것은 제외)의 자리에서 불의 정령이 나옴
function emberRise(){
 for(const u of S.units.filter(u=>u.hp<=0&&!u.phantom)){
  const k=traitOf(u,'ember');if(!k)continue;
  sortie(u.side,k,u.lane,u.x,u.y);S.units.at(-1).dart=UNITS[k].dart.time;
  S.fx.push({side:u.side,x:u.x,y:u.y,r:u.r+18,life:.5,line:'#ffd65a',fill:'#ff7a2e66'});note(u,'불의 정령!','#ff9d2e')}
}
// 골렘 창조로 소모할 골렘. 거대 골렘(한 마리로 세면 오히려 약해짐), 환영, 상자를 든 골렘은 제외
const forgeList=(side,x,y)=>blessed(side,'forge',x,y).filter(u=>UNITS[u.kind].golem&&!u.count&&!u.phantom&&!u.chest);
// 소모한 골렘이 가장 많은 길의, 범위 가운데와 가장 가까운 곳에 거대 골렘이 나타남. 소모는 죽은 것으로 치지 않음(분열, 연구, 시골 용사의 스택에 세지 않음)
function forgeGolem(side,x,y){
 const list=forgeList(side,x,y),n=list.length;if(!n)return false;
 const on=l=>list.filter(u=>u.lane===l).length,lane=[0,1,2].reduce((a,b)=>on(b)>on(a)?b:a);
 const q=point(lane,Math.max(40,Math.min(len(lane)-40,project(lane,{x,y}))));
 for(const u of list){u.hp=0;S.fx.push({side,x:u.x,y:u.y,tx:q.x,ty:q.y,life:.5,col:'#c9b0ff',w:5})}
 S.units=S.units.filter(u=>!list.includes(u));
 sortie(side,SPELLS.forge.unit,lane,q.x,q.y);
 const g=S.units.at(-1);g.count=n;g.hp=g.max=UNITS[g.kind].hp*n;note(g,'골렘 '+n+'기 합체!','#ffe08a');return true;
}
// 거대 골렘의 지진: 서 있는 곳에 피해를 주는 지역을 남김. 범위 안에 지상의 적 유닛이 없으면 에너지가 찬 채로 기다림(false)
function openQuake(u,{r,time,every,dmg}){
 const z={side:u.side,x:u.x,y:u.y,r,t:time,every,next:every,dmg:skillDmg(u,dmg+(u.count||0)),quake:true};
 if(!S.units.some(o=>o.side!=u.side&&o.hp>0&&!(o.veil>0)&&!airUnit(o)&&!immune(o)&&dist(o,z)<r+o.r)||tripped(u))return false;
 S.hells.push(z);note(u,'지진!','#e8a95a');return true;
}
