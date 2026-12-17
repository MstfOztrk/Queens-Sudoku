(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.SudokuStorage=api})(globalThis,()=>{
 const KEY='logic-games.sudoku.v1',WALLET='logic-games.wallet.v1';
 const defaults=()=>({version:1,settings:{language:'tr',sound:true,vibration:true,autoNotes:true,autoCheck:true},game:null,records:[],reserveCursor:[0,0,0,0,0],seen:[],level:0,owned:['default'],theme:'default'});
 function load(storage){try{const raw=storage.getItem(KEY);if(!raw)return defaults();const a=JSON.parse(raw);if(a.version!==1)return defaults();const d=defaults();return {...d,...a,settings:{...d.settings,...a.settings}}}catch{return defaults()}}
 function save(storage,a){try{storage.setItem(KEY,JSON.stringify(a));return true}catch{return false}}
 function wallet(storage){try{const w=JSON.parse(storage.getItem(WALLET));return w?.version===1&&Number.isFinite(w.coins)&&Array.isArray(w.transactions)?w:{version:1,coins:0,transactions:[]}}catch{return {version:1,coins:0,transactions:[]}}}
 function transact(storage,id,amount){const w=wallet(storage);if(w.transactions.includes(id))return w;if(w.coins+amount<0)return null;w.coins+=amount;w.transactions.push(id);storage.setItem(WALLET,JSON.stringify(w));return w}
 function reserve(a,stock,tier,E){let cursor=a.reserveCursor[tier]||0;while(cursor<stock[tier].length){const p=stock[tier][cursor++];a.reserveCursor[tier]=cursor;if(!a.seen.includes(p.key)){a.seen.push(p.key);return p}}return null}
 return {KEY,WALLET,defaults,load,save,wallet,transact,reserve};
});
