// 퀘스트 (왕국은 '칙령', 성국은 '계시', 학회는 '연구'). 맹세를 뽑고 완료하는 것은 faith.js. 종류와 수치는 config.js의 QUESTS
// S.p[side].quests[퀘스트 이름]: 시작한 퀘스트만 들어 있음. done: 완료했는지, got: 목표마다 채운 수 (목표의 n이 되면 달성)
const unlocksOf=id=>[].concat(QUESTS[id].unlock||[]); // 퀘스트가 해금하는 것들
const questLock=k=>Object.keys(QUESTS).find(id=>unlocksOf(id).includes(k)); // k를 해금하는 퀘스트 (없으면 처음부터 살 수 있음)
const unlocked=(side,k)=>{if(UNITS[k]?.found)return!!S.p[side].jester; // 궁정 광대 (jester.js)
 const id=questLock(k),q=id&&S.p[side].quests[id];return!id||!!q&&q.done};
const questWord=side=>NATIONS[S.p[side].nation]?.quest||'퀘스트';
const josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?a:b); // 받침이 있으면 a, 없으면 b를 붙임
const owned=(P,k)=>[...P.roster,...P.towers].filter(o=>o.kind==k).length;
const monarchDone=P=>EDICTS.filter(id=>P?.quests[id]?.done).length; // 정책 3종(패권, 방위, 부흥)만 셈. 정책은 한 라운드에 하나씩 끝낼 수 있음
const monarchStep=side=>typeof learning=='function'&&learning()?0:Math.min(MONARCH.need,monarchDone(S.p[side]));
const royalMul=side=>(100+MONARCH.buff*100*monarchStep(side))/100;
const musterCount=side=>TACTICS.muster.count+(!(typeof learning=='function'&&learning())&&S.p[side]?.quests.monarch?.done?MONARCH.more:0);
function topUpMuster(side){
 const P=S.p[side],need=Math.max(0,musterCount(side)-P.roster.filter(u=>UNITS[u.kind].levy).length);
 for(let i=0;i<need;i++){const u={id:newId(),kind:TACTICS.muster.unit,lane:null,paid:0};P.roster.push(u);musterMid(side,u)}
 return need;
}
// 왼쪽 창에 보일지: 이미 시작했거나, 필요한 유닛이나 건물을 배치해 둔 경우. 연계 퀘스트는 앞의 퀘스트를 완료해 시작된 뒤에만 보임
function questShown(side,id){
 const P=S.p[side],q=QUESTS[id];if(id=='monarch'&&typeof learning=='function'&&learning())return false;
 if(typeof learning=='function'&&learning()&&LESSONS[S.learn.ch]?.id=='kingdom'&&!['herocall','holysword'].includes(id)&&!(EDICTS.includes(id)&&tutorVows()))return false; // 시작 칙령은 고르는 단계에서만
 if(P.quests[id])return true;if(id=='condense'&&P.capped)return false; // 마개조된 차원문을 쓰면 마나 압축은 다시 시작되지 않음
 if(id=='passion')return P.nation=='holy'&&P.oath===0&&!!P.oathOpen;
 if(q.vow)return P.vows.includes(id);
 if(q.nation!=P.nation||q.after||S.round<(q.round||1)||q.sawAir&&!P.sawAir||q.spellTrig&&!P.sawSpellCC)return false;
 if(q.gear)return P.roster.some(u=>(u.items||[]).some(o=>o.kind===q.gear)); // 빗자루를 준 유닛이 있을 때
 if(q.needs||q.needsSpell)return(q.needs||[]).some(k=>[...P.roster,...P.towers].some(o=>o.lane!==null&&o.kind==k))||(q.needsSpell||[]).some(k=>P.spells[k]?.length>0);
 return true;
}
// 함께 진행할 수 없는 퀘스트가 진행 중이면 그 이름 (없으면 null). 이미 완료한 것은 막지 않음
const questRival=(side,id)=>{const r=(QUESTS[id].rival||[]).find(r=>r!==id&&S.p[side].quests[r]&&!S.p[side].quests[r].done);return r?QUESTS[r].name:null};
// 게임을 시작할 때 연구 고르기 화면을 보여 줄지: 첫 준비 시간에, STUDIES 중 아무것도 시작하지 않은 동안. 고르지 않아도 왼쪽 창에서 언제든 시작할 수 있음
const canStudy=side=>S.phase=='prep'&&S.round===1&&!S.over&&!S.waiting&&S.p[side].nation=='academy'&&!STUDIES.some(id=>S.p[side].quests[id]);
const edictLeft=side=>EDICTS.filter(id=>!S.p[side].quests[id]);
const canEdict=side=>{const P=S.p[side];return!S.over&&!S.waiting&&P.nation=='kingdom'&&(!S.learn||LESSONS[S.learn.ch]?.id=='kingdom')&&edictLeft(side).length>0&&!EDICTS.some(id=>P.quests[id]&&!P.quests[id].done)&&(!EDICTS.some(id=>P.quests[id]?.done)||S.round>(P.edictRound||0))};
const canEdictCard=side=>S.phase=='prep'&&canEdict(side);
const thriveEarner=kind=>earner(kind)||kind=='customs';
// 시작 칙령의 성장: 완료한 뒤 효과가 켜져 있는(P.edict) 동안에만 셈(q.grow). 다른 칙령으로 바꿔도 성장한 것은 남음
const edictCfg=id=>EDICT[{edictMarch:'march',edictHold:'hold',edictThrive:'thrive'}[id]];
const edictTop=id=>{const c=edictCfg(id);return Math.round((c.grow.max-c.pow)/c.grow.add)}; // 성장할 수 있는 횟수
const edictLv=(side,id)=>Math.min(edictTop(id),Math.floor((S.p[side].quests[id]?.grow||0)/edictCfg(id).grow.per+1e-9));
const edictPow=(side,id)=>{const c=edictCfg(id);return Math.round((c.pow+edictLv(side,id)*c.grow.add)*1e4)/1e4};
const thriveCap=side=>EDICT.thrive.cap+edictLv(side,'edictThrive')*EDICT.thrive.grow.cap;
const edictPct=n=>Math.round(n*1000)/10+'%';
// 지금의 효과와 다음 성장까지 남은 수 (화면용)
const edictFx=(side,id)=>{const p=edictPct(edictPow(side,id));return id=='edictMarch'?'공격력 +'+p:id=='edictHold'?'받는 피해 -'+p:`외곽 효과 +${p}, 이자 최대 ${thriveCap(side)}G`};
const edictNext=(side,id)=>{const lv=edictLv(side,id),g=edictCfg(id).grow.per,left=(lv+1)*g-(S.p[side].quests[id]?.grow||0);return lv>=edictTop(id)?'최대로 성장함':'다음 성장까지 '+(id=='edictThrive'?Math.round(left*10)/10+'번':Math.ceil(left).toLocaleString()+(id=='edictHold'?'기':''))};
function edictGrow(side,id,n){
 if(!(n>0))return;const q=S.p[side].quests[id],lv=edictLv(side,id);q.grow=Math.min(edictTop(id)*edictCfg(id).grow.per,(q.grow||0)+n);
 if(edictLv(side,id)>lv)tell(side,`'${QUESTS[id].name}'이 성장했습니다. ${edictFx(side,id)}`);
}
// 부흥 정책이 한 턴에 세는 횟수. 세관은 외곽 효과(remote)가 없으므로 외곽인지를 거리로 직접 잼. 반올림하지 않음
const thriveTowers=(side,ok=built)=>S.p[side].towers.filter(t=>ok(t)&&thriveEarner(mimicKind(t))).reduce((n,t)=>n+(dist(t,S.p[side].base)>=OUTSKIRT.r?EDICT.thrive.far:EDICT.thrive.near),0);
const thriveCount=side=>Math.min(EDICT.thrive.turnCap,thriveTowers(side)+(postPays(side,1)?EDICT.thrive.post:0));
// 화면에 보이는 채운 수: 부흥 정책만 소수 첫째 자리까지(7.5), 나머지는 내림
const goalGot=(g,n)=>g.type=='edictThrive'?Math.round(n*10)/10:Math.floor(n);
function switchEdict(side,id){
 const P=S.p[side];if(S.over||S.waiting||!EDICTS.includes(id)||!P.quests[id]?.done)return false;
 if(S.phase=='prep'){P.edict=id;P.edictNext=null;tell(side,`'${QUESTS[id].name}' 효과가 적용되었습니다.`)}
 else if(P.edict===id){P.edictNext=null;tell(side,`'${QUESTS[id].name}' 변경 예약을 취소했습니다.`)}
 else{P.edictNext=id;tell(side,`다음 턴 시작에 '${QUESTS[id].name}'으로 바뀝니다.`)}
 return true;
}
// 시작 버튼을 누를 수 있는지: 제약이 생기는 퀘스트(manual)만
const canQuest=(side,id)=>!S.over&&!S.waiting&&!S.p[side].quests[id]&&questShown(side,id)&&!!QUESTS[id].manual&&!questRival(side,id)&&(!QUESTS[id].oath||S.phase=='prep'&&S.p[side].oath===0)&&(!QUESTS[id].edict||canEdict(side));
const openQuest=(side,id,auto=false)=>{S.p[side].quests[id]={done:false,got:QUESTS[id].goals.map(()=>0),...(auto?{auto:true}:{})}};
const questNow=side=>{questStacks(side);questBase(side);questMana(side);questAlchGold(side)}; // 시작할 때 이미 채워져 있는 목표를 셈
// 한 게임에서 처음 고른 연구는 그 속성의 첫 주문을 무료로 줌. 이미 사 둔 주문이면 그 가격을 돌려받음. 그만두고 다른 연구를 골라도 다시 받지 못함
function giveSpell(side,id){
 const P=S.p[side],k=QUESTS[id].spell;if(!k||P.studied)return'';P.studied=true;
 const back=P.spells[k].length?sellPrice({kind:k},side):0;if(P.spells[k].length)sell(side,{kind:k});undoDrop(P,k);
 P.spells[k].push(P.rest[k]||0);delete P.rest[k];P.gift=k;
 return` '${nameOf(k,side)}' 주문을 무료로 받았습니다.${back?` 사 둔 가격 ${back}골드는 돌려받았습니다.`:''}`;
}
function startQuest(side,id){
 if(!canQuest(side,id))return false;
 if(!side&&typeof tutorAllowUse=='function'&&!tutorAllowUse('card',id))return false;
 openQuest(side,id);if(id=='passion')S.p[side].oath=1;tell(side,id=='passion'?`'${QUESTS[id].name}' 서약을 맺었습니다. 유닛이 길 한가운데에서 멈추며, 적 본부에 피해를 입히면 실패합니다.`:`'${QUESTS[id].name}' ${josa(questWord(side),'을','를')} 시작했습니다.${giveSpell(side,id)}`);questNow(side);return true;
}
// 도중에 저절로 나타나는 퀘스트인지. 안내 글 대신 왼쪽 창의 '모두 보기'에 '새 n'으로 알림 (ui.js의 questSync)
const popsUp=q=>!!(q.needs||q.gear||q.round||q.sawAir||q.spellTrig);
// 조건을 갖춘 퀘스트를 저절로 시작 (battle.js의 step이 매번 부름). 안내 글은 튜토리얼에서만
function autoQuest(side){
 if(typeof tutorOff=='function'&&tutorOff('quest'))return;
 const P=S.p[side];if(S.round===1&&P.nation=='holy'&&P.oath===0&&!P.oathOpen&&holyTowerCount(side)>=PASSION.need)P.oathOpen=true;
 const list=Object.keys(QUESTS).filter(id=>!QUESTS[id].manual&&!P.quests[id]&&questShown(side,id));if(!list.length)return;
 list.forEach(id=>openQuest(side,id));
 const news=typeof learning=='function'&&learning()?list.filter(id=>popsUp(QUESTS[id])).map(id=>`'${QUESTS[id].name}'`):[];if(news.length)tell(side,`${news.join(', ')} ${josa(questWord(side),'이','가')} 시작되었습니다.`);
 questNow(side);
}
// 퀘스트를 그만둠: 채운 수가 사라지고, 다시 시작하면 처음부터 셈
// 저절로 시작된 퀘스트는 그만두어도 바로 다시 시작되므로, 직접 시작한 것만 그만둘 수 있음. 직접 고른 절대선과 금기의 맹세도 그만둘 수 있지만, 사라지고 다시 고를 수 없음. 금기를 그만두면 무작위 맹세가 나타남
const OATHS=['passion','bastion','rapture'];
const canQuit=(side,id)=>{const q=S.p[side].quests[id];return!S.over&&!!q&&!q.auto&&(!!QUESTS[id].pledge||!q.done&&(!!QUESTS[id].manual||PATHS.includes(id)||OATHS.includes(id)))};
function quitQuest(side,id){
 if(!canQuit(side,id))return false;
 if(QUESTS[id].pledge){breakPeace(side,'그만두어');return true}
 if(OATHS.includes(id)){breakOath(side,'그만두어');return true}
 if(PATHS.includes(id))dropVow(side,id);else delete S.p[side].quests[id];tell(side,`'${QUESTS[id].name}' ${josa(questWord(side),'을','를')} 그만두었습니다.${vowNews(id)}`);return true;
}
// 진행 중인 퀘스트의 아직 달성하지 못한 목표마다 f(목표, 지금까지 채운 수)를 불러 새 값으로 바꾸고, 모두 달성했으면 완료
function questStep(side,f){
 const all=S.p[side].quests,now=S.p[side].edict,g0=now&&all[now]?.done?QUESTS[now].goals[0]:null;
 if(g0)edictGrow(side,now,f(g0,0,now)); // 완료한 시작 칙령은 목표와 똑같이 세어 성장함
 for(const id of Object.keys(all)){ // 도중에 시작되는 연계 퀘스트는 이번에 세지 않음
  const q=all[id],{goals,any}=QUESTS[id];if(!q||q.done)continue;
  goals.forEach((g,i)=>{if(q.got[i]<g.n)q.got[i]=Math.min(g.n,f(g,q.got[i],id))});
  const met=(g,i)=>q.got[i]>=g.n;if(any?goals.some(met):goals.every(met))(QUESTS[id].vow?finishVow:finishQuest)(side,id);
 }
}
// ---- 학회 '비살상 협약'과 '아무튼 비살상임' ----
const peaceOn=P=>P.quests.nonlethal||null; // 진행 중이거나 완료한 동안. 어기거나 그만두면 없어짐
const taboo=(side,k)=>PEACE.harm.includes(k)&&!!peaceOn(S.p[side]); // 쓰면 '아무튼 비살상임'이 실패하는 주문인지
const peaceCalm=(P,k)=>!!peaceOn(P)&&PEACE.calm.includes(k); // 협약의 혜택(가격, 완만한 과부하)을 받는 비전투 주문인지
const peaceCut=(P,k)=>peaceCalm(P,k)&&peaceOn(P).done?PEACE.cutDone:0; // 완료한 뒤 비전투 주문의 마나 할인
const razeUp=(side,t)=>BUILDINGS[t.kind]&&S.p[side]?.quests.nonlethal?.done?PEACE.raze:1; // 완료한 뒤 아군 유닛이 적 건물과 설치물에 주는 피해의 배수
// 마개조된 차원문을 쓴 순간: 마나 압축이 끝나고, 마나 최대치가 영구히 줄고, '아무튼 비살상임'이 시작됨
function openPeace(side){
 const P=S.p[side],cut=P.quests.condense&&!P.quests.condense.done;if(cut)delete P.quests.condense;
 P.capped=true;P.mana=Math.min(P.mana,PEACE.mana);openQuest(side,'nonlethal');
 tell(side,`'${QUESTS.nonlethal.name}' 연구가 시작되었습니다. 마나 최대치가 ${PEACE.mana}로 영구히 줄었습니다.${cut?` '${QUESTS.condense.name}' 연구는 중단되었습니다.`:''}`);
}
// 주문 k를 쓴 뒤마다(1회용 포함. 마개조된 차원문 자신은 제외)
function peaceCast(side,k){
 const P=S.p[side];
 if(PEACE.calm.includes(k)){questStep(side,(g,n)=>g.type=='calm'?n+1:n);return}
 if(!PEACE.harm.includes(k))return;
 questStep(side,(g,n)=>g.type=='calm'&&g.streak?0:n);
 if(P.modgate){P.modgate=false;tell(side,`직접 피해 주문을 써서 '${SPELLS.modgate.name}'이 사라졌습니다.`)}
 if(peaceOn(P))breakPeace(side,'어겨');
}
// 영구 실패: 보상이 모두 사라지고 한동안 과부하가 높아짐. 마나는 그대로이고, 줄어든 마나 최대치는 돌아오지 않음
function breakPeace(side,why){
 const P=S.p[side];delete P.quests.nonlethal;P.fine=PEACE.fine.time;note(P.base,'비살상 연구 실패','#ff8a8a');
 tell(side,`'${QUESTS.nonlethal.name}' 연구를 ${why} 영구히 실패했습니다. 효과가 모두 사라지고 ${secs(PEACE.fine.time)} 동안 과부하가 ${PEACE.fine.heat}단계 높아집니다.`);
}
function finishQuest(side,id){
 const P=S.p[side],{name,gold,next,gift,perk,reward,evolve}=QUESTS[id];P.quests[id].done=true;if(typeof balLogQuest==='function')balLogQuest(side,id);
 // 시골 용사의 진화: 이미 출격한 용사도 바로 바뀜
 if(evolve){P.rank=evolve;for(const h of S.units)if(h.side==side&&h.kind=='hero'&&h.hp>0){note(h,nameOf('hero',side)+'!','#ffe08a');S.fx.push({side,x:h.x,y:h.y,r:60,life:.6,line:'#ffe08a',fill:'#ffe08a55'})}}
 if(id=='nokill')P.modgate=true;
 if(id=='stars')starBuff(side);
 if(id=='drakestudy')whelpGrow(side);
 if(id=='pension')wardWorkshops(side);
 if(EDICTS.includes(id)){P.edictRound=S.round;if(!P.edict)P.edict=id}
 let m=`'${name}' ${questWord(side)} 완료!`;
 if(id=='monarch'&&P.muster){const n=topUpMuster(side);if(n)m+=` 왕실 보병 ${n}기가 가운데 길에 합류했습니다.`}
 if(STUDIES.includes(id)){
  const rest=STUDIES.filter(k=>k!==id&&!P.quests[k]);
  if(rest.length){rest.forEach(k=>openQuest(side,k,true));m+=` 남은 연구(${rest.map(k=>QUESTS[k].name).join(', ')})가 함께 시작됩니다.`}
  questStep(side,(g,n)=>g.type=='studies'?STUDIES.filter(k=>P.quests[k]?.done).length:n);
 }
 if(reward||perk)m+=` ${reward||perk}.`;
 if(gold){P.gold+=gold;m+=` ${gold}골드를 받았습니다.`}
 if(gift){const k=gift[rand(gift.length)],u={id:newId(),kind:k,lane:null,paid:0};P.roster.push(u);musterMid(side,u);m+=u.lane===null?` '${nameOf(k)}'가 대기 칸에 왔습니다.`:` '${nameOf(k)}'가 가운데 길에 배치되었습니다.`} // 받은 유닛은 바로 가운데에 배치되며 팔아도 0골드
 for(const unlock of unlocksOf(id))m+=` '${nameOf(unlock)}' 해금${tierOpen(unlock,side)?'':` (${tierOf(unlock,side)}티어라서 ${tierOf(unlock,side)-1}라운드가 끝난 뒤부터 구매 가능)`}.`;
 if(id=='sevenseals')m+=` ${QUESTS.sevenseals.out}라운드의 턴이 시작될 때 다른 유닛과 함께 출격합니다.`;
 if(id=='walpurgis'){P.undo=P.undo.filter(e=>!(e.buy&&e.kind==FLOCK.gift));broomGift(side);m+=` 무료 '${nameOf(FLOCK.gift)}' 1개가 대기 칸에 왔습니다.`} // 가격이 내린 뒤에는 비싸게 산 것을 되돌려 차액을 받지 못함
 if(next){openQuest(side,next);m+=` 이어서 '${QUESTS[next].name}' ${josa(questWord(side),'이','가')} 시작됩니다.`}
 tell(side,m);
 if(next)questNow(side);
 if(P.nation=='kingdom'&&id!=='monarch'&&P.quests.monarch&&!P.quests.monarch.done)questStep(side,(g,n)=>g.type=='monarch'?monarchDone(P):n);
}
// ---- 학회 '검은 고양이는 태우지 마시오'와 '발푸르기스의 밤'. 수치는 config.js의 FLOCK ----
const flockKind=k=>FLOCK.natives.includes(k)||ITEMS.skybroom.users.includes(k);
const flockUnit=u=>flockKind(u.kind)&&!u.phantom&&u.hp>0&&airUnit(u); // 지금 날고 있는, 세는 유닛. 환영과 그물로 추락한 유닛은 제외
const kindsOf=list=>new Set(list.map(u=>u.kind)).size;
const flockRate=n=>Math.round(Math.min(FLOCK.most,n)*FLOCK.per*1e4)/1e4; // n종일 때 늘어나는 공격 속도
const flockCount=side=>kindsOf(S.units.filter(u=>u.side===side&&flockUnit(u)));
const flockNow=side=>S.p[side]?.quests.blackcat?.done?flockRate(flockCount(side)):0;
// 공격 속도 배수. u.flock: 마지막으로 공격했을 때의 보너스. 다음 공격을 기다리는 동안에는 바뀌지 않음
const flockTempo=u=>flockUnit(u)?1+(u.cd>0&&u.flock!==undefined?u.flock:flockNow(u.side)):1;
// 이번에 출격할(배치한) 공중 유닛의 종류 수. 배치한 유닛에는 hp와 side가 없음
const flockPlan=side=>kindsOf(S.p[side].roster.filter(u=>u.lane!==null&&!u.debt&&flockKind(u.kind)&&airUnit(u)));
// list: 이번 턴에 새로 출격한 유닛. AI가 턴 시작에 준 빗자루도 셀 수 있게 먼저 시작시킴
function flockTurn(side,list){autoQuest(side);const n=kindsOf(list.filter(u=>u.side===side&&flockUnit(u)));questStep(side,(g,v)=>g.type=='flock'&&n>=FLOCK.kinds?v+1:v)}
// 공격(기본 공격과 번진 피해)이 맞은 순간. d: 화면에 뜨는 피해
function flockHit(u,t,d){if(u&&!t.neutral&&t.side!==u.side&&flockUnit(u))questStep(u.side,(g,v)=>g.type=='flyDmg'?v+d:v)}
// 무료 빗자루(free: 팔면 0골드. 유닛에게 주었다가 돌아와도 유지)
function broomGift(side){if(!S.p[side].quests.walpurgis?.done)return false;S.p[side].items.push({id:newId(),kind:FLOCK.gift,lane:null,free:true});return true}
// 윗길과 가운데 길에 살아 있는 아군 기사 수 (달리는 마차에 탄 기사 포함. 아랫길·대기 칸·환영·종자·붉은 늑대 제외)
function liveKnights(side){
 let n=0;
 for(const u of S.units){
  if(u.side!==side||u.hp<=0||u.phantom||u.lane===LOW.lane)continue;
  if(u.kind=='knight')n++;
  else if(u.cargo)for(const r of u.cargo)if(r.kind=='knight')n++;
 }
 return n;
}
// 턴이 시작될 때(골드를 받기 전): 가지고 있는 수(own), 거점 점령(posts), 가진 골드(save), 놓아 둔 건물(keep)을 셈. save와 keep은 조건이 맞지 않은 턴에도 센 수가 남음
const questTurn=side=>{autoQuest(side);questStep(side,(g,n,id)=>g.type=='planets'?planetTurn(side,g,n):g.type=='own'?(owned(S.p[side],g.kind)>=g.n?g.n:0):g.type=='posts'?(S.posts.every((p,i)=>p.owner===side||g.post!==undefined&&g.post!==i)?(g.knights&&liveKnights(side)<g.knights?n:n+1):0)
 :g.type=='hold'?n+S.posts.filter(p=>p.owner===side).length:g.type=='edictThrive'?n+thriveCount(side):g.type=='monarch'?monarchDone(S.p[side]):g.type=='save'?n+S.p[side].gold:g.type=='keep'?n+(S.p[side].towers.filter(t=>(!g.kind||t.kind==g.kind)&&(!g.noWall||!BUILDINGS[t.kind].wall)&&!BUILDINGS[t.kind].outpost&&built(t)).length>=g.min):n)};
// 상대에게 보여 줄 퀘스트. 상대가 지은 건물을 짐작할 수 있는 것은 PvP에서 보내지도 않음
// foeHides: 건물을 놓아야 나타나는 것과 그 연계는 나타난 것만으로 건물이 드러나므로 통째로 숨김
// foeBlurs: 누구에게나 나타나지만 채운 수로 건물이 드러나는 것(공양의 맹세의 건물, 마나 압축의 마나 샘)과 상대의 신앙심이 드러나는 것(절대선의 맹세)은 이름만 보여 줌
const foeHides=id=>{const q=QUESTS[id];return id=='passion'||id=='bastion'||id=='worthier'||(q.needs||[]).some(k=>BUILDINGS[k])||!!q.after&&!q.oath&&foeHides(q.after)};
const foeBlurs=id=>QUESTS[id].goals.some(g=>['keep','planets','mana','well','basehp','mend','craft','structDmg','offer','worthier','faith','wstock','wgold','passion','bastion','edictHold','edictThrive','monarch'].includes(g.type));
const foeView=P=>({quests:Object.fromEntries(Object.entries(P.quests).filter(([id])=>!foeHides(id)).map(([id,q])=>[id,id=='monarch'?{done:false,got:q.got.map(()=>0)}:foeBlurs(id)?{done:q.done,got:q.got.map(()=>0)}:EDICTS.includes(id)?{done:q.done,got:q.got}:q])),
 boons:Object.fromEntries(Object.entries(P.boons).filter(([id])=>!foeHides(id)&&!foeBlurs(id)))});
const planetCount=(P,kinds)=>kinds.filter(k=>P.towers.some(t=>t.kind==k&&built(t))).length; // 놓아 둔 행성의 종류 수
const planetTurn=(side,g,n)=>planetCount(S.p[side],g.kinds)>=(g.min||g.kinds.length)?n+1:n;
// fort: 상대의 구조물(본부 제외) 근처였으면 1 (누가 처치했든, 여러 채가 겹쳐도 1)
// 방금 죽은 유닛마다: 살아 있는 상대 종자의 바로 근처였으면 1 (누가 처치했든, 종자가 여러 명이어도 1). 환영과 자폭, 희생은 세지 않음
function questNear(){
 for(const d of S.units){
  if(d.hp>0||d.phantom)continue;
  const side=1-d.side,P=S.p[side];
  if(!d.suicide){
   questStep(side,(g,n)=>g.type=='near'&&S.units.some(u=>u.side!=d.side&&u.kind==g.kind&&u.hp>0&&dist(u,d)<=g.r)||(g.type=='fort'||g.type=='edictHold')&&P.towers.some(t=>!BUILDINGS[t.kind].outpost&&!t.march&&built(t)&&dist(t,d)<=g.r+reachMore(t))?n+1:n);
   if(!d.passioned&&P.quests.passion&&!P.quests.passion.done&&nearHolyTower(side,d)){d.passioned=true;questStep(side,(g,n)=>g.type=='passion'?n+1:n)}
  }
  if(!d.went&&!d.martyred&&P.quests.passion?.done&&P.martyrG<PASSION.martyr.cap&&nearHolyTower(side,d)){
   d.martyred=true;const g=Math.min(PASSION.martyr.gold,PASSION.martyr.cap-P.martyrG);
   if(g>0){P.gold+=g;P.martyrG+=g;S.fx.push({side,x:d.x,y:d.y,text:'+'+g+'G',col:'#f2c14e',life:.85})}
  }
 }
}
// ---- 성국 3단계 연계 서약: 수난의 시대 → 최후의 보루 → 구원의 날 ----
const oathOn=side=>S.p[side]?.oath===1;
const holyTowerCount=side=>S.p[side].towers.filter(t=>t.lane!==null&&!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost).length;
const nearHolyTower=(side,u)=>S.p[side].towers.some(t=>!BUILDINGS[t.kind].outpost&&!BUILDINGS[t.kind].wall&&built(t)&&dist(t,u)<=PASSION.r+reachMore(t));
const bastionCount=side=>S.p[side].towers.filter(t=>!BUILDINGS[t.kind].wall&&!BUILDINGS[t.kind].outpost&&built(t)&&(COST[t.kind]||0)>=PASSION.bastion.price).length;
function oathLine(side,l){
 const post=POSTS.find(p=>p.lane===l);if(!post)return null;
 const L=len(l),dir=side?-1:1,s=Math.max(40,Math.min(L-40,project(l,post)+dir*PASSION.edge)),q=onLane(l,point(l,s));
 return{side,lane:l,s,x:q.x,y:q.y,dir:q.dir,r:PASSION.standR,oath:true};
}
function oathOrderOf(side,l,line){
 const P=S.p[side];P.oathOrders||(P.oathOrders={});
 let o=P.oathOrders[l];
 if(!o){o={side,lane:l,x:line.x,y:line.y,r:PASSION.standR,oath:true,fought:false,calm:0};P.oathOrders[l]=o}
 else{o.x=line.x;o.y=line.y;o.r=PASSION.standR}
 return o;
}
function breakOath(side,why){
 const P=S.p[side];if(!P||P.oath!==1)return;
 const hadRapture=!!P.quests.rapture&&!P.quests.rapture.done;
 P.oath=-1;for(const id of OATHS)if(P.quests[id]&&!P.quests[id].done)delete P.quests[id];
 for(const u of S.units)if(u.side===side&&u.oathHold){u.oathHold=false;u.stand=null}
 note(P.base,'서약 파기','#ff8a8a');
 tell(side,`성국의 서약을 ${why} 실패했습니다. 남은 단계가 사라지고 경계가 해제됩니다. 이미 받은 보상은 유지됩니다.`);
 if(hadRapture)tell(1-side,`상대의 '구원의 날'이 실패했습니다.`);
}
const oathBaseHit=side=>{if(S.p[side]?.oath===1&&!S.over)breakOath(side,'적 본부에 피해를 입혀')};
function finishRapture(winner){
 S.lose=[winner===1,winner===0];S.winWhy='rapture';
 gameOver(winner===0?'구원의 날로 승리':'적의 구원의 날로 패배');
}
// 턴이 끝날 때 판정: 먼저 이미 시작된 '구원의 날'을 세고, 그다음 '최후의 보루'를 셈 (3R 도중 보루 완료 시 다음 턴부터 온전한 10턴)
function oathTurnEnd(){
 if(S.over||S.phase!='round'||S.turn<1)return false;
 for(const side of[0,1]){
  const P=S.p[side],rq=P.quests.rapture;
  if(S.round>=3&&rq&&!rq.done)questStep(side,(g,n)=>g.type=='rapture'?n+1:n);
 }
 for(const side of[0,1]){
  const P=S.p[side],bq=P.quests.bastion;
  if(bq&&!bq.done&&bastionCount(side)>=PASSION.bastion.min)questStep(side,(g,n)=>g.type=='bastion'?n+1:n);
 }
 const d0=!!S.p[0].quests.rapture?.done,d1=!!S.p[1].quests.rapture?.done;
 if(!d0&&!d1)return false;
 if(d0&&d1){
  const b0=S.p[0].base,b1=S.p[1].base,r0=b0.hp/b0.max,r1=b1.hp/b1.max;
  if(Math.abs(r0-r1)>1e-9){finishRapture(r0>r1?0:1);return true}
  if(Math.abs(b0.hp-b1.hp)>1e-9){finishRapture(b0.hp>b1.hp?0:1);return true}
  tell(0,'양쪽의 구원의 날이 같은 턴에 완료되었으나 본부 체력이 같아 한 턴 뒤에 다시 비교합니다.');
  tell(1,'양쪽의 구원의 날이 같은 턴에 완료되었으나 본부 체력이 같아 한 턴 뒤에 다시 비교합니다.');
  return false;
 }
 finishRapture(d0?0:1);return true;
}
// 보상 '심판의 빛': 본부 300 안에 적 유닛(환영 제외) 5명 이상 모이면 실제 5초 뒤 피해 60·기절(PACE 적용)
function smiteStep(dt){
 for(const side of[0,1]){
  const P=S.p[side];if(!P.quests.bastion?.done||P.base.hp<=0)continue;
  if(P.smiteT>0){
   P.smiteT-=dt;if(P.smiteT>1e-6)continue;P.smiteT=0;
   const{r,dmg,stun}=PASSION.smite;
   S.fx.push({beam:'smite',side,x:P.base.x,y:P.base.y,r,life:1.1,full:1.1});
   for(const u of S.units)if(u.side!==side&&u.hp>0&&!isOrb(u)&&dist(P.base,u)<=r){scorch(u,dmg,false,'',{k:'holy',w:1.2});if(u.hp>0)daze(side,u,'stun',stun,true)}
   continue;
  }
  if(P.smiteUsed)continue;
  const near=S.units.filter(u=>u.side!==side&&u.hp>0&&!u.phantom&&!isOrb(u)&&dist(P.base,u)<=PASSION.smite.r).length;
  if(near>=PASSION.smite.least){
   P.smiteT=PASSION.smite.delay;P.smiteUsed=1;
   S.fx.push({side,x:P.base.x,y:P.base.y,r:PASSION.smite.r,life:.8,line:'#ffe08a',fill:'#ffd65a22'});
   tell(side,`심판의 빛 경고! ${secs(PASSION.smite.delay)} 뒤 본부 주변 적에게 빛이 떨어집니다.`);
   tell(1-side,`적 본부에서 심판의 빛이 모이고 있습니다! ${secs(PASSION.smite.delay)} 뒤 떨어집니다.`);
   if(!S.pvp||side===0)playWide('omen');
  }
 }
}
// 시골 용사의 스택 (퀘스트를 시작할 때 이미 쌓여 있던 것도 셈)
const questStacks=side=>questStep(side,(g,n)=>g.type=='stack'?S.p[side].stacks:n);
// 마나 순환: 마나 샘이나 마나 화수분에게서 마나를 got만큼 얻었을 때
const questWell=(side,got)=>questStep(side,(g,n)=>g.type=='well'?n+got:n);
// 지금 가진 마나 (마나를 얻을 때와 퀘스트를 시작할 때). 마나를 쓰면 줄어든 값이 화면에 보임
const questMana=side=>questStep(side,(g,n)=>g.type=='mana'?S.p[side].mana:n);
// 연금술 공방: 쌓은 중첩 합('연금 보장')과 꺼낸 골드 합('황금 연성', 1단계 중 꺼낸 골드도 포함)
const questWStock=(side,add)=>questStep(side,(g,n)=>g.type=='wstock'?n+add:n);
const questAlchGold=side=>questStep(side,(g,n)=>g.type=='wgold'?S.p[side].alchGold:n);
// 이번 턴에 출격한 유닛들(list): 딱 1기만 출격한 길이 있으면 1 (그런 길이 여러 개여도 1)
// '고독한 전사'를 완료했으면(방금 완료한 턴부터) 그렇게 혼자 출격한 유닛마다 일당백이 발동해 쓰러질 때까지 이어짐
function questLone(side,list){
 const alone=[0,1,2].map(l=>list.filter(u=>u.lane===l)).filter(a=>a.length==1&&!a[0].cargo).map(a=>a[0]);
 questStep(side,(g,n)=>g.type=='lone'?n+(alone.length>0):n);
 if(S.p[side].quests.lonely?.done)for(const u of alone){u.solo=true;note(u,'일당백!',SOLO.line)}
}
// ---- 왕국 '주문 돌파' 칙령 헬퍼 ----
const kingdomBuffed=u=>!!u&&UNITS[u.kind]&&(u.rush>0||u.charge>0||u.whirl>0||(u.shield>0&&!!u.kShield));
// '원소의 정점'을 완료해 '원소 융합'이 켜져 있는지
const fusionOn=P=>!!P.quests.apex?.done;
function spellBreakTrigger(victimSide){
 const P=S.p[victimSide];if(!P||P.nation!=='kingdom')return;
 P.sawSpellCC=true;autoQuest(victimSide);
 const q=P.quests.spellbreak;if(!q||q.done)return;
 P.sbWin=QUESTS.spellbreak.window;
}
function spellBreakDmg(attackerSide,t,d){
 if(!(d>0)||!t||t.neutral||t.base||BUILDINGS[t.kind]||!UNITS[t.kind])return;
 const P=S.p[attackerSide];if(!P||!(P.sbWin>0))return;
 questStep(attackerSide,(g,n)=>g.type=='sbDmg'?n+d:n);
}
// 중립 몬스터 d가 죽었을 때: 근처에 살아 있는 kind가 있으면 1 (누가 처치했든)
// 중립 몬스터(비늘갉이, 드래곤)가 쓰러짐: 쓰러뜨린 쪽과 관계없이, 최대 체력의 절반(DRAKE.share)보다 많은 피해를 준 진영의 처치로 셈. m.dealt는 진영마다 실제로 줄인 체력의 합 (game.js의 hurt)
function questWild(m){const prey=m.den?'gnawer':'dragon';for(const side of[0,1])if(m.dealt[side]>m.max*DRAKE.share)questStep(side,(g,n)=>g.type=='wild'&&g.prey==prey?n+1:n)}
// '숨결 분석'이 진행 중이고 드래곤이 살아 있으면 {n: 내가 준 피해, need: 넘어야 하는 피해}. 참가자는 방장이 보낸 것(S.drakeSeen)을 씀
function drakeView(side){const q=S.p[side].quests.azureflame,D=S.dragon;if(!q||q.done)return null;return isGuest()?S.drakeSeen||null:D&&D.hp>0?{n:D.dealt[side],need:D.max*DRAKE.share}:null}
// '비늘 채집' 완료: 이미 전장에 있는 길들인 새끼 용도 바로 강해짐 (공격력은 atkOf가 읽음). 환영은 체력이 따로라 제외
function whelpGrow(side){for(const u of S.units)if(u.side===side&&u.kind=='gnawer'&&u.hp>0&&!u.phantom){const n=UNITS.gnawer.hp*DRAKE.whelp;u.max+=n;u.hp+=n;note(u,'성장!','#8fd0ff')}}
function questMonster(d){for(let side=0;side<2;side++)questStep(side,(g,n)=>g.type=='monster'&&S.units.some(u=>u.side==side&&u.kind==g.kind&&u.hp>0&&dist(u,d)<=g.r)?n+1:n)}
// 성국 '더 귀한 제물을!' (굶주린 성물함 해금): 배치 칸에서 출격한 유닛을 제단/희생으로 앞서 센 제물보다 비싸게 4번 바치면 완료
function questWorthier(side,u){
 const P=S.p[side];if(!u||u.phantom||u.gated||u.revived||u.cloned||u.turned||UNITS[u.kind].summon||UNITS[u.kind].levy)return;
 autoQuest(side);const q=P.quests.worthier;if(!q||q.done)return;
 const c=COST[u.kind]||0;
 if(q.got[0]>0&&c<=(P.offerMax||0))return;
 P.offerMax=c;questStep(side,(g,n)=>g.type=='worthier'?n+1:n);
}
function resetWorthier(side){
 const P=S.p[side],q=P.quests.worthier;if(!q||q.done)return false;
 q.got[0]=0;P.offerMax=0;tell(side,"'더 귀한 제물을!' 퀘스트를 처음부터 다시 시작합니다.");return true;
}
// 거점(POSTS의 i번째)을 빼앗겼을 때: 이어서 세던 턴 수가 처음으로 돌아감
const questLost=(side,i)=>questStep(side,(g,n,id)=>{if(g.type!='posts'||g.starts||g.post!==undefined&&g.post!==i)return n;if(n)tell(side,`거점을 빼앗겨 '${QUESTS[id].name}' ${questWord(side)}의 진행이 초기화되었습니다.`);return 0});
