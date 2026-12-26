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
const plainLeg=build([[box(.22,.34,.3),'#5a3d2b',0,-.17,.02]]);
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
const asGhost=(g,inside)=>g.traverse(o=>{if(o.material===toon){o.material=ghostMat;if(!inside){const m=new T.Mesh(o.geometry,maskMat);m.renderOrder=1;o.renderOrder=2;o.add(m)}}else if(o.material===ink)o.visible=false});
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
const dragonParts=build([[ball(.85),'#7a4fc0',0,.85,-.1],[ball(.62),'#e6cf8f',0,.75,.28],[cyl(.3,.42,.9),'#7a4fc0',0,1.6,.4,.35],
 [ball(.45),'#8a5fd0',0,2.15,.62],[box(.42,.28,.5),'#8a5fd0',0,2.02,1.02],[ball(.08),'#ffe08a',-.24,2.3,.98],[ball(.08),'#ffe08a',.24,2.3,.98],
 [cone(.11,.5,8),'#f0e6d0',-.24,2.65,.4,-.4],[cone(.11,.5,8),'#f0e6d0',.24,2.65,.4,-.4],
 [box(1.5,.08,.9),'#a044a8',-1.15,1.6,-.35,0,-.5],[box(1.5,.08,.9),'#a044a8',1.15,1.6,-.35,0,.5],
 [cone(.35,1.5,8),'#7a4fc0',0,.45,-1.35,-Math.PI/2],[ball(.26),'#6a42ac',-.5,.2,.5],[ball(.26),'#6a42ac',.5,.2,.5]]);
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
// 종자: 귀까지 덮는 가죽 모자, 누빈 겉옷, 등에 멘 큰 방패, 짧은 칼
const squireParts=COL.map(c=>({
 body:sculpt([[cyl(.28,.42,.58,16),'#e3d8bd',0,.6],...noInk([-.2,.2].map(x=>[box(.03,.44,.03),'#b8a988',x,.64,.335-.02,-.2])),[box(.2,.52,.07),c,0,.6,.37,-.18],...belt(.4,.48),...sleeves('#e3d8bd'),[cyl(.25,.35,.13),c,0,.92],
  [ball(.46),SKIN,0,1.26],...gaze(1.2,.42,'#8a4f24',-.12),...[-.2,0,.2].map((x,i)=>[cone(.12,.26,6),'#a8642e',x,1.42,.4-Math.abs(x)*.4,2.7,x]),dome(SADDLE,.51,1.45,1.33,-.04),...both(s=>[[ball(.15).scale(.5,1.2,1),SADDLE,s*.47,1.24,-.02]]),[cyl(.51,.52,.09,16),SADDLE_D,0,1.42,-.03],[ball(.07),GOLD_C,0,1.83,-.04],
  ...shield(c,STEEL,GOLD_C,0,.82,-.4,.78,.98,Math.PI)]),
 leg:legs('#8a7a5c',SADDLE_D),
 arm:sculpt(sword({w:.18,len:.72,gw:.36,guard:STEEL_D}))
}));
// 왕실기사단장: 금테 두른 흰 갑옷, 크게 솟은 볏, 긴 망토, 등에 꽂은 깃발, 아주 큰 검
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
const flameParts=COL.map(c=>({
 foot:build([[cyl(.45,.6,.85,8),'#7b6a63',0,.42],[cyl(.62,.62,.18,8),c,0,.92]]),
 head:build([[ball(.42),'#b5533c',0,1.35,-.1],[cyl(.44,.44,.1,12),'#4a4e59',0,1.35,-.1],[cyl(.2,.14,.7,10),'#4a4e59',0,1.35,.5,Math.PI/2],[cyl(.27,.2,.16,10),'#f2a03d',0,1.35,.85,Math.PI/2],[cone(.14,.35,8),'#ff8a3a',0,1.9,-.1]])
}));
// 대포: 돌 받침 위의 나무 포가와 굵은 포신, 옆에 쌓은 포탄
const cannonParts=COL.map(c=>({
 foot:build([[cyl(.62,.72,.4,8),'#9aa1ab',0,.2],[cyl(.66,.66,.14,8),c,0,.46],...[[.62,.13,.5],[.86,.13,.3],[.72,.34,.4]].map(([x,y,z])=>[ball(.15),'#2b2f3a',x,y,z])]),
 head:build([[box(.12,.42,.95),'#8a5a33',-.33,.78,-.05],[box(.12,.42,.95),'#8a5a33',.33,.78,-.05],[cyl(.28,.28,.1,12),'#a9713f',-.45,.76,.1,0,Math.PI/2],[cyl(.28,.28,.1,12),'#a9713f',.45,.76,.1,0,Math.PI/2],
  [cyl(.22,.31,1.45,12),'#4a5160',0,1.16,.3,1.35],[cyl(.29,.29,.16,12),'#6d7a8c',0,1.31,.96,1.35],[cyl(.17,.17,.05,12),'#14171e',0,1.33,1.06,1.35],[cyl(.33,.33,.12,12),c,0,1.08,-.1,1.35],[ball(.31),'#4a5160',0,1,-.42],[ball(.11),'#f2c14e',0,.96,-.76]])
}));
const wallParts=COL.map(c=>build([...[-.66,-.33,0,.33,.66].flatMap((x,i)=>[[cyl(.15,.16,.9,7),i%2?'#8a5a33':'#9c6a3e',x,.45],[cone(.15,.3,7),'#d8b07a',x,1.04]]),
 [box(1.6,.13,.12),'#6b4529',0,.35,.16],[box(1.6,.13,.12),c,0,.7,.16],[box(1.6,.13,.12),c,0,.7,-.16]]));
// 성벽: 돌로 쌓고 위에 톱니 모양 흉벽
const rampartParts=COL.map(c=>build([[box(1.64,.85,.36),'#aeb6c2',0,.42],...[-.66,-.22,.22,.66].map(x=>[box(.28,.26,.36),'#c3cad4',x,.98]),
 ...[[-.5,.62],[.1,.62],[.62,.5],[-.2,.28],[.4,.26],[-.66,.24]].map(([x,y])=>[box(.3,.13,.04),'#8a94a3',x,y,.19]),[box(1.66,.1,.4),c,0,.82],[box(.3,.4,.05),c,0,.42,.21]]));
const makeWall=(side,ghost,kind)=>{const g=new T.Group();g.add(({barrier:barrierParts,rampart:rampartParts,powder:powderParts,runewall:runewallParts,wagon:wagonParts}[kind]||wallParts)[side].clone());if(ghost||kind=='barrier')asGhost(g,kind=='barrier');return g};
const faceWall=(m,dir)=>{m.rotation.y=Math.atan2(dir.x,dir.y)};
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
// 전설의 대장장이: 불꽃처럼 타오르는 머리와 수염, 쇠 어깨받이, 등에 멘 화로, 달궈진 거대한 망치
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
const fireMat=c=>new T.MeshBasicMaterial({color:c}),fireBits=[[ball(.62),0xff7a2e,0],[ball(.45),0xffd65a,.02,.28],[cone(.56,1.9,12),0xff7a2e,1.05],[cone(.34,2.7,10),0xffb03a,1.4]].map(([geo,c,y,z=0])=>{const m=new T.Mesh(geo,fireMat(c));m.position.set(0,y,z);return m});
const makeFire=()=>{const g=new T.Group();fireBits.forEach(m=>g.add(m.clone()));return g};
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
// 성국 건물. 결계석: 받침 위의 빛나는 수정, 결계: 반투명한 빛의 벽, 수호상: 받침 위에서 몽둥이를 휘두르는 석상
const wardstoneParts=COL.map(c=>build([[cyl(.6,.7,.25,8),'#a9adb8',0,.12],[cyl(.45,.55,.2,8),c,0,.34],[cone(.34,.95,6),'#9fe0ff',0,1.35],[cone(.34,.5,6),'#7cc4f0',0,.66,0,Math.PI],
 ...[0,1,2,3].map(i=>[box(.14,.6,.14),HOLY_W,Math.cos(i*1.571+.785)*.55,.5,Math.sin(i*1.571+.785)*.55])]));
const barrierParts=COL.map(c=>build([[box(1.6,1.15,.1),'#9fe0ff',0,.62],[box(1.66,.1,.16),c,0,1.22],[box(1.66,.1,.16),c,0,.08],[box(.1,1.25,.16),HOLY_W,-.8,.64],[box(.1,1.25,.16),HOLY_W,.8,.64],[box(.42,.42,.14),'#ffffff',0,.64,0,0,Math.PI/4]]));
const STONE='#b4b8c0',statueParts=COL.map(c=>({
 foot:build([[box(1.15,.3,1.15),'#8d929d',0,.15],[box(.95,.16,.95),c,0,.38]]),
 head:build([[box(.24,.45,.3),STONE,-.2,.66],[box(.24,.45,.3),STONE,.2,.66],[cyl(.44,.36,.8,10),STONE,0,1.2],[cyl(.4,.4,.12,10),GOLD_C,0,.9],[ball(.24),STONE,-.46,1.5],[ball(.24),STONE,.46,1.5],[box(.2,.65,.22),STONE,.5,1.12,.08],
  [ball(.34),STONE,0,1.88],[cyl(.36,.36,.1,12),c,0,2.02],[box(.42,.08,.08),'#5d6370',0,1.9,.31]]),
 club:build([[box(.2,.5,.2),STONE,0,-.1,.05],[cyl(.2,.08,1.3,8),'#8a5a33',0,.7,.1],[cyl(.23,.23,.1,8),'#6b4529',0,1.15,.1]])
}));
// 자유 도시 연합 유닛
const CREAM='#f3ecdd',WINE='#7a3148',IRON='#8793a5',DARK_C='#33384a',WOOD='#a9713f',dots=(y,z=.42)=>[[ball(.065),'#1d2433',-.17,y,z],[ball(.065),'#1d2433',.17,y,z]];
// 장창 방패병: 챙 넓은 투구, 성탑 무늬 방패, 긴 창
const pikeParts=COL.map((c,i)=>({
 body:build([[cyl(.31,.43,.62),CREAM,0,.62],[cyl(.42,.42,.12),c,0,.5],[ball(.45),SKIN,0,1.28],...dots(1.24),[new T.SphereGeometry(.47,14,8,0,7,0,1.4),'#9facc0',0,1.38],[cyl(.66,.7,.07,16),IRON,0,1.42],
  [box(.78,1.05,.12),IRON,.38,.68,.48],[box(.62,.88,.06),c,.38,.68,.56],[box(.3,.4,.05),GOLD_C,.38,.66,.6]]),
 leg:plainLeg,
 arm:build([[cyl(.05,.05,2.5,8),WOOD,0,.55,0],[cone(.15,.45,4),'#dfe6ee',0,2,0],[cone(.17,.25,8),c,0,1.68,0],[ball(.14),SKIN]])
}));
// 화승총병: 깃털 달린 넓은 모자와 긴 총
const musketParts=COL.map((c,i)=>({
 body:build([[cyl(.29,.43,.66),c,0,.63],[box(.2,.5,.08),CREAM,0,.7,.37],[cyl(.42,.42,.1),'#6f4824',0,.5],[ball(.45),SKIN,0,1.3],...dots(1.3),[box(.3,.08,.08),'#4a3021',0,1.16,.43],
  [cyl(.56,.44,.2,14),WINE,0,1.68],[cone(.13,.75,8),'#ffffff',-.42,1.95,-.15,-.3,.8]]),
 leg:plainLeg,
 arm:build([[box(.14,.2,.55),'#8a5a33',0,0,.1],[cyl(.07,.07,1.05,8),'#6d7a8c',0,.07,.75,Math.PI/2],[cyl(.1,.1,.12,8),GOLD_C,0,.07,1.2,Math.PI/2],[ball(.13),SKIN,0,-.05,.05]])
}));
// 갈고리 선원: 줄무늬 옷, 두건, 어깨에 멘 밧줄, 큰 갈고리
const sailorParts=COL.map(c=>({
 body:build([[cyl(.31,.42,.62),'#ffffff',0,.62],[cyl(.35,.36,.09),c,0,.82],[cyl(.39,.4,.09),c,0,.62],[cyl(.43,.43,.1),'#e5534b',0,.42],[ball(.45),'#d99f6c',0,1.3],...dots(1.32),[ball(.3),'#4a3021',0,1.1,.22],
  [new T.SphereGeometry(.5,14,8,0,7,0,1.25),c,0,1.36,-.03],[cone(.15,.4,6),c,.35,1.4,-.4,-1.2],[new T.TorusGeometry(.3,.09,6,16),'#d9b981',.42,.78,.05,0,.5]]),
 leg:build([[box(.22,.34,.3),'#3d5a80',0,-.17,.02]]),
 arm:build([[cyl(.05,.05,.8,8),'#6d7a8c',0,.4,0],[new T.TorusGeometry(.26,.07,8,14,4.3),'#aab4c3',0,1.02,0,0,-.6],[ball(.15),'#d99f6c']])
}));
// 결투가: 깃털 모자, 짧은 망토, 가는 칼
const duelistParts=COL.map(c=>({
 body:build([[cyl(.27,.42,.66),c,0,.63],[box(.16,.42,.08),'#ffffff',0,.76,.35],[cyl(.4,.4,.09),'#1d2433',0,.5],[box(.8,.85,.1),WINE,.12,.68,-.4,.22],[ball(.44),SKIN,0,1.3],...dots(1.28,.41),[box(.26,.07,.07),'#8a4a2a',0,1.15,.43],[ball(.3),'#8a4a2a',0,1.22,-.25],
  [cyl(.74,.7,.07,18),DARK_C,0,1.6],[cyl(.32,.4,.28,14),DARK_C,0,1.75],[cone(.13,.85,8),'#e5534b',-.4,1.98,-.2,-.4,.9]]),
 leg:build([[box(.2,.36,.28),DARK_C,0,-.17,.02]]),
 arm:build([[box(.06,1.55,.05),'#eef2f5',0,.95,0],[cyl(.2,.08,.12,10),GOLD_C,0,.2,0],[ball(.13),'#ffffff']])
}));
// 이동 포병: 큰 바퀴 두 개가 달린 놋쇠 대포와 뒤에서 미는 포수
const fieldgunParts=COL.map(c=>({
 body:build([[box(.18,.2,1.3),'#8a5a33',-.24,.42,-.1],[box(.18,.2,1.3),'#8a5a33',.24,.42,-.1],[box(.7,.14,.18),WOOD,0,.42,-.7],[cyl(.28,.38,.7),c,0,.62,-1.05],[ball(.38),'#d99f6c',0,1.22,-1.05],[ball(.055),'#1d2433',-.14,1.22,-.7],[ball(.055),'#1d2433',.14,1.22,-.7],
  [cyl(.38,.42,.18,14),DARK_C,0,1.48,-1.05],[cyl(.42,.42,.06,14),GOLD_C,0,1.4,-1.05]]),
 leg:build([[cyl(.42,.42,.13,14),'#8a5a33',-.55,0,0,0,Math.PI/2],[cyl(.42,.42,.13,14),'#8a5a33',.55,0,0,0,Math.PI/2],[box(.16,.72,.1),'#e0c79a',-.55],[box(.16,.72,.1),'#e0c79a',.55],[box(.16,.1,.72),'#e0c79a',-.55],[box(.16,.1,.72),'#e0c79a',.55]]),
 arm:build([[cyl(.2,.29,1.4,12),'#c9973f',0,.05,.2,1.4],[cyl(.27,.27,.14,12),GOLD_C,0,.16,.86,1.4],[cyl(.31,.31,.12,12),c,0,0,-.2,1.4],[ball(.28),'#c9973f',0,-.07,-.5]])
}));
// 열기구 폭격병: 진영 색의 줄무늬 기구(위에서 봐도 진영이 보이게), 바구니에 탄 사람, 손에 든 폭탄
const balloonParts=COL.map(c=>({
 body:build([[ball(.88),c,0,2.45],[cyl(.91,.91,.3,16),CREAM,0,2.45],[cyl(.5,.66,.12,16),CREAM,0,3.08],[cone(.62,.7,14),CREAM,0,1.72,0,Math.PI],[ball(.16),GOLD_C,0,3.32],[cyl(.025,.025,.85,5),'#6b4529',-.3,1.3,.3],[cyl(.025,.025,.85,5),'#6b4529',.3,1.3,.3],[cyl(.025,.025,.85,5),'#6b4529',-.3,1.3,-.3],[cyl(.025,.025,.85,5),'#6b4529',.3,1.3,-.3],
  [box(.85,.55,.85),'#b07a45',0,.62],[box(.92,.1,.92),'#8a5a33',0,.9],[ball(.27),SKIN,0,1.12],[ball(.045),'#1d2433',-.1,1.14,.25],[ball(.045),'#1d2433',.1,1.14,.25],[new T.SphereGeometry(.31,12,8,0,7,0,1.3),WINE,0,1.16]]),
 leg:build([[ball(.12),'#d9b981',-.2,-.12,.15]]),
 arm:build([[cyl(.05,.05,.35,6),CREAM,0,.15,.1,.6],[ball(.24),'#2b2f3a',0,-.12,.2],[cyl(.03,.03,.16,6),'#d8b07a',0,.16,.2],[ball(.07),'#ffb03a',0,.27,.2]])
}));
// 대제독: 넓은 이각모, 금색 어깨 장식, 흰 수염
const admiralParts=COL.map(c=>({
 body:build([[cyl(.34,.54,.78),c,0,.66],[box(.3,.66,.1),'#ffffff',0,.68,.42],[box(.07,.66,.12),GOLD_C,-.19,.68,.42],[box(.07,.66,.12),GOLD_C,.19,.68,.42],[cyl(.51,.51,.09),GOLD_C,0,.4],[ball(.22),GOLD_C,-.45,1],[ball(.22),GOLD_C,.45,1],[box(.95,.95,.1),c,0,.62,-.44,.16],
  [ball(.47),SKIN,0,1.42],...dots(1.48,.43),[ball(.3),'#eef2f5',0,1.2,.24],[box(1.3,.3,.42),DARK_C,0,1.86,.04],[box(1.34,.09,.46),GOLD_C,0,1.73,.04],[box(.75,.28,.36),DARK_C,0,2.12,.04],[ball(.1),'#e5534b',0,1.95,.28]]),
 leg:build([[box(.25,.36,.32),DARK_C,0,-.17,.02]]),
 arm:build([[box(.11,1.3,.05),'#e6edf5',0,.85,0],[cone(.08,.22,4),'#e6edf5',0,1.6,0],[box(.36,.1,.2),GOLD_C,0,.2,0],[ball(.15),'#ffffff']])
}));
// 자유 도시 연합 건물. 사격 망루: 돌탑 위의 나무 초소와 총 두 자루
const watchParts=COL.map(c=>({
 foot:build([[cyl(.46,.62,1.05,8),'#e6d6b6',0,.52],[box(.3,.5,.1),'#8a5a33',0,.25,.55],[cyl(.68,.6,.14,8),c,0,1.08]]),
 head:build([[box(1,.4,.9),'#b07a45',0,1.33],...[[-.42,-.36],[.42,-.36],[-.42,.36],[.42,.36]].map(([x,z])=>[box(.09,.6,.09),'#8a5a33',x,1.75,z]),[cone(.86,.6,4),c,0,2.3],[ball(.2),SKIN,-.24,1.7,.1],[ball(.2),SKIN,.24,1.7,.1],[cyl(.21,.21,.08,10),WINE,-.24,1.84,.1],[cyl(.21,.21,.08,10),WINE,.24,1.84,.1],
  [cyl(.05,.05,.9,8),'#6d7a8c',-.24,1.6,.65,Math.PI/2],[cyl(.05,.05,.9,8),'#6d7a8c',.24,1.6,.65,Math.PI/2]])
}));
// 등대: 흰 탑에 진영 색 띠, 빛나는 등
const beaconParts=COL.map(c=>build([[cyl(.6,.72,.2,10),'#8793a5',0,.1],[cyl(.32,.5,1.7,12),'#ffffff',0,1.02],[cyl(.45,.47,.26,12),c,0,.6],[cyl(.38,.4,.26,12),c,0,1.25],[cyl(.46,.46,.1,12),'#6d7a8c',0,1.9],[cyl(.25,.25,.36,10),'#ffe08a',0,2.12],[cone(.4,.4,12),'#e5534b',0,2.5],[box(.26,.42,.1),'#8a5a33',0,.4,.47]]));
// 용병 여관: 경사 지붕, 불 켜진 창, 간판과 술통
const innParts=COL.map(c=>build([[box(1.15,.62,.85),'#e6d6b6',0,.35],[box(1.3,.46,.98),CREAM,0,.88],[box(.09,.46,1),'#8a5a33',-.42,.88],[box(.09,.46,1),'#8a5a33',.42,.88],[box(1.32,.08,1),'#8a5a33',0,.66],[cone(1.02,.7,4),'#d9805f',0,1.46],[box(.2,.55,.2),'#b5653a',.42,1.6,-.2],[box(.28,.42,.08),'#8a5a33',0,.24,.43],
 [box(.22,.22,.06),'#ffe08a',-.36,.4,.43],[box(.22,.22,.06),'#ffe08a',0,.9,.5],[box(.4,.34,.06),c,.72,.86,.5],[cyl(.2,.2,.4,10),WOOD,.62,.2,.5],[cyl(.21,.21,.07,10),'#6d7a8c',.62,.2,.5]]));
// 교역소: 줄무늬 천막을 친 좌판, 상자와 금화
const marketParts=COL.map(c=>build([...[[-.6,.38],[.6,.38],[-.6,-.38],[.6,-.38]].map(([x,z])=>[cyl(.05,.05,1.25,6),WOOD,x,.62,z]),[box(1.2,.4,.5),'#8a5a33',0,.25,.2],[box(1.3,.08,.6),WOOD,0,.48,.2],...[-.56,-.28,0,.28,.56].map((x,i)=>[box(.28,.1,1.1),i%2?'#ffffff':c,x,1.3,0,.2]),
 [ball(.23),'#d99f6c',0,.86,-.1],[cyl(.24,.24,.1,10),WINE,0,1.02,-.1],[cyl(.13,.13,.18,12),GOLD_C,.36,.6,.25],[cyl(.13,.13,.1,12),GOLD_C,.12,.56,.32],[ball(.1),'#e5534b',-.4,.58,.25],[ball(.1),'#e5534b',-.24,.58,.3],[box(.36,.36,.36),'#c79a62',-.75,.18,.55],[box(.3,.3,.3),'#a9713f',.78,.15,.5]]));
// 화약통 방책: 엇갈린 말뚝 사이의 붉은 화약통
const powderParts=COL.map(c=>build([...[-.55,0,.55].flatMap(x=>[[cyl(.22,.22,.6,10),'#b5563a',x,.32,0],[cyl(.24,.24,.07,10),'#6d7a8c',x,.18,0],[cyl(.24,.24,.07,10),'#6d7a8c',x,.47,0]]),[cyl(.2,.2,.5,10),'#b5563a',-.27,.88],[cyl(.2,.2,.5,10),'#b5563a',.27,.88],[cyl(.22,.22,.06,10),'#6d7a8c',-.27,.88],[cyl(.22,.22,.06,10),'#6d7a8c',.27,.88],
 ...[-.78,.78].flatMap(x=>[[cyl(.06,.06,1.2,6),WOOD,x,.5,0,.5],[cyl(.06,.06,1.2,6),WOOD,x,.5,0,-.5]]),[box(1.66,.1,.1),c,0,.62,.26],[box(1.66,.1,.1),c,0,.62,-.26],[cyl(.03,.03,.25,6),'#d8b07a',.27,1.22],[ball(.09),'#ffb03a',.27,1.38]]));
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
const GOLEM_SIZE={minigolem:.6,giantgolem:1.9};
// 서리 마법사: 털깃을 두른 연한 옷, 긴 은빛 머리, 얼음 관, 얼음 수정 지팡이
const frosterParts=COL.map(c=>({
 body:sculpt([bell(ICE_L,.26,.58,.94,.6),[cyl(.575,.6,.12,16),'#ffffff',0,.2],[box(.24,.72,.06),c,0,.58,.46,-.24],...noInk([starOf(ICE,.12,0,.5,.52,.04)]),[cyl(.36,.38,.09,14),'#7fb4dc',0,.72],...sleeves(ICE_L,{wide:.18,left:[.48,.68,.32]}),...[...Array(9)].map((_,i)=>{const a=i*TAU/9;return[ball(.11),'#ffffff',Math.sin(a)*.36,.91,Math.cos(a)*.36]}),
  [ball(.44),SKIN,0,1.36],...gaze(1.31,.4,'#8fb6d8',-.08),dome('#c8e2f6',.5,1.42,1.42,-.05),[cyl(.4,.5,.85,14).scale(1,1,.5),'#c8e2f6',0,1.12,-.3],...both(s=>[limb('#c8e2f6',s*.42,1.4,.16,s*.36,.98,.3,.1,.05)]),[cyl(.47,.47,.08,16),'#7fb4dc',0,1.62],...[[-.34,.34,.18],[-.18,.46,.36],[0,.66,.42],[.18,.46,.36],[.34,.34,.18]].map(([x,h,z])=>[cone(.1,h,5),ICE,x,1.62+h/2,z])]),
 leg:legs('#8fb6d8','#5b86b0',.19),
 arm:sculpt([limb('#6f9cc4',0,-.6,0,0,1.15,0,.05),[cone(.21,.56,6),ICE,0,1.66],[cone(.21,.26,6),'#c9f3ff',0,1.25,0,Math.PI],...both(s=>[[cone(.09,.36,5),'#c9f3ff',s*.22,1.42,0,0,-s*.5]]),[ball(.13),SKIN]])
}));
// 공중부양 빗자루: 탄 유닛의 옷자락 아래로 앞뒤로 뻗은 자루와 솔, 진영 색 끈과 매달린 별. mountBroom이 유닛 모형에 붙임
const broomParts=COL.map(c=>sculpt([limb('#b07a45',0,.3,-.9,0,.46,1.4,.065),[ball(.09),GOLD_C,0,.47,1.44],limb('#e8c765',0,.3,-.8,0,.24,-1.7,.13,.36,12),...both(s=>[limb('#c9a040',s*.13,.33,-.95,s*.26,.29,-1.72,.03)]),[cyl(.19,.19,.15,12),c,0,.3,-.84,Math.PI/2],[cyl(.24,.24,.09,12),GOLD_C,0,.29,-1.05,Math.PI/2],...noInk([starOf('#ffe08a',.15,0,.24,1.12,.06)])]));
// 화염 마법사: 불길이 번진 붉은 옷, 불꽃 같은 머리, 손 위의 불덩이
const pyroParts=COL.map(c=>({
 body:sculpt([bell('#c2413c',.3,.57,.92,.6),...[...Array(10)].map((_,i)=>{const a=i*TAU/10;return[cone(.16,.36,5),i%2?'#ff9d2e':'#ffc23a',Math.sin(a)*.49,.32,Math.cos(a)*.49,Math.cos(a)*-.2,Math.sin(a)*.2]}),[box(.26,.6,.06),c,0,.68,.42,-.24],...belt(.42,.64,'#5a2018'),...sleeves('#c2413c',{wide:.18,glove:'#c98f62',left:[.52,.64,.3]}),[cyl(.44,.32,.2,14),'#8a2f22',0,1.02],[cyl(.28,.32,.1,14),GOLD_C,0,1],
  [ball(.45),'#c98f62',0,1.38],...gaze(1.36,.42,'#d9541e',.3),...beardOf('#8a2f22',1.13,.3,.2,.42),[ball(.42),'#ff7a2e',0,1.58,-.14],...[[-.3,1.86,.02,.5,.56],[0,2.06,-.02,0,.8],[.3,1.86,.02,-.5,.56],[-.16,1.9,-.26,.25,.6],[.18,1.92,-.26,-.25,.6]].map(([x,y,z,r,h])=>[cone(.2,h,7),'#ff7a2e',x,y,z,0,r]),...noInk([[cone(.13,.5,7),'#ffd65a',0,1.96,.14],[cone(.09,.32,7),'#ffd65a',-.22,1.8,.2,0,.4],[cone(.09,.32,7),'#ffd65a',.22,1.8,.2,0,-.4]])]),
 leg:legs('#6b2a20','#4a1f18',.21),
 arm:sculpt([limb('#c2413c',0,-.05,-.05,0,.22,0,.13,.17),[cyl(.18,.18,.08,12),GOLD_C,0,.24],[ball(.15),'#c98f62',0,.36],...flame(0,.72,0,1.15)])
}));
// 거울 환술사: 별이 박힌 보라색 두건, 흰 가면, 금테 손거울, 곁에 떠 있는 거울 조각
const mirrorParts=COL.map(c=>({
 body:sculpt([bell('#7a58b8',.27,.57,.94,.59),[cyl(.565,.59,.09,16),GOLD_C,0,.19],[box(.22,.7,.06),c,0,.58,.45,-.24],[cyl(.37,.39,.1,14),GOLD_C,0,.7],...sleeves('#7a58b8',{wide:.19,left:[.5,.66,.32]}),[cyl(.26,.48,.24,16),'#33264f',0,.97],[ball(.08),GOLD_C,0,.98,.4],
  [ball(.42),SKIN,0,1.34],dome('#3d2e60',.53,1.5,1.4,-.07),[new T.TorusGeometry(.45,.07,8,18),'#574388',0,1.36,.12,-.12],limb('#3d2e60',0,1.8,-.16,0,1.98,-.5,.26,.04,12),plate('#ffffff',[[-.35,.16],[-.12,.12],[0,.06],[.12,.12],[.35,.16],[.3,-.1],[.1,-.13],[0,-.04],[-.1,-.13],[-.3,-.1]],.09,0,1.36,.36),...noInk(both(s=>[[ball(.08).scale(1.2,.8,.5),'#6f4fa8',s*.17,1.38,.46]])),...noInk([starOf(GOLD_C,.13,0,1.72,.38,.05)]),
  ...[[.66,1.3,.1,.3],[.74,.98,-.1,-.4]].map(([x,y,z,r])=>plate('#bff0ff',[[0,.18],[.1,0],[0,-.18],[-.1,0]],.05,x,y,z,0,r))]),
 leg:legs('#33264f','#574388',.19),
 arm:sculpt([limb(GOLD_C,0,-.2,0,0,.55,0,.05),[cyl(.39,.39,.1,20),GOLD_C,0,.92,0,Math.PI/2],[cyl(.3,.3,.14,20),'#9fe0ff',0,.92,0,Math.PI/2],...noInk([[box(.08,.34,.02),'#ffffff',-.08,.96,.075,0,-.6],[box(.04,.24,.02),'#ffffff',.06,.9,.075,0,-.6]]),[ball(.09),c,0,1.34],...both(s=>[[cone(.07,.18,5),GOLD_C,s*.3,1.22,0,0,-s*.7]]),[ball(.13),SKIN]])
}));
// 대마법사: 별이 박힌 큰 모자, 긴 흰 수염, 금장식 예복과 망토, 고리 지팡이, 주위를 도는 세 원소 구슬
const archmageParts=COL.map(c=>({
 body:sculpt([bell(NAVY,.34,.7,1.04,.62),[cyl(.695,.72,.1,18),GOLD_C,0,.16],[box(.3,.8,.06),c,0,.58,.56,-.26],...both(s=>[[box(.07,.8,.08),GOLD_C,s*.2,.58,.56,-.26]]),...cape(c,GOLD_C,1.3,1.12,.66,-.5,.24),...sleeves(NAVY,{r:.15,wide:.22,left:[.54,.7,.34]}),[cyl(.34,.54,.2,16),GOLD_C,0,1.04],...pads(c,.2,.44,1.04,GOLD_C),
  [ball(.46),SKIN,0,1.46],...gaze(1.44,.42,'#ffffff',.24),...beardOf('#ffffff',1.24,.27,.35,.85),...both(s=>[[ball(.13).scale(1.6,.7,.8),'#ffffff',s*.15,1.34,.46,0,-s*.4]]),[ball(.075),'#f0b48a',0,1.4,.46],[ball(.38).scale(1.3,1.1,.8),'#ffffff',0,1.36,-.2],
  ...mageHat(1.86,NAVY,c,.88),...noInk([starOf('#ffe08a',.12,-.24,2.12,.42,.05),starOf('#ffe08a',.09,.2,2.3,.36,.05)]),...flame(.86,1.46,.1,.55),[new T.OctahedronGeometry(.22,0).scale(.8,1.2,.8),ICE,.72,2.1,-.5],starOf('#ffe08a',.24,-.84,2.05,-.35,.14)]),
 leg:legs('#4a3d6e','#33264f',.23),
 arm:sculpt([limb(GOLD_C,0,-.62,0,0,1.35,0,.06),[ball(.1),GOLD_C,0,-.62],[new T.TorusGeometry(.29,.06,8,20),GOLD_C,0,1.68],...both(s=>[[cone(.07,.24,5),GOLD_C,s*.36,1.86,0,0,-s*.8]]),[cone(.08,.26,5),GOLD_C,0,2.1],[ball(.17),'#fff3b0',0,1.68],...noInk([[ball(.09),'#ffffff',-.04,1.72,.12]]),[ball(.14),SKIN]])
}));
// 학회 건물. 수정 마탑: 흰 탑 위에 떠 있는 보라색 수정
const crystalParts=COL.map(c=>({
 foot:build([[cyl(.62,.7,.18,10),'#8b80aa',0,.09],[cyl(.38,.54,1.05,10),'#f4effc',0,.68],[cyl(.51,.53,.2,10),c,0,.55],[cyl(.62,.44,.2,10),c,0,1.25],[box(.26,.4,.08),'#5b4a8a',0,.3,.52]]),
 head:build([[cone(.36,.85,6),'#b48cff',0,2.25],[cone(.36,.5,6),'#d9c8ff',0,1.58,0,Math.PI],[cone(.09,.5,6),GOLD_C,-.45,1.55,0,0,.25],[cone(.09,.5,6),GOLD_C,.45,1.55,0,0,-.25],[cone(.09,.5,6),GOLD_C,0,1.55,-.45]])
}));
// 얼음 첨탑: 돌 받침에서 솟은 얼음 기둥들
const icespireParts=COL.map(c=>build([[cyl(.64,.72,.22,10),'#8b80aa',0,.11],[cyl(.6,.6,.14,10),c,0,.28],[cone(.34,2.2,6),ICE,0,1.42],[cone(.2,1.2,6),ICE_L,-.36,.9,.1,0,.2],[cone(.2,1.05,6),ICE_L,.36,.84,.14,0,-.2],[cone(.18,.9,6),ICE,.02,.75,.4,.25],[cone(.18,1,6),ICE,0,.8,-.4,-.25],[new T.TorusGeometry(.5,.05,8,20),'#ffffff',0,1.7,0,Math.PI/2]]));
// 마나 샘: 2단 분수와 떠 있는 물방울
const manawellParts=COL.map(c=>build([[cyl(.82,.86,.28,14),'#8b80aa',0,.14],[cyl(.7,.7,.06,14),'#6fdcff',0,.3],[cyl(.86,.86,.08,14),c,0,.2],[cyl(.14,.2,.7,10),'#f4effc',0,.6],[cyl(.42,.22,.16,14),'#f4effc',0,.98],[cyl(.34,.34,.06,14),'#6fdcff',0,1.07],[ball(.22),ICE,0,1.5],[cone(.19,.4,10),ICE,0,1.76],[ball(.08),'#ffffff',-.42,1.4,.1],[ball(.08),'#ffffff',.42,1.6,.05]]));
// 룬 장벽: 룬을 새긴 기둥 사이의 마법 벽
const runewallParts=COL.map(c=>build([[box(1.35,.95,.16),'#b48cff',0,.6],[box(1.66,.12,.3),c,0,.08],[box(1.4,.1,.22),c,0,1.1],...[-.72,.72].flatMap(x=>[[box(.28,1.25,.36),'#8b80aa',x,.62],[cone(.22,.35,4),'#8b80aa',x,1.4],[box(.08,.5,.4),ICE,x,.7],[box(.2,.08,.4),ICE,x,.62]]),[box(.44,.44,.22),c,0,.6,0,0,Math.PI/4],[box(.2,.2,.26),'#fff3b0',0,.6]]));
// 유랑 부족 유닛
const HIDE='#8a5f3c',FUR='#5b4030',FELT='#efe3c8',BRONZE='#e0ab78',HAIR='#2b2320';
// 말: 앞이 +z. 탄 사람은 y를 .72쯤 올려서 그림
const horse=(col,mane,c)=>[[cyl(.33,.35,1.15,12),col,0,.76,-.05,Math.PI/2],[ball(.35),col,0,.78,-.6],[ball(.34),col,0,.8,.5],[box(.24,.78,.36),col,0,1.14,.76,.5],[box(.25,.27,.6),col,0,1.46,1.08,.3],[box(.27,.18,.16),mane,0,1.36,1.34,.3],
 [box(.09,.75,.2),mane,0,1.26,.56,.5],[box(.15,.65,.15),mane,0,.72,-1.02,.45],[cone(.07,.2,5),col,-.09,1.68,.9],[cone(.07,.2,5),col,.09,1.68,.9],[ball(.045),'#1d2433',-.14,1.52,1.08],[ball(.045),'#1d2433',.14,1.52,1.08],[cyl(.38,.39,.55,12),c,0,.77,-.1,Math.PI/2]];
const horseLeg=col=>build([[box(.17,.44,.19),col,0,-.14,.45],[box(.17,.44,.19),col,0,-.14,-.55]]);
// 털모자: 위로 솟은 천에 털을 두름
const furHat=(y,z,c,fur=FUR)=>[[cyl(.45,.45,.18,14),fur,0,y,z],[cone(.36,.5,12),c,0,y+.3,z]];
// 약탈자: 두건, 털조끼, 등에 멘 전리품 자루, 휜 칼
const raiderParts=COL.map(c=>({
 body:build([[cyl(.3,.44,.64),HIDE,0,.62],[cyl(.42,.42,.11),c,0,.5],[cyl(.37,.42,.16),FUR,0,.92],[ball(.45),BRONZE,0,1.3],...dots(1.36),[cyl(.46,.4,.24,14),c,0,1.14,.03],[new T.SphereGeometry(.48,14,8,0,7,0,1.2),HAIR,0,1.38,-.05],[cyl(.47,.47,.09,14),c,0,1.52],
  [ball(.42),'#c79a62',.1,.95,-.6],[cone(.18,.28,8),'#c79a62',.1,1.42,-.6],[ball(.1),GOLD_C,.3,1.3,-.55],[ball(.09),GOLD_C,-.05,1.35,-.75]]),
 leg:build([[box(.22,.36,.3),FUR,0,-.17,.02]]),
 arm:build([[box(.15,.6,.05),'#dfe6ee',0,.5,0],[box(.15,.55,.05),'#dfe6ee',-.1,.98,0,0,.4],[box(.34,.09,.14),GOLD_C,0,.18,0],[ball(.14),BRONZE]])
}));
// 초원 기수: 말을 타고 깃발 달린 창을 듦
const riderParts=COL.map(c=>({
 body:build([...horse('#9a6a42','#3b2a20',c),[cyl(.25,.34,.55),HIDE,0,1.34,-.1],[cyl(.35,.35,.1),c,0,1.24,-.1],[ball(.36),BRONZE,0,1.88,-.1],[ball(.052),'#1d2433',-.13,1.88,.23],[ball(.052),'#1d2433',.13,1.88,.23],...furHat(2.1,-.1,c)]),
 leg:horseLeg('#5b3f2a'),
 arm:build([[cyl(.045,.045,2.1,8),WOOD,0,.45,0],[cone(.13,.38,4),'#dfe6ee',0,1.68,0],[box(.05,.28,.5),c,0,1.25,-.27],[ball(.13),BRONZE]])
}));
// 기마 궁수: 흰 말, 화살통, 휜 활
const bowArc=new T.TorusGeometry(.6,.05,6,16,2.2).rotateZ(-1.1).rotateY(-Math.PI/2);
const horsebowParts=COL.map(c=>({
 body:build([...horse('#e6dccb','#8c7a66',c),[cyl(.24,.33,.55),c,0,1.34,-.1],[cyl(.34,.34,.1),HIDE,0,1.24,-.1],[ball(.36),BRONZE,0,1.88,-.1],[ball(.052),'#1d2433',-.13,1.88,.23],[ball(.052),'#1d2433',.13,1.88,.23],[new T.SphereGeometry(.4,14,8,0,7,0,1.35),HAIR,0,1.92,-.14],[cyl(.4,.4,.1,14),c,0,2,-.12],[box(.12,.6,.12),HAIR,0,1.6,-.48,.25],
  [cyl(.13,.11,.6,8),HIDE,.2,1.5,-.42,-.3],[cone(.07,.25,5),'#e5534b',.15,1.9,-.55],[cone(.07,.25,5),'#ffffff',.27,1.88,-.52]]),
 leg:horseLeg('#b8aa94'),
 arm:build([[bowArc,'#8a5a33',0,0,-.2],[cyl(.03,.03,.85,6),'#d8b07a',0,0,.1,Math.PI/2],[cone(.08,.2,6),'#dfe6ee',0,0,.6,Math.PI/2],[ball(.13),BRONZE]])
}));
// 횃불꾼: 그을린 얼굴 가리개, 허리의 기름병, 큰 횃불
const torchParts=COL.map(c=>({
 body:build([[cyl(.29,.43,.64),'#6d4436',0,.62],[cyl(.41,.41,.1),c,0,.5],[ball(.45),BRONZE,0,1.3],...dots(1.38),[cyl(.45,.38,.28,14),'#3b2f2a',0,1.12,.03],[cyl(.47,.47,.1,14),c,0,1.55],...[-.22,0,.22].map(x=>[cone(.13,.45,6),HAIR,x,1.82,-.05,0,-x*1.5]),
  [cyl(.13,.16,.28,8),'#b5563a',.42,.55,.1],[cyl(.06,.06,.12,6),'#d8b07a',.42,.75,.1]]),
 leg:build([[box(.21,.36,.29),'#3b2f2a',0,-.17,.02]]),
 arm:build([[cyl(.06,.05,1.1,8),WOOD,0,.4,0],[cyl(.13,.1,.22,8),'#3b2f2a',0,.95,0],[cone(.26,.7,10),'#ff7a2e',0,1.35,0],[cone(.14,.42,8),'#ffd65a',0,1.28,.12],[ball(.13),BRONZE]])
}));
// 전쟁 북꾼: 배 앞에 멘 큰 북과 북채
const drummerParts=COL.map(c=>({
 body:build([[cyl(.32,.46,.66),HIDE,0,.63],[cyl(.38,.42,.14),FUR,0,.94],[ball(.46),BRONZE,0,1.34],...dots(1.36,.43),[cone(.2,.35,8),HAIR,0,1.08,.36,Math.PI],...furHat(1.62,0,c,'#c9b08a'),
  [cyl(.46,.4,.5,16),c,.05,.7,.62],[cyl(.48,.48,.08,16),GOLD_C,.05,.9,.62],[cyl(.43,.43,.05,16),FELT,.05,.97,.62],[box(.12,.95,.06),FUR,-.2,.95,.3,.5]]),
 leg:build([[box(.24,.36,.32),FUR,0,-.17,.02]]),
 arm:build([[cyl(.045,.045,.75,8),WOOD,.12,.3,.1],[ball(.16),FELT,.12,.7,.1],[ball(.14),BRONZE]])
}));
// 매사냥꾼: 긴 외투, 넓은 털모자, 팔에 앉은 매
const falconerParts=COL.map(c=>({
 body:build([[cyl(.28,.52,.85),c,0,.6],[box(.16,.75,.08),FELT,0,.6,.4,-.2],[cyl(.42,.44,.1),HIDE,0,.62],[cyl(.38,.42,.14),FUR,0,1],[ball(.44),BRONZE,0,1.36],...dots(1.36,.41),[cyl(.56,.52,.2,16),FUR,0,1.66],[cone(.34,.35,12),c,0,1.9],[cone(.08,.6,6),'#ffffff',.3,2,-.15,-.3,-.4]]),
 leg:build([[box(.21,.32,.28),FUR,0,-.18,.02]]),
 arm:build([[box(.2,.24,.5),HIDE,0,.05,.1],[ball(.2),'#7a5232',0,.4,.2],[box(.12,.55,.34),'#5b3f2a',-.18,.42,.12,.35],[box(.12,.55,.34),'#5b3f2a',.18,.42,.12,.35],[ball(.15),'#f3ecdd',0,.66,.28],[cone(.06,.18,6),GOLD_C,0,.65,.46,Math.PI/2],[ball(.035),'#1d2433',-.08,.7,.4],[ball(.035),'#1d2433',.08,.7,.4]])
}));
// 전쟁 매머드: 긴 엄니와 등 위의 가마. 팔 자리에는 코가 들어감
const mammothParts=COL.map(c=>({
 body:build([[ball(.85),'#7a5540',0,1.2,-.15],[ball(.62),'#7a5540',0,1.05,-.65],[ball(.55),'#8a6248',0,1.5,.72],[ball(.34),FUR,0,1.95,.62],[box(.12,.5,.4),'#6a4835',-.55,1.5,.6,0,.3],[box(.12,.5,.4),'#6a4835',.55,1.5,.6,0,-.3],[ball(.06),'#1d2433',-.27,1.62,1.18],[ball(.06),'#1d2433',.27,1.62,1.18],
  ...[-1,1].flatMap(s=>[[cyl(.09,.11,.55,8),BONE,s*.3,1.1,1.25,1.1],[cone(.09,.5,8),BONE,s*.3,1.12,1.68,.55]]),
  [cyl(.88,.88,.62,16),c,0,1.22,-.2,Math.PI/2],[box(1,.12,.9),HIDE,0,2.08,-.25],[box(1.05,.3,.1),c,0,2.25,.18],[box(1.05,.3,.1),c,0,2.25,-.68],[ball(.28),BRONZE,0,2.5,-.25],[cyl(.31,.31,.12,12),FUR,0,2.66,-.25],[cone(.24,.35,10),c,0,2.86,-.25]]),
 leg:build([[cyl(.2,.23,.6,8),'#6a4835',0,-.1,.5],[cyl(.2,.23,.6,8),'#6a4835',0,-.1,-.65]]),
 arm:build([[cyl(.17,.14,.5,8),'#8a6248',0,-.2,0],[cyl(.13,.1,.45,8),'#7a5540',0,-.58,.06,-.3],[ball(.12),'#7a5540',0,-.8,.13]])
}));
// 대족장: 검은 말, 뿔 투구, 털 망토, 등에 꽂은 말총 깃대, 큰 도끼
const chieftainParts=COL.map(c=>({
 body:build([...horse('#3a3440','#c2413c',c),[box(.3,.14,.5),GOLD_C,0,1.66,1.08,.3],[cyl(.3,.42,.62),HIDE,0,1.38,-.1],[box(.4,.4,.08),GOLD_C,0,1.42,.24],[cyl(.42,.46,.2),FUR,0,1.68,-.12],[box(.95,1,.12),c,0,1.3,-.55,.2],[ball(.4),BRONZE,0,2.04,-.08],[ball(.055),'#1d2433',-.14,2.07,.29],[ball(.055),'#1d2433',.14,2.07,.29],[cone(.22,.45,8),HAIR,0,1.78,.2,Math.PI],
  [new T.SphereGeometry(.45,14,8,0,7,0,1.4),'#8793a5',0,2.1,-.1],[cyl(.46,.46,.12,14),GOLD_C,0,2.14,-.1],[cone(.12,.6,8),BONE,-.52,2.45,-.1,0,.45],[cone(.12,.6,8),BONE,.52,2.45,-.1,0,-.45],
  [cyl(.04,.04,1.7,6),WOOD,.35,2.4,-.6],[box(.24,.5,.24),'#c2413c',.35,2.95,-.6],[ball(.12),GOLD_C,.35,3.3,-.6]]),
 leg:horseLeg('#2a2630'),
 arm:build([[cyl(.055,.055,1.5,8),'#6b4529',0,.45,0],[box(.08,.6,.5),'#dfe6ee',0,1,.3],[box(.1,.3,.3),GOLD_C,0,1,0],[cone(.14,.35,4),'#dfe6ee',0,1.05,-.25,-Math.PI/2],[ball(.15),BRONZE]])
}));
// 유랑 부족 건물. 나무 망루: 네 기둥 위의 발판과 궁수
const nestParts=COL.map(c=>({
 foot:build([...[[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]].map(([x,z])=>[cyl(.07,.09,1.25,6),WOOD,x,.62,z]),[box(.95,.08,.08),'#8a5a33',0,.6,.38,0,.6],[box(.95,.08,.08),'#8a5a33',0,.6,-.38,0,-.6],[box(1.05,.12,1.05),'#8a5a33',0,1.25]]),
 head:build([[box(1.05,.3,.08),c,0,1.46,.48],[box(1.05,.3,.08),c,0,1.46,-.48],[cyl(.2,.27,.45),HIDE,0,1.52],[ball(.27),BRONZE,0,1.92],[cyl(.3,.3,.12,12),FUR,0,2.06],[cone(.24,.35,10),c,0,2.27],[bowArc,'#8a5a33',-.3,1.65,0],[cyl(.03,.03,.8,6),'#d8b07a',-.3,1.65,.35,Math.PI/2]])
}));
// 전리품 더미: 수레 덮개 천 위에 쌓은 금화, 상자, 자루
const hoardParts=COL.map(c=>build([[cyl(.8,.86,.1,12),c,0,.05],[cone(.62,.6,12),GOLD_C,0,.38],[box(.5,.36,.36),'#8a5a33',-.42,.28,.35],[box(.54,.1,.4),GOLD_C,-.42,.44,.35],[ball(.27),'#c79a62',.48,.3,.3],[cone(.12,.2,8),'#c79a62',.48,.6,.3],[cyl(.15,.1,.3,10),'#ffe08a',.1,.72,.1],[ball(.08),'#e5534b',-.12,.62,.2],[ball(.08),'#7cc4f0',.2,.5,.38],
 [cyl(.04,.04,1.5,6),WOOD,-.2,.8,-.5],[box(.5,.34,.05),c,.07,1.36,-.5]]));
// 조상 토템: 얼굴을 새긴 기둥과 펼친 날개
const totemParts=COL.map(c=>build([[cyl(.6,.68,.16,8),'#8a7a66',0,.08],[box(.56,.62,.5),'#9c6a3e',0,.46],[box(.62,.12,.56),c,0,.82],[box(.52,.6,.48),'#b07a45',0,1.16],[box(.62,.12,.56),GOLD_C,0,1.5],[box(.48,.5,.46),c,0,1.8],[box(.75,.3,.1),'#e6cf8f',-.55,1.85,0,0,-.3],[box(.75,.3,.1),'#e6cf8f',.55,1.85,0,0,.3],
 ...[.5,1.2,1.86].flatMap(y=>[[ball(.08),'#fff3b0',-.13,y+.08,.25],[ball(.08),'#fff3b0',.13,y+.08,.25],[box(.26,.07,.08),'#3b2f2a',0,y-.1,.25]]),[cone(.12,.3,6),GOLD_C,0,1.78,.36,Math.PI/2],[cone(.1,.4,6),'#e5534b',-.14,2.2],[cone(.1,.5,6),'#ffffff',0,2.25],[cone(.1,.4,6),'#e5534b',.14,2.2]]));
// 말 우리: 울타리 안의 말과 건초
const stableParts=COL.map(c=>build([...[[-.75,.6],[0,.6],[.75,.6],[-.75,-.6],[0,-.6],[.75,-.6]].map(([x,z])=>[cyl(.06,.07,.7,6),WOOD,x,.35,z]),...[.3,.55].flatMap(y=>[[box(1.6,.07,.06),'#8a5a33',0,y,.6],[box(1.6,.07,.06),'#8a5a33',0,y,-.6],[box(.06,.07,1.25),'#8a5a33',-.75,y],[box(.06,.07,1.25),'#8a5a33',.75,y]]),
 [cyl(.2,.22,.7,10),'#9a6a42',-.15,.62,0,Math.PI/2],[box(.16,.5,.22),'#9a6a42',-.15,.88,.38,.5],[box(.17,.18,.4),'#9a6a42',-.15,1.08,.58,.3],[box(.07,.45,.14),'#3b2a20',-.15,.95,.28,.5],...[-.1,.1].flatMap(x=>[-.25,.25].map(z=>[box(.09,.45,.1),'#5b3f2a',x-.15,.25,z])),[cyl(.23,.24,.3,10),c,-.15,.63,0,Math.PI/2],
 [cyl(.24,.28,.36,10),'#e8c765',.42,.2,-.2],[cone(.25,.2,10),'#e8c765',.42,.46,-.2],[cyl(.04,.04,1.6,6),WOOD,.75,.8,.6],[box(.42,.3,.05),c,.52,1.44,.6]]));
// 수레 방벽: 옆으로 세운 짐수레와 덮개, 앞으로 뻗은 말뚝
const wagonParts=COL.map(c=>build([[box(1.5,.4,.36),'#8a5a33',0,.5],[box(1.56,.08,.42),WOOD,0,.72],[cyl(.3,.3,1.4,12),FELT,0,.86,0,0,Math.PI/2],[cyl(.32,.32,.12,12),c,-.45,.86,0,0,Math.PI/2],[cyl(.32,.32,.12,12),c,.45,.86,0,0,Math.PI/2],
 ...[-.5,.5].flatMap(x=>[-.24,.24].flatMap(z=>[[cyl(.32,.32,.08,14),'#5a3d2b',x,.32,z,Math.PI/2],[box(.52,.08,.1),'#c79a62',x,.32,z],[box(.08,.52,.1),'#c79a62',x,.32,z]])),...[-.74,0,.74].flatMap(x=>[[cyl(.05,.05,.6,6),WOOD,x,.4,.36,1],[cyl(.05,.05,.6,6),WOOD,x,.4,-.36,-1]])]));
// 들소 떼: 세 마리가 한 덩어리. 앞이 +z
const bison=(x,z)=>[[ball(.36),'#5b4030',0,.6,.12],[ball(.28),'#6d4c38',0,.5,-.28],[ball(.24),'#3b2a20',0,.5,.5],[cone(.06,.24,6),BONE,-.22,.68,.52,0,.6],[cone(.06,.24,6),BONE,.22,.68,.52,0,-.6],...[-.16,.16].flatMap(a=>[-.25,.25].map(b=>[box(.1,.34,.1),'#3b2a20',a,.17,b]))].map(([geo,col,a,b,c,rx=0,rz=0])=>[geo,col,a+x,b,c+z,rx,rz]);
const herdParts=build([...bison(0,.45),...bison(-.6,-.35),...bison(.6,-.45)]);
const makeHerd=()=>herdParts.clone();
const meteorParts=build([[new T.IcosahedronGeometry(.75,0),'#8a6a78',0,.3],[ball(.22),'#ff9d2e',.35,.3,.45],[ball(.18),'#ffd65a',-.35,.1,.5]]);
const makeMeteor=()=>{const g=makeFire();g.scale.setScalar(1.5);g.add(meteorParts.clone());return g};
// 무덤: 흙더미와 둥근 비석
const graveParts=build([[box(.62,.14,.9),'#6b4f38',0,.07,.2],[box(.56,.55,.16),'#a4a9b3',0,.35,-.26],[cyl(.28,.28,.16,14),'#a4a9b3',0,.62,-.26,Math.PI/2],[box(.08,.36,.06),'#6f7580',0,.5,-.17],[box(.26,.08,.06),'#6f7580',0,.56,-.17]]);
const makeGrave=()=>graveParts.clone();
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
// 마나 화수분: 마나가 넘쳐흐르는 걸어 다니는 항아리. 손에는 국자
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
const AIR_H=1,liftOf=kind=>UNITS[kind]&&UNITS[kind].air?AIR_H:0,liftBy=u=>airUnit(u)?AIR_H:0; // 공중 유닛이 떠 있는 높이. liftBy는 공중부양 빗자루까지 셈
const unitParts={artisan:artisanParts,mastersmith:mastersmithParts,inquisitor:inquisitorParts,spellblade:spellbladeParts,manapot:manapotParts,royal:royalParts,sapper:sapperParts,squire:squireParts,marshal:marshalParts,raider:raiderParts,rider:riderParts,horsebow:horsebowParts,torch:torchParts,drummer:drummerParts,falconer:falconerParts,mammoth:mammothParts,chieftain:chieftainParts,adept:adeptParts,golem:golemParts,runegolem:runegolemParts,minigolem:minigolemParts,giantgolem:giantgolemParts,froster:frosterParts,gargoyle:gargoyleParts,pyro:pyroParts,mirror:mirrorParts,archmage:archmageParts,pike:pikeParts,musket:musketParts,sailor:sailorParts,duelist:duelistParts,fieldgun:fieldgunParts,balloon:balloonParts,admiral:admiralParts,seraph:seraphParts,fallen:fallenParts,angel:angelParts,templar:templarParts,priest:priestParts,zealot:zealotParts,paladin:paladinParts,necro:necroParts,skeleton:skeletonParts,commander:commanderParts,hero:heroParts,inf:soldierParts,archer:archerParts,knight:knightParts,king:kingParts,catapult:catapultParts};
const HERO_SIZE=[1,1.2,1.35]; // 시골 용사의 진화 단계마다의 크기
const HEAD={artisan:2.4,mastersmith:3.4,inquisitor:2.8,spellblade:2.7,manapot:2.2,royal:2.6,sapper:2.4,squire:2.2,marshal:3.3,raider:2.3,rider:3,horsebow:2.7,torch:2.5,drummer:2.6,falconer:2.7,mammoth:3.5,chieftain:3.7,adept:2.8,golem:2.4,runegolem:2.4,minigolem:1.3,giantgolem:4.1,froster:2.7,gargoyle:2.5+AIR_H,pyro:2.7,mirror:2.3,archmage:3.2,pike:2.4,musket:2.6,sailor:2.4,duelist:2.7,fieldgun:2.2,balloon:3.8+AIR_H,admiral:2.9,seraph:3.1+AIR_H,fallen:3.2,angel:2.5+AIR_H,templar:2.4,priest:2.9,zealot:2.3,paladin:2.6,necro:2.7,skeleton:2.2,commander:3,hero:2.6,inf:2.4,archer:2.4,knight:2.6,king:3.2,catapult:2.3}; // 체력 막대 높이
// 움직이는 부분이 없는 건물
// 기도실: 박공지붕의 작은 예배당, 지붕 위의 십자가, 문 앞의 촛불
const prayerParts=COL.map(c=>build([[box(.8,.6,1),'#f3efe2',0,.3],[cone(.78,.6,4),c,0,.9],[box(.08,.5,.08),'#f2c14e',0,1.4],[box(.3,.08,.08),'#f2c14e',0,1.48],[box(.28,.42,.06),'#8a5a33',0,.21,.51],
 [cyl(.13,.13,.05,12),'#9fd0ff',0,.52,.51,Math.PI/2],[cyl(.06,.06,.3,8),'#fff3b0',-.52,.15,.5],[cone(.06,.16,6),'#ff9d2e',-.52,.38,.5],[cyl(.06,.06,.22,8),'#fff3b0',.52,.11,.5],[cone(.06,.16,6),'#ff9d2e',.52,.3,.5]]));
// 공양 제단: 계단 위의 검은 돌 제단, 붉은 천, 양옆의 촛대
const altarParts=COL.map(c=>build([[box(1.3,.16,1.1),'#6d7280',0,.08],[box(1.05,.16,.85),'#8d929d',0,.24],[box(.85,.5,.55),'#3a3440',0,.56],[box(1,.12,.68),'#57505f',0,.86],[box(.34,.6,.7),c,0,.66],[box(.3,.05,.42),'#a02438',0,.95],
 [cone(.07,.45,4),'#dfe6ee',0,1.2,0,Math.PI],[box(.26,.06,.08),'#f2c14e',0,1.42],[cyl(.05,.05,.2,6),'#8a5a33',0,1.54],...[-.55,.55].flatMap(x=>[[cyl(.05,.08,.9,8),'#f2c14e',x,.6,.3],[cone(.09,.26,6),'#ff5a1e',x,1.18,.3]])]));
const plainParts={smithy:smithyParts,altar:altarParts,prayer:prayerParts,school:schoolParts,supply:supplyParts,engineer:engineerParts,wardstone:wardstoneParts,beacon:beaconParts,inn:innParts,market:marketParts,icespire:icespireParts,manawell:manawellParts,hoard:hoardParts,totem:totemParts,stable:stableParts};
const makeSupply=(side,ghost,kind)=>{const g=new T.Group();g.add(plainParts[kind][side].clone());if(ghost)asGhost(g);blob(g,side,1.3);return g};
const makeDragon=()=>{const m=dragonParts.clone();m.scale.setScalar(1.15);return m};
const makeChest=()=>chestParts.clone();
const make=(kind,side,ghost)=>plainParts[kind]?makeSupply(side,ghost,kind):BUILDINGS[kind]&&BUILDINGS[kind].wall?makeWall(side,ghost,kind):BUILDINGS[kind]?makeTower(side,ghost,kind):makeSoldier(side,ghost,kind);
// 유닛 모형 크기. 지도를 가까이서 보는 넓은 화면에서는 줄임 (판정과 사거리에는 영향 없음)
const UNIT_SCALE=.32,UNIT_SCALE_NARROW=.8,unitSize=()=>WIDE?UNIT_SCALE:UNIT_SCALE_NARROW;
// 건물도 같은 이유로 줄임. 목책은 길을 막는 너비를 보여 줘야 하므로 그대로
const BUILDING_SCALE=.5,buildingSize=kind=>WIDE&&!BUILDINGS[kind].wall?BUILDING_SCALE:1;
// 공중부양 빗자루를 탄 유닛: 모형을 띄우고 빗자루를 붙임. 준비 시간에 주거나 떼면 바로 바뀜
function mountBroom(m,on){
 const d=m.userData;if(!d.broom){if(!on)return;d.broom=broomParts[d.side].clone();if(d.ghost)asGhost(d.broom);d.fly.add(d.broom)}
 d.broom.visible=on;d.fly.position.y=on?AIR_H:0;if(!on)d.l.rotation.x=d.r.rotation.x=0;
}
// u: 모형이 나타내는 유닛 (가진 아이템에 따라 모습이 바뀜)
function sizeUnit(m,kind,side,u){if(u)mountBroom(m,gearOf(u,'air')>0);const glow=m.userData.glow,rank=glow?S.p[side].rank:0;if(glow)glow.forEach((o,i)=>o.visible=rank>(i<2?0:1));m.scale.setScalar(unitSize()*(glow?HERO_SIZE[rank]:kind=='king'||kind=='marshal'||kind=='mastersmith'||kind=='seraph'||kind=='fallen'?1.2:GOLEM_SIZE[kind]||1))}
// 무기가 얼굴을 가리지 않게 바깥으로 조금 기울여 드는 유닛
const TILT=new Set('inf royal squire knight marshal king hero commander sapper artisan mastersmith templar priest zealot paladin inquisitor necro angel seraph fallen skeleton adept spellblade manapot froster pyro mirror archmage'.split(' '));
function makeSoldier(side,ghost,kind){
 const p=unitParts[kind][side],g=new T.Group(),fly=new T.Group(),body=p.body.clone(),l=p.leg.clone(),r=p.leg.clone(),arm=p.arm.clone();
 l.position.set(-.18,.36,0);r.position.set(.18,.36,0);arm.position.set(-.52,.75,.15);fly.add(body,l,r,arm);fly.position.y=liftOf(kind);g.add(fly); // 바닥의 원(blob)은 뜨지 않음
 if(kind=='catapult'){l.position.set(0,.3,.55);r.position.set(0,.3,-.55);arm.position.set(0,.6,.1);arm.rotation.x=-1}
 if(kind=='fieldgun'){l.position.set(0,.42,.25);r.position.set(0,.42,.25);arm.position.set(0,.72,.3)}
 const big=kind=='mammoth';
 if(big){l.position.set(-.42,.45,0);r.position.set(.42,.45,0);arm.position.set(0,1.45,1.2)}
 else if(UNITS[kind].mount)arm.position.set(-.45,1.42,.1);
 else if(TILT.has(kind))arm.rotation.z=.2;
 const glow=kind=='hero'?heroGlow.map(o=>o.clone()):null;if(glow){body.add(glow[0],glow[2]);arm.add(glow[1],glow[3])}
 if(ghost)asGhost(g);blob(g,side,big?1.7:UNITS[kind].mount||kind=='catapult'||kind=='fieldgun'?1.4:1);g.userData={l,r,arm,body,glow,fly,side,ghost};return g;
}
function makeTower(side,ghost,kind){const p=({nest:nestParts,statue:statueParts,watch:watchParts,cannon:cannonParts,flame:flameParts,crystal:crystalParts}[kind]||towerParts)[side],g=new T.Group(),head=p.head.clone();g.add(p.foot.clone(),head);const club=p.club&&p.club.clone();if(club){club.position.set(-.55,1.45,.1);head.add(club)}if(ghost)asGhost(g);blob(g,side,1.3);g.userData={head,club};return g}
