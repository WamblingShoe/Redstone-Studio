'use strict'
const $=id=>document.getElementById(id)
let es=navigator.language.startsWith('es'),world,tool='use',selected=null,direction=0,playing=true,dirty=true,active=0
let frames=[],index=0,undo=[],redo=[],watch=null,pins=[],drag=null,mode='',boxA,boxB,clip=null,anchor=null
const SLOT='rs.java.1',PROJECTS='rs.java.projects',colors=['#85dfca','#ffc27b','#bfa1ff']
const tr=(a,b)=>es?a:b
const spanish=['Piedra','Cristal','Lana blanca','Lana roja','Lana cian','Obsidiana','Polvo','Antorcha','Palanca','Botón','Redstone','Repetidor','Comparador','Observador','Lámpara','Pistón','Pegajoso','Slime','Miel','Diana','Barril']
const english=['Stone','Glass','White wool','Red wool','Cyan wool','Obsidian','Dust','Torch','Lever','Button','Redstone','Repeater','Comparator','Observer','Lamp','Piston','Sticky piston','Slime','Honey','Target','Barrel']
const label=t=>t==='use'?tr('Usar','Use'):t==='erase'?tr('Quitar','Remove'):t==='piston_head'?tr('Cabeza','Head'):(es?spanish:english)[kinds.indexOf(t)]
const dirs=()=>es?['Este','Sur','Oeste','Norte','Arriba','Abajo']:['East','South','West','North','Up','Down']
const orientable=t=>diode(t)||piston(t)||t==='observer'||t==='barrel'
const flat=t=>diode(t)||switcher(t)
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
 if(wire(t)||torch(t)||diode(t)||switcher(t)){
  if(wire(t)){tile(18,3,11,36,'dark');tile(5,16,38,10,'pin');tile(18,14,12,12,'#ff5136');return a}
  if(!torch(t))tile(4,26,40,9,'board')
  if(t==='stone_button')tile(10,12,28,15,'stone')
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
function language(){
 document.documentElement.lang=es?'es':'en'
 const options=es?['Escalera de pulsos','Torre de antorchas','Elevador doble','Bloqueo de repetidor','Resta con barriles','Cuasiconectividad','Mundo vacío','Personalizado']:['Pulse staircase','Torch tower','Twin lift','Repeater lock','Barrel subtraction','Quasi-connectivity','Empty world','Custom']
 $('demo').replaceChildren(...options.map((n,i)=>new Option(n,String(i))));$('demo').lastChild.disabled=true
 for(const [id,a,b] of [['files','Proyectos','Projects'],['share','Compartir','Share'],['export','Exportar ↗','Export ↗'],['lang','EN','ES'],['palTitle','Inventario','Inventory'],['ins','Inspector','Inspector'],['select','Selección','Select'],['paste','Pegar','Paste'],['copy','Copiar','Copy'],['cut','Cortar','Cut'],['mirror','Reflejar','Mirror'],['place','Pegar aquí','Place here'],['plan','Planta','Top'],['sig','Últimos 64 ticks','Last 64 ticks'],['pin','Fijar','Pin'],['slice','Corte visual','Cutaway'],['list','Materiales','Materials'],['use','Activar','Use'],['rotate','Girar','Rotate']])$(id).textContent=tr(a,b)
 for(const [id,a,b] of [['auto','Órbita','Orbit'],['home','Centrar','Fit'],['undo','Deshacer','Undo'],['redo','Rehacer','Redo'],['orient','Dirección de salida · R','Output direction · R'],['numbers','Mostrar señales','Power levels'],['back','Tick anterior','Previous tick'],['next','Tick siguiente','Next tick']])$(id).title=tr(a,b)
 $('palette').replaceChildren()
 for(const t of ['use','erase',...kinds.slice(6),...kinds.slice(0,6)]){
  const btn=makeButton('',()=>choose(t)),s=document.createElement('span')
  s.textContent=label(t);btn.dataset.type=t;btn.title=kinds.includes(t)?'minecraft:'+t:label(t)
  if(kinds.includes(t))btn.append(icon(t))
  else{let m=document.createElement('strong');m.textContent=t==='use'?'↖':'×';btn.append(m)}
  btn.append(s);$('palette').append(btn)
 }
 $('notes').textContent=tr('Modelo experimental. El suelo es de piedra. El corte solo oculta bloques. Consulta ? para ver límites y controles.','Experimental model. Stone floor. Cutaway only hides blocks. Open ? for controls and limits.')
 refresh()
}
function choose(t){
 mode='';tool=t;spin=false;aim=null;boxA=boxB=anchor=null
 if(flat(t))direction%=4
 refresh()
}
function placement(hit){
 if(!hit||!valid(hit.at)||hit.at[1]>cut||world.get(hit.at)||!kinds.includes(tool))return null
 const f=switcher(tool)||torch(tool)?hit.d:4
 const b=fresh(hit.at,tool,flat(tool)?direction%4:orientable(tool)?direction:0,f,tool==='barrel'?0:tool==='target'?15:1)
 return world.supported(b)?b:null
}
function sampleState(){
 return {tick:world.tick,cells:structuredClone(world.cells)}
}
function record(){
 frames.length=index;frames.push(sampleState())
 if(frames.length>Math.min(129,Math.max(3,Math.floor(95000/Math.max(1,world.cells.size))))){frames.shift();index--}
}
function save(){
 storeLocal(SLOT,world.encode());active=7
 if(location.hash||location.search)try{history.replaceState(null,'',location.pathname)}catch{}
}
function commit(){
 world.prune();world.settle();record();save();refresh()
}
function before(){
 undo.push(world.encode());if(undo.length>48)undo.shift();redo=[];world.drops=[]
}
function loadWorld(w,id=7,remember=false,reset=true){
 if(remember)before()
 world=w;selected=null;watch=null;pins=[];index=0;frames=[];record()
 active=id;cut=23;$('limit').value=23;spin=false;playing=true;direction=0
 if(reset)fit()
 if(id===0){selected=[10,4,0];pins=[[10,4,0],[10,4,2],[10,4,4]]}
 if(id===2)selected=[-4,0,0]
 if(id===3)selected=[0,0,0]
 if(id===4)selected=[0,0,0]
 if(id===5)selected=[0,3,0]
 choose('use')
}
function restore(from,to){
 if(!from.length)return
 to.push(world.encode());loadWorld(World.decode(from.pop()),7,false,false);playing=false;save();refresh()
}
function state(p){const a=p&&world.get(p);return a?[a.t,a.d,a.n,a.on,a.power,a.extended,a.lit,a.locked,a.mask].join('/'):'air'}
function rewind(i){
 if(!frames[i])return
 playing=false;index=i;const frame=frames[i];world.tick=frame.tick;world.cells=structuredClone(frame.cells);world.base.clear();world.settle();aim=null;refresh()
}
function tick(){
 const old=state(watch)
 if(index+1<frames.length){let f=frames[++index];world.tick=f.tick;world.cells=structuredClone(f.cells);world.base.clear();world.settle()}
 else{world.step();index++;record()}
 if(watch&&old!==state(watch)){playing=false;notice(tr('Cambio en tick ','Change at tick ')+world.tick)}
 if(world.drops.length){notice(tr('Piezas sin soporte: ','Unsupported parts: ')+world.drops.length);world.drops=[]}
 dirty=true
}
function use(b){
 if(!b)return
 if(switcher(b.t)||wire(b.t)||diode(b.t)||b.t==='target'){
  before();world.use(b);commit()
 }
}
function edit(h,erase=false){
 if(!h)return
 if(erase||tool==='erase'){
  if(!h.b)return
  before();world.remove(h.p);selected=null;commit()
 }else if(tool==='use'){
  selected=h.b?h.p:null
  if(h.b)use(h.b)
  refresh()
 }else{
  const b=placement(h)
  if(!b)return notice(tr('Posición ocupada, sin soporte o fuera del límite','Occupied, unsupported or out of bounds'))
  before();world.cells.set(key(b.p),b);selected=b.p;commit()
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
 dirty=true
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
 $('dims').textContent=mode==='paste'?clip.size.join('×'):boxB?boxA.map((v,i)=>Math.abs(v-boxB[i])+1).join('×'):tr('2 esquinas','2 corners')
 $('place').disabled=!anchor||!trial()
 $('tip').textContent=mode==='select'?tr('Pulsa dos esquinas opuestas del volumen','Pick two opposite corners'):mode==='paste'?tr('Elige el destino · R gira','Pick destination · R rotates'):tool==='use'?tr('Arrastra para girar · Mayús para mover · Clic para usar','Drag to orbit · Shift to pan · Click to use'):tr('Clic sobre una cara · R cambia la salida','Click a face · R changes output')
 $('height').textContent=cut===23?tr('Todo','All'):'Y ≤ '+cut
 diagnostics()
}
function diagnostics(){
 const b=cur(),t=b?.t,p=world.signal(b)
 $('clock').textContent='T '+world.tick;$('total').textContent=world.cells.size+tr(' piezas',' parts')
 $('time').max=Math.max(1,frames.length-1);$('time').value=index;$('back').disabled=!index
 $('power').textContent=p+' / 15';$('part').textContent=b?label(t):label(tool)
 $('coords').textContent=selected?'X '+selected[0]+'  Y '+selected[1]+'  Z '+selected[2]:'32 × 24 × 32'
 $('bars').innerHTML=Array.from({length:15},(_,i)=>'<i class="'+(i<p?'lit':'')+'"></i>').join('')
 const info=[]
 if(b){
  if(orientable(t))info.push(tr('Salida ','Output ')+dirs()[b.d])
  if(t==='observer')info.push(tr('Observa ','Watches ')+dirs()[opp(b.d)])
  if(t==='repeater')info.push((b.n*2)+tr(' ticks de juego',' game ticks')+(b.locked?tr(' · Bloqueado',' · Locked'):''))
  if(t==='comparator')info.push(b.on?tr('Resta','Subtract'):tr('Comparación','Compare'))
  if(b.blocked)info.push(tr('Movimiento bloqueado','Movement blocked'))
  if(b.quasi)info.push(tr('Cuasiconectividad','Quasi-connectivity'))
  if(b.burn>world.tick)info.push(tr('Antorcha quemada','Burned out'))
  if(b.due)info.push('Δt '+(b.due-world.tick))
  if(b.strong||b.weak)info.push(b.strong?tr('Potencia fuerte','Strong power'):tr('Potencia débil','Weak power'))
  if(t==='barrel')info.push(tr('Contenido equivalente en piedra','Equivalent stone inventory'))
  if(t==='target')info.push(tr('Pulsa para simular una flecha','Click to simulate an arrow'))
 }
 $('detail').textContent=info.join(' · ')||(b?'minecraft:'+t:tr('Selecciona una pieza.','Select a part.'))
 $('use').hidden=!(wire(t)||switcher(t)||diode(t)||t==='target')
 $('rotate').hidden=!orientable(t)||b.extended
 $('amountWrap').hidden=!['barrel','target'].includes(t)
 if(!$('amountWrap').hidden){
  $('amount').min=t==='target'?1:0;$('amountLabel').textContent=tr('Nivel ','Level ')+b.n
  if(document.activeElement!==$('amount'))$('amount').value=b.n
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
 }
 if(!mirror)clip.size=[z,y,x]
 refresh()
}
function trial(){
 if(!anchor||!clip)return false
 const proposed=new Set()
 for(let b of clip.data){
  const q=add(b.p,anchor)
  if(!valid(q)||world.get(q)||q[1]>cut)return false
  if(full(b.t))proposed.add(key(q))
 }
 return clip.data.every(b=>!thin(b.t)||world.supported({...b,p:add(b.p,anchor)})||proposed.has(key(vec(add(b.p,anchor),opp(b.f)))))
}
function stamp(){
 if(!trial())return
 before()
 for(let b of clip.data){
  let p=add(b.p,anchor),c=fresh(p,b.t,b.d,b.f,b.n,b.on)
  c.extended=b.extended;c.since=-10;if(b.t==='stone_button'&&b.on)c.due=world.tick+20
  world.cells.set(key(p),c)
 }
 anchor=null;commit()
}
function begin(m){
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
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,elev,pan:pan.slice(),move:e.shiftKey||e.button===1,button:e.button,hit:ray(e)}
 $('auto').classList.remove('active')
}
cv.onpointermove=e=>{
 if(drag&&drag.id===e.pointerId){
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
 const {hit,moved,move,button}=drag;drag=null
 if(move||moved||!hit)return
 if(mode==='select'){
  let p=hit.b?hit.p:hit.at
  if(!boxA||boxB){boxA=p;boxB=null}else boxB=p
  refresh()
 }else if(mode==='paste'){anchor=hit.at;refresh();if(!trial())notice(tr('Sin espacio, fuera del corte o falta soporte','Occupied, clipped or unsupported'))}
 else edit(hit,button===2)
 aim=null;dirty=true
}
cv.onpointercancel=cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
function scale(f){zoom=Math.max(4,Math.min(170,zoom*f));dirty=true}
cv.onwheel=e=>{e.preventDefault();scale(Math.exp(-.001*e.deltaY))}
$('plus').onclick=()=>scale(1.2);$('minus').onclick=()=>scale(1/1.2)
$('home').onclick=()=>{spin=false;fit();refresh()}
$('plan').onclick=()=>{spin=false;yaw=0;elev=Math.PI/2;refresh()}
$('auto').onclick=()=>{spin=!spin;aim=null;refresh()}
$('numbers').onclick=()=>{levels=!levels;refresh()}
$('limit').oninput=e=>{cut=+e.target.value;aim=null;refresh()}
$('orient').onclick=()=>{if(mode==='paste')transform(false);else{direction=(direction+1)%(flat(tool)?4:6);refresh()}}
$('select').onclick=()=>begin(mode==='select'?'':'select')
$('copy').onclick=()=>capture(false);$('cut').onclick=()=>capture(true);$('paste').onclick=()=>begin('paste')
$('turn').onclick=()=>transform(false);$('mirror').onclick=()=>transform(true);$('place').onclick=stamp;$('cancel').onclick=()=>choose('use')
$('undo').onclick=()=>restore(undo,redo);$('redo').onclick=()=>restore(redo,undo)
$('use').onclick=()=>use(cur())
$('rotate').onclick=()=>{let b=cur();if(!b||b.extended)return;before();b.d=(b.d+1)%(diode(b.t)?4:6);b.seen=null;b.due=0;b.power=0;commit()}
$('amount').onchange=e=>{if(cur()){before();cur().n=+e.target.value;commit()}}
$('pin').onclick=()=>{if(!selected)return;if(pins.length>=3)return notice(tr('Quita una señal primero','Remove a trace first'));pins.push(selected.slice());refresh()}
$('watch').onclick=()=>{watch=watch?null:selected?.slice();refresh()}
$('play').onclick=()=>{playing=!playing;refresh()}
$('next').onclick=()=>{playing=false;tick();refresh()}
$('back').onclick=()=>rewind(index-1)
$('time').oninput=e=>rewind(+e.target.value)
$('demo').onchange=e=>{const id=+e.target.value;loadWorld(sample(id),id,true)}
$('lang').onclick=()=>{es=!es;storeLocal('rs.lang',es?'es':'en');language()}
