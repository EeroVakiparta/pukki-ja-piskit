import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
const v = await createServer({ root:'D:/gitrepoja/pukki-ja-piskit', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts');const {World}=await v.ssrLoadModule('/src/game/world.ts');const {Bot}=await v.ssrLoadModule('/src/game/bot.ts');const {fullWardrobe}=await v.ssrLoadModule('/src/game/santa.ts');
const [,,N,sk]=process.argv;const reach=Array(26).fill(0),worn=Array(25).fill(0);let gifts=0,time=0;
for(let r=0;r<+N;r++){const wear=fullWardrobe();let i=0;for(;i<25;i++){const w=new World(LEVELS[i],{wearing:wear,onGift:()=>gifts++}),b=new Bot(+sk);
 while(w.phase!=='done'&&w.phase!=='lost'&&w.time<240){const c=b.think(w,1/60);w.update(c,1/120);c.jumpPressed=false;c.usePressed=false;w.update(c,1/120);}
 time+=w.time;if(w.phase!=='done')break;reach[i+1]++;worn[i]+=Object.values(wear).filter(Boolean).length;}}
console.log(`skill ${sk}, ${N} runs: finished ${reach[25]}; survivors after each country ${[5,10,15,20,25].map(k=>reach[k])}; gifts ${(gifts/N).toFixed(0)}/${LEVELS.reduce((a,l)=>a+l.gifts,0)}; time ${(time/N/60).toFixed(1)} min`);
console.log('  survivors',reach.slice(1).join(' '));console.log('  avg clothes left',worn.map((x,i)=>reach[i+1]?(x/reach[i+1]).toFixed(1):'-').join(' '));
await v.close();
