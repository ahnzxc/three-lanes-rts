// 왕국의 장인: 장인과 대장간, 장인 아이템, 명장의 불 뿜기와 불의 고리, '도시 설계'와 '장인 정신'. 수치는 config.js의 UNITS, BUILDINGS, ITEMS
// 같은 아이템 2개를 합치면 한 단계 오름(3단계까지). 단계마다 ITEMS의 종류가 다름(itemsword → itemsword2 → itemsword3). 화면은 gearui.js
// S.p[side].items: 대기 칸에 있는 아이템 {id, kind}. 유닛에게 준 것은 배치한 유닛(roster)의 items에 들어가고, 출격할 때마다 그 유닛에게 그대로 적용됨(sortie)
// 학회의 공중부양 빗자루도 같은 방식으로 줌. 대장간에서 나오지 않고 상점에서 삼
// 유닛 u가 가진 아이템의 효과 key를 모두 더한 값 (없으면 0. 드래곤처럼 아이템이 없는 것도 0)
const gearOf=(u,key)=>u.items?u.items.reduce((n,o)=>n+(ITEMS[o.kind][key]||0),0):0;
const gearWith=(u,key)=>u.items&&u.items.map(o=>ITEMS[o.kind][key]).find(v=>v); // 숫자가 아닌 효과(splash, lowDrain)
const sameGear=(u,k)=>(u.items||[]).find(i=>(ITEMS[i.kind].set||i.kind)===(ITEMS[k].set||k)); // 유닛이 든 같은 종류의 아이템
const hasSmith=side=>S.p[side].roster.some(u=>u.kind=='mastersmith'&&u.lane!==null); // 배치한 명장이 있는지 (전장에서 쓰러졌어도 배치되어 있으면 됨)
const smithNo="3단계 아이템은 배치한 잿불 명장이 있어야 만들 수 있습니다.";
// 같은 아이템 2개(종류 k)를 합칠 수 없는 까닭, 합칠 수 있으면 ''
const mergeNo=(side,k)=>!ITEMS[k].up?'이미 가장 높은 단계입니다.':ITEMS[ITEMS[k].up].smith&&!hasSmith(side)?smithNo:'';
// 아이템을 줄 수 있는 유닛: 배치했고 앞으로 더 출격할 유닛
const canGear=(side,u)=>!locked()&&!S.over&&!S.waiting&&S.p[side].roster.includes(u)&&u.lane!==null&&!soleOut(side,u.kind);
// 지팡이는 스킬이 없는 유닛에게 쓸모가 없음. 빗자루는 정해진 유닛에게 하나씩만
const fitsGear=(k,u,side=0)=>{const{energy,users}=ITEMS[k];return!ITEMS[k].tower&&!UNITS[u.kind].cargo&&(users?users.includes(u.kind)&&!(u.items||[]).some(o=>o.kind==k):!energy||!!(u.kind=='royal'?!(typeof learning=='function'&&learning())&&S.p[side]?.quests.monarch?.done:UNITS[u.kind].skill))};
// 종류 k를 유닛 u에게 줄 수 없는 까닭, 줄 수 있으면 ''
function gearNo(side,k,u){
 if(ITEMS[k].tower)return BUILDINGS[u.kind]?perchNo(side,u):'매 홰는 유닛이 아니라 공격하는 건물에 달아야 합니다.';
 const it=ITEMS[k],name=nameOf(k),is=w=>josa(name,w[0],w[1]),same=sameGear(u,k);
 if(UNITS[u.kind].cargo)return'수송 마차에는 아이템을 줄 수 없습니다. 태우기 전의 유닛에게 주세요.';
 if(it.users&&same)return'이미 '+is('을를')+' 가진 유닛입니다.';
 if(!fitsGear(k,u,side))return is('은는')+(it.energy?' 스킬이 있는 유닛에게만 줄 수 있습니다.':' '+it.users.map(k=>nameOf(k)).join(', ')+'에게만 줄 수 있습니다.');
 return same&&same.kind==k?mergeNo(side,k):'';
}
// 유닛에게 아이템을 줌. 같은 단계의 같은 종류를 들고 있으면 그 자리에서 합쳐지고('merge'), 단계가 다르면 서로 바꿔 듦('swap')
// ITEM_MAX개를 넘으면 가장 먼저 준 것이 대기 칸으로 돌아옴('push'). 그 밖에는 'give', 주지 못했으면 false
function equip(side,o,u){
 const P=S.p[side];if(!P.items.includes(o)||!canGear(side,u)||gearNo(side,o.kind,u))return false;
 const same=sameGear(u,o.kind);P.items=P.items.filter(i=>i!==o);
 if(same&&same.kind==o.kind){same.kind=ITEMS[o.kind].up;return'merge'}
 if(same){u.items=u.items.map(i=>i===same?o:i);P.items.push(same);return'swap'}
 u.items=[...(u.items||[]),o];let out='give';
 while(u.items.length>ITEM_MAX){P.items.push(u.items.shift());out='push'}
 autoQuest(side);return out; // 빗자루를 처음 주면 연구가 시작됨
}
// 대기 칸의 아이템 a를 b에 겹쳐 합침. b가 한 단계 오르고 a는 사라짐. 마지막 턴에도 가능
const canMerge=(side,a,b)=>!S.over&&!S.waiting&&a!==b&&!!a&&!!b&&a.kind===b.kind&&S.p[side].items.includes(a)&&S.p[side].items.includes(b)&&!mergeNo(side,a.kind);
function mergeGear(side,a,b){if(!canMerge(side,a,b))return false;b.kind=ITEMS[a.kind].up;S.p[side].items=S.p[side].items.filter(i=>i!==a);return true}
// 대기 칸에서 합칠 수 있는 첫 번째 짝 (없으면 null)
function mergePair(side){const l=S.p[side].items;for(const a of l)for(const b of l)if(canMerge(side,a,b))return[b,a];return null}
// 모두 합치기: 더 합칠 것이 없을 때까지. 합친 횟수를 돌려줌
function mergeAll(side){let n=0;for(let p;p=mergePair(side);n++)mergeGear(side,...p);return n}
// 빈칸 채우기: 대기 칸의 장인 아이템을 비싼 유닛부터, 높은 단계부터 빈칸에 나눠 줌. 이미 든 종류는 건너뜀 (합치거나 바꾸지 않음)
function fillPlan(side){
 const P=S.p[side],left=P.items.filter(o=>ITEMS[o.kind].lv).sort((a,b)=>ITEMS[b.kind].lv-ITEMS[a.kind].lv),plan=[];if(!left.length)return plan;
 for(const u of P.roster.filter(u=>canGear(side,u)).sort((a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0))){
  const sets=(u.items||[]).map(o=>ITEMS[o.kind].set);let room=ITEM_MAX-sets.length;
  while(room-->0){const i=left.findIndex(o=>!sets.includes(ITEMS[o.kind].set)&&fitsGear(o.kind,u,side));if(i<0)break;const[o]=left.splice(i,1);sets.push(ITEMS[o.kind].set);plan.push([o,u])}}
 return plan;
}
function fillGear(side){const plan=fillPlan(side);return plan.filter(([o,u])=>equip(side,o,u)).length}
// 장인의 검의 생명력 흡수. 흑요석 검은 체력이 적으면 더 많이 흡수함
function gearDrain(u){const low=gearWith(u,'lowDrain');return gearOf(u,'drain')+(low&&u.hp<=u.max*low.at+1e-6?low.add:0)}
// 흑요석 검: u가 기본 공격으로 겨눈 적 t를 맞힌 뒤, 둘레의 다른 적 유닛에게도 피해를 줌. n: 그 공격의 피해(명중 굴림 포함)
function gearHit(u,t,n){
 const sp=gearWith(u,'splash');if(!sp)return;
 const list=S.units.filter(o=>o!==t&&o.side!==u.side&&o.hp>0&&!isOrb(o)&&!(o.iso>0)&&canHit(u,o)&&dist(o,t)<=sp.r);if(!list.length)return;
 S.fx.push({side:u.side,x:t.x,y:t.y,r:sp.r,life:.3,line:'#b9a3ff',fill:'#2a203a55'});
 for(const o of list){const had=Math.max(0,o.hp)+(o.shield||0);scorch(o,n*sp.rate,false,'',{k:'slash',w:.6,soft:true,who:u.side});drainHeal(u,had-Math.max(0,o.hp)-(o.shield||0),gearDrain(u))} // 때린 유닛을 by.from으로 넘기지 않아, 스킬처럼 납 차폐탑을 채우지 않음
}
// 흑요석 검: 들고 있는 동안 둘레의 적 유닛이 화상에 걸림 (환영과 멈춘 유닛은 제외)
function gearStep(){
 for(const u of S.units){const r=u.hp>0&&!u.phantom&&!(u.iso>0)?gearOf(u,'aura'):0;if(!r||laneTruce(u.lane))continue;
  for(const o of S.units)if(o.side!==u.side&&o.hp>0&&!isOrb(o)&&dist(o,u)<=r)kindle(o,u.side)}
}
// 잿더미 지팡이: 스킬을 쓰면 둘레의, 화상에 걸린 적 유닛과 구조물, 본부가 터짐. 터지는 것은 game.js의 flareStep ('화염 숙련'의 폭발과 같음)
function gearPop(u,towers){
 const r=gearOf(u,'pop');if(!r)return;
 const list=[...S.units,...towers,S.p[1-u.side].base].filter(o=>o.side===1-u.side&&o.flame>0&&!(o.iso>0)&&dist(o,u)<=r);if(!list.length)return;
 for(const o of list){o.flame=0;o.flared=o.popped=true}
 S.fx.push({side:u.side,x:u.x,y:u.y,r,life:.45,line:'#ff9d2e',fill:'#ff5a1e33'});note(u,'화상 폭발!','#ff9d2e');
}
// 적 진영의 유닛이나 드래곤의 스킬로 받는 피해인지. 유닛을 by.from으로 넘기지 않는 스킬(지옥불, 지진, 돌파처럼 이어지는 것)은 by.art를 붙일 것
const bySkill=(t,by)=>!!by&&!!(by.art||by.foot||by.from&&!by.from.phantom&&by.from.side!==t.side&&(UNITS[by.from.kind]||by.from===S.dragon));
// 불씨 방패: 출격마다 한 번, 쓰러지는 대신 버팀. 유닛을 바로 처치하는 것을 새로 만들면 이것도 부를 것 (제물과 자폭은 제외)
function emberSave(t){
 const k=t.hp<=0&&!t.embered&&!t.phantom&&!t.suicide&&!t.eaten?gearOf(t,'guts'):0;if(!k)return;
 t.embered=true;t.hp=Math.max(1,t.max*k);note(t,'불씨!','#ffb03a');S.fx.push({side:t.side,x:t.x,y:t.y,r:t.r+22,life:.7,line:'#ffb03a',fill:'#ff7a1e55'});
}
// 팔거나 돌려보내는 유닛의 아이템은 대기 칸으로 돌아옴
function ungear(side,u){if(u.items&&u.items.length)S.p[side].items.push(...u.items);u.items=[]}
// 무작위 아이템 하나를 대기 칸에 만듦. o: 만든 대장간이나 명장
function craft(side,o){
 const kinds=Object.keys(ITEMS).filter(k=>ITEMS[k].lv===1),kind=kinds[rand(kinds.length)],name=ITEMS[kind].name;
 S.p[side].items.push({id:newId(),kind,lane:null});note(o,name+' 완성!','#ffe08a');questCraft(side);
 tell(side,`'${name}'${josa(name,'이','가').slice(name.length)} 완성되었습니다. 대기 칸에서 배치한 유닛에게 끌어다 놓거나, 같은 아이템에 겹쳐 합치세요.`);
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
