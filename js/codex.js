if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 퀘스트 도감(#codex): 왼쪽 퀘스트 창 위의 작은 책 버튼을 누르면 뜨는, 모든 세력의 퀘스트 목록. 시작 조건, 목표, 보상을 보여 줌
// 글은 config.js의 QUESTS와 guide.js의 QUEST_GUIDE에서 읽으므로 새 퀘스트는 저절로 나타남. 시작하는 방식이 새로우면 startOf에, 목표의 type이 새로우면 UNIT_OF에 추가할 것
const UNIT_OF={near:'기',posts:'턴',spy:'채',airKill:'기',lone:'번',monster:'번',chest:'개',keep:'턴',craft:'개',fort:'기',alms:'번',passion:'기',bastion:'번',rapture:'턴',offer:'기',seal:'개',worthier:'번',fall:'기',calm:'회',planets:'턴',wstock:'중첩',wgold:'G',cast:'번',chill:'초',wild:'번',edictHold:'기',edictThrive:'번',slay:'기',daze:'기',save:'G',hold:'번',miracle:'번',grave:'개',raze:'채'};
const SAID=['own','monarch','studies']; // 목표 글에 이미 수가 들어 있는 것
let codexNation=null; // 보고 있는 세력. 닫혀 있으면 null
const questsOf=n=>Object.keys(QUESTS).filter(id=>QUESTS[id].nation===n);
// 고르는 것, 저절로 진행되는 것, 조건이 있는 것(숨은 채로 세다가 늦게 보이는 late 포함), 무작위 맹세. 연계 퀘스트는 앞의 퀘스트에 붙으므로 여기에 들지 않음
const codexGroup=id=>{const q=QUESTS[id];return q.edict||STUDIES.includes(id)||PATHS.includes(id)?0:q.vow?3:q.needs||q.needsSpell||q.gear||q.sawAir||q.spellTrig||q.oath||q.round||q.late?2:1};
const CODEX_GROUPS=['시작할 때 고르는 것','처음부터 저절로 진행','조건을 채우면 나타나는 것','무작위로 나타나는 맹세'];
function startOf(id){
 const q=QUESTS[id],names=l=>l.map(k=>(UNITS[k]||BUILDINGS[k]||SPELLS[k]).name).join(', '); // 진화한 용사처럼 바뀐 이름이 아니라 처음 이름
 if(q.pledge)return`'${SPELLS.modgate.name}' 사용`;
 if(q.after)return`'${QUESTS[q.after].name}' 완료`;
 if(q.edict)return'첫 준비 시간이나 그 뒤에 선포. 한 번에 하나만 진행하고, 완료하면 다음 준비 시간부터 다른 것을 선포';
 if(STUDIES.includes(id))return'첫 준비 시간이나 그 뒤에 시작. 한 번에 하나만 진행';
 if(PATHS.includes(id))return'첫 준비 시간에 선택. 한 번 고르면 바꿀 수 없음';
 if(q.vow)return`'유일한 절대선'이나 '${BALANCE.name}'을 고르면 ${VOW_SHOW}개가 무작위로 나타남`;
 if(q.oath)return`1라운드에 성국 건물 ${PASSION.need}채를 놓고 준비 시간에 서약`;
 if(q.gear)return`배치한 유닛에게 '${ITEMS[q.gear].name}'를 처음 줌`;
 if(q.sawAir)return'적 공중 유닛 발견';
 if(q.spellTrig)return'적의 주문이나 스킬로 아군이 방해 효과나 화상에 걸림';
 if(q.round)return q.round+'라운드 준비 시간에 저절로 시작';
 if(q.late)return q.late.text.replace('{n}',q.late.n.toLocaleString())+'. 나타나기 전에 한 것도 셈';
 const need=[q.needs&&(q.needs.length>8?'건물이나 설치물':names(q.needs)+(q.needs.length>1?' 중 하나':''))+' 배치',q.needsSpell&&`'${names(q.needsSpell)}' 구매`].filter(Boolean);
 return need.join(' 또는 ')||'게임을 시작하면 저절로 진행';
}
const codexGoals=q=>`<ul class="goals">${q.goals.map((g,i)=>{const n=chillGoal(g,{n:0,of:g.n}).of;return`<li><span>${q.any&&i?'또는 ':''}${g.text.replace('(초)','')}</span>${SAID.includes(g.type)?'':`<b>${n.toLocaleString()}${UNIT_OF[g.type]||g.unit||''}</b>`}</li>`}).join('')}</ul>`;
function codexCard(id){
 const q=QUESTS[id],more=QUEST_GUIDE[id]||[];
 return`<article class="cq${q.after?' chain':''}"><div class="cqh">${icon(ICONS[id]?id:unlocksOf(id)[0])}<b>${q.name}</b>${q.after?'<small>연계</small>':q.vow&&!q.once?'<small>되풀이</small>':''}</div>`+
  `<dl><dt>조건</dt><dd>${startOf(id)}</dd><dt>목표</dt><dd>${codexGoals(q)}</dd><dt>보상</dt><dd class="prize">${prizeOf(0,id)}${q.spell?`, 처음 고른 연구이면 '${SPELLS[q.spell].name}' 주문 무료`:''}</dd>${q.note?`<dt>주의</dt><dd class="need">${q.note}</dd>`:''}</dl>`+
  (more.length?`<details><summary>자세히</summary>${moreList(more)}</details>`:'')+'</article>';
}
// 퀘스트와, 그것을 완료하면 이어지는 연계 퀘스트를 한 묶음으로
const codexLine=(id,all)=>{const line=[];for(let k=id;k;k=all.find(o=>QUESTS[o].after===k))line.push(k);return`<div class="cline">${line.map(codexCard).join('')}</div>`};
function codexHtml(n){
 const all=questsOf(n),roots=all.filter(id=>!QUESTS[id].after);
 return`<div class="cxbox" role="dialog" aria-modal="true" aria-label="퀘스트 도감"><div class="cxtop"><b>퀘스트 도감</b><div class="cxtabs">${PLAYABLE.map(k=>`<button data-codex="${k}" class="${k===n?'on':''}" aria-pressed="${k===n}">${NATIONS[k].name} ${NATIONS[k].quest}</button>`).join('')}</div><button data-shut="1" aria-label="닫기">✕</button></div><div class="cxlist" tabindex="-1">`+
  CODEX_GROUPS.map((t,i)=>{const ids=roots.filter(id=>codexGroup(id)===i);return ids.length?`<h3>${t}</h3>${i===0&&n=='holy'?`<p>'${BALANCE.name}'도 고를 수 있습니다. 목표와 보상이 없고, 축복과 저주를 모두 쓸 수 있습니다.</p>`:''}<div class="cxgrid">${ids.map(id=>codexLine(id,all)).join('')}</div>`:''}).join('')+'</div></div>';
}
function openCodex(n){codexNation=PLAYABLE.includes(n)?n:PLAYABLE[0];const d=$('#codex');d.innerHTML=codexHtml(codexNation);d.hidden=false;d.querySelector('.cxlist').focus({preventScroll:true})}
function closeCodex(){if(codexNation===null)return;codexNation=null;const d=$('#codex');d.hidden=true;d.innerHTML=''}
$('#codex').addEventListener('pointerdown',e=>e.stopPropagation());
$('#codex').addEventListener('click',e=>{const b=e.target.closest('[data-codex]');if(b)openCodex(b.dataset.codex);else if(e.target.id=='codex'||e.target.closest('[data-shut]'))closeCodex()}); // 창 바깥을 누르면 닫힘
// 떠 있는 동안에는 Esc로 닫고, 구매나 시점 이동 단축키가 뒤의 게임에 닿지 않게 함. info.js보다 먼저 불러와야 함
addEventListener('keydown',e=>{
 if(codexNation===null||e.key=='Enter'||e.target.closest?.('input'))return;
 e.stopImmediatePropagation();if(e.key=='Escape')closeCodex();else if((e.ctrlKey||e.metaKey)&&e.code=='KeyZ')e.preventDefault();
},true);
