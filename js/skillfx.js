if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 스킬을 쓸 때의 이펙트. skill.js의 castFx가 S.fx에 넣은 {skill:종류, x,y, tx,ty, r, life, full}을 draw.js가 여기로 넘김
// 크기는 모두 게임 좌표 단위라 확대해도 지도와 비율이 맞음. k는 0(시작)에서 1(끝)까지 가는 진행 정도
let fxPx=1; // 게임 좌표 1이 화면에서 차지하는 픽셀 수
const clamp01=v=>Math.max(0,Math.min(1,v)),easeOut=v=>1-(1-clamp01(v))**3;
const up=(x,y,h)=>scr(x,y,h/50); // h도 게임 좌표 단위의 높이
const fade=a=>g.globalAlpha=clamp01(a);
function path(pts,fill,line,w=1.5){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=Math.max(1,w*fxPx);g.stroke()}}
function dot(p,r,col){g.fillStyle=col;g.beginPath();g.arc(p.x,p.y,Math.max(.1,r*fxPx),0,7);g.fill()}
// 가운데가 밝고 가장자리로 갈수록 사라지는 빛. rgb는 '255,220,120' 꼴
function glow(p,r,rgb,a=1){r=Math.max(.1,r*fxPx);const q=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(.45,`rgba(${rgb},${a*.45})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}
// 땅에서 솟는 빛기둥
function pillar(x,y,w,h,rgb,a=.8){
 const b=up(x,y,0),t=up(x,y,h),s=w*fxPx,q=g.createLinearGradient(0,b.y,0,t.y);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);
 g.fillStyle=q;g.beginPath();g.ellipse(b.x,b.y,s,s*.45,0,0,Math.PI);g.lineTo(t.x-s*.8,t.y);g.lineTo(t.x+s*.8,t.y);g.closePath();g.fill();
}
// 땅에 눕혀 그리는 별 모양 문양. step칸씩 건너 이음
function sigil(x,y,r,n,step,rot,col,w){
 const at=i=>{const a=rot+i*Math.PI*2/n;return scr(x+Math.cos(a)*r,y+Math.sin(a)*r,.12)};
 g.strokeStyle=col;g.lineWidth=Math.max(1,w*fxPx);g.beginPath();for(let i=0;i<n;i++){const a=at(i),b=at(i+step);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();
}
// 굵기가 변하는 띠: 화면 좌표의 점들을 잇고, width(0~1)가 그 자리의 굵기(게임 좌표). 선을 그대로 긋는 대신 쓸 것
function taper(pts,width,fill,line,w=1.2){
 const n=pts.length-1,a=[],b=[];if(n<1)return;
 pts.forEach((p,i)=>{const q=pts[Math.min(n,i+1)],o=pts[Math.max(0,i-1)],x=q.x-o.x,y=q.y-o.y,l=Math.hypot(x,y)||1,h=width(i/n)*fxPx/2;a.push({x:p.x-y/l*h,y:p.y+x/l*h});b.unshift({x:p.x+y/l*h,y:p.y-x/l*h})});
 path([...a,...b],fill,line,w);
}
function crossMark(p,s,col){s*=fxPx;g.fillStyle=col;g.fillRect(p.x-s*.17,p.y-s*.5,s*.34,s);g.fillRect(p.x-s*.5,p.y-s*.17,s,s*.34)}
// 화면 위의 네모난 조각을 돌려 그림
function chip(p,s,rot,col){const c=Math.cos(rot)*s*fxPx,d=Math.sin(rot)*s*fxPx;path([{x:p.x+c,y:p.y+d},{x:p.x-d*.7,y:p.y+c*.7},{x:p.x-c,y:p.y-d},{x:p.x+d*.7,y:p.y-c*.7}],col)}

const SKILL_FX={
 // 공성탑의 과열 포격: 탑이 붉게 달아오르고 연기를 뿜으며, 포탄들이 곧장 하늘로 솟구침. 떨어지는 포탄은 draw.js의 drawPlunge
 overheat(f,k){
  const top=HEAD.siegetower*unitSize()*.8,s=WIDE?1:.5,q=k*f.full/UNITS.siegetower.skill.overheat.rise,n=Math.min(7,f.n||1),a=(1-k)*1.7;fade(a);
  ring(f.x,f.y,24+34*easeOut(k*1.6),'#ff7a2e','#ff3a1e33');const m=scr(f.x,f.y,top*.5),h=scr(f.x,f.y,top);glow(m,46,'255,70,25',.8);glow(h,34*(1-k*.5),'255,190,90',.95);
  for(let i=0;i<12;i++){const t=clamp01(k*1.5-i*.04);if(!t)continue;fade((1-t)*.75);const p=scr(f.x+Math.sin(i*2.4)*(8+t*22),f.y,top*(.5+i%3*.2)+t*2.4);dot(p,6+t*13,i%3?'#6a6260':'#a35238')}
  if(q<1)for(let i=0;i<n;i++){const x=f.x+(i-(n-1)/2)*9;drawBall(v=>scr(x,f.y,top+(1-(1-v)**2)*PEAK()),Math.max(0,q-i%2*.06),9.5*s,'#ff7a3a')}
 },
 // 교황: 금빛 문양과 하늘빛이 온 범위를 덮고, 십자가들이 떠오름. 머리 위에는 커다란 삼중관의 빛
 absolve(f,k){
  const o=easeOut(k*2.2),s=fxPx,p=up(f.x,f.y,84);fade((1-k)*1.9);ring(f.x,f.y,f.r*o,'#fff8dc','#ffe08a2a');ring(f.x,f.y,f.r*easeOut(k*2.2-.3),'#ffd65a');sigil(f.x,f.y,f.r*.94*o,12,5,k*.7,'#ffe9a0',2.4);sigil(f.x,f.y,f.r*.5*o,4,1,Math.PI/4-k,'#ffffff',2);
  pillar(f.x,f.y,20*(1-k*.4),170*o,'255,238,170',.9);glow(p,52,'255,240,180',.75);for(let i=0;i<3;i++){g.strokeStyle='#ffd65a';g.lineWidth=Math.max(1.5,3*s);g.beginPath();g.ellipse(p.x,p.y-i*11*s*o,(22-i*5)*s*o,(8-i*2)*s*o,0,0,7);g.stroke()}crossMark({x:p.x,y:p.y-42*s*o},24*o,'#fffdf0');
  for(let i=0;i<22;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/22),t=clamp01(k*1.35-i%5*.06);crossMark(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,6+t*(50+i%4*14)),(11+i%3*4)*easeOut(t*5),i%2?'#ffffff':'#ffe08a')}
 },
 // 무덤 기사: 무덤에서 뽑혀 나온 혼이 갑옷으로 빨려 들고, 칼에 푸른 불이 붙음
 devour(f,k){
  fade((1-k)*2);ring(f.tx,f.ty,32*(1-easeOut(k*1.5)*.7),'#8dffd8','#12382f99');pillar(f.tx,f.ty,13*(1-k),65,'120,255,205',.7);
  for(let i=0;i<12;i++){const t=clamp01(k*2-i*.06);if(t<=0||t>=1)continue;const w=Math.sin(t*8+i*2)*13*(1-t);glow(up(f.tx+(f.x-f.tx)*t+w,f.ty+(f.y-f.ty)*t-w,8+Math.sin(t*Math.PI)*36+t*18),11-i*.4,i%3?'125,255,205':'225,255,245',.95)}
  const q=clamp01((k-.4)/.6);if(q>0){fade((1-q)*2);ring(f.x,f.y,38*easeOut(q*2),'#d9fff2','#2bd8a044');pillar(f.x,f.y,15*(1-q*.6),105*easeOut(q*3),'95,235,185',.85);for(let i=0;i<8;i++){const a=i*.785+q*4;dot(up(f.x+Math.cos(a)*20,f.y+Math.sin(a)*20,10+q*62),3*(1-q*.6),i%2?'#d9fff2':'#5fe0b4')}}
 },
 // 지휘관: 금빛 기둥과 오라 끝까지 퍼지는 파동, 머리 위에 떠오르는 왕관
 aura(f,k){
  const e=easeOut(k*1.6);fade((1-k)*1.6);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,d=.06,q=(t,o)=>scr(f.x+Math.cos(a+o)*f.r*t,f.y+Math.sin(a+o)*f.r*t,.1);path([q(e*.25,0),q(e,-d),q(e,d)],'#ffd65a77')}
  ring(f.x,f.y,f.r*e,'#fff3b0','#ffd65a22');ring(f.x,f.y,f.r*easeOut(k*1.6-.25),'#ffb03a');
  pillar(f.x,f.y,15,120,'255,214,90',.85);
  const p=up(f.x,f.y,48+18*easeOut(k*2)),s=17*easeOut(k*4)*fxPx;glow(p,30,'255,224,138',.7);
  path([[-1,.5],[-1.1,-.5],[-.5,0],[0,-.8],[.5,0],[1.1,-.5],[1,.5]].map(([x,y])=>({x:p.x+x*s,y:p.y+y*s})),'#ffe08a','#7a4d00',1.2);
 },
 // 사제: 빛 구슬들이 날아가 아군에게 초록 기둥과 떠오르는 십자가를 일으킴
 heal(f,k){
  fade((1-k)*2.5);for(let i=0;i<6;i++){const t=clamp01(k*3.2-i*.1);if(t>0&&t<1)glow(up(f.x+(f.tx-f.x)*t,f.y+(f.ty-f.y)*t,22+Math.sin(t*Math.PI)*30),8-i*.7,i%2?'255,243,176':'141,240,154',1)}
  glow(up(f.x,f.y,25),20*(1-k),'255,243,176',.8);
  const t=clamp01((k-.22)/.78);if(!t)return;fade((1-t)*1.8);
  pillar(f.tx,f.ty,14,85,'110,235,130',.75);ring(f.tx,f.ty,30*easeOut(t*1.6),'#c9ffd0','#6df08a44');
  for(let i=0;i<7;i++){const a=i*2.4;crossMark(up(f.tx+Math.cos(a)*17,f.ty+Math.sin(a)*12,8+t*(38+i%3*16)),9+i%3*3,i%2?'#ffffff':'#7dff96')}
 },
 // 성기사: 몸을 감싸는 커다란 빛의 방패와 주변 아군에게 퍼지는 방어막 파동
 self(f,k){
  const pop=1.25-.25*easeOut(k*4),s=26*easeOut(k*6)*pop*fxPx,p=up(f.x,f.y,24);fade((1-k)*2);
  if(f.r)ring(f.x,f.y,f.r*easeOut(k*1.8),'#bfeaff','#ffe08a22');
  ring(f.x,f.y,14+24*easeOut(k),'#ffe08a','#ffe08a44');glow(p,42,'255,224,138',.65);
  g.beginPath();g.moveTo(p.x,p.y-s);g.quadraticCurveTo(p.x+s*.45,p.y-s*.72,p.x+s*.85,p.y-s*.75);g.quadraticCurveTo(p.x+s*.95,p.y+s*.45,p.x,p.y+s*1.1);g.quadraticCurveTo(p.x-s*.95,p.y+s*.45,p.x-s*.85,p.y-s*.75);g.quadraticCurveTo(p.x-s*.45,p.y-s*.72,p.x,p.y-s);
  g.closePath();g.fillStyle='#fff3b066';g.fill();g.strokeStyle='#ffd65a';g.lineWidth=Math.max(1.5,3*fxPx);g.stroke();crossMark(p,s*1.05/fxPx,'#ffffffdd');
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.3,d=24+30*easeOut(k);chip({x:p.x+Math.cos(a)*d*fxPx,y:p.y+Math.sin(a)*d*fxPx},3.5*(1-k*.6),a,'#ffe9a0')}
 },
 // 사령술사: 무덤 위의 보랏빛 마법진에서 혼불이 소용돌이치며 솟음
 raise(f,k){
  fade((1-k)*1.8);const a=up(f.x,f.y,28),b=up(f.tx,f.ty,8),n=16;glow(a,20,'180,140,255',.8*(1-k));
  for(const[w,col,s]of[[13,'#5a2f9ccc',1],[6,'#c9a0ff',1],[7,'#7a4fc0aa',-1]])taper([...Array(n+1)].map((_,i)=>{const t=clamp01(easeOut(k*4)-(1-i/n)*(.35+.5*(k<.3?1:clamp01(1.6-k*2)))),o=Math.sin(t*9+k*16)*9*s*Math.sin(t*Math.PI)*fxPx;return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t+o}}),q=>w*q**.7*(1-k*.5),col); // 지팡이에서 무덤으로 흘러드는 혼의 띠
  const r=34*easeOut(k*3);ring(f.tx,f.ty,r,'#d9b8ff','#4a2a80aa');ring(f.tx,f.ty,r*.8,'#b48cff');sigil(f.tx,f.ty,r*.8,6,2,k*2.5,'#e3d0ff',1.8);
  pillar(f.tx,f.ty,16,90,'150,90,240',.75);
  for(let i=0;i<9;i++){const t=(k*1.5+i/9)%1,c=i*2.1+t*7;glow(up(f.tx+Math.cos(c)*20*(1-t*.5),f.ty+Math.sin(c)*20*(1-t*.5),t*75),9*(1-t*.6),i%3?'180,140,255':'140,255,200',.95)}
 },
 // 대천사: 등 뒤로 펼쳐지는 빛의 날개와 후광, 칼이 꽂힌 자리의 섬광 (칼은 draw.js의 f.swords)
 swords(f,k){
  const p=up(f.x,f.y,62),o=easeOut(k*3.5),s=fxPx;fade((1-k)*2);glow(p,55,'255,240,180',.6);
  for(const d of[-1,1])for(let i=0;i<6;i++){const a=(-1.15+i*.3)*o+(1-o)*.9,L=(50-i*5)*o*s,x=p.x+d*5*s,y=p.y,cx=Math.cos(a)*d,cy=Math.sin(a),w=5*s;
   path([{x,y},{x:x+cx*L*.55-cy*w*d,y:y+cy*L*.55+cx*w*d},{x:x+cx*L,y:y+cy*L},{x:x+cx*L*.55+cy*w*d,y:y+cy*L*.55-cx*w*d}],i%2?'#fff8dccc':'#ffe9a0cc')}
  g.strokeStyle='#ffd65a';g.lineWidth=Math.max(1.5,3*s);g.beginPath();g.ellipse(p.x,p.y-22*s,13*s,5*s,0,0,7);g.stroke();
  const t=clamp01((k-.22)/.5);if(t>0&&t<1)for(let i=0;i<f.n;i++){const q=(i+.6)/f.n,x=f.x+(f.tx-f.x)*q,y=f.y+(f.ty-f.y)*q;fade((1-t)*1.5);ring(x,y,10+26*easeOut(t),'#ffffff','#ffe08a66');glow(up(x,y,6),24*(1-t)+4,'255,255,235',1)}
 },
 // 타천사: 핏빛 오망성이 새겨지고 불기둥이 터져 오름
 hell(f,k){
  fade((1-k)*1.8);const o=easeOut(k*3);ring(f.x,f.y,f.r*o,'#ff3a1e');sigil(f.x,f.y,f.r*o,5,2,-Math.PI/2+k*.5,'#1a0206',9);sigil(f.x,f.y,f.r*o,5,2,-Math.PI/2+k*.5,'#ff4a2a',4);
  const h=170*easeOut(k*2.5);pillar(f.x,f.y,34*(1-k*.5),h,'190,20,20',.95);pillar(f.x,f.y,19*(1-k*.5),h*.8,'255,150,40',.95);pillar(f.x,f.y,8*(1-k*.5),h*.6,'255,245,190',1);
  for(let i=0;i<20;i++){const a=i*2.4,d=f.r*(.2+i%5*.2)*o;dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.15)*Math.PI)*(45+i%4*28)),3.4*(1-k*.6),i%3?'#ff7a2e':'#ffd65a')}
 },
 // 거대 골렘: 땅을 내리쳐 바위가 튀어 오르고 흙먼지가 밀려남
 quake(f,k){
  const o=easeOut(k*1.5);fade((1-k)*1.5);ring(f.x,f.y,f.r*o,'#ffd27a','#b98a5533');ring(f.x,f.y,f.r*o*.7,'#fff0c8');
  for(let i=0;i<16;i++){const a=i*Math.PI/8;glow(up(f.x+Math.cos(a)*f.r*o,f.y+Math.sin(a)*f.r*o,6),17*(.6+k*.7),'205,170,120',.65)}
  for(let i=0;i<15;i++){const a=i*2.4,d=f.r*(.3+i%4*.2)*(.35+.65*o),p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.2)*Math.PI)*(38+i%5*16)),s=6+i%3*3;chip(p,s,a+k*6,'#4d3626');chip({x:p.x-s*.15*fxPx,y:p.y-s*.2*fxPx},s*.7,a+k*6,'#a57c55')}
 },
 // 거울 환술사: 환영이 생긴 자리에 거울이 나타났다가 산산이 깨짐
 mirror(f,k){
  fade((1-k)*2);const a=up(f.x,f.y,28),p=up(f.tx,f.ty,26),s=fxPx;glow(a,22*(1-k),'217,200,255',.9);
  if(k<.35){const t=easeOut(k/.18),w=17*t*s,h=30*t*s;g.strokeStyle='#e3d6ff99';g.lineWidth=Math.max(1,3*s);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(p.x,p.y);g.stroke();
   glow(p,46,'200,180,255',.7);const q=g.createLinearGradient(p.x-w,p.y-h,p.x+w,p.y+h);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#a9c4ff');q.addColorStop(1,'#d9c8ff');
   g.beginPath();g.ellipse(p.x,p.y,w,h,0,0,7);g.fillStyle=q;g.fill();g.strokeStyle='#8a5fd0';g.lineWidth=Math.max(1.5,3.5*s);g.stroke();
   if(k>.18){g.strokeStyle='#5a3f90';g.lineWidth=Math.max(1,1.2*s);g.beginPath();for(let i=0;i<7;i++){const c=i*.9;g.moveTo(p.x,p.y);g.lineTo(p.x+Math.cos(c+.2)*w*.5,p.y+Math.sin(c+.2)*h*.5);g.lineTo(p.x+Math.cos(c)*w,p.y+Math.sin(c)*h)}g.stroke()}
  }else{const t=(k-.35)/.65,o=easeOut(t);glow(p,50*(1-t),'230,220,255',1);ring(f.tx,f.ty,42*o,'#e3d6ff','#b48cff33');
   for(let i=0;i<16;i++){const c=i*2.4,d=(16+i%4*13)*o*s;chip({x:p.x+Math.cos(c)*d,y:p.y+Math.sin(c)*d*1.1+t*t*22*s},4+i%3*2.5,c+t*7,['#ffffff','#a9c4ff','#d9c8ff'][i%3])}}
 },
 // 비전 검사: 몸을 감싸는 보랏빛 방어막과, 둘레를 돌다가 몸으로 모여드는 마법 칼 다섯 자루
 empower(f,k){
  const o=easeOut(k*4),p=up(f.x,f.y,26),s=fxPx,r=30*o;fade((1-k)*2);
  ring(f.x,f.y,34*o,'#d9c8ff','#7a5fd044');sigil(f.x,f.y,34*o,5,2,k*3,'#c9b0ff',1.6);glow(p,46,'180,140,255',.6);
  g.beginPath();g.arc(p.x,p.y,r*s,0,7);g.fillStyle='#b48cff33';g.fill();g.strokeStyle='#f1eaff';g.lineWidth=Math.max(1,2.2*s);g.stroke();
  const near=1-easeOut((k-.45)/.4);
  for(let i=0;i<5;i++){const a=i*1.257+k*5,d=(12+30*near)*s,c={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*.55},h=15*s,w=3.2*s;path([{x:c.x,y:c.y-h},{x:c.x+w,y:c.y-h*.5},{x:c.x+w*.6,y:c.y+h*.6},{x:c.x-w*.6,y:c.y+h*.6},{x:c.x-w,y:c.y-h*.5}],'#f1eaff','#8a5fd0',1);path([{x:c.x-w*2,y:c.y+h*.6},{x:c.x+w*2,y:c.y+h*.6},{x:c.x+w*2,y:c.y+h*.75},{x:c.x-w*2,y:c.y+h*.75}],'#f2c14e')}
  const t=clamp01((k-.6)/.4);if(t>0)pillar(f.x,f.y,13,95*easeOut(t),'190,150,255',.8);
 },
 // 마나 화수분: 항아리에서 마나가 솟구쳐 방울로 흩어지고, 커다란 마나 방울 하나가 위로 떠오름
 pour(f,k){
  const s=fxPx,o=easeOut(k*2.5),b=up(f.x,f.y,30);fade((1-k)*2);
  ring(f.x,f.y,28*o,'#c9f1ff','#5fb4ff44');glow(b,28,'95,180,255',.7);pillar(f.x,f.y,9,75*o,'111,220,255',.7);
  for(let i=0;i<9;i++){const t=clamp01(k*1.5-i%3*.12);if(t<=0||t>=1)continue;const a=i*.698,d=30*t*s;dot({x:b.x+Math.cos(a)*d,y:b.y+Math.sin(a)*d*.45-Math.sin(t*Math.PI)*26*s},3.2*(1-t*.5),i%2?'#6fdcff':'#2f7dff')}
  const p=up(f.x,f.y,44+30*o),w=8*easeOut(k*4)*s;glow(p,20,'143,227,255',.8);
  g.beginPath();g.moveTo(p.x,p.y-w*1.7);g.quadraticCurveTo(p.x+w*1.15,p.y-w*.2,p.x+w,p.y+w*.35);g.arc(p.x,p.y+w*.35,w,0,Math.PI);g.quadraticCurveTo(p.x-w*1.15,p.y-w*.2,p.x,p.y-w*1.7);g.closePath();
  g.fillStyle='#5fb4ff';g.fill();g.strokeStyle='#ffffff';g.lineWidth=Math.max(1,1.6*s);g.stroke();
 },
 // 이단심문관: 붉은 심문의 원 위에 펼쳐진 책으로 글자의 불씨들이 빨려 들어가고, 끝에 낙인이 찍힘
 seize(f,k){
  const o=easeOut(k*3),p=up(f.x,f.y,58+6*Math.sin(k*6)),s=fxPx;fade((1-k)*2.2);
  ring(f.x,f.y,40*o,'#ff9d6b','#8e1f2a55');sigil(f.x,f.y,40*o,4,1,k*2,'#ffd27a',2);sigil(f.x,f.y,40*o,4,1,k*2+Math.PI/4,'#ff6b4a',2);pillar(f.x,f.y,13,80,'255,110,70',.6);glow(p,40,'255,170,90',.75);
  for(let i=0;i<14;i++){const t=(k*1.7+i/14)%1,a=i*2.4+t*2,d=(1-t)*62*s;chip({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*.7},3.6*(.4+.6*(1-t)),a+k*8,i%2?'#ffd27a':'#ff6b4a')}
  const w=20*o*s,h=13*s;for(const d of[-1,1]){path([{x:p.x,y:p.y-h*.7},{x:p.x+d*w,y:p.y-h},{x:p.x+d*w,y:p.y+h*.7},{x:p.x,y:p.y+h}],'#fff3dc','#6e1626',2.4);
   g.strokeStyle='#a0502e';g.lineWidth=Math.max(.8,1.2*s);g.beginPath();for(let i=0;i<3;i++){const y=p.y-h*.35+i*h*.4;g.moveTo(p.x+d*w*.2,y);g.lineTo(p.x+d*w*.8,y-h*.1)}g.stroke()}
  const t=clamp01((k-.5)/.3);if(t>0){glow(p,30*t,'255,90,50',.8);crossMark(p,26*(1.6-.6*easeOut(t)),'#d62f2f')}
 },
 // 대마법사: 서리, 화염, 번개의 세 구슬이 돌며 모여들어, 머리 위에 빛나는 두루마리가 펼쳐짐
 echo(f,k){
  const o=easeOut(k*3),p=up(f.x,f.y,62),s=fxPx,near=1-easeOut(k/.55);fade((1-k)*2.4);
  ring(f.x,f.y,42*o,'#ffe08a','#7a5fd044');sigil(f.x,f.y,42*o,6,2,k*2.5,'#ffe08a',2);sigil(f.x,f.y,42*o,3,1,-k*3,'#d9c8ff',1.6);pillar(f.x,f.y,12,85*o,'200,170,255',.55);
  if(near>.02)['143,227,255','255,122,46','255,224,138'].forEach((c,i)=>{const a=i*2.094+k*11,d=46*near*s;for(let j=0;j<4;j++){const b=a-j*.22;glow({x:p.x+Math.cos(b)*d,y:p.y+Math.sin(b)*d*.6},(13-j*2.5),c,1-j*.22)}});
  const t=easeOut((k-.4)/.25);if(t>0){glow(p,46*t,'255,235,170',.85);const w=19*t*s,h=13*s;path([{x:p.x-w,y:p.y-h},{x:p.x+w,y:p.y-h},{x:p.x+w,y:p.y+h},{x:p.x-w,y:p.y+h}],'#fff6dc','#7a5fd0',2.2);
   for(const d of[-1,1])path([{x:p.x+d*w-3*s,y:p.y-h*1.25},{x:p.x+d*w+3*s,y:p.y-h*1.25},{x:p.x+d*w+3*s,y:p.y+h*1.25},{x:p.x+d*w-3*s,y:p.y+h*1.25}],'#ffd65a','#7a5fd0',1.6);
   if(t>.6){dot(p,5.5,'#7a5fd0');dot(p,2.8,'#ffe08a')}}
 },
 // 명장: 달궈진 망치 자국이 땅에 찍히고 불똥이 튀며, 불을 뿜을 쪽으로 열기가 번짐 (불길은 flamefx.js의 drawBreath)
 breath(f,k){
  const o=easeOut(k*3),p=up(f.x,f.y,30),s=fxPx,a=Math.atan2(f.ty-f.y,f.tx-f.x);fade((1-k)*2);
  ring(f.x,f.y,34*o,'#ffb03a','#ff5a1e44');sigil(f.x,f.y,34*o,6,2,k*2,'#ffd65a',2);glow(p,48*(1-k*.5),'255,150,50',.9);
  for(let i=0;i<3;i++){const t=clamp01(k*2-i*.2);if(t>0&&t<1){g.strokeStyle='#ffe9a0';g.lineWidth=Math.max(1,(5-i)*s*(1-t));g.beginPath();for(let j=0;j<=8;j++){const c=a+(j/4-1)*.7,q=scr(f.x+Math.cos(c)*130*t,f.y+Math.sin(c)*130*t,.3);j?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y)}g.stroke()}}
  for(let i=0;i<14;i++){const c=i*2.4,d=(14+i%4*13)*o*s;dot({x:p.x+Math.cos(c)*d,y:p.y+Math.sin(c)*d*.7-Math.sin(clamp01(k*1.2)*Math.PI)*26*s},3*(1-k*.7),i%2?'#ffe9a0':'#ff7a2e')}
 },
 // 중갑 보병: 방패가 부딪힌 곳에서 앞으로 밀려 나가는 활 모양의 충격과 먼지
 bash(f,k){
  const a=Math.atan2(f.ty-f.y,f.tx-f.x),s=fxPx,t=clamp01((k-.14)/.86);if(!t)return;fade((1-t)*1.8);
  g.lineCap='round';for(let i=0;i<3;i++){const e=clamp01(t*1.9-i*.18);if(!e||e>=1)continue;const d=13+easeOut(e)*30;g.strokeStyle=i%2?'#ffe08a':'#ffffff';g.lineWidth=Math.max(1,(5-i)*s*(1-e));g.beginPath();for(let j=0;j<=8;j++){const c=a+(j/4-1)*.75,q=up(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,16);j?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y)}g.stroke()}g.lineCap='butt';
  glow(up((f.x+f.tx)/2,(f.y+f.ty)/2,18),24*(1-t),'255,240,190',.9);
  for(let i=0;i<7;i++){const c=a+(i-3)*.28,d=14+easeOut(t)*(24+i%3*9);glow(up(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d,3+t*8),6+t*7,'214,200,170',.55)}
 },
 // 기사: 돌진한 길을 따라 남는 은빛 칼바람과 흙먼지
 dash(f,k){
  const L=Math.hypot(f.tx-f.x,f.ty-f.y)||1,x=(f.tx-f.x)/L,y=(f.ty-f.y)/L,h=clamp01(k*f.full*520/L),b=clamp01((k-.3)/.7),at=(q,o,z=16)=>up(f.x+x*L*q-y*o,f.y+y*L*q+x*o,z);fade((1-k)*1.9);
  if(h>b){path([at(b,0),at(b+(h-b)*.6,-17),at(h,-9),at(h+.07,0),at(h,9),at(b+(h-b)*.6,17)],'#cfe0ff55');path([at(b,0),at(b+(h-b)*.7,-7),at(h+.05,0),at(b+(h-b)*.7,7)],'#ffffffcc')}
  for(const o of[-24,-15,15,24]){const p=Math.min(h,b+.12),q=h*.92;taper([0,.25,.5,.75,1].map(t=>at(p+(q-p)*t,o*(1-t*.25),10)),t=>7*Math.sin(t*Math.PI*.85+.1),'#e6eeffcc')} // 갈라지는 바람의 칼날
  for(let i=0;i<9;i++){const q=(i+.5)/9;if(q<=h)glow(at(q,(i%3-1)*(9+k*14),3+k*13),7+k*10,'205,182,140',.5*(1-k))}
 },
 // 숲그늘 궁수: 길게 뻗는 초록빛 화살과 소용돌이치는 나뭇잎
 pierce(f,k){
  const a=up(f.x,f.y,22),b=up(f.tx,f.ty,22),h=easeOut(k*3),t=clamp01(h-.45*(1-k)),at=q=>({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q}),p=at(h),q=at(k<.4?0:t*clamp01((k-.4)/.3)),c=Math.atan2(b.y-a.y,b.x-a.x),s=fxPx;fade((1-k)*2.2);g.lineCap='round';
  for(const[w,col]of[[15,'#7dff6a44'],[7,'#b8ff8acc'],[2.5,'#ffffff']]){g.strokeStyle=col;g.lineWidth=Math.max(1,w*s*(1-k*.6));g.beginPath();g.moveTo(q.x,q.y);g.lineTo(p.x,p.y);g.stroke()}
  if(k<.5){glow(p,20,'200,255,122',.9);const r=(x,y)=>({x:p.x+(Math.cos(c)*x-Math.sin(c)*y)*s,y:p.y+(Math.sin(c)*x+Math.cos(c)*y)*s});path([r(16,0),r(-6,-8),r(-1,0),r(-6,8)],'#f4ffe6','#3f7a3c',1.6)}
  for(let i=0;i<14;i++){const e=(i+.5)/14;if(e>h)continue;const m=at(e),w=i*2.4+k*9,d=(5+k*24)*s;chip({x:m.x+Math.cos(w)*d,y:m.y+Math.sin(w)*d*.6},3.4*(1-k*.6),w,i%3?'#7fc24a':'#e8b04a')}
  g.lineCap='butt';
 },
 // 종말의 짐승: 묵시록 3인장 (1 전쟁: 붉은 화염 인장, 2 기근: 보랏빛 핏빛 흡혈 소용돌이, 3 죽음: 독록·검붉은 처형 마법진)
 seal(f,k){
  const ph=f.phase||1,col=ph===1?'#ff6b4a':ph===2?'#d4a6ff':'#a6e86b',rgb=ph===1?'255,90,50':ph===2?'190,80,235':'140,220,75',fill=ph===1?'#8a181044':ph===2?'#4a146844':'#284a1444';
  const o=easeOut(k*2.4);fade((1-k)*2);
  ring(f.x,f.y,f.r*o,col,fill);ring(f.x,f.y,f.r*easeOut(k*2.2-.22),'#ffd26a');
  sigil(f.x,f.y,f.r*.95*o,7,3,(ph===2?-1:1)*k*2.5,col,3);sigil(f.x,f.y,f.r*.55*o,7,2,-k*3,'#ff3b52',2);
  pillar(f.x,f.y,22*(1-k*.5),170*o*(1-k*.3),rgb,.85);glow(up(f.x,f.y,36),f.r*.7*(1-k*.5),rgb,.9);
  for(let i=0;i<18;i++){const a=i*TAU/18+k*2,d=f.r*(ph===2?1-.7*o:.2+.8*o),p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,14+Math.sin(clamp01(k*1.3)*Math.PI)*42);chip(p,6*(1-k*.5),a+k*7,i%3?col:'#ffd26a')}
 },
 // 고리 파수꾼: 토성의 고리가 겹겹이 퍼져 나가고, 닿은 땅에 서리가 돋음
 ripple(f,k){
  const s=fxPx;fade((1-k)*1.9);ring(f.x,f.y,f.r*easeOut(k*1.9),'#dff9ff','#8fe3ff14');
  for(let i=0;i<3;i++){const t=clamp01(k*1.7-i*.17);if(!t||t>=1)continue;const d=f.r*easeOut(t);fade((1-t)*1.7);
   g.strokeStyle=i%2?'#ffe3a8':'#e3c98f';g.lineWidth=Math.max(1.5,(9-i*2)*s*(1-t*.6));g.beginPath();for(let j=0;j<=40;j++){const a=j*TAU/40,p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,16*(1-t)+4);j?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}
  fade((1-k)*2);glow(up(f.x,f.y,20),36*(1-k),'255,230,170',.8);
  for(let i=0;i<16;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/16),t=clamp01(k*2.4-d/f.r*.9);if(t>0)chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,3+t*10),6*(1-k*.6)*easeOut(t*2),a,i%3?'#bff0ff':'#ffffff')}
 },
 // 왕명 집행: 창이 꿰뚫고 지나간 뒤 대상 위에 금빛 왕관 인장이 찍힘
 decree(f,k){
  const a=Math.atan2(f.ty-f.y,f.tx-f.x),c=Math.cos(a),s=Math.sin(a),hit=clamp01(k*3.2),t=clamp01((k-.18)*1.5);
  fade((1-k)*1.9);ring(f.tx,f.ty,18+20*easeOut(hit),'#ffd25a','#ffbe3c33');
  if(k<.65){
   const back=up(f.x-c*8,f.y-s*8,16),tip=up(f.tx+c*28*easeOut(hit),f.ty+s*28*easeOut(hit),16);
   const on=t=>({x:back.x+(tip.x-back.x)*t,y:back.y+(tip.y-back.y)*t});taper([0,.5,.8,1].map(on),t=>7*(1-k)*(.3+t),'#c98a2e');taper([0,.5,.8,1].map(on),t=>3*(1-k)*(.3+t),'#fff3b0');taper([.74,.84,1,1.1].map(on),t=>t<.5?4+t*26:30*(1.05-t),'#ffe08a','#9a6418',1.4); // 금빛 창날
   glow(up(f.tx,f.ty,16),24*(1-k*.5),'255,216,110',.95);
  }
  const seal=up(f.tx,f.ty,34+10*easeOut(t)),w=16*fxPx,h=11*fxPx;
  fade((1-k)*2.1*easeOut(hit));
  g.fillStyle='#ffd25a';g.strokeStyle='#fff3b0';g.lineWidth=Math.max(1,1.6*fxPx);
  g.beginPath();g.moveTo(seal.x-w,seal.y+h*.5);g.lineTo(seal.x-w*.85,seal.y-h*.5);g.lineTo(seal.x-w*.35,seal.y);g.lineTo(seal.x,seal.y-h*.85);g.lineTo(seal.x+w*.35,seal.y);g.lineTo(seal.x+w*.85,seal.y-h*.5);g.lineTo(seal.x+w,seal.y+h*.5);g.closePath();g.fill();g.stroke();
  sigil(f.tx,f.ty,16+10*easeOut(t),6,2,k*.8,'#ffe08a',1.8);
 }
};
// 스킬을 쓰는 몸놀림. 방패 밀기: 방패를 당겼다가 온몸으로 밀쳐 냄. 돌파: 몸을 숙이고 검을 앞으로 뻗은 채 달림. 모양일 뿐 판정에는 영향이 없음
function poseSkill(u,m,arm,body){
 const{ward,l,r}=m.userData,f=stopped(u)?null:S.fx.find(f=>f.by===u.id&&(f.skill=='bash'||f.skill=='dash'));let lean=0,push=0;
 if(f){const t=f.full-f.life+(isGuest()||paused?0:acc);
  if(f.skill=='bash'){push=t<.1?-t/.1*.4:t<.18?-.4+(t-.1)/.08*1.4:Math.max(0,1-(t-.18)/.35);lean=push*.28;arm.rotation.x=-push*.5;
   const d=push*.42*unitSize();m.position.x+=Math.sin(m.rotation.y)*d;m.position.z+=Math.cos(m.rotation.y)*d}
  else{const q=clamp01(1-(t-Math.hypot(f.tx-f.x,f.ty-f.y)/520)/.15);if(q>0){lean=q*.4;arm.rotation.x=.2+q*1.2;l.rotation.x=q*.8;r.rotation.x=-q*.8}}}
 body.rotation.x=lean;if(ward){ward.rotation.x=lean*.4;ward.position.set(-Math.max(0,push)*.3,Math.max(0,push)*.06,push*.5)}
}
function setFxPx(f){const a=scr(f.x-20,f.y),b=scr(f.x+20,f.y);fxPx=Math.hypot(b.x-a.x,b.y-a.y)/40*(WIDE?.8:1.15)} // 좁은 화면은 지도가 작게 보여서 조금 키움
function drawSkill(f){
 const draw=has(SKILL_FX,f.skill)&&SKILL_FX[f.skill];if(!draw)return;playSkill(f);setFxPx(f); // 효과음 (sound.js)
 g.save();draw(f,clamp01(1-f.life/f.full));g.restore();
}
