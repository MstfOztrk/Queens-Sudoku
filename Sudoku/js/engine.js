(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.SudokuEngine=api})(globalThis,()=>{
 'use strict';
 const FULL=511,bit=n=>1<<(n-1),digits=m=>Array.from({length:9},(_,i)=>i+1).filter(n=>m&bit(n));
 const rows=Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>r*9+c));
 const cols=rows.map((_,c)=>rows.map(r=>r[c]));
 const boxes=rows.map((_,b)=>Array.from({length:9},(_,k)=>(Math.floor(b/3)*3+Math.floor(k/3))*9+(b%3)*3+k%3));
 const units=[...rows,...cols,...boxes];
 const peers=rows.flat().map(i=>[...new Set(units.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
 const candidates=(grid,i)=>grid[i]?0:peers[i].reduce((m,j)=>grid[j]?m&~bit(grid[j]):m,FULL);
 function valid(g){return Array.isArray(g)&&g.length===81&&g.every(n=>Number.isInteger(n)&&n>=0&&n<=9)&&units.every(u=>{const a=u.map(i=>g[i]).filter(Boolean);return new Set(a).size===a.length})}
 function solve(input,{limit=2,deadline=Infinity,random=false}={}){
  if(!valid(input))return {count:0,solution:null,depth:0,nodes:0};
  const g=input.slice();let count=0,solution=null,depth=0,nodes=0;
  function visit(d){if(performance.now()>deadline)throw new Error('TIMEOUT');if(count>=limit)return;nodes++;
   let i=-1,opts=null;for(let j=0;j<81;j++)if(!g[j]){const ns=digits(candidates(g,j));if(!ns.length)return;if(!opts||ns.length<opts.length){i=j;opts=ns;if(ns.length===1)break}}
   if(i<0){count++;solution=g.slice();depth=Math.max(depth,d);return}
   if(random)shuffle(opts);for(const n of opts){g[i]=n;visit(d+(opts.length>1?1:0));if(count>=limit)break}g[i]=0;
  }visit(0);return {count,solution,depth,nodes};
 }
 function shuffle(a,rng=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 // A technique ladder: naked singles, hidden singles, locked candidates / pairs,
 // one inference branch, multiple inference branches. Clue count is not a tier input.
 function rate(input,deadline=Infinity){
  if(!valid(input))throw new Error('INVALID');
  const g=input.slice(),m=g.map((_,i)=>candidates(g,i));let tier=0,steps=0,eliminations=0;
  const techniques={naked:0,hidden:0,locked:0,pairs:0};
  const place=(i,n,type)=>{g[i]=n;m[i]=0;for(const j of peers[i])m[j]&=~bit(n);techniques[type]++;steps++};
  while(g.includes(0)){
   if(performance.now()>deadline)throw new Error('TIMEOUT');
   let moved=false;
   for(let i=0;i<81;i++)if(!g[i]&&digits(m[i]).length===1){place(i,digits(m[i])[0],'naked');moved=true;break}if(moved)continue;
   for(const u of units){for(let n=1;n<=9;n++){const a=u.filter(i=>!g[i]&&(m[i]&bit(n)));if(a.length===1){place(a[0],n,'hidden');tier=Math.max(tier,1);moved=true;break}}if(moved)break}if(moved)continue;
   for(const u of units){for(let n=1;n<=9;n++){const a=u.filter(i=>!g[i]&&(m[i]&bit(n)));if(a.length<2)continue;for(const v of units){if(v===u||!a.every(i=>v.includes(i)))continue;for(const j of v)if(!u.includes(j)&&(m[j]&bit(n))){m[j]&=~bit(n);eliminations++;techniques.locked++;moved=true}}} }if(moved){tier=Math.max(tier,2);continue}
   for(const u of units){for(const i of u){if(g[i]||digits(m[i]).length!==2)continue;const pair=u.filter(j=>!g[j]&&m[j]===m[i]);if(pair.length!==2)continue;for(const j of u)if(!pair.includes(j)&&(m[j]&m[i])){m[j]&=~m[i];eliminations++;techniques.pairs++;moved=true}}}if(moved){tier=Math.max(tier,2);continue}
   break;
  }
  let depth=0,nodes=0;if(g.includes(0)){const s=solve(g,{limit:1,deadline});if(!s.count)throw new Error('INVALID');depth=s.depth;nodes=s.nodes;tier=depth<=1?3:4}
  return {tier,score:steps+eliminations*4+depth*100,steps,eliminations,depth,nodes,techniques};
 }
 function generate(tier,{budget=600,seen=[]}={}){
  const deadline=performance.now()+budget,used=new Set(seen);
  try{while(performance.now()<deadline){const solution=solve(Array(81).fill(0),{limit:1,deadline,random:true}).solution,grid=solution.slice();
   for(const i of shuffle(Array.from({length:81},(_,i)=>i))){const n=grid[i];grid[i]=0;if(solve(grid,{deadline}).count!==1)grid[i]=n;
    const clues=grid.filter(Boolean).length;if(clues<=44&&clues%2===0){const rating=rate(grid,deadline),key=grid.join('');if(rating.tier===tier&&!used.has(key))return {grid:grid.slice(),solution,rating,key,source:'generated'}}
   }
  }}catch(e){if(e.message!=='TIMEOUT')throw e}return null;
 }
 function transform(p,seed){let x=seed+1;const rng=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  const ds=shuffle([1,2,3,4,5,6,7,8,9],rng),bands=shuffle([0,1,2],rng),stacks=shuffle([0,1,2],rng);
  const rs=bands.flatMap(b=>shuffle([0,1,2],rng).map(r=>3*b+r)),cs=stacks.flatMap(b=>shuffle([0,1,2],rng).map(c=>3*b+c));
  const map=a=>rs.flatMap(r=>cs.map(c=>a[r*9+c]?ds[a[r*9+c]-1]:0));const grid=map(p.grid);return {...p,grid,solution:map(p.solution),key:grid.join(''),source:'reserve'};
 }
 return {rows,cols,boxes,units,peers,candidates,digits,valid,solve,rate,generate,transform};
});
