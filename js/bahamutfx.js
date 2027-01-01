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
// 정화의 숨결: 명장의 불 뿜기처럼 부채꼴을 따라 뿜지만, 불길을 계산하지 않고 미리 그린 빛을 찍어 가벼움
function drawRadiance(u,now){
 const{reach:r,arc,time}=UNITS.bahamut.skill.radiance,d=u.lightDir;if(!d)return;const a=Math.atan2(d.y,d.x),t=flameTime(now),front=clamp01((time-u.light)/.4),shut=clamp01(1-u.light/.3),at=(c,k)=>({x:u.x+Math.cos(c)*k,y:u.y+Math.sin(c)*k}),H=34;setFxPx(u);g.save();
 const o=scr(u.x,u.y,.1);g.beginPath();g.moveTo(o.x,o.y);for(let i=0;i<=12;i++){const q=at(a+arc*(i/6-1),r),p=scr(q.x,q.y,.1);g.lineTo(p.x,p.y)}g.closePath();g.fillStyle='#fffdf22b';g.fill();g.strokeStyle='#ffd76a99';g.lineWidth=2;g.stroke(); // 실제 범위
 for(let i=0;i<56;i++){const s=t*2+i/56,q=s%1,id=i+Math.floor(s)*56,w=(id*.618%1)*2-1,k=1-(1-q)**1.6;if(k>front||q<shut)continue;const e=at(a+w*arc*.86,u.r+(r-u.r)*k),p=up(e.x,e.y,H*(1-k)+7+q*q*12);fade((q<.7?1:(1-q)/.3)*(.75-k*.3));stamp(i%3?pureBlob:giltBlob,p,(8+k*19)*fxPx)}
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
