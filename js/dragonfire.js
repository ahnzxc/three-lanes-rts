if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 용의 푸른 불. 겁화, 용의 숨결, 용의 기본 공격이 함께 씀. 모양일 뿐이고 판정에는 영향이 없음
// 불꽃 알갱이를 작은 캔버스(fireCv)에 '열'로 모아 그리고, 바깥으로 흐르는 잡음으로 가장자리를 찢은 뒤, 열을 색(FIRE_RAMP)으로 바꿔 지도 위에 그림
// 알갱이의 자리는 지난 시간으로만 정해지므로 일시정지, 배속, PvP에서 따로 처리할 것이 없음
const FIRE_CELLS=36000,FIRE_PUFFS=84,FIRE_NOISE=128; // 한 번에 계산하는 칸의 최대 수(휴대폰은 절반), 겁화의 알갱이 수, 잡음 그림의 한 변
const fireRamp=stops=>{ // 열 0~255 → 색. stops: [열, 빨강, 초록, 파랑, 불투명도]
 const out=new Uint8ClampedArray(1024);
 for(let v=0,i=0;v<256;v++){while(v>stops[i+1][0])i++;const a=stops[i],b=stops[i+1],t=(v-a[0])/(b[0]-a[0]);for(let c=0;c<4;c++)out[v*4+c]=a[c+1]+(b[c+1]-a[c+1])*t}return out};
const FIRE_RAMP=fireRamp([[0,40,16,120,0],[16,46,20,140,0],[34,52,26,168,190],[74,40,52,226,232],[122,22,104,255,244],[172,44,168,255,250],[212,140,224,255,255],[242,236,250,255,255],[255,255,255,255,255]]); // 용의 푸른 불
// 이어 붙여도 티가 나지 않는 잡음 (0~1)
const fireNoise=(()=>{
 const N=FIRE_NOISE,out=new Float32Array(N*N);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(const[n,w]of[[8,.5],[16,.3],[32,.2]]){const grid=Array.from({length:n*n},rnd),s=n/N,ease=t=>t*t*(3-2*t);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x*s,fy=y*s,x0=fx|0,y0=fy|0,x1=(x0+1)%n,y1=(y0+1)%n,u=ease(fx-x0),v=ease(fy-y0);out[y*N+x]+=w*((grid[y0*n+x0]*(1-u)+grid[y0*n+x1]*u)*(1-v)+(grid[y1*n+x0]*(1-u)+grid[y1*n+x1]*u)*v)}}
 let lo=1,hi=0;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}return out.map(v=>(v-lo)/(hi-lo))})();
const fireCv=document.createElement('canvas'),fireG=fireCv.getContext('2d',{willReadFrequently:true});
const softBlob=(size,stops,cpu)=>{const c=document.createElement('canvas');c.width=c.height=size;const q=c.getContext('2d',{willReadFrequently:!!cpu}),r=q.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);for(const[t,col]of stops)r.addColorStop(t,col);q.fillStyle=r;q.fillRect(0,0,size,size);return c};
const heatBlob=softBlob(64,[[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.72)'],[.7,'rgba(255,255,255,.22)'],[1,'rgba(255,255,255,0)']],true),lightBlob=softBlob(64,[[0,'rgba(60,120,255,1)'],[.5,'rgba(50,90,255,.4)'],[1,'rgba(40,50,220,0)']]),smokeBlob=softBlob(64,[[0,'rgba(46,38,44,1)'],[.5,'rgba(46,38,44,.5)'],[1,'rgba(46,38,44,0)']]);
const stamp=(img,p,r,squash=1)=>g.drawImage(img,p.x-r,p.y-r*squash,r*2,r*2*squash);
// 모아 둔 열(d의 불투명도)을 잡음으로 찢고 색으로 바꿈. ox, oy: 불이 나오는 칸, unit: 한 칸의 크기, 나머지는 flameField와 같음
function fireShade(d,w,h,ox,oy,unit,dir,t,mix,ramp,upward,round){
 const M=FIRE_NOISE-1,N=FIRE_NOISE,turn=round?FIRE_NOISE*2/TAU:40,cos=Math.cos(dir),sin=Math.sin(dir),flow=t*330,rise=t*120;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const heat=d[i+3];if(!heat)continue;
  const dx=x-ox,dy=y-oy,out=upward<1,far=out?Math.sqrt(dx*dx+dy*dy)*unit:0,a=out?Math.atan2(dy*cos-dx*sin,dx*cos+dy*sin):0; // 뿜는 쪽을 기준으로 한 각도와 거리
  const warp=fireNoise[(((upward?dy:y)*unit*.8+rise)&M)*N+((upward?dx:x)*unit*.8&M)]; // 위로 오르는 일렁임
  const lifted=upward?fireNoise[((dx*unit*.95+warp*7+400)&M)*N+((dy*unit*.42+flow*.3+warp*8)&M)]:0,lick=upward>=1?lifted:lifted*upward+(1-upward)*fireNoise[((a*turn+warp*7+400)&M)*N+((far*.2-flow*.27+warp*8+16384)&M)]; // 입에서 바깥으로(upward면 위로) 길게 흐르는 불의 혀
  let v=(heat*1.32-((lick*mix+warp*(1-mix)-.5)*1.9+.5)*255)*(upward||round?1:far<60?1.15-far*.0045:Math.max(.62,.94-far*.001));v=v<0?0:v>255?255:v|0; // 멀어질수록 식어 짙어짐
  const c=v*4;d[i]=ramp[c];d[i+1]=ramp[c+1];d[i+2]=ramp[c+2];d[i+3]=ramp[c+3]}
}
// puffs: 화면 좌표의 알갱이 [{x,y,r(픽셀),a(열 0~1)}], o: 불이 나오는 곳(화면), dir: 뿜는 쪽(화면의 각도), t: 지난 시간(초), flat: 옆에서 보이는 정도(0~1). 위쪽으로 뿜어 불길이 짧게 보이면 줄여, 입 둘레에 별 모양 줄이 생기지 않게 함
// ramp: 색, rise: 바깥 대신 위로 타오르는 정도(0~1), ring: 사방으로 퍼짐(이음매가 없게 함), cells: 계산하는 칸의 최대 수, grain: 불의 혀가 촘촘한 정도 (작은 불일수록 크게)
function flameField(puffs,o,dir,t,flat=1,{ramp=FIRE_RAMP,rise:upward=0,ring:round=false,cells=FIRE_CELLS,grain=1}={}){
 const mix=.3+.44*flat;
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of puffs){x0=Math.min(x0,p.x-p.r);y0=Math.min(y0,p.y-p.r);x1=Math.max(x1,p.x+p.r);y1=Math.max(y1,p.y+p.r)}
 x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(VW,x1);y1=Math.min(VH,y1);if(!(x1-x0>1&&y1-y0>1))return; // 화면 밖은 계산하지 않음
 const cell=Math.max(1,Math.sqrt((x1-x0)*(y1-y0)/(WIDE?cells:cells/2))),w=Math.ceil((x1-x0)/cell),h=Math.ceil((y1-y0)/cell);
 if(fireCv.width<w+2||fireCv.height<h+2){fireCv.width=Math.max(fireCv.width,w+2);fireCv.height=Math.max(fireCv.height,h+2)} // 가장자리의 두 칸은 비워, 지난 그림이 가는 선으로 비치지 않게 함
 fireG.globalCompositeOperation='source-over';fireG.clearRect(0,0,w+2,h+2);fireG.globalCompositeOperation='lighter';
 for(const p of puffs){const r=p.r/cell;fireG.globalAlpha=clamp01(p.a);fireG.drawImage(heatBlob,(p.x-x0)/cell-r,(p.y-y0)/cell-r,r*2,r*2)}
 fireG.globalAlpha=1;const img=fireG.getImageData(0,0,w,h);fireShade(img.data,w,h,(o.x-x0)/cell,(o.y-y0)/cell,cell/fxPx*grain,dir,t,mix,ramp,upward,round);
 fireG.putImageData(img,0,0);g.imageSmoothingEnabled=true;g.drawImage(fireCv,0,0,w,h,x0,y0,w*cell,h*cell);
}
// 불티: 짧은 빛줄기. a에서 b로 움직이는 중
function fireSpark(a,b,w,[outer,inner]=['#2f6bff','#e2f4ff']){g.lineCap='round';for(const[k,col]of[[2.2,outer],[1,inner]]){g.strokeStyle=col;g.lineWidth=Math.max(.6,w*k*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}g.lineCap='butt'}
// 용의 입의 자리(게임 좌표와 높이). m: 용의 모형. 없으면 어림한 자리
const mouthV=new T.Vector3();
function mouthOf(m,x,y,a,h){
 const jaw=m&&m.userData.jaw;if(!jaw)return{x:x+Math.cos(a)*62,y:y+Math.sin(a)*62,h};
 jaw.updateWorldMatrix(true,false);mouthV.set(0,.06,.62).applyMatrix4(jaw.matrixWorld);return{x:mouthV.x*50+HALF,y:mouthV.z*50+HALF,h:mouthV.y*50};
}
const rnd01=(i,n)=>{const v=Math.sin(i*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)};
// 겁화: 입에서 뿜어져 원뿔을 따라 퍼지는 푸른 불. 끝이 닿는 때와 범위는 판정(f.r, arc)에 맞춤
SKILL_FX.inferno=f=>{
 const age=fxAge(f),k=clamp01(age/f.full),a=Math.atan2(f.ty-f.y,f.tx-f.x),arc=UNITS.wyrm.skill.inferno.arc,L=f.r,seed=(f.id||1)%97;
 const D=S.dragon,own=D&&dist(D,f)<30?D:S.units.find(u=>u.kind=='wyrm'&&dist(u,f)<30),M=mouthOf(own&&(meshes.get(own)||meshes.get(own.id)),f.x,f.y,a,70),o=up(M.x,M.y,M.h),at=(c,d)=>({x:f.x+Math.cos(c)*d,y:f.y+Math.sin(c)*d});
 const front=easeOut(k*3.4),burn=clamp01((.88-k)*2.6); // front: 불길의 끝이 나아간 정도, burn: 꺼져 가는 정도
 // 그을린 땅과 땅에 비치는 푸른 빛
 for(let i=0;i<26;i++){const v=Math.sqrt((i+.5)/26),q=at(a+(rnd01(i,seed)*2-1)*arc*.86,L*(.2+v*.72)),r=(20+v*22)*fxPx;if(v>front)continue;const p=up(q.x,q.y,1);fade(.3*clamp01((1-k)*3)*clamp01(k*7));stamp(smokeBlob,p,r,.72);fade(.2*burn*clamp01(k*8));stamp(lightBlob,p,r*1.15,.72)}
 // 불길: 0~.52 동안 계속 뿜고, 알갱이 하나는 LIFE 동안 날아가 퍼짐
 const puffs=[],LIFE=.3,STOP=.5;
 for(let i=0;i<FIRE_PUFFS;i++){
  const phase=i/FIRE_PUFFS,n=Math.floor((k-phase*LIFE)/LIFE),born=(n+phase)*LIFE;if(n<0||born>STOP)continue;const t=(k-born)/LIFE,id=i+n*FIRE_PUFFS; // 다 날아간 알갱이는 다시 입에서 나옴
  const w=((id*.618+seed*.1)%1)*2-1,c=a+w*arc*.9,q=1-(1-t)**1.7,reach=L*(.93+.1*rnd01(id,seed+3))*(1-.05*w*w),e=at(c,reach),x=M.x+(e.x-M.x)*q,y=M.y+(e.y-M.y)*q,h=M.h*(1-q)**1.25+10+t*t*24;
  const p=up(x,y,h);puffs.push({x:p.x,y:p.y,r:(9+q*36)*fxPx,a:(t<.7?1:(1-t)/.3)*(.8-q*.34)})}
 // 땅에 남아 타는 불: 뿜기가 끝난 뒤에도 잠깐 일렁이다 꺼짐
 for(let i=0;i<13;i++){const v=Math.sqrt((i+.6)/13),q=at(a+(((i*.618)%1)*2-1)*arc*.8,L*(.24+v*.66)),lit=clamp01((front-v)*4),out=clamp01((1-k-rnd01(i,seed+5)*.14)*4);if(!lit||!out)continue;
  for(let n=-1;n<2;n++){const tall=(n?.55+.5*rnd01(i*3+n,seed+8):1.25)*out*(1+.25*Math.sin(age*13+i*2+n*2.1)),s=(n?14:18)*(.6+.4*out)*fxPx,x=q.x+n*9,lean=Math.sin(age*8+i+n)*5; // 불길 하나는 높이가 다른 혀 세 갈래
   for(let j=0;j<4;j++){const p=up(x+lean*j*j*.14,q.y+(n?2:0),3+j*17*tall);puffs.push({x:p.x,y:p.y,r:s*(1.12-j*.27),a:lit*Math.min(1,out*1.6)*(.82-j*.1)})}}}
 const q=at(a,L*.6),tip=up(q.x,q.y,10),dir=Math.atan2(tip.y-o.y,tip.x-o.x);
 // 옅은 연기는 불 뒤에
 for(let i=0;i<9;i++){const t=(k-.34-i*.035)/.4;if(t<=0||t>=1)continue;const q=at(a+(rnd01(i,seed+11)*2-1)*arc*.7,L*(.35+rnd01(i,seed+12)*.55));fade(.26*Math.sin(t*Math.PI));stamp(smokeBlob,up(q.x,q.y,20+t*70),(18+t*26)*fxPx)}
 fade(1);if(puffs.length)flameField(puffs,o,dir,age,clamp01(Math.hypot(tip.x-o.x,tip.y-o.y)/(L*.26*fxPx)-.35));
 // 입의 섬광과 튀는 불티
 const jet=clamp01(k*14)*clamp01((STOP+.06-k)*9);if(jet){fade(jet);glow(o,30+4*Math.sin(age*50),'120,190,255',.85);glow(o,13,'255,255,255',1)}
 for(let i=0;i<20;i++){const start=.05+rnd01(i,seed+20)*.5,t=(k-start)/.32;if(t<=0||t>=1)continue;const c=a+(rnd01(i,seed+21)*2-1)*arc*.9,v=.3+rnd01(i,seed+22)*.62,spot=u=>{const q=at(c,L*Math.min(1,v+u*.12));return up(q.x+Math.sin(u*7+i)*5,q.y,14+u*(50+rnd01(i,seed+23)*50))};fade((1-t)*1.6);fireSpark(spot(Math.max(0,t-.07)),spot(t),1.1)}
};
// 용의 숨결: 길을 따라 나는 용이 앞쪽 아래로 뿜는 푸른 불
function drawFlight(f,now){
 setFxPx(f);g.save();const dx=f.dx||0,dy=f.dy||0,a=Math.atan2(dy,dx),M=mouthOf(meshes.get('flight'+f.id),f.x,f.y,a,FLIGHT_H*50+45),o=up(M.x,M.y,M.h),t=now*.09,puffs=[],n=56;
 for(let i=0;i<n;i++){const s=t*3+i/n,q=s%1,id=i+Math.floor(s)*n,w=(rnd01(id,3)*2-1)*(10+q*52),d=q*150;const p=up(M.x+dx*d-dy*w,M.y+dy*d+dx*w,M.h*(1-q)**1.2+8);
  puffs.push({x:p.x,y:p.y,r:(9+q*36)*fxPx,a:(q<.6?1:(1-q)/.4)*(1-q*.45)})}
 const e=up(M.x+dx*110,M.y+dy*110,8);fade(.55);stamp(lightBlob,e,80*fxPx,.7);fade(1);flameField(puffs,o,Math.atan2(e.y-o.y,e.x-o.x),t);glow(o,26,'120,190,255',.85);glow(o,11,'255,255,255',1);g.restore();
}
// 기본 공격과 맞은 곳의 불꽃. 소리는 불과 같음
SHOTS.bluefire={rgb:'50,110,255',col:'#3f8dff',r:7};
function fireHit(p,d,s,k,f,rgb,ramp){
 glow(p,24*s,rgb,.8*(1-k));const n=8,e=easeOut(k*1.8);
 for(let i=0;i<n;i++){const a=d+(spray(f,i)-.5)*3.6,q=off(p,a,(3+15*spray(f,i+11)*e)*s);q.y-=k*(10+spray(f,i+5)*14)*s*fxPx;const h=(1-k)*(20+spray(f,i+3)*17)*s*fxPx;q.y+=h*.25;burnAt(q,Math.max(.1,h),k*.6+spray(f,i+20),ramp)}
}
WEAPON_FX.bluefire=(p,d,s,k,f)=>fireHit(p,d,s,k,f,'50,100,255',FIRE_RAMP);
WEAPON_SOUNDS.bluefire=WEAPON_SOUNDS.fire;SHOT_SOUNDS.bluefire=SHOT_SOUNDS.fire;
