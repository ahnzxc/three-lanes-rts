if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 계시 화면: 준비 시간이 시작될 때마다 나타난 맹세 3개를 카드로 보여 줌. 고르면 맹세를 시작하고, 카드 아래의 새로고침으로 다른 맹세로 바꿈
// 규칙은 왼쪽 퀘스트 창과 같음(시작에 QUEST_COST 골드, 새로고침은 준비 시간마다 1회). 닫아도 왼쪽 창에서 다시 열 수 있고, 시간은 계속 흐름
let vowOpen=false; // S.vowShown: 이 화면을 마지막으로 저절로 연 라운드
function vowUi(){
 const P=S.p[0],can=S.phase=='prep'&&!S.over&&!S.waiting&&P.vows.length>0,box=$('#vows');
 if(!can)vowOpen=false;else if(S.vowShown!==S.round){S.vowShown=S.round;vowOpen=true}
 const show=vowOpen?'grid':'none';
 if(box.style.display!=show){box.style.display=show;if(vowOpen){$('#vowCards').innerHTML='';box.scrollTop=0}} // 열 때마다 카드가 다시 나타나게 비움
 if(!vowOpen)return;
 const set=(q,t)=>{const o=$(q);if(o.textContent!=t)o.textContent=t};
 set('#vowTitle',josa(NATIONS[S.p[1].nation].name,'과','와')+'의 성전에서, 계시가 내려왔습니다.');
 set('#vowInfo',`보유 골드 ${P.gold}G · 새로고침 ${P.reroll}회 남음 · 준비 시간 ${Math.ceil(Math.max(0,S.t))}초`);
 const list=$('#vowCards');while(list.children.length<P.vows.length)list.append(document.createElement('div'));
 P.vows.forEach((id,i)=>{
  const q=QUESTS[id],on=P.quests[id],halt=questHalted(0,id),times=boon(0,id),d=list.children[i],go=canQuest(0,id);
  const state=halt?'금지된 맹세를 진행하는 동안 중단됨':on?'진행 중':go?`선택 (${QUEST_COST}G)`:'골드가 부족합니다';
  const html=`<button class="vow${on&&!halt?' on':''}" data-vow="${id}" ${go?'':'disabled'}>${icon(id)}<b>${q.name}</b>`+
   `<span class="goal">${q.goals.map((g,n)=>`${n?'또는 ':''}${g.text} <em>${Math.floor(on?on.got[n]:0)}/${g.n}</em>`).join('<br>')}</span>`+
   `<span class="prize"><small>보상</small>${q.reward}</span>${q.note?`<span class="note">${q.note}</span>`:''}${times?`<span class="note">${times}회 완료</span>`:''}<span class="state">${state}</span></button>`+
   `<button class="again" data-again="${id}" ${canReroll(0,id)?'':'disabled'} aria-label="${q.name} 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>새로고침</button>`;
  if(d.html===html)return;
  if(d.vow!==id){d.vow=id;d.className='';void d.offsetWidth;d.className='deal';d.style.setProperty('--i',d.html?0:i)} // 새로 나타난 카드만 뒤집히며 등장
  d.html=html;d.innerHTML=html;
 });
}
$('#vowCards').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.vow)act.quest(b.dataset.vow);else act.reroll(b.dataset.again);
});
$('#vowClose').onclick=()=>vowOpen=false;
addEventListener('keydown',e=>{if(e.key=='Escape')vowOpen=false});
