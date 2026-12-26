if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 연합의 유닛 모형과 덤불. 두 발로 선 유닛은 다른 세력보다 날씬하고 다리가 길어서 팔과 다리의 자리(FRAMES)가 따로 있음
// 시안(concept/forest-models.js, forest2-models.js)도 이 파일의 도구와 색을 함께 씀. 아직 게임에 없는 연합 유닛의 모형은 시안에 있음
const ELF='#dfae80',ELF_P='#ecc9a4',MOSS='#5f7d3a',LEAF='#86ad4b',PINE='#38533a',BARK='#6b4a32',BARK_D='#4b3426',RUST='#b04e2c',ASH='#d9d2c0',SEED='#c8ff7a',WAR='#f4efe0';
// 두 점을 잇는 막대. r2를 작게 하면 끝이 뾰족해짐 (뿔, 가지, 활, 뿌리)
const rod=(col,x1,y1,z1,x2,y2,z2,r1,r2=r1,n=7)=>{const x=x2-x1,y=y2-y1,z=z2-z1,h=Math.hypot(x,y,z);return[cyl(r2,r1,h,n),col,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,Math.atan2(z,y),-Math.asin(x/h)]};
// 머리를 덮는 반구. 가운데를 맞춰 두어야 테두리가 위로 치우치지 않음
const cap=(r,a,col,x,y,z)=>[new T.SphereGeometry(r,14,8,0,7,0,a).center(),col,x,y+r*(1+Math.cos(a))/2,z];
// 나뭇잎: 납작한 마름모. 길이는 y 방향
const leaf=(w,h,d=.07)=>new T.OctahedronGeometry(1).scale(w/2,h/2,d/2);
// 보통 사람처럼 작고 둥근 귀
const ears=(x,y,z,col=ELF)=>[-1,1].map(s=>[new T.SphereGeometry(.12,10,8).scale(.6,1,.8),col,s*(x+.08),y-.08,z+.02]);
// 얼굴의 전투 물감: 뺨의 두 줄
const paint=(y,z,col=WAR)=>[-1,1].flatMap(s=>[0,.08].map(d=>[box(.14-d*.4,.045,.05).rotateY(s*.6),col,s*.22,y-d,z-.03-d*.2,0,s*.2]));
const FAIR='#f0d2b0',NIGHT='#24402f',FERN='#4f7a3c',AUTUMN='#d9772e',WINE_L='#8f3336',AMBER='#e8b04a',BRONZE_L='#c08a45',OAK='#5d4230',OAK_D='#3d2b21',FALL=[AUTUMN,WINE_L,AMBER];
// 테두리 없이 그릴 것(눈, 문신, 잎맥)에 표시. 작은 것에 테두리가 생기면 뭉개져 보임
const fine=ps=>ps.map(p=>Object.assign([...p],{fine:true}));
const buildF=ps=>{const g=build(ps.filter(p=>!p.fine)),d=ps.filter(p=>p.fine);if(d.length)g.add(build(d).children[0]);return g};
// 눈: 세로로 긴 눈동자, 흰 점, 바깥쪽이 올라간 눈썹
const face=(y,z,x=.12,brow=OAK_D)=>fine([-1,1].flatMap(s=>[[new T.SphereGeometry(.058,10,8).scale(.85,1.3,.6),'#1d2433',s*x,y,z],[ball(.02),'#ffffff',s*x+.018,y+.032,z+.03],[box(.12,.028,.04),brow,s*(x+.01),y+.115,z-.012,0,s*.28]]));
const cheeks=(y,z,col)=>fine(paint(y,z,col));
// 짐승의 눈: 빛나는 눈알과 세로 눈동자
const beastEye=(s,x,y,z,k,col)=>fine([[ball(.07*k),col,s*x,y,z],[new T.SphereGeometry(.045*k,8,6).scale(.6,1.2,.8),'#1d2433',s*(x+.012*k),y,z+.036*k]]);
// 두 발로 선 엘프의 공통 몸: 다리 축 .64, 허리 .72, 어깨 1.16, 머리 1.52
const elfBody=(top,belt,skirt,skin=FAIR,k=1)=>[[cyl(.25*k,.17*k,.46,10),top,0,.97],[cyl(.19*k,.19*k,.08,10),belt,0,.75],[cyl(.19*k,.3*k,.24,10),skirt,0,.62],[cyl(.09,.1,.14,8),skin,0,1.23],[ball(.32),skin,0,1.52],...face(1.53,.285)];
const elfLeg=(col,boot)=>build([[box(.15,.36,.17),col,0,-.16],[box(.18,.26,.21),boot,0,-.38,.01],[box(.18,.1,.3),boot,0,-.48,.06]]);
// 왼팔은 어깨에서 손(팔 축)까지만 그림. 오른팔은 손 위치를 받아 몸에 붙임
const armL=(col,k=1,y=1)=>rod(col,-.23*k,1.14,0,-.4*k,y,.13,.085,.07),armR=(col,x,y,z,skin=FAIR)=>[rod(col,.23,1.14,0,x,y,z,.085,.065),[ball(.1),skin,x,y,z]];
const cloak=(col,w,h,y,z=-.27)=>[new T.CylinderGeometry(w*.5,w,h,10).scale(1,1,.32),col,0,y,z,.1];
const hood=(col,lining)=>[[ball(.385),col,0,1.56,-.11],rod(col,0,1.72,-.2,0,1.98,-.58,.26,.02,8),[leaf(.24,.36,.1),lining,0,1.86,.13,-.75],[cyl(.27,.36,.16,10),col,0,1.22,-.03]];
// 숲그늘 궁수: 얼굴을 덮은 깊은 두건, 발끝까지 오는 망토, 키만 한 장궁
const gladebowParts=COL.map(c=>({
 body:buildF([...elfBody(FERN,OAK,NIGHT),...hood(NIGHT,c),cloak(NIGHT,.44,1.02,.72),...[-.26,0,.26].map((x,i)=>[leaf(.26,.4,.08),i%2?c:FERN,x,.3,-.44+Math.abs(x)*.3,.1]),...[...Array(9)].map((_,i)=>{const a=(i/8-.5)*4.4;return[leaf(.15,.27,.07),i%2?FERN:MOSS,Math.sin(a)*.33,1.55+Math.cos(a)*.32,.16,-.25,-a]}),[cyl(.3,.27,.17,12),c,0,1.35,.04],[leaf(.16,.2,.09),GOLD_C,0,1.17,.3],[leaf(.22,.5),c,0,.55,.3,-.12],[leaf(.18,.4),FERN,-.17,.55,.25,-.1,-.12],[leaf(.18,.4),FERN,.17,.55,.25,-.1,.12],armL(FERN),...armR(FERN,.3,.98,.24),
  rod(OAK,.1,.85,-.46,.34,1.42,-.44,.1,.12),...[[.32,1.62,AMBER],[.4,1.58,WAR],[.36,1.66,c]].map(([x,y,k])=>[leaf(.1,.3),k,x,y,-.44,0,-.35])]),
 leg:elfLeg(FERN,OAK),
 arm:buildF([...[-1,1].flatMap(s=>[rod(OAK,0,0,.22,0,s*.4,.3,.05,.045),rod(OAK,0,s*.4,.3,0,s*.85,.1,.045,.035),rod(OAK,0,s*.85,.1,0,s*1.15,.16,.035,.01),[leaf(.11,.24),FERN,0,s*.9,.04,s*.5],[cyl(.06,.06,.08,7),GOLD_C,0,s*.4,.3],rod(WAR,0,0,-.12,0,s*1.05,.13,.012)]),rod('#d8b07a',0,0,-.12,0,0,.72,.02),[leaf(.1,.24,.06),'#dfe6ee',0,0,.8,Math.PI/2],[ball(.1),FAIR,0,0,.2]])
}));
const HELM='#a9bd8c'; // 투구: 머리카락과 헷갈리지 않는 옅은 잎빛 쇠
// 숲지기 창병: 높은 볏 투구, 잎 비늘 갑옷, 큰 나뭇잎 방패와 긴 창
const gladeguardParts=COL.map(c=>({
 body:buildF([...elfBody(BRONZE_L,OAK,FERN),cloak(NIGHT,.4,.92,.74),...[0,1].flatMap(r=>[-1,0,1].map(i=>[leaf(.2,.28,.08),(r+i)%2?BRONZE_L:FERN,i*.14,.98-r*.16,.24-Math.abs(i)*.05,-.1])),...[-.2,0,.2].map(x=>[leaf(.22,.42,.08),x?FERN:c,x,.5,.26-Math.abs(x)*.4,-.1]),
  ...[-1,1].flatMap(s=>[[leaf(.34,.34,.24),BRONZE_L,s*.28,1.2,0,0,s*.5],[leaf(.12,.42,.16),HELM,s*.325,1.42,.1,0,s*.1]]),[...cap(.375,1.5,HELM,0,1.63,-.05),-.18],[cyl(.37,.38,.06,14),GOLD_C,0,1.75,-.05,-.18],[leaf(.13,.28,.09),SEED,0,1.84,.31,-.25],[leaf(.09,1,.62),c,0,2.05,-.12,-.35],...[-1,1].flatMap(s=>[[leaf(.15,.62,.1),WAR,s*.42,1.92,-.1,-.25,-s*.35],[leaf(.13,.44,.09),ASH,s*.44,1.76,-.16,-.35,-s*.65]]),
  armL(FERN),...armR(FERN,.4,.95,.2),[leaf(.78,1.5,.16),GOLD_C,.44,.9,.33],[leaf(.66,1.34,.2),c,.44,.9,.35],...fine([[box(.045,1.05,.05),AMBER,.44,.9,.445],...[-.3,-.08,.14].flatMap(y=>[-1,1].map(s=>rod(AMBER,.44,.84+y,.445,.44+s*.17,1+y,.4,.02,.02,5)))]),[ball(.08),GOLD_C,.44,.9,.47]]),
 leg:elfLeg(OAK,BRONZE_L),
 arm:buildF([rod(OAK,0,-.9,0,0,1.35,0,.035),[leaf(.2,.75,.09),'#dfe6ee',0,1.68],[leaf(.13,.34),c,.1,1.22,0,0,-.6],[leaf(.13,.34),AUTUMN,-.1,1.2,0,0,.6],[ball(.1),FAIR]])
}));
// 가시 정령: 나무껍질 몸, 단풍 머리카락, 가시 갈퀴손
const HUSK='#87633f';
const twigs=(x,y,z,dir,k=1)=>[-.14,-.03,.08,.18].map((a,i)=>rod(BARK,x,y,z,x+a*k,y+dir*(.34+(i%2)*.08)*k,z+.2*k,.045*k,.008,5));
const thornspriteParts=COL.map(c=>({
 body:buildF([[cyl(.24,.13,.5,7),HUSK,0,.99],[cyl(.13,.27,.26,7),HUSK,0,.66],...fine([-.13,.02,.14].map(x=>rod(BARK,x*.6,.62,.2,x*1.4,1.18,.2,.03,.02,5))),...[-2,-1,0,1,2].map(i=>[leaf(.2,.48,.09),i%2?FERN:c,i*.12,.48,.22-Math.abs(i)*.07,-.12,i*.12]),[cyl(.07,.09,.2,7),HUSK,0,1.28],[ball(.28),'#b08a60',0,1.52],
  ...[-1,1].flatMap(s=>[...fine([[leaf(.2,.13,.08),SEED,s*.12,1.53,.25,0,s*.4],rod(BARK,s*.03,1.57,.27,s*.23,1.68,.18,.03,.015,5),rod(BARK,s*.14,1.42,.24,s*.2,1.3,.18,.016,.008,5)]),rod(BARK,s*.14,1.72,-.02,s*.42,2.2,-.1,.06,.012,6),rod(BARK,s*.27,1.95,-.05,s*.55,2.02,.02,.04,.01,5),rod(HUSK,s*.2,1.16,0,s*.42,1.36,-.12,.09,.012,6)]),
  ...[...Array(9)].map((_,i)=>{const a=(i/8-.5)*4.2+Math.PI;return[leaf(.26,.66,.12),FALL[i%3],Math.sin(a)*.24,1.76,Math.cos(a)*.2-.04,Math.cos(a)*.5,Math.sin(a)*-.7]}),...[-.12,0,.12].map((x,i)=>[leaf(.24,.6,.12),FALL[i],x,1.92,-.04,-.1,-x*2]),...[[0,1.3,-.34],[-.12,1.08,-.36],[.13,1.06,-.36],[0,.86,-.38]].map(([x,y,z],i)=>[leaf(.24,.5,.09),FALL[i%3],x,y,z,.12]),
  rod(HUSK,-.22,1.14,0,-.4,.98,.13,.08,.06),rod(HUSK,.22,1.14,0,.44,.9,.1,.08,.06),rod(HUSK,.44,.9,.1,.48,.66,.26,.06,.08),...twigs(.48,.66,.26,-1,1)]),
 leg:build([rod(HUSK,0,.02,0,.02,-.28,.05,.1,.07),rod(HUSK,.02,-.28,.05,0,-.52,-.02,.07,.09),...[-.12,0,.12].map(x=>rod(BARK,0,-.46,0,x,-.53,.22,.06,.012,5))]),
 arm:buildF([rod(HUSK,0,0,0,-.04,.26,.1,.065,.085),...twigs(-.04,.26,.1,1,1.35),[leaf(.13,.3),AUTUMN,.08,.08,0,0,-.7]])
}));
// 도적: 자줏빛 두건과 얼굴 가리개, 거꾸로 쥔 단검 두 자루, 가슴의 투척용 칼, 훔친 금화 주머니
const LEATHER='#77596a',PLUM='#6b3550';
const rogueParts=COL.map(c=>({
 body:buildF([...elfBody(LEATHER,OAK_D,OAK),...hood(PLUM,c),[cyl(.31,.25,.2,12),c,0,1.36,.05],rod(c,.16,1.34,-.3,.34,1.05,-.62,.09,.05,6),rod(c,.05,1.34,-.32,.12,.92,-.7,.08,.03,6),...[-.24,-.08,.08,.24].map((x,i)=>[leaf(.24,.62+i%2*.16,.09),i%2?PLUM:LEATHER,x,.95,-.3+Math.abs(x)*.2,.2,x*.6]),
  rod(OAK,-.2,1.17,.16,.18,.8,.19,.04),...fine([[-.1,1.08],[.01,.97],[.12,.86]].flatMap(([x,y])=>[[leaf(.085,.26,.05),'#eef3f8',x,y,.27,-.1,-.5],[box(.09,.03,.05),GOLD_C,x+.04,y+.07,.28,-.1,-.5]])),[ball(.13),'#c79a62',.27,.68,.12],[cyl(.05,.05,.07,7),OAK_D,.27,.82,.12],[ball(.05),GOLD_C,.25,.78,.24],[ball(.045),GOLD_C,.34,.76,.2],[leaf(.2,.4),FERN,-.1,.54,.27,-.12],
  armL(LEATHER),...armR(LEATHER,.44,.96,.2),[cyl(.085,.095,.12,8),OAK,.37,1.04,.13,.5,.9],[cyl(.045,.045,.22,7),OAK_D,.44,.97,.2],[box(.17,.05,.08),GOLD_C,.44,.85,.2],[leaf(.14,.6,.07),'#dfe6ee',.44,.58,.2]]),
 leg:elfLeg(LEATHER,OAK_D),
 arm:buildF([[cyl(.045,.045,.22,7),OAK_D],[box(.17,.05,.08),GOLD_C,0,-.12],[leaf(.14,.6,.07),'#dfe6ee',0,-.4],[ball(.1),FAIR]])
}));
// 네발짐승: 앞이 +z. 머리는 팔 자리에 넣어 물기 동작을 함. zf와 zh는 앞다리와 뒷다리의 위치, h는 다리 축에서 발까지의 길이
const pawLeg=(col,foot,zf,zh,h,w)=>build([rod(col,0,.12,zf,0,-h+.06,zf,w*1.3,w*.8),[box(w*2.3,.1,w*3),foot,0,-h+.05,zf+w*.6],rod(col,0,.14,zh+.06,0,-h*.42,zh-.08,w*1.9,w),rod(col,0,-h*.42,zh-.08,0,-h+.06,zh,w,w*.75),[box(w*2.3,.1,w*3),foot,0,-h+.05,zh+w*.6]]);
// 사냥개: 날렵한 몸과 긴 주둥이, 뒤로 접힌 귀, 진영 색 등덮개와 잎 목걸이
const HOUND='#b9824f',HOUND_P='#efdcb8',HOUND_D='#7a4f30';
const houndParts=COL.map(c=>({
 body:buildF([[new T.SphereGeometry(.3,14,10).scale(.82,1.1,1.1),HOUND,0,.9,.32],[new T.SphereGeometry(.22,12,8).scale(.8,1.1,.9),HOUND_P,0,.84,.46],rod(HOUND,0,.95,.3,0,1.02,-.5,.25,.16,10),[ball(.21),HOUND,0,.98,-.52],rod(HOUND,0,1,.42,0,1.36,.7,.18,.125,9),
  [cyl(.235,.27,.42,12),c,0,.99,-.08,Math.PI/2],[cyl(.285,.285,.06,12),GOLD_C,0,.97,.14,Math.PI/2],...[-1,1].map(s=>[leaf(.3,.4,.08).rotateY(Math.PI/2),c,s*.24,.8,-.08]),...fine([-.34,-.44,-.54].flatMap(z=>[-1,1].map(s=>[box(.2,.035,.05),HOUND_D,s*.09,1.17,z,0,-s*.55]))),...fine([-1,1].map(s=>[leaf(.13,.2,.04).rotateY(Math.PI/2),AMBER,s*.285,.86,-.08])),
  ...[-2,-1,0,1,2].map(i=>[leaf(.15,.3,.07),i%2?AMBER:FERN,i*.09,1.08-Math.abs(i)*-.03,.68-Math.abs(i)*.07,-.35,i*.35]),[ball(.06),SEED,0,1.02,.78],rod(HOUND,0,1.02,-.68,0,.82,-1,.08,.055),rod(HOUND_D,0,.82,-1,0,1.04,-1.36,.055,.012)]),
 leg:pawLeg(HOUND,HOUND_P,.36,-.52,.5,.062),
 arm:buildF([[ball(.18),HOUND,0,.04,.02],rod(HOUND,0,.03,.08,0,-.06,.5,.14,.075,9),rod(HOUND_P,0,-.08,.1,0,-.12,.42,.08,.045,7),[ball(.055),'#1d2433',0,-.035,.53],...[-1,1].flatMap(s=>[...beastEye(s,.125,.09,.15,.72,AMBER),[leaf(.13,.36,.08),HOUND_D,s*.15,.17,-.14,-1.05,-s*.35]]),[leaf(.09,.26,.05),HOUND_P,0,.15,.17,-1.25]])
}));
Object.assign(unitParts,{gladebow:gladebowParts,gladeguard:gladeguardParts,thornsprite:thornspriteParts,rogue:rogueParts,hound:houndParts});
Object.assign(HEAD,{gladebow:2.5,gladeguard:2.8,thornsprite:2.7,rogue:2.5,hound:2.1});
const elfFrame={legX:.12,legY:.64,armX:-.4,armY:1,armZ:.13};
Object.assign(FRAMES,{gladebow:elfFrame,gladeguard:elfFrame,thornsprite:elfFrame,rogue:elfFrame,hound:{legX:.14,legY:.62,armX:1e-6,armY:1.4,armZ:.74}});
// 덤불: 둥근 잎 뭉치와 가시 가지, 진영 색 열매. 크기는 판정(BUSH.r)과 같음
const bushParts=COL.map(c=>buildF([...[[0,.3,0,.4],[.36,.22,.16,.3],[-.34,.22,.2,.31],[.2,.22,-.36,.3],[-.26,.24,-.32,.3],[.02,.2,.44,.27]].map(([x,y,z,r],i)=>[ball(r),i%2?MOSS:FERN,x,y,z]),
 ...[...Array(16)].map((_,i)=>{const a=i*2.4,d=.2+i%4*.16;return[leaf(.2,.36,.06),[LEAF,FERN,AMBER,LEAF][i%4],Math.sin(a)*d,.62-d*.45,Math.cos(a)*d,Math.cos(a)*.8,-Math.sin(a)*.8]}),
 ...[0,1,2,3,4].map(i=>rod(BARK,Math.sin(i*1.26)*.3,.3,Math.cos(i*1.26)*.3,Math.sin(i*1.26)*.72,.72,Math.cos(i*1.26)*.72,.04,.008,5)),...fine([0,1,2,3,4,5].map(i=>[ball(.065),c,Math.sin(i*1.05+.5)*.42,.52,Math.cos(i*1.05+.5)*.42]))]));
const makeBush=side=>bushParts[side].clone();
// 연합의 본부: 뿔 왕관 사냥터. map.js의 HQ가 씀. 시안(concept/hq-models.js)도 이 도구를 함께 씀
const GLOW='#ffd27a',PLANK='#a9784a',PLANK_D='#7f5836',HORN='#efe3c6',ROCK='#929d93',ROCK_D='#717d75';
// 점들을 잇는 굽은 막대. 끝으로 갈수록 가늘어짐
const bend=(col,pts,r1,r2)=>pts.slice(1).flatMap((p,i)=>{const n=pts.length-1,r=k=>r1+(r2-r1)*k/n;return[rod(col,...pts[i],...p,r(i),r(i+1)),...(i<n-1?[[ball(r(i+1)*1.02),col,...p]]:[])]});
const leafSign=(c,x,y,z,k=1)=>[[leaf(.42*k,.62*k,.12),GOLD_C,x,y,z],[leaf(.31*k,.48*k,.16),c,x,y,z+.02],...fine([[box(.025*k,.4*k,.03),GOLD_C,x,y,z+.1]])];
// 불빛이 새는 아치문
const archDoor=(y,z,w=.46,h=.5)=>[...fine([[box(w,h,.1),GLOW,0,y+h/2,z],[cyl(w/2,w/2,.1,16),GLOW,0,y+h,z,Math.PI/2]]),[new T.TorusGeometry(w/2+.05,.065,6,14,Math.PI),OAK_D,0,y+h,z],...both(s=>[rod(OAK_D,s*(w/2+.05),y,z,s*(w/2+.05),y+h,z,.07)]),...fine([[box(.05,h+w/2,.05),OAK_D,0,y+(h+w/2)/2,z+.05]])];
// 빛나는 작은 것 (창문, 반딧불). 따로 두어 밝기나 자리를 바꿀 수 있음
const lamp=(geo,col,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col}));m.position.set(x,y,z);m.userData.col=new T.Color(col);return m};
const dimmer=(m,k)=>m.material.color.copy(m.userData.col).multiplyScalar(k);
// 떠도는 사냥꾼들의 야영지: 펠트를 두른 큰 천막, 꼭대기로 솟은 장대, 거대한 사슴뿔, 작은 천막 둘, 모닥불, 말총 깃대, 말뚝 울타리
// userData.tick(t): 매 프레임 움직이는 것 (t는 초). draw.js가 부름
function hornhall(c){
 // 둥근 천막. 벽은 펠트, 지붕은 진영 색, 처마에는 털, 지붕에는 밧줄, 꼭대기에는 엇갈린 장대
 const tent=(x,z,r,h,top,n)=>{const e=.12+h,ring=(a,q,y)=>[x+Math.sin(a)*q,y,z+Math.cos(a)*q];return[
  [cyl(r,r*1.05,h,20),FELT,x,.12+h/2,z],[cyl(r*1.07,r*1.09,h*.2,20),HIDE,x,.12+h*.12,z],
  [cyl(r*.16,r*1.18,top,20),c,x,e+top/2,z],[cyl(r*1.2,r*1.13,r*.13,20),FUR,x,e,z],[cyl(r*.2,r*.27,r*.14,14),GOLD_C,x,e+top*.97,z],
  ...[...Array(n)].map((_,i)=>rod(OAK_D,...ring((i+.5)/n*Math.PI*2,r*1.17,e+.05),...ring((i+.5)/n*Math.PI*2,r*.2,e+top*.97),r*.026)),
  ...[...Array(5)].map((_,i)=>{const a=i*1.257+.3;return rod(i%2?PLANK:OAK,...ring(a+Math.PI,r*.1,e+top*.9),...ring(a,r*.36,e+top+r*(.5+i%3*.08)),r*.045,r*.03)})]};
 // 가죽을 드리운 문. 양쪽으로 걷힌 틈으로 불빛이 보임
 const flap=(x,z,k)=>[...fine([[box(.36*k,.62*k,.06),GLOW,x,.12+.33*k,z]]),...both(s=>[plate(WINE_L,[[s*.31*k,.68*k],[s*.31*k,0],[s*.2*k,0],[s*.03*k,.68*k]],.07,x,.12,z)]),rod(OAK_D,x-.36*k,.14+.7*k,z+.03,x+.36*k,.14+.7*k,z+.03,.045*k)];
 const parts=[[cyl(1.42,1.47,.12,20),'#a08a5c',0,.06],...tent(0,-.24,.92,.78,1.15,10),...flap(0,.72,1),...tent(-.98,.56,.31,.36,.42,6),...tent(.98,.56,.31,.36,.42,6),...flap(-.98,.9,.5),...flap(.98,.9,.5)];
 for(let i=0;i<9;i++){const a=.62+i*.63;parts.push([leaf(.2,.36,.07).rotateY(a),c,Math.sin(a)*.96,.56,-.24+Math.cos(a)*.96])} // 벽을 두른 잎 무늬
 parts.push(...leafSign(c,0,1.3,.56,.75));
 // 거대한 뿔
 parts.push(...both(s=>{const p=(x,y,z)=>[s*x,y-.2,z];return[...bend(HORN,[p(.4,1.75,.05),p(.95,2.2,.2),p(1.32,2.8,.2),p(1.36,3.45,.08),p(1.08,4.05,-.05)],.17,.035),
  ...bend(HORN,[p(.95,2.2,.2),p(.98,2.62,.48),p(.88,3.02,.6)],.1,.02),...bend(HORN,[p(1.32,2.8,.2),p(1.02,3.15,.12),p(.82,3.6,.1)],.1,.02),...bend(HORN,[p(1.36,3.4,.08),p(1.62,3.7,.1),p(1.66,4.05,.08)],.08,.018),
  [new T.TorusGeometry(.15,.045,6,14).rotateY(s*1.1),GOLD_C,s*.72,1.8,.12],[cyl(.24,.3,.3,10),FUR,s*.48,1.6,.07,0,-s*.85]]}));
 // 문 앞의 말총 깃대: 금빛 원판 아래로 늘어진 붉은 말총, 창날 대신 뿔 끝
 parts.push(...both(s=>[[cyl(.035,.045,1.75,6),OAK,s*.56,.95,1.08],[cyl(.15,.15,.05,12),GOLD_C,s*.56,1.72,1.08],[cone(.15,.46,9),WINE_L,s*.56,1.46,1.08],[cone(.17,.2,9),c,s*.56,1.6,1.08],[cone(.055,.28,6),HORN,s*.56,1.9,1.08]]));
 // 모닥불 자리: 둥글게 놓은 돌과 엇갈린 장작
 const F=1.2;for(let i=0;i<7;i++){const a=i*.9;parts.push([ball(.065),i%2?ROCK:ROCK_D,Math.sin(a)*.21,.15,F+Math.cos(a)*.21])}
 for(const a of[0,1.05,2.1])parts.push(rod(OAK_D,Math.sin(a)*.16,.15,F+Math.cos(a)*.16,-Math.sin(a)*.07,.3,F-Math.cos(a)*.07,.032));
 // 뒤쪽을 두른, 끝을 깎은 말뚝 울타리
 for(let i=0;i<15;i++){const a=Math.PI*(.56+i*.0629),x=Math.sin(a)*1.36,z=Math.cos(a)*1.36,h=.62+.1*(i%3);parts.push([cyl(.075,.085,h,6),i%2?BARK:'#83603f',x,.1+h/2,z],[cone(.075,.2,6),'#d8b07a',x,.2+h,z])}
 const g=buildF(parts),lights=[[1.64,3.42,.12],[-1.64,3.42,.12],[.88,2.78,.6],[-.88,2.78,.6]].map(([x,y,z],i)=>{const h=new T.Group(),k=i<2?1:.85;h.add(build([rod(OAK_D,0,0,0,0,-.3*k,0,.012),[cyl(.075*k,.1*k,.05,8),OAK_D,0,-.31*k],[cyl(.09*k,.07*k,.04,8),OAK_D,0,-.52*k]]),lamp(cyl(.075*k,.075*k,.17*k,8),GLOW,0,-.42*k,0));h.position.set(x,y,z);g.add(h);return h});
 // 불꽃은 바닥을 축으로 너울거림
 const fire=[['#ff7a2e',.16,.46,0,0],['#ff9d2e',.1,.32,-.07,.05],['#ffd65a',.09,.28,.02,.07]].map(([col,r,h,x,z])=>{const m=lamp(cone(r,h,8).translate(0,h/2,0),col,x,.17,F+z);g.add(m);return m});
 // 천막 꼭대기의 연기
 const smoke=[0,1,2].map(()=>{const m=new T.Mesh(ball(.16),new T.MeshBasicMaterial({color:'#e9ecef',transparent:true,depthWrite:false}));g.add(m);return m});
 g.userData.tick=t=>{lights.forEach((h,i)=>{h.rotation.z=Math.sin(t*1.7+i*1.3)*.22;h.rotation.x=Math.cos(t*1.3+i)*.1;dimmer(h.children[1],.9+.1*Math.sin(t*3+i*2))});
  fire.forEach((m,i)=>{m.scale.set(1+.1*Math.sin(t*9+i*2),1+.22*Math.sin(t*7+i*2.1),1+.1*Math.cos(t*8+i));m.rotation.z=Math.sin(t*5+i*1.7)*.14});
  smoke.forEach((m,i)=>{const k=(t*.16+i/3)%1;m.position.set(Math.sin(k*4+i)*.1+k*.2,2.35+k*1.25,-.24);m.scale.setScalar(.5+k);m.material.opacity=.42*Math.min(1,k*5)*(1-k)})};
 g.userData.tick(0);
 return g;
}
