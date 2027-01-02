if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 매 프레임: 게임 객체와 3D 모델 맞추기
const meshes=new Map();let seen,dragMesh=null,dragType=null;
function model(key,make,x,y){let m=meshes.get(key);if(!m){m=make();meshes.set(key,m);scene.add(m)}seen.add(key);m.position.set((x-HALF)/50,.1,(y-HALF)/50);return m}
const faceTo=(m,fx,fy,tx,ty)=>{m.rotation.y=Math.atan2(tx-fx,ty-fy)};
// 헤카테 u를 p에 놓으면 다른 길에 나올 몸을 희미한 모형으로 보여 줌 (내 화면만). key: 모형을 구분하는 글
function drawTrio(u,l,p,key){
 if(!UNITS[u.kind]?.trio||l===null||!laneOpen(l))return;
 for(const q of trioSpots(0,{lane:l,x:p.x,y:p.y})){if(q.lane===l)continue;const m=model(key+q.lane,()=>make(u.kind,0,true),q.x,q.y);sizeUnit(m,u.kind,0,{...u,lane:q.lane});faceTo(m,q.x,q.y,HI,LO);ring(q.x,q.y,20,'#d9a8ff','#8a3cff33')}
}
const ghosts=new WeakMap(),veils=new WeakMap();
// 사냥감: 발밑에서 조여드는 과녁
function drawPrey(u,now){
 const R=u.r+9+2*Math.sin(now*.4);ring(u.x,u.y,R,'#ffb35c','#ff7a2e33');g.strokeStyle='#ffe0a8';g.lineWidth=WIDE?3:1.5;
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,p=scr(u.x+Math.cos(a)*(R-5),u.y+Math.sin(a)*(R-5),.15),q=scr(u.x+Math.cos(a)*(R+6),u.y+Math.sin(a)*(R+6),.15);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
}
// 야생 비늘갉이와 길들인 새끼 용의 움직임. chew: 싸우지 않을 때 비늘을 갉는지. now는 1초에 약 11
function gnawPose(b,m,now,cd,walk,fight,chew=0){
 const f=S.fx.find(f=>f.tail&&f.tail===b.id),blow=Math.max(0,b.cd-cd+.3)/.3;
 poseGnawer(m,paused?0:now/11,{walk,chew:fight||walk?0:chew,sweep:f?Math.max(.001,1-f.life/f.full):0,bite:f||!fight?0:blow>0?.5+(1-blow)*.5:b.cd<.3?.45*(1-Math.max(0,b.cd)/.3)+.001:0});
}
function whelpPose(u,m,now,cd,walk,fight){
 const f=S.fx.find(f=>f.tail&&f.tail===u.id),blow=Math.max(0,u.cd-cd+.3)/.3;
 poseWhelp(m,paused?0:now/11,{walk,breath:f?Math.max(.001,1-f.life/f.full):0,bite:f||!fight?0:blow>0?.5+(1-blow)*.5:u.cd<.3?.45*(1-Math.max(0,u.cd)/.3)+.001:0});
}
// 꼬리가 지나가는 자리: 앞쪽 반원을 훑는 흙먼지 (야생 비늘갉이)
function drawTail(f){
 const k=1-f.life/f.full,a=Math.atan2(f.ty-f.y,f.tx-f.x),n=14,end=-Math.PI/2+Math.PI*Math.min(1,k*1.5);g.globalAlpha=Math.max(0,1-k*k)*.8;g.lineCap='round';
 for(let i=0;i<n;i++){const t=-Math.PI/2+(end+Math.PI/2)*i/n,p=scr(f.x+Math.cos(a+t)*f.r,f.y+Math.sin(a+t)*f.r,.2),q=scr(f.x+Math.cos(a+t+(end+Math.PI/2)/n)*f.r,f.y+Math.sin(a+t+(end+Math.PI/2)/n)*f.r,.2);g.strokeStyle=i%3?'#e8d3a2':'#b79bff';g.lineWidth=(1+i/n*7)*(WIDE?1:.5);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
 g.globalAlpha=1;g.lineCap='butt';
}
const headOf=u=>u.kind=='wyrm'?2.75:u.kind=='bahamut'?2.85:u.kind=='gnawer'?2.4*whelpSize():(HEAD[u.kind]-liftOf(u.kind)+(airUnit(u)?AIR_H:0))*unitSize(); // 체력 막대 높이
// 본부 아래의 방벽 표시: 이번 턴에 받은 피해와 지금 넘기면 공격한 쪽이 벌 골드. 발동했으면 줄어드는 비율
const aegisLines=P=>!aegisOn()?[]:[P.wall>=AEGIS.cap?['방벽 발동 -'+Math.round(100-100*AEGIS.left)+'%','#8fd0ff']:[`방벽 ${Math.floor(P.wall)}/${AEGIS.cap} · ${aegisGold()}G`,'#a9d4ff']];
function text(t,x,y,size=12,col='#fff'){if(WIDE)size*=1.35;g.fillStyle=col;g.font='bold '+size+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
function circle(c,x,y,r){const n=WIDE?72:24;c.beginPath();for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,p=scr(x+Math.cos(a)*r,y+Math.sin(a)*r,.15);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}}
function ring(x,y,r,stroke,fill){circle(g,x,y,r);
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2.5;g.stroke()}}
// 화염 장벽의 네모 범위. k는 크기 배수, spot은 길 방향(-1~1)과 너비 방향(-1~1)의 위치
const stripAt=(z,a,b)=>{const{half}=SPELLS.firewall,wide=fireWide(z);return{x:z.x+z.dir.x*half*a-z.dir.y*wide*b,y:z.y+z.dir.y*half*a+z.dir.x*wide*b}};
function strip(z,k,stroke,fill){g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>{const q=stripAt(z,a*k,b*k),p=scr(q.x,q.y,.1);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2.5;g.stroke()}}
function hpbar(o,h,w){const p=scr(o.x,o.y,h),k=mk,t=WIDE?7:4;w*=k;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y,w,t);
 const sh=o.shield>0?o.shield:0,all=Math.max(o.max,o.hp+sh),a=w*Math.max(0,o.hp/all);g.fillStyle=o.neutral?'#c58bff':COL[o.side];g.fillRect(p.x-w/2,p.y,a,t);
 if(sh){g.fillStyle='#e8f6ff';g.fillRect(p.x-w/2+a,p.y,w*sh/all,t)}} // 방어막은 체력 뒤에 흰색으로 이어 붙임
// 휠윈드: 닿는 범위와, 유닛을 따라다니며 도는 칼바람 세 줄기 (꼬리로 갈수록 가늘고 흐려짐)
function drawWhirl(u,now){
 const R=u.r+SPELLS.whirl.reach,turn=paused?0:now*1.4,s=WIDE?1:.5;ring(u.x,u.y,R,SPELLS.whirl.line+'99',SPELLS.whirl.fill);g.lineCap='round';
 for(const[d,col,w]of[[.92,'#ffffff',9],[.66,'#ffd27a',7],[.4,'#dfe6ee',5]])for(let i=0;i<3;i++)for(let k=0;k<8;k++){
  const a=turn*(1.3-d*.4)+i*2.09-k*.16,p=scr(u.x+Math.cos(a)*R*d,u.y+Math.sin(a)*R*d,.5),q=scr(u.x+Math.cos(a-.16)*R*d,u.y+Math.sin(a-.16)*R*d,.5);
  g.globalAlpha=.9*(1-k/8);g.strokeStyle=col;g.lineWidth=w*(1-k/9)*s;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
 g.globalAlpha=1;g.lineCap='butt';
}
// 장인 아이템 아이콘을 지도 위에 그림 (icons.js의 SVG를 그림으로 바꿔 씀)
const gearImg={};
function gearIcon(k,x,y,s){
 let m=gearImg[k];if(!m){m=gearImg[k]=new Image();m.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 32 32">${ICONS[k]}</svg>`)}
 g.fillStyle='#14181fd9';g.strokeStyle='#f2c14e';g.lineWidth=1.5;g.beginPath();g.arc(x,y,s*.62,0,7);g.fill();g.stroke();if(m.complete&&m.naturalWidth)g.drawImage(m,x-s/2,y-s/2,s,s);
}
// 시간 가속: 발밑에서 빠르게 도는 시계
function drawHaste(u,now){
 const R=u.r+12;ring(u.x,u.y,R,SPELLS.haste.line,SPELLS.haste.fill);g.lineCap='round';
 const at=(a,d)=>scr(u.x+Math.sin(a)*d,u.y-Math.cos(a)*d,.15),line=(p,q,w,col)=>{g.strokeStyle=col;g.lineWidth=w*(WIDE?1:.5);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()};
 for(let i=0;i<12;i++)line(at(i*Math.PI/6,R*.82),at(i*Math.PI/6,R),2.5,'#f1eaff');
 line(at(0,0),at(now*.9,R*.8),3,'#ffffff');line(at(0,0),at(now*.075,R*.55),4,'#ffe08a');g.lineCap='butt';
}
// 빗자루는 타고 있는 모습이 보이므로 아이콘을 그리지 않음
function drawGear(u){const list=u.items.filter(o=>!ITEMS[o.kind].air),p=scr(u.x,u.y),s=(WIDE?15:10)*Math.max(.7,Math.min(1.5,mk)),n=list.length;list.forEach((o,i)=>gearIcon(o.kind,p.x+(i-(n-1)/2)*s*1.35,p.y+s*1.1,s))}
// 안개: 지도를 어둡게 덮고 시야만큼 구멍을 냄
const fogCv=document.createElement('canvas'),fg=fogCv.getContext('2d');
function drawFog(list){
 if(fogCv.width!=cv.width||fogCv.height!=cv.height){fogCv.width=cv.width;fogCv.height=cv.height}
 const d=cv.width/VW;fg.setTransform(d,0,0,d,0,0);fg.clearRect(0,0,VW,VH);
 fg.globalCompositeOperation='source-over';fg.fillStyle='#0a101ca8';fg.beginPath();
 if(WIDE)fg.fillRect(0,0,VW,VH);else{
 [[-15,-15],[MAP+15,-15],[MAP+15,MAP+15],[-15,MAP+15]].forEach(([x,y],i)=>{const p=scr(x,y);i?fg.lineTo(p.x,p.y):fg.moveTo(p.x,p.y)});fg.fill()}
 fg.globalCompositeOperation='destination-out';fg.fillStyle='#000';
 for(const e of list){circle(fg,e.x,e.y,e.v);fg.fill()}
 g.drawImage(fogCv,0,0,VW,VH);
}
// 작은 불꽃 n개. (x,y)는 게임 좌표, h는 높이, s는 크기 배수, gap은 불꽃 사이의 거리
// 시련의 토성: 행성에서 빛 고리가 퍼지며, 불타는 운석이 하늘로 솟구침
function drawRise(f){
 const k=1-Math.max(0,f.life/f.rise),s=WIDE?1:.5,h0=2.2*buildingSize('saturn'),at=q=>scr(f.x,f.y,h0+q*q*14),o=scr(f.x,f.y,h0);g.lineCap='round';
 for(const d of[0,.25]){const q=k-d;if(q<=0)continue;g.globalAlpha=Math.max(0,1-q)*.9;g.strokeStyle=d?'#ff9d2e':'#fff3b0';g.lineWidth=4*s;g.beginPath();g.ellipse(o.x,o.y,(14+q*46)*s,(6+q*20)*s,0,0,7);g.stroke()} // 토성의 고리처럼 퍼지는 빛
 for(let i=11;i>=0;i--){const q=k-i*.04;if(q<=0)continue;const p=at(q);g.globalAlpha=(1-i/12)*.85;g.fillStyle=i>7?'#8f7a5a':i>3?'#ff9d2e':'#ffe08a';g.beginPath();g.arc(p.x,p.y,(13-i*.8)*s,0,7);g.fill()}
 const p=at(k);g.globalAlpha=1;for(const[r,col]of[[13,'#2a2430'],[10.5,'#8a7762'],[5,'#fff3b0']]){g.fillStyle=col;g.beginPath();g.arc(p.x,p.y,r*s,0,7);g.fill()}g.lineCap='butt';
}
// 운석이 본부에 부딪힘: 번쩍이는 빛, 퍼지는 충격파, 튀어 오르는 돌조각과 먼지
function drawCrash(f){
 const k=1-Math.max(0,f.life/f.crash),s=WIDE?1:.5,c=scr(f.x,f.y,1.6);g.globalAlpha=1-k;
 ring(f.x,f.y,30+k*80,'#ffb35c','#ff7a2e44');
 for(let i=0;i<8;i++){const a=i*.785+.3,d=(18+k*52)*s;g.globalAlpha=(1-k)*.55;g.fillStyle=i%2?'#a08a6c':'#c9b48e';g.beginPath();g.arc(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d*.55,(10+k*14)*s,0,7);g.fill()}
 g.globalAlpha=1-k*k;for(let i=0;i<12;i++){const a=i*.5236+.2,d=(20+i%4*14)*k*2*s,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d*.5-(60+i%3*25)*(k-k*k*1.3)*2*s,r=(6-i%3)*s;g.fillStyle=i%3?'#6b5a4c':'#ffb35c';g.fillRect(x-r,y-r,r*2,r*2)}
 if(k<.35){g.globalAlpha=1-k/.35;g.fillStyle='#fff3b0';g.beginPath();g.arc(c.x,c.y,(24+k*70)*s,0,7);g.fill()}g.globalAlpha=1;
}
// 시련의 토성: 적 본부로 비스듬히 떨어지는 운석과 불꼬리 (처음 시점에서도 0.5초 내내 화면 안에 보이는 높이)
function drawStone(f){
 const k=Math.max(0,f.life/f.stone),at=q=>scr(f.x+q*190,f.y,1.6+q*2.8),s=WIDE?1:.5;
 for(let i=9;i>=0;i--){const p=at(k+i*.035);g.globalAlpha=(1-i/10)*.8;g.fillStyle=i>5?'#8f7a5a':i>2?'#e0a24a':'#ffd98a';g.beginPath();g.arc(p.x,p.y,(20-i*1.3)*s,0,7);g.fill()}
 const p=at(k);g.globalAlpha=1;for(const[r,dx,col]of[[20,0,'#2a2430'],[17,0,'#8a7762'],[7,-5,'#b8a283'],[4,7,'#5f5146']]){g.fillStyle=col;g.beginPath();g.arc(p.x+dx*s,p.y+dx*.6*s,r*s,0,7);g.fill()}
}
// 땅에 비치는 과녁: 포탄이 가까워질수록 좁아지는 고리. k: 떨어진 정도(0에서 1)
function drawMarkSpot(x,y,r,k,col){ring(x,y,r,col,col+'2a');ring(x,y,r*(1.15-k),col)}
// 포탄 하나와 뒤로 이어지는 연기. at(q): q만큼 날아간 곳의 화면 좌표
function drawBall(at,k,r,col='#b8b2aa'){
 for(let i=8;i>0;i--){const q=k-i*.03;if(q<0)continue;const p=at(q);g.globalAlpha=(1-i/9)*.55;g.fillStyle=i<3?'#ffb35c':col;g.beginPath();g.arc(p.x,p.y,r*(1.1-i*.07),0,7);g.fill()}
 const p=at(k);g.globalAlpha=1;for(const[m,d,c]of[[1,0,'#14171e'],[.82,0,'#3a3f4b'],[.3,-.3,'#aab4c3']]){g.fillStyle=c;g.beginPath();g.arc(p.x+d*r,p.y+d*r,r*m,0,7);g.fill()}
}
// 공성탑: 탑 꼭대기에서 높이 솟았다가 한 줄로 떨어지는 포탄
function drawLob(f){
 const k=1-Math.max(0,f.life/f.lob),s=WIDE?1:.5,h0=HEAD.siegetower*unitSize()*.75,at=q=>scr(f.tx+(f.x-f.tx)*q,f.ty+(f.y-f.ty)*q,h0*(1-q)+Math.sin(q*Math.PI)*4.2);
 drawMarkSpot(f.x,f.y,f.r,k,f.side?'#ff8a6a':'#ffd27a');
 if(k<.25&&f.n===1){const p=at(0);g.globalAlpha=1-k*4;for(let i=0;i<7;i++){const a=i*.9,d=(6+k*90)*s;g.fillStyle=i%2?'#d8d2c4':'#ffcf7a';g.beginPath();g.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.6,(9-i*.5)*s,0,7);g.fill()}g.globalAlpha=1} // 포구의 연기
 drawBall(at,k,7.5*s);
}
// 천둥포: 포구의 불길과 연기, 하늘로 솟는 포탄
function drawMuzzle(f){
 const k=1-Math.max(0,f.life/f.muzzle),s=WIDE?1:.5,h=2.3*buildingSize('bombard'),o=scr(f.x+Math.cos(f.a)*30,f.y+Math.sin(f.a)*30,h);
 ring(f.x,f.y,24+k*46,'#ffe9b8'+(k<.6?'99':'33'));
 for(let i=0;i<10;i++){const a=i*.63+.3,d=(8+k*46*(.6+i%3*.3))*s;g.globalAlpha=(1-k)*.75;g.fillStyle=i%2?'#e4ded2':'#b8b2aa';g.beginPath();g.arc(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d*.6-k*22*s,(8+k*13)*s,0,7);g.fill()}
 if(k<.3){g.globalAlpha=1-k/.3;for(const[r,c]of[[30,'#ff9d2e'],[19,'#ffe08a'],[9,'#ffffff']]){g.fillStyle=c;g.beginPath();g.arc(o.x,o.y,r*s*(.6+k*2),0,7);g.fill()}}
 if(k<.7)drawBall(q=>scr(f.x+Math.cos(f.a)*(30+q*160),f.y+Math.sin(f.a)*(30+q*160),h+q*13),k/.7,10*s);g.globalAlpha=1;
}
// 천둥포의 포탄이 하늘에서 떨어짐
function drawDrop(f){
 const k=1-Math.max(0,f.life/f.drop),s=WIDE?1:.5;drawMarkSpot(f.x,f.y,f.r||75,k,f.side?'#ff7a5c':'#ffb03a');
 if(k>.35)drawBall(q=>scr(f.x-(1-q)*60,f.y,(1-q)*7),(k-.35)/.65,11*s);g.globalAlpha=1;
}
const PEAK=()=>WIDE?5:11; // 과열 포격의 포탄이 솟는 높이. 넓은 화면은 카메라가 가까워 더 높으면 화면 밖으로 나가 버림
// 공성탑의 과열 포격: 건물 바로 위에서 수직으로 떨어지는 달아오른 포탄. 솟는 동안(skillfx.js의 overheat)에는 과녁만 보임
function drawPlunge(f){
 const s=WIDE?1:.5,k=1-Math.max(0,f.life/f.plunge);drawMarkSpot(f.x,f.y,f.r,1-Math.max(0,f.life/f.full),f.side?'#ff6a4a':'#ff9d2e');
 if(k>0)drawBall(q=>scr(f.x,f.y,.4+(1-q*q)*PEAK()),k,10*s,'#ff7a3a');g.globalAlpha=1;
}
// 천둥포의 락온: 본부 위에서 조여드는 조준선. mine: 내가 건 것인지. k: 락온이 걸리는 중이면 진행 정도(0~1), 걸렸으면 1
function drawLock(b,mine,k,now){
 const on=k>=1,s=(WIDE?1:.5)*Math.max(.8,Math.min(1.4,mk)),p=scr(b.x,b.y,2.2),col=mine?'#ffb03a':'#ff4a3a';g.save();g.lineCap='round';
 if(!on){g.globalAlpha=.55;g.strokeStyle='#ffe9b8';g.lineWidth=2.5*s;g.beginPath();g.arc(p.x,p.y,30*s,-Math.PI/2,-Math.PI/2+k*Math.PI*2);g.stroke();g.restore();return}
 ring(b.x,b.y,b.r+26,col,col+'22');const beat=1+.06*Math.sin(now*.6),turn=now*.06,r=44*s*beat;
 for(const[c,w]of[['#10151dcc',7],[col,3.5]]){g.strokeStyle=c;g.lineWidth=w*s;
  for(let i=0;i<4;i++){const a=turn+i*Math.PI/2;g.beginPath();g.arc(p.x,p.y,r,a+.25,a+1.32);g.stroke()}
  for(let i=0;i<4;i++){const a=i*Math.PI/2,x=Math.cos(a),y=Math.sin(a);g.beginPath();g.moveTo(p.x+x*r*.55,p.y+y*r*.55);g.lineTo(p.x+x*r*1.3,p.y+y*r*1.3);g.stroke()}}
 g.fillStyle=col;g.beginPath();g.arc(p.x,p.y,4*s,0,7);g.fill();g.restore();
}
function blaze(o,s,now,n=5,gap=9){for(let i=0;i<n;i++)burnAt(scr(o.x+(i-(n-1)/2)*gap,o.y+i%2*gap,(.7+i%3*.4)*s),(WIDE?34:17)*(.8+i*.37%.4),flameTime(now)/BURN_LOOP+i*.37+(o.id||0)*.29)} // 화상 (flamefx.js)
// 점화에 걸린 유닛: 무기(팔)를 따라 붙은 불꽃
const armBox=new T.Box3();
function drawIgnite(u,m,now){
 armBox.setFromObject(m.userData.arm);if(armBox.isEmpty())armBox.setFromObject(m);const{min,max}=armBox;
 for(let i=0;i<4;i++){const q=new T.Vector3((min.x+max.x)/2,min.y+(max.y-min.y)*(.4+i*.2),(min.z+max.z)/2).project(cam);
  burnAt({x:(q.x+1)/2*VW,y:(1-q.y)/2*VH},(WIDE?30:15)*Math.max(.7,Math.min(1.5,mk))*(1.15-i*.12),flameTime(now)/BURN_LOOP+i*.29+(u.id||0)*.31)} // flamefx.js
}
// 눈보라: 소용돌이치며 내려오는 눈송이
function drawSnow(z,now){
 g.strokeStyle='#ffffffdd';g.lineWidth=WIDE?2:1;const s=(WIDE?6:3)*Math.max(.6,Math.min(1.5,mk));
 for(let i=0;i<36;i++){const a=i*2.4+now*.07,d=z.r*Math.sqrt((i+.5)/36),p=scr(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,(1-(now*.035+i*.37)%1)*1.3),r=s*(.6+i%3*.3);
  g.beginPath();for(let k=0;k<3;k++){const w=k*1.047+i+now*.05,x=Math.cos(w)*r,y=Math.sin(w)*r;g.moveTo(p.x-x,p.y-y);g.lineTo(p.x+x,p.y+y)}g.stroke()}
}
// 명왕신의 별똥별: 범위 안의 여기저기에 비스듬히 떨어져 작은 빛을 남김. 모양일 뿐이고, 피해는 범위 안의 모든 적이 받음
function drawStars(u,now){
 const R0=UNITS[u.kind].star.r,s=(WIDE?1:.45)*Math.max(.6,Math.min(1.5,mk)),n=16;ring(u.x,u.y,R0,'#b9a8ff','#5a3cff22');g.lineCap='round';
 for(let i=0;i<n;i++){const t=now*.11+i*.618,k=t%1,h=(Math.floor(t)*7+i)*2.4,d=R0*Math.sqrt(.16+.84*(i+.5)/n),x=u.x+Math.cos(h)*d,y=u.y+Math.sin(h)*d,col=['#ffffff','#ffe9a0','#b9d4ff'][i%3];
  if(k<.7){const q=1-k/.7,a=scr(x+q*70,y,.1+q*2.6),b=scr(x+(q+.3)*70,y,.1+(q+.3)*2.6);
   for(const[w,c,al]of[[9,'#8f7bff',.35],[4,col,.8]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w*s;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(a.x,a.y);g.stroke()}
   g.globalAlpha=1;g.fillStyle='#ffffff';g.beginPath();g.arc(a.x,a.y,4.5*s,0,7);g.fill()}
  else{const q=(k-.7)/.3;g.globalAlpha=1-q;ring(x,y,6+q*20,col,'#b9a8ff66');const p=scr(x,y,.1),r=(1-q)*13*s;g.fillStyle='#ffffff';g.beginPath();for(let j=0;j<8;j++){const w=j*Math.PI/4,e=j%2?r*.3:r;g.lineTo(p.x+Math.cos(w)*e,p.y+Math.sin(w)*e)}g.fill()}}
 g.globalAlpha=1;g.lineCap='butt';
}
// 기름 웅덩이: 길 위에 깔리는 검고 번들거리는 3D 원판 (무늬는 한 번만 만들어 함께 씀)
let oilMat=null;
function makeOil(){
 if(!oilMat){const N=192,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),spot=(a,d,r,col)=>{const px=N/2+Math.cos(a)*d*N/2,py=N/2+Math.sin(a)*d*N/2,q=x.createRadialGradient(px,py,0,px,py,r*N/2);q.addColorStop(0,col);q.addColorStop(.75,col);q.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=q;x.fillRect(0,0,N,N)};
  for(let i=0;i<13;i++)spot(i*2.4,.62*Math.sqrt((i+.5)/13)+(i%2)*.06,.33,'#1d1711e6'); // 가장자리가 울퉁불퉁한 웅덩이
  x.globalCompositeOperation='source-atop';[['#6a4fb8',.5,.5,.3],['#2f8f8a',2.3,.45,.26],['#b08a3e',4.1,.5,.28],['#8a3f78',5.4,.3,.2]].forEach(([col,a,d,r])=>spot(a,d,r,col+'55'));
  x.lineWidth=4;x.lineCap='round';x.strokeStyle='#e8d9b888';for(const[a,d,l]of[[3.7,.55,.7],[4.3,.32,.5],[.6,.6,.4]]){x.beginPath();x.arc(N/2,N/2,d*N/2,a,a+l);x.stroke()}
  oilMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})}
 const g3=new T.Group(),m=new T.Mesh(new T.CircleGeometry(1.12,48).rotateX(-Math.PI/2),oilMat);m.position.y=.012;g3.add(m);return g3;
}
function drawOil(z){const k=Math.max(.05,Math.min(1,z.t/.5,(SPELLS.oil.time-z.t)/.25+.3)),r=z.r*k,m=model('oil'+[z.side,z.x,z.y],makeOil,z.x,z.y);m.scale.set(r/50,1,r/50);ring(z.x,z.y,r,z.side?'#ff9d8a':SPELLS.oil.line)}
// 전장 용광로의 용암 웅덩이: 길 위에 깔리는 3D 원판(유닛의 발밑). 식은 검은 껍질 사이로 끓는 용암이 비치는 무늬를 한 번만 만들어 함께 씀
let lavaMat=null,lavaDisc=null;
function makeLava(){
 if(!lavaMat){const N=192,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),p=[...Array(34)].map((_,i)=>{const a=i*2.4,d=N*.52*Math.sqrt((i+.5)/34);return[N/2+Math.cos(a)*d+Math.sin(i*7)*6,N/2+Math.sin(a)*d+Math.cos(i*5)*6]});
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=1e9,b=1e9;for(const[u,v]of p){const d=Math.hypot(i-u+Math.sin(j*.13)*3,j-v+Math.sin(i*.11)*3);if(d<a){b=a;a=d}else if(d<b)b=d}
   const k=Math.min(1,(b-a)/15),e=Math.hypot(i-N/2,j-N/2)/(N/2),hot=e>.9?1-(e-.9)*7:1,o=(j*N+i)*4; // k: 0은 갈라진 틈, 1은 껍질의 가운데
   im.data[o]=(255-k*75)*hot;im.data[o+1]=(215-k*185)*hot;im.data[o+2]=(80-k*62)*hot;im.data[o+3]=255}
  x.putImageData(im,0,0);lavaMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c)});lavaDisc=new T.CircleGeometry(1,48).rotateX(-Math.PI/2)}
 const g3=new T.Group(),m=new T.Mesh(lavaDisc,lavaMat);m.position.y=.012;g3.add(m);return g3;
}
function drawLava(z,now){
 const all=BUILDINGS.furnace.pool.time,k=Math.max(.05,Math.min(1,(all-z.t)/.2+.3,z.t/.3)),R0=z.r*k; // 퍼지며 생기고 줄어들며 사라짐
 const m=model('lava'+[z.side,z.x,z.y],makeLava,z.x,z.y);m.scale.set(R0/50,1,R0/50);lavaMat.color.setScalar(.92+.08*Math.sin(now*.5));
 ring(z.x,z.y,R0,'#ffb03a','#ff5a1e22');const s=(WIDE?1:.45)*Math.max(.6,Math.min(1.5,mk));
 const n0=6;for(let i=0;i<n0;i++){ // 끓어오르다 터지는 거품
  const t=now*.09+i*.37,q=t%1,h=(Math.floor(t)*5+i)*2.4,d=R0*.88*Math.sqrt(((Math.floor(t)*5+i)%n0+.5)/n0),p=scr(z.x+Math.cos(h)*d,z.y+Math.sin(h)*d,.12);
  if(q<.7){const r=(2.5+i%3*1.3)*(.3+q)*s;g.fillStyle='#ff8a1e';g.beginPath();g.arc(p.x,p.y-r*.4,r,0,7);g.fill();g.fillStyle='#ffe9a0';g.beginPath();g.arc(p.x-r*.3,p.y-r*.75,r*.35,0,7);g.fill()}
  else{const n=(q-.7)/.3;g.globalAlpha=1-n;g.fillStyle='#ffd65a';for(const a of[-1,0,1]){g.beginPath();g.arc(p.x+a*n*11*s,p.y-(Math.sin(n*3.14)*13+3-Math.abs(a)*3)*s,2.4*s,0,7);g.fill()}g.globalAlpha=1}}
}
// 전장 용광로: 용암이 끓는 솥이 겨눈 적 쪽으로 휙 기울며 용암 덩이를 던짐. since: 던지기 시작한 뒤 지난 시간
const pours=[],TOSS=.16; // TOSS: 덩이가 솥을 떠나는 때
function drawPour(t,m,now){
 const st=BUILDINGS[t.kind],{pot}=m.userData,since=S.phase=='round'&&t.pour?st.cd-t.cd+(isGuest()||paused?0:acc):99,go=st.pool.pour,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 pot.rotation.x=1.05*ease(since/.2)*(1-ease((since-.32)/.5))+(since>5?Math.sin(now*.13+t.x)*.03:0);
 pot.userData.bubbles.forEach((b,i)=>{const q=(now*.06+i*.37)%1;b.position.y=.29+Math.sin(q*Math.PI)*.13;b.scale.setScalar(.35+Math.sin(q*Math.PI)*.9)});
 if(since>TOSS&&since<go+.25)pours.push({t,since,go});
}
// 솥에서 솟아 겨눈 적의 발밑으로 떨어지는 용암 덩이와 불꼬리, 떨어질 때 튀는 용암 방울
function drawToss({t,since,go},now){
 setFxPx(t);g.save();const size=buildingSize(t.kind),{x:tx,y:ty}=t.pour,d=dist(t,t.pour)||1,sx=t.x+(tx-t.x)/d*30*size,sy=t.y+(ty-t.y)/d*30*size,k=(since-TOSS)/(go-TOSS),h0=(POT_Y+.2)*50*size,s=(WIDE?1:1.3);
 if(k<1){const at=q=>{q=Math.max(0,q);return up(sx+(tx-sx)*q,sy+(ty-sy)*q,h0*(1-q)+Math.sin(q*Math.PI)*(26+d*.22))};
  ring(tx,ty,BUILDINGS[t.kind].pool[t.lane===1?'mid':'r']*(1.5-.5*k),'#ffb03a','#ff5a1e33');
  for(let i=9;i>0;i--){const q=k-i*.035;if(q<=0)continue;fade((1-i/10)*.8);dot(at(q),(8.5-i*.7)*s,i>6?'#7a3a28':i>3?'#ff6a1e':'#ffb03a')}
  fade(1);const p=at(k);glow(p,24*s,'255,130,40',.9);dot(p,9*s,'#a83218');dot(p,7.4*s,'#ff6a1e');dot({x:p.x-1.6*fxPx,y:p.y-1.8*fxPx},4*s,'#ffd65a')}
 else{const q=(since-go)/.25;glow(up(tx,ty,4),34*s*(1-q*.4),'255,150,50',1-q);fade(1-q*q);for(let i=0;i<9;i++){const a=i*.698+t.id,r=6+(14+i%3*7)*q;dot(up(tx+Math.cos(a)*r,ty+Math.sin(a)*r,Math.sin(Math.min(1,q)*Math.PI)*(14+i%2*10)),(3.2-1.6*q)*s,i%2?'#ffb03a':'#ff6a1e')}}
 g.restore();
}
// 갈등의 화성: 행성에서 겨눈 적까지 끊어지지 않고 이어지는 광선. 같은 적을 오래 공격할수록 굵고 밝아짐
function drawLaser(t,now){
 let u=t.aim;if(!u.kind){let best=40;for(const o of S.units)if(o.side!==t.side&&dist(o,t.aim)<best){best=dist(o,t.aim);u=o}} // PvP 참가자는 겨눈 곳의 좌표만 받으므로 그곳의 유닛을 찾음
 setFxPx(t);const size=buildingSize(t.kind),{max}=gunOf(t).laser,k=(laserRate(t)-1)/(max-1),d=dist(t,u)||1,x=(u.x-t.x)/d,y=(u.y-t.y)/d,h=17*unitSize()/UNIT_SCALE*(WIDE?1:.8)+(u.kind&&airUnit(u)?AIR_H*50*unitSize():0);
 const bent=S.rifts.find(z=>z.side!==t.side&&z.t>0&&z.left>0&&riftGuards(z,u)),a=scr(t.x+x*24*size,t.y+y*24*size,2.2*size),b=bent?riftEye(bent.x,bent.y):up(u.x,u.y,h),beat=1+.13*Math.sin(now*2.3),w=(1+k*1.1)*beat;g.save();g.lineCap='round';
 for(const[r,col,al]of[[9,'#ff3d1a',.28],[5,'#ff6a2a',.75],[2,'#fff0c8',1]]){fade(al);g.strokeStyle=col;g.lineWidth=Math.max(r>8?3:r>4?1.8:.9,r*w*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 fade(1);for(let i=0;i<4;i++){const q=(now*.09+i/4)%1;glow({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q},(6+4*k)*beat,'255,225,150',.8)} // 광선을 따라 흐르는 빛
 glow(a,(15+7*k)*beat,'255,120,50',.85);glow(b,(14+11*k)*beat,'255,130,50',.8);dot(b,2.4*w,'#fff6dc');g.restore();
}
// 사랑의 금성의 얼음 파동: 바닥을 따라 퍼지는 고리와, 물결을 따라 솟는 얼음 가시
function drawNova(f){
 const k=1-Math.max(0,f.life/f.nova),q=1-(1-k)**2,s=(WIDE?1:.45)*Math.max(.6,Math.min(1.5,mk));g.globalAlpha=1-k*k;
 ring(f.x,f.y,f.r*q,'#dff9ff','#8fe3ff33');ring(f.x,f.y,f.r*q*.8,'#8fe3ffaa');
 for(let i=0;i<28;i++){const a=i*.2244+(i%2)*.06,d=f.r*q*(i%2?.97:.84),p=scr(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,.1),h=(i%2?26:17)*s*Math.sin(Math.min(1,k*1.3+.15)*Math.PI),w=5*s;if(h<=0)continue;
  g.beginPath();g.moveTo(p.x-w,p.y);g.lineTo(p.x+Math.cos(a)*w,p.y-h);g.lineTo(p.x+w,p.y);g.closePath();g.fillStyle=i%2?'#c9f3ff':'#7fd4f7';g.fill();g.strokeStyle='#ffffff';g.lineWidth=1;g.stroke()}
 g.globalAlpha=1;
}
// 밀어당김의 달: 은백색 중력 파동이 사방으로 퍼지며 적을 밀어냄
function drawMoon(f){
 const k=1-Math.max(0,f.life/f.moon),q=1-(1-k)**2;g.globalAlpha=1-k*k;
 ring(f.x,f.y,f.r*q,'#e6efff','#9fc4ff2e');ring(f.x,f.y,f.r*q*.78,'#cfe0ffaa');
 g.globalAlpha=1;
}
// 심해의 조수(초월의 해왕성): 길을 따라 밀려가는 거대한 파도
function drawTide(f,now){
 const v=BUILDINGS.neptune.tide,k=f.side?-1:1,q=point(f.lane,f.s),n=point(f.lane,f.s+k*10);
 const d=dist(q,n)||1,dx=(n.x-q.x)/d,dy=(n.y-q.y)/d,px=-dy,py=dx,hw=v.half*laneK(f.lane),dp=v.depth*.9;
 const p=scr(q.x,q.y,.1),poly=(off,w,col,h=0)=>{
  const c=[scr(q.x+dx*off-px*w,q.y+dy*off-py*w,h),scr(q.x+dx*off+px*w,q.y+dy*off+py*w,h),scr(q.x+(off-dp*.9)*dx+px*w*.92,q.y+(off-dp*.9)*dy+py*w*.92,.05),scr(q.x+(off-dp*.9)*dx-px*w*.92,q.y+(off-dp*.9)*dy-py*w*.92,.05)];
  g.fillStyle=col;g.beginPath();c.forEach((pt,i)=>i?g.lineTo(pt.x,pt.y):g.moveTo(pt.x,pt.y));g.closePath();g.fill();
 };
 poly(-dp*.25,hw*1.04,'#1a5c9e88',.25);
 poly(dp*.2,hw,'#2da8e6cc',.65);
 poly(dp*.55,hw*.96,'#c8f2ffee',.85);
 // 파도 머리 위 하얀 물거품
 g.fillStyle='#ffffffdd';
 for(let i=-3;i<=3;i++){const t=i/3.4,w=hw*t,bob=.12*Math.sin(now*1.5+i*1.7),fp=scr(q.x+dx*dp*.6+px*w,q.y+dy*dp*.6+py*w,.75+bob);g.beginPath();g.arc(fp.x,fp.y,(WIDE?7:4)+(i%2?2:0),0,TAU);g.fill()}
 glow(p,(WIDE?42:22)*laneK(f.lane),'110,210,255',.28);
}
// 소행성 고리('별 헤는 밤' 보상): 행성 건물 둘레를 도는 소행성 3개
function drawRing(t,now){
 const{n,r,spin}=ASTEROID,ph=S.phase=='round'&&!isGuest()?t.ph||0:now/15,s=(WIDE?1:.6)*Math.max(.6,Math.min(1.5,mk));
 ring(t.x,t.y,r,'#9fc4ff55');
 for(let i=0;i<n;i++){
  const a=(ph/spin+i/n)*Math.PI*2,x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r,p=scr(x,y,.45);
  const a0=a-.26,q=scr(t.x+Math.cos(a0)*r,t.y+Math.sin(a0)*r,.45);
  g.strokeStyle='#cfe0ff88';g.lineWidth=3*s;g.lineCap='round';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(p.x,p.y);g.stroke();
  g.fillStyle='#dce6ff';g.strokeStyle='#4e6aa8';g.lineWidth=1.4*s;g.beginPath();g.arc(p.x,p.y,4.6*s,0,Math.PI*2);g.fill();g.stroke();
 }
}
// 수호상(t): 굳어 있으면 받침 위에 서 있고, 깨어나면 눈이 빛나며 받침에서 내려와 걸어감. 빈 받침은 원래 자리에 남음
const PLINTH=.44;
// 걷는 요새: 공용 돌다리 4개(허벅지+정강이 2마디) 부착 및 기동/보행/무너짐 모션
function addFortLegs(m){
 if(m.userData.legs)return m.userData.legs;
 const grp=new T.Group(),mat=new T.MeshLambertMaterial({color:0x8a8f99}),legs=[];
 const offsets=[[-.6,.55],[.6,.55],[-.6,-.55],[.6,-.55]];
 offsets.forEach(([ox,oz],i)=>{
  const hip=new T.Group();hip.position.set(ox,.55,oz);
  const thigh=new T.Mesh(new T.BoxGeometry(.26,.72,.26),mat);thigh.position.y=-.36;hip.add(thigh);
  const knee=new T.Group();knee.position.y=-.7;hip.add(knee);
  const shin=new T.Mesh(new T.BoxGeometry(.22,.74,.22),mat);shin.position.y=-.37;knee.add(shin);
  grp.add(hip);legs.push({hip,knee,diag:i===0||i===3?0:1});
 });
 m.add(grp);m.userData.legs=grp;m.userData.legList=legs;return grp;
}
function poseFort(t,m,now){
 const mc=t.march;if(!mc)return 0;
 const sp=SPELLS.fortress,sc=buildingSize(t.kind),legs=addFortLegs(m);legs.visible=true;
 const riseT=Math.max(0,Math.min(1,(mc.t-sp.shake)/sp.rise));
 const lift=sp.lift*easeOut(riseT);
 if(mc.t<sp.shake){m.position.x+=Math.sin(now*45)*.08;m.position.z+=Math.cos(now*42)*.08}
 legs.rotation.y=Math.atan2(mc.dir.x,mc.dir.y);
 const phase=mc.walk/34*Math.PI*2;
 const bob=mc.stop||riseT<1?0:Math.abs(Math.sin(phase))*.09;
 const sway=mc.stop||riseT<1?0:Math.sin(phase)*.045;
 m.position.y=.1+(lift+bob)*sc;m.rotation.z=sway;
 m.userData.legList.forEach(l=>{const p=phase+(l.diag?Math.PI:0),swing=mc.stop||riseT<1?0:Math.sin(p)*.42;l.hip.rotation.x=-.35*riseT+swing;l.knee.rotation.x=.55*riseT-Math.max(0,swing)*.6});
 return lift;
}
function drawStatue(t,m,now,vis){
 const{fig,plinth,l,r,arm,glow}=m.userData,e=S.p[1-t.side].base,on=!!t.home,to=!on?e:t.aim&&t.aim.hp>0?t.aim:t.home;
 if(dist(t,to)>1)faceTo(m,t.x,t.y,to.x,to.y);
 plinth.visible=!on;glow.visible=on;fig.position.y=PLINTH*(on?1-Math.min(1,dist(t,t.home)/24):1);
 if(on&&(!t.side||vis(t.home))){const p=model('plinth'+t.id,()=>makePlinth(t.side),t.home.x,t.home.y);p.scale.setScalar(buildingSize(t.kind));faceTo(p,t.home.x,t.home.y,e.x,e.y)}
 const step=on&&!t.fighting&&!paused?Math.sin(now*.8):0,blow=t.fighting?Math.max(0,t.cd-BUILDINGS[t.kind].cd+.3)/.3:0;
 l.rotation.x=step*.55;r.rotation.x=-step*.55;fig.position.y+=Math.abs(step)*.07;arm.rotation.x=on?.15+blow*1.5:0;
 if(t.fighting&&!paused)heave(t,m,arm,blow);
}
// 아랫길의 관문: 보이는 아군(그 관문의 진영)이 가까이 오면 창살이 올라감. 모양일 뿐이고, 실제로 막는 것은 lowroad.js의 lowGates
// 짓는 중인 건물: 아래에서부터 올라오고 둘레에 나무 비계가 있음. 설치물은 올라오기만 함
const scaffolds=new WeakMap();
function makeScaffold(){
 const p=[],w='#a9743f',d='#7a5232';for(const x of[-.62,.62])for(const z of[-.62,.62])p.push([cyl(.05,.06,1.7,6),d,x,.85,z]);
 for(const y of[.6,1.35])for(const s of[-.62,.62])p.push([box(1.4,.07,.09),w,0,y,s],[box(.09,.07,1.4),w,s,y+.08,0]);
 return build(p);
}
function drawBuild(t,m){
 const s=buildingSize(t.kind);m.scale.y=s*(.2+.8*Math.min(1,t.hp/t.max));if(t.dir)return;
 if(!scaffolds.has(t))scaffolds.set(t,{});model(scaffolds.get(t),makeScaffold,t.x,t.y).scale.setScalar(s);
}
function drawGates(vis){GATES.forEach((q,i)=>{const open=S.units.some(u=>u.side===q.side&&u.lane===LOW.lane&&dist(u,q)<90&&(!u.side||vis(u))),bars=lowGates3d[i].children[1],to=open?1.05:0;bars.position.y+=(to-bars.position.y)*.12})}
const outTextOf=side=>`외곽 +${Math.round(100*outK(side)-100)}%`;
const OUT_TEXT=`외곽 +${Math.round(100*OUTSKIRT.k-100)}%`;
const showOut=h=>!!h&&(earner(h.type)||h.type=='mercury'&&(h.item?.as?earner(h.item.as):S.p[0].towers.some(o=>built(o)&&earner(o.kind)&&MIMIC_LIST.includes(o.kind))));
// 심판의 십자가 범위 (z: game.js의 crossAt)
function crossLine(z,stroke,fill){
 const{r,half:h,wide:w}=SPELLS.judgment;g.beginPath();
 [[-r,-h],[-h,-h],[-h,-w],[h,-w],[h,-h],[r,-h],[r,h],[h,h],[h,w],[-h,w],[-h,h],[-r,h]].forEach(([a,b],i)=>{const p=scr(z.x+z.dir.x*a-z.dir.y*b,z.y+z.dir.y*a+z.dir.x*b,.1);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});
 g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=WIDE?3:1.5;g.stroke()}
}
function draw(){
 const mine=eyes(0),vis=o=>seenBy(mine,o);
 drawGates(vis);gatherJolts();seen=new Set();g.clearRect(0,0,VW,VH);drawFog(mine);
 const team=picks(),holding=(fixed(drag||sel)?null:drag||sel)||(team.length?{type:team[0].kind}:null),now=performance.now()/90,low=laneOpen(2);
 const hb=holding&&BUILDINGS[holding.type];
 cells.forEach((c,l)=>c.visible=!!(hb&&!hb.wall)&&laneOpen(l));wallZones.forEach((z,l)=>z.visible=!!(hb&&hb.wall)&&laneOpen(l));lowZones.forEach(z=>z.visible=low);
 if(showOut(holding))ring(S.p[0].base.x,S.p[0].base.y,OUTSKIRT.r,'#f2c14e'); // 외곽 효과: 이 원 밖에 놓으면 매 턴 효과가 늘어남
 zoneMat[0].opacity=holding&&UNITS[holding.type]?.55:.3;
 // 길목 거점: 내가 알고 있는 주인의 색으로 표시
 POSTS.forEach((q,i)=>{const o=S.posts[i].known[0];postFlags[i].forEach((m,k)=>{m.visible=k==(o===null?0:o+1);m.scale.setScalar(WIDE?.7:1)});
  ring(q.x,q.y,34,o===null?'#e8ecf2':COL[o],o===null?'#ffffff22':COL[o]+'55');
  if(o!==null&&S.p[o].quests.hillking?.done)ring(q.x,q.y,QUESTS.hillking.rally.r,COL[o],COL[o]+'18')}); // 언덕의 왕: 공격 속도가 빨라지는 범위
 // 윗길 거점 ↔ 고대 감시탑(무적 포탑) 연결선·마력 파동·모닥불 애니메이션
 {const po=S.posts[0].known[0],tw=S.turret.owner===0?0:po,busy=S.turret.wait>0&&po!==null;
  const mat=runeMats[busy?0:po===null?0:po+1],{ring:tr,baseRing,orb,halo,haloB,core,shards}=turret3d.userData;
  tr.material=baseRing.material=orb.material=halo.material=mat;shards.children.forEach(sh=>sh.material=mat);for(const g3 of outpostRunes)g3.material=mat;
  const tt=paused?0:now*.09,on=po!==null&&!busy;
  let pulse=0;for(const f of S.fx)if(f.src=='turret'){const a=fxAge(f);if(a>=0&&a<.24)pulse=Math.max(pulse,1-a/.24)}
  core.position.y=2.85+(on?.14*Math.sin(tt*2.8):0)+pulse*.12;core.scale.setScalar(1+pulse*.24);orb.rotation.y=tt*(busy?4.2:on?1.6:.4)+pulse*1.2;
  halo.rotation.z=tt*(busy?3:1.2);halo.visible=po!==null;
  haloB.rotation.z=-tt*(busy?2.6:.9);haloB.visible=on;
  shards.rotation.y=-tt*(busy?3.4:1.4);shards.visible=po!==null;
  // 거점을 차지한 순간에만 연결선을 따라 알갱이 3개가 한 번 흘러감
  for(const pf of S.fx){if(!pf.turretPulse)continue;
   const prog=1-Math.max(0,pf.life/pf.full),pts=TURRET_LINK,col=COL[pf.side];
   for(let i=0;i<3;i++){
    const u=prog*1.35-i*.16;if(u<0||u>1)continue;
    const f=u*(pts.length-1),idx=Math.min(pts.length-2,Math.floor(f)),k=f-idx;
    const x=pts[idx][0]+(pts[idx+1][0]-pts[idx][0])*k,y=pts[idx][1]+(pts[idx+1][1]-pts[idx][1])*k;
    const sp=scr(x,y,.24);g.fillStyle=col;g.globalAlpha=.9*(1-Math.abs(u-.5)*.35);g.beginPath();g.arc(sp.x,sp.y,WIDE?6:3.5,0,TAU);g.fill();
   }
   g.globalAlpha=1;
  }
  if(po!==null)ring(OUTPOST.x,OUTPOST.y,OUTPOST.r+10,busy?'#ffe08a':COL[po],busy?'#ffe08a22':COL[po]+'22');
  market3d.userData.tick(tt);
  const openCnt=S.market.open?S.market.slots.filter(s=>s&&!s.sold).length:0;
  ring(MARKET_AT.x,MARKET_AT.y,62,openCnt?'#f5b041':'#8b919c',openCnt?'#f5b0411c':'#ffffff0d');}
 // 내가 열어 둔 차원문: 가장 앞선 아군을 따라다니는 보랏빛 소용돌이. 상대의 것은 알 수 없음
 drawOrbs(now);
 for(const l of S.p[0].gates){const q=gateFront(0,l);if(!q)continue;const mod=l===S.p[0].modLane?SPELLS.modgate:SPELLS.portal;ring(q.x,q.y,58,mod.line,mod.fill);g.strokeStyle='#f1eaff';g.lineWidth=WIDE?4:2;
  for(let a=0;a<3;a++){g.beginPath();for(let k=0;k<=12;k++){const w=a*2.09+k*.22-now*.25,d=56*(1-k/14),p=scr(q.x+Math.cos(w)*d,q.y+Math.sin(w)*d,.15);k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}}
 // 무효화 영역: 상대의 것은 내 주문이 막히므로 안개 속이어도 보이고, 테두리가 붉음
 for(const z of S.nulls){ring(z.x,z.y,z.r,z.side?'#ff8a8a':SPELLS.nullify.line,'#8fa3c840');for(let i=0;i<3;i++)ring(z.x,z.y,z.r*(1-(now*.02+i/3)%1),'#e4ecff66')}
 drawRiftGround(vis);modelRifts(vis); // 뫼비우스 궤도기구의 입구와 출구 (mobiusfx.js)
 drawWalkobsGround(vis); // 오르트고래의 얼음비가 내리는 자리
 // 성역
 for(const z of S.sanctums)if(!z.side||vis(z)){ring(z.x,z.y,z.r,SPELLS.sanctum.line,'#ffe08a30');ring(z.x,z.y,z.r*(.55+.1*Math.sin(now*.2)),'#fff3b088');drawSanctum(z,now)}
 // 타천사의 지옥불 (불꽃은 아래에서 모델 위에 그림)
 for(const z of S.hells)if(!z.side||vis(z))if(z.pyre)drawPyreGround(z,now);else if(z.fault)drawFaultGround(z,now);else if(z.dir)drawScorch(z,now,clamp01(z.t/.7));else if(z.ice){ring(z.x,z.y,z.r,SPELLS.blizzard.line,'#8fe3ff55');for(let i=0;i<2;i++)ring(z.x,z.y,z.r*(1-(now*.03+i/2)%1),'#ffffff55')}else if(z.oil)drawOil(z);else if(z.lava)drawLava(z,paused?0:now);else if(z.reap)drawReap(z,now);else if(z.blood)drawBloodSea(z,paused?0:now);else if(!z.quake)ring(z.x,z.y,z.r,'#ff5a1e','#c0201866');
  else{ // 거대 골렘의 지진: 퍼지는 물결과 갈라진 땅
   ring(z.x,z.y,z.r,'#e8a95a','#8a5a3355');for(let i=0;i<2;i++)ring(z.x,z.y,z.r*((now*.06+i/2)%1),'#ffd27a99');
   g.strokeStyle='#3b2417';g.lineWidth=WIDE?4:2;g.lineJoin='round';
   for(let i=0;i<9;i++){g.beginPath();for(let k=0;k<=5;k++){const a=i*.698+(k%2?.13:-.13)*(1+i%3*.4),d=z.r*(.1+k*.17),p=scr(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d+Math.sin(now*3+i)*1.5,.1);k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}}
 // 위치 사수를 명령한 곳
 for(const o of S.orders)if(!o.side||vis(o)){ring(o.x,o.y,o.r,TACTICS.stand.line,'#ffd27a26');
  // 가운데의 깃발. PvP 참가자는 명령 객체를 매번 새로 받으므로 위치로 구분함
  const m=model('stand'+[o.side,o.x,o.y],()=>makeStandFlag(o.side),o.x,o.y);m.scale.setScalar(WIDE?.5:1);m.userData.cloth.rotation.y=paused?0:Math.sin(now*.35)*.3}
 const nets=[],brands=[],waits=[],lights=[],showers=[],bars=[],powers=[],marks=[],tags=[],tag=(u,side)=>{if(u.kind=='hero')tags.push([u,side])};
 for(let side=0;side<2;side++){
  const P=S.p[side];for(const n in HQ[side])HQ[side][n].visible=n==(P.nation||'kingdom');
  HQ[side][P.nation]?.userData.tick?.(paused?0:now*.09,!!P.sun); // 연합 본부의 흔들리는 등불 / 학회 별탑의 태양 각성
  if(P.sun)ring(P.base.x,P.base.y,P.base.r+18+3*Math.sin(now*.35),'#8df0e6','#ffbe3c26');
  if(baseFlanked(side)&&(!side||vis(P.base)))ring(P.base.x,P.base.y,P.base.r+24+4*Math.sin(now*.45),'#ff6b6b','#ff4b4b22');
  // 성국의 서약 경계선 (진영 색의 빛나는 선, 상대에게는 시야 안일 때만 보임)
  if(oathOn(side))for(const l of[0,1]){const ln=oathLine(side,l);if(!ln||side&&!vis(ln))continue;
   const hw=ROAD_W*laneK(l)+6,px=-ln.dir.y*hw,py=ln.dir.x*hw,a=scr(ln.x-px,ln.y-py,.18),b=scr(ln.x+px,ln.y+py,.18),glow=.75+.25*Math.sin(now*.5);
   g.save();g.lineCap='round';g.globalAlpha=.45*glow;g.strokeStyle=side?'#ff5a5f':'#4da3ff';g.lineWidth=WIDE?12:8;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.globalAlpha=glow;g.strokeStyle=side?'#ff9aa0':'#9ed0ff';g.lineWidth=WIDE?5:3.5;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.strokeStyle='#ffffff';g.lineWidth=WIDE?2:1.5;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.restore()}
  // 심판의 빛 경고 원과 남은 초 (양쪽 모두 안개와 관계없이 보임)
  if(P.smiteT>0){const sr=PASSION.smite.r,sp=scr(P.base.x,P.base.y,.2),pulse=.65+.35*Math.sin(now*.9);
   ring(P.base.x,P.base.y,sr,'#ffe08a',`rgba(255,214,90,${(.12*pulse).toFixed(3)})`);
   ring(P.base.x,P.base.y,sr*clamp01(1-P.smiteT/PASSION.smite.delay),'#fff3b0');
   g.save();g.font=`bold ${WIDE?22:15}px sans-serif`;g.textAlign='center';g.fillStyle='#1d2433';g.fillText(`심판의 빛 ${secsLeft(P.smiteT)}`,sp.x+1,sp.y-58);g.fillStyle='#ffe08a';g.fillText(`심판의 빛 ${secsLeft(P.smiteT)}`,sp.x,sp.y-59);g.restore()}
  // 출격을 기다리는 유닛은 내 것만 그림. 상대의 것은 시야 안이어도 보이지 않음
  if(!side&&!(S.phase=='round'&&S.round<3&&S.turn>=10))for(const u of P.roster){if(u.lane===null||wagonOf(P,u)||soleOut(side,u.kind))continue;
   const solid=S.phase=='prep';let k=ghosts.get(u);if(!k)ghosts.set(u,k=[{},{}]);
   const e=S.p[1-side].base;if(solid)tag(u,side);
   packSpots(u.kind,u.x,u.y).forEach((q,i)=>{const m=model(i?k[+solid][i]||(k[+solid][i]={}):k[+solid],()=>make(u.kind,side,!solid&&'wait'),q.x,q.y);sizeUnit(m,u.kind,side,u);if(u.kind=='walkobs')poseObs({carry:pickPlanet(0,u.planet)},m,null,null,null,paused?0:now,0);if(u.kind=='mobius')poseMobius(u,m,paused?0:now);if(u.debt)m.traverse(o=>{if(o.material===waitMat)o.material=debtMat;else if(o.material===waitInk)o.visible=false});else if(u.owed)m.traverse(o=>{if(o.material===debtMat)o.material=waitMat;else if(o.material===waitInk)o.visible=true});u.owed=!!u.debt;faceTo(m,q.x,q.y,q.x+e.x-u.x,q.y+e.y-u.y)});
   if(!(drag&&drag.moved&&(drag.item===u||drag.team&&team.includes(u))))drawTrio(u,u.lane,u,'trio'+u.id+'-')}
  // 준비 시간에 복구할 수 있는, 부서진 내 건물의 납작해진 잔해
  if(!side&&S.phase=='prep')for(const o of P.ruins){const m=model('ruin'+o.id,()=>make(o.kind,0,true),o.x,o.y),k=buildingSize(o.kind);m.scale.set(k,k*.35,k);ring(o.x,o.y,26,'#ffb36b','#ff9a4a33')}
  for(const t of P.towers){
   // 샀지만 아직 놓지 않은 건물: 흐릿한 모형. 끄는 동안에는 끄는 모형만 보임
   if(!side&&t.ghost&&!(drag&&drag.moved&&drag.item===t)){const m=model('plan'+t.id,()=>make(t.kind,0,true),t.x,t.y),on=!!sel&&sel.item===t||planned()===t;m.scale.setScalar(buildingSize(t.kind));if(t.dir)faceWall(m,t.dir,spotLane(t.kind,t));if(m.userData.head)faceTo(m.userData.head,t.x,t.y,S.p[1].base.x,S.p[1].base.y);
    if(t.perch)drawPerch(t,paused?0:now);ring(t.x,t.y,on?34:28,on?'#ffe08a':'#ffffff',on?'#ffe08a44':'#4da3ff44')}
   if(t.lane===null||side&&!vis(t)&&!t.converted&&!t.convert)continue;const m=model(t.converted?'cv'+t.side+'_'+t.id:t.envoy?'envoy'+t.id:t,()=>make(shapeOf(t),side),t.x,t.y),a=t.aim&&t.aim.hp>0?t.aim:S.p[1-side].base;
   m.scale.setScalar(buildingSize(t.kind));if(t.dir)faceWall(m,t.dir,t.lane);
   if(m.userData.head)faceTo(m.userData.head,t.x,t.y,a.x,a.y);
   if(t.kind=='hwacha')poseHwacha(t,m,a,paused?0:now);
   if(t.kind=='mercamp')drawGuest(t,paused?0:now);
   if(t.perch)drawPerch(t,paused?0:now); // 매 홰 (perchfx.js)
   if(m.userData.fig)drawStatue(t,m,now,vis);
   if(m.userData.pot)drawPour(t,m,paused?0:now);
   if(m.userData.moonMat)poseMoon(m,t.build?0:(t.charge??ENERGY.max),t.full||0,paused?0:now);
   if(m.userData.gateGlow){const ratio=Math.min(1,(t.stock||0)/BUILDINGS.heavengate.gate.need);m.userData.gateGlow.opacity=.18+ratio*.78}
   if(m.userData.shrineRing){const ratio=Math.min(1,(t.charge||0)/ENERGY.max);m.userData.shrineRing.opacity=.25+ratio*.75}
   if(t.kind=='holyegg'&&!t.side&&t.brood>0){const r=Math.min(1,t.brood/BUILDINGS.holyegg.egg.need),left=Math.ceil((BUILDINGS.holyegg.egg.need-t.brood)/(remote(t)?BUILDINGS.holyegg.egg.out:1));m.scale.multiplyScalar(1+r*.22);if(left<=2)m.rotation.z=Math.sin(now*18)*.08}
   const liftH=t.march?poseFort(t,m,paused?0:now):0;
   flinch(t,m,true); // 맞으면 흔들림 (impact.js)
   if(t.build)drawBuild(t,m);
   if(t.shift)ring(t.x,t.y,t.r+14+2*Math.sin(now*.3),'#8df0e6','#8df0e633'); // 변화의 천왕성이 강화한 행성
   if(t.chill>0)ring(t.x,t.y,t.r+8,'#8fe3ff','#8fe3ff66');
   bars.push([t,((PLANETS.includes(t.kind)?3.2:BUILDINGS[t.kind].knell?3.5:BUILDINGS[t.kind].avenge?3:BUILDINGS[t.kind].rocket?2.8:2.3)+liftH)*buildingSize(t.kind),30*(WIDE?.7:1)])}
 }
 for(const u of S.units){
  if(u.side&&!vis(u))continue;
  const hid=u.veil>0;if(hid&&!veils.has(u))veils.set(u,{}); // 은신한 내 유닛은 반투명한 모형으로 바꿔 그림
  const m=model(hid?veils.get(u):u,()=>make(u.kind,u.side,hid||u.phantom&&!u.side),u.x,u.y),{l,r,arm,body,fly}=m.userData,f=u.face;sizeUnit(m,u.kind,u.side,u);tag(u,u.side);if(f)faceTo(m,u.x,u.y,f.x,f.y);
  const slip=u.stun>0&&oiled(u);
  if(fly){
   if(fly.userData.baseY===undefined)fly.userData.baseY=fly.position.y;
   fly.rotation.z=slip?Math.PI/2:0;
   if(slip)fly.position.y=.45;else if(u.net>0)fly.position.y=0;else if(airUnit(u))fly.position.y=AIR_H+(paused||stopped(u)?0:Math.sin(now*.4+u.off.x)*.12);else fly.position.y=fly.userData.baseY;
  }else{m.rotation.z=slip?Math.PI/2:0;if(slip)m.position.y=.45}
  if(!(u.iso>0)&&(stopped(u)||u.silence>0||u.hush>0||u.miracle>0||u.wither>0||u.root>0||u.plague>0||hid||u.prey>0||u.retreat||u.dread>0||u.span>0||u.reborn===1))marks.push(u); // 시간 격리는 글자 대신 멈춘 시계 모양으로 보임 (academyfx.js)
  if(u.reborn===1){ring(u.x,u.y,u.r+26,'#ff3b52','#5a081888');ring(u.x,u.y,(u.r+26)*clamp01(1-(u.reviveT||0)/UNITS.beast.revive.time),'#ffd26a')}
  if(u.reborn===2)ring(u.x,u.y,u.r+14+3*Math.sin(now*.5),'#ff4a60','#8a102633');
  if(u.bound>0)drawBound(u,paused?0:now);
  if(u.dread>0||u.cowed>0)drawDread(u,now);
  if(S.p[u.side].blood>0&&!u.phantom)drawBlood(u,now);
  if(hid)ring(u.x,u.y,u.r+7,'#b8f0a8','#5fae5a44');
  if(u.prey>0)drawPrey(u,now);
  if(u.wither>0){ring(u.x,u.y,u.r+9,SPELLS.wither.line,SPELLS.wither.fill);drawWither(u,now)}
  if(u.regen>0||u.recover>0){ring(u.x,u.y,u.r+8,SPELLS.heal.line,SPELLS.heal.fill);drawMend(u,now)}
  if(u.chill>0)ring(u.x,u.y,u.r+8,'#8fe3ff','#8fe3ff66');
  if(u.ignite>0){ring(u.x,u.y,u.r+9,SPELLS.ignite.line,SPELLS.ignite.fill);lights.push([u,m])}
  if(u.siphon>0)drawSiphon(u,now);
  if(u.brand>0)brands.push(u);
  if(u.plague>0){ring(u.x,u.y,u.r+9,SPELLS.plague.line,SPELLS.plague.fill);drawPlague(u,paused?0:now)}
  if(u.net>0)nets.push(u);
  if(u.runed)ring(u.x,u.y,u.r+7+2*Math.sin(now*.5),'#c9b0ff','#b48cff66'); // 충전된 룬 골렘
  if(u.solo)ring(u.x,u.y,u.r+11,SOLO.line,lone(u)?SOLO.fill:null); // 일당백: 혼자라서 효과가 나는 동안에만 안쪽이 채워짐
  if(u.miracle>0)ring(u.x,u.y,u.r+14,MIRACLES.undying.line,MIRACLES.undying.fill);
  if(unitSkill(u)){powers.push(u);if(u.aura>0)ring(u.x,u.y,UNITS[u.kind].skill.aura.r,'#ffe08a','#ffd65a38')}
  if(u.rush>0)ring(u.x,u.y,u.r+9,SPELLS.rush.line,SPELLS.rush.fill);
  if(u.charge>0)ring(u.x,u.y,u.r+9,SPELLS.charge.line,SPELLS.charge.fill);
  if(u.taunt>0)ring(u.x,u.y,u.r+12,SPELLS.taunt.line,SPELLS.taunt.fill);
  if(u.duelCrit>0)ring(u.x,u.y,u.r+10,'#ffb03a','#ffb03a38');
  if(u.tSlow>0)ring(u.x,u.y,u.r+8,'#c9b0ff','#7e22ce28');
  if(u.chest)ring(u.x,u.y,u.r+12+3*Math.sin(now*.55),u.egg?'#f2e6c0':'#ffd24c',u.egg?'#f2e6c033':'#ffd24c38'); // 운반 중(위치 노출 강조)
  if(u.homeGuard&&u.kind=='gnawer')ring(u.x,u.y,u.r+10+1.5*Math.sin(now*.45),'#6ee7b7','#10b98133'); // 길들인 새끼 용 본부 수비 버프
  if(u.grab>0){const r=u.r+14;ring(u.x,u.y,r,'#ffe08a88','#ffe08a22');ring(u.x,u.y,r*clamp01(u.grab/CARRY.grab),'#ffe08a')} // 상자·알 줍기 진행 원
  if(u.haste>0)drawHaste(u,now);
  const fight=u.fighting,still=fight&&!u.trail||paused||u.root>0&&!(u.rush>0)||u.halt||stopped(u),walk=still?0:Math.sin(now+u.off.x);
  l.rotation.x=walk*.6;r.rotation.x=-walk*.6;body.position.y=Math.abs(walk)*.09;
  if(UNITS[u.kind].star){if(!paused){body.position.y=.12+Math.sin(now*.15+u.off.x)*.07;m.userData.orbit.rotation.y=now*.07}if(!u.phantom&&!stopped(u))showers.push(u)} // 명왕신: 떠 있으며 행성들이 둘레를 돎
  if(isOrb(u)&&!paused){body.position.y=Math.sin(now*.3)*.12;m.userData.orbit.rotation.y=now*.18}
  if(m.userData.broom?.visible){l.rotation.x=r.rotation.x=.7;body.position.y=0} // 빗자루에 앉은 자세
  if(u.kind=='manapot'){l.rotation.x=r.rotation.x=.35;body.position.y=0} // 마나 화수분: 걷지 않고 다리를 늘어뜨린 채 떠 있음
  // 공격한 직후 1에서 0으로 줄어드는 값
  const blow=fight?Math.max(0,u.cd-UNITS[u.kind].cd+.3)/.3:0;
  if(u.kind=='catapult'){l.rotation.x=r.rotation.x=still?0:now*.5;body.position.y=0;arm.rotation.x=-1+blow*1.4}
  else if(u.kind=='siegetower'){l.rotation.x=r.rotation.x=still?0:now*.4;body.position.y=0;arm.position.z=-blow*.3;arm.rotation.x=0} // 바퀴가 구르고, 쏘면 포가 뒤로 밀림
  else if(u.kind=='wagon'){l.rotation.x=r.rotation.x=still?0:now*.5;body.position.y=still?0:Math.abs(Math.sin(now*.9))*.03;arm.rotation.x=still?0:Math.sin(now*.6)*.05;arm.position.y=still?0:Math.abs(Math.sin(now*.6))*.09} // 바퀴가 구르고 말이 달림
  else if(u.kind=='archer'||u.kind=='gladebow'){arm.rotation.x=fight?0:.5;arm.position.z=.25-blow*.25}
  else if(u.kind=='hound'){arm.rotation.x=fight?.12-blow*.55:walk*.07;arm.position.z=.74+blow*.22;arm.position.y=1.4+body.position.y} // 머리로 묾
  else if(u.kind=='royal'||u.kind=='gladeguard'){arm.rotation.x=fight?1.35:.1;arm.position.z=.15+blow*.55}
  else if(u.fix&&u.halt)arm.rotation.x=.3+Math.abs(Math.sin(now*.5))*1.2; // 공병과 장인의 망치질
  else arm.rotation.x=fight?.1+blow*1.5:.2;
  if(fight&&UNITS[u.kind].range<50&&!u.phantom&&!paused&&!stopped(u)&&!(u.whirl>0)&&!(u.breath>0))heave(u,m,arm,blow); // 근접 공격의 몸놀림 (impact.js)
  if(u.kind=='hecate')poseWitch(m,u,paused?0:now);
  if(u.kind==DREAM)poseDream(u,m,now);
  if(u.kind=='jester')poseJester(u,m,arm,body,l,r,paused?0:now);
  if(u.kind=='crusher')poseSlam(u,m,arm,body);
  if(u.kind=='rightarm')poseGiant(u,m,arm,body,walk,blow,fight);
  if(u.kind=='hawk')poseHawk(u,m,body,paused||stopped(u)?0:now,blow);
  if(u.kind=='netter')poseNetter(u,m,arm,body,paused?0:now);
  if(u.kind=='walkobs')poseObs(u,m,l,r,body,paused?0:now,walk);
  if(u.kind=='mobius')poseMobius(u,m,paused?0:now,still,blow);
  if(u.kind=='oortwhale')poseWhale(u,m,arm,body,l,r,paused?0:now,blow);
  mercBand(u,m);
  if(u.kind==STUDENT)poseStudent(u,m,body,l,r,walk);
  if(u.kind=='heavyinf'||u.kind=='knight')poseSkill(u,m,arm,body); // 방패 밀기와 돌파 (skillfx.js)
  if(u.kind=='wyrm')poseDragon(m,paused||stopped(u)?0:now,{walk,blow,rage:infernoRage(u),energy:energyOf(u)/ENERGY.max,fight});
  if(u.kind=='bahamut'){poseDragon(m,paused||stopped(u)?0:now,{walk,blow,rage:u.light>0?.9:0,energy:energyOf(u)/ENERGY.max,fight});if(scaleSeen(u)>=UNITS.bahamut.scales.near)ring(u.x,u.y,u.r+13+1.5*Math.sin(now*.2),'#ffd76aaa','#fffdf222');if(u.light>0)drawRadiance(u,now)}
  if(u.kind=='beast')m.userData.beastTick?.(paused?0:now*.09,u.reborn||0,fight);
  if(u.kind=='gnawer')whelpPose(u,m,now,UNITS.gnawer.cd,walk?1:0,fight);
  flinch(u,m);
  if(u.breath>0&&!stopped(u))drawBreath(u,now); // flamefx.js
  {const r=u.phantom?0:gearOf(u,'aura');if(r)ring(u.x,u.y,r+1.5*Math.sin(now*.15),'#ff7a2e77','#ff5a1e14')} // 흑요석 검: 둘레의 적이 화상에 걸리는 범위
  if(u.kind=='mastersmith'&&ringOn(u)){
   const targetR=ringRadius(u);
   u._ringDrawR=u._ringDrawR===undefined?targetR:u._ringDrawR+(targetR-u._ringDrawR)*.18;
   const grown=Math.abs(targetR-u._ringDrawR)>1.5;
   const rDraw=u._ringDrawR,rot=now*.18;
   g.save();
   g.globalAlpha=grown?.85:.58;
   ring(u.x,u.y,rDraw,grown?'#fff3b0':'#ff7a2e',null);
   g.strokeStyle=grown?'#ffe08a':'#ff9d2e';g.lineWidth=WIDE?2.4:1.6;
   for(let i=0;i<6;i++){const a=rot+i*Math.PI/3,p0=scr(u.x+Math.cos(a)*rDraw,u.y+Math.sin(a)*rDraw,.08),p1=scr(u.x+Math.cos(a+.32)*rDraw,u.y+Math.sin(a+.32)*rDraw,.08);g.beginPath();g.moveTo(p0.x,p0.y);g.lineTo(p1.x,p1.y);g.stroke()}
   g.restore();
  }
  if(u.whirl>0){if(!stopped(u)){arm.rotation.x=1.5;if(!paused)m.rotation.y=now*1.4}drawWhirl(u,now)}
  if(u.egg&&!m.userData.egg){const c=m.userData.egg=makeGnawEgg();c.position.y=1.85;m.add(c)}
  if(m.userData.egg)m.userData.egg.visible=!!u.egg;
  if(u.chest&&!u.egg&&!m.userData.load){const c=m.userData.load=makeChest();c.position.y=2;m.add(c)}
  if(m.userData.load)m.userData.load.visible=!!u.chest&&!u.egg;
  if(u.hp<u.max||u.shield>0)bars.push([u,headOf(u),(u.max>200?26:18)*(WIDE?.7:1)]);
 }
 // 걷는 요새: 원래 자리의 구덩이(5초 페이드)와 쓰러지는 모션(1초)
 for(const p of S.pits||[])if(!p.side||vis(p)){const a=clamp01(p.life/p.full);ring(p.x,p.y,24,`rgba(90,72,54,${(a*.8).toFixed(3)})`,`rgba(58,44,32,${(a*.55).toFixed(3)})`)}
 for(const w of S.wrecks||[])if(!w.side||vis(w)){const a=clamp01(w.life/w.full),k=1-a;ring(w.x,w.y,20+k*36,`rgba(180,165,140,${a.toFixed(3)})`,`rgba(140,120,96,${(a*.35).toFixed(3)})`)}
 for(const q of S.graves)if(!q.side||vis(q)){if(q.sin>0){const k=clamp01(q.sin/UNITS.apostate.sin.wait);ring(q.x,q.y,15,'#ff4a5a66','#ff1e3033');ring(q.x,q.y,15+19*k,'#ff4a5a')}model(q.sin>0?'sin'+q.id:q,()=>makeGrave(q.side,q.sin>0),q.x,q.y).scale.setScalar(unitSize()*(q.sin>0?1.05:.9))} // 배신을 기다리는 무덤: 시간이 갈수록 고리가 줄어듦
 for(const b of S.bushes)if(!b.side||vis(b)){ring(b.x,b.y,b.r,b.side?'#ff9d8a':'#b8f0a8','#3f7a3c55');model('bush'+b.id,()=>makeBush(b.side),b.x,b.y)}
 const D=S.dragon,C=S.chest;
 if(D&&vis(D)){const m=model(D,makeDragon,D.x,D.y),f=D.face||{x:HALF,y:HALF};faceTo(m,D.x,D.y,f.x,f.y);
  const fight=D.war!==null&&D.rest<2||isGuest()&&D.war!==null;poseDragon(m,paused?0:now,{blow:fight?Math.max(0,D.cd-DRAGON.cd+.35)/.35:0,rage:infernoRage(D),energy:D.energy/ENERGY.max,fight});if(D.asleep)sleepPose(m,paused?0:now);else{wakePose(m,paused?0:now);if(!wakeBare(D))bars.push([D,3.7,44])}}
 // 비늘갉이와 둥지, 바닥의 용의 알
 S.dens.forEach((q,i)=>{const b=q.beast,on=!!b&&vis(b);nests3d[i].scale.setScalar(gnawerSize());nests3d[i].userData.prey.visible=on;if(!on)return;
  const m=model(b,makeGnawer,b.x,b.y),fight=b.cd>-.5&&!b.move&&b.blows>0;m.scale.setScalar(gnawerSize());faceTo(m,b.x,b.y,b.face.x,b.face.y);gnawPose(b,m,now,b.every,b.move?1:0,fight,dist(b,b.den)<2?1:0);flinch(b,m);if(b.flame>0)ring(b.x,b.y,b.r+6,'#ff9d2e','#ff7a2e44');if(b.hp<b.max||fight)bars.push([b,2*gnawerSize(),26*(WIDE?.7:1)])});
 drawHurls(paused?0:now,vis);drawHurry(paused?0:now,vis); // rightarmfx.js, timestudentfx.js
 drawDrops(now,vis);drawDreamAim(now); // dreamstarfx.js
 drawHorrors(paused?0:now,vis,bars);drawOfferings(vis);drawImages(paused?0:now,vis); // infernalfx.js, jesterfx.js
 for(const o of S.eggs)if(vis(o)){ring(o.x,o.y,13,'#f2e6c0','#f2e6c044');model(o,makeGnawEgg,o.x,o.y).scale.setScalar(WIDE?.5:.9)}
 for(const f of S.flights)if(!f.side||vis(f))flightModel(f,paused?0:now);
 if(C&&vis(C))model(C,makeChest,C.x,C.y);
 const shots=[]; // 날아가는 포획 그물은 모형 위에 그림
 // 떨어지는 화염구와 유성: 바로 위에서 내려오고, 떨어질 곳을 미리 표시
 for(const f of S.falls)if(!f.side||vis(f)){const sp=SPELLS[f.k]||MIRACLES[f.k];
  if(f.k=='firewall'){const z={...f,...fireStrip(f.x,f.y)};drawFuse(z,clamp01(1-f.t/sp.delay),now);waits.push([f,sp]);continue}
  if(sp.delay){ring(f.x,f.y,sp.r,sp.line,sp.fill);ring(f.x,f.y,sp.r*Math.max(0,1-f.t/sp.delay),sp.line);drawWait(f,sp,now);waits.push([f,sp]);continue} // 발동을 기다리는 축복과 저주: 안쪽 원이 다 차면 발동
  if(f.k=='net'){shots.push(f);continue}
  if(f.k=='bolt'){drawBolt(f);continue} // 마나탄 (ritefx.js)
  if(f.k=='m_drop'){ring(f.x,f.y,sp.r,sp.line,sp.fill);ring(f.x,f.y,sp.r*Math.max(0,f.t/sp.fall),'#ffffff');waits.push([f,sp]);continue} // 현장 용병 소집 낙하 예고
  if(f.k=='fire'){ring(f.x,f.y,sp.r,f.blue?AZURE_TINT.line:sp.line,f.blue?'#2f86ff33':'#ff9d2e33');drawFireball(f,clamp01((f.t-(isGuest()||paused?0:acc))/sp.fall),now);continue} // 화염구 (flamefx.js)
  const left=clamp01((f.t-(isGuest()||paused?0:acc))/sp.fall),m=model(f,makeMeteor,f.x,f.y);m.position.y=.5+left*9;m.rotation.set(left*5,0,left*3);ring(f.x,f.y,sp.r,f.blue?AZURE_TINT.line:sp.line,f.blue?'#2f86ff33':'#ff9d2e33');drawMeteor(f,left,now)} // 유성: 돌은 모형, 불은 flamefx.js
 // 끌고 있는 모델 미리보기
 const raw=drag&&!drag.spell&&!drag.stock&&!drag.gear&&!drag.team&&!fixed(drag)&&drag.moved&&drag.at;
 const row=raw&&BUILDINGS[drag.type]&&!BUILDINGS[drag.type].wall?rowSpot(drag.item,raw):undefined,at=row||raw; // 건물은 놓일 줄에 맞춰 보여 줌. null이면 놓을 수 없는 곳
 if(dragMesh&&(!at||dragType!=drag.type)){scene.remove(dragMesh);dragMesh=null}
 if(at){const unit=!!UNITS[drag.type];if(!dragMesh){dragType=drag.type;dragMesh=make(drag.type,0,true);scene.add(dragMesh)}
  dragMesh.position.set((at.x-HALF)/50,.1,(at.y-HALF)/50);if(unit){sizeUnit(dragMesh,drag.type,0,drag.item);faceTo(dragMesh,at.x,at.y,HI,LO)}else dragMesh.scale.setScalar(buildingSize(drag.type));
  const l=spotLane(drag.type,at),ok=row!==null&&l!==null&&laneOpen(l)&&!(UNITS[drag.type]?.cargo&&!buildable(l));
  if(unit)packSpots(drag.type,at.x,at.y).forEach((q,i)=>{if(!i){dragMesh.position.set((q.x-HALF)/50,.1,(q.y-HALF)/50);return}const m=model('drag'+i+drag.type,()=>make(drag.type,0,true),q.x,q.y);sizeUnit(m,drag.type,0,drag.item);faceTo(m,at.x,at.y,HI,LO)});
  if(unit&&UNITS[drag.type].trio){sizeUnit(dragMesh,drag.type,0,{...drag.item,lane:l??1});if(ok)drawTrio({kind:drag.type},l,at,'dragTrio')}
  // 설치물은 놓일 자리와 방향에 맞춰 보여 줌
  if(!unit&&BUILDINGS[drag.type].wall&&l!==null){const w=wallSpot(0,l,project(l,at));dragMesh.position.set((w.x-HALF)/50,.1,(w.y-HALF)/50);faceWall(dragMesh,w.dir,l)}
  if(unit&&UNITS[drag.type].star)ring(at.x,at.y,UNITS[drag.type].star.r,'#b9a8ff','#5a3cff22');
  if(!unit&&BUILDINGS[drag.type].guard)ring(at.x,at.y,BUILDINGS[drag.type].guard.r,'#ffe08a'); // 행운의 목성은 보호막을 주는 범위
  // 수호상은 깨어나는 범위, 속죄의 종과 응보의 가시관은 효과의 범위, 사랑의 금성, 갈등의 화성, 전장 용광로는 사거리를 보여 줌
  if(!unit&&(BUILDINGS[drag.type].stun||BUILDINGS[drag.type].avenge))ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#fff3b0','#fff3b033');
  if(!unit&&(BUILDINGS[drag.type].nova||BUILDINGS[drag.type].pool||BUILDINGS[drag.type].laser)){const hot=!BUILDINGS[drag.type].nova;ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),hot?'#ffb03a':'#8fe3ff',hot?'#ff7a2e22':'#8fe3ff33')}
  if(!unit&&BUILDINGS[drag.type].bomb&&rangeOf({kind:drag.type,lane:l})>0)ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#ffb03a','#ff7a2e18');
  if(!unit&&BUILDINGS[drag.type].mortar){const m=BUILDINGS[drag.type].mortar;ring(at.x,at.y,m.max+reachMore({lane:l}),'#ffb03a','#ff7a2e18');ring(at.x,at.y,m.min+reachMore({lane:l}),'#ff5a4a','#ff444422')}
  if(!unit&&BUILDINGS[drag.type].rocket)ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#ffb03a','#ff7a2e18');
  if(!unit&&BUILDINGS[drag.type].cloud)for(const q of POSTS)ring(q.x,q.y,BUILDINGS[drag.type].cloud.zone,'#9aa7b8','#3a404c22');
  if(!unit&&(BUILDINGS[drag.type].study||BUILDINGS[drag.type].warp))ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),BUILDINGS[drag.type].study?'#9fe8d8':'#b48cff',BUILDINGS[drag.type].study?'#9fe8d822':'#b48cff22');
  if(!unit&&BUILDINGS[drag.type].gate)ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#ffe08a','#fff3b026');
  if(!unit&&BUILDINGS[drag.type].shrine)ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#ffe08a','#ffe08a22');
  if(!unit&&(BUILDINGS[drag.type].weep||BUILDINGS[drag.type].smite))ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),BUILDINGS[drag.type].weep?'#8fc8ff':'#ffe08a',BUILDINGS[drag.type].weep?'#8fc8ff22':'#ffe08a22');
  if(!unit&&BUILDINGS[drag.type].ossuary)ring(at.x,at.y,rangeOf({kind:drag.type,lane:l}),'#7fd8ff','#7fd8ff22');
  // 기사 학교는 종자가 들어오는 범위를 보여 줌
  if(!unit&&BUILDINGS[drag.type].drill)ring(at.x,at.y,BUILDINGS[drag.type].drill.r+reachMore({lane:l}),'#ffe08a','#ffe08a33');
  if(!unit&&BUILDINGS[drag.type].work)ring(at.x,at.y,BUILDINGS[drag.type].work.r+reachMore({lane:l}),'#ffe08a','#ffe08a33'); // 대장간은 장인이 들어오는 범위
  // 결계석은 결계가 생길 자리도 보여 줌
  if(!unit&&BUILDINGS[drag.type].ward&&ok){const w=wardSpot(0,l,at);ring(w.x,w.y,WALL_W*laneK(l),'#9fe0ff','#9fe0ff55')}
  ring(at.x,at.y,unit?28:36,'#fff',ok?'#4da3ff66':'#ff444488')}
 // 공격 건물에 마우스를 올리면 사정거리를 보여 줌 (끌거나 주문을 겨누는 동안은 제외)
 const gun=mouse&&!drag&&!aim&&!lasso&&!pan&&!S.waiting&&gunAt(mouse)||(viewed&&viewOk(viewed)&&!viewed.base&&viewed.lane!==null&&towerHasRange(viewed)&&!drag?.moved&&!aim?viewed:null); // 정보를 보고 있는 건물도
 if(gun&&rangeOf(gun)>0){ring(homeOf(gun).x,homeOf(gun).y,rangeOf(gun),gun.side?'#ff8d7a':'#ffe08a',gun.side?'#ff5a4a22':'#ffe08a22');if(BUILDINGS[gun.kind].mortar)ring(homeOf(gun).x,homeOf(gun).y,BUILDINGS[gun.kind].mortar.min+reachMore(gun),'#ff5a4a','#ff444422');if(!gun.side&&gun===viewed&&BUILDINGS[gun.kind].shrine&&built(gun)){const nq=shrinePick(gun);if(nq){ring(nq.x,nq.y,22,'#fff3b0','#ffe08a44');const p=scr(nq.x,nq.y,1.3);text(nameOf(nq.kind),p.x,p.y,12,'#fff3b0')}}}
 else if(gun&&BUILDINGS[gun.kind].cloud)for(const q of POSTS)ring(q.x,q.y,BUILDINGS[gun.kind].cloud.zone,gun.side?'#ff8d7a':'#9aa7b8','#3a404c22');
 // 여러 명을 함께 끄는 동안: 각자 설 자리에 희미한 모형을 보여 줌
 if(drag&&drag.team&&drag.moved&&drag.at){const spots=teamSpots(team,drag.at);
  if(spots)for(const[u,q]of spots){packSpots(u.kind,q.x,q.y).forEach((p,i)=>{const m=model('team'+u.id+'-'+i,()=>make(u.kind,0,true),p.x,p.y);sizeUnit(m,u.kind,0,{...u,lane:unitLane(q)});faceTo(m,p.x,p.y,HI,LO)});drawTrio(u,unitLane(q),q,'teamTrio'+u.id+'-');ring(q.x,q.y,20,'#fff','#4da3ff66')}
  else ring(drag.at.x,drag.at.y,28,'#fff','#ff444488')}
 // 공간 이동: 길을 고르는 동안과 이동을 기다리는 동안, 도착할 위치에 희미한 모형을 보여 줌
 const jumps=S.falls.filter(f=>f.units&&!f.side).map(f=>[f.units.filter(u=>S.units.includes(u)&&canWarp(0,u)),f.to]);
 if(aim&&aim.units){const l=mouse?warpLane(pos(mouse)):null;jumps.push([aimed(),l])}
 for(const[us,to]of jumps)for(const u of us){ring(u.x,u.y,u.r+12,SPELLS.push.line,SPELLS.push.fill);if(to===null||u.lane===to)continue;
  const q=warpSpot(u,to),n=point(to,project(to,q)+40),m=model('warp'+u.id+'-'+to,()=>make(u.kind,0,true),q.x,q.y);sizeUnit(m,u.kind,0,u);faceTo(m,q.x,q.y,n.x+u.off.x,n.y+u.off.y);ring(q.x,q.y,u.r+12,SPELLS.push.line)}
 for(const[k,m]of meshes)if(!seen.has(k)){scene.remove(m);meshes.delete(k)}
 R.render(scene,cam);
 if(holding&&holding.item&&holding.item.lane!==null)ring(holding.item.x,holding.item.y,28,'#ffe08a');
 // 선택한 유닛과, 끌고 있는 선택 네모
 for(const u of lasso&&lasso.moved?boxed():team)ring(u.x,u.y,20,'#8dffa0','#4fdc6a55');
 if(viewed&&viewOk(viewed)&&!(sel&&sel.item===viewed)){ring(viewed.x,viewed.y,(viewed.dir?WALL_W*laneK(viewed.lane??1):viewed.r||11)+6,viewed.side?'#ff9d96':'#ffffff',viewed.side?'#ff6b6b33':'#ffffff33');if(viewed.kind=='mastersmith'&&!waiting(viewed))ring(viewed.x,viewed.y,ringRadius(viewed),ringOn(viewed)?'#ff9d2e':'#9aa7b8','#ff7a2e18');if(viewed.kind=='silentmonk'&&!waiting(viewed))ring(viewed.x,viewed.y,UNITS.silentmonk.hushDeath.r,'#c9b8ea','#7c6b9a22');if(viewed.kind=='dirgepriest'&&!waiting(viewed))ring(viewed.x,viewed.y,UNITS.dirgepriest.dirge.r,'#c9b0ff','#7a5fd022');if(viewed.kind=='sixwing'&&!waiting(viewed))ring(viewed.x,viewed.y,UNITS.sixwing.sixWings.r,'#ff9d2e','#ff7a2e22');if(viewed.kind=='gatekeeper'&&!waiting(viewed))ring(viewed.x,viewed.y,UNITS.gatekeeper.garden.r,'#d4ffe0','#b8ffd022')} // 정보를 보고 있는 유닛 (inspect.js)
 // 배교자: 에너지를 주는 범위. 끄는 동안에는 놓을 곳을 중심으로. 일어난 배교자에게는 효과가 없음
 {const c=UNITS.apostate.sin.r,o=at&&drag.type=='apostate'?at:!(drag&&drag.moved)&&(holding&&holding.item&&holding.item.kind=='apostate'&&holding.item.lane!==null?holding.item:viewed&&viewOk(viewed)&&viewed.kind=='apostate'&&!viewed.turned?viewed:null);if(o)ring(o.x,o.y,c,'#ff6b78','#ff2a3a18')}
 {const k='rightarm',o=at&&drag.type==k?at:!(drag&&drag.moved)&&(holding&&holding.item&&holding.item.kind==k&&holding.item.lane!==null?holding.item:viewed&&viewOk(viewed)&&viewed.kind==k?viewed:null);if(o)drawHurlRange(o)} // 왕의 오른팔: 던질 수 있는 거리
 if(lasso&&lasso.moved){const{a,b}=lasso;g.fillStyle='#4fdc6a22';g.strokeStyle='#8dffa0';g.lineWidth=2;g.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);g.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}
 // 겨눈 주문의 범위가 마우스를 따라다님
 if(aim&&mouse&&!(aim.units&&aimed().length)){const s=SPELLS[aim.k]||TACTICS[aim.k]||MIRACLES[aim.k],p=pos(mouse),fence=aim.k=='firewall'?firewallSpot(0,p.x,p.y):null,door=aim.k=='portal'||aim.k=='modgate'?portalAt(0,p.x,p.y):null,star=aim.k=='stargaze'?orbGoal(0,p.x,p.y):null,drop=aim.k=='m_drop'?dropSpot(0,p.x,p.y):null,no=aim.k=='stargaze'&&!star||typeof door=='string'||typeof fence=='string'||SPOT_SPELLS.includes(aim.k)&&typeof castSpot(0,aim.k,p.x,p.y)=='string'||aim.k=='encase'&&!encasePick(0,p.x,p.y)||aim.k=='isolate'&&!isoList(0,p.x,p.y).some(o=>!o.side||vis(o))||typeof drop=='string'||aim.k!='portal'&&aim.k!='modgate'&&aim.k!='decoy'&&aim.k!='mirrorworld'&&aim.k!='stargaze'&&aim.k!='m_drop'&&!!SPELLS[aim.k]&&nulled(0,p)||(aim.k=='decoy'||aim.k=='mirrorworld')&&decoyLane(p.x,p.y)===null||aim.k=='beast'&&beastLane(p.x,p.y)===null||s.sight&&!vis(p)||aim.k=='ascend'&&!canAscend(0,p.x,p.y)||s.graves&&gravesIn(p.x,p.y,s.r).length<s.graves||aim.k=='judgment'&&(S.p[0].faith<1||!judged(0,p.x,p.y).some(vis));if(star)Object.assign(p,{x:star.x,y:star.y});if(drop&&typeof drop=='object')Object.assign(p,{x:drop.x,y:drop.y});if(aim.k=='judgment')crossLine(crossAt(p.x,p.y),s.line,no?'#ff444488':s.fill);else ring(p.x,p.y,s.r,s.line,no?'#ff444488':s.fill);if(star||drop&&typeof drop=='object')ring(p.x,p.y,12,'#ffffff',s.fill); // 구체나 용병이 갈 곳은 길 가운데로 맞춰짐
  if(aim.k=='beast'){const bl=beastLane(p.x,p.y);if(bl!==null){const q=decoySpot(0,bl,130);ring(q.x,q.y,40,'#ff3b52','#8a102655');const o=scr(q.x,q.y,1.5);text(NAMES[bl]+' 출격 (본부 -'+MIRACLES.beast.toll+')',o.x,o.y,13,'#ff9aa8')}}
  if(aim.k=='retreat')for(const q of retreatPlan(0,p)){ring(q.x,q.y,TACTICS.stand.r,s.line,'#9fc4ff26');for(const u of q.units)ring(u.x,u.y,u.r+12,'#ffffff',s.fill)} // 물러날 유닛과 모일 곳
  if(aim.k=='ascend')for(const u of soulList(p.x,p.y))if(!u.side||vis(u))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(aim.k=='undying')for(const u of undyingList(0,p.x,p.y))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(aim.k=='judgment'){for(const u of judged(0,p.x,p.y))if(vis(u))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);const o=scr(p.x,p.y-SPELLS.judgment.r*.8,1.5);text('피해 '+S.p[0].faith,o.x,o.y,14,'#fff3b0')}
  if(aim.k=='fuse'){const list=fuseList(0,p.x,p.y),f=fuseStats(list.length);for(const q of list)ring(q.x,q.y,18,'#ffffff',s.fill);const o=scr(p.x,p.y-s.r*1.2,1.5);text(list.length?`무덤 ${list.length}/${s.cap} · 체력 ${f.hp.toLocaleString()} 공격 ${f.atk}`:'우리 무덤 없음',o.x,o.y,14,'#e6f0c0')}
  if(aim.k=='defile')ring(p.x,p.y,s.beast.roam,'#b0e04a88'); // 흉물이 돌아다닐 범위
  if(aim.k=='raise'){const list=raiseList(p.x,p.y);for(const q of list)ring(q.x,q.y,18,'#ffffff',s.fill);const o=scr(p.x,p.y-s.r*1.2,1.5);text('해골 병사 '+list.length+'/'+s.cap+'기',o.x,o.y,14,'#e3d0ff')} // 몇 기를 되살릴 수 있는지
  if(aim.k=='banish')for(const u of banishList(0,p.x,p.y))if(vis(u))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(fence&&fence.dir)strip(fence,1,'#ffffff',s.fill); // 장벽이 설 자리
  if(typeof door=='number'){const q=gateFront(0,door);ring(q.x,q.y,58,'#ffffff',s.fill)} // 지금 문이 열릴 곳
  if(s.foe){const t=cursed(0,aim.k,p.x,p.y);if(t)ring(t.x,t.y,s.blast||t.r+14,'#ffffff',s.fill)}
  if(aim.k=='revive')for(const q of reviveList(0,p.x,p.y)){ring(q.x,q.y,20,'#ffffff',s.fill);const o=scr(q.x,q.y,1.2);text(nameOf(q.kind),o.x,o.y,11,'#fff3b0')}
  if(aim.k=='cronus'){const q=swallowPick(0,p.x,p.y);if(typeof q!='string'){ring(q.t.x,q.t.y,q.t.r+14,'#ffffff',s.fill);ring(q.sat.x,q.sat.y,q.sat.r+18,s.line,s.fill);const o=scr(q.sat.x,q.sat.y,1.5);text('중첩 +'+q.n,o.x,o.y,14,'#ffe0a0')}}
  if(aim.k=='encase'){const u=encasePick(0,p.x,p.y);if(u)ring(u.x,u.y,u.r+14,'#ffffff',s.fill)}
  if(aim.k=='isolate')for(const o of isoList(0,p.x,p.y))if(!o.side||vis(o))ring(o.x,o.y,(o.r||22)+12,o.side?'#ff9d96':'#ffffff',s.fill); // 아군도 함께 멈추므로 받을 것을 모두 보여 줌
  if(aim.k=='iceform'){const q=castSpot(0,aim.k,p.x,p.y);if(typeof q!='string')ring(q.x,q.y,WALL_W*laneK(q.lane),'#ffffff','#dff9ff55')}
  if(aim.k=='forge'){const list=forgeList(0,p.x,p.y);for(const u of list)ring(u.x,u.y,u.r+12,'#ffffff',s.fill);const o=scr(p.x,p.y,1.5);text('골렘 '+list.length+'기',o.x,o.y,13,'#ffe08a')}
  if(aim.k=='push')for(const u of warpList(0,p.x,p.y))ring(u.x,u.y,u.r+12,'#ffffff',s.fill);
  if(s.single||s.most)for(const u of blessed(0,aim.k,p.x,p.y))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(aim.k=='heal'){const u=healMain(0,p.x,p.y);if(u)ring(u.x,u.y,u.r+14,'#ffffff',s.fill)} // 크게 회복할 1명
  if(s.towerMost)for(const t of hasteTowers(0,p.x,p.y))ring(t.x,t.y,t.r+14,'#ffffff',s.fill)} // 받을 인원이 정해진 주문은 받을 유닛과 건물을 표시
 // 횃불꾼이나 점화에 걸린 유닛이 불을 붙인 건물
 for(const P of S.p)for(const t of P.towers)if(t.flame>0&&t.lane!==null&&(!t.side||vis(t)))blaze(t,buildingSize(t.kind),now);
 // 점화: 불이 붙은 적과, 무기에 불을 붙인 유닛
 for(const u of S.units)if(u.flame>0&&(!u.side||vis(u)))blaze(u,unitSize(),now,3,6);
 for(const o of[S.p[0].base,S.p[1].base,D])if(o&&o.flame>0&&(o.side===0||vis(o)))blaze(o,1.5,now,5,16);
 for(const[u,m]of lights)drawIgnite(u,m,now);
 for(const z of S.hells)if(z.ice){if(!z.side||vis(z))drawSnow(z,now)}else if(z.dir){if(!z.side||vis(z))drawFlames(z,now)}else if(z.pyre){if(!z.side||vis(z))drawPyre(z,now)}else if(z.fault){if(!z.side||vis(z))drawFault(z,now)}else if(!z.quake&&!z.lava&&!z.oil&&!z.reap&&!z.blood&&(!z.side||vis(z)))for(let i=0;i<18;i++){
  const a=i*2.4,d=z.r*Math.sqrt((i+.5)/18),q={x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d},p=scr(q.x,q.y,.05),h=(WIDE?46:18)*(.7+.4*Math.sin(now*1.6+i*1.9));
  for(const[k,col]of[[1,'#b01818d0'],[.7,'#ff5a1ed0'],[.4,'#ffd65ae0']]){g.fillStyle=col;g.beginPath();g.moveTo(p.x-h*.3*k,p.y);g.quadraticCurveTo(p.x-h*.3*k,p.y-h*.5*k,p.x,p.y-h*k);g.quadraticCurveTo(p.x+h*.3*k,p.y-h*.5*k,p.x+h*.3*k,p.y);g.fill()}}
 if(D&&vis(D))drawScales(D,paused?0:now);
 drawWake(vis);
 for(const f of S.flights)if(!f.side||vis(f))drawFlight(f,paused?0:now);
 for(const P of S.p)if(P.eye>0)drawEye(P.base,paused?0:now,P.eye);
 for(const f of S.tides){const q=point(f.lane,f.s);if(!f.side||vis(q))drawTide(f,paused?0:now)}
 drawAcademy(paused?0:now,vis);drawInfernal(paused?0:now,vis);drawSanctuary(paused?0:now,vis);drawCrusher(vis);drawDream(vis);drawJester(vis);drawNetter(paused?0:now,vis);drawWalkobs(paused?0:now,vis);drawMobius(paused?0:now,vis);drawBonds(paused?0:now);
 for(const u of nets)drawNetted(u);
 for(const u of brands)drawBrand(u,paused?0:now);
 for(const f of shots)drawNet(f);
 for(const u of showers)drawStars(u,paused?0:now);
 for(const p of pours.splice(0))drawToss(p,now);
 for(const P of S.p)for(const t of P.towers)if(t.full>0&&t.lane!==null&&(!t.side||vis(t))){const p=scr(t.x,t.y,2.22*buildingSize(t.kind)),a=Math.min(1,t.full/.25)*Math.min(1,(1-t.full)/.15+.2);setFxPx(t);glow(p,34*(WIDE?1:.65),'255,244,200',.55*a)}
 for(const P of S.p)for(const t of P.towers)if(starDone(t.side)&&RING_PLANETS.includes(t.kind)&&built(t)&&!(t.numb>0)&&(!t.side||vis(t)))drawRing(t,paused?0:now);
 for(const P of S.p)for(const t of P.towers)if(S.phase=='round'&&gunOf(t).laser&&t.lane!==null&&t.aim&&t.aim.hp>0&&(!t.side||vis(t)))drawLaser(t,paused?0:now);
 for(const f of S.fx)if(f.clash){const hit=f.side===0||vis(f);if(hit||f.tx!==undefined&&vis({x:f.tx,y:f.ty}))drawImpact(f,hit)} // 타격과 투사체 (impact.js). 체력 막대와 글자를 가리지 않게 먼저 그림. 쏜 쪽만 보이면 투사체만
 if(typeof learning=='function'&&learning()&&tutorStep()?.standIn){const q=tutorStandSpot(),pulse=.65+.35*Math.sin(now*4);ring(q.x,q.y,q.r,'#ffd27a',`rgba(255,210,122,${(.16*pulse).toFixed(2)})`)}
 {const q=typeof learning=='function'&&learning()&&tutorStep()?.mark?.();if(q){const k=.65+.35*Math.sin(now*4);ring(q.x,q.y,q.r*(WIDE?1:1.6)*(1+.15*k),'#ffd27a',`rgba(255,210,122,${(.3*k).toFixed(2)})`)}} // 튜토리얼에서 강조할 곳
 for(const b of bars)hpbar(...b);
 // 장인 아이템: 가진 유닛의 발밑에 작은 아이콘. 끌거나 고른 동안에는 받을 유닛을 표시
 for(const u of S.units)if(u.items&&u.items.length&&(!u.side||vis(u)))drawGear(u);
 if(!locked())for(const u of S.p[0].roster)if(u.items&&u.items.length&&u.lane!==null&&!u.ride&&!soleOut(0,u.kind))drawGear(u);
 drawWagons();
 const gear=drag&&drag.gear?drag:sel&&ITEMS[sel.type]?sel:null;
 if(gear){const e=drag&&drag.gear?drag.moved&&drag.at&&{clientX:drag.cx,clientY:drag.cy}:mouse,q=e&&local(e),tower=!!ITEMS[gear.type].tower,to=q&&(tower?perchAt(q):gearAt(q));
  if(tower)for(const t of perchSites())ring(t.x,t.y,28,perchNo(0,t)?'#aab4c3':'#5fe38a',perchNo(0,t)?'#aab4c322':'#5fe38a44');else for(const u of movable())gearRing(gear.type,u,now); // 매 홰: 달 수 있는 공격 건물은 초록
  if(to)ring(to.x,to.y,tower?34:26,'#fff',gearNo(0,gear.type,to)?'#ff444488':'#ffd65a88');
  if(q&&drag&&drag.gear)gearIcon(gear.type,q.x,q.y,WIDE?40:30)}
 // 에너지: 체력 막대 바로 아래. 지휘관의 오라가 켜진 동안에는 오라의 남은 시간
 for(const u of powers){const p=scr(u.x,u.y,headOf(u)),w=26*(WIDE?.7:1)*mk,t=WIDE?7:4;
  g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+t+1,w,t-1);g.fillStyle=u.aura>0?'#ffe08a':'#5fd4ff';g.fillRect(p.x-w/2,p.y+t+1,w*(u.aura>0?u.aura/UNITS[u.kind].skill.aura.time:energyOf(u)/ENERGY.max),t-1)}
 drawGearPing(now);
 barsWalkobs(vis);
 // 드래곤의 에너지와 용의 비늘, 다시 나타날 때까지 남은 턴
 if(D&&vis(D)&&!D.asleep&&!wakeBare(D)){const p=scr(D.x,D.y,3.7),w=44*mk,t=WIDE?7:4;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+t+1,w,t-1);g.fillStyle='#5fd4ff';g.fillRect(p.x-w/2,p.y+t+1,w*D.energy/ENERGY.max,t-1)}
 // 속죄의 종, 룬 장벽, 밀어당김의 달(및 달 흉내 수성), 천둥포, 지휘소, 수도 성채, 납 차폐탑의 에너지: 체력 막대 바로 아래
 for(const P of S.p)for(const t of P.towers)if((BUILDINGS[t.kind].knell||(BUILDINGS[t.kind].pulse||BUILDINGS[t.kind].shove||BUILDINGS[t.kind].bomb||BUILDINGS[t.kind].cloud||BUILDINGS[t.kind].command||BUILDINGS[t.kind].boil||BUILDINGS[t.kind].lead||BUILDINGS[t.kind].shrine||BUILDINGS[t.kind].warp||BUILDINGS[t.kind].gauge||t.as=='moon')&&!t.build)&&t.lane!==null&&(!t.side||vis(t))){const wall=!!BUILDINGS[t.kind].pulse,lunar=!!(BUILDINGS[t.kind].shove||t.as=='moon'),boom=!!(BUILDINGS[t.kind].bomb||BUILDINGS[t.kind].cloud),cmd=!!BUILDINGS[t.kind].command,boil=!!BUILDINGS[t.kind].boil,lead=!!BUILDINGS[t.kind].lead,shr=!!(BUILDINGS[t.kind].shrine||BUILDINGS[t.kind].gauge),wrp=!!BUILDINGS[t.kind].warp,ch=t.charge||0,full=ch>=ENERGY.max-1e-6,p=scr(t.x,t.y,(wall||boom||cmd||boil||lead||shr||wrp?2.3:lunar?3.2:3.5)*buildingSize(t.kind)),w=30*(WIDE?.7:1)*mk,n=WIDE?7:4;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+n+1,w,n-1);g.fillStyle=wall?(!full?'#8f7fd8':'#e3d0ff'):lunar?'#9fc4ff':boom||boil?(!full?'#ffb03a':'#ffe08a'):cmd?(!full?'#5fd4ff':'#ffe08a'):lead?(full?'#e0f7ff':ch>=50?'#b8dcf5':'#8ea1ba'):shr?(full?'#fff3b0':'#f2c14e'):wrp?(full?'#5fe8dc':'#b48cff'):'#ffe08a';g.fillRect(p.x-w/2,p.y+n+1,w*ch/ENERGY.max,n-1);if(lead&&full){g.strokeStyle='#ff9d2e';g.lineWidth=1.5;g.strokeRect(p.x-w/2,p.y+n+1,w,n-1)}}
 // 천국의 문: 체력 막대 아래 금색 막대와 '7/20'(외곽이면 소수 첫째 자리까지). 상대에게도 시야 안이면 표시
 for(const P of S.p)for(const t of P.towers)if(BUILDINGS[t.kind].gate&&t.lane!==null&&!t.build&&(!t.side||vis(t))){const gn=BUILDINGS[t.kind].gate.need,st=Math.round((t.stock||0)*10)/10,p=scr(t.x,t.y,2.3*buildingSize(t.kind)),w=30*(WIDE?.7:1)*mk,n=WIDE?7:4;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+n+1,w,n-1);g.fillStyle=st>=gn?'#fff3b0':'#f2c14e';g.fillRect(p.x-w/2,p.y+n+1,w*Math.min(1,st/gn),n-1);label(t,2.3*buildingSize(t.kind),`${st}/${gn}${!t.side&&remote(t)?' · 1기당 '+BUILDINGS.heavengate.gate.out+'기':''}`)}
 // 납 차폐탑 차폐막 보유 유닛 표시
 // 잠, 기절, 불멸, 정화(에너지 봉인) 표시
 for(const u of marks){const p=scr(u.x,u.y,headOf(u)),[t,col]=u.encase>0?['결정','#bff0ff']:u.reborn===1?['상처 치유 중 '+(u.reviveT?secsLeft(u.reviveT):''),'#ff4a60']:u.bound>0?['깨어나기까지 '+secsLeft(u.bound),'#ffb08a']:u.sleep>0?['Zzz','#9fd0ff']:u.stun>0?['기절','#ffe08a']:u.net>0?['그물','#f5e6c0']:u.dread>0?['공포','#c9a0ff']:u.root>0?['속박','#8fe3ff']:u.miracle>0?['불멸','#ffe08a']:u.wither>0?['노쇠','#d9a8ff']:u.hush>0?['침묵','#cfd8ea']:u.silence>0?['봉인','#d9b8ff']:u.plague>0?['역병','#c5ea5a']:u.prey>0?['사냥감','#ffb35c']:u.retreat?['후퇴',TACTICS.retreat.line]:u.span>0?[secsLeft(u.span),'#ff9d7a']:['은신','#b8f0a8'];
  g.font='bold '+12*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,p.y-9);text(t,p.x,p.y-9,12,col)}
 // 시골 용사 머리 위의 스택
 for(const[u,side]of tags){const p=scr(u.x,u.y,HEAD.hero*unitSize()*HERO_SIZE[S.p[side].rank]),t=(awake(side)?nameOf('hero',side)+' ':'')+'★'+S.p[side].stacks,y=p.y-(WIDE?24:12);
  g.font='bold '+13*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,y);text(t,p.x,y,13,'#ffe08a')}
 // 붉은 늑대의 늘어난 공격력과 내 기사 학교 안에 있는 종자 수
 const label=(o,h,t,col='#ffe08a')=>{const p=scr(o.x,o.y,h),y=p.y-(WIDE?24:12);g.font='bold '+12*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,y);text(t,p.x,y,12,col)};
 // 배교자: 배신까지 남은 시간, 붉게 빛나는 눈, 무덤을 쓸 유닛이 없는 길의 경고(내 화면에만, 길마다 하나)
 for(const q of S.graves)if(q.sin>0&&(!q.side||vis(q)))label(q,.5,secsLeft(q.sin),'#ff8a94');
 for(const u of S.units)if(u.turned&&u.hp>0&&(!u.side||vis(u))){setFxPx(u);glow(scr(u.x,u.y,headOf(u)*.58),9,'255,40,60',.5)}
 if(!locked())for(const l of[0,1,2]){const on=S.p[0].roster.filter(u=>u.lane===l&&!(drag&&drag.moved&&drag.item===u)),u=on.find(u=>u.kind=='apostate');if(u&&!on.some(u=>HEIRS.includes(u.kind)))label(u,headOf(u),'무덤을 쓸 유닛 없음','#ff9aa3')}
 if(!locked())for(const u of S.p[0].roster)if(u.lane!==null&&!(drag&&drag.moved&&drag.item===u)){if(u.kind=='rightarm'&&!hurlTeam(0,u.lane))label(u,headOf(u),'던질 보병 없음','#ff9aa3');if(u.debt)label(u,headOf(u),'다음 턴 결석','#d9b8ff')}
 for(const u of S.units)if(u.rage>0&&(!u.side||vis(u)))label(u,headOf(u)*1.2,'공격 +'+u.rage);
 for(const u of S.units)if(u.duelCrit>0&&(!u.side||vis(u)))label(u,headOf(u)*1.15,'치명타 ×'+u.duelCrit);
 for(const u of S.units)if(u.taunted>0&&u.hp>0&&(!u.side||vis(u))){const p=scr(u.x,u.y,headOf(u)+.45);g.fillStyle='#ff5a5f';g.beginPath();g.arc(p.x,p.y,WIDE?4.5:3,0,7);g.fill()}
 for(const u of S.units)if(u.edge>0&&(!u.side||vis(u)))label(u,headOf(u)*1.2,'강화'+Math.round(u.edge/UNITS.spellblade.skill.empower.crit)); // 비전 검사: 스킬을 쓴 횟수
 // 굶주린 성물함: 머리 위에 먹이 이름과 소화 막대 (상대에게도 시야 안이면 보임)
 for(const u of S.units)if(u.ate&&u.hp>0&&(!u.side||vis(u))){const dv=UNITS.reliquary.devour,k=clamp01((u.ateAge||0)/dv.full),p=scr(u.x,u.y,headOf(u)+.55),w=30*(WIDE?.7:1)*mk,n=WIDE?6:4;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y,w,n);g.fillStyle=k>=1?'#ffe08a':'#ff9d2e';g.fillRect(p.x-w/2,p.y,w*k,n);label(u,headOf(u)+.95,nameOf(u.ate)+(k>=1?' ×2':''))}
 for(const u of S.units)if(u.count>0&&(!u.side||vis(u)))label(u,headOf(u),'골렘 x'+u.count);
 for(const u of S.units)if(u.grab>0&&(!u.side||vis(u)))label(u,headOf(u)*1.2,'줍는 중');
 for(const u of S.units)if(u.chest&&(!u.side||vis(u)))label(u,headOf(u)*1.3,u.egg?'용의 알 운반':'보물 운반');
 for(const u of S.units)if(u.homeGuard&&u.kind=='gnawer'&&!u.chest&&(!u.side||vis(u)))label(u,headOf(u)*1.25,'수비 버프');
 for(const P of S.p)for(const t of P.towers)if(t.rot>0&&t.lane!==null&&(!t.side||vis(t))){ring(t.x,t.y,t.r+12,SPELLS.rot.line,SPELLS.rot.fill);drawRot(t,now);label(t,2.3*buildingSize(t.kind),'부패')}
 for(const u of S.units)if(u.hp>0&&typeof hasLeadWard=='function'&&hasLeadWard(u)&&(!u.side||vis(u)))label(u,headOf(u)*1.38,u.leadWard>=2?'강화 차폐막':'차폐막');
 for(const P of S.p)for(const t of P.towers)if(t.haste>0&&t.lane!==null&&(!t.side||vis(t)))drawHaste(t,now);
 if(D&&vis(D)&&scaleOf(D)<1)label(D,3.7,'용의 비늘 · 피해 -'+Math.round((1-scaleOf(D))*100)+'%');
 if(D&&vis(D)&&D.asleep){for(let i=0;i<3;i++){const k=((paused?0:now)*.03+i/3)%1,p=scr(D.x-34+k*26,D.y,1.4+k*1.5);g.globalAlpha=Math.sin(k*Math.PI);text('Z',p.x,p.y,11+k*11,'#e6dcff')}g.globalAlpha=1}
 if(D&&vis(D)&&D.asleep)label(D,2.6,'잠든 용 · 비늘갉이 '+D.felled.filter(Boolean).length+'/2');
 if(low)S.dens.forEach((q,i)=>{if(q.wait!==null)label(DENS[i],.3,'비늘갉이 '+q.wait+'턴 뒤')});
 if(S.nest!==null&&low)label(RING,.3,S.nest>0?'드래곤 '+S.nest+'턴 뒤':'맹약의 용이 쓰러지면 드래곤 등장');
 for(const P of S.p)for(const t of P.towers)if(t.numb>0&&t.lane!==null&&(!t.side||vis(t))&&(gunOf(t).atk||BUILDINGS[t.kind].bomb||BUILDINGS[t.kind].mortar||BUILDINGS[t.kind].rocket||BUILDINGS[t.kind].cloud||BUILDINGS[t.kind].smite||BUILDINGS[t.kind].shove||t.as=='moon'))label(t,2.3*buildingSize(t.kind),'공격 불가');else if(t.numb>0&&t.lane!==null&&(!t.side||vis(t))&&!BUILDINGS[t.kind].wall)label(t,2.3*buildingSize(t.kind),'작동 불가');
 labelAcademy(label,vis);labelInfernal(label,vis);labelSanctuary(label,vis);labelNetter(label,vis);labelWalkobs(label,vis);labelMobius(label,vis);
 // 눈물의 성모상 쌓인 양 막대 & 심판하는 천사상 내리치는 금색 띠
 for(const P of S.p)for(const t of P.towers)if(t.lane!==null&&!t.build&&(!t.side||vis(t))){
  if(BUILDINGS[t.kind].weep){const need=BUILDINGS[t.kind].weep.need,w=30*(WIDE?.7:1)*mk,n=WIDE?7:4,p=scr(t.x,t.y,2.3*buildingSize(t.kind)),v=Math.min(1,(t.wept||0)/need);g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+n+1,w,n-1);g.fillStyle='#8fc8ff';g.fillRect(p.x-w/2,p.y+n+1,w*v,n-1)}
  if(t.wind>0&&BUILDINGS[t.kind].smite){const r=rangeOf(t);ring(t.x,t.y,r,'#ffe08a','#fff3b044');label(t,2.6*buildingSize(t.kind),`심판 ${secsTenth(t.wind)}`)}
 }
 for(const P of S.p)for(const t of P.towers)if(t.blind&&!t.numb&&t.lane!==null&&(!t.side||vis(t))&&BUILDINGS[t.kind].mortar)label(t,2.3*buildingSize(t.kind),'사각');
 for(const k of S.smokes||[])if(!k.side||vis(k)){const a=clamp01(k.life)*0.32;ring(k.x,k.y,k.r,null,`rgba(35,38,46,${a.toFixed(3)})`)}
 // 유닛을 끌거나 고른 동안: 길마다 배치한 인원
 if(holding&&UNITS[holding.type]&&!locked())for(const l of[0,1,2])if(laneOpen(l))label(point(l,UNIT_S[1]+25),.3,laneCount(0,l)+'/'+LANE_CAP.units+'기');
 for(const t of S.p[0].towers)if(t.ghost&&!(drag&&drag.moved&&drag.item===t))label(t,2.3*buildingSize(t.kind),'배치 전'+(remote(t)?' · '+outTextOf(0):''));
 // 외곽 효과를 받는 내 건물(준비 시간에만)과, 끌고 있는 대상 건물
 if(S.phase=='prep')for(const t of S.p[0].towers)if(t.lane!==null&&!BUILDINGS[t.kind].bank&&!BUILDINGS[t.kind].vault&&!BUILDINGS[t.kind].gate&&!doomOf(t)&&!(t.kind=='mercury'&&t.as)&&!(t.pupils>0&&BUILDINGS[t.kind].work)&&remote(t)&&!(drag&&drag.moved&&drag.item===t))label(t,2.3*buildingSize(t.kind),outTextOf(0));
 if(at&&(remoteAt(drag.type,0,at)||drag.type=='mercury'&&showOut(drag)&&dist(at,S.p[0].base)>=OUTSKIRT.r)&&spotLane(drag.type,at)!==null)label(at,2.3*buildingSize(drag.type),drag.type=='heavengate'?'1기당 '+BUILDINGS.heavengate.gate.out+'기':outTextOf(0));
 for(const P of S.p)for(const t of P.towers)if(t.build&&t.lane!==null&&(!t.side||vis(t)))label(t,2.3*buildingSize(t.kind),t.build===2?'건설 대기 (라운드 시작)':(t.brace>0?'보강 건설 ':t.struck>0?'건설 멈춤 ':'건설 ')+Math.floor(100*t.hp/t.max)+'%');
 // 고대 감시탑(무적 포탑)과 숲속 교역소 라벨 (간단히)
 {const po=S.posts[0].known[0],busy=S.turret.wait>0&&po!==null;
  if(busy)label(OUTPOST,2.9,`전환 ${secsLeft(S.turret.wait)}`);
  else if(po===null)label(OUTPOST,2.9,'감시탑');
  const openCnt=S.market.open?S.market.slots.filter(s=>s&&!s.sold).length:0,disc=marketDiscount(0,true)>0;
  label(MARKET_AT,1.8,openCnt?`교역소${disc?' -30%':''}`:'교역소');}
 for(const P of S.p){const s=P.blood>0?'용의 피 '+secsLeft(P.blood):'',e=P.eye>0?'용의 눈 '+secsLeft(P.eye):'',h=!P.base.side&&P.horn>0?'행군 피리 '+secsLeft(P.horn):'',ink=!P.base.side&&P.ink?'비술 잉크':'';if(s||e||h||ink)label({x:P.base.x,y:P.base.y-90},.3,[e,s,h,ink].filter(Boolean).join(' · '))}
 // 척후병이 찾은 적 건물: 안개 속이면 건물 아이콘과 이름, 보이면 바닥의 원만
 for(const e of S.p[0].spied){ring(e.x,e.y,34,SPY_COL,SPY_COL+'22');if(vis(e))continue;const p=scr(e.x,e.y,.5);g.globalAlpha=.9;gearIcon(e.kind,p.x,p.y,WIDE?26:15);g.globalAlpha=1;label(e,1.3,nameOf(e.kind,1))}
 for(const[f,sp]of waits)label(f,.3,sp.name.split(' : ').pop()+' '+secsLeft(f.t)+(f.k=='raise'&&!f.side?' · '+raiseList(f.x,f.y).length+'/'+sp.cap+'기':f.k=='fuse'&&!f.side?' · 무덤 '+fuseList(0,f.x,f.y).length+'/'+sp.cap:f.k=='revive'&&!f.side?' · '+reviveList(0,f.x,f.y).length+'/'+sp.count+'기':''));
 for(const z of S.nulls)label(z,.3,(z.side?'주문 불가 ':'무효화 ')+secsLeft(z.t));
 for(const l of S.p[0].gates){const q=gateFront(0,l);if(q)label(q,.3,(l===S.p[0].modLane?'마개조된 ':'')+'차원문 '+secsLeft(Math.max(0,S.t)))}
 for(const t of S.p[0].towers)if(BUILDINGS[t.kind].bank&&t.lane!==null&&!t.build)label(t,3.2*buildingSize(t.kind),'중첩 '+(t.stock||0)+'/'+BUILDINGS[t.kind].bank.n+(remote(t)?' · 외곽':''));
 for(const t of S.p[0].towers)if(BUILDINGS[t.kind].vault&&t.lane!==null&&!t.build){const v=BUILDINGS[t.kind].vault,s=Math.round((t.stock||0)*10)/10;label(t,2.3*buildingSize(t.kind),(s>0?`중첩 ${s}/${v.max} · ${vaultPayOf(t)}G`:'중첩 0/'+v.max)+(t.order?' · 꺼내기 예약':remote(t)?' · 외곽':''))}
 for(const t of S.p[0].towers)if(t.kind=='mercury'&&t.lane!==null&&!t.build&&!doomOf(t)&&t.as)label(t,3.2*buildingSize(t.kind),'흉내: '+nameOf(t.as)+(remote(t)?' · 외곽':''));
 for(const P of S.p)for(const t of P.towers)if(doomOf(t)&&t.lane!==null&&!t.build&&(!t.side||vis(t)))label(t,3.2*buildingSize(t.kind),'중첩 '+(t.stock||0)+' · 피해 '+Math.round(stoneDmg(t))+(!t.side&&remote(t)?' · 외곽':'')); // 시련의 토성(및 토성 흉내 수성): 상대의 것도 보이면 표시
 for(const t of S.p[0].towers)if(t.pupils>0&&t.lane!==null)label(t,2.3*buildingSize(t.kind),BUILDINGS[t.kind].work?'장인'+(remote(t)?' · 외곽':''):'종자 '+t.pupils+'기');
 for(const P of S.p){const b=P.base,p=scr(b.x,b.y+62,.2);g.fillStyle='#000b';const s=WIDE?1.35:1;g.fillRect(p.x-21*s,p.y-8*s,42*s,16*s);text(Math.max(0,Math.ceil(b.hp)),p.x,p.y,12,COL[b.side]);
  const lines=[...aegisLines(P),guardText()&&['피해 -'+guardText(),'#a9d4ff'],baseFlanked(b.side)&&(!b.side||vis(b))&&['양면 포위 +'+Math.round(BASE_FLANK*100)+'%','#ff7b6b'],disarmed(b.side)&&['공격 불가','#ffb36b']].filter(Boolean); // 라운드에 따른 피해 감소, 양면 포위, 왕실 보병이 출격한 턴
  lines.forEach(([m,c],i)=>{const y=p.y+(10+18*i)*s;g.font='bold '+12*s+'px system-ui,sans-serif';const w=Math.max(60*s,g.measureText(m).width+10*s);g.fillStyle='#000b';g.fillRect(p.x-w/2,y,w,16*s);text(m,p.x,y+8*s,12,c)})}
 for(const side of[0,1]){const k=S.p[side].lock,b=S.p[1-side].base,on=BUILDINGS.bombard.bomb.lock.on;if(k.on){drawLock(b,!side,1,now);label({x:b.x,y:b.y},4.2,'락온')}else if(!side&&k.t>0)drawLock(b,true,Math.min(.99,k.t/on),now)} // 천둥포
 for(const P of S.p)if(P.genesis>0&&(!P.base.side||vis(P.base))){ring(P.base.x,P.base.y,P.base.r+20,'#fff3b0','#fff3b033');label({x:P.base.x,y:P.base.y-90},.3,'만물 창조 '+secsLeft(P.genesis))}
 for(const f of S.fx){
  if(f.salvo||f.arrows){drawRockets(f,vis);continue} // 화차: 떨어질 자리는 안개와 관계없이 보임 (netterfx.js)
  if(f.wake||f.miracle||f.trove||f.advent||f.clash||f.turretPulse)continue; // 기적·감시탑 펄스는 따로 그림
  if(!(f.side===0||f.rise||vis(f)||f.tx!==undefined&&vis({x:f.tx,y:f.ty})))continue;
  if(f.rise){drawRise(f);continue}
  if(f.nova){drawNova(f);continue}
  if(f.moon){drawMoon(f);continue}
  if(f.gaze){drawGaze(f);continue}
  if(f.claws){drawClaws(f);continue}
  if(f.stone){drawStone(f);continue}
  if(f.lob){drawLob(f);continue}
  if(f.muzzle){drawMuzzle(f);continue}
  if(f.drop){drawDrop(f);continue}
  if(f.plunge){drawPlunge(f);continue}
  if(f.crash){drawCrash(f);continue}
  if(f.beam){drawBeam(f);continue}
  if(f.rite){drawRite(f,vis);continue} // 성국의 주문 (ritefx.js)
  if(f.tail){if(f.puff)drawWhelpBreath(f);else drawTail(f);continue} // 야생 비늘갉이 꼬리 휩쓸기 / 길들인 새끼 용 작은 화염 숨결
  if(f.skill){drawSkill(f);continue} // 유닛의 스킬 (skillfx.js)
  if(f.emerald){ // 견습 법사의 치명타: 맞은 적에게서 에메랄드 빛이 터져 퍼짐
   const k=1-f.life/.6,grow=Math.min(1,.25+k*2),u=WIDE?1:.45;g.globalAlpha=Math.max(0,1-k*k);
   ring(f.x,f.y,f.r*grow,'#7dffc4','#12c98066');ring(f.x,f.y,f.r*grow*.55,null,'#b9ffe066');
   const c=scr(f.x,f.y,.5);
   for(let i=0;i<10;i++){const a=i*.628+.2,q=scr(f.x+Math.cos(a)*f.r*grow,f.y+Math.sin(a)*f.r*grow,.5),dx=q.x-c.x,dy=q.y-c.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*5*u,ny=dx/d*5*u,m=i%2?.6:.8; // 밖으로 튀는 보석 조각
    g.beginPath();g.moveTo(c.x+dx*(m-.35),c.y+dy*(m-.35));g.lineTo(c.x+dx*m+nx,c.y+dy*m+ny);g.lineTo(q.x,q.y);g.lineTo(c.x+dx*m-nx,c.y+dy*m-ny);g.closePath();g.fillStyle=i%2?'#0fae6c':'#35e29a';g.fill();g.strokeStyle='#d6ffec';g.lineWidth=1.2;g.stroke()}
   const s=(1-k)*26*u;g.fillStyle='#e9fff5';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?s*.3:s;g.lineTo(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d)}g.closePath();g.fill();g.globalAlpha=1}
  else if(f.shard){ // 주변의 적에게 날아가 박히는 에메랄드 빛줄기
   const a=scr(f.x,f.y,.6),b=scr(f.tx,f.ty,.6),k=Math.min(1,(f.shard+.25-f.life)/f.shard),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,u=WIDE?1:.5;g.globalAlpha=Math.min(1,f.life/.25);g.lineCap='round';
   for(const[w,col]of[[9,'#12c98088'],[4,'#7dffc4'],[1.5,'#ffffff']]){g.strokeStyle=col;g.lineWidth=w*u;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(x,y);g.stroke()}
   if(k<1)for(const[r,col]of[[9,'#12c980aa'],[6,'#7dffc4'],[3,'#ffffff']]){g.fillStyle=col;g.beginPath();g.arc(x,y,r*u,0,7);g.fill()}
   g.lineCap='butt';g.globalAlpha=1}
  else if(f.swords){ // 대천사: 앞쪽 일자 범위와 하늘에서 떨어져 꽂히는 칼
   const d=dist(f,{x:f.tx,y:f.ty})||1,nx=-(f.ty-f.y)/d*f.half,ny=(f.tx-f.x)/d*f.half;g.globalAlpha=Math.min(1,f.life/.25);
   g.beginPath();[[f.x+nx,f.y+ny],[f.tx+nx,f.ty+ny],[f.tx-nx,f.ty-ny],[f.x-nx,f.y-ny]].forEach(([x,y],i)=>{const p=scr(x,y,.15);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.closePath();g.fillStyle='#ffe08a66';g.fill();g.strokeStyle='#fff3b0';g.lineWidth=2.5;g.stroke();
   for(let i=0;i<f.swords;i++){const k=(i+.6)/f.swords,p=scr(f.x+(f.tx-f.x)*k,f.y+(f.ty-f.y)*k,.1),s=WIDE?1:.4,y=p.y-Math.max(0,f.life-.5)/.2*160*s,w=6*s;
    g.fillStyle='#f4f8ff';g.strokeStyle='#7a88a8';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x,y);g.lineTo(p.x-w,y-14*s);g.lineTo(p.x-w,y-64*s);g.lineTo(p.x+w,y-64*s);g.lineTo(p.x+w,y-14*s);g.closePath();g.fill();g.stroke();
    g.fillStyle='#f2c14e';g.fillRect(p.x-18*s,y-70*s,36*s,7*s);g.fillRect(p.x-3*s,y-90*s,6*s,22*s)}
   g.globalAlpha=1}
  else if(f.wave){ // 궁극의 용사: 앞으로 퍼져 나가는 초승달 모양 충격파
   const k=1-f.life/.4,dx=f.tx-f.x,dy=f.ty-f.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*f.half,ny=dx/L*f.half;g.globalAlpha=Math.max(0,1-k*k);g.lineCap='round';
   for(const[back,w,col]of[[0,9,'#ffe9a0'],[.16,6,'#ffc94dcc'],[.32,3,'#ffffffaa']]){const t=k-back;if(t<=0)continue;
    g.beginPath();for(let i=0;i<=10;i++){const a=i/5-1,s=t*(1-a*a*.18),p=scr(f.x+dx*s+nx*a,f.y+dy*s+ny*a,.4);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.strokeStyle=col;g.lineWidth=w*(WIDE?1:.5);g.stroke()}
   g.lineCap='butt';g.globalAlpha=1}
  else if(f.guilt){ // 배교자의 무덤에서 사령술사와 무덤 기사에게 흘러드는 붉은 기운
   setFxPx(f);const k=1-f.life/.8,a=scr(f.x,f.y,.35),b=scr(f.tx,f.ty,.5),from=Math.max(0,k*1.6-.6),to=Math.min(1,k*2.2),n=12;
   if(to>from)for(const[w,col,s]of[[11,'#7a0f22bb',1],[7,'#ff4a5a',1],[4,'#ffb0b8cc',-1]])taper([...Array(n+1)].map((_,i)=>{const t=from+(to-from)*i/n,o=Math.sin(t*8+k*12)*7*s*Math.sin(t*Math.PI)*fxPx;return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t+o}}),q=>w*q**.7*(1-k*.4),col)}
  else if(f.flare)drawFireburst(f); // 화염구, 유성, 포탄의 폭발 (flamefx.js)
  else if(f.boom)drawBoom(f); // 그 밖의 폭발 (flamefx.js)
  else if(f.r){if(f.spell)g.globalAlpha=Math.max(0,Math.min(1,f.life/.4));ring(f.x,f.y,f.r,f.line,f.fill);g.globalAlpha=1} // 주문 범위는 서서히 사라짐
  else if(f.text){const p=scr(f.x,f.y,f.low?WIDE?1.15:2.2:2.6),y=p.y-(1-f.life)*18;g.font='bold '+14*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(f.text,p.x,y);text(f.text,p.x,y,14,f.col)}
  else{const a=scr(f.x,f.y,1.6),b=scr(f.tx,f.ty,.9);g.strokeStyle=f.col||'#ffe08a';g.lineWidth=f.w||2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
 POSTS.forEach((q,i)=>{const o=S.posts[i].known[0],p=scr(flagSpot(q).x,flagSpot(q).y,WIDE?2.7:3.9);g.font='bold '+11*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';const t=postLabel(i,o),at=scr(q.x,q.y,0),w=g.measureText(t).width/2+6;if(at.x>0&&at.x<VW&&at.y>0&&at.y<VH){p.x=Math.max(w,Math.min(VW-w,p.x));p.y=Math.max(14,p.y)} /* 거점이 보이면 글자가 화면 밖으로 잘리지 않게 함 */g.strokeText(t,p.x,p.y);text(t,p.x,p.y,11,o===null?'#e8ecf2':COL[o])});
 for(const f of S.fx)if(f.trove)drawTrove(f,!f.side||vis(f));
 for(const f of S.fx)if(f.advent)drawAdvent(f,f.x!==null&&(!f.side||vis(f)));
 if(bahamutLeft(0))for(const u of S.p[0].roster)if(u.kind=='bahamut'&&u.lane!==null&&!soleOut(0,u.kind))label(u,headOf(u),bahamutLeft(0)+'턴 뒤 출격');
 for(const f of S.fx)if(f.miracle)drawMiracle(f,f.x!==null&&(!f.side||f.miracle=='genesis'||vis(f)));
 // 초토화 작전 대기: 범위 원과 남은 초
 for(const P of S.p)for(const t of P.towers)if(t.demolish>0&&t.lane!==null&&(!t.side||vis(t))){ring(t.x,t.y,SPELLS.demolish.blast,'#ff7a45','#ff572222');label({x:t.x,y:t.y},2.6,`폭파 ${secsTenth(t.demolish)}`)}
 // 개종 기도 중(금빛 기둥+남은 초+끊기는 구간) & 개종된 건물(지붕 금빛 십자가): 안개 무관 양쪽 표시
 for(const P of S.p)for(const t of P.towers)if(t.lane!==null){
  if(t.convert){const q=onLane(t.lane,t),sp=SPELLS.convert,p=scr(t.x,t.y,0);g.save();g.strokeStyle='#ffd54f88';g.lineWidth=14*(WIDE?.55:.28);g.beginPath();const a=scr(t.x-q.dir.x*sp.breakR,t.y-q.dir.y*sp.breakR,.08),b=scr(t.x+q.dir.x*sp.breakR,t.y+q.dir.y*sp.breakR,.08);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.fillStyle='#ffd54f44';g.fillRect(p.x-10,p.y-90,20,90);g.restore();label({x:t.x,y:t.y},3.4,`개종 ${secsLeft(t.convert.t)}`)}
  if(t.converted){const p=scr(t.x,t.y,2.85*buildingSize(t.kind));g.save();g.strokeStyle='#ffd54f';g.lineWidth=WIDE?3.2:2.2;g.beginPath();g.moveTo(p.x,p.y-9);g.lineTo(p.x,p.y+7);g.moveTo(p.x-6,p.y-3);g.lineTo(p.x+6,p.y-3);g.stroke();g.restore()}
  if(t.kind=='holyegg'&&!t.side){const e=BUILDINGS.holyegg.egg,left=Math.max(0,Math.ceil((e.need-(t.brood||0))/(remote(t)?e.out:1)));label({x:t.x,y:t.y},2.5,`${Math.round((t.brood||0)*10)/10}/${e.need} (${left}턴)`)}
 }
 // 세라핌 남은 날개 수 (상대에게도 시야 안이면 표시)
 for(const u of S.units)if(u.kind=='sixwing'&&u.hp>0&&(!u.side||vis(u))){const w=u.wings??UNITS.sixwing.sixWings.count;label({x:u.x,y:u.y},headOf(u)+.55,`날개 ${w}/6`)}
 // 왕위 계승 표식/계승 왕관 & 청야전술 굶주림(%)
 for(const u of S.units)if(u.hp>0&&(!u.side||vis(u))){
  if(u.heirMark||u.heirDone){const p=scr(u.x,u.y,headOf(u)+.55),s=u.heirDone?(WIDE?9:6):(WIDE?5.5:4);g.fillStyle=u.heirDone?'#ffd54f':'#ffe08a';g.strokeStyle='#7a4f10';g.lineWidth=1.2;g.beginPath();g.moveTo(p.x-s,p.y+s*.5);g.lineTo(p.x-s,p.y-s*.6);g.lineTo(p.x-s*.35,p.y);g.lineTo(p.x,p.y-s*.9);g.lineTo(p.x+s*.35,p.y);g.lineTo(p.x+s,p.y-s*.6);g.lineTo(p.x+s,p.y+s*.5);g.closePath();g.fill();g.stroke()}
  if(u.hunger>0){const p=scr(u.x,u.y,headOf(u)+.9);text('-'+Math.round(u.hunger*100)+'%',p.x,p.y,10,'#c4a46a')}
  if(u.talion>0){ring(u.x,u.y,u.r+12,'#e6f4ff','#b8dcff33');label({x:u.x,y:u.y},headOf(u)+.75,`반사 ${secsLeft(u.talion)}`)}
  if(u.gild>0){ring(u.x,u.y,u.r+10,'#ffd54f','#ffe08a55');label({x:u.x,y:u.y},headOf(u)+.95,`황금 ${secsLeft(u.gild)}`)}
  const em=u.eMarch||edictMarchOn(u),eh=u.eHold||edictHoldOn(u);
  if(em||eh){const ep=scr(u.x,u.y,headOf(u)+.45);text((em?'⚔':'')+(eh?'🛡':''),ep.x,ep.y,10,em?'#ffd54f':'#8fc8ff')}
 }
 // 특이점 (안개 무관 양쪽 표시)
 for(const z of S.sings||[]){ring(z.x,z.y,z.r,'#b48cff','#2a145044');label({x:z.x,y:z.y},1.5,`특이점 ${secsLeft(z.t)}`)}
 // 영원의 뜰(기다리는 씨앗 및 피어난 뜰): 안개 무관 양쪽 표시
 for(const z of S.gardens||[]){
  if(z.seed){ring(z.x,z.y,z.r,'#d4ffe088','#b8ffd018');label({x:z.x,y:z.y},1.2,`뜰 씨앗 ${secsLeft(z.t)}`)}
  else{ring(z.x,z.y,z.r,'#d4ffe0','#b8ffd033');label({x:z.x,y:z.y},1.4,`영원의 뜰 ${secsLeft(z.t)}`)}
 }
 // 휴전 선언(흰 띠+남은 시간) & 청야전술(황무지 마른 땅+남은 시간): 안개와 상관없이 양쪽에 보임
 for(let l=0;l<3;l++)if((S.truces?.[l]||0)>0){
  const L=len(l),w=42*laneK(l);g.save();g.globalAlpha=.32;g.strokeStyle='#eef5ff';g.lineWidth=w*(WIDE?.55:.28);g.lineCap='round';g.beginPath();
  for(let s=40;s<=L-40;s+=40){const q=point(l,s),p=scr(q.x,q.y,.08);s===40?g.moveTo(p.x,p.y):g.lineTo(p.x,p.y)}g.stroke();g.restore();
  const mq=point(l,L/2),mp=scr(mq.x,mq.y,1.4);text(`휴전 ${secsLeft(S.truces[l])}`,mp.x,mp.y,13,'#eef5ff');
 }
 for(let l=0;l<2;l++){const w=S.wastes?.[l];if(!w||!(w.t>0))continue;
  const L=len(l),a=w.side===0?40:L/2,b=w.side===0?L/2:L-40;g.save();g.globalAlpha=.34;g.strokeStyle='#8a6d3b';g.lineWidth=44*laneK(l)*(WIDE?.55:.28);g.lineCap='round';g.beginPath();
  for(let s=a;s<=b;s+=40){const q=point(l,s),p=scr(q.x,q.y,.06);s===a?g.moveTo(p.x,p.y):g.lineTo(p.x,p.y)}g.stroke();g.restore();
  const mq=point(l,(a+b)/2),mp=scr(mq.x,mq.y,1.1);text(`황무지 ${secsLeft(w.t)}`,mp.x,mp.y,12,'#e8c87a');
 }
}
