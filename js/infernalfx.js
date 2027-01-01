if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 피의 제단, 마왕성, 베리스, 마왕, 해골 골렘, 부정한 흉물의 모형과, 두 저주와 두 스킬의 이펙트와 소리. 규칙은 infernal.js. 모양일 뿐이고 판정에는 영향이 없음

// ---- 모형 ----
// 피의 제단: 검은 돌단 위의 커다란 피의 잔, 둘레에 안으로 굽은 뿔 기둥 넷과 진영 색 천
plainParts.bloodaltar=COL.map(c=>sculpt([[cyl(.92,1.02,.16,8),'#3a323e',0,.08],[cyl(.74,.84,.16,8),'#574a5c',0,.24],...noInk([0,1,2,3,4,5,6,7].map(i=>[box(.07,.03,.3),'#c8142c',Math.sin(i*TAU/8)*.56,.33,Math.cos(i*TAU/8)*.56,0,i*TAU/8])),
 [cyl(.2,.34,.46,8),'#2c2530',0,.52],[cyl(.52,.24,.3,16),'#574a5c',0,.88],[new T.TorusGeometry(.52,.06,8,22).rotateX(Math.PI/2),GOLD_C,0,1.02],...noInk([[cyl(.47,.47,.05,20),'#d0162e',0,1.02],[ball(.09),'#ff5a66',.16,1.06,.12],[ball(.06),'#ff5a66',-.2,1.05,-.05]]),
 ...both(s=>[limb('#a01024',s*.4,1,.3,s*.42,.72,.34,.05,.03)]),[box(.42,.5,.05),c,0,.5,.66,-.22],...noInk([[box(.08,.3,.04),GOLD_C,0,.52,.7,-.22],[box(.22,.08,.04),GOLD_C,0,.44,.69,-.22]]),
 ...[0,1,2,3].flatMap(i=>{const a=i*TAU/4+TAU/8,x=Math.sin(a),z=Math.cos(a);return[limb('#2c2530',x*.82,.1,z*.82,x*.94,.82,z*.94,.14,.1,7),limb('#2c2530',x*.94,.82,z*.94,x*.74,1.38,z*.74,.1,.055,7),limb(BONE,x*.74,1.38,z*.74,x*.46,1.66,z*.46,.055,.01,7),[cyl(.14,.14,.08,8),GOLD_C,x*.91,.66,z*.91]]})]));
// 마왕성: 뾰족한 검은 첨탑들과 뿔 난 정문, 불타는 창문. 가운데 탑 위에 떠 있는 붉은 보주를 두 뿔이 감쌈
plainParts.demoncastle=COL.map(c=>{const spire=(x,z,r,h,roof)=>[[cyl(r*.9,r*1.15,h,8),'#3b3346',x,h/2,z],[cyl(r*1.2,r*.95,.12,8),'#564a64',x,h,z],[cone(r*1.15,roof,8),c,x,h+.06+roof/2,z],[cone(r*.28,.34,6),GOLD_C,x,h+.1+roof,z]];
 return sculpt([[cyl(1.02,1.16,.18,10),'#2a2433',0,.09],[box(1.24,.86,1),'#463c54',0,.56,-.06],...[-.5,-.25,0,.25,.5].map(x=>[box(.15,.16,.16),'#564a64',x,1.06,.38]),...spire(-.72,.34,.24,1.06,.62),...spire(.72,.34,.24,1.06,.62),...spire(-.6,-.52,.2,1.3,.56),...spire(.6,-.52,.2,1.3,.56),
  [cyl(.34,.46,1.3,8),'#3b3346',0,1.5,-.14],[cyl(.52,.36,.18,8),'#564a64',0,2.16,-.14],...both(s=>[limb('#2a2433',s*.42,2.2,-.14,s*.66,2.62,-.14,.12,.085,8),limb('#2a2433',s*.66,2.62,-.14,s*.5,3.06,-.1,.085,.045,8),limb(BONE,s*.5,3.06,-.1,s*.24,3.26,-.06,.045,.01,8)]),
  [ball(.25),'#c8142c',0,2.66,-.12],...noInk([[ball(.13),'#ff8a5a',0,2.7,.06]]),
  [cyl(.3,.3,.12,16),'#1a1420',0,.62,.44,Math.PI/2],[box(.6,.5,.12),'#1a1420',0,.36,.44],...noInk([[cyl(.2,.2,.06,14),'#ff5a2e',0,.6,.5,Math.PI/2],[box(.4,.4,.06),'#ff5a2e',0,.38,.5],...[-.12,0,.12].map(x=>[box(.035,.62,.05),'#1a1420',x,.48,.54]),...both(s=>[[ball(.055),'#ffd65a',s*.16,.99,.5]])]),
  ...both(s=>[limb(BONE,s*.3,.86,.5,s*.52,1.06,.56,.07,.05,7),limb(BONE,s*.52,1.06,.56,s*.44,1.32,.6,.05,.01,7)]),...noInk([...both(s=>[[box(.1,.24,.05),'#ff7a2e',s*.72,.76,.57],[box(.08,.2,.05),'#ff7a2e',s*.46,.7,.45]]),[box(.1,.3,.05),'#ff7a2e',0,1.66,.24]])])});
// 선혈포식자 베리스: 피에 젖은 살갗이 벌어진 거대한 좀비. 드러난 갈비뼈와 뛰는 심장, 한쪽만 남은 뿔, 바닥에 끌리는 커다란 발톱 팔
unitParts.beris=COL.map(c=>({
 body:sculpt([[ball(.58).scale(1.15,1.05,.95),'#8f8a72',0,1.06,-.02],[ball(.46).scale(1.1,.85,.95),'#7a2030',0,.62],[box(.52,.44,.08),c,0,.4,.4,-.1],...belt(.5,.56,'#3a1a1e',BONE),
  [ball(.3).scale(1,1.15,.5),'#4a0a16',.04,1.1,.42],...noInk([[ball(.15),'#ff2a44',.08,1.14,.55],[ball(.06),'#ffb0a8',.05,1.19,.68]]),...[.92,1.1,1.28].flatMap((y,i)=>both(s=>[limb(BONE,s*.42,y+.04,.34,s*.1,y-.04,.64,.045,.025,6)])),
  [ball(.3),'#a39c80',.58,1.36],[ball(.24),'#8f8a72',-.56,1.32],...[0,1,2].map(i=>[cone(.085,.32,6),BONE,.42+i*.14,1.66-i*.08,-.1,-.2,0,-.2-i*.35]),limb('#a39c80',.64,1.3,.04,.88,.84,.2,.2,.15),limb('#7a2030',.88,.84,.2,.84,.42,.38,.16,.2),...[-.13,0,.13].map(x=>[cone(.06,.36,5),BONE,.84+x,.18,.5,2.7]),
  [ball(.37).scale(1,1.02,.95),'#a39c80',-.04,1.78,.16],[box(.36,.16,.22),'#7a7560',-.04,1.53,.36,.15],...noInk([...both(s=>[[ball(.085),'#2a0a10',-.04+s*.14,1.82,.47],[ball(.05),'#ff3a4a',-.04+s*.14,1.82,.53]]),...[-.11,-.03,.05].map(x=>[cone(.025,.1,4),BONE,x,1.64,.49,Math.PI]),[box(.05,.26,.04),'#b0142a',.12,1.66,.5,0,0,.1],[box(.05,.34,.04),'#b0142a',-.2,1.28,.56,0,0,-.1]]),
  limb('#2f2430',.18,2.04,.1,.46,2.24,.06,.11,.085),limb('#2f2430',.46,2.24,.06,.42,2.56,.16,.085,.03),[cyl(.1,.12,.12,7),'#2f2430',-.26,2.05,.1,0,0,.5],...cape('#5a0f1e','#300810',.95,.9,.9,-.46,.24)]),
 leg:sculpt([limb('#8f8a72',0,.1,0,0,-.14,-.01,.19,.14),[box(.28,.17,.38),'#5f5a48',0,-.24,.06],...[-.09,0,.09].map(x=>[cone(.045,.13,5),BONE,x,-.28,.28,Math.PI/2])]),
 arm:sculpt([[ball(.2),'#8f8a72'],limb('#8f8a72',0,0,0,0,.42,.06,.15,.19),[new T.TorusGeometry(.19,.05,6,14).rotateX(Math.PI/2),'#5a1a24',0,.26,.03],[ball(.22),'#7a2030',0,.5,.07],...[-.16,0,.16].map(x=>[cone(.06,.46,5),BONE,x,.84,.13,.22,0,-x])])
}));
// 마왕 아스모데우스: 검은 판금 갑옷과 땅에 끌리는 긴 망토, 해골 투구의 불타는 눈, 왕관처럼 솟은 네 뿔, 접은 박쥐 날개, 불이 도는 거대한 대검
unitParts.asmodeus=COL.map(c=>({
 body:sculpt([[cyl(.52,.64,.3,10),'#1d1a26',0,.44],[cyl(.44,.54,.7,12),'#2b2636',0,.86],[ball(.5).scale(1.12,.8,.86),'#3a3348',0,1.2],...[-.34,-.12,.12,.34].map(x=>[box(.2,.5,.06),'#2b2636',x,.4,.5-Math.abs(x)*.35,-.16]),[box(.26,.66,.06),c,0,.48,.56,-.14],...belt(.56,.68,'#14111a',GOLD_C),
  ...noInk([[new T.OctahedronGeometry(.13,0),'#ff3a2e',0,1.22,.46],limb('#ff6a2e',-.1,1.12,.45,-.34,.94,.36,.028),limb('#ff6a2e',.1,1.12,.45,.34,.94,.36,.028),limb('#ff6a2e',0,1.06,.45,0,.84,.47,.028)]),
  ...both(s=>[[ball(.3).scale(1.1,.85,1),'#3a3348',s*.64,1.36],[new T.TorusGeometry(.27,.045,6,16).rotateX(Math.PI/2),GOLD_C,s*.64,1.28],limb('#1d1a26',s*.66,1.5,-.02,s*.96,1.84,-.06,.1,.02,6),limb('#1d1a26',s*.8,1.4,.04,s*1.14,1.54,.02,.075,.015,6)]),
  limb('#2b2636',.64,1.26,.04,.78,.88,.24,.15,.13),limb('#3a3348',.78,.88,.24,.66,.64,.5,.14,.16),...noInk([[ball(.15),'#ff6a2e',.64,.72,.68],[ball(.09),'#ffe08a',.64,.74,.78]]),
  ...cape('#3a0c18',GOLD_C,1.5,1.42,.86,-.52,.2),...both(s=>batWing(s,'#3a1020','#15101c',1.55,.24,1.3,-.5)),[cyl(.3,.44,.18,12),'#1d1a26',0,1.52],
  [ball(.37).scale(1,1.06,1),'#1d1a26',0,1.84,.06],[ball(.29).scale(1,1,.6),'#d8d2c0',0,1.84,.26],[box(.24,.18,.14),'#d8d2c0',0,1.62,.34],...noInk([...both(s=>[[ball(.085).scale(1.2,1,.6),'#1a0a10',s*.125,1.86,.42],[ball(.05),'#ff5a2e',s*.125,1.86,.48],[box(.2,.06,.08),'#1d1a26',s*.14,1.97,.42,0,0,s*.4]]),[cone(.04,.09,3),'#1a0a10',0,1.75,.44],...[-.08,-.03,.03,.08].map(x=>[box(.02,.11,.03),'#1a0a10',x,1.61,.42])]),
  [cyl(.38,.36,.13,14),GOLD_C,0,2.08,.05],...[-.2,0,.2].map(x=>[cone(.06,.24,5),GOLD_C,x,2.24,.34-Math.abs(x)*.5]),...noInk([[ball(.05),'#ff3a2e',0,2.1,.43]]),
  ...both(s=>[limb('#14111a',s*.28,2.08,.04,s*.68,2.2,-.04,.14,.115),limb('#14111a',s*.68,2.2,-.04,s*.86,2.62,-.02,.115,.075),limb('#8a1a24',s*.86,2.62,-.02,s*.66,3.06,.1,.075,.012),limb('#14111a',s*.16,2.14,-.08,s*.3,2.56,-.22,.09,.06),limb('#8a1a24',s*.3,2.56,-.22,s*.24,2.92,-.18,.06,.01)])]),
 leg:sculpt([limb('#2b2636',0,.1,0,0,-.14,0,.18,.15),[box(.3,.18,.42),'#14111a',0,-.24,.07],[cone(.07,.2,5),GOLD_C,0,-.22,.34,Math.PI/2]]),
 arm:sculpt([...sword({w:.44,len:1.95,t:.16,a:'#3a3446',b:'#221e2c',top:1.1,guard:GOLD_C,gw:.84,grip:'#3a0c18',hand:'#2b2636'}),...noInk([[box(.09,1.4,.19),'#ff5a2e',0,1],[box(.04,1.2,.21),'#ffd65a',0,.95]]),...both(s=>[[cone(.07,.3,5),BONE,s*.48,.3,0,0,0,-s*.5],[cone(.08,.3,4),'#3a3446',s*.24,1.5,0,0,0,-s*1]]),[ball(.1),'#ff3a2e',0,.2,.09]])
}));
// 해골 골렘: 수많은 뼈를 뭉쳐 만든 거인. 가슴의 푸른 혼불, 어깨에 박힌 해골들, 척추로 만든 곤봉
unitParts.bonegolem=COL.map(c=>{const skull=(x,y,z,r,col=BONE)=>[[ball(r),col,x,y,z],[box(r*1.1,r*.6,r*.8),col,x,y-r*.75,z+r*.35],...noInk(both(s=>[[ball(r*.28),'#1f3a2e',x+s*r*.4,y+r*.05,z+r*.84],[ball(r*.13),'#7dffb0',x+s*r*.4,y+r*.05,z+r*1.06]]))];return{
 body:sculpt([[ball(.4).scale(1.1,.8,.9),'#cfc8b2',0,.56],limb('#b8b098',0,.5,-.1,0,1.5,-.16,.17,.2,8),...[.78,.96,1.14,1.32].flatMap((y,i)=>both(s=>[limb(BONE,0,y+.06,-.3,s*(.5+i*.04),y+.05,.02,.07,.07,7),limb(BONE,s*(.5+i*.04),y+.05,.02,s*.12,y-.03,.48,.07,.05,7)])),
  ...noInk([[ball(.24),'#3fe08a',0,1.04,.1],[ball(.14),'#d9ffe8',0,1.06,.24]]),[box(.42,.44,.07),c,0,.42,.42,-.1],...belt(.44,.62,'#5a4a38',BONE),...skull(.62,1.5,.02,.27),...skull(-.6,1.48,0,.23,'#ddd6c0'),...skull(.36,1.78,-.16,.17,'#ddd6c0'),
  limb('#ddd6c0',.7,1.34,.04,.94,.92,.16,.12,.1,7),[ball(.15),BONE,.94,.9,.16],limb(BONE,.94,.9,.16,.88,.42,.36,.11,.14,7),...[-.12,0,.12].map(x=>[cone(.055,.26,5),BONE,.88+x,.24,.44,2.8]),
  ...skull(0,1.92,.16,.36),[box(.4,.1,.3),'#cfc8b2',0,1.52,.34],...both(s=>[limb('#a89f86',s*.28,2.1,.08,s*.56,2.3,0,.1,.07,7),limb(BONE,s*.56,2.3,0,s*.6,2.6,.1,.07,.012,7)]),...[0,1,2,3].map(i=>[cone(.07,.26,5),BONE,0,1.72-i*.24,-.44,-1.1])]),
 leg:sculpt([limb(BONE,0,.14,0,0,-.12,0,.1,.09,7),[ball(.13),'#ddd6c0',0,0,.02],[box(.26,.14,.38),'#cfc8b2',0,-.26,.07],...[-.08,.08].map(x=>[cone(.045,.14,5),BONE,x,-.28,.3,Math.PI/2])]),
 arm:sculpt([[ball(.17),BONE],...[0,1,2,3,4].map(i=>[cyl(.13+i*.02,.11+i*.02,.17,7),i%2?'#cfc8b2':BONE,0,.2+i*.2]),...[1,2,3,4].flatMap(i=>both(s=>[[cone(.05,.2,5),'#ddd6c0',s*(.19+i*.02),.18+i*.2,0,0,0,-s*1.4]])),[ball(.25),BONE,0,1.28],...both(s=>[[cone(.07,.26,5),BONE,s*.28,1.34,0,0,0,-s*1.2]]),[cone(.08,.3,5),BONE,0,1.58]])
}});
Object.assign(GOLEM_SIZE,{beris:1.5,asmodeus:1.75,bonegolem:1.65});Object.assign(HEAD,{beris:3.9,asmodeus:5.3,bonegolem:4.3});for(const k of['beris','asmodeus','bonegolem'])TILT.add(k);
// 부정한 흉물: 살점이 뭉쳐 부풀어 오른 덩어리. 곳곳의 눈, 세로로 찢어진 입, 꿈틀거리는 촉수들
const horrorFlesh=sculpt([[ball(.72).scale(1.1,.85,1),'#6a5a3a',0,.72],[ball(.46),'#7d6a44',.46,1,.1],[ball(.4),'#5c6a30',-.48,.94,-.1],[ball(.38),'#7a3a3a',.06,1.28,-.14],[ball(.3),'#5c6a30',.4,.46,.42],[ball(.34),'#7a3a3a',-.44,.46,.34],
 [ball(.4).scale(.6,1,.5),'#2a0c12',0,.72,.56],...both(s=>[0,1,2,3].map(i=>[cone(.05,.2,5),BONE,s*.2,.48+i*.16,.72,0,0,s*1.5])),...noInk([[.44,1.12,.5,.13],[-.5,1.06,.26,.1],[.1,1.42,.2,.15],[-.2,1.18,.42,.08],[.66,.84,.4,.08],[-.34,.56,.66,.07]].flatMap(([x,y,z,r])=>[[ball(r),'#f2ecc0',x,y,z],[ball(r*.5),'#a8d020',x,y+.01,z+r*.7],[ball(r*.24),'#1a1408',x,y+.01,z+r*1.05]])),
 ...[0,1,2,3,4].map(i=>[cone(.07,.3,5),BONE,Math.sin(i*1.3+2)*.5,1.24+i%2*.16,-.3-i%3*.12,-.7,0,Math.sin(i)*.6])]),horrorLimb=sculpt([limb('#7d6a44',0,0,0,0,.5,.1,.17,.13,7),limb('#6a5a3a',0,.5,.1,0,.86,.4,.13,.07,7),limb(BONE,0,.86,.4,0,.98,.72,.07,.01,6),[ball(.07),'#a8d020',0,.5,.2]]);
function makeHorror(){
 const g=new T.Group(),core=horrorFlesh.clone(),arms=[...Array(7)].map((_,i)=>{const a=i*TAU/7+.3,o=horrorLimb.clone(),h=new T.Group();o.scale.setScalar(.8+i%3*.16);h.position.set(Math.sin(a)*.56,.34,Math.cos(a)*.56);h.rotation.y=a;h.add(o);g.add(h);return o});
 g.add(core);g.userData={core,arms};return g;
}
const horrorSize=()=>unitSize()*1.7;
function drawHorrors(now,vis,bars){
 for(const h of S.horrors){if(!vis(h))continue;
  const m=model(h,makeHorror,h.x,h.y),u=m.userData,beat=Math.sin(now*.35),hit=Math.max(0,h.cd-SPELLS.defile.beast.cd+.35)/.35;m.scale.setScalar(horrorSize());faceTo(m,h.x,h.y,h.face.x,h.face.y);
  u.core.scale.set(1+beat*.05+hit*.16,1-beat*.05-hit*.12,1+beat*.05+hit*.22);u.core.position.y=h.move?Math.abs(Math.sin(now*.6))*.14:0;u.arms.forEach((o,i)=>{o.rotation.x=.35+Math.sin(now*(h.move?.7:.3)+i*1.9)*(h.move?.5:.25)+(i%7===0||i===1||i===6?hit*1.1:0);o.rotation.z=Math.sin(now*.25+i*2.3)*.3});
  flinch(h,m);if(h.home)ring(h.home.x,h.home.y,SPELLS.defile.beast.roam,'#b0e04a88','#4a6a1a1c');ring(h.x,h.y,h.r+8+beat*2,'#d8ff6a','#7a2a3a66');if(h.flame>0)ring(h.x,h.y,h.r+6,'#ff9d2e','#ff7a2e44');bars.push([h,2.3*horrorSize(),40*(WIDE?.8:1)]);
 }
}
// ---- 늘 보이는 것 ----
// 피의 제단의 의식: 안쪽으로 차오르는 핏빛 원. 저주받은 유닛: 차오르는 고름빛 고리와 달라붙는 촉수. 제물 의식과 저주는 남은 시간을 보여 줌
function drawInfernal(now,vis){
 for(const P of S.p)for(const t of P.towers){if(t.side&&!vis(t)||t.hp<=0||t.lane===null)continue;
  const r=BUILDINGS[t.kind].rite;if(r&&t.rite>0){const k=clamp01(1-t.rite/r.wait);setFxPx(t);g.save();ring(t.x,t.y,46,'#ff4a5a66','#5a0a1633');arcRing(t.x,t.y,46,k,'#ff3a50',5);fade(.5+k*.4);sigil(t.x,t.y,42,5,2,now*.02*(1+k),'#ff5a6a',1.6+k*1.6);
   for(let i=0;i<10;i++){const q=(now*(.025+.03*k)+i/10)%1,a=i*2.4+q*3,d=44*(1-q);fade(Math.sin(q*Math.PI));glow(up(t.x+Math.cos(a)*d,t.y+Math.sin(a)*d,6+q*50),6+k*4,'255,40,64',1)}g.restore()}
  if(BUILDINGS[t.kind].throne&&!t.build){setFxPx(t);g.save();const beat=.5+.3*Math.sin(now*.12);fade(beat);glow(scr(t.x,t.y,2.66*buildingSize(t.kind)),15,t.kin||isGuest()&&t.bonded?'255,90,40':'200,40,70',.9);g.restore()}}
 for(const u of S.units)if(u.defile>0&&(!u.side||vis(u))){const k=clamp01(1-u.defile/SPELLS.defile.time);setFxPx(u);g.save();ring(u.x,u.y,u.r+12,'#b0e04a66','#3a4a1055');arcRing(u.x,u.y,u.r+12,k,'#c8ff4a',4);
   for(let i=0;i<7;i++){const a=i*TAU/7+now*.03;fade(.6+k*.4);tentacle(u.x+Math.cos(a)*(u.r+9),u.y+Math.sin(a)*(u.r+9),u.x+Math.cos(a+.7)*u.r*.4,u.y+Math.sin(a+.7)*u.r*.4,18+k*32,8+k*6,now*.25+i*2,i%2?'#5c6a30':'#6a2a3a')}
   g.restore()}
}
// 땅 위의 원을 k(0~1)만큼만 그림
function arcRing(x,y,r,k,col,w){if(k<=0)return;const n=Math.max(2,Math.ceil(40*k));g.strokeStyle=col;g.lineWidth=Math.max(2,w*fxPx);g.lineCap='round';g.beginPath();for(let i=0;i<=n;i++){const a=-Math.PI/2+TAU*k*i/n,p=scr(x+Math.cos(a)*r,y+Math.sin(a)*r,.14);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}
function labelInfernal(label,vis){
 for(const P of S.p)for(const t of P.towers){if(t.side&&!vis(t)||t.hp<=0||t.lane===null)continue;const y=3.2*buildingSize(t.kind);
  if(t.rite>0)label(t,y,`베리스 ${Math.ceil(t.rite)}초`);}
 for(const u of S.units)if(u.defile>0&&(!u.side||vis(u)))label(u,headOf(u)*1.25,`흉물 ${Math.ceil(u.defile)}초`);
 for(const h of S.horrors)if(vis(h))label(h,2.7*horrorSize(),'부정한 흉물');
}
// 마왕과 베리스의 목숨이 이어진 건물을 잇는 줄. 내 것만
function drawBonds(now){for(const u of S.units)if(u.bond&&!u.side&&u.hp>0){const t=u.bond;for(let i=0;i<9;i++){const q=(i/9+now*.006)%1;setFxPx(u);g.save();fade(Math.sin(q*Math.PI)*.5);glow(up(t.x+(u.x-t.x)*q,t.y+(u.y-t.y)*q,4),5,'255,60,70',1);g.restore()}}}

// ---- 이펙트 ----
// ---- 제물이 바쳐지는 몸짓 ----
// k(이펙트의 진행)를 차례가 늦은 만큼 밀어 0~1로. 앞의 .25: 붙들려 떠오름, .75까지: 끌려감, .9까지: 제단 위에 매달림, 끝: 떨어져 삼켜짐
const offerK=(f,k)=>clamp01((k-(+f.wait||0))/.7),offerTop=f=>f.how=='castle'?(WIDE?66:130):f.how=='blood'?(WIDE?26:52):f.how=='maw'?20:(WIDE?18:36);
function offerAt(f,q){
 const ground=f.how=='maw',up0=clamp01(q/.25),go=clamp01((q-.22)/.53),e=go*go*(3-2*go),end=clamp01((q-.88)/.12),top=offerTop(f),hang=ground?6:top+(f.how=='castle'?74:58),lift=f.how=='castle'?22:30;
 if(f.how=='blade'){const a=easeOut(up0*1.2),b=clamp01((q-.42)/.58);return{x:f.x,y:f.y,h:34*a+60*b*b,s:1-b**2.2*.95,lean:-.55*a+.35*Math.sin(clamp01((q-.3)*5)*Math.PI),turn:b*b*5,shake:q>.28&&q<.42?1:0}}
 return{x:f.x+(f.tx-f.x)*e,y:f.y+(f.ty-f.y)*e,h:(ground?4:lift)*easeOut(up0)*(1-e)+(hang+Math.sin(go*Math.PI)*(ground?0:30))*e-(hang-top)*end*end,s:1-end**1.5*.92-(ground?e*.25:0),lean:f.how=='castle'?Math.sin(go*Math.PI)*.35:-(ground?1.1:1.45)*e,turn:f.how=='castle'?e*2.4+end*3:end*4,shake:q<.25||q>.75&&q<.9?1:0};
}
function drawOfferings(vis){
 for(const f of S.fx){
  if(f.rite=='offered'){
   if(f.side&&!vis(f)&&!vis({x:f.tx,y:f.ty}))continue;const B=f.how=='castle';if(!has(B?BUILDINGS:UNITS,f.kind))continue;
   const k=clamp01(fxAge(f)/f.full),q=offerK(f,k);if(q>=1)continue;const st=offerAt(f,q),m=model('offered'+f.id,()=>make(f.kind,f.side?1:0),st.x,st.y),j=st.shake*.05,t=f.life*60;
   if(B)m.scale.setScalar(buildingSize(f.kind));else sizeUnit(m,f.kind,f.side?1:0);m.scale.multiplyScalar(Math.max(.02,st.s));
   m.position.x+=Math.sin(t)*j;m.position.z+=Math.cos(t*1.3)*j;m.position.y=.1+st.h/50;if(f.how!='blade'&&!B)faceTo(m,f.x,f.y,f.tx,f.ty+.01);m.rotation.order='YXZ';m.rotation.y+=st.turn;m.rotation.x=st.lean;
   const{l,r,arm,body}=m.userData;if(!B&&arm){const w=Math.sin(t*.35);arm.rotation.x=-.6-.5*w*(q<.9);arm.rotation.z=.9;if(l)l.rotation.x=.5*w;if(r)r.rotation.x=-.5*w;if(body)body.rotation.x=-.12} // 발버둥
   if(!B)continue;
  }
  // 바치는 곳이 제물을 삼키며 부풀었다 가라앉음
  if(f.rite=='offered'&&f.how!='blade'||f.rite=='berisrise'||f.rite=='lordrise'||f.rite=='golemrise'){
   if(f.rite!='offered'){const u=f.on&&S.units.find(u=>u.id===f.on),m=u&&(meshes.get(u)||meshes.get(u.id));if(m){const e=easeOut(clamp01(fxAge(f)/f.full)*1.9);m.position.y-=(1-e)*3.4*unitSize();m.rotation.x=(1-e)*.3}continue} // 땅속에서 솟아오름
  }
 }
 for(const P of S.p)for(const t of P.towers){if(!BUILDINGS[t.kind].rite&&!BUILDINGS[t.kind].throne&&!BUILDINGS[t.kind].offer)continue;const m=meshes.get(t);if(!m)continue;let g=0;
  for(const f of S.fx)if(f.rite=='offered'&&f.how!='blade'&&f.tx===t.x&&f.ty===t.y){const q=(clamp01(fxAge(f)/f.full)-(+f.wait||0))/.7;if(q>.9&&q<1.3)g+=Math.sin((q-.9)/.4*Math.PI*3)*(1.3-q)*(f.how=='castle'?.5:.28)}
  if(g){g=Math.max(-.2,Math.min(.2,g));m.scale.x*=1+g;m.scale.z*=1+g;m.scale.y*=1-g*.8}}
}
const burstBits=(f,k,n,r,h,cols,s=5)=>{for(let i=0;i<n;i++){const a=i*2.4,d=r*easeOut(k*1.5)*(.45+i%5*.14),t=clamp01(k*1.3);chip(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h*Math.sin(t*Math.PI)*(.5+i%4*.2)),s*(1-k*.5)*(.7+i%3*.3),a+k*9,cols[i%cols.length])}};
const column=(f,k,rgb,w,h)=>{pillar(f.x,f.y,w*(1-k*.6),h*easeOut(k*3),rgb,.9);glow(up(f.x,f.y,12),w*3*(1-k*.5),rgb,.8)};
Object.assign(SKILL_FX,{
 // 마왕의 멸망의 참격: 초승달 검기가 땅을 가르며 나아가고, 뒤따라 갈라진 틈에서 지옥불이 솟음
 hellcleave(f,k){
  const dx=f.tx-f.x,dy=f.ty-f.y,L=Math.hypot(dx,dy)||1,x=dx/L,y=dy/L,w=f.half,at=(d,s,h=0)=>up(f.x+x*d-y*s,f.y+y*d+x*s,h),e=clamp01(k*3.4),out=clamp01((1-k)*1.7),front=L*easeOut(e);
  fade(out);path([at(0,-w*.35),at(front*.5,-w),at(front,0),at(front*.5,w),at(0,w*.35)],'#3a060aa0');
  const crack=(s,col,lw)=>taper([...Array(13)].map((_,i)=>at(front*i/12,s*Math.sin(i/12*2.6)+(i%2?1:-1)*(3+wob(i,s)*7)*(i<12))),t=>lw*1.7*Math.sin(t*2.7+.25),col);
  crack(0,'#1a0408',17);crack(0,'#ff4a1e',10);crack(0,'#ffe08a',4);crack(-w*.55,'#ff5a2e',3.5);crack(w*.55,'#ff5a2e',3.5);
  for(let i=0;i<14;i++){const d=L*(i+.5)/14,q=clamp01((k-d/L*.28)*2.2);if(q<=0||q>=1)continue;const s=(wob(i,3)-.5)*w*.9,h=(34+wob(i,5)*44)*Math.sin(q*Math.PI),p=at(d,s),t=at(d,s,h);fade(out*(1-q*.4));const r=(9+wob(i,7)*7)*fxPx;for(const[m,c]of[[1,'#c01c10'],[.66,'#ff6a1e'],[.34,'#ffe08a']]){g.fillStyle=c;g.beginPath();g.moveTo(p.x-r*m,p.y);g.quadraticCurveTo(p.x-r*m,p.y-(p.y-t.y)*.5*m,p.x+Math.sin(k*30+i)*r*.4,p.y-(p.y-t.y)*m);g.quadraticCurveTo(p.x+r*m,p.y-(p.y-t.y)*.5*m,p.x+r*m,p.y);g.fill()}glow(t,8,'255,150,60',.7)}
  if(e<1){fade(1);const R=w*1.5,arc=(r,o)=>[...Array(11)].map((_,i)=>{const a=(i/10-.5)*2.3;return at(front-R*.5+Math.cos(a)*r+o,Math.sin(a)*R,24)});path([...arc(R*.62,0),...arc(R*.3,0).reverse()],'#ff5a2edd','#ffe9b0',2.5);glow(at(front,0,24),w*1.3,'255,110,40',.9)}
  if(k<.22){fade(1-k*4.5);glow(up(f.x,f.y,30),80,'255,80,40',.9);ring(f.x,f.y,60*easeOut(k*5),'#ffb03a','#ff3a1e44')}
  for(let i=0;i<16;i++){const q=clamp01(k*1.5-i*.02),d=L*wob(i,11)*Math.min(1,e*1.2);if(!q)continue;fade((1-q)*1.5);chip(at(d,(wob(i,13)-.5)*w*2.4,Math.sin(q*Math.PI)*(30+wob(i,17)*40)),4+wob(i,19)*4,i+k*8,i%3?'#3a3040':'#ff7a2e')}
 },
 // 베리스의 선혈의 향연: 피 웅덩이가 번지고, 둘레에서 솟은 핏빛 송곳니들이 거대한 아가리처럼 가운데로 닫힌 뒤, 삼킨 피가 머리 위에 덩어리로 뭉쳐 두근거림
 bloodfeast(f,k){
  const out=clamp01((1-k)*2),open=easeOut(k*5),bite=clamp01((k-.2)/.13)**2,sink=clamp01((k-.4)/.16),snap=clamp01((k-.33)/.3),n=14;
  fade(out*.92);puddle(f.x,f.y,f.r*1.02*open*(1-sink*.55),f.r,'#4a0410e0','#ff3a50','#8a0a1e99');
  const teeth=back=>{for(let i=0;i<n;i++){const a=i*TAU/n;if((Math.sin(a)<0)!==back)continue;const big=i%2?1:.7,h=(74-14*bite)*big*easeOut(k*6-i%3*.1)*(1-sink);fade(out);fang(f,a,f.r*(.98-.1*(i%2)),h,f.r*(.16+.3*bite)*big,32*big,['#9a0c22','#ff9aa0','#2a0208'])}};
  teeth(true);if(snap>0&&snap<1){fade((1-snap)*1.6);ring(f.x,f.y,f.r*(.3+.9*easeOut(snap)),'#ffb0b6','#ff2a4433');splash(f.x,f.y,14,f.r*.62,64,snap,11,['#8a0a1e','#e0142c'])}teeth(false);
  for(let i=0;i<14;i++){const t=clamp01((k-.3)*2-i%7*.07);if(t<=0||t>=1)continue;const a=i*2.4,d=f.r*(.55+wob(i,3)*.4);fade(1);gout(q=>{const e=q*q,b=a+e*1.5;return up(f.x+Math.cos(b)*d*(1-e),f.y+Math.sin(b)*d*(1-e),8+Math.sin(q*Math.PI)*34+e*36)},t,.3,11+wob(i,6)*6)}
  const b=clamp01((k-.5)/.5);if(b>0){const beat=Math.abs(Math.sin(b*Math.PI*2.5)),p=up(f.x,f.y,48),s=(13+9*beat)*fxPx;fade((1-b)*2);glow(p,42+beat*34,'255,30,60',.9);
   const orb=(m,o=0)=>[...Array(30)].map((_,i)=>{const a=i*TAU/30,d=s*m*(1+.1*Math.sin(a*4+k*24)+.07*Math.sin(a*7-k*31));return{x:p.x+Math.cos(a)*d-s*o,y:p.y+Math.sin(a)*d-s*o}});path(orb(1),'#9a0820','#2a0208',2.4);path(orb(.76,.06),'#e0142c');path(orb(.26,.34),'#ffb0b6')} // 삼킨 피가 뭉쳐 두근거리는 덩어리
 }
});
// 바닥에 번지는 웅덩이: 가장자리가 울퉁불퉁한 면. 안쪽에 밝은 번들거림
const puddle=(x,y,r,seed,col,line,shine)=>{const at=(m,o=0)=>[...Array(56)].map((_,i)=>{const a=i*TAU/56,d=r*m*(.88+.07*Math.sin(a*3+seed)+.06*Math.sin(a*5+seed*2.3)+.04*Math.sin(a*8+seed));return scr(x+Math.cos(a)*d+o,y+Math.sin(a)*d+o,.07)});path(at(1),col,line,2);if(shine)path(at(.55,-r*.12),shine)};
// 땅에서 솟아 가운데로 휘는 송곳니. lean: 안쪽으로 기우는 거리
const fang=(f,a,R,h,lean,w,cols)=>{if(h<2)return;const pts=[0,.25,.5,.75,1].map(t=>{const d=R-lean*t*t;return up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,h*Math.sin(t*1.35)/Math.sin(1.35))});taper(pts,t=>w*(1-t)**.8+.5,cols[0],cols[2],1.4);taper(pts.map(p=>({x:p.x-w*.16*fxPx,y:p.y})),t=>w*.34*(1-t),cols[1])};
// 끝이 말리는 굵은 촉수: (x,y)의 땅에서 나와 (tx,ty)의 높이 h로
const tentacle=(x,y,tx,ty,h,w,t,col,tip='#c8ff4a')=>{const pts=[...Array(9)].map((_,i)=>{const q=i/8,s=Math.sin(q*5+t)*6*q;return up(x+(tx-x)*q*q+s,y+(ty-y)*q*q-s,h*Math.sin(q*1.9)/Math.sin(1.57))});taper(pts,q=>w*(1-q)**.7+1.2,col,'#1d1416',1.2);for(const i of[2,4,6])dot(pts[i],w*(1-i/8)*.24,tip)};
// 뚝뚝 흐르는 핏방울: 앞이 둥글고 뒤로 길게 늘어짐. at(t)는 지나는 자리
const gout=(at,t,len,w,cols=['#8a0a1e','#e0142c','#ff8a92'])=>{const pts=[0,.25,.5,.75,1].map(q=>at(clamp01(t-len*(1-q))));taper(pts,q=>w*q**1.3,cols[0]);taper(pts,q=>w*.7*q**1.6,cols[1]);dot(pts[4],w*.5,cols[1]);const p=pts[4];dot({x:p.x-w*.15*fxPx,y:p.y-w*.18*fxPx},w*.16,cols[2])};
// 왕관 모양으로 튀는 물보라. cols는 핏물이나 불길
const splash=(x,y,h0,r,h,k,n,cols)=>{if(k<=0||k>=1)return;const o=easeOut(k*1.6),v=Math.sin(clamp01(k*1.15)*Math.PI);for(let i=0;i<n;i++){const a=i*TAU/n+.3,m=.75+wob(i,4)*.5,pts=[0,.35,.7,1].map(t=>up(x+Math.cos(a)*r*(.35+t*.65*o),y+Math.sin(a)*r*(.35+t*.65*o),h0+h*v*m*Math.sin(t*1.6)));taper(pts,t=>r*.42*(1-t)*(1-k*.5)+1,i%2?cols[0]:cols[1]);if(i%2)dot(up(x+Math.cos(a)*r*(.5+o*1.1),y+Math.sin(a)*r*(.5+o*1.1),h0+h*1.35*m*v),3.2*(1-k*.4),cols[1])}};
const soulRise=(f,k,rgb)=>{fade((1-k)*1.6);ring(f.x,f.y,f.r*easeOut(k*2),`rgb(${rgb})`,`rgba(${rgb},.2)`)};
Object.assign(RITE_FX,{
 bloodrite(f,k){soulRise(f,k,'255,60,80');sigil(f.x,f.y,f.r*.95*easeOut(k*2.4),5,2,k*2,'#ff3a50',2.6);const q=clamp01((k-.35)/.65);if(q>0){fade((1-q)*2);pillar(f.x,f.y,20*(1-q*.6),150*easeOut(q*3),'230,20,48',.85);splash(f.x,f.y,48,f.r*.8,60,q,12,['#8a0a1e','#e0142c'])}},
 // 적에게서 뜯겨 나온 피가 베리스에게 빨려 감
 bloodpull(f,k){const L=Math.hypot(f.tx-f.x,f.ty-f.y)||1,nx=-(f.ty-f.y)/L,ny=(f.tx-f.x)/L;splash(f.x,f.y,14,24,34,clamp01(k*2.2),7,['#8a0a1e','#e0142c']);
  for(let i=0;i<4;i++){const t=clamp01(k*1.5-.12-i*.11);if(t<=0||t>=1)continue;const s=(i-1.5)*22;fade(1);gout(q=>{const e=q**1.6,w=Math.sin(q*Math.PI)*s;return up(f.x+(f.tx-f.x)*e+nx*w,f.y+(f.ty-f.y)*e+ny*w,16+Math.sin(q*Math.PI)*(26+i*7)+e*20)},t,.34,13-i*1.5)}},
 // 제물 하나가 바쳐지는 장면의 빛과 피. 몸은 drawOfferings가 모형으로 움직임
 offered(f,k){const q=offerK(f,k),st=offerAt(f,q),B=f.how=='castle',fire=f.how=='castle'||f.how=='maw',cols=fire?['#8a1a10','#ff7a2e']:['#8a0a1e','#e0142c'];if(q<=0)return;
  const seize=clamp01(q/.25);if(q<.5){fade((1-q*2)*1.8);puddle(f.x,f.y,(f.r+16)*easeOut(seize*1.5),f.id%7,fire?'#2a0c08cc':'#4a0410cc',cols[1]);for(let i=0;i<5;i++){const a=i*TAU/5+.4;fang(f,a,f.r+15,(B?54:44)*Math.sin(clamp01(q*2.2)*Math.PI),(f.r+6)*seize,11,[cols[0],fire?'#ffc08a':'#ff9aa0','#1a0206'])}} // 땅에서 솟아 붙드는 손톱
  if(B&&q>.15&&q<.95)for(let i=0;i<9;i++){const t=(q*3+wob(i,2))%1;fade((1-t)*1.3);chip(up(st.x+(wob(i,5)-.5)*46,st.y+(wob(i,8)-.5)*46,Math.max(0,st.h*(1-t))),5+i%3*2,i+t*7,i%3?'#8d929d':'#5a5266')} // 떨어지는 돌 조각
  if(f.how=='blade')return;
  if(q>.2&&q<1){fade(Math.min(1,(1-q)*6)*.8);glow(up(st.x,st.y,st.h+14),(B?58:34)*(1-(st.s<1?.5:0)),fire?'255,110,50':'255,40,64',.55);if(q>.3)for(let i=0;i<5;i++){const t=(q*4+i/5)%1;fade(1-t);dot(up(st.x+(wob(i,f.id%9)-.5)*26,st.y+(wob(i,3)-.5)*26,Math.max(0,st.h*(1-t))),3.4,cols[1])}}
  const e=clamp01((q-.9)/.1);if(e>0){const z={x:f.tx,y:f.ty};fade(1);glow(up(z.x,z.y,offerTop(f)),60*(1-e),fire?'255,150,70':'255,60,80',.95);splash(z.x,z.y,offerTop(f),B?46:30,B?60:46,e,B?12:9,cols)}},
 // 베리스의 출현: 피 웅덩이를 찢고 두 개의 거대한 손이 땅을 짚으며 올라옴 (몸이 솟는 것은 drawOfferings)
 berisrise(f,k){const o=easeOut(k*3),out=clamp01((1-k)*2);fade(out);puddle(f.x,f.y,f.r*1.2*o,3,'#4a0410e6','#ff3a50','#a0122a88');glow(up(f.x,f.y,10),70*(1-k),'230,30,56',.7);
  const grip=Math.sin(clamp01(k*1.25)*Math.PI);for(const s of[-1,1])for(let i=0;i<4;i++){const a=(s>0?0:Math.PI)+(i-1.5)*.34,d=f.r*.3,pts=[0,.3,.6,1].map(t=>up(f.x+s*26+Math.cos(a)*(d*.3+d*1.5*t),f.y+Math.sin(a)*(d*.3+d*1.5*t),grip*44*Math.sin(t*2.7+.3)));fade(out);taper(pts,t=>15*(1-t)+4,'#8f8a72','#2a0a10',1.6);taper(pts.slice(2),t=>8*(1-t)+.5,'#f4eedb','#2a0a10',1)}
  splash(f.x,f.y,6,f.r*.9,70,clamp01(k*1.5),12,['#8a0a1e','#e0142c']);burstBits(f,k,12,f.r,50,['#d0162e','#5a0a16'])},
 // 마왕의 강림: 땅이 갈라진 마법진에서 검붉은 기둥이 솟고, 뿔 모양의 불길이 벌어짐
 lordrise(f,k){fade((1-k)*1.7);const o=easeOut(k*2);ring(f.x,f.y,f.r*1.5*o,'#ff5a2e','#1a060a88');sigil(f.x,f.y,f.r*1.45*o,5,2,-k*1.4,'#ff6a3a',3.4);sigil(f.x,f.y,f.r*.9*o,7,3,k*2,'#ffb03a',2);column(f,k,'190,20,30',40,230);pillar(f.x,f.y,15*(1-k*.5),250*easeOut(k*3),'255,190,110',.8);
  const q=clamp01((k-.15)/.6);if(q>0)for(const s of[-1,1]){const b=up(f.x,f.y,60),w=fxPx*easeOut(q*2);fade((1-q)*1.8);path([{x:b.x+s*8*w,y:b.y},{x:b.x+s*52*w,y:b.y-22*w},{x:b.x+s*50*w,y:b.y-84*w},{x:b.x+s*34*w,y:b.y-34*w}],'#ff4a1ecc','#ffe08a',2)}
  burstBits(f,k,22,f.r*1.5,80,['#3a3040','#ff7a2e','#ffd65a'],6)},
 devoured(f,k){fade((1-k)*1.8);ring(f.x,f.y,f.r*(1-easeOut(k)*.6),'#ff7a5c','#2a060a88');burstBits(f,k,14,f.r,50,['#8d929d','#5a5266','#ff7a2e'],6);for(let i=0;i<14;i++){const t=clamp01(k*1.9-i*.06);if(t<=0||t>=1)continue;fade(1);glow(up(f.x+(f.tx-f.x)*t+Math.sin(t*7+i)*14*(1-t),f.y+(f.ty-f.y)*t,10+Math.sin(t*Math.PI)*60+t*30),9,i%3?'255,90,50':'255,210,120',.95)}},
 castlefall(f,k){fade((1-k)*1.7);ring(f.x,f.y,f.r*easeOut(k*2),'#ff8a5a','#1a101888');column(f,k,'120,40,60',34,130);burstBits(f,k,26,f.r*1.1,90,['#3b3346','#564a64','#2a2433','#ff6a2e'],9);for(let i=0;i<9;i++){const a=i*TAU/9;fade((1-k)*.6);dot(up(f.x+Math.cos(a)*f.r*easeOut(k)*.8,f.y+Math.sin(a)*f.r*easeOut(k)*.8,10+k*30),12+k*18,'#4a4352')}},
 unbound(f,k){fade((1-k)*2);ring(f.x,f.y,f.r*(1-k*.7),'#ff8a8a','#2a060a66');sigil(f.x,f.y,f.r*(1-k*.6),5,2,k*6,'#ff5a5a',2);column(f,k,'200,40,60',18,110);burstBits(f,k,12,f.r,60,['#8a0a1e','#ff8a8a'])},
 defile(f,k){fade((1-k)*1.9);ring(f.x,f.y,f.r*easeOut(k*2),'#c8ff4a','#3a4a1077');sigil(f.x,f.y,f.r*.9*easeOut(k*2),6,2,-k*3,'#b0e04a',2.2);column(f,k,'150,210,50',15,90);for(let i=0;i<14;i++){const t=clamp01(k*1.5-i*.03);fade((1-t)*1.4);dot(up(f.x+Math.cos(i*2.4)*f.r*.6*(1-t),f.y+Math.sin(i*2.4)*f.r*.6*(1-t),8+t*40),4+i%3*2,i%2?'#7a9a2a':'#7a2a3a')}},
 horrorrise(f,k){fade((1-k)*1.7);ring(f.x,f.y,f.r*easeOut(k*1.6),'#d8ff6a','#5a1a2a33');column(f,k,'170,210,60',34,120);glow(up(f.x,f.y,24),80*(1-k),'200,60,80',.9);burstBits({...f},k,26,f.r*.7,90,['#7a3a3a','#6a5a3a','#a8d020','#d0162e'],7);fade((1-k)*1.5);for(let i=0;i<8;i++){const a=i*TAU/8+.2,q=easeOut(k*2.5);tentacle(f.x+Math.cos(a)*16,f.y+Math.sin(a)*16,f.x+Math.cos(a+.3)*82*q,f.y+Math.sin(a+.3)*82*q,62*q,19*(1-k*.5),k*12+i*2,i%2?'#6a5a3a':'#7a3a3a','#f2ecc0')}splash(f.x,f.y,4,70,60,clamp01(k*1.6),12,['#4a5a1a','#a8d020']);},
 horrorend(f,k){fade((1-k)*1.8);ring(f.x,f.y,f.r*easeOut(k*2),'#b0e04a','#4a6a1a66');burstBits(f,k,20,f.r,50,['#7a3a3a','#6a5a3a','#a8d020'],7)},
 fuse(f,k){fade((1-k)*1.9);ring(f.x,f.y,f.r*easeOut(k*2),'#dfe8b8','#3a42204d');sigil(f.x,f.y,f.r*.96*easeOut(k*2),9,4,k*1.5,'#c9d6a0',2.4);for(let i=0;i<16;i++){const a=i*2.4,d=f.r*Math.sqrt((i+.5)/16),t=clamp01(k*1.5-i%4*.08);fade((1-t)*1.6);boneBit(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(t*Math.PI)*34),8,a+t*5)}},
 // 무덤마다 뼈와 혼불이 가운데로 날아감
 fusesoul(f,k){fade((1-k)*2.4);ring(f.x,f.y,20*(1-k*.6),'#dfe8b8','#3a422088');for(let i=0;i<4;i++){const t=clamp01(k*1.5-i*.1);if(t<=0||t>=1)continue;fade(1);const p=up(f.x+(f.tx-f.x)*t,f.y+(f.ty-f.y)*t,8+Math.sin(t*Math.PI)*(40+i*14));i%2?glow(p,9,'120,255,176',.95):boneBit(p,9,t*11+i)}},
 golemrise(f,k){fade((1-k)*1.8);ring(f.x,f.y,f.r*easeOut(k*2),'#eef4d0','#2a3a2077');column(f,k,'110,240,160',28,150);burstBits(f,k,10,f.r,70,['#ece7d8','#cfc8b2']);for(let i=0;i<18;i++){const t=clamp01(k*1.8-i*.025),a=i*2.4+t*4,d=f.r*1.3*(1-t);if(t<=0||t>=1)continue;fade(1);boneBit(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,10+t*50),9,a*2)}},
 // 뼈 파편: 맞은 자리에서 날카로운 뼛조각이 사방으로 튐
 bonechip(f,k){const e=easeOut(k*1.5);fade((1-k)*1.8);ring(f.x,f.y,f.r*e,'#f6f0dc');for(let i=0;i<9;i++){const a=i*TAU/9+wob(f.id||1)*6,d=f.r*e*(.8+i%3*.12);boneBit(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,18+Math.sin(k*Math.PI)*16),7,a+k*8)}},
 bonefall(f,k){fade((1-k)*1.9);ring(f.x,f.y,f.r*easeOut(k*2),'#ece7d8','#2a3a2055');for(let i=0;i<18;i++){const a=i*2.4,d=f.r*easeOut(k*1.6)*(.3+i%5*.16);boneBit(up(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.max(0,70*(1-k*1.6)*(.4+i%4*.2))),9,a+k*5)}glow(up(f.x,f.y,30+k*60),26*(1-k),'120,255,176',.9)}
});
function boneBit(p,s,rot){s*=fxPx;const x=Math.cos(rot)*s,y=Math.sin(rot)*s;for(const[c,w,r]of[['#6a6350',.62,.44],['#f4eedb',.36,.3]]){g.strokeStyle=g.fillStyle=c;g.lineWidth=Math.max(1,s*w);g.lineCap='round';g.beginPath();g.moveTo(p.x-x,p.y-y);g.lineTo(p.x+x,p.y+y);g.stroke();for(const q of[-1,1]){g.beginPath();g.arc(p.x+x*q,p.y+y*q,Math.max(.8,s*r),0,7);g.fill()}}}
WAIT_RGB.fuse='140,240,170';

// ---- 소리 ----
const growl=({tone,noise},f=90,dur=.9,vol=.24)=>{for(const k of[1,1.06])tone({f:f*k,to:f*.55*k,type:'sawtooth',dur,vol,rise:.08,cut:520,wobble:[11,14]});noise({f:420,to:140,dur:dur*.8,vol:vol*.7,rise:.05})};
const bones=({noise,tone},n,at=0)=>{for(let i=0;i<n;i++){noise({f:1700+i%3*600,pass:'bandpass',q:6,at:at+i*.06,dur:.06,vol:.26});tone({f:520+i%4*130,to:300,at:at+i*.06,dur:.05,vol:.1})}};
Object.assign(SKILL_SOUNDS,{
 hellcleave(s,r){const{tone,noise}=s;noise({f:600,to:4200,pass:'bandpass',q:2,dur:.16*r,vol:.34,rise:.08});tone({f:150,to:28,at:.1*r,dur:.8,vol:.55});noise({f:1100,to:90,at:.1*r,dur:.75*r,vol:.42});[740,1108].forEach(f=>tone({f,to:f*.6,at:.08*r,dur:.4,vol:.08}));noise({f:380,to:1500,at:.25*r,dur:.8*r,vol:.18,rise:.2})},
 bloodfeast(s,r){const{tone,noise}=s;noise({f:300,to:1700,pass:'bandpass',q:4,dur:.6*r,vol:.3,rise:.35});growl(s,72,1*r,.2);for(const at of[.42,.58,.86,1.02])tone({f:72,to:38,at:at*r,dur:.16,vol:.5})}
});
Object.assign(RITE_SOUNDS,{
 bloodrite(s,r){growl(s,80,1.1,.18);s.noise({f:500,to:1600,pass:'bandpass',q:4,dur:.7,vol:.24,rise:.3});s.tone({f:110,to:44,at:.5,dur:.9,vol:.4})},
 berisrise(s){growl(s,64,1.5,.3);s.tone({f:90,to:34,dur:.7,vol:.45});s.noise({f:700,to:120,dur:.6,vol:.28})},
 lordrise(s){const{tone,noise}=s;tone({f:58,to:30,dur:1.9,vol:.6});noise({f:900,to:70,dur:1.3,vol:.4});[110,131,165,220].forEach((f,i)=>tone({f,type:'sawtooth',at:.15+i*.1,dur:1.6,vol:.08,rise:.15,cut:900,wobble:[5,3]}));growl(s,55,1.6,.22)},
 offered(s,r,f){if(f.how=='castle'){s.noise({f:800,to:120,dur:.9,vol:.34});growl(s,70,1,.2);s.tone({f:70,to:30,at:1.5,dur:.5,vol:.5});s.noise({f:600,to:90,at:1.5,dur:.4,vol:.4});return}s.noise({f:300,to:1500,pass:'bandpass',q:4,dur:.9,vol:.2,rise:.4});s.tone({f:170,to:260,type:'sawtooth',dur:.9,vol:.07,cut:700,wobble:[7,14]});s.noise({f:900,to:150,at:1.5,dur:.35,vol:.3});s.tone({f:95,to:40,at:1.5,dur:.35,vol:.4})},
 bloodpull(s){s.noise({f:500,to:1900,pass:'bandpass',q:5,dur:.4,vol:.16,rise:.2})},
 devoured(s){s.noise({f:800,to:120,dur:.5,vol:.34});growl(s,70,.8,.2)},
 castlefall(s){for(let i=0;i<4;i++)s.noise({f:700-i*90,to:90,at:i*.14,dur:.45,vol:.36});s.tone({f:80,to:26,dur:1.1,vol:.5})},
 unbound(s){s.tone({f:420,to:60,type:'sawtooth',dur:.8,vol:.16,cut:900});s.noise({f:1400,to:200,dur:.6,vol:.22})},
 defile(s){growl(s,120,.9,.2);s.noise({f:260,to:900,pass:'bandpass',q:7,dur:.8,vol:.26,rise:.2})},
 horrorrise(s){growl(s,58,1.7,.34);growl(s,97,1.2,.16);s.noise({f:1200,to:140,dur:.7,vol:.36})},
 horrorend(s){s.noise({f:900,to:90,dur:.7,vol:.34});growl(s,80,.7,.18)},
 fuse(s){bones(s,8);s.tone({f:196,to:147,type:'triangle',dur:1.2,vol:.18,rise:.2,wobble:[4,3]})},
 golemrise(s){bones(s,12);s.tone({f:88,to:36,at:.5,dur:.9,vol:.48});s.noise({f:800,to:110,at:.5,dur:.6,vol:.3})},
 bonechip(s){bones(s,2)},
 bonefall(s){bones(s,10);s.noise({f:500,to:120,dur:.5,vol:.24})}
});
