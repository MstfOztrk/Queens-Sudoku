const fs=require('node:fs'),path=require('node:path'),E=require('../js/engine.js');
const pools=[[],[],[],[],[]],keys=new Set(),deadline=performance.now()+180000;
while(pools.some(a=>a.length<8)&&performance.now()<deadline){
 const end=performance.now()+800;try{
 const solution=E.solve(Array(81).fill(0),{limit:1,random:true,deadline:end}).solution,grid=solution.slice();
 for(const i of Array.from({length:81},(_,i)=>i).sort(()=>Math.random()-.5)){const n=grid[i];grid[i]=0;if(E.solve(grid,{deadline:end}).count!==1){grid[i]=n;continue}if(grid.filter(Boolean).length>44)continue;
 const rating=E.rate(grid,end),key=grid.join(''),tier=rating.tier;if(pools[tier].length<8&&!keys.has(key)){keys.add(key);pools[tier].push({grid:grid.slice(),solution:solution.slice(),rating,key});process.stdout.write(`${tier}:${pools[tier].length} `)}
 }
 }catch(e){if(e.message!=='TIMEOUT')throw e}
}
if(pools.some(a=>!a.length))throw Error('Missing tier: '+pools.map(a=>a.length));
const stock=pools.map(a=>a.flatMap((p,i)=>Array.from({length:24},(_,j)=>{const q=E.transform(p,i*24+j);q.rating=E.rate(q.grid);if(q.rating.tier!==p.rating.tier)return null;if(E.solve(q.grid).count!==1)throw Error('Non-unique');return q})).filter(Boolean));
fs.writeFileSync(path.join(__dirname,'../js/stock.js'),'globalThis.SudokuStock='+JSON.stringify(stock)+';\n');console.log('\nStock:',stock.map(a=>a.length));
