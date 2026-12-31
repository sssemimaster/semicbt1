/* ---------- 숲 생활: 낚시 · 채집 · 도감. 잡은 것과 주운 것은 가방에 모이고, 팔거나 친구에게 줌 ---------- */
const WOODS=(()=>{
/* h 사는 곳, w 나타나는 비중, v 값, s 크기(cm), d 힘, night 밤에만 */
const FH={river:'강',gorge:'골짜기 개울',snow:'눈밭 얼음물',lake:'호수',spring:'따뜻한 온천물',sea:'바다'};
const ZH=['river','river','river','gorge','snow','lake','spring','sea'];
const FISH=[
 {k:'pirami',n:'피라미',h:['river','gorge'],w:10,v:14,s:[8,16],d:.7,m:'물가에서 제일 먼저 인사하는 친구'},
 {k:'songsari',n:'송사리',h:['river','spring'],w:10,v:10,s:[3,5],d:.6,m:'작아도 떼로 다니면 든든함'},
 {k:'beodeul',n:'버들치',h:['river','snow'],w:8,v:18,s:[8,15],d:.8,m:'버들잎 사이를 좋아함'},
 {k:'bungeo',n:'붕어',h:['river','lake'],w:8,v:30,s:[10,30],d:1,m:'느긋해 보여도 입질은 신중함'},
 {k:'euneo',n:'은어',h:['river'],w:4,v:55,s:[15,30],d:1.2,m:'물살을 거슬러 오르는 날랜 몸'},
 {k:'ssogari',n:'쏘가리',h:['river'],w:2,v:160,s:[20,50],d:1.6,m:'표범 무늬의 강 대장'},
 {k:'swiri',n:'쉬리',h:['gorge'],w:8,v:40,s:[8,13],d:.9,m:'지느러미에 고운 빛깔'},
 {k:'galgyeoni',n:'갈겨니',h:['gorge'],w:9,v:32,s:[10,18],d:.9,m:'큰 눈으로 벌레를 노림'},
 {k:'kkeokji',n:'꺽지',h:['gorge'],w:3,v:120,s:[12,25],d:1.4,m:'바위틈에 숨는 고집쟁이'},
 {k:'bingeo',n:'빙어',h:['snow'],w:10,v:36,s:[8,14],d:.7,m:'얼음 밑에서 반짝이는 은빛'},
 {k:'sancheoneo',n:'산천어',h:['snow'],w:3,v:180,s:[15,30],d:1.5,m:'차갑고 맑은 물의 손님'},
 {k:'ingeo',n:'잉어',h:['lake'],w:8,v:90,s:[30,80],d:1.4,m:'호수에서 가장 오래 산 어르신'},
 {k:'megi',n:'메기',h:['lake'],w:6,v:110,s:[30,70],d:1.4,m:'수염으로 더듬어 길을 찾음'},
 {k:'gamulchi',n:'가물치',h:['lake'],w:3,v:220,s:[40,90],d:1.8,m:'힘 겨루기라면 지지 않음'},
 {k:'miggu',n:'미꾸라지',h:['spring'],w:9,v:44,s:[8,18],d:.9,m:'손에서 쏙 빠져나감'},
 {k:'doctor',n:'닥터피시',h:['spring'],w:7,v:70,s:[5,12],d:.8,m:'온천에 발 담그면 모여듦'},
 {k:'godeung',n:'고등어',h:['sea'],w:10,v:70,s:[20,45],d:1.2,m:'푸른 등의 달리기 선수'},
 {k:'ureok',n:'우럭',h:['sea'],w:8,v:100,s:[20,45],d:1.3,m:'바위 그늘이 제일 편함'},
 {k:'ojing',n:'오징어',h:['sea'],w:5,v:140,s:[20,40],d:1.3,m:'먹물 쏘기 전에 조심'},
 {k:'dom',n:'참돔',h:['sea'],w:3,v:240,s:[25,70],d:1.7,m:'분홍빛 잔치 손님'},
 {k:'haema',n:'해마',h:['sea'],w:2,v:260,s:[5,15],d:1,m:'꼬리로 해초를 꼭 잡음'},
 {k:'bok',n:'복어',h:['sea'],w:3,v:200,s:[10,35],d:1.5,m:'놀라면 동그랗게 부풂'},
 {k:'gold',n:'금빛 잉어',h:['river','spring'],w:.35,v:1500,s:[40,90],d:2,legend:1,m:'만나면 하루가 반짝인다는 전설'},
 {k:'eel',n:'달빛 장어',h:['lake'],w:.8,v:1800,s:[50,120],d:2,night:1,legend:1,m:'달 밝은 밤 호수에만 나타나는 전설'}];
const HERB=[
 {k:'dotori',n:'도토리',z:[0,1],w:10,v:8,m:'다람쥐가 깜빡한 것'},
 {k:'berry',n:'산딸기',z:[0,1,2],w:8,v:14,m:'한 알만 먹고 모으기'},
 {k:'shroom',n:'빨간 버섯',z:[0,2,3],w:6,v:20,m:'먹지 말고 구경만'},
 {k:'clover',n:'네잎클로버',z:[0,1,2,3,5],w:1,v:120,m:'오늘 좋은 일이 있을 징조'},
 {k:'pebble',n:'반짝 조약돌',z:[1,3],w:7,v:16,m:'물에 닳아 동그래짐'},
 {k:'mulmang',n:'물망초',z:[1,5],w:6,v:24,m:'잊지 말라는 작은 파란 꽃'},
 {k:'ginkgo',n:'은행잎',z:[2],w:10,v:18,m:'책갈피로 딱'},
 {k:'nut',n:'은행 열매',z:[2],w:6,v:30,m:'냄새는 잠깐, 맛은 오래'},
 {k:'crystal',n:'수정 조각',z:[3],w:2,v:110,m:'두더지가 탐내는 빛'},
 {k:'moss',n:'이끼 돌',z:[3,4],w:8,v:28,m:'작은 숲 하나가 올라앉음'},
 {k:'cone',n:'솔방울',z:[4],w:10,v:30,m:'눈 모자를 쓰고 있음'},
 {k:'snow',n:'눈꽃 결정',z:[4],w:3,v:100,m:'녹기 전에 살짝'},
 {k:'lotus',n:'연꽃',z:[5],w:7,v:60,m:'진흙에서도 곱게 핌'},
 {k:'feather',n:'파란 깃털',z:[5,6],w:5,v:56,m:'누군가 흘리고 간 하늘빛'},
 {k:'camellia',n:'동백꽃',z:[6],w:9,v:58,m:'추울수록 붉어짐'},
 {k:'shell',n:'조개껍데기',z:[7],w:10,v:50,m:'귀에 대면 파도 소리'},
 {k:'conch',n:'소라',z:[7],w:6,v:80,m:'작은 집 한 채'},
 {k:'star',n:'불가사리',z:[7],w:4,v:96,m:'바다에 뜬 별'},
 {k:'bottle',n:'유리병 편지',z:[7],w:1,v:300,m:'먼 마을에서 떠밀려 온 안부'}];
const BOTTLE=['여기도 첫 웨이퍼는 깨뜨렸어. 그다음 건 멀쩡했고.','오늘 안 풀린 문제가 있으면 자고 일어나서 다시 봐. 꽤 잘 풀려.','너희 마을 불빛이 여기까지 보여. 잘하고 있어.','서두르지 않아도 돼. 결정은 천천히 자랄수록 고르대.','면접 날엔 밥 꼭 챙겨 먹고 가. 우리 곰이 그랬어.'];
const BY={};FISH.forEach(f=>BY[f.k]=Object.assign({fish:1,i:'f_'+f.k},f));HERB.forEach(f=>BY[f.k]=Object.assign({i:'h_'+f.k},f));

const st=()=>G.life;
const night=()=>nightness()>.5;
const price=k=>Math.round(BY[k].v*(1+G.lv*.1));
const dexN=()=>Object.keys(st().dex).length,ALL=FISH.length+HERB.length;
const pickW=list=>{let r=Math.random()*list.reduce((a,f)=>a+f.w,0);for(const f of list)if((r-=f.w)<=0)return f;return list[list.length-1];};
const zoneOfY=y=>{let z=0;while(z<7&&y>=ZY[z+1])z++;return z;};

/* ---------- 마을에 나타나는 물고기 그림자와 채집물 ---------- */
let wm=null,spots=[],herbs=[],cd=0,fly=[];
function waterMap(){if(wm||!wIdx)return;wm=new Uint8Array(W*H);for(let i=0;i<wIdx.length;i++)wm[wIdx[i]]=Math.min(255,wD[i]+1);}
function spawnFish(z){
  const a=Math.max(100,ZY[z]),b=z<7?ZY[z+1]:H-84;
  for(let n=0;n<260;n++){const x=26+Math.random()*(W-52)|0,y=a+Math.random()*(b-a)|0;
    if(wm[y*W+x]<(n<180?10:6))continue;if([...ORDER.map(k=>B[k]),WH].some(p=>Math.abs(p.x-x)<56&&y>p.y-100&&y<p.y+24))continue;if(spots.some(s=>Math.hypot(s.x-x,s.y-y)<46)||Math.hypot(x-boat.x,y-boat.y)<50)continue;
    spots.push({x,y,z,p:Math.random()*9,big:Math.random()<.25});return;}
}
function spawnHerb(z){
  const a=Math.max(90,ZY[z]+14),b=(z<7?ZY[z+1]:H)-10,src=[...WD.trees,...WD.bush].filter(t=>t[1]>a&&t[1]<b);
  for(let n=0;n<60&&src.length;n++){const s=src[Math.random()*src.length|0],x=s[0]+(Math.random()<.5?-1:1)*(8+Math.random()*10)|0,y=s[1]+4+Math.random()*10|0;
    if(x<12||x>W-12||y>=b||y>H-84||wm[y*W+x]||wm[y*W+x-6]||wm[y*W+x+6])continue;
    if(WD.trees.some(t=>Math.abs(t[0]-x)<22&&t[1]>y-4&&t[1]<y+48))continue;
    if(herbs.some(h=>Math.hypot(h.x-x,h.y-y)<40)||[...ORDER.map(k=>B[k]),WH,{x:236,y:372}].some(p=>Math.abs(p.x-x)<48&&y>p.y-90&&y<p.y+16))continue;
    const list=HERB.filter(h=>h.z.includes(z));if(!list.length)return;herbs.push({x,y,z,k:pickW(list).k,p:Math.random()*9});return;}
}
function fill(){
  waterMap();if(!wm)return;const n=zones();
  for(let z=0;z<n;z++){
    if(spots.filter(s=>s.z===z).length<2)spawnFish(z);
    if(herbs.filter(h=>h.z===z).length<2)spawnHerb(z);
  }
}
let first=1;
function tick(dt){
  cd-=dt;if(cd<=0){if(first&&wIdx){for(let i=0;i<3;i++)fill();first=0;}else fill();cd=first?1:14;}
  for(let i=fly.length-1;i>=0;i--)if((fly[i].t+=dt*1.7)>=1)fly.splice(i,1);
}
/* 물 위(건물보다 아래 층): 그림자가 헤엄치고 가끔 뛰어오름 */
const at=(s,t)=>{const a=t*.5+s.p;return{x:s.x+Math.cos(a)*9,y:s.y+Math.sin(a*1.3)*4,dir:-Math.sin(a)<0?-1:1};};
function water(t){
  for(const s of spots){
    const{x,y,dir}=at(s,t),len=s.big?18:13,w=Math.sin(t*6+s.p)*2;
    if(!vis(x,y,28,28))continue;
    c.fillStyle='rgba(6,20,52,.6)';c.beginPath();c.ellipse(x,y,len/2,s.big?4.5:3.5,0,0,7);c.fill();
    c.beginPath();c.moveTo(x-dir*len*.4,y);c.lineTo(x-dir*(len*.5+6),y-4+w);c.lineTo(x-dir*(len*.5+6),y+4+w);c.fill();
    const k=(t*.55+s.p)%1;c.strokeStyle='rgba(240,252,255,'+(.85*(1-k))+')';c.lineWidth=1;c.beginPath();c.ellipse(x+dir*len*.45,y,2+k*12,1+k*5,0,0,7);c.stroke();
    const j=(t+s.p*3)%7;
    if(j<.7){const u=j/.7,jx=x-9+u*18,jy=y-Math.sin(u*3.14)*15;
      c.save();c.translate(jx,jy);c.rotate(-Math.cos(u*3.14)*.9);c.fillStyle='#24405e';c.beginPath();c.ellipse(0,0,6,2.6,0,0,7);c.fill();c.beginPath();c.moveTo(-5,0);c.lineTo(-9,-3);c.lineTo(-9,3);c.fill();c.fillStyle='#bfe4f4';c.fillRect(-2,-1,6,1);c.restore();
      c.fillStyle='#eefaff';for(let i=-2;i<=2;i++){if(!i)continue;if(u<.25)c.fillRect(x-9+i*3,y-4*(1-Math.abs(u-.12)*6),1,2);if(u>.75)c.fillRect(x+9+i*3,y-4*(1-Math.abs(u-.88)*6),1,2);}}
  }
}
function push(dyn,t){
  for(const h of herbs)if(vis(h.x,h.y,14,20))dyn.push([h.y,()=>{
    const bob=Math.sin(t*2+h.p)>.6?-1:0,gl=.3+Math.sin(t*2.6+h.p)*.16;c.fillStyle='rgba(255,250,200,'+gl+')';c.beginPath();c.ellipse(h.x,h.y-2,11,5,0,0,7);c.fill();c.fillStyle='rgba(24,40,52,.26)';c.fillRect(h.x-5,h.y-1,10,2);sprite('m_'+h.k,h.x-8,h.y-15+bob);
    const k=(t*.9+h.p)%2.2;if(k<.5){c.fillStyle='#fffbe0';const px=h.x+6,py=h.y-14,r=k<.25?2:1;c.fillRect(px-r,py,r*2+1,1);c.fillRect(px,py-r,1,r*2+1);}
  }]);
}
const sprite=(n,x,y)=>LAB.sprite(n,x,y);
/* 주운 것이 가방으로 날아감 */
function over(){
  for(const f of fly){const e=f.t*f.t,x=f.x+(cam.x+vw*.8-f.x)*e,y=f.y+(cam.y+vh-20-f.y)*e-Math.sin(f.t*3.14)*24;sprite('m_'+f.k,x-8,y-8);}
}
function give(k,n=1){
  const D=BY[k],nw=!st().dex[k];st().bag[k]=(st().bag[k]||0)+n;const d=st().dex[k]||(st().dex[k]={n:0,max:0});d.n+=n;
  if(nw){const m=dexN();xp(4);if(m%5===0){const gift=m*120;G.coin+=gift;setTimeout(()=>{toast(T('도감 {0}종 달성 · {1} 선물',m,fmt(gift)),'coin');sfx('up');},1400);}}
  return nw;
}
function tap(x,y){
  for(let i=herbs.length-1;i>=0;i--){const h=herbs[i];if(Math.abs(x-h.x)<12&&y>h.y-20&&y<h.y+6){
    herbs.splice(i,1);const nw=give(h.k);fly.push({x:h.x,y:h.y-8,k:h.k,t:0});spark(h.x,h.y-8,10);sfx('drop');buzz(8);
    if(h.k==='bottle'){toast(T(BOTTLE[Math.random()*BOTTLE.length|0]),'leaf');}else toast(nw?T('새로 발견: {0}',T(BY[h.k].n)):T(BY[h.k].n)+' +1','leaf');
    save();return true;}}
  const now=performance.now()/1000;
  for(const s of spots){const q=at(s,now);if(Math.abs(x-q.x)<19&&Math.abs(y-q.y)<15){cast(s);return true;}}
  return false;
}

/* ---------- 낚시 화면 ---------- */
let F=null,el,cv2,g;
function cast(spot){
  el=el||$('fish');cv2=$('fcv');g=cv2.getContext('2d');
  const hab=ZH[spot.z],list=FISH.filter(f=>f.h.includes(hab)&&(!f.night||night())).map(f=>({...f,w:f.legend&&spot.big?f.w*3:spot.big&&f.d>1.3?f.w*2.2:f.w}));
  const w=200,h=Math.max(260,Math.round(200*innerHeight/innerWidth));cv2.width=w;cv2.height=h;
  F={spot,hab,f:pickW(list),s:'wait',t:0,age:0,wait:1.4+Math.random()*3,nib:1+Math.random()*2|0,hold:0,prog:.28,ten:.2,dash:0,warn:0,next:1.4,slack:0,h,w,night:night(),
    others:[0,1,2].map(i=>({x:Math.random()*w,y:h*(.52+.14*i)+Math.random()*16,v:(6+Math.random()*9)*(Math.random()<.5?-1:1),s:.6+Math.random()*.5})),fx:-30,parts:[]};
  el.classList.add('on');text(T('던졌음. 찌가 쑥 들어가면 누르기'));$('fres').innerHTML='';sfx('plop');
}
const text=s=>{const e=$('ftxt');if(e&&e.textContent!==s)e.textContent=s;};
function quit(){if(!el)return;el.classList.remove('on');F=null;}
const fishing=()=>!!F;
function down(){
  if(!F)return;F.hold=1;
  if(F.s==='bite'){F.s='fight';F.t=0;F.hold=1;sfx('plop');buzz(20);text(T('누르면 감기, 날뛰면 손 떼기'));}
  else if(F.s==='wait'&&F.age>.6){F.wait=1.6+Math.random()*3;F.t=0;F.nib=1+(Math.random()*2|0);F.fx=-30;text(T('너무 일렀음. 다시 기다리기'));sfx('no');}
}
const up=()=>{if(F)F.hold=0;};
function splash(x,y,n){for(let i=0;i<n;i++)F.parts.push({x,y,vx:(Math.random()-.5)*60,vy:-30-Math.random()*60,t:0});}
function finish(ok,why){
  F.s='done';const f=F.f;
  if(!ok){$('fres').innerHTML=`<div class="card"><p style="text-align:center;padding:6px 0">${T(why)}</p><div class="btns"><button class="b teal" data-f="again">${T('다시 던지기')}</button><button class="b grey" data-f="quit">${T('그만')}</button></div></div>`;text('');sfx('no');return;}
  const size=Math.round((f.s[0]+(f.s[1]-f.s[0])*Math.pow(Math.random(),1.6))*10)/10,was=st().dex[f.k],nw=give(f.k),d=st().dex[f.k],rec=!nw&&was&&size>d.max;d.max=Math.max(d.max,size);
  spots.splice(spots.indexOf(F.spot),1);save();sfx(f.legend?'secret':'up');buzz(30);text('');
  $('fres').innerHTML=`<div class="card on" style="text-align:center">${nw?`<b style="color:#c8502c">${T('새로 발견!')}</b>`:rec?`<b style="color:#c8502c">${T('가장 큰 기록!')}</b>`:''}<div class="catch">${icon(f.k,'x4')}</div><b class="pt">${T(f.n)}</b> <span class="sub">${size}cm</span><p class="sub" style="margin:2px 0">${T(f.m)}</p><div class="btns"><button class="b" data-f="again">${T('한 번 더')}</button><button class="b grey" data-f="quit">${T('그만')}</button></div></div>`;
}
function again(){const s=spots.find(s=>s.z===F.spot.z)||F.spot;if(!spots.includes(s))spots.push(s);cast(s);}
function step(dt,t){
  if(!F)return;const w=F.w,h=F.h,surf=Math.round(h*.4),bx=w*.42;F.t+=dt;F.age+=dt;
  let bob=Math.sin(t*2.4)*1.2;
  if(F.s==='wait'){
    if(F.t>F.wait){F.s='nib';F.t=0;F.fx=-20;}
  }else if(F.s==='nib'){
    F.fx+=(bx-12-F.fx)*Math.min(1,dt*2);const k=F.t%1.1;if(F.t>.6&&k<.16)bob+=4;
    if(F.t>.9+F.nib*1.1){F.s='bite';F.t=0;sfx('plop');buzz(40);splash(bx,surf,10);text(T('지금!'));}
  }else if(F.s==='bite'){bob=12+Math.sin(t*30)*2;F.fx=bx-4;if(F.t>Math.max(.55,1.1-F.f.d*.25))finish(false,'입질을 놓침');}
  else if(F.s==='fight'){
    const d=F.f.d;F.next-=dt;
    if(F.warn>0){F.warn-=dt;if(F.warn<=0){F.dash=.6+Math.random()*.5*d;sfx('plop');}}
    else if(F.dash>0){F.dash-=dt;if(F.dash<=0){F.next=1+Math.random()*(2.4-d*.6);text(T('누르면 감기, 날뛰면 손 떼기'));}}
    else if(F.next<=0){F.warn=.42;text(T('날뛰려 함! 손 떼기'));splash(F.fx,surf,7);buzz(30);}
    const dash=F.dash>0;
    if(F.hold){F.prog+=(dash?-.04:.2/(.55+d*.45))*dt;F.ten+=(dash?.95*(.6+d*.4):.22*(.5+d*.5))*dt;}
    else{F.prog-=(dash?.1*d:.035)*dt;F.ten-=.75*dt;}
    F.ten=Math.max(0,F.ten);F.slack=F.ten<.02?F.slack+dt:0;
    F.fx=bx+Math.sin(t*(dash?9:2.2))*(dash?34:14)+(1-F.prog)*30;bob=5+Math.sin(t*(dash?22:8))*(dash?4:2);
    if(dash&&Math.random()<dt*14)splash(F.fx,surf,2);
    if(F.ten>=1){splash(bx,surf,14);finish(false,'줄이 끊어짐. 날뛸 땐 손을 떼야 함');}
    else if(F.prog<=0||F.slack>3)finish(false,'물고기가 달아남');
    else if(F.prog>=1){splash(F.fx,surf,22);finish(true);}
  }
  draw(dt,t,bob,surf,bx);
}
const SKY={day:['#8ecdf0','#c8eaf8'],night:['#141a40','#3a4478']};
const WCOL={river:['#3f94c8','#14406c'],gorge:['#2f8f94','#0f4052'],snow:['#7ab8d8','#2a5a8c'],lake:['#3c7cb4','#15325e'],spring:['#7fcabc','#2e7a80'],sea:['#2a86c0','#0a2a5a']};
/* 물속에서 보이는 물고기 그림자 */
function shade(x,y,len,dir,t,col,kind){
  g.fillStyle=col;const th=len*.3,sw=Math.sin(t*8)*len*.09;
  if(kind==='eel'||kind==='miggu'){for(let i=0;i<14;i++){const k=i/13;g.beginPath();g.arc(x+dir*(len*.7-k*len*1.4),y+Math.sin(t*6-i*.6)*len*.12*k,th*.5*(1-k*.55),0,7);g.fill();}return;}
  if(kind==='ojing'){g.beginPath();g.moveTo(x+dir*len*.55,y);g.lineTo(x+dir*len*.2,y-th*.7);g.lineTo(x-dir*len*.1,y-th*.4);g.lineTo(x-dir*len*.1,y+th*.4);g.lineTo(x+dir*len*.2,y+th*.7);g.fill();
    for(let i=-2;i<=2;i++){g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(x-dir*len*.1,y+i*th*.14);g.quadraticCurveTo(x-dir*len*.35,y+i*th*.3+sw,x-dir*len*.55,y+i*th*.2-sw);g.stroke();}return;}
  g.beginPath();g.ellipse(x,y,len*.42,th*(kind==='bok'?.85:.6),0,0,7);g.fill();
  g.beginPath();g.moveTo(x-dir*len*.34,y);g.lineTo(x-dir*len*.66,y-th*.62+sw);g.lineTo(x-dir*len*.56,y+sw);g.lineTo(x-dir*len*.66,y+th*.62+sw);g.fill();
  g.beginPath();g.moveTo(x-dir*len*.12,y-th*.5);g.lineTo(x-dir*len*.2,y-th*.95);g.lineTo(x+dir*len*.14,y-th*.52);g.fill();
  g.beginPath();g.moveTo(x+dir*len*.06,y+th*.45);g.lineTo(x-dir*len*.1,y+th*.95);g.lineTo(x-dir*len*.06,y+th*.45);g.fill();
  if(kind==='megi'){g.strokeStyle=col;g.lineWidth=1;for(const k of[-1,1]){g.beginPath();g.moveTo(x+dir*len*.38,y+k*2);g.quadraticCurveTo(x+dir*len*.62,y+k*th*.7,x+dir*len*.52,y+k*th*1.1+sw);g.stroke();}}
}
function draw(dt,t,bob,surf,bx){
  const w=F.w,h=F.h,N=F.night,R=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),a,b);};
  const sky=SKY[N?'night':'day'];const grd=g.createLinearGradient(0,0,0,surf);grd.addColorStop(0,sky[0]);grd.addColorStop(1,sky[1]);g.fillStyle=grd;g.fillRect(0,0,w,surf);
  if(N){for(let i=0;i<30;i++)if(Math.sin(t+i*2)>-.3)R((i*67)%w,(i*31)%(surf-50),1,1,'#e8ecff');R(160,22,12,12,'#f0ecd0');R(164,20,10,10,sky[0]);}else{R(158,20,14,14,'#fff6c0');R(156,23,18,8,'#fff6c0');for(let k=0;k<3;k++){const x=(k*90+t*4)%(w+60)-40,y=18+k*17;R(x,y,30,6,'#fff');R(x+6,y-4,16,4,'#fff');}}
  /* 건너편 풍경 */
  const far={river:['#4f8a62','#3a7050'],gorge:['#7a6a70','#584c60'],snow:['#e4eefa','#b8c8e4'],lake:['#4a7a70','#33605c'],spring:['#8a9a6a','#6a7a58'],sea:['#6a8ab0','#4a688c']}[F.hab];
  for(let x=0;x<w;x+=2){const a=surf-18-Math.round(Math.sin(x*.045+1)*10+Math.sin(x*.11)*5),b=surf-7-Math.round(Math.sin(x*.07+3)*5);R(x,a,2,surf-a,far[0]);R(x,b,2,surf-b,far[1]);}
  if(F.hab==='river'||F.hab==='lake'||F.hab==='gorge')for(let i=0;i<9;i++){const x=i*25+7,y=surf-12-(i*7)%9;R(x,y-8,8,10,N?'#1c3c40':'#2f6048');R(x+2,y-12,4,4,N?'#1c3c40':'#2f6048');}
  if(F.hab==='spring')for(let i=0;i<10;i++){const k=(t*.25+i*.13)%1;R((i*41)%w+Math.sin(t+i)*4,surf-k*40,5,4,'rgba(255,255,255,'+(.5-k*.5)+')');}
  if(F.hab==='sea'){R(150,surf-26,8,26,'#e8e4f0');R(150,surf-18,8,6,'#d0605a');R(148,surf-30,12,4,'#8a3a48');}
  const wc=WCOL[F.hab];for(let i=0;i<12;i++){const y=surf+(h-surf)*i/12;g.fillStyle=wc[0];g.fillRect(0,y,w,Math.ceil((h-surf)/12));g.globalAlpha=i/11;g.fillStyle=wc[1];g.fillRect(0,y,w,Math.ceil((h-surf)/12));g.globalAlpha=1;}
  if(N){g.fillStyle='rgba(10,12,40,.38)';g.fillRect(0,surf,w,h-surf);}
  for(let i=0;i<26;i++){const x=(i*53+Math.sin(t*.8+i)*6+w)%w,y=surf+2+(i*11)%40;R(x,y,6+(i%3)*3,1,'rgba(255,255,255,'+(.34-((i*11)%40)/140)+')');}
  for(let x=20;x<w;x+=52){g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(x,surf);g.lineTo(x+14,surf);g.lineTo(x-24,h);g.lineTo(x-52,h);g.fill();}
  /* 바닥 */
  for(let x=0;x<w;x+=4){const a=h-22-Math.round(Math.sin(x*.06)*5+Math.sin(x*.19)*2);R(x,a,4,h-a,'#2a3a50');R(x,a,4,3,'#46587a');}
  for(let i=0;i<7;i++){const x=12+i*30,n=6+(i*5)%7;for(let k=0;k<n;k++)R(x+Math.sin(t*1.4+k*.6+i)*3,h-24-k*5,3,6,i%3?'#3f8a68':'#a85a8a');}
  for(let i=0;i<10;i++){const k=(t*.12+i*.17)%1;R((i*47)%w+Math.sin(t*2+i)*3,h-20-k*(h-surf-20),2,2,'rgba(210,240,255,'+(.6-k*.5)+')');}
  /* 지나가는 그림자들 */
  for(const o of F.others){o.x+=o.v*dt;if(o.x<-30)o.x=w+20;if(o.x>w+30)o.x=-20;shade(o.x,o.y+Math.sin(t+o.s*9)*4,26*o.s,o.v<0?-1:1,t+o.s*5,'rgba(8,20,44,.3)');}
  /* 작은 물고기 떼 */
  for(let i=0;i<9;i++){const x=(t*16+i*9+(i%3)*5)%(w+90)-50,y=surf+(h-surf)*.34+(i%3)*7+Math.sin(t*2+i)*3;shade(x,y,7,1,t*1.6+i,'rgba(225,245,255,.34)');}
  /* 수면 위 소품 */
  if(F.hab==='lake'||F.hab==='river'&&!N)for(const[px,pw,fl]of[[128,16,1],[176,12,0],[100,9,0]]){const y=surf+4+Math.sin(t+px)*1;g.fillStyle='#4c9a58';g.beginPath();g.ellipse(px,y,pw/2,3,0,.3,6.6);g.fill();R(px-pw/2+2,y-2,pw-6,1,'#7cc46c');if(fl&&F.hab==='lake'){R(px-2,y-6,5,4,'#ffb8d0');R(px-1,y-8,3,2,'#ffe0ea');}}
  if(F.hab==='snow')for(const[px,pw]of[[120,26],[180,18],[70,14]]){const y=surf-2+Math.sin(t*1.3+px)*1.5;R(px-pw/2,y,pw,5,'#eef8ff');R(px-pw/2+3,y-2,pw-8,2,'#fff');R(px-pw/2,y+5,pw,2,'#9cc4e4');}
  if(F.hab==='spring'){for(let i=0;i<3;i++){const px=92+i*42,y=surf-1+Math.sin(t*1.6+i*2);R(px,y,7,6,'#f0a040');R(px+1,y-2,5,2,'#8a3a28');R(px+2,y+1,3,3,'#fff0a0');g.fillStyle='rgba(255,220,130,.25)';g.fillRect(px-3,y+6,13,9);}}
  if(N&&F.hab!=='sea')for(let i=0;i<8;i++){const x=(i*29+Math.sin(t*.7+i*2)*16+w)%w,y=surf-14-(i*13)%40+Math.cos(t+i)*6;if(Math.sin(t*3+i*5)>-.4){R(x,y,2,2,'#e8ff9a');g.fillStyle='rgba(232,255,154,.22)';g.fillRect(x-2,y-2,6,6);}}
  /* 바닥의 바위 */
  for(const[px,pr]of[[20,15],[112,10],[170,19]]){g.fillStyle='#384a68';g.beginPath();g.ellipse(px,h-20,pr,pr*.62,0,3.14,6.28);g.fill();R(px-pr*.5,h-20-pr*.5,pr*.6,2,'#5a70a0');}
  if(F.hab==='sea'){R(72,h-34,3,4,'#ff9a5a');for(const[a,b]of[[0,-4],[-4,0],[4,0],[-2,4],[2,4]])R(72+a,h-34+b,3,3,'#ff9a5a');}
  /* 노리는 물고기 */
  if(F.s!=='wait'&&F.s!=='done'){const big=Math.min(54,20+F.f.s[1]*.34),y=surf+(F.s==='nib'?26:18)+Math.sin(t*3)*3+(F.s==='fight'?(1-F.prog)*(h-surf)*.34:0),x=F.fx,dir=F.s==='fight'&&Math.cos(t*(F.dash>0?9:2.2))>0?-1:1;
    shade(x,y,big,F.s==='fight'?dir:-1,t*(F.dash>0?2.4:1),'rgba(6,14,34,.68)',F.f.k);
    if(F.f.legend){for(let i=0;i<6;i++){const k=(t+i/6)%1;R(x+Math.sin(i*9)*big*.6,y+10-k*24,2,2,'rgba(255,240,170,'+(1-k)+')');}}}
  /* 낚시꾼(수달)과 낚싯대 */
  R(0,surf-6,42,6,'#8a5c40');R(0,surf-6,42,2,'#b88458');R(8,surf,4,16,'#5a3a2c');R(30,surf,4,16,'#5a3a2c');
  const q=SP.otter_s0;g.drawImage(atlas,q[0],q[1],q[2],q[3],4,surf-37,q[2],q[3]);
  const bend=F.s==='fight'?F.ten*14+(F.dash>0?4:0):F.s==='bite'?9:0,tx=62,ty=surf-52+bend;
  g.strokeStyle='#5a3424';g.lineWidth=2;g.beginPath();g.moveTo(22,surf-16);g.quadraticCurveTo(44,surf-44-bend*.2,tx,ty);g.stroke();
  const by=surf+bob;
  g.strokeStyle=F.s==='fight'&&F.ten>.75&&(t*10|0)%2?'#ff6a5a':'rgba(250,250,255,.85)';g.lineWidth=1;g.beginPath();g.moveTo(tx,ty);
  if(F.s==='fight'){g.lineTo(F.fx,surf+18+(1-F.prog)*(h-surf)*.34);}else g.quadraticCurveTo((tx+bx)/2,(ty+by)/2+14,bx,by);g.stroke();
  if(F.s!=='fight'&&F.s!=='done'){R(bx-2,by-7,4,4,'#ff5a4a');R(bx-3,by-3,6,4,'#fff6e8');R(bx-1,by-10,2,3,'#3a2028');g.fillStyle=wc[0];g.globalAlpha=.55;g.fillRect(bx-4,surf+1,8,Math.max(0,by+1-surf));g.globalAlpha=1;
    g.strokeStyle='rgba(235,250,255,.7)';g.beginPath();g.ellipse(bx,surf+1,4+(t*9)%9,1+(t*3)%3,0,0,7);g.stroke();}
  if(F.s==='bite'){const y=surf-32+Math.sin(t*16)*2;R(bx-6,y-4,12,22,'#2b1a24');R(bx-3,y,6,10,'#ffe050');R(bx-3,y+12,6,4,'#ffe050');}
  for(let i=F.parts.length-1;i>=0;i--){const p=F.parts[i];p.t+=dt;p.vy+=180*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;R(p.x,p.y,2,2,'#e8f8ff');if(p.t>.7)F.parts.splice(i,1);}
  if(F.s==='fight'){
    const x=20,W2=w-40,y=h-58;
    R(x-4,y-18,W2+8,54,'#2b1a24');R(x-2,y-16,W2+4,50,'#fff3da');
    g.font='8px GB';g.fillStyle='#5a3428';g.textBaseline='top';g.fillText(T('거리'),x+2,y-12);g.fillText(T('줄 당김'),x+2,y+10);
    R(x+2,y-2,W2-4,7,'#6a5058');R(x+2,y-2,(W2-4)*F.prog,7,'#62c8f0');R(x+2+(W2-4)*F.prog-3,y-5,7,13,'#ffb040');
    R(x+2,y+21,W2-4,9,'#6a5058');R(x+2,y+21,(W2-4)*Math.min(1,F.ten),9,F.ten<.6?'#7ce08c':F.ten<.82?'#ffd45a':'#ff5a4a');R(x+2+(W2-4)*.82,y+19,1,13,'#2b1a24');
  }
}

/* ---------- 가방과 도감 창 ---------- */
function icon(k,cls){
  const D=BY[k],q=LIFE[D.i],z=cls==='x4'?3:1;
  return`<i class="ic ${cls||''}" style="width:calc(var(--u)*${24*z});height:calc(var(--u)*${24*z});background-image:url(${IMG.life});background-size:calc(var(--u)*${life().w*z}) calc(var(--u)*${life().h*z});background-position:calc(var(--u)*${-q[0]*z}) calc(var(--u)*${-q[1]*z})"></i>`;
}
const life=()=>({w:LIFE._size[0],h:LIFE._size[1]});
let tab=0,pick='';
function bagHtml(){
  const keys=Object.keys(st().bag).filter(k=>st().bag[k]>0&&BY[k]);
  if(!keys.length)return`<div class="card sub" style="text-align:center;padding:14px 4px">${T('가방이 비어 있음')}<br>${T('물 위의 그림자를 누르면 낚시, 반짝이는 것을 누르면 줍기')}</div>`;
  const sum=keys.reduce((a,k)=>a+price(k)*st().bag[k],0);
  return keys.map(k=>`<div class="card row">${icon(k)}<div class="g">${T(BY[k].n)} <b>×${st().bag[k]}</b><br><span class="sub">${T('하나에 {0}',fmt(price(k)))}</span></div><button class="b teal" data-a="wsell:${k}">${T('팔기')}</button></div>`).join('')+`<div class="btns"><button class="b gold" data-a="wsell:*">${T('모두 팔기 · {0}',fmt(sum))}</button></div>`;
}
function dexHtml(){
  const n=dexN(),grid=list=>`<div class="dex">${list.map(f=>`<button class="${st().dex[f.k]?'':'no'}${pick===f.k?' on':''}" data-a="wpick:${f.k}">${icon(f.k)}</button>`).join('')}</div>`;
  let info=`<p class="sub" style="text-align:center">${T('그림을 누르면 이야기가 보임')}</p>`;
  if(pick){const D=BY[pick],d=st().dex[pick],where=D.fish?D.h.map(h=>T(FH[h])).join(' · ')+(D.night?' · '+T('밤'):''):D.z.map(z=>T('{0}구역',z+1)).join(' · ');
    info=`<div class="row">${icon(pick,d?'':'sil')}<div class="g">${d?T(D.n):'???'}${D.legend?` <b>${T('전설')}</b>`:''}<br><span class="sub">${d?T(D.m):T('아직 만나지 못함')}</span><br><span class="sub">${where}${d?' · '+T('모은 수 {0}',d.n):''}${d&&D.fish&&d.max?' · '+T('최고 {0}cm',d.max):''}</span></div></div>`;}
  return`<div class="card on"><div class="row"><div class="g">${T('도감 {0}/{1}',n,ALL)}</div><span class="sub">${n<ALL?T('{0}종 더 모으면 선물',5-n%5):T('모두 모음')}</span></div><div class="meter"><i style="width:${n/ALL*100}%"></i></div></div><div class="card">${info}</div><p class="sub" style="margin:6px 0 2px">${T('물고기')}</p>${grid(FISH)}<p class="sub" style="margin:6px 0 2px">${T('숲에서 주운 것')}</p>${grid(HERB)}`;
}
function openW(i){if(i!=null)tab=i;else FRIENDS.reset();open(()=>[`<h2>${ic('leaf')}${T('숲 생활')}</h2><div class="seg tabs">${['가방','도감','친구','꾸미기'].map((n,i)=>`<button class="${tab===i?'on':''}" data-a="wtab:${i}">${T(n)}</button>`).join('')}</div>`+[bagHtml,dexHtml,FRIENDS.html,FRIENDS.decoHtml][tab]()]);}
Object.assign(ACT,{
  wtab:v=>{tab=+v;FRIENDS.reset();sfx('tap');redraw();inn.scrollTop=0;},
  wpick:v=>{pick=v;sfx('tap');redraw();},
  wsell:v=>{const keys=v==='*'?Object.keys(st().bag):[v];let n=0;for(const k of keys)if(BY[k]&&st().bag[k]>0){n+=price(k)*st().bag[k];delete st().bag[k];}if(n){G.coin+=n;hud();sfx('coin');toast(`+${fmt(n)}`,'coin');save();}redraw();}
});
function init(){
  const e=$('fish');
  e.addEventListener('pointerdown',ev=>{ev.preventDefault();if(ev.target.closest('button,.card'))return;down();});
  for(const n of['pointerup','pointercancel','pointerleave'])e.addEventListener(n,up);
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-f]');if(!b)return;sfx('tap');b.dataset.f==='again'?again():quit();});
  $('fx').onclick=quit;addEventListener('keydown',ev=>{if(F&&ev.code==='Space'&&!ev.repeat)down();});addEventListener('keyup',ev=>{if(ev.code==='Space')up();});
  $('bWoods').onclick=()=>openW();$('bWoods').querySelector('i').outerHTML=icon('bungeo','sm');
}
/* 점검용 */
const refill=()=>{for(let i=0;i<4;i++)fill();};
return{tick,water,push,over,tap,step,fishing,init,openW,give,icon,BY,FISH,HERB,ZH,price,dexN,refill,castAt:z=>{const s=spots.find(s=>s.z===z)||{x:200,y:ZY[z]+200,z,p:0};if(!spots.includes(s))spots.push(s);cast(s);},spots:()=>spots,herbs:()=>herbs,state:()=>F&&F.s,peek:()=>F&&{s:F.s,warn:F.warn,dash:F.dash,ten:F.ten,prog:F.prog}};
})();
