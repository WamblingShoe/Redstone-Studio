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
// Orthographic projection. Coordinates are expressed in cells, height in layer units.
let yaw=.57,pitch=.59,stacked=false,spin=false,gap=2.15,mode='edit',rect=null,clip=null,anchor=null
let hits=[],baseY=0,pins=[],activeZ=0,lastPaint=0
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function project(x,y,h=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=x-7,v=y-5
 return [W/2+panX+S*(c*u-s*v),baseY+panY+S*((s*u+c*v)*Math.sin(pitch)-(activeZ+h)*Math.cos(pitch))]
}
function pick(e,parts=tool===0||tool===10||e.button===2){
 const r=canvas.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top
 if((parts&&mode==='edit')||stacked){
  for(let i=hits.length-1;i>=0;i--){
   let [poly,b]=hits[i],insideFace=false
   for(let j=0,k=poly.length-1;j<poly.length;k=j++){
    const [x,y]=poly[j],[u,v]=poly[k]
    if((y>my)!==(v>my)&&mx<(u-x)*(my-y)/(v-y)+x)insideFace=!insideFace
   }
   if(insideFace)return [b.x,b.y,b.z]
  }
 }
 if(stacked)return null
 let a=(mx-W/2-panX)/S,b=(my-baseY-panY)/(S*Math.sin(pitch)),c=Math.cos(yaw),s=Math.sin(yaw)
 let x=Math.round(7+c*a+s*b),y=Math.round(5-s*a+c*b)
 return inside(x,y,layer)?[x,y,layer]:null
}
function poly(points,fill,edge,hit){
 g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=fill;g.fill()
 if(edge){g.strokeStyle=edge;g.lineWidth=.85;g.stroke()}
 if(hit)hits.push([points,hit])
}
function line(a,b,color,width){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function textAt(s,x,y,size,color){
 g.fillStyle=color;g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)
}
function face(x,y,z,w,l=w){
 return [[-w,-l],[w,-l],[w,l],[-w,l]].map(([u,v])=>project(x+u,y+v,z))
}
function prism(x,y,z,w,l,h,colors,hit){
 const a=face(x,y,z,w,l),b=face(x,y,z+h,w,l)
 for(let i of [Math.sin(yaw)>0?1:3,Math.cos(yaw)>0?2:0]){
  let j=(i+1)%4
  poly([a[i],a[j],b[j],b[i]],colors[1+i%2],'#08102640',hit)
 }
 poly(b,colors[0],'#ffffff1d',hit)
}
function glow(x,y,r,col){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,'transparent')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
const rock=['#465571','#303c56','#1d273d'],slab=['#b5c5da','#7185a5','#515e7b']
function drawPart(b,ghost=false){
 const {x,y,t,p,d,n,on}=b,red=p?'rgb(255,'+(37+5*p)+',68)':'#954155',shine=p?'#fff0cf':'#ce6771'
 const P=(u,v,h)=>project(x+u,y+v,h),[u,v]=D[d],A=(i,j,h)=>P(u*i-v*j,v*i+u*j,h)
 const hit=ghost?null:b
 function block(i,j,z,w,l,h,colors){
  prism(x+u*i-v*j,y+v*i+u*j,z,u?w:l,u?l:w,h,colors,hit)
 }
 function cube(z,w,h,colors){block(0,0,z,w,w,h,colors)}
 if(stacked&&!ghost)cube(-.14,.495,.14,rock)
 if(p)glow(...P(0,0,.1),S*.96,t==='lamp'?'#ffbf5866':'#ff163749')
 if(conductor(b)){
  D.forEach(([a,k],i)=>{
   const other=ghost?clip.parts.find(q=>q.x+anchor[0]===x+a&&q.y+anchor[1]===y+k):board.near(b,i)
   if(!other||['slime','block','honey','head'].includes(other.t))return
   if(directed(other.t)&&other.t!=='compare'&&other.d%2!==i%2)return
   const end=P(a*(conductor(other)?.52:.69),k*(conductor(other)?.52:.69),.04)
   line(P(0,0,.04),end,red,S*.17)
   if(p)line(P(0,0,.045),end,'#ffb48e',S*.045)
  })
  cube(.015,.16,.075,[p?'#ffb484':'#aa4057',red,'#72273b'])
  if(t==='via'){
   cube(.08,.31,.16,['#68b9ef','#3570ae','#264879']);cube(.24,.17,.08,[p?'#ceffff':'#1c3551',red,red])
   if(stacked&&board.get(x,y,b.z-1)?.t==='via'){
    line(P(0,0,-gap+.2),P(0,0,-.08),'#4ba5ff66',S*.26)
    line(P(0,0,-gap+.2),P(0,0,-.08),p?'#9ffaff':'#5383af',S*.08)
   }
  }
 }else if(glue(t)||t==='block'){
  const colors=t==='slime'?['#82eb9e','#44966c','#24654e']:t==='honey'?['#ffcc64','#e4903a','#ab581e']:['#b8c5d6','#758398','#566276']
  cube(0,.465,.81,colors);cube(.81,.344,.02,[glue(t)?'#ffffff40':'#94a5bc',colors[1],colors[2]])
  if(glue(t))cube(.83,.15,.02,colors)
 }else if(actuator(t)||t==='observer'||t==='head'){
  const cap=t==='sticky'?'#78f09a':'#ffc775'
  if(t==='head'){
   block(-.27,0,.26,.48,.11,.21,['#e7b276','#b26d37','#975327'])
   block(.25,0,.04,.12,.42,.6,[board.near(b,(d+2)%4)?.t==='sticky'?'#69e092':'#ffc775','#966643','#764634'])
  }else{
   cube(0,.44,.69,t==='observer'?slab:rock)
   if(t==='observer'){
    for(let j of [-.16,.16])block(-.22,j,.69,.085,.075,.05,['#162439','#172031','#162439'])
    block(.23,0,.69,.12,.12,.07,[p?'#ffefd2':'#a71e39',red,red])
   }else{
    block(.29,0,.69,.13,.43,.045,[cap,cap,cap])
    poly([A(.13,0,.7),A(-.23,-.22,.7),A(-.23,.22,.7)],b.blocked?'#ff5555':'#e4f0ff')
    if(b.blocked)textAt('!',...P(0,0,1.12),16,'#ff746f')
   }
  }
 }else if(t==='lamp'){
  if(p){g.shadowColor='#ffad41';g.shadowBlur=S*.45}
  cube(0,.43,.79,p?['#ffd575','#ffab49','#ed7232']:['#7a5a50','#58403f','#392f39'])
  g.shadowBlur=0
  cube(.79,.34,.035,p?['#fff9c6','#ffe09c','#ffa750']:['#a77b5c','#6a4b41','#593f3e'])
  if(p)glow(...P(0,0,.73),S*1.1,'#ffdc8277')
 }else{
  cube(0,.39,.17,slab)
  if(t==='lever'){
   line(A(0,0,.18),A(on?.22:-.22,0,.81),'#e9b879',S*.15)
   block(on?.22:-.22,0,.68,.13,.13,.22,[p?'#78fbc6':'#f56c69','#6f4950','#343244'])
  }else if(t==='clock'||t==='button'){
   cube(.17,.28,t==='clock'?.41:p?.08:.22,[t==='clock'?'#75dbf8':red,'#315777','#343953'])
   if(t==='clock'){let a=board.tick*Math.PI/(2*n);line(P(0,0,.61),P(Math.cos(a)*.23,Math.sin(a)*.23,.61),'#12334d',.09*S)}
  }else{
   poly([A(.38,0,.18),A(-.02,.23,.18),A(-.02,-.23,.18)],'#182234')
   for(let j of t==='compare'?[-.16,.16]:[0]){
    const f=t==='repeat'?-.09-.055*n:-.21
    block(f,j,.17,.086,.086,.29,['#cca263','#946347','#684332'])
    block(f,j,.46,.115,.115,.16,[shine,red,'#822336'])
   }
   if(t!=='repeat')textAt(t==='not'?'¬':on?'−':'≥',...P(0,0,.86),Math.max(12,S*.38),'#fff')
  }
 }
 if(labels&&!ghost)textAt(p,...P(0,0,t==='dust'?.27:1.13),Math.max(11,S*.32),'#fff')
}
function draw(){
 if(!W||!H)return
 const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),k=Math.cos(pitch)
 const levels=stacked?[0,1,2]:[layer],rise=stacked?gap*2:0
 const width=Math.abs(c)*15+Math.abs(s)*11,height=(Math.abs(s)*15+Math.abs(c)*11)*v+(rise+1.35)*k
 S=Math.max(2,Math.min((W-28)/Math.max(width,spin?18.61:0),(H-122)/(spin?18.61*v+(rise+1.35)*k:height)))*zoom
 baseY=H*.49+(rise+.65)*k*S/2
 g.clearRect(0,0,W,H);hits=[]
 let wash=g.createRadialGradient(W/2,H*.48,0,W/2,H*.48,Math.max(W,H)*.68)
 wash.addColorStop(0,'#1c3045');wash.addColorStop(1,'#090d16');g.fillStyle=wash;g.fillRect(0,0,W,H)
 g.fillStyle='#98ccff24'
 for(let i=panX%24;i<W;i+=24)for(let j=panY%24;j<H;j+=24)g.fillRect(i,j,1.15,1.15)
 activeZ=0
 prism(7,5,-.4,7.56,5.56,.36,['#121e30','#1f2c42','#172338'])
 for(let x=0;x<NX;x++)for(let y=0;y<NY;y++){
  poly(face(x,y,0,.483),(x+y)%2?'#2b374b':'#283347','#ffffff09')
 }
 for(const z of levels){
  activeZ=stacked?gap*z:0
  const cells=[...board.cells.values()].filter(b=>b.z===z).sort((a,b)=>(a.x-b.x)*s+(a.y-b.y)*c)
  for(const b of cells)drawPart(b)
  for(const [a,col] of [[selected,'#7effd3'],[hover,'#ffffff'],[watch,'#ff7585']]){
   if(a&&a[2]===z)poly(face(a[0],a[1],.005,.488),col+'14',col)
  }
  pins.forEach((a,i)=>{if(z===a[2])textAt('ABC'[i],...project(a[0],a[1],1.22),14,traceColors[i])})
 }
 activeZ=0
 if(!stacked&&rect&&mode==='select'){
  const [a,b]=rect
  poly(face((a[0]+b[0])/2,(a[1]+b[1])/2,.02,(Math.abs(a[0]-b[0])+1)/2,(Math.abs(a[1]-b[1])+1)/2),'#56e2ff30','#78eaff')
 }
 if(!stacked&&mode==='paste'&&anchor&&clip){
  const [x,y,z]=anchor,col=canStamp(board,clip,anchor)?'#6af1c6':'#ff6178'
  poly(face(x+(clip.w-1)/2,y+(clip.h-1)/2,.02,clip.w/2,clip.h/2),col+'33',col)
  g.globalAlpha=.6
  for(const b of clip.parts)drawPart({...b,x:b.x+x,y:b.y+y,z,p:0},true)
  g.globalAlpha=1
 }
 $('rotate').textContent=['→','↘','↓','↙','←','↖','↑','↗'][((Math.round(Math.atan2(Math.sin(yaw+dir*Math.PI/2)*v,Math.cos(yaw+dir*Math.PI/2))*4/Math.PI)%8)+8)%8]+' R'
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
 traces()
}
function ui(){
 $('tools').innerHTML=names().map((n,i)=>'<button title="'+n+'" aria-label="'+n+'"><svg viewBox="0 0 24 24" fill="none" stroke="'+['#bde3fc','#ff545d','#f6bb77','#ffd365','#fa777d','#fca5c3','#dcbd9a','#78dafa','#ddabfc','#90badf','#9daabd','#ffcb80','#8bf9a0','#8cceff','#b3c5da','#8decaf','#ffba4d'][i]+'" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg><span>'+n+'</span><kbd>'+(i<10?i:i===10?'X':'')+'</kbd></button>').join('')
 Array.from($('tools').children).forEach((el,i)=>{el.onclick=()=>choose(i)})
 const demos=es?['Secuenciador','Puerta OR','Puerta AND','Resta analógica','Cruce de capas','Lienzo vacío','Personalizado','Sensor de movimiento','Prueba de pistones','Slime y miel','Aurora · 3D','Banco de retardos']:['Pulse sequencer','OR gate','AND gate','Analog subtraction','Layer crossing','Blank board','Custom','Motion sensor','Piston test','Slime & honey','Aurora · 3D','Delay bench']
 $('examples').innerHTML=[10,11,7,8,9,0,1,2,3,4,5,6].map(i=>'<option value="'+i+'" '+(i===6?'disabled':'')+'>'+demos[i]+'</option>').join('')
 $('examples').value=demo
 document.documentElement.lang=es?'es':'en'
 for(let [id,en,sp] of [['lang','ES','EN'],['file','File','Archivo'],['share','Share ↗','Compartir ↗'],['ins','Inspector','Inspector'],['scopeLabel','Signal · 64 ticks','Señal · 64 ticks'],['step','Step ▸','Paso ▸']])$(id).textContent=tr(en,sp)
 for(let [id,en,sp] of [['back','Previous tick (,)','Tick anterior (,)'],['turn','Turn camera','Girar cámara'],['fit','Fit','Centrar'],['labels','Power labels','Niveles'],['undo','Undo','Deshacer'],['redo','Redo','Rehacer'],['rotate','Placement direction','Dirección de colocación'],['help','Help','Ayuda'],['in','Zoom in','Acercar'],['out','Zoom out','Alejar']])$(id).title=tr(en,sp)
 $('tips').textContent=tr('Drag to lay dust. Right-click to erase. Shift + drag to pan. Press R to aim a new component.','Arrastra para trazar polvo. Clic derecho para borrar. Mayús + arrastrar desplaza la vista. R orienta la siguiente pieza.')
 choose(tool);refresh()
}
function choose(i){
 mode='edit';rect=null;anchor=null;spin=false;if(i!==0)stacked=false
 tool=i;Array.from($('tools').children).forEach((el,j)=>el.classList.toggle('active',i===j))
 $('hint').textContent=i===0?tr('Click a part to inspect or interact','Toca una pieza para usarla o inspeccionarla'):names()[i]+'  ·  '+tr('Click to place','Toca para colocar')
 refresh()
}
function refresh(){
 timeline()
 $('play').textContent=playing?tr('Ⅱ Pause','Ⅱ Pausa'):tr('▶ Run','▶ Iniciar')
 $('rotate').textContent=['↘','↙','↖','↗'][(dir+view)%4]+' R'
 $('level').textContent=tr('Layer ','Capa ')+layer
 $('down').disabled=layer===0;$('up').disabled=layer===2
 $('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 $('examples').value=demo
 editorUI();inspect();draw()
}
const saveKey='redstone.v1'
try{const language=localStorage.getItem('rs.lang');if(language)es=language==='es'}catch{}
function save(){
 recordEdit()
 try{localStorage.setItem(saveKey,board.encode())}catch{}
 if(location.hash||location.search)try{history.replaceState(null,'',location.pathname)}catch{}
}
function remember(){
 historyBack.push([board.encode(),layer,demo]);if(historyBack.length>80)historyBack.shift();future=[]
}
function restore(from,to){
 if(!from.length)return
 to.push([board.encode(),layer,demo]);let [s,z,i]=from.pop();load(Circuit.decode(s),i,z);save()
}
function load(c,i=6,z=0){
 board=c;resetTime();demo=i;stacked=i===10||(i===6&&[...c.cells.values()].some(b=>b.z>0));pins=[];layer=z;signals=[];selected=null
 let b=[...c.cells.values()].find(b=>b.t==='lamp'&&b.z===z)
 if(b)selected=[b.x,b.y,z]
 if(i===11)pins=[[12,2,0],[12,5,0],[12,8,0]]
 if(i===10||i===11)playing=true
 choose(0);home();refresh();if(i===6)save();else if(location.hash||location.search)history.replaceState(null,'',location.pathname)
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
const traceColors=['#64e4ff','#ffbf6a','#d69aff']
function modeSet(m){
 mode=m;rect=null;anchor=null;spin=false;hover=null
 if(m!=='edit')playing=false
 if(['select','paste'].includes(m))stacked=false
 refresh()
}
function editorUI(){
 for(const [id,en,sp] of [['select','Select','Seleccionar'],['copy','Copy','Copiar'],['paste','Paste','Pegar'],['cut','Cut','Cortar'],['mirror','Mirror','Reflejar'],['cancel','Done','Salir'],['stamp','Place','Colocar'],['flat','Top','Planta'],['orbit','Orbit','Órbita'],['projects','Projects','Proyectos'],['palette','Components','Piezas'],['pin','Pin trace','Fijar señal'],['all','3D','3D']])$(id).textContent=tr(en,sp)
 $('all').classList.toggle('active',stacked);$('select').classList.toggle('active',mode==='select')
 $('orbit').classList.toggle('active',mode==='orbit');$('auto').classList.toggle('active',spin)
 $('gap').hidden=!stacked;$('gap').title=tr('Layer spacing','Separación de capas')
 $('paste').disabled=!clip;$('pin').disabled=!selected
 $('copy').hidden=$('cut').hidden=mode!=='select';$('copy').disabled=$('cut').disabled=!rect
 $('mirror').hidden=$('stamp').hidden=mode!=='paste'
 $('stamp').disabled=!anchor||!clip||!canStamp(board,clip,anchor)
 $('cancel').hidden=mode==='edit'
 $('stage').classList.toggle('choosing',mode==='select'||mode==='paste')
 const size=rect?[Math.abs(rect[0][0]-rect[1][0])+1,Math.abs(rect[0][1]-rect[1][1])+1]:mode==='paste'&&clip?[clip.w,clip.h]:null
 $('size').hidden=!size
 $('size').textContent=size?size.join(' × '):''
 $('level').textContent=stacked?tr('All layers','Todas'):tr('Layer ','Capa ')+layer
 $('hint').textContent=mode==='paste'?tr('Tap to preview · R rotates','Toca para previsualizar · R gira'):mode==='select'?tr('Drag a rectangle','Arrastra un rectángulo'):mode==='orbit'?tr('Drag to orbit · Shift to pan','Arrastra para girar · Mayús para mover'):stacked?tr('Drag to orbit · Click to inspect','Arrastra para girar · Clic para inspeccionar'):tool?names()[tool]:tr('Click to interact · Drag to orbit','Clic para usar · Arrastra para girar')
 $('stage').classList.toggle('moving',mode==='orbit'||stacked)
 $('scopeLabel').textContent=tr('Signals · 64 ticks','Señales · 64 ticks')
 $('tips').textContent=tr('Select an area, copy it and rotate the preview with R. Use 3D to view every layer.','Selecciona un área, cópiala y gira la vista previa con R. Usa 3D para ver todas las capas.')
}
function traces(){
 const c=$('scope').getContext('2d'),slots= pins.length?pins:selected?[selected]:[]
 c.clearRect(0,0,400,168)
 const periods=[]
 let row=168/Math.max(1,slots.length)
 c.fillStyle='#212939';for(let i=0;i<400;i+=25)c.fillRect(i,0,1,168)
 slots.forEach((a,i)=>{
  const top=i*row,base=top+row-9
  c.fillStyle='#243042';c.fillRect(0,base,400,1)
  c.strokeStyle=traceColors[i];c.lineWidth=3;c.beginPath()
  let prev;const samples=[]
  for(let n=0;n<64;n++){
   const f=frames[cursor-63+n];if(!f)continue
   const power=f.cells.get(key(...a))?.p||0,x=n*6.25,y=base-power*(row-18)/15
   samples.push(power)
   if(prev!==undefined)c.lineTo(x,prev)
   c.lineTo(x,y);c.lineTo(x+6.25,y);prev=y
  }
  c.stroke()
  const period=pulsePeriod(samples);periods.push(period?period+' t':'—')
 })
 const channels=$('channels')
 if(channels.children.length!==pins.length){
  channels.innerHTML=pins.map((_,i)=>'<button style="color:'+traceColors[i]+'"></button>').join('')
  Array.from(channels.children).forEach((el,i)=>el.onclick=()=>{pins.splice(i,1);refresh()})
 }
 Array.from(channels.children).forEach((el,i)=>{
  const a=pins[i];el.textContent='ABC'[i]+'  '+a.join(',')+'  ·  '+(board.get(...a)?.p||0)+'  ·  '+periods[i]+'  ×'
 })
 $('period').textContent=tr('Period','Periodo')+'  '+(periods.join(' / ')||'—')
}
$('pin').onclick=()=>{
 if(!selected)return
 let idx=pins.findIndex(a=>String(a)===String(selected))
 if(idx>=0)pins.splice(idx,1)
 else if(pins.length<3)pins.push(selected.slice())
 else return toast(tr('Remove a trace first','Quita primero una señal'))
 refresh()
}
function copyArea(cut){
 if(!rect)return
 const data=capture(board,...rect)
 if(!data)return toast(tr('Include the whole piston','Incluye el pistón entero'))
 if(!data.parts.length)return toast(tr('Empty selection','Selección vacía'))
 clip=data
 if(cut){
  remember();const [[x,y,z],[u,v]]=rect
  for(let a of data.parts)board.cells.delete(key(Math.min(x,u)+a.x,Math.min(y,v)+a.y,z))
  board.settle();demo=6;save()
 }
 modeSet('paste')
}
function place(){
 if(!anchor||!clip)return
 if(!canStamp(board,clip,anchor))return toast(tr('Needs clear space','Falta espacio libre'))
 remember();stamp(board,clip,anchor);selected=anchor.slice();demo=6;save();anchor=null;refresh()
}
$('copy').onclick=()=>copyArea(false);$('cut').onclick=()=>copyArea(true)
$('stamp').onclick=place
$('select').onclick=()=>modeSet(mode==='select'?'edit':'select')
$('paste').onclick=()=>{if(clip)modeSet('paste')}
$('mirror').onclick=()=>{if(clip){clip=transformClip(clip,true);refresh()}}
$('cancel').onclick=()=>choose(0)
$('orbit').onclick=()=>modeSet(mode==='orbit'?'edit':'orbit')
$('all').onclick=()=>{stacked=!stacked;mode='edit';tool=0;choose(0);home()}
$('flat').onclick=()=>{stacked=false;choose(0);home();yaw=0;pitch=Math.PI/2;draw()}
$('auto').onclick=()=>{spin=!spin;editorUI();draw()}
$('gap').oninput=e=>{gap=+e.target.value;draw()}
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
 canvas.setPointerCapture(e.pointerId);spin=false
 const cell=pick(e),erase=e.button===2||tool===10
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:panX,b:panY,erase,pan:e.shiftKey||e.button===1,theta:yaw,phi:pitch,cell}
 if(drag.pan)return
 if(mode==='orbit'||stacked||(!erase&&tool===0&&mode==='edit'))drag.orbit=true
 else if(mode==='select'){if(cell)rect=[cell,cell];drag.select=true}
 else if(mode==='paste'){anchor=cell;drag.preview=true}
 else if(!cell)drag.pan=true
 else paint(cell)
 editorUI();draw()
}
canvas.onpointermove=e=>{
 const cell=pick(e)
 hover=cell
 if(drag&&drag.id===e.pointerId){
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(drag.pan){panX=drag.a+dx;panY=drag.b+dy}
  else if(drag.orbit){
   if(Math.hypot(dx,dy)>4)drag.moved=true
   if(drag.moved){yaw=drag.theta+dx*.009;pitch=clamp(drag.phi+dy*.006,.22,Math.PI/2);hover=null}
  }else if(drag.select){if(cell&&rect){rect[1]=cell;$('size').textContent=(Math.abs(rect[0][0]-cell[0])+1)+' × '+(Math.abs(rect[0][1]-cell[1])+1)}}
  else if(drag.preview){anchor=cell;editorUI()}
  else if(drag.erase||tool===1)paint(hover)
 }
 draw()
}
canvas.onpointerleave=()=>{hover=null;draw()}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const end=pick(e,false)
 if(drag.select&&rect&&end)rect[1]=end
 if(drag.preview&&end)anchor=end
 if(drag.last&&end&&(drag.erase||tool===1))paint(end)
 const {cell,orbit,moved}=drag;drag=null
 if(cell&&orbit&&!moved&&mode==='edit'){
  selected=cell;layer=cell[2];signals=[];if(!stacked)change(current())
 }
 refresh()
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
function home(){panX=panY=view=0;zoom=1;yaw=.57;pitch=stacked?.51:.64;spin=false;refresh()}
function scale(f){zoom=clamp(zoom*f,.45,5);draw()}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
$('in').onclick=()=>scale(1.2);$('out').onclick=()=>scale(1/1.2);$('fit').onclick=home
$('rotate').onclick=()=>{if(mode==='paste'&&clip)clip=transformClip(clip);else dir=(dir+1)%4;refresh()}
$('turn').onclick=()=>{spin=false;yaw+=Math.PI/2;refresh()}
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
for(let id of ['up','down'])$(id).onclick=()=>{layer+=id==='up'?1:-1;stacked=false;selected=null;rect=null;anchor=null;signals=[];refresh()}
$('examples').onchange=e=>{remember();let i=+e.target.value;load(example(i),i)}
$('lang').onclick=()=>{es=!es;try{localStorage.setItem('rs.lang',es?'es':'en')}catch{}ui()}
window.onkeydown=e=>{
 if($('modal').open||e.target.tagName==='SELECT')return
 let k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey){
  if(k==='c'&&rect){e.preventDefault();copyArea(false)}
  if(k==='x'&&rect){e.preventDefault();copyArea(true)}
  if(k==='v'&&clip){e.preventDefault();modeSet('paste')}
  if(k==='z'||k==='y'){e.preventDefault();$(k==='y'||e.shiftKey?'redo':'undo').click()}
  return
 }
 if(/^[0-9]$/.test(k))choose(+k)
 if(k==='s')$('select').click()
 if(k==='m'&&mode==='paste')$('mirror').click()
 if(k==='enter'&&mode==='paste'){e.preventDefault();place()}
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
 '<p><b>3D</b> Arrastra para girar, usa la rueda para acercar y Mayús + arrastrar para mover. Toca una pieza en 3D para elegir su altura y pulsa 3D de nuevo para editar esa capa. En Planta puedes seleccionar un rectángulo con S, copiar con Ctrl+C, girar con R y reflejar con M. Toca la esquina de destino y confirma con Colocar. Fija hasta tres señales en el gráfico.</p><p><b>01 · Prueba</b> Elige Puerta AND y toca una palanca con Usar. La lámpara recibe señal solo cuando ambas palancas están activas y se han propagado los cambios.</p><p><b>02 · Construye</b> Elige Lienzo vacío. Coloca una palanca, arrastra polvo desde la celda contigua y coloca una lámpara al final. Puedes deshacer los cambios con Ctrl + Z.</p><p><b>03 · Inspecciona</b> Toca 15 para ver niveles. Con Usar, pulsa un repetidor para cambiar el retardo o un comparador para alternar el modo. R orienta la siguiente pieza. Paso avanza un tick.</p><p>Las vías enlazan capas contiguas. Los componentes funcionan sobre una cuadrícula idealizada. Los pistones desplazan hasta 12 bloques móviles por capa. Usa la barra inferior para retroceder hasta 128 ticks. Selecciona una celda y pulsa Parar al cambiar para detener el circuito cuando cambie su señal o bloque. No se simulan cuasiconectividad ni el orden de actualizaciones de Minecraft.</p>':
 '<p><b>3D</b> Drag to orbit, scroll to zoom, Shift + drag to pan. Inspect a part in 3D, then exit 3D to edit its layer. In Top view use S to select a rectangle, Ctrl+C to copy, R to rotate and M to mirror. Tap a destination corner and confirm with Place. Pin up to three signals in the graph.</p><p><b>01 · Try</b> Pick AND gate and toggle a lever with Interact. The lamp receives power only when both inputs are on after propagation.</p><p><b>02 · Build</b> Choose Blank board. Place a lever, drag dust from the adjacent cell and add a lamp at the end. Ctrl + Z undoes changes.</p><p><b>03 · Inspect</b> Press 15 for levels. In Interact, click a repeater to change delay or a comparator to switch mode. R aims the next component. Step advances one tick.</p><p>Vias connect adjacent layers. Pistons move up to 12 payload blocks per layer. Scrub up to 128 ticks with the slider. Select a cell and choose Break on change to stop on signal or block changes. This grid does not simulate quasi-connectivity or Minecraft update order.</p>')
$('share').onclick=async()=>{
 const url=location.href.split(/[?#]/)[0]+'#'+board.encode()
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
function projects(){
 const id='rs.projects.v1'
 let list=[]
 try{list=JSON.parse(localStorage.getItem(id)||'[]');if(!Array.isArray(list))throw Error()}catch{return toast(tr('Storage unavailable','Almacenamiento no disponible'))}
 dialog(tr('My projects','Mis proyectos'),'<p>'+tr('Named copies in this browser. Export JSON to keep a backup.','Copias con nombre en este navegador. Exporta JSON para conservar una copia.')+'</p><form id="newProject"><input required maxlength="45" id="projectName" placeholder="'+tr('Project name','Nombre del proyecto')+'"><button class="hot">'+tr('Save a copy','Guardar copia')+'</button></form><section id="projectList"></section>')
 function persist(next){
  try{localStorage.setItem(id,JSON.stringify(next));list=next;render()}
  catch{$('projectList').textContent=tr('Storage full. Export JSON.','Sin espacio. Exporta JSON.')}
 }
 function render(){
  const target=$('projectList');target.replaceChildren()
  list.forEach((v,i)=>{
   const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button')
   open.textContent=v.name;remove.textContent='×';remove.title=tr('Delete','Eliminar')
   open.onclick=()=>{try{const c=Circuit.decode(v.code);remember();load(c);$('modal').close()}catch{open.textContent=tr('Invalid circuit','Circuito no válido')}}
   remove.onclick=()=>{if(confirm(tr('Delete this copy? ','¿Eliminar esta copia? ')+v.name))persist(list.filter((_,k)=>k!==i))}
   row.append(open,remove);target.append(row)
  })
 }
 $('newProject').onsubmit=e=>{
  e.preventDefault();const name=$('projectName').value.trim()
  if(name){persist([{name,code:board.encode()},...list]);$('projectName').value=''}
 }
 render()
}
$('projects').onclick=projects
function start(){
 dir=0;panX=panY=view=0;zoom=1;playing=true
 let code=location.hash.slice(1)
 const showcase=!code&&new URLSearchParams(location.search).get('demo')==='aurora'
 if(!code&&!showcase)try{code=localStorage.getItem(saveKey)}catch{}
 try{board=Circuit.decode(code);demo=6}catch{board=example(10);demo=10;if(code)toast(tr('Invalid circuit','Circuito no válido'))}
 stacked=demo===10||[...board.cells.values()].some(b=>b.z>0);pins=[];yaw=.57;pitch=stacked?.51:.64;tool=0
 const b=[...board.cells.values()].find(b=>b.t==='lamp'&&b.z===0);selected=b?[b.x,b.y,0]:null;signals=[]
 resetTime();ui();resize()
 if(showcase&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){spin=true;editorUI()}
}
window.onhashchange=()=>{historyBack=[];future=[];layer=0;demo=0;start()}
window.onresize=resize
start()
let last=0
function frame(ms){
 if(spin&&ms-lastPaint>=33){yaw+=Math.min(.06,(ms-lastPaint)/1000)*.24;lastPaint=ms;draw()}
 if(playing&&ms-last>=1000/Number($('speed').value)){last=ms;step()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
