if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 성룡 바하무트의 모형, 정화의 숨결과 등장 이펙트, 소리. 모양일 뿐이고 판정에는 영향이 없음. 규칙은 bahamut.js
const BAHAMUT_SIZE=DRAGON_SIZE*.8,bahamutKits={},lightWing=new T.MeshBasicMaterial({color:'#fff3c4',transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false});
for(const i of[0,1])DRAGON_SKIN['holy'+i]={b:'#f6f3ea',d:'#d8d0ba',g:'#f0c765',w:'#fff0b8',h:'#f2c14e'}; // 원래 용의 색은 그대로 두고 따로 만듦
function bahamutKit(side){
 if(bahamutKits[side])return bahamutKits[side];
 const wing=s=>{const[skin,...bones]=batWing(s,'#fff3c4','#f2c14e',2.05,0,0,0),m=sculpt([skin]),q=new T.Group();m.children[0].material=lightWing;m.remove(m.children[1]);q.add(m,sculpt([...bones,limb('#d8d0ba',0,-.05,.02,s*.95,1.3,.14,.13,.1)]));return q};
 return bahamutKits[side]={...dragonKit('holy'+side),wings:[wing(-1),wing(1)],
  cloth:sculpt([[new T.CylinderGeometry(.66,.66,.7,18,1,false,-1.2,2.4).rotateX(-Math.PI/2),COL[side],0,1.02,-.2]]),collar:sculpt([[cyl(.33,.35,.16,16),COL[side],0,0,0]])};
}
function makeBahamut(side,ghost){
 const k=bahamutKit(side?1:0),m=makeDragon(side?1:0,ghost,k),{body,neck,ember}=m.userData,cloth=k.cloth.clone(),collar=k.collar.clone();
 collar.position.set(0,.7,.37);collar.rotation.x=.25;if(ghost){asGhost(cloth,false,ghost=='wait');asGhost(collar,false,ghost=='wait')}
 body.add(cloth);neck.add(collar);ember.material=emberMat;m.scale.setScalar(BAHAMUT_SIZE);return m;
}
const pureBlob=softBlob(64,[[0,'rgba(255,253,242,1)'],[.45,'rgba(255,253,242,.5)'],[1,'rgba(255,240,190,0)']]),giltBlob=softBlob(64,[[0,'rgba(255,215,106,1)'],[.5,'rgba(255,215,106,.4)'],[1,'rgba(255,200,80,0)']]);
// 정화의 숨결: 입에서 가늘게 나와 굽이치다 둥글게 피어나는 빛. 곧은 원뿔로 보이지 않게 테두리를 그리지 않음. 불길을 계산하지 않고 미리 그린 빛을 찍어 가벼움
function drawRadiance(u,now){
 const{reach:r,arc,time}=UNITS.bahamut.skill.radiance,d=u.lightDir;if(!d)return;const a=Math.atan2(d.y,d.x),t=flameTime(now),front=clamp01((time-u.light)/.5),shut=clamp01(1-u.light/.4),M=mouthOf(meshes.get(u)||meshes.get(u.id),u.x,u.y,a,45),D0=Math.min(r*.5,Math.hypot(M.x-u.x,M.y-u.y));setFxPx(u);g.save();g.lineCap='round';
 // 흐름 위의 자리. w: 옆으로 치우친 정도(-1~1), k: 나아간 정도(0~1). 함께 좌우로 굽이치고, 옆으로 갈수록 덜 나아가 끝이 둥긂
 const flow=(w,k,far=1)=>{const open=Math.sin(Math.min(1,k*1.15)*Math.PI/2)**1.5,c=a+arc*(w*.8*open+.3*k*Math.sin(k*5.5-t*4.5+w*1.3)),l=D0+(r*far*(1-.24*w*w)-D0)*k,b=Math.min(1,k*3);return{x:M.x*(1-b)+(u.x+Math.cos(c)*l)*b,y:M.y*(1-b)+(u.y+Math.sin(c)*l)*b,h:M.h*(1-k)**2+9}};
 const mark=(q,rise=0)=>up(q.x,q.y,q.h+rise);
 for(let i=0;i<12;i++){const k=Math.sqrt((i+1)/12.5);if(k>front)break;const q=flow(rnd01(i,5)*2-1,k,.95);fade((.3+.08*Math.sin(t*3+i*2))*(1-shut));stamp(i%2?giltBlob:pureBlob,up(q.x,q.y,1),(20+k*22)*fxPx,.62)} // 땅에 비치는 빛 (닿는 범위)
 for(let i=0;i<84;i++){const s=t*1.7+i/84,q=s%1,id=i+Math.floor(s)*84,k=1-(1-q)**1.7;if(k>front||q<shut)continue;const w=(id*.618%1)*2-1,e=flow(w,k,.8+.2*rnd01(id,3)),curl=t*3+id*2.4,z=k*k*9;e.x+=Math.cos(curl)*z;e.y+=Math.sin(curl)*z; // 뭉게뭉게 피어나는 빛
  fade((q<.6?1:(1-q)/.4)*(.95-k*.32));stamp(i%3?pureBlob:giltBlob,mark(e,q*q*26),(8+k*(19+12*rnd01(id,4)))*fxPx)}
 for(let i=0;i<8;i++){ // 휘감기는 빛줄기: 흐름을 따라가다 끝이 말림
  const w=(i+.5)/4-1,head=(t*.9+i*.37)%1.35,turn=i%2?1:-1,spot=k=>{const e=flow(w+.3*Math.sin(k*7-t*3+i*2)*k,Math.min(1,k),.84),c=Math.max(0,k-.72)/.28,z=15*c,v=a+turn*c*4.6;e.x+=Math.cos(v)*z-Math.cos(a)*z*.3;e.y+=Math.sin(v)*z-Math.sin(a)*z*.3;return mark(e,c*12)};
  let p=null;for(let n=0;n<=16;n++){const k=head-.42+n/16*.42;if(k<Math.max(.04,shut)||k>Math.min(1,front)){p=null;continue}const q=spot(k);if(p){const e=Math.sin(n/17*Math.PI)*Math.min(1,(1.35-head)*4);fade(e*.85);g.strokeStyle=i%3?'#fffdf2':'#ffd76a';g.lineWidth=(1+3.4*e)*fxPx;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}p=q}}
 for(let i=0;i<16;i++){const q=(t*.9+rnd01(i,5))%1;if(q>front||q<shut)continue;const e=flow(rnd01(i,6)*2-1,.3+q*.7,1);fade(Math.sin(q*Math.PI)*1.3);stamp(i%2?giltBlob:pureBlob,mark(e,14+q*(14+30*rnd01(i,7))),(2.4+2*rnd01(i,8))*fxPx)} // 떠오르는 알갱이
 if(shut<1){const o=up(M.x,M.y,M.h);fade(1-shut);stamp(giltBlob,o,17*fxPx);stamp(pureBlob,o,10*fxPx)}
 for(const v of S.units){if(v===u||v.side!==u.side||v.hp<=0||v.hp>=v.max||!inRadiance(u,d,v))continue;for(let i=0;i<5;i++){const q=(t*.8+i/5)%1,c=i*2.4;fade((1-q)*1.4);stamp(giltBlob,up(v.x+Math.cos(c)*10,v.y+Math.sin(c)*10,q*34),3.5*fxPx)}} // 회복되는 아군
 g.restore();
}
// 등장: 큰 글과 소리는 양쪽 모두에게, 빛기둥은 그 자리가 보일 때만(here)
function drawAdvent(f,here){
 const key='advent'+f.id,k=clamp01(1-f.life/f.full);if(f.id&&!heard.has(key)){heard.add(key);showOmen(f.side?'foe':'mine',QUESTS.sevenseals.name,'성룡 바하무트',f.side?'적의 성룡 바하무트가 깨어났다':'성룡 바하무트가 깨어났다','bahamut');playWide('advent')}
 if(!here)return;setFxPx(f);const o=easeOut(k*4),v=clamp01((1-k)*2.2);g.save();fade(v);sigil(f.x,f.y,80*o,7,3,k*2,'#ffd76a',3);skyBeam(f.x,f.y,44*o,'255,215,106',.4);skyBeam(f.x,f.y,18*o,'255,253,242',.9);g.restore();
}
SKILL_FX.radiance=(f,k)=>{fade((1-k)*1.6);ring(f.x,f.y,20+50*easeOut(k*2),'#ffd76a','#fffdf233')};
SKILL_SOUNDS.radiance=({tone,noise},r)=>{[392,523,659,784].forEach((q,i)=>tone({f:q,type:'triangle',at:i*.05*r,dur:3.7*r,vol:.15,rise:.3*r,wobble:[5,2.5]}));noise({f:1800,to:4200,pass:'bandpass',q:1.1,dur:3.7*r,vol:.3,rise:.3*r})};
WIDE_SOUNDS.advent=({tone,noise})=>{tone({f:70,to:44,dur:2.2,vol:.5});[196,294,392,587].forEach((f,i)=>tone({f,type:'sawtooth',at:.2+i*.09,dur:2.4,vol:.08,rise:.5,cut:1500}));for(let i=0;i<7;i++)tone({f:1047+i*157,at:.5+i*.12,dur:1.1,vol:.06});noise({f:300,to:2600,dur:1.1,vol:.2,rise:.7})};
