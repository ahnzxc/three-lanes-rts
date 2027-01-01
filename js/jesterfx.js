if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 왕국의 궁정 광대의 모형, 춤, '조롱의 거울'의 이펙트와 소리, 재사용 대기 표시. 규칙은 jester.js. 모양일 뿐이고 판정에는 영향이 없음

// 파랑과 금색이 반반인 광대 옷, 끝마다 방울이 달린 세 갈래 뿔 모자, 톱니 모양의 목깃. 오른손에는 손거울, 왼손에는 방울 막대. 두 팔을 따로 흔들 수 있게 왼팔(ward)은 몸과 따로 만듦
const JEST_B='#3f74e0',JEST_BD='#274a9c',JEST_G='#f5c542',JEST_W='#f4f1ff';
const jestHorn=(col,pts)=>[...pts.slice(1).map((p,i)=>limb(col,...pts[i],...p,.2-.045*i,.155-.045*i)),[ball(.1),GOLD_C,...pts.at(-1)],...noInk([[ball(.035),'#fffbe0',pts.at(-1)[0]-.03,pts.at(-1)[1]+.04,pts.at(-1)[2]+.08]])];
unitParts.jester=COL.map(c=>({
 body:sculpt([[new T.CylinderGeometry(.27,.47,.66,14,1,false,0,Math.PI),JEST_B,0,.64],[new T.CylinderGeometry(.27,.47,.66,14,1,false,Math.PI,Math.PI),JEST_G,0,.64],
  ...[...Array(8)].flatMap((_,i)=>{const a=(i+.5)*TAU/8,x=Math.sin(a)*.44,z=Math.cos(a)*.44;return[[cone(.13,.24,4),i%2?JEST_BD:c,x,.25,z,Math.PI],[ball(.05),GOLD_C,x*1.05,.13,z*1.05]]}),
  ...belt(.38,.6,JEST_BD),...noInk([.47,.78].map(y=>[plate(JEST_W,[[0,-.085],[.06,0],[0,.085],[-.06,0]],.03,0,y,.37+(.78-y)*.28)][0])),
  ...[...Array(9)].flatMap((_,i)=>{const a=i*TAU/9;return[[cone(.12,.27,4),i%2?JEST_W:c,Math.sin(a)*.34,.94,Math.cos(a)*.3,Math.cos(a)*1.95,-Math.sin(a)*1.95]]}),
  [ball(.43),SKIN,0,1.33],...gaze(1.35,.4,'#274a9c',.25),...noInk([...both(s=>[[ball(.075).scale(1,.8,.4),'#ff6f7d',s*.25,1.21,.34]]),[new T.TorusGeometry(.12,.024,5,12,Math.PI).rotateZ(Math.PI),'#a8483e',0,1.22,.405]]),[ball(.065),'#ff6f7d',0,1.28,.44],
  dome(JEST_BD,.47,1.45,1.38,-.03),[new T.TorusGeometry(.445,.06,8,22).rotateX(Math.PI/2),c,0,1.49,-.02],
  ...jestHorn(JEST_B,[[-.2,1.66,-.02],[-.52,1.98,0],[-.84,1.9,.03],[-.95,1.6,.06]]),...jestHorn(JEST_G,[[.2,1.66,-.02],[.52,1.98,0],[.84,1.9,.03],[.95,1.6,.06]]),...jestHorn(c,[[0,1.72,-.1],[0,2.08,-.3],[.02,2.02,-.62],[.04,1.74,-.78]])]),
 leg:sculpt([[box(.17,.28,.2),JEST_W,0,-.08],[box(.2,.13,.3),JEST_BD,0,-.27,.05],limb(JEST_BD,0,-.27,.18,0,-.14,.36,.08,.035),[ball(.055),GOLD_C,0,-.1,.38]]),
 arm:sculpt([limb(JEST_G,0,0,0,-.3,-.18,.1,.12,.13),[cyl(.15,.15,.06,10),JEST_W,-.31,-.19,.1],[ball(.11),SKIN,-.37,-.22,.14],limb(GOLD_C,-.37,-.3,.14,-.37,.1,.14,.035),[new T.TorusGeometry(.2,.05,8,18).scale(1,1.2,1),GOLD_C,-.37,.34,.14],...noInk([[cyl(.19,.19,.04,18).scale(1,1,1.2),'#bfe9ff',-.37,.34,.14,Math.PI/2],[box(.05,.24,.05),'#ffffff',-.42,.37,.155,0,-.5]])]),
 ward:(()=>{const g=new T.Group(),a=sculpt([limb(JEST_B,0,0,0,.3,-.18,.1,.12,.13),[cyl(.15,.15,.06,10),JEST_W,.31,-.19,.1],[ball(.11),SKIN,.37,-.22,.14],limb(JEST_BD,.37,-.34,.14,.37,.1,.14,.035),[ball(.13),c,.37,.2,.14],...both(s=>[[ball(.065),GOLD_C,.37+s*.17,.26,.14]]),[ball(.065),GOLD_C,.37,.4,.14]]);a.position.set(.3,.9,0);g.add(a);return g})()
}));
FRAMES.jester={legX:.18,legY:.36,armX:-.3,armY:.9,armZ:0};Object.assign(HEAD,{jester:2.8});

const mockOf=u=>S.fx.find(f=>f.rite=='mocked'&&f.by===u.id);
// 멈춰 서면 몸을 좌우로 흔들고, 두 팔을 번갈아 들고, 한 발씩 차며 폴짝거림. 거울을 쓰는 동안에는 손거울을 적에게 내밂
function poseJester(u,m,arm,body,l,r,now){
 const left=m.userData.ward?.children[0],t=now*.42+u.id%7,f=mockOf(u),busy=stopped(u);if(!left)return;
 arm.rotation.set(0,0,0);left.rotation.set(0,0,0);body.rotation.set(0,0,0);
 if(busy)return;
 if(u.halt||f){
  const s=Math.sin(t),c=Math.cos(t),hop=Math.abs(Math.sin(t))*.16;
  m.position.y+=hop*unitSize();body.rotation.z=s*.2;body.rotation.y=c*.38;
  arm.rotation.z=-.75-.65*s;arm.rotation.x=-.25*c;left.rotation.z=.75-.65*s;left.rotation.x=.25*c;
  l.rotation.x=Math.max(0,s)*-.95;r.rotation.x=Math.max(0,-s)*-.95;
 }else{const s=Math.sin(now*.9);arm.rotation.z=-.3;left.rotation.z=.3;arm.rotation.x=s*.45;left.rotation.x=-s*.45;body.rotation.z=s*.07}
 if(f){const k=clamp01(1-f.life/f.full),q=Math.sin(clamp01(k*1.5)*Math.PI);arm.rotation.set(-1.25*q+arm.rotation.x*(1-q),.5*q,arm.rotation.z*(1-q)-.35*q);body.rotation.x=.2*q}
}

// 화면 가운데가 p인 큰 손거울. s: 크기(화면 픽셀)
function mirrorGlass(p,s,rot,rim,glass){
 const at=(x,y)=>({x:p.x+(x*Math.cos(rot)-y*Math.sin(rot))*s,y:p.y+(x*Math.sin(rot)+y*Math.cos(rot))*s}),oval=(a,b,y=0)=>[...Array(20)].map((_,i)=>at(Math.cos(i*TAU/20)*a,y+Math.sin(i*TAU/20)*b));
 path([at(-.13,.95),at(.13,.95),at(.1,1.75),at(-.1,1.75)],rim,'#5a3a10',1);path(oval(.86,1.06),rim,'#5a3a10',1.2);path(oval(.66,.86),glass);
 path([at(-.4,-.3),at(.02,-.72),at(.2,-.6),at(-.34,.1)],'#ffffffcc');path([at(.02,.42),at(.42,-.06),at(.46,.1),at(.14,.52)],'#ffffff88');
}
// 두 곳 사이를 휘어 지나가는 빛의 띠. q0~q1: 지금 보이는 구간
function mirrorBand(a,b,bend,q0,q1,w,col,core){
 if(q1<=q0)return;const h=t=>18+Math.sin(t*Math.PI)*bend,pts=[];for(let i=0;i<=16;i++){const t=q0+(q1-q0)*i/16;pts.push(up(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,h(t)))}
 taper(pts,t=>w*Math.sin(Math.min(1,t*1.15+.05)*Math.PI*.9)**.7,col);taper(pts,t=>w*.42*Math.sin(Math.min(1,t*1.1+.05)*Math.PI*.9)**.7,core);return pts.at(-1);
}
// 조롱의 거울: 적의 스킬이 거울로 빨려 들어왔다가, 반사면 그 적에게, 복제면 아군에게 뻗어 나감. (tx,ty): 스킬을 쓴 적, (ax,ay): 복제를 받은 아군(광대 자신이면 없음)
RITE_FX.mocked=(f,k)=>{
 const foe={x:f.tx,y:f.ty},me={x:f.x,y:f.y},to=f.ax!==undefined?{x:f.ax,y:f.ay}:f.good?null:foe,c=up(f.x,f.y,78),pop=easeOut(k*6)*(1-easeOut((k-.72)*3.6)),rgb=f.good?'150,255,190':'255,120,200',ray=f.good?'#8dffb8':'#ff8ad0';
 fade(1);ring(f.x,f.y,f.r*(.6+.5*easeOut(k*2)),`rgba(${rgb},${(1-k).toFixed(2)})`,`rgba(${rgb},${((1-k)*.25).toFixed(2)})`);
 const a=clamp01(k/.3);fade(k<.42?1:0);const in1=mirrorBand(foe,me,26,clamp01(a*1.5-.75),Math.min(1,a*1.25),11,'#6fb4ffcc','#f2f9ff');if(in1&&k<.3)glow(in1,13,'190,225,255',.9); // 적의 스킬이 빨려 들어옴
 const b=clamp01((k-.28)/.4);
 if(b>0&&to){fade(1-clamp01((k-.72)/.28));const e=mirrorBand(me,to,44,clamp01(b*1.7-.7),Math.min(1,b*1.25),f.good?13:16,ray+'dd','#ffffff');if(e&&b<1)glow(e,18,rgb,.95);
  for(let i=0;i<4;i++){const q=b*1.25-i*.13;if(q<=0||q>=1)continue;const p=up(me.x+(to.x-me.x)*q,me.y+(to.y-me.y)*q,18+Math.sin(q*Math.PI)*44);fade((1-k)*1.3);chip(p,8-i,q*9+i,i%2?'#ffffff':ray)}} // 거울 조각
 const hit=clamp01((k-.56)/.44);if(hit>0){const o=to||me;fade((1-hit)*1.5);ring(o.x,o.y,10+22*easeOut(hit*1.6),ray);glow(up(o.x,o.y,20),30*(1-hit*.5),rgb,.9);
  for(let i=0;i<10;i++){const an=i*2.4,d=(6+(i%3+1)*9)*easeOut(hit*1.5);chip(up(o.x+Math.cos(an)*d,o.y+Math.sin(an)*d,20+(f.good?hit*26:Math.sin(hit*Math.PI)*22)),4.5*(1-hit*.6),an+hit*6,i%3?ray:'#ffffff')}}
 if(pop>0){fade(1);glow(c,26*pop,rgb,.6);mirrorGlass(c,12*fxPx*pop,Math.sin(k*14)*.14,'#f2c14e',k<.3?'#a9d8ff':f.good?'#b6ffd0':'#ffc0e6')}
};
RITE_SOUNDS.mocked=(s,r,f)=>{const{tone,noise}=s;[1319,1760,2349].forEach((v,i)=>tone({f:v,at:i*.05*r,dur:.25,vol:.07}));noise({f:5200,to:2600,pass:'bandpass',q:4,dur:.22*r,vol:.1});const at=.32*r;
 if(f.good)[784,988,1175,1568].forEach((v,i)=>tone({f:v,at:at+i*.05*r,dur:.4,vol:.08}));else{tone({f:1400,to:300,at,dur:.28,vol:.16});[622,523,415].forEach((v,i)=>tone({f:v,type:'triangle',at:at+.05+i*.09*r,dur:.16,vol:.13}))} // 반사는 비웃는 가락
 for(let i=0;i<4;i++)tone({f:3100+i%2*500,at:at+.1+i*.06,dur:.12,vol:.03})};

// 거울에서 나타난 시전자의 환영상: 반투명한 모형이 커지며 나타나 스킬을 쓰고 사라짐
function drawImages(now,vis){
 for(const u of S.images){
  if(u.side&&!vis(u))continue;
  const m=model(u.id,()=>make(u.kind,u.side,true),u.x,u.y),age=u.full-u.life,k=Math.min(1,age<0?1:.35+age*5,u.life*5),d=m.userData;sizeUnit(m,u.kind,u.side,u);m.scale.multiplyScalar(Math.max(.05,k));faceTo(m,u.x,u.y,u.face.x,u.face.y);
  if(d.arm&&d.body){const q=Math.sin(clamp01(age*2.2)*Math.PI);d.arm.rotation.x=.2+q*1.5;d.body.rotation.x=q*.25}
  ring(u.x,u.y,u.r+10+2*Math.sin(now*.5),'#ff8ad0','#ff8ad033');
  if(u.breath>0)drawBreath(u,now);if(u.light>0)drawRadiance(u,now);
 }
}
// 발밑의 원형 게이지(재사용 대기가 차오름)와 머리 위의 작은 거울(대기 중에는 어둡고 남은 초가 보임)
function drawJester(vis){
 g.save();
 for(const u of S.units){if(u.hp<=0||u.side&&!vis(u))continue;
  if(u.mirAura>0){fade(1);ring(u.x,u.y,u.r+12,'#ffe08a','#ffd65a38')}
  if(u.kind!='jester'||u.phantom)continue;
  setFxPx(u);const left=u.mirrorCd||0,k=clamp01(1-left/UNITS.jester.jest.rest),R=u.r+9,ready=left<=0,w=WIDE?3.2:2,arc=(q,col,lw)=>{const n=Math.max(2,Math.ceil(40*q));g.beginPath();for(let i=0;i<=n;i++){const a=-Math.PI/2+TAU*q*i/n,p=scr(u.x+Math.cos(a)*R,u.y+Math.sin(a)*R,.1);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.strokeStyle=col;g.lineWidth=lw;g.stroke()};
  fade(1);g.lineCap='round';arc(1,'#10151daa',w+2);arc(k,ready?'#ffe08a':'#6fa4ff',w);
  if(mockOf(u))continue; // 거울을 쓰는 동안에는 큰 거울이 대신 보임
  const p=scr(u.x,u.y,headOf(u)),s=(WIDE?5:4)*mk;p.y-=(WIDE?9:7)*mk;fade(ready?1:.45);mirrorGlass(p,s,.25,ready?'#f2c14e':'#7c8596',ready?'#c4ecff':'#4a5568');
  if(!ready){fade(1);const t=String(Math.ceil(left));g.font='bold '+(WIDE?13:9)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,p.y);g.fillStyle='#fff';g.fillText(t,p.x,p.y)}}
 g.restore();g.globalAlpha=1;
}
