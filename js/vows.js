if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 계시 화면. 첫 준비 시간에는 세 가지 길(PATHS: 절대선, 균형, 금기) 중 하나를 고름
// 절대선이나 균형을 고르면 이어서, 그리고 준비 시간이 시작될 때마다 무작위로 나타난 맹세 3개를 보여 줌(저절로 진행되고, 카드 아래의 새로고침으로 바꿈). 금기를 고르면 바로 준비 화면으로 돌아감
// 학회도 같은 화면에서 첫 준비 시간에 연구(STUDIES) 하나를 고름
// 닫아도 왼쪽 창에서 다시 열 수 있고, 시간은 계속 흐름
let vowOpen=false; // S.vowShown: 이 화면을 마지막으로 저절로 연 라운드
const pathVows=P=>P.vows.filter(id=>!PATHS.includes(id)); // 두 번째 화면에 보일 맹세
const goalsHtml=(id,first)=>{const q=QUESTS[id];return goalList(first?q.goals.map(g=>({text:g.text,n:0,of:g.n})):myGoals(id),q.any)+`<span class="prize">🎁 ${q.reward}</span>${first&&q.spell&&!S.p[0].studied?`<span class="prize">🎁 '${nameOf(q.spell)}' 주문 무료</span>`:''}${q.note?`<span class="note">${q.note}</span>`:''}`};
const moreBtn=id=>`<button class="more" data-more="1" data-info="${id}">자세히</button>`;
function pathCard(id){
 const q=QUESTS[id];
 return`<button class="vow" ${STUDIES.includes(id)?'data-study':'data-path'}="${id}">${icon(id)}<b>${(q||BALANCE).name}</b>${q?goalsHtml(id,true):`<span class="goal">${BALANCE.desc}</span><span class="prize">${BALANCE.perk}</span>`}<span class="state">눌러서 선택</span></button>`+(q?moreBtn(id):'<span class="more"></span>');
}
function vowCard(id){
 const q=QUESTS[id],on=S.p[0].quests[id],times=boon(0,id);
 return`<button class="vow${on?' on':''}" disabled>${icon(id)}<b>${q.name}</b>${goalsHtml(id)}${times?`<span class="note">${times}회 완료</span>`:''}<span class="state">${on?'진행 중':'곧 시작'}</span></button>`+
  `<button class="again" data-again="${id}" ${canReroll(0,id)?'':'disabled'} aria-label="${q.name} 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>새로고침</button>`+moreBtn(id);
}
function vowUi(){
 const P=S.p[0],study=canStudy(0),first=study||canPath(0,'balance'),ids=study?STUDIES:first?PATHS:pathVows(P),can=S.phase=='prep'&&!S.over&&!S.waiting&&ids.length>0,box=$('#vows'),list=$('#vowCards');
 if(!can){vowOpen=false;if(P.path=='forbidden')S.vowShown=null} // 금기가 실패하거나 그만두어 맹세가 나타나면 바로 다시 열리게
 else if(S.vowShown!==S.round){S.vowShown=S.round;vowOpen=true}
 const show=vowOpen?'grid':'none';
 if(box.style.display!=show||list.first!==first){box.style.display=show;list.first=first;if(vowOpen){list.innerHTML='';box.scrollTop=0}} // 열거나 다음 화면으로 넘어갈 때마다 카드가 다시 나타나게 비움
 if(!vowOpen)return;
 box.classList.toggle('study',study);
 const set=(q,t)=>{const o=$(q);if(o.textContent!=t)o.textContent=t},left=`준비 시간 ${Math.ceil(Math.max(0,S.t))}초`;
 set('#vowTitle',study?'진행할 연구를 고르세요.':josa(NATIONS[S.p[1].nation].name,'과','와')+'의 성전에서 계시가 내려왔습니다.');
 set('#vowInfo',study?`한 번에 하나만 진행할 수 있습니다 · ${left}`:first?`한 번 고르면 바꿀 수 없고, 고르지 않으면 '균형'이 됩니다 · ${left}`:`자동으로 진행됩니다 · 새로고침 ${P.reroll}회 남음 · ${left}`);
 set('#vowClose',first?'나중에 고르기':'닫고 배치하기');
 while(list.children.length<ids.length)list.append(document.createElement('div'));
 ids.forEach((id,i)=>{
  const d=list.children[i],html=first?pathCard(id):vowCard(id);if(d.html===html)return;
  if(d.vow!==id){d.vow=id;d.className='';void d.offsetWidth;d.className='deal';d.style.setProperty('--i',d.html?0:i)} // 새로 나타난 카드만 뒤집히며 등장
  d.html=html;d.innerHTML=html;
 });
}
$('#vowCards').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.study)act.quest(b.dataset.study);else if(b.dataset.path)act.path(b.dataset.path);else if(b.dataset.again)act.reroll(b.dataset.again);
});
$('#vowClose').onclick=()=>vowOpen=false;
addEventListener('keydown',e=>{if(e.key=='Escape')vowOpen=false});
