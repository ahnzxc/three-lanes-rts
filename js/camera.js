if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 카메라: 롤처럼 남쪽에서 내려다봄.
// 넓은 화면(WIDE)에서는 지도가 화면을 꽉 채우고 일부만 보임. 좁은 화면에서는 지도 전체가 보이고 확대할 수 있음
const PITCH=56*Math.PI/180,look=new T.Vector3(),TAN=Math.tan(cam.fov*Math.PI/360);let zoom=1,dist3=60,VW=1,VH=1;
const wideQuery=matchMedia('(min-width:900px) and (min-height:500px)'); // css/style.css의 조건과 같아야 함
let WIDE=null;
let mk=1; // 체력 막대 크기와 누르기 판정에 곱하는 배율
// 축소(zoom이 1보다 작음)는 렌즈를 넓히지 않고 카메라를 뒤로 물려서 가장자리가 휘지 않게 함
function aimCam(){const far=dist3/Math.min(1,zoom);cam.position.set(look.x,far*Math.sin(PITCH),look.z+far*Math.cos(PITCH));cam.lookAt(look);cam.zoom=Math.max(1,zoom);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 mk=WIDE?VH/(2*dist3*TAN)*zoom/35:zoom*1000/MAP}
// 시점을 3D 좌표 x, z로 옮김. 지도 밖으로 멀리 나가지 않게 막음
function moveLook(x,z){const m=MAP/100-(WIDE?1:3);look.set(Math.max(-m,Math.min(m,x)),0,Math.max(-m,Math.min(m,z)));aimCam()}
// 처음 시점: 넓은 화면은 내 본부 근처, 좁은 화면은 지도 전체
function homeCam(){level=ZOOMS.indexOf(1);zoom=1;spot=null;zoomButtons();if(WIDE)moveLook((LO-HALF)/50+3.7,(HI-HALF)/50+.8);else moveLook(0,0)}
// 확대와 축소: ZOOMS의 단계를 하나씩 옮겨 감. 넓은 화면의 첫 단계는 지도 전체, 좁은 화면은 원래 지도 전체가 보이므로 1이 첫 단계
let ZOOMS=[1],level=0,spot=null; // spot: 지도 전체를 보기 직전의 시점. 그 화면에서 시점을 옮기지 않았으면 이곳으로 돌아옴
const OVER_Z=4; // 지도 전체를 볼 때의 시점. 아래쪽 조작 창에 덜 가리도록 조금 남쪽을 봄
function zoomButtons(){$('#zoomOut').disabled=level<=0;$('#zoom').disabled=level>=ZOOMS.length-1}
function stepZoom(d){
 const to=Math.max(0,Math.min(ZOOMS.length-1,level+d));if(to===level)return;
 const from=look.clone(),was=level;level=to;zoom=ZOOMS[to];zoomButtons();
 if(!WIDE){moveLook(zoom>1?(LO-HALF)/50:0,zoom>1?(HI-HALF)/50:0);return}
 if(!to){spot=from;moveLook(0,OVER_Z);return}
 const back=!was&&spot&&from.x===0&&from.z===OVER_Z?spot:from;spot=null;moveLook(back.x,back.z);
}
function fit(){
 const e=MAP/100+.3,b=(HI-HALF)/50,pts=[[-e,0,-e],[e,0,-e],[-e,0,e],[e,0,e],[b,3.8,-b],[-b,3.8,b]].map(p=>new T.Vector3(...p));
 const whole=()=>{aimCam();return pts.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<1&&Math.abs(q.y)<1})};
 if(WIDE){
  dist3=Math.min(19,18/(2*TAN*cam.aspect));const was=look.clone();look.set(0,0,OVER_Z);
  for(zoom=.7;zoom>.12&&!whole();)zoom-=.01;
  ZOOMS=[zoom,Math.sqrt(zoom),1,1.6];zoom=ZOOMS[level];look.copy(was);aimCam();return} // 세로 약 12칸, 가로 약 18칸 이하만 보임 (지도는 37칸)
 const was=look.clone();ZOOMS=[1,2.3*MAP/1000];zoom=1;look.set(0,0,0);
 for(dist3=30;dist3<200&&!whole();)dist3+=.5;
 zoom=ZOOMS[Math.min(level,1)];look.copy(was);aimCam();
}
// 창이 가려져 크기가 0이면 계산하지 않고 기다림. 크기가 돌아오면 main.js의 loop가 다시 부름
function resize(){
 if(!$('#view').clientWidth||wideQuery.matches&&!$('#view').clientHeight){VW=VH=0;return}
 const was=WIDE;WIDE=wideQuery.matches;outside.visible=WIDE;
 VW=$('#view').clientWidth;VH=WIDE?$('#view').clientHeight:VW;R.setSize(VW,VH);const d=Math.min(devicePixelRatio,2);cv.width=VW*d;cv.height=VH*d;g.setTransform(d,0,0,d,0,0);cam.aspect=VW/VH;fit();
 if(was!==WIDE)homeCam();
}
resize();addEventListener('resize',resize);
const scr=(x,y,h=0)=>{const q=W(x,y,h).project(cam);return{x:(q.x+1)/2*VW,y:(1-q.y)/2*VH}};
const local=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);
// 화면(캔버스) 위치 -> 게임 좌표
function ground(p){const h=new T.Vector3();ray.setFromCamera({x:p.x/VW*2-1,y:1-p.y/VH*2},cam);ray.ray.intersectPlane(floor,h);return{x:h.x*50+HALF,y:h.z*50+HALF}}
const pos=e=>ground(local(e));
// 화살표키: 누르고 있는 동안 매 프레임 시점을 옮김 (main.js의 loop에서 부름)
const PAN_SPEED=14,held=new Set();
const canPan=()=>WIDE||zoom>1;
addEventListener('keydown',e=>{if(!/^Arrow/.test(e.key)||!canPan())return;e.preventDefault();held.add(e.key)});
addEventListener('keyup',e=>held.delete(e.key));
addEventListener('blur',()=>held.clear());
function keyPan(dt){
 if(!held.size||!canPan())return;
 const on=k=>held.has('Arrow'+k)?1:0,x=on('Right')-on('Left'),z=on('Down')-on('Up'),n=Math.hypot(x,z);if(!n)return;
 const v=PAN_SPEED*dt/zoom/n;moveLook(look.x+x*v,look.z+z*v);
 if(drag&&drag.at)drag.at=pos({clientX:drag.cx,clientY:drag.cy}); // 끌고 있는 것은 마우스를 따라감
}
