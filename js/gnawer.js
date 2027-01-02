// 비늘갉이: 아랫길의 약한 중립 몬스터. 진영마다 관문과 공터 사이의 둥지(lowroad.js의 DENS)에 한 마리씩, 2라운드부터. 수치는 config.js의 GNAWER
// 쓰러짐 → 바닥의 용의 알(S.eggs) → 알을 든 유닛(u.chest와 u.egg) → 본부 도착(우리 편 길들인 새끼 용 UNITS.gnawer가 나옴). 몇 턴 뒤 둥지에 다시 나타남
// S.dens[진영]: {beast: 살아 있는 야생 비늘갉이(없으면 null), wait: 다시 나타날 때까지 남은 턴(기다리지 않으면 null)}
// beast: 드래곤처럼 neutral이고 kind가 없음. den: 자기 둥지, mad: 맞아서 화난 채로 남은 시간, blows: 때린 횟수, move: 걷는 중인지
// dealt: 진영마다 이 몬스터에게 준 피해(실제로 줄인 체력). 드래곤에게도 있고, 새로 나타나면 0부터 (quest.js의 questWild)
// 두 둥지의 비늘갉이가 모두 한 번씩 쓰러져야 드래곤이 깨어남. S.dragon.asleep: 잠들어 있는지(무적), felled: 이 드래곤이 나타난 뒤 쓰러진 둥지
const newDens=()=>[0,1].map(()=>({beast:null,wait:null}));
const gnawGuardOn=u=>!!(u&&u.kind==='gnawer'&&u.homeGuard&&u.hp>0);
function newBeast(i){const s=GNAWER.stats[Math.min(3,Math.max(2,S.round))],q=DENS[i];return{id:newId(),neutral:true,dealt:[0,0],den:q,x:q.x,y:q.y,r:GNAWER.r,hp:s.hp,max:s.hp,atk:s.atk,every:s.cd,cd:0,mad:0,blows:0,move:false,face:RING}}
const beasts=()=>S.dens.map(q=>q.beast).filter(b=>b&&b.hp>0);
const woken=()=>S.dragon&&!S.dragon.asleep?S.dragon:null;
// 공격과 주문이 닿는 중립 몬스터 모두. 잠든 드래곤은 무적이라 제외
const wilds=()=>{const D=woken();return[...(D?[D]:[]),...beasts(),...liveHorrors()]}; // 부정한 흉물도 (infernal.js)
// 아랫길에 노릴 것이 있는지 (AI)
const lowPrize=()=>!!(S.chest||S.eggs.length||woken()||beasts().length);
// 라운드가 시작될 때: 기다리던 둥지 말고는 그 라운드의 세기로 새로 나타남
function denRound(){if(S.round>1)S.dens.forEach((q,i)=>{if(q.wait===null)q.beast=newBeast(i)})}
function denTurn(){S.dens.forEach((q,i)=>{if(q.wait!==null&&--q.wait<=0){q.wait=null;q.beast=newBeast(i)}})}
// 꼬리 휩쓸기에 맞는 유닛들: tg와, b의 앞쪽에서 가까운 순서로 모두 most명까지
function sweepList(b,tg,list,{most,reach}){
 const x=tg.x-b.x,y=tg.y-b.y,gap=o=>dist(b,o)-b.r-o.r;
 return[tg,...list.filter(o=>o!==tg&&UNITS[o.kind]&&o.hp>0&&gap(o)<=reach&&(o.x-b.x)*x+(o.y-b.y)*y>=0).sort((p,q)=>gap(p)-gap(q)).slice(0,most-1)];
}
function sweepFx(b,tg,side){const life=.5*flowRate();S.fx.push({id:newId(),tail:b.id,x:b.x,y:b.y,tx:tg.x,ty:tg.y,r:b.r+GNAWER.sweep.reach,life,full:life,...(side===undefined?{}:{side,puff:true})})}
// 둥지 근처에 온 유닛이나 자기를 때린 유닛에게 다가가 물고, 둥지에서 leash보다 멀리는 쫓지 않음. 은신한 유닛은 알아채지 못함
function gnawStep(dt){
 for(const b of beasts()){
  if(b.rime>0)b.rime-=dt;const cold=b.rime>0?SPELLS.abszero.slow:1; // 절대영도
  b.cd-=dt;b.move=false;if(b.mad>0)b.mad-=dt;
  let tg=null,best=1e9;for(const u of S.units){if(u.hp<=0||u.veil>0)continue;const far=dist(u,b.den);if(far>(b.mad>0?GNAWER.leash:GNAWER.near))continue;const d=dist(u,b)-u.r-b.r;if(d<best){best=d;tg=u}}
  if(!tg){if(dist(b,b.den)>1){b.move=true;b.face={x:b.den.x,y:b.den.y};stride(b,b.den,Infinity,dt*cold)}else b.face=RING;continue}
  b.face={x:tg.x,y:tg.y};if(best>GNAWER.range){b.move=true;stride(b,tg,best-GNAWER.range+1,dt*cold);continue}
  if(b.cd>0)continue;
  b.cd=b.every;b.tail=++b.blows%GNAWER.sweep.every===0; // tail: 이번 공격이 꼬리 휩쓸기인지 (타격 소리에도 씀)
  if(b.tail)sweepFx(b,tg);
  for(const u of b.tail?sweepList(b,tg,S.units.filter(u=>!(u.veil>0)),GNAWER.sweep):[tg])strike(b,u,b.atk);
 }
}
// 유닛이 노릴 중립 몬스터: 우리 쪽 비늘갉이 → 상대 쪽 비늘갉이(우리 둥지가 비었고 공터에 적이 없을 때) → 깨어난 드래곤. 이미 싸우던 것이 있으면 그것부터
// 공터에서 기다리는 유닛(u.post)은 멀리 있어도 찾아가고, 그 밖의 유닛은 가까운 것만. 없으면 null
function wildFor(u,far){
 if(u.phantom||UNITS[u.kind].volley||UNITS[u.kind].razer)return null; // 공성탑은 구조물만 공격
 const gap=o=>dist(u,o)-o.r-u.r,near=Math.max(AGGRO,Math.min(far,GAP_MAX)),own=S.dens[u.side].beast,foe=S.dens[1-u.side].beast,D=woken(),live=o=>o&&o.hp>0,close=o=>gap(o)<=near;
 const old=u.quarry;u.quarry=null;
 const calm=()=>!S.units.some(o=>o.side!==u.side&&o.hp>0&&o.lane===LOW.lane&&!(o.veil>0)&&inRing(o));
 const tg=live(old)&&!old.asleep&&close(old)?old:live(own)&&(u.post||close(own))?own:live(foe)&&(u.post?!live(own)&&calm():close(foe))?foe:live(D)&&gap(D)<=(u.post?RING.r*2:near)?D:null;
 if(tg&&close(tg))u.quarry=tg;return tg;
}
// 바닥의 보물 상자와 알마다, 진영마다 가장 가까운 유닛 한 명이 주우러 감(u.fetch). 적과 싸우는 유닛과 상대 관문 너머의 대상은 제외
function fetchStep(){
 const items=[...(S.chest?[S.chest]:[]),...S.eggs];for(const u of S.units)u.fetch=null;if(!items.length)return;
 for(const side of[0,1])for(const o of items){
  if(lowDeep(side,o)>=LOW_MID+LOW.gate)continue; // 상대 관문 너머에 떨어진 보상은 줍지 못함
  let who=null,best=1e9;
  for(const u of S.units){if(u.side!==side||u.lane!==LOW.lane||u.hp<=0||u.fetch||u.phantom||u.chest||u.stand||u.retreat||stopped(u)||UNITS[u.kind].star||UNITS[u.kind].dart||UNITS[u.kind].hawk||UNITS[u.kind].span||UNITS[u.kind].sacred||UNITS[u.kind].anchor||UNITS[u.kind].jest||u.at&&!u.at.neutral)continue;
   const d=u.grabAt===o?-1:dist(u,o);if(d<best&&(u.grabAt===o||d<=(u.post?RING.r*2:CHEST_SIGHT))){best=d;who=u}}
  if(who)who.fetch=o}
}
function pickEgg(u,egg){
 u.chest=u.egg=true;u.grab=0;u.grabAt=null;S.eggs=S.eggs.filter(o=>o!==egg);reveal(u);if(typeof balLogEggPick==='function')balLogEggPick(u.side);
 tell(u.side,'용의 알을 주웠습니다. 본부에 도착하면 길들인 새끼 용과 교역소 1회용 주문을 얻습니다.');
 tell(1-u.side,'상대가 용의 알을 주웠습니다! 위치가 드러나며 방해 효과나 처치로 빼앗을 수 있습니다.');
}
const dropEgg=o=>S.eggs.push({id:newId(),x:o.x,y:o.y});
// 용의 알이 본부에 도착함: 대기 칸(P.rewards)에 길들인 새끼 용 + 골드(60+턴*10, 상한 200G) + 교역소 1회용 주문 1개 확정(+30% 확률 중복 제외 추가 1개, 칸 초과 시 개당 +30G)
function hatch(side){
 const P=S.p[side],cfg=GNAWER.egg;
 P.rewards.push({id:newId(),k:'gnawer'});
 const gold=Math.min(cfg.goldMax,cfg.goldBase+Math.max(1,S.turn)*cfg.goldTurn);
 P.gold+=gold;
 note(P.base,'+'+gold+'G','#f2c14e');
 const want=1+(Math.random()<cfg.extraRate?1:0),gotNames=[],pool=[...MARKET_SPELLS];
 let overflow=0;
 for(let i=0;i<want&&pool.length;i++){
  const k=pool.splice(rand(pool.length),1)[0];
  if(P.bag.length<6){P.bag.push({id:newId(),k});gotNames.push(MARKET_ITEMS[k].name)}
  else{P.gold+=cfg.fullGold;overflow+=cfg.fullGold}
 }
 let extra=` 골드 +${gold}G`;
 if(gotNames.length)extra+=`, 교역소 주문 '${gotNames.join("', '")}'`;
 if(overflow)extra+=` (주문 칸 부족분 +${overflow}G 전환)`;
 if(typeof balLogEggHatch==='function')balLogEggHatch(side,gold,gotNames.length);
 tell(side,`용의 알에서 길들인 새끼 용이 깨어나 대기 칸에 들어왔습니다.${extra} 획득!`);
 jesterFind(side);
 tell(1-side,'상대가 용의 알을 본부로 가져갔습니다.');
}
// 대기 칸의 길들인 새끼 용 보상을 사용함: 적이 본부에 가장 가까이 온 길(윗길과 가운데 길 중)로 우리 편 새끼 용이 나옴
function hatchNow(side){
 const l=pressedLane(side),p=point(l,side?len(l)-110:110);sortie(side,'gnawer',l,p.x,p.y);
 tell(side,`길들인 새끼 용이 우리 편으로 ${NAMES[l]}에 나왔습니다!`);tell(1-side,'상대가 길들인 새끼 용을 내보냈습니다.');
}
// 야생 비늘갉이가 쓰러짐: 용의 알을 남기고, 드래곤이 잠들어 있으면 이 둥지를 잡은 것으로 셈
function denFall(){
 S.dens.forEach((q,i)=>{
  const b=q.beast;if(!b||b.hp>0)return;questWild(b);
  q.beast=null;q.wait=GNAWER.wait;dropEgg(b);const D=S.dragon;let woke=false,left=false;
  if(D&&D.asleep){D.felled[i]=true;woke=D.felled.every(Boolean);left=!woke;if(woke){D.asleep=false;S.fx.push({id:newId(),wake:1,x:D.x,y:D.y,life:3,full:3})}}
  for(const side of[0,1])tell(side,(side===i?'우리':'상대')+' 쪽 비늘갉이가 쓰러져 용의 알을 남겼습니다. '+(woke?'용이 잠에서 깨어났습니다!':left?(side===i?'상대':'우리')+' 쪽 비늘갉이도 쓰러지면 용이 깨어납니다.':''));
 });
}
