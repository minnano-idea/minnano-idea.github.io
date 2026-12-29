'use strict';
// ---------- letter data (no storage or network) ----------
const letterSegmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja', {granularity:'grapheme'}) : null;
function letterCharacters(text) { return letterSegmenter ? [...letterSegmenter.segment(text)].map(part=>part.segment) : [...text]; }
function validLetter(value) {
  return !!value && (value.v === 1 || value.v === 2 || value.v === 3) && typeof value.text === 'string' &&
    value.text.trim().length > 0 && value.text.length <= 6000 && (value.v >= 2 || letterCharacters(value.text).length <= 9) && !/[\r\n]/.test(value.text) &&
    typeof value.from === 'string' && [...value.from].length <= 20 &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value.text + value.from) &&
    !/[\r\n]/.test(value.from) && Number.isInteger(value.puzzle) && value.puzzle >= 0 && value.puzzle < 4 &&
    (value.v === 3 ? value.puzzle === 0 && strokeBoard(value.stroke) !== null : value.stroke === undefined) &&
    (value.line === undefined || value.v === 3 && typeof value.line === 'string' && value.line.trim().length > 0 && value.line.length <= 1000 && !/[\u0000-\u001f\u007f\u2028]/.test(value.line)) &&
    (value.level === undefined || value.v === 3 && ['easy','same','hard'].includes(value.level)) &&
    (value.difficulty === undefined ? value.seed === undefined : value.v === 2 && ['easy','normal','hard'].includes(value.difficulty) && Number.isInteger(value.seed) && value.seed >= 0 && value.seed <= 4294967295);
}
function letterPayload(value) {
  return {v:value.v,text:value.text,from:value.from,puzzle:value.puzzle,...(value.v===3?{stroke:value.stroke}:{}),...(value.line===undefined?{}:{line:value.line}),...(value.level===undefined?{}:{level:value.level}),...(value.difficulty===undefined?{}:{difficulty:value.difficulty,seed:value.seed})};
}
function encodeLetter(value) {
  if (!validLetter(value)) throw Error('invalid letter');
  const bytes = new TextEncoder().encode(JSON.stringify(letterPayload(value)));
  const hash = '#letter=' + btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  if(hash.length>8192)throw Error('letter too long');
  return hash;
}
function decodeLetter(hash) {
  if (hash.length > 8192 || !/^#letter=[A-Za-z0-9_-]+$/.test(hash)) return null;
  try {
    const raw = hash.slice(8).replaceAll('-','+').replaceAll('_','/');
    const value = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(raw), c=>c.charCodeAt(0))));
    return validLetter(value) ? letterPayload(value) : null;
  } catch { return null; }
}
// New lines travel as U+2028, which every earlier version of the page and the app also accepts.
const packText = text => text.trim().replace(/\r\n?|\n/g,'\u2028');
const unpackText = text => text.replaceAll('\u2028','\n');
// How many characters fit on the line: the first and last squares keep their numbers.
const lineCapacity = squares => squares-2;
// What appears along the line. A long letter sends a short phrase there, never a cut-off character;
// both sides use this same function, so the sender's preview is what arrives.
function lineCharacters(value,squares) {
  const limit=lineCapacity(squares), clean=text=>letterCharacters(unpackText(text).replace(/\n+/g,' ').trim());
  const own=value.line===undefined?[]:clean(value.line);
  if(own.length && own.length<=limit)return own;
  const all=clean(value.text);
  if(all.length<=limit)return all;
  const first=clean(unpackText(value.text).trim().split(/(?<=[。．！？!?\n]|\. )/)[0]);
  return first.length && first.length<=limit?first:[...all.slice(0,limit-1),'…'];
}
// The same line, with more or fewer numbers. It always keeps exactly one answer.
function strokeForLevel(code,level) {
  const drawn=strokeBoard(code);
  if(!drawn || level==='same')return code;
  const {rows,cols,path}=drawn,total=path.length,steps=[...drawn.clues.values()].sort((a,b)=>a-b);
  if(level==='easy'){
    // Adding a true number can never add an answer. First where a wrong turn would lead on the longest
    // before anyone could notice, then the longest stretches.
    const goal=Math.max(steps.length+2,Math.ceil(total*0.42)),most=Math.max(goal,Math.ceil(total*0.5));
    while(steps.length<most){
      const turn=worstTurn(rows,cols,path,steps);
      if(turn.length<=(steps.length<goal?3:Math.max(6,Math.ceil(total/8))))break;
      steps.push(turn.step);steps.sort((a,b)=>a-b);
    }
    while(steps.length<goal){
      let at=0;for(let i=1;i<steps.length-1;i++)if(steps[i+1]-steps[i]>steps[at+1]-steps[at])at=i;
      if(steps[at+1]-steps[at]<2)break;
      steps.splice(at+1,0,Math.floor((steps[at]+steps[at+1])/2));
    }
  }else{
    // Take a number away only when one answer is still proven; stop looking after a moment.
    const until=Date.now()+1500;
    for(const n of letterShuffle(steps.slice(1,-1),letterRandom(total*131+steps.length))){
      if(Date.now()>until)break;
      const fewer=new Map(steps.filter(k=>k!==n).map(k=>[path[k-1],k]));
      if(wovenSolutionCount(rows,cols,fewer,6000)===1)steps.splice(steps.indexOf(n),1);
    }
  }
  return code.replace(/[^_]+$/,steps.join('-'));
}
// How far a wrong turn can be followed without breaking a rule: for the turn where that is the longest,
// the step whose number would settle it. Always the same for the same board.
function worstTurn(rows,cols,path,steps) {
  const total=path.length,near=path.map((_,i)=>letterNeighbors(i,rows,cols)),cellAt=new Map(steps.map(n=>[n,path[n-1]]));
  const numberAt=new Map(steps.map(n=>[path[n-1],n])),visited=new Uint8Array(total);
  const next=(cell,n)=>{const due=cellAt.get(n);return near[cell].filter(c=>!visited[c] && (due===undefined?!numberAt.has(c):c===due));};
  let budget=0,longest=0;
  function follow(cell,n,length){
    longest=Math.max(longest,length);
    if(--budget<0)return;
    // Squares with few ways left first: that is how a long wrong line stays alive.
    const ways=next(cell,n+1).map(c=>[near[c].filter(x=>!visited[x]).length,c]).sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
    for(const [,c] of ways){visited[c]=1;follow(c,n+1,length+1);visited[c]=0;if(budget<0)return;}
  }
  let worst={step:0,length:0};
  visited[path[0]]=1;
  for(let n=1;n<total;n++){
    for(const c of next(path[n-1],n+1))if(c!==path[n]){
      budget=300;longest=0;visited[c]=1;follow(c,n+1,1);visited[c]=0;
      if(longest>worst.length)worst={step:n+1,length:longest};
    }
    visited[path[n]]=1;
  }
  return worst;
}
// Squares that can no longer all be passed: cut off from the rest, or dead ends beside the last one.
function strandedSquares(board,route) {
  const {rows,cols,path}=board,total=path.length,seen=new Set(route),head=route.at(-1),goal=path.at(-1);
  const free=path.filter(c=>!seen.has(c)),near=c=>letterNeighbors(c,rows,cols).filter(x=>!seen.has(x));
  const alone=free.filter(c=>near(c).length+(adjacent(c,head,cols)?1:0)<(c===goal?1:2));
  if(alone.length)return alone;
  const parts=[],left=new Set(free);
  while(left.size){
    const part=[left.values().next().value];left.delete(part[0]);
    for(const c of part)for(const x of near(c))if(left.delete(x))part.push(x);
    parts.push(part);
  }
  return parts.length>1?parts.sort((a,b)=>a.length-b.length)[0]:[];
}
// v3: the sender's own finished stroke, "size_row_column_UDLR…_1-7-…" (written by the iPhone app).
function strokeBoard(code) {
  const match=typeof code==='string' && code.length<=400 && /^([4-8])_([0-7])_([0-7])_([UDLR]+)_(\d+(?:-\d+)*)$/.exec(code);
  if(!match)return null;
  const size=Number(match[1]),path=[],seen=new Set();let row=Number(match[2]),col=Number(match[3]);
  for(const move of ' '+match[4]){
    if(move==='U')row--;if(move==='D')row++;if(move==='L')col--;if(move==='R')col++;
    const cell=row*size+col;
    if(row<0 || col<0 || row>=size || col>=size || seen.has(cell))return null;
    seen.add(cell);path.push(cell);
  }
  const steps=match[5].split('-').map(Number);
  if(path.length!==size*size || steps[0]!==1 || steps.at(-1)!==path.length || steps.some((n,i)=>i>0 && n<=steps[i-1]))return null;
  return {rows:size,cols:size,path,clues:new Map(steps.map(n=>[path[n-1],n]))};
}
function letterBoard(rotation, count = 9, version = 1, difficulty, seed, stroke) {
  if(version===3)return strokeBoard(stroke);
  if(version===2 && difficulty!==undefined)return difficultyBoard(count,difficulty,seed);
  if(version === 2)return adaptiveBoard(rotation,count);
  const transform = index => {
    let r = Math.floor(index / 4), c = index % 4;
    for (let i = 0; i < rotation; i++) [r,c] = [c,3-r];
    return r * 4 + c;
  };
  const path = [0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12].map(transform);
  const clues = new Map([1,7,11,16].map(n=>[path[n-1],n]));
  return {path,clues,rows:4,cols:4};
}
function adjacent(a,b,cols=4) { return Math.abs(Math.floor(a/cols)-Math.floor(b/cols))+Math.abs(a%cols-b%cols)===1; }
function adaptiveBoard(variant,count) {
  const cols=Math.min(4,Math.max(2,Math.ceil(Math.sqrt(count+2)))), rows=Math.ceil((count+2)/cols);
  const path=[];
  for(let r=0;r<rows;r++)for(let j=0;j<cols;j++){
    let c=r%2?cols-1-j:j, rr=r;
    if(variant&1)c=cols-1-c;
    if(variant&2)rr=rows-1-r;
    path.push(rr*cols+c);
  }
  const clues=new Map([[path[0],1],[path.at(-1),path.length]]);
  for(let n=cols;n<path.length;n+=cols)clues.set(path[n-1],n);
  // Start with uniquely forced row segments; only remove clues after proving uniqueness.
  if(path.length<=64)for(const [cell,n] of [...clues]){
    if(n===1 || n===path.length)continue;
    clues.delete(cell);
    if(letterSolutionCount(rows,cols,clues)!==1)clues.set(cell,n);
  }
  return {rows,cols,path,clues};
}
function letterSolutionCount(rows,cols,clues) {
  const total=rows*cols, byStep=new Map([...clues].map(([cell,n])=>[n,cell]));
  const visited=new Uint8Array(total);let nodes=0,solutions=0;
  function walk(cell,n){
    if(++nodes>10000){solutions=2;return;}
    if(clues.has(cell) && clues.get(cell)!==n)return;
    if(n===total){solutions++;return;}
    const next=[...byStep.keys()].filter(k=>k>n).sort((a,b)=>a-b)[0],target=byStep.get(next);
    const distance=Math.abs(Math.floor(cell/cols)-Math.floor(target/cols))+Math.abs(cell%cols-target%cols);
    if(distance>next-n || (next-n-distance)%2)return;
    visited[cell]=1;
    for(const neighbor of [cell-1,cell+1,cell-cols,cell+cols]){
      if(solutions>=2)break;
      if(neighbor>=0 && neighbor<total && !visited[neighbor] && adjacent(cell,neighbor,cols))walk(neighbor,n+1);
    }
    visited[cell]=0;
  }
  walk(byStep.get(1),1);return solutions;
}
// Difficulty letters carry a seed; legacy v1/v2 letters retain their original boards.
function letterRandom(seed) {
  return () => { seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296; };
}
function letterShuffle(items,rnd) {
  for(let i=items.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
  return items;
}
function letterNeighbors(cell,rows,cols) {
  return [cell-cols,cell+1,cell+cols,cell-1].filter(n=>n>=0 && n<rows*cols && adjacent(cell,n,cols));
}
function wovenPath(rows,cols,rnd,fixedEndpoints=false) {
  if(!fixedEndpoints){
    let path=Array.from({length:rows*cols},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;return r*cols+(r%2?cols-1-c:c);});
    for(let turn=0;turn<path.length*path.length*4;turn++){
      if(rnd()<0.5)path.reverse();
      const candidates=letterNeighbors(path.at(-1),rows,cols).filter(cell=>cell!==path.at(-2));
      const cell=candidates[Math.floor(rnd()*candidates.length)],index=path.indexOf(cell);
      if(index>=0)path=path.slice(0,index+1).concat(path.slice(index+1).reverse());
    }
    return path;
  }
  const total=rows*cols, end=(rows-1)*cols, visited=new Uint8Array(total),path=[0];
  const neighbors=Array.from({length:total},(_,i)=>letterNeighbors(i,rows,cols));
  let budget=40000;visited[0]=1;
  function walk(cell){
    if(--budget<0)return false;
    if(path.length===total)return cell===end;
    const candidates=letterShuffle(neighbors[cell].filter(n=>!visited[n] && (n!==end || path.length===total-1)),rnd);
    // Prefer constrained cells; random ties produce winding, reproducible paths.
    candidates.sort((a,b)=>neighbors[a].filter(n=>!visited[n]).length-neighbors[b].filter(n=>!visited[n]).length);
    for(const n of candidates){
      visited[n]=1;path.push(n);
      if(walk(n))return true;
      path.pop();visited[n]=0;
      if(budget<0)break;
    }
    return false;
  }
  if(walk(0))return path;
  // Bounded deterministic fallback, subsequently checked by the same clue solver.
  return Array.from({length:total},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;return r*cols+(r%2?cols-1-c:c);});
}
function wovenSolutionCount(rows,cols,clues,budget=12000) {
  const total=rows*cols, neighbors=Array.from({length:total},(_,i)=>letterNeighbors(i,rows,cols));
  const byStep=new Map([...clues].map(([cell,n])=>[n,cell])),steps=[...byStep.keys()].sort((a,b)=>a-b);
  const visited=new Uint8Array(total),end=byStep.get(total);let found=0;
  function walk(cell,n){
    if(--budget<0){found=2;return;}
    if(n===total){found++;return;}
    const next=steps.find(k=>k>n),target=byStep.get(next);
    const d=Math.abs(Math.floor(cell/cols)-Math.floor(target/cols))+Math.abs(cell%cols-target%cols);
    if(d>next-n || (next-n-d)%2)return;
    for(let i=0;i<total;i++)if(!visited[i]){
      const degree=neighbors[i].filter(j=>!visited[j] || j===cell).length;
      if(degree===0 || (degree===1 && i!==end))return;
    }
    for(const neighbor of neighbors[cell]){
      if(found>=2)break;
      if(visited[neighbor] || (clues.has(neighbor) && clues.get(neighbor)!==n+1))continue;
      visited[neighbor]=1;walk(neighbor,n+1);visited[neighbor]=0;
    }
  }
  visited[byStep.get(1)]=1;walk(byStep.get(1),1);return found;
}
function difficultyBoard(count,difficulty,seed) {
  const cols=difficulty==='easy'?4:5, panelRows={easy:4,normal:6,hard:8}[difficulty];
  const capacity=cols*panelRows, panels=Math.ceil((count+2)/capacity),rnd=letterRandom(seed);
  const path=[],clues=new Map();
  for(let panel=0;panel<panels;panel++){
    const local=wovenPath(panelRows,cols,rnd,panels>1), localClues=new Map(local.map((cell,i)=>[cell,i+1]));
    // Numbered boundary rows separate long letters into independently unique sections.
    const protectedCell=cell=>cell===local[0] || cell===local.at(-1) || (panels>1 && (cell<cols || cell>=capacity-cols));
    for(const cell of letterShuffle(local.filter(cell=>!protectedCell(cell)),rnd)){
      const n=localClues.get(cell);localClues.delete(cell);
      if(wovenSolutionCount(panelRows,cols,localClues)!==1)localClues.set(cell,n);
    }
    const extra={easy:Math.ceil(capacity/4),normal:Math.ceil(capacity/12),hard:0}[difficulty];
    for(const cell of letterShuffle(local.filter(cell=>!localClues.has(cell)),rnd).slice(0,extra))localClues.set(cell,local.indexOf(cell)+1);
    const offset=panel*capacity;
    path.push(...local.map(cell=>cell+offset));
    for(const [cell,n] of localClues)clues.set(cell+offset,n+offset);
  }
  return {rows:panelRows*panels,cols,path,clues};
}

// ---------- interface ----------
const $ = id => document.getElementById(id);
// 日本語はそのまま。英語のとき（html lang="en"）だけ data-en* と tr(ja,en) で差し替える
const EN = document.documentElement.lang === 'en';
const tr = (ja, en) => EN ? en : ja;
if (EN) {
  for (const el of document.querySelectorAll('[data-en]')) el.textContent = el.dataset.en;
  for (const el of document.querySelectorAll('[data-en-html]')) el.innerHTML = el.dataset.enHtml;
  for (const el of document.querySelectorAll('[data-en-aria]')) el.setAttribute('aria-label', el.dataset.enAria);
  for (const el of document.querySelectorAll('[data-en-ph]')) el.placeholder = el.dataset.enPh;
  for (const el of document.querySelectorAll('[data-en-example]')) el.dataset.example = el.dataset.enExample;
  document.title = 'One-stroke letter | Hitofude';
  document.querySelector('meta[name="description"]')?.setAttribute('content','Wrap your words in a short one-stroke puzzle. A letter that opens without installing anything.');
}
// ?lang= で開いたときは、サイト内のリンク（手紙・サポート・プライバシー）にも引き継ぐ
(function(){let l='';try{l=(new URLSearchParams(location.search).get('lang')||'').toLowerCase()}catch(e){}
  if(l!=='en'&&l!=='ja')return;
  for(const a of document.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(h))continue;const u=new URL(h,location.href);u.searchParams.set('lang',l);a.href=u.href}})();
let letter = null, board = null, route = [], opened = false, previewing = false;
let pointer = null, previousPoint = null, revealTimer = null;
// Which hint was given for which turn, and the line before the last big step back.
let hintTurn = 0, hintStage = 0, asking = false, kept = null, keptTimer = null, keptAt = 0;
const random = new Uint32Array(1); crypto.getRandomValues(random);
const draftPuzzle = random[0] % 4;
let draftSeed = random[0];
const difficultyNames=EN?{easy:"Easy",normal:"Normal",hard:"Hard"}:{easy:"やさしい",normal:"ふつう",hard:"むずかしい"};
// Opened from a finished puzzle in the app: the letter travels on that very line.
const ownStroke=(()=>{const code=new URLSearchParams(location.search).get('stroke');return strokeBoard(code)?code:null;})();
const strokeLevels={};
const chosenLevel=()=>document.querySelector('[name="strokeLevel"]:checked')?.value || 'easy';
const strokeAt=level=>strokeLevels[level] ||= strokeForLevel(ownStroke,level);
// Whether a harder version exists is found by making it, away from the page so typing stays smooth.
// When it comes out as the very same board, the two choices become one.
function findHarder() {
  const done=code=>{ if(!strokeBoard(code))return; strokeLevels.hard ||= code; joinSameLevels(); };
  const here=()=>setTimeout(()=>done(strokeAt('hard')),50);
  try{
    const code=[strokeBoard,strokeForLevel,worstTurn,adjacent,letterNeighbors,letterShuffle,letterRandom,wovenSolutionCount].map(String).join('\n')+'\nonmessage=e=>postMessage(strokeForLevel(e.data,"hard"))';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'})),worker=new Worker(url),end=()=>{worker.terminate();URL.revokeObjectURL(url);};
    worker.onmessage=e=>{end();done(e.data);};
    worker.onerror=e=>{e.preventDefault();end();here();};
    worker.postMessage(ownStroke);
  }catch{here();}
}
function joinSameLevels() {
  if(strokeLevels.hard!==ownStroke)return;
  const hard=document.querySelector('[name="strokeLevel"][value="hard"]');
  if(hard.checked)document.querySelector('[name="strokeLevel"][value="same"]').checked=true;
  hard.disabled=true;hard.closest('label').hidden=true;
  $('sameLevelHelp').textContent=tr('あなたが解いた問題のまま。すでに最高難度の問題です。','Just as you solved it. It’s already as hard as it gets.');
  updateForm();
}
function draftValue(){
  const text=packText($("message").value);
  if(ownStroke){
    const line=$('linePhrase').value.trim(), level=chosenLevel(), stroke=strokeAt(level);
    // The short phrase only matters when the letter itself doesn't fit on the line.
    return {v:3,text,from:$("sender").value.trim(),puzzle:0,stroke,...(line && isLongLetter()?{line}:{}),level:level!=='same' && stroke===ownStroke?'same':level};
  }
  return {v:2,text,from:$("sender").value.trim(),puzzle:draftPuzzle,difficulty:$("difficulty").value,seed:draftSeed};}
const strokeSquares=ownStroke?strokeBoard(ownStroke).path.length:0;
const letterLength=()=>letterCharacters($('message').value.trim().replace(/\r?\n/g,' ')).length;
const isLongLetter=()=>!!ownStroke && letterLength()>lineCapacity(strokeSquares);
const status = text => { $('status').textContent = text; };
function updateForm() {
  const count = letterCharacters($('message').value).length;
  if(ownStroke){
    const limit=lineCapacity(strokeSquares),long=isLongLetter(),phrase=letterCharacters($('linePhrase').value.trim()).length;
    $('counter').textContent=tr(`${letterLength()}文字（線の上には${limit}文字まで）`,`${letterLength()} characters (up to ${limit} on the line)`);
    $('longLetter').hidden=!long;
    $('lineCounter').textContent=`${phrase}／${limit}`;
    $('linePhrase').setCustomValidity(long && phrase>limit?tr(`線にのせる言葉は、${limit}文字までにしてください。`,`Keep the words on the line to ${limit} characters.`):'');
    $('lineResult').textContent=long && $('message').value.trim()?lineCharacters({text:packText($('message').value),...(phrase && phrase<=limit?{line:$('linePhrase').value.trim()}:{})},strokeSquares).join(''):'';
    const drawn=strokeBoard(strokeAt(chosenLevel())),same=chosenLevel()!=='same' && strokeAt(chosenLevel())===ownStroke;
    $('strokeLevelNote').textContent=(!same?'':chosenLevel()==='hard'?tr('この問題は、これ以上むずかしくできません。同じ問題で届きます。','This one can’t be made harder. It will be sent as it is. '):tr('この問題には、もう十分に数字があります。同じ問題で届きます。','This one already has plenty of numbers. It will be sent as it is. '))+
      tr(`${drawn.rows}×${drawn.cols}マス・数字は${drawn.clues.size}個。答えはひとつです。`,`${drawn.rows}×${drawn.cols} squares, ${drawn.clues.size} numbers. There is one answer.`);
  }else $('counter').textContent = tr(`${count}文字`, `${count} ${count === 1 ? 'character' : 'characters'}`);
  $('message').setCustomValidity(!$('message').value.trim() ? tr('届けたい言葉を書いてください。','Please write your message.') : '');
  if($('message').value.trim()){try{encodeLetter(draftValue());}catch{$('message').setCustomValidity(tr('共有リンクに収まるよう、言葉を少し短くしてください。','Please shorten your message so it fits in the share link.'));}}
  $('sender').setCustomValidity([...$('sender').value].length > 20 ? tr('名前は20文字以内で書いてください。','Please keep your name to 20 characters or fewer.') : '');
  $('shareFallback').hidden = true;
  $('shareURL').value = '';
  status('');
}
function draft() {
  updateForm();
  if (!$('letterForm').reportValidity()) return null;
  const value = draftValue();
  if (!validLetter(value)) { status(tr('入力した文字を確認してください。','Please check what you typed.')); return null; }
  return value;
}
function focusTitle(id) { $(id).setAttribute('tabindex','-1'); $(id).focus({preventScroll:true}); }
function showComposer() {
  clearTimeout(revealTimer);
  $('compose').hidden = false; $('receive').hidden = true; $('invalid').hidden = true;
  $('letterBody').textContent = ''; $('signature').textContent = '';
  $('appLinks').hidden=true;
  letter = null; opened = false; pointer = null; previousPoint = null; forget();
  status(''); window.scrollTo(0,0); focusTitle('composeTitle');
}
function showLetter(value, preview = false) {
  clearTimeout(revealTimer); $('play').classList.remove('delivered');
  letter = value; board = letterBoard(value.puzzle,letterCharacters(value.text).length,value.v,value.difficulty,value.seed,value.stroke); route = []; opened = false; previewing = preview;
  pointer = null; previousPoint = null; hintTurn = 0; hintStage = 0; asking = false; forget();
  $('compose').hidden = true; $('receive').hidden = false; $('invalid').hidden = true;
  $('receiveIntro').hidden = false; $('previewBar').hidden = !preview; $('play').hidden = false; $('opened').hidden = true;
  $('letterBody').textContent = ''; $('signature').textContent = '';
  const levels={easy:tr('やさしめ','On the easy side'),hard:tr('じっくり考える難問','A tough one')};
  $('difficultyLabel').textContent=[tr(`${board.rows}×${board.cols}マス`,`${board.rows}×${board.cols} squares`),tr(`数字${board.clues.size}個`,`${board.clues.size} numbers`),
    value.difficulty?tr(`難易度：${difficultyNames[value.difficulty]}`,`Difficulty: ${difficultyNames[value.difficulty]}`):levels[value.level]].filter(Boolean).join(tr('・',' · '));
  $('fromLabel').textContent = value.from ? tr(`${value.from}さんから`, `From ${value.from}`) : tr('言葉を包んだ、小さな贈りもの', 'A small gift of words');
  $('board').replaceChildren();
  $('board').style.gridTemplateColumns=`repeat(${board.cols},1fr)`;
  $('board').style.gridTemplateRows=`repeat(${board.rows},minmax(0,1fr))`;
  $('board').style.setProperty('--cols',board.cols);
  $('board').style.aspectRatio=`${board.cols} / ${board.rows}`;
  $('board').setAttribute('aria-label',tr(`${board.rows}かける${board.cols}の一筆パズル`,`${board.rows} by ${board.cols} one-stroke puzzle`));
  document.querySelector('svg.route').setAttribute('viewBox',`0 0 ${board.cols*100} ${board.rows*100}`);
  for (let i = 0; i < board.path.length; i++) {
    const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'cell'; cell.dataset.cell = String(i);
    cell.addEventListener('click', event => { if (event.detail === 0) takeStep(i); });
    $('board').appendChild(cell);
  }
  redraw(); status(''); window.scrollTo(0,0); focusTitle('receiveTitle');
}
const linePoints = cells => cells.map(i=>`${i%board.cols*100+50},${Math.floor(i/board.cols)*100+50}`).join(' ');
function correctSquares() { let n=0; while(n<route.length && route[n]===board.path[n]) n++; return n; }
// After many squares are taken away, the whole line can be put back for 8 seconds.
function keep() {
  clearTimeout(keptTimer); kept=[...route]; keptAt=Date.now();
  keptTimer=setTimeout(()=>{forget();updateReset();},8000);
}
function forget() { clearTimeout(keptTimer); keptTimer=null; kept=null; }
function putBack() {
  // The second half of a double tap must not undo what the first one did.
  if(!kept || Date.now()-keptAt<350)return;
  route=kept; asking=false; forget(); redraw(tr('さっきの線に戻しました。','Your line is back.'));
}
function updateReset() {
  $('reset').disabled = !route.length && !kept;
  $('reset').textContent = kept ? tr('取り消す','Put it back') : tr('はじめから','Start over');
  $('reset').classList.toggle('restore',!!kept);
}
function closeAsk() { if(asking){asking=false;redraw();} }
function redraw(note) {
  const positions=new Map(route.map((cell,index)=>[cell,index+1]));
  for (let i = 0; i < board.path.length; i++) {
    const cell = $('board').children[i], order = positions.get(i) || 0, clue = board.clues.get(i);
    const endpoint = clue === 1 || clue === board.path.length;
    cell.textContent = clue || (order > 0 ? order : '');
    cell.classList.toggle('endpoint',!!endpoint);
    cell.classList.toggle('first',clue===1 && !route.length);
    cell.classList.toggle('visited',order > 0); cell.classList.remove('tip','stranded','turn','leaving');
    cell.setAttribute('aria-label',EN?`Row ${Math.floor(i/board.cols)+1}, column ${i%board.cols+1}, ${clue ? 'pass as step '+clue : 'blank'}${order ? ', visited as step '+order : ''}`:`${Math.floor(i/board.cols)+1}行${i%board.cols+1}列、${clue ? clue+'番目に通るマス' : '空白'}${order ? '、通過済み'+order+'番目' : ''}`);
  }
  $('thread').setAttribute('points',linePoints(route)); $('leavingThread').setAttribute('points','');
  $('rewindAsk').hidden = !asking; $('tools').hidden = asking;
  $('undo').disabled = !route.length; updateReset();
  const next = [...board.clues.values()].filter(n=>n>route.length).sort((a,b)=>a-b)[0];
  $('guidance').textContent = note || (route.length ? tr(`${route.length} / ${board.path.length}マス。次の「${next}」まで、あと${next-route.length}マス。`, `${route.length} / ${board.path.length} squares. ${next-route.length} more to “${next}”.`) : tr('「1」から、すべてのマスを一度ずつ。', 'From “1”, visit every square exactly once.'));
}
function takeStep(cell) {
  if (!letter || opened || $('receive').hidden || !Number.isInteger(cell) || cell < 0 || cell >= board.path.length) return;
  if (route.at(-1) === cell) return;
  if (asking) closeAsk();
  if (route.length > 1 && route.at(-2) === cell) { route.pop(); redraw(); return; }
  if (!route.length && board.clues.get(cell) !== 1) { redraw(tr('「1」のマスからはじめてみて。','Start from the “1” square.')); return; }
  if (route.length && (!adjacent(route.at(-1),cell,board.cols) || route.includes(cell))) return;
  const clue = board.clues.get(cell);
  if (clue && clue !== route.length+1) { redraw(tr(`「${clue}」のマスは、${clue}番目に通ります。`,`The “${clue}” square must be step ${clue}.`)); return; }
  const due = [...board.clues.values()].find(n=>n===route.length+1);
  if (!clue && due) { redraw(tr(`次は「${due}」のマスを通ろう。`,`Next, pass the “${due}” square.`)); return; }
  route.push(cell); forget();
  if (route.length === board.path.length) { reveal(false); return; }
  redraw();
}
function reveal(skipped) {
  if (!letter || opened) return;
  opened = true; pointer = null; previousPoint = null; asking = false; forget();
  $('receiveIntro').hidden = true;
  $('play').hidden = skipped;
  $('opened').hidden = true;
  $('opened').classList.toggle('animated',!skipped);
  $('unsealedThread').setAttribute('hidden','');
  $('openCaption').textContent = skipped ? tr('手紙を開きました', 'Letter opened') : tr('ひと筆、気持ちがつながりました。', 'One stroke, and the feelings connect.');
  $('letterBody').textContent = unpackText(letter.text);
  $('signature').textContent = letter.from ? tr(`${letter.from}より`, `— ${letter.from}`) : '';
  $('createOwn').textContent = previewing ? tr('編集に戻って、この一通を送る', 'Back to editing to send it') : tr('自分も一通つくる', 'Write my own letter');
  const characters = lineCharacters(letter,board.path.length);
  if (!skipped) {
    redraw(); $('play').classList.add('delivered');
    $('guidance').textContent = tr('ひと筆、気持ちがつながりました。', 'One stroke, and the feelings connect.');
    for (let step=0;step<route.length;step++) {
      const cell=$('board').children[route[step]];
      cell.disabled=true;cell.replaceChildren();
      const text=step===0?'1':step===route.length-1?String(route.length):characters[step-(route.length-1-characters.length)] || '';
      cell.setAttribute('aria-label',text || tr('線でつながるマス','Square on the line'));
      const span=document.createElement('span'); span.textContent=text;
      if(step>=route.length-1-characters.length && step<route.length-1) {
        span.className='revealedCharacter';span.style.animationDelay=`${(step-(route.length-1-characters.length))*Math.min(180,2400/characters.length)}ms`;
      }
      cell.appendChild(span);
    }
  }
  const finish=()=>{
    $('opened').hidden=false;focusTitle('openTitle');
    $('opened').scrollIntoView({block:skipped?'start':'nearest',behavior:skipped?'auto':'smooth'});
  };
  if(skipped || matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
  else revealTimer=setTimeout(finish,(characters.length-1)*Math.min(180,2400/characters.length)+700);
}
function pointerPoint(event) {
  const rect = $('board').getBoundingClientRect();
  const x = (event.clientX-rect.left)/rect.width, y = (event.clientY-rect.top)/rect.height;
  if (x<0 || y<0 || x>=1 || y>=1) { previousPoint = null; return; }
  const last = previousPoint || {x,y};
  // Interpolate coalesced samples so a fast stroke cannot jump over a square.
  const steps = Math.max(1,Math.ceil(Math.hypot((x-last.x)*board.cols,(y-last.y)*board.rows)*8));
  for (let i=0;i<=steps && !opened;i++) {
    const t=i/steps; takeStep(Math.floor((last.y+(y-last.y)*t)*board.rows)*board.cols+Math.floor((last.x+(x-last.x)*t)*board.cols));
  }
  previousPoint = {x,y};
}
$('board').addEventListener('pointerdown',event=>{
  if (pointer !== null || opened || (event.pointerType==='mouse' && event.button!==0)) return;
  event.preventDefault(); pointer=event.pointerId; previousPoint=null;
  $('board').setPointerCapture(event.pointerId); pointerPoint(event);
});
$('board').addEventListener('pointermove',event=>{
  if (pointer!==event.pointerId) return;
  event.preventDefault();
  for (const sample of event.getCoalescedEvents?.() || []) pointerPoint(sample);
  pointerPoint(event);
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) $('board').addEventListener(name,event=>{
  if(pointer===event.pointerId) { pointer=null; previousPoint=null; }
});
$('undo').onclick=()=>{route.pop();redraw();};
$('reset').onclick=()=>{
  if(kept){putBack();return;}
  if(!route.length)return;
  if(route.length>1)keep();
  route=[];redraw(kept?tr('はじめに戻しました。8秒間、取り消せます。','Back to the start. You can put it back for 8 seconds.'):undefined);
};
// A wrong line is never cut without asking: first what went wrong, then where, then an offer to go back.
$('hint').onclick=()=>{
  if(!letter || opened)return;
  const correct=correctSquares(), square=n=>$('board').children[n];
  if(correct===route.length){
    redraw(tr('枠のマスへ進んでみて。','Try the outlined square.'));
    square(board.path[correct]).classList.add('tip');
    return;
  }
  if(hintTurn!==correct){hintTurn=correct;hintStage=0;}
  hintStage=Math.min(3,hintStage+1);
  if(hintStage===1){
    const stranded=strandedSquares(board,route);
    redraw(stranded.length?tr('通れなくなったマスがあるよ。','Some squares can’t be passed any more.'):tr('このまま進むと、通れないマスが残りそう。','This way will leave some squares behind.'));
    for(const cell of stranded)square(cell).classList.add('stranded');
  }else if(hintStage===2){
    redraw(tr(`${correct}マス目の分かれ道を見直してみよう。`,`Look again at the turn on square ${correct}.`));
    square(route[correct-1]).classList.add('turn');
  }else{
    asking=true;redraw(tr(`${correct}マス目まで戻しますか？`,`Go back to square ${correct}?`));
    $('rewindText').textContent=tr(`点線の${route.length-correct}マスが消えます。あとで取り消せます。`,`The ${route.length-correct} dotted squares will go. You can put them back.`);
    $('thread').setAttribute('points',linePoints(route.slice(0,correct)));
    $('leavingThread').setAttribute('points',linePoints(route.slice(correct-1)));
    square(route[correct-1]).classList.add('turn');
    for(const cell of route.slice(correct))square(cell).classList.add('leaving');
  }
};
// The buttons below move up as the question goes away: a double tap must not press what slides in.
let quietUntil=0;
$('play').addEventListener('click',event=>{if(Date.now()<quietUntil){event.preventDefault();event.stopPropagation();}},true);
$('rewindYes').onclick=()=>{
  if(!asking || !letter || opened)return;
  quietUntil=Date.now()+400;
  const correct=correctSquares(); asking=false;
  if(correct<route.length){
    keep();route=route.slice(0,correct);
    redraw(tr(`${correct}マス目まで戻りました。8秒間、取り消せます。`,`Back to square ${correct}. You can put it back for 8 seconds.`));
  }else redraw();
};
$('rewindNo').onclick=()=>{quietUntil=Date.now()+400;closeAsk();};
$('skip').onclick=()=>reveal(true);
$('backToEdit').onclick=showComposer;
$('createOwn').onclick=()=>{
  if (!previewing) { history.replaceState(null,'',location.pathname+location.search); $('message').value=''; $('sender').value=''; $('linePhrase').value=''; updateForm(); syncTemplates(); templateNote(''); }
  showComposer();
};
for(const input of [$('linePhrase'),...document.querySelectorAll('[name="strokeLevel"]')])input.addEventListener('input',updateForm);
$('message').addEventListener('input',updateForm); $('sender').addEventListener('input',updateForm);
// A template only ever fills an empty field or replaces an example nobody touched. Words being written stay.
const examples=[...document.querySelectorAll('[data-example]')];
// On a small board the usual example runs past the line, so a shorter one is offered there. Written words are never shortened.
if(ownStroke)for(const b of examples)if(letterCharacters(b.dataset.example.replace(/\n/g,' ')).length>lineCapacity(strokeSquares))b.dataset.example=EN?b.dataset.enShort:b.dataset.short;
const untouched=()=>{const text=$('message').value;return !text.trim() || examples.some(b=>b.dataset.example===text);};
function syncTemplates() {
  const text=$('message').value;
  for(const b of examples)b.setAttribute('aria-pressed',String(b.dataset.example===text));
  $('freeWriting').setAttribute('aria-pressed',String(!!text.trim() && !untouched()));
}
function templateNote(text) { $('templateNote').textContent=text || ''; $('templateNote').hidden=!text; }
for (const button of examples) button.onclick=()=>{
  if (!untouched()) { templateNote(tr('書いた言葉は、そのまま残しています。例文を使うときは、いちど欄を空にしてください。','Your words are kept as they are. To use an example, clear the field first.')); return; }
  $('message').value=button.dataset.example; updateForm(); syncTemplates();
  templateNote(tr('例文です。自由に書きかえてください。','This is an example. Change it any way you like.'));
};
$('freeWriting').onclick=()=>{ if(untouched())$('message').value=''; templateNote(''); updateForm(); syncTemplates(); $('message').focus(); };
$('message').addEventListener('input',()=>{templateNote('');syncTemplates();});
$('difficulty').addEventListener('change',updateForm);
$('newPuzzle').onclick=()=>{const seed=new Uint32Array(1);crypto.getRandomValues(seed);draftSeed=seed[0];const value=draft();if(value)showLetter(value,true);};
$('preview').onclick=()=>{const value=draft();if(value)showLetter(value,true);};
$('letterForm').onsubmit=async event=>{
  event.preventDefault(); const value=draft(); if(!value)return;
  const link=new URL('letter.html',location.href); link.search='';link.hash=encodeLetter(value);
  const data={title:tr('あなたへ、一筆の手紙。','A one-stroke letter for you.'),text:tr('ひと筆、つないで開けてみて。解かずに読むこともできます。','Connect it in one stroke to open it. You can also read it without solving.'),url:link.href};
  if (typeof navigator.share==='function') {
    try { await navigator.share(data);status(tr('共有の操作が完了しました。','Shared.'));return; }
    catch(error){if(error?.name==='AbortError'){status(tr('共有を取りやめました。手紙は編集できます。','Sharing canceled. You can still edit your letter.'));return;}}
  }
  $('shareURL').value=link.href; $('shareFallback').hidden=false;
  $('shareFallback').scrollIntoView({block:'nearest'});status(tr('リンクをコピーして、いつものメッセージで送れます。','Copy the link and send it in any messaging app.'));
};
$('copyLink').onclick=async()=>{
  try { await navigator.clipboard.writeText($('shareURL').value);status(tr('リンクをコピーしました。','Link copied.')); }
  catch { $('shareURL').focus();$('shareURL').select();status(tr('自動コピーができませんでした。リンクを選択してコピーしてください。','Couldn’t copy automatically. Select the link and copy it.')); }
};
function updateAppLinks(value) {
  const inApp=new URLSearchParams(location.search).get('inApp')==='1';
  $('appLinks').hidden=!value || inApp;
  if(!value)return;
  $('openApp').href='hitofude://letter'+encodeLetter(value);
  const config=window.HITOFUDE_INSTALL || {};
  const store=/^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/[^?#]*id[0-9]+(?:[?#].*)?$/.test(config.appStoreURL || '') ? config.appStoreURL : null;
  const beta=/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+$/.test(config.testFlightURL || '') ? config.testFlightURL : null;
  $('installApp').hidden=!(store || beta);
  if(store || beta){
    $('installApp').href=store || beta;
    $('installApp').textContent=store?tr('App Storeで入手','Get it on the App Store'):tr('TestFlightで試す','Try it on TestFlight');
    $('installHelp').textContent=tr('インストール後は、この手紙のリンクをもう一度開いてください。','After installing, open this letter’s link again.');
  }
}
function loadHash() {
  clearTimeout(revealTimer);
  updateAppLinks(decodeLetter(location.hash));
  if (!location.hash) { showComposer(); return; }
  const value=decodeLetter(location.hash);
  if(value)showLetter(value);
  else { $('compose').hidden=true;$('receive').hidden=true;$('invalid').hidden=false;$('letterBody').textContent='';letter=null;status('');focusTitle('invalidTitle'); }
}
window.addEventListener('hashchange',loadHash);
window.addEventListener('pageshow',()=>{pointer=null;previousPoint=null;});
if(ownStroke){
  // The board is already decided, so the difficulty and "another puzzle" are not asked.
  for(const element of [document.querySelector('label[for="difficulty"]'),$('difficulty'),$('difficultyHelp'),$('newPuzzle'),$('messageHelp')])element.hidden=true;
  $('ownStroke').hidden=false;$('strokeLevels').hidden=false;findHarder();
  const drawn=strokeBoard(ownStroke),line=$('ownStrokeLine');
  line.parentNode.setAttribute('viewBox',`0 0 ${drawn.cols*100} ${drawn.rows*100}`);
  line.setAttribute('points',drawn.path.map(i=>`${i%drawn.cols*100+50},${Math.floor(i/drawn.cols)*100+50}`).join(' '));
}
updateForm();loadHash();
