const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1700,height:800}});
for(const c of (process.argv[2]||'usa,finland,switzerland,japan,vietnam').split(',')){
await p.setContent('<body style="margin:0;background:#222;display:flex;gap:8px;align-items:flex-start">'+[1,2,3,4,5].map(i=>`<img style="height:${c}" src="data:image/png;base64,${fs.readFileSync(`ov-${c}-${i}.png`).toString('base64')}">`.replace(`height:${c}`,'zoom:.62')).join(''));
await p.waitForTimeout(200);const h=await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]);await p.screenshot({path:`sheet-${c}.png`,fullPage:true});console.log(c,h)}
await b.close()})()
