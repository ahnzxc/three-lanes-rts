// 왕국의 장인: 장인과 대장간, 장인 아이템, 명장의 불 뿜기와 불의 고리, '도시 설계'와 '장인 정신'. 수치는 config.js의 UNITS, BUILDINGS, ITEMS
// S.p[side].items: 대기 칸에 있는 아이템 {id, kind}. 유닛에게 준 것은 배치한 유닛(roster)의 items에 들어가고, 출격할 때마다 그 유닛에게 그대로 적용됨(sortie)
// 학회의 공중부양 빗자루도 같은 방식으로 줌. 대장간에서 나오지 않고 상점에서 삼
// 유닛 u가 가진 아이템의 효과 key를 모두 더한 값 (없으면 0. 드래곤처럼 아이템이 없는 것도 0)
const gearOf=(u,key)=>u.items?u.items.reduce((n,o)=>n+(ITEMS[o.kind][key]||0),0):0;
// 아이템을 줄 수 있는 유닛: 배치했고 앞으로 더 출격할 유닛
const canGear=(side,u)=>!locked()&&!S.over&&!S.waiting&&S.p[side].roster.includes(u)&&u.lane!==null&&!soleOut(side,u.kind);
// 지팡이는 스킬이 없는 유닛에게 쓸모가 없음. 빗자루는 정해진 유닛에게 하나씩만
const fitsGear=(k,u,side=0)=>{const{energy,users}=ITEMS[k];return!UNITS[u.kind].cargo&&(users?users.includes(u.kind)&&!(u.items||[]).some(o=>o.kind==k):!energy||!!(u.kind=='royal'?!(typeof learning=='function'&&learning())&&S.p[side]?.quests.monarch?.done:UNITS[u.kind].skill))};
// 유닛에게 아이템을 줌. ITEM_MAX개를 넘으면 가장 먼저 준 것이 대기 칸으로 돌아옴. 주지 못했으면 false
function equip(side,o,u){
 const P=S.p[side];if(!P.items.includes(o)||!canGear(side,u)||!fitsGear(o.kind,u,side))return false;
 P.items=P.items.filter(i=>i!==o);u.items=[...(u.items||[]),o];
 while(u.items.length>ITEM_MAX)P.items.push(u.items.shift());
 return true;
}
// 팔거나 돌려보내는 유닛의 아이템은 대기 칸으로 돌아옴
function ungear(side,u){if(u.items&&u.items.length)S.p[side].items.push(...u.items);u.items=[]}
// 무작위 아이템 하나를 대기 칸에 만듦. o: 만든 대장간이나 명장
function craft(side,o){
 const kinds=Object.keys(ITEMS).filter(k=>!COST[k]),kind=kinds[rand(kinds.length)],name=ITEMS[kind].name;
 S.p[side].items.push({id:newId(),kind,lane:null});note(o,name+' 완성!','#ffe08a');questCraft(side);
 tell(side,`'${name}'${josa(name,'이','가').slice(name.length)} 완성되었습니다. 대기 칸에서 배치한 유닛에게 끌어다 놓으세요.`);
}
// 턴 종료: 완성된 대장간마다 게이지 증가(단독 solo%, 장인 투입 crew%, 외곽 x1.5, 상한 100%). 확률로 아이템 생성 후 게이지 0
function smithyTurn(side){
 for(const t of S.p[side].towers){const w=BUILDINGS[t.kind].work;if(!w||!built(t)||t.converted)continue;
  const add=(t.pupils>0?w.crew:w.solo)*(remote(t)?outK(side):1);
  t.gauge=Math.min(100,Math.round(((t.gauge||0)+add)*10)/10);
  if(Math.random()*100<t.gauge){t.gauge=0;craft(side,t)}}
}
// 장인 배치 토글 (대장간 정보 창)
function setSmithyWant(side,t,v){if(!t||t.side!==side||!BUILDINGS[t.kind].work)return false;t.want=v?1:0;return true}
// 장인: 같은 길의 가까운, 다친 아군 구조물(건물, 설치물 모두) 옆에 붙어 수리. 공격 건물을 수리하면 공속 버프(건물당 1명). 다친 구조물이 없으면 가까운 우리 본부를 수리. 둘 다 없으면 false
function hurtBase(u,cfg){ // 지금 수리할 수 있는 다친 본부 (거리는 구조물과 같음). 마지막 턴이 길어지면 라운드가 끝나도록 본부는 더 수리하지 않음
 const{r,stand}=cfg,b=S.p[u.side].base;
 return b.hp>0&&b.hp<b.max-1e-6&&!standOver()&&gapTo(u,b)<=r&&(!u.stand||gapTo({...postOf(u),r:u.r},b)<=stand)?b:null;
}
function tend(u,towers,dt){
 const cfg=UNITS[u.kind].tend,{hp}=cfg;if(u.phantom)return false;
 const t=mendPick(u,towers,cfg,()=>true)||hurtBase(u,cfg);if(!t)return false;
 u.fix=t;leavePost(u);if(gapTo(u,t)>6){walk(u,t,dt);return true}
 u.halt=true;u.face={x:t.x,y:t.y};if(!t.base&&!t.build&&gunOf(t).atk)t.tuned=true; // 수리 중인 공격 건물 공속 증가(건물당 1명만 적용)
 const n=Math.min(t.max-t.hp,hp*mendRoll(u,'fix',dt)*healRate(t));t.hp+=n;u.mended=(u.mended||0)+n;if(t.base)grow(u.side,n);else questMend(u.side,n);
 u.fixed=(u.fixed||0)+dt;if(u.fixed>=PACE-.001){note(t,'수리 +'+Math.ceil(u.mended),'#8df09a');if(t.base)questBase(u.side);u.fixed=u.mended=0}
 return true;
}
// 구조물을 회복한 양, 아이템 완성 횟수, 구조물+본부 받은 피해, 본부의 지금 체력을 퀘스트에 셈
const questMend=(side,n)=>questStep(side,(g,v)=>g.type=='mend'?v+n:v);
const questCraft=side=>questStep(side,(g,v)=>g.type=='craft'?v+1:v);
const questStructDmg=(side,n,isBase=false)=>{if(!(n>0))return;questStep(side,(g,v)=>g.type=='structDmg'?v+n:v);questStep(1-side,(g,v)=>g.type=='edictDmg'?v+n*(isBase?EDICT.march.baseMul:1):v)};
const questBase=side=>questStep(side,(g,v)=>g.type=='basehp'?Math.max(0,S.p[side].base.hp):v);
// 명장의 불 뿜기. u.breath: 남은 시간, u.blow: 불을 뿜는 방향(쓸 때 정해지고 바뀌지 않음)
// 원뿔 안의 적 유닛, 건물, 설치물이 맞고 본부와 드래곤은 맞지 않음
function breathList(u,d,towers){
 const{r,arc}=UNITS[u.kind].skill.breath,cos=Math.cos(arc);
 return[...S.units.filter(o=>!immune(o)),...towers].filter(o=>{const x=o.x-u.x,y=o.y-u.y,k=Math.hypot(x,y);return o.side!=u.side&&o.hp>0&&k<=r+o.r&&(k<=u.r+o.r||x*d.x+y*d.y>=k*cos)});
}
function openBreath(u,s,foes,towers){
 const d=ahead(u);if(u.whirl>0||!breathList(u,d,towers).some(o=>!(o.veil>0))||tripped(u))return false; // 맞을 적이 없으면 에너지가 찬 채로 기다림
 const ring=UNITS[u.kind].ring;if(ring)u.ringR=Math.min(ring.max,(u.ringR||ring.r)+ring.grow);
 u.breath=s.time;u.blow=d;note(u,'불 뿜기!','#ff9d2e');return castFx(u,'breath',{tx:u.x+d.x*s.r,ty:u.y+d.y*s.r});
}
function breathe(u,towers,dt){
 const s=UNITS[u.kind].skill.breath,beats=t=>Math.ceil(t/s.every-1e-6),was=u.breath;u.breath=was-dt>1e-6?was-dt:0;if(u.hp<=0)return;
 u.face={x:u.x+u.blow.x*s.r,y:u.y+u.blow.y*s.r};
 if(!stopped(u)&&beats(u.breath)<beats(was))for(const o of breathList(u,u.blow,towers))scorch(o,skillDmg(u,s.dmg),false,'',{k:'fire',from:u});
 if(!u.breath&&!u.image)craft(u.side,u); // 궁정 광대의 환영상은 아이템을 만들지 않음
}
// 명장의 패시브 '불의 고리': 침묵(traitOf), 기절/수면(stopped), 상대 무효화 영역(nulled)에서만 꺼짐. 재사용 대기는 맞는 유닛(t.ringed)에 기록
const ringOn=u=>u.hp>0&&!u.phantom&&!!traitOf(u,'ring')&&!stopped(u)&&!nulled(u.side,u);
const ringRadius=u=>u.ringR||UNITS[u.kind].ring.r;
function ringFireStep(dt){
 const cfg=UNITS.mastersmith.ring,all=[...S.units,...strays()];
 for(const t of all)if(t.ringed>0)t.ringed=Math.max(0,t.ringed-dt);
 const smiths=S.units.filter(u=>u.kind=='mastersmith'&&ringOn(u));
 if(!smiths.length)return;
 const hits=[];
 // 양쪽 진영이 동시에 판정되도록 대상을 먼저 모두 모은 뒤 피해를 줌
 for(const t of all){
  if(t.hp<=0||t.ringed>1e-6)continue;
  let best=null,bestD=1e9;
  for(const m of smiths){
   if(m.side===t.side)continue;
   const d=dist(m,t);
   if(d<=ringRadius(m)&&d<bestD){bestD=d;best=m}
  }
  if(best)hits.push([best,t]);
 }
 for(const[m,t]of hits){
  t.ringed=cfg.every;
  // by.from을 비워 납 차폐탑이 매초 충전되지 않게 하고, 에너지·생명력 흡수는 적용하지 않음
  scorch(t,cfg.dmg,false,'fire',{k:'fire',w:.75,soft:true,side:m.side});
  kindle(t,m.side); // 가고일·불멸도 피해는 없지만 화상에는 걸림 (납 차폐막은 kindle 안에서 막힘)
 }
}
