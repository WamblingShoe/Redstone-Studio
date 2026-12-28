'use strict'
const $=id=>document.getElementById(id),canvas=$('board'),g=canvas.getContext('2d')
let frames=[],cursor=0,watch=null
function timeline(){
 $('seek').max=Math.max(1,frames.length-1)
 $('seek').value=cursor
 $('seek').disabled=frames.length<2
 $('back').disabled=cursor===0
 $('watch').disabled=!selected&&!watch
 $('watch').classList.toggle('active',!!watch)
 $('watch').textContent=watch?'◉ '+watch.join(',')+' ×':tr('◉ Break on change','◉ Parar al cambiar')
}
function resetTime(){frames=[board.snapshot()];cursor=0;watch=null;signals=[]}
function recordEdit(){
 frames.length=cursor+1;frames[cursor]=board.snapshot()
}
function rewind(to){
 if(!frames[to])return
 playing=false;cursor=to;board.recover(frames[to])
 signals=selected?frames.slice(Math.max(0,cursor-63),cursor+1).map(f=>f.cells.get(key(...selected))?.p||0):[]
 refresh()
}
function watchState(){
 const b=watch&&board.get(...watch)
 return b?[b.t,b.on,b.p,b.blocked||false].join(':'):''
}
$('watch').onclick=()=>{watch=watch?null:selected?.slice();timeline()}
$('back').onclick=()=>rewind(cursor-1)
$('seek').oninput=e=>rewind(+e.target.value)
let es=navigator.language.startsWith('es'),board,layer=0,dir=0,view=0,zoom=1,panX=0,panY=0,W,H,S,tool=0,hover,selected,playing=true,labels=false,signals=[],historyBack=[],future=[],demo=0
const tr=(a,b)=>es?b:a
const names=()=>es?['Usar','Polvo','Palanca','Lámpara','Repetidor','Inversor','Botón','Reloj','Comparador','Vía','Borrar','Pistón','Pegajoso','Observador','Bloque','Slime','Miel']:['Interact','Dust','Lever','Lamp','Repeater','Inverter','Button','Clock','Comparator','Via','Erase','Piston','Sticky','Observer','Block','Slime','Honey']
const title=t=>t==='head'?tr('Piston head','Cabeza'):names()[types.indexOf(t)]
const icons=[
'M5 3L19 13L13 14L17 21L14 22L10 15L5 19Z',
'M2 12H22M12 2V22M8 8H16V16H8Z',
'M3 17H21V21H3ZM10 17L16 6M14 4H20V8H14Z',
'M4 5H20V21H4ZM8 9H16V17H8ZM12 1V3',
'M2 12H22M4 6L10 12L4 18M13 6L19 12L13 18',
'M2 12H5M5 4L17 12L5 20ZM17 12A2 2 0 1 1 21 12A2 2 0 1 1 17 12',
'M3 15H21V20H3ZM7 15V8H17V15M12 2V5',
'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 6V12L16 15',
'M3 6H8L15 12L8 18H3M16 5V19M16 12H22',
'M5 8L12 3L19 8M12 3V21M5 16L12 21L19 16',
'M3 14L14 3L22 11L12 21H10ZM8 9L16 17M11 21H22',
'M3 6H11V18H3ZM11 12H20M20 5V19',
'M3 6H11V18H3ZM11 12H18M18 5V19H21V5Z',
'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12A3 3 0 1 1 15 12A3 3 0 1 1 9 12',
'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
'M3 4H21V20H3ZM7 9V11M17 9V11M9 15H15',
'M6 3H18L23 12L18 21H6L1 12ZM9 8H15L17 12L15 16H9L7 12Z']
function project(x,y,h=0){
 let a=x-7,b=y-5
 for(let i=0;i<view;i++)[a,b]=[-b,a]
 return [W/2+panX+(a-b)*S,H/2+panY+(a+b)*S*.53-h*S]
}
function pick(e,parts=tool===0||tool===10||e.button===2){
 let r=canvas.getBoundingClientRect(),a=(e.clientX-r.left-W/2-panX)/S,b=(e.clientY-r.top-H/2-panY)/(.53*S)
 // Hit-test raised parts before intersecting the floor plane.
 if(parts){
  let hit=null,front=-Infinity
  const mx=e.clientX-r.left,my=e.clientY-r.top
  for(const c of board.cells.values()){
   if(c.z!==layer||c.t==='dust')continue
   const [cx,cy]=project(c.x,c.y)
   let dx=Math.abs(mx-cx)/S,dy=(cy-my)/S
   const height={slime:.76,honey:.76,block:.76,piston:.65,sticky:.65,observer:.65,head:.5,lamp:.80,clock:.57,button:.38,via:.28}[c.t]||.16
   let over=dx<.79&&dy>=-(.79-dx)*.53&&dy<=height+(.79-dx)*.53
   if(c.t==='lever'){
    const [tx,ty]=project(c.x+(c.on?.21:-.21),c.y,.81)
    const u=Math.max(0,Math.min(1,(cy-my)/(cy-ty)))
    over||=Math.abs(mx-cx-u*(tx-cx))<.29*S&&dy>=0&&my>=ty-.23*S
   }
   if(directed(c.t))over||=dx<.55&&dy>0&&dy<.74
   if(over&&cy>front){front=cy;hit=[c.x,c.y,c.z]}
  }
  if(hit)return hit
 }
 let x=(b+a)/2,y=(b-a)/2
 for(let i=0;i<view;i++)[x,y]=[y,-x]
 x=Math.round(x+7);y=Math.round(y+5)
 return inside(x,y,layer)?[x,y,layer]:null
}
function poly(points,fill,edge){
 g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=fill;g.fill()
 if(edge){g.strokeStyle=edge;g.lineWidth=.85;g.stroke()}
}
function line(a,b,color,width){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function box(x,y,z,r,h,top,l,rgt){
 let [a,b]=project(x,y,z+h),v=r*S*2,k=v*.53,d=h*S
 poly([[a-v,b],[a,b+k],[a,b+k+d],[a-v,b+d]],l)
 poly([[a+v,b],[a,b+k],[a,b+k+d],[a+v,b+d]],rgt)
 poly([[a-v,b],[a,b-k],[a+v,b],[a,b+k]],top,'#0003')
}
function textAt(s,x,y,size,color){
 g.fillStyle=color;g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)
}
function drawPart(b){
 const {x,y,t,p,d,n,on}=b,red=p?'rgb(255,'+(35+5*p)+',68)':'#84313d',shine=p?'#ffd4a2':'#b95460'
 const tile=(z,r,h,...c)=>box(x,y,z,r,h,...c)
 let P=(u,v,h)=>project(x+u,y+v,h)
 if(p){g.shadowColor=t==='lamp'?'#ffab38':'#ff203c';g.shadowBlur=S*.42}
 if(conductor(b)){
  D.forEach(([u,v],i)=>{
   const a=board.near(b,i)
   if(!a)return
   if(directed(a.t)&&a.t!=='compare'&&a.d%2!==i%2)return
   line(P(0,0,.03),P(u*(conductor(a)?.51:.75),v*(conductor(a)?.51:.75),.03),red,S*.19)
  })
  tile(.01,.17,.08,red,'#8e2332','#671d2a')
  if(t==='via'){tile(.08,.27,.12,'#72bdfc','#326191','#174366');tile(.21,.14,.08,red,'#75253c','#511528')}
 }else if(glue(t)||t==='block'){
  const colors=t==='slime'?['#82eb9e','#44966c','#24654e']:t==='honey'?['#ffcc64','#e4903a','#ab581e']:['#b8c5d6','#758398','#566276']
  tile(0,.465,.76,...colors)
  tile(.76,.34,.02,glue(t)?'#ffffff40':'#94a5bc',colors[1],colors[2])
  if(glue(t))tile(.78,.15,.02,colors[0],colors[1],colors[2])
 }else if(actuator(t)||t==='observer'||t==='head'){
  const [u,v]=D[d],A=(i,j,h)=>P(u*i-v*j,v*i+u*j,h)
  const cap=t==='sticky'?'#78f09a':'#ffc775'
  if(t==='head'){
   line(A(-.7,0,.33),A(.24,0,.33),'#cb8f57',S*.28)
   const source=board.near(b,(d+2)%4)
   line(A(.21,-.37,.35),A(.21,.37,.35),source?.t==='sticky'?'#69e092':'#ffc775',S*.29)
  }else{
   tile(0,.425,.65,t==='observer'?'#8597ab':'#55677c','#475267','#253045')
   if(t==='observer'){
    for(let j of [-.15,.15])box(x-.22*u-v*j,y-.22*v+u*j,.65,.075,.09,'#162439','#172031','#162439')
    box(x+.25*u,y+.25*v,.65,.115,.08,p?'#ffefd2':'#a71e39',red,red)
   }else{
    poly([A(.19,-.4,.67),A(.4,-.4,.67),A(.4,.4,.67),A(.19,.4,.67)],cap)
    poly([A(.13,0,.68),A(-.23,-.22,.68),A(-.23,.22,.68)],b.blocked?'#ff5555':'#e4f0ff')
    if(b.blocked)textAt('!',...P(0,0,1.12),16,'#ff746f')
   }
  }
 }else if(t==='lamp'){
  tile(0,.41,.76,p?'#ffdc84':'#685449',p?'#fa9239':'#493735',p?'#c46221':'#322529')
  tile(.76,.30,.035,p?'#fff5b4':'#957351','#634332','#7b4931')
  for(let i of [-1,1]){let [a,b]=P(0,0,.75);line([a+i*.41*S,b+.22*S],[a+i*.41*S,b+.94*S],'#2a192975',.07*S)}
 }else{
  tile(0,.38,.16,'#a8b7c8','#627188','#384760')
  if(t==='lever'){
   line(P(0,0,.18),P(on?.21:-.21,0,.81),'#e9b879',S*.14)
   box(x+(on?.21:-.21),y,.7,.13,.22,p?'#78fbc6':'#f56c69','#6f4950','#343244')
  }else if(t==='clock'||t==='button'){
   tile(.16,.27,t==='clock'?.41:p?.08:.22,t==='clock'?'#75dbf8':red,'#315777','#343953')
   if(t==='clock'){let a=board.tick*Math.PI/(2*n);line(P(0,0,.6),P(Math.cos(a)*.23,Math.sin(a)*.23,.6),'#12334d',.09*S)}
  }else{
   const [u,v]=D[d],A=(i,j,h)=>P(u*i-v*j,v*i+u*j,h)
   poly([A(.38,0,.18),A(-.02,.23,.18),A(-.02,-.23,.18)],'#182234')
   for(let j of t==='compare'?[-.16,.16]:[0]){
    const f=t==='repeat'?-.09-.055*n:-.21
    box(x+u*f-v*j,y+v*f+u*j,.17,.087,.29,'#cca263','#946347','#684332')
    box(x+u*f-v*j,y+v*f+u*j,.46,.115,.16,shine,red,'#822336')
   }
   if(t==='not'||t==='compare')textAt(t==='not'?'¬':on?'−':'≥',...P(0,0,.86),Math.max(12,S*.43),'#f4fcff')
  }
 }
 g.shadowBlur=0
 if(labels)textAt(p,...P(0,0,t==='dust'?.27:1.13),Math.max(10,S*.39),'#fff')
}
function draw(){
 S=Math.max(2,Math.min((W-24)/26,(H-92)/13.78))*zoom
 g.clearRect(0,0,W,H)
 g.fillStyle='#849ab321'
 for(let i=panX%22;i<W;i+=22)for(let j=panY%22;j<H;j+=22)g.fillRect(i,j,1.3,1.3)
 let tiles=[]
 for(let x=0;x<NX;x++)for(let y=0;y<NY;y++)tiles.push([x,y,project(x,y)[1]])
 tiles.sort((a,b)=>a[2]-b[2])
 for(let [x,y] of tiles){
  let sel=selected&&selected[0]===x&&selected[1]===y&&selected[2]===layer,hot=hover&&hover[0]===x&&hover[1]===y
  box(x,y,-.33,.487,.33,hot?'#53637b':sel?'#365d63':(x+y)%2?'#303b4e':'#2b3547','#19202c','#111924')
  if(hot||sel)poly([[0,-.48],[.48,0],[0,.48],[-.48,0]].map(([u,v])=>project(x+u,y+v)),'#0000',hot?'#ffffff':'#6dffcc')
 }
 for(let [x,y] of tiles){let b=board.get(x,y,layer);if(b)drawPart(b)}
}
function resize(){
 let r=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio,2)
 W=r.width;H=r.height;canvas.width=W*ratio;canvas.height=H*ratio;g.setTransform(ratio,0,0,ratio,0,0);draw()
}
function current(){return selected&&board.get(...selected)}
function inspect(sample=false){
 const b=current(),p=b?.p||0
 if(sample){signals.push(p);if(signals.length>64)signals.shift()}
 $('part').textContent=b?title(b.t):tr('Empty cell','Celda libre')
 $('coords').textContent=selected?'X '+selected[0]+'  Z '+selected[1]+'  Y '+selected[2]:'—'
 $('power').textContent=p+' / 15';$('led').classList.toggle('on',p>0)
 $('bars').innerHTML=Array.from({length:15},(_,i)=>'<i class="'+(i<p?'lit':'')+'"></i>').join('')
 const hints=es?['Selecciona un componente.','Pierde un nivel por paso.','Toca para conmutar.','Se ilumina con cualquier señal.','Regenera la señal tras el retardo.','Invierte la entrada tras un tick.','Emite durante 10 ticks.','Alterna cada '+(b?.n*2)+' ticks.',b?.on?'Resta la entrada lateral.':'Compara con la entrada lateral.','Conecta otra vía en la misma celda de la capa adyacente.']:['Select a component.','Loses one level per step.','Click to toggle.','Lights up with any signal.','Restores power after a delay.','Inverts input after one tick.','Emits a 10-tick pulse.','Toggles every '+(b?.n*2)+' ticks.',b?.on?'Subtracts side input.':'Compares against side input.','Connects to a via directly above or below.']
 hints.push('',...es?['Empuja hasta 12 bloques. La flecha indica el frente.','Tira del bloque frontal al retraerse.','Los ojos detectan cambios. El punto rojo emite un pulso.','Carga móvil. No conduce señal.','Arrastra bloques contiguos, excepto miel.','Arrastra bloques contiguos, excepto slime.']:['Pushes up to 12 blocks along the arrow.','Pulls the front block on retraction.','Eyes detect changes. The red dot outputs a pulse.','Movable payload. Does not conduct power.','Drags adjacent blocks except honey.','Drags adjacent blocks except slime.'])
 $('detail').textContent=b?.blocked?tr('Blocked: check space, fixed parts and the 12-block limit.','Atascado. Revisa espacio, piezas fijas y límite de 12 bloques.'):b?.t==='head'?tr('Retract the piston to change this cell.','Retrae el pistón para editar esta celda.'):hints[b?types.indexOf(b.t):0]
 $('flip').hidden=!b||!rotatable(b.t);$('flip').textContent=tr('Rotate','Girar')+' ↻'
 $('delay').hidden=!b||!['repeat','clock','compare','lever','button'].includes(b.t)
 $('delay').textContent=b?.t==='repeat'?tr('Delay','Retardo')+' · '+b.n+' t':b?.t==='clock'?tr('Period','Periodo')+' · '+4*b.n+' t':b?.t==='compare'?tr('Mode','Modo')+' '+(b.on?'−':'≥'):tr('Activate','Activar')
 $('time').textContent='T '+board.tick;$('count').textContent=board.cells.size+tr(' parts',' piezas')
 const c=$('scope').getContext('2d');c.clearRect(0,0,400,168)
 c.fillStyle='#212939';for(let i=0;i<400;i+=25)c.fillRect(i,0,1,168);for(let i=0;i<168;i+=21)c.fillRect(0,i,400,1)
 c.strokeStyle='#63efba';c.lineWidth=3;c.beginPath()
 signals.forEach((v,i)=>{let x=400-(signals.length-i)*6.25;c.lineTo(x,149-v*8.6);c.lineTo(x+6.25,149-v*8.6)});c.stroke()
}
function ui(){
 $('tools').innerHTML=names().map((n,i)=>'<button title="'+n+'" aria-label="'+n+'"><svg viewBox="0 0 24 24" fill="none" stroke="'+['#bde3fc','#ff545d','#f6bb77','#ffd365','#fa777d','#fca5c3','#dcbd9a','#78dafa','#ddabfc','#90badf','#9daabd','#ffcb80','#8bf9a0','#8cceff','#b3c5da','#8decaf','#ffba4d'][i]+'" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg><span>'+n+'</span><kbd>'+(i<10?i:i===10?'X':'')+'</kbd></button>').join('')
 Array.from($('tools').children).forEach((el,i)=>{el.onclick=()=>choose(i)})
 const demos=es?['Secuenciador','Puerta OR','Puerta AND','Resta analógica','Cruce de capas','Lienzo vacío','Personalizado','Sensor de movimiento','Prueba de pistones','Slime y miel']:['Pulse sequencer','OR gate','AND gate','Analog subtraction','Layer crossing','Blank board','Custom','Motion sensor','Piston test','Slime & honey']
 $('examples').innerHTML=[7,8,9,0,1,2,3,4,5,6].map(i=>'<option value="'+i+'" '+(i===6?'disabled':'')+'>'+demos[i]+'</option>').join('')
 $('examples').value=demo
 document.documentElement.lang=es?'es':'en'
 for(let [id,en,sp] of [['lang','ES','EN'],['file','File','Archivo'],['share','Share ↗','Compartir ↗'],['ins','Inspector','Inspector'],['scopeLabel','Signal · 64 ticks','Señal · 64 ticks'],['step','Step ▸','Paso ▸']])$(id).textContent=tr(en,sp)
 for(let [id,en,sp] of [['back','Previous tick (,)','Tick anterior (,)'],['turn','Turn camera','Girar cámara'],['fit','Fit','Centrar'],['labels','Power labels','Niveles'],['undo','Undo','Deshacer'],['redo','Redo','Rehacer'],['rotate','Placement direction','Dirección de colocación'],['help','Help','Ayuda'],['in','Zoom in','Acercar'],['out','Zoom out','Alejar']])$(id).title=tr(en,sp)
 $('tips').textContent=tr('Drag to lay dust. Right-click to erase. Shift + drag to pan. Press R to aim a new component.','Arrastra para trazar polvo. Clic derecho para borrar. Mayús + arrastrar desplaza la vista. R orienta la siguiente pieza.')
 choose(tool);refresh()
}
function choose(i){
 tool=i;Array.from($('tools').children).forEach((el,j)=>el.classList.toggle('active',i===j))
 $('hint').textContent=i===0?tr('Click a part to inspect or interact','Toca una pieza para usarla o inspeccionarla'):names()[i]+'  ·  '+tr('Click to place','Toca para colocar')
}
function refresh(){
 timeline()
 $('play').textContent=playing?tr('Ⅱ Pause','Ⅱ Pausa'):tr('▶ Run','▶ Iniciar')
 $('rotate').textContent=['↘','↙','↖','↗'][(dir+view)%4]+' R'
 $('level').textContent=tr('Layer ','Capa ')+layer
 $('down').disabled=layer===0;$('up').disabled=layer===2
 $('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 $('examples').value=demo
 inspect();draw()
}
const saveKey='redstone.v1'
try{const language=localStorage.getItem('rs.lang');if(language)es=language==='es'}catch{}
function save(){
 recordEdit()
 try{localStorage.setItem(saveKey,board.encode())}catch{}
 if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function remember(){
 historyBack.push([board.encode(),layer,demo]);if(historyBack.length>80)historyBack.shift();future=[]
}
function restore(from,to){
 if(!from.length)return
 to.push([board.encode(),layer,demo]);let [s,z,i]=from.pop();load(Circuit.decode(s),i,z)
}
function load(c,i=6,z=0){
 board=c;resetTime();demo=i;layer=z;signals=[];selected=null
 let b=[...c.cells.values()].find(b=>b.t==='lamp'&&b.z===z)
 if(b)selected=[b.x,b.y,z]
 choose(0);home();refresh();save()
}
function change(b,rotate=false){
 if(!b)return
 if(rotate&&rotatable(b.t)){remember();if(actuator(b.t)&&b.on){board.cells.delete(key(...board.front(b)));b.on=0}delete b.seen;b.d=(b.d+1)%4}
 else if(b.t==='button')b.pulse=10
 else if(['lever','compare'].includes(b.t)){remember();b.on=1-b.on}
 else if(['repeat','clock'].includes(b.t)){remember();b.n=b.n%4+1}
 else return
 if(directed(b.t)){b.q=[];b.p=0}
 board.settle();save();refresh()
}
let drag=null
function paint(cell){
 if(!cell)return
 let [x,y,z]=cell,kind=drag.erase?'erase':types[tool]
 if(board.get(x,y,z)?.t==='head'){toast(tr('Retract the piston first','Retrae primero el pistón'));return}
 if(drag.last&&drag.last[0]===x&&drag.last[1]===y)return
 if(!drag.last)remember()
 if(drag.last&&['dust','erase'].includes(kind)){
  let [u,v]=drag.last
  while(u!==x||v!==y){
   if(Math.abs(x-u)>Math.abs(y-v))u+=Math.sign(x-u);else v+=Math.sign(y-v)
   if(kind==='erase'||!board.get(u,v,z))board.put(u,v,z,kind,dir)
  }
 }else board.put(x,y,z,kind,dir)
 drag.last=cell;selected=cell;signals=[];demo=6;board.settle();save();refresh()
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(drag)return
 canvas.setPointerCapture(e.pointerId)
 const cell=pick(e);let erase=e.button===2||tool===10
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:panX,b:panY,erase,pan:e.shiftKey||e.button===1||!cell}
 if(drag.pan)return
 if(!erase&&tool===0){selected=cell;signals=[];change(current());refresh()}
 else paint(cell)
}
canvas.onpointermove=e=>{
 hover=pick(e)
 if(drag&&drag.id===e.pointerId){
  if(drag.pan){panX=drag.a+e.clientX-drag.x;panY=drag.b+e.clientY-drag.y}
  else if(drag.erase||tool===1)paint(hover)
 }
 draw()
}
canvas.onpointerleave=()=>{hover=null;draw()}
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
function home(){panX=panY=view=0;zoom=1;refresh()}
function scale(f){zoom=Math.max(.55,Math.min(4,zoom*f));draw()}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
$('in').onclick=()=>scale(1.2);$('out').onclick=()=>scale(1/1.2);$('fit').onclick=home
$('rotate').onclick=()=>{dir=(dir+1)%4;refresh()}
$('turn').onclick=()=>{view=(view+1)%4;refresh()}
$('labels').onclick=()=>{$('labels').classList.toggle('active',labels=!labels);draw()}
$('flip').onclick=()=>change(current(),true);$('delay').onclick=()=>change(current())
$('undo').onclick=()=>restore(historyBack,future);$('redo').onclick=()=>restore(future,historyBack)
$('play').onclick=()=>{playing=!playing;refresh()}
function step(){
 const before=watchState()
 if(cursor+1<frames.length)board.recover(frames[++cursor])
 else{
  board.step();frames.push(board.snapshot())
  if(frames.length>129)frames.shift()
  cursor=frames.length-1
 }
 if(watch&&before!==watchState()){
  playing=false;toast(tr('Signal changed at tick ','Cambio en el tick ')+board.tick)
  $('play').textContent=tr('▶ Run','▶ Iniciar')
 }
 timeline();inspect(true);draw()
}
$('step').onclick=()=>{playing=false;step();refresh()}
for(let id of ['up','down'])$(id).onclick=()=>{layer+=id==='up'?1:-1;selected=null;signals=[];refresh()}
$('examples').onchange=e=>{remember();let i=+e.target.value;load(example(i),i)}
$('lang').onclick=()=>{es=!es;try{localStorage.setItem('rs.lang',es?'es':'en')}catch{}ui()}
window.onkeydown=e=>{
 if($('modal').open||e.target.tagName==='SELECT')return
 let k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey){
  if(k==='z'||k==='y'){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}
  return
 }
 if(/^[0-9]$/.test(k))choose(+k)
 if(k==='x')choose(10)
 if(k==='r')$('rotate').click()
 if(k===' '){e.preventDefault();$('play').click()}
 if(k===',')$('back').click()
 if(k==='.')$('step').click()
 if(k==='escape')choose(0)
}
let timer
function toast(message){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=message;timer=setTimeout(()=>$('toast').hidden=true,2500)}
function dialog(title,html){$('modalTitle').textContent=title;$('body').innerHTML=html;$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>dialog('Redstone Studio',es?
 '<p><b>01 · Prueba</b> Elige Puerta AND y toca una palanca con Usar. La lámpara recibe señal solo cuando ambas palancas están activas y se han propagado los cambios.</p><p><b>02 · Construye</b> Elige Lienzo vacío. Coloca una palanca, arrastra polvo desde la celda contigua y coloca una lámpara al final. Puedes deshacer los cambios con Ctrl + Z.</p><p><b>03 · Inspecciona</b> Toca 15 para ver niveles. Con Usar, pulsa un repetidor para cambiar el retardo o un comparador para alternar el modo. R orienta la siguiente pieza. Paso avanza un tick.</p><p>Las vías enlazan capas contiguas. Los componentes funcionan sobre una cuadrícula idealizada. Los pistones desplazan hasta 12 bloques móviles por capa. Usa la barra inferior para retroceder hasta 128 ticks. Selecciona una celda y pulsa Parar al cambiar para detener el circuito cuando cambie su señal o bloque. No se simulan cuasiconectividad ni el orden de actualizaciones de Minecraft.</p>':
 '<p><b>01 · Try</b> Pick AND gate and toggle a lever with Interact. The lamp receives power only when both inputs are on after propagation.</p><p><b>02 · Build</b> Choose Blank board. Place a lever, drag dust from the adjacent cell and add a lamp at the end. Ctrl + Z undoes changes.</p><p><b>03 · Inspect</b> Press 15 for levels. In Interact, click a repeater to change delay or a comparator to switch mode. R aims the next component. Step advances one tick.</p><p>Vias connect adjacent layers. Pistons move up to 12 payload blocks per layer. Scrub up to 128 ticks with the slider. Select a cell and choose Break on change to stop on signal or block changes. This grid does not simulate quasi-connectivity or Minecraft update order.</p>')
$('share').onclick=async()=>{
 const url=location.href.split('#')[0]+'#'+board.encode()
 try{await navigator.clipboard.writeText(url);toast(tr('Circuit link copied','Enlace copiado'))}
 catch{dialog(tr('Copy link','Copiar enlace'),'<input readonly id="link">');$('link').value=url;$('link').select()}
}
$('file').onclick=()=>{
 dialog(tr('Circuit files','Archivos'),'<p>'+tr('Links and files store the layout and switches. Timing restarts from zero.','Los enlaces y archivos guardan el diseño y los interruptores. El tiempo vuelve a cero.')+'</p><button id="export">'+tr('Export JSON','Exportar JSON')+'</button><button id="import">'+tr('Open JSON','Abrir JSON')+'</button><button id="png">'+tr('Save image','Guardar imagen')+'</button><button id="local">'+tr('Last local circuit','Último circuito local')+'</button>')
 function download(href,name){let a=document.createElement('a');a.href=href;a.download=name;a.click()}
 $('export').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify({circuit:board.encode()})],{type:'application/json'}));download(u,'redstone.json');setTimeout(()=>URL.revokeObjectURL(u),2000)}
 $('png').onclick=()=>download(canvas.toDataURL(),'redstone.png')
 $('import').onclick=()=>$('upload').click()
 $('local').onclick=()=>{try{let c=Circuit.decode(localStorage.getItem(saveKey));remember();load(c);$('modal').close()}catch{toast(tr('No saved circuit','Sin circuito guardado'));$('modal').close()}}
}
$('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 $('modal').close()
 try{if(f.size>10000)throw Error();let c=Circuit.decode(JSON.parse(await f.text()).circuit);remember();load(c)}
 catch{toast(tr('Invalid circuit','Circuito no válido'))}
 e.target.value=''
}
function start(){
 dir=0;panX=panY=view=0;zoom=1;playing=true
 let code=location.hash.slice(1)
 if(!code)try{code=localStorage.getItem(saveKey)}catch{}
 try{board=Circuit.decode(code);demo=6}catch{board=example(7);demo=7;if(code)toast(tr('Invalid circuit','Circuito no válido'))}
 const b=[...board.cells.values()].find(b=>b.t==='lamp'&&b.z===0);selected=b?[b.x,b.y,0]:null;signals=[]
 resetTime();ui();resize()
}
window.onhashchange=()=>{historyBack=[];future=[];layer=0;demo=0;start()}
window.onresize=resize
start()
let last=0
function frame(ms){
 if(playing&&ms-last>=1000/Number($('speed').value)){last=ms;step()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
