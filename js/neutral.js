// 중립 드래곤과 보물 상자. 드래곤 → 바닥의 상자 → 상자를 든 유닛 → 본부 도착 → 드래곤 순서로 돈다
function spawnDragon(){S.dragon={...DRAGON,max:DRAGON.hp,cd:0,neutral:true}}
// 움직이지 않고, 진영에 상관없이 사거리 안의 가장 가까운 유닛을 공격
function dragonStep(dt){
 const d=S.dragon;if(!d)return;
 d.cd-=dt;let tg=null,best=d.range;
 for(const u of S.units){if(u.hp<=0)continue;const k=dist(d,u)-d.r-u.r;if(k<=best){best=k;tg=u}}
 if(!tg)return;
 d.face={x:tg.x,y:tg.y};
 if(d.cd<=0){strike(d,tg,d.atk);d.cd=DRAGON.cd}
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
 walk(u,nextSpot(u,u.side?1:-1)||home,dt);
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
   else if(!u.past&&d>=0){u.past=true;takePost(i,u.side);pilgrimage(u)}
   else if(u.past&&d<-30)u.past=false}
  // 안개 속에서 상대가 처음 차지한 것은 거점이 시야에 들어와야 알 수 있음. 빼앗긴 것은 바로 알게 됨
  const p=S.posts[i];
  for(let side=0;side<2;side++)if(p.known[side]!==p.owner&&(p.owner===side||p.known[side]===side||seenBy(eyes(side),q)))p.known[side]=p.owner;
 });
}
// 순례자: 거점을 통과하면(이미 우리 것이어도) 골드와 신앙심. 한 명이 한 번만, 한 턴에 most명까지 (P.alms: 이번 턴에 받은 인원. startTurn에서 0)
function pilgrimage(u){
 const a=UNITS[u.kind].alms,P=S.p[u.side];if(!a||u.alms||(P.alms||0)>=a.most)return;
 u.alms=true;P.alms=(P.alms||0)+1;P.gold+=a.gold;gainFaith(u.side,a.faith);S.fx.push({side:u.side,x:u.x,y:u.y+26,text:'순례 +'+a.gold+'G · 신앙심 +'+a.faith,col:'#fff3b0',life:1});
}
// 선교의 계시를 완료할 때마다 커지는 거점의 골드. 상대가 완료한 횟수는 알 수 없으므로 지도의 글자(postLabel)에는 내 것만 반영
const postBoost=side=>1+BOON.post*boon(side,'mission');
// 이 진영이 다음에 골드를 받으면 몇 번째로 이어서 받는 것인지. 상대가 대신 받은 적이 있으면 1
const postRun=(side,i)=>{const p=S.posts[i];return POSTS[i].climb&&p.paid===side?p.run+1:1};
const postGold=(side,i)=>Math.round(POSTS[i].gold*postRun(side,i)*postBoost(side));
const postLabel=(i,owner)=>{const q=POSTS[i],s=owner===0?0:null,n=Math.round(q.gold*(owner===null?1:postRun(owner,i))*postBoost(s));return(q.climb?'다음 턴 +':'매 턴 +')+n+'G'};
// '언덕의 왕'을 완료한 진영: 차지한 거점 주변에 있는 1티어 유닛의 공격 속도 배수. 티어가 없는 유닛(왕실 보병)은 1티어로 침. 길은 상관없고, 두 거점에 함께 닿아도 한 번만
function hillTempo(u){
 const{r,tier,haste}=QUESTS.hillking.rally;if(!UNITS[u.kind]||!S.p[u.side].quests.hillking?.done||(tierOf(u.kind,u.side)||1)!==tier)return 1;
 return POSTS.some((q,i)=>S.posts[i].owner===u.side&&dist(q,u)<=r)?1+haste:1;
}
// 탈환 보상: 상대의 중첩만큼 바로 받음. 뺏고 빼앗기를 되풀이해 여러 번 받지 못하게 진영마다 한 턴에 한 번. '선교의 계시'의 증가는 빼앗은 진영의 것을 적용
function lootPost(i,side,was){
 const p=S.posts[i],q=POSTS[i],now=S.round*1000+S.turn;if(!q.loot||was===null||p.looted[side]===now)return 0;
 const n=Math.round(q.gold*postRun(was,i)*postBoost(side));p.looted[side]=now;S.p[side].gold+=n;return n}
function takePost(i,side){
 const p=S.posts[i],q=POSTS[i],was=p.owner;if(was===side)return;
 p.owner=side;const got=lootPost(i,side,was);S.fx.push({side,x:q.x,y:q.y,text:got?`탈환! +${got}G`:'점령!',col:'#ffe08a',life:1});
 tell(side,q.name+(got?`을 빼앗아 탈환 보상으로 ${got}골드를 받았습니다! `:'을 차지했습니다! ')+(q.climb?`다음 턴 시작에 ${postGold(side,i)}골드를 받고, 이어서 받을 때마다 더 많이 받습니다.`:`매 턴 시작마다 ${postGold(side,i)}골드를 받습니다.`));
 if(was!==null){tell(was,q.name+'을 빼앗겼습니다.'+(got?` 상대가 탈환 보상으로 ${got}골드를 받았습니다.`:''));questLost(was,i)}
}

