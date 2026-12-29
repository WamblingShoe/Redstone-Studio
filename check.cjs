const assert=require('node:assert/strict')
const {World,sample,key,opp}=require('./sim')
function advance(w,n){for(let i=0;i<n;i++)w.step()}
for(let i=0;i<=6;i++){
 const w=sample(i);assert.equal(World.decode(w.encode()).encode(),w.encode())
 advance(w,60);assert.equal(World.decode(w.encode()).encode(),w.encode())
}
let w=sample(0),edges=[],lit=new Set(),last=0
for(let i=0;i<110;i++){
 w.step();for(let b of w.cells.values())if(b.lit)lit.add(b)
 let p=w.get([-5,0,0]).power;if(p&&!last)edges.push(w.tick);last=p
}
assert.equal(lit.size,15);assert.equal(edges[2]-edges[1],32)
w=sample(1);advance(w,16);assert.equal(w.get([0,5,0]).power,15)
w.use(w.get([-1,0,0]));advance(w,12);assert.equal(w.get([0,5,0]).power,0)
w=sample(2);w.use(w.get([-4,0,0]));w.step()
assert.equal(w.get([-1,2,0]).t,'slime_block');assert.equal(w.get([1,1,0]).t,'honey_block')
advance(w,2);assert.equal(w.get([-1,4,0]).power,15);advance(w,2);assert.equal(w.get([-1,4,0]).power,0)
w.use(w.get([-4,0,0]));w.step();assert.equal(w.get([-1,1,0]).t,'slime_block')
w=sample(3);w.use(w.get([0,0,3]));advance(w,4);assert.ok(w.get([0,0,0]).locked)
w.use(w.get([-4,0,0]));advance(w,4);assert.equal(w.get([0,0,0]).power,0)
w.use(w.get([0,0,3]));advance(w,5);assert.equal(w.get([0,0,0]).power,15)
w=sample(4);advance(w,6);assert.equal(w.get([0,0,0]).power,7)
w=sample(5);w.use(w.get([0,3,0]));w.step();assert.ok(w.get([0,0,0]).quasi)
{
 const base=[0,0,0],side=[0,0,1],p=w.get(base)
 advance(w,20);assert.ok(p.waiting&&!p.extended)
 const copy=World.decode(w.encode());advance(copy,4);assert.ok(copy.get(base).waiting)
 w.put([4,0,0],'stone');advance(w,4);assert.ok(!p.extended)
 w.put(side,'stone');advance(w,4);assert.ok(p.extended&&!p.waiting)
 w.use(w.get([0,3,0]));advance(w,5);assert.ok(p.waiting&&p.extended)
 w.remove(side);advance(w,4);assert.ok(!p.extended&&!p.waiting)
 w.put([-1,0,0],'redstone_block');advance(w,3);assert.ok(p.extended)
 w.remove([-1,0,0]);advance(w,4);assert.ok(!p.extended)
}
// Competing ticks. A side repeater facing the main diode locks it first.
for(const reverse of [false,true]){
 const circuit=new World()
 const parts=[[[0,0,0],'repeater',0],[[0,0,1],'repeater',3]]
 for(const args of reverse?parts.reverse():parts)circuit.put(...args)
 circuit.put([-1,0,0],'redstone_block');circuit.put([0,0,2],'redstone_block')
 advance(circuit,2)
 const main=circuit.get([0,0,0])
 assert.ok(main.locked);assert.equal(main.power,0)
 circuit.remove([0,0,2]);advance(circuit,4);assert.equal(main.power,15)
}
console.log('PASS: neighbor-gated QC on/off, save, distant updates, direct power, same-tick locking in both build orders')
for(let n of [12,13]){
 w=new World();w.put([-2,0,0],'redstone_block');let p=w.put([-1,0,0],'piston')
 for(let x=0;x<n;x++)w.put([x,0,0],'stone')
 w.step();assert.equal(p.extended,n===12)
}
w=new World();w.put([-1,0,0],'redstone_block')
for(let x=0;x<16;x++)w.put([x,0,0],'redstone_wire')
w.settle();assert.equal(w.get([14,0,0]).power,1);assert.equal(w.get([15,0,0]).power,0)
w=new World();w.put([0,0,0],'stone');let lever=w.put([0,1,0],'lever')
let dust=w.put([1,0,0],'redstone_wire');w.use(lever);assert.equal(dust.power,15)
w.remove([0,0,0]);w.prune();assert.equal(w.get([0,1,0]),undefined)
console.log('PASS: sample round trips, clock, lamps, torch tower, slime/honey, observers, vertical pistons, locking, subtraction, QC input, 12-block limit, attenuation, support')

const legacy=World.decode(JSON.stringify({format:'rs-java-1',blocks:[[0,0,0,20,0,4,12,0,0]]}))
assert.equal(legacy.version,'1.20.1')
assert.equal(legacy.signal(legacy.get([0,0,0])),12)
assert.ok(!legacy.put([1,0,0],'copper_bulb'))
assert.throws(()=>World.decode('{"format":"rs-java-1","version":"fake","blocks":[]}'))
w=sample(9);const bulb=w.get([-1,0,0]),button=w.get([-2,0,0])
w.use(button);advance(w,3);assert.ok(bulb.on&&bulb.high)
assert.equal(w.get([0,0,0]).power,15)
const held=World.decode(w.encode());advance(held,4);assert.ok(held.get([-1,0,0]).on)
advance(w,20);assert.ok(bulb.on&&!bulb.high);w.use(button);advance(w,4)
assert.ok(!bulb.on);assert.equal(w.get([0,0,0]).power,0)
w=sample(8);const h=w.get([-2,0,0]),src=w.get([-2,1,0]),dst=w.get([-1,0,0]),sw=w.get([-3,0,0])
const total=src.count
advance(w,20);assert.equal(h.count,0);assert.equal(src.count,total)
w.use(sw);w.step();assert.equal(h.count,1);assert.equal(src.count,total-1)
advance(w,7);assert.equal(dst.count,0)
w.step();assert.equal(dst.count,1);assert.equal(src.count,total-2)
advance(w,2);assert.equal(w.get([0,0,0]).power,1)
w.use(sw);advance(w,20);assert.equal(dst.count,1)
w.use(sw);advance(w,8*total);assert.equal(dst.count,total)
assert.equal(src.count+h.count,0)
assert.ok(!w.put([0,2,0],'hopper',4))
console.log('PASS: migration, version guards, bulb memory, comparator, hopper locking, conservation and cooldown')
const {items,stack,itemId,units,inventory}=require('./sim')
function totals(w){
 const sums=items.map(()=>0)
 for(const b of w.cells.values())for(const s of b.slots||[])if(s)sums[itemId(s)]+=units(s)
 return sums
}
for(const v of ['26.4.1','26.2','1.21.11','1.20.1']){
 const demo=sample(10,v),initial=totals(demo)
 advance(demo,12)
 assert.equal(demo.get([1,2,0]).power,2)
 demo.use(demo.get([-2,3,0]))
 const signals=new Set()
 for(let i=0;i<220;i++){
  demo.step();signals.add(demo.get([1,2,0]).power)
  assert.deepEqual(totals(demo),initial)
 }
 assert.ok(signals.has(3))
 assert.deepEqual(demo.get([0,2,0]).slots,[105,385,385,385,385])
 assert.equal(demo.get([-1,1,0]).slots[0],stack(1,12))
 assert.deepEqual(demo.get([0,3,1]).slots.slice(0,2),[stack(2,5),stack(3,3)])
 assert.equal(World.decode(demo.encode()).encode(),demo.encode())
}
{
 const lab=sample(10)
 const full=lab.get([-1,1,0]),buffer=lab.get([0,1,0]),filter=lab.get([0,2,0])
 inventory(full,Array(27).fill(stack(1,64)))
 inventory(buffer,Array(5).fill(stack(1,64)))
 inventory(lab.get([0,4,0]),[stack(1,48),...Array(26).fill(0)])
 const initial=totals(lab)
 advance(lab,8);lab.use(lab.get([-2,3,0]));advance(lab,430)
 assert.deepEqual(totals(lab),initial)
 assert.equal(filter.slots[0],stack(1,64))
 assert.equal(lab.get([1,2,0]).power,3)
 assert.equal(lab.get([0,3,1]).count,25)
 inventory(full,Array(27).fill(0));advance(lab,250)
 assert.equal(filter.slots[0],stack(1,41))
 assert.equal(full.count,23)
 console.log('PASS: full output, saturated filter, overflow and automatic recovery')
}
const bad=JSON.parse(sample(10).encode());bad.blocks[0][11]=99999
assert.throws(()=>World.decode(JSON.stringify(bad)))
console.log('PASS: iron sorter, exact slot order, threshold and per-tick conservation in four profiles')
{
 const {limitOf}=require('./sim')
 const demo=sample(12);advance(demo,4)
 assert.deepEqual([-2,0,2].map(z=>demo.get([-1,0,z]).power),[1,1,3])
 const b=demo.get([-2,0,0])
 for(const id of [0,16,19]){
  inventory(b,Array(5).fill(stack(id,limitOf(id))))
  assert.equal(demo.signal(b),15)
  assert.throws(()=>stack(id,limitOf(id)+1))
 }
 for(const reverse of [false,true]){
  const chain=new World()
  for(const x of reverse?[1,0]:[0,1])chain.put([x,0,0],'hopper',0,4,0)
  const out=chain.put([2,0,0],'barrel',0,4,0)
  inventory(chain.get([0,0,0]),[stack(19,1),stack(19,1),0,0,0])
  advance(chain,reverse?7:8);assert.equal(out.count,0)
  chain.step();assert.equal(out.count,1);advance(chain,10);assert.equal(out.count,2)
  assert.equal(out.slots[1],stack(19,1))
 }
 console.log('PASS: 64/16/1 stack limits, weighted comparators, hopper chain order')
}
const fs=require('node:fs'),vm=require('node:vm')
const env={TextEncoder,TextDecoder,console,assert,Blob,Response,CompressionStream,DecompressionStream}
vm.runInNewContext(fs.readFileSync(__dirname+'/registry.js','utf8')+'\n'+fs.readFileSync(__dirname+'/sim.js','utf8')+'\n'+fs.readFileSync(__dirname+'/nbt.js','utf8')+`
;(async()=>{
 for(let i=0;i<6;i++)for(let lite of [true,false]){
  const original=sample(i)
  for(let j=0;j<7;j++)original.step()
  const file=await gzipNBT(original,lite,false)
  const restored=await loadNBT(file)
  assert.equal(restored.cells.size,original.cells.size)
  let catalog=w=>Array.from(w.cells.values()).map(b=>[b.t,switcher(b.t)&&b.f<4?b.f:b.d,b.f,b.n,b.on,b.extended].join('|')).sort().join(',')
  assert.equal(catalog(restored),catalog(original))
 }
 for(const [version,dv] of [...releases].filter(([v,d])=>d&&canSample(8,v)&&profiles.get(v).channel===0))for(const lite of [true,false]){
  const w=sample(8,version);w.use(w.get([-3,0,0]));w.step()
  const modern=available(version,'copper_bulb')
  if(modern){w.put([2,0,2],'copper_bulb').on=true}
  if(available(version,'sulfur'))w.put([3,0,2],'sulfur')
  if(dv===5141)w.put([4,0,2],'snow_bricks')
  const obj=schematic(w,lite,false)
  assert.equal(obj.DataVersion??obj.MinecraftDataVersion,dv)
  const restored=await loadNBT(await gzipNBT(w,lite,false))
  assert.equal(restored.version,version)
  assert.equal(restored.cells.size,w.cells.size)
  const inv=x=>[...x.cells.values()].filter(b=>container(b.t)).map(b=>b.count).sort().join()
  assert.equal(inv(restored),inv(w))
  assert.equal([...restored.cells.values()].find(b=>b.t==='hopper').ready,8)
  if(modern)assert.ok([...restored.cells.values()].find(b=>b.t==='copper_bulb').on)
 }
 for(const v of ["26.4.1","26.2","1.21.11","1.20.1"])for(const lite of [true,false]){
  const original=sample(10,v)
  const src=original.get([0,4,0])
  inventory(src,[...items.slice(0,24).map((_,i)=>stack(i,Math.min(limitOf(i),i+1))),0,0,stack(1,64)])
  inventory(original.get([-1,1,0]),[...items.slice(24,28).map((_,i)=>stack(i+24,64)),...Array(23).fill(0)])
  const restored=await loadNBT(await gzipNBT(original,lite,false))
  const slots=w=>[...w.cells.values()].filter(b=>b.slots).map(b=>b.slots.join()).sort().join('|')
  assert.equal(slots(restored),slots(original))
 }
 console.log('PASS: 8 mixed inventory round trips with empty slots and mixed stack limits')
 console.log('PASS: 100 version-specific compressed inventory and block round trips')
 console.log('PASS: 12 gzip NBT and Litematic round trips incl. orientations, palette bit boundaries and barrel levels')
})()
`,env).catch(e=>{console.error(e);process.exitCode=1})
