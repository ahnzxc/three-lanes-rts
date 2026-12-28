if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 구매 창(#store)과 조작 창(#panel) 옮기기 (넓은 화면만): 위쪽 손잡이(.grip)나 창의 빈 곳을 끎. 손잡이를 두 번 누르면 제자리로. 옮긴 자리는 브라우저에 저장됨
function dragBox(box,KEY){
 // at: 옮긴 자리 {x: 왼쪽에서의 거리, y: 위나 아래에서의 거리, top: 위에서 쟀는지}. 옮기지 않았으면 null
 // 화면의 위쪽 절반에 있으면 위를, 아래쪽 절반에 있으면 아래를 붙잡아 두어, 창의 높이가 바뀌면 화면 가운데 쪽으로 늘어나게 함
 let at=null,move=null;
 try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))at={x:v.x,y:v.y,top:!!v.top}}catch(e){}
 const save=()=>{try{if(at)localStorage.setItem(KEY,JSON.stringify(at));else localStorage.removeItem(KEY)}catch(e){}};
 // 창이 화면 밖으로 나가지 않는 곳에 둠. at은 그대로라서 화면이 다시 커지면 원래 자리로 돌아감
 function place(){
  const st=box.style,on=WIDE&&!!at;box.classList.toggle('high',on&&at.top);if(!on){st.left=st.right=st.top=st.bottom='';return}
  const in_=(v,max)=>Math.max(0,Math.min(v,max))+'px',y=in_(at.y,innerHeight-box.offsetHeight);
  st.left=in_(at.x,innerWidth-box.offsetWidth);st.right='auto';st.top=at.top?y:'auto';st.bottom=at.top?'auto':y;
 }
 box.addEventListener('pointerdown',e=>{
  if(!WIDE||e.button||e.target.closest('button,#pace,#zooms'))return;
  const r=box.getBoundingClientRect();move={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top,sx:e.clientX,sy:e.clientY,on:false};
 });
 addEventListener('pointermove',e=>{
  if(!move||e.pointerId!==move.id)return;
  if(!move.on){if(Math.hypot(e.clientX-move.sx,e.clientY-move.sy)<=4)return;move.on=true;box.setPointerCapture(move.id);box.classList.add('moving')}
  const w=box.offsetWidth,h=box.offsetHeight,x=Math.max(0,Math.min(e.clientX-move.dx,innerWidth-w)),y=Math.max(0,Math.min(e.clientY-move.dy,innerHeight-h)),top=y+h/2<innerHeight/2;
  at={x,y:top?y:innerHeight-h-y,top};place();
 });
 const end=e=>{if(!move||e.pointerId!==move.id)return;if(move.on)save();move=null;box.classList.remove('moving')};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 box.querySelector('.grip').addEventListener('dblclick',()=>{at=null;save();place()});
 new ResizeObserver(place).observe(box);addEventListener('resize',place);
 // 설명이 화면 위로 잘리면 아래로, 오른쪽으로 잘리면 왼쪽으로 펼침
 const flip=e=>{const b=e.target.closest('button'),t=b&&b.querySelector('.tip');if(!t)return;const r=b.getBoundingClientRect();b.classList.toggle('down',r.top<t.offsetHeight+10);if(WIDE)b.classList.toggle('right',r.left+t.offsetWidth>innerWidth-8)};
 box.addEventListener('mouseover',flip);box.addEventListener('focusin',flip);
}
dragBox($('#store'),'storeAt');dragBox($('#panel'),'barAt');
// 넓은 화면의 안내 글: 8초 뒤에 흐려져 사라짐. 놓거나 쓸 곳을 고르는 동안에는 남아 있음
{
 const m=$('#msg');let timer;
 const fade=()=>{if(aim||sel)timer=setTimeout(fade,1000);else m.classList.add('old')};
 new MutationObserver(()=>{m.classList.remove('old');clearTimeout(timer);timer=setTimeout(fade,8000)}).observe(m,{childList:true,characterData:true,subtree:true});
}
