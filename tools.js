'use strict'
// Workbench extensions. Use textContent for all dynamic circuit and file data.
const ui=(tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
const nameAt=b=>label(b.t)+'  ·  '+b.p.join(' ')
const pane=()=>$('labBody')
const line9=(...els)=>{const a=ui('div','','fields9');a.append(...els);return a}
function select9(options,value){
 const a=ui('select')
 for(const [k,v] of options)a.append(new Option(v,k))
 if(value!==undefined)a.value=value
 return a
}
function numeric(value,min,max){
 const a=ui('input');a.type='number';a.min=min;a.max=max;a.value=value;a.step=1;return a
}
function field9(title,input){const l=ui('label',title);l.append(input);return l}
function csv9(rows,name){
 const quote=s=>'"'+String(s).replaceAll('"','""')+'"'
 download(new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),name+'.csv')
}
function table9(rows,focus){
 const wrap=ui('div','','scroll9'),table=ui('table')
 rows.forEach((r,i)=>{
  const body=ui('tr')
  r.forEach((s,j)=>{
   const cell=ui(i?'td':'th',s)
   if(i&&j>0&&typeof s==='number'&&s>0)cell.className='live9'
   body.append(cell)
  })
  if(focus&&i){const td=ui('td');td.append(makeButton('◎',()=>focus(i-1)));body.append(td)}
  table.append(body)
 })
 wrap.append(table);return wrap
}
function locate(p){
 $('modal').close();spin=false;playing=false;cut=23;$('limit').value=cut;pan=[0,0];center=p.slice();zoom=Math.max(50,zoom);selected=p.slice();choose('use')
}
const labTabs=()=>[tr('Pruebas','Tests'),tr('Señales','Signals'),tr('Revisión','Review'),tr('Construcción','Build guide'),tr('Materiales','Materials'),tr('Edición 3D','3D edit')]
let runningLab
function stopLab(){runningLab?.terminate();runningLab=null}
$('modal').onclose=()=>{stopLab();$('modal').classList.remove('wide9','wide12')}
function studioTab(i){
 stopLab()
 dialog(tr('Laboratorio','Workbench lab')+'   /   Java '+world.version,'<nav id="labTabs"></nav><div id="labBody"></div>')
 $('modal').classList.add('wide9')
 labTabs().forEach((t,j)=>{const a=makeButton(t,()=>studioTab(j));if(i===j)a.className='active';$('labTabs').append(a)})
 ;[experiment,signals9,review9,guide9,materials9,volume9][i]()
}
function experiment(){
 const root=pane(),cells=[...world.cells.values()]
 const levers=cells.filter(b=>b.t==='lever'),drivers=cells.filter(b=>switcher(b.t))
 const inputs=drivers.map(b=>[key(b.p),nameAt(b)])
 const source=select9([...inputs,['none',tr('Sin estímulo','No stimulus')]])
 const kind=select9([['logic',tr('Tabla de verdad','Truth table')],['pulse',tr('Respuesta a un pulso','Pulse response')]],levers.length&&levers.length<=5?'logic':'pulse')
 const candidate=cells.filter(b=>!switcher(b.t)&&b.t!=='piston_head')
 const first=candidate.find(b=>b.t==='redstone_lamp')||candidate.find(b=>b===cur())||candidate[0]
 if(!canSample(11,world.version)&&!first){root.append(ui('p',tr('Añade una salida al circuito.','Add an output.')));return}
 if(!first){root.append(ui('p',tr('Añade una salida al circuito o prueba la puerta AND.','Add an output or try the AND gate.')),makeButton(tr('Abrir puerta AND','Open AND gate'),()=>{$('modal').close();loadWorld(sample(11,world.version),11,true)}));return}
 const options=candidate.map(b=>[key(b.p),nameAt(b)])
 const output=select9([['pins',tr('Sondas fijadas','Pinned probes')],...options],key(first.p))
 const expected=ui('input');expected.placeholder=tr('Opcional · ej. 0001','Optional · e.g. 0001');expected.maxLength=32
 const delay=numeric(20,1,100),start=numeric(8,1,64),width=numeric(4,1,128),span=numeric(64,2,512)
 const desc=ui('p'),params=line9(),result=ui('div')
 const run=makeButton(tr('Ejecutar prueba','Run test'),launch);run.className='hot'
 const demo=makeButton(tr('Ejemplo AND','AND example'),()=>{loadWorld(sample(11,world.version),11,true);studioTab(0)})
 function change(){
  stopLab();run.disabled=false;result.replaceChildren()
  const logic=kind.value==='logic',button=world.cells.get(+source.value)?.t.endsWith('_button')
  desc.textContent=logic?tr('Prueba todas las combinaciones de hasta cinco palancas. Cada fila parte de una copia independiente y muestra la señal al final del intervalo.','Tests all combinations of up to five levers. Each row starts with a separate copy and samples at the end of the interval.'):tr('Simula en una copia. La palanca empieza apagada. Los botones mantienen su duración propia.','Runs in a copy. The lever starts off. Buttons use their own duration.')
  params.replaceChildren(...(logic?[field9(tr('Ticks por fila','Ticks per row'),delay),field9(tr('Salida binaria esperada','Expected binary output'),expected)]:[field9(tr('Entrada','Input'),source),field9(tr('Inicio','Start'),start),field9(tr('Ancho','Width'),width),field9(tr('Duración','Duration'),span)]))
  width.disabled=button||source.value==='none';start.disabled=source.value==='none'
 }
 kind.onchange=source.onchange=output.onchange=change
 demo.disabled=!canSample(11,world.version)
 root.append(line9(field9(tr('Ensayo','Test'),kind),field9(tr('Salida','Output'),output)),desc,params,line9(run,demo),result);change()
 function launch(){
  const logic=kind.value==='logic',outs=output.value==='pins'?pins.map(p=>p.slice()):[world.cells.get(+output.value).p],input=world.cells.get(+source.value)?.p
  if(!outs.length||logic&&(!levers.length||levers.length>5)){result.textContent=tr('Selecciona una salida y usa entre 1 y 5 palancas para la tabla.','Choose an output and use 1–5 levers for the table.');return}
  if([delay,start,width,span].some(a=>!a.checkValidity()||a.value==='')||!logic&&input&&+start.value>=+span.value){result.textContent=tr('Revisa los intervalos. El inicio debe preceder al final.','Check ranges. Start must precede the end.');return}
  const goal=logic?expected.value.trim():''
  if(goal&&(outs.length!==1||!/^[01]+$/.test(goal)||goal.length!==2**levers.length)){result.textContent=tr('Selecciona una salida y escribe un bit por combinación.','Select a single output and enter one bit per combination.');return}
  run.disabled=true;result.textContent=tr('Calculando en una copia…','Running in a copy…')
  const args=logic?[levers.map(b=>b.p),outs,+delay.value]:[input,outs,+start.value,+width.value,+span.value]
  const worker=runningLab=new Worker('runner.js?v=13.1')
  worker.onerror=()=>{stopLab();run.disabled=false;result.textContent=tr('No se pudo ejecutar el ensayo.','Test could not run.')}
  worker.onmessage=e=>{
   stopLab();run.disabled=false
   const headings=outs.map(p=>p.join(' ')),data=e.data
   const rows=logic?[[...levers.map(b=>b.p.join(' ')),...headings,tr('Último cambio (t)','Last change (t)')],...data.map(r=>[...r.bits,...r.values,r.last])]:[['t',...(input?[input.join(' ')]:[]),...headings],...data]
   result.replaceChildren(ui('p',logic?tr('Entradas 0/1 · Salidas 0–15 · Coordenadas X Y Z','Inputs 0/1 · Outputs 0–15 · Coordinates X Y Z'):tr('Lecturas por tick · Coordenadas X Y Z','Readings per tick · Coordinates X Y Z')))
   if(goal){
    let passed=0
    rows[0].push(tr('Esperado','Expected'),tr('Resultado','Result'))
    data.forEach((r,i)=>{
     const ok=Number(!!r.values[0])===Number(goal[i])
     if(ok)passed++
     rows[i+1].push(goal[i],ok?'✓ OK':tr('✕ FALLO','✕ FAIL'))
    })
    result.append(ui('h2',passed+' / '+goal.length+tr(' correctas',' passed')))
   }
   if(!logic)result.append(plot9(rows))
   result.append(table9(rows),makeButton('↓ CSV',()=>csv9(rows,logic?'truth-table':'pulse')))
  }
  worker.postMessage({logic,args,version:world.version,cells:world.cells,serial:world.serial,tick:world.tick})
 }
}
function plot9(rows){
 const canvas=ui('canvas','','plot9');canvas.width=1080;canvas.height=64*(rows[0].length-1)+24
 const g=canvas.getContext('2d'),n=rows.length-1
 const x=i=>125+930*i/n
 g.font='16px monospace'
 for(let i=0;i<9;i++){
  const t=Math.floor(i*(n-1)/8)
  g.fillStyle='#283952';g.fillRect(x(t),0,1,canvas.height-20)
  g.fillStyle='#a1b6ca';g.fillText(rows[t+1][0],x(t),canvas.height-4)
 }
 rows[0].slice(1).forEach((name,j)=>{
  let y=64*j+52;g.strokeStyle=g.fillStyle=colors[j%3];g.fillText(name,8,y-15);g.lineWidth=3;g.beginPath()
  rows.slice(1).forEach((r,i)=>{g.lineTo(x(i),y-r[j+1]*2.7);g.lineTo(x(i+1),y-r[j+1]*2.7)})
  g.stroke()
 })
 return canvas
}
function signals9(){
 pane().append(makeButton(tr('Cambios por tick','Changes per tick'),journal12))
 const root=pane(),probes=pins.length?pins:selected?[selected]:[]
 if(!probes.length){root.append(ui('p',tr('Selecciona un bloque y pulsa Fijar.','Select a block and press Pin.')));return}
 const rows=[['t',...probes.map(p=>p.join(' '))],...frames.slice(0,index+1).map(f=>[f.tick,...probes.map(p=>world.signal(f.cells.get(key(p))) )])]
 root.append(ui('p',tr('Historial grabado. Pulsa ◎ para volver al tick elegido. Solo se miden pulsos completos.','Recorded history. Click ◎ to rewind to a tick. Only complete pulses are measured.')),plot9(rows))
 const stats=probes.map((p,i)=>{
  const a=analyzeTrace(rows.slice(1).map(r=>r[i+1]))
  return [p.join(' '),a.min,a.max,a.rise.length,a.period??'—',a.widths.at(-1)??'—',Math.round(100*a.high/(rows.length-1))+'%']
 })
 root.append(table9([['XYZ','Min','Max','↑',tr('Periodo','Period'),tr('Ancho','Width'),'ON'],...stats]),makeButton('↓ CSV',()=>csv9(rows,'signals')),table9(rows,i=>{$('modal').close();rewind(i)}))
}
function review9(){
 const notes={
  ejected:tr('El último lote expulsó objetos sin recoger.','Uncollected output in the last batch.'),
  noStorage:tr('El producto no cabe en el inventario de salida.','The output inventory cannot accept this product.'),
  recipe:tr('Cuadrícula completa sin receta reconocida.','All slots used but no matching recipe.'),
  blocked:tr('Pistón bloqueado. Revisa obstáculos y límite de empuje.','Blocked piston. Check obstacles and push limit.'),
  waiting:tr('Falta una actualización vecina','Waiting for a neighbor update'),
  moving:tr('En movimiento. Espera antes de exportar.','Moving. Wait before export.'),
  burn:tr('Antorcha quemada','Torch burnout'),locked:tr('Tolva bloqueada por señal','Powered hopper lock'),
  outlet:tr('Tolva sin contenedor de salida','Hopper faces no container'),full:tr('Contenedor de salida lleno','Output is full'),
  rear:tr('Entrada trasera al aire','No block behind input'),side:tr('Bloqueo lateral activo','Side lock active'),
  air:tr('Observador mirando al aire','Observer faces air'),weak:tr('Último nivel de potencia','Last power level'),
  end:tr('Fin de alcance del polvo','Dust out of range')
 }
 const root=pane(),issues=reviewWorld(world),rows=issues.map(([id,b])=>[notes[id],label(b.t),b.p.join(' ')])
 root.append(ui('p',issues.length+tr(' avisos en este instante. Algunos pueden ser intencionados. Pulsa ◎ para inspeccionar.',' observations at this tick. Some may be intentional. Click ◎ to inspect.')))
 if(rows.length)root.append(table9([[tr('Observación','Observation'),tr('Pieza','Part'),'XYZ'],...rows.slice(0,200)],i=>locate(issues[i][1].p)),makeButton('↓ CSV',()=>csv9(rows,'checks')))
}
function materials9(){
 const root=pane()
 const rows=[[tr('Material','Material'),tr('Cantidad','Count'),tr('Pilas','Stacks'),'ID'],...bill(world).sort((a,b)=>b[1]-a[1]).map(([t,n,limit,kind])=>[kind==='item'?tr('Dentro · ','Inside · ')+itemName(items.indexOf(t)):label(t),n,Math.floor(n/limit)+' × '+limit+' + '+n%limit,'minecraft:'+t])]
 root.append(ui('p',tr('Piezas y contenido de los inventarios. El suelo fijo se cuenta aparte al exportar.','Blocks and stored items. The fixed floor is excluded.')),table9(rows),makeButton('↓ CSV',()=>csv9(rows,'materials')))
}
function guide9(){
 pane().append(makeButton(tr('Abrir plano interactivo','Open interactive plan'),plan12))
 const root=pane(),parts=[...world.cells.values()].filter(b=>b.t!=='piston_head').sort((a,b)=>a.p[1]-b.p[1]||+thin(a.t)-+thin(b.t)||a.p[2]-b.p[2]||a.p[0]-b.p[0])
 if(!parts.length){root.append(ui('p',tr('Mundo vacío','Empty world')));return}
 const base=[0,1,2].map(i=>Math.min(...parts.map(b=>b.p[i])))
 const origin=base.map((v,i)=>numeric(v,-30000000,30000000)),body=ui('div')
 const filter=select9([['*',tr('Todo','All')],...[...new Set(parts.map(b=>b.p[1]))].map(y=>[y,'Y '+y])])
 const update=()=>{
  const included=parts.filter(b=>filter.value==='*'||b.p[1]===+filter.value)
  const rows=[['#','X','Y','Z',tr('Bloque','Block'),tr('Ajustes','Settings')],...included.map((b,i)=>{
   const extra=[]
   if(orientable(b.t))extra.push(tr('Salida ','Output ')+dirs()[b.d])
   if(b.t==='observer')extra.push(tr('Observa ','Watches ')+dirs()[opp(b.d)])
   if(torch(b.t)||switcher(b.t))extra.push(tr('Soporte ','Support ')+dirs()[opp(b.f)])
   if(b.t==='repeater')extra.push(b.n+' rt')
   if(b.t==='comparator')extra.push(b.on?tr('Resta','Subtract'):tr('Compara','Compare'))
   if(b.t==='lever'||bulb(b.t))extra.push(b.on?'ON':'OFF')
   b.slots?.forEach((s,j)=>{if(b.disabled&1<<j)extra.push((j+1)+' × '+tr('Bloqueada','Disabled'));if(s)extra.push((j+1)+' · '+itemName(itemId(s))+' × '+units(s))})
   return [i+1,...b.p.map((v,i)=>v-base[i]+Math.trunc(+origin[i].value)),label(b.t),extra.join(' / ')]
  })]
  body.replaceChildren(table9(rows.slice(0,501),i=>locate(included[i].p)),makeButton('↓ CSV',()=>csv9(rows,'build-guide')))
  if(rows.length>501)body.append(ui('p',tr('Vista de 500 piezas. CSV completo.','Preview of 500 parts. Full CSV included.')))
 }
 root.append(ui('p',tr('Indica dónde irá la esquina mínima del diseño en tu mundo. Se excluye el suelo. Monta los soportes antes de alimentar el circuito.','Set the minimum corner of your build in the game. Floor excluded. Install supports before powering the circuit.')),line9(...origin.map((el,i)=>field9('XYZ'[i],el)),field9(tr('Altura local','Local Y'),filter)),body)
 for(const el of [...origin,filter])el.onchange=update
 update()
}
function volume9(){
 const root=pane(),a=boxA||selected||[0,0,0],b=boxB||a
 const coords=[...a,...b].map((v,i)=>numeric(v,i%3===1?0:-16,i%3===1?23:15))
 const action=select9([['fill',tr('Rellenar huecos','Fill air')],['shell',tr('Contorno hueco','Hollow shell')],['replace',tr('Sustituir material','Replace material')],['repeat',tr('Repetir módulo','Repeat module')]])
 const types=kinds.filter(t=>available(world.version,t)&&((full(t)&&!orientable(t))||wire(t))).map(t=>[t,label(t)])
 const material=select9(types,'stone'),from=select9(types,'stone'),dir=select9(dirs().map((n,i)=>[i,n]),0)
 const copies=numeric(2,1,31),gap=numeric(0,0,31),params=line9(),out=ui('p')
 const apply=makeButton(tr('Aplicar','Apply'),()=>{
  if(!preview)return
  before();world=preview.w;selected=null;boxA=boxB=anchor=null;mode='';aim=null;$('modal').close();commit()
 });apply.className='hot'
 let preview
 function validate(){
  preview=null;apply.disabled=true
  try{
   if([...coords,copies,gap].some(a=>!a.checkValidity()||a.value===''))throw Error('bounds')
   const p=coords.map(a=>+a.value)
   preview=batch(world,p.slice(0,3),p.slice(3),action.value,material.value,from.value,+dir.value,+copies.value,+gap.value)
   out.textContent=preview.changed+tr(' cambios · Puedes deshacerlos juntos.',' changes · Undo as one action.');apply.disabled=false
  }catch(e){
   out.textContent=({collision:tr('Hay una colisión o se supera el límite.','Collision or boundary exceeded.'),support:tr('Alguna pieza quedaría sin soporte.','A part would lose support.'),piston:tr('Retrae los pistones primero.','Retract pistons first.'),empty:tr('No hay cambios en este volumen.','No changes in this volume.')})[e.message]||tr('Revisa el volumen y los límites.','Check volume and bounds.')
  }
 }
 function update(){
  const repeat=action.value==='repeat'
  params.replaceChildren(...(repeat?[field9(tr('Dirección','Direction'),dir),field9(tr('Copias','Copies'),copies),field9(tr('Separación','Gap'),gap)]:[...(action.value==='replace'?[field9(tr('Original','Source'),from)]:[]),field9(tr('Material','Material'),material)]))
  validate()
 }
 root.append(ui('p',tr('Elige dos esquinas con Selección o escribe sus coordenadas. Las copias incluyen el contenido de cada ranura.','Choose two corners with Select or enter coordinates. Copies include slot contents.')),line9(...coords.map((el,i)=>field9((i<3?'A · ':'B · ')+'XYZ'[i%3],el))),line9(field9(tr('Operación','Operation'),action)),params,out,apply)
 action.onchange=update;for(const e of [...coords,material,from,copies,gap,dir])e.oninput=validate
 update()
}

function search9(){palette10()}
function localize9(){
 labTabs().forEach((t,i)=>$('nav'+i).textContent=t)
 $('search9').placeholder=tr('Buscar pieza   /','Find a part   /')
 $('empty9').textContent=tr('Sin coincidencias','No matches')
 $('views9').replaceChildren(...[tr('Cámara','Camera'),tr('Planta','Top'),tr('Frontal','Front'),tr('Derecha','Right'),tr('Trasera','Back'),tr('Izquierda','Left'),tr('Inferior','Bottom'),tr('Isométrica','Isometric')].map((s,i)=>new Option(s,String(i))))
 $('pick9').textContent=tr('Cuentagotas','Pick block')
 $('mark9').textContent=tr('Historial','History')
 $('multi9').textContent=tr('Editar','Edit')
 $('save9').textContent=tr('Guardado local','Local storage');status12()
 $('scope').title=tr('Ampliar y exportar','Expand and export')
 search9()
}
function revisions9(){
 const history9=readVersions()
 dialog(tr('Historial local','Local history'),'<p>'+tr('Hasta 12 estados anteriores al autoguardado. Abre una copia para revisarla o descarga su JSON.','Up to 12 versions before autosave. Open a copy to review it or download JSON.')+'</p>')
 if(!history9.length)$('content').append(ui('p',tr('Todavía no hay revisiones.','No revisions yet.')))
 for(const entry of history9){
  const date=new Date(entry.time).toLocaleString(es?'es-ES':'en-GB')
  row(makeButton(date+' · '+entry.version,()=>openDesign(entry.data)),makeButton('↓ JSON',()=>json(entry.data,'studio-'+entry.time)))
 }
}
function readVersions(){
 try{return JSON.parse(readLocal('rs.revisions')||'[]').filter(a=>typeof a.data==='string'&&Number.isFinite(a.time))}catch{return []}
}
function saveVersion(data){
 if(!data||data.length>450000)return
 try{
  const log=readVersions()
  if(log[0]?.data===data)return
  log.unshift({data,version:JSON.parse(data).version||'1.20.1',time:Date.now()})
  log.length=Math.min(12,log.length)
  while(log.length&&JSON.stringify(log).length>750000)log.pop()
  localStorage.setItem('rs.revisions',JSON.stringify(log))
 }catch{}
}
function installTools(){
 localize9()
 $('search9').oninput=search9
 $('search9').onkeydown=e=>{
  if(e.key==='Escape'){$('search9').value='';search9();$('search9').blur()}
  if(e.key==='Enter'){const a=Array.from($('palette').children).find(a=>!a.hidden);if(a){a.click();$('search9').blur()}}
 }
 labTabs().forEach((_,i)=>$('navBtn'+i).onclick=()=>studioTab(i))
 $('lang').onclick=()=>{es=!es;storeLocal('rs.lang',es?'es':'en');language();localize9()}
 $('scope').onclick=()=>studioTab(1)
 $('list').onclick=()=>studioTab(4)
 $('multi9').onclick=()=>studioTab(5)
 $('mark9').onclick=revisions9
 $('pick9').onclick=()=>{picking=!picking;$('pick9').classList.toggle('active',picking);if(picking)notice(tr('Pulsa el bloque que quieres copiar','Click a block to pick it'))}
 $('views9').onchange=e=>{
  const j=+e.target.value
  if(j===0)return
  spin=false;aim=null;yaw=[0,0,0,Math.PI/2,Math.PI,-Math.PI/2,0,Math.PI/4][j];elev=j===1?Math.PI/2:j===6?-Math.PI/2:j===7?Math.atan(1/Math.sqrt(2)):0
  e.target.value='0';refresh()
 }
}
installTools()
