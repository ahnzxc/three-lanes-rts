if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 장인 아이템의 화면: 대기 칸의 버튼(모두 합치기, 빈칸 채우기, 장비 목록), 겹쳐서 합치기, 받을 유닛의 표시. 규칙은 craft.js
let gearOpen=false,gearPing=null; // gearPing: 지도에서 강조하는 유닛 {u, until}
const ro=w=>{const n=(w.charCodeAt(w.length-1)-0xAC00)%28;return n&&n!==8?'으로':'로'}; // 받침이 없거나 ㄹ이면 '로'
const gearHolders=()=>S.p[0].roster.filter(u=>(u.items||[]).length);
// 대기 칸에 붙는 버튼들. 장인 아이템이 하나도 없으면 빈 글
function gearTools(){
 const P=S.p[0],stock=P.items.some(o=>ITEMS[o.kind].lv);if(!stock&&!gearHolders().some(u=>u.items.some(o=>ITEMS[o.kind].lv)))return'';
 const btn=(k,label,off)=>`<button class="gtool${k=='list'&&gearOpen?' on':''}" data-gear="${k}" aria-disabled="${!!off}">${label}</button>`,n=fillPlan(0).length;
 return`<span class="gtools">${btn('merge','모두 합치기',!mergePair(0))}${btn('fill','빈칸 채우기',!n)}${btn('list','장비 목록')}</span>`;
}
$('#tray').addEventListener('click',e=>{
 const b=e.target.closest('[data-gear]');if(!b)return;const k=b.dataset.gear,P=S.p[0];
 if(k=='list'){gearOpen=!gearOpen;return}
 sel=null;
 if(k=='merge'){const n=act.mergeAll(),no=!hasSmith(0)&&P.items.some((o,i)=>ITEMS[o.kind].lv==2&&P.items.findIndex(q=>q.kind==o.kind)!==i);say(n?n+'번 합쳤습니다.'+(no?' '+smithNo:''):no?smithNo:'합칠 수 있는 같은 아이템이 없습니다.');return}
 const n=act.fillGear();say(n?`비싼 유닛부터 아이템 ${n}개를 나눠 주었습니다. 다음 출격부터 효과가 있습니다.`:locked()?'마지막 턴에는 줄 수 없습니다.':P.items.some(o=>ITEMS[o.kind].lv)?'아이템을 받을 빈칸이 있는 유닛이 없습니다.':'대기 칸에 나눠 줄 아이템이 없습니다.');
});
// 끌던 아이템을 놓은 곳에 있는 대기 칸의 아이템 (없으면 undefined)
function trayGear(e){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#tray [data-item]');return b&&ITEMS[b.dataset.item]?S.p[0].items[+b.dataset.i]:undefined}
function stackGear(a,b){
 if(a.kind!==b.kind){say('같은 종류, 같은 단계의 아이템끼리만 합칠 수 있습니다.');return}
 const no=mergeNo(0,a.kind);if(no){say(no);return}
 if(act.merge(a,b))say(`합치기! '${nameOf(b.kind)}'${ro(nameOf(b.kind))} 바뀌었습니다.`);
}
// 아이템을 고르거나 끄는 동안 유닛 둘레의 원: 빈칸 2개 초록, 1개 노랑, 없으면 회색, 줄 수 없으면 붉은색. 주면 합쳐지는 유닛 위에는 합친 뒤의 아이콘
function gearRing(k,u,now){
 if(gearNo(0,k,u)){ring(u.x,u.y,20,'#ff444466');return}
 const free=ITEM_MAX-(u.items||[]).length,[line,fill]=free>1?['#5fe38a','#5fe38a44']:free?['#ffd84d','#ffd84d44']:['#aab4c3','#aab4c333'];ring(u.x,u.y,20,line,fill);
 if(sameGear(u,k)?.kind===k){const p=headSpot(u);gearIcon(ITEMS[k].up,p.x,p.y-(WIDE?26:18)-3*Math.sin(now*6),WIDE?24:17)}
}
// 장비 목록에서 얼굴을 누른 유닛. 전장에 살아 있어 출격을 기다리지 않는 유닛은 전장의 모습을, 마차에 탄 유닛은 마차를 강조
function drawGearPing(){
 const q=gearPing;if(!q)return;const left=q.until-performance.now();if(left<=0||S.over||S.waiting||!S.p[0].roster.includes(q.u)){gearPing=null;return}
 const u=pingAt(q.u),k=(left/700)%1;ring(u.x,u.y,24,'#ffe08a','#ffe08a55');ring(u.x,u.y,24+46*k,'#ffe08a');
}
const pingAt=u=>soleOut(0,u.kind)&&S.units.find(o=>!o.side&&o.kind===u.kind&&o.hp>0&&!o.phantom)||u.ride&&S.p[0].roster.find(o=>o.id===u.ride)||u;
function gearsHtml(){
 const P=S.p[0],worth=(a,b)=>(COST[b.kind]||0)-(COST[a.kind]||0),list=gearHolders().sort(worth),none=P.roster.filter(u=>u.lane!==null&&!(u.items||[]).length&&!UNITS[u.kind].cargo).length,stock=P.items.filter(o=>ITEMS[o.kind].lv);
 const slot=o=>o?`<span class="gslot l${ITEMS[o.kind].lv||0}" data-info="${o.kind}" title="${nameOf(o.kind)}">${icon(o.kind)}<small>${nameOf(o.kind).replace('장인의 ','')}</small></span>`:'<span class="gslot empty">빈칸</span>';
 return`<div class="ghead"><b>장비 목록</b><small>${hasSmith(0)?'명장 배치됨 · 3단계 가능':'3단계는 배치1명장 필요'}</small><button data-shut="1" aria-label="닫기">✕</button></div><div class="glist">`+
  (list.map(u=>`<div class="grow"><button class="gface" data-ping="${u.id}" aria-label="${nameOf(u.kind)} 위치 보기"><img alt="" src="${faceOf(u)}"></button><div class="gname"><b>${nameOf(u.kind)}</b><small>${u.lane===null?'대기 칸':NAMES[u.lane]}</small></div>${[...Array(ITEM_MAX)].map((_,i)=>slot(u.items[i])).join('')}</div>`).join('')||'<p>아직 장비를 든 유닛이 없습니다.</p>')+
  `</div><div class="gfoot">대기 칸 ${stock.length}개 · 장비 없는 배치 유닛 ${none}기</div>`;
}
function gearUi(){
 const d=$('#gears');if(gearOpen&&(S.over||S.waiting||!gearTools()))gearOpen=false;
 if(d.hidden===gearOpen){d.hidden=!gearOpen;document.body.classList.toggle('gearing',gearOpen)}
 if(gearOpen)setHtml(d,gearsHtml());
}
$('#gears').addEventListener('pointerdown',e=>e.stopPropagation()); // 조작 창이 끌리지 않게
$('#gears').addEventListener('click',e=>{
 if(e.target.closest('[data-shut]')){gearOpen=false;return}
 const b=e.target.closest('[data-ping]'),u=b&&S.p[0].roster.find(u=>u.id===+b.dataset.ping);if(!u)return;
 if(u.lane===null){say(nameOf(u.kind)+josa(nameOf(u.kind),'은','는').slice(nameOf(u.kind).length)+' 아직 배치하지 않았습니다.');return}
 gearPing={u,until:performance.now()+3500};const at=pingAt(u);if(WIDE||zoom>1.01)moveLook((at.x-HALF)/50,(at.y-HALF)/50);viewUnit(at);
});
