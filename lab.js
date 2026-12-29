'use strict'
// Lab experiments use independent snapshots, including scheduled events and cooldowns.
function forkWorld(source){
 const w=new World(source.version)
 w.cells=structuredClone(source.cells);w.tick=source.tick;w.serial=source.serial
 w.settle()
 return w
}
function analyzeTrace(values){
 const rise=[],fall=[],widths=[]
 let start=-1
 for(let i=1;i<values.length;i++){
  if(!values[i-1]&&values[i]){rise.push(i);start=i}
  if(values[i-1]&&!values[i]){fall.push(i);if(start>=0)widths.push(i-start);start=-1}
 }
 const gaps=rise.slice(1).map((t,i)=>t-rise[i])
 return {rise,fall,widths,period:gaps.length>=2&&gaps.every(n=>n===gaps[0])?gaps[0]:null,
  high:values.filter(Boolean).length,min:Math.min(...values),max:Math.max(...values)}
}
function testLogic(source,inputs,outputs,delay){
 if(!inputs.length||inputs.length>5||!outputs.length||delay<1||delay>100)throw Error('inputs')
 const result=[]
 for(let i=0;i<2**inputs.length;i++){
  const w=forkWorld(source),bits=inputs.map((p,j)=>i>>(inputs.length-j-1)&1)
  inputs.forEach((p,j)=>{w.get(p).on=!!bits[j]})
  w.settle()
  const signals=()=>outputs.map(p=>w.signal(w.get(p)))
  let values=signals(),last=0
  for(let t=1;t<=delay;t++){
   w.step()
   const now=signals()
   if(now.some((n,k)=>n!==values[k]))last=t
   values=now
  }
  result.push({bits,values,last})
 }
 return result
}
function testPulse(source,input,outputs,start,width,duration){
 const w=forkWorld(source),rows=[]
 for(let t=0;t<=duration;t++){
  if(t>0)w.step()
  if(input){
   const b=w.get(input)
   if(b?.t==='lever'&&(t===0||t===start||t===start+width)){b.on=t===start;w.settle()}
   if(button(b?.t)&&t===start)w.use(b)
  }
  rows.push([t,...[...(input?[input]:[]),...outputs].map(p=>w.signal(w.get(p)))])
 }
 return rows
}
function bill(w){
 const parts=new Map(),goods=items.map(()=>0)
 for(const b of w.cells.values()){
  if(b.t!=='piston_head'&&!(door(b.t)&&b.n===3))parts.set(b.t,(parts.get(b.t)||0)+(doubleSlab(b)?2:1))
  for(const s of b.slots||[])if(s)goods[itemId(s)]+=units(s)
 }
 return [...[...parts].map(([t,n])=>[t,n,64,'block']),...goods.flatMap((n,i)=>n?[[items[i],n,limitOf(i),'item']]:[])]
}
function reviewWorld(w){
 const issues=[]
 for(const b of w.cells.values()){
  const report=(id)=>issues.push([id,b])
  if(b.blocked)report('blocked')
  if(b.waiting)report('waiting')
  if(b.burn>w.tick)report('burn')
  if(b.busy>w.tick)report('moving')
  if(b.t==='hopper'){
   const dest=w.near(b,b.d)
   if(!container(dest?.t))report('outlet')
   else if(w.stores(dest).every(s=>fullness(s)===capacity(s.t)))report('full')
   if(b.locked)report('locked')
  }
  if(crafter(b.t)){
   const r=recipeFor(b.slots),dest=w.near(b,b.d)
   if(b.result?.lost)report('ejected')
   if(r&&(!container(dest?.t)||!w.stores(dest).some(target=>insertion(target,r.id)>=0)))report('noStorage')
   if(!r&&b.count&&crafterLevel(b)===9)report('recipe')
  }
  if(diode(b.t)&&!w.near(b,opp(b.d)))report('rear')
  if(b.t==='repeater'&&b.locked)report('side')
  if(b.t==='observer'&&!w.near(b,opp(b.d)))report('air')
  if(wire(b.t)&&b.power===1)report('weak')
  if(wire(b.t)&&!b.power&&SIDES.some(d=>{const a=w.near(b,d);return wire(a?.t)&&a.power===1}))report('end')
 }
 return issues
}
function atBox(p,a,b){return p.every((v,i)=>v>=Math.min(a[i],b[i])&&v<=Math.max(a[i],b[i]))}
function batch(source,a,b,action,t,from,dir,copies,gap){
 if(!valid(a)||!valid(b))throw Error('bounds')
 const w=forkWorld(source),chosen=[...w.cells.values()].filter(x=>atBox(x.p,a,b))
 const lo=a.map((n,i)=>Math.min(n,b[i])),size=a.map((n,i)=>Math.abs(n-b[i])+1)
 let changed=0
 if(action==='repeat'){
  if(!chosen.length||!Number.isInteger(copies)||copies<1||copies>31||!Number.isInteger(gap)||gap<0||gap>31||!ALL.includes(dir))throw Error('bounds')
  const step=size[DIR[dir].findIndex(Boolean)]+gap
  for(let i=1;i<=copies;i++)for(const block of chosen){
   if(block.t==='piston_head'||block.extended||block.busy>w.tick)throw Error('piston')
   const p=vec(block.p,dir,i*step)
   if(!valid(p)||w.get(p))throw Error('collision')
   const c=structuredClone(block);c.p=p;delete c.neighbors;c.seen=null;c.event=0
   w.cells.set(key(p),c);changed++
  }
 }else{
  if(!available(w.version,t)||!kinds.includes(t)||!(full(t)&&!orientable(t)||wire(t)))throw Error('type')
  for(let x=0;x<size[0];x++)for(let y=0;y<size[1];y++)for(let z=0;z<size[2];z++){
   const p=[x,y,z].map((v,i)=>v+lo[i]),old=w.get(p)
   if(action==='replace'){
    if(!old||old.t!==from||old.t===t)continue
    if(container(old.t)||piston(old.t)||old.t==='piston_head')throw Error('protected')
    w.remove(p)
   }else if(old||action==='shell'&&[x,y,z].every((v,i)=>v>0&&v<size[i]-1))continue
   if(!w.put(p,t,0,4,defaultN(t)))throw Error('type')
   changed++
  }
 }
 if(!changed)throw Error('empty')
 for(const c of w.cells.values())if(!w.supported(c))throw Error('support')
 w.settle()
 return {w,changed}
}

// Measure transfers on an isolated copy. A move is one item across one edge.
function throughput12(source,ticks,release,load=null){
 if(!Number.isInteger(ticks)||ticks<1||ticks>2400||source.cells.size*ticks>600000)throw Error('budget')
 const w=forkWorld(source),byKey=new Map(),edges=new Map()
 const counts=()=>items.map(()=>0)
 const total=counts(),final=counts(),delta=counts(),crafts=[]
 if(load){
  const b=w.cells.get(load.key),{id,n}=load
  if(!b||!container(b.t)||crafter(b.t)||paired(b)||!Number.isInteger(id)||!items[id]||!itemAllowed13(w.version,id)||!Number.isInteger(n)||n<0||n>b.slots.length*limitOf(id))throw Error('load')
  inventory(b,b.slots.map((_,i)=>stack(id,Math.max(0,Math.min(limitOf(id),n-i*limitOf(id))))))
  w.settle()
 }
 for(const b of w.cells.values()){
  if(!container(b.t))continue
  byKey.set(key(b.p),{p:b.p,t:b.t,start:b.count,in:0,out:0,locked:0,blocked:0,first:null,last:null,net:counts(),spent:0,made:0,lost:0})
  for(const s of b.slots)if(s)total[itemId(s)]+=units(s)
 }
 if(release!==null){
  const b=w.cells.get(release)
  if(!b||b.t!=='lever')throw Error('lever')
  w.use(b)
 }
 const start=w.tick
 w.onTransfer=(a,b,id)=>{
  const src=byKey.get(key(a.p)),dst=byKey.get(key(b.p)),t=w.tick-start
  src.out++;dst.in++;src.net[id]--;dst.net[id]++
  for(const r of [src,dst]){r.first??=t;r.last=t}
  const k=[key(a.p),key(b.p),id].join('/'),edge=edges.get(k)||{a:a.p,b:b.p,id,count:0,first:t}
  edge.count++;edge.last=t;edges.set(k,edge)
 }
 w.onCraft=(b,spent,{id,amount,lost})=>{
  const r=byKey.get(key(b.p))
  r.spent+=spent.length;r.made+=amount;r.lost+=lost
  for(const x of spent){delta[x]--;r.net[x]--}
  delta[id]+=amount-lost;r.net[id]+=amount-lost
  crafts.push({p:b.p,t:w.tick-start,id,amount,lost,spent})
 }
 for(let t=0;t<ticks;t++){
  w.step()
  for(const [k,r] of byKey){
   const b=w.cells.get(k)
   if(b.t!=='hopper')continue
   if(b.locked)r.locked++
   else if(b.count&&b.ready<=w.tick)r.blocked++
  }
 }
 for(const [k,r] of byKey){
  const b=w.cells.get(k)
  r.end=b.count
  if(r.start+r.in-r.out-r.spent+r.made-r.lost!==r.end)throw Error('item count')
  for(const s of b.slots)if(s)final[itemId(s)]+=units(s)
 }
 return {ticks,rows:[...byKey.values()],routes:[...edges.values()],total:total.reduce((a,b)=>a+b,0),crafts,balanced:total.every((n,i)=>n+delta[i]===final[i])}
}
