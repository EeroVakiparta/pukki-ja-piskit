// node shot.cjs id,id... outDir : every storey of a house, stitched from camera strips (dev server on port 5230)
const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
(async()=>{ const b=await chromium.launch(), out=process.argv[3];
 for(const id of process.argv[2].split(',')){
  const p=await b.newPage({viewport:{width:288,height:460}});
  p.on('pageerror',e=>console.log(id,'page error',e.message));
  await p.goto(`http://localhost:5230/?level=${id}&debug=1&god=1`);
  await p.waitForFunction(()=>window.__game&&window.__game.phase==='play');
  const st=await p.evaluate(()=>{const e=window.__engine,v=e.view;v.drawNight=()=>{};e.paused=true;e.flags.debug=false;e.draw=()=>{v.scale=e.screen.w/576;v.cx=(window.N||0)*576;v.cy=-70;v.shown=e.world.storey;v.draw(e.screen,false)};return e.world.floors.map(f=>({w:f.house.w*64,h:f.house.h*64}))});
  const cols=[];
  for(let s=0;s<st.length;s++){const h=Math.round((st[s].h+80)*.5),n=Math.ceil(st[s].w/576);
   await p.setViewportSize({width:288,height:Math.max(h,620)});
   await p.evaluate(s=>{const w=window.__engine.world;w.storey=s;w.house.refresh()},s);await p.waitForTimeout(350);const parts=[];
   for(let i=0;i<n;i++){await p.evaluate(i=>{window.N=i},i);await p.waitForTimeout(120);parts.push((await p.screenshot()).toString('base64'))}
   cols.push({w:Math.round(st[s].w*.5),h,parts});}
  const W=cols.reduce((a,c)=>a+c.w+12,0),H=Math.max(...cols.map(c=>c.h));
  const q=await b.newPage({viewport:{width:W,height:H}});
  await q.setContent(`<body style="margin:0;background:#333;display:flex;gap:12px;align-items:flex-start">${cols.map(c=>`<div style="width:${c.w}px;height:${c.h}px;overflow:hidden;flex:none"><div style="display:flex;width:${c.parts.length*288}px">${c.parts.map(x=>`<img width=288 src="data:image/png;base64,${x}">`).join('')}</div></div>`).join('')}`);
  await q.waitForTimeout(150); await q.screenshot({path:`${out}/st-${id}.png`}); console.log(id,W,H); await q.close(); await p.close();
 } await b.close(); })();
