const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
(async()=>{const b=await chromium.launch();const all=['usa','finland','switzerland','japan','vietnam'].flatMap(c=>[1,2,3,4,5].map(i=>`${c}-${i}`));const errs=[];
const sh=[];for(const id of all){const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(id+e));p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(id+': '+m.text())});
await p.goto(`http://localhost:5230/?level=${id}&bot=1&god=1`);await p.waitForFunction(()=>window.__game&&window.__game.giftsPlaced>=1,null,{timeout:60000});await p.waitForTimeout(300);sh.push((await p.screenshot()).toString('base64'));await p.close();}
const q=await b.newPage({viewport:{width:1560,height:680}});for(let k=0;k<5;k++){await q.setContent('<body style="margin:0;display:flex;gap:4px;background:#000">'+sh.slice(k*5,k*5+5).map(x=>`<img height=670 src="data:image/png;base64,${x}">`).join(''));await q.waitForTimeout(200);await q.screenshot({path:`C:/Users/vakip/AppData/Local/Temp/claude/s/322572156757/scratchpad/lv/real-${k}.png`});}
console.log([...new Set(errs)].slice(0,20));await b.close()})()
