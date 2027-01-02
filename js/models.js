if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 도형을 하나로 합쳐 그리기 횟수를 줄임
function build(parts){
 const P=[],N=[],C=[],O=[];
 for(const[geo,col,x=0,y=0,z=0,rx=0,rz=0]of parts){
  const g=geo.index?geo.toNonIndexed():geo.clone();g.computeBoundingBox();const s=new T.Vector3();g.boundingBox.getSize(s);
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(1,1,1));
  const o=g.clone().scale(1+.12/Math.max(s.x,.05),1+.12/Math.max(s.y,.05),1+.12/Math.max(s.z,.05)).applyMatrix4(m);
  g.applyMatrix4(m);const c=new T.Color(col);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);O.push(...o.attributes.position.array);
  for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b);
 }
 const a=new T.BufferGeometry(),b=new T.BufferGeometry(),f=v=>new T.Float32BufferAttribute(v,3);
 a.setAttribute('position',f(P));a.setAttribute('normal',f(N));a.setAttribute('color',f(C));b.setAttribute('position',f(O));
 const group=new T.Group();group.add(new T.Mesh(a,toon),new T.Mesh(b,ink));return group;
}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),ball=r=>new T.SphereGeometry(r,14,10),cone=(r,h,n=12)=>new T.ConeGeometry(r,h,n);
// 유닛 모형 도구 (왕국, 성국, 학회의 유닛이 씀). 여러 묶음이 함께 쓰는 색도 여기에 둠
const TAU=Math.PI*2,HOLY_W='#f3efe2',GOLD_C='#f2c14e',BONE='#ece7d8',SKIN='#ffd7ae',STEEL='#b7c2d1',STEEL_D='#8391a5',STEEL_L='#eaf0f7',SADDLE='#8a5a33',SADDLE_D='#5a3d2b';
// 평평한 면들로 도형을 만듦. mid는 도형 안쪽의 한 점(면의 앞뒤를 맞추는 데 씀)
function solid3(faces,mid=[0,0,0]){
 const p=[],m=new T.Vector3(...mid);
 for(const f of faces)for(let i=1;i<f.length-1;i++){const[a,b,c]=[f[0],f[i],f[i+1]].map(v=>new T.Vector3(...v)),n=b.clone().sub(a).cross(c.clone().sub(a)),t=n.dot(a.clone().sub(m))<0?[a,c,b]:[a,b,c];t.forEach(v=>p.push(v.x,v.y,v.z))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
}
// 모서리를 깎은 상자
function softBox(x,y,z){
 const D=[x/2,y/2,z/2],b=Math.min(.07,.27*Math.min(x,y,z)),F=[],S2=[-1,1],at=(full,s)=>D.map((d,i)=>s[i]*(i==full?d:d-b));
 for(let a=0;a<3;a++){const i=(a+1)%3,j=(a+2)%3,sg=(p,q,r)=>{const s=[];s[a]=p;s[i]=q;s[j]=r;return s};
  for(const s of S2)F.push([[1,1],[1,-1],[-1,-1],[-1,1]].map(([q,r])=>at(a,sg(s,q,r))));
  for(const q of S2)for(const r of S2)F.push([at(i,sg(1,q,r)),at(j,sg(1,q,r)),at(j,sg(-1,q,r)),at(i,sg(-1,q,r))])}
 for(const p of S2)for(const q of S2)for(const r of S2)F.push([0,1,2].map(i=>at(i,[p,q,r])));
 return solid3(F);
}
// 유닛 모형을 합침. 상자의 모서리를 깎고, 작은 검은 구슬은 반짝이는 눈으로 바꾸고, 아래로 갈수록 조금 어둡게 칠함. 부품은 [도형, 색, x, y, z, rx, rz, ry]이고 fine이면 테두리가 없음
function sculpt(parts){
 const P=[],N=[],C=[],O=[],LINE=.095,list=[];
 for(const p of parts){const[geo,col,x=0,y=0,z=0]=p,q=geo.parameters;
  if(geo.type=='SphereGeometry'&&col=='#1d2433'&&q.radius<.08)list.push(...noInk([[ball(q.radius*1.12).scale(.85,1.35,.7),col,x,y,z],[ball(q.radius*.4),'#ffffff',x+.025,y+.04,z+q.radius*.72]]));
  else if(geo.type=='BoxGeometry'){const o=[softBox(q.width,q.height,q.depth),...p.slice(1)];o.fine=p.fine;list.push(o)}else list.push(p)}
 for(const p of list){
  const[geo,col,x=0,y=0,z=0,rx=0,rz=0,ry=0]=p,g=geo.index?geo.toNonIndexed():geo.clone(),s=new T.Vector3(),m=new T.Vector3();g.computeBoundingBox();g.boundingBox.getSize(s);g.boundingBox.getCenter(m);
  const M=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)),k=v=>1+LINE/Math.max(v,.05);
  if(!p.fine)for(const v of g.clone().translate(-m.x,-m.y,-m.z).scale(k(s.x),k(s.y),k(s.z)).translate(m.x,m.y,m.z).applyMatrix4(M).attributes.position.array)O.push(v);
  g.applyMatrix4(M);g.computeBoundingBox();const a=g.attributes.position,lo=g.boundingBox.min.y,h=Math.max(.01,g.boundingBox.max.y-lo),c=new T.Color(col);
  for(const v of a.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);
  for(let i=0;i<a.count;i++){const t=p.fine?1:.82+.24*(a.getY(i)-lo)/h;C.push(c.r*t,c.g*t,c.b*t)}
 }
 const f=v=>new T.Float32BufferAttribute(v,3),a=new T.BufferGeometry(),b=new T.BufferGeometry();
 a.setAttribute('position',f(P));a.setAttribute('normal',f(N));a.setAttribute('color',f(C));b.setAttribute('position',f(O));
 const group=new T.Group();group.add(new T.Mesh(a,toon),new T.Mesh(b,ink));return group;
}
const noInk=ps=>ps.map(p=>Object.assign([...p],{fine:true}));
// 두 점을 잇는 막대 (팔, 자루, 뿔)
const limb=(col,x1,y1,z1,x2,y2,z2,r1,r2=r1,n=10)=>{const x=x2-x1,y=y2-y1,z=z2-z1,h=Math.hypot(x,y,z);return[cyl(r2,r1,h,n),col,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,Math.atan2(z,y),-Math.asin(x/h)]};
// 평면 그림(점 목록)을 두께 d로 뽑은 판. 앞이 +z이고, 그림의 원점이 (x,y,z)에 오도록 돌려 놓음
function plate(col,pts,d,x=0,y=0,z=0,rx=0,rz=0,ry=0){
 const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:false});g.computeBoundingBox();const c=new T.Vector3();g.boundingBox.getCenter(c);g.translate(-c.x,-c.y,-c.z);
 c.applyEuler(new T.Euler(rx,ry,rz));return[g,col,x+c.x,y+c.y,z+c.z,rx,rz,ry];
}
const both=f=>[-1,1].flatMap(f);
const dome=(col,r,a,y,z=0)=>[new T.SphereGeometry(r,16,8,0,TAU,0,a),col,0,y,z];
// 종처럼 아래로 퍼지는 옷자락
const bell=(col,rt,rb,h,y,z=0)=>[new T.LatheGeometry([0,.2,.4,.6,.8,1].map(t=>new T.Vector2(rb+(rt-rb)*Math.pow(t,.6),h*(t-.5))),16),col,0,y,z];
const belt=(r,y,col=SADDLE_D,buckle=GOLD_C)=>[[cyl(r,r+.01,.1,16),col,0,y],[box(.16,.14,.06),buckle,0,y,r]];
const gaze=(y,z,brow,tilt=0,x=.16)=>[[ball(.066),'#1d2433',-x,y,z],[ball(.066),'#1d2433',x,y,z],...noInk([...brow?both(s=>[[box(.17,.045,.05),brow,s*(x+.01),y+.15,z-.01,0,s*tilt]]):[],...both(s=>[[ball(.065).scale(1,.7,.4),'#f3a283',s*(x+.1),y-.12,z-.07]])])];
// 두 팔. 오른팔(-x)은 무기를 쥔 손까지, 왼팔은 left의 자리까지. wide는 소매 끝의 굵기
const sleeves=(col,{glove=SKIN,left=[.52,.6,.2],y=.93,x=.28,r=.12,wide=.1,hand=true}={})=>[limb(col,-x,y,0,-.5,.77,.13,r,wide),limb(col,x,y,0,...left,r,wide),...hand?[[ball(.125),glove,left[0]+.02,left[1]-.05,left[2]+.03]]:[]];
const pads=(col,r,x,y,trim)=>both(s=>[[ball(r).scale(1.1,.85,1.1),col,s*x,y],...trim?[[cyl(r*1.12,r*1.16,.06,14),trim,s*x,y-r*.45]]:[]]);
const legs=(pant,shoe,w=.21)=>sculpt([[box(w,.26,w+.03),pant,0,-.08],[box(w+.05,.17,w+.15),shoe,0,-.26,.05]]);
// 등에 늘어진 망토. 아래 단에 다른 색 띠
const cape=(col,hemC,w,h,y,z=-.4,tilt=.2)=>{const a=h/2-.06;return[[new T.CylinderGeometry(w*.34,w*.54,h,14).scale(1,1,.26),col,0,y,z,tilt],[new T.CylinderGeometry(w*.53,w*.56,.11,14).scale(1,1,.28),hemC,0,y-a*Math.cos(tilt),z-a*Math.sin(tilt),tilt]]};
// 투구 위의 볏. a0~a1은 뒤(0)에서 앞(π)까지의 각도, 가운데가 가장 높음
const crest=(col,y,r,h,a0=.1,a1=2.3,d=.15,z=0)=>{const n=9,at=(R,a)=>[Math.cos(a)*R,Math.sin(a)*R],pts=[];for(let i=0;i<=n;i++){const u=i/n;pts.push(at(r+h*(.45+.55*Math.sin(u*Math.PI)),a0+(a1-a0)*u))}for(let i=n;i>=0;i--)pts.push(at(r-.06,a0+(a1-a0)*i/n));return plate(col,pts,d,-d/2,y,z,0,0,Math.PI/2)};
// 칼날: 길이 방향이 +y. 좌우 반쪽의 밝기가 달라 날이 서 보임. top은 끝 쪽의 너비 비율
const blade=(w,len,t,y,a=STEEL_L,b='#aebccd',top=.85,x=0,rz=0)=>[-1,1].map(s=>{const k=.8,p=[[0,0,t/2],[0,0,-t/2],[s*w/2,0,0],[0,len*k,t*.4],[0,len*k,-t*.4],[s*w/2*top,len*k,0],[0,len,0]];return[solid3([[p[0],p[2],p[5],p[3]],[p[1],p[2],p[5],p[4]],[p[3],p[5],p[6]],[p[4],p[5],p[6]]],[s*w*.15,len*.4,0]),s<0?a:b,x,y,0,0,rz]});
const sword=({w=.21,len=1.05,t=.1,a,b,top,guard=GOLD_C,gw=.48,grip=SADDLE_D,hand=SKIN}={})=>[...blade(w,len,t,.2,a,b,top),[box(gw,.11,.16),guard,0,.18],[cyl(.055,.055,.36,8),grip,0,0],[ball(.085),guard,0,-.2],[ball(.14),hand]];
// 아래가 뾰족한 방패
const shieldPts=(w,h)=>[[-.5,.46],[0,.52],[.5,.46],[.49,.05],[.33,-.27],[0,-.52],[-.33,-.27],[-.49,.05]].map(([x,y])=>[x*w,y*h]);
const shield=(col,trim,mark,x,y,z,w,h,ry=0)=>[plate(trim,shieldPts(w,h),.1,x,y,z,0,0,ry),plate(col,shieldPts(w*.8,h*.82),.05,x+Math.sin(ry)*.1,y,z+.1*Math.cos(ry),0,0,ry),...noInk([[box(.1,h*.62,.04),mark,x+Math.sin(ry)*.17,y,z+.17*Math.cos(ry),0,0,ry],[box(w*.52,.1,.04),mark,x+Math.sin(ry)*.17,y+h*.12,z+.17*Math.cos(ry),0,0,ry]])];
// 끝이 갈라진 깃발. dir은 천이 뻗는 쪽
const banner=(col,mark,x,y,z,dir,L=.8,h=.5)=>[plate(col,[[0,h/2],[L,h/2],[L*.76,0],[L,-h/2],[0,-h/2]].map(([a,b])=>[a*dir,b]),.06,x,y,z),[box(.18,.18,.1),mark,x+dir*L*.38,y,z+.03,0,Math.PI/4]];
// 깃털 날개 한쪽(s). 어깨에서 위로 뻗은 뼈대를 따라 깃이 부채처럼 펼쳐짐. a0, a1은 위(0)에서 바깥, 아래(π)로 잰 각도
const feather=(col,w,len,x,y,z,s,a)=>[new T.SphereGeometry(.5,8,6).scale(w,len,.12),col,x+s*Math.sin(a)*len/2,y+Math.cos(a)*len/2,z,0,-s*a];
const wingOf=(s,col,tip,{n=5,len=.95,w=.25,a0=.85,a1=2.75,x=.22,y=1.02,z=-.34,out=.42,up=.34}={})=>[limb(col,s*x,y,z,s*(x+out),y+up,z,.1,.08),
 ...[...Array(n)].map((_,i)=>{const t=i/(n-1);return feather(i%2?col:tip,w,len*(1-.38*t),s*(x+out*(1-t)),y+up*(1-t),z-.05-i*.012,s,a0+(a1-a0)*t)}),
 ...[...Array(n-1)].map((_,i)=>{const t=(i+.5)/(n-1);return feather(col,w*.85,len*.5,s*(x+out*(1-t)),y+up*(1-t),z+.05,s,a0+(a1-a0)*t)})];
// 가죽 날개 한쪽 (타천사, 가고일)
const batWing=(s,col,bone,k=1,x=.2,y=1.05,z=-.36)=>{const p=[[0,.1],[.45,.62],[1.25,.72],[1.02,.2],[1.12,-.22],[.74,-.08],[.66,-.5],[.38,-.22],[.1,-.42]].map(([a,b])=>[a*k,b*k]);
 return[plate(col,p.map(([a,b])=>[a*s,b]),.07,s*x,y,z),limb(bone,s*x,y+.08*k,z+.06,s*(x+.45*k),y+.62*k,z+.06,.075,.065),limb(bone,s*(x+.45*k),y+.62*k,z+.06,s*(x+1.27*k),y+.73*k,z+.06,.065,.03),limb(bone,s*(x+.45*k),y+.62*k,z+.06,s*(x+1.1*k),y-.2*k,z+.06,.045,.02),limb(bone,s*(x+.45*k),y+.62*k,z+.06,s*(x+.66*k),y-.46*k,z+.06,.045,.02),[cone(.06*k,.24*k,6),BONE,s*(x+.45*k),y+.78*k,z+.06]]};
const beardOf=(col,y,z,w=.3,len=.5)=>[[ball(w).scale(1,.75,.8),col,0,y,z],[cone(w*.72,len,8).scale(1,1,.7),col,0,y-len*.42,z+.06,Math.PI-.12]];
// 심지가 밝은 불꽃
const flame=(x,y,z,k=1)=>[[cone(.24*k,.7*k,8),'#ff7a2e',x,y+.3*k,z],[ball(.23*k),'#ff7a2e',x,y+.02*k,z],...noInk([[cone(.14*k,.42*k,8),'#ffd65a',x,y+.17*k,z+.14*k],[ball(.13*k),'#ffd65a',x,y,z+.14*k]])];
// 보병: 챙이 있는 투구와 볏, 사슬 갑옷 위의 겉옷, 쇠테 두른 둥근 방패, 넓은 검
const soldierParts=COL.map(c=>({
 body:sculpt([[cyl(.42,.47,.16),STEEL_D,0,.38],[cyl(.3,.43,.56,16),c,0,.66],...belt(.42,.5),...sleeves(STEEL_D,{left:[.46,.74,.2],hand:false}),...pads(STEEL,.18,.38,.96),[cyl(.25,.34,.12),STEEL_D,0,.95],
  [ball(.47),SKIN,0,1.3],...gaze(1.24,.43,'#6b4a30',.12),dome(STEEL,.53,1.36,1.42),[cyl(.55,.59,.09,18),STEEL_D,0,1.52],[box(.1,.3,.08),STEEL_D,0,1.4,.5],crest(c,1.42,.5,.2),
  [cyl(.41,.41,.1,18),STEEL_L,.5,.72,.3,Math.PI/2],[cyl(.33,.33,.1,18),c,.5,.72,.34,Math.PI/2],[ball(.12),GOLD_C,.5,.72,.41]]),
 leg:legs('#5b6577',SADDLE_D),
 arm:sculpt(sword({w:.23,len:1.08}))
}));
const towerParts=COL.map(c=>({
 foot:build([[cyl(.42,.55,1,8),'#b9a58a',0,.5],[cyl(.62,.62,.18,8),c,0,1.08]]),
 head:build([[box(.2,.2,1.1),'#8a5a33',0,1.45,.1],[box(.5,.12,.12),'#a9713f',-.3,1.5,.45],[box(.5,.12,.12),'#a9713f',.3,1.5,.45],
  [box(.12,.12,.4),'#a9713f',-.58,1.5,.3],[box(.12,.12,.4),'#a9713f',.58,1.5,.3],[cone(.12,.35,8),'#dfe6ee',0,1.55,.8,Math.PI/2],[cyl(.12,.18,.25,8),'#5a3d2b',0,1.25]])
}));
const blobG=new T.CircleGeometry(.62,20),blobM=COL.map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false}));
function blob(g,side,s=1){const m=new T.Mesh(blobG,blobM[side]);m.rotation.x=-Math.PI/2;m.position.y=.13;m.scale.setScalar(s);g.add(m)}
// 반투명하게 바꿈. inside가 참이면 안쪽까지 비침(결계). 그리는 순서: 바닥 표시(0) → 깊이(1) → 색(2)
// wait: 출격을 기다리는 유닛 (scene.js의 waitMat)
const asGhost=(g,inside,wait)=>g.traverse(o=>{if(o.material===toon||o.material===cosmos||o.material?.spirit){o.material=wait?waitMat:ghostMat;if(!inside){const m=new T.Mesh(o.geometry,wait?waitMask:maskMat);m.renderOrder=1;o.renderOrder=2;o.add(m)}}else if(o.material===ink){if(wait){o.material=waitInk;o.renderOrder=2}else o.visible=false}});
// 쇠뇌병: 어깨까지 덮는 두건, 등에 멘 화살통, 활대가 휜 쇠뇌
const archerParts=COL.map(c=>({
 body:sculpt([[cyl(.28,.42,.6,16),'#7a5c3e',0,.62],[box(.3,.5,.07),'#a98a5c',0,.62,.36,-.14],...belt(.4,.5,'#4a3021'),...sleeves('#a98a5c',{left:[-.3,.78,.52]}),[cyl(.24,.42,.2,16),c,0,.95],
  [ball(.45),SKIN,0,1.28],...gaze(1.22,.41,'#6b4a30',-.08),dome(c,.52,1.4,1.38,-.05),limb(c,0,1.72,-.2,0,1.78,-.62,.27,.04,12),
  limb(SADDLE,.12,.5,-.42,.34,1.12,-.44,.13,.16),[cyl(.17,.17,.07,10),GOLD_C,.34,1.12,-.44,0,-.34],...[[.3,1.3,'#ffffff'],[.42,1.28,c],[.4,1.38,'#ffffff']].map(([x,y,k])=>[box(.09,.26,.09),k,x,y,-.44,0,-.34])]),
 leg:legs('#6b5138','#3b2f2a'),
 arm:sculpt([[box(.15,.16,1),SADDLE,0,0,.28],[box(.17,.26,.16),'#6b4529',0,-.08,-.12],[box(.2,.2,.14),STEEL_D,0,.03,.7],...both(s=>[limb(STEEL,0,.05,.72,s*.36,.07,.64,.065,.055),limb(STEEL,s*.36,.07,.64,s*.56,.08,.44,.055,.035),...noInk([limb('#f5ecd8',s*.56,.08,.44,0,.1,.14,.018)])]),
  limb('#d8b07a',0,.13,.1,0,.13,.86,.032),[cone(.08,.22,6),STEEL_L,0,.13,.95,Math.PI/2],[box(.16,.05,.18),c,0,.14,.16],[ball(.13),SKIN,0,-.05,.05]])
}));
const supplyParts=COL.map(c=>build([[box(1,.7,.9),'#c79a62',0,.35],[cone(.88,.55,4),c,0,.97,0],[box(.3,.45,.08),'#5a3d2b',0,.23,.45],
 [box(.34,.34,.34),'#a9713f',.66,.17,.35],[box(.28,.28,.28),'#a9713f',.68,.48,.33],[cyl(.2,.2,.08,14),'#f2c14e',-.62,.22,.45,Math.PI/2]]));
// 공병대 기지: 천막, 돌무더기, 세워 둔 큰 망치
const engineerParts=COL.map(c=>build([[box(1.1,.14,1),'#8a7a66',0,.07],[cone(.72,.85,4),c,-.12,.56,-.05],[box(.26,.4,.08),'#3b2f2a',-.12,.32,.42],
 [box(.3,.22,.24),'#aeb4bd',.5,.25,.3],[box(.24,.2,.22),'#c3c9d1',.46,.45,.28],[cyl(.05,.05,1.2,8),'#a9713f',.52,.7,-.25,0,-.15],[box(.5,.24,.26),'#6f7886',.6,1.3,-.25,0,-.15]]));
const chestParts=build([[box(.9,.45,.6),'#8a5a33',0,.25],[cyl(.3,.3,.9,12),'#a9713f',0,.48,0,0,Math.PI/2],[box(.14,.62,.66),'#f2c14e',0,.42],[box(.2,.2,.1),'#ffe08a',0,.4,.34]]);
const WOOD_S='#a9713f';
// 기사: 눈구멍만 뚫린 투구와 높은 볏, 겉옷을 걸친 판금 갑옷, 십자 무늬 방패, 긴 검
const knightParts=COL.map(c=>({
 body:sculpt([[cyl(.44,.5,.2),STEEL_D,0,.4],[cyl(.36,.46,.6,16),STEEL,0,.68],[box(.44,.66,.08),c,0,.58,.42,-.12],...belt(.46,.5,GOLD_C,STEEL_L),...sleeves(STEEL_D,{r:.15,wide:.13,left:[.44,.74,.22],hand:false}),...pads(STEEL_L,.24,.44,1,GOLD_C),
  [cyl(.42,.45,.52,16),STEEL,0,1.24],dome(STEEL_L,.44,1.57,1.48),[cyl(.46,.46,.07,16),GOLD_C,0,1.5],...noInk([[box(.56,.11,.1),'#1d2433',0,1.36,.41]]),[box(.1,.5,.1),GOLD_C,0,1.22,.44],...noInk(both(s=>[.18,.28].map(x=>[ball(.03),'#1d2433',s*x,1.13,.42-x*.35]))),crest(c,1.46,.42,.32,-.1,2.35,.18),
  ...shield(c,STEEL_L,GOLD_C,.48,.68,.4,.74,.96)]),
 leg:legs(STEEL_D,STEEL,.23),
 arm:sculpt(sword({w:.22,len:1.35,gw:.56,hand:STEEL_D}))
}));
// 중갑 보병: 통처럼 두꺼운 판금 갑옷, 어깨까지 붙은 큰 투구, 네모난 큰 방패, 쇠못이 박힌 철퇴. 방패(ward)는 밀쳐 내는 동작을 하려고 몸과 따로 만듦 (skillfx.js의 poseSkill)
const heavyinfParts=COL.map(c=>({
 body:sculpt([[cyl(.5,.58,.24,16),STEEL_D,0,.42],[cyl(.44,.52,.62,16),STEEL,0,.74],...noInk([.58,.76].map(y=>[cyl(.515,.525,.05,16),STEEL_D,0,y])),...belt(.53,.5,c,GOLD_C),...sleeves(STEEL_D,{r:.17,wide:.15,left:[.5,.74,.3],hand:false}),...pads(STEEL_L,.3,.5,1.02,c),
  [cyl(.34,.46,.2,16),STEEL_D,0,1.08],[cyl(.38,.42,.46,16),STEEL,0,1.32],dome(STEEL_L,.4,1.57,1.53),[cyl(.42,.42,.08,16),c,0,1.55],...noInk([[box(.5,.08,.1),'#1d2433',0,1.42,.37],...both(s=>[1.18,1.27].map(y=>[box(.14,.035,.05),'#1d2433',s*.13,y,.4]))]),[box(.09,.36,.1),GOLD_C,0,1.26,.4],[cone(.1,.24,8),GOLD_C,0,2.02]]),
 leg:legs(STEEL_D,STEEL,.27),
 ward:sculpt([[box(.74,1.04,.1),STEEL_L,.42,.72,.5],[box(.6,.9,.06),c,.42,.72,.56],[box(.12,.9,.05),GOLD_C,.42,.72,.6],[cyl(.17,.2,.12,14),STEEL_L,.42,.76,.63,Math.PI/2],...noInk([-.31,.31].flatMap(x=>[-.45,.45].map(y=>[ball(.045),GOLD_C,.42+x,.72+y,.56])))]),
 arm:sculpt([limb(SADDLE,0,-.24,0,0,.78,0,.06),[cyl(.09,.09,.1,10),GOLD_C,0,.62],[ball(.23),STEEL_D,0,.92],...[0,1,2,3].map(i=>[cone(.075,.2,6),STEEL_L,Math.sin(i*Math.PI/2)*.27,.92,Math.cos(i*Math.PI/2)*.27,[Math.PI/2,0,-Math.PI/2,0][i],[0,-Math.PI/2,0,Math.PI/2][i]]),[cone(.075,.2,6),STEEL_L,0,1.2],[ball(.15),STEEL_D]])
}));
// 종자: 귀까지 덮는 가죽 모자, 누빈 겉옷, 등에 멘 큰 방패, 짧은 칼
const squireParts=COL.map(c=>({
 body:sculpt([[cyl(.28,.42,.58,16),'#e3d8bd',0,.6],...noInk([-.2,.2].map(x=>[box(.03,.44,.03),'#b8a988',x,.64,.335-.02,-.2])),[box(.2,.52,.07),c,0,.6,.37,-.18],...belt(.4,.48),...sleeves('#e3d8bd'),[cyl(.25,.35,.13),c,0,.92],
  [ball(.46),SKIN,0,1.26],...gaze(1.2,.42,'#8a4f24',-.12),...[-.2,0,.2].map((x,i)=>[cone(.12,.26,6),'#a8642e',x,1.42,.4-Math.abs(x)*.4,2.7,x]),dome(SADDLE,.51,1.45,1.33,-.04),...both(s=>[[ball(.15).scale(.5,1.2,1),SADDLE,s*.47,1.24,-.02]]),[cyl(.51,.52,.09,16),SADDLE_D,0,1.42,-.03],[ball(.07),GOLD_C,0,1.83,-.04],
  ...shield(c,STEEL,GOLD_C,0,.82,-.4,.78,.98,Math.PI)]),
 leg:legs('#8a7a5c',SADDLE_D),
 arm:sculpt(sword({w:.18,len:.72,gw:.36,guard:STEEL_D}))
}));
// 척후병: 깃털을 꽂은 두건, 짧은 망토, 왼손에 든 망원경, 단검
const scoutParts=COL.map(c=>({
 body:sculpt([bell('#6f8054',.26,.4,.62,.6),...belt(.37,.5),...cape(c,'#3f4a34',.72,.66,.66),...sleeves('#6f8054',{left:[.4,.92,.36]}),[cyl(.27,.38,.15,16),c,0,.92],
  [ball(.44),SKIN,0,1.25],...gaze(1.19,.4,'#6b4529',-.05),dome('#4f5f3c',.5,1.5,1.3,-.05),[cone(.3,.46,12),'#4f5f3c',0,1.62,-.3,-1.1],[cyl(.5,.51,.08,16),c,0,1.38,-.04],[box(.05,.5,.16),'#fff3b0',.4,1.72,-.14,-.35],
  ...noInk([limb(GOLD_C,.42,.9,.36,.42,1.02,.68,.08,.1),limb(SADDLE_D,.42,1.01,.66,.42,1.08,.86,.11,.12),[ball(.095),'#9fd0ff',.42,1.09,.87]])]),
 leg:legs('#5a4a36',SADDLE_D),
 arm:sculpt(sword({w:.14,len:.42,gw:.26,guard:STEEL_D}))
}));
// 붉은 늑대: 금테 두른 흰 갑옷, 크게 솟은 볏, 긴 망토, 등에 꽂은 깃발, 아주 큰 검
const marshalParts=COL.map(c=>({
 body:sculpt([[cyl(.47,.54,.22),STEEL,0,.4],[cyl(.38,.49,.66,16),'#eef2f8',0,.7],[box(.46,.7,.08),c,0,.6,.45,-.1],...noInk([[box(.11,.44,.05),GOLD_C,0,.68,.5,-.1],[box(.3,.1,.05),GOLD_C,0,.76,.49,-.1]]),...belt(.49,.48,GOLD_C,c),...cape(c,GOLD_C,1.15,1.1,.66,-.46),
  ...sleeves(STEEL,{r:.17,wide:.14,glove:'#eef2f8',left:[.56,.62,.22]}),...pads('#eef2f8',.28,.48,1.03,GOLD_C),...both(s=>[[cone(.09,.28,6),GOLD_C,s*.6,1.3,0,0,-s*.4]]),
  [cyl(.42,.46,.54,16),'#eef2f8',0,1.32],dome('#eef2f8',.45,1.57,1.57),[cyl(.47,.47,.09,16),GOLD_C,0,1.58],...noInk([[box(.58,.11,.1),'#1d2433',0,1.43,.42]]),[box(.1,.5,.1),GOLD_C,0,1.28,.45],...both(s=>[feather('#ffffff',.2,.6,s*.44,1.55,-.05,s,.45),feather(GOLD_C,.16,.42,s*.44,1.52,.02,s,.75)]),crest(c,1.55,.43,.46,-.3,2.4,.2),
  limb(SADDLE,.36,.6,-.5,.4,2.75,-.6,.045),[ball(.1),GOLD_C,.4,2.82,-.6],...banner(c,GOLD_C,.42,2.4,-.62,1,.85,.52)]),
 leg:legs(STEEL,'#eef2f8',.25),
 arm:sculpt([...sword({w:.3,len:1.75,t:.13,gw:.68,hand:STEEL}),...noInk([[box(.05,.9,.15),GOLD_C,0,.75]]),[ball(.09),c,0,.18,.08]])
}));
// 기사 학교: 돌로 지은 교사와 종탑, 앞마당의 훈련용 허수아비, 문 위의 방패
const schoolParts=COL.map(c=>build([[box(1.15,.7,.8),'#d5cbb5',-.1,.35,-.15],[cone(.95,.5,4),c,-.1,.95,-.15],[box(.42,1.35,.42),'#c3b79d',.5,.67,-.35],[cone(.4,.55,4),c,.5,1.62,-.35],[ball(.12),'#f2c14e',.5,1.2,-.12],[box(.3,.44,.06),'#5a3d2b',-.1,.22,.27],[box(.26,.28,.06),c,-.1,.6,.29],[box(.06,.2,.04),'#f2c14e',-.1,.6,.33],
 [box(.16,.2,.05),'#ffe08a',-.48,.42,.27],[cyl(.04,.04,.75,6),WOOD_S,.45,.38,.5],[box(.5,.07,.07),WOOD_S,.45,.52,.5],[cyl(.13,.15,.32,8),'#e8c765',.45,.5,.5],[ball(.12),'#e8c765',.45,.78,.5]]));
// 국왕: 보석 박힌 왕관, 흰 털을 두른 긴 망토, 풍성한 수염, 왕홀
const kingParts=COL.map(c=>({
 body:sculpt([bell(c,.33,.6,.86,.62),[cyl(.6,.62,.1,16),GOLD_C,0,.24],[box(.2,.66,.07),GOLD_C,0,.6,.46,-.24],...cape('#8e2f4f','#f7f3e8',1.3,1.1,.62,-.42,.24),...sleeves(c,{wide:.16,left:[.42,.62,.34]}),...both(s=>[[ball(.09),GOLD_C,s*.43,.72,.3]]),[cyl(.36,.52,.2,16),'#f7f3e8',0,.98],...noInk([[-.3,.36],[0,.47],[.3,.36],[-.44,.1],[.44,.1]].map(([x,z])=>[box(.05,.09,.05),'#33384a',x,.97,z])),
  [ball(.48),SKIN,0,1.4],...gaze(1.44,.44,'#f1ede4',.18),...beardOf('#f1ede4',1.2,.27,.34,.52),...both(s=>[[ball(.12).scale(1.5,.7,.8),'#ffffff',s*.13,1.29,.46,0,-s*.35]]),[ball(.075),'#f0b48a',0,1.37,.48],[ball(.3).scale(1.5,1,.8),'#f1ede4',0,1.3,-.2],
  [cyl(.45,.43,.2,16),GOLD_C,0,1.78],dome('#8e2f4f',.4,1.57,1.8),...[...Array(6)].flatMap((_,i)=>{const a=i*TAU/6,x=Math.sin(a)*.42,z=Math.cos(a)*.42;return[[cone(.12,.36,6),GOLD_C,x,2.02,z],[ball(.055),'#fff3b0',x,2.22,z]]}),[ball(.09),'#d64545',0,1.8,.44],[ball(.07),'#5fb4ff',.33,1.8,.3],[ball(.07),'#5fb4ff',-.33,1.8,.3]]),
 leg:legs('#4a3547','#33242f',.23),
 arm:sculpt([limb(GOLD_C,0,-.45,0,0,1.05,0,.055,.065),[cyl(.12,.07,.12),'#d9a63a',0,1.02],[ball(.21),GOLD_C,0,1.22],[new T.TorusGeometry(.21,.045,6,16),'#fff3b0',0,1.22,0,Math.PI/2],[box(.1,.32,.1),GOLD_C,0,1.54],[box(.26,.1,.1),GOLD_C,0,1.56],[ball(.075),'#d64545',0,1.22,.2],[ball(.15),SKIN]])
}));
// 투석기: 살이 있는 수레바퀴, 쇠를 덧댄 틀, 밧줄 감은 축, 돌이 담긴 팔
const catapultParts=COL.map(c=>({
 body:sculpt([...both(s=>[[box(.17,.2,1.8),SADDLE,s*.42,.45],[box(.15,1.02,.18),SADDLE,s*.42,.95,.15],limb('#a9713f',s*.42,.55,-.55,s*.42,1.25,.08,.06),limb('#a9713f',s*.42,.55,.75,s*.42,1.2,.22,.06),[box(.21,.24,.12),STEEL_D,s*.42,.45,.86],[box(.21,.24,.12),STEEL_D,s*.42,.45,-.86],plate(c,[[-.3,.24],[.3,.24],[.3,-.12],[0,-.28],[-.3,-.12]],.06,s*.52-.03,.72,-.32,0,0,Math.PI/2)]),
  [box(1,.15,.2),'#a9713f',0,.45,.72],[box(1,.15,.2),'#a9713f',0,.45,-.72],[box(1.1,.2,.22),c,0,1.45,.15],[box(.3,.24,.26),GOLD_C,0,1.45,.15],[cyl(.13,.13,.8,10),'#d8b07a',0,.6,.1,0,Math.PI/2],...[-.25,0,.25].map(x=>[cyl(.16,.16,.08,10),'#b98a52',x,.6,.1,0,Math.PI/2]),[ball(.17),'#8d929d',-.16,.62,-.6],[ball(.16),'#a4a9b3',.16,.61,-.55]]),
 leg:sculpt(both(s=>[[cyl(.33,.33,.12,16),SADDLE_D,s*.62,0,0,0,Math.PI/2],[cyl(.24,.24,.15,16),'#c79a62',s*.62,0,0,0,Math.PI/2],[box(.17,.46,.08),SADDLE_D,s*.62],[box(.17,.08,.46),SADDLE_D,s*.62],[cyl(.09,.09,.2,10),STEEL_D,s*.62,0,0,0,Math.PI/2]])),
 arm:sculpt([limb('#a9713f',0,-.15,0,0,1.4,0,.1,.075),...[.2,.55,.9].map(y=>[cyl(.115,.115,.1,10),'#d8b07a',0,y]),[cyl(.33,.18,.2,12),SADDLE_D,0,1.45,.05,Math.PI/2],[new T.IcosahedronGeometry(.27,0),'#9aa1ab',0,1.5,.22]])
}));
// 공성탑: 바퀴 달린 틀 위의 3층 나무 탑. 앞면은 쇠를 덧대고 방패를 걸었으며, 꼭대기의 흉벽 안에 대포 3문(arm). 바퀴는 투석기의 것을 함께 씀
const siegetowerParts=COL.map((c,i)=>({
 body:sculpt([[box(1.15,.2,1.6),SADDLE_D,0,.45],[box(1,.95,1.25),'#a9713f',0,1.02],[box(.9,.85,1.1),'#b98a52',0,1.9],[box(1.02,.1,1.27),SADDLE_D,0,1.5],
  ...both(s=>[...both(z=>[limb(SADDLE_D,s*.52,.5,z*.62,s*.44,2.4,z*.54,.075)]),limb(SADDLE,s*.53,.6,-.55,s*.5,1.45,.55,.05),limb(SADDLE,s*.48,1.55,.48,s*.46,2.3,-.48,.045)]),
  ...both(s=>[[box(.42,.8,.07),STEEL_D,s*.24,1.02,.65],[box(.38,.7,.07),STEEL,s*.22,1.92,.57]]),[box(.95,.09,.1),STEEL_L,0,1.02,.67],
  [box(.3,.4,.05),c,0,1.95,.63],[box(.13,.24,.05),GOLD_C,0,1.95,.66],...both(s=>[[box(.06,.7,.7),c,s*.49,1.92,0],[box(.07,.12,.72),GOLD_C,s*.49,1.58,0]]),
  [box(1.25,.12,1.4),SADDLE,0,2.42],...both(s=>[[box(.1,.3,1.4),'#a9713f',s*.6,2.6],...[-.5,0,.5].map(z=>[box(.13,.2,.26),c,s*.6,2.82,z])]),[box(1.2,.3,.1),'#a9713f',0,2.6,-.66],...[-.42,0,.42].map(x=>[box(.26,.2,.13),c,x,2.82,-.66]),
  limb(SADDLE_D,-.5,2.5,-.6,-.5,3.9,-.6,.045),...banner(c,GOLD_C,-.5,3.75,-.6,1,.62,.4)]),
 leg:catapultParts[i].leg,
 arm:sculpt([-.36,0,.36].flatMap(x=>[limb('#4a5160',x,2.68,-.25,x,2.98,.85,.15,.12),limb(GOLD_C,x,2.93,.7,x,2.985,.88,.155),limb('#14171e',x,2.985,.86,x,2.995,.9,.09),[ball(.16),'#4a5160',x,2.67,-.28]]))
}));
// 왕립 거포: 팔각 돌 포대 위에 하늘로 들어 올린 거대한 청동 대포. 포신에 금빛 띠와 왕관
const bombardParts=COL.map(c=>{
 const at=k=>[0,.95+k*.95,-.45+k*1.45],tube=(col,a,b,r1,r2=r1)=>limb(col,...at(a),...at(b),r1,r2,16);
 return{foot:sculpt([[cyl(.95,1.08,.3,8),'#8d95a3',0,.15],[cyl(.86,.92,.16,8),'#aeb6c2',0,.36],[cyl(.9,.9,.08,8),c,0,.47],...[[-.85,.2],[-.7,.5],[-.95,-.12]].map(([x,z])=>[ball(.19),'#2b2f3a',x,.58,z]),[ball(.19),'#2b2f3a',-.83,.86,.2],[cyl(.17,.17,.34,10),SADDLE,.82,.66,-.4],[cyl(.18,.18,.06,10),GOLD_C,.82,.7,-.4]]),
 head:sculpt([...both(s=>[[box(.17,.75,1.05),SADDLE,s*.46,.86,-.08],[box(.2,.1,1.1),GOLD_C,s*.46,1.2,-.08],[cyl(.2,.2,.14,14),STEEL_D,s*.55,1.1,-.05,0,Math.PI/2]]),
  tube('#b07a3a',-.1,.55,.42,.36),tube('#c48a44',.5,1.12,.34,.3),tube(GOLD_C,.02,.1,.45),tube(GOLD_C,.5,.58,.4),tube(c,.26,.36,.43),tube(GOLD_C,1.02,1.15,.38),tube('#14171e',1.13,1.17,.26),[ball(.4),'#a06a30',...at(-.12)],[ball(.14),GOLD_C,...at(-.5)],
  ...both(s=>[[cone(.07,.22,6),GOLD_C,s*.16,1.75,.05]]),[cone(.08,.28,6),GOLD_C,0,1.8,.05],[box(.44,.1,.14),GOLD_C,0,1.64,.05]])}});
// 수송 마차: 갈빗대가 비치는 둥근 천막을 씌운 짐수레와 마부, 앞에서 끄는 말(arm). 바퀴는 투석기의 것을 함께 씀
const wagonParts=COL.map((c,i)=>({
 body:sculpt([[box(1,.14,1.7),SADDLE,0,.52,-.5],...both(s=>[[box(.1,.3,1.7),'#a9713f',s*.48,.7,-.5],[box(.05,.34,.4),c,s*.55,.7,-.5]]),[box(.96,.34,.08),'#a9713f',0,.72,-1.32],
  [cyl(.54,.54,1.5,18).scale(1,1,1.05),'#efe6d0',0,.98,-.6,Math.PI/2],...[-1.3,-.6,.1].map(z=>[cyl(.565,.565,.1,18).scale(1,1,1.05),c,0,.98,z,Math.PI/2]),
  ...noInk([[cyl(.42,.42,.04,16),'#5a4632',0,.98,.17,Math.PI/2],[cyl(.42,.42,.04,16),'#5a4632',0,.98,-1.37,Math.PI/2]]),
  [box(.8,.1,.3),SADDLE_D,0,.74,.36],[cyl(.16,.24,.4,12),c,0,.98,.36],[ball(.22),SKIN,0,1.32,.38],...gaze(1.3,.58,null,0,.08),dome(SADDLE,.25,1.4,1.36,.36),[cyl(.34,.36,.05,14),SADDLE,0,1.4,.36],
  ...both(s=>[limb('#a9713f',s*.3,.5,.3,s*.27,.62,1.35,.045),limb('#4a3021',s*.12,.95,.5,s*.12,1.02,1.45,.02)]),limb(SADDLE_D,.46,.9,-1.25,.46,1.95,-1.25,.035),...banner(c,GOLD_C,.46,1.8,-1.25,1,.5,.32)]),
 leg:catapultParts[i].leg,
 arm:sculpt([[ball(.3).scale(.95,.95,1.75),'#9a6238',0,.78,1.2],[box(.5,.1,.42),c,0,1.04,1.12],limb('#9a6238',0,.88,1.55,0,1.38,1.86,.19,.14),[ball(.17).scale(.85,.9,1.55),'#9a6238',0,1.44,2.02,.35],[ball(.11),'#e8d3b0',0,1.36,2.22],
  ...both(s=>[[cone(.055,.17,6),'#7a4a28',s*.09,1.64,1.86],[ball(.045),'#1d2433',s*.14,1.5,2]]),[box(.07,.5,.16),'#3b2417',0,1.3,1.62,.55],limb('#3b2417',0,.92,.7,0,.45,.5,.09,.05),
  ...both(s=>[limb('#87532e',s*.15,.62,1.5,s*.15,.1,1.62,.09,.07),limb('#87532e',s*.15,.62,.88,s*.15,.1,.76,.1,.07),[box(.15,.1,.17),'#3b2417',s*.15,.06,1.63],[box(.15,.1,.17),'#3b2417',s*.15,.06,.76]])])
}));
// 전장 용광로: 불을 땐 돌 화덕 위의 두 기둥에 거대한 솥이 걸려 있음. head(기둥)는 적 쪽으로 돌고, 솥(pot)은 축을 중심으로 앞으로 기울어 용암을 쏟음(draw.js의 drawPour). 용암의 겉면은 makeLava
const POT_Y=1.32,furnaceParts=COL.map(c=>({
 foot:sculpt([[cyl(.7,.88,.56,8).rotateY(Math.PI/8),'#8a7a70',0,.28],[cyl(.74,.74,.1,8).rotateY(Math.PI/8),c,0,.58],...[0,1,2,3].flatMap(i=>{const a=i*TAU/4,x=Math.sin(a)*.77,z=Math.cos(a)*.77;return noInk([[box(.36,.36,.1),'#2a1a18',x,.24,z,0,0,a],[box(.25,.25,.14),'#ff8a2e',x,.22,z,0,0,a],[box(.13,.14,.17),'#ffe08a',x,.18,z,0,0,a]])})]),
 head:sculpt([...both(s=>[[box(.15,.95,.26),STEEL_D,s*.76,1.05],[box(.2,.16,.34),c,s*.76,1.5],[cyl(.13,.13,.26,10),GOLD_C,s*.78,POT_Y,0,0,Math.PI/2]])]),
 pot:sculpt([[cyl(.62,.5,.46,18),'#3f444f',0,.06],[ball(.5).scale(1,.72,1),'#363a45',0,-.16],[new T.TorusGeometry(.62,.075,8,22).rotateX(Math.PI/2),STEEL_D,0,.3],[cyl(.6,.57,.1,18),c,0,.03],[box(.34,.1,.24),STEEL_D,0,.27,.68],...noInk([0,1,2,3,4,5,6,7].map(i=>[ball(.045),GOLD_C,Math.sin(i*TAU/8+.4)*.6,.03,Math.cos(i*TAU/8+.4)*.6]))]),
 bubble:sculpt(noInk([[ball(.11),'#ffb03a'],[ball(.05),'#fff0b0',-.03,.07,.05]]))
}));
// 대포: 돌 받침 위의 나무 포가와 굵은 포신, 옆에 쌓은 포탄
const cannonParts=COL.map(c=>({
 foot:build([[cyl(.62,.72,.4,8),'#9aa1ab',0,.2],[cyl(.66,.66,.14,8),c,0,.46],...[[.62,.13,.5],[.86,.13,.3],[.72,.34,.4]].map(([x,y,z])=>[ball(.15),'#2b2f3a',x,y,z])]),
 head:build([[box(.12,.42,.95),'#8a5a33',-.33,.78,-.05],[box(.12,.42,.95),'#8a5a33',.33,.78,-.05],[cyl(.28,.28,.1,12),'#a9713f',-.45,.76,.1,0,Math.PI/2],[cyl(.28,.28,.1,12),'#a9713f',.45,.76,.1,0,Math.PI/2],
  [cyl(.22,.31,1.45,12),'#4a5160',0,1.16,.3,1.35],[cyl(.29,.29,.16,12),'#6d7a8c',0,1.31,.96,1.35],[cyl(.17,.17,.05,12),'#14171e',0,1.33,1.06,1.35],[cyl(.33,.33,.12,12),c,0,1.08,-.1,1.35],[ball(.31),'#4a5160',0,1,-.42],[ball(.11),'#f2c14e',0,.96,-.76]])
}));
// 목책: 가는 말뚝을 촘촘히 세우고 앞뒤에 얇은 널빤지를 댄 울타리
const wallParts=COL.map(c=>build([...Array.from({length:9},(_,i)=>-.72+i*.18).flatMap((x,i)=>[[cyl(.065,.07,.9,7),i%2?'#8a5a33':'#9c6a3e',x,.45],[cone(.065,.2,7),'#d8b07a',x,1]]),
 [box(1.6,.13,.04),'#6b4529',0,.35,.08],[box(1.6,.13,.04),c,0,.7,.08],[box(1.6,.13,.04),c,0,.7,-.08]]));
// 성벽: 돌로 쌓고 위에 톱니 모양 흉벽
const rampartParts=COL.map(c=>build([[box(1.64,.85,.36),'#aeb6c2',0,.42],...[-.66,-.22,.22,.66].map(x=>[box(.28,.26,.36),'#c3cad4',x,.98]),
 ...[[-.5,.62],[.1,.62],[.62,.5],[-.2,.28],[.4,.26],[-.66,.24]].map(([x,y])=>[box(.3,.13,.04),'#8a94a3',x,y,.19]),[box(1.66,.1,.4),c,0,.82],[box(.3,.4,.05),c,0,.42,.21]]));
const greatgateParts=COL.map(c=>build([[box(1.9,1.25,.52),'#7f8794',0,.62],[box(.58,1.55,.68),'#656c78',-.82,.78],[box(.58,1.55,.68),'#656c78',.82,.78],[box(.62,.16,.72),c,-.82,1.62],[box(.62,.16,.72),c,.82,1.62],[box(.78,.82,.56),'#3c342e',0,.41],[box(.88,.16,.6),'#2e2823',0,.86],...[-.52,-.26,0,.26,.52].map(x=>[box(.14,.28,.48),'#aeb6c2',x,1.38]),[box(.4,.12,.14),'#ff7a2e',0,1.22,.32]]));
const makeWall=(side,ghost,kind)=>{const g=new T.Group(),m=({barrier:barrierParts,rampart:rampartParts,greatgate:greatgateParts,runewall:runewallParts,icewall:kind=='icewall'&&icewallParts}[kind]||wallParts)[side].clone();g.add(m);
 if(ghost||kind=='barrier')asGhost(g,kind=='barrier');return g};
// 길 방향으로 돌리고, 너비 80에 맞춰 만든 모형을 길 l의 폭에 맞게 늘림
const faceWall=(m,dir,l)=>{m.rotation.y=Math.atan2(dir.x,dir.y);m.children[0].scale.x=WALL_W*laneK(l)/40};
// 공병: 챙이 둥근 안전모와 등불, 가죽 앞치마, 등에 멘 널빤지와 밧줄, 큰 망치
const sapperParts=COL.map(c=>({
 body:sculpt([[cyl(.3,.43,.6,16),c,0,.62],[box(.48,.6,.08),SADDLE,0,.58,.38,-.14],[box(.26,.18,.06),'#a9713f',0,.52,.44,-.14],...belt(.42,.72,SADDLE_D,STEEL),...sleeves(c,{glove:'#c79a62'}),
  [ball(.46),SKIN,0,1.28],...gaze(1.22,.42,'#6b4a30',.05),[ball(.1).scale(2,.8,.8),'#6b4a30',0,1.09,.42],dome('#f2a03d',.52,1.4,1.38),[cyl(.6,.66,.08,18),'#f2a03d',0,1.47],crest('#d9822b',1.4,.48,.12,.2,2.4,.14),[cyl(.13,.13,.12,12),STEEL_D,0,1.66,.44,1.25],[ball(.09),'#fff3b0',0,1.68,.5],
  [box(.17,1.25,.08),'#d8b07a',-.16,.98,-.42,0,.25],[box(.17,1.25,.08),'#a9713f',.14,.98,-.5,0,-.2],[new T.TorusGeometry(.2,.065,8,14),'#efe0b8',0,.82,-.58]]),
 leg:legs('#5b6577',SADDLE_D),
 arm:sculpt([limb('#a9713f',0,-.3,0,0,1.05,0,.055),[box(.32,.32,.6),STEEL_D,0,1.05],[box(.38,.38,.13),STEEL,0,1.05,.3],[box(.38,.38,.13),STEEL,0,1.05,-.3],[ball(.14),'#c79a62']])
}));
// 장인: 이마에 올린 보안경과 두건, 연장이 꽂힌 긴 가죽 앞치마, 둥근 콧수염, 쇠망치
const artisanParts=COL.map(c=>({
 body:sculpt([[cyl(.31,.43,.62,16),'#efe4ca',0,.62],[box(.52,.8,.1),'#7a4a2a',0,.56,.39,-.12],[box(.34,.2,.06),'#9a6238',0,.44,.48,-.12],...belt(.43,.66,'#4a3021'),[box(.07,.26,.07),STEEL,-.1,.6,.52],[box(.07,.3,.07),GOLD_C,.08,.62,.52],...both(s=>[limb('#7a4a2a',s*.2,.9,.34,s*.16,1.02,.05,.05)]),...sleeves('#efe4ca',{glove:'#9a6238'}),
  [ball(.46),SKIN,0,1.28],...gaze(1.24,.42,'#6b4a30',-.1),...both(s=>[[ball(.11).scale(1.5,.75,.8),'#6b4a30',s*.12,1.1,.43,0,s*.3]]),dome(c,.51,1.38,1.36,-.03),[cone(.17,.36,8),c,.1,1.32,-.56,-2],[cone(.14,.3,8),c,-.12,1.36,-.55,-1.8,.4],[cyl(.52,.52,.09,18),'#4a3021',0,1.5],...both(s=>[[cyl(.16,.16,.12,14),GOLD_C,s*.18,1.55,.46,Math.PI/2-.2],[cyl(.115,.115,.14,14),'#8fdcff',s*.18,1.55,.48,Math.PI/2-.2]])]),
 leg:legs('#6b5a48',SADDLE_D),
 arm:sculpt([limb('#a9713f',0,-.25,0,0,.95,0,.05),[box(.26,.26,.42),STEEL,0,.92,.05],[box(.32,.32,.1),STEEL_L,0,.92,.28],[cone(.13,.28,6),STEEL_D,0,.92,-.26,-Math.PI/2],[ball(.14),'#9a6238']])
}));
// 명장: 불꽃처럼 타오르는 머리와 수염, 쇠 어깨받이, 등에 멘 화로, 달궈진 거대한 망치
const mastersmithParts=COL.map(c=>({
 body:sculpt([[cyl(.42,.55,.74,16),'#5a3524',0,.66],[box(.62,.72,.1),SADDLE,0,.58,.48,-.1],...belt(.55,.5,GOLD_C,c),...sleeves('#e8b088',{r:.19,wide:.17,glove:'#4a3021',x:.36,left:[.62,.6,.22]}),...both(s=>[[cyl(.2,.2,.14,12),GOLD_C,s*.56,.72,.14]]),...pads('#59647a',.31,.52,1.05,GOLD_C),...both(s=>[[cone(.1,.32,6),STEEL_L,s*.62,1.36,0,0,-s*.35]]),
  [ball(.47),'#e8b088',0,1.42],...both(s=>[[ball(.075),'#ffe08a',s*.17,1.46,.42]]),...noInk(both(s=>[[box(.2,.07,.06),'#d9541e',s*.18,1.6,.42,0,s*.3]])),[ball(.08),'#d99a72',0,1.37,.48],...beardOf('#d9541e',1.17,.27,.36,.66),...both(s=>[[cone(.13,.42,7),'#ff7a2e',s*.2,.92,.4,Math.PI-.1,s*.15]]),[cyl(.49,.49,.1,16),c,0,1.64],
  ...[[0,.8,.04,'#ffb03a'],[-.22,.58,.05,'#ff7a2e'],[.22,.58,.05,'#ff7a2e'],[0,.62,-.24,'#ff7a2e'],[-.32,.36,-.1,'#d9541e'],[.32,.36,-.1,'#d9541e']].map(([x,h,z,k])=>[cone(.18,h,7),k,x,1.7+h/2,z,z<0?-.2:0,-x*.9]),
  [cyl(.36,.42,.85,12),'#3a4150',0,.95,-.6],...[.68,1.2].map(y=>[cyl(.42,.42,.08,12),STEEL_D,0,y,-.6]),[cyl(.27,.27,.1,12),'#ff7a2e',0,1.4,-.6],...flame(0,1.5,-.6,.9),...noInk([-.12,0,.12].map(x=>[box(.06,.26,.06),'#ff9d2e',x,.94,-1]))]),
 leg:legs('#3b2f2a','#59647a',.26),
 arm:sculpt([limb(SADDLE_D,0,-.4,0,0,1.4,0,.07),...[.35,.6].map(y=>[cyl(.095,.095,.1,10),GOLD_C,0,y]),[box(.48,.48,.7),'#4a5160',0,1.45],[box(.56,.56,.18),'#ff7a2e',0,1.45,.42],[box(.56,.56,.18),GOLD_C,0,1.45,-.42],...noInk([[box(.5,.1,.3),'#ff9d2e',0,1.45,0],[box(.3,.3,.04),'#ffd65a',0,1.45,.52]]),[ball(.18),'#4a3021']])
}));
// 대장간: 불이 타는 화덕과 굴뚝이 있는 돌집, 앞마당의 모루와 물통
const smithyParts=COL.map(c=>build([[box(1.05,.7,.85),'#8d929d',-.1,.35,-.15],[cone(.92,.5,4),c,-.1,.95,-.15],[box(.32,1.5,.32),'#6d7280',.48,.75,-.4],[box(.4,.1,.4),'#4a5160',.48,1.5,-.4],[cone(.13,.36,7),'#ff7a2e',.48,1.72,-.4],
 [box(.5,.46,.06),'#2b2320',-.2,.25,.29],[cone(.17,.36,7),'#ff7a2e',-.2,.22,.34],[cone(.09,.22,7),'#ffe08a',-.2,.16,.4],[box(.2,.2,.05),'#f2c14e',-.2,.62,.3],
 [cyl(.13,.16,.22,8),WOOD_S,.42,.11,.48],[box(.4,.12,.18),'#3a4150',.42,.28,.48],[cone(.08,.22,6),'#3a4150',.7,.29,.48,0,-Math.PI/2],[cyl(.15,.13,.26,10),'#8a5a33',-.62,.13,.48],[cyl(.12,.12,.04,10),'#8fdcff',-.62,.27,.48]]));
// 시골 용사: 밀짚모자, 휘날리는 목도리, 기운 옷, 나무 검. 깨어나면 금빛 망토와 고리, 빛나는 검날이 더해지고, 궁극의 용사는 날개 장식과 푸른 성검이 더해짐
const heroParts=COL.map(c=>({
 body:sculpt([[cyl(.29,.43,.6,16),'#b99a68',0,.62],...noInk([[box(.16,.16,.05),'#8fae6b',.17,.6,.35,-.15,.2]]),...belt(.42,.48,SADDLE_D,'#d8b07a'),...sleeves('#f3ecdd'),[cyl(.33,.41,.19,16),c,0,.94],limb(c,.18,.92,-.3,.34,.42,-.62,.12,.09),limb(c,.05,.92,-.32,.06,.5,-.68,.11,.08),
  [ball(.47),SKIN,0,1.3],...gaze(1.24,.43,'#7a4a24',.14),...[-.22,0,.22].map(x=>[cone(.12,.26,6),'#8a5530',x,1.44,.42-Math.abs(x)*.4,2.7,x]),[cyl(.5,.84,.13,20),'#e8c765',0,1.56],[cyl(.32,.47,.36,16),'#f0d47c',0,1.75],[cyl(.48,.49,.1,16),c,0,1.65],limb('#8fae6b',.42,1.62,.2,.62,1.95,.14,.03,.02),[ball(.08),'#e5534b',.62,1.98,.14]]),
 leg:legs('#6f7f9a',SADDLE_D),
 arm:sculpt([...blade(.2,1.05,.13,.2,'#d3a76c','#a97a48',.9),[box(.42,.11,.15),'#7a5232',0,.2],[cyl(.06,.06,.36,8),'#7a5232'],[ball(.14),SKIN]])
}));
const heroGlow=[sculpt([...cape(GOLD_C,'#fff3b0',1.15,1.05,.68,-.52,.22),...pads(GOLD_C,.21,.42,.97,'#fff3b0'),[new T.TorusGeometry(.42,.06,8,24),'#ffe08a',0,2.25,0,Math.PI/2]]),
 sculpt(blade(.29,1.4,.2,.2,'#fff6c8','#ffd65a',.9)),
 sculpt([...both(s=>wingOf(s,'#dff4ff','#ffffff',{n:4,len:.95,w:.26,z:-.62,y:1.05,out:.36,up:.36})),...[0,1,2,3,4,5].map(i=>[cone(.08,.3,6),GOLD_C,Math.sin(i*1.047)*.42,2.4,Math.cos(i*1.047)*.42])]),
 sculpt([...blade(.44,2.05,.28,.24,'#e2f8ff','#6fc6ff',.92),[box(.85,.17,.24),GOLD_C,0,.28],...both(s=>[[cone(.1,.26,6),GOLD_C,s*.42,.4,0,0,-s*.5]]),[ball(.13),'#5fb4ff',0,.28,.12]])];
// 지휘관: 깃털을 꽂은 넓은 모자, 금단추 외투와 어깨띠, 긴 망토, 등에 멘 깃발, 군도
const commanderParts=COL.map(c=>({
 body:sculpt([bell(c,.32,.52,.78,.62),[cyl(.52,.54,.09,16),GOLD_C,0,.27],[box(.2,.56,.07),'#f5f0e4',0,.68,.38,-.16],...noInk([.52,.68,.84].flatMap(y=>both(s=>[[ball(.045),GOLD_C,s*.16,y,.45-(y-.5)*.22]]))),...belt(.42,.56,'#f5f0e4'),...cape('#3a3f63',GOLD_C,1.1,1.05,.64,-.44),...sleeves(c,{glove:'#f5f0e4',left:[.54,.6,.18]}),...pads(GOLD_C,.2,.42,1),[cyl(.27,.36,.14),'#f5f0e4',0,1],
  [ball(.46),SKIN,0,1.36],...gaze(1.36,.42,'#6b4a30',.2),...both(s=>[[ball(.09).scale(1.7,.6,.8),'#6b4a30',s*.12,1.21,.43,0,s*.25]]),[cyl(.58,.7,.09,20),'#3a3f63',0,1.61],[cyl(.38,.46,.3,16),'#3a3f63',0,1.78],[cyl(.48,.48,.09,16),GOLD_C,0,1.68],feather('#ffffff',.24,.75,.34,1.72,-.02,1,.35),feather(c,.2,.6,.36,1.7,-.12,1,.8),
  limb(SADDLE,-.3,.6,-.48,-.34,2.7,-.56,.045),[cone(.09,.26,6),GOLD_C,-.34,2.82,-.56],...banner(c,GOLD_C,-.36,2.38,-.58,-1,.85,.52)]),
 leg:legs('#f5f0e4','#2b2f45',.22),
 arm:sculpt([...blade(.15,.6,.08,.15,STEEL_L,'#aebccd',1.2),...blade(.17,.72,.08,.62,STEEL_L,'#aebccd',.7,0,.16),[new T.TorusGeometry(.17,.045,6,14,3.4),GOLD_C,0,.03,0,0,-1.7],[box(.32,.1,.17),GOLD_C,0,.18],[ball(.14),'#f5f0e4']])
}));
// 떨어지는 화염구
// 성전 경비: 몸을 가리는 큰 흰 방패, 사슬 두건 위의 둥근 투구, 가시 박힌 철퇴
const templarParts=COL.map(c=>({
 body:sculpt([[cyl(.44,.5,.18),STEEL_D,0,.38],[cyl(.33,.46,.62,16),HOLY_W,0,.66],[box(.2,.5,.07),c,-.1,.62,.42,-.14],...belt(.46,.48,c),...sleeves(STEEL_D,{left:[.42,.78,.3],hand:false}),...pads(STEEL,.2,.41,.97),
  [ball(.5),STEEL_D,0,1.24,-.06],[ball(.42),SKIN,0,1.27,.06],...gaze(1.22,.45,'#6b4a30',.12),dome(STEEL,.52,1.4,1.38),[cyl(.53,.54,.09,16),GOLD_C,0,1.47],[box(.1,.28,.08),GOLD_C,0,1.38,.52],[ball(.09),GOLD_C,0,1.92],
  plate(GOLD_C,[[-.47,.56],[0,.64],[.47,.56],[.47,-.4],[0,-.62],[-.47,-.4]],.1,.36,.74,.46),plate(HOLY_W,[[-.4,.49],[0,.56],[.4,.49],[.4,-.35],[0,-.53],[-.4,-.35]],.06,.36,.74,.54),...noInk([[box(.15,.84,.05),c,.36,.76,.62],[box(.58,.15,.05),c,.36,.92,.62]]),[ball(.09),GOLD_C,.36,.92,.64]]),
 leg:legs(STEEL_D,STEEL,.22),
 arm:sculpt([limb(SADDLE,0,-.25,0,0,.9,0,.05),[cyl(.1,.07,.14,8),GOLD_C,0,.8],[ball(.21),STEEL,0,1.05],[cone(.08,.22,6),STEEL_L,0,1.34],...both(s=>[[cone(.08,.22,6),STEEL_L,s*.28,1.05,0,0,-s*Math.PI/2],[cone(.08,.22,6),STEEL_L,0,1.05,s*.28,s*Math.PI/2]]),[ball(.14),STEEL_D]])
}));
// 사제: 금띠를 두른 긴 흰 예복, 높은 관, 해 모양 지팡이, 가슴에 안은 경전
const priestParts=COL.map(c=>({
 body:sculpt([bell(HOLY_W,.28,.58,.98,.6),[cyl(.575,.6,.1,16),GOLD_C,0,.19],...both(s=>[[box(.15,.78,.06),c,s*.15,.6,.45,-.24]]),...noInk(both(s=>[[box(.15,.07,.07),GOLD_C,s*.15,.33,.53,-.24]])),...sleeves(HOLY_W,{wide:.17,left:[.32,.72,.4]}),[cyl(.3,.44,.16,16),c,0,.99],[cyl(.44,.46,.06,16),GOLD_C,0,.91],
  [box(.3,.38,.1),'#8e2f4f',.2,.78,.52,-.15],...noInk([[box(.05,.24,.05),GOLD_C,.2,.78,.58,-.15],[box(.16,.05,.05),GOLD_C,.2,.82,.58,-.15]]),
  [ball(.45),SKIN,0,1.36],...gaze(1.32,.41,'#d8c9a0',-.12),[ball(.34).scale(1.35,1,.8),'#e8dcc0',0,1.32,-.18],[cyl(.48,.48,.1,16),GOLD_C,0,1.6],plate(HOLY_W,[[-.4,0],[-.44,.36],[0,.86],[.44,.36],[.4,0]],.34,0,1.62,-.17),...noInk([[box(.1,.5,.05),c,0,1.92,.19],[box(.32,.1,.05),c,0,1.95,.19]])]),
 leg:legs('#cfc7b2','#8a6a4a',.2),
 arm:sculpt([limb('#a9713f',0,-.6,0,0,1.25,0,.05),[new T.TorusGeometry(.24,.06,8,20),GOLD_C,0,1.5],[ball(.14),'#fff3b0',0,1.5],...[...Array(8)].map((_,i)=>{const a=i*TAU/8;return[cone(.065,.2,5),GOLD_C,Math.sin(a)*.38,1.5+Math.cos(a)*.38,0,0,-a]}),[ball(.13),SKIN]])
}));
// 순교자: 가시관을 쓰고, 붉은 띠와 끊어진 사슬을 두른 흰 옷의 신도. 가슴에 빛나는 심장, 한 손에 나무 십자가
const martyrParts=COL.map(c=>({
 body:sculpt([bell('#ece4d2',.27,.5,.84,.6),[box(.2,.62,.07),'#b5303c',-.12,.6,.42,-.2],...belt(.38,.62,'#7a5b3a',c),...sleeves('#ece4d2',{wide:.15,left:[.54,.72,.2]}),[cyl(.25,.4,.14,16),c,0,.95],limb(STEEL_D,.52,.62,.2,.58,.28,.26,.045),limb(STEEL_D,-.34,.92,.2,.3,.66,.38,.04),
  [ball(.13),'#ff6b5c',.1,.8,.38],...noInk([[ball(.07),'#fff0c8',.09,.83,.47]]),
  [ball(.45),SKIN,0,1.3],...gaze(1.26,.41,'#6b4a30',-.14),dome('#7a5236',.49,1.35,1.36,-.06),[ball(.32).scale(1.2,1.1,.75),'#7a5236',0,1.18,-.26],[new T.TorusGeometry(.45,.055,6,16).rotateX(Math.PI/2),'#6b4128',0,1.5],...[...Array(7)].map((_,i)=>{const a=i*TAU/7;return[cone(.05,.2,4),'#c9a06a',Math.sin(a)*.47,1.58,Math.cos(a)*.47]}),...noInk([[new T.TorusGeometry(.36,.04,8,26).rotateX(Math.PI/2),'#ffe08a',0,2,-.06]])]),
 leg:legs(SKIN,'#8a6a4a',.18),
 arm:sculpt([limb('#8a5a33',0,-.35,0,0,1.15,0,.06),limb('#8a5a33',-.3,.8,0,.3,.8,0,.06),[box(.16,.16,.16),GOLD_C,0,.8],[box(.14,.34,.05),'#b5303c',.2,.62,.02],[ball(.13),SKIN]])
}));
// 배교자: 밑단이 찢어진 잿빛 사제복, 목에 거꾸로 건 부러진 성표, 끊어진 묵주를 감은 손에 녹슨 철퇴. eyes: 상대편으로 일어났을 때만 보이는 붉은 눈
const apostateParts=COL.map(c=>({
 body:sculpt([bell('#4a4048',.27,.54,.78,.66),...[...Array(8)].map((_,i)=>{const a=i*TAU/8;return[cone(.2,i%2?.46:.3,4),i%3?'#4a4048':'#3a323a',Math.sin(a)*.43,i%2?.2:.27,Math.cos(a)*.43,Math.PI]}),[box(.17,.5,.06),c,-.2,.68,.4,-.24],[box(.15,.26,.06),c,.2,.8,.37,-.24,-.12],...belt(.4,.6,'#5a4636','#8d8378'),...sleeves('#4a4048',{wide:.17,left:[.52,.66,.24]}),[cyl(.27,.42,.15,16),'#8d8378',0,.97],
  ...both(s=>[limb('#8d8378',s*.22,1,.28,.02,.8,.44,.025)]),...noInk([[box(.07,.34,.05),GOLD_C,.02,.64,.5,-.2],[box(.15,.07,.05),GOLD_C,-.05,.54,.53,-.2],[box(.08,.06,.05),'#9a7a30',.12,.49,.55,-.2,.5]]),
  [ball(.45),SKIN,0,1.33],...gaze(1.29,.41,'#2f2a30',.3),dome('#2f2a30',.49,1.35,1.39,-.06),[ball(.3).scale(1.25,1,.7),'#2f2a30',0,1.2,-.28],...noInk([[box(.035,.2,.04),'#a8483e',.25,1.2,.37,0,.25]])]),
 leg:legs('#3a323a','#2b2529',.19),
 arm:sculpt([limb('#6b4a30',0,-.3,0,0,.95,0,.055),[cyl(.16,.16,.36,8),'#9a5a34',0,1.08],...[...Array(6)].map((_,i)=>{const a=i*TAU/6;return[box(.05,.34,.16),i%2?'#7d4426':'#a8683c',Math.sin(a)*.18,1.08,Math.cos(a)*.18,0,0,a]}),[cone(.09,.18,6),'#7d4426',0,1.34],[ball(.13),SKIN],[new T.TorusGeometry(.13,.03,6,14).rotateX(Math.PI/2),'#6b2430',0,.06],[new T.TorusGeometry(.12,.03,6,14).rotateX(Math.PI/2),'#6b2430',0,-.06],...noInk([.16,.26,.35].map((y,i)=>[ball(.04),'#8a3040',.1+i*.015,-y,.06]))]),
 eyes:sculpt(noInk(both(s=>[[ball(.095),'#ff2436',s*.16,1.29,.42],[ball(.045),'#ffd0c8',s*.16,1.3,.5]])))
}));
// 무덤 기사: 녹슨 검은 갑옷을 입은 죽은 기사. 투구 속의 푸른 혼불, 어깨의 묘비 조각, 찢긴 망토, 푸르게 빛나는 큰 칼
const graveknightParts=COL.map(c=>({
 body:sculpt([[cyl(.44,.52,.24),'#2f3540',0,.4],[cyl(.38,.46,.62,14),'#47505f',0,.74],[box(.24,.5,.07),c,0,.56,.45,-.14],...noInk([.62,.74,.86].map(y=>[box(.34,.045,.05),BONE,0,y+.06,.42])),...belt(.47,.47,'#241f2c',BONE),...cape('#2b2540',c,1.05,1,.64,-.44),...[-.34,0,.34].map(x=>[cone(.15,.34,4),'#2b2540',x,.2,-.66,Math.PI]),...sleeves('#47505f',{r:.16,wide:.14,glove:'#2f3540',left:[.56,.6,.24]}),
  ...both(s=>[plate('#8d929d',[[-.2,-.16],[-.2,.2],[-.1,.33],[.1,.33],[.2,.2],[.2,-.16]],.16,s*.5,1.02,-.08,0,-s*.3)]),
  [cyl(.42,.45,.5,14),'#3a4250',0,1.3],dome('#3a4250',.45,1.5,1.52),[box(.56,.13,.1),'#0f1a1c',0,1.36,.4],...noInk(both(s=>[[ball(.075),'#5fe0b4',s*.15,1.37,.45],[ball(.035),'#ffffff',s*.15,1.38,.51]])),[box(.09,.5,.1),BONE,0,1.24,.44],...both(s=>[limb(BONE,s*.38,1.62,0,s*.66,1.95,-.06,.09,.02)]),[cyl(.47,.47,.08,14),BONE,0,1.55]]),
 leg:legs('#2f3540','#47505f',.24),
 arm:sculpt([...blade(.32,1.5,.13,.2,'#a8f5dc','#3fae90',1.02),...noInk([[box(.06,1,.15),'#e8fff8',0,.78]]),[box(.6,.13,.18),'#2f3540',0,.2],...both(s=>[[ball(.1),BONE,s*.32,.2]]),[cyl(.055,.055,.38,8),'#241f2c'],[ball(.1),'#5fe0b4',0,-.22],[ball(.14),'#2f3540']])
}));
// 교황: 바닥까지 끌리는 흰 예복과 금빛 망토, 삼중관, 이중 십자가 지팡이
const popeParts=COL.map(c=>({
 body:sculpt([bell(HOLY_W,.3,.66,1.02,.6),[cyl(.655,.68,.1,18),GOLD_C,0,.15],...both(s=>[[box(.17,.82,.06),c,s*.17,.6,.5,-.28]]),...noInk(both(s=>[[box(.1,.1,.07),GOLD_C,s*.17,.36,.6,-.28,.785],[box(.1,.1,.07),GOLD_C,s*.17,.64,.52,-.28,.785]])),...cape('#e0b04a',c,1.25,1.12,.62,-.42),...sleeves(HOLY_W,{wide:.2,left:[.46,.86,.4]}),[cyl(.3,.52,.24,18),'#e0b04a',0,.98],[cyl(.52,.54,.06,18),GOLD_C,0,.86],[ball(.1),c,0,.94,.46],
  [ball(.45),SKIN,0,1.4],...gaze(1.37,.41,'#f3efe2',-.1),[ball(.3).scale(1.1,.9,.6),'#f3efe2',0,1.12,.3],[ball(.34).scale(1.35,1,.8),'#f3efe2',0,1.34,-.2],
  [cyl(.46,.44,.24,16),HOLY_W,0,1.72],[cyl(.4,.46,.26,16),HOLY_W,0,1.97],[cyl(.2,.39,.32,16),HOLY_W,0,2.24],...[[1.65,.475],[1.88,.465],[2.11,.41]].map(([y,r])=>[cyl(r,r,.08,16),GOLD_C,0,y]),[ball(.1),GOLD_C,0,2.45],[box(.06,.26,.06),GOLD_C,0,2.62],[box(.2,.06,.06),GOLD_C,0,2.65],[ball(.08),c,0,1.88,.46]]),
 leg:legs('#cfc7b2','#b5303c',.2),
 arm:sculpt([limb(GOLD_C,0,-.7,0,0,1.6,0,.05),limb(GOLD_C,-.3,1.25,0,.3,1.25,0,.055),limb(GOLD_C,-.2,1.5,0,.2,1.5,0,.05),[new T.TorusGeometry(.17,.04,8,18),'#fff3b0',0,1.25],[ball(.1),'#ffffff',0,1.25],[ball(.09),c,0,1.66],[ball(.14),HOLY_W]])
}));
// 성전사의 영혼: 푸르게 비치는 갑옷과 투구만 남은 옛 성전사. 발 대신 흩어지는 옷자락, 빛의 검과 방패
const crusaderParts=COL.map(c=>({
 body:sculpt([bell('#a9d4f5',.3,.46,.7,.6),...[...Array(6)].map((_,i)=>{const a=i*TAU/6;return[cone(.17,.36,5),'#86bdec',Math.sin(a)*.34,.2,Math.cos(a)*.34,Math.PI]}),[box(.24,.56,.06),'#ffffff',0,.6,.42,-.2],...noInk([[box(.07,.36,.05),c,0,.64,.46,-.2],[box(.2,.07,.05),c,0,.72,.45,-.2]]),...sleeves('#a9d4f5',{glove:'#d6ecff',left:[.46,.74,.32],hand:false}),...pads('#d6ecff',.2,.42,.98),
  [cyl(.4,.43,.56,14),'#d6ecff',0,1.28],dome('#d6ecff',.42,1.4,1.54),[box(.52,.1,.08),'#2c4a78',0,1.34,.38],...noInk(both(s=>[[ball(.055),'#ffffff',s*.14,1.34,.43]])),[box(.08,.46,.08),GOLD_C,0,1.26,.41],...noInk([[new T.TorusGeometry(.33,.04,8,26).rotateX(Math.PI/2),'#ffe9a0',0,2.06]]),
  plate('#ffffff',[[-.32,.4],[.32,.4],[.32,-.04],[0,-.48],[-.32,-.04]],.08,.42,.74,.42),...noInk([[box(.1,.62,.04),c,.42,.76,.53],[box(.46,.1,.04),c,.42,.86,.53]])]),
 leg:sculpt([[cone(.13,.34,6),'#86bdec',0,-.1,0,Math.PI]]),
 arm:sculpt([...blade(.2,1.15,.1,.18,'#ffffff','#9fd0ff',.9),[box(.42,.1,.14),GOLD_C,0,.18],[cyl(.045,.045,.28,8),'#5a86b8'],[ball(.12),'#d6ecff']])
}));
// 봉인된 궤: 금테를 두르고 사슬로 묶은 검은 궤가 발톱 달린 다리로 걸어 다님. 벌어진 뚜껑 틈에서 붉은 눈이 내다보고, 봉인 부적이 붙어 있음. 한쪽의 쇠사슬 추로 때림
const casketParts=COL.map(c=>({
 body:sculpt([[box(1.06,.72,.78),'#33283a',0,.68],[box(1.16,.12,.88),GOLD_C,0,.32],[box(1.14,.1,.86),GOLD_C,0,1.02],...both(s=>[[box(.12,.74,.86),GOLD_C,s*.5,.67]]),
  ...noInk([[box(.98,.16,.7),'#ff5a2a',0,1.13],[box(.8,.1,.74),'#ffd65a',0,1.13]]),...both(s=>[[ball(.09),'#ff2a1a',s*.2,1.14,.38]]),...noInk(both(s=>[[ball(.04),'#fff0c8',s*.2,1.15,.46]])),
  [new T.CylinderGeometry(.44,.44,1.08,16,1,false,0,Math.PI).rotateZ(Math.PI/2),'#3d3046',0,1.24,-.02,-.12],...[-.44,0,.44].map(x=>[new T.TorusGeometry(.45,.055,6,16,Math.PI).rotateY(Math.PI/2),GOLD_C,x,1.24,-.02,-.12]),
  [box(.44,.74,.05),c,0,.66,.42],...noInk([[box(.09,.46,.05),GOLD_C,0,.66,.46],[box(.3,.09,.05),GOLD_C,0,.75,.46]]),...both(s=>[[box(.17,.4,.04),'#f3e6c0',s*.33,.72,.43,0,0,s*.14],...noInk([[box(.04,.26,.03),'#b5303c',s*.33,.73,.46,0,0,s*.14],[box(.11,.04,.03),'#b5303c',s*.33,.78,.46,0,0,s*.14]])]),
  ...both(s=>[...Array(7)].map((_,i)=>[new T.TorusGeometry(.085,.03,5,10),STEEL_D,s*(.5-i*.15),.42+i*.12,.5,0,i%2?.9:.2,s*.9])),[new T.TorusGeometry(.13,.045,6,14),STEEL_D,.62,.92,0,0,Math.PI/2],[new T.TorusGeometry(.13,.045,6,14),STEEL_D,-.62,.92,0,0,Math.PI/2]]),
 leg:sculpt([limb(GOLD_C,0,.06,0,0,-.22,.02,.11,.08),[ball(.13),'#c9922e',0,-.24,.06],...[-.09,0,.09].map(x=>[cone(.045,.16,5),BONE,x,-.28,.2,Math.PI/2])]),
 arm:sculpt([...[...Array(5)].map((_,i)=>[new T.TorusGeometry(.08,.03,5,10),STEEL_D,0,.08+i*.13,0,0,i%2?Math.PI/2:0]),[ball(.22),'#3a3f4b',0,.86],...[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]].map(([x,y,z])=>[cone(.07,.18,5),STEEL_D,x*.26,.86+y*.26,z*.26,z*Math.PI/2,0,-x*Math.PI/2])])
}));
// 풀려난 악마: 굽은 큰 뿔과 넓은 박쥐 날개, 갈라진 가슴에서 불길이 비치는 거대한 붉은 악마. 팔목에는 끊어진 봉인의 사슬
const fiendParts=COL.map(c=>({
 body:sculpt([[ball(.56).scale(1.15,1,.85),'#8e2430',0,1.12],[ball(.4).scale(1.1,.9,.85),'#6d1a28',0,.66],[box(.5,.42,.1),c,0,.42,.34,-.12],...belt(.46,.52,'#241a24',GOLD_C),
  ...noInk([limb('#ffb03a',0,1.4,.46,-.06,1.18,.5,.04),limb('#ffb03a',-.06,1.18,.5,.07,1.02,.49,.045),limb('#ffb03a',.07,1.02,.49,0,.8,.4,.03),limb('#ff7a2e',-.06,1.18,.5,-.3,1.28,.4,.025),limb('#ff7a2e',.07,1.02,.49,.3,1.08,.4,.025)]),
  ...both(s=>[[ball(.27),'#a52c38',s*.62,1.32],[cone(.1,.34,6),BONE,s*.7,1.62,-.04,0,0,-s*.35],[cone(.07,.24,6),BONE,s*.86,1.46,-.04,0,0,-s*.9]]),
  limb('#8e2430',-.64,1.26,.04,-.86,.86,.2,.17,.14),limb('#6d1a28',-.86,.86,.2,-.74,.58,.42,.14,.17),[new T.TorusGeometry(.17,.05,6,14).rotateX(1),STEEL_D,-.79,.7,.33],...[0,1,2].map(i=>[new T.TorusGeometry(.065,.025,5,10),STEEL_D,-.86,.56-i*.1,.3,0,i%2?1.2:.2]),...[-.1,0,.1].map(x=>[cone(.045,.22,5),BONE,-.72+x,.46,.52,2.4]),
  [ball(.42),'#a52c38',0,1.82,.12],[box(.46,.2,.3),'#8e2430',0,1.62,.32],...both(s=>[[ball(.09),'#ffd65a',s*.17,1.86,.46],[cone(.045,.17,5),BONE,s*.14,1.72,.48]]),...noInk(both(s=>[[box(.24,.07,.07),'#3a0f18',s*.18,1.98,.46,0,0,s*.42],[ball(.035),'#5a1010',s*.17,1.86,.54]])),
  ...both(s=>[limb('#2f2430',s*.28,2.08,.06,s*.66,2.3,.02,.14,.11),limb('#2f2430',s*.66,2.3,.02,s*.68,2.72,.14,.11,.07),limb(BONE,s*.68,2.72,.14,s*.46,2.98,.24,.07,.015)]),...both(s=>batWing(s,'#5a1626','#2a1a24',1.5,.22,1.25,-.4)),
  ...flame(0,2.22,-.08,.6)]),
 leg:sculpt([limb('#6d1a28',0,.08,0,0,-.14,-.02,.18,.13),[box(.26,.17,.36),'#2a1a24',0,-.24,.06],...[-.08,.08].map(x=>[cone(.05,.14,5),BONE,x,-.27,.28,Math.PI/2])]),
 arm:sculpt([[ball(.2),'#8e2430'],limb('#8e2430',0,0,0,0,.4,.06,.16,.2),[new T.TorusGeometry(.19,.05,6,14).rotateX(Math.PI/2),STEEL_D,0,.24,.03],...[0,1,2].map(i=>[new T.TorusGeometry(.065,.025,5,10),STEEL_D,.2,.16-i*.1,.04,0,i%2?1.2:.2]),[ball(.2),'#a52c38',0,.48,.08],...[-.14,0,.14].map(x=>[cone(.055,.36,5),BONE,x,.76,.14,.25,0,-x])])
}));
// 광신도: 깊은 후드와 붉은 눈, 몸에 감은 사슬, 심지에 불이 붙은 커다란 검은 폭탄
const zealotParts=COL.map(c=>({
 body:sculpt([[cyl(.27,.44,.66,16),'#7b4a3a',0,.6],...[-.3,-.1,.12,.32].map(x=>[cone(.11,.24,4),'#6a3d30',x,.26,.3-Math.abs(x)*.3,Math.PI]),...belt(.4,.5,c),...sleeves('#7d45b0',{wide:.14,left:[.5,.66,.24]}),limb(STEEL_D,-.3,.92,.22,.34,.6,.36,.04),limb(STEEL_D,.3,.92,.22,-.34,.6,.36,.04),
  [ball(.42),'#e8bf9a',0,1.24,.02],[ball(.09),'#ff4a3a',-.16,1.22,.4],[ball(.09),'#ff4a3a',.16,1.22,.4],...noInk(both(s=>[[box(.2,.05,.05),'#3b2417',s*.17,1.36,.42,0,s*.4]])),dome('#7d45b0',.54,1.5,1.3,-.08),[new T.TorusGeometry(.46,.075,8,18),'#9a5fd0',0,1.28,.14,-.12],limb('#7d45b0',0,1.72,-.15,0,2.02,-.42,.26,.03,12),[cyl(.3,.48,.18,16),'#9a5fd0',0,.94],
  [ball(.56),'#23262f',0,.95,-.8],...noInk([[ball(.1).scale(1.4,1,.6),'#e8ecf2',-.26,1.3,-1.12,.6]]),[cyl(.18,.19,.16,12),'#5a6172',0,1.52,-.86],limb('#d8b07a',0,1.58,-.88,.1,1.88,-.98,.035),[ball(.13),'#ffb03a',.1,1.93,-1],...noInk([[ball(.07),'#fff3b0',.1,1.95,-.9]])]),
 leg:legs('#5a3d2b','#3b2f2a',.19),
 arm:sculpt([limb('#a9713f',0,-.2,0,0,.68,0,.045,.06),[cyl(.12,.09,.16,8),'#3b2f2a',0,.7],...flame(0,.85,0,.85),[ball(.13),SKIN]])
}));
// 성기사: 금테 두른 흰 판금 갑옷, 날개 달린 투구, 긴 망토, 큰 망치
const paladinParts=COL.map(c=>({
 body:sculpt([[cyl(.46,.52,.2),STEEL,0,.4],[cyl(.38,.48,.64,16),HOLY_W,0,.7],[box(.36,.62,.07),c,0,.56,.45,-.12],...noInk([[box(.11,.42,.05),GOLD_C,0,.64,.5,-.12],[box(.28,.1,.05),GOLD_C,0,.72,.49,-.12]]),...belt(.48,.48,GOLD_C,c),...cape(c,GOLD_C,1.1,1.08,.66,-.45),...sleeves(STEEL,{r:.16,wide:.14,glove:HOLY_W,left:[.56,.6,.2]}),...pads(HOLY_W,.27,.47,1.01,GOLD_C),
  [cyl(.42,.46,.54,16),HOLY_W,0,1.3],dome(HOLY_W,.45,1.57,1.55),[cyl(.47,.47,.09,16),GOLD_C,0,1.56],...noInk([[box(.56,.11,.1),'#1d2433',0,1.41,.42]]),[box(.1,.5,.1),GOLD_C,0,1.26,.45],...both(s=>[feather('#ffffff',.22,.72,s*.43,1.5,-.04,s,.35),feather('#dfe6ee',.2,.56,s*.45,1.47,-.02,s,.75),feather(GOLD_C,.16,.36,s*.46,1.45,.03,s,1.1)])]),
 leg:legs(STEEL,HOLY_W,.24),
 arm:sculpt([limb(SADDLE,0,-.4,0,0,1.25,0,.06),[ball(.1),GOLD_C,0,-.42],[box(.42,.4,.6),STEEL,0,1.25],[box(.5,.48,.14),STEEL_L,0,1.25,.36],[box(.5,.48,.14),STEEL_L,0,1.25,-.36],[box(.46,.44,.16),GOLD_C,0,1.25],[cone(.1,.24,6),GOLD_C,0,1.55],[ball(.16),HOLY_W]])
}));
// 사령술사: 해진 어두운 두건 옷, 빛나는 눈, 뼈 장식, 해골 지팡이
const necroParts=COL.map(c=>({
 body:sculpt([bell('#453a63',.27,.56,.86,.64),...[...Array(9)].map((_,i)=>{const a=i*TAU/9;return[cone(.2,.36,4),'#352c4d',Math.sin(a)*.44,.24,Math.cos(a)*.44,Math.PI]}),[box(.22,.62,.06),c,0,.62,.43,-.24],...noInk([[box(.1,.1,.05),'#b48cff',0,.7,.46,-.24,.785]]),...sleeves('#453a63',{wide:.18,glove:'#cfd6c4',left:[.5,.68,.3]}),[cyl(.3,.46,.16,16),c,0,.98],...[-.28,-.1,.1,.28].map(x=>[cone(.05,.2,5),BONE,x,.88,.46-Math.abs(x)*.4,Math.PI]),
  [ball(.4),'#cfd6c4',0,1.3,.02],[ball(.085),'#c9a0ff',-.15,1.28,.38],[ball(.085),'#c9a0ff',.15,1.28,.38],...noInk(both(s=>[[ball(.04),'#ffffff',s*.15,1.29,.45]])),dome('#453a63',.53,1.5,1.38,-.08),[new T.TorusGeometry(.45,.075,8,18),'#5a4d80',0,1.34,.12,-.12],limb('#453a63',0,1.78,-.14,0,2.14,-.48,.28,.03,12),
  [ball(.13),'#b48cff',.52,.92,.36],...noInk([[ball(.07),'#f1eaff',.5,.95,.45]])]),
 leg:legs('#352c4d','#2b2540',.2),
 arm:sculpt([limb('#57483a',0,-.6,0,.05,.4,0,.055,.05),limb('#57483a',.05,.4,0,0,1.2,0,.05,.06),[ball(.25),BONE,0,1.45],[box(.26,.16,.22),BONE,0,1.24,.06],...noInk([[ball(.075),'#2b2540',-.095,1.45,.2],[ball(.075),'#2b2540',.095,1.45,.2],[ball(.04),'#c9a0ff',-.095,1.45,.26],[ball(.04),'#c9a0ff',.095,1.45,.26],[box(.03,.12,.04),'#2b2540',0,1.22,.17]]),...both(s=>[limb(BONE,s*.16,1.6,0,s*.36,1.92,0,.06,.015)]),[ball(.13),'#cfd6c4']])
}));
// 혼혈 천사: 한쪽은 흰 깃털 날개, 한쪽은 어두운 날개. 머리 위의 고리와 빛나는 짧은 지팡이
const DARK_W='#4a3f66';
const angelParts=COL.map(c=>({
 body:sculpt([bell(HOLY_W,.25,.48,.82,.62),[cyl(.475,.5,.08,16),GOLD_C,0,.25],[box(.18,.5,.06),c,0,.6,.37,-.22],[cyl(.32,.34,.1,14),GOLD_C,0,.76],...sleeves(HOLY_W,{wide:.14,left:[.44,.62,.32]}),[cyl(.24,.34,.12),c,0,.96],
  [ball(.44),SKIN,0,1.32],...gaze(1.27,.4,'#c9a040',-.12),dome('#f0d06a',.5,1.45,1.38,-.05),[ball(.36).scale(1.25,1.2,.8),'#f0d06a',0,1.24,-.22],...[-.2,0,.2].map(x=>[cone(.12,.26,6),'#f0d06a',x,1.56,.36-Math.abs(x)*.3,2.6,x]),[new T.TorusGeometry(.32,.055,8,24),'#ffe08a',0,2.06,0,Math.PI/2],...wingOf(-1,'#e6eef8','#ffffff',{len:1.05,w:.28}),...wingOf(1,DARK_W,'#7a68b0',{len:1.05,w:.28})]),
 leg:legs(SKIN,GOLD_C,.17),
 arm:sculpt([limb(GOLD_C,0,-.2,0,0,.85,0,.045),[new T.TorusGeometry(.2,.045,6,16),GOLD_C,0,1.05],[ball(.14),'#fff3b0',0,1.05],...both(s=>[feather('#ffffff',.13,.32,s*.12,.86,0,s,.9)]),[ball(.13),SKIN]])
}));
// 대천사: 금빛 갑옷, 네 장의 흰 날개, 빛살이 있는 큰 고리, 빛나는 검
const seraphParts=COL.map(c=>({
 body:sculpt([bell('#f7f3e6',.3,.52,.78,.62),[cyl(.515,.54,.09,16),GOLD_C,0,.27],[box(.24,.56,.06),c,0,.54,.45,-.22],[cyl(.37,.33,.36,16),GOLD_C,0,.9],...noInk([[box(.09,.24,.05),'#fff3b0',0,.92,.37],[box(.24,.08,.05),'#fff3b0',0,.96,.37]]),...sleeves('#f7f3e6',{r:.13,wide:.11,left:[.56,.62,.24]}),...both(s=>[[cyl(.14,.14,.14,12),GOLD_C,s*.5,.72,.16]]),...pads(GOLD_C,.21,.43,1.04,'#fff3b0'),
  [ball(.42),SKIN,0,1.42],...gaze(1.38,.38,'#d9b860',.16),dome('#fff0b8',.48,1.42,1.48,-.04),[ball(.36).scale(1.25,1.4,.8),'#fff0b8',0,1.28,-.24],[cyl(.45,.45,.08,16),GOLD_C,0,1.6],[ball(.075),c,0,1.61,.45],
  [new T.TorusGeometry(.42,.06,8,28),GOLD_C,0,2.14,-.05,Math.PI/2],
  ...both(s=>[...wingOf(s,'#f3eedd','#ffffff',{n:6,len:1.35,w:.32,a0:.55,a1:2.1,y:1.1,out:.5,up:.5}),...wingOf(s,'#ffe9a0','#fff6d0',{n:4,len:.95,w:.28,a0:1.7,a1:2.75,y:.86,z:-.46,out:.3,up:.02})])]),
 leg:legs('#f7f3e6',GOLD_C,.19),
 arm:sculpt([...sword({w:.27,len:1.6,t:.13,a:'#fffbe4',b:'#ffe08a',gw:.5}),...both(s=>[feather('#ffffff',.16,.4,s*.16,.2,0,s,1.1)]),[ball(.08),c,0,.2,.1]])
}));
// 타천사: 가시 돋은 검은 갑옷, 찢긴 가죽 날개, 큰 뿔, 부서진 고리, 불타는 검
const fallenParts=COL.map(c=>({
 body:sculpt([bell('#2f2937',.32,.5,.76,.62),...[...Array(8)].map((_,i)=>{const a=i*TAU/8;return[cone(.18,.32,4),'#241f2c',Math.sin(a)*.4,.26,Math.cos(a)*.4,Math.PI]}),[box(.24,.56,.06),c,0,.56,.44,-.22],[cyl(.39,.34,.36,16),'#4d4259',0,.9],...noInk([[box(.05,.26,.05),'#ff7a2e',0,.9,.39],[box(.16,.05,.05),'#ff7a2e',0,.94,.39,0,.5]]),...sleeves('#4d4259',{r:.15,wide:.13,glove:'#2c2733',left:[.58,.6,.26]}),...pads('#4d4259',.22,.44,1.04,'#8a2a30'),...both(s=>[[cone(.1,.42,6),'#8a2a30',s*.6,1.26,0,0,-s*.6]]),
  [ball(.42),'#d9c0b4',0,1.42],[ball(.085),'#ff3a2a',-.15,1.38,.38],[ball(.085),'#ff3a2a',.15,1.38,.38],...noInk(both(s=>[[box(.2,.055,.05),'#2a2030',s*.16,1.52,.38,0,s*.4]])),dome('#2f2538',.48,1.4,1.48,-.05),[ball(.34).scale(1.2,1.5,.8),'#2f2538',0,1.24,-.26],...both(s=>[limb('#a03540',s*.26,1.78,.05,s*.52,2.02,.08,.12,.085),limb('#a03540',s*.52,2.02,.08,s*.44,2.38,.16,.085,.015)]),
  [new T.TorusGeometry(.4,.05,8,16,4.4),'#9a7440',0,2.4,-.05,Math.PI/2+.15],...both(s=>batWing(s,'#4a2434','#2a2433',1.15))]),
 leg:legs('#2c2733','#4d4259',.21),
 arm:sculpt([...blade(.3,1.5,.12,.2,'#ff7a2e','#b52a22',1.05),...noInk([[box(.07,1.05,.15),'#ffd65a',0,.8]]),...[.55,.95,1.3].map((y,i)=>[cone(.09,.3,5),'#ff7a2e',i%2?.17:-.17,y+.08,0,0,i%2?-.35:.35]),[box(.58,.13,.18),'#2c2733',0,.2],...both(s=>[[cone(.07,.22,5),'#8a2a30',s*.32,.26,0,0,-s*.9]]),[cyl(.055,.055,.36,8),'#2c2733'],[ball(.09),'#8a2a30',0,-.2],[ball(.14),'#2c2733']])
}));
// 해골 병사: 휜 갈비뼈와 등뼈, 금 간 머리, 찢긴 천, 이 빠진 칼과 깨진 방패
const skeletonParts=COL.map(c=>({
 body:sculpt([limb(BONE,0,.36,-.04,0,1.05,-.04,.07),...[.94,.79,.65].map((y,i)=>[new T.TorusGeometry(.25-i*.03,.045,6,14).scale(1,.75,1),BONE,0,y,.02,Math.PI/2]),[box(.36,.15,.26),BONE,0,.4],plate(c,[[-.2,.2],[.2,.2],[.16,-.2],[.05,-.08],[-.04,-.24],[-.16,-.1]],.05,0,.32,.14),limb(BONE,-.32,1,0,.32,1,0,.055),limb(BONE,-.32,1,0,-.5,.77,.13,.055),limb(BONE,.32,1,0,.5,.7,.2,.055),
  [ball(.41),BONE,0,1.38],[box(.4,.2,.32),BONE,0,1.07,.13],...noInk([...both(s=>[[ball(.125),'#1d2433',s*.16,1.35,.3],[ball(.045),'#7dffb0',s*.16,1.35,.41]]),[cone(.05,.1,3),'#1d2433',0,1.21,.4],...[-.1,0,.1].map(x=>[box(.03,.13,.03),'#1d2433',x,1.06,.29]),[box(.03,.22,.03),'#8d8672',.16,1.62,.3,-.75,.4],[box(.03,.13,.03),'#8d8672',.22,1.55,.31,-.6,-.6]]),
  plate('#8a5a33',[[-.26,.28],[.05,.3],[.12,.16],[.28,.22],[.26,-.1],[.02,-.32],[-.24,-.14]],.08,.52,.68,.26),[ball(.09),STEEL_D,.52,.68,.36]]),
 leg:sculpt([limb(BONE,0,0,0,0,-.28,0,.055),[box(.15,.09,.28),BONE,0,-.29,.06]]),
 arm:sculpt([plate('#9aa1ab',[[-.09,0],[-.09,.4],[-.04,.45],[-.09,.52],[-.09,.8],[.03,.98],[.09,.75],[.09,.3],[.03,.24],[.09,.18],[.09,0]],.06,0,.2,-.03),[box(.34,.09,.13),'#57483a',0,.2],[cyl(.045,.045,.3,6),'#57483a'],[ball(.1),BONE]])
}));
// 용아병: 용의 두개골을 투구로 쓴 뼈 병사. 뿔과 등의 가시, 어금니로 만든 굽은 칼, 비늘 방패
const fangParts=COL.map(c=>({
 body:sculpt([[cyl(.24,.38,.5,10),'#4a4152',0,.62],...[.5,.7,.9].map((y,i)=>[box(.5-i*.04,.08,.1),BONE,0,y,.3]),plate(c,[[-.2,.2],[.2,.2],[.12,-.3],[-.12,-.3]],.05,0,.34,.36),...pads(BONE,.18,.38,1),...both(s=>[[cone(.08,.36,5),BONE,s*.5,1.2,0,0,-s*.6]]),limb(BONE,-.28,.95,0,-.5,.77,.13,.08),limb(BONE,.28,.95,0,.5,.7,.2,.08),
  [ball(.38),'#3a3242',0,1.34],[box(.62,.3,.66),BONE,0,1.56,.06],[box(.42,.2,.42),BONE,0,1.44,.48],...noInk(both(s=>[[ball(.075),'#ff9d2e',s*.17,1.35,.34],[cone(.04,.14,4),'#ffffff',s*.14,1.3,.6,Math.PI]])),...both(s=>[limb(BONE,s*.24,1.7,-.12,s*.44,1.98,-.32,.1,.07),limb(BONE,s*.44,1.98,-.32,s*.42,2.3,-.38,.07,.015)]),...[1.3,1,.7].map(y=>[cone(.08,.3,4),BONE,0,y,-.4,-1.2]),
  [cyl(.34,.34,.1,8),'#4a4152',.52,.7,.3,Math.PI/2],[cyl(.24,.24,.1,8),c,.52,.7,.34,Math.PI/2],[cone(.09,.26,5),BONE,.52,.7,.48,Math.PI/2]]),
 leg:sculpt([limb(BONE,0,0,0,0,-.26,0,.08),[box(.18,.1,.32),'#4a4152',0,-.29,.05]]),
 arm:sculpt([limb(BONE,0,.2,0,.02,.7,.06,.12,.1),limb(BONE,.02,.7,.06,0,1.2,.3,.1,.015),[box(.36,.1,.16),'#4a4152',0,.2],[cyl(.05,.05,.34,6),SADDLE_D],[ball(.12),BONE]])
}));
// 성국 건물. 결계석: 받침 위의 빛나는 수정, 결계: 반투명한 빛의 벽, 수호상: 받침 위에 굳어 있다가 깨어나 걸어 다니는 석상
const wardstoneParts=COL.map(c=>build([[cyl(.6,.7,.25,8),'#a9adb8',0,.12],[cyl(.45,.55,.2,8),c,0,.34],[cone(.34,.95,6),'#9fe0ff',0,1.35],[cone(.34,.5,6),'#7cc4f0',0,.66,0,Math.PI],
 ...[0,1,2,3].map(i=>[box(.14,.6,.14),HOLY_W,Math.cos(i*1.571+.785)*.55,.5,Math.sin(i*1.571+.785)*.55])]));
const barrierParts=COL.map(c=>build([[box(1.6,1.15,.1),'#9fe0ff',0,.62],[box(1.66,.1,.16),c,0,1.22],[box(1.66,.1,.16),c,0,.08],[box(.1,1.25,.16),HOLY_W,-.8,.64],[box(.1,1.25,.16),HOLY_W,.8,.64],[box(.42,.42,.14),'#ffffff',0,.64,0,0,Math.PI/4]]));
// plinth: 받침(깨어나면 제자리에 남음), body, leg, arm: 걸어 다니는 석상(발바닥이 0), glow: 깨어나면 켜지는 눈과 금 간 틈의 빛
const STONE='#b4b8c0',STONE_D='#8d929d',statueParts=COL.map(c=>({
 plinth:sculpt([[box(1.2,.28,1.2),STONE_D,0,.14],[box(1,.16,1),c,0,.36]]),
 body:sculpt([[cyl(.45,.34,.62,8),STONE,0,.9],[cyl(.37,.4,.13,8),GOLD_C,0,.58],[box(.3,.34,.08),c,0,.42,.34,-.08],[box(.3,.34,.08),c,0,.42,-.34,.08],
  ...both(s=>[[ball(.25).scale(1.1,.9,1.1),STONE_D,s*.48,1.14]]),limb(STONE,-.46,1.08,0,-.6,.74,.18,.15,.12),limb(STONE,.46,1.08,0,.56,.74,.24,.15,.12),
  [cyl(.36,.36,.1,14),STONE_D,.6,.76,.36,Math.PI/2],[cyl(.25,.25,.05,14),c,.6,.76,.42,Math.PI/2],[ball(.09),GOLD_C,.6,.76,.45],
  [ball(.31),STONE,0,1.5],[cyl(.335,.35,.12,14),c,0,1.62],[box(.09,.3,.12),STONE_D,0,1.44,.29],...noInk([...both(s=>[[box(.15,.07,.05),'#4d5360',s*.14,1.5,.29]]),[box(.04,.26,.03),'#6d7280',-.14,.98,.41,-.1,.5],[box(.04,.2,.03),'#6d7280',-.06,.83,.38,-.1,-.5]])]),
 leg:sculpt([[box(.26,.4,.3),STONE,0,-.2],[box(.32,.14,.42),STONE_D,0,-.43,.05]]),
 arm:sculpt([[ball(.15),STONE],[cyl(.2,.08,1.15,8),'#8a5a33',0,.5],[cyl(.225,.215,.1,8),STEEL_D,0,.92],[cyl(.17,.155,.08,8),STEEL_D,0,.55]]),
 glow:build([...both(s=>[[box(.13,.05,.05),'#ffe98a',s*.14,1.5,.32]]),[box(.02,.22,.03),'#ffe08a',-.14,.98,.43,-.1,.5],[box(.02,.16,.03),'#ffe08a',-.06,.83,.4,-.1,-.5]])
}));
const makePlinth=side=>{const g=new T.Group();g.add(statueParts[side].plinth.clone());return g};
function makeStatue(side,ghost){
 const p=statueParts[side],g=new T.Group(),fig=new T.Group(),[plinth,body,l,r,arm,glow]=[p.plinth,p.body,p.leg,p.leg,p.arm,p.glow].map(o=>o.clone());
 l.position.set(-.2,.5,0);r.position.set(.2,.5,0);arm.position.set(-.6,.72,.2);glow.visible=false;fig.add(body,l,r,arm,glow);fig.position.y=.44;g.add(plinth,fig);
 if(ghost)asGhost(g);blob(g,side,1.3);g.userData={fig,plinth,l,r,arm,glow};return g;
}
const WINE='#7a3148',WOOD='#a9713f';
// 학회 유닛
const NAVY='#3d3470',ICE='#8fe3ff',ICE_L='#dff1fb',CLAY='#c99b78',CLAY_D='#a4785a';
// 마법사 모자: 살짝 처진 챙, 뒤로 꺾인 끝. w는 챙의 반지름
const mageHat=(y,col,band,w=.72)=>{const k=w/.72;return[[cyl(w*.9,w*1.04,.09,22),col,0,y],limb(col,0,y+.02,0,0,y+.46*k,-.06,w*.62,w*.36,16),[ball(w*.355),col,0,y+.46*k,-.06],limb(col,0,y+.46*k,-.06,.1*k,y+.86*k,-.36*k,w*.34,.03,12),[cyl(w*.6,w*.635,.13,16),band,0,y+.1],[box(.17*k,.17*k,.07),GOLD_C,0,y+.11,w*.62]]};
// 네 갈래 별
const starOf=(col,r,x,y,z,d=.1)=>plate(col,[...Array(8)].map((_,i)=>{const a=i*TAU/8,q=i%2?r*.42:r;return[Math.sin(a)*q,Math.cos(a)*q]}),d,x,y,z-d/2);
// 견습 법사: 큰 모자, 어깨 망토, 옆구리에 낀 책, 별 지팡이
const adeptParts=COL.map(c=>({
 body:sculpt([bell(c,.27,.52,.84,.6),[cyl(.515,.54,.09,16),'#ffffff',0,.22],[box(.18,.62,.06),'#ffffff',0,.56,.43,-.24],...belt(.4,.6,SADDLE_D),...sleeves(c,{wide:.16,left:[.5,.62,.28]}),[cyl(.28,.46,.22,16),NAVY,0,.94],[ball(.08),GOLD_C,0,.96,.4],
  [ball(.44),SKIN,0,1.3],...gaze(1.25,.4,'#8a5530',-.14),[ball(.36).scale(1.25,1,.8),'#a8642e',0,1.24,-.2],...[-.24,.02,.24].map(x=>[cone(.11,.24,6),'#a8642e',x,1.46,.38-Math.abs(x)*.35,2.7,x]),...mageHat(1.58,NAVY,c),
  [box(.4,.5,.2),WINE,.54,.66,.32],...noInk([[box(.05,.44,.16),'#fff6e0',.75,.66,.32]]),starOf(GOLD_C,.13,.54,.66,.44,.04)]),
 leg:legs('#5b6577',SADDLE_D,.2),
 arm:sculpt([limb(WOOD,0,-.45,0,0,.9,0,.05,.045),[cyl(.1,.05,.12,8),GOLD_C,0,.88],starOf('#ffe08a',.28,0,1.14,0,.12),...noInk([[ball(.08),'#ffffff',0,1.14,.06]]),[ball(.13),SKIN]])
}));
// 찰흙 골렘: 넓은 어깨와 빛나는 눈, 손자국 난 찰흙 몸, 이끼
const golemParts=COL.map(c=>({
 body:sculpt([[box(.8,.3,.6),CLAY_D,0,.5],[box(1.08,.75,.74),CLAY,0,.92],[box(1.24,.2,.8),c,0,1.32],[new T.DodecahedronGeometry(.3,0),CLAY,-.62,1.28,0],[new T.DodecahedronGeometry(.34,0),CLAY,.66,1.28,0],[box(.62,.48,.56),CLAY,0,1.66,.08],[box(.66,.13,.2),CLAY_D,0,1.84,.3],...noInk([...both(s=>[[box(.16,.13,.05),ICE,s*.16,1.69,.37]]),[box(.24,.05,.05),'#6b4a36',0,1.52,.37],[box(.3,.05,.03),CLAY_D,-.3,.72,.38,0,.5],[box(.22,.05,.03),CLAY_D,.34,.66,.38,0,-.7]]),
  [box(.42,.42,.1),c,0,.98,.38,0,Math.PI/4],...noInk([[box(.2,.2,.08),'#fff3b0',0,.98,.42,0,Math.PI/4]]),limb(CLAY_D,.72,1.15,0,.8,.72,.1,.17,.2,8),[box(.42,.42,.46),CLAY,.82,.52,.14],...[-.12,.02,.16].map(x=>[box(.12,.16,.12),CLAY_D,.8+x,.36,.36]),[ball(.2).scale(1.2,.6,1),'#7fb35a',-.6,1.56,.02],[ball(.15).scale(1.2,.6,1),'#7fb35a',.16,1.92,0],limb('#7fb35a',.16,1.94,0,.22,2.14,.02,.03),[ball(.06),'#ffe08a',.22,2.16,.02]]),
 leg:sculpt([[box(.34,.3,.38),CLAY_D,0,-.08],[box(.4,.16,.5),CLAY,0,-.27,.05]]),
 arm:sculpt([limb(CLAY_D,-.2,.4,-.12,-.26,.1,0,.18,.2,8),[box(.44,.44,.48),CLAY,-.27,-.12,.08],...[-.14,0,.14].map(x=>[box(.12,.16,.12),CLAY_D,-.27+x,-.28,.3])])
}));
// 룬 골렘: 푸른 돌 몸에 빛나는 룬과 수정. 꼬마 골렘: 머리가 큰 작은 골렘. 거대 골렘: 바위 어깨와 달아오른 심장 (크기는 GOLEM_SIZE)
const RUNE='#d3bcff',RUNE_S='#8f9ab5',RUNE_D='#66708f';
const runegolemParts=COL.map(c=>({
 body:sculpt([[box(.8,.3,.6),RUNE_D,0,.5],[box(1.08,.75,.74),RUNE_S,0,.92],[box(1.24,.2,.8),c,0,1.32],[box(.42,.42,.6),RUNE_S,-.64,1.26,0,0,.3],[box(.42,.42,.6),RUNE_S,.64,1.26,0,0,-.3],[box(.62,.5,.56),RUNE_S,0,1.68,.08],[box(.68,.12,.2),RUNE_D,0,1.87,.3],...noInk([[box(.46,.12,.05),RUNE,0,1.69,.37],...both(s=>[[box(.06,.32,.04),RUNE,s*.36,.86,.38],[box(.18,.06,.04),RUNE,s*.31,.72,.38]])]),
  [box(.38,.38,.1),RUNE_D,0,.98,.38,0,Math.PI/4],...noInk([[box(.24,.24,.09),RUNE,0,.98,.42,0,Math.PI/4]]),...both(s=>[[cone(.15,.6,5),RUNE,s*.5,1.68,-.16,0,-s*.3],[cone(.1,.38,5),'#b48cff',s*.74,1.56,-.1,0,-s*.65]]),
  limb(RUNE_D,.74,1.1,0,.8,.72,.1,.17,.2,6),[box(.42,.46,.46),RUNE_S,.82,.52,.14],...noInk([[box(.08,.3,.04),RUNE,.82,.54,.39]])]),
 leg:sculpt([[box(.34,.3,.38),RUNE_D,0,-.08],[box(.4,.16,.5),RUNE_S,0,-.27,.05]]),
 arm:sculpt([limb(RUNE_D,-.2,.4,-.12,-.26,.1,0,.18,.2,6),[box(.44,.48,.48),RUNE_S,-.27,-.12,.08],...noInk([[box(.08,.3,.04),RUNE,-.27,-.1,.34]])])
}));
const minigolemParts=COL.map(c=>({
 body:sculpt([[box(.72,.5,.52),RUNE_S,0,.6],[box(.84,.15,.62),c,0,.9],[box(.86,.66,.68),RUNE_S,0,1.32],[box(.9,.13,.24),RUNE_D,0,1.6,.24],...noInk([...both(s=>[[box(.2,.22,.05),RUNE,s*.2,1.34,.36],[box(.07,.08,.03),'#ffffff',s*.2+.04,1.39,.39]]),[box(.18,.05,.05),RUNE_D,0,1.13,.36],[box(.2,.2,.05),RUNE,0,.62,.28,0,Math.PI/4]]),[cone(.13,.42,5),RUNE,.18,1.82,-.05,0,-.25],[cone(.09,.28,5),'#b48cff',-.02,1.76,-.08,0,.2],limb(RUNE_D,.44,.82,0,.56,.6,.1,.12,.14,6),[box(.28,.3,.32),RUNE_S,.58,.46,.14]]),
 leg:sculpt([[box(.28,.26,.32),RUNE_D,0,-.1],[box(.32,.14,.4),RUNE_S,0,-.27,.04]]),
 arm:sculpt([limb(RUNE_D,.08,.1,-.12,-.02,-.12,0,.12,.14,6),[box(.28,.3,.32),RUNE_S,-.04,-.28,.04]])
}));
const giantgolemParts=COL.map(c=>({
 body:sculpt([[box(.92,.36,.7),CLAY_D,0,.46],[box(1.2,.8,.84),CLAY,0,.96],[box(1.02,.16,.86),c,0,.6],[box(.52,.44,.52),CLAY,0,1.6,.2],[box(.58,.13,.2),CLAY_D,0,1.77,.42],...noInk([...both(s=>[[box(.14,.12,.05),'#ffe08a',s*.13,1.62,.47]]),[box(.24,.06,.05),'#ff9d5c',0,1.46,.47],...[[.36,1.12,.7],[-.38,1.08,-.6],[.32,.8,-.5],[-.34,.8,.6]].map(([x,y,r])=>[box(.32,.06,.04),'#ff9d5c',x,y,.43,0,r])]),
  [box(.5,.5,.12),CLAY_D,0,1,.42,0,Math.PI/4],...noInk([[box(.36,.36,.1),'#ff9d5c',0,1,.47,0,Math.PI/4],[box(.18,.18,.1),'#fff3b0',0,1,.5,0,Math.PI/4]]),...both(s=>[[new T.IcosahedronGeometry(.44,0),CLAY_D,s*.7,1.36,0],[new T.DodecahedronGeometry(.24,0),CLAY,s*.86,1.66,-.12],plate(c,[[-.2,.16],[.2,.16],[.16,-.2],[0,-.1],[-.16,-.24]],.06,s*.72,1.32,.38)]),[ball(.24).scale(1.2,.6,1),'#7fb35a',-.6,1.76,.04],[ball(.18).scale(1.2,.6,1),'#7fb35a',.62,1.76,.1],[cone(.16,.4,6),'#5f9a48',-.62,1.98,0],
  limb(CLAY_D,.8,1.15,0,.88,.68,.1,.2,.24,8),[box(.56,.52,.6),CLAY,.9,.42,.16],...[-.18,0,.18].map(x=>[box(.15,.2,.14),CLAY_D,.9+x,.24,.46])]),
 leg:sculpt([[box(.4,.3,.46),CLAY_D,0,-.08],[box(.48,.17,.6),CLAY,0,-.27,.05]]),
 arm:sculpt([limb(CLAY_D,-.24,.42,-.14,-.34,0,0,.2,.24,8),[box(.56,.52,.6),CLAY,-.36,-.26,.06],...[-.18,0,.18].map(x=>[box(.15,.2,.14),CLAY_D,-.36+x,-.44,.36])])
}));
const GOLEM_SIZE={get catapult(){return WIDE?1.35:1.2},minigolem:.6,emberling:.8,firesprite:1.15,salam:1.5,giantgolem:1.9,get siegetower(){return WIDE?2.6:1.7}, // 좁은 화면은 유닛이 이미 크게 보여 덜 키움
 pluto:3,fang:1.1};
// 서리 마법사: 털깃을 두른 연한 옷, 긴 은빛 머리, 얼음 관, 얼음 수정 지팡이
const frosterParts=COL.map(c=>({
 body:sculpt([bell(ICE_L,.26,.58,.94,.6),[cyl(.575,.6,.12,16),'#ffffff',0,.2],[box(.24,.72,.06),c,0,.58,.46,-.24],...noInk([starOf(ICE,.12,0,.5,.52,.04)]),[cyl(.36,.38,.09,14),'#7fb4dc',0,.72],...sleeves(ICE_L,{wide:.18,left:[.48,.68,.32]}),...[...Array(9)].map((_,i)=>{const a=i*TAU/9;return[ball(.11),'#ffffff',Math.sin(a)*.36,.91,Math.cos(a)*.36]}),
  [ball(.44),SKIN,0,1.36],...gaze(1.31,.4,'#8fb6d8',-.08),dome('#c8e2f6',.5,1.42,1.42,-.05),[cyl(.4,.5,.85,14).scale(1,1,.5),'#c8e2f6',0,1.12,-.3],...both(s=>[limb('#c8e2f6',s*.42,1.4,.16,s*.36,.98,.3,.1,.05)]),[cyl(.47,.47,.08,16),'#7fb4dc',0,1.62],...[[-.34,.34,.18],[-.18,.46,.36],[0,.66,.42],[.18,.46,.36],[.34,.34,.18]].map(([x,h,z])=>[cone(.1,h,5),ICE,x,1.62+h/2,z])]),
 leg:legs('#8fb6d8','#5b86b0',.19),
 arm:sculpt([limb('#6f9cc4',0,-.6,0,0,1.15,0,.05),[cone(.21,.56,6),ICE,0,1.66],[cone(.21,.26,6),'#c9f3ff',0,1.25,0,Math.PI],...both(s=>[[cone(.09,.36,5),'#c9f3ff',s*.22,1.42,0,0,-s*.5]]),[ball(.13),SKIN]])
}));
// 공중부양 빗자루: 탄 유닛의 옷자락 아래로 앞뒤로 뻗은 자루와 솔, 진영 색 끈과 매달린 별. mountBroom이 유닛 모형에 붙임
const broomParts=COL.map(c=>sculpt([limb('#b07a45',0,.3,-.9,0,.46,1.4,.065),[ball(.09),GOLD_C,0,.47,1.44],limb('#e8c765',0,.3,-.8,0,.24,-1.7,.13,.36,12),...both(s=>[limb('#c9a040',s*.13,.33,-.95,s*.26,.29,-1.72,.03)]),[cyl(.19,.19,.15,12),c,0,.3,-.84,Math.PI/2],[cyl(.24,.24,.09,12),GOLD_C,0,.29,-1.05,Math.PI/2],...noInk([starOf('#ffe08a',.15,0,.24,1.12,.06)])]));
// 작열의 마녀: 끝이 꺾인 넓은 챙의 검은 모자, 끝이 불타는 긴 붉은 머리, 밑단이 타오르는 검붉은 드레스, 손 위의 불덩이
const pyroParts=COL.map(c=>({
 body:sculpt([bell('#3a1a26',.27,.62,.94,.6),...[...Array(11)].map((_,i)=>{const a=i*TAU/11;return[cone(.15,.38,5),i%2?'#ff7a2e':'#ffc23a',Math.sin(a)*.54,.3,Math.cos(a)*.54,Math.cos(a)*-.2,Math.sin(a)*.2]}),[box(.24,.56,.06),c,0,.7,.4,-.24],...belt(.4,.68,'#c2413c'),...sleeves('#3a1a26',{wide:.2,left:[.52,.64,.3]}),[cyl(.28,.4,.14,14),'#c2413c',0,1],[ball(.08),'#ffd65a',0,1,.38],
  [ball(.43),SKIN,0,1.36],...gaze(1.32,.4,'#a8321e',.24),[cyl(.4,.58,.98,14).scale(1,1,.5),'#d9401e',0,1.06,-.3],...[-.42,-.14,.14,.42].map((x,i)=>[cone(.13,.36,6),i%2?'#ffc23a':'#ff9d2e',x,.5,-.34,Math.PI]),...both(s=>[limb('#d9401e',s*.4,1.5,.16,s*.44,.86,.28,.11,.07),[cone(.08,.26,6),'#ffb03a',s*.44,.76,.29,Math.PI]]),...[-.22,0,.22].map(x=>[cone(.12,.24,6),'#d9401e',x,1.52,.36-Math.abs(x)*.3,2.7,x]),
  [cyl(.78,.82,.08,20),'#2a1420',0,1.64],[cyl(.42,.48,.14,16),c,0,1.74],[cone(.42,.62,14),'#2a1420',0,2.08],limb('#2a1420',.02,2.2,-.02,.34,2.5,-.14,.17,.05),...flame(.4,2.54,-.16,.42),...noInk([starOf('#ffb03a',.13,0,1.76,.46,.05)])]),
 leg:legs('#6b2a20','#2a1420',.2),
 arm:sculpt([limb('#3a1a26',0,-.05,-.05,0,.22,0,.13,.18),[cyl(.18,.18,.08,12),'#c2413c',0,.24],[ball(.14),SKIN,0,.36],...flame(0,.72,0,1.15)])
}));
// 불의 정령: 다리 없이 떠서 달려가는 작은 불덩이. 겹겹의 불꽃 머리, 진영 색 목띠, 양손의 불씨
const emberlingParts=COL.map(c=>({
 body:sculpt([[ball(.52).scale(1,1.05,.95),'#ff7a2e',0,.78],[cone(.4,.62,9),'#e2541f',0,.32,-.06,Math.PI],[cyl(.5,.46,.12,16),c,0,.5],
  ...[[0,1.5,-.04,0,.95,.3],[-.28,1.28,0,.45,.6,.2],[.28,1.28,0,-.45,.6,.2],[0,1.2,-.36,0,.6,.22]].map(([x,y,z,r,h,w])=>[cone(w,h,8),'#ff7a2e',x,y,z,0,r]),
  ...noInk([[ball(.36).scale(1,1,.5),'#ffc23a',0,.76,.34],[cone(.17,.58,8),'#ffd65a',0,1.38,.16],[cone(.1,.36,7),'#ffd65a',-.22,1.22,.18,0,.4],[cone(.1,.36,7),'#ffd65a',.22,1.22,.18,0,-.4]]),...gaze(.86,.5,'#8a2f22',.35),...flame(.62,.66,.16,.6)]),
 leg:sculpt([[cone(.12,.36,6),'#ff9d2e',0,-.06,0,Math.PI]]),
 arm:sculpt(flame(-.08,-.08,.02,.6))
}));
// 거울 환술사: 별이 박힌 보라색 두건, 흰 가면, 금테 손거울, 곁에 떠 있는 거울 조각
const mirrorParts=COL.map(c=>({
 body:sculpt([bell('#7a58b8',.27,.57,.94,.59),[cyl(.565,.59,.09,16),GOLD_C,0,.19],[box(.22,.7,.06),c,0,.58,.45,-.24],[cyl(.37,.39,.1,14),GOLD_C,0,.7],...sleeves('#7a58b8',{wide:.19,left:[.5,.66,.32]}),[cyl(.26,.48,.24,16),'#33264f',0,.97],[ball(.08),GOLD_C,0,.98,.4],
  [ball(.42),SKIN,0,1.34],dome('#3d2e60',.53,1.5,1.4,-.07),[new T.TorusGeometry(.45,.07,8,18),'#574388',0,1.36,.12,-.12],limb('#3d2e60',0,1.8,-.16,0,1.98,-.5,.26,.04,12),plate('#ffffff',[[-.35,.16],[-.12,.12],[0,.06],[.12,.12],[.35,.16],[.3,-.1],[.1,-.13],[0,-.04],[-.1,-.13],[-.3,-.1]],.09,0,1.36,.36),...noInk(both(s=>[[ball(.08).scale(1.2,.8,.5),'#6f4fa8',s*.17,1.38,.46]])),...noInk([starOf(GOLD_C,.13,0,1.72,.38,.05)]),
  ...[[.66,1.3,.1,.3],[.74,.98,-.1,-.4]].map(([x,y,z,r])=>plate('#bff0ff',[[0,.18],[.1,0],[0,-.18],[-.1,0]],.05,x,y,z,0,r))]),
 leg:legs('#33264f','#574388',.19),
 arm:sculpt([limb(GOLD_C,0,-.2,0,0,.55,0,.05),[cyl(.39,.39,.1,20),GOLD_C,0,.92,0,Math.PI/2],[cyl(.3,.3,.14,20),'#9fe0ff',0,.92,0,Math.PI/2],...noInk([[box(.08,.34,.02),'#ffffff',-.08,.96,.075,0,-.6],[box(.04,.24,.02),'#ffffff',.06,.9,.075,0,-.6]]),[ball(.09),c,0,1.34],...both(s=>[[cone(.07,.18,5),GOLD_C,s*.3,1.22,0,0,-s*.7]]),[ball(.13),SKIN]])
}));
// 갈림길의 마녀 헤카테: 보랏빛 로브와 어깨 망토, 길게 늘어진 검은 머리, 이마 위의 초승달 관. 손에 든 것은 길마다 다름(arms: 윗길 횃불, 가운데 길 열쇠, 아랫길 단검)
const WITCH='#6a3fa8',WITCH_D='#3a2166',MOON_C='#ffe9a8';
const crescentPts=(r,n=9)=>{const pts=[];for(let i=0;i<=n;i++){const a=Math.PI*(-.08+1.16*i/n);pts.push([-Math.cos(a)*r,-Math.sin(a)*r])}for(let i=n;i>=0;i--){const a=Math.PI*(-.08+1.16*i/n);pts.push([-Math.cos(a)*r*.98,-Math.sin(a)*r*.58+r*.02])}return pts}; // 끝이 위를 보는 초승달
const hecateParts=COL.map(c=>({
 body:sculpt([bell(WITCH,.28,.66,1,.6),[cyl(.655,.68,.1,18),WITCH_D,0,.15],[box(.26,.76,.06),c,0,.58,.52,-.26],...both(s=>[[box(.06,.76,.08),GOLD_C,s*.17,.58,.52,-.26]]),...cape(WITCH_D,c,1.15,1.05,.66,-.46,.22),...belt(.42,.72,WITCH_D),...sleeves(WITCH,{r:.14,wide:.22,left:[.52,.68,.32]}),[cyl(.3,.52,.2,16),WITCH_D,0,1],[ball(.08),c,0,1.02,.42],
  [ball(.44),SKIN,0,1.42],...gaze(1.37,.41,'#2b1a3d',.14),dome('#2b1a3d',.51,1.46,1.47,-.05),[cyl(.42,.56,1,14).scale(1,1,.5),'#2b1a3d',0,1.08,-.3],...both(s=>[limb('#2b1a3d',s*.43,1.5,.16,s*.42,.9,.3,.11,.05)]),
  [cyl(.5,.5,.08,18),GOLD_C,0,1.66],plate(MOON_C,crescentPts(.44),.1,0,2.2,.1),...noInk([[ball(.07),'#ffffff',0,1.72,.5]])]),
 leg:legs(WITCH_D,'#2b1a3d',.2),
 arms:[
  sculpt([limb('#6b4a30',0,-.42,0,0,.72,0,.06,.09),[cyl(.2,.12,.2,10),GOLD_C,0,.78],...flame(0,1.02,0,1.05),[ball(.14),SKIN]]),
  sculpt([limb(GOLD_C,0,-.3,0,0,1.25,0,.065),[new T.TorusGeometry(.21,.065,8,18),GOLD_C,0,-.52],[box(.34,.12,.1),GOLD_C,-.19,1.2],[box(.26,.12,.1),GOLD_C,-.15,.96],[ball(.1),GOLD_C,0,1.3],[ball(.14),SKIN]]),
  sculpt(sword({w:.24,len:.72,gw:.42,a:'#f4f0ff',b:'#b9a8dc',grip:WITCH_D}))]
}));
// 몸 둘레의 보랏빛 불꽃. 묶음의 몸이 쓰러져 힘을 이어받을 때마다 커짐
const witchFlames=[['#8a3cff',.66,.17,.5,0],['#d9a8ff',.58,.1,.32,.3]].map(([col,r,w,h,turn])=>sculpt(noInk([...Array(9)].map((_,i)=>{const a=(i+turn)*TAU/9;return[cone(w,h*(i%2?1:.75),6),col,Math.sin(a)*r,h*.42,Math.cos(a)*r,Math.cos(a)*-.14,Math.sin(a)*.14]}))));
const witchLevel=u=>{const{atk,trio}=UNITS.hecate;return Math.max(0,Math.min(trio.n-1,Math.round((u?.rage||0)/(atk*trio.up))))}; // 힘을 이어받은 횟수
const WITCH_FIRE=[[.9,.7],[1.2,1.5],[1.5,2.5]]; // 단계마다 불꽃의 [너비, 높이]
// u의 길에 맞는 것을 손에 들고, 이어받은 힘에 맞게 불꽃을 키움. t: 불꽃이 일렁이는 시간
function poseWitch(m,u,t=0){
 const{arms,flames}=m.userData.witch,l=u?.lane??1,[w,h]=WITCH_FIRE[witchLevel(u)];arms.forEach((a,i)=>a.visible=i===l);
 flames.forEach((f,i)=>{f.scale.set(w,h*(1+.16*Math.sin(t*.9+i*2)),w);f.rotation.y=t*(i?-.05:.04)});
}
// 학회 건물. 공격 건물은 별탑(map.js의 magetower) 둘레를 도는 행성을 본떠, 흰 탑 위에 행성이 떠 있음
const planetTower=c=>[[cyl(.62,.7,.18,12),'#8b80aa',0,.09],[cyl(.34,.5,.85,12),'#f4effc',0,.58],[cyl(.46,.49,.18,12),c,0,.45],[box(.24,.36,.08),'#5b4a8a',0,.3,.48],[cyl(.56,.36,.2,12),c,0,1.08],[cyl(.6,.6,.07,16),GOLD_C,0,1.2],...noInk([[cyl(.5,.5,.03,16),c,0,1.245]])];
// 행성: 반지름 .52인 공에, 테두리 없는 무늬를 겉면에 붙임. 무늬는 [색, 시작 각도, 끝 각도, rx, rz] (각도는 극에서 잰 것. 0에서 시작하면 둥근 반점)
const planet=(col,marks,y=2.28)=>[[new T.SphereGeometry(.52,24,16),col,0,y],...noInk(marks.map(([m,a,b,rx=0,rz=0],i)=>[new T.SphereGeometry(.524+i*.002,24,4,0,TAU,a,b-a),m,0,y,0,rx,rz]))];
// 갈등의 화성: 붉은 땅에 어두운 띠와 구덩이, 흰 극관
const crystalParts=COL.map(c=>({
 foot:sculpt(planetTower(c)),
 head:sculpt(planet('#dc4a30',[['#f0804e',.75,1.05,.1,.2],['#a83224',1.6,1.95,.1,.2],['#fff1e6',0,.36,.1,.2],['#a83224',0,.24,1.15,-.5],['#8f2a20',0,.17,1.35,.35],['#f0804e',0,.13,1.9,-.2],['#a83224',0,.26,-1.2,.3]]))
}));
// 사랑의 금성: 물을 상징하는 푸른 바다빛 행성에 밝은 구름 띠
const icespireParts=COL.map(c=>sculpt([...planetTower(c),...planet('#3fb4de',[['#a5ecf2',.5,.72,.15,-.35],['#2a86c4',.95,1.15,.15,-.35],['#d9faf8',1.3,1.5,.15,-.35],['#7fdcea',1.5,1.68,.15,-.35],['#2a86c4',2.05,2.3,.15,-.35],['#ffffff',0,.13,.75,.45]])]));
// 소통의 수성: 팔각형 전당 위에 떠 있는, 구덩이가 많은 은회색 행성
const PLANETS=['crystal','icespire','moon','mercury','jupiter','saturn','uranus','neptune']; // 행성이 떠 있어 키가 큰 건물 (체력 막대를 더 위에 그림)
// 밀어당김의 달: 탑 위에 떠 있는 달. 에너지가 차면서 초승달→반달→볼록달로 차고, 발동하면 1초 동안 눈부신 보름달이 됨
const moonTowerParts=COL.map(c=>sculpt(planetTower(c)));
const moonRingGeo=new T.TorusGeometry(.64,.035,8,32).scale(1,1,.35).rotateX(Math.PI/2);
const moonOrbGeo=new T.SphereGeometry(.52*.84,28,20);
const moonHaloGeo=new T.SphereGeometry(.52*1.08,20,14);
const moonMatNew=()=>new T.ShaderMaterial({
 uniforms:{uPhase:{value:.86},uFull:{value:0}},
 vertexShader:'varying vec3 vN,vP;void main(){vN=normalize(normalMatrix*normal);vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uPhase,uFull;varying vec3 vN,vP;
  float pit(vec3 c,float r){return 1.-smoothstep(r*.65,r,length(vP-normalize(c)));}
  void main(){
   float ang=(1.-clamp(uPhase,0.,1.))*3.14159265;
   vec3 sun=normalize(vec3(sin(ang),.12,cos(ang)));
   float ndl=dot(normalize(vN),sun);
   float lit=mix(smoothstep(-.08,.1,ndl),1.,uFull);
   float cr=clamp(pit(vec3(.55,.45,.68),.34)+pit(vec3(-.52,-.2,.82),.28)+pit(vec3(.12,-.62,.76),.24)+pit(vec3(-.38,.58,.72),.26)+pit(vec3(.65,-.32,-.68),.32)+pit(vec3(-.6,.35,-.72),.28),0.,1.);
   vec3 dark=mix(vec3(.17,.2,.32),vec3(.12,.14,.24),cr*.7);
   vec3 bright=mix(vec3(.89,.92,.98),vec3(.68,.73,.84),cr*.85);
   vec3 fullCol=mix(vec3(1.,.98,.88),vec3(.88,.87,.78),cr*.45);
   vec3 col=mix(dark,mix(bright,fullCol,uFull),lit);
   float rim=pow(1.-max(0.,normalize(vN).z),2.6);
   col+=mix(vec3(.18,.24,.42),vec3(.45,.42,.22),uFull)*rim*(.35+.65*uFull);
   gl_FragColor=vec4(col,1.);
  }`
});
function makeMoon(side,ghost){
 const g=new T.Group(),base=moonTowerParts[side].clone(),pivot=new T.Group();
 pivot.position.y=2.22;
 const mat=moonMatNew(),orb=new T.Mesh(moonOrbGeo,mat);
 const out=new T.Mesh(moonOrbGeo,ink);out.scale.setScalar(1.06);orb.add(out);
 const ring=new T.Mesh(moonRingGeo,toon.clone());ring.material.color.set('#cfe0ff');ring.rotation.set(.35,0,-.25);
 const rOut=new T.Mesh(moonRingGeo,ink);rOut.scale.setScalar(1.04);ring.add(rOut);
 const haloMat=new T.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:0,depthWrite:false});
 const halo=new T.Mesh(moonHaloGeo,haloMat);
 pivot.add(orb,ring,halo);g.add(base,pivot);
 if(ghost){asGhost(g);orb.material=ghostMat;ring.material=ghostMat;out.visible=rOut.visible=halo.visible=false}
 blob(g,side,1.3);
 g.userData={moonMat:mat,moonOrb:orb,moonRing:ring,moonHalo:halo,moonPivot:pivot,ghost};
 return g;
}
// 달의 위상 모션: 에너지(0~100)가 차면서 초승달→반달→볼록달로 차고, 발동 시 full(1→0) 1초 동안 보름달
function poseMoon(m,charge,full,now){
 const d=m.userData;if(!d.moonMat||d.ghost)return;
 const f=Math.max(0,Math.min(1,full||0)),ratio=Math.max(0,Math.min(1,(charge||0)/ENERGY.max));
 const pulse=f>0?Math.sin(Math.min(1,(1-f)/.2)*Math.PI/2)*Math.min(1,f/.25):0; // 발동 직후 확 켜지고 1초 끝 무렵 부드럽게 가라앉음
 d.moonMat.uniforms.uPhase.value=f>0?1:.12+.74*ratio;
 d.moonMat.uniforms.uFull.value=pulse;
 const s=1+.18*pulse+(ratio>=.99&&f<=0?.03*Math.sin(now*.35):0);
 d.moonOrb.scale.setScalar(s);
 d.moonOrb.rotation.y=now*.025;
 d.moonPivot.position.y=2.22+Math.sin(now*.14)*.045+.08*pulse;
 d.moonRing.rotation.y=now*(.08+.45*pulse);
 d.moonRing.scale.setScalar(1+.16*pulse);
 d.moonHalo.visible=pulse>.01;
 d.moonHalo.scale.setScalar(1+.22*pulse);
 d.moonHalo.material.opacity=.36*pulse;
}
// 연금술 공방: 진영 색 지붕의 작업실과 금빛 도가니, 플라스크, 굴뚝
const workshopParts=COL.map(c=>sculpt([[box(1.5,.2,1.5),'#7a7589',0,.1],[box(1.16,.76,1.16),'#efe8d8',0,.56],[box(.32,.46,.08),'#5b4230',0,.4,.58],[box(.24,.22,.08),'#ffe9a0',-.4,.6,.58],[box(.24,.22,.08),'#ffe9a0',.4,.6,.58],[cone(.94,.52,4),c,0,1.2,0,0,0,Math.PI/4],[cyl(.14,.18,.6,8),'#645f75',-.42,1.28,-.26],[cyl(.18,.18,.08,8),GOLD_C,-.42,1.58,-.26],[cyl(.28,.24,.34,12),'#3f444f',.66,.35,.22],[cyl(.24,.24,.06,12),'#f2c14e',.66,.53,.22],[ball(.2),'#8fe3ff',.66,.78,.22],[cyl(.08,.08,.18,8),GOLD_C,.66,.96,.22],[box(1.24,.08,1.24),GOLD_C,0,.94]]));
const mercuryParts=COL.map(c=>{const oct=(a,b,h)=>cyl(a,b,h,8).rotateY(Math.PI/8);return sculpt([[oct(.84,.9,.18),'#8b80aa',0,.09],[oct(.62,.66,.72),'#f4effc',0,.52],[box(.28,.44,.08),'#5b4a8a',0,.38,.6],...both(s=>[[box(.08,.3,.24),'#ffe9a0',s*.61,.55]]),[oct(.8,.8,.1),GOLD_C,0,.92],[oct(.4,.78,.28),c,0,1.1],[oct(.42,.42,.06),GOLD_C,0,1.27],
 ...planet('#b7b3b8',[['#d8d5d6',.8,1.05,.2,.25],['#8f8a94',0,.27,1.05,-.45],['#8f8a94',0,.17,1.45,.4],['#7d7884',0,.13,.6,.35],['#e6e3e2',0,.12,1.6,-.25],['#8f8a94',0,.24,-1.1,.4],['#9c97a0',1.9,2.15,.2,.25]])])});
// 행성의 크기를 바꿈
const planetOf=(k,...a)=>planet(...a).map(p=>Object.assign([p[0].scale(k,k,k),...p.slice(1)],{fine:p.fine}));
// 행운의 목성: 기둥이 둘러싼 둥근 신전 위에 떠 있는, 줄무늬와 붉은 점이 있는 큰 행성
const jupiterParts=COL.map(c=>sculpt([[cyl(.86,.94,.16,16),'#8b80aa',0,.08],[cyl(.76,.8,.1,16),'#d9d0ec',0,.2],[cyl(.36,.36,.8,12),'#5b4a8a',0,.62],...[...Array(8)].map((_,i)=>{const a=(i+.5)*TAU/8;return[cyl(.09,.1,.74,8),'#f4effc',Math.sin(a)*.62,.6,Math.cos(a)*.62]}),[cyl(.82,.82,.12,16),GOLD_C,0,1.03],[cyl(.56,.8,.2,16),c,0,1.18],[cyl(.58,.58,.06,16),GOLD_C,0,1.3],
 ...planetOf(1.22,'#ecc796',[['#c98a55',.72,.95,.1,.14],['#f8e6c8',1.08,1.26,.1,.14],['#b8703f',1.38,1.62,.1,.14],['#f8e6c8',1.74,1.86,.1,.14],['#c98a55',2.05,2.3,.1,.14],['#a87850',0,.35,.1,.14],['#d8492f',0,.2,1.62,-.38]],2.42)]));
// 시련의 토성: 계단식 검은 제단 위에 떠 있는, 고리를 두른 행성
const saturnParts=COL.map(c=>{const halo=(r,w,col)=>[new T.TorusGeometry(r,w,8,40).scale(1,1,.35).rotateX(Math.PI/2),col,0,2.2,0,.3,.28];return sculpt([[box(1.6,.26,1.6),'#4b4759',0,.13],[box(1.24,.1,1.24),c,0,.3],[box(1.18,.3,1.18),'#645f75',0,.48],[box(.88,.1,.88),c,0,.67],[box(.8,.34,.8),'#4b4759',0,.88],[box(.9,.08,.9),GOLD_C,0,1.08],[box(.34,.42,.1),'#ffe9a0',0,.47,.58],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>[cone(.1,.42,4),'#8b80aa',x*.66,.46,z*.66]),
 ...planetOf(.9,'#e3c98f',[['#c9a566',.85,1.05,.3,.28],['#f3e2b8',1.2,1.4,.3,.28],['#c9a566',1.75,1.95,.3,.28],['#a98a55',0,.4,.3,.28]],2.2),halo(.68,.06,'#f3e2b8'),halo(.84,.08,GOLD_C)])});
// 변화의 천왕성: 톱니처럼 어긋나게 쌓인 받침 위에 떠 있는, 옆으로 누워 고리가 세로로 선 행성
const uranusParts=COL.map(c=>{const slab=(w,h,col,y,ry)=>[box(w,h,w),col,0,y,0,0,0,ry],halo=(r,w,col)=>[new T.TorusGeometry(r,w,8,40).scale(1,1,.35),col,0,2.3,0,0,.2,.62];return sculpt([[cyl(.9,.96,.16,16),'#8b80aa',0,.08],slab(1.2,.24,'#f4effc',.28,0),slab(1.02,.24,c,.52,.4),slab(.86,.24,'#f4effc',.76,.8),slab(.7,.2,c,.98,1.2),[cyl(.46,.46,.07,16),GOLD_C,0,1.12],...[0,1,2,3].map(i=>{const a=i*TAU/4+.78;return[new T.OctahedronGeometry(.13,0).scale(1,1.6,1),'#8df0e6',Math.sin(a)*.8,.62,Math.cos(a)*.8]}),
 ...planetOf(1.02,'#8fe6df',[['#c9fbf4',.3,.6,0,1.35],['#5fc4c6',.95,1.2,0,1.35],['#c9fbf4',1.5,1.7,0,1.35],['#5fc4c6',2.1,2.35,0,1.35]],2.3),halo(.76,.035,'#e9fffb'),halo(.88,.045,GOLD_C)])});
// 초월의 해왕성: 물결이 솟는 푸른 분지와 삼지창 세 자루 사이에 떠 있는, 검은 소용돌이가 있는 짙푸른 행성
const neptuneParts=COL.map(c=>{const fork=(x,z)=>[limb(GOLD_C,x,.3,z,x*1.12,1.5,z*1.12,.05),[box(.34,.06,.06),GOLD_C,x*1.12,1.5,z*1.12],...[-.15,0,.15].map(d=>[cone(.05,d?.24:.36,5),'#e9f4ff',x*1.12+d,d?1.64:1.7,z*1.12])];return sculpt([[cyl(.92,.8,.3,16),'#8b80aa',0,.15],[cyl(.95,.95,.08,16),c,0,.3],[cyl(.8,.8,.05,16),'#4fa8ff',0,.35],[cone(.42,.95,14),'#2f6fe0',0,.8],[cone(.26,.7,12),'#7cc4ff',0,1.02],...[0,1,2,3,4,5].map(i=>{const a=i*TAU/6;return[cone(.13,.36,8),'#7cc4ff',Math.sin(a)*.5,.52,Math.cos(a)*.5]}),...fork(-.78,.3),...fork(.78,.3),...fork(0,-.84),
 ...planetOf(1.06,'#2f57d8',[['#5c8cff',.6,.85,.2,-.3],['#203a9c',1.15,1.35,.2,-.3],['#5c8cff',1.95,2.15,.2,-.3],['#142463',0,.27,1.5,.35],['#e6f0ff',0,.1,1.2,-.35],['#e6f0ff',0,.08,1.75,-.1]],2.3)])});
// 마나 샘: 2단 분수와 떠 있는 물방울
const manawellParts=COL.map(c=>build([[cyl(.82,.86,.28,14),'#8b80aa',0,.14],[cyl(.7,.7,.06,14),'#6fdcff',0,.3],[cyl(.86,.86,.08,14),c,0,.2],[cyl(.14,.2,.7,10),'#f4effc',0,.6],[cyl(.42,.22,.16,14),'#f4effc',0,.98],[cyl(.34,.34,.06,14),'#6fdcff',0,1.07],[ball(.22),ICE,0,1.5],[cone(.19,.4,10),ICE,0,1.76],[ball(.08),'#ffffff',-.42,1.4,.1],[ball(.08),'#ffffff',.42,1.6,.05]]));
// 룬 장벽: 룬을 새긴 기둥 사이의 마법 벽
const runewallParts=COL.map(c=>build([[box(1.35,.95,.16),'#b48cff',0,.6],[box(1.66,.12,.3),c,0,.08],[box(1.4,.1,.22),c,0,1.1],...[-.72,.72].flatMap(x=>[[box(.28,1.25,.36),'#8b80aa',x,.62],[cone(.22,.35,4),'#8b80aa',x,1.4],[box(.08,.5,.4),ICE,x,.7],[box(.2,.08,.4),ICE,x,.62]]),[box(.44,.44,.22),c,0,.6,0,0,Math.PI/4],[box(.2,.2,.26),'#fff3b0',0,.6]]));
// 가죽, 털, 펠트. 연합의 본부와 시안(concept)이 씀
const HIDE='#8a5f3c',FUR='#5b4030',FELT='#efe3c8';
const meteorParts=build([[new T.IcosahedronGeometry(.75,0),'#5e4650',0,0]]);
const makeMeteor=()=>{const g=new T.Group();g.add(meteorParts.clone());return g};
// 무덤: 흙더미와 둥근 비석. 비석의 머리와 십자가, 흙더미를 덮은 천이 묻힌 유닛의 진영 색
const graveParts=COL.map(c=>build([[box(.62,.14,.9),'#6b4f38',0,.07,.2],[box(.56,.55,.16),'#a4a9b3',0,.35,-.26],[cyl(.32,.32,.2,14),c,0,.62,-.26,Math.PI/2],[box(.1,.4,.08),'#fff6dc',0,.52,-.14],[box(.3,.1,.08),'#fff6dc',0,.6,-.14],[box(.68,.1,.5),c,0,.12,.28]]));
// 배신을 기다리는 배교자의 무덤: 갈라져 기운 비석과 땅의 붉은 틈
const sinGraveParts=COL.map(c=>build([[box(.62,.14,.9),'#4a3630',0,.07,.2],[box(.27,.6,.16),'#8b8790',-.16,.36,-.26,0,0,.1],[box(.25,.46,.16),'#7d7983',.17,.29,-.26,0,0,-.16],[cyl(.17,.17,.2,10),c,-.19,.68,-.26,Math.PI/2],[box(.05,.6,.18),'#ff3a48',.01,.34,-.25,0,0,-.06],[box(.06,.06,.84),'#ff3a48',.05,.13,.2,0,.25],[box(.34,.06,.06),'#ff3a48',.1,.13,.3,0,.4],[box(.3,.1,.4),c,-.2,.12,.36]]));
const makeGrave=(side,sin)=>(sin?sinGraveParts:graveParts)[side].clone();
// 위치 사수 깃발: 돌무더기에 꽂은 깃대와 진영 색 깃발. 깃발 천(cloth)은 깃대를 축으로 펄럭임
const standFlagParts=COL.map(c=>({
 pole:build([[ball(.24),'#8d929d',-.16,.08,.08],[ball(.2),'#aeb4bd',.18,.06,.1],[ball(.2),'#9aa1ab',.02,.06,-.18],[cyl(.06,.07,2.7,8),WOOD,0,1.35],[ball(.13),GOLD_C,0,2.76]]),
 cloth:build([[box(1.15,.75,.06),c,.62,2.2],[box(1.15,.1,.08),GOLD_C,.62,2.55],[box(1.15,.1,.08),GOLD_C,.62,1.85],[box(.34,.34,.1),'#ffffff',.6,2.2,0,0,Math.PI/4]])
}));
const makeStandFlag=side=>{const p=standFlagParts[side],g=new T.Group(),cloth=p.cloth.clone();g.add(p.pole.clone(),cloth);g.userData={cloth};return g};
// 왕실 보병: 금테 투구와 높은 볏, 어깨 갑옷, 흰 망토, 금빛 문양의 큰 방패, 금빛 창
const royalParts=COL.map(c=>({
 body:sculpt([[cyl(.44,.49,.16),STEEL_D,0,.38],[cyl(.32,.45,.6,16),c,0,.66],[box(.24,.52,.07),HOLY_W,0,.6,.41,-.14],...belt(.45,.48,GOLD_C,'#ffffff'),...cape(HOLY_W,GOLD_C,1,1,.64,-.42),...sleeves(STEEL,{left:[.44,.74,.24],hand:false}),...pads(GOLD_C,.21,.41,.98,STEEL_L),
  [ball(.47),SKIN,0,1.3],...gaze(1.24,.43,'#6b4a30',.18),dome('#dfe6ee',.53,1.36,1.42),[cyl(.55,.58,.1,18),GOLD_C,0,1.53],...both(s=>[[box(.1,.36,.26),'#dfe6ee',s*.45,1.28,.12]]),[box(.1,.28,.08),GOLD_C,0,1.42,.5],crest(c,1.44,.5,.38,-.2,2.35,.17),
  ...shield(c,GOLD_C,'#ffffff',.46,.72,.4,.72,.94)]),
 leg:legs('#f3efe2',STEEL_D,.22),
 arm:sculpt([limb('#7a4a2b',0,-.6,0,0,1.4,0,.055),...blade(.3,.55,.12,1.42,'#ffe9a0',GOLD_C,.6),[box(.36,.1,.1),GOLD_C,0,1.4],[cyl(.09,.09,.1,8),c,0,1.27],[ball(.14),STEEL_D]])
}));
// 비전 검사: 보랏빛 두건과 망토, 어깨 갑옷, 빛나는 룬이 새겨진 긴 칼, 떠 있는 수정
const spellbladeParts=COL.map(c=>({
 body:sculpt([[cyl(.42,.49,.18),'#33384a',0,.4],[cyl(.3,.44,.62,16),'#4b3f86',0,.66],[box(.22,.56,.07),c,0,.6,.4,-.14],...noInk([[box(.08,.08,.05),'#d9c8ff',0,.72,.42,-.14,.785]]),...belt(.44,.5,GOLD_C,'#d9c8ff'),...cape(c,'#d9c8ff',1,1.02,.64,-.42),...sleeves('#4b3f86',{glove:'#33384a',left:[.52,.62,.26]}),...pads('#c3cddb',.21,.41,.98,'#8a5fd0'),
  [ball(.43),SKIN,0,1.3],...gaze(1.25,.39,'#5b4fa0',.24),...noInk([starOf('#b48cff',.09,0,1.5,.41,.04)]),dome('#6a5cb8',.51,1.45,1.37,-.06),[cyl(.26,.44,.2,16),'#6a5cb8',0,.99],limb('#6a5cb8',0,1.72,-.18,0,1.88,-.6,.27,.03,12),
  [cone(.12,.26,4),'#e6dbff',.66,1.46,.05],[cone(.12,.26,4),'#b48cff',.66,1.2,.05,Math.PI]]),
 leg:legs('#33384a','#5b4fa0',.2),
 arm:sculpt([...sword({w:.24,len:1.55,t:.12,a:'#f1eaff',b:'#b9a2f0',gw:.54,top:.95,grip:'#33384a',hand:'#33384a'}),...noInk([[box(.05,.95,.14),'#8a5fd0',0,.75],...[.5,.8,1.1].map(y=>[box(.11,.05,.14),'#8a5fd0',0,y])]),[ball(.08),'#b48cff',0,.18,.09]])
}));
// 마나 화수분: 마나가 넘쳐흐르는, 둥둥 떠다니는 항아리. 손에는 국자
const manapotParts=COL.map(c=>({
 body:sculpt([[new T.LatheGeometry([[.02,0],[.28,0],[.42,.12],[.53,.36],[.53,.52],[.45,.74],[.33,.88],[.33,.95]].map(p=>new T.Vector2(...p)),20),'#8b80c4',0,.26],[cyl(.545,.545,.13,20),c,0,.66],[cyl(.45,.38,.13,20),GOLD_C,0,1.24],
  ...noInk([[cyl(.37,.37,.04,18),'#6fdcff',0,1.31],[ball(.3).scale(1,.45,1),'#5fb4ff',0,1.33]]),[ball(.15),'#6fdcff',0,1.62],[cone(.13,.26,10),'#6fdcff',0,1.8],...noInk([[ball(.05),'#ffffff',-.05,1.66,.12]]),[ball(.075),'#5fb4ff',.3,1.6,.05],[ball(.06),'#5fb4ff',-.28,1.7,-.05],
  [ball(.11).scale(1,1.5,.7),'#6fdcff',.3,1.18,.35],[ball(.09),'#6fdcff',.36,.98,.4],...gaze(.9,.46,null),...noInk([[box(.14,.035,.04),'#3a3363',0,.8,.5]]),
  limb('#8b80c4',.44,.95,0,.66,.72,.2,.09,.08),[ball(.12),GOLD_C,.67,.69,.23],limb('#8b80c4',-.44,.95,0,-.62,.77,.13,.09,.08)]),
 leg:legs('#6d62a8','#4b3f86',.2),
 arm:sculpt([limb('#8a5a33',-.12,-.2,0,-.12,.8,0,.05),[cyl(.2,.13,.18,14),GOLD_C,-.12,.9,.06],...noInk([[cyl(.16,.16,.03,14),'#6fdcff',-.12,.985,.06]]),[ball(.13),GOLD_C,-.12]])
}));
// 이단심문관: 챙 넓은 검은 모자, 높은 깃의 핏빛 외투, 옆구리에 낀 두꺼운 책, 끝이 달아오른 십자 낙인
const inquisitorParts=COL.map(c=>({
 body:sculpt([bell('#7a1a2c',.3,.58,.94,.6),[cyl(.575,.6,.09,16),'#2a2030',0,.18],[box(.2,.74,.06),'#2a2030',0,.58,.46,-.24],...noInk([.42,.58,.74].map(y=>[ball(.045),GOLD_C,0,y,.55-(y-.42)*.3])),...belt(.45,.56,c),...cape('#2a2030','#7a1a2c',1.15,1.05,.64,-.42),...sleeves('#7a1a2c',{wide:.14,glove:'#2a2030',left:[.6,.6,.24]}),...pads(GOLD_C,.17,.38,1),[cyl(.42,.3,.24,16),'#2a2030',0,1.02],[cyl(.26,.3,.14),HOLY_W,0,1.05,.06],
  [ball(.43),SKIN,0,1.34],...gaze(1.3,.39,'#2a2030',.32),[cone(.1,.24,6),'#2a2030',0,1.05,.4,Math.PI-.2],[cyl(.7,.82,.09,20),'#2a2030',0,1.56],[cyl(.29,.42,.52,16),'#2a2030',0,1.83],[cyl(.43,.44,.12,16),c,0,1.65],[box(.2,.18,.07),GOLD_C,0,1.66,.44],feather('#c2413c',.18,.6,.38,1.66,-.05,1,.6),
  [box(.46,.6,.22),'#6b3f24',.56,.62,.4],...noInk([[box(.05,.52,.2),HOLY_W,.8,.62,.4],[box(.09,.38,.04),GOLD_C,.56,.62,.53],[box(.28,.09,.04),GOLD_C,.56,.7,.53]])]),
 leg:legs('#2a2030','#1b1620',.21),
 arm:sculpt([limb('#4a5160',0,-.45,0,0,1.1,0,.05),[cyl(.09,.09,.1,8),GOLD_C,0,.95],[box(.17,.66,.16),'#ff7a2e',0,1.4],[box(.54,.17,.16),'#ff7a2e',0,1.47],...noInk([[box(.08,.52,.18),'#ffe08a',0,1.41],[box(.4,.08,.18),'#ffe08a',0,1.47]]),[ball(.14),'#2a2030']])
}));
// 가고일: 근육진 돌 몸, 뿔과 부리 같은 주둥이, 넓은 가죽 날개, 가시 달린 꼬리, 빛나는 눈
const gargoyleParts=COL.map(c=>({
 body:sculpt([[cyl(.32,.4,.5,10),'#7d8594',0,.6],[ball(.4).scale(1.1,.9,.9),'#949cab',0,.94,.04],[cyl(.4,.44,.13,14),c,0,1.14],plate(c,[[-.2,.22],[.2,.22],[.14,-.2],[0,-.3],[-.14,-.2]],.06,0,.42,.36),...pads('#8a92a1',.21,.42,1.02),limb('#7d8594',.42,.98,0,.56,.68,.22,.13,.12),[ball(.14),'#8a92a1',.58,.62,.26],...[-.09,0,.09].map(x=>[cone(.045,.2,5),STEEL_L,.58+x,.58,.42,Math.PI/2]),
  [ball(.42),'#8a92a1',0,1.44,.06],[box(.36,.22,.32),'#a3abb9',0,1.3,.44],[box(.62,.13,.16),'#6d7584',0,1.61,.4,.2],...both(s=>[[cone(.06,.18,5),'#f0e6d0',s*.11,1.16,.54,Math.PI],[ball(.085),'#7dffe0',s*.17,1.49,.44],plate('#7d8594',[[0,-.1],[.34,.16],[.02,.14]].map(([a,b])=>[a*s,b]),.07,s*.38,1.5,-.02),limb('#5b6270',s*.24,1.76,.02,s*.4,2.02,-.08,.12,.085),limb('#5b6270',s*.4,2.02,-.08,s*.34,2.28,-.02,.085,.015)]),...noInk(both(s=>[[ball(.04),'#ffffff',s*.17,1.5,.52]])),
  limb('#6d7584',0,.5,-.3,.1,.42,-.8,.12,.08),limb('#6d7584',.1,.42,-.8,.3,.7,-1.1,.08,.05),[cone(.13,.3,4),'#4d5462',.36,.84,-1.18,-.5,-.4],...both(s=>batWing(s,'#6d7584','#4d5462',1.12))]),
 leg:sculpt([limb('#7d8594',0,.04,0,0,-.2,.02,.13,.1),[box(.24,.12,.3),'#6d7584',0,-.29,.06],...[-.08,.08].map(x=>[cone(.045,.16,5),STEEL_L,x,-.3,.26,Math.PI/2])]),
 arm:sculpt([limb('#7d8594',.1,.26,-.15,0,-.02,0,.13,.12),[ball(.16),'#8a92a1',0,-.04,.06],...[-.1,0,.1].map(x=>[cone(.05,.3,5),STEEL_L,x,-.02,.28,Math.PI/2])])
}));
// 명왕신: 몸이 밤하늘로 되어 있는 거대한 존재. 다리 대신 성운 꼬리로 떠 있고, 빛의 관을 썼으며, 행성들이 고리를 따라 둘레를 돎
// 몸의 재질: 별하늘 그림을 화면에 고정해 두고 몸의 모양대로 비춰, 몸이 우주로 난 창처럼 보임. 가장자리는 푸르게 빛남
const skyTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#120b3a';x.fillRect(0,0,256,256);
 const spot=(a,b,r,col)=>{for(const i of[-256,0,256])for(const j of[-256,0,256]){const q=x.createRadialGradient(a+i,b+j,0,a+i,b+j,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=q;x.fillRect(0,0,256,256)}}; // 가장자리가 이어지게 옆 칸에도 그림
 for(const s of[[40,60,80,'#6a2bd0aa'],[170,40,70,'#1f5fd8aa'],[210,170,90,'#a82bb0aa'],[90,190,85,'#1b86d0aa'],[130,120,50,'#ff6fb088']])spot(...s);
 let n=7;const r=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<230;i++){const a=r()*256,b=r()*256,s=.5+r()*r()*2.2;x.fillStyle=['#ffffff','#ffe9c0','#bfe0ff'][i%3];x.beginPath();x.arc(a,b,s,0,7);x.fill();if(s>1.7){x.fillRect(a-s*3,b-.4,s*6,.8);x.fillRect(a-.4,b-s*3,.8,s*6)}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const cosmos=new T.ShaderMaterial({uniforms:{sky:{value:skyTex}},vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D sky;varying vec3 vN;void main(){float rim=pow(1.-abs(normalize(vN).z),2.);gl_FragColor=vec4(texture2D(sky,gl_FragCoord.xy/256.).rgb*1.15+rim*vec3(.35,.45,1.),1.);}'});
const plutoParts=COL.map(c=>{const body=new T.Group(),K='#2a1a66',flesh=sculpt([
  [new T.LatheGeometry([[.02,0],[.14,.12],[.3,.4],[.34,.7],[.5,1.02],[.58,1.28],[.4,1.5],[.14,1.6],[.13,1.72]].map(p=>new T.Vector2(...p)),18),K],[ball(.32).scale(.92,1.12,.95),K,0,1.94],
  ...both(s=>[[ball(.24),K,s*.6,1.34],limb(K,s*.62,1.32,0,s*.95,.92,.18,.17,.13),limb(K,s*.95,.92,.18,s*.86,.62,.55,.13,.1),[ball(.15),K,s*.85,.58,.6]])]);
 flesh.children[0].material=cosmos;body.add(flesh);
 body.add(sculpt([...noInk(both(s=>[[ball(.075).scale(1.4,.9,.7),'#ffffff',s*.13,2.08,.26]])),[new T.TorusGeometry(.32,.03,8,28).rotateX(Math.PI/2),GOLD_C,0,2.12,-.08,-.75],...[-3,-2,-1,0,1,2,3].map(i=>[cone(.05,.62-Math.abs(i)*.09,5),'#fff3b0',Math.sin(i*.42)*.42,2.12+Math.cos(i*.42)*.42,-.26,-.35,-i*.42]),
  [new T.TorusGeometry(.5,.05,8,28).rotateX(Math.PI/2),c,0,1.44],[new T.OctahedronGeometry(.13,0),c,0,1.3,.56]]));
 const tilt=new T.Group(),orbit=new T.Group();orbit.name='orbit';tilt.position.y=1.05;tilt.rotation.set(.12,0,.2);tilt.add(orbit);body.add(tilt);
 const at=(i,r)=>[Math.sin(i*TAU/7)*r,0,Math.cos(i*TAU/7)*r],R1=1.42;
 orbit.add(sculpt([...noInk([[new T.TorusGeometry(R1,.018,6,64).rotateX(Math.PI/2),'#ffe9a0']]),...[['#b7b3b8',.1],['#3fb4de',.13],['#dc4a30',.12],['#ecc796',.21],['#e3c98f',.17],['#8fe6df',.15],['#2f57d8',.15]].map(([col,r],i)=>[ball(r),col,...at(i,R1)]),[new T.TorusGeometry(.27,.03,6,28).rotateX(Math.PI/2),GOLD_C,...at(4,R1),.3,.3]]));
 return{body,leg:new T.Group(),arm:new T.Group()}});
// 순례자: 챙 넓은 모자, 어깨를 덮는 망토, 등에 멘 보따리, 작은 종이 달린 지팡이
const pilgrimParts=COL.map(c=>({
 body:sculpt([bell('#b08d62',.27,.46,.72,.62),...belt(.36,.62,'#6b4529'),...sleeves('#b08d62',{left:[.46,.62,.24]}),[cyl(.24,.45,.26,16),c,0,.92],[box(.12,.16,.06),'#fff3b0',0,.9,.4],
  [ball(.45),SKIN,0,1.28],...gaze(1.2,.41,'#8a6a48',-.08),[cyl(.72,.76,.07,20),'#d8b67a',0,1.5],[cone(.42,.42,16),'#c79f60',0,1.72],[cyl(.41,.42,.09,18),c,0,1.56],
  [ball(.27).scale(1.2,1,.85),'#8a5a33',0,.98,-.42],limb('#d8b07a',-.34,1.16,-.42,.34,1.16,-.42,.1)]),
 leg:legs('#7a5c3e',SADDLE_D),
 arm:sculpt([limb('#8a5a33',0,-.62,0,0,1.05,0,.055),limb('#8a5a33',0,1.03,0,.22,1.1,.02,.045),[cone(.12,.2,10),GOLD_C,.22,.96,.02],[ball(.05),'#fff3b0',.22,.85,.02],[ball(.13),SKIN]])
}));
const AIR_H=1,liftOf=kind=>UNITS[kind]&&UNITS[kind].air?AIR_H:0,liftBy=u=>airUnit(u)?AIR_H:0; // 공중 유닛이 떠 있는 높이. liftBy는 공중부양 빗자루까지 셈
// 천체 관측의 구체: 별빛이 담긴 유리구슬과 둘레를 도는 금빛 고리, 작은 행성
const orbParts=COL.map(c=>{const body=new T.Group(),orbit=new T.Group(),none=()=>sculpt(noInk([[ball(.01),c,0,1.4]]));orbit.name='orbit';orbit.position.y=1.4;
 body.add(sculpt([[ball(.62),'#5f8fe8',0,1.4],...noInk([[ball(.2),'#ffffff',-.2,1.72,.42],[ball(.09),'#fff3b0',.3,1.5,.52],[ball(.07),'#fff3b0',.05,1.15,.58]])]));
 orbit.add(sculpt([[new T.TorusGeometry(.98,.06,8,40).rotateX(Math.PI/2-.35),GOLD_C],[new T.TorusGeometry(.86,.05,8,40).rotateX(Math.PI/2+.7),c],[ball(.17),c,.98,0,0]]));
 body.add(orbit);return{body,leg:none(),arm:none()}});
const cartParts=COL.map(c=>{
 const w=(z)=>new T.CylinderGeometry(.32,.32,.11,10).rotateZ(Math.PI/2);
 return{body:sculpt([[box(1.05,.24,1.45),'#9c6b3a',0,.48],[box(1.0,.18,.1),c,0,.7,.7],[box(.44,.32,.44),GOLD_C,-.18,.76,-.1],[box(.4,.26,.4),'#f5d76e',.2,.73,.18],[box(.48,.34,.48),'#c28e46',0,.76,-.45]]),
  leg:sculpt([[w(), '#6f4824',-.56,0,0],[w(),'#6f4824',.56,0,0]]),
  arm:new T.Group()};
});
const tributeParts=COL.map(c=>{
 const w=()=>new T.CylinderGeometry(.32,.32,.11,10).rotateZ(Math.PI/2);
 return{body:sculpt([[box(1.05,.24,1.45),'#8a5c32',0,.48],[box(1.0,.2,.1),GOLD_C,0,.72,.7],[box(.48,.34,.48),c,0,.78,.0],[cyl(.035,.035,1.0,6),'#6f4824',-.36,1.1,-.45],[box(.4,.26,.04),c,-.16,1.45,-.45]]),
  leg:sculpt([[w(),'#6f4824',-.56,0,0],[w(),'#6f4824',.56,0,0]]),
  arm:new T.Group()};
});
// 세라핌: 불꽃빛 여섯 날개 천사
const sixwingParts=COL.map(c=>({
 body:sculpt([bell('#fff5e0',.3,.54,.8,.62),[cyl(.52,.55,.09,16),'#ff9d2e',0,.27],[box(.24,.56,.06),c,0,.54,.45,-.22],[cyl(.38,.34,.36,16),GOLD_C,0,.9],...sleeves('#fff5e0',{r:.13,wide:.11,left:[.56,.62,.24]}),...pads('#ff7a2e',.22,.44,1.06,'#ffe08a'),
  [ball(.42),SKIN,0,1.42],...gaze(1.38,.38,'#d99030',.16),dome('#ffe08a',.48,1.42,1.48,-.04),
  [new T.TorusGeometry(.48,.07,8,28),'#ff9d2e',0,2.14,-.05,Math.PI/2],
  ...both(s=>[...wingOf(s,'#ff9d2e','#ffe9a0',{n:6,len:1.45,w:.34,a0:.45,a1:1.9,y:1.18,out:.52,up:.58}),...wingOf(s,'#ff7a2e','#fff3b0',{n:5,len:1.15,w:.3,a0:1.55,a1:2.65,y:.9,z:-.38,out:.36,up:.14}),...wingOf(s,'#ffd54f','#ffffff',{n:4,len:.9,w:.24,a0:2.2,a1:3.0,y:.68,z:-.56,out:.26,up:-.1})])]),
 leg:legs('#fff5e0','#ff9d2e',.19),
 arm:sculpt([...sword({w:.26,len:1.55,t:.12,a:'#fff3b0',b:'#ff7a2e',gw:.48}),[ball(.08),c,0,.2,.1]])
}));
// 낙원의 문지기: 큰 열쇠와 등불을 든 문지기
const gatekeeperParts=COL.map(c=>({
 body:sculpt([bell('#e9f0e4',.3,.54,.84,.62),...belt(.45,.58,'#6a8068',GOLD_C),...sleeves('#f3efe2',{r:.12,left:[.46,.7,.24],glove:SKIN}),[ball(.42),SKIN,0,1.28],...gaze(1.24,.38,'#80967c',.1),dome('#d4ffe0',.47,1.28,1.34,-.04),[cyl(.48,.48,.07,12),GOLD_C,0,1.42],limb('#8a5a33',-.44,.78,.28,-.44,1.18,.28,.04),[box(.22,.28,.22),'#ffe08a',-.44,.64,.28]]),
 leg:legs('#cfd8cc','#5c4a38'),
 arm:sculpt([limb(GOLD_C,0,0,0,0,1.35,0,.05,.05),[new T.TorusGeometry(.2,.045,6,12),GOLD_C,0,1.46,0],[box(.2,.06,.05),GOLD_C,.12,1.15,0],[box(.16,.06,.05),GOLD_C,.1,1.04,0]])
}));
// 머리를 감싸고 앞(+z)이 뚫린 두건. a는 뚫린 크기(각도)
const hoodOf=(col,r,y,z,a=1)=>[new T.SphereGeometry(r,18,12,0,TAU,a,Math.PI-a).rotateX(Math.PI/2),col,0,y,z];
// 침묵의 수도자: 정수리를 민 머리, 갈색 수도복과 젖혀 둔 두건, 어깨에서 늘어진 천, 밧줄 허리띠, 나무 십자가 지팡이
const silentmonkParts=COL.map(c=>({
 body:sculpt([bell('#6b4a30',.34,.64,1.02,.56),[box(.34,.66,.06),c,0,.56,.5,-.24],[cyl(.45,.46,.1,16),'#e0cfa0',0,.7],limb('#e0cfa0',.26,.7,.42,.3,.24,.6,.035),[ball(.06),'#e0cfa0',.3,.24,.6],[ball(.06),'#e0cfa0',.285,.42,.54],
  ...sleeves('#6b4a30',{r:.14,wide:.2,left:[.42,.74,.34]}),[new T.TorusGeometry(.35,.14,8,18).rotateX(Math.PI/2),'#553923',0,1.02,-.03],[ball(.27).scale(1.1,.9,.7),'#553923',0,.98,-.38],
  [ball(.42),SKIN,0,1.4],[new T.TorusGeometry(.35,.12,8,20).rotateX(Math.PI/2),'#4a2f1c',0,1.56,-.04],[ball(.4).scale(1.04,.72,.8),'#4a2f1c',0,1.44,-.13],
  ...noInk([...both(s=>[[new T.TorusGeometry(.075,.018,5,10,Math.PI).rotateZ(Math.PI),'#1d2433',s*.16,1.4,.4],[box(.16,.04,.05),'#4a2f1c',s*.17,1.51,.4,0,-s*.12],[ball(.06).scale(1,.7,.4),'#f3a283',s*.26,1.28,.33]]),[box(.1,.025,.03),'#a8674a',0,1.23,.39]]),
  [box(.07,.28,.05),'#c99a5b',0,.9,.53],[box(.2,.07,.05),'#c99a5b',0,.94,.53]]),
 leg:legs('#553923','#3b281a',.18),
 arm:sculpt([limb('#8a5a33',0,-.6,0,0,1.3,0,.05),[box(.11,.62,.1),'#a8743f',0,1.5],[box(.44,.11,.1),'#a8743f',0,1.58],[ball(.13),SKIN]])
}));
// 장송 사제: 얼굴에 그늘이 지는 깊은 두건, 바닥에 끌리는 검은 로브와 뒷자락, 보랏빛 향로
const dirgepriestParts=COL.map(c=>({
 body:sculpt([bell('#242030',.3,.74,1.12,.58),[cyl(.75,.8,.09,20),'#6d5a94',0,.06],[cyl(.5,.66,.12,20).scale(1,1,1.1),'#242030',0,.07,-.5],[cyl(.66,.7,.05,20).scale(1,1,1.1),'#6d5a94',0,.03,-.5],
  ...both(s=>[[box(.13,.84,.06),c,s*.14,.62,.5,-.33]]),[cyl(.42,.43,.08,16),GOLD_C,0,.78],...sleeves('#332c42',{r:.14,wide:.25,left:[.5,.7,.28],glove:'#d9c9c0'}),
  [cyl(.3,.52,.24,16),'#332c42',0,1.1],[ball(.4),'#d9b79a',0,1.38],hoodOf('#242030',.54,1.42,-.06,.86),[new T.TorusGeometry(.41,.06,8,22),'#6d5a94',0,1.42,.3],limb('#242030',0,1.74,-.3,0,1.72,-.72,.24,.05),
  ...noInk([...both(s=>[[ball(.06).scale(1,1.2,.6),'#c9b0ff',s*.15,1.36,.38]]),...both(s=>[[box(.17,.04,.05),'#241c30',s*.16,1.48,.38,0,s*.25]])])]),
 leg:legs('#1c1926','#1c1926',.18),
 arm:sculpt([limb(GOLD_C,0,0,0,0,.95,0,.04,.04),[ball(.18),'#c9b0ff',0,1.08,0],[new T.TorusGeometry(.2,.035,6,12),GOLD_C,0,1.08,0],[ball(.13),'#d9c9c0']])
}));
// 굶주린 성물함: 뚜껑을 벌린 이빨 달린 금빛 궤짝. 이빨 사이로 긴 혀가 바닥까지 늘어짐
const tongueAt=(pts,r,w)=>{const k=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return new T.TubeGeometry(k,20,r,8).scale(w,1,1)};
const reliquaryParts=COL.map(c=>({
 body:sculpt([[box(1.06,.6,.78),'#7a5428',0,.58],[box(1.16,.12,.88),GOLD_C,0,.28],[box(1.14,.1,.86),GOLD_C,0,.88],...both(s=>[[box(.12,.66,.86),GOLD_C,s*.5,.58]]),[box(.98,.34,.66),'#3a0a16',0,1.04,-.06],
  [new T.CylinderGeometry(.44,.44,1.1,16,1,false,0,Math.PI).rotateZ(Math.PI/2),'#8f622c',0,1.34,-.1,-.5],...[-.46,0,.46].map(x=>[new T.TorusGeometry(.46,.05,6,16,Math.PI).rotateY(Math.PI/2),GOLD_C,x,1.34,-.1,-.5]),
  ...[-.42,-.21,0,.21,.42].map(x=>[cone(.085,.26,5),BONE,x,1.4,.27,Math.PI-.3]),...[-.44,-.25,.41].map(x=>[cone(.08,.22,5),BONE,x,1.02,.36]),
  [tongueAt([[0,.98,-.1],[0,1.04,.3],[0,.9,.54],[0,.55,.56],[0,.22,.6],[0,.1,.82]],.07,2.3),'#e0526e',.1,0,0],[ball(.1).scale(1.6,.75,1),'#e0526e',.1,.1,.84],...noInk([[tongueAt([[0,1.1,.3],[0,.95,.6],[0,.55,.625],[0,.24,.66]],.014,1.6),'#a82e4c',.1,0,0]]),
  [box(.26,.36,.05),c,-.26,.58,.41],...noInk([[box(.07,.26,.05),GOLD_C,-.26,.58,.45],[box(.18,.07,.05),GOLD_C,-.26,.63,.45]])]),
 leg:sculpt([limb(GOLD_C,0,.06,0,0,-.2,.02,.11,.08),[ball(.12),'#b88628',0,-.22,.05]]),
 arm:sculpt([limb(GOLD_C,0,0,0,0,.65,0,.06,.05),[ball(.18),'#d9a838',0,.75,0]])
}));
const ringwardParts=COL.map(c=>{const halo=(r,w,col,y,z=0)=>[new T.TorusGeometry(r,w,8,36).scale(1,1,.4).rotateX(Math.PI/2),col,0,y,0,.22,z];return{
 body:sculpt([bell('#3d4a7a',.36,.56,.86,.6),[cyl(.57,.6,.1,16),GOLD_C,0,.2],[box(.26,.62,.08),c,0,.56,.47,-.2],[cyl(.44,.4,.36,14),'#5b6aa3',0,.9],starOf('#ffe9a0',.12,0,.94,.44,.06),
  halo(1.22,.1,'#e3c98f',.74,.06),halo(1.0,.06,'#c09a58',.74,.06),
  ...both(s=>[[ball(.23).scale(1.1,.8,1),'#5b6aa3',s*.5,1.06],[cyl(.2,.23,.06,12),GOLD_C,s*.5,.98]]),...sleeves('#3d4a7a',{glove:'#c9d4ee',left:[.6,.64,.24],wide:.14}),
  [ball(.4),SKIN,0,1.42],dome('#5b6aa3',.47,1.6,1.46,-.03),[cyl(.47,.48,.09,18),GOLD_C,0,1.5],[box(.09,.26,.08),GOLD_C,0,1.42,.42],[ball(.13),'#e3c98f',0,2.02],halo(.23,.03,'#c09a58',2.02,.2),...gaze(1.38,.39,null)]),
 leg:legs('#2c3557','#5b6aa3',.24),
 arm:sculpt([[cyl(.05,.05,1.25,8),'#4b4759',0,.32],[new T.TorusGeometry(.58,.09,8,32),'#e3c98f',0,1.4],[new T.TorusGeometry(.43,.04,6,28),'#8fe3ff',0,1.4],[ball(.14),c,0,1.4],...[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return[cone(.085,.28,5),'#dff4ff',Math.sin(a)*.75,1.4+Math.cos(a)*.75,0,0,-a]}),[ball(.13),'#c9d4ee']])
}});
// 마법 도둑: 보랏빛 단을 두른 큰 두건 밑으로 금발이 보이는 장난스러운 꼬마 마법사. 등에 훔친 마나 자루, 손에 별 수정 지팡이
const manathiefParts=COL.map(c=>({
 body:sculpt([bell('#2b3f78',.24,.5,.7,.5),[cyl(.5,.53,.08,16),'#a678e8',0,.18],[box(.18,.34,.06),c,0,.4,.44,-.3],...belt(.38,.56,'#5b3f94'),...sleeves('#2b3f78',{r:.12,wide:.17,y:.84,left:[.46,.7,.34]}),
  ...cape('#3a2a6b','#a678e8',1.15,.8,.56,-.34,.24),[ball(.34).scale(1,1.05,.85),'#62c4ff',.3,.62,-.56],[cyl(.1,.15,.14,10),'#62c4ff',.3,1.0,-.56],[new T.TorusGeometry(.12,.035,6,12).rotateX(Math.PI/2),GOLD_C,.3,.95,-.56],...noInk([starOf('#d9f4ff',.15,.3,.64,-.86,.04)]),
  [ball(.48),SKIN,0,1.34],hoodOf('#3a2a6b',.6,1.42,-.08,.95),[new T.TorusGeometry(.49,.06,8,24),'#a678e8',0,1.42,.28],limb('#3a2a6b',0,1.84,-.3,.16,1.94,-.72,.26,.06),[ball(.1),'#ffe08a',.18,1.93,-.78],
  ...[[-.26,.3],[-.03,.16],[.2,-.2]].map(([x,r])=>[ball(.2).scale(1,.62,.5),'#ffd764',x,1.68,.34,0,r]),...both(s=>[[ball(.13).scale(.8,1.9,.8),'#ffd764',s*.4,1.24,.3]]),
  ...noInk([...both(s=>[[ball(.1).scale(.85,1.25,.5),'#2a3f8f',s*.17,1.36,.44],[ball(.04),'#ffffff',s*.17+.03,1.42,.49],[ball(.07).scale(1.1,.6,.4),'#ff9d9d',s*.3,1.22,.36]]),[new T.TorusGeometry(.07,.016,5,10,Math.PI).rotateZ(Math.PI),'#a8483e',.02,1.2,.46]]),
  [ball(.09),c,0,.93,.42],...both(s=>[[cone(.13,.26,6),c,s*.16,.93,.4,0,s*Math.PI/2]])]),
 leg:legs('#f4effc','#5b3f94',.17),
 arm:sculpt([limb('#5b3f94',0,-.25,0,0,.62,0,.045),starOf('#88e0ff',.26,0,.84,.06,.12),...noInk([[ball(.07),'#ffffff',0,.84,.08]]),[ball(.06),GOLD_C,0,.58],[ball(.12),SKIN]])
}));
const unitParts={gatekeeper:gatekeeperParts,sixwing:sixwingParts,silentmonk:silentmonkParts,dirgepriest:dirgepriestParts,reliquary:reliquaryParts,casket:casketParts,fiend:fiendParts,martyr:martyrParts,apostate:apostateParts,graveknight:graveknightParts,pope:popeParts,crusader:crusaderParts,siegetower:siegetowerParts,orb:orbParts,wagon:wagonParts,cart:cartParts,tribute:tributeParts,scout:scoutParts,heavyinf:heavyinfParts,fang:fangParts,pilgrim:pilgrimParts,artisan:artisanParts,mastersmith:mastersmithParts,inquisitor:inquisitorParts,spellblade:spellbladeParts,manapot:manapotParts,royal:royalParts,sapper:sapperParts,squire:squireParts,marshal:marshalParts,adept:adeptParts,golem:golemParts,runegolem:runegolemParts,minigolem:minigolemParts,emberling:emberlingParts,giantgolem:giantgolemParts,froster:frosterParts,gargoyle:gargoyleParts,pyro:pyroParts,mirror:mirrorParts,manathief:manathiefParts,ringward:ringwardParts,hecate:hecateParts,pluto:plutoParts,seraph:seraphParts,fallen:fallenParts,angel:angelParts,templar:templarParts,priest:priestParts,zealot:zealotParts,paladin:paladinParts,necro:necroParts,skeleton:skeletonParts,commander:commanderParts,hero:heroParts,inf:soldierParts,archer:archerParts,knight:knightParts,king:kingParts,catapult:catapultParts};
const HERO_SIZE=[1,1.2,1.35]; // 시골 용사의 진화 단계마다의 크기
const HEAD={beast:7.2,gatekeeper:2.6,sixwing:3.2+AIR_H,casket:2.1,reliquary:2.4,silentmonk:2.6,dirgepriest:2.7,fiend:3.1,martyr:2.4,apostate:2.5,graveknight:2.7,pope:3.6,crusader:2.5,get siegetower(){return 3.9*GOLEM_SIZE.siegetower},orb:2.6,wagon:2.4,cart:2.2,tribute:2.2,scout:2.4,heavyinf:2.7,pilgrim:2.6,artisan:2.4,mastersmith:3.4,inquisitor:2.8,spellblade:2.7,manapot:2.2+AIR_H,royal:2.6,sapper:2.4,squire:2.2,marshal:3.3,adept:2.8,golem:2.4,runegolem:2.4,minigolem:1.3,emberling:1.7,firesprite:2.2,salam:3.3,giantgolem:4.1,froster:2.7,gargoyle:2.5+AIR_H,pyro:3,mirror:2.3,manathief:2.6,ringward:2.7,hecate:3.1,pluto:8.6,seraph:3.1+AIR_H,fallen:3.2,angel:2.5+AIR_H,templar:2.4,priest:2.9,zealot:2.3,paladin:2.6,necro:2.7,skeleton:2.2,commander:3,hero:2.6,fang:2.5,inf:2.4,archer:2.4,knight:2.6,king:3.2,get catapult(){return 2.3*GOLEM_SIZE.catapult}}; // 체력 막대 높이
// 움직이는 부분이 없는 건물
// 기도실: 박공지붕의 작은 예배당, 지붕 위의 십자가, 문 앞의 촛불
const prayerParts=COL.map(c=>build([[box(.8,.6,1),'#f3efe2',0,.3],[cone(.78,.6,4),c,0,.9],[box(.08,.5,.08),'#f2c14e',0,1.4],[box(.3,.08,.08),'#f2c14e',0,1.48],[box(.28,.42,.06),'#8a5a33',0,.21,.51],
 [cyl(.13,.13,.05,12),'#9fd0ff',0,.52,.51,Math.PI/2],[cyl(.06,.06,.3,8),'#fff3b0',-.52,.15,.5],[cone(.06,.16,6),'#ff9d2e',-.52,.38,.5],[cyl(.06,.06,.22,8),'#fff3b0',.52,.11,.5],[cone(.06,.16,6),'#ff9d2e',.52,.3,.5]]));
// 공양 제단: 계단 위의 검은 돌 제단, 붉은 천, 양옆의 촛대
const altarParts=COL.map(c=>build([[box(1.3,.16,1.1),'#6d7280',0,.08],[box(1.05,.16,.85),'#8d929d',0,.24],[box(.85,.5,.55),'#3a3440',0,.56],[box(1,.12,.68),'#57505f',0,.86],[box(.34,.6,.7),c,0,.66],[box(.3,.05,.42),'#a02438',0,.95],
 [cone(.07,.45,4),'#dfe6ee',0,1.2,0,Math.PI],[box(.26,.06,.08),'#f2c14e',0,1.42],[cyl(.05,.05,.2,6),'#8a5a33',0,1.54],...[-.55,.55].flatMap(x=>[[cyl(.05,.08,.9,8),'#f2c14e',x,.6,.3],[cone(.09,.26,6),'#ff5a1e',x,1.18,.3]])]));
// 속죄의 종: 돌 단 위의 두 기둥과 들보, 그 사이에 매달린 커다란 금빛 종. 위에서 내려다봐도 종이 가려지지 않게 지붕은 없음
const bellParts=COL.map(c=>build([[box(1.5,.16,1.1),'#a9adb8',0,.08],[box(1.3,.12,.9),'#d9d3c0',0,.21],...[-.62,.62].flatMap(x=>[[box(.22,1.6,.28),'#f3efe2',x,1.05],[box(.3,.12,.36),'#f2c14e',x,.36],[box(.32,.14,.38),c,x,1.9],[cone(.17,.3,4),c,x,2.1]]),
 [box(1.3,.16,.2),'#8a5a33',0,1.78],[box(.08,.44,.08),'#f2c14e',0,2.06],[box(.28,.08,.08),'#f2c14e',0,2.14],
 [ball(.27),'#ffd65a',0,1.48,.1],[cyl(.27,.38,.5,16),'#f2c14e',0,1.2,.1],[cyl(.46,.49,.11,16),'#ffe08a',0,.92,.1],[ball(.12),'#8a5a33',0,.8,.1],[box(.12,.3,.06),'#fff3b0',0,1.22,.45],[box(.28,.08,.06),'#fff3b0',0,1.28,.45]]));
// 응보의 가시관: 낮은 돌 제단 위에 비스듬히 떠 있는 커다란 가시관과 그 안의 붉은 보석. 위에서 내려다봐도 고리의 구멍과 가시가 보이게 앞으로 기울임
const thorncrownParts=COL.map(c=>{
 const Y=1.45,R=.7,tilt=o=>o.rotateX(.5),vine=(w,x,z)=>tilt(new T.TorusGeometry(R,w,8,30).rotateX(Math.PI/2+x).rotateZ(z));
 const spike=(a,h,up)=>tilt(new T.ConeGeometry(.07,h,5).rotateX(Math.PI/2).translate(0,0,h/2).rotateX(-up).translate(0,0,R).rotateY(a));
 return sculpt([[cyl(.84,.92,.18,8),'#a9adb8',0,.09],[cyl(.68,.74,.16,8),'#d9d3c0',0,.26],[cyl(.36,.46,.36,8),HOLY_W,0,.52],[cyl(.44,.4,.1,8),c,0,.74],
  ...noInk([[new T.OctahedronGeometry(.2,0).scale(1,1.35,1),'#e23a4e',0,1.2]]),
  [vine(.085,0,0),'#6b4128',0,Y],[vine(.06,.17,0),'#9a6238',0,Y],[vine(.06,0,.17),'#835029',0,Y],
  ...[...Array(11)].map((_,i)=>[spike(i*TAU/11+.2,i%2?.34:.26,[.2,1.1,-.5][i%3]),'#e8d3a2',0,Y])])});
// 목자의 탑: 둥근 흰 탑 위에 커다란 목자의 지팡이가 솟고, 문에서 영혼이 나오는 푸른 빛이 비침
const shepherdParts=COL.map(c=>sculpt([[cyl(.78,.9,.2,12),'#a9adb8',0,.1],[cyl(.52,.66,1.2,14),HOLY_W,0,.8],[cyl(.57,.6,.1,14),GOLD_C,0,.52],[cyl(.68,.54,.2,14),'#d9d3c0',0,1.46],...[...Array(8)].map((_,i)=>{const a=i*TAU/8;return[box(.17,.2,.17),HOLY_W,Math.sin(a)*.58,1.64,Math.cos(a)*.58]}),[cyl(.5,.5,.06,14),c,0,1.58],
  ...noInk([[cyl(.24,.24,.1,16).scale(1,1,1),'#9fd8ff',0,.62,.6,Math.PI/2],[box(.48,.6,.1),'#9fd8ff',0,.34,.63],[box(.26,.5,.12),'#ffffff',0,.36,.65]]),...both(s=>[plate(c,[[-.1,.4],[.1,.4],[.1,-.34],[0,-.22],[-.1,-.34]],.05,s*.44,1.06,.42,0,0,s*.75)]),
  limb('#b07a45',0,1.5,0,0,2.5,0,.075),[new T.TorusGeometry(.27,.075,8,18,Math.PI*1.35),'#c99253',.27,2.5,0,0,-Math.PI*.35],[ball(.12),'#fff3b0',.27,2.46],[cone(.1,.16,10),GOLD_C,.44,2.2]]));
const royalbankParts=COL.map(c=>sculpt([[box(1.55,.22,1.35),'#b8bcc6',0,.11],[box(1.38,.9,1.16),'#e8e2d2',0,.67],[box(1.48,.12,1.26),'#d9d2c0',0,1.15],[cone(1.05,.52,4),GOLD_C,0,1.47,0,Math.PI/4],[cyl(.11,.13,.88,8),'#f2ece0',-.5,.64,.62],[cyl(.11,.13,.88,8),'#f2ece0',0,.64,.62],[cyl(.11,.13,.88,8),'#f2ece0',.5,.64,.62],[box(1.3,.12,.18),c,0,1.1,.62],[ball(.18),GOLD_C,0,1.76]]));
const customsParts=COL.map(c=>sculpt([[box(1.5,.2,1.25),'#8f7b62',0,.1],[box(1.22,.82,.98),'#d6c7a8',0,.61],[box(1.34,.14,1.1),c,0,1.08],[box(.38,.5,.08),'#5a3c24',0,.45,.5],[box(.5,.34,.5),'#b07a45',.62,.27,.18],[box(.34,.28,.34),GOLD_C,.62,.54,.18],[cyl(.04,.04,1.15,6),'#6f4824',-.62,.76,-.2],[box(.46,.28,.05),c,-.4,1.16,-.2]]));
const requisitionParts=COL.map(c=>sculpt([[box(1.55,.22,1.35),'#7a6a58',0,.11],[box(1.28,.76,1.04),'#b59872',0,.6],[box(1.38,.12,1.14),c,0,1.04],[box(.58,.52,.1),'#5c3d22',0,.46,.52],[cyl(.04,.04,1.3,6),'#6f4824',.62,.85,-.22],[box(.52,.3,.05),GOLD_C,.36,1.3,-.22],[box(.38,.3,.38),'#c28e46',-.62,.28,.22]]));
const commandpostParts=COL.map(c=>sculpt([[box(1.6,.22,1.4),'#98a0ad',0,.11],[box(1.28,.9,1.08),'#cfd6e0',0,.67],[box(1.4,.14,1.2),c,0,1.18],[cone(.92,.48,4),'#596270',0,1.48,0,Math.PI/4],[cyl(.05,.05,1.1,6),GOLD_C,0,2.05],[box(.5,.3,.05),c,.26,2.35],[box(.42,.52,.08),'#4b3a2e',0,.48,.55]]));
const leadtowerParts=COL.map(c=>sculpt([
 [box(1.56,.24,1.56),'#3c434e',0,.12],[box(1.24,1.42,1.24),'#565f6d',0,.95],
 [box(1.34,.14,1.34),'#353b45',0,.56],[box(1.34,.14,1.34),'#353b45',0,1.24],[box(1.38,.18,1.38),'#464e5b',0,1.72],
 [box(.38,.86,.16),'#687282',0,1.02,.68],[box(.38,.86,.16),'#687282',0,1.02,-.68],[box(.16,.86,.38),'#687282',.68,1.02,0],[box(.16,.86,.38),'#687282',-.68,1.02,0],
 [new T.TorusGeometry(.78,.065,6,16),'#232830',0,.92,0,Math.PI/2],[new T.TorusGeometry(.68,.06,6,14),'#232830',0,1.52,0,Math.PI/2],
 [box(.94,.1,.94),c,0,1.86],[cyl(.14,.2,.46,8),'#6f7b8e',0,2.14],[ball(.18),'#9db6d6',0,2.46],
 ...noInk([[-.48,1.36,.65],[.48,1.36,.65],[-.48,.48,.65],[.48,.48,.65],[-.48,1.36,-.65],[.48,1.36,-.65],[.65,1.36,-.48],[.65,1.36,.48],[-.65,1.36,-.48],[-.65,1.36,.48]].map(([x,y,z])=>[ball(.055),'#b8c2d0',x,y,z]))
]));
// 천국의 문: 구름 받침 위의 흰 돌 기둥과 금빛 아치문, 안쪽 빛은 센 수에 따라 밝아짐(userData.gateGlow)
const heavengateParts=COL.map(c=>sculpt([
 [ball(.72).scale(1.25,.32,.95),'#f4f7fb',0,.14,0],[ball(.5).scale(1,.32,.85),'#e9eff7',-.62,.16,.15],[ball(.5).scale(1,.32,.85),'#e9eff7',.62,.16,.15],
 [box(1.2,.14,.72),'#ede8dc',0,.34,0],
 ...[-.52,.52].flatMap(x=>[[box(.26,1.28,.3),'#f7f4ec',x,1.02,0],[box(.34,.12,.38),GOLD_C,x,.44,0],[box(.34,.12,.38),GOLD_C,x,1.66,0]]),
 [new T.TorusGeometry(.52,.13,8,16,Math.PI),GOLD_C,0,1.68,0],
 [new T.TorusGeometry(.52,.07,6,16,Math.PI),c,0,1.68,.08],
 [box(.28,.08,.08),GOLD_C,0,2.34,0],[box(.08,.3,.08),GOLD_C,0,2.36,0]
]));
// 부활의 성소: 흰 돌기둥에 둘러싸인 둥근 제단과 그 위에 떠 있는 금빛 고리(에너지에 따라 밝아짐, userData.shrineRing)
const revivalshrineParts=COL.map(c=>sculpt([
 [cyl(.95,1.08,.22,16),'#b8bdc7',0,.11],[cyl(.78,.86,.16,16),'#f3efe2',0,.3],
 [cyl(.36,.44,.48,12),'#f7f4ec',0,.6],[cyl(.48,.42,.1,12),GOLD_C,0,.86],
 ...[0,1,2,3,4,5].map(i=>{const a=i*TAU/6;return[cyl(.09,.1,1.35,8),'#f7f4ec',Math.cos(a)*.7,1.0,Math.sin(a)*.7]}),
 ...[0,1,2,3,4,5].map(i=>{const a=i*TAU/6;return[box(.18,.08,.18),c,Math.cos(a)*.7,1.68,Math.sin(a)*.7]})
]));
// 납골당: 뼈와 촛불이 놓인 벽감이 있는 낮은 석조 건물
const ossuaryParts=COL.map(c=>sculpt([
 [box(1.62,.2,1.26),'#7a7e86',0,.1],[box(1.42,.86,1.02),'#bfc3ca',0,.63],
 [box(1.52,.14,1.12),c,0,1.12],[cone(.88,.34,4),'#9096a2',0,1.35,0,Math.PI/4],
 ...[-.44,0,.44].flatMap(x=>[[box(.26,.46,.1),'#2b2d34',x,.56,.5],[ball(.08),'#ece7d8',x,.46,.53],[cyl(.04,.04,.16,6),'#fff3b0',x,.64,.53],[ball(.045),'#ff9d2e',x,.75,.53]])
]));
// 성스러운 알: 흰 돌 받침 위의 황금빛 알
const holyeggParts=COL.map(c=>sculpt([
 [cyl(.72,.84,.22,12),'#f3efe2',0,.11],[cyl(.58,.64,.14,12),GOLD_C,0,.28],
 [ball(.52).scale(.88,1.22,.88),'#ffe08a',0,.92],
 [new T.TorusGeometry(.44,.05,6,16),c,0,.85,0,Math.PI/2],
 [box(.14,.3,.05),'#fff8d6',0,.98,.43],[box(.28,.12,.05),'#fff8d6',0,1.02,.43]
]));
// 박격포대: 하늘을 향한 짧고 굵은 포신 1개
const mortarParts=COL.map(c=>build([[box(1.5,.24,1.5),'#7a7e86',0,.12],[cyl(.72,.82,.45,10),'#5b616c',0,.46],[cyl(.38,.44,.82,12),'#3a404c',0,1.02,.18,.38],[new T.TorusGeometry(.4,.06,6,12),c,0,1.38,.32,Math.PI/2+.38]]));
// 강철 구름: 하늘을 향한 포신 6개 묶음
const ironcloudParts=COL.map(c=>build([[box(1.7,.28,1.5),'#6f7580',0,.14],[box(1.45,.42,1.25),c,0,.48],...[[-.38,-.25],[0,-.25],[.38,-.25],[-.38,.25],[0,.25],[.38,.25]].map(([x,z])=>[cyl(.14,.17,1.15,8),'#343a46',x,1.12,z])]));
// 눈물의 성모상: 두 손을 모은 흰 석상
const madonnaParts=COL.map(c=>sculpt([
 [cyl(.76,.9,.24,12),'#b8bdc7',0,.12],[cyl(.6,.7,.16,12),HOLY_W,0,.3],
 bell(HOLY_W,.28,.46,.92,.78),[ball(.32),'#f3efe2',0,1.42],
 [box(.5,.32,.18),'#8fc8ff',0,1.18,.26],[box(.26,.16,.08),c,0,.64,.36],
 [new T.TorusGeometry(.34,.04,6,16),'#8fc8ff',0,1.62,-.04,Math.PI/2]
]));
// 심판하는 천사상: 칼을 치켜든 석상
const swordangelParts=COL.map(c=>sculpt([
 [cyl(.8,.94,.24,12),'#9da4b2',0,.12],[cyl(.64,.74,.16,12),'#e5e0d4',0,.3],
 bell('#d8d2c4',.3,.48,.9,.78),[ball(.34),'#e9e4d8',0,1.44],[box(.28,.5,.08),c,0,.7,.4],
 ...both(s=>[[box(.12,.85,.42),'#f3efe2',s*.52,1.25,-.22,0,s*.35]]),
 [box(.12,1.1,.08),GOLD_C,.38,1.9,.15],[box(.44,.1,.1),GOLD_C,.38,1.45,.15]
]));
const plainParts={madonna:madonnaParts,swordangel:swordangelParts,mortar:mortarParts,ironcloud:ironcloudParts,holyegg:holyeggParts,shepherd:shepherdParts,heavengate:heavengateParts,ossuary:ossuaryParts,revivalshrine:revivalshrineParts,thorncrown:thorncrownParts,bell:bellParts,smithy:smithyParts,altar:altarParts,prayer:prayerParts,school:schoolParts,supply:supplyParts,royalbank:royalbankParts,customs:customsParts,envoy:requisitionParts,commandpost:commandpostParts,leadtower:leadtowerParts,engineer:engineerParts,wardstone:wardstoneParts,icespire:icespireParts,mercury:mercuryParts,workshop:workshopParts,jupiter:jupiterParts,saturn:saturnParts,uranus:uranusParts,neptune:neptuneParts,manawell:manawellParts};
const makeSupply=(side,ghost,kind)=>{const g=new T.Group();g.add(plainParts[kind][side].clone());if(kind=='heavengate'){const gm=new T.MeshBasicMaterial({color:0xfff3b0,transparent:true,opacity:.22,side:T.DoubleSide}),gl=new T.Mesh(new T.PlaneGeometry(.86,1.35),gm);gl.position.set(0,1.1,0);g.add(gl);g.userData.gateGlow=gm}if(kind=='revivalshrine'){const rm=new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.3}),rg=new T.Mesh(new T.TorusGeometry(.52,.07,8,20),rm);rg.rotation.x=Math.PI/2;rg.position.y=1.95;g.add(rg);g.userData.shrineRing=rm}if(ghost)asGhost(g);blob(g,side,1.3);return g};
const makeChest=()=>chestParts.clone();
// 종말의 짐승 (요한계시록 13장 · 바다의 일곱 머리 짐승): 표범 몸·곰 앞발·몸통 눈알 군집·일곱 머리(중앙 아문 칼상처)·열 뿔과 열 면류관·머리 위 오파님/일곱 인장 이중 회전 고리
function makeApocBeast(side,ghost){
 const tc=COL[side],DARK='#18111f',INK='#281a30',PALE='#ede4da',BLOOD='#b5162e',GLOW='#ff314d',GOLD='#d9a838',IRON='#3b3644',FUR='#8c6e4b';
 const eye=(x,y,z,r=.12,rx=0,ry=0)=>{const dx=Math.sin(ry)*Math.cos(rx),dy=-Math.sin(rx),dz=Math.cos(ry)*Math.cos(rx);return noInk([[ball(r),'#f6efe8',x,y,z,rx,0,ry],[ball(r*.68).scale(1,1,.55),GLOW,x+dx*r*.72,y+dy*r*.72,z+dz*r*.72,rx,0,ry],[ball(r*.38).scale(.42,1.18,.45),'#0e0408',x+dx*r,y+dy*r,z+dz*r,rx,0,ry]])};
 const crown=(x,y,z,r=.11,rx=0,rz=0)=>[[new T.TorusGeometry(r,.026,6,12),GOLD,x,y,z,Math.PI/2+rx,0,rz],...[0,1,2,3].map(i=>{const a=i*Math.PI/2;return[cone(.026,.11,4),GOLD,x+Math.cos(a)*r,y+.055,z+Math.sin(a)*r,rx,0,rz]})];
 const g=new T.Group(),fly=new T.Group();g.add(fly);
 fly.add(sculpt([[new T.TorusGeometry(1.48,.12,7,20),INK,0,.09,0,Math.PI/2],...noInk([[cyl(1.38,1.48,.06,18),'#2a0d1c',0,.03,0]])]));
 const body=new T.Group();body.position.set(0,1.22,-.22);
 body.add(sculpt([
  [ball(.78).scale(1.08,.96,1.25),FUR,0,.18,.38],[ball(.66).scale(.96,.88,1.25),FUR,0,-.06,-.46],
  ...[[-.52,.36,.52],[.54,.28,.44],[-.46,.08,-.28],[.48,.12,-.42],[0,.58,.15]].map(([sx,sy,sz])=>[ball(.15).scale(1.1,.7,1.2),DARK,sx,sy,sz]),
  [ball(.2).scale(1.15,.95,.6),BLOOD,0,.22,1.28],...eye(0,.22,1.36,.17,0,0),
  [ball(.18).scale(1.1,.6,1.1),BLOOD,0,.88,.24],...eye(0,.94,.24,.15,-Math.PI/2.1,0),
  [ball(.15).scale(1.1,.6,1.1),BLOOD,0,.72,-.42],...eye(0,.78,-.42,.13,-Math.PI/2.1,0),
  ...both(s=>[
   [ball(.15).scale(1.1,.95,.6),BLOOD,s*.58,.12,1.08,0,0,s*.55],...eye(s*.62,.12,1.15,.13,0,s*.55),
   [ball(.16).scale(1.1,.95,.6),BLOOD,s*.82,.38,.52,0,0,s*1.2],...eye(s*.88,.38,.54,.14,-.12,s*1.2),
   [ball(.14).scale(1.1,.95,.6),BLOOD,s*.76,.32,-.26,0,0,s*1.45],...eye(s*.82,.32,-.26,.12,-.1,s*1.45),
   [box(.14,.42,.62),BLOOD,s*.68,.08,.05],...[0,1,2].map(k=>limb(BONE,s*.66,.32,-.16+k*.22,s*.78,-.12,-.1+k*.22,.045,.03,6)),
   limb('#36251f',s*.62,.2,.66,s*1.04,-.38,.98,.24,.19,8),limb('#261915',s*1.04,-.38,.98,s*.96,-1.04,1.22,.2,.22,8),[box(.42,.2,.46),'#261915',s*.96,-1.12,1.32],
   ...[-1.5,-.5,.5,1.5].map(c=>[cone(.045,.26,5),BONE,s*.96+c*.09,-1.14,1.62,Math.PI/2+.15]),
   limb(FUR,s*.52,-.04,-.72,s*.82,-.58,-.98,.18,.14,7),limb('#36251f',s*.82,-.58,-.98,s*.74,-1.12,-.74,.14,.15,7),[box(.3,.16,.36),'#261915',s*.74,-1.14,-.64],
   plate(tc,[[0,.12],[s*.32,.04],[s*.42,-.58],[s*.12,-.78],[0,-.52]],.05,s*.34,.36,-.64,.25,0,s*.2)
  ]),
  limb(DARK,0,-.06,-1.02,0,.36,-1.72,.14,.08,7),limb(BLOOD,0,.36,-1.72,.28,.92,-1.96,.08,.03,6)
 ]));
 fly.add(body);
 // 머리 위 이중 성경 고리 (바깥 오파님 눈알 금고리 + 안쪽 일곱 인장 가시 고리)
 const haloOuter=new T.Group();haloOuter.position.set(0,4.38,.36);
 const hops=[[new T.TorusGeometry(1.42,.068,8,28),GOLD,0,0,0,Math.PI/2]];
 for(let i=0;i<8;i++){const a=i*TAU/8,x=Math.cos(a)*1.42,z=Math.sin(a)*1.42;hops.push(...eye(x,0,z,.115,0,Math.atan2(x,z)));if(i%2===0)hops.push([cone(.05,.24,4),GOLD,Math.cos(a)*1.58,0,Math.sin(a)*1.58,0,0,-a+Math.PI/2],[box(.05,.28,.05),BLOOD,x,.16,z])}
 haloOuter.add(sculpt(hops));fly.add(haloOuter);
 const haloInner=new T.Group();haloInner.position.set(0,4.38,.36);
 const hips=[[new T.TorusGeometry(.98,.045,8,20),'#4f281a',0,0,0,Math.PI/2]];
 for(let i=0;i<10;i++){const a=i*TAU/10,c=Math.cos(a),s=Math.sin(a),u=i%2?1:-1;hips.push([cone(.038,.22,5),IRON,c*1.02,u*.04,s*1.02,u*.5,Math.atan2(-c,s)])}
 for(let i=0;i<7;i++){const a=i*TAU/7,x=Math.cos(a)*.98,z=Math.sin(a)*.98;hips.push([cyl(.11,.11,.06,10),BLOOD,x,0,z,Math.PI/2,0,-a],[new T.TorusGeometry(.12,.025,6,12),GOLD,x,0,z,0,0,-a+Math.PI/2])}
 haloInner.add(sculpt(hips));fly.add(haloInner);
 // 일곱 머리 + 열 뿔과 열 면류관
 const specs=[[0,.46,.95,0,1.98,1.72,1.12,2,true],[-.32,.42,.92,-1.08,1.68,1.56,.88,2,false],[.32,.42,.92,1.08,1.68,1.56,.88,2,false],[-.48,.22,.82,-1.32,.96,1.38,.78,1,false],[.48,.22,.82,1.32,.96,1.38,.78,1,false],[-.24,.64,.72,-.72,2.42,1.06,.76,1,false],[.24,.64,.72,.72,2.42,1.06,.76,1,false]];
 const necks=[];
 specs.forEach(([ox,oy,oz,tx,ty,tz,sc,horns,scarred],idx)=>{
  const ng=new T.Group();ng.position.set(ox,oy,oz);
  const dx=tx-ox,dy=ty-oy,dz=tz-oz,mx=dx*.52,my=dy*.56+.16,mz=dz*.46,yaw=Math.atan2(dx,dz)*.55;
  ng.add(sculpt([limb(idx%2?DARK:FUR,0,0,0,mx,my,mz,.17*sc,.14*sc,7),limb(BLOOD,mx,my,mz,dx,dy,dz,.14*sc,.13*sc,7),...eye(mx,my+.08*sc,mz+.12*sc,.075*sc,0,yaw)]));
  const hg=new T.Group();hg.position.set(dx,dy,dz);hg.rotation.y=yaw;
  const hps=[[ball(.29*sc).scale(.95,.9,1.22),scarred?PALE:INK,0,.04,0],[box(.34*sc,.16*sc,.44*sc),scarred?PALE:DARK,0,.09,.22*sc,-.14],[box(.3*sc,.13*sc,.42*sc),BLOOD,0,-.15*sc,.2*sc,.44],...noInk([[ball(.15*sc),GLOW,0,-.02,.18*sc]]),...both(s=>[[cone(.038*sc,.17*sc,4),BONE,s*.11*sc,-.03*sc,.38*sc,Math.PI],[cone(.034*sc,.14*sc,4),BONE,s*.09*sc,-.12*sc,.36*sc,-.35]]),...eye(-.14*sc,.12*sc,.2*sc,.085*sc,0,-.35),...eye(.14*sc,.12*sc,.2*sc,.085*sc,0,.35)];
  if(scarred){for(let m=0;m<10;m++){const a=m*TAU/10;hps.push([cone(.08,.34,5),'#4a2818',Math.cos(a)*.28,Math.sin(a)*.28,-.06,0,a-Math.PI/2])}hps.push([box(.44,.08,.12),GLOW,0,.21,.22,0,0,.28],...[-.12,0,.12].map(k=>[box(.035,.16,.14),IRON,k,.21,.24,0,0,-.45]))}
  if(horns===2)hps.push(...both(s=>[limb(DARK,s*.12*sc,.22*sc,-.02,s*.28*sc,.68*sc,-.16*sc,.055*sc,.02*sc,6),...crown(s*.22*sc,.52*sc,-.11*sc,.095*sc,0,-s*.22)]));
  else hps.push(limb(DARK,0,.24*sc,-.02,0,.72*sc,-.14*sc,.055*sc,.02*sc,6),...crown(0,.54*sc,-.09*sc,.09*sc));
  hg.add(sculpt(hps));ng.add(hg);body.add(ng);necks.push({ng,hg,idx});
 });
 if(ghost)asGhost(g,false,ghost=='wait');blob(g,side,1.9);
 const dummy=()=>new T.Group();
 g.userData={body,fly,l:dummy(),r:dummy(),arm:dummy(),side,ghost,beastTick(t,reborn,fight){
  const fast=reborn===2?1.65:1,down=reborn===1?.45:0;
  body.position.y=1.22-down+(reborn===1?.03*Math.sin(t*18):.07*Math.sin(t*2.4*fast));
  haloOuter.position.y=4.38-down*.8+.08*Math.sin(t*2.1*fast);haloOuter.rotation.set(.18,t*.9*fast,.12*Math.sin(t*1.1));
  haloInner.position.y=4.38-down*.8+.08*Math.sin(t*2.1*fast+.6);haloInner.rotation.set(-.22,-t*1.25*fast,.16*Math.cos(t*1.3));
  necks.forEach(({ng,hg,idx})=>{ng.rotation.x=(reborn===1?.32:.09*Math.sin(t*3*fast+idx*1.1));ng.rotation.z=.11*Math.cos(t*2.5*fast+idx*.9);hg.rotation.x=(fight?.22:.12)*Math.sin(t*3.8*fast+idx*1.4)});
 }};
 return g;
}
const shapeOf=t=>t.envoy?'envoy':t.kind; // 원정 수레로 강화한 세관은 모형이 다름
const make=(kind,side,ghost)=>kind=='beast'?makeApocBeast(side,ghost):kind=='gnawer'?makeWhelp(side,ghost):kind=='wyrm'?makeDragon(side,ghost):kind=='bahamut'?makeBahamut(side,ghost):kind=='moon'?makeMoon(side,ghost):plainParts[kind]?makeSupply(side,ghost,kind):BUILDINGS[kind]&&BUILDINGS[kind].wall?makeWall(side,ghost,kind):BUILDINGS[kind]?makeTower(side,ghost,kind):makeSoldier(side,ghost,kind);
// 유닛 모형 크기. 지도를 가까이서 보는 넓은 화면에서는 줄임 (판정과 사거리에는 영향 없음)
const UNIT_SCALE=.32,UNIT_SCALE_NARROW=.8,unitSize=()=>WIDE?UNIT_SCALE:UNIT_SCALE_NARROW;
// 건물도 같은 이유로 줄임. 목책은 길을 막는 너비를 보여 줘야 하므로 그대로
const BUILDING_SCALE=.5,buildingSize=kind=>WIDE&&!BUILDINGS[kind].wall?BUILDING_SCALE:1;
// 공중부양 빗자루를 탄 유닛: 모형을 띄우고 빗자루를 붙임. 준비 시간에 주거나 떼면 바로 바뀜
function mountBroom(m,on){
 const d=m.userData;if(!d.broom){if(!on)return;d.broom=broomParts[d.side].clone();if(d.ghost)asGhost(d.broom,false,d.ghost=='wait');d.fly.add(d.broom)}
 d.broom.visible=on;d.fly.position.y=on?AIR_H:0;if(!on)d.l.rotation.x=d.r.rotation.x=0;
}
// u: 모형이 나타내는 유닛 (가진 아이템에 따라 모습이 바뀜)
function sizeUnit(m,kind,side,u){if(kind=='gnawer'){m.scale.setScalar(whelpSize());return} // 길들인 새끼 용 (gnawer-model.js)
 if(kind=='bahamut'){m.scale.setScalar(BAHAMUT_SIZE);return}
 if(kind=='wyrm'){m.scale.setScalar(WYRM_SIZE);return} // 맹약의 용 (dragon-model.js)
 if(kind=='hecate')poseWitch(m,u);
 if(m.userData.eyes)m.userData.eyes.visible=!!(u&&u.turned);
 if(u)mountBroom(m,gearOf(u,'air')>0);const glow=m.userData.glow,rank=glow?S.p[side].rank:0;if(glow)glow.forEach((o,i)=>o.visible=rank>(i<2?0:1));m.scale.setScalar(unitSize()*(glow?HERO_SIZE[rank]:kind=='beast'?1.35:kind=='king'||kind=='marshal'||kind=='mastersmith'||kind=='seraph'||kind=='fallen'||kind=='pope'?1.2:kind=='fiend'?1.4:GOLEM_SIZE[kind]||1))}
// 무기가 얼굴을 가리지 않게 바깥으로 조금 기울여 드는 유닛
const TILT=new Set('casket reliquary silentmonk dirgepriest fiend martyr apostate graveknight pope crusader inf scout heavyinf royal squire knight marshal king hero commander sapper artisan mastersmith templar pilgrim priest zealot paladin inquisitor necro angel seraph fallen skeleton fang adept spellblade manapot froster pyro mirror manathief ringward hecate'.split(' '));
const FRAMES={}; // 팔과 다리의 자리가 다른 유닛 (union-models.js)
function makeSoldier(side,ghost,kind){
 const p=unitParts[kind][side],g=new T.Group(),fly=new T.Group(),body=p.body.clone(),l=p.leg.clone(),r=p.leg.clone(),arm=p.arms?new T.Group():p.arm.clone();
 const witch=p.arms?{arms:p.arms.map(a=>a.clone()),flames:witchFlames.map(f=>f.clone())}:null;if(witch){arm.add(...witch.arms);g.add(...witch.flames)} // 헤카테
 l.position.set(-.18,.36,0);r.position.set(.18,.36,0);arm.position.set(-.52,.75,.15);fly.add(body,l,r,arm);fly.position.y=liftOf(kind);g.add(fly); // 바닥의 원(blob)은 뜨지 않음
 if(kind=='catapult'){l.position.set(0,.3,.55);r.position.set(0,.3,-.55);arm.position.set(0,.6,.1);arm.rotation.x=-1}
 if(kind=='mobius'){l.position.set(0,.36,.5);r.position.set(0,.36,-.5);arm.position.set(0,CORE_Y,0)}
 if(kind=='siegetower'){l.position.set(0,.33,.55);r.position.set(0,.33,-.55);arm.position.set(0,0,0)}
 if(kind=='wagon'||kind=='cart'||kind=='tribute'){l.position.set(0,.33,.02);r.position.set(0,.33,-1.05);arm.position.set(0,0,0)}
 if(TILT.has(kind))arm.rotation.z=.2;
 const fr=FRAMES[kind];if(fr){l.position.set(-fr.legX,fr.legY,0);r.position.set(fr.legX,fr.legY,0);arm.position.set(fr.armX,fr.armY,fr.armZ)}
 const glow=kind=='hero'?heroGlow.map(o=>o.clone()):null;if(glow){body.add(glow[0],glow[2]);arm.add(glow[1],glow[3])}
 const eyes=p.eyes?p.eyes.clone():null;if(eyes){eyes.visible=false;body.add(eyes)} // 배교자의 붉은 눈
 const ward=p.ward?p.ward.clone():null;if(ward)fly.add(ward); // 따로 움직이는 방패
 if(ghost)asGhost(g,false,ghost=='wait');blob(g,side,kind=='catapult'||kind=='wagon'||kind=='cart'||kind=='tribute'||kind=='siegetower'||kind=='mobius'?1.4:1);g.userData={ward,eyes,l,r,arm,body,glow,fly,side,ghost,witch,orbit:body.getObjectByName('orbit')};if(witch)poseWitch(g);return g;
}
function makeTower(side,ghost,kind){
 if(kind=='statue')return makeStatue(side,ghost);const p=({cannon:cannonParts,bombard:bombardParts,furnace:furnaceParts,crystal:crystalParts}[kind]||towerParts)[side],g=new T.Group(),head=p.head.clone();g.add(p.foot.clone(),head);let pot=null;
 if(p.pot){const lava=makeLava();pot=p.pot.clone();pot.position.y=POT_Y;lava.scale.setScalar(.6);lava.position.y=.32;pot.add(lava);pot.userData.bubbles=[[-.22,.1],[.2,-.18],[.12,.26]].map(([x,z])=>{const b=p.bubble.clone();b.position.set(x,.32,z);pot.add(b);return b});head.add(pot)}
 if(ghost)asGhost(g);blob(g,side,1.3);g.userData={head,pot};return g}
