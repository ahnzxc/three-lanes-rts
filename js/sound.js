// 스킬 효과음. 소리 파일 없이 브라우저의 Web Audio로 그때그때 합성함
// 이펙트가 화면에 그려질 때(skillfx.js의 drawSkill) 한 번씩 남. 그래서 안개 속의 스킬은 소리도 나지 않음
const SOUND_VOL=.5,SOUND_GAP=.09,SOUND_MAX=10; // 전체 크기, 같은 소리가 다시 날 수 있는 간격(초), 동시에 나는 소리의 수
let audio=null,soundOut=null,soundOn=true,soundLive=0;const heard=new Set(),soundLast={};
try{soundOn=localStorage.getItem('sound')!=='off'}catch(e){} // 저장소가 막힌 브라우저에서는 늘 켠 채로 시작

// 소리 만들기 도구. c: 오디오, out: 내보낼 곳, t: 시작 시각. at: 시작에서 늦추는 시간(초), dur: 길이, vol: 크기, to: 끝날 때의 높이
function soundKit(c,out,t){
 const shape=(at,dur,vol,rise)=>{const v=c.createGain(),s=t+at;v.gain.setValueAtTime(.0001,s);v.gain.exponentialRampToValueAtTime(vol,s+Math.min(rise,dur*.5));v.gain.exponentialRampToValueAtTime(.0001,s+dur);v.connect(out);return v};
 return{
  // wobble: [1초에 떨리는 횟수, 떨리는 폭(Hz)], cut: 이보다 높은 소리를 깎음
  tone({f,to=f,type='sine',at=0,dur=.3,vol=.3,rise=.008,cut,wobble}){
   const o=c.createOscillator(),s=t+at;o.type=type;o.frequency.setValueAtTime(f,s);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,s+dur);
   let end=shape(at,dur,vol,rise);if(cut){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;q.connect(end);end=q}
   if(wobble){const l=c.createOscillator(),d=c.createGain();l.frequency.value=wobble[0];d.gain.value=wobble[1];l.connect(d);d.connect(o.frequency);l.start(s);l.stop(s+dur)}
   o.connect(end);o.start(s);o.stop(s+dur)},
  // 바람, 불, 흙처럼 높이가 없는 소리. pass: 걸러 내는 방식
  noise({f,to=f,pass='lowpass',q=1,at=0,dur=.3,vol=.3,rise=.005}){
   const s=t+at,b=c.createBufferSource(),w=c.createBiquadFilter();b.buffer=noiseBuf(c);b.loop=true;w.type=pass;w.Q.value=q;w.frequency.setValueAtTime(f,s);if(to!==f)w.frequency.exponentialRampToValueAtTime(to,s+dur);
   b.connect(w);w.connect(shape(at,dur,vol,rise));b.start(s,Math.random());b.stop(s+dur)}
 };
}
let noiseData=null;
function noiseBuf(c){
 if(!noiseData||noiseData.sampleRate!==c.sampleRate){noiseData=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=noiseData.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 return noiseData;
}
// 스킬마다 소리. r은 이펙트의 장면에 소리를 맞추기 위한 배율(배속이면 짧아짐). 칼, 거울, 포탄의 시각은 skillfx.js와 draw.js의 장면에 맞춤
const SKILL_SOUNDS={
 // 지휘관: 나팔 신호
 aura({tone},r){[[392,0,.16],[523,.13,.16],[659,.26,.6]].forEach(([f,at,dur])=>{tone({f,type:'sawtooth',at:at*r,dur,vol:.2,rise:.03,cut:1900});tone({f:f*1.005,type:'square',at:at*r,dur,vol:.07,rise:.03,cut:1300})});tone({f:784,type:'sawtooth',at:.26*r,dur:.6,vol:.09,rise:.04,cut:1700})},
 // 사제: 맑게 올라가는 종소리
 heal({tone},r){[784,988,1175,1568].forEach((f,i)=>{tone({f,at:(.05+i*.085)*r,dur:.55,vol:.17});tone({f:f*2.01,at:(.05+i*.085)*r,dur:.25,vol:.045})})},
 // 성기사: 방패가 울리는 쇳소리와 낮은 화음
 self({tone,noise}){noise({f:3200,pass:'bandpass',q:3,dur:.09,vol:.3});[620,1130,1710,2390].forEach((f,i)=>tone({f,dur:.75-i*.13,vol:.14-i*.025}));[262,330,392].forEach(f=>tone({f,type:'triangle',at:.04,dur:.7,vol:.09,rise:.08}))},
 // 숲그늘 궁수: 활시위가 튕기고, 바람을 가르며 멀어지는 휘파람
 pierce({tone,noise},r){tone({f:320,to:150,type:'triangle',dur:.22,vol:.3});noise({f:1800,to:5200,pass:'bandpass',q:4,dur:.4*r,vol:.26,rise:.03});[1175,1568].forEach((f,i)=>tone({f,to:f*.7,at:(.04+i*.05)*r,dur:.4,vol:.08}))},
 // 사령술사: 무덤에서 솟는 떨리는 신음
 raise({tone,noise}){[110,116.5,164.8].forEach(f=>tone({f,to:f*1.5,type:'sawtooth',dur:1.1,vol:.12,rise:.3,cut:700,wobble:[6,7]}));tone({f:520,to:260,at:.1,dur:.95,vol:.09,rise:.25,wobble:[7,28]});noise({f:350,to:1100,pass:'bandpass',q:5,dur:1,vol:.22,rise:.4})},
 // 대천사: 반짝이는 빛, 이어서 칼 세 자루가 꽂힘
 swords({tone,noise},r){[1319,1661,1976].forEach((f,i)=>tone({f,at:i*.035*r,dur:.4,vol:.07,rise:.05}));for(let i=0;i<3;i++){const at=(.19+i*.045)*r;noise({f:5200,pass:'highpass',at,dur:.07,vol:.2});[1480,2230,3370].forEach(f=>tone({f:f*(1+i*.07),at,dur:.42,vol:.065}));tone({f:170,to:70,at,dur:.13,vol:.22})}},
 // 타천사: 불길이 터지는 폭음과 낮은 으르렁거림
 hell({tone,noise}){tone({f:130,to:34,dur:.6,vol:.5});noise({f:260,to:2300,dur:.3,vol:.35,rise:.15});noise({f:2300,to:240,at:.22,dur:.95,vol:.4,rise:.04});[73,77.8,110].forEach(f=>tone({f,to:f*.8,type:'sawtooth',dur:1,vol:.13,rise:.06,cut:520}))},
 // 거대 골렘: 땅이 울리고 돌이 굴러떨어짐
 quake({tone,noise},r){tone({f:92,to:27,dur:.8,vol:.65});noise({f:170,to:70,dur:.95,vol:.75});noise({f:900,to:200,dur:.18,vol:.4});for(let i=0;i<6;i++)noise({f:480+i%3*230,pass:'bandpass',q:7,at:(.28+i*.095)*r,dur:.07,vol:.5-i*.05})},
 // 거울 환술사: 유리가 울리다가 깨짐
 mirror({tone,noise},r){tone({f:1200,to:1900,dur:.36*r,vol:.11,rise:.12,wobble:[13,45]});tone({f:1807,to:2850,dur:.36*r,vol:.06,rise:.12});const at=.35*r;noise({f:3600,pass:'highpass',at,dur:.32,vol:.27});for(let i=0;i<9;i++)tone({f:2300+(i*733)%3100,at:at+i*.028,dur:.17,vol:.075})},
 // 대제독: 포탄이 날아드는 휘파람과 이어지는 폭발
 barrage({tone,noise},r){noise({f:750,dur:.14,vol:.3});tone({f:1500,to:420,dur:.24*r,vol:.08,rise:.03});for(let i=0;i<7;i++){const at=(.21+i*.0975)*r,v=i?1:1.5;tone({f:125+i%3*18,to:38,at,dur:.3,vol:.27*v});noise({f:1500-i%3*300,to:160,at,dur:.32,vol:.28*v})}},
 // 비전 검사: 칼이 뽑히는 울림과 위로 모이는 마력
 empower({tone,noise},r){noise({f:2600,to:5200,pass:'bandpass',q:4,dur:.2,vol:.22,rise:.05});[880,1320,1980].forEach((f,i)=>tone({f,to:f*1.2,at:i*.05*r,dur:.5,vol:.09,rise:.03}));tone({f:220,to:660,type:'triangle',at:.1*r,dur:.55*r,vol:.16,rise:.2,wobble:[9,12]});tone({f:1760,at:.6*r,dur:.35,vol:.11})},
 // 마나 화수분: 물방울이 퐁퐁 솟는 소리와 맑은 종소리 (자주 나므로 작게)
 pour({tone,noise},r){[420,560,740].forEach((f,i)=>tone({f,to:f*1.9,at:i*.08*r,dur:.12,vol:.14}));noise({f:900,to:2400,pass:'bandpass',q:2,dur:.3*r,vol:.1,rise:.08});[1175,1760].forEach((f,i)=>tone({f,at:(.28+i*.08)*r,dur:.4,vol:.07}))},
 // 이단심문관: 책장이 넘어가는 소리, 속삭임, 낙인이 찍히는 쿵 소리
 seize({tone,noise},r){for(let i=0;i<4;i++)noise({f:1800+i*500,to:900,pass:'bandpass',q:1.5,at:i*.09*r,dur:.1,vol:.28});[147,155.6,220].forEach(f=>tone({f,type:'sawtooth',dur:.75*r,vol:.1,rise:.2,cut:750,wobble:[5,4]}));const at=.65*r;tone({f:150,to:45,at,dur:.35,vol:.5});noise({f:5200,to:1500,pass:'highpass',at,dur:.45,vol:.14})},
 // 대마법사: 세 원소의 음이 차례로 올라가다가, 두루마리가 펼쳐지며 메아리처럼 되풀이되는 종소리
 echo({tone,noise},r){[523,659,784].forEach((f,i)=>tone({f,to:f*1.5,type:'triangle',at:i*.12*r,dur:.4,vol:.13,rise:.04,wobble:[8,9]}));noise({f:900,to:3600,pass:'bandpass',q:3,dur:.5*r,vol:.16,rise:.2});for(let i=0;i<3;i++){const at=(.48+i*.17)*r;[1047,1568].forEach(f=>tone({f,at,dur:.5,vol:.13/(i+1)}))}noise({f:3000,to:1400,pass:'bandpass',q:1.5,at:.48*r,dur:.16,vol:.2})},
 // 전설의 대장장이: 망치가 모루를 치는 소리, 이어서 3초 동안 불을 뿜는 소리
 breath({tone,noise},r){[1240,2310,3480].forEach((f,i)=>tone({f,dur:.5-i*.12,vol:.12-i*.03}));tone({f:110,to:48,at:.05,dur:.35,vol:.35});for(let i=0;i<7;i++){const at=(.06+i*.38)*r,dur=.8*r;noise({f:700+i%3*250,to:380,at,dur,vol:.3,rise:.15});noise({f:220,to:120,at,dur,vol:.34,rise:.2});noise({f:2600-i%2*500,pass:'bandpass',q:1.5,at,dur,vol:.07,rise:.15})}},
 // 갈고리 선원: 휙 던지는 바람 소리, 쩔렁이는 쇠사슬, 걸리는 소리
 hook({tone,noise},r){noise({f:600,to:2700,pass:'bandpass',q:2,dur:.15,vol:.45,rise:.05});tone({f:240,to:85,at:.13*r,dur:.14,vol:.4});for(let i=0;i<8;i++){const at=(.05+i*.062)*r;tone({f:2050+(i*617)%1150,type:'square',at,dur:.045,vol:.05,cut:5500});noise({f:4300,pass:'bandpass',q:6,at,dur:.035,vol:.22})}}
};
// 브라우저는 사용자가 화면을 누르기 전에는 소리를 막으므로, 처음 누를 때 준비함
function wakeSound(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 if(!audio){audio=new A();const l=audio.createDynamicsCompressor();l.threshold.value=-14;l.ratio.value=8;soundOut=audio.createGain();soundOut.gain.value=SOUND_VOL;soundOut.connect(l);l.connect(audio.destination)}
 if(audio.state!='running')audio.resume().catch(()=>{});
}
addEventListener('pointerdown',wakeSound);addEventListener('keydown',wakeSound);
// 이펙트 f의 소리를 한 번만 냄. 화면 왼쪽의 일은 왼쪽에서 들리고, 화면 밖이면 멀수록 작아짐
function playSkill(f){
 if(!f.id||heard.has(f.id))return;heard.add(f.id);if(heard.size>400)heard.delete(heard.values().next().value);
 if(!soundOn||!audio||audio.state!='running'||!has(SKILL_SOUNDS,f.skill)||f.life<f.full*.6)return; // 이미 한참 지난 것이 뒤늦게 보이면 소리는 생략
 const now=audio.currentTime;if(now-(soundLast[f.skill]??-9)<SOUND_GAP||soundLive>=SOUND_MAX)return;
 const p=scr(f.x,f.y),x=p.x/VW*2-1,y=p.y/VH*2-1,far=Math.max(0,Math.abs(x)-1,Math.abs(y)-1);if(far>2)return;
 soundLast[f.skill]=now;const v=audio.createGain();v.gain.value=1/(1+far*3);let to=v;
 if(audio.createStereoPanner){const s=audio.createStereoPanner();s.pan.value=Math.max(-1,Math.min(1,x))*.6;v.connect(s);to=s}
 to.connect(soundOut);SKILL_SOUNDS[f.skill](soundKit(audio,v,now+.01),1/Math.max(1,S.pvp?1:speed));
 soundLive++;setTimeout(()=>{soundLive--;to.disconnect()},f.skill=='breath'?3400:1800);
}
// 화면 어디를 보고 있어도 들리는 소리: 기적(miracle)과 상대의 신앙심 경고(omen)
const WIDE_SOUNDS={
 // 땅을 울리는 북, 성가대처럼 겹치는 화음, 위로 흩어지는 종소리
 miracle({tone,noise}){tone({f:98,to:36,dur:1.3,vol:.6});noise({f:180,to:3200,dur:1,vol:.2,rise:.7});[131,196,262,330,392,523].forEach((f,i)=>{tone({f,type:'sawtooth',at:.12+i*.05,dur:2.9,vol:.085,rise:.7,cut:1300,wobble:[5,2.5]});tone({f:f*2,type:'triangle',at:.3+i*.05,dur:2.4,vol:.04,rise:.8})});[1047,1319,1568,2093,2637].forEach((f,i)=>{tone({f,at:.55+i*.13,dur:1.6,vol:.075});tone({f:f*2.01,at:.55+i*.13,dur:.6,vol:.02})})},
 // 낮게 두 번 울리는 종
 omen({tone}){for(const at of[0,.7])[165,196,392,466].forEach((f,i)=>tone({f,at,dur:1.7-i*.25,vol:.2-i*.04}))}
};
function playWide(name){
 if(!soundOn||!audio||audio.state!='running')return;
 const v=audio.createGain();v.connect(soundOut);WIDE_SOUNDS[name](soundKit(audio,v,audio.currentTime+.01));setTimeout(()=>v.disconnect(),4500);
}
function soundButton(){const b=$('#sound');b.textContent=soundOn?'소리 켜짐':'소리 꺼짐';b.classList.toggle('on',soundOn);b.setAttribute('aria-pressed',soundOn)}
$('#sound').onclick=()=>{soundOn=!soundOn;if(soundOut)soundOut.gain.value=soundOn?SOUND_VOL:0;try{localStorage.setItem('sound',soundOn?'on':'off')}catch(e){}soundButton()};
soundButton();
