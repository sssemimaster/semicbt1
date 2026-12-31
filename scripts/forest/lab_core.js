/* ---------- 칩 설계 규칙: 배선·발열·잡음·면적 점수와 자동 탐색(별 기준). 화면과 따로 시험할 수 있게 순수 계산만 ---------- */
const LabCore=(()=>{
/* 블록: s 모양(칸), hot 열을 냄, noisy 잡음을 냄, sens 잡음에 약함, edge 테두리에 닿아야 함 */
const BK={
  cpu:{n:'연산 코어',s:[[0,0],[1,0],[0,1],[1,1]],hot:1,noisy:1,col:'#e8794a'},
  sram:{n:'캐시 메모리',s:[[0,0],[1,0]],col:'#4a9ad8'},
  mc:{n:'메모리 제어',s:[[0,0],[1,0],[2,0]],col:'#3fb8a0'},
  npu:{n:'AI 가속기',s:[[0,0],[1,0],[2,0],[1,1]],hot:1,noisy:1,col:'#d8557a'},
  pll:{n:'클록',s:[[0,0]],noisy:1,col:'#c8a030'},
  pmu:{n:'전원 관리',s:[[0,0],[1,0]],hot:1,noisy:1,col:'#d8a840'},
  ana:{n:'센서 회로',s:[[0,0],[0,1],[1,1]],sens:1,col:'#8a6ad8'},
  rf:{n:'무선 통신',s:[[0,0],[0,1]],sens:1,edge:1,col:'#62b04a'},
  io:{n:'입출력',s:[[0,0]],edge:1,col:'#c89a5a'}};
function shape(t,r){let a=BK[t].s;for(let i=0;i<(r&3);i++)a=a.map(([x,y])=>[-y,x]);
  const mx=Math.min(...a.map(p=>p[0])),my=Math.min(...a.map(p=>p[1]));return a.map(([x,y])=>[x-mx,y-my]);}
const cellsOf=(t,q)=>shape(t,q.r).map(([x,y])=>[x+q.x,y+q.y]);
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* spec: {g:격자 한 변, p:[블록], n:[[i,j,굵기]], wt:[속도,발열,잡음,면적]}  pos: 블록별 {x,y,r} 또는 null */
function judge(spec,pos){
  const g=spec.g,own=new Int8Array(g*g).fill(-1),cells=[];let placed=0,overlap=false,x0=g,y0=g,x1=-1,y1=-1,used=0;
  spec.p.forEach((t,i)=>{const q=pos[i];if(!q){cells.push(null);return;}const cs=cellsOf(t,q);cells.push(cs);placed++;
    for(const[x,y]of cs){if(x<0||y<0||x>=g||y>=g||own[y*g+x]>=0){overlap=true;continue;}own[y*g+x]=i;used++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}});
  const w=Math.max(0,x1-x0+1),h=Math.max(0,y1-y0+1),area=w*h;
  const badEdge=[];spec.p.forEach((t,i)=>{if(BK[t].edge&&cells[i]&&!cells[i].some(([x,y])=>x===x0||x===x1||y===y0||y===y1))badEdge.push(i);});
  const wires=[];let len=0;
  for(const[i,j,k]of spec.n){if(!cells[i]||!cells[j])continue;let bd=99,a,b;for(const p of cells[i])for(const q of cells[j]){const d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);if(d<bd){bd=d;a=p;b=q;}}
    wires.push({i,j,k,d:bd,a,b});len+=k*Math.max(0,bd-1);}
  const heat=[],noise=[];
  for(let y=0;y<g;y++)for(let x=0;x<g;x++){const i=own[y*g+x];if(i<0)continue;const A=BK[spec.p[i]];
    for(const[dx,dy]of[[1,0],[0,1]]){if(x+dx>=g||y+dy>=g)continue;const j=own[(y+dy)*g+x+dx];if(j<0||j===i)continue;const B=BK[spec.p[j]];
      if(A.hot&&B.hot)heat.push([x,y,dx,dy]);
      if((A.noisy&&B.sens)||(B.noisy&&A.sens))noise.push([x,y,dx,dy]);}}
  const cl=v=>Math.max(0,Math.min(100,Math.round(v)));
  const sk=spec.n.reduce((a,e)=>a+e[2],0),s=[cl(100-len*Math.min(7,80/(sk||1))),cl(100-20*heat.length),cl(100-20*noise.length),cl(100-6*Math.max(0,area-used))];
  const W=spec.wt,total=Math.round((s[0]*W[0]+s[1]*W[1]+s[2]*W[2]+s[3]*W[3])/(W[0]+W[1]+W[2]+W[3]));
  const valid=placed===spec.p.length&&!overlap&&!badEdge.length;
  /* 웨이퍼 한 장에서 나오는 칩: 작을수록 많이 잘리고, 결함에 걸릴 확률도 낮음(놀이용 비율) */
  const dies=area?Math.floor(600/area):0,yld=area?Math.exp(-.012*area):0;
  return{valid,placed,overlap,badEdge,cells,own,wires,heat,noise,box:[x0,y0,w,h],area,used,s,total,dies,yld,good:Math.floor(dies*yld)};
}
/* 한 블록이 놓일 수 있는 자리 모두 */
function spots(spec,pos,i){const g=spec.g,busy=new Uint8Array(g*g),out=[];
  spec.p.forEach((t,j)=>{if(j!==i&&pos[j])for(const[x,y]of cellsOf(t,pos[j]))if(x>=0&&y>=0&&x<g&&y<g)busy[y*g+x]=1;});
  for(let r=0;r<4;r++){const s=shape(spec.p[i],r);for(let y=0;y<g;y++)for(let x=0;x<g;x++)if(s.every(([a,b])=>a+x<g&&b+y<g&&!busy[(b+y)*g+a+x]))out.push({x,y,r});}
  return out;}
/* 담금질 기법으로 좋은 배치를 찾아 별 3개 기준을 정함. 같은 seed 면 늘 같은 결과 */
function solve(spec,seed=1,iters=4000,runs=5){
  const R=rng(seed*7919+spec.p.length);let best=-1,bestPos=null;
  for(let run=0;run<runs;run++){
    const pos=spec.p.map(()=>null);let ok=true;
    spec.p.map((t,i)=>i).sort((a,b)=>BK[spec.p[b]].s.length-BK[spec.p[a]].s.length).forEach(i=>{const s=spots(spec,pos,i);if(s.length)pos[i]=s[R()*s.length|0];else ok=false;});
    if(!ok)continue;
    const score=v=>{const e=judge(spec,v);return e.total+(e.s[0]+e.s[1]+e.s[2]+e.s[3])/1000-e.badEdge.length*25;};
    let cur=score(pos),T0=18;
    for(let n=0;n<iters;n++){
      const t=T0*Math.pow(.02,n/iters),i=R()*spec.p.length|0,old=pos[i];let j=-1,oj=null;
      if(R()<.2){j=R()*spec.p.length|0;if(j===i)continue;oj=pos[j];const a={x:oj.x,y:oj.y,r:old.r},b={x:old.x,y:old.y,r:oj.r};pos[i]=a;pos[j]=b;if(judge(spec,pos).overlap){pos[i]=old;pos[j]=oj;continue;}}
      else{const s=spots(spec,pos,i);if(!s.length)continue;pos[i]=s[R()*s.length|0];}
      const v=score(pos);
      if(v>=cur||R()<Math.exp((v-cur)/t)){cur=v;const e=judge(spec,pos);if(e.valid&&e.total>best){best=e.total;bestPos=pos.map(q=>({...q}));}}
      else{pos[i]=old;if(j>=0)pos[j]=oj;}
    }
  }
  return{best,pos:bestPos};
}
const starsOf=(e,best)=>!e.valid?0:e.total>=best-4?3:e.total>=best-15?2:1;
return{BK,shape,cellsOf,judge,spots,solve,starsOf,rng};
})();
if(typeof module!=='undefined')module.exports=LabCore;
