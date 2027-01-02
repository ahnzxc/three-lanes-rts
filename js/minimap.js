if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 미니맵: 넓은 화면의 오른쪽 아래. 누르거나 끌면 시점이 그곳으로 이동. 안개 속의 적은 표시하지 않음
const mini=$('#mini'),mg=mini.getContext('2d'),MINI=200,MK=MAP/1000;
const miniFog=document.createElement('canvas'),mf=miniFog.getContext('2d');
{const d=Math.min(devicePixelRatio,2);for(const[c,x]of[[mini,mg],[miniFog,mf]]){c.width=c.height=MINI*d;x.scale(c.width/MAP,c.width/MAP)}} // 게임 좌표(0~MAP)로 그림
function drawMini(){
 if(!WIDE)return;
 const mine=eyes(0),vis=o=>seenBy(mine,o);
 const dot=(o,r,col)=>{r*=MK;mg.beginPath();mg.arc(o.x,o.y,r,0,7);mg.fillStyle=col;mg.fill();mg.lineWidth=6*MK;mg.strokeStyle='#10151d';mg.stroke()};
 const sq=(o,r,col)=>{r*=MK;mg.fillStyle=col;mg.fillRect(o.x-r,o.y-r,r*2,r*2);mg.lineWidth=6*MK;mg.strokeStyle='#10151d';mg.strokeRect(o.x-r,o.y-r,r*2,r*2)};
 mg.fillStyle='#4f8a52';mg.fillRect(0,0,MAP,MAP);
 mg.lineJoin=mg.lineCap='round';mg.strokeStyle='#2f6b3c';mg.lineWidth=380;mg.beginPath();LANES[LOW.lane].slice(1,4).forEach(([x,y])=>mg.lineTo(x,y));mg.stroke();mg.fillStyle='#2f6b3c';mg.beginPath();mg.arc(RING.x,RING.y,RING.r+90,0,7);mg.fill(); // 아랫길 둘레의 숲
 // 좌상단 숲과 랜드마크 (교역소, 전진 토대)
 mg.fillStyle='#3b7543';mg.beginPath();mg.moveTo(EDGE+100,EDGE+100);mg.lineTo(HI-260,EDGE+100);mg.lineTo(EDGE+100,HI-260);mg.closePath();mg.fill();
 mg.fillStyle='#cdae78';mg.beginPath();mg.arc(MARKET_AT.x,MARKET_AT.y,90,0,7);mg.fill();
 mg.strokeStyle='#cdae78';
 LANES.forEach((l,k)=>{mg.lineWidth=ROAD_W*2*laneK(k);mg.beginPath();l.forEach(([x,y])=>mg.lineTo(x,y));mg.stroke()});
 mg.fillStyle='#cdae78';mg.beginPath();mg.arc(RING.x,RING.y,RING.r,0,7);mg.fill(); // 아랫길 한가운데의 공터
 mg.beginPath();mg.arc(MID_CLEARING.x,MID_CLEARING.y,MID_CLEARING.r,0,7);mg.fill(); // 가운데 작은 공터
 mf.globalCompositeOperation='copy';mf.fillStyle='#0a101ca8';mf.fillRect(0,0,MAP,MAP);
 mf.globalCompositeOperation='destination-out';mf.fillStyle='#000';
 for(const e of mine){mf.beginPath();mf.arc(e.x,e.y,e.v,0,7);mf.fill()}
 mg.drawImage(miniFog,0,0,MAP,MAP);
 for(const f of S.drops){mg.beginPath();mg.arc(f.x,f.y,dreamWake().r,0,7);mg.fillStyle='#0b0f22aa';mg.fill();mg.lineWidth=12*MK;mg.strokeStyle=f.side?'#ff6b6b':'#ffe9a0';mg.stroke()} // 꿈꾸는 별이 떨어질 자리는 안개 속이어도 보임
 dot(MARKET_AT,26,'#f97316'); // 숲속 교역소 (안개와 무관하게 표시)
 {const po=S.posts[0].known[0];
  if(po!==null){mg.beginPath();mg.moveTo(EDGE,EDGE);mg.lineTo(MARKET_AT.x,MARKET_AT.y);mg.lineTo(HALF,HALF);mg.lineTo(OUTPOST.x,OUTPOST.y);mg.strokeStyle=S.turret.wait>0?'#ffe08a':COL[po];mg.lineWidth=14*MK;mg.stroke()}
  sq(OUTPOST,22,po===null?'#9aa3b1':COL[po])} // 고대 감시탑(무적 포탑)
 GATES.forEach(q=>{const{dir}=onLane(LOW.lane,q),r=80;mg.beginPath();mg.moveTo(q.x-dir.y*r,q.y+dir.x*r);mg.lineTo(q.x+dir.y*r,q.y-dir.x*r);mg.lineCap='butt';mg.lineWidth=34*MK;mg.strokeStyle='#10151d';mg.stroke();mg.lineWidth=20*MK;mg.strokeStyle=COL[q.side];mg.stroke()}); // 아랫길의 관문
 // 길목 거점: 마름모
 POSTS.forEach((q,i)=>{const o=S.posts[i].known[0],r=46*MK;mg.beginPath();mg.moveTo(q.x,q.y-r);mg.lineTo(q.x+r,q.y);mg.lineTo(q.x,q.y+r);mg.lineTo(q.x-r,q.y);mg.closePath();mg.fillStyle=o===null?'#c9ced8':COL[o];mg.fill();mg.lineWidth=8*MK;mg.strokeStyle='#10151d';mg.stroke()});
 for(const P of S.p){
  for(const t of P.towers)if(t.lane!==null&&(!t.side||vis(t)))sq(t,18,COL[t.side]);
  sq(P.base,42,COL[P.base.side]);
 }
 for(const e of S.p[0].spied)if(!vis(e))sq(e,18,SPY_COL); // 척후병이 찾은 건물
 for(const b of S.bushes)if(!b.side||vis(b))dot(b,16,'#8fd06a');
 if(S.dragon&&vis(S.dragon))dot(S.dragon,34,'#c58bff');
 for(const b of beasts())if(vis(b))dot(b,24,'#c58bff');
 for(const h of S.horrors)if(vis(h))dot(h,28,'#b0e04a');
 for(const o of S.eggs)if(vis(o))dot(o,14,'#f2e6c0');
 if(S.chest&&vis(S.chest))sq(S.chest,20,'#f2c14e');
 for(const u of S.units)if(!u.side||vis(u)){dot(u,u.chest?28:20,COL[u.side]);if(u.chest)dot(u,15,u.egg?'#f2e6c0':'#ffd24c')}
 // 지금 화면에 보이는 범위
 mg.beginPath();[[0,0],[VW,0],[VW,VH],[0,VH]].forEach(([x,y])=>{const p=ground({x,y});mg.lineTo(p.x,p.y)});mg.closePath();
 mg.lineWidth=9*MK;mg.strokeStyle='#fff';mg.stroke();
}
function miniGo(e){const r=mini.getBoundingClientRect();moveLook((e.clientX-r.left)/r.width*MAP/50-MAP/100,(e.clientY-r.top)/r.height*MAP/50-MAP/100)}
mini.addEventListener('pointerdown',e=>{e.preventDefault();mini.setPointerCapture(e.pointerId);miniGo(e)});
mini.addEventListener('pointermove',e=>{if(mini.hasPointerCapture(e.pointerId))miniGo(e)});
