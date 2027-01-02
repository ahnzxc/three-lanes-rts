if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 정보 창(#unit): 지도에서 유닛, 건물, 설치물, 본부를 누르면 초상화, 체력, 능력치, 걸려 있는 효과를 보여 줌. 한 번에 하나만
// 배치한 내 유닛, 전장의 내 유닛, 보이는 상대 유닛을 볼 수 있음. 보기만 하는 창이라 게임에는 영향이 없음
// 상대 유닛은 환영인지 짐작할 수 없게 체력을 비율로만 보여 주고, 화면에서 알 수 없는 것(치명타 확률, 마차의 병사 등)은 적지 않음
let viewed=null; // 보고 있는 것 (S.units나 내 roster의 유닛, 건물, 본부)
const isSite=o=>!!o.base||!!BUILDINGS[o.kind]; // 건물, 설치물, 본부
const isLand=o=>!!o&&!!o.landmark; // 숲속 교역소, 고대 감시탑(무적 포탑)
const waiting=u=>S.p[0].roster.includes(u); // 배치하고 출격을 기다리는 유닛
const viewOk=u=>isLand(u)?true:u.base?S.p[u.side].base===u:isSite(u)?S.p[u.side].towers.includes(u)&&u.hp>0&&(u.lane!==null?!u.side||seenBy(eyes(0),u):!u.side&&u.ghost):waiting(u)?u.lane!==null&&!u.ride:S.units.includes(u)&&u.hp>0&&(!u.side||seenBy(eyes(0),u));
function viewUnit(u){viewed=u||null}
// 화면 위치 q에서 가장 가까운 전장의 유닛 {u, d} (없으면 null)
function unitAt(q){
 const mine=eyes(0);let best=null,bd=20*Math.max(1,mk);
 for(const u of S.units){
  if(u.hp<=0||u.side&&!seenBy(mine,u))continue;
  const a=scr(u.x,u.y),b=scr(u.x,u.y,headOf(u)),t=Math.max(0,Math.min(1,(a.y-q.y)/(a.y-b.y||1))),d=Math.hypot(q.x-a.x-(b.x-a.x)*t,q.y-a.y-(b.y-a.y)*t); // 발밑부터 머리까지의 선과의 거리
  if(d<=bd){bd=d;best={u,d}}}
 return best;
}

// 화면 위치 q에 있는 건물이나 본부 {u, d}. 모형의 바닥부터 꼭대기까지의 선과의 거리로 고름. 본부는 다른 것이 없을 때만
function siteAt(q){
 const mine=eyes(0);let best=null,bd=1e9;
 const test=(t,from,to,w)=>{const a=scr(t.x,t.y,from),b=scr(t.x,t.y,to),k=Math.max(0,Math.min(1,(a.y-q.y)/(a.y-b.y||1))),d=Math.hypot(q.x-a.x-(b.x-a.x)*k,q.y-a.y-(b.y-a.y)*k);if(d<=Math.max(10,scr(t.x+w,t.y).x-scr(t.x,t.y).x)&&d<bd){bd=d;best={u:t,d}}};
 for(const P of S.p)for(const t of P.towers){
  if(t.lane===null||t.hp<=0||t.side&&!seenBy(mine,t))continue;
  if(t.dir){ // 설치물은 길을 가로지르는 막대
   const w=WALL_W*laneK(t.lane),a=scr(t.x-t.dir.y*w,t.y+t.dir.x*w,.4),b=scr(t.x+t.dir.y*w,t.y-t.dir.x*w,.4),dx=b.x-a.x,dy=b.y-a.y,k=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(q.x-a.x-dx*k,q.y-a.y-dy*k);
   if(d<=Math.max(10,14*mk)&&d<bd){bd=d;best={u:t,d}}
  }else test(t,0,(PLANETS.includes(t.kind)?2.6:1.8)*buildingSize(t.kind),26)}
 if(!best)for(const P of S.p){test(P.base,0,2.6,62);if(best){best.d=1e9;break}}
 return best;
}
// 화면 위치 q에 있는 숲 랜드마크 (숲속 교역소, 고대 감시탑)
function landmarkAt(q){
 const hit=(o,rad,h)=>{const a=scr(o.x,o.y,0),b=scr(o.x,o.y,h),w=Math.max(16,scr(o.x+rad,o.y).x-a.x),k=Math.max(0,Math.min(1,(a.y-q.y)/(a.y-b.y||1))),d=Math.hypot(q.x-a.x-(b.x-a.x)*k,q.y-a.y-(b.y-a.y)*k);return d<=w?d:1e9};
 const dm=hit(MARKET_AT,62,1.5);if(dm<1e9)return{u:{landmark:'market',x:MARKET_AT.x,y:MARKET_AT.y},d:dm};
 const dp=hit(OUTPOST,42,2.4);if(dp<1e9)return{u:{landmark:'turret',x:OUTPOST.x,y:OUTPOST.y},d:dp};
 return null;
}
// 화면 위치 q에서 정보를 볼 것. 겹치면 유닛을 먼저 고르되, 건물의 한가운데를 눌렀으면 건물. 없으면 숲 랜드마크
function lookAt(q){const u=unitAt(q),t=siteAt(q);return u&&(!t||u.d<=t.d+6)?u:t||landmarkAt(q)}

// 초상화: 유닛의 모형을 따로 한 번 그려 그림으로 저장해 둠
const FACE=224,faces={},studio=new T.Scene(),shotCam=new T.PerspectiveCamera(24,1,.1,100);let faceRT=null;
studio.add(new T.HemisphereLight(0xffffff,0x556677,.72));{const l=new T.DirectionalLight(0xffffff,.45);l.position.set(-3,6,6);studio.add(l)}
function faceOf(u){
 if(isSite(u))return faceOfSite(u);
 const side=u.side||0,key=[u.kind,side,UNITS[u.kind].stack?S.p[side].rank:0,gearOf(u,'air')>0?1:0,UNITS[u.kind].trio?[u.lane,witchLevel(u)]:0,u.turned?1:0].join();if(faces[key])return faces[key];
 const m=make(u.kind,side);sizeUnit(m,u.kind,side,u);m.scale.setScalar(1);m.rotation.y=-.35;studio.add(m);m.updateMatrixWorld(true);
 // 몸통을 기준으로, 큰 무기나 날개가 있어도 얼굴이 작아지지 않게 위쪽 몸을 크게 담음
 const box=new T.Box3(),seen=o=>{if(!o.visible)return;if(o.isMesh)box.union(new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld));o.children.forEach(seen)};seen(m.userData.body||m); // 보이지 않는 장식(진화하기 전 용사의 빛)은 뺌
 const h=box.max.y-box.min.y,w=Math.max(box.max.x-box.min.x,.8),size=Math.max(h*.78,Math.min(w,h*1.15)),y=box.max.y-size*.44,x=(box.max.x+box.min.x)/2,far=size/2/Math.tan(Math.PI*12/180)*1.12+(box.max.z-box.min.z)/2;
 shotCam.position.set(x,y+far*.2,far);shotCam.lookAt(x,y,0);
 return faces[key]=develop(m);
}
// 건물과 본부: 전체가 다 보이게 담음
const HALLS={kingdom:castle,holy:cathedral,academy:magetower,union:hornhall};
function faceOfSite(t){
 const side=t.side,kind=t.base?S.p[side].nation||'kingdom':shapeOf(t),key=['site',kind,side].join();if(faces[key])return faces[key];
 const m=t.base?HALLS[kind](COL[side]):make(kind,side);m.rotation.y=t.base?0:-.35;studio.add(m);m.updateMatrixWorld(true);
 const box=new T.Box3(),seen=o=>{if(!o.visible)return;if(o.isMesh&&o.geometry!==blobG)box.union(new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld));o.children.forEach(seen)};seen(m); // 바닥의 진영 표시는 뺌
 const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()),far=Math.max(s.y*1.08,s.x*.92,s.z*.7)/2/Math.tan(Math.PI*12/180)*1.08+s.z/2;
 shotCam.position.set(c.x,c.y+far*.32,c.z+far);shotCam.lookAt(c);
 return faces[key]=develop(m);
}
// studio에 넣은 모형 m을 shotCam으로 찍어 그림으로 바꾸고, 모형을 치움
function develop(m){
 faceRT=faceRT||new T.WebGLRenderTarget(FACE,FACE);
 const col=R.getClearColor(new T.Color()).clone(),alpha=R.getClearAlpha(),px=new Uint8Array(FACE*FACE*4);
 R.setRenderTarget(faceRT);R.setClearColor(0,0);R.clear();R.render(studio,shotCam);R.readRenderTargetPixels(faceRT,0,0,FACE,FACE,px);R.setRenderTarget(null);R.setClearColor(col,alpha);studio.remove(m);
 const c=document.createElement('canvas'),x2=c.getContext('2d'),img=x2.createImageData(FACE,FACE);c.width=c.height=FACE;
 for(let r=0;r<FACE;r++)img.data.set(px.subarray((FACE-1-r)*FACE*4,(FACE-r)*FACE*4),r*FACE*4); // 위아래가 뒤집혀 있음
 x2.putImageData(img,0,0);return c.toDataURL();
}

const near1=n=>Math.round(n*10)/10,pct=n=>Math.round(n*100)+'%';
// 지금의 능력치: [이름, 값, 평소보다 좋으면 1, 나쁘면 -1]
// 유닛의 타입 태그 [이름, 하는 일]. 이미 게임의 규칙에서 쓰는 분류만 보여 줌. 근접과 원거리는 공격하는 유닛만
const RACES={undead:['언데드','성불과 퇴치에 피해를 받음'],demon:['악마','퇴치에 피해를 받음'],angel:['천사','퇴치에 피해를 받음'],dragon:['용','용의 종족']};
function typeTags(u){
 const st=UNITS[u.kind];if(!st)return[];
 return[isLegend(u.kind)&&['전설 유닛',LEGEND_TEXT+'. 처음 전장에 나올 때 양쪽에, 배치에서 빠지면 상대에게 알려짐'+(lofty(u.kind,u.side||0)?'. 공간 왜곡기와 차원 단층에 옮겨지지 않고, 환영으로 복제되거나 흉물이 되지 않음'+(st.cargo?'':'. 기절, 수면, 속박, 침묵 시간 -'+pct(1-LEGEND.hold)):st.stack?'. 깨어난 용사부터 전설 유닛의 내성이 생김':'')],st.atk&&(st.range<50?['근접','밀집을 근접끼리 셈']:['원거리','밀집을 원거리끼리 셈']),
  airUnit(u)&&['공중','대부분의 근접 유닛과 지상 전용 건물이 공격하지 못함'],
  BIG_SHOVE.includes(u.kind)&&['대형','절반만 밀려나고, 공간 왜곡기와 차원 단층에 옮겨지지 않음'],
  RACES[st.race],st.golem&&['골렘','골렘 연구와 골렘 창조의 대상'],st.magic&&['마법생물','상대의 무효화 영역에서 받는 피해 증가']].filter(Boolean);
}
function viewStats(u){
 const st=UNITS[u.kind],P=S.p[u.side||0],wait=waiting(u),list=[],vs=(v,base)=>Math.abs(v-base)<.05?0:v>base?1:-1;
 if(st.atk){const n=wait?atkOf(u):atkOf(u)*bloodOf(u)*(u.cowed>0?TROVE.cards.dFear.weak:1)*(u.wither>0?SPELLS.wither.weak:1)*power();list.push([st.blast?'자폭':'공격',near1(n),vs(n,st.atk)])}
 if(st.cd&&st.atk&&!st.blast){const q=wait?1+gearOf(u,'haste'):viewTempo(u);list.push(['간격',secs(st.cd/q,2),vs(q*10,10)])}
 if(st.jest){const q=st.jest,left=u.mirrorCd||0;list.push(['공격','없음',0],['감지 범위',q.r,0],['반사 위력',pct(q.rate),0]);if(!wait)list.push(['조롱의 거울',left>0?secsLeft(left)+' 뒤':'준비됨',left>0?-1:1])}
 else if(st.range>=30)list.push(['사거리',Math.round(st.range),0]);
 if(st.sunder)list.push(['보호막 피해','×'+st.sunder,1]);
 if(st.siegeFar)list.push(['건물 사거리',Math.round(st.siegeFar),0]);
 if(!u.side&&st.atk&&!st.blast){const c=CRIT+(traitOf(u,'crit')||0)+(u.edge||0)+BOON.crit*boon(0,'justice')+(st.race=='undead'?BOON.undead*boon(0,'forbidden'):0);list.push(['치명타',pct(c),vs(c*100,CRIT*100)])}
 if(st.ring){const cur=wait?st.ring.r:ringRadius(u),on=!wait&&ringOn(u);list.push(['불의 고리',st.ring.dmg+' / '+secs(st.ring.every),on?1:-1]);list.push(['고리 범위',cur+'/'+st.ring.max+(wait?'':' '+(on?'켜짐':'꺼짐')),cur>st.ring.r?1:0])}
 if(st.regen)list.push(['지속 회복',secs(st.regen.every)+'마다 '+near1(st.regen.rate*100)+'%',1]);if(st.decay)list.push(['붕괴',secs(st.decay.every)+'마다 -'+pct(st.decay.rate),-1]);if(st.chips)list.push(['뼈 파편',pct(st.chips.rate)+' (범위 '+st.chips.r+')',0]);if(st.prowl)list.push(['건물 우선',st.prowl+' 안',0]);if(u.bones)list.push(['쓴 무덤',u.bones+'기',1]);
 if(st.rain)list.push(['얼음비',st.rain.dmg+' / '+secs(st.rain.gap),0]);
 if(st.carry&&!wait&&u.carry=='saturn')list.push(['운석 피해',starDmg(u),u.ringUp>0?1:0]);
 if(st.hushDeath)list.push(['사망 침묵',secs(st.hushDeath.time)+' (범위 '+st.hushDeath.r+')',0]);
 if(st.sin&&!u.turned)list.push(['쓰러지면 배신',secs(st.sin.wait)+' 뒤',-1],['에너지 주기','+'+st.sin.energy+' (범위 '+st.sin.r+')',1]);
 if(st.skill?.hurl){const q=st.skill.hurl;list.push(['던지는 거리',q.min+'~'+q.max,0],['착지 피해','최대 '+q.most,0])}
 if(st.hurry)list.push(['가속 오라','+'+pct(st.hurry.per)+'씩',0]);
 if(st.dirge)list.push(['장송 강화','범위 '+st.dirge.r,0]);
 if(st.devour&&!wait)list.push(['포식',u.ate?nameOf(u.ate)+(u.ateAge>=st.devour.full?' ×2':' ('+Math.floor((u.ateAge||0)/TEMPO)+'/'+secs(st.devour.full)+')'):u.revived?'불가':'대기',u.ate?1:0]);
 return list;
}
// 상대의 것은 보이지 않는 지휘관이나, 상대가 차지한 줄 모르는 거점의 효과를 빼고 셈
const auraOn=u=>u.mirAura>0||S.units.some(c=>c.aura>0&&c.side==u.side&&c.hp>0&&(!c.side||seenBy(eyes(0),c))&&dist(c,u)<=UNITS[c.kind].skill.aura.r);
const hillOn=u=>hillTempo(u)>1&&(!u.side||POSTS.some((q,i)=>S.posts[i].known[0]===1&&dist(q,u)<=QUESTS.hillking.rally.r));
// 공중 유닛 종류의 공격 속도. 상대의 것은 보이는 유닛만 세고, 환영인 것이 드러나지 않게 환영도 셈
const viewFlock=u=>!u.side?flockUnit(u)?flockNow(0):0:S.p[1].quests.blackcat?.done&&flockKind(u.kind)&&airUnit(u)?flockRate(kindsOf(S.units.filter(o=>o.side===1&&o.hp>0&&flockKind(o.kind)&&airUnit(o)&&seenBy(eyes(0),o)))):0;
const viewTempo=u=>chillSlow(u)*(1+gearOf(u,'haste'))*(1+(u.hurry||0))*(u.haste>0?SPELLS.haste.rate:1)*(auraOn(u)?1+UNITS.commander.skill.aura.haste:1)*(hillOn(u)?hillTempo(u):1)*airTempo(u)*(1+viewFlock(u))*(u.reborn===2?1+UNITS.beast.revive.haste:1)*(inBloodSea(u,true)?UNITS.beast.bloodSea.allyHaste:1);
// 걸려 있는 효과: [이름, 종류(good, bad, 그 밖은 빈 글), 남은 시간]. 새 효과를 만들면 여기에도 추가할 것
// PvP의 참가자는 걸렸는지만 받으므로(값이 1) 남은 시간을 적지 않음
const VIEW_FX=[
 ['bound','깨어나는 중',''],['span','남은 시간',''],['miracle','불멸','good'],['shield','방어막','good',u=>Math.ceil(u.shield)],['taunt','도발','good'],['charge','돌격 진형','good'],['whirl','휠윈드','good',()=>''],['breath','불 뿜기','good'],['haste','시간 가속','good'],['swift','기습','good'],['rush','전력 질주','good'],['ignite','점화','good'],['regen','치유','good'],['recover','회복','good'],['veil','은신','good'],
 ['guilt','죄책감','bad',u=>u.guilt>=BUILDINGS.censer.smoke.max?'다음 공격 빗나감':u.guilt+'/'+BUILDINGS.censer.smoke.max],['stigma','성흔','bad',()=>'유닛에게 맞으면 피해 +'+BUILDINGS.stigmata.brand.dmg],['elw','속성 보호막','good',u=>Math.ceil(u.elw)],
 ['fissure','균열','bad',u=>(isGuest()?'':secsLeft(u.fissure)+' · ')+'보호막 -'+pct(1-fissureOf().cut)],
 ['encase','결정화','good',u=>!isGuest()?secsLeft(u.encase)+' · 행동 불가':'행동 불가'],['iso','시간 격리','',u=>!isGuest()?secsLeft(u.iso)+' · 무적':'무적'],['isoGuard','격리 면역',''],['dizzy','공간 멀미',''],
 ['defile','흉물로 변하는 중','bad',u=>secsLeft(u.defile)],['stun','기절','bad'],['sleep','수면','bad'],['net','그물','bad'],['root','속박','bad'],['dread','공포','bad'],['cowed','위축','bad'],['chill','빙결','bad'],['flame','화상','bad'],['wither','노쇠','bad'],['hush','침묵','bad'],['silence','에너지 봉인','bad'],['plague','역병','bad'],['siphon','마나 표식','bad'],['brand','마법 표식','bad',()=>'스킬 직전 에너지 -'+UNITS.manathief.brand.cost],['prey','사냥감','bad'],['taunted','도발됨','bad']];
function viewFx(u){
 const list=[],add=(on,name,type,more='')=>{if(on)list.push([name,type,more])},P=S.p[u.side||0],st=UNITS[u.kind];
 (u.items||[]).forEach(o=>add(true,nameOf(o.kind),'gear',ITEMS[o.kind].guts&&!waiting(u)?u.embered?'버팀 사용함':'버팀 남음':o.free&&waiting(u)?'무료':''));if(waiting(u))return list;
 add(st.stack&&P.stacks>0,'스택','good',P.stacks);add(u.rage>0,'공격력','good','+'+u.rage);add(u.edge>0,'강화','good',Math.round(u.edge/UNITS.spellblade.skill.empower.crit));add(u.count>0,'합친 골렘','good',u.count);
 add(u.solo,'일당백','good',lone(u)?'':'쉬는 중');add(auraOn(u),'지휘 오라','good');add(hillOn(u),'언덕의 왕','good');add(airTempo(u)>1,'대공 경계','good','공속 +'+pct(QUESTS.skywatch.haste));{const n=viewFlock(u);add(n>0,QUESTS.blackcat.name,'good','공속 +'+pct(n))}add(P.blood>0,'용의 피','good');add(u.runed,'룬 충전','good');
 add(u.duelCrit>0,'확정 치명타','good','×'+u.duelCrit);add(u.tSlow>0,'둔화','bad','-'+Math.round((u.tSlowRate||0)*100)+'%');add(P.horn>0,'행군 피리','good','+'+pct(MARKET_ITEMS.m_horn.speed));
 {const o=studyOf(u);add(o&&(!o.side||seenBy(eyes(0),o)),'약점 분석','bad',o?'받는 피해 +'+Math.round(studyRate(o,u)*1000)/10+'%':'')}add(u.chill>0&&u.bitter>0,'빙벽의 냉기','bad','이동·공속 -'+pct(1-SPELLS.iceform.slow));
 add(u.chest,u.egg?'용의 알 운반 중':'보물 운반 중','bad','이속↓ · 피해 +'+pct(CARRY.vuln-1)+' · 노출');
 add(u.kind=='gnawer'&&whelpK(u.side)>1,QUESTS.drakestudy.name,'good','체력·공 +'+pct(DRAKE.whelp));
 add(u.homeGuard&&u.kind=='gnawer','본부 수비','good','피해 -'+pct(1-GNAWER.homeGuard.dmg)+' · 공 +'+pct(GNAWER.homeGuard.atk-1)+' · 이속 +'+pct(GNAWER.homeGuard.speed-1));
 add(u.hurry>0,'가속 오라','good','공속 +'+pct(u.hurry||0));add(u.borrowed,'내일에서 옴','','다시 부를 수 없음');
 add(u.merc>0,'용병','gear',secsLeft(u.merc)+' 뒤 떠남');add(u.carry&&!u.phantom,'든 행성','gear',u.carry?nameOf(u.carry):'');add(u.sunShots>0,'태양 각성','good','공격 '+u.sunShots+'번');add(u.netRest>0&&!isGuest(),'그물 면역','',secsLeft(u.netRest));
 add(u.turned,'배신한 배교자','','한 번만 싸움');
 add(u.reborn===1,'치명상 치유 중','good',!isGuest()&&u.reviveT?secsLeft(u.reviveT):'무적');
 add(u.reborn===2,'상처 각성','good','공속 +'+pct(UNITS.beast.revive.haste));
 add(u.heirMark,'왕위 계승 표식','good','쓰러지면 승계');add(u.heirDone,'왕위 계승됨','good');add(u.hunger>0,'굶주림','bad','공격 -'+Math.round(u.hunger*100)+'%');
 add(u.talion>0,'눈에는 눈','good',!isGuest()?secsLeft(u.talion):'');add(u.gild>0,'황금화','bad',!isGuest()?secsLeft(u.gild):'');add(u.atkPhantom&&!u.side,'거울 환영','good');add(inGarden(u),'영원의 뜰','good','체력 1 하한');add(u.eMarch||edictMarchOn(u),'패권','good',u.side?'':edictFx(0,'edictMarch'));add(u.eHold||edictHoldOn(u),'방위','good',u.side?'':edictFx(0,'edictHold'));
 add(u.kind=='bahamut'&&scaleSeen(u)>0,'성스러운 비늘','good','피해 -'+pct(scaleSeen(u)));add(u.light>0,'정화의 숨결','good');
 add(u.kind=='beast','다음 인장','gear',['전쟁','기근','죽음'][(u.seal||0)%3]);
 add(inBloodSea(u,true),'피바다 강화','good');add(inBloodSea(u,false),'피바다 둔화','bad');
 add(typeof hasLeadWard=='function'&&hasLeadWard(u),'차폐막','good',u.leadWard>=2?'마법·속성·CC 면역':'마법·CC 면역');
 for(const[k,name,type,more]of VIEW_FX)add(u[k]>0,name,type,more?more(u):!isGuest()&&u[k]<600?secsLeft(u[k]*hampOf(u,k)):'');
 return list;
}
function viewState(u){
 if(waiting(u))return UNITS[u.kind].cargo&&!ridersOf(S.p[0],u).length?'비어 있음 · 출격 안 함':u.debt?'다음 턴 결석 · '+NAMES[u.lane]:'출격 대기 · '+NAMES[u.lane];
 return u.phantom&&!u.side?'환영':u.reborn===1?'상처 치유 중':u.egg?'용의 알 운반 중':u.chest?'보물 상자 운반 중':u.grab>0?'줍는 중':u.retreat?'후퇴 중':u.iso>0?'시간이 멈춤':stopped(u)?'움직일 수 없음':u.kind=='jester'&&u.halt?'춤추는 중':u.fix&&u.halt?'수리 중':u.fighting?'전투 중':u.halt?'멈춤':NAMES[u.lane]+' 이동 중';
}
// 배치한 유닛은 출격할 때의 체력 (game.js의 sortie와 같은 식)
const bornHp=u=>{const{hp,stack,grown,zeal}=UNITS[u.kind],P=S.p[0];return((u.kind=='royal'?hp*royalMul(0):hp)+(grown?P.grown*grown:0)+(zeal?P.grace*zeal:0)+(stack?stack.hp*P.stacks:0))*(1+BOON.hp*boon(0,'devotion'))*(1+gearOf(u,'hp'))};
// 건물과 본부의 능력치. 상대의 것은 화면에서 알 수 있는 것만: 수입의 증가, 안에 있는 사람, 중첩(토성 제외)은 적지 않음
function siteStats(t){
 const list=[],add=(n,v,g=0)=>list.push([n,v,g]),sec=n=>secs(n,2);
 if(t.base){const sun=sunOf(t.side);add('공격',BASE_GUN.atk);if(sun)add('동시 타격',sun.targets+'기',1);add('간격',sec(BASE_GUN.cd));add('사거리',Math.round(rangeOf(t)),S.p[t.side].eye>0||sun?1:0);return list}
 const b=BUILDINGS[t.kind],g=gunOf(t),mine=!t.side,far=mine&&t.lane!==null&&remote(t),y=n=>mine&&t.lane!==null?yieldOf(t,n):n,up=far?1:0;
 if(b.mimic)add('흉내',t.as?nameOf(t.as):'없음',t.as?1:0);
 if(g.pool){add('떨어질 때',g.pool.hit);add('용암',g.atk)}
 else if(g.laser){const k=laserRate(t);add('공격',near1(g.atk*k),k>1?1:0)}
 else if(g.nova)add('공격',venusAtk(t),starDone(t.side)?1:0);
 else if(g.atk)add('공격',g.atk);
 if(g.cd)add('간격',sec(g.cd/towerRate(t)),t.haste>0?1:0);
 if(b.bomb){add('공격',b.bomb.dmg);add('간격',sec(b.bomb.every/towerRate(t)),t.haste>0?1:0);add('에너지',Math.floor(t.charge||0)+'/'+ENERGY.max);add('사거리','무제한');add('폭발 반경',b.bomb.splash);if(S.p[t.side].lock.on)add('적 본부','락온',1)}
 if(b.mortar){add('공격',b.mortar.dmg);add('간격',sec(b.mortar.every/towerRate(t)),t.haste>0?1:0);add('사거리',(b.mortar.min+reachMore(t))+'~'+(b.mortar.max+reachMore(t)));add('폭발 반경',b.mortar.r);if(t.blind)add('상태','사각',0)}
 if(b.rocket){const q=b.rocket;add('공격',q.dmg+'×'+q.waves);add('간격',sec(q.every/towerRate(t)),t.haste>0?1:0);add('사거리',Math.round(rangeOf(t)));add('폭발 반경',q.r);add('감속','-'+pct(1-q.slow)+' ('+sec(q.slowTime)+')');add('공격 대상','공중 전용')}
 if(b.hire&&mine&&t.guest&&S.phase=='round')add('이번 용병',nameOf(t.guest),t.hired?0:1);
 if(b.cloud){add('공격',b.cloud.dmg+'×'+b.cloud.n);add('간격',sec(b.cloud.every/towerRate(t)),t.haste>0?1:0);add('에너지',Math.floor(t.charge||0)+'/'+ENERGY.max);add('대상','윗길·가운데 거점')}
 if(g.range||b.mendAura||t.as=='moon')add(b.knell||b.avenge||b.wake||b.shove||b.mendAura||t.as=='moon'?'범위':'사거리',Math.round(rangeOf(t)));
 if(b.ground)add('공격 대상','지상 전용');
 if(b.sight)add('시야',b.sight);
 if(b.mendAura)add('회복',sec(b.mendAura.every)+'마다 '+b.mendAura.most+'기 +'+b.mendAura.hp);
 if(b.tollGold)add('턴마다',b.tollGold+'골드');
 if(b.shove||t.as=='moon')add('밀어내기',BUILDINGS.moon.shove.d);
 if(b.study){add('범위',Math.round(rangeOf(t)));add('분석',studyDone(t).length+'/'+b.study.max+'종류',studyDone(t).length?1:0);for(const[k,n]of Object.entries(t.study||{}).sort((a,b)=>b[1]-a[1]).slice(0,6))add(nameOf(k,1-t.side),n>=studyNeed(k)?'완료':n+'/'+studyNeed(k),n>=studyNeed(k)?1:0)}
 if(b.warp){add('범위',Math.round(rangeOf(t)));add('대상',b.warp.most+'기');add('밀어냄',b.warp.back);add('충전',sec(ENERGY.max/b.warp.rate/towerRate(t)),t.haste>0?1:0);if(t.cast>0)add('시전',secsTenth(t.cast),1)}
 if(t.kind=='icewall'&&t.melt>0)add('녹기까지',secsLeft(t.melt));
 if(b.avenge)add('되돌리는 피해',b.avenge);if(b.knell)add('기절',sec(b.stun));if(b.pulse)add('반격',b.pulse.dmg);if(b.armor)add('피해 감소',b.armor);
 if(b.income)add('턴마다',y(b.income)+'골드',up);
 if(b.interest)add('턴마다','보유 골드 '+pct(far?b.interest*OUTSKIRT.k:b.interest),up);
 if(b.customs&&!t.converted){ // 강화했으면 지금의 아군 전선까지 다녀올 때의 보상. 상대의 것은 전선이 드러나지 않게 비율만 보여 줌
  const q=t.envoy?b.up.tribute:b.customs,home=S.p[t.side].base,goal=t.envoy&&mine&&t.lane!==null?tributeGoal(t):null,est=t.lane!==null?Math.max(1,Math.round(Math.max(dist(t,home),goal?dist(goal,home):0)/100*q.per)):0;
  if(t.envoy)add('보상 비율','최대 거리 100당 '+q.per+'골드');if(mine||!t.envoy)add('예상 보상',(t.envoy?'약 ':'')+est+'골드');add('약탈 비율',pct(q.loot))}
 if(b.command){add('발동 주기',sec(b.command.every/towerRate(t)),t.haste>0?1:0);add('에너지',Math.floor(t.charge||0)+'/'+ENERGY.max)}
 if(b.boil){add('끓는 기름',b.boil.dmg+' / '+sec(b.boil.every/towerRate(t)));add('감속','-'+pct(1-b.boil.rate)+' ('+sec(b.boil.slow)+')')}
 // 납 차폐탑: 같은 길에 두 채면 강화됨. 상대의 두 번째 채는 보일 때만 셈
 if(b.lead){const ch=Math.floor(t.charge||0),two=S.p[t.side].towers.filter(o=>o.kind==t.kind&&o.lane===t.lane&&built(o)&&(!t.side||seenBy(eyes(0),o))).length>1;add('충전 에너지',ch+'/'+ENERGY.max,ch>=ENERGY.max?1:0);if(two)add('충전 속도','×'+b.lead.shareMul,1);add('차폐막',two?'마법·속성 면역':'마법 면역',two?1:0)}if(b.baseHp)add('턴마다','본부 체력 +'+y(b.baseHp),up);
 if(b.faith){const n=y(b.faith+(mine?BOON.faith*boon(0,'offering'):0));add('턴마다',(hasForbidden(t.side)?'죄악 ':'신앙심 ')+n,n>b.faith?1:0)}
 if(b.mana)add('턴마다','마나 '+b.mana.map(y).join('~'),up);
 if(b.bank&&mine)add('중첩',near1(t.stock||0)+'/'+b.bank.n);if(b.bank)add('보상',b.bank.gold+'골드');
 if(b.vault&&mine){add('중첩',near1(t.stock||0)+'/'+b.vault.max);add('꺼내기',vaultPayOf(t)+'G',S.p[0].quests.alchgold?.done?1:0);add('턴마다','+'+(far?OUTSKIRT.k:1),up)}
 if(b.guard||t.as=='jupiter'){const k=t.as=='jupiter'?BUILDINGS.mercury.mimic.jupiter:1;add('보호막',Math.round(BUILDINGS.jupiter.guard.hp*k*(far?OUTSKIRT.k:1)),up)}
 if(doomOf(t)){add('운석 피해',Math.round(stoneDmg(t)),far||t.stock?1:0);add('중첩',t.stock||0)}
 if(b.sun){add('본부 동시 타격',y(b.sun.targets)+'기',up);add('본부 사거리','+'+y(b.sun.range),up)}
 if(b.tide){add('해일 피해',y(b.tide.dmg),up);add('밀어냄',y(b.tide.push),up)}if(b.flock)add('턴마다',nameOf(b.flock)+' '+(far?OUTSKIRT.k:1)+'기',up);
 if(b.gate){add('범위',Math.round(rangeOf(t)));add('누적',(Math.round((t.stock||0)*10)/10)+'/'+b.gate.need);add('소환',nameOf(b.gate.spawn));if(mine)add('1기당',(far?b.gate.out:1)+'기',up)}
 if(b.ossuary){add('범위',Math.round(rangeOf(t)));add('무덤당 회복',y(b.ossuary.heal),up);add('최대 무덤',b.ossuary.cap+'개');if(mine)add('무덤 사용',t.want!==0?'켜짐':'꺼짐',t.want!==0?1:0)}
 if(b.zone)add('범위',Math.round(rangeOf(t)));if(b.gauge)add('에너지',Math.floor(t.charge??(b.toll?0:ENERGY.max))+'/'+ENERGY.max);
 if(b.smoke)add('연기',secs(b.smoke.every)+'마다');if(b.brand)add('성흔 피해',b.brand.dmg);if(b.drip&&mine)add('물방울',(t.stock||0)+'/'+b.drip.need);if(b.devout)add('보호막·회복','+'+pct(devoutMul(t.side)-1),S.p[t.side].devout?1:0);if(b.vow){add('무적',secs(b.vow.time));add('재사용',secs(b.vow.every))}if(b.toll)add('방어막','최대 체력의 '+pct(b.toll.shield));if(b.quiet){add('재사용',secs(b.quiet.every));add('속성 보호막','최대 체력의 '+pct(b.quiet.shield))}
 if(b.shrine){add('범위',Math.round(rangeOf(t)));add('발동 주기',secs(b.shrine.every));add('에너지',Math.floor(t.charge||0)+'/'+ENERGY.max);add('부활 체력',pct(b.shrine.hpRate));if(mine&&built(t)){const nq=shrinePick(t);add('다음 대상',nq?nameOf(nq.kind):'없음',nq?1:0)}}
 if(b.weep){add('범위',Math.round(rangeOf(t)));add('대신 받기',pct(b.weep.share));add('눈물',Math.round(t.wept||0)+'/'+b.weep.need);add('회복',b.weep.heal)}
 if(b.smite){add('범위',Math.round(rangeOf(t)));add('피해',b.smite.dmg);add('밀어냄',b.smite.push);add('대기',t.wind>0?'발동 '+secsTenth(t.wind):t.cd>0?secsLeft(t.cd):'준비됨',t.wind>0||!(t.cd>0)?1:0)}
 if(t.march)add('상태',t.march.t<SPELLS.fortress.shake+SPELLS.fortress.rise?'일어서는 중':t.march.stop?'교전 중':'돌격 중',1);
 if(t.demolish>0)add('폭파 대기',secsLeft(t.demolish),1);
 if(t.converted){add('상태','개종됨',1);if(!CONVERT_KEEP.has(t.kind))add('턴당 골드',convertGold(t)+'G',1)}
 if(t.convert)add('개종 기도',secsLeft(t.convert.t),1);
 if(b.rite){add('의식',t.rite>0?'베리스까지 '+secsLeft(t.rite):t.kin||t.bonded?'베리스 출격 중':'제물 대기',t.rite>0||t.kin||t.bonded?1:0);if(mine&&t.rite>0)add('베리스 체력',berisHp(t.sum).toLocaleString(),1)}
 if(b.throne&&mine){const q=S.p[0].quests.demonlord,o=!q?.done&&t.lane!==null&&offeringFor(t);if(q?.done)add('마왕',t.kin||t.bonded?'강림 중':'다음 턴에 강림',1);else{add('바친 체력',Math.floor(q?.got[0]||0)+'/'+QUESTS.demonlord.goals[0].n);add('다음 제물',o?nameOf(o.kind):'없음',o?-1:0);if(upperLane(t.lane??1))add('윗길 배율',b.throne.upper+'배',1)}}
 if(b.egg&&mine){const left=Math.max(0,Math.ceil((b.egg.need-(t.brood||0))/(far?b.egg.out:1)));add('부화',(Math.round((t.brood||0)*10)/10)+'/'+b.egg.need);add('남은 턴',left+'턴',far?1:0)}
 if(b.drill&&mine)add('종자',(t.pupils||0)+(b.drill.cap?'/'+b.drill.cap:'')+'기');if(b.work){const inc=near1((t.pupils>0?b.work.crew:b.work.solo)*(far?outK(t.side):1));add('완성 확률',Math.round(t.gauge||0)+'%');add('턴당 증가','+'+inc+'%',up);if(mine)add('장인',t.pupils?'있음':'없음')}
 return list;
}
function siteFx(t){
 const list=[],P=S.p[t.side],open=!t.side||seenBy(eyes(0),t),add=(on,name,type,more='')=>{if(on)list.push([name,type,more])},left=n=>isGuest()?'':secsLeft(n);
 if(t.base){
  add(baseGuard()<1,'피해 감소','good',guardText());if(aegisOn())add(true,P.wall>=AEGIS.cap?'방벽 발동':'방벽',P.wall>=AEGIS.cap?'good':'',P.wall>=AEGIS.cap?'-'+pct(1-AEGIS.left):Math.floor(P.wall)+'/'+AEGIS.cap);
  add(S.p[1-t.side].lock.on,'천둥포 락온','bad');
  add(open&&baseFlanked(t.side),'양면 포위','bad','피해 +'+pct(BASE_FLANK));
  const sun=sunOf(t.side);add(sun,'태양 각성','good',sun?'동시 '+sun.targets+'기 · 화상':'');
  add(P.eye>0,'용의 눈','good',secsLeft(P.eye));add(open&&P.genesis>0,'만물 창조','good',secsLeft(P.genesis));
  add(disarmed(t.side),'공격 불가','bad');add(open&&t.flame>0,'화상','bad',left(t.flame));return list}
 add(!t.side&&t.lane!==null&&remote(t),'외곽 효과','good','+'+pct(outK(t.side)-1));add(t.shield>0,'보호막','good',Math.ceil(t.shield));
 add(starDone(t.side)&&RING_PLANETS.includes(t.kind)&&built(t),'소행성 고리','good');add(t.kind=='icespire'&&starDone(t.side),'별 헤는 밤 강화','good');
 add(t.fissure>0,'균열','bad',(isGuest()?'':secsLeft(t.fissure)+' · ')+'보호막 -'+pct(1-fissureOf().cut));add(t.vowed>0,'거룩한 맹세','good',(isGuest()?'':secsLeft(t.vowed)+' · ')+'무적');add(t.elw>0,'속성 보호막','good',Math.ceil(t.elw));add(!t.side&&P.devout>0,'영원한 기도','good','보호막·회복 +'+pct(devoutMul(t.side)-1));
 if(t.perch){const[s,c]=perchState(t.perch);add(true,nameOf('perch'),c=='bad'?'bad':'gear',s)}
 add(!t.side&&t.order,'꺼내기 예약','gear','턴 종료 시');
 add(t.brace>0,'비계 보강','good',left(t.brace));
 add(t.haste>0,'시간 가속','good',left(t.haste));add(t.tuned,'장인 정비','good','공속 +'+pct(UNITS.artisan.tend.haste));
 add(!!t.march,'걷는 요새','good',t.march?.stop?'정지':'전진');
 add(t.rot>0,'부패','bad',left(t.rot));add(t.iso>0,t.booked>0?'책갈피 봉인':'시간 격리',t.booked>0?'bad':'',t.booked>0?secsLeft(t.iso):left(t.iso)+'');add(t.isoGuard>0,'격리 면역','',left(t.isoGuard));add(t.numb>0,'작동 불가','bad',left(t.numb));add(t.chill>0,'빙결','bad',left(t.chill));add(t.flame>0,'화상','bad',left(t.flame));
 add(t.kind=='leadtower'&&built(t),'차폐탑 공유','good','충전 '+Math.round(t.charge||0)+'%');
 add(t.side&&spyHit(t)>1,'적진 정찰','bad','피해 +'+pct(QUESTS.recon.mark));
 add(t.envoy,BUILDINGS[t.kind].up?.name,'good');
 return list;
}
function siteState(t){
 if(t.base)return NATIONS[S.p[t.side].nation||'kingdom'].name;if(t.lane===null)return'배치 전';
 return NAMES[t.lane]+' · '+(t.build===2?'건설 대기 (라운드 시작)':t.build?'건설 '+(t.brace>0?'보강':t.struck>0?'멈춤':'중'):t.home?t.fighting?'전투 중':'제자리로 돌아가는 중':BUILDINGS[t.kind].wake?'굳어 있음':t.aim&&t.aim.hp>0?'공격 중':setOf(t.kind));
}
function wagonActs(u){
 if(!u.side&&waiting(u)&&isObs(u))return planetActs(u);
 if(!u.side&&waiting(u)&&isStudent(u)){const on=u.want!==0;return`<button class="act${on?' go':''}" data-borrow="${u.id}:${on?0:1}">내일을 빌리기: ${on?'켜짐':'꺼짐'}</button>${u.debt?'<span class="whint">다음 턴에는 출격하지 않음. 그때까지 팔거나 다른 길로 옮길 수 없음</span>':''}`}
 if(u.side||!waiting(u)||!UNITS[u.kind]?.cargo||locked())return'';
 const riders=ridersOf(S.p[0],u),most=UNITS.wagon.cargo.most,pool=wagonAutoPool(u),empty=!riders.length;
 const slots=[...Array(most)].map((_,i)=>{const r=riders[i];return r?`<span class="wslot"><b>${nameOf(r.kind)}</b><button data-unboard="${r.id}" aria-label="${nameOf(r.kind)} 하차">✕</button></span>`:`<span class="wslot empty">빈 칸</span>`}).join('');
 return`<span class="albl">탑승 병사 (${riders.length}/${most})${empty?'<b class="warn">출격 안 함</b>':''}</span><div class="wslots">${slots}</div><div class="wrow"><button class="act go" data-autoboard="${u.id}"${riders.length>=most||!pool.length?' disabled':''}>근접 자동 태우기</button><button class="act" data-unboardall="${u.id}"${empty?' disabled':''}>전체 하차</button></div><span class="whint">배치 범위 밖 사수에서 자동 하차 · ${UNITS.wagon.cargo.raid} 내 이득 건물 우선</span>`;
}
// 천구 거상가 들고 나갈 행성 고르기
function planetActs(u){
 const have=new Set(MIMIC_LIST.filter(k=>ownPlanet(0,k))),next=pickPlanet(0,u.planet),btn=(k,label)=>`<button class="act pick${(u.planet||null)===k?' on':''}${k&&!have.has(k)?' dim':''}" data-planet="${u.id}:${k||''}">${label}</button>`;
 return`<span class="albl">들고 나갈 행성 (다음 출격: ${next?nameOf(next):'없음'})</span>`+btn(null,'자동')+MIMIC_LIST.map(k=>btn(k,PLANET_SHORT[k])).join('');
}
const PLANET_SHORT={icespire:'금성',moon:'달',crystal:'화성',jupiter:'목성',saturn:'토성'};
function siteActs(t){
 if(t.side||t.base||t.lane===null)return'';
 if(t.kind=='workshop'&&built(t)){
  const g=vaultPayOf(t);
  if(t.order)return`<button class="act" disabled>꺼내기 예약됨 (턴 종료 시 +${g}G)</button>`;
  if(g>0)return`<button class="act go" data-cash="${t.id}">${S.phase=='prep'?'지금 ':'턴 끝에 '}골드 꺼내기 (+${g}G)</button>`;
  return`<button class="act" disabled>중첩이 쌓이면 꺼낼 수 있음</button>`;
 }
 const up=BUILDINGS[t.kind].up;
 if(up&&built(t)&&!t.converted){
  if(t.envoy)return`<button class="act" disabled>${up.name} 강화됨</button>`;
  return S.round<up.round?`<button class="act" disabled>${up.name} 강화 (${up.round}라운드부터)</button>`:`<button class="act go" data-envoy="${t.id}"${canEnvoy(0,t)?'':' disabled'}>${up.name} 강화 (${envoyCost(t)}G)</button>`;
 }
 if(BUILDINGS[t.kind].hire){
  const no=hireNo(0,t),ok=t.guest&&!t.hired&&S.phase=='round';
  return ok?`<button class="act go" data-hire="${t.id}"${no?' disabled':''}>${nameOf(t.guest)} 고용 (${hirePrice(t.guest)}G)</button><span class="whint">${no||secs(BUILDINGS[t.kind].hire.stay)+' 동안 싸우고 떠남'}</span>`:`<button class="act" disabled>${no}</button>`;
 }
 if(t.kind=='smithy'){
  const on=t.want!==0;
  return`<button class="act pick${on?' on':''}" data-smithy-want="${t.id}:${on?0:1}">장인 배치 ${on?'켜짐':'꺼짐'}</button>`;
 }
 if(t.kind=='ossuary'){
  const on=t.want!==0;
  return`<button class="act pick${on?' on':''}" data-ossuary-want="${t.id}:${on?0:1}">무덤 사용 ${on?'켜짐':'꺼짐'}</button>`;
 }
 if(t.kind=='mercury'){
  const have=new Set(S.p[0].towers.filter(built).map(o=>o.kind)),short=PLANET_SHORT;
  const btn=(k,label)=>`<button class="act pick${(t.want||null)===k?' on':''}${k&&!have.has(k)?' dim':''}" data-mimic="${t.id}:${k||''}">${label}</button>`;
  return`<span class="albl">흉내 낼 행성${S.phase=='round'?' (다음 턴)':''}</span>`+btn(null,'자동')+MIMIC_LIST.map(k=>btn(k,short[k])).join('');
 }
 return'';
}
let viewKey=null,viewWide=null;
const setHtml=(o,html)=>{if(o.was!==html){o.was=html;o.innerHTML=html}};
function landmarkHtml(u){
 const P=S.p[0];
 if(u.landmark=='turret'){
  const po=S.posts[0].known[0],busy=S.turret.wait>0&&po!==null;
  const sub=po===null?'윗길 거점 필요':busy?`전환 중 · ${secsLeft(S.turret.wait)}`:`${po===0?'아군':'적군'} 가동 중 · ${S.round}라운드`;
  return`<div class="lhead"><b>고대 감시탑</b><button data-shut="1" aria-label="닫기">✕</button></div><div class="lsub">${sub}</div><div class="lfoot">무적 · 지상 견제 · 거점 탈환 시 전환</div>`;
 }
 const disc=marketDiscount(0,true)>0,open=S.market.open&&S.phase=='round';
 const sub=!open?'라운드 중 구매 가능':disc?'<b>가운데 거점 할인 -30%</b>':'가운데 거점 점령 시 -30%';
 const cards=!S.market.open?'':S.market.slots.map((s,i)=>{
  if(!s)return'';
  const item=MARKET_ITEMS[s.kind],p=marketPrice(0,s.kind,true),ok=open&&!s.sold&&P.gold>=p&&!(s.kind=='m_ink'&&P.ink)&&!(item.spell&&P.bag.length>=6);
  return`<div class="lcard${s.sold?' sold':''}" data-info="${s.kind}">${icon(s.kind)}<div class="li"><b>${item.name}</b></div><button data-market="${i}" ${ok?'':'disabled'}>${s.sold?'품절':disc?`<span class="disc">${p}G</span>`:p+'G'}</button></div>`;
 }).join('');
 const foot=[P.ink&&'비술 잉크',P.braceNext&&'비계 보강 대기',P.bonds.length&&`어음 ${P.bonds.length}`].filter(Boolean).join(' · ');
 return`<div class="lhead"><b>숲속 교역소</b><button data-shut="1" aria-label="닫기">✕</button></div><div class="lsub">${sub}</div><div class="lcards">${cards}</div>${foot?`<div class="lfoot">${foot}</div>`:''}`;
}
function viewUi(){
 const d=$('#unit');if(viewed&&(S.over||S.waiting||!viewOk(viewed)))viewed=null;
 const u=viewed;d.hidden=!u;document.body.classList.toggle('viewing',!!u);if(!u){viewKey=null;return}
 if(viewWide!==WIDE){viewWide=WIDE;$(WIDE?'#panel':'#view').append(d)} // 넓은 화면은 조작 창 위, 휴대폰은 지도 안
 if(isLand(u)){
  viewKey='land:'+u.landmark;d.className='landmark';delete d.dataset.info;
  setHtml(d,landmarkHtml(u));
  if(!WIDE){const p=scr(u.x,u.y);d.classList.toggle('low',p.y<VH*.5)}
  return;
 }
 const site=isSite(u),st=u.base?{}:UNITS[u.kind]||BUILDINGS[u.kind],power=site?!!(st.knell||st.pulse||st.shove||st.lead||st.shrine||st.warp||u.as=='moon')&&u.lane!==null:!!unitSkill(u)&&!waiting(u); // power: 에너지 막대가 있음
 const wait=!site&&waiting(u),name=u.base?'본부':nameOf(u.kind,u.side||0),key=[u.base?'base'+u.side+S.p[u.side].nation:u.id,u.kind,name,!site&&gearOf(u,'air')>0,wait,power,!!u.envoy].join();
 if(viewKey!==key){ // 버튼이 눌리는 도중에 바뀌지 않도록, 틀은 유닛이 바뀔 때만 새로 만듦
  viewKey=key;d.className=u.side?'foe':'';if(GUIDE[u.kind])d.dataset.info=u.kind;else delete d.dataset.info;
  d.innerHTML=`<div class="face"><img alt="" src="${faceOf(u)}"></div><div class="who"><div class="top"><b>${name}</b>${GUIDE[u.kind]?'<button data-more="1">자세히</button>':''}<button data-shut="1" aria-label="닫기">✕</button></div><small class="now"></small><div class="gauge hp"><i></i><em></em><span></span></div><div class="gauge en"${power?'':' hidden'}><i></i><span></span></div></div><div class="types"></div><div class="nums"></div><div class="fxs"></div><div class="acts"></div>`;
  if(!WIDE){const p=scr(u.x,u.y);d.classList.toggle('low',p.y-(u.base?60*mk:0)<VH*.5)} // 고른 유닛을 가리지 않는 쪽에 띄움
 }
 const q=s=>d.querySelector(s),max=wait?bornHp(u):u.max,hp=wait?max:Math.max(0,u.hp),sh=wait?0:u.shield||0,all=Math.max(max,hp+sh);
 setHtml(q('.now'),(u.side?'적 · ':'')+(site?siteState(u):viewState(u)));
 q('.hp i').style.width=hp/all*100+'%';q('.hp em').style.width=sh/all*100+'%';setHtml(q('.hp span'),u.side&&!site?'체력 '+Math.max(1,Math.round(hp/max*100))+'%':Math.ceil(hp)+' / '+Math.round(max));
 if(power){const e=site?u.charge||0:energyOf(u);q('.en i').style.width=e/ENERGY.max*100+'%';setHtml(q('.en span'),'에너지 '+Math.floor(e))}
 setHtml(q('.types'),site?'':typeTags(u).map(([n,t])=>`<span title="${t}">${n}</span>`).join(''));
 setHtml(q('.nums'),(site?siteStats:viewStats)(u).map(([n,v,g])=>`<span>${n} <b${g?` class="${g>0?'up':'down'}"`:''}>${v}</b></span>`).join(''));
 setHtml(q('.fxs'),(site?siteFx:viewFx)(u).map(([n,t,m])=>`<span class="${t}">${n}${m===''||m===undefined?'':` <b>${m}</b>`}</span>`).join(''));
 setHtml(q('.acts'),site?siteActs(u):wagonActs(u));
}
$('#unit').addEventListener('pointerdown',e=>e.stopPropagation()); // 조작 창이 끌리거나 지도가 눌리지 않게
$('#unit').addEventListener('click',e=>{
 if(e.target.closest('[data-shut]')){viewUnit(null);return}
 const mb=e.target.closest('[data-market]');if(mb){act.market(+mb.dataset.market);return}
 const ub=e.target.closest('[data-unboard]');if(ub&&viewed&&waiting(viewed)){const r=S.p[0].roster.find(o=>o.id==+ub.dataset.unboard&&o.ride===viewed.id);if(r&&act.unit(r,dropSpotNear(viewed)))say(nameOf(r.kind)+' 하차.');return}
 const ua=e.target.closest('[data-unboardall]');if(ua&&viewed&&viewed.id==+ua.dataset.unboardall){const list=ridersOf(S.p[0],viewed),n=list.filter((r,i)=>act.unit(r,dropSpotNear(viewed,i))).length;if(n)say(n+'기 모두 하차했습니다.');return}
 const ab=e.target.closest('[data-autoboard]');if(ab&&viewed&&viewed.id==+ab.dataset.autoboard){const need=UNITS.wagon.cargo.most-ridersOf(S.p[0],viewed).length,list=wagonAutoPool(viewed).slice(0,Math.max(0,need)),got=list.filter(r=>act.board(r,viewed));say(got.length?`${got.map(r=>nameOf(r.kind)).join(', ')} 탑승 (${ridersOf(S.p[0],viewed).length}/${UNITS.wagon.cargo.most})`:'태울 수 있는 근접 유닛이 없습니다.');return}
 const c=e.target.closest('[data-cash]');if(c&&viewed&&viewed.id==+c.dataset.cash){act.cash(viewed);return}
 const ev=e.target.closest('[data-envoy]');if(ev&&viewed&&viewed.id==+ev.dataset.envoy){act.envoy(viewed);return}
 const hi=e.target.closest('[data-hire]');if(hi&&viewed&&viewed.id==+hi.dataset.hire){act.hire(viewed);return}
 const pl=e.target.closest('[data-planet]');if(pl&&viewed){const[id,k]=pl.dataset.planet.split(':');if(viewed.id==+id)act.planet(viewed,k||null);return}
 const sw=e.target.closest('[data-smithy-want]');if(sw&&viewed){const[id,v]=sw.dataset.smithyWant.split(':');if(viewed.id==+id)act.smithyWant(viewed,+v);return}
 const ow=e.target.closest('[data-ossuary-want]');if(ow&&viewed){const[id,v]=ow.dataset.ossuaryWant.split(':');if(viewed.id==+id)act.ossuaryWant(viewed,+v);return}
 const br=e.target.closest('[data-borrow]');if(br&&viewed){const[id,v]=br.dataset.borrow.split(':');if(viewed.id==+id&&act.borrowWant(viewed,+v))say('내일을 빌리기: '+(+v?'켜짐. 쓰러지면 다음 턴의 자신이 바로 옵니다.':'꺼짐'));return}
 const m=e.target.closest('[data-mimic]');if(m&&viewed){const[id,k]=m.dataset.mimic.split(':');if(viewed.id==+id)act.mimic(viewed,k||null)}
});
