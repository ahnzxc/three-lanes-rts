// 웹 주소로 연 게임을 늘 최신 버전으로 유지함. 더블클릭(file://)으로 열면 아무것도 하지 않음
// publish.ps1이 올릴 때마다 index.html의 build와 version.txt에 같은 번호를 적음. 둘이 다르면 새 버전이 올라온 것
// 게임이 오류로 멈춰도 고친 버전을 받을 수 있게 가장 먼저 불러오고, 다른 파일에 기대지 않음
(()=>{
 const build=document.querySelector('meta[name="build"]').content;
 if(!build||!location.protocol.startsWith('http'))return;
 const CHECK_MS=60000;let newer=null;
 if(location.search.startsWith('?v='))history.replaceState(null,'',location.pathname); // 주소를 깔끔하게
 async function check(){
  try{
   const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;
   const v=(await r.text()).trim();newer=/^[\d-]+$/.test(v)&&v!=build?v:null;apply();
  }catch(e){} // 인터넷이 잠깐 끊겨도 게임은 계속함
 }
 // 게임 중이거나 방 코드를 입력하는 동안에는 미루고, 시작 화면으로 돌아오면 바꿈
 const busy=()=>{try{return !S.waiting||menuStep=='room'}catch(e){return false}};
 function apply(){
  if(!newer||busy())return;
  const last=(sessionStorage.getItem('update')||'').split(' '); // 새 파일이 아직 퍼지지 않았을 때 새로고침을 되풀이하지 않게
  if(last[0]==newer&&Date.now()-last[1]<CHECK_MS)return;
  sessionStorage.setItem('update',newer+' '+Date.now());
  location.replace(location.pathname+'?v='+newer);
 }
 check();setInterval(check,CHECK_MS);setInterval(apply,1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
})();
