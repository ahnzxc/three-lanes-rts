if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
const overSell=e=>{const o=document.elementFromPoint(e.clientX,e.clientY);return!!o&&!!o.closest('#sell,#sellBig')};
const hint=t=>UNITS[t]?.cargo?'윗길이나 가운데 길의 파란 범위 안에 놓으세요. 배치 범위 밖의 위치 사수 깃발에 닿으면 자동으로 내립니다.':UNITS[t]?'파란 범위 안 원하는 곳에 놓으세요.':BUILDINGS[t].wall?'본부와 가까운 길 위의 하늘색 범위 안에 놓으세요.':'하늘색 범위 안 원하는 곳에 놓으세요.'+(earner(t)?` 금색 원 밖(외곽)이면 수입 +${Math.round(100*OUTSKIRT.k-100)}%.`:'');
// 라운드 중에 이미 놓여 있는 내 건물(전진 토대 건물은 준비 시간에도 고정): 옮길 수 없고, 판매 칸으로 끌어 팔 수만 있음
const fixed=h=>!!h&&!!h.item&&!!BUILDINGS[h.type||h.item.kind]&&(BUILDINGS[h.type||h.item.kind].outpost||S.phase=='round'&&h.item.lane!==null);
// again: 맵의 흐릿한 건물을 이미 고른 채로 한 번 더 누름. 끌지 않고 떼면 그 자리에 놓음(준비 시간에만)
function grab(type,item,e,again=false){group=[];sel={type,item};drag={type,item,again,sx:e.clientX,sy:e.clientY,moved:false,at:null};say(fixed(sel)?noSell(0,item)||nameOf(type)+': 라운드 중에는 옮길 수 없습니다. 판매 칸으로 끌어다 놓으면 +'+sellPrice(item)+'골드에 팔립니다.':item.ghost?nameOf(type)+(S.phase=='round'?': 끌어서 자리를 정한 뒤 \'짓기\'를 누르세요. 지은 뒤에는 옮길 수 없습니다.':': 끌어서 옮기거나, 한 번 더 누르면 이 자리에 놓습니다.'):hint(type))}
// 장인 아이템: 끌어다 놓거나, 누른 뒤 유닛을 누르면 배치한 유닛에게 줌. 화면 위치 q에서 가장 가까운 유닛 (없으면 null)
function gearAt(q){
 let best=null,bd=30*Math.max(1,mk);
 for(const u of movable())for(const p of[headSpot(u),scr(u.x,u.y)]){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<=bd){bd=d;best=u}}
 return best;
}
// 매 홰: 화면 위치 q에서 가장 가까운, 놓아 둔 내 공격 건물 (없으면 null). 붙어 있으면 지금 달 수 있는 건물이 먼저
const perchSites=()=>S.p[0].towers.filter(t=>perchFits(t.kind)&&t.hp>0&&(t.lane!==null||t.ghost));
function perchAt(q){
 const all=perchSites(),near=list=>{let best=null,bd=34*Math.max(1,mk);for(const t of list)for(const p of[scr(t.x,t.y),scr(t.x,t.y,1.2*buildingSize(t.kind))]){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<=bd){bd=d;best=t}}return best};
 return near(all.filter(t=>!perchNo(0,t)))||near(all);
}
function givePerch(o,q){
 const t=perchAt(q);if(!t){say(gearAt(q)?gearNo(0,o.kind,gearAt(q)):'놓아 둔 내 공격 건물 위에 놓으세요.');return}
 const no=perchNo(0,t);if(no){say(no);return}if(!act.perch(o,t)){say('지금은 달 수 없습니다.');return}
 sel=null;const name=nameOf(t.kind);say(name+'에 매 홰를 달았습니다. '+(t.perch?.down?'매는 다음 턴이 시작되면 준비됩니다.':'건물이 공격하면 매가 함께 공격합니다.'));
}
function giveGear(o,q){
 if(ITEMS[o.kind].tower){givePerch(o,q);return}
 const u=gearAt(q),name=nameOf(o.kind);if(!u){say('배치한 유닛 위에 놓으세요. 이미 출격한 유닛에게는 줄 수 없습니다.');return}
 const no=gearNo(0,o.kind,u),up=ITEMS[o.kind].up,same=sameGear(u,o.kind),old=same&&same.kind!=o.kind?same:!same&&(u.items||[]).length>=ITEM_MAX?u.items[0]:null,was=old&&nameOf(old.kind);if(no){say(no);return}
 const how=act.item(o,u);if(!how){say('지금은 줄 수 없습니다.');return}
 sel=null;if(how=='merge'){say(`합치기! ${nameOf(u.kind)}의 아이템이 '${nameOf(up)}'${ro(nameOf(up))} 바뀌었습니다. 다음 출격부터 효과가 있습니다.`);return}
 say(`${nameOf(u.kind)}에게 '${name}'${josa(name,'을','를').slice(name.length)} 주었습니다. 다음 출격부터 효과가 있습니다.`+(old?` ${how=='swap'?'들고 있던':'처음에 준'} '${was}'${josa(was,'은','는').slice(was.length)} 대기 칸으로 돌아왔습니다.`:''));
}
// 라운드 중에 산 건물은 놓으면 옮길 수 없으므로, 자리를 정한 뒤 건물 아래의 '짓기' 버튼(#plan)을 눌러야 짓기 시작함
// planned: 버튼이 붙어 있는 건물. 고른 것 → 마지막에 옮긴 것 → 마지막에 산 것
let lastPlan=null,planKey='',planAt=0;
const planned=()=>{if(S.phase!='round'||S.over||S.waiting)return null;const l=S.p[0].towers.filter(t=>t.ghost);return l.find(t=>sel&&sel.item===t)||l.find(t=>lastPlan&&lastPlan.id===t.id)||l.at(-1)||null};
function planUi(){
 const d=$('#plan'),t=drag?.moved||aim||lasso||pinch?null:planned(),p=t&&scr(t.x,t.y),on=!!t&&p.x>0&&p.x<VW&&p.y>0&&p.y<VH;
 if(d.hidden===on)d.hidden=!on;if(!on){planKey='';return}
 const key=[t.id,Math.round(t.x),Math.round(t.y)].join();if(key!==planKey){planKey=key;planAt=performance.now()} // 자리가 바뀐 직후에 잘못 누른 것은 무시
 const build=`${nameOf(t.kind)} 짓기`,undo=`취소 +${sellPrice(t)}G`,[a,b]=d.children;if(a.textContent!==build)a.textContent=build;if(b.textContent!==undo)b.textContent=undo;
 const w=d.offsetWidth/2+4,h=d.offsetHeight,gap=WIDE?34:26;
 d.style.left=Math.max(w,Math.min(VW-w,p.x))+'px';d.style.top=(p.y+gap+h>VH-4?p.y-gap*2-h:p.y+gap)+'px';
}
$('#plan').addEventListener('click',e=>{
 const b=e.target.closest('button'),t=planned();if(!b||!t||!planKey.startsWith(t.id+',')||performance.now()-planAt<400)return;
 const name=nameOf(t.kind),n=sellPrice(t);
 if(b.dataset.undo){if(act.sell(t)){if(sel&&sel.item===t)sel=null;say(name+' 취소: +'+n+'골드')}return}
 if(act.tower(t,{x:t.x,y:t.y})){if(sel&&sel.item===t)sel=null;say('짓기 시작했습니다. '+secs(BUILD.time)+' 뒤 체력이 가득 차면 작동하고, 공격받는 동안에는 멈춥니다.')}
 else say('그곳에는 지을 수 없습니다. 다른 자리로 옮기세요.');
});
// 준비 시간에 부서진 내 건물 자리마다 '복구' 버튼(#ruins)을 붙임. 무언가를 끌거나 고르는 동안에는 숨김. 겹치는 버튼은 아래로 밀려남
let ruinKey='';
function ruinUi(){
 const d=$('#ruins'),l=S.phase!='prep'||S.over||S.waiting||S.learn||drag||sel||aim||lasso||pinch?[]:S.p[0].ruins,key=l.map(o=>o.id).join();
 if(key!==ruinKey){ruinKey=key;d.innerHTML=l.map(o=>`<button data-ruin="${o.id}">${nameOf(o.kind)} 복구 <b>${ruinPrice(o)}G</b></button>`).join('')}
 const put=[],qs=$('#quests'),edge=l.length?qs.offsetLeft+qs.offsetWidth:0,foot=l.length?qs.offsetTop+qs.offsetHeight:0; // 왼쪽 퀘스트 창에 가려지는 버튼은 창의 오른쪽으로 밀어냄
 l.forEach((o,i)=>{
  const b=d.children[i],p=scr(o.x,o.y),on=p.x>0&&p.x<VW&&p.y>0&&p.y<VH;b.style.visibility=on?'':'hidden';setOff(b,!!ruinNo(0,o));if(!on)return;
  const w=b.offsetWidth,h=b.offsetHeight,top=Math.min(VH-h-4,p.y+(WIDE?16:8)),x=Math.max(w/2+4+(top<foot?edge:0),Math.min(VW-w/2-4,p.x));let y=top;
  for(let n=0;n<20;n++){const q=put.find(q=>Math.abs(q.x-x)<(q.w+w)/2+3&&Math.abs(q.y-y)<h+3);if(!q)break;y=q.y+h+3}
  put.push({x,y,w});b.style.left=x+'px';b.style.top=y+'px';
 });
}
$('#ruins').addEventListener('pointerdown',e=>e.stopPropagation());
$('#ruins').addEventListener('click',e=>{
 const b=e.target.closest('button'),o=b&&S.p[0].ruins.find(o=>o.id===+b.dataset.ruin);if(!o)return;
 const no=ruinNo(0,o);if(no)say(no);else act.mend(o.id);
});
$('#wagonOut').addEventListener('pointerdown',e=>e.stopPropagation());
$('#wagonOut').addEventListener('click',()=>{const w=runnableWagons()[0];if(w&&act.unload(w))say('마차에서 병사가 내립니다.')});
function put(p){
 if(!sel)return;
 if(fixed(sel)){say('라운드 중에는 놓은 건물을 옮길 수 없습니다. 판매 칸에 놓으면 팔립니다.');return}
 const raw=p;if(BUILDINGS[sel.type]&&!BUILDINGS[sel.type].wall)p=rowSpot(sel.item,p); // 건물은 가까운 줄에 맞춤
 if(p&&BUILDINGS[sel.type]&&S.phase=='round'&&act.plan(sel.item,p)){lastPlan=sel.item;say(nameOf(sel.type)+': 이 자리에 지으려면 \'짓기\'를 누르세요. 누르기 전에는 다시 옮길 수 있습니다.');return} // 라운드 중에는 자리만 정함
 let ok=false;const free=!!p;p=p||raw;
 const unit=!!UNITS[sel.type],l=spotLane(sel.type,p),cart=unit&&canRide(sel.type)?wagonAt(scr(p.x,p.y)):null;
 if(cart){ // 근접 유닛을 배치한 수송 마차에 놓으면 탐
  const u=sel.item,no=boardNo(0,u,cart);if(no||!act.board(u,cart)){say(no||'지금은 태울 수 없습니다.');return}
  sel=null;say(nameOf(u.kind)+' 탑승 ('+ridersOf(S.p[0],cart).length+'/'+UNITS.wagon.cargo.most+'). 마차와 함께 출격합니다. 내리게 하려면 마차 위의 아이콘을 끌어내세요.');return}
 if(unit&&!locked())ok=act.unit(sel.item,p);
 if(!unit&&free&&S.phase=='prep')ok=act.tower(sel.item,p);
 if(ok){const low=unit&&sel.item.lane===LOW.lane;sel=null;say(low?'아랫길의 유닛은 한가운데까지만 나아가 기다립니다.':unit&&movable().length>1?'여러 기를 옮기려면 본부 근처의 빈 곳에서 끌어 네모로 감싸세요.':'')}
 else if(unit&&l!==null&&laneOpen(l)&&laneNo(0,sel.item,l))say(laneNo(0,sel.item,l));
 else if(UNITS[sel.type]?.cargo)say(l===LOW.lane?'수송 마차는 아랫길로 갈 수 없습니다.':'그곳에는 놓을 수 없습니다. '+hint(sel.type));
 else if(l!==null&&!laneOpen(l))say('1라운드에는 아랫길에 배치할 수 없습니다.');
 else if(!unit&&l===null&&[0,1,2].map(l=>near(l,p)).sort((a,b)=>a.d-b.d)[0].l===LOW.lane&&near(LOW.lane,p).d<TOWER_IN)say('아랫길에는 건물을 지을 수 없습니다.');
 else say('그곳에는 놓을 수 없습니다. '+hint(sel.type));
}
// 여러 명 선택(RTS 방식): 배치했지만 아직 출격하지 않은 내 유닛만. 본부 근처의 빈 곳에서 끌면 네모(lasso) 안의 유닛이 선택되고,
// 선택한 유닛을 끌거나 배치 범위를 누르면 함께 옮겨짐. Shift를 누른 채로는 어디서든 네모를 그리거나 한 명씩 더하고 뺌
let group=[],lasso=null;
let tap=null; // 누르면 바로 쓰이는 것(총동원령, 만물 창조, 마력 폭주)을 누른 상태 {x, y, run}. 제자리에서 떼면 실행
const boxR=()=>WIDE?310:340; // 네모 선택을 시작할 수 있는, 본부에서의 거리. 그 밖의 빈 곳을 끌면 시점이 움직임
const movable=()=>locked()||S.over||S.waiting?[]:S.p[0].roster.filter(u=>u.lane!==null&&!u.ride&&!soleOut(0,u.kind));
const picks=()=>{if(!group.length)return group;const ok=movable();return group=group.filter(u=>ok.includes(u))}; // 팔렸거나 움직일 수 없게 된 유닛은 뺌
const headSpot=u=>scr(u.x,u.y,(.9+liftBy(u))*unitSize());
function boxed(){
 const{a,b,add}=lasso,[x0,x1]=[Math.min(a.x,b.x),Math.max(a.x,b.x)],[y0,y1]=[Math.min(a.y,b.y),Math.max(a.y,b.y)];
 return movable().filter(u=>{const q=headSpot(u);return add.includes(u)||q.x>=x0&&q.x<=x1&&q.y>=y0&&q.y<=y1});
}
const teamSay=()=>say(picks().length?picks().length+'기를 골랐습니다. 고른 유닛을 끌거나, 옮길 길의 파란 범위를 누르세요.':'');
function moveTeam(p){
 const cart=wagonAt(scr(p.x,p.y));
 if(cart&&picks().some(u=>canRide(u.kind))){const list=picks().filter(u=>canRide(u.kind)),n=list.filter(u=>act.board(u,cart)).length,no=boardNo(0,list.at(-1),cart);group=[];say(n?n+'기가 마차에 탔습니다.':no||'마차가 가득 찼습니다.');return}
 const spots=teamSpots(picks(),p);
 if(!spots){const l=unitLane(p);say(l!==null&&!laneOpen(l)?'1라운드에는 아랫길에 배치할 수 없습니다.':'그곳에는 놓을 수 없습니다. '+hint(group[0].kind));return}
 const l=unitLane(p),left=spots.filter(([u,q])=>!act.unit(u,q)).map(([u])=>u),n=spots.length-left.length;group=[];
 say((n?n+'기를 '+NAMES[l]+'로 옮겼습니다.':'')+(left.length?(n?' 남은 '+left.length+'기: ':'')+(laneNo(0,left[0],l)||'그곳에는 놓을 수 없습니다.'):'')); // 자리가 남은 만큼만 옮김
}
function pick(e){
 const p=local(e),rider=riderAt(p);if(rider)return{type:rider.kind,item:rider,d:0}; // 마차에 탄 병사의 아이콘
 let best=null,bd=22*Math.max(1,mk);
 const test=(type,item,h)=>{const q=scr(item.x,item.y,h),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<=bd){bd=d;best={type,item,d}}};
 if(!locked())for(const u of S.p[0].roster)if(u.lane!==null&&!u.ride&&!soleOut(0,u.kind))test(u.kind,u,(.9+liftBy(u))*unitSize());
 if(!S.over&&!S.waiting)for(const t of S.p[0].towers)if((t.lane!==null||t.ghost)&&!BUILDINGS[t.kind].summon)test(t.kind,t,buildingSize(t.kind));
 return best;
}
// 마우스가 올라가 있는 공격 건물(보이는 상대의 것 포함). 모형의 바닥부터 꼭대기까지의 선과 가까운 것 중 가장 가까운 것 (없으면 null)
const hasRange=k=>!!BUILDINGS[k]&&!!(BUILDINGS[k].atk||BUILDINGS[k].knell||BUILDINGS[k].bomb||BUILDINGS[k].mortar||BUILDINGS[k].rocket||BUILDINGS[k].cloud||BUILDINGS[k].avenge||BUILDINGS[k].weep||BUILDINGS[k].smite||BUILDINGS[k].shove||BUILDINGS[k].mendAura||BUILDINGS[k].gate||BUILDINGS[k].ossuary||BUILDINGS[k].shrine||BUILDINGS[k].study||BUILDINGS[k].warp||BUILDINGS[k].zone);
const towerHasRange=t=>hasRange(mimicKind(t));
function gunAt(e){
 const p=local(e);let best=null,bd=1e9;
 for(const P of S.p)for(const t of P.towers){
  if(t.lane===null||t.hp<=0||!towerHasRange(t)||t.side&&!seenBy(eyes(0),t))continue;
  const a=scr(t.x,t.y),b=scr(t.x,t.y,(PLANETS.includes(t.kind)?2.6:1.8)*buildingSize(t.kind)),side=scr(t.x+26,t.y),dx=b.x-a.x,dy=b.y-a.y;
  const k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(p.x-a.x-dx*k,p.y-a.y-dy*k);
  if(d<=Math.max(10,side.x-a.x)&&d<bd){bd=d;best=t}}
 return best;
}
$('#tray').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-item]');if(!b||isOff(b))return;e.preventDefault();
 if(e.target.hasPointerCapture&&e.target.hasPointerCapture(e.pointerId))e.target.releasePointerCapture(e.pointerId);
 const k=b.dataset.item,i=+b.dataset.i;group=[];
 if(b.dataset.reward){aim=false;sel=drag=null;const rid=+b.dataset.reward;tap={x:e.clientX,y:e.clientY,run(){if(S.phase!='round')say(nameOf(k)+': 라운드 중에 사용할 수 있습니다.');else if(k!='gnawer'&&S.p[0].troveWait>0)say(nameOf(k)+`: 용의 보물은 다음 턴까지 사용할 수 없습니다. (${S.p[0].troveWait}턴 뒤)`);else act.reward(rid)}};return} // 드래곤·비늘갉이 보상: 누르면 바로 사용
 if(k=='surge'){aim=false;sel=drag=null;tap={x:e.clientX,y:e.clientY,run(){if(act.cast('surge',0,0,LOAN))say('마력 폭주! 다음 주문 '+SPELLS.surge.count+'종은 마나가 들지 않습니다.')}};return} // 누르면 바로 사용
 // aim: 지금 겨누고 있는 주문 {k:종류, i:순서} (없으면 false). 끌어다 놓거나, 누른 뒤 지도를 눌러 사용
 const once=i===LOAN||i>=BAG;
 if(SPELLS[k]&&!once&&(S.phase=='prep'||b.classList.contains('dim'))){ // 지금 쓸 수 없는 주문은 판매 칸으로 끌어 팔 수만 있음 (stock)
  aim=false;sel=null;const item={kind:k,lane:null};drag={type:k,item,stock:true,sx:e.clientX,sy:e.clientY,moved:false,at:null};
  say(nameOf(k)+(!canTry(S.p[0],k)?': 이미 주문 '+spellMax(S.p[0])+'종류를 써서 쓸 수 없습니다.':S.phase=='prep'?': 라운드 중에 쓸 수 있습니다.':!spellLeft(S.p[0],k)&&SPELLS[k].recharge?': 신앙심을 '+(SPELLS[k].recharge-S.p[0].verdict)+' 더 얻으면 다시 쓸 수 있습니다.':!spellLeft(S.p[0],k)?': 이번 라운드에 쓸 수 있는 횟수를 모두 썼습니다.':': 지금은 쓸 수 없습니다.')+' 판매 칸으로 끌어다 놓으면 +'+sellPrice(item)+'골드에 팔립니다.');return}
 if(SPELLS[k]){
  const again=aim&&aim.k==k&&aim.i==i;aim={k,i};sel=null;drag={type:k,spell:true,item:once?null:{kind:k,lane:null},again,sx:e.clientX,sy:e.clientY,moved:false,at:null};
  say(nameOf(k)+(taboo(0,k)?` [금칙: 쓰면 '${QUESTS.nonlethal.name}' 영구 실패]`:S.p[0].modgate&&PEACE.harm.includes(k)?` [쓰면 '${SPELLS.modgate.name}'이 사라짐]`:k=='modgate'?` [마나 최대치가 ${PEACE.mana}로 영구 감소, 마나 압축 중단]`:'')+(SPELLS[k].foe?SPELLS[k].foe=='unit'?': 보이는 적 유닛 근처로':SPELLS[k].foe=='any'?': 보이는 적 유닛이나 건물 근처로':': 보이는 적 건물 근처로':SPELLS[k].graves?': 무덤 근처로':k=='ascend'?': 무덤이나 언데드 유닛 근처로':k=='judgment'?': 보이는 적 유닛들 위로':k=='banish'?': 언데드, 악마, 천사 적 유닛 근처로':k=='portal'||k=='modgate'?': 아군이 전진 중인 길로':k=='stargaze'?': 밝히고 싶은 길 위로':k=='decoy'?': 환영을 보낼 길로':k=='cronus'?': 토성에게 먹일 행성 근처로':k=='forge'?': 합칠 골렘들의 가운데로':k=='push'?': 먼저 옮길 아군 유닛 근처로':k=='fire'?': 시야가 닿는 곳으로':k=='m_drop'?': 시야가 닿는 길 위로':k=='m_flare'?': 밝히고 싶은 곳으로':k=='m_drain'?': 스킬이 있는 적 유닛 근처로':k=='whirl'?': 아군 근접 유닛 근처로':k=='sacrifice'?': 체력이 가득 찬 아군 유닛 근처로':SPELLS[k].ally?': 지도의 아군 유닛 근처로':': 사용할 곳으로')+' 끌어다 놓거나 그곳을 누르세요.');return}
 aim=false;
 if(ITEMS[k]){const o=S.p[0].items[i];if(!o)return;const again=!!sel&&sel.item===o;sel={type:k,item:o};drag={type:k,item:o,gear:true,again,sx:e.clientX,sy:e.clientY,moved:false,at:null};
  say(nameOf(k)+(ITEMS[k].tower?': 놓아 둔 내 공격 건물에 끌어다 놓거나 그 건물을 누르세요.':': 배치한 유닛에게 끌어다 놓거나 그 유닛을 누르세요.')+(ITEMS[k].up?' 대기 칸의 같은 아이템에 겹치면 합쳐집니다.':''));return}
 const item=(UNITS[k]?S.p[0].roster:S.p[0].towers)[i];
 if(item&&UNITS[k]?.wake){sel=null;drag={type:k,item,stock:true,sx:e.clientX,sy:e.clientY,moved:false,at:null};say(laneNo(0,item,1)+' 판매 칸으로 끌어다 놓으면 팔 수 있습니다.');return} // 꿈꾸는 별: 배치하지 않고 팔 수만 있음
 if(item&&item.lane===null)grab(k,item,e);
});
// 전술 버튼. 주문처럼 끌어다 놓거나, 누른 뒤 지도를 눌러 사용
$('#tactics').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-tactic]');if(!b||isOff(b))return;e.preventDefault();
 if(e.target.hasPointerCapture&&e.target.hasPointerCapture(e.pointerId))e.target.releasePointerCapture(e.pointerId);
 if(TACTICS[b.dataset.tactic].toggle){ // 총동원령: 누르면 바로 켜지거나 꺼짐
  aim=false;sel=drag=null;tap={x:e.clientX,y:e.clientY,run(){const on=!S.p[0].muster,off=disarmed(0);const full=on&&laneNo(0,{kind:TACTICS.muster.unit,lane:null},1);if(act.tactic(b.dataset.tactic))say(on&&(full||laneCount(0,1)>=LANE_CAP.units&&S.p[0].roster.some(u=>UNITS[u.kind].levy&&u.lane===null))?'총동원령! 가운데 길에 자리가 없는 왕실 보병은 대기 칸에 있습니다.':on?'총동원령! 왕실 보병 2기를 가운데 길에 배치했습니다. '+(S.phase=='prep'?'':'다음 턴부터 출격합니다. ')+'끌어서 옮길 수 있습니다.':'총동원령을 해제했습니다. 왕실 보병은 더 출격하지 않습니다.'+(off?' 본부는 다음 턴부터 다시 공격합니다.':''))}};
  return}
 const k=b.dataset.tactic,again=aim&&aim.k==k;aim={k};sel=null;drag={type:k,spell:true,again,sx:e.clientX,sy:e.clientY,moved:false,at:null};
 say(TACTICS[k].name+(k=='retreat'?': 물러날 아군 근처로':k=='stand'?': 아군을 멈출 길 위로':S.phase=='prep'?': 지울 위치 사수의 깃발 근처로':': 멈춰 있는 아군 근처로')+' 끌어다 놓거나 그곳을 누르세요.');
});
// 기적 버튼. 만물 창조는 쓸 곳을 고르지 않고, 부활과 불멸은 주문처럼 쓸 곳을 골라 사용
$('#miracles').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-miracle]');if(!b||isOff(b))return;e.preventDefault();
 if(e.target.hasPointerCapture&&e.target.hasPointerCapture(e.pointerId))e.target.releasePointerCapture(e.pointerId);
 const k=b.dataset.miracle,again=aim&&aim.k==k;sel=null;
 if(!MIRACLES[k].aim){aim=false;tap={x:e.clientX,y:e.clientY,run(){if(act.miracle(k))say('기적 \''+MIRACLES[k].name+'\' 사용! '+secs(MIRACLES[k].delay)+' 뒤 본부의 체력이 모두 회복됩니다.')}};return}
 aim={k};drag={type:k,spell:true,again,sx:e.clientX,sy:e.clientY,moved:false,at:null};
 say(MIRACLES[k].name+(k=='beast'?`: 종말의 짐승을 보낼 길 위로 끌어다 놓거나 그곳을 누르세요 (본부 체력 ${MIRACLES.beast.toll} 소모)`:k=='undying'?': 지킬 아군 유닛들 근처로 끌어다 놓거나 그곳을 누르세요':': 되살릴 아군의 무덤 근처로 끌어다 놓거나 그곳을 누르세요')+'.');
});
// 공간 이동: 먼저 유닛을 고르고(aim.units), 다음에 갈 길을 고름. 고르는 동안 유닛이 움직여도 처음 고른 유닛이 옮겨짐
const aimed=()=>(aim.units||[]).filter(u=>S.units.includes(u)&&canWarp(0,u));
function warpLane(p){const us=aimed(),n=[0,1,2].filter(l=>laneOpen(l)&&us.some(u=>u.lane!==l)).map(l=>near(l,p)).filter(n=>n.d<=90).sort((a,b)=>a.d-b.d)[0];return n?n.l:null}
function castWarp(p){
 if(!aimed().length){
  const list=warpList(0,p.x,p.y);if(!list.length){aim.units=null;say('범위 안에 옮길 수 있는 아군 유닛이 없습니다. 유닛 근처를 누르세요.');return}
  aim.units=list;say('아군 '+list.length+'기를 골랐습니다. 이동할 다른 길을 누르세요. 길에 마우스를 올리면 도착할 위치가 보입니다.');return}
 const to=warpLane(p);if(to===null){say('지금 있는 길과 다른, 열려 있는 길을 누르세요.');return}
 const us=aimed().filter(u=>u.lane!==to),mean=c=>us.reduce((n,u)=>n+u[c],0)/us.length;
 if(act.cast('push',mean('x'),mean('y'),aim.i,to,us.map(u=>u.id))){aim=false;say(secs(SPELLS.push.delay)+' 뒤 '+NAMES[to]+'로 이동합니다.')}else say('지금은 쓸 수 없습니다.');
}
// 겨눈 주문을 사용. 쓰지 못하면 계속 겨눈 상태로 둠
function castAt(p){
 if(MIRACLES[aim.k]){
  if(act.miracle(aim.k,p.x,p.y)){aim=false;say('')}else say(canMiracle(0,aim.k)?aim.k=='beast'?'종말의 짐승을 보낼 열려 있는 길 위를 누르세요.':aim.k=='undying'?'범위 안에 불멸을 받을 아군 유닛이 없습니다. 유닛 근처를 누르세요.':'범위 안에 아군의 무덤이 없습니다. 무덤 근처를 누르세요.':aim.k=='beast'&&beastOut(0)?'전장에 이미 종말의 짐승이 살아 있습니다.':aim.k=='beast'&&S.p[0].base.hp<=MIRACLES.beast.toll?'본부의 체력이 '+MIRACLES.beast.toll+'보다 많아야 소환할 수 있습니다.':'지금은 쓸 수 없습니다.');
  return}
 const sp=SPELLS[aim.k],once=aim.i===LOAN||aim.i>=BAG;
 if(S.phase=='round'&&sp){
  if(!once&&!hasMana(S.p[0],aim.k)){say('마나가 부족합니다. (필요 '+manaCost(S.p[0],aim.k)+', 지금 '+S.p[0].mana+')');return}
  if(aim.k=='m_drop'){const r=dropSpot(0,p.x,p.y);if(typeof r=='string'){say(r);return}}
  if(aim.k!='portal'&&aim.k!='modgate'&&aim.k!='decoy'&&aim.k!='stargaze'&&aim.k!='m_drop'&&!aimed().length&&nulled(0,p)){say('상대의 무효화 영역 안에는 주문을 쓸 수 없습니다.');return}
  if(aim.k=='banish'&&!banishList(0,p.x,p.y).some(u=>seenBy(eyes(0),u))){say('범위 안에 보이는 언데드, 악마, 천사 적 유닛이 없습니다.');return}
  if(aim.k=='judgment'&&!judged(0,p.x,p.y).some(u=>seenBy(eyes(0),u))){say('십자가 안에 보이는 적 유닛이 없습니다. 적 유닛 근처를 누르세요.');return}
  if(aim.k=='judgment'&&S.p[0].faith<1){say('신앙심이 없어 피해를 줄 수 없습니다.');return}
  if(aim.k=='ascend'&&!canAscend(0,p.x,p.y)){say('범위 안에 무덤이나 보이는 언데드 유닛이 없습니다.');return}
  if(aim.k=='push'){castWarp(p);return}
  if(aim.k=='portal'||aim.k=='modgate'){const r=portalAt(0,p.x,p.y),mod=aim.k=='modgate';if(typeof r=='string'){say(r);return}
   if(act.cast(aim.k,p.x,p.y,aim.i)){aim=false;say(NAMES[r]+'에 '+(mod?`마개조된 차원문을 열었습니다. '${QUESTS.nonlethal.name}' 연구가 시작되고 마나 최대치가 ${PEACE.mana}가 되었습니다.`:'차원문을 열었습니다.')+' 다음 턴에 그 길의 유닛이 가장 앞선 아군이 있는 곳에서 출격합니다.')}else say('지금은 쓸 수 없습니다.');return}
  if(aim.k=='decoy'&&decoyLane(p.x,p.y)===null){say('환영을 보낼 길 위를 누르세요.'+(laneOpen(2)?'':' 1라운드에는 아랫길로 보낼 수 없습니다.'));return}
  if(aim.k=='stargaze'&&!orbGoal(0,p.x,p.y)){say('구체를 보낼 길 위를 누르세요.'+(laneOpen(2)?'':' 1라운드에는 아랫길로 보낼 수 없습니다.'));return}
  if(SPOT_SPELLS.includes(aim.k)){const q=castSpot(0,aim.k,p.x,p.y);if(typeof q=='string'){say(q);return}}
  if(aim.k=='encase'&&!encasePick(0,p.x,p.y)){say('범위 안에 얼음으로 감쌀 아군 유닛이 없습니다.');return}
  if(aim.k=='isolate'&&!isoList(0,p.x,p.y).some(o=>!o.side||seenBy(eyes(0),o))){say('범위 안에 격리할 유닛이나 건물이 없습니다.');return}
  if(aim.k=='firewall'){const q=firewallSpot(0,p.x,p.y);if(typeof q=='string'){say(q);return}}
  if(sp.sight&&!seenSpot(0,p,sp.r)){say('시야가 닿는 곳에만 쓸 수 있습니다. 밝은 곳을 누르세요.');return}
  if(sp.toll&&S.p[0].base.hp<=sp.toll){say('본부의 체력이 '+sp.toll+'보다 많아야 쓸 수 있습니다.');return}
  if(sp.graves&&gravesIn(p.x,p.y,sp.r).length<sp.graves){say(sp.graves>1?'범위 안에 무덤이 '+sp.graves+'개 이상 있어야 합니다. (지금 '+gravesIn(p.x,p.y,sp.r).length+'개)':'범위 안에 무덤이 없습니다. 무덤 근처를 누르세요.');return}
  if(sp.foe&&!cursed(0,aim.k,p.x,p.y)){say(sp.foe=='unit'?'근처에 보이는 적 유닛이 없습니다. 적 유닛 근처를 누르세요.':sp.foe=='any'?'근처에 보이는 적 유닛이나 건물이 없습니다. 본부에는 쓸 수 없습니다.':'근처에 보이는 적 건물이 없습니다. 설치물에는 쓸 수 없습니다.');return}
 }
 if(aim.k=='retreat'){
  if(act.tactic('retreat',p.x,p.y)){aim=false;say('후퇴! 물러난 곳에서 멈춰 지킵니다. 다시 나아가려면 그곳에 전진 명령을 쓰세요.')}
  else say(S.phase=='prep'?'후퇴 명령은 라운드 중에만 쓸 수 있습니다.':S.p[0].fell?'후퇴 명령은 턴마다 한 번만 쓸 수 있습니다.':standOver()?'마지막 턴이 길어져 더는 후퇴할 수 없습니다.':retreatPlan(0,p).length?'위치 사수가 너무 많아 물러날 곳을 정할 수 없습니다. 전진 명령으로 다른 곳을 먼저 지우세요.':'범위 안에 물러날 수 있는 아군이 없습니다. 본부에서 떨어진 유닛 근처를 누르세요.');
  return}
 if(TACTICS[aim.k]){
  if(act.tactic(aim.k,p.x,p.y)){say(S.phase!='prep'?'':aim.k=='stand'?'위치 사수를 놓았습니다. 라운드가 시작되면 범위에 들어온 아군이 멈춥니다. 지우려면 그곳에 전진 명령을 쓰세요.':'위치 사수를 지웠습니다.');aim=false}
  else say(aim.k=='advance'&&S.phase=='prep'?'범위 안에 지울 위치 사수가 없습니다. 깃발 근처를 누르세요.':aim.k=='advance'?'범위 안에 위치 사수로 멈춘 아군이 없습니다. 멈춘 유닛 근처를 누르세요.':standOver()?'마지막 턴이 길어져 더는 위치 사수를 쓸 수 없습니다.':S.orders.filter(o=>!o.side).length>=TACTICS.stand.max?'위치 사수는 한 번에 '+TACTICS.stand.max+'곳까지 쓸 수 있습니다.':'길 근처를 누르세요.');
  return}
 // '아무튼 비살상임'을 지키는 동안의 직접 피해 주문: 처음에는 묻기만 하고, 한 번 더 눌러야 씀
 if(S.phase=='round'&&taboo(0,aim.k)&&!aim.sure){aim.sure=true;say(`금칙! ${josa(nameOf(aim.k),'을','를')} 쓰면 '${QUESTS.nonlethal.name}' 연구가 영구히 실패하고 효과가 모두 사라집니다. 그래도 쓰려면 한 번 더 누르세요.`);playWide('cast');return}
 const broke=!!peaceOn(S.p[0]),held=S.p[0].modgate;
 if(act.cast(aim.k,p.x,p.y,aim.i)){aim=false;if(!(broke&&!peaceOn(S.p[0]))&&!(held&&!S.p[0].modgate)&&!(!held&&S.p[0].modgate))say('')} // 연구가 실패하거나 완료된 안내는 지우지 않음
 else say(aim.k=='cronus'&&S.phase=='round'&&typeof swallowPick(0,p.x,p.y)=='string'?swallowPick(0,p.x,p.y):aim.k=='m_drain'?'범위 안에 보이는, 스킬이 있는 적 유닛이 없습니다.':aim.k=='m_duel'?'범위 안에 적용할 아군 유닛이 없습니다. 유닛 근처를 누르세요.':aim.k=='forge'&&S.phase=='round'?'범위 안에 소모할 아군 골렘이 없습니다. 골렘 근처를 누르세요.':aim.k=='whirl'?'범위 안에 휠윈드를 쓸 수 있는 아군 근접 유닛이 없습니다. 근접 유닛 근처를 누르세요.':aim.k=='defile'?'근처에 저주할 수 있는 아군 유닛이 없습니다. 환영, 마차, 상자를 든 유닛, 이미 저주받거나 침묵에 걸린 유닛은 고를 수 없습니다.':aim.k=='sacrifice'?'근처에 체력이 가득 찬 아군 유닛이 없습니다. 다치지 않은 유닛 근처를 누르세요.':aim.k=='shield'&&blessed(0,'shield',p.x,p.y).length?'범위 안의 아군은 이미 방어막이 가득합니다.':aim.k=='vanish'&&S.phase=='round'?'범위 안에 숨을 수 있는 아군이 없습니다. 공중 유닛, 적 건물 가까이에 있거나 빙결 같은 방해 효과에 걸린 유닛은 숨지 못합니다.':SPELLS[aim.k].ally?'범위 안에 아군 유닛이 없습니다. 유닛 근처를 누르세요.':aim.k=='chain'&&S.phase=='round'?'근처에 보이는 적 유닛이 없습니다. 적 유닛 근처를 누르세요.':'지금은 쓸 수 없습니다.');
}
// 손가락 조작. 두 손가락: 확대, 축소, 시점 이동. 하던 조작은 없던 것으로 함. 한 손가락: 잘못 누르기 쉬우므로 쓰거나 놓는 일은 손을 뗄 때 함
const SLOP=6,TOUCH_SLOP=12,LIFT=36,BOX_HOLD=350; // 끌기로 보는 거리(마우스, 손가락), 끄는 것을 손가락보다 위에 보여 주는 거리, 확대한 화면에서 네모 선택이 시작되기까지 누르고 있는 시간(ms)
const slopOf=e=>e.pointerType=='touch'?TOUCH_SLOP:SLOP;
const over=e=>document.elementFromPoint(e.clientX,e.clientY)===cv;
// 끌고 있는 것이 놓일 화면 위치. 손가락에 가려지지 않게 조금 위
const aimPoint=e=>e.pointerType=='touch'&&drag&&drag.moved?{clientX:e.clientX,clientY:e.clientY-LIFT}:e;
const fingers=new Map();let pinch=null,before=null,peek=null; // pinch: 두 손가락 조작 {n, x, y, d}. 손가락을 모두 뗄 때까지 이어짐. before: 누르기 전에 고른 것, peek: 끌지 않고 떼면 정보를 보여 줄 유닛이나 건물, 본부
const grip=()=>{const l=[...fingers.values()].slice(0,2),x=l.reduce((n,f)=>n+f.x,0)/l.length,y=l.reduce((n,f)=>n+f.y,0)/l.length;return{n:l.length,x,y,d:l.length>1?Math.hypot(l[0].x-l[1].x,l[0].y-l[1].y):0}};
window.addEventListener('pointerdown',e=>{
 if(e.pointerType!='touch')return;if(e.isPrimary){fingers.clear();pinch=null}
 const first=!fingers.size,on=e.target===cv;if(!first&&!pinch&&!([...fingers.values()].every(f=>f.on)&&on)){if(on||e.target.closest('#tray,#tactics,#miracles'))e.stopPropagation();return} // 한 손가락으로 끄는 동안 다른 손가락이 닿은 것은 무시
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,on});if(first)return;
 e.stopPropagation();e.preventDefault();
 if(!pinch){clearTimeout(pan?.hold);tap=drag=lasso=pan=peek=mouse=null;if(before){sel=before.sel;group=before.group}}
 pinch=grip();
},true);
window.addEventListener('pointermove',e=>{
 const f=fingers.get(e.pointerId);if(e.pointerType=='touch'&&!f){e.stopImmediatePropagation();return}
 if(f){f.x=e.clientX;f.y=e.clientY}if(!pinch)return;
 e.stopImmediatePropagation();const was=pinch,now=pinch=grip();
 if(now.n===was.n)zoomAt(was.d>20&&now.d>20?zoom*now.d/was.d:zoom,{clientX:was.x,clientY:was.y},{clientX:now.x,clientY:now.y});
},true);
for(const type of['pointerup','pointercancel'])window.addEventListener(type,e=>{
 if(e.pointerType!='touch')return;const mine=fingers.delete(e.pointerId);if(!pinch){if(!mine)e.stopImmediatePropagation();return}
 e.stopImmediatePropagation();pinch=fingers.size?grip():null;
},true);
// 아이폰: 두 손가락이나 두 번 누르기로 페이지 자체가 커지면 되돌리기 어려우므로 막음 (다른 기기는 style.css의 touch-action)
for(const type of['gesturestart','gesturechange'])document.addEventListener(type,e=>e.preventDefault(),{passive:false});
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
// 손가락이면 제자리에서 뗄 때, 마우스면 바로 실행. 손가락을 끌면 대신 화면이 움직임
function press(e,run){if(e.pointerType!='touch'){run();return}tap={x:e.clientX,y:e.clientY,run};if(canPan())pan={p:pos(e),sx:e.clientX,sy:e.clientY}}
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();const p=pos(e);peek=null;before={sel,group};
 if(aim){
  if(e.pointerType!='touch'){castAt(p);return}
  drag={type:aim.k,spell:true,press:true,sx:e.clientX,sy:e.clientY,moved:false,at:null};mouse={clientX:e.clientX,clientY:e.clientY};return} // 손가락: 끌면서 범위를 보고, 떼면 사용
 if(sel&&ITEMS[sel.type]){const o=sel.item,q=local(e);press(e,()=>giveGear(o,q));return}
 const h=pick(e),mine=h&&UNITS[h.type],team=picks();
 if(e.shiftKey&&movable().length){
  const now=team.length?team:sel&&UNITS[sel.type]&&sel.item.lane!==null?[sel.item]:[];sel=null;group=now;
  if(mine){group=now.includes(h.item)?now.filter(u=>u!==h.item):[...now,h.item];teamSay()}else lasso={a:local(e),b:local(e),add:now};
  return}
 if(sel&&canRide(sel.type)&&h&&UNITS[h.type]?.cargo){press(e,()=>put({x:h.item.x,y:h.item.y}));return} // 유닛을 고른 뒤 마차를 누르면 탐
 const run=!sel&&!team.length?runnerAt(local(e)):null;if(run&&(!h||h.d>10*mk)){press(e,()=>{if(act.unload(run))say('마차에서 병사가 내립니다.')});return}
 if(mine&&team.includes(h.item)){sel=null;drag={type:h.type,item:h.item,team:true,sx:e.clientX,sy:e.clientY,moved:false,at:null};return}
 if(team.length&&(!h||h.d>10*mk)&&teamSpots(team,p)){lasso={a:local(e),b:local(e),add:[],to:p};return} // 끌지 않고 떼면 그곳으로 옮김
 if(sel&&(!h||(h.item!==sel.item&&h.d>10*mk))){const q=local(e);press(e,()=>{
  const at=lookAt(q),placed=sel.item.lane!==null||!!sel.item.ghost&&S.phase=='round';if(at&&at.u!==sel.item&&!UNITS[sel.type]?.cargo&&(spotLane(sel.type,p)===null||BUILDINGS[sel.type]&&isSite(at.u))){sel=null;say('');viewUnit(at.u);return} // 놓을 수 없는 곳의 유닛이나 건물, 본부를 누르면 정보를 봄
  put(p);if(sel&&placed&&!(sel.item.ghost&&dist(sel.item,p)<60)){sel=null;viewUnit(null)}});return} // 이미 배치한 것은 놓을 수 없는 곳을 누르면 선택을 풂
 const seen=lookAt(local(e));peek={u:seen&&(!h||mine&&!isSite(seen.u)&&seen.d<h.d||!mine&&!isSite(seen.u)&&seen.d<=h.d)?seen.u:h?h.item:null,x:e.clientX,y:e.clientY};
 if(h){grab(h.type,h.item,e,!!h.item.ghost&&!!sel&&sel.item===h.item);return}
 const box=movable().length&&dist(p,S.p[0].base)<=boxR(),lay=()=>lasso={a:local(e),b:local(e),add:[]};
 if(box&&!(e.pointerType=='touch'&&zoom>1.01&&!WIDE))lay();
 else if(canPan()){pan={p,sx:e.clientX,sy:e.clientY};
  if(box){const me=pan;pan.hold=setTimeout(()=>{if(pan!==me||me.moved)return;pan=null;lay();lasso.held=true;say('끌어서 옮길 유닛을 네모로 감싸세요.');navigator.vibrate?.(15)},BOX_HOLD)}} // 휴대폰에서 확대했을 때는 끌면 시점이 움직이고, 누르고 있다가 끌면 네모 선택
 else group=[];
});
let mouse=null; // 지도 위에 있는 마우스 위치 (주문 범위 미리보기용, 지도 밖이면 null)
window.addEventListener('pointermove',e=>{
 if(drag&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>slopOf(e))drag.moved=true;
 const at=aimPoint(e);mouse=over(at)?{clientX:at.clientX,clientY:at.clientY}:null;
 if(lasso){lasso.b=local(e);if(Math.hypot(lasso.b.x-lasso.a.x,lasso.b.y-lasso.a.y)>slopOf(e))lasso.moved=true;return}
 if(pan){if(!pan.moved){if(Math.hypot(e.clientX-pan.sx,e.clientY-pan.sy)<=slopOf(e))return;pan.moved=true;if(e.pointerType=='touch')pan.p=pos(e)}const q=pos(e);moveLook(look.x-(q.x-pan.p.x)/50,look.z-(q.y-pan.p.y)/50);return}
 if(!drag)return;
 if(drag.moved&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('#panel'))drag.out=true; // 조작 창 밖으로 나온 뒤에야 큰 판매 칸이 열림. 대기 칸에서 막 집은 것이 바로 팔리지 않게 함
 drag.sell=(!drag.spell||!!drag.item)&&overSell(e);drag.cx=at.clientX;drag.cy=at.clientY;drag.at=mouse&&!drag.sell?pos(at):null;
});
window.addEventListener('pointerup',e=>{
 clearTimeout(pan?.hold);const at=aimPoint(e),on=over(at); // at: 끌던 것이 놓이는 곳, on: 그곳이 지도인지
 if(tap){const t=tap;tap=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<=10){pan=null;if(e.pointerType!='mouse')mouse=null;t.run();return}}
 // 끌지 않고 뗌: 그곳의 유닛이나 건물, 본부의 정보를 보여 주고, 없으면 닫음
 if(peek){const q=peek;peek=null;if(!lasso?.held&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<=slopOf(e)&&!drag?.moved){viewUnit(q.u);if(q.u&&drag&&drag.item!==q.u){drag=null;sel=before.sel;say('')}}}
 if(pan&&!pan.moved&&group.length){group=[];say('')} // 먼 빈 곳을 누르면 선택을 풂
 pan=null;if(e.pointerType!='mouse')mouse=null;
 if(lasso){
  if(lasso.moved)group=boxed();else if(lasso.to){const p=lasso.to;lasso=null;moveTeam(p);return}else group=lasso.add;
  lasso=null;teamSay();return}
 if(drag&&drag.team){
  if(drag.moved&&picks().length){
   if(overSell(e)){const list=[...picks()],no=list.map(u=>noSell(0,u)).find(t=>t),sold=list.filter(u=>act.sell(u)),n=sold.reduce((n,u)=>n+sellPrice(u),0);group=[];say(sold.length||!no?sold.length+'기 판매: +'+n+'골드':no)}
   else if(on)moveTeam(pos(at))}
  drag=null;return}
 if(drag&&drag.spell){
  if(drag.moved&&drag.item&&overSell(e)){aim=false;const n=sellPrice(drag.item);if(act.sell(drag.item))say(nameOf(drag.type)+' 판매: +'+n+'골드')}
  else if(aim&&(drag.moved||drag.press)&&on)castAt(pos(at));
  else if(drag.moved||drag.again){aim=false;say('')} // 지도 밖에 놓거나 같은 주문을 다시 누르면 취소
  drag=null;return;
 }
 if(drag&&drag.gear){
  if(drag.moved){const o=drag.item,n=sellPrice(o),to=trayGear(e);
   if(to&&to!==o)stackGear(o,to);else if(on&&!overSell(e))giveGear(o,local(at));else say(overSell(e)?act.sell(o)?nameOf(drag.type)+' 판매: +'+n+'골드':'지금은 팔 수 없습니다.':'');sel=null}
  else if(drag.again){sel=null;say('')} // 같은 아이템을 다시 누르면 취소
  drag=null;return}
 if(drag&&drag.stock){const o=drag.item,n=sellPrice(o);if(drag.moved&&overSell(e)&&act.sell(o))say(nameOf(o.kind)+' 판매: +'+n+'골드');drag=null;return}
 if(drag&&drag.moved&&on&&!overSell(e))put(pos(at));
 if(drag&&drag.moved&&overSell(e)){const o=drag.item,n=sellPrice(o);if(act.sell(o))say(nameOf(o.kind)+' 판매: +'+n+'골드');else if(UNITS[o.kind]&&UNITS[o.kind].levy)say('왕실 보병은 팔 수 없습니다. 돌려보내려면 총동원령을 해제하세요.');else if(noSell(0,o))say(noSell(0,o))}
 if(drag&&!drag.moved&&drag.again&&drag.item.ghost&&S.phase=='prep')put({x:drag.item.x,y:drag.item.y});
 if(drag&&(drag.moved||fixed(drag)))sel=null;
 drag=null;
});
window.addEventListener('pointercancel',()=>{clearTimeout(pan?.hold);tap=peek=null;if(drag&&drag.spell)aim=false;drag=null;sel=null;pan=lasso=null});
$('#zoom').onclick=()=>{stepZoom(1);if(zoom>1)say(WIDE?'빈 곳을 끌면 화면이 움직입니다.':'빈 곳을 끌면 화면이 움직이고, 두 손가락으로 벌리거나 오므리면 확대, 축소됩니다.')};
$('#zoomOut').onclick=()=>stepZoom(-1);
// 상점은 세력을 고를 때마다 새로 만들어지므로 바깥에서 받음
$('#shop').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cat)pickCat(+b.dataset.cat);else if(b.dataset.page)shopTier[shopTab]=+b.dataset.page;
 else{
  const k=b.dataset.buy,name=b.dataset.name;if(isOff(b)){say(name+': '+whyNot(k));return}
  const full=UNITS[k]?laneNo(0,{kind:k,lane:null},1):'';
  if(act.buy(k))say(UNITS[k]?.wake?full:full?full+' 대기 칸에서 다른 길로 끌어다 놓으세요.':UNITS[k]?josa(name,'을','를')+' 가운데 길에 배치했습니다. '+(S.phase=='prep'?'':'다음 턴부터 출격합니다. ')+'끌어서 옮길 수 있습니다.':josa(name,'을','를')+' 샀습니다. '+(ITEMS[k]?.tower?'대기 칸에서 놓아 둔 공격 건물에 끌어다 놓으세요.':ITEMS[k]?'대기 칸에서 배치한 유닛에게 끌어다 놓으세요.':BUILDINGS[k]?!isGuest()&&!S.p[0].towers.at(-1).ghost?'빈자리가 없어 대기 칸에 있습니다. 지도로 끌어다 놓으세요.':S.phase=='prep'?'맵에 흐릿하게 보이는 건물을 끌어서 놓거나, 두 번 눌러 그 자리에 놓으세요.':'맵에 흐릿하게 보이는 건물을 끌어서 자리를 정한 뒤 \'짓기\'를 누르세요. 짓는 데 '+secs(BUILD.time)+'가 걸립니다.':S.phase=='prep'?'라운드가 시작되면 쓸 수 있습니다.':SPELLS[k].recharge?'쓴 뒤에는 신앙심을 '+SPELLS[k].recharge+' 더 얻어야 다시 쓸 수 있습니다.':SPELLS[k].uses?'이번 라운드에는 '+(isGuest()?usesIfBought:spellLeft)(S.p[0],k)+'번 쓸 수 있습니다.':'대기 칸에서 바로 쓸 수 있습니다.'))}
});
// 구매 버튼을 오른쪽 클릭: 그 종류를 하나 팖 (info.js에서 부름). 아직 배치하지 않은 것 → 장비가 없는 것 → 나중에 산 것 순서로 고름
function sellOne(k){
 const P=S.p[0],name=nameOf(k),all=SPELLS[k]?P.spells[k].map(()=>({kind:k,lane:null})):(UNITS[k]?P.roster:ITEMS[k]?P.items:P.towers).filter(o=>o.kind==k);
 if(!all.length){say(name+': 팔 것이 없습니다. '+(ITEMS[k]&&haveOf(P,k)?ITEMS[k].tower?'건물에 단 것은 그 건물을 팔아야 돌아옵니다.':'유닛에게 준 것은 그 유닛을 팔아야 돌아옵니다.':'설명은 Ctrl을 누른 채로 오른쪽 클릭하세요.'));return}
 const rank=o=>(o.lane===null?2:0)+(o.items&&o.items.length||o.free?0:1),o=all.reverse().filter(o=>!noSell(0,o)).sort((a,b)=>rank(b)-rank(a))[0];
 if(!o){say(noSell(0,all[0]));return}
 const n=sellPrice(o),at=o.lane===null?'':' ('+NAMES[o.lane]+')';if(!act.sell(o)){say(name+': 지금은 팔 수 없습니다.');return}
 if(aim&&aim.k==k&&aim.i!==LOAN)aim=false;if(sel&&sel.item===o)sel=null;say(name+at+' 판매: +'+n+'골드');
}
// 되돌리기: 버튼이나 Ctrl+Z. 결과는 undo.js가 안내함
function undoLast(){
 if(S.waiting||S.over||drag)return;const e=undoNext();
 if(!e){say('되돌릴 구매나 판매가 없습니다. 이미 게임에 영향을 준 것은 되돌릴 수 없습니다.');return}
 if(e.no){say(e.no);return}
 sel=null;group=[];if(aim&&aim.k==e.kind&&aim.i!==LOAN)aim=false;act.undo(e.id);
}
$('#undo').onclick=undoLast;
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.code=='KeyZ'&&!e.target.closest?.('input')&&!S.waiting){e.preventDefault();if(!e.repeat)undoLast()}});
// 퀘스트 창: 시작 버튼을 누르면 시작, 제목을 누르면 접거나 펼침 (줄 펼치기, 고정, 모두 보기는 ui.js의 questClick)
$('#quests').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 // 연구 그만두기: 처음 누르면 한 번 더 묻고, 다른 버튼을 누르면 묻는 것을 거둠
 const ask=quitAsk;quitAsk=null;
 if(b.dataset.side)questSide=+b.dataset.side;
 else if(b.dataset.codex)openCodex(S.p[questSide].nation); // 보고 있던 진영의 세력부터
 else if(b.dataset.resetWorthier)act.resetWorthier();
 else if(b.dataset.quit){if(ask===b.dataset.quit)act.quit(ask);else quitAsk=b.dataset.quit}else if(b.dataset.keep);
 else if(b.dataset.cards)vowOpen=true;else if(b.dataset.edict)act.edict(b.dataset.edict);else if(b.dataset.quest)act.quest(b.dataset.quest);else if(b.dataset.reroll)act.reroll(b.dataset.reroll);else if(!questClick(b.dataset)){const k=b.dataset.fold;if(k)questFold[k]=k.startsWith('foe:')?!(questFold[k]??true):!folded(k)}
});
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(o=>o.classList.toggle('on',o==b))});
$('#ready').onclick=()=>{if(S.phase=='prep'&&!S.over&&!S.waiting&&!(typeof tutorCanReady=='function'&&!tutorCanReady()))act.ready()};
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'계속':'일시정지'};
