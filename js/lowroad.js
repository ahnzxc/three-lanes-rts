// 아랫길: 건물을 지을 수 없고, 유닛은 한가운데까지만 나아가 기다림. 진영마다 관문이 있어 적은 지나가지 못함 (모양은 map.js)
// ring: 한가운데의 둥근 공터(가운데는 드래곤 자리)의 반지름, zone: 한가운데까지 길을 따라 이만큼 남으면 진형의 자리로 감, sight: 이 안의 적에게 다가감
// 대기 진형은 드래곤 자리를 두 진영이 양쪽에서 둘러싸는 둥근 줄. hold: 맨 앞줄이 가운데에서 떨어진 거리, arc: 줄이 자기 진영 쪽에서 양옆으로 벌어지는 각도, gap: 줄 간격, side: 옆 간격
// gate: 관문이 한가운데에서 떨어진 거리(후퇴하는 적은 상대 관문 앞까지만 쫓음), thick: 관문 두께의 절반
const LOW={lane:2,hold:100,arc:Math.PI/3,zone:360,sight:200,chase:700,gate:850,thick:12,gap:24,side:26,ring:260};
const RING={x:DRAGON.x,y:DRAGON.y,r:LOW.ring},inRing=(p,more=0)=>dist(p,RING)<=RING.r+more;
const LOW_LEN=len(LOW.lane),LOW_MID=LOW_LEN/2;
const buildable=l=>l!==LOW.lane;
// 그 진영의 본부에서 아랫길을 따라 잰 거리
const lowDeep=(side,p)=>{const s=project(LOW.lane,p);return side?LOW_LEN-s:s};
// 공터에서 dir 쪽(1이면 길 번호의 거리가 늘어나는 쪽) 길로 나가는 곳. 공터에서는 길을 따라 모퉁이로 돌지 않고 곧장 감
const ringExit=dir=>lowPoint(dir>0?1:0,LOW_MID-LOW.zone-20);
const lowPoint=(side,s)=>point(LOW.lane,side?LOW_LEN-s:s);
const GATES=[0,1].map(side=>({side,...lowPoint(side,LOW_MID-LOW.gate)}));
// 비늘갉이의 둥지: 진영마다 하나. 공터 입구 쪽 길옆(지도 안쪽)
const DENS=[0,1].map(side=>{const q=lowPoint(side,LOW_MID-340);return side?{x:q.x-88,y:q.y}:{x:q.x,y:q.y-88}});
// u가 다가가도 되는 적인지. 보상을 든 적(f.chest)은 상대 관문 앞까지 추격 가능, 일반 적은 공터까지만(더 나가지 않음)
const lowReach=(u,f)=>u.lane!==LOW.lane||!!f.neutral||!f.base&&(f.chest?lowDeep(u.side,f)<LOW_MID+LOW.gate:lowDeep(u.side,f)<=LOW_MID||inRing(f));
// 한가운데까지 왔거나 넘어간 유닛마다 진형의 자리(u.post)를 정함. 근접 유닛이 앞줄, 원거리 유닛이 뒷줄. 유닛이 많으면 줄 간격을 좁힘
function lowStep(){
 for(const u of S.units)u.post=null;
 for(const side of[0,1]){
  const list=S.units.filter(u=>u.side===side&&u.lane===LOW.lane&&u.hp>0&&!u.chest&&!u.stand&&!u.retreat&&!UNITS[u.kind].star&&!isOrb(u)&&(inRing(u)||lowDeep(side,u)>LOW_MID-LOW.zone)).sort((a,b)=>isFar(a)-isFar(b)||a.id-b.id);
  // 줄마다 설 수 있는 인원은 바깥 줄일수록 많음. 공터를 벗어나면 줄 간격을 좁힘
  const split=gap=>{const rows=[];for(let i=0,n=0;n<list.length;i++){const r=LOW.hold+i*gap,k=Math.floor(2*LOW.arc*r/LOW.side)+1;rows.push([r,list.slice(n,n+k)]);n+=k}return rows};
  let gap=LOW.gap,rows=split(gap);while(gap>4&&rows.length&&rows[rows.length-1][0]>RING.r-20)rows=split(gap*=.85);
  const home=(side?-1:3)*Math.PI/4; // 자기 진영 쪽
  for(const[r,row]of rows)row.forEach((u,j)=>{const a=home+(j-(row.length-1)/2)*LOW.side/r;u.post={x:RING.x+Math.cos(a)*r,y:RING.y+Math.sin(a)*r}})}
}
// 싸울 적이 없을 때: 자기 자리로 가서 기다림. 공터를 벗어나 상대 쪽 길까지 쫓아갔으면 길을 따라 돌아옴
function lowWait(u,dt){
 const dir=u.side?-1:1;
 if(!inRing(u)&&lowDeep(u.side,u)>LOW_MID){walk(u,nextSpot(u,-dir)||u.post,dt);return}
 if(dist(u,u.post)>5){walk(u,u.post,dt);return}
 u.halt=true;u.face=RING;
}
// 관문: 적이 앞면을 넘으면 되돌림
function lowGates(){
 for(const u of S.units){if(u.lane!==LOW.lane)continue;
  const over=lowDeep(u.side,u)-(LOW_MID+LOW.gate-LOW.thick-u.r);if(over<=0||over>2*(LOW.thick+u.r))continue;
  const{dir}=onLane(LOW.lane,u),k=u.side?1:-1;u.x+=dir.x*over*k;u.y+=dir.y*over*k}
}
// 1, 2라운드의 마지막 턴: 남은 유닛이 모두 아랫길에서 기다리기만 하면 더 싸울 일이 없으므로 라운드가 끝남
// 턴이 시작되고 TURN초가 지나면 드래곤과의 싸움이나 걸어오는 유닛도 기다려 주지 않음(드래곤과 상자를 끝없이 되풀이하는 것을 막음). 상자를 나르는 중이거나 양쪽이 싸우는 중이면 계속됨
function lowDone(){
 const left=S.units.filter(u=>u.hp>0&&!isOrb(u)&&!isHawk(u)),late=standOver(),both=left.some(u=>u.side)&&left.some(u=>!u.side);
 const lowWaiter=u=>u.lane===LOW.lane&&!u.chest&&!(u.grab>0)&&!u.retreat&&(u.fighting?late&&!!u.at?.neutral:late&&!both||!!u.halt);
 const oathWaiter=u=>!!u.oathHold&&!u.chest&&!(u.grab>0)&&!u.retreat&&!u.fighting&&(!!u.halt||late&&!both);
 return left.every(u=>lowWaiter(u)||oathWaiter(u));
}
