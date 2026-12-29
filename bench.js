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
 $('content').append(header,stage)
 const map=new Map(parts.map((b,i)=>[key(b.p),i]))
 function draw(){
  const target=parts[current],y=target.p[1],loc=rel(target,base()),indices=groups.get(y)
  level.value=y
  stats.textContent=done.size+' / '+parts.length+tr(' colocados',' placed')
  bar.value=done.size
  board.replaceChildren()
  board.style.gridTemplateColumns='repeat('+size[0]+', minmax(32px,1fr))'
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
 return (b.slots||[]).map((s,i)=>s?(i+1)+' · '+itemName(itemId(s))+' × '+units(s):'').filter(Boolean).join(' / ')
}
// Compare frames by coordinate, including removals and piston motion.
function changes12(w,a,b){
 const changes=[]
 const keys=new Set([...a.keys(),...b.keys()])
 for(const k of keys){
  const u=a.get(k),v=b.get(k)
  const signal=x=>x?w.signal(x):0
  let reason
  if(!u||!v||u.t!==v.t)reason='block'
  else if(u.count!==v.count||u.slots&&u.slots.join()!==v.slots.join())reason='items'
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
  ['Convierte intensidad en luces','Convert power to lights']
 ]
 for(const i of [15,17,16,18,10,2,13,9,0,11,8,14,4,5,12,1,3,6]){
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
 const id=world.tutorial,anchor={15:[-2,3,-4],16:[-5,0,0],17:[0,1,-3],18:[-8,0,0]}[id]
 if(!anchor)return false
 const input=world.get(anchor)
 if(!input||!interactive(input.t))return false
 $('lesson').hidden=false
 let msg,action
 if(id===15){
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
 const list=cells.filter(b=>b.t==='lever'),duration=numeric(Math.min(400,max),1,max)
 const lever=select9([['-',tr('Sin cambios','No changes')],...list.map(b=>[key(b.p),tr('Accionar ','Toggle ')+b.p.join(' ')])],(world.tutorial===15||world.tutorial===10||world.tutorial===8)&&list[0]?.on?key(list[0].p):'-')
 const result=ui('div'),run=makeButton(tr('Ejecutar prueba','Run test'),()=>{
  if(!duration.checkValidity()||!+duration.value)return
  stopLab();result.textContent=tr('Calculando…','Running…')
  const worker=runningLab=new Worker('runner.js?v=12')
  worker.onerror=()=>{stopLab();result.textContent=tr('No se pudo completar la prueba','Test failed')}
  worker.onmessage=e=>{
   stopLab()
   const {ticks,balanced,total,rows,routes}=e.data
   const headings=[tr('Inventario','Storage'),tr('Inicio','Start'),'↓','↑',tr('Fin','End'),tr('Bloqueo','Locked'),tr('Espera','Stalled'),tr('Cambio neto','Net change')]
   const report=[headings,...rows.map(r=>[label(r.t)+' · '+r.p.join(' '),r.start,r.in,r.out,r.end,r.locked,r.blocked,r.net.map((n,i)=>n?(n>0?'+':'')+n+' '+itemName(i):'').filter(Boolean).join(', ')])]
   const detail=[['A','B',tr('Objeto','Item'),'×',tr('Primero','First'),tr('Último','Last'),tr('Objetos/h','Items/h')],...routes.map(r=>[r.a.join(' '),r.b.join(' '),itemName(r.id),r.count,r.first,r.last,Math.round(r.count*72000/ticks)])]
   const summary=ui('div','','metrics12')
   for(const [k,v] of [[tr('Objetos','Items'),total],[tr('Rutas','Routes'),routes.length],[tr('Tiempo','Time'),ticks/20+' s'],[tr('Balance','Balance'),balanced?'✓ OK':'⚠']]){
    const cell=ui('div');cell.append(ui('strong',v),ui('small',k));summary.append(cell)
   }
   result.replaceChildren(summary,ui('p',tr('↓ Recibidos · ↑ Enviados. Bloqueo y espera se miden en ticks. La espera cuenta tolvas con objetos listas para transferir que no pudieron vaciarse.','↓ Received · ↑ Sent. Lock and stall times in ticks. Stalled hoppers had items ready but could not unload.')),table9(report.slice(0,301),i=>locate(rows[i].p)),makeButton('↓ CSV',()=>csv9(report,'storage')))
   if(routes.length)result.append(ui('p',tr('Rutas entre celdas. La tasa extrapola el intervalo completo a 20 t/s, incluidos los periodos sin entrada.','Routes between cells. Rates extrapolate the entire test at 20 t/s, including idle periods.')),table9(detail.slice(0,301)),makeButton('↓ CSV',()=>csv9(detail,'transfers')))
   else result.append(ui('p',tr('Sin transferencias. Comprueba las palancas, los filtros y la dirección de salida.','No moves. Check lever settings, filters and facing.')))
  }
  worker.postMessage({transport:true,args:[+duration.value,lever.value==='-'?null:+lever.value],version:world.version,cells:world.cells,serial:world.serial,tick:world.tick})
 })
 run.className='hot'
 root.append(ui('p',tr('La prueba usa una copia del circuito. Elige si quieres cambiar una palanca al inicio.','Runs on a copy of the circuit. Optionally flip one lever at the start.')),line9(field9('Ticks · 1–'+max,duration),lever,run),result)
}
