// 성국의 신앙심, 맹세, 기적. 종류와 수치는 config.js의 QUESTS(vow), BOON, MIRACLES
// S.p[side]의 faith: 신앙심, path: 첫 준비 시간에 고른 길(PATHS. 고르기 전에는 null), vows: 진행하는 맹세 이름, reroll: 맹세를 바꿀 수 있는 횟수(쓰지 않으면 쌓임), boons: 맹세마다 완료한 횟수
const boon=(side,id)=>S.p[side]&&S.p[side].boons[id]||0; // 드래곤은 진영이 없어서 0
// 금기된 타락이 활성 상태인지 (고른 동안 또는 1회 이상 완료해 영구히 금기 길에 선 동안)
const hasForbidden=side=>S.p[side]?.nation=='holy'&&(!!S.p[side].quests.forbidden||boon(side,'forbidden')>0);
// 금기 전용 자원 '죄악' 획득 (최대 BEAST_COST). 금기된 타락 상태에서만 쌓임
function gainCrimson(side,n){
 if(!hasForbidden(side)||!(n>0))return 0;
 const P=S.p[side],was=P.crimson||0;P.crimson=Math.min(BEAST_COST,was+n);
 return P.crimson-was;
}
// 무덤 소모 기록 ('금기된 타락' 맹세)
function usedGraves(side,n){if(n>0)questStep(side,(g,v)=>g.type=='grave'?v+n:v)}
// 신앙심 획득 (최대 MIRACLE_COST. 금기된 타락 상태에서는 신앙심 대신 '죄악'을 얻음)
function gainFaith(side,n,o){
 if(S.p[side].nation!='holy')return 0;
 if(hasForbidden(side)){
  const got=gainCrimson(side,n);
  if(got>0&&o)note(o,'죄악 +'+(Math.round(got*10)/10),'#d94b6b');
  return got;
 }
 const P=S.p[side],was=P.faith;P.faith=Math.min(MIRACLE_COST,was+n);
 const got=P.faith-was;if(!(got>0))return 0;
 P.grace+=got;
 if(o)note(o,'신앙심 +'+(Math.round(got*10)/10),'#fff3b0');
 return got;
}
// 유닛의 체력을 회복하고 실제로 회복한 양을 돌려줌. 헌신의 맹세에서 셈 (noVow가 참이면 세지 않음)
function healUnit(u,n,noVow=false){ // 화상에 걸려 있으면 줄어듦
 n=Math.min(n*healRate(u),u.max-u.hp);if(!(n>0)||u.hp<=0||u.iso>0)return 0;
 u.hp+=n;rung(u.side,u.lane);if(!noVow)questStep(u.side,(g,v)=>g.type=='heal'?v+n:v);return n;
}
// 본부의 체력을 최대 체력까지 회복 (헌신의 맹세에서는 세지 않음. noGrow가 참이면 공성탑 체력에도 더하지 않음)
function healBase(side,n,noGrow=false){const b=S.p[side].base;n=Math.min(n*healRate(b),b.max-b.hp);if(!(n>0)||b.hp<=0)return 0;b.hp+=n;if(!noGrow)grow(side,n);note(b,'+'+Math.ceil(n),'#8df09a');return n}
// 만물 창조: 시간이 지나면 본부의 체력을 모두 회복. 준비 시간에는 흐르지 않고 다음 라운드에 이어짐
function genesisStep(dt){
 for(let side=0;side<2;side++){const P=S.p[side],b=P.base;if(!(P.genesis>0)||b.hp<=0||(P.genesis-=dt)>1e-6)continue;
  P.genesis=0;healBase(side,b.max-b.hp);S.fx.push({side,x:b.x,y:b.y,r:b.r+30,life:.8,line:'#fff3b0',fill:'#fff3b066'},{beam:'genesis',side,x:b.x,y:b.y,life:1.2,full:1.2});tell(side,'만물 창조로 본부의 체력이 '+(b.hp<b.max-1e-6?'화상 때문에 절반만':'모두')+' 회복되었습니다.')}
}
// 자비의 맹세: 못 움직이게 된 적 유닛을 셈 (유닛마다 한 번만). 기절, 수면, 속박처럼 이동을 막는 효과를 새로 만들면 부를 것
function snared(side,t){
 if(!t.dazed&&!t.phantom)questStep(side,(g,n)=>g.type=='daze'?(t.dazed=true,n+1):n);
 if(!t.phantom&&!t.passioned&&S.p[side]?.quests.passion&&!S.p[side].quests.passion.done&&nearHolyTower(side,t)){t.passioned=true;questStep(side,(g,n)=>g.type=='passion'?n+1:n)}
}
const mercyMul=side=>1+BOON.daze*boon(side,'mercy'); // 자비의 맹세: 모든 방해 효과 시간 배수
// 기절(stun)과 수면(sleep). fromTower: 공격 건물 기본 공격이면 '주문 돌파' 트리거에서 제외
function daze(side,t,key,time,fromTower=false){
 if(t.iso>0||t.miracle>0||typeof hasLeadWard=='function'&&hasLeadWard(t))return;
 t[key]=time*mercyMul(side);snared(side,t);
 if(!fromTower&&UNITS[t.kind]&&t.side!==side)spellBreakTrigger(t.side);
}
// 이번에 죽은 유닛: 성국은 신앙심 1(해골 병사·금기된 타락은 제외), 상대는 정의의 맹세. 환영은 제외. suicide: 자폭하거나 희생된 유닛은 처치로 세지 않음
function mourn(){for(const u of S.units)if(u.hp<=0&&!u.phantom){if(!UNITS[u.kind].summon&&!u.gated&&!u.revived&&!u.cloned&&!u.turned&&u.merc===undefined&&!hasForbidden(u.side))gainFaith(u.side,1);if(!u.suicide&&!u.eaten&&!u.cloned)questStep(1-u.side,(g,n)=>g.type=='slay'?n+1:n);
 questStep(u.side,(g,n)=>g.type=='fall'&&(g.kind?u.kind==g.kind:UNITS[u.kind].golem)?n+1:n)}} // 학회의 연구: 쓰러진 아군 골렘
// 이번에 부서진 건물(설치물 제외)
function razed(towers){for(const t of towers)if(t.hp<=0&&!t.demolished&&!t.converted&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost)questStep(1-t.side,(g,n)=>g.type=='raze'?n+1:n)}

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
 if(!side&&typeof tutorAllowUse=='function'&&!tutorAllowUse('card',id))return false;
 const P=S.p[side];P.path=id;P.vows=QUESTS[id]?[id]:[];
 if(id=='forbidden'){P.faith=0;autoQuest(side)}else drawVows(side);tell(side,`'${(QUESTS[id]||BALANCE).name}'을 선택했습니다.`);return true;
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
 if(id=='offering')for(const t of P.towers)if(t.hp>0&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost){const n=BUILDINGS[t.kind].hp*BOON.towerHp;t.max+=n;if(!t.build)t.hp+=n} // 이미 있는 건물에도 적용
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

// ---- 배교자 ----
// q.sin: 배신까지 남은 시간. 그 전에 누가 어떤 방법으로든 무덤을 쓰면 배신하지 않음. u.turned: 상대편으로 일어난 배교자, u.risen: 기적으로 되살아난 유닛
const HEIRS=['necro','graveknight']; // 배교자의 에너지를 받고, 그 무덤을 먼저 쓰는 유닛
// 쓰러질 때 에너지와 배신이 있는 배교자인지. 제물(suicide), 먹이(eaten), 복제, 되살아난 것, 침묵에 걸린 것은 아님
const sinful=u=>!u.phantom&&!u.suicide&&!u.eaten&&!u.cloned&&!u.revived&&!u.risen&&!u.gated&&!u.turned&&!!traitOf(u,'sin');
function sinEnergy(d){
 const s=UNITS[d.kind].sin;
 for(const u of S.units){
  if(u.side!==d.side||u.hp<=0||u.phantom||!HEIRS.includes(u.kind)||dist(u,d)>s.r)continue;
  const was=energyOf(u);addEnergy(u,s.energy);if(energyOf(u)<=was)continue; // 이미 가득하거나 에너지가 봉인됨
  S.fx.push({side:d.side,x:d.x,y:d.y,tx:u.x,ty:u.y,life:.8,guilt:1},{side:d.side,x:u.x,y:u.y,text:'+'+s.energy,low:1,col:'#ff8a94',life:1});
 }
}
// 무덤을 써서 없앰. 무덤을 쓰는 것을 새로 만들면 S.graves를 직접 거르지 말고 이것을 부를 것
function spendGraves(list){
 S.graves=S.graves.filter(q=>!list.includes(q));
 for(const q of list)if(q.sin>0)S.fx.push({side:q.side,x:q.x,y:q.y,text:'회개',low:1,col:'#fff3b0',life:1});
}
// 배신을 기다리는 상대의 무덤은 사령술사, 무덤 기사, 납골당이 고르지 않음 (스스로 배신을 막지 않게)
const foeSin=(side,q)=>q.sin>0&&q.side!==side;
// 사령술사와 무덤 기사가 쓸 무덤: 배신을 기다리는 우리 배교자의 것(남은 시간이 짧은 것부터), 없으면 가장 가까운 것
const graveFor=(u,r)=>S.graves.filter(q=>dist(q,u)<=r&&!foeSin(u.side,q)).sort((a,b)=>(a.sin>0?a.sin:1e9)-(b.sin>0?b.sin:1e9)||dist(a,u)-dist(b,u))[0];
function sinStep(dt){
 for(const q of[...S.graves]){
  if(!(q.sin>0)||(q.sin-=dt)>1e-6)continue;
  const side=1-q.side;S.graves=S.graves.filter(o=>o!==q);
  sortie(side,q.kind,q.lane,q.x,q.y);const u=S.units.at(-1);u.hp=Math.max(1,u.max*UNITS[q.kind].sin.hp);u.turned=true;
  S.fx.push({side:q.side,x:q.x,y:q.y,text:'배신!',low:1,col:'#ff4a5a',life:1},{side:q.side,x:q.x,y:q.y,r:34,life:.7,line:'#ff4a5a',fill:'#a0102055'});
 }
}
const gravesIn=(x,y,r)=>S.graves.filter(q=>dist(q,{x,y})<=r);
// 노쇠, 부패, 순간 결빙, 마나탄을 받을 대상: 범위 안에서 가장 가까운, 보이는 적 1명 또는 건물 1개. 없으면 null
function cursed(side,k,x,y){
 const sp=SPELLS[k],at={x,y},eye=eyes(side),list=[...(sp.foe=='building'?[]:S.units.filter(u=>u.side!=side)),...(sp.foe=='unit'?[]:S.p[1-side].towers.filter(t=>t.lane!==null&&(sp.foe=='any'||!BUILDINGS[t.kind].wall)))];
 return list.filter(t=>t.hp>0&&!(t.iso>0)&&(k!='bookmark'||sealable(t))&&dist(t,at)<sp.r+t.r&&seenBy(eye,t)&&!nulled(side,t)).sort((a,b)=>dist(a,at)-dist(b,at))[0]||null;
}
// 성국 주문과 마나탄의 이펙트를 남김. 모양과 소리는 ritefx.js, 숫자는 보이는 시간(초. 배속과 관계없이 같음). on: 따라다닐 유닛의 id
const RITE_TIME={fireShot:1,riftPass:.6,riftSpit:.7,riftMove:.7,riftEnd:.8,riftBreak:1.1,hired:1.2,obsNova:.7,obsWard:1.1,obsCrash:1,whaleFall:2.4,bookmark:1.3,hurlLand:1.2,salute:1.8,late:1.5,dreamUp:.9,dreamFall:1.7,mocked:1.1,devoted:1.8,drop:.7,absolved:1.1,vowed:1.8,tolled:2,renewed:1,censed:1.9,stigma:1,branded:.9,sealed:1.6,elquines:2,elquineEnd:1.5,quelled:1.2,offered:2.4,bloodpull:1.1,abszero:1.8,isolate:1.7,salamander:1.5,salamanderUp:1.7,fault:1.5,faultUp:1.5,faultOut:1.3,iceform:1.5,icewallEnd:1,encase:1.4,encaseEnd:1,distort:1.1,distorted:1.1,studied:1.6,swallow:1.5,aegis:1.6,taunt:1.2,fortress:1.5,demolish:1.4,truce:1.6,heir:1.4,wasteland:1.6,convert:1.8,talion:1.4,deathless:1.6,mirrorworld:1.6,midas:1.5,singularity:1.6,bless:1.4,curse:1.5,heal:1.9,recover:1.8,ascend:1.9,soul:2,sanctum:2,banish:1.6,banished:1.5,nullify:1.8,raise:1.6,risen:1.7,wither:1.8,rot:1.8,sacrifice:2,reap:1.7,reaped:1.1,beastWound:1.4,beastReborn:1.6,dream:2.3,purge:1.5,purged:1.5,shield:1.5,shielded:1.7,charge:1.4,charged:1.2,boltHit:.8,brandPop:.8,netShot:.8,netted:1.2,oil:1.3,plague:1.6,plagued:1.3,plaguePop:.9,decoy:1.5,stargaze:1.4,stargazed:2,vanish:1.4,vanished:1.1,bell:1.7,avenge:.55,unseal:2.2,awaken:1.3,reseal:1.5,hush:1.5,judgment:1.9,freed:1.2,relic:1.4,pulse:.9,boltArc:.45,chain:.9,chainArc:.95};
function castRite(rite,side,x,y,r,on,more){const full=RITE_TIME[rite]*flowRate();S.fx.push({id:newId(),rite,side,x,y,r,life:full,full,...(on?{on}:{}),...more})}
// 축복과 저주가 쓴 뒤 시간이 지나 효과를 냄
// 화염 장벽이 가로지르는 길의 방향. S.hells에 dir이 있으면 원이 아니라 길을 가로지르는 네모 범위
const fireStrip=(x,y)=>({dir:onLane([0,1,2].map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0].l,{x,y}).dir});
// 화염 장벽 너비의 절반. 비스듬한 장벽은 가운데 길에 선 것이라 더 넓음
const fireWide=z=>SPELLS.firewall.wide*laneK(Math.abs(z.dir.x*z.dir.y)>.1?1:0);
const inHell=(z,o)=>z.dir?Math.abs(along(z,o))<SPELLS.firewall.half+o.r&&Math.abs((o.x-z.x)*z.dir.y-(o.y-z.y)*z.dir.x)<fireWide(z)+o.r:dist(o,z)<z.r+o.r;
function ripen({k,side,x,y,blue,mix}){
 const sp=SPELLS[k];
 if(RITE_TIME[k])castRite(k,side,x,y,sp.r);
 if(k=='raise'){const list=raiseList(x,y);for(const q of list)castRite('risen',side,q.x,q.y,11);raiseGraves(side,list)}
 else if(k=='firewall')S.hells.push({side,x,y,r:sp.r,t:sp.time,every:sp.every,next:sp.every,dmg:sp.dmg*azureDmg(blue),...(blue?{blue:1}:{}),mix,...fireStrip(x,y)});
 else if(k=='sanctum')S.sanctums.push({side,x,y,r:sp.r});
 else if(k=='reap')S.hells.push({side,x,y,r:sp.r,t:sp.time,reap:true,got:0});
 else if(k=='fuse')fuseGraves(side,x,y);
 else if(k=='elquines'){callElquine(side,x,y);if(mix)for(const u of S.units)if(!isOrb(u)&&dist(u,{x,y})<sp.r+u.r)fuseHit(side,u,mix)} // 원소 융합: 나오는 순간 둘레의 적
 if(k!='firewall')S.fx.push({spell:true,x,y,r:sp.r,life:SPELL_SHOW,side,line:sp.line,fill:sp.fill});
}
// 치유(regen: 범위 안의 아군, recover: 크게 회복하는 1명)와 성역의 회복. 성역이 겹쳐도 한 번만 회복
function faithStep(dt){
 const sp=SPELLS.heal;
 for(const u of S.units){if(u.hp<=0)continue;
  if(u.regen>0){healUnit(u,sp.hp/sp.time*PACE*mendRoll(u,'heal',Math.min(dt,u.regen)));u.regen-=dt}
  if(u.recover>0){healUnit(u,sp.main.hp/sp.time*PACE*mendRoll(u,'recover',Math.min(dt,u.recover)));u.recover-=dt}
  if(S.sanctums.some(z=>z.side==u.side&&dist(z,u)<z.r+u.r))healUnit(u,SPELLS.sanctum.hp*mendRoll(u,'sanctum',dt))}
}

// 공양 제단: 매 턴 출격이 끝난 뒤, 제단마다 가장 가까운 아군 유닛 1명을 처치 (거리와 길은 상관없음). 강림 의식을 마치면 멈춤
function altarTurn(side){
 for(const t of S.p[side].towers){if(S.p[side].quests.ritual?.done)return;if(!BUILDINGS[t.kind].offer||!built(t))continue;
  const u=S.units.filter(u=>u.side==side&&u.hp>0&&!u.phantom&&!u.turned&&!(u.iso>0)&&!u.bond&&!UNITS[u.kind].sacred).sort((a,b)=>dist(a,t)-dist(b,t))[0];if(!u)continue;
  const sacHp=u.hp;u.hp=0;u.suicide=true;gainCrimson(side,sacHp*.5);note(u,'공양!','#ff6b6b');offerUp(u,t,dist(u,t)<=450?'altar':'blade');
  questWorthier(side,u);questStep(side,(g,n)=>g.type=='offer'?n+1:n)}
}
// 대천사와 타천사의 스킬: 보고 있는 방향의 범위 안에 적 유닛이 없으면 쓰지 않고 에너지가 찬 채로 기다림(false)
function ahead(u){const f=u.face||S.p[1-u.side].base,d=dist(u,f)||1;return{x:(f.x-u.x)/d,y:(f.y-u.y)/d}}
const skillDmg=(u,n)=>n*(u.power??1)*bloodOf(u)*(u.cowed>0?TROVE.cards.dFear.weak:1)*(u.wither>0?SPELLS.wither.weak:1);
function dropSwords(u,{len:L,half,n,dmg}){
 const d=ahead(u),list=S.units.filter(o=>{const x=o.x-u.x,y=o.y-u.y,a=x*d.x+y*d.y;return o.side!=u.side&&o.hp>0&&!immune(o)&&a>=0&&a<=L+o.r&&Math.abs(x*d.y-y*d.x)<=half+o.r});
 if(!list.some(o=>!(o.veil>0))||tripped(u))return false;
 for(const o of list)scorch(o,skillDmg(u,dmg),true,'',{k:'holy',lag:.2,foot:true}); // lag: 하늘에서 떨어지는 칼이 꽂히는 때
 S.fx.push({side:u.side,swords:n,half,x:u.x,y:u.y,tx:u.x+d.x*L,ty:u.y+d.y*L,life:.7});return true;
}
function openHell(u,{ahead:far,r,time,every,dmg}){
 const d=ahead(u),z={side:u.side,x:u.x+d.x*far,y:u.y+d.y*far,r,t:time,every,next:every,dmg:skillDmg(u,dmg)};
 if(!S.units.some(o=>o.side!=u.side&&o.hp>0&&!(o.veil>0)&&!immune(o)&&dist(o,z)<r+o.r)||tripped(u))return false; // 피해를 받지 않는 가고일만 있으면 아낌
 S.hells.push(z);note(u,'지옥불!','#ff7a2e');return true;
}
// z.first: 전장 용광로의 용암 덩이가 떨어지는 순간의 피해. 한 번 준 뒤에는 z.dmg
// S.hells: 타천사의 지옥불, 학회의 화염 장벽(dir), 거대 골렘의 지진(quake, 공중 유닛은 맞지 않음), 눈보라(ice, 건물과 설치물도 맞고 빙결에 걸림), 전장 용광로의 용암(lava, 공중 유닛은 맞지 않고, 빙결에 걸린 적은 건물의 공격처럼 반드시 치명타를 맞고 빙결이 풀림), 기름 웅덩이(oil), 영혼 수확(reap), 종말의 짐승 피바다(blood, 지상 적 피해·둔화, 아군 언데드·악마 강화)
function hellStep(dt){
 const oilSeen=new Set();
 for(const z of S.hells){z.t-=dt;if(z.reap)continue;if(z.pyre){pyreStep(z,dt);continue}if(z.fault){faultStep(z);continue}
  if(z.oil){
   const tr=SPELLS.oil.trip,hit=z.tripped||(z.tripped=[]);
   for(const u of S.units){
    if(u.side===z.side||u.hp<=0||!UNITS[u.kind]||airUnit(u)||isOrb(u)||!inHell(z,u))continue;
    if(oilSeen.has(u))continue;oilSeen.add(u);
    if(hit.includes(u.id)||!u.moved||stopped(u)||u.root>0||u.sv>0||u.dash||u.rush>0||u.miracle>0||typeof hasLeadWard=='function'&&hasLeadWard(u))continue;
    u.oilT=(u.oilT||0)+dt;
    if(u.oilT<tr.every-1e-6)continue;
    u.oilT-=tr.every;
    if(Math.random()<tr.rate){hit.push(u.id);daze(z.side,u,'stun',tr.stun);note(u,'미끄러짐!',SPELLS.oil.line)}
   }
   continue;
  }
  z.next-=dt;
  if(z.next<=1e-6){z.next+=z.every;for(const o of[...S.units,...(z.ice?S.p[1-z.side].towers.filter(t=>t.lane!==null):[])])if(o.side!=z.side&&o.hp>0&&!((z.quake||z.lava||z.blood)&&airUnit(o))&&inHell(z,o)){if(z.lava){const n=z.first||z.dmg;if(o.chill>0){shot(z.from,o,n,true,'fire',z);thaw(o)}else scorch(o,n,!!z.first,'fire',{k:'fire',soft:!z.first});kindle(o,z.side);resent(o,z.from);continue}scorch(o,z.dmg,false,z.ice?'ice':z.dir?'fire':'',z.ice?{k:'frost',soft:true,side:z.side}:z.dir?{k:'fire',soft:true,side:z.side,firm:z.blue}:z.blood?{k:'dark',soft:true,side:z.side}:{k:z.quake?'rock':'fire',side:z.side,quake:!!z.quake,art:true},z.blue?{blue:1}:undefined);if(z.ice)chillUp(o);if(z.dir)kindle(o,z.side);if(z.mix)fuseHit(z.side,o,z.mix)}z.first=0}}
 S.hells=S.hells.filter(z=>z.t>1e-6);
}
// 종말의 짐승 피바다 장판 판정. ally=true면 아군 언데드·악마 강화, false면 적 지상 유닛 둔화
const inBloodSea=(u,ally)=>!airUnit(u)&&S.hells.some(z=>z.blood&&z.t>1e-6&&(ally?z.side===u.side&&(UNITS[u.kind]?.race=='undead'||UNITS[u.kind]?.race=='demon'):z.side!==u.side)&&dist(z,u)<z.r+u.r);
// 종말의 짐승 매 프레임 처리: 마흔두 달의 혈세(본부 체력 지속 소모), 치명상 치유·각성, 피바다 장판 생성
function beastStep(dt){
 const st=UNITS.beast,bs=st.bloodSea,rv=st.revive;
 for(const u of S.units){
  if(u.kind!='beast'||u.hp<=0||u.phantom)continue;
  const P=S.p[u.side];
  if(P.base.hp>0){P.base.hp-=st.tax.dps*dt;u.taxNote=(u.taxNote||0)+dt;if(u.taxNote>=2){u.taxNote-=2;note(P.base,'-'+Math.round(st.tax.dps*2),'#ff4a5a')}}
  if(u.reborn===1){
   u.reviveT-=dt;
   if(u.reviveT<=1e-6){
    u.reviveT=0;u.reborn=2;u.hp=Math.min(u.max,u.max*rv.hp);
    for(const o of S.units)if(o.side!==u.side&&o.hp>0&&!isOrb(o)&&dist(o,u)<=rv.r+o.r){daze(u.side,o,'stun',rv.stun);reveal(o)}
    castRite('beastReborn',u.side,u.x,u.y,rv.r,u.id);note(u,'상처가 나았다!','#ff4a5a');
   }
   continue;
  }
  if(!stopped(u)){
   u.seaT=(u.seaT||0)-dt;
   if(u.seaT<=0&&!S.hells.some(z=>z.blood&&z.side===u.side&&z.t>1e-6&&dist(z,u)<36)){
    u.seaT=bs.dropEvery;S.hells.push({side:u.side,x:u.x,y:u.y,r:bs.r,t:bs.time,every:bs.every,next:bs.every,dmg:bs.dmg,blood:true});
   }
  }
 }
}
// 저주 : 영혼 수확 — 영역 안에서 유닛(환영·구체 제외)이 쓰러지면 본부 체력 회복. 겹쳐도 한 번만, 해골 병사는 절반, 한 번에 cap까지. 적 유닛 사망으로 회복한 양은 죄악에 100% 반영
function reapStep(){
 const sp=SPELLS.reap,zones=S.hells.filter(z=>z.reap&&z.t>1e-6&&z.got<sp.cap);if(!zones.length)return;
 for(const u of S.units){if(u.hp>0||u.phantom||isOrb(u))continue;
  for(const side of[0,1]){
   const z=zones.find(z=>z.side===side&&z.got<sp.cap&&dist(u,z)<z.r+u.r);if(!z)continue;
   const want=Math.min((u.kind=='skeleton'?sp.base/2:sp.base)*dice(),sp.cap-z.got);
   const got=want>0?healBase(side,want):0;
   if(got>0){z.got+=got;if(u.side!==side)gainCrimson(side,got);if(z.got>=sp.cap-1e-6)z.t=0;castRite('reaped',side,u.x,u.y,u.r)}
  }}
}

// 저주 : 역병. u.plague: 남은 시간, u.pest: 지난 피해부터 흐른 시간, u.hops: 죽을 때 더 옮을 수 있는 횟수. 다시 걸리면 시간만 다시 셈
function infect(u,hops){if(u.miracle>0||u.iso>0)return;const on=u.plague>0;if(!on)u.pest=0;u.hops=on?Math.max(u.hops,hops):hops;u.plague=SPELLS.plague.time*mercyMul(1-u.side)}
function plagueStep(dt){
 const{every,dmg,held}=SPELLS.plague;
 for(const u of S.units){if(!(u.plague>0)||u.hp<=0)continue;u.plague-=dt;u.pest+=dt;if(u.plague<=1e-6)u.plague=0;if(u.pest<every-.001)continue;u.pest-=every;scorch(u,dmg*(stopped(u)||u.root>0&&!(u.rush>0)?held:1),false,'',{k:'dark',w:.7,soft:true})}
}
// 역병에 걸린 채 죽은 유닛은(누가 처치했든) 폭발해 주변 적에게 피해를 주고, 남은 전염 횟수가 있으면 가까운 미감염 적에게 옮음. 폭발로 역병 걸린 적이 쓰러지면 이어서 폭발함
function plagueSpread(){
 const{jump,spread,blast,boom}=SPELLS.plague;let d;
 while(d=S.units.find(u=>u.hp<=0&&u.plague>0&&!u.phantom)){
  const hops=d.hops||0;d.plague=0;d.hops=0;d.plagued=true;
  if(hops>0)for(const u of S.units.filter(u=>u.side===d.side&&u.hp>0&&!(u.plague>0)&&!u.phantom&&!isOrb(u)&&dist(u,d)<=jump).sort((a,b)=>dist(a,d)-dist(b,d)).slice(0,spread)){infect(u,hops-1);castRite('plagued',1-d.side,d.x,d.y,u.r,0,{tx:u.x,ty:u.y})}
  castRite('plaguePop',1-d.side,d.x,d.y,blast);
  for(const u of S.units)if(u.side===d.side&&u.hp>0&&!isOrb(u)&&dist(u,d)<=blast+u.r)scorch(u,boom,true,'',{k:'dark',from:d,side:1-d.side});
 }
}
// ---- 사망 능력 통합 처리 & 장송 사제 강화 ----
function dirgeOf(u){
 const p=S.units.find(o=>o.side===u.side&&o!==u&&o.hp>0&&!o.phantom&&!!traitOf(o,'dirge')&&dist(o,u)<=UNITS.dirgepriest.dirge.r);
 if(p){S.fx.push({side:p.side,x:p.x,y:p.y,r:44,life:.6,line:'#c9b0ff',fill:'#7a5fd044'});note(p,'장송 강화!','#d9c8ff');if(!S.pvp||p.side===0||seenBy(eyes(0),p))playWide('bell')}
 return p||null;
}
function runRelic(d,boost){
 const m=traitOf(d,'relic');if(!m||d.phantom)return;
 castRite('relic',d.side,d.x,d.y,m.r);
 const rt=m.root*(boost?2:1)*mercyMul(d.side);
 for(const u of S.units)if(u.side!==d.side&&u.hp>0&&!isOrb(u)&&!(u.miracle>0)&&dist(u,d)<=m.r){u.root=Math.max(u.root||0,rt);reveal(u);snared(d.side,u)}
 const times=boost?2:1;
 for(let k=0;k<times;k++)for(const u of S.units.filter(u=>u.side===d.side&&u.hp>0&&u.hp<u.max&&!isOrb(u)&&dist(u,d)<=m.r).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,m.n)){note(u,'+'+Math.ceil(healUnit(u,m.hp*dice())),'#8df09a');S.fx.push({side:d.side,x:d.x,y:d.y,tx:u.x,ty:u.y,life:.5,col:'#c9ffd0',w:3})}
}
function runHushDeath(d,boost){
 const hd=traitOf(d,'hushDeath');if(!hd||d.phantom||d.went||d.gone||d.fade)return;
 const dur=(boost?hd.dirgeTime:hd.time)*mercyMul(d.side);
 S.fx.push({side:d.side,x:d.x,y:d.y,r:hd.r,life:.7,line:'#c9b8ea',fill:'#7c6b9a33'});
 for(const u of S.units)if(u.side!==d.side&&u.hp>0&&!isOrb(u)&&!(u.miracle>0)&&gapTo(d,u)<=hd.r){const t=dur/tough(u);u.hush=Math.max(u.hush||0,t);u.aura=u.breath=0;reveal(u)}
}
function runUnseal(d,boost){
 const k=traitOf(d,'unseal');if(!k||d.phantom)return;
 for(const o of S.units)if(o.side===d.side&&o.kind==k&&o.hp>0)o.gone=true;
 sortie(d.side,k,d.lane,d.x,d.y);const f=S.units.at(-1);f.bound=UNITS[k].bound;f.span=UNITS[k].span;
 if(boost){f.max=Math.round(f.max*UNITS.dirgepriest.dirge.fiendHp);f.hp=f.max}
 castRite('unseal',d.side,d.x,d.y,60);note(f,'봉인이 풀렸다!','#ff8a5a');
}
function runRegurgitate(d,boost){
 const dv=traitOf(d,'devour');if(!dv||!d.ate||d.revived||d.phantom||d.went||d.gone||d.fade)return;
 const cnt=((d.ateAge||0)>=dv.full?2:1)+(boost?UNITS.dirgepriest.dirge.cloneAdd:0);
 for(let i=0;i<cnt;i++){
  sortie(d.side,d.ate,d.lane,d.x+(cnt>1?(i-(cnt-1)/2)*16:0),d.y);
  const c=S.units.at(-1);if(c){c.hp=Math.max(1,c.max*dv.cloneHp);c.cloned=true;c.decayT=0}
 }
 S.fx.push({side:d.side,x:d.x,y:d.y,r:38,life:.6,line:'#ffe08a',fill:'#f2c14e44'});
 note(d,`복제 ${cnt}기!`,'#ffe08a');
}
function deathAbilities(list){
 for(const d of list){
  if(d.hp>0||d.phantom||d.went||d.gone||d.fade||d.deathDone)continue;
  d.deathDone=true;
  const has=!!(traitOf(d,'relic')||traitOf(d,'hushDeath')||traitOf(d,'unseal')||traitOf(d,'garden')||d.ate&&traitOf(d,'devour'));
  if(!has)continue;
  const boost=!!dirgeOf(d);
  if(traitOf(d,'relic'))runRelic(d,boost);
  if(traitOf(d,'hushDeath'))runHushDeath(d,boost);
  if(traitOf(d,'unseal'))runUnseal(d,boost);
  if(traitOf(d,'garden')){const gg=UNITS[d.kind].garden;makeGarden({side:d.side,x:d.x,y:d.y,r:gg.r,delay:gg.delay,hold:boost?UNITS.dirgepriest.dirge.gardenHold:gg.hold,foes:SPELLS.deathless.foes})}
  if(d.ate&&traitOf(d,'devour'))runRegurgitate(d,boost);
 }
}
// 순교자·침묵의 수도자·봉인된 궤·굶주린 성물함의 사망 능력 일괄 처리
function relicStep(){deathAbilities(S.units.filter(u=>u.hp<=0))}
function unsealStep(){
 for(const u of S.units)if(u.gone&&u.kind!='firesprite')castRite('reseal',u.side,u.x,u.y,u.r+24);
 S.units=S.units.filter(u=>!u.gone);
}
// 굶주린 성물함: 출격 3초 뒤 120 안의 1·2티어 아군을 삼킴. 복제는 매초 최대 체력 4% 감소
function reliquaryStep(dt){
 const dv=UNITS.reliquary.devour;
 for(const u of [...S.units]){
  if(u.hp<=0||u.kind!='reliquary'||u.phantom||u.revived)continue;
  u.aliveT=(u.aliveT||0)+dt;
  if(u.ate){u.ateAge=(u.ateAge||0)+dt;continue}
  if(u.aliveT<dv.wait-1e-6||stopped(u)||!traitOf(u,'devour'))continue;
  const prey=S.units.filter(o=>o!==u&&o.side===u.side&&o.hp>0&&o.lane===u.lane&&!o.phantom&&!(o.iso>0)&&!o.cloned&&!o.gated&&!o.revived&&!o.turned&&!o.chest&&o.kind!='reliquary'&&!UNITS[o.kind].summon&&!UNITS[o.kind].levy&&tierOf(o.kind,u.side)<=2&&dist(o,u)<=dv.r).sort((a,b)=>dist(a,u)-dist(b,u))[0];
  if(!prey)continue;
  offerUp(prey,u,'maw');u.ate=prey.kind;u.ateAge=0;
  prey.hp=0;prey.eaten=true;
  note(u,nameOf(prey.kind)+' 포식!','#ffe08a');
  if(!UNITS[prey.kind].summon&&!hasForbidden(prey.side))gainFaith(prey.side,1);
  deathAbilities([prey]);
  S.units=S.units.filter(o=>o!==prey);
 }
}
function cloneDecayStep(dt){
 const dv=UNITS.reliquary.devour;
 for(const c of S.units){
  if(!c.cloned||c.hp<=0)continue;
  c.decayT=(c.decayT||0)+dt;
  if(c.decayT<dv.decayEvery-1e-6)continue;
  c.decayT-=dv.decayEvery;
  c.hp-=c.max*dv.decay;
  if((c.miracle>0||inGarden(c))&&c.hp<1)c.hp=1;
  if(c.hp<=1e-6){c.hp=0;c.suicide=true}
 }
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
  t.charge=Math.min(ENERGY.max,(t.charge??b.knell.start??0)+b.knell.rate*dt*towerRate(t)*leadEnergyMul(t));if(t.charge<ENERGY.max-1e-6)continue;
  const list=S.units.filter(u=>u.side!==t.side&&u.hp>0&&dist(u,t)<rangeOf(t)+u.r);if(!list.some(u=>!(u.veil>0)&&!stopped(u)))continue;
  t.charge=0;for(const u of list){reveal(u);stunUp(t.side,u,b.stun)}castRite('bell',t.side,t.x,t.y,rangeOf(t))}
}
function bellMourn(towers){
 for(const t of towers){const k=BUILDINGS[t.kind].knell;if(!k||!built(t))continue;
  for(const d of S.units)if(d.hp<=0&&!d.phantom&&d.kind!='skeleton'&&dist(d,t)<rangeOf(t)+d.r){t.charge=Math.min(ENERGY.max,(t.charge??k.start??0)+k.death*leadEnergyMul(t));S.fx.push({side:t.side,x:t.x,y:t.y,tx:d.x,ty:d.y,life:.35,col:'#ffe9a0',w:3})}}
}
// 천국의 문: 범위 안의 아군·적 죽음(외곽이면 out배, 반올림 없이 누적)이 need(20)이 되면 혼혈 천사 1기 출격
const gateSkip=d=>d.hp>0||d.phantom||isOrb(d)||d.kind=='skeleton'||d.suicide||d.eaten||d.cloned||d.gated||d.went||d.gone||d.fade||d.merged;
function gateSpawn(t){
 const g=BUILDINGS[t.kind].gate,q=onLane(t.lane,t);
 sortie(t.side,g.spawn,t.lane,q.x,q.y);
 const u=S.units.at(-1);if(u){u.gated=true;u.off={x:0,y:0}}
 t.stock=Math.round(((t.stock||0)-g.need)*10)/10;
 note(t,nameOf(g.spawn)+' 출격!','#ffe08a');
 S.fx.push({side:t.side,x:t.x,y:t.y,tx:q.x,ty:q.y,life:.7,col:'#fff3b0',w:5},{beam:'revive',side:t.side,x:q.x,y:q.y,life:1.1,full:1.1});
 if(!S.pvp||t.side===0||seenBy(eyes(0),t))playWide('miracle');
}
function gateTurn(side){
 for(const t of S.p[side].towers){const g=BUILDINGS[t.kind].gate;if(!g||!built(t)||t.converted)continue;
  t.gateSent=0;if((t.stock||0)>=g.need-1e-6)gateSpawn(t)}
}
function gateMourn(towers){
 if(S.phase!='round')return;
 for(const t of towers){const g=BUILDINGS[t.kind].gate;if(!g||!built(t)||t.converted)continue;
  const add=remote(t)?g.out:1,r=rangeOf(t);
  for(const d of S.units){if(gateSkip(d)||dist(d,t)>=r+d.r)continue;
   const late=standOver(),cap=t.gateSent||late?g.need:Infinity;
   t.stock=Math.min(cap,Math.round(((t.stock||0)+add)*10)/10);
   S.fx.push({side:t.side,x:t.x,y:t.y,tx:d.x,ty:d.y,life:.35,col:'#fff3b0',w:2.5});
   if(!t.gateSent&&!late&&t.stock>=g.need-1e-6){t.gateSent=1;gateSpawn(t)}}}
}

// 응보의 가시관: 범위 안의 지상 적 유닛 u가 우리 편(유닛, 구조물, 본부)을 공격한 직후에 부름. 빗나간 공격도 셈. 겹치지 않고 가장 가까운 한 채만 되돌려 줌. 길은 상관없음
function madonnaFlush(towers){
 for(const m of towers){
  const w=BUILDINGS[m.kind].weep;if(!w||!built(m)||m.hp<=0)continue;
  while((m.wept||0)>=w.need-1e-6){
   m.wept-=w.need;const r=rangeOf(m);
   for(const u of S.units)if(u.side===m.side&&u.hp>0&&!u.phantom&&!isOrb(u)&&dist(u,m)<=r)healUnit(u,w.heal*dice());
   S.fx.push({side:m.side,x:m.x,y:m.y,r,life:.7,line:'#8fc8ff',fill:'#8fc8ff33'});
   note(m,'눈물의 치유!','#8fc8ff');
  }
 }
}
function swordangelStep(towers,dt){
 const rest=BUILDINGS.moon.shove.rest,bigMul=BUILDINGS.moon.shove.big;
 for(const t of towers){
  const s=BUILDINGS[t.kind].smite;if(!s||!built(t)||t.numb>0){t.wind=0;continue}
  if(t.wind>0){
   t.wind-=dt;if(t.wind>1e-6)continue;
   t.wind=0;t.cd=s.every;if(laneTruce(t.lane))continue;
   const r=rangeOf(t),foes=S.units.filter(u=>u.side!==t.side&&u.hp>0&&!isOrb(u)&&u.lane===t.lane&&dist(u,t)<=r);
   for(const u of foes){
    scorch(u,s.dmg,false,'',{k:'holy',side:t.side});
    if(u.hp>0&&!airUnit(u)&&!(u.miracle>0)&&!(u.shoved>S.now)){u.shoved=S.now+rest;u.dash=null;u.sv=s.push*(BIG_SHOVE.includes(u.kind)?bigMul:1)}
   }
   for(const f of S.p[1-t.side].towers)if(f.march&&f.hp>0&&f.lane===t.lane&&dist(f,t)<=r)scorch(f,s.dmg,false,'',{k:'holy',side:t.side});
   S.fx.push({side:t.side,x:t.x,y:t.y,r,life:.6,line:'#ffe08a',fill:'#fff3b044'});
   continue;
  }
  t.cd=Math.max(0,(t.cd||0)-dt);
  if(t.cd>1e-6||laneTruce(t.lane))continue;
  const r=rangeOf(t);
  const cnt=S.units.filter(u=>u.side!==t.side&&u.hp>0&&!isOrb(u)&&!(u.veil>0)&&u.lane===t.lane&&dist(u,t)<=r).length+S.p[1-t.side].towers.filter(f=>f.march&&f.hp>0&&f.lane===t.lane&&dist(f,t)<=r).length;
  if(cnt>=s.min){t.wind=s.wind;note(t,'심판 준비!','#ffe08a')}
 }
}
function avenge(u,tg,ctx=null){ // tg: 공격받은 것. 되돌려 주는 가시관 자신이면 피해가 약함. 그 공격으로 부서졌으면 되돌려 주지 않음
 if(u.hp<=0||u.phantom||airUnit(u)){if(ctx)talionFlush(ctx,0);return}let t=null,best=1e9;
 for(const o of S.p[1-u.side].towers){if(!BUILDINGS[o.kind].avenge||!built(o)||o.numb>0)continue;const d=dist(o,u);if(d<rangeOf(o)+u.r&&d<best){best=d;t=o}}
 if(!t){if(ctx)talionFlush(ctx,0);return}t.struck=BUILD.calm;
 const td=BUILDINGS[t.kind][t===tg?'avengeSelf':'avenge'];
 if(ctx&&ctx.used>td){talionFlush(ctx,0);return}
 scorch(u,td,false,'',{k:'holy',side:t.side,soft:true});castRite('avenge',t.side,u.x,u.y,u.r+7,u.id,{tx:t.x,ty:t.y});
}

// 납골당: 매 턴 시작(출격 전) 가장 싼 무덤(최대 cap개, 상대 무덤 우선)을 써서 범위 안의 다친 아군 건물을 회복 (외곽 +50%, 금기 무덤 소모 포함)
function setOssuaryWant(side,t,v){if(!t||t.side!==side||t.converted||!BUILDINGS[t.kind].ossuary)return false;t.want=v?1:0;return true}
const ossuaryHurt=(t,healed)=>{const r=rangeOf(t);return S.p[t.side].towers.filter(b=>b!==t&&!healed.has(b)&&b.lane!==null&&built(b)&&!BUILDINGS[b.kind].wall&&!BUILDINGS[b.kind].outpost&&b.hp>0&&b.hp<b.max-1e-6&&dist(b,t)<=r)};
function ossuaryTurn(){
 const active=[...S.p[0].towers,...S.p[1].towers].filter(t=>BUILDINGS[t.kind].ossuary&&built(t)&&!t.converted&&t.want!==0).sort((a,b)=>a.id-b.id);
 if(!active.length||!S.graves.length)return;
 const healed=new Set(),needing=active.filter(t=>ossuaryHurt(t,healed).length>0);
 if(!needing.length)return;
 // 양쪽 진영의 납골당이 같은 무덤을 노리면 더 가까운 쪽이 가짐 (같으면 무작위)
 const owner=new Map();
 for(const q of S.graves){
  let best=null,bestD=1e9;
  for(const t of needing){
   const d=dist(q,t);if(d>rangeOf(t)||foeSin(t.side,q))continue;
   if(d<bestD-1e-6||Math.abs(d-bestD)<=1e-6&&Math.random()<.5){bestD=d;best=t}
  }
  if(best)owner.set(q,best);
 }
 for(const t of active){
  const o=BUILDINGS[t.kind].ossuary,hurt=ossuaryHurt(t,healed);if(!hurt.length)continue;
  const per=yieldOf(t,o.heal),mostLost=Math.max(...hurt.map(b=>b.max-b.hp)),need=Math.min(o.cap,Math.ceil(mostLost/per)),r=rangeOf(t);
  const cands=S.graves.filter(q=>dist(q,t)<=r&&owner.get(q)===t).sort((a,b)=>(bodyCost(a.kind)||40)-(bodyCost(b.kind)||40)||(a.side===t.side?1:0)-(b.side===t.side?1:0)||dist(a,t)-dist(b,t));
  const used=cands.slice(0,need);if(!used.length)continue;
  spendGraves(used);usedGraves(t.side,used.length);
  for(const q of used)S.fx.push({side:t.side,x:q.x,y:q.y,tx:t.x,ty:t.y,life:.6,col:'#7fd8ff',w:3});
  for(const b of hurt){
   healed.add(b);let total=0;
   for(const q of used){const n=Math.min(b.max-b.hp,per*dice()*healRate(b));b.hp+=n;total+=n;rung(b.side,b.lane)}
   if(total>0){note(b,'+'+Math.ceil(total),'#8df09a');S.fx.push({side:t.side,x:t.x,y:t.y,tx:b.x,ty:b.y,life:.6,col:'#7fd8ff',w:3})}
  }
  if(!S.pvp||t.side===0||seenBy(eyes(0),t))playWide('cast');
 }
}
// 부활의 성소: 에너지(0→100, 실제 40초)가 가득 차면 범위 안의 가장 비싼 아군 무덤(역병 무덤·대기 중인 부활/되살리기 범위 제외)을 체력 40%로 되살림
function shrinePick(t){
 const r=rangeOf(t);let best=null,bestC=-1,bestD=1e9;
 for(const q of S.graves){
  if(q.side!==t.side||!q.kind||q.fromPlague||UNITS[q.kind].cargo)continue;
  const d=dist(q,t);if(d>r)continue;
  if(S.falls.some(f=>f.side===t.side&&(f.k=='revive'&&dist(f,q)<=MIRACLES.revive.r||f.k=='raise'&&dist(f,q)<=SPELLS.raise.r)))continue;
  const c=bodyCost(q.kind)||40;
  if(c>bestC||c===bestC&&d<bestD){best=q;bestC=c;bestD=d}
 }
 return best;
}
function shrineStep(towers,dt){
 if(S.phase!='round')return;
 for(const t of towers){const s=BUILDINGS[t.kind].shrine;if(!s||!built(t)||t.numb>0)continue;
  t.charge=Math.min(ENERGY.max,(t.charge||0)+dt*towerRate(t)*(ENERGY.max/s.every));
  if(t.charge<ENERGY.max-1e-6)continue;
  if((t.scanT=(t.scanT||0)-dt)>1e-6)continue;
  t.scanT=s.scan;
  const q=shrinePick(t);if(!q)continue;
  spendGraves([q]);usedGraves(t.side,1);
  t.charge=0;t.scanT=0;
  sortie(t.side,q.kind,q.lane,q.x,q.y);
  const u=S.units.at(-1);if(u){u.hp=Math.max(1,Math.round(u.max*s.hpRate));u.revived=true}
  note(q,'부활!','#ffe08a');
  S.fx.push({side:t.side,x:t.x,y:t.y,tx:q.x,ty:q.y,life:.8,col:'#ffe08a',w:5},{beam:'revive',side:t.side,x:q.x,y:q.y,life:1.4,full:1.4});
  if(!S.pvp||t.side===0||seenBy(eyes(0),t))playWide('miracle');
 }
}
// 부활할 무덤: 범위 안의 우리 무덤 중 유닛의 가격이 높은 것부터
const reviveList=(side,x,y)=>gravesIn(x,y,MIRACLES.revive.r).filter(q=>q.side===side&&q.kind&&!UNITS[q.kind].cargo).sort((a,b)=>(bodyCost(b.kind)||40)-(bodyCost(a.kind)||40)).slice(0,MIRACLES.revive.count);
// 불멸을 받을 유닛: 범위 안의 모든 아군 유닛 (관측 구체 제외)
const undyingList=(side,x,y)=>S.units.filter(u=>u.side===side&&u.hp>0&&!isOrb(u)&&dist(u,{x,y})<MIRACLES.undying.r+u.r);
// 부활 발동: 기다린 뒤 범위 안의 우리 무덤을 최대 count개까지 되살림
function finishRevive({side,x,y}){
 const list=reviveList(side,x,y);if(!list.length)return;
 spendGraves(list);usedGraves(side,list.length);
 for(const q of list){sortie(side,q.kind,q.lane,q.x,q.y);S.units.at(-1).risen=true;note(q,'부활!','#fff3b0');S.fx.push({beam:'revive',side,x:q.x,y:q.y,life:1.8,full:1.8})}
}
// 종말의 짐승을 보낼 길 (열려 있는 길 위)
function beastLane(x,y){const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>a.d-b.d)[0];return n&&n.d<=MIRACLES.beast.r*laneK(n.l)?n.l:null}
const beastOut=side=>S.units.some(u=>u.side===side&&u.kind=='beast'&&u.hp>0&&!u.phantom);
const canMiracle=(side,k)=>{
 if(!side&&typeof tutorAllowUse=='function'&&!tutorAllowUse('miracle',k))return false;
 if(S.phase!='round'||S.over||!(NATIONS[S.p[side].nation]?.miracles||[]).includes(k))return false;
 if(k=='beast')return hasForbidden(side)&&(S.p[side].crimson||0)>=BEAST_COST&&S.p[side].base.hp>MIRACLES.beast.toll&&!beastOut(side);
 if(hasForbidden(side))return false;
 return S.p[side].faith>=MIRACLE_COST&&(k!='genesis'||!(S.p[side].genesis>0)&&S.p[side].base.hp<S.p[side].base.max);
};
// 기적 사용. 쓰지 못했으면 false
function useMiracle(side,k,x=0,y=0){
 if(!canMiracle(side,k))return false;
 const P=S.p[side],m=MIRACLES[k];let at={x,y,r:m.r}; // at: 빛기둥이 내려오는 곳
 if(k=='beast'){
  const l=beastLane(x,y);if(l===null)return false;
  const spot=decoySpot(side,l,130);
  sortie(side,'beast',l,spot.x,spot.y);const b=S.units.at(-1);
  P.crimson=0;P.base.hp-=m.toll;note(P.base,'-'+m.toll,'#ff4a5a');note(b,'종말의 짐승 강림!','#ff4a5a');
  at={x:spot.x,y:spot.y,r:95};
  const life=MIRACLE_SHOW*flowRate();S.fx.push({id:newId(),miracle:k,side,...at,life,full:life});return true;
 }
 if(k=='genesis'){const b=P.base;P.genesis=m.delay;note(b,m.name+'!','#fff3b0');at={x:b.x,y:b.y,r:b.r+60}}
 else if(k=='undying'){
  const list=undyingList(side,x,y);if(!list.length)return false;
  for(const u of list){u.miracle=Math.max(u.miracle||0,m.time);cleanse(u);u.sv=0;note(u,'불멸!','#ffe08a')}
  at={x,y,r:m.r};
 }else{
  if(!reviveList(side,x,y).length)return false;
  S.falls.push({id:newId(),k:'revive',side,x,y,t:m.delay});
 }
 // 화면 전체의 빛과 글은 상대에게도 늘 보이고, 빛기둥은 상대의 시야 안일 때만 보임 (miraclefx.js)
 const life=MIRACLE_SHOW*flowRate();S.fx.push({id:newId(),miracle:k,side,...at,life,full:life});
 P.faith-=MIRACLE_COST;questStep(side,(g,v)=>g.type=='miracle'?v+1:v);
 if(P.casts.judgment>0){P.verdict=0;delete P.casts.judgment;tell(side,`기적의 힘으로 '${SPELLS.judgment.name}'을 다시 쓸 수 있습니다.`)}
 return true;
}
