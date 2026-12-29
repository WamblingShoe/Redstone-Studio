'use strict'
const assert=require('node:assert/strict')
const {World,sample,profiles,latest,modelOnly,generated,extraKind,inventory,stack,analog,brightness}=require('./sim')
const {packTextures}=require('./textures')
const advance=(w,n)=>{while(n--)w.step()}
// Pulse once per rising edge and validate all registered layouts.
{
 const {craftRules,recipeFor,maskSlots,items,units}=require('./sim')
 for(const r of craftRules){
  const w=new World(),grid=w.put([0,0,0],'crafter'),out=w.put([1,0,0],'chest'),lever=w.put([-1,0,0],'lever')
  const cells=r.grid.map(id=>id<0?0:stack(id,items[id]==='minecart'?1:2))
  inventory(grid,cells)
  assert.equal(recipeFor(grid.slots),r)
  w.use(lever);advance(w,3);assert.equal(out.count,0)
  const copy=World.decode(w.encode());copy.step()
  assert.equal(copy.get(out.p).count,r.amount)
  w.step();assert.equal(out.slots[0],stack(r.id,r.amount))
  advance(w,10);assert.equal(out.count,r.amount)
  w.use(lever);w.use(lever);advance(w,4)
  assert.equal(out.count,r.amount*(r.grid.includes(items.indexOf('minecart'))?1:2))
 }
 const w=new World(),h=w.put([0,1,0],'hopper',5),grid=w.put([0,0,0],'crafter')
 maskSlots(grid,510);assert.equal(analog(grid),8)
 maskSlots(grid,504);assert.equal(analog(grid),6)
 inventory(h,[stack(1,8),0,0,0,0]);advance(w,65)
 assert.equal(grid.slots.map(units).join(),'3,3,2,0,0,0,0,0,0')
 assert.equal(analog(grid),9)
 assert.throws(()=>maskSlots(grid,511))
 assert.throws(()=>maskSlots(grid,-1))
 assert.throws(()=>maskSlots(grid,1023))
 assert.equal(World.decode(w.encode()).get(grid.p).disabled,504)
 assert.ok(!new World('1.20.1').put([0,0,0],'crafter'))
 console.log('PASS '+craftRules.length+' crafting rules, four-tick pulses, pending JSON, slot distribution and version guards')
}
{
 const {items,units,canSample,key}=require('./sim')
 let count=0
 for(const [v] of profiles)if(canSample(19,v)){
  const w=sample(19,v)
  assert.equal(World.decode(w.encode()).cells.size,w.cells.size);count++
 }
 for(const name of ['gold','iron'])for(const n of [80,81,82,162,243]){
  const w=sample(19),src=w.get([0,2,0]),id=items.indexOf(name+'_nugget')
  inventory(src,src.slots.map((_,i)=>stack(id,Math.min(64,Math.max(0,n-64*i)))))
  w.use(w.get([-1,1,0]));advance(w,8*n+72)
  const dest=w.get([0,1,-2])
  assert.equal(dest.count,Math.floor(n/81))
  if(dest.count)assert.equal(dest.slots[0],stack(items.indexOf(name+'_block'),dest.count))
  assert.equal(w.get([0,0,0]).count,n%9)
  assert.equal(w.get([0,0,-2]).count,Math.floor(n/9)%9)
 }
 console.log('PASS '+count+' factory profiles and 10 gold or iron loads with remainders')
}
const types=[...profiles.get(latest).blocks]
for(const t of types.filter(extraKind)){
 const w=new World()
 const b=w.put([0,0,0],t)
 assert.ok(b,t)
 w.settle()
 const copy=World.decode(w.encode())
 assert.equal(copy.encode(),w.encode(),t)
 if(t.endsWith('_button')){
  w.use(b);advance(w,t==='polished_blackstone_button'?19:29)
  assert.equal(b.power,15,t);w.step();assert.equal(b.power,0,t)
 }
 if(t.endsWith('_pressure_plate')||t==='detector_rail'){
  w.use(b);assert.ok(b.power,t);w.use(b);assert.equal(b.power,0,t)
 }
 if(t.endsWith('copper_bulb')){
  const lever=w.put([1,0,0],'lever')
  w.use(lever);advance(w,8);assert.equal(analog(b),15)
  w.use(lever);assert.equal(b.on,true);w.use(lever);assert.equal(b.on,false)
 }
 if(t.endsWith('_trapdoor')||t.endsWith('_fence_gate')){
  const lever=w.put([1,0,0],'lever')
  w.use(lever);assert.ok(b.on,t);w.use(lever);assert.ok(!b.on,t)
 }
 if(t.endsWith('shulker_box')||t==='chest'||t==='trapped_chest'||t==='dropper'||t==='dispenser'){
  const slots=b.slots.map(()=>stack(1,64));inventory(b,slots)
  assert.equal(analog(b),15,t)
  assert.equal(World.decode(w.encode()).get(b.p).count,slots.length*64,t)
 }
}
assert.deepEqual(['','exposed_','weathered_','oxidized_'].map(x=>brightness(x+'copper_bulb')),[15,12,8,4])
let w=sample(13)
const get=(x,y,z)=>w.get([x,y,z])
assert.ok(get(-2,1,-1).on)
w.use(get(-4,0,-1));assert.ok(!get(-2,0,-1).on&&!get(-2,1,-1).on)
w.use(get(-2,1,-1));assert.ok(!get(-2,1,-1).on)
w.use(get(1,0,-2));advance(w,3);assert.equal(get(3,0,-2).count,0)
w=World.decode(w.encode());w.step();assert.equal(get(3,0,-2).count,1);w=World.decode(w.encode());advance(w,15);assert.equal(get(2,0,-2).count,8)
assert.equal(get(-3,0,2).power,5)
w.use(get(-4,0,2));advance(w,2);assert.equal(get(-3,0,2).power,6)
w.remove([-2,1,-1]);assert.ok(!get(-2,0,-1))
w=sample(14);assert.ok(get(3,0,-1).on&&!get(4,0,-1).on)
w.use(get(-1,0,1));assert.ok(get(0,0,1).lit)
w=new World()
const cake=w.put([0,0,0],'cake')
for(let i=14;i>=2;i-=2){assert.equal(analog(cake),i);w.use(cake)}
assert.ok(!get(0,0,0))
w.put([0,4,0],'sand');advance(w,10);assert.equal(get(0,0,0).t,'sand')
for(const t of ['bedrock','reinforced_deepslate','crying_obsidian','chest']){
 w=new World();const piston=w.put([0,0,0],'piston');w.put([1,0,0],t);w.put([-1,0,0],'redstone_block');w.step();assert.ok(piston.blocked,t)
}
console.log('PASS',types.length,'IDs,',types.filter(modelOnly).length,'model-only,',types.filter(t=>!modelOnly(t)&&!generated.includes(t)).length,'workbench types')
function archive(compress,path='assets/minecraft/textures/block/stone.png'){
 const raw=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P4//8/AwAI/AL+KDv4NwAAAABJRU5ErkJggg==','base64')
 const name=Buffer.from(path),data=compress?require('node:zlib').deflateRawSync(raw):raw
 const head=Buffer.alloc(30),dir=Buffer.alloc(46),end=Buffer.alloc(22)
 head.writeUInt32LE(0x04034b50);head.writeUInt16LE(name.length,26)
 dir.writeUInt32LE(0x02014b50);dir.writeUInt16LE(compress?8:0,10)
 dir.writeUInt32LE(data.length,20);dir.writeUInt32LE(raw.length,24);dir.writeUInt16LE(name.length,28)
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,10);end.writeUInt32LE(30+name.length+data.length,16)
 return new Blob([head,name,data,dir,name,end])
}
;(async()=>{
 const decode=async blob=>blob.size
 for(const flag of [false,true])assert.ok((await packTextures(archive(flag),decode)).get('stone')>0)
 await assert.rejects(packTextures(archive(true,'other/file.png'),decode))
 await assert.rejects(packTextures(new Blob(['bad file']),decode))
 console.log('PASS stored and compressed texture extraction with mock bitmap, unrelated and corrupt archive rejection')
})().catch(err=>{console.error(err);process.exitCode=1})
