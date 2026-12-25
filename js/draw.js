if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 매 프레임: 게임 객체와 3D 모델 맞추기
const meshes=new Map();let seen,dragMesh=null,dragType=null;
function model(key,make,x,y){let m=meshes.get(key);if(!m){m=make();meshes.set(key,m);scene.add(m)}seen.add(key);m.position.set((x-HALF)/50,.1,(y-HALF)/50);return m}
const faceTo=(m,fx,fy,tx,ty)=>{m.rotation.y=Math.atan2(tx-fx,ty-fy)};
const ghosts=new WeakMap();
const headOf=u=>(HEAD[u.kind]-(UNITS[u.kind].air&&u.net>0?AIR_H:0))*unitSize(); // 체력 막대 높이
function text(t,x,y,size=12,col='#fff'){if(WIDE)size*=1.35;g.fillStyle=col;g.font='bold '+size+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
function circle(c,x,y,r){const n=WIDE?72:24;c.beginPath();for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,p=scr(x+Math.cos(a)*r,y+Math.sin(a)*r,.15);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}}
function ring(x,y,r,stroke,fill){circle(g,x,y,r);
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2.5;g.stroke()}}
function hpbar(o,h,w){const p=scr(o.x,o.y,h),k=mk,t=WIDE?7:4;w*=k;g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y,w,t);
 const sh=o.shield>0?o.shield:0,all=Math.max(o.max,o.hp+sh),a=w*Math.max(0,o.hp/all);g.fillStyle=o.neutral?'#c58bff':COL[o.side];g.fillRect(p.x-w/2,p.y,a,t);
 if(sh){g.fillStyle='#e8f6ff';g.fillRect(p.x-w/2+a,p.y,w*sh/all,t)}} // 방어막은 체력 뒤에 흰색으로 이어 붙임
// 휠윈드: 닿는 범위와, 유닛을 따라다니며 도는 칼바람 세 줄기 (꼬리로 갈수록 가늘고 흐려짐)
function drawWhirl(u,now){
 const R=u.r+SPELLS.whirl.reach,turn=paused?0:now*1.4,s=WIDE?1:.5;ring(u.x,u.y,R,SPELLS.whirl.line+'99',SPELLS.whirl.fill);g.lineCap='round';
 for(const[d,col,w]of[[.92,'#ffffff',9],[.66,'#ffd27a',7],[.4,'#dfe6ee',5]])for(let i=0;i<3;i++)for(let k=0;k<8;k++){
  const a=turn*(1.3-d*.4)+i*2.09-k*.16,p=scr(u.x+Math.cos(a)*R*d,u.y+Math.sin(a)*R*d,.5),q=scr(u.x+Math.cos(a-.16)*R*d,u.y+Math.sin(a-.16)*R*d,.5);
  g.globalAlpha=.9*(1-k/8);g.strokeStyle=col;g.lineWidth=w*(1-k/9)*s;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
 g.globalAlpha=1;g.lineCap='butt';
}
// 안개: 지도를 어둡게 덮고 시야만큼 구멍을 냄
const fogCv=document.createElement('canvas'),fg=fogCv.getContext('2d');
function drawFog(list){
 if(fogCv.width!=cv.width||fogCv.height!=cv.height){fogCv.width=cv.width;fogCv.height=cv.height}
 const d=cv.width/VW;fg.setTransform(d,0,0,d,0,0);fg.clearRect(0,0,VW,VH);
 fg.globalCompositeOperation='source-over';fg.fillStyle='#0a101ca8';fg.beginPath();
 if(WIDE)fg.fillRect(0,0,VW,VH);else{
 [[-15,-15],[MAP+15,-15],[MAP+15,MAP+15],[-15,MAP+15]].forEach(([x,y],i)=>{const p=scr(x,y);i?fg.lineTo(p.x,p.y):fg.moveTo(p.x,p.y)});fg.fill()}
 fg.globalCompositeOperation='destination-out';fg.fillStyle='#000';
 for(const e of list){circle(fg,e.x,e.y,e.v);fg.fill()}
 g.drawImage(fogCv,0,0,VW,VH);
}
function draw(){
 const mine=eyes(0),vis=o=>seenBy(mine,o);
 seen=new Set();g.clearRect(0,0,VW,VH);drawFog(mine);
 const team=picks(),holding=drag||sel||(team.length?{type:team[0].kind}:null),now=performance.now()/90,low=laneOpen(2);
 const hb=holding&&BUILDINGS[holding.type];
 cells.forEach((c,l)=>c.visible=!!(hb&&!hb.wall)&&laneOpen(l));wallZones.forEach((z,l)=>z.visible=!!(hb&&hb.wall)&&laneOpen(l));lowZones.forEach(z=>z.visible=low);
 zoneMat[0].opacity=holding&&UNITS[holding.type]?.55:.3;
 // 길목 거점: 내가 알고 있는 주인의 색으로 표시
 POSTS.forEach((q,i)=>{const o=S.posts[i].known[0];postFlags[i].forEach((m,k)=>{m.visible=k==(o===null?0:o+1);m.scale.setScalar(WIDE?.7:1)});
  ring(q.x,q.y,34,o===null?'#e8ecf2':COL[o],o===null?'#ffffff22':COL[o]+'55')});
 // 내가 열어 둔 차원문: 거점에서 도는 보랏빛 소용돌이. 상대의 것은 알 수 없음
 for(const i of S.p[0].gates){const q=POSTS[i];ring(q.x,q.y,58,SPELLS.portal.line,SPELLS.portal.fill);g.strokeStyle='#f1eaff';g.lineWidth=WIDE?4:2;
  for(let a=0;a<3;a++){g.beginPath();for(let k=0;k<=12;k++){const w=a*2.09+k*.22-now*.25,d=56*(1-k/14),p=scr(q.x+Math.cos(w)*d,q.y+Math.sin(w)*d,.15);k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}}
 // 무효화 영역: 상대의 것은 내 주문이 막히므로 안개 속이어도 보이고, 테두리가 붉음
 for(const z of S.nulls){ring(z.x,z.y,z.r,z.side?'#ff8a8a':SPELLS.nullify.line,'#8fa3c840');for(let i=0;i<3;i++)ring(z.x,z.y,z.r*(1-(now*.02+i/3)%1),'#e4ecff66')}
 // 남아 있는 방진 범위
 for(const z of S.zones)if(!z.side||vis(z))ring(z.x,z.y,z.r,SPELLS.hold.line,'#c9d6ff30');
 // 성역
 for(const z of S.sanctums)if(!z.side||vis(z)){ring(z.x,z.y,z.r,SPELLS.sanctum.line,'#ffe08a30');ring(z.x,z.y,z.r*(.55+.1*Math.sin(now*.2)),'#fff3b088')}
 // 타천사의 지옥불 (불꽃은 아래에서 모델 위에 그림)
 for(const z of S.hells)if(!z.side||vis(z))if(!z.quake)ring(z.x,z.y,z.r,'#ff5a1e','#c0201866');
  else{ // 거대 골렘의 지진: 퍼지는 물결과 갈라진 땅
   ring(z.x,z.y,z.r,'#e8a95a','#8a5a3355');for(let i=0;i<2;i++)ring(z.x,z.y,z.r*((now*.06+i/2)%1),'#ffd27a99');
   g.strokeStyle='#3b2417';g.lineWidth=WIDE?4:2;g.lineJoin='round';
   for(let i=0;i<9;i++){g.beginPath();for(let k=0;k<=5;k++){const a=i*.698+(k%2?.13:-.13)*(1+i%3*.4),d=z.r*(.1+k*.17),p=scr(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d+Math.sin(now*3+i)*1.5,.1);k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke()}}
 // 위치 사수를 명령한 곳
 for(const o of S.orders)if(!o.side||vis(o)){ring(o.x,o.y,o.r,TACTICS.stand.line,'#ffd27a26');
  // 가운데의 깃발. PvP 참가자는 명령 객체를 매번 새로 받으므로 위치로 구분함
  const m=model('stand'+[o.side,o.x,o.y],()=>makeStandFlag(o.side),o.x,o.y);m.scale.setScalar(WIDE?.5:1);m.userData.cloth.rotation.y=paused?0:Math.sin(now*.35)*.3}
 const waits=[],bars=[],powers=[],marks=[],tags=[],tag=(u,side)=>{if(u.kind=='hero')tags.push([u,side])};
 for(let side=0;side<2;side++){
  const P=S.p[side];for(const n in HQ[side])HQ[side][n].visible=n==(P.nation||'kingdom');
  // 출격을 기다리는 유닛은 내 것만 그림. 상대의 것은 시야 안이어도 보이지 않음
  if(!side&&!(S.phase=='round'&&S.round<3&&S.turn>=10))for(const u of P.roster){if(u.lane===null||soleOut(side,u.kind))continue;
   const solid=S.phase=='prep';let k=ghosts.get(u);if(!k)ghosts.set(u,k=[{},{}]);
   const m=model(k[+solid],()=>make(u.kind,side,!solid),u.x,u.y),e=S.p[1-side].base;sizeUnit(m,u.kind,side);if(solid)tag(u,side);faceTo(m,u.x,u.y,e.x,e.y)}
  for(const t of P.towers){if(t.lane===null||side&&!vis(t))continue;const m=model(t,()=>make(t.kind,side),t.x,t.y),a=t.aim&&t.aim.hp>0?t.aim:S.p[1-side].base;
   m.scale.setScalar(buildingSize(t.kind));if(t.dir)faceWall(m,t.dir);
   if(m.userData.head)faceTo(m.userData.head,t.x,t.y,a.x,a.y);
   if(m.userData.club)m.userData.club.rotation.x=-.3+(S.phase=='round'?Math.max(0,t.cd-BUILDINGS[t.kind].cd+.4)/.4*2:0); // 수호상이 몽둥이를 내려침
   bars.push([t,2.3*buildingSize(t.kind),30*(WIDE?.7:1)])}
 }
 for(const u of S.units){
  if(u.side&&!vis(u))continue;
  const m=model(u,()=>make(u.kind,u.side,u.phantom&&!u.side),u.x,u.y),{l,r,arm,body,fly}=m.userData,f=u.face;sizeUnit(m,u.kind,u.side);tag(u,u.side);if(f)faceTo(m,u.x,u.y,f.x,f.y);
  if(UNITS[u.kind].air)fly.position.y=u.net>0?0:AIR_H+(paused||stopped(u)?0:Math.sin(now*.4+u.off.x)*.12);
  if(stopped(u)||u.silence>0||u.miracle>0||u.net>0||u.dust>0||u.mark>0||u.wither>0)marks.push(u);
  if(u.wither>0)ring(u.x,u.y,u.r+9,SPELLS.wither.line,SPELLS.wither.fill);
  if(u.regen>0||u.recover>0)ring(u.x,u.y,u.r+8,SPELLS.heal.line,SPELLS.heal.fill);
  if(UNITS[u.kind].drum)ring(u.x,u.y,UNITS[u.kind].drum.r,'#ffb03a66');
  if(u.warcry>0)ring(u.x,u.y,u.r+9,SPELLS.warcry.line,SPELLS.warcry.fill);
  if(u.dust>0)ring(u.x,u.y,u.r+10,SPELLS.dust.line,SPELLS.dust.fill);
  if(u.mark>0)ring(u.x,u.y,u.r+6,'#ff8a5a');
  if(u.net>0)ring(u.x,u.y,u.r+10,SPELLS.net.line,SPELLS.net.fill);
  if(u.chill>0)ring(u.x,u.y,u.r+8,'#8fe3ff','#8fe3ff66');
  if(u.runed)ring(u.x,u.y,u.r+7+2*Math.sin(now*.5),'#c9b0ff','#b48cff66'); // 충전된 룬 골렘
  if(u.solo)ring(u.x,u.y,u.r+11,SPELLS.solo.line,lone(u)?'#ff7a2e77':null); // 일당백: 혼자라서 효과가 나는 동안에만 안쪽이 채워짐
  if(u.miracle>0)ring(u.x,u.y,u.r+14,MIRACLES.undying.line,MIRACLES.undying.fill);
  if(UNITS[u.kind].skill){powers.push(u);if(u.aura>0)ring(u.x,u.y,UNITS[u.kind].skill.aura.r,'#ffe08a','#ffd65a38')}
  if(u.hold>0)ring(u.x,u.y,u.r+9,SPELLS.hold.line,SPELLS.hold.fill);
  else if(u.rush>0)ring(u.x,u.y,u.r+9,SPELLS.rush.line,SPELLS.rush.fill);
  const fight=u.fighting,still=fight||paused||u.hold>0||u.halt||stopped(u),walk=still?0:Math.sin(now+u.off.x);
  l.rotation.x=walk*.6;r.rotation.x=-walk*.6;body.position.y=Math.abs(walk)*.09;
  if(UNITS[u.kind].mount){l.rotation.x*=.45;r.rotation.x*=.45;body.rotation.x=still?0:Math.sin(now*1.2+u.off.x)*.05} // 네 발로 달림
  // 공격한 직후 1에서 0으로 줄어드는 값
  const blow=fight?Math.max(0,u.cd-UNITS[u.kind].cd+.3)/.3:0;
  if(u.kind=='fieldgun'){l.rotation.x=r.rotation.x=still?0:now*.5;body.position.y=0;arm.rotation.x=0;arm.position.z=.3-blow*.35}
  else if(u.kind=='catapult'){l.rotation.x=r.rotation.x=still?0:now*.5;body.position.y=0;arm.rotation.x=-1+blow*1.4}
  else if(u.kind=='mammoth')arm.rotation.x=fight?-.2-blow*1.3:-.1-walk*.15; // 코를 휘두름
  else if(u.kind=='archer'||u.kind=='musket'||u.kind=='horsebow'){arm.rotation.x=fight?0:.5;arm.position.z=.25-blow*.25}
  else if(u.kind=='inf'||u.kind=='royal'||u.kind=='pike'){arm.rotation.x=fight?1.35:.1;arm.position.z=.15+blow*.55}
  else if(u.fix&&u.halt)arm.rotation.x=.3+Math.abs(Math.sin(now*.5))*1.2; // 공병의 망치질
  else arm.rotation.x=fight?.1+blow*1.5:.2;
  if(u.whirl>0){if(!stopped(u)){arm.rotation.x=1.5;if(!paused)m.rotation.y=now*1.4}drawWhirl(u,now)}
  if(u.chest&&!m.userData.load){const c=m.userData.load=makeChest();c.position.y=2;m.add(c)}
  if(m.userData.load)m.userData.load.visible=!!u.chest;
  if(u.hp<u.max||u.shield>0)bars.push([u,headOf(u),(u.max>200?26:18)*(WIDE?.7:1)]);
 }
 for(const q of S.graves)if(vis(q))model(q,makeGrave,q.x,q.y).scale.setScalar(unitSize()*.9);
 const D=S.dragon,C=S.chest;
 if(D&&vis(D)){const m=model(D,makeDragon,D.x,D.y),f=D.face||{x:HALF,y:HALF};faceTo(m,D.x,D.y,f.x,f.y);bars.push([D,3.9,44])}
 if(C&&vis(C))model(C,makeChest,C.x,C.y);
 // 떨어지는 화염구와 유성: 바로 위에서 내려오고, 떨어질 곳을 미리 표시
 for(const f of S.falls)if(!f.side||vis(f)){const sp=SPELLS[f.k];
  if(sp.delay){ring(f.x,f.y,sp.r,sp.line,sp.fill);ring(f.x,f.y,sp.r*Math.max(0,1-f.t/sp.delay),sp.line);waits.push([f,sp]);continue} // 발동을 기다리는 축복과 저주: 안쪽 원이 다 차면 발동
  if(sp.run){ // 들소 떼: 달리는 방향을 보며 들썩임
   const l=herdLane(f.x,f.y),d=onLane(l===null?1:l,f).dir,s=f.side?-1:1,m=model(f,makeHerd,f.x,f.y);m.scale.setScalar(WIDE?.6:1);m.rotation.y=Math.atan2(d.x*s,d.y*s);m.position.y=.1+Math.abs(Math.sin(now*1.5))*.12;ring(f.x,f.y,sp.r,sp.line,sp.fill);continue}
  if(f.k=='bolt'){const p=scr(f.x,f.y,.8+f.t/sp.fall*5),s=WIDE?1:.5;for(const[k,col]of[[13,'#b48cff66'],[8,'#b48cff'],[4,'#ffffff']]){g.fillStyle=col;g.beginPath();g.arc(p.x,p.y,k*s,0,7);g.fill()}continue}
  model(f,f.k=='meteor'?makeMeteor:makeFire,f.x,f.y).position.y=.5+f.t/sp.fall*(f.k=='meteor'?9:5.5);ring(f.x,f.y,sp.r,sp.line,'#ff9d2e33')}
 // 끌고 있는 모델 미리보기
 const at=drag&&!drag.spell&&!drag.stock&&!drag.team&&drag.moved&&drag.at;
 if(dragMesh&&(!at||dragType!=drag.type)){scene.remove(dragMesh);dragMesh=null}
 if(at){const unit=!!UNITS[drag.type];if(!dragMesh){dragType=drag.type;dragMesh=make(drag.type,0,true);scene.add(dragMesh)}
  dragMesh.position.set((at.x-HALF)/50,.1,(at.y-HALF)/50);if(unit){sizeUnit(dragMesh,drag.type,0);faceTo(dragMesh,at.x,at.y,HI,LO)}else dragMesh.scale.setScalar(buildingSize(drag.type));
  const l=spotLane(drag.type,at),ok=l!==null&&laneOpen(l);
  // 설치물은 놓일 자리와 방향에 맞춰 보여 줌
  if(!unit&&BUILDINGS[drag.type].wall&&l!==null){const w=wallSpot(0,l,project(l,at));dragMesh.position.set((w.x-HALF)/50,.1,(w.y-HALF)/50);faceWall(dragMesh,w.dir)}
  // 수호상은 사거리를 보여 줌
  if(!unit&&BUILDINGS[drag.type].stun)ring(at.x,at.y,BUILDINGS[drag.type].range,'#fff3b0','#fff3b033');
  // 등대는 사거리를 늘려 주는 범위를 보여 줌
  if(!unit&&BUILDINGS[drag.type].boost)ring(at.x,at.y,BUILDINGS[drag.type].boost.r,'#fff3b0','#fff3b033');
  // 토템은 회복 범위를 보여 줌
  if(!unit&&BUILDINGS[drag.type].mend)ring(at.x,at.y,BUILDINGS[drag.type].mend.r,'#8df09a','#8df09a33');
  // 기사 학교는 종자가 들어오는 범위를 보여 줌
  if(!unit&&BUILDINGS[drag.type].drill)ring(at.x,at.y,BUILDINGS[drag.type].drill.r,'#ffe08a','#ffe08a33');
  // 결계석은 결계가 생길 자리도 보여 줌
  if(!unit&&BUILDINGS[drag.type].ward&&ok){const w=wardSpot(0,l,at);ring(w.x,w.y,WALL_W,'#9fe0ff','#9fe0ff55')}
  ring(at.x,at.y,unit?28:36,'#fff',ok?'#4da3ff66':'#ff444488')}
 // 여러 명을 함께 끄는 동안: 각자 설 자리에 희미한 모형을 보여 줌
 if(drag&&drag.team&&drag.moved&&drag.at){const spots=teamSpots(team,drag.at);
  if(spots)for(const[u,q]of spots){const m=model('team'+u.id,()=>make(u.kind,0,true),q.x,q.y);sizeUnit(m,u.kind,0);faceTo(m,q.x,q.y,HI,LO);ring(q.x,q.y,20,'#fff','#4da3ff66')}
  else ring(drag.at.x,drag.at.y,28,'#fff','#ff444488')}
 // 공간 이동: 길을 고르는 동안과 이동을 기다리는 동안, 도착할 위치에 희미한 모형을 보여 줌
 const jumps=S.falls.filter(f=>f.units&&!f.side).map(f=>[f.units.filter(u=>S.units.includes(u)&&canWarp(0,u)),f.to]);
 if(aim&&aim.units){const l=mouse?warpLane(pos(mouse)):null;jumps.push([aimed(),l])}
 for(const[us,to]of jumps)for(const u of us){ring(u.x,u.y,u.r+12,SPELLS.push.line,SPELLS.push.fill);if(to===null||u.lane===to)continue;
  const q=warpSpot(u,to),n=point(to,project(to,q)+40),m=model('warp'+u.id+'-'+to,()=>make(u.kind,0,true),q.x,q.y);sizeUnit(m,u.kind,0);faceTo(m,q.x,q.y,n.x+u.off.x,n.y+u.off.y);ring(q.x,q.y,u.r+12,SPELLS.push.line)}
 for(const[k,m]of meshes)if(!seen.has(k)){scene.remove(m);meshes.delete(k)}
 R.render(scene,cam);
 if(holding&&holding.item&&holding.item.lane!==null)ring(holding.item.x,holding.item.y,28,'#ffe08a');
 // 선택한 유닛과, 끌고 있는 선택 네모
 for(const u of lasso&&lasso.moved?boxed():team)ring(u.x,u.y,20,'#8dffa0','#4fdc6a55');
 if(lasso&&lasso.moved){const{a,b}=lasso;g.fillStyle='#4fdc6a22';g.strokeStyle='#8dffa0';g.lineWidth=2;g.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);g.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}
 // 겨눈 주문의 범위가 마우스를 따라다님
 if(aim&&mouse&&!(aim.units&&aimed().length)){const s=SPELLS[aim.k]||TACTICS[aim.k]||MIRACLES[aim.k],p=pos(mouse),door=aim.k=='portal'?portalAt(0,p.x,p.y):null,no=typeof door=='string'||aim.k!='portal'&&!!SPELLS[aim.k]&&nulled(0,p)||s.sight&&!vis(p)||aim.k=='landing'&&landLane(0,p.x,p.y)===null||aim.k=='stampede'&&herdLane(p.x,p.y)===null||aim.k=='ascend'&&!canAscend(0,p.x,p.y)||s.graves&&gravesIn(p.x,p.y,s.r).length<s.graves;ring(p.x,p.y,s.r,s.line,no?'#ff444488':s.fill);
  if(aim.k=='ascend')for(const u of soulList(p.x,p.y))if(!u.side||vis(u))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(aim.k=='undying'){const u=undyingPick(0,p.x,p.y);if(u)ring(u.x,u.y,u.r+14,'#ffffff',s.fill)}
  if(aim.k=='banish')for(const u of banishList(0,p.x,p.y))if(vis(u))ring(u.x,u.y,u.r+14,'#ffffff',s.fill);
  if(typeof door=='number')ring(POSTS[door].x,POSTS[door].y,58,'#ffffff',s.fill); // 문이 열릴 거점
  if(s.foe){const t=cursed(0,aim.k,p.x,p.y);if(t)ring(t.x,t.y,t.r+14,'#ffffff',s.fill)}
  if(aim.k=='revive')for(const q of reviveList(0,p.x,p.y)){ring(q.x,q.y,20,'#ffffff',s.fill);const o=scr(q.x,q.y,1.2);text(nameOf(q.kind),o.x,o.y,11,'#fff3b0')}
  if(aim.k=='forge'){const list=forgeList(0,p.x,p.y);for(const u of list)ring(u.x,u.y,u.r+12,'#ffffff',s.fill);const o=scr(p.x,p.y,1.5);text('골렘 '+list.length+'기',o.x,o.y,13,'#ffe08a')}
  if(aim.k=='push')for(const u of warpList(0,p.x,p.y))ring(u.x,u.y,u.r+12,'#ffffff',s.fill);
  if(s.single)for(const u of blessed(0,aim.k,p.x,p.y))ring(u.x,u.y,u.r+14,'#ffffff',s.fill)} // 1명에게 쓰는 주문은 받을 유닛을 표시
 // 횃불꾼이 불을 붙인 건물
 for(const P of S.p)for(const t of P.towers)if(t.burn>0&&t.lane!==null&&(!t.side||vis(t)))for(let i=0;i<5;i++){
  const p=scr(t.x+(i-2)*9,t.y+i%2*10,(.7+i%3*.4)*buildingSize(t.kind)),h=(WIDE?20:9)*(.8+.35*Math.sin(now*2+i*2));
  for(const[k,col]of[[1,'#ff7a2ed0'],[.55,'#ffd65ae0']]){g.fillStyle=col;g.beginPath();g.moveTo(p.x-h*.35*k,p.y);g.quadraticCurveTo(p.x-h*.3*k,p.y-h*.5*k,p.x,p.y-h*k);g.quadraticCurveTo(p.x+h*.3*k,p.y-h*.5*k,p.x+h*.35*k,p.y);g.fill()}}
 for(const z of S.hells)if(!z.quake&&(!z.side||vis(z)))for(let i=0;i<18;i++){
  const a=i*2.4,d=z.r*Math.sqrt((i+.5)/18),p=scr(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,.05),h=(WIDE?46:18)*(.7+.4*Math.sin(now*1.6+i*1.9));
  for(const[k,col]of[[1,'#b01818d0'],[.7,'#ff5a1ed0'],[.4,'#ffd65ae0']]){g.fillStyle=col;g.beginPath();g.moveTo(p.x-h*.3*k,p.y);g.quadraticCurveTo(p.x-h*.3*k,p.y-h*.5*k,p.x,p.y-h*k);g.quadraticCurveTo(p.x+h*.3*k,p.y-h*.5*k,p.x+h*.3*k,p.y);g.fill()}}
 for(const b of bars)hpbar(...b);
 // 에너지: 체력 막대 바로 아래. 지휘관의 오라가 켜진 동안에는 오라의 남은 시간
 for(const u of powers){const p=scr(u.x,u.y,headOf(u)),w=26*(WIDE?.7:1)*mk,t=WIDE?7:4;
  g.fillStyle='#000a';g.fillRect(p.x-w/2,p.y+t+1,w,t-1);g.fillStyle=u.aura>0?'#ffe08a':'#5fd4ff';g.fillRect(p.x-w/2,p.y+t+1,w*(u.aura>0?u.aura/UNITS[u.kind].skill.aura.time:energyOf(u)/ENERGY.max),t-1)}
 // 잠, 기절, 불멸, 정화(에너지 봉인) 표시
 for(const u of marks){const p=scr(u.x,u.y,headOf(u)),[t,col]=u.sleep>0?['Zzz','#9fd0ff']:u.stun>0?['기절','#ffe08a']:u.miracle>0?['불멸','#ffe08a']:u.net>0?['그물','#e8cf98']:u.dust>0?['모래','#e8cf98']:u.mark>0?['표적','#ff8a5a']:u.wither>0?['노쇠','#d9a8ff']:['봉인','#d9b8ff'];
  g.font='bold '+12*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,p.y-9);text(t,p.x,p.y-9,12,col)}
 // 시골 용사 머리 위의 스택
 for(const[u,side]of tags){const p=scr(u.x,u.y,HEAD.hero*unitSize()*HERO_SIZE[S.p[side].rank]),t=(awake(side)?nameOf('hero',side)+' ':'')+'★'+S.p[side].stacks,y=p.y-(WIDE?24:12);
  g.font='bold '+13*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,y);text(t,p.x,y,13,'#ffe08a')}
 // 왕실기사단장의 늘어난 공격력과 내 기사 학교 안에 있는 종자 수
 const label=(o,h,t)=>{const p=scr(o.x,o.y,h),y=p.y-(WIDE?24:12);g.font='bold '+12*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(t,p.x,y);text(t,p.x,y,12,'#ffe08a')};
 for(const u of S.units)if(u.rage>0&&(!u.side||vis(u)))label(u,headOf(u)*1.2,'공격 +'+u.rage);
 for(const u of S.units)if(u.count>0&&(!u.side||vis(u)))label(u,headOf(u),'골렘 x'+u.count);
 for(const P of S.p)for(const t of P.towers)if(t.rot>0&&t.lane!==null&&(!t.side||vis(t))){ring(t.x,t.y,t.r+12,SPELLS.rot.line,SPELLS.rot.fill);label(t,2.3*buildingSize(t.kind),'부패')}
 for(const[f,sp]of waits)label(f,.3,sp.name.split(' : ').pop()+' '+Math.ceil(f.t)+'초');
 for(const z of S.nulls)label(z,.3,(z.side?'주문 불가 ':'무효화 ')+Math.ceil(z.t)+'초');
 for(const i of S.p[0].gates)label(POSTS[i],.3,'차원문 '+Math.ceil(Math.max(0,S.t))+'초');
 for(const t of S.p[0].towers)if(t.pupils>0&&t.lane!==null)label(t,2.3*buildingSize(t.kind),'종자 '+t.pupils+'명');
 for(const P of S.p){const b=P.base,p=scr(b.x,b.y+62,.2);g.fillStyle='#000b';const s=WIDE?1.35:1;g.fillRect(p.x-21*s,p.y-8*s,42*s,16*s);text(Math.max(0,Math.ceil(b.hp)),p.x,p.y,12,COL[b.side]);
  if(disarmed(b.side)){g.fillStyle='#000b';g.fillRect(p.x-30*s,p.y+10*s,60*s,16*s);text('공격 불가',p.x,p.y+18*s,12,'#ffb36b')}} // 왕실 보병이 출격한 턴
 for(const P of S.p)if(P.genesis>0&&(!P.base.side||vis(P.base))){ring(P.base.x,P.base.y,P.base.r+20,'#fff3b0','#fff3b033');label({x:P.base.x,y:P.base.y-90},.3,'만물 창조 '+Math.ceil(P.genesis)+'초')}
 for(const f of S.fx){
  if(f.miracle)continue; // 기적은 모든 것 위에 그림 (miraclefx.js)
  if(!(f.side===0||vis(f)||f.tx!==undefined&&vis({x:f.tx,y:f.ty})))continue;
  if(f.beam){drawBeam(f);continue}
  if(f.skill){drawSkill(f);continue} // 유닛의 스킬 (skillfx.js)
  if(f.arc){ // 화염방사: 바닥에 원뿔 모양 불길
   for(const[k,col]of[[1,'#ff7a2e'],[.72,'#ffb03a'],[.42,'#ffe9a0']]){const o=scr(f.x,f.y,.9*buildingSize('flame'));g.beginPath();g.moveTo(o.x,o.y);
    for(let i=0;i<=12;i++){const a=f.cone+f.arc*k**.5*(i/6-1),d=f.reach*k*(i%2?1:.93),p=scr(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,.4);g.lineTo(p.x,p.y)}
    g.closePath();g.globalAlpha=Math.min(.6,f.life*2);g.fillStyle=col;g.fill()}
   g.globalAlpha=1}
  else if(f.emerald){ // 견습 법사의 치명타: 빙결에 걸린 적에게서 에메랄드 빛이 터져 퍼짐
   const k=1-f.life/.6,grow=Math.min(1,.25+k*2),u=WIDE?1:.45;g.globalAlpha=Math.max(0,1-k*k);
   ring(f.x,f.y,f.r*grow,'#7dffc4','#12c98066');ring(f.x,f.y,f.r*grow*.55,null,'#b9ffe066');
   const c=scr(f.x,f.y,.5);
   for(let i=0;i<10;i++){const a=i*.628+.2,q=scr(f.x+Math.cos(a)*f.r*grow,f.y+Math.sin(a)*f.r*grow,.5),dx=q.x-c.x,dy=q.y-c.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*5*u,ny=dx/d*5*u,m=i%2?.6:.8; // 밖으로 튀는 보석 조각
    g.beginPath();g.moveTo(c.x+dx*(m-.35),c.y+dy*(m-.35));g.lineTo(c.x+dx*m+nx,c.y+dy*m+ny);g.lineTo(q.x,q.y);g.lineTo(c.x+dx*m-nx,c.y+dy*m-ny);g.closePath();g.fillStyle=i%2?'#0fae6c':'#35e29a';g.fill();g.strokeStyle='#d6ffec';g.lineWidth=1.2;g.stroke()}
   const s=(1-k)*26*u;g.fillStyle='#e9fff5';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?s*.3:s;g.lineTo(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d)}g.closePath();g.fill();g.globalAlpha=1}
  else if(f.shard){ // 주변의 적에게 날아가 박히는 에메랄드 빛줄기
   const a=scr(f.x,f.y,.6),b=scr(f.tx,f.ty,.6),k=Math.min(1,(1-f.life/.5)*2.5),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,u=WIDE?1:.5;g.globalAlpha=Math.min(1,f.life/.25);g.lineCap='round';
   for(const[w,col]of[[9,'#12c98088'],[4,'#7dffc4'],[1.5,'#ffffff']]){g.strokeStyle=col;g.lineWidth=w*u;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(x,y);g.stroke()}
   if(k==1)ring(f.tx,f.ty,18,'#7dffc4','#12c98088');g.lineCap='butt';g.globalAlpha=1}
  else if(f.swords){ // 대천사: 앞쪽 일자 범위와 하늘에서 떨어져 꽂히는 칼
   const d=dist(f,{x:f.tx,y:f.ty})||1,nx=-(f.ty-f.y)/d*f.half,ny=(f.tx-f.x)/d*f.half;g.globalAlpha=Math.min(1,f.life/.25);
   g.beginPath();[[f.x+nx,f.y+ny],[f.tx+nx,f.ty+ny],[f.tx-nx,f.ty-ny],[f.x-nx,f.y-ny]].forEach(([x,y],i)=>{const p=scr(x,y,.15);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.closePath();g.fillStyle='#ffe08a66';g.fill();g.strokeStyle='#fff3b0';g.lineWidth=2.5;g.stroke();
   for(let i=0;i<f.swords;i++){const k=(i+.6)/f.swords,p=scr(f.x+(f.tx-f.x)*k,f.y+(f.ty-f.y)*k,.1),s=WIDE?1:.4,y=p.y-Math.max(0,f.life-.5)/.2*160*s,w=6*s;
    g.fillStyle='#f4f8ff';g.strokeStyle='#7a88a8';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x,y);g.lineTo(p.x-w,y-14*s);g.lineTo(p.x-w,y-64*s);g.lineTo(p.x+w,y-64*s);g.lineTo(p.x+w,y-14*s);g.closePath();g.fill();g.stroke();
    g.fillStyle='#f2c14e';g.fillRect(p.x-18*s,y-70*s,36*s,7*s);g.fillRect(p.x-3*s,y-90*s,6*s,22*s)}
   g.globalAlpha=1}
  else if(f.wave){ // 궁극의 용사: 앞으로 퍼져 나가는 초승달 모양 충격파
   const k=1-f.life/.4,dx=f.tx-f.x,dy=f.ty-f.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*f.half,ny=dx/L*f.half;g.globalAlpha=Math.max(0,1-k*k);g.lineCap='round';
   for(const[back,w,col]of[[0,9,'#ffe9a0'],[.16,6,'#ffc94dcc'],[.32,3,'#ffffffaa']]){const t=k-back;if(t<=0)continue;
    g.beginPath();for(let i=0;i<=10;i++){const a=i/5-1,s=t*(1-a*a*.18),p=scr(f.x+dx*s+nx*a,f.y+dy*s+ny*a,.4);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.strokeStyle=col;g.lineWidth=w*(WIDE?1:.5);g.stroke()}
   g.lineCap='butt';g.globalAlpha=1}
  else if(f.boom){ // 화염구 폭발: 퍼지는 불길과 튀는 불똥
   const k=1-f.life/.6,grow=Math.min(1,.35+k*2.2);g.globalAlpha=Math.max(0,1-k);
   for(const[s,col]of[[1,'#ff5a1eb0'],[.72,'#ff9d2ec0'],[.42,'#ffe9a0']])ring(f.x,f.y,f.r*s*grow,s==1?'#ffd27a':null,col);
   for(let i=0;i<14;i++){const a=i*2.4,d=f.r*(.4+i%5*.16)*(.4+k),p=scr(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(k*Math.PI)*(1+i%3*.6));
    g.fillStyle=i%2?'#ffd65a':'#ff7a2e';g.beginPath();g.arc(p.x,p.y,(WIDE?7:3)*(1-k*.6),0,7);g.fill()}
   g.globalAlpha=1}
  else if(f.r){if(f.spell)g.globalAlpha=Math.max(0,Math.min(1,f.life/.4));ring(f.x,f.y,f.r,f.line,f.fill);g.globalAlpha=1} // 주문 범위는 서서히 사라짐
  else if(f.text){const p=scr(f.x,f.y,2.6),y=p.y-(1-f.life)*18;g.font='bold '+14*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';g.strokeText(f.text,p.x,y);text(f.text,p.x,y,14,f.col)}
  else{const a=scr(f.x,f.y,f.unit?(1.6+(f.air?AIR_H:0))*unitSize():f.tower?1.6*buildingSize('tower'):1.6),b=scr(f.tx,f.ty,.9);g.strokeStyle=f.col||'#ffe08a';g.lineWidth=f.w||2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
 POSTS.forEach((q,i)=>{const o=S.posts[i].known[0],p=scr(q.x-44,q.y-44,WIDE?2.7:3.9);g.font='bold '+11*(WIDE?1.35:1)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10151dcc';const t=postLabel(q,o);g.strokeText(t,p.x,p.y);text(t,p.x,p.y,11,o===null?'#e8ecf2':COL[o])});
 [[NAMES[0],EDGE+75,EDGE+75],[NAMES[1],HALF+95,HALF+30],[NAMES[2],FAR-75,FAR-75]].forEach(([n,x,y])=>{const p=scr(x,y);text(n,p.x,p.y,12,'#fffc')});
 for(const f of S.fx)if(f.miracle)drawMiracle(f,f.x!==null&&(!f.side||f.miracle=='genesis'||vis(f)));
}
