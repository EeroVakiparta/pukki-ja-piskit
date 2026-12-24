import { createServer } from 'file:///D:/gitrepoja/pukki-ja-piskit/node_modules/vite/dist/node/index.js';
import fs from 'fs';
const R='D:/gitrepoja/pukki-ja-piskit/';
const v = await createServer({ root:R, server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error' });
const {LEVELS}=await v.ssrLoadModule('/src/levels/index.ts'); const {validateLevel}=await v.ssrLoadModule('/src/levels/validate.ts');
const errs=L=>validateLevel(L).length;
for(const c of ['usa','finland','switzerland','japan','vietnam']){ const f=R+`src/levels/${c}.ts`; let t=fs.readFileSync(f,'utf8');
 for(const L of LEVELS.filter(l=>l.country===c)){
  const a=t.indexOf(`id: '${L.id}'`); let b=t.indexOf("\n  {\n",a); if(b<0)b=t.length; let blk=t.slice(a,b);
  const wall=(x,y)=>L.grid[y]?.[x]==='#';
  const items=[...L.furniture.filter(f=>f.kind!=='rug').map(o=>({o,n:o.kind,h:o.h,w:o.w})),...L.pickups.map(o=>({o,n:o.kind,h:1,w:1})),...L.dogs.map(o=>({o,n:o.breed,h:1,w:1}))];
  const bad=items.filter(i=>[...Array(i.w)].some((_,k)=>wall(i.o.tx+k,i.o.ty+i.h)));
  // groups on the same tile move together
  const done=new Set();
  for(const i of bad){ if(done.has(i))continue; const g=bad.filter(j=>j.o.tx===i.o.tx&&j.o.ty===i.o.ty); g.forEach(j=>done.add(j));
   const e0=errs(L); g.forEach(j=>j.o.ty--);
   const names=g.map(j=>j.n).join('+')+` ${i.o.tx},${i.o.ty+1}`;
   if(errs(L)>e0){g.forEach(j=>j.o.ty++);console.log(L.id,'KEEP',names);continue;}
   for(const j of g){const re=new RegExp(`'${j.n}', ${i.o.tx}, ${i.o.ty+1}(?=[,)])`); if(!re.test(blk))console.log('??',names); blk=blk.replace(re,`'${j.n}', ${i.o.tx}, ${i.o.ty}`);}
  }
  t=t.slice(0,a)+blk+t.slice(b);
 } fs.writeFileSync(f,t);} await v.close();
