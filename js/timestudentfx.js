if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 시간을 달리는 학생의 모형, 달리는 자세, 이펙트, 소리. 규칙은 timestudent.js. 모양일 뿐이고 판정에는 영향이 없음

// 학회 교복과 짧은 망토, 책가방, 커다란 황동 회중시계, 흰 운동화
const BRASS='#c8943a',BRASS_L='#f0cf7e',COAT='#2f3a63',SKIRT='#4a5688',HAIR_T='#3b2b46',TIME_C='#b98cff';
unitParts[STUDENT]=COL.map(c=>({
 body:sculpt([[cyl(.3,.42,.3,14),SKIRT,0,.48],[cyl(.29,.33,.46,14),COAT,0,.78],[box(.22,.34,.05),'#ffffff',0,.86,.29,-.1],[box(.09,.24,.05),c,0,.8,.33,-.1],...noInk([[box(.04,.04,.03),GOLD_C,.17,.72,.31],[box(.04,.04,.03),GOLD_C,.17,.84,.29]]),
  [new T.ConeGeometry(.52,.36,16,1,true),c,0,1],[cyl(.5,.52,.05,16),GOLD_C,0,.84],[cyl(.2,.25,.1,12),'#ffffff',0,1.14],...sleeves(COAT,{left:[.5,.6,-.12],y:.96}),
  [box(.46,.52,.24),SADDLE,0,.76,-.42],[box(.48,.2,.27),'#a9713f',0,.94,-.43],[box(.1,.12,.05),BRASS_L,0,.84,-.57],[box(.36,.18,.06),'#8a5a33',0,.64,-.56],[box(.3,.06,.18),'#fff6e0',0,1.06,-.42], // 책가방
  [ball(.4),SKIN,0,1.5],...gaze(1.47,.37,HAIR_T,-.12),[ball(.42).scale(1,.86,.95),HAIR_T,0,1.62,-.05],...[-.24,-.06,.13,.28].map((x,i)=>[cone(.11,.28,6),HAIR_T,x,1.67,.31-Math.abs(x)*.35,2.6,x*.9]),[cone(.12,.36,6),HAIR_T,-.1,1.92,-.24,-1,.35],[cone(.1,.32,6),HAIR_T,.14,1.9,-.28,-1.2,-.3],...noInk([[box(.13,.045,.05),'#a8483e',0,1.33,.37]])]),
 leg:sculpt([[box(.17,.2,.19),SKIN,0,-.04],[box(.18,.08,.2),'#ffffff',0,-.14],[box(.23,.15,.38),'#ffffff',0,-.25,.06],[box(.25,.05,.4),c,0,-.32,.06],...noInk([[box(.24,.04,.12),TIME_C,0,-.22,.1]])]),
 arm:sculpt([[ball(.13),SKIN],limb(BRASS,0,.06,0,0,.24,.02,.04),[new T.TorusGeometry(.09,.03,6,14),BRASS_L,0,.3,.02],[cyl(.36,.36,.14,22),BRASS,0,.7,.04,Math.PI/2],[new T.TorusGeometry(.35,.045,8,24),BRASS_L,0,.7,.1],...noInk([[cyl(.3,.3,.02,22),'#fffaf0',0,.7,.12,Math.PI/2],...[0,1,2,3,4,5,6,7].map(i=>{const a=i*TAU/8;return[box(.03,.06,.02),'#4a3a2a',Math.sin(a)*.24,.7+Math.cos(a)*.24,.135,0,-a]}),[box(.035,.2,.02),'#2b2140',0,.79,.14],[box(.15,.035,.02),'#2b2140',.06,.7,.14],[ball(.035),TIME_C,0,.7,.145]])])
}));
TILT.add(STUDENT);Object.assign(HEAD,{[STUDENT]:2.5});
// 보랏빛 탄
WEAPONS.chrono=STUDENT;SHOTS.chrono={rgb:'185,125,255',col:'#c99bff',r:5};WEAPON_SOUNDS.chrono=WEAPON_SOUNDS.arcane;SHOT_SOUNDS.chrono=SHOT_SOUNDS.arcane;
WEAPON_FX.chrono=(p,d,s,k)=>{glow(p,18*s,'185,125,255',.8*(1-k));const e=easeOut(k*3);if(k<.6)starburst(p,(5+12*e)*s*(1-k),6,d-k*2,'#efe0ff');halo(p,(4+14*e)*s,2.2*s*(1-k),'#b98cff');for(let i=0;i<4;i++)dot(off(p,i*1.571-k*3,(7+13*e)*s),2*s*(1-k),i%2?'#ffffff':'#ffd65a')};
// 미리 온 몸은 윤곽이 옅은 보랏빛
const timeInk=ink.clone();timeInk.color.set(0xb79cff);
function poseStudent(u,m,body,l,r,walk){
 const on=!!u.borrowed;if(!!m.userData.late!==on){m.userData.late=on;m.traverse(o=>{if(o.isMesh&&o.material===(on?ink:timeInk))o.material=on?timeInk:ink})}
 body.rotation.x=walk?.34:.04;if(walk){l.rotation.x*=1.5;r.rotation.x*=1.5}
}
// 빚이 있어 다음 턴을 쉬는 배치 유닛은 더 흐리게
const debtMat=inFront(ghostMat.clone());debtMat.opacity=.3;
// 거꾸로 도는 시계 (땅에 서 있는 둥근 판)
function clockFace(p,R,spin,a){
 g.save();fade(a);glow(p,R*1.7/fxPx,'185,140,255',.55);g.lineWidth=Math.max(1.5,R*.13);g.strokeStyle='#c8943a';g.fillStyle='#fffaf0e6';g.beginPath();g.arc(p.x,p.y,R,0,7);g.fill();g.stroke();
 g.strokeStyle='#4a3a2a';g.lineWidth=Math.max(1,R*.06);for(let i=0;i<12;i++){const b=i*TAU/12,q=i%3?.84:.74;g.beginPath();g.moveTo(p.x+Math.cos(b)*R*q,p.y+Math.sin(b)*R*q);g.lineTo(p.x+Math.cos(b)*R*.92,p.y+Math.sin(b)*R*.92);g.stroke()}
 const hand=(b,n,w,col)=>path([[n,0],[0,w],[-n*.18,0],[0,-w]].map(([x,y])=>({x:p.x+(x*Math.cos(b)-y*Math.sin(b))*R,y:p.y+(x*Math.sin(b)+y*Math.cos(b))*R})),col);
 hand(-spin/12-1,.48,.09,'#2b2140');hand(-spin-1.57,.76,.07,'#7a4fd0');dot(p,R*.09/fxPx,'#7a4fd0');g.restore();
}
RITE_FX.late=(f,k)=>{
 const o=easeOut(k*3),a=clamp01((1-k)*2),p=up(f.x,f.y,40+14*k);ring(f.x,f.y,f.r*(1.3-.7*o),'#d9b8ff','#8f5fe822');
 for(let i=0;i<10;i++){const q=(1-k*1.4+i*.1)%1;if(q<0)continue;const b=i*TAU/10-k*5,d=f.r*(1.4*q+.2);fade(a*.8);dot(up(f.x+Math.cos(b)*d,f.y+Math.sin(b)*d,8+22*(1-q)),2.4,i%2?'#d9b8ff':'#ffe08a')}
 clockFace(p,19*fxPx*(.6+.4*o),k*16,a);
};
RITE_SOUNDS.late=({tone,noise})=>{[1180,990,830,700].forEach((f,i)=>tone({f,to:f*.96,at:i*.07,dur:.08,vol:.12}));tone({f:280,to:1100,dur:.42,vol:.16,rise:.3});noise({f:600,to:3200,pass:'bandpass',q:2,dur:.4,vol:.14,rise:.3});[1568,2093].forEach((f,i)=>tone({f,at:.42+i*.07,dur:.3,vol:.08}))};
// 가속 오라: 눈금이 도는 시계판 모양의 원. 상대의 것은 보이는 학생만으로 셈
function drawHurry(now,vis){
 const list=hurryCrowd().filter(u=>!u.side||vis(u));if(list.length<2)return;g.save();
 for(const z of hurryRings(list)){setFxPx(z);ring(z.x,z.y,z.r,z.side?'#e59bff':'#c3a2ff',z.side?'#c04de81c':'#8f6bff22');g.strokeStyle=z.side?'#e59bff':'#d9c8ff';g.lineWidth=Math.max(1.2,2*fxPx);fade(.75);
  for(let i=0;i<12;i++){const a=i*TAU/12+now*.03*(1+z.rate*2),p=scr(z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r,.1),q=scr(z.x+Math.cos(a)*z.r*(i%3?.93:.85),z.y+Math.sin(a)*z.r*(i%3?.93:.85),.1);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
  for(const u of S.units)if(u.hurry>0&&u.side===z.side&&(!u.side||vis(u))&&dist(u,z)<=z.r+u.r){fade(.7);ring(u.x,u.y,u.r+6,'#d9c8ff')}}
 g.restore();g.globalAlpha=1;
}
