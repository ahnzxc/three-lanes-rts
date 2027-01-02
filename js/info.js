if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// '자세히' 창: 대기 칸, 전술, 기적, 퀘스트를 오른쪽 클릭하거나(휴대폰은 길게 누르기) '자세히' 버튼을 누르면 뜸.
// 구매 버튼은 오른쪽 클릭하면 하나를 팔므로(input.js의 sellOne) Ctrl을 누른 채로 오른쪽 클릭해야 뜸
// 글은 guide.js, 기본 수치는 statsOf가 config.js에서 읽어 옴. 누를 수 있는 것에 data-info(종류나 퀘스트 이름, 상대의 것은 앞에 foe:)를 붙이면 됨
let info=null,infoKey=null; // info: 보고 있는 것 {key, box: 누른 곳의 위치}
const KIND='[data-info],[data-buy],[data-item],[data-tactic],[data-miracle]';
const infoOf=o=>{const d=o.dataset;return d.info||d.buy||d.item||d.tactic||d.miracle};
// 기본 수치: [이름, 값]의 목록
function statsOf(k){
 const u=UNITS[ITEMS[k]?.tower?'hawk':k],b=BUILDINGS[k],s=SPELLS[k],o=u||b,sec=n=>secs(n,2),list=[],add=(n,v)=>{if(v)list.push([n,v])};
 if(BUILDINGS[k]?.outpost)add('가격',OUTPOST.cost+'G');
 else if(MARKET_ITEMS[k])add('가격',marketPrice(0,k,true)+'G');
 else if(COST[k])add('가격',priceOf(0,k)+'G');else if(ITEMS[k])add('판매',ITEMS[k].sell+'G');
 if(o){
  const ven=k=='icespire'&&starDone(0);
  add('체력',o.hp+(ven?o.star.hp:0));if(u&&u.blast)add('자폭 피해',o.atk);
  else if(o.atk&&!o.pool)add('공격력',ven?o.star.atk:o.atk);
  if(o.cd&&o.atk&&!o.blast)add('공격 간격',sec(o.cd));
  if(b&&b.bomb){add('공격력',b.bomb.dmg);add('공격 간격',sec(b.bomb.every))}
  if(u?.jest){add('감지 범위',u.jest.r);add('재사용 대기',sec(u.jest.rest))}
  else if(b||u.range>=30)add(b&&(b.knell||b.avenge||b.wake||b.shove)?'범위':'사거리',b?.bomb?b.bomb.r:o.range);if(u?.grown)add('지금 추가 체력',Math.floor(S.p[0].grown*u.grown));if(u?.zeal||b?.flock)add('지금 영혼의 추가 체력',Math.floor(S.p[0].grace*UNITS.crusader.zeal))}
 if(s){add('범위',s.r);if(s.mana)add('마나',manaCost(S.p[0],k,true));add('라운드당',s.uses&&!s.recharge&&spellUses(S.p[0],k)+'회');add('재충전',s.recharge&&'신앙심 '+s.recharge);add('본부 체력',s.toll&&'-'+s.toll)}
 if(TACTICS[k]||MIRACLES[k])add('범위',(TACTICS[k]||MIRACLES[k]).r);if(MIRACLES[k]){if(MIRACLES[k].crimson){add('죄악',MIRACLES[k].crimson);add('본부 체력','-'+MIRACLES[k].toll)}else add('신앙심',MIRACLE_COST)}
 return list;
}
const moreList=l=>l.length?'<ul class="lines">'+l.map(t=>`<li>${t.replace(/^스킬: /,'<em>스킬</em> ')}</li>`).join('')+'</ul>':'';
function infoHtml(key){
 const foe=key.startsWith('foe:'),id=foe?key.slice(4):key,side=foe?1:0,q=QUESTS[id];
 const head=(ic,name,tag)=>`<div class="ihead">${icon(ic)}<div><b>${name}</b><small>${tag}</small></div><button data-close="1" aria-label="닫기">✕</button></div>`;
 if(q)return head(ICONS[id]?id:unlocksOf(id)[0],q.name,questWord(side))+`<h4>목표</h4>${goalList(foe?foeGoals(id):myGoals(id),q.any)}<h4>보상</h4><p>${prizeOf(side,id)}</p>${q.note?`<p class="need">${q.note}</p>`:''}<h4>자세히</h4>${moreList(QUEST_GUIDE[id]||[])}`;
 const o=TACTICS[id]||MIRACLES[id]||TROVE.cards[id],[short,...more]=guideOf(id,side),need=foe||TROVE.cards[id]?'':needOf(id);
 return head(id,o?o.name:nameOf(id,side),id=='beast'?'금기 · 소환수':o?TACTICS[id]?'전술':TROVE.cards[id]?troveSet(id):'기적':tagsOf(id))+`<p>${short.replace('스킬: ','<em>스킬</em> ')}</p><div class="stats">${statsOf(id).map(([n,v])=>`<span>${n}<b>${v}</b></span>`).join('')}</div>${moreList(more)}${need?`<p class="need">🔒 ${need}</p>`:''}`;
}
function openInfo(o){info={key:infoOf(o),box:o.getBoundingClientRect()};infoKey=null;infoUi()}
const closeInfo=()=>{info=null;infoUi()};
// 누른 것의 위에 띄우고, 자리가 없으면 옆에 띄움. ui()가 매번 불러 진행도와 가격이 바뀌면 함께 바뀜
function infoUi(){
 const d=$('#info'),html=info?infoHtml(info.key):'';if(html===infoKey)return;
 const first=!infoKey;infoKey=html;d.hidden=!html;document.body.classList.toggle('reading',!!html);if(!html)return;d.innerHTML=html;if(!first)return;
 const b=info.box,w=d.offsetWidth,h=d.offsetHeight,fit=(v,max)=>Math.max(8,Math.min(v,max-8)),up=b.top-h-8;d.scrollTop=0;
 d.style.left=fit(up>=8?b.left+b.width/2-w/2:b.right+8+w<innerWidth?b.right+8:b.left-w-8,innerWidth-w)+'px';d.style.top=fit(up>=8?up:b.top,innerHeight-h)+'px';
}
$('#info').addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeInfo()});
let byMouse=false; // 마지막으로 누른 것이 마우스인지. 손가락으로 길게 눌러도 contextmenu가 일어나는데, 그때는 팔지 않음
document.addEventListener('contextmenu',e=>{const o=e.target.closest(KIND);if(o){e.preventDefault();if(o.dataset.buy&&byMouse&&!e.ctrlKey)sellOne(o.dataset.buy);else openInfo(o)}else if(e.target.closest('#panel,#store,#info'))e.preventDefault()});
// 길게 누르기(터치). 창이 뜨면 그 손가락으로 한 일(끌기, 겨누기, 구매)은 없던 것으로 함
let hold=null,pressed=false;
const drop=()=>{clearTimeout(hold?.timer);hold=null};
addEventListener('pointerdown',e=>{
 pressed=false;byMouse=e.pointerType=='mouse';drop();if(info&&!e.target.closest('#info'))closeInfo();
 const o=e.target.closest(KIND);if(!o)return;
 if(e.button===2){e.stopPropagation();return} // 오른쪽 클릭으로 주문을 겨누거나 유닛을 집지 않게
 if(e.pointerType=='mouse'||e.target.closest('[data-more]'))return;
 hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{hold=null;pressed=true;tap=drag=sel=null;aim=false;openInfo(o)},450)};
},true);
addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>8)drop()},true);
addEventListener('pointerup',drop,true);addEventListener('pointercancel',drop,true);
addEventListener('click',e=>{
 if(pressed){pressed=false;e.stopPropagation();e.preventDefault();return}
 const m=e.target.closest('[data-more]');if(m){e.stopPropagation();openInfo(m.closest('[data-info]'))}
},true);
// Esc: '자세히' 창, 구매 목록의 순서로 닫음. 1, 2, 3: 구매 목록을 열고 닫음 (넓은 화면은 종류를 고르고, 다시 누르면 다음 티어)
addEventListener('keydown',e=>{
 if(e.target.closest?.('input')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key=='Escape'){if(info){closeInfo();e.stopImmediatePropagation()}else if(viewed)viewUnit(null);else if(!WIDE&&!vowOpen&&shopTab!==null)shopTab=null;return}
 if(S.waiting||S.over||vowOpen||e.repeat)return;
 if(/^[1-3]$/.test(e.key)){const b=$(`[data-cat="${e.key-1}"]`);if(b&&b.style.display!='none')pickCat(e.key-1,true);return}
 // 격자의 단축키. 한글 입력 상태에서도 되도록 글자가 아니라 자판의 자리(e.code)로 판정
 const i=WIDE&&shopTab!==null&&!e.shiftKey&&/^Key[A-Z]$/.test(e.code)?PAD_KEYS.indexOf(e.code[3]):-1;if(i<0)return;
 const b=$(`[data-panel="${shopTab}"] [data-pad="${shopTier[shopTab]}"]`)?.children[i];if(b?.dataset.buy){e.preventDefault();b.click()}
},true);
