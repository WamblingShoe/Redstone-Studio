const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const files=['registry.js','sim.js','nbt.js','lab.js']
vm.runInNewContext(files.map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n;\n')+`
;(async()=>{
 const stateOf=w=>[...w.cells.values()].map(b=>b.t+':'+(b.slots?.join()||'')).sort().join('|')
 for(const id of [0,1,2,3,4,5,8,9,10,11,12,13,14,15,16,17,18,19]){
  const w=sample(id),copy=await loadNBT(await gzipNBT(w,'schem',false))
  assert.equal(stateOf(copy),stateOf(w))
 }
 const design=sample(15),raw=design.encode(),results=throughput12(design,450,key([-2,3,-4]))
 assert.equal(results.balanced,true)
 assert.equal(design.encode(),raw)
 assert.equal(results.rows.filter(r=>r.t==='barrel'&&r.end).map(r=>r.end).join(),'8,7,6,5')
 assert.equal(throughput12(design,30,null).routes.filter(r=>r.a[1]===4).length,0)
 const pair=new World()
 const a=pair.put([0,0,0],'chest',3),b=pair.put([1,0,0],'chest',3)
 pair.pairChest(a);inventory(a,Array(27).fill(stack(0,64)));pair.settle()
 assert.equal(pair.signal(a),8);assert.equal(pair.signal(b),8)
 const h=pair.put([0,1,0],'hopper',5)
 inventory(h,[stack(1,1),0,0,0,0]);pair.step()
 assert.equal(b.count,1);assert.equal(h.count,0)
 for(const kind of [true,false,'schem']){
  const restored=await loadNBT(await gzipNBT(pair,kind,false))
  assert.equal(restored.stores(restored.get([-1,0,0])).length,2)
  assert.equal(restored.get([0,0,0]).count,1)
 }
 pair.remove(a.p);assert.equal(pair.signal(b),1)
 const factory=sample(19),design13=factory.encode(),origin=key([-1,1,0])
 assert.equal(throughput12(factory,60,null).crafts.length,0)
 const run13=throughput12(factory,720,origin)
 assert.equal(factory.encode(),design13)
 assert.equal(run13.balanced,true)
 assert.equal(run13.crafts.length,10)
 assert.equal(run13.crafts.at(-1).t,669)
 assert.equal(run13.crafts.at(-1).lost,0)
 assert.equal(run13.crafts.at(-1).id,items.indexOf('gold_block'))
 assert.equal(run13.rows.reduce((n,r)=>n+r.end,0),1)
 for(const kind of ['schem',true,false]){
  const copy=await loadNBT(await gzipNBT(factory,kind,false))
  assert.equal([...copy.cells.values()].filter(b=>b.disabled===511).length,2)
  const lever=[...copy.cells.values()].find(c=>c.t==='lever')
  const result=throughput12(copy,720,key(lever.p))
  assert.equal(result.crafts.length,10);assert.ok(result.balanced)
  assert.equal(result.crafts.at(-1).id,items.indexOf('gold_block'))
  assert.equal(result.crafts.at(-1).lost,0)
  const allItems=new World()
  for(let i=0;i<items.length;i+=27){
   const inv=allItems.put([i/27,0,0],'barrel')
   inventory(inv,inv.slots.map((_,j)=>i+j<items.length?stack(i+j,limitOf(i+j)):0))
  }
  assert.equal(stateOf(await loadNBT(await gzipNBT(allItems,kind,false))),stateOf(allItems))
 }
 const custom=throughput12(factory,1368,origin,{key:key([0,2,0]),id:23,n:162})
 assert.equal(custom.crafts.length,20)
 assert.equal(custom.crafts.filter(c=>items[c.id]==='iron_block').length,2)
 assert.equal(custom.balanced,true)
 assert.equal(factory.encode(),design13)
 assert.throws(()=>throughput12(factory,60,null,{key:key([0,2,0]),id:19,n:28}))
 assert.throws(()=>throughput12(factory,60,null,{key:key([0,0,0]),id:22,n:1}))
 const fail=sample(19)
 inventory(fail.get([0,1,-2]),Array(27).fill(stack(1,64)))
 const eject=throughput12(fail,720,origin)
 assert.equal(eject.crafts.at(-1).lost,1);assert.ok(eject.balanced)
 console.log('PASS gold factory 81 to 9 to 1, overflow, disabled masks, all '+items.length+' items and replay in all binary formats')
 const counter=sample(16)
 for(let i=15;i>=0;i--){
  counter.use(counter.get([-5,0,0]));for(let j=0;j<25;j++)counter.step()
  assert.equal(parseInt([2,0,-2,-4].map(x=>+counter.get([x,0,0]).on).join(''),2),i)
 }
 const gate=sample(17)
 for(const count of [4,0,4,0]){
  gate.use(gate.get([0,1,-3]));for(let j=0;j<6;j++)gate.step()
  assert.equal([...gate.cells.values()].filter(b=>b.extended).length,count)
  assert.equal([...gate.cells.values()].filter(b=>b.t==='glass').length,4)
 }
 const meter=sample(18)
 for(let i=0;i<16;i++){
  meter.get([-8,0,0]).n=i
  for(let j=0;j<8;j++)meter.step()
  assert.equal([...meter.cells.values()].filter(b=>b.lit).length,i)
 }
 console.log('PASS triple sorting with conservation, linked chest, 16 counter and meter states, piston cycles')
 const w=new World()
 let i=0
 for(const t of [...profiles.get(latest).blocks].filter(modelOnly).slice(0,190)){
  const b=w.put([i%20-10,0,Math.floor(i/20)],t);i++
 }
 const encoded=parseNBT(binaryNBT(sponge(w,false)))
 assert.equal(fromSchematic(encoded).cells.size,i)
 const v2={Version:2,DataVersion:5141,Width:2,Height:1,Length:1,Palette:{'minecraft:oak_log[axis=x]':0,'minecraft:stone':1},BlockData:[0,1]}
 const wood=fromSchematic(v2)
 assert.equal(wood.get([-1,0,0]).props.axis,'x')
 for(const kind of ['schem',true,false])assert.equal((await loadNBT(await gzipNBT(wood,kind,false))).get([-1,0,0]).props.axis,'x')
 for(const BlockData of [[],[0],[0,2],[0,1,1],[128,128,128,128,128,0]])assert.throws(()=>fromSchematic({...v2,BlockData}))
 const supportTypes=[...profiles.get(latest).blocks].filter(t=>slab(t)||stairs(t))
 for(const t of supportTypes){
  const w=new World(),support=w.put([0,0,0],t),top=w.put([0,1,0],'redstone_wire'),bottom=w.put([-1,0,0],'redstone_wire')
  assert.equal(w.supported(top),false,t)
  support.props=slab(t)?{type:'top'}:{half:'top'}
  assert.equal(w.supported(top),true,t)
  const lever=w.put([-2,0,0],'lever')
  w.use(lever);assert.equal(top.power,14,t)
  w.use(lever);w.put([0,2,0],'redstone_block');w.settle()
  assert.equal(bottom.power,0,t)
  if(slab(t)){
   support.props.type='double';w.settle()
   assert.equal(bottom.power,14,t);assert.equal(bill(w)[0][1],2)
  }
  assert.equal(World.decode(w.encode()).get([0,0,0]).props[slab(t)?'type':'half'],slab(t)?'double':'top')
 }
 const faces=new World()
 faces.put([-1,0,0],'oak_slab').props={type:'top'}
 faces.put([-1,1,0],'redstone_wire')
 faces.put([0,0,0],'oak_stairs').props={half:'top'}
 faces.put([1,0,0],'glass_pane');faces.put([2,0,0],'glass_pane');faces.settle()
 assert.equal(blockState(faces,faces.get([1,0,0])).Properties.east,'true')
 for(const kind of ['schem',true,false]){
  const copy=await loadNBT(await gzipNBT(faces,kind,false))
  assert.equal([...copy.cells.values()].find(c=>slab(c.t)).props.type,'top')
  assert.equal([...copy.cells.values()].find(c=>stairs(c.t)).props.half,'top')
 }
 console.log('PASS',supportTypes.length,'stair and slab supports, one-way wire, double slabs, pane links and three binary formats')
 const data=parseNBT(binaryNBT(schematic(wood,true,false))),r=data.Regions.Circuit
 data.Regions.B=structuredClone(r)
 assert.throws(()=>fromSchematic(data),/Collision/)
 data.Regions.B.Position.x=5;data.Regions.B.Size.x=-2
 const result=fromSchematic(data)
 assert.equal(result.cells.size,4)
 assert.equal(result.get([1,0,0]).t,'oak_log')
 assert.equal(result.get([2,0,0]).t,'stone')
 assert.throws(()=>cleanState({axis:'x,other=bad'}))
 console.log('PASS Sponge v2 / v3, 18 builds, multibyte indices, multi-region Litematica, properties, collision and truncation checks')
})()
`,{console,assert,structuredClone,TextEncoder,TextDecoder,Blob,Response,CompressionStream,DecompressionStream}).catch(e=>{console.error(e);process.exitCode=1})
