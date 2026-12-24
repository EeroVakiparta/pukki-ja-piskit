import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
const v = await createServer({ root:'D:/gitrepoja/pukki-ja-piskit', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts');const {World}=await v.ssrLoadModule('/src/game/world.ts');const {Bot}=await v.ssrLoadModule('/src/game/bot.ts');
const L=LEVELS.find(l=>l.id===process.argv[2]);
for(let r=0;r<+(process.argv[4]||2);r++){const w=new World(L,{}),b=new Bot(+process.argv[3]);const st=new Map();let bites=0;console.log('--- run',r);
while(w.phase!=='done'&&w.phase!=='lost'&&w.time<100){const c=b.think(w,1/60);const j=c.jumpPressed;w.update(c,1/120);c.jumpPressed=false;c.usePressed=false;w.update(c,1/120);
 const P=`${w.time.toFixed(2)} S(${(w.santa.x/64).toFixed(1)},${(w.santa.y/64).toFixed(1)}) z${w.santa.z.toFixed(0)}`;
 if(j)console.log(P,'jump');
 for(const d of w.dogs){if(st.get(d)!==d.state&&['alert','windup','lunge','recover','latched','trophy','tumble','search'].includes(d.state))console.log(P,d.def.breed,d.id,d.state,`d=${(Math.hypot(d.x-w.santa.x,d.y-w.santa.y)/64).toFixed(1)}`);st.set(d,d.state);}
 if(w.bites>bites){bites=w.bites;console.log(P,'*** BITE')}
}console.log(w.time.toFixed(1),w.phase)}await v.close();
