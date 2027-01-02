if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
let trayKey=null;
const AZURE_MARK='<svg class="azure" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0q1 4 4 7 3 4 0 7-4 3-8 0-3-4 0-8 1 2 2 2 0-5 2-8z" fill="#2f35d8"/><path d="M8 4q1 3 3 5 1 3-1 5-2 1-4 0-2-2 0-5l1 1q0-3 1-6z" fill="#2f86ff"/><path d="M8 9q2 2 1.500 4-1.500 1.500-3 0Q6 11 8 9z" fill="#d4f1ff"/></svg>'; // 지금 쓰면 푸른 불꽃이 되는 화염 주문의 표시
// 상점: 분류 버튼 3개를 누르면 그 분류의 목록이 티어마다 한 줄씩 열림. 해당하는 것이 없는 티어는 줄을 만들지 않음
// GOODS: 유닛 목록에서 함께 파는 것. 아이템은 가격이 있는 것(공중부양 빗자루)만 티어에 들어 있음
// 건물에 다는 아이템(매 홰)은 구조물 목록에서 팜
const pickItems=on=>Object.fromEntries(Object.entries(ITEMS).filter(([,o])=>!!o.tower===on)),GOODS={...UNITS,...pickItems(false)};
const SHOP=[['유닛',GOODS],['구조물',{...BUILDINGS,...pickItems(true)}],['주문',SPELLS]];
// 고른 세력이 살 수 있는 것만 보임. 세력을 고를 때 새로 만듦
let shopPrep=true; // 상점을 마지막으로 그렸을 때 준비 시간이었는지
let shopTab=null,tipTab=null,shopWide=null; // 열려 있는 분류의 순서 (없으면 null), 설명 방향을 마지막으로 맞춘 분류
// 한 티어 안에서 묶는 갈래. 이 순서대로 왼쪽부터 놓이고, 같은 갈래에서는 싼 것부터 놓임
const SETS=['근접','원거리','공중','공격 건물','지원 건물','설치물','축복','저주','화염','냉기','비전','일반'];
function setOf(k){
 const u=UNITS[k],b=BUILDINGS[k],sp=SPELLS[k];if(ITEMS[k])return ITEMS[k].tower?'지원 건물':'공중';if(u)return u.air?'공중':u.range<50?'근접':'원거리';
 if(b)return b.wall?'설치물':b.atk||b.bomb||b.mortar||b.rocket||b.cloud?'공격 건물':'지원 건물';
 return sp.el?ELEMENTS[sp.el].name:sp.bless?'축복':sp.curse?'저주':'일반';
}
const sortSets=list=>SETS.map(s=>[s,list.filter(k=>setOf(k)==s).sort((a,b)=>COST[a]-COST[b])]).filter(([,l])=>l.length);
// 설명의 첫 줄: 갈래와, 고를 때 필요한 비용(마나, 라운드당 횟수, 본부 체력). 자세한 수치는 적지 않음
function tagsOf(k,loan){
 const u=UNITS[k],b=BUILDINGS[k],sp=SPELLS[k];if(TROVE.cards[k])return troveSet(k)+' · 1회용 · 쓸 때까지 남음';if(k=='gnawer')return'용의 알 보상 · 1회용 · 쓸 때까지 남음';if(ITEMS[k]?.tower)return'공격 건물에 겹쳐 설치 · 건물마다 1개';if(ITEMS[k]&&COST[k])return'장비 · 유닛마다 1개';if(ITEMS[k])return'장인 아이템 '+ITEMS[k].lv+'단계 · 유닛마다 '+ITEM_MAX+'개, 종류마다 1개';if(k=='surge')return'1회용 · 쓸 때까지 남음';if(k=='modgate')return'1회용 · 쓸 때까지 남음 · 판매 불가(0G)';if(sp?.market)return'교역소 1회용 · 쓸 때까지 남음';if(MARKET_ITEMS[k])return'숲속 교역소 · 즉시 발동';if(loan)return'1회용 · 이번 라운드가 끝나면 사라짐';
 if(u)return(u.air?'공중 · ':'')+(u.range<50?'근접':'원거리')+(isLegend(k)?' · 전설 유닛':'')+(u.wake?' · 배치하지 않음':'')+(u.pack?' · 한 번에 '+u.pack+'기':'')+(u.trio?' · 세 길에 한 몸씩':'')+(tierOf(k,0)===3&&!isLegend(k)?' · 길마다 '+LANE_CAP.ace+'기':'');
 if(b)return(b.outpost?'가운데 전진 토대 · 짓는 데 '+secs(OUTPOST.build.time):(b.wall?'길 위에 놓음':'길 옆에 놓음')+(b.limit?' · 최대 '+b.limit+'채':b.onePerLane?' · 길마다 1채':'')+(S.phase=='round'?' · 짓는 데 '+secs(BUILD.time):''));
 return[sp.el&&ELEMENTS[sp.el].name,sp.recharge?'기적 사용마다 1회 충전':sp.mana?'마나 '+manaCost(S.p[0],k,true):'라운드당 '+spellUses(S.p[0],k)+'회'+(S.phase=='round'&&!S.p[0].spells[k].length?'(지금 사면 '+usesIfBought(S.p[0],k)+'회)':''),sp.toll&&'본부 체력 '+sp.toll+' 소모'].filter(Boolean).join(' · ');
}
// 짧은 설명과 자세한 설명 (guide.js). 숙련된 주문이면 그 설명
const guideOf=(k,side=0)=>GUIDE[masterOf(side,k)&&GUIDE[k+'+']?k+'+':k];
const HINT='<span class="hint">오른쪽 클릭: 자세히</span>',SHOP_HINT='<span class="hint">오른쪽 클릭: 하나 팔기<br>Ctrl+오른쪽 클릭: 자세히</span>';
const shortOf=k=>guideOf(k)[0].replace('스킬: ','<em>스킬</em> ');
const tipOf=(k,loan)=>`<small>${tagsOf(k,loan)}</small>${shortOf(k)}`;
// 직접 피해 주문의 경고: '아무튼 비살상임'을 지키는 동안과, 마개조된 차원문을 아직 쓰지 않은 동안
const tabooText=k=>taboo(0,k)?`<b class="ban">금칙: 쓰면 '${QUESTS.nonlethal.name}' 영구 실패</b> `:S.p[0].modgate&&PEACE.harm.includes(k)?`<b class="ban">쓰면 '${SPELLS.modgate.name}'이 사라짐</b> `:'';
const needOf=k=>{if(UNITS[k]?.found&&!unlocked(0,k))return'숲속 교역소에서 구매하거나 용의 알을 얻을 때 '+Math.round(UNITS[k].found*100)+'% 확률로 해금';const id=questLock(k);return id&&!unlocked(0,k)?`'${QUESTS[id].name}' ${questWord(0)} 완료 필요`:noVow(0,k)?`'${QUESTS[SPELLS[k].vow].name}'을 골라야 쓸 수 있음`:spellShut(0,k)?`'${QUESTS[shutBy(k)].name}'을 완료해 쓸 수 없음`:''};
// 지금 살 수 없는 까닭
const whyNot=k=>{const n=tierOf(k,0),p=priceOf(0,k);return needOf(k)?needOf(k)+'.':isLegend(k)&&soldOut(S.p[0],k)?LEGEND_TEXT+'.':S.round<n?n+'티어는 '+(n-1)+'라운드가 끝난 뒤부터 살 수 있습니다.':S.p[0].gold<p?'골드가 부족합니다. (필요 '+p+', 지금 '+S.p[0].gold+')':'지금은 더 살 수 없습니다.'};
// 가지고 있는 수 (구매 버튼에 표시)
const haveOf=(P,k)=>SPELLS[k]?P.spells[k].length:ITEMS[k]?[...P.items,...P.roster.flatMap(u=>u.items||[]),...P.towers.flatMap(t=>t.perch||[])].filter(i=>i.kind==k).length:owned(P,k);
// 누를 수 없는 버튼. disabled로 하면 설명과 '자세히'도 볼 수 없으므로 aria-disabled로 표시만 함
const setOff=(b,off)=>{if(b.off!==off){b.off=off;b.setAttribute('aria-disabled',off)}},isOff=b=>b.getAttribute('aria-disabled')=='true';
const SET_COL={근접:'#ff9d6b',원거리:'#8fd0ff',공중:'#d9c8ff','공격 건물':'#ff9d6b','지원 건물':'#8df09a',설치물:'#d9b98a',축복:'#ffe08a',저주:'#c58bff',일반:'#aab4c3',화염:'#ff9d5c',냉기:'#8fe3ff',비전:'#c9b0ff'};
let shopIced=false; // 상점을 만들었을 때 '냉기 통달'을 완료했는지
// 넓은 화면의 상점: 종류(shopTab)와 티어(shopTier)를 고르면 4x3 격자 하나가 보이고, 칸마다 단축키가 있음. 늘 열려 있음
const PAD_KEYS='QWERASDFZXCV',shopTier=[0,0,0]; // shopTier: 종류마다 보고 있는 티어 (0부터)
const tiersIn=c=>tiersOf(0).map((l,i)=>l.some(k=>SHOP[c][1][k])?i:-1).filter(i=>i>=0); // 그 종류가 있는 티어
// 종류를 고름. next: 이미 보고 있는 종류면 다음 티어로 넘김 (숫자 단축키)
function pickCat(c,next){
 if(!WIDE){shopTab=shopTab===c?null:c;return} // 휴대폰: 열린 분류를 다시 누르면 닫힘
 if(next&&shopTab===c){const l=tiersIn(c);shopTier[c]=l[(l.indexOf(shopTier[c])+1)%l.length]}shopTab=c;
}
const buyButton=(k,name,key='')=>`<button data-buy="${k}" data-name="${name}" aria-label="${name} ${COST[k]}골드" style="--set:${SET_COL[setOf(k)]}">${icon(k)}<span class="cost">${COST[k]}G</span><span class="have"></span>${key&&`<kbd>${key}</kbd>`}<span class="tip"><b>${name}</b>${tipOf(k)}<span class="need"></span>${SHOP_HINT}</span></button>`;
const buildPads=()=>'<div class="cats">'+SHOP.map((_,c)=>`<button data-cat="${c}"></button>`).join('')+'</div>'+SHOP.map(([,kinds],c)=>
 `<div data-panel="${c}"><div class="pages">`+tiersIn(c).map(t=>`<button data-page="${t}"></button>`).join('')+'</div>'+tiersIn(c).map(t=>{
  const l=sortSets(tiersOf(0)[t].filter(k=>kinds[k])).flatMap(([,l])=>l);
  return`<div class="tier pad" data-pad="${t}">`+l.map((k,i)=>buyButton(k,kinds[k].name,PAD_KEYS[i])).join('')+[...PAD_KEYS].slice(l.length).map(()=>'<i></i>').join('')+'</div>'}).join('')+'</div>').join('')+'<div class="till"><span id="purse"></span><small id="till"></small></div>';
// 격자의 티어 버튼, 보이는 칸, 아래쪽의 안내 (매번 ui()가 부름)
function padUi(){
 if(!WIDE||shopTab===null)return;
 const P=S.p[0],put=(o,t)=>{if(o.textContent!=t)o.textContent=t},at=shopTier[shopTab];
 $(`[data-panel="${shopTab}"]`).querySelectorAll('[data-page],[data-pad]').forEach(d=>{
  if(d.dataset.pad){d.style.display=+d.dataset.pad===at?'':'none';return}
  const t=+d.dataset.page;put(d,(S.round<=t?'🔒 ':'')+(t+1)+'티어');d.classList.toggle('on',t===at);d.setAttribute('aria-pressed',t===at)});
 put($('#till'),S.round<=at?at+'라운드가 끝나면 열림':[SHOP[shopTab][1]===SPELLS&&'쓴 주문 '+P.tried.length+'/'+spellMax(P)+'종',S.phase=='round'&&'가격 +'+(RUSH_PRICE-100)+'%'].filter(Boolean).join(' · '));
}
// 한 티어가 한 줄. 갈래(SETS)마다 색 줄과 이름이 있고, 버튼이 많으면 줄을 바꾸는 대신 버튼이 좁아짐
function buildShop(){shopTab=tipTab=null;shopIced=iced(0);if(shopWide!==WIDE||!SHOP.some((_,c)=>tiersIn(c).includes(shopTier[c])))shopTier.fill(0);shopWide=WIDE;SHOP.forEach((_,c)=>{if(!tiersIn(c).includes(shopTier[c]))shopTier[c]=0});if(WIDE){$('#shop').innerHTML=buildPads();return}
 $('#shop').innerHTML='<div class="cats">'+SHOP.map((_,c)=>`<button data-cat="${c}"></button>`).join('')+'<span id="purse"></span></div>'+SHOP.map(([,kinds],c)=>
 `<div data-panel="${c}">`+tiersOf(0).map((list,i)=>[list.filter(k=>kinds[k]),i+1]).filter(([list])=>list.length).map(([list,n])=>
  `<div class="tier" data-tier="${n}"><div class="label"><b>${n}티어</b><small></small></div><div class="sets">`+sortSets(list).map(([set,l])=>`<div class="set" style="--set:${SET_COL[set]}"><small>${set}</small><div>`+l.map(k=>{const name=kinds[k].name;
   return buyButton(k,name)}).join('')+'</div></div>').join('')+'</div></div>').join('')+'</div>').join('')}
// 전술 줄: 전술이 있는 세력에게만 보임
function buildTactics(){const list=(typeof tutorOff=='function'&&tutorOff('tactic'))?[]:NATIONS[S.p[0].nation].tactics||[];$('#tactics').innerHTML=list.length?'<div class="tier"><span class="label">전술</span>'+list.map(k=>{const t=TACTICS[k];
 return`<button data-tactic="${k}" aria-label="전술: ${t.name}">${icon(k)}<span class="cost">${t.short}</span><span class="tip"><b>${t.name}</b>${shortOf(k)}${HINT}</span></button>`}).join('')+'</div>':'';buildMiracles()}
// 기적 줄: 기적이 있는 세력에게만 보임. 금기된 타락 상태에서는 일반 기적이 사라지고 '종말'만 보임
function buildMiracles(){const list=NATIONS[S.p[0].nation].miracles||[];$('#miracles').innerHTML=list.length?'<div class="tier"><span class="label">기적</span>'+list.map(k=>{const m=MIRACLES[k];
 return`<button data-miracle="${k}"${m.forbidden?' class="forbid" hidden':''} aria-label="${m.forbidden?'금기':'기적'}: ${m.name}, ${m.crimson?'죄악 '+m.crimson:'신앙심 '+MIRACLE_COST}">${icon(k)}<span class="cost">${m.short}</span><span class="tip"><b>${m.name}</b>${shortOf(k)}${HINT}</span></button>`}).join('')+'</div>':''}
// 왼쪽의 퀘스트 창. 좁은 화면에서는 지도를 가리지 않게 접힌 채로 시작하고, 완료한 것도 접어 둠
// 맹세는 자리가 모자라면(화면이 낮거나 다른 퀘스트가 함께 보일 때) 접어 둠
let questSide=0; // 창에 보이는 진영 (0 나, 1 상대)
const plainQuests=()=>Object.keys(QUESTS).filter(id=>!QUESTS[id].vow&&questShown(0,id));
let quitAsk=null; // 그만둘지 한 번 더 묻고 있는 퀘스트 (맹세 카드와 함께 씀)
let questKey=null;const questFold={},folded=id=>questFold[id]??(!WIDE||(STUDIES.includes(id)||EDICTS.includes(id))&&(canStudy(0)||canEdictCard(0)||!!questRival(0,id))||!!QUESTS[id].vow&&(innerHeight<760||plainQuests().length>0)||!!(S.p[0].quests[id]||{}).done);
// 보상 글. 이름은 그 진영에서 부르는 것으로 (시골 용사, 숙련된 주문)
const prizeOf=(side,id)=>{const q=QUESTS[id];if(id=='monarch')return`왕실 보병 ${TACTICS.muster.count+MONARCH.more}기 · 왕명 집행`;return(q.reward||[q.gold&&q.gold+'골드',q.perk,q.gift&&q.gift.map(k=>nameOf(k,side)).join(' 또는 ')+' 1기를 무작위로 획득',unlocksOf(id).length&&unlocksOf(id).map(k=>nameOf(k,side)).join(', ')+' 해금'].filter(Boolean).join(', '))+(q.next?`, '${QUESTS[q.next].name}' 시작`:'')};
// 빙결시킨 시간은 게임 시간으로 세므로 보여 줄 때만 실제 시간으로
const chillGoal=(g,o)=>{if(g.type=='chill'){o.n=Math.floor(o.n/TEMPO);o.of=Math.round(o.of/TEMPO)}return o};
// 퀘스트의 목표마다 {ok:달성했는지, text, n:채운 수, of:목표}. 가진 수를 세는 목표는 턴이 시작되기 전에도 지금 가진 수를 보여 줌
function myGoals(id){
 const P=S.p[0],on=P.quests[id];
 return QUESTS[id].goals.map((g,i)=>{const got=g.type=='monarch'?monarchStep(0):on?goalGot(g,on.got[i]):0,ok=got>=g.n;return chillGoal(g,{ok,text:g.type=='monarch'?`정책 ${g.n}종 완료 ${got}/${g.n} (왕실 보병 공격력·체력 +${Math.round(MONARCH.buff*got*100)}%)`:g.text+(g.type=='planets'&&!ok?` (지금 ${planetCount(P,g.kinds)}/${g.min||g.kinds.length}종)`:g.type=='posts'&&g.knights&&!ok?` (지금 기사 ${liveKnights(0)}/${g.knights})`:g.type=='flock'&&!ok?` (이번 출격 ${flockPlan(0)}종)`:g.type=='worthier'&&!ok&&got>0?` (다음 제물: ${P.offerMax||0}G 초과)`:''),n:ok?g.n:g.type=='own'?Math.min(g.n,owned(P,g.kind)):g.type=='stack'?Math.min(g.n,P.stacks):g.type=='basehp'?Math.min(g.n,Math.floor(Math.max(0,P.base.hp))):g.type=='mana'?Math.min(g.n,P.mana):g.type=='wgold'?Math.min(g.n,Math.floor(P.alchGold||0)):got,of:g.n,unit:g.unit,seals:g.type=='seal'})});
}
// 상대의 것은 실제로 센 수만. 건물을 짐작할 수 있는 것은 수를 숨김(blur)
function foeGoals(id){const on=foeView(S.p[1]).quests[id];return QUESTS[id].goals.map((g,i)=>{const n=on?Math.min(g.n,goalGot(g,on.got[i])):0;return chillGoal(g,{ok:id!='monarch'&&(n>=g.n||!!on&&on.done),text:g.text,n,of:g.n,unit:g.unit,seals:g.type=='seal',blur:foeBlurs(id)})})}
// 채운 수. 단위(unit)가 있는 목표는 단위와 쉼표를 붙임
const goalNum=g=>g.unit===undefined?g.n+'/'+g.of:g.n.toLocaleString()+'/'+g.of.toLocaleString()+g.unit;
const goalList=(goals,any)=>`<ul class="goals">${goals.map((g,i)=>`<li class="${g.ok?'ok':''}"><span>${any&&i?'또는 ':''}${g.text}</span><b>${g.ok?'✓':g.blur?'비공개':goalNum(g)}</b></li>`).join('')}</ul>${goals.filter(g=>g.seals).map(g=>`<p aria-hidden="true" style="letter-spacing:3px">${[...Array(g.of)].map((_,i)=>`<span style="color:${i<g.n?'#ffd76a':'#5a6374'}">●</span>`).join('')}</p>`).join('')}`;
// 바하무트가 쓰러져 있는 동안의 안내 (내 창에만)
const bahamutLine=()=>bahamutLeft(0)?` · ${bahamutLeft(0)}턴 뒤 다시 출격`:'';
const prizeLine=(side,id)=>`<p class="prize">🎁 ${prizeOf(side,id)}</p>`,MORE_BTN='<button class="more" data-more="1">자세히</button>';
// 시작할 때 고르는 것(왕국의 정책, 성국의 절대선과 금기, 학회의 연구)을 맨 위로. 그중에서는 진행 중인 것부터
const pickFirst=(P,ids)=>{const rank=id=>!(STUDIES.includes(id)||EDICTS.includes(id)||PATHS.includes(id))?2:P.quests[id]&&!P.quests[id].done?0:1;return[...ids].sort((a,b)=>rank(a)-rank(b))};
// 상대의 퀘스트: 시작한 것과 완료한 적이 있는 것만, 실제로 센 수만 보여 줌 (지금 가진 유닛의 수 같은 것은 알려 주지 않음). 늘 접힌 채로 시작
function foeQuests(){
 const P=foeView(S.p[1]),ids=pickFirst(P,Object.keys(QUESTS).filter(id=>P.quests[id]||P.boons[id]));
 return ids.map(id=>{
  const q=QUESTS[id],on=P.quests[id],key='foe:'+id,fold=questFold[key]??true,times=P.boons[id]||0,blur=foeBlurs(id);
  const goals=foeGoals(id);
  const state=[on&&(id=='monarch'?'비공개':on.done?'완료':blur?'진행도 비공개':goals.map(g=>g.ok?'✓':goalNum(g)).join(q.any?' 또는 ':' · ')),times&&!q.once&&times+'회 완료'].filter(Boolean).join(' · ');
  return`<div data-info="foe:${id}" class="quest foe${on?on.done?' done':' on':''}"><button class="qhead" data-fold="${key}" aria-expanded="${!fold}">${icon(ICONS[id]?id:q.unlock)}<span><b>${q.name}</b><small>${state}</small></span></button>`+
   (fold?'':goalList(goals,q.any)+prizeLine(1,id)+MORE_BTN)+'</div>'}).join('')+'<span class="qleft">건물을 짐작할 수 있는 것은 보이지 않습니다</span>';
}
// '숨결 분석'이 진행 중이고 용이 살아 있는 동안, 내가 용에게 준 피해
const drakeLine=()=>{const q=drakeView(0);return q?`<p class="need">용에게 준 피해 ${Math.floor(q.n)} (${Math.round(q.need)} 초과 필요)</p>`:''};
// '검은 고양이는 태우지 마시오'를 완료한 뒤의 지금 효과
const flockLine=()=>`공중 ${flockCount(0)}종 · 공격 속도 +${Math.round(flockNow(0)*100)}%`;
// 이름 옆에 덧붙이는 상태 (연구의 ✓, 정책의 효과, 바하무트의 남은 턴, 맹세를 완료한 횟수)
function questTail(id){
 const P=S.p[0],q=QUESTS[id],on=P.quests[id],times=boon(0,id);
 return(id=='apex'?' ('+STUDIES.map(k=>P.quests[k]?.done?'✓':'○').join('')+')':'')+(q.edict&&on?.done?' · '+edictFx(0,id)+(P.edict===id?' · 효과 중':P.edictNext===id?' · 다음 턴에 바뀜':''):'')+(id=='sevenseals'?bahamutLine():'')+(id=='blackcat'&&on?.done?' · '+flockLine():'')+(times&&!q.once?` · ${times}회 완료`:'');
}
const rerollBtn=id=>canReroll(0,id)?`<button class="qgo alt" data-reroll="${id}">다른 맹세로 바꾸기 (${S.p[0].reroll}회)</button>`:'';
// 머리글 아래의 내용과 버튼. 접으면(fold) 시작과 효과 켜기 버튼만 남고, 맹세는 아무것도 남지 않음
function questInside(id,fold){
 const P=S.p[0],q=QUESTS[id],on=P.quests[id],goals=myGoals(id);
 return (fold?'':goalList(goals,q.any)+(q.edict&&on?.done?`<p class="prize">${edictFx(0,id)}</p><p class="need">${edictNext(0,id)}${P.edict===id?'':' (효과를 켠 동안에만 성장)'}</p>`:prizeLine(0,id))+(id=='azureflame'?drakeLine():'')+(q.note?`<p class="need">${q.note}</p>`:'')+MORE_BTN)+
   (q.vow&&fold?'':(on||!q.manual?'':(q.spell&&!P.studied?`<p class="prize">🎁 시작하면 '${nameOf(q.spell)}' 주문 무료</p>`:'')+(q.oath&&fold?`<p class="need">${q.note}</p>`:'')+`<button class="qgo" data-quest="${id}" ${canQuest(0,id)?'':'disabled'}>${q.oath?(S.phase=='prep'?'서약하기':'준비 시간에 서약할 수 있음'):q.edict&&!canEdict(0)?(questRival(0,id)?questRival(0,id)+' 진행 중':'다음 준비 시간에 선포'):questRival(0,id)?questRival(0,id)+' 진행 중':q.edict?'선포':'시작'}</button>`)+
   (q.edict&&on?.done?`<button class="qgo alt" data-edict="${id}">${P.edict===id?(P.edictNext?'변경 예약 취소':'효과 중'):P.edictNext===id?'다음 턴에 바뀜':'효과 켜기'}</button>`:'')+
   (canQuit(0,id)&&!fold?quitAsk===id?`<p>진행한 것이 사라집니다.${PATHS.includes(id)?' 이 맹세는 다시 고를 수 없습니다.'+(id=='forbidden'?` 대신 무작위 맹세 ${VOW_SHOW}개가 나타납니다.`:''):QUESTS[id].pledge?` 다시 시작할 수 없고, ${secs(PEACE.fine.time)} 동안 과부하가 ${PEACE.fine.heat}단계 높아집니다. 마나 최대치 ${PEACE.mana}는 돌아오지 않습니다.`:QUESTS[id].oath?' 남은 단계가 모두 사라지고 다시 할 수 없습니다. 이미 받은 보상은 남고, 경계가 바로 해제됩니다.':''}</p><button class="qgo stop" data-quit="${id}">정말 그만두기</button><button class="qgo alt" data-keep="1">계속 진행</button>`:`<button class="qgo alt" data-quit="${id}">그만두기</button>`:'')+
   rerollBtn(id)+(id=='worthier'&&on&&!on.done&&!fold?`<button class="qgo alt" data-reset-worthier="1">처음부터 다시</button>`:''));
}
// ---- 내 퀘스트 창의 기본 화면: 묶음 1줄 + 그 밖의 퀘스트 최대 3줄. 튜토리얼과 '상대' 탭은 예전 방식 그대로 ----
// 모두 이 화면에만 있는 값이라 상대에게 보내지 않음. of: 어느 게임의 것인지(S). turn: 순서를 마지막으로 정한 턴. rows: 보이는 줄. lead: 묶음에 보이는 것
// open: 펼친 줄('bundle'은 묶음), sub: 묶음 안에서 펼친 것(undefined면 lead), pins: 고정한 것, all: 모두 보기, seen/news/fresh: 알린 적이 있는 것 / 아직 보지 않은 새 것 / 모두 보기에서 '새'로 표시할 것, late: 늦게 보이는 퀘스트(QUESTS의 late) 중 이미 나타난 것
const ROWS_MAX=3;let questBox={};
const questLive=id=>!S.p[0].quests[id]?.done;
function questBundle(){const P=S.p[0];return P.nation=='kingdom'?[...EDICTS,'monarch']:P.nation=='academy'?[...STUDIES,'apex']:P.vows}
// 목표의 진행률(0~1). sort: 순서를 정할 때는 처음부터 차 있는 본부 체력과 마나를 0으로 침
const goalRate=(g,type,sort)=>g.ok?1:sort&&['basehp','mana'].includes(type)?0:Math.min(1,g.n/g.of);
function questRate(id){
 if(!S.p[0].quests[id])return-1;const q=QUESTS[id],l=myGoals(id).map((g,i)=>goalRate(g,q.goals[i].type,true));
 return q.any?Math.max(...l):l.reduce((a,b)=>a+b,0)/l.length;
}
const byRate=ids=>ids.map(id=>[id,questRate(id)]).sort((a,b)=>b[1]-a[1]).map(([id])=>id);
// 한 줄에 보여 줄 목표: 가장 덜 채운 것 (any면 가장 많이 채운 것)
function questGoal(id){const q=QUESTS[id];return myGoals(id).map(g=>({...g,rate:goalRate(g)})).reduce((a,b)=>(q.any?b.rate>a.rate:b.rate<a.rate)?b:a)}
// 늦게 보이는 퀘스트가 나타날 때가 되었는지. PvP 참가자도 판정할 수 있게 내 화면에 있는 값만 봄
function lateMet(id){
 const P=S.p[0],on=P.quests[id],{by,n}=QUESTS[id].late;
 return on.done||(by=='post'?S.posts[n].known[0]===0:by=='got'?on.got[0]>=n:by=='mana'?P.mana>=n:P.towers.filter(t=>t.lane!==null&&t.hp>0&&!BUILDINGS[t.kind].outpost).length>=n);
}
// 한 번 나타나면 계속 보이고, 퀘스트 자체가 사라지면(구매 되돌리기 등) 다시 숨김. '상대' 탭을 보는 동안에도 놓치지 않게 questUi가 매번 부름
function questLate(){
 if(questBox.of!==S){questBox={of:S,turn:'',rows:[],lead:null,leadKey:'',open:null,sub:undefined,pins:[],all:false,seen:new Set(),news:new Set(),fresh:new Set(),late:new Set()};for(const k in questFold)if(k.startsWith('foe:'))delete questFold[k]}
 for(const id in QUESTS)if(QUESTS[id].late){if(!S.p[0].quests[id])questBox.late.delete(id);else if(!questBox.late.has(id)&&lateMet(id))questBox.late.add(id)}
}
function questSync(){
 const B=questBox,P=S.p[0],pack=questBundle(),plain=plainQuests().filter(id=>!pack.includes(id)&&(!QUESTS[id].late||B.late.has(id))),live=plain.filter(questLive),turn=[S.round,S.phase,S.turn].join();
 // 새 퀘스트: 도중에 저절로 나타난 것만(늦게 보이는 것은 시작될 때가 아니라 보일 때). 처음부터 있던 것, 맹세, 직접 시작한 것, 이어지는 것(완료 안내에 나옴)은 세지 않음
 const popped=Object.keys(P.quests).filter(id=>QUESTS[id].late?B.late.has(id):popsUp(QUESTS[id]));
 for(const id of popped)if(!B.seen.has(id)){B.seen.add(id);(B.all?B.fresh:B.news).add(id)}
 for(const id of B.seen)if(!popped.includes(id)){B.seen.delete(id);B.news.delete(id);B.fresh.delete(id)}
 for(const id of B.news)if(!questLive(id))B.news.delete(id);
 B.pins=B.pins.filter(id=>live.includes(id));
 // 꼭 보여 줄 것은 도중에도 바로 들어옴: 지금 시작할 수 있는 것과 어기면 실패하는 것, 바하무트를 기다리는 줄, 고정한 것
 const must=[...new Set([...live.filter(id=>canQuest(0,id)||P.quests[id]&&(QUESTS[id].oath||QUESTS[id].pledge)),...(plain.includes('sevenseals')&&!questLive('sevenseals')&&bahamutLeft(0)?['sevenseals']:[]),...B.pins])].slice(0,ROWS_MAX);
 if(turn!==B.turn)B.rows=[];
 const ok=id=>live.includes(id)||must.includes(id),rows=Array.from({length:ROWS_MAX},(_,i)=>ok(B.rows[i])?B.rows[i]:null);
 if(turn!==B.turn)must.forEach((id,i)=>{rows[i]=id});
 else for(const id of must)if(!rows.includes(id)){let i=rows.indexOf(null);if(i<0)i=rows.findLastIndex(r=>!must.includes(r));rows[i]=id}
 if(rows.includes(null)){const rest=byRate(live.filter(id=>!rows.includes(id)));rows.forEach((r,i)=>{if(!r)rows[i]=rest.shift()||null})}
 B.rows=rows.filter(Boolean);
 // 묶음에 보일 것: 진행 중인 것 중 진행률이 가장 높은 것 → 효과 중인 것. 맹세를 완료해 처음부터 다시 셀 때도 다시 고름
 const main=pack.filter(id=>id!='monarch'&&id!='apex'),going=main.filter(id=>P.quests[id]&&questLive(id)),key=turn+'|'+Object.values(P.boons).join();
 if(key!==B.leadKey||!going.includes(B.lead))B.lead=going.length?byRate(going)[0]:P.nation=='kingdom'?P.edict:P.nation=='holy'?main[0]||null:main.every(id=>P.quests[id])?'apex':null;
 B.turn=turn;B.leadKey=key;
 if(B.open&&B.open!='bundle'&&!(B.all?[...plain,...pack]:B.rows).includes(B.open))B.open=null;
 return{pack,plain};
}
// 한 줄: 아이콘, 이름, 수, 진행 막대. attr: 눌렀을 때 펼칠 곳(data-row 또는 data-sub), more: 이름 아래의 작은 글
function questHead(id,attr,open,more='',pin=false){
 const P=S.p[0],q=QUESTS[id],on=P.quests[id],done=on?.done,g=questGoal(id),back=id=='sevenseals'&&done&&bahamutLeft(0);
 const num=back?back+'턴 뒤':P.edict===id&&done?'효과 중':done?'완료':canQuest(0,id)?(q.oath?'서약 가능':'시작 가능'):!on&&q.manual?'대기':goalNum(g);
 return`<button class="qhead" ${attr} aria-expanded="${open}">${icon(ICONS[id]?id:unlocksOf(id)[0])}<span><b>${q.name}</b></span>${questBox.fresh.has(id)?'<i class="qnew">새</i>':''}<em>${pin?'<i class="qpin" title="고정됨"></i>':''}${num}</em>${more}</button><div class="qbar"><i style="width:${Math.round(100*(back?1-back/UNITS.bahamut.back:done?1:g.rate))}%"></i></div>`;
}
const questCls=id=>{const on=S.p[0].quests[id];return'quest qrow'+(on?on.done?' done':' on':'')};
function questMore(id){const t=QUESTS[id].edict?'':questTail(id).replace(/^ · /,'');return(t?`<small class="qtail">${t}</small>`:'')+questInside(id,false)}
function questRow(id,pack){
 const B=questBox,open=B.open===id,pin=B.pins.includes(id),can=!pack.includes(id)&&S.p[0].quests[id]&&questLive(id);
 return`<div data-info="${id}" class="${questCls(id)}${open?' open':''}">${questHead(id,`data-row="${id}"`,open,!open&&id=='blackcat'&&!questLive(id)?`<small>${flockLine()}</small>`:'',pin)}`+(open?questMore(id)+(can?`<button class="qgo alt" data-pin="${id}"${!pin&&B.pins.length>=ROWS_MAX?' disabled':''}>${pin?'고정 풀기':B.pins.length>=ROWS_MAX?`고정은 ${ROWS_MAX}개까지`:'고정'}</button>`:''):'')+'</div>';
}
function bundleRow(pack){
 if(!pack.length)return'';
 const B=questBox,P=S.p[0],open=B.open=='bundle',id=B.lead,holy=P.nation=='holy',sum=holy?null:pack.at(-1),word=P.nation=='kingdom'?'정책':'연구';
 const others=pack.filter(k=>k!==id&&k!==sum),swap=holy&&pack.some(k=>canReroll(0,k));
 const sub=(holy?[swap&&`바꾸기 ${P.reroll}회`,others.length&&`다른 맹세 ${others.length}개`]:[id!==sum&&`${QUESTS[sum].name} ${myGoals(sum)[0].n}/${myGoals(sum)[0].of}`,others.map(k=>QUESTS[k].name.split(' ')[0]+' '+(P.quests[k]?.done?'✓':'○')).join(' ')]).filter(Boolean).join(' · ');
 const more=sub?`<small>${sub}</small>`:'',at=B.sub===undefined?id:B.sub;
 const head=id?questHead(id,'data-row="bundle"',open,more):`<button class="qhead" data-row="bundle" aria-expanded="${open}">${icon(sum)}<span><b>${word} 고르기</b></span>${more}</button>`;
 return`<div${id?` data-info="${id}"`:''} class="${id?questCls(id):'quest qrow'} qpack${open?' open':''}">${head}`+(open?(swap?`<p>준비 시간마다 바꾸기 +1회 (${P.reroll}회 남음)</p>`:'')+pack.map(k=>`<div data-info="${k}" class="${questCls(k)}${at===k?' open':''}">${questHead(k,`data-sub="${k}"`,at===k)}${at===k?questMore(k):questInside(k,true)+(QUESTS[k].vow?rerollBtn(k):'')}</div>`).join(''):'')+'</div>';
}
function myQuests(){
 const{pack,plain}=questSync(),B=questBox,P=S.p[0],all=[...pack,...plain],word=questWord(0);if(!all.length)return'';
 if(B.all){
  const rank=id=>P.quests[id]?P.quests[id].done?2:0:1;
  return[...all].sort((a,b)=>rank(a)-rank(b)).map(id=>questRow(id,pack)).join('')+'<button class="qall" data-all="0">간단히 보기</button>';
 }
 return bundleRow(pack)+B.rows.map(id=>questRow(id,pack)).join('')+`<button class="qall" data-all="1">${word} 모두 보기 · 진행 ${all.filter(id=>P.quests[id]&&questLive(id)).length}${B.news.size?` <i class="qnew">새 ${B.news.size}</i>`:''}</button>`;
}
// 창을 누른 것. 누른 것이 이 화면의 것이면 true
function questClick(d){
 const B=questBox;
 if(d.all){B.all=d.all=='1';B.open=null;B.fresh=new Set(B.all?B.news:[]);if(B.all)B.news.clear();$('#quests').scrollTop=0}
 else if(d.row){B.open=B.open===d.row?null:d.row;B.sub=undefined}
 else if(d.sub)B.sub=(B.sub===undefined?B.lead:B.sub)===d.sub?null:d.sub;
 else if(d.pin){if(B.pins.includes(d.pin))B.pins=B.pins.filter(id=>id!==d.pin);else if(B.pins.length<ROWS_MAX)B.pins.push(d.pin)}
 else return false;
 return true;
}
function questUi(){
 if(S.over||S.waiting)closeCodex();
 if(typeof tutorOff=='function'&&tutorOff('quest')){if(questKey!==''){questKey='';$('#quests').innerHTML=''}return}
 const P=S.p[0],old=typeof learning=='function'&&learning(),ids=P.nation?pickFirst(P,[...plainQuests(),...P.vows]):[]; // old: 튜토리얼은 예전의 창 그대로
 if(!old)questLate();
 const tabs=!P.nation?'':'<div class="qtabs">'+['내 ','상대 '].map((t,i)=>`<button data-side="${i}" class="${i===questSide?'on':''}" aria-pressed="${i===questSide}">${t+questWord(i)}</button>`).join('')+(typeof learning=='function'&&learning()?'':'<button class="cxopen" data-codex="1" title="모든 세력의 퀘스트 보기" aria-label="퀘스트 도감: 모든 세력의 퀘스트 보기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9.500 4.200 6 4 3 4.600v14c3-.6 6.500-.4 9 1.400 2.500-1.800 6-2 9-1.400v-14C18 4 14.500 4.200 12 6zv14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>')+'</div>';
 const html=tabs+(questSide&&P.nation?foeQuests():(canStudy(0)?'<button class="qgo" data-cards="1">연구 고르기</button>':canEdictCard(0)?'<button class="qgo" data-cards="1">칙령 고르기</button>':'')+(!ids.length&&!canPath(0,'balance')?'':(canPath(0,'balance')?'<button class="qgo" data-cards="1">맹세 고르기</button>':pathVows(P).length&&S.phase=='prep'?(old?`<span class="qleft">맹세 바꾸기: 준비 시간마다 +1회 <b>(${P.reroll}회 남음)</b></span>`:'')+`<button class="qgo" data-cards="1">계시 카드 보기</button>`:'')+(!old?myQuests():ids.map(id=>{
  const q=QUESTS[id],on=P.quests[id],fold=folded(id),goals=myGoals(id);
  const state=(on&&on.done?'완료':!fold?'진행 중':goals.map(g=>g.ok?'✓':goalNum(g)).join(q.any?' 또는 ':' · '))+questTail(id);
  return`<div data-info="${id}" class="quest${on?on.done?' done':' on':''}"><button class="qhead" data-fold="${id}" aria-expanded="${!fold}">${icon(ICONS[id]?id:q.unlock)}<span><b>${q.name}</b><small>${state}</small></span></button>`+questInside(id,fold)+'</div>'}).join(''))));
 if(html!==questKey){questKey=html;$('#quests').innerHTML=html}
}
// 세력의 고유 자원: 학회의 마나, 성국의 신앙심(금기된 타락이면 신앙심 대신 죄악). 다른 세력은 비워 두면 줄이 사라짐
// 원소 융합: 직전 속성이 주문에 더하는 효과의 이름
const FUSE_WORD={fire:'화상',ice:'빙결',arcane:'환영'};
// 적을 맞히지 않는 주문(아군 주문, 차원문 등)에는 화상과 빙결이 붙을 곳이 없어 마나 할인만 적음
const fuseText=(k,mix,once)=>{const sp=SPELLS[k],gain=mix=='arcane'||!(sp.ally||sp.own||['portal','decoy','stargaze'].includes(k)),l=[!once&&`마나 -${100*APEX.cut}%`,gain&&FUSE_WORD[mix]+' 추가'].filter(Boolean);return l.length?`원소 융합: ${l.join(', ')}. `:''};
let poolKey=null;
function poolUi(){
 const P=S.p[0],N=P.nation&&NATIONS[P.nation],row=(name,k,n,max,note,cls='')=>`<div class="prow${cls?' '+cls:''}">${icon(k)}<span class="what">${name}</span><span class="amount">${Math.floor(n)}<small>/${max}</small></span><div class="side"><div class="gauge"><i style="width:${Math.min(100,100*n/max)}%"></i></div>${note}</div></div>`;
 const forb=N&&N.miracles&&hasForbidden(0),ready=N&&N.miracles&&!forb&&P.faith>=MIRACLE_COST,crim=Math.floor(P.crimson||0),cready=forb&&crim>=BEAST_COST;
 const html=!N?'':N.mana?row('마나','mana',P.mana,manaMax(P),P.free?`마력 폭주: 주문 ${P.free.n}종 마나 0`:P.fine>0?`위반: 과부하 +${PEACE.fine.heat}단계 ${secsLeft(P.fine)}`:P.prior&&fusionOn(P)?`${ELEMENTS[P.prior].name} 이어 쓰면 +${100*(peaceOn(P)?Math.min(PEACE.ease.max,PEACE.ease.rate*(P.heat+1)):Math.min(OVERLOAD.max,OVERLOAD.base*2**P.heat))}%, 다른 속성 -${100*APEX.cut}%와 ${FUSE_WORD[P.prior]}`:P.last&&peaceOn(P)?`과부하: ${ELEMENTS[P.last].name} 비전투 주문을 이어 쓰면 마나 +${100*Math.min(PEACE.ease.max,PEACE.ease.rate*(P.heat+1))}%`:P.last?`과부하${P.heat?` ${P.heat}회`:''}: ${ELEMENTS[P.last].name} 주문을 이어 쓰면 마나 +${100*Math.min(OVERLOAD.max,OVERLOAD.base*2**P.heat)}%`:'주문을 쓸 때 소모')
  :N.miracles?(forb?row('죄악','crimson',crim,BEAST_COST,cready?`최대! '${MIRACLES.beast.name}' 사용 가능 (본부 -${MIRACLES.beast.toll})`:`${BEAST_COST}이 모이면 '${MIRACLES.beast.name}' 사용 가능`,'sin'+(cready?' ready':'')):row('신앙심','faith',P.faith,MIRACLE_COST,ready?'최대! 기적을 쓸 수 있습니다':`${MIRACLE_COST}이 모이면 기적 사용 가능`)):'';
 if(html===poolKey)return;poolKey=html;const box=$('#pool');box.innerHTML=html;box.className=N&&N.miracles?(forb?'sin'+(cready?' cready':''):'faith'+(ready?' ready':'')):'';
}
// 상대의 주문: '상대 주문' 버튼을 누르면 가진 주문과 이번 라운드에 남은 횟수가 보임. 마나와 재사용 대기, 마력 폭주는 보여 주지 않음(마력 폭주는 건물을 짐작할 수 있으므로)
let bookOpen=false,bookKey=null;
$('#foeBtn').onclick=()=>{bookOpen=!bookOpen};
function bookHtml(P){
 const row=(k,left,once,off)=>`<li data-info="${k}" class="${off||left===0?'none':''}">${icon(k)}<b>${nameOf(k,1)}</b><span>${once?'1회용':off?'종류 제한':left===Infinity?'횟수 제한 없음':left+'/'+spellUses(P,k)+'회 남음'}</span></li>`;
 const own=Object.keys(P.spells).filter(k=>P.spells[k].length);
 return`<p>${NATIONS[P.nation].name} · 가진 주문 ${own.length}개 · 쓴 종류 ${P.tried.length}/${spellMax(P)}</p>`+(own.length||P.loan?'<ul>'+(P.loan?row(P.loan,1,true):'')+own.map(k=>row(k,spellLeft(P,k),false,!canTry(P,k))).join('')+'</ul>':'<p>아직 가진 주문이 없습니다.</p>');
}
// 상대가 주문을 쓰면 안개와 관계없이 알림. 같은 주문을 이어 쓰면 한 알림에 횟수로 묶음. S.castSeen: 마지막으로 알린 주문의 번호
const CAST_SHOW=5000;
function castUi(){
 const P=S.p[1],btn=$('#foeBtn'),box=$('#foeBook'),list=$('#casts');btn.hidden=!P.nation;if(!P.nation){bookOpen=false;list.textContent=''}
 const html=bookOpen?bookHtml(P):'';if(html!==bookKey){bookKey=html;box.innerHTML=html;box.hidden=!html;btn.setAttribute('aria-expanded',bookOpen);btn.classList.toggle('on',bookOpen)}
 for(const c of P.log){if(c.id<=(S.castSeen||0))continue;S.castSeen=c.id;
  let d=list.lastElementChild;const n=d&&d.dataset.k==c.k?+d.dataset.n+1:1;if(n<2){d=document.createElement('div');d.dataset.k=c.k;list.append(d);if(list.children.length>4)list.firstElementChild.remove()}
  d.dataset.n=n;d.innerHTML=`${icon(c.k)}<span>적이 주문 사용<b>${nameOf(c.k,1)}${n>1?' ×'+n:''}</b>${c.left===null?'':`<small>${c.left?c.left+'회 남음':SPELLS[c.k].recharge?'재충전 필요':'이번 라운드에 모두 씀'}</small>`}</span>`;
  clearTimeout(d.timer);d.timer=setTimeout(()=>d.remove(),CAST_SHOW);playWide('cast')}
}
// 전설 유닛이 처음 전장에 나오면 안개와 관계없이 이름을 알리고, 상대의 것이 배치에서 빠지면 다시 알림 (어디에 있는지는 알리지 않음). S.cameSeen: 진영마다 마지막으로 알린 번호
const LEGEND_SHOW=4500;
function legendUi(){
 const box=$('#legends');if(!box)return;if(S.waiting){box.textContent='';return}
 const seen=S.cameSeen||(S.cameSeen=[0,0]);
 S.p.forEach((P,i)=>{for(const c of P.came){if(c.id<=seen[i])continue;seen[i]=c.id;if(S.learn||c.out&&!i)continue; // 내가 뺀 것은 알리지 않음
  const d=document.createElement('div');d.className=c.out?'out':i?'foe':'mine';d.innerHTML=`${icon(c.k)}<span>${c.out?'적이 전설 유닛을 배치에서 제외':i?'적의 전설 유닛 등장':'우리 전설 유닛 등장'}<b>${nameOf(c.k,i)}</b></span>`;
  box.append(d);if(box.children.length>4)box.firstElementChild.remove();setTimeout(()=>d.remove(),LEGEND_SHOW);playWide(c.out?'cast':i?'legendFoe':'legend')}});
}
// 큰 판매 칸: 팔 수 있는 것을 끄는 동안 조작 창 전체(휴대폰은 화면 맨 아래)를 덮음. 팔 수 없으면 붉은색으로 까닭을 보여 줌
const undoNext=()=>isGuest()?S.p[0].undoSeen||null:undoView(0);
let sellKey='';
function sellUi(on){
 const d=$('#sellBig');if(d.hidden===on)d.hidden=!on;if(!on)return;
 const list=drag.team?picks():[drag.item],levy=list.some(o=>UNITS[o.kind]?.levy),no=drag.team?'':noSell(0,drag.item)||(levy?'총동원령을 해제하면 돌아갑니다.':''),n=list.reduce((n,o)=>n+(sellPrice(o)||0),0);
 const name=drag.team?list.length+'기':nameOf(drag.type),t=no?`<b>${name} 판매 불가</b><small>${no}</small>`:`<b>${name} 판매 <i>+${n}G</i></b><small>${drag.sell?'손을 떼면 팔립니다':'여기에 놓으면 팔립니다'}</small>`;
 if(sellKey!==t){sellKey=t;d.innerHTML=t}d.classList.toggle('no',!!no);d.classList.toggle('over',!!drag.sell);
}
function ui(){
 questUi();vowUi();omenUi();castUi();legendUi();troveUi();gearUi();infoUi();
 try{viewUi()}catch(e){console.error(e);viewUnit(null);say('정보 창 오류: '+(e?.message||e))} // 정보 창에서 오류가 나면 창만 닫음. 그대로 두면 매 프레임 되풀이되어 화면이 멈춤
 if(aim&&(aim.i===LOAN&&(aim.k=='modgate'?!S.p[0].modgate:S.p[0].loan!==aim.k)||aim.i>=BAG&&S.p[0].bag[aim.i-BAG]?.k!==aim.k))aim=false; // 겨누던 1회용 주문이 사라짐
 const P=S.p[0],prep=S.phase=='prep';
 if(P.nation&&(shopIced!==iced(0)||shopWide!==WIDE)){const t=shopTab;buildShop();shopTab=t} // 냉기 주문의 이름, 티어, 설명이 바뀌거나, 화면의 넓이가 바뀜
 if(prep!=shopPrep){shopPrep=prep;if(!WIDE)shopTab=null} // 휴대폰: 라운드가 시작되거나 끝나면 목록을 닫음
 // 유닛은 마지막 턴부터 살 수 없음
 const sells=c=>(!P.nation||NATIONS[P.nation].tiers.flat().some(k=>SHOP[c][1][k]))&&(prep||SHOP[c][1]!==GOODS||!locked());if(shopTab!==null&&!sells(shopTab))shopTab=null;
 if(WIDE&&P.nation&&shopTab===null)shopTab=[0,1,2].find(sells)??null; // 넓은 화면은 늘 열어 둠
 document.querySelectorAll('[data-cat]').forEach(b=>{const c=+b.dataset.cat;b.classList.toggle('on',c===shopTab);b.style.display=sells(c)?'':'none';
  const spell=SHOP[c][1]===SPELLS,t=`<kbd>${c+1}</kbd><b>${SHOP[c][0]}</b>`+(spell?`<small title="쓴 주문의 종류">${P.tried.length}/${spellMax(P)}종</small>`:'')+(prep?'':`<small class="rush">+${RUSH_PRICE-100}%</small>`);if(b.html!==t){b.html=t;b.innerHTML=t;b.setAttribute('aria-expanded',false)}if(b.getAttribute('aria-expanded')!=String(c===shopTab))b.setAttribute('aria-expanded',c===shopTab)});
 const purse=$('#purse');if(purse&&purse.textContent!=P.gold+'G')purse.textContent=P.gold+'G';
 document.querySelectorAll('[data-tactic]').forEach(b=>{const k=b.dataset.tactic;
  if(TACTICS[k].toggle){const on=P.muster,t=on?'해제':TACTICS[k].short,c=b.querySelector('.cost'),tip=b.querySelector('.tip'),lv=monarchStep(0),cnt=musterCount(0);setOff(b,!canMuster(0));b.classList.toggle('on',on);if(tip){const nt=`<b>${TACTICS[k].name}</b>왕실 보병 ${cnt}기${lv?` (공·체 +${Math.round(MONARCH.buff*lv*100)}%)`:''}${HINT}`;if(tip.innerHTML!==nt)tip.innerHTML=nt}if(c.textContent!=t){c.textContent=t;b.setAttribute('aria-label','전술: '+TACTICS[k].name+(on?' 해제':''))}return} // 총동원령
  setOff(b,S.over||S.waiting||(k=='retreat'?!canRetreat(0):k=='stand'?standOver():prep&&!S.orders.some(o=>!o.side)));b.classList.toggle('on',!!aim&&aim.k==k)});
 {const forb=hasForbidden(0),ml=$('#miracles .label');if(ml){const t=forb?'금기':'기적';if(ml.textContent!=t)ml.textContent=t}
  if(aim&&MIRACLES[aim.k]&&(MIRACLES[aim.k].forbidden?!forb:forb))aim=false;
  document.querySelectorAll('[data-miracle]').forEach(b=>{const k=b.dataset.miracle;b.hidden=MIRACLES[k].forbidden?!forb:forb;setOff(b,!canMiracle(0,k));b.classList.toggle('on',!!aim&&aim.k==k)})}
 {const e=undoNext(),t=e?nameOf(e.kind)+(e.buy?' 구매 취소 +':' 판매 취소 -')+e.gold+'G':'되돌릴 것 없음',b=$('#undo'),s=b.lastElementChild;setOff(b,!e||!!e.no);if(s.textContent!=t){s.textContent=t;b.title=t+' (Ctrl+Z)'}}
 // 판매 칸: 끌고 있는 것의 판매 가격을 보여 줌
 const sold=drag&&(!drag.spell||drag.item)&&drag.moved?!drag.team&&noSell(0,drag.item)?'판매\n불가':'판매\n+'+(drag.team?picks():[drag.item]).reduce((n,o)=>n+sellPrice(o),0)+'G':'판매',box=$('#sell');
 if(box.textContent!=sold)box.textContent=sold;box.classList.toggle('ready',sold!='판매');box.classList.toggle('over',sold!='판매'&&!!drag.sell);sellUi(sold!='판매'&&!!drag.out);
 document.querySelectorAll('[data-panel]').forEach(d=>d.style.display=+d.dataset.panel===shopTab?'':'none');padUi();
 // 오른쪽에 있는 버튼은 설명을 왼쪽으로 펼침. 넓은 화면은 창이 옮겨질 수 있어 panel.js가 정함 (버튼이 많으면 여러 줄이 되므로 위치로 정함)
 if(!WIDE&&shopTab!==tipTab){tipTab=shopTab;const d=shopTab===null?null:$(`[data-panel="${shopTab}"]`);if(d)d.querySelectorAll('button').forEach(b=>b.classList.toggle('right',b.offsetLeft-d.offsetLeft>d.clientWidth/2-30))}
 $('#phase').textContent=S.round+'라운드 · '+(prep?'준비':S.turn+(S.round<3?'/10턴':'턴')+(power()>1?' (공격력 +'+Math.round((power()-1)*100)+'%)':''));
 const last=!prep&&S.round<3&&S.turn>=10;
 $('#time').textContent=last?'전멸 시 종료'+(S.fast?' · '+MARCH_SPEED+'배속':''):S.phase=='round'?secsLeft(Math.max(0,S.t)):Math.ceil(Math.max(0,S.t))+'초';
 $('#gold').textContent=P.gold+'G';
 poolUi();
 $('#fill').style.width=(last?0:100*S.t/(prep?PREP:TURN))+'%';
 // 가격은 라운드 중에, 시골 용사의 이름은 진화하면 바뀜
 if(P.nation) document.querySelectorAll('[data-buy]').forEach(b=>{const k=b.dataset.buy,name=nameOf(k),n=priceOf(0,k),cost=b.querySelector('.cost');if(SPELLS[k]?.uses||SPELLS[k]?.mana||BUILDINGS[k]){const t=b.querySelector('.tip small'),s=tagsOf(k);if(t.textContent!==s)t.textContent=s}setOff(b,!canBuy(0,k));b.classList.toggle('taboo',taboo(0,k));const need=needOf(k),seal=b.querySelector('.need'),hv=haveOf(P,k),have=b.querySelector('.have');b.classList.toggle('sealed',!!need);b.classList.toggle('poor',!need&&S.round>=tierOf(k,0)&&P.gold<n);
  if(seal.textContent!=need)seal.textContent=need;const ht=hv?SPELLS[k]?'✓':'×'+hv:'';if(have.textContent!=ht)have.textContent=ht;
  if(b.dataset.name!=name||cost.textContent!=n+'G'){b.dataset.name=name;cost.textContent=n+'G';b.setAttribute('aria-label',name+' '+n+'골드');b.querySelector('.tip b').textContent=name}});
 document.querySelectorAll('[data-tier]').forEach(d=>{const n=+d.dataset.tier,t=S.round<n?'🔒 '+(n-1)+'라운드 뒤':'',s=d.querySelector('.label small');if(s.textContent!=t)s.textContent=t;d.classList.toggle('shut',!!t)});
 $('#ready').disabled=!prep||S.waiting;
 $('#ready').textContent=(S.pvp&&prep&&S.ready[0]?'준비 취소':'준비 완료')+(S.pvp&&prep&&S.ready[1]?' (상대 준비됨)':'');
 // 대기 칸: 산 것마다 버튼을 하나씩 만듦. data-i는 그 종류의 목록(roster, towers, spells[k])에서의 순서
 const chips=[];
 for(const list of[P.roster,P.towers])list.forEach((o,i)=>{if(o.lane===null)chips.push([o.kind,i,nameOf(o.kind),0,!!sel&&sel.item===o,soleOut(0,o.kind)])});
 P.items.forEach((o,i)=>chips.push([o.kind,i,nameOf(o.kind),0,!!sel&&sel.item===o||!!drag?.gear&&drag.moved&&canMerge(0,drag.item,o),false,0,false,0,0,null,null,0,undefined,undefined,o.free?1:0])); // 장인 아이템과 빗자루. 마지막 턴에는 줄 수 없지만 합치거나 팔 수 있음. 아이템을 끄는 동안에는 겹쳐 합칠 수 있는 것이 밝아짐
 for(const k in P.spells)P.spells[k].forEach((c,i)=>chips.push([k,i,nameOf(k),leftTime(c),!!aim&&aim.k==k&&aim.i==i,!canTry(P,k)||!prep&&(c>0||!(spellLeft(P,k)||inkFree(P,k))||!hasMana(P,k)||spellShut(0,k)||k=='portal'&&locked()), // 쓸 수 없는 주문도 팔 수 있게 흐리게만 보이고 끌 수 있음
isFree(P,k)?'0':manaCost(P,k),!!SPELLS[k].mana&&overRate(P,k)>0&&!isFree(P,k),k=='bolt'&&heatOf(P,k)?boltDmg(P):0,P.tried.includes(k)?0:canTry(P,k)?1:2,SPELLS[k].uses?spellLeft(P,k):null,SPELLS[k].recharge&&!spellLeft(P,k)?P.verdict:null,inkFree(P,k)?1:0])); // 맨 끝: 비술 잉크 적용 여부
 if(P.loan)chips.unshift([P.loan,LOAN,nameOf(P.loan),0,!!aim&&aim.i===LOAN,prep||spellShut(0,P.loan)||P.loan=='portal'&&locked(),0,false,P.loan=='bolt'&&heatOf(P,'bolt')?boltDmg(P):0]); // 이단심문관이 훔친 1회용 주문
 if(P.surge)chips.unshift(['surge',LOAN,nameOf('surge'),0,false,prep,0,false,0]); // 초월의 해왕성이 만든 마력 폭주
 if(P.modgate)chips.unshift(['modgate',LOAN,nameOf('modgate'),0,!!aim&&aim.k=='modgate',prep||locked(),0,false,0]); // '비살상 협약'이 준 마개조된 차원문
 P.bag.forEach((o,bi)=>chips.unshift([o.k,BAG+bi,nameOf(o.k),0,!!aim&&aim.i===BAG+bi,prep,0,false,0])); // 숲속 교역소 1회용 주문
 P.rewards.forEach(o=>{const tw=o.k!='gnawer'&&P.troveWait>0?P.troveWait:0;chips.unshift([o.k,o.id,nameOf(o.k),0,false,prep||tw>0,0,false,0,0,null,null,0,o.id,tw])}); // 드래곤·비늘갉이 보상 (쓸 때까지 남음)
 const tools=gearTools(),key=chips.join()+tools+(chips.some(c=>azureNow(P,c[0]))?'b':'')+(peaceOn(P)?'!':'')+(P.modgate?'?':'')+(fusionOn(P)?'f'+P.prior:'')+(dreamOwn(0)?'d'+P.spent+P.dreamt:'');
 if(key==trayKey)return;trayKey=key;
 $('#tray').innerHTML='<span>대기 칸</span>'+chips.map(([k,i,name,wait,on,off,cost,over,dmg,fresh,left,holy,ink,rid,tw,free])=>{const once=i===LOAN||i>=BAG||!!rid,mix=SPELLS[k]&&i<BAG?fuseOf(P,k,i===LOAN):null,prev=rid?(k=='gnawer'?'가장 밀리는 길에 1회 출격. ':troveNow(k)?troveNow(k)+'. ':''):'';const wk=UNITS[k]?.wake;return`<button data-item="${k}" data-i="${i}"${rid?` data-reward="${rid}"`:''} aria-label="${name}${wait?' '+wait+'초 뒤':''}${tw?' '+tw+'턴 뒤':''}${left!=null?' '+left+'회 남음':''}${cost?' 마나 '+cost+(over?' 과부하':''):''}${fresh?' 아직 쓰지 않음':''}" class="${on?'on':''}${wk?' dreamer':''}${once?' loan':''}${ITEMS[k]?' gear':''}${fresh?' untried':''}${taboo(0,k)?' taboo':''}${off&&(SPELLS[k]&&!once||rid)?' dim':''}" aria-disabled="${!!off&&!(SPELLS[k]&&!once)&&!rid}">${icon(k)}${ITEMS[k]?.lv>1?`<span class="lv">${ITEMS[k].lv}</span>`:''}${wk?`<span class="dream${P.spent>=wk.mana?' full':''}"><small>${P.dreamt?'이번 턴 완료':'이번 턴 마나'}</small>${P.spent}/${wk.mana}<i><b style="width:${Math.min(100,100*P.spent/wk.mana)}%"></b></i></span>`:''}${wait?`<span class="wait">${wait}초</span>`:tw?`<span class="wait">${tw}턴</span>`:''}${cost?`<span class="mp${over?' over':mix?' fuse':''}">${cost}</span>`:''}${left!=null?`<span class="left${left||ink?'':' none'}">${left}</span>`:''}${once?`<span class="once">${rid?'보상':'1회'}</span>`:free?'<span class="once">무료</span>':''}${azureNow(P,k)?AZURE_MARK:''}<span class="tip"><b>${name}</b>${tipOf(k,once)}<span class="now">${free?'무료로 받음. 팔면 0골드. ':''}${tabooText(k)}${prev}${azureNow(P,k)?'지금 쓰면 푸른 불꽃. ':''}${ink?'<span class="new">비술 잉크: 이번 1회 무료!</span> ':''}${fresh?`<span class="new">${fresh>1?`주문 ${spellMax(P)}종류를 모두 써서 쓸 수 없음`:'한 번도 쓰지 않음'}</span>`:''}${left!=null?(left?`${left}번 남음. `:holy!=null?'기적을 쓰면 재충전. ':'이번 라운드에 모두 씀. '):''}${wait&&left!==0?wait+'초 뒤 사용 가능. ':''}${tw?`용의 보물은 다음 턴까지 사용 불가 (${tw}턴 뒤). `:''}${over?'과부하: 마나 '+cost+'. ':''}${mix?fuseText(k,mix,once):''}${dmg?'지금 피해 '+dmg+'. ':''}${rid&&prep?'라운드 중에 사용할 수 있습니다. ':''}</span>${HINT}</span></button>`}).join('')+tools;
 // 오른쪽 절반에 있는 버튼은 설명을 왼쪽으로 펼침
 const tray=$('#tray');if(!WIDE)tray.querySelectorAll('button').forEach(b=>b.classList.toggle('right',b.offsetLeft-tray.offsetLeft>tray.clientWidth/2));
}
