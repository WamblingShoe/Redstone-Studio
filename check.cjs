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

const fs=require('node:fs'),vm=require('node:vm')
const env={TextEncoder,TextDecoder,console,assert,Blob,Response,CompressionStream,DecompressionStream}
vm.runInNewContext(fs.readFileSync(__dirname+'/sim.js','utf8')+'\n'+fs.readFileSync(__dirname+'/nbt.js','utf8')+`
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
 console.log('PASS: 12 gzip NBT and Litematic round trips incl. orientations, palette bit boundaries and barrel levels')
})()
`,env).catch(e=>{console.error(e);process.exitCode=1})
