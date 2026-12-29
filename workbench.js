'use strict'
const $=id=>document.getElementById(id)
let picking=false
let es=navigator.language.startsWith('es'),world,tool='use',selected=null,direction=0,playing=true,dirty=true,active=0
let frames=[],index=0,undo=[],redo=[],watch=null,pins=[],drag=null,mode='',boxA,boxB,clip=null,anchor=null
const SLOT='rs.java.1',PROJECTS='rs.java.projects',colors=['#85dfca','#ffc27b','#bfa1ff']
const tr=(a,b)=>es?a:b
const spanish=['Piedra','Cristal','Lana blanca','Lana roja','Lana cian','Obsidiana','Polvo','Antorcha','Palanca','Botón','Redstone','Repetidor','Comparador','Observador','Lámpara','Pistón','Pegajoso','Slime','Miel','Diana','Barril','Tolva','Bombilla','Azufre','Cinabrio','Ladrillo nieve']
const english=['Stone','Glass','White wool','Red wool','Cyan wool','Obsidian','Dust','Torch','Lever','Button','Redstone','Repeater','Comparator','Observer','Lamp','Piston','Sticky piston','Slime','Honey','Target','Barrel','Hopper','Copper bulb','Sulfur','Cinnabar','Snow bricks']
const named11={crafter:'Fabricador',chest:'Cofre',trapped_chest:'Cofre trampa',dropper:'Soltador',dispenser:'Dispensador',note_block:'Bloque musical',daylight_detector:'Sensor solar',composter:'Compostador',cake:'Tarta',rail:'Raíl',powered_rail:'Raíl propulsor',detector_rail:'Raíl detector',activator_rail:'Raíl activador',iron_door:'Puerta de hierro',oak_pressure_plate:'Placa de roble',oak_button:'Botón de roble',oak_trapdoor:'Trampilla de roble',oxidized_copper_bulb:'Bombilla oxidada',water_cauldron:'Caldero con agua',sand:'Arena',gravel:'Grava'}
const label=t=>es&&named11[t]?named11[t]:t==='use'?tr('Usar','Use'):t==='erase'?tr('Quitar','Remove'):t==='piston_head'?tr('Cabeza','Head'):(es?spanish:english)[coreKinds.indexOf(t)]||String(t).replaceAll("_"," ").replace(/^./,c=>c.toUpperCase())
const dirs=()=>es?['Este','Sur','Oeste','Norte','Arriba','Abajo']:['East','South','West','North','Up','Down']
const orientable=t=>diode(t)||piston(t)||t==='observer'||container(t)||rail(t)||hatch(t)||stairs(t)||chest(t)
const flat=t=>diode(t)||switcher(t)||rail(t)||hatch(t)||stairs(t)||chest(t)
const cur=()=>selected&&world.get(selected)
const makeButton=(name,action)=>{let b=document.createElement('button');b.textContent=name;b.onclick=action;return b}
function readLocal(k){try{return localStorage.getItem(k)}catch{return null}}
if(readLocal('rs.lang'))es=readLocal('rs.lang')==='es'
function storeLocal(k,v){try{localStorage.setItem(k,v);return true}catch{notice(tr('Sin espacio. Exporta JSON.','Storage full. Export JSON.'));return false}}
let noticeTimer
function notice(s){clearTimeout(noticeTimer);$('notice').hidden=false;$('notice').textContent=s;noticeTimer=setTimeout(()=>$('notice').hidden=true,3300)}
function dialog(title,html){
 $('title').textContent=title;$('content').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
function icon(t){
 const a=document.createElement('canvas');a.width=48;a.height=42
 const c=a.getContext('2d');c.imageSmoothingEnabled=false
 function tile(x,y,w,h,m){c.drawImage(texture(m),x,y,w,h)}
 if(crafter(t)){
  tile(4,1,40,40,'wood')
  for(let i=0;i<9;i++){
   const x=8+i%3*11,y=5+Math.floor(i/3)*11
   tile(x,y,10,10,'case')
   c.fillStyle=i===4?'#efad48':'#27272d';c.fillRect(x+1,y+1,8,8)
  }
  return a
 }
 if(wire(t)||torch(t)||diode(t)||switcher(t)){
  if(wire(t)){tile(18,3,11,36,'dark');tile(5,16,38,10,'pin');tile(18,14,12,12,'#ff5136');return a}
  if(!torch(t))tile(4,26,40,9,'board')
  if(button(t))tile(10,12,28,15,t==='stone_button'?'stone':t)
  else if(t==='lever'){tile(21,6,6,24,'wood');tile(18,4,12,7,'metal')}
  else for(let x of torch(t)?[24]:t==='comparator'?[10,24,38]:[15,33]){
   let y=x===24?3:12;tile(x-3,y+6,6,31-y,'wood');tile(x-6,y,12,10,'#ff4e3e');tile(x-4,y,8,4,'tip')
  }
 }else{
  let id=piston(t)?t==='sticky_piston'?'green':'front':t==='observer'?'sensor':t==='redstone_lamp'?'lit':t
  for(let [matrix,tex,k] of [[[1.25,.64,0,1.22,4,11],piston(t)?'case':id,.28],[[1.25,-.64,0,1.22,24,21],t==='observer'||piston(t)?'case':id,.15],[[1.25,.64,-1.25,.64,24,1],t==='observer'?'case':id,0]]){
   c.setTransform(...matrix);tile(0,0,16,16,tex);c.fillStyle='rgba(0,0,10,'+k+')';c.fillRect(0,0,16,16)
  }
 }
 return a
}
const preferred=()=>releases.has(readLocal('rs.version'))?readLocal('rs.version'):latest
function nextDir(d,t){
 if(t==='hopper')return d===3?5:d===5?0:d+1
 return (d+1)%(flat(t)?4:6)
}
$('version').onchange=e=>{
 const v=e.target.value
 const incompatible=[...new Set([...world.cells.values()].filter(b=>!available(v,b.t)||!stockAllowed13(v,b)).map(b=>label(b.t)))]
 if(!releases.has(v)||incompatible.length){
  $('version').value=world.version
  return notice(tr('Incompatibles con Java ','Unsupported in Java ')+v+' · '+incompatible.join(', '))
 }
 before();world.version=v;if(!canSample(active,v))active=7;if(!sandbox12)storeLocal('rs.version',v)
 choose('use');frames=[];index=0;record();save();language()
 notice('Java '+v+' · '+profile10(v))
}
function language(){
 setup12()
 $('version').replaceChildren(...Array.from([...releases.keys()].sort((a,b)=>profiles.get(a).channel-profiles.get(b).channel),v=>new Option((profiles.get(v).approx?'≈ ':'')+'Java '+v,v)))
 $('version').value=world.version
 $('version').title=profile10(world.version)+' · '+tr('Versión de Java · cambia el inventario y los formatos de archivo','Java version · changes palette and file formats')
 document.documentElement.lang=es?'es':'en'
 const options=es?['Escalera de pulsos','Torre de antorchas','Elevador doble','Bloqueo de repetidor','Resta con barriles','Cuasiconectividad','Mundo vacío','Personalizado']:['Pulse staircase','Torch tower','Twin lift','Repeater lock','Barrel subtraction','Quasi-connectivity','Empty world','Custom']
 options.push(tr('Tolva con bloqueo','Locked hopper'),tr('Memoria de cobre','Copper memory'),tr('Clasificador de hierro','Iron sorter'),tr('Puerta AND','AND gate'),tr('Pilas de 64, 16 y 1','Stack sizes 64, 16, 1'))
 options.push(tr('Taller de mecanismos','Mechanism lab'),tr('Raíles y sensores','Rails and sensors'))
 options.push(tr('Clasificador triple','Triple sorter'),tr('Contador de 4 bits','4-bit counter'),tr('Puerta 2 × 2','2 × 2 door'),tr('Medidor de señal','Power meter'))
 options.push(tr('Compactadora de oro','Gold compactor'))
 demoNames12=options
 const choices=options.map((n,i)=>new Option(n,String(i)))
 choices[7].disabled=true
 $('demo').replaceChildren(...choices.filter((_,i)=>i!==7&&canSample(i,world.version)),choices[7])
 for(const [id,a,b] of [['files','Proyectos','Projects'],['share','Compartir','Share'],['export','Exportar ↗','Export ↗'],['lang','EN','ES'],['palTitle','Inventario','Inventory'],['ins','Inspector','Inspector'],['select','Selección','Select'],['paste','Pegar','Paste'],['copy','Copiar','Copy'],['cut','Cortar','Cut'],['mirror','Reflejar','Mirror'],['place','Pegar aquí','Place here'],['plan','Planta','Top'],['sig','Últimos 64 ticks','Last 64 ticks'],['pin','Fijar','Pin'],['slice','Corte visual','Cutaway'],['list','Materiales','Materials'],['use','Activar','Use'],['rotate','Girar','Rotate']])$(id).textContent=tr(a,b)
 for(const [id,a,b] of [['auto','Órbita','Orbit'],['home','Centrar','Fit'],['undo','Deshacer','Undo'],['redo','Rehacer','Redo'],['orient','Dirección de salida · R','Output direction · R'],['numbers','Mostrar señales','Power levels'],['back','Tick anterior','Previous tick'],['next','Tick siguiente','Next tick']])$(id).title=tr(a,b)
 palette10()
 $('notes').textContent=tr('Modelo experimental. El suelo es de piedra. El corte solo oculta bloques. Consulta ? para ver límites y controles.','Experimental model. Stone floor. Cutaway only hides blocks. Open ? for controls and limits.')
 refresh()
}
function choose(t){
 resetModes12()
 if(!available(world.version,t))return notice(tr('No disponible en ','Unavailable in ')+world.version)
 mode='';tool=t;spin=false;aim=null;boxA=boxB=anchor=null
 if(t==='hopper')direction=5
 if(flat(t))direction%=4
 refresh()
}
function placement(hit){
 if(!hit||!valid(hit.at)||hit.at[1]>cut||world.get(hit.at)||!kinds.includes(tool)||!available(world.version,tool))return null
 const f=switcher(tool)||torch(tool)?hit.d:4
 const b=fresh(hit.at,tool,flat(tool)?direction%4:orientable(tool)?direction:0,f,defaultN(tool))
 if(slab(tool))b.props={type:hit.d===5?'top':'bottom'}
 if(stairs(tool))b.props={half:hit.d===5?'top':'bottom'}
 if(door(tool)){
  const top=vec(b.p,4)
  if(!valid(top)||top[1]>cut||world.get(top)||!supportsFace(world.near(b,5),4))return null
  b.n=2
 }
 return world.supported(b)||door(tool)?b:null
}
function sampleState(){
 return {serial:world.serial,tick:world.tick,cells:structuredClone(world.cells)}
}
let idleFrame12=null,idleTicks12=0
function record(reuse){
 if(!reuse){idleFrame12=null;idleTicks12=0}
 frames.length=index;frames.push(reuse?{serial:world.serial,tick:world.tick,cells:reuse}:sampleState())
 if(frames.length>Math.min(129,Math.max(3,Math.floor(95000/Math.max(1,world.cells.size))))){frames.shift();index--}
}
function save(){
 if(sandbox12){active=7;return}
 const previous=readLocal(SLOT),saved=storeLocal(SLOT,world.encode())
 if(saved&&typeof saveVersion==='function')saveVersion(previous)
 $('save9').textContent=saved?tr('✓ Guardado','✓ Saved'):tr('Sin guardar','Unsaved')
 active=7
 if(location.hash||location.search)try{history.replaceState(null,'',location.pathname)}catch{}
}
function commit(action=false){
 world.prune();world.settle();record()
 if(!(action&&isExample12()))save()
 refresh()
}
function before(){
 idleFrame12=null
 undo.push(historyEntry12(world,active));if(undo.length>48)undo.shift();redo=[];world.drops=[]
}
function loadWorld(w,id=7,remember=false,reset=true){
 if(remember)before()
 const changed=world?.version!==w.version
 world=w;selected=null;watch=null;pins=[];index=0;frames=[];record()
 active=id;cut=23;$('limit').value=23;spin=false;playing=true;direction=0
 if(reset)fit()
 if(id===0){selected=[10,4,0];pins=[[10,4,0],[10,4,2],[10,4,4]]}
 if(id===8){w.tutorial=8;selected=[-3,0,0];pins=[[-3,0,0],[-2,0,0],[0,0,0]]}
 if(id===11){selected=[4,0,0];pins=[[-3,0,-2],[-3,0,2],[4,0,0]]}
 if(id===14){w.tutorial=14;selected=[-1,0,1]}
 if(id>=15&&id<=18){
  w.tutorial=id
  selected={15:[-2,3,-4],16:[-5,0,0],17:[0,1,-3],18:[-8,0,0]}[id]
  pins={15:[[-1,1,-4],[-1,1,0],[-1,1,4]],16:[[-4,0,0],[-2,0,0],[0,0,0]],17:[[-3,1,0],[2,1,0]],18:[[-8,0,0],[0,0,0]]}[id]
 }
 if(id===19){w.tutorial=id;selected=[-1,1,0];pins=[[0,0,0],[0,0,-2],[0,1,-2]]}
 if(id===13){w.tutorial=13;selected=[-4,0,-1];pins=[[-2,0,-1],[-3,0,2],[3,0,-2]]}
 if(id===12){selected=[-2,0,2];pins=[-2,0,2].map(z=>[-1,0,z])}
 if(id===10){w.tutorial=10;selected=[0,2,0];pins=[[1,2,0],[1,0,0],[-1,1,0]]}
 if(id===9){w.tutorial=9;selected=[-2,0,0];pins=[[-2,0,0],[-1,0,0],[0,0,0]]}
 if(id===2)selected=[-4,0,0]
 if(id===3)selected=[0,0,0]
 if(id===4)selected=[0,0,0]
 if(id===5){w.qcDemo=true;selected=[0,3,0];pins=[[0,3,0],[0,0,0]]}
 choose('use');if(changed)language()
}
function restore(from,to){
 if(!from.length)return
 to.push(historyEntry12(world,active))
 const entry=from.pop(),w=World.decode(entry.raw)
 w.tutorial=entry.tutorial;w.qcDemo=entry.qcDemo
 loadWorld(w,entry.id,false,false);playing=false
 if(!isExample12())save()
 refresh()
}
function state(p){const a=p&&world.get(p);return a?[a.t,a.d,a.n,a.on,a.power,a.extended,a.lit,a.locked,a.mask,a.count,a.disabled,a.cycles,a.slots?.join(','),a.high].join('/'):'air'}
function rewind(i){
 if(!frames[i])return
 idleFrame12=null;playing=false;index=i;const frame=frames[i];world.serial=frame.serial;world.tick=frame.tick;world.cells=structuredClone(frame.cells);world.base.clear();world.settle();aim=null;refresh()
}
// A resting circuit needs neither a full simulation pass nor a per-tick copy.
// Edits, loads and timeline branches always record a fresh independent frame.
function resting12(w){
 if(w.moved.length||w.drops.length)return false
 for(const b of w.cells.values()){
  if(b.due||b.event||b.slide||b.busy>w.tick||b.burn>w.tick||b.ready>=w.tick||
     b.craftedAt+6>w.tick||b.retracted+2>w.tick||b.played+6>w.tick||b.fired+3>w.tick||
     (b.fallAt&&b.p[1]>0))return false
 }
 return true
}
function tick(){
 if(idleFrame12&&frames[index]===idleFrame12&&index===frames.length-1){
  world.tick++;index++;record(idleFrame12.cells);idleFrame12=frames[index]
  if(++idleTicks12===1&&trace12)dirty=true
  $('clock').textContent='T '+world.tick
  $('time').max=Math.max(1,index);$('time').value=index
  if(idleTicks12<=65)scope()
  return
 }
 const old=state(watch)
 if(index+1<frames.length){let f=frames[++index];world.serial=f.serial;world.tick=f.tick;world.cells=structuredClone(f.cells);world.base.clear();world.settle()}
 else{world.step();index++;record();if(resting12(world))idleFrame12=frames[index];if(sound11)for(const b of world.cells.values())if(b.played===world.tick)playNote11(b.n)}
 if(watch&&old!==state(watch)){playing=false;notice(tr('Cambio en tick ','Change at tick ')+world.tick)}
 if(world.drops.length){notice(tr('Piezas sin soporte: ','Unsupported parts: ')+world.drops.length);world.drops=[]}
 dirty=true
}
let sound11
function playNote11(n){
 try{
  sound11??=new AudioContext()
  const o=sound11.createOscillator(),g=sound11.createGain(),t=sound11.currentTime
  o.frequency.value=185*2**(n/12);o.type='triangle';g.gain.value=.08
  g.gain.exponentialRampToValueAtTime(.0001,t+.52);o.connect(g);g.connect(sound11.destination);o.start();o.stop(t+.54)
 }catch{}
}
function use(b){
 if(!b)return
 if(interactive(b.t)){
  before();world.use(b);if(b.t==='note_block'&&!world.near(b,4))playNote11(b.n);commit(true)
 }
}
function edit(h,erase=false){
 if(!h)return
 if(erase||tool==='erase'){
  if(!h.b)return
  before();world.remove(h.p);selected=null;commit()
 }else if(tool==='use'){
  selected=h.b?h.p:null
  if(h.b&&!inspect12)use(h.b)
  refresh()
 }else{
  if(slab(tool)&&h.b?.t===tool&&!doubleSlab(h.b)&&h.d===(h.b.props?.type==='top'?5:4)){
   before();h.b.props={...h.b.props,type:'double',waterlogged:'false'};selected=h.p;commit();return
  }
  const b=placement(h)
  if(!b)return notice(tr('Posición ocupada, sin soporte o fuera del límite','Occupied, unsupported or out of bounds'))
  before();world.cells.set(key(b.p),b);if(chest(b.t))world.pairChest(b);if(door(b.t))world.put(vec(b.p,4),b.t,b.d,4,3);selected=b.p;commit()
 }
}
function scope(){
 const g=$('scope').getContext('2d'),lines=pins.length?pins:selected?[selected]:[],h=162/(lines.length||1)
 g.clearRect(0,0,408,162);g.fillStyle='#213148';for(let i=0;i<408;i+=25.5)g.fillRect(i,0,1,162)
 const legend=[]
 lines.forEach((p,j)=>{
  let prev,edges=[]
  g.strokeStyle=colors[j];g.lineWidth=3;g.beginPath()
  for(let n=0;n<64;n++){
   const f=frames[index-63+n];if(!f)continue
   const val=world.signal(f.cells.get(key(p))),x=n*408/64,y=(j+1)*h-8-val*(h-16)/15
   if(prev){g.lineTo(x,prev.y);if(val&&!prev.val)edges.push(n)}
   g.lineTo(x,y);g.lineTo(x+408/64,y);prev={val,y}
  }
  g.stroke()
  let [a,b,c,d]=edges.slice(-4),period=d-c
  legend.push('ABC'[j]+' '+p.join(',')+' · '+world.signal(world.get(p))+(period&&period===c-b&&period===b-a&&63-d<period?' · '+period+'t':'')+' ×')
 })
 if($('pins').children.length!==pins.length){
  $('pins').replaceChildren(...pins.map((_,i)=>{let btn=makeButton('',()=>{pins.splice(i,1);refresh()});btn.style.color=colors[i];return btn}))
 }
 Array.from($('pins').children).forEach((el,i)=>el.textContent=legend[i])
}
function refresh(){
 dirty=true;status12()
 for(const el of $('palette').children)el.classList.toggle('active',el.dataset.type===tool&&!mode)
 $('demo').value=active
 $('play').textContent=playing?tr('Ⅱ Pausa','Ⅱ Pause'):tr('▶ Iniciar','▶ Run')
 $('auto').classList.toggle('active',spin);$('numbers').classList.toggle('active',levels)
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 $('orient').textContent='R · '+dirs()[direction]
 $('paste').disabled=!clip
 $('select').classList.toggle('active',mode==='select')
 $('clipbar').hidden=!mode
 for(let id of ['copy','cut']){$(id).hidden=mode!=='select';$(id).disabled=!boxB}
 for(let id of ['turn','mirror','place'])$(id).hidden=mode!=='paste'
 $('multi9').hidden=mode!=='select'||!boxB
 $('dims').textContent=mode==='paste'?clip.size.join('×'):boxB?boxA.map((v,i)=>Math.abs(v-boxB[i])+1).join('×'):tr('2 esquinas','2 corners')
 $('place').disabled=!anchor||!trial()
 $('tip').textContent=mode==='select'?tr('Pulsa dos esquinas opuestas del volumen','Pick two opposite corners'):mode==='paste'?tr('Elige el destino · R gira','Pick destination · R rotates'):tool==='use'?tr('Arrastra para girar · Mayús para mover · Clic para usar','Drag to orbit · Shift to pan · Click to use'):tr('Clic sobre una cara · R cambia la salida','Click a face · R changes output')
 $('height').textContent=cut===23?tr('Todo','All'):'Y ≤ '+cut
 diagnostics()
}
const qcSide=[0,0,1]
function lessonInput(){
 if(world.tutorial===13||world.tutorial===14){
  const railDemo=world.tutorial===14,b=world.get(railDemo?[-1,0,1]:[1,0,-2])
  return b?.t===(railDemo?'detector_rail':'stone_button')?b:null
 }
 if(world.tutorial===10){
  const a=world.get([-2,3,0])
  return a?.t==='lever'?a:null
 }
 const a=world.get(world.tutorial===8?[-3,0,0]:[-2,0,0])
 return world.tutorial===8&&a?.t==='lever'||world.tutorial===9&&a?.t==='stone_button'?a:null
}
function qcGuide(){
 const line=$('line13')
 line.hidden=world.tutorial!==19
 if(!line.hidden)factoryLine13(line)
 if(guided12())return
 const input=lessonInput()
 if(input){
  $('lesson').hidden=false
  const source=world.get([-2,1,0]),h=world.get([-2,0,0]),out=world.get([-1,0,0])
  $('qcAction').disabled=input.t==='stone_button'&&input.on
  if(world.tutorial===13){
   $('qcText').textContent=tr('Pulsa para enviar un diamante al cofre. Prueba también la placa, la puerta y el compostador.','Send one diamond to the chest. Try the plate, door and composter too.')+'\n'+tr('Cofre · ','Chest · ')+(world.get([3,0,-2])?.count??'–')
   $('qcAction').textContent=tr('Enviar diamante','Send diamond')
  }else if(world.tutorial===14){
   $('qcText').textContent=tr('Simula una vagoneta en el detector. Cambia la palanca para probar el alcance de los raíles.','Simulate a cart on the detector. Toggle the lever to test rail range.')
   $('qcAction').textContent=input.on?tr('Retirar vagoneta','Remove cart'):tr('Simular vagoneta','Simulate cart')
  }else if(world.tutorial===10){
   const counts=[[0,4,0],[-1,1,0],[0,3,1]].map(p=>world.get(p)?.count??'–')
   $('qcText').textContent=tr('Entrada · Hierro · Resto','Input · Iron · Other')+'\n'+counts.join('   /   ')+'\n'+tr('El filtro conserva 41 lingotes y 4 palos.','The filter keeps 41 ingots and 4 sticks.')
   $('qcAction').textContent=input.on?tr('Iniciar entrada','Start input'):tr('Bloquear entrada','Lock input')
  }else if(world.tutorial===8){
   $('qcText').textContent=tr('Origen → Tolva → Destino','Source → Hopper → Output')+'\n'+[source,h,out].map(b=>b?.count??'–').join('   →   ')
   $('qcAction').textContent=input.on?tr('Desbloquear tolva','Unlock hopper'):tr('Bloquear tolva','Lock hopper')
  }else{
   $('qcText').textContent=tr('Cada pulso invierte la luz. El comparador lee su estado.','Each pulse toggles the light. The comparator reads its state.')
   $('qcAction').textContent=input.on?tr('Pulso activo','Pulse active'):tr('Pulsar botón','Push button')
  }
  return
 }
 const p=world.get([0,0,0]),lever=world.get([0,3,0]),stone=world.get(qcSide)
 const visible=world.qcDemo&&piston(p?.t)&&p.d===0&&lever?.t==='lever'&&(!stone||stone.t==='stone')
 $('lesson').hidden=!visible
 if(!visible)return
 $('qcText').textContent=p.event?tr('Actualización en cola. Avanza un tick.','Update queued. Advance one tick.'):
  p.waiting?(p.extended?tr('Sin señal. El pistón sigue extendido hasta que cambie un vecino.','Power off. The piston stays extended until a neighbor changes.'):tr('Hay señal arriba. Falta un cambio junto al pistón.','Powered above. The piston needs a neighbor update.')):
  p.extended?tr('Se ha extendido. Apaga la palanca.','Extended. Turn off the lever.'):tr('Activa la palanca de arriba y observa el pistón.','Switch on the upper lever and watch the piston.')
 $('qcAction').disabled=!!p.event
 $('qcAction').textContent=p.waiting?(stone?tr('Quitar piedra lateral','Remove side stone'):tr('Poner piedra lateral','Place side stone')):lever.on?tr('Apagar palanca','Switch off'):tr('Activar palanca','Switch on')
}
$('qcAction').onclick=()=>{
 const action=guided12();if(action){use(action);return}
 const input=lessonInput()
 if(input){use(input);return}
 const p=world.get([0,0,0]),a=world.get(qcSide)
 if(!world.qcDemo||!piston(p?.t)||p.event)return
 selected=p.p
 if(!p.waiting){use(world.get([0,3,0]));return}
 if(a&&a.t!=='stone')return
 before()
 if(a)world.remove(qcSide)
 else world.put(qcSide,'stone')
 commit(true)
}
const min11=t=>t==='target'||plate(t)||t?.endsWith('_cauldron')?1:0
function hint11(t){
 if(button(t))return buttonTime(t)+tr(' ticks de pulso',' tick pulse')
 if(plate(t))return tr('Usar simula la pisada. El nivel fija la salida ponderada.','Use simulates a step. Level sets weighted output.')
 if(t==='daylight_detector')return tr('Nivel de luz manual · Usar invierte','Manual daylight · Use inverts')
 if(t==='note_block')return tr('Usar cambia la nota · 0–24','Use tunes pitch · 0–24')
 if(t==='cake')return tr('Usar come una porción · nivel de bocados','Use eats a slice · bite count')
 if(t==='composter')return tr('Usar cambia el llenado','Use cycles fill level')
 if(t==='detector_rail')return tr('Usar simula una vagoneta','Use simulates a minecart')
 if(rail(t))return tr('Tramo recto · R cambia el eje','Straight track · R changes axis')
 if(hatch(t))return tr('Apertura por señal','Signal opens gate')
 if(t==='trapped_chest')return tr('Usar simula un jugador','Use simulates one viewer')
 if(crafter(t))return tr('Un pulso por receta · 4 ticks','One pulse per recipe · 4 ticks')
 if(t==='dropper')return tr('Envía al inventario frontal · 4 ticks','Transfers into facing inventory · 4 ticks')
 if(t==='dispenser')return tr('Inventario y pulso · sin entidades','Inventory and pulse · no entities')
 if(falling(t))return tr('Caída simplificada','Approximate gravity')
 if(stairs(t)||slab(t))return tr('La cara superior plana admite polvo. Cambia la mitad aquí.','A flat top supports dust. Change the half here.')
 if(thinPanel(t))return tr('Conexión lateral automática','Automatic side connections')
 return ''
}
function diagnostics(){
 qcGuide()
 const b=cur(),t=b?.t,p=world.signal(b)
 $('clock').textContent='T '+world.tick;$('total').textContent=world.cells.size+tr(' piezas',' parts')
 $('time').max=Math.max(1,frames.length-1);$('time').value=index;$('back').disabled=!index
 $('power').textContent=p+' / 15';$('part').textContent=b?label(t):label(tool)
 $('coords').textContent=selected?'X '+selected[0]+'  Y '+selected[1]+'  Z '+selected[2]:'32 × 24 × 32'
 $('bars').innerHTML=Array.from({length:15},(_,i)=>'<i class="'+(i<p?'lit':'')+'"></i>').join('')
 const info=[]
 const hint=hint11(t||tool)
 if(hint)info.push(hint)
 if(b&&hatch(t))info.push(b.on?tr('Abierta','Open'):tr('Cerrada','Closed'))
 if(b&&dispenser(t)&&b.fired!==undefined)info.push('T '+b.fired+(b.sent?' · +1':''))
 if(extraKind(t||tool)&&!hint)info.push(bulk.has(t||tool)?tr('Soporte conductor','Conductive support'):full(t||tool)?tr('Soporte sin conducción','Nonconductive support'):tr('Soporte limitado','Limited support'),fixed(t||tool)?tr('Inmóvil','Immovable'):tr('Movible','Movable'))
 if(extraKind(t||tool)&&!modelOnly(t||tool))info.push('minecraft:'+(t||tool))
 if(modelOnly(t||tool))info.push(tr('Maqueta sin mecánica propia','Model without dedicated mechanics'),'minecraft:'+(t||tool))
 if(b){
  if(orientable(t))info.push(tr('Salida ','Output ')+dirs()[b.d])
  if(t==='observer')info.push(tr('Observa ','Watches ')+dirs()[opp(b.d)])
  if(t==='repeater')info.push((b.n*2)+tr(' ticks de juego',' game ticks')+(b.locked?tr(' · Bloqueado',' · Locked'):''))
  if(t==='comparator')info.push(b.on?tr('Resta','Subtract'):tr('Comparación','Compare'))
  if(piston(t)){
   info.push(tr('Entrada ','Input ')+b.input+' / 15')
   if(b.waiting)info.push(tr('Espera un cambio vecino','Waiting for neighbor update'))
   else if(b.event)info.push(tr('Actualización pendiente','Update queued'))
  }
  if(b.busy>world.tick)info.push(tr('En movimiento · ','Moving · ')+(b.busy-world.tick)+' t')
  if(b.blocked)info.push(tr('Movimiento bloqueado','Movement blocked'))
  if(b.quasi)info.push(tr('Cuasiconectividad','Quasi-connectivity'))
  if(b.burn>world.tick)info.push(tr('Antorcha quemada','Burned out'))
  if(b.due)info.push('Δt '+(b.due-world.tick))
  if(b.strong||b.weak)info.push(b.strong?tr('Potencia fuerte','Strong power'):tr('Potencia débil','Weak power'))
  if(paired(b))info.push(tr('Cofre doble · ','Double chest · ')+world.stores(b).reduce((n,c)=>n+c.count,0))
  else if(container(t))info.push(tr('Objetos ','Items ')+b.count+' · '+Math.round(100*fullness(b)/capacity(t))+'%')
  if(crafter(t)){
   const r=recipeFor(b.slots)
   info.push(tr('Comparador ','Comparator ')+crafterLevel(b)+' / 9')
   if(r)info.push(tr('Preparado · ','Ready · ')+r.amount+' × '+itemName(r.id))
   if(b.result)info.push(tr('Última fabricación · ','Last craft · ')+b.result.amount+' × '+itemName(b.result.id)+(b.result.lost?tr(' · Expulsados ',' · Ejected ')+b.result.lost:''))
   else if(b.result===null)info.push(tr('Pulso sin receta válida','No matching recipe on pulse'))
  }
  if(t==='hopper')info.push(b.locked?tr('Bloqueada','Locked'):b.ready>world.tick?'Δt '+(b.ready-world.tick):tr('Disponible','Ready'))
  if(bulb(t))info.push(tr('Luz ','Light ')+(b.on?brightness(t):0),b.on?tr('Encendida','Lit'):tr('Apagada','Unlit'),tr('Entrada ','Input ')+(b.high?15:0))
  if(t==='target')info.push(tr('Pulsa para simular una flecha','Click to simulate an arrow'))
 }
 $('detail').textContent=info.join(' · ')||(b?'minecraft:'+t:tr('Selecciona una pieza.','Select a part.'))
 $('half12').hidden=!(slab(t)||stairs(t))
 if(slab(t)||stairs(t)){
  const side=b.props?.[slab(t)?'type':'half']||'bottom'
  $('half12').textContent=(side==='top'?tr('Superior','Top'):side==='double'?tr('Doble','Double'):tr('Inferior','Bottom'))+'  ↕'
 }
 $('use').hidden=!interactive(t)
 $('rotate').hidden=!orientable(t)||b.extended||paired(b)
 $('slots').hidden=!container(t)
 $('slots').textContent=crafter(t)?tr('Recetas y ranuras','Recipes and slots'):tr('Editar ranuras','Edit slots')
 const simple=container(t)&&!crafter(t)&&!paired(b)&&quickStone(b)
 $('exact').hidden=!simple
 if(container(t)){
  $('exact').max=capacity(t)
  if(document.activeElement!==$('exact'))$('exact').value=b.count
 }
 $('amountWrap').hidden=!simple&&t!=='target'&&!gauge(t)
 if(!$('amountWrap').hidden){
  $('amount').min=min11(t);$('amount').max=container(t)?capacity(t):maxN(t)
  $('amountLabel').textContent=container(t)?tr('Piedra','Stone'):tr('Nivel ','Level ')+b.n
  if(document.activeElement!==$('amount'))$('amount').value=container(t)?b.count:b.n
 }
 $('pin').disabled=!selected;$('watch').disabled=!selected&&!watch
 $('watch').textContent=watch?'◉ '+watch.join(',')+' ×':tr('Vigilar','Watch')
 $('watch').classList.toggle('active',!!watch)
 if(!playing)$('play').textContent=tr('▶ Iniciar','▶ Run')
 scope()
}
const low=()=>boxA.map((v,i)=>Math.min(v,boxB[i]))
function capture(cutOut){
 if(!boxB)return
 const origin=low(),size=boxA.map((v,i)=>Math.abs(v-boxB[i])+1)
 const inside=p=>p.every((v,i)=>v>=origin[i]&&v<origin[i]+size[i])
 const data=[]
 for(let b of world.cells.values())if(inside(b.p)){
  if(world.chestMate(b)&&!inside(world.chestMate(b).p))return notice(tr('Incluye el cofre doble completo','Include both chest halves'))
  if(world.mate(b)&&!inside(world.mate(b).p))return notice(tr('Incluye la puerta completa','Include both door halves'))
  if((b.t==='piston_head'&&!inside(vec(b.p,opp(b.d))))||(b.extended&&!inside(vec(b.p,b.d))))return notice(tr('Incluye el pistón completo','Include the whole piston'))
  data.push({...structuredClone(b),p:add(b.p,origin,-1)})
 }
 if(!data.length)return notice(tr('Selección vacía','Empty selection'))
 clip={size,data}
 if(cutOut){before();for(let b of data)world.cells.delete(key(add(b.p,origin)));commit()}
 begin('paste')
}
function transform(mirror){
 const [x,y,z]=clip.size
 function turn(d){return d>=4?d:mirror?(6-d)%4:(d+1)%4}
 for(let b of clip.data){
  let [u,v,w]=b.p;b.p=mirror?[x-u-1,v,w]:[z-w-1,v,u]
  b.d=turn(b.d);b.f=turn(b.f)
  if(b.props){
   const original={...b.props}
   for(const k of names.slice(0,4))delete b.props[k]
   for(let i=0;i<4;i++)if(original[names[i]])b.props[names[turn(i)]]=original[names[i]]
   for(const field of ['facing','orientation','top_face'])if(names.includes(original[field]))b.props[field]=names[turn(names.indexOf(original[field]))]
   if(!mirror&&['x','z'].includes(original.axis))b.props.axis=original.axis==='x'?'z':'x'
   if(mirror&&paired(b))b.props.type=b.props.type==='left'?'right':'left'
   if(mirror&&door(b.t))b.props.hinge=original.hinge==='right'?'left':'right'
  }else if(mirror&&door(b.t))b.props={hinge:'right'}
 }
 if(!mirror)clip.size=[z,y,x]
 refresh()
}
function trial(){
 if(!anchor||!clip)return false
 const proposed=new Map()
 for(const b of clip.data){
  const p=add(b.p,anchor)
  if(!available(world.version,b.t)||!stockAllowed13(world.version,b)||!valid(p)||world.get(p)||p[1]>cut||proposed.has(key(p)))return false
  proposed.set(key(p),{...b,p})
 }
 const view=Object.create(world)
 view.get=p=>proposed.get(key(p))||world.get(p)
 return [...proposed.values()].every(b=>view.supported(b))
}
function stamp(){
 if(!trial())return
 before()
 for(let b of clip.data){
  let p=add(b.p,anchor),c=fresh(p,b.t,b.d,b.f,b.n,b.on)
  if(b.props)c.props=structuredClone(b.props)
  if(container(b.t))inventory(c,b.slots)
  if(crafter(b.t))maskSlots(c,b.disabled||0)
  if(bulb(b.t)||hatch(b.t)||dispenser(b.t)||crafter(b.t))c.high=b.high
  c.extended=b.extended;c.since=-10;if(button(b.t)&&b.on)c.due=world.tick+buttonTime(b.t)
  world.cells.set(key(p),c)
 }
 anchor=null;commit()
}
function begin(m){resetModes12();
 mode=m;spin=false;playing=false;boxA=boxB=anchor=null;aim=null;refresh()
}
function overlays(){
 let start,size
 if(mode==='select'&&boxA){start=boxB?low():boxA;size=boxA.map((v,i)=>Math.abs(v-(boxB||boxA)[i])+1)}
 if(mode==='paste'&&anchor){
  start=anchor;size=clip.size
  if(clip.data.length<500){
   const count=hits.length;ctx.globalAlpha=.48
   for(let b of clip.data)drawBlock(b,add(b.p,anchor))
   hits.length=count;ctx.globalAlpha=1
  }
 }
 if(!start)return
 const c=start.map((v,i)=>v+(size[i]-1)/2),ok=mode==='select'||trial()
 for(let [points] of sides(c,size))path(points,ok?'#4edfd222':'#f2505c44',ok?'#72eadf':'#ff6767',1.8)
}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointerdown=e=>{
 if(drag)return
 cv.setPointerCapture(e.pointerId);spin=false
 if(brush12&&e.button===0){
  const h=ray(e),p=h?.b?.t===tool?h.p:h?.at
  if(p&&valid(p)&&p[1]<=cut){stroke12=path12(world,p,p,tool);drag={id:e.pointerId,stroke:true};dirty=true}
  return
 }
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,elev,pan:pan.slice(),move:e.shiftKey||e.button===1,button:e.button,hit:ray(e)}
 $('auto').classList.remove('active')
}
cv.onpointermove=e=>{
 if(drag&&drag.id===e.pointerId){
  if(drag.stroke){
   if(!stroke12)return
   const h=ray(e),p=h?.b?.t===tool?h.p:h?.at
   if(p&&valid(p))stroke12=path12(world,stroke12.a,p,tool,!!e.shiftKey)
   else stroke12.ok=false
   dirty=true;return
  }
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>4)drag.moved=true
  if(drag.moved){
   if(drag.move)pan=[drag.pan[0]+dx,drag.pan[1]+dy]
   else{yaw=drag.yaw+dx*.008;elev=Math.max(-1.45,Math.min(Math.PI/2,drag.elev+dy*.007))}
   aim=null;dirty=true;return
  }
 }
 aim=ray(e);dirty=true
 $('status').textContent=aim?(aim.b?label(aim.b.t):tr('Suelo','Floor'))+'  '+(aim.b?aim.p:aim.at).join('  ·  '):'X  ·  Y  ·  Z'
}
cv.onpointerleave=()=>{aim=null;dirty=true}
cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.stroke){drag=null;endStroke12();return}
 const {hit,moved,move,button}=drag;drag=null
 if(move||moved||!hit)return
 if(picking||e.altKey){
  picking=false;$('pick9').classList.remove('active')
  if(hit.b&&kinds.includes(hit.b.t)){choose(hit.b.t);direction=hit.b.d;refresh()}
  return
 }
 if(mode==='select'){
  let p=hit.b?hit.p:hit.at
  if(!boxA||boxB){boxA=p;boxB=null}else boxB=p
  refresh()
 }else if(mode==='paste'){anchor=hit.at;refresh();if(!trial())notice(tr('Sin espacio, fuera del corte o falta soporte','Occupied, clipped or unsupported'))}
 else edit(hit,button===2)
 aim=null;dirty=true
}
cv.onpointercancel=cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;stroke12=null;dirty=true}}
function scale(f){zoom=Math.max(4,Math.min(170,zoom*f));dirty=true}
cv.onwheel=e=>{e.preventDefault();scale(Math.exp(-.001*e.deltaY))}
$('plus').onclick=()=>scale(1.2);$('minus').onclick=()=>scale(1/1.2)
$('home').onclick=()=>{spin=false;fit();refresh()}
$('plan').onclick=()=>{spin=false;yaw=0;elev=Math.PI/2;refresh()}
$('auto').onclick=()=>{spin=!spin;aim=null;refresh()}
$('numbers').onclick=()=>{levels=!levels;refresh()}
$('limit').oninput=e=>{cut=+e.target.value;aim=null;refresh()}
$('orient').onclick=()=>{if(mode==='paste')transform(false);else{direction=nextDir(direction,tool);refresh()}}
$('select').onclick=()=>begin(mode==='select'?'':'select')
$('copy').onclick=()=>capture(false);$('cut').onclick=()=>capture(true);$('paste').onclick=()=>begin('paste')
$('turn').onclick=()=>transform(false);$('mirror').onclick=()=>transform(true);$('place').onclick=stamp;$('cancel').onclick=()=>choose('use')
$('undo').onclick=()=>restore(undo,redo);$('redo').onclick=()=>restore(redo,undo)
$('half12').onclick=()=>{
 const b=cur()
 if(!b||!(stairs(b.t)||slab(b.t)))return
 const field=slab(b.t)?'type':'half',side=b.props?.[field]||'bottom'
 const next=side==='bottom'?'top':side==='top'&&slab(b.t)?'double':'bottom'
 const old=b.props
 b.props={...old,[field]:next}
 if(next==='double')b.props.waterlogged='false'
 const blocked=ALL.some(d=>{const c=world.near(b,d);return c&&!world.supported(c)})
 b.props=old
 if(blocked)return notice(tr('Retira primero las piezas apoyadas','Remove attached parts first'))
 before();b.props={...old,[field]:next}
 if(next==='double')b.props.waterlogged='false'
 commit()
}
$('use').onclick=()=>use(cur())
$('rotate').onclick=()=>{let b=cur();if(!b||b.extended)return;before();b.d=nextDir(b.d,b.t);if(world.mate(b))world.mate(b).d=b.d;b.seen=null;b.due=0;b.power=0;commit()}
function quickStone(b){
 return b.slots.every((s,i)=>s===Math.max(0,Math.min(64,b.count-i*64)))
}
const itemNames=['Piedra','Lingote de hierro','Lingote de oro','Diamante','Redstone','Roca','Palo','Tierra','Lingote de cobre','Esmeralda','Carbón','Cuarzo','Papel','Hueso','Carne podrida','Pólvora','Perla de ender','Bola de nieve','Cubo','Vagoneta','Cubo con agua','Frasco de miel','Pepita de oro','Pepita de hierro','Hilo','Flecha','Frasco de cristal','Vara de blaze','Bloque de oro','Bloque de hierro','Bloque de diamante','Bloque de esmeralda','Bloque de cobre','Bloque de redstone','Bloque de carbón','Polvo de hueso','Bloque de hueso','Trigo','Bala de heno','Lapislázuli','Bloque de lapislázuli','Bola de slime','Bloque de slime','Polvo de blaze','Bloque de nieve','Bloque de cuarzo','Lana blanca','Ladrillos de piedra','Tablones de roble','Cofre','Mesa de trabajo','Horno','Tolva','Vagoneta con tolva','Soltador','Observador','Palanca','Antorcha de redstone','Antorcha','Pistón','Pistón pegajoso','Repetidor','Comparador','Fabricador','Raíl','Raíl propulsor','Pan','Botón de piedra','Placa de presión de piedra','Losa de piedra','Cristal','Panel de cristal','Barrotes de hierro']
const itemColors=['#abb4c1','#edf5ff','#ffce46','#4ce4ea','#ff5144','#778398','#b88555','#895237','#f79c69','#50d996','#414959','#ffddcf','#fdf8e2','#f3ecd2','#af6b38','#687282','#27b399','#ecffff','#b3c5cd','#7f8a95','#5891dd','#fea72d','#ffcd46','#bfc9df','#e8ebee','#b29977','#b1e6fd','#ffa540','#f2bd34','#e4e7e8','#40d9c8','#2dda81','#cc7348','#d92d28','#302e37','#f9f5d6','#e9dcb8','#ecc853','#e0aa36','#3862ba','#18459b','#84c65a','#69ce69','#f99524','#edf7ff','#e3dfd8','#f5f3f5','#848692','#b38954','#c48333','#a4693d','#757785','#525969','#555c69','#8c8a93','#787984','#947753','#f13234','#f99d36','#a5855b','#7dba4e','#ff7960','#f66a52','#bc7747','#ac997a','#e7b34d','#c78940','#999da6','#969aa3','#868993','#b6e8ed','#9ed4ec','#d6e9ff']
const itemName=i=>es?itemNames[i]:items[i].replaceAll('_',' ')
$('slots').onclick=()=>{
 const b=cur()
 if(!container(b?.t))return
 if(crafter(b.t))return craftEditor13(b)
 const halves=world.stores(b),draft=halves.flatMap(c=>c.slots)
 let at=0
 dialog(label(b.t)+' · '+b.p.join(', '),'<div id="rack"></div><p id="stat"></p><div id="fields"><select id="kind" aria-label="Item"></select><input id="qty" aria-label="Count" type="number" min="1" max="64"><button id="empty">'+tr('Vaciar','Clear')+'</button></div><div class="row"><button id="filter">'+tr('Filtro 41 + 4','Filter 41 + 4')+'</button><button class="hot" id="apply">'+tr('Aplicar','Apply')+'</button></div>')
 const kind=$('kind'),qty=$('qty')
 kind.replaceChildren(new Option(tr('Vacía','Empty'),'-1'),...items.flatMap((s,i)=>itemAllowed13(world.version,i)?[new Option(itemName(i),String(i))]:[]))
 function render(){
  $('rack').replaceChildren(...draft.map((s,i)=>{
   const id=itemId(s),a=makeButton('',()=>{at=i;sync()})
   a.classList.toggle('picked',i===at)
   a.title=(i+1)+' · '+(s?itemName(id):tr('Vacía','Empty'))
   a.setAttribute('aria-label',a.title+' × '+units(s))
   if(s){
    const swatch=document.createElement('i')
    swatch.style.backgroundColor=itemColors[id];a.append(swatch)
    const n=document.createElement('span');n.textContent=units(s);a.append(n)
   }else a.textContent=i+1
   return a
  }))
  const count=draft.reduce((sum,s)=>sum+units(s),0)
  $('stat').textContent=tr('Ranura ','Slot ')+(at+1)+' · '+count+' · '+Math.round(100*fullness({slots:draft})/(draft.length*64))+'%'+tr(' objetos · Señal ',' items · Signal ')+level({t:b.t,count,slots:draft})+' / 15'
  $('filter').hidden=b.t!=='hopper'||!draft[at]||limitOf(itemId(draft[at]))!==64
 }
 function sync(){
  kind.value=String(itemId(draft[at]));qty.max=limitOf(+kind.value);qty.value=units(draft[at])||1;qty.disabled=!draft[at];render()
 }
 kind.onchange=()=>{draft[at]=+kind.value<0?0:stack(+kind.value,Math.min(limitOf(+kind.value),units(draft[at])||1));sync()}
 qty.oninput=()=>{const n=Number(qty.value);if(Number.isInteger(n)&&n>=1&&n<=+qty.max&&draft[at]){draft[at]=stack(itemId(draft[at]),n);render()}}
 qty.onchange=sync
 $('empty').onclick=()=>{draft[at]=0;sync()}
 $('filter').onclick=()=>{
  const id=itemId(draft[at]);if(id<0||limitOf(id)!==64||b.t!=='hopper')return
  draft.fill(stack(id===6?12:6,1));draft[0]=stack(id,41);at=0;sync()
 }
 $('apply').onclick=()=>{if(cur()!==b)return;before();halves.forEach((c,i)=>inventory(c,draft.slice(i*c.slots.length,(i+1)*c.slots.length)));$('modal').close();commit()}
 sync()
}
$('exact').onchange=$('amount').onchange=e=>{
 const b=cur()
 if(!b||(!container(b.t)&&b.t!=='target'&&!gauge(b.t)))return
 const n=Number(e.target.value)
 if(!Number.isInteger(n)||n<min11(b.t)||n>(container(b.t)?capacity(b.t):maxN(b.t))||e.target.value===''){
  e.target.value=container(b.t)?b.count:b.n;return
 }
 before()
 if(container(b.t)){if(!quickStone(b))return;inventory(b,stoneSlots(b.t,n))}else b.n=n
 commit()
}
$('pin').onclick=()=>{if(!selected)return;if(pins.length>=3)return notice(tr('Quita una señal primero','Remove a trace first'));pins.push(selected.slice());refresh()}
$('watch').onclick=()=>{watch=watch?null:selected?.slice();refresh()}
$('play').onclick=()=>{playing=!playing;refresh()}
$('next').onclick=()=>{playing=false;tick();refresh()}
$('back').onclick=()=>rewind(index-1)
$('time').oninput=e=>rewind(+e.target.value)
$('demo').onchange=e=>{const id=+e.target.value;loadWorld(sample(id,world.version),id,true)}
$('lang').onclick=()=>{es=!es;storeLocal('rs.lang',es?'es':'en');language()}
function download(blob,name){
 const link=document.createElement('a'),url=URL.createObjectURL(blob)
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function json(obj,name){download(new Blob([typeof obj==='string'?obj:JSON.stringify(obj)],{type:'application/json'}),name+'.json')}
function row(a,b){
 const item=document.createElement('div');item.className='line'
 for(let el of [a,b])if(typeof el==='string'){let span=document.createElement('span');span.textContent=el;item.append(span)}else item.append(el)
 $('content').append(item)
}
$('help').onclick=()=>dialog(tr('Taller Java','Java workbench'),es?
 '<p><b>Construcción</b> Elige una pieza y pulsa una cara para construir al lado. El suelo es de piedra en Y = −1. Pulsa R para cambiar la dirección de salida antes de colocar. Los ojos del observador miran en sentido contrario a su salida. Usa clic derecho o Quitar para romper.</p><p><b>Cámara</b> Arrastra para girar, Mayús + arrastrar para desplazar, rueda para acercar. El corte visual permite acceder a caras ocultas. La simulación sigue activa detrás del corte.</p><p><b>Pruebas</b> Con Usar, pulsa una palanca, botón o diana. Pulsa el polvo aislado para cambiar su forma. El repetidor cambia de retardo y el comparador de modo. Un tick de redstone son dos ticks de juego. Espacio pausa, coma retrocede y punto avanza. Las tres curvas muestran hasta 64 ticks. Vigilar detiene el tiempo si cambia la celda.</p><p><b>Copiar</b> Marca dos esquinas, copia y pulsa la cara de destino. Se pega desde la esquina de coordenadas mínimas. Gira o refleja antes de confirmar. El recuadro rojo indica colisión o falta de soporte.</p><p><b>Precisión</b> La referencia es Java '+world.version+'. El motor aproxima el orden de actualizaciones, la cuasiconectividad, los pulsos breves y las interacciones entre pistones. No reproduce chunks, entidades, inventarios arbitrarios ni eventos pendientes al exportar. Verifica los tiempos críticos en un mundo de pruebas.</p>':
 '<p><b>Build</b> Select a part and click a face. Stone floor at Y = −1. R sets the output direction. Observer eyes face away from the output. Right-click or Remove to break.</p><p><b>Camera</b> Drag to orbit, Shift-drag to pan, wheel to zoom. Cutaway hides blocks without stopping the circuit.</p><p><b>Test</b> Use toggles switches, isolated dust, repeater delays and comparator mode. Click a target to simulate a hit. Two game ticks equal one redstone tick. Space pauses, comma goes back, period steps forward. Watch stops when a cell changes.</p><p><b>Copy</b> Select opposite corners and copy. Pick a destination face. The anchor is the minimum XYZ corner. Rotate or mirror before placing. Red means a collision or missing support.</p><p><b>Accuracy</b> Java '+world.version+' reference. Update order, quasi-connectivity, short pulses and piston interactions are approximate. Chunks, entities, arbitrary inventories and scheduled events on export are not reproduced. Test critical timing in a separate world.</p>')
$('list').onclick=()=>{
 dialog(tr('Lista de materiales','Materials'),'<p>'+tr('Sin contar el suelo de piedra.','Stone floor excluded.')+'</p>')
 const counts={}
 for(const b of world.cells.values())if(b.t!=='piston_head'&&!(door(b.t)&&b.n===3))counts[b.t]=(counts[b.t]||0)+(doubleSlab(b)?2:1)
 for(const [t,n] of Object.entries(counts).sort((a,b)=>b[1]-a[1]))row(label(t),n+' ×')
}
$('export').onclick=()=>{
 playing=false;refresh()
 dialog(tr('Llevar a Java','Export to Java'),'<p>'+tr('Se exporta el montaje completo en su posición actual. No se guardan los ticks pendientes. Prueba primero en un mundo creativo de Java '+world.version+'.','Exports the whole current build without pending ticks. Test first in a Java '+world.version+' creative world.')+'</p><label><input type="checkbox" id="floor" checked> '+tr('Incluir base de piedra','Include stone foundation')+'</label><p>'+tr('Litematica: coloca el archivo en la carpeta schematics de tu instancia. Para bloques de estructuras usa .nbt. Se conservan las ranuras de los 73 objetos admitidos.','For Litematica, put the file in the instance schematics folder. Use .nbt for structure blocks. Slot positions are preserved for 73 supported items.')+'</p>')
 if([...world.cells.values()].some(b=>modelOnly(b.t))){
  const warning=document.createElement('p')
  warning.textContent=tr('Las maquetas pueden perder estados o datos al exportar. Revisa orientación, bloques dobles y contenido en Java.','Model states or data may be lost on export. Check facing, multi-block parts and contents in Java.')
  $('content').append(warning)
 }
 if(!releases.get(world.version))$('content').replaceChildren(ui('p',tr('Este perfil histórico permite JSON y PNG.','This historical profile supports JSON and PNG.')))
 else for(const lite of [true,false,'schem']){
  const ext=lite==='schem'?'schem':lite?'litematic':'nbt'
  $('content').append(makeButton('↓ .'+ext,async()=>{
   try{download(await gzipNBT(world,lite,$('floor').checked),'redstone-studio.'+ext)}
   catch(e){alert(tr('No se pudo exportar. ','Export failed. ')+e.message)}
  }))
 }
 $('content').append(makeButton('↓ JSON',()=>json(world.encode(),'redstone-studio')),makeButton('↓ PNG',()=>cv.toBlob(b=>download(b,'redstone.png'))))
}
const localDesigns=()=>{try{const a=JSON.parse(readLocal(PROJECTS));return Array.isArray(a)?a:[]}catch{return []}}
function openDesign(raw){
 try{let w=World.decode(raw);loadWorld(w,7,true);$('modal').close()}
 catch{alert(tr('Archivo no compatible','Unsupported design'))}
}
$('files').onclick=()=>{
 playing=false;refresh()
 const a=localDesigns()
 dialog(tr('Mis construcciones','My builds'),'<p>'+tr('Copias en este navegador. Importa JSON del taller, .nbt, .schem o .litematic de hasta 32 × 24 × 32 y solo con materiales admitidos. Importación experimental.','Local copies. Open workbench JSON, .nbt, .schem or .litematic files up to 32 × 24 × 32 containing supported blocks. Experimental import.')+'</p><input id="name" maxlength="60" placeholder="'+tr('Nombre','Name')+'"><div class="row"><button id="saven" class="hot">'+tr('Guardar copia','Save copy')+'</button><button id="loadfile">'+tr('Importar','Import')+'</button></div>')
 $('content').append(makeButton(tr('Texturas locales · ZIP / JAR','Local textures · ZIP / JAR'),packPanel))
 $('saven').onclick=()=>{
  const name=$('name').value.trim();if(!name){$('name').focus();return}
  if(storeLocal(PROJECTS,JSON.stringify([{name,data:world.encode()},...a])))$('files').click()
 }
 $('loadfile').onclick=()=>$('upload').click()
 if(readLocal(SLOT))row(makeButton(tr('Último autoguardado','Last autosave'),()=>openDesign(readLocal(SLOT))),'Java')
 a.forEach((v,i)=>row(makeButton(v.name,()=>openDesign(v.data)),makeButton('×',()=>{
  if(confirm(tr('¿Eliminar esta copia? ','Delete this copy? ')+v.name)){storeLocal(PROJECTS,JSON.stringify(a.filter((_,k)=>k!==i)));$('files').click()}
 })))
 const legacy=readLocal('redstone.v1'),old=readLocal('rs.projects.v1')
 if(legacy||old){
  const p=document.createElement('p');p.textContent=tr('Tus diseños de Aurora permanecen intactos. Son de otro modelo de circuitos. Puedes descargar una copia para la versión archivada.','Your Aurora designs are untouched. Download a copy for the archived editor.');$('content').append(p)
  if(legacy)$('content').append(makeButton('↓ Aurora JSON',()=>json({circuit:legacy},'aurora')))
  try{for(const entry of JSON.parse(old)||[])$('content').append(makeButton('↓ '+entry.name,()=>json({circuit:entry.code},'aurora-copy')))}catch{}
 }
}
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>4000000)throw Error('4 MB')
  const w=/\.json$/i.test(file.name)?World.decode(await file.text()):await loadNBT(file)
  previewImport(w,file.name)
 }catch(err){alert(tr('No se ha cambiado el circuito. Revisa el formato, tamaño o bloques no compatibles. ','No changes. Check file size, format or unsupported blocks. ')+err.message.slice(0,140))}
 e.target.value=''
}
$('share').onclick=async()=>{
 const code=btoa(world.encode())
 if(code.length>30000){$('export').click();return}
 const url=location.href.split(/[?#]/)[0]+'#java='+code
 try{await navigator.clipboard.writeText(url);notice(tr('Enlace copiado','Link copied'))}
 catch{dialog(tr('Copiar enlace','Copy link'),'<input readonly id="link">');$('link').value=url;$('link').select()}
}
window.onkeydown=e=>{
 if($('modal').open||e.target.tagName==='SELECT'||e.target.tagName==='INPUT')return
 const k=e.key.toLowerCase()
 if(!e.ctrlKey&&!e.metaKey&&['i','g','v','b'].includes(k)){e.preventDefault();$(({i:'safe12',g:'brush12',v:'trace12',b:'map12'})[k]).click();return}
 if(k==='/'&&W>480){e.preventDefault();$('search9').focus();return}
 if(k==='escape'){resetModes12();picking=false;$('pick9').classList.remove('active')}
 if(e.ctrlKey||e.metaKey){
  const id=k==='z'?(e.shiftKey?'redo':'undo'):k==='y'?'redo':k==='c'&&boxB?'copy':k==='v'&&clip?'paste':null
  if(id){e.preventDefault();$(id).click()}return
 }
 const id=({' ':'play',',':'back','.':'next',r:'orient',s:'select',escape:'cancel',f:'home'})[k]
 if(id){e.preventDefault();$(id).click()}
 if(k==='enter'&&mode==='paste')$('place').click()
 if(/^[0-9]$/.test(k))choose(['use','redstone_wire','lever','redstone_lamp','repeater','redstone_torch','stone_button','stone','comparator','observer'][+k])
}
function init(){
 let w,id=15,msg=''
 try{
  const demoKey=new URLSearchParams(location.search).get('build')
  if(location.hash.startsWith('#java=')){
   if(location.hash.length>500000)throw Error()
   w=World.decode(atob(location.hash.slice(6)));id=7
  }else if(/^#r[12]\./.test(location.hash)){
   const raw=location.hash.slice(1)
   dialog('Aurora','<p>'+tr('Este enlace pertenece a la versión anterior. Los componentes virtuales no tienen equivalencia directa en Java. Descarga el diseño original.','This is a legacy circuit. Its virtual components cannot be translated directly to Java. Download the original design.')+'</p>')
   $('content').append(makeButton('↓ JSON',()=>json({circuit:raw},'aurora')))
  }else if(demoKey!==null&&/^(?:[0-689]|1[0-9])$/.test(demoKey))id=+demoKey
  else if(readLocal(SLOT)){w=World.decode(readLocal(SLOT));id=7}
 }catch{msg=tr('Diseño no compatible','Unsupported design')}
 const requested=new URLSearchParams(location.search).get('java')
 const version=releases.has(requested)?requested:preferred()
 if(!w&&id===15&&!location.search.includes('build=')&&!canSample(id,version))id=0
 if(!w&&!canSample(id,version)){id=6;msg=tr('Ejemplo incompatible · mundo vacío','Incompatible example · empty world')}
 resize();loadWorld(w||sample(id,version),id);language();scene()
 if(msg)notice(msg)
}
window.onresize=()=>{resize();dirty=true}
window.onhashchange=init
let last=0,elapsed=0,drawAt=0
function animate(ms){
 const dt=Math.min(120,ms-last);last=ms
 if(playing&&!$('modal').open){
  elapsed+=dt
  const gap=1000/Number($('speed').value)
  while(elapsed>=gap&&playing){elapsed-=gap;tick()}
 }else elapsed=0
 if(spin&&!drag){yaw+=dt*.00019;dirty=true}
 if((dirty||motionActive&&playing&&!$('modal').open)&&ms-drawAt>=16){scene(playing?Math.min(1,elapsed*Number($('speed').value)/1000):0);diagnostics();drawAt=ms;dirty=false}
 requestAnimationFrame(animate)
}
init();requestAnimationFrame(animate)
