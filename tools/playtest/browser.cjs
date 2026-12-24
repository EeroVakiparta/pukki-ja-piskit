const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
(async()=>{const b=await chromium.launch();
await Promise.all([0.15,0.4,0.9].map(async s=>{const p=await b.newPage();p.setDefaultTimeout(580000);await p.goto(`http://localhost:5230/?sim=60&skill=${s}`);await p.waitForSelector('#report',{timeout:580000,state:'attached'});console.log(await p.textContent('#report')+'\n');await p.close();}));
await b.close()})()
