'use strict'
// Redstone Studio. +X east, +Y up, +Z south. One step = one game tick.
const DIR=[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0],[0,-1,0]]
const SIDES=[0,1,2,3],ALL=[0,1,2,3,4,5],opp=d=>[2,3,0,1,5,4][d]
const vec=(p,d,n=1)=>p.map((a,i)=>a+n*DIR[d][i])
const key=p=>p[0]+16+32*(p[2]+16)+1024*(p[1]+1)
const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isInteger)&&Math.abs(p[0]+.5)<16&&Math.abs(p[2]+.5)<16&&p[1]>=0&&p[1]<24
const solid=['snow_bricks','sulfur','cinnabar','stone','white_wool','red_wool','cyan_wool','obsidian','redstone_lamp','target','barrel','slime_block']
const torch=t=>t==='redstone_torch',piston=t=>t==='piston'||t==='sticky_piston',diode=t=>t==='repeater'||t==='comparator'
// Behaviours are shared across materials. Keys stay independent from save indexes.
const button=t=>t?.endsWith('_button'),plate=t=>t?.endsWith('_pressure_plate')
const buttonTime=t=>t==='stone_button'||t==='polished_blackstone_button'?20:30
const bulb=t=>t?.endsWith('copper_bulb')
const brightness=t=>t.includes('oxidized')?4:t.includes('weathered')?8:t.includes('exposed')?12:15
const door=t=>t?.endsWith('_door')
const rail=t=>['rail','powered_rail','detector_rail','activator_rail'].includes(t)
const hatch=t=>door(t)||t?.endsWith('_trapdoor')||t?.endsWith('_fence_gate')
const paired=b=>!!b&&['chest','trapped_chest'].includes(b.t)&&['left','right'].includes(b.props?.type)
const chest=t=>['chest','trapped_chest','ender_chest'].includes(t)
const boxStore=t=>t?.endsWith('shulker_box')
const dispenser=t=>t==='dropper'||t==='dispenser'
const falling=t=>['sand','red_sand','gravel','dragon_egg','anvil','chipped_anvil','damaged_anvil'].includes(t)||t?.endsWith('_concrete_powder')
const stairs=t=>t?.endsWith('_stairs')
const slab=t=>t?.endsWith('_slab')
const thinPanel=t=>t?.endsWith('_pane')||t==='iron_bars'||t?.endsWith('_copper_bars')||t==='copper_bars'
const doubleSlab=b=>slab(b?.t)&&b.props?.type==='double'
const conductor=b=>bulk.has(b?.t)||doubleSlab(b)
function supportsFace(b,d){
 if(!b)return false
 if(full(b.t)||doubleSlab(b))return true
 if(slab(b.t))return d===(b.props?.type==='top'?4:5)
 if(stairs(b.t))return d===b.d||d===(b.props?.half==='top'?4:5)
 return false
}
function paneSide(w,b,d){
 const other=w.near(b,d)
 return !!(thinPanel(other?.t)||supportsFace(other,opp(d)))
}
const gauge=t=>t==='cake'?6:t==='composter'?8:t==='water_cauldron'||t==='powder_snow_cauldron'?3:t==='daylight_detector'||t==='light_weighted_pressure_plate'||t==='heavy_weighted_pressure_plate'?15:t==='note_block'?24:0
const defaultN=t=>container(t)||gauge(t)?0:t==='target'?15:1
const maxN=t=>gauge(t)||15
const operated=t=>slab(t)||thinPanel(t)||rail(t)||button(t)||plate(t)||bulb(t)||hatch(t)||container(t)||gauge(t)||stairs(t)||falling(t)||t==='lava_cauldron'||t==='cauldron'
const interactive=t=>t==='detector_rail'||switcher(t)||wire(t)||diode(t)||t==='target'||plate(t)||hatch(t)&&!['iron_trapdoor','iron_door'].includes(t)||gauge(t)||t==='trapped_chest'
const fixed=t=>door(t)||container(t)||['obsidian','crying_obsidian','bedrock','reinforced_deepslate','end_portal_frame','end_portal','nether_portal','spawner','trial_spawner','vault','barrier','structure_block','jigsaw','command_block','repeating_command_block','chain_command_block','end_gateway','ender_chest','enchanting_table','beacon','furnace','blast_furnace','smoker','brewing_stand','crafter','lectern','jukebox','decorated_pot'].includes(t)
const source11=t=>t==='detector_rail'||plate(t)||t==='daylight_detector'||t==='trapped_chest'
const wire=t=>t==='redstone_wire',glue=t=>t==='slime_block'||t==='honey_block',switcher=t=>t==='lever'||button(t)
const thin=t=>rail(t)||plate(t)||wire(t)||diode(t)||switcher(t)||torch(t)
const full=t=>bulk.has(t)||['glowstone','sea_lantern','tinted_glass','ice','packed_ice','blue_ice','frosted_ice'].includes(t)||bulb(t)||boxStore(t)||t?.endsWith('_stained_glass')||['copper_bulb','glass','honey_block','redstone_block','observer','piston','sticky_piston'].includes(t)
const kinds=['stone','glass','white_wool','red_wool','cyan_wool','obsidian','redstone_wire','redstone_torch','lever','stone_button','redstone_block','repeater','comparator','observer','redstone_lamp','piston','sticky_piston','slime_block','honey_block','target','barrel','hopper','copper_bulb','sulfur','cinnabar','snow_bricks']
const registry=typeof RegistryData==='undefined'?require('./registry'):RegistryData
const coreKinds=kinds.slice()
const profiles=new Map(registry.profiles.map(([id,channel,dv,index,approx])=>[id,{channel,dv,blocks:registry.sets[index],approx}]))
const releases=new Map([...profiles].map(([id,p])=>[id,p.dv]))
const latest=registry.profiles.find(r=>!r[1])[0]
const available=(v,t)=>!!profiles.get(v)&&(t==='use'||t==='erase'||profiles.get(v).blocks.has(t))
const generated=['air','cave_air','void_air','piston_head','moving_piston','redstone_wall_torch']
const modelOnly=t=>extraKind(t)&&!operated(t)
const extraKind=t=>!coreKinds.includes(t)&&!generated.includes(t)&&registryNames.has(t)
const registryNames=new Set(registry.ids)
const bulk=new Set(solid)
for(const t of registry.ids){
 if(!extraKind(t))continue
 kinds.push(t)
 if(/(_wool|_concrete|_terracotta|_planks|_log|_wood|_bricks|_ore|_stone|_hyphae|_stem|_sandstone|_basalt|_coral_block|_tiles)$/.test(t)&&!/(mushroom|pumpkin|melon)_stem/.test(t)||/^(cobblestone|mossy_cobblestone|dirt|grass_block|gravel|sand|bedrock|diorite|andesite|granite|clay|netherrack|deepslate|bricks|sandstone|end_stone|blackstone|tuff|calcite|quartz_block|iron_block|gold_block|diamond_block|netherite_block|emerald_block|lapis_block|coal_block|copper_block|snow_block|crafting_table|polished_andesite|polished_granite|polished_diorite)$/.test(t))bulk.add(t)
}
const sampleNeeds=[
 'redstone_wire stone repeater glass cyan_wool white_wool redstone_torch redstone_lamp',
 'stone redstone_torch redstone_lamp lever','lever redstone_wire sticky_piston slime_block honey_block white_wool observer redstone_lamp',
 'lever redstone_wire repeater redstone_lamp','barrel comparator redstone_wire redstone_lamp','piston stone lever','','',
 'barrel hopper lever comparator redstone_wire redstone_lamp','stone_button copper_bulb comparator redstone_wire redstone_lamp',
 'hopper barrel stone lever comparator glass white_wool repeater redstone_torch redstone_wire','stone lever redstone_torch redstone_wire redstone_lamp','hopper comparator redstone_wire redstone_lamp','oak_button redstone_wire oxidized_copper_bulb iron_door oak_trapdoor oak_pressure_plate composter comparator redstone_lamp chest dropper stone_button',`lever powered_rail detector_rail redstone_lamp`,
 'hopper barrel stone lever comparator glass white_wool repeater redstone_torch redstone_wire',
 'stone_button copper_bulb comparator','sticky_piston glass stone redstone_wire lever','daylight_detector redstone_wire redstone_lamp repeater',
 'barrel hopper crafter comparator redstone_wire lever stone']
const canSample=(i,v)=>sampleNeeds[i]!==undefined&&sampleNeeds[i].split(' ').every(t=>!t||available(v,t))
for(const t of registry.ids){
 if(/^(?:stripped_)?(?:bamboo_block|bamboo_mosaic)$|^(?:smooth_|polished_|chiseled_|cut_|cracked_|mossy_|infested_|gilded_|waxed_|exposed_|oxidized_|weathered_).*(?:deepslate|tuff|copper|blackstone|cobblestone|brick|quartz|sandstone|stone|basalt|sulfur|cinnabar)$|^(?:raw_|dried_kelp|bone|amethyst|nether_wart|warped_wart|honeycomb|moss|pale_moss|resin|purpur|quartz|netherite|nether_brick|budding_amethyst|red_mushroom|brown_mushroom).*_block$/.test(t))bulk.add(t)
}
for(const t of 'crafter dispenser dropper note_block bookshelf furnace smoker blast_furnace jukebox loom crafting_table smithing_table cartography_table fletching_table podzol mycelium coarse_dirt rooted_dirt mud_bricks terracotta sculk soul_soil prismarine dark_prismarine basalt polished_basalt smooth_basalt smooth_quartz chiseled_quartz_block quartz_pillar purpur_pillar sponge wet_sponge gilded_blackstone cobbled_deepslate packed_mud red_sand melon pumpkin carved_pumpkin jack_o_lantern crying_obsidian reinforced_deepslate lodestone ancient_debris nether_gold_ore nether_quartz_ore calcite shroomlight tnt dried_kelp_block bone_block amethyst_block budding_amethyst'.split(' '))bulk.add(t)
const container=t=>t==='crafter'||t==='barrel'||t==='hopper'||t==='chest'||t==='trapped_chest'||boxStore(t)||dispenser(t)
const capacity=t=>t==='hopper'?320:dispenser(t)||t==='crafter'?576:1728
// Stable inventory codes. Zero is empty. The identifier stride stays at 64 for v8 saves.
const items=['stone','iron_ingot','gold_ingot','diamond','redstone','cobblestone','stick','dirt','copper_ingot','emerald','coal','quartz','paper','bone','rotten_flesh','gunpowder','ender_pearl','snowball','bucket','minecart','water_bucket','honey_bottle','gold_nugget','iron_nugget','string','arrow','glass_bottle','blaze_rod','gold_block','iron_block','diamond_block','emerald_block','copper_block','redstone_block','coal_block','bone_meal','bone_block','wheat','hay_block','lapis_lazuli','lapis_block','slime_ball','slime_block','blaze_powder','snow_block','quartz_block','white_wool','stone_bricks','oak_planks','chest','crafting_table','furnace','hopper','hopper_minecart','dropper','observer','lever','redstone_torch','torch','piston','sticky_piston','repeater','comparator','crafter','rail','powered_rail','bread','stone_button','stone_pressure_plate','stone_slab','glass','glass_pane','iron_bars']
// Crafting grids hold regular inventory codes. Empty disabled cells count for
// comparator reads but never accept items. Item IDs are append-only for saves.
const crafter=t=>t==='crafter'
const crafterLevel=b=>b.slots.reduce((n,s,i)=>n+Number(!!s||!!(b.disabled&1<<i)),0)
function maskSlots(b,mask){
 if(!crafter(b.t)||!Number.isInteger(mask)||mask<0||mask>511||b.slots.some((s,i)=>s&&(mask&1<<i)))throw Error('disabled slots')
 b.disabled=mask;b.n=crafterLevel(b)
}
function insertion(b,id){
 let best=-1,min=65
 for(let i=0;i<b.slots.length;i++){
  if(b.disabled&1<<i)continue
  const s=b.slots[i]
  if(!s)return i
  if(itemId(s)===id&&units(s)<limitOf(id)&&units(s)<min){
   if(!crafter(b.t))return i
   best=i;min=units(s)
  }
 }
 return best
}
const craftRules=[],gridRecipes=new Map(),looseRecipes=new Map()
function registerRecipe(out,amount,pattern,keys,loose=false){
 const rows=pattern.split('/'),width=rows[0].length
 const ids=keys.split(' ').map(s=>items.indexOf(s)),id=items.indexOf(out)
 if(id<0||ids.includes(-1)||rows.some(s=>s.length!==width))throw Error(out)
 const grid=Array(9).fill(-1)
 rows.forEach((s,y)=>[...s].forEach((ch,x)=>{if(ch!=='.')grid[3*y+x]=ids[+ch]}))
 const recipe={id,amount,grid,loose}
 craftRules.push(recipe)
 if(loose){looseRecipes.set(grid.filter(i=>i>=0).sort().join(','),recipe);return}
 for(let dy=0;dy<=3-rows.length;dy++)for(let dx=0;dx<=3-width;dx++)for(let mirror=0;mirror<=1;mirror++){
  const shape=Array(9).fill(-1)
  for(let y=0;y<rows.length;y++)for(let x=0;x<width;x++)shape[(dy+y)*3+dx+x]=grid[y*3+(mirror?width-x-1:x)]
  gridRecipes.set(shape.join(','),recipe)
 }
}
for(const [small,large] of [
 ['gold_nugget','gold_ingot'],['iron_nugget','iron_ingot'],['gold_ingot','gold_block'],['iron_ingot','iron_block'],
 ['diamond','diamond_block'],['emerald','emerald_block'],['copper_ingot','copper_block'],['redstone','redstone_block'],
 ['coal','coal_block'],['bone_meal','bone_block'],['wheat','hay_block'],['lapis_lazuli','lapis_block'],['slime_ball','slime_block']
]){
 registerRecipe(large,1,'000/000/000',small)
 registerRecipe(small,9,'0',large,true)
}
for(const args of [
 ['bone_meal',3,'0','bone',true],['blaze_powder',2,'0','blaze_rod',true],['snow_block',1,'00/00','snowball'],
 ['quartz_block',1,'00/00','quartz'],['white_wool',1,'00/00','string'],['stone_bricks',4,'00/00','stone'],
 ['stick',4,'0/0','oak_planks'],['chest',1,'000/0.0/000','oak_planks'],['crafting_table',1,'00/00','oak_planks'],
 ['furnace',1,'000/0.0/000','cobblestone'],['bucket',1,'0.0/.0.','iron_ingot'],['minecart',1,'0.0/000','iron_ingot'],
 ['hopper',1,'0.0/010/.0.','iron_ingot chest'],['hopper_minecart',1,'0/1','hopper minecart'],
 ['dropper',1,'000/0.0/010','cobblestone redstone'],['observer',1,'000/112/000','cobblestone redstone quartz'],
 ['lever',1,'0/1','stick cobblestone'],['redstone_torch',1,'0/1','redstone stick'],['torch',4,'0/1','coal stick'],
 ['piston',1,'000/121/131','oak_planks cobblestone iron_ingot redstone'],['sticky_piston',1,'0/1','slime_ball piston'],
 ['repeater',1,'010/222','redstone_torch redstone stone'],['comparator',1,'.0./010/222','redstone_torch quartz stone'],
 ['crafter',1,'000/010/232','iron_ingot crafting_table redstone dropper'],['rail',16,'0.0/010/0.0','iron_ingot stick'],
 ['powered_rail',6,'0.0/010/020','gold_ingot stick redstone'],['bread',1,'000','wheat'],
 ['stone_button',1,'0','stone'],['stone_pressure_plate',1,'00','stone'],['stone_slab',6,'000','stone'],
 ['glass_bottle',3,'0.0/.0.','glass'],['glass_pane',16,'000/000','glass'],['iron_bars',16,'000/000','iron_ingot']
])registerRecipe(...args)
function recipeFor(slots){
 const ids=slots.map(itemId)
 return gridRecipes.get(ids.join(','))||looseRecipes.get(ids.filter(i=>i>=0).sort().join(','))
}

// The first 28 item IDs retain the legacy inventory contract.
const itemAllowed13=(version,i)=>i<28||!registryNames.has(items[i])||available(version,items[i])
const stockAllowed13=(version,b)=>!b.slots||b.slots.every(s=>!s||itemAllowed13(version,itemId(s)))
const limitOf=id=>[19,20].includes(id)||items[id]==='hopper_minecart'?1:[16,17,18,21].includes(id)?16:64
const itemId=s=>s?Math.floor((s-1)/64):-1
const units=s=>s?(s-1)%64+1:0
function stack(id,n){
 if(!Number.isInteger(id)||!items[id]||!Number.isInteger(n)||n<0||n>limitOf(id))throw Error('stack')
 return n?id*64+n:0
}
const stoneSlots=(t,count)=>Array.from({length:capacity(t)/64},(_,i)=>Math.min(64,Math.max(0,count-i*64)))
function inventory(b,slots){
 if(!container(b.t)||!Array.isArray(slots)||slots.length!==capacity(b.t)/64||!slots.every(s=>Number.isInteger(s)&&s>=0&&s<=items.length*64&&units(s)<=limitOf(itemId(s))))throw Error('slots')
 if(b.disabled&&slots.some((s,i)=>s&&(b.disabled&1<<i)))throw Error('disabled slots')
 b.slots=slots.slice()
 b.count=slots.reduce((a,s)=>a+units(s),0)
 b.n=level(b)
}
const fullness=b=>b.slots?b.slots.reduce((sum,s)=>sum+units(s)*64/limitOf(itemId(s)),0):b.count
const level=b=>crafter(b.t)?crafterLevel(b):b.count?1+Math.floor(14*fullness(b)/(b.slots?.length*64||capacity(b.t))):0
const analog=b=>container(b?.t)?b.sharedLevel??level(b):bulb(b?.t)?+b.on*15:b?.t==='cake'?14-2*b.n:b?.t==='composter'?b.n:b?.t==='lava_cauldron'?3:b?.t==='cauldron'?0:['water_cauldron','powder_snow_cauldron'].includes(b?.t)?b.n:null
const names=['east','south','west','north','up','down']
function fresh(p,t,d=0,f=4,n=defaultN(t),on=false){
 if((plate(t)||t==='water_cauldron'||t==='powder_snow_cauldron')&&!n)n=1
 const b={p,t,d,f,n,...(container(t)?{count:n?Math.max(1,Math.ceil((n-1)*capacity(t)/14)):0,ready:0}:{}),on:!!on,power:torch(t)||t==='redstone_block'?15:0,strong:0,weak:0,mask:0,due:0,lit:false,locked:false,seen:null,off:[],burn:0,busy:0,extended:false,blocked:false}
 if(crafter(t))b.disabled=0
 if(container(t))inventory(b,stoneSlots(t,b.count))
 return b
}
function cleanState(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).length>32)throw Error('Block properties')
 for(const [k,v] of Object.entries(obj)){
  if(!/^[a-z][a-z0-9_]{0,47}$/.test(k)||typeof v!=='string'||!/^[-a-z0-9_]{1,80}$/.test(v)||['constructor','prototype'].includes(k))throw Error('Block property')
 }
 return {...obj}
}
class World{
 constructor(version=latest){if(!releases.has(version))throw Error('version');this.version=version;this.cells=new Map();this.tick=0;this.serial=0;this.base=new Map();this.moved=[];this.drops=[]}
 get(p){
  if(p[1]===-1&&valid([p[0],0,p[2]])){
   let k=key(p)
   if(!this.base.has(k))this.base.set(k,fresh(p,'stone'))
   return this.base.get(k)
  }
  return valid(p)?this.cells.get(key(p)):undefined
 }
 near(b,d){return this.get(vec(b.p,d))}
 put(p,t,d=0,f=4,n=defaultN(t),on=false){
  if(!valid(p)||this.get(p)||!kinds.includes(t)||!available(this.version,t)||t==="hopper"&&d===4)return false
  let b=fresh([...p],t,d,f,n,on)
  this.cells.set(key(p),b)
  return b
 }
 chestMate(b){
  if(!paired(b))return
  const side=b.props.type==='left'?1:3
  const other=this.near(b,(b.d+side)%4)
  if(other?.t===b.t&&other.d===b.d&&paired(other)&&other.props.type!==b.props.type)return other
 }
 stores(b){
  const other=this.chestMate(b)
  return other?b.props.type==='left'?[b,other]:[other,b]:[b]
 }
 pairChest(b){
  if(!['chest','trapped_chest'].includes(b?.t)||paired(b))return
  for(const side of [1,3]){
   const a=this.near(b,(b.d+side)%4)
   if(a?.t!==b.t||a.d!==b.d||paired(a))continue
   b.props={...b.props,type:side===1?'left':'right'}
   a.props={...a.props,type:side===1?'right':'left'}
   b.on=a.on
   return a
  }
 }
 mate(b){
  if(!door(b.t)||b.n<2)return
  const other=this.near(b,b.n===2?4:5)
  return other?.t===b.t&&other.n===5-b.n?other:null
 }
 supported(b){
  if(paired(b))return !!this.chestMate(b)
  if(door(b.t)&&b.n>=2)return !!this.mate(b)&&(b.n===3||supportsFace(this.near(b,5),4))
  if(!thin(b.t))return true
  const support=this.near(b,opp(b.f))
  return (supportsFace(support,b.f)||support?.t==='hopper'&&b.f===4&&!diode(b.t))&&!(torch(b.t)&&b.f===5)
 }
 remove(p){
  let b=this.get(p)
  if(!b||!valid(p))return
  const second=this.chestMate(b)
  if(second){second.props.type='single';delete second.sharedLevel}
  if(this.mate(b))this.cells.delete(key(this.mate(b).p))
  if(b.t==='piston_head'){let root=this.near(b,opp(b.d));if(root)root.extended=false}
  if(b.extended)this.cells.delete(key(vec(p,b.d)))
  this.cells.delete(key(p))
 }
 prune(){
  for(let b of this.cells.values())if(!this.supported(b)){this.remove(b.p);this.drops.push(b.p)}
 }
 use(b){
  if(!b)return
  if(b.t==='lever'||b.t==='comparator'||wire(b.t))b.on=!b.on
  if(b.t==='repeater')b.n=b.n%4+1
  if(button(b.t)&&!b.on){b.on=true;this.schedule(b,buttonTime(b.t))}
  if(plate(b.t)||b.t==='detector_rail'||b.t==='trapped_chest'||hatch(b.t)&&!['iron_trapdoor','iron_door'].includes(b.t)){
   b.on=!b.on
   if(this.mate(b))this.mate(b).on=b.on
   if(this.chestMate(b))this.chestMate(b).on=b.on
  }
  if(b.t==='daylight_detector')b.on=!b.on
  if(b.t==='cake'){if(b.n===6)this.remove(b.p);else b.n++}
  if(b.t==='composter'||b.t==='note_block')b.n=(b.n+1)%(gauge(b.t)+1)
  if(['water_cauldron','powder_snow_cauldron'].includes(b.t))b.n=b.n%3+1
  if(b.t==='target'){b.power=b.n;this.schedule(b,20)}
  this.settle()
 }
 links(b){
  let mask=0,edges=[],up=0
  for(let d of SIDES){
   const a=this.near(b,d),t=a?.t
   if(wire(t)||switcher(t)||source11(t)||torch(t)||t==='target'||t==='redstone_block'||diode(t)&&d%2===a.d%2||t==='observer'&&a.d===opp(d))mask|=1<<d
   if(wire(t))edges.push(a)
   else if((supportsFace(a,4)||t==='hopper')&&!conductor(this.near(b,4))&&wire(this.near(a,4)?.t)){
    mask|=1<<d;up|=1<<d;edges.push(this.near(a,4))
   }
   if(!conductor(a)&&wire(this.get(vec(vec(b.p,d),5))?.t)){
    const low=this.get(vec(vec(b.p,d),5))
    mask|=1<<d
    if(conductor(this.near(b,5)))edges.push(low)
   }
  }
  if(mask)b.on=false
  if(mask===0&&!b.on)mask=15
  else if((mask&5)&&!(mask&10))mask=5
  else if((mask&10)&&!(mask&5))mask=10
  b.mask=mask;b.up=up;return edges
 }
 // Face d is the direction from the source towards the receiver.
 emits(b,d,skipWire=false){
  if(!b)return 0
  const t=b.t
  if(wire(t))return !skipWire&&(d===5||d<4&&(b.mask&(1<<d)))?b.power:0
  if(torch(t))return d!==opp(b.f)?b.power:0
  if(switcher(t)||source11(t)||t==='target'||t==='redstone_block')return b.power
  if(diode(t)||t==='observer')return d===b.d?b.power:0
  return 0
 }
 read(b,d,skipWire=false){
  const a=this.near(b,d)
  return a?Math.max(this.emits(a,opp(d),skipWire),a.strong,skipWire?0:a.weak):0
 }
 max(b,dirs=ALL,skipWire=false){let p=0;for(let d of dirs)p=Math.max(p,this.read(b,d,skipWire));return p}
 // Store event order on each block so that rewinding also restores pending work.
 schedule(b,delay,priority=0){
  b.due=this.tick+delay;b.priority=priority;b.order=++this.serial
 }
 priorityFor(b){
  const front=this.near(b,b.d)
  const chain=diode(front?.t)&&front.d!==opp(b.d)
  if(b.t==='comparator')return chain?-1:0
  return chain?-3:b.power?-2:-1
 }
 pistonInput(b){
  const direct=this.max(b,ALL.filter(d=>d!==b.d))
  const qc=this.max({p:vec(b.p,4)},[0,1,2,3,4])
  b.quasi=!!qc&&!direct
  b.input=Math.max(direct,qc)
  return !!b.input
 }
 notifyPiston(b){
  // Incoming quasi-power alone does not send a neighbor change to the base.
  const on=this.pistonInput(b)
  const signature=[key(b.p),b.d,...ALL.map(d=>{
   const a=this.near(b,d)
   return a?[a.t,a.d,a.f,+a.on,a.power,a.mask,a.up,a.props?.type,a.props?.half,a.paneMask,+a.lit,+a.extended,+a.locked,a.strong,a.weak].join('/'):'-'
  })].join('|')
  if(signature!==b.neighbors){
   b.neighbors=signature
   if(on!==b.extended&&!b.event)b.event=++this.serial
   if(on===b.extended)b.event=0
   b.blocked=false
  }
  b.waiting=on!==b.extended&&!b.event&&!b.blocked
 }
 settle(){
  const dust=[],queue=[]
  for(const a of this.base.values())a.strong=a.weak=0
  for(const b of this.cells.values()){
   b.strong=b.weak=0
   if(thinPanel(b.t))b.paneMask=SIDES.reduce((mask,d)=>mask|(paneSide(this,b,d)?1<<d:0),0)
   if(paired(b)){
    const partner=this.chestMate(b)
    if(partner)b.sharedLevel=(b.count||partner.count)?1+Math.floor(14*(fullness(b)+fullness(partner))/3456):0
   }
   if(b.t==='detector_rail')b.power=b.on?15:0
   if(plate(b.t))b.power=b.on?(gauge(b.t)?b.n:15):0
   if(b.t==='trapped_chest')b.power=+b.on
   if(b.t==='daylight_detector')b.power=b.on?15-b.n:b.n
   if(switcher(b.t))b.power=b.on?15:0
   if(wire(b.t)){b.power=0;dust.push(b)}
  }
  for(const b of this.cells.values()){
   if(!b.power)continue
   const d=b.t==='detector_rail'?4:plate(b.t)||b.t==='trapped_chest'?5:switcher(b.t)?opp(b.f):torch(b.t)?4:diode(b.t)||b.t==='observer'?b.d:-1
   if(d<0)continue
   const a=this.near(b,d)
   if(conductor(a))a.strong=Math.max(a.strong,b.power)
  }
  const graph=new Map()
  for(let b of dust){
   graph.set(b,this.links(b));b.power=this.max(b,ALL,true)
   if(b.power)queue.push(b)
  }
  for(let i=0;i<queue.length;i++){
   let b=queue[i]
   for(let a of graph.get(b))if(a.power<b.power-1){a.power=b.power-1;queue.push(a)}
  }
  for(let b of dust)if(b.power)for(let d of ALL){
   const a=this.near(b,d)
   if(conductor(a))a.weak=Math.max(a.weak,this.emits(b,d))
  }
  for(let b of this.cells.values()){
   if(b.t==='hopper')b.locked=!!this.max(b)
   if(['powered_rail','activator_rail'].includes(b.t)){
    b.on=!!this.max(b)
    for(const dir of [b.d%2,b.d%2+2]){
     let cur=b
     for(let step=1;step<=8&&!b.on;step++){
      cur=this.near(cur,dir)
      if(cur?.t!==b.t||cur.d%2!==b.d%2)break
      b.on=!!this.max(cur)
     }
    }
   }
   if(hatch(b.t)||dispenser(b.t)||crafter(b.t)||b.t==='note_block'){
    const high=!!(this.max(b)||(this.mate(b)&&this.max(this.mate(b)))||b.strong||b.weak||(dispenser(b.t)&&this.max({p:vec(b.p,4)})))
    if(hatch(b.t)&&high!==!!b.high)b.on=high
    if(high&&!b.high&&(dispenser(b.t)||crafter(b.t))&&!b.due)this.schedule(b,4)
    if(high&&!b.high&&b.t==='note_block'&&!this.near(b,4))b.played=this.tick
    b.high=high
   }
   if(bulb(b.t)){
    const high=!!this.max(b)
    if(high&&!b.high)b.on=!b.on
    b.high=high
   }
   if(b.t==='redstone_lamp'){
    if(this.max(b)||b.strong||b.weak){b.lit=true;b.due=0}
    else if(b.lit&&!b.due)this.schedule(b,4)
   }
   if(diode(b.t)){
    let rear=this.near(b,opp(b.d)),input=this.read(b,opp(b.d))
    if(wire(rear?.t))input=rear.power
    if(b.t==='comparator'){
     if(analog(rear)!==null)input=analog(rear)
     else if(conductor(rear)&&input<15){let c=this.near(rear,opp(b.d));if(analog(c)!==null)input=analog(c)}
    }
    let side=0
    for(let d of [(b.d+1)%4,(b.d+3)%4]){
     const a=this.near(b,d)
     if(diode(a?.t)&&a.d===opp(d)||b.t==='comparator'&&(wire(a?.t)||a?.t==='redstone_block'))side=Math.max(side,a.power)
    }
    b.locked=b.t==='repeater'&&side>0
    b.want=b.t==='repeater'?(input?15:0):b.on?Math.max(0,input-side):input>=side?input:0
    if(!b.locked&&b.want!==b.power&&!b.due)this.schedule(b,b.t==='repeater'?2*b.n:2,this.priorityFor(b))
   }
   if(torch(b.t)){
    let support=this.near(b,opp(b.f))
    b.want=support&&this.max(support) || this.tick<b.burn?0:15
    if(b.want!==b.power&&!b.due)this.schedule(b,2)
   }
  }
  for(const b of this.cells.values())if(b.t==='observer'){
   const a=this.near(b,opp(b.d))
   const state=a?[a.t,a.d,a.f,crafter(a.t)?+(a.craftedAt+6>this.tick):a.n,+a.on,a.power,a.mask,a.up,a.props?.type,a.props?.half,a.paneMask,+a.lit,+a.extended,+a.locked,+!!a.high].join(','):'air'
   if(b.seen!==null&&state!==b.seen&&!b.due)this.schedule(b,2)
   b.seen=state
  }
  for(const b of this.cells.values())if(piston(b.t))this.notifyPiston(b)
 }
 shift(first,d,base,pull){
  if(!first)return true
  const group=new Set([first]),broken=new Set()
  for(let b of group){
   if(b===base||b.busy>this.tick||b.extended||b.t==='piston_head'||fixed(b.t)||!valid(b.p))return false
   if(thin(b.t)){if(pull&&b===first)return false;broken.add(b);continue}
   if(!valid(vec(b.p,d)))return false
   const dest=this.near(b,d)
   if(dest)group.add(dest)
   if(glue(b.t))for(let k of ALL){
    const a=this.near(b,k)
    if(a&&a!==base&&valid(a.p)&&!thin(a.t)&&!fixed(a.t)&&a.t!=='glazed_terracotta'&&!a.t.endsWith('_glazed_terracotta')&&(!glue(a.t)||a.t===b.t))group.add(a)
   }
  }
  if(group.size-broken.size>12)return false
  for(let b of group)this.cells.delete(key(b.p))
  for(let b of group){
   if(broken.has(b)){this.drops.push(b.p);continue}
   b.slide={start:this.tick,d};b.busy=this.tick+2
   b.p=vec(b.p,d);this.cells.set(key(b.p),b);this.moved.push([key(b.p),d])
  }
  return true
 }
 actuate(b){
  if(this.tick<b.busy)return
  b.event=0
  const pos=vec(b.p,b.d),on=this.pistonInput(b)
  b.blocked=false
  if(on===b.extended)return
  if(on){
   if(!valid(pos)||!this.shift(this.get(pos),b.d,b,false)){b.blocked=true;return}
   const head=fresh(pos,'piston_head',b.d)
   head.slide={start:this.tick,d:b.d};this.cells.set(key(pos),head);b.extended=true;b.since=this.tick
   this.moved.push([key(pos),b.d])
  }else{
   this.cells.delete(key(pos));b.extended=false;b.retracted=this.tick
   if(b.t==='sticky_piston'&&this.tick-b.since>2)this.shift(this.get(vec(pos,b.d)),opp(b.d),b,true)
  }
  b.busy=this.tick+2
 }
 craft(b){
  const r=recipeFor(b.slots)
  b.fired=this.tick;b.sent=false
  if(!r){b.result=null;return}
  const spent=b.slots.filter(Boolean).map(itemId)
  inventory(b,b.slots.map(s=>s?stack(itemId(s),units(s)-1):0))
  const output=this.near(b,b.d)
  // Use the ordinary insertion rules for every product, even into a second grid.
  const packet={t:'barrel',p:b.p,slots:[stack(r.id,r.amount)],count:r.amount}
  if(container(output?.t))for(const target of this.stores(output)){
   while(packet.count&&this.moveSingle(packet,target)){}
  }
  b.sent=true;b.craftedAt=this.tick
  b.result={id:r.id,amount:r.amount,lost:packet.count}
  b.cycles=(b.cycles||0)+1
  this.onCraft?.(b,spent,b.result)
 }
 moveItem(from,to){
  if(!container(from?.t)||!container(to?.t))return false
  for(const a of this.stores(from))for(const b of this.stores(to))if(this.moveSingle(a,b))return true
  return false
 }
 moveSingle(a,b){
   if(!container(a?.t)||!container(b?.t)||!a.count||b.count>=capacity(b.t))return false
   for(let i=0;i<a.slots.length;i++){
    const s=a.slots[i]
    if(!s)continue
    const id=itemId(s),j=insertion(b,id)
    if(j<0)continue
    if(b.t==='hopper'&&!b.count&&b.ready<=this.tick)b.ready=this.tick+(b.checked===this.tick?7:8)
    a.slots[i]=stack(id,units(s)-1)
    b.slots[j]=stack(id,units(b.slots[j])+1)
    a.count--;b.count++;a.n=level(a);b.n=level(b)
    this.onTransfer?.(a,b,id)
    return true
   }
   return false
 }
 transfer(){
  const move=(a,b)=>this.moveItem(a,b)
  for(const h of this.cells.values()){
   if(h.t!=='hopper')continue
   h.checked=this.tick
   if(h.locked||h.ready>this.tick)continue
   const pushed=move(h,this.near(h,h.d))
   const pulled=move(this.near(h,4),h)
   if(pushed||pulled)h.ready=this.tick+8
  }
 }
 step(){
  this.moved=[];this.drops=[];this.settle();this.tick++
  for(const b of this.cells.values())if(b.slide&&this.tick>=b.slide.start+2)delete b.slide
  const due=[...this.cells.values()].filter(b=>b.due&&b.due<=this.tick)
  due.sort((a,b)=>a.due-b.due||(a.priority||0)-(b.priority||0)||(a.order||0)-(b.order||0))
  for(const b of due){
   if(!b.due||b.due>this.tick)continue
   b.due=0
   if(button(b.t))b.on=false
   if(crafter(b.t))this.craft(b)
   if(b.t==='dropper')b.sent=this.moveItem(b,this.near(b,b.d))
   if(dispenser(b.t))b.fired=this.tick
   if(b.t==='redstone_lamp')b.lit=false
   if(b.t==='target')b.power=0
   if(b.t==='observer'){b.power=b.power?0:15;if(b.power)this.schedule(b,2)}
   if(b.t==='comparator')b.power=b.want
   if(b.t==='repeater'&&!b.locked)b.power=b.power?b.want:15
   if(torch(b.t)&&b.power!==b.want){
    b.power=b.want
    if(!b.power){
     b.off=b.off.filter(t=>this.tick-t<=60);b.off.push(this.tick)
     if(b.off.length>=8){b.burn=this.tick+160;this.schedule(b,160)}
    }
   }
   if(due.length>1&&(diode(b.t)||torch(b.t)||switcher(b.t)||b.t==='observer'||b.t==='target'))this.settle()
  }
  this.settle()
  const events=[...this.cells.values()].filter(b=>b.event&&piston(b.t)).sort((a,b)=>a.event-b.event)
  for(const b of events)if(this.get(b.p)===b)this.actuate(b)
  const loose=[...this.cells.values()].filter(b=>falling(b.t)&&b.p[1]>0&&b.busy<=this.tick).sort((a,b)=>a.p[1]-b.p[1])
  for(const b of loose){
   if(this.near(b,5)){b.fallAt=0;continue}
   if(!b.fallAt)b.fallAt=this.tick+1
   if(this.tick<b.fallAt)continue
   this.cells.delete(key(b.p));b.p=vec(b.p,5);this.cells.set(key(b.p),b)
   b.slide={start:this.tick,d:5};b.busy=this.tick+2
  }
  this.prune();this.settle();this.transfer();this.settle()
 }
 signal(b){
  if(!b)return 0
  if(piston(b.t))return b.extended?15:0
  if(b.t==='redstone_lamp')return b.lit?15:0
  if(hatch(b.t)||rail(b.t))return b.on?15:0
  if(analog(b)!==null)return analog(b)
  return Math.max(b.strong,b.weak,b.power)
 }
 encode(){
  return JSON.stringify({format:'rs-java-1',version:this.version,grids:[...this.cells.values()].filter(b=>crafter(b.t)&&b.disabled).map(b=>[key(b.p),b.disabled]),states:[...this.cells.values()].filter(b=>b.props).map(b=>[key(b.p),b.props]),edges:[...this.cells.values()].filter(b=>(dispenser(b.t)||crafter(b.t)||hatch(b.t)||b.t==='note_block')&&(b.high||b.due)).map(b=>[key(b.p),+!!b.high,Math.max(0,b.due-this.tick)]),waiting:[...this.cells.values()].filter(b=>b.waiting).map(b=>key(b.p)),blocks:[...this.cells.values()].filter(b=>b.t!=='piston_head').map(b=>[...b.p,extraKind(b.t)?b.t:coreKinds.indexOf(b.t),b.d,b.f,container(b.t)?level(b):b.n,+b.on,+b.extended,...(container(b.t)?[b.count,Math.max(0,b.ready-this.tick),...b.slots]:bulb(b.t)?[+!!b.high]:[])])})
 }
 static decode(raw){
  const obj=JSON.parse(raw),w=new World(obj?.version??'1.20.1')
  if(obj?.format!=='rs-java-1'||!Array.isArray(obj.blocks)||obj.blocks.length>24576)throw Error('format')
  for(let row of obj.blocks){
   if(!Array.isArray(row)||![9,10,11,16,20,38].includes(row.length)||!row.every((v,i)=>Number.isInteger(v)||i===3&&typeof v==='string'&&extraKind(v)))throw Error('cell')
   const [x,y,z,i,d,f,n,on,ext]=row,t=typeof i==='string'?i:coreKinds[i]
   if(!t||d<0||d>(diode(t)?3:5)||f<0||f>5||(!switcher(t)&&!torch(t)&&f!==4)||n<0||n>maxN(t)||t==='repeater'&&(n<1||n>4)||![0,1].includes(on)||![0,1].includes(ext)||ext&&!piston(t))throw Error('state')
   const b=w.put([x,y,z],t,d,f,row.length===9&&extraKind(t)&&container(t)?0:n,on)
   if(!b)throw Error('position')
   if(row.length>=11&&container(t)){
    if(row[9]<0||row[9]>capacity(t)||row[10]<0||row[10]>8)throw Error('inventory')
    inventory(b,row.length===11?stoneSlots(t,row[9]):row.slice(11))
    if(b.count!==row[9]||!stockAllowed13(w.version,b))throw Error('inventory count or version')
    b.ready=row[10]
   }else if(row.length===10&&bulb(t)&&[0,1].includes(row[9]))b.high=!!row[9]
   else if(row.length!==9)throw Error('state')
   if(button(b.t)&&on)b.due=buttonTime(b.t)
   if(ext){
    const q=vec(b.p,d)
    if(!valid(q)||w.get(q))throw Error('head')
    b.extended=true;b.since=-10;w.cells.set(key(q),fresh(q,'piston_head',d))
   }
  }
  if(obj.states!==undefined){
   if(!Array.isArray(obj.states)||obj.states.length>w.cells.size)throw Error('states')
   for(const [id,props] of obj.states){
    const b=w.cells.get(id)
    if(!b||b.props||!Number.isInteger(id))throw Error('state position')
    b.props=cleanState(props)
   }
  }
  if(obj.grids!==undefined){
   if(!Array.isArray(obj.grids)||obj.grids.length>w.cells.size)throw Error('grids')
   const seen=new Set()
   for(const row of obj.grids){
    if(!Array.isArray(row)||row.length!==2||!w.cells.has(row[0])||seen.has(row[0]))throw Error('grid')
    seen.add(row[0]);maskSlots(w.cells.get(row[0]),row[1])
   }
  }
  if(obj.edges!==undefined){
   if(!Array.isArray(obj.edges)||obj.edges.length>w.cells.size)throw Error('edges')
   for(const row of obj.edges){
    if(!Array.isArray(row)||row.length!==3||!row.every(Number.isInteger))throw Error('edge')
    const [id,high,delay]=row,b=w.cells.get(id)
    if(!b||!(dispenser(b.t)||crafter(b.t)||hatch(b.t)||b.t==='note_block')||![0,1].includes(high)||delay<0||delay>4||delay&&!dispenser(b.t)&&!crafter(b.t))throw Error('edge')
    b.high=!!high
    if(delay)w.schedule(b,delay)
   }
  }
  for(const b of w.cells.values())if(!w.supported(b))throw Error('support')
  w.settle()
  if(Array.isArray(obj.waiting))for(const id of obj.waiting){
   const b=w.cells.get(id)
   if(b&&piston(b.t)&&!!b.input!==b.extended){b.event=0;b.waiting=true}
  }
  return w
 }
}
function sample(id,version=latest){
 if(!canSample(id,version))throw Error('version')
 const w=new World(version),put=(x,y,z,t,d=0,f=4,n=1,on=false)=>w.put([x,y,z],t,d,f,n,on)
 const dust=(x,y,z)=>put(x,y,z,'redstone_wire')
 if(id===0){
  // Three delay lines share a real repeater clock driven by an inverted feedback loop.
  put(-6,0,0,'stone');put(-5,0,0,'redstone_torch',0,0)
  for(let x of [-8,-7,-5,-4])dust(x,0,-2)
  dust(-8,0,-1);dust(-8,0,0);put(-7,0,0,'repeater',0,4,3);dust(-4,0,-1)
  put(-6,0,-2,'repeater',2,4,4)
  dust(-4,0,0)
  for(let z=1;z<=4;z++)dust(-4,0,z)
  for(let z of [0,2,4]){
   put(-3,0,z,'repeater',0,4,z/2+1)
   for(let j=0;j<4;j++){
    let x=j*3-2
    for(let i=0;i<j;i++)put(x,i,z,j%2?'cyan_wool':'white_wool')
    dust(x,j,z)
    for(let i=0;i<=j;i++)put(x+1,i,z,i===j?'redstone_lamp':'glass')
    dust(x+1,j+1,z)
    for(let i=0;i<=j;i++)put(x+2,i,z,i===j?'stone':'glass')
    put(x+2,j+1,z,'repeater',0,4,1)
   }
   put(10,4,z,'redstone_lamp')
   for(let y=0;y<4;y++)put(10,y,z,'glass')
  }
 }else if(id===1){
  for(let i=0;i<3;i++){
   const h=i*2
   put(0,h,0,'stone');put(0,h+1,0,'redstone_torch')
   put(1,h+1,0,'redstone_lamp')
  }
  put(0,6,0,'redstone_lamp');put(-1,0,0,'lever',0,2)
 }else if(id===2){
  put(-4,0,0,'lever');dust(-3,0,0);put(-2,0,0,'sticky_piston',4)
  put(-2,1,0,'slime_block');put(-1,1,0,'slime_block');put(1,1,0,'honey_block');put(2,1,0,'honey_block')
  put(2,0,0,'sticky_piston',4);dust(3,0,0);put(4,0,0,'lever')
  for(let x of [-2,-1,1,2])put(x,2,0,'white_wool')
  put(-1,4,0,'observer',4);put(-1,5,0,'redstone_lamp')
 }else if(id===3){
  put(-4,0,0,'lever');for(let x of [-3,-2,-1,1,2])dust(x,0,0)
  put(0,0,0,'repeater');put(3,0,0,'redstone_lamp')
  put(0,0,1,'repeater',3);dust(0,0,2);put(0,0,3,'lever')
 }else if(id===4){
  put(-1,0,0,'barrel',0,4,12);put(0,0,0,'comparator',0,4,1,true)
  for(let x=1;x<=9;x++)dust(x,0,0)
  put(10,0,0,'redstone_lamp');put(0,0,1,'comparator',3);put(0,0,2,'barrel',0,4,5)
 }else if(id===11){
  for(const z of [-2,2]){
   put(-3,0,z,'lever',0,2);put(-2,0,z,'stone');put(-1,0,z,'redstone_torch',0,0)
  }
  for(let z=-2;z<=2;z++)dust(0,0,z)
  dust(1,0,0);put(2,0,0,'stone');put(3,0,0,'redstone_torch',0,0);put(4,0,0,'redstone_lamp')
 }else if(id===12){
  for(const [z,id] of [[-2,0],[0,16],[2,19]]){
   const b=put(-2,0,z,'hopper',2,4,0)
   inventory(b,[stack(id,1),0,0,0,0]);put(-1,0,z,'comparator')
   for(let x=0;x<3;x++)dust(x,0,z)
   put(3,0,z,'redstone_lamp')
  }
 }else if(id===10){
  // Comparator threshold 3 unlocks the lower hopper via a wall torch.
  const source=put(0,4,0,'barrel',4,4,0)
  inventory(source,[stack(1,8),stack(2,5),stack(1,4),stack(3,3),...Array(23).fill(0)])
  put(0,3,0,'hopper',1,4,0);put(0,3,1,'barrel',4,4,0)
  put(-1,3,0,'stone');put(-2,3,0,'lever',0,2,1,true)
  const filter=put(0,2,0,'hopper',3,4,0)
  inventory(filter,[stack(1,41),...Array(4).fill(stack(6,1))])
  inventory(put(0,1,0,'hopper',2,4,0),[stack(1,1),0,0,0,0]);put(-1,1,0,'barrel',4,4,0)
  put(1,1,0,'stone');put(1,2,0,'comparator')
  for(let x of [2,3]){put(x,1,0,x===2?'glass':'white_wool');dust(x,2,0)}
  put(4,0,0,'white_wool');dust(4,1,0)
  put(3,0,0,'repeater',2);put(2,0,0,'stone');put(1,0,0,'redstone_torch',0,2)
 }else if(id===8){
  put(-2,1,0,'barrel',4,4,2)
  put(-2,0,0,'hopper',0,4,0);put(-1,0,0,'barrel',4,4,0)
  put(-3,0,0,'lever',0,4,1,true)
  put(0,0,0,'comparator');dust(1,0,0);put(2,0,0,'redstone_lamp')
 }else if(id===9){
  if(!available(version,'copper_bulb'))throw Error('version')
  put(-2,0,0,'stone_button');put(-1,0,0,'copper_bulb');put(0,0,0,'comparator')
  dust(1,0,0);put(2,0,0,'redstone_lamp')
 }else if(id===19){
  // Two independent 9-strength thresholds. One enabled input hopper, no clocks.
  const source=put(0,2,0,'barrel',4,4,0)
  inventory(source,[stack(22,64),stack(22,17),...Array(25).fill(0)])
  put(0,1,0,'hopper',5,4,0)
  put(-2,1,0,'stone');put(-1,1,0,'lever',0,0,1,true)
  put(0,0,0,'crafter',3,4,0)
  put(0,0,-1,'hopper',3,4,0)
  put(0,0,-2,'crafter',4,4,0)
  put(0,1,-2,'barrel',4,4,0)
  for(const [x,z,d] of [[0,1,1],[-1,1,0],[0,-3,3],[1,-3,2]])put(x,0,z,'comparator',d)
  for(const [x,z] of [[-2,1],[2,-3]])maskSlots(put(x,0,z,'crafter',0,4,0),511)
  for(const [x,z] of [[0,2],[1,2],[2,2],[2,1],[2,0],[1,0], [0,-4],[-1,-4],[-2,-4],[-2,-3],[-2,-2],[-1,-2]])dust(x,0,z)
 }else if(id===15){
  const prototype=sample(10,version)
  for(const z of [-4,0,4]){
   const item=z<0?1:z===0?2:3
   for(const b of prototype.cells.values()){
    const [x,y]=b.p
    if(b.p[2]||y>=3)continue
    const copy=put(x,y,z,b.t,b.d,b.f,b.n,b.on)
    if(b.t==='hopper')inventory(copy,[stack(item,y===2?41:1),...Array(4).fill(y===2?stack(6,1):0)])
   }
  }
  for(let z=-4;z<=4;z++)put(0,3,z,'hopper',1,4,0)
  put(0,3,5,'barrel',4,4,0)
  put(-1,3,-4,'stone');put(-2,3,-4,'lever',0,2,1,true)
  const src=put(0,4,-4,'barrel',4,4,0)
  inventory(src,[stack(1,8),stack(2,7),stack(3,6),stack(0,5),...Array(23).fill(0)])
 }else if(id===16){
  put(-5,0,0,'stone_button')
  for(let x=-4;x<4;x+=2){
   put(x,0,0,'copper_bulb');put(x+1,0,0,'comparator')
   
  }
 }else if(id===17){
  for(const [x,d] of [[-3,0],[2,2]]){
   for(let y=0;y<2;y++){
    put(x,y,0,'sticky_piston',d);put(x+(d?-1:1),y,0,'glass')
   }
   for(let z=-2;z<=0;z++){put(x+(d?2:-2),0,z,'stone');dust(x+(d?2:-2),1,z)}
   put(x+(d?1:-1),0,0,'stone');dust(x+(d?1:-1),1,0)
  }
  for(let x=-4;x<=3;x++){put(x,0,-2,'stone');dust(x,1,-2)}
  put(0,0,-3,'stone');put(0,1,-3,'lever')
 }else if(id===18){
  put(-8,0,0,'daylight_detector',0,4,9)
  for(let x=-7;x<=7;x++){dust(x,0,0);put(x,0,x%2?-1:1,'repeater',x%2?3:1);put(x,0,x%2?-2:2,'redstone_lamp')}
 }else if(id===13){
  put(-4,0,-3,'oak_button');dust(-3,0,-3);put(-2,0,-3,'oxidized_copper_bulb')
  put(-4,0,-1,'oak_pressure_plate',0,4,1,true);dust(-3,0,-1)
  put(-2,0,-1,'iron_door',0,4,2);put(-2,1,-1,'iron_door',0,4,3)
  put(-4,0,0,'oak_trapdoor',1)
  put(-4,0,2,'composter',0,4,5);put(-3,0,2,'comparator')
  for(let i=-2;i<3;i++)dust(i,0,2)
  put(3,0,2,'redstone_lamp')
  put(1,0,-2,'stone_button');put(2,0,-2,'dropper',0,4,0);put(3,0,-2,'chest',1,4,0)
  inventory(w.get([2,0,-2]),[stack(3,9),...Array(8).fill(0)])
 }else if(id===14){
  put(-5,0,-2,'lever',0,4,1,true)
  for(let i=-5;i<6;i++)put(i,0,-1,'powered_rail')
  put(-1,0,1,'detector_rail');put(0,0,1,'redstone_lamp')
 }else if(id===5){
  put(0,0,0,'piston');put(1,0,0,'stone');put(0,2,0,'stone');put(0,3,0,'lever')
 }
 w.settle();return w
}
if(typeof module!=='undefined')module.exports={craftRules,recipeFor,maskSlots,extraKind,operated,buttonTime,brightness,analog,profiles,canSample,modelOnly,generated,coreKinds,limitOf,fullness,stack,itemId,items,units,inventory,latest,releases,available,capacity,level,World,sample,key,vec,DIR,kinds,names,opp,thin,piston,diode,wire,torch,switcher,valid,solid}
