// 考え方のヒント。iOSアプリの PuzzleRules.swift・Foresight.swift と同じ判定・同じ言葉。片方を直したら、もう片方も直す。
// 強調するマスと文は、いつも1つの判定（insight）から作る。押したときだけ動かし、なぞっている間は動かさない。
// board = {size, path:[マス番号], clues:Map(マス番号→何番目)}、マス番号 = 行×size＋列
(function(root){
'use strict';
const cache=new Map();
function grid(n){
  if(cache.has(n))return cache.get(n);
  const near=Array.from({length:n*n},(_,i)=>{const r=Math.floor(i/n),c=i%n,o=[];if(r)o.push(i-n);if(r<n-1)o.push(i+n);if(c)o.push(i-1);if(c<n-1)o.push(i+1);return o});
  const g={near,dist:(a,b)=>Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)};
  cache.set(n,g);return g;
}
const byNumber=(a,b)=>a-b;
function from(size,path,clues){   // Web版の盤面（[行,列] と "行,列"→番号）から
  return {size,path:path.map(([r,c])=>r*size+c),clues:new Map([...clues].map(([k,v])=>{const [r,c]=k.split(',').map(Number);return [r*size+c,v]}))};
}
const cellOf=(b,n)=>{for(const [c,v] of b.clues)if(v===n)return c;return null};
function nextClue(b,count){let best=null;for(const [cell,order] of b.clues)if(order>count&&(!best||order<best.order))best={order,cell};return best}
function correctPrefix(b,route){let n=0;while(n<route.length&&route[n]===b.path[n])n++;return n}

/** いまの盤面だけから言えること（答えは使わない） */
function analyze(b,route){
  const N=b.size*b.size,{near,dist}=grid(b.size),used=new Uint8Array(N);for(const c of route)used[c]=1;
  const free=[];for(let i=0;i<N;i++)if(!used[i])free.push(i);
  const head=route[route.length-1],end=cellOf(b,N),open=c=>near[c].filter(x=>!used[x]);
  const stranded=()=>head===undefined||free.length<=1?[]:free.filter(c=>{const n=open(c).length;return c===end?n===0:n+(near[c].includes(head)?1:0)<2});
  const separated=()=>{
    if(!route.length)return [];
    const seen=new Uint8Array(N),parts=[];
    for(const f of free)if(!seen[f]){seen[f]=1;const part=[f];for(let i=0;i<part.length;i++)for(const x of near[part[i]])if(!used[x]&&!seen[x]){seen[x]=1;part.push(x)}parts.push(part)}
    return parts.length<2?[]:parts.reduce((a,p)=>p.length<a.length?p:a).sort(byNumber);
  };
  const next=nextClue(b,route.length),to=next&&head!==undefined?{clue:next.order,cell:next.cell,moves:next.order-route.length,shortest:dist(head,next.cell)}:null;
  const legal=()=>head===undefined?[cellOf(b,1)]:near[head].filter(c=>!used[c]&&(b.clues.has(c)?b.clues.get(c)===route.length+1:cellOf(b,route.length+1)===null));
  const choices=()=>legal().filter(c=>{const n=nextClue(b,route.length+1);return !n||dist(n.cell,c)<=n.order-route.length-1});
  const pocket=()=>{
    if(free.length<=6)return [];
    let best=[];
    for(const door of free)if(door!==end&&!used[end]){
      const seen=new Uint8Array(N);seen[door]=1;seen[end]=1;const part=[end];
      for(let i=0;i<part.length;i++)for(const x of near[part[i]])if(!used[x]&&!seen[x]){seen[x]=1;part.push(x)}
      if(part.length<free.length-1&&part.length<=b.size+2&&part.length>best.length&&!part.some(c=>near[c].includes(head)))best=part;
    }
    return best.length>1?best.sort(byNumber):[];
  };
  return {free,head,end,stranded,separated,to,legal,choices,pocket,gates:open(end)};
}

/** 次の数字、その次の数字へと全部の道を進め、どの道でも取り残されるマスを探す */
function look(b,route,budget=24000){
  const n=b.size,N=n*n,{near,dist}=grid(n);
  if(!route.length||n>8||route.length>=N)return {kind:'open'};
  const used=new Uint8Array(N),goal=cellOf(b,N),steps=[...b.clues.values()].sort(byNumber);
  const mark=new Uint8Array(N);let left=budget,tally,endings,reached;
  const freeCount=()=>{let k=0;for(let i=0;i<N;i++)if(!used[i])k++;return k};
  function broken(head){
    if(freeCount()<=1)return null;
    const dead=[];let first=-1,total=0;
    for(let c=0;c<N;c++)if(!used[c]){total++;if(first<0)first=c;let open=0,touch=0;for(const x of near[c]){if(!used[x])open++;if(x===head)touch=1}if(c===goal?open===0:open+touch<2)dead.push(c)}
    if(dead.length)return dead;
    mark.fill(0);mark[first]=1;const part=[first];
    for(let i=0;i<part.length;i++)for(const x of near[part[i]])if(!used[x]&&!mark[x]){mark[x]=1;part.push(x)}
    if(part.length===total)return null;
    const other=[];for(let c=0;c<N;c++)if(!used[c]&&!mark[c])other.push(c);
    return other.length<part.length?other:part;
  }
  function walk(head,count,clue,target){
    if(--left<=0)return;
    const gone=broken(head);
    if(gone){endings++;for(const c of gone)tally[c]++;return}
    if(count===clue){let key='';for(let i=0;i<N;i+=16){let v=0;for(let j=i;j<Math.min(N,i+16);j++)v=v*2+used[j];key+=String.fromCharCode(v)}reached.set(key+head,[used.slice(),head]);return}
    for(const c of [...near[head]].sort(byNumber)){
      if(used[c]||(count+1===clue?c!==target:b.clues.has(c))||dist(c,target)>clue-count-1)continue;
      used[c]=1;walk(c,count+1,clue,target);used[c]=0;
    }
  }
  for(const c of route)used[c]=1;
  let places=[[used.slice(),route[route.length-1]]],count=route.length,after=null;
  for(;;){
    const clue=steps.find(s=>s>count);if(clue===undefined)return {kind:'open'};
    const target=cellOf(b,clue);tally=new Array(N).fill(0);endings=0;reached=new Map();
    for(const [u,h] of places){used.set(u);walk(h,count,clue,target)}
    if(left<=0||reached.size>1500)return {kind:'wide'};
    if(!reached.size)return {kind:'stuck',clue,after,cells:leftBehind()};
    if(clue===N)return {kind:'open'};
    places=[...reached.values()];after=clue;count=clue;
  }
  function leftBehind(){
    const most=Math.max(...tally);if(!endings||!most)return [];
    const often=tally.map((t,i)=>i).filter(i=>tally[i]===most||tally[i]*2>=endings&&tally[i]*2>=most).sort((x,y)=>tally[y]-tally[x]||x-y);
    return often.filter(c=>dist(c,often[0])<=3).slice(0,5);
  }
}

/** 考え方のヒント。盤面と正解の順番（答えは1つだけ）に合うものだけを返す。次の1マスは明かさない */
function insight(b,route){
  const N=b.size*b.size,a=analyze(b,route),say=(kind,cells,more)=>({kind,cells,...more});
  if(correctPrefix(b,route)<route.length){
    let cells=a.stranded();if(cells.length)return say('stranded',cells);
    cells=a.separated();if(cells.length)return say('separated',cells);
    if(a.to&&a.to.shortest>a.to.moves)return say('tooFar',[a.to.cell],{clue:a.to.clue,moves:a.to.moves});
    const f=look(b,route);
    return f.kind==='stuck'?say('leftBehind',f.cells,{clue:f.clue,after:f.after}):say('noWayOn',[]);
  }
  if(!route.length||route.length>=N)return null;
  const choices=a.choices(),next=b.path[route.length],others=choices.filter(c=>c!==next);
  if(choices.length===1)return say('onlyOneWay',[]);
  for(const m of others){
    const left=analyze(b,[...route,m]).stranded();if(!left.length)continue;
    const far=left.filter(c=>!choices.includes(c));   // となりのマスだけなら、どちらかは言わない
    return far.length?say('risky',far):say('riskyChoice',choices.slice().sort(byNumber));
  }
  const ahead=lookAhead(b,route,choices,others);if(ahead)return ahead;
  const pocket=a.pocket();if(pocket.length)return say('pocket',pocket);
  if(a.free.length>4&&a.gates.length===1)return say('savedForGoal',[a.end],{goal:N});
  const {clue,cell,moves,shortest}=a.to;
  return moves===shortest?say('straight',[cell],{clue,moves}):say('detour',[cell],{clue,moves,spare:moves-shortest});
}
/** まちがった一手で取り残されるマスが、次の数字の前に通るマスか、後に通るマスかを分ける */
function lookAhead(b,route,choices,others){
  const N=b.size*b.size,order=new Map(b.path.map((c,i)=>[c,i+1])),found=[];
  for(const m of others){
    const f=look(b,[...route,m],8000);if(f.kind!=='stuck'||f.after!==null||!f.cells.length)continue;
    const clue=f.clue,say=(rank,kind,cells)=>found.push({rank,kind,clue,cells,...(kind==='goalOpen'?{goal:N}:{})});
    const goal=b.path[N-1],rest=f.cells.filter(c=>c!==goal&&order.get(c)!==clue&&!choices.includes(c));
    const before=rest.filter(c=>order.get(c)<clue),after=rest.filter(c=>order.get(c)>clue);
    if(f.cells.includes(goal))say(0,'goalOpen',[goal]);
    else if(rest.length){const early=order.get(rest[0])<clue;say(before.length&&after.length?2:1,early?'before':'after',early?before:after)}
    else if(f.cells.some(c=>order.get(c)===clue))say(3,'clueOpen',[b.path[clue-1]]);
    else say(4,'cantWait',choices.slice().sort(byNumber));
  }
  return found.reduce((x,y)=>!x||y.rank<x.rank?y:x,null);
}

/** 盤面のだいたいの場所 */
function region(cells,n,en){
  if(!cells.length)return '';
  const at=f=>{const v=cells.reduce((s,c)=>s+f(c),0)/cells.length/Math.max(1,n-1);return v<0.34?0:v>0.66?2:1};
  const v=at(c=>Math.floor(c/n)),h=at(c=>c%n);
  return (en?[['top left','top','top right'],['left','middle','right'],['bottom left','bottom','bottom right']]:[['左上','上','右上'],['左','まん中','右'],['左下','下','右下']])[v][h];
}
/** 強調するマスと同じ判定から文を作る */
function text(x,n,en){
  const p=region(x.cells,n,en),k=x.clue,m=x.moves,two=x.cells.length===2,t=(ja,e)=>en?e:ja;
  switch(x.kind){
    case 'stranded':return t(`${p}に、通れなくなったマスがあります`,`A square at the ${p} can’t be passed anymore`);
    case 'separated':return t(`残ったマスが2つに分かれています。${p}を見てみよう`,`The empty squares are split in two. Look at the ${p}`);
    case 'tooFar':return t(`あと${m}マスでは「${k}」に届きません`,`${m} ${m===1?'square isn’t':'squares aren’t'} enough to reach “${k}”`);
    case 'leftBehind':
      if(!x.cells.length)return x.after==null?t(`次の「${k}」に、ちょうどの数で着く道は残っているかな？`,`Is there still a way to reach “${k}” in time?`):t(`「${x.after}」のあと、「${k}」に着く道は残っているかな？`,`After “${x.after}”, is there still a way to “${k}”?`);
      return x.after==null?t(`次の「${k}」に間に合う道を選ぶと、どのマスが取り残されるかな？${p}を見てみよう`,`If you reach “${k}” in time, which square is left behind? Look at the ${p}`)
        :t(`「${x.after}」から「${k}」へ向かうと、どのマスが取り残されるかな？${p}を見てみよう`,`From “${x.after}” to “${k}”, which square is left behind? Look at the ${p}`);
    case 'noWayOn':return t('この線のままだと、最後に残るマスが出ます。別の行き方がある分かれ道はどこかな？','This line leaves squares at the end. Where could it have turned another way?');
    case 'onlyOneWay':return t('いま進めるのは1マスだけ。そのまま進もう','Only one square is open. Keep going');
    case 'risky':return t(`進み方によっては、${p}のマスが残ってしまいます`,`One of the ways leaves a square behind at the ${p}`);
    case 'riskyChoice':return t(`光った${x.cells.length}マスに、後まわしにするとすぐ通れなくなるマスがあります。${two?'どっち':'どれ'}かな？`,`One of the ${x.cells.length} lit squares closes at once if you leave it. Which one?`);
    case 'cantWait':return t(`「${k}」へ向かうと、光った${x.cells.length}マスのどれかが取り残されるかも。先に通るのは${two?'どっち':'どれ'}？`,`On the way to “${k}”, one of the ${x.cells.length} lit squares may be left behind. Which one goes first?`);
    case 'before':return t(`「${k}」に着く前に、${p}はどう通ろう？`,`Before “${k}”, how will you pass the ${p}?`);
    case 'after':return t(`「${k}」に着いたあと、${p}へ行く道は残っているかな？`,`After “${k}”, will there still be a way to the ${p}?`);
    case 'goalOpen':return t(`最後に「${x.goal}」へ入る道を、残しておこう`,`Keep a way open to enter “${x.goal}” last`);
    case 'clueOpen':return t(`「${k}」へ入る道が、先にふさがらないかな？`,`Could the way into “${k}” close before you get there?`);
    case 'pocket':return t(`${p}の${x.cells.length}マスは、入口が1つだけ。最後にまとめて通れるかな？`,`The ${x.cells.length} squares at the ${p} have one way in. Can you pass them all at the end?`);
    case 'savedForGoal':return t(`最後に「${x.goal}」へ入るには、どのマスを残しておく必要があるかな？`,`To enter “${x.goal}” last, which square has to be saved?`);
    case 'straight':return t(`「${k}」まで${m}マス。寄り道はできません`,`${m} to “${k}”. No room for a detour`);
    case 'detour':return t(`「${k}」まで${m}マス。まっすぐより${x.spare}マス多く通ります`,`${m} to “${k}”: ${x.spare} more than the direct way`);
  }
  return '';
}
root.HitofudeHints={from,insight,text,region,analyze,look,correctPrefix,nextClue,grid};
})(typeof window==='undefined'?globalThis:window);
