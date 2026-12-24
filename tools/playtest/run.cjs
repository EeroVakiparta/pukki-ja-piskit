const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
(async()=>{const b=await chromium.launch();await Promise.all([1,2,3].map(async n=>{const p=await b.newPage({viewport:{width:390,height:844}});const er=[];p.on('pageerror',e=>er.push(''+e));await p.goto('http://localhost:5230/?bot=1&speed=4');await p.waitForTimeout(800);await p.keyboard.press('Enter');
const t0=Date.now();let g,last;while(Date.now()-t0<500000){await p.waitForTimeout(500);g=await p.evaluate(()=>window.__game);if(g.levelId)last=g;if(g.screen==='country')await p.keyboard.press('Enter');if(g.screen==='gameover'||g.screen==='win')break;}
console.log(n,g.screen,last.levelId,'gifts',g.total,Math.round((Date.now()-t0)/1000)+'s',er);await p.close()}));await b.close()})()
