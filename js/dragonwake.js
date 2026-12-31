if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 잠든 용이 깨어나는 연출 (약 3.4초). 모양과 소리일 뿐이고, 깨어나는 때와 무적, 공격 등 판정에는 영향이 없음. 도구는 skillfx.js, miraclefx.js, dragonfire.js
// 땅이 울리고 비늘 틈이 푸르게 빛남(0) → 눈을 뜸(EYE) → 몸을 일으키고 날개를 폄(RISE) → 하늘로 불을 뿜으며 포효(ROAR)
// gnawer.js가 S.fx에 {id, wake:1, x, y}를 넣으면 시작함. 여기의 시간은 화면의 시간이라 배속과 상관없고, 일시정지하면 함께 멈춤
// 제목, 소리, 떨림, 방향 표시는 안개와 관계없이 양쪽 모두에게, 용과 그 둘레는 보일 때만
const WAKE={full:3.4,eye:.72,rise:.9,roar:1.7,hush:2.7,shake:5}; // shake: 화면 떨림의 최대 폭(픽셀. 좁은 화면은 절반)
const WAKE_TEXT=['아랫길','고대의 용이 눈을 떴다','이제 쓰러뜨리면 용의 보물을 얻습니다'];
let waking=null,wakeLast=0; // waking: {game, x, y, t(지난 초), told}
const wakeBare=D=>!!waking&&D.hp>=D.max; // 맞기 전까지는 체력 막대가 얼굴을 가리지 않게 함
const span=(t,a,b)=>{const v=clamp01((t-a)/(b-a));return v*v*(3-2*v)};
const wakeRoar=t=>span(t,WAKE.roar-.12,WAKE.roar+.12)*(1-span(t,WAKE.hush,WAKE.hush+.45));
// main.js가 draw를 이것으로 감싸 부름. 그리는 동안에만 카메라를 조금 밀어, 누르는 자리는 흔들리지 않음
function wakeFrame(paint){
 const now=performance.now(),dt=Math.min(.1,Math.max(0,now-wakeLast)/1000);wakeLast=now;
 const f=S.fx.find(f=>f.wake&&f.id&&!heard.has('wake'+f.id));if(f){heard.add('wake'+f.id);waking={game:S,x:f.x,y:f.y,t:0};playWide('wake')}
 if(waking&&!paused)waking.t+=dt;if(waking&&(waking.game!==S||waking.t>=WAKE.full))waking=null;
 if(waking&&!waking.told&&waking.t>=WAKE.eye){waking.told=true;ICONS.wake??='<path d="M1 16Q16-2 31 16 16 34 1 16z" fill="#0d1230" stroke="#8fc4ff" stroke-width="2"/><circle cx="16" cy="16" r="8.500" fill="#2f86ff"/><circle cx="16" cy="16" r="5" fill="#bfe6ff"/><path d="M16 8q3.500 8 0 16-3.500-8 0-16z" fill="#070a1c"/>';showOmen('wake',...WAKE_TEXT,'wake')}
 const t=waking?.t,a=!waking||calm.matches?0:WAKE.shake*(WIDE?1:.5)*Math.max(.3*span(t,0,.3)*(1-span(t,1,1.5)),.7*span(t,1.02,1.1)*(1-span(t,1.1,1.5)),wakeRoar(t));
 wakeFloor.visible=false;if(!a)return paint(); // 용이 보이면 wakePose가 다시 켬
 cam.setViewOffset(VW,VH,a*(Math.sin(t*47)*.6+Math.sin(t*83)*.4),a*(Math.sin(t*59+1)*.6+Math.sin(t*97)*.4),VW,VH);try{paint()}finally{cam.clearViewOffset()}
}
// ---- 모형 ----
// 비늘 틈의 푸른 빛: 몸의 겉면을 갈라진 금 모양으로 덮음. 연출이 끝나면 떼어 냄
const veinMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{lit:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.012,1.);}',
 fragmentShader:`varying vec3 p;uniform float lit;
vec3 spot(vec3 c){return fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);}
void main(){vec3 q=p*3.3,b=floor(q),f=fract(q);float n=9.,m=9.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),r=g+spot(b+g)-f;float d=dot(r,r);if(d<n){m=n;n=d;}else if(d<m)m=d;}
 float e=sqrt(m)-sqrt(n),line=1.-smoothstep(.015,.075,e),halo=1.-smoothstep(0.,.3,e);
 gl_FragColor=vec4((vec3(.62,.86,1.)*line+vec3(.05,.24,1.)*halo*.6)*lit,1.);}`});
function wakeVeins(m,on){
 const u=m.userData;if(!on){if(u.veins){for(const v of u.veins){v.parent.remove(v);v.material.dispose()}u.veins=null}return}
 if(!u.veins){const late=new Map([[u.tail[2],0],[u.tail[1],.1],[u.tail[0],.2],...u.legs.map(l=>[l,.35]),...u.wings.map(w=>[w,.4]),[u.neck,.5],[u.jaw,.6]]),list=[];
  m.traverse(o=>{if(o.isMesh&&o.material===toon)list.push(o)});
  u.veins=list.map(o=>{let q=o;while(q&&!late.has(q))q=q.parent;const v=new T.Mesh(o.geometry,veinMat.clone());v.userData={late:q?late.get(q):.3,dim:u.wings.includes(q)?.45:1};o.add(v);return v})}
 const t=waking.t,beat=.8+.2*Math.sin(t*17),out=1-span(t,WAKE.hush-.2,WAKE.full-.1);
 for(const v of u.veins)v.material.uniforms.lit.value=span(t,v.userData.late,v.userData.late+.35)*out*v.userData.dim*(beat+.5*wakeRoar(t)); // 꼬리에서 머리로 번짐
}
// 깨어난 용의 자세 뒤에 부름 (draw.js). 잠든 자세에서 지금 자세로 옮겨 가며 날개와 목을 크게 움직임
function wakePose(m,now){
 const u=m.userData;wakeVeins(m,!!waking);wakeCracks(!!waking);if(!waking)return;
 const{fly,body,neck,jaw,wings,legs,ember}=u,t=waking.t,lit=ember.visible;
 const J=u.joints||(u.joints=[[fly.position,'y'],[fly.rotation,'x'],[body.position,'y'],[body.rotation,'x'],...['x','y','z'].map(k=>[neck.rotation,k]),[jaw.rotation,'x'],...wings.flatMap(w=>['x','y','z'].map(k=>[w.rotation,k])),...legs.map(l=>[l.rotation,'x'])]);
 const live=J.map(([o,k])=>o[k]);sleepPose(m,now);const r=span(t,WAKE.rise,WAKE.rise+.65);J.forEach(([o,k],i)=>o[k]+=(live[i]-o[k])*r);
 const roar=wakeRoar(t),wide=span(t,WAKE.rise+.1,WAKE.roar)*(1-span(t,WAKE.hush,WAKE.full)),beat=Math.sin(Math.PI*clamp01((t-WAKE.rise-.1)/.65)),peek=span(t,WAKE.eye-.08,WAKE.eye+.1)*(1-r);
 neck.rotation.x+=-.12*peek-.3*beat-.62*roar;neck.rotation.y*=1-roar;neck.rotation.z+=Math.sin(t*38)*(.012*span(t,0,.4)*(1-r)+.022*roar);
 jaw.rotation.x+=.72*roar+.05*Math.sin(t*51)*roar;fly.rotation.x-=.2*roar;fly.position.y+=.12*roar;
 legs.forEach((l,i)=>{if(i<2)l.rotation.x-=.35*roar});
 wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.x-=.72*wide;w.rotation.y*=1-.75*wide;w.rotation.z+=s*(.12*wide+.55*beat+.06*Math.sin(t*23)*roar)});
 ember.visible=lit||t>WAKE.rise+.3;if(!lit)ember.scale.setScalar(.12+.2*wide);
 wakeEyes(m);
}
const wakeEye=[-1,1].map(s=>new T.Vector3());
function wakeEyes(m){const n=m.userData.neck;n.updateWorldMatrix(true,false);wakeEye.forEach((v,i)=>v.set((i?1:-1)*.29,1.62,1.02).applyMatrix4(n.matrixWorld))}
// ---- 땅: 갈라진 금에서 새는 빛과 포효의 물결. 용이나 돌 뒤로 가려지도록 모형으로 깔아 둠 ----
const wakeFloor=new T.Mesh(new T.PlaneGeometry(13,13).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{grow:{value:0},lit:{value:0},wave:{value:new T.Vector4()}},
 vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float grow,lit;uniform vec4 wave;
vec2 spot(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}
float hoop(float d,float v){return v<=0.||v>=1.?0.:(1.-smoothstep(0.,.16+.2*v,abs(d-(.8+5.4*(1.-pow(1.-v,3.)))))*1.)*(1.-v);}
void main(){float d=length(p);vec2 q=p*1.25+9.,b=floor(q),f=fract(q);float n=9.,m=9.,id=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(float(x),float(y)),r=g+spot(b+g)-f;float k=dot(r,r);if(k<n){m=n;n=k;id=spot(b+g).x;}else if(k<m)m=k;}
 float e=sqrt(m)-sqrt(n),reach=1.-smoothstep(grow*(.55+.45*id)-.25,grow*(.55+.45*id),d),line=(1.-smoothstep(.02,.07,e))*reach,rim=(1.-smoothstep(.07,.15,e))*reach,glow=(1.-smoothstep(0.,.45,e))*reach*.5+(1.-smoothstep(.2,2.9,d))*.4;
 float h=hoop(d,wave.x)+hoop(d,wave.y)+hoop(d,wave.z);vec3 c=mix(vec3(.1,.32,1.),vec3(.03,.05,.16),rim);c=mix(c,vec3(.75,.92,1.),line*lit);
 float a=max(max(glow*lit,rim*.75*min(1.,lit*3.)),line*lit);c=mix(c,vec3(.72,.88,1.),clamp(h,0.,1.));gl_FragColor=vec4(c,clamp(max(a,h*.85),0.,1.));}`}));
wakeFloor.visible=false;scene.add(wakeFloor);
function wakeCracks(on){
 if(!(wakeFloor.visible=on))return;const t=waking.t,u=wakeFloor.material.uniforms,hoop=i=>(t-WAKE.roar-i*.24)/.9;wakeFloor.position.set((waking.x-HALF)/50,.13,(waking.y-HALF)/50);
 u.grow.value=3.1*span(t,0,1.1);u.lit.value=(span(t,.05,.6)*(.75+.12*Math.sin(t*17))+.35*wakeRoar(t))*(1-span(t,WAKE.hush,WAKE.full));u.wave.value.set(hoop(0),hoop(1),hoop(2),0);
}
// ---- 화면 위의 이펙트 ----
const dustBlob=softBlob(64,[[0,'rgba(244,234,214,1)'],[.5,'rgba(228,212,182,.55)'],[1,'rgba(210,192,160,0)']]);
const wakeDir=new T.Vector3();
function drawWake(vis){
 if(!waking)return;const{x,y,t}=waking,roar=wakeRoar(t);g.save();
 // 화면 가장자리의 푸른 빛
 fade(.5*span(t,.1,.8)*(1-span(t,1.2,1.7))+.75*roar);const e=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.45,VW/2,VH/2,Math.hypot(VW,VH)*.56);e.addColorStop(0,'rgba(40,90,255,0)');e.addColorStop(1,'rgba(40,90,255,.55)');g.fillStyle=e;g.fillRect(0,0,VW,VH);
 const c=scr(x,y,1);if(c.x<0||c.x>VW||c.y<0||c.y>VH)wakePointer(c,t);
 const m=S.dragon&&meshes.get(S.dragon);if(vis(waking)&&m){setFxPx(waking);wakeDust(x,y,t);wakeFlame(m,t);wakeGlint(t)}
 g.restore();
}
// 용이 화면 밖일 때: 용이 있는 쪽을 가리키는 화살표와 퍼지는 물결
function wakePointer(c,t){
 const cx=VW/2,cy=VH*.52,a=Math.atan2(c.y-cy,c.x-cx),k=WIDE?1:.6,rx=VW*(WIDE?.27:.38),ry=VH*(WIDE?.24:.36),p={x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry},far=6*Math.sin(t*9)*k;
 fade(span(t,.1,.4)*(1-span(t,WAKE.full-.4,WAKE.full)));g.lineJoin='round';
 for(let i=0;i<2;i++){const v=(t*.9+i/2)%1;g.save();g.globalAlpha*=1-v;g.strokeStyle='#8fc4ff';g.lineWidth=2.5*k;g.beginPath();g.arc(p.x,p.y,(20+v*26)*k,0,7);g.stroke();g.restore()}
 g.translate(p.x,p.y);g.fillStyle='#0d1230e6';g.strokeStyle='#8fc4ff';g.lineWidth=2.5*k;g.beginPath();g.arc(0,0,20*k,0,7);g.fill();g.stroke();
 g.beginPath();g.moveTo(-14*k,0);g.quadraticCurveTo(0,-15*k,14*k,0);g.quadraticCurveTo(0,15*k,-14*k,0);g.fillStyle='#2f86ff';g.fill();g.fillStyle='#070a1c';g.beginPath();g.ellipse(0,0,2.6*k,7*k,0,0,7);g.fill();
 g.rotate(a);g.translate(far,0);path([{x:26*k,y:-11*k},{x:42*k,y:0},{x:26*k,y:11*k}],'#bfe6ff','#0d1230');g.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);
}
// 튀어 오르는 돌과 날개가 일으킨 먼지
function wakeDust(x,y,t){
 const at=(a,d)=>({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d});
 for(let i=0;i<16;i++){const q=at(i*2.4,52+rnd01(i,5)*62),v=(t*2.6+rnd01(i,6))%1;fade(span(t,.05,.25)*(1-span(t,.9,1.1)));chip(up(q.x,q.y,Math.sin(v*Math.PI)*(7+rnd01(i,7)*9)),2.4+rnd01(i,8)*2.2,i+v*3,i%2?'#8d8371':'#6b6358')} // 땅울림에 튀는 잔돌
 const T0=WAKE.rise+.18;
 for(let i=0;i<30;i++){const v=(t-T0-rnd01(i,11)*.16)/1.05;if(v<=0||v>=1)continue;const a=i*TAU/30,q=at(a,48+118*easeOut(v)*(.75+.35*rnd01(i,12)));fade((Math.sin(a)<-.2?.45:.85)*Math.sin(Math.PI*v**.6));stamp(dustBlob,up(q.x,q.y,8+v*22),(16+v*30)*fxPx,.8)} // 뒤쪽의 먼지는 용을 가리지 않게 옅음
 for(let i=0;i<18;i++){const v=(t-T0-rnd01(i,14)*.1)/(.75+rnd01(i,15)*.35);if(v<=0||v>=1)continue;const q=at(i*2.4+.5,46+v*(70+rnd01(i,16)*90));fade((1-v)*4);chip(up(q.x,q.y,4*v*(1-v)*(50+rnd01(i,17)*70)),4+rnd01(i,18)*4.5,i+v*9,i%3?'#7d7464':'#a89d86')}
}
// 하늘로 솟는 푸른 불. 입의 자리와 방향은 모형에서 가져옴
function wakeFlame(m,t){
 const a=t-WAKE.roar-.05,LIFE=.6,STOP=.85,n=70;if(a<=0||a>=LIFE+STOP)return;
 const M=mouthOf(m,waking.x,waking.y,0,90),L=175;wakeDir.set(0,-.1,1).transformDirection(m.userData.jaw.matrixWorld);wakeDir.y=Math.max(wakeDir.y,.35)+.7;wakeDir.normalize();
 const go=(d,w,v)=>up(M.x+wakeDir.x*d-wakeDir.z*w,M.y+wakeDir.z*d+wakeDir.x*w,M.h+wakeDir.y*d+v),o=up(M.x,M.y,M.h),puffs=[];
 for(let i=0;i<n;i++){const ph=i/n,k=Math.floor((a-ph*LIFE)/LIFE),born=(k+ph)*LIFE;if(k<0||born>STOP)continue;const v=(a-born)/LIFE,id=i+k*n,q=1-(1-v)**1.8,s=10+q*56,p=go(L*q*(.85+.2*rnd01(id,2)),(rnd01(id,3)*2-1)*s*.8,(rnd01(id,4)*2-1)*s*.4+v*v*26);puffs.push({x:p.x,y:p.y,r:(13+q*42)*fxPx,a:(v<.6?1:(1-v)/.4)*(.88-q*.3)})}
 const tip=go(L*.6,0,0),dir=Math.atan2(tip.y-o.y,tip.x-o.x),jet=span(a,0,.08)*(1-span(a,STOP-.05,STOP+.12));
 fade(.55*jet);stamp(lightBlob,tip,150*fxPx);fade(1);if(puffs.length)flameField(puffs,o,dir,a);
 fade(jet);glow(o,30+4*Math.sin(a*50),'120,190,255',.85);glow(o,12,'255,255,255',1);
 for(let i=0;i<22;i++){const v=(a-.15-rnd01(i,21)*.6)/.65;if(v<=0||v>=1)continue;const w=(rnd01(i,22)*2-1)*80,d=L*(.4+rnd01(i,23)*.6),at=u=>go(d+u*30,w*(.4+u),40*u-70*u*u);fade((1-v)*1.5);fireSpark(at(Math.max(0,v-.08)),at(v),1.1)}
}
// 번쩍 뜨이는 눈
function wakeGlint(t){
 const k=(t-WAKE.eye)/.55;if(k<=0||k>=1)return;const w=Math.sin(Math.PI*k**.5);
 for(const v of wakeEye){const p=scr(v.x*50+HALF,v.z*50+HALF,v.y),l=62*w*fxPx,h=2.6*w*fxPx;fade(w);glow(p,26,'70,150,255',.9);path([{x:p.x-l,y:p.y},{x:p.x,y:p.y-h},{x:p.x+l,y:p.y},{x:p.x,y:p.y+h}],'#d4f1ff');glow(p,8,'255,255,255',1)}
}
// 땅울림 → 눈을 뜨는 맑은 울림 → 날갯짓의 바람 → 길게 갈라지는 포효와 불
WIDE_SOUNDS.wake=({tone,noise})=>{
 tone({f:34,to:52,dur:1.7,vol:.5,rise:.5,wobble:[9,5]});noise({f:90,to:240,dur:1.7,vol:.6,rise:.6});for(let i=0;i<6;i++)noise({f:420+i%3*240,pass:'bandpass',q:7,at:.12+i*.12,dur:.08,vol:.3});
 [1175,1760,2637].forEach((f,i)=>tone({f,to:f*.98,at:WAKE.eye+i*.02,dur:.9-i*.2,vol:.07}));tone({f:110,to:55,at:WAKE.eye,dur:.4,vol:.35});
 noise({f:260,to:1500,pass:'bandpass',q:1,at:WAKE.rise+.1,dur:.55,vol:.5,rise:.3});tone({f:95,to:36,at:WAKE.rise+.2,dur:.45,vol:.45});
 const r=WAKE.roar-.05;tone({f:58,to:34,at:r,dur:1.8,vol:.55});for(const[f,to,at,dur]of[[90,215,0,.35],[215,82,.3,1.5],[322,120,.33,1.3],[143,62,.05,1.7]])tone({f,to,type:'sawtooth',at:r+at,dur,vol:.19,rise:.08,cut:1250,wobble:[25,24]});
 noise({f:500,to:2100,pass:'bandpass',q:1.2,at:r,dur:.4,vol:.3,rise:.2});noise({f:2000,to:260,pass:'bandpass',q:.9,at:r+.25,dur:1.5,vol:.38});noise({f:420,to:170,at:r+.1,dur:1.3,vol:.4,rise:.15});
};
