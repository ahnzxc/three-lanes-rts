if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 계시 화면. 첫 준비 시간에는 세 가지 길(PATHS: 절대선, 균형, 금기) 중 하나를 고름
// 절대선이나 균형을 고르면 이어서, 그리고 준비 시간이 시작될 때마다 무작위로 나타난 맹세 3개를 보여 줌(저절로 진행되고, 카드 아래의 새로고침으로 바꿈). 금기를 고르면 바로 준비 화면으로 돌아감
// 닫아도 왼쪽 창에서 다시 열 수 있고, 시간은 계속 흐름
let vowOpen=false; // S.vowShown: 이 화면을 마지막으로 저절로 연 라운드
const pathVows=P=>P.vows.filter(id=>!PATHS.includes(id)); // 두 번째 화면에 보일 맹세
const goalsHtml=(q,on)=>`<span class="goal">${q.goals.map((g,n)=>`${n?'또는 ':''}${g.text} <em>${Math.floor(on?on.got[n]:0)}/${g.n}</em>`).join('<br>')}</span><span class="prize"><small>보상</small>${q.reward}</span>${q.note?`<span class="note">${q.note}</span>`:''}`;
function pathCard(id){
 const q=QUESTS[id];
 return`<button class="vow" data-path="${id}">${icon(id)}<b>${(q||BALANCE).name}</b>${q?goalsHtml(q):`<span class="goal">${BALANCE.desc}</span><span class="prize">${BALANCE.perk}</span>`}<span class="state">눌러서 선택</span></button>`;
}
function vowCard(id){
 const q=QUESTS[id],on=S.p[0].quests[id],times=boon(0,id);
 return`<button class="vow${on?' on':''}" disabled>${icon(id)}<b>${q.name}</b>${goalsHtml(q,on)}${times?`<span class="note">${times}회 완료</span>`:''}<span class="state">${on?'진행 중':'곧 시작'}</span></button>`+
  `<button class="again" data-again="${id}" ${canReroll(0,id)?'':'disabled'} aria-label="${q.name} 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>새로고침</button>`;
}
function vowUi(){
 const P=S.p[0],first=canPath(0,'balance'),ids=first?PATHS:pathVows(P),can=S.phase=='prep'&&!S.over&&!S.waiting&&ids.length>0,box=$('#vows'),list=$('#vowCards');
 if(!can){vowOpen=false;if(P.path=='forbidden')S.vowShown=null} // 금기가 실패하거나 그만두어 맹세가 나타나면 바로 다시 열리게
 else if(S.vowShown!==S.round){S.vowShown=S.round;vowOpen=true}
 const show=vowOpen?'grid':'none';
 if(box.style.display!=show||list.first!==first){box.style.display=show;list.first=first;if(vowOpen){list.innerHTML='';box.scrollTop=0}} // 열거나 다음 화면으로 넘어갈 때마다 카드가 다시 나타나게 비움
 if(!vowOpen)return;
 const set=(q,t)=>{const o=$(q);if(o.textContent!=t)o.textContent=t},left=`준비 시간 ${Math.ceil(Math.max(0,S.t))}초`;
 set('#vowTitle',josa(NATIONS[S.p[1].nation].name,'과','와')+'의 성전에서 계시가 내려왔습니다.');
 set('#vowInfo',first?`하나를 고르세요. 한 번 고르면 바꿀 수 없고, 고르지 않으면 '균형'이 됩니다 · ${left}`:`맹세는 자동으로 진행됩니다 · 새로고침 ${P.reroll}회 남음 · ${left}`);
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
 if(b.dataset.path)act.path(b.dataset.path);else if(b.dataset.again)act.reroll(b.dataset.again);
});
$('#vowClose').onclick=()=>vowOpen=false;
addEventListener('keydown',e=>{if(e.key=='Escape')vowOpen=false});
