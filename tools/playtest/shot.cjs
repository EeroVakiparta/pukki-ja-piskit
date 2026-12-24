// node shot.cjs id,id... : full house pictures stitched from camera strips
const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
const fs=require('fs'); const S='C:/Users/vakip/AppData/Local/Temp/claude/s/322572156757/scratchpad/lv';
(async()=>{ const b=await chromium.launch(); 
 for(const id of process.argv[2].split(',')){
  const p=await b.newPage({viewport:{width:400,height:700}});
  await p.goto(`http://localhost:5230/?level=${id}&debug=1&god=1`);
  await p.waitForFunction(()=>window.__game&&window.__game.phase==='play');
  const dim=await p.evaluate(()=>{const g=window.__engine;const H=g.world.house;return {w:H.w*64,h:H.h*64}});
  const sc=0.5; const vw=288, vh=Math.round((dim.h+80)*sc);
  await p.setViewportSize({width:vw,height:Math.max(vh,460)}); await p.waitForTimeout(400);
  const n=Math.ceil(dim.w/576), parts=[];
  for(let i=0;i<n;i++){
   await p.evaluate((i)=>{const v=window.__engine.view; window.__engine.flags.debug=false; if(!window.N) v.drawNight=()=>{}; v.updateCamera=function(s){this.scale=s.w/576;this.cx=i*576;this.cy=-70}; window.__engine.paused=false; const e=window.__engine; e.draw=()=>{v.updateCamera(e.screen);v.draw(e.screen,false)};},i);
   await p.waitForTimeout(120);
   parts.push((await p.screenshot()).toString('base64'));
  }
  const q=await b.newPage({viewport:{width:Math.round(dim.w*sc),height:vh}});
  await q.setContent(`<body style="margin:0;background:#000;overflow:hidden"><div style="display:flex;width:${n*vw}px">${parts.map(x=>`<img width=${vw} src="data:image/png;base64,${x}">`).join('')}</div>`);
  await q.waitForTimeout(100); await q.screenshot({path:`${S}/ov-${id}.png`}); await q.close(); await p.close();
 } await b.close(); })();
