// 비늘갉이(아랫길의 약한 몬스터)의 모형: 용이 흘린 비늘을 갉아 먹고 사는 뿔 도마뱀. 규칙은 gnawer.js, 시안 페이지(concept/gnawer.html)도 이 파일을 불러옴
// 모형의 앞은 +z. 머리, 턱, 꼬리 세 마디, 네 다리를 따로 만들어 poseGnawer가 움직임
const GNAWER_SIZE=.44,gnawerSize=()=>WIDE?GNAWER_SIZE:.8; // 좁은 화면에서는 유닛처럼 크게
const GNAWER_SKIN={b:'#b09a6e',d:'#77674a',l:'#dccb9f',rock:'#85868a',rock2:'#63656b',moss:'#6f9a45',moss2:'#8bb457',scale:'#7d4fd0',scale2:'#5a35a3',horn:'#e9dfc6',eye:'#ffb52e'};
const gnawerKits={};
// 용의 비늘 한 장: 납작한 네모뿔
const gnawScale=(s,x,y,z,rx=-.6,rz=0,i=0)=>[cone(.2*s,.5*s,4).scale(1,1,.5),i%2?GNAWER_SKIN.scale2:GNAWER_SKIN.scale,x,y,z,rx,rz];
function gnawerKit(key){
 if(gnawerKits[key])return gnawerKits[key];
 const{b,d,l,moss,moss2,horn,eye}=GNAWER_SKIN,tame=key!=='wild',team=tame?COL[key]:null;
 const core=sculpt([[ball(.64).scale(1.12,.74,1.3),b,0,.74,-.05],[ball(.5).scale(1.12,.84,1),b,0,.74,.62],[ball(.5).scale(1.05,.8,1),b,0,.68,-.72],
  ...noInk([[ball(.6).scale(.95,.6,1.45),l,0,.58,0]]),
  // 어깨와 엉덩이의 돌판
  ...both(s=>[[box(.34,.2,.5),d,s*.56,.98,.55,0,-s*.55],[box(.32,.18,.46),d,s*.54,.92,-.62,0,-s*.55],[box(.2,.14,.34),d,s*.72,.72,0,0,-s*.9]]),
  // 이끼 (길들이면 안장 천에 가려지는 등 가운데는 뺌)
  ...noInk([[ball(.2).scale(1.2,.4,1),moss,-.42,1.14,.5],[ball(.15).scale(1.1,.45,1),moss2,.46,1.06,-.58],[ball(.13).scale(1.3,.45,1),moss,-.4,1.02,-.78],...(tame?[]:[[ball(.17).scale(1.2,.4,1.3),moss,.42,1.12,.12],[ball(.12).scale(1.2,.45,1),moss2,-.5,1.1,.1]])]),
  // 등에 박힌 용의 비늘. 길들이면 안장 자리의 비늘이 없음
  ...[[.92,.95],[.6,1.2],[.22,1.45],[-.18,1.4],[-.56,1.15],[-.9,.9]].filter(([z])=>!tame||Math.abs(z)>.5).map(([z,s],i)=>gnawScale(s,0,1.2-Math.abs(z-.1)*.2+s*.08,z,-.5,0,i)),
  ...both(s=>[.42,.02,-.38].filter(z=>!tame||Math.abs(z)>.4).map((z,i)=>gnawScale(.85,s*.33,1.17-Math.abs(z)*.1,z,-.5,-s*.55,i+1))),
  // 길들인 모습: 진영 색 안장 천, 금빛 단, 가죽 끈
  ...(tame?[[new T.CylinderGeometry(.79,.79,.86,18,1,false,-1.25,2.5).rotateX(-Math.PI/2).scale(1,.72,1),team,0,.76,-.02],
   ...both(s=>[[new T.CylinderGeometry(.81,.81,.09,18,1,false,-1.25,2.5).rotateX(-Math.PI/2).scale(1,.72,1),GOLD_C,0,.765,-.02+s*.42]]),
   [box(.46,.14,.5),SADDLE,0,1.36,-.02],[box(.44,.2,.1),SADDLE_D,0,1.46,-.27]]:[])]);
 // 머리: 넓적한 두개골, 뭉툭한 코뿔, 뒤로 뻗은 볏뿔, 갉는 앞니
 const head=sculpt([[ball(.36).scale(1.1,.95,1),b,0,0,-.02],[box(.68,.4,.52),b,0,.04,.26],[box(.52,.27,.44),b,0,0,.62,.1],[box(.36,.1,.6),d,0,.25,.34,.16],
  [cyl(.075,.17,.44,8),horn,0,.33,.66,.35],
  ...both(s=>[[box(.2,.13,.34),d,s*.27,.24,.32,.1,-s*.3],limb(horn,s*.28,.18,.06,s*.46,.34,-.3,.095,.03),limb(horn,s*.34,-.02,.04,s*.56,-.02,-.22,.075,.02),
   ...noInk([[ball(.085).scale(.55,.9,1.15),eye,s*.335,.1,.4],[box(.03,.12,.04),'#22160c',s*.378,.1,.42],[ball(.035),'#2b2822',s*.12,.1,.84],[box(.11,.24,.07),'#fff4d8',s*.065,-.2,.8,-.08]])])]);
 const jaw=sculpt([[box(.46,.12,.6),d,0,-.04,.3],...noInk([[box(.36,.04,.5),'#b2463f',0,.035,.3],...both(s=>[[box(.09,.15,.06),'#fff4d8',s*.055,.07,.56]])])]);
 const tail=[sculpt([limb(b,0,.02,.12,0,-.04,-.6,.36,.27),gnawScale(.85,0,.36,-.12,-.7),gnawScale(.75,0,.28,-.46,-.7,0,1)]),
  sculpt([[ball(.26),b,0,0,0],limb(b,0,0,0,0,-.02,-.6,.27,.19),gnawScale(.65,0,.26,-.2,-.75),gnawScale(.6,0,.2,-.48,-.75,0,1)]),
  sculpt([[ball(.19),b,0,0,0],limb(b,0,0,0,0,.02,-.42,.19,.15),[ball(.3).scale(1.15,.85,1),d,0,.02,-.62],...both(s=>[gnawScale(.75,s*.36,.04,-.62,0,-s*1.45,1)]),gnawScale(.75,0,.3,-.62,0),gnawScale(.75,0,.04,-.97,-1.5,0,1)])];
 // 옆으로 벌어진 짧은 다리. 원점은 어깨와 엉덩이
 const leg=s=>sculpt([limb(b,0,.04,0,s*.24,-.2,.06,.21,.17),limb(d,s*.24,-.2,.06,s*.25,-.5,.04,.15,.14),[box(.32,.13,.36),d,s*.26,-.55,.09],...[-.1,0,.1].map(x=>[cone(.05,.17,4),horn,s*.26+x,-.56,.33,Math.PI/2+.2])]);
 const collar=tame?sculpt([[cyl(.46,.46,.13,16),team,0,0,0,Math.PI/2],...noInk([[ball(.1),GOLD_C,0,-.45,.05]])]):null;
 return gnawerKits[key]={core,head,jaw,tail,legs:[leg(-1),leg(1)],collar};
}
// side가 없으면 야생, 0이나 1이면 그 진영이 길들인 것
function makeGnawer(side,ghost){
 const k=gnawerKit(side??'wild'),g3=new T.Group(),turn=new T.Group(),body=new T.Group(),at=(o,x,y,z,to)=>{const q=new T.Group();q.position.set(x,y,z);q.add(o.clone());to.add(q);return q};
 g3.add(turn);turn.add(body);body.add(k.core.clone());
 const head=at(k.head,0,.82,1.12,body),jaw=at(k.jaw,0,-.17,.16,head);
 if(k.collar){const c=k.collar.clone();c.position.set(0,.78,.98);body.add(c)}
 const t1=at(k.tail[0],0,.68,-1.12,body),t2=at(k.tail[1],0,-.04,-.6,t1),t3=at(k.tail[2],0,-.02,-.6,t2);
 const legs=[[-1,.6],[1,.6],[-1,-.66],[1,-.66]].map(([s,z])=>at(k.legs[s>0?1:0],s*.46,.62,z,turn));
 if(ghost)asGhost(g3,false,ghost=='wait');if(side===0||side===1)blob(g3,side,2);
 const none=()=>new T.Group();g3.scale.setScalar(GNAWER_SIZE);g3.userData={turn,body,head,jaw,tail:[t1,t2,t3],legs,l:none(),r:none(),arm:none(),side,ghost};return g3; // l, r, arm: draw.js의 유닛 그리기가 움직이는 빈 자리
}
// 움직임. now는 초. chew: 비늘 갉기(0~1), walk: 걷기(0~1), bite: 물기의 진행(0~1), sweep: 꼬리 휩쓸기의 진행(0~1), down: 쓰러진 정도(0~1)
function poseGnawer(m,now,{chew=0,walk=0,bite=0,sweep=0,down=0}={}){
 const{turn,body,head,jaw,tail,legs}=m.userData,breath=Math.sin(now*2.2),step=Math.sin(now*8)*walk,nib=Math.sin(now*17)*chew;
 const lunge=bite<.35?-bite/.35*.45:bite<.5?-.45+(bite-.35)/.15*1.45:1-(bite-.5)/.5; // 뒤로 움츠렸다가 앞으로 덥석
 const lift=sweep?Math.sin(Math.min(1,sweep/.3)*Math.PI/2)*(sweep>.8?(1-sweep)/.2:1):0,k=Math.max(0,Math.min(1,(sweep-.3)/.45)),spin=k*k*(3-2*k)*Math.PI*2; // 꼬리를 들었다가 한 바퀴
 const low=spin>0&&k<1?1:0;
 turn.rotation.set(0,spin,down*1.35);turn.position.set(0,down*.42,(bite?lunge:0)*.22);
 body.position.y=breath*.018+Math.abs(step)*.05-chew*.06-low*.06;body.rotation.x=chew*.06-(bite?lunge*.08:0);body.rotation.z=step*.05;
 head.rotation.x=chew*.42+nib*.07+breath*.03+(bite?-lunge*.2:0)-lift*.12+down*.3;head.rotation.y=chew||bite||sweep||down?0:Math.sin(now*.7)*.35*(1-walk);head.position.z=1.12+(bite?lunge*.16:0);
 jaw.rotation.x=.05+chew*(.16+nib*.13)+(bite&&bite<.5?.6*Math.min(1,bite/.3):0)+lift*.3+down*.35;
 tail.forEach((t,i)=>{t.rotation.x=lift*(low?.1:.55)*(i?1:.7)+down*-.05;t.rotation.y=low?-.38:Math.sin(now*1.5-i*.8)*(.13+i*.06)*(1-down)+step*.12});
 legs.forEach((l,i)=>{l.rotation.x=(i==0||i==3?1:-1)*step*.5;l.rotation.z=down*(i%2?.5:-.5)});
}
// 둥지: 돌무더기와 용이 흘린 비늘. 갉던 큰 비늘(prey)은 비늘갉이가 있을 때만 보임
function makeGnawNest(){
 const{rock2:d,rock:b,moss,horn,scale}=GNAWER_SKIN,g=new T.Group(),P=[[cyl(1.75,1.9,.08,26),'#8a6f4c',0,.04]];
 for(let i=0;i<13;i++){const a=.75+i*(TAU-1.5)/12+Math.PI/2,r=1.72+(i%3)*.09,s=.2+(i*7%5)*.045;P.push([box(s*1.7,s*1.35,s*1.4),i%3?b:d,Math.cos(a)*r,s*.55,Math.sin(a)*r,i*.4%.5,i*.7%.6,a]);if(i%4==1)P.push(...noInk([[ball(s*.8).scale(1.1,.4,1),moss,Math.cos(a)*r,s*1.2,Math.sin(a)*r]]))}
 for(const[x,z,s,q]of[[-1.15,.7,.6,1],[1.2,.45,.55,0],[1.05,-.95,.65,1],[-1.25,-.55,.5,0],[.5,1.45,.42,1]])P.push(gnawScale(s,x,.12,z,1.35,x*.6,q));
 P.push(limb(horn,-.95,.12,1.05,-.6,.12,1.35,.05,.04),[ball(.075),horn,-.98,.13,1.02],[ball(.07),horn,-.57,.13,1.38]);g.add(sculpt(P));
 const prey=sculpt([[cone(.42,.95,4).scale(1,1,.35),scale,0,.2,1.98,1.25,.25],...noInk([[box(.2,.1,.2),'#d9c8ff',.16,.33,1.72,.3,.4]])]);g.add(prey);
 g.scale.setScalar(GNAWER_SIZE);g.userData={prey};return g;
}
 // 용의 알: 보물 상자처럼 들고 본부로 돌아가면 길들인 새끼 용이 깨어남. 보랏빛 비늘무늬가 있는 돌빛 알
function makeGnawEgg(){
 const{scale,scale2,moss}=GNAWER_SKIN,pts=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;pts.push(new T.Vector2(Math.sin(a)*.42*(1+.13*Math.cos(a)),-Math.cos(a)*.55))}
 const spots=[];for(let j=0;j<3;j++)for(let i=0;i<5;i++){const y=[-.22,.06,.31][j],a=(i+j*.5)*TAU/5,r=.42*Math.sqrt(Math.max(0,1-(y/.55)**2))*(1-.13*y/.55);spots.push([ball(.115-j*.012).scale(1,1.25,.35),(i+j)%2?scale:scale2,Math.sin(a)*r,y+.55,Math.cos(a)*r,0,0,a])}
 const g=new T.Group();g.add(sculpt([[new T.LatheGeometry(pts,18),'#d8ceb2',0,.55],...noInk([...spots,[ball(.13).scale(1.2,.4,1),moss,.1,1.07,0]])]));return g;
}
// 길들인 새끼 용의 모형: 용의 알이 본부에 도착해 부화하는 아군 유닛 (UNITS.gnawer). 지상 근접 판정 유지, 진영 색 아기 날개·안장 천·목줄
const WHELP_SIZE=.44,whelpSize=()=>WIDE?WHELP_SIZE:.8;
const WHELP_SKIN={0:{b:'#4c5f85',d:'#2f3d59',g:'#f5d278',w:COL[0],h:'#f4ead3',eye:'#ffd84a'},1:{b:'#7c434d',d:'#4d272f',g:'#f5d278',w:COL[1],h:'#f4ead3',eye:'#ffd84a'}};
const whelpKits={};
function whelpKit(side){
 const key=side?1:0;if(whelpKits[key])return whelpKits[key];
 const{b,d,g:gold,w,h,eye}=WHELP_SKIN[key],team=COL[key],thorn=(x,y,z,s,rx=-.5)=>[cone(.08*s,.3*s,4),h,x,y,z,rx];
 // 통통한 아기 용 몸통, 금빛 배 비늘, 작은 등가시, 진영 색 안장 천과 금빛 단
 const core=sculpt([[ball(.56).scale(1.06,.92,1.15),b,0,.84,.2],[ball(.5).scale(1,.88,1.18),b,0,.8,-.42],
  ...noInk([.56,.3,.02,-.26,-.52].map((z,i)=>[box(.52-i*.04,.13,.22),gold,0,.52+Math.abs(z)*.06,z,i<1?-.45:0])),
  ...[.68,-.66].map((z,i)=>thorn(0,1.3-i*.05,z,.95-i*.1)),
  ...both(s=>[[ball(.26).scale(.85,1,1),d,s*.46,.84,.36],[ball(.29).scale(.8,1,1.05),d,s*.42,.78,-.52]]),
  // 진영 색 안장 천과 작은 가죽 안장
  [new T.CylinderGeometry(.61,.61,.72,18,1,false,-1.25,2.5).rotateX(-Math.PI/2).scale(1,.86,1),team,0,.84,-.06],
  ...both(s=>[[new T.CylinderGeometry(.63,.63,.075,18,1,false,-1.25,2.5).rotateX(-Math.PI/2).scale(1,.86,1),GOLD_C,0,.845,-.06+s*.35]]),
  [box(.38,.12,.4),SADDLE,0,1.38,-.06],[box(.36,.16,.09),SADDLE_D,0,1.46,-.26]]);
 // 짧고 앙증맞은 목과 큰 머리, 짧은 뿔, 반짝이는 금빛 눈
 const neck=sculpt([limb(b,0,-.06,-.06,0,.38,.22,.32,.26),limb(b,0,.34,.2,0,.72,.38,.26,.24),[ball(.26),b,0,.36,.21],
  ...noInk([[.12,.32,-.45],[.34,.42,-.35],[.54,.49,-.25]].map(([y,z,r],i)=>[box(.3-i*.025,.14,.1),gold,0,y,z-.02,r])),
  thorn(0,.28,-.06,.85,-1.05),thorn(0,.56,.1,.75,-1.05),
  [ball(.38).scale(1.12,.96,1.06),b,0,.92,.58],[box(.44,.28,.46),b,0,.84,.98,.08],[box(.26,.11,.22),d,0,.95,1.1,.08],[box(.22,.09,.5),d,0,1.16,.68,.1],
  ...both(s=>[[box(.12,.1,.28),d,s*.24,1.12,.72,.12,-s*.22],
   limb(h,s*.18,1.14,.44,s*.34,1.42,.18,.09,.065),limb(h,s*.34,1.42,.18,s*.37,1.56,-.06,.065,.02),
   limb(h,s*.28,.86,.48,s*.46,.92,.26,.06,.018),
   ...noInk([[ball(.095).scale(.62,1,1.18),eye,s*.32,.96,.78],[box(.03,.11,.045),'#221014',s*.375,.96,.81],[ball(.028),'#ffffff',s*.37,1.01,.84],[ball(.032),'#181020',s*.1,.96,1.2],...[.92,1.08].map((z,i)=>[cone(.03,.12,4),'#fff8e6',s*(.16-i*.012),.68,z,Math.PI])])])]);
 const jaw=sculpt([[box(.34,.1,.52),b,0,-.04,.27],...noInk([[box(.22,.04,.4),'#c94246',0,.02,.27],...both(s=>[.26,.4].map(z=>[cone(.026,.1,4),'#fff8e6',s*.12,.04,z]))])]);
 // 아기 박쥐 날개 (진영 색 날개 막)
 const wing=s=>sculpt([...batWing(s,w,d,1.08,0,0,0),limb(d,0,-.04,.02,s*.5,.68,.08,.09,.07),limb(d,s*.48,.66,.08,s*1.32,.8,.08,.07,.025),[ball(.09),d,s*.48,.68,.08]]);
 // 3마디 꼬리와 진영 색 꼬리 지느러미
 const tail=[sculpt([limb(b,0,0,.08,0,-.14,-.56,.28,.2),thorn(0,.22,-.15,.75,-.7),thorn(0,.1,-.42,.65,-.7)]),
  sculpt([[ball(.2),b,0,0,0],limb(b,0,0,0,0,-.08,-.52,.2,.12),thorn(0,.15,-.18,.6,-.75)]),
  sculpt([[ball(.12),b,0,0,0],limb(b,0,0,0,0,.1,-.46,.12,.06),plate(w,[[0,.48],[.24,.08],[.08,.12],[0,-.08],[-.08,.12],[-.24,.08]],.07,0,.1,-.42,-Math.PI/2-.2),[cone(.045,.22,4),h,0,.22,-.8,-Math.PI/2-.2]])];
 // 튼튼한 네 다리와 작은 발톱 셋
 const leg=k=>sculpt([limb(b,0,0,0,0,-.3,k*.12,.17*(k>0?1:1.15),.13),limb(d,0,-.3,k*.12,0,-.58,-k*.02,.12,.1),[box(.25,.12,.3),d,0,-.63,.06],...[-.08,0,.08].map(x=>[cone(.04,.15,4),h,x,-.65,.26,Math.PI/2+.22])]);
 const collar=sculpt([[cyl(.36,.36,.11,16),team,0,0,0,Math.PI/2],...noInk([[ball(.095),GOLD_C,0,-.36,.04]])]);
 return whelpKits[key]={core,neck,jaw,wings:[wing(-1),wing(1)],tail,fore:leg(1),hind:leg(-1),collar};
}
function makeWhelp(side,ghost){
 const k=whelpKit(side?1:0),g3=new T.Group(),turn=new T.Group(),body=new T.Group(),at=(o,x,y,z,to)=>{const q=new T.Group();q.position.set(x,y,z);q.add(o.clone());to.add(q);return q};
 g3.add(turn);turn.add(body);body.add(k.core.clone());
 const neck=at(k.neck,0,1.02,.56,body),jaw=at(k.jaw,0,.72,.68,neck);
 const col=k.collar.clone();col.position.set(0,.98,.58);col.rotation.x=-.35;body.add(col);
 const wings=[-1,1].map((s,i)=>{const w=at(k.wings[i],s*.34,1.16,.14,body);w.rotation.set(-.25,s*.42,s*.15);return w});
 const t1=at(k.tail[0],0,.78,-.86,body),t2=at(k.tail[1],0,-.14,-.56,t1),t3=at(k.tail[2],0,-.08,-.52,t2);
 const legs=[[-.42,.42],[.42,.42],[-.4,-.52],[.4,-.52]].map(([x,z],i)=>at(i<2?k.fore:k.hind,x,.68,z,turn));
 const ember=new T.Mesh(emberG,emberMat);ember.position.set(0,.78,.94);ember.visible=false;neck.add(ember);
 if(ghost)asGhost(g3,false,ghost=='wait');if(side===0||side===1)blob(g3,side,2);
 const none=()=>new T.Group();g3.scale.setScalar(WHELP_SIZE);g3.userData={turn,body,neck,jaw,wings,tail:[t1,t2,t3],legs,ember,l:none(),r:none(),arm:none(),side,ghost};return g3;
}
// 길들인 새끼 용의 움직임. now는 초. walk(걷기 0~1), bite(물기 0~1), breath(작은 화염 숨결 0~1), down(쓰러짐 0~1)
function poseWhelp(m,now,{walk=0,bite=0,breath=0,down=0}={}){
 const{turn,body,neck,jaw,wings,tail,legs,ember}=m.userData,breathWave=Math.sin(now*2.8),step=Math.sin(now*9)*walk;
 const lunge=bite<.35?-bite/.35*.4:bite<.5?-.4+(bite-.35)/.15*1.4:1-(bite-.5)/.5;
 const puff=breath?Math.sin(Math.min(1,breath/.22)*Math.PI/2)*(breath>.72?(1-breath)/.28:1):0;
 const rear=breath&&breath<.2?breath/.2:0;
 turn.rotation.set(0,0,down*1.35);turn.position.set(0,down*.38,(bite?lunge*.2:puff*.14));
 body.position.y=breathWave*.02+Math.abs(step)*.055+puff*.04;body.rotation.x=-(bite?lunge*.09:0)-rear*.14+puff*.08;body.rotation.z=step*.05;
 neck.rotation.x=breathWave*.04+(bite?lunge*.28:0)-rear*.3+puff*.38+down*.32;
 neck.rotation.y=bite||breath||down?0:Math.sin(now*.85)*.3*(1-walk);
 jaw.rotation.x=.06+(bite&&bite<.5?.55*Math.min(1,bite/.28):0)+puff*.78+down*.32;
 const flap=walk?Math.sin(now*11)*.26:breathWave*.06;
 wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.z=s*(.14+flap+puff*.42+(bite?Math.max(0,lunge)*.18:0)-down*.35);w.rotation.y=s*(.42-puff*.28-(walk?.08:0)+down*.25);w.rotation.x=-.25-puff*.15});
 tail.forEach((t,i)=>{t.rotation.y=Math.sin(now*2.2-i*.85)*(.18+i*.08)*(1-down)+step*.14;t.rotation.x=.08+puff*.14-i*.03-down*.06});
 legs.forEach((l,i)=>{l.rotation.x=(i==0||i==3?1:-1)*step*.55;l.rotation.z=down*(i%2?.45:-.45)});
 ember.visible=puff>.08;if(ember.visible)ember.scale.setScalar((.14+puff*.16)*(1+.15*Math.sin(now*24)));
}
