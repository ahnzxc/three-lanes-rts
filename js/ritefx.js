if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성국 주문과 학회의 마나탄의 이펙트와 소리. faith.js의 castRite가 S.fx에 넣은 {id, rite:종류, side, x,y, r, on, life, full}을 draw.js가 여기로 넘김. 모양일 뿐이고 판정에는 영향이 없음
// 주문 이름과 같은 것은 그 주문이 효과를 낼 때 한 번. bless, curse: 몇 초 뒤 발동하는 주문을 쓴 순간. soul, banished, risen, purged, shielded, charged: 효과를 받은 무덤이나 유닛마다
// 그리기 도구는 skillfx.js(크기는 게임 좌표 단위, k는 0에서 1까지의 진행 정도)와 miraclefx.js의 skyBeam
const RITE_FX={
 // 발동을 기다리는 축복: 하늘에서 빛줄기가 내려와 자리에 새겨짐
 bless(f,k){
  const o=easeOut(k*3);fade((1-k)*1.8);skyBeam(f.x,f.y,f.r*.2*(1-k*.6),'255,240,180',.6);skyBeam(f.x,f.y,f.r*.07,'255,255,245',.9);
  ring(f.x,f.y,f.r*o,'#fff3b0','#fff3b022');sigil(f.x,f.y,f.r*.9*o,8,3,k*1.2,'#ffe9a0',2.4);glow(up(f.x,f.y,8),f.r*.5*(1-k),'255,245,200',.9);
 },
 // 발동을 기다리는 저주: 땅이 갈라지듯 어두운 문양이 번짐
 curse(f,k){
  const o=easeOut(k*3);fade((1-k)*1.8);ring(f.x,f.y,f.r*(1.5-.5*o),'#d9b8ff');ring(f.x,f.y,f.r*o,'#b48cff','#2a1450aa');sigil(f.x,f.y,f.r*o,5,2,-k*2,'#c9a0ff',3);
  pillar(f.x,f.y,f.r*.4,90*o,'120,60,210',.8);for(let i=0;i<12;i++){const a=i*2.4,t=(k*1.6+i/12)%1;glow(up(f.x+Math.cos(a)*f.r*(1-t*.8),f.y+Math.sin(a)*f.r*(1-t*.8),6),11*(1-t*.5),'150,90,240',.9)}
 },
 // 치유: 초록빛 물결이 두 번 퍼지고, 온 범위에서 십자가가 떠오름
 heal(f,k){
  const out=(1-k)*2;fade(out);skyBeam(f.x,f.y,f.r*.5*(1-k*.4),'130,245,150',.32);sigil(f.x,f.y,f.r*.9*easeOut(k*3),8,3,k,'#c9ffd0',2.4);
  for(let i=0;i<3;i++){const t=clamp01(k*2-i*.3);if(t>0&&t<1){fade((1-t)*1.6);ring(f.x,f.y,f.r*1.15*easeOut(t),'#d9ffe0','#6df08a33')}}
  fade(out);for(let i=0;i<20;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/20),t=clamp01(k*1.3-i%5*.06);crossMark(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,6+t*(60+i%4*16)),(12+i%3*4)*easeOut(t*5),i%2?'#ffffff':'#7dff96')}
 },
 // 치유에서 크게 회복하는 1명(소리는 heal만 남): 한 명에게 내리꽂히는 빛과, 몸을 감고 오르는 두 줄기의 빛 띠
 recover(f,k){
  fade((1-k)*2);skyBeam(f.x,f.y,24*(1-k*.5),'120,240,140',.5);skyBeam(f.x,f.y,9*(1-k*.5),'245,255,235',.9);ring(f.x,f.y,44*easeOut(k*2.5),'#d9ffe0','#6df08a55');ring(f.x,f.y,30*easeOut(k*2.5-.3),'#ffffff');
  for(const h of[0,Math.PI])for(let i=0;i<14;i++){const t=clamp01(k*1.8-i*.035);if(t<=0||t>=1)continue;const a=h+t*11;glow(up(f.x+Math.cos(a)*24,f.y+Math.sin(a)*24,t*95),10-i*.55,h?'255,246,190':'125,255,150',1-i*.05)}
  crossMark(up(f.x,f.y,66+20*easeOut(k*2)),30*easeOut(k*5),'#ffffff');crossMark(up(f.x,f.y,66+20*easeOut(k*2)),23*easeOut(k*5),'#5fe07a');
 },
 // 성불: 금빛 문양 위로 하늘이 열리고 깃털이 내려옴 (무덤과 언데드마다 soul)
 ascend(f,k){
  const o=easeOut(k*2.5);fade((1-k)*2);skyBeam(f.x,f.y,f.r*.75*o,'255,238,170',.35);ring(f.x,f.y,f.r*o,'#fff8dc','#fff3b033');sigil(f.x,f.y,f.r*.95*o,12,5,k*.8,'#ffe08a',2.2);sigil(f.x,f.y,f.r*.5*o,4,2,-k,'#ffffff',2);
  for(let i=0;i<16;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/16),t=clamp01(k*1.2-i%4*.05),p=up(f.x+Math.cos(a)*d+Math.sin(t*7+i)*9,f.y+Math.sin(a)*d,130*(1-t));chip(p,7,a+Math.sin(t*7+i)*.8,i%3?'#ffffff':'#ffe9a0')}
 },
 // 무덤에서 풀려난 영혼: 날개를 단 흰 빛이 하늘로 올라감
 soul(f,k){
  const h=10+170*k*k,p=up(f.x+Math.sin(k*8)*5,f.y,h),s=fxPx,w=13*easeOut(k*4)*(1+.18*Math.sin(k*34));fade((1-k)*2.4);pillar(f.x,f.y,13,h+25,'255,240,180',.65);ring(f.x,f.y,28*easeOut(k*3),'#fff8dc','#fff3b055');
  for(let i=1;i<6;i++)glow(up(f.x+Math.sin(k*8-i*.35)*5,f.y,Math.max(4,h-i*9)),11-i*1.5,'255,246,200',.8-i*.12);
  for(const d of[-1,1])path([{x:p.x,y:p.y},{x:p.x+d*w*1.1*s,y:p.y-w*1.1*s},{x:p.x+d*w*2*s,y:p.y-w*.5*s},{x:p.x+d*w*.9*s,y:p.y+w*.35*s}],'#ffffffdd','#ffe08a',1.2);
  glow(p,19,'255,250,220',1);dot(p,5.5,'#ffffff');
 },
 // 성역: 둘레를 따라 빛기둥 여덟 개가 차례로 서고 가운데에 큰 빛이 내려앉음
 sanctum(f,k){
  const out=(1-k)*2,o=easeOut(k*3);fade(out);skyBeam(f.x,f.y,f.r*.55*(1-k*.5),'255,224,138',.45);skyBeam(f.x,f.y,f.r*.16,'255,255,240',.9);sigil(f.x,f.y,f.r*o,8,3,k*.8,'#fff3b0',3);sigil(f.x,f.y,f.r*.6*o,8,2,-k,'#ffffff',2);ring(f.x,f.y,f.r*o,'#ffe08a','#ffe08a44');
  for(let i=0;i<8;i++){const a=i*Math.PI/4,t=easeOut(k*5-i*.22);if(t<=0)continue;pillar(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,10,115*t,'255,226,140',.95);crossMark(up(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,105*t),14*t,'#fffbe8')}
 },
 // 퇴치: 하늘에서 거대한 십자가가 떨어져 꽂히고, 빛의 충격파가 퍼짐
 banish(f,k){
  const land=.24,t=clamp01(k/land),q=clamp01((k-land)/(1-land)),s=f.r*1.05*fxPx,b=up(f.x,f.y,0),y=b.y-(1-t*t)*300*fxPx;fade((1-k)*2.2);
  ring(f.x,f.y,f.r,'#fff8d0','#ffe9a022');skyBeam(f.x,f.y,f.r*.32*(1-q),'255,240,180',.55);
  const cross=(m,col)=>{g.fillStyle=col;g.fillRect(b.x-s*.1-m,y-s*1.25-m,s*.2+m*2,s*1.25+m*2);g.fillRect(b.x-s*.38-m,y-s*.95-m,s*.76+m*2,s*.2+m*2)};
  cross(4*fxPx,'#ffd65a');cross(0,'#fffdf0');glow({x:b.x,y:y-s*.8},f.r*.7,'255,246,200',.55);
  if(q>0){for(let i=0;i<3;i++){const w=clamp01(q*2.2-i*.25);if(w>0&&w<1){fade((1-w)*1.6);ring(f.x,f.y,f.r*1.2*easeOut(w),'#ffffff','#fff3b033')}}
   fade((1-q)*1.8);glow(b,f.r*(1.1-q*.6),'255,255,235',.95*(1-q));for(let i=0;i<14;i++){const a=i*.449,d=f.r*easeOut(q*1.6);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(q*Math.PI)*38),6*(1-q*.6),a+q*5,i%2?'#ffe08a':'#ffffff')}}
 },
 // 퇴치에 맞은 적: 빛에 꿰뚫려 검은 기운이 흩어짐
 banished(f,k){
  const t=clamp01((k-.2)/.8);fade((1-k)*2.2);skyBeam(f.x,f.y,15*(1-k),'255,248,210',.9);if(!t)return;ring(f.x,f.y,(f.r+30)*easeOut(t*2),'#ffffff','#ffe9a055');glow(up(f.x,f.y,24),36*(1-t),'255,250,215',1);
  for(let i=0;i<12;i++){const a=i*2.4,d=(12+i%4*13)*easeOut(t*1.4);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,22+t*(34+i%3*18)),11*(1-t*.4),i%3?'52,22,74':'20,8,30',.95)}
 },
 // 무효화: 은빛 파동이 안으로 빨려 들었다가 터지며, 깨진 마법진 조각이 흩날림
 nullify(f,k){
  const s=.26;if(k<s){const t=k/s;fade(.4+t*.6);for(let i=0;i<4;i++)ring(f.x,f.y,f.r*(1-t)*(1-i*.17)+6,i%2?'#8fa3c8':'#ffffff');sigil(f.x,f.y,f.r*(1-t*.85),9,4,t*4,'#e4ecff',3);glow(up(f.x,f.y,20),f.r*.55*t,'228,236,255',.95);return}
  const t=(k-s)/(1-s),o=easeOut(t*1.7);fade((1-t)*1.8);ring(f.x,f.y,f.r*o,'#ffffff','#8fa3c833');ring(f.x,f.y,f.r*o*.93,'#cfdcff');ring(f.x,f.y,f.r*easeOut(t*1.7-.35),'#e4ecff');glow(up(f.x,f.y,20),f.r*(1-t),'240,245,255',.9*(1-t));
  for(let i=0;i<30;i++){const a=i*2.4,d=f.r*(.25+i%6*.14)*o,p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(t*1.15)*Math.PI)*(30+i%5*15));chip(p,6+i%3*3,a+t*7,['#ffffff','#a9bbe6','#6f83b5'][i%3])}
  g.strokeStyle='#e4ecff';g.lineWidth=Math.max(1,2.5*fxPx);g.beginPath();for(let i=0;i<9;i++){const a=i*.698,at=(d,b)=>scr(f.x+Math.cos(a+b)*f.r*d,f.y+Math.sin(a+b)*f.r*d,.12),p=at(o*.55,0),m=at(o*.75,.09),q=at(o*.97,-.03);g.moveTo(p.x,p.y);g.lineTo(m.x,m.y);g.lineTo(q.x,q.y)}g.stroke();
 },
 // 되살리기 발동: 보랏빛 안개가 범위를 덮으며 솟구침 (무덤마다 risen)
 raise(f,k){
  const o=easeOut(k*2.5);fade((1-k)*2);ring(f.x,f.y,f.r*1.2*o,'#d9b8ff','#3a1f6a88');sigil(f.x,f.y,f.r*1.1*o,6,2,k*2,'#c9a0ff',3);pillar(f.x,f.y,f.r*.6,140*o,'130,70,220',.65);
  for(let i=0;i<14;i++){const a=i*2.4+k*2,d=f.r*Math.sqrt((i+.5)/14)*1.1;glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,8+k*30),24,'105,60,175',.55)}
 },
 // 일어난 해골 병사: 흙과 뼛조각이 튀고 푸른 혼불이 감싸 오름
 risen(f,k){
  fade((1-k)*2);const o=easeOut(k*3);ring(f.x,f.y,32*o,'#d9b8ff','#4a2a80aa');pillar(f.x,f.y,15,110*o,'150,90,240',.85);
  for(let i=0;i<9;i++){const a=i*2.4,d=(10+i%3*12)*o,p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.3)*Math.PI)*(34+i%4*11));chip(p,4+i%2*2,a+k*8,i%3?'#efe8d0':'#5a3d2b')}
  for(let i=0;i<8;i++){const t=(k*1.5+i/8)%1,c=i*2.1+t*7;glow(up(f.x+Math.cos(c)*20*(1-t*.5),f.y+Math.sin(c)*20*(1-t*.5),t*85),9*(1-t*.6),i%2?'140,255,200':'180,140,255',.95)}
 },
 // 노쇠: 머리 위에서 모래시계가 뒤집히고, 보랏빛 실이 몸을 옭아맴
 wither(f,k){
  const p=up(f.x,f.y,80),s=fxPx,o=easeOut(k*5),h=21*o*s,w=13*o*s,rot=Math.PI*easeOut((k-.15)/.35);fade((1-k)*2.2);ring(f.x,f.y,40*o,'#c58bff','#3a1f5a99');sigil(f.x,f.y,40*o,7,3,-k*3,'#d9a8ff',2);glow(p,44,'150,85,215',.75);
  for(let i=0;i<4;i++){const e=easeOut(k*3),pts=[...Array(15)].map((_,j)=>{const t=j/14*e,a=i*1.571+t*4.5+k*3;return up(f.x+Math.cos(a)*22,f.y+Math.sin(a)*22,65*(1-t))});taper(pts,t=>9*Math.sin(t*Math.PI),i%2?'#4a2a70dd':'#7a4fb0dd','#d9a8ff',.9)} // 몸을 옭아매는 넓은 띠
  g.save();g.translate(p.x,p.y);g.rotate(rot);path([{x:-w,y:-h},{x:w,y:-h},{x:0,y:0}],'#e8d4ff','#4a2a70',2);path([{x:0,y:0},{x:w,y:h},{x:-w,y:h}],'#a066e0','#4a2a70',2);for(const y of[-h,h]){g.fillStyle='#4a2a70';g.fillRect(-w*1.25,y-2.5*s,w*2.5,5*s)}g.restore();
  for(let i=0;i<10;i++){const t=(k*1.4+i/10)%1,a=i*2.4;dot(up(f.x+Math.cos(a)*22,f.y+Math.sin(a)*22,70*(1-t)),2.8*(1-t*.4),i%2?'#d9a8ff':'#8a5fc0')}
 },
 // 부패: 건물 밑에서 썩은 늪이 번지고, 독한 거품과 연기가 벽을 타고 오름
 rot(f,k){
  const o=easeOut(k*2.2);fade((1-k)*2);ring(f.x,f.y,58*o,'#c5dd5a','#4a5a1ecc');ring(f.x,f.y,40*o,'#8aa03a','#2f3a1299');pillar(f.x,f.y,24,110*o,'140,170,50',.6);
  for(let i=0;i<14;i++){const a=i*2.4,t=(k*1.3+i*.137)%1,p=up(f.x+Math.cos(a)*(24+i%3*9),f.y+Math.sin(a)*(24+i%3*9),t*105);if(i%2)glow(p,17*(.5+t),'95,115,40',.75*(1-t));else{dot(p,5+i%3*2,'#b8d84a');dot({x:p.x-1.6*fxPx,y:p.y-1.8*fxPx},1.8,'#f4ffc0')}}
  g.strokeStyle='#1f260acc';g.lineWidth=Math.max(1,3*fxPx);g.beginPath();for(let i=0;i<7;i++){const a=i*.9+.2,at=(d,b)=>scr(f.x+Math.cos(a+b)*d*o,f.y+Math.sin(a+b)*d*o,.12),p=at(20,0),m=at(40,.2),q=at(60,-.05);g.moveTo(p.x,p.y);g.lineTo(m.x,m.y);g.lineTo(q.x,q.y)}g.stroke();
 },
 // 희생: 핏빛 문양 위로 의식용 칼이 떨어지고, 붉은 기둥 속에서 금빛 영혼이 떠오름
 sacrifice(f,k){
  const land=.22,t=clamp01(k/land),q=clamp01((k-land)/(1-land)),o=easeOut(k*5),s=fxPx,p=up(f.x,f.y,10+110*(1-t*t));fade((1-k)*2.2);ring(f.x,f.y,50*o,'#ff6b6b','#5a0a14aa');sigil(f.x,f.y,50*o,5,2,-Math.PI/2+k*.7,'#ff4a4a',3.4);
  if(q>0){pillar(f.x,f.y,24*(1-q*.6),160*easeOut(q*3),'215,25,35',.95);pillar(f.x,f.y,9*(1-q*.6),130*easeOut(q*3),'255,190,130',.95);ring(f.x,f.y,50+45*easeOut(q),'#ff6b6b');glow(up(f.x,f.y,15),46*(1-q),'255,90,70',.9);
   for(let i=0;i<14;i++){const a=i*2.4,d=(14+i%4*13)*easeOut(q*1.5);dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(q*1.2)*Math.PI)*(30+i%3*16)),3.4*(1-q*.6),i%3?'#e0202f':'#ffb36b')}
   const e=up(f.x+Math.sin(q*8)*6,f.y,25+140*q);glow(e,24,'255,226,130',1);dot(e,6,'#fffbe0')}
  fade((1-k*1.7)*2.2);path([{x:p.x,y:p.y},{x:p.x-6*s,y:p.y-12*s},{x:p.x-6*s,y:p.y-46*s},{x:p.x+6*s,y:p.y-46*s},{x:p.x+6*s,y:p.y-12*s}],'#f0f3f8','#6a1420',1.6);path([{x:p.x-15*s,y:p.y-46*s},{x:p.x+15*s,y:p.y-46*s},{x:p.x+15*s,y:p.y-51*s},{x:p.x-15*s,y:p.y-51*s}],'#f2c14e');path([{x:p.x-3*s,y:p.y-51*s},{x:p.x+3*s,y:p.y-51*s},{x:p.x+3*s,y:p.y-67*s},{x:p.x-3*s,y:p.y-67*s}],'#8e1f2a');
 },
 // 영혼 수확 발동: 핏빛 마법진이 펼쳐지며 어두운 영혼 불꽃이 솟음
 reap(f,k){
  const o=easeOut(k*2.6);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ff7a98','#4a0d2288');ring(f.x,f.y,f.r*1.12*easeOut(k*2-.15),'#e05a7a');sigil(f.x,f.y,f.r*.95*o,5,2,-k*1.6,'#ff8aa5',3);pillar(f.x,f.y,f.r*.42*(1-k*.5),130*o,'210,45,90',.65);
  for(let i=0;i<16;i++){const a=i*2.4-k*1.8,d=f.r*Math.sqrt((i+.5)/16)*o;glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,10+k*42),14*(1-k*.4),i%2?'235,75,115':'145,65,195',.85)}
 },
 // 수확된 영혼: 쓰러진 자리에서 붉은 영혼 구슬이 솟아 사라짐
 reaped(f,k){
  const p=up(f.x+Math.sin(k*9)*5,f.y,10+115*k*k);fade((1-k)*2.2);ring(f.x,f.y,26*easeOut(k*3),'#ff7a98','#5a0f2666');
  for(let i=1;i<5;i++)glow(up(f.x+Math.sin(k*9-i*.4)*5,f.y,Math.max(4,10+115*k*k-i*9)),10-i*1.6,'235,85,125',.75-i*.14);
  glow(p,18,'255,140,170',1);dot(p,5,'#ffe8ef');
 },
 // 계시몽: 밤안개가 깔리고 초승달이 떠올라, 별이 천천히 내려앉음
 dream(f,k){
  const o=easeOut(k*2.5),p=up(f.x,f.y,105+12*Math.sin(k*4)),m=27*easeOut(k*4)*fxPx;fade((1-k)*2.2);ring(f.x,f.y,f.r*o,'#9fd0ff','#26346e88');sigil(f.x,f.y,f.r*.92*o,7,3,k*.9,'#c9dcff',2);
  for(let i=0;i<9;i++){const a=i*2.4+k*1.5,d=f.r*Math.sqrt((i+.5)/9);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,12),36,'95,115,205',.5)}
  glow(p,58,'170,200,255',.65);g.beginPath();g.arc(p.x,p.y,m,.9,5.4);g.quadraticCurveTo(p.x-m*.25,p.y,p.x+Math.cos(.9)*m,p.y+Math.sin(.9)*m);g.closePath();g.fillStyle='#fff3c0';g.fill();g.strokeStyle='#8fa8e8';g.lineWidth=Math.max(1,2*fxPx);g.stroke();
  for(let i=0;i<18;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/18),t=(k*1.1+i*.381)%1,q=up(f.x+Math.cos(a+k)*d,f.y+Math.sin(a+k)*d,(1-t)*110),r=(4+i%3*2)*fxPx*(.7+.3*Math.sin(k*30+i));path([[0,-1],[.25,-.25],[1,0],[.25,.25],[0,1],[-.25,.25],[-1,0],[-.25,-.25]].map(([x,y])=>({x:q.x+x*r*1.5,y:q.y+y*r*1.5})),i%2?'#fff8d0':'#c9dcff')}
 },
 // 정화: 흰 빛의 장막이 범위를 훑고 지나감 (에너지를 잃은 적마다 purged)
 purge(f,k){
  const o=easeOut(k*1.7);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ffffff','#fff3b033');ring(f.x,f.y,f.r*easeOut(k*1.7-.25),'#ffe9a0');sigil(f.x,f.y,f.r*.9*o,6,1,k,'#fff3b0',2.4);sigil(f.x,f.y,f.r*.9*o,6,2,-k,'#ffffff',1.8);
  for(let i=0;i<20;i++){const a=i*Math.PI/10;pillar(f.x+Math.cos(a)*f.r*o,f.y+Math.sin(a)*f.r*o,9,58*(1-k*.5),'255,244,190',.8)}glow(up(f.x,f.y,15),f.r*.6*(1-k),'255,250,220',.9);
 },
 // 에너지가 뜯겨 나감: 푸른 불꽃이 위로 흩어지고 몸에 봉인의 고리가 채워짐
 purged(f,k){
  const o=easeOut(k*3),p=up(f.x,f.y,24);fade((1-k)*2.2);glow(p,34*(1-k),'95,212,255',.95);
  for(let i=0;i<13;i++){const a=i*2.4,t=clamp01(k*1.5-i%4*.08);if(t<=0||t>=1)continue;const d=8+t*(24+i%3*13);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,24+t*70),10*(1-t*.7),i%3?'95,212,255':'235,250,255',1)}
  for(let i=0;i<3;i++){const q=up(f.x,f.y,10+i*15),w=(40-22*easeOut(k*3-i*.3))*fxPx;g.strokeStyle=i%2?'#ffe08a':'#fff8dc';g.lineWidth=Math.max(1,3*fxPx);g.beginPath();g.ellipse(q.x,q.y,w,w*.4,0,0,7);g.stroke()}ring(f.x,f.y,34*o,'#fff3b0');
 },
 // 방패 들기: 푸른 빛의 육각 방벽이 펼쳐졌다가 안으로 모여듦 (받은 아군마다 shielded)
 shield(f,k){
  const o=easeOut(k*2.5);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#e8f6ff','#7cc4f033');sigil(f.x,f.y,f.r*o,6,1,Math.PI/6,'#bfeaff',4);sigil(f.x,f.y,f.r*.66*o,6,1,0,'#ffffff',2.4);
  for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3,x=f.x+Math.cos(a)*f.r*o,y=f.y+Math.sin(a)*f.r*o;pillar(x,y,11,100*o,'150,215,255',.9);glow(up(x,y,8),20,'220,245,255',.9)}
 },
 // 돌격 진형: 금빛 원이 퍼지고, 둘레에 세운 창들이 솟았다가 사라짐 (받은 아군마다 charged)
 charge(f,k){
  const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#fff3b0','#ffe45c33');ring(f.x,f.y,f.r*.7*easeOut(k*4),'#ffe45c');glow(up(f.x,f.y,8),f.r*.5*(1-k),'255,228,92',.7);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=f.x+Math.cos(a)*f.r*.9*o,y=f.y+Math.sin(a)*f.r*.9*o,h=70*easeOut(k*4),p=up(x,y,h);pillar(x,y,6,h,'255,214,90',.9);path([{x:p.x,y:p.y-13*fxPx},{x:p.x+6*fxPx,y:p.y},{x:p.x,y:p.y+7*fxPx},{x:p.x-6*fxPx,y:p.y}],'#fffbe0')}
 },
 // 돌격 진형을 받은 유닛: 발밑에서 금빛이 위로 솟음
 charged(f,k){
  fade((1-k)*2.2);ring(f.x,f.y,30*easeOut(k*4),'#fff3b0','#ffe45c44');for(let i=0;i<7;i++){const a=i*2.4,t=clamp01(k*1.5-i%3*.1);if(t>0&&t<1)glow(up(f.x+Math.cos(a)*14,f.y+Math.sin(a)*14,6+t*55),9*(1-t*.6),i%2?'255,214,90':'255,250,225',1)}
 },
 // 아군을 감싸는 둥근 방어막
 shielded(f,k){
  const p=up(f.x,f.y,22),s=fxPx,r=(48-18*easeOut(k*4))*s;fade((1-k)*2.2);ring(f.x,f.y,34*easeOut(k*4),'#e8f6ff','#7cc4f055');const q=g.createRadialGradient(p.x-r*.3,p.y-r*.4,r*.1,p.x,p.y,r);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(.7,'rgba(124,196,240,.18)');q.addColorStop(1,'rgba(190,234,255,.75)');
  g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill();g.strokeStyle='#e8f6ff';g.lineWidth=Math.max(1.2,2.6*s);g.stroke();
  const x=p.x+(k*2.6-.8)*r*1.4;g.save();g.beginPath();g.arc(p.x,p.y,r,0,7);g.clip();path([{x:x-r*.25,y:p.y-r},{x:x+r*.1,y:p.y-r},{x:x-r*.35,y:p.y+r},{x:x-r*.7,y:p.y+r}],'#ffffffaa');g.restore(); // 표면을 스치는 빛
 }
};
// 마나탄. lv: 과부하로 피해가 2배가 된 횟수(0~4). 커질수록 크고 뜨거운 빛이 됨
const BOLT_RGB=['180,140,255','170,120,255','205,105,255','255,95,235','255,120,190'],BOLT_COL=['#d9c8ff','#c9a8ff','#e3a0ff','#ff9df2','#ffc2dc'];
const boltLevel=f=>Math.max(0,Math.min(4,Math.round(Math.log2((+f.dmg||SPELLS.bolt.dmg)/SPELLS.bolt.dmg))));
// 날아가는 마나탄: 쏜 쪽 하늘에서 휘어지며 내려꽂히는 혜성. 여러 발을 이어 쏘면 서로 다른 쪽에서 날아옴
function drawBolt(f){
 const sp=SPELLS.bolt,lv=boltLevel(f),rgb=BOLT_RGB[lv],q=clamp01(f.t/sp.fall),k=1-q,z=8+lv*2.6;setFxPx(f);g.save();
 const a=(f.side?-.8:2.35)+((f.id||0)*2.4%2-1)*.9,at=t=>{const w=Math.sin(t*Math.PI)*42,d=t*150;return up(f.x+Math.cos(a)*d-Math.sin(a)*w,f.y+Math.sin(a)*d+Math.cos(a)*w,20+t*t*150+t*40)};
 if(S.falls.find(o=>o.k=='bolt'&&o.side===f.side&&dist(o,f)<12)===f){fade(.35+k*.65);ring(f.x,f.y,sp.blast,BOLT_COL[lv],`rgba(${rgb},${.1+k*.16})`);sigil(f.x,f.y,sp.blast*(1.9-.95*easeOut(k*1.3)),3+Math.min(3,lv),1,k*5,BOLT_COL[lv],1.8+lv*.3)} // 터질 곳에 조여드는 문양. 같은 대상에게 여러 발이면 가장 먼저 닿을 것만
 fade(1);g.lineCap='round';const n=12+lv*2;for(let i=n;i>0;i--){const t=q+i*.024*(1+lv*.12);if(t>1.12)continue;glow(at(t),z*1.5*(1-i/(n+1)),rgb,.85*(1-i/(n+1)))} // 꼬리
 const p=at(q);glow(p,z*2.7,rgb,.95);
 for(let i=0;i<2+lv;i++){const b=k*17+i*Math.PI*2/(2+lv),c={x:p.x+Math.cos(b)*z*1.6*fxPx,y:p.y+Math.sin(b)*z*.75*fxPx};glow(c,5+lv*.6,'255,255,255',.9);dot(c,1.9,'#ffffff')} // 둘레를 도는 빛
 chip(p,z*1.05,k*12,BOLT_COL[lv]);dot(p,z*.55,'#ffffff');g.lineCap='butt';g.restore();
}
RITE_FX.boltHit=(f,k)=>{
 if(S.fx.filter(o=>o.rite=='boltHit'&&o.id>f.id&&dist(o,f)<25).length>1)return; // 이어서 터지면 최근의 두 개만 그려 유닛이 가려지지 않게
 const lv=clamp01((+f.lv||0)/4)*4|0,rgb=BOLT_RGB[lv],col=BOLT_COL[lv],R=f.r*(1+lv*.05),o=easeOut(k*2.4),c=up(f.x,f.y,20),n=9+lv*3;
 fade((1-k)*1.9);ring(f.x,f.y,R*o,'#ffffff',`rgba(${rgb},${.32*(1-k)})`);ring(f.x,f.y,R*.75*easeOut(k*2.4-.2),col);sigil(f.x,f.y,R*.95*o,3+Math.min(3,lv),1,1+k*2,col,2+lv*.4);
 if(lv>1)pillar(f.x,f.y,(8+lv*3)*(1-k),70+lv*28,rgb,.85);if(lv>3)ring(f.x,f.y,R*1.35*easeOut(k*1.6),'#fff0fa');
 glow(c,(34+lv*8)*(1-k*.6),rgb,1-k);const s=(26+lv*7)*(1-easeOut(k*2))*fxPx; // 터지는 순간의 별빛
 if(s>1)path([[0,-1.5],[.2,-.2],[1.5,0],[.2,.2],[0,1.5],[-.2,.2],[-1.5,0],[-.2,-.2]].map(([x,y])=>({x:c.x+x*s,y:c.y+y*s})),'#ffffff');
 for(let i=0;i<n;i++){const a=i*2.4+(f.id||0),d=R*(.35+i%4*.24)*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,14+Math.sin(clamp01(k*1.2)*Math.PI)*(16+i%3*12+lv*4)),(3.4+i%3*1.4+lv*.5)*(1-k*.7),a+k*9,i%3?col:'#ffffff')}
};
// 옆의 적에게 번지는 빛줄기
RITE_FX.boltArc=(f,k)=>{
 const lv=clamp01((+f.lv||0)/4)*4|0,a=up(f.x,f.y,20),b=up(f.tx,f.ty,20),h=easeOut(k*5),dx=b.x-a.x,dy=b.y-a.y;fade((1-k)*2);g.lineCap='round';
 for(const[w,c]of[[6+lv,`rgba(${BOLT_RGB[lv]},.55)`],[2.2+lv*.3,'#ffffff']]){g.strokeStyle=c;g.lineWidth=Math.max(1,w*fxPx*(1-k*.6));g.beginPath();for(let i=0;i<=6;i++){const t=i/6*h,z=i%6?Math.sin(i*2.7+(f.id||0)+Math.floor(k*6))*.16:0;g[i?'lineTo':'moveTo'](a.x+dx*t-dy*z,a.y+dy*t+dx*z)}g.stroke()}
 glow(b,(20+lv*3)*(1-k),BOLT_RGB[lv],1);g.lineCap='butt';
};
// ---- 포획 그물(왕국), 기름 웅덩이(왕국), 역병(성국), 허상 부대(학회), 속죄의 종(성국) ----
// 매듭진 그물 한 장. c: 화면의 가운데, w, h: 가로세로의 절반, rot: 도는 각도
function mesh2d(c,w,h,rot,col){
 const n=8,at=(i,d)=>{const a=rot+i*Math.PI*2/n;return{x:c.x+Math.cos(a)*w*d,y:c.y+Math.sin(a)*h*d}};g.strokeStyle=col;g.lineWidth=Math.max(1,2*fxPx);g.beginPath();
 for(let i=0;i<n;i++){const p=at(i,1);g.moveTo(c.x,c.y);g.lineTo(p.x,p.y)}
 for(const d of[.35,.68,1])for(let i=0;i<=n;i++){const p=at(i,d);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();
 for(let i=0;i<n;i++)dot(at(i,1),3.4,'#8391a5');
}
// 본부에서 높이 솟았다가, 펼쳐지며 겨눈 적에게 내려앉는 그물
function drawNet(f){
 const sp=SPELLS.net,b=S.p[f.side].base,k=clamp01(1-f.t/netTime(f.side,f)),q=t=>up(b.x+(f.x-b.x)*t,b.y+(f.y-b.y)*t,90*(1-t)+Math.sin(t*Math.PI)*170);setFxPx(f);g.save();
 fade(.45+k*.55);ring(f.x,f.y,sp.blast*(1.8-.8*k),sp.line,sp.fill);fade(.7);for(let i=1;i<7;i++){const t=k-i*.025;if(t>0)dot(q(t),4-i*.5,'#e8d3a2')}
 fade(1);const s=(9+31*easeOut(clamp01(k*1.4-.3)))*fxPx;mesh2d(q(k),s,s*.62,k*9,'#f5e6c0');g.restore();
}
// 그물에 묶인 유닛
function drawNetted(u){setFxPx(u);g.save();fade(.95);mesh2d(up(u.x,u.y,13),21*fxPx,16*fxPx,.3,'#f5e6c0');g.restore()}
// 역병에 걸린 유닛: 둘레에 떠오르는 독 안개와 방울
function drawPlague(u,now){setFxPx(u);g.save();for(let i=0;i<7;i++){const t=(now*.05+i*.381)%1,a=i*2.4+t*2,p=up(u.x+Math.cos(a)*17,u.y+Math.sin(a)*17,6+t*52);fade(Math.sin(t*Math.PI));if(i%3)glow(p,10*(.6+t),'140,185,50',.8);else dot(p,3.4,'#c5ea5a')}g.restore()}
RITE_FX.netShot=(f,k)=>{const p=up(f.x,f.y,90);fade((1-k)*2);glow(p,50*(1-k),'255,235,190',.9);for(let i=0;i<9;i++){const a=i*.698,d=(12+k*55);glow({x:p.x+Math.cos(a)*d*fxPx,y:p.y+Math.sin(a)*d*.6*fxPx},13*(1-k*.4),'215,205,190',.6)}};
RITE_FX.netted=(f,k)=>{const o=easeOut(k*5);fade((1-k)*2.2);ring(f.x,f.y,f.r*o,'#f5e6c0','#b0905844');mesh2d(up(f.x,f.y,6),f.r*1.1*o*fxPx,f.r*.8*o*fxPx,.3,'#f5e6c0');for(let i=0;i<10;i++){const a=i*.628,d=f.r*(.8+k*.7);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,5+k*12),12*(1-k*.5),'190,170,135',.7)}};
RITE_FX.oil=(f,k)=>{const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#c9a86a');for(let i=0;i<22;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/22)*o;dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.8)*Math.PI)*(24+i%5*10)),(4+i%3*1.5)*(1-k*.4),i%4?'#2a2118':'#8a6f45')}};
RITE_FX.plague=(f,k)=>{const o=easeOut(k*2.5);fade((1-k)*2);ring(f.x,f.y,34*o,'#c5ea5a','#3f521c44');sigil(f.x,f.y,33*o,6,2,-k*2,'#c5ea5a',2);pillar(f.x,f.y,13,90*o,'140,190,50',.55);for(let i=0;i<14;i++){const a=i*2.4+k*3,t=(k*1.3+i*.137)%1,p=up(f.x+Math.cos(a)*26,f.y+Math.sin(a)*26,t*85);i%3?glow(p,15*(1-t*.4),'120,165,45',.8):dot(p,4,'#c5ea5a')}};
// 쓰러진 유닛에게서 (tx,ty)의 유닛으로 옮아가는 독 안개
RITE_FX.plagued=(f,k)=>{const h=easeOut(k*2.2);fade((1-k)*2.2);ring(f.x,f.y,24*h,'#c5ea5a','#3f521c33');for(let i=0;i<9;i++){const t=clamp01(h*1.15-i*.05),p=up(f.x+(f.tx-f.x)*t,f.y+(f.ty-f.y)*t,12+Math.sin(t*Math.PI)*22);glow(p,15-i,'150,200,55',.9-i*.07)}if(k>.35)ring(f.tx,f.ty,26*easeOut((k-.35)*3),'#c5ea5a')};
// 역병 연쇄 폭발: 독 파동과 사방으로 튀는 독 방울
RITE_FX.plaguePop=(f,k)=>{const o=easeOut(k*2.8);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#c5ea5a','#5a7a2a44');ring(f.x,f.y,f.r*easeOut(k*2.8-.25),'#8ab838');glow(up(f.x,f.y,14),f.r*.65*(1-k*.5),'150,205,55',.85);for(let i=0;i<14;i++){const a=i*.448+k,d=f.r*o*(.35+.65*(i%3/2));dot(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,6+Math.sin(clamp01(k*1.5)*Math.PI)*(22+i%4*8)),(4.5+i%3)*(1-k*.6),i%2?'#c5ea5a':'#6f9928')}};
RITE_FX.decoy=(f,k)=>{const o=easeOut(k*2.5);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#e4d8ff','#7a5fd055');sigil(f.x,f.y,f.r*.9*o,8,3,k*2,'#c9b0ff',2.4);for(let i=0;i<4;i++){const a=i*1.571+.8,x=f.x+Math.cos(a)*f.r*.5,y=f.y+Math.sin(a)*f.r*.5;pillar(x,y,13*(1-k*.5),85*o,'190,160,255',.7);chip(up(x,y,30+k*50),7*(1-k),k*8,'#ffffff')}};
// 천체 관측: 구체를 띄우는 작은 별자리판 / 터지며 r 끝까지 퍼지는 별빛과 별자리
RITE_FX.stargaze=(f,k)=>{const o=easeOut(k*2.5);fade((1-k)*2);ring(f.x,f.y,f.r*o,'#cfe0ff','#5f8fe844');sigil(f.x,f.y,f.r*.92*o,12,5,k*2,'#9fc4ff',2);pillar(f.x,f.y,12*(1-k*.6),80*o,'150,190,255',.7);for(let i=0;i<8;i++){const a=i*.785+k*3,d=f.r*(1-.6*o);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,10+k*55),5*(1-k),k*6+i,i%2?'#fff3b0':'#ffffff')}};
RITE_FX.stargazed=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#cfe0ff');sigil(f.x,f.y,f.r*.96*o,12,5,k*.5,'#9fc4ff88',1.6);if(k<.4){fade(1-k*2.5);glow(up(f.x,f.y,30),70*o+10,'190,215,255',.95)}fade((1-k)*2);const at=i=>{const a=i*2.4,d=f.r*o*(.25+.65*((i*37%11)/11));return up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,14+i%3*8)};g.strokeStyle='#cfe0ff77';g.lineWidth=Math.max(1,1.2*fxPx);g.beginPath();for(let i=0;i<13;i++){const p=at(i);i%4?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();for(let i=0;i<13;i++)chip(at(i),5.5*(.7+.3*Math.sin(k*20+i)),.785,i%3?'#ffffff':'#fff3b0')};
// 투명화: 안으로 오므라드는 문양과, 유닛이 있던 자리에서 흩어지는 빛 조각
RITE_FX.vanish=(f,k)=>{const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*(1.05-.35*o),'#d9c8ff','#6a55c833');sigil(f.x,f.y,f.r*(1-.35*o),6,2,-k*3,'#c9b0ff',2.2);for(let i=0;i<10;i++){const a=i*.628+k*2.5,d=f.r*(1-.7*o);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,8+k*30),15*(1-k),'170,145,255',.7)}};
RITE_FX.vanished=(f,k)=>{const o=easeOut(k*2);fade((1-k)*2);ring(f.x,f.y,(f.r+12)*(1-.5*o),'#e4d8ff');pillar(f.x,f.y,12*(1-o*.8),70,'190,170,255',.6);for(let i=0;i<9;i++){const a=i*2.4,d=6+o*26;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,8+i*5+k*26),6*(1-k),k*7+i,i%3?'#c9b0ff':'#ffffff')}};
RITE_FX.bell=(f,k)=>{const p=up(f.x,f.y,45),s=fxPx*(1+.12*Math.sin(k*30)*(1-k)),r=Math.sin(k*26)*(1-k)*.5;fade((1-k)*2);for(let i=0;i<4;i++){const t=clamp01(k*2-i*.22);if(t>0&&t<1){fade((1-t)*1.7);ring(f.x,f.y,f.r*easeOut(t),'#fff3b0',i?null:'#ffe08a26')}}
 fade((1-k)*2.2);glow(p,60,'255,232,150',.9);g.save();g.translate(p.x,p.y-26*s);g.rotate(r);path([[-6,0],[6,0],[13,12],[15,30],[22,40],[-22,40],[-15,30],[-13,12]].map(([x,y])=>({x:x*s,y:y*s})),'#f2c14e','#8a5a33',2);g.fillStyle='#8a5a33';g.beginPath();g.arc(-r*18*s,44*s,5*s,0,7);g.fill();g.restore()};
// 응보의 가시관: 관에서 뻗은 붉은 줄기와, 공격한 적을 바닥에서 옥죄는 가시 고리. (tx,ty)는 가시관. 자주 나오므로 작고 짧으며 소리는 타격음(impact.js)만
RITE_FX.avenge=(f,k)=>{const o=easeOut(k*3),a=up(f.tx,f.ty,40),b=up(f.x,f.y,10),R=f.r*(1.6-.6*o);
 if(k<.5){fade((1-k*2)*.8);const cx=(a.x+b.x)/2,cy=Math.min(a.y,b.y)-18*fxPx,on=t=>({x:(1-t)**2*a.x+2*t*(1-t)*cx+t*t*b.x,y:(1-t)**2*a.y+2*t*(1-t)*cy+t*t*b.y});taper([0,.2,.4,.6,.8,1].map(t=>on(t*clamp01(k*6))),t=>6.5*(1-t)+1,'#8a2a2a','#ff9a8a',.8);for(let i=1;i<5;i++)chip(on(i/5*clamp01(k*6)),4,i*2,'#f5e6c0');glow(a,12,'255,110,100',.8)}
 fade((1-k)*1.5);ring(f.x,f.y,R,'#d8a05a');for(let i=0;i<6;i++){const t=i*1.047+.3,w=.12,q=(r,t)=>up(f.x+Math.cos(t)*r,f.y+Math.sin(t)*r,2);path([q(R*1.05,t-w),q(R*.72,t),q(R*1.05,t+w)],'#f5e6c0')}};
// 이펙트 하나. on이 있으면 움직이는 대상을 따라감. 안개 속으로 들어간 적은 따라가지 않음
// 침묵: 입을 봉하듯 좁혀 드는 잿빛 고리와, 머리 위에서 지워지는 소리 물결
RITE_FX.hush=(f,k)=>{const o=easeOut(k*3),p=up(f.x,f.y,78),s=fxPx;fade((1-k)*2.2);ring(f.x,f.y,40*o,'#e4ecff','#3a435c99');sigil(f.x,f.y,38*o,4,1,-k*2,'#cfd8ea',2.4);
 for(let i=0;i<3;i++){const q=up(f.x,f.y,14+i*17),w=(52-30*easeOut(k*3-i*.25))*s;g.strokeStyle=i%2?'#8fa0c4':'#ffffff';g.lineWidth=Math.max(1,3*s);g.beginPath();g.ellipse(q.x,q.y,w,w*.4,0,0,7);g.stroke()}
 glow(p,34,'200,212,240',.7);for(const d of[-1,1])for(let i=0;i<3;i++){const c=clamp01(1-k*2.2+i*.12);if(c<=0)continue;g.strokeStyle='rgba(235,241,255,'+c+')';g.lineWidth=Math.max(1,2.6*s);g.beginPath();g.arc(p.x,p.y,(9+i*8)*s,d>0?-.7:Math.PI-.7,d>0?.7:Math.PI+.7);g.stroke()}
 const l=17*easeOut(k*4-.6)*s;if(l>0){g.strokeStyle='#ff7a7a';g.lineWidth=Math.max(1.5,4.5*s);g.beginPath();g.moveTo(p.x-l,p.y-l);g.lineTo(p.x+l,p.y+l);g.stroke()}};
// 심판: 하늘에서 내려온 빛이 땅에 십자가를 새기고, 팔을 따라 빛기둥이 터져 나감. (tx,ty)는 긴 팔의 끝
RITE_FX.judgment=(f,k)=>{const L=dist(f,{x:f.tx,y:f.ty})||1,z={x:f.x,y:f.y,dir:{x:(f.tx-f.x)/L,y:(f.ty-f.y)/L}},{r,wide,half}=SPELLS.judgment,o=easeOut(k*4),at=(a,b)=>[f.x+z.dir.x*a-z.dir.y*b,f.y+z.dir.y*a+z.dir.x*b];
 fade((1-k)*1.9);crossLine(z,'#ffffff','#ffe9a066');skyBeam(f.x,f.y,half*1.5*(1-k*.6),'255,244,190',.75);skyBeam(f.x,f.y,half*.5*(1-k*.6),'255,255,245',1);
 for(const[n,m,q]of[[r,1,0],[r,-1,0],[wide,1,1],[wide,-1,1]])for(let i=1;i<=4;i++){const t=clamp01(k*4-i*.28);if(t<=0)continue;const d=n*m*i/4,[x,y]=q?at(0,d):at(d,0);pillar(x,y,half*.55*(1-k*.5),(150-i*16)*easeOut(t*1.6)*(1-k*.35),'255,232,150',.9);glow(up(x,y,6),half*(1.3-k),'255,250,215',1-k)}
 glow(up(f.x,f.y,12),r*.8*(1-k),'255,252,225',.95*(1-k));ring(f.x,f.y,r*1.15*easeOut(k*1.8),'#fff8d0');
 for(let i=0;i<22;i++){const a=i*2.4,d=(12+i%6*17)*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(clamp01(k*1.2)*Math.PI)*(36+i%4*20)),5.5*(1-k*.6),a+k*7,i%3?'#ffe08a':'#ffffff')}};
// 정화로 방해 효과가 풀린 아군: 몸을 묶던 고리가 위로 벗겨지며 깨짐
RITE_FX.freed=(f,k)=>{const o=easeOut(k*3);fade((1-k)*2.2);ring(f.x,f.y,32*o,'#ffffff','#fff3b055');pillar(f.x,f.y,12*(1-k*.6),80*o,'255,248,205',.8);
 for(let i=0;i<9;i++){const a=i*.698,d=16+26*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,16+k*46),5*(1-k*.7),a+k*8,i%2?'#ffffff':'#ffe08a')}crossMark(up(f.x,f.y,58+22*k),17*easeOut(k*5),'#fffbe0')};
// 순교자: 몸에서 떠오른 붉은 심장빛이 터져 온 범위로 퍼짐
RITE_FX.relic=(f,k)=>{const o=easeOut(k*2.2),p=up(f.x,f.y,20+50*easeOut(k*2));fade((1-k)*2);ring(f.x,f.y,f.r*o,'#ffe9c0','#8df09a22');sigil(f.x,f.y,f.r*.5*o,8,3,k,'#ffd9a0',2);pillar(f.x,f.y,13*(1-k*.6),115*o,'255,214,150',.85);glow(p,36*(1-k*.5),'255,120,110',.95);crossMark(p,30*easeOut(k*5),'#fff8e8');
 for(let i=0;i<14;i++){const a=i*2.4,d=f.r*(.2+i%5*.17)*o;glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,10+Math.sin(clamp01(k*1.2)*Math.PI)*34),9*(1-k*.5),i%3?'150,255,170':'255,226,150',.9)}};
// 룬 장벽: 룬이 번쩍이고, 공격한 적이 선 줄을 따라 양옆으로 마력이 터져 나감. (tx,ty)는 길가의 한쪽 끝, r은 띠의 절반 두께
RITE_FX.pulse=(f,k)=>{const dx=f.tx-f.x,dy=f.ty-f.y,L=Math.hypot(dx,dy)||1,nx=dx/L,ny=dy/L,o=easeOut(k*3.2),q=(a,b)=>scr(f.x+nx*a-ny*b,f.y+ny*a+nx*b,.1),w=L*o;
 fade((1-k)*2);path([q(-w,-f.r),q(w,-f.r),q(w,f.r),q(-w,f.r)],'#8a63ff55','#e3d0ff',2.6);path([q(-w,-f.r*.35),q(w,-f.r*.35),q(w,f.r*.35),q(-w,f.r*.35)],'#f1eaffaa');
 for(let i=-5;i<=5;i++){const a=L*i/5*o,h=(1-Math.abs(i)*.09)*75*Math.sin(clamp01(k*1.4+.12)*Math.PI);pillar(f.x+nx*a,f.y+ny*a,11,h,i%2?'150,105,255':'215,195,255',.9);chip(up(f.x+nx*a,f.y+ny*a,h*.7),6*(1-k),k*8+i,i%2?'#ffffff':'#c9b0ff')}
 glow(up(f.x,f.y,14),f.r*2*(1-k),'205,180,255',.95)};
// 봉인된 궤: 마법진이 핏빛으로 갈라지고, 불기둥과 함께 사슬 조각과 부적이 튀어 오름
RITE_FX.unseal=(f,k)=>{const o=easeOut(k*2.6);fade((1-k)*1.9);ring(f.x,f.y,f.r*o,'#ff8a4a','#5a0f1c99');sigil(f.x,f.y,f.r*.95*o,10,3,k*1.5,'#ff5a3a',3);sigil(f.x,f.y,f.r*.55*o,3,1,-k*2,'#ffd65a',2.2);
 skyBeam(f.x,f.y,20*(1-k),'255,70,40',.7);pillar(f.x,f.y,26*(1-k*.6),150*o*(1-k*.4),'255,90,40',.9);pillar(f.x,f.y,11*(1-k*.6),190*o*(1-k*.4),'255,225,130',.95);
 for(let i=0;i<8;i++){const a=i*.785,l=f.r*1.35*easeOut(k*3-.1);if(l>0){const pts=[0,1,2,3,4].map(j=>{const r=l*j/4,b=a+(j%2?.13:-.1)*(j?1:0);return scr(f.x+Math.cos(b)*r,f.y+Math.sin(b)*r,.08)});taper(pts,t=>15*(1-t),'#2a0810');taper(pts,t=>7*(1-t)*(1-k*.5),i%2?'#ff7a2e':'#ffd65a')}}
 for(let i=0;i<24;i++){const a=i*2.4,d=(10+i%6*13)*o,h=Math.sin(clamp01(k*1.15)*Math.PI)*(45+i%5*20);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h),6.5*(1-k*.5),a+k*11,['#aab4c3','#f3e6c0','#f2c14e','#33283a'][i%4])}
 glow(up(f.x,f.y,30),f.r*1.5*(1-k),'255,120,50',.95)};
// 풀려난 악마가 깨어남: 묶던 사슬이 사방으로 끊어지고 포효가 땅을 울림
RITE_FX.awaken=(f,k)=>{fade((1-k)*2);for(let i=0;i<3;i++)ring(f.x,f.y,f.r*1.5*easeOut(k*2-i*.22),i%2?'#ffd65a':'#ff5a3a',i?undefined:'#ff5a2a33');glow(up(f.x,f.y,50),62*(1-k),'255,110,50',.95);
 for(let i=0;i<20;i++){const a=i*2.4,d=16+(30+i%4*16)*easeOut(k*2.4);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,26+Math.sin(clamp01(k*1.3)*Math.PI)*28),6*(1-k*.6),a+k*12,i%3?'#aab4c3':'#ffb03a')}};
// 시간이 다 된 악마: 검은 소용돌이로 빨려 들어가 사라짐
RITE_FX.reseal=(f,k)=>{const q=1-easeOut(k*1.4);fade((1-k)*2);ring(f.x,f.y,f.r*(.3+q),'#ff7a5a','#1a0a14bb');sigil(f.x,f.y,f.r*(.3+q),6,2,-k*5,'#c9405a',2.4);pillar(f.x,f.y,15*q,110*(1-k),'170,40,60',.8);
 for(let i=0;i<16;i++){const a=i*2.4+k*7,d=f.r*1.3*q*(.4+i%4*.2);glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,(1-k)*(16+i%5*16)),9*(1-k),i%3?'255,90,50':'90,20,50',.9)}};
// 아직 깨어나지 않은 악마: 바닥의 마법진과, 땅에서 몸을 묶은 네 줄기 사슬. 깨어날 때가 가까울수록 붉게 달아오르며 떨림
function drawBound(u,now){
 const all=UNITS[u.kind].bound,k=clamp01(1-u.bound/all),R=u.r+30;setFxPx(u);g.save();ring(u.x,u.y,R,'#ff8a5a','#3a0a1688');sigil(u.x,u.y,R*.94,8,3,now*.02,k>.7?'#ffd65a':'#c9405a',2);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,sh=Math.sin(now*1.7+i)*2*k,b=up(u.x+Math.cos(a)*R,u.y+Math.sin(a)*R,0),t=up(u.x,u.y,44+sh);g.setLineDash([6*fxPx,3*fxPx]);g.lineWidth=Math.max(1.5,4.5*fxPx);g.strokeStyle='#1b2029';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(t.x,t.y);g.stroke();g.lineWidth=Math.max(1,2.6*fxPx);g.strokeStyle=k>.7?'#ff9d5a':'#aab4c3';g.stroke()}
 g.setLineDash([]);glow(up(u.x,u.y,34),(16+26*k)*(1+.1*Math.sin(now*.6)),'255,90,40',.25+.4*k);g.restore();
}
// 본부 방벽이 발동하는 순간: 여섯모꼴 푸른 막이 솟아 본부를 감싸고 빛이 퍼짐
RITE_FX.aegis=(f,k)=>{const o=easeOut(k*3.5),p=up(f.x,f.y,34),R=f.r*fxPx*(.6+.4*o);fade((1-k)*2);
 ring(f.x,f.y,f.r*(.5+.9*easeOut(k*1.6)),'#cfe8ff','#5aa8ff33');sigil(f.x,f.y,f.r*o,6,2,k*.8,'#9fd0ff',2.6);
 const q=g.createRadialGradient(p.x,p.y,R*.2,p.x,p.y,R);q.addColorStop(0,'rgba(120,190,255,.05)');q.addColorStop(.75,'rgba(90,168,255,.22)');q.addColorStop(1,'rgba(200,230,255,.8)');
 const six=[0,1,2,3,4,5].map(i=>({x:p.x+Math.cos(i*Math.PI/3)*R,y:p.y+Math.sin(i*Math.PI/3)*R*.9}));path(six,q);g.beginPath();six.forEach((a,i)=>i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.closePath();g.strokeStyle='#e4f3ff';g.lineWidth=Math.max(1.5,3*fxPx);g.stroke();glow(p,R*.8*(1-k),'150,205,255',.5)};
function drawRite(f,vis){
 if(!has(RITE_FX,f.rite))return;const o=f.on&&S.units.find(u=>u.id===f.on);if(o&&(!o.side||vis(o)))f={...f,x:o.x,y:o.y};
 playSkill(f,f.rite,RITE_SOUNDS);setFxPx(f);g.save();RITE_FX[f.rite](f,clamp01(1-f.life/f.full));g.restore();
}
// 발동을 기다리는 성역, 되살리기, 영혼 수확: 도는 문양과 모여드는 빛. 발동이 가까울수록 밝고 빨라짐
const WAIT_RGB={sanctum:'255,224,138',raise:'165,105,250',reap:'224,90,122',revive:'190,220,255'};
function drawWait(f,sp,now){
 const rgb=WAIT_RGB[f.k];if(!rgb)return;const k=clamp01(1-f.t/sp.delay),dark=f.k=='raise'||f.k=='reap'||f.k=='fuse';setFxPx(f);g.save();
 fade(.45+k*.5);sigil(f.x,f.y,sp.r*.92,dark?5:8,dark?2:3,(dark?-1:1)*now*.02*(1+k),sp.line,1.6+k*2);pillar(f.x,f.y,sp.r*(.1+.2*k),40+90*k,rgb,.35+.5*k);
 for(let i=0;i<14;i++){const t=(now*(.03+.03*k)+i/14)%1,a=i*2.4+t*2,d=sp.r*(1-t);fade(Math.sin(t*Math.PI));glow(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,6+t*45),8+k*5,rgb,1)}
 if(f.t<1){fade((1-f.t)*.8);glow(up(f.x,f.y,10),sp.r*.7*(1-f.t),rgb,.9)}g.restore();
}
// 남아 있는 성역: 천천히 도는 문양과 떠오르는 빛
function drawSanctum(z,now){
 setFxPx(z);g.save();fade(.75);sigil(z.x,z.y,z.r*.95,8,3,now*.012,'#ffe9a0',2);
 for(let i=0;i<16;i++){const t=(now*.03+i*.381)%1,a=i*2.4,d=z.r*Math.sqrt((i+.5)/16),p=up(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,t*62);fade(Math.sin(t*Math.PI));if(i%4)glow(p,7,'255,232,150',1);else crossMark(p,12,'#fffbe8')}g.restore();
}
// 남아 있는 영혼 수확: 거꾸로 도는 핏빛 마법진과 떠오르는 붉은 영혼 불꽃
function drawReap(z,now){
 ring(z.x,z.y,z.r,z.side?'#ff9aa8':SPELLS.reap.line,'#5a0f2638');
 setFxPx(z);g.save();fade(.78);sigil(z.x,z.y,z.r*.93,5,2,-now*.015,z.side?'#ff9aa8':'#ff7a98',2);
 for(let i=0;i<14;i++){const t=(now*.034+i*.381)%1,a=i*2.4-t*1.5,d=z.r*Math.sqrt((i+.5)/14),p=up(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,t*56);fade(Math.sin(t*Math.PI));glow(p,8,i%3?'235,85,125':'165,85,220',.95);if(!(i%3))dot(p,2.6,'#ffe8ef')}g.restore();
}
// 종말의 짐승: 피바다 장판 (검붉게 끓어오르는 피의 웅덩이와 거품)
function drawBloodSea(z,now){
 const k=Math.max(.1,Math.min(1,z.t/.5));
 ring(z.x,z.y,z.r*k,z.side?'#ff5a6e':'#c91e3c','#4a081878');
 setFxPx(z);g.save();fade(.75*k);sigil(z.x,z.y,z.r*.78*k,7,3,-now*.018,'#ff3b5288',1.6);
 for(let i=0;i<10;i++){const t=(now*.045+i*.37)%1,a=i*2.4,d=z.r*.82*k*Math.sqrt((i+.5)/10),p=up(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,2+t*18);fade(Math.sin(t*Math.PI)*k);dot(p,(2.5+i%3)*(.5+t*.7),i%2?'#ff3b52':'#7a0a20')}
 g.restore();
}
// 종말의 짐승 치명상 치유 시작 · 각성 폭발
RITE_FX.beastWound=(f,k)=>{const o=easeOut(k*3);fade((1-k)*2);ring(f.x,f.y,f.r*(1.3-.3*o),'#ff3b52','#4a081888');sigil(f.x,f.y,f.r*.9*o,7,3,-k*4,'#ff5a6e',2.6);pillar(f.x,f.y,18*(1-k*.5),110*o,'220,30,60',.75)};
RITE_FX.beastReborn=(f,k)=>{const o=easeOut(k*2.4);fade((1-k)*2);for(let i=0;i<3;i++)ring(f.x,f.y,f.r*easeOut(k*2.2-i*.2),i%2?'#ffd26a':'#ff3b52',i?null:'#8a0f2644');sigil(f.x,f.y,f.r*.95*o,7,3,k*2,'#ff4a60',3);skyBeam(f.x,f.y,30*(1-k),'235,40,70',.85);glow(up(f.x,f.y,45),f.r*.9*(1-k),'255,60,80',.95)};
// 걸려 있는 동안 몸 둘레에 보이는 것: 회복은 떠오르는 십자가, 노쇠는 가라앉는 보랏빛 기운, 부패는 거품과 연기
function drawMend(u,now){setFxPx(u);g.save();for(let i=0;i<4;i++){const t=(now*.075+i/4)%1,a=i*2.4;fade(Math.sin(t*Math.PI)*1.3);crossMark(up(u.x+Math.cos(a)*17,u.y+Math.sin(a)*13,8+t*62),11,i%2?'#ffffff':'#7dff96')}g.restore()}
function drawWither(u,now){setFxPx(u);g.save();for(let i=0;i<6;i++){const t=(now*.06+i/6)%1,a=i*2.4+t*4;fade(Math.sin(t*Math.PI));glow(up(u.x+Math.cos(a)*19,u.y+Math.sin(a)*19,64*(1-t)),9,i%2?'150,90,220':'70,35,120',.95)}g.restore()}
function drawRot(t0,now){setFxPx(t0);g.save();for(let i=0;i<9;i++){const t=(now*.045+i*.381)%1,a=i*2.4,p=up(t0.x+Math.cos(a)*26,t0.y+Math.sin(a)*26,t*95);fade(Math.sin(t*Math.PI));if(i%3)glow(p,13*(.6+t),'100,125,40',.8);else{dot(p,5,'#b8d84a');dot({x:p.x-1.4*fxPx,y:p.y-1.5*fxPx},1.6,'#f4ffc0')}}g.restore()}

// 주문마다의 소리 (만드는 도구는 sound.js). 유닛마다 보이는 것은 소리가 없음
const RITE_SOUNDS={
 bless({tone},r){[659,988,1319].forEach((f,i)=>tone({f,at:i*.08*r,dur:.9,vol:.11,rise:.03}));tone({f:330,type:'triangle',dur:.9,vol:.1,rise:.2})},
 curse({tone,noise}){[98,103.8,147].forEach(f=>tone({f,to:f*.8,type:'sawtooth',dur:1,vol:.12,rise:.15,cut:600,wobble:[5,5]}));noise({f:900,to:200,pass:'bandpass',q:3,dur:.8,vol:.2,rise:.2})},
 heal({tone,noise},r){[523,659,784,1047,1319].forEach((f,i)=>{tone({f,at:i*.07*r,dur:.9,vol:.13});tone({f:f*2,at:i*.07*r,dur:.4,vol:.03})});noise({f:900,to:4200,pass:'bandpass',q:2,dur:.7*r,vol:.1,rise:.3})},
 ascend({tone,noise},r){[262,330,392,523].forEach(f=>tone({f,type:'triangle',dur:1.5,vol:.09,rise:.35,wobble:[5,2.5]}));[1047,1319,1568,2093].forEach((f,i)=>tone({f,at:(.2+i*.13)*r,dur:.8,vol:.08}));noise({f:1200,to:5200,pass:'bandpass',q:2,dur:1.1*r,vol:.1,rise:.5})},
 sanctum({tone},r){for(let i=0;i<8;i++)tone({f:[523,587,659,784,880,1047,1175,1319][i],at:i*.045*r,dur:.8,vol:.075});[196,294,392].forEach(f=>tone({f,type:'triangle',at:.1*r,dur:1.5,vol:.12,rise:.3}));tone({f:98,to:65,dur:.8,vol:.3})},
 banish({tone,noise},r){noise({f:4200,to:700,pass:'bandpass',q:2,dur:.36*r,vol:.18,rise:.2});const at=.36*r;tone({f:150,to:38,at,dur:.7,vol:.6});noise({f:2600,to:200,at,dur:.5,vol:.4});[587,880,1175,1760].forEach((f,i)=>tone({f,at,dur:1.2-i*.15,vol:.1}))},
 nullify({tone,noise},r){tone({f:300,to:1500,dur:.44*r,vol:.13,rise:.3});noise({f:400,to:4200,pass:'bandpass',q:2,dur:.44*r,vol:.22,rise:.35});const at=.44*r;tone({f:220,to:45,at,dur:.7,vol:.5});noise({f:3400,pass:'highpass',at,dur:.4,vol:.22});for(let i=0;i<8;i++)tone({f:1900+(i*733)%2600,at:at+i*.035,dur:.2,vol:.06})},
 raise({tone,noise}){[82,87,123].forEach(f=>tone({f,to:f*1.6,type:'sawtooth',dur:1.3,vol:.14,rise:.3,cut:650,wobble:[6,6]}));noise({f:240,to:90,dur:.8,vol:.45});for(let i=0;i<6;i++)noise({f:1500+i%3*500,pass:'bandpass',q:9,at:.25+i*.09,dur:.05,vol:.35})},
 wither({tone,noise},r){[622,466,349,262].forEach((f,i)=>tone({f,to:f*.88,at:i*.12*r,dur:.6,vol:.12,wobble:[7,8]}));noise({f:2600,to:700,pass:'bandpass',q:4,dur:1*r,vol:.13,rise:.2})},
 rot({tone,noise},r){for(let i=0;i<7;i++)tone({f:130+(i*67)%170,to:320+(i*91)%200,at:i*.1*r,dur:.11,vol:.24});noise({f:420,to:150,dur:1.1,vol:.32,rise:.2});tone({f:87,to:62,type:'sawtooth',dur:1,vol:.13,rise:.1,cut:420})},
 sacrifice({tone,noise},r){noise({f:5200,to:2200,pass:'bandpass',q:4,dur:.3*r,vol:.2,rise:.15});const at=.4*r;noise({f:900,to:180,at,dur:.25,vol:.5});tone({f:120,to:36,at,dur:.8,vol:.55});[110,116.5].forEach(f=>tone({f,type:'sawtooth',at,dur:1,vol:.1,cut:600}));[784,1175].forEach((f,i)=>tone({f,at:at+.3+i*.12,dur:.7,vol:.08}))},
 reap({tone,noise},r){[98,116.5,147].forEach(f=>tone({f,to:f*1.12,type:'sawtooth',dur:1.3,vol:.11,rise:.25,cut:580,wobble:[6,6]}));noise({f:600,to:2400,pass:'bandpass',q:2.5,dur:.9*r,vol:.2,rise:.25});[440,523,659].forEach((f,i)=>tone({f,at:(.18+i*.1)*r,dur:.75,vol:.08,wobble:[8,5]}))},
 dream({tone},r){[1047,880,784,659,523].forEach((f,i)=>{tone({f,at:i*.19*r,dur:1,vol:.11,rise:.02});tone({f:f*2,at:i*.19*r,dur:.5,vol:.025})});[175,262].forEach(f=>tone({f,type:'triangle',dur:1.7,vol:.09,rise:.5,wobble:[3,3]}))},
 purge({tone,noise},r){noise({f:600,to:6000,pass:'bandpass',q:1.5,dur:.6*r,vol:.26,rise:.3});[988,1480,1976].forEach((f,i)=>tone({f,at:.1*r,dur:.9-i*.15,vol:.1}));tone({f:900,to:140,at:.25*r,dur:.55,vol:.15})},
 charge({tone,noise}){noise({f:900,pass:'bandpass',q:2,dur:.18,vol:.25});[294,392,587].forEach((f,i)=>tone({f,type:'sawtooth',at:i*.09,dur:.4,vol:.07,rise:.02}))}, // 짧은 나팔
 shield({tone,noise}){noise({f:2400,pass:'bandpass',q:4,dur:.12,vol:.22});[392,523,784].forEach(f=>tone({f,type:'triangle',dur:1,vol:.13,rise:.05}));[1568,2349].forEach((f,i)=>tone({f,at:.06+i*.07,dur:.6,vol:.07}))}
};
Object.assign(RITE_SOUNDS,{
 netShot({tone,noise}){tone({f:180,to:60,dur:.25,vol:.4});noise({f:700,to:2600,pass:'bandpass',q:1.5,dur:.5,vol:.22,rise:.06})},
 netted({tone,noise}){noise({f:1400,to:300,dur:.22,vol:.35});for(let i=0;i<4;i++)tone({f:900+i*170,at:.03+i*.035,dur:.08,vol:.07});tone({f:110,to:55,dur:.25,vol:.3})},
 oil({tone,noise},r){noise({f:500,to:160,dur:.7,vol:.4,rise:.08});for(let i=0;i<6;i++)tone({f:150+(i*53)%120,to:290+(i*71)%160,at:(.08+i*.09)*r,dur:.1,vol:.18})},
 plague({tone,noise},r){[92,97.5].forEach(f=>tone({f,to:f*.85,type:'sawtooth',dur:1.1,vol:.12,rise:.15,cut:520,wobble:[6,6]}));for(let i=0;i<5;i++)tone({f:240+(i*83)%200,to:430+(i*61)%150,at:i*.12*r,dur:.1,vol:.14});noise({f:1800,to:500,pass:'bandpass',q:3,dur:.8,vol:.16,rise:.2})},
 plaguePop({tone,noise}){tone({f:160,to:42,dur:.32,vol:.44});noise({f:1400,to:240,pass:'bandpass',q:2,dur:.3,vol:.3});for(let i=0;i<3;i++)tone({f:320+i*110,to:180,at:i*.04,dur:.12,vol:.12})},
 decoy({tone},r){[523,622,784,1047].forEach((f,i)=>{tone({f,at:i*.07*r,dur:.7,vol:.09,wobble:[8,6]});tone({f:f*1.01,at:(i*.07+.12)*r,dur:.5,vol:.05})})},
 aegis({tone,noise},r){tone({f:150,to:62,dur:.7*r,vol:.42});noise({f:900,to:4200,pass:'bandpass',q:2,dur:.4*r,vol:.22,rise:.05});[330,494,659,988].forEach((f,i)=>tone({f,at:i*.05*r,dur:.9-i*.12,vol:.12,wobble:[6,5]}))},
 stargaze({tone},r){[392,587,880,1175].forEach((f,i)=>tone({f,to:f*1.06,at:i*.09*r,dur:.8,vol:.08,wobble:[5,5]}))},
 stargazed({tone,noise},r){noise({f:1500,to:7000,pass:'bandpass',q:2,dur:.5,vol:.18,rise:.02});[1175,1568,1976,2349,3136].forEach((f,i)=>tone({f,at:i*.06*r,dur:1-i*.1,vol:.08}))},
 vanish({tone,noise},r){noise({f:3200,to:500,pass:'bandpass',q:2,dur:.8,vol:.2,rise:.15});[1047,784,587,440].forEach((f,i)=>tone({f,at:i*.08*r,dur:.5,vol:.08,wobble:[7,8]}))},
 vanished({tone}){tone({f:1568,to:880,dur:.35,vol:.04})},
 beastWound({tone,noise}){tone({f:130,to:48,type:'sawtooth',dur:1.1,vol:.38,cut:420});noise({f:600,to:160,dur:.8,vol:.3})},
 beastReborn({tone,noise}){tone({f:82,to:164,type:'sawtooth',dur:1.2,vol:.42,cut:900,wobble:[7,5]});tone({f:110,to:42,dur:.8,vol:.55});noise({f:2600,to:280,dur:.7,vol:.4});[220,277,330,440].forEach((f,i)=>tone({f,at:.1+i*.06,dur:.9,vol:.11}))},
 hush({tone,noise},r){noise({f:3200,to:260,dur:.55*r,vol:.26,rise:.03});tone({f:620,to:120,dur:.6*r,vol:.16,wobble:[9,20]});tone({f:98,at:.45*r,dur:.5,vol:.3});noise({f:500,to:200,at:.45*r,dur:.18,vol:.3})},
 judgment({tone,noise},r){noise({f:700,to:5200,pass:'bandpass',q:1.5,dur:.16*r,vol:.2,rise:.1});const at=.12*r;tone({f:140,to:34,at,dur:.95,vol:.62});noise({f:3000,to:180,at,dur:.7,vol:.42});[392,523,659,784,1047].forEach((f,i)=>tone({f,type:'triangle',at:at+i*.02,dur:1.5-i*.12,vol:.11,rise:.02}));[1568,2093].forEach((f,i)=>tone({f,at:at+.18+i*.1,dur:.9,vol:.06}))},
 unseal({tone,noise},r){noise({f:300,to:2600,dur:.35*r,vol:.4,rise:.2});tone({f:70,to:32,at:.25*r,dur:1.3,vol:.62});[110,117,165].forEach(f=>tone({f,to:f*.7,type:'sawtooth',at:.25*r,dur:1.2*r,vol:.13,cut:700,wobble:[7,9]}));for(let i=0;i<5;i++)tone({f:1500+i*330,to:900,type:'triangle',at:(.25+i*.06)*r,dur:.16,vol:.08});noise({f:900,to:120,at:.25*r,dur:.9,vol:.4})},
 awaken({tone,noise},r){[82,87,123].forEach(f=>tone({f,to:f*1.7,type:'sawtooth',dur:.75*r,vol:.17,rise:.08,cut:900,wobble:[11,16]}));noise({f:500,to:1500,pass:'bandpass',q:2,dur:.7*r,vol:.34,rise:.08});for(let i=0;i<4;i++)tone({f:2100-i*260,type:'triangle',at:i*.05*r,dur:.14,vol:.09})},
 reseal({tone,noise},r){noise({f:1800,to:140,dur:.9*r,vol:.28,rise:.3});tone({f:220,to:40,dur:1*r,vol:.32,wobble:[8,14]})},
 relic({tone},r){[440,554,659,880].forEach((f,i)=>tone({f,at:i*.09*r,dur:.9,vol:.11,rise:.03}));tone({f:220,to:330,type:'triangle',dur:.8*r,vol:.12,rise:.15})},
 pulse({tone,noise},r){tone({f:210,to:52,dur:.4,vol:.5});noise({f:2400,to:320,dur:.32,vol:.34});[523,784,1175].forEach((f,i)=>tone({f,to:f*.6,type:'triangle',at:i*.03*r,dur:.5,vol:.11,wobble:[14,30]}))},
 bell({tone}){[[196,.3,2],[392,.2,1.7],[466,.12,1.4],[588,.12,1.2],[784,.1,1],[1175,.05,.6]].forEach(([f,vol,dur])=>tone({f,dur,vol}))}
});
// 마나탄에 맞은 유닛: 죽으면 마나를 주는 동안 몸 둘레에 도는 옅은 보랏빛
function drawSiphon(u,now){
 setFxPx(u);g.save();glow(up(u.x,u.y,14),30+3*Math.sin(now*.8),'180,120,255',.5);
 for(let i=0;i<3;i++){const a=now*.9+i*Math.PI*2/3;glow(up(u.x+Math.cos(a)*(u.r+7),u.y+Math.sin(a)*(u.r+7),12+4*Math.sin(now*.6+i*2)),7,'215,175,255',.8)}
 g.restore();
}
// 마법 도둑의 표식: 몸 앞에 떠 있는 동그란 푸른 문양. 유닛에 가려지지 않게 모형을 그린 뒤에 그림
function drawBrand(u,now){
 setFxPx(u);g.save();const p=up(u.x,u.y,(airUnit(u)?AIR_H*50:0)+24),s=fxPx,R=Math.max(5,8.5*s),a=now*.35;glow(p,26+2*Math.sin(now*.6),'70,170,255',.55);
 const arc=(r,w,col,from=0,to=7)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(p.x,p.y,r,from,to);g.stroke()},w=Math.max(1.2,2*s);
 g.fillStyle='#0f3c7a88';g.beginPath();g.arc(p.x,p.y,R,0,7);g.fill();arc(R,w*1.3,'#5fc4ff');for(let i=0;i<3;i++)arc(R*.64,w,'#d6f4ff',a+i*2.094,a+i*2.094+1.25);
 g.fillStyle='#ffffff';g.beginPath();g.arc(p.x,p.y,R*.24,0,7);g.fill();g.restore();
}
// 표식이 터짐: 문양이 안으로 조여든 뒤 푸른 마나가 작게 퍼짐
RITE_FX.brandPop=(f,k)=>{
 const o=easeOut(k*2.6),c=up(f.x,f.y,22);fade((1-k)*1.9);ring(f.x,f.y,f.r*o,'#d6f4ff',`rgba(70,160,255,${.38*(1-k)})`);ring(f.x,f.y,f.r*.7*easeOut(k*2.6-.2),'#5fc4ff');
 if(k<.25)sigil(f.x,f.y,f.r*(1-k*3),6,2,k*6,'#9fe0ff',2);glow(c,44*(1-k*.6),'80,180,255',1-k);glow(c,20*(1-easeOut(k*2)),'255,255,255',1);
 for(let i=0;i<12;i++){const a=i*2.4+(f.id||0),d=f.r*(.35+i%4*.2)*o;chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,12+Math.sin(clamp01(k*1.2)*Math.PI)*(14+i%3*10)),(3.6+i%3*1.4)*(1-k*.7),a+k*8,i%3?'#5fc4ff':'#eafaff')}
};
RITE_SOUNDS.brandPop=({tone,noise})=>{tone({f:1700,to:520,dur:.14,vol:.13});tone({f:260,to:80,dur:.22,vol:.24});noise({f:3000,to:600,pass:'bandpass',q:1.4,dur:.2,vol:.17});[988,1480].forEach((f,i)=>tone({f,at:.04+i*.05,dur:.28,vol:.06}))};
// 마나탄이 터지는 소리. 과부하가 쌓일수록 높아지고 묵직해짐
RITE_SOUNDS.boltHit=({tone,noise},r,f)=>{const lv=clamp01((+f.lv||0)/4)*4|0,h=1+lv*.13;tone({f:1500*h,to:420*h,dur:.16,vol:.14+lv*.015});tone({f:240-lv*24,to:62-lv*5,dur:.2+lv*.07,vol:.2+lv*.07});noise({f:2600,to:500,pass:'bandpass',q:1.6,dur:.16+lv*.05,vol:.14+lv*.04});[880,1320].forEach((q,i)=>tone({f:q*h,at:.03+i*.04,dur:.3+lv*.06,vol:.06}))};

// ---- 화염 장벽: 그을린 땅(drawScorch)은 유닛의 체력 막대보다 먼저, 불길(flamefx.js의 drawFlames)은 모형 위에 그림. 모양일 뿐이고 판정은 네모 범위(faith.js의 inHell) ----
const wob=(a,b=0)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}; // 자리마다 정해진 0~1의 값
function drawScorch(z,now,k=1){
 setFxPx(z);g.save();const edge=(m,j)=>[...Array(28)].map((_,i)=>{const e=i/28*4,n=e|0,t=(e-n)*2-1,r=m*(1-j*wob(i,z.x)),[a,b]=[[-1,t],[t,1],[1,-t],[-t,-1]][n],q=stripAt(z,a*r,b*r);return scr(q.x,q.y,.08)});
 fade(k);path(edge(1.04,.1),'#2a110bb0');path(edge(.86,.22),'#8a220c99');path(edge(.62,.34),'#ff6a1e77');
 // 달아오른 틈
 g.lineCap='round';for(const[w,col]of[[3.4,'#ff7a2255'],[1.3,'#ffd27a']]){g.strokeStyle=col;g.lineWidth=Math.max(.6,w*fxPx);g.beginPath();
  for(let i=0;i<9;i++){let a=wob(i,z.y)*1.4-.7,b=i/4.5-.9;for(let n=0;n<4;n++){const q=stripAt(z,Math.max(-.92,Math.min(.92,a)),Math.max(-.96,Math.min(.96,b))),p=scr(q.x,q.y,.09);n?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);a+=(wob(i*7+n,z.x)-.5)*.75;b+=(wob(i*5+n,z.y)-.4)*.17}}g.stroke()}
 fade(k*(.5+.2*Math.sin(now*.5)));g.globalAlpha*=.6;strip(z,1,'#ff9a4a');g.restore();
}

// ---- 연쇄 번개. chain: 누른 곳의 먹구름과 문양, chainArc: i번째 적에게 옮겨 가는 줄기(i가 0이면 하늘에서). p: 피해에 비례한 세기(0~1). 타격(impact.js의 spark)과 같은 때에 닿음 ----
const chainLag=i=>Math.min(.5,.02+i*.05);
// 끝으로 갈수록 가늘어지는 띠. pts는 화면의 점, w는 가장 굵은 곳의 너비
function ribbon(pts,w,col,tip=.25){
 const n=pts.length-1,l=[],r=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],d=Math.hypot(b.x-a.x,b.y-a.y)||1,h=w*.5*fxPx*(tip+(1-tip)*Math.sin(Math.PI*(.12+.76*i/n))),x=-(b.y-a.y)/d*h,y=(b.x-a.x)/d*h;l.push({x:p.x+x,y:p.y+y});r.unshift({x:p.x-x,y:p.y-y})});path([...l,...r],col);
}
// 꺾인 번개 줄기의 점들. amp: 길이에 대한 흔들림의 비율
function jag(a,b,seed,amp,n){const dx=b.x-a.x,dy=b.y-a.y,o=[a];for(let i=1;i<n;i++){const t=(i+(wob(seed,i+40)-.5)*.55)/n,v=(wob(seed,i)-.5)*2*amp*(i%2?1:-.75);o.push({x:a.x+dx*t-dy*v,y:a.y+dy*t+dx*v})}o.push(b);return o}
const VOLT_COLS=[[2.7,'#24136e88'],[1.75,'#5560ff'],[1.05,'#a6ccff'],[.48,'#ffffff']];
const voltLine=(pts,w,tip)=>{for(const[k,col]of VOLT_COLS)ribbon(pts,w*k,col,tip)};
RITE_FX.chain=(f,k)=>{
 const o=easeOut(k*4),a=clamp01((1-k)*1.6);fade(a);ring(f.x,f.y,f.r*o,'#a6ccff','#5560ff1c');sigil(f.x,f.y,f.r*.8*o,3,1,k*1.4,'#8fa8ff',2.2);sigil(f.x,f.y,f.r*.8*o,3,1,Math.PI/3+k*1.4,'#c9b0ff',2.2);
 for(let i=0;i<9;i++){const c=i*2.4,d=9+i*4.2,p=up(f.x+Math.cos(c)*d,f.y+Math.sin(c)*d*.6,168+wob(i,2)*16);fade(a*.8*o);dot(p,23-i,i%2?'#4a4380':'#2f2958')}
 if((k*22|0)%3!=1){fade(a*.75);glow(up(f.x,f.y,164),44,'140,160,255',.8)}
};
RITE_FX.chainArc=(f,k)=>{
 const i=Math.max(0,+f.i||0),pw=clamp01(+f.p||.4),t=k*RITE_TIME.chainArc-chainLag(i);if(t<0)return;
 const sky=f.tx===undefined,b=up(sky?f.x:f.tx,sky?f.y:f.ty,17),a=sky?up(f.x+26,f.y-10,165):up(f.x,f.y,17),beat=Math.floor(t/.045),seed=(f.id||1)+beat*3.7,L=Math.hypot(b.x-a.x,b.y-a.y)/fxPx,n=Math.max(5,Math.min(13,Math.round(L/9)));
 g.lineJoin='round';const w=(sky?6.5:3.2+3.6*pw),live=clamp01(1-(t-.2)/.2);
 // 줄기: 처음 두 번은 굵게 번쩍이고, 뒤로 갈수록 가늘게 떨리다 사라짐
 if(live>0){const pts=jag(a,b,seed,sky?.075:.13,n),v=w*(beat<2?1.35:.75+.4*wob(seed,9))*(.35+.65*live);fade(live*1.5);
  for(let m=0;m<(sky?4:2);m++){const at=pts[1+Math.floor(wob(seed,m+20)*(n-2))],c=Math.atan2(b.y-a.y,b.x-a.x)+(m%2?-1:1)*(.5+wob(seed,m+30)*.6),l=(13+wob(seed,m+25)*(sky?30:16))*fxPx,e={x:at.x+Math.cos(c)*l,y:at.y+Math.sin(c)*l};voltLine(jag(at,e,seed+m,.2,4),v*.42,.1)}
  voltLine(pts,v,sky?.5:.45)}
 // 맞은 곳: 번쩍임, 땅에 퍼지는 고리, 몸을 타고 도는 전기, 튀는 불티
 const x=sky?f.x:f.tx,y=sky?f.y:f.ty,q=clamp01(t/.42);if(q>=1)return;const R=15+17*pw;
 fade((1-q)*.6);ring(x,y,R*easeOut(q*1.5),'#a6ccff','#5560ff33');if(q<.45){fade(1-q/.45);glow(b,R*1.5,'205,220,255',1)}
 fade((1-q)*2);for(let m=0;m<3+Math.round(pw*3);m++){const c=m*2.1+beat*1.3,r0=R*.35,r1=R*(.75+.5*wob(seed,m)),d=c+.9*(m%2?1:-1);voltLine(jag({x:b.x+Math.cos(c)*r0*fxPx,y:b.y+Math.sin(c)*r0*fxPx},{x:b.x+Math.cos(d)*r1*fxPx,y:b.y+Math.sin(d)*r1*fxPx},seed+m*5,.24,4),1.5+1.3*pw,.15)}
 for(let m=0;m<5+pw*5;m++){const c=wob(f.id||1,m)*6.28,r=R*(.4+1.1*easeOut(q*1.4)*(.5+wob(m,f.id||1)*.5));dot({x:b.x+Math.cos(c)*r*fxPx,y:b.y+(Math.sin(c)*r+q*q*20-q*9)*fxPx},2.1*(1-q),m%2?'#ffffff':'#8fa8ff')}
};
RITE_SOUNDS.chain=({tone,noise},r)=>{noise({f:5200,pass:'highpass',dur:.07,vol:.24});noise({f:2600,to:140,dur:.75,vol:.36});tone({f:92,to:34,dur:.6,vol:.4});for(let i=0;i<6;i++)noise({f:3200+wob(i,1)*2600,pass:'bandpass',q:5,at:(.05+i*.055)*r,dur:.03,vol:.17})};
RITE_FX.taunt=(f,k)=>{const o=easeOut(k*2.2);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#ff6b6b','#ff4b4b22');ring(f.x,f.y,f.r*.65*o,'#ffd2d2')};
RITE_SOUNDS.taunt=({tone,noise})=>{tone({f:260,to:150,dur:.28,vol:.28});noise({f:900,to:300,pass:'bandpass',q:2,dur:.24,vol:.16})};
RITE_FX.fortress=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.6);ring(f.x,f.y,f.r*o,'#f2c14e','#d9c8a833');ring(f.x,f.y,f.r*.55*o,'#8a7860')};
RITE_SOUNDS.fortress=({tone,noise})=>{tone({f:110,to:48,dur:.42,vol:.38});noise({f:340,to:90,pass:'lowpass',dur:.48,vol:.26})};
RITE_FX.demolish=(f,k)=>{const o=easeOut(k*2.2);fade((1-k)*1.7);ring(f.x,f.y,f.r*o,'#ff7a45','#ff572222');ring(f.x,f.y,f.r*.5*o,'#ffd27a')};
RITE_SOUNDS.demolish=({tone,noise})=>{tone({f:440,to:220,dur:.25,vol:.25});noise({f:600,to:160,pass:'lowpass',dur:.35,vol:.22})};
RITE_FX.truce=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.6);ring(f.x,f.y,f.r*o,'#eef5ff','#dbeafe22');ring(f.x,f.y,f.r*.6*o,'#fff')};
RITE_SOUNDS.truce=({tone})=>{tone({f:520,to:390,dur:.5,vol:.24});tone({f:780,to:585,at:.08,dur:.45,vol:.16})};
RITE_FX.heir=(f,k)=>{const o=easeOut(k*2.4);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#ffd54f','#ffe08a33')};
RITE_SOUNDS.heir=({tone})=>{tone({f:523,dur:.2,vol:.22});tone({f:659,at:.08,dur:.22,vol:.22});tone({f:784,at:.16,dur:.34,vol:.26})};
RITE_FX.wasteland=(f,k)=>{const o=easeOut(k*1.9);fade((1-k)*1.5);ring(f.x,f.y,f.r*o,'#c4a46a','#8a6d3b33')};
RITE_SOUNDS.wasteland=({tone,noise})=>{tone({f:140,to:65,dur:.48,vol:.28});noise({f:900,to:260,pass:'bandpass',q:1.5,dur:.55,vol:.2})};
RITE_FX.convert=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.7);skyBeam(f.x,f.y,18,160*o,'255,213,79',.55*(1-k));ring(f.x,f.y,f.r*o,'#ffd54f','#ffe08a33')};
RITE_SOUNDS.convert=({tone})=>{tone({f:392,dur:.3,vol:.2});tone({f:494,at:.1,dur:.35,vol:.2});tone({f:587,at:.22,dur:.55,vol:.25})};
RITE_FX.talion=(f,k)=>{const o=easeOut(k*2.2);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#e6f4ff','#b8dcff33');ring(f.x,f.y,f.r*.7*o,'#ffffff')};
RITE_SOUNDS.talion=({tone})=>{tone({f:660,to:880,dur:.28,vol:.2});tone({f:990,at:.08,dur:.32,vol:.16})};
RITE_FX.deathless=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.6);ring(f.x,f.y,f.r*o,'#d4ffe0','#b8ffd033');ring(f.x,f.y,f.r*.55*o,'#fff3b0')};
RITE_SOUNDS.deathless=({tone})=>{tone({f:523,dur:.4,vol:.18});tone({f:659,at:.1,dur:.45,vol:.18});tone({f:784,at:.2,dur:.6,vol:.22})};
RITE_FX.mirrorworld=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.7);ring(f.x,f.y,f.r*o,'#d9c8ff','#b48cff33');sigil(f.x,f.y,f.r*.85*o,8,3,k*2,'#e4d8ff',2.2)};
RITE_SOUNDS.mirrorworld=({tone})=>{tone({f:587,to:880,dur:.3,vol:.18});tone({f:880,to:1175,at:.1,dur:.35,vol:.16})};
RITE_FX.midas=(f,k)=>{const o=easeOut(k*2.4);fade((1-k)*1.8);ring(f.x,f.y,f.r*o,'#ffd54f','#ffe08a44');skyBeam(f.x,f.y,14,110*o,'255,213,79',.6*(1-k))};
RITE_SOUNDS.midas=({tone})=>{tone({f:784,dur:.15,vol:.2});tone({f:1047,at:.08,dur:.28,vol:.22});tone({f:1319,at:.18,dur:.32,vol:.18})};
RITE_FX.singularity=(f,k)=>{const o=easeOut(k*2);fade((1-k)*1.6);ring(f.x,f.y,f.r*(1.1-.6*o),'#b48cff','#2a145066');sigil(f.x,f.y,f.r*.7*o,6,2,-k*3,'#d9c8ff',2.4)};
RITE_SOUNDS.singularity=({tone,noise})=>{tone({f:180,to:55,dur:.5,vol:.32});noise({f:700,to:180,pass:'lowpass',dur:.5,vol:.24})};
// 자식을 삼키는 토성: 행성(x,y)이 부서져 빛의 소용돌이가 되고, 토성(tx,ty)의 고리로 빨려 듦. 토성 위에서 고리가 한 번 크게 조여듦
RITE_FX.swallow=(f,k)=>{
 const h=easeOut(k*2);fade((1-k)*1.8);ring(f.x,f.y,f.r*(1.3-h),'#ffd98a','#2a183855');glow(up(f.x,f.y,40*(1-h)+12),40*(1-h),'255,220,150',.9);
 const dx=f.tx-f.x,dy=f.ty-f.y,L=Math.hypot(dx,dy)||1;
 for(let i=0;i<22;i++){const t=clamp01(k*1.9-i*.035);if(!t||t>=1)continue;const w=Math.sin(t*9+i*1.7)*20*(1-t),e=t*t;fade(1);glow(up(f.x+dx*e-dy/L*w,f.y+dy*e+dx/L*w,26+Math.sin(t*Math.PI)*46),(12-i*.3)*(1-t*.4),i%3?'255,215,140':'190,150,255',.9)}
 const q=clamp01((k-.38)/.62);if(!q)return;fade((1-q)*2);
 for(let i=0;i<3;i++){const r=(70-i*14)*(1-easeOut(q*1.5)*.6);sigil(f.tx,f.ty,r,12,1,(i%2?1:-1)*q*3,i%2?'#fff0c8':'#ffd98a',2.6)}
 ring(f.tx,f.ty,60*easeOut(q*2),'#ffd98a','#c09a5844');skyBeam(f.tx,f.ty,16*(1-q*.5),130*easeOut(q*3),'255,217,138',.7*(1-q));
};
RITE_SOUNDS.swallow=({tone,noise})=>{tone({f:330,to:70,dur:.7,vol:.35});noise({f:300,to:1700,pass:'bandpass',q:1.4,dur:.6,vol:.25,rise:.4});tone({f:98,to:49,at:.6,dur:.6,vol:.5});tone({f:392,at:.62,dur:.5,vol:.14});tone({f:587,at:.7,dur:.5,vol:.12})};
