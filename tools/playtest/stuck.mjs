import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
const v = await createServer({ root:'D:/gitrepoja/pukki-ja-piskit', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts');const {World}=await v.ssrLoadModule('/src/game/world.ts');const {Bot}=await v.ssrLoadModule('/src/game/bot.ts');
for(const id of process.argv[2].split(',')){const L=LEVELS.find(l=>l.id===id);
for(let r=0;r<100;r++){const w=new World(L,{god:true}),b=new Bot([.15,.4,.9][r%3]);const st=new Map();
while(w.phase!=='done'&&w.phase!=='lost'&&w.time<100){const c=b.think(w,1/60);w.update(c,1/120);c.jumpPressed=false;c.usePressed=false;w.update(c,1/120);
 for(const d of w.dogs){const p=st.get(d)??{x:d.x,y:d.y,t:0};const dist=Math.hypot(d.x-w.santa.x,d.y-w.santa.y);const want=['trophy','return','fetch'].includes(d.state)&&!(d.state==='trophy'&&!d.goal)||(d.state==='chase'&&dist>130&&d.rest<=0);
 if(!want||Math.hypot(d.x-p.x,d.y-p.y)>14){p.x=d.x;p.y=d.y;p.t=0}else if((p.t+=1/60)>1.5){p.t=0;console.log(id,d.def.breed,d.state,(d.x/64).toFixed(2),(d.y/64).toFixed(2),'home',d.def.tx,d.def.ty,'santa',(w.santa.x/64).toFixed(1),(w.santa.y/64).toFixed(1),'goal',d.path[0]&&(d.path[0].x/64).toFixed(1)+','+(d.path[0].y/64).toFixed(1))}st.set(d,p)}
}}}await v.close();
