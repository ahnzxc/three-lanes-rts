if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
let prev=null,acc=0;
// 게임 시간을 지금까지 흘림. PvP는 배속이 없고, 화면이 잠깐 멈췄어도 밀린 시간을 따라잡음
function advance(now){
 const dt=prev===null?0:Math.max(0,Math.min(S.pvp?3:.1,(now-prev)/1000));prev=now;
 if(isGuest())guestTick(dt);
 else if(!learnHold()){S.fast=marching();const rate=flowRate(),tick=.05*Math.min(1,rate);acc+=dt*rate*(S.fast?MARCH_SPEED:1);while(acc>=tick){step(tick);acc-=tick}} // 기본 속도가 1보다 느려도 한 번에 흐르는 시간을 줄여 1초에 20번 움직임(끊겨 보이지 않게)
 netTick(now);return Math.min(.1,dt);
}
// 다른 탭을 보는 동안에는 화면 그리기(loop)가 멈추므로, PvP는 타이머로 이어감
setInterval(()=>{const now=performance.now();if(S.pvp&&now-prev>300)advance(now)},200);
let lastErr='';
function loop(now){
 try{
  keyPan(advance(now));
  if(!VW)resize();
  if(VW){wakeFrame(draw);drawMini();planUi();ruinUi()} // 크기가 0인 캔버스를 그리면 오류로 루프가 멈추므로 건너뜀
  ui();learnUi();
 }catch(e){
  console.error(e);
  const s=String(e&&e.stack||e),at=(s.match(/\/([^/\s]+\.js:\d+(?::\d+)?)/)||[])[1]||'',msg='오류: '+(e?.message||e)+(at?' ('+at+')':'');
  if(msg!==lastErr){lastErr=msg;if(typeof say=='function')say(msg)}
 }
 requestAnimationFrame(loop);
}
reset();requestAnimationFrame(loop);
