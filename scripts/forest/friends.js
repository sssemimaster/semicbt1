/* ---------- 동물 친구: 오늘의 부탁 · 선물 · 편지 / 마을 꾸미기 / 기념 사진 ---------- */
const FRIENDS=(()=>{
const LIST=[
 {id:'bear',n:'두리',z:0,job:'규석 광부',gift:'orelamp',fav:['shroom','berry','pirami'],l:[
  '규석 캐는 일은 돌이랑 친해지는 일이야. 열 번 내리쳐서 한 번 반짝이면 잘된 날이지.',
  '처음 곡괭이 잡던 날엔 자루를 거꾸로 들었어. 지금은 눈 감고도 결을 찾아.',
  '모래 한 줌이 칩이 되기까지 수백 번 손을 거친대. 너도 지금 그 손을 하나씩 거치는 중이야.',
  '램프를 하나 깎아 봤어. 늦게까지 공부하는 날에 켜 둬.',
  '단짝한테만 말하는 건데, 난 아직도 첫 출근 날처럼 떨릴 때가 있어. 그래서 더 잘 보게 되더라.']},
 {id:'raccoon',n:'보송',z:1,job:'세정 담당',gift:'laundry',fav:['pebble','mulmang','bungeo'],l:[
  '씻고 또 씻는 게 내 일이야. 해도 티는 안 나는데, 안 하면 바로 티가 나.',
  '어제는 눈에 안 보이는 알갱이 하나 때문에 한참 헤맸어. 찾고 나니 웃음이 나더라.',
  '머리가 복잡한 날엔 책상부터 닦아 봐. 생각에도 헹굼이 필요하거든.',
  '빨랫줄을 달아 줄게. 깨끗한 게 바람에 흔들리면 기분이 좋아.',
  '네가 헹궈 낸 실패들, 하나도 헛일이 아니었어. 물은 늘 조금씩 맑아져.']},
 {id:'hamster',n:'콩이',z:2,job:'도포 담당',gift:'sunflower',fav:['nut','ginkgo','dotori'],l:[
  '감광액은 빨리 돌릴수록 얇게 퍼져. 난 쳇바퀴로 연습했어.',
  '한쪽만 두꺼우면 다시 해야 해. 고르게 가는 게 제일 어려워.',
  '하루에 몰아서 열 시간보다 날마다 한 시간이 고르게 퍼지더라. 공부도 똑같아.',
  '해바라기를 심었더니 이만큼 컸어. 하나 데려가.',
  '볼주머니에 아껴 둔 말이야. 너 진짜 잘 버티고 있어.']},
 {id:'mole',n:'토리',z:3,job:'식각 담당',gift:'crystaltower',fav:['crystal','moss','kkeokji'],l:[
  '파는 건 자신 있어. 어려운 건 딱 거기서 멈추는 거야.',
  '옆으로 새지 않고 아래로만 파는 연습을 했어. 한눈팔지 않는 거랑 비슷해.',
  '너무 깊이 파고드는 날도 있지. 그럴 땐 올라와서 하늘 한 번 봐.',
  '땅속에서 만난 수정으로 탑을 쌓았어. 네 마당에 두면 예쁠 거야.',
  '어두운 굴에서도 방향만 알면 안 무서워. 넌 벌써 방향이 있잖아.']},
 {id:'penguin',n:'뽀득',z:4,job:'애싱 담당',gift:'icecarve',fav:['snow','cone','bingeo'],l:[
  '다 쓴 감광막은 태워서 날려 보내. 할 일을 마친 거라 고맙다고 해.',
  '떨어진 면접도 감광막 같은 거야. 무늬는 남기고 걷어 내면 돼.',
  '추운 데 서 있으면 서로 붙어야 따뜻해. 혼자 버티지 말고 누구한테든 말해.',
  '얼음을 깎아 봤어. 널 닮게는 못 하고 날 닮게 됐어.',
  '봄은 펭귄한테도 와. 네 봄은 생각보다 가까이 있어.']},
 {id:'turtle',n:'느리',z:5,job:'도금 담당',gift:'lotusjar',fav:['lotus','feather','ingeo'],l:[
  '구리는 천천히 채워야 빈틈이 안 생겨. 서두르면 속이 비어.',
  '나보다 빨리 가는 친구는 많아. 그래도 난 내 홈을 끝까지 채워.',
  '남의 속도표는 보지 마. 네 두께는 네가 재는 거야.',
  '연꽃 항아리야. 진흙에서 오래 기다린 만큼 곱게 피었어.',
  '오래 살아 보니, 늦었다고 한 일 중에 진짜 늦은 건 별로 없었어.']},
 {id:'capybara',n:'모락',z:6,job:'번인 담당',gift:'footbath',fav:['camellia','miggu','doctor'],l:[
  '뜨거운 데서 오래 버티는지 보는 검사를 해. 난 온천에서 배웠지.',
  '약한 데는 일찍 드러나는 게 나아. 고치면 되니까.',
  '힘든 시간을 지난 칩은 믿음직해. 너도 그럴 거야.',
  '족욕탕을 놓아 둘게. 발이 따뜻하면 걱정이 반으로 줄어.',
  '아무것도 안 하고 쉬는 것도 실력이야. 오늘은 같이 멍하니 있자.']},
 {id:'kitty',n:'실이',z:7,job:'본딩 담당',gift:'yarn',fav:['shell','godeung','star'],l:[
  '머리카락보다 가는 선을 이어. 손이 떨리면 간식부터 먹어.',
  '선 하나만 끊겨도 칩은 말을 못 해. 그래서 하나하나 확인해.',
  '연락이 뜸해진 친구가 있으면 먼저 실을 던져 봐. 의외로 바로 잡아.',
  '실뭉치 탑이야. 굴리지 않기로 약속해. 나도 참는 중이야.',
  '너랑 나 사이는 이제 금선 본딩이야. 잘 안 녹슬어.']}];
const AT=[2,5,9,14,20];   // 편지가 오는 마음 수
const DECO={bench:['나무 벤치',200],pot:['꽃 화분',120],lamp:['등롱',300],mailbox:['빨간 우체통',400],flowerbed:['튤립 꽃밭',500],fire:['모닥불',600],parasol:['파라솔 자리',700],snowman:['눈사람',800],birdhouse:['새집',900],tent:['캠핑 텐트',1200],swing:['꽃 그네',1500],hammock:['해먹',1800],pond:['작은 연못',2200],windmill:['풍차',3000],arch:['꽃 아치',3500],wafer:['웨이퍼 기념탑',5000],
 orelamp:['광석 램프',0],laundry:['빨랫줄',0],sunflower:['해바라기 화분',0],crystaltower:['수정 탑',0],icecarve:['얼음 조각',0],lotusjar:['연꽃 항아리',0],footbath:['족욕탕',0],yarn:['실뭉치 탑',0]};
const GLOW={lamp:[12,28,30],fire:[0,8,38],wafer:[0,24,34],orelamp:[0,16,30],crystaltower:[0,20,32],tent:[0,8,20]};
const MOVE={fire:8,windmill:5,footbath:2};
const MAX=60;
const st=()=>G.life.fr,dk=()=>G.life.deco;
const today=()=>dayNum(Date.now());
const me=id=>st()[id]||(st()[id]={h:0,wd:0,gd:0,read:0});
const open8=()=>LIST.filter(f=>f.z<zones());
const lettersOf=h=>AT.filter(a=>h>=a).length;

/* 오늘의 부탁: 날짜와 친구마다 정해짐. 열린 구역에서 구할 수 있는 것만 */
function wish(f){
  const n=zones(),pool=[...WOODS.HERB.filter(h=>h.z.some(z=>z<n)&&h.k!=='bottle'),...WOODS.FISH.filter(x=>!x.legend&&x.h.some(h=>WOODS.ZH.indexOf(h)<n))];
  let r=Math.imul(today()*31+LIST.indexOf(f)*977+13,2654435761)>>>0;const rnd=()=>((r=Math.imul(r^(r>>>15),2246822519)>>>0)/4294967296);
  rnd();const D=pool[rnd()*pool.length|0],cnt=D.w>=5&&rnd()<.5?2:1;
  return{k:D.k,n:cnt};
}
const canWish=f=>{if(me(f.id).wd===today())return false;const w=wish(f);return(G.life.bag[w.k]||0)>=w.n;};
const unread=f=>lettersOf(me(f.id).h)-me(f.id).read;
const badge=()=>open8().some(f=>unread(f)>0||canWish(f))?'!':'';

function addHeart(f,n){
  const m=me(f.id),a=lettersOf(m.h);m.h+=n;const b=lettersOf(m.h);
  for(let i=a;i<b;i++){
    if(i===3){dk().own[f.gift]=(dk().own[f.gift]||0)+1;}
    if(i===4)G.coin+=3000;
  }
  if(b>a)setTimeout(()=>{toast(T('{0}의 편지가 도착했음',T(f.n)),'heart');sfx('up');},1300);
}
function give(k,n){G.life.bag[k]-=n;if(G.life.bag[k]<=0)delete G.life.bag[k];}

/* ---------- 친구 창 ---------- */
let sel='',mode='',readI=-1;
const heartBar=h=>{const next=AT.find(a=>a>h),prev=[...AT].reverse().find(a=>a<=h)||0;return`<div class="meter pink"><i style="width:${next?(h-prev)/(next-prev)*100:100}%"></i></div>`;};
function html(){
  if(sel)return detail(LIST.find(f=>f.id===sel));
  const list=open8();
  return list.map(f=>{const m=me(f.id),u=unread(f),w=wish(f),done=m.wd===today();
    return`<button class="card row fr" data-a="fsel:${f.id}"><div class="pt2">${face(f.id)}</div><div class="g"><b>${T(f.n)}</b> <span class="sub">${T(f.job)}</span><br><span class="sub">${done?T('오늘 부탁 완료'):T('부탁: {0} {1}개',T(WOODS.BY[w.k].n),w.n)}</span>${heartBar(m.h)}</div>${u>0?'<em class="new">!</em>':canWish(f)?'<em class="new ok">✓</em>':''}</button>`;}).join('')+
    (list.length<LIST.length?`<div class="card sub" style="text-align:center">${T('새 구역이 열리면 친구가 늘어남')}</div>`:'');
}
function detail(f){
  const m=me(f.id),w=wish(f),D=WOODS.BY[w.k],done=m.wd===today(),have=G.life.bag[w.k]||0,got=lettersOf(m.h);
  let s=`<button class="b grey" data-a="fsel:">${T('친구 목록')}</button><div class="card row"><div class="pt2">${face(f.id)}</div><div class="g"><b>${T(f.n)}</b> <span class="sub">${T(f.job)}${got>=5?' · '+T('단짝'):''}</span><br><span class="sub">${T('마음 {0}',m.h)}${got<5?' · '+T('다음 편지까지 {0}',AT[got]-m.h):''}</span>${heartBar(m.h)}</div></div>`;
  s+=done?`<div class="card sub">${T('오늘 부탁은 끝남. 내일 새 부탁이 생김')}</div>`:
    `<div class="card row">${WOODS.icon(w.k)}<div class="g">${T('오늘의 부탁')}<br><span class="sub">${T(D.n)} ${Math.min(have,w.n)}/${w.n} · ${T('보답 {0}',fmt(WOODS.price(w.k)*w.n*2))}</span></div><button class="b" data-a="fwish:${f.id}" ${have<w.n?'disabled':''}>${T('건네기')}</button></div>`;
  if(m.gd!==today()){
    const keys=Object.keys(G.life.bag).filter(k=>G.life.bag[k]>0&&WOODS.BY[k]);
    s+=mode==='gift'?`<div class="card"><p class="sub">${T('하나를 고르면 선물함. 좋아하는 것은 마음이 더 오름')}</p><div class="dex">${keys.map(k=>`<button data-a="fgive:${k}">${WOODS.icon(k)}</button>`).join('')}</div></div>`:
      `<button class="b teal" data-a="fgift:1" ${keys.length?'':'disabled'}>${keys.length?T('가방에서 선물 고르기'):T('선물할 것이 가방에 없음')}</button>`;
  }
  s+=`<p class="sub" style="margin:6px 0 2px">${T('편지 {0}/{1}',got,5)}</p>`;
  for(let i=0;i<got;i++){
    const on=readI===i||i===m.read-1&&readI<0;
    s+=i<m.read||on?`<div class="card letter2">${T(f.l[i])}${i===3?`<br><span class="sub">${T('선물 받음: {0}',T(DECO[f.gift][0]))}</span>`:''}${i===4?`<br><span class="sub">${T('단짝 선물 {0}',fmt(3000))}</span>`:''}</div>`:
      `<button class="b gold" data-a="fread:${i}">${T('새 편지 열기')}</button>`;
  }
  if(!got)s+=`<div class="card sub">${T('부탁을 들어주고 선물하면 편지가 옴')}</div>`;
  return s;
}

/* ---------- 꾸미기 ---------- */
const owned=k=>dk().own[k]||0;
const inUse=k=>dk().put.filter(p=>p[0]===k).length;
const pic=k=>{const q=LIFE['d_'+k],z=Math.min(1,34/q[3]),w=LIFE._size;return`<span class="dp"><i style="width:calc(var(--u)*${q[2]*z});height:calc(var(--u)*${q[3]*z});background-image:url(${IMG.life});background-size:calc(var(--u)*${w[0]*z}) calc(var(--u)*${w[1]*z});background-position:calc(var(--u)*${-q[0]*z}) calc(var(--u)*${-q[1]*z})"></i></span>`;};
function decoHtml(){
  const keys=Object.keys(DECO).filter(k=>DECO[k][1]||owned(k));
  return`<button class="b teal" data-a="photo:1">${T('마을 사진 찍기')}</button><p class="sub" style="margin:4px 0">${T('놓은 것은 눌러서 다시 거둘 수 있음 · {0}/{1}',dk().put.length,MAX)}</p><div class="shop">${keys.map(k=>{const free=owned(k)-inUse(k),price=DECO[k][1];
    return`<div class="card">${pic(k)}<div class="nm">${T(DECO[k][0])}</div>${free>0?`<button class="b" data-a="dput:${k}">${T('놓기')} ${free>1?'×'+free:''}</button>`:''}${price?`<button class="b gold" data-a="dbuy:${k}" ${G.coin<price?'disabled':''}>${fmt(price)}</button>`:free>0?'':`<span class="sub">${T('놓여 있음')}</span>`}</div>`;}).join('')}</div>`;
}
let placing='',pickD=null;
function startPlace(k){placing=k;shut();$('ptxt').textContent=T('{0} 놓을 곳 누르기',T(DECO[k][0]));$('place').classList.add('on');}
function endPlace(){placing='';$('place').classList.remove('on');}
function blocked(x,y){
  if(x<14||x>W-14||y<70||y>H-20||y>fogY()-10)return true;
  if(!wIdx)return true;for(const dx of[-8,0,8])if(wset(x+dx|0,y-2|0))return true;
  if([...ORDER.map(k=>B[k]),WH].some(p=>Math.abs(p.x-x)<44&&y>p.y-52&&y<p.y+10))return true;
  if(Math.abs(x-236)<52&&y>320&&y<392)return true;          /* 분수 광장 */
  if(Math.abs(x-256)<30&&y>470&&y<720&&zoneBridge(y))return true;
  for(const R of RAILS)for(let i=1;i<R.p.length;i++){const[ax,ay]=R.p[i-1],[bx,by]=R.p[i],vx=bx-ax,vy=by-ay,u=clamp(((x-ax)*vx+(y-4-ay)*vy)/(vx*vx+vy*vy||1),0,1);if(Math.hypot(ax+vx*u-x,ay+vy*u-y+4)<13)return true;}
  return dk().put.some(p=>Math.hypot(p[1]-x,p[2]-y)<14);
}
const zoneBridge=y=>y>480&&y<600;
let wm=null;const wset=(x,y)=>{if(!wm){wm=new Uint8Array(W*H);for(let i=0;i<wIdx.length;i++)wm[wIdx[i]]=1;}return wm[y*W+x];};
const hitDeco=(x,y)=>{for(let i=dk().put.length-1;i>=0;i--){const[k,px,py]=dk().put[i],q=LIFE['d_'+k];if(Math.abs(x-px)<q[2]/2&&y>py-q[3]&&y<py+3)return i;}return-1;};
function tap(x,y){
  if(placing){
    x=Math.round(x);y=Math.round(y);
    if(blocked(x,y)){sfx('no');toast(T('여기는 놓을 수 없음'),'lock');return true;}
    if(dk().put.length>=MAX){sfx('no');toast(T('더 놓을 자리가 없음'),'lock');endPlace();return true;}
    dk().put.push([placing,x,y]);spark(x,y-10,18);sfx('up');buzz(10);save();
    if(owned(placing)-inUse(placing)<1)endPlace();
    return true;
  }
  return false;
}
function tapDeco(x,y){
  const i=hitDeco(x,y);if(i<0)return false;
  pickD=dk().put[i];
  open(()=>[`<h2>${ic('leaf')}${T(DECO[pickD[0]][0])}</h2><div class="card" style="display:flex;justify-content:center">${pic(pickD[0])}</div><div class="btns"><button class="b teal" data-a="dmove:1">${T('옮기기')}</button><button class="b grey" data-a="dtake:1">${T('거두기')}</button></div>`]);
  return true;
}
const take=()=>{const i=dk().put.indexOf(pickD);if(i>=0)dk().put.splice(i,1);save();};
/* 부탁을 들어줄 수 있는 친구 머리 위 표시 */
const marks=()=>A.filter(a=>{const f=LIST.find(f=>f.id===a.who);return f&&f.z<zones()&&(unread(f)>0||canWish(f));});
function tapMark(x,y){
  for(const a of marks())if(Math.abs(x-a.x)<11&&y>a.y-46&&y<a.y-24){sel=a.who;mode='';readI=-1;WOODS.openW(2);return true;}
  return false;
}
function push(dyn,t){
  for(const[k,x,y]of dk().put)if(vis(x,y,30,48))dyn.push([y,()=>{
    const q=LIFE['d_'+k],n=MOVE[k]&&(t*MOVE[k]|0)%2?'d_'+k+'_1':'d_'+k;
    c.fillStyle='rgba(24,40,52,.22)';c.beginPath();c.ellipse(x,y-1,q[2]*.42,3,0,0,7);c.fill();
    LAB.sprite(n,x-q[2]/2,y-q[3]);
    if(k==='pond'){const u=(t*.6+x)%1;c.strokeStyle='rgba(240,252,255,'+(1-u)*.8+')';c.lineWidth=1;c.beginPath();c.ellipse(x+5,y-9,2+u*7,1+u*3,0,0,7);c.stroke();}
    if(k==='flowerbed'||k==='arch'||k==='sunflower'){const bx=x+Math.sin(t*1.3+x)*14,by=y-q[3]*.8+Math.sin(t*2.1+y)*6,wing=(t*10|0)%2?3:1;c.fillStyle=k==='arch'?'#ffd1e6':'#fff3a8';c.fillRect(bx-wing,by-1,wing,3);c.fillRect(bx+1,by-1,wing,3);c.fillStyle='#4a2c38';c.fillRect(bx,by-1,1,3);}
  }]);
}
/* 표시는 건물 위에 */
function over(t){
  for(const a of marks()){if(!vis(a.x,a.y,12,50))continue;const x=Math.round(a.x),y=Math.round(a.y-38+Math.sin(t*4)*2);
    c.fillStyle='#2b1a24';c.fillRect(x-7,y-7,14,13);c.fillRect(x-2,y+6,4,2);c.fillStyle='#fff6e8';c.fillRect(x-6,y-6,12,11);
    c.fillStyle='#e8607a';c.fillRect(x-4,y-3,3,3);c.fillRect(x+1,y-3,3,3);c.fillRect(x-4,y-1,8,2);c.fillRect(x-3,y+1,6,1);c.fillRect(x-1,y+2,2,1);}
}
function sky(t,nt){
  if(nt<=.05)return;c.save();c.globalCompositeOperation='lighter';
  for(const[k,x,y]of dk().put){const g=GLOW[k];if(!g||!vis(x,y,60,60))continue;const gx=x,gy=y-g[1],r=g[2]*(1+Math.sin(t*5+x)*.05),gr=c.createRadialGradient(gx,gy,1,gx,gy,r);gr.addColorStop(0,'rgba(255,196,100,'+.5*nt+')');gr.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=gr;c.fillRect(gx-r,gy-r,r*2,r*2);}
  c.restore();
}

/* ---------- 기념 사진 ---------- */
function photo(){
  shut();
  setTimeout(()=>{
    const pad=Math.round(cv.width*.05),o=document.createElement('canvas');o.width=cv.width+pad*2;o.height=cv.height+pad*6;const g=o.getContext('2d');
    g.fillStyle='#fff8ea';g.fillRect(0,0,o.width,o.height);g.drawImage(cv,pad,pad);
    const d=new Date(),fs=Math.round(cv.width*.055);g.fillStyle='#5a3428';g.textBaseline='middle';g.textAlign='center';g.font=fs+'px GB';
    g.fillText(T('숲속의 반도체공장'),o.width/2,cv.height+pad*2.6);g.font=Math.round(fs*.7)+'px GB';g.fillStyle='#a8705a';
    g.fillText(`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()} · Lv ${G.lv} · ${T('도감 {0}',WOODS.dexN())}`,o.width/2,cv.height+pad*4.4);
    const url=o.toDataURL('image/png');sfx('secret');
    $('shot').innerHTML=`<img src="${url}" alt=""><p class="o">${T('길게 눌러 저장')}</p><div class="btns">${ON_SITE?`<a class="b" href="${url}" download="forest-fab.png">${T('내려받기')}</a>`:''}<button class="b grey" data-x="1">${T('닫기')}</button></div>`;
    $('shot').classList.add('on');
  },260);
}
Object.assign(ACT,{
  fsel:v=>{sel=v;mode='';readI=-1;sfx('tap');redraw();inn.scrollTop=0;},
  fgift:()=>{mode='gift';sfx('tap');redraw();},
  fread:v=>{const m=me(sel);readI=+v;m.read=Math.max(m.read,+v+1);sfx('heart');save();redraw();},
  fwish:id=>{const f=LIST.find(f=>f.id===id),m=me(id);if(!canWish(f))return;const w=wish(f),pay=WOODS.price(w.k)*w.n*2;give(w.k,w.n);m.wd=today();G.coin+=pay;xp(3);addHeart(f,2);hud();sfx('coin');toast(`+${fmt(pay)}`,'coin');save();redraw();},
  fgive:k=>{const f=LIST.find(f=>f.id===sel),m=me(sel);if(m.gd===today()||!(G.life.bag[k]>0))return;const fav=f.fav.includes(k);give(k,1);m.gd=today();mode='';addHeart(f,fav?2:1);sfx('heart');buzz(8);toast(fav?T('{0}: 이거 내가 좋아하는 거야!',T(f.n)):T('{0}: 고마워, 잘 받을게',T(f.n)),'heart');save();redraw();},
  dbuy:k=>{const p=DECO[k][1];if(!p||G.coin<p)return;G.coin-=p;dk().own[k]=owned(k)+1;hud();sfx('coin');save();redraw();},
  dput:k=>{sfx('tap');startPlace(k);},
  dmove:()=>{const k=pickD[0];take();startPlace(k);},
  dtake:()=>{take();shut();sfx('drop');toast(T('보관함에 넣음'),'leaf');},
  photo:()=>photo()
});
function init(){
  $('pcancel').onclick=()=>{sfx('tap');endPlace();};
  $('shot').addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target.id==='shot'){$('shot').classList.remove('on');sfx('tap');}});
}
const reset=()=>{sel='';mode='';readI=-1;};
return{init,html,decoHtml,badge,tap,tapDeco,tapMark,push,over,sky,reset,wish,LIST,DECO,placing:()=>placing};
})();
