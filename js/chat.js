if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// PvP 대화: Enter로 입력 칸을 열고, 다시 Enter로 보내고 닫음. 빈 채로 Enter나 Esc를 누르면 닫힘
// 새 글은 CHAT_SHOW 동안 보이다가 숨고, 입력 칸을 열면 지난 글도 함께 보임. 상대가 쓴 글은 믿을 수 없으므로 textContent로만 넣음
const CHAT_MAX=100,CHAT_KEEP=50,CHAT_SHOW=12000;
const chatText=$('#chatText'),chatLog=$('#chatLog');
let chatAt=-1e9,chatEnd=false; // chatAt: 마지막으로 보낸 때, chatEnd: 한글이 조합되는 중에 Enter를 눌러 조합이 끝나면 보낼지
// side: 0 나, 1 상대, null 안내
function chatLine(side,t){
 const p=document.createElement('p');p.className=side?'foe':side===null?'note':'';
 if(side!==null){const b=document.createElement('b');b.textContent=side?'상대':'나';p.append(b)}
 p.append(t);chatLog.append(p);while(chatLog.children.length>CHAT_KEEP)chatLog.firstChild.remove();
 chatLog.scrollTop=chatLog.scrollHeight;setTimeout(()=>p.classList.add('old'),CHAT_SHOW);
}
const chatClean=t=>typeof t=='string'?t.slice(0,CHAT_MAX).trim():'';
function chatGot(t){t=chatClean(t);if(t)chatLine(1,t)} // net.js가 부름
function chatOpen(on){
 if(on&&!S.pvp)return;
 $('#chat').classList.toggle('open',on);chatText.hidden=!on;
 if(on){chatText.focus({preventScroll:true});chatLog.scrollTop=chatLog.scrollHeight}else chatText.blur();
}
function chatSend(){
 const t=chatClean(chatText.value);chatText.value='';chatAt=performance.now();chatEnd=false;
 if(t){if(NET.conn&&NET.conn.open){netSend({t:'chat',m:t});chatLine(0,t)}else chatLine(null,'상대와 연결되어 있지 않아 보낼 수 없습니다.')}
 chatOpen(false);
}
function chatClear(){chatOpen(false);chatText.value='';chatLog.textContent='';$('#chat').hidden=true}
// 다른 버튼에 초점이 있어도 Enter는 대화를 엶 (방금 누른 구매 버튼이 또 눌리지 않게 먼저 받음)
addEventListener('keydown',e=>{
 if(!S.pvp)return;
 const enter=e.key=='Enter'||e.code=='Enter'||e.code=='NumpadEnter';
 if(e.target===chatText){
  e.stopPropagation(); // 화살표키와 Esc가 지도와 계시 화면에 닿지 않게
  if(e.isComposing||e.keyCode===229){if(enter)chatEnd=true;return} // 한글을 조합하는 중: 마지막 글자가 들어간 뒤에 보냄
  if(e.key=='Escape'){chatOpen(false);return}
 }
 if(!enter)return;
 e.preventDefault();e.stopPropagation();
 if(e.repeat||performance.now()-chatAt<150)return; // 조합을 끝낸 Enter가 한 번 더 들어오는 브라우저가 있음
 if(e.target===chatText)chatSend();else chatOpen(true);
},true);
chatText.addEventListener('compositionend',()=>{if(chatEnd)setTimeout(()=>{if(chatEnd)chatSend()},0)});
chatText.addEventListener('blur',()=>chatOpen(false)); // 지도를 누르면 닫힘. 쓰던 글은 남음
addEventListener('pointerdown',e=>{if(!$('#chat').contains(e.target))chatText.blur()},true);
$('#chatBtn').onclick=()=>chatOpen(true);
