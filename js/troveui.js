if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 용의 보물 카드 고르기. 전투가 이어지는 동안 전장을 덜 가리게 위쪽의 작은 줄로 보이고, 고르면 한 줄로 접힘. 도착하기 전에는 다시 펼쳐 바꿀 수 있음
let troveKey=null,troveOpen=true;
const troveSet=k=>'용의 보물 · '+TROVE.cards[k].set;
// 지금 발동하면 어떻게 되는지. 병력의 차이는 보이는 적만으로 어림함
function troveNow(k){
 const P=S.p[0],b=P.base,seen=S.units.filter(u=>!u.side||seenBy(eyes(0),u));
 if(k=='dMolt'){const rev=Math.min(TROVE.cards.dMolt.count,P.fallen.length),rep=moltRepairList(0,TROVE.cards.dMolt.count-rev).length;return rev&&rep?`부활 ${rev} · 수리 ${rep}`:rev?`부서진 것 ${rev}개 부활`:rep?`다친 건물 ${rep}채 수리`:'대상 건물 없음'}
 if(k=='dScale'){const n=Math.min(scaleHeal(0),b.max-b.hp)*healRate(b);return n>0?'지금 체력 +'+Math.ceil(n):'본부 체력 가득'}
 if(k=='dBlood')return'지금 공격력 +'+Math.round(bloodGain(0)*100)+'%';
 if(k=='dFang'){const n=fangCount(0,seen);return`보이는 적 기준 ${n}기`}
 if(k=='dPact')return'지금 체력 '+Math.round(UNITS.wyrm.hp+Math.max(0,b.max-b.hp));
 return'';
}
function troveUi(){
 const box=$('#trove'),h=S.over||S.waiting?null:S.p[0].hoard,key=h?[h.cards,h.pick,troveOpen].join():'';
 if(key!==troveKey){
  const dealt=h&&!(troveKey||'').startsWith(h.cards.join());if(dealt){troveOpen=true;troveKey=[h.cards,h.pick,true].join()}else troveKey=key;
  box.hidden=!h;box.className=h&&h.pick&&!troveOpen?'small':'';
  box.innerHTML=!h?'':h.pick&&!troveOpen?`<button data-trove-open="1">${icon(h.pick)}<span><b>${TROVE.cards[h.pick].name}</b><small class="eta"></small></span><span class="swap">바꾸기</span></button>`:
   `<p><b>용의 보물</b> 하나를 고르세요 · <span class="eta"></span></p><div>${h.cards.map(k=>`<button data-trove="${k}" data-info="${k}" class="${dealt?'deal ':''}${h.pick==k?'on':''}" style="--set:rgb(${TROVE_LIGHT[TROVE.cards[k].set]})"><small>${TROVE.cards[k].set}</small>${icon(k)}<b>${TROVE.cards[k].name}</b><span>${shortOf(k)}</span><em data-now="${k}"></em></button>`).join('')}</div>`}
 if(!h)return;
 const set=(o,t)=>{if(o&&o.textContent!==t)o.textContent=t},u=S.units.find(u=>!u.side&&u.chest&&!u.egg);
 set(box.querySelector('.eta'),u?`약 ${Math.max(1,Math.ceil(troveDeep(0,u)/(SPEED*CARRY.speed)/TEMPO))}초 뒤 대기 칸에 보관`:'본부에 도착하면 대기 칸에 보관');
 box.querySelectorAll('[data-now]').forEach(o=>set(o,troveNow(o.dataset.now)));
}
$('#trove').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.troveOpen)troveOpen=true;else if(act.trove(b.dataset.trove))troveOpen=false;
});
