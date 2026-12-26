// 중립 드래곤과 보물 상자. 드래곤 → 바닥의 상자 → 상자를 든 유닛 → 본부 도착 → 드래곤 순서로 돈다
function spawnDragon(){S.dragon={...DRAGON,max:DRAGON.hp,cd:0,neutral:true}}
// 움직이지 않고, 진영에 상관없이 사거리 안의 가장 가까운 유닛을 공격
function dragonStep(dt){
 const d=S.dragon;if(!d)return;
 d.cd-=dt;let tg=null,best=d.range;
 for(const u of S.units){if(u.hp<=0)continue;const k=dist(d,u)-d.r-u.r;if(k<=best){best=k;tg=u}}
 if(!tg)return;
 d.face={x:tg.x,y:tg.y};
 if(d.cd<=0){strike(d,tg,d.atk);d.cd=DRAGON.cd;S.fx.push({x:d.x,y:d.y,tx:tg.x,ty:tg.y,life:.25,col:'#ff8a3a',w:5})}
}
// 상자를 든 유닛은 싸우지 않고 길을 되돌아가 본부에 전달
function carry(u,dt){
 const home=S.p[u.side].base;
 if(u.hp>0&&dist(u,home)<=home.r+u.r+8){
  u.chest=false;S.p[u.side].gold+=CHEST_GOLD;note(home,'+'+CHEST_GOLD+'G','#f2c14e');spawnDragon();
  tell(u.side,'보물 상자를 가져왔습니다! +'+CHEST_GOLD+'골드. 드래곤이 다시 나타났습니다.');
  questStep(u.side,(g,n)=>g.type=='chest'?n+1:n);
  return;
 }
 const s=project(u.lane,u)+(u.side?40:-40),p=point(u.lane,s);
 walk(u,s<40||s>len(u.lane)-40?home:{x:p.x+u.off.x,y:p.y+u.off.y},dt);
}
function pickUp(u){
 u.chest=true;S.chest=null;reveal(u);
 tell(u.side,'보물 상자를 주웠습니다. 본부까지 무사히 돌아오면 '+CHEST_GOLD+'골드를 얻습니다.');
}
// 드래곤이 죽거나 상자를 든 유닛이 죽으면 그 자리에 상자가 생김
function dropChests(){
 if(S.dragon&&S.dragon.hp<=0){questMonster(S.dragon);S.chest={x:S.dragon.x,y:S.dragon.y};S.dragon=null}
 for(const u of S.units)if(u.chest&&u.hp<=0){u.chest=false;S.chest={x:u.x,y:u.y}}
}
// 길목 거점: 유닛이 적 본부 쪽으로 길 한가운데를 넘으면 그 진영이 차지함. 라운드가 바뀌어도 유지
// u.past: 이미 넘었는지. 30 넘게 되돌아가야 다시 통과할 수 있음(경계에서 흔들릴 때마다 차지하는 것을 막음). 환영은 차지하지 못함
function postStep(){
 POSTS.forEach((q,i)=>{
  const mid=project(q.lane,q);
  for(const u of S.units){if(u.lane!==q.lane||u.hp<=0||u.phantom)continue;
   const d=(project(u.lane,u)-mid)*(u.side?-1:1);
   if(u.past===undefined)u.past=d>=0;
   else if(!u.past&&d>=0){u.past=true;takePost(i,u.side)}
   else if(u.past&&d<-30)u.past=false}
  // 안개 속에서 상대가 처음 차지한 것은 거점이 시야에 들어와야 알 수 있음. 빼앗긴 것은 바로 알게 됨
  const p=S.posts[i];
  for(let side=0;side<2;side++)if(p.known[side]!==p.owner&&(p.owner===side||p.known[side]===side||seenBy(eyes(side),q)))p.known[side]=p.owner;
 });
}
// 선교의 계시를 완료할 때마다 커지는 거점의 효과. 상대가 완료한 횟수는 알 수 없으므로 지도의 글자(postLabel)에는 내 것만 반영
const postBoost=side=>1+BOON.post*boon(side,'mission');
const postGold=(side,q)=>Math.round(q.gold*postBoost(side)),postPercent=(side,q)=>Math.round(q.crit*postBoost(side)*100);
const postLabel=(q,owner)=>{const s=owner===0?0:null;return q.gold?'매 턴 +'+postGold(s,q)+'G':'치명타 +'+postPercent(s,q)+'%'};
function takePost(i,side){
 const p=S.posts[i],q=POSTS[i],was=p.owner;if(was===side)return;
 p.owner=side;S.fx.push({side,x:q.x,y:q.y,text:'점령!',col:'#ffe08a',life:1});
 tell(side,q.name+'을 차지했습니다! '+(q.gold?'매 턴 시작마다 '+postGold(side,q)+'골드를 받습니다.':'아군 유닛의 치명타 확률이 '+postPercent(side,q)+'%포인트 늘어납니다.'));
 if(was!==null){tell(was,q.name+'을 빼앗겼습니다.');questLost(was,i)}
}
// 거점으로 늘어난 치명타 확률 (드래곤은 진영이 없어서 0)
const postCrit=u=>POSTS.reduce((n,q,i)=>n+(q.crit&&S.posts[i].owner===u.side?q.crit*postBoost(u.side):0),0);
