import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
const v = await createServer({ root:'D:/gitrepoja/pukki-ja-piskit', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts');const n={};
for(const l of LEVELS){const c={};for(const d of l.dogs){const k=d.breed;c[k]=(c[k]||0)+1}for(const k in c)n[k]=(n[k]||0)+1;
console.log(`${l.id}|${l.name}|${l.grid[0].length}x${l.grid.length}|${l.gifts}|${Object.entries(c).map(([k,x])=>(x>1?x+' ':'')+k).join(', ')}|${l.pickups.map(p=>p.kind).join(',')}`)}console.log(n);await v.close();
