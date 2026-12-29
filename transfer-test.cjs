const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const files=['registry.js','sim.js','nbt.js','lab.js']
vm.runInNewContext(files.map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n;\n')+`
;(async()=>{
 const stateOf=w=>[...w.cells.values()].map(b=>b.t+':'+(b.slots?.join()||'')).sort().join('|')
 for(const id of [0,1,2,3,4,5,8,9,10,11,12,13,14]){
  const w=sample(id),copy=await loadNBT(await gzipNBT(w,'schem',false))
  assert.equal(stateOf(copy),stateOf(w))
 }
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
 const data=parseNBT(binaryNBT(schematic(wood,true,false))),r=data.Regions.Circuit
 data.Regions.B=structuredClone(r)
 assert.throws(()=>fromSchematic(data),/Collision/)
 data.Regions.B.Position.x=5;data.Regions.B.Size.x=-2
 const result=fromSchematic(data)
 assert.equal(result.cells.size,4)
 assert.equal(result.get([1,0,0]).t,'oak_log')
 assert.equal(result.get([2,0,0]).t,'stone')
 assert.throws(()=>cleanState({axis:'x,other=bad'}))
 console.log('PASS Sponge v2 / v3, 13 builds, multibyte indices, multi-region Litematica, properties, collision and truncation checks')
})()
`,{console,assert,structuredClone,TextEncoder,TextDecoder,Blob,Response,CompressionStream,DecompressionStream}).catch(e=>{console.error(e);process.exitCode=1})
