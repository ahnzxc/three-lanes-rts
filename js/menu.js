if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 시작 화면: 튜토리얼 또는 대전 방식(mode) → PvE는 난이도(level) → 내 세력(mine) → PvE는 상대 AI의 세력(foe), PvP는 만나는 방법(how, 방 코드는 room) → 상대 찾기(find) → 게임 시작
let picked={};
// 만드는 중인 세력(draft)은 내 컴퓨터에서 파일로 열었을 때(더블클릭)만 PvE에 보임. 웹 주소로 하는 사람과 PvP에는 보이지 않음
const DRAFTS=['file:'].includes(location.protocol)||['localhost','127.0.0.1'].includes(location.hostname)?Object.keys(NATIONS).filter(n=>NATIONS[n].draft):[];
const nationCards=()=>[...PLAYABLE,...picked.mode=='pve'?DRAFTS:[]].map(n=>{const{name,desc,tiers,draft}=NATIONS[n];return[n,n=='kingdom'?'king':n,name+(draft?' (제작 중)':''),desc,tiers.flat().filter(k=>UNITS[k]||ITEMS[k]&&!ITEMS[k].tower)]});
const MENU={
 mode:{title:'대전 방식을 선택하세요',cards:()=>[['learn','learn','튜토리얼','규칙을 실습으로 차례로 배웁니다.'],['pve','pve','PvE','컴퓨터(AI)를 상대로 겨룹니다.'],['pvp','pvp','PvP','지금 접속해 있는 다른 플레이어와 겨룹니다.']],
  pick(v){if(v=='learn'){showMenu('tutor');return}picked={mode:v};showMenu(v=='pve'?'level':'mine')}},
 level:{title:'난이도를 선택하세요',back:'mode',cards:()=>[['normal','pve','보통','기본 AI와 겨룹니다.'],['hard','pveHard','상급','상황을 추론하고 콤보를 끊는 상급 AI와 겨룹니다.']],
  pick(v){picked={mode:'pve',adv:v=='hard'};showMenu('mine')}},
 tutor:{title:'무엇을 배울까요?',back:'mode',cards:()=>tutorCards(),
  pick(v){if(v=='core'||v=='again'){startCore(v=='again');return}const i=LESSONS.findIndex(c=>c.id===v);if(i>=0)startLearn(i)}},
 mine:{title:'내 세력을 선택하세요',back:()=>picked.mode=='pve'?'level':'mode',cards:nationCards,
  pick(v){picked.mine=v;showMenu(picked.mode=='pvp'?'how':'foe')}},
 foe:{title:'상대 AI의 세력을 선택하세요',back:'mine',cards:()=>[...nationCards(),['random','random','무작위','시작할 때 고를 수 있는 세력 중 하나로 정해집니다.']],
  pick(v){begin(picked.mine,v=='random'?PLAYABLE[rand(PLAYABLE.length)]:v,false,!!picked.adv)}},
 how:{title:'상대를 어떻게 만날까요?',back:'mine',cards:()=>[['auto','pvp','자동 상대 찾기','지금 자동 찾기를 하고 있는 아무 플레이어와 만납니다.'],['room','room','방 코드','같은 코드를 입력한 사람끼리만 만납니다.']],
  pick(v){picked.room='';showMenu(v=='room'?'room':'find')}},
 room:{title:'방 코드를 입력하세요',back:'how',cards:()=>[],
  open(){$('#menuNote').textContent='두 사람이 같은 코드를 입력하면 연결됩니다. 영문과 숫자 '+ROOM_MIN+'~12자, 대소문자는 구분하지 않습니다.';$('#roomCode').focus()}},
 find:{title:'상대 찾기',back:()=>picked.room?'room':'how',cards:()=>[],
  open(){
   const status=t=>$('#menuNote').textContent=t;
   if(!window.Peer){status('온라인 연결 기능을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.');return}
   status('연결 서버에 접속하는 중입니다…');findMatch(picked.mine,status,picked.room)}}
};
let menuStep=null;
// 카드: [고를 값, 아이콘, 이름, 설명, 유닛 아이콘 배열(없어도 됨), 묶음(세력 배우기는 faction)]
const menuCard=([v,ic,name,desc,kinds=[]])=>`<button data-pick="${v}">${icon(ic)}<b>${name}</b><span>${desc}</span>${kinds.length?`<span class="kinds">${kinds.map(icon).join('')}</span>`:''}</button>`;
function showMenu(step){
 menuStep=step;const m=MENU[step];
 $('#nation').style.display='grid';$('#menuTitle').textContent=m.title;$('#menuNote').textContent='';
 $('#menuBack').style.display=m.back?'':'none';$('#menuBack').textContent=step=='find'?'취소':'뒤로';
 const list=m.cards();
 if(step=='tutor'){
  const core=list.filter(c=>c[5]!=='faction'),fac=list.filter(c=>c[5]==='faction');
  $('#nations').innerHTML=core.map(menuCard).join('')+(fac.length?`<div class="facRow"><h2>세력 배우기</h2><div>${fac.map(menuCard).join('')}</div></div>`:'');
 }else $('#nations').innerHTML=list.map(menuCard).join('');
 $('#menuRoom').style.display=step=='room'?'':'none';
 if(m.open)m.open();
}
$('#nations').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)MENU[menuStep].pick(b.dataset.pick)});
$('#menuBack').onclick=()=>{leaveNet();const b=MENU[menuStep].back;showMenu(typeof b=='function'?b():b)};
// 방 코드 입력. 쓸 수 없는 글자는 바로 지움
const roomCode=$('#roomCode'),roomCheck=()=>{const v=cleanRoom(roomCode.value);if(v!=roomCode.value)roomCode.value=v;$('#roomGo').disabled=v.length<ROOM_MIN};
roomCode.addEventListener('input',e=>{if(!e.isComposing)roomCheck()});roomCode.addEventListener('compositionend',roomCheck);
roomCode.addEventListener('keydown',e=>e.stopPropagation()); // 화살표키가 지도를 움직이지 않게
// 헷갈리는 글자(0과 O, 1과 I와 L)를 뺀 6자
$('#roomNew').onclick=()=>{roomCode.value=[...crypto.getRandomValues(new Uint8Array(6))].map(b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join('');roomCheck()};
$('#menuRoom').onsubmit=e=>{e.preventDefault();roomCheck();if(roomCode.value.length<ROOM_MIN)return;picked.room=roomCode.value;showMenu('find')};
roomCheck();
