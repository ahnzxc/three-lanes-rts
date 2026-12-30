if(!window.THREE)throw new Error('three') // 3D 라이브러리가 없으면 여기서 멈춤 (안내 문구는 scene.js)
// 튜토리얼: 시작 화면에서 고름. 왕국으로 실제 게임을 열고, LESSONS를 차례로 보여 줌. 규칙이 자주 바뀌므로 기본 틀과 기본 조작만 다룰 것
// title, text: 안내 글. done: 이 조건이 되면 저절로 다음으로 (없으면 '다음' 버튼). at: 눌러야 할 곳(CSS 선택자를 돌려주는 함수)을 반짝이게 함
// enter: 그 단계가 시작될 때, skip: '건너뛰기'를 누르면 대신 해 주는 것. run: 시간이 흐르는 단계 (없으면 읽는 동안 멈춤)
// S.learn: {i: 몇 번째 단계, at: 유닛의 처음 위치}. 튜토리얼이 아니면 없음. 상대 AI는 움직이지 않고 보병 2명만 보냄
const mineOf=k=>S.p[0].towers.find(t=>t.kind==k),shopAt=(c,k)=>()=>shopTab===c?WIDE&&shopTier[c]?`[data-panel="${c}"] [data-page="0"]`:`[data-buy="${k}"]`:`[data-cat="${c}"]`;
const LESSONS=[
 {title:'목표',text:()=>'적 본부를 부수면 승리, 내 본부가 부서지면 패배입니다. 유닛은 길을 따라 스스로 나아가 싸웁니다.'},
 {title:'화면 보기',text:()=>WIDE?'빈 곳을 끌거나 화살표키를 누르면 화면이 움직입니다. 마우스 휠을 굴리면 확대, 축소됩니다.':'두 손가락을 벌리거나 \'확대\'를 누르면 가까이 보이고, 오므리면 다시 멀어집니다. 확대한 뒤 빈 곳을 끌면 화면이 움직입니다.',at:()=>WIDE?'#zoomOut':'#zoom'},
 {title:'유닛 사기',text:()=>WIDE?'오른쪽 아래의 구매 창에서 보병을 사세요. 아이콘에 적힌 글자 Q를 눌러도 됩니다.':'\'유닛\'을 누르고 보병을 사세요.',at:shopAt(0,'inf'),done:()=>S.p[0].roster.length>0,skip:()=>act.buy('inf'),enter(){homeCam()}},
 {title:'유닛 옮기기',text:()=>'산 유닛은 길 위에 바로 놓입니다. 끌어서 파란 범위 안의 다른 곳으로 옮겨 보세요.',done:()=>{const u=S.p[0].roster[0],a=S.learn.at;return!!u&&!!a&&u.lane!==null&&(u.x!==a.x||u.y!==a.y)},enter(){shopTab=null;const u=S.p[0].roster[0];S.learn.at=u&&{x:u.x,y:u.y}}},
 {title:'건물 짓기',text:()=>mineOf('tower')?'맵에 흐릿하게 나타난 쇠뇌탑을 하늘색 범위 안의 원하는 곳으로 끌어다 놓으세요. 두 번 누르면 그 자리에 놓입니다.':'\'구조물\'을 누르고 쇠뇌탑을 사세요. 준비 시간에 놓은 건물은 바로 완성됩니다.',at:()=>mineOf('tower')?'#tray [data-item="tower"]':shopAt(1,'tower')(),done:()=>!!mineOf('tower')&&mineOf('tower').lane!==null},
 {title:'주문 사기',text:()=>'\'주문\'을 누르고 전력 질주를 사세요. 아군을 잠시 빠르게 합니다.',at:shopAt(2,'rush'),done:()=>S.p[0].spells.rush.length>0,skip:()=>act.buy('rush'),enter(){shopTab=null}},
 {title:'라운드 시작',text:()=>'\'준비 완료\'를 누르면 라운드가 시작됩니다.',at:()=>'#ready',done:()=>S.phase=='round',skip:()=>act.ready(),enter(){shopTab=null}},
 {title:'턴',text:()=>`${TURN}초마다 새 턴이 시작되고, 배치한 유닛이 매번 다시 출격합니다. 라운드 중에도 유닛, 구조물, 주문을 살 수 있습니다.`},
 {title:'주문 쓰기',text:()=>S.p[0].spells.rush.length?'대기 칸의 전력 질주를 내 유닛 위로 끌어다 놓으세요.':'\'주문\'에서 전력 질주를 사세요.',at:()=>S.p[0].spells.rush.length?'#tray [data-item="rush"]':shopAt(2,'rush')(),done:()=>S.p[0].tried.includes('rush'),enter(){homeCam()}},
 {title:'준비 끝!',text:()=>`라운드가 끝나면 골드를 받고 다시 준비합니다. ${matchMedia('(hover:hover)').matches?'구매 버튼을 오른쪽 클릭하면 하나를 팔고, Ctrl을 누른 채로 오른쪽 클릭하면':'버튼을 길게 누르면'} 자세한 설명이 보입니다.`,run:true}
];
const learning=()=>!!S.learn&&!S.waiting,learnHold=()=>learning()&&!LESSONS[S.learn.i].run; // learnHold: 시간이 멈춰 있는지 (main.js의 advance)
function startLearn(){
 S.learn={i:0};begin('kingdom','kingdom',false);
 for(let i=0;i<2;i++)if(buy(1,'inf'))musterMid(1,S.p[1].roster.at(-1));
 say('');
}
function nextLesson(to){
 const n=S.learn.i=to??S.learn.i+1;if(n>=LESSONS.length){reset();homeCam();return}
 S.p[0].gold=Math.max(S.p[0].gold,100);LESSONS[n].enter?.(); // 골드를 다른 곳에 써도 이어서 할 수 있게
}
let learnKey=null;
function learnUi(){
 const on=learning(),fight=LESSONS.findIndex(l=>l.title=='턴');
 if(on&&S.phase=='round'&&S.learn.i<fight)nextLesson(fight); // 배우는 도중에 '준비 완료'를 눌러도 막히지 않게
 else if(on&&LESSONS[S.learn.i].done?.())nextLesson();
 const L=learning()&&!S.over?LESSONS[S.learn.i]:null,last=L&&S.learn.i==LESSONS.length-1;
 const html=!L?'':`<small>튜토리얼 ${S.learn.i+1}/${LESSONS.length}</small><b>${L.title}</b><p>${L.text()}</p><div><button data-learn="quit">${last?'시작 화면으로':'그만두기'}</button>${last?'':`<button data-learn="next" class="${L.done?'':'go'}">${L.done?'건너뛰기':'다음'}</button>`}</div>`;
 if(html!==learnKey){learnKey=html;const d=$('#coach');d.innerHTML=html;d.hidden=!html;document.body.classList.toggle('learning',!!html)}
 const spot=L&&L.at?$(L.at()):null;document.querySelectorAll('.point').forEach(b=>{if(b!==spot)b.classList.remove('point')});spot?.classList.add('point');
}
$('#coach').addEventListener('click',e=>{
 const b=e.target.closest('[data-learn]');if(!b||!learning())return;
 if(b.dataset.learn=='quit'){reset();homeCam();return}
 const L=LESSONS[S.learn.i];L.skip?.();if(!L.done||!L.done())nextLesson();
});
