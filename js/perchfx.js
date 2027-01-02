if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 왕국의 매 홰와 매의 모형, 이펙트, 소리. 규칙은 perch.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 모형 ----
const HAWK_B='#7a5230',HAWK_D='#4f3320',HAWK_L='#a87a4a',HAWK_W='#f3e6ca',BEAK='#ffc83d';
// 날개 한쪽: 어깨(0,0,0)에서 바깥으로 뻗은 뼈대와 부채처럼 펼쳐진 깃. 어깨를 축으로 퍼덕임
const hawkWing=(s,c)=>{
 const q=(len,w,t,x,z,y=0,h=.07)=>[new T.SphereGeometry(.5,9,6).scale(len,h,w).translate(len/2,0,0).rotateY(s>0?t:Math.PI-t),0,s*x,y,z],of=(p,col)=>(p[1]=col,p);
 return sculpt([of(q(.86,.34,.1,0,0,.03,.15),HAWK_B),of(q(.5,.2,-.08,.5,.06,.06,.13),HAWK_L),
  ...[0,1,2,3,4].map(i=>of(q(1.02-i*.05,.2,.16+i*.24,.72-i*.05,-.03-i*.03,-.01*i),i%2?HAWK_B:HAWK_D)), // 날개 끝의 긴 깃
  ...[0,1,2].map(i=>of(q(.62,.26,1.2+i*.14,.5-i*.18,-.06,-.02),i%2?HAWK_L:HAWK_B)),...noInk([of(q(.34,.09,.1,.2,.05,.12,.05),c)])]);
};
unitParts.hawk=COL.map(c=>{
 const body=new T.Group(),none=()=>sculpt(noInk([[ball(.01),HAWK_B,0,1]]));
 body.add(sculpt([[ball(.3).scale(.92,.9,1.55),HAWK_B,0,1,-.04],[ball(.25).scale(.92,.88,1.5),HAWK_W,0,.91,.06],
  [ball(.25).scale(1,.98,1.05),HAWK_B,0,1.2,.46],[ball(.17).scale(1.05,.8,.9),HAWK_W,0,1.1,.58],[cone(.085,.24,7),BEAK,0,1.15,.76,2.05],
  ...both(s=>[[ball(.062),'#1d2433',s*.15,1.25,.62],limb(HAWK_D,s*.06,1.36,.56,s*.22,1.32,.6,.035,.02,6)]), // 부리부리한 눈썹
  [cyl(.245,.265,.1,14),c,0,1.06,.34,1.05],[ball(.05),GOLD_C,0,.92,.5], // 목에 두른 진영 색 띠와 방울
  ...[-2,-1,0,1,2].map(i=>[new T.SphereGeometry(.5,8,6).scale(.17,.06,.74).translate(0,0,-.34).rotateY(-i*.17),i%2?HAWK_L:HAWK_D,i*.03,1,-.4]),
  ...both(s=>[limb(BEAK,s*.13,.8,.02,s*.14,.66,.1,.05,.045,7),...[-1,0,1].map(i=>[cone(.035,.15,5),BEAK,s*.14+i*.05,.62,.17,Math.PI/2+.5]),[cyl(.06,.06,.06,8),c,s*.135,.74,.05]])]));
 for(const s of[-1,1]){const w=new T.Group();w.name=s<0?'wingL':'wingR';w.position.set(s*.2,1.1,.12);w.add(hawkWing(s,c));body.add(w)}
 return{body,leg:none(),arm:none()};
});
Object.assign(HEAD,{hawk:1.9+AIR_H});Object.assign(GOLEM_SIZE,{hawk:1.15});WEAPONS.claw+=' hawk';
// 홰: 가죽을 감은 가로대와 진영 색 깃천
const perchParts=COL.map(c=>sculpt([[cyl(.26,.32,.1,10),'#8d8a80',0,.05],limb(SADDLE_D,0,.05,0,0,1.62,0,.075,.06),limb(SADDLE,-.46,1.66,0,.46,1.66,0,.07),...both(s=>[[ball(.095),GOLD_C,s*.5,1.66]]),[cyl(.095,.095,.34,10),'#c9a06a',0,1.66,0,0,Math.PI/2],
 limb(SADDLE_D,0,1.2,0,-.3,1.62,0,.04),limb(SADDLE_D,0,1.2,0,.3,1.62,0,.04),plate(c,[[-.15,.22],[.15,.22],[.15,-.24],[0,-.12],[-.15,-.24]],.04,0,1.36,.09),...noInk([[box(.1,.1,.03),GOLD_C,0,1.4,.13,0,Math.PI/4]])]));

// ---- 움직임 ----
const hawkWings=m=>m.userData.wings||(m.userData.wings=['wingL','wingR'].map(n=>m.userData.body.getObjectByName(n)));
// fold: 0이면 펼침, 1이면 접고 앉음. beat: 퍼덕임 (-1~1)
function spreadHawk(m,fold,beat){hawkWings(m).forEach((w,i)=>{const s=i?1:-1;w.rotation.set(0,s*1.32*fold,s*(beat*.75+.12)*(1-fold)-s*.32*fold);w.scale.setScalar(1-.3*fold)})}
function poseHawk(u,m,body,now,blow){
 const t=now*1.5+u.id*.7,glide=!u.fighting&&Math.sin(now*.16+u.id)>.55; // 날아가는 동안 가끔 활공
 spreadHawk(m,0,glide?.12:Math.sin(t));body.position.y=glide?0:-Math.sin(t)*.07;body.rotation.set(u.fighting?-.45+blow*.95:.14,0,0);body.position.z=u.fighting?blow*.4:0; // 몸을 세웠다가 발톱으로 내리꽂음
}
// 건물에 단 홰. 매가 준비되어 있으면 가로대에 앉아 있고, 날고 있거나 쓰러졌으면 비어 있음
function drawPerch(t,now){
 if(drag&&drag.moved&&drag.item===t)return;
 const k=buildingSize(t.kind),o=t.perch,x=t.x-54*k,y=t.y+14*k,s=k*(WIDE?.95:.85),m=model('perch'+t.id+t.side,()=>perchParts[t.side].clone(),x,y);m.scale.setScalar(s);m.rotation.y=-.25;
 if(o.out||o.down||t.build)return;
 const b=model('roost'+t.id+t.side,()=>make('hawk',t.side),x,y),{fly,body,l,r,arm}=b.userData,z=s*.72;b.scale.setScalar(z);b.rotation.y=.35+.5*Math.sin(now*.045+t.id);b.position.y=.1+1.72*s-.62*z;fly.position.y=0;
 l.visible=r.visible=arm.visible=false;b.children.forEach(c=>{if(c!==fly)c.visible=false}); // 앉아 있는 동안에는 바닥의 원을 그리지 않음
 spreadHawk(b,1,0);body.rotation.x=-.5+.05*Math.sin(now*.2+t.id);body.position.z=0;
}

// ---- 이펙트 ----
Object.assign(RITE_TIME,{hawkCry:.9,hawkBack:1});
const plume=(f,i,h,d,a,w)=>{const p=up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.8,h),q=up(f.x+Math.cos(a)*(d+9),f.y+Math.sin(a)*(d+9)*.8,h+5*Math.sin(a*3));taper([p,{x:(p.x+q.x)/2,y:(p.y+q.y)/2-2*fxPx},q],v=>w*Math.sin(Math.PI*Math.min(1,v+.12)),i%2?HAWK_L:HAWK_W)};
RITE_FX.hawkCry=(f,k)=>{ // 홰를 박차고 날아오름: 흩어지는 깃과 휘감아 오르는 바람
 const o=easeOut(clamp01(k*2));fade((1-k)*1.3);
 for(const s of[0,Math.PI]){const at=v=>{const a=s+(v+o)*2.6,d=f.r*(.5+.5*v);return up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.8,8+62*v*o)};taper([0,.25,.5,.75,1].map(at),v=>7*Math.sin(v*Math.PI)*(1-k),'#ffffffaa')}
 for(let i=0;i<7;i++)plume(f,i,44+18*Math.sin(i*2.1)-34*k,8+26*o*(.6+.4*Math.sin(i*1.7)),i*.9+k*1.4,4.5);
};
RITE_FX.hawkBack=(f,k)=>{ // 되살아난 매가 홰로 돌아옴
 const o=easeOut(clamp01(k*2));fade((1-k)*1.2);ring(f.x,f.y,f.r*(.6+.5*o),'#ffe9b0','#ffe08a22');glow(up(f.x,f.y,40),30*(1-k*.5),'255,232,170',.6);
 for(let i=0;i<8;i++)plume(f,i,12+58*((k+i/8)%1),f.r*.6*(1-.5*k),i*.8+k*3,4);
};
RITE_SOUNDS.hawkCry=({tone,noise},r=1)=>{tone({f:2700,to:1750,dur:.34*r,vol:.09,wobble:[38,120],rise:.03});tone({f:3300,to:2300,at:.03*r,dur:.24*r,vol:.035});noise({f:700,to:1700,pass:'bandpass',q:1,dur:.22*r,vol:.14,rise:.05})}; // 짧은 울음과 날갯짓
RITE_SOUNDS.hawkBack=({tone,noise},r=1)=>{[1900,2350].forEach((f,i)=>tone({f,to:f*1.12,at:i*.1*r,dur:.09,vol:.055}));noise({f:900,to:500,pass:'bandpass',q:1,dur:.25*r,vol:.08,rise:.06})};
