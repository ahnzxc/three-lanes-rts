// 중립 드래곤과 보물 상자. 드래곤 → 바닥의 상자 → 상자를 든 유닛 → 본부 도착(용의 보물 발동, trove.js) → 몇 턴 뒤 드래곤 순서로 돈다
// war: 전투가 시작된 뒤 지난 시간 (비전투 중이면 null), rest: 마지막으로 싸운 뒤 지난 시간
function spawnDragon(){S.dragon={...DRAGON,max:DRAGON.hp,cd:0,energy:0,war:null,rest:0,neutral:true,dealt:[0,0],asleep:true,felled:[false,false]}} // asleep, felled: 비늘갉이를 모두 잡을 때까지 잠들어 있음 (gnawer.js)
// 용의 비늘: 전투를 시작한 직후에는 받는 피해가 크게 줄어듦. 중립 드래곤에게만 있고 맹약의 용에는 없음
const scaleOf=d=>d.war===null?1:(d.scales.find(([t])=>d.war<t)||[0,1])[1];
function rouse(d){if(d.war===null)d.war=0;d.rest=0}
// 움직이지 않고, 진영에 상관없이 사거리 안의 가장 가까운 유닛을 공격
function dragonStep(dt){
 const d=S.dragon;if(!d||d.asleep)return;
 if(d.war!==null){d.war+=dt;d.rest+=dt;if(d.rest>=d.calm)d.war=null}
 d.energy=Math.min(ENERGY.max,d.energy+ENERGY.regen*dt);d.cd-=dt;let tg=null,best=d.range;
 for(const u of S.units){if(u.hp<=0)continue;const k=dist(d,u)-d.r-u.r;if(k<=best){best=k;tg=u}}
 if(!tg)return;
 d.face={x:tg.x,y:tg.y};rouse(d);
 if(d.energy>=ENERGY.max-1e-6&&inferno(d,d.skill.inferno)){d.energy=0;d.cd=Math.max(d.cd,.8);return}
 if(d.cd<=0){const[lo,hi]=d.skill.gain;strike(d,tg,d.atk);d.cd=DRAGON.cd;d.energy=Math.min(ENERGY.max,d.energy+lo+rand(hi-lo+1))}
}
// 상자를 든 유닛은 싸우지 않고 길을 되돌아가 본부에 전달
function carry(u,dt){
 const home=S.p[u.side].base;
 if(u.hp>0&&dist(u,home)<=home.r+u.r+8){
  u.chest=false;if(u.egg){u.egg=false;hatch(u.side);return}
  openTrove(u.side);
  questStep(u.side,(g,n)=>g.type=='chest'?n+1:n);
  return;
 }
 walk(u,nextSpot(u,u.side?1:-1)||home,dt);
}
function pickUp(u){
 u.chest=true;u.grab=0;u.grabAt=null;S.chest=null;reveal(u);S.p[u.side].hoard={cards:dealTrove(),pick:null};
 tell(u.side,'용의 보물을 주웠습니다! 본부에 도착하기 전에 카드를 고르세요. 고르지 않으면 무작위로 발동합니다.');
 tell(1-u.side,'상대가 용의 보물을 주웠습니다! 위치가 드러나며 방해 효과나 처치로 빼앗을 수 있습니다.');
}
// 기절·수면·속박·밀치기·공포 등 방해 효과에 걸리면 운반 중인 상자나 알을 바닥에 떨어뜨림
function dropCarry(u){
 if(!u.chest)return;
 const egg=!!u.egg;u.chest=u.egg=false;u.grab=0;u.grabAt=null;
 if(egg){dropEgg(u);tell(u.side,'방해 효과에 걸려 용의 알을 떨어뜨렸습니다.');tell(1-u.side,'상대가 용의 알을 떨어뜨렸습니다!')}
 else{S.chest={x:u.x,y:u.y};if(S.p[u.side].hoard)S.p[u.side].hoard=null;tell(u.side,'방해 효과에 걸려 용의 보물을 떨어뜨렸습니다.');tell(1-u.side,'상대가 용의 보물을 떨어뜨렸습니다!')}
 note(u,egg?'용의 알 떨어뜨림!':'보물 떨어뜨림!','#ffe08a');
}
// 드래곤이 죽거나 상자를 든 유닛이 죽으면 그 자리에 상자가 생김
function dropChests(){
 denFall();for(const u of S.units)if(u.egg&&u.hp<=0){u.chest=u.egg=false;u.grab=0;u.grabAt=null;dropEgg(u);tell(u.side,'용의 알을 나르던 유닛이 쓰러져 알을 떨어뜨렸습니다.')}
 if(S.dragon&&S.dragon.hp<=0){questMonster(S.dragon);questWild(S.dragon);for(const side of[0,1])breakSeals(side,QUESTS.sevenseals.dragon);S.chest={x:S.dragon.x,y:S.dragon.y};S.dragon=null}
 for(const u of S.units)if(u.chest&&u.hp<=0){u.chest=false;u.grab=0;u.grabAt=null;S.chest={x:u.x,y:u.y};if(S.p[u.side].hoard){S.p[u.side].hoard=null;tell(u.side,'용의 보물을 나르던 유닛이 쓰러져 상자를 떨어뜨렸습니다.')}}
}
// 길목 거점: 유닛이 적 본부 쪽으로 길 한가운데를 넘으면 그 진영이 차지함. 라운드가 바뀌어도 유지
// u.past: 이미 넘었는지. 30 넘게 되돌아가야 다시 통과할 수 있음(경계에서 흔들릴 때마다 차지하는 것을 막음). 환영은 차지하지 못함
function postStep(){
 if(typeof tutorOff=='function'&&tutorOff('post'))return;
 POSTS.forEach((q,i)=>{
  const mid=project(q.lane,q);
  for(const u of S.units){if(u.lane!==q.lane||u.hp<=0||u.phantom||isHawk(u))continue;
   const d=(project(u.lane,u)-mid)*(u.side?-1:1);
   if(u.homeGuard&&d>=0){u.homeGuard=false;note(u,'수비 버프 종료','#cbd5e1')}
   if(u.past===undefined)u.past=d>=0;
   else if(!u.past&&d>=0){u.past=true;takePost(i,u.side);pilgrimage(u)}
   else if(u.past&&d<-30)u.past=false}
  // 안개 속에서 상대가 처음 차지한 것은 거점이 시야에 들어와야 알 수 있음. 빼앗긴 것은 바로 알게 됨
  const p=S.posts[i];
  for(let side=0;side<2;side++)if(p.known[side]!==p.owner&&(p.owner===side||p.known[side]===side||seenBy(eyes(side),q)))p.known[side]=p.owner;
 });
}
// 순례자: 거점을 통과하면(이미 우리 것이어도) 골드와 신앙심. 한 명이 한 번만, 한 턴에 almsMost명까지 (P.alms: 이번 턴에 받은 인원. startTurn에서 0)
const almsMost=side=>S.p[side].quests.pilgrimway?.done?QUESTS.pilgrimway.most:UNITS.pilgrim.alms.most;
function pilgrimage(u){
 const a=traitOf(u,'alms'),P=S.p[u.side];if(!a||u.alms)return;
 u.alms=true;const full=(P.alms||0)>=almsMost(u.side);questStep(u.side,(g,n)=>g.type=='alms'?n+1:n);if(full)return; // 완료시킨 순례자까지는 예전 인원으로 판정
 const forb=hasForbidden(u.side);
 P.alms=(P.alms||0)+1;P.gold+=a.gold;gainFaith(u.side,a.faith);S.fx.push({side:u.side,x:u.x,y:u.y+26,text:'순례 +'+a.gold+'G · '+(forb?'죄악 +':'신앙심 +')+a.faith,col:forb?'#d94b6b':'#fff3b0',life:1});
}
// 라운드별 거점 기본 골드 배수 (1R ×1, 2R ×1.5, 3R ×2)
const postScale=()=>POST_ROUND[Math.min(POST_ROUND.length-1,Math.max(0,S.round-1))];
const postBase=i=>POSTS[i].gold*postScale();
// 선교의 계시를 완료할 때마다 커지는 거점의 골드. 상대가 완료한 횟수는 알 수 없으므로 지도의 글자(postLabel)에는 내 것만 반영
const postBoost=side=>1+BOON.post*boon(side,'mission');
// 이 진영이 다음에 골드를 받으면 몇 번째로 이어서 받는 것인지. 상대가 대신 받은 적이 있으면 1 (cap이 있으면 최대 cap)
const postRun=(side,i)=>{const p=S.posts[i],q=POSTS[i],raw=q.climb&&p.paid===side?p.run+1:1;return q.cap?Math.min(q.cap,raw):raw};
const postGold=(side,i)=>POSTS[i].gold?Math.round(postBase(i)*postRun(side,i)*postBoost(side)):0;
// 턴이 시작될 때 이 진영이 거점 i의 골드를 받는지 (청야전술 중인 가운데 거점과 거점을 끈 튜토리얼에서는 받지 못함)
const postPays=(side,i)=>!!POSTS[i].gold&&S.posts[i].owner===side&&!(i===1&&(S.wastes?.[1]?.t||0)>0)&&!(typeof tutorOff=='function'&&tutorOff('post'));
const postLabel=(i,owner)=>{const q=POSTS[i];if(!q.gold)return'고대 감시탑';const s=owner===0?0:null,n=Math.round(postBase(i)*(owner===null?1:postRun(owner,i))*postBoost(s));return(q.climb?'다음 턴 +':'매 턴 +')+n+'G'};
// '언덕의 왕'을 완료한 진영: 차지한 거점 주변에 있는 1티어 유닛의 공격 속도 배수. 티어가 없는 유닛(왕실 보병)은 1티어로 침. 길은 상관없고, 두 거점에 함께 닿아도 한 번만
function hillTempo(u){
 const{r,tier,haste}=QUESTS.hillking.rally;if(!UNITS[u.kind]||!S.p[u.side].quests.hillking?.done||(tierOf(u.kind,u.side)||1)!==tier)return 1;
 return POSTS.some((q,i)=>S.posts[i].owner===u.side&&dist(q,u)<=r)?1+haste:1;
}
// 탈환 보상: 상대가 다음 턴에 받을 예정이던 골드의 lootMul배(반올림)를 바로 받음. 진영마다 한 턴에 한 번. '선교의 계시'의 증가는 빼앗은 진영의 것을 적용
function lootPost(i,side,was){
 const p=S.posts[i],q=POSTS[i],now=S.round*1000+S.turn;if(!q.loot||!q.gold||was===null||p.looted[side]===now||i===1&&(S.wastes?.[1]?.t||0)>0)return 0;
 const n=Math.round(postBase(i)*postRun(was,i)*postBoost(side)*(q.lootMul||1));p.looted[side]=now;S.p[side].gold+=n;if(S.learn&&!side)S.learn.loot=n;return n}
function takePost(i,side){
 const p=S.posts[i],q=POSTS[i],was=p.owner;if(was===side)return;
 p.owner=side;if(i===0)turretShift(side);const got=lootPost(i,side,was);if(typeof balLogPost==='function')balLogPost(i,side,got);S.fx.push({side,x:q.x,y:q.y,text:got?`탈환! +${got}G`:'점령!',col:'#ffe08a',life:1});
 const goldMsg=!q.gold?'':(q.climb?`다음 턴 시작에 ${postGold(side,i)}골드를 받고, 이어서 받을 때마다 더 많이 받습니다${q.cap?`(최대 ${q.cap}중첩)`:''}.`:`매 턴 시작마다 ${postGold(side,i)}골드를 받습니다.`);
 tell(side,q.name+(got?`을 빼앗아 탈환 보상으로 ${got}골드를 받았습니다! `:'을 차지했습니다! ')+(i===0?`고대 감시탑이 ${secs(OUTPOST.wait)} 뒤 우리 편으로 가동됩니다. `:'숲속 교역소에서 30% 할인을 받습니다. ')+goldMsg);
 if(was!==null){tell(was,q.name+'을 빼앗겼습니다.'+(got?` 상대가 탈환 보상으로 ${got}골드를 받았습니다.`:''));questLost(was,i)}
}

