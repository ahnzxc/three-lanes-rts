// 꿈꾸는 별(학회): 배치하지 않고 대기 칸에서 자다가, 한 턴에 마나를 wake.mana만큼 쓰면 마지막 주문을 쓴 자리 가까운 길로 떨어지는 거인. 수치는 UNITS.dreamstar
// P.spent: 이번 턴에 주문에 실제로 낸 마나. P.dreamt: 이번 턴에 이미 떨어졌는지(건너뛴 것 포함)
// S.drops: 하늘에 떠 있는 것 {id, side, kind, lane, x, y(떨어질 자리), t:남은 시간, full, u:뛰어오른 유닛(자다가 처음 떨어지면 null)}. 뛰어오른 유닛은 S.units에서 빠져 있어 겨눠지거나 맞지 않고, 걸린 효과의 시간도 멈춤
const DREAM='dreamstar',dreamWake=()=>UNITS[DREAM].wake;
const dreamOwn=side=>S.p[side].roster.find(r=>UNITS[r.kind].wake);
const dreamLive=side=>S.units.find(u=>u.side===side&&UNITS[u.kind].wake&&u.hp>0&&!u.phantom);
const dreamAir=side=>S.drops.find(f=>f.side===side);
// 떨어질 자리: 가장 가까운 열린 길 위. 적 본부에서 clear 안이면 그 길을 따라 물러남. 아랫길은 확정 규칙대로 한가운데까지만
function dreamSpot(side,x,y){
 const n=[0,1,2].filter(laneOpen).map(l=>near(l,{x,y})).sort((a,b)=>Math.round(a.d*100)-Math.round(b.d*100))[0],L=len(n.l),foe=S.p[1-side].base,at=s=>point(n.l,side?L-s:s);
 let s=Math.max(95,side?L-n.s:n.s);if(n.l===LOW.lane)s=Math.min(s,LOW_MID-LOW.hold); // s: 내 본부에서 길을 따라 잰 거리
 while(s>95&&dist(at(s),foe)<dreamWake().clear)s--;
 const q=at(s);return{lane:n.l,x:q.x,y:q.y};
}
// 지금 떨어질 수 없는 까닭이 있는지. 시간 격리나 결정화에 걸렸으면 이번 턴은 건너뜀
const dreamStuck=side=>{const u=dreamLive(side);return!!u&&(u.iso>0||u.encase>0)};
const dreamReady=side=>!!dreamOwn(side)&&!S.p[side].dreamt&&!dreamAir(side);
// 주문을 쓴 직후. n: 실제로 낸 마나
function dreamSpend(side,n,x,y){
 const P=S.p[side];P.spent+=n;
 if(!(P.spent>=dreamWake().mana)||!dreamReady(side))return;
 P.dreamt=true;
 if(dreamStuck(side)){tell(side,nameOf(DREAM)+': 갇혀 있어 이번 턴에는 뛰어오르지 못합니다.');return}
 const q=dreamSpot(side,x,y),u=dreamLive(side)||null,{fall}=dreamWake();P.undo=P.undo.filter(e=>!(e.o&&UNITS[e.o.kind]?.wake)); // 떨어진 뒤에는 구매를 되돌릴 수 없음
 if(u)dreamLeap(u);else herald(side,DREAM);
 S.drops.push({id:newId(),side,kind:DREAM,...q,t:fall,full:fall,u,...(u?{ox:u.x,oy:u.y}:{})}); // ox, oy: 뛰어오른 자리 (그리기에만 씀)
 tell(side,`${josa(nameOf(DREAM),'이','가')} ${NAMES[q.lane]}로 떨어집니다!`);tell(1-side,`적의 ${josa(nameOf(DREAM),'이','가')} ${NAMES[q.lane]}로 떨어집니다!`);
}
// 땅을 떠남: 전장에서 빼고, 이 유닛을 겨누던 것은 대상이 쓰러진 것으로 봄. 공간 이동을 기다리던 것도 취소
function dreamLeap(u){
 if(u.chest)dropCarry(u);
 castRite('dreamUp',u.side,u.x,u.y,u.r+30);
 leaveField(u); // rightarm.js
}
function dropStep(dt){if(!S.drops.length)return;for(const f of S.drops)if((f.t-=dt)<=1e-6)dreamLand(f);S.drops=S.drops.filter(f=>f.t>1e-6)}
// 둘레 r 안의 적에게 피해. 유닛(공중 포함)은 모두, 건물과 설치물은 절반, 본부와 중립은 제외
function dreamBlast(side,o,r,n,by){
 const near=t=>dist(t,o)<=r+t.r,units=S.units.filter(t=>t.side!==side&&t.hp>0&&!isOrb(t)&&near(t));
 for(const t of units)scorch(t,n,true,'',{k:'arcane',side,...by});
 for(const t of S.p[1-side].towers)if(t.lane!==null&&t.hp>0&&near(t))scorch(t,n/2,true,'',{k:'arcane',side,...by});
 return units;
}
function dreamLand(f){
 const{side}=f,w=dreamWake(),u=f.u;
 const hit=dreamBlast(side,f,w.r,w.dmg,{from:{x:f.x,y:f.y}});for(const t of hit)if(t.hp>0)daze(side,t,'stun',w.stun);
 if(u){ // 체력, 에너지, 걸린 효과는 그대로. 싸우던 대상과 명령은 잊고, 거점을 넘은 것으로 치지 않음
  joinField(u,f.lane,f.x,f.y);
 }else sortie(side,f.kind,f.lane,f.x,f.y);
 castRite('dreamFall',side,f.x,f.y,w.r);
}
// 스킬 '부서지는 꿈'의 피해(평균): 이번 턴에 낸 마나가 많을수록 큼
const novaDmg=side=>{const{dmg,per,most}=UNITS[DREAM].skill.nova;return Math.min(most,dmg+per*S.p[side].spent)};
function nova(u,s){
 if(!S.units.some(o=>o.side!==u.side&&o.hp>0&&!isOrb(o)&&!(o.veil>0)&&!(o.iso>0)&&!immune(o)&&dist(o,u)<=s.r+o.r)||tripped(u))return false;
 dreamBlast(u.side,u,s.r,skillDmg(u,novaDmg(u.of??u.side)),{from:u});
 return castFx(u,'nova',{r:s.r});
}
// 겨눈 주문을 (x,y)에 쓰면 떨어질 자리. 떨어지지 않으면 null (내 화면의 미리보기에만 씀). i: 주문의 순서 값
function dreamPreview(side,k,x,y,i){
 const P=S.p[side],sp=SPELLS[k];if(S.phase!='round'||!sp||!sp.mana||i===LOAN||i>=BAG||!dreamReady(side)||dreamStuck(side)||!hasMana(P,k)||P.spent+manaCost(P,k)<dreamWake().mana)return null;
 let q={x,y};
 if(k=='portal'){const l=portalAt(side,x,y);if(typeof l=='string')return null;q=gateFront(side,l)}
 else if(k=='decoy'){const l=decoyLane(x,y);if(l===null)return null;q=decoySpot(side,l)}
 else if(k=='stargaze'){const o=orbGoal(side,x,y);if(!o)return null;q=decoySpot(side,o.lane)}
 else if(k=='firewall')q=firewallSpot(side,x,y);
 else if(SPOT_SPELLS.includes(k))q=castSpot(side,k,x,y);
 return typeof q=='string'?null:dreamSpot(side,q.x,q.y);
}
