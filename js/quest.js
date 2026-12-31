// 퀘스트 (왕국은 '칙령', 성국은 '계시', 학회는 '연구'). 맹세를 뽑고 완료하는 것은 faith.js. 종류와 수치는 config.js의 QUESTS
// S.p[side].quests[퀘스트 이름]: 시작한 퀘스트만 들어 있음. done: 완료했는지, got: 목표마다 채운 수 (목표의 n이 되면 달성)
const unlocksOf=id=>[].concat(QUESTS[id].unlock||[]); // 퀘스트가 해금하는 것들
const questLock=k=>Object.keys(QUESTS).find(id=>unlocksOf(id).includes(k)); // k를 해금하는 퀘스트 (없으면 처음부터 살 수 있음)
const unlocked=(side,k)=>{const id=questLock(k),q=id&&S.p[side].quests[id];return!id||!!q&&q.done};
const questWord=side=>NATIONS[S.p[side].nation]?.quest||'퀘스트';
const josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?a:b); // 받침이 있으면 a, 없으면 b를 붙임
const owned=(P,k)=>[...P.roster,...P.towers].filter(o=>o.kind==k).length;
// 왼쪽 창에 보일지: 이미 시작했거나, 필요한 유닛이나 건물을 배치해 둔 경우. 연계 퀘스트는 앞의 퀘스트를 완료해 시작된 뒤에만 보임
function questShown(side,id){
 const P=S.p[side],q=QUESTS[id];if(P.quests[id])return true;if(id=='condense'&&P.capped)return false; // 마개조된 차원문을 쓰면 마나 압축은 다시 시작되지 않음
 if(q.vow)return P.vows.includes(id);
 return q.nation==P.nation&&!q.after&&(!q.sawAir||!!P.sawAir)&&(!q.spellTrig||!!P.sawSpellCC)&&(!q.needs||[...P.roster,...P.towers].some(o=>o.lane!==null&&q.needs.includes(o.kind)));
}
// 함께 진행할 수 없는 퀘스트가 진행 중이면 그 이름 (없으면 null). 이미 완료한 것은 막지 않음
const questRival=(side,id)=>{const r=(QUESTS[id].rival||[]).find(r=>r!==id&&S.p[side].quests[r]&&!S.p[side].quests[r].done);return r?QUESTS[r].name:null};
// 게임을 시작할 때 연구 고르기 화면을 보여 줄지: 첫 준비 시간에, STUDIES 중 아무것도 시작하지 않은 동안. 고르지 않아도 왼쪽 창에서 언제든 시작할 수 있음
const canStudy=side=>S.phase=='prep'&&S.round===1&&!S.over&&!S.waiting&&S.p[side].nation=='academy'&&!STUDIES.some(id=>S.p[side].quests[id]);
// 시작 버튼을 누를 수 있는지: 제약이 생기는 퀘스트(manual)만
const canQuest=(side,id)=>!S.over&&!S.waiting&&!S.p[side].quests[id]&&questShown(side,id)&&!!QUESTS[id].manual&&!questRival(side,id);
const openQuest=(side,id)=>{S.p[side].quests[id]={done:false,got:QUESTS[id].goals.map(()=>0)}};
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
 openQuest(side,id);tell(side,`'${QUESTS[id].name}' ${josa(questWord(side),'을','를')} 시작했습니다.${giveSpell(side,id)}`);questNow(side);return true;
}
// 조건을 갖춘 퀘스트를 저절로 시작 (battle.js의 step이 매번 부름). 처음부터 있는 것과 맹세는 알리지 않음
function autoQuest(side){
 const list=Object.keys(QUESTS).filter(id=>!QUESTS[id].manual&&!S.p[side].quests[id]&&questShown(side,id));if(!list.length)return;
 list.forEach(id=>openQuest(side,id));
 const news=list.filter(id=>QUESTS[id].needs||QUESTS[id].sawAir||QUESTS[id].spellTrig).map(id=>`'${QUESTS[id].name}'`);if(news.length)tell(side,`${news.join(', ')} ${josa(questWord(side),'이','가')} 시작되었습니다.`);
 questNow(side);
}
// 퀘스트를 그만둠: 채운 수가 사라지고, 다시 시작하면 처음부터 셈
// 저절로 시작된 퀘스트는 그만두어도 바로 다시 시작되므로, 직접 시작한 것만 그만둘 수 있음. 직접 고른 절대선과 금기의 맹세도 그만둘 수 있지만, 사라지고 다시 고를 수 없음. 금기를 그만두면 무작위 맹세가 나타남
const canQuit=(side,id)=>{const q=S.p[side].quests[id];return!S.over&&!!q&&(!!QUESTS[id].pledge||!q.done&&(!!QUESTS[id].manual||PATHS.includes(id)))};
function quitQuest(side,id){
 if(!canQuit(side,id))return false;
 if(QUESTS[id].pledge){breakPeace(side,'그만두어');return true}
 if(PATHS.includes(id))dropVow(side,id);else delete S.p[side].quests[id];tell(side,`'${QUESTS[id].name}' ${josa(questWord(side),'을','를')} 그만두었습니다.${vowNews(id)}`);return true;
}
// 진행 중인 퀘스트의 아직 달성하지 못한 목표마다 f(목표, 지금까지 채운 수)를 불러 새 값으로 바꾸고, 모두 달성했으면 완료
function questStep(side,f){
 const all=S.p[side].quests;
 for(const id of Object.keys(all)){ // 도중에 시작되는 연계 퀘스트는 이번에 세지 않음
  const q=all[id],{goals,any}=QUESTS[id];if(!q||q.done)continue;
  goals.forEach((g,i)=>{if(q.got[i]<g.n)q.got[i]=Math.min(g.n,f(g,q.got[i],id))});
  const met=(g,i)=>q.got[i]>=g.n;if(any?goals.some(met):goals.every(met))(QUESTS[id].vow?finishVow:finishQuest)(side,id);
 }
}
// ---- 학회 '살상 금지 명령'과 '아무튼 비살상임' ----
const peaceOn=P=>P.quests.nonlethal||null; // 진행 중이거나 완료한 동안. 어기거나 그만두면 없어짐
const taboo=(side,k)=>PEACE.harm.includes(k)&&!!peaceOn(S.p[side]); // 쓰면 '아무튼 비살상임'이 실패하는 주문인지
const peaceCut=(P,k)=>{const q=peaceOn(P);return q&&PEACE.calm.includes(k)?q.done?PEACE.cutDone:PEACE.cut:0}; // 비전투 주문의 마나 할인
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
 tell(side,`'${QUESTS.nonlethal.name}' 연구를 ${why} 영구히 실패했습니다. 효과가 모두 사라지고 ${PEACE.fine.time}초 동안 과부하가 ${PEACE.fine.heat}단계 높아집니다.`);
}
function finishQuest(side,id){
 const P=S.p[side],{name,gold,next,gift,perk,reward,evolve}=QUESTS[id];P.quests[id].done=true;if(typeof balLogQuest==='function')balLogQuest(side,id);
 // 시골 용사의 진화: 이미 출격한 용사도 바로 바뀜
 if(evolve){P.rank=evolve;for(const h of S.units)if(h.side==side&&h.kind=='hero'&&h.hp>0){note(h,nameOf('hero',side)+'!','#ffe08a');S.fx.push({side,x:h.x,y:h.y,r:60,life:.6,line:'#ffe08a',fill:'#ffe08a55'})}}
 if(id=='nokill')P.modgate=true;
 if(id=='stars')starBuff(side);
 if(id=='pension')wardWorkshops(side);
 let m=`'${name}' ${questWord(side)} 완료!`;
 if(reward||perk)m+=` ${reward||perk}.`;
 if(gold){P.gold+=gold;m+=` ${gold}골드를 받았습니다.`}
 if(gift){const k=gift[rand(gift.length)],u={id:newId(),kind:k,lane:null,paid:0};P.roster.push(u);musterMid(side,u);m+=u.lane===null?` '${nameOf(k)}'가 대기 칸에 왔습니다.`:` '${nameOf(k)}'가 가운데 길에 배치되었습니다.`} // 받은 유닛은 바로 가운데에 배치되며 팔아도 0골드
 for(const unlock of unlocksOf(id))m+=` '${nameOf(unlock)}' 해금${tierOpen(unlock,side)?'':` (${tierOf(unlock,side)}티어라서 ${tierOf(unlock,side)-1}라운드가 끝난 뒤부터 구매 가능)`}.`;
 if(next){openQuest(side,next);m+=` 이어서 '${QUESTS[next].name}' ${josa(questWord(side),'이','가')} 시작됩니다.`}
 tell(side,m);
 if(next)questNow(side);
}
// 턴이 시작될 때(골드를 받기 전): 가지고 있는 수(own), 거점 점령(posts), 가진 골드(save), 놓아 둔 건물(keep)을 셈. save와 keep은 조건이 맞지 않은 턴에도 센 수가 남음
const questTurn=side=>{autoQuest(side);questStep(side,(g,n,id)=>g.type=='planets'?planetTurn(side,g,n):g.type=='own'?(owned(S.p[side],g.kind)>=g.n?g.n:0):g.type=='posts'?(S.posts.every((p,i)=>p.owner===side||g.post!==undefined&&g.post!==i)?n+1:0)
 :g.type=='hold'?n+S.posts.filter(p=>p.owner===side).length:g.type=='save'?n+S.p[side].gold:g.type=='keep'?n+(S.p[side].towers.filter(t=>(!g.kind||t.kind==g.kind)&&(!g.noWall||!BUILDINGS[t.kind].wall)&&!BUILDINGS[t.kind].outpost&&built(t)).length>=g.min):n)};
// 상대에게 보여 줄 퀘스트. 상대가 지은 건물을 짐작할 수 있는 것은 PvP에서 보내지도 않음
// foeHides: 건물을 놓아야 나타나는 것과 그 연계는 나타난 것만으로 건물이 드러나므로 통째로 숨김
// foeBlurs: 누구에게나 나타나지만 채운 수로 건물이 드러나는 것(공양의 맹세의 건물, 마나 압축의 마나 샘)과 상대의 신앙심이 드러나는 것(절대선의 맹세)은 이름만 보여 줌
const foeHides=id=>{const q=QUESTS[id];return(q.needs||[]).some(k=>BUILDINGS[k])||!!q.after&&foeHides(q.after)};
const foeBlurs=id=>QUESTS[id].goals.some(g=>['keep','planets','mana','well','basehp','mend','craft','structDmg','offer','faith','wstock','wgold'].includes(g.type));
const foeView=P=>({quests:Object.fromEntries(Object.entries(P.quests).filter(([id])=>!foeHides(id)).map(([id,q])=>[id,foeBlurs(id)?{done:q.done,got:q.got.map(()=>0)}:q])),
 boons:Object.fromEntries(Object.entries(P.boons).filter(([id])=>!foeHides(id)&&!foeBlurs(id)))});
const planetCount=(P,kinds)=>kinds.filter(k=>P.towers.some(t=>t.kind==k&&built(t))).length; // 놓아 둔 행성의 종류 수
const planetTurn=(side,g,n)=>planetCount(S.p[side],g.kinds)>=(g.min||g.kinds.length)?n+1:n;
// fort: 상대의 구조물(본부 제외) 근처였으면 1 (누가 처치했든, 여러 채가 겹쳐도 1)
// 방금 죽은 유닛마다: 살아 있는 상대 종자의 바로 근처였으면 1 (누가 처치했든, 종자가 여러 명이어도 1). 환영과 자폭, 희생은 세지 않음
function questNear(){for(const d of S.units)if(d.hp<=0&&!d.phantom&&!d.suicide)questStep(1-d.side,(g,n)=>g.type=='near'&&S.units.some(u=>u.side!=d.side&&u.kind==g.kind&&u.hp>0&&dist(u,d)<=g.r)||g.type=='fort'&&S.p[1-d.side].towers.some(t=>!BUILDINGS[t.kind].outpost&&built(t)&&dist(t,d)<=g.r+reachMore(t))?n+1:n)}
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
function questMonster(d){for(let side=0;side<2;side++)questStep(side,(g,n)=>g.type=='monster'&&S.units.some(u=>u.side==side&&u.kind==g.kind&&u.hp>0&&dist(u,d)<=g.r)?n+1:n)}
// 거점(POSTS의 i번째)을 빼앗겼을 때: 이어서 세던 턴 수가 처음으로 돌아감
const questLost=(side,i)=>questStep(side,(g,n,id)=>{if(g.type!='posts'||g.starts||g.post!==undefined&&g.post!==i)return n;if(n)tell(side,`거점을 빼앗겨 '${QUESTS[id].name}' ${questWord(side)}의 진행이 초기화되었습니다.`);return 0});
