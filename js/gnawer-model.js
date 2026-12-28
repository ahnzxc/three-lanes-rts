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
// 알: 보물 상자처럼 들고 본부로 돌아가면 우리 편 비늘갉이가 깨어남. 보랏빛 비늘무늬가 있는 돌빛 알
function makeGnawEgg(){
 const{scale,scale2,moss}=GNAWER_SKIN,pts=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;pts.push(new T.Vector2(Math.sin(a)*.42*(1+.13*Math.cos(a)),-Math.cos(a)*.55))}
 const spots=[];for(let j=0;j<3;j++)for(let i=0;i<5;i++){const y=[-.22,.06,.31][j],a=(i+j*.5)*TAU/5,r=.42*Math.sqrt(Math.max(0,1-(y/.55)**2))*(1-.13*y/.55);spots.push([ball(.115-j*.012).scale(1,1.25,.35),(i+j)%2?scale:scale2,Math.sin(a)*r,y+.55,Math.cos(a)*r,0,0,a])}
 const g=new T.Group();g.add(sculpt([[new T.LatheGeometry(pts,18),'#d8ceb2',0,.55],...noInk([...spots,[ball(.13).scale(1.2,.4,1),moss,.1,1.07,0]])]));return g;
}
