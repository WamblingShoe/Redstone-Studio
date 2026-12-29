'use strict'
// Original procedural materials. No game textures or external dependencies.
const cv=document.getElementById('scene')
let ctx=cv.getContext('2d')
let W,H,zoom=44,pan=[0,0],center=[0,0,0],yaw=.65,elev=.55,spin=false,levels=false,cut=23,grid=true,hits=[],aim=null,sceneTime=0
let camera,mat=new Map()
function basis(){
 const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(elev),k=Math.cos(elev)
 camera=[[c,0,-s],[s*v,-k,c*v],[s*k,v,c*k]]
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const add=(a,b,n=1)=>a.map((x,i)=>x+b[i]*n)
function pos(p){
 let v=add(p,center,-1)
 return [W/2+pan[0]+zoom*dot(v,camera[0]),H/2+pan[1]+zoom*dot(v,camera[1])]
}
function fit(){
 let cells=[...world.cells.values()]
 yaw=.64;elev=.55;pan=[0,0];basis();center=[0,0,0]
 if(!cells.length){zoom=Math.min(62,W/12,H/9);return}
 let coords=[[],[],[]]
 cells.forEach(b=>b.p.forEach((v,i)=>coords[i].push(v)))
 center=coords.map(a=>(Math.min(...a)+Math.max(...a))/2)
 let span=coords.map(a=>Math.max(...a)-Math.min(...a)+1)
 zoom=Math.max(5,Math.min(83,(W-46)/(Math.abs(camera[0][0])*span[0]+Math.abs(camera[0][2])*span[2]+2),(H-96)/(span.reduce((s,n,i)=>s+Math.abs(camera[1][i])*n,0)+1.4)))
}
function resize(){
 let r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio,1.8)
 W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)
}
function texture(id,face=4){
 const external=packFace(id,face)
 if(external)return external
 if(mat.has(id))return mat.get(id)
 let a=document.createElement('canvas');a.width=a.height=16;const g=a.getContext('2d')
 let seed=903
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function rim(r,c){rect(r,r,16-r*2,16-r*2,c)}
 const palette={sulfur:'#d9b444',cinnabar:'#ae4743',snow_bricks:'#deefff',hopper:'#414959',copper_bulb:'#cb7046',bulbOn:'#fb9652',stone:'#999faa',obsidian:'#392f52',white_wool:'#edeadd',red_wool:'#c44243',cyan_wool:'#238c9b',redstone_block:'#c7202f',glass:'#95d8fa35',slime_block:'#78d871',honey_block:'#f5ad3c',barrel:'#986139',target:'#f4daba',lamp:'#472f27',lit:'#783e21',case:'#626c7c',front:'#b57b49',green:'#73ac50',sensor:'#798392',back:'#4c5462',wood:'#b5773c',board:'#ddd5ca',metal:'#48505c',tip:'#ffb380',dark:'#76212e',pin:'#ff482f',pad:'#edbc67'}
 if(extraKind(id)){
  for(const c of id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0
  const tones={light_blue:'71bfe8',light_gray:'b8b8b4',dark_oak:'533720',white:'eceae5',black:'282733',red:'be3930',blue:'394aa0',purple:'8046b8',green:'556e29',orange:'e47f29',pink:'e998b7',lime:'85c63c',yellow:'f4c73e',magenta:'bd52b2',brown:'825239',cyan:'227c89',gray:'626875',oak:'bd965e',spruce:'795333',birch:'e1d39c',jungle:'b87854',cherry:'efb8b8',mangrove:'853a39',bamboo:'d6b458',acacia:'bb5f39',warped:'368e80',crimson:'802f54',diamond:'4cddcd',emerald:'32c968',copper:'ce794f',gold:'f3cd4a',iron:'d5ceca',lapis:'37589d',coal:'252632',netherite:'534951',quartz:'eae1d8',deepslate:'454958',sand:'e5d7a1',sandstone:'e4ceb0',stone:'939799',cobblestone:'85868a',dirt:'865837',grass:'78a844',bricks:'ab5a46',water:'4786ce',lava:'ed631c',leaves:'569844',ice:'91caee',snow:'eaf6ff',sculk:'13494b',obsidian:'432752',nether:'633233',tuff:'72837d',sulfur:'e4bf49',cinnabar:'ad483e'}
  const k=Object.keys(tones).find(k=>('_'+id+'_').includes('_'+k+'_'))
  const color=id==='grass_block'?'#6c9c42':id==='tnt'?'#d44532':id==='bookshelf'?'#a56d49':id==='glowstone'?'#f7b947':id.includes('prismarine')?'#5ea59a':id.includes('amethyst')?'#a373d3':id.includes('mud')?'#655143':id.includes('basalt')?'#515164':id.includes('sandstone')?'#debe88':id.includes('redstone')?'#df3232':/^trapped_chest$|^chest$/.test(id)?'#be803a':id==='ender_chest'?'#21535a':/dropper|dispenser|furnace|piston|anvil|cauldron|bedrock/.test(id)?'#565968':/note_block|composter|jukebox/.test(id)?'#8f5331':/oxidized/.test(id)?'#49a48d':/weathered/.test(id)?'#77a08a':/leaves/.test(id)?'#639345':k?'#'+tones[k]:'hsl('+seed%360+' 23% 46%)'
  const ore=id.endsWith('_ore')
  rim(0,ore?id.startsWith('deepslate')?'#434650':'#84858c':color)
  if(/glass|^water$/.test(id)){g.clearRect(1,1,14,14);g.globalAlpha=.38;rim(1,color);g.globalAlpha=1}
  for(let i=0;i<48;i++)rect(~~(rnd()*16),~~(rnd()*16),1+~~(rnd()*3),1,rnd()<.55?'#0000001f':'#ffffff21')
  if(ore)for(let i=0;i<10;i++)rect(~~(rnd()*15),~~(rnd()*15),2,2,color)
  if(/brick|planks|tiles/.test(id))for(let y=3;y<16;y+=4){rect(0,y,16,1,'#15141c57');for(let x=y%8;x<16;x+=8)rect(x,y-3,1,3,'#15141c57')}
  if(/_log$|_wood$/.test(id))for(let x=0;x<16;x+=3)rect(x,0,1,16,'#2d16094d')
  if(/_block$/.test(id)){rect(0,0,16,1,'#ffffff45');rect(0,0,1,16,'#ffffff30');rect(0,15,16,1,'#00000035')}
  if(/_trapdoor$|_door$/.test(id)){
   for(let x of [2,9])for(let y of [2,9]){rect(x,y,5,5,'#110e244a');rect(x+1,y+1,4,4,'#ffffff25')}
   rect(12,7,2,2,'#191526')
  }
  if(id==='tnt'){rect(0,5,16,6,'#fae3c2');for(let x of [1,6,11]){rect(x,6,4,1,'#362329');rect(x+1,7,2,3,'#362329')}}
  if(id==='bookshelf')for(const y of [1,9])for(let x=1;x<16;x+=3)rect(x,y,2,6,['#446079','#a53334','#f3c464','#407651'][~~(rnd()*4)])
  if(/cobblestone|bedrock/.test(id))for(let j=0;j<20;j++)rect(~~(rnd()*16),~~(rnd()*16),4,3,'#0e0e1e4a')
  if(/torch|lantern|glowstone|light$/.test(id))for(let j=0;j<18;j++)rect(~~(rnd()*16),~~(rnd()*16),2,3,'#ffec95a1')
  if(chest(id)){rim(0,'#2a1816');rim(1,color);rect(0,5,16,2,'#34272a');rect(6,4,4,5,id==='trapped_chest'?'#f65044':'#d7e2e8');rect(7,6,2,2,'#493338')}
  if(boxStore(id)){rect(0,9,16,2,'#0e122c78');rect(4,8,8,4,color);rect(5,9,6,2,'#0f183359')}
  if(dispenser(id)||id.endsWith('furnace')){rim(1,'#737883');rim(3,'#414450');rect(5,6,6,5,'#161b25');rect(6,5,4,1,'#151826');if(id==='dropper')rect(5,10,6,2,'#a4a8ae')}
  if(id==='note_block'||id==='jukebox'){rim(1,'#482631');rim(2,color);for(let x=3;x<14;x+=3)for(let y=3;y<14;y+=3)rect(x,y,2,2,'#432024')}
  if(id==='daylight_detector'){rim(0,'#714937');for(let x of [1,6,11])for(let y of [1,6,11])rect(x,y,4,4,'#f8eaca')}
  if(id==='iron_door'){rect(0,0,16,16,'#afbbcc');rim(1,'#d1d7de');for(let x of [2,9])for(let y of [2,9]){rect(x,y,5,5,'#8894a8');rect(x+1,y+1,4,4,'#adb9cb')}}
  if(id==='cake'){rim(0,'#efca96');rect(0,0,16,8,'#fff2e4');for(let x of [1,6,12])rect(x,2+x%3,2,2,'#be3956')}
  if(/rail$/.test(id)){rim(0,'#322832');for(let y of [1,6,11])rect(0,y,16,3,'#af7647');for(let x of [2,11])rect(x,0,3,16,id==='powered_rail'?'#ffd558':'#c6c5cc')}
  if(/_terracotta$/.test(id))rim(0,'#692d2140')
  if(id.includes('glazed_'))for(let j=0;j<16;j++){rect(j,j,3,2,'#fff8df65');rect(15-j,j,2,2,'#26144460')}
  if(bulb(id)){rim(1,'#53382f');rim(2,color);for(let x of [3,9])for(let y of [3,9])rect(x,y,4,4,'#53302cc4')}
 }else rim(0,palette[id]||id)
 if(id==='hopper'){rim(1,'#858da2');rim(3,'#363e50');rim(5,'#182233')}
 if(id==='snow_bricks'){
  for(let y=3;y<16;y+=4){rect(0,y,16,1,'#aac8df');for(let x=y%8;x<16;x+=8)rect(x,y-3,1,3,'#bbd5e8')}
 }
 if(id==='copper_bulb'||id==='bulbOn'){
  rim(1,'#7f4030');rim(2,'#d98856');rim(3,'#523634')
  for(let x of [3,9])for(let y of [3,9])rect(x,y,4,4,id==='bulbOn'?'#ffed97':'#815745')
  rim(6,'#ad5434');rim(7,id==='bulbOn'?'#fffccd':'#4a2d28')
 }
 if(['sulfur','cinnabar','stone','obsidian','case','wood','barrel','front','green','slime_block','honey_block','white_wool','red_wool','cyan_wool','redstone_block','board'].includes(id)){
  for(let i=0;i<165;i++)rect(rnd()*16|0,rnd()*16|0,id.includes('wool')?1:1+(rnd()*4|0),1,rnd()>.5?'#ffffff14':'#06081313')
 }
 if(id==='lit'||id==='lamp'){
  const on=id==='lit'
  rim(1,on?'#ffc455':'#895638');rim(2,on?'#ff9637':'#53382f')
  for(let x of [3,9])for(let y of [3,9]){
   rect(x,y,4,4,on?'#fff5b4':'#ac7445');rect(x+1,y+1,2,2,on?'#fffde4':'#db956042')
  }
  rect(6,6,4,4,on?'#ffdf76':'#6c4a31')
 }
 if(id==='target')for(let i=0;i<4;i++)rim(i*2,i%2?'#c73b32':'#eecda5')
 if(id==='barrel'){for(let x of [1,5,10,14])rect(x,0,1,16,'#603d25');for(let y of [2,12])rect(0,y,16,2,'#443634')}
 if(id==='glass'){rim(0,'#b7eeff9c');rim(1,'#c9eeff14');g.clearRect(1,1,14,14);rect(1,1,14,14,'#86dffa18');for(let j of [3,4,5,10,11])rect(j,13-j,2,1,'#ddfbffab')}
 if(id==='sensor'){rim(1,'#979da6');rect(3,5,3,3,'#151c2d');rect(10,5,3,3,'#151c2d');rect(6,11,4,1,'#505364')}
 if(id==='back'||id==='pin'){rim(0,'#575d6b');rim(3,'#2c3037');rim(5,id==='pin'?'#ff5949':'#8e2924')}
 if(['front','green','case'].includes(id)){for(let i of [1,13])for(let j of [1,13])rect(i,j,2,2,'#363742')}
 if(['slime_block','honey_block','redstone_block'].includes(id)){rim(2,'#ffffff28');rim(4,'#08050b24')}
 mat.set(id,a);return a
}
function path(points,col,stroke,width=1){
 ctx.beginPath();for(let p of points)ctx.lineTo(...p);ctx.closePath()
 if(col){ctx.fillStyle=col;ctx.fill()}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function line(a,b,col,w){
 ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
}
function glow(p,col,r){
 const [x,y]=pos(p),n=r*zoom,f=ctx.createRadialGradient(x,y,0,x,y,n)
 f.addColorStop(0,col);f.addColorStop(1,'transparent');ctx.fillStyle=f;ctx.fillRect(x-n,y-n,n*2,n*2)
}
function sides(p,size){
 const out=[]
 for(let i=0;i<3;i++){
  const d=i===0?0:i===1?4:1,j=camera[2][i]>0?d:opp(d)
  if(Math.abs(camera[2][i])<.001)continue
  let c=vec(p,j,size[i]/2),axis=i===0?2:0,other=i===1?2:1
  const pts=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>{
   const q=c.slice();q[axis]+=size[axis]*u*.5;q[other]+=size[other]*v*.5;return pos(q)
  })
  out.push([pts,j])
 }
 return out
}
function cube(p,size,tex,b){
 for(let [points,d] of sides(p,size)){
  const id=typeof tex==='function'?tex(d):tex
  let [o,u,,v]=points
  ctx.save()
  ctx.transform((u[0]-o[0])/16,(u[1]-o[1])/16,(v[0]-o[0])/16,(v[1]-o[1])/16,o[0],o[1])
  ctx.imageSmoothingEnabled=false;ctx.drawImage(texture(id,d),0,0,16.04,16.04)
  if(d!==4&&id!=='glass'){ctx.fillStyle=d===5?'#10142291':d%2?'#131a324a':'#0d132423';ctx.fillRect(0,0,16,16)}
  ctx.restore()
  path(points,null,'#12192b30',.65)
  if(b)hits.push({points,d,b})
 }
}
// Grid occupancy remains discrete. Display positions interpolate over two game ticks.
let fraction=0,motionActive=false
function visualPosition(b){
 if(!b.slide)return b.p
 const left=Math.max(0,1-(world.tick-b.slide.start+fraction)/2)
 if(left)motionActive=true
 return vec(b.p,opp(b.slide.d),left)
}
function drawBlock(b,p=b.p){
 const {t,d,f,n,power}=b
 const axis=(j,a,b,c)=>j<4?j%2?[a,b,c]:[c,b,a]:[a,c,b]
 const box=(q,size,tex)=>cube(q,size,tex,b)
 const base=vec(p,5,.5),top=h=>vec(base,4,h)
 function torchModel(q,h,on){
  box(vec(q,4,h/2),[.13,h,.13],'wood')
  box(vec(q,4,h),[.22,.19,.22],on?'tip':'dark')
  if(on)glow(vec(q,4,h),'#ff3217ae',.42)
 }
 if(wire(t)){
  const col=power?'rgb('+(155+Math.round(power*6.6))+','+Math.round(power*4)+',37)':'#711827'
  const center=top(.025)
  for(let k of SIDES)if(b.mask&(1<<k)){
   const end=vec(center,k,.51)
   line(pos(center),pos(end),col,Math.max(1.7,zoom*.14))
   if(power)line(pos(center),pos(end),'#ffbb7d',Math.max(1,zoom*.032))
   if(b.up&(1<<k))line(pos(end),pos(vec(end,4)),col,zoom*.125)
  }
  box(center,[.26,.044,.26],power?'#ff7041':'#791824')
  if(power)glow(center,'#ff371963',.53)
  hits.push({points:sides(top(.04),[.91,.068,.91]).find(a=>a[1]>=4)?.[0]||[],b,d:4})
 }else if(diode(t)){
  box(top(.065),[1,.13,1],'board')
  const s=(d+1)%4
  line(pos(vec(top(.14),d,.38)),pos(vec(top(.14),opp(d),.35)),power?'#ef442c':'#793439',zoom*.075)
  torchModel(vec(top(.13),d,.31),.24,power>0)
  if(t==='repeater'){
   let q=vec(top(.13),opp(d),.02+(n-1)*.12)
   if(b.locked)box(vec(q,4,.12),axis(d,.82,.22,.19),'obsidian')
   else torchModel(q,.24,power>0)
  }else for(let j of [s,opp(s)])torchModel(vec(vec(top(.13),opp(d),.27),j,.24),.26,b.on||power>0)
 }else if(torch(t)){
  torchModel(f===4?base:vec(top(.24),opp(f),.29),f===4?.65:.47,!!power)
 }else if(switcher(t)){
  const a=vec(p,opp(f),.42)
  box(a,axis(f,.42,t==='lever'?.57:.32,t==='lever'?.16:b.on?.06:.16),t==='lever'||t==='stone_button'?'stone':t)
  if(t==='lever'){
   const k=f>=4?d:4
   for(let j=1;j<=5;j++)box(vec(vec(a,f,j*.105),k,(b.on?-1:1)*j*.052),[.124,.126,.124],j===5?'metal':'wood')
  }
 }else if(t==='piston_head'){
  box(vec(p,opp(d),.16),axis(d,.27,.27,.95),'wood')
  const root=world.near(b,opp(d))
  box(vec(p,d,.375),axis(d,1,1,.25),k=>k===d&&root?.t==='sticky_piston'?'green':'front')
 }else if(piston(t)){
  box(vec(p,opp(d),.125),axis(d,1,1,.75),'case')
  if(!b.extended){
   const reach=b.retracted===undefined?0:Math.max(0,1-(world.tick-b.retracted+fraction)/2)
   if(reach){
    motionActive=true
    box(vec(p,d,.25+reach/2),axis(d,.27,.27,reach),'wood')
   }
   box(vec(p,d,.375+reach),axis(d,1,1,.25),k=>k===d&&t==='sticky_piston'?'green':'front')
  }
 }else if(t==='observer'){
  box(p,[1,1,1],k=>k===d?(power?'pin':'back'):k===opp(d)?'sensor':'case')
  if(d<4){
   let q=top(1.005)
   path([pos(vec(q,d,.33)),pos(vec(vec(q,opp(d),.18),(d+1)%4,.19)),pos(vec(vec(q,opp(d),.18),(d+3)%4,.19))],'#e1e4ee')
  }
 }else if(t==='hopper'){
  box(vec(p,5,.075),[.63,.32,.63],'case')
  box(vec(vec(p,5,.36),d,d===5?0:.25),d===5?[.28,.28,.28]:axis(d,.28,.28,.5),'metal')
  box(vec(p,4,.28),[1,.44,1],k=>k===4?'hopper':'case')
  box(vec(p,4,.11),[1.01,.07,1.01],'metal')
 }else if(bulb(t)){
  if(b.on)glow(p,'#ffb25588',.55+brightness(t)*.075)
  box(p,[1,1,1],b.on?materialPack.has(t+'_lit')?t+'_lit':'bulbOn':t)
  if(b.on&&t!=='copper_bulb')box(top(.5),[1.012,.12,1.012],t)
  if(b.high)box(vec(p,4,.505),[.18,.018,.18],'pin')
 }else if(t==='redstone_lamp'){
  if(b.lit)glow(p,'#ffad385e',1.45)
  box(p,[1,1,1],b.lit?'lit':'lamp')
  if(b.lit)glow(p,'#ffbc4c55',1.15)
 }else if(plate(t)){
  box(top(b.on?.02:.04),[.9,b.on?.04:.08,.9],t)
  if(b.on)glow(top(.09),'#ff4a4155',.8)
 }else if(t==='grass_block'){
  box(top(.39),[1,.78,1],'dirt');box(top(.89),[1,.22,1],t)
 }else if(t==='daylight_detector'){
  box(top(.19),[1,.38,1],k=>k===4?t:'wood')
  if(b.on)box(top(.39),[.7,.02,.7],'#58649a')
 }else if(chest(t)){
  box(top(.34),[.89,.68,.89],k=>k===d?t:'barrel')
  if(b.on)box(vec(top(.84),opp(d),.33),axis(d,.89,.53,.2),t)
  else box(top(.765),[.9,.19,.9],'wood')
  box(vec(top(.58),d,.455),axis(d,.14,.21,.065),t==='trapped_chest'?'pin':'metal')
 }else if(crafter(t)){
  const running=b.craftedAt+6>world.tick,lit=running||b.high
  box(p,[1,1,1],k=>k===d?'case':k===4?'wood':'barrel')
  const face=vec(p,d,.508)
  box(face,axis(d,.69,.66,.03),lit?'pin':'#d7b179')
  box(vec(face,d,.022),axis(d,.55,.42,.04),'#211d26')
  box(vec(face,d,.047),axis(d,.38,.085,.02),running?'tip':'#524949')
  const normal=d===4?3:4
  for(let i=0;i<9;i++){
   const q=vec(p,normal,.516)
   q[0]+=(i%3-1)*.27;q[normal===4?2:1]+=(Math.floor(i/3)-1)*.27
   const color=b.disabled&1<<i?'#61312c':b.slots[i]?running?'tip':'#f7b347':'#332f35'
   box(q,axis(normal,.22,.22,.033),color)
  }
  if(running)glow(face,'#ffb03d99',.7)
 }else if(dispenser(t)){
  box(p,[1,1,1],k=>k===d?t:'case')
  box(vec(p,d,.505),axis(d,.32,.28,.014),b.fired!==undefined&&world.tick-b.fired<3?'pin':'#1a1b22')
 }else if(t==='note_block'){
  box(p,[1,1,1],t)
  if(b.played!==undefined&&world.tick-b.played<6)glow(top(1.15),'#81f1cd99',.65)
 }else if(rail(t)){
  for(const k of [-.36,0,.36])box(vec(top(.025),d,k),axis(d,.94,.05,.18),'wood')
  for(let side of [(d+1)%4,(d+3)%4])box(vec(top(.075),side,.29),axis(d,.11,.08,1),t==='rail'?'board':b.on?'#ff643a':t==='powered_rail'?'pad':'metal')
  if(t!=='rail')box(top(.065),axis(d,.25,.06,.36),b.on?'#ffaf58':'metal')
  if(b.on)glow(top(.09),'#ff4a4144',.66)
 }else if(door(t)){
  const dir=b.on?(d+(b.props?.hinge==='right'?3:1))%4:d
  box(vec(p,opp(dir),.406),axis(dir,1,1,.188),t)
  if(n!==3)box(vec(vec(top(.86),opp(dir),.29),(dir+1)%4,.31),[.11,.12,.11],'pad')
 }else if(hatch(t)){
  if(t.endsWith('_trapdoor')){
   if(b.on)box(vec(p,opp(d),.406),axis(d,1,1,.188),t)
   else box(top(b.props?.half==='top'?.906:.094),[1,.188,1],t)
  }else for(const side of [(d+1)%4,(d+3)%4]){
   const edge=vec(p,side,.425)
   box(edge,axis(d,.15,1,.2),t)
   for(const h of [.4,.8])box(vec(vec(vec(top(h),side,.425),b.on?d:opp(side),.21),4,0),axis(d,b.on?.1:.46,.14,b.on?.46:.1),t)
  }
 }else if(t==='composter'||t.endsWith('cauldron')){
  box(top(.1),[1,.2,1],t)
  const fill=t==='cauldron'?0:t==='lava_cauldron'?1:t==='composter'?n/8:n/3
  if(fill)box(top(.21+.7*fill),[.8,.04,.8],t==='composter'?'dirt':t.split('_')[0])
  for(const k of SIDES)box(vec(p,k,.435),axis(k,1,1,.13),t)
 }else if(t==='cake'){
  box(vec(top(.24),0,n/16),[.875-n/8,.48,.875],t)
 }else if(stairs(t)){
  const upside=b.props?.half==='top';box(top(upside?.75:.25),[1,.5,1],t);box(vec(top(upside?.25:.75),d,.25),axis(d,1,.5,.5),t)
 }else if(t.endsWith('_slab'))box(top(b.props?.type==='top'?.75:b.props?.type==='double'?.5:.25),[1,b.props?.type==='double'?1:.5,1],t)
 else if(/_carpet$|_pressure_plate$|rail$/.test(t))box(vec(p,5,.46),[1,.08,1],t)
 else if(thinPanel(t)){
  box(p,[.125,1,.125],t)
  for(const k of SIDES)if(paneSide(world,b,k))box(vec(p,k,.28125),axis(k,.125,1,.4375),t)
 }
 else if(t.endsWith('_fence')||t.endsWith('_wall')){
  const w=t.endsWith('_fence')?.28:.5
  box(p,[w,1,w],t)
  for(const k of SIDES){
   const a=world.near(b,k)?.t
   if(full(a)||a?.endsWith('_fence')||a?.endsWith('_wall')||hatch(a))for(const h of [.36,.76])box(vec(top(h),k,.3),axis(k,w*.72,w*.65,.4),t)
  }
 }
 else if(/_sapling$|_tulip$|_orchid$|^poppy$|^dandelion$|^allium$|_bush$|^fern$|_grass$/.test(t)){
  box(top(.28),[.08,.56,.08],'#44773e')
  for(const k of SIDES)box(vec(top(.26),k,.13),axis(k,.13,.09,.26),'#69a04d')
  box(top(.61),[.39,.31,.39],t)
 }
 else box(p,[1,1,1],t)
}
function scene(phase=0){
 fraction=phase;motionActive=false
 basis();hits=[]
 const bg=ctx.createRadialGradient(W*.5,H*.48,0,W*.5,H*.48,Math.max(W,H)*.69)
 bg.addColorStop(0,'#2c4052');bg.addColorStop(1,'#0c121e');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 if(grid){
  const y=-.501
  for(let i=-16.5;i<16;i++){
   let c=i===-.5?'#59828d88':(i+.5)%4===0?'#889db344':'#889db31e'
   line(pos([i,y,-16.5]),pos([i,y,15.5]),c,1)
   line(pos([-16.5,y,i]),pos([15.5,y,i]),c,1)
  }
  if(elev>0)for(let b of world.cells.values())if(b.p[1]<=cut){
   const [x,h,z]=visualPosition(b)
   path([[x-.47,y,z-.47],[x+.47,y,z-.47],[x+.47,y,z+.47],[x-.47,y,z+.47]].map(pos),h?'#030a151c':'#02051344')
  }
 }
 const sorted=[...world.cells.values()].filter(b=>b.p[1]<=cut).sort((a,b)=>dot(a.p,camera[2])-dot(b.p,camera[2]))
 for(let b of sorted){
  const visual=visualPosition(b),[x,y]=pos(visual)
  if(x<-zoom||x>W+zoom||y<-zoom||y>H+zoom)continue
  drawBlock(b,visual)
 }
 if(levels)for(const b of sorted)if(wire(b.t)||diode(b.t)){
  const [x,y]=pos(vec(b.p,5,.24))
  ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle='#0c1526de';ctx.fillRect(x-10,y-10,20,16)
  ctx.fillStyle=b.power?'#ffe9b0':'#b0c2dc';ctx.fillText(b.power,x,y+2)
 }
 for(let b of sorted)if(b.blocked||b.burn>world.tick){
  const [x,y]=pos(vec(b.p,4,.72));ctx.fillStyle='#ff5a47';ctx.textAlign='center';ctx.font='bold 19px monospace';ctx.fillText('!',x,y)
 }
 if(selected&&selected[1]<=cut&&world.get(selected)){
  for(let [points] of sides(visualPosition(world.get(selected)),[1.014,1.014,1.014]))path(points,null,'#8bdac8a6',1.25)
 }
 if(aim){
  if(aim.points)path(aim.points,'#8ccfff41','#c7e9ff',1.6)
  if(tool!=='use'&&tool!=='erase'&&aim.at){
   const ok=placement(aim)
   for(let [pts] of sides(aim.at,[.98,.98,.98]))path(pts,ok?'#73f8ca22':'#ff516528',ok?'#98ffdd':'#ff6969',1.3)
  }
 }
 if(typeof overlays==='function')overlays()
 draw12()
}
function ray(e){
 const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 for(let i=hits.length-1;i>=0;i--){
  const {points,b,d}=hits[i];let hit=false
  for(let j=0,k=points.length-1;j<points.length;k=j++){
   const [a,c]=points[j],[u,v]=points[k]
   if((c>y)!==(v>y)&&x<(u-a)*(y-c)/(v-c)+a)hit=!hit
  }
  if(hit)return {p:b.p,d,points,b,at:vec(b.p,d)}
 }
 if(Math.abs(camera[2][1])<.01)return null
 const v=add(add(center,camera[0],(x-W/2-pan[0])/zoom),camera[1],(y-H/2-pan[1])/zoom)
 const q=add(v,camera[2],(-.5-v[1])/camera[2][1]),at=[Math.round(q[0]),0,Math.round(q[2])]
 if(!valid(at))return null
 return {at,d:4,p:vec(at,5),points:[[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]].map(([u,w])=>pos([at[0]+u,-.5,at[2]+w]))}
}
