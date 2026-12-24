const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1560,height:820}});
const all=['usa','finland','switzerland','japan','vietnam'].flatMap(c=>[1,2,3,4,5].map(i=>`${c}-${i}`));
let k=0;for(const g of [all.slice(1,5),all.slice(5,8),all.slice(8,11),all.slice(11,14),all.slice(14,17),all.slice(17,20),all.slice(20,23),all.slice(23,25)]){
await p.setContent('<body style="margin:0;background:#222;display:flex;gap:8px;align-items:flex-start">'+g.map(i=>`<img src="data:image/png;base64,${fs.readFileSync(`ov-${i}.png`).toString('base64')}">`).join(''));
await p.waitForTimeout(200);await p.screenshot({path:`s2-${k++}.png`});}
await b.close()})()
