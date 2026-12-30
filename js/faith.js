// 성국의 신앙심, 맹세, 기적. 종류와 수치는 config.js의 QUESTS(vow), BOON, MIRACLES
// S.p[side]의 faith: 신앙심, path: 첫 준비 시간에 고른 길(PATHS. 고르기 전에는 null), vows: 진행하는 맹세 이름, reroll: 맹세를 바꿀 수 있는 횟수(쓰지 않으면 쌓임), boons: 맹세마다 완료한 횟수
const boon=(side,id)=>S.p[side]&&S.p[side].boons[id]||0; // 드래곤은 진영이 없어서 0
function gainFaith(side,n,o){if(S.p[side].nation!='holy')return;const P=S.p[side];P.faith+=n;P.grace+=n;if(P.casts.judgment>0&&(P.verdict+=n)>=SPELLS.judgment.recharge){P.verdict=0;delete P.casts.judgment;tell(side,`신앙심이 모여 '${SPELLS.judgment.name}'을 다시 쓸 수 있습니다.`)}if(o)note(o,'신앙심 +'+n,'#fff3b0');questStep(side,(g,v)=>g.type=='faith'?v+n:v)}
// 유닛의 체력을 회복하고 실제로 회복한 양을 돌려줌. 헌신의 맹세에서 셈
function healUnit(u,n){ // 화상에 걸려 있으면 줄어듦
 n=Math.min(n*healRate(u),u.max-u.hp);if(!(n>0)||u.hp<=0)return 0;
 u.hp+=n;questStep(u.side,(g,v)=>g.type=='heal'?v+n:v);return n;
}
// 본부의 체력을 최대 체력까지 회복 (헌신의 맹세에서는 세지 않음)
function healBase(side,n){const b=S.p[side].base;n=Math.min(n*healRate(b),b.max-b.hp);if(!(n>0)||b.hp<=0)return 0;b.hp+=n;grow(side,n);note(b,'+'+Math.ceil(n),'#8df09a');return n}
// 만물 창조: 시간이 지나면 본부의 체력을 모두 회복. 준비 시간에는 흐르지 않고 다음 라운드에 이어짐
function genesisStep(dt){
 for(let side=0;side<2;side++){const P=S.p[side],b=P.base;if(!(P.genesis>0)||b.hp<=0||(P.genesis-=dt)>1e-6)continue;
  P.genesis=0;healBase(side,b.max-b.hp);S.fx.push({side,x:b.x,y:b.y,r:b.r+30,life:.8,line:'#fff3b0',fill:'#fff3b066'},{beam:'genesis',side,x:b.x,y:b.y,life:1.2,full:1.2});tell(side,'만물 창조로 본부의 체력이 '+(b.hp<b.max-1e-6?'화상 때문에 절반만':'모두')+' 회복되었습니다.')}
}
// 자비의 맹세: 못 움직이게 된 적 유닛을 셈 (유닛마다 한 번만). 기절, 수면, 속박처럼 이동을 막는 효과를 새로 만들면 부를 것
function snared(side,t){
 if(!t.dazed&&!t.phantom)questStep(side,(g,n)=>g.type=='daze'?(t.dazed=true,n+1):n);
 if(t.hp>0&&t.side!==side&&UNITS[t.kind]?.blast)scorch(t,BLAST_SNARE_DMG,true,'',{k:'holy',w:.9}); // 자폭병: 기절, 수면, 속박 등 이동 불가 상태가 되면 피해
}
// 기절(stun)과 수면(sleep)
function daze(side,t,key,time){
 t[key]=time*(1+BOON.daze*boon(side,'mercy'));snared(side,t);
}
// 이번에 죽은 유닛: 성국은 신앙심 1(해골 병사는 제외), 상대는 정의의 맹세. 환영은 제외. suicide: 자폭하거나 희생된 유닛은 처치로 세지 않음
function mourn(){for(const u of S.units)if(u.hp<=0&&!u.phantom){if(!UNITS[u.kind].summon)gainFaith(u.side,1);if(!u.suicide)questStep(1-u.side,(g,n)=>g.type=='slay'?n+1:n);
 questStep(u.side,(g,n)=>g.type=='fall'&&(g.kind?u.kind==g.kind:UNITS[u.kind].golem)?n+1:n)}} // 학회의 연구: 쓰러진 아군 골렘
// 이번에 부서진 건물(설치물 제외)
function razed(towers){for(const t of towers)if(t.hp<=0&&!BUILDINGS[t.kind].wall)questStep(1-t.side,(g,n)=>g.type=='raze'?n+1:n)}

// 준비 시간이 시작될 때: 맹세를 바꿀 기회가 1회 늘어남. PvP 참가자는 방장이 계산한 것을 받음
const vowIds=()=>Object.keys(QUESTS).filter(id=>QUESTS[id].vow&&!PATHS.includes(id)); // 무작위로 나타나는 맹세
function vowPrep(side){
 const P=S.p[side];if(P.nation=='holy'&&!isGuest())P.reroll++;
}
// 무작위 맹세 VOW_SHOW개를 뽑아 바로 진행. PvP 참가자는 방장이 뽑은 것을 받음
function drawVows(side){if(isGuest())return;for(let left=vowIds(),i=0;i<VOW_SHOW;i++)S.p[side].vows.push(left.splice(rand(left.length),1)[0]);autoQuest(side)}
// 길 고르기: 한 번 고르면 바꿀 수 없음. 금기를 고르면 다른 맹세는 나타나지 않고, 실패하거나 그만두면 그때 나타남(dropVow)
const canPath=(side,id)=>S.phase=='prep'&&!S.over&&!S.waiting&&S.p[side].nation=='holy'&&!S.p[side].path&&PATHS.includes(id);
function choosePath(side,id){
 if(!canPath(side,id))return false;
 const P=S.p[side];P.path=id;P.vows=QUESTS[id]?[id]:[];
 if(id=='forbidden')autoQuest(side);else drawVows(side);tell(side,`'${(QUESTS[id]||BALANCE).name}'을 선택했습니다.`);return true;
}
const canReroll=(side,id)=>!PATHS.includes(id)&&S.phase=='prep'&&!S.over&&S.p[side].reroll>0&&S.p[side].vows.includes(id);
// 맹세 하나를 나타나지 않은 다른 맹세로 바꿈. 진행하던 것은 사라지고, 이미 받은 보상은 남음
function rerollVow(side,id){
 if(!canReroll(side,id))return false;
 const P=S.p[side],left=vowIds().filter(v=>!P.vows.includes(v)),to=left[rand(left.length)];
 P.vows[P.vows.indexOf(id)]=to;delete P.quests[id];P.reroll--;
 tell(side,`'${QUESTS[id].name}'가 '${QUESTS[to].name}'로 바뀌었습니다.`);return true;
}
// 맹세 완료. 처음부터 다시 진행됨 (once는 한 번만)
function finishVow(side,id){
 const P=S.p[side],q=QUESTS[id];P.boons[id]=boon(side,id)+1;
 if(q.once)P.quests[id].done=true;else openQuest(side,id);
 if(q.faith)gainFaith(side,q.faith,P.base);
 if(id=='devotion')for(const u of S.units)if(u.side==side&&u.hp>0){const n=UNITS[u.kind].hp*BOON.hp;u.max+=n;u.hp+=n} // 이미 출격한 유닛에게도 적용
 tell(side,`'${q.name}' 완료! ${q.reward}.`);
}
// 절대선이나 금기의 맹세를 완료해서 더는 사거나 쓸 수 없는 주문인지. shutBy: 그 주문을 막는 맹세 (없으면 undefined)
const shutBy=k=>SPELLS[k]&&PATHS.find(id=>SPELLS[k][QUESTS[id]?.breaks]);
// 심판처럼 맹세(vow)가 있어야 쓰는 주문은, 그 맹세를 고르지 않았거나 실패했으면 막힘
const noVow=(side,k)=>!!SPELLS[k]?.vow&&!S.p[side].quests[SPELLS[k].vow];
const spellShut=(side,k)=>boon(side,shutBy(k))>0||noVow(side,k);
// 맹세가 금지하는 주문 k를 쓰면 진행 중이던 그 맹세는 실패해 사라짐. 이미 완료한 적이 있으면 그 주문을 쓸 수 없으므로 실패하지 않음
function breakVow(side,k){
 const id=shutBy(k);if(!id||!dropVow(side,id))return;
 tell(side,`${SPELLS[k].bless?'축복':'저주'} 주문을 써서 '${QUESTS[id].name}'이 실패했습니다.${vowNews(id)}`);
}
// 절대선이나 금기의 맹세를 없앰(실패하거나 그만둠). 다시 고를 수 없음. 금기였으면 무작위 맹세가 나타남
const vowNews=id=>id=='forbidden'?` 새로운 맹세 ${VOW_SHOW}개가 나타났습니다.`:'';
function dropVow(side,id){
 const P=S.p[side],q=P.quests[id];if(!q||q.done)return false;
 delete P.quests[id];P.vows=P.vows.filter(v=>v!=id);if(id=='forbidden')drawVows(side);return true;
}

const gravesIn=(x,y,r)=>S.graves.filter(q=>dist(q,{x,y})<=r);
// 노쇠, 부패, 순간 결빙, 마나탄을 받을 대상: 범위 안에서 가장 가까운, 보이는 적 1명 또는 건물 1개. 없으면 null
function cursed(side,k,x,y){
 const sp=SPELLS[k],at={x,y},eye=eyes(side),list=[...(sp.foe=='building'?[]:S.units.filter(u=>u.side!=side)),...(sp.foe=='unit'?[]:S.p[1-side].towers.filter(t=>t.lane!==null&&(sp.foe=='any'||!BUILDINGS[t.kind].wall)))];
 return list.filter(t=>t.hp>0&&dist(t,at)<sp.r+t.r&&seenBy(eye,t)&&!nulled(side,t)).sort((a,b)=>dist(a,at)-dist(b,at))[0]||null;
}
// 성국 주문과 마나탄의 이펙트를 남김. 모양과 소리는 ritefx.js, 숫자는 보이는 시간(초. 배속과 관계없이 같음). on: 따라다닐 유닛의 id
const RITE_TIME={aegis:1.6,bless:1.4,curse:1.5,heal:1.9,recover:1.8,ascend:1.9,soul:2,sanctum:2,banish:1.6,banished:1.5,nullify:1.8,raise:1.6,risen:1.7,wither:1.8,rot:1.8,sacrifice:2,dream:2.3,purge:1.5,purged:1.5,shield:1.5,shielded:1.7,charge:1.4,charged:1.2,boltHit:.8,netShot:.8,netted:1.2,oil:1.3,plague:1.6,plagued:1.3,decoy:1.5,stargaze:1.4,stargazed:2,vanish:1.4,vanished:1.1,bell:1.7,avenge:.55,unseal:2.2,awaken:1.3,reseal:1.5,hush:1.5,judgment:1.9,freed:1.2,relic:1.4,pulse:.9,boltArc:.45,chain:.9,chainArc:.95};
function castRite(rite,side,x,y,r,on,more){const full=RITE_TIME[rite]*(S.pvp?1:speed||1);S.fx.push({id:newId(),rite,side,x,y,r,life:full,full,...(on?{on}:{}),...more})}
// 축복과 저주가 쓴 뒤 시간이 지나 효과를 냄
// 화염 장벽이 가로지르는 길의 방향. S.hells에 dir이 있으면 원이 아니라 길을 가로지르는 네모 범위
const fireStrip=(x,y)=>({dir:onLane([0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0].l,{x,y}).dir});
// 화염 장벽 너비의 절반. 비스듬한 장벽은 가운데 길에 선 것이라 더 넓음
const fireWide=z=>SPELLS.firewall.wide*laneK(Math.abs(z.dir.x*z.dir.y)>.1?1:0);
const inHell=(z,o)=>z.dir?Math.abs(along(z,o))<SPELLS.firewall.half+o.r&&Math.abs((o.x-z.x)*z.dir.y-(o.y-z.y)*z.dir.x)<fireWide(z)+o.r:dist(o,z)<z.r+o.r;
function ripen({k,side,x,y}){
 const sp=SPELLS[k];
 if(RITE_TIME[k])castRite(k,side,x,y,sp.r);
 if(k=='raise'){const list=raiseList(x,y);for(const q of list)castRite('risen',side,q.x,q.y,11);raiseGraves(side,list)}
 else if(k=='firewall')S.hells.push({side,x,y,r:sp.r,t:sp.time,every:sp.every,next:sp.every,dmg:sp.dmg,...fireStrip(x,y)});
 else if(k=='sanctum')S.sanctums.push({side,x,y,r:sp.r});
 else for(const u of S.units)if(u.side==side&&u.hp>0&&dist(u,{x,y})<sp.r+u.r)u.regen=sp.time;
 if(k!='firewall')S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW,side,line:sp.line,fill:sp.fill});
}
// 치유, 회복, 성역의 회복. 성역이 겹쳐도 한 번만 회복
function faithStep(dt){
 for(const u of S.units){if(u.hp<=0)continue;
  if(u.regen>0){healUnit(u,SPELLS.heal.hp*mendRoll(u,'heal',Math.min(dt,u.regen)));u.regen-=dt}
  if(u.recover>0){const sp=SPELLS.recover;healUnit(u,sp.hp/sp.time*PACE*mendRoll(u,'recover',Math.min(dt,u.recover)));u.recover-=dt}
  if(S.sanctums.some(z=>z.side==u.side&&dist(z,u)<z.r+u.r))healUnit(u,SPELLS.sanctum.hp*mendRoll(u,'sanctum',dt))}
}

// 공양 제단: 매 턴 출격이 끝난 뒤, 제단마다 가장 가까운 아군 유닛 1명을 처치 (거리와 길은 상관없음). 강림 의식을 마치면 멈춤
function altarTurn(side){
 for(const t of S.p[side].towers){if(S.p[side].quests.ritual?.done)return;if(!BUILDINGS[t.kind].offer||!built(t))continue;
  const u=S.units.filter(u=>u.side==side&&u.hp>0&&!u.phantom).sort((a,b)=>dist(a,t)-dist(b,t))[0];if(!u)continue;
  u.hp=0;u.suicide=true;note(u,'공양!','#ff6b6b');S.fx.push({side,x:t.x,y:t.y,tx:u.x,ty:u.y,life:.6,col:'#ff4a5a',w:5});
  questStep(side,(g,n)=>g.type=='offer'?n+1:n)}
}
// 대천사와 타천사의 스킬: 보고 있는 방향의 범위 안에 적 유닛이 없으면 쓰지 않고 에너지가 찬 채로 기다림(false)
function ahead(u){const f=u.face||S.p[1-u.side].base,d=dist(u,f)||1;return{x:(f.x-u.x)/d,y:(f.y-u.y)/d}}
const skillDmg=(u,n)=>n*bloodOf(u)*(u.cowed>0?TROVE.cards.dFear.weak:1)*(u.wither>0?SPELLS.wither.weak:1);
function dropSwords(u,{len:L,half,n,dmg}){
 const d=ahead(u),list=S.units.filter(o=>{const x=o.x-u.x,y=o.y-u.y,a=x*d.x+y*d.y;return o.side!=u.side&&o.hp>0&&!immune(o)&&a>=0&&a<=L+o.r&&Math.abs(x*d.y-y*d.x)<=half+o.r});
 if(!list.some(o=>!(o.veil>0)))return false;
 for(const o of list)scorch(o,skillDmg(u,dmg),true,'',{k:'holy',lag:.2}); // lag: 하늘에서 떨어지는 칼이 꽂히는 때
 S.fx.push({side:u.side,swords:n,half,x:u.x,y:u.y,tx:u.x+d.x*L,ty:u.y+d.y*L,life:.7});return true;
}
function openHell(u,{ahead:far,r,time,every,dmg}){
 const d=ahead(u),z={side:u.side,x:u.x+d.x*far,y:u.y+d.y*far,r,t:time,every,next:every,dmg:skillDmg(u,dmg)};
 if(!S.units.some(o=>o.side!=u.side&&o.hp>0&&!(o.veil>0)&&!immune(o)&&dist(o,z)<r+o.r))return false; // 피해를 받지 않는 가고일만 있으면 아낌
 S.hells.push(z);note(u,'지옥불!','#ff7a2e');return true;
}
// z.first: 전장 용광로의 용암 덩이가 떨어지는 순간의 피해. 한 번 준 뒤에는 z.dmg
// S.hells: 타천사의 지옥불, 학회의 화염 장벽(dir), 거대 골렘의 지진(quake, 공중 유닛은 맞지 않음), 눈보라(ice, 건물과 설치물도 맞고 빙결에 걸림), 전장 용광로의 용암(lava, 공중 유닛은 맞지 않고, 빙결에 걸린 적은 건물의 공격처럼 반드시 치명타를 맞고 빙결이 풀림), 기름 웅덩이(oil, 피해는 없고 game.js의 oiled가 판정). 0.5초나 1초마다(every) 범위 안의 적 유닛에게 피해
function hellStep(dt){
 for(const z of S.hells){z.t-=dt;if(z.oil)continue;z.next-=dt;
  if(z.next<=1e-6){z.next+=z.every;for(const o of[...S.units,...(z.ice?S.p[1-z.side].towers.filter(t=>t.lane!==null):[])])if(o.side!=z.side&&o.hp>0&&!((z.quake||z.lava)&&airUnit(o))&&inHell(z,o)){if(z.lava){const n=z.first||z.dmg;if(o.chill>0){shot(z.from,o,n,true,'fire',z);thaw(o)}else scorch(o,n,!!z.first,'fire',{k:'fire',soft:!z.first});kindle(o);resent(o,z.from);continue}scorch(o,z.dmg,false,z.ice?'ice':z.dir?'fire':'',z.ice?{k:'frost',soft:true}:z.dir?{k:'fire',soft:true}:{k:z.quake?'rock':'fire'});if(z.ice)chillUp(o);if(z.dir)kindle(o)}z.first=0}}
 S.hells=S.hells.filter(z=>z.t>1e-6);
}

// 저주 : 역병. u.plague: 남은 시간, u.pest: 지난 피해부터 흐른 시간, u.hops: 죽을 때 더 옮을 수 있는 횟수. 다시 걸리면 시간만 다시 셈
function infect(u,hops){const on=u.plague>0;if(!on)u.pest=0;u.hops=on?Math.max(u.hops,hops):hops;u.plague=SPELLS.plague.time}
function plagueStep(dt){
 const{every,dmg,held}=SPELLS.plague;
 for(const u of S.units){if(!(u.plague>0)||u.hp<=0)continue;u.plague-=dt;u.pest+=dt;if(u.plague<=1e-6)u.plague=0;if(u.pest<every-.001)continue;u.pest-=every;scorch(u,dmg*(stopped(u)||u.root>0?held:1),false,'',{k:'dark',w:.7,soft:true})}
}
// 역병에 걸린 채 죽은 유닛에게서(누가 처치했든) 가까운, 아직 걸리지 않은 같은 편 유닛에게 옮음
function plagueSpread(){
 const{jump,spread}=SPELLS.plague;
 for(const d of S.units){if(d.hp>0||!(d.plague>0)||!(d.hops>0))continue;
  for(const u of S.units.filter(u=>u.side===d.side&&u.hp>0&&!(u.plague>0)&&dist(u,d)<=jump).sort((a,b)=>dist(a,d)-dist(b,d)).slice(0,spread)){infect(u,d.hops-1);castRite('plagued',1-d.side,d.x,d.y,u.r,0,{tx:u.x,ty:u.y})}}
}
// 순교자: 쓰러지면 주변에서 많이 다친 아군부터 회복시키고 적 유닛을 잠깐 속박함. 환영과 침묵에 걸린 순교자는 제외
function relicStep(){
 for(const d of S.units){const m=traitOf(d,'relic');if(d.hp>0||!m||d.phantom)continue;
  castRite('relic',d.side,d.x,d.y,m.r);
  for(const u of S.units)if(u.side!==d.side&&u.hp>0&&!isOrb(u)&&dist(u,d)<=m.r){u.root=Math.max(u.root||0,m.root);reveal(u);snared(d.side,u)}
  for(const u of S.units.filter(u=>u.side===d.side&&u.hp>0&&u.hp<u.max&&!isOrb(u)&&dist(u,d)<=m.r).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,m.n)){note(u,'+'+Math.ceil(healUnit(u,m.hp*dice())),'#8df09a');S.fx.push({side:d.side,x:d.x,y:d.y,tx:u.x,ty:u.y,life:.5,col:'#c9ffd0',w:3})}}
}
// 봉인된 궤: 쓰러지면 그 자리에서 악마가 나옴. 한 진영에 악마는 1기뿐이라 새로 나오면 먼저 있던 악마는 사라짐. 환영과 침묵에 걸린 궤는 제외
// 사라지는 것(u.gone)은 죽은 것으로 세지 않음
function unsealStep(){
 for(const d of S.units.filter(u=>u.hp<=0&&!u.phantom)){const k=traitOf(d,'unseal');if(!k)continue;
  for(const o of S.units)if(o.side===d.side&&o.kind==k&&o.hp>0)o.gone=true;
  sortie(d.side,k,d.lane,d.x,d.y);const f=S.units.at(-1);f.bound=UNITS[k].bound;f.span=UNITS[k].span;
  castRite('unseal',d.side,d.x,d.y,60);note(f,'봉인이 풀렸다!','#ff8a5a')}
 for(const u of S.units)if(u.gone)castRite('reseal',u.side,u.x,u.y,u.r+24);
 S.units=S.units.filter(u=>!u.gone);
}
// 악마의 남은 시간. 이번 순간에 움직일 수 없으면 true
function fiendWait(u,dt){
 if(u.bound>0){u.bound-=dt;if(u.bound>1e-6)return true;u.bound=0;castRite('awaken',u.side,u.x,u.y,54,u.id);return false}
 u.span-=dt;if(u.span<=1e-6){u.span=0;u.gone=true;return true}
 return false;
}
// 속죄의 종: 에너지(t.charge)가 저절로 조금씩, 주변에서 유닛이 죽을 때마다(환영 제외) 많이 참. 가득 차면 울려 범위 안의 적 유닛을 모두 기절시킴. 울릴 상대가 없으면 찬 채로 기다림. 길은 상관없음
function bellStep(towers,dt){
 for(const t of towers){const b=BUILDINGS[t.kind];if(!b.knell||!built(t)||t.numb>0)continue;
  t.charge=Math.min(ENERGY.max,(t.charge??b.knell.start??0)+b.knell.rate*dt);if(t.charge<ENERGY.max-1e-6)continue;
  const list=S.units.filter(u=>u.side!==t.side&&u.hp>0&&dist(u,t)<rangeOf(t)+u.r);if(!list.some(u=>!(u.veil>0)&&!stopped(u)))continue;
  t.charge=0;for(const u of list){reveal(u);stunUp(t.side,u,b.stun)}castRite('bell',t.side,t.x,t.y,rangeOf(t))}
}
function bellMourn(towers){
 for(const t of towers){const k=BUILDINGS[t.kind].knell;if(!k||!built(t))continue;
  for(const d of S.units)if(d.hp<=0&&!d.phantom&&d.kind!='skeleton'&&dist(d,t)<rangeOf(t)+d.r){t.charge=Math.min(ENERGY.max,(t.charge??k.start??0)+k.death);S.fx.push({side:t.side,x:t.x,y:t.y,tx:d.x,ty:d.y,life:.35,col:'#ffe9a0',w:3})}}
}

// 응보의 가시관: 범위 안의 지상 적 유닛 u가 우리 편(유닛, 구조물, 본부)을 공격한 직후에 부름. 빗나간 공격도 셈. 겹치지 않고 가장 가까운 한 채만 되돌려 줌. 길은 상관없음
function avenge(u,tg){ // tg: 공격받은 것. 되돌려 주는 가시관 자신이면 피해가 약함. 그 공격으로 부서졌으면 되돌려 주지 않음
 if(u.hp<=0||u.phantom||airUnit(u))return;let t=null,best=1e9;
 for(const o of S.p[1-u.side].towers){if(!BUILDINGS[o.kind].avenge||!built(o)||o.numb>0)continue;const d=dist(o,u);if(d<rangeOf(o)+u.r&&d<best){best=d;t=o}}
 if(!t)return;t.struck=BUILD.calm;
 scorch(u,BUILDINGS[t.kind][t===tg?'avengeSelf':'avenge'],false,'',{k:'holy',side:t.side,soft:true});castRite('avenge',t.side,u.x,u.y,u.r+7,u.id,{tx:t.x,ty:t.y});
}

// 부활할 무덤: 범위 안의 우리 무덤 중 유닛의 가격이 높은 것부터
const reviveList=(side,x,y)=>gravesIn(x,y,MIRACLES.revive.r).filter(q=>q.side===side&&q.kind).sort((a,b)=>COST[b.kind]-COST[a.kind]).slice(0,MIRACLES.revive.count);
// 불멸을 받을 유닛: 범위 안에서 가장 가까운, 아직 걸리지 않은 아군 1명
const undyingPick=(side,x,y)=>S.units.filter(u=>u.side===side&&u.hp>0&&!isOrb(u)&&!(u.miracle>0)&&dist(u,{x,y})<MIRACLES.undying.r+u.r).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]||null;
const canMiracle=(side,k)=>S.phase=='round'&&!S.over&&(NATIONS[S.p[side].nation]?.miracles||[]).includes(k)&&S.p[side].faith>=MIRACLE_COST&&(k!='genesis'||!(S.p[side].genesis>0)&&S.p[side].base.hp<S.p[side].base.max);
// 기적 사용. 쓰지 못했으면 false
function useMiracle(side,k,x=0,y=0){
 if(!canMiracle(side,k))return false;
 const P=S.p[side],m=MIRACLES[k];let at={x,y,r:m.r}; // at: 빛기둥이 내려오는 곳
 if(k=='genesis'){const b=P.base;P.genesis=m.delay;note(b,m.name+'!','#fff3b0');at={x:b.x,y:b.y,r:b.r+60}}
 else if(k=='undying'){
  const u=undyingPick(side,x,y);if(!u)return false;
  u.miracle=m.time;note(u,'불멸!','#ffe08a');at={x:u.x,y:u.y,r:m.r};
 }else{
  const list=reviveList(side,x,y);if(!list.length)return false;
  S.graves=S.graves.filter(q=>!list.includes(q));
  for(const q of list){sortie(side,q.kind,q.lane,q.x,q.y);note(q,'부활!','#fff3b0');S.fx.push({beam:k,side,x:q.x,y:q.y,life:1.8,full:1.8})}
 }
 // 화면 전체의 빛과 글은 상대에게도 늘 보이고, 빛기둥은 상대의 시야 안일 때만 보임 (miraclefx.js)
 const life=MIRACLE_SHOW*(S.pvp?1:speed||1);S.fx.push({id:newId(),miracle:k,side,...at,life,full:life});
 P.faith-=MIRACLE_COST;return true;
}
