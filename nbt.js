'use strict'
// Standalone big-endian NBT writer. All exported tag strings are ASCII.
function binaryNBT(data){
 const bytes=[]
 const word=n=>bytes.push(n>>>8&255,n&255)
 const int=n=>{word(n>>>16);word(n)}
 const long=n=>{n=BigInt.asUintN(64,BigInt(n));int(Number(n>>32n));int(Number(n&0xffffffffn))}
 function str(s){const a=new TextEncoder().encode(s);word(a.length);for(let n of a)bytes.push(n)}
 function tag(v){
  if(typeof v==='number')return 3
  if(typeof v==='bigint')return 4
  if(typeof v==='string')return 8
  if(Array.isArray(v))return 9
  if(v instanceof Int16Array)return 2
  if(v instanceof Int8Array)return 7
  if(v instanceof Int32Array)return 11
  if(v instanceof Uint8Array)return 1
  if(v instanceof BigUint64Array)return 12
  return 10
 }
 function write(v){
  switch(tag(v)){
   case 1:bytes.push(v[0]);break
   case 2:word(v[0]);break
   case 7:int(v.length);for(const n of v)bytes.push(n&255);break
   case 11:int(v.length);v.forEach(int);break
   case 3:int(v);break
   case 4:long(v);break
   case 8:str(v);break
   case 9:bytes.push(v.length?tag(v[0]):10);int(v.length);v.forEach(write);break
   case 10:for(let [k,x] of Object.entries(v)){bytes.push(tag(x));str(k);write(x)}bytes.push(0);break
   case 12:int(v.length);v.forEach(long);break
  }
 }
 bytes.push(10,0,0);write(data);return Uint8Array.from(bytes)
}
function blockState(w,b){
 let {t,d,f,n,on,power}=b,a={...b.props}
 if(t==='redstone_wire'){
  a.power=String(power)
  for(let i of SIDES)a[names[i]]=b.up&1<<i?'up':b.mask&1<<i?'side':'none'
 }
 if(torch(t)){
  a.lit=String(!!power)
  if(f!==4){t='redstone_wall_torch';a.facing=names[f]}
 }
 if(switcher(t)){
  a.face=f===4?'floor':f===5?'ceiling':'wall'
  a.facing=names[f<4?f:d%4];a.powered=String(on)
 }
 if(diode(t)||t==='observer'){
  a.facing=names[opp(d)];a.powered=String(!!power)
  if(t==='repeater'){a.delay=String(n);a.locked=String(b.locked)}
  if(t==='comparator')a.mode=on?'subtract':'compare'
 }
 if(crafter(t)){
  a.orientation=names[d]+'_'+(d<4?'up':b.props?.top_face||'north')
  delete a.top_face
  a.triggered=String(!!b.high);a.crafting=String(b.craftedAt+6>w.tick)
 }
 if(t==='hopper'){a.facing=names[d];a.enabled=String(!b.locked)}
 if(bulb(t)){a.lit=String(on);a.powered=String(!!b.high)}
 if(door(t)){a.half=n===3?'upper':'lower';a.hinge=a.hinge||'left'}
 if(rail(t)){a.shape=d%2?'north_south':'east_west';if(t!=='rail')a.powered=String(on)}
 if(plate(t)){if(gauge(t))a.power=String(b.power);else a.powered=String(on)}
 if(t==='daylight_detector'){a.inverted=String(on);a.power=String(b.power)}
 if(t==='cake')a.bites=String(n)
 if(t==='composter'||t==='water_cauldron'||t==='powder_snow_cauldron')a.level=String(n)
 if(t==='note_block'){a.note=String(n);a.powered=String(!!b.high)}
 if(thinPanel(t))for(const side of SIDES)a[names[side]]=String(paneSide(w,b,side))
 if(stairs(t)||chest(t)||hatch(t))a.facing=names[d%4]
 if(hatch(t)){a.open=String(on);a.powered=String(!!b.high)}
 if(boxStore(t)||dispenser(t))a.facing=names[d]
 if(dispenser(t))a.triggered=String(!!b.high)
 if(t==='barrel'){a.facing=names[d];a.open='false'}
 if(piston(t)){a.facing=names[d];a.extended=String(b.extended)}
 if(t==='piston_head'){a.facing=names[d];a.type=w.near(b,opp(d))?.t==='sticky_piston'?'sticky':'normal';a.short='false'}
 if(t==='target')a.power=String(power)
 if(t==='redstone_lamp')a.lit=String(b.lit)
 return {Name:'minecraft:'+t,...(Object.keys(a).length?{Properties:a}:{})}
}
function entityData(w,b){
 if(b.t==='comparator')return {id:'minecraft:comparator',OutputSignal:b.power}
 if(!container(b.t))return null
 const Items=[]
 b.slots.forEach((s,i)=>{
  if(!s)return
  const n=units(s)
  Items.push({Slot:Uint8Array.of(i),id:'minecraft:'+items[itemId(s)],...(releases.get(w.version)<3837?{Count:Uint8Array.of(n)}:{count:n})})
 })
 if(crafter(b.t))return {id:'minecraft:crafter',Items,disabled_slots:Int32Array.from(ALL.concat([6,7,8]).filter(i=>b.disabled&1<<i)),crafting_ticks_remaining:0,triggered:Uint8Array.of(+!!b.high)}
 return {id:'minecraft:'+(boxStore(b.t)?'shulker_box':b.t),Items,...(b.t==='hopper'?{TransferCooldown:Math.max(0,b.ready-w.tick)}:{})}
}
function packStates(index,paletteSize){
 const bits=Math.max(2,Math.ceil(Math.log2(paletteSize)))
 const a=new BigUint64Array(Math.ceil(index.length*bits/64))
 index.forEach((value,i)=>{
  const at=i*bits,offset=at%64,j=Math.floor(at/64)
  a[j]|=BigInt(value)<<BigInt(offset)
  if(offset+bits>64)a[j+1]|=BigInt(value)>>BigInt(64-offset)
 })
 return a
}
function schematic(w,lite=true,floor=true){
 if(!releases.get(w.version))throw Error('DataVersion')
 const set=[...w.cells.values()]
 if(!set.length)throw Error('Empty')
 const min=[0,1,2].map(i=>Math.min(...set.map(b=>b.p[i])))
 const max=[0,1,2].map(i=>Math.max(...set.map(b=>b.p[i])))
 if(floor&&min[1]===0){
  min[1]=-1
  for(let x=min[0];x<=max[0];x++)for(let z=min[2];z<=max[2];z++)set.push(w.get([x,-1,z]))
 }
 const size=max.map((n,i)=>n-min[i]+1),[x,y,z]=size
 const palette=[{Name:'minecraft:air'}],ids=new Map(),blocks=[],TileEntities=[],indexes=new Array(x*y*z).fill(0)
 for(let b of set){
  const pos=b.p.map((n,i)=>n-min[i]),s=blockState(w,b),id=JSON.stringify(s)
  if(!ids.has(id)){ids.set(id,palette.length);palette.push(s)}
  const state=ids.get(id),nbt=entityData(w,b)
  if(nbt)TileEntities.push({...nbt,x:pos[0],y:pos[1],z:pos[2]})
  indexes[(pos[1]*z+pos[2])*x+pos[0]]=state
  blocks.push({pos,state,...(nbt?{nbt}:{})})
 }
 if(!lite)return {DataVersion:releases.get(w.version),size,palette,blocks,entities:[]}
 const now=BigInt(Date.now())
 return {Version:6,SubVersion:1,MinecraftDataVersion:releases.get(w.version),Metadata:{Name:'Redstone Studio',Author:'Redstone Studio',Description:'Java Edition '+w.version,RegionCount:1,TimeCreated:now,TimeModified:now,TotalVolume:x*y*z,TotalBlocks:blocks.length,EnclosingSize:{x,y,z}},
 Regions:{Circuit:{Position:{x:0,y:0,z:0},Size:{x,y,z},BlockStatePalette:palette,BlockStates:packStates(indexes,palette.length),TileEntities,Entities:[],PendingBlockTicks:[],PendingFluidTicks:[]}}}
}
async function gzipNBT(w,lite,base){
 const bytes=binaryNBT(lite==='schem'?sponge(w,base):schematic(w,lite,base))
 const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
 return new Response(stream).blob()
}
if(typeof module!=='undefined')module.exports={schematic,packStates,binaryNBT,gzipNBT}

// Bounded reader for structure files and single-region Litematica designs.
function parseNBT(bytes){
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let i=0,budget=1500000
 const take=n=>{let start=i;i+=n;if(n<0||i>data.byteLength)throw Error('NBT');return start}
 const int=()=>data.getInt32(take(4)),byte=()=>data.getUint8(take(1))
 const string=()=>{let n=data.getUint16(take(2));return new TextDecoder().decode(bytes.subarray(take(n),i))}
 function read(tag,depth=0){
  if(depth>32||--budget<0)throw Error('NBT limit')
  if(tag===1)return data.getInt8(take(1))
  if(tag===2)return data.getInt16(take(2))
  if(tag===3)return int()
  if(tag===4)return data.getBigUint64(take(8))
  if(tag===5)return data.getFloat32(take(4))
  if(tag===6)return data.getFloat64(take(8))
  if(tag===8)return string()
  if(tag===10){
   const obj=Object.create(null)
   for(let id=byte();id;id=byte()){let k=string();obj[k]=read(id,depth+1)}
   return obj
  }
  if([7,9,11,12].includes(tag)){
   const id=tag===9?byte():({7:1,11:3,12:4})[tag],n=int()
   if(n<0||n>150000)throw Error('NBT size')
   return Array.from({length:n},()=>read(id,depth+1))
  }
  throw Error('NBT tag')
 }
 if(byte()!==10)throw Error('NBT root')
 string();return read(10)
}
// Sponge v3. Dimensions are shorts, palette indices are unsigned varints.
function stateName({Name,Properties}){
 const props=Object.entries(Properties||{}).sort().map(([k,v])=>k+'='+v)
 return Name+(props.length?'['+props.join(',')+']':'')
}
function sponge(w,floor){
 const {size,palette,blocks,DataVersion}=schematic(w,false,floor)
 const [x,y,z]=size,indices=new Uint32Array(x*y*z),Data=[],BlockEntities=[]
 for(const {pos,state,nbt} of blocks){
  indices[pos[0]+x*(pos[2]+z*pos[1])]=state
  if(nbt){
   const {id,...payload}=nbt
   BlockEntities.push({Id:id,Pos:Int32Array.from(pos),Data:payload})
  }
 }
 for(let n of indices){
  while(n>=128){Data.push(n&127|128);n>>>=7}
  Data.push(n)
 }
 const Palette=Object.fromEntries(palette.map((s,i)=>[stateName(s),i]))
 return {Schematic:{Version:3,DataVersion,Width:Int16Array.of(x),Height:Int16Array.of(y),Length:Int16Array.of(z),Offset:new Int32Array(3),Blocks:{Palette,Data:Int8Array.from(Data),BlockEntities}}}
}
function unpackSponge(s){
 const {Width:x,Height:y,Length:z,Version,DataVersion}=s
 if(![2,3].includes(Version))throw Error('Sponge v2 / v3')
 checkDimensions([x,y,z])
 const src=Version===3?s.Blocks:s,bytes=src.Data||src.BlockData,palette=new Map(),tiles=new Map()
 for(const [name,id] of Object.entries(src.Palette)){
  const match=/^(?:minecraft:)?([a-z0-9_]+)(?:\[([a-z0-9_=,]+)\])?$/.exec(name)
  if(!match||!Number.isInteger(id)||id<0||id>2147483647||palette.has(id))throw Error('Palette '+name.slice(0,55))
  const props=Object.create(null)
  for(const field of match[2]?.split(',')||[]){
   const pair=field.split('=')
   if(pair.length!==2||pair[0] in props)throw Error('Block state')
   props[pair[0]]=pair[1]
  }
  palette.set(id,{Name:'minecraft:'+match[1],Properties:cleanState(props)})
 }
 for(const tile of src.BlockEntities||[]){
  const k=tile.Pos.join()
  if(tiles.has(k))throw Error('Duplicate block entity')
  tiles.set(k,Version===3?{...tile.Data,id:tile.Id}:tile)
 }
 let cursor=0
 const blocks=[],states=[...palette.values()],lookup=new Map([...palette.keys()].map((id,i)=>[id,i]))
 for(let i=0;i<x*y*z;i++){
  let id=0,shift=0,b
  do{
   if(cursor>=bytes.length||shift>=35)throw Error('Sponge varint')
   b=bytes[cursor++]&255;id+=(b&127)*2**shift;shift+=7
  }while(b&128)
  const state=lookup.get(id),pos=[i%x,Math.floor(i/(x*z)),Math.floor(i/x)%z],nbt=tiles.get(pos.join())
  if(state===undefined)throw Error('Sponge palette index')
  if(nbt)tiles.delete(pos.join())
  blocks.push({pos,state,nbt})
 }
 if(cursor!==bytes.length||tiles.size)throw Error('Sponge data length')
 return {size:[x,y,z],palette:states,blocks,DataVersion,entities:s.Entities||[]}
}
function checkDimensions(size){
 if(!Array.isArray(size)||size.length!==3||size.some((n,i)=>!Number.isInteger(n)||n<1||n>(i===1?24:32)))throw Error('32 × 24 × 32')
}
// Merge occupied cells in world coordinates before centering once.
// Signed Litematica sizes describe the corner opposite Position.
function regionRows(data,rows){
 const parts=Object.values(data.Regions),axes=['x','y','z']
 if(!parts.length||parts.length>128)throw Error('1–128 regions')
 const low=[Infinity,Infinity,Infinity],high=low.map(n=>-n)
 let budget=262144
 for(const r of parts){
  const size=axes.map(k=>Math.abs(r.Size[k]));checkDimensions(size)
  const base=axes.map((k,i)=>{
   const at=r.Position?.[k]??0
   if(!Number.isInteger(at)||Math.abs(at)>60000000)throw Error('Position')
   const a=at+Math.min(0,r.Size[k]+1)
   low[i]=Math.min(low[i],a);high[i]=Math.max(high[i],a+size[i]);return a
  })
  const [x,y,z]=size,pal=r.BlockStatePalette,bits=Math.max(2,Math.ceil(Math.log2(pal.length)))
  if((budget-=x*y*z)<0||!pal.length||r.BlockStates.length<Math.ceil(x*y*z*bits/64))throw Error('Region data')
  if(r.Entities?.length)throw Error('Entities')
  const tiles=new Map((r.TileEntities||[]).map(t=>[[t.x,t.y,t.z].join(),t]))
  for(let i=0;i<x*y*z;i++){
   const j=Math.floor(i*bits/64),off=i*bits%64
   let id=r.BlockStates[j]>>BigInt(off)
   if(off+bits>64)id|=r.BlockStates[j+1]<<BigInt(64-off)
   const state=pal[Number(id&((1n<<BigInt(bits))-1n))]
   if(!state)throw Error('Region palette')
   if(/^(minecraft:)?(air|cave_air|void_air)$/.test(state.Name))continue
   const p=[i%x,Math.floor(i/(x*z)),Math.floor(i/x)%z],tile=tiles.get(p.join())
   if(tile)tiles.delete(p.join())
   rows.push([p.map((n,j)=>n+base[j]),state,tile])
  }
  if(tiles.size)throw Error('Region block entities')
 }
 const shape=high.map((n,i)=>n-low[i]);checkDimensions(shape)
 for(const row of rows)row[0]=row[0].map((n,i)=>n-low[i])
 return shape
}
function fromSchematic(data){
 if(data.Schematic||data.Width)data=unpackSponge(data.Schematic||data)
 const dv=data.MinecraftDataVersion??data.DataVersion
 const version=[...releases].find(([,id])=>id===dv)?.[0]
 if(!version||!dv)throw Error('DataVersion '+dv)
 const rows=[],w=new World(version),missing=new Set()
 let shape
 if(data.Regions)shape=regionRows(data,rows)
 else{
  if(data.entities?.length)throw Error('Entities')
  shape=data.size;checkDimensions(shape)
  for(const b of data.blocks)rows.push([b.pos,data.palette[b.state],b.nbt])
 }
 const heads=new Set()
 for(const [pos,state,tile] of rows){
  if(!Array.isArray(pos)||pos.length!==3||pos.some((v,i)=>!Number.isInteger(v)||v<0||v>=shape[i]))throw Error('position')
  let t=state.Name.replace(/^minecraft:/,''),a=state.Properties||{}
  if(['air','void_air','cave_air'].includes(t))continue
  let p=pos.map((n,i)=>n-(i===1?0:Math.floor(shape[i]/2)))
  if(t==='piston_head'){heads.add(key(p));continue}
  let d=names.indexOf(a.facing);if(d<0)d=0
  let f=4,n=1,on=false
  if(t==='redstone_wall_torch'){t='redstone_torch';f=d;d=0}
  if(!kinds.includes(t)||!available(version,t)){missing.add(t);continue}
  if(tile&&!container(t)&&t!=='comparator')throw Error(t+' · unsupported state / NBT')
  if(crafter(t)){
   const orientation=a.orientation||'north_up'
   if(!/^(?:(?:north|south|west|east)_up|(?:up|down)_(?:north|south|west|east))$/.test(orientation))throw Error('crafter orientation')
   d=names.indexOf(orientation.split('_')[0])
  }
  if(door(t)){n=a.half==='upper'?3:2}
  if(rail(t)){
   if(a.shape&&!['east_west','north_south'].includes(a.shape))throw Error('straight rails only')
   d=a.shape==='east_west'?0:1;on=a.powered==='true'
  }
  if(plate(t)){on=a.powered==='true'||Number(a.power)>0;n=Number(a.power)||1}
  if(t==='cake')n=Number(a.bites||0)
  if(t==='composter'||t==='water_cauldron'||t==='powder_snow_cauldron')n=Number(a.level??defaultN(t))
  if(t==='daylight_detector'){on=a.inverted==='true';n=on?15-Number(a.power||0):Number(a.power||0)}
  if(t==='note_block')n=Number(a.note||0)
  if(hatch(t))on=a.open==='true'
  if(chest(t)&&a.type&&!['single','left','right'].includes(a.type))throw Error('chest type')
  if(stairs(t)&&a.shape&&a.shape!=='straight')throw Error(t+' · straight stairs only')
  if(switcher(t)){f=a.face==='wall'?d:a.face==='ceiling'?5:4;on=a.powered==='true'}
  if(diode(t)||t==='observer')d=opp(d)
  if(t==='repeater')n=Number(a.delay||1)
  if(t==='comparator')on=a.mode==='subtract'
  if(t==='target')n=15
  if(bulb(t))on=a.lit==='true'
  let total=0,contents
  if(container(t)){
   const records=tile?.Items||[],slots=new Set()
   contents=stoneSlots(t,0)
   if(tile?.LootTable||!Array.isArray(records))throw Error('inventory')
   for(const item of records){
    const id=items.indexOf(item.id?.replace(/^minecraft:/,''))
    const count=item.Count??item.count??1
    if(id<0||item.components||item.tag||!Number.isInteger(count)||count<1||count>limitOf(id)||!Number.isInteger(item.Slot)||item.Slot<0||item.Slot>=capacity(t)/64||slots.has(item.Slot))throw Error(t+': '+String(item.id).slice(0,55))
    slots.add(item.Slot);total+=count;contents[item.Slot]=stack(id,count)
   }
   n=level({t,count:total,slots:contents})
  }
  if(wire(t))on=SIDES.every(i=>a[names[i]]==='none')
  let b=w.put(p,t,d,f,n,on)
  if(!b)throw Error('Collision '+p.join(' '))
  const extra=cleanState(a)
  for(const k of Object.keys(blockState(w,b).Properties||{}))if(k!=='hinge')delete extra[k]
  if(crafter(t)&&d>=4)extra.top_face=a.orientation.split('_')[1]
  if(Object.keys(extra).length)b.props=extra
  if(container(t)){
   inventory(b,contents)
   if(crafter(t)){
    const slots=tile?.disabled_slots??[]
    if(!Array.isArray(slots)||slots.length>9||slots.some(i=>!Number.isInteger(i)||i<0||i>8))throw Error('disabled slots')
    maskSlots(b,slots.reduce((mask,i)=>mask|1<<i,0))
   }
   if(t==='hopper')b.ready=Math.max(0,Math.min(8,tile?.TransferCooldown||0))
  }
  if(bulb(t)||dispenser(t)||crafter(t)||hatch(t)||t==='note_block')b.high=(a.triggered??a.powered)==='true'
  b.extended=piston(t)&&a.extended==='true'
 }
 if(missing.size)throw Error([...missing].slice(0,5).join(', ').slice(0,100))
 for(let b of w.cells.values())if(b.extended&&!heads.delete(key(vec(b.p,b.d))))throw Error('piston head')
 if(heads.size||!w.cells.size)throw Error('incomplete')
 return World.decode(w.encode())
}
async function loadNBT(file){
 if(file.size>4000000)throw Error('4 MB')
 let bytes=new Uint8Array(await file.arrayBuffer())
 if(bytes[0]===31&&bytes[1]===139){
  const reader=file.stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  let chunks=[],size=0
  for(;;){
   const {done,value}=await reader.read();if(done)break
   size+=value.length
   if(size>8000000){await reader.cancel();throw Error('8 MB')}
   chunks.push(value)
  }
  bytes=new Uint8Array(await new Blob(chunks).arrayBuffer())
 }
 return fromSchematic(parseNBT(bytes))
}
