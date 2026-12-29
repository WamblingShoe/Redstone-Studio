'use strict'
// A plan is indexed by occupied coordinates. It never advances the live circuit.
function layout12(w){
 const parts=[...w.cells.values()].filter(b=>b.t!=='piston_head'&&!(door(b.t)&&b.n===3))
 const rank=b=>thin(b.t)?2:falling(b.t)||door(b.t)?1:0
 parts.sort((a,b)=>a.p[1]-b.p[1]||rank(a)-rank(b)||a.p[2]-b.p[2]||a.p[0]-b.p[0])
 const lo=[0,1,2].map(i=>parts.length?Math.min(...parts.map(b=>b.p[i])):0)
 const size=lo.map((n,i)=>parts.length?1+Math.max(...[...w.cells.values()].map(b=>b.p[i]))-n:0)
 const levels=[...new Set(parts.map(b=>b.p[1]))]
 const rel=(b,origin)=>b.p.map((n,i)=>n-lo[i]+origin[i])
 return {parts,lo,size,levels,rel}
}
function previewImport(w,name){
 const {parts,size}=layout12(w),stats=ui('div','','metrics12')
 dialog(tr('Revisar importación','Review import'),'')
 $('modal').classList.add('wide9')
 const root=$('content'),models=parts.filter(b=>modelOnly(b.t)),goods=parts.reduce((n,b)=>n+(b.count||0),0)
 for(const [count,caption] of [[size.join(' × '),'X / Y / Z'],[parts.length,tr('Piezas','Parts')],[goods,tr('Objetos','Items')],[models.length,tr('Maquetas','Models')]]){
  const cell=ui('div');cell.append(ui('strong',count),ui('small',caption));stats.append(cell)
 }
 root.append(ui('p',name+' · Java '+w.version),stats,ui('p',tr('Se abrirá en pausa. El diseño anterior queda en Deshacer. Los estados de las maquetas se conservan sin simular sus mecanismos.','Opens paused. Undo restores the previous build. Model states are kept without simulating their behavior.')))
 if(models.length)root.append(ui('p',[...new Set(models.map(b=>b.t))].slice(0,8).join(' · ')))
 const apply=makeButton(tr('Abrir en el taller','Open in editor'),()=>{loadWorld(w,7,true);playing=false;refresh();$('modal').close()})
 apply.className='hot'
 root.append(line9(apply,makeButton(tr('Cancelar','Cancel'),()=>$('modal').close())))
}
function plan12(){
 const {parts,lo,size,levels,rel}=layout12(world)
 if(!parts.length)return notice(tr('El mundo está vacío','Empty world'))
 dialog(tr('Plano de montaje','Assembly plan')+'   /   '+size.join(' × '),'')
 $('modal').classList.add('wide9','wide12')
 let id=2166136261
 for(const b of parts)for(const ch of [b.t,key(b.p),b.d,b.f,b.t==='repeater'?b.n:''].join('/'))id=Math.imul(id^ch.charCodeAt(0),16777619)>>>0
 const slot='rs.plan.'+world.version+'.'+id
 let memo={}
 try{memo=JSON.parse(readLocal(slot))||{}}catch{}
 const done=new Set(Array.isArray(memo.done)?memo.done:[])
 const origin=lo.map((v,i)=>numeric(Number.isInteger(memo.origin?.[i])?memo.origin[i]:v,-30000000,30000000))
 const base=()=>origin.map(el=>Math.trunc(Number(el.value)||0))
 const groups=new Map(levels.map(y=>[y,[]]))
 parts.forEach((b,i)=>groups.get(b.p[1]).push(i))
 let current=parts.findIndex(b=>!done.has(key(b.p)))
 if(current<0)current=0
 const stage=ui('div','','plan12'),left=ui('div'),detail=ui('section'),board=ui('div','','board12'),scroll=ui('div','','scroll12'),stats=ui('strong'),level=select9(levels.map(y=>[y,'Y '+y]),parts[current].p[1]),bar=ui('progress')
 bar.max=parts.length
 const button=(name,action)=>makeButton(name,action)
 const move=step=>{current=(current+step+parts.length)%parts.length;draw()}
 const prev=button('←',()=>move(-1)),next=button('→',()=>move(1))
 const persist=()=>storeLocal(slot,JSON.stringify({done:[...done],origin:base()}))
 const toggle=()=>{
  const k=key(parts[current].p)
  if(done.has(k))done.delete(k)
  else{
   done.add(k)
   for(let j=1;j<parts.length;j++){
    const i=(current+j)%parts.length
    if(!done.has(key(parts[i].p))){current=i;break}
   }
  }
  persist();draw()
 }
 const exportPlan=()=>{
  const rows=[['#','X','Y','Z','Block','State','Slots','Done'],...parts.map((b,i)=>[i+1,...rel(b,base()),b.t,stateName(blockState(world,b)),contents12(b),+done.has(key(b.p))])]
  csv9(rows,'assembly')
 }
 const nav=line9(prev,level,next,stats)
 scroll.append(board)
 left.append(nav,bar,scroll,ui('small',tr('↑ Norte −Z    ·    Este +X →    ·    tenue = soporte inferior','↑ North −Z    ·    East +X →    ·    faded = support below')))
 stage.append(left,detail)
 const header=line9(ui('span',tr('Esquina mínima en Java','Minimum corner in Java')),...origin.map((el,i)=>field9('XYZ'[i],el)),button('↓ CSV',exportPlan),button(tr('Tabla','Table'),()=>studioTab(3)))
 const floor=ui('p')
 $('content').append(header,floor,stage)
 const map=new Map(parts.map((b,i)=>[key(b.p),i]))
 function draw(){
  const target=parts[current],y=target.p[1],loc=rel(target,base()),indices=groups.get(y)
  level.value=y
  floor.textContent=lo[1]===0?tr('Prepara una base de piedra de ','Prepare a stone base of ')+size[0]+' × '+size[2]+tr(' bloques en Y = ',' blocks at Y = ')+(base()[1]-1)+'.':''
  floor.hidden=!floor.textContent
  stats.textContent=done.size+' / '+parts.length+tr(' colocados',' placed')
  bar.value=done.size
  board.replaceChildren()
  board.style.gridTemplateColumns='repeat('+size[0]+', minmax(0,1fr))'
  board.style.width='min(100%, calc('+size[0]+' * clamp(30px, '+(45/size[2])+'dvh, 68px)))'
  board.style.minWidth=(size[0]*30+10)+'px'
  level.children && Array.from(level.children).forEach((opt,i)=>opt.textContent='Y '+(levels[i]-lo[1]+base()[1]))
  for(let z=lo[2];z<lo[2]+size[2];z++)for(let x=lo[0];x<lo[0]+size[0];x++){
   const p=[x,y,z],i=map.get(key(p)),b=parts[i],below=world.get([x,y-1,z])
   const tile=b?button('',()=>{current=i;draw()}):ui('div')
   if(b){
    tile.append(icon(b.t))
    tile.title=label(b.t)+' · '+rel(b,base()).join(' ')
    if(done.has(key(p)))tile.append(ui('strong','✓'))
    else if(orientable(b.t))tile.append(ui('strong',['→','↓','←','↑','⊙','⊗'][b.d]))
    if(i===current)tile.className='here12'
   }else if(y>lo[1]&&below)tile.append(icon(below.t))
   board.append(tile)
  }
  const check=button(done.has(key(target.p))?tr('Desmarcar','Uncheck'):tr('✓ Colocado y siguiente','✓ Done and next'),toggle)
  check.className='hot'
  const state=blockState(world,target)
  detail.replaceChildren(ui('small','#'+(current+1)+' · Y '+loc[1]+' · '+indices.length+tr(' piezas',' parts')),icon(target.t),ui('h3',label(target.t)),ui('code',loc.map((v,i)=>'XYZ'[i]+' '+v).join('   ')),ui('p',stateName(state)),ui('p',contents12(target)),check,button(tr('Localizar en 3D','Locate in 3D'),()=>locate(target.p)))
  if(torch(target.t)||switcher(target.t))detail.append(ui('p',tr('Soporte al ','Support to ')+dirs()[opp(target.f)]))
  if(orientable(target.t))detail.append(ui('p',(target.t==='observer'||diode(target.t)?tr('Salida · ','Output · '):tr('Dirección · ','Facing · '))+dirs()[target.d]))
  if(modelOnly(target.t))detail.append(ui('small',tr('Maqueta · comprobar en Java','Model · verify in Java')))
  if(done.size===parts.length)detail.append(ui('p',tr('Montaje completado','Build complete')))
  if(board.children.length)board.children[(target.p[2]-lo[2])*size[0]+target.p[0]-lo[0]].scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
 level.onchange=()=>{const group=groups.get(+level.value);current=group.find(i=>!done.has(key(parts[i].p)))??group[0];draw()}
 for(const el of origin)el.onchange=()=>{if(!el.checkValidity())el.value=0;persist();draw()}
 draw()
}
function contents12(b){
 return (b.slots||[]).map((s,i)=>s?(i+1)+' · '+itemName(itemId(s))+' × '+units(s):b.disabled&1<<i?(i+1)+' × '+tr('Bloqueada','Disabled'):'').filter(Boolean).join(' / ')
}
// Compare frames by coordinate, including removals and piston motion.
function changes12(w,a,b){
 if(a===b)return []
 const changes=[]
 const keys=new Set([...a.keys(),...b.keys()])
 for(const k of keys){
  const u=a.get(k),v=b.get(k)
  const signal=x=>x?w.signal(x):0
  let reason
  if(!u||!v||u.t!==v.t)reason='block'
  else if(u.count!==v.count||u.disabled!==v.disabled||u.cycles!==v.cycles||u.slots&&u.slots.join()!==v.slots.join())reason='items'
  else if(u.extended!==v.extended||u.locked!==v.locked||u.on!==v.on||u.lit!==v.lit||u.high!==v.high)reason='state'
  else if(signal(u)!==signal(v))reason='power'
  else if(u.n!==v.n||u.d!==v.d||u.f!==v.f)reason='config'
  if(reason)changes.push({k,p:(v||u).p,t:(v||u).t,reason,before:u,after:v,from:signal(u),to:signal(v)})
 }
 return changes
}
function journal12(){
 playing=false;refresh()
 dialog(tr('Registro de cambios','Change log')+'   /   T '+world.tick,'')
 $('modal').classList.add('wide9')
 const root=$('content'),filter=select9([['*',tr('Todo','All')],['power',tr('Señales','Signals')],['items',tr('Inventarios','Inventories')],['block',tr('Movimiento','Movement')],['watch',tr('Sondas','Probes')]],'*')
 const query=ui('input'),body=ui('div'),count=ui('small')
 query.placeholder=tr('Bloque o coordenadas','Block or coordinates');query.type='search'
 const log=[]
 for(let i=index;i>0;i--){
  for(const rec of changes12(world,frames[i-1].cells,frames[i].cells))log.push({...rec,i,tick:frames[i].tick})
 }
 function draw(){
  const q=query.value.toLowerCase().trim(),scope=filter.value
  const entries=log.filter(r=>(scope==='*'||scope===r.reason||scope==='power'&&r.from!==r.to||scope==='watch'&&pins.some(p=>key(p)===r.k))&&[label(r.t),r.t,r.p.join(' ')].join(' ').toLowerCase().includes(q))
  function describe(r,b,n){
   if(!b)return '—'
   if(r.reason==='items')return b.count+' × '+contents12(b)
   if(r.reason==='block')return label(b.t)
   if(r.reason==='config')return dirs()[b.d]+' · '+b.n
   return String(n)+(b.locked?' 🔒':'')+(b.on||b.extended||b.lit?' ON':'')
  }
  const rows=[['T','XYZ',tr('Pieza','Part'),tr('Antes','Before'),tr('Después','After')],...entries.map(r=>[r.tick,r.p.join(' '),label(r.t),describe(r,r.before,r.from),describe(r,r.after,r.to)])]
  count.textContent=entries.length+tr(' cambios',' changes')
  body.replaceChildren()
  if(!entries.length){body.append(ui('p',tr('Sin cambios en el intervalo. Activa una entrada y pausa antes de que salga del historial.','No changes in this window. Toggle an input and pause before it leaves the timeline.')));return}
  body.append(table9(rows.slice(0,301),j=>{const r=entries[j];rewind(r.i);locate(r.p)}),makeButton('↓ CSV',()=>csv9(rows,'ticks')))
  if(entries.length>300)body.append(ui('small',tr('300 visibles · CSV completo','300 shown · full CSV')))
 }
 root.append(ui('p',tr('Pulsa ◎ para ir a la celda en ese tick. Editar desde allí sustituye los ticks posteriores.','Use ◎ to inspect a cell at that tick. Editing there replaces later ticks.')),line9(filter,query,count),body)
 filter.onchange=query.oninput=draw;draw()
}
let trace12=false,brush12=false,stroke12=null
function draw12(){
 if(!trace12&&!stroke12)return
 if(trace12){
  const prior=frames[index-1]
  if(prior)for(const e of changes12(world,prior.cells,world.cells)){
   if(e.p[1]>cut)continue
   const c=e.reason==='items'?'#ffbf6a':e.to>e.from?'#50f3ca':'#fb7686'
   for(const [pts] of sides(e.p,[1.03,1.03,1.03]))path(pts,c+'24',c,1.4)
  }
  for(const b of world.cells.values()){
   if(b.p[1]>cut)continue
   if(orientable(b.t)&&!stairs(b.t)&&!chest(b.t)&&!hatch(b.t)&&!rail(b.t)&&b.t!=='barrel'){
    const p=vec(b.p,4,diode(b.t)?-.03:.66)
    const a=pos(vec(p,b.d,-.27)),c=pos(vec(p,b.d,.34)),l=Math.hypot(c[0]-a[0],c[1]-a[1])
    if(l<6)continue
    const dx=(c[0]-a[0])/l,dy=(c[1]-a[1])/l,len=Math.min(10,l*.46),col=world.signal(b)?'#ffe199':'#a4e7ff'
    line(a,c,'#111526',5);line(a,c,col,2)
    for(const s of [-1,1])line(c,[c[0]-len*(dx+s*.55*dy),c[1]-len*(dy-s*.55*dx)],col,2)
   }
  }
  pins.forEach((p,i)=>{
   if(p[1]>cut)return
   const [x,y]=pos(vec(p,4,.85))
   ctx.fillStyle=colors[i];ctx.fillRect(x-18,y-9,36,18);ctx.fillStyle='#061629';ctx.font='bold 11px monospace';ctx.textAlign='center'
   ctx.fillText('ABC'[i]+' '+world.signal(world.get(p)),x,y+4)
  })
 }
 if(stroke12)for(const p of stroke12.points)for(const [pts] of sides(vec(p,5,.43),[.96,.14,.96]))path(pts,stroke12.ok?'#68e0c240':'#ff516540',stroke12.ok?'#63eaca':'#fa5a61',1)
}
function path12(w,a,b,t,zFirst=false){
 const p=a.slice(),points=[p.slice()]
 for(const i of zFirst?[2,0]:[0,2])while(p[i]!==b[i]){p[i]+=Math.sign(b[i]-p[i]);points.push(p.slice())}
 const ok=a[1]===b[1]&&available(w.version,t)&&points.every(q=>{
  const old=w.get(q)
  return valid(q)&&(old?old.t===t:w.supported(fresh(q,t)))
 })
 return {points,ok,t,a}
}
function endStroke12(){
 const stroke=stroke12;stroke12=null;dirty=true
 if(!stroke?.ok)return notice(tr('Ruta bloqueada o sin apoyo','Path blocked or unsupported'))
 const freshPoints=stroke.points.filter(p=>!world.get(p))
 if(!freshPoints.length)return
 before()
 for(const p of freshPoints)world.put(p,stroke.t)
 selected=freshPoints.at(-1);commit()
}
function setup12(){
 $('sandbox12').onclick=()=>sandbox12?finish12(false):start12()
 $('keep12').onclick=()=>finish12(true)
 $('restart12').onclick=()=>{if(isExample12())loadWorld(sample(active,world.version),active,true)}
 $('modules12').onclick=()=>modules12()
 const labels={
  storage12:['Caudal','Throughput'],map12:['Plano','Plan'],events12:['Cambios','Changes'],trace12:['Flujo','Flow'],brush12:['Trazar','Draw'],focus12:['Enfocar','Focus'],
  safe12:['Inspeccionar','Inspect'],gallery12:['Ejemplos','Examples']
 }
 for(const [id,pair] of Object.entries(labels))$(id).textContent=tr(...pair)
 $('storage12').onclick=transport12;$('map12').onclick=plan12;$('events12').onclick=journal12
 $('trace12').title=tr('Flechas de salida, sondas y cambios del último tick','Output arrows, probes and last-tick changes')
 $('trace12').onclick=()=>{trace12=!trace12;$('trace12').classList.toggle('active',trace12);dirty=true}
 $('brush12').title=tr('Arrastra para trazar polvo o bloques. Mayús invierte el codo.','Drag to lay dust or blocks. Shift flips the corner.')
 $('brush12').onclick=()=>{
  if(brush12){choose('use');return}
  if(!wire(tool)&&!bulk.has(tool)||orientable(tool))choose('redstone_wire')
  brush12=tool==='redstone_wire'||bulk.has(tool)
  $('brush12').classList.toggle('active',brush12)
  if(brush12)notice(tr('Arrastra · Mayús cambia el codo · Esc termina','Drag · Shift flips bend · Esc exits'))
 }
 $('focus12').onclick=()=>{if(selected){center=selected.slice();pan=[0,0];zoom=Math.max(65,zoom);dirty=true}else fit()}
 $('safe12').onclick=()=>{choose('use');inspect12=true;$('safe12').classList.add('active');notice(tr('Selecciona sin activar · Esc para salir','Inspect without toggling · Esc to exit'))}
 $('gallery12').onclick=gallery12
}
let inspect12=false
function resetModes12(){
 brush12=inspect12=false;stroke12=null
 for(const id of ['brush12','safe12'])$(id).classList.remove('active')
}
// Thumbnails share the actual voxel renderer, with separate camera and hit targets.
function miniature12(build){
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=244
 const saved=[ctx,world,W,H,center,zoom,yaw,elev,pan,hits,camera,fraction,motionActive]
 try{
  ctx=canvas.getContext('2d');W=480;H=244;world=build;hits=[];fraction=1
  fit()
  const cells=[...build.cells.values()].sort((a,b)=>dot(a.p,camera[2])-dot(b.p,camera[2]))
  for(const b of cells)drawBlock(b)
 }finally{
  ;[ctx,world,W,H,center,zoom,yaw,elev,pan,hits,camera,fraction,motionActive]=saved
 }
 return canvas
}
function gallery12(){
 dialog(tr('Circuitos de ejemplo','Circuit gallery')+'  /  Java '+world.version,'')
 $('modal').classList.add('wide9','wide12')
 const grid=ui('div','','gallery12')
 const notes=[
  ['Bucle de repetidores con tres retardos','Repeater loop with three delays'],
  ['Inversión vertical de señales','Vertical signal inversion'],
  ['Empuje de slime y miel','Slime and honey lift'],
  ['Congela la salida por un lateral','Lock a repeater from the side'],
  ['Resta de dos niveles de inventario','Subtract two container levels'],
  ['Detecta una actualización pendiente','Detect a pending update'],
  ['Construye desde cero','Build from scratch'],[],
  ['Controla la transferencia de objetos','Control item transfers'],
  ['Guarda un bit con cada pulso','Latch one bit per pulse'],
  ['Ajusta el umbral del filtro de hierro','Adjust the iron filter threshold'],
  ['Prueba las cuatro combinaciones','Test all four combinations'],
  ['Compara objetos apilables y únicos','Compare stackable and single items'],
  ['Prueba el soltador y el compostador','Test a dropper and composter'],
  ['Mide el alcance de los raíles','Inspect powered rail reach'],
  ['Hierro, oro, diamante y descarte','Iron, gold, diamonds and overflow'],
  ['Cuenta hacia atrás de 15 a 0','Count down from 15 to 0'],
  ['Cuatro pistones con una palanca','Four pistons on one switch'],
  ['Convierte intensidad en luces','Convert power to lights'],
  ['81 pepitas → 9 lingotes → 1 bloque','81 nuggets → 9 ingots → 1 block']
 ]
 for(const i of [19,15,17,16,18,10,2,13,9,0,11,8,14,4,5,12,1,3,6]){
  if(!canSample(i,world.version))continue
  const w=sample(i,world.version)
  if([0,18,1,4,12,13].includes(i))for(let k=0;k<12;k++)w.step()
  const card=makeButton('',()=>{$('modal').close();loadWorld(sample(i,world.version),i,true);refresh()})
  card.append(miniature12(w),ui('strong',demoNames12[i]),ui('span',tr(...notes[i])),ui('small',w.cells.size+tr(' piezas',' parts')))
  grid.append(card)
 }
 $('content').append(grid)
}
function guided12(){
 const id=world.tutorial,anchor={19:[-1,1,0],15:[-2,3,-4],16:[-5,0,0],17:[0,1,-3],18:[-8,0,0]}[id]
 if(!anchor)return false
 const input=world.get(anchor)
 if(!input||!interactive(input.t))return false
 $('lesson').hidden=false
 let msg,action
 if(id===19){
  const left=(world.get([0,2,0])?.count||0)+(world.get([0,1,0])?.count||0)
  const n=world.get([0,0,0])?.cycles||0,k=world.get([0,1,-2])?.count||0
  msg=tr('Oro · ','Gold · ')+left+tr(' pepitas en cola',' nuggets queued')+'\n'+n+tr(' lingotes · ',' ingots · ')+k+tr(' bloques',' blocks')
  action=input.on?tr('Iniciar fabricación','Start crafting'):tr('Cerrar entrada','Lock input')
 }else if(id===15){
  const outputs=[-4,0,4].map(z=>world.get([-1,1,z])?.count||0)
  msg=tr('Hierro · Oro · Diamante · Resto','Iron · Gold · Diamond · Other')+'\n'+[...outputs,world.get([0,3,5])?.count||0].join('   /   ')+'\n'+tr('Entrada · ','Input · ')+(world.get([0,4,-4])?.count||0)
  action=input.on?tr('Iniciar clasificación','Start sorting'):tr('Cerrar entrada','Lock input')
 }else if(id===16){
  const bits=[2,0,-2,-4].map(x=>+!!world.get([x,0,0])?.on).join('')
  msg=tr('Contador descendente','Down counter')+'\n'+bits+'  →  '+parseInt(bits,2)
  action=tr('Enviar pulso','Send pulse')
 }else if(id===17){
  msg=tr('Pistones extendidos','Extended pistons')+' · '+[...world.cells.values()].filter(b=>b.extended).length+' / 4'
  action=input.on?tr('Abrir puerta','Open door'):tr('Cerrar puerta','Close door')
 }else{
  msg=tr('Iluminación simulada · ajusta el nivel en el inspector','Simulated daylight · set the level in the inspector')+'\n'+input.power+' / 15'
  action=tr('Invertir sensor','Invert sensor')
 }
 $('qcText').textContent=msg;$('qcAction').textContent=action
 $('qcAction').disabled=button(input.t)&&input.on
 return input
}
let demoNames12=[]

function transport12(){
 stopLab()
 dialog(tr('Caudal de inventarios','Inventory throughput')+'   /   Java '+world.version,'')
 $('modal').classList.add('wide9','wide12')
 const root=$('content'),cells=[...world.cells.values()],max=Math.min(2400,Math.floor(600000/Math.max(1,cells.length)))
 if(!cells.some(b=>container(b.t))){
  root.append(ui('p',tr('Añade tolvas o contenedores para medir el transporte.','Add hoppers or storage to measure transfers.')),makeButton(tr('Ver ejemplos','Browse examples'),gallery12));return
 }
 const list=cells.filter(b=>b.t==='lever'),duration=numeric(Math.min(world.tutorial===19?720:400,max),1,max)
 const lever=select9([['-',tr('Sin cambios','No changes')],...list.map(b=>[key(b.p),tr('Accionar ','Toggle ')+b.p.join(' ')])],(world.tutorial===19||world.tutorial===15||world.tutorial===10||world.tutorial===8)&&list[0]?.on?key(list[0].p):'-')
 const settings=ui('details','','load13'),factory=world.tutorial===19
 const sources=cells.filter(b=>container(b.t)&&!crafter(b.t)&&!paired(b)).sort((a,b)=>b.count-a.count)
 const source=select9([['-',tr('Usar contenido actual','Keep original contents')],...sources.map(b=>[key(b.p),label(b.t)+' · '+b.p.join(' ')])],'-')
 const product=select9(items.flatMap((s,id)=>itemAllowed13(world.version,id)?[[id,itemName(id)]]:[]).sort((a,b)=>a[1].localeCompare(b[1])),factory?22:0)
 const quantity=numeric(factory?81:64,0,1728)
 source.setAttribute('aria-label',tr('Inventario de prueba','Test inventory'))
 product.setAttribute('aria-label',tr('Objeto de prueba','Test item'))
 settings.append(ui('summary',tr('Probar otra carga','Try a different load')),line9(source,product,field9(tr('Cantidad','Count'),quantity)),ui('p',tr('Se sustituye el contenido de un inventario solo en la copia.','Replaces one inventory only in the test copy.')))
 const presets=ui('div','','fields9')
 if(factory&&world.get([0,2,0])?.t==='barrel'){
  for(const [id,n,name] of [[22,80,tr('Oro · 80','Gold · 80')],[22,81,tr('Oro · 81','Gold · 81')],[22,243,tr('Oro · 243','Gold · 243')],[23,162,tr('Hierro · 162','Iron · 162')]]){
   presets.append(makeButton(name,()=>{
    source.value=String(key([0,2,0]));product.value=String(id);quantity.value=n
    update();duration.value=Math.min(max,n*8+72)
   }))
  }
  settings.append(presets)
 }
 function update(){
  const target=source.value==='-'?null:world.cells.get(+source.value)
  product.disabled=quantity.disabled=!target
  if(target)quantity.max=target.slots.length*limitOf(+product.value)
  result.replaceChildren()
  stopLab()
 }
 const result=ui('div'),run=makeButton(tr('Ejecutar prueba','Run test'),()=>{
  if(!duration.checkValidity()||!+duration.value){duration.reportValidity();return}
  if(!quantity.disabled&&(!quantity.checkValidity()||quantity.value==='')){quantity.reportValidity();return}
  const load=source.value==='-'?null:{key:+source.value,id:+product.value,n:+quantity.value}
  stopLab();result.textContent=tr('Calculando…','Running…')
  const worker=runningLab=new Worker('runner.js?v=13.1')
  worker.onerror=()=>{stopLab();result.textContent=tr('No se pudo completar la prueba','Test failed')}
  worker.onmessage=e=>{
   stopLab()
   const {ticks,balanced,total,rows,routes,crafts}=e.data
   const lost=crafts.reduce((n,r)=>n+r.lost,0)
   const headings=[tr('Inventario','Storage'),tr('Inicio','Start'),'↓','↑',tr('Fin','End'),tr('Bloqueo','Locked'),tr('Espera','Stalled'),tr('Cambio neto','Net change')]
   rows.sort((a,b)=>Math.abs(b.end-b.start)-Math.abs(a.end-a.start))
   const report=[headings,...rows.map(r=>[label(r.t)+' · '+r.p.join(' '),r.start,r.in,r.out,r.end,r.locked,r.blocked,r.net.map((n,i)=>n?(n>0?'+':'')+n+' '+itemName(i):'').filter(Boolean).join(', ')])]
   const detail=[['A','B',tr('Objeto','Item'),'×',tr('Primero','First'),tr('Último','Last'),tr('Objetos/h','Items/h')],...routes.map(r=>[r.a.join(' '),r.b.join(' '),itemName(r.id),r.count,r.first,r.last,Math.round(r.count*72000/ticks)])]
   const summary=ui('div','','metrics12')
   for(const [k,v] of [[tr('Objetos al inicio','Starting items'),total],[tr('Rutas','Routes'),routes.length],[tr('Tiempo','Time'),ticks/20+' s'],[tr('Balance','Balance'),lost?'⚠ −'+lost:balanced?'✓ OK':'⚠']]){
    const cell=ui('div');cell.append(ui('strong',v),ui('small',k));summary.append(cell)
   }
   const highlights=ui('div','','destinations12')
   for(const r of rows.filter(r=>r.in>0&&!r.out&&r.t!=='hopper'&&!crafter(r.t)).slice(0,12)){
    const card=makeButton('',()=>locate(r.p))
    card.append(icon(r.t),ui('span',r.net.map((n,i)=>n>0?'+'+n+' '+itemName(i):'').filter(Boolean).join(', ')),ui('small',r.p.join(' ')+' · T+'+r.last))
    highlights.append(card)
   }
   const production=ui('div')
   if(crafts.length){
    const batch=new Map()
    for(const c of crafts)batch.set(c.id,(batch.get(c.id)||0)+c.amount)
    const log=[['Tick','X','Y','Z',tr('Ingredientes','Ingredients'),tr('Producto','Product'),tr('Cantidad','Amount'),tr('Expulsados','Ejected')],...crafts.map(c=>[c.t,...c.p,c.spent.map(i=>items[i]).join(' '),items[c.id],c.amount,c.lost])]
    const track=ui('div','','track13')
    for(const c of crafts.slice(0,100)){
     const event=makeButton('',()=>locate(c.p))
     event.title=tr('Ir al fabricador · ','Locate crafter · ')+c.p.join(' ')+' · T+'+c.t
     event.setAttribute('aria-label',itemName(c.id)+' · T+'+c.t)
     event.append(ui('span','T+'+c.t),ui('b',c.amount+' × '+itemName(c.id)))
     if(c.lost)event.className='loss13'
     track.append(event)
    }
    production.append(ui('strong',tr('Fabricación · ','Crafts · ')+[...batch].map(([id,n])=>n+' × '+itemName(id)).join('  →  ')),ui('p',tr('Balance ajustado por recetas. Objetos expulsados sin recoger · ','Balance adjusted for recipes. Uncollected output · ')+lost),track,makeButton(tr('↓ CSV de fabricación','↓ Crafting CSV'),()=>csv9(log,'crafts')))
   }
   result.replaceChildren(summary,highlights,production,ui('p',tr('↓ Recibidos · ↑ Enviados. Bloqueo y espera se miden en ticks. La espera cuenta tolvas con objetos listas para transferir que no pudieron vaciarse.','↓ Received · ↑ Sent. Lock and stall times in ticks. Stalled hoppers had items ready but could not unload.')),table9(report.slice(0,301),i=>locate(rows[i].p)),makeButton('↓ CSV',()=>csv9(report,'storage')))
   if(routes.length)result.append(ui('p',tr('Rutas entre celdas. La tasa extrapola el intervalo completo a 20 t/s, incluidos los periodos sin entrada.','Routes between cells. Rates extrapolate the entire test at 20 t/s, including idle periods.')),table9(detail.slice(0,301)),makeButton('↓ CSV',()=>csv9(detail,'transfers')))
   else result.append(ui('p',tr('Sin transferencias. Comprueba las palancas, los filtros y la dirección de salida.','No moves. Check lever settings, filters and facing.')))
  }
  worker.postMessage({transport:true,args:[+duration.value,lever.value==='-'?null:+lever.value,load],version:world.version,cells:world.cells,serial:world.serial,tick:world.tick})
 })
 run.className='hot'
 quantity.required=true
 for(const field of [source,product,quantity,duration,lever])field.oninput=update
 update()
 root.append(ui('p',tr('La prueba usa una copia del circuito. Elige si quieres cambiar una palanca al inicio.','Runs on a copy of the circuit. Optionally flip one lever at the start.')),settings,line9(field9('Ticks · 1–'+max,duration),lever,run),result)
}

let sandbox12=null
const isExample12=()=>active!==6&&active!==7
function status12(){
 const trial=!!sandbox12,example=isExample12()
 $('restart12').hidden=!example
 $('restart12').title=tr('Reiniciar ejemplo','Reset example')
 $('restart12').setAttribute('aria-label',$('restart12').title)
 $('modules12').textContent=tr('Módulos','Modules')
 $('sandbox12').textContent=trial?tr('↶ Volver','↶ Return'):tr('Ensayar','Sandbox')
 $('sandbox12').title=trial?tr('Descartar ensayo y volver al instante inicial','Discard trial and restore the starting tick'):tr('Probar sobre una copia temporal','Experiment on a temporary copy')
 $('keep12').hidden=!trial
 $('keep12').textContent=tr('Aplicar ensayo','Keep trial')
 $('sandbox12').classList.toggle('trial12',trial)
 if(trial||example)$('save9').textContent=trial?tr('Ensayo temporal','Temporary'):tr('Ejemplo','Example')
}
function start12(){
 if(sandbox12)return
 sandbox12={world,undo,redo,frames,index,active,pins,watch,selected,clip,tool,direction,cut,center,zoom,pan,yaw,elev,playing,spin,trace12,status:$('save9').textContent}
 world=Object.assign(new World(world.version),structuredClone(world))
 pins=structuredClone(pins);clip=structuredClone(clip);pan=pan.slice();center=center.slice()
 frames=[];index=0;record();undo=[];redo=[];playing=true;choose('use')
 notice(tr('Ensayo temporal · Volver recupera el circuito original','Temporary trial · Return restores the original circuit'))
}
function finish12(keep){
 if(!sandbox12)return
 const orig=sandbox12
 sandbox12=null;idleFrame12=null;aim=null
 if(keep){
  undo=orig.undo;undo.push(historyEntry12(orig.world,orig.active));if(undo.length>48)undo.shift()
  redo=[];playing=false;save()
 }else{
  ;({world,undo,redo,frames,index,active,pins,watch,selected,clip,tool,direction,cut,center,zoom,pan,yaw,elev,playing,spin,trace12}=orig)
  $('limit').value=cut
  $('trace12').classList.toggle('active',trace12)
  $('save9').textContent=orig.status
 }
 mode='';boxA=boxB=anchor=null;resetModes12();language();refresh()
 notice(keep?tr('Ensayo aplicado','Trial applied'):tr('Restaurado el tick ','Restored tick ')+world.tick)
}
function historyEntry12(w,id){
 return {raw:w.encode(),id,tutorial:w.tutorial,qcDemo:w.qcDemo}
}

// Reusable modules use the project codec and never store executable content.
// Normalize to the build floor so the module is independent of its origin.
function moduleWorld12(w,a,b){
 const cells=[...w.cells.values()].filter(c=>!a||atBox(c.p,a,b))
 if(!cells.length)throw Error('empty')
 const lo=[0,1,2].map(i=>Math.min(...cells.map(c=>c.p[i])))
 const out=new World(w.version)
 out.tick=w.tick
 for(const block of cells){
  if(block.busy>w.tick||block.slide)throw Error('moving')
  if(block.t==='piston_head'&&!piston(w.near(block,opp(block.d))?.t))throw Error('piston')
  const c=structuredClone(block)
  c.p=add(c.p,lo,-1);c.p[0]-=16;c.p[2]-=16
  out.cells.set(key(c.p),c)
 }
 const decoded=World.decode(out.encode())
 if(decoded.cells.size!==out.cells.size||[...out.cells].some(([k,c])=>decoded.cells.get(k)?.t!==c.t))throw Error('incomplete')
 return decoded
}
function moduleClip12(w,version){
 const cells=[...w.cells.values()]
 if(!cells.length||cells.some(b=>!available(version,b.t)||!stockAllowed13(version,b)))throw Error('version')
 const lo=[0,1,2].map(i=>Math.min(...cells.map(c=>c.p[i])))
 const size=lo.map((n,i)=>Math.max(...cells.map(c=>c.p[i]))-n+1)
 return {size,data:cells.map(b=>({...structuredClone(b),p:add(b.p,lo,-1)}))}
}
function insert12(w){
 try{clip=moduleClip12(w,world.version)}catch{return notice(tr('Versión incompatible','Incompatible version'))}
 $('modal').close();begin('paste')
 const [dx,,dz]=clip.size
 anchor=[-Math.floor(dx/2),0,-Math.floor(dz/2)]
 if(!trial())anchor=null
 refresh()
 notice(tr('Elige destino · R gira · Pegar aquí confirma','Choose destination · R rotates · Place here confirms'))
}
function modules12(){
 const slot='rs.modules.1'
 let entries=[]
 try{const x=JSON.parse(readLocal(slot));if(Array.isArray(x))entries=x}catch{}
 const partial=mode==='select'&&boxA&&boxB
 dialog(tr('Biblioteca de módulos','Module library'),'')
 $('modal').classList.add('wide9','wide12')
 const root=$('content'),grid=ui('div','','gallery12'),name=ui('input'),error=ui('p')
 name.type='text';name.maxLength=50;name.placeholder=tr('Nombre del módulo','Module name')
 error.className='error12'
 const save=makeButton(partial?tr('Guardar selección','Save selection'):tr('Guardar montaje','Save build'),()=>{
  if(!name.value.trim()){name.focus();return}
  try{
   const w=moduleWorld12(world,partial?boxA:null,boxB)
   const record={name:name.value.trim().slice(0,50),data:w.encode()}
   if(storeLocal(slot,JSON.stringify([record,...entries])))modules12()
   else error.textContent=tr('Sin espacio local','Local storage full')
  }catch{error.textContent=tr('Selecciona el mecanismo completo con sus soportes y espera a que termine el movimiento.','Include the complete assembly and supports, and wait until motion stops.')}
 })
 save.disabled=!world.cells.size;save.className='hot'
 const select=makeButton(tr('Marcar dos esquinas','Mark two corners'),()=>{$('modal').close();begin('select')})
 root.append(ui('p',tr('Guarda todo el circuito o marca dos esquinas en 3D. Pulsa una tarjeta para colocar una copia en el mundo actual. Se conservan las ranuras y la orientación.','Save the whole build or mark two corners in 3D. Pick a card to insert a copy in this world. Slots and orientation are retained.')),line9(name,save,select),error,grid)
 function card(w,title,i){
  const wrap=ui('div','','module12')
  if(w){
   const el=makeButton('',()=>insert12(w)),{size,parts}=layout12(w)
   el.disabled=parts.some(c=>!available(world.version,c.t)||!stockAllowed13(world.version,c))
   el.append(miniature12(w),ui('strong',title),ui('span',size.join(' × ')+' · '+parts.length+tr(' piezas',' parts')),ui('small',el.disabled?tr('Versión incompatible','Incompatible version'):i===undefined?tr('Insertar plantilla','Insert template'):tr('Insertar copia','Insert copy')))
   wrap.append(el)
  }else wrap.append(ui('p',title))
  if(i!==undefined){
   const remove=makeButton('×',()=>{
    if(confirm(tr('¿Eliminar módulo? ','Delete module? ')+title)&&storeLocal(slot,JSON.stringify(entries.filter((_,k)=>k!==i))))modules12()
   })
   remove.title=tr('Eliminar módulo','Delete module');wrap.append(remove)
  }
  grid.append(wrap)
 }
 entries.forEach((v,i)=>{
  try{card(World.decode(v.data),v.name,i)}catch{card(null,tr('Módulo incompatible','Incompatible module'),i)}
 })
 for(const id of [19,10,17,11,16,8,2,9,4,18])if(canSample(id,world.version))card(sample(id,world.version),demoNames12[id])
}

function craftEditor13(b){
 const slots=b.slots.slice()
 let mask=b.disabled||0,at=0
 dialog(tr('Fabricador','Crafter')+'   /   '+b.p.join('  '),'')
 $('modal').classList.add('wide9','wide12')
 const root=$('content'),layout=ui('div','','craft13'),left=ui('section'),right=ui('section')
 const grid=ui('div','','grid13'),preview=ui('div','','result13'),status=ui('strong'),heading=ui('strong')
 const choice=select9(craftRules.map((r,i)=>[i,itemName(r.id)+' × '+r.amount+'  ·  '+itemName(r.grid.find(n=>n>=0))]).sort((a,b)=>a[1].localeCompare(b[1])),Math.max(0,craftRules.indexOf(recipeFor(slots))))
 const ingredient=select9([[-1,tr('Vacía','Empty')],...items.map((_,i)=>[i,itemName(i)]).sort((a,b)=>a[1].localeCompare(b[1]))])
 const amount=numeric(1,1,64)
 const lock=makeButton('',()=>{if(!slots[at]){mask^=1<<at;draw()}})
 const clear=makeButton(tr('Vaciar','Clear'),()=>{slots[at]=0;draw()})
 const reset=makeButton(tr('Limpiar cuadrícula','Clear grid'),()=>{slots.fill(0);mask=0;at=0;draw()})
 const fill=makeButton(tr('Cargar receta','Load recipe'),()=>{
  const r=craftRules[+choice.value]
  mask=0
  r.grid.forEach((id,i)=>{slots[i]=id<0?0:stack(id,1);if(id<0)mask|=1<<i})
  at=slots.findIndex(Boolean);draw()
 })
 const apply=makeButton(tr('Aplicar','Apply'),()=>{
  if(cur()!==b||(!amount.disabled&&!amount.checkValidity()))return
  before();maskSlots(b,0);inventory(b,slots);maskSlots(b,mask)
  $('modal').close();commit()
 })
 apply.className='hot'
 ingredient.onchange=()=>{
  const id=+ingredient.value
  if(mask&1<<at)return
  slots[at]=id<0?0:stack(id,Math.min(limitOf(id),units(slots[at])||1))
  draw()
 }
 amount.oninput=()=>{
  const id=itemId(slots[at]),n=Number(amount.value)
  if(id>=0&&Number.isInteger(n)&&n>=1&&n<=limitOf(id)){slots[at]=stack(id,n);draw(false)}
 }
 amount.onchange=()=>draw()
 function draw(sync=true){
  const r=recipeFor(slots),signal=crafterLevel({slots,disabled:mask})
  const blocked=!!(mask&1<<at),current=itemId(slots[at])
  if(sync){ingredient.value=String(current);amount.max=limitOf(current);amount.value=units(slots[at])||1}
  amount.disabled=clear.disabled=!slots[at];ingredient.disabled=blocked;lock.disabled=!!slots[at]
  lock.textContent=blocked?tr('Habilitar','Enable'):tr('Bloquear','Disable')
  heading.textContent=tr('Ranura ','Slot ')+(at+1)
  status.textContent=tr('Señal del comparador  ','Comparator signal  ')+signal+' / 9'
  grid.replaceChildren(...slots.map((s,i)=>{
   const disabled=mask&1<<i,id=itemId(s),tile=makeButton('',()=>{at=i;draw()})
   tile.className=(i===at?'chosen13 ':'')+(disabled?'off13':'')
   tile.title=(i+1)+' · '+(disabled?tr('Bloqueada','Disabled'):s?itemName(id)+' × '+units(s):tr('Vacía','Empty'))
   tile.setAttribute('aria-label',tile.title)
   if(s){
    const swatch=ui('i');swatch.style.backgroundColor=itemColors[id]
    tile.append(swatch,ui('span',itemName(id)),ui('b',units(s)))
   }else tile.textContent=disabled?'×':i+1
   return tile
  }))
  const dest=world.near(b,b.d)
  preview.replaceChildren(ui('small',tr('Salida · ','Output · ')+dirs()[b.d]),ui('strong',r?r.amount+' × '+itemName(r.id):tr('Sin receta reconocida','No matching recipe')))
  if(r){
   const pulses=Math.min(...slots.filter(Boolean).map(units))
   preview.append(ui('span',pulses+(pulses===1?tr(' pulso con estos ingredientes',' pulse with these ingredients'):tr(' pulsos con estos ingredientes',' pulses with these ingredients'))))
  }
  const ok=container(dest?.t)&&(!r||world.stores(dest).some(target=>insertion(target,r.id)>=0))
  preview.append(ui('span',ok?'→ '+label(dest.t)+' · '+dest.p.join(' '):tr('⚠ Sin espacio de salida. Se expulsarán objetos.','⚠ No storage space. Output will be ejected.')))
 }
 left.append(status,grid,reset)
 right.append(preview,heading,field9(tr('Ingrediente','Ingredient'),ingredient),field9(tr('Cantidad','Count'),amount),line9(clear,lock),ui('p',tr('Solo se pueden bloquear ranuras vacías. Las tolvas las omiten y cada una suma un punto al comparador.','Only empty slots can be disabled. Hoppers skip them and each adds one comparator point.')))
 layout.append(left,right)
 root.append(line9(ui('strong',craftRules.length+tr(' recetas',' recipes')),choice,fill),ui('p',tr('Cargar receta sustituye el borrador por una tanda y bloquea los huecos. Aplica para guardar.','Loading a recipe replaces this draft with one batch and disables unused cells. Apply to save.')),layout,line9(makeButton(tr('Cancelar','Cancel'),()=>$('modal').close()),apply))
 draw()
 return {slots,choice,fill,grid,ingredient,amount,lock,clear,apply,reset}
}

function factoryLine13(line){
 if(!line.children.length){
  for(const [z,text] of [[0,'A'],[-2,'B']]){
   const btn=makeButton('',()=>{
    const b=world.get([0,0,z]);if(!crafter(b?.t))return
    selected=b.p.slice();refresh();craftEditor13(b)
   })
   const board=document.createElement('span')
   for(let i=0;i<9;i++)board.append(document.createElement('i'))
   const legend=document.createElement('b');legend.textContent=text
   btn.append(board,legend);line.append(btn)
  }
 }
 for(const [index,z] of [[0,0],[1,-2]]){
  const btn=line.children[index],b=world.get([0,0,z])
  btn.disabled=!crafter(b?.t)
  if(btn.disabled)continue
  const label=tr('Ver fabricador ','Open crafter ')+(index?'B':'A')
  btn.title=label;btn.setAttribute('aria-label',label)
  btn.children[1].textContent=(index?'B ':'A ')+crafterLevel(b)+'/9'
  for(let i=0;i<9;i++)btn.children[0].children[i].style.background=b.disabled&1<<i?'#994735':b.slots[i]?'#ffcd61':'#38445b'
 }
}
