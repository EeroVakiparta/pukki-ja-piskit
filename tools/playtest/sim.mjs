// node sim.mjs runs skills(comma) [filter]
import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
const v = await createServer({ root:'D:/gitrepoja/pukki-ja-piskit', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts');
const {simulate}=await v.ssrLoadModule('/src/game/sim.ts');
const [,,runs,skills,filt]=process.argv;
const Ls=LEVELS.filter(l=>!filt||l.id.match(filt));
for(const l of Ls){ let o=l.id.padEnd(14);
 for(const s of skills.split(',')){const r=simulate(l,+runs,+s);o+=` | s${s} win ${String(Math.round(100*r.won/runs)).padStart(3)}% ${r.stuck?'STUCK'+r.stuck+' ':''}t${r.seconds.toFixed(0).padStart(3)} pcs ${r.piecesLost.toFixed(1)} lat ${r.latches.toFixed(1)} ds${r.dogStuck}`}
 console.log(o);}
await v.close();
