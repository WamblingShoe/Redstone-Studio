'use strict'
const assert=require('node:assert/strict')
const {World,profiles,available,canSample,sample,modelOnly,generated,kinds,latest}=require('./sim')
const {ids,sets}=require('./registry')
assert.equal(profiles.size,936)
assert.equal(profiles.get(latest).blocks.size,1311)
assert.equal([...profiles.values()].filter(p=>p.channel===0).length,105)
assert.equal(new Set(ids).size,ids.length)
const covered=new Set()
for(const [v,p] of profiles){
 assert.ok(p.blocks.size>0)
 assert.equal(World.decode(new World(v).encode()).version,v)
 for(const t of ids)assert.equal(available(v,t),p.blocks.has(t))
 for(const t of p.blocks)assert.ok(generated.includes(t)||kinds.includes(t),t)
 if(covered.has(p.blocks))continue
 covered.add(p.blocks)
 const w=new World(v)
 let i=0
 for(const t of p.blocks)if(modelOnly(t)){
  assert.ok(w.put([i%32-16,Math.floor(i/1024),Math.floor(i/32)%32-16],t),t);i++
 }
 assert.equal(World.decode(w.encode()).encode(),w.encode(),v)
 for(let id=0;id<=18;id++)if(canSample(id,v)){
  const a=sample(id,v)
  assert.equal(World.decode(a.encode()).cells.size,a.cells.size,v+' #'+id)
 }
}
assert.equal(covered.size,sets.length)
for(const [a,b,t] of [
 ['b1.6','b1.7','piston'],['1.1','1.2.1','redstone_lamp'],['1.4.7','1.5.2','hopper'],
 ['1.7.10','1.8','slime_block'],['1.8.9','1.9','end_rod'],['1.10.2','1.11','observer'],
 ['1.11.2','1.12','black_concrete'],['1.12.2','1.13','kelp'],['1.13.2','1.14','barrel'],
 ['1.14.4','1.15','honey_block'],['1.15.2','1.16','target'],['1.16.5','1.17','copper_block'],
 ['1.18.2','1.19','mangrove_log'],['1.19.4','1.20','cherry_log'],['1.20.6','1.21','copper_bulb'],
 ['1.20.6','1.21','crafter'],['1.21.3','1.21.4','pale_oak_log'],['26.3','26.4','snow_bricks']
]){
 assert.ok(!available(a,t)&&available(b,t),t)
 assert.equal(new World(a).put([0,0,0],t),false)
 const w=new World(b);assert.ok(w.put([0,0,0],t))
 assert.throws(()=>World.decode(JSON.stringify({...JSON.parse(w.encode()),version:a})))
}
console.log('PASS',profiles.size,'profiles,',sets.length,'palettes,',ids.length,'distinct IDs and 18 release boundaries')
