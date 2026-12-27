const COL=['#4da3ff','#ff6b6b'];
const TOWER_CELLS=[];for(let x=20;x<MAP;x+=10)for(let y=20;y<MAP;y+=10){const l=towerLane({x,y});if(l!==null)TOWER_CELLS.push({x,y,l})}
if(!window.THREE){$('#msg').textContent='3D 라이브러리를 불러오지 못했습니다. 새로고침해 주세요.';throw new Error('three')}
const T=THREE,R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));$('#view').prepend(R.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x1d2b3a);
const cam=new T.PerspectiveCamera(30,1,1,300);
scene.add(new T.HemisphereLight(0xffffff,0x445566,.66));
const sun=new T.DirectionalLight(0xffffff,.45);sun.position.set(-4,10,5);scene.add(sun);
const grad=new T.DataTexture(new Uint8Array([120,120,120,200,200,200,255,255,255]),3,1,T.RGBFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad}),ink=new T.MeshBasicMaterial({color:0x1d2433,side:T.BackSide});
const ghostMat=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,transparent:true,opacity:.5,depthWrite:false});
// 색은 칠하지 않고 깊이만 남김. 반투명한 모형보다 먼저 그려 겉면 안쪽(눈알 뒤쪽, 겹친 팔다리)이 비치지 않게 함
const maskMat=ghostMat.clone();maskMat.colorWrite=false;maskMat.depthWrite=true;
// 출격을 기다리는 유닛: 덜 투명하고 밝은 테두리가 있으며, 겹친 설치물과 건물보다 앞에 보이도록 깊이를 카메라 쪽으로 당김
const inFront=m=>{m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-20000;return m};
const waitMat=inFront(ghostMat.clone()),waitMask=inFront(maskMat.clone()),waitInk=inFront(new T.MeshBasicMaterial({color:0xf2f8ff,side:T.BackSide,transparent:true,depthWrite:false}));waitMat.opacity=.8;
