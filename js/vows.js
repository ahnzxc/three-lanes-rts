if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국의 계시 화면. 첫 준비 시간에는 세 가지 길(PATHS: 절대선, 균형, 금기) 중 하나를 고름
// 절대선이나 균형을 고르면 이어서, 그리고 준비 시간이 시작될 때마다 무작위로 나타난 맹세 3개를 보여 줌(저절로 진행되고, 카드 아래의 새로고침으로 바꿈). 금기를 고르면 바로 준비 화면으로 돌아감
// 학회도 같은 화면에서 첫 준비 시간에 연구(STUDIES) 하나를 고름
// 닫아도 왼쪽 창에서 다시 열 수 있고, 시간은 계속 흐름
let vowOpen=false,edictAnim=null; // S.vowShown: 이 화면을 마지막으로 저절로 연 라운드
const pathVows=P=>P.vows.filter(id=>!PATHS.includes(id)); // 두 번째 화면에 보일 맹세
const goalsHtml=(id,first)=>{const q=QUESTS[id];return goalList(first?q.goals.map(g=>({text:g.text,n:0,of:g.n})):myGoals(id),q.any)+`<span class="prize">🎁 ${q.reward}</span>${first&&q.spell&&!S.p[0].studied?`<span class="prize">🎁 '${nameOf(q.spell)}' 주문 무료</span>`:''}${q.note?`<span class="note">${q.note}</span>`:''}`};
const moreBtn=id=>`<button class="more" data-more="1" data-info="${id}">자세히</button>`;
function pathCard(id){
 const q=QUESTS[id],dis=typeof tutorCardOk=='function'&&!tutorCardOk(id)?' disabled':'';
 return`<button class="vow" ${STUDIES.includes(id)||EDICTS.includes(id)?'data-study':'data-path'}="${id}"${dis}>${icon(id)}<b>${(q||BALANCE).name}</b>${q?goalsHtml(id,true):`<span class="goal">${BALANCE.desc}</span><span class="prize">${BALANCE.perk}</span>`}<span class="state">${dis?'지금은 고를 수 없음':'눌러서 선택'}</span></button>`+(q?moreBtn(id):'<span class="more"></span>');
}
function vowCard(id){
 const q=QUESTS[id],on=S.p[0].quests[id],times=boon(0,id);
 return`<button class="vow${on?' on':''}" disabled>${icon(id)}<b>${q.name}</b>${goalsHtml(id)}${times?`<span class="note">${times}회 완료</span>`:''}<span class="state">${on?'진행 중':'곧 시작'}</span></button>`+
  `<button class="again" data-again="${id}" ${canReroll(0,id)?'':'disabled'} aria-label="${q.name} 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>새로고침</button>`+moreBtn(id);
}
const EDICT_META={
 edictMarch:{cls:'march',goal:()=>`적 구조물과 본부에 피해 <b>${EDICT.march.goal.toLocaleString()}</b><small>본부에 준 피해는 ${EDICT.march.baseMul}배로 셈</small>`,fx:()=>`${EDICT.march.min}명 이상 모인 아군의 <b>공격력 +${edictPct(EDICT.march.pow)}</b>`,
  grow:g=>`피해 ${g.per}마다 +${edictPct(g.add)}<small>최대 +${edictPct(g.max)}</small>`,unit:''},
 edictHold:{cls:'hold',goal:()=>`아군 구조물 근처에서 적 <b>${EDICT.hold.goal}명</b> 처치`,fx:()=>`구조물 근처의 아군이 <b>받는 피해 -${edictPct(EDICT.hold.pow)}</b>`,
  grow:g=>`${g.per}명마다 -${edictPct(g.add)}<small>최대 -${edictPct(g.max)}</small>`,unit:'명'},
 edictThrive:{cls:'thrive',goal:()=>`턴 시작마다 세어 합계 <b>${EDICT.thrive.goal}번</b><small>이득 건물 ${EDICT.thrive.near}번(외곽은 ${EDICT.thrive.far}번), 가운데 거점 골드 ${EDICT.thrive.post}번</small>`,fx:()=>`<b>외곽 효과 +${edictPct(EDICT.thrive.pow)}</b>, 보유 골드의 <b>이자 ${edictPct(EDICT.thrive.rate)}</b><small>이자는 한 턴 최대 ${EDICT.thrive.cap}G</small>`,
  grow:g=>`${g.per}번마다 외곽 +${edictPct(g.add)}, 이자 최대 +${g.cap}G<small>최대 외곽 +${edictPct(g.max)}, 이자 ${EDICT.thrive.cap+edictTop('edictThrive')*g.cap}G</small>`,unit:'번'}
};
// 칙령 화면의 움직이는 문장. 칼은 부딪치고, 성문의 방패는 빛을 튕기고, 밀 이삭은 흔들림 (움직임은 style.css의 .arms)
const EDICT_ARMS={
 march:'<g class="sw a"><use href="#ct-sw"/></g><g class="sw b"><use href="#ct-sw" transform="matrix(-1 0 0 1 70 0)"/></g><path class="spark" d="M35 22l2 8 8-3-5 7 8 3-8 3 5 7-8-3-2 8-2-8-8 3 5-7-8-3 8-3-5-7 8 3z" fill="#fff3b0"/>',
 hold:'<g class="keep"><path d="M17 53V21h7v6h7v-6h8v6h7v-6h7v32z" fill="#e4e0d2" stroke="#26323b" stroke-width="1.5"/><path d="M17 35h36M17 44h36M26 27v8M44 27v8M22 35v9M48 35v9" stroke="#8b9296"/><path d="M29 53V43a6 6 0 0 1 12 0v10z" fill="#4d3018"/></g><path class="ward" d="M4 5h62v34c0 18-14 29-31 36C18 68 4 57 4 39z" fill="none" stroke="#d8ecff" stroke-width="3"/>',
 thrive:'<g class="crop" fill="#f0c95f" stroke="#6b4a12" stroke-width=".9"><path d="M35 57V20" stroke-width="3" stroke="#f0c95f"/><ellipse cx="35" cy="17" rx="4" ry="7"/><use href="#ct-ear"/><use href="#ct-ear" transform="matrix(-1 0 0 1 70 0)"/></g><g fill="#f0c95f" stroke="#6b4a12" stroke-width="1.2"><g class="coin"><circle cx="24" cy="56" r="6"/><path d="M24 53v6"/></g><g class="coin"><circle cx="35" cy="60" r="7"/><path d="M35 56v8"/></g><g class="coin"><circle cx="46" cy="56" r="6"/><path d="M46 53v6"/></g></g>'
};
// 촛불에서 피어오르는 불티. 늘 같은 글이어야 화면을 다시 그리지 않음
const COURT_MOTES=Array.from({length:18},(_,i)=>`<i style="left:${i%2?2+i*5%22:76+i*7%22}%;--d:${7+i*5%7}s;--w:-${i*17%13}s;--x:${i*29%90-45}px;--z:${2+i%3}px"></i>`).join('');
function courtHtml(){
 const P=S.p[0],pick=EDICTS.find(id=>P.quests[id]&&!P.quests[id].done)||null;
 const title=S.round<=1?'국왕의 첫 칙령':'국왕의 칙령';
 const deeds=EDICTS.map(id=>{
  const q=QUESTS[id],m=EDICT_META[id],own=!!P.quests[id]?.done,mine=pick===id,roll=!!pick&&!mine&&!own;
  const got=goalGot(q.goals[0],P.quests[id]?.got?.[0]||0),goalN=q.goals[0].n;
  const note=own?`<b>${P.edict===id?'시행 중':'얻음'}</b>${edictFx(0,id)}<br>${edictNext(0,id)}`:`<b>선포함</b>${got.toLocaleString()} / ${goalN.toLocaleString()}${m.unit}`;
  const prev=!own&&!mine&&got>0?`<span class="prev">${got.toLocaleString()} / ${goalN.toLocaleString()}${m.unit}</span>`:'';
  const dis=typeof tutorCardOk=='function'&&!tutorCardOk(id)?' disabled':'';
  return`<article class="deed ${m.cls}${own||mine?' sealed':''}${roll?' rolled':''}" data-deed="${id}"><div class="rod"></div><div class="sheet"${roll?' inert':''}><div class="head"><svg class="arms" viewBox="0 0 70 78" aria-hidden="true"><use href="#ct-shield"/>${EDICT_ARMS[m.cls]}</svg><h2>${q.name}</h2><p class="creed">${EDICT_CREED[id]}</p></div><dl><dt>목표</dt><dd>${m.goal()}</dd><dt>시행 효과</dt><dd>${m.fx()}</dd><dt>성장</dt><dd>${m.grow(edictCfg(id).grow)}</dd></dl><div class="foot${own||mine?' sealed-row':''}">${prev}<button class="go" data-study="${id}" aria-label="${q.name} 선포하기"${dis}>선포하기</button><svg class="seal" aria-hidden="true"><use href="#ct-seal"/></svg><div class="note">${note}</div></div></div><div class="rod"></div><div class="tag">${q.name}</div></article>`;
 }).join('');
 const nav=pick?`${canQuit(0,pick)?`<button data-court-undo="${pick}">다시 고르기</button>`:''}<button data-court-close="1">닫기</button>`:`<button data-court-close="1">나중에 고르기</button>`;
 return`<div class="desk"><div class="candle"></div><div class="candle r"></div><svg class="map" viewBox="0 0 1100 230" fill="none" stroke="#f0cf8c" stroke-width="2"><path d="M40 210C150 60 260 30 420 60s180 90 320 50 210-90 330-60"/><path class="route" d="M40 210c200-40 380-10 520-50s330-20 510-110M40 210c260 30 700 20 900-30s110-80 130-130" stroke-dasharray="9 7"/><path d="M250 120l14-24 14 24M282 126l11-19 11 19M800 170l14-24 14 24M834 176l11-19 11 19"/><path d="M540 145h30v-22h-7v6h-5v-6h-6v6h-5v-6h-7z"/></svg><div class="runner"></div><div class="motes">${COURT_MOTES}</div></div><header><div class="crownbox"><svg class="crown" aria-hidden="true"><use href="#ct-crown"/></svg></div><h1 id="vowTitle">${title}</h1><p id="ct-sub"></p></header><div class="deeds">${deeds}</div><nav>${nav}</nav>`;
}
let courtKey='',courtNext='enter',courtTimer=0,courtFull={}; // courtNext: 다음에 그릴 때 보여 줄 장면. enter 등장, declare 선포, back 다시 고르기
function closeVows(){vowOpen=false}
// 그린 직후에 한 번만 장면의 클래스를 붙임. 글(courtHtml)에 넣으면 다음 프레임에 다시 그려져 움직임이 끊김
function courtPlay(box,back){
 const kind=courtNext,deeds=[...box.querySelectorAll('.deed')];courtNext='';clearTimeout(courtTimer);box.classList.remove('enter','declare');if(!kind)return;
 deeds.forEach((d,i)=>{
  d.style.setProperty('--i',i);d.style.setProperty('--full',(courtFull[d.dataset.deed]||480)+'px'); // 말리기 전의 높이
  d.style.setProperty('--h',d.querySelector('.sheet').offsetHeight+'px');
  if(kind=='enter'&&!d.classList.contains('rolled')||kind=='back'&&back.includes(d.dataset.deed))d.classList.add('unfurl');
 });
 if(kind=='declare'){
  const d=deeds.find(d=>d.dataset.deed===edictAnim);
  if(d){
   const foot=d.querySelector('.foot'),a=foot.getBoundingClientRect(),b=foot.querySelector('.seal').getBoundingClientRect(),wax=document.createElement('div');
   wax.className='wax';wax.style.left=b.left-a.left+b.width/2+'px';wax.style.top=b.top-a.top+b.height/2+'px';
   wax.innerHTML='<b></b>'+Array.from({length:14},(_,i)=>{const t=i*Math.PI/7+Math.random()*.4,r=46+Math.random()*52;return`<i style="--x:${(Math.cos(t)*r).toFixed(0)}px;--y:${(Math.sin(t)*r*.8).toFixed(0)}px;--z:${(4+Math.random()*7).toFixed(0)}px"></i>`}).join('');
   foot.append(wax);d.classList.add('stamp');box.style.setProperty('--glow',{march:'#ff5a4a',hold:'#6fb4ff',thrive:'#8fe06a'}[EDICT_META[edictAnim].cls]);
  }
 }
 if(kind!='back')box.classList.add(kind); box.querySelector('.stamp')?.scrollIntoView({block:'center'}); // 휴대폰: 아래쪽 문서를 골라도 도장이 보이게
 playWide(kind=='declare'?'seal':'scroll');
 courtTimer=setTimeout(()=>{box.classList.remove('enter','declare');box.querySelectorAll('.unfurl,.stamp').forEach(d=>d.classList.remove('unfurl','stamp'));box.querySelectorAll('.wax').forEach(d=>d.remove())},2200);
}
function vowUi(){
 const P=S.p[0],study=canStudy(0),edict=canEdictCard(0),pickedEdict=P.nation=='kingdom'&&S.phase=='prep'&&!S.over&&!S.waiting&&EDICTS.some(id=>P.quests[id]&&!P.quests[id].done);
 const isCourt=P.nation=='kingdom'&&(edict||pickedEdict),first=study||edict||canPath(0,'balance'),ids=study?STUDIES:edict?edictLeft(0):first?PATHS:pathVows(P),can=S.phase=='prep'&&!S.over&&!S.waiting&&(isCourt||ids.length>0),box=$('#vows');let list=$('#vowCards');
 const hold=typeof tutorVows=='function'?tutorVows():null; // 튜토리얼의 세력 장에서는 고를 단계에만 띄우고, 그동안에는 닫히지 않음
 if(hold)vowOpen=true;
 else if(!can||hold===false){closeVows();if(P.path=='forbidden')S.vowShown=null} // 금기가 실패하거나 그만두어 맹세가 나타나면 바로 다시 열리게
 else if(S.vowShown!==S.round&&!pickedEdict){S.vowShown=S.round;vowOpen=true}
 if(isCourt){
  box.classList.add('court');box.classList.remove('study');
  const show=vowOpen?'flex':'none';
  if(box.style.display!=show)box.style.display=show;
  if(!vowOpen){courtKey='';courtNext='enter';return}
  const html=courtHtml();
  if(html!==courtKey){courtKey=html;box.innerHTML=html;courtPlay(box,EDICTS.filter(id=>id!==edictAnim&&!P.quests[id]?.done))}
  const pick=EDICTS.find(id=>P.quests[id]&&!P.quests[id].done)||null,left=`준비 시간 ${Math.ceil(Math.max(0,S.t))}초`;
  const sub=(pick?'칙령을 선포했습니다. 준비 시간에는 바꿀 수 있습니다.':'이번 라운드에 펼칠 정책 하나를 선포하십시오.')+' · '+left;
  const so=$('#ct-sub');if(so&&so.textContent!=sub)so.textContent=sub;
  return;
 }
 if(box.classList.contains('court')){box.classList.remove('court');courtKey='';courtNext='enter';box.innerHTML='<h1 id="vowTitle"></h1><p id="vowInfo"></p><div id="vowCards"></div><button id="vowClose">닫고 배치하기</button>';bindVowDom();list=$('#vowCards')} // 칙령 화면이 지운 카드 목록을 되살림
 const show=vowOpen?'grid':'none';
 if(box.style.display!=show||list.first!==first){box.style.display=show;list.first=first;if(vowOpen){list.innerHTML='';box.scrollTop=0}} // 열거나 다음 화면으로 넘어갈 때마다 카드가 다시 나타나게 비움
 if(!vowOpen)return;
 box.classList.toggle('study',study);
 const set=(q,t)=>{const o=$(q);if(o&&o.textContent!=t)o.textContent=t},left=`준비 시간 ${Math.ceil(Math.max(0,S.t))}초`;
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
function bindVowDom(){
 const cards=$('#vowCards'),close=$('#vowClose');
 if(cards)cards.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.study)act.quest(b.dataset.study);else if(b.dataset.path)act.path(b.dataset.path);else if(b.dataset.again)act.reroll(b.dataset.again)};
 if(close)close.onclick=closeVows;
}
$('#vows').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!$('#vows').classList.contains('court'))return;
 if(b.dataset.study){const id=b.dataset.study,full=Object.fromEntries([...document.querySelectorAll('.court .deed')].map(d=>[d.dataset.deed,d.querySelector('.sheet').offsetHeight]));if(act.quest(id)){courtFull=full;edictAnim=id;courtNext='declare';vowOpen=true;courtKey=''}}
 else if(b.dataset.courtUndo){if(quitQuest(0,b.dataset.courtUndo)){edictAnim=b.dataset.courtUndo;courtNext='back';vowOpen=true;courtKey=''}}
 else if(b.dataset.courtClose)closeVows();
});
// 마우스를 따라 문서가 살짝 기울고 빛이 비침
$('#vows').addEventListener('pointermove',e=>{
 if(e.pointerType!='mouse')return;const d=e.target.closest('.court .deed:not(.sealed):not(.rolled)');if(!d)return;
 const r=d.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 d.style.setProperty('--ry',((x-.5)*9).toFixed(2)+'deg');d.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg');d.style.setProperty('--mx',(x*100).toFixed(1)+'%');d.style.setProperty('--my',(y*100).toFixed(1)+'%');
});
bindVowDom();
addEventListener('keydown',e=>{if(e.key=='Escape')closeVows()});
