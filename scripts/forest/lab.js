/* ---------- 칩 설계소: 설계 퍼즐 → 생산 → 배달 → 엽서. 점수 계산은 lab_core.js ---------- */
const LAB=(()=>{
const WF=['c','r','x','m','ow','od','ew','ed','k','ip','an','dp','da','dc','sd','cu','mt','bn','pt','gd','w'];
const MS=[
 {n:'숲길 반딧불 등',s:'밤길을 밝힐 작은 등',who:'rabbit',g:4,p:['pmu','ana','io'],c:[[1,0,2],[0,2,2],[1,2,1]],w:[2,1,3,3],best:93,cost:0,sec:20,coin:80,
  l:'어젯밤엔 다람쥐랑 늦게까지 산책했어. 길이 환하니까 도토리 묻은 자리까지 보이더라. 고마워!'},
 {n:'광부 안전모 램프',s:'굴 속에서 오래 켜지는 램프',who:'mole',g:4,p:['cpu','pmu','io','ana'],c:[[0,1,2],[0,2,1],[3,0,2]],w:[2,2,2,3],best:87,cost:4,sec:45,coin:150,
  l:'굴 속에선 내 코밖에 안 보였거든. 이젠 수정 반짝이는 게 보여. 이렇게 예쁜 데서 일하고 있었을 줄이야.'},
 {n:'등대 불빛 제어기',s:'정해진 때에 돌아가는 등대 불',who:'otter',g:5,p:['cpu','sram','pll','pmu','io','io'],c:[[0,1,3],[2,0,2],[3,0,2],[1,4,1],[3,5,1]],w:[2,4,1,1],best:96,cost:8,sec:90,coin:300,
  l:'등대가 제때 돌아. 안개 낀 밤에도 배가 길을 안 잃어. 나도 이제 마음 놓고 노를 저어.'},
 {n:'할머니의 보청기',s:'작은 소리까지 또렷하게',who:'turtle',g:5,p:['ana','cpu','sram','pmu','io'],c:[[0,1,2],[1,2,2],[3,1,1],[1,4,1],[0,4,1]],w:[1,1,4,4],best:91,cost:10,sec:120,coin:500,
  l:'손주가 소곤소곤 하던 말이 들리더구나. 풍경 소리도 오랜만이고. 천천히 만든 티가 나서 좋다.'},
 {n:'눈 산장 난방 조절기',s:'추운 밤을 알아서 데우기',who:'penguin',g:5,p:['cpu','pmu','pmu','ana','io','sram'],c:[[3,0,2],[0,5,2],[1,0,2],[2,4,1],[1,4,1]],w:[2,4,2,1],best:90,cost:15,sec:180,coin:800,
  l:'난로가 알아서 불을 맞춰 줘. 곰은 딱 좋다는데 나는 더워서 창가에 앉았어. 코코아 식기 전에 놀러 와.'},
 {n:'바다 탐사 로봇',s:'깊은 바다를 비추는 눈',who:'frog',g:6,p:['cpu','sram','sram','ana','rf','pmu','io'],c:[[0,1,2],[0,2,2],[3,0,2],[0,4,2],[5,0,1],[5,6,1]],w:[2,2,3,2],best:92,cost:20,sec:240,coin:1200,
  l:'로봇이 고래를 만났어! 고래 말로는 깊은 데 불 켜고 온 손님은 처음이래. 길도 몇 군데 알려 줬대.'},
 {n:'병원 심박 지킴이',s:'밤새 곁에서 지켜보기',who:'sheep',g:6,p:['cpu','sram','mc','ana','ana','pmu','io','io'],c:[[0,1,3],[0,2,2],[3,0,2],[4,0,2],[2,6,2],[5,0,1],[5,7,1]],w:[2,2,4,1],best:90,cost:25,sec:300,coin:1800,
  l:'밤새 지켜보느라 눈이 빨개지곤 했는데, 이젠 이상하면 바로 알려 줘. 어젯밤엔 나도 조금 잤어.'},
 {n:'숲 기차 신호기',s:'한 번도 틀리면 안 되는 신호',who:'raccoon',g:6,p:['cpu','cpu','sram','pll','rf','io','pmu'],c:[[0,2,3],[1,2,3],[3,0,2],[3,1,2],[0,4,1],[1,5,1],[6,0,1]],w:[4,2,2,1],best:91,cost:30,sec:360,coin:2600,
  l:'신호가 한 번도 안 틀렸어. 막차 타는 친구들이 제시간에 집에 가. 초록 불 볼 때마다 네 생각 할게.'},
 {n:'천문대의 눈',s:'아주 먼 빛을 담는 감지 칩',who:'owl',g:6,p:['npu','sram','mc','ana','pll','pmu','io','io'],c:[[0,1,3],[1,2,2],[3,0,2],[4,0,2],[2,6,2],[5,0,1],[3,7,1]],w:[3,2,3,2],best:91,cost:40,sec:480,coin:3600,
  l:'오늘은 고리 달린 별을 보았다네. 안 믿던 개구리가 한 번 들여다보고는 말이 없어졌지. 자네 덕일세.'},
 {n:'기상 관측 풍선',s:'내일 날씨를 미리 알기',who:'hamster',g:6,p:['cpu','sram','ana','rf','rf','pmu','pll','io'],c:[[0,1,2],[2,0,2],[0,3,2],[0,4,2],[6,0,1],[5,0,1],[5,7,1]],w:[2,2,3,3],best:85,cost:50,sec:600,coin:5000,
  l:'구름 위는 생각보다 조용해! 내일 오후엔 비가 온대. 빨래는 오전에 걷어. 내가 직접 재 본 거야.'},
 {n:'통신 위성',s:'산 너머까지 목소리 전하기',who:'mouse',g:7,p:['cpu','npu','sram','sram','mc','rf','pll','pmu','io','io'],c:[[0,2,3],[1,3,3],[1,4,2],[4,8,2],[0,5,2],[6,0,1],[6,1,1],[7,0,1],[7,9,1]],w:[3,3,3,1],best:94,cost:60,sec:900,coin:7000,
  l:'산 너머 사는 동생이랑 처음으로 얼굴 보며 얘기했어. 둘 다 할 말을 까먹고 한참 웃었지 뭐야.'},
 {n:'우주 탐사선 숲별호',s:'마을의 모든 것을 담은 마지막 칩',who:'bear',g:7,p:['cpu','cpu','npu','sram','sram','mc','ana','rf','pll','pmu','io','io'],c:[[0,3,3],[1,4,3],[2,5,3],[5,10,2],[6,0,2],[7,1,2],[8,0,1],[8,1,1],[8,2,1],[9,2,1],[9,11,1]],w:[3,3,3,2],best:83,cost:80,sec:1200,coin:12000,
  l:'모래 한 줌에서 시작한 게 저 별까지 갔어. 길이 멀어 보여도 하나씩 만들면 닿더라. 너도 꼭 그럴 거야.'}];
const PLACE=['forest','mine','lighthouse','house','cabin','diver','hospital','signal','observatory','balloon','satellite','probe'];
const AT={balloon:[14,14],satellite:[204,22],probe:[170,12]};
const INFO={cpu:'연산 코어 · 열과 잡음을 냄',sram:'캐시 메모리 · 코어 가까이일수록 빠름',mc:'메모리 제어',npu:'AI 가속기 · 열과 잡음을 냄',pll:'클록 · 잡음을 냄',pmu:'전원 관리 · 열과 잡음을 냄',ana:'센서 회로 · 잡음에 약함',rf:'무선 통신 · 테두리에 둠, 잡음에 약함',io:'입출력 · 칩 테두리에 둠'};
/* 블록 안 그림 (9×9) */
const GL={cpu:['.#.#.#.#.','#########','.##...##.','##.###.##','.#.###.#.','##.###.##','.##...##.','#########','.#.#.#.#.'],
 sram:['#########','.........','###.###.#','.........','#########','.........','#.###.###','.........','#########'],
 mc:['.........','##.##.##.','##.##.##.','.........','#########','.........','.##.##.##','.##.##.##','.........'],
 npu:['##.....##','##.....##','..#...#..','...###...','...###...','...###...','..#...#..','##.....##','##.....##'],
 pll:['..#####..','.#.....#.','#...#...#','#...#...#','#...####.','#.......#','#.......#','.#.....#.','..#####..'],
 pmu:['.....##..','....##...','...##....','..##.....','.######..','.....##..','....##...','...##....','..##.....'],
 ana:['.........','.##......','#..#.....','#..#.....','....#..#.','....#..#.','.....##..','.........','.........'],
 rf:['#..###..#','.#.....#.','..#.#.#..','...###...','....#....','....#....','...###...','..#...#..','.#######.'],
 io:['.........','..#####..','..#...#..','###.#.###','..#...#..','###.#.###','..#...#..','..#####..','.........']};

const CW=264,DIE=206,TR=44;
let el,body,view='home',mi=0,daily=false,pos=[],sel=-1,drag=null,dcv,dg,pano,pg,life,LJ,shownCard=-1,fly=0,confirmClear=0,sig='';
const st=()=>G.lab;
const doneN=()=>Object.keys(st().done).length;
const curM=()=>Math.min(doneN(),MS.length-1);
const have=()=>WF.reduce((a,k)=>a+(G.inv[k]||0),0);
const spend=n=>{while(n>0){const k=WF.reduce((a,b)=>(G.inv[b]||0)>(G.inv[a]||0)?b:a);if(!G.inv[k])break;const q=Math.min(n,G.inv[k]);G.inv[k]-=q;n-=q;}};
const starMul=[0,.6,.8,1];
const stars=(n,big)=>`<span class="st${big?' big':''}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;

/* 오늘의 설계: 날짜마다 새로 만들어지는 문제 */
let dcache=null;
function dailySpec(){
  const day=dayNum(Date.now());if(dcache&&dcache.day===day)return dcache;
  const R=LabCore.rng(day*104729+17),pick=a=>a[R()*a.length|0];
  const p=['cpu',pick(['ana','rf']),'io',pick(['sram','mc'])];
  const extra=['sram','pmu','pll','io','mc','ana','npu','rf','sram'];for(let n=2+(R()*3|0);n>0;n--)p.push(pick(extra));
  const c=[];for(let i=1;i<p.length;i++)c.push([R()*i|0,i,1+(R()*3|0)]);
  for(let k=0;k<2;k++){const i=R()*p.length|0,j=R()*p.length|0;if(i!==j&&!c.some(e=>(e[0]===i&&e[1]===j)||(e[0]===j&&e[1]===i)))c.push([i,j,1]);}
  const w=[2,2,2,2];w[R()*4|0]=4;
  const spec={g:6,p,n:c,wt:w},best=LabCore.solve(spec,day,2500,3).best;
  return dcache={day,spec,best,n:'오늘의 설계',s:'날마다 바뀌는 주문'};
}
const dailyState=()=>{const day=dayNum(Date.now());if(!st().daily||st().daily.day!==day)st().daily={day,st:0};return st().daily;};
const dailyPay=()=>150+G.lv*30;

const spec=()=>daily?dailySpec().spec:{g:MS[mi].g,p:MS[mi].p,n:MS[mi].c,wt:MS[mi].w};
const best=()=>daily?dailySpec().best:MS[mi].best;
const layKey=()=>daily?'d'+dayNum(Date.now()):String(mi);
const judge=()=>LabCore.judge(spec(),pos);
const keepLay=()=>{const L=st().lay;for(const k in L)if(k[0]==='d'&&k!=='d'+dayNum(Date.now()))delete L[k];L[layKey()]=pos.map(q=>q&&[q.x,q.y,q.r]);};
function loadLay(){const sp=spec(),s=st().lay[layKey()];pos=sp.p.map((_,i)=>s&&s[i]?{x:s[i][0],y:s[i][1],r:s[i][2]}:null);if(LabCore.judge(sp,pos).overlap)pos=sp.p.map(()=>null);sel=-1;drag=null;}

/* ---------- 창 ---------- */
function init(){
  if(el)return;el=$('lab');body=$('labin');
  if(!life){life=new Image();life.src=IMG.life;LJ=LIFE;}
  body.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||b.disabled)return;const[a,v]=b.dataset.l.split(':');ACT[a](v);});
}
function open(){init();shut();view='home';shownCard=-1;sig='';el.classList.add('on');render();body.parentNode.scrollTop=0;sfx('tap');}
function close(){if(!el)return;el.classList.remove('on');drag=null;fly=0;hud();}
const isOpen=()=>!!el&&el.classList.contains('on');
const head=(title,back)=>`<div class="lhd">${back?`<button class="b teal sq" data-l="home" aria-label="${T('돌아가기')}">←</button>`:''}<h2 class="o">${title}</h2><button class="lx" data-l="close" aria-label="${T('닫기')}"></button></div>`;
const PRI=['배선','발열','잡음','면적'];
const pri=w=>{const top=Math.max(...w);return PRI.filter((_,i)=>w[i]===top).map(n=>T(n)).join(' · ');};

function homeHtml(){
  const n=doneN(),j=st().job,M=MS[curM()],fin=n>=MS.length,now=Date.now();
  let h=head(T('칩 설계소'))+`<div class="panow"><canvas id="pano" width="264" height="200"></canvas><span class="o cnt">${T('불 켜진 곳 {0}/{1}',n,MS.length)}</span></div><p class="lsub">${n?T('불 켜진 곳을 누르면 엽서를 다시 볼 수 있음'):T('내가 만든 칩이 닿는 곳마다 불이 켜짐')}</p>`;
  if(!fin){
    const busy=j&&j.id===curM();
    h+=`<div class="card ${busy&&now>=j.end?'on':''}"><div class="row"><span class="who">${face(M.who)}</span><div class="g"><span class="sub">${T('{0}번째 주문',n+1)}</span><br>${T(M.n)}<br><span class="sub">${T(M.s)}</span></div></div>`+
      (busy?(now>=j.end?`<div class="btns"><button class="b gold" data-l="send">${T('배달 보내기')}</button></div>`:`<div class="bar"><i style="width:${clamp(1-(j.end-now)/1000/M.sec,0,1)*100}%"></i></div><p class="sub" style="text-align:center">${T('칩 만드는 중')} · ${tm((j.end-now)/1000)}</p>`)
      :`<p class="sub" style="margin-top:3px">${T('중요')}: ${pri(M.w)} · ${T('보상')} ${fmt(M.coin)}</p><div class="btns"><button class="b" data-l="design:${curM()}">${T('설계하기')}</button></div>`)+`</div>`;
  }else h+=`<div class="card on" style="text-align:center">${T('모든 주문 완료')}<br><span class="sub">${T('바깥 세상이 환해짐')}</span></div>`;
  if(n>=3){const d=dailyState();h+=`<div class="card row">${ic('stamp')}<div class="g">${T('오늘의 설계')} ${stars(d.st)}<br><span class="sub">${T('날마다 새 문제 · 별마다 {0}',fmt(dailyPay()))}</span></div><button class="b teal" data-l="daily">${T('도전')}</button></div>`;}
  else h+=`<div class="card row">${ic('lock')}<div class="g sub">${T('주문 3개를 마치면 오늘의 설계가 열림')}</div></div>`;
  if(n){h+=`<p class="lsub" style="margin-top:8px">${T('받은 엽서')}</p><div class="cards">${MS.slice(0,n).map((m,i)=>`<button data-l="card:${i}"><canvas width="120" height="72" data-c="${i}"></canvas>${stars(st().done[i].st)}</button>`).join('')}</div>`;}
  return h;
}
function cardHtml(i){
  const M=MS[i],D=st().done[i];
  return head(T('엽서'),1)+`<div class="post"><canvas width="120" height="72" data-c="${i}" class="big"></canvas><p class="letter">${T(M.l)}</p><div class="row"><span class="who">${face(M.who)}</span><div class="g sub">${T(M.n)}<br>${stars(D.st)}</div></div></div>`+
   (D.st<3?`<div class="btns"><button class="b teal" data-l="design:${i}">${T('설계 다듬기')}</button></div><p class="lsub">${T('별이 늘면 보상을 더 받음')}</p>`:'')+`<div class="btns"><button class="b" data-l="home">${T('돌아가기')}</button></div>`;
}
function designHtml(){
  const M=daily?dailySpec():MS[mi];
  return head(T(M.n),1)+`<p class="lsub">${T(M.s)}<br>${T('중요')}: ${pri(spec().wt)}</p><canvas id="die" width="${CW}" height="${dieH()}"></canvas><p class="lsub" id="linfo"></p>
  <div class="btns"><button class="b teal" data-l="rot">${T('돌리기')}</button><button class="b grey" data-l="out">${T('빼기')}</button><button class="b grey" data-l="clear">${T('비우기')}</button></div>
  <div class="card" id="lsc"></div><div class="btns" id="lgo"></div>`;
}
const trayRows=()=>Math.ceil(spec().p.length/6);
const dieH=()=>DIE+10+trayRows()*TR;
function render(){
  if(!isOpen())return;
  if(view==='design'){body.innerHTML=designHtml();dcv=$('die');dg=dcv.getContext('2d');bindDie();score();}
  else if(view==='card'){body.innerHTML=cardHtml(shownCard);paintCards();}
  else{body.innerHTML=homeHtml();pano=$('pano');pg=pano.getContext('2d');pano.onclick=panoTap;paintCards();sig=homeSig();}
}
const homeSig=()=>{const j=st().job;return doneN()+'/'+(j?Math.ceil((j.end-Date.now())/1000)>0?Math.ceil((j.end-Date.now())/1000):0:'-')+'/'+dayNum(Date.now());};
function paintCards(){
  const go=()=>body.querySelectorAll('canvas[data-c]').forEach(e=>{const q=LJ['card'+e.dataset.c],g=e.getContext('2d');g.drawImage(life,q[0],q[1],q[2],q[3],0,0,120,72);});
  if(life.complete)go();else life.onload=go;
}

/* ---------- 바깥 세상 풍경 ---------- */
function put(n,x,y){const q=LJ[n];pg.drawImage(life,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2],q[3]);}
function drawPano(t){
  if(!life.complete||!pano)return;const d=st().done,R=(x,y,w,h,col)=>{pg.fillStyle=col;pg.fillRect(Math.round(x),Math.round(y),w,h);};
  pg.clearRect(0,0,264,200);put('pano',0,0);
  for(let i=0;i<9;i++)if(d[i])put(PLACE[i],LJ[PLACE[i]][4],LJ[PLACE[i]][5]);
  /* 다음에 켜질 자리를 화살표로 알림 */
  const nx=doneN();if(nx<12){const q=LJ[PLACE[nx]],p=AT[PLACE[nx]]||[q[4],q[5]],x=p[0]+q[2]/2|0,y=p[1]-8+((t*2|0)%2)*2|0;R(x-4,y-1,9,3,'#1a1026');R(x-3,y,7,1,'#ffe070');R(x-2,y+1,5,1,'#ffe070');R(x-1,y+2,3,1,'#ffe070');R(x,y+3,1,1,'#ffe070');}
  for(let i=0;i<34;i++){const x=(i*97+13)%264,y=(i*53+7)%92;if(Math.sin(t*1.7+i*2.3)>.78){R(x,y,1,1,'#fff');if(Math.sin(t*1.7+i*2.3)>.95){R(x-1,y,3,1,'#cfd6ff');R(x,y-1,1,3,'#cfd6ff');}}}
  for(let i=0;i<14;i++){const x=170+(i*41)%90,y=142+(i*29)%52,k=Math.sin(t*2+i);if(k>.3)R(x+k*3,y,3,1,'#5a86c4');}
  if(d[0])for(let i=0;i<14;i++){const x=8+(i*23)%62+Math.sin(t*.7+i*2)*6,y=158+(i*17)%38+Math.cos(t*.9+i)*4,k=Math.sin(t*3+i*1.7);if(k>-.2){R(x-1,y-1,3,3,'rgba(255,230,130,'+(.18+k*.14)+')');R(x,y,1,1,'#fff7b0');}}
  if(d[2]){const a=t*.6,dx=Math.cos(a),len=110;pg.fillStyle='rgba(255,238,170,'+(.1+Math.abs(dx)*.16)+')';pg.beginPath();pg.moveTo(224,98);pg.lineTo(224+dx*len,98-14*Math.abs(dx)-3);pg.lineTo(224+dx*len,98+14*Math.abs(dx)+3);pg.fill();}
  if(d[3])for(let i=0;i<3;i++){const k=(t*.35+i/3)%1,x=152+i*5+Math.sin(k*9+i)*4,y=160-k*22;if(k<.9){R(x,y,2,2,'#ffd8ee');R(x+1,y-4,1,5,'#ffd8ee');}}
  if(d[4])for(let i=0;i<4;i++){const k=(t*.25+i/4)%1,s=2+k*4|0;R(41+Math.sin(k*5+i)*3+k*8,72-k*22,s,s,'rgba(230,234,250,'+(.55-k*.5)+')');}
  if(d[5]){for(let i=0;i<4;i++){const k=(t*.3+i/4)%1;R(222+Math.sin(k*8+i)*3,166-k*26,2,2,'rgba(190,230,245,'+(1-k)+')');}
    const w=t%9;if(w<2){const h=Math.sin(w/2*Math.PI)*12;R(192,152-h,2,h,'#bfe6f4');R(189,152-h,3,2,'#e8fbff');R(194,152-h,3,2,'#e8fbff');R(186,151,16,2,'#8cc0e0');}}
  if(d[7])put('train',(t*16)%320-66,113);
  if(d[8]){const P=[[176,40],[188,52],[202,46],[214,60],[232,54],[244,40]],k=Math.min(P.length,(t*1.4%10|0)+1);pg.strokeStyle='rgba(170,190,255,.55)';pg.lineWidth=1;pg.beginPath();P.slice(0,k).forEach(([x,y],i)=>i?pg.lineTo(x+.5,y+.5):pg.moveTo(x+.5,y+.5));pg.stroke();P.forEach(([x,y],i)=>{R(x,y,2,2,i<k?'#fffbe0':'#8890c0');});}
  if(d[9])put('balloon',AT.balloon[0]+Math.sin(t*.25)*8,AT.balloon[1]+Math.sin(t*.8)*3);
  if(d[10]){const x=AT.satellite[0]+Math.sin(t*.2)*14,y=AT.satellite[1]+Math.sin(t*.5)*2;put('satellite',x,y);const k=(t*.7)%1;pg.strokeStyle='rgba(140,240,210,'+(1-k)+')';pg.beginPath();pg.arc(x+15,y+14,4+k*14,.5,Math.PI-.5);pg.stroke();}
  if(d[11]||fly){
    if(fly){const k=(performance.now()-fly)/3600;if(k>=1){fly=0;}else{const e=k*k,x=186+(170-186)*e,y=150+(12-150)*e;for(let i=0;i<16;i++){const q=((t*3+i*.13)%1);R(x+6+Math.sin(i*7)*q*10,y+28+q*34,3+q*4|0,3+q*4|0,i%2?'rgba(255,200,100,'+(1-q)+')':'rgba(230,230,245,'+(.8-q*.8)+')');}put('probe',x+(k<.2?Math.sin(t*60):0),y);return;}}
    const y=AT.probe[1]+Math.sin(t*1.1)*2;put('probe',AT.probe[0],y);for(let i=0;i<8;i++){const q=(t*1.5+i/8)%1;R(AT.probe[0]+8+Math.sin(i*5)*3*q,y+28+q*18,2,2,'rgba(255,214,130,'+(1-q)+')');}}
}
function panoTap(e){
  const r=pano.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*264,y=(e.clientY-r.top)/r.height*200;let best=-1,bd=30;
  for(let i=0;i<doneN();i++){const n=PLACE[i],q=LJ[n],a=AT[n]||[q[4],q[5]],d=Math.hypot(a[0]+q[2]/2-x,a[1]+q[3]/2-y);if(d<bd){bd=d;best=i;}}
  if(best>=0)ACT.card(best);
}

/* ---------- 설계판 ---------- */
const cell=()=>Math.floor(196/spec().g),org=()=>{const s=cell()*spec().g;return[(CW-s)/2|0,(DIE-s)/2|0];};
const slot=i=>[(i%6)*TR,DIE+10+(i/6|0)*TR];
function toCv(e){const r=dcv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*CW,(e.clientY-r.top)/r.height*dcv.height];}
function hit(x,y){
  const C=cell(),[ox,oy]=org(),sp=spec();
  if(y<DIE){const cx=Math.floor((x-ox)/C),cy=Math.floor((y-oy)/C);for(let i=0;i<sp.p.length;i++)if(pos[i]&&LabCore.cellsOf(sp.p[i],pos[i]).some(([a,b])=>a===cx&&b===cy))return{i,cx,cy,die:1};return{i:-1,cx,cy,die:1};}
  for(let i=0;i<sp.p.length;i++){const[sx,sy]=slot(i);if(!pos[i]&&x>=sx&&x<sx+TR&&y>=sy&&y<sy+TR)return{i,die:0};}
  return{i:-1,die:0};
}
/* 블록 i 를 (cx,cy) 칸 언저리에 놓을 자리. grab = 잡은 칸의 블록 안 위치 */
function fitAt(i,r,cx,cy,gx,gy){
  const sp=spec(),g=sp.g,s=LabCore.shape(sp.p[i],r),w=Math.max(...s.map(p=>p[0]))+1,h=Math.max(...s.map(p=>p[1]))+1;
  return{x:clamp(cx-gx,0,g-w),y:clamp(cy-gy,0,g-h),r};
}
function free(i,q){const sp=spec(),g=sp.g,busy=new Set();sp.p.forEach((t,j)=>{if(j!==i&&pos[j])for(const[x,y]of LabCore.cellsOf(t,pos[j]))busy.add(y*g+x);});return LabCore.cellsOf(sp.p[i],q).every(([x,y])=>x>=0&&y>=0&&x<g&&y<g&&!busy.has(y*g+x));}
function nearest(i,q){const all=LabCore.spots(spec(),pos,i).filter(s=>s.r===q.r);let b=null,bd=1e9;for(const s of all){const d=Math.hypot(s.x-q.x,s.y-q.y);if(d<bd){bd=d;b=s;}}return b;}
function rotate(i){
  if(i<0)return sfx('no');const sp=spec();
  if(pos[i]){const q={...pos[i],r:(pos[i].r+1)&3},s=LabCore.shape(sp.p[i],q.r);q.x=clamp(q.x,0,sp.g-1-Math.max(...s.map(p=>p[0])));q.y=clamp(q.y,0,sp.g-1-Math.max(...s.map(p=>p[1])));
    const to=free(i,q)?q:nearest(i,q);if(!to)return sfx('no');pos[i]=to;keepLay();score();}
  else rot[i]=((rot[i]||0)+1)&3;
  sfx('tap');
}
let rot={};
function bindDie(){
  dcv.onpointerdown=e=>{
    e.preventDefault();try{dcv.setPointerCapture(e.pointerId);}catch(_){}
    const[x,y]=toCv(e),h=hit(x,y),sp=spec();
    if(h.i>=0){
      const q=pos[h.i],r=q?q.r:rot[h.i]||0,s=LabCore.shape(sp.p[h.i],r);
      const gx=q?h.cx-q.x:Math.max(...s.map(p=>p[0]))>>1,gy=q?h.cy-q.y:0;
      drag={i:h.i,r,gx,gy,sx:x,sy:y,x,y,moved:0,from:q?{...q}:null,was:sel===h.i};sel=h.i;sfx('tap');
    }else if(h.die&&sel>=0&&!pos[sel]){
      const r=rot[sel]||0,s=LabCore.shape(sp.p[sel],r);let q=fitAt(sel,r,h.cx,h.cy,0,0);
      if(!free(sel,q))q=nearest(sel,q);
      if(q){pos[sel]=q;sfx('drop');keepLay();sel=-1;score();}else sfx('no');
    }else sel=-1;
    info();
  };
  dcv.onpointermove=e=>{if(!drag)return;const[x,y]=toCv(e);drag.x=x;drag.y=y;if(Math.hypot(x-drag.sx,y-drag.sy)>6){drag.moved=1;if(pos[drag.i])pos[drag.i]=null;}};
  dcv.onpointerup=dcv.onpointercancel=e=>{
    if(!drag)return;const d=drag;drag=null;
    if(!d.moved){if(d.was&&(d.from||!pos[d.i]))rotate(d.i);info();return;}
    const C=cell(),[ox,oy]=org(),cx=Math.floor((d.x-ox)/C),cy=Math.floor((d.y-oy)/C);
    if(d.y<DIE+6){const q=fitAt(d.i,d.r,cx,cy,d.gx,d.gy);if(free(d.i,q)){pos[d.i]=q;sfx('drop');}else{pos[d.i]=d.from;sfx('no');}}
    else{rot[d.i]=d.r;sfx('tap');}
    keepLay();score();info();
  };
}
function info(){
  const e=$('linfo');if(!e)return;const sp=spec(),E=judge();let s;
  if(sel>=0)s=T(INFO[sp.p[sel]]);
  else if(!E.placed)s=T('아래 블록을 끌어다 설계판에 놓기');
  else if(E.badEdge.length)s=T('빨간 블록은 칩 테두리(점선)에 닿아야 함');
  else if(E.placed<sp.p.length)s=T('남은 블록 {0}개',sp.p.length-E.placed);
  else if(E.heat.length)s=T('주황 표시: 열나는 블록이 맞붙음');
  else if(E.noise.length)s=T('보라 표시: 잡음이 센서·무선에 닿음');
  else s=T('선은 짧게, 점선은 작게');
  e.textContent=s;
}
function score(){
  const sp=spec(),E=judge(),b=best(),n=LabCore.starsOf(E,b),el2=$('lsc');if(!el2)return;
  const all=E.placed===sp.p.length;
  el2.innerHTML=`<div class="scg">${PRI.map((p,i)=>`<div><span class="sub">${T(p)}</span><div class="meter"><i style="width:${E.placed?E.s[i]:0}%;background:${E.s[i]>=85?'#8cf0a8':E.s[i]>=60?'#ffd45a':'#ff7a5a'}"></i></div></div>`).join('')}</div><div class="row"><div class="g">${T('설계 점수')} <b class="pt">${E.valid?E.total:'-'}</b>${E.valid&&n<3?` <span class="sub">${T('다음 별까지 {0}점',(n===1?b-15:b-4)-E.total)}</span>`:''}</div>${stars(n,1)}</div>`+
    (E.valid?`<p class="sub">${T('웨이퍼 한 장에 칩 {0}개 · 수율 {1}%',E.dies,Math.round(E.yld*100))}</p>`:'');
  const g=$('lgo');
  if(daily){const d=dailyState();g.innerHTML=`<button class="b gold" data-l="submit" ${E.valid&&n>d.st?'':'disabled'}>${d.st&&n<=d.st?T('별 {0}개 받음',d.st):T('제출')}</button>`;}
  else if(st().done[mi]){const d=st().done[mi];g.innerHTML=`<button class="b gold" data-l="better" ${E.valid&&n>d.st?'':'disabled'}>${T('새 설계로 바꾸기')}</button>`;}
  else{const M=MS[mi],j=st().job,w=have(),ok=E.valid&&!j&&(w>=M.cost||inf());g.innerHTML=`<button class="b gold" data-l="make" ${ok?'':'disabled'}>${!E.valid?T('블록을 모두 놓기'):M.cost?T('생산 시작 · 웨이퍼 {0}/{1}',Math.min(w,M.cost),M.cost):T('생산 시작 · 첫 칩은 무료')}</button>`;}
  info();
}
function drawBlock(g,type,cells,C,ox,oy,alpha,bad,plain){
  const col=LabCore.BK[type].col,set=new Set(cells.map(([x,y])=>x+','+y)),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0);};
  g.globalAlpha=alpha;
  for(const[x,y]of cells){
    const px=ox+x*C,py=oy+y*C,L=!set.has((x-1)+','+y),Rr=!set.has((x+1)+','+y),U_=!set.has(x+','+(y-1)),Dn=!set.has(x+','+(y+1));
    const ax=px+(L?1:0),ay=py+(U_?1:0),w=C-(L?1:0)-(Rr?1:0),h=C-(U_?1:0)-(Dn?1:0);
    R(ax,ay,w,h,col);
    g.globalAlpha=alpha*.16;for(let k=3;k<C-2;k+=4)R(px+k,py+3,1,C-6,'#fff');g.globalAlpha=alpha;
    if(U_){R(ax,ay,w,2,'rgba(255,255,255,.45)');R(ax,py,w,1,'#1a1026');}
    if(Dn){R(ax,py+C-4,w,3,'rgba(0,0,0,.28)');R(ax,py+C-1,w,1,'#1a1026');}
    if(L){R(ax,ay,2,h,'rgba(255,255,255,.22)');R(px,ay,1,h,'#1a1026');}
    if(Rr){R(px+C-3,ay,2,h,'rgba(0,0,0,.2)');R(px+C-1,ay,1,h,'#1a1026');}
  }
  if(!plain)glyph(g,type,cells,C,ox,oy);
  if(bad&&performance.now()%700<420)for(const[x,y]of cells){const a=ox+x*C,b=oy+y*C;R(a,b,C,2,'#ff4a4a');R(a,b+C-2,C,2,'#ff4a4a');R(a,b,2,C,'#ff4a4a');R(a+C-2,b,2,C,'#ff4a4a');}
  g.globalAlpha=1;
}
function glyph(g,type,cells,C,ox,oy){
  const[gx,gy]=cells[0],m=C>=26?2:1,sz=9*m,px=ox+gx*C+((C-sz)>>1),py=oy+gy*C+((C-sz)>>1);
  for(let pass=0;pass<2;pass++){g.fillStyle=pass?'#fff8e6':'rgba(30,14,36,.6)';GL[type].forEach((row,j)=>{for(let i=0;i<9;i++)if(row[i]==='#')g.fillRect(px+i*m+(pass?0:m),py+j*m+(pass?0:m),m,m);});}
}
function drawDie(t){
  if(!dg)return;const sp=spec(),C=cell(),[ox,oy]=org(),N=sp.g,g=dg,R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  g.clearRect(0,0,CW,dcv.height);
  R(ox-4,oy-4,N*C+8,N*C+8,'#1a1026');R(ox-3,oy-3,N*C+6,N*C+6,'#8a90b8');R(ox-1,oy-1,N*C+2,N*C+2,'#232642');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){R(ox+x*C+1,oy+y*C+1,C-2,C-2,(x+y)&1?'#2e3254':'#2a2e4e');R(ox+x*C+(C>>1),oy+y*C+(C>>1),1,1,'#4a5080');}
  const sh=(t*40)%(N*C*3);for(let k=0;k<3;k++){g.fillStyle=['rgba(255,150,200,.08)','rgba(150,220,255,.08)','rgba(180,255,190,.07)'][k];for(let y=0;y<N*C;y+=2){const x=sh-N*C+k*9-y*.5;if(x>-8&&x<N*C)g.fillRect(ox+Math.max(0,x),oy+y,Math.min(8,N*C-x),2);}}
  const E=judge();
  sp.p.forEach((type,i)=>{if(E.cells[i])drawBlock(g,type,E.cells[i],C,ox,oy,1,E.badEdge.includes(i),1);});
  /* 배선: 짧으면 초록, 길면 빨강. 신호가 흐름 */
  E.wires.forEach((w,n)=>{
    const ax=ox+w.a[0]*C+C/2+(n%3-1)*4,ay=oy+w.a[1]*C+C/2+(n%3-1)*4,bx=ox+w.b[0]*C+C/2+(n%3-1)*4,by=oy+w.b[1]*C+C/2+(n%3-1)*4;
    const col=w.d<=1?'#8cf0a8':w.d===2?'#ffe070':'#ff7a6a',th=w.k>=3?3:2;
    const seg=(x0,y0,x1,y1,c,s)=>R(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0)+s,Math.abs(y1-y0)+s,c);
    seg(ax-1,ay-1,bx-1,ay-1,'#140c20',th+2);seg(bx-1,ay-1,bx-1,by-1,'#140c20',th+2);seg(ax,ay,bx,ay,col,th);seg(bx,ay,bx,by,col,th);
    const l1=Math.abs(bx-ax),l2=Math.abs(by-ay),L=l1+l2||1,k=((t*(34/L)+n*.37)%1)*L,px=k<l1?ax+Math.sign(bx-ax)*k:bx,py=k<l1?ay:ay+Math.sign(by-ay)*(k-l1);
    R(px-1,py-1,th+2,th+2,'#fff');R(ax-1,ay-1,th+2,th+2,'#fff8e6');R(bx-1,by-1,th+2,th+2,'#fff8e6');
  });
  sp.p.forEach((type,i)=>{if(E.cells[i])glyph(g,type,E.cells[i],C,ox,oy);});
  const mark=(x,y,dx,dy)=>dx?[ox+(x+1)*C,oy+y*C+C/2]:[ox+x*C+C/2,oy+(y+1)*C];
  for(const[x,y,dx,dy]of E.heat){const[px,py]=mark(x,y,dx,dy),k=(Math.sin(t*6)+1)/2;R(px-(dx?3:C/2-3),py-(dy?3:C/2-3),dx?6:C-6,dy?6:C-6,'rgba(255,140,40,'+(.55+k*.4)+')');for(let i=0;i<3;i++){const q=(t*1.6+i/3)%1;R(px+(i-1)*7,py-q*14,2,3,'rgba(255,220,120,'+(1-q)+')');}}
  for(const[x,y,dx,dy]of E.noise){const[px,py]=mark(x,y,dx,dy);for(let i=-C/2+4;i<C/2-4;i+=3){const j=((i*7+t*30|0)%2?2:-2);R(px+(dx?j:i),py+(dy?j:i),3,3,'#c890ff');}}
  if(E.used){const[x,y,w,h]=E.box,a=ox+x*C,b=oy+y*C,W_=w*C,H_=h*C,off=(t*10)%8;
    for(let k=-off;k<W_;k+=8){const s=Math.max(0,k),e=Math.min(W_,k+4);if(e>s){R(a+s,b-2,e-s,2,'#fff');R(a+s,b+H_,e-s,2,'#fff');}}
    for(let k=-off;k<H_;k+=8){const s=Math.max(0,k),e=Math.min(H_,k+4);if(e>s){R(a-2,b+s,2,e-s,'#fff');R(a+W_,b+s,2,e-s,'#fff');}}}
  /* 아래 블록 보관함 */
  sp.p.forEach((type,i)=>{const[sx,sy]=slot(i),on=sel===i&&!pos[i];
    R(sx+1,sy+1,TR-2,TR-2,on?'#f8cc5c':'#1a1026');R(sx+3,sy+3,TR-6,TR-6,pos[i]?'#3a2e40':'#4a3e58');
    if(pos[i]||(drag&&drag.moved&&drag.i===i))return;
    const s=LabCore.shape(type,rot[i]||0),w=Math.max(...s.map(p=>p[0]))+1,h=Math.max(...s.map(p=>p[1]))+1,c=Math.min(16,Math.floor(36/Math.max(w,h)));
    drawBlock(g,type,s,c,sx+((TR-w*c)>>1),sy+((TR-h*c)>>1),1);
  });
  if(drag&&drag.moved){
    const cx=Math.floor((drag.x-ox)/C),cy=Math.floor((drag.y-oy)/C);
    if(drag.y<DIE+6){const q=fitAt(drag.i,drag.r,cx,cy,drag.gx,drag.gy),ok=free(drag.i,q),cs=LabCore.cellsOf(sp.p[drag.i],q);drawBlock(g,sp.p[drag.i],cs,C,ox,oy,ok?.75:.35);
      if(!ok)for(const[a,b]of cs)R(ox+a*C+2,oy+b*C+2,C-4,C-4,'rgba(255,60,60,.45)');}
    else drawBlock(g,sp.p[drag.i],LabCore.shape(sp.p[drag.i],drag.r),18,drag.x-18,drag.y-30,.8);
  }
  if(sel>=0&&pos[sel]&&!drag)for(const[x,y]of LabCore.cellsOf(sp.p[sel],pos[sel])){const a=ox+x*C,b=oy+y*C,k=(t*3|0)%2?'#fff':'#f8cc5c';R(a+2,b+2,5,2,k);R(a+2,b+2,2,5,k);R(a+C-7,b+C-4,5,2,k);R(a+C-4,b+C-7,2,5,k);}
}

/* ---------- 행동 ---------- */
function reward(n){G.coin+=n;xp(6+doneN()*3);hud();}
const ACT={
  close,home:()=>{view='home';render();sfx('tap');},
  design:v=>{mi=+v;daily=false;view='design';rot={};loadLay();render();body.parentNode.scrollTop=0;sfx('tap');},
  daily:()=>{daily=true;view='design';rot={};loadLay();render();body.parentNode.scrollTop=0;sfx('tap');},
  rot:()=>rotate(sel),
  out:()=>{if(sel<0||!pos[sel])return sfx('no');pos[sel]=null;keepLay();sfx('tap');score();},
  clear:()=>{pos=pos.map(()=>null);sel=-1;keepLay();sfx('tap');score();},
  make:()=>{const M=MS[mi],E=judge();if(!E.valid||st().job||(have()<M.cost&&!inf()))return sfx('no');if(!inf())spend(M.cost);
    st().job={id:mi,st:LabCore.starsOf(E,M.best),end:Date.now()+M.sec*1000};keepLay();save();sfx('up');toast(T('칩 생산 시작'),'chp');ACT.home();},
  send:()=>{const j=st().job;if(!j||Date.now()<j.end)return;const M=MS[j.id];st().done[j.id]={st:j.st,at:Date.now()};st().job=null;
    const pay=Math.round(M.coin*starMul[j.st]);reward(pay);save();sfx('up');
    /* 마지막 칩은 발사 장면을 보여 준 뒤 엽서 */
    const wait=j.id===11?3900:1500;if(j.id===11)fly=performance.now();
    render();body.parentNode.scrollTop=0;body.querySelectorAll('button[data-l]').forEach(b=>{if(b.dataset.l!=='close')b.disabled=true;});
    setTimeout(()=>{if(!isOpen())return;view='card';shownCard=j.id;render();body.parentNode.scrollTop=0;sfx('coin');toast(`+${fmt(pay)}`,'coin');},wait);
  },
  better:()=>{const d=st().done[mi],E=judge(),n=LabCore.starsOf(E,MS[mi].best);if(!d||n<=d.st)return;const pay=Math.round(MS[mi].coin*(starMul[n]-starMul[d.st]));d.st=n;reward(pay);save();sfx('coin');toast(`+${fmt(pay)}`,'coin');view='card';shownCard=mi;render();},
  submit:()=>{const d=dailyState(),E=judge(),n=LabCore.starsOf(E,best());if(!E.valid||n<=d.st)return;const pay=dailyPay()*(n-d.st);d.st=n;G.coin+=pay;hud();save();sfx('coin');toast(`+${fmt(pay)}`,'coin');score();},
  card:v=>{view='card';shownCard=+v;render();body.parentNode.scrollTop=0;sfx('tap');}
};
/* 매 화면 */
function step(t){
  if(!isOpen())return;
  if(view==='home'){if(!fly&&sig&&homeSig()!==sig){const y=body.parentNode.scrollTop;render();body.parentNode.scrollTop=y;}drawPano(t);}
  else if(view==='design')drawDie(t);
}
/* 하단 버튼의 알림: 배달할 칩이 있거나 새 주문을 아직 안 봤을 때 */
const badge=()=>{const j=st().job;return j?(Date.now()>=j.end?'!':''):(doneN()<MS.length&&have()>=MS[doneN()].cost?'!':'');};
/* 마을 화면에 풍경 그림 한 조각을 그림 */
const sprite=(n,x,y)=>{if(!life){life=new Image();life.src=IMG.life;LJ=LIFE;}if(!life.complete)return;const q=LJ[n];c.drawImage(life,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2],q[3]);};
return{open,close,isOpen,step,badge,sprite,MS,doneN};
})();
