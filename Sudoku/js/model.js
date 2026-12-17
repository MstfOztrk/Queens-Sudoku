(function(root,factory){const api=factory(typeof module==='object'?require('./engine.js'):root.SudokuEngine);if(typeof module==='object')module.exports=api;else root.SudokuModel=api})(globalThis,E=>{
 'use strict';
 const clone=o=>JSON.parse(JSON.stringify(o));
 function create(p,tier,level){return {id:globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random(),grid:p.grid.slice(),givens:p.grid.slice(),solution:p.solution.slice(),rating:p.rating,tier,level,notes:Array.from({length:81},()=>[]),history:[],selected:-1,noteMode:false,elapsed:0,score:0,credited:[],started:Date.now(),status:'active',errors:0,hints:0,undos:0,correct:0,wrong:0}}
 function snapshot(g){return clone({grid:g.grid,notes:g.notes})}
 function move(g,i,n,{autoNotes=true}={}){
  if(g.status!=='active'||i<0||i>80||g.givens[i]||!Number.isInteger(n)||n<0||n>9)return {changed:false};
  if(g.noteMode&&n){if(g.grid[i])return {changed:false};g.history.push(snapshot(g));const a=g.notes[i];a.includes(n)?a.splice(a.indexOf(n),1):a.push(n);return {changed:true,note:true}}
  if(g.grid[i]===n&&(!g.notes[i].length||n))return {changed:false};
  const allowed=E.digits(E.candidates(g.grid.map((v,j)=>j===i?0:v),i));
  const conflict=n&&!allowed.includes(n);
  // Proof board contains givens and established deductions only; a wrong but
  // locally legal guess cannot manufacture a rewarded single in a peer cell.
  g.proven??=g.givens.slice();
  const proofOptions=g.proven[i]?[]:E.digits(E.candidates(g.proven,i));
  const forced=n&&!conflict&&proofOptions.length===1&&proofOptions[0]===n;
  g.history.push(snapshot(g));g.grid[i]=n;g.notes[i]=[];
  if(n&&autoNotes)for(const j of E.peers[i])g.notes[j]=g.notes[j].filter(v=>v!==n);
  // Reward only deductions established by the visible board. Other points settle at
  // victory. Neither score nor animations consult the hidden solution on entry.
  if(n){if(n===g.solution[i])g.correct++;else{g.errors++;g.wrong++}}
  let points=0;if(forced&&!g.credited.includes(i)){g.proven[i]=n;g.credited.push(i);points=10*(g.tier+1);g.score+=points}
  return {changed:true,conflict,points,forced,complete:!g.grid.includes(0)&&E.valid(g.grid)};
 }
 function undo(g){if(g.status!=='active'||!g.history.length)return false;const s=g.history.pop();g.grid=s.grid;g.notes=s.notes;g.undos++;return true}
 function hint(g){if(g.status!=='active')return null;let i=g.selected;if(i<0||g.givens[i]||g.grid[i]===g.solution[i])i=g.grid.findIndex((n,j)=>n!==g.solution[j]);if(i<0)return null;
  const mode=g.noteMode;g.noteMode=false;const result=move(g,i,g.solution[i]);g.noteMode=mode;g.hints++;return {i,...result};}
 function finish(g){if(g.status!=='active'||g.grid.includes(0)||!E.valid(g.grid))return 0;g.status='won';g.score+=(81-g.givens.filter(Boolean).length-g.credited.length)*10*(g.tier+1);g.finished=Date.now();g.reward=Math.max(10,25*(g.tier+1)-g.hints*5);return g.reward}
 function summary(g){const {id,tier,level,elapsed,score,status,errors,hints,undos,correct,wrong,started}=g;return {id,tier,level,elapsed,score,status,errors:status==='active'?0:errors,hints,undos,correct:status==='active'?0:correct,wrong:status==='active'?0:wrong,started}}
 function stats(records,tier=null){const a=records.filter(r=>tier===null||r.tier===tier),wins=a.filter(r=>r.status==='won'),sum=k=>a.reduce((s,r)=>s+(r[k]||0),0);return {started:a.length,won:wins.length,abandoned:a.filter(r=>r.status==='abandoned').length,rate:a.length?Math.round(wins.length/a.length*100):0,best:wins.length?Math.min(...wins.map(r=>r.elapsed)):null,average:wins.length?wins.reduce((s,r)=>s+r.elapsed,0)/wins.length:null,total:sum('elapsed'),errors:sum('errors'),hints:sum('hints'),undos:sum('undos'),correct:sum('correct'),wrong:sum('wrong'),recent:a.slice(-10).reverse()}}
 return {create,move,undo,hint,finish,summary,stats,clone};
});
