importScripts('engine.js');
onmessage=e=>{try{postMessage({puzzle:SudokuEngine.generate(e.data.tier,e.data)})}catch(error){postMessage({error:error.message})}};
