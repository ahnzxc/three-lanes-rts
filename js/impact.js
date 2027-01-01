if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 모든 공격과 주문, 스킬의 타격감: 투사체, 이펙트, 효과음, 맞은 쪽의 움찔거림과 쏜 쪽의 반동. 모두 모양일 뿐이고 판정에는 영향이 없음 (피해는 쏘는 순간 들어감)
// battle.js의 mark가 S.fx에 넣은 {id, clash:무기, mat:맞은 것의 재질, res:굴림의 결과, w:세기, x,y, a:때린 방향, to:맞은 것의 id, life, full, lag:맞기까지의 시간, tx,ty:쏜 곳, by:쏜 것의 id, src:쏜 것의 종류, soft}을 draw.js가 여기로 넘김
// 무기. 적지 않은 근접 유닛은 베기(slash), 원거리 유닛은 비전(arcane), 건물은 화살(arrow). 폭발음만 내는 것은 blast
const WEAPONS={stab:'royal scout gladeguard',claw:'beris salam fiend gnawer hound gargoyle thornsprite',blunt:'crusher bonegolem casket heavyinf king martyr pilgrim templar paladin inquisitor sapper artisan mastersmith manapot golem runegolem minigolem giantgolem statue ringward',
 arrow:'archer gladebow tower',rock:'catapult',shell:'cannon siegetower bombard',laser:'crystal',holy:'priest angel pope bahamut',dark:'necro beast',arcane:'adept mirror',frost:'froster icespire',fire:'pyro furnace wyrm firesprite'};
const BASE_WEAPON={kingdom:'arrow',holy:'holy',academy:'fire',union:'arrow'}; // 본부의 공격
// 날아가는 무기. slow: 맞기까지 걸리는 가장 긴 시간(초, 보통 .1), arc: 솟아오르는 높이(거리에 대한 비율), rgb: 빛, col: 색, r: 크기
const SHOTS={arrow:{rgb:'255,240,200',col:'#ffe9b8',r:3},rock:{slow:.16,arc:.3,rgb:'216,200,168',col:'#a89a80',r:6},shell:{slow:.12,arc:.08,rgb:'255,190,90',col:'#3a3f4b',r:6},
 holy:{rgb:'255,240,170',col:'#fff3b0',r:4.5},dark:{rgb:'170,100,255',col:'#b48cff',r:5},arcane:{rgb:'255,215,120',col:'#ffe08a',r:4.5},relic:{slow:.28,arc:.22,rgb:'105,195,255',col:'#69c3ff',r:6.2},frost:{rgb:'130,220,255',col:'#8fe3ff',r:4.5},fire:{rgb:'255,120,40',col:'#ff9d2e',r:6},volt:{slow:.05,rgb:'255,235,140',col:'#ffe08a',r:4}};
// 맞은 것의 재질. 적지 않은 유닛은 soft, 건물은 stone
const MATTERS={metal:'crusher asmodeus heavyinf graveknight bell royal knight marshal king commander templar paladin seraph fallen mastersmith casket ringward',stone:'golem runegolem minigolem giantgolem gargoyle',bone:'skeleton fang bonegolem',
 wood:'catapult siegetower wagon thornsprite wall engineer supply altar smithy',ward:'barrier runewall wardstone pluto orb crusader emberling salam firesprite icewall elquine mercywell cloister'};
const kindOf=(table,kind,other)=>Object.keys(table).find(k=>table[k].split(' ').includes(kind))||other;
// el: 이번 공격의 속성. 대마법사는 마법에 따라 무기가 달라짐
const weaponOf=(u,el)=>u.horror?'claw':u.den?u.tail?'blunt':'claw':u.kind=='gnawer'?u.tail?'fire':'claw':u.neutral?'fire':u.base?BASE_WEAPON[S.p[u.side].nation]||'arrow':UNITS[u.kind]?.cycle?el=='fire'?'fire':el=='ice'?'frost':'volt':kindOf(WEAPONS,mimicKind(u),BUILDINGS[u.kind]?'arrow':UNITS[u.kind].range<50?'slash':'arcane');
const matterOf=t=>kindOf(MATTERS,t.kind,t.base||BUILDINGS[t.kind]?'stone':'soft');
const GRADE={miss:.8,hit:1,hard:1.2,crit:1.35}; // 굴림 결과마다 이펙트의 크기

// 맞은 직후의 움찔거림: 때린 쪽의 반대로 밀리며 기울고, 잠깐 하얗게 번쩍임. 매 프레임 draw의 처음에 모아 둠
const JOLT=.16; // 움찔거리는 시간 (이펙트 시간에 대한 비율이 아니라 초)
let jolts=new Map(),kicks=new Map(); // kicks: 쏜 쪽의 반동
// 이펙트가 생긴 뒤 지난 시간과, 맞기까지의 시간. 게임은 0.05초마다 계산하므로 그 사이의 시간(acc)도 더해 부드럽게 함
const fxAge=f=>f.full-f.life+(isGuest()||paused?0:acc),fxLag=f=>+f.lag||0;
const flashMat=toon.clone();flashMat.emissive.set(0xffffff);flashMat.emissiveIntensity=.2;
function gatherJolts(){
 jolts.clear();kicks.clear();for(const f of S.fx){if(!f.clash)continue;
  const lag=fxLag(f),t=fxAge(f),unit=JOLT*(f.full-lag)/HIT_TIME; // unit: 배속을 반영한 JOLT
  if(f.by&&t<unit)kicks.set(f.by,{v:(1-t/unit)*f.w*(f.clash=='shell'||f.clash=='rock'?1.7:1),a:f.a});
  if(!f.to||f.res=='miss'||t<lag)continue;
  const k=(t-lag)/unit,v=(1-k)*(GRADE[f.res]||1)*f.w,was=jolts.get(f.to);if(k<1&&v>(was?was.v:0))jolts.set(f.to,{v,k,a:f.a})}
}
// o: 맞은 유닛이나 건물, m: 그 모형. 건물은 밀리지 않고 떨기만 함
function flinch(o,m,solid){
 const kick=o.id&&kicks.get(o.id);if(kick){const n=kick.v*(solid?.07:.16*unitSize());m.position.x-=Math.cos(kick.a)*n;m.position.z-=Math.sin(kick.a)*n} // 쏜 반동으로 뒤로 밀림
 const j=o.id&&jolts.get(o.id),lit=!!j&&j.k<.6&&!m.userData.ghost;
 if(!!m.userData.lit!==lit){m.userData.lit=lit;m.traverse(c=>{if(c.isMesh&&c.material===(lit?toon:flashMat))c.material=lit?flashMat:toon})}
 if(!j){if(m.userData.bent){m.userData.bent=false;m.rotation.x=m.rotation.z=0}return}
 const n=Math.min(1.8,j.v),dx=Math.cos(j.a),dz=Math.sin(j.a);m.userData.bent=true;
 if(solid){const q=Math.sin(j.k*22)*n*.035;m.position.x+=dx*q;m.position.z+=dz*q;return}
 const s=unitSize();m.position.x+=dx*n*.24*s;m.position.z+=dz*n*.24*s;
 // 때린 방향으로 기울임: 모형이 보는 쪽(rotation.y)을 기준으로 앞뒤와 옆으로 나눔
 const y=m.rotation.y,front=dx*Math.sin(y)+dz*Math.cos(y),side=dx*Math.cos(y)-dz*Math.sin(y);m.rotation.x=front*n*.22;m.rotation.z=-side*n*.22;
}
// 때리는 동작: 치기 직전에 무기를 뒤로 젖혔다가, 치는 순간 몸을 앞으로 내밈. blow는 공격 직후 1에서 0으로 줄어드는 값
function heave(u,m,arm,blow){
 const wind=u.cd>0&&u.cd<.22?1-u.cd/.22:0,w=kindOf(WEAPONS,u.kind,'slash');
 if(w=='stab')arm.position.z-=wind*.22;else if(u.kind!='hound')arm.rotation.x-=wind*.75;
 const d=(blow*.3-wind*.1)*unitSize();m.position.x+=Math.sin(m.rotation.y)*d;m.position.z+=Math.cos(m.rotation.y)*d;
}

// 이펙트의 도구. 모두 화면 위에 그림. d: 때린 방향(화면에서의 각도), s: 크기
const spray=(f,i)=>{const v=Math.sin((f.id||1)*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)}; // 이펙트마다 정해진 0~1의 값 (매 프레임 같아야 함)
const off=(p,a,r)=>({x:p.x+Math.cos(a)*r*fxPx,y:p.y+Math.sin(a)*r*fxPx});
// 초승달 모양 칼자국. flip: 위에서 아래로(1) 또는 아래에서 위로(-1). from~to: 0~1에서 보이는 부분
function crescent(c,d,R,thick,flip,from,to,col){
 const pts=[],n=10,at=(t,r)=>off(c,d+flip*(t-.5)*2.5,r);if(to<=from)return;
 for(let i=0;i<=n;i++)pts.push(at(from+(to-from)*i/n,R));for(let i=n;i>=0;i--)pts.push(at(from+(to-from)*i/n,R-thick*Math.sin(i/n*Math.PI)**.7));path(pts,col);
}
const lance=(p,d,back,front,w,col)=>path([off(p,d,front),off(p,d+Math.PI/2,w),off(p,d+Math.PI,back),off(p,d-Math.PI/2,w)],col);
function starburst(p,r,n,rot,col){const pts=[];for(let i=0;i<n*2;i++)pts.push(off(p,rot+i*Math.PI/n,i%2?r*.32:r*(i%4?.72:1)));path(pts,col)}
const WEAPON_FX={
 slash(p,d,s,k,f,tint){const flip=f.id%2?1:-1,c=off(p,d+Math.PI,17*s),e=easeOut(k*3),t=clamp01(k*1.7-.35);crescent(c,d,24*s,10*s,flip,t,e,tint);crescent(c,d,23*s,5*s,flip,t,e,'#ffffff')},
 stab(p,d,s,k,f,tint){const e=easeOut(k*3.5),w=(1-k)*4.5*s;lance(p,d,24*s*(1-k),6*s+15*s*e,w,tint);lance(p,d,18*s*(1-k),4*s+13*s*e,w*.45,'#ffffff')},
 blunt(p,d,s,k,f,tint){const e=easeOut(k*2);g.strokeStyle=tint;g.lineWidth=Math.max(1,4.5*s*(1-k)*fxPx);g.beginPath();g.arc(p.x,p.y,(4+15*e)*s*fxPx,0,7);g.stroke();
  for(let i=0;i<6;i++){const a=d+i*1.047+spray(f,i)*.5;lance(off(p,a,(7+13*e)*s),a,4*s,5*s*(1-k),1.8*s*(1-k),'#ffffff')}},
 claw(p,d,s,k,f,tint){const flip=f.id%2?1:-1;for(let i=-1;i<=1;i++){const c=off(off(p,d+Math.PI,20*s),d+Math.PI/2,i*6.5*s),e=easeOut(k*3-Math.abs(i)*.15);crescent(c,d,23*s,5*s,flip,clamp01(k*1.7-.35),e,tint);crescent(c,d,22.5*s,2.2*s,flip,clamp01(k*1.7-.35),e,'#ffffff')}},
 // 화살: 꽂히는 빛줄기와 뒤로 튀는 나무 조각
 arrow(p,d,s,k,f){const e=easeOut(k*4);lance(p,d,20*s*(1-k),9*s*e,(1-k)*3.2*s,'#ffe9b8');lance(p,d,14*s*(1-k),7*s*e,(1-k)*1.4*s,'#ffffff');
  for(let i=0;i<3;i++){const a=d+Math.PI+(spray(f,i+7)-.5)*1.8;lance(off(p,a,(5+14*easeOut(k*1.5))*s),a,3*s,3*s,1*s*(1-k),'#d9a566')}},
 // 투석기의 돌: 땅이 울리는 고리와 굵은 돌덩이
 rock(p,d,s,k,f){shock(f,s,k,'#d8c8a8',26);for(let i=0;i<8;i++){const a=i*.785+spray(f,i),e=easeOut(k*1.4),q=off(p,a,(6+(10+spray(f,i+9)*14)*e)*s);q.y+=(k*k*26-15*k)*s*fxPx;chip(q,(1-k)*(3+spray(f,i+30)*3)*s,i+k*7,i%2?'#8d95a3':'#a89a80')}},
 // 포탄: 검은 연기와 튀는 불티. 큰 폭발은 flamefx.js의 drawFireburst
 shell(p,d,s,k,f){shock(f,s,k,'#ffd27a',30);const e=easeOut(k*2.2);for(let i=0;i<6;i++){const a=i*1.05+spray(f,i),q=off(p,a,(3+15*e)*s);q.y-=k*14*s*fxPx;fade((1-k)*.6);stamp(smokeBlob,q,(9+11*e)*s*fxPx)}
  if(k<.55){fade(1);glow(p,26*s,'255,150,50',.9*(1-k/.55));glow(p,11*s,'255,245,200',1-k/.55)}
  for(let i=0;i<7;i++){const a=d+(spray(f,i+20)-.5)*4,at=v=>off(p,a,(6+30*easeOut(v))*s);fade((1-k)*1.5);fireSpark(at(Math.max(0,k-.12)),at(k),.9*s,WARM)}},
 // 불: 솟아오르는 불꽃. soft(화상처럼 이어지는 약한 피해)는 작고 적게
 fire(p,d,s,k,f){if(!f.soft)return fireHit(p,d,s,k,f,'255,110,30');glow(p,12*s,'255,110,30',.75*(1-k));const e=easeOut(k*1.8);
  for(let i=0;i<3;i++){const a=d+(spray(f,i)-.5)*6,q=off(p,a,(3+13*spray(f,i+11)*e)*s);q.y-=k*(10+spray(f,i+5)*12)*s*fxPx;const h=(1-k)*(9+spray(f,i+3)*8)*s*fxPx;q.y+=h*.4;burnAt(q,Math.max(.1,h*1.5),k+spray(f,i+20))}},
 // 광선: 맞은 곳에서 튀는 불똥과 달아오르는 고리. 광선 자체는 draw.js의 drawLaser
 laser(p,d,s,k,f){glow(p,17*s,'255,120,50',.8*(1-k));halo(p,(3+11*easeOut(k*2))*s,2*s*(1-k),'#ffd08a');for(let i=0;i<6;i++){const a=d+(spray(f,i)-.5)*4.4;lance(off(p,a,(4+16*easeOut(k*1.6)*spray(f,i+9))*s),a,4*s,3*s,1.1*s*(1-k),i%2?'#fff0c0':'#ff8a3a')}},
 // 서리: 사방으로 돋는 얼음 가시와 눈가루
 frost(p,d,s,k,f){glow(p,(f.soft?11:19)*s,'140,225,255',.7*(1-k));const e=easeOut(k*4),n=f.soft?4:8;
  for(let i=0;i<n;i++){const a=d+i*Math.PI*2/n+spray(f,i)*.4,r=(7+spray(f,i+4)*9)*s*e;lance(off(p,a,r*.5),a,r*.5,r*.75,2.6*s*(1-k),i%2?'#8fe3ff':'#e9fbff')}
  for(let i=0;i<4;i++)dot(off(p,i*1.7+spray(f,i+8),(8+16*k)*s),1.5*s*(1-k),'#ffffff')},
 // 성스러운 빛: 십자로 뻗는 빛살과 고리
 holy(p,d,s,k,f){glow(p,21*s,'255,235,150',.85*(1-k));const e=easeOut(k*3);for(let i=0;i<4;i++){const a=-Math.PI/2+i*Math.PI/2,L=(i%2?13:20)*s*e;lance(off(p,a,L*.3),a,L*.3,L*.7,2.8*s*(1-k),'#fffbe0')}halo(p,(5+14*e)*s,2*s*(1-k),'#ffe08a')},
 // 어둠: 안으로 말려드는 보랏빛 소용돌이
 dark(p,d,s,k,f){glow(p,20*s,'130,60,220',.8*(1-k));for(let i=0;i<9;i++){const q=1-k,a=d+i*.7+k*5;dot(off(p,a,(5+15*q*(.5+spray(f,i)*.5))*s),(1.4+2.2*q)*s,i%3?'#b48cff':'#3b1a5c')}halo(p,18*s*(1-easeOut(k)),1.8*s,'#d9b8ff')},
 // 비전: 터지는 별과 퍼지는 고리
 arcane(p,d,s,k,f){glow(p,18*s,'255,215,120',.75*(1-k));const e=easeOut(k*3);if(k<.6)starburst(p,(5+13*e)*s*(1-k),6,d+k,'#fff6d0');halo(p,(4+15*e)*s,2.2*s*(1-k),'#ffe08a');for(let i=0;i<5;i++)dot(off(p,i*1.257+d,(8+14*e)*s),2*s*(1-k),i%2?'#ffffff':'#ffd65a')},
 // 고대 감시탑(relic): 진영 색 마법진 충격파 + 수직 마력 기둥 + 부서지는 수정 파편
 relic(p,d,s,k,f){
  const foe=f.side===1,main=foe?'#ff5b5b':'#4da3ff',hi=foe?'#ffd0c8':'#d2f1ff',gold='#ffe28a',rgb=foe?'255,95,95':'77,175,255';
  const tier=f.tier||1,ts=s*(1+(tier-1)*.13),e=easeOut(k*2.4),e2=easeOut(k*1.7);
  glow(p,28*ts,rgb,.85*(1-k));
  // 지면에 퍼지는 진영색·금빛 이중 룬 고리
  if(!f.air){
   const r1=(10+30*e2)*ts,r2=(6+18*e)*ts;
   g.strokeStyle=main;g.lineWidth=Math.max(1,3.2*ts*(1-k)*fxPx);circle(g,f.x,f.y,r1);g.stroke();
   g.strokeStyle=gold;g.lineWidth=Math.max(.8,1.8*ts*(1-k)*fxPx);circle(g,f.x,f.y,r2);g.stroke();
   // 지면 룬 십자 문양
   if(k<.7){g.strokeStyle=hi;g.lineWidth=Math.max(.6,1.6*ts*(1-k/.7)*fxPx);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+k*.8,p1=up(f.x+Math.cos(a)*r2*.65,f.y+Math.sin(a)*r2*.65,2),p2=up(f.x+Math.cos(a)*r1*1.02,f.y+Math.sin(a)*r1*1.02,2);g.beginPath();g.moveTo(p1.x,p1.y);g.lineTo(p2.x,p2.y);g.stroke()}}
  }
  // 위로 솟구치는 마력 빛기둥
  if(k<.68){
   const pk=1-k/.68,bh=(36+tier*10)*ts*easeOut(k*3.2),bw=(7+tier*1.5)*ts*pk;
   path([{x:p.x-bw,y:p.y+4*ts*fxPx},{x:p.x-bw*.35,y:p.y-bh*fxPx},{x:p.x,y:p.y-bh*1.2*fxPx},{x:p.x+bw*.35,y:p.y-bh*fxPx},{x:p.x+bw,y:p.y+4*ts*fxPx}],main+'cc');
   path([{x:p.x-bw*.45,y:p.y+2*ts*fxPx},{x:p.x,y:p.y-bh*1.08*fxPx},{x:p.x+bw*.45,y:p.y+2*ts*fxPx}],'#ffffff');
  }
  // 중앙 별빛 섬광
  if(k<.52){starburst(p,(9+20*e)*ts*(1-k),8,d+k*1.6,gold);starburst(p,(5+12*e)*ts*(1-k),8,d+k*1.6+.2,'#ffffff')}
  // 빙글 돌며 튀는 고대 수정 파편과 불똥
  const n=6+tier*2;
  for(let i=0;i<n;i++){
   const a=i*TAU/n+spray(f,i)*.5+k*.6,v=(10+18*e+spray(f,i+9)*12)*ts,q=off(p,a,v);
   q.y+=(k*k*16-14*k)*ts*fxPx;
   if(i%2)chip(q,(1-k)*(2.6+spray(f,i+17)*1.8)*ts,i+k*6,i%3?hi:main);
   else lance(q,a,4*ts,5*ts*(1-k),1.4*ts*(1-k),gold);
  }
 },
 // 연쇄 번개: 줄기와 몸을 도는 전기는 ritefx.js의 chainArc가 그리므로 번쩍임만
 spark(p,d,s,k){glow(p,20*s,'150,175,255',.8*(1-k))},
 // 번개: 몸을 타고 흐르는 전기. 쏜 곳이 없으면 하늘에서 내리꽂힘
 volt(p,d,s,k,f){glow(p,22*s,'255,235,140',.9*(1-k));if(f.self&&k<.5)zigzag({x:p.x+20*s*fxPx,y:p.y-130*s*fxPx},p,f,Math.floor(k*12),4*s*(1-k),'#ffe08a');
  for(let i=0;i<5;i++){const a=i*1.257+spray(f,i+Math.floor(k*10));zigzag(p,off(p,a,(12+spray(f,i+3)*12)*s),f,i+Math.floor(k*10),2*s*(1-k),i%2?'#ffffff':'#ffe08a')}}
};
// 화면에 그리는 고리, 땅에 퍼지는 고리, 번개 줄기(흰 심이 있음)
function halo(p,r,w,col){g.strokeStyle=col;g.lineWidth=Math.max(.5,w*fxPx);g.beginPath();g.arc(p.x,p.y,Math.max(.1,r*fxPx),0,7);g.stroke()}
function shock(f,s,k,col,R){if(f.air)return;const r=(8+R*easeOut(k*1.8))*s;g.strokeStyle=col;g.lineWidth=Math.max(.5,3*s*(1-k)*fxPx);circle(g,f.x,f.y,r);g.stroke()}
function zigzag(a,b,f,n,w,col){
 const dx=b.x-a.x,dy=b.y-a.y,m=6,pts=[a];for(let i=1;i<m;i++){const o=(spray(f,n*13+i)-.5)*.32;pts.push({x:a.x+dx*i/m-dy*o,y:a.y+dy*i/m+dx*o})}pts.push(b);
 g.lineJoin='round';for(const[k,c]of[[1,col],[.4,'#ffffff']]){g.strokeStyle=c;g.lineWidth=Math.max(.5,w*k*fxPx);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}
}
// 투사체. q: 날아간 정도(0에서 1, 빗나가면 1을 넘어 지나침). a: 쏜 곳, b: 맞을 곳 (화면의 좌표가 아니라 게임 좌표와 높이)
function drawShot(f,t,lag,s,h){
 const sh=SHOTS[f.clash],unit=(f.full-lag)/HIT_TIME,after=(t-lag)/((f.clash=='relic'?.16:.12)*unit),miss=f.res=='miss';if(after>=1)return; // 맞은 뒤에는 꼬리만 잠깐 남음
 const from=f.src=='turret'?(turret3d?turret3d.userData.core.position.y*50:142.5):f.src=='unit'||f.src=='air'?(80+(f.src=='air'?AIR_H*50:0))*unitSize():f.src=='tower'?80*buildingSize('tower'):80,q=t<lag?t/lag:miss?1+after*.45:1,L=Math.hypot(f.x-f.tx,f.y-f.ty);
 const at=v=>up(f.tx+(f.x-f.tx)*v,f.ty+(f.y-f.ty)*v,Math.max(0,from+(h-from)*v+Math.sin(Math.min(1,v)*Math.PI)*L*(sh.arc||0))),p=at(q),live=t<lag||miss,o=at(0),r=sh.r*s;
 // 고대 감시탑 전용 투사체: 수정핵 발사 룬 링 + 나선 이중 궤적 + 별가루 + 날개 달린 수정창
 if(f.clash=='relic'){
  const foe=f.side===1,main=foe?'#ff5b5b':'#4da3ff',hi=foe?'#ffd0c8':'#d2f1ff',gold='#ffe28a',rgb=foe?'255,95,95':'77,175,255';
  const tier=f.tier||1,ts=s*(1+(tier-1)*.13),dim=1-Math.max(0,after);
  // 발사구(수정핵) 충전 플래시와 퍼지는 금빛·진영색 룬 고리
  const m=t/(.22*unit);
  if(m<1){const e=easeOut(m);fade((1-m)*.95);glow(o,(24+tier*3)*ts,rgb,.95);halo(o,(8+20*e)*ts,2.6*ts*(1-m),main);halo(o,(5+13*e)*ts,1.5*ts*(1-m),gold);starburst(o,(12+10*(1-m))*ts,6,m*1.2,'#ffffff')}
  // 주 궤적(진영색 광선 + 흰 심)
  const tail=Math.max(0,q-.62),segs=12;g.lineCap='round';
  for(let i=0;i<segs;i++){
   const u0=tail+(q-tail)*i/segs,u1=tail+(q-tail)*(i+1)/segs,k=(i+1)/segs,a=at(u0),b=at(u1);
   fade(dim*k*.5);g.strokeStyle=main;g.lineWidth=Math.max(1.2,r*k*2.1*ts/s*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   fade(dim*k*.92);g.strokeStyle=hi;g.lineWidth=Math.max(.8,r*k*.85*ts/s*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  }
  // 나선(헬릭스) 이중 황금 마력 리본
  const phase=(f.id||1)*1.7;
  for(const side of [-1,1]){
   g.beginPath();
   for(let i=0;i<=segs;i++){
    const u=tail+(q-tail)*i/segs,pt=at(u),nx=at(Math.min(1,u+.02)),ang=Math.atan2(nx.y-pt.y,nx.x-pt.x)+Math.PI/2;
    const amp=Math.sin(i/segs*Math.PI)*(6.5+tier*1.2)*ts*fxPx,w=Math.sin(u*16-phase)*amp*side;
    const sx=pt.x+Math.cos(ang)*w,sy=pt.y+Math.sin(ang)*w;
    i?g.lineTo(sx,sy):g.moveTo(sx,sy);
   }
   fade(dim*.72);g.strokeStyle=side>0?gold:main;g.lineWidth=Math.max(.7,1.8*ts*fxPx);g.stroke();
  }
  // 궤적 주변에 흩어지는 작은 별가루/마력 파편
  for(let i=0;i<5+tier;i++){
   const u=tail+(q-tail)*((i+.35)/(5+tier)),pt=at(u);
   const a=spray(f,i+30)*TAU+q*4,rad=(4+spray(f,i+41)*9)*ts;
   fade(dim*(i/(5+tier))*.85);dot(off(pt,a,rad),(1.3+spray(f,i+52)*1.3)*ts,i%2?gold:'#ffffff');
  }
  g.lineCap='butt';if(!live)return;
  const b=at(Math.max(0,q-.045)),d=Math.atan2(p.y-b.y,p.x-b.x);
  // 날아가는 선두: 글로우 + 2갈래 룬 날개 + 금테 마름모 수정창 + 순백 코어
  fade(dim);glow(p,r*4.1*ts/s,rgb,.95);
  for(const flip of [-1,1]){
   const wa=d+Math.PI+flip*.58,wp=off(p,d+Math.PI,4*ts);
   path([wp,off(wp,wa,12*ts),off(wp,d+Math.PI+flip*.18,16*ts),off(wp,d+Math.PI,9*ts)],main);
   path([wp,off(wp,wa,9*ts),off(wp,d+Math.PI,7*ts)],gold);
  }
  lance(p,d,13*ts,14*ts,5.4*ts,gold);
  lance(p,d,10*ts,12*ts,4*ts,main);
  lance(p,d,7*ts,10*ts,2.1*ts,'#ffffff');
  starburst(p,8*ts,4,d+q*7,'#ffffff');
  return;
 }
 // 쏘는 순간의 번쩍임. 대포는 연기도 뿜음
 const m=t/(.14*unit);if(m<1){fade((1-m)*.9);glow(o,(f.clash=='shell'?26:f.clash=='arrow'||f.clash=='rock'?9:16)*s,sh.rgb,.9);if(f.clash=='shell')for(let i=0;i<5;i++)dot(at(.03+i*.03+m*.05),(3+m*7)*s,'#b8b2aa88')}
 if(f.clash=='volt'){fade(1-Math.max(0,after));zigzag(o,at(1),f,Math.floor(t/unit*30),4*s,sh.col);return}
 // 꼬리: 뒤로 갈수록 가늘고 흐려짐
 const dim=1-Math.max(0,after),tail=Math.max(0,q-.55);g.lineCap='round';
 for(let i=0;i<6;i++){const a=at(tail+(q-tail)*i/6),b=at(tail+(q-tail)*(i+1)/6);fade(dim*(i+1)/6*(f.clash=='rock'||f.clash=='shell'?.45:.9));g.strokeStyle=f.clash=='shell'?'#d8d2c4':sh.col;g.lineWidth=Math.max(1,r*(i+1)/6*(f.clash=='arrow'?.7:1.5)*fxPx);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 g.lineCap='butt';if(!live)return;
 const b=at(Math.max(0,q-.05)),d=Math.atan2(p.y-b.y,p.x-b.x);fade(dim);
 if(f.clash=='arrow'){lance(p,d,13*s,5*s,1.1*s,'#8a5a30');lance(off(p,d,4*s),d,3*s,4*s,2.2*s,'#f4f8ff')}
 else if(f.clash=='rock'){chip(p,r*1.25,q*9,'#6b6458');chip(p,r*.85,q*9+.4,'#b0a48c')}
 else if(f.clash=='shell'){dot(p,r,'#22252d');dot(off(p,-2,r*.4),r*.35,'#8d95a3')}
 else{glow(p,r*3.2,sh.rgb,.9);dot(p,r,sh.col);dot(p,r*.5,'#ffffff')}
}
// 재질마다 튀는 것. 앞의 색부터 번갈아 씀. n: 개수, line: 불똥처럼 길게 그림
const DEBRIS={metal:{cols:['#fff6c8','#ffc23d','#ff8a2e'],n:9,line:true},stone:{cols:['#c9ced8','#8d95a3','#6b7280'],n:7},wood:{cols:['#d9a566','#9a6536','#6f4524'],n:7},bone:{cols:['#fffbea','#dcd5bd'],n:6},
 ward:{cols:['#e6fbff','#8fdcff','#b9a8ff'],n:7},soft:{cols:['#fff1d0','#f0d3a0'],n:5}};
function scatter(p,d,s,k,f){
 const m=DEBRIS[has(DEBRIS,f.mat)?f.mat:'soft'],n=Math.round(m.n*(f.res=='crit'?1.7:f.res=='hard'?1.3:1));
 for(let i=0;i<n;i++){
  const a=d+(spray(f,i)-.5)*2.6,v=(13+spray(f,i+20)*23)*s,e=easeOut(k*1.5),q=off(p,a,v*e);q.y+=(k*k*22-spray(f,i+40)*13*k)*s*fxPx; // 튀어 올랐다가 떨어짐
  const col=m.cols[i%m.cols.length],r=(1-k)*(1.7+spray(f,i+60)*1.6)*s;m.line?lance(q,a,r*3.2,r*1.6,r*.55,col):f.mat=='soft'?dot(q,r*.8,col):chip(q,r*1.35,i+k*9,col)}
}
// hit: 맞은 곳이 보이는지. 쏜 쪽만 보이면 투사체만 그림
function drawImpact(f,hit){
 if(f.blue||f.gold)f={...f,clash:f.blue?'bluefire':'goldfire'}; // 용의 푸른 불, 새끼 용의 노란 불 (dragonfire.js, flamefx.js)
 const draw=has(WEAPON_FX,f.clash)&&WEAPON_FX[f.clash],lag=fxLag(f),t=fxAge(f),shot=f.tx!==undefined&&has(SHOTS,f.clash);
 if(shot)playShot(f);if(hit&&t>=lag)playHit(f);if(!draw)return;setFxPx(f);
 const k=clamp01((t-lag)/(f.full-lag)),size=unitSize()/UNIT_SCALE*(WIDE?1:.8),s=.85*size*f.w*(GRADE[f.res]||1),h=17*size+(f.air?AIR_H*50*unitSize():0),p=up(f.x,f.y,h),q=up(f.x+Math.cos(f.a)*20,f.y+Math.sin(f.a)*20,h),d=Math.atan2(q.y-p.y,q.x-p.x),crit=f.res=='crit';
 g.save();
 if(shot)drawShot(f,t,lag,s,h);
 if(!hit||t<lag||shot&&f.res=='miss'){g.restore();return}
 if(f.soft){fade((1-k)*1.4);draw(p,d,s,k,f,'#ffffff');g.restore();return} // 화상처럼 이어지는 피해는 작게
 if(f.res=='miss'){fade((1-k)*.4);draw(p,d,s,k,f,'#c3ccd8');g.restore();return} // 빗나가면 희미한 궤적만
 // 발밑에 이는 먼지
 if(!f.air){fade((1-k)*.45);const n=f.dead?9:4;for(let i=0;i<n;i++){const a=f.dead?i*.7:f.a+(spray(f,i+80)-.5)*2.4,r=(6+(f.dead?20:13)*easeOut(k))*s;dot(up(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,2+k*7),(2.5+k*4)*s,'#d8c8a8')}}
 if(crit){fade(1-k*1.6);glow(p,27*s,'255,190,70',.7);fade(1-k*1.3);starburst(p,(9+easeOut(k*3)*13)*s,8,d,'#ffc23d');starburst(p,(5+easeOut(k*3)*7)*s,8,d+.2,'#ffffff')}
 else if(k<.4){fade(1-k/.4);glow(p,(f.res=='hard'?21:14)*s,'255,240,200',.95);if(f.res=='hard')starburst(p,(7+k*28)*s,4,d+.4,'#ffffff')} // 맞는 순간의 번쩍임
 fade((1-k)*1.7);draw(p,d,s,k,f,crit?'#ffb52e':f.res=='hard'?'#ffd98a':f.side?'#ffb9a8':'#b9dcff');
 fade((1-k)*2);scatter(p,d,s,k,f);g.restore();
}

// 타격음: 무기가 내는 소리 + 맞은 것의 재질이 내는 소리 + 세기에 따른 울림. 스킬 효과음(sound.js)과 자리를 다투지 않게 따로 셈
// v: 높이 배수 (무거운 공격은 낮고, 때릴 때마다 조금씩 다름)
const HIT_VOL=.8,HIT_GAP=.035,HIT_LATE=.12,HIT_MAX=9; // 전체 크기, 타격음 사이의 가장 짧은 간격(초), 한꺼번에 맞았을 때 늦춰서 낼 수 있는 시간, 동시에 나는 수
let hitLast=-9,hitLive=0;const struck=new Set();
const WEAPON_SOUNDS={
 slash({noise},v){noise({f:4200*v,to:1300*v,pass:'bandpass',q:1.6,dur:.1,vol:.3})},
 stab({noise,tone},v){noise({f:2600*v,to:5200*v,pass:'bandpass',q:2.5,dur:.055,vol:.3});tone({f:420*v,to:160*v,type:'triangle',dur:.06,vol:.2})},
 blunt({noise,tone},v){tone({f:165*v,to:52*v,dur:.16,vol:.55});noise({f:900*v,to:220*v,dur:.07,vol:.4})},
 claw({noise},v){for(let i=0;i<3;i++)noise({f:(3100-i*450)*v,to:1500*v,pass:'bandpass',q:2.5,at:i*.022,dur:.045,vol:.3})},
 blast({noise,tone},v){tone({f:130*v,to:32,dur:.5,vol:.75});noise({f:2600,to:170,dur:.45,vol:.6});noise({f:5000,pass:'highpass',dur:.05,vol:.25})},
 arrow({noise,tone},v){noise({f:3200*v,to:900*v,pass:'bandpass',q:1.5,dur:.05,vol:.34});tone({f:250*v,to:105*v,type:'triangle',dur:.08,vol:.36})},
 rock({noise,tone},v){tone({f:112*v,to:36,dur:.32,vol:.7});noise({f:750*v,to:120,dur:.28,vol:.6});for(let i=0;i<3;i++)noise({f:(900+i*300)*v,pass:'bandpass',q:6,at:.09+i*.06,dur:.04,vol:.2})},
 shell({noise,tone},v){tone({f:122*v,to:33,dur:.42,vol:.72});noise({f:2300*v,to:160,dur:.36,vol:.58});noise({f:4600,pass:'highpass',dur:.04,vol:.22})},
 fire({noise,tone},v){noise({f:1900*v,to:260*v,dur:.26,vol:.46});tone({f:155*v,to:54*v,dur:.16,vol:.36});noise({f:3400*v,pass:'bandpass',q:5,at:.07,dur:.03,vol:.16})},
 laser({noise,tone},v){tone({f:310*v,to:350*v,type:'sawtooth',dur:.42,vol:.1,cut:1100,wobble:[24,12]});noise({f:2600*v,to:1500*v,pass:'bandpass',q:3,dur:.3,vol:.17,rise:.03})},
 frost({noise,tone},v){noise({f:4600,pass:'highpass',dur:.07,vol:.2});[2350,3150,4050].forEach((f,i)=>tone({f:f*v,to:f*v*.9,at:i*.028,dur:.13,vol:.075}));tone({f:260*v,to:120*v,type:'triangle',dur:.07,vol:.22})},
 holy({noise,tone},v){[1047,1568,2093].forEach((f,i)=>tone({f:f*v,at:i*.012,dur:.3-i*.05,vol:.1-i*.02}));noise({f:4200,pass:'highpass',dur:.05,vol:.12});tone({f:300*v,to:130*v,type:'triangle',dur:.08,vol:.24})},
 dark({noise,tone},v){tone({f:230*v,to:72*v,type:'sawtooth',dur:.26,vol:.26,cut:650,wobble:[14,18]});noise({f:520*v,to:150*v,dur:.2,vol:.34})},
 arcane({noise,tone},v){tone({f:920*v,to:310*v,dur:.15,vol:.2});tone({f:1500*v,to:760*v,type:'triangle',dur:.11,vol:.11});noise({f:2400*v,to:900*v,pass:'bandpass',q:2,dur:.07,vol:.22})},
 relic({noise,tone},v){[880,1320,1760].forEach((f,i)=>tone({f:f*v,to:f*v*.78,at:i*.015,dur:.28-i*.05,vol:.12-i*.02}));tone({f:190*v,to:58*v,dur:.22,vol:.42});noise({f:3200*v,to:600*v,pass:'bandpass',q:2.2,dur:.16,vol:.22})},
 volt({noise,tone},v){noise({f:3000,pass:'highpass',dur:.09,vol:.32});tone({f:1700*v,to:110,type:'sawtooth',dur:.13,vol:.2,cut:3200});for(let i=0;i<3;i++)noise({f:(5200-i*900)*v,pass:'bandpass',q:4,at:.06+i*.035,dur:.025,vol:.24})},
 spark(kit,v){WEAPON_SOUNDS.volt(kit,v*.85)}
};
// 쏘는 소리. 맞는 소리보다 작음. 적지 않은 무기는 소리 없이 날아감
const SHOT_SOUNDS={
 arrow({noise,tone},v){tone({f:350*v,to:165*v,type:'triangle',dur:.09,vol:.26});noise({f:2400*v,to:4300*v,pass:'bandpass',q:2,dur:.08,vol:.15})},
 rock({noise,tone},v){tone({f:135*v,to:68*v,type:'triangle',dur:.15,vol:.42});noise({f:620*v,to:240*v,pass:'bandpass',q:2,dur:.12,vol:.4})},
 shell({noise,tone},v){tone({f:98*v,to:30,dur:.36,vol:.75});noise({f:1700*v,to:130,dur:.28,vol:.6})},
 holy({tone},v){tone({f:720*v,to:1250*v,dur:.13,vol:.13})},
 dark({tone},v){tone({f:150*v,to:250*v,type:'sawtooth',dur:.13,vol:.16,cut:800})},
 arcane({tone},v){tone({f:520*v,to:1050*v,type:'triangle',dur:.11,vol:.15})},
 relic({tone,noise},v){tone({f:420*v,to:1180*v,type:'triangle',dur:.18,vol:.18});tone({f:840*v,to:1680*v,at:.01,dur:.16,vol:.09});noise({f:2600*v,to:5200*v,pass:'bandpass',q:3,dur:.12,vol:.12})},
 frost({noise},v){noise({f:3000*v,to:5600*v,pass:'bandpass',q:3,dur:.12,vol:.17})},
 fire({noise},v){noise({f:480*v,to:1700*v,dur:.15,vol:.26,rise:.03})},
 volt({noise,tone},v){noise({f:4200,pass:'highpass',dur:.06,vol:.18});tone({f:95*v,type:'square',dur:.1,vol:.08,cut:1200})}
};
const MATTER_SOUNDS={
 metal({tone,noise},v){[2150,3240,4710].forEach((f,i)=>tone({f:f*v,dur:.24-i*.06,vol:.095-i*.022,rise:.002}));noise({f:5200,pass:'highpass',dur:.03,vol:.24});tone({f:190*v,to:85*v,dur:.08,vol:.3})},
 stone({tone,noise},v){noise({f:1500*v,to:260*v,dur:.12,vol:.5});tone({f:150*v,to:66*v,dur:.12,vol:.4});noise({f:2300*v,pass:'bandpass',q:5,at:.05,dur:.035,vol:.2})},
 wood({tone,noise},v){tone({f:330*v,to:175*v,type:'triangle',dur:.09,vol:.42});noise({f:950*v,pass:'bandpass',q:3,dur:.06,vol:.5});noise({f:2600*v,pass:'bandpass',q:6,at:.035,dur:.025,vol:.22})},
 bone({tone},v){tone({f:980*v,to:640*v,type:'triangle',dur:.045,vol:.3});tone({f:1350*v,to:850*v,type:'triangle',at:.04,dur:.04,vol:.18})},
 ward({tone,noise},v){[1320,1985].forEach(f=>tone({f:f*v,to:f*v*.92,dur:.3,vol:.1}));noise({f:3600,pass:'bandpass',q:4,dur:.06,vol:.2})},
 soft({tone,noise},v){tone({f:140*v,to:56*v,dur:.11,vol:.5});noise({f:850*v,to:210*v,dur:.09,vol:.5})}
};
// 타격 한 번의 소리를 만듦
function hitSound(kit,f,v){
 const{tone,noise}=kit;if(f.res=='miss'){noise({f:1900*v,to:650*v,pass:'bandpass',q:1.4,dur:.15,vol:.5,rise:.04});return}
 WEAPON_SOUNDS[f.clash](kit,v);if(f.soft)return;if(f.clash!='blast'&&f.clash!='laser')(MATTER_SOUNDS[has(MATTER_SOUNDS,f.mat)?f.mat:'soft'])(kit,v);
 if(f.res=='hard'||f.res=='crit')tone({f:105,to:40,dur:.2,vol:f.res=='crit'?.7:.45});
 if(f.res=='crit'){noise({f:3400,to:700,dur:.16,vol:.32});[1760,2640].forEach(q=>tone({f:q,at:.01,dur:.32,vol:.06}))}
 if(f.dead){noise({f:380,to:90,at:.07,dur:.22,vol:.5});tone({f:85,to:38,at:.07,dur:.2,vol:.45})} // 쓰러지는 소리
}
// 처음 부를 때만 true
function firstTime(key){if(struck.has(key))return false;struck.add(key);if(struck.size>1500)struck.delete(struck.values().next().value);return true}
const canHear=()=>soundOn&&audio&&audio.state=='running',farOff=()=>Math.min(1,Math.sqrt(WIDE?zoom:1)); // farOff: 지도를 멀리서 보면 작게
const SHOT_VOL=.5,SHOT_GAP=.05,SHOT_MAX=5;let shotLast=-9,shotLive=0,softLast=-9;
function playShot(f){
 if(!f.id||!firstTime('s'+f.id)||!canHear()||!has(SHOT_SOUNDS,f.clash)||fxAge(f)>f.full*.6)return;
 const now=audio.currentTime;if(now-shotLast<SHOT_GAP||shotLive>=SHOT_MAX)return;
 const out=soundAt(f.tx,f.ty,SHOT_VOL*Math.min(1.25,.55+f.w*.45)*farOff()/(1+shotLive*.15));if(!out)return;
 shotLast=now;SHOT_SOUNDS[f.clash](soundKit(audio,out.to,now+.005),(.92+Math.random()*.16)/Math.sqrt(f.w));shotLive++;setTimeout(()=>{shotLive--;out.end()},450);
}
function playHit(f){
 if(!f.id||!firstTime(f.id))return;
 if(!canHear()||!has(WEAPON_SOUNDS,f.clash)||f.life<f.full*.15)return;
 const now=audio.currentTime;if(f.soft){if(now-softLast<.15||hitLive>=4)return;softLast=now} // 이어지는 약한 피해는 한가할 때만 가끔
 const loud=f.dead||f.res=='crit'||f.clash=='blast'; // 치명타와 처치, 폭발은 붐벼도 자리를 조금 더 줌
 const at=loud?now:Math.max(now,hitLast+HIT_GAP);if(at-now>HIT_LATE||hitLive>=HIT_MAX+(loud?4:0))return; // 같은 순간의 타격은 조금씩 어긋나게 이어서 냄
 const out=soundAt(f.x,f.y,HIT_VOL*(f.res=='miss'?.7:f.soft?.3:1)*Math.min(1.25,.55+f.w*.45)*farOff()/(1+hitLive*.12));if(!out)return; // 여럿이 싸우거나 지도를 멀리서 보면 하나하나는 작게
 hitLast=Math.max(hitLast,at);hitSound(soundKit(audio,out.to,at+.005),f,(.9+Math.random()*.2)/Math.sqrt(f.w));
 hitLive++;setTimeout(()=>{hitLive--;out.end()},f.clash=='blast'?650:540);
}
