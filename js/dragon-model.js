if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 용의 모형. 중립 드래곤, 맹약의 용(진영 색 날개), 용의 숨결로 날아가는 용이 함께 씀. 모양일 뿐이고 판정에는 영향이 없음
// 목과 머리, 턱, 두 날개, 꼬리 세 마디, 네 다리를 따로 만들어 poseDragon이 움직임
const DRAGON_SIZE=.8,WYRM_SIZE=.62;
const DRAGON_SKIN={wild:{b:'#4b3185',d:'#2e1d57',g:'#e8b95a',w:'#a8327e',h:'#f1e6cc'},0:{b:'#3d4a63',d:'#252d40',g:'#f0c765',w:COL[0],h:'#f1e6cc'},1:{b:'#5a3a40',d:'#382329',g:'#f0c765',w:COL[1],h:'#f1e6cc'}}; // b 몸, d 등과 발, g 배, w 날개 막, h 뿔
const dragonKits={};
function dragonKit(key){
 if(dragonKits[key])return dragonKits[key];
 const{b,d,g:gold,w,h}=DRAGON_SKIN[key],thorn=(x,y,z,s,rx=-.5)=>[cone(.1*s,.42*s,4),h,x,y,z,rx];
 // 몸통: 둥근 가슴과 잘록한 허리, 배의 금빛 비늘판, 등을 따라 난 가시
 const core=sculpt([[ball(.6).scale(1,1,1.1),b,0,1.12,.4],[ball(.52).scale(1,.92,1.35),b,0,1,-.3],[ball(.4).scale(1.05,1,1),b,0,.98,-.85],
  [box(.5,.1,1.5),d,0,1.6,-.15],...[.75,.45,.12,-.2,-.52,-.84].map((z,i)=>thorn(0,1.72-Math.abs(z-.35)*.22,z,1.15-i*.08)),
  ...noInk([.92,.7,.42,.1,-.22,-.54].map((z,i)=>[box(.62-i*.05,.16,.26),gold,0,.92-i*.075-(i?.05:-.12),z,i<2?-.7+i*.4:0])),
  ...both(s=>[[ball(.3).scale(.8,1.1,1),d,s*.5,1.12,.45],[ball(.36).scale(.75,1.1,1.1),d,s*.44,.98,-.72],[cone(.09,.34,5),h,s*.68,1.35,.42,0,-s*.9]])]);
 // 목: 세 마디로 휘어 오르고, 앞쪽에 금빛 판, 뒤쪽에 갈기 가시
 const neck=sculpt([limb(b,0,-.1,-.1,0,.5,.32,.37,.29),limb(b,0,.45,.3,0,1,.42,.29,.23),limb(b,0,.95,.41,0,1.42,.6,.23,.21),[ball(.29),b,0,.48,.31],[ball(.23),b,0,.98,.42],
  ...noInk([[.12,.45,-.5],[.36,.57,-.5],[.62,.62,-.2],[.86,.645,-.2],[1.1,.68,-.35]].map(([y,z,r],i)=>[box(.36-i*.035,.17,.12),gold,0,y,z-.04,r])),
  ...[[.3,-.12],[.62,.06],[.94,.14],[1.24,.28]].map(([y,z],i)=>thorn(0,y,z-.02,1-i*.08,-1.05)),
  // 머리: 각진 두개골, 긴 주둥이, 치켜 올라간 눈썹뼈, 뒤로 휘어진 큰 뿔 한 쌍과 작은 뿔
  [box(.54,.42,.56),b,0,1.56,.78],[box(.4,.27,.62),b,0,1.52,1.26,.08],[box(.28,.12,.24),d,0,1.63,1.46,.08],[box(.2,.1,.75),d,0,1.76,.95,.12],
  ...both(s=>[[box(.13,.12,.4),d,s*.24,1.75,.95,.15,-s*.25],limb(h,s*.19,1.72,.6,s*.36,2.02,.24,.115,.095),limb(h,s*.36,2.02,.24,s*.42,2.2,-.18,.095,.065),limb(h,s*.42,2.2,-.18,s*.33,2.46,-.5,.065,.01),
   limb(h,s*.3,1.5,.62,s*.52,1.56,.3,.075,.01),limb(h,s*.27,1.38,.68,s*.44,1.28,.4,.06,.01),
   ...noInk([[ball(.075).scale(.6,.9,1.25),'#ffd23a',s*.255,1.62,1.01],[box(.03,.11,.045),'#2a0d12',s*.302,1.62,1.04],[ball(.035),'#160d20',s*.1,1.66,1.57],...[1.12,1.28,1.44].map((z,i)=>[cone(.035,.15,4),'#fff8e6',s*(.18-i*.012),1.34,z,Math.PI])])])]);
 const jaw=sculpt([[box(.34,.11,.68),b,0,-.05,.36],[box(.2,.05,.5),'#c23a40',0,.02,.36],[cone(.08,.26,4),h,0,-.16,.58,Math.PI-.4],...noInk(both(s=>[.34,.5,.64].map(z=>[cone(.03,.13,4),'#fff8e6',s*.13,.05,z])))]);
 const wing=s=>sculpt([...batWing(s,w,d,2.05,0,0,0),limb(d,0,-.05,.02,s*.95,1.3,.14,.13,.1),limb(d,s*.93,1.27,.13,s*2.55,1.52,.13,.1,.035),[ball(.14),d,s*.93,1.3,.13]]);
 const tail1=sculpt([limb(b,0,0,.1,0,-.24,-.78,.36,.25),thorn(0,.3,-.2,.9,-.7),thorn(0,.14,-.58,.8,-.7)]),tail2=sculpt([[ball(.25),b,0,0,0],limb(b,0,0,0,0,-.16,-.78,.25,.15),thorn(0,.2,-.25,.7,-.8),thorn(0,.08,-.6,.6,-.8)]);
 const tail3=sculpt([[ball(.15),b,0,0,0],limb(b,0,0,0,0,.14,-.66,.15,.07),plate(w,[[0,.62],[.3,.1],[.1,.16],[0,-.12],[-.1,.16],[-.3,.1]],.09,0,.14,-.62,-Math.PI/2-.2),[cone(.06,.3,4),h,0,.3,-1.12,-Math.PI/2-.2]]);
 // 다리의 가운데는 어깨나 엉덩이. 발톱 셋
 const leg=(k)=>sculpt([limb(b,0,0,0,0,-.42,k*.16,.2*(k>0?1:1.2),.15),limb(d,0,-.42,k*.16,0,-.8,-k*.02,.14,.11),[box(.3,.14,.36),d,0,-.86,.08],...[-.1,0,.1].map(x=>[cone(.05,.2,4),h,x,-.88,.33,Math.PI/2+.25])]);
 return dragonKits[key]={core,neck,jaw,wings:[wing(-1),wing(1)],tail:[tail1,tail2,tail3],fore:leg(1),hind:leg(-1)};
}
const emberMat=new T.MeshBasicMaterial({color:'#ffd22e',transparent:true,opacity:.85,depthWrite:false}),blueEmberMat=new T.MeshBasicMaterial({color:'#3f8dff',transparent:true,opacity:.85,depthWrite:false}),emberG=new T.SphereGeometry(1,14,10);
function makeDragon(side,ghost,kit){
 const k=kit||dragonKit(side??'wild'),g3=new T.Group(),fly=new T.Group(),body=new T.Group(),at=(o,x,y,z,to)=>{const q=new T.Group();q.position.set(x,y,z);q.add(o.clone());to.add(q);return q};
 body.add(k.core.clone());fly.add(body);g3.add(fly);
 const neck=at(k.neck,0,1.3,.72,body),jaw=at(k.jaw,0,1.37,.92,neck),wings=[-1,1].map((s,i)=>at(k.wings[i],s*.34,1.55,.25,body)),t1=at(k.tail[0],0,1,-1.1,body),t2=at(k.tail[1],0,-.24,-.78,t1),t3=at(k.tail[2],0,-.16,-.78,t2);
 const legs=[[-.5,.5],[.5,.5],[-.48,-.75],[.48,-.75]].map(([x,z],i)=>at(i<2?k.fore:k.hind,x,.95,z,fly));
 const ember=new T.Mesh(emberG,blueEmberMat);ember.position.set(0,.62,.5);ember.visible=false;neck.add(ember); // 움직이지 않는 모형(초상화, 대기 중)에서는 보이지 않음. poseDragon이 켬
 if(ghost)asGhost(g3);if(side===0||side===1)blob(g3,side,2.2);
 const none=()=>new T.Group();g3.scale.setScalar(side===undefined?DRAGON_SIZE:WYRM_SIZE);g3.userData={l:none(),r:none(),arm:none(),body,fly,neck,jaw,wings,tail:[t1,t2,t3],legs,ember,side,ghost};return g3;
}
// 잠든 용: poseDragon 뒤에 부름. 몸을 낮추고 목을 땅에 늘어뜨림
function sleepPose(m,now){const{neck,jaw,body,fly,legs,wings,ember}=m.userData,b=Math.sin(now*.12);fly.position.y=-.52+b*.02;body.rotation.x=0;neck.rotation.set(1.3+b*.03,.3,0);jaw.rotation.x=0;ember.visible=false;wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*-.38;w.rotation.y=(i?1:-1)*.85});legs.forEach((l,i)=>l.rotation.x=i<2?-.9:.7)}
// 움직임. o: walk(걷는 정도 -1~1), blow(공격한 직후 1에서 0으로), rage(겁화를 쓰는 정도 0~1), energy(0~1), soar(날고 있는지), fight
function poseDragon(m,now,{walk=0,blow=0,rage=0,energy=0,soar=false,fight=false}={}){
 const{neck,jaw,wings,tail,legs,ember,body,fly}=m.userData,breath=Math.sin(now*.22),flap=soar?Math.sin(now*.95):0;
 fly.position.y=0;body.position.y=soar?0:breath*.02+Math.abs(walk)*.05;fly.rotation.x=soar?.12:0;
 neck.rotation.x=(soar?.75:fight?.1:0)+breath*.035+blow*.3+rage*.16;neck.rotation.y=soar||fight?0:Math.sin(now*.09)*.35;neck.children[0].rotation.x=0;
 jaw.rotation.x=.06+blow*.5+rage*.62+(soar?.55:0);
 wings.forEach((w,i)=>{const s=i?1:-1,up=soar?flap*.62-.25:(fight?.1:-.08)+breath*.05+rage*.32+blow*.12;w.rotation.z=s*up;w.rotation.y=s*(soar?.12:.5-rage*.35-(fight?.12:0));w.rotation.x=soar?-1.05:-.32});
 tail.forEach((t,i)=>{t.rotation.y=Math.sin(now*(fight?.3:.16)-i*.8)*(.16+i*.07);t.rotation.x=soar?-.04:.05-i*.04});
 legs.forEach((l,i)=>l.rotation.x=soar?(i<2?.9:1.1):walk*(i==0||i==3?1:-1)*.5);
 const e=Math.max(energy,rage);ember.visible=e>.12;ember.scale.setScalar((.1+e*.2)*(1+.1*Math.sin(now*1.3))); // 에너지가 찰수록 목 안의 불씨가 커짐
}
